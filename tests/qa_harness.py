#!/usr/bin/env python3
"""tests/qa_harness.py - v4.0 Stage 2 QA harness for the Rust pattern-match grader.

Reads Rust question definitions from src/index.template.html, runs each
question's qa.accept and qa.reject test cases through a Python port of
RustEngine's grading logic, and reports per-question and aggregate results.

The Python grader here MUST stay in sync with the JS RustEngine class in
src/index.template.html. Any change to one is a change to both.

Exit code: 0 if every accept passes, every reject produces a failure
detail containing the expected substring, and the feedback-leak check
finds nothing. 1 otherwise.

Feedback-leak check (v4.3, spec 4.1): no failure detail may contain a
question's key (`structure`, whitespace removed), any `structure_alts` entry
or any qa accept. Inputs: every qa reject, every tests/rust_variants.py case,
and seeded fuzz built from each question's own key, accepts and rejects.

SQL technique checks (v4.4.0, E3-4): an SQL question may carry
`required: {pattern, label, why}`; SqlEngine.techniqueMiss rejects an answer
whose rows match but whose query (comments, strings and quoted identifiers
blanked) lacks the case-insensitive pattern. The Python port below mirrors
it, and runs each such question's qa cases against the seeded schema with
the page's own SQLite (rows compared like SqlEngine._compare), so a
reject proves it returns the right rows. Their counts join the TOTAL line.

Usage: python3 tests/qa_harness.py                  # qa cases + leak check
       python3 tests/qa_harness.py --feedback-leak  # leak check only
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path


# ============================================================
# Python port of RustEngine grading logic.
# Mirror of the JS implementation in src/index.template.html.
# ============================================================

WORD_RE = re.compile(r"[A-Za-z0-9_']")
IDENT_RE = re.compile(r"[A-Za-z_]")
IDENT_CONT_RE = re.compile(r"[A-Za-z0-9_]")


def _copy_string(s, i):
    """Copy a double-quoted string starting at i. Returns (text, new_index)."""
    n = len(s)
    j = i + 1
    while j < n and s[j] != '"':
        if s[j] == '\\' and j + 1 < n:
            j += 2
        else:
            j += 1
    if j < n:
        j += 1
    return s[i:j], j


def _copy_raw_string(s, i):
    """Copy a raw string r\"...\" or r#\"...\"# starting at i, if one is there.
    Returns (text, new_index) or None."""
    n = len(s)
    if i >= n or s[i] != 'r':
        return None
    hashes = 0
    j = i + 1
    while j < n and s[j] == '#':
        hashes += 1
        j += 1
    if j >= n or s[j] != '"':
        return None
    j += 1
    closer = '"' + ('#' * hashes)
    end = s.find(closer, j)
    if end < 0:
        return s[i:], n
    end += len(closer)
    return s[i:end], end


def strip_comments(s):
    """Remove // and /* */ comments outside string and char literals.
    A space replaces a block comment so adjacent tokens do not glue together.
    """
    if s is None:
        return ''
    s = str(s)
    n = len(s)
    out = []
    i = 0
    while i < n:
        c = s[i]
        raw = _copy_raw_string(s, i)
        if raw is not None and (i == 0 or not IDENT_CONT_RE.match(s[i - 1])):
            out.append(raw[0])
            i = raw[1]
            continue
        if c == '"':
            text, i = _copy_string(s, i)
            out.append(text)
            continue
        if c == "'":
            # Char literal 'x' or '\\n'. Lifetimes stay as a single apostrophe.
            if i + 3 < n and s[i + 1] == '\\' and s[i + 3] == "'":
                out.append(s[i:i + 4])
                i += 4
                continue
            if i + 2 < n and s[i + 1] != "'" and s[i + 1] != '\\' and s[i + 2] == "'":
                out.append(s[i:i + 3])
                i += 3
                continue
            out.append(c)
            i += 1
            continue
        if c == '/' and i + 1 < n and s[i + 1] == '/':
            i += 2
            while i < n and s[i] != '\n':
                i += 1
            continue
        if c == '/' and i + 1 < n and s[i + 1] == '*':
            # Block comments nest; an open one stays in the text as `/*`.
            end = _comment_end(s, i)
            out.append(' /*' if end < 0 else ' ')
            i = n if end < 0 else end
            continue
        out.append(c)
        i += 1
    return ''.join(out)


def _comment_end(s, i):
    depth = 0
    while i + 1 < len(s):
        if s.startswith('/*', i):
            depth += 1
            i += 2
        elif s.startswith('*/', i):
            depth -= 1
            i += 2
            if not depth:
                return i
        else:
            i += 1
    return -1


def _split_token(out, prev, s, j):
    """Mirrors RustEngine._splitToken: white space inside one sign or number."""
    nxt = s[j] if j < len(s) else ''
    after = s[j + 1] if j + 1 < len(s) else ''
    if prev == ':':
        return nxt == ':' and after != ':'
    if nxt == '=':
        return prev != '' and prev in '=!<+-*/%^&|' and after not in ('=', '>')
    if nxt == '>':
        return prev in ('-', '=')
    if prev == '.':
        if not _digit(nxt):
            return False
    elif not (nxt == '.' and _digit(prev) and _digit(after)):
        return False
    tail = ''.join(out[-40:])
    return re.search(r'(^|[^A-Za-z0-9_.])[0-9][0-9_]*' + (r'\.' if prev == '.' else '') + r'\Z', tail) is not None


def normalize(s):
    """Strip comments, then pass 1: identify string/char literal ranges.
    Pass 2: emit char-by-char, preserving literal interiors and
    collapsing/dropping whitespace outside literals per the locked design.
    Lifetime apostrophes ('a, 'static) are part of the surrounding token,
    not a literal delimiter.
    """
    if s is None:
        return ''
    s = strip_comments(str(s))
    n = len(s)
    literals = []
    i = 0
    while i < n:
        c = s[i]
        if c == '"':
            j = i + 1
            while j < n and s[j] != '"':
                if s[j] == '\\' and j + 1 < n:
                    j += 2
                else:
                    j += 1
            if j < n:
                j += 1
            literals.append((i, j))
            i = j
            continue
        if c == 'r' and i + 1 < n and s[i + 1] == '"':
            j = i + 2
            while j < n and s[j] != '"':
                j += 1
            if j < n:
                j += 1
            literals.append((i, j))
            i = j
            continue
        if c == "'":
            if i + 3 < n and s[i + 1] == '\\' and s[i + 3] == "'":
                literals.append((i, i + 4))
                i += 4
                continue
            if i + 2 < n and s[i + 1] != "'" and s[i + 1] != '\\' and s[i + 2] == "'":
                literals.append((i, i + 3))
                i += 3
                continue
            i += 1
            continue
        i += 1

    out = []
    li = 0
    i = 0
    while i < n:
        if li < len(literals) and i == literals[li][0]:
            out.append(s[literals[li][0]:literals[li][1]])
            i = literals[li][1]
            li += 1
            continue
        c = s[i]
        if c.isspace():
            j = i + 1
            while j < n and s[j].isspace():
                j += 1
            prev = out[-1][-1] if out else ''
            nxt = s[j] if j < n else ''
            if (WORD_RE.match(prev) and WORD_RE.match(nxt)) or _split_token(out, prev, s, j):
                out.append(' ')
            i = j
            continue
        out.append(c)
        i += 1
    result = ''.join(out)
    masked, lits = mask_literals(result)
    return unmask_literals(_last_commas(masked), lits).strip()



# ============================================================
# Canonicalisation (v4.0.6). Both the learner's answer and the canonical
# structure go through the same passes, so a rule can never loosen one
# side only. Every pass works on normalize()d text with string and char
# literals masked out, so braces and keywords inside strings are inert.
# ============================================================

MASK_OPEN = '\x01'
MASK_CLOSE = '\x02'
MASK_BASE = 0xE000
ID_CHARS = set('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_$')


def _alpha(c):
    return c != '' and (('a' <= c <= 'z') or ('A' <= c <= 'Z'))


def _digit(c):
    return c != '' and '0' <= c <= '9'


def _idch(c):
    return c != '' and c in ID_CHARS


def mask_literals(s):
    """Replace string/char literals with opaque 3-char tokens. Returns
    (masked_text, literals)."""
    lits = []
    out = []
    n = len(s)
    i = 0
    while i < n:
        c = s[i]
        if c == 'r' and (i == 0 or not _idch(s[i - 1])):
            raw = _copy_raw_string(s, i)
            if raw is not None:
                lits.append(raw[0])
                out.append(MASK_OPEN + chr(MASK_BASE + len(lits) - 1) + MASK_CLOSE)
                i = raw[1]
                continue
        if c == '"':
            text, i = _copy_string(s, i)
            lits.append(text)
            out.append(MASK_OPEN + chr(MASK_BASE + len(lits) - 1) + MASK_CLOSE)
            continue
        if c == "'":
            if i + 3 < n and s[i + 1] == '\\' and s[i + 3] == "'":
                lits.append(s[i:i + 4])
                out.append(MASK_OPEN + chr(MASK_BASE + len(lits) - 1) + MASK_CLOSE)
                i += 4
                continue
            if i + 2 < n and s[i + 1] != "'" and s[i + 1] != '\\' and s[i + 2] == "'":
                lits.append(s[i:i + 3])
                out.append(MASK_OPEN + chr(MASK_BASE + len(lits) - 1) + MASK_CLOSE)
                i += 3
                continue
        out.append(c)
        i += 1
    return ''.join(out), lits


def unmask_literals(s, lits):
    out = []
    i = 0
    n = len(s)
    while i < n:
        if s[i] == MASK_OPEN and i + 2 < n and s[i + 2] == MASK_CLOSE:
            out.append(lits[ord(s[i + 1]) - MASK_BASE])
            i += 3
            continue
        out.append(s[i])
        i += 1
    return ''.join(out)


def _close_idx(s, i):
    """s[i] is ( [ or {. Index of the matching closer, or -1."""
    depth = 0
    n = len(s)
    j = i
    while j < n:
        c = s[j]
        if c in '([{':
            depth += 1
        elif c in ')]}':
            depth -= 1
            if depth == 0:
                return j
            if depth < 0:
                return -1
        j += 1
    return -1


def _open_idx(s, j):
    """s[j] is ) ] or }. Index of the matching opener, or -1."""
    depth = 0
    i = j
    while i >= 0:
        c = s[i]
        if c in ')]}':
            depth += 1
        elif c in '([{':
            depth -= 1
            if depth == 0:
                return i
        i -= 1
    return -1


def _angle_close(s, i):
    """s[i] is '<' opening a generic list. Index of the matching '>' or -1.
    The '>' of '->' is not a closer."""
    depth = 0
    n = len(s)
    j = i
    while j < n:
        c = s[j]
        if c == '<':
            depth += 1
        elif c == '>' and not (j > 0 and s[j - 1] == '-'):
            depth -= 1
            if depth == 0:
                return j
        elif c in ';{}':
            return -1
        j += 1
    return -1


def _split_top(s, sep, angles=False):
    parts = []
    depth = 0
    start = 0
    n = len(s)
    for i in range(n):
        c = s[i]
        if c in '([{':
            depth += 1
        elif c in ')]}':
            depth -= 1
        elif angles and c == '<':
            depth += 1
        elif angles and c == '>' and not (i > 0 and s[i - 1] == '-'):
            depth -= 1
        elif c == sep and depth == 0:
            parts.append(s[start:i])
            start = i + 1
    parts.append(s[start:])
    return parts


def _top_colon(s):
    """Index of the first depth-0 single ':' (not part of '::'), or -1."""
    depth = 0
    n = len(s)
    for i in range(n):
        c = s[i]
        if c in '([{<':
            depth += 1
        elif c in ')]}':
            depth -= 1
        elif c == '>' and not (i > 0 and s[i - 1] == '-'):
            depth -= 1
        elif c == ':' and depth == 0:
            if (i + 1 < n and s[i + 1] == ':') or (i > 0 and s[i - 1] == ':'):
                continue
            return i
    return -1


def _is_assign_eq(s, i):
    """s[i] == '=' and it is an assignment (=, +=, ...), not ==, =>, <=, >=, !=."""
    if s[i] != '=':
        return False
    nxt = s[i + 1] if i + 1 < len(s) else ''
    prv = s[i - 1] if i > 0 else ''
    if nxt in ('=', '>'):
        return False
    if prv in ('=', '!', '<', '>'):
        return False
    return True


def _top_assign(s, start=0):
    """First depth-0 assignment '=' at or after start, or -1. Stops at a
    depth-0 ';'."""
    depth = 0
    n = len(s)
    i = start
    while i < n:
        c = s[i]
        if c in '([{':
            depth += 1
        elif c in ')]}':
            depth -= 1
            if depth < 0:
                return -1
        elif c == ';' and depth == 0:
            return -1
        elif c == '=' and depth == 0 and _is_assign_eq(s, i):
            return i
        i += 1
    return -1


def _let_eq(s, start):
    """In a `let` header, the depth-0 '=' that starts the initializer, or -1.
    Angle brackets count as nesting here (a pattern or type holds no
    comparison), so `Vec<Box<T>>=v` is read correctly."""
    depth = 0
    n = len(s)
    i = start
    while i < n:
        c = s[i]
        if c in '([{<':
            depth += 1
        elif c in ')]}':
            depth -= 1
            if depth < 0:
                return -1
        elif c == '>' and not (i > 0 and s[i - 1] == '-'):
            depth -= 1
        elif c == ';' and depth == 0:
            return -1
        elif c == '=' and depth == 0 and s[i + 1:i + 2] not in ('=', '>'):
            return i
        i += 1
    return -1


def _stmt_end(s, i):
    """From i, index of the depth-0 ';' ending the statement, or of the '}'
    closing the enclosing block, or len(s)."""
    depth = 0
    n = len(s)
    j = i
    while j < n:
        c = s[j]
        if c in '([{':
            depth += 1
        elif c in ')]}':
            depth -= 1
            if depth < 0:
                return j
        elif c == ';' and depth == 0:
            return j
        j += 1
    return n


def _kw_at(s, i, kw):
    """True when keyword kw starts at i on identifier boundaries."""
    if not s.startswith(kw, i):
        return False
    if i > 0 and _idch(s[i - 1]):
        return False
    j = i + len(kw)
    return not (j < len(s) and _idch(s[j]))


def _strip_use(s):
    out = []
    i = 0
    n = len(s)
    while i < n:
        at_stmt = i == 0 or s[i - 1] in ';{}'
        if at_stmt and (_kw_at(s, i, 'use') or (_kw_at(s, i, 'pub') and s.startswith('pub use ', i))):
            end = s.find(';', i)
            if end >= 0 and _RE_USE.match(s[i:end]) and not _RE_USE_BAD.match(s[i:end]) and not _kw_at(s, end + 1, 'else'):
                i = end + 1
                continue
        out.append(s[i])
        i += 1
    return ''.join(out)


# Mirrors RustEngine._attrOk and its statics: attributes that change nothing.
_LIT = '\x01[^\x01\x02]\x02'
_PUB = r'^(pub(\([^()]*\))? ?)?'
_RE_ITEM = re.compile(_PUB + r'(const|async|unsafe|extern|fn|struct|enum|trait|type|static|mod|impl)(?![A-Za-z0-9_$])')
_RE_FN = re.compile(_PUB + r'(const )?(async )?(unsafe )?(extern ?(' + _LIT + r')? ?)?fn ')
_RE_DATA = re.compile(_PUB + r'(struct|enum) ')
_RE_USE = re.compile(r'^(pub(\([^()]*\))? )?use ?(((::)?(std|core)|crate|self|super)::|[A-Z]\w*::)([a-zA-Z_]\w*::)*([a-zA-Z_]\w*( as \w+)?|\*|\{[\w:{},* ]+\})\Z', re.ASCII)
_RE_USE_BAD = re.compile(r'^(?!.*\brc::(\{[^}]*)?\bRc\b).*\bRc\b|^(?!.*\bsync::(\{[^}]*)?\bArc\b).*\bArc\b|.*[{,],')
_RE_KEYWORD = re.compile(r'^(as|async|await|break|const|continue|crate|dyn|else|enum|extern|false|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|[sS]elf|static|struct|super|trait|true|type|unsafe|use|where|while|_)\Z')
_RE_LINT = re.compile(r'^(allow|warn|expect)\((.*)\)\Z')
_RE_LINT_NAME = re.compile(r'^[a-z_][a-z0-9_]*(::[a-z_][a-z0-9_]*)?\Z')
_RE_FIELD = re.compile(_PUB + r'[a-z_][a-z0-9_]*:(?!:)')
_RE_FN_ATTR = re.compile(r'^(inline(\((always|never)\))?|cold|no_mangle|unsafe\(no_mangle\))\Z')
_DERIVES = {'Debug': '', 'Clone': '', 'Default': '', 'Hash': '', 'PartialEq': '', 'Copy': 'Clone', 'Eq': 'PartialEq',
            'PartialOrd': 'PartialEq', 'Ord': 'Eq,PartialOrd'}


def _attr_at(s, i):
    inner = s.startswith('#![', i)
    if not inner and not s.startswith('#[', i):
        return None
    b = i + (2 if inner else 1)
    e = _close_idx(s, b)
    return (e + 1, s[b + 1:e], inner) if e > 0 else None


def _attr_ok(body, nxt, prev, inner):
    lint = _RE_LINT.match(body)
    if lint:
        names = lint.group(2).split(',')
        if len(names) > 1 and re.match(r'^reason=' + _LIT + r'\Z', names[-1]):
            names.pop()
        if not all(_RE_LINT_NAME.match(x) for x in names):
            return False
        return bool(inner or nxt.startswith('let ') or _RE_ITEM.match(nxt)
                    or (prev != '' and prev in '{,(' and _RE_FIELD.match(nxt)))
    if inner:
        return False
    if body == 'rustfmt::skip':
        return bool(nxt.startswith('let ') or _RE_ITEM.match(nxt))
    if re.match(r'^doc=' + _LIT + r'\Z', body) or body == 'deprecated':
        return bool(_RE_ITEM.match(nxt))
    if _RE_FN_ATTR.match(body):
        return bool(_RE_FN.match(nxt))
    if body == 'must_use':
        return bool(nxt.startswith('let ') or _RE_FN.match(nxt) or _RE_DATA.match(nxt))
    if body in ('non_exhaustive', 'repr(C)'):
        return bool(_RE_DATA.match(nxt))
    dv = re.match(r'^derive\(([A-Za-z,]*)\)\Z', body)
    if not dv or not _RE_DATA.match(nxt):
        return False
    has = dv.group(1).split(',')
    return len(set(has)) == len(has) and all(
        x in _DERIVES and (not _DERIVES[x] or all(y in has for y in _DERIVES[x].split(','))) for x in has)


def _attrs(s):
    """[text without the attributes that change nothing, the first one that stays or '']."""
    out = ''
    bad = ''
    i = 0
    top = True
    while i < len(s):
        at = _attr_at(s, i) if s[i] == '#' else None
        if not at:
            out += s[i]
            i += 1
            top = False
            continue
        end, body, inner = at
        j = end
        nx = _attr_at(s, j)
        while nx:
            j = nx[0]
            nx = _attr_at(s, j)
        prev = out[-1:]
        place = top if inner else (prev == '' or prev in ';{},(')
        if place and _attr_ok(body, s[j:j + 200], prev, inner):
            i = end
            if not inner:
                top = False
            continue
        if not bad:
            bad = s[i:end]
        out += s[i:end]
        i = end
        top = False
    return out, bad


def _strip_attrs(s):
    return _attrs(s)[0]


def refused(norm):
    """Mirrors RustEngine._refused."""
    m, lits = mask_literals(norm)
    if m.endswith('/*'):
        return 'the comment that starts with `/*` never ends: close it with `*/`'
    bad = _attrs(_strip_use(m))[1]
    return '`' + truncate(unmask_literals(bad, lits), 40) + '` does not belong here: leave it out' if bad else ''


_RE_TRAIT_HDR = re.compile(r"^(pub(\([^)]*\))? ?)?(unsafe )?trait\b")
_RE_IMPL_HDR = re.compile(r"^(unsafe )?impl\b")
_RE_FOR = re.compile(r"(?<![A-Za-z0-9_$])for(?![A-Za-z0-9_$])")


_RE_PUB = re.compile(r'pub(\((crate|self|super|in [\w:]+)\))? ?', re.ASCII)


def _pub_ok(s, i, last, ctx):
    prev = s[i - 1] if i > 0 else ''
    w = s[i:i + 200]
    end = _RE_PUB.match(w).end()
    nxt = s[i + end:i + end + 200]
    if ctx == 'struct':
        return prev in ('{', ',') and re.match(r'[a-z_][A-Za-z0-9_]*:(?!:)', nxt) is not None
    if ctx != 'other':
        return False
    if prev in ('(', ',') and re.match(r'struct\b[^(]*\(', s[last:i]):
        return True
    return (prev == '' or prev in ';{}') and _RE_ITEM.match(nxt) is not None and not re.match(r'(pub|impl)\b', nxt)


def _strip_pub(s):
    """Drop `pub` / `pub(crate)` in front of an item or a struct field, never
    inside a trait or a trait-impl body. `pub let` stays."""
    out = []
    stack = []
    last = 0
    i = 0
    n = len(s)
    while i < n:
        c = s[i]
        if c == '{':
            hdr = s[last:i]
            if _RE_TRAIT_HDR.match(hdr):
                stack.append('trait')
            elif _RE_IMPL_HDR.match(hdr) and _RE_FOR.search(hdr):
                stack.append('timpl')
            elif re.match(r'^(pub(\([^)]*\))? ?)?struct\b', hdr):
                stack.append('struct')
            else:
                stack.append('other')
            last = i + 1
        elif c == '}':
            if stack:
                stack.pop()
            last = i + 1
        elif c == ';':
            last = i + 1
        elif _kw_at(s, i, 'pub') and _pub_ok(s, i, last, stack[-1] if stack else 'other'):
            j = i + _RE_PUB.match(s[i:i + 200]).end()
            if last == i:
                last = j
            i = j
            continue
        out.append(c)
        i += 1
    return ''.join(out)


FMT_MACROS = {'println': 0, 'print': 0, 'eprintln': 0, 'eprint': 0,
              'format': 0, 'panic': 0, 'write': 1, 'writeln': 1}
_RE_IDENT_FULL = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*$")
_RE_NAMED_ARG = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*=")


def _rewrite_fmt_args(args, fi, lits):
    if len(args) <= fi:
        return None
    fmt = args[fi]
    if not (len(fmt) == 3 and fmt[0] == MASK_OPEN and fmt[2] == MASK_CLOSE):
        return None
    lit = lits[ord(fmt[1]) - MASK_BASE]
    if not (lit.startswith('"') and lit.endswith('"') and len(lit) >= 2):
        return None
    body = lit[1:-1]
    explicit = args[fi + 1:]
    for a in explicit:
        if _RE_NAMED_ARG.match(a) and not a[a.index('=') + 1:].startswith('='):
            return None
    pieces = []
    new_args = []
    pos = 0
    j = 0
    m = len(body)
    while j < m:
        ch = body[j]
        if ch == '{':
            if j + 1 < m and body[j + 1] == '{':
                pieces.append('{{')
                j += 2
                continue
            k = body.find('}', j)
            if k < 0:
                return None
            inner = body[j + 1:k]
            ci = inner.find(':')
            name = inner if ci < 0 else inner[:ci]
            spec = '' if ci < 0 else inner[ci:]
            if '$' in spec:
                return None
            if name == '':
                if pos >= len(explicit):
                    return None
                new_args.append(explicit[pos])
                pos += 1
            elif _RE_IDENT_FULL.match(name):
                new_args.append(name)
            else:
                return None
            pieces.append('{' + spec + '}')
            j = k + 1
            continue
        if ch == '}':
            if j + 1 < m and body[j + 1] == '}':
                pieces.append('}}')
                j += 2
                continue
            return None
        if ch == '\\' and j + 1 < m:
            pieces.append(body[j:j + 2])
            j += 2
            continue
        pieces.append(ch)
        j += 1
    if pos != len(explicit):
        return None
    lits.append('"' + ''.join(pieces) + '"')
    tok = MASK_OPEN + chr(MASK_BASE + len(lits) - 1) + MASK_CLOSE
    return args[:fi] + [tok] + new_args


def _inline_format_args(s, lits):
    """println!("{c}") and println!("{}", c) become the same text."""
    out = []
    i = 0
    n = len(s)
    while i < n:
        if (i == 0 or not _idch(s[i - 1])) and _alpha(s[i]):
            j = i
            while j < n and _idch(s[j]):
                j += 1
            name = s[i:j]
            if name in FMT_MACROS and s.startswith('!(', j):
                p = j + 1
                q = _close_idx(s, p)
                if q > 0:
                    args = _split_top(s[p + 1:q], ',')
                    new = _rewrite_fmt_args(args, FMT_MACROS[name], lits)
                    if new is not None:
                        out.append(name + '!(' + ','.join(new) + ')')
                        i = q + 1
                        continue
            out.append(name)
            i = j
            continue
        out.append(s[i])
        i += 1
    return ''.join(out)


_RE_TURBO_METHOD = re.compile(r"\.(sum|product|collect|parse)$")
_RE_TURBO_PATH = re.compile(r"^([A-Z][A-Za-z0-9_]*)::<")


def _lift_one_let(stmt):
    body = stmt[4:]
    eq = _let_eq(body, 0)
    if eq < 0:
        return stmt
    lhs = body[:eq]
    init = body[eq + 1:]
    c = _top_colon(lhs)
    pat = lhs if c < 0 else lhs[:c]
    ann = None if c < 0 else lhs[c + 1:]
    new_t = None
    new_init = None
    k = init.rfind('::<')
    if k > 0 and _RE_TURBO_METHOD.search(init[:k]):
        ga = _angle_close(init, k + 2)
        if ga > 0:
            rest = init[ga + 1:]
            method = _RE_TURBO_METHOD.search(init[:k]).group(1)
            if rest == '()' or (method == 'parse' and rest == '()?'):
                new_t = init[k + 3:ga]
                new_init = init[:k] + rest
    if new_t is None:
        m = _RE_TURBO_PATH.match(init)
        if m:
            lt = len(m.group(1)) + 2
            ga = _angle_close(init, lt)
            if ga > 0 and init.startswith('::', ga + 1):
                new_t = m.group(1) + init[lt:ga + 1]
                new_init = m.group(1) + init[ga + 1:]
    if new_t is None:
        return stmt
    if ann is None:
        return 'let ' + pat + ':' + new_t + '=' + new_init
    # Keep the more specific of the two: `let v: _ = it.collect::<Vec<i32>>()`
    # reads as `let v: Vec<i32> = it.collect()`.
    if type_match(ann, new_t):
        return 'let ' + pat + ':' + new_t + '=' + new_init
    if type_match(new_t, ann):
        return 'let ' + pat + ':' + ann + '=' + new_init
    return stmt


def _lift_turbofish(s):
    """`let t = it.sum::<i32>();` reads as `let t: i32 = it.sum();`, and
    `Vec::<i32>::new()` as a `Vec<i32>` annotation."""
    out = []
    i = 0
    n = len(s)
    while i < n:
        if _kw_at(s, i, 'let') and i + 3 < n and s[i + 3] == ' ':
            prev2 = s[max(0, i - 3):i]
            prev5 = s[max(0, i - 6):i]
            if prev2 != 'if ' and prev5 != 'while ':
                end = _stmt_end(s, i)
                out.append(_lift_one_let(s[i:end]))
                i = end
                continue
        out.append(s[i])
        i += 1
    return ''.join(out)


_RE_GEN_HEAD = re.compile(r"(?:\b(?:fn|struct|trait|enum|type) [A-Za-z_][A-Za-z0-9_]*|\bimpl)<")


def _merge_where(s):
    """fn f<T>(..) -> R where T: B {..}  ->  fn f<T: B>(..) -> R {..}"""
    search_from = 0
    while True:
        k = -1
        i = search_from
        while i < len(s):
            if _kw_at(s, i, 'where'):
                k = i
                break
            i += 1
        if k < 0:
            return s
        search_from = k + 5
        depth = 0
        j = k + 5
        clause_end = -1
        while j < len(s):
            c = s[j]
            if c in '([<':
                depth += 1
            elif c in ')]':
                depth -= 1
            elif c == '>' and s[j - 1] != '-':
                depth -= 1
            elif c in '{;' and depth == 0:
                clause_end = j
                break
            j += 1
        if clause_end < 0:
            continue
        preds = _split_top(re.sub(r',\Z', '', s[k + 5:clause_end].strip()), ',', angles=True)
        heads = [m for m in _RE_GEN_HEAD.finditer(s, 0, k)]
        if not heads or not preds:
            continue
        gl_open = heads[-1].end() - 1
        gl_close = _angle_close(s, gl_open)
        if gl_close < 0 or gl_close > k:
            continue
        params = _split_top(s[gl_open + 1:gl_close], ',', angles=True)
        ok = True
        for p in preds:
            c = _top_colon(p)
            if c < 0:
                ok = False
                break
            name, bounds = p[:c], p[c + 1:]
            for idx, q in enumerate(params):
                if q == name:
                    params[idx] = name + ':' + bounds
                    break
                if q.startswith(name + ':'):
                    params[idx] = q + '+' + bounds
                    break
            else:
                ok = False
                break
        if not ok:
            continue
        cut = k - 1 if k > 0 and s[k - 1] == ' ' else k
        s = s[:gl_open + 1] + ','.join(params) + s[gl_close:cut] + s[clause_end:]
        search_from = gl_open


def _sort_bounds(s):
    """<T: PartialOrd + Copy> and <T: Copy + PartialOrd> read the same."""
    out = []
    i = 0
    for m in _RE_GEN_HEAD.finditer(s):
        o = m.end() - 1
        if o < i:
            continue
        cl = _angle_close(s, o)
        if cl < 0:
            continue
        params = _split_top(s[o + 1:cl], ',', angles=True)
        new = []
        for p in params:
            c = _top_colon(p)
            if c < 0:
                new.append(p)
                continue
            bounds = sorted(_split_top(p[c + 1:], '+', angles=True))
            new.append(p[:c] + ':' + '+'.join(bounds))
        out.append(s[i:o + 1])
        out.append(','.join(new))
        i = cl
    out.append(s[i:])
    return ''.join(out)


def _opener(s, i):
    """The bracket that is still open at s[i], or -1."""
    depth = 0
    for j in range(i - 1, -1, -1):
        c = s[j]
        if c in ')]}':
            depth += 1
        elif c in '([{':
            if depth == 0:
                return j
            depth -= 1
    return -1


_RE_BRACE_FIRST = re.compile(r"(?:^|[^A-Za-z0-9_$'.])(fn|struct|enum|union|use|trait|impl|mod|match|if|while|for|let)(?![A-Za-z0-9_$])")
_RE_BRACE_LAST = re.compile(r"(?:^|[^A-Za-z0-9_$'.])(match|if|while|for|loop|else|unsafe)(?![A-Za-z0-9_$])")
_RE_BRACE_BODY = re.compile(r"\|(->[^|]*)?\Z|(^|[^A-Za-z0-9_$])move\Z")
_RE_BRACE_BOUND = re.compile(r"let(?![A-Za-z0-9_$])|[A-Za-z0-9_$.*\[\]]+([-+*/%&|^]|<<|>>)?=(?![=>])")

_RE_BRACE_PATTERN = re.compile(r"(^|[^\w$'.])((if|while) let [^=]*|for (?!.*[^\w$'.]in(?![\w$])).*)\Z", re.ASCII)


_RE_COMMA_WORD = re.compile(r"([\w$']+)!?\Z|[)\]?\x02]\Z", re.ASCII)
_RE_COMMA_VALUE = re.compile(r"('.*|as|break|const|dyn|else|for|if|impl|in|let|match|move|mut|ref|return|unsafe|where|while)\Z")
_RE_COMMA_PRIM = re.compile(r"(^|[^\w$'.])(bool|char|str|[iu](8|16|32|64|128|size)|f(32|64))(?![\w$:(])", re.ASCII)
_RE_LIST_HEAD = re.compile(r"::\Z|(^|[^\w$'.])((fn|struct|enum|union|trait|type) \w+|impl|for)\Z", re.ASCII)


def _comma_ok(s, end, nxt):
    """May a list end in a comma here? (mirror of RustEngine._commaOk)."""
    if end == '>':
        return _list_open(s, len(s), nxt) >= 0
    o = _opener(s, len(s))
    body, head = s[o + 1:], s[max(0, o - 200):max(0, o)]
    if end == '|':
        parts = _split_top(body, '|')
        return len(parts) > 1 and _closure_start(s, len(s) - len(parts[-1]) - 1)
    if o < 0:
        return True
    if end == '}':
        kind = _brace_kind(s, o)
        if kind != 'data':
            return kind.startswith('match')
        return not re.search(r"(^|[^\w$'.])(async|const|return|break|in)\Z", head, re.ASCII) and not _split_top(body, ',')[-1].startswith('..')
    w = _RE_COMMA_WORD.search(head)
    value = not w or bool(w.group(1) and _RE_COMMA_VALUE.match(w.group(1)))
    if end == ')':
        if re.search(r'(^|[^\w$])pub\((crate|self|super|in\b)[^()]*\Z|#\[unsafe\([^()]*\Z', s[-40:], re.ASCII):
            return False
        if not value or (head.endswith('>') and _list_open(s, o - 1, '(') >= 0):
            return True
        at = o      # a tuple: a comma that stands in no `<..>`
        for p in _split_top(body, ',')[:-1]:
            at += len(p) + 1
            if _list_open(s, at, '') < 0:
                return True
        return False
    if re.search(r"#!?\Z|'\w+( mut)?\Z", head, re.ASCII) or (not value and not head.endswith('!')) or len(_split_top(body, ';')) > 1:
        return False
    if _RE_COMMA_PRIM.search(body) and ' as ' not in body:
        return False
    return not (re.search(r'(->|<|[^:]:)&?(mut)?\Z', head) and re.match(r'&?[A-Z]\w*(<.*>)?\Z', body, re.ASCII))


def _list_open(s, k, nxt):
    """The `<` of the list that a `>` at s[k] closes, or -1 (mirror of RustEngine._listOpen)."""
    depth = angles = 0
    j = k - 1
    while j >= 0:
        c = s[j]
        if c in ')]}':
            depth += 1
        elif c in '([{':
            if not depth:
                return -1
            depth -= 1
        elif depth:
            pass
        elif c == ';':
            return -1
        elif c == '>' and not (j > 0 and s[j - 1] == '-'):
            angles += 1
        elif c == '<':
            if not angles:
                break
            angles -= 1
        j -= 1
    head = s[max(0, j - 200):max(0, j)]
    if _RE_LIST_HEAD.search(head):
        return j
    if re.search(r"(^|[^\w$'.])[A-Z]\w*\Z", head, re.ASCII) and not re.match(r'(?!(for|where|as|if)(?!\w))[\w\x01]', nxt, re.ASCII):
        return j
    return -1


def _brace_kind(s, o):
    """What the `{` at s[o] opens, read from the words in front of it: 'fn' (a
    function or a closure), 'loop', 'match', 'data' (fields, variants, a `use`
    list), 'items' (trait, impl, mod), 'value' (a block whose value goes into a
    box; a match can do that too) or 'block' (if, else, unsafe, an arm, a plain one)."""
    depth = 0
    j = o - 1
    while j >= 0:
        c = s[j]
        if depth == 0 and c in ';}([{':
            break
        if c in ')]}':
            depth += 1
        elif c in '([{':
            depth -= 1
        j -= 1
    head = s[j + 1:o]
    m = _RE_BRACE_FIRST.search(head)
    first = m.group(1) if m else ''
    if first == 'fn' or _RE_BRACE_BODY.search(head):
        return 'fn'
    if first in ('struct', 'enum', 'union', 'use'):
        return 'data'
    if first in ('trait', 'impl', 'mod'):
        return 'items'
    arm = head.rfind('=>')
    if arm >= 0:
        head = head[arm + 2:]
    bound = _RE_BRACE_BOUND.match(head) is not None
    words = _RE_BRACE_LAST.findall(head)
    last = words[-1] if words else ''
    if _RE_BRACE_PATTERN.search(head):      # `if let P {`, `for P {`: no `=` or `in` yet, so it is still the pattern
        return 'data'
    if last in ('while', 'for', 'loop'):
        return 'loop'
    if last == 'match':
        return 'match into a box' if bound else 'match'
    if not last and head and (_idch(head[-1]) or head[-1] in '>!'):
        return 'data'
    return 'value' if bound or head.endswith('=') else 'block'


def _tail_of_body(s, i):
    """True when the value of the block around s[i] is what the function or
    closure hands back, so that `return` changes nothing there."""
    o, inner = _opener(s, i), True
    while o >= 0:
        if s[o] != '{':
            return False
        kind = _brace_kind(s, o)
        if kind == 'fn':
            return True
        if kind != 'block' and not (kind == 'match' and not inner):
            return False
        o, inner = _opener(s, o), False
    return True


def _last_commas(s):
    """The last comma of a list goes, in ( ) [ ] { } < > and | |, but only behind something (mirror of RustEngine._lastCommas)."""
    out = ''
    for i, c in enumerate(s):
        if c == ',' and i > 0 and i + 1 < len(s) and s[i + 1] in ')]}>|' and s[i - 1] not in '([{<,;|' and _comma_ok(out, s[i + 1], s[i + 2:i + 10]):
            continue
        out += c
    return out


_RE_NO_VALUE = re.compile(r"(fn|let|pub|type|const|static|use|struct|enum|trait|impl|mod|extern|mut|ref|where|else|in|as)(?![A-Za-z0-9_$])|[A-Za-z0-9_$]+:(?!:)")


def _drop_return(s):
    """`{ return e; }` at the tail of a body reads as `{ e }`: only where it is
    the function's own tail, and only in front of an expression."""
    i = 0
    while i < len(s):
        if _kw_at(s, i, 'return') and (i == 0 or s[i - 1] in '{;}'):
            e = i + 6
            if e < len(s) and s[e] == ' ':
                e += 1
            t = _stmt_end(s, e)
            if _RE_NO_VALUE.match(s[e:t]) or not _tail_of_body(s, i):
                i += 1
                continue
            if t < len(s) and s[t] == ';' and t + 1 < len(s) and s[t + 1] == '}':
                close = t + 1
                after = s[close + 1] if close + 1 < len(s) else ''
                if after in ('', '}', ')') and t > e:
                    s = s[:i] + s[e:t] + s[t + 1:]
                    continue
            elif t < len(s) and s[t] == '}' and t > e:
                after = s[t + 1] if t + 1 < len(s) else ''
                if after in ('', '}', ')'):
                    s = s[:i] + s[e:]
                    continue
        i += 1
    return s


