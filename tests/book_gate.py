#!/usr/bin/env python3
"""tests/book_gate.py - run the code of a book and its glossary (docs/v5/BOOK-CPP.md 8, B40-B50; section 9 for six of them).

It reads what `build.py --dump-book <track>` prints, for the book under src/content and for the two
sample sections under tests/fixtures/book. Each block, widget and glossary example becomes one
or more programs, and a rule says what each program must do:

  body, program, item, danger, error=     B40, B43, B44: compile, warn, fail or print as written
  predict                                  B46: the marked option or `answer` is the real output
  spot                                     B47: the marked line is the first and only mistake
  cell (task, vary)                        B48, R83: key and accepts compile and print the same;
                                           a `vary` cell is right at the ends and in the middle
  anatomy                                  B53: its code compiles, or is marked `because: fragment`
  scene with follows=                      B49: the boxes of its last step hold the real values
  fill, glossary examples and `// value`   B25, B45
  step of a guided project                 docs/data/ENGINEERING.md 11: its answers pass every check, and each known
                                           mistake gets its own cause, and no other (tests/lib/step_checks.py)
  the data of a course (world_proof)       data: its clean tables are made again from the raw files, by the queries that it teaches;
                                           evals: what the course says about its files is worked out from them (tests/evals_world.py);
                                           rag: the same, and its searches run again on the saved vectors (tests/rag_world.py)

  python tests/book_gate.py [--book cpp]                 local g++ (CI job `cpp`)
  python tests/book_gate.py --book rust                  local rustc; cuda: nvcc and g++; hip: amdclang++ and g++
  python tests/book_gate.py --book python                CPython; sql: the page's SQLite on its tables; javascript: Node
  python tests/book_gate.py --book data                  a course (or evals, rag): its SQL and its Python, each on its own bench
  python tests/book_gate.py --godbolt [--cache DIR]      Compiler Explorer, gcc 13.3 (or the compiler of the track)
  python tests/book_gate.py --dry-run                    no compiler and no network

This file has the rules for C++. tests/book_bench.py has them for the other books, where each language brings
its own way to run a piece of code, and tests/book_bench_selftest.py has their good and bad examples.
Python, SQL and JavaScript run here, so --dry-run runs their books and the course too.

--dry-run does everything else: the parser's rules, `screen` lines against `output` (B49), the
cells in CppEngine and the questions in GuidedEngine (B48, R81, R95), the samples against the
text of BOOK-CPP.md, and the self-test with recorded compiler results. The self-test (B50) holds
good and bad examples of each kind, so the gate is seen to fail. `--godbolt --record` writes its
results to tests/fixtures/book_gate_selftest.json (or .<track>.json); do that after changing SELFTEST or a program's
shape. Exit 0 when all is well, 1 otherwise.
"""
from __future__ import annotations

import argparse
import copy
import csv
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cpp_compile_gate as gate

ROOT = Path(__file__).resolve().parent.parent
FIXTURE = ROOT / 'tests' / 'fixtures' / 'book'
RECORDED = ROOT / 'tests' / 'fixtures' / 'book_gate_selftest.json'
SPEC = ROOT / 'docs' / 'v5' / 'BOOK-CPP.md'

HEADERS = gate.HEADERS_CPP + ['thread', 'stdexcept']
FLAGS = ['-std=c++17', '-pedantic-errors', '-Wall', '-Wextra', '-Wno-unused-variable',
         '-Wno-unused-but-set-variable', '-Wno-unused-parameter']
ASAN = ['-O1', '-g', '-pthread', '-fsanitize=address,undefined', '-fno-sanitize-recover=all']
TSAN = ['-O1', '-g', '-pthread', '-fsanitize=thread']
AVX = ['-mavx2']         # for a widget, a question or a card that uses `_mm256_...`; a block says flags=avx2 (B43)
RUN = '@run'            # not a compiler flag: tells the backend to link and run (part of the cache key)
RUN_SECONDS = 10
ANSI_RE = re.compile(r'\x1b\[[0-9;]*[mK]')
MAIN_RE = re.compile(r'^\s*int\s+main\s*\(', re.M)
# Code of a widget that cannot stand inside a function: a template, an #include, or a function with a body.
_NAME = r'(?:\w+::)*(?:operator\s*(?:\(\)|\[\]|[^\s\w(]+)|\w+)'
_ARGS = r'\((?:[^;{}\[]|(?<=\w)\[)*\)'       # a `[` that follows no name starts a lambda: that is a call, not a function
ITEM_RE = re.compile(
    r'^(?:template\s*<|#include|(?!(?:if|for|while|switch|else|do|return)\b)(?:\[\[[^\]\n]*\]\]\s*)?'
    rf'(?:[\w:][\w:<>,&* ]*[ *&]{_NAME}|(\w+)::~?\1)\s*{_ARGS}'
    r'\s*(?:const\s*)?(?:noexcept\s*)?(?:->\s*[\w:<>,&* ]+?\s*)?(?::[^;]*)?\{)', re.M)


# ------------------------------------------------------------------ backends

class LocalRunner(gate.LocalBackend):
    """g++ on this machine. Sanitizers need a fixed address layout on new kernels, hence setarch."""

    def compile(self, source, flags):
        if RUN not in flags:
            return super().compile(source, flags + ['-c', '-o', '/dev/null'])
        with self._lock:
            self.calls += 1
        with tempfile.TemporaryDirectory() as d:
            src, exe = Path(d) / 'gate.cpp', Path(d) / 'prog'
            src.write_text(source, encoding='utf-8', newline='\n')
            env = dict(gate.os.environ, LC_ALL='C')
            text = dict(capture_output=True, text=True, encoding='utf-8', errors='replace', cwd=d, env=env)
            r = subprocess.run([self.exe, *(f for f in flags if f != RUN), str(src), '-o', str(exe)], **text)
            out = {'ok': r.returncode == 0, 'stderr': r.stderr, 'timed_out': False}
            if out['ok']:
                fixed = ['setarch', '-R'] if shutil.which('setarch') else []
                try:
                    p = subprocess.run([*fixed, str(exe)], timeout=RUN_SECONDS, stdin=subprocess.DEVNULL, **text)
                    out.update(code=p.returncode, stdout=p.stdout, run_stderr=p.stderr[:2000])
                except subprocess.TimeoutExpired:
                    out.update(code=-1, stdout='', run_stderr=f'no end after {RUN_SECONDS} s')
            return out


class GodboltRunner(gate.GodboltBackend):
    def compile(self, source, flags):
        if RUN not in flags:
            return super().compile(source, flags)
        if '-fsanitize=thread' in flags:
            # Its machines give addresses that ThreadSanitizer refuses ("unexpected memory mapping"),
            # and setarch is not there to ask for others. CI runs these programs.
            return {'ok': True, 'stderr': '', 'timed_out': False, 'unchecked': True}
        self.calls += 1
        d = self._request(f'{gate.GODBOLT_BASE}/compiler/{self.cid}/compile', {
            'source': source, 'lang': self.lang,
            'options': {'userArguments': ' '.join(f for f in flags if f != RUN),
                        'executeParameters': {'args': [], 'stdin': ''},
                        'compilerOptions': {'executorRequest': True}, 'filters': {'execute': True}}})
        lines = lambda x: '\n'.join(t.get('text', '') for t in x or [])
        build = d.get('buildResult') or {}
        out = {'ok': build.get('code') == 0, 'stderr': lines(build.get('stderr')), 'timed_out': bool(build.get('timedOut'))}
        if out['ok']:
            out.update(code=d.get('code'), stdout=lines(d.get('stdout')), run_stderr=lines(d.get('stderr'))[:2000])
            if d.get('timedOut') or not d.get('didExecute'):
                out.update(code=-1, run_stderr='did not run to its end')
        return out


def recorded_file(track):
    return RECORDED if track == 'cpp' else RECORDED.with_suffix(f'.{track}.json')


def slim(res):
    """A result as the self-test keeps it: only the lines that a rule reads."""
    keep = r'error|warning|book:|-->|panicked'
    return {**res, 'stderr': '\n'.join(x for x in ANSI_RE.sub('', res['stderr']).split('\n') if re.search(keep, x)),
            **({'run_stderr': res['run_stderr'][:200 if 'panicked' in res['run_stderr'] else 80]} if res.get('run_stderr') else {})}


