#!/usr/bin/env python3
"""tests/cpp_compile_gate.py - compile every C++ / CUDA / HIP answer the grader knows.

The C++, CUDA and HIP tracks are graded by pattern match (CppEngine /
CudaEngine / HipEngine), so nothing in the browser compiles a learner's
answer. This gate makes sure the grader's data is real code on the pinned
compilers (spec section 8.3; HIP: docs/HIP-SPEC.md 7.1 and Appendix A):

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
  default     local g++ (cpp), nvcc (cuda) or amdclang++ (hip, ROCm 10.0;
              --rocm-path=$ROCM_PATH, default /opt/rocm/core-10.0, is
              added for this backend only), flags per decision D24 / H29.
  --godbolt   Compiler Explorer (godbolt.org): gcc 13.3 (g133) for C++,
              nvcc 12.9.1 (nvcc129u1) for CUDA, ROCm 10.0.0 HIP-Clang
              (hipclang-rocm-100000, filed under language `cuda`) for HIP.
              Local use only, never CI. Only this project's public question
              snippets and fixtures are sent. Requests are spaced at least
              2.5 s apart and retried with backoff on 429 / 5xx. For hip a
              request that names no pass gets --cuda-compile-host-device,
              since Compiler Explorer's hipclang adds --cuda-device-only.

  --cache DIR stores every compile result as DIR/<sha256>.json, keyed by
  sha256(compiler id + flags + TU source). A cached TU is never re-sent.

HIP only (docs/HIP-SPEC.md 7.1, A.1):
  * keys and alternates compile with -Werror=unused-value as well (a
    discarded [[nodiscard]] hipError_t is an error there), accepts,
    generated forms and rejects with the base flags;
  * the TU carries the HIP_CHECK prelude (PRELUDE['hip']) after the headers;
  * each decl_types entry with a `deduce` becomes a static_assert in the
    key's own unit (A.2's `checks` lines);
  * a reject may carry `fails_in`: "syntax" (default), "device" or "host";
    it is compiled singly in that pass;
  --codegen   also compiles every key and alternate that passed the syntax
              check in one TU with --cuda-device-only -S, then with
              --cuda-host-only -S (used LDS over 64 KiB is caught only by
              device code generation; Compiler Explorer's device-only default
              would also miss host warpSize, see GodboltBackend);
  --fixtures  compiler self-test: compiles tests/hip_fixtures/*.hip with the
              flags of docs/HIP-FACTS.md Appendix A (FIXTURES below) and
              checks each exit status and first diagnostic. On its own it
              stops there; with --codegen the bank gate runs afterwards.
              With --dry-run it lists the table (and the bank's snippets
              only with --codegen).
  Before lane A0 the template's TRACKS has no 'hip': the gate prints a
  notice and exits 0. Once TRACKS has 'hip' (append-only), missing or
  misspelt HIP markers are an error as for cpp / cuda; a present but empty
  block (`"hip": {}`, before lane A2) prints a notice and exits 0.

Input (first that applies):
  --bank FILE      bank JSON `{cpp:[...], cuda:[...], hip:[...]}` (spec 6.3,
                   HIP-SPEC 5.3), or the `pattern_qa.mjs --dump` shape
                   `{cpp:[{id, ctx, structure, structure_alts, accept,
                   reject, decl_types, init, gate_flags}]}`;
  --template FILE  the CPP/CUDA/HIP_QUESTIONS blocks of
                   src/index.template.html (default when --bank is not given).

Parallelism: the local backend compiles batches and rejects on a pool of
--jobs worker threads (default: os.cpu_count()); --godbolt always uses one,
so its requests stay spaced. Each work item logs into its own buffer and the
buffers are printed in submission order, so the output does not depend on
the job count or on scheduling.

Usage:
  python3 tests/cpp_compile_gate.py --track cpp|cuda|hip [--godbolt] [--cache DIR]
          [--bank FILE | --template FILE] [--report FILE] [--strict-forms]
          [--jobs N] [--codegen] [--fixtures] [-v]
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
# HIP (HIP-SPEC H29, A.1): hip_runtime.h first, then HEADERS_CPP without
# immintrin.h (no meaning in a device pass), with cstdlib, cstdint and
# climits (ULLONG_MAX, H19) before mutex, in A.1's order. hip_fp16.h, which
# no bank snippet needs, sits beside hip_runtime.h as cuda_fp16.h does.
HEADERS_HIP = (['hip/hip_runtime.h', 'hip/hip_fp16.h']
               + [h for h in HEADERS_CPP if h not in ('immintrin.h', 'mutex')]
               + ['cstdlib', 'cstdint', 'climits', 'mutex'])
HEADERS = {'cpp': HEADERS_CPP, 'cuda': HEADERS_CUDA, 'hip': HEADERS_HIP}

# Emitted after the headers and before `#line 1 "gate_tu"`. HIP_CHECK exactly
# as the cheatsheet prints it (H25, A.1); answer_leak compares the two.
PRELUDE = {
    'hip': r'''#define HIP_CHECK(expr)                                                     \
  do {                                                                      \
    hipError_t hip_check_err_ = (expr);                                     \
    if (hip_check_err_ != hipSuccess) {                                     \
      std::fprintf(stderr, "HIP error %s (%s) at %s:%d\n",                  \
                   hipGetErrorString(hip_check_err_),                       \
                   hipGetErrorName(hip_check_err_), __FILE__, __LINE__);    \
      std::exit(EXIT_FAILURE);                                              \
    }                                                                       \
  } while (0)''',
}

FLAGS = {
    'cpp': ['-std=c++17', '-fsyntax-only', '-pedantic-errors', '-Wall', '-Werror=return-type',
            '-mavx2', '-mfma', '-fdiagnostics-color=never'],
    'cuda': ['-std=c++17', '-arch=sm_80', '-c', '-x', 'cu', '-o', '/dev/null'],
    'hip': ['-x', 'hip', '--offload-arch=gfx942', '-std=c++17', '-fsyntax-only',
            '-Werror=return-type', '-Werror=shorten-64-to-32', '-fno-color-diagnostics'],
}
# Keys and alternates only (H24): a discarded [[nodiscard]] status is an error.
STRICT_EXTRA = {'hip': ['-Werror=unused-value']}
# --codegen passes and `fails_in` rejects generate code: -fsyntax-only misses
# used LDS over 64 KiB (FACT h32b). (Plain -fsyntax-only on amdclang++ does
# reject host warpSize, CI run 49410868671; only Compiler Explorer's
# device-only default misses it, which GodboltBackend undoes.)
# No -O level is pinned: Compiler Explorer's default options add -O3, CI's
# amdclang++ runs at its default -O0. No result differed (full bank 63/63 on
# CI, stub 5/5 on Compiler Explorer); pinning one would change the flags the
# CI proof measured.
CODEGEN = {'device': ['--cuda-device-only', '-S', '-o', '/dev/null'],
           'host': ['--cuda-host-only', '-S', '-o', '/dev/null']}
GODBOLT_IDS = {'cpp': ('c++', 'g133'), 'cuda': ('cuda', 'nvcc129u1'),
               # H30: CE files hipclang under language `cuda` (/api/compilers/hip is empty).
               'hip': ('cuda', 'hipclang-rocm-100000')}
GODBOLT_BASE = 'https://godbolt.org/api'
USER_AGENT = 'compile-gate/1.0'
LOCAL_EXE = {'cpp': 'g++', 'cuda': 'nvcc', 'hip': 'amdclang++'}
SOURCE_SUFFIX = {'cpp': '.cpp', 'cuda': '.cu', 'hip': '.hip'}
ROCM_PATH_DEFAULT = '/opt/rocm/core-10.0'
ANSI_RE = re.compile(r'\x1b\[[0-9;]*m')


def codegen_flags(flags, pass_name):
    """`flags` with -fsyntax-only replaced by the pass's code-generation flags."""
    out = []
    for f in flags:
        out.extend(CODEGEN[pass_name] if f == '-fsyntax-only' else [f])
    return out