UNIT_MACROS = {'println', 'print', 'eprintln', 'eprint', 'assert', 'assert_eq',
               'assert_ne', 'debug_assert', 'panic'}
UNIT_METHODS = {'push', 'push_str', 'extend', 'clear', 'sort', 'sort_by',
                'sort_unstable', 'reverse', 'truncate', 'retain', 'dedup'}
_RE_NOT_UNIT_START = re.compile(
    r"^(let|fn|type|const|static|use|struct|enum|trait|impl|mod|return|break|continue)(?![A-Za-z0-9_$])")
_RE_MACRO_START = re.compile(r"^([a-z_][a-z0-9_]*)!\(")
_RE_METHOD_TAIL = re.compile(r"\.([a-z_][a-z0-9_]*)$")


def _is_unit_stmt(x):
    if not x or _RE_NOT_UNIT_START.match(x):
        return False
    m = _RE_MACRO_START.match(x)
    if m and m.group(1) in UNIT_MACROS and _close_idx(x, len(m.group(1)) + 1) == len(x) - 1:
        return True
    if x.endswith(')'):
        o = _open_idx(x, len(x) - 1)
        if o > 0:
            mm = _RE_METHOD_TAIL.search(x[:o])
            if mm and mm.group(1) in UNIT_METHODS:
                return True
    return _top_assign(x) >= 0