def write_recorded(track, rows):
    """rows: [(flags, source, result)]"""
    recorded_file(track).write_text(json.dumps({gate.Cache.key('', f, s): slim(r) for f, s, r in rows}, indent=0, sort_keys=True) + '\n',
                                    encoding='utf-8', newline='\n')


class Recorded:
    """The self-test's results as a real compiler gave them, for --dry-run."""
    cid = 'recorded'

    def __init__(self, track='cpp'):
        file = recorded_file(track)
        self.rows = json.loads(file.read_text(encoding='utf-8')) if file.is_file() else {}
        self.calls = 0

    def compile(self, source, flags):
        return self.rows.get(gate.Cache.key('', flags, source)) or {
            'ok': False, 'stderr': 'no recorded result: run --godbolt --record', 'timed_out': True}


# ------------------------------------------------------------------ programs

class Case:
    """One program and the rule for its result: `judge(result)` gives a problem or None."""

    def __init__(self, name, source, flags, judge):
        self.name, self.source, self.flags, self.judge = name, source, flags, judge
        self.unchecked = False      # set when this backend cannot run it


def program(code, *front, headers=True):
    """`code` in main() behind `front`; a code that has its own main stays as it is, and one that also has its
    own #include lines gets no others (B43), so that a missing header is seen."""
    if MAIN_RE.search(code) and re.search(r'^\s*#include\b', code, re.M):
        headers = False
    lines = [f'#include <{h}>' for h in HEADERS] if headers else []
    if MAIN_RE.search(code) or not headers:
        return '\n'.join([*lines, *front, '#line 1 "book"', code, ''])
    return '\n'.join([*lines, *front, 'int main() {', '#line 1 "book"', code, '}', ''])


def unit(code, *front):
    """`code` at namespace scope: an item."""
    return '\n'.join([*(f'#include <{h}>' for h in HEADERS), *front, '#line 1 "book"', code, ''])


def snippet(code, *front):
    return unit(code, *front) if ITEM_RE.search(code) and not MAIN_RE.search(code) else program(code, *front)


def diagnostics(res, kind):
    text = ANSI_RE.sub('', res['stderr']).replace('\u2018', "'").replace('\u2019', "'")
    return [x for x in text.split('\n') if re.search(rf'(?:^|: )(?:fatal )?{kind}: ', x)]


def error_line(res):
    """The line of the snippet that the first error is about; None when there is no error."""
    first = next(iter(diagnostics(res, 'error')), None)
    if first is None:
        return None
    text = ANSI_RE.sub('', res['stderr'])
    m = re.match(r'book:(\d+):', first) or re.search(r'^\s*book:(\d+):', text[text.find('error:'):], re.M) \
        or re.search(r'^\s*book:(\d+):', text, re.M)
    return int(m.group(1)) if m else 0


def same(a, b):
    """B44: equal but for one final newline and blanks at the end of a line, which nobody can see in the book."""
    seen = lambda text: [x.rstrip(' \t') for x in text.removesuffix('\n').split('\n')]
    return seen(a) == seen(b)


def compiles(res):
    if res['timed_out']:
        return res['stderr'] or 'the compiler ran out of time'
    if not res['ok']:
        return 'does not compile: ' + (next(iter(diagnostics(res, 'error')), res['stderr'].strip()[:300]))
    return None


def prints(want):
    def judge(res):
        if compiles(res):
            return compiles(res)
        if res['code'] != 0:
            return f"ends with code {res['code']}: {(res['run_stderr'].strip() or '(no message)')[:400]}"
        if want is not None and not same(res['stdout'], want):
            return f"prints {res['stdout']!r}, the book says {want!r}"
        return None
    return judge


def fails(phrase):
    def judge(res):
        errors = diagnostics(res, 'error')
        if res['timed_out'] or res['ok'] or not errors:
            return 'compiles, but must not' if res['ok'] else res['stderr'][:300]
        return None if phrase in errors[0] else f'the first error is {errors[0]!r}, without {phrase!r}'
    return judge


def warns(phrase):
    def judge(res):
        got = diagnostics(res, 'warning')
        return compiles(res) or (None if phrase is None or any(phrase in x for x in got)
                                 else f'no warning with {phrase!r}; got {got[:3]}')
    return judge


STRICT = FLAGS + ['-Werror']
GO = STRICT + ASAN + [RUN]


def block_cases(b, items):
    """B40-B44 for one block of the text."""
    name, code = f"{b['section']}/{b['id']}", b['code']
    front = [i['code'] for i in items if i['id'] in b['uses']]          # document order (B41)
    own = b['kind'] == 'program'
    source = unit(code, *front) if b['kind'] == 'item' else program(code, *front, headers=not own)
    if b['error']:
        yield Case(name, source, FLAGS + b['flags'], fails(b['error']))
    elif b['kind'] == 'danger':
        yield Case(name, source, FLAGS + b['flags'], warns(b['warn']))
    elif b['kind'] == 'item' or b['output'] is None and b['kind'] == 'body' and not b['threads']:
        yield Case(name, source, STRICT + b['flags'], compiles)
    else:
        yield Case(name, source, GO + b['flags'], prints(b['output']))
        if b['threads']:
            yield Case(name + ' (threads)', source, STRICT + TSAN + [RUN] + b['flags'], prints(b['output']))


def scene_case(w, b, items):
    """B49: print the variables behind the block's code and compare them with the last step."""
    boxes = [p for p in w['d']['steps'][-1]['parts'] if p['k'] == 'box' and 'gone' not in p['marks'] and p['value'] != '?']
    if not boxes:
        return
    name = f"{w['section']}/{w['id']}"
    if b['kind'] == 'item' or b['error'] or b['kind'] == 'danger':
        yield Case(name, None, [], lambda _: f"its boxes need a block that runs; {b['id']} does not")
        return
    probes = ''.join(f'\nstd::cout << std::boolalpha << "\\n@" << {p["name"]};' for p in boxes)
    code = b['code']
    if MAIN_RE.search(code):
        end = max(code.rfind('return'), 0) or code.rfind('}')
        code = code[:end] + probes + '\n' + code[end:]
    else:
        code += probes
    want = [p['value'].strip('"\'') for p in boxes]

    def judge(res):
        if prints(None)(res):
            return 'the last step has a box that is no variable at the end of the block: ' + prints(None)(res)
        got = [x.rstrip('\n') for x in res['stdout'].split('\n@')[-len(boxes):]]
        wrong = [f"{p['name']} is {g}, the box says {v}" for p, g, v in zip(boxes, got, want) if g != v]
        return '; '.join(wrong) or None
    front = [i['code'] for i in items if i['id'] in b['uses']]
    yield Case(name, program(code, *front, headers=b['kind'] != 'program'), GO + b['flags'], judge)


def cell_cases(w):
    """B48 and R83."""
    name, d = f"{w['section']}/{w['id']}", w['d']
    if d['form'] == 'vary':
        for r in w['runs']:
            yield Case(f'{name} at {r["code"].split(";")[0]!r}', program(r['code']), GO, prints(r['output']))
        return
    given = '\n'.join(d['given'])
    for k, code in enumerate([d['key'], *d['accept']]):
        at = f'{name} {"key" if k == 0 else f"accept {k}"}'
        if 'out' in d:
            yield Case(at, program(code, given), GO, prints(d['out']))
        else:
            wrapped = f"{d['ctx']['sig']} {{\n#line 1 \"book\"\n{code}\n}}" if d['ctx']['kind'] == 'fn' else code
            # `const int f()` is right C++. g++ only says that the const does nothing.
            more = ['-Wno-ignored-qualifiers'] if k and re.search(r'\bconst \w+ \w+\(', code) else []
            yield Case(at, unit(wrapped, given), STRICT + more, compiles)


def anatomy_case(w, items):
    """B53. A `fragment` must really be one, so that the mark hides no mistake."""
    front = [*(i['code'] for i in items if i['id'] in w['uses']), w['given']]
    name, source = f"{w['section']}/{w['id']}", snippet('\n'.join(w['d']['code']), *front)
    if w['because']:
        yield Case(name, source, FLAGS, lambda res: '`because: fragment` on code that compiles: take it out'
                   if res['ok'] else fails('')(res))
    else:
        yield Case(name, source, STRICT, compiles)


