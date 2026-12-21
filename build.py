#!/usr/bin/env python3
"""
build.py — Ghost Training Terminal content bundler.

Reads markdown content files from src/content/<track>/ and concatenates them
into index.html via src/index.template.html.

Usage:
    python build.py                 # build (write index.html, print summary)
    python build.py --check         # lint only (no write); exit 1 on warnings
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
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import json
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
# `const ASSET_V = /*@ASSET_V*/{...}/*@END_ASSET_V*/;` — rewritten with the
# content hashes of the files the page loads by URL (see stamp_asset_versions).
ASSET_V_RE = re.compile(r"/\*@ASSET_V\*/.*?/\*@END_ASSET_V\*/", re.S)
PYODIDE_VERSION_RE = re.compile(r"const PYODIDE_VERSION\s*=\s*'([0-9][0-9A-Za-z.\-]*)'")
INLINE_SCRIPT_RE = re.compile(r"<script>(.*?)</script>", re.S)
# Files referenced as `<name>?v=<hash>` by the page and sw.js. The keys go
# into ASSET_V and into the service worker's registration query.
VERSIONED_WORKERS = {"pyworker": "pyodide-worker.js", "sqlworker": "sql-worker.js",
                     "themeboot": "theme-boot.js"}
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
             or RE_OPEN_TAG_V310.match(line, i))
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
                  line_num: int, code: bool = False) -> LineRender:
    """Render a single source line's inline tags. Mutates stack across calls so
    multi-line tags work. Returns ANSI and HTML for this line.

    Only the v3.10 `<<tag>>...<</tag>>` / `<<qid:...>>` syntax is markup.
    Legacy `[tag]...[/]` is not rendered (v4.3, D28): `[` is always literal
    here, and warn_legacy_tag_usage() makes a legacy tag in prose a build
    error. `code` is True for a 4-space code line: there an unknown tag name
    (`a<<b>>c`) is literal text; in prose it is an error, and so is a
    malformed tag shape (v4.3.1, E1-2: `<<amber x`, `<amber>>`, `<</amber x`,
    `<<qid:id>`; see _malformed_tag_at).

    Note: ANSI here is the line's *interior* — caller wraps with line-edge close+reopen.
    """
    ansi_parts: list[str] = []
    html_parts: list[str] = []
    i = 0
    n = len(line)

    def literal(text: str) -> None:
        ansi_parts.append(text)
        html_parts.append(_esc_html(text))

    while i < n:
        if line[i] != "<":
            # Plain text run until the next '<'.
            j = line.find("<", i + 1)
            if j == -1:
                j = n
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
            html_parts.append(
                f'<a class="cs-qid" data-qid="{_esc_html(qid)}">{_esc_html(qid)}</a>'
            )
            i = m_qid_v.end()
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
                    errors: list[str]) -> tuple[str, str]:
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
            file_label=file_label, line_num=line_num,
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
                html_chunks.append(f'<h4 class="cs-h">{_esc_html(payload)}</h4>')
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
                    continue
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
                       errors: list[str]) -> dict:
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
        cs_text, want_html=True, file_label=str(cs_path), errors=errors,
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
            file_label=f"{tier_path}#concepts", errors=errors,
        )
        tiers[str(tier_num)] = concepts_ansi
        ex_ansis: list[str] = []
        for ei, ex_md in enumerate(example_mds, start=1):
            ex_ansi, _ = render_markdown(
                ex_md, want_html=False,
                file_label=f"{tier_path}#example-{ei}", errors=errors,
            )
            ex_ansis.append(ex_ansi)
        examples[str(tier_num)] = ex_ansis

    return {
        "cheatsheet": {"ansi": cs_ansi, "html": cs_html},
        "tiers": tiers,
        "examples": examples,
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
    """md5 of LF-normalized UTF-8 text, 12 hex chars. Normalizing line endings
    keeps the stamp identical on a Windows (autocrlf) checkout and in CI."""
    data = text.replace("\r\n", "\n").encode("utf-8")
    return hashlib.md5(data).hexdigest()[:12]


def check_template_tokens(template_text: str, *, errors: list[str]) -> None:
    """The output-stage tokens must exist exactly where build() expects them."""
    if not ASSET_V_RE.search(template_text):
        errors.append("template: missing `/*@ASSET_V*/{...}/*@END_ASSET_V*/` asset-version marker")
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


def stamp_output(template_text: str, *, asset_versions: dict[str, str]) -> str:
    """Fill the output-stage tokens: content bundle mode, asset hashes,
    Pyodide version in the CSP, and the sha256 of every inline script."""
    output = template_text.replace(PLACEHOLDER, "external")
    asset_json = json.dumps(asset_versions, sort_keys=True, separators=(",", ":"))
    output = ASSET_V_RE.sub(lambda _m: "/*@ASSET_V*/" + asset_json + "/*@END_ASSET_V*/", output, count=1)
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
    check_vendor_manifest(repo_root, errors=errors)
    check_gitattributes_binary(repo_root, errors=errors)
    helpers = (repo_root / GRADE_HELPERS_SRC).read_text(encoding="utf-8").replace("\r\n", "\n")
    template_text = paste_grade_helpers(template_text.replace("\r\n", "\n"), helpers,
                                        label="src/index.template.html", errors=errors)
    worker_src = (repo_root / JS_WORKER_SRC).read_text(encoding="utf-8").replace("\r\n", "\n")
    worker_src = paste_grade_helpers(worker_src, helpers, label=JS_WORKER_SRC.as_posix(), errors=errors)
    check_js_worker(worker_src, errors=errors)
    for name in VERSIONED_WORKERS.values():
        if not (repo_root / name).is_file():
            errors.append(f"{name}: missing (the page and sw.js load it as {name}?v=<hash>)")
    py_worker_path = repo_root / PY_WORKER
    py_worker_old = py_worker_path.read_text(encoding="utf-8").replace("\r\n", "\n")
    py_worker_new = refresh_py_worker_helpers(py_worker_old, helpers, errors=errors)
    if check_only and py_worker_new != py_worker_old:
        errors.append(f"{PY_WORKER}: grade helpers differ from {GRADE_HELPERS_SRC.as_posix()}; "
                      f"run `python build.py` to refresh them")
    bundle = {
        track: build_track_bundle(
            track, content_dir, valid_qids=valid_qids, errors=errors,
        )
        for track in TRACKS
    }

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

    # Serialize bundle. ensure_ascii so the embedded JSON only uses ASCII (matches
    # the v3.8a style which used \uNNNN escapes for ANSI).
    bundle_json = json.dumps(bundle, ensure_ascii=True, separators=(",", ":"))
    # Cheatsheet JSON is a separate file so the first prompt does not parse it.
    # The template keeps the placeholder token; replace it with `null`.
    bundle_path = repo_root / "content-bundle.js"
    bundle_js = "window.CONTENT_BUNDLE = " + bundle_json + ";\n"
    # newline="\n": on Windows the default would write CRLF, and the md5
    # printed below (computed on the LF string) would not match the file.
    bundle_path.write_text(bundle_js, encoding="utf-8", newline="\n")
    if py_worker_new != py_worker_old:
        py_worker_path.write_text(py_worker_new, encoding="utf-8", newline="\n")
    asset_versions = {"bundle": short_hash(bundle_js)}
    for key, name in VERSIONED_WORKERS.items():
        asset_versions[key] = short_hash((repo_root / name).read_text(encoding="utf-8"))
    page = inline_js_worker(template_text, worker_src)
    output = stamp_output(page, asset_versions=asset_versions)
    out_path.write_text(output, encoding="utf-8", newline="\n")

    md5 = hashlib.md5(output.encode("utf-8")).hexdigest()
    words = {
        track: sum(len(re.sub(r"\x1b\[[0-9;]*m", "", v).split())
                   for v in [bundle[track]["cheatsheet"]["ansi"],
                             *bundle[track]["tiers"].values(),
                             *(x for arr in bundle[track]["examples"].values() for x in arr)])
        for track in TRACKS
    }
    bundle_md5 = hashlib.md5(bundle_js.encode("utf-8")).hexdigest()
    print(f"Built {out_path}")
    print(f"  md5:        {md5}")
    print(f"  size:       {len(output.encode('utf-8')):,} bytes")
    print(f"  bundle:     {bundle_path.name} md5 {bundle_md5} ({len(bundle_js.encode('utf-8')):,} bytes)")
    print(f"  assets:     " + "  ".join(f"{k}={v}" for k, v in sorted(asset_versions.items())))
    for track in TRACKS:
        print(f"  {(TRACK_WORDS_LABEL[track] + ' words:'):<12}~{words[track]}")
    print(f"  warnings:   {len(errors)}")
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

    def run(md: str) -> tuple[list[str], str, str]:
        errs: list[str] = []
        warn_legacy_tag_usage(md, file_label="probe", errors=errs)
        ansi, html = render_markdown(md, want_html=True, file_label="probe", errors=errs)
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
        ok = not errs and f'<h4 class="cs-h">{_esc_html(probe)}</h4>' in html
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
    args = p.parse_args(argv)
    repo_root = Path(__file__).resolve().parent
    if args.update_vendor_manifest:
        return update_vendor_manifest(repo_root)
    if args.selftest_tags:
        return selftest_tags()
    if args.migrate_tags:
        return migrate_tags(repo_root)
    return build(repo_root, check_only=args.check)


if __name__ == "__main__":
    sys.exit(main())