def _drop_unit_semis(s):
    """`{ println!("x"); }` and `{ println!("x") }` read the same. Only for
    statements that are unit-typed whatever the context."""
    drops = []
    for t in range(len(s) - 1):
        if s[t] == ';' and s[t + 1] == '}':
            depth = 0
            j = t - 1
            while j >= 0:
                c = s[j]
                if c in ')]}':
                    if c == '}' and depth == 0:
                        break
                    depth += 1
                elif c in '([{':
                    if depth == 0:
                        break
                    depth -= 1
                elif c == ';' and depth == 0:
                    break
                j -= 1
            if _is_unit_stmt(s[j + 1:t]):
                drops.append(t)
    for t in reversed(drops):
        s = s[:t] + s[t + 1:]
    return s


_RE_BINDER = re.compile(r"[A-Za-z_][A-Za-z0-9_]*")
_BINDER_SKIP = {'mut', 'ref', '_'}


def _closure_start(s, i):
    if s[i] != '|':
        return False
    if i == 0:
        return True
    p = s[i - 1]
    if p in '(,={;[':
        return True
    if p == '>' and i >= 2 and s[i - 2] == '=':
        return True
    for kw in ('move', 'return'):
        L = len(kw)
        if i >= L and s[i - L:i] == kw and (i == L or not _idch(s[i - L - 1])):
            return True
    return False


