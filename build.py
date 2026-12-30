#!/usr/bin/env python3
"""
build.py — Ghost Training Terminal content bundler.

Reads markdown content files from src/content/<track>/ and concatenates them
into index.html via src/index.template.html.

Usage:
    python build.py                 # build (write index.html, print summary)
    python build.py --check         # lint only (no write); exit 1 on warnings,
                                    # not on notices (E85 in docs/v5/ENGINEERING.md)
    python build.py --selftest-tags # run the tag-parser probe cases (D28)
    python build.py --update-vendor-manifest  # rewrite vendor/MANIFEST.json

Content file format:

    # Header line                       <- bold amber section header

      Two-space-indent line of prose.   <- regular paragraph
      Inline color tags: <<amber>>SELECT<</amber>>, <<dim>>aside<</dim>>.
      Question references: <<qid:sql_intro_03>> become clickable links in panel.

          Four-space-indent line of code.   <- code block (auto-grouped)
          <<amber>>SELECT<</amber>> name <<amber>>FROM<</amber>> customers;

      Tags can <<dim>>span across
      multiple lines (v3.8b)
      with paragraph breaks in between.<</dim>>

Legacy `[tag]...[/]` syntax is not rendered (v4.3, D28): in prose it is a
build error, in code lines any `[word]` is literal text.

For tier-<rank>.md files: a horizontal rule (---) divides the concepts section
from the examples section. Examples are subdivided by top-level `# EXAMPLE N`
headings into a list of separately-renderable strings.

The Absolute Beginner tier (src/content/beginner/, JSON and markdown pages) and the
question index of the books go to a second file, beginner-bundle.js. Their rules are
in docs/v5/ENGINEERING.md 4 and 10, and in the section "Absolute Beginner tier" below.
"""
from __future__ import annotations

import argparse
import ast
import base64
import csv
import gzip
import hashlib
import io
import itertools
import json
import math
import operator
import os
import re
import subprocess
import sys
from pathlib import Path
from typing import Iterable

# --------------------------------------------------------------------------------------
# Tag tables. Keep these in sync with index.template.html CSS (.cs-amber, .cs-teal, ...).
# --------------------------------------------------------------------------------------

ANSI_OPEN = {
    "bold":   "\x1b[1m",
    "amber":  "\x1b[33m",
    "teal":   "\x1b[36m",
    "green":  "\x1b[32m",
    "blue":   "\x1b[34m",
    "purple": "\x1b[35m",
    "red":    "\x1b[31m",
    "dim":    "\x1b[90m",
}
ANSI_CLOSE = {
    "bold":   "\x1b[22m",
    "amber":  "\x1b[39m",
    "teal":   "\x1b[39m",
    "green":  "\x1b[39m",
    "blue":   "\x1b[39m",
    "purple": "\x1b[39m",
    "red":    "\x1b[39m",
    "dim":    "\x1b[39m",
}
HTML_CLASS = {
    "bold":   "cs-bold",
    "amber":  "cs-amber",
    "teal":   "cs-teal",
    "green":  "cs-green",
    "blue":   "cs-blue",
    "purple": "cs-purple",
    "red":    "cs-red",
    "dim":    "cs-dim",
}

VALID_TAGS = set(ANSI_OPEN.keys())
TIER_NUMS = {"introductory": 1, "amateur": 2, "intermediate": 3, "experienced": 4, "master": 5}
# Content tracks, in content-bundle.js key order. `--check` fails if the
# template's `const TRACKS = [...]` names a different set.
TRACKS = ("sql", "python", "javascript", "rust", "cpp", "cuda", "hip")
# Books that stand beside the tracks (docs/data/ENGINEERING.md 3): a course has a book and a glossary,
# and no questions, tiers or gate. `langs`: the first is the default. `words`: least and most of the whole
# book (B2). `world`: the most characters of its world.sql. `plain`: the chapters with at most 14 words a
# sentence (B10). `chapters`: {stem of the section ids: (tier whose colour it wears, title)}; its files are
# 01-<stem>.md and so on. The page names the same courses in `const COURSES` (check_courses).
COURSES = {"data": {"langs": ("sql", "python"), "words": (13_500, 17_000), "world": 16_000, "plain": ("tables", "load"), "chapters": {
    "tables": ("beginner", "Design tables and link them"),
    "load": ("introductory", "Load messy files safely"),
    "clean": ("amateur", "Fix IDs, dates, blanks and doubles"),
    "match": ("intermediate", "Match two systems and explain the rest"),
    "checks": ("experienced", "Checks that catch bad data"),
    "quality": ("master", "Measure quality"),
    "may": ("master", "The capstone: May")}},
    "evals": {"langs": ("python", "sql"), "words": (12_500, 17_000), "world": 16_000, "plain": ("good", "cases"), "chapters": {
        "good": ("beginner", "Say what good means"),
        "cases": ("introductory", "Build the test set"),
        "rules": ("amateur", "Checks in code"),
        "judge": ("intermediate", "Let an AI judge, and judge the judge"),
        "compare": ("experienced", "Better, or lucky?"),
        "decide": ("master", "Decide, release, watch"),
        "scribe": ("master", "The project: may the office use Scribe?")}},
    "rag": {"langs": ("python", "sql"), "words": (12_500, 17_000), "world": 16_000, "plain": ("why", "cut"), "chapters": {
        "why": ("beginner", "Why an AI needs your papers"),
        "cut": ("introductory", "Get the text out, and cut it"),
        "words": ("amateur", "Search by words"),
        "near": ("intermediate", "Meaning as numbers"),
        "mix": ("experienced", "Mix, filter, rank again"),
        "answer": ("master", "The answer and its sources"),
        "seeds": ("master", "The project: ask the seed library")}}}
BOOKS = (*TRACKS, *COURSES)
# Label used in the per-track word-count lines build() prints.
TRACK_WORDS_LABEL = {"sql": "sql", "python": "py", "javascript": "js", "rust": "rust",
                     "cpp": "cpp", "cuda": "cuda", "hip": "hip"}
TEMPLATE_TRACKS_RE = re.compile(r"\bconst\s+TRACKS\s*=\s*\[([^\]]*)\]")

# v3.9 — JS sandbox deletions. Used for the globalThis-deletion lint that
# scans fenced code blocks in JS content for references to APIs the JsEngine
# Worker has stripped (so a question example doesn't accidentally tell the
# user to write `globalThis.fetch(...)`, which throws). Mirrors the
# SANDBOX_DELETIONS constant in src/js-worker.js; `--check` fails if the two
# lists differ (check_js_worker).
JS_SANDBOX_DELETIONS = frozenset({
    "fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts",
    "BroadcastChannel", "indexedDB", "Cache", "caches", "Notification",
})

# Sentinels used in the index.template.html
PLACEHOLDER = "{{CONTENT_BUNDLE_JSON}}"
CSP_HASHES_TOKEN = "{{CSP_SCRIPT_HASHES}}"
PYODIDE_VERSION_TOKEN = "{{PYODIDE_VERSION}}"
# JsEngine.BOOT_SOURCE = `{{JS_WORKER_SOURCE}}`; — filled with src/js-worker.js,
# escaped for a template literal (see inline_js_worker).
JS_WORKER_TOKEN = "{{JS_WORKER_SOURCE}}"
JS_WORKER_SRC = Path("src") / "js-worker.js"
JS_SANDBOX_DELETIONS_RE = re.compile(r"\bconst\s+SANDBOX_DELETIONS\s*=\s*\[(.*?)\];", re.S)
# src/grade-helpers.js (deepEq / truncate / cleanError) is the one copy of the
# grading helpers. It replaces a line holding only GRADE_HELPERS_MARKER in the
# template and in src/js-worker.js, and the marked region of pyodide-worker.js
# (a shipped file, rewritten in place). See paste_grade_helpers.
GRADE_HELPERS_SRC = Path("src") / "grade-helpers.js"
GRADE_HELPERS_LINE_RE = re.compile(r"^([ \t]*)/\*@GRADE_HELPERS\*/[ \t]*$", re.M)
GRADE_HELPERS_REGION_RE = re.compile(
    r"^([ \t]*)/\*@GRADE_HELPERS\*/[ \t]*\n(?:.*?\n)??[ \t]*/\*@END_GRADE_HELPERS\*/[ \t]*$",
    re.M | re.S)
PY_WORKER = "pyodide-worker.js"
# The book reader is written in src/ with its comments; the page loads the file without them (E83).
READER, READER_SRC = "book-reader.js", Path("src") / "book-reader.js"
# `const ASSET_V = /*@ASSET_V*/{...}/*@END_ASSET_V*/;` — rewritten with the
# content hashes of the files the page loads by URL (see stamp_asset_versions).
ASSET_V_RE = re.compile(r"/\*@ASSET_V\*/.*?/\*@END_ASSET_V\*/", re.S)
PYODIDE_VERSION_RE = re.compile(r"const PYODIDE_VERSION\s*=\s*'([0-9][0-9A-Za-z.\-]*)'")
INLINE_SCRIPT_RE = re.compile(r"<script>(.*?)</script>", re.S)
# Files referenced as `<name>?v=<hash>` by the page and sw.js. The keys go
# into ASSET_V and into the service worker's registration query.
VERSIONED_WORKERS = {"pyworker": "pyodide-worker.js", "sqlworker": "sql-worker.js",
                     "themeboot": "theme-boot.js", "reader": READER, "readercss": "book-reader.css",
                     "work": "book-work.js"}
# Outputs of build() that the page loads as `<name>?v=<hash>`, by ASSET_V key.
VERSIONED_BUNDLES = {"bundle": "content-bundle.js", "beginner": "beginner-bundle.js"}
# The same for books and glossaries: files that exist from their first text on. Until then the hash is "".
VERSIONED_TEXTS = {**{f"book_{t}": f"books/book-{t}.json" for t in BOOKS},
                   **{f"gloss_{t}": f"books/glossary-{t}.json" for t in BOOKS}}
# v4.2: theme-boot.js is a blocking <script src> in <head> that sets
# <html data-theme / data-motion> before the first paint. The page cannot
# read ASSET_V that early, so its ?v= is a build token in the tag itself.
THEME_BOOT_TOKEN = "{{THEME_BOOT_V}}"
THEME_BOOT_TAG = f'<script src="theme-boot.js?v={THEME_BOOT_TOKEN}"></script>'

# Hard limit on code-block lines — soft-warned by --check.
CODE_BLOCK_SOFT_LIMIT = 15

# v4.0 Stage 2 — closed tag set for Rust questions. New tags require adding
# here first; the lint below rejects any tag outside this set.
RUST_QUESTION_TAGS = frozenset({
    "mutability",     # let mut, &mut, mutable references
    "borrowing",      # & references, borrow checker concepts
    "lifetimes",      # 'a annotations, lifetime elision
    "traits",         # trait definitions, impl blocks, trait bounds
    "closures",       # |x| ... syntax, FnOnce/Fn/FnMut
    "iterators",      # iter(), map, filter, collect chains
    "error-handling", # Result, Option, ?, unwrap, panic
    "generics",       # <T>, where clauses
    "macros",         # println!, vec!, custom macro_rules!
    "unsafe",         # unsafe blocks, raw pointers
    "async",          # async fn, .await, futures (Master tier)
})

# Marker sentinels around the Stage 2 Rust questions block in the template.
RUST_QS_BEGIN = "STAGE2_RUST_QUESTIONS_BEGIN"
RUST_QS_END = "STAGE2_RUST_QUESTIONS_END"
# v4.3: the C++ and CUDA question blocks; v4.5 adds HIP (HIP-SPEC H11). Each
# is pure JSON (quoted keys, no identifiers) of the form
# `"cpp": { "introductory": [...], ... }`, so the shape lint can json.loads
# it. No grader-tag sets for these tracks (D10).
PATTERN_QS_MARKERS = {
    "cpp": ("/* CPP_QUESTIONS_BEGIN */", "/* CPP_QUESTIONS_END */"),
    "cuda": ("/* CUDA_QUESTIONS_BEGIN */", "/* CUDA_QUESTIONS_END */"),
    "hip": ("/* HIP_QUESTIONS_BEGIN */", "/* HIP_QUESTIONS_END */"),
}
# Pattern tracks whose bank may still be the empty object `"hip": {}` (the
# Phase A skeleton, HIP-SPEC section 8 lane A0). Once a tier is authored the
# block must list all five tiers in order, as for cpp and cuda. The allowance
# ends when tests/hip_bank.json says the hip bank is final (Checkpoint B).
PATTERN_QS_MAY_BE_EMPTY = ("hip",)
# Pattern tracks whose content gets the launch / shift lint
# (warn_cpp_launch_and_shift).
PATTERN_CONTENT_TRACKS = ("cpp", "cuda", "hip")
# v4.5 (HIP-SPEC 5.1, 7.1): hip-only question fields. `hip_specific` (a
# boolean on every hip question; pattern_qa's HS floor counts the true ones)
# and, on a qa reject that does not compile (`why`), `fails_in`: the gate pass
# that must reject it.
HIP_FAILS_IN = ("syntax", "device", "host")
# hip only: the keys a question, its `qa` object and a qa reject may carry
# (CPP-CUDA-SPEC 2.2 / 6.1 plus HIP-SPEC 5.1). A misspelt `fail_in` or a
# question-level `fails_in` would otherwise be ignored and the reject would
# fall back to the gate's default pass. `assertion` stays open (HipEngine
# reads the cuda fields). cpp and cuda are not checked, so their lint output
# is unchanged.
CORE_COACHED = {"cpp": 4}      # LQ1: the coach tables cover the first questions of a track, five where nothing else stands here
HIP_QUESTION_KEYS = ("id", "tags", "hints", "prompt", "ctx", "assertion", "gate_flags",
                     "reveal_why", "qa", "hip_specific")
HIP_QA_KEYS = ("accept", "reject")
HIP_REJECT_KEYS = ("input", "expect_msg", "why", "intentional", "fails_in")
# HIP-SPEC 7.2 / section 8, Checkpoint B: `tests/hip_bank.json` says whether
# the hip bank is final. Until it is, `"hip": {}` and a partial bank are
# allowed; from then on the block must hold 10 questions in each tier. The
# environment variable HIP_BANK_FINAL=1 turns the switch on for one run; it
# can never turn it off.
HIP_BANK_SWITCH = Path(__file__).resolve().parent / "tests" / "hip_bank.json"
GATE_PER_TIER = 10


def hip_bank_final(switch: Path = HIP_BANK_SWITCH) -> bool:
    """True once the hip bank is final (Checkpoint B), or HIP_BANK_FINAL=1."""
    if os.environ.get("HIP_BANK_FINAL") == "1":
        return True
    try:
        data = json.loads(switch.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return False
    if not isinstance(data, dict) or not isinstance(data.get("final"), bool):
        raise ValueError(f"{switch}: must be a JSON object with a boolean `final`")
    return data["final"]
# Immediately before the closing `};` of QUESTIONS. Search for the whole
# comment: `QUESTIONS_END` alone is a substring of every per-track END marker.
QUESTIONS_END = "/* QUESTIONS_END */"
QUESTIONS_END_FALLBACK_RE = re.compile(r"[A-Z0-9]+_QUESTIONS_END")
PATTERN_CTX_KINDS = ("fn", "item", "member")

# --------------------------------------------------------------------------------------
# Tag syntax (v3.10).
#
# v3.10 migrates the inline-tag syntax from the v3.<=3.9 form `[amber]...[/]` to
# `<<amber>>...<</amber>>`. Reasoning: the legacy `[a-z]{3,}` open-tag regex
# collides with code identifiers across the languages this terminal targets —
# JS already had to dodge `[prop]`, `[key]`, `[idx]`; Rust would hit it
# immediately with `[ref]`, `[mut]`, `[box]`, `[Vec]`, `[Option]`, `[Result]`.
# The `<<...>>` form has no such overlap with any of the planned tracks and
# uses an explicit named closer for unambiguous matching.
#
# During the v3.10 sprint the parser accepted BOTH syntaxes (MIXED mode), and
# a per-file lint warned whenever legacy `[tag]` syntax appeared so authors
# could migrate file-by-file. v4.3 (D28) removed the legacy render branch: the
# renderer treats `[` as literal text, and the lint (prose lines only) keeps
# legacy tags a build error. The `--migrate-tags` tool walks every content file
# and rewrites it from legacy syntax to new syntax in place, using the
# parser's tag stack so that legacy `[/]` close tokens get rewritten to the
# correct named `<</tag>>` closer. After all content files are migrated, set
# TAG_LEGACY_MODE = "error" below (or pass --strict-tags) to make the lint
# fatal — at which point legacy syntax can no longer ship.
# --------------------------------------------------------------------------------------

# v3.10 — accepted modes for legacy `[tag]` syntax during the migration window.
#   "warn"  — lint warns on legacy use, build still succeeds (during migration)
#   "error" — lint fails on any legacy use (post-cutover, default for v3.10+)
#   "off"   — pretend legacy syntax doesn't exist (don't use; here for testing)
#
# Bumped to "error" as of v3.10 ship: every content file across all three
# tracks has been migrated to <<tag>> syntax, verified by per-track bundle
# md5 matching v3.9. Anyone editing content files now gets an immediate
# build failure if they slip back into [tag] syntax.
TAG_LEGACY_MODE = "error"

# Legacy token regexes. Used only by `--migrate-tags` and by the prose-only
# legacy lint (warn_legacy_tag_usage); the renderer no longer reads them.
# The open tag requires 3+ lowercase chars (the v3.8a rule that kept `obj[i]`
# from being misread as a tag).
RE_OPEN_TAG_LEGACY = re.compile(r"\[([a-z]{3,})\]")
RE_CLOSE_TAG_LEGACY = re.compile(r"\[/\]")
RE_QID_LEGACY = re.compile(r"\[qid:([a-z0-9_]+)\]")

# v3.10 syntax. Open: `<<TAG>>`. Close: `<</TAG>>` with the matching name —
# unambiguous closer that doesn't depend on stack inspection.
#
# `<<` is not unique to the markup: C++ and Rust shift with `a<<b>>c`, and a
# CUDA launch is `k<<<n>>>(x)`. v4.3 (D28): a tag token may not touch another
# angle bracket on either side (the lookarounds), so `<<<` / `>>>` runs are
# never markup, and inside a code line an unknown name (`<<b>>`) is literal
# text. In prose an unknown name is still a build error, to catch typos.
RE_OPEN_TAG_V310 = re.compile(r"(?<!<)<<([a-z]+)>>(?!>)")
RE_CLOSE_TAG_V310 = re.compile(r"(?<!<)<</([a-z]+)>>(?!>)")
RE_QID_V310 = re.compile(r"<<qid:([a-z0-9_]+)>>")

# v4.3.1 (E1-2): malformed tag shapes. Checked in prose (and in header lines,
# where any tag shape is an error) at a `<` the parser above could not read
# as a token, so they never disagree with it.
# A name must touch its brackets, so operator prose (`operator<< is`,
# `cout << x`, `a chain of << operands`) and a prose CUDA launch
# (`<<<blocks, threads>>>`, kept out by `(?<!<)`) are not tag shapes.
#   `<<qid:` that is not a whole `<<qid:id>>` link: up to its `>` run
#   (`<<qid:ABC>>`, `<<qid: x>>`, `<<qid:foo>>>`, at most 40 characters on),
#   else the run of non-space characters after the colon (`<<qid:foo and
#   more`). v4.4.0: read with every `<` in front of it (`<<<qid:foo>>`), so
#   extra chevrons around a link are a shape too, and with a `/` after them
#   (`<</qid:foo>>`, `<<</qid:foo>>`: a link has no closer).
RE_MALFORMED_QID = re.compile(r"(?<!<)<{2,}/?qid:(?:[^\s<>]*>+|[^<>\n]{0,40}?>+|[^\s<>]*)")
#   a run of `<`, an optional `/`, a name and a run of `>`, read whole so the
#   reported shape is the one in the source (`<<amber1>>`, not `<<amber`).
#   _malformed_tag_at decides from the chevron counts and the name whether it
#   is a tag shape: `<name>>`, `<<name` with no `>>`, `<<name>>>`, `<<<name>>`,
#   `<<Name>>`, `<<aMber` (v4.4.0: a colour name in mixed case that starts
#   lowercase). A non-colour name is a tag shape only as `<<name` / `<</name`
#   starting lowercase, or (v4.4.0) as `<<name>>>` / `<</name>>>` when the
#   name is not plain lowercase letters (`<<amber1>>>x`, `<<fOo>>>`), so
#   `<<EOF`, `x<<1`, `a<<b>>>c` and `Vec<Vec<T>>` are not.
RE_TAG_SHAPE = re.compile(r"(?<!<)(<+)(/?)([A-Za-z][A-Za-z0-9_]*)(>*)")
RE_QID_ID = re.compile(r"[a-z0-9_]+")
# v5.0 (READER.md R65): a link to a book section, in lessons, pages and books, and a
# glossary term, in books and glossaries only (elsewhere `[[nodiscard]]` stays text).
RE_SEC_LINK = re.compile(r"(?<!<)<<sec:([a-z]+):([a-z0-9.-]+)(?:\|([^<>|]+))?>>(?!>)")
RE_TERM_LINK = re.compile(r"\[\[([a-z0-9-]+)(?:\|([^\[\]|]+))?\]\](?!\])")
#   any other run that starts like one (`<<sec:x`, `<<<sec:cpp:beg.x>>`); `sec::` is C++.
RE_MALFORMED_SEC = re.compile(r"(?<!<)<{2,}/?sec:(?!:)(?:[^<>\n]{0,60}>+|[^\s<>]*)")


# --------------------------------------------------------------------------------------
# Inline parser. Walks a stream of source characters maintaining a tag stack so that
# tags can span across line boundaries (v3.8b infra fix #1).
#
# Rendering model:
#   - ANSI: at every line break we emit the close codes for any currently-open tags
#     and re-emit the open codes at the start of the next line. This keeps terminals
#     that reset SGR on newline (some xterm modes) rendering consistently.
#   - HTML: spans stay open across line breaks. We close them only when <</tag>> is seen
#     or when a structural boundary (header, code-block, EOF) forces a flush.
# --------------------------------------------------------------------------------------


class TagStack:
    """Stack of currently-open inline tags. Mutated by the inline parser."""

    def __init__(self) -> None:
        self._stack: list[str] = []

    def push(self, tag: str) -> None:
        self._stack.append(tag)

    def pop(self) -> str | None:
        if not self._stack:
            return None
        return self._stack.pop()

    @property
    def depth(self) -> int:
        return len(self._stack)

    def open_codes_ansi(self) -> str:
        return "".join(ANSI_OPEN[t] for t in self._stack)

    def close_codes_ansi(self) -> str:
        # Close in reverse order, mirroring xterm push/pop.
        return "".join(ANSI_CLOSE[t] for t in reversed(self._stack))

    def open_spans_html(self) -> str:
        return "".join(f'<span class="{HTML_CLASS[t]}">' for t in self._stack)

    def close_spans_html(self) -> str:
        return "</span>" * len(self._stack)

    def closers(self) -> str:
        """The named closers still owed, innermost first (`<</dim>> <</amber>>`)."""
        return " ".join(f"<</{t}>>" for t in reversed(self._stack))


class LineRender:
    """Result of rendering one source line."""

    def __init__(self, ansi: str, html: str) -> None:
        self.ansi = ansi
        self.html = html


class Links:
    """What `<<sec:...>>` and `[[...]]` may point at. `sections` maps a track with a book to
    {section id: (number, title)}. `terms` holds the glossary ids and aliases of the book
    that is being read; None (lessons and pages) leaves `[[` alone. A lesson or page may only
    point at a book that learners can open: `out` lists the tracks whose book is final."""

    def __init__(self, sections: dict[str, dict[str, tuple[str, str]]], track: str = "",
                 terms: dict[str, str] | None = None, out: tuple[str, ...] = ()) -> None:
        self.sections, self.track, self.terms, self.out = sections, track, terms, out

    def section(self, m: re.Match) -> tuple[str, str] | str:
        """(ansi, html) of a RE_SEC_LINK match, or what is wrong with it."""
        track, sid, text = m.groups()
        if sid not in self.sections.get(track, {}):
            return f"no section {sid!r} in a {track} book"
        if self.terms is None and track not in self.out:
            return f"the {track} book is not final yet, so a learner cannot open it"
        number, title = self.sections[track][sid]
        shown = text or f"{number} {title}"
        where = f"book {number}" if track == self.track else f"book {track} {number}"
        ansi = f"\x1b[34m\x1b[4m{shown}\x1b[24m\x1b[39m (type `{where}`)"
        if self.terms is None:
            return ansi, f'<a class="cs-sec" href="#book/{track}/{sid}">{_esc_html(shown)}</a>'
        return ansi, (f'<a class="bk-sec" href="#book/{track}/{sid}" data-r-sec="{track}:{sid}">{_esc_html(shown)}</a>')

    def term(self, m: re.Match) -> tuple[str, str] | str:
        """The same for a RE_TERM_LINK match."""
        tid, text = m.groups()
        shown = text or tid.replace("-", " ")
        if tid not in self.terms:
            return f"no glossary entry {tid!r}"
        return shown, (f'<a class="bk-term" role="button" href="#glossary/{self.track}/{self.terms[tid]}" '
                       f'aria-expanded="false" data-r-term="{self.terms[tid]}">{_esc_html(shown)}</a>')


def _esc_html(s: str) -> str:
    return (s.replace("&", "&amp;")
             .replace("<", "&lt;")
             .replace(">", "&gt;")
             .replace('"', "&quot;"))


_COUNT_WORDS = {1: "one", 2: "two", 3: "three"}


def _count(n: int) -> str:
    return _COUNT_WORDS.get(n, str(n))


def _left_operand(before: str) -> str:
    """v4.4.0: the left operand of a shift that ends where `before` ends:
    identifier characters, `.`, `::`, `->`, a string literal, and whole
    bracketed groups, so `arr[i]`, `f(x)`, `p->q` and `"s"` stay whole
    (v4.3.1 cut them to `i]` / `x)` / `q`). A bracket with no opener keeps
    the v4.3.1 reading (`y)`)."""
    j = len(before)
    while j > 0:
        c = before[j - 1]
        if c.isalnum() or c in "_.":
            j -= 1
            continue
        if before.endswith("::", 0, j) or before.endswith("->", 0, j):
            j -= 2
            continue
        if c in "\"'":
            k = before.rfind(c, 0, j - 1)
            if k < 0:
                break
            j = k
            continue
        if c not in ")]":
            break
        depth, k = 0, j - 1
        while k >= 0:
            if before[k] in ")]":
                depth += 1
            elif before[k] in "([":
                depth -= 1
                if depth == 0:
                    break
            k -= 1
        if k < 0:
            # Unbalanced: the v4.3.1 reading (`y)`, `a, 2)`), not nothing.
            return re.search(r"[\w:.\])]*$", before[:j]).group(0) + before[j:]
        j = k
    return before[j:]


def _shift_context(line: str, i: int) -> bool:
    """A `<<` at line[i] written right after an operand (`1<<dim`,
    `x<<bold`, `arr[i]<<k`): it reads as a shift, not a tag."""
    return i > 0 and (line[i - 1].isalnum() or line[i - 1] in "_)]")


def _shift_hint(line: str, i: int, name: str) -> str:
    left = _left_operand(line[:i].rstrip())
    if not left:
        # Nothing to shift (`<<i32 as Foo>::Bar>` in prose): not a shift.
        return (f"it reads as a tag opener, and `{name}` is not a tag name; "
                f"move code to a 4-space code line")
    hint = (f"it reads as a tag opener; for the shift operator write it with "
            f"spaces (`{left} << {name}`), or move it to a 4-space code line")
    if name in VALID_TAGS:
        # `the<<amber value`: a colour tag typo looks the same (v4.4.0).
        hint += f"; if it is a tag, close it with `>>` (`<<{name}>>`)"
    return hint


def _colour_base(name: str) -> str:
    """v4.4.0: the colour name a tag name starts with, in any case, when
    what follows it does not continue the word in the same case (`amber1`,
    `amberX`, `AMBER_X`, `dIm3` -> the colour; `ambers`, `REDO`,
    `Dimension` -> "")."""
    low = name.lower()
    for t in sorted(VALID_TAGS, key=len, reverse=True):
        nxt = name[len(t):len(t) + 1]
        if low.startswith(t) and not (nxt.isalpha() and nxt.islower() == name[len(t) - 1].islower()):
            return t
    return ""


def _chevron_extra(lt: int, gt: int) -> str:
    """`two `<` too many and one `>` too many` for a run around a name."""
    parts = []
    if lt != 2:
        parts.append(f"{_count(lt - 2)} `<` too many")
    if gt > 2:
        parts.append(f"{_count(gt - 2)} `>` too many")
    elif gt < 2:
        parts.append(f"{_count(2 - gt)} `>` short")
    return " and ".join(parts)


def _malformed_tag_at(line: str, i: int) -> tuple[str, str] | None:
    """v4.3.1 (E1-2): the malformed tag shape starting at line[i], if any, as
    (text, how to fix it). Called by render_inline for prose only, at a `<`
    that is not a well-formed `<<tag>>` / `<</tag>>` / `<<qid:id>>`."""
    m = RE_MALFORMED_QID.match(line, i)
    if m:
        shape = m.group(0)
        lts = len(shape) - len(shape.lstrip("<"))
        slash = shape[lts] == "/"
        body = shape[lts + slash + len("qid:"):]
        gts = len(body) - len(body.rstrip(">"))
        qid = body.rstrip(">").strip()
        if lts == 2 and gts == 2 and not slash and RE_QID_ID.fullmatch(body.rstrip(">")):
            return None  # a well-formed link; render_inline reads it first
        fix = "a question link is `<<qid:question_id>>`"
        if slash:
            fix += " (it has no closer, so no `/`)"
        if qid and not RE_QID_ID.fullmatch(qid):
            fix += "; ids are lowercase `[a-z0-9_]`"
        extra = [f"{_count(lts - 2)} `<` too many"] if lts > 2 else []
        if gts > 2:
            extra.append(f"{_count(gts - 2)} `>` too many")
        if extra:
            fix = " and ".join(extra) + "; " + fix
        return shape, fix
    m = RE_MALFORMED_SEC.match(line, i)
    if m:
        return m.group(0), ("[R65] a section link is `<<sec:track:section-id>>` or `<<sec:track:section-id|text>>`, "
                            "with no closer")
    m = RE_TAG_SHAPE.match(line, i)
    if not m:
        return None
    lts, slash, name, gts = m.groups()
    lt, gt = len(lts), len(gts)
    lower = name.lower()
    if lower in VALID_TAGS:
        # A colour tag name: every chevron count but 2/2 (and a CUDA-style
        # 3/3, `k<<<amber>>>`) is a tag gone wrong, and so is a capital.
        good = f"`<<{slash}{lower}>>`"
        if lt == 1:
            # `<Red>>` stays a generic (`Option<Box<Red>>`); `<aMber>>`
            # (lowercase first) is a tag typo (v4.4.0).
            if gt >= 2 and name[0].islower():
                return f"<{slash}{name}>>", f"a tag opens with `<<` ({good})"
            return None
        if lt == 2:
            if gt < 2:
                # `<<Amber x` (a capital first, like `<<EOF`) is not a tag
                # shape; `<<aMber x` is (v4.4.0), and so is any `<</Name`
                # (no construct starts `<</`).
                if not slash and not name[0].islower():
                    return None
                shape = f"<<{slash}{name}"
                if not slash and gt == 0 and _shift_context(line, i):
                    # `1<<dim`, `x<<bold`: a shift whose right operand is a
                    # colour name (v4.4.0: the shift hint, not the tag one).
                    return shape, _shift_hint(line, i, name)
                if name != lower:
                    return shape, f"tag names are lowercase, and a tag closes with `>>` ({good})"
                return shape, f"close the tag with `>>` ({good})"
            if name != lower:
                return m.group(0), f"tag names are lowercase ({good})"
            if gt == 2:
                return None  # a well-formed tag; render_inline reads it first
            return m.group(0), f"{_count(gt - 2)} `>` too many; a tag is {good}"
        if (lt == 3 and (slash or gt == 2 or gt >= 4)) or lt >= 4:
            # 3/0, 3/1 (PHP `<<<amber`) and 3/3 (CUDA `k<<<amber>>>`) are
            # code; every other run around a colour name is a tag gone wrong
            # (v4.4.0: 3/4+ and 4+/any too, and `<<</amber` with any `>`
            # count, since no construct starts `<<</`).
            return m.group(0), f"{_chevron_extra(lt, gt)}; a tag is {good}"
        return None
    # Any other name is a tag shape only as `<<name` / `<</name` that starts
    # lowercase and is not a shift run (`a<<b>>>c`). v4.4.0: with three or
    # more `>` it is one when the name is not plain lowercase letters
    # (`<<amber1>>>x`, `<</fOo>>>`), as the first v4.3.1 reader had it.
    base = _colour_base(name)
    if base and ((lt == 3 and (gt == 2 or gt >= 4)) or lt >= 4):
        # v4.4.0: a colour name with a tail behind the same chevron runs
        # (`<<<amber1>>`, `<<<<dim_x`), as the colour branch above.
        return m.group(0), (f"{_chevron_extra(lt, gt)}; tag names are lowercase letters "
                            f"only (`<<{slash}{base}>>`)")
    if base and lt == 2 and gt >= 2 and not name[0].islower():
        # v4.4.0: `<<Amber1>>`, `<<AMBER_X>>`: a colour tag with a capital
        # and a tail (`<<Amber x` with no `>>` stays a heredoc-style name).
        if not slash and _shift_context(line, i):
            # `px<<RED_SHIFT>>8`: an unspaced shift by a constant.
            return m.group(0), _shift_hint(line, i, name)
        return m.group(0), f"tag names are lowercase letters only (`<<{slash}{base}>>`)"
    # `<</` starts no construct: a closer with any name is a tag shape
    # (v4.4.0: `<</foo>>>x`, `<</Amber x`, `<</EOF>>`).
    if lt != 2 or not (slash or "a" <= name[0] <= "z"):
        return None
    plain = re.fullmatch(r"[a-z]+", name) is not None
    if gt >= 3:
        if plain and not slash:
            return None
        if not slash and _shift_context(line, i):
            return m.group(0), _shift_hint(line, i, name)
        shape = m.group(0)
    else:
        shape = f"<<{slash}{name}" + (">>" if gt == 2 else "")
    if name == "qid":
        return shape, "a question link is `<<qid:question_id>>`"
    if gt >= 2 and base in VALID_TAGS:
        # `<<amber1>>`, `<<amber_x>>`, `<<amberX>>`: a colour name with a tail.
        # Without the `>>` (`1<<dim_x`, `cout<<dim3`) it is a shift operand.
        return shape, f"tag names are lowercase letters only (`<<{slash}{base}>>`)"
    valid = ", ".join(sorted(VALID_TAGS))
    if gt >= 2:
        return shape, f"`{name}` is not a tag name (valid: {valid})"
    if slash:
        return shape, f"a closer is `<</tag>>` with a tag name ({valid})"
    return shape, _shift_hint(line, i, name)


def _qid_link_at(line: str, i: int) -> re.Match | None:
    """A whole `<<qid:id>>` link at line[i] with no extra chevron on either
    side (v4.4.0: `<<qid:foo>>>` and `<<<qid:foo>>` are malformed shapes)."""
    m = RE_QID_V310.match(line, i)
    if m and (line.startswith(">", m.end()) or (i > 0 and line[i - 1] == "<")):
        return None
    return m


def _tag_shapes(line: str) -> list[tuple[str, str | None]]:
    """v4.3.1 (E1-2): every tag shape in `line`, well-formed (`<<amber>>`,
    `<</amber>>`, `<<qid:id>>`, any name) or malformed (_malformed_tag_at),
    read left to right the way render_inline reads prose, as (shape, fix);
    fix is None for a well-formed one. Used for header lines, which are
    plain text: a tag there would ship as literal text."""
    shapes: list[tuple[str, str | None]] = []
    i = line.find("<")
    while i != -1:
        m = (RE_CLOSE_TAG_V310.match(line, i) or _qid_link_at(line, i)
             or RE_SEC_LINK.match(line, i) or RE_OPEN_TAG_V310.match(line, i))
        if m:
            shapes.append((m.group(0), None))
            i = m.end()
        else:
            bad = _malformed_tag_at(line, i)
            if bad:
                shapes.append(bad)
                i += len(bad[0])
            else:
                i += 1
        i = line.find("<", i)
    return shapes


def render_inline(line: str, stack: TagStack, *, errors: list[str], file_label: str,
                  line_num: int, code: bool = False, links: Links | None = None) -> LineRender:
    """Render a single source line's inline tags. Mutates stack across calls so
    multi-line tags work. Returns ANSI and HTML for this line.

    Only the v3.10 `<<tag>>...<</tag>>` / `<<qid:...>>` syntax is markup.
    Legacy `[tag]...[/]` is not rendered (v4.3, D28): `[` is always literal
    here, and warn_legacy_tag_usage() makes a legacy tag in prose a build
    error. `code` is True for a 4-space code line: there an unknown tag name
    (`a<<b>>c`) is literal text; in prose it is an error, and so is a
    malformed tag shape (v4.3.1, E1-2: `<<amber x`, `<amber>>`, `<</amber x`,
    `<<qid:id>`; see _malformed_tag_at).

    `links` (R65) resolves `<<sec:track:id>>` in prose and, in a book, `[[term]]`. A
    `code` line has neither.

    Note: ANSI here is the line's *interior* — caller wraps with line-edge close+reopen.
    """
    links = links or Links({})
    in_book = links.terms is not None and not code
    ansi_parts: list[str] = []
    html_parts: list[str] = []
    i = 0
    n = len(line)

    def literal(text: str) -> None:
        ansi_parts.append(text)
        html_parts.append(_esc_html(text))

    def link(found: tuple[str, str] | str, text: str) -> None:
        if isinstance(found, str):
            errors.append(f"{file_label}:{line_num}: [R65] {found} (`{text}`)")
            literal(text)
        else:
            ansi_parts.append(found[0])
            html_parts.append(found[1])

    while i < n:
        if in_book and line.startswith("[[", i):
            m_term = RE_TERM_LINK.match(line, i)
            if m_term:
                link(links.term(m_term), m_term.group(0))
                i = m_term.end()
            else:
                errors.append(f"{file_label}:{line_num}: [R65] `{line[i:i + 24]}`: a glossary term is "
                              f"`[[term-id]]` or `[[term-id|text]]`; code goes in backticks")
                literal("[[")
                i += 2
            continue
        if line[i] != "<":
            # Plain text run until the next '<' (in a book also until the next '[[').
            stops = [j for j in (line.find("<", i + 1), line.find("[[", i + 1) if in_book else -1) if j != -1]
            j = min(stops, default=n)
            literal(line[i:j])
            i = j
            continue

        # `<</tag>>`, `<<qid:...>>`, `<<tag>>`.
        m_close_v = RE_CLOSE_TAG_V310.match(line, i)
        if m_close_v and (m_close_v.group(1) in VALID_TAGS or not code):
            tag = m_close_v.group(1)
            popped = stack.pop()
            if popped is None:
                errors.append(
                    f"{file_label}:{line_num}: stray <</{tag}>> with no matching <<{tag}>>"
                )
            elif popped != tag:
                errors.append(
                    f"{file_label}:{line_num}: <</{tag}>> closes {popped!r} on stack — "
                    f"named-closer mismatch (did you mean <</{popped}>>?)"
                )
                ansi_parts.append(ANSI_CLOSE[popped])
                html_parts.append("</span>")
            else:
                ansi_parts.append(ANSI_CLOSE[popped])
                html_parts.append("</span>")
            i = m_close_v.end()
            continue

        m_qid_v = RE_QID_V310.match(line, i) if code else _qid_link_at(line, i)
        if m_qid_v:
            qid = m_qid_v.group(1)
            ansi_parts.append("\x1b[34m\x1b[4m" + qid + "\x1b[24m\x1b[39m")
            # In a book: no `data-qid`, which a click handler of the page listens to (R25).
            html_parts.append(f'<a class="bk-q" data-r-qid="{qid}">{qid}</a>' if in_book else
                              f'<a class="cs-qid" data-qid="{_esc_html(qid)}">{_esc_html(qid)}</a>')
            i = m_qid_v.end()
            continue

        m_sec = None if code else RE_SEC_LINK.match(line, i)
        if m_sec:
            link(links.section(m_sec), m_sec.group(0))
            i = m_sec.end()
            continue

        m_open_v = RE_OPEN_TAG_V310.match(line, i)
        if m_open_v:
            tag = m_open_v.group(1)
            if tag not in VALID_TAGS:
                if not code:
                    errors.append(
                        f"{file_label}:{line_num}: unknown tag <<{tag}>> "
                        f"(valid: {', '.join(sorted(VALID_TAGS))})"
                    )
                literal(m_open_v.group(0))
                i = m_open_v.end()
                continue
            stack.push(tag)
            ansi_parts.append(ANSI_OPEN[tag])
            html_parts.append(f'<span class="{HTML_CLASS[tag]}">')
            i = m_open_v.end()
            continue

        if m_close_v:
            # Unknown closer name in a code line (`a<</b>>c`): literal text.
            literal(m_close_v.group(0))
            i = m_close_v.end()
            continue

        if not code:
            bad = _malformed_tag_at(line, i)
            if bad:
                shape, fix = bad
                errors.append(
                    f"{file_label}:{line_num}: malformed tag `{shape}` in prose; {fix}"
                )
                literal(shape)
                i += len(shape)
                continue

        # A '<' that isn't part of any token — pass through.
        literal("<")
        i += 1

    return LineRender(ansi="".join(ansi_parts), html="".join(html_parts))


# --------------------------------------------------------------------------------------
# Block-level parser. Walks the source line-by-line, classifying each line into
# header / prose / code / blank, and emits structured ANSI + HTML.
# --------------------------------------------------------------------------------------


HEADER_PREFIX = "# "
DIVIDER_RE = re.compile(r"^---+\s*$")


def _classify(line: str) -> tuple[str, str]:
    """Return (kind, payload). kind is 'header'|'prose'|'code'|'blank'.
    payload is the line stripped of structural indent (header-text, prose-text,
    or full-text-with-leading-spaces-preserved for code).
    """
    if line.strip() == "":
        return ("blank", "")
    if line.startswith(HEADER_PREFIX):
        return ("header", line[len(HEADER_PREFIX):].rstrip())
    # Count leading spaces.
    stripped_left = line.lstrip(" ")
    indent = len(line) - len(stripped_left)
    if indent >= 4:
        # Code: keep indent beyond the first 4 spaces (normalize 4-space prefix to 0).
        return ("code", line[4:].rstrip())
    # Anything else is prose — strip up to 2 leading spaces, otherwise pass through.
    if indent >= 2:
        return ("prose", line[2:].rstrip())
    return ("prose", line.rstrip())


def render_markdown(md_text: str, *, want_html: bool, file_label: str,
                    errors: list[str], links: Links | None = None) -> tuple[str, str]:
    """Render full markdown source. Returns (ansi, html) — html is empty if not wanted.

    Block grammar:
        section := header? (prose-line | code-block | blank)*
        code-block := one or more consecutive 4-space-indented lines.

    Consecutive non-blank prose lines (no blank line between them) merge into
    one paragraph: a single <p class="cs-prose"> in HTML and one ANSI line.
    A blank line starts a new paragraph. Code lines collapse into one
    <pre class="cs-code"><code>...</code></pre> block per consecutive run. A
    run with a multi-line macro (a `#define` line ending in a backslash) also
    gets the class cs-macro: it scrolls sideways instead of wrapping.

    Inline tags can span multiple source lines (v3.8b infra fix #1). On every
    \\r\\n boundary the ANSI emits the close-codes for any still-open tags and
    re-emits the open-codes at the start of the next line, so terminal SGR
    state is always sane after a newline. HTML spans simply stay open across
    lines until the named closer <</tag>> is reached.
    """
    raw = md_text.replace("\r\n", "\n").replace("\r", "\n").rstrip("\n")
    lines = raw.split("\n")

    ansi_chunks: list[str] = []
    html_chunks: list[str] = []
    stack = TagStack()

    section_open = False

    def open_section() -> None:
        nonlocal section_open
        if want_html and not section_open:
            html_chunks.append('<div class="cs-section">')
            section_open = True

    def close_section() -> None:
        nonlocal section_open
        if want_html and section_open:
            html_chunks.append('</div>')
            section_open = False

    code_html_lines: list[str] = []
    prose_buf: list[tuple[int, str]] = []

    def flush_code() -> None:
        nonlocal code_html_lines
        if not code_html_lines:
            return
        if want_html:
            macro = any(ln.lstrip().startswith("#define ") and ln.endswith("\\")
                        for ln in code_html_lines)
            html_chunks.append(('<pre class="cs-code cs-macro" tabindex="0"><code>' if macro
                                else '<pre class="cs-code"><code>')
                               + "\n".join(code_html_lines)
                               + '</code></pre>')
        code_html_lines = []

    def flush_prose() -> None:
        """Merge consecutive prose lines into one paragraph."""
        nonlocal prose_buf
        if not prose_buf:
            return
        line_num = prose_buf[0][0]
        payload = " ".join(part for _, part in prose_buf)
        prose_buf = []
        if want_html and not section_open:
            open_section()
        line_start_open = stack.open_codes_ansi()
        line_render = render_inline(
            payload, stack, errors=errors,
            file_label=file_label, line_num=line_num, links=links,
        )
        line_end_close = stack.close_codes_ansi()
        ansi_chunks.append(
            "  " + line_start_open + line_render.ansi + line_end_close + "\r\n"
        )
        if want_html:
            html_chunks.append('<p class="cs-prose">' + line_render.html + '</p>')

    def emit_ansi_line(indent: str, body_ansi: str) -> None:
        """Emit one ANSI line: re-open any across-line tags at start, close them at end.
        body_ansi already contains the tag deltas this line introduces."""
        ansi_chunks.append(stack.open_codes_ansi() if False else "")
        # NOTE: stack here reflects state AFTER this line is processed. We want
        # the state at line START. Caller must capture that before invoking us.
        ansi_chunks.append(indent + body_ansi + "\r\n")

    for idx, raw_line in enumerate(lines, start=1):
        kind, payload = _classify(raw_line)

        if kind == "header":
            flush_prose()
            flush_code()
            close_section()
            if stack.depth:
                errors.append(
                    f"{file_label}:{idx}: header line `{payload}` while "
                    f"{stack.depth} inline tag(s) still open — did you forget <</tag>>? "
                    f"Close {stack.closers()} before the header."
                )
                while stack.depth:
                    stack.pop()
            shapes = _tag_shapes(payload)
            if shapes:
                # v4.4.0: an unspaced shift (`1<<n`) keeps its shift fix here,
                # one sentence for every shift on the line.
                shift = [x.group(1) for _, fix in shapes if fix and "shift operator" in fix
                         for x in [re.search(r"\(`([^`]* << [^`]*)`\)", fix)] if x]
                errors.append(
                    f"{file_label}:{idx}: tags are not rendered in a header line "
                    f"({', '.join(f'`{s}`' for s, _ in shapes)}); a header is plain text, "
                    f"so remove the tag or move it to the prose below"
                    + (f"; for the shift operator write it with spaces "
                       f"({', '.join(f'`{h}`' for h in shift)}), or move it to a 4-space code line"
                       if shift else "")
                )
            ansi_chunks.append(
                ANSI_OPEN["bold"] + ANSI_OPEN["amber"] + payload
                + ANSI_CLOSE["amber"] + ANSI_CLOSE["bold"] + "\r\n"
            )
            if want_html:
                open_section()
                html_chunks.append(f'<h3 class="cs-h">{_esc_html(payload)}</h3>')
            continue

        if kind == "blank":
            flush_prose()
            flush_code()
            ansi_chunks.append("\r\n")
            continue

        if kind == "code":
            flush_prose()
            if want_html and not section_open:
                open_section()
            # Capture stack state at line start so we can re-open on this line.
            line_start_open = stack.open_codes_ansi()
            line_render = render_inline(
                payload, stack, errors=errors,
                file_label=file_label, line_num=idx, code=True,
            )
            line_end_close = stack.close_codes_ansi()
            ansi_chunks.append(
                "    " + line_start_open + line_render.ansi + line_end_close + "\r\n"
            )
            if want_html:
                code_html_lines.append(line_render.html)
            continue

        # kind == "prose" — buffer until a blank line, header, or code block.
        flush_code()
        prose_buf.append((idx, payload))

    flush_prose()
    flush_code()
    close_section()

    if stack.depth:
        errors.append(
            f"{file_label}: EOF reached with {stack.depth} unclosed inline tag(s). "
            f"Add the closing <</tag>> to balance: {stack.closers()}."
        )
        # Don't try to recover — leave the ANSI as emitted; caller's downstream
        # validation will surface this.

    return "".join(ansi_chunks), "".join(html_chunks)



# --------------------------------------------------------------------------------------
# Tier file split: concepts vs examples.
# --------------------------------------------------------------------------------------


def split_tier_file(md_text: str, *, file_label: str, errors: list[str]
                    ) -> tuple[str, list[str]]:
    """Split tier-X.md into (concepts_md, [example1_md, example2_md, ...]).

    Divider: a line matching ^---+\\s*$.
    Examples are subdivided by `# EXAMPLE` headings within the post-divider section.
    """
    raw = md_text.replace("\r\n", "\n").rstrip("\n")
    lines = raw.split("\n")
    # Find the first divider.
    div_idx = None
    for idx, line in enumerate(lines):
        if DIVIDER_RE.match(line):
            div_idx = idx
            break
    if div_idx is None:
        # No divider → treat the whole file as concepts, no examples. Author may want
        # to add examples later; not an error.
        return ("\n".join(lines).rstrip() + "\n", [])

    concepts_md = "\n".join(lines[:div_idx]).rstrip() + "\n"
    rest = lines[div_idx + 1:]

    # Now split `rest` on `# EXAMPLE` headings (case-insensitive title prefix).
    examples: list[list[str]] = []
    current: list[str] | None = None
    for line in rest:
        if line.startswith("# ") and line[2:].strip().upper().startswith("EXAMPLE"):
            if current is not None:
                examples.append(current)
            current = [line]
        else:
            if current is None:
                # Stray content before the first EXAMPLE heading — skip with warning.
                if line.strip():
                    errors.append(
                        f"{file_label}: stray text after divider before first "
                        f"`# EXAMPLE` heading: `{line[:60]}…`"
                    )
                continue
            current.append(line)
    if current is not None:
        examples.append(current)

    if not examples:
        errors.append(
            f"{file_label}: divider present but no `# EXAMPLE N` headings found "
            f"in the examples section."
        )

    examples_md = ["\n".join(ex).rstrip() + "\n" for ex in examples]
    return concepts_md, examples_md


# --------------------------------------------------------------------------------------
# Bundle assembly.
# --------------------------------------------------------------------------------------


def warn_long_code_blocks(md_text: str, *, file_label: str,
                          errors: list[str]) -> None:
    """Soft-warn on consecutive code blocks longer than CODE_BLOCK_SOFT_LIMIT lines."""
    lines = md_text.replace("\r\n", "\n").split("\n")
    run = 0
    run_start = 0
    for idx, line in enumerate(lines, start=1):
        if line.startswith("    "):
            if run == 0:
                run_start = idx
            run += 1
        else:
            if run > CODE_BLOCK_SOFT_LIMIT:
                errors.append(
                    f"{file_label}:{run_start}: code block has {run} lines "
                    f"(soft limit: {CODE_BLOCK_SOFT_LIMIT}). Consider splitting."
                )
            run = 0
    if run > CODE_BLOCK_SOFT_LIMIT:
        errors.append(
            f"{file_label}:{run_start}: code block has {run} lines "
            f"(soft limit: {CODE_BLOCK_SOFT_LIMIT}). Consider splitting."
        )


def warn_unknown_qids(md_text: str, *, file_label: str, valid_qids: set[str],
                      errors: list[str]) -> None:
    """Warn if a qid reference (legacy `[qid:foo]` or v3.10 `<<qid:foo>>`)
    points to an id not in the question bank."""
    for regex, fmt in ((RE_QID_LEGACY, "[qid:{}]"), (RE_QID_V310, "<<qid:{}>>")):
        for m in regex.finditer(md_text):
            qid = m.group(1)
            if qid not in valid_qids:
                line_num = md_text.count("\n", 0, m.start()) + 1
                errors.append(
                    f"{file_label}:{line_num}: {fmt.format(qid)} references an unknown question. "
                    f"Check QUESTIONS in index.template.html."
                )


def warn_legacy_tag_usage(md_text: str, *, file_label: str,
                          errors: list[str]) -> None:
    """v3.10 — Per TAG_LEGACY_MODE, warn or error when legacy `[tag]...[/]`
    syntax appears in a content file. The migration tool (`--migrate-tags`)
    rewrites legacy syntax to the new `<<tag>>...<</tag>>` form. After all
    files are migrated, set TAG_LEGACY_MODE = 'error' to prevent regressions.

    Detection is conservative: we look for `[tag]` with a known color/bold
    tag name only — anything else (e.g. `[a-z]{1,2}` or non-color names) is
    treated as literal text and ignored, matching how the parser handles
    them. `[qid:...]` is detected directly.

    v4.3 (D28): only prose and header lines are scanned. In a 4-space code
    line every `[word]` is literal text (`sdata[tid]`, `x[red] = 0;`,
    `[[nodiscard]]`), since the renderer no longer reads legacy tags.
    """
    if TAG_LEGACY_MODE == "off":
        return

    # Blank the code lines, keeping line numbers.
    md_text = "\n".join(
        "" if _classify(line)[0] == "code" else line
        for line in md_text.replace("\r\n", "\n").split("\n"))

    findings: list[str] = []

    # Known-tag opens.
    for m in RE_OPEN_TAG_LEGACY.finditer(md_text):
        tag = m.group(1)
        if tag in VALID_TAGS:
            line_num = md_text.count("\n", 0, m.start()) + 1
            findings.append(f"{file_label}:{line_num}: legacy `[{tag}]` syntax")
            break  # one finding per file is enough — keep the report short
    else:
        # Closes only count as legacy if the file *also* has legacy opens; a
        # bare `[/]` on its own would be a parse error caught elsewhere. Skip.
        pass

    # Legacy qid syntax.
    for m in RE_QID_LEGACY.finditer(md_text):
        line_num = md_text.count("\n", 0, m.start()) + 1
        findings.append(f"{file_label}:{line_num}: legacy `[qid:...]` syntax")
        break

    if not findings:
        return

    msg_prefix = "ERROR" if TAG_LEGACY_MODE == "error" else "WARN "
    for f in findings:
        suffix = (" — fix or run `python3 build.py --migrate-tags`"
                  if TAG_LEGACY_MODE == "error"
                  else " — migrate to <<tag>>...<</tag>> via `python3 build.py --migrate-tags`")
        errors.append(f"{f}{suffix}  [{msg_prefix} legacy-tag-syntax]")


def warn_deleted_globals_in_js_content(md_text: str, *, file_label: str,
                                       errors: list[str]) -> None:
    """v3.9 — Scan JS content's FENCED CODE BLOCKS only (4-space-indent paragraphs)
    for references to APIs the JsEngine sandbox has deleted. A code-block
    example showing `globalThis.fetch(...)` would mislead the user, since
    that throws inside the worker. Prose mentions of these names are fine
    and pass through.

    Three shapes are caught, after <<tag>> markup is stripped from the line:
    `globalThis.<api>` / `self.<api>` / `window.<api>`, a bare call
    `<api>(...)` (the common `await fetch(url)`), and `new <api>(...)`.
    Names that merely contain an API name (`fake_fetch(`, `resp.fetch(`)
    are not flagged.
    """
    lines = md_text.replace("\r\n", "\n").split("\n")
    for idx, line in enumerate(lines, start=1):
        if not line.startswith("    "):
            continue  # prose — ignore (per v3.9 review's guidance)
        code = RE_QID_V310.sub(r"\1", line)
        code = RE_CLOSE_TAG_V310.sub("", RE_OPEN_TAG_V310.sub("", code))
        for api in sorted(JS_SANDBOX_DELETIONS):
            name = re.escape(api)
            shapes = (
                (rf"\b(globalThis|self|window)\s*\.\s*{name}\b", None),
                (rf"\bnew\s+{name}\b", f"new {api}"),
                (rf"(?<![\w$.]){name}\s*\(", f"{api}("),
            )
            for pattern, label in shapes:
                m = re.search(pattern, code)
                if not m:
                    continue
                shown = label or f"{m.group(1)}.{api}"
                errors.append(
                    f"{file_label}:{idx}: code block references "
                    f"sandbox-deleted API '{shown}'. The JsEngine worker "
                    f"removes {api} at boot — examples using it will throw."
                )
                break  # one finding per API per line


RE_LAUNCH = re.compile(r"<<<([^<>]*)>>>")
RE_TAG_SHAPED = re.compile(r"(?<!<)<</?[a-z]+>>(?!>)")


def _strip_valid_tags(code: str) -> str:
    """A code line without its colour markup and qid links."""
    code = RE_QID_V310.sub(r"\1", code)
    keep = lambda m: "" if m.group(1) in VALID_TAGS else m.group(0)
    return RE_CLOSE_TAG_V310.sub(keep, RE_OPEN_TAG_V310.sub(keep, code))


def warn_cpp_launch_and_shift(md_text: str, *, file_label: str,
                              errors: list[str]) -> None:
    """v4.3 — C++/CUDA/HIP content code lines (spec 3.2, 7; HIP-SPEC 3.2):
    - a `<<<...>>>` launch with no comma (`k<<<n>>>(x)`): write
      `<<<blocks, threads>>>`;
    - an unspaced shift that reads as a tag (`a<<b>>c`): it renders as
      literal text only while `b` is not a colour name; write `a << b >> c`.
    """
    for idx, line in enumerate(md_text.replace("\r\n", "\n").split("\n"), start=1):
        kind, payload = _classify(line)
        if kind != "code":
            continue
        code = _strip_valid_tags(payload)
        for m in RE_LAUNCH.finditer(code):
            if "," not in m.group(1):
                errors.append(f"{file_label}:{idx}: launch `{m.group(0)}` has no comma; "
                              f"write `<<<blocks, threads>>>`")
        for m in RE_TAG_SHAPED.finditer(code):
            errors.append(f"{file_label}:{idx}: `{m.group(0)}` in code reads like a tag; "
                          f"put spaces around shift operators (`a << b >> c`)")


def warn_rust_question_tags(template_text: str, *, errors: list[str]) -> None:
    """v4.0 Stage 2 — verify every grader tag on a Rust question is in the closed
    RUST_QUESTION_TAGS set. These are `grader_tags` (they pick RustEngine's
    refined mismatch message); the topic `tags` are checked by
    warn_question_tags_and_hints against TAG_VOCAB. The Rust questions live
    between STAGE2 sentinels in src/index.template.html; absence of the block is
    not an error (Stage 2 may be reverted), but any tag outside the closed set
    is fatal.

    Grader tags appear as JSON arrays of double-quoted strings:
    `"grader_tags":["mutability"]`. We scan inside the marked block and extract
    every quoted string from every "grader_tags":[...] occurrence.
    """
    s = template_text.find(RUST_QS_BEGIN)
    e = template_text.find(RUST_QS_END, s + len(RUST_QS_BEGIN) if s >= 0 else 0)
    if s < 0 or e < 0:
        return  # Block not present — Stage 2 not landed; no Rust questions to check.
    block = template_text[s:e]
    # Find every `"grader_tags":[ ... ]` array body. Tag values are simple identifiers
    # (no nested brackets), so `[^\]]*` is safe inside the array.
    for m in re.finditer(r'"grader_tags"\s*:\s*\[([^\]]*)\]', block):
        body = m.group(1)
        for tag_m in re.finditer(r'"([^"]+)"', body):
            tag = tag_m.group(1)
            if tag not in RUST_QUESTION_TAGS:
                line_num = (template_text.count("\n", 0, s + m.start()) + 1)
                errors.append(
                    f"src/index.template.html:{line_num}: unknown Rust grader tag "
                    f"'{tag}'. Closed set: {', '.join(sorted(RUST_QUESTION_TAGS))}. "
                    f"Add to RUST_QUESTION_TAGS in build.py first if introducing a new tag."
                )


# Question id prefix -> track, for the topic-tag / hint-ladder lint below.
QID_TRACK_PREFIX = {"sql_": "sql", "py_": "python", "js_": "javascript", "rs_": "rust",
                    "cpp_": "cpp", "cuda_": "cuda", "hip_": "hip"}
HINT_LADDER_LEN = 3  # nudge, concept, near-miss
QUESTION_TAGS_RANGE = (1, 3)
_QID_RE = re.compile(r"""(?<![\w$])["']?id["']?\s*:\s*["']([a-z0-9_]+)["']""")
_QTAGS_RE = re.compile(r"""(?<![\w"'])(?:"tags"|'tags'|tags)\s*:\s*(?=\[)""")
_QHINTS_RE = re.compile(r"""(?<![\w"'])(?:"hints"|'hints'|hints)\s*:\s*(?=\[)""")


def questions_end(template_text: str, q_start: int) -> int:
    """Index of the end of the QUESTIONS literal: the `/* QUESTIONS_END */`
    marker, else the last `*_QUESTIONS_END` marker, else end of text."""
    at = template_text.find(QUESTIONS_END, q_start)
    if at >= 0:
        return at
    last = None
    for last in QUESTIONS_END_FALLBACK_RE.finditer(template_text, q_start):
        pass
    return last.start() if last else len(template_text)


def extract_pattern_block(template_text: str, track: str) -> tuple[int, str] | None:
    """(offset, text) of the cpp/cuda/hip question block between its markers,
    or None when a marker is missing."""
    begin, end = PATTERN_QS_MARKERS[track]
    s = template_text.find(begin)
    e = template_text.find(end, s + len(begin)) if s >= 0 else -1
    if s < 0 or e < 0:
        return None
    return s + len(begin), template_text[s + len(begin):e]


def pattern_question_errors(q: dict, label: str, *, errors: list[str]) -> None:
    """`ctx` and `assertion` of one cpp, cuda or hip question (spec 2.2/3.2)."""
    ctx = q.get("ctx")
    if not isinstance(ctx, dict) or ctx.get("kind") not in PATTERN_CTX_KINDS:
        errors.append(f"{label}: `ctx` must be an object with `kind` one of "
                      f"{', '.join(PATTERN_CTX_KINDS)}")
    elif not all(isinstance(v, str) for kk, v in ctx.items() if kk != "kind"):
        errors.append(f"{label}: `ctx` fields (sig, pre, head, tail, prelude) "
                      f"must be strings")
    a = q.get("assertion")
    if not isinstance(a, dict):
        errors.append(f"{label}: `assertion` must be an object")
        return
    if a.get("type") != "pattern":
        errors.append(f"{label}: `assertion.type` must be \"pattern\"")
    if not isinstance(a.get("structure"), str) or not a["structure"].strip():
        errors.append(f"{label}: `assertion.structure` must be a non-empty string")
    alts = a.get("structure_alts", [])
    if not isinstance(alts, list) or not all(isinstance(x, str) and x.strip() for x in alts):
        errors.append(f"{label}: `assertion.structure_alts` must be a list of "
                      f"non-empty strings")
    dt = a.get("decl_types")
    if not isinstance(dt, dict):
        errors.append(f"{label}: `assertion.decl_types` must be an object "
                      f"(empty when the key declares nothing)")
    else:
        for name, v in dt.items():
            if (not isinstance(v, dict) or not isinstance(v.get("type"), str)
                    or not isinstance(v.get("deduce", ""), str)):
                errors.append(f"{label}: decl_types[{name!r}] must be "
                              f"{{\"type\": str, \"deduce\"?: str}}")


def core_asks(track: str, content_dir: Path, valid_qids: set[str], *, errors: list[str]) -> dict:
    """v5.0: src/content/asks/<track>.json, what a core prompt asks for and the result cannot show (askOf in the page,
    tests/asks.mjs). {id: {asks: [what, pattern], names: [column], again: [[setup, expression, value, reply?]]}}"""
    path = content_dir / "asks" / f"{track}.json"
    if not path.is_file():
        return {}
    table = json.loads(path.read_text(encoding="utf-8"))
    for qid, a in table.items():
        asks, names, again = a.get("asks", ["", "."]), a.get("names", []), a.get("again", [])
        if (qid not in valid_qids or not a or set(a) - {"asks", "names", "again"} or len(asks) != 2
                or not all(isinstance(x, str) for x in asks + names)
                or not all(3 <= len(x) <= 4 and isinstance(x[0], str) and isinstance(x[1], str) for x in again)):
            errors.append(f"asks/{path.name}: {qid} is not a core question, or not of the form asks, names, again")
            continue
        try:
            re.compile(asks[1])
        except re.error as e:
            errors.append(f"asks/{path.name}: {qid}: the pattern does not compile ({e})")
    return table


def core_coach(track: str, content_dir: Path, *, errors: list[str]) -> dict:
    """v5.0 (LQ1): src/content/coach/<track>.json, `{id: [[pattern, text], ...]}` as in a beginner item. The page
    shows a text after a refused answer and never grades with it, so the tables are in the content bundle."""
    path = content_dir / "coach" / f"{track}.json"
    if not path.is_file():
        return {}
    table = json.loads(path.read_text(encoding="utf-8"))
    prefix = {"python": "py", "javascript": "js", "rust": "rs"}.get(track, track)
    want = [f"{prefix}_intro_{k:02d}" for k in range(1, CORE_COACHED.get(track, 5) + 1)]
    if list(table) != want:
        errors.append(f"{path.name}: the coach tables are for {', '.join(want)}, in this order (LEARNING.md LQ1)")
    for qid, rows in table.items():
        if not isinstance(rows, list) or not rows or not all(
                isinstance(r, list) and len(r) == 2 and all(isinstance(x, str) and x.strip() for x in r) for r in rows):
            errors.append(f"{path.name}: {qid} must be a list of [pattern, text]")
            continue
        for rx, _ in rows:
            why = coach_regex_problem(rx)
            if why:
                errors.append(f"{path.name}: {qid}: coach pattern {rx!r} {why} (L-12)")
    return table


def warn_pattern_question_shape(template_text: str, *, errors: list[str],
                                hip_final: bool | None = None) -> None:
    """v4.3 — shape lint for the cpp, cuda and hip question blocks (spec
    2.2/3.2; HIP-SPEC 3.2).

    Each block must be pure JSON (`"cpp": {"introductory": [...], ...}`, one
    trailing comma allowed after the closing brace): no identifiers. Every
    question needs `ctx` with a valid `kind`, `assertion.type == "pattern"`,
    a string `structure`, `structure_alts` as a list of strings, and
    `decl_types` as an object (it may be empty). No `grader_tags` (D10).
    A track in PATTERN_QS_MAY_BE_EMPTY may hold `{}` (no questions yet).
    hip only: every question has a boolean `hip_specific`, and a qa reject
    may carry `fails_in` (one of HIP_FAILS_IN) when it does not compile
    (`why`, not `intentional`). Neither field is allowed in another track.
    hip questions, their `qa` and their rejects may carry only the keys in
    HIP_QUESTION_KEYS / HIP_QA_KEYS / HIP_REJECT_KEYS. Once the hip bank is
    final (`hip_final`, default hip_bank_final()), `{}` is no longer allowed
    and each hip tier must hold exactly 10 questions."""
    if hip_final is None:
        hip_final = hip_bank_final()
    line = lambda i: template_text.count("\n", 0, i) + 1
    for track in PATTERN_QS_MARKERS:
        if track not in TRACKS:
            continue
        found = extract_pattern_block(template_text, track)
        if found is None:
            errors.append(f"src/index.template.html: {track} question markers "
                          f"{' / '.join(PATTERN_QS_MARKERS[track])} not found")
            continue
        at, block = found
        where = f"src/index.template.html:{line(at)}"
        body = block.strip()
        if body.endswith(","):
            body = body[:-1]
        try:
            data = json.loads("{" + body + "}")
        except ValueError as e:
            errors.append(f"{where}: the {track} question block is not pure JSON "
                          f"(quoted keys, no identifiers, no trailing commas): {e}")
            continue
        if list(data) != [track]:
            errors.append(f"{where}: the {track} block must hold one key, \"{track}\", "
                          f"has {list(data)}")
            continue
        tiers = data[track]
        final = track == "hip" and hip_final
        if track in PATTERN_QS_MAY_BE_EMPTY and tiers == {} and not final:
            continue
        if not isinstance(tiers, dict) or list(tiers) != list(TIER_NUMS):
            errors.append(f"{where}: {track} must map each of {list(TIER_NUMS)} "
                          f"(in order) to a list of questions"
                          + (" (tests/hip_bank.json says the hip bank is final)" if final else ""))
            continue
        if final:
            for tier, qs in tiers.items():
                if isinstance(qs, list) and len(qs) != GATE_PER_TIER:
                    errors.append(f"{where}: {track}.{tier} has {len(qs)} questions; the final "
                                  f"hip bank has {GATE_PER_TIER} per tier (tests/hip_bank.json)")
        for tier, qs in tiers.items():
            if not isinstance(qs, list):
                errors.append(f"{where}: {track}.{tier} must be a list")
                continue
            for k, q in enumerate(qs):
                qid = q.get("id") if isinstance(q, dict) else None
                label = f"{where}: {track}.{tier}[{k}] ({qid or 'no id'})"
                if not isinstance(q, dict):
                    errors.append(f"{label}: a question must be an object")
                    continue
                if not isinstance(qid, str) or not qid.startswith(track + "_"):
                    errors.append(f"{label}: `id` must be a string starting with `{track}_`")
                if "grader_tags" in q:
                    errors.append(f"{label}: `grader_tags` is Rust-only (D10)")
                if track == "hip":
                    if not isinstance(q.get("hip_specific"), bool):
                        errors.append(f"{label}: `hip_specific` must be true or false "
                                      f"(HIP-SPEC 5.1)")
                    for key in q:
                        if key not in HIP_QUESTION_KEYS:
                            errors.append(f"{label}: unknown question key `{key}` "
                                          f"(a hip question has {', '.join(HIP_QUESTION_KEYS)})")
                elif "hip_specific" in q:
                    errors.append(f"{label}: `hip_specific` is hip-only")
                qa = q.get("qa")
                if track == "hip" and isinstance(qa, dict):
                    for key in qa:
                        if key not in HIP_QA_KEYS:
                            errors.append(f"{label}: unknown `qa` key `{key}` "
                                          f"(a hip qa has {', '.join(HIP_QA_KEYS)})")
                rejects = qa.get("reject") if isinstance(qa, dict) else None
                for rk, rj in enumerate(rejects if isinstance(rejects, list) else []):
                    if track == "hip" and isinstance(rj, dict):
                        for key in rj:
                            if key not in HIP_REJECT_KEYS:
                                errors.append(f"{label}: qa.reject[{rk}] unknown key `{key}` "
                                              f"(a hip reject has {', '.join(HIP_REJECT_KEYS)})")
                    if not isinstance(rj, dict) or "fails_in" not in rj:
                        continue
                    if track != "hip":
                        errors.append(f"{label}: qa.reject[{rk}] `fails_in` is hip-only")
                    elif rj["fails_in"] not in HIP_FAILS_IN:
                        errors.append(f"{label}: qa.reject[{rk}] `fails_in` must be one of "
                                      f"{', '.join(HIP_FAILS_IN)}, has {rj['fails_in']!r}")
                    elif "why" not in rj or "intentional" in rj:
                        errors.append(f"{label}: qa.reject[{rk}] `fails_in` is for a reject "
                                      f"that does not compile (`why`, not `intentional`)")
                pattern_question_errors(q, label, errors=errors)


def warn_question_tags_and_hints(template_text: str, *, errors: list[str]) -> None:
    """Check each question's topic `tags` against `const TAG_VOCAB` and its
    `hints` ladder length.

    TAG_VOCAB and both arrays are written as JSON (double-quoted strings), so
    they are read with json's raw_decode, which copes with `]` inside a hint.
    A question is the text from its `id:` to the next question's `id:`, the
    same id regex extract_valid_qids uses; its track comes from the id prefix.
    Rules: a track listed in TAG_VOCAB needs 1-3 distinct tags per question,
    all from that track's list; `hints`, when present, is exactly 3 non-empty
    strings."""
    dec = json.JSONDecoder()
    line = lambda i: template_text.count("\n", 0, i) + 1
    where = lambda i: f"src/index.template.html:{line(i)}"

    m = re.search(r"\bconst\s+TAG_VOCAB\s*=\s*(?=\{)", template_text)
    vocab: dict = {}
    if m:
        try:
            vocab, _ = dec.raw_decode(template_text, m.end())
        except ValueError as e:
            errors.append(f"{where(m.start())}: TAG_VOCAB is not valid JSON ({e})")
            return
        if set(vocab) != set(TRACKS):
            errors.append(f"{where(m.start())}: TAG_VOCAB tracks {sorted(vocab)} "
                          f"do not match build.py TRACKS {sorted(TRACKS)}")
        for tr, tags in vocab.items():
            if (not isinstance(tags, list) or not tags
                    or not all(isinstance(x, str) and x for x in tags)
                    or len(set(tags)) != len(tags)):
                errors.append(f"{where(m.start())}: TAG_VOCAB['{tr}'] must be a "
                              f"non-empty list of distinct strings")

    q_start = template_text.find("const QUESTIONS")
    if q_start < 0:
        return
    q_end = questions_end(template_text, q_start)
    ids = list(_QID_RE.finditer(template_text, q_start, q_end))
    for k, idm in enumerate(ids):
        qid = idm.group(1)
        end = ids[k + 1].start() if k + 1 < len(ids) else q_end
        track = next((tr for pre, tr in QID_TRACK_PREFIX.items() if qid.startswith(pre)), None)

        def read_array(rx, key):
            found = list(rx.finditer(template_text, idm.end(), end))
            if len(found) > 1:
                errors.append(f"{where(found[1].start())}: {qid} has `{key}` twice")
            if not found:
                return None, idm.start()
            try:
                val, _ = dec.raw_decode(template_text, found[0].end())
            except ValueError:
                errors.append(f"{where(found[0].start())}: {qid} `{key}` must be a JSON "
                              f"array of double-quoted strings")
                return None, found[0].start()
            return val, found[0].start()

        tags, t_at = read_array(_QTAGS_RE, "tags")
        if tags is None:
            if track in vocab:
                errors.append(f"{where(idm.start())}: {qid} has no `tags` "
                              f"(1-3 from TAG_VOCAB['{track}'])")
        elif track not in vocab:
            errors.append(f"{where(t_at)}: {qid} has `tags` but TAG_VOCAB has no "
                          f"'{track}' list")
        else:
            lo, hi = QUESTION_TAGS_RANGE
            if not isinstance(tags, list) or not lo <= len(tags) <= hi:
                errors.append(f"{where(t_at)}: {qid} needs {lo}-{hi} tags, "
                              f"has {len(tags) if isinstance(tags, list) else tags!r}")
            else:
                if len(set(tags)) != len(tags):
                    errors.append(f"{where(t_at)}: {qid} repeats a tag: {tags}")
                for tag in tags:
                    if tag not in vocab[track]:
                        errors.append(f"{where(t_at)}: {qid} tag '{tag}' is not in "
                                      f"TAG_VOCAB['{track}']")

        hints, h_at = read_array(_QHINTS_RE, "hints")
        if hints is not None and (
                not isinstance(hints, list) or len(hints) != HINT_LADDER_LEN
                or not all(isinstance(h, str) and h.strip() for h in hints)):
            n = len(hints) if isinstance(hints, list) else type(hints).__name__
            errors.append(f"{where(h_at)}: {qid} `hints` must be {HINT_LADDER_LEN} "
                          f"non-empty strings (nudge, concept, near-miss), has {n}")


def build_track_bundle(track: str, content_dir: Path, *, valid_qids: set[str],
                       errors: list[str], links: Links | None = None) -> dict:
    """Build the {cheatsheet, tiers, examples} dict for one track."""
    track_dir = content_dir / track
    if not track_dir.is_dir():
        raise FileNotFoundError(f"missing content dir: {track_dir}")

    # Cheatsheet: ANSI + HTML.
    cs_path = track_dir / "cheatsheet.md"
    if not cs_path.is_file():
        raise FileNotFoundError(f"missing {cs_path}")
    cs_text = cs_path.read_text(encoding="utf-8")
    warn_long_code_blocks(cs_text, file_label=str(cs_path), errors=errors)
    warn_unknown_qids(cs_text, file_label=str(cs_path),
                      valid_qids=valid_qids, errors=errors)
    warn_legacy_tag_usage(cs_text, file_label=str(cs_path), errors=errors)
    if track in PATTERN_CONTENT_TRACKS:
        warn_cpp_launch_and_shift(cs_text, file_label=str(cs_path), errors=errors)
    if track == "javascript":
        warn_deleted_globals_in_js_content(cs_text, file_label=str(cs_path),
                                           errors=errors)
    cs_ansi, cs_html = render_markdown(
        cs_text, want_html=True, file_label=str(cs_path), errors=errors, links=links,
    )

    # Tiers: ANSI only for concepts; ANSI per example.
    tiers: dict[str, str] = {}
    examples: dict[str, list[str]] = {}
    for tier_name, tier_num in TIER_NUMS.items():
        tier_path = track_dir / f"tier-{tier_name}.md"
        if not tier_path.is_file():
            raise FileNotFoundError(f"missing {tier_path}")
        tier_text = tier_path.read_text(encoding="utf-8")
        warn_long_code_blocks(tier_text, file_label=str(tier_path), errors=errors)
        warn_unknown_qids(tier_text, file_label=str(tier_path),
                          valid_qids=valid_qids, errors=errors)
        warn_legacy_tag_usage(tier_text, file_label=str(tier_path), errors=errors)
        if track in PATTERN_CONTENT_TRACKS:
            warn_cpp_launch_and_shift(tier_text, file_label=str(tier_path), errors=errors)
        if track == "javascript":
            warn_deleted_globals_in_js_content(tier_text, file_label=str(tier_path),
                                               errors=errors)
        concepts_md, example_mds = split_tier_file(
            tier_text, file_label=str(tier_path), errors=errors,
        )
        concepts_ansi, _ = render_markdown(
            concepts_md, want_html=False,
            file_label=f"{tier_path}#concepts", errors=errors, links=links,
        )
        tiers[str(tier_num)] = concepts_ansi
        ex_ansis: list[str] = []
        for ei, ex_md in enumerate(example_mds, start=1):
            ex_ansi, _ = render_markdown(
                ex_md, want_html=False,
                file_label=f"{tier_path}#example-{ei}", errors=errors, links=links,
            )
            ex_ansis.append(ex_ansi)
        examples[str(tier_num)] = ex_ansis

    return {
        "cheatsheet": {"ansi": cs_ansi, "html": cs_html},
        "tiers": tiers,
        "examples": examples,
        "coach": core_coach(track, content_dir, errors=errors),
        "asks": core_asks(track, content_dir, valid_qids, errors=errors),
    }


def extract_valid_qids(template_text: str) -> set[str]:
    """Pull the set of valid question ids out of the template's QUESTIONS const.

    Matches both the bare-key single-quote form used by SQL/Python/JS
    (`id:'sql_intro_01'`) AND the quoted-key double-quote form of the Rust,
    C++, CUDA and HIP blocks (`"id":"rs_intro_01"`, `"id":"cpp_intro_01"`). The
    optional quotes around the `id` key plus either quote style on the value
    cover both; without this the pattern-track qids would be invisible to
    `warn_unknown_qids`, so a `<<qid:rs_...>>` reference in content would be
    flagged as unknown."""
    return set(re.findall(r"""["']?id["']?\s*:\s*["']([a-z0-9_]+)["']""", template_text))


# --------------------------------------------------------------------------------------
# Migration tool: rewrite content files from legacy `[tag]...[/]` syntax to
# v3.10 `<<tag>>...<</tag>>` syntax. Preserves every non-tag byte exactly so
# the rendered bundle is unchanged.
# --------------------------------------------------------------------------------------


def _migrate_one_file(text: str, *, file_label: str,
                      errors: list[str]) -> tuple[str, int]:
    """Rewrite a single markdown file's tag tokens. Returns (new_text, n_changes).

    Walks the source maintaining a tag stack so that legacy `[/]` close tokens
    can be rewritten to the correctly-named `<</tag>>` closer for the
    most-recent open. v3.10-syntax tokens already in the file pass through
    unchanged. Plain `[` / `<` characters that aren't part of any token are
    preserved literally.
    """
    out: list[str] = []
    stack: list[str] = []
    i = 0
    n = len(text)
    n_changes = 0
    line_no = 1

    while i < n:
        c = text[i]
        if c == "\n":
            out.append(c)
            i += 1
            line_no += 1
            continue
        if c not in ("[", "<"):
            # Fast path: emit text until the next interesting character or EOL.
            j = i + 1
            while j < n and text[j] not in ("[", "<", "\n"):
                j += 1
            out.append(text[i:j])
            i = j
            continue

        # v3.10 already-migrated tokens — pass through, but track stack for
        # downstream legacy-close handling consistency.
        if c == "<":
            m = RE_CLOSE_TAG_V310.match(text, i)
            if m:
                tag = m.group(1)
                if stack and stack[-1] == tag:
                    stack.pop()
                # else: structural error; the build's lint will surface it.
                out.append(m.group(0))
                i = m.end()
                continue
            m = RE_QID_V310.match(text, i)
            if m:
                out.append(m.group(0))
                i = m.end()
                continue
            m = RE_OPEN_TAG_V310.match(text, i)
            if m:
                tag = m.group(1)
                if tag in VALID_TAGS:
                    stack.append(tag)
                out.append(m.group(0))
                i = m.end()
                continue
            out.append("<")
            i += 1
            continue

        # c == "[" — try legacy tokens.
        m = RE_CLOSE_TAG_LEGACY.match(text, i)
        if m:
            if not stack:
                errors.append(
                    f"{file_label}:{line_no}: stray [/] with no matching open tag"
                )
                out.append(m.group(0))  # leave it for the build lint to catch
                i = m.end()
                continue
            tag = stack.pop()
            out.append(f"<</{tag}>>")
            n_changes += 1
            i = m.end()
            continue

        m = RE_QID_LEGACY.match(text, i)
        if m:
            out.append(f"<<qid:{m.group(1)}>>")
            n_changes += 1
            i = m.end()
            continue

        m = RE_OPEN_TAG_LEGACY.match(text, i)
        if m:
            tag = m.group(1)
            if tag in VALID_TAGS:
                stack.append(tag)
                out.append(f"<<{tag}>>")
                n_changes += 1
                i = m.end()
                continue
            # Unknown tag name (e.g. `[abc]` where abc isn't a color) — pass
            # through; the build lint will warn separately.
            out.append(m.group(0))
            i = m.end()
            continue

        # A '[' that isn't part of any pattern — pass through.
        out.append("[")
        i += 1

    if stack:
        errors.append(
            f"{file_label}: EOF reached during migration with {len(stack)} "
            f"unclosed tag(s) on stack: {stack!r}. The legacy source is malformed; "
            f"close tags before re-running --migrate-tags."
        )

    return "".join(out), n_changes


def migrate_tags(repo_root: Path) -> int:
    """Walk every content markdown file under src/content/<track>/ and rewrite
    legacy tag syntax to v3.10 syntax in place. Returns 0 on success, 1 if any
    file produced a structural error during migration.
    """
    content_dir = repo_root / "src" / "content"
    if not content_dir.is_dir():
        print(f"FATAL: missing {content_dir}", file=sys.stderr)
        return 2

    targets: list[Path] = []
    for track_dir in sorted(content_dir.iterdir()):
        if not track_dir.is_dir():
            continue
        cs = track_dir / "cheatsheet.md"
        if cs.is_file():
            targets.append(cs)
        for tier_name in TIER_NUMS:
            tp = track_dir / f"tier-{tier_name}.md"
            if tp.is_file():
                targets.append(tp)

    if not targets:
        print("No content files found under src/content/<track>/.")
        return 0

    errors: list[str] = []
    total_changes = 0
    n_files_changed = 0
    for path in targets:
        original = path.read_text(encoding="utf-8")
        new_text, changes = _migrate_one_file(
            original, file_label=str(path), errors=errors,
        )
        if changes > 0:
            path.write_text(new_text, encoding="utf-8")
            n_files_changed += 1
            total_changes += changes
            print(f"  migrated {path}  ({changes} tag tokens rewritten)")
        else:
            print(f"  unchanged {path}")

    if errors:
        print("\nMigration errors:", file=sys.stderr)
        for e in errors:
            print(f"  {e}", file=sys.stderr)
        return 1

    print(f"\nMigration complete: {n_files_changed} file(s) updated, "
          f"{total_changes} tag tokens rewritten total.")
    print("Run `python3 build.py --check` to verify; per-track bundle md5s "
          "should match the pre-migration values.")
    return 0


# --------------------------------------------------------------------------------------
# Vendored-file manifest (v4.3.1, E1-6). vendor/MANIFEST.json holds a sha384 of
# every git-tracked file under vendor/ except itself; `build.py` / `--check`
# verify it and `--update-vendor-manifest` rewrites it.
#
# Hashes are over the git blob form, so a CRLF checkout (OneDrive, Windows with
# core.autocrlf) and an LF one (CI) agree:
#   - a text file has every CRLF turned into LF before hashing (what
#     `.gitattributes` `text=auto eol=lf` stores; a lone CR is kept);
#   - a binary file is hashed as it is.
# Text vs binary is by extension: VENDOR_TEXT_EXT is text, VENDOR_BINARY_EXT is
# binary (the same list `.gitattributes` marks `binary`; --check compares the
# two), and any other extension falls back to git's own `text=auto` rule (a
# NUL byte in the first 8000 bytes means binary), which a CRLF/LF change cannot
# flip. The value is `sha384-<base64>`, the same form as an SRI hash and as the
# tables in vendor/SOURCES.md.
# --------------------------------------------------------------------------------------

VENDOR_DIR = "vendor"
VENDOR_MANIFEST = "vendor/MANIFEST.json"
VENDOR_TEXT_EXT = frozenset({".js", ".mjs", ".css", ".md", ".json", ".txt", ".html", ".svg"})
VENDOR_BINARY_EXT = frozenset({".woff2", ".woff", ".ttf", ".otf", ".wasm", ".png", ".ico",
                               ".jpg", ".gif", ".zip", ".gz"})
# OS litter (OneDrive / Explorer / Finder) that is never part of the vendored set.
VENDOR_IGNORE_NAMES = frozenset({"desktop.ini", "Thumbs.db", ".DS_Store"})


def _vendor_is_text(rel: str, data: bytes) -> bool:
    ext = Path(rel).suffix.lower()
    if ext in VENDOR_TEXT_EXT:
        return True
    if ext in VENDOR_BINARY_EXT:
        return False
    return b"\0" not in data[:8000]


def vendor_digest(rel: str, data: bytes) -> tuple[str, int]:
    """(`sha384-<base64>`, size) of a vendor file's git blob form."""
    if _vendor_is_text(rel, data):
        data = data.replace(b"\r\n", b"\n")
    return "sha384-" + base64.b64encode(hashlib.sha384(data).digest()).decode("ascii"), len(data)


def _vendor_files_on_disk(repo_root: Path) -> list[str]:
    root = repo_root / VENDOR_DIR
    out = []
    for f in root.rglob("*"):
        if not f.is_file() or f.name in VENDOR_IGNORE_NAMES:
            continue
        rel = f.relative_to(repo_root).as_posix()
        if rel != VENDOR_MANIFEST:
            out.append(rel)
    return sorted(out)


def check_vendor_manifest(repo_root: Path, *, errors: list[str]) -> None:
    """Every file under vendor/ (on disk, so no git needed) must be listed in
    vendor/MANIFEST.json with a matching sha384, and every listed file must
    exist."""
    regen = "run `python build.py --update-vendor-manifest`"
    path = repo_root / VENDOR_MANIFEST
    if not path.is_file():
        errors.append(f"{VENDOR_MANIFEST}: missing; {regen} and commit it")
        return
    try:
        doc = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(doc, dict):
            raise ValueError(f"top level is {type(doc).__name__}, not an object")
        if "files" not in doc:
            raise ValueError("no `files` key")
        listed = doc["files"]
        if not isinstance(listed, dict):
            raise ValueError("`files` is not an object")
    except (ValueError, KeyError, TypeError) as e:
        errors.append(f"{VENDOR_MANIFEST}: unreadable ({e}); {regen}")
        return
    on_disk = _vendor_files_on_disk(repo_root)
    for rel in on_disk:
        entry = listed.get(rel)
        if entry is None:
            errors.append(f"{rel}: not in {VENDOR_MANIFEST} (an untracked extra file?). "
                          f"Remove it, or `git add` it, record its source in "
                          f"vendor/SOURCES.md and {regen}")
            continue
        digest, size = vendor_digest(rel, (repo_root / rel).read_bytes())
        want = entry.get("sha384") if isinstance(entry, dict) else None
        if digest != want:
            errors.append(f"{rel}: sha384 does not match {VENDOR_MANIFEST} "
                          f"(file {digest} {size:,} bytes, manifest {want}); the vendored "
                          f"file was changed. Restore it, or if the change is intended, "
                          f"record it in vendor/SOURCES.md, change sw.js and {regen}")
    for rel in sorted(set(listed) - set(on_disk)):
        errors.append(f"{rel}: listed in {VENDOR_MANIFEST} but missing from disk; "
                      f"restore it or {regen}")


def check_gitattributes_binary(repo_root: Path, *, errors: list[str]) -> None:
    """Every VENDOR_BINARY_EXT extension must have a `*.ext binary` line in
    .gitattributes, so git (which stores those files unconverted) and the
    manifest (which hashes them unconverted) never disagree. Other binary
    lines are allowed."""
    path = repo_root / ".gitattributes"
    if not path.is_file():
        return
    marked = set()
    for line in path.read_text(encoding="utf-8").splitlines():
        parts = line.split()
        if len(parts) >= 2 and parts[0].startswith("*.") and "binary" in parts[1:]:
            marked.add(parts[0][1:].lower())
    missing = VENDOR_BINARY_EXT - marked
    if missing:
        errors.append(f".gitattributes: VENDOR_BINARY_EXT in build.py lists extensions "
                      f"that are not marked binary ({' '.join(sorted(missing))}); add a "
                      f"`*.ext binary` line for each")


def update_vendor_manifest(repo_root: Path) -> int:
    """Rewrite vendor/MANIFEST.json from the git-tracked files under vendor/
    (a disk walk when git is unavailable)."""
    try:
        out = subprocess.run(["git", "ls-files", "-z", "--", VENDOR_DIR], cwd=repo_root,
                             capture_output=True, check=True).stdout
        files = sorted(p for p in out.decode("utf-8").split("\0") if p and p != VENDOR_MANIFEST)
        source = "git ls-files"
    except (OSError, subprocess.CalledProcessError):
        files = _vendor_files_on_disk(repo_root)
        source = "disk walk (git unavailable)"
    entries = {}
    missing = []
    for rel in files:
        if not (repo_root / rel).is_file():
            missing.append(rel)  # tracked (in the index) but deleted from disk
            continue
        digest, size = vendor_digest(rel, (repo_root / rel).read_bytes())
        entries[rel] = {"bytes": size, "sha384": digest}
    manifest = {
        "about": "sha384 of every git-tracked file under vendor/ except this one, over "
                 "the git blob form (CRLF -> LF for text files). Verified by "
                 "`python build.py --check`; rewrite with "
                 "`python build.py --update-vendor-manifest`. See vendor/SOURCES.md.",
        "algorithm": "sha384",
        "files": entries,
    }
    text = json.dumps(manifest, indent=2, sort_keys=True) + "\n"
    (repo_root / VENDOR_MANIFEST).write_text(text, encoding="utf-8", newline="\n")
    print(f"Wrote {VENDOR_MANIFEST}: {len(entries)} files (from {source})")
    for rel, e in entries.items():
        print(f"  {e['sha384']}  {e['bytes']:>9,}  {rel}")
    extra = sorted(set(_vendor_files_on_disk(repo_root)) - set(entries))
    for rel in extra:
        print(f"  NOTE: {rel} is on disk but not tracked by git; --check will fail "
              f"until it is removed or added and the manifest is rewritten")
    for rel in missing:
        print(f"  NOTE: {rel} is tracked but missing from disk; left out of the "
              f"manifest. Restore it (`git checkout -- {rel}`) or `git rm` it, then "
              f"rewrite the manifest")
    return 1 if extra or missing else 0


def short_hash(text: str) -> str:
    """sha256 of LF-normalized UTF-8 text, 12 hex chars. Normalizing line endings
    keeps the stamp identical on a Windows (autocrlf) checkout and in CI. sw.js
    holds a file against its stamp before it stores it."""
    data = text.replace("\r\n", "\n").encode("utf-8")
    return hashlib.sha256(data).hexdigest()[:12]


def check_nojekyll(repo_root: Path, *, errors: list[str]) -> None:
    """GitHub Pages must publish the files as they are. Without `.nojekyll` it runs every
    text through Jekyll, which reads `{{` in C++ and HIP code as its own command, fails,
    and leaves the old site up (the first push of v5.0.0). A folder without .gitattributes
    is a copy made by a guard, not the repository."""
    if (repo_root / ".gitattributes").is_file() and not (repo_root / ".nojekyll").is_file():
        errors.append(".nojekyll: missing; GitHub Pages would run Jekyll over the books and "
                      "stop at the first `{{`. Restore the empty file")


def asset_keys(template_text: str) -> set[str]:
    """The keys of ASSET_V in the template."""
    m = ASSET_V_RE.search(template_text)
    return set(re.findall(r'"(\w+)":', m.group(0))) if m else set()


def check_courses(template_text: str, sw_text: str, *, errors: list[str]) -> None:
    """What the page and the service worker must know of a course. Without it nothing fails: the page
    writes the progress of the course into the record of the tracks, and the worker stores no text of it."""
    m = re.search(r"\n  const COURSES = \{\n(.*?)\n  \};\n", template_text, re.S)
    rows = [re.fullmatch(r"    ([a-z]+): \{ label: '[^']+', title: '[^']+', langs: \[([^\]]+)\], about: '[^']+' \},", x) for x in m.group(1).split("\n")] if m else []
    page = {r[1]: tuple(re.findall(r"'(\w+)'", r[2])) for r in rows if r}
    want = {c: v["langs"] for c, v in COURSES.items()}
    if len(page) != len(rows) or [*page.items()] != [*want.items()]:
        errors.append(f"template: const COURSES has the courses {page}, build.py has {want}: one line each, with label, title, langs and about")
    names = {**VERSIONED_BUNDLES, **VERSIONED_WORKERS, **VERSIONED_TEXTS}
    for key in sorted(asset_keys(template_text) & set(names)):
        file = "/" + names[key].rpartition("/")[2]
        if not re.search(rf"\n  '{re.escape(file)}':\s*PARAMS\.get\('{key}'\),", sw_text):
            errors.append(f"sw.js: VERSIONED has no `'{file}': PARAMS.get('{key}')`, so {names[key]} would not be stored under its version")


def check_template_tokens(template_text: str, *, errors: list[str]) -> None:
    """The output-stage tokens must exist exactly where build() expects them."""
    if not ASSET_V_RE.search(template_text):
        errors.append("template: missing `/*@ASSET_V*/{...}/*@END_ASSET_V*/` asset-version marker")
    else:
        keys = asset_keys(template_text)
        want = {*VERSIONED_BUNDLES, *VERSIONED_WORKERS, *VERSIONED_TEXTS}
        # The page needs the keys of a course once that has a text: build() asks for them then.
        if keys | {f"{k}_{c}" for c in COURSES for k in ("book", "gloss")} != want:
            errors.append(f"template: ASSET_V has the keys {sorted(keys)}, build.py stamps {sorted(want)}")
    if len(re.findall(r"\bconst BEG_TRACKS = /\*@BEG_TRACKS\*/\[\]/\*@END_BEG_TRACKS\*/;", template_text)) != 1:
        errors.append("template: expected one `const BEG_TRACKS = /*@BEG_TRACKS*/[]/*@END_BEG_TRACKS*/;` "
                      "(build.py fills it from src/content/beginner/index.json)")
    if len(re.findall(r"\bconst BOOKS_ON = /\*@BOOKS_ON\*/\[\]/\*@END_BOOKS_ON\*/;", template_text)) != 1:
        errors.append("template: expected one `const BOOKS_ON = /*@BOOKS_ON*/[]/*@END_BOOKS_ON*/;` "
                      "(build.py fills it with the books that are `final`)")
    if CSP_HASHES_TOKEN not in template_text:
        errors.append(f"template: missing {CSP_HASHES_TOKEN} in the CSP meta tag")
    if PYODIDE_VERSION_TOKEN not in template_text:
        errors.append(f"template: missing {PYODIDE_VERSION_TOKEN} in the CSP meta tag")
    if template_text.count(JS_WORKER_TOKEN) != 1:
        errors.append(f"template: expected exactly one {JS_WORKER_TOKEN} (JsEngine.BOOT_SOURCE)")
    if not PYODIDE_VERSION_RE.search(template_text):
        errors.append("template: could not find `const PYODIDE_VERSION = '<ver>'`")
    tracks = TEMPLATE_TRACKS_RE.findall(template_text)
    if len(tracks) != 1:
        errors.append(f"template: expected one `const TRACKS = [...]`, found {len(tracks)}")
    elif set(re.findall(r"'([^']+)'", tracks[0])) != set(TRACKS):
        errors.append(f"template: const TRACKS {tracks[0].strip()} does not match build.py TRACKS {list(TRACKS)}")
    csp = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)"', template_text)
    if not csp:
        errors.append("template: CSP meta tag not found")
    else:
        directives = {d.strip().split(" ", 1)[0]: d.strip() for d in csp.group(1).split(";") if d.strip()}
        if "'unsafe-inline'" in directives.get("script-src", ""):
            errors.append("template: script-src must not use 'unsafe-inline' (inline scripts are hashed)")
    if re.search(r"<[a-zA-Z][^>]*\son[a-z]+\s*=", template_text):
        errors.append("template: inline event handler attribute (onclick= etc.) is blocked by the CSP")
    check_script_tags(template_text, errors=errors)


def check_script_tags(template_text: str, *, errors: list[str]) -> None:
    """One inline <script> (hashed into the CSP); every other <script> is a
    same-origin `src` file; theme-boot.js sits in <head> before the styles."""
    inline = INLINE_SCRIPT_RE.findall(template_text)
    if len(inline) != 1:
        errors.append(f"template: expected exactly one inline <script>, found {len(inline)}")
    outside = INLINE_SCRIPT_RE.sub("<script></script>", template_text)
    for m in re.finditer(r"<script\b([^>]*)>", outside):
        attrs = m.group(1).strip()
        if not attrs:
            continue
        src = re.fullmatch(r'src="([^"]+)"', attrs)
        if not src or re.match(r"[a-z][a-z0-9+.-]*:|//", src.group(1), re.I):
            errors.append(f"template: <script {attrs[:60]}> must be a plain same-origin src file")
    if template_text.count(THEME_BOOT_TAG) != 1:
        errors.append(f"template: expected exactly one {THEME_BOOT_TAG}")
    else:
        at = template_text.index(THEME_BOOT_TAG)
        head_end = template_text.find("</head>")
        first_style = min((i for i in (template_text.find('<link rel="stylesheet"'), template_text.find("<style"))
                           if i >= 0), default=-1)
        csp_at = template_text.find('http-equiv="Content-Security-Policy"')
        if not (0 <= csp_at < at and (first_style < 0 or at < first_style) and at < head_end):
            errors.append("template: theme-boot.js must load in <head>, after the CSP and before the styles")
    if THEME_BOOT_TOKEN in template_text.replace(THEME_BOOT_TAG, ""):
        errors.append(f"template: {THEME_BOOT_TOKEN} used outside the theme-boot.js tag")


def indent_block(text: str, prefix: str) -> str:
    """`text` with `prefix` before every non-empty line, without a final newline."""
    return "\n".join(prefix + line if line else line for line in text.rstrip("\n").split("\n"))


JS_STRING_RE = re.compile(r"""'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*\"""")
JS_REGEX_RE = re.compile(r"/(?![/*])(?:\\.|\[(?:\\.|[^\]\\])*\]|[^/\\\[])+/")
JS_WORD_RE = re.compile(r"[\w$]+")
JS_BEFORE_REGEX = {"return", "typeof", "case", "in", "of", "delete", "void", "throw", "new", "else", "do", "yield", "await"}


def js_open(line: str, inside: bool = False) -> str:
    """What a line of a program leaves open at its end: "`" a template literal, "'" a quoted string, "/*" a
    comment, "" nothing. It starts in code, or with `inside` in a comment. Behind `)`, `}` and at the
    start of a line a slash may divide or open a regular expression: then both are tried, and what
    either of them leaves open counts, so a doubt is an error and never a line that is lost."""
    def scan(i: int, stack: list[int], before: str) -> str:
        """`stack`: for each open template literal the braces that are open in its `${`, or -1 in its text."""
        while i < len(line):
            c = line[i]
            if stack and stack[-1] < 0:
                if c == "`":
                    stack, before = stack[:-1], "x"
                elif line.startswith("${", i):
                    stack, before, i = [*stack[:-1], 0], "{", i + 1
                i += 2 if c == "\\" else 1
            elif line.startswith("//", i):
                break
            elif line.startswith("/*", i):
                end = line.find("*/", i + 2)
                if end < 0:
                    return "/*"
                i = end + 2
            elif c in "'\"":
                m = JS_STRING_RE.match(line, i)
                if not m:
                    return "'"
                i, before = m.end(), "x"
            elif c == "/":
                m = JS_REGEX_RE.match(line, i)
                sure = before in JS_BEFORE_REGEX or before[-1:] in tuple("=(:,!&|?[{;+-*%~^<>")
                if m and (sure or before in ("", ")", "}")):
                    left = scan(m.end(), stack, "x")
                    if sure or left:
                        return left
                i, before = i + 1, "/"
            elif m := JS_WORD_RE.match(line, i):
                i, before = m.end(), "x" if before == "." else m[0]
            else:
                if c == "`":
                    stack = [*stack, -1]
                elif stack and c in "{}":
                    stack = [*stack[:-1], stack[-1] + (1 if c == "{" else -1)]     # -1: back in the text
                # Behind `x++` a slash divides.
                i, before = i + 1, before if c.isspace() else "x" if c in "+-" and line[i - 1:i] == c else c
        return "`" if stack else ""

    if inside:
        head, end, _ = line.partition("*/")
        return scan(len(head) + 2, [], "") if end else "/*"
    return scan(0, [], "")


def drop_comment_lines(text: str, *, label: str, errors: list[str], blocks: bool = False) -> str:
    """`text` without the lines that hold only a // comment (E83), and with `blocks` also without
    those of a /* comment */: the page needs the code, a reader finds the comments in src/. A line
    of a template literal or of a quoted string is text and must stay. So neither may span lines
    here, and with `blocks` no comment that begins behind code; without, its lines stay as they are."""
    def wrong(what: str, bare: str) -> str:
        errors.append(f"{label}: [E83] {what}: {bare[:60]!r}")
        return text
    kept, inside = [], ""
    for line in text.split("\n"):
        bare = line.strip()
        if blocks and (inside or bare.startswith("/*")):
            _, end, rest = bare[0 if inside else 2:].partition("*/")
            if end and rest.strip():
                return wrong("code behind a comment, on its line", bare)
            inside = "" if end else inside or bare
            continue
        if not inside and bare.startswith("//"):
            continue
        left = js_open(line, bool(inside))
        if left == "`":
            return wrong("a template literal over more than one line", bare)
        if left == "'":
            return wrong("a quoted string that does not end on its line", bare)
        if left and blocks:
            return wrong("a comment behind code that does not end on its line", bare)
        inside = left and (inside or bare)
        kept.append(line)
    return wrong("a comment that does not end", inside) if inside else "\n".join(kept)


def paste_grade_helpers(text: str, helpers: str, *, label: str, errors: list[str]) -> str:
    """Replace the one GRADE_HELPERS marker line in `text` with the helpers,
    indented like the marker. Reports an error unless there is exactly one."""
    found = GRADE_HELPERS_LINE_RE.findall(text)
    if len(found) != 1:
        errors.append(f"{label}: expected one line holding only /*@GRADE_HELPERS*/, found {len(found)}")
        return text
    return GRADE_HELPERS_LINE_RE.sub(lambda m: indent_block(helpers, m.group(1)), text, count=1)


def refresh_py_worker_helpers(text: str, helpers: str, *, errors: list[str]) -> str:
    """pyodide-worker.js with its GRADE_HELPERS ... END_GRADE_HELPERS region
    holding the current helpers (the file ships as written, so the copy lives
    in it)."""
    found = GRADE_HELPERS_REGION_RE.findall(text)
    if len(found) != 1:
        errors.append(f"{PY_WORKER}: expected one /*@GRADE_HELPERS*/ ... /*@END_GRADE_HELPERS*/ "
                      f"region, found {len(found)}")
        return text
    def region(m: re.Match) -> str:
        ind = m.group(1)
        return (ind + "/*@GRADE_HELPERS*/\n" + indent_block(helpers, ind) + "\n"
                + ind + "/*@END_GRADE_HELPERS*/")
    return GRADE_HELPERS_REGION_RE.sub(region, text, count=1)


def escape_template_literal(text: str) -> str:
    """Escape JS source so a template literal (`...`) evaluates to exactly
    `text`. Backslashes first, so the escapes added after are not doubled."""
    return text.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")


def check_js_worker(worker_src: str, *, errors: list[str]) -> None:
    """Lint src/js-worker.js: it is inlined into the page's only inline
    <script>, so it must not close that element, and its SANDBOX_DELETIONS
    list must match JS_SANDBOX_DELETIONS (the content lint relies on it)."""
    label = JS_WORKER_SRC.as_posix()
    if re.search(r"</script", worker_src, re.I):
        errors.append(f"{label}: contains `</script`, which would end the page's inline script")
    m = JS_SANDBOX_DELETIONS_RE.search(worker_src)
    if not m:
        errors.append(f"{label}: `const SANDBOX_DELETIONS = [...]` not found")
        return
    body = re.sub(r"//[^\n]*", "", m.group(1))
    names = set(re.findall(r"'([^']+)'", body))
    if names != JS_SANDBOX_DELETIONS:
        missing = sorted(JS_SANDBOX_DELETIONS - names)
        extra = sorted(names - JS_SANDBOX_DELETIONS)
        errors.append(
            f"{label}: SANDBOX_DELETIONS differs from JS_SANDBOX_DELETIONS in build.py "
            f"(only in build.py: {missing or 'none'}; only in js-worker.js: {extra or 'none'}). "
            f"Change both together.")


def inline_js_worker(template_text: str, worker_src: str) -> str:
    """Put the worker source into `JsEngine.BOOT_SOURCE = `{{JS_WORKER_SOURCE}}`;`.
    str.replace, not re.sub: a regex replacement would eat the backslashes."""
    return template_text.replace(JS_WORKER_TOKEN, escape_template_literal(worker_src), 1)


# --------------------------------------------------------------------------------------
# Absolute Beginner tier and books (v5.0). Sources: src/content/beginner/ (index.json,
# <track>/items.json, exam.json, page-N.md), src/content/books/<track>/book.json and,
# once it exists, src/content/concepts.json. Output: beginner-bundle.js.
# The rules are docs/v5/ENGINEERING.md 4.1, 4.2, E77, E84 and E85; `[E77.n]` in a message
# is the lint rule, `[L-n]` a rule of docs/v5/LEARNING.md, `[B..]` one of BOOK-CPP.md.
# --------------------------------------------------------------------------------------

BEG_BUNDLE = "beginner-bundle.js"
BOOKS_ON_RE = re.compile(r"/\*@BOOKS_ON\*/.*?/\*@END_BOOKS_ON\*/", re.S)
BEG_TRACKS_RE = re.compile(r"/\*@BEG_TRACKS\*/.*?/\*@END_BEG_TRACKS\*/", re.S)
BEG_PREFIX = {"python": "py", "sql": "sql", "javascript": "js", "rust": "rs",
              "cpp": "cpp", "cuda": "cuda", "hip": "hip"}
BEG_SIZE = 10
BEG_FORMATS = ("type_along", "fill_gap", "spot_mistake", "predict", "choose", "write")
BEG_EXAM_FORMATS = ("fill_gap", "spot_mistake", "predict", "choose")
BEG_CODE_COLS, BEG_PAGE_COLS, BEG_CODE_LINES = 37, 41, 8
BEG_PAGE_WORDS, BEG_PAGE_CONCEPTS = 170, 8
BEG_EXAM_GROUPS, BEG_EXAM_PER_KIND, BEG_TYPED_MAX = 6, 3, 12
BEG_WRITE_TAIL = ("This time Enter only starts a new line, because real code can have many. "
                  "When you are done, press CHECK or Ctrl+Enter.")
BEG_GPU = ("cuda", "hip")
# E86: the fields a `write` item's `q` and its `assertion` may have, from the track's bank.
# `hint` (one text, before v4.2's `hints`) is not among them.
_PATTERN_Q_KEYS = (("id", "prompt", "hints", "ctx", "assertion", "gate_flags", "reveal_why"),
                   ("type", "structure", "structure_alts", "required", "forbidden", "decl_types", "init",
                    "counts", "free_names"))
BEG_WRITE_KEYS = {
    "python": (("id", "prompt", "hints", "assertion", "fallback_expected", "setup", "hidden"),
               ("type", "name", "value", "call", "expression", "expected")),
    "sql": (("id", "prompt", "hints", "expected_query", "order_sensitive", "required"), ()),
    "javascript": (("id", "prompt", "hints", "assertion", "fallback_expected", "setup"),
                   ("type", "name", "value", "call", "expression", "expected", "tol", "forbidden")),
    "rust": (("id", "prompt", "hints", "assertion", "grader_tags", "forbid_reason"),
             ("type", "structure", "required", "forbidden", "alternatives", "binding_types",
              "closure_types", "free_names")),
    "cpp": _PATTERN_Q_KEYS, "cuda": _PATTERN_Q_KEYS,
    "hip": ((*_PATTERN_Q_KEYS[0], "hip_specific"), _PATTERN_Q_KEYS[1]),
}
BEG_CTX_KEYS = ("kind", "sig", "pre", "head", "tail", "prelude")
# What GuidedEngine._fold changes in a typed answer (ENGINEERING.md 5.1).
BEG_FOLDED_RE = re.compile(
    "[\u2018-\u201f\u2014\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000"
    "\u00ad\u061c\u200b-\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]")
# Words after which GuidedEngine reads a `/` in JavaScript as the start of a regex (JS_OPEN_WORDS).
_JS_OPEN_WORDS_RE = re.compile(
    r"(?<![\w$])(as|async|await|case|class|const|default|delete|do|else|export|extends|finally|from|function|"
    r"import|in|instanceof|let|new|of|return|static|throw|try|typeof|var|void|yield)\Z")
# Fields the page does not need: they feed the code gate and the concept map.
BEG_NOT_SHIPPED = ("assumes", "run", "proof")
CONCEPT_ID_RE = re.compile(r"[a-z][a-z0-9-]{1,31}")
BLANK_RE = re.compile(r"\[\[([1-3])\]\]")
BEG_RULER_RE = re.compile(r"-+(?:\+-+)+")       # the line under the column names of a drawn table
# LEARNING.md 7.3. "just" is banned in one sense only, so it is left to the reviewer.
BEG_BANNED_RE = re.compile(
    r"\b(simply|obviously|easy|trivial|of course|incorrect|invalid|syntax|literals?|"
    r"expressions?|operators?|parameters?|arguments?|instantiate[sd]?|stdout|tokens?|strings?)\b", re.I)
BEG_SENTENCE_WORDS, BEG_SENTENCE_AVERAGE = 25, 14
# Commands the beginner tier adds to `_tryMetaCommand` (E41), and those that take a word.
BEG_COMMANDS = ("next", "back", "show", "exam", "skip", "done", "book", "glossary",
                "status", "share", "export", "reset", "import")   # the last row: in the exam only (BEG_WAITS)
BEG_COMMANDS_WITH_WORD = ("glossary", "book", "describe", "peek", "topics", "sprint", "daily",
                          "scratch", "rank", "stats")
# READER.md R21: the words that may follow, and so never an answer in the exam.
BEG_COMMANDS_WITH_WORDS = {"book": 2, "glossary": 4}
# Names every GPU item uses as given (E77.6).
GPU_BUILTINS = frozenset({"blockIdx", "threadIdx", "blockDim", "gridDim", "out"})

BOOK_CHAPTERS = {"beg": "beginner", "intro": "introductory", "ama": "amateur",
                 "int": "intermediate", "exp": "experienced", "mas": "master"}
BOOK_SECTIONS = {"cpp": 60}   # sections and recaps, fixed from build chunk 1 (B60)

# E83: (raw KB, gzip KB) a file may hold. index.html counts from v4.5.0. zlib versions
# differ by about 1% at level 9, so leave that much room.
KB = 1024
INDEX_BASE = (1_787_320, 432_595)
SIZE_BUDGETS = {"index.html": (160, 48), BEG_BUNDLE: (420, 110),
                # 100 KB (30 gzipped) for the reader of one book; 8 (4) more since it serves seven: SQL tables, seven languages.
                READER: (108, 34), "book-reader.css": (32, 9),
                # The learner's own code in the books, and the file for it: beside the reader, whose budget is nearly used. 8 (3) KB more
                # than planned: a list of earlier code instead of one slot, two tabs, and what a file and the page say of it.
                "book-work.js": (34, 12),
                **{f"books/book-{t}.json": (620, 180) for t in TRACKS},
                # A course: seven chapters, two languages, a guided project with its checks. What travels (gzipped) keeps the limit.
                **{f"books/book-{t}.json": (740, 180) for t in COURSES},
                **{f"books/glossary-{t}.json": (145, 35) for t in BOOKS}}
QUESTION_INDEX_BUDGET = (8, 3)      # for each book


def compact_json(obj) -> str:
    return json.dumps(obj, ensure_ascii=True, separators=(",", ":"))


def check_size(name: str, data: bytes, budget: tuple[int, int], *, errors: list[str],
               base: tuple[int, int] = (0, 0)) -> None:
    """E83: one error per limit that `data` is over."""
    sizes = (len(data), len(gzip.compress(data, 9, mtime=0)))
    for kind, size, limit, start in zip(("raw", "gzip"), sizes, budget, base):
        if size - start > limit * KB:
            grown = f" more than v4.5.0" if start else ""
            errors.append(f"{name}: [E83] {size - start:,} bytes{grown} ({kind}), the budget is {limit} KB")


def read_strict_json(path: Path, *, label: str, errors: list[str]) -> dict | None:
    """The JSON object in `path`, or None with an error. A repeated key is an error,
    because json.loads would keep the last one silently."""
    def pairs(items):
        names = [k for k, _ in items]
        for k in names:
            if names.count(k) > 1:
                raise ValueError(f"key {k!r} is there twice")
        return dict(items)
    try:
        doc = json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=pairs)
        if not isinstance(doc, dict):
            raise ValueError("must hold an object")
        return doc
    except (OSError, ValueError) as e:
        errors.append(f"{label}: [E77.1] {e}")
        return None


class BegLint:
    """One source's findings. Rule E77.1 (shape) always fails the build; the other rules
    are notices while `ready` is false (E77.8, E85)."""

    def __init__(self, label: str, ready: bool, errors: list[str], notices: list[str]) -> None:
        self.label, self.ready, self.errors, self.notices = label, ready, errors, notices
        self.shape_errors = 0

    def __call__(self, rule: str, where: str, msg: str) -> None:
        self.shape_errors += rule == "E77.1"
        out = self.errors if self.ready or rule == "E77.1" else self.notices
        out.append(f"{self.label}: {where}: [{rule}] {msg}")

    def keys(self, where: str, obj, required: Iterable[str], optional: Iterable[str] = ()) -> bool:
        if not isinstance(obj, dict):
            self("E77.1", where, "must be an object")
            return False
        required, optional = tuple(required), tuple(optional)
        for k in obj:
            if k not in required and k not in optional:
                self("E77.1", where, f"key `{k}` is unknown or not allowed here")
        missing = [f"`{k}`" for k in required if k not in obj]
        if missing:
            self("E77.1", where, f"missing {', '.join(missing)}")
        return not missing

    def text(self, where: str, value, lo: int = 1, hi: int = 10_000) -> bool:
        ok = isinstance(value, str) and lo <= len(value.strip()) <= hi
        if not ok:
            self("E77.1", where, f"must be a text of {lo} to {hi} characters")
        return ok

    def say(self, where: str, value) -> bool:
        return self.text(where, value, 12, 260)   # L-6

    def texts(self, where: str, value, n_min: int = 0) -> bool:
        ok = (isinstance(value, list) and len(value) >= n_min
              and all(isinstance(x, str) and x.strip() for x in value))
        if not ok:
            self("E77.1", where, f"must be a list of at least {n_min} non-empty texts")
        return ok


def coach_regex_problem(rx: str) -> str | None:
    """`coach` patterns run in the browser on what a learner typed: they must be valid in
    both dialects, mean the same there, and hold no repeated group with a repeat, a `?` or a
    choice inside (L-12). tests/lib/guided_selfcheck.mjs times each pattern too."""
    if re.search(r"\(\?(?![:=!]|<[=!])", rx):
        return "uses a group JavaScript does not have"
    try:
        re.compile(rx)
    except re.error as e:
        return f"does not compile ({e})"
    stack, i, group_repeats = [False], 0, False   # group_repeats: a `)` just closed such a group
    while i < len(rx):
        c = rx[i]
        if c == "{" and rx[i + 1:i + 2] == ",":
            return "holds `{,n}`, which JavaScript reads as plain text: write `{0,n}`"
        if c == ")":
            group_repeats = stack.pop()
            stack[-1] = stack[-1] or group_repeats
            i += 1
            continue
        if c in "*+" or re.match(r"\{\d+,", rx[i:]):
            if group_repeats:
                return "repeats a group that has a repeat, a `?` or a `|` inside"
            stack[-1] = True
        elif c in "|?":
            stack[-1] = True
        elif c == "(":
            stack.append(False)
            i += rx[i + 1:i + 2] == "?"     # `(?:`, not a quantifier
        elif c == "\\":
            i += 1
            if rx[i] in "AZzaNU":
                return f"holds `\\{rx[i]}`, which JavaScript reads as the letter {rx[i]}"
        elif c == "[":
            if rx[i + 1:i + 2] == "]" or rx[i + 1:i + 3] == "^]":
                return "holds `[]`, which means something else in JavaScript"
            i += 1
            while i < len(rx) and rx[i] != "]":
                if rx[i:i + 2] == "\\a":
                    return "holds `\\a`, which JavaScript reads as the letter a"
                i += 2 if rx[i] == "\\" else 1
        group_repeats = False
        i += 1
    return None


# ------------------------------------------------------------- what an item accepts

def beg_fill(code: Iterable[str], values: Iterable[str]) -> list[str]:
    """`code` with blank n replaced by the n-th value."""
    vals = list(values)
    return [BLANK_RE.sub(lambda m: vals[int(m.group(1)) - 1], line) for line in code]


def beg_fillings(item: dict) -> list[tuple[str, ...]]:
    """Every accepted way to fill a `fill_gap` item."""
    if "sets" in item:
        return [tuple(s) for s in item["sets"]]
    return list(itertools.product(*(b["accept"] for b in item["blanks"])))


def beg_targets(item: dict) -> list[str]:
    """The code lines an item accepts or shows as right: E66 and the width rule apply."""
    fmt = item["fmt"]
    if fmt == "type_along":
        return [s["line"] for s in item["steps"]]
    if fmt == "fill_gap":       # the ruler of a drawn table (SQL) is no code, though `--` starts a comment
        return list(dict.fromkeys(x for f in beg_fillings(item) for x in beg_fill(item["code"], f)
                                  if not BEG_RULER_RE.fullmatch(x)))
    return [item["fix"]] if fmt == "spot_mistake" else []


def beg_typed_answers(item: dict) -> list[str]:
    """What a learner types and is graded right, option letters and numbers aside."""
    fmt = item["fmt"]
    if fmt == "type_along":
        return [s["line"] for s in item["steps"]]
    if fmt == "fill_gap":
        return list(dict.fromkeys(v for f in beg_fillings(item) for v in f))
    if fmt == "predict" and "expect" in item:
        return [item["expect"], *item.get("accept", [])]
    return []


def _inside_braces(text: str) -> bool:
    """Does this f-string text end inside a {...}? `{{` and `}}` outside one are plain."""
    depth = i = 0
    while i < len(text):
        if text[i] == "{":
            if not depth and text[i + 1:i + 2] == "{":
                i += 1
            else:
                depth += 1
        elif text[i] == "}":
            if depth:
                depth -= 1
            else:
                i += 1
        i += 1
    return depth > 0


def beg_target_problem(track: str, line: str) -> str | None:
    """E66: what a graded code line may not contain, or None. GuidedEngine.problems answers
    the same question in the page; tests/beginner_guards.py holds the two together."""
    raw = {"python": r"(?<!\w)(?:[rR][bBfF]?|[bBfF][rR])", "rust": r"(?<!\w)b?r#*"}.get(
        track, r"(?<!\w)(?:u8|[uUL])?R" if track in PATTERN_CONTENT_TRACKS else r"(?!)")
    marks = {"python": ("#",), "sql": ("--", "/*"), "javascript": ("//", "/*", "<!--")}.get(track, ("//", "/*"))
    quotes = {"sql": "'\"`[", "javascript": "'\"`"}.get(track, "'\"")
    i, before = 0, ""
    if track in PATTERN_CONTENT_TRACKS and line.lstrip(" \t").startswith("#"):     # a directive
        if re.search(r"/[/*]", line):
            return "a comment"
        odd = re.search(r"[^\x20-\x7e]", line.strip(" \t"))
        return f"the character {odd.group(0)!r} in a directive" if odd else None
    while i < len(line):
        c = line[i]
        if (c == "'" and track in PATTERN_CONTENT_TRACKS and re.match(r"[A-Za-z0-9_]", line[i + 1:])
                and re.search(r"(?<!\w)\.?\d(?:[eEpP][+-]|'\w|[\w.])*\Z", line[:i], re.A)):
            i += 1      # a C++ digit separator (1'000, 0xFF'FF), not a quote
            continue
        if c == "'" and track == "rust" and not re.match(r"'(?:[^'\\]|\\[^']*.)'", line[i:]):
            life = re.match(r"'[A-Za-z_][A-Za-z0-9_]*", line[i:])
            if life:    # a lifetime ('a), not a character ('a')
                i, before = i + life.end(), "a"
                continue
        if c in quotes:
            if c == "`" and track == "javascript":
                return "a template literal"
            if track == "python" and line.startswith(c * 3, i):
                return "triple quotes"
            if re.search(raw + r"\Z", line[:i]):
                return "a raw string"
            end = "]" if c == "[" else c
            j = i + 1
            while j < len(line) and line[j] != end:
                j += 2 if line[j] == "\\" and track != "sql" else 1
            if j >= len(line):
                return f"a text with no closing {end}"
            if track == "python" and re.search(r"(?<!\w)[fF]\Z", line[:i]) and _inside_braces(line[i + 1:j]):
                return "a quote mark of the f-string inside its {...}"
            i, before = j + 1, end
            continue
        if any(line.startswith(m, i) for m in marks):
            return "a comment"
        left = line[:i].rstrip(" \t")
        if track == "javascript" and c == "/" and not left.endswith(("++", "--")) and (
                not before or before in "(=,:[!&|?{;+-*%<>~^" or _JS_OPEN_WORDS_RE.search(left)):
            return "a regex literal"
        if ord(c) > 126 or c == "\\":
            return f"the character {c!r} outside a text"
        before = c if c != " " else before
        i += 1
    return None


# ------------------------------------------------------------- names (E77.6), commands (E77.5)

_CPP_DECL_RE = re.compile(
    r"(?<![\w.>])(?!(?:return|else|new|delete|using|namespace|goto|throw|typename|template|case)\b)"
    r"[A-Za-z_][\w:]*(?:\s*<[^;=(){}]*>)?[\s*&]+([A-Za-z_]\w*)\s*(?=[=;({\[,:]|$)", re.M)
_DECL_RES = {
    "python": (r"^\s*([A-Za-z_]\w*)\s*(?::[^=\n]+)?=(?!=)", r"\b(?:def|class)\s+(\w+)",
               r"\bfor\s+(\w+)\s+in\b"),
    "javascript": (r"\b(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)",),
    "rust": (r"\blet\s+(?:mut\s+)?([A-Za-z_]\w*)", r"\b(?:fn|struct|enum|trait|const|static)\s+([A-Za-z_]\w*)"),
    "sql": (r"\bAS\s+([A-Za-z_]\w*)", r"\bCREATE\s+(?:TABLE|VIEW|INDEX)\s+([A-Za-z_]\w*)"),
}


def declared_names(track: str, code: str) -> set[str]:
    """Variables, functions, types and kernels that `code` declares. In C++, CUDA and HIP
    what stands in parentheses (parameters, loop counters) does not count."""
    if track not in PATTERN_CONTENT_TRACKS:
        flags = re.M | (re.I if track == "sql" else 0)
        return {n for rx in _DECL_RES[track] for n in re.findall(rx, code, flags)}
    flat, n = re.sub(r'"(?:\\.|[^"\\\n])*"', '""', code), 1
    while n:
        flat, n = re.subn(r"\([^()]*\)", "\x00", flat)
    return set(_CPP_DECL_RE.findall(flat.replace("\x00", "("))) - GPU_BUILTINS - {"operator"}


def question_bank(template_text: str) -> str:
    s = template_text.find("const QUESTIONS")
    return template_text[s:questions_end(template_text, s)] if s >= 0 else ""


def core_declared_names(track: str, bank: str, repo_root: Path) -> set[str]:
    """Every name a core key of `track` declares. The JavaScript bank has no keys, so they
    come from tests/js_solutions.json, next to the binding names the grader reads."""
    ids, names, dec = list(_QID_RE.finditer(bank)), set(), json.JSONDecoder()
    for k, m in enumerate(ids):
        if not m.group(1).startswith(BEG_PREFIX[track] + "_"):
            continue
        q = bank[m.end():ids[k + 1].start() if k + 1 < len(ids) else len(bank)]
        for km in re.finditer(r'(?<!\w)"?(?:structure|fallback_expected|expected_query)"?\s*:\s*(?=")', q):
            names |= declared_names(track, dec.raw_decode(q, km.end())[0])
        names |= set(re.findall(r"\btype:\s*'binding',\s*name:\s*'(\w+)'", q))
    if track == "javascript":
        for qid, code in json.loads((repo_root / "tests" / "js_solutions.json").read_text(encoding="utf-8")).items():
            if "_beg_" not in qid:      # the beginner `write` key stands there too
                names |= declared_names(track, code if isinstance(code, str) else "")
    return names


def meta_command_words(template_text: str, *, errors: list[str]) -> set[str]:
    """The exact words `_tryMetaCommand` takes, read from the page so that a new command is
    covered the day it lands, plus the beginner tier's own (E41)."""
    m = re.search(r"^    _tryMetaCommand\(buf\) \{\n(.*?)^    \}$", template_text, re.M | re.S)
    body = m.group(1) if m else ""
    listed = re.search(r"\bmetaWords\s*=\s*\[(.*?)\]", body, re.S)
    if not listed:
        errors.append("src/index.template.html: [E77.5] cannot read the command words of `_tryMetaCommand`")
        return set(BEG_COMMANDS)
    return (set(re.findall(r"'([^']+)'", listed.group(1)))
            | set(re.findall(r"\blower === '([^']+)'", body)) | set(BEG_COMMANDS))


def is_command(answer: str, words: set[str]) -> bool:
    first, *rest = answer.lower().strip(" `").split() or [""]
    return ((first in words and not rest) or (first in BEG_COMMANDS_WITH_WORD and len(rest) == 1)
            or len(rest) <= BEG_COMMANDS_WITH_WORDS.get(first, -1) or first == "start"
            or [first, *rest] == ["exam", "new"]
            or bool(re.match(r"\s*`?\s*import\s+(?:gt\d|\{)", answer, re.I)))


# ------------------------------------------------------------- E77.1: shapes

def _lint_concept_list(l: BegLint, where: str, item: dict) -> None:
    for key, n_min in (("concepts", 1), ("assumes", 0)):
        ids = item[key]
        if not l.texts(f"{where} {key}", ids, n_min):
            continue
        for cid in ids:
            base, colon, bare = cid.rpartition(":")
            if not CONCEPT_ID_RE.fullmatch(bare) or (colon and base not in TRACKS):
                l("E77.1", where, f"`{key}`: {cid!r} is not a concept id (L-26)")
        if len(set(ids)) != len(ids):
            l("E77.1", where, f"`{key}` repeats an id")
        # `cout` and `insertion-operator` always come together and count as one (L-4).
        if key == "concepts" and len(ids) - ({"cout", "insertion-operator"} <= set(ids)) > 2:
            l("E77.1", where, f"{len(ids)} ids in `concepts`, at most 2 (L-4)")


def _lint_code(l: BegLint, where: str, code) -> bool:
    if not l.texts(where, code, 1) or len(code) > BEG_CODE_LINES:
        l("E77.1", where, f"`code` must be 1 to {BEG_CODE_LINES} lines")
        return False
    for line in code:
        if len(line) > BEG_CODE_COLS or "\t" in line or "\n" in line:
            l("E77.1", where, f"code line {line!r} has {len(line)} characters: at most {BEG_CODE_COLS}, "
                              f"no tab, no line break (L-10)")
    return True


def _lint_wrong(l: BegLint, where: str, wrong, accepted: Iterable[str]) -> None:
    if not isinstance(wrong, list):
        l("E77.1", where, "`wrong` must be a list")
        return
    seen = set(accepted)
    for k, w in enumerate(wrong, 1):
        at = f"{where} wrong {k}"
        if not l.keys(at, w, ("input", "say")):
            continue
        l.say(f"{at} say", w["say"])
        inputs = w["input"] if isinstance(w["input"], list) else [w["input"]]
        for x in inputs if l.texts(f"{at} input", inputs, 1) else []:
            if x in seen:
                l("E77.1", at, f"input {x!r} is an accepted answer or is listed before")
            seen.add(x)


def _lint_options(l: BegLint, where: str, item: dict, exam: bool) -> None:
    opts = item["options"]
    if not isinstance(opts, list) or not 2 <= len(opts) <= 5:
        l("E77.1", where, "`options` must be 2 to 5 options")
        return
    seen: set[str] = set()
    n_ok = 0
    # `b`, 'b' and "b" look like the letter b, and typing b picks position B.
    letters = [re.fullmatch(r"\(?([A-Za-z])[).]?", o["text"].strip().strip("`'\"").strip())
               for o in opts if isinstance(o, dict) and isinstance(o.get("text"), str)]
    if any(letters) and not (item.get("fixed") is True and len(letters) == len(opts) and all(
            m is None or m.group(1).upper() == chr(65 + k) for k, m in enumerate(letters))):
        l("E77.1", where, "an option that is one letter is taken for a place in the list: say more, "
                          "or use `fixed` with each letter at its own place")
    for k, o in enumerate(opts, 1):
        at = f"{where} option {k}"
        if not l.keys(at, o, ("text",), ("ok",) if exam else ("ok", "why")) or not l.text(f"{at} text", o["text"]):
            continue
        text = re.sub(r"[^\S\n]+", " ", o["text"]).strip()      # two lines are another output than one
        if text in seen:
            l("E77.1", at, "the same text as another option, spaces aside")
        seen.add(text)
        if o.get("ok", True) is not True:
            l("E77.1", at, "`ok` is `true` or left out")
        n_ok += "ok" in o
        if "why" in o:
            l.say(f"{at} why", o["why"])
        elif not exam and "ok" not in o:
            l("E77.1", at, "a wrong option of a tier item needs its `why`")
    if n_ok != 1:
        l("E77.1", where, f"exactly one option is `ok`, {n_ok} are")
    if not isinstance(item.get("fixed", False), bool):
        l("E77.1", where, "`fixed` must be true or false")


def _lint_type_along(l: BegLint, where: str, item: dict) -> None:
    steps = item["steps"]
    if not isinstance(steps, list) or not 1 <= len(steps) <= 4:
        l("E77.1", where, "`steps` must be 1 to 4 lines")
        return
    for k, s in enumerate(steps, 1):
        at = f"{where} step {k}"
        if not l.keys(at, s, ("line", "parts")) or not _lint_code(l, at, [s["line"]]):
            continue
        if not isinstance(s["parts"], list) or not s["parts"]:
            l("E77.1", at, "`parts` must label at least one piece")
            continue
        pos = 0
        for p in s["parts"]:
            if not l.texts(f"{at} parts", p, 2) or len(p) != 2:
                l("E77.1", at, "a part is [piece, label]")
                continue
            found = s["line"].find(p[0], pos)
            if found < 0:
                l("E77.1", at, f"part {p[0]!r} is not in the line, or not in this order")
            else:
                pos = found + len(p[0])


def _lint_fill_gap(l: BegLint, where: str, item: dict, exam: bool) -> None:
    if not _lint_code(l, where, item["code"]):
        return
    blanks = item["blanks"]
    marks = sorted(int(n) for line in item["code"] for n in BLANK_RE.findall(line))
    if not isinstance(blanks, list) or not 1 <= len(blanks) <= 3 or marks != list(range(1, len(blanks) + 1)):
        l("E77.1", where, f"`code` must hold [[1]] to [[n]] once each for the n entries of `blanks` (1 to 3); "
                          f"it holds {marks}")
        return
    sets = item.get("sets")
    if "sets" in item and not (isinstance(sets, list) and sets and all(
            isinstance(s, list) and len(s) == len(blanks) and all(isinstance(x, str) and x for x in s)
            for s in sets)):
        l("E77.1", where, "`sets` must be a list of answers, each with one text per blank")
        return
    ok = True
    for k, b in enumerate(blanks, 1):
        at = f"{where} blank {k}"
        required = ("label",) + (() if sets else ("accept",)) + (() if exam else ("miss",))
        if not l.keys(at, b, required, ("raw",) if exam else ("raw", "wrong")) or (
                not sets and not l.texts(f"{at} accept", b["accept"], 1)):
            ok = False
            continue
        l.text(f"{at} label", b["label"])
        if not isinstance(b.get("raw", False), bool):
            l("E77.1", at, "`raw` must be true or false")
        if not exam:
            l.say(f"{at} miss", b["miss"])
            _lint_wrong(l, at, b.get("wrong", []), [s[k - 1] for s in sets] if sets else b["accept"])
    for line in beg_targets(item) if ok else []:
        if len(line) > BEG_CODE_COLS:
            l("E77.1", where, f"filled line {line!r} has {len(line)} characters, at most {BEG_CODE_COLS} (L-10)")


def _lint_spot_mistake(l: BegLint, where: str, item: dict, exam: bool) -> None:
    if not _lint_code(l, where, item["code"]):
        return
    target, pieces, answer = item["target"], item["code"], item["answer"]
    if target not in ("line", "token"):
        l("E77.1", where, '`target` must be "line" or "token"')
        return
    if target == "token":
        pieces = item.get("tokens")
        if not l.texts(f"{where} tokens", pieces, 2) or len(pieces) > 6:
            l("E77.1", where, "a token target needs 2 to 6 `tokens`")
            return
        for t in pieces:
            if not any(t in line for line in item["code"]):
                l("E77.1", where, f"token {t!r} is not in `code`")
        if len({" ".join(t.split()) for t in pieces}) != len(pieces):
            l("E77.1", where, "two `tokens` are the same: a learner cannot tell them apart")
        for k, t in enumerate(pieces, 1):
            m = re.fullmatch(r"#?\s*([1-9]\d?)[).]?", t.strip())
            if m and int(m.group(1)) != k and int(m.group(1)) <= len(pieces):
                l("E77.1", where, f"token {t!r} is taken for piece {m.group(1)} when it is typed: "
                                  "make it piece " + m.group(1) + " or take more of the line")
    elif "tokens" in item or len(pieces) < 2:
        l("E77.1", where, "a line target needs at least 2 lines and no `tokens`")
    if type(answer) is not int or not 1 <= answer <= len(pieces):
        l("E77.1", where, f"`answer` must be a number from 1 to {len(pieces)}")
        return
    if _lint_code(l, f"{where} fix", [item["fix"]]) and item["fix"] in item["code"]:
        l("E77.1", where, "`fix` is already a line of `code`, so it corrects nothing")
    if exam:
        return
    whys = item["whys"]
    if not isinstance(whys, list) or len(whys) != len(pieces):
        l("E77.1", where, f"`whys` needs {len(pieces)} entries, one per {target}")
        return
    for k, w in enumerate(whys, 1):
        if (w is None) != (k == answer):
            l("E77.1", where, f"`whys` entry {k}: null for the right answer ({answer}), a text for the others")
        elif w is not None:
            l.say(f"{where} whys {k}", w)


def _lint_predict(l: BegLint, where: str, item: dict, exam: bool) -> None:
    if "code" in item:
        _lint_code(l, where, item["code"])
    if "options" in item:
        for k in ("expect", "accept", "wrong", "miss"):
            if k in item:
                l("E77.1", where, f"`{k}` is for a typed `predict`; this one has `options`")
        _lint_options(l, where, item, exam)
        return
    if "fixed" in item:
        l("E77.1", where, "`fixed` is for `options`")
    if not l.text(f"{where} expect", item.get("expect")) or not l.texts(f"{where} accept", item.get("accept", [])):
        return
    for a in beg_typed_answers(item):
        if "\n" in a or a != a.strip():
            l("E77.1", where, f"answer {a!r} must be one line without outer spaces")
    if not exam:
        l.say(f"{where} miss", item.get("miss"))
        _lint_wrong(l, where, item.get("wrong", []), beg_typed_answers(item))
    run = item.get("run")
    if isinstance(run, dict) and "stdout" in run and str(run["stdout"]).strip() != item["expect"]:
        l("E77.1", where, f"`run.stdout` {run['stdout']!r} is not `expect` {item['expect']!r}")


def _lint_hints(l: BegLint, where: str, hints) -> None:
    if not l.texts(f"{where} hints", hints, HINT_LADDER_LEN) or len(hints) != HINT_LADDER_LEN:
        l("E77.1", where, f"exactly {HINT_LADDER_LEN} hints: a nudge, the idea, a near miss (L-5)")


def _lint_coach(l: BegLint, where: str, coach) -> None:
    if not isinstance(coach, list) or not coach:
        l("E77.1", where, "`coach` must be a list of [regex, text]")
        return
    for k, c in enumerate(coach, 1):
        if not l.texts(f"{where} coach {k}", c, 2) or len(c) != 2:
            l("E77.1", where, f"coach {k} must be [regex, text]")
            continue
        problem = coach_regex_problem(c[0])
        if problem:
            l("E77.1", where, f"coach {k}: {c[0]!r} {problem} (L-12)")
        l.say(f"{where} coach {k}", c[1])


def _lint_write(l: BegLint, where: str, item: dict, track: str) -> None:
    """E86: `q` has the shape of the track's own bank, without `tags` and `qa`."""
    q = item["q"]
    if not isinstance(q, dict):
        l("E77.1", where, "`q` must be a question")
        return
    if q.get("id") != item["id"]:
        l("E77.1", where, f"`q.id` {q.get('id')!r} must be the item's id")
    for k in ("tags", "qa") + (("hidden",) if track != "python" else ()):
        if k in q:
            l("E77.1", where, f"`q.{k}` is not allowed here (E63, E86)")
    if l.text(f"{where} q.prompt", q.get("prompt")) and not q["prompt"].endswith(BEG_WRITE_TAIL):
        l("E77.1", where, f"`q.prompt` must end with {BEG_WRITE_TAIL!r} (L-50)")
    _lint_hints(l, where, q.get("hints"))
    found: list[str] = []
    a = q.get("assertion")
    q_keys, a_keys = BEG_WRITE_KEYS[track]
    for name, obj, allowed in (("q", q, (*q_keys, "tags", "qa", "hidden")), ("q.assertion", a, a_keys),
                               ("q.ctx", q.get("ctx"), BEG_CTX_KEYS)):
        for k in obj if isinstance(obj, dict) else ():
            if k not in allowed:
                found.append(f"key `{k}` in `{name}` is unknown: no {track} question has it")
    if track in PATTERN_CONTENT_TRACKS:
        pattern_question_errors(q, "`q`", errors=found)
        if track == "hip" and not isinstance(q.get("hip_specific"), bool):
            found.append("`q.hip_specific` must be true or false (HIP-SPEC 5.1)")
    elif track == "rust" and not (isinstance(a, dict) and a.get("type") == "pattern"
                                  and isinstance(a.get("structure"), str)):
        found.append("`q.assertion` must be a pattern with a `structure`")
    elif track in ("python", "javascript") and not (isinstance(a, dict) and isinstance(a.get("type"), str)):
        found.append("`q.assertion` must be an object with a `type`")
    key = {"sql": "expected_query", "python": "fallback_expected", "javascript": "fallback_expected"}.get(track)   # `show` prints it
    if key and not isinstance(q.get(key), str):
        found.append(f"`q.{key}` must be a text")
    for e in found:
        l("E77.1", where, e)


def _lint_run(l: BegLint, where: str, item: dict, track: str) -> None:
    """E94: how the code gate runs the item, or the signed reason why it cannot."""
    fmt, gpu = item["fmt"], track in BEG_GPU
    if "proof" in item:
        if not gpu:
            l("E77.1", where, "`proof` is for CUDA and HIP, where no compiler can show the result")
        l.text(f"{where} proof", item["proof"], 12, 260)
    elif gpu and fmt == "predict":
        l("E77.1", where, "a CUDA or HIP `predict` needs `proof`")
    if (gpu or track == "sql") and fmt == "predict" and re.fullmatch(r"-?\d+", str(item.get("expect", ""))) and "Type only" not in str(item.get("prompt", "")):
        l("E77.1", where, "a number to type: the prompt ends with `Type only the number.` (L-44)")
    if "run" not in item:
        if ("code" in item or "steps" in item) and fmt != "choose" and "proof" not in item:
            l("E77.1", where, "an item with code needs `run`")
        return
    run = item["run"]
    if isinstance(run, dict) and "stops" in run:
        if run != {"stops": True} or fmt != "choose" or "code" in item:
            l("E77.1", where, "`run.stops` is `true`, stands alone, and is for a `choose` without `code`")
        return
    if not l.keys(f"{where} run", run, () if gpu else ("stdout",), ("stdout", "pre", "post")):
        return
    if not isinstance(run.get("stdout", ""), str):
        l("E77.1", where, "`run.stdout` must be a text")
    for k in ("pre", "post"):
        if not (isinstance(run.get(k, []), list) and all(isinstance(x, str) for x in run.get(k, []))):
            l("E77.1", where, f"`run.{k}` must be a list of lines")


# Fields per format besides the common ones: (required, optional).
_BEG_FIELDS = {
    "type_along": (("steps",), ("coach", "run")),
    "fill_gap": (("code", "blanks"), ("sets", "run")),
    "spot_mistake": (("code", "target", "answer", "fix"), ("tokens", "run", "proof")),
    "predict": (("code",), ("options", "fixed", "expect", "accept", "run", "proof")),
    "choose": (("options",), ("code", "fixed", "run")),
    "write": (("q", "coach", "miss"), ()),
}


def lint_beg_item(l: BegLint, item, where: str, *, track: str, exam: bool) -> bool:
    """Rule 1 for one item. True when its shape is sound, so the later rules may read it."""
    before = l.shape_errors
    fmt = item.get("fmt") if isinstance(item, dict) else None
    formats = BEG_EXAM_FORMATS if exam else BEG_FORMATS
    if fmt not in formats:
        l("E77.1", where, f"`fmt` {fmt!r} must be one of {', '.join(formats)}")
        return False
    required, optional = _BEG_FIELDS[fmt]
    required += ("id", "fmt", "concepts", "assumes", "why")
    if fmt == "predict" and "proof" in item:
        required, optional = tuple(k for k in required if k != "code"), optional + ("code",)
    if exam:
        required += ("group", "prompt")
    elif fmt != "write":            # the prompt and hints of a write item are in `q`
        required += ("prompt", "hints") + {"type_along": ("miss",), "spot_mistake": ("whys",)}.get(fmt, ())
        optional += ("wrong", "miss") if fmt == "predict" else ()
    if not l.keys(where, item, required, optional):
        return False
    _lint_concept_list(l, where, item)
    l.text(f"{where} why", item["why"], 1 if exam else 40)   # L-8
    if fmt != "write":
        l.text(f"{where} prompt", item["prompt"])
    if "hints" in item:
        _lint_hints(l, where, item["hints"])
    if "coach" in item:
        _lint_coach(l, where, item["coach"])
    if fmt in ("type_along", "write"):
        l.say(f"{where} miss", item["miss"])
    if "code" in item and fmt == "choose":
        _lint_code(l, where, item["code"])
    if fmt == "type_along":
        _lint_type_along(l, where, item)
    elif fmt == "fill_gap":
        _lint_fill_gap(l, where, item, exam)
    elif fmt == "spot_mistake":
        _lint_spot_mistake(l, where, item, exam)
    elif fmt == "predict":
        _lint_predict(l, where, item, exam)
    elif fmt == "choose":
        _lint_options(l, where, item, exam)
    else:
        _lint_write(l, where, item, track)
    _lint_run(l, where, item, track)
    sound = l.shape_errors == before
    # A longer second spelling is fine (`long long int`), as long as a short answer passes.
    ways = [min((s[k] for s in item["sets"]), key=len) if "sets" in item else min(b["accept"], key=len)
            for k, b in enumerate(item["blanks"])] if sound and item["fmt"] == "fill_gap" else beg_typed_answers(item) if sound else []
    for a in ways if exam else []:
        if len(a) > BEG_TYPED_MAX:
            l("E77.1", where, f"exam answer {a!r} is over {BEG_TYPED_MAX} characters (L-46)")
    return sound


def lint_beg_page(l: BegLint, where: str, text: str) -> None:
    """L-4 and L-10 for one read page."""
    lines = _strip_valid_tags(text).replace("\r\n", "\n").rstrip("\n").split("\n")
    if [k for k, x in enumerate(lines) if x.startswith(HEADER_PREFIX)] != [0]:
        l("E77.1", where, "a page starts with its one `# HEADER`")
    for n, line in enumerate(lines, 1):
        if len(line) > BEG_PAGE_COLS or "\t" in line:
            l("E77.1", f"{where} line {n}", f"{len(line)} columns: at most {BEG_PAGE_COLS}, no tab (L-10)")
    words = sum(len(x.split()) for x in lines if _classify(x)[0] == "prose")
    if words > BEG_PAGE_WORDS:
        l("E77.1", where, f"{words} words of prose, at most {BEG_PAGE_WORDS} (L-4)")


# ------------------------------------------------------------- E77.2 to E77.7, one track

def beg_item_texts(item: dict) -> list[str]:
    """The texts of an item that a learner reads as prose."""
    q = item.get("q", {})
    out = [item.get("prompt", ""), q.get("prompt", ""), item["why"], item.get("miss", "")]
    out += item.get("hints", []) + q.get("hints", []) + [s for _, s in item.get("coach", [])]
    out += [o.get("why", "") for o in item.get("options", [])] + [w or "" for w in item.get("whys", [])]
    out += [w["say"] for w in item.get("wrong", [])] + [p[1] for s in item.get("steps", []) for p in s["parts"]]
    for b in item.get("blanks", []):
        out += [b["label"], b.get("miss", "")] + [w["say"] for w in b.get("wrong", [])]
    return [t for t in out if t]


def _option_lines(text: str) -> str:
    """An output of several lines in an option: `hat ⏎ coat` is two lines on the page (R96)."""
    return re.sub(r"\s*⏎\s*", "\n", text)


def _is_prose(option: str) -> bool:
    """An option is prose or code. Code may hold a banned word, such as `std::string`."""
    return len(option.split()) > 1 and not re.search(r'[;=(){}<>\[\]"]|::', re.sub(r"`[^`]*`", "x", option))


def lint_voice(l: BegLint, where: str, text: str) -> list[int]:
    """L-38 and L-39 for one text. Returns the length of each sentence in words."""
    prose = re.sub(r"`[^`]*`", " x ", text)
    hit = BEG_BANNED_RE.search(prose)
    if hit:
        l("L-39", where, f"banned word {hit.group(0)!r} in {text[:60]!r}")
    sentences = [s for s in re.split(r"(?<=[.!?:])\s+|\n", prose) if s.strip()]
    for s in sentences:
        if len(s.split()) > BEG_SENTENCE_WORDS:
            l("L-38", where, f"a sentence of {len(s.split())} words, at most {BEG_SENTENCE_WORDS}: {s[:60]!r}")
    return [len(s.split()) for s in sentences]


def _read_beg_shapes(l: BegLint, track: str, track_dir: Path, doc: dict, exam: dict) -> dict[str, str]:
    """Rule 1 for a whole track. Returns the page texts by page id."""
    P, texts, last = BEG_PREFIX[track], {}, 1
    for k, g in enumerate(doc["groups"], 1):
        where = f"group {k}"
        if not l.keys(where, g, ("id", "label", "concepts", "read")):
            continue
        if not CONCEPT_ID_RE.fullmatch(str(g["id"])):
            l("E77.1", where, f"id {g['id']!r} must be lowercase letters, digits and dashes")
        if l.text(f"{where} label", g["label"]):
            lint_voice(l, where, g["label"])
        l.texts(f"{where} concepts", g["concepts"], 1)
        if not isinstance(g["read"], list) or not g["read"]:
            l("E77.1", where, "`read` must name at least one place")
            continue
        for r in g["read"]:
            if l.keys(f"{where} read", r, ("kind", "ref")) and (
                    r["kind"] not in ("book", "beg") or not isinstance(r["ref"], str)):
                l("E77.1", where, f"`read`: {r} must be kind book or beg, and a text")
    ids = [g.get("id") for g in doc["groups"] if isinstance(g, dict)]
    if len(set(map(str, ids))) != len(ids):
        l("E77.1", "groups", "two groups have the same id")

    if not 2 <= len(doc["pages"]) <= 4:
        l("E77.1", "pages", f"{len(doc['pages'])} pages, must be 2 to 4 (L-1)")
    for k, p in enumerate(doc["pages"], 1):
        where, name = f"{P}_beg_r{k}", f"page-{k}.md"
        if not l.keys(where, p, ("id", "file", "before", "title", "concepts")):
            continue
        if p["id"] != where or p["file"] != name:
            l("E77.1", where, f"page {k} must have the id {where} and the file {name}, has {p['id']!r}, {p['file']!r}")
        if type(p["before"]) is not int or not last <= p["before"] <= BEG_SIZE:
            l("E77.1", where, f"`before` {p['before']!r} must be an item number, not lower than the page before")
        else:
            last = p["before"]
        if l.text(f"{where} title", p["title"]):
            lint_voice(l, where, p["title"])
        if l.texts(f"{where} concepts", p["concepts"], 1) and len(p["concepts"]) > BEG_PAGE_CONCEPTS:
            l("E77.1", where, f"explains {len(p['concepts'])} concepts, at most {BEG_PAGE_CONCEPTS} (L-4)")
        if not (track_dir / name).is_file():
            l("E77.1", where, f"{name} is missing")
            continue
        texts[where] = (track_dir / name).read_text(encoding="utf-8")
        lint_beg_page(l, where, texts[where])
    pages = [f"page-{k}.md" for k in range(1, len(doc["pages"]) + 1)]
    for f in sorted(track_dir.iterdir()):
        if f.name not in ("items.json", "exam.json", *pages):
            l("E77.1", f.name, "unknown file, or a page that is not in `pages`")

    if len(doc["items"]) != BEG_SIZE:
        l("E77.1", "items", f"{len(doc['items'])} items, must be {BEG_SIZE}")
    for is_exam, series, stem in ((False, doc["items"], "beg"), (True, exam["items"], "bx")):
        for k, it in enumerate(series, 1):
            want = f"{P}_{stem}_{k:02d}"
            has = it.get("id") if isinstance(it, dict) else None
            if has != want:
                l("E77.1", want, f"id is {has!r}: ids run in order from _01")
            if lint_beg_item(l, it, want, track=track, exam=is_exam) and is_exam and it["group"] not in ids:
                l("E77.1", want, f"group {it['group']!r} is not in items.json")
    return texts


def lint_beg_track(track: str, track_dir: Path, *, ready: bool, concepts: dict, books: dict,
                   beg_ids: set[str], bank: str, words: set[str], repo_root: Path,
                   valid_qids: set[str], links: Links, errors: list[str], notices: list[str]) -> dict | None:
    """Lint one track's tier and exam, and return its part of beginner-bundle.js
    (None when its shape is broken)."""
    label = f"beginner/{track}"
    l = BegLint(label, ready, errors, notices)
    P = BEG_PREFIX[track]
    doc = read_strict_json(track_dir / "items.json", label=f"{label}/items.json", errors=errors)
    exam: dict | None = {"v": 1, "track": track, "items": []}
    if (track_dir / "exam.json").is_file():
        exam = read_strict_json(track_dir / "exam.json", label=f"{label}/exam.json", errors=errors)
    else:
        l("E77.8", "exam.json", "missing: a track in `ready` has its exam pool")
    if doc is None or exam is None:
        return None
    for name, d, lists in (("items.json", doc, ("groups", "pages", "items")), ("exam.json", exam, ("items",))):
        if l.keys(name, d, ("v", "track", *lists)):
            if d["v"] != 1 or d["track"] != track or not all(isinstance(d[k], list) for k in lists):
                l("E77.1", name, f'must hold "v": 1, "track": "{track}" and the lists {", ".join(lists)}')
    if l.shape_errors:
        return None
    texts = _read_beg_shapes(l, track, track_dir, doc, exam)
    if l.shape_errors:
        return None
    groups, pages, items, pool = doc["groups"], doc["pages"], doc["items"], exam["items"]

    # E77.2: how the help fades.
    fmts = [it["fmt"] for it in items]
    if [k for k, f in enumerate(fmts, 1) if f == "write"] != [BEG_SIZE]:
        l("E77.2", "items", "item 10, and no other, is the `write` item (C1)")
    if not 1 <= fmts.count("type_along") <= 3:
        l("E77.2", "items", f"{fmts.count('type_along')} `type_along` items, must be 1 to 3 (L-1)")
    if len(set(fmts)) < 4:
        l("E77.2", "items", f"{len(set(fmts))} formats used, must be at least 4")

    # What the tier teaches. Until concepts.json has the track, every id that a page or a
    # tier item lists counts as known and taught; with it, the map decides (LEARNING.md 4.1).
    own = concepts.get(track) if isinstance(concepts.get(track), dict) else {}
    taught = {c for x in (*pages, *items) for c in x["concepts"]}
    if own:
        taught |= {c for c, e in own.items() if any(t.get("kind") in ("page", "beg") for t in e.get("taught", []))}
    else:
        taught |= {c for it in items for c in it["assumes"]}
    known = set(own) if own else taught

    def check_concepts(where: str, ids: Iterable[str]) -> None:
        for c in ids:
            base, _, bare = c.rpartition(":")
            if bare not in concepts.get(base, {bare}) if base and base != track else bare not in known:
                l("E77.7", where, f"unknown concept {c!r}")

    # E77.3: the exam pool.
    if len(groups) != BEG_EXAM_GROUPS:
        l("E77.3", "groups", f"{len(groups)} groups, must be {BEG_EXAM_GROUPS} (L-40)")
    for g in groups:
        where = f"group {g['id']}"
        mine = [it for it in pool if it["group"] == g["id"]]
        typed = sum(it["fmt"] == "fill_gap" or "expect" in it for it in mine)
        if (typed, len(mine) - typed) != (BEG_EXAM_PER_KIND, BEG_EXAM_PER_KIND):
            l("E77.3", where, f"the pool has {typed} typed items and {len(mine) - typed} with options, "
                              f"must be {BEG_EXAM_PER_KIND} and {BEG_EXAM_PER_KIND} (L-40)")
        for c in g["concepts"]:
            if c in known and c not in taught:
                l("E77.3", where, f"concept {c!r} is not taught in the tier")
        check_concepts(where, g["concepts"])
        for r in g["read"]:
            base, _, ref = r["ref"].rpartition(":")
            if r["kind"] == "book" and ref not in books.get(base or track, {}).get("ids", ()):
                l("E77.7", where, f"`read`: no book section {r['ref']!r}")
            elif r["kind"] == "beg" and (ref not in beg_ids or base or not ref.startswith(P + "_")):
                l("E77.7", where, f"`read`: no page or item {r['ref']!r} in this tier")
        if books.get(track, {}).get("final") and not any(r["kind"] == "book" and ":" not in r["ref"] for r in g["read"]):
            l("E77.7", where, "`read` names no section of the book, and the book is `final`: a failed exam has to point there (R19)")

    core_names = core_declared_names(track, bank, repo_root)
    lengths: list[int] = []
    for it in (*items, *pool):
        where = it["id"]
        for line in beg_targets(it):
            problem = beg_target_problem(track, line)
            if problem:
                l("E77.4", where, f"{line!r} contains {problem}: the token rule cannot grade it (E66)")
        for a in beg_typed_answers(it):
            if is_command(a, words):
                l("E77.5", where, f"answer {a!r} is a command of the terminal, so it would never be graded")
        declares: set[str] = set()
        if it["fmt"] in ("type_along", "fill_gap"):
            declares = declared_names(track, "\n".join(beg_targets(it)))
        elif it["fmt"] == "write":
            q, a = it["q"], it["q"].get("assertion") or {}
            keys = (a.get("structure"), q.get("fallback_expected"), q.get("expected_query"))
            declares = declared_names(track, "\n".join(x for x in keys if isinstance(x, str)))
            declares |= {a["name"]} if a.get("type") == "binding" and isinstance(a.get("name"), str) else set()
        for name in sorted(declares & core_names):
            l("E77.6", where, f"declares {name!r}, which a core {track} key declares too: take another name")
        check_concepts(where, dict.fromkeys((*it["concepts"], *it["assumes"])))
        for o in it.get("options", []):
            if _is_prose(o["text"]):
                lint_voice(l, where, o["text"])
        for t in beg_typed_answers(it):
            m = BEG_FOLDED_RE.search(t)
            if m:
                l("E77.4", where, f"answer {t!r} holds {m.group(0)!r}: the page replaces it in what a "
                                  "learner types, so use the plain character (5.1)")
        for t in beg_item_texts(it):
            lengths += lint_voice(l, where, t)
            if "<<" in t and _strip_valid_tags(t) != t:
                l("E77.7", where, f"tags and links are rendered on pages only: {t[:60]!r}")

    out_pages = []
    for p in pages:
        text, name = texts[p["id"]], f"{label}/{p['file']}"
        check_concepts(p["id"], p["concepts"])
        warn_unknown_qids(text, file_label=name, valid_qids=valid_qids, errors=errors if ready else notices)
        warn_long_code_blocks(text, file_label=name, errors=errors)
        warn_legacy_tag_usage(text, file_label=name, errors=errors)
        if track in PATTERN_CONTENT_TRACKS:
            warn_cpp_launch_and_shift(text, file_label=name, errors=errors)
        if track == "javascript":
            warn_deleted_globals_in_js_content(text, file_label=name, errors=errors)
        for para in re.split(r"\n[ \t]*\n", _strip_valid_tags(text)):
            lengths += lint_voice(l, p["id"], " ".join(
                x.strip() for x in para.split("\n") if _classify(x)[0] == "prose"))
        ansi, html = render_markdown(text, want_html=True, file_label=name, errors=errors, links=links)
        out_pages.append({"id": p["id"], "before": p["before"], "title": p["title"],
                          "concepts": p["concepts"], "ansi": ansi, "html": html})
    if sum(lengths) > BEG_SENTENCE_AVERAGE * len(lengths):
        l("L-38", "all texts", f"{sum(lengths) / len(lengths):.1f} words a sentence on average, "
                               f"at most {BEG_SENTENCE_AVERAGE}")
    ship = lambda its: [{k: v for k, v in it.items() if k not in BEG_NOT_SHIPPED} for it in its]
    return {"groups": groups, "pages": out_pages, "items": ship(items), "exam": ship(pool)}


# ------------------------------------------------------------- books (B60, B62, B65, E84)

def chapters_of(book: str) -> dict[str, tuple[str, str]]:
    """{stem: (tier, title)} of the chapters of a book, in order."""
    return COURSES[book]["chapters"] if book in COURSES else {s: (tier, BOOK_TITLES[s]) for s, tier in BOOK_CHAPTERS.items()}


def langs_of(book: str) -> tuple[str, ...]:
    """The languages of a book. The first one holds where a block, a widget or a question names none."""
    return COURSES[book]["langs"] if book in COURSES else (book,)


def core_of(book: str, ids: Iterable[str]) -> list[str]:
    """Of the core questions `ids`, those of the track, in order. A course has none."""
    return [q for q in dict.fromkeys(ids) if book in BEG_PREFIX and q.startswith(BEG_PREFIX[book] + "_")]


def question_chapter(qid: str) -> str:
    """The chapter of a core question: `py_am_01` and `cpp_ama_01` are both of the third tier."""
    part = qid.split("_")[1]
    return {"am": "ama"}.get(part, part)


def lint_book(track: str, book_dir: Path, *, core_ids: list[str], errors: list[str],
              notices: list[str]) -> dict | None:
    """Check src/content/books/<track>/book.json and return it as {title, sections, of, ids, ...}.
    What `"final": false` allows is a notice (B62, E85); everything else is an error."""
    label, n = f"books/{track}/book.json", len(errors)
    l = BegLint(label, True, errors, notices)
    doc = read_strict_json(book_dir / "book.json", label=label, errors=errors)
    if doc is None or not l.keys("top", doc, ("title", "final", "common_words", "chapters")):
        return None
    l.text("title", doc["title"])
    l.texts("common_words", doc["common_words"])
    if not isinstance(doc["final"], bool):
        l("B60", "final", "must be true or false")
    chapters, order = doc["chapters"], list(chapters_of(track))
    # A chapter of a track names its tier. Those of a course are no tiers: each has its stem as `id`.
    name, names = ("id", order) if track in COURSES else ("tier", list(BOOK_CHAPTERS.values()))
    if not isinstance(chapters, list) or not all(isinstance(c, dict) for c in chapters) or [
            c.get(name) for c in chapters] != names:
        l("B60", "chapters", f"must be one per {name}, in this order: {', '.join(names)}")
        return None
    sections: dict[str, str] = {}
    of: dict[str, str] = {}
    targets: dict[str, int] = {}
    for c, stem in zip(chapters, order):
        if not l.keys(c[name], c, (name, "sections")) or not isinstance(c["sections"], list):
            l("B60", c[name], "`sections` must be a list")
            continue
        for s in c["sections"]:
            if not l.keys(c[name], s, ("id", "title", "for"), ("words",)):
                continue
            sid = str(s["id"])
            if not re.fullmatch(stem + r"\.[a-z0-9-]+", sid) or len(sid) > 40:
                l("B60", sid, f"a section id of this chapter is `{stem}.<slug>`, at most 40 characters")
            if sid in sections:
                l("B60", sid, "this section id is there twice")
            l.text(f"{sid} title", s["title"])
            sections[sid] = s["title"]
            if "words" in s:
                targets[sid] = s["words"]
                if type(s["words"]) is not int or not 50 <= s["words"] <= 1000:
                    l("B2", sid, "`words` is the planned number of words, 50 to 1000")
            for q in s["for"] if l.texts(f"{sid} for", s["for"]) else []:
                if q not in core_ids:
                    l("B65", sid, f"`for`: {q!r} is not a core {track} question")
                elif q in of:
                    l("B65", sid, f"`for`: {q} is in {of[q]} already")
                elif order.index(stem) > order.index(question_chapter(q)):
                    l("B65", sid, f"`for`: the tier of {q} comes before this chapter")
                of.setdefault(q, sid)
    missing = [q for q in core_ids if q not in of]
    if missing:
        l("B65", "for", f"no section for {', '.join(missing)}")
    if len(sections) != BOOK_SECTIONS.get(track, len(sections)):
        l("B60", "sections", f"{len(sections)} sections, must be {BOOK_SECTIONS[track]}")
    planned = sum(n for n in targets.values() if type(n) is int) + BOOK_WELCOME_WORDS
    if set(targets) == set(sections) and not BOOK_WORDS[track][0] <= planned <= BOOK_WORDS[track][1]:
        (errors if doc["final"] is True else notices).append(
            f"{label}: words: [B2] {planned} words planned, a {track} book has {BOOK_WORDS[track][0]} to {BOOK_WORDS[track][1]}")
    files = ["00-welcome.md"] + [f"{k:02d}-{stem}.md" for k, stem in enumerate(order, 1)]
    for f in sorted(book_dir.iterdir()):
        data = f.name == BOOK_WORLD and "sql" in langs_of(track) or f.name == BOOK_FILES and track in COURSES and f.is_dir()
        if f.name not in files and f.name != "book.json" and not data:
            l("B60", f.name, f"unknown file (book.json, {', '.join(files)})")
    unwritten = [f for f in files if not (book_dir / f).is_file()]
    if unwritten:
        (errors if doc["final"] is True else notices).append(
            f"{label}: [B62] no text yet: {', '.join(unwritten)}")
    if len(errors) > n:
        return None
    return {"title": doc["title"], "sections": [list(x) for x in sections.items()], "of": of, "ids": set(sections),
            "final": doc["final"], "common_words": doc["common_words"], "targets": targets}


# ------------------------------------------------------------- book text (READER.md 4, 5; BOOK-CPP.md 2, 5, 8.1)
#
# One parser for the page, the compile gate (tests/book_gate.py) and the leak test: they read
# `build.py --dump-book <track>`. A chapter is `## Title {#section.id}`, `### heading`,
# paragraphs, `- ` lists and fences. Rules that hold only for a finished book go to `l.soft`:
# notices until `"final": true` (B62, E85).

BOOK_SCHEMA = 1
BOOK_TITLES = {"beg": "Absolute Beginner", "intro": "Introductory", "ama": "Amateur",
               "int": "Intermediate", "exp": "Experienced", "mas": "Master"}
# HIP: `% 32`, `& 31` or a mask of 32 ones beside the name of a lane, a mask or a wave (B82).
HIP_32_LANES = re.compile(r"(?i)^(?=.*(?:lane|mask|wave|warp|ballot|shfl))(?=.*(?<![\w.])(?:32|31|0xffffffff)[ul]*(?![\w.]))")
BOOK_FENCE = {"cpp": "cpp", "cuda": "cuda", "hip": "hip", "rust": "rust", "python": "python",
              "sql": "sql", "javascript": "js"}
BOOK_CODE_KINDS = ("body", "item", "program", "danger")
BOOK_WORLD = "world.sql"
BOOK_WORLD_SIZE = {"sql": 6_000, **{t: c["world"] for t, c in COURSES.items()}}       # characters; the page makes these tables anew for every run
# The files that a Python cell of a course opens, and what stands in them for a sign that nobody sees and git may change.
BOOK_FILES = "files"
FILE_ESCAPES = {r"\r": "\r", r"\t": "\t", r"\ufeff": "\ufeff", r"\u00a0": "\u00a0"}
FILE_ESCAPE_RE = re.compile(r"\\(?:r|t|ufeff|u00a0)")
# `marks` of a `file` fence: the sign that is drawn for one that nobody sees, and its name in the caption.
FILE_MARKS = {"\ufeff": ("\u25ca", "byte-order mark"), " ": ("\u00b7", "space at the end"), "\t": ("\u2192", "tab"),
              "\u00a0": ("\u00b0", "no-break space"), "\r": ("\u21b5", "carriage return")}
FILE_HIDDEN_RE = re.compile(r"[\ufeff\t\u00a0\r]| (?=[ \u00a0\t\r]*$)")
# A `file` fence with these keys shows records of the file as text, not its lines (R176).
RECORD_KEYS = ("ids", "version", "fields", "with")
RECORDS_MOST = 5
WORLD_LOAD_RE = re.compile(r"-- load (\S+\.csv) as (raw_[a-z0-9_]+)(?: delimiter=(\S))?")
PYODIDE_HOME = "/home/pyodide"          # where the page's Python starts
# The page runs the code of these tracks itself: a cell has a Run button (READER.md 5.2).
BOOK_RUN_TRACKS = ("python", "sql", "javascript")
# Here an `error=` can come while the code runs, so an `output` may stand above the message (BOOK-CPP.md 9.1).
BOOK_RUN_ERRORS = (*BOOK_RUN_TRACKS, "rust")
BOOK_CODE_COLS, BOOK_PHONE_COLS = 60, 34      # a phone of 375 px shows 34 without scrolling, in a widget too
BOOK_BANNED_RE = re.compile(r"\b(simply|just|obviously|easy|of course)\b", re.I)          # B13
BOOK_SENTENCE_WORDS, BOOK_SENTENCE_AVERAGE = 30, dict.fromkeys(("beg", "intro", *(s for c in COURSES.values() for s in c["plain"])), 14)      # B10; 18 later
# B2, BOOK-CPP.md 9: the words a whole book may have. R61: how long they take.
BOOK_WORDS = {"cpp": (14_000, 20_000), "python": (13_000, 18_500), "sql": (10_500, 15_000), "javascript": (13_000, 18_500),
              "rust": (14_000, 19_500), "cuda": (12_000, 17_500), "hip": (10_000, 14_000),
              **{t: c["words"] for t, c in COURSES.items()}}
BOOK_WORDS_PER_MINUTE, BOOK_WIDGET_SECONDS = 180, 20
BOOK_WELCOME_WORDS = 150                                                                  # B2, BOOK-CPP.md 3
# Markdown that the page would show as typed (B60): outside backticks in a text, and as the start of a line.
BOOK_MARKDOWN_RE = re.compile(r"\*\*(?=\S)|~~(?=\S)|(?<!\w)__(?=\w+__)|(?<![\w*])\*(?=[^\s*])[^*]*(?<=[^\s*])\*(?![\w*])"
                              r"|(?<!\])\]\((?=\S)")
BOOK_MARKDOWN_LINE_RE = re.compile(r"#|\||>|    |\t|\s*(?:[*+] |\d+[.)] |~~~|([-*_=])\1{2,}\s*$)|\s+(?:- |```)")
WIDGET_ID_RE = re.compile(r"[a-z0-9-]{2,40}")
WIDGET_TITLES = {"anatomy": "Tap a piece to see what it does", "predict": "What does this print?",
                 "spot": "Find the mistake", "cell": "Your turn"}
WIDGET_TITLES_SQL = {"predict": "What comes back?"}         # a query prints nothing
WHY_OTHER_LINE = "That line is fine. Look at another one."                                # R95
# The keys of each fence. `!` required, `*` may repeat, `n` takes a number (`why 2:`); the value
# is one line (`1`), code on the line or as an indented block (`c`), or one line with more
# lines below it that belong to it (`b`).
WIDGET_KEYS = {
    "anatomy": {"title": "1", "given": "c", "code": "c!", "piece": "1!*", "because": "1"},
    "scene": {"title": "1!", "step": "b!*"},
    "predict": {"title": "1", "prompt": "1!", "given": "c", "code": "c!", "option": "b*", "answer": "1",
                "accept": "1*", "also": "1*", "wrong": "1*", "miss": "1", "why": "1", "asks": "1"},
    "spot": {"title": "1", "prompt": "1!", "given": "c", "code": "c!", "answer": "1!", "why": "1!*n",
             "fixed": "1", "because": "1", "output": "c"},
    "cell": {"title": "1", "task": "1", "ctx": "1", "given": "c", "start": "c", "key": "c", "accept": "1*", "needs": "1*", "free": "1",
             "reject": "1*", "coach": "1*", "miss": "1", "hint": "1*", "says": "1", "code": "c", "output": "c",
             "expect": "c", "closure": "1*", "check": "b*", "known": "b*", "ask": "1", "idea": "1", "see": "1", "example": "1"},
}
# In a `run` cell `accept` and `reject` are whole programs, for the gate alone: one line, or a block below the key.
# `needs` is what to say, with the code below it that must be there. `syntax` is a `coach` for code that cannot be read.
RUN_CELL_KEYS = {**WIDGET_KEYS["cell"], "accept": "c*", "reject": "c*", "needs": "b*", "syntax": "1*"}
# (required, optional) keys of the three forms of a cell, R81 to R85.
CELL_FORMS = {"task": (("task", "key"), ("title", "accept", "needs", "free", "reject", "coach", "miss", "start", "ctx", "given",
                                         "hint", "output", "says", "closure")),
              "vary": (("code", "output"), ("title",)),
              "run": (("code",), ("title", "task", "expect", "key", "hint", "accept", "reject", "coach", "miss", "needs", "syntax")),
              # A `run` cell with `check` is a step of a guided project (docs/data/ENGINEERING.md 11, R171 to R174).
              "step": (("code", "task", "key", "check", "ask", "idea", "see", "example"), ("title", "expect", "accept", "reject", "known", "needs"))}
LADDER = ("ask", "idea", "see", "example")                   # a check may have its own rungs in place of those of its step
STEP_CHECK_KEYS = {"row": "1*", "rows": "1", "run": "c", "gives": "c", "known": "b*", **{k: "1" for k in LADDER}}
KNOWN_KEYS = {"shows": "1*", "lacks": "1*", "from": "c!"}
PROJECT_STEPS = (5, 8)                                       # docs/data/GUIDED-PROJECTS.md
WHOLE_CHECK = "Nothing is missing, and nothing is left over"  # the last check of a step with `expect`
NEEDS_CHECK = "Your code does the work, as the task says"      # the last check of a step with `needs`
# R175: the words and signs of a program. The first group does not count: comments, and the `;` that JavaScript can do
# without. Then the quote mark of a text, and the text. For Python (ASCII) and, from the book's file, for JavaScript (gu).
LOOSE_CODE = {lang: rf"""({skip})|(["'`])((?:{escape}(?!\2)[\s\S])*)\2|\w+|\S""" for lang, skip, escape in (
    ("sql", r"--.*|/\*[\s\S]*?(?:\*/|$)", ""), ("python", "#.*", r"\\[\s\S]|"),
    ("javascript", r"//.*|/\*[\s\S]*?\*/|;", r"\\[\s\S]|"))}
# What a check runs stands behind the program of the reader. The line between them tells the two outputs apart.
# `/**/` ends a comment that the program leaves open, which SQLite allows; elsewhere it is an empty one.
STEP_MARK = {"sql": "\n/**/;\nSELECT char(30);\n", "python": "\nprint('\\x1e')\n", "javascript": "\n;console.log('\\x1e');\n"}
# B47: what is wrong with a line that no error message names. Each needs the `fixed` line.
SPOT_BECAUSE = ("warning", "danger", "wrong result", "stops elsewhere", "endless")
CHECK_KEYS = {
    "choose": {},
    "predict": {k: v for k, v in WIDGET_KEYS["predict"].items() if k not in ("title", "prompt", "option")},
    "fill": {"given": "c", "code": "c!", "blank": "1!*", "wrong": "1*n", "miss": "1*n", "why": "1!", "output": "c"},
    "spot": {k: v for k, v in WIDGET_KEYS["spot"].items() if k not in ("title", "prompt")},
}
GLOSSARY_KEYS = {"id": "1!", "term": "1!", "also": "1", "section": "1!", "def": "1!", "kind": "1", "given": "c",
                 "example": "c!", "error": "1", "see": "1"}
# The text of a comment that states a result (B45): a value at its start or after a word like "is", or
# "prints ..." and the like. `said` is what it states.
def _result_comment(value: str) -> re.Pattern:
    return re.compile(
        rf"(?:^\s*|\b(?:is|are|now|results?|equals?|holds?|prints?|gives?|becomes?|returns?)\b[\s:=]*"
        rf"|(?:(?<![<>!])==?>?|->|(?<!:):)\s*)(?P<said>{value}.*)|^\s*(?P<says>(?:prints?|gives?|holds?)\b.*)", re.I)


RESULT_COMMENT_RE = _result_comment(r"""(?:[-+]?\.?\d|"|'|\{\s*[-.\d"']|(?:true|false|nullptr)\b)""")
# The same in the other languages, where a list and None are values too.
RESULT_COMMENT_ANY_RE = _result_comment(
    r"""(?:[-+]?\.?\d|"|'|\[|\{\s*[-.\d"']|(?:true|false|none|null|undefined|nan|ok|err|some)\b)""")
CHECKED_RESULT_RE = re.compile(r"(?!return\b)[A-Za-z_][\w:<>, ]*[\s*&]+(\w+)\s*=\s*[^=].*;\s*//\s*(\S.*)")
# `name = expr   # value` in a glossary example (B45), and a line that prints with what it prints behind it.
CHECKED_RESULT_IN = {"python": re.compile(r"(\w+)\s*=\s*[^=].*?\s#\s*(\S.*)"),
                     "javascript": re.compile(r"(?:const|let|var)\s+(\w+)\s*=\s*[^=].*?;?\s*//\s*(\S.*)"),
                     "rust": re.compile(r"let\s+(?:mut\s+)?(\w+)(?:\s*:[^=]+)?\s*=\s*[^=].*;\s*//\s*(\S.*)")}
PRINTED_RESULT_IN = {"python": re.compile(r"print\(.*\)\s+#\s*(\S.*)"), "javascript": re.compile(r"console\.log\(.*\);?\s+//\s*(\S.*)"),
                     "rust": re.compile(r"println!\(.*\);\s+//\s*(\S.*)")}
SLOT_RE = re.compile(r"\{\{([a-z]\w*):int (-?\d+)\.\.(-?\d+)=(-?\d+)\}\}")
SCENE_MARKS = ("new", "read", "write", "gone", "wait", "moved")
CPP_WORDS_RE = re.compile(
    r"//[^\n]*|/\*.*?\*/|\"(?:\\.|[^\"\\\n])*\"|'(?:\\.|[^'\\\n])+'|(?<!\w)\d[\w.']*|(?<!\w)#\w+|\b(?:"
    r"alignas|auto|bool|break|case|catch|char|class|const|constexpr|const_cast|continue|default|delete|do|double|"
    r"else|enum|explicit|extern|false|float|for|friend|if|inline|int|long|mutable|namespace|new|noexcept|nullptr|"
    r"operator|private|protected|public|return|short|signed|sizeof|static|static_assert|static_cast|struct|switch|"
    r"template|this|throw|true|try|typename|unsigned|using|void|while)\b", re.S)


def _words_re(comment: str, text: str, names: str, more: str = "", flags: int = 0) -> re.Pattern:
    """Comments, texts, numbers and the words of a language, in this order."""
    return re.compile(rf"{comment}|{text}|(?<!\w)\d[\w.]*{more}|\b(?:{names.replace(' ', '|')})\b", re.S | flags)


_QUOTED = r"\"(?:\\.|[^\"\\\n])*\"|'(?:\\.|[^'\\\n])*'"
CODE_WORDS = {      # C++, CUDA and HIP: CPP_WORDS_RE
    "python": _words_re(r"#[^\n]*", r"(?<!\w)[rbfuRBFU]{0,2}(?:\"{3}.*?\"{3}|'{3}.*?'{3}|" + _QUOTED + ")",
                        "False None True and as assert async await break class continue def del elif else except finally for from "
                        "global if import in is lambda nonlocal not or pass raise return try while with yield"),
    "sql": _words_re(r"--[^\n]*|/\*.*?\*/", r"'(?:''|[^'])*'",
                     "ALL AND AS ASC BETWEEN BY CASE CAST COUNT CREATE CROSS DELETE DESC DISTINCT ELSE END EXCEPT EXISTS FROM FULL "
                     "GROUP HAVING IN INDEX INNER INSERT INTERSECT INTO IS JOIN KEY LEFT LIKE LIMIT NOT NULL OFFSET ON OR ORDER OUTER "
                     "OVER PARTITION PRIMARY RECURSIVE RIGHT ROWS SELECT SET TABLE THEN UNION UPDATE USING VALUES WHEN WHERE WINDOW WITH",
                     flags=re.I),
    "javascript": _words_re(r"//[^\n]*|/\*.*?\*/", _QUOTED + r"|`(?:\\.|[^`\\])*`",
                            "async await break case catch class const continue default delete do else export extends false finally for "
                            "function if import in instanceof let new null of return static super switch this throw true try typeof "
                            "undefined var void while yield"),
    "rust": _words_re(r"//[^\n]*|/\*.*?\*/", r"(?<!\w)b?r?(?:#\".*?\"#|\"(?:\\.|[^\"\\])*\")|(?<!\w)b?'(?:\\[^\n']+|\\'|[^'\\\n])'",
                      "as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move "
                      "mut pub ref return self Self static struct super trait true type unsafe use where while", more=r"|\#!?\[[^\]\n]*\]")}
COMMENT_MARKS = {"python": ("#",), "sql": ("--", "/*")}      # the others: // and /*


def stated_results(code: str, shown: str = "", track: str = "cpp") -> list[str]:
    """What the comments of `code` state and `shown`, the output, does not hold (B45)."""
    prints, out = [*shown.split(), *(x.strip() for x in shown.split("\n"))], []
    states = RESULT_COMMENT_RE if track in PATTERN_CONTENT_TRACKS else RESULT_COMMENT_ANY_RE
    for m in CODE_WORDS.get(track, CPP_WORDS_RE).finditer(code):
        if m.group(0).startswith(COMMENT_MARKS.get(track, ("//", "/*"))):
            for line in re.sub(r"^(?:/[/*]|--|#)|\*/$", "", m.group(0)).split("\n"):
                hit = states.search(line.strip().removeprefix("* "))
                said = (hit["said"] or hit["says"]).strip() if hit else ""
                if said and said not in prints and said.rstrip(".") not in prints:
                    out.append(said)
    return out


class BookLint(BegLint):
    """Findings of one book. Calls are errors; `soft` is a notice until the book is `final`."""

    def __init__(self, label: str, final: bool, errors: list[str], notices: list[str]) -> None:
        super().__init__(label, True, errors, notices)
        self.soft = BegLint(label, final, errors, notices)

    def note(self, rule: str, where: str, msg: str) -> None:
        """Never an error, also in a finished book."""
        self.notices.append(f"{self.label}: {where}: [{rule}] {msg}")


class Field:
    """`key: value` or `key 2: value`, with the indented lines below it as (line number, text)."""

    def __init__(self, key: str, arg: int, value: str, line: int) -> None:
        self.key, self.arg, self.value, self.line = key, arg, value, line
        self.body: list[tuple[int, str]] = []

    def lines(self) -> list[str]:
        """The value as code: the line itself, or the indented block."""
        return [self.value] if self.value else [t for _, t in self.body]


def read_fields(l: BookLint, at: str, rows: list[tuple[int, str]], keys: dict[str, str]) -> dict[str, list[Field]]:
    """The `key: value` grammar of READER.md 5.1 with the lints of R70. Fields by key, in order."""
    out: dict[str, list[Field]] = {}
    field = None
    for n, text in rows:
        where = f"line {n}, {at}"
        if "\t" in text:
            l("R70", where, "a tab character: indent with spaces")
            text = text.replace("\t", "  ")
        if not text.strip():
            if field:
                field.body.append((n, ""))
            continue
        if text.startswith("  ") and field:
            field.body.append((n, text[2:].rstrip()))
            continue
        m = re.fullmatch(r"([a-z]+)(?: (\d+))?:(?: +(.*?))? *", text)
        if not m:
            l("R70", where, f"{text!r} is neither `key: value` nor indented by two spaces")
            field = None
            continue
        key, arg, shape = m.group(1), int(m.group(2) or 0), keys.get(m.group(1))
        field = Field(key, arg, m.group(3) or "", n)
        if shape is None:
            l("R70", where, f"unknown key `{key}` (known: {', '.join(keys) or 'none'})")
            continue
        if arg and "n" not in shape:
            l("R70", where, f"`{key}` takes no number")
        same = [f for f in out.get(key, []) if f.arg == arg]
        if same and ("*" not in shape or shape == "1!*n"):
            l("R70", where, f"`{key}{f' {arg}' if arg else ''}` is there twice")
            continue
        out.setdefault(key, []).append(field)
    for f in (f for fields in out.values() for f in fields):
        while f.body and not f.body[-1][1]:
            f.body.pop()
        shape, where = keys[f.key], f"line {f.line}, {at}"
        if shape[0] == "1" and (f.body or not f.value):
            l("R70", where, f"`{f.key}` takes one line of text")
        elif shape[0] == "b" and not f.value:
            l("R70", where, f"`{f.key}` has no text")
        elif shape[0] == "c" and bool(f.value) == bool(f.body):
            l("R70", where, f"`{f.key}` takes one line, or a block below it indented by two spaces")
    for key, shape in keys.items():
        if "!" in shape and key not in out:
            l("R70", at, f"missing key `{key}`")
    return out


def keys_in(book: str, keys: dict[str, str]) -> dict[str, str]:
    """The keys of a widget, a question or an entry. Only a course knows `lang:`; its other books have one language."""
    return {**keys, "lang": "1"} if book in COURSES else keys


def take_lang(l: BookLint, at: str, book: str, f: dict[str, list[Field]]) -> str:
    """Takes `lang` out of the fields and returns the language: the one that is named, or the first of the book."""
    langs, named = langs_of(book), f.pop("lang", None)
    if named and named[0].value not in langs:
        l("R70", f"line {named[0].line}, {at}", f"`lang` is one of {', '.join(langs)}, not {named[0].value!r}")
    return named[0].value if named and named[0].value in langs else langs[0]


def line_pattern(text: str) -> str:
    """A line of an output as a regular expression for the page and for Python; `*` stands for any text (R173)."""
    return "^" + ".*".join(re.sub(r"[\\^$.|?+()\[\]{}/]", r"\\\g<0>", x) for x in text.split("*")) + "$"


def loose_code(text: str, lang: str) -> str:
    """Code as its words and signs, a space around each: layout, comments, quote marks and, in SQL, letter case do not
    count (R175). `lacking` in book-reader.js does the same with what a reader typed."""
    found = re.finditer(LOOSE_CODE[lang], text, re.ASCII)
    out = " " + "".join("" if m[1] else (m[3] if m[2] else m[0]) + " " for m in found)
    return out.lower() if lang == "sql" else out


def fits_mistake(when: list[list], text: str) -> bool:
    """Does an output look like that of a known mistake? `judged` in book-reader.js does the same."""
    return all(bool(text and re.search(rx, text, re.M)) == bool(yes) for yes, rx in when)


def split_bar(text: str) -> list[str]:
    """`a | b`, where `\\|` is a bar in the text."""
    return [x.strip().replace("\\|", "|") for x in re.split(r"(?<!\\)\|", text)]


def split_arrow(l: BookLint, where: str, f: Field) -> tuple[str, str] | None:
    """`what is typed => what is said`."""
    left, arrow, right = f.value.partition(" => ")
    if not arrow or not left.strip() or not right.strip():
        l("R70", where, f"`{f.key}` is written `typed => text`")
        return None
    return left.strip(), right.strip()


def colour_code(lines: Iterable[str], track: str = "cpp") -> list[str]:
    """Code as HTML, one string per line, in the lessons' colours."""
    out, at, code, comments = [], 0, "\n".join(lines), COMMENT_MARKS.get(track, ("//", "/*"))
    for m in CODE_WORDS.get(track, CPP_WORDS_RE).finditer(code):
        t = m.group(0)
        css = ("dim" if t.startswith(comments) else "blue" if t[0].isdigit() else "amber" if t[0] == "#" and t[-1] == "]"
               else "green" if t[-1] in "\"'`" or t[-2:] == '"#' else "amber")
        out += [_esc_html(code[at:m.start()]), "\n".join(
            f'<span class="{HTML_CLASS[css]}">{_esc_html(x)}</span>' for x in t.split("\n"))]
        at = m.end()
    return "".join([*out, _esc_html(code[at:])]).split("\n")


def scene_part(track: str, text: str) -> dict:
    """One part of a scene step (READER.md 5.5) as {k, name, ..., marks}. ValueError says what is wrong."""
    kind, _, rest = text.partition(" ")
    if kind in ("screen", "expr"):
        if not rest.strip() or kind == "expr" and not re.search(r"\{[^{}]+\}", rest):
            raise ValueError(f"`{kind}` needs its text" + (", with the lit part in {braces}" if kind == "expr" else ""))
        if kind == "expr" and re.search(r"(?<!\s)[{}]|[{}](?!\s)", f" {re.sub(r'{[^{}]+}', 'x', rest)} "):
            raise ValueError("a brace of the code itself stands between spaces in `expr`, outside the lit part")
        if kind == "expr" and re.search(r"=\s*\{\s*[\d\"'][^{}()]*,[^{}()]*\}", rest):
            raise ValueError("a list behind `=` in `expr` loses its braces on the page, which reads them as the lit part")
        return {"k": kind, "text": rest.strip()}
    words = [w[1:-1] if w[:1] == '"' else w for w in re.findall(r'"[^"]*"|\S+', rest)]
    marks: list[str] = []
    while len(words) > 1 and words[-1] in SCENE_MARKS and kind != "row":
        marks.insert(0, words.pop())
    if len(marks) > 2 or not words:
        raise ValueError(f"`{kind}` needs a name, and has at most two marks")
    name, args = words[0], words[1:]
    part: dict = {"k": kind, "name": name, "marks": marks}
    pairs = lambda xs: [list(x.partition("=")[::2]) for x in xs]
    good = True
    if kind == "box" and len(args) == 2:
        part.update(type=args[0], value=args[1])
    elif kind == "label" and len(args) == 2 and args[0] == "->":
        part.update(to=args[1])
    elif kind == "row" and args:
        cells = [list(c.partition("!")[::2]) for c in args]
        good = len(cells) <= 12 and all(v and (not m or m in SCENE_MARKS) for v, m in cells)
        if len(cells) > 1 and cells[-1][0] in SCENE_MARKS and rest.rstrip()[-1] != '"':
            raise ValueError(f"in a `row` a mark hangs on its cell (`3!{cells[-1][0]}`); a loose word is one cell more")
        part.update(cells=cells)
    elif kind in ("object", "heap") and args:
        good = all("=" in a for a in args[1:])
        part.update(type=args[0], fields=pairs(args[1:]))
    elif kind == "stack" and len(args) == 2 and args[0] == "->":
        part.update(to=args[1])
    elif kind == "stack" and (len(args) == 1 or not args and {"gone", "moved"} & set(marks)):
        part.update(value=args[0] if args else "")
    elif kind == "frame":
        good = all("=" in a for a in args)
        part.update(fields=pairs(args))
    elif kind == "lane" and args or kind == "tile":
        part.update(text=" ".join(args))
    elif kind == "grid" and args and re.fullmatch(r"[1-9]\d*x[1-9]\d*", args[0]):
        rows, cols = (int(x) for x in args[0].split("x"))
        opts = dict(pairs(args[1:]))
        at = re.fullmatch(r"(\d+),(\d+)", opts.get("at", "0,0"))
        good = (rows * cols <= 64 and not set(opts) - {"at", "on", "seen", "groups", "as", "ids"} and all(opts.values())
                and ("ids" not in opts or opts["ids"] == "local" and "groups" in opts)
                and bool(at) and int(at.group(1)) < rows and int(at.group(2)) < cols)
        for cells in (opts.get("on", "0"), opts.get("seen", "0")):     # 0,2,4-7
            good = good and all(re.fullmatch(r"\d+(-\d+)?", x) and int(x.split("-")[0]) <= int(x.split("-")[-1]) < rows * cols
                                for x in cells.split(","))
        good = good and re.fullmatch(r"[1-9]\d*", opts.get("groups", "1")) is not None
        part.update(rows=rows, cols=cols, **opts)
    elif kind == "meter" and len(args) == 1 and re.fullmatch(r"\d+/[1-9]\d*", args[0]):
        used, total = map(int, args[0].split("/"))
        good = used <= total
        part.update(used=used, total=total)
    elif kind == "fork" and args and args[-1] in ("yes", "no", "open"):
        part.update(name=" ".join([name, *args[:-1]]), road=args[-1])
    elif kind == "table" and track != "sql":
        raise ValueError("`table` is a part of the SQL book (R107)")
    elif kind == "table":                       # its rows stand below it: table_line
        good = len(args) <= 6 and len(set(args)) == len(args)
        part.update(cols=args, rows=[], on=[])
    else:
        good = False
    if not good:
        raise ValueError(f"`{text}` is not a whole part of a known kind, with known marks (READER.md 5.5)")
    return part


TABLE_TESTS = {"=": operator.eq, "<>": operator.ne, "!=": operator.ne, "<": operator.lt, ">": operator.gt,
               "<=": operator.le, ">=": operator.ge}


def table_line(part: dict, text: str) -> None:
    """A line below `table` (R106): a row, with a mark behind it, or `where column op value`. A bare number is a
    number, NULL is NULL, the rest is text. ValueError says what is wrong."""
    words = [q if w is None else w for q, w in ((m[1], m[2]) for m in re.finditer(r'"([^"]*)"|(\S+)', text))]
    bare = [m[2] is not None for m in re.finditer(r'"([^"]*)"|(\S+)', text)]
    value = lambda w, b: (w if not b else None if w == "NULL" else int(w) if re.fullmatch(r"-?\d+", w)
                          else float(w) if re.fullmatch(r"-?\d+\.\d+", w) else w)
    if words[0] == "where" and bare[0]:
        if len(words) != 4 or words[2] not in TABLE_TESTS or "where" in part:
            raise ValueError(f"`{text}` is not one `where column op value` with an op of {' '.join(TABLE_TESTS)}")
        part["where"] = [words[1], words[2], value(words[3], bare[3])]
        return
    mark = words.pop() if len(words) == len(part["cols"]) + 1 and words[-1] in SCENE_MARKS else ""
    if not part["cols"] or len(words) != len(part["cols"]) or "where" in part:
        raise ValueError(f"the row `{text}` does not fit `table {part['name']}`: {len(part['cols'])} columns, then maybe one "
                         "mark; `where` comes last")
    part["rows"].append([value(w, b) for w, b in zip(words, bare)])
    part["on"].append(mark)


def table_whole(part: dict, before: list[dict]) -> str | None:
    """`table cars` alone shows the rows of the step before again. Returns what is wrong with the table."""
    if not part["cols"] and not part["rows"]:
        was = next((p for p in before if p["k"] == "table" and p["name"] == part["name"]), None)
        if was is None:
            return f"`table {part['name']}` has no columns, and the step before does not show it"
        part.update(cols=was["cols"], rows=was["rows"], on=[""] * len(was["rows"]))
    if not part["cols"] or len(part["rows"]) > 10:
        return f"`table {part['name']}` has {len(part['rows'])} rows, at most 10"
    if "where" in part:
        name, _, want = part["where"]
        if name not in part["cols"]:
            return f"`where {name}`: {part['name']} has no column of that name"
        held = [r[part["cols"].index(name)] for r in part["rows"]]
        if want is None or any(v is not None and isinstance(v, str) != isinstance(want, str) for v in held):
            return f"`where {name}` compares {want!r} with another kind of value, or with NULL"
    return None


def scene_targets(parts: list[dict]) -> str | None:
    """R100: names used twice in one step, and arrows that point at nothing."""
    for kind in ("screen", "expr"):
        if sum(p["k"] == kind for p in parts) > 1:
            return f"two `{kind}` parts in one step"
    names = [p["name"] for p in parts if "name" in p]
    twice = [n for n in names if names.count(n) > 1]
    if twice:
        return f"the name {twice[0]!r} is used twice in one step"
    for p in parts:
        to = [p["to"]] if "to" in p else []
        to += [v[2:].strip() for _, v in p.get("fields", []) if v.startswith("->")]
        for t in to:
            row = re.fullmatch(r"(\w+)\[(\d+)\]", t)
            cells = next((q["cells"] for q in parts if row and q["k"] == "row" and q["name"] == row.group(1)), [])
            if t != "null" and t not in names and not (row and int(row.group(2)) < len(cells)):
                return f"{p['name']!r} points at {t!r}, which is not in this step"
    return None


def vary_value(formula: str, values: dict[str, int]) -> int | None:
    """One sum of slots with + - * (R82). None when it is anything else."""
    def value(node) -> int:
        if isinstance(node, ast.BinOp) and isinstance(node.op, (ast.Add, ast.Sub, ast.Mult)):
            a, b = value(node.left), value(node.right)
            return a + b if isinstance(node.op, ast.Add) else a - b if isinstance(node.op, ast.Sub) else a * b
        if isinstance(node, ast.Name) and node.id in values:
            return values[node.id]
        if isinstance(node, ast.Constant) and type(node.value) is int:
            return node.value
        raise ValueError
    try:
        return value(ast.parse(formula.strip(), mode="eval").body)
    except (SyntaxError, ValueError, RecursionError, MemoryError):
        return None


def section_info(at: str, name: str) -> dict:
    return {"at": at, "file": name, "words": 0, "widget_words": 0, "lengths": [], "texts": [], "bullets": [],
            "can_now": False, "ids": {}, "fences": []}


def sql_ordered(key: str) -> bool:
    """Does the last question of `key` put its rows in order? If not, a cell takes them in any order (B48)."""
    text = re.sub(r"--[^\n]*|'(?:[^']|'')*'", " ", key)
    while (less := re.sub(r"\([^()]*\)", " ", text)) != text:
        text = less
    return bool(re.search(r"\bORDER\s+BY\b", text.strip().rstrip(";").rpartition(";")[2], re.I))


NUMBER_WORDS = ("zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve")


def number_words(answer: str, rows: bool) -> list[str]:
    """B77: in the SQL book a whole number may be typed as a word, and a number of rows with the word rows."""
    if not re.fullmatch(r"\d{1,2}", answer) or int(answer) >= len(NUMBER_WORDS):
        return []
    word = NUMBER_WORDS[int(answer)]
    out = [word, word.capitalize()]
    if rows:
        out = [f"{x}{end}" for x in (answer, *out) for end in ("", " row" if answer == "1" else " rows")][1:]
        if answer == "0":
            out += ["none", "None", "no rows", "No rows", "nothing", "Nothing"]
    return out


class BookParser:
    """Reads the text files of one book: `sections` hold what the reader page gets, and the flat
    lists `blocks`, `widgets`, `items`, `prose` and `texts` add line numbers and gate fields to the same."""

    def __init__(self, track: str, l: BookLint, links: Links, valid_qids: set[str]) -> None:
        self.track, self.l, self.links, self.valid_qids = track, l, links, valid_qids
        self.langs = langs_of(track)
        self.sections: dict[str, dict] = {}        # id -> page object, in file order
        self.info: dict[str, dict] = {}            # id -> what the lints of whole sections need
        self.blocks: list[dict] = []
        self.widgets: list[dict] = []
        self.items: list[dict] = []
        self.prose: list[dict] = []                # paragraphs, list lines, headings and titles
        self.texts: list[dict] = []                # `text` fences
        self.welcome = section_info("welcome", "")
        self.links_out: list[tuple[str, str]] = []
        self.files: dict[str, str] = {}            # of a course: name -> what a cell reads

    def tag(self, lang: str) -> dict:
        """The field `lang` of what a course gives out. The book of a track has one language, and no such field."""
        return {"lang": lang} if self.track in COURSES else {}

    # ---- text

    def inline(self, where: str, text: str, stack: TagStack) -> str:
        """One paragraph as HTML. Between backticks nothing is markup (R65)."""
        parts = text.split("`")
        if len(parts) % 2 == 0:
            self.l("R65", where, f"a backtick without its partner in {text[:60]!r}")
            return _esc_html(text)
        name, _, line = where.rpartition(":")
        out = [f"<code>{_esc_html(part)}</code>" if k % 2 else
               render_inline(part, stack, errors=self.l.errors, file_label=f"{self.l.label}/{name}",
                             line_num=int(line), links=self.links).html for k, part in enumerate(parts)]
        for qid in RE_QID_V310.findall("".join(parts[::2])):
            if qid not in self.valid_qids:
                self.l("R65", where, f"no question {qid!r}")
        self.links_out += [(where, sid) for t, sid, _ in RE_SEC_LINK.findall("".join(parts[::2])) if t == self.track]
        return "".join(out)

    @staticmethod
    def plain(text: str) -> str:
        """The words a reader sees: links as their text, colour tags dropped."""
        text = RE_TERM_LINK.sub(lambda m: m.group(2) or m.group(1).replace("-", " "), text)
        text = RE_SEC_LINK.sub(lambda m: m.group(3) or m.group(2), text)
        return _strip_valid_tags(RE_QID_V310.sub(lambda m: m.group(1), text))

    def closed(self, where: str, text: str) -> str:
        """`inline` for a text that must close its own colour tags."""
        stack = TagStack()
        html = self.inline(where, text, stack)
        if stack.depth:
            self.l("R65", where, f"unclosed colour tag: {stack.closers()} is missing")
        return html

    def paragraph(self, sec: dict | None, where: str, text: str, *, heading: bool = False) -> str:
        """One paragraph, list line or `###` heading; the words of a heading do not count (B3)."""
        html = self.closed(where, text)
        if re.search(r"\b(correct answer|solution)s?\b", text, re.I) and "<<qid:" in text:
            self.l("B36", where, '"correct answer" or "solution" beside a question link')
        sid = sec["id"] if sec else ""
        self.keep(sid, where, text)
        info = self.about(sid)
        if not heading:
            info["words"] += len(self.plain(text).split())
        self.voice(sid, where, text, None if heading else info["lengths"])
        return html

    def keep(self, sid: str, where: str, text: str) -> None:
        """A row of `prose`, which the leak test reads."""
        name, _, line = where.rpartition(":")
        self.prose.append({"section": sid, "file": name, "line": int(line), "text": self.plain(text),
                           "spans": text.split("`")[1::2]})

    def about(self, sid: str) -> dict:
        """The facts of a section; "" is the welcome page."""
        return self.info[sid] if sid else self.welcome

    def voice(self, sid: str, where: str, text: str, lengths: list[int] | None = None, *, reply: bool = False) -> None:
        """B10 and B13 for one text. Keeps it for B11, which needs the whole book, unless it is a reply
        that a reader sees only after typing the word it explains."""
        if not reply:
            self.about(sid)["texts"].append((where, text))
        prose = re.sub(r"`[^`]*`", " x ", self.plain(text))
        hit = BOOK_BANNED_RE.search(prose)
        if hit:
            self.l("B13", where, f"the word {hit.group(0)!r} in {text[:60]!r}")
        hit = BOOK_MARKDOWN_RE.search(prose)
        if hit:
            self.l("B60", where, f"the page would show {hit.group(0)[:20]!r} as typed: it knows backticks, `<<amber>>` "
                                 "colours and `[[...]]` or `<<sec:...>>` links")
        for s in re.split(r"(?<=[.!?])\s+|\n", prose):
            n = len(s.split())
            if n > BOOK_SENTENCE_WORDS:
                self.l.soft("B10", where, f"a sentence of {n} words, at most {BOOK_SENTENCE_WORDS}: {s[:60]!r}")
            if n and lengths is not None:
                lengths.append(n)

    def says(self, sid: str, where: str, *texts: str, reply: bool = False, count: bool = True) -> None:
        """Text inside a widget: counted apart (B3), the same voice (R74), no links."""
        for t in filter(None, texts):
            if RE_TERM_LINK.search(t) or "<<qid:" in t or "<<sec:" in t:
                self.l("R70", where, f"a widget's text is plain, without links: {t[:60]!r}")
            self.info[sid]["widget_words"] += len(t.split()) if count else 0
            self.voice(sid, where, t, reply=reply)

    def results(self, where: str, code: Iterable[str], lang: str, shown: str = "") -> None:
        """B45 for the code of a widget. `shown` is the output that the gate compares."""
        for said in stated_results("\n".join(code), shown, lang):
            self.l("B45", where, f"a comment states the result {said!r}, which nothing here checks")

    def lanes(self, where: str, lines: Iterable[str], lang: str) -> None:
        for line in lines if lang == "hip" else ():
            if HIP_32_LANES.search(line.partition("//")[0]):
                self.l("B82", where, f"a wave of this card has 64 lanes, and this line counts on 32: {line.strip()!r}; "
                                     "only a `spot` or a `danger` block shows that")

    def code_width(self, where: str, lines: Iterable[str], lang: str, mistake: bool = False) -> None:
        lines = list(lines)
        self.lanes(where, [] if mistake else lines, lang)
        for line in lines:
            line = SLOT_RE.sub(lambda m: m.group(4), line)
            if len(line) > BOOK_CODE_COLS:
                self.l("R73", where, f"code line of {len(line)} characters, at most {BOOK_CODE_COLS}: {line!r}")
            elif len(line) > BOOK_PHONE_COLS:
                self.l.note("R73", where, f"code line of {len(line)} characters; a phone shows {BOOK_PHONE_COLS}")

    # ---- files

    def read(self, name: str, text: str, stem: str) -> list[dict]:
        """One chapter file into self.sections. The welcome page (stem "") has no section: it is returned."""
        l, sec, i = self.l, None, 0
        blocks: list[dict] = []
        para: list[tuple[int, str]] = []
        rows = list(enumerate(text.replace("\r\n", "\n").rstrip("\n").split("\n"), 1))

        def outside(n: int) -> None:
            if sec is None and stem:
                l("B60", f"{name}:{n}", "text before the first `## ` of the chapter: no page would show it")

        def flush() -> None:
            if para:
                outside(para[0][0])
            if para and para[0][1].startswith("- "):
                items: list[list] = []
                for n, t in para:
                    if t.startswith("- "):
                        items.append([n, t[2:]])
                    else:
                        items[-1][1] += " " + t.strip()
                html = "".join(f"<li>{self.paragraph(sec, f'{name}:{n}', t)}</li>" for n, t in items)
                blocks.append({"t": "html", "h": f"<ul>{html}</ul>"})
                if sec:
                    self.info[sec["id"]]["bullets"] += [t for _, t in items]
            elif para:
                whole = " ".join(t.strip() for _, t in para)
                if sec and re.match(r"You can now\b", whole):
                    self.info[sec["id"]]["can_now"] = True
                blocks.append({"t": "html", "h": f"<p>{self.paragraph(sec, f'{name}:{para[0][0]}', whole)}</p>"})
            para.clear()

        while i < len(rows):
            n, line = rows[i]
            at = f"{name}:{n}"
            i += 1
            if line.startswith("```"):
                flush()
                j = next((j for j in range(i, len(rows)) if rows[j][1].rstrip() == "```"), len(rows))
                if j == len(rows):
                    l("R70", at, "a fence that never closes")
                body, i = rows[i:j], j + 1
                if sec is None:
                    l("B60", at, "a fence outside a section")
                    continue
                block = self.fence(sec, name, n, line[3:].strip(), body)
                if block:
                    blocks.append(block)
            elif line.startswith("## "):
                flush()
                m = re.fullmatch(r"## (.+?) \{#([a-z0-9.-]+)\}", line.rstrip())
                if not m or not stem:
                    l("B60", at, "a section starts with `## Title {#section.id}`" if stem
                      else "the welcome page has no sections")
                    continue
                title, sid = m.groups()
                known = self.links.sections.get(self.track, {})
                order = list(known)
                if sid not in known or not sid.startswith(stem + "."):
                    l("B60", at, f"{sid!r} is not a section of this chapter in book.json")
                elif known[sid][1] != title:
                    l("B60", at, f"the title of {sid} is {known[sid][1]!r} in book.json")
                elif any(s in known and order.index(s) >= order.index(sid) for s in self.sections):
                    l("B60", at, f"{sid} is there twice, or after a section that follows it in book.json")
                blocks = []
                sec = self.sections[sid] = {"id": sid, "title": title, "blocks": blocks}
                self.info[sid] = section_info(at, name)
                self.keep(sid, at, title)
            elif line.startswith("### "):
                flush()
                outside(n)
                blocks.append({"t": "html", "h": f"<h2>{self.paragraph(sec, at, line[4:].strip(), heading=True)}</h2>"})
            elif line.strip() and BOOK_MARKDOWN_LINE_RE.match(line):
                flush()
                l("B60", at, f"{line[:40]!r}: a book has `##`, `###`, paragraphs, `- ` lists and fences only, "
                             "each from the start of its line")
            elif not line.strip():
                flush()
            else:
                if line.startswith("- ") and para and not para[0][1].startswith("- "):
                    flush()
                para.append((n, line))
        flush()
        return [] if stem else blocks

    # ---- fences

    def fence(self, sec: dict, name: str, n: int, info: str, body: list[tuple[int, str]]) -> dict | None:
        l, at, state = self.l, f"{name}:{n}", self.info[sec["id"]]
        words: list[str] = []
        attrs: dict[str, str] = {}
        for key, quoted, single, bare, word in re.findall(r"""([a-z]+)=(?:"([^"]*)"|'([^']*)'|(\S+))|(\S+)""", info):
            if word:
                words.append(word)
            elif key in attrs:
                l("R70", at, f"`{key}=` is there twice")
            else:
                attrs[key] = quoted or single or bare
        what = words[0] if words else ""
        code = [t.rstrip() for _, t in body]
        state["fences"].append(what)

        def only(*allowed: str, extra: Iterable[str] = ()) -> None:
            odd = [w for w in words[1:] if w not in extra] + [f"{k}=" for k in attrs if k not in allowed]
            if odd:
                l("R70", at, f"{', '.join(odd)} is unknown in a `{what}` fence")

        def ident() -> str:
            bid = attrs.get("id", "")
            if not WIDGET_ID_RE.fullmatch(bid):
                l("R71", at, f"id {bid!r} must be 2 to 40 of a-z, 0-9 and -")
            elif re.fullmatch(r"check-\d+", bid):
                l("R71", at, f"the id {bid!r} belongs to a question of the checkpoint")
            elif bid in state["ids"]:
                l("R71", at, f"the id {bid!r} is used twice in this section")
            state["ids"].setdefault(bid, None)
            return bid

        if what == "text":
            only(extra=("copy",))          # `copy`: a text to take along, with a button for it (R178)
            self.code_width(at, code, self.langs[0])
            self.texts.append({"section": sec["id"], "file": name, "line": n, "text": "\n".join(code)})
            return {"t": "text", "h": _esc_html("\n".join(code)), **({"copy": 1} if "copy" in words else {})}
        if what == "file" and self.track in COURSES:
            if any(code):
                l("R70", at, "a `file` fence is empty: the build fills it from the file")
            if set(attrs) & set(RECORD_KEYS):
                only("name", *RECORD_KEYS)
                return self.records(sec, name, n, attrs)
            if "list" in attrs:
                only("name", "list")
                return self.listing(sec, name, n, attrs)
            only("name", "rows", extra=("marks",))
            return self.file(sec, name, n, attrs, "marks" in words)
        if what == "output":
            only()
            last = sec["blocks"][-1] if sec["blocks"] else {}
            block = state["ids"].get(last.get("id")) if last.get("t") == "code" else None
            if not block or block["output"] is not None or block["kind"] not in ("body", "program") or (
                    block["error"] and block.get("lang", self.track) not in BOOK_RUN_ERRORS):
                l("B40", at, "`output` stands under one `body` or `program` block that runs")
            else:
                last["out"] = block["output"] = "\n".join(code)
            return None
        if what == "checkpoint":
            only()
            return self.checkpoint(sec, name, n, body)
        if what == "widget":
            only("id", "follows", "uses", extra=words[1:])
            if len(words) != 2 or words[1] not in WIDGET_KEYS:
                l("R70", at, f"unknown widget kind {' '.join(words[1:])!r} ({', '.join(WIDGET_KEYS)})")
                return None
            uses = [u for u in attrs.get("uses", "").split(",") if u]
            if "uses" in attrs and words[1] != "anatomy":
                l("B41", at, "`uses=` is for code blocks and `anatomy`; other widgets have `given:`")
            return self.widget(sec, name, n, words[1], ident(), attrs.get("follows"), body, uses)
        lang = next((x for x in self.langs if BOOK_FENCE[x] == what), None)
        if lang is None:
            l("B42", at, f"unknown fence `{info}`: use {', '.join(f'`{BOOK_FENCE[x]}`' for x in self.langs)}, `output`, `text`, "
                         f"{'`file`, ' if self.track in COURSES else ''}`widget` or `checkpoint`")
            return None
        more = ("async",) if lang == "rust" else ("threads",)
        only("id", "uses", "error", "warn", "flags", extra=(*BOOK_CODE_KINDS, *more))
        kind = next((w for w in words[1:] if w not in more), "")
        uses = [u for u in attrs.get("uses", "").split(",") if u]
        if kind not in BOOK_CODE_KINDS or len(words) > 2 + (more[0] in words) or "async" in words and kind != "body":
            l("B40", at, f"the kind of a block is one of {', '.join(BOOK_CODE_KINDS)}")
        self.uses(at, state, uses, lang)
        if attrs.get("flags", "avx2") != "avx2" or ("flags" in attrs or "threads" in words) and lang != "cpp":
            l("B43", at, "`flags=` knows only avx2, and it and `threads` are for C++ alone")
        if "warn" in attrs and lang in BOOK_RUN_TRACKS:
            l("B40", at, f"`warn=`: {lang} has no compiler that warns")
        if "warn" in attrs and (kind != "danger" and lang == "cpp" or "error" in attrs) or "error" in attrs and kind == "danger":
            l("B40", at, "`warn=` is for `danger` blocks, `error=` with a phrase of the message for the others")
        for key in {"warn", "error"} & set(attrs):
            if len(attrs[key]) < 8:         # the reader sees it, and one letter fits every message
                l("B40", at, f"`{key}={attrs[key]}` is no phrase of a message: give its name or a few words, 8 characters or more")
        if not any(code):
            l("B40", at, "an empty block")
        self.code_width(at, code, lang, kind == "danger")
        bid = ident()
        block = {"section": sec["id"], "id": bid, "file": name, "line": n, "kind": kind, **self.tag(lang), "uses": uses,
                 "code": "\n".join(code), "output": None, "error": attrs.get("error"), "warn": attrs.get("warn"),
                 "flags": ["-mavx2"] if attrs.get("flags") else [], "threads": "threads" in words}
        if "async" in words:        # the gate puts it in an async function (BOOK-CPP.md 9.1)
            block["async"] = True
        self.blocks.append(block)
        state["ids"][bid] = block
        out = {"t": "code", "id": bid, "kind": kind, **self.tag(lang), "h": "\n".join(colour_code(code, lang))}
        if block["error"]:
            out["error"] = block["error"]
        if block["warn"] and kind != "danger":
            out["warn"] = block["warn"]
        if "async" in words:
            out["async"] = True
        return out

    def has_file(self, at: str, which: str) -> bool:
        if which not in self.files:
            self.l("B81", at, f"no file {BOOK_FILES}/{which} (there are: {', '.join(self.files) or 'none'})")
        return which in self.files

    def has_table(self, at: str, which: str) -> bool:
        """The same for a fence that shows fields: only a `.csv` has them."""
        if self.has_file(at, which) and not which.endswith(".csv"):
            self.l("B81", at, f"{which} is no table: `ids=` and `list=` take a `.csv`, and `rows=` shows the lines of any file")
            return False
        return which in self.files

    def records(self, sec: dict, name: str, n: int, attrs: dict[str, str]) -> dict | None:
        """Records of a file of the course as paragraphs that wrap, for a text that is longer than a line of code (R176).
        They are found by the column `id`; `with` names a second file, for the fields that the first has not got. A file with
        a column `version` gives the versions that are asked for, whichever of the two it is, and each of its values names its own."""
        l, at, which, second, before = self.l, f"{name}:{n}", attrs.get("name", ""), attrs.get("with", ""), len(self.l.errors)
        ids, versions, fields = (attrs[k].split(",") if k in attrs else [] for k in ("ids", "version", "fields"))
        for key, xs in (("ids", ids), ("version", versions), ("fields", fields)):
            if "" in xs or len({*xs}) != len(xs) or not xs and key != "version":
                l("R176", at, f"`{key}=` names one or more values, a comma between them and each once, not {attrs.get(key, '')!r}")
        if len(ids) * max(1, len(versions)) > RECORDS_MOST:
            l("R176", at, f"{len(ids) * max(1, len(versions))} records, at most {RECORDS_MOST}")

        def table(which: str) -> tuple[list[str], list[dict[str, str]]]:
            if not self.has_table(at, which):
                return [], []
            try:
                head, rows = csv_records(self.files[which], ",")
            except ValueError as e:
                l("B81", at, f"{which}: {e}")
                return [], []
            if "id" not in head:
                l("R176", at, f"{which} has no column `id`, only {', '.join(head)}")
            return head, [dict(zip(head, r)) for _, r in rows]

        found: dict[tuple[str, ...], dict[str, str]] = {}

        def one(rows: list[dict[str, str]], file: str, i: str, v: str) -> dict[str, str]:
            want = {"id": i, **({"version": v} if v and rows and "version" in rows[0] else {})}
            if (file, *want.values()) in found:
                return found[file, *want.values()]
            hits = [r for r in rows if all(r[k] == v for k, v in want.items())]
            found[file, *want.values()] = hits[0] if hits else {}
            if len(hits) != 1:
                more = "" if "version" in want or not hits else ": say which with `version=`" if "version" in hits[0] else ", and no `version` to tell them apart"
                l("R176", at, f"{file} has {len(hits) or 'no'} records with {', '.join(f'{k} {v}' for k, v in want.items())}{more}")
            return hits[0] if hits else {}

        head, rows = table(which)
        more, others = table(second) if "with" in attrs else ([], [])
        if versions and head and "version" not in head + more:
            l("R176", at, f"{which}{f' and {second} have' if more else ' has'} no column `version`")
        for f in fields if head and (more or "with" not in attrs) else ():
            if f in head and f in more:
                l("R176", at, f"`{f}` stands in {which} and in {second}: nobody could tell which one is shown")
            elif f not in head and f not in more:
                l("R176", at, f"no field `{f}` in {which}{f' and {second}' if second else ''}")
        if more and not {*fields} & {*more}:
            l("R176", at, f"no field comes from {second}: leave `with=` out")
        if len(l.errors) > before:
            return None
        out, texts = [], []
        for i in ids:
            for k, v in enumerate(versions or [""]):
                row, extra = one(rows, which, i, v), one(others, second, i, v) if more else {}
                if "version" in row and "version" in extra and row["version"] != extra["version"]:
                    l("R176", at, f"{which} has version {row['version']} of {i}, and {second} has version {extra['version']}: they do not belong together")
                for f in fields if row and (extra or not more) else ():
                    own = f in row
                    value, version = (row if own else extra)[f], (row if own else extra).get("version", "")
                    if k and not version:           # what has no version belongs to all of them
                        continue
                    if not value.isprintable() or value != " ".join(value.split()):
                        l("R176", at, f"`{f}` of {i} holds a space, a tab or a line end that a paragraph would not show: {value!r}")
                    label = f"{i}, version {version}, {f}:" if version else f"{i}, {f}:"
                    out.append(f'<p><small class="{HTML_CLASS["dim"]}">{_esc_html(label)}</small> {_esc_html(value or "(empty)")}</p>')
                    self.info[sec["id"]]["words"] += len(f"{label} {value or '(empty)'}".split())
                    texts.append({"section": sec["id"], "file": name, "line": n, "text": value, "name": which if own else second})
        if len(l.errors) > before:
            return None
        self.texts += texts
        return {"t": "html", "h": "".join(out)}

    def listing(self, sec: dict, name: str, n: int, attrs: dict[str, str]) -> dict | None:
        """One field of all records of a file as a numbered list that wraps (R177). The number is that of the column `no`."""
        l, at, which, field, before = self.l, f"{name}:{n}", attrs.get("name", ""), attrs["list"], len(self.l.errors)
        if not self.has_table(at, which):
            return None
        try:
            head, rows = csv_records(self.files[which], ",")
        except ValueError as e:
            l("B81", at, f"{which}: {e}")
            return None
        if field not in head:
            l("R177", at, f"no field `{field}` in {which}")
        elif "no" not in head or [r[head.index("no")] for _, r in rows] != [str(k) for k in range(1, len(rows) + 1)]:
            l("R177", at, f"{which} needs a column `no` that counts 1, 2, 3 and so on: the list shows these numbers")
        else:
            values = [r[head.index(field)] for _, r in rows]
            for k, v in enumerate(values, 1):
                if not v or not v.isprintable() or v != " ".join(v.split()):
                    l("R177", at, f"`{field}` of {k} is empty, or holds a space, a tab or a line end that a list would not show: {v!r}")
        if len(l.errors) > before:
            return None
        self.info[sec["id"]]["words"] += sum(len(v.split()) for v in values)
        self.texts += [{"section": sec["id"], "file": name, "line": n, "text": v, "name": which} for v in values]
        return {"t": "html", "h": f"<ol>{''.join(f'<li>{_esc_html(v)}</li>' for v in values)}</ol>"}

    def file(self, sec: dict, name: str, n: int, attrs: dict[str, str], marks: bool) -> dict | None:
        """Lines of a file of the course, as the cells find it. The `name` of the block is its whole caption."""
        l, at, which = self.l, f"{name}:{n}", attrs.get("name", "")
        if not self.has_file(at, which):
            return None
        lines = self.files[which].removesuffix("\n").split("\n")
        m = re.fullmatch(r"([1-9]\d*)-([1-9]\d*)", attrs.get("rows", f"1-{len(lines)}"))
        first, last = map(int, m.groups()) if m else (0, 0)
        if not 1 <= first <= last <= len(lines):
            l("R70", at, f"`rows=` names the first and the last line, like 1-6; {which} has {len(lines)}")
            return None
        rows = lines[first - 1:last]
        hidden = [c for c in FILE_MARKS if any(c in FILE_HIDDEN_RE.findall(x) for x in rows)]
        plain = [re.sub("[\ufeff\r]", "", x) for x in rows]
        if marks:
            drawn = [FILE_HIDDEN_RE.sub(lambda m: FILE_MARKS[m[0]][0], x) for x in rows]
            html = [FILE_HIDDEN_RE.sub(lambda m: f'<span class="{HTML_CLASS["dim"]}">{FILE_MARKS[m[0]][0]}</span>', _esc_html(x)) for x in rows]
        else:
            drawn, html = plain, [_esc_html(x) for x in plain]
        if marks and not hidden:
            l("R70", at, f"`marks` has nothing to draw in these lines of {which}")
        elif hidden and not marks:
            l.note("B81", at, f"these lines of {which} hold what nobody sees ({', '.join(FILE_MARKS[c][1] for c in hidden)}); `marks` draws it")
        self.code_width(at, drawn, self.langs[0])
        self.texts.append({"section": sec["id"], "file": name, "line": n, "text": "\n".join(plain), "name": which})
        part = "" if len(rows) == len(lines) else f", line {first} of {len(lines)}" if first == last else f", lines {first} to {last} of {len(lines)}"
        legend = f" ({', '.join(' '.join(FILE_MARKS[c]) for c in hidden)})" if marks and hidden else ""
        return {"t": "text", "h": "\n".join(html), "name": which + part + legend}

    def uses(self, at: str, state: dict, ids: list[str], lang: str) -> None:
        for u in ids:
            block = state["ids"].get(u) or {}
            if block.get("kind") != "item":
                self.l("B41", at, f"`uses={u}`: no earlier `item` block of this section has that id")
            elif block.get("lang", lang) != lang:
                self.l("B41", at, f"`uses={u}`: that block is {block['lang']}, and this is {lang}: they cannot run together")

    def widget(self, sec: dict, name: str, n: int, kind: str, wid: str, follows: str | None,
               body: list[tuple[int, str]], uses: list[str]) -> dict | None:
        l, sid, at, before = self.l, sec["id"], f"{name}:{n}", len(self.l.errors)
        keys = RUN_CELL_KEYS if kind == "cell" and set(self.langs) <= set(BOOK_RUN_TRACKS) else WIDGET_KEYS[kind]
        f = read_fields(l, f"{at} {kind} {wid}", body, keys_in(self.track, keys))
        if kind == "cell" and self.track in COURSES and "lang" not in f:
            l.note("R70", at, f"the cell {wid} has no `lang:`, so it is {self.langs[0]}")
        # A scene speaks the language of the block that it follows. In a course `lang:` names that of the others, so that a
        # book which begins with Python can have a `table` too (R106).
        if kind == "scene" and follows is not None and "lang" in f:
            l("R70", at, "a scene that `follows` a block speaks its language: leave out `lang:`")
        lang = take_lang(l, at, self.track, f)
        if kind == "scene":
            lang = (self.info[sid]["ids"].get(follows) or {}).get("lang", lang)
        self.uses(at, self.info[sid], uses, lang)
        if follows is not None and (kind != "scene" or not self.info[sid]["ids"].get(follows)):
            l("R105", at, f"`follows={follows}`: only a scene follows, and only an earlier code block of its section")
        if len(l.errors) > before:
            return None
        one = lambda key: f[key][0].value if key in f else ""
        title = one("title") or (WIDGET_TITLES_SQL if lang == "sql" else {}).get(kind) or WIDGET_TITLES.get(kind, "")
        self.says(sid, at, one("title"))
        row = {"section": sid, "id": wid, "file": name, "line": n, "kind": kind, **self.tag(lang), "title": title, "follows": follows,
               "uses": uses}
        if kind in ("predict", "spot"):
            d = self.question(sid, at, f"{sid}/{wid}", kind, one("prompt"), f, lang)
            text = self.question_text(d) if d else ""
        else:
            d, text = {"anatomy": self.anatomy, "scene": self.scene, "cell": self.cell}[kind](sid, at, f, row, lang)
        if d is None:
            return None
        self.widgets.append({**row, "d": d})
        return {"t": "w", "kind": kind, "id": wid, **self.tag(lang), "title": title, **({"follows": follows} if follows else {}),
                "d": d, "text": f"{title}\n{text}"}

    def anatomy(self, sid: str, at: str, f: dict, row: dict, lang: str) -> tuple[dict | None, str]:
        """R90: the pieces cover the code in order, blanks aside. `given` and `because` are for the gate (B53)."""
        code, pieces, pos = f["code"][0].lines(), [], 0
        whole = "\n".join(code)
        self.code_width(at, code, lang)
        self.results(at, code, lang)
        row["given"] = "\n".join(f["given"][0].lines()) if "given" in f else ""
        row["because"] = f["because"][0].value if "because" in f else ""
        if row["because"] not in ("", "fragment"):
            self.l("R90", at, "`because` of an anatomy knows only `fragment`: code that cannot compile on its own")
        for p in f["piece"]:
            where, bits = f"line {p.line}, {at}", split_bar(p.value)
            if len(bits) not in (3, 4) or not all(bits):
                self.l("R70", where, "a piece is `text | name | meaning`, and maybe `| term-id`")
                return None, ""
            if len(bits) == 4 and bits[3] not in self.links.terms:
                self.l("R65", where, f"no glossary entry {bits[3]!r}")
            found = whole.find(bits[0], pos)
            between = whole[pos:found] if found >= 0 else whole[pos:]
            if found < 0 or between.strip():
                self.l("R90", where, f"the piece {bits[0]!r} does not come next: the code goes on with {between.strip()!r}")
                return None, ""
            pos = found + len(bits[0])
            pieces.append(bits)
            self.says(sid, where, bits[1], bits[2])
        if whole[pos:].strip() or not 2 <= len(pieces) <= 12:
            self.l("R90", at, f"{len(pieces)} pieces (2 to 12), and {whole[pos:].strip()!r} of the code is left over")
            return None, ""
        return {"code": code, "pieces": pieces}, whole + "\n" + "\n".join(f"{p[0]}  {p[1]}. {p[2]}" for p in pieces)

    def scene(self, sid: str, at: str, f: dict, row: dict, lang: str) -> tuple[dict | None, str]:
        """R100: each step lists the whole picture."""
        steps, text = [], []
        block = self.info[sid]["ids"].get(row["follows"])
        for k, s in enumerate(f["step"], 1):
            where = f"line {s.line}, {at}"
            step: dict = {"say": s.value, "parts": []}
            self.says(sid, where, s.value)
            if len(s.value.split()) > 30:
                self.l("R100", where, f"a caption of {len(s.value.split())} words, at most 30")
            for n, t in s.body:
                m = re.fullmatch(r"line: (\d+)", t)
                if m:
                    step["line"] = int(m.group(1))
                    if not block or not 1 <= step["line"] <= len(block["code"].split("\n")):
                        self.l("R105", f"line {n}, {at}", "`line:` is a line of the block that the scene follows")
                elif t.strip():
                    try:
                        if t.startswith("  ") and step["parts"] and step["parts"][-1]["k"] == "table":
                            table_line(step["parts"][-1], t.strip())
                        else:
                            step["parts"].append(scene_part(lang, t.strip()))
                    except ValueError as e:
                        self.l("R100", f"line {n}, {at}", str(e))
                        return None, ""
            problem = scene_targets(step["parts"]) or next(filter(None, (
                table_whole(p, steps[-1]["parts"] if steps else []) for p in step["parts"] if p["k"] == "table")), None)
            if problem or not 1 <= len(step["parts"]) <= 8:
                self.l("R100", where, problem or f"{len(step['parts'])} parts, must be 1 to 8")
                return None, ""
            before = {(p["k"], p["name"]) for p in steps[-1]["parts"] if "name" in p} if steps else set()
            for p in step["parts"]:
                if "gone" in p.get("marks", ()) and (p["k"], p["name"]) not in before:
                    self.l("R100", where, f"`{p['k']} {p['name']}` goes here, but the step before does not show it")
            steps.append(step)
            text += [f"{k}. {s.value}"] + ["   " + t.rstrip() for _, t in s.body if t.strip()]
        if not 2 <= len(steps) <= 8:
            self.l("R100", at, f"{len(steps)} steps, must be 2 to 8")
            return None, ""
        return {"steps": steps}, "\n".join(text)

    def cell(self, sid: str, at: str, f: dict, row: dict, lang: str) -> tuple[dict | None, str]:
        """The three forms of READER.md 5.2."""
        l, runs, whole = self.l, lang in BOOK_RUN_TRACKS, "fn main()" if lang == "rust" else "fn void _q()"
        form = "step" if runs and "check" in f else "run" if runs else "task" if {"key", "task"} & set(f) else "vary"
        required, optional = CELL_FORMS[form]
        odd, missing = [k for k in f if k not in required + optional], [k for k in required if k not in f]
        if odd or missing:
            l("R70", at, f"a `{form}` cell has the keys {', '.join(required)} and maybe {', '.join(optional)}; "
                         f"unknown here: {', '.join(odd) or 'none'}, missing: {', '.join(missing) or 'none'}")
            return None, ""
        one = lambda key: f[key][0].value if key in f else ""
        block = lambda key: f[key][0].lines() if key in f else []
        hints = [h.value for h in f.get("hint", [])]
        self.lanes(at, [x.value for x in f.get("accept", [])], lang)
        for k in ("code", "given", "start", "key"):
            self.code_width(at, block(k), lang)
            if not runs:
                self.results(at, block(k), lang, "\n".join(block("output")) if form == "task" else "")
        self.says(sid, at, one("task"), one("miss"), one("says"), *hints)
        if len(hints) > 3:
            l("R70", at, "at most 3 hints")
        coach, slips = ([(x, split_arrow(l, at, x)) for x in f.get(key, [])] for key in ("coach", "syntax"))
        if slips and self.track not in COURSES:
            l("R81", at, "`syntax` is for a course: in the other books a `coach` answers code that cannot be read too")
        for c, pair in coach + slips:
            problem = pair and coach_regex_problem(pair[0])
            if problem:
                l("R81", f"line {c.line}, {at}", f"`{c.key}` {pair[0]!r} {problem}")
            self.says(sid, at, pair[1] if pair else "", reply=True, count=False)
        # A reader sees one of them at a time, and only after that slip: the longest counts (B3).
        needs = self.needs(sid, at, f, lang) if runs else []
        self.info[sid]["widget_words"] += max((len(x.split()) for x in [*(pair[1] for _, pair in coach + slips if pair), *(x for _, x in needs)]), default=0)
        if form == "step":
            return self.step(sid, at, f, row, lang, needs), "\n".join([one("task"), *block("code")])
        if form == "run":
            # For the gate alone: programs that do the task, and programs that do not (B48).
            row.update(key="\n".join(block("key")), **{k: ["\n".join(x.lines()) for x in f[k]] for k in ("accept", "reject") if k in f})
            if ("expect" in f) != ("key" in f) or "expect" in f and "task" not in f or "expect" not in f and set(f) & {"coach", "syntax", "miss", "accept", "reject", "needs"}:
                l("R81", at, "a cell with `expect` has a `task`, and a `key`: one program that prints it, for the gate only. "
                             "`coach`, `miss`, `accept`, `reject`, `needs` and `syntax` belong to such a cell")
            if self.track in COURSES and "expect" in f and not (one("miss") and coach):
                l("R81", at, "in a course a cell with a task needs `miss` and at least one `coach`")
            d = {"form": form, "task": one("task"), "code": block("code"), "expect": block("expect"), "hints": hints}
            if lang == "sql" and "expect" in f:
                d["ordered"] = sql_ordered(row["key"])
            if coach or slips:
                d["coach"] = [list(p) for _, p in coach if p] + [[*p, 1] for _, p in slips if p]
            if needs:
                d["needs"] = [LOOSE_CODE[lang], needs]
            if "miss" in f:
                d["miss"] = one("miss")
            return d, "\n".join([one("task"), *block("code")]).strip()
        if form == "vary":
            return self.vary(at, block("code"), block("output"), row, lang)
        kind, _, sig = (one("ctx") or whole).partition(" ")
        if kind not in ("fn", "item") or bool(sig) != (kind == "fn"):
            l("R70", at, "`ctx` is `item`, or `fn` and the head of the function around the box")
        if "output" in f and one("ctx") not in ("", whole):
            l("B48", at, f"a cell with `output` runs as `{whole}`")
        row["reject"] = [list(p) for p in (split_arrow(l, at, x) for x in f.get("reject", [])) if p]
        d = {"form": form, "task": one("task"), "hints": hints, "ctx": {"kind": kind, **({"sig": sig} if sig else {})},
             "given": block("given"), "start": "\n".join(block("start")), "key": "\n".join(block("key")),
             "accept": [a.value for a in f.get("accept", [])], "coach": [list(p) for _, p in coach if p],
             "miss": one("miss"), "says": one("says")}
        if d["given"]:
            d["h"] = colour_code(d["given"], lang)
        if "output" in f:
            d["out"] = "\n".join(block("output"))
        if "needs" in f:      # a word that the engine lets go, such as constexpr in front of a function
            d["needs"] = [n.value for n in f["needs"]]
        if one("free"):       # helper names of `key` and `accept` that may be any other name
            d["free"] = one("free").split()
            code = " ".join([d["key"], *d["accept"]])
            for name in d["free"]:
                if not re.fullmatch(r"[A-Za-z_]\w*", name) or not re.search(rf"\b{name}\b", code):
                    l("R81", at, f"`free` {name!r} is no name in `key` or `accept`")
        if "closure" in f:    # the types between the bars of each closure of the key, `f64 | &f64`
            d["closures"] = [split_bar(x.value) for x in f["closure"]]
            if lang != "rust":
                l("R70", at, "`closure` is for Rust")
        if sid.partition(".")[0] in ("beg", "intro") and not (d["miss"] and d["coach"]):
            l("R81", at, "in the first two chapters a cell needs `miss` and at least one `coach`")
        return d, "\n".join([d["task"], *d["given"], "One way to write it: " + d["key"]])

    def needs(self, sid: str, at: str, f: dict, lang: str) -> list[list[str]]:
        """[code that must be there, what to say without it] for each `needs` of a cell that runs (R175)."""
        out = []
        for n in f.get("needs", []):
            here, piece = f"line {n.line}, {at}", loose_code("\n".join(t for _, t in n.body), lang)
            self.says(sid, here, n.value, reply=True, count=False)
            if not piece.strip():
                self.l("R175", here, "`needs` is what to say, with the code below it that must be there")
            for x in [*f.get("key", []), *f.get("accept", [])]:
                if piece not in loose_code("\n".join(x.lines()), lang) + "; ":
                    self.l("R175", here, f"the `{x.key}` in line {x.line} has not got this code, and it is a right answer: ask for less")
            out.append([piece, n.value])
        return out

    def step(self, sid: str, at: str, f: dict, row: dict, lang: str, needs: list[list[str]]) -> dict:
        """A step of a guided project (docs/data/ENGINEERING.md 11): named checks of what the program of the reader gave,
        the mistakes that the page knows by what they give, and the hints, which open one at a time."""
        l, one, lines = self.l, lambda key, g=f: g[key][0].value if key in g else "", lambda key, g=f: g[key][0].lines() if key in g else []
        expect, answer, known = lines("expect"), "\n".join(lines("key")), []
        # For the gate alone, as in every `run` cell. `known`: each mistake, with a program that makes it.
        row.update(key=answer, known=known, **{k: ["\n".join(x.lines()) for x in f[k]] for k in ("accept", "reject") if k in f})
        order = list(self.links.sections.get(self.track, {}))

        def ladder(where: str, g: dict) -> dict:
            """The rungs that stand in `g`, as blocks of the page. `see` and `example` belong to an earlier section."""
            out, own = {k: one(k, g) for k in LADDER if k in g}, {}
            text = lambda t: {"t": "html", "h": f"<p>{self.closed(at, t)}</p>"}
            read = lambda to: text(f"Read <<sec:{self.track}:{to}>>.") if to in order else text("Read on.")
            self.says(sid, where, out.get("ask"), out.get("idea"), count=g is f)      # a reader sees the hints of one check
            if "ask" in out and not out["ask"].endswith("?"):
                l("R174", where, "`ask` is a question, with its `?`")
            home, _, wanted = out.get("example", "").partition("/")
            for key, to in (("see", out.get("see", "")), ("example", home)):
                if key in out and (to not in order or order.index(to) > order.index(sid) or key == "see" and to == sid):
                    l("R174", where, f"`{key}`: {to!r} is no {'earlier ' if key == 'see' else ''}section of this book"
                                     f"{'' if key == 'see' else ' up to here, as in `clean.dates/iso-day`'}")
                elif key == "example" and key in out and to not in self.info:      # `see` is a link, and those are looked at later
                    l.soft("B62", where, f"`example` leads to {to}, which is not written")
                elif key == "example" and key in out:
                    b = self.info[to]["ids"].get(wanted) or {}
                    if b.get("kind") not in ("body", "program") or b.get("output") is None:
                        l("R174", where, f"`example`: {to} has no `body` or `program` block {wanted!r} with an `output`")
                    elif b["code"].strip() == answer.strip():
                        l("R174", where, "`example` is the answer of the step: take a similar one")
                    elif (named := re.search(r"`(\w+)`", out.get("idea", ""))) and not re.search(rf"\b{named[1]}\b", b["code"], re.I):
                        l("R174", where, f"`example`: the idea names `{named[1]}`, and {out['example']} does not show it")
                    else:
                        shown = next(x for x in self.sections[to]["blocks"] if x.get("id") == wanted)
                        own["example"] = ["a similar example", [shown, *([read(to)] if to != sid else [])]]
            if "ask" in out:
                own["ask"] = ["a question", [text(out["ask"])]]
            for key in {"idea", "see"} & set(out):
                own[key] = text(out["idea"]) if key == "idea" else read(out["see"])
            return own

        def rungs_of(g: dict) -> list[int]:
            """The hints of a check in their order, as places in `rungs`. The answer of the step is the last."""
            idea = ["the idea", [g[k] for k in ("idea", "see") if k in g]]
            own = [*filter(None, (g.get("ask"), idea, g.get("example"))), ["the answer of this step", [
                {"t": "code", "id": "answer", "kind": "body", **self.tag(lang), "h": "\n".join(colour_code(lines("key"), lang))}]]]
            rungs.extend(r for r in own if r not in rungs)
            return [rungs.index(r) for r in own]

        def mistakes(where: str, g: dict, name: str, right: str | None) -> list[list]:
            """[[what the output shows or lacks], what to say] for each `known`. `right`: what a program that is right gives."""
            out = []
            for m in g.get("known", []):
                here = f"line {m.line}, {at}"
                k = read_fields(l, f"{at} known", m.body, KNOWN_KEYS)
                when = [[yes, line_pattern(x.value)] for yes, key in ((1, "shows"), (0, "lacks")) for x in k.get(key, [])]
                self.says(sid, here, m.value, reply=True, count=False)
                if not when or not name and "lacks" in k:
                    l("R173", here, "a `known` has a line that its output `shows`" + (" or `lacks`" if name else ": the message of the error, with `*` around it"))
                elif right is not None and fits_mistake(when, right):
                    l("R173", here, "the right answer looks like this mistake too: say what only the mistake `shows` or `lacks`")
                out.append([when, m.value])
                known.append({"check": name, "text": m.value, "code": "\n".join(lines("from", k))})
            return out

        common, rungs, checks, names = ladder(at, f), [], [], []
        for c in f["check"]:
            where, g = f"line {c.line}, {at}", read_fields(l, f"{at} check", c.body, STEP_CHECK_KEYS)
            self.says(sid, where, c.value)
            names.append(c.value)
            kinds, look = [k for k in ("row", "rows", "gives") if k in g], "run" in g
            if len(kinds) != 1 or kinds == ["gives"] and not look or "rows" in g and not re.fullmatch(r"\d+", one("rows", g)):
                l("R171", where, "a check has one of `row` (a line that must be there), `rows` (how many lines) and, behind a `run`, `gives` (all of its lines)")
                continue
            want = [x.value for x in g["row"]] if "row" in g else lines("gives", g)
            new: dict = {"name": c.value, "want": want}
            if "rows" in g:
                new["rows"] = int(one("rows", g))
            if "row" in g:
                new["part"] = 1
            if look:
                new["run"] = STEP_MARK[lang] + "\n".join(lines("run", g))
                if len(want) > 1 and lang == "sql" and not sql_ordered(new["run"]):
                    l("R171", where, "`gives` has several rows, so its `run` needs an ORDER BY")
            elif not expect:
                l("R171", where, "without `expect` a check needs a `run`: there is no output to look at")
            elif [x for x in want if x not in expect] or new.get("rows", len(expect)) != len(expect):
                l("R171", where, f"`expect` does not pass this check: it has {len(expect)} lines" + (f", and not {want[0]!r}" if want else ""))
            right = "\n".join(expect) if not look else "\n".join(want) if "gives" in g else None
            if "known" in g:
                new["known"] = mistakes(where, g, c.value, right)
            checks.append({**new, "help": rungs_of({**common, **ladder(where, g)})})
        if expect:
            checks.append({"name": WHOLE_CHECK, "want": expect, "last": 1, "help": rungs_of(common)})
        if needs:
            checks.append({"name": NEEDS_CHECK, "want": [], "last": 1, "needs": 1, "help": rungs_of(common)})
        if not 2 <= len(names) <= 6 or len({*names, WHOLE_CHECK, NEEDS_CHECK}) <= len(names) + 1:
            l("R171", at, f"a step has 2 to 6 checks, each with a name of its own: {len(names)} here")
        d = {"form": "run", "task": one("task"), "code": lines("code"), "expect": expect, "hints": [], "checks": checks, "rungs": rungs,
             "known": mistakes(at, f, "", None)}
        if not known:
            l("R173", at, "a step knows at least one mistake: `known`, with what its output `shows` and the program it comes `from`")
        if lang == "sql" and expect:
            d["ordered"] = sql_ordered(answer)
        if needs:
            d["needs"] = [LOOSE_CODE[lang], needs]
        return d

    def number_steps(self) -> None:
        """Each step of a project says which one it is: a project is the steps of one chapter (R172)."""
        steps: dict[str, list[tuple[str, dict]]] = {}
        for sec in self.sections.values():
            for b in sec["blocks"]:
                if b.get("kind") == "cell" and "checks" in b["d"]:
                    steps.setdefault(sec["id"].partition(".")[0], []).append((self.info[sec["id"]]["at"], b["d"]))
        for stem, own in steps.items():
            for k, (_, d) in enumerate(own, 1):
                d["step"] = [k, len(own)]
            if not PROJECT_STEPS[0] <= len(own) <= PROJECT_STEPS[1]:
                self.l.soft("R172", own[0][0], f"the project {stem} has {len(own)} steps, must be {PROJECT_STEPS[0]} to {PROJECT_STEPS[1]}")

    def vary(self, at: str, code: list[str], output: list[str], row: dict, lang: str) -> tuple[dict | None, str]:
        """R82, R83. `runs` are the programs the gate runs: each slot at its ends, one above
        the lowest (so odd and even values both occur), in the middle and as shown."""
        text, out = "\n".join(code), "\n".join(output)
        found = SLOT_RE.findall(text)
        slots = {m[0]: tuple(map(int, m[1:])) for m in found}
        formulas = re.findall(r"\{\{(.*?)\}\}", out)
        if (not slots or len(found) != len(slots) or "{{" in SLOT_RE.sub("", text) or not formulas
                or not all(lo <= shown <= hi for lo, hi, shown in slots.values())):
            self.l("R82", at, "a `vary` cell has slots `{{name:int 0..999=12}}` in `code`, each name once and its value "
                              "in range, and `{{name}}` or a sum of slots in `output`")
            return None, ""
        if lang == "rust":
            self.l("R82", at, "a `vary` cell needs a track whose engine can cut code into tokens: C++, CUDA or HIP")
            return None, ""
        # The page finds a slot as a number of its own, so not in a text, a comment, a name or a `#` line.
        alone = re.sub(SLOT_RE, "\0", text)
        words = [m.group(0) for m in CPP_WORDS_RE.finditer(alone)] + [x for x in alone.split("\n") if x.lstrip()[:1] == "#"]
        if any("\0" in w for w in words) or re.search(r"[\w.'\"]\0|\0[\w.'\"]", alone):
            self.l("R82", at, "a slot is a whole number of its own, outside texts, comments, names and `#` lines")
            return None, ""
        ends = [dict(zip(slots, v)) for v in itertools.product(*((lo, hi) for lo, hi, _ in slots.values()))]
        sums = [vary_value(x, v) for x in formulas for v in ends]
        if None in sums or any(abs(s) >= 2 ** 31 for s in sums):
            self.l("R83", at, "`output` holds only + - * sums of the slots, and they stay inside an int")
            return None, ""
        shown = {k: v[2] for k, v in slots.items()}
        tries = [shown] + [{**shown, k: x} for k, (lo, hi, _) in slots.items()
                           for x in (lo, min(lo + 1, hi), (lo + hi) // 2, hi)]
        show = lambda t, v: re.sub(r"\{\{(.*?)\}\}", lambda m: str(vary_value(m.group(1).partition(":")[0], v)), t)
        row["runs"] = [{"code": show(text, v), "output": show(out, v)} for k, v in enumerate(tries) if v not in tries[:k]]
        return ({"form": "vary", "code": code, "output": output, "slots": {k: list(v) for k, v in slots.items()}},
                f"{row['runs'][0]['code']}\nThis prints:\n{row['runs'][0]['output']}")

    def question(self, sid: str, at: str, qid: str, kind: str, prompt: str, f: dict, lang: str,
                 choices: list[tuple[bool, str, str]] | None = None) -> dict | None:
        """`predict`, `spot`, `choose` and `fill` as items of GuidedEngine (R95, R110, ENGINEERING.md 4.1)."""
        l, before = self.l, len(self.l.errors)
        one = lambda key: f[key][0].value if key in f else ""
        code = f["code"][0].lines() if "code" in f else []
        given = f["given"][0].lines() if "given" in f else []
        self.code_width(at, code + given, lang, kind == "spot")
        self.code_width(at, [one("fixed")], lang)
        self.results(at, code + given + [one("fixed")], lang)
        self.says(sid, at, prompt)
        item: dict = {"id": qid, "fmt": {"spot": "spot_mistake", "fill": "fill_gap"}.get(kind, kind), "prompt": prompt}
        if code:
            item["code"] = code
        why = one("why")
        for o in f.get("option", []):
            below = read_fields(l, f"{at} option", o.body, {"why": "1!"})
            text = o.value.removesuffix(" (x)")
            choices = (choices or []) + [(text != o.value, _option_lines(text), below["why"][0].value if "why" in below else "")]
        if choices is not None:
            right = [w for ok, _, w in choices if ok]
            if len(right) != 1 or any(k in f for k in ("answer", "accept", "also", "wrong", "miss", "why")):
                l("R95", at, f"{len(right)} choices are marked (x), must be one; and choices have no `answer`, "
                             "`accept`, `also`, `wrong` or `miss`, and a `why` each")
                return None
            why = right[0]
            item.update(fixed=True, options=[{"text": t, "ok": True} if ok else {"text": t, "why": w}
                                             for ok, t, w in choices])
            self.says(sid, at, *(t for _, t, _ in choices if _is_prose(t)), *(w for ok, _, w in choices if not ok))
            _lint_options(l, at, item, False)
        elif kind == "predict":
            wrong, also = ([w for w in (split_arrow(l, at, x) for x in f.get(key, [])) if w] for key in ("wrong", "also"))
            item.update(expect=one("answer"), accept=[a.value for a in f.get("accept", [])],
                        wrong=[{"input": a, "say": b} for a, b in wrong], miss=one("miss"))
            self.says(sid, at, one("miss"))
            self.says(sid, at, *(b for _, b in wrong + also), reply=True)
            if also:
                item["also"] = [list(a) for a in also]
                known = [x.lower() for x in (item["expect"], *item["accept"], *(a for a, _ in wrong), *(a for a, _ in also))]
                if any(known.count(a.lower()) > 1 for a, _ in also):
                    l("R95", at, "an `also` is an answer that no other line of the question names")
            if not item["expect"]:
                l("R95", at, "a predict has choices or an `answer`")
        elif kind == "spot":
            n = int(one("answer")) if one("answer").isdigit() else 0
            whys = {w.arg: w.value for w in f["why"]}
            why = whys.pop(0, "")
            if not 1 <= n <= len(code) or len(code) < 2 or set(whys) - set(range(1, len(code) + 1)) or n in whys:
                l("R95", at, "`answer` is the number of one of 2 or more lines, and `why N` belongs to another line")
                return None
            because = one("because")
            if because not in ("", *SPOT_BECAUSE) or because and not one("fixed") or because == "endless" and lang not in BOOK_RUN_TRACKS:
                l("B47", at, f"`because` is one of {', '.join(SPOT_BECAUSE)}, and needs the `fixed` line; `endless` is for "
                             "Python, SQL and JavaScript, `danger` for the others")
            if because == "wrong result" and lang != "cpp" and "output" not in f:
                l("B47", at, "`because: wrong result` needs an `output`: what the code shows once the line is `fixed`")
            item.update(target="line", answer=n, fix=one("fixed"),
                        whys=[None if k == n else whys.get(k, WHY_OTHER_LINE) for k in range(1, len(code) + 1)])
            self.says(sid, at, *whys.values())
        elif kind == "fill":
            blanks = item["blanks"] = []
            places = [(key, x.arg or 1) for key in ("wrong", "miss") for x in f.get(key, [])]
            if any(k > len(f["blank"]) for _, k in places) or any(places.count(("miss", k)) > 1 for _, k in places):
                l("R110", at, f"`wrong N` and `miss N` name one of the {len(f['blank'])} blanks, and a blank has one `miss`")
            for k, b in enumerate(f["blank"], 1):
                bits = split_bar(b.value)
                mine = lambda key: [x for x in f.get(key, []) if (x.arg or 1) == k]
                wrong = [w for w in (split_arrow(l, at, x) for x in mine("wrong")) if w]
                blanks.append({"accept": bits[0].split(" or "), "label": bits[-1], "miss": "".join(
                    x.value for x in mine("miss")), "wrong": [{"input": a, "say": b} for a, b in wrong]})
                if len(bits) != 2 or not all(bits):
                    l("R70", at, "a blank is `text | its name`, with ` or ` between two texts that fit")
                self.says(sid, at, bits[-1], blanks[-1]["miss"])
                self.says(sid, at, *(b for _, b in wrong), reply=True)
            marks = sorted(BLANK_RE.findall("\n".join(code)))
            if marks != [str(k) for k in range(1, len(blanks) + 1)] or len(blanks) > 3:
                l("R110", at, f"`code` must hold [[1]] to [[n]] once each for {len(blanks)} blanks (1 to 3)")
                return None
            for line in beg_targets(item):
                if beg_target_problem(lang, line):
                    l("R110", at, f"E66: {line!r} holds {beg_target_problem(lang, line)}")
        if "asks" in f and (lang != "sql" or one("asks") not in ("rows", "columns")):
            l("B46", at, "`asks` is rows (how many come back) or columns (their names), of a question in SQL")
        item["why"] = why
        if not why:
            l("R95", at, "the right answer has no `why`")
        self.says(sid, at, why)
        if len(l.errors) > before:
            return None
        name, line = re.match(r"(.+?):(\d+)", at).groups()
        self.items.append({"section": sid, "file": name, "line": int(line), "kind": kind, **self.tag(lang), "given": "\n".join(given),
                           "because": one("because"), "item": item, **({"asks": one("asks")} if "asks" in f else {}),
                           **({"output": "\n".join(f["output"][0].lines())} if "output" in f else {})})
        shown = {**item, **({"h": colour_code(code, lang)} if code and kind != "fill" else {})}
        if lang == "sql" and kind == "predict" and choices is None:
            more = number_words(item["expect"], one("asks") == "rows")
            shown["accept"] = item["accept"] + [x for x in more if x not in item["accept"]]
        return {**shown, "given": colour_code(given, lang)} if given else shown

    @staticmethod
    def question_text(item: dict) -> str:
        code = [BLANK_RE.sub("____", x) for x in item.get("code", [])]
        if item["fmt"] == "spot_mistake":
            code = [f"{k}  {x}" for k, x in enumerate(code, 1)]
        return "\n".join([item["prompt"], *code, *(f"- {o['text']}" for o in item.get("options", []))])

    def checkpoint(self, sec: dict, name: str, n: int, body: list[tuple[int, str]]) -> dict | None:
        """R110: 2 or 3 questions, each `kind: prompt` with its lines below."""
        l, sid, before, d = self.l, sec["id"], len(self.l.errors), []
        groups: list[tuple[int, str, str, list]] = []
        for ln, t in body:
            m = re.fullmatch(r"([a-z]+): (.+)", t.rstrip())
            if m and m.group(1) in CHECK_KEYS:
                groups.append((ln, m.group(1), m.group(2), []))
            elif groups and (t.startswith("  ") or not t.strip()):
                groups[-1][3].append((ln, t[2:]))
            else:
                l("R70", f"{name}:{ln}", f"{t!r}: a checkpoint holds `choose:`, `predict:`, `fill:` and `spot:` with "
                                         "their lines indented by two spaces")
        if not 2 <= len(groups) <= 3:
            l("R110", f"{name}:{n}", f"{len(groups)} questions, must be 2 or 3")
        for k, (ln, kind, prompt, rows) in enumerate(groups, 1):
            at, choices, rest, errors = f"{name}:{ln}", [], [], len(l.errors)
            for r in rows:
                m = re.fullmatch(r"\(( |x)\) (.+)", r[1]) if kind in ("choose", "predict") else None
                if m:
                    bits = split_bar(m.group(2))
                    choices.append((m.group(1) == "x", _option_lines(bits[0]), bits[1] if len(bits) == 2 else ""))
                else:
                    rest.append(r)
            f = read_fields(l, f"{at} {kind}", rest, keys_in(self.track, CHECK_KEYS[kind]))
            lang = take_lang(l, f"{at} {kind}", self.track, f)
            if len(l.errors) == errors:
                q = self.question(sid, at, f"{sid}/check-{k}", kind, prompt, f, lang,
                                  choices if choices or kind == "choose" else None)
                d.append(q and {**q, **self.tag(lang)})
        if len(l.errors) > before:
            return None
        return {"t": "check", "d": d, "text": "\n\n".join(self.question_text(x) for x in d)}


def lint_book_sections(l: BookLint, p: BookParser, targets: dict[str, int]) -> None:
    """The rules of BOOK-CPP.md 2 and 8.1 that look at whole sections: B2, B3, B10, B14, B15, B45."""
    order = list(p.links.sections.get(p.track, {}))
    for sid, info in p.info.items():
        at, kinds = info["at"], [b["t"] for b in p.sections[sid]["blocks"]]
        if sid.endswith(".recap"):
            reminders = [t for t in info["bullets"] if RE_SEC_LINK.search(t)]
            if set(info["fences"]) - {"text"} or not 5 <= len(reminders) <= 8 or any(
                    not RE_SEC_LINK.search(t) and "<<qid:" not in t for t in info["bullets"]):
                l("B15", at, "a recap has 5 to 8 `- ` reminders with a link to a section, `- ` lines with questions to "
                             "try, and no fence but `text`")
        else:
            missing = [w for w, ok in (("a code block", "code" in kinds), ("a widget", "w" in kinds),
                                       ('a paragraph that starts "You can now"', info["can_now"]),
                                       ("one checkpoint, as its last block",
                                        kinds[-1:] == ["check"] and kinds.count("check") == 1)) if not ok]
            if missing:
                l("B14", at, f"{sid} lacks {', '.join(missing)}")
        info["average"] = sum(info["lengths"]) / max(1, len(info["lengths"]))
        limit, want = BOOK_SENTENCE_AVERAGE.get(sid.partition(".")[0], 18), targets.get(sid)
        if info["average"] > limit:
            l.soft("B10", at, f"{info['average']:.1f} words a sentence, at most {limit}")
        if info["widget_words"] > info["words"]:
            l.soft("B3", at, f"{info['widget_words']} words in widgets, more than the {info['words']} of the text")
        if want and abs(info["words"] - want) > want / 5:
            l.soft("B2", at, f"{info['words']} words, {want} planned (20% either way)")
    for stem in chapters_of(p.track):
        ids = [s for s in order if s.startswith(stem + ".")]
        want, got = sum(targets.get(s, 0) for s in ids), sum(p.info[s]["words"] for s in ids if s in p.info)
        if want and all(s in p.info for s in ids) and abs(got - want) > want / 10:
            l.soft("B2", stem, f"the chapter has {got} words, {want} planned (10% either way)")
    if p.welcome["words"]:
        info = p.welcome
        info["average"] = sum(info["lengths"]) / max(1, len(info["lengths"]))
        if info["average"] > BOOK_SENTENCE_AVERAGE["beg"]:
            l.soft("B10", "welcome", f"{info['average']:.1f} words a sentence, at most {BOOK_SENTENCE_AVERAGE['beg']}")
        if abs(info["words"] - BOOK_WELCOME_WORDS) > BOOK_WELCOME_WORDS / 5:
            l.soft("B2", "welcome", f"{info['words']} words, {BOOK_WELCOME_WORDS} planned (20% either way)")
    total = sum(i["words"] for i in [p.welcome, *p.info.values()])
    low, high = BOOK_WORDS[p.track]
    if p.info and set(order) == set(p.info) and not low <= total <= high:
        l.soft("B2", "book", f"{total} words, must be {low} to {high}")
    for b in p.blocks:
        for said in stated_results(b["code"], b["output"] or "", b.get("lang", p.track)):
            l("B45", f"{b['file']}:{b['line']}", f"a comment states the result {said!r}, which no `output` shows")


# ------------------------------------------------------------- glossary (BOOK-CPP.md 6, READER.md R125, E87)

def term_key(word: str) -> str:
    """How `glossary <word>` compares: no case, spaces, `-`, `_` or leading `std::` (B22)."""
    return re.sub(r"[\s_-]", "", re.sub(r"^std::(?=.)", "", word.strip().lower()))


def read_terms(path: Path, homes: dict[str, int], *, label: str, errors: list[str]) -> dict[str, dict[str, list[str]]]:
    """glossary/<track>/terms.json, the planned entries {section: {entry id: [folded concept ids]}}: they
    make `[[...]]` checkable before the entry is written, as book.json does for sections (BOOK-CPP.md 6.1)."""
    doc = read_strict_json(path, label=label, errors=errors) or {}
    seen: set[str] = set()
    for sid, terms in doc.items():
        if sid not in homes or not isinstance(terms, dict) or not all(
                re.fullmatch(r"[a-z0-9-]+", t) and t not in seen and isinstance(also, list) for t, also in terms.items()):
            errors.append(f"{label}: [B20] {sid}: an unknown section, or an entry id that is malformed or there twice")
            return {}
        seen |= set(terms)
    return doc


def read_glossary(track: str, folder: Path, homes: dict[str, int], planned: dict, l: BookLint, *,
                  has_book: bool, concepts: Iterable[str] = ()) -> tuple[list[dict], dict[str, str]]:
    """The entries of glossary/<track>/*.md and {id or folded concept: entry id}. `homes` gives the place
    in the course of every section, or of every beginner page and item for a track without a book. The entries of
    a tier that is older than its book keep the page or item as their `section` until the book is `final`: `was`."""
    entries: list[dict] = []
    home = {t: sid for sid, terms in planned.items() for t in terms}
    resolve = {t: t for t in home}
    keys: dict[str, str] = {}
    word_of = lambda alias: alias.partition("@")[0].strip()

    def claim(word: str, eid: str, at: str, say=l) -> None:
        if keys.setdefault(term_key(word), eid) != eid:
            say("B22", at, f"{word!r} leads to {keys[term_key(word)]!r} already")

    for sid, terms in planned.items():
        for t, also in terms.items():
            for a in [t, *map(word_of, also)]:
                resolve[a] = t
                claim(a, t, "terms.json")
    for f in sorted(folder.glob("*.md")) if folder.is_dir() else []:
        if f.stem not in chapters_of(track) or not has_book and f.stem != "beg":
            l("B61", f.name, "a glossary part is named after its chapter" if has_book else
              "a track without a book has beg.md only")
        groups: list[list[tuple[int, str]]] = []
        for n, t in enumerate(f.read_text(encoding="utf-8").replace("\r\n", "\n").split("\n"), 1):
            if t.startswith("id:"):
                groups.append([])
            if groups:
                groups[-1].append((n, t))
            elif t.strip():
                l("R125", f"{f.name}:{n}", f"{t!r} stands before the first `id:`")
        for group in groups:
            at, before = f"{f.name}:{group[0][0]}", len(l.errors)
            fields = read_fields(l, at, group, keys_in(track, GLOSSARY_KEYS))
            lang = take_lang(l, at, track, fields)
            if len(l.errors) > before:
                continue
            one = lambda key: fields[key][0].value if key in fields else ""
            eid, section, kind = one("id"), one("section"), one("kind") or "body"
            example, given = fields["example"][0].lines(), fields["given"][0].lines() if "given" in fields else []
            also = [a.strip() for a in one("also").split(",") if a.strip()]
            if not re.fullmatch(r"[a-z0-9-]+", eid) or any(e["id"] == eid for e in entries):
                l("B20", at, f"the id {eid!r} is malformed or there twice")
            old = section if has_book and track in BEG_PREFIX and re.fullmatch(BEG_PREFIX[track] + r"_beg_(?:r[1-9]|\d\d)", section) else ""
            say = l.soft if old else l
            if old:
                say("B23", at, f"{eid} still names {old}: a finished book names its section")
                section = home.get(eid, section)
            elif section not in homes:
                l("B23", at, f"no {'section' if has_book else 'beginner item or page'} {section!r}")
                continue
            if has_book and section.partition(".")[0] != f.stem:
                say("B61", at, f"{eid} belongs to {section}, so to {section.partition('.')[0]}.md")
            if planned and home.get(eid) != section:
                say("B61", at, f"{eid} in {section} is not in terms.json")
            resolve[eid] = eid
            for w in (eid, one("term")):
                claim(w, eid, at, say)
            for a in also + planned.get(section, {}).get(eid, []):
                claim(word_of(a), eid, at, say)
                place = a.partition("@")[2].strip()
                if place and homes.get(place, -1) < homes.get(section, 0):
                    say("B22", at, f"the section of the alias {a!r} does not exist or comes before {section}")
            count = lambda t: len(BookParser.plain(t).split())
            first = re.split(r"(?<=[.!?])\s", one("def"))[0]
            if count(one("def")) > 45 or count(first) > 20:
                l("B24", at, f"`def` has {count(one('def'))} words (at most 45), its first sentence {count(first)} (20)")
            prose = re.sub(r"`[^`]*`", " x ", BookParser.plain(one("def")))
            for rule, hit in (("B13", BOOK_BANNED_RE.search(prose)), ("B60", BOOK_MARKDOWN_RE.search(prose))):
                if hit:
                    l(rule, at, f"{hit.group(0)[:20]!r} in `def`")
            if len(example) > 4 or any(len(x) > BOOK_CODE_COLS for x in example) or kind not in ("item", "body", "danger"):
                l("B25", at, f"`example` has at most 4 lines of {BOOK_CODE_COLS} characters; `kind` is item, body or danger")
            if "error" in fields and (lang == "cpp" or kind == "danger" or len(one("error")) < 8):
                l("B25", at, "`error:` is a phrase of the message, 8 characters or more, for an example that must stop; not in C++, and not with `kind: danger`")
            checks = []
            said, prints = [], PRINTED_RESULT_IN.get(lang)      # [name, value]; a name of "" is a line that prints it
            for above, line in zip(["", *example], example if has_book or lang in PATTERN_CONTENT_TRACKS else []):
                # The result stands behind the line that prints it or, on a phone, on the line below it.
                m = prints and (prints.fullmatch(line.strip()) or line.strip().startswith(("//", "#")) and not prints.fullmatch(above.strip())
                                and stated_results(line, track=lang) and prints.fullmatch(f"{above.strip()}   {line.strip()}"))
                if m:
                    checks.append(["", m.group(1).strip()])
                    continue
                here, m = stated_results(line, track=lang), CHECKED_RESULT_IN.get(lang, CHECKED_RESULT_RE).fullmatch(line.strip())
                said += here
                if m and here == [m.group(2).strip()]:
                    checks.append([m.group(1), m.group(2).strip()])
            if len(said) > sum(bool(c[0]) for c in checks) or (said or checks) and (kind == "danger" or "error" in fields):
                say("B45", at, f"the example states {', '.join(map(repr, said or [c[1] for c in checks]))}: a result is written "
                               f"{'behind or below the line that prints it, or as ' if prints else ''}`type name = expr;   "
                               "// value`, and never in a `danger` example, which does not run")
            entries.append({"id": eid, "term": one("term"), "also": [word_of(a) for a in also], "section": section,
                            **({"was": old} if old else {}), "def": one("def"), "kind": kind,
                            **({"lang": lang} if track in COURSES else {}), "given": "\n".join(given), "example": "\n".join(example),
                            "checks": checks, **({"error": one("error")} if "error" in fields else {}), "see": [s.strip() for s in one("see").split(",") if s.strip()],
                            "file": f.name, "line": group[0][0]})
    ids = {e["id"] for e in entries}
    for e in entries:
        bad = [s for s in e["see"] if s not in ids and s not in home or s == e["id"]]
        if bad or len(e["see"]) > 3 or len(set(e["see"])) < len(e["see"]):
            l("B27", f"{e['file']}:{e['line']}", f"`see` names up to 3 other entries, each once; wrong: "
                                                 f"{', '.join(bad) or 'their number'}")
    unwritten = [t for t in home if t not in ids]
    if unwritten:
        l.soft("B62", "glossary", f"{len(unwritten)} planned entries not written")
    for c in concepts:
        if (has_book or entries or l.soft.ready) and term_key(c) not in keys:
            l.soft("B28", "glossary", f"no entry or alias for the concept {c!r}")
    return entries, resolve


def concept_homes(planned: dict) -> dict[str, str]:
    """{concept: section} as terms.json says it: an entry teaches its own idea and those folded into it at home,
    and `idea @ section` in that section (BOOK-CPP.md 6.1)."""
    home = {t: sid for sid, terms in planned.items() for t in terms}
    for sid, terms in planned.items():
        for a in itertools.chain(*terms.values()):
            word, _, place = a.partition("@")
            home[word.strip()] = place.strip() or sid
    return home


def glossary_page(track: str, entries: list[dict], links: Links, planned: dict, assumes: dict) -> dict:
    """books/glossary-<track>.json (R125): what a card, the glossary page and `glossary <word>` show.
    `def` is for the terminal, `h` the same as HTML; `keys` are the concepts that were folded into the
    entry, which lead to it too; `q` are the core questions that need the word (B26)."""
    folded = {e["id"]: [a.partition("@")[0].strip() for a in planned.get(e["section"], {}).get(e["id"], [])]
              for e in entries}
    leads = {term_key(w): e["id"] for e in entries for w in [e["id"], e["term"], *e["also"], *folded[e["id"]]]}
    need: dict[str, list[str]] = {}
    for qid, concepts in assumes.items():
        if track in BEG_PREFIX and re.fullmatch(BEG_PREFIX[track] + "_(?:intro|ama?|int|exp|mas)_[0-9]+", qid):
            for eid in dict.fromkeys(leads.get(term_key(c)) for c in concepts):
                need.setdefault(eid, []).append(qid)
    order = lambda qid: ([*BOOK_CHAPTERS].index(question_chapter(qid)), qid)
    p, out = BookParser(track, BookLint(f"glossary/{track}", False, [], []), links, set()), []
    for e in sorted(entries, key=lambda e: e["term"].lower()):
        code = e["example"].split("\n")
        out.append({"id": e["id"], "term": e["term"], "also": e["also"], "keys": folded[e["id"]], "section": e.get("was", e["section"]),
                    "def": p.plain(e["def"]), "h": p.closed(f"{e['file']}:{e['line']}", e["def"]),
                    "example": e["example"],
                    "x": "\n".join(colour_code(code, e.get("lang", track))),
                    "see": e["see"], "q": sorted(need.get(e["id"], []), key=order)})
    return {"schema": BOOK_SCHEMA, "track": track, "entries": out}


def word_forms(word: str) -> str:
    """A pattern for `word` and its plural: class, classes; copy, copies; box, boxes."""
    if re.search(r"[^aeiou\W]y$", word):
        return re.escape(word[:-1]) + "(?:y|ies)"
    return re.escape(word) + ("(?:es)?" if re.search(r"(?:s|x|z|ch|sh)$", word) else "s?")


def lint_first_use(l: BookLint, p: BookParser, entries: list[dict], planned: dict, homes: dict[str, int],
                   common: Iterable[str]) -> None:
    """B11, R74, B24: before its home section a glossary word stands in a text only as a link; the home
    section has that link. The welcome page may use the words of the first section."""
    words = {t.replace("-", " "): (t, sid) for sid, terms in planned.items() for t in terms}
    words.update({w.lower(): (e["id"], e["section"]) for e in entries for w in [e["term"], *e["also"]]})
    skip = {w.lower() for w in common}
    rows = [(w, eid, homes.get(sid, 0), sid, re.compile(r"(?<![\w:])" + word_forms(w) + r"(?![\w:])", re.I))
            for w, (eid, sid) in words.items() if re.search(r"[a-z]{2}", w) and w not in skip]
    texts = [(sid, where, t) for sid, i in [("", p.welcome), *p.info.items()] for where, t in i["texts"]]
    # An entry that still names a beginner item was there before the book; B23 asks for its section in the end.
    texts += [(e["section"], f"{e['file']}:{e['line']}", e["def"]) for e in entries if e["section"] in homes]
    for sid, where, text in texts:
        # A section link shows its text; the id behind it (`exp.classes`) is no word that a reader sees.
        bare = RE_SEC_LINK.sub(lambda m: m.group(3) or " ", RE_TERM_LINK.sub(" ", text))
        prose = re.sub(r"`[^`]*`", " ", bare)      # a word like `std::move` counts in backticks too
        for w, eid, place, home, rx in rows:
            if place > homes.get(sid, 0) and rx.search(bare if re.search(r"[^a-z ]", w) else prose):
                l("B11", where, f"{w!r} is explained in {home}, later than {sid or 'the welcome page'}: link it as [[{eid}]] or say it otherwise")
    for e in entries:
        texts_there = p.info[e["section"]]["texts"] if e["section"] in p.info else None
        if texts_there and not any(p.links.terms.get(m.group(1)) == e["id"] for _, t in texts_there
                                   for m in RE_TERM_LINK.finditer(t)):
            l("B11", p.info[e["section"]]["at"], f"{e['section']} never shows its own word as [[{e['id']}]]")


def read_book(track: str, book: dict, content_dir: Path, links: Links, *, valid_qids: set[str], concepts: dict,
              errors: list[str], notices: list[str], fallback: Path | None = None, assumes: dict | None = None,
              schema: str = "") -> dict:
    """The text and glossary of `track` under content_dir. Returns {"page": what the reader loads, "glossary":
    the same for its words, "dump": what the gates read, "words": the table of B3}. `book` comes from lint_book.
    `schema` holds the CREATE statements of the page's own tables, which a course takes away."""
    l = BookLint(f"books/{track}", book["final"], errors, notices)
    gl = BookLint(f"glossary/{track}", book["final"], errors, notices)
    homes = {sid: k for k, (sid, _) in enumerate(book["sections"])}
    terms = [d / "glossary" / track / "terms.json" for d in (content_dir, fallback) if d]
    terms = next((f for f in terms if f.is_file()), None)
    planned = read_terms(terms, homes, label=f"glossary/{track}/terms.json", errors=errors) if terms else {}
    entries, resolve = read_glossary(track, content_dir / "glossary" / track, homes, planned, gl, has_book=True,
                                     concepts=concepts)
    homes_of = concept_homes(planned)
    for c, v in concepts.items():
        ref = next((x["ref"] for x in v.get("taught", []) if x["kind"] == "book"), None)
        if ref and planned and homes_of.get(c) != ref:
            l("B63", "terms.json", f"{c!r} is taught in {ref} (concepts.json), and terms.json says {homes_of.get(c)}")
    links = Links(links.sections, track, resolve)
    p, defs = BookParser(track, l, links, valid_qids), BookParser(track, gl, links, valid_qids)
    homes_in = [d / "books" / track for d in (content_dir, fallback) if d]
    folder = next((d for d in homes_in if (d / BOOK_WORLD).is_file() or (d / BOOK_FILES).is_dir()), homes_in[0])
    if track in COURSES:
        p.files = course_files(l, folder / BOOK_FILES)
    welcome: list[dict] = []
    for k, stem in enumerate(["", *chapters_of(track)]):
        f = content_dir / "books" / track / f"{k:02d}-{stem or 'welcome'}.md"
        if f.is_file():
            welcome += p.read(f.name, f.read_text(encoding="utf-8"), stem)
            gone = [s for s in homes if stem and s.startswith(stem + ".") and s not in p.info]
            if gone:
                l.soft("B62", f.name, f"sections not written: {', '.join(gone)}")
    for e in entries:
        defs.closed(f"{e['file']}:{e['line']}", e["def"])
    for where, sid in p.links_out + defs.links_out:
        if sid in homes and sid not in p.info:
            l.soft("B62", where, f"links to {sid}, which is not written")
    p.number_steps()
    lint_book_sections(l, p, book["targets"])
    lint_first_use(l, p, entries, planned, homes, book["common_words"])
    chapters = []
    for stem, (tier, title) in chapters_of(track).items():
        chapters.append({"id": stem, "title": title, "tier": tier, "sections": []})
        for sid, title in book["sections"]:
            if not sid.startswith(stem + "."):
                continue
            blocks = p.sections[sid]["blocks"] if sid in p.info else []      # [] while it is not written
            widgets = sum(b["t"] in ("w", "check") for b in blocks)
            minutes = p.info[sid]["words"] / BOOK_WORDS_PER_MINUTE + widgets * BOOK_WIDGET_SECONDS / 60 if blocks else 0
            taught = [c for c in concepts if homes_of.get(c) == sid]
            chapters[-1]["sections"].append({"id": sid, "title": title, "min": math.ceil(minutes), "concepts": taught,
                                             "blocks": blocks})
    page = {"schema": BOOK_SCHEMA, "track": track, "title": book["title"], "final": book["final"], "welcome": welcome,
            "chapters": chapters}
    world = folder / BOOK_WORLD
    world = world.read_text(encoding="utf-8").replace("\r\n", "\n").strip() if world.is_file() else ""
    if track in COURSES:
        world = load_lines(l, world, p.files)
    if world and "sql" in langs_of(track):
        lint_world(l, world, BOOK_WORLD_SIZE[track])
        page["world"] = world
    if track in COURSES:
        if "sql" in langs_of(track):
            page["world"] = "\n".join([*drop_tables(l, schema), world]).strip()
        if "python" in langs_of(track):
            page["setup"] = python_setup(p.files)
    table = [[links.sections[track][s][0], s, i["words"], i["widget_words"], round(i["average"], 1)]
             for s, i in p.info.items() if s in homes]       # an unknown id is an error already (B60)
    if p.welcome["words"]:
        table.insert(0, ["0", "welcome", p.welcome["words"], 0, round(p.welcome["average"], 1)])
    return {"page": page, "written": bool(p.info), "final": book["final"], "words": table, "homes": homes_of,
            "glossary": glossary_page(track, entries, links, planned, assumes or {}), "dump": {
        "schema": BOOK_SCHEMA, "track": track, "final": book["final"], "page": page, "blocks": p.blocks,
        "widgets": p.widgets, "items": p.items, "prose": p.prose, "texts": p.texts, "glossary": entries, "words": table,
        **({"files": p.files} if track in COURSES else {})}}


def lint_world(l: BookLint, text: str, most: int) -> None:
    """world.sql: the tables that a book brings along. Each of its SQL cells makes them anew (B81)."""
    bare = re.sub(r"--[^\n]*|'(?:[^']|'')*'", lambda m: " " if m[0][0] == "-" else "''", text)
    odd = [s.strip()[:40] for s in bare.split(";") if s.strip() and not re.match(r"\s*(?:CREATE\s+(?:TABLE|VIEW|INDEX)|INSERT\s+INTO)\b", s, re.I)]
    if odd or not bare.rstrip().endswith(";") or len(text) > most:
        l("B81", BOOK_WORLD, f"CREATE and INSERT statements, each with its `;`, at most {most} characters: {odd[:2] or len(text)}")


def course_files(l: BookLint, folder: Path) -> dict[str, str]:
    """{name: text} of the files of a course, as a cell finds them (docs/data/ENGINEERING.md 4): tables, and texts and pages,
    which are never opened as a page (docs/rag/ENGINEERING.md, job 1). A sign that nobody sees stands
    there as `\\r`, `\\t`, `\\ufeff` or `\\u00a0`: git changes line ends, and nobody would notice the others in a review."""
    out: dict[str, str] = {}
    for f in sorted(folder.iterdir()) if folder.is_dir() else []:
        at = f"{BOOK_FILES}/{f.name}"
        if not f.is_file() or not re.fullmatch(r"[a-z0-9_]+\.(?:csv|txt|html)", f.name):
            l("B81", at, "a file of the course is `name.csv`, `name.txt` or `name.html`, with a-z, 0-9 and _")
            continue
        try:
            text = f.read_bytes().decode("utf-8")
        except UnicodeDecodeError as e:
            l("B81", at, f"is no UTF-8: {e.reason} at byte {e.start}")
            continue
        for n, line in enumerate(text.split("\n"), 1):
            raw = sorted({c for c in line if not c.isprintable()})
            if raw:
                l("B81", f"{at}:{n}", f"holds {', '.join(f'U+{ord(c):04X}' for c in raw)} as it is, and nobody sees it: "
                                      f"write {', '.join(FILE_ESCAPES)}")
            if "\\" in FILE_ESCAPE_RE.sub("", line):
                l("B81", f"{at}:{n}", f"a backslash that starts none of {', '.join(FILE_ESCAPES)}")
        out[f.name] = FILE_ESCAPE_RE.sub(lambda m: FILE_ESCAPES[m[0]], text)
    return out


def csv_records(text: str, delimiter: str) -> tuple[list[str], list[tuple[int, list[str]]]]:
    """The names of the columns, and each record with the physical line where it ends. ValueError says why there are none."""
    reader = csv.reader(io.StringIO(text.removeprefix("\ufeff"), newline=""), delimiter=delimiter, strict=True)
    try:
        head, *rows = [(reader.line_num, r) for r in reader] or [(1, [])]
    except csv.Error as e:
        raise ValueError(f"line {reader.line_num}: {e}") from None
    head = head[1]
    if not head or not all(re.fullmatch(r"[A-Za-z_]\w*", c) for c in head) or len({"line", *map(str.lower, head)}) != len(head) + 1:
        raise ValueError(f"the first line holds the names of the columns, each once and none `line`, not {head}")
    odd = [n for n, r in rows if len(r) != len(head)]
    if odd or not rows:
        raise ValueError(f"line {odd[0]} has another number of fields than the {len(head)} of the header" if odd else "no record")
    return head, rows


def raw_table(table: str, text: str, delimiter: str) -> str:
    """A file as SQL: `line`, then its columns, all TEXT. An empty field is ''."""
    head, rows = csv_records(text, delimiter)
    put = lambda v: "'" + v.replace("'", "''") + "'"
    return (f"CREATE TABLE {table} (line INTEGER, {', '.join(c + ' TEXT' for c in head)});\nINSERT INTO {table} VALUES\n"
            + ",\n".join(f"  ({','.join([str(n), *map(put, r)])})" for n, r in rows) + ";")


def load_lines(l: BookLint, text: str, files: dict[str, str]) -> str:
    """world.sql with a table for each line `-- load till.csv as raw_till`, maybe with ` delimiter=;` behind it."""
    out = []
    for n, line in enumerate(text.split("\n"), 1):
        at, m = f"{BOOK_WORLD}:{n}", WORLD_LOAD_RE.fullmatch(line.rstrip())
        if m and m[1] in files:
            try:
                line = raw_table(m[2], files[m[1]], m[3] or ",")
            except ValueError as e:
                l("B81", at, f"{BOOK_FILES}/{m[1]}: {e}")
        elif m:
            l("B81", at, f"no file {BOOK_FILES}/{m[1]} (there are: {', '.join(files) or 'none'})")
        elif re.match(r"\s*--\s*load\b", line, re.I):
            l("B81", at, "a table from a file is `-- load <name>.csv as raw_<name>`, maybe with ` delimiter=;` behind it")
        out.append(line)
    return "\n".join(out)


def drop_tables(l: BookLint, schema: str) -> list[str]:
    """The page fills its own tables before every query (SCHEMA_SQL). A course starts without them, the last one first:
    it points at the others."""
    names = re.findall(r"\bCREATE TABLE (\w+)", schema)
    if not names:
        l("B81", BOOK_WORLD, "SCHEMA_SQL of the page names no table to take away")
    return [f"DROP TABLE {x};" for x in reversed(names)]


def python_setup(files: dict[str, str]) -> str:
    """The program that the page runs before a Python cell of a course: the start folder holds the files of the course
    and nothing else, whatever the last cell left there. It names the folder of the page's Python, so that anywhere else
    it stops at once and removes nothing. It prints nothing and leaves no name behind.
    The Python of the page goes on from cell to cell, and a cell may have changed any module, `os.path = "till.csv"`:
    so the setup makes a new copy of the one that `os` is built on, and uses nothing else but built-in names, which the
    worker restores."""
    data = {name: text.encode("utf-8") for name, text in files.items()}
    return f"""def _start():
    import _imp, sys
    class spec:
        name = 'posix'
    os = _imp.create_builtin(spec)
    _imp.exec_builtin(os)
    def clear(at):
        os.chmod(at, 0o777)
        for x in os.listdir(at):
            x = at + '/' + x
            try:
                os.unlink(x)
            except OSError:
                clear(x)
                os.rmdir(x)
    home = {PYODIDE_HOME!r}
    try:
        os.chmod(home, 0o777)
    except FileNotFoundError:
        if sys.platform != 'emscripten':
            raise
        os.mkdir(home)
    os.chdir(home)
    clear('.')
    for name, data in {data!r}.items():
        with open(name, 'wb') as f:
            f.write(data)
_start()
del _start"""


def page_schema(template_text: str) -> str:
    m = re.search(r"\bconst SCHEMA_SQL = `([^`]*)`", template_text)
    return m[1] if m else ""


def book_titles(content_dir: Path) -> dict[str, dict[str, tuple[str, str]]]:
    """{track: {section id: ("1.4", title)}} for every book.json that can be read. lint_book says
    what is wrong with the others."""
    out: dict[str, dict[str, tuple[str, str]]] = {}
    for f in sorted((content_dir / "books").glob("*/book.json")):
        try:
            out[f.parent.name] = {s["id"]: (f"{c}.{k}", s["title"])
                                  for c, ch in enumerate(json.loads(f.read_text(encoding="utf-8"))["chapters"], 1)
                                  for k, s in enumerate(ch["sections"], 1)}
        except (ValueError, KeyError, TypeError):
            pass
    return out


def final_books(content_dir: Path) -> tuple[str, ...]:
    """The tracks whose book.json says `final` (B62): only those reach learners."""
    def final(f: Path) -> bool:
        try:
            return json.loads(f.read_text(encoding="utf-8")).get("final") is True
        except (ValueError, AttributeError):
            return False
    return tuple(f.parent.name for f in sorted((content_dir / "books").glob("*/book.json")) if final(f))


def beginner_item_ids(content_dir: Path) -> set[str]:
    """The ids of the ten items of every beginner tier that is there: a book may link to them (B15)."""
    root = content_dir / "beginner"
    return {f"{BEG_PREFIX[t]}_beg_{k:02d}" for t in TRACKS if (root / t / "items.json").is_file()
            for k in range(1, BEG_SIZE + 1)}


def dump_book(repo_root: Path, track: str, content_dir: Path) -> int:
    """`--dump-book <track> [--content DIR]`: the parsed book as JSON for the gates (BOOK-CPP.md 8.1).
    A DIR without its own book.json or terms.json (the fixture) uses those of src/content."""
    src = repo_root / "src" / "content"
    errors: list[str] = []
    template = (repo_root / "src" / "index.template.html").read_text(encoding="utf-8")
    home = next((d for d in (content_dir, src) if (d / "books" / track / "book.json").is_file()), None)
    if home is None:
        print(f"no book for {track}", file=sys.stderr)
        return 2
    core = core_of(track, _QID_RE.findall(question_bank(template)))
    book = lint_book(track, home / "books" / track, core_ids=core, errors=errors, notices=[])
    if book:
        book["final"] = book["final"] and home == content_dir      # with a borrowed plan it is a sample of a book
        titles = {**book_titles(src), **book_titles(content_dir)}      # a book links to the others too
        out = read_book(track, book, content_dir, Links(titles), concepts={},
                        valid_qids=extract_valid_qids(template) | beginner_item_ids(src), errors=errors, notices=[], fallback=src,
                        schema=page_schema(template))
        sys.stdout.buffer.write((json.dumps(out["dump"], ensure_ascii=True) + "\n").encode("ascii"))
        sys.stdout.flush()
    for e in errors:
        print(e, file=sys.stderr)
    return 1 if errors else 0


# ------------------------------------------------------------- the whole folder

def read_concept_map(path: Path, errors: list[str]) -> tuple[dict, dict]:
    """(tracks, assumes) of concepts.json, empty before the map exists. Only the shape that this build
    reads is checked; tests/concept_check.py checks the rest (E64)."""
    if not path.is_file():
        return {}, {}
    doc = read_strict_json(path, label="concepts.json", errors=errors) or {}
    tracks, assumes = doc.get("tracks", {}), doc.get("assumes", {})
    place = lambda p: isinstance(p, dict) and isinstance(p.get("kind"), str) and isinstance(p.get("ref"), str)
    if not isinstance(tracks, dict) or not all(isinstance(t, dict) for t in tracks.values()):
        errors.append("concepts.json: [E77.7] `tracks` holds one object of concepts for each track")
        return {}, {}
    for t, own in tracks.items():
        for cid, e in own.items():
            if not CONCEPT_ID_RE.fullmatch(cid) or not isinstance(e, dict) or not isinstance(e.get("taught"), list) \
                    or not all(map(place, e["taught"])):
                errors.append(f"concepts.json: [E77.7] {t} {cid}: not a concept with places (tests/concept_check.py says more)")
                return {}, {}
    if not isinstance(assumes, dict) or not all(isinstance(v, list) and all(isinstance(c, str) for c in v) for v in assumes.values()):
        errors.append("concepts.json: [E77.7] `assumes` holds one list of concept ids for each question")
        return tracks, {}
    return tracks, assumes


def book_ideas(tracks: dict, track: str, errors: list[str]) -> dict:
    """The ideas that the book of `track` teaches: those of its own map, and those of another map with a place in
    this book, written `"ref": "hip:intro.memory"` on `cuda:byte` (L-28 forbids a second row of that name)."""
    ideas = {c: e | {"taught": [p for p in e["taught"] if ":" not in p["ref"] or p["kind"] != "book"]} for c, e in tracks.get(track, {}).items()}
    for base in (t for t in tracks if t != track):
        for c, e in tracks[base].items():
            for p in e["taught"]:
                if p["kind"] == "book" and p["ref"].startswith(track + ":"):
                    place = p | {"ref": p["ref"].partition(":")[2]}
                    old = next((x["ref"] for x in ideas.get(c, {}).get("taught", []) if x["kind"] == "book"), place["ref"])
                    if old != place["ref"]:
                        errors.append(f"concepts.json: [B63] {track}: {c!r} has its home in {old} and, as {base}:{c}, in {place['ref']}")
                    ideas.setdefault(c, {"taught": []})["taught"].append(place)
    return ideas


def build_beginner(repo_root: Path, content_dir: Path, template_text: str, *, valid_qids: set[str], links: Links,
                   errors: list[str], notices: list[str]) -> tuple[dict, list[str], dict[str, dict]]:
    """Read and lint the beginner tiers, the books and the glossaries. Returns the contents of
    beginner-bundle.js, the list for BEG_TRACKS, and what read_book gives for each book (for a track
    that has only a glossary: that)."""
    root = content_dir / "beginner"
    bundle: dict = {"v": 1, "tracks": {}, "books": {}}
    concepts, assumes = read_concept_map(content_dir / "concepts.json", errors)

    bank = question_bank(template_text)
    core = list(dict.fromkeys(_QID_RE.findall(bank)))
    books: dict[str, dict] = {}
    # A course stands behind the tracks: the page takes the first book of BOOKS_ON where none was read yet.
    for d in sorted((content_dir / "books").iterdir(), key=lambda d: (d.name in COURSES, d.name)) if (content_dir / "books").is_dir() else []:
        if d.name not in BOOKS:
            errors.append(f"books/{d.name}: [B60] not a track and not a course")
            continue
        book = lint_book(d.name, d, core_ids=core_of(d.name, core), errors=errors, notices=notices)
        if book:
            books[d.name] = book

    l = BegLint("beginner/index.json", True, errors, notices)
    index = read_strict_json(root / "index.json", label="beginner/index.json", errors=errors) or {}
    if index and l.keys("top", index, ("v", "ready", "open")) and index["v"] != 1:
        l("E77.8", "v", "must be 1")
    lists: dict[str, list[str]] = {}
    for k in ("ready", "open"):
        v = index.get(k, [])
        if not isinstance(v, list) or any(t not in TRACKS for t in v) or len(set(v)) != len(v):
            l("E77.8", k, f"must be a list of different tracks, is {v!r}")
            v = []
        lists[k] = v
    ready = lists["ready"]
    for t in lists["open"]:
        if t not in ready:
            l("E77.8", "open", f"{t} is open but not in `ready`")
    tracks = [t for t in TRACKS if (root / t / "items.json").is_file()]
    for t in ready:
        if t not in tracks:
            l("E77.8", "ready", f"{t} is in `ready` but beginner/{t}/items.json is missing")
    for d in sorted(root.iterdir()) if root.is_dir() else []:
        if d.name != "index.json" and (d.name not in TRACKS or not d.is_dir()):
            l("E77.8", d.name, "unknown file or folder (index.json and one folder per track)")

    item_ids = beginner_item_ids(content_dir)
    page_ids = {f"{BEG_PREFIX[t]}_beg_r{f.stem[-1]}" for t in tracks for f in (root / t).glob("page-?.md")}
    words = meta_command_words(template_text, errors=errors)
    for t in tracks:
        part = lint_beg_track(t, root / t, ready=t in ready, concepts=concepts, books=books,
                              beg_ids=item_ids | page_ids, bank=bank, words=words, repo_root=repo_root,
                              valid_qids=valid_qids | item_ids, links=links, errors=errors, notices=notices)
        if part:
            bundle["tracks"][t] = part
    texts: dict[str, dict] = {}
    for t in (t for t in TRACKS if t not in books):      # E87: an entry or alias for each concept that the tier teaches
        part = bundle["tracks"].get(t, {})
        taught = [c for k in ("pages", "items") for x in part.get(k, []) for c in x["concepts"]]
        homes = {i: k for k, i in enumerate(sorted(item_ids | page_ids)) if i.startswith(BEG_PREFIX[t] + "_")}
        entries, resolve = read_glossary(t, content_dir / "glossary" / t, homes, {},
                                         BookLint(f"glossary/{t}", t in ready, errors, notices),
                                         has_book=False, concepts=dict.fromkeys(taught))
        if entries:
            texts[t] = {"written": False, "final": False, "words": [], "glossary": glossary_page(
                t, entries, Links(links.sections, t, resolve), {}, assumes)}
    ideas = {t: book_ideas(concepts, t, errors) for t in books}
    texts |= {t: read_book(t, b, content_dir, links, valid_qids=valid_qids | item_ids, concepts=ideas[t],
                           errors=errors, notices=notices, assumes=assumes, schema=page_schema(template_text))
              for t, b in books.items()}

    # E84: the section of each question, so the page can name it before a book is opened.
    for t, book in books.items():
        of = dict(book["of"])
        # The concept map of C++ names its book places. A track whose map names none has them in terms.json.
        mapped = any(p["kind"] == "book" for e in ideas[t].values() for p in e["taught"])
        for it in bundle["tracks"].get(t, {}).get("items", []) if t in concepts else []:
            first = it["concepts"][0]
            places = ideas[t].get(first.rpartition(":")[2], {}).get("taught", [])
            ref = next((p["ref"] for p in places if p["kind"] == "book"), None) or (None if mapped else texts[t]["homes"].get(first))
            if ref in book["ids"]:
                of[it["id"]] = ref
            else:
                BegLint(f"beginner/{t}", t in ready and (mapped or book["final"]), errors, notices)(
                    "E84", it["id"], f"its first concept {first!r} has no section in the book")
        bundle["books"][t] = {"title": book["title"], "sections": book["sections"], "of": of}
        check_size(f"question index of the {t} book (E84)", compact_json(bundle["books"][t]).encode("ascii"),
                   QUESTION_INDEX_BUDGET, errors=errors)
    return bundle, [t for t in lists["open"] if t in bundle["tracks"]], texts


def stamp_output(template_text: str, *, asset_versions: dict[str, str], beg_tracks: list[str],
                 books_on: list[str]) -> str:
    """Fill the output-stage tokens: content bundle mode, asset hashes, the tracks
    whose beginner tier is switched on, the finished books, Pyodide version in the
    CSP, and the sha256 of every inline script."""
    output = template_text.replace(PLACEHOLDER, "external")
    asset_json = json.dumps(asset_versions, sort_keys=True, separators=(",", ":"))
    output = ASSET_V_RE.sub(lambda _m: "/*@ASSET_V*/" + asset_json + "/*@END_ASSET_V*/", output, count=1)
    output = BEG_TRACKS_RE.sub(lambda _m: "/*@BEG_TRACKS*/" + compact_json(beg_tracks) + "/*@END_BEG_TRACKS*/",
                               output, count=1)
    output = BOOKS_ON_RE.sub(lambda _m: "/*@BOOKS_ON*/" + compact_json(books_on) + "/*@END_BOOKS_ON*/",
                             output, count=1)
    m = PYODIDE_VERSION_RE.search(output)
    if not m:
        raise SystemExit("FATAL: PYODIDE_VERSION not found in template")
    output = output.replace(PYODIDE_VERSION_TOKEN, m.group(1))
    output = output.replace(THEME_BOOT_TOKEN, asset_versions["themeboot"])
    # Hash the inline scripts LAST: their text must be final. Browsers hash
    # the script text after the HTML parser normalizes CRLF to LF, and the
    # output is written with LF, so hash the LF form.
    hashes = []
    for body in INLINE_SCRIPT_RE.findall(output.replace("\r\n", "\n")):
        digest = hashlib.sha256(body.encode("utf-8")).digest()
        hashes.append("'sha256-" + base64.b64encode(digest).decode("ascii") + "'")
    if not hashes:
        raise SystemExit("FATAL: no inline <script> found to hash for the CSP")
    return output.replace(CSP_HASHES_TOKEN, " ".join(hashes))


def build(repo_root: Path, *, check_only: bool) -> int:
    template_path = repo_root / "src" / "index.template.html"
    content_dir = repo_root / "src" / "content"
    out_path = repo_root / "index.html"

    template_text = template_path.read_text(encoding="utf-8")
    if PLACEHOLDER not in template_text:
        print(f"FATAL: placeholder `{PLACEHOLDER}` not found in {template_path}",
              file=sys.stderr)
        return 2
    valid_qids = extract_valid_qids(template_text)
    if not valid_qids:
        print(f"WARN: no question ids extracted from template — qid validation disabled.",
              file=sys.stderr)

    errors: list[str] = []
    warn_rust_question_tags(template_text, errors=errors)
    warn_question_tags_and_hints(template_text, errors=errors)
    warn_pattern_question_shape(template_text, errors=errors)
    check_template_tokens(template_text, errors=errors)
    check_courses(template_text, (repo_root / "sw.js").read_text(encoding="utf-8"), errors=errors)
    check_vendor_manifest(repo_root, errors=errors)
    check_gitattributes_binary(repo_root, errors=errors)
    check_nojekyll(repo_root, errors=errors)
    helpers = (repo_root / GRADE_HELPERS_SRC).read_text(encoding="utf-8").replace("\r\n", "\n")
    bare_helpers = drop_comment_lines(helpers, label=GRADE_HELPERS_SRC.as_posix(), errors=errors)
    template_text = paste_grade_helpers(template_text.replace("\r\n", "\n"), bare_helpers,
                                        label="src/index.template.html", errors=errors)
    # E83: the engines from RustEngine to HipEngine ship without their comment lines too.
    start, end = template_text.find("\n  class RustEngine {\n"), template_text.find("\n  class GuidedEngine")
    if 0 < start < end:
        template_text = template_text[:start] + drop_comment_lines(
            template_text[start:end], label="src/index.template.html", errors=errors) + template_text[end:]
    worker_src = (repo_root / JS_WORKER_SRC).read_text(encoding="utf-8").replace("\r\n", "\n")
    worker_src = paste_grade_helpers(worker_src, helpers, label=JS_WORKER_SRC.as_posix(), errors=errors)
    check_js_worker(worker_src, errors=errors)
    worker_src = drop_comment_lines(worker_src, label=JS_WORKER_SRC.as_posix(), errors=errors)
    reader_src = (repo_root / READER_SRC).read_text(encoding="utf-8").replace("\r\n", "\n")
    reader = f"/* Written by build.py from {READER_SRC.as_posix()}, which has the comments. */\n" + drop_comment_lines(
        reader_src, label=READER_SRC.as_posix(), errors=errors, blocks=True)
    if check_only and not ((repo_root / READER).is_file() and (repo_root / READER).read_text(encoding="utf-8") == reader):
        errors.append(f"{READER}: differs from {READER_SRC.as_posix()}; run `python build.py` to write it anew")
    for name in VERSIONED_WORKERS.values():
        if name != READER and not (repo_root / name).is_file():
            errors.append(f"{name}: missing (the page and sw.js load it as {name}?v=<hash>)")
    py_worker_path = repo_root / PY_WORKER
    py_worker_old = py_worker_path.read_text(encoding="utf-8").replace("\r\n", "\n")
    py_worker_new = refresh_py_worker_helpers(py_worker_old, helpers, errors=errors)
    if check_only and py_worker_new != py_worker_old:
        errors.append(f"{PY_WORKER}: grade helpers differ from {GRADE_HELPERS_SRC.as_posix()}; "
                      f"run `python build.py` to refresh them")
    sections, final = book_titles(content_dir), final_books(content_dir)
    bundle = {
        track: build_track_bundle(
            track, content_dir, valid_qids=valid_qids, errors=errors, links=Links(sections, track, out=final),
        )
        for track in TRACKS
    }
    notices: list[str] = []
    beginner, beg_tracks, books = build_beginner(repo_root, content_dir, template_text, valid_qids=valid_qids,
                                                 links=Links(sections, out=final), errors=errors, notices=notices)

    # Both JSON bundles are separate files, so the first prompt does not parse them.
    # ensure_ascii so they only use ASCII (matches the v3.8a style, which used \uNNNN
    # escapes for ANSI).
    outputs = {"content-bundle.js": "window.CONTENT_BUNDLE = " + compact_json(bundle) + ";\n",
               BEG_BUNDLE: "window.BEGINNER_BUNDLE = " + compact_json(beginner) + ";\n",
               READER: reader}
    # A book is a file of its own, from its first written section on (E80).
    outputs.update({f"books/book-{t}.json": compact_json(b["page"]) + "\n" for t, b in books.items() if b["written"]})
    outputs.update({f"books/glossary-{t}.json": compact_json(b["glossary"]) + "\n" for t, b in books.items()
                    if b["glossary"]["entries"]})
    stale = [f for t in BOOKS for k in ("book", "glossary") if f"books/{k}-{t}.json" not in outputs
             and (f := repo_root / "books" / f"{k}-{t}.json").is_file()]
    if check_only:
        errors += [f"books/{f.name}: [E80] left over from a text that is gone; run `python build.py`" for f in stale]
    asset_versions = {key: short_hash(outputs[name]) for key, name in VERSIONED_BUNDLES.items()}
    for key, name in VERSIONED_WORKERS.items():
        if name in outputs or (repo_root / name).is_file():
            text = py_worker_new if name == PY_WORKER else outputs.get(name) or (repo_root / name).read_text(encoding="utf-8")
            asset_versions[key] = short_hash(text)
    keys = asset_keys(template_text)
    errors += [f"template: ASSET_V has no key {key}, so the page could not load {name}"
               for key, name in VERSIONED_TEXTS.items() if name in outputs and key not in keys]
    asset_versions.update({key: short_hash(outputs[name]) if name in outputs else ""
                           for key, name in VERSIONED_TEXTS.items() if key in keys})
    # A page with a missing marker cannot be stamped: report the marker instead.
    if not errors or not check_only:
        outputs["index.html"] = stamp_output(inline_js_worker(template_text, worker_src),
                                             asset_versions=asset_versions, beg_tracks=beg_tracks,
                                             books_on=[t for t, b in books.items() if b["written"] and b["final"]])
    for name, budget in SIZE_BUDGETS.items():
        if name in outputs or (repo_root / name).is_file():
            data = outputs[name] if name in outputs else (repo_root / name).read_text(encoding="utf-8")
            check_size(name, data.encode("utf-8"), budget, errors=errors,
                       base=INDEX_BASE if name == "index.html" else (0, 0))

    for t, b in books.items():      # B3
        if b["words"]:
            print(f"{t} book: number, section, words, words in widgets, words a sentence")
            for w in b["words"]:
                print("  {:<5}{:<24}{:>5}{:>6}{:>6}".format(*w))
    if notices:
        print("Notices (they do not fail the build):")
        for n in notices:
            print(f"  {n}")
    if errors:
        print("Lint warnings:", file=sys.stderr)
        for e in errors:
            print(f"  {e}", file=sys.stderr)

    if check_only:
        if errors:
            print(f"\n{len(errors)} warning(s). Fix and re-run.", file=sys.stderr)
            return 1
        print("Lint clean.")
        return 0

    if errors:
        # In build mode we still write, but exit 1 so CI catches it.
        pass

    # newline="\n": on Windows the default would write CRLF, and the md5s
    # printed below (computed on the LF strings) would not match the files.
    for name, text in outputs.items():
        (repo_root / name).parent.mkdir(exist_ok=True)
        (repo_root / name).write_text(text, encoding="utf-8", newline="\n")
    for f in stale:
        f.unlink()
        print(f"Removed books/{f.name}: its text is gone")
    if py_worker_new != py_worker_old:
        py_worker_path.write_text(py_worker_new, encoding="utf-8", newline="\n")
    output = outputs["index.html"]

    md5 = hashlib.md5(output.encode("utf-8")).hexdigest()
    words = {
        track: sum(len(re.sub(r"\x1b\[[0-9;]*m", "", v).split())
                   for v in [bundle[track]["cheatsheet"]["ansi"],
                             *bundle[track]["tiers"].values(),
                             *(x for arr in bundle[track]["examples"].values() for x in arr)])
        for track in TRACKS
    }
    print(f"Built {out_path}")
    print(f"  md5:        {md5}")
    print(f"  size:       {len(output.encode('utf-8')):,} bytes")
    for name in (*VERSIONED_BUNDLES.values(), READER):
        data = outputs[name].encode("utf-8")
        print(f"  bundle:     {name} md5 {hashlib.md5(data).hexdigest()} ({len(data):,} bytes)")
    print(f"  beginner:   open {', '.join(beg_tracks) or 'none'}; with content {', '.join(beginner['tracks']) or 'none'}")
    print(f"  assets:     " + "  ".join(f"{k}={v}" for k, v in sorted(asset_versions.items())))
    for track in TRACKS:
        print(f"  {(TRACK_WORDS_LABEL[track] + ' words:'):<12}~{words[track]}")
    print(f"  warnings:   {len(errors)}   notices: {len(notices)}")
    return 1 if errors else 0


# --------------------------------------------------------------------------------------
# Tag-parser self-test (v4.3, D28): `python build.py --selftest-tags`.
# --------------------------------------------------------------------------------------

# Code lines that must render with no error and every character preserved.
SELFTEST_CODE_LITERAL = (
    "sdata[tid] += sdata[tid + s];",
    "float v = buf[dim];",
    "auto f = [scale](float x) { return x * scale; };",
    "[[nodiscard]] int f();",
    "int s = a<<b>>c;",
    "fill<<<blocks, threads>>>(out, n);",
    "k<<<n>>>(x);",
    "[warp 0] [warp 1]",
    "x[red] = 0;",
    "y[dim] = 1;",
    "auto m = a << b >> c;",
    "std::vector<std::vector<int>> g;",
)
# Prose lines that must be build errors.
SELFTEST_PROSE_ERRORS = (
    "[red]warning[/]",        # legacy tag in prose
    "[qid:rs_intro_01]",      # legacy qid in prose
    "<<bogus>>typo<</bogus>>",  # unknown tag name in prose
    "int s = a<<b>>c;",       # unknown tag name in prose
)
# Prose with a malformed tag shape (v4.3.1, E1-2): each is a build error
# whose message names the shape.
SELFTEST_PROSE_MALFORMED = (
    ("<amber>>x", "<amber>>"),                    # `<name>>`: one `<` short
    ("<<qid:js_int_09>", "<<qid:js_int_09>"),     # qid link without `>>`
    ("<<amber x", "<<amber"),                     # `<<name` without `>>`
    ("<<amber>>x<</amber y", "<</amber"),         # `<</name` without `>>`
    ("<<amber>x<</amber>>", "<<amber"),           # one `>` short
    ("<<amber>>x</amber>>", "</amber>>"),         # closer one `<` short
    ("<<amber>>>x", "<<amber>>>"),                # one `>` too many
    ("<<<amber>>x", "<<<amber>>"),                # one `<` too many
    ("<<amber>>x<</amber>>>", "<</amber>>>"),     # closer, one `>` too many
    ("<<<amber>>x<<</amber>>", "<<</amber>>"),    # closer, one `<` too many
    ("<<Amber>>x", "<<Amber>>"),                  # capital in a tag name
    ("<<amber>>x<</AMBER>>", "<</AMBER>>"),       # capitals in a closer
    ("<<amber1>>x", "<<amber1>>"),                # digit in a tag name
    ("<<amber_x>>", "<<amber_x>>"),               # underscore in a tag name
    ("<<qid:ABC>>", "<<qid:ABC>>"),               # qid with capitals
    ("<<qid:a-b>>", "<<qid:a-b>>"),               # qid with a hyphen
    ("<<qid: x>>", "<<qid: x>>"),                 # qid with a space
    ("<<qid:foo and a long tail with no closer at all, none", "<<qid:foo"),
    # v4.4.0: shapes the first v4.3.1 reader caught and the shipped one let
    # through (tests/tag_grid_diff.py), and extra chevrons around a link.
    ("<<aMber x", "<<aMber"),                     # mixed case, lowercase first
    ("<<aMber>x", "<<aMber"),
    ("<<amber>>x<</aMber", "<</aMber"),
    ("<<amber1>>>x", "<<amber1>>>"),              # tailed name, 3+ `>`
    ("<<amber>>x<</amber1>>>", "<</amber1>>>"),
    ("<<fOo>>>x", "<<fOo>>>"),
    ("<<qid:foo>>>", "<<qid:foo>>>"),             # link, one `>` too many
    ("<<<qid:foo>>", "<<<qid:foo>>"),             # link, one `<` too many
    ("<<<<amber>>x", "<<<<amber>>"),              # two `<` too many
    # v4.4.0 fix round: `<</` starts no construct, so a closer with any name
    # is a shape; colour runs 3/4+ and 4+/any; a link with a `/`.
    ("<</foo>>>x", "<</foo>>>"),
    ("<</Amber x", "<</Amber"),
    ("<</EOF>>", "<</EOF>>"),
    ("<<<amber>>>>x", "<<<amber>>>>"),
    ("<<<amber1>>x", "<<<amber1>>"),
    ("<<<<amber x", "<<<<amber"),
    ("<</qid:foo>>", "<</qid:foo>>"),
    ("<<</qid:foo>>", "<<</qid:foo>>"),
    ("<aMber>>x", "<aMber>>"),
    ("<<<amberX>>x", "<<<amberX>>"),
    ("<<<<amberX x", "<<<<amberX"),
    ("<<Amber1>>x", "<<Amber1>>"),
    ("<<AMBER_X>>x", "<<AMBER_X>>"),
    ("<<</amber x", "<<</amber"),                 # v4.4.0 integration: `<<</` + colour
    ("<<</amber>x", "<<</amber>"),
    ("<<</amber>>>x", "<<</amber>>>"),
)
# Unspaced shift operators in prose read as a tag opener: an error, and the
# message gives the shift-operator fix, not `<<n>>`.
SELFTEST_PROSE_SHIFT = ("1<<n", "std::cout<<value", "1<<dim_x", "cout<<dim3",
                        # v4.4.0: a colour name as the right operand, and a
                        # tailed operand before a `>>>` run
                        "1<<dim", "x<<bold", "1<<red", "a<<b1>>>c",
                        "px<<RED_SHIFT>>8", "c<<GREEN_MASK>>n")
# v4.4.0: the fix text names the right count and keeps the left operand whole.
SELFTEST_PROSE_FIX = (
    ("<<amber>>>>x", "two `>` too many"),
    ("<<<<amber>>x", "two `<` too many"),
    ("<<qid:foo>>>", "one `>` too many"),
    ("<<<qid:foo>>", "one `<` too many"),
    ("arr[i]<<k", "(`arr[i] << k`)"),
    ("f(x)<<y", "(`f(x) << y`)"),
    ("g(a[1]).n<<k", "(`g(a[1]).n << k`)"),
    # fix round: unbalanced bracket, `->`, a string literal, a single colon,
    # a colour-name typo, nothing to shift, 3/4 chevrons
    ("y)<<n", "(`y) << n`)"),
    ("p->q<<n", "(`p->q << n`)"),
    ('"s"<<n', '(`"s" << n`)'),
    ("Note:1<<n", "(`1 << n`)"),
    ("Use the<<amber value", "if it is a tag, close it with `>>` (`<<amber>>`)"),
    ("<<i32 as Foo>::Bar>", "`i32` is not a tag name; move code to a 4-space code line"),
    ("<<<amber>>>>x", "one `<` too many and two `>` too many"),
    ("<</qid:foo>>", "no `/`"),
    ("<<amberX>>x", "lowercase letters only (`<<amber>>`)"),
    ("<<Amber1>>x", "lowercase letters only (`<<amber>>`)"),
)
# A question id with bad characters: the message says ids are lowercase.
SELFTEST_PROSE_QID_CASE = ("<<qid:ABC>>", "<<qid:a-b>>")
# Prose that must render with no error and its text unchanged: operator
# prose, a prose CUDA launch, nested templates, and real tags around `->>`.
SELFTEST_PROSE_CLEAN = (
    "The stream operator operator<< is a non-member that takes and returns",
    "Returning the stream is what lets cout << panel << '\\n' keep",
    "std::cout takes a chain of << operands, from the <iostream> header.",
    "a launch is kernel<<<blocks, threads>>>(args) in prose",
    "std::vector<std::vector<int>> and Option<Box<str>> nest",
    "shift with a >> 2 or 1 << n; compare a < b > c",
    "x<<=2 and x<<1 and a heredoc <<EOF or <<-EOF; PHP <<<EOT",
    "impl<T> From<Vec<T>> and if (a<b>>c) and a<<b>>>c",
    "a 3/3 launch k<<<n>>>(x) or even k<<<amber>>>(x) is not a tag",
    # v4.4.0: a prose launch whose first argument is a colour name, and a
    # capitalised heredoc-style name with no `>>`
    "kernel<<<dim, threads>>>(x), then cat <<Amber x",
    # fix round: generics with a capitalised colour word, PHP <<<amber
    "Option<Box<Red>> and Vec<Vec<u8>> stay generics; echo <<<amber x",
)
# Header lines are plain text: any tag shape there, well-formed or not, is
# a build error ("tags are not rendered in a header line"). The legacy
# `[red]` form keeps its own error.
SELFTEST_HEADER_TAGS = (
    "Head <<amber x",
    "Head <<qid:js_int_09>",
    "Head <amber>>x",
    "Head <<bogus>>",
    "Head <<amber>>x<</amber>>",
    "Head <<qid:js_int_09>> link",
    "Head <<amber>>>x",
    "Head <<Amber>>x",
)
SELFTEST_HEADER_LEGACY = "Head [red]x[/]"
# v4.4.0: an unspaced shift in a header keeps the shift-operator fix.
SELFTEST_HEADER_SHIFT = (("Shifts: 1<<n", "`1 << n`"), ("Masks with 1<<dim", "`1 << dim`"),
                         ("Head 1<<n and 2<<m", "(`1 << n`, `2 << m`)"))
SELFTEST_HEADER_CLEAN = (
    "operator<< and operator>>",
    "Launch with kernel<<<blocks, threads>>>(args)",
    "std::vector<std::vector<int>> and Option<Box<str>>",
    "Heredocs: <<EOF and x<<=2",
)
SELFTEST_PROSE_CLEAN_TAGGED = (
    # (source, plain text after the tags are rendered)
    ("<<bold>>->><</bold>> (returns a plain SQL value).", "->> (returns a plain SQL value)."),
    ("see <<qid:js_int_09>> next", "see js_int_09 next"),
)
# v5.0 (R65): links to a book section and to a glossary entry, as (source, where,
# text on the terminal, part of the HTML). Outside a book `[[` means nothing.
SELFTEST_LINKS = Links({"cpp": {"beg.variables": ("1.4", "What a variable is")}}, "cuda", out=("cpp",))
SELFTEST_BOOK_LINKS = Links(SELFTEST_LINKS.sections, "cpp", {"variable": "variable", "local-name": "variable"})
SELFTEST_LINKS_CLEAN = (
    ("see <<sec:cpp:beg.variables>>.", "lesson", "see 1.4 What a variable is (type `book cpp 1.4`).", 'href="#book/cpp/beg.variables"'),
    ("see <<sec:cpp:beg.variables|this one>>.", "lesson", "see this one (type `book cpp 1.4`).", ">this one</a>"),
    ("<<amber>><<sec:cpp:beg.variables>><</amber>>", "lesson", "1.4 What a variable is (type `book cpp 1.4`)", "cs-sec"),
    ("m[[1]] and [[nodiscard]]", "lesson", "m[[1]] and [[nodiscard]]", "[[nodiscard]]"),
    ("a [[variable]] here", "book", None, 'data-r-term="variable">variable</a>'),
    ("a [[local-name|local]] here", "book", None, 'data-r-term="variable">local</a>'),
    ("see <<sec:cpp:beg.variables>>", "book", None, 'data-r-sec="cpp:beg.variables"'),
    ("try <<qid:cpp_intro_01>>", "book", None, 'data-r-qid="cpp_intro_01"'),
)
SELFTEST_LINKS_BAD = (
    ("<<sec:cpp:beg.varables>>", "lesson"), ("<<sec:cxx:beg.variables>>", "lesson"), ("<<sec:beg.variables>>", "lesson"),
    ("<<sec:cpp:beg.variables>", "lesson"), ("<<sec:cpp:beg.variables|>>", "lesson"), ("<<sec:cpp:beg.variables>>x<</sec>>", "lesson"),
    ("[[varable]]", "book"), ("[[variable|]]", "book"),
)
# Unclosed tags at a header and at EOF: the message names `<</tag>>`.
SELFTEST_UNCLOSED = (
    ("  <<amber>>open\n# Header\n", "header"),
    ("  <<amber>>open <<dim>>still\n", "EOF"),
)

# Code lines the C++/CUDA/HIP content lint must flag, and lines it must not.
SELFTEST_CPP_LINT_FLAG = ("k<<<n>>>(x);", "int s = a<<b>>c;")
SELFTEST_CPP_LINT_CLEAN = ("fill<<<blocks, threads>>>(out, n);",
                           "<<amber>>auto<</amber>> m = a << b >> c;")


def _ansi_plain(s: str) -> str:
    return re.sub(r"\x1b\[[0-9;]*m", "", s)


def selftest_tags() -> int:
    """Run the D28 probes through the same path a content file takes
    (warn_legacy_tag_usage + render_markdown). Exit 0 when all pass."""
    failures = 0

    def report(ok: bool, what: str, detail: str = "") -> None:
        nonlocal failures
        failures += 0 if ok else 1
        print(f"  {'PASS' if ok else 'FAIL'}  {what}" + (f"  -- {detail}" if detail and not ok else ""))

    def run(md: str, links: Links | None = None) -> tuple[list[str], str, str]:
        errs: list[str] = []
        warn_legacy_tag_usage(md, file_label="probe", errors=errs)
        ansi, html = render_markdown(md, want_html=True, file_label="probe", errors=errs, links=links)
        return errs, ansi, html

    print("code lines render literally:")
    for probe in SELFTEST_CODE_LITERAL:
        errs, ansi, html = run("    " + probe + "\n")
        want_html = '<pre class="cs-code"><code>' + _esc_html(probe) + "</code></pre>"
        ok = (not errs and ansi == "    " + probe + "\r\n" and want_html in html)
        report(ok, f"code  {probe}", f"errors={errs} ansi={ansi!r} html={html!r}")

    print("colour tags in code still render:")
    errs, ansi, html = run("    <<amber>>for<</amber>> (int i = 0; i < n; ++i) k<<<1, n>>>(x);\n")
    ok = (not errs and "\x1b[33mfor\x1b[39m" in ansi
          and _ansi_plain(ansi) == "    for (int i = 0; i < n; ++i) k<<<1, n>>>(x);\r\n"
          and '<span class="cs-amber">for</span>' in html)
    report(ok, "code  <<amber>>for<</amber>> ... k<<<1, n>>>(x);", f"errors={errs} ansi={ansi!r}")

    # v4.5: a multi-line macro keeps its lines whole; a shell line does not count.
    errs, ansi, html = run("    #define M(x) \\\n      f(x)\n")
    ok = (not errs and ansi == "    #define M(x) \\\r\n      f(x)\r\n"
          and '<pre class="cs-code cs-macro" tabindex="0"><code>#define M(x) \\\n' in html
          and "cs-macro" not in run("    cc -x hip \\\n      -O2\n")[2])
    report(ok, "code  #define M(x) \\ ... is a cs-macro block", f"errors={errs} html={html!r}")

    print("prose lines that must fail the build:")
    for probe in SELFTEST_PROSE_ERRORS:
        errs, _, _ = run("  " + probe + "\n")
        report(bool(errs), f"prose {probe}", "no error raised")

    print("prose with a malformed tag shape must fail the build:")
    for probe, shape in SELFTEST_PROSE_MALFORMED:
        errs, _, _ = run("  " + probe + "\n")
        ok = any(f"malformed tag `{shape}`" in e for e in errs)
        report(ok, f"prose {probe}", f"errors={errs}")

    print("unspaced shift operators in prose get the shift-operator fix:")
    for probe in SELFTEST_PROSE_SHIFT:
        errs, _, _ = run("  " + probe + "\n")
        ok = (len(errs) == 1 and "reads as a tag opener" in errs[0]
              and "shift operator" in errs[0] and "4-space code line" in errs[0])
        report(ok, f"prose {probe}", f"errors={errs}")
    for probe in SELFTEST_PROSE_QID_CASE:
        errs, _, _ = run("  " + probe + "\n")
        ok = len(errs) == 1 and "ids are lowercase `[a-z0-9_]`" in errs[0]
        report(ok, f"prose {probe} (qid id case)", f"errors={errs}")
    for probe, want in SELFTEST_PROSE_FIX:
        errs, _, _ = run("  " + probe + "\n")
        ok = len(errs) == 1 and want in errs[0]
        report(ok, f"prose {probe} (fix names {want})", f"errors={errs}")

    print("tags in a header line must fail the build:")
    for probe in SELFTEST_HEADER_TAGS:
        errs, _, _ = run("# " + probe + "\n")
        ok = any("tags are not rendered in a header line" in e for e in errs)
        report(ok, f"header {probe}", f"errors={errs}")
    for probe, want in SELFTEST_HEADER_SHIFT:
        errs, _, _ = run("# " + probe + "\n")
        ok = (len(errs) == 1 and "tags are not rendered in a header line" in errs[0]
              and errs[0].count("shift operator") == 1 and want in errs[0]
              and "if it is a tag" not in errs[0])
        report(ok, f"header {probe} (shift fix)", f"errors={errs}")
    errs, _, _ = run("# " + SELFTEST_HEADER_LEGACY + "\n")
    report(any("legacy" in e for e in errs), f"header {SELFTEST_HEADER_LEGACY}",
           f"errors={errs}")
    for probe in SELFTEST_HEADER_CLEAN:
        errs, _, html = run("# " + probe + "\n")
        ok = not errs and f'<h3 class="cs-h">{_esc_html(probe)}</h3>' in html
        report(ok, f"header {probe} (clean)", f"errors={errs} html={html!r}")

    print("prose that must pass unchanged:")
    for probe in SELFTEST_PROSE_CLEAN:
        errs, ansi, html = run("  " + probe + "\n")
        ok = (not errs and ansi == "  " + probe + "\r\n"
              and '<p class="cs-prose">' + _esc_html(probe) + "</p>" in html)
        report(ok, f"prose {probe}", f"errors={errs} ansi={ansi!r}")
    for probe, plain in SELFTEST_PROSE_CLEAN_TAGGED:
        errs, ansi, html = run("  " + probe + "\n")
        ok = not errs and _ansi_plain(ansi) == "  " + plain + "\r\n"
        report(ok, f"prose {probe}", f"errors={errs} ansi={ansi!r}")

    print("links to the book and the glossary (R65):")
    for probe, where, plain, part in SELFTEST_LINKS_CLEAN:
        errs, ansi, html = run("  " + probe + "\n", SELFTEST_BOOK_LINKS if where == "book" else SELFTEST_LINKS)
        ok = not errs and part in html and (plain is None or _ansi_plain(ansi) == "  " + plain + "\r\n")
        report(ok, f"{where} {probe}", f"errors={errs} ansi={ansi!r} html={html!r}")
        errs, ansi, _ = run("    " + probe + "\n", SELFTEST_BOOK_LINKS)
        # (colour tags and question links are read in code too)
        report(bool(re.search("<<(?:amber|qid)", probe)) != (_ansi_plain(ansi) == "    " + probe + "\r\n"), f"code {probe} stays as it is", f"ansi={ansi!r}")
    for probe, where in SELFTEST_LINKS_BAD:
        errs, _, _ = run("  " + probe + "\n", SELFTEST_BOOK_LINKS if where == "book" else SELFTEST_LINKS)
        report(bool(errs), f"{where} {probe} fails the build", "no error raised")

    print("unclosed tags name the <</tag>> closer:")
    for md, where in SELFTEST_UNCLOSED:
        errs, _, _ = run(md)
        ok = (len(errs) == 1 and "<</tag>>" in errs[0] and "<</amber>>" in errs[0]
              and "[/]" not in errs[0])
        report(ok, f"unclosed at {where}", f"errors={errs}")

    print("C++/CUDA/HIP content lint:")
    for probe in SELFTEST_CPP_LINT_FLAG:
        errs: list[str] = []
        warn_cpp_launch_and_shift("    " + probe + "\n", file_label="probe", errors=errs)
        report(len(errs) == 1, f"flags {probe}", f"errors={errs}")
    for probe in SELFTEST_CPP_LINT_CLEAN:
        errs = []
        warn_cpp_launch_and_shift("    " + probe + "\n", file_label="probe", errors=errs)
        report(not errs, f"clean {probe}", f"errors={errs}")

    total = (len(SELFTEST_CODE_LITERAL) + 2 + len(SELFTEST_PROSE_ERRORS)
             + len(SELFTEST_PROSE_MALFORMED) + len(SELFTEST_PROSE_CLEAN)
             + len(SELFTEST_PROSE_SHIFT) + len(SELFTEST_PROSE_QID_CASE)
             + len(SELFTEST_PROSE_FIX) + len(SELFTEST_HEADER_SHIFT)
             + len(SELFTEST_HEADER_TAGS) + 1 + len(SELFTEST_HEADER_CLEAN)
             + len(SELFTEST_PROSE_CLEAN_TAGGED) + len(SELFTEST_UNCLOSED)
             + 2 * len(SELFTEST_LINKS_CLEAN) + len(SELFTEST_LINKS_BAD)
             + len(SELFTEST_CPP_LINT_FLAG) + len(SELFTEST_CPP_LINT_CLEAN))
    print(f"\nselftest-tags: {total - failures}/{total} passed")
    return 1 if failures else 0


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(
        description="Build Ghost Training Terminal index.html from src/."
    )
    p.add_argument("--check", action="store_true", help="lint only; do not write index.html")
    p.add_argument("--migrate-tags", action="store_true",
                   help="rewrite legacy [tag]...[/] syntax to v3.10 <<tag>>...<</tag>> "
                        "syntax in every content file under src/content/. Does not "
                        "build index.html.")
    p.add_argument("--selftest-tags", action="store_true",
                   help="run the tag-parser probe cases (code-line literals, prose "
                        "errors, the C++/CUDA/HIP content lint). Does not build.")
    p.add_argument("--update-vendor-manifest", action="store_true",
                   help="rewrite vendor/MANIFEST.json (sha384 of every git-tracked file "
                        "under vendor/). Does not build.")
    p.add_argument("--dump-book", metavar="TRACK", choices=BOOKS,
                   help="print the parsed book of TRACK, or of a course such as data, as JSON, for tests/book_gate.py and "
                        "tests/answer_leak.mjs; exit 1 when it breaks a rule")
    p.add_argument("--content", metavar="DIR", type=Path,
                   help="with --dump-book: a folder with books/ and glossary/ to read instead of src/content")
    args = p.parse_args(argv)
    repo_root = Path(__file__).resolve().parent
    if args.content and not args.dump_book:
        p.error("--content needs --dump-book")
    if args.dump_book:
        return dump_book(repo_root, args.dump_book, args.content or repo_root / "src" / "content")
    if args.update_vendor_manifest:
        return update_vendor_manifest(repo_root)
    if args.selftest_tags:
        return selftest_tags()
    if args.migrate_tags:
        return migrate_tags(repo_root)
    return build(repo_root, check_only=args.check)


if __name__ == "__main__":
    sys.exit(main())