# ------------------------------------------------------------------
# HIP compiler self-test (--fixtures). One row per tests/hip_fixtures/*.hip
# (two for h04 and h04b), from docs/HIP-FACTS.md Appendix A: (fixture stem,
# flags, expected exit status, phrase). For a failing row the first error must contain the phrase;
# for a passing row with a phrase (a recorded warning) the first warning
# must; a passing row without one must print no error or warning at all.
# ------------------------------------------------------------------

FIXTURE_DIR = ROOT / 'tests' / 'hip_fixtures'
_FX = ['-x', 'hip', '--offload-arch=gfx942', '-std=c++17', '-fsyntax-only']
_FX_HOST = ['-x', 'hip', '--offload-arch=gfx942', '-std=c++17', '--cuda-host-only', '-S']
_FX_DEVICE = ['-x', 'hip', '--offload-arch=gfx942', '-std=c++17', '--cuda-device-only', '-S']
_FX_GFX1100 = ['-x', 'hip', '--offload-arch=gfx1100', '-std=c++17', '-fsyntax-only']
# What Compiler Explorer ran for the fact sheet: its hipclang compilers add
# --cuda-device-only to every request, so h04 / h04b compiled there. A real
# -fsyntax-only checks host code too and rejects them (measured in CI on
# amdrocm-llvm10.0 10.0.0-4). Both facts are rows below.
_FX_DEV_SYNTAX = _FX + ['--cuda-device-only']
_HOST_WARPSIZE = "reference to __device__ function 'operator int' in __host__ function"
_MASK64 = 'The mask must be a 64-bit integer'
_NODISCARD = "ignoring return value of type 'hipError_t' declared with 'nodiscard' attribute"
FIXTURES = [
    ('h01_warpsize_runtime', _FX, 0, None),
    ('h02_warpsize_constexpr', _FX, 1, 'must be initialized by a constant expression'),
    ('h03_warpsize_array_bound', _FX, 1, 'array size is not a constant expression'),
    ('h04_warpsize_host', _FX_DEV_SYNTAX, 0, None),
    ('h04_warpsize_host', _FX, 1, _HOST_WARPSIZE),
    ('h04b_warpsize_host_printf', _FX_DEV_SYNTAX, 0, None),
    ('h04b_warpsize_host_printf', _FX, 1, _HOST_WARPSIZE),
    ('h04c_warpsize_host_printf_hostpass', _FX_HOST, 1, _HOST_WARPSIZE),
    ('h05_warpsize_auto_min', _FX, 0, None),
    ('h06_warpsize_host_query', _FX, 0, None),
    ('h07_macros_probe', _FX, 0, None),
    ('h08_amdgcn_wavefront_size_macro', _FX, 0, None),
    ('h08b_amdgcn_wavefront_size_defined', _FX, 1,
     '__AMDGCN_WAVEFRONT_SIZE is not defined in the device pass'),
    ('h08c_amdgcn_wavefront_size_dunder_defined', _FX, 1,
     '__AMDGCN_WAVEFRONT_SIZE__ is not defined in the device pass'),
    ('h09_mask64_ok', _FX, 0, None),
    ('h09s_mask64_ok_shorten', _FX + ['-Werror=shorten-64-to-32'], 0, None),
    ('h10_mask32_literal_fail', _FX, 1, _MASK64),
    ('h10b_mask32_literal_fail_gfx1100', _FX_GFX1100, 1, _MASK64),
    ('h11_mask_minus1_fail', _FX, 1, _MASK64),
    ('h12_mask_unsuffixed64', _FX, 0, None),
    ('h13_truncated_ballot_compiles', _FX, 0, None),
    ('h13s_truncated_ballot_compiles_shorten', _FX + ['-Werror=shorten-64-to-32'], 1,
     "implicit conversion loses integer precision: 'unsigned long long' to 'unsigned int'"),
    ('h14_truncated_mask_then_sync_fail', _FX, 1, _MASK64),
    ('h15_syncwarp', _FX, 0, None),
    ('h16_syncwarp32_fail', _FX, 1, _MASK64),
    ('h17_lanemask_aggregated_atomic', _FX, 0, None),
    ('h17s_lanemask_aggregated_atomic_shorten', _FX + ['-Werror=shorten-64-to-32'], 0, None),
    ('h18_launch_ggl_and_chevron', _FX, 0, None),
    ('h19_launch_ggl_as_expression_fail', _FX, 1, 'expected expression'),
    ('h20_launch_ggl_template_fail', _FX, 1, "expected '>'"),
    ('h21_launch_ggl_template_kernel_name', _FX, 0, None),
    ('h22_unchecked_hipmalloc_warn', _FX, 0, _NODISCARD),
    ('h23_unchecked_hipmalloc_werror', _FX + ['-Werror=unused-result'], 0, _NODISCARD),
    ('h23b_unchecked_hipmalloc_werror_unused_value', _FX + ['-Werror=unused-value'], 1, _NODISCARD),
    ('h24_hip_check_macro', _FX, 0, None),
    ('h24s_hip_check_macro_shorten', _FX + ['-Werror=shorten-64-to-32'], 0, None),
    ('h25_symbol_constant', _FX, 0, None),
    ('h26_managed_prefetch', _FX, 0, None),
    ('h27_streams_events', _FX, 0, None),
    ('h28_pinned_host_and_typed_malloc', _FX, 0, None),
    ('h29_mallochost_deprecated', _FX, 0, "'hipMallocHost' is deprecated"),
    ('h30_atomics', _FX, 0, None),
    ('h31_lds_dynamic_and_static', _FX, 0, None),
    ('h32_lds_over_64k_syntax_only', _FX, 0, None),
    ('h32b_lds_over_64k_device_codegen', _FX_DEVICE, 1, 'exceeds limit (65536)'),
    ('h33_cuda_leftover_fail', _FX, 1, "use of undeclared identifier 'cudaMalloc'"),
    ('h34_amdgcn_builtins', _FX, 0, None),
    ('h35_launch_bounds_and_cg', _FX, 0, None),
    ('h35s_launch_bounds_and_cg_shorten', _FX + ['-Werror=shorten-64-to-32'], 0, None),
    ('h36_launch_ggl_missing_shmem_stream_fail', _FX, 1,
     'too few arguments provided to function-like macro invocation'),
    ('h37_launch_ggl_no_kernel_args', _FX, 0, None),
    ('h38_ballot_brace_narrowing_fail', _FX, 1,
     "cannot be narrowed from type 'unsigned long long' to 'unsigned int'"),
]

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
                        'why': r.get('why'), 'fails_in': r.get('fails_in')})
    return {
        'id': q['id'], 'tier': q.get('tier') or tier_of(q['id']), 'ctx': q.get('ctx') or {},
        'structure': q['canonical'],
        # HIP-SPEC 5.3 keeps the alternates in a top-level `alts`.
        'structure_alts': list(g.get('structure_alts') or q.get('alts') or []),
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
                        'reason': r.get('intentional'), 'why': r.get('why'),
                        'fails_in': r.get('fails_in')})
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