def _param_end(s, i):
    depth = 0
    j = i + 1
    while j < len(s):
        c = s[j]
        if c in '([{':
            depth += 1
        elif c in ')]}':
            depth -= 1
        elif c == '|' and depth == 0:
            return j
        j += 1
    return -1


def _expr_end(s, b):
    depth = 0
    j = b
    while j < len(s):
        c = s[j]
        if c in '([{':
            depth += 1
        elif c in ')]}':
            depth -= 1
            if depth < 0:
                return j
        elif c in ',;' and depth == 0:
            return j
        j += 1
    return len(s)


def _rename_idents(text, mapping):
    out = []
    i = 0
    n = len(text)
    while i < n:
        c = text[i]
        if (_alpha(c) or c == '_') and (i == 0 or (not _idch(text[i - 1]) and text[i - 1] not in ".'")):
            j = i
            while j < n and _idch(text[j]):
                j += 1
            word = text[i:j]
            nxt = text[j] if j < n else ''
            if word in mapping and nxt != '!' and not text.startswith('::', j):
                out.append(mapping[word])
            else:
                out.append(word)
            i = j
            continue
        out.append(c)
        i += 1
    return ''.join(out)


def _canon_closures(s, level=0):
    """Rename closure parameters by position ($a0, $a1, ...; nesting picks
    the letter), drop parameter type annotations, and unwrap a block body
    that holds a single expression."""
    out = []
    i = 0
    n = len(s)
    letter = chr(ord('a') + min(level, 25))
    while i < n:
        if _closure_start(s, i):
            pe = _param_end(s, i)
            if pe < 0:
                out.append(s[i:])
                break
            params = [p for p in _split_top(s[i + 1:pe], ',', angles=True)] if pe > i + 1 else []
            mapping = {}
            new_params = []
            for p in params:
                c = _top_colon(p)
                pat = p if c < 0 else p[:c]
                for m in _RE_BINDER.finditer(pat):
                    w = m.group(0)
                    st = m.start()
                    if w in _BINDER_SKIP or 'A' <= w[0] <= 'Z':
                        continue
                    if st > 0 and (_idch(pat[st - 1]) or pat[st - 1] in ".'"):
                        continue
                    after = pat[m.end():m.end() + 1]
                    if after in ('(', '{') or pat.startswith('::', m.end()):
                        continue
                    if w not in mapping:
                        mapping[w] = '$' + letter + str(len(mapping))
                new_params.append(_rename_idents(pat, mapping))
            b = pe + 1
            if s.startswith('->', b):
                ob = s.find('{', b)
                if ob < 0:
                    out.append(s[i:])
                    break
                be = _close_idx(s, ob) + 1
                if be <= 0:
                    be = n
                head = s[b:ob]
                body = s[ob:be]
            else:
                head = ''
                if b < n and s[b] == '{':
                    be = _close_idx(s, b) + 1
                    if be <= 0:
                        be = n
                else:
                    be = _expr_end(s, b)
                body = s[b:be]
                if body.startswith('{') and body.endswith('}'):
                    inner = body[1:-1]
                    if inner and _stmt_end(inner, 0) == len(inner) and not _kw_at(inner, 0, 'let'):
                        body = inner
            body = _rename_idents(body, mapping)
            body = _canon_closures(body, level + 1)
            out.append('|' + ','.join(new_params) + '|' + head + body)
            i = be
            continue
        out.append(s[i])
        i += 1
    return ''.join(out)


_ATOM_KEYWORDS = {'return', 'move', 'in', 'as', 'if', 'else', 'match', 'mut', 'let', 'ref'}


def _scan_operand(s, i):
    j = i
    n = len(s)
    while j < n and s[j] == '*':
        j += 1
    k = j
    while k < n and (_idch(s[k]) or s[k] == '.'):
        k += 1
    if k == j:
        return -1
    atom = s[j:k]
    if atom in _ATOM_KEYWORDS or atom.endswith('.'):
        return -1
    return k


def _operand_key(op):
    bare = op.lstrip('*')
    return (1 if _digit(bare[:1]) else 0, op)