def item_cases(row):
    """B46, B47 and the fills of R110."""
    it, given = row['item'], row['given']
    name, code = it['id'], '\n'.join(it.get('code', []))
    if row['kind'] == 'predict':
        said = it['expect'] if 'expect' in it else next(o['text'] for o in it['options'] if o.get('ok'))
        said = ' '.join(said.split())
        shows = lambda res: ' '.join(res.get('stdout', '').split())
        if 'options' in it and re.search(r'\berrors?\b|not compile', said):
            # The words may also be what the program prints, so it runs first.
            seen = {}
            yield Case(name + ' as run', snippet(code, given), GO, lambda res: seen.update(
                printed=not prints(None)(res) and shows(res) == said))
            yield Case(name, snippet(code, given), FLAGS, lambda res: None if seen['printed'] else fails('')(res))
            return

        def judge(res):
            if prints(None)(res):
                return prints(None)(res)
            got, plain = shows(res), lambda text: re.sub(r"""[\s"'`]""", '', text).lower()
            if got != said and (got or not said.startswith('Nothing')):
                return f'prints {res["stdout"]!r}, the answer is {said!r}'
            # Another accepted answer is another way to type the output, and no other output.
            odd = [x for x in it.get('accept', []) if (plain(x) != plain(got) if got else re.search(r'\d', x))]
            from book_bench import also_problem
            return f'`accept` {odd[0]!r} is not what it prints: {got!r}' if odd else also_problem(it, got)
        yield Case(name, program(code, given), GO, judge)
    elif row['kind'] == 'fill':
        fills = [[]]
        for b in it['blanks']:
            fills = [f + [x] for f in fills for x in b['accept']]
        for f in fills:
            text = re.sub(r'\[\[(\d)\]\]', lambda m: f[int(m.group(1)) - 1], code)
            yield Case(f'{name} with {", ".join(f)}', snippet(text, given), STRICT, compiles)
    elif row['kind'] == 'spot':
        lines, at = it['code'], it['answer'] - 1
        whole = snippet(code, given)
        repaired = snippet('\n'.join(lines[:at] + ([it['fix']] if it['fix'] else []) + lines[at + 1:]), given)
        why = row['because']
        if not why:
            def judge(res):
                line = error_line(res)
                # Something missing at the end of a line, such as `;`, is reported where the next one starts.
                near = next((k for k in range(at + 2, len(lines) + 1) if lines[k - 1].strip()), at + 1) \
                    if 'expected' in next(iter(diagnostics(res, 'error')), '') else at + 1
                return (res['stderr'] if res['timed_out'] else 'compiles, so no line is a mistake' if res['ok']
                        else None if line in (at + 1, near) else f'the first error is on line {line}, not {at + 1}')
            yield Case(name, whole, FLAGS, judge)
        elif why == 'wrong result':
            seen = {}
            yield Case(name + ' as shown', whole, GO, lambda res: prints(None)(res) or seen.update(a=res['stdout']))
            yield Case(name + ' corrected', repaired, GO, lambda res: prints(None)(res) or (
                'prints the same with and without the mistake' if same(seen.get('a', ''), res['stdout']) else None))
            return
        else:
            yield Case(name, whole, FLAGS, lambda res: compiles(res) or (
                None if why == 'danger' or any(x.startswith(f'book:{at + 1}:') for x in diagnostics(res, 'warning'))
                else f'no warning on line {at + 1}'))
        yield Case(name + (' corrected' if it['fix'] else ' without its line'), repaired, STRICT, compiles)


def glossary_case(e):
    """B25 and B45: an example compiles, and `type name = expr;   // value` holds that value."""
    name = 'glossary/' + e['id']
    shown = ''.join(f'\nstd::cout << std::boolalpha << {v} << "\\n";' for v, _ in e['checks'])
    if e['kind'] == 'danger':
        yield Case(name, program(e['example'], e['given']), FLAGS, warns(None))
    elif not e['checks']:
        yield Case(name, (unit if e['kind'] == 'item' else program)(e['example'], e['given']), STRICT, compiles)
    else:
        source = program(shown, e['given'], e['example']) if e['kind'] == 'item' else program(e['example'] + shown, e['given'])
        yield Case(name, source, GO, prints('\n'.join(v.strip('"\'') for _, v in e['checks'])))


def avx(todo):
    """The programs of widgets, questions and cards that use AVX get its switch (B43). A block of the text asks for
    it with `flags=avx2`, so that the book can also show what happens without."""
    for c in todo:
        if c.source and re.search(r'\b_mm256_\w', c.source):
            c.flags = c.flags + AVX
        yield c


def cases(dump):
    out = []
    for sid in dict.fromkeys(b['section'] for b in dump['blocks'] + dump['widgets'] + dump['items']):
        blocks = [b for b in dump['blocks'] if b['section'] == sid]
        items = [b for b in blocks if b['kind'] == 'item']
        for b in blocks:
            out += block_cases(b, items)
        for w in (w for w in dump['widgets'] if w['section'] == sid):
            if w['kind'] == 'scene' and w['follows']:
                out += avx(scene_case(w, next(b for b in blocks if b['id'] == w['follows']), items))
            elif w['kind'] == 'cell':
                out += avx(cell_cases(w))
            elif w['kind'] == 'anatomy':
                out += avx(anatomy_case(w, items))
        for row in (r for r in dump['items'] if r['section'] == sid):
            out += avx(item_cases(row))
    for e in dump['glossary']:
        out += avx(glossary_case(e))
    return out


def judge_all(todo, backend, cache, jobs):
    """[(case, problem)] in order; judges run in order too, since two of them may share a result."""
    with ThreadPoolExecutor(max_workers=jobs) as pool:
        got = list(pool.map(lambda c: c.source and gate.run_compile(backend, cache, c.source, c.flags), todo))
    for c, res in zip(todo, got):
        c.unchecked = bool(res and res.get('unchecked'))
    return [(c, None if c.unchecked else c.judge(res)) for c, res in zip(todo, got)], got


# ------------------------------------------------------------------ offline checks

def screens(dump):
    """B49: a `screen` line is a line of the block's output, in the order of the steps, and the last one is its end."""
    out = []
    blocks = {(b['section'], b['id']): b for b in dump['blocks']}
    for w in dump['widgets']:
        if w['kind'] != 'scene' or not w['follows']:
            continue
        shown = [p['text'] for s in w['d']['steps'] for p in s['parts'] if p['k'] == 'screen']
        shown = [t for k, t in enumerate(shown) if k == 0 or t != shown[k - 1]]
        lines = (blocks[w['section'], w['follows']]['output'] or '').split('\n')
        at = -1
        for t in shown:
            nxt = next((k for k in range(at + 1, len(lines)) if lines[k].strip() == t), None)
            if nxt is None:
                out.append(f"{w['section']}/{w['id']}: `screen {t}` is no line of the output here")
                break
            at = nxt
        else:
            if shown and at != len(lines) - 1:
                out.append(f"{w['section']}/{w['id']}: the last `screen` is not the last line of the output")
    return out


def node(script, *args, data):
    r = subprocess.run(['node', script, *args], cwd=ROOT, input=json.dumps(data).encode(), capture_output=True)
    text = (r.stdout + r.stderr).decode('utf-8', 'replace').strip()
    return r.returncode == 0, text


def offline(dump):
    """Every check that needs no compiler."""
    problems = screens(dump)
    tasks = [w for w in dump['widgets'] if w['kind'] == 'cell' and w['d']['form'] != 'run']
    if tasks:
        ok, text = node('tests/lib/book_cells.mjs', dump['track'], data=tasks)
        problems += [] if ok else [x for x in text.split('\n') if x]
    coached = [{'id': f"{w['section']}/{w['id']}", 'fmt': 'write', 'coach': w['d']['coach'],
                'q': {'assertion': {'structure': w['d']['key']}}} for w in tasks if w['d'].get('coach')]
    if dump['items'] or coached:
        ok, text = node('tests/lib/guided_selfcheck.mjs', '--sets', data=[
            {'track': dump['track'], 'exam': False, 'items': [r['item'] for r in dump['items']] + coached}])
        problems += [] if ok else [x for x in text.split('\n') if x]
    return problems