def template_tracks(text):
    """The ids in the template's `const TRACKS = [...]`, or None if absent."""
    m = re.search(r'\bconst\s+TRACKS\s*=\s*\[([^\]]*)\]', text)
    return re.findall(r'[\'"](\w+)[\'"]', m.group(1)) if m else None


def load_template(path, track):
    """The block between /* CPP_QUESTIONS_BEGIN */ and /* CPP_QUESTIONS_END */
    (CUDA_ for cuda, HIP_ for hip) is pure JSON by D7, apart from the `cpp:`
    key and the trailing comma of the enclosing QUESTIONS object literal.
    Only a template whose TRACKS has no 'hip' (before lane A0) may lack the
    HIP markers; TRACKS is append-only, so once lane A0 has landed a missing
    or misspelt marker is an error, as for cpp / cuda."""
    text = Path(path).read_text(encoding='utf-8')
    tag = track.upper()
    m = re.search(r'/\*\s*%s_QUESTIONS_BEGIN\s*\*/(.*?)/\*\s*%s_QUESTIONS_END\s*\*/' % (tag, tag),
                  text, re.S)
    if not m and track == 'hip':
        tracks = template_tracks(text)
        if tracks is not None and 'hip' not in tracks:
            return []
        raise SystemExit('cpp_compile_gate: no HIP_QUESTIONS_BEGIN/END block in %s, but %s'
                         % (path, 'its TRACKS has \'hip\'' if tracks is not None
                            else 'it has no `const TRACKS` either (not the template?)'))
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
    def __init__(self, q, kind, src, k, expect=None, reason=None, why=None, note='',
                 fails_in=None):
        self.q = q
        self.qid = q['id']
        self.kind = kind     # canonical | alt | accept | init-form | scalar-form | reject
        self.src = src
        self.k = k
        self.expect = expect          # reject: measured `compiles` from the bank (or None)
        self.reason = reason          # reject: why a compiling reject is still rejected
        self.why = why
        self.note = note              # generated forms: which rule / declaration
        self.fails_in = fails_in      # hip reject: 'device' | 'host' | None (= syntax)
        self.tu_src = None            # hip key: the key with its decl_types checks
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
    body = wrap(sn.q['ctx'], sn.src if sn.tu_src is None else sn.tu_src)
    parts = ['namespace q_%s_%d {' % (sn.qid, sn.k), '#line 1 "%s"' % sn.name]
    if prelude:
        parts.append(prelude)
    parts.append(body)
    parts.append('}')
    return '\n'.join(parts)