def _sort_commutative(s):
    """`2 * x` and `x * 2` (and `a + b` / `b + a`) read the same when the
    whole expression is two plain operands. Literals sort last."""
    out = []
    i = 0
    n = len(s)
    while i < n:
        boundary = i == 0 or s[i - 1] in '([{,;|=' or (s[i - 1] == '>' and i >= 2 and s[i - 2] == '=')
        if boundary and (s[i] == '*' or _idch(s[i])):
            a_end = _scan_operand(s, i)
            if a_end > 0 and a_end < n and s[a_end] in '*+':
                b_end = _scan_operand(s, a_end + 1)
                after = s[b_end] if 0 < b_end < n else ''
                if b_end > 0 and (b_end == n or after in ')]},;|'):
                    a = s[i:a_end]
                    op = s[a_end]
                    b = s[a_end + 1:b_end]
                    if _operand_key(b) < _operand_key(a):
                        a, b = b, a
                    out.append(a + op + b)
                    i = b_end
                    continue
        out.append(s[i])
        i += 1
    return ''.join(out)


_RE_LIT_PAT = re.compile(r"^(-?[0-9]|true$|false$|" + MASK_OPEN + ")")
_RE_BIND_PAT = re.compile(r"^[a-z_][a-z0-9_]*$")


_OPERAND = r"(\**[\w$]+(?:\.[\w$]+)*)"
_RE_LESS = re.compile(r"(\||(?:^|[^\w$'.])(?:if|while)(?: |(?=\*)))" + _OPERAND + '<(=?)' + _OPERAND + r"(?=[{)])", re.ASCII)


def _flip_less(s):
    """`0.5 < s` reads as `s > 0.5`, and `<=` as `>=` (mirror of RustEngine._flipLess)."""
    return _RE_LESS.sub(r'\1\4>\3\2', s)


def _parse_arms(body):
    arms = []
    i = 0
    n = len(body)
    while i < n:
        depth = 0
        j = i
        arrow = -1
        while j < n - 1:
            c = body[j]
            if c in '([{':
                depth += 1
            elif c in ')]}':
                depth -= 1
            elif c == '=' and body[j + 1] == '>' and depth == 0:
                arrow = j
                break
            j += 1
        if arrow < 0:
            return None
        pat = body[i:arrow]
        e = arrow + 2
        if e < n and body[e] == '{':
            end = _close_idx(body, e) + 1
            if end <= 0:
                return None
            nxt = end + 1 if end < n and body[end] == ',' else end
        else:
            end = _expr_end(body, e)
            if end < n and body[end] != ',':
                return None   # `1 => "one";` is no arm
            nxt = end + 1
        arms.append((pat, body[e:end]))
        i = nxt
    return arms


def _sort_match_arms(s):
    """Arms with disjoint literal / constructor patterns can come in any order.
    A trailing `_` or binding arm stays last."""
    positions = [i for i in range(len(s)) if _kw_at(s, i, 'match')]
    for k in reversed(positions):
        depth = 0
        j = k + 5
        ob = -1
        while j < len(s):
            c = s[j]
            if c in '([':
                depth += 1
            elif c in ')]':
                depth -= 1
            elif c == '{' and depth == 0:
                ob = j
                break
            elif c in ';}' and depth == 0:
                break
            j += 1
        if ob < 0:
            continue
        cb = _close_idx(s, ob)
        if cb < 0:
            continue
        arms = _parse_arms(s[ob + 1:cb])
        if not arms or len(arms) < 2:
            continue
        pats = [p for p, _ in arms]
        if any(_kw_at(p, x, 'if') for p in pats for x in range(len(p))):
            continue
        catch_idx = [x for x, p in enumerate(pats) if p == '_' or _RE_BIND_PAT.match(p)]
        if catch_idx and catch_idx != [len(arms) - 1]:
            continue
        sortable = arms[:-1] if catch_idx else arms[:]
        heads = []
        ok = True
        for p, _ in sortable:
            if '|' in p or '..' in p:
                ok = False
                break
            if _RE_LIT_PAT.match(p):
                heads.append(p)
            else:
                cut = len(p)
                for ch in '({':
                    x = p.find(ch)
                    if 0 <= x < cut:
                        cut = x
                heads.append(p[:cut])
        if not ok or len(set(heads)) != len(heads):
            continue
        sortable.sort(key=lambda a: a[0] + '=>' + a[1])
        if catch_idx:
            sortable.append(arms[-1])
        new_body = ','.join(p + '=>' + e for p, e in sortable)
        s = s[:ob + 1] + new_body + s[cb:]
    return s


def canonicalize(norm):
    """Apply every equivalence pass to normalize()d text."""
    m, lits = mask_literals(norm)
    m = _strip_use(m)
    m = _strip_attrs(m)
    m = _strip_pub(m)
    m = _inline_format_args(m, lits)
    m = _lift_turbofish(m)
    m = _merge_where(m)
    m = _sort_bounds(m)
    m = _drop_return(m)
    m = _drop_unit_semis(m)
    m = _canon_closures(m)
    m = _flip_less(_sort_commutative(m))
    m = _sort_match_arms(m)
    return unmask_literals(m, lits)


# ---------- `let` annotations ----------

_RE_TYPE_TOKEN = re.compile(r"'?[A-Za-z0-9_$]+|->|::|\S")
_RE_TYPE_TOKEN_EXP = re.compile(r"\{(?:integer|float|closure)\}|'?[A-Za-z0-9_$]+|->|::|\S")
INT_TYPES = ('i8', 'i16', 'i32', 'i64', 'i128', 'isize', 'u8', 'u16', 'u32', 'u64', 'u128', 'usize')


def _type_tok_eq(t, ct):
    if t == ct:
        return not ct.startswith('{')
    if ct == '{integer}':
        return t in INT_TYPES
    if ct == '{float}':
        return t in ('f32', 'f64')
    return False


def type_match(u, c):
    """True when type text u equals c, with `_` in u matching any one type.
    The expected side c may hold the placeholders {integer} (any integer
    type), {float} (f32/f64) and {closure} (only `_` matches)."""
    U = _RE_TYPE_TOKEN.findall(u or '')
    C = _RE_TYPE_TOKEN_EXP.findall(c or '')
    memo = {}

    def m(i, j):
        key = (i, j)
        if key in memo:
            return memo[key]
        if i == len(U):
            r = j == len(C)
        elif U[i] == '_':
            r = False
            depth = 0
            for k in range(j, len(C)):
                t = C[k]
                if t in ('<', '(', '['):
                    depth += 1
                elif t in ('>', ')', ']'):
                    depth -= 1
                if depth < 0:
                    break
                if depth == 0 and t != ',' and m(i + 1, k + 1):
                    r = True
                    break
        else:
            r = j < len(C) and _type_tok_eq(U[i], C[j]) and m(i + 1, j + 1)
        memo[key] = r
        return r

    return m(0, 0)


_RE_ELIDABLE_LIFETIME = re.compile(r"'(?:static|_)(?![A-Za-z0-9_$]) ?")


def binding_type_ok(u, c):
    """type_match for a learner's annotation against the type the code really
    has. `'static` / `'_` are dropped when the expected type names no
    lifetime (`&'static str` is a `&str` here)."""
    uu = u or ''
    if "'" not in (c or ''):
        uu = _RE_ELIDABLE_LIFETIME.sub('', uu)
    return type_match(uu, c)


def _show_type(t):
    """`Option<{integer}>` is shown as `Option<i32>`; a bare placeholder as words."""
    if t == '{integer}':
        return 'an integer type'
    if t == '{float}':
        return 'a float type'
    return '`' + t.replace('{integer}', 'i32').replace('{float}', 'f64') + '`'


_RE_LITERAL_TYPE = re.compile(
    r"-?[0-9][0-9_]*(?:\.[0-9][0-9_]*)?(?:[eE][+-]?[0-9_]+)?_?"
    r"(i8|i16|i32|i64|i128|isize|u8|u16|u32|u64|u128|usize|f32|f64)")


def _literal_type(init):
    """Type a suffixed numeric literal gives its binding: `0u32` -> `u32`."""
    m = _RE_LITERAL_TYPE.fullmatch(init or '')
    return m.group(1) if m else None


def strip_let_annotations(text):
    """Remove `: Type` from every `let` pattern. Returns (text, lets) where
    lets is a list of (pattern, type_or_None, initializer)."""
    m, lits = mask_literals(text)
    out = []
    lets = []
    i = 0
    n = len(m)
    last = 0
    while i < n:
        if _kw_at(m, i, 'let') and i + 3 < n and m[i + 3] == ' ':
            hs = i + 4
            eq = _let_eq(m, hs)
            end = _stmt_end(m, hs)
            hdr_end = eq if 0 <= eq < end else end
            lhs = m[hs:hdr_end]
            c = _top_colon(lhs)
            if c == len(lhs) - 1:
                c = -1   # `let x: = 1`: the type is missing
            init = m[eq + 1:end] if 0 <= eq < end else ''
            out.append(m[last:hs])
            if c >= 0:
                out.append(lhs[:c])
                lets.append((unmask_literals(lhs[:c], lits), unmask_literals(lhs[c + 1:], lits),
                             unmask_literals(init, lits)))
            else:
                out.append(lhs)
                lets.append((unmask_literals(lhs, lits), None, unmask_literals(init, lits)))
            last = hdr_end
            i = hdr_end
            continue
        i += 1
    out.append(m[last:])
    return unmask_literals(''.join(out), lits), lets


_RE_NEEDS_TYPE = re.compile(r"\.(collect|sum|product|into|parse)\(\)\??$|^Default::default\(\)$")


def _free_name_regex(canon_text, free_names):
    """Regex matching canon_text where each free name may be any identifier
    (the same one at every use)."""
    if not free_names:
        return None
    m, lits = mask_literals(canon_text)
    parts = []
    seen = {}
    i = 0
    n = len(m)
    buf = []
    while i < n:
        c = m[i]
        if (_alpha(c) or c == '_') and (i == 0 or (not _idch(m[i - 1]) and m[i - 1] not in ".'")):
            j = i
            while j < n and _idch(m[j]):
                j += 1
            w = m[i:j]
            if w in free_names and not m.startswith('::', j) and m[j:j + 1] != '!':
                parts.append(re.escape(unmask_literals(''.join(buf), lits)))
                buf = []
                if w in seen:
                    parts.append('(?P=f%d)' % seen[w])
                else:
                    seen[w] = len(seen)
                    parts.append('(?P<f%d>[A-Za-z_][A-Za-z0-9_]*)' % seen[w])
                i = j
                continue
            buf.append(w)
            i = j
            continue
        buf.append(c)
        i += 1
    parts.append(re.escape(unmask_literals(''.join(buf), lits)))
    return re.compile('^' + ''.join(parts) + '$')


def _bare_pat(p):
    return p[4:] if p.startswith('mut ') else p


