#!/usr/bin/env python3
"""tests/cpp_compile_gate.py - compile every C++ / CUDA answer the grader knows.

The C++ and CUDA tracks are graded by pattern match (CppEngine / CudaEngine),
so nothing in the browser compiles a learner's answer. This gate makes sure
the grader's data is real code on the pinned compilers (spec section 8.3):

  * every canonical `structure`, every `structure_alts` entry and every
    accept must compile;
  * every init form that rule P11 admits for a key declaration is generated
    and compiled (the gate checks the rules, not only the data);
  * a reject that compiles must carry a reason. With a bank file (the
    `{cpp:[...], cuda:[...]}` shape of spec 6.3) the measured result must
    also equal the reject's `compiles` field, and a compiling reject needs a
    `why`. With the template (or a `pattern_qa.mjs --dump`), a compiling
    reject needs `intentional`, and an `intentional` on a reject that does
    not compile is stale.

Each snippet becomes one unit:

    namespace q_<id>_<k> {
    #line 1 "<id>.<k>"
    <ctx.prelude> <wrap(ctx, src)> <type asserts>
    }

wrap: `fn` -> `ctx.sig { ctx.pre \\n src \\n }`, `item` -> src,
`member` -> `ctx.head src ctx.tail`. `#include` lines in ctx.prelude are
hoisted to the top of the translation unit. Snippets that must compile are
batched (one TU per tier and flag set); a failing batch drops the snippets
the diagnostics are attributed to (by the `#line` name) and is rebuilt until
it compiles. Rejects are compiled one per TU, so one cannot mask another.

Backends:
  default     local g++ (cpp) or nvcc (cuda), flags per decision D24.
  --godbolt   Compiler Explorer (godbolt.org): gcc 13.3 (g133) for C++,
              nvcc 12.9.1 (nvcc129u1) for CUDA. Local use only, never CI.
              Only this project's public question snippets are sent.
              Requests are spaced at least 1 s apart and retried with
              backoff on 429 / 5xx.

  --cache DIR stores every compile result as DIR/<sha256>.json, keyed by
  sha256(compiler id + flags + TU source). A cached TU is never re-sent.

Input (first that applies):
  --bank FILE      bank JSON `{cpp:[...], cuda:[...]}` (spec 6.3), or the
                   `pattern_qa.mjs --dump` shape `{cpp:[{id, ctx, structure,
                   structure_alts, accept, reject, decl_types, init,
                   gate_flags}]}`;
  --template FILE  the CPP/CUDA_QUESTIONS blocks of src/index.template.html
                   (default when --bank is not given).

Parallelism: the local backend compiles batches and rejects on a pool of
--jobs worker threads (default: os.cpu_count()); --godbolt always uses one,
so its requests stay spaced. Each work item logs into its own buffer and the
buffers are printed in submission order, so the output does not depend on
the job count or on scheduling.

Usage:
  python3 tests/cpp_compile_gate.py --track cpp|cuda [--godbolt] [--cache DIR]
          [--bank FILE | --template FILE] [--report FILE] [--strict-forms]
          [--jobs N] [-v]
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE_PATH = ROOT / 'src' / 'index.template.html'

TIERS = ('introductory', 'amateur', 'intermediate', 'experienced', 'master')
TIER_STEM = {'intro': 'introductory', 'ama': 'amateur', 'int': 'intermediate',
             'exp': 'experienced', 'mas': 'master'}

# ------------------------------------------------------------------
# Compilers and flags (D23, D24).
# ------------------------------------------------------------------
HEADERS_CPP = ['iostream', 'vector', 'string', 'string_view', 'array', 'memory', 'utility',
               'algorithm', 'numeric', 'type_traits', 'cmath', 'cstddef', 'cstdio', 'mutex',
               'immintrin.h']
HEADERS_CUDA = HEADERS_CPP + ['cuda_runtime.h', 'cuda_fp16.h', 'mma.h']

FLAGS = {
    'cpp': ['-std=c++17', '-fsyntax-only', '-pedantic-errors', '-Wall', '-Werror=return-type',
            '-mavx2', '-mfma', '-fdiagnostics-color=never'],
    'cuda': ['-std=c++17', '-arch=sm_80', '-c', '-x', 'cu', '-o', '/dev/null'],
}
GODBOLT_IDS = {'cpp': ('c++', 'g133'), 'cuda': ('cuda', 'nvcc129u1')}
GODBOLT_BASE = 'https://godbolt.org/api'
USER_AGENT = 'ghost-training-terminal-ci-gate'

BATCH_MAX = 100     # must-compile snippets per TU (spec: ~100)

# ------------------------------------------------------------------
# Loading. Every source is normalised to one record per question:
#   {id, tier, ctx, structure, structure_alts, accept, reject, decl_types,
#    init, gate_flags}
# where reject = [{input, compiles (bool | None), reason (str | None)}].
# `compiles` is None when the source does not state a measured value (the
# template / dump): then "compiles" must equal "has a reason".
# ------------------------------------------------------------------


def tier_of(qid):
    m = re.search(r'_(intro|ama|int|exp|mas)_\d+$', qid)
    return TIER_STEM[m.group(1)] if m else 'misc'


def _uniq(seq):
    out, seen = [], set()
    for s in seq:
        if s not in seen:
            seen.add(s)
            out.append(s)
    return out


def from_bank_question(q):
    """Spec 6.3 bank shape (canonical / accept / reject[] / grading)."""
    g = q.get('grading') or {}
    rejects = []
    for r in q.get('reject') or []:
        comp = r.get('compiles')
        reason = r.get('intentional') or (r.get('why') if comp else None)
        rejects.append({'input': r['input'], 'compiles': comp, 'reason': reason,
                        'why': r.get('why')})
    return {
        'id': q['id'], 'tier': q.get('tier') or tier_of(q['id']), 'ctx': q.get('ctx') or {},
        'structure': q['canonical'],
        'structure_alts': list(g.get('structure_alts') or []),
        'accept': list(q.get('accept') or []),
        'reject': rejects,
        'decl_types': q.get('decl_types') or g.get('decl_types') or {},
        'init': g.get('init') or {},
        'gate_flags': list(g.get('gate_flags') or []),
    }


def from_template_question(q, tier=None):
    """Template shape (spec 2.2) and the pattern_qa.mjs --dump shape."""
    a = q.get('assertion') or {}
    qa = q.get('qa') or {}
    structure = a.get('structure', q.get('structure'))
    alts = a.get('structure_alts', q.get('structure_alts')) or []
    accept = qa.get('accept', q.get('accept')) or []
    rej = qa.get('reject', q.get('reject')) or []
    rejects = []
    for r in rej:
        if isinstance(r, str):
            r = {'input': r}
        rejects.append({'input': r['input'], 'compiles': r.get('compiles'),
                        'reason': r.get('intentional'), 'why': r.get('why')})
    return {
        'id': q['id'], 'tier': tier or q.get('tier') or tier_of(q['id']), 'ctx': q.get('ctx') or {},
        'structure': structure,
        'structure_alts': list(alts),
        # qa.accept repeats the structure and the alternates (6.1); they are
        # checked once, under their own kind.
        'accept': [s for s in accept if s != structure and s not in alts],
        'reject': rejects,
        'decl_types': a.get('decl_types', q.get('decl_types')) or {},
        'init': a.get('init', q.get('init')) or {},
        'gate_flags': list(q.get('gate_flags') or []),
    }


def _questions_from_track_value(val):
    """A track value is a list of questions or a {tier: [questions]} map."""
    if isinstance(val, list):
        return [(None, q) for q in val]
    if isinstance(val, dict):
        out = []
        for tier in TIERS:
            for q in val.get(tier) or []:
                out.append((tier, q))
        return out
    raise SystemExit('cpp_compile_gate: unrecognised question block')


def load_bank_file(path, track):
    data = json.loads(Path(path).read_text(encoding='utf-8'))
    if track not in data:
        raise SystemExit('cpp_compile_gate: %s has no "%s" key' % (path, track))
    out = []
    for tier, q in _questions_from_track_value(data[track]):
        out.append(from_bank_question(q) if 'canonical' in q else from_template_question(q, tier))
    return out


def load_template(path, track):
    """The block between /* CPP_QUESTIONS_BEGIN */ and /* CPP_QUESTIONS_END */
    (CUDA_ for cuda) is pure JSON by D7, apart from the `cpp:` key and the
    trailing comma of the enclosing QUESTIONS object literal."""
    text = Path(path).read_text(encoding='utf-8')
    tag = track.upper()
    m = re.search(r'/\*\s*%s_QUESTIONS_BEGIN\s*\*/(.*?)/\*\s*%s_QUESTIONS_END\s*\*/' % (tag, tag),
                  text, re.S)
    if not m:
        raise SystemExit('cpp_compile_gate: no %s_QUESTIONS_BEGIN/END block in %s '
                         '(use --bank FILE before Phase A lands)' % (tag, path))
    body = m.group(1).strip()
    body = re.sub(r'^"?%s"?\s*:\s*' % re.escape(track), '', body)
    body = body.rstrip().rstrip(',')
    val = json.loads(body)
    return [from_template_question(q, tier) for tier, q in _questions_from_track_value(val)]


# ------------------------------------------------------------------
# Literal masking (balance pre-check, declaration scanning).
# ------------------------------------------------------------------

def mask_literals(src):
    """Replace the contents of string / char literals and comments with
    spaces (same length), so bracket counting and regex scans see code only."""
    out = list(src)
    i, n = 0, len(src)
    while i < n:
        c = src[i]
        if c == '/' and i + 1 < n and src[i + 1] == '/':
            j = src.find('\n', i)
            j = n if j < 0 else j
            for k in range(i, j):
                out[k] = ' '
            i = j
        elif c == '/' and i + 1 < n and src[i + 1] == '*':
            j = src.find('*/', i + 2)
            j = n if j < 0 else j + 2
            for k in range(i, j):
                if out[k] != '\n':
                    out[k] = ' '
            i = j
        elif c in '"\'':
            j = i + 1
            while j < n and src[j] != c and src[j] != '\n':
                j += 2 if src[j] == '\\' else 1
            for k in range(i + 1, min(j, n)):
                out[k] = ' '
            i = j + 1
        else:
            i += 1
    return ''.join(out)


def balanced(src):
    stack = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for c in mask_literals(src):
        if c in '([{':
            stack.append(c)
        elif c in ')]}':
            if not stack or stack.pop() != pairs[c]:
                return False
    return not stack


def split_top(s, sep=','):
    """Split on top-level separators (outside () [] {} <> is not tracked:
    template arguments in initialisers are rare and never contain commas
    in this bank)."""
    parts, depth, cur = [], 0, ''
    m = mask_literals(s)
    for i, c in enumerate(s):
        mc = m[i]
        if mc in '([{':
            depth += 1
        elif mc in ')]}':
            depth -= 1
        if mc == sep and depth == 0:
            parts.append(cur.strip())
            cur = ''
        else:
            cur += c
    if cur.strip():
        parts.append(cur.strip())
    return parts


# ------------------------------------------------------------------
# Snippets and TU assembly.
# ------------------------------------------------------------------

class Snippet:
    def __init__(self, q, kind, src, k, expect=None, reason=None, why=None, note=''):
        self.q = q
        self.qid = q['id']
        self.kind = kind     # canonical | alt | accept | init-form | scalar-form | reject
        self.src = src
        self.k = k
        self.expect = expect          # reject: measured `compiles` from the bank (or None)
        self.reason = reason          # reject: why a compiling reject is still rejected
        self.why = why
        self.note = note              # generated forms: which rule / declaration
        self.compiles = None
        self.error = ''

    @property
    def name(self):
        return '%s.%d' % (self.qid, self.k)

    @property
    def must_compile(self):
        return self.kind in ('canonical', 'alt', 'accept', 'init-form')

    @property
    def flags_extra(self):
        return tuple(self.q.get('gate_flags') or ())


def split_prelude(prelude):
    inc, rest = [], []
    for line in (prelude or '').split('\n'):
        (inc if line.strip().startswith('#include') else rest).append(line)
    return [l.strip() for l in inc], '\n'.join(rest).strip()


def wrap(ctx, src):
    kind = ctx.get('kind', 'item')
    if kind == 'fn':
        pre = ctx.get('pre') or ''
        return '%s {\n%s%s\n}' % (ctx['sig'], (pre + '\n') if pre else '', src)
    if kind == 'member':
        return '%s\n%s\n%s' % (ctx.get('head', ''), src, ctx.get('tail', ''))
    return src


def unit_text(sn):
    _, prelude = split_prelude(sn.q['ctx'].get('prelude'))
    body = wrap(sn.q['ctx'], sn.src)
    parts = ['namespace q_%s_%d {' % (sn.qid, sn.k), '#line 1 "%s"' % sn.name]
    if prelude:
        parts.append(prelude)
    parts.append(body)
    parts.append('}')
    return '\n'.join(parts)


def build_tu(track, snippets):
    headers = HEADERS_CUDA if track == 'cuda' else HEADERS_CPP
    lines = ['#include <%s>' % h for h in headers]
    extra = []
    for sn in snippets:
        inc, _ = split_prelude(sn.q['ctx'].get('prelude'))
        extra.extend(inc)
    lines.extend(_uniq(extra))
    lines.append('#line 1 "gate_tu"')
    for sn in snippets:
        lines.append(unit_text(sn))
    return '\n'.join(lines) + '\n'


# ------------------------------------------------------------------
# Generated equivalence forms (spec 8.3, rule P11 / D13 / D14).
# ------------------------------------------------------------------

SCALAR_TYPES = {
    'bool', 'char', 'signed char', 'unsigned char', 'short', 'unsigned short', 'int', 'unsigned',
    'unsigned int', 'signed', 'long', 'unsigned long', 'long long', 'unsigned long long',
    'float', 'double', 'long double', 'size_t', 'std::size_t', 'ptrdiff_t', 'std::ptrdiff_t',
    'int8_t', 'int16_t', 'int32_t', 'int64_t', 'uint8_t', 'uint16_t', 'uint32_t', 'uint64_t',
    'std::int32_t', 'std::int64_t', 'std::uint32_t', 'std::uint64_t',
    'cudaError_t', 'cudaStream_t', 'cudaEvent_t',
    '__m128', '__m128d', '__m128i', '__m256', '__m256d', '__m256i',
}
DECL_RE = re.compile(
    r'(?P<lead>(?:^|(?<=[;{}(\n]))[ \t]*)'
    r'(?P<spec>(?:(?:const|constexpr|static|volatile)\s+)*)'
    r'(?P<type>(?:std::)?[A-Za-z_][\w:]*(?:\s+(?:int|long|char|short|double))*(?:<[^;=(){}]*>)?)'
    r'(?P<ptr>\s*\*+\s*|\s+)'
    r'(?P<name>[A-Za-z_]\w*)\s*'
    r'(?P<init>=\s*\{(?P<eqbr>[^;{}]*)\}|=(?!=)(?P<eq>[^;{}]*)|\((?P<par>[^;{}]*)\)|\{(?P<br>[^;{}]*)\})'
    r'\s*;')
NOT_TYPES = {'return', 'else', 'case', 'goto', 'delete', 'throw', 'typedef', 'using', 'new'}


def find_decls(src):
    """Declarations with one initialiser in a key: [(match, type, name, kind, args)].
    kind is 'eq' | 'paren' | 'brace' | 'eqbrace'."""
    masked = mask_literals(src)
    out = []
    for m in DECL_RE.finditer(masked):
        ty = m.group('type').strip()
        if ty in NOT_TYPES or ty.split('::')[-1] in NOT_TYPES:
            continue
        g = {k: (src[m.start(k):m.end(k)] if m.group(k) is not None else None)
             for k in ('eq', 'par', 'br', 'eqbr')}
        if g['eqbr'] is not None:
            kind, args = 'eqbrace', split_top(g['eqbr'])
        elif g['eq'] is not None:
            kind, args = 'eq', [g['eq'].strip()]
        elif g['par'] is not None:
            kind, args = 'paren', split_top(g['par'])
        else:
            kind, args = 'brace', split_top(g['br'])
        out.append((m, ty, m.group('ptr'), m.group('name'), kind, args))
    return out


def init_forms(cls, ty, name, kind, args):
    """Every spelling P11 admits for a class-type declaration of class `cls`."""
    a = ', '.join(args)
    forms = []
    if cls in ('direct', 'copy'):
        forms += ['%s %s(%s);' % (ty, name, a), '%s %s{%s};' % (ty, name, a),
                  '%s %s = %s(%s);' % (ty, name, ty, a)]
    if cls == 'copy':
        forms += ['%s %s = %s{%s};' % (ty, name, ty, a)]
        if len(args) == 1:
            forms += ['%s %s = %s;' % (ty, name, a), '%s %s = {%s};' % (ty, name, a)]
    if cls == 'list':
        forms += ['%s %s{%s};' % (ty, name, a), '%s %s = {%s};' % (ty, name, a),
                  '%s %s({%s});' % (ty, name, a)]
    return _uniq(forms)


def scalar_forms(spec, ty, ptr, name, args):
    """P11 for arithmetic / pointer / enum declarations: = e == (e) == {e} == = {e}.
    `auto` never gets `= {e}` (an initializer_list)."""
    e = args[0]
    head = '%s%s%s%s' % (spec, ty, ptr, name)
    if ty == 'auto':
        return ['%s(%s);' % (head, e), '%s{%s};' % (head, e)]
    return ['%s = %s;' % (head, e), '%s(%s);' % (head, e), '%s{%s};' % (head, e),
            '%s = {%s};' % (head, e)]


VALUE_CAT = {'lvalue': '&', 'xvalue': '&&', 'prvalue': ''}


def deduce_as_type(deduce):
    m = re.match(r'^(.*\S)\s+(lvalue|xvalue|prvalue)$', deduce.strip())
    if not m:
        return None
    return m.group(1) + VALUE_CAT[m.group(2)]


def generated_forms(q, start_k):
    """Snippets for rule P11 (init classes and scalar forms) and, when the
    question has decl_types, the D14 type / deduce asserts."""
    out = []
    k = start_k
    keys = [('canonical', q['structure'])] + [('alt', s) for s in q['structure_alts']]
    init = q.get('init') or {}
    decl_types = q.get('decl_types') or {}
    fn_scope = q['ctx'].get('kind') == 'fn'
    seen = set()
    for key_kind, key in keys:
        for m, ty, ptr, name, kind, args in find_decls(key):
            spec = m.group('spec')
            stmt = (m.start() + len(m.group('lead')), m.end())
            before, after = key[:stmt[0]], key[stmt[1]:]
            if name in init:
                cls = init[name]
                t = ty
                forms = []
                if ty == 'auto':
                    # The explicit type the auto declaration deduces.
                    t = 'std::decay_t<decltype(%s)>' % (args[0] if len(args) == 1 else ', '.join(args))
                    forms += ['auto %s(%s);' % (name, ', '.join(args)),
                              'auto %s{%s};' % (name, ', '.join(args))] if len(args) == 1 else []
                assert_t = t
                if name in decl_types and decl_types[name].get('type'):
                    assert_t = None   # checked by the D14 assert below
                forms += init_forms(cls, t, name, kind, args)
                for f in forms:
                    chk = ''
                    if fn_scope and assert_t:
                        chk = ' static_assert(std::is_same_v<decltype(%s), %s>, "P11 %s");' % (
                            name, assert_t, name)
                    src = before + spec + f + chk + after
                    if (q['id'], src) in seen:
                        continue
                    seen.add((q['id'], src))
                    out.append(Snippet(q, 'init-form', src, k,
                                       note='P11 %s `%s` (%s): %s' % (cls, name, key_kind, f)))
                    k += 1
            elif len(args) == 1 and (ty in SCALAR_TYPES or ptr.strip().startswith('*') or ty == 'auto'):
                # Scalars are free across all four forms (P11). `T x()` and
                # multi-argument forms are never generated.
                for f in scalar_forms(spec, ty, ptr if ptr.strip() else ' ', name, args):
                    src = before + f + after
                    if src == key or (q['id'], src) in seen:
                        continue
                    seen.add((q['id'], src))
                    out.append(Snippet(q, 'scalar-form', src, k,
                                       note='P11 scalar `%s` (%s): %s' % (name, key_kind, f)))
                    k += 1
            # D14: type and deduce asserts, when decl_types is authored.
            dt = decl_types.get(name)
            # Only statement-level declarations of a fn body: a for-init or
            # nested-block declaration has no place for the assert block.
            mb = mask_literals(before)
            stmt_level = (mb.count('(') == mb.count(')') and mb.count('{') == mb.count('}'))
            if dt and fn_scope and key_kind == 'canonical' and stmt_level:
                # decl_types spell types with std:: stripped (2.2), so the
                # asserts sit in a block with `using namespace std;`.
                init_txt = args[0] if len(args) == 1 else None
                checks = []
                if dt.get('type') and init_txt is not None:
                    # (a) the decltype of the declared name is `type`. An `auto`
                    # key is re-declared with auto (its deduction is the type);
                    # a key with an explicit type keeps its own declaration,
                    # since `auto` could deduce something else (cpp_mas_06:
                    # `std::size_t idx = <int expression>`; cpp_exp_06: a
                    # lock_guard from a mutex). The key's specifiers are kept.
                    if ty == 'auto':
                        decl_txt = '%sauto %s = %s;' % (spec, name, init_txt)
                    else:
                        decl_txt = key[stmt[0]:stmt[1]].strip()
                        if not decl_txt.endswith(';'):
                            decl_txt += ';'
                    checks.append(('%s static_assert(is_same_v<decltype(%s), %s>, '
                                   '"D14 type %s");' % (decl_txt, name, dt['type'], name)))
                dat = deduce_as_type(dt.get('deduce') or '')
                if dat and init_txt is not None:
                    # (b) the initialiser's type and value category is `deduce`.
                    checks.append(('static_assert(is_same_v<decltype((%s)), %s>, "D14 deduce %s");'
                                   % (init_txt, dat, name)))
                for c in checks:
                    src = before + '{ using namespace std; ' + c + ' }\n' + key[stmt[0]:]
                    out.append(Snippet(q, 'init-form', src, k, note='D14 %s: %s' % (name, c)))
                    k += 1
    return out


# ------------------------------------------------------------------
# Collect.
# ------------------------------------------------------------------

def collect(questions):
    out = []
    for q in questions:
        k = 0
        seen = {}

        def add(kind, src, **kw):
            nonlocal k
            prev = seen.get(src)
            if prev is not None:
                if prev.must_compile and kind == 'reject':
                    problems_early.append('%s: %r is both an accept and a reject' % (q['id'], src))
                return
            sn = Snippet(q, kind, src, k, **kw)
            seen[src] = sn
            out.append(sn)
            k += 1
        add('canonical', q['structure'])
        for s in q['structure_alts']:
            add('alt', s)
        for s in q['accept']:
            add('accept', s)
        for r in q['reject']:
            add('reject', r['input'], expect=r['compiles'], reason=r['reason'], why=r.get('why'))
        for sn in generated_forms(q, k + 1000):
            out.append(sn)
    return out


problems_early = []

# ------------------------------------------------------------------
# Backends.
# ------------------------------------------------------------------


class Cache:
    def __init__(self, d):
        self.dir = Path(d) if d else None
        if self.dir:
            self.dir.mkdir(parents=True, exist_ok=True)
        self.hits = 0
        self._lock = threading.Lock()

    @staticmethod
    def key(cid, flags, source):
        return hashlib.sha256('\0'.join((cid, ' '.join(flags), source)).encode('utf-8')).hexdigest()

    def get(self, k):
        if not self.dir:
            return None
        p = self.dir / (k + '.json')
        if p.exists():
            with self._lock:
                self.hits += 1
            return json.loads(p.read_text(encoding='utf-8'))
        return None

    def put(self, k, val):
        if self.dir:
            tmp = self.dir / ('%s.%d.tmp' % (k, threading.get_ident()))
            tmp.write_text(json.dumps(val), encoding='utf-8')
            os.replace(tmp, self.dir / (k + '.json'))


class LocalBackend:
    def __init__(self, track, exe=None):
        self.track = track
        self.exe = exe or ('nvcc' if track == 'cuda' else 'g++')
        self.cid = 'local-' + os.path.basename(self.exe)
        self.calls = 0
        self._lock = threading.Lock()
        if not shutil.which(self.exe):
            raise SystemExit('cpp_compile_gate: %s not found (use --godbolt locally)' % self.exe)

    def version(self):
        r = subprocess.run([self.exe, '--version'], capture_output=True, text=True)
        return (r.stdout or r.stderr).strip()

    def compile(self, source, flags):
        with self._lock:
            self.calls += 1
        suffix = '.cu' if self.track == 'cuda' else '.cpp'
        flags = [os.devnull if f == '/dev/null' else f for f in flags]
        with tempfile.TemporaryDirectory() as d:
            p = os.path.join(d, 'gate' + suffix)
            with open(p, 'w', encoding='utf-8', newline='\n') as f:
                f.write(source)
            # LC_ALL=C: ASCII quotes in diagnostics (g++ prints U+2018/2019
            # under a UTF-8 locale, which came out as mojibake in CI).
            r = subprocess.run([self.exe] + flags + [p], capture_output=True, text=True, cwd=d,
                               encoding='utf-8', errors='replace',
                               env=dict(os.environ, LC_ALL='C'))
            return {'ok': r.returncode == 0, 'stderr': r.stderr, 'timed_out': False}


class GodboltBackend:
    SPACING = 1.0     # seconds between requests (spec >= 1 s)

    def __init__(self, track):
        self.track = track
        self.lang, self.cid = GODBOLT_IDS[track]
        self.calls = 0
        self.last = 0.0
        self.info = None

    def _request(self, url, payload=None):
        hdrs = {'Accept': 'application/json', 'User-Agent': USER_AGENT}
        data = None
        if payload is not None:
            hdrs['Content-Type'] = 'application/json'
            data = json.dumps(payload).encode('utf-8')
        delay = 4.0
        for attempt in range(7):
            wait = self.SPACING - (time.time() - self.last)
            if wait > 0:
                time.sleep(wait)
            try:
                req = urllib.request.Request(url, data=data, headers=hdrs)
                with urllib.request.urlopen(req, timeout=180) as resp:
                    out = json.load(resp)
                self.last = time.time()
                return out
            except urllib.error.HTTPError as exc:
                self.last = time.time()
                if exc.code == 429 or exc.code >= 500:
                    ra = exc.headers.get('Retry-After') if exc.headers else None
                    time.sleep(max(delay, float(ra) if ra and ra.isdigit() else 0))
                    delay *= 2
                    continue
                raise
            except (urllib.error.URLError, TimeoutError, ConnectionError):
                self.last = time.time()
                if attempt == 6:
                    raise
                time.sleep(delay)
                delay *= 2
        raise SystemExit('cpp_compile_gate: godbolt kept failing for %s' % url)

    def version(self):
        if self.info is None:
            lst = self._request('%s/compilers/%s?fields=id,name,semver' % (GODBOLT_BASE, self.lang))
            hit = [c for c in lst if c['id'] == self.cid]
            if not hit:
                raise SystemExit('cpp_compile_gate: compiler id %s not on godbolt' % self.cid)
            self.info = hit[0]
        return 'Compiler Explorer %s (%s, %s)' % (self.cid, self.info['name'], self.info['semver'])

    def compile(self, source, flags):
        self.calls += 1
        payload = {
            'source': source, 'lang': self.lang,
            'options': {'userArguments': ' '.join(flags),
                        'compilerOptions': {'skipAsm': True, 'executorRequest': False},
                        'filters': {'execute': False}},
        }
        d = self._request('%s/compiler/%s/compile' % (GODBOLT_BASE, self.cid), payload)
        stderr = '\n'.join(x.get('text', '') for x in d.get('stderr') or [])
        stdout = '\n'.join(x.get('text', '') for x in d.get('stdout') or [])
        return {'ok': d.get('code') == 0 and not d.get('timedOut'),
                'stderr': (stderr + ('\n' + stdout if stdout else '')).strip(),
                'timed_out': bool(d.get('timedOut'))}


_KEY_LOCKS = {}
_KEY_LOCKS_GUARD = threading.Lock()


def run_compile(backend, cache, source, flags):
    k = Cache.key(backend.cid, flags, source)
    # One compile per key at a time: a worker with the same TU waits and then
    # reads the cache, so call and hit counts do not depend on scheduling.
    with _KEY_LOCKS_GUARD:
        lock = _KEY_LOCKS.setdefault(k, threading.Lock())
    with lock:
        hit = cache.get(k)
        if hit is not None:
            return hit
        res = backend.compile(source, flags)
        if not res.get('timed_out'):
            cache.put(k, res)
        return res


# ------------------------------------------------------------------
# Attribution.
# ------------------------------------------------------------------

RE_GCC = re.compile(r'^(\S+?)\.(\d+):\d+:\d+:\s+(?:fatal )?error')
RE_NVCC = re.compile(r'^(\S+?)\.(\d+)\((\d+)\):\s+(?:catastrophic |fatal )?error')
RE_ANY_LOC = re.compile(r'^(?:In file included from\s+)?([A-Za-z_]\w*?)\.(\d+)[:(]')


def attribute(stderr, names):
    """{snippet name: first error line}. An error inside a header is charged
    to the last snippet named before it (gcc's 'required from here' and
    'In function' context lines)."""
    errs = {}
    last = None
    for line in stderr.splitlines():
        m = RE_GCC.match(line) or RE_NVCC.match(line)
        if m:
            nm = '%s.%s' % (m.group(1), m.group(2))
            if nm in names:
                errs.setdefault(nm, line.strip())
                last = nm
                continue
        m2 = RE_ANY_LOC.match(line.strip())
        if m2 and '%s.%s' % (m2.group(1), m2.group(2)) in names:
            last = '%s.%s' % (m2.group(1), m2.group(2))
            continue
        if re.search(r'\berror\b', line) and last and 'warning' not in line.split('error')[0]:
            if re.match(r'^\S+:\d+:\d+:\s+error|^\S+\(\d+\):\s+error', line):
                errs.setdefault(last, line.strip())
    return errs


# ------------------------------------------------------------------
# Checking.
# ------------------------------------------------------------------

def flags_for(track, extra):
    base = list(FLAGS[track])
    for f in extra:
        if f not in base:
            base.append(f)
    return base


def check_batch(track, backend, cache, snippets, verbose, label, log):
    pending = [s for s in snippets if s.compiles is None]
    for s in pending:
        if not balanced(s.src):
            s.compiles, s.error = False, 'unbalanced delimiters (masked-literal count)'
    pending = [s for s in pending if s.compiles is None]
    if not pending:
        return
    flags = flags_for(track, pending[0].flags_extra)
    rounds = 0
    while pending:
        rounds += 1
        if rounds > 15:
            for s in pending:
                s.error = 'gate gave up after 15 rounds'
            return
        res = run_compile(backend, cache, build_tu(track, pending), flags)
        if res['ok']:
            for s in pending:
                s.compiles = True
            return
        names = {s.name for s in pending}
        errs = attribute(res['stderr'], names)
        if verbose:
            log.append('    %s round %d: %d snippets, %d attributed failures%s'
                       % (label, rounds, len(pending), len(errs),
                          ' (timed out)' if res.get('timed_out') else ''))
        if not errs:
            if len(pending) == 1:
                pending[0].compiles = False
                pending[0].error = ('timed out' if res.get('timed_out') else
                                    (res['stderr'].strip().splitlines() or ['(no diagnostics)'])[-1])
                return
            # Unattributed: split the batch and check the halves.
            mid = len(pending) // 2
            check_batch(track, backend, cache, pending[:mid], verbose, label + 'a', log)
            check_batch(track, backend, cache, pending[mid:], verbose, label + 'b', log)
            return
        for s in pending:
            if s.name in errs:
                s.compiles = False
                s.error = errs[s.name]
        pending = [s for s in pending if s.compiles is None]


def check_single(track, backend, cache, sn):
    if not balanced(sn.src):
        sn.compiles, sn.error = False, 'unbalanced delimiters (masked-literal count)'
        return
    res = run_compile(backend, cache, build_tu(track, [sn]), flags_for(track, sn.flags_extra))
    sn.compiles = bool(res['ok'])
    if not sn.compiles:
        errs = attribute(res['stderr'], {sn.name})
        sn.error = errs.get(sn.name) or ('timed out' if res.get('timed_out') else
                                        (res['stderr'].strip().splitlines() or ['(no diagnostics)'])[-1])


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--track', required=True, choices=('cpp', 'cuda'))
    ap.add_argument('--bank', help='bank JSON {cpp:[...], cuda:[...]} or a pattern_qa.mjs --dump file')
    ap.add_argument('--template', default=str(TEMPLATE_PATH))
    ap.add_argument('--godbolt', action='store_true')
    ap.add_argument('--compiler', help='local compiler executable (default g++ / nvcc)')
    ap.add_argument('--cache', help='directory of cached compile results (sha256 keyed)')
    ap.add_argument('--report', help='write per-snippet results as JSON')
    ap.add_argument('--strict-forms', action='store_true',
                    help='a generated scalar P11 form that does not compile fails the gate')
    ap.add_argument('--only', help='comma-separated question ids (debugging)')
    ap.add_argument('--jobs', type=int, default=0,
                    help='parallel compiles for the local backend (default: CPU count; '
                         '--godbolt always uses 1)')
    ap.add_argument('--dry-run', action='store_true', help='list the snippets; compile nothing')
    ap.add_argument('-v', '--verbose', action='store_true')
    args = ap.parse_args()

    track = args.track
    source = args.bank or args.template
    questions = load_bank_file(args.bank, track) if args.bank else load_template(args.template, track)
    if args.only:
        keep = set(args.only.split(','))
        questions = [q for q in questions if q['id'] in keep]
    measured = any(r['compiles'] is not None for q in questions for r in q['reject'])
    if args.dry_run:
        snippets = collect(questions)
        for s in snippets:
            print('%-16s %-11s %s' % (s.name, s.kind, json.dumps(s.src)))
            if s.note:
                print('%-16s %-11s   %s' % ('', '', s.note))
        print('%d snippets' % len(snippets))
        if args.verbose and snippets:
            print(build_tu(track, snippets[:3]))
        return 0
    backend = GodboltBackend(track) if args.godbolt else LocalBackend(track, args.compiler)
    cache = Cache(args.cache)
    print('C++/CUDA compile gate: track %s, %d questions, source %s' % (
        track, len(questions), source))
    print('  compiler: %s' % backend.version())
    print('  flags: %s' % ' '.join(FLAGS[track]))

    snippets = collect(questions)
    must = [s for s in snippets if s.must_compile or s.kind == 'scalar-form']
    rejects = [s for s in snippets if s.kind == 'reject']
    print('  %d must-compile snippets (%d generated forms), %d rejects'
          % (len(must), sum(1 for s in must if s.kind in ('init-form', 'scalar-form')), len(rejects)))

    groups = {}
    for s in must:
        groups.setdefault((s.q['tier'], s.flags_extra, s.kind in ('init-form', 'scalar-form')), []).append(s)
    work = []
    for (tier, fx, gen), grp in sorted(groups.items(), key=lambda kv: (TIERS.index(kv[0][0]) if kv[0][0] in TIERS else 9, kv[0][1], kv[0][2])):
        for i in range(0, len(grp), BATCH_MAX):
            work.append((grp[i:i + BATCH_MAX], '%s%s%s#%d' % (tier, ''.join(fx), '/forms' if gen else '', i // BATCH_MAX)))

    def run_batch(item):
        chunk, label = item
        log = []
        check_batch(track, backend, cache, chunk, args.verbose, label, log)
        # A batch failure is confirmed alone, so a misattributed
        # diagnostic can never fail the wrong snippet.
        if len(chunk) > 1:
            for s in chunk:
                if s.compiles is False:
                    s.compiles = None
                    check_single(track, backend, cache, s)
        if args.verbose:
            log.append('  batch %-28s %3d snippets, %3d fail' % (
                label, len(chunk), sum(1 for s in chunk if s.compiles is False)))
        return log

    # Every work item touches only its own snippets. Batches are queued
    # first (the longest compiles), then the rejects; results and logs are
    # read back in submission order, so the output is the same for any
    # job count.
    jobs = 1 if args.godbolt else max(1, args.jobs or os.cpu_count() or 1)
    print('  jobs: %d' % jobs)
    with ThreadPoolExecutor(max_workers=jobs) as pool:
        batch_futs = [pool.submit(run_batch, item) for item in work]
        reject_futs = [pool.submit(check_single, track, backend, cache, s) for s in rejects]
        for f in batch_futs:
            for line in f.result():
                print(line)
        for i, f in enumerate(reject_futs):
            f.result()
            if args.verbose and (i + 1) % 25 == 0:
                print('  rejects: %d/%d' % (i + 1, len(rejects)))

    problems = list(problems_early)
    findings = []
    counts = {k: [0, 0] for k in ('canonical', 'alt', 'accept', 'init-form', 'scalar-form')}
    rc = {'no-compile': 0, 'compile': 0, 'flag-mismatch': 0}
    for s in snippets:
        if s.kind != 'reject':
            counts[s.kind][0 if s.compiles else 1] += 1
            if s.compiles:
                continue
            msg = '%s %s does not compile: %r\n      %s%s' % (
                s.qid, s.kind, s.src, s.error, ('\n      (' + s.note + ')') if s.note else '')
            if s.kind == 'scalar-form' and not args.strict_forms:
                findings.append(msg)
            else:
                problems.append(msg)
            continue
        if s.compiles is None:
            problems.append('%s reject undetermined: %r (%s)' % (s.qid, s.src, s.error))
            continue
        rc['compile' if s.compiles else 'no-compile'] += 1
        if s.expect is not None and s.expect != s.compiles:
            rc['flag-mismatch'] += 1
            problems.append('%s reject `compiles` is %s but it %s: %r%s' % (
                s.qid, json.dumps(s.expect), 'COMPILES' if s.compiles else 'does not compile',
                s.src, ('\n      ' + s.error) if s.error else ''))
        if s.compiles and not s.reason:
            problems.append('%s reject COMPILES but has no reason (%s): %r' % (
                s.qid, 'why' if measured else 'intentional', s.src))
        if not s.compiles and s.reason and s.expect is None:
            problems.append('%s reject has an `intentional` reason but does not compile: %r\n      %s'
                            % (s.qid, s.src, s.error))

    print('')
    for k in ('canonical', 'alt', 'accept', 'init-form', 'scalar-form'):
        print('  %-11s compile %4d   fail %4d' % (k, counts[k][0], counts[k][1]))
    print('  %-11s no-compile %4d   compile %4d   compiles-flag mismatches %d'
          % ('reject', rc['no-compile'], rc['compile'], rc['flag-mismatch']))
    if args.verbose:
        print('')
        print('  Rejects that compile (rejected on purpose):')
        for s in rejects:
            if s.compiles:
                print('    %-14s %r  -- %s' % (s.qid, s.src, s.reason))
    print('  compiler calls: %d   cache hits: %d' % (backend.calls, cache.hits))

    if args.report:
        rep = [{'id': s.qid, 'k': s.k, 'kind': s.kind, 'src': s.src, 'compiles': s.compiles,
                'expect': s.expect, 'reason': s.reason, 'error': s.error, 'note': s.note}
               for s in snippets]
        Path(args.report).write_text(json.dumps({'track': track, 'compiler': backend.version(),
                                                 'flags': FLAGS[track], 'snippets': rep}, indent=1),
                                     encoding='utf-8')
    if findings:
        print('')
        print('P11 SCALAR-FORM FINDINGS (%d; the engine must not admit these forms here; '
              'fatal with --strict-forms):' % len(findings))
        for f in findings:
            print('  ' + f)
    if problems:
        print('')
        print('PROBLEMS (%d):' % len(problems))
        for p in problems:
            print('  ' + p)
        return 1
    print('')
    print('COMPILE GATE GREEN (%s).' % track)
    return 0


if __name__ == '__main__':
    sys.exit(main())