def build_tu(track, snippets):
    lines = ['#include <%s>' % h for h in HEADERS[track]]
    extra = []
    for sn in snippets:
        inc, _ = split_prelude(sn.q['ctx'].get('prelude'))
        extra.extend(inc)
    lines.extend(_uniq(extra))
    if PRELUDE.get(track):
        lines.append(PRELUDE[track])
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
    'hipError_t', 'hipStream_t', 'hipEvent_t',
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
    if not isinstance(deduce, str):
        return None
    m = re.match(r'^(.*\S)\s+(lvalue|xvalue|prvalue)$', deduce.strip())
    if not m:
        return None
    return m.group(1) + VALUE_CAT[m.group(2)]


def generated_forms(q, start_k, track=None):
    """Snippets for rule P11 (init classes and scalar forms) and, when the
    question has decl_types, the D14 type / deduce asserts. For hip the
    deduce assert lives in the key's own unit instead (hip_checks)."""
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
                if dat and init_txt is not None and track != 'hip':
                    # (b) the initialiser's type and value category is `deduce`.
                    checks.append(('static_assert(is_same_v<decltype((%s)), %s>, "D14 deduce %s");'
                                   % (init_txt, dat, name)))
                for c in checks:
                    src = before + '{ using namespace std; ' + c + ' }\n' + key[stmt[0]:]
                    out.append(Snippet(q, 'init-form', src, k, note='D14 %s: %s' % (name, c)))
                    k += 1
    return out