def compare_structures(forms, canon_canon, assertion=None):
    """Returns (ok, detail_or_None). forms is the dict from user_forms()."""
    a = assertion or {}
    us, ulets = strip_let_annotations(forms['canon'])
    cs, clets = strip_let_annotations(canon_canon)
    if us != cs:
        rx = _free_name_regex(cs, a.get('free_names'))
        mt = rx.match(us) if rx else None
        if not mt:
            return False, None
        names = list(mt.groupdict().values())
        if len(set(names)) != len(names) or any(_RE_KEYWORD.match(x) for x in names):
            return False, None
    # Every graded binding has a known type: the key's own annotation, or
    # `binding_types` for bindings the key leaves to inference. A learner
    # may leave the annotation off; one they write must fit.
    bt = a.get('binding_types') or {}
    lits = forms.get('lit_types') or []
    if len(lits) != len(ulets):
        lits = []
    for x, ((_, ann, _), (pc, tc_key, ic)) in enumerate(zip(ulets, clets)):
        name = _bare_pat(pc)
        tl = lits[x] if x < len(lits) else None
        if ann is not None and tl is not None and not type_match(ann, tl):
            return False, 'type of `%s` is `%s`, but the literal is a `%s`' % (name, ann, tl)
        tu = ann if ann is not None else tl
        tc = tc_key if tc_key is not None else bt.get(name)
        if tu is not None and tc is not None and not binding_type_ok(tu, tc):
            if tc == '{closure}':
                return False, ('`%s` holds a closure, whose type cannot be written in a `let`: '
                               'drop `: %s`' % (name, tu))
            return False, 'type of `%s` should be %s, not `%s`' % (name, _show_type(tc), tu)
        if tc_key is not None and tl is None and (ann is None or ann == '_') and _RE_NEEDS_TYPE.search(ic):
            return False, ('`%s` needs its type here: write `let %s: %s` '
                           '(or a turbofish on the call)' % (name, pc, tc_key))
    # Closure parameter annotations must name what the call hands the
    # closure (`closure_types`, one list per closure of the key).
    anns = forms.get('closure_anns') or []
    ct = a.get('closure_types')
    aligned = bool(ct) and len(anns) == len(closure_params(canon_canon))
    for k, params in enumerate(anns):
        for p, (pat, ty) in enumerate(params):
            if ty is None:
                continue
            exp = ct[k][p] if (aligned and k < len(ct) and ct[k] and p < len(ct[k])) else None
            if exp is None:
                return False, ('closure parameter type: `%s: %s` cannot be checked here; '
                               'drop the annotation' % (pat, ty))
            if not binding_type_ok(ty, exp):
                return False, 'closure parameter type: `%s` receives %s here, not `%s`' % (
                    pat, _show_type(exp), ty)
    return True, None


def canonical_form(code):
    return canonicalize(normalize(code))


def build_reverse_alt_map(alts_map):
    entries = []
    for canon, alts in (alts_map or {}).items():
        if not isinstance(alts, list):
            continue
        canon_norm = canonical_form(canon)
        for alt in alts:
            entries.append((canonical_form(alt), canon_norm))
    entries.sort(key=lambda x: len(x[0]), reverse=True)
    return entries


def _alt_word(c):
    return c != '' and (WORD_RE.match(c) is not None or c == '$')


def apply_alternatives(s, reverse_map):
    if not reverse_map:
        return s
    n = len(s)
    out = []
    i = 0
    while i < n:
        matched = None
        for alt, canon in reverse_map:
            if not alt:
                continue
            if i + len(alt) > n:
                continue
            if s[i:i + len(alt)] != alt:
                continue
            prev = s[i - 1] if i > 0 else ''
            nxt = s[i + len(alt)] if i + len(alt) < n else ''
            if _alt_word(alt[0]) and _alt_word(prev):
                continue
            if _alt_word(alt[-1]) and _alt_word(nxt):
                continue
            if alt[-1] == '.' and _digit(nxt):
                continue
            # `return` takes one value, not a row of statements.
            if re.search(r'(^|[^\w$])return \Z', s[max(0, i - 8):i], re.ASCII) and _stmt_end(alt, 0) < len(alt) - 1:
                continue
            matched = (alt, canon)
            break
        if matched:
            out.append(matched[1])
            i += len(matched[0])
        else:
            out.append(s[i])
            i += 1
    return ''.join(out)


def truncate(s, n=80):
    s = str(s) if s is not None else ''
    return s[:n - 1] + '…' if len(s) > n else s


def closure_annotations(norm):
    """Closure parameter annotations in source order: one list per closure of
    (pattern, type_or_None). Read from normalize()d text, before the
    alternatives pass (which works on annotation-free closures)."""
    m, lits = mask_literals(norm)
    out = []
    i = 0
    while i < len(m):
        if _closure_start(m, i):
            pe = _param_end(m, i)
            if pe < 0:
                break
            params = _split_top(m[i + 1:pe], ',', True) if pe > i + 1 else []
            cur = []
            for p in params:
                if p == '':
                    continue
                c = _top_colon(p)
                if c < 0:
                    cur.append((unmask_literals(p, lits), None))
                else:
                    cur.append((unmask_literals(p[:c], lits), unmask_literals(p[c + 1:], lits)))
            out.append(cur)
            i = pe + 1
            continue
        i += 1
    return out


def user_forms(user_code, assertion):
    """The learner's code as raw-normalized, canonical and annotation-free
    text (a required token may appear in any of them), plus the type of each
    `let` whose value is a suffixed literal and the closure parameter
    annotations, both read before the alternatives pass."""
    user_norm = normalize(user_code)
    reverse_map = build_reverse_alt_map(assertion.get('alternatives') or {})
    first = canonicalize(user_norm)
    user_canon = canonicalize(apply_alternatives(first, reverse_map))
    return {
        'norm': user_norm,
        'canon': user_canon,
        'bare': strip_let_annotations(user_canon)[0],
        'lit_types': [_literal_type(init) for (_, _, init) in strip_let_annotations(first)[1]],
        'closure_anns': closure_annotations(user_norm),
    }


def grade_pattern(user_code, question):
    a = question.get('assertion', {})
    if a.get('type') != 'pattern':
        return {'ok': False, 'detail': 'RustEngine requires a pattern assertion.'}
    tags = question.get('grader_tags', []) or []
    forms = user_forms(user_code, a)
    user_norm, user_canon, user_bare = forms['norm'], forms['canon'], forms['bare']

    no = refused(user_norm)
    if no:
        return {'ok': False, 'detail': no}

    for f in (a.get('forbidden') or []):
        f_norm = normalize(f)
        if f_norm and f_norm in user_norm:
            reason = (' — ' + question['forbid_reason']) if question.get('forbid_reason') else ''
            return {'ok': False, 'detail': 'uses `' + f + '`' + reason}

    for r in (a.get('required') or []):
        r_norm = normalize(r)
        if r_norm and r_norm not in user_norm and r_norm not in user_canon and r_norm not in user_bare:
            return {'ok': False, 'detail': 'missing `' + r + '`'}

    canon = canonical_form(a.get('structure') or '')
    ok, detail = compare_structures(forms, canon, a)
    if ok:
        t, u = re.sub(r'[^()\[\]{}]', '', mask_literals(user_norm)[0]), None
        while t != u:
            u, t = t, re.sub(r'\(\)|\[\]|\{\}', '', t)
        return {'ok': False, 'detail': 'a bracket has no partner: each ( [ { is closed by its own kind'} if t else {'ok': True}
    if detail:
        return {'ok': False, 'detail': detail}
    return {'ok': False, 'detail': grammar_lite(user_canon, canon, user_code, a, tags)}


def closure_params(text):
    """Parameter lists of the closures in text, e.g. ['&&$a0', '$a0,&$a1']."""
    m, _ = mask_literals(text)
    out = []
    i = 0
    while i < len(m):
        if _closure_start(m, i):
            pe = _param_end(m, i)
            if pe < 0:
                break
            out.append(m[i + 1:pe])
            i = pe + 1
            continue
        i += 1
    return out


def grammar_lite(user_norm, canon_norm, user_raw, assertion, tags):
    has = lambda t: t in tags
    if has('mutability') and re.search(r'\bmut\b', canon_norm) and not re.search(r'\bmut\b', user_norm):
        return 'binding needs `mut`'
    if canon_norm.endswith(';') and not user_norm.endswith(';'):
        return 'missing `;` at end of statement'
    if has('borrowing') or has('closures') or has('iterators'):
        u_dd = any('&&' in p for p in closure_params(user_norm))
        c_dd = any('&&' in p for p in closure_params(canon_norm))
        if c_dd and not u_dd:
            return ('wrong borrow syntax — `.iter().filter` hands the closure `&&T`: '
                    'write `|&&w| w`, `|&w| *w`, or `|w| **w`')
        if u_dd and not c_dd:
            return ('wrong borrow syntax — `.iter().map` / `.fold` hand the closure `&T`, '
                    'so `|&&x|` does not compile: write `|&x|` or `|x|`')
    if has('traits') and re.search(r'\bimpl\b[^{]*\bfor\b', canon_norm) \
            and re.search(r'\bimpl\b', user_norm) \
            and not re.search(r'\bimpl\b[^{]*\bfor\b', user_norm):
        return 'missing `for <Type>` in impl block'
    span = first_diff_span(user_raw, assertion.get('structure') or '')
    if not span:
        return 'structure mismatch: first difference at the start'
    return 'structure mismatch: first difference near `' + span + '`'


def _span_ident(c):
    return ('A' <= c <= 'Z') or ('a' <= c <= 'z') or ('0' <= c <= '9') or c == '_'


def first_diff_span(user_raw, structure):
    """The learner's token at the first difference from the key (D5, spec
    2.9). Both texts are normalize()d; the token is the identifier run
    holding the first character where the learner's text leaves the key's
    (else that one character), cut to 40 characters. An identifier the
    learner cut short (`tru` for `true`, `0` for `0.08`) is that token. A
    type that only the key writes (`let v: Vec<i32> = `) is skipped, unless
    nothing else differs. When the learner's text is a prefix of the key,
    it is the learner's last token. It is
    always the learner's own text and never includes the shared prefix, so
    the message cannot quote the key. Mirrors RustEngine._firstDiffSpan."""
    u = normalize(user_raw)
    k = normalize(structure)
    if not u:
        return ''

    def diff(key):
        j = 0
        while j < len(u) and j < len(key) and u[j] == key[j]:
            j += 1
        return j

    i = diff(k)
    typed = u[i:i + 1] == '=' and re.match(r':[^:=][^=]*(?==)', k[i:])
    if typed:
        bare = k[:i] + k[i + typed.end():]
        j = diff(bare)
        if j < max(len(u), len(bare)):
            k, i = bare, j
    if i >= len(u):
        i = len(u) - 1
    elif i > 0 and i < len(k) and _span_ident(u[i - 1]) and (_span_ident(k[i]) or (k[i] == '.' and '0' <= u[i - 1] <= '9')):
        i -= 1  # the learner's identifier stops short (`tru` for `true`)
    if u[i] == ' ' and i + 1 < len(u):
        i += 1
    s = e = i
    if _span_ident(u[i]):
        while s > 0 and _span_ident(u[s - 1]):
            s -= 1
        while e + 1 < len(u) and _span_ident(u[e + 1]):
            e += 1
    return truncate(u[s:e + 1], 40)



# ============================================================
# Extraction: pull RUST_ALTERNATIVES_LIBRARY and the rust questions
# block out of src/index.template.html.
# ============================================================

TEMPLATE_PATH = Path(__file__).resolve().parent.parent / 'src' / 'index.template.html'

ALT_LIB_BEGIN = 'STAGE2_RUST_ALTERNATIVES_LIBRARY_BEGIN'
ALT_LIB_END = 'STAGE2_RUST_ALTERNATIVES_LIBRARY_END'
RUST_QS_BEGIN = 'STAGE2_RUST_QUESTIONS_BEGIN'
RUST_QS_END = 'STAGE2_RUST_QUESTIONS_END'


def find_balanced_braces(text, start_idx):
    """Given index of an opening { in text, return index just past the matching }.
    Skips over string literals so a } inside a string doesn't fool the counter."""
    depth = 0
    i = start_idx
    n = len(text)
    while i < n:
        c = text[i]
        if c == '"':
            i += 1
            while i < n and text[i] != '"':
                if text[i] == '\\' and i + 1 < n:
                    i += 2
                else:
                    i += 1
            i += 1
            continue
        if c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0:
                return i + 1
        i += 1
    return -1