def samples_match():
    """The fixtures are the text of BOOK-CPP.md 5 and 6.2, so the pattern that writers copy is the one tested."""
    spec, out = SPEC.read_text(encoding='utf-8').replace('\r\n', '\n'), []
    for letter, name in (('A', '01-beg.md'), ('B', '05-exp.md')):
        m = re.search(rf'<!-- SAMPLE {letter} BEGIN -->\n````markdown\n(.*?)````\n<!-- SAMPLE {letter} END -->', spec, re.S)
        if not m or m.group(1) != (FIXTURE / 'books' / 'cpp' / name).read_text(encoding='utf-8').replace('\r\n', '\n'):
            out.append(f'tests/fixtures/book/books/cpp/{name} is not sample {letter} of BOOK-CPP.md 5')
    m = re.search(r'\n### 6\.2 .*?\n```text\n(.*?)```\n', spec, re.S)
    want = {e.strip('\n') for e in re.split(r'\n(?=id: )', m.group(1))} if m else None
    got = [e.strip('\n') for f in sorted((FIXTURE / 'glossary' / 'cpp').glob('*.md'))
           for e in re.split(r'\n(?=id: )', f.read_text(encoding='utf-8').replace('\r\n', '\n'))]
    if set(got) != want or len(got) != len(want):
        out.append('tests/fixtures/book/glossary/cpp is not the fifteen entries of BOOK-CPP.md 6.2')
    return out


# ------------------------------------------------------------------ self-test (B50)