def hip_checks(q):
    """HIP-SPEC 7.1 / A.2: each decl_types entry with a `deduce` becomes

        static_assert(std::is_same<decltype(<init>), <T>>::value, "deduce <name>");

    in the key's own unit (an lvalue / xvalue deduce asserts decltype((init))
    against T& / T&&). A declaration at statement level of the fn body gets
    its check after the key, in declaration order (A.2's shape); one nested
    in a block gets it right after the declaration, in that block, so the
    init's names are in scope; a for-init declaration (a loop start value)
    gets a note. Every declaration of the name is handled this way, so a
    shadowing or later re-declaration gets its own check. Any other
    `deduce` entry that yields no check (unparsable or not a string, no
    declaration of the name in the key, a declaration with not one
    initialiser, or a non-fn ctx) is a problem rather than a silent skip.
    Returns (key text with the checks, [notes], [problems])."""
    key = q['structure']
    wanted = {n: e.get('deduce') for n, e in (q.get('decl_types') or {}).items()
              if isinstance(e, dict) and e.get('deduce')}
    if not wanted:
        return None, [], []
    if q['ctx'].get('kind') != 'fn':
        return None, [], ['decl_types deduce for `%s` gives no check: ctx.kind is %r, not fn'
                          % (n, q['ctx'].get('kind', 'item')) for n in sorted(wanted)]
    tail, inserts, notes, problems = [], [], [], []
    bad, declared = set(), set()
    for n in sorted(wanted):
        if not deduce_as_type(wanted[n]):
            bad.add(n)
            problems.append('decl_types deduce for `%s` gives no check: %r is not '
                            '"<type> lvalue|xvalue|prvalue"' % (n, wanted[n]))
    for m, ty, ptr, name, kind, args in find_decls(key):
        if name not in wanted or name in bad:
            continue
        # Mark the name, but keep going: every declaration of it yields a
        # check, a note or a problem (verifier NEW-1).
        declared.add(name)
        dat = deduce_as_type(wanted[name])
        if len(args) != 1:
            problems.append('decl_types deduce for `%s` gives no check: its declaration has '
                            '%d initialisers, not one' % (name, len(args)))
            continue
        if dat.endswith('&'):
            line = 'static_assert(std::is_same<decltype((%s)), %s>::value, "deduce %s");' % (
                args[0], dat, name)
        else:
            line = 'static_assert(std::is_same<decltype(%s), %s>::value, "deduce %s");' % (
                args[0], dat, name)
        mb = mask_literals(key[:m.start() + len(m.group('lead'))])
        if mb.count('(') == mb.count(')') and mb.count('{') == mb.count('}'):
            tail.append(line)
            notes.append('check after the key: ' + line)
        elif re.search(r'\bfor\s*\(\s*$', mb):
            notes.append('no check for `%s` (a for-init declaration)' % name)
        else:
            inserts.append((m.end(), line))
            notes.append('check after the nested declaration of `%s`: %s' % (name, line))
    for n in sorted(set(wanted) - bad - declared):
        problems.append('decl_types deduce for `%s` gives no check: no declaration of `%s` '
                        'with an initialiser in the key' % (n, n))
    if not tail and not inserts:
        return None, notes, problems
    out = key
    for pos, line in sorted(inserts, reverse=True):
        out = out[:pos] + '\n' + line + out[pos:]
    if tail:
        out += '\n' + '\n'.join(tail)
    return out, notes, problems


# ------------------------------------------------------------------
# Collect.
# ------------------------------------------------------------------

def collect(questions, track=None):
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
        if track == 'hip':
            tu_src, notes, probs = hip_checks(q)
            out[-1].tu_src = tu_src
            out[-1].note = '\n'.join(notes + ['PROBLEM: ' + p for p in probs])
            problems_early.extend('%s: %s' % (q['id'], p) for p in probs)
        for s in q['structure_alts']:
            add('alt', s)
        for s in q['accept']:
            add('accept', s)
        for r in q['reject']:
            add('reject', r['input'], expect=r['compiles'], reason=r['reason'], why=r.get('why'),
                fails_in=r.get('fails_in'))
        for sn in generated_forms(q, k + 1000, track):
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
        self.exe = exe or LOCAL_EXE[track]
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
        suffix = SOURCE_SUFFIX[self.track]
        flags = [os.devnull if f == '/dev/null' else f for f in flags]
        if self.track == 'hip':
            # H30: local backend only; FLAGS, the printed flags line, the
            # cache key and the Compiler Explorer request stay backend-neutral.
            flags = flags + ['--rocm-path=' + os.environ.get('ROCM_PATH', ROCM_PATH_DEFAULT)]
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
    SPACING = 2.5     # seconds between requests (HIP-SPEC H30 asks >= 2.0 s; 2.5 s kept)

    def __init__(self, track):
        self.track = track
        self.lang, self.cid = GODBOLT_IDS[track]
        # Compiler Explorer's hipclang compilers prepend `--cuda-device-only`
        # to every request (their default options), so a -fsyntax-only
        # request would check device code only, while amdclang++ in CI checks
        # host and device (host warpSize: FACT h04 on CE vs CI). A request
        # that names no pass gets `--cuda-compile-host-device` appended (the
        # last pass flag wins), so Compiler Explorer gates what CI gates. The
        # cache key names the twin mode, so a device-only result is never reused.
        self.host_device = track == 'hip'
        self.cache_cid = self.cid + ('+host-device' if self.host_device else '')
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
        if self.host_device and not {'--cuda-device-only', '--cuda-host-only'} & set(flags):
            flags = list(flags) + ['--cuda-compile-host-device']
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
    k = Cache.key(getattr(backend, 'cache_cid', backend.cid), flags, source)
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
RE_CLANG_REQUESTED = re.compile(r'^(\S+?)\.(\d+):\d+:\d+:\s+note:.*\brequested here')


def attribute(stderr, names, clang=False):
    """{snippet name: first error line}. An error inside a header is charged
    to the last snippet named before it (gcc's 'required from here' and
    'In function' context lines). With clang=True (hip) ANSI colour codes are
    stripped first, and a header error is charged to the snippet of the next
    `note: ... requested here` instead, since clang prints the instantiation
    context after the error."""
    errs = {}
    last = None
    lines = (ANSI_RE.sub('', stderr) if clang else stderr).splitlines()
    for i, line in enumerate(lines):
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
        if re.search(r'\berror\b', line) and 'warning' not in line.split('error')[0]:
            if re.match(r'^\S+:\d+:\d+:\s+error|^\S+\(\d+\):\s+error', line):
                owner = last
                if clang:
                    for nxt in lines[i + 1:]:
                        if re.match(r'^\S+:\d+:\d+:\s+(?:fatal )?error', nxt):
                            break
                        m3 = RE_CLANG_REQUESTED.match(nxt)
                        if m3 and '%s.%s' % (m3.group(1), m3.group(2)) in names:
                            owner = '%s.%s' % (m3.group(1), m3.group(2))
                            # The header line alone does not say where in
                            # the snippet: keep the snippet's own note.
                            line = line.strip() + '\n      ' + nxt.strip()
                            break
                if owner:
                    errs.setdefault(owner, line.strip())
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