def extract_alt_library(template):
    s = template.find(ALT_LIB_BEGIN)
    e = template.find(ALT_LIB_END, s + len(ALT_LIB_BEGIN) if s >= 0 else 0)
    if s < 0 or e < 0:
        raise RuntimeError('RUST_ALTERNATIVES_LIBRARY markers not found in template')
    block = template[s:e]
    m = re.search(r'const\s+RUST_ALTERNATIVES_LIBRARY\s*=\s*\{', block)
    if not m:
        raise RuntimeError('RUST_ALTERNATIVES_LIBRARY declaration not found inside markers')
    brace_abs = s + m.end() - 1
    brace_end = find_balanced_braces(template, brace_abs)
    if brace_end < 0:
        raise RuntimeError('Unbalanced braces in RUST_ALTERNATIVES_LIBRARY block')
    raw = template[brace_abs:brace_end]
    raw = re.sub(r',(\s*[\]\}])', r'\1', raw)
    return json.loads(raw)


def extract_rust_questions(template, alt_library):
    s = template.find(RUST_QS_BEGIN)
    e = template.find(RUST_QS_END, s + len(RUST_QS_BEGIN) if s >= 0 else 0)
    if s < 0 or e < 0:
        raise RuntimeError('rust questions markers not found in template')
    block = template[s:e]
    m = re.search(r'rust\s*:\s*\{', block)
    if not m:
        raise RuntimeError('rust: { not found between question markers')
    brace_abs = s + m.end() - 1
    brace_end = find_balanced_braces(template, brace_abs)
    if brace_end < 0:
        raise RuntimeError('Unbalanced braces in rust questions block')
    raw = template[brace_abs:brace_end]

    # Quote bare-identifier tier keys so the block becomes JSON-compatible.
    raw = re.sub(r'\b(introductory|amateur|intermediate|experienced|master)\s*:',
                 r'"\1":', raw)

    # Substitute RUST_ALTERNATIVES_LIBRARY.NAME references with the JSON of that group.
    def alt_repl(m_):
        name = m_.group(1)
        if name not in alt_library:
            raise RuntimeError('Unknown alternatives library group referenced: ' + name)
        return json.dumps(alt_library[name])
    raw = re.sub(r'RUST_ALTERNATIVES_LIBRARY\.([A-Z_]+)', alt_repl, raw)

    # Strip trailing commas.
    raw = re.sub(r',(\s*[\]\}])', r'\1', raw)

    return json.loads(raw)


# ============================================================
# Feedback-leak check.
# ============================================================

def _squash(s):
    return re.sub(r'\s+', '', str(s or ''))