CPP = '```cpp '
WIDGET = '```widget predict id=aa\nprompt: What?\n'
SELFTEST = [
    # (what it shows, good, text of one section)
    ('body with its output', True, CPP + 'body id=aa\nstd::cout << 7;\n```\n```output\n7\n```'),
    ('body with another output', False, CPP + 'body id=aa\nstd::cout << 7;\n```\n```output\n8\n```'),
    ('body that prints a blank at the end of a line', True, CPP + "body id=aa\nfor (int i = 1; i <= 3; ++i) { std::cout << i << ' '; }\n"
     "std::cout << '\\n' << 4;\n```\n```output\n1 2 3\n4\n```"),
    ('body that prints a blank in front', False, CPP + 'body id=aa\nstd::cout << " 7";\n```\n```output\n7\n```'),
    ('body that prints an empty line more', False, CPP + 'body id=aa\nstd::cout << "7\\n\\n8";\n```\n```output\n7\n8\n```'),
    ('body with a warning', False, CPP + 'body id=aa\nint a = 1;\na == 2;\n```'),
    ('body that reads past an array', False, CPP + 'body id=aa\nint a[2] = {1, 2};\nint i = a[1];\nstd::cout << a[i];\n'
     '```\n```output\n0\n```'),
    ('item', True, CPP + 'item id=aa\nint twice(int n) { return n + n; }\n```'),
    ('item without its header line', False, CPP + 'item id=aa\nstd::map<int, int> m;\n```'),
    ('body on two items', True, CPP + 'item id=aa\nint twice(int n) { return n + n; }\n```\n' + CPP +
     'body id=bb uses=aa\nstd::cout << twice(4);\n```\n```output\n8\n```'),
    ('program', True, CPP + 'program id=aa\n#include <iostream>\nint main() {\n  std::cout << 7;\n}\n```\n```output\n7\n```'),
    ('program that ends with code 3', False, CPP + 'program id=aa\n#include <iostream>\nint main() {\n  std::cout << 7;\n  return 3;\n}\n```\n'
     '```output\n7\n```'),
    ('program without its #include', False, CPP + 'program id=aa\nint main() {\n  std::cout << 7;\n}\n```'),
    ('error', True, CPP + 'body id=aa error="was not declared"\nloaves = 2;\n```'),
    ('error with another phrase', False, CPP + 'body id=aa error="expected"\nloaves = 2;\n```'),
    ('error that compiles', False, CPP + 'body id=aa error="expected"\nint loaves = 2;\n```'),
    ('danger', True, CPP + 'danger id=aa warn="uninitialized"\nint n;\nstd::cout << n;\n```'),
    ('danger without that warning', False, CPP + 'danger id=aa warn="uninitialized"\nint n = 1;\nstd::cout << n;\n```'),
    ('threads', True, CPP + 'body threads id=aa\nstd::mutex m;\nint n = 0;\nauto add = [&] {\n  std::lock_guard<std::mutex> h(m);\n'
     '  n += 1;\n};\nstd::thread a(add);\nstd::thread b(add);\na.join();\nb.join();\nstd::cout << n;\n```\n```output\n2\n```'),
    ('threads with a race', False, CPP + 'body threads id=aa\nint n = 0;\nauto add = [&] { n += 1; };\nstd::thread a(add);\n'
     'std::thread b(add);\na.join();\nb.join();\n```'),
    ('flags=avx2', True, CPP + 'body id=aa flags=avx2\n__m256 v = _mm256_set1_ps(1.5f);\nstd::cout << _mm256_cvtss_f32(v);\n'
     '```\n```output\n1.5\n```'),
    ('AVX code without the flag', False, CPP + 'body id=aa\n__m256 v = _mm256_set1_ps(1.5f);\n'
     'std::cout << _mm256_cvtss_f32(v);\n```\n```output\n1.5\n```'),
    ('AVX code in a question', True, '```widget predict id=aa\nprompt: What?\ncode:\n  __m256 v = _mm256_set1_ps(1.5f);\n'
     '  std::cout << _mm256_cvtss_f32(v);\nanswer: 1.5\nwhy: Eight of them.\n```'),
    ('predict', True, '```widget predict id=aa\nprompt: What?\ncode: std::cout << 7 / 2;\nanswer: 3\nwhy: Whole.\n```'),
    ('predict with a wrong answer', False,
     '```widget predict id=aa\nprompt: What?\ncode: std::cout << 7 / 2;\nanswer: 3.5\nwhy: Half.\n```'),
    ('predict an error', True, '```widget predict id=aa\nprompt: What?\ncode: int n = 7\noption: 7\n  why: That is not it.\n'
     'option: It is an error (x)\n  why: Yes.\n```'),
    ('predict errors', True, '```widget predict id=aa\nprompt: What?\ncode: int n = 7\noption: 7\n  why: That is not it.\n'
     'option: These are errors (x)\n  why: Yes.\n```'),
    ('predict errors that are none', False, '```widget predict id=aa\nprompt: What?\ncode: int n = 7;\noption: 7\n  why: That is not it.\n'
     'option: These are errors (x)\n  why: Yes.\n```'),
    ('predict an error that is none', False, '```widget predict id=aa\nprompt: What?\ncode: int n = 7;\noption: 7\n  why: That is not it.\n'
     'option: It is an error (x)\n  why: Yes.\n```'),
    ('predict an error in a function that is right', False, WIDGET + 'code: int twice(int n) { return n + n; }\noption: Nothing\n'
     '  why: That is not it.\noption: It is an error (x)\n  why: Yes.\n```'),
    ('predict an error in a template that is right', False, WIDGET + 'code:\n  template <typename T>\n  T twice(T n) { return n + n; }\n'
     'option: Nothing\n  why: That is not it.\noption: It does not compile (x)\n  why: Yes.\n```'),
    ('predict an error in an operator that is right', False, WIDGET + 'code:\n  struct Oven { int heat; };\n'
     '  Oven operator+(Oven a, Oven b) { return {a.heat + b.heat}; }\noption: Nothing\n  why: That is not it.\n'
     'option: It is an error (x)\n  why: Yes.\n```'),
    ('predict an error in an operator', True, WIDGET + 'code:\n  struct Oven { int heat; };\n'
     '  Oven operator+(Oven a, Oven b) { return {a.heat + b.heat} }\noption: Nothing\n  why: That is not it.\n'
     'option: It is an error (x)\n  why: Yes.\n```'),
    ('anatomy of an auto function', True, '```widget anatomy id=aa\ncode: auto twice(int n) -> int { return n + n; }\n'
     'piece: auto twice(int n) -> int | the head | A name.\npiece: { return n + n; } | the body | The work.\n```'),
    ('predict a thread with a lambda', True, WIDGET + 'code:\n  std::thread t([]() { std::cout << 7; });\n  t.join();\nanswer: 7\nwhy: It ran.\n```'),
    ('predict an error in a function', True, WIDGET + 'code: int twice(int n) { return n + n }\noption: Nothing\n  why: That is not it.\n'
     'option: It is an error (x)\n  why: Yes.\n```'),
    ('predict a text with the word error', True, WIDGET + 'code: std::cout << "error: oven cold";\noption: Nothing\n  why: That is not it.\n'
     'option: error: oven cold (x)\n  why: Yes.\n```'),
    ('predict another text with the word error', False, WIDGET + 'code: std::cout << "error: oven hot";\noption: Nothing\n'
     '  why: That is not it.\noption: error: oven cold (x)\n  why: Yes.\n```'),
    ('predict with an answer in quotes', True, WIDGET + 'code: std::cout << "Rye";\nanswer: Rye\naccept: "rye"\nwhy: As typed.\n```'),
    ('predict that accepts another number', False, WIDGET + 'code: std::cout << 7 / 2;\nanswer: 3\naccept: 3.5\nwhy: Whole.\n```'),
    ('predict that takes the answer in other words', True, WIDGET + 'code: std::cout << 7 / 2;\nanswer: 3\nalso: three trays => Yes, three.\nwhy: Whole.\n```'),
    ('predict that takes another number in words', False, WIDGET + 'code: std::cout << 7 / 2;\nanswer: 3\nalso: four trays => Yes, four.\nwhy: Whole.\n```'),
    ('anatomy', True, '```widget anatomy id=aa\ncode: int a = 1;\npiece: int a | the box | A box.\npiece: = 1; | the value | One.\n```'),
    ('anatomy that is no C++', False, '```widget anatomy id=aa\ncode: int int = 12;\npiece: int int | the box | A box.\n'
     'piece: = 12; | the value | One.\n```'),
    ('anatomy on an item', True, CPP + 'item id=aa\nstruct Oven { int heat; };\n```\n```widget anatomy id=bb uses=aa\ngiven: const int hot = 220;\n'
     'code: Oven big{hot};\npiece: Oven big | the box | An oven.\npiece: {hot}; | the value | Its heat.\n```'),
    ('anatomy of a function', True, '```widget anatomy id=aa\ncode: int twice(int n) { return n + n; }\npiece: int twice(int n) | the head | A name.\n'
     'piece: { return n + n; } | the body | The work.\n```'),
    ('anatomy of a fragment', True, '```widget anatomy id=aa\ncode: for (int i = 0; i < 3; ++i)\npiece: for | the word | Again.\n'
     'piece: (int i = 0; i < 3; ++i) | the head | Three times.\nbecause: fragment\n```'),
    ('anatomy of a fragment that is none', False, '```widget anatomy id=aa\ncode: int a = 1;\npiece: int a | the box | A box.\n'
     'piece: = 1; | the value | One.\nbecause: fragment\n```'),
    ('spot', True, '```widget spot id=aa\nprompt: Which?\ncode:\n  int a = 1;\n  int 2b = 2;\n  int c = 3;\nanswer: 2\nwhy: A digit.\n```'),
    ('spot on another line', False,
     '```widget spot id=aa\nprompt: Which?\ncode:\n  int a = 1;\n  int 2b = 2;\n  int c = 3;\nanswer: 1\nwhy: A digit.\n```'),
    ('spot a missing `;`', True, '```widget spot id=aa\nprompt: Which?\ncode:\n  int a = 1\n  int b = 2;\nanswer: 1\n'
     'fixed: int a = 1;\nwhy: The end.\n```'),
    ('spot the first of two boxes with one name', False, '```widget spot id=aa\nprompt: Which?\ncode:\n  int loaves = 12;\n'
     '  int loaves = 30;\n  int rolls = 1;\nanswer: 1\nwhy: Twice.\n```'),
    ('spot the const instead of the change', False, '```widget spot id=aa\nprompt: Which?\ncode:\n  const int a = 1;\n  a = 2;\n'
     'answer: 1\nfixed: int a = 1;\nwhy: It is const.\n```'),
    ('spot with two mistakes', False,
     '```widget spot id=aa\nprompt: Which?\ncode:\n  int a = 1;\n  int 2b = 2;\n  int 3c = 3;\nanswer: 2\nwhy: A digit.\n```'),
    ('spot a missing header', True, '```widget spot id=aa\nprompt: Which?\ncode:\n  #include <iostream>\n  int main() {\n'
     '      std::cout << 7;\n      std::cout << std::accumulate("a", "b", 0);\n  }\nanswer: 4\nwhy: No <numeric>.\n```'),
    ('spot a missing header that is there', False, '```widget spot id=aa\nprompt: Which?\ncode:\n  #include <iostream>\n  #include <numeric>\n'
     '  int main() {\n      std::cout << 7;\n      int a[2] = {1, 2};\n      std::cout << std::accumulate(a, a + 2, 0);\n  }\nanswer: 6\nwhy: No.\n```'),
    ('spot a warning', True, '```widget spot id=aa\nprompt: Which?\ncode:\n  int a = 1;\n  a == 2;\nanswer: 2\nfixed: a = 2;\n'
     'because: warning\nwhy: It compares.\n```'),
    ('spot a warning on another line', False, '```widget spot id=aa\nprompt: Which?\ncode:\n  int a = 1;\n  a == 2;\nanswer: 1\n'
     'fixed: int a = 3;\nbecause: warning\nwhy: It compares.\n```'),
    ('spot a warning that the next line gets', False, '```widget spot id=aa\nprompt: Which?\ncode:\n  int loaves;\n  std::cout << loaves;\n'
     'answer: 1\nfixed: int loaves = 0;\nbecause: warning\nwhy: No value.\n```'),
    ('spot a wrong result', True, '```widget spot id=aa\nprompt: Which?\ncode:\n  int a = 7;\n  std::cout << a / 2;\nanswer: 2\n'
     'fixed: std::cout << a / 2.0;\nbecause: wrong result\nwhy: Whole.\n```'),
    ('spot a wrong result that is right', False, '```widget spot id=aa\nprompt: Which?\ncode:\n  int a = 8;\n'
     '  std::cout << a / 2;\nanswer: 2\nfixed: std::cout << a / 2.0;\nbecause: wrong result\nwhy: Whole.\n```'),
    ('fill', True, '```checkpoint\nfill: Fill it.\n  code: [[1]] a = 1.5;\n  blank: double or float | the type\n  why: Halves.\n'
     'choose: Which?\n  (x) one | Yes.\n  ( ) two | That is not it.\n```'),
    ('fill with a wrong word', False, '```checkpoint\nfill: Fill it.\n  code: [[1]] a = 1.5;\n  blank: double or real | the type\n'
     '  why: Halves.\nchoose: Which?\n  (x) one | Yes.\n  ( ) two | That is not it.\n```'),
    ('cell with its output', True, '```widget cell id=aa\ntask: Print 4.\nkey: std::cout << 4;\naccept: std::cout << 2 + 2;\n'
     'coach: ^4 => Print it.\nmiss: Print it.\noutput: 4\n```'),
    ('cell with an accept that prints more', False, '```widget cell id=aa\ntask: Print 4.\nkey: std::cout << 4;\n'
     'accept: std::cout << 44;\ncoach: ^4 => Print it.\nmiss: Print it.\noutput: 4\n```'),
    ('cell with a key that does not compile', False, '```widget cell id=aa\ntask: Make it.\nkey: int 4;\ncoach: ^4 => No.\n'
     'miss: No.\n```'),
    ('vary', True, '```widget cell id=aa\ncode: std::cout << {{n:int 1..9=2}} * 3;\noutput: {{n*3}}\n```'),
    ('vary that is right for even numbers only', False, '```widget cell id=aa\ncode: std::cout << {{n:int 0..100=2}} / 2 * 2;\noutput: {{n}}\n```'),
    ('vary with another sum', False, '```widget cell id=aa\ncode: std::cout << {{n:int 1..9=2}} * 3;\noutput: {{n+4}}\n```'),
    ('scene', True, CPP + 'body id=aa\nint a = 7;\na += 1;\n```\n```widget scene id=bb follows=aa\ntitle: A\n'
     'step: One.\n  box a int 7 new\nstep: Two.\n  box a int 8 write\n```'),
    ('scene with an old value', False, CPP + 'body id=aa\nint a = 7;\na += 1;\n```\n```widget scene id=bb follows=aa\ntitle: A\n'
     'step: One.\n  box a int 7 new\nstep: Two.\n  box a int 7 write\n```'),
    ('glossary value', True, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nexample: int a = 7 / 2;   // 3'),
    ('glossary value that is wrong', False, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nexample: int a = 7 / 2;   // 4'),
    ('glossary item', True, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nkind: item\nexample:\n'
     '  int twice(int n) { return n + n; }\n  const int four = twice(2);   // 4'),
    ('glossary item without a result', True, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nkind: item\nexample: int twice(int n) { return n + n; }'),
    ('glossary item in a body', False, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nexample:\n  int twice(int n) { return n + n; }'),
]


def load_build():
    spec = importlib.util.spec_from_file_location('ghost_build', ROOT / 'build.py')
    mod = importlib.util.module_from_spec(spec)
    sys.modules['ghost_build'] = mod
    spec.loader.exec_module(mod)
    return mod


FILES = {'till.csv': '\ufeffday;loaves\r\nmonday;7 \r\n'}      # what the examples of the course may open


def selftest_dump(build, text, track='cpp'):
    """One example through the real parser."""
    errors, notices = [], []
    lint = build.BookLint('selftest', False, errors, notices)
    world, text = re.fullmatch(r'(?s)(?:world:\n(.*?)\n\n)?(.*)', text).groups()       # books/sql/world.sql, before a SQL example
    links = build.Links({track: {'beg.a': ('1.1', 'A'), 'beg.b': ('1.2', 'B')}}, track, {'aa': 'aa'})
    p = build.BookParser(track, lint, links, set())
    p.files = FILES if track in build.COURSES else {}
    entries = []
    if text.startswith('id:'):
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / 'beg.md').write_text(text + '\n', encoding='utf-8')
            entries, _ = build.read_glossary(track, Path(d), {'beg.a': 0}, {}, lint, has_book=True)
    else:
        p.read('01-beg.md', '## A {#beg.a}\n' + text, 'beg')
    if errors:
        raise SystemExit(f'book_gate self-test: the parser refuses an example: {"; ".join(errors)}\n{text}')
    return {'track': track, 'blocks': p.blocks, 'widgets': p.widgets, 'items': p.items, 'glossary': entries, 'page': {'world': world or ''},
            'files': p.files}


def selftest(backend, cache, jobs, record):
    build, problems, rows = load_build(), [], []
    for what, good, text in SELFTEST:
        dump = selftest_dump(build, text)
        rows.append((what, good, screens(dump), cases(dump)))
    todo = [c for *_, cs in rows for c in cs]
    judged, results = judge_all(todo, backend, cache, jobs)
    if record:
        write_recorded('cpp', [(c.flags, c.source, r) for c, r in zip(todo, results)])
    found = {id(c): p for c, p in judged}
    for what, good, seen, cs in rows:
        bad = seen + [found[id(c)] for c in cs if found[id(c)]]
        if any(c.unchecked for c in cs):
            print(f'self-test: {what}: ThreadSanitizer runs in CI only')
        elif not cs:
            problems.append(f'self-test: {what}: no program at all')
        elif good and bad:
            problems.append(f'self-test: {what}: should pass, but {bad[0]}')
        elif not good and not bad:
            problems.append(f'self-test: {what}: should fail, but passes')
        elif any('no recorded result' in b for b in bad):
            problems.append(f'self-test: {what}: {bad[0]}')
    print(f'self-test: {len(rows)} examples, {sum(not g for _, g, *_ in rows)} of them bad, {len(todo)} programs, '
          f'{len(problems)} problems')
    return problems


# ------------------------------------------------------------------ the course: its clean tables come out of its raw files

def in_one_folder(files, *codes):
    """Runs programs one after the other in a folder with the files of the course: (what the last one prints, the last line of its error)."""
    with tempfile.TemporaryDirectory() as d:
        for name, text in files.items():
            (Path(d) / name).write_bytes(text.encode('utf-8'))
        for code in codes:
            r = subprocess.run([sys.executable, '-X', 'utf8', '-s', '-c', code], cwd=d, capture_output=True, text=True, encoding='utf-8',
                               timeout=RUN_SECONDS, stdin=subprocess.DEVNULL)
    return r.stdout.strip('\n'), (r.stderr.strip().split('\n') or [''])[-1]


MARCH = ("13 lines: 10 clean, 2 put aside, 1 copy\n(11, 'H109', 'no such day', 'H109;0007;31/02/2026;30/03/2026;1;20.00')\n"
         "(12, 'H110', 'no such band', 'H110;0999;24/03/2026;27/03/2026;1;20.00')\nfee not known: H108\n12 trips\nno ref: scan 509")
COUNT = "import sqlite3\ndb = sqlite3.connect('may.db')\nfor t in ('hires', 'put_aside', 'trips'): print(*db.execute(f'SELECT COUNT(*) FROM {t}').fetchone())"


def world_rules(dump, bench):
    """[(name, a function that gives the problem or None)]. The chapters start from clean tables, which stand in world.sql as they are.
    These rules make them again from the raw files with the queries that the course teaches, so that no chapter shows another one's result wrong.
    The programs of the final project must also be right for March, which has other faults, and must keep the May that was saved."""
    bench.meet(dump)
    code = {b['id']: b['code'] for b in dump['blocks']}
    cells = {w['id']: w for w in dump['widgets'] if w['kind'] == 'cell'}
    judge, whole = cells['may-judge']['key'], '\n'.join(cells['may-in-one-go']['d']['code'])
    out = []

    def rows(query):
        r = bench.go([], query, 'look')
        return r['error'] or (r['sets'][-1][1] if r['sets'] else [])

    def same(name, made, order='1', table=None):
        def rule():
            got, want = rows(made), rows(table or f'SELECT * FROM {name} ORDER BY {order}')
            if got and got == want:
                return None
            if not isinstance(got, list) or not isinstance(want, list) or not got:
                return f'stops, or gives nothing: {got!r}, {want!r}'
            return f'the raw files give {[r for r in got if r not in want]}, the table of world.sql holds {[r for r in want if r not in got]}'
        out.append((name, rule))

    iso = lambda c: f"CASE WHEN {c} <> '' THEN substr({c},7)||'-'||substr({c},4,2)||'-'||substr({c},1,2) END"
    four = lambda c: f"CASE WHEN {c} GLOB '[0-9][0-9]' THEN '00'||{c} ELSE {c} END"
    cents = "CASE WHEN replace(fee,',','') GLOB '*[0-9].[0-9][0-9]' THEN CAST(replace(replace(fee,',',''),'.','') AS INTEGER) END"
    ref = "nullif(substr(upper(trim(ref)),1,1)||replace(substr(upper(trim(ref)),2),'O','0'),'')"
    for month, staged, pieces, hours in (('', 'desk_staged', 'CAST(pieces AS INTEGER)', '+1 hour'), ('_may', 'may_staged', 'pieces', '+2 hours')):
        same(staged, f"SELECT line, {ref}, {four('band')}, {iso('out')}, {iso('back')}, {pieces}, {cents} FROM raw_desk{month} ORDER BY line", 'line')
        same('desk' + month, f"""SELECT DISTINCT ref, band, out, back, CAST(pieces AS INTEGER), cents FROM {staged} WHERE date(out) IS out
             AND pieces NOT GLOB '*[^0-9]*' AND band IN (SELECT id FROM cards) AND (back >= out) IS NOT FALSE ORDER BY 1""")
        same('store' + month, f"SELECT CAST(scan AS INTEGER), {ref}, date(left_at,'{hours}'), CAST(pieces AS INTEGER) FROM raw_store{month} ORDER BY 1")
        same('aside' + month, f"SELECT DISTINCT ref, cents FROM {staged} WHERE ref NOT IN (SELECT ref FROM desk{month}) ORDER BY 1",
             table=f'SELECT ref, cents FROM aside{month} ORDER BY 1')
    same('cards', f"""SELECT id, trim(name), CASE WHEN phone NOT IN ('','n/a','-') THEN phone END FROM (SELECT line, name, phone, {four('id')} AS id,
         ROW_NUMBER() OVER (PARTITION BY {four('id')} ORDER BY changed DESC, line DESC) AS n FROM raw_cards) WHERE n = 1 ORDER BY 1""")
    same('explained', code.get('one-reason-each', ''))

    def movers():
        got = [tuple(r) for r in csv.reader(dump['files']['movers.csv'].split('\n')) if r][1:]
        want = [tuple(bench.shown(v).replace('NULL', '') for v in r) for r in rows('SELECT job, no, day, piano FROM movers')]
        return None if got and got == want else f'the file has {got}, the table of world.sql holds {want}'

    def march():
        got = rows(judge.replace('raw_desk_may', 'raw_desk'))
        return None if got == [('H105', 'exact copy')] else f'for March it says {got}'

    def march_whole():
        got = in_one_folder(dump['files'], whole.replace('desk_may', 'desk').replace('store_may', 'store').replace('HOURS = 2', 'HOURS = 1'))
        return None if got == (MARCH, '') else f'for March it prints {got}'

    def keeps(old, new, stops):
        """The program keeps May in a file. Run again, it gives the same; a run that stops leaves the May that was saved."""
        first = whole.replace("':memory:')", "'may.db')")
        again = first.replace(old, new)
        if first == whole or old and again == first:
            return f'the program has no {old or ":memory:"!r} to change'
        said, held = in_one_folder(dump['files'], first, again)[1], in_one_folder(dump['files'], first, again, COUNT)[0]
        right = said.startswith(stops) if stops else not said
        return None if right and held == '9\n2\n12' else f'it says {said!r}, and then may.db holds {held.split()}, not 9, 2 and 12'
    out += [('movers', movers), ('may-judge for March', march), ('may-in-one-go for March', march_whole)]
    for what, *change in (('runs twice', '', '', ''), ('stops at a header', "'fee'])", "'price'])", 'ValueError: desk_may.csv'),
                          ('stops at a moment', '%dT%H', '%d %H', 'ValueError: time data'),
                          ('stops at the count', '= clean + aside', '= aside', 'ValueError: a booking is lost')):
        out.append(('may-in-one-go ' + what, lambda change=change: keeps(*change)))
    return out


# (the rule, where one thing is changed, the old text, the new one): the rule must see it. One line at least for each rule.
WORLD_BROKEN = [
    ('desk_staged', 'world', "(8,'H106','0044','2026-03-12'", "(8,'H106','0044','2026-03-13'"),
    ('desk_staged', 'world', "'8','1,240.00'", "'8','1,250.00'"),
    ('desk', 'world', "('H106','0044','2026-03-12','2026-03-15',1,2500)", "('H106','0044','2026-03-12','2026-03-15',2,2500)"),
    ('desk', 'world', "('H107','0103','2026-03-17',NULL,2,4800)", "('H107','0103','2026-03-17','NULL',2,4800)"),
    ('store', 'world', "(508,'H107','2026-03-19',2)", "(508,'H107','2026-03-18',2)"),
    ('aside', 'world', "('H109','no such day',2000)", "('H109','no such day',2100)"),
    ('may_staged', 'world', "(10,'H308','0031','2026-05-20','2026-05-22','two',3000)", "(10,'H308','0031','2026-05-20','2026-05-22','2',3000)"),
    ('desk_may', 'world', "('H309','0058','2026-05-22','2026-05-25',1,2000)", "('H309','0012','2026-05-22','2026-05-25',1,2000)"),
    ('store_may', 'world', "(608,NULL,'2026-05-18',5)", "(608,'H307','2026-05-18',5)"),
    ('aside_may', 'world', ",('H308','no real pieces',3000)", ''),
    ('cards', 'world', "('0012','Damp Squib Quartet','555-0120')", "('0012','Damp Squib Quartet','555-0102')"),
    ('explained', 'world', "('H106',1,1,2500,'pieces differ')", "('H106',1,1,2500,'match')"),
    ('explained', 'one-reason-each', "'2026-03-30'", "'2026-04-30'"),
    ('movers', 'movers.csv', 'J5,11', 'J5,12'),
    ('may-judge for March', 'world', "(7,'H105','0058','10/03/2026','13/03/2026','5'", "(7,'H105','0058','10/03/2026','13/03/2026','6'"),
    ('may-in-one-go for March', 'desk.csv', '31/02/2026', '28/02/2026'),
    ('may-in-one-go for March', 'may-in-one-go', 'if r in seen:', 'if False:'),
    ('may-in-one-go runs twice', 'may-in-one-go', "DROP TABLE '", "SELECT 1 --'"),
    ('may-in-one-go stops at a header', 'may-in-one-go', 'if header != wanted:', 'if False:'),
    ('may-in-one-go stops at a moment', 'may-in-one-go', "db.execute('BEGIN')", 'pass'),
    ('may-in-one-go stops at the count', 'may-in-one-go', "db.execute('BEGIN')", 'pass'),
]


def broken_world(dump, where, old, new):
    """A copy of the course with one change, in world.sql, in a file or in a piece of code."""
    bad = copy.deepcopy(dump)
    w = next((w for w in bad['widgets'] if w['id'] == where), None)
    b = next((b for b in bad['blocks'] if b['id'] == where), None)
    place, key = (bad['page'], 'world') if where == 'world' else (bad['files'], where) if where in bad['files'] else (b, 'code') if b else (w, 'key')
    if w and not w['key']:                      # a program without a task has its code in the page only, line by line
        place, key = w['d'], 'code'
    text = '\n'.join(place[key]) if key == 'code' and w else place[key]
    if old not in text:
        return None
    text = text.replace(old, new)
    place[key] = text.split('\n') if key == 'code' and w else text
    return bad


def world_of(book):
    """(the rules on the data of a course, the broken copies for them, what the rules do), or None for a book without."""
    if book == 'data':
        return world_rules, WORLD_BROKEN, 'make its clean tables again from the raw files'
    if book == 'evals':
        import evals_world
        return evals_world.rules, evals_world.BROKEN, 'work out from its files what it says about them'
    if book == 'rag':
        import rag_world
        return rag_world.rules, rag_world.BROKEN, 'run its searches again and work out from its files what it says about them'


def world_proof(dump, bench, show, world):
    """The rules on the course as it is, and each of them on a copy with one mistake, where it must be red."""
    rules, broken, work = world
    own = rules(dump, copy.copy(bench))
    problems = [f'the world of the course: {name}: {p}' for (name, _), p in zip(own, run_rules(own, bench.jobs)) if p]
    unseen = {name for name, _ in own} - {name for name, *_ in broken}
    problems += [f'the world of the course: {name}: no broken copy shows that this rule can be red' for name in sorted(unseen)]

    def red(row):
        name, where, old, new = row
        bad = broken_world(dump, where, old, new)
        if bad is None:
            return row, None
        return row, dict(rules(bad, copy.copy(bench)))[name]() or ''
    with ThreadPoolExecutor(max_workers=bench.jobs) as pool:
        for (name, where, old, new), said in pool.map(red, broken):
            if said is None:
                problems.append(f'the world of the course: {name}: its broken copy changes {old!r}, which {where} has not got')
            elif not said:
                problems.append(f'the world of the course: {name}: does not see {new!r} in place of {old!r} in {where}')
            elif said.startswith('stops: '):
                problems.append(f'the world of the course: {name}: {said}, with {new!r} in place of {old!r} in {where}: a rule must see the mistake, not fall over it')
            elif show:
                print(f'  {name}, {old!r} to {new!r}: {said[:300]}')
    print(f'the world of the course: {len(own)} rules {work}; each is red on a broken copy, {len(broken)} of them')
    return problems


# ------------------------------------------------------------------ driver

def read_dump(track, content):
    args = [sys.executable, str(ROOT / 'build.py'), '--dump-book', track] + (['--content', str(content)] if content else [])
    r = subprocess.run(args, cwd=ROOT, capture_output=True)
    errors = [x for x in r.stderr.decode('utf-8', 'replace').split('\n') if x.strip()]
    if r.returncode == 2 or not r.stdout.strip():
        return None, errors or ['--dump-book printed nothing']
    return json.loads(r.stdout), errors


def run_rules(todo, jobs):
    with ThreadPoolExecutor(max_workers=jobs) as pool:
        return list(pool.map(lambda x: x[1](), todo))


def parts_of(build, book, dump):
    """{language: its part of the book}: one for a track, and one for each language of a course."""
    from book_bench import by_lang
    return {lang: by_lang(dump, lang) for lang in build.COURSES[book]['langs']} if book in build.COURSES else {book: dump}


def other_selftest(book, benches, record, show):
    import book_bench
    from book_bench_selftest import EXAMPLES
    build = load_build()
    problems, rows, plan, programs = [], EXAMPLES.get(book, []) if book in build.COURSES else EXAMPLES[book], [], 0
    for what, good, text in rows:
        dump = selftest_dump(build, text, book)
        # The examples run side by side, and a bench knows one book at a time: so each example gets a bench of its own.
        plan.append((what, good, screens(dump), [rule for lang, part in parts_of(build, book, dump).items()
                                                 for rule in book_bench.rules(copy.copy(benches[lang]), part)]))
    said = iter(run_rules([rule for *_, own in plan for rule in own], min(bench.jobs for bench in benches.values())))
    for what, good, bad, todo in plan:
        bad += [p for p in [next(said) for _ in todo] if p]
        programs += len(todo)
        if not todo:
            problems.append(f'self-test: {what}: no program at all')
        elif good and bad:
            problems.append(f'self-test: {what}: should pass, but {bad[0]}')
        elif not good and not bad:
            problems.append(f'self-test: {what}: should fail, but passes')
        elif bad and show:
            print(f'  {what}: {bad[0]}')
    if record:
        write_recorded(book, [(f, s, r) for s, f, r in benches[book].asked])
    print(f'self-test: {len(rows)} examples, {sum(not good for _, good, _ in rows)} of them bad, {programs} rules, {len(problems)} problems')
    return problems


def typed_without_cell(dump, typed):
    """Answers of readers (book_replies.<book>.json) whose cell the book has not got would never run. In a draft they wait for their chapter."""
    cells = {f"{w['section']}/{w['id']}" for w in dump['widgets'] if w['kind'] == 'cell'}
    lost = sorted(set(typed) - cells)
    if lost and not dump['final']:
        print(f'{len(lost)} of {len(typed)} cells with answers of readers are not written yet')
        return []
    return [f'{name}: the answers of readers are for a cell that the book has not got' for name in lost]


def other_book(args):
    """The six books beside C++ (BOOK-CPP.md 9) and the courses (docs/data/ENGINEERING.md 8)."""
    import book_bench
    build = load_build()
    benches = {t: book_bench.bench_for(t, args, Recorded(t) if args.dry_run else None) for t in build.langs_of(args.book)}
    print('it runs with: ' + ', '.join(bench.name for bench in benches.values()))
    problems, skip = [], args.dry_run and any(bench.compiled for bench in benches.values())
    for book in dict.fromkeys([*benches, args.book]):       # for a course the examples of its languages, then its own
        problems += other_selftest(book, benches, args.record and args.godbolt, args.reasons)
    for content in [args.content] if args.content else [None, FIXTURE]:
        where = (content.relative_to(ROOT) if content and content.is_relative_to(ROOT) else content or Path('src/content')).as_posix()
        if not content and not (ROOT / 'src' / 'content' / 'books' / args.book / 'book.json').is_file():
            print(f'{where}: the {args.book} book is not planned yet')
            continue
        if content == FIXTURE and args.book in build.COURSES and not (FIXTURE / 'books' / args.book).is_dir():
            print(f'{where}: no sample of the course {args.book}; that of another course shows the same rules')
            continue
        dump, errors = read_dump(args.book, content)
        problems += [f'{where}: {e}' for e in errors]
        if dump is None:
            continue
        todo, by_hand = [], 0
        for lang, part in parts_of(build, args.book, dump).items():
            bench = benches[lang]
            problems += [f'{where}: {x}' for x in offline(part)]
            own = book_bench.rules(bench, part)
            got = [] if skip else run_rules(own, bench.jobs)
            problems += [f'{where}: {name}: {p}' for (name, _), p in zip(own, got) if p]
            blocks = {(b['section'], b['id']): b for b in part['blocks']}
            by_hand += sum(1 for w in part['widgets'] if w['kind'] == 'scene' and (
                lang == 'sql' and bench.scene(w, blocks.get((w['section'], w['follows'])), [])[1] or lang != 'sql' and not w['follows']))
            todo += own
            if part is not dump:
                print(f"{where}: {lang}: {len(part['blocks'])} blocks, {len(part['widgets'])} widgets, {len(part['items'])} questions, {len(own)} rules")
        print(f"{where}: {len(dump['words'])} sections, {len(dump['blocks'])} blocks, {len(dump['widgets'])} widgets, {len(dump['items'])} questions, "
              f"{len(dump['glossary'])} glossary entries; {len(todo)} rules {'not checked (--dry-run)' if skip else 'checked'}; {by_hand} scenes to check by hand")
        problems += [] if content else typed_without_cell(dump, book_bench.typed_by_readers(args.book))
        if not content and (world := world_of(args.book)):
            problems += world_proof(dump, benches['sql'], args.reasons, world)
        if content and not todo:
            problems.append(f'{where}: nothing to check')
    for p in problems:
        print('PROBLEM ' + p.replace('\n', '\n    '))      # a step comes with its program and its report
    print(f'book_gate: {"FAIL" if problems else "OK"}, {len(problems)} problems')
    return 1 if problems else 0


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--book', default='cpp', choices=load_build().BOOKS)
    ap.add_argument('--content', type=Path, help='gate only this folder (books/ and glossary/ inside)')
    ap.add_argument('--dry-run', action='store_true', help='no compiler and no network')
    ap.add_argument('--godbolt', action='store_true', help='use Compiler Explorer instead of the local g++')
    ap.add_argument('--cache', help='folder for compiler results')
    ap.add_argument('--record', action='store_true', help='with --godbolt: save the results of the self-test for --dry-run')
    ap.add_argument('--reasons', action='store_true', help='print why the gate refuses each bad example (not for cpp)')
    ap.add_argument('--jobs', type=int, help='how many programs at once (4, and one for each processor where no compiler runs)')
    args = ap.parse_args()
    args.jobs = args.jobs or (max(4, os.cpu_count() or 4) if {*load_build().langs_of(args.book)} <= {'python', 'sql', 'javascript'} else 4)
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    if args.book != 'cpp':
        return other_book(args)
    problems = []
    if args.dry_run:
        backend = Recorded()
    else:
        backend = GodboltRunner('cpp') if args.godbolt else LocalRunner('cpp')
        print('compiler: ' + backend.version().split('\n')[0])
    jobs, cache = 1 if args.godbolt else args.jobs, gate.Cache(None if args.dry_run else args.cache)
    if not args.content:
        problems += samples_match()
    problems += selftest(backend, cache, jobs, args.record and args.godbolt)
    for content in [args.content] if args.content else [None, FIXTURE]:
        where = (content.relative_to(ROOT) if content and content.is_relative_to(ROOT) else content or Path('src/content')).as_posix()
        dump, errors = read_dump(args.book, content)
        problems += [f'{where}: {e}' for e in errors]
        if dump is None:
            continue
        problems += [f'{where}: {x}' for x in offline(dump)]
        todo = cases(dump)
        judged, results = ([], []) if args.dry_run else judge_all(todo, backend, cache, jobs)
        ran = sum(RUN in c.flags and bool(r and r['ok']) for (c, _), r in zip(judged, results))
        refused = sum(p is None and bool(r) and not r['ok'] and not c.unchecked for (c, p), r in zip(judged, results))
        problems += [f'{where}: {c.name}: {p}' for c, p in judged if p]
        by_hand = sum(w['kind'] == 'scene' and not w['follows'] for w in dump['widgets'])
        fragments = sum(w['kind'] == 'anatomy' and bool(w['because']) for w in dump['widgets'])
        print(f"{where}: {len(dump['words'])} sections, {len(dump['blocks'])} blocks, {len(dump['widgets'])} widgets, "
              f"{len(dump['items'])} questions, {len(dump['glossary'])} glossary entries; {len(todo)} programs "
              f"{'not run (--dry-run)' if args.dry_run else f'compiled, {ran} of them run, {refused} refused as they must be'}; {by_hand} scenes and {fragments} fragments to check by hand"
              + (f"; {left} programs left to CI" if (left := sum(c.unchecked for c, _ in judged)) else ''))
        if content and not todo:
            problems.append(f'{where}: nothing to check')
    for p in problems:
        print('PROBLEM ' + p)
    print(f'book_gate: {"FAIL" if problems else "OK"}, {len(problems)} problems, {backend.calls} compiler calls, '
          f'{cache.hits} from the cache')
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
