#!/usr/bin/env python3
"""
build.py — Ghost Training Terminal content bundler.

Reads markdown content files from src/content/<track>/ and concatenates them
into index.html via src/index.template.html.

Usage:
    python build.py            # build (write index.html, print summary)
    python build.py --check    # lint only (no write); exit 1 on warnings

Content file format (whole-language reference in src/content/cheatsheet-format.md):

    # Header line                       <- bold amber section header

      Two-space-indent line of prose.   <- regular paragraph
      Inline color tags: [amber]SELECT[/], [dim]aside[/], [bold]emphasis[/].
      Question references: [qid:sql_intro_03] become clickable links in panel.

          Four-space-indent line of code.   <- code block (auto-grouped)
          [amber]SELECT[/] name [amber]FROM[/] customers;

      Tags can [dim]span across
      multiple lines (v3.8b)
      with paragraph breaks in between.[/]

For tier-<rank>.md files: a horizontal rule (---) divides the concepts section
from the examples section. Examples are subdivided by top-level `# EXAMPLE N`
headings into a list of separately-renderable strings.
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import json
import re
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
TRACKS = ("sql", "python", "javascript", "rust")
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
# During the v3.10 sprint the parser accepts BOTH syntaxes (MIXED mode), and
# a per-file lint warns whenever legacy `[tag]` syntax appears so authors can
# migrate file-by-file. The `--migrate-tags` tool walks every content file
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

# Token regexes for inline parsing — both syntaxes.
# Legacy open-tag requires 3+ lowercase chars (carries forward the v3.8a rule
# that prevented `obj[i]` from being misread as a tag); kept for back-compat
# during the migration window.
RE_OPEN_TAG_LEGACY = re.compile(r"\[([a-z]{3,})\]")
RE_CLOSE_TAG_LEGACY = re.compile(r"\[/\]")
RE_QID_LEGACY = re.compile(r"\[qid:([a-z0-9_]+)\]")

# v3.10 syntax. Open: `<<TAG>>`. Close: `<</TAG>>` with the matching name —
# unambiguous closer that doesn't depend on stack inspection. The 1+ chars
# rule for the tag name is fine because the leading `<<` is itself distinctive
# (no JS/Rust/Python identifier syntax produces a `<<` digram).
RE_OPEN_TAG_V310 = re.compile(r"<<([a-z]+)>>")
RE_CLOSE_TAG_V310 = re.compile(r"<</([a-z]+)>>")
RE_QID_V310 = re.compile(r"<<qid:([a-z0-9_]+)>>")


# --------------------------------------------------------------------------------------
# Inline parser. Walks a stream of source characters maintaining a tag stack so that
# tags can span across line boundaries (v3.8b infra fix #1).
#
# Rendering model:
#   - ANSI: at every line break we emit the close codes for any currently-open tags
#     and re-emit the open codes at the start of the next line. This keeps terminals
#     that reset SGR on newline (some xterm modes) rendering consistently.
#   - HTML: spans stay open across line breaks. We close them only when [/] is seen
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


def render_inline(line: str, stack: TagStack, *, errors: list[str], file_label: str,
                  line_num: int) -> LineRender:
    """Render a single source line's inline tags. Mutates stack across calls so
    multi-line tags work. Returns ANSI and HTML for this line.

    Recognises BOTH the v3.10 `<<tag>>...<</tag>>` syntax and the legacy
    `[tag]...[/]` syntax during the migration window. Legacy usage is
    surfaced through warn_legacy_tag_usage() which scans the raw markdown
    for legacy tokens and emits warnings/errors per TAG_LEGACY_MODE — the
    parser here just renders both forms identically and records nothing.

    Note: ANSI here is the line's *interior* — caller wraps with line-edge close+reopen.
    """
    ansi_parts: list[str] = []
    html_parts: list[str] = []
    i = 0
    n = len(line)

    def _next_token_pos(start: int) -> int:
        """Return index of the next character that could start a token: either
        '[' or '<'. Returns n if no more tokens."""
        nb = line.find("[", start)
        nl = line.find("<", start)
        if nb == -1: nb = n
        if nl == -1: nl = n
        return min(nb, nl)

    while i < n:
        if line[i] not in ("[", "<"):
            # Plain text run until next potential token start.
            j = _next_token_pos(i + 1)
            chunk = line[i:j]
            ansi_parts.append(chunk)
            html_parts.append(_esc_html(chunk))
            i = j
            continue

        # Try v3.10 syntax first: `<</tag>>`, `<<qid:...>>`, `<<tag>>`.
        if line[i] == "<":
            m_close_v = RE_CLOSE_TAG_V310.match(line, i)
            if m_close_v:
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

            m_qid_v = RE_QID_V310.match(line, i)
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
                    errors.append(
                        f"{file_label}:{line_num}: unknown tag <<{tag}>> "
                        f"(valid: {', '.join(sorted(VALID_TAGS))})"
                    )
                    ansi_parts.append(m_open_v.group(0))
                    html_parts.append(_esc_html(m_open_v.group(0)))
                    i = m_open_v.end()
                    continue
                stack.push(tag)
                ansi_parts.append(ANSI_OPEN[tag])
                html_parts.append(f'<span class="{HTML_CLASS[tag]}">')
                i = m_open_v.end()
                continue

            # A '<' that isn't part of any v3.10 token — pass through.
            ansi_parts.append("<")
            html_parts.append(_esc_html("<"))
            i += 1
            continue

        # line[i] == "[" — try legacy syntax: [/], [qid:...], [tag].
        m_close = RE_CLOSE_TAG_LEGACY.match(line, i)
        if m_close:
            popped = stack.pop()
            if popped is None:
                errors.append(
                    f"{file_label}:{line_num}: stray [/] with no matching [tag]"
                )
            else:
                ansi_parts.append(ANSI_CLOSE[popped])
                html_parts.append("</span>")
            i = m_close.end()
            continue

        m_qid = RE_QID_LEGACY.match(line, i)
        if m_qid:
            qid = m_qid.group(1)
            ansi_parts.append("\x1b[34m\x1b[4m" + qid + "\x1b[24m\x1b[39m")
            html_parts.append(
                f'<a class="cs-qid" data-qid="{_esc_html(qid)}">{_esc_html(qid)}</a>'
            )
            i = m_qid.end()
            continue

        m_open = RE_OPEN_TAG_LEGACY.match(line, i)
        if m_open:
            tag = m_open.group(1)
            if tag not in VALID_TAGS:
                errors.append(
                    f"{file_label}:{line_num}: unknown tag [{tag}] "
                    f"(valid: {', '.join(sorted(VALID_TAGS))})"
                )
                ansi_parts.append(m_open.group(0))
                html_parts.append(_esc_html(m_open.group(0)))
                i = m_open.end()
                continue
            stack.push(tag)
            ansi_parts.append(ANSI_OPEN[tag])
            html_parts.append(f'<span class="{HTML_CLASS[tag]}">')
            i = m_open.end()
            continue

        # A '[' that isn't part of any pattern — pass through.
        ansi_parts.append("[")
        html_parts.append("[")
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
    <pre class="cs-code"><code>...</code></pre> block per consecutive run.

    Inline tags can span multiple source lines (v3.8b infra fix #1). On every
    \\r\\n boundary the ANSI emits the close-codes for any still-open tags and
    re-emits the open-codes at the start of the next line, so terminal SGR
    state is always sane after a newline. HTML spans simply stay open across
    lines until [/] is reached.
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
            html_chunks.append('<pre class="cs-code"><code>'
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
                    f"{stack.depth} inline tag(s) still open — did you forget [/]?"
                )
                while stack.depth:
                    stack.pop()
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
                file_label=file_label, line_num=idx,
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
            f"Add [/] to balance."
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
    them. `[/]` is detected directly. `[qid:...]` is detected directly.
    """
    if TAG_LEGACY_MODE == "off":
        return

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
QID_TRACK_PREFIX = {"sql_": "sql", "py_": "python", "js_": "javascript", "rs_": "rust"}
HINT_LADDER_LEN = 3  # nudge, concept, near-miss
QUESTION_TAGS_RANGE = (1, 3)
_QID_RE = re.compile(r"""["']?id["']?\s*:\s*["']([a-z0-9_]+)["']""")
_QTAGS_RE = re.compile(r"""(?<![\w"'])(?:"tags"|'tags'|tags)\s*:\s*(?=\[)""")
_QHINTS_RE = re.compile(r"""(?<![\w"'])(?:"hints"|'hints'|hints)\s*:\s*(?=\[)""")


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
    q_end = template_text.find(RUST_QS_END, q_start)
    q_end = len(template_text) if q_end < 0 else q_end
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

    Matches both the legacy bare-key single-quote form used by SQL/Python/JS
    (`id:'sql_intro_01'`) AND the Rust questions' quoted-key double-quote form
    (`"id":"rs_intro_01"`). The optional quotes around the `id` key plus either
    quote style on the value cover both; without this the 50 Rust qids would be
    invisible to `warn_unknown_qids`, so any `<<qid:rs_...>>` reference in Rust
    content would be flagged as unknown."""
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
    check_template_tokens(template_text, errors=errors)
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
    sql_words = sum(len(re.sub(r"\x1b\[[0-9;]*m", "", v).split())
                    for v in [bundle["sql"]["cheatsheet"]["ansi"],
                              *bundle["sql"]["tiers"].values(),
                              *(s for arr in bundle["sql"]["examples"].values() for s in arr)])
    py_words = sum(len(re.sub(r"\x1b\[[0-9;]*m", "", v).split())
                   for v in [bundle["python"]["cheatsheet"]["ansi"],
                             *bundle["python"]["tiers"].values(),
                             *(s for arr in bundle["python"]["examples"].values() for s in arr)])
    js_words = sum(len(re.sub(r"\x1b\[[0-9;]*m", "", v).split())
                   for v in [bundle["javascript"]["cheatsheet"]["ansi"],
                             *bundle["javascript"]["tiers"].values(),
                             *(s for arr in bundle["javascript"]["examples"].values() for s in arr)])
    rust_words = sum(len(re.sub(r"\x1b\[[0-9;]*m", "", v).split())
                     for v in [bundle["rust"]["cheatsheet"]["ansi"],
                               *bundle["rust"]["tiers"].values(),
                               *(s for arr in bundle["rust"]["examples"].values() for s in arr)])
    bundle_md5 = hashlib.md5(bundle_js.encode("utf-8")).hexdigest()
    print(f"Built {out_path}")
    print(f"  md5:        {md5}")
    print(f"  size:       {len(output):,} bytes")
    print(f"  bundle:     {bundle_path.name} md5 {bundle_md5} ({len(bundle_js):,} bytes)")
    print(f"  assets:     " + "  ".join(f"{k}={v}" for k, v in sorted(asset_versions.items())))
    print(f"  sql words:  ~{sql_words}")
    print(f"  py words:   ~{py_words}")
    print(f"  js words:   ~{js_words}")
    print(f"  rust words: ~{rust_words}")
    print(f"  warnings:   {len(errors)}")
    return 1 if errors else 0


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(
        description="Build Ghost Training Terminal index.html from src/."
    )
    p.add_argument("--check", action="store_true", help="lint only; do not write index.html")
    p.add_argument("--migrate-tags", action="store_true",
                   help="rewrite legacy [tag]...[/] syntax to v3.10 <<tag>>...<</tag>> "
                        "syntax in every content file under src/content/. Does not "
                        "build index.html.")
    args = p.parse_args(argv)
    repo_root = Path(__file__).resolve().parent
    if args.migrate_tags:
        return migrate_tags(repo_root)
    return build(repo_root, check_only=args.check)


if __name__ == "__main__":
    sys.exit(main())
