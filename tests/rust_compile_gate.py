#!/usr/bin/env python3
"""tests/rust_compile_gate.py - compile every Rust answer the grader knows about.

The Rust track is graded by pattern match, so nothing in the browser ever
compiles a learner's answer. This gate makes sure the grader's own data is
real Rust:

  * every canonical `structure` must compile,
  * every `qa.accept` variant must compile,
  * every accept case in tests/rust_variants.py must compile,
  * a `qa.reject` variant (or a reject case in rust_variants.py) that DOES
    compile must say why it is rejected anyway (`"intentional": "..."` in
    the template, a reason string in rust_variants.py). A reason on a
    variant that does not compile is stale and also fails the gate.

Each snippet is wrapped in the surrounding items it needs (CTX below), put in
its own module, and all modules go into one crate per edition. Errors are
mapped back to modules by line number; failing modules are dropped and the
crate is rebuilt until it compiles, so one bad snippet cannot hide another.

Backends:
  default        local `rustc` (edition 2024, --crate-type lib, --emit=metadata)
  --playground   the public Rust Playground (play.rust-lang.org). Only this
                 project's public Rust snippets are sent. Requests are spaced
                 at least 2 seconds apart.

Usage:
  python3 tests/rust_compile_gate.py [--playground [--cache FILE]] [--rustc PATH] [-v]
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from qa_harness import (  # noqa: E402
    TEMPLATE_PATH,
    extract_alt_library,
    extract_rust_questions,
    grade_pattern,
    mask_literals,
    normalize,
)
import rust_variants  # noqa: E402

# ------------------------------------------------------------------
# Surrounding code per question. `item` snippets sit at module level after
# the prelude; otherwise the snippet is the body of the given fn signature.
# ------------------------------------------------------------------
ITEM = 'item'
CTX = {
    'rs_intro_01': ('', 'fn _q()'),
    'rs_intro_02': ('', 'fn _q()'),
    'rs_intro_03': ('', 'fn _q()'),
    'rs_intro_04': ('', 'fn _q()'),
    'rs_intro_05': ('', 'fn _q()'),
    'rs_intro_06': ('', 'fn _q()'),
    'rs_intro_07': ('', 'fn _q(cost: i32)'),
    'rs_intro_08': ('', ITEM),
    'rs_intro_09': ('', 'fn _q(n: i32)'),
    'rs_intro_10': ('', 'fn _q()'),
    'rs_ama_01': ('', 'fn _q()'),
    'rs_ama_02': ('', 'fn _q()'),
    'rs_ama_03': ('', 'fn _q(items: Vec<i32>)'),
    'rs_ama_04': ('', 'fn _q()'),
    'rs_ama_05': ('', 'fn _q(confidence: Option<f64>)'),
    'rs_ama_06': ('', 'fn _q(kind: Option<i32>)'),
    'rs_ama_07': ('', ITEM),
    'rs_ama_08': ('', 'fn _q(prediction: Option<f64>)'),
    'rs_ama_09': ('', 'fn _q(logits: &Vec<f64>)'),
    'rs_ama_10': ('', 'fn _q(prediction: Option<f64>)'),
    'rs_int_01': ('', ITEM),
    'rs_int_02': ('', ITEM),
    'rs_int_03': ('', 'fn _q(xs: Vec<i32>)'),
    'rs_int_04': ('', 'fn _q(xs: &Vec<i32>)'),
    'rs_int_05': ('', 'fn _q(weights: &Vec<f64>)'),
    'rs_int_06': ('', 'fn _q(xs: &Vec<f64>)'),
    'rs_int_07': ('', 'fn _q(xs: &Vec<f64>)'),
    'rs_int_08': ('', 'fn _q()'),
    'rs_int_09': ('', 'fn _q(scores: &Vec<f64>)'),
    'rs_int_10': ('', 'fn _q(logits: &Vec<f64>, scale: f64)'),
    'rs_exp_01': ('', ITEM),
    'rs_exp_02': ('trait Greeter { fn greet(&self) -> String; }\nstruct Person;', ITEM),
    'rs_exp_03': ('', ITEM),
    'rs_exp_04': ('', ITEM),
    'rs_exp_05': ('', ITEM),
    'rs_exp_06': ('', ITEM),
    'rs_exp_07': ('', ITEM),
    'rs_exp_08': ('struct Accumulator { total: f64 }', ITEM),
    'rs_exp_09': ('struct EpochIter { current: usize, max: usize }', ITEM),
    'rs_exp_10': ('', ITEM),
    'rs_mas_01': ('', ITEM),
    'rs_mas_02': ('async fn load_checkpoint() -> Vec<f64> { vec![0.0, 1.0] }', 'async fn _q()'),
    'rs_mas_03': ('trait Activation { fn apply(&self, x: f64) -> f64; }\nstruct Relu;\n'
                  'impl Activation for Relu { fn apply(&self, x: f64) -> f64 { x.max(0.0) } }',
                  'fn _q()'),
    'rs_mas_04': ('use std::rc::Rc;', 'fn _q()'),
    'rs_mas_05': ('use std::rc::Rc;\nuse std::sync::Arc;', 'fn _q()'),
    'rs_mas_06': ('', 'fn _q()'),
    'rs_mas_07': ('', ITEM),
    'rs_mas_08': ('', 'fn _q()'),
    'rs_mas_09': ('', 'fn _q(logits: &Vec<f64>)'),
    'rs_mas_10': ('', 'fn _q(a: &Vec<f64>, b: &Vec<f64>)'),
}


def edition_for(src):
    # `#[no_mangle]` without `unsafe(...)` is an error from Edition 2024 on.
    # The grader accepts it for learners on Edition 2021, so it is compiled
    # under 2021.
    return '2021' if re.search(r'#\[\s*no_mangle\s*\]', src) else '2024'


def balanced(src):
    masked, _ = mask_literals(normalize(src))
    stack = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for c in masked:
        if c in '([{':
            stack.append(c)
        elif c in ')]}':
            if not stack or stack.pop() != pairs[c]:
                return False
    # A comment that never ends (normalize leaves its `/*`) or one that only
    # ends would swallow or break the snippets after it.
    return not stack and '/*' not in masked and '*/' not in masked


def wrap(qid, src):
    prelude, sig = CTX[qid]
    body = src if sig == ITEM else '%s {\n%s\n}' % (sig, src)
    return prelude + '\n' + body if prelude else body


# ------------------------------------------------------------------
# Collect variants.
# ------------------------------------------------------------------

class Variant:
    def __init__(self, qid, kind, src, reason=None):
        self.qid = qid
        self.kind = kind          # canonical | accept | reject | var-accept | var-reject
        self.src = src
        self.reason = reason      # why a compiling reject is still rejected
        self.compiles = None
        self.error = ''

    @property
    def must_compile(self):
        return self.kind in ('canonical', 'accept', 'var-accept')


def collect():
    template = TEMPLATE_PATH.read_text(encoding='utf-8')
    tiers = extract_rust_questions(template, extract_alt_library(template))
    out = []
    seen = set()
    for tier in ('introductory', 'amateur', 'intermediate', 'experienced', 'master'):
        for q in tiers.get(tier) or []:
            qid = q['id']
            if qid not in CTX:
                raise SystemExit('rust_compile_gate: no CTX entry for %s' % qid)
            out.append(Variant(qid, 'canonical', q['assertion']['structure']))
            qa = q.get('qa') or {}
            for s in qa.get('accept') or []:
                out.append(Variant(qid, 'accept', s))
            for r in qa.get('reject') or []:
                out.append(Variant(qid, 'reject', r['input'], r.get('intentional')))
    for case in rust_variants.CASES:
        qid, src, expect_ok = case[0], case[1], case[2]
        reason = case[4] if len(case) > 4 else None
        out.append(Variant(qid, 'var-accept' if expect_ok else 'var-reject', src, reason))
    for src, _, same, reason in rust_variants.spot_texts():
        out.append(Variant('rs_exp_03', 'var-accept' if same else 'var-reject', src, reason))
    # What the grader says about one comma more, anywhere in a key, is what rustc says.
    for tier in tiers.values():
        for q in tier:
            for src in rust_variants.key_commas(q['assertion']['structure']):
                out.append(Variant(q['id'], 'var-accept' if grade_pattern(src, q).get('ok') else 'var-reject', src,
                                   rust_variants.KEY_COMMA_OTHER.get(src)))
    # Same (qid, src) checked once; the strictest expectation wins.
    uniq = []
    for v in out:
        key = (v.qid, v.src, v.must_compile)
        if key in seen:
            continue
        seen.add(key)
        uniq.append(v)
    return uniq


# ------------------------------------------------------------------
# Crate assembly and error attribution.
# ------------------------------------------------------------------

def build_crate(variants):
    """One module per snippet. The snippet sits inside a macro_rules! body,
    so a syntax error is reported inside that one expansion instead of
    aborting the parse of every module after it."""
    lines = ['#![allow(warnings)]']
    spans = []
    for idx, v in enumerate(variants):
        start = len(lines) + 1
        lines.append('mod v%d { // %s %s' % (idx, v.qid, v.kind))
        lines.append('#![allow(warnings)]')
        lines.append('macro_rules! gate_snippet { () => {')
        # Two functions exported under one name do not fit into one crate.
        src = re.sub(r'\bfn\s+relu\b', 'fn relu_%d' % idx, v.src) if 'no_mangle' in v.src else v.src
        lines.extend(wrap(v.qid, src).split('\n'))
        lines.append('}; }')
        lines.append('gate_snippet!();')
        lines.append('}')
        spans.append((start, len(lines), v))
    return '\n'.join(lines) + '\n', spans


RE_LOC = re.compile(r'^\s*-->\s*\S*?:(\d+):(\d+)')


def parse_errors(stderr):
    """[(line, message)] for each error (warnings ignored)."""
    errs = []
    current = None
    for line in stderr.splitlines():
        if line.startswith('error'):
            if line.startswith('error: aborting') or line.startswith('error: could not compile'):
                current = None
                continue
            current = line
            continue
        if line.startswith('warning'):
            current = None
            continue
        m = RE_LOC.match(line)
        if m and current is not None:
            errs.append((int(m.group(1)), current))
            current = None
    return errs


class RustcBackend:
    name = 'rustc'

    def __init__(self, rustc):
        self.rustc = rustc
        self.calls = 0

    def version(self):
        return subprocess.run([self.rustc, '--version'], capture_output=True, text=True).stdout.strip()

    def compile(self, code, edition):
        self.calls += 1
        with tempfile.TemporaryDirectory() as d:
            src = os.path.join(d, 'gate.rs')
            with open(src, 'w', encoding='utf-8') as f:
                f.write(code)
            r = subprocess.run(
                [self.rustc, '--edition', edition, '--crate-type', 'lib', '--emit=metadata',
                 '--crate-name', 'gate', '-o', os.path.join(d, 'gate.rmeta'), src],
                capture_output=True, text=True)
            return r.returncode == 0, r.stderr


class PlaygroundBackend:
    name = 'playground'
    URL = 'https://play.rust-lang.org/compile'

    def __init__(self):
        self.calls = 0
        self.last = 0.0

    def version(self):
        return 'Rust Playground, stable channel'

    def compile(self, code, edition):
        wait = 2.5 - (time.time() - self.last)
        if wait > 0:
            time.sleep(wait)
        self.calls += 1
        # target "mir" runs type and borrow checking without codegen, the
        # same depth as --emit=metadata, and avoids duplicate-symbol errors
        # between modules that each export `relu`.
        payload = {
            'target': 'mir', 'assemblyFlavor': 'att', 'demangleAssembly': 'demangle',
            'processAssembly': 'filter', 'channel': 'stable', 'mode': 'debug',
            'edition': edition, 'crateType': 'lib', 'tests': False,
            'code': code, 'backtrace': False,
        }
        req = urllib.request.Request(self.URL, data=json.dumps(payload).encode(),
                                     headers={'Content-Type': 'application/json'})
        for attempt in range(3):
            try:
                with urllib.request.urlopen(req, timeout=120) as resp:
                    data = json.load(resp)
                break
            except Exception as exc:  # network hiccup: back off and retry
                if attempt == 2:
                    raise
                time.sleep(5 * (attempt + 1))
        self.last = time.time()
        return bool(data.get('success')), data.get('stderr', '')


def cache_key(v, edition):
    text = '\n'.join((edition, v.qid, wrap(v.qid, v.src)))
    return hashlib.sha256(text.encode()).hexdigest()


def check_group(backend, variants, edition, verbose, cache=None):
    pending = list(variants)
    if cache is not None:
        for v in pending:
            hit = cache.get(cache_key(v, edition))
            if hit is not None:
                v.compiles, v.error = hit['compiles'], hit['error']
    for v in pending:
        if not balanced(v.src):
            v.compiles = False
            v.error = 'unbalanced delimiters or comment'
    pending = [v for v in pending if v.compiles is None]
    rounds = 0
    while pending:
        rounds += 1
        if rounds > 12:
            for v in pending:
                v.compiles = None
                v.error = 'gate gave up after 12 rounds'
            return
        code, spans = build_crate(pending)
        ok, stderr = backend.compile(code, edition)
        if ok:
            for v in pending:
                v.compiles = True
                if cache is not None:
                    cache[cache_key(v, edition)] = {'compiles': True, 'error': ''}
            return
        errs = parse_errors(stderr)
        failed = set()
        for line, msg in errs:
            for start, end, v in spans:
                if start <= line <= end:
                    if id(v) not in failed:
                        v.compiles = False
                        v.error = msg
                        failed.add(id(v))
                        if cache is not None:
                            cache[cache_key(v, edition)] = {'compiles': False, 'error': msg}
                    break
        if verbose:
            print('    round %d (%s): %d snippets, %d failed' % (rounds, edition, len(pending), len(failed)))
        if not failed:
            print('could not attribute compile errors to a snippet:\n' + stderr[-3000:])
            for v in pending:
                v.compiles = None
                v.error = 'unattributed error'
            return
        pending = [v for v in pending if v.compiles is None]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--playground', action='store_true')
    ap.add_argument('--rustc', default='rustc')
    ap.add_argument('-v', '--verbose', action='store_true')
    ap.add_argument('--cache', help='JSON file of earlier results, keyed by snippet hash '
                    '(for local --playground runs; CI does not use it)')
    args = ap.parse_args()
    cache = None
    if args.cache:
        try:
            with open(args.cache, encoding='utf-8') as f:
                cache = json.load(f)
        except FileNotFoundError:
            cache = {}

    backend = PlaygroundBackend() if args.playground else RustcBackend(args.rustc)
    print('Rust compile gate — backend: %s (%s)' % (backend.name, backend.version()))
    variants = collect()
    by_ed = {}
    for v in variants:
        by_ed.setdefault(edition_for(v.src), []).append(v)
    for ed in sorted(by_ed):
        group = by_ed[ed]
        # Snippets the gate requires to compile go in their own crate first,
        # so a syntax error in a reject variant cannot mask them.
        must = [v for v in group if v.must_compile]
        rest = [v for v in group if not v.must_compile]
        print('  edition %s: %d must-compile, %d reject snippets' % (ed, len(must), len(rest)))
        try:
            check_group(backend, must, ed, args.verbose, cache)
            check_group(backend, rest, ed, args.verbose, cache)
        finally:
            if cache is not None:
                with open(args.cache, 'w', encoding='utf-8') as f:
                    json.dump(cache, f, indent=0, sort_keys=True)

    problems = []
    counts = {'canonical': [0, 0], 'accept': [0, 0], 'var-accept': [0, 0],
              'reject': [0, 0, 0], 'var-reject': [0, 0, 0]}
    for v in variants:
        if v.must_compile:
            counts[v.kind][0 if v.compiles else 1] += 1
            if not v.compiles:
                problems.append('%s %s does not compile: %r\n      %s' % (v.qid, v.kind, v.src, v.error))
        else:
            if v.compiles is None:
                problems.append('%s %s undetermined: %r (%s)' % (v.qid, v.kind, v.src, v.error))
            elif v.compiles:
                counts[v.kind][1] += 1
                if not v.reason:
                    problems.append('%s %s COMPILES but has no `intentional` reason: %r'
                                    % (v.qid, v.kind, v.src))
            else:
                counts[v.kind][0] += 1
                if v.reason:
                    problems.append('%s %s has an `intentional` reason but does not compile: %r\n      %s'
                                    % (v.qid, v.kind, v.src, v.error))
            if v.compiles and v.reason:
                counts[v.kind][2] += 1

    print('')
    for k in ('canonical', 'accept', 'var-accept'):
        print('  %-11s compile %3d   fail %3d' % (k, counts[k][0], counts[k][1]))
    for k in ('reject', 'var-reject'):
        print('  %-11s no-compile %3d   compile %3d (intentional %d)'
              % (k, counts[k][0], counts[k][1], counts[k][2]))
    if args.verbose:
        print('')
        print('  Rejects that compile (rejected on purpose):')
        for v in variants:
            if not v.must_compile and v.compiles:
                print('    %-11s %r  -- %s' % (v.qid, v.src, v.reason))
    print('  compiler calls: %d' % backend.calls)
    if problems:
        print('')
        print('PROBLEMS (%d):' % len(problems))
        for p in problems:
            print('  ' + p)
        return 1
    print('')
    print('COMPILE GATE GREEN.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