def snippet_flags(track, sn):
    """The flags a snippet is compiled with. cpp / cuda: FLAGS plus the
    question's gate_flags. hip: keys and alternates add STRICT_EXTRA, and a
    reject with `fails_in` device / host is compiled in that pass."""
    flags = flags_for(track, sn.flags_extra)
    if track != 'hip':
        return flags
    if sn.kind in ('canonical', 'alt'):
        flags += [f for f in STRICT_EXTRA[track] if f not in flags]
    if sn.kind == 'reject' and sn.fails_in in CODEGEN:
        flags = codegen_flags(flags, sn.fails_in)
    return flags


def check_batch(track, backend, cache, snippets, verbose, label, log, flags=None):
    pending = [s for s in snippets if s.compiles is None]
    for s in pending:
        if not balanced(s.src):
            s.compiles, s.error = False, 'unbalanced delimiters (masked-literal count)'
    pending = [s for s in pending if s.compiles is None]
    if not pending:
        return
    flags = flags or flags_for(track, pending[0].flags_extra)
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
        errs = attribute(res['stderr'], names, clang=(track == 'hip'))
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
            check_batch(track, backend, cache, pending[:mid], verbose, label + 'a', log, flags)
            check_batch(track, backend, cache, pending[mid:], verbose, label + 'b', log, flags)
            return
        for s in pending:
            if s.name in errs:
                s.compiles = False
                s.error = errs[s.name]
        pending = [s for s in pending if s.compiles is None]


def check_single(track, backend, cache, sn, flags=None):
    if not balanced(sn.src):
        sn.compiles, sn.error = False, 'unbalanced delimiters (masked-literal count)'
        return
    res = run_compile(backend, cache, build_tu(track, [sn]),
                      flags or flags_for(track, sn.flags_extra))
    sn.compiles = bool(res['ok'])
    if not sn.compiles:
        errs = attribute(res['stderr'], {sn.name}, clang=(track == 'hip'))
        sn.error = errs.get(sn.name) or ('timed out' if res.get('timed_out') else
                                        (res['stderr'].strip().splitlines() or ['(no diagnostics)'])[-1])


def first_diag(stderr, kind):
    """The first `error:` (kind 'error') or `warning:` line of a compile,
    ANSI codes stripped; driver lines (`clang: warning: ...`) are skipped."""
    for line in ANSI_RE.sub('', stderr).splitlines():
        if re.match(r'^(?:amd)?clang(?:\+\+)?(?:-\d+)?: ', line):
            continue
        if re.search(r'(?:^|\s)(?:fatal )?%s:' % kind, line):
            return line.strip()
    return None


def run_fixtures(backend, cache, jobs, verbose):
    """--fixtures: compile each tests/hip_fixtures/*.hip with its row of
    FIXTURES (docs/HIP-FACTS.md Appendix A) and compare the exit status and
    the first diagnostic with the row. Returns a list of problems."""
    problems = []
    on_disk = sorted(p.stem for p in FIXTURE_DIR.glob('*.hip'))
    listed = [r[0] for r in FIXTURES]
    for stem in sorted(set(on_disk) - set(listed)):
        problems.append('fixture %s.hip has no row in FIXTURES' % stem)
    for stem in sorted(set(listed) - set(on_disk)):
        problems.append('fixture row %s has no file in %s' % (stem, FIXTURE_DIR))

    def one(row):
        stem, flags, want, phrase = row
        path = FIXTURE_DIR / (stem + '.hip')
        if not path.exists():
            return None
        src = path.read_text(encoding='utf-8')
        return run_compile(backend, cache, src, list(flags))

    rows = [r for r in FIXTURES if r[0] in on_disk]
    with ThreadPoolExecutor(max_workers=jobs) as pool:
        results = list(pool.map(one, rows))
    passed = 0
    for (stem, flags, want, phrase), res in zip(rows, results):
        got = 0 if res['ok'] else 1
        err, warn = first_diag(res['stderr'], 'error'), first_diag(res['stderr'], 'warning')
        bad = []
        if got != want:
            # The diagnostic checks below assume the expected exit status.
            bad.append('exit status %d, expected %d; first diagnostic %r'
                       % (got, want, err or warn or '(none)'))
        elif want:
            if not err or (phrase and phrase not in err):
                bad.append('first error %r does not contain %r' % (err, phrase))
        elif phrase:
            if not warn or phrase not in warn:
                bad.append('first warning %r does not contain %r' % (warn, phrase))
        elif err or warn:
            bad.append('unexpected diagnostic %r' % (err or warn))
        extra = '' if flags in (_FX,) else '  [%s]' % ' '.join(flags)
        if bad:
            problems.append('fixture %s: %s%s' % (stem, '; '.join(bad), extra))
        else:
            passed += 1
        if verbose:
            print('    %-46s code %d (expect %d) %s%s' % (
                stem, got, want, 'ok' if not bad else 'FAIL', extra))
            shown = err or warn
            if shown:
                print('      %s' % shown[:200])
    print('  fixtures: %d rows over %d files, %d pass, %d fail'
          % (len(rows), len(set(r[0] for r in rows)), passed, len(rows) - passed))
    return problems