def feedback_leak_inputs(questions):
    """(qid, input) pairs: qa rejects, the rust_variants corpus, and seeded
    fuzz of each question's own key, accepts and rejects (including the
    key followed by extra text and the key cut short)."""
    import rust_variants  # lazy: both modules import this one
    from rust_engine_parity import fuzz
    by_id = {q['id']: q for _, q in questions}
    out = []
    for k, (_, q) in enumerate(questions):
        qa = q.get('qa') or {}
        a = q.get('assertion') or {}
        key = a.get('structure') or ''
        rejects = [r.get('input', '') for r in (qa.get('reject') or [])]
        out += [(q['id'], r) for r in rejects]
        pool = [key] + list(a.get('structure_alts') or []) + list(qa.get('accept') or []) + rejects
        out += [(q['id'], key + ' let'), (q['id'], key + key), (q['id'], key[:-1]),
                (q['id'], key[:len(key) // 2]), (q['id'], 'x' + key)]
        out += [(q['id'], f) for f in fuzz([c for c in pool if c], count=40, seed=4006 + k)]
    out += [(c[0], c[1]) for c in rust_variants.CASES if c[0] in by_id]
    seen = set()
    return [c for c in out if not (c in seen or seen.add(c))]


def feedback_leaks(questions):
    """Run every leak input; return (inputs checked, failing details, leaks)."""
    by_id = {q['id']: q for _, q in questions}
    leaks = []
    inputs = feedback_leak_inputs(questions)
    failing = 0
    for qid, inp in inputs:
        q = by_id[qid]
        r = grade_pattern(inp, q)
        if r.get('ok'):
            continue
        failing += 1
        detail = _squash(r.get('detail'))
        a = q.get('assertion') or {}
        qa = q.get('qa') or {}
        needles = ([('structure', a.get('structure'))]
                   + [('structure_alt', x) for x in (a.get('structure_alts') or [])]
                   + [('accept', x) for x in (qa.get('accept') or [])])
        for kind, needle in needles:
            n = _squash(needle)
            if n and n in detail:
                leaks.append((qid, inp, kind, r.get('detail')))
                break
    return len(inputs), failing, leaks


def report_feedback_leaks(questions):
    n, failing, leaks = feedback_leaks(questions)
    print('feedback leak: %d inputs, %d graded incorrect, %d details quote a key, '
          'structure_alt or accept' % (n, failing, len(leaks)))
    for qid, inp, kind, detail in leaks[:15]:
        print('  [%s] %s leaked by %r' % (qid, kind, inp))
        print('     detail: %r' % detail)
    if len(leaks) > 15:
        print('  ... %d more' % (len(leaks) - 15))
    return len(leaks)


# ============================================================
# SQL technique checks (v4.4.0, E3-4). Mirror of SqlEngine.techniqueText /
# techniqueMiss in src/index.template.html: change both together.
# ============================================================

def sql_technique_text(sql):
    """Comments out, a string literal as '' and a quoted identifier
    ("x", `x`, [x]) as _q_, so a keyword in a comment or string never counts."""
    s = str(sql or '')
    n = len(s)
    out = []
    i = 0
    while i < n:
        c = s[i]
        if c == '-' and s[i + 1:i + 2] == '-':
            j = s.find('\n', i)
            i = n if j < 0 else j
            out.append(' ')
            continue
        if c == '/' and s[i + 1:i + 2] == '*':
            j = s.find('*/', i + 2)
            i = n if j < 0 else j + 2
            out.append(' ')
            continue
        if c in '\'"`[':
            close = ']' if c == '[' else c
            j = i + 1
            while j < n:
                if s[j] == close:
                    if close != ']' and s[j + 1:j + 2] == close:
                        j += 2
                        continue
                    break
                j += 1
            i = j + 1 if j < n else n
            out.append(" '' " if c == "'" else ' _q_ ')
            continue
        out.append(c)
        i += 1
    return ''.join(out)


# Shared with the v4.4.0 hygiene block in tests/engine_regress.mjs, which
# runs the same vectors through SqlEngine.techniqueText in the page.
SQL_TEXT_VECTORS = (
    ("SELECT 1 -- (select 2)\nFROM t", "SELECT 1  \nFROM t"),
    ("SELECT /* with x */ 'it''s (select' AS \"with y\", `z`, [w] FROM t",
     "SELECT    ''  AS  _q_ ,  _q_ ,  _q_  FROM t"),
    ("SELECT 'open", "SELECT  '' "),
)


# re.ASCII: a JS RegExp without the `u` flag reads \w and \b as ASCII.
# JS \s is NOT ASCII (it also matches U+00A0 and other Unicode spaces), so
# a stored pattern spells whitespace out as [ \t\n\r\f], which is also
# exactly what SQLite's tokenizer treats as whitespace (run_sql_cases fails
# on a `\s` in a pattern).
SQL_RE_FLAGS = re.I | re.ASCII


def sql_statement_count(query):
    """Statements in `query`: `;`-separated pieces of sql_technique_text
    that are not blank (a `;` in a comment or string does not count)."""
    return sum(1 for part in sql_technique_text(query).split(';') if part.strip())


def sql_statement_miss(query, q):
    """A question with `required` is graded on one statement: a statement
    that returns no rows in front of the answer could otherwise carry the
    technique (or change the data) without being the answer."""
    if not isinstance(q.get('required'), dict) or sql_statement_count(query) <= 1:
        return None
    return 'submit a single statement (one query) for this question'


# Shared with the v4.4.0 hygiene block in tests/engine_regress.mjs
# (SqlEngine.statementCount in the page).
SQL_STATEMENT_VECTORS = (
    ("SELECT 1", 1), ("SELECT 1;", 1), ("SELECT 1; -- x; y", 1),
    ("SELECT ';' AS \"a;b\" /* ; */", 1), ("SELECT 1; SELECT 2", 2), (";;", 0),
)


def sql_technique_miss(query, q):
    req = q.get('required')
    if not isinstance(req, dict) or not isinstance(req.get('pattern'), str):
        return None
    try:
        rx = re.compile(req['pattern'], SQL_RE_FLAGS)
    except re.error:
        return None
    if rx.search(sql_technique_text(query)):
        return None
    return 'the rows match, but this question asks for %s. %s' % (req.get('label'), req.get('why'))


def sql_extra_miss(q):
    return 'Right for the rows of today, but not with more rows: %s' % q['required'].get('extra_why')


def _sql_template_literal(template, name):
    m = re.search(r'const\s+' + name + r'\s*=\s*`(.*?)`;', template, re.S)
    if not m:
        raise RuntimeError(name + ' not found in the template')
    return m.group(1)


def _sql_field(entry, key):
    """JSON value of `key:{...}` in one question entry, or None."""
    m = re.search(r'\b' + key + r'\s*:\s*\{', entry)
    if not m:
        return None
    end = find_balanced_braces(entry, m.end() - 1)
    if end < 0:
        raise RuntimeError('unbalanced ' + key + ' field')
    return json.loads(entry[m.end() - 1:end])


def extract_sql_questions(template):
    """Every SQL question entry as {id, expected_query, order_sensitive,
    required, qa}. `required` and `qa` are written as strict JSON."""
    out = []
    for m in re.finditer(r"\{\s*id:'(sql_[a-z0-9_]+)'", template):
        end = find_balanced_braces(template, m.start())
        entry = template[m.start():end]
        eq = re.search(r'expected_query:"((?:[^"\\]|\\.)*)"', entry)
        out.append({
            'id': m.group(1),
            'expected_query': json.loads('"' + eq.group(1) + '"') if eq else '',
            'order_sensitive': bool(re.search(r'\border_sensitive\s*:\s*true', entry)),
            'required': _sql_field(entry, 'required'),
            'qa': _sql_field(entry, 'qa'),
        })
    return out


class SqlRunner:
    """The seeded schema in the page's SQLite; grade() mirrors SqlEngine.evaluate for
    one statement: statementMiss, rows like _compare / _compareSet, then
    techniqueMiss, then the rows again on seed + required.extra_seed."""

    def __init__(self, template):
        import page_sqlite as sqlite3
        self._sqlite3 = sqlite3
        self.schema = _sql_template_literal(template, 'SCHEMA_SQL')
        self.seed = _sql_template_literal(template, 'SEED_SQL')

    def run(self, sql, extra=None):
        db = self._sqlite3.connect(':memory:')
        try:
            db.executescript(self.schema)
            db.executescript(self.seed)
            if extra:
                db.executescript(extra)
            cur = db.execute(sql)
            cols = [d[0] for d in (cur.description or [])]
            return cols, [list(r) for r in cur.fetchall()]
        finally:
            db.close()

    @staticmethod
    def _key(row):
        return '\x01'.join('\x00' if v is None else str(v) for v in row)

    def compare(self, user, exp, order_sensitive):
        (uc, ur), (ec, er) = user, exp
        if len(uc) != len(ec):
            return 'column count: got %d, expected %d' % (len(uc), len(ec))
        if len(ur) != len(er):
            return 'row count: got %d, expected %d' % (len(ur), len(er))
        if not order_sensitive:
            ur, er = sorted(ur, key=self._key), sorted(er, key=self._key)
        for i, (a, b) in enumerate(zip(ur, er)):
            for x, y in zip(a, b):
                num = isinstance(x, (int, float)) and isinstance(y, (int, float))
                if not ((x is None and y is None) or (abs(x - y) < 1e-9 if num else str(x) == str(y))):
                    return 'row %d differs' % (i + 1)
        return None

    def grade(self, query, q):
        one = sql_statement_miss(query, q)
        if one:
            return {'ok': False, 'detail': one, 'rows_match': False}
        try:
            user = self.run(query)
        except self._sqlite3.Error as e:
            return {'ok': False, 'detail': 'SQL error: %s' % e}
        bad = self.compare(user, self.run(q['expected_query']), q['order_sensitive'])
        if bad:
            return {'ok': False, 'detail': bad, 'rows_match': False}
        miss = sql_technique_miss(query, q)
        if miss:
            return {'ok': False, 'detail': miss, 'rows_match': True}
        extra = (q.get('required') or {}).get('extra_seed')
        if isinstance(extra, str):
            try:
                more = self.run(query, extra)
            except self._sqlite3.Error:
                more = None
            if more is None or self.compare(more, self.run(q['expected_query'], extra), q['order_sensitive']):
                return {'ok': False, 'detail': sql_extra_miss(q), 'rows_match': True}
        return {'ok': True}


def run_sql_cases(template):
    """(per-question rows, counts, failures, problems) for SQL questions."""
    qs = extract_sql_questions(template)
    runner = SqlRunner(template)
    per_q, failures, problems = [], [], []
    for src, want in SQL_TEXT_VECTORS:
        got = sql_technique_text(src)
        if got != want:
            problems.append('sql_technique_text(%r) = %r, want %r' % (src, got, want))
    for src, want in SQL_STATEMENT_VECTORS:
        got = sql_statement_count(src)
        if got != want:
            problems.append('sql_statement_count(%r) = %r, want %r' % (src, got, want))
    counts = [0, 0, 0, 0]   # accept pass, accept fail, reject pass, reject fail
    for q in qs:
        req = q['required']
        if req is not None:
            if not (isinstance(req.get('pattern'), str) and req.get('label') and req.get('why')):
                problems.append('%s: required needs pattern, label and why' % q['id'])
                continue
            try:
                re.compile(req['pattern'], SQL_RE_FLAGS)
            except re.error as e:
                problems.append('%s: required pattern does not compile: %s' % (q['id'], e))
                continue
            if re.search(r'\\[sS]', req['pattern']):
                problems.append('%s: required pattern uses \\s (JS reads it as Unicode whitespace, '
                                'Python re.ASCII and SQLite do not): spell it [ \\t\\n\\r\\f]' % q['id'])
            if 'extra_seed' in req:
                if not (isinstance(req['extra_seed'], str) and req.get('extra_why')):
                    problems.append('%s: extra_seed needs a SQL string and extra_why' % q['id'])
                    continue
                # The extra rows must change the key's answer, or they test nothing.
                if not runner.compare(runner.run(q['expected_query']),
                                      runner.run(q['expected_query'], req['extra_seed']), q['order_sensitive']):
                    problems.append('%s: extra_seed does not change the key\'s rows' % q['id'])
        # Every key satisfies its own technique check.
        if not runner.grade(q['expected_query'], q).get('ok'):
            problems.append('%s: expected_query fails its own grade' % q['id'])
        if q['qa'] is not None and req is None:
            problems.append('%s: SQL qa cases need a required field' % q['id'])
        if req is None:
            continue
        qa = q['qa'] or {}
        if not qa.get('accept') or not qa.get('reject'):
            problems.append('%s: required needs qa accept and reject cases' % q['id'])
        a_p = a_f = r_p = r_f = 0
        needles = [q['expected_query']] + list(qa.get('accept') or [])
        for src in qa.get('accept') or []:
            r = runner.grade(src, q)
            if r.get('ok'):
                a_p += 1
            else:
                a_f += 1
                failures.append({'qid': q['id'], 'kind': 'accept', 'input': src,
                                 'actual': 'ok=False, detail=' + str(r.get('detail'))})
        technique_rejects = 0
        for rj in qa.get('reject') or []:
            r = runner.grade(rj['input'], q)
            want = rj.get('expect_msg', '')
            leak = next((n for n in needles if _squash(n) and _squash(n) in _squash(r.get('detail'))), None)
            if r.get('ok') or (want and want not in (r.get('detail') or '')) or leak:
                r_f += 1
                failures.append({'qid': q['id'], 'kind': 'reject', 'input': rj['input'],
                                 'actual': 'ok=%s, detail=%s%s' % (r.get('ok'), r.get('detail'),
                                                                   ' (quotes a key or accept)' if leak else ''),
                                 'expected_msg': want})
            else:
                r_p += 1
                technique_rejects += 1 if r.get('rows_match') else 0
        if not technique_rejects:
            problems.append('%s: no reject returns the right rows without the technique' % q['id'])
        counts = [counts[0] + a_p, counts[1] + a_f, counts[2] + r_p, counts[3] + r_f]
        per_q.append(('sql', q['id'], a_p, a_f, r_p, r_f))
    return qs, per_q, counts, failures, problems


# ============================================================
# Harness runner.
# ============================================================

_RE_SIMPLE_BINDING = re.compile(r"^(mut )?[a-z_][a-z0-9_]*$")


def check_type_data(questions):
    """Every graded binding and closure parameter has a known type, so a
    learner's annotation can always be checked: a `let` the key leaves
    unannotated needs a `binding_types` entry, and the key's closures need
    `closure_types` with one type per parameter."""
    problems = []
    for _, q in questions:
        qid = q.get('id', '?')
        a = q.get('assertion') or {}
        canon = canonical_form(a.get('structure') or '')
        bt = a.get('binding_types') or {}
        unannotated = set()
        for pat, ty, _ in strip_let_annotations(canon)[1]:
            if not _RE_SIMPLE_BINDING.match(pat):
                continue
            name = _bare_pat(pat)
            if ty is None:
                unannotated.add(name)
                if name not in bt:
                    problems.append('%s: `let %s` has no annotation and no binding_types entry' % (qid, name))
        for name in bt:
            if name not in unannotated:
                problems.append('%s: binding_types names `%s`, which is not an unannotated let of the key'
                                % (qid, name))
        params = [[x for x in _split_top(p, ',', True) if x] if p else [] for p in closure_params(canon)]
        ct = a.get('closure_types')
        if params and ct is None:
            problems.append('%s: the key has closures but no closure_types' % qid)
        elif ct is not None and [len(x) for x in ct] != [len(x) for x in params]:
            problems.append('%s: closure_types %r does not match the closure parameters of the key %r'
                            % (qid, ct, params))
    return problems


def run_harness(leak_only=False):
    template = TEMPLATE_PATH.read_text(encoding='utf-8')
    alt_library = extract_alt_library(template)
    rust_tiers = extract_rust_questions(template, alt_library)

    tier_order = ('introductory', 'amateur', 'intermediate', 'experienced', 'master')
    questions = []
    for tier_name in tier_order:
        for q in (rust_tiers.get(tier_name) or []):
            questions.append((tier_name, q))

    if leak_only:
        return 1 if report_feedback_leaks(questions) else 0

    accept_pass = 0
    accept_fail = 0
    reject_pass = 0
    reject_fail = 0
    failures = []
    per_q = []

    for tier_name, q in questions:
        qid = q.get('id', '?')
        qa = q.get('qa', {}) or {}
        accept = qa.get('accept', []) or []
        reject = qa.get('reject', []) or []
        a_pass = a_fail = r_pass = r_fail = 0

        for s in accept:
            r = grade_pattern(s, q)
            if r.get('ok'):
                a_pass += 1
                accept_pass += 1
            else:
                a_fail += 1
                accept_fail += 1
                failures.append({
                    'qid': qid, 'kind': 'accept', 'input': s,
                    'actual': 'ok=False, detail=' + str(r.get('detail', '')),
                })

        for rj in reject:
            inp = rj.get('input', '')
            expect_msg = rj.get('expect_msg', '')
            r = grade_pattern(inp, q)
            if r.get('ok'):
                r_fail += 1
                reject_fail += 1
                failures.append({
                    'qid': qid, 'kind': 'reject', 'input': inp,
                    'actual': 'ok=True (graded as correct, but expected reject)',
                    'expected_msg': expect_msg,
                })
            elif expect_msg and expect_msg not in (r.get('detail') or ''):
                r_fail += 1
                reject_fail += 1
                failures.append({
                    'qid': qid, 'kind': 'reject', 'input': inp,
                    'actual': 'detail=' + str(r.get('detail', '')),
                    'expected_msg': expect_msg,
                })
            else:
                r_pass += 1
                reject_pass += 1

        per_q.append((tier_name, qid, a_pass, a_fail, r_pass, r_fail))

    sql_qs, sql_per_q, sql_counts, sql_failures, sql_problems = run_sql_cases(template)
    rust_counts = (accept_pass, accept_fail, reject_pass, reject_fail)
    accept_pass += sql_counts[0]
    accept_fail += sql_counts[1]
    reject_pass += sql_counts[2]
    reject_fail += sql_counts[3]
    failures += sql_failures
    per_q += sql_per_q

    print('v4.0 Stage 2 QA harness - Rust pattern-match grader (+ v4.4.0 SQL technique checks)')
    print('source: ' + str(TEMPLATE_PATH))
    print('questions: %d  (%d tiers populated)' % (
        len(questions),
        sum(1 for t in tier_order if rust_tiers.get(t)),
    ))
    print('')
    print('  %-14s  %-12s   accept       reject' % ('tier', 'qid'))
    print('  %-14s  %-12s  pass fail    pass fail' % ('----', '---'))
    for tier_name, qid, a_p, a_f, r_p, r_f in per_q:
        print('  %-14s  %-12s  %4d %4d    %4d %4d' % (tier_name, qid, a_p, a_f, r_p, r_f))
    print('')
    print('TOTAL: accept %d pass / %d fail   reject %d pass / %d fail' % (
        accept_pass, accept_fail, reject_pass, reject_fail,
    ))
    print('  rust: accept %d / %d   reject %d / %d' % rust_counts)
    print('  sql:  accept %d / %d   reject %d / %d   (%d SQL questions; required on %s)' % (
        tuple(sql_counts) + (len(sql_qs), ', '.join(q['id'] for q in sql_qs if q['required'] is not None) or 'none')))
    print('sql data: %d problems' % len(sql_problems))
    for d in sql_problems:
        print('  ' + d)

    data_problems = check_type_data(questions)
    print('type data: %d binding/closure type problems' % len(data_problems))
    for d in data_problems:
        print('  ' + d)
    leaks = report_feedback_leaks(questions)
    if data_problems or leaks or sql_problems:
        return 1

    if failures:
        print('')
        print('FAILURES (%d):' % len(failures))
        for f in failures:
            print('  [%s] %s' % (f['qid'], f['kind']))
            print('     input:    %r' % f['input'])
            print('     actual:   %s' % f['actual'])
            if 'expected_msg' in f:
                print('     expected: %r (substring of detail)' % f['expected_msg'])
        return 1

    print('')
    print('ALL GREEN.')
    return 0


if __name__ == '__main__':
    sys.exit(run_harness(leak_only='--feedback-leak' in sys.argv[1:]))
