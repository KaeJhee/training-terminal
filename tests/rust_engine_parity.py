#!/usr/bin/env python3
"""tests/rust_engine_parity.py - the JS RustEngine and its Python port agree.

tests/qa_harness.py grades the Rust bank with a Python port of the
RustEngine class in src/index.template.html. This test extracts the real JS
class, runs it under Node, and checks that for every input it knows about
(canonical structures, qa accept/reject inputs, tests/rust_variants.py cases
and some whitespace/comment variations of them) both implementations produce
the same canonical form, the same verdict and the same detail message.

Needs `node` on PATH. Exit 0 when everything matches.
"""
from __future__ import annotations

import json
import random
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from qa_harness import (  # noqa: E402
    TEMPLATE_PATH,
    canonical_form,
    extract_alt_library,
    extract_rust_questions,
    grade_pattern,
)
import rust_variants  # noqa: E402

NODE_DRIVER = r"""
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
const data = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const RustEngine = new Function(src + '\nreturn RustEngine;')();
const byId = {};
for (const q of data.questions) byId[q.id] = q;
const out = data.cases.map(([qid, code]) => {
  const r = RustEngine.grade(code, byId[qid]);
  return { ok: !!r.ok, detail: r.detail || '', canon: RustEngine.canonicalForm(code) };
});
process.stdout.write(JSON.stringify(out));
"""


GRADE_HELPERS_PATH = Path(__file__).resolve().parent.parent / 'src' / 'grade-helpers.js'


def extract_js_engine(template):
    """RustEngine from the template, preceded by the helpers it calls
    (truncate), read from their one source the way build.py pastes them."""
    s = template.index('  class RustEngine {')
    # v4.3: CppEngine / CudaEngine sit between RustEngine and TerminalApp.
    e = template.find('  class CppEngine {', s)
    if e < 0:
        e = template.index('  class TerminalApp {', s)
    helpers = GRADE_HELPERS_PATH.read_text(encoding='utf-8').replace('\r\n', '\n')
    if 'function truncate(' not in helpers:
        raise RuntimeError('truncate() helper not found in src/grade-helpers.js')
    return helpers + '\n' + template[s:e]


def fuzz(codes, count=600, seed=4006):
    """Seeded malformed inputs: dropped, duplicated and swapped slices of
    real answers. They must not crash either engine, and both must agree."""
    rng = random.Random(seed)
    out = []
    for _ in range(count):
        c = rng.choice(codes)
        if not c:
            continue
        a = rng.randrange(len(c))
        b = min(len(c), a + rng.randrange(1, 12))
        op = rng.randrange(4)
        if op == 0:
            c = c[:a] + c[b:]
        elif op == 1:
            c = c[:b] + c[a:b] + c[b:]
        elif op == 2:
            d = rng.choice(codes)
            c = c[:a] + d[: rng.randrange(len(d) + 1)]
        else:
            c = c[:a] + rng.choice(['{', '}', '(', ')', '|', '&', '*', ';', '"', "'", 'match ', 'where ',
                                    'return ', 'let ', '::<', '<', '>', '=', '#[', 'pub ', ',', ',>', ',)', ',|']) + c[a:]
        out.append(c)
    return out


def variations(code):
    yield code
    yield '  ' + code.replace(' ', '  ') + '  '
    yield code.replace('; ', ';\n')
    yield code + ' // note'


def main():
    node = shutil.which('node')
    if not node:
        print('rust_engine_parity: node not found on PATH')
        return 1
    template = TEMPLATE_PATH.read_text(encoding='utf-8').replace('\r\n', '\n')
    tiers = extract_rust_questions(template, extract_alt_library(template))
    questions = [q for t in tiers.values() for q in t]
    by_id = {q['id']: q for q in questions}

    cases = []
    for q in questions:
        qa = q.get('qa') or {}
        srcs = [q['assertion']['structure']] + list(qa.get('accept') or []) \
            + [r['input'] for r in qa.get('reject') or []]
        for s in srcs:
            for v in variations(s):
                cases.append((q['id'], v))
    for case in rust_variants.CASES:
        for v in variations(case[1]):
            cases.append((case[0], v))
    for src, bare, _, _ in rust_variants.spot_texts():
        cases += [('rs_exp_03', src), ('rs_exp_03', bare)]
    # A comma, and two, in front of every sign of every key.
    for q in questions:
        key = q['assertion']['structure']
        cases += [(q['id'], key[:i] + c + key[i:]) for i in range(len(key) + 1) if key[i:i + 1] not in ' ' or i == len(key) for c in (',', ',,')]
    pool = [c[1] for c in cases]
    for i, f in enumerate(fuzz(pool)):
        cases.append((questions[i % len(questions)]['id'], f))
    seen = set()
    cases = [c for c in cases if not (c in seen or seen.add(c))]

    with tempfile.TemporaryDirectory() as d:
        eng = Path(d) / 'engine.js'
        dat = Path(d) / 'data.json'
        drv = Path(d) / 'driver.js'
        eng.write_text(extract_js_engine(template), encoding='utf-8')
        dat.write_text(json.dumps({'questions': questions, 'cases': cases}), encoding='utf-8')
        drv.write_text(NODE_DRIVER, encoding='utf-8')
        r = subprocess.run([node, str(drv), str(eng), str(dat)], capture_output=True,
                           text=True, encoding='utf-8')
        if r.returncode != 0:
            print(r.stderr)
            return 1
        js = json.loads(r.stdout)

    mismatches = 0
    for (qid, code), j in zip(cases, js):
        p = grade_pattern(code, by_id[qid])
        pc = canonical_form(code)
        pd = p.get('detail') or ''
        if bool(p.get('ok')) != j['ok'] or pd != j['detail'] or pc != j['canon']:
            mismatches += 1
            if mismatches <= 20:
                print('MISMATCH %s %r' % (qid, code))
                print('   py: ok=%s canon=%r detail=%r' % (p.get('ok'), pc, pd))
                print('   js: ok=%s canon=%r detail=%r' % (j['ok'], j['canon'], j['detail']))
    print('rust engine parity: %d inputs, %d mismatches' % (len(cases), mismatches))
    return 1 if mismatches else 0


if __name__ == '__main__':
    sys.exit(main())