def run_codegen(track, backend, cache, snippets, verbose):
    """--codegen: every key and alternate (without the decl_types checks), in
    one TU per pass, with -fsyntax-only replaced by the pass's flags (A.1).
    A key that already failed the syntax check is reported there and skipped
    here. A failing TU drops the snippets the diagnostics name and is
    rebuilt, and each failure is confirmed alone. Returns a list of problems."""
    problems = []
    keys = [s for s in snippets if s.kind in ('canonical', 'alt') and s.compiles]
    skipped = sum(1 for s in snippets if s.kind in ('canonical', 'alt') and not s.compiles)
    for pass_name in ('device', 'host'):
        flags = codegen_flags(flags_for(track, ()), pass_name)
        copies = [Snippet(s.q, 'codegen-' + pass_name, s.src, s.k) for s in keys]
        log = []
        if copies:
            check_batch(track, backend, cache, copies, verbose, 'codegen-' + pass_name, log, flags)
            if len(copies) > 1:
                for c in copies:
                    if c.compiles is False:
                        c.compiles = None
                        check_single(track, backend, cache, c, flags)
        for line in log:
            print(line)
        fails = [c for c in copies if not c.compiles]
        print('  %-11s compile %4d   fail %4d   (%s)%s' % (
            'codegen-' + pass_name[:3], len(copies) - len(fails), len(fails), ' '.join(flags),
            ('   %d skipped: failed the syntax check' % skipped) if skipped else ''))
        for c in fails:
            problems.append('%s fails the %s code-generation pass: %r\n      %s'
                            % (c.qid, pass_name, c.src, c.error))
    return problems


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--track', required=True, choices=('cpp', 'cuda', 'hip'))
    ap.add_argument('--bank', help='bank JSON {cpp:[...], cuda:[...], hip:[...]} or a pattern_qa.mjs --dump file')
    ap.add_argument('--template', default=str(TEMPLATE_PATH))
    ap.add_argument('--godbolt', action='store_true')
    ap.add_argument('--compiler', help='local compiler executable (default g++ / nvcc / amdclang++)')
    ap.add_argument('--cache', help='directory of cached compile results (sha256 keyed)')
    ap.add_argument('--report', help='write per-snippet results as JSON')
    ap.add_argument('--strict-forms', action='store_true',
                    help='a generated scalar P11 form that does not compile fails the gate')
    ap.add_argument('--only', help='comma-separated question ids (debugging)')
    ap.add_argument('--jobs', type=int, default=0,
                    help='parallel compiles for the local backend (default: CPU count; '
                         '--godbolt always uses 1)')
    ap.add_argument('--dry-run', action='store_true', help='list the snippets; compile nothing')
    ap.add_argument('--codegen', action='store_true',
                    help='hip: also compile every key and alternate with --cuda-device-only -S '
                         'and --cuda-host-only -S')
    ap.add_argument('--fixtures', action='store_true',
                    help='hip: compiler self-test over tests/hip_fixtures/ (alone it stops '
                         'there; with --codegen the bank gate runs afterwards)')
    ap.add_argument('-v', '--verbose', action='store_true')
    args = ap.parse_args()

    track = args.track
    if (args.codegen or args.fixtures) and track != 'hip':
        ap.error('--codegen and --fixtures are for --track hip')
    source = args.bank or args.template
    if args.fixtures and args.dry_run:
        for stem, flags, want, phrase in FIXTURES:
            print('%-46s exit %d  %-60s %s' % (stem, want, ' '.join(flags), phrase or '-'))
        print('%d fixture rows over %d files' % (len(FIXTURES), len(set(r[0] for r in FIXTURES))))
        if not args.codegen:
            return 0
    if args.fixtures and not args.dry_run:
        backend = GodboltBackend(track) if args.godbolt else LocalBackend(track, args.compiler)
        cache = Cache(args.cache)
        jobs = 1 if args.godbolt else max(1, args.jobs or os.cpu_count() or 1)
        print('HIP compiler self-test: %d fixture rows over %d files in %s'
              % (len(FIXTURES), len(set(r[0] for r in FIXTURES)), FIXTURE_DIR))
        print('  compiler: %s' % backend.version())
        fx_problems = run_fixtures(backend, cache, jobs, args.verbose)
        print('  compiler calls: %d   cache hits: %d' % (backend.calls, cache.hits))
        if fx_problems:
            print('')
            print('PROBLEMS (%d):' % len(fx_problems))
            for p in fx_problems:
                print('  ' + p)
            return 1
        print('')
        print('FIXTURES GREEN (hip, %d rows).' % len(FIXTURES))
        if not args.codegen:
            return 0
        print('')
    questions = load_bank_file(args.bank, track) if args.bank else load_template(args.template, track)
    if track == 'hip' and not questions:
        # HIP-SPEC 8: the bank lands in lanes A0 (TRACKS, markers) and A2
        # (stub). load_template has already refused missing markers once
        # TRACKS has 'hip'.
        if args.bank:
            why = 'its "hip" value is empty'
        elif 'hip' in (template_tracks(Path(args.template).read_text(encoding='utf-8')) or ()):
            why = 'the HIP_QUESTIONS block is empty: the HIP bank has not landed'
        else:
            why = "its TRACKS has no 'hip' yet: before lane A0"
        print('cpp_compile_gate: notice: no hip questions in %s (%s); nothing to compile.'
              % (source, why))
        return 0
    if args.only:
        keep = set(args.only.split(','))
        unknown = sorted(keep - {q['id'] for q in questions})
        if unknown:
            ap.error('--only: no question with id %s in %s' % (', '.join(unknown), source))
        questions = [q for q in questions if q['id'] in keep]
    measured = any(r['compiles'] is not None for q in questions for r in q['reject'])
    if args.dry_run:
        snippets = collect(questions, track)
        for s in snippets:
            print('%-16s %-11s %s' % (s.name, s.kind, json.dumps(s.src)))
            if s.note:
                for line in s.note.split('\n'):
                    print('%-16s %-11s   %s' % ('', '', line))
            if track == 'hip' and (s.kind in ('canonical', 'alt') or s.fails_in):
                print('%-16s %-11s   flags: %s' % ('', '', ' '.join(snippet_flags(track, s))))
        print('%d snippets' % len(snippets))
        if args.verbose and snippets:
            print(build_tu(track, snippets[:3]))
        return 0
    backend = GodboltBackend(track) if args.godbolt else LocalBackend(track, args.compiler)
    cache = Cache(args.cache)
    print('%s compile gate: track %s, %d questions, source %s' % (
        'HIP' if track == 'hip' else 'C++/CUDA', track, len(questions), source))
    print('  compiler: %s' % backend.version())
    print('  flags: %s' % ' '.join(FLAGS[track]))
    if track == 'hip':
        print('  keys and alternates add: %s' % ' '.join(STRICT_EXTRA[track]))
        print('  codegen passes: %s' % ('on' if args.codegen else 'off (--codegen)'))

    snippets = collect(questions, track)
    must = [s for s in snippets if s.must_compile or s.kind == 'scalar-form']
    rejects = [s for s in snippets if s.kind == 'reject']
    print('  %d must-compile snippets (%d generated forms), %d rejects'
          % (len(must), sum(1 for s in must if s.kind in ('init-form', 'scalar-form')), len(rejects)))

    # One batch group per tier, gate_flags, generated-or-not and (hip only)
    # strict-or-not: hip keys and alternates compile with STRICT_EXTRA.
    groups = {}
    for s in must:
        strict = track == 'hip' and s.kind in ('canonical', 'alt')
        groups.setdefault((s.q['tier'], s.flags_extra, s.kind in ('init-form', 'scalar-form'), strict),
                          []).append(s)
    work = []
    for (tier, fx, gen, strict), grp in sorted(groups.items(), key=lambda kv: (TIERS.index(kv[0][0]) if kv[0][0] in TIERS else 9, kv[0][1], kv[0][2], kv[0][3])):
        for i in range(0, len(grp), BATCH_MAX):
            work.append((grp[i:i + BATCH_MAX], '%s%s%s%s#%d' % (tier, ''.join(fx), '/forms' if gen else '',
                                                               '/strict' if strict else '', i // BATCH_MAX)))

    def run_batch(item):
        chunk, label = item
        log = []
        flags = snippet_flags(track, chunk[0])
        check_batch(track, backend, cache, chunk, args.verbose, label, log, flags)
        # A batch failure is confirmed alone, so a misattributed
        # diagnostic can never fail the wrong snippet.
        if len(chunk) > 1:
            for s in chunk:
                if s.compiles is False:
                    s.compiles = None
                    check_single(track, backend, cache, s, flags)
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
        reject_futs = [pool.submit(check_single, track, backend, cache, s, snippet_flags(track, s))
                       for s in rejects]
        for f in batch_futs:
            for line in f.result():
                print(line)
        for i, f in enumerate(reject_futs):
            f.result()
            if args.verbose and (i + 1) % 25 == 0:
                print('  rejects: %d/%d' % (i + 1, len(rejects)))

    problems = list(problems_early)
    if track == 'hip':
        for s in rejects:
            if s.fails_in not in (None, 'syntax', 'device', 'host'):
                problems.append('%s reject has an unknown fails_in %r (syntax, device or host): %r'
                                % (s.qid, s.fails_in, s.src))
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
            problems.append('%s reject `compiles` is %s but it %s%s: %r%s' % (
                s.qid, json.dumps(s.expect), 'COMPILES' if s.compiles else 'does not compile',
                (' in the %s pass' % s.fails_in) if s.fails_in in CODEGEN else '',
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
    if track == 'hip':
        print('  %-11s %d with fails_in device/host, compiled in that pass'
              % ('', sum(1 for s in rejects if s.fails_in in CODEGEN)))
        if args.codegen:
            problems += run_codegen(track, backend, cache, snippets, args.verbose)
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
        if track == 'hip':
            for r, s in zip(rep, snippets):
                r['fails_in'] = s.fails_in
                r['flags'] = snippet_flags(track, s)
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
