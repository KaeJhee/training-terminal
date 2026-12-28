#!/usr/bin/env python3
"""tests/beginner_gate.py - the code of the Absolute Beginner tiers is real (docs/v5/ENGINEERING.md 11.3, E94).

Reads items.json and exam.json of each track under src/content/beginner and runs every item that
has `run` as `pre + code + post`, with a real compiler or interpreter:

  type_along    the lines, together, print `run.stdout`
  fill_gap      every accepted way to fill the gaps prints `run.stdout`
  predict       the code prints `run.stdout`; a typed answer and each entry of `accept` say the same,
                and no wrong option is what the screen shows
  spot_mistake  with `fix` the code prints `run.stdout`; as shown it stops, and the first message is
                about the marked line or the one below, or it runs and prints something else
  choose        with `code`: that code prints `run.stdout`. Without: the right option does, and every
                other option stops or prints something else. With `"run": {"stops": true}` it is the
                other way round: the right option stops, and every other one runs
  write         C++, CUDA and HIP through tests/cpp_compile_gate.py --bank; Python and Rust run their own key;
                JavaScript runs the key in tests/js_solutions.json and reads the assertion after it

  python tests/beginner_gate.py [--track cpp,python,sql,javascript]     g++, CPython, the page's SQLite and node (CI)
  python tests/beginner_gate.py --track cpp --godbolt [--cache DIR]    Compiler Explorer, gcc 13.3
  python tests/beginner_gate.py --track rust [--godbolt [--cache DIR]]    rustc (CI), or Compiler Explorer, rustc 1.99
  python tests/beginner_gate.py --track cuda [--godbolt ...]    nvcc 12.9, then g++ (class Cuda)
  python tests/beginner_gate.py --track hip [--godbolt ...]    amdclang++ (ROCm 10.0) for gfx942, then g++ (class Hip)
  python tests/beginner_gate.py --track cpp --rejects     runs the red team's wrong answers too (below)
  python tests/beginner_gate.py --dry-run                 lists the programs, runs none

SQL runs in the page's SQLite on the page's own tables, and on each small table that is drawn in `pre` or
`code`: its name, a line with the columns, a ruler (`-----+----`), then the rows. Each answer is
printed row by row, the values with ` | ` between them. The line `.count` in `pre` prints the number
of rows instead, `.columns` the number of columns.

A final newline that Python's print, Rust's println! or console.log adds need not be in `run.stdout`; in C++ it counts,
unless a gap of the item accepts its text with a new line at the end as well. A track in
`ready` without a runner here is an error: the chunk that writes the track adds one to RUNNERS.
It also runs what the red team typed (tests/redteam_guided.json, E93): an answer the case calls right
must do the same as the item's own. With `--rejects`, a wrong one that does the same must carry
`"works": true`, which says that the task rules it out, and one with that mark must do the same.
First comes a self-test: items with one mistake each that the gate has to refuse. Exit 0 when
all is well, 1 otherwise.
"""
from __future__ import annotations

import argparse
import copy
import importlib.util
import json
import re
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import book_gate as book
import cpp_compile_gate as gate
import page_sqlite as sqlite3

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / 'src' / 'content' / 'beginner'


def load_build():
    spec = importlib.util.spec_from_file_location('build', ROOT / 'build.py')
    mod = importlib.util.module_from_spec(spec)
    sys.modules['build'] = mod
    spec.loader.exec_module(mod)
    return mod


BUILD = load_build()


# ------------------------------------------------------------------ runners
# run(pre, code, post, strict) -> {ok, stdout, error, line}: `line` is the line of `code` (from 1)
# that the first message is about, or None. `strict`: warnings count as errors.

class Cpp:
    track = 'cpp'
    adds_newline = False
    END = '<end>'       # printed last: Compiler Explorer gives lines, so a final newline would be lost

    def __init__(self, args):
        self.backend = book.GodboltRunner('cpp') if args.godbolt else book.LocalRunner('cpp')
        self.cache, self.jobs = gate.Cache(args.cache), 1 if args.godbolt else args.jobs
        self.name = self.backend.version().split('\n')[0]
        self.extra = (['--godbolt'] if args.godbolt else []) + (['--cache', args.cache] if args.cache else [])

    def run(self, pre, code, post, strict):
        source = '\n'.join(['#include <iostream>', '#include <string>', 'int main() {', *pre, '#line 1 "book"', *code,
                            '#line 1 "after"', *post, f'std::cout << "{self.END}";', '}', ''])
        res = gate.run_compile(self.backend, self.cache, source, (book.STRICT if strict else book.FLAGS) + [book.RUN])
        if res['timed_out']:
            raise SystemExit('beginner_gate: the compiler ran out of time')
        if not res['ok']:
            return {'ok': False, 'stdout': '', 'line': book.error_line(res),
                    'error': next(iter(book.diagnostics(res, 'error')), res['stderr'].strip()[:300])}
        return {'ok': res['code'] == 0, 'stdout': res['stdout'].removesuffix(self.END), 'line': None, 'error': res['run_stderr'].strip()[:300]}

    def write(self, q):
        with tempfile.TemporaryDirectory() as d:
            bank = Path(d) / 'bank.json'
            bank.write_text(json.dumps({self.track: [q]}), encoding='utf-8')
            r = subprocess.run([sys.executable, str(ROOT / 'tests' / 'cpp_compile_gate.py'), '--track', self.track, '--bank', str(bank), *self.extra],
                               capture_output=True, text=True, encoding='utf-8', errors='replace')
        return None if r.returncode == 0 else 'cpp_compile_gate.py: ' + (r.stdout + r.stderr).strip()[-600:]


class Python:
    adds_newline = True

    def __init__(self, args):
        self.jobs, self.name = args.jobs, 'Python ' + sys.version.split()[0]

    def run(self, pre, code, post, strict):
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / 'item.py').write_text('\n'.join([*pre, *code, *post, '']), encoding='utf-8')
            try:
                r = subprocess.run([sys.executable, '-X', 'utf8', '-I', 'item.py'], cwd=d, capture_output=True, text=True, encoding='utf-8',
                                   timeout=10, stdin=subprocess.DEVNULL)
            except subprocess.TimeoutExpired:
                return {'ok': False, 'stdout': '', 'line': None, 'error': 'no end after 10 s'}
        at = re.findall(r'item\.py", line (\d+)', r.stderr)
        return {'ok': r.returncode == 0, 'stdout': r.stdout, 'line': int(at[-1]) - len(pre) if at else None,
                'error': (r.stderr.strip().split('\n') or [''])[-1]}

    def write(self, q):
        r = self.run([q.get('setup') or ''], q['fallback_expected'].split('\n'), [], True)
        return None if r['ok'] else 'the key stops: ' + r['error']


class Sql:
    adds_newline = True
    RULER = re.compile(r'-+(?:\+-+)+')

    def __init__(self, args):
        self.jobs, self.name = args.jobs, 'SQLite ' + sqlite3.sqlite_version
        text = (ROOT / 'src' / 'index.template.html').read_text(encoding='utf-8')
        self.site = '\n'.join(re.search(rf'\bconst {n} = `([^`]*)`', text).group(1) for n in ('SCHEMA_SQL', 'SEED_SQL'))

    @classmethod
    def drawings(cls, lines):
        """({table: (columns, rows)}, the other lines as (index, text)). A column of whole numbers is one of numbers."""
        tables, taken = {}, set()
        cells = lambda line: [x.strip() for x in line.split('|')]
        for k, line in enumerate(lines):
            if not cls.RULER.fullmatch(line.strip()):
                continue
            columns, end = cells(lines[k - 1]), k + 1
            while end < len(lines) and '|' in lines[end]:
                end += 1
            rows = [cells(x) for x in lines[k + 1:end]]
            if k < 2 or not rows or any(len(r) != len(columns) for r in rows) or line.count('+') != len(columns) - 1:
                raise SystemExit(f'beginner_gate: cannot read the drawn table at {lines[max(k - 2, 0)]!r}')
            number = [all(re.fullmatch(r'\d+', r[c]) for r in rows) for c in range(len(columns))]
            tables[re.match(r'\w+', lines[k - 2]).group(0)] = (
                [f'{n} {"INTEGER" if number[c] else "TEXT"}' for c, n in enumerate(columns)],
                [[int(x) if number[c] else x for c, x in enumerate(r)] for r in rows])
            taken |= set(range(k - 2, end))
        return tables, [(k, x) for k, x in enumerate(lines) if k not in taken]

    @staticmethod
    def statements(lines):
        """[[(index, text), ...]]: cut at each `;` outside quote marks."""
        out, now, quote = [], [], ''
        for k, line in lines:
            part = ''
            for c in line:
                part += c
                if quote or c in '\'"':
                    quote = '' if c == quote else quote or c
                elif c == ';':
                    out.append([*now, (k, part)])
                    now, part = [], ''
            now.append((k, part))
        return [s for s in [*out, now] if ''.join(t for _, t in s).strip(' ;')]

    def run(self, pre, code, post, strict):
        lines, shown = [*pre, *code, *post], []
        how = [x for x in lines if x in ('.count', '.columns')]
        tables, rest = self.drawings(['' if x in how else x for x in lines])
        db = sqlite3.connect(':memory:')
        try:
            db.executescript(self.site)
            for name, (columns, rows) in tables.items():
                db.execute(f'CREATE TABLE {name} ({", ".join(columns)})')
                db.executemany(f'INSERT INTO {name} VALUES ({", ".join("?" * len(columns))})', rows)
            for part in self.statements(rest):
                try:
                    got = db.execute('\n'.join(t for _, t in part))
                    rows = got.fetchall()
                except sqlite3.Error as e:
                    # SQLite names a word, not a line: `near "x"`, `no such column: x`, `unrecognized token: "x"`.
                    word = re.search(r'near "([^"\n]+)|: "?([^"\n]+)', str(e))
                    word, own = word and (word.group(1) or word.group(2)), [(k, t) for k, t in part if t.strip()]
                    at = next((k for k, t in own if word and word in t), own[-1][0])
                    return {'ok': False, 'stdout': '\n'.join(shown), 'line': at - len(pre) + 1, 'error': str(e)}
                shown += ([str(len(rows))] if '.count' in how else [str(len(got.description))] if '.columns' in how
                          else [' | '.join('NULL' if v is None else str(v) for v in r) for r in rows])
        finally:
            db.close()
        return {'ok': True, 'stdout': '\n'.join(shown), 'line': None, 'error': ''}

    def write(self, q):
        r = self.run([], q['expected_query'].split('\n'), [], True)
        return None if r['ok'] and r['stdout'] else 'the key stops or finds nothing: ' + r['error']


class JavaScript:
    """Node, as a plain script (`.cjs`): sloppy mode, like JsEngine in the page."""
    adds_newline = True

    def __init__(self, args):
        self.jobs = args.jobs
        self.name = 'node ' + subprocess.run(['node', '--version'], capture_output=True, text=True, check=True).stdout.strip()

    def run(self, pre, code, post, strict):
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / 'item.cjs').write_text('\n'.join([*pre, *code, *post, '']), encoding='utf-8')
            try:
                r = subprocess.run(['node', 'item.cjs'], cwd=d, capture_output=True, text=True, encoding='utf-8',
                                   timeout=20, stdin=subprocess.DEVNULL)
            except subprocess.TimeoutExpired:
                return {'ok': False, 'stdout': '', 'line': None, 'error': 'no end after 20 s'}
        # Node prints `<path>/item.cjs:<line>` first, for a line it cannot read and for one that stops.
        at = re.search(r'item\.cjs:(\d+)', r.stderr)
        said = re.search(r'^\w*Error\b.*$', r.stderr, re.M)
        return {'ok': r.returncode == 0, 'stdout': r.stdout, 'line': int(at.group(1)) - len(pre) if at else None,
                'error': said.group(0) if said else r.stderr.strip()[:300]}

    def write(self, q):
        key = json.loads((ROOT / 'tests' / 'js_solutions.json').read_text(encoding='utf-8')).get(q['id'])
        if not key:
            return 'no key in tests/js_solutions.json'
        a = q['assertion']
        if a['type'] not in ('binding', 'expression'):
            return f'this gate cannot read a {a["type"]!r} assertion'
        read, want = (a['name'], a['value']) if a['type'] == 'binding' else (a['expression'], a['expected'])
        r = self.run([q.get('setup') or ''], key.split('\n'), [f'console.log(JSON.stringify({read}))'], True)
        if not r['ok']:
            return 'the key stops: ' + r['error']
        got = json.loads((r['stdout'].strip().split('\n') or [''])[-1] or 'null')
        return None if got == want else f'the key gives {got!r}, the question wants {want!r}'


RUNNERS = {'cpp': Cpp, 'python': Python, 'sql': Sql, 'javascript': JavaScript}


# Rust: rustc, edition 2024, or Compiler Explorer with --godbolt. Warnings never count: a tier line such
# as `let door_count = 2;` leaves a box unused, and item 8 replaces a value that nobody read.

class LocalRust:
    cid = 'local-rustc'

    def version(self):
        try:
            return subprocess.run(['rustc', '--version'], capture_output=True, text=True, check=True).stdout.strip()
        except FileNotFoundError:
            raise SystemExit('beginner_gate: rustc not found (use --godbolt locally)') from None

    def compile(self, source, flags):
        with tempfile.TemporaryDirectory() as d:
            src, exe = Path(d) / 'item.rs', Path(d) / 'item.exe'
            src.write_text(source, encoding='utf-8')
            c = subprocess.run(['rustc', *(f for f in flags if f != book.RUN), '-o', str(exe), str(src)], capture_output=True, encoding='utf-8')
            out = {'ok': c.returncode == 0, 'stderr': c.stderr, 'timed_out': False}
            if out['ok']:
                try:
                    r = subprocess.run([str(exe)], capture_output=True, encoding='utf-8', timeout=20, stdin=subprocess.DEVNULL)
                    out.update(code=r.returncode, stdout=r.stdout, run_stderr=r.stderr)
                except subprocess.TimeoutExpired:
                    out.update(code=-1, stdout='', run_stderr='no end after 20 s')
        return out


class GodboltRust(book.GodboltRunner):
    def __init__(self):
        super().__init__('cpp')
        self.track, self.lang, self.cid, self.cache_cid = 'rust', 'rust', 'r1990', 'r1990'


class Rust:
    adds_newline = True
    END = Cpp.END

    def __init__(self, args):
        self.backend = GodboltRust() if args.godbolt else LocalRust()
        self.cache, self.jobs = gate.Cache(args.cache), 1 if args.godbolt else args.jobs
        self.name = self.backend.version().split('\n')[0]

    def run(self, pre, code, post, strict):
        front = ['#![allow(warnings)]', 'fn main() {', *pre]
        source = '\n'.join([*front, *code, *post, f'print!("{self.END}");', '}', ''])
        res = gate.run_compile(self.backend, self.cache, source, ['--edition', '2024', book.RUN])
        if res['timed_out']:
            raise SystemExit('beginner_gate: the compiler ran out of time')
        if not res['ok']:
            text = book.ANSI_RE.sub('', res['stderr'])
            first = re.search(r'^(?:<source>:[\d:]+: )?error(?:\[E\d+\])?: .*$', text, re.M)
            at = re.search(r'^\s*--> .*?:(\d+):\d+', text[first.start():], re.M) if first else None
            return {'ok': False, 'stdout': '', 'line': int(at.group(1)) - len(front) if at else None,
                    'error': first.group(0) if first else text.strip()[:300]}
        return {'ok': res['code'] == 0, 'stdout': res['stdout'].removesuffix(self.END), 'line': None, 'error': res['run_stderr'].strip()[:300]}

    def write(self, q):
        r = self.run([], q['assertion']['structure'].split('\n'), [], True)
        return None if r['ok'] else 'the key stops: ' + r['error']


RUNNERS['rust'] = Rust


# ------------------------------------------------------------------ rules

plain = lambda text: re.sub(r"""[\s"'`]""", '', str(text)).lower()
# What an option such as "Two lines: Oil, then TiresBrakes" says is for a reader, not for this gate.
quiet = lambda text: ' '.join(str(text).split())


def ends_line(item, runner):
    """May the output have one more new line at its end than `run.stdout`?"""
    bare = lambda a: re.sub(r'''( << (std::endl|"\\n"|'\\n')|\\n(?="$))''', '', a)
    return runner.adds_newline or any(bare(a) != a and bare(a) in b['accept'] for b in item.get('blanks', []) for a in b['accept'])


def corrected(item):
    """The code of a spot_mistake with its `fix` in place."""
    at = item['answer'] - 1
    if item['target'] == 'token':
        at = next(k for k, line in enumerate(item['code']) if item['tokens'][at] in line)
    return [item['fix'] if k == at else line for k, line in enumerate(item['code'])]


def problems_of(item, runner):
    """([what is wrong], programs run, wants a reader) for one item."""
    fmt, bad, count, by_hand = item['fmt'], [], 0, False
    if fmt == 'write':
        p = runner.write(item['q'])
        return ([p] if p else []), 1, False
    if 'run' not in item:
        return [], 0, 'proof' not in item
    run = item['run']
    if run.get('stops'):
        for o in item['options']:
            r = runner.run([], o['text'].split('\n'), [], False)
            if r['ok'] == bool(o.get('ok')):
                bad.append(f'option {o["text"]!r} ' + ('is the answer, but it runs' if r['ok'] else f'stops too: {r["error"]}'))
        return bad, len(item['options']), False
    pre, post, want = run.get('pre', []), run.get('post', []), run.get('stdout', '')
    # `same` is exact but for blanks at the end of a line, which a page cannot show either.
    ends = lambda text: [x.rstrip(' \t') for x in text.split('\n')]
    same = lambda out: ends(out) == ends(want) or (ends_line(item, runner) and ends(out.removesuffix('\n')) == ends(want))

    def go(code, strict=True, after=post):
        nonlocal count
        count += 1
        return runner.run(pre, code, after, strict)

    def must_print(code, what):
        r = go(code)
        if not r['ok']:
            bad.append(f'{what} stops: {r["error"]}')
        elif not same(r['stdout']):
            bad.append(f'{what} prints {r["stdout"]!r}, `run.stdout` is {want!r}')
        return r

    def must_not(code, what):
        """A wrong line stops by itself, or prints something else. The line of the message, or None."""
        r = go(code, strict=False, after=[])
        if not r['ok']:
            return r['line']
        full = go(code, strict=False)
        if not full['ok']:
            bad.append(f'{what} is fine by itself; only `post` stops: {full["error"]}')
        elif same(full['stdout']):
            bad.append(f'{what} prints {want!r} too')
        return None

    if fmt == 'type_along':
        must_print([s['line'] for s in item['steps']], 'the code')
    elif fmt == 'fill_gap':
        for fill in BUILD.beg_fillings(item):
            must_print(BUILD.beg_fill(item['code'], fill), 'with ' + ' | '.join(fill) + ' it')
    elif fmt == 'spot_mistake':
        must_print(corrected(item), 'the corrected code')
        line = must_not(item['code'], 'the code as shown')
        if line is not None and item['target'] == 'line' and line not in (item['answer'], item['answer'] + 1):
            bad.append(f'the first message is about line {line}, the answer is line {item["answer"]}')
    elif fmt == 'choose' and 'code' not in item:
        for o in item['options']:
            lines = o['text'].split('\n')
            must_print(lines, 'the right option') if o.get('ok') else must_not(lines, f'option {o["text"]!r}')
    else:
        r = must_print(item.get('code', []), 'the code')       # CUDA and HIP: a question in words has all of it in `pre`
        shown = quiet(r['stdout'])
        if 'options' in item:
            right = next(o['text'] for o in item['options'] if o.get('ok'))
            by_hand = quiet(right) != shown
            bad += [f'the wrong option {o["text"]!r} is what it prints' for o in item['options']
                    if not o.get('ok') and quiet(o['text']) == shown]
        elif r['ok']:
            if item['expect'] != r['stdout'].strip():
                bad.append(f'`expect` is {item["expect"]!r}, it prints {r["stdout"]!r}')
            bad += [f'`accept` {a!r} is not what it prints: {shown!r}' for a in item.get('accept', []) if plain(a) != plain(shown)]
    return bad, count, by_hand


# ------------------------------------------------------------------ the red team's answers (E93)

# What a phone keyboard or a paste changes, put back; written here a second time, apart from GuidedEngine.
PLAIN = {**dict.fromkeys(map(ord, '\u2018\u2019'), "'"), **dict.fromkeys(map(ord, '\u201c\u201d'), '"'), 0x200b: None,
         **dict.fromkeys([0xa0, *range(0x2000, 0x200b), 0x202f, 0x3000], ' ')}


def typed_code(item, typed):
    """The code with what was typed in place, or None. Text typed into a gap may be its whole line."""
    fills = [x.translate(PLAIN) for x in ([typed] if isinstance(typed, str) else typed)]
    if item['fmt'] == 'type_along':
        return fills if len(item['steps']) == 1 else None
    out = []
    for line in item['code']:
        fixed, gaps = re.split(r'\[\[\d\]\]', line), [int(n) - 1 for n in re.findall(r'\[\[(\d)\]\]', line)]
        shape = re.compile(r'\s*' + r'.+'.join(re.escape(p.strip()) for p in fixed) + r'\s*')
        whole = [fills[k] for k in gaps if ''.join(fixed).strip() and shape.fullmatch(fills[k])]
        out.append(whole[0] if whole else BUILD.beg_fill([line], fills)[0])
    return out


def redteam_problems(item, case, runner):
    """[what is wrong] with the label of one case. An option or a line number is right by the item's own check."""
    typed, right, run = case['input'], case['expect'] == 'accept', item.get('run')
    if item['fmt'] not in ('type_along', 'fill_gap'):
        said = str(typed).translate(PLAIN).strip()
        if item['fmt'] == 'spot_mistake':
            same = re.sub(r'\D', ' ', said).split() == [str(item['answer'])]
        elif 'options' in item:
            at = ord(said.strip('().').upper()) - 65 if re.fullmatch(r'\(?[A-Za-z][).]?', said) else -1
            same = 0 <= at < len(item['options']) and item['options'][at].get('ok') is True
        else:       # its own check has run the code and compared the screen with `expect` and `accept`
            same = said in (item['expect'], *item.get('accept', []))
        return [f'the answer is {"wrong" if right else "right"}'] if same != right else []
    if not run or (code := typed_code(item, typed)) is None:
        return ['this case cannot be run']
    try:
        r = runner.run(run.get('pre', []), code, run.get('post', []), False)
    except SystemExit as e:
        r = {'ok': False, 'stdout': '', 'error': str(e)[:300]}
    ends = lambda text: [x.rstrip(' \t') for x in text.split('\n')]
    want, got = run.get('stdout', ''), r['stdout']
    same = r['ok'] and (ends(got) == ends(want) or (ends_line(item, runner) and ends(got.removesuffix('\n')) == ends(want)))
    if right and not same:
        return [f'called right, but it ' + (f'prints {got!r}, not {want!r}' if r['ok'] else f'stops: {r["error"]}')]
    if not right and same != case.get('works', False):
        return ['does the same as the answer, so it is right, or needs `"works": true`' if same else 'has `works`, but it does not do the same']
    return []


# ------------------------------------------------------------------ self-test

def selftest_items(track):
    """(what is wrong, item) for one track; the first of each kind is right and named None."""
    if track == 'sql':
        yield from selftest_sql()
        return
    cpp, js = track == 'cpp', track == 'javascript'
    show = (lambda x: f'std::cout << {x};') if cpp else (lambda x: f'console.log({x})') if js else (lambda x: f'print({x})')
    put = (lambda n, v: f'int {n} = {v};') if cpp else (lambda n, v: f'const {n} = {v}') if js else (lambda n, v: f'{n} = {v}')
    if track == 'rust':
        show, put = lambda x: f'println!("{{}}", {x});', lambda n, v: f'let {n} = {v};'
    gap = {'fmt': 'fill_gap', 'code': [put('a', '[[1]]')], 'blanks': [{'accept': ['4']}], 'run': {'post': [show('a')], 'stdout': '4'}}
    see = {'fmt': 'predict', 'code': [put('a', 4), show('a')], 'expect': '4', 'run': {'stdout': '4'}}
    pick = {**{k: v for k, v in see.items() if k != 'expect'}, 'options': [{'text': '4', 'ok': True}, {'text': '5'}]}
    spot = {'fmt': 'spot_mistake', 'code': [put('a', 4), put('5', 'b'), show('a')], 'target': 'line', 'answer': 2,
            'fix': put('b', 5), 'run': {'stdout': '4'}}
    which = {'fmt': 'choose', 'options': [{'text': put('a', 4), 'ok': True}, {'text': put('4', 'a')}],
             'run': {'post': [show('a')], 'stdout': '4'}}
    halt = {'fmt': 'choose', 'options': [{'text': put('a', 4)}, {'text': put('4', 'a'), 'ok': True}], 'run': {'stops': True}}
    along = {'fmt': 'type_along', 'steps': [{'line': put('a', 4)}, {'line': show('a')}], 'run': {'stdout': '4'}}
    for good in (gap, see, pick, spot, which, halt, along):
        yield None, good
    yield 'an accepted answer that prints something else', {**gap, 'blanks': [{'accept': ['4', '5']}]}
    yield 'an accepted answer that stops', {**gap, 'blanks': [{'accept': ['4', '4 4']}]}
    yield 'another `expect`', {**see, 'expect': '5'}
    yield 'an `accept` that says something else', {**see, 'accept': ['44']}
    yield 'a wrong option that is the output', {**pick, 'options': [{'text': 'Four', 'ok': True}, {'text': '4'}]}
    yield 'the wrong line marked', {**spot, 'answer': 1, 'fix': put('c', 5), 'code': [put('a', 4), show('a'), put('5', 'b')], 'run': {'stdout': '4'}}
    yield 'a mistake that is none', {**spot, 'code': [put('a', 4), put('c', 5), show('a')]}
    yield 'a mistake that only `post` finds', {**spot, 'code': [put('a', 4), put('c', 5)], 'run': {'post': [show('b')], 'stdout': '5'}}
    yield 'a `fix` that corrects nothing', {**spot, 'fix': put('6', 'b')}
    yield 'a second right option', {**which, 'options': [*which['options'], {'text': put('a', '2 + 2')}]}
    yield 'an answer that runs, where it should stop', {**halt, 'options': [{'text': put('a', 4), 'ok': True}, {'text': put('b', 5)}]}
    yield 'a second option that stops', {**halt, 'options': [*halt['options'], {'text': put('5', 'b')}]}
    yield 'a line that does not run', {**along, 'steps': [{'line': put('a', 4)}, {'line': show('b')}]}
    if cpp:
        text = {'fmt': 'fill_gap', 'code': ['std::cout << [[1]];'], 'run': {'stdout': '4'}}
        yield None, {**text, 'blanks': [{'accept': ['"4"', '"4\\n"']}]}
        yield 'an accepted new line in front of the text', {**text, 'blanks': [{'accept': ['"4"', '"\\n4"']}]}
        yield 'an accepted new line, and the text without it is refused', {**text, 'blanks': [{'accept': ['"4\\n"']}]}
        yield 'a new line that `run.stdout` does not have', {**along, 'steps': [{'line': 'std::cout << "4\\n";'}]}


def selftest_sql():
    drawn = ['bags (made up)', 'name | kg', '-----+---', 'Red  | 4', 'Blue | 9']
    gap = {'fmt': 'fill_gap', 'code': [*drawn, 'SELECT name FROM bags', 'WHERE kg = [[1]];'], 'blanks': [{'accept': ['4']}], 'run': {'stdout': 'Red'}}
    see = {'fmt': 'predict', 'code': gap['code'][:-1] + ['WHERE kg = 9;'], 'expect': 'Blue', 'run': {'stdout': 'Blue'}}
    many = {'fmt': 'predict', 'code': [*drawn, 'SELECT * FROM bags;'], 'expect': '2', 'run': {'pre': ['.count'], 'stdout': '2'}}
    pick = {**{k: v for k, v in many.items() if k != 'expect'}, 'options': [{'text': '2', 'ok': True}, {'text': '4'}]}
    spot = {'fmt': 'spot_mistake', 'code': ['SELECT name FROM bags;', 'SELECT kg FORM bags;', 'SELECT * FROM bags;'], 'target': 'line', 'answer': 2,
            'fix': 'SELECT kg FROM bags;', 'run': {'pre': drawn, 'stdout': 'Red\nBlue\n4\n9\nRed | 4\nBlue | 9'}}
    parts = {**spot, 'code': ['SELECT name', 'FROM bags', 'WHERE kg 4;'], 'answer': 3, 'fix': 'WHERE kg = 4;', 'run': {'pre': drawn, 'stdout': 'Red'}}
    which = {'fmt': 'choose', 'options': [{'text': 'WHERE kg = 4', 'ok': True}, {'text': 'WHERE kg'}, {'text': 'WHERE bags = 4'}],
             'run': {'pre': [*drawn, 'SELECT * FROM bags'], 'stdout': 'Red | 4'}}
    halt = {'fmt': 'choose', 'options': [{'text': 'SELECT kg FROM bag;', 'ok': True}, {'text': 'SELECT id FROM vehicles;'}], 'run': {'stops': True}}
    along = {'fmt': 'type_along', 'steps': [{'line': 'SELECT phone FROM customers'}, {'line': "WHERE name = 'Alice Chen';"}], 'run': {'stdout': '512-555-0102'}}
    wide = {**many, 'run': {'pre': ['.columns'], 'stdout': '2'}}
    for good in (gap, see, many, pick, spot, parts, which, halt, along, wide):
        yield None, good
    yield 'an accepted answer that finds another row', {**gap, 'blanks': [{'accept': ['4', '9']}]}
    yield 'an accepted answer that stops', {**gap, 'blanks': [{'accept': ['4', '4 4']}]}
    yield 'another `expect`', {**see, 'expect': 'Red'}
    yield 'another number of rows', {**many, 'expect': '3', 'run': {'pre': ['.count'], 'stdout': '3'}}
    yield 'a wrong option that is the output', {**pick, 'options': [{'text': 'Four', 'ok': True}, {'text': '2'}]}
    yield 'the wrong line marked', {**spot, 'answer': 1, 'fix': 'SELECT kg FROM bags;', 'code': [spot['code'][2], spot['code'][0], spot['code'][1]]}
    yield 'the wrong line of one query marked', {**parts, 'answer': 1, 'fix': 'SELECT name, kg', 'run': {'pre': drawn, 'stdout': 'Red'}}
    yield 'a mistake that is none', {**spot, 'code': ['SELECT name FROM bags;', 'select KG from bags;', 'SELECT * FROM bags;']}
    yield 'a mistake that SQLite forgives', {**parts, 'code': ['SELECT name', 'FROM bags', "WHERE kg = '4';"]}
    yield 'a `fix` that corrects nothing', {**spot, 'fix': 'SELECT kg FRM bags;'}
    yield 'a second right option', {**which, 'options': [*which['options'], {'text': 'WHERE 4 = kg'}]}
    yield 'an answer that runs, where it should stop', {**halt, 'options': [{'text': 'SELECT id FROM customers;', 'ok': True}, {'text': 'SELECT id FROM vehicles;'}]}
    yield 'a line that does not run', {**along, 'steps': [{'line': 'SELECT fax FROM customers;'}]}
    yield 'text without its quote marks', {**along, 'steps': [along['steps'][0], {'line': 'WHERE name = Alice;'}]}


def selftest(track, runner):
    bad, rows = [], list(runner.selftest_items() if hasattr(runner, 'selftest_items') else selftest_items(track))
    with ThreadPoolExecutor(max_workers=runner.jobs) as pool:
        got = list(pool.map(lambda row: problems_of(copy.deepcopy(row[1]), runner)[0], rows))
    for (what, item), problems in zip(rows, got):
        if what is None and problems:
            bad.append(f'self-test: a right {item["fmt"]} is refused: {problems}')
        elif what and not problems:
            bad.append(f'self-test: accepted {what} ({item["fmt"]})')
    return bad, len(rows)


# ------------------------------------------------------------------ CUDA

class Cuda(Cpp):
    """Two compilers, because no machine here has a GPU. nvcc says whether the code is CUDA. What it
    does comes from the CPU: g++ gets the same lines, `__global__` is nothing, and a launch is one call
    per thread, block after block. So an item may only ask what does not depend on the order of the
    threads. This does not replace `proof`, it backs it up (docs/v5/ENGINEERING.md 11.3).

    `pre`, `code` and `post` are statements in a main, or, when one of them has a function, the file
    itself; a function that `pre` leaves open is closed when `post` is left out."""
    track = 'cuda'
    HEAD = ['#include <iostream>', '#include <cuda_runtime.h>']
    VERSION_AT = -2     # the line of `nvcc --version` that names it
    ERROR_AT = re.compile(r'^"?book"?\((\d+)\): (?:catastrophic )?error', re.M)
    ERROR = re.compile(r'^.*error.*$', re.M)
    ON_CPU = ['#include <iostream>', '#define __global__', 'struct dim3 {', '  unsigned x, y, z;',
              '  dim3(unsigned x = 1, unsigned y = 1, unsigned z = 1) : x(x), y(y), z(z) {}', '};',
              'static dim3 blockIdx, threadIdx, blockDim, gridDim;',
              'inline int atomicAdd(int* p, int n) { int old = *p; *p += n; return old; }',
              'template <class F> void launch_on_cpu(dim3 grid, dim3 block, F kernel) {', '  gridDim = grid;', '  blockDim = block;',
              '  for (blockIdx.x = 0; blockIdx.x < grid.x; ++blockIdx.x)', '    for (threadIdx.x = 0; threadIdx.x < block.x; ++threadIdx.x) kernel();', '}',
              'static struct End { ~End() { std::cout << "%s"; } } at_the_end;' % Cpp.END]
    OWN_FILE = re.compile(r'^\s*(?:_*global_*\b|void\b|int main\b)', re.M)
    LAUNCH = re.compile(r'(\w+)\s*<<<([^;]*?)>>>\s*(\([^;]*\));')

    def __init__(self, args):
        super().__init__(args)
        self.on_cpu, self.args = self.backend, args
        self.backend = gate.GodboltBackend(self.track) if args.godbolt else gate.LocalBackend(self.track)
        self.name = ' '.join(self.backend.version().split('\n')[0 if args.godbolt else self.VERSION_AT].split()) + '; on the CPU: ' + self.name

    def compiled(self, body):
        """What the GPU compiler says to the lines `body`, and (line of the code, first message)."""
        res = gate.run_compile(self.backend, self.cache, '\n'.join([*self.HEAD, *body]), gate.FLAGS[self.track])
        if res['timed_out']:
            raise SystemExit(f'beginner_gate: the {self.track} compiler ran out of time')
        at, said = self.ERROR_AT.search(res['stderr']), self.ERROR.search(res['stderr'])
        return res, int(at.group(1)) if at else None, (said.group(0) if said else res['stderr'])[:300]

    def run(self, pre, code, post, strict):
        text = '\n'.join([*pre, *code, *post])
        front, back = ([], []) if self.OWN_FILE.search(text) else (['int main() {'], ['}'])
        if not back:
            left = [*pre, *(code if not post else []), *post]
            back = ['}'] * ('\n'.join(left).count('{') - '\n'.join(left).count('}')) if not post else []
            back += [] if re.search(r'\bint main\b', text) else ['int main() {}']
        body = [*front, *pre, '#line 1 "book"', *code, '#line 1 "after"', *post, *back, '']
        res, line, said = self.compiled(body)
        if not res['ok']:
            return {'ok': False, 'stdout': '', 'line': line, 'error': said}
        source = self.LAUNCH.sub(r'launch_on_cpu(\2, [&] { \1\3; });', '\n'.join([*self.ON_CPU, *body]))
        res = gate.run_compile(self.on_cpu, self.cache, source, book.FLAGS + [book.RUN])
        if not res['ok'] or res['timed_out']:       # not the item's fault: the GPU compiler took it
            raise SystemExit(f'beginner_gate: g++ does not take what the {self.track} compiler takes:\n' + '\n'.join(body) + '\n' + res['stderr'][:600])
        return {'ok': res['code'] == 0, 'stdout': res['stdout'].removesuffix(self.END), 'line': None, 'error': res['run_stderr'].strip()[:300]}

    def extras(self, content):
        """The code of the pages, and the examples of the glossary: a kernel, the inside of a kernel, or a launch in a main."""
        bad, path = [], content.parent / 'glossary' / self.track / 'beg.md'
        # A code line of a page is indented and has colour tags or ends with a semicolon.
        pages = [(p.name, re.sub(r'<</?[a-z]+>>', '', p.read_text(encoding='utf-8'))) for p in sorted((content / self.track).glob('page-*.md'))]
        lines = [(p, x.strip()) for p, text in pages for x in text.split('\n') if x.startswith('      ')]
        kernels = [(p, x) for p, x in lines if re.search(r'global_*\s.*\{.*\}$', x)]
        kernels += [(p, m.group(0)) for p, text in pages for m in re.finditer(r'(?m)^ {6}_*global_*\s[^\n{]*\{\n(?: {7,}.*\n)+ {6}\}$', text)]
        starts = [(p, x) for p, x in lines if re.fullmatch(r'\w+\s*<+.*>+\s*\(.*\);?', x)]
        if not kernels or not starts:
            bad.append('pages: no kernel or no launch was found')
        for page, x in kernels:
            if not (r := self.run([], x.split('\n'), ['int main() {}'], True))['ok']:
                bad.append(f'{page}: {x} stops: {r["error"]}')
        for page, x in starts:      # its kernel takes what the page's launch passes: a row of floats, then counts
            name, given = x.split('<')[0].strip(), [a.strip() for a in x[x.rindex('(') + 1:x.rindex(')')].split(',')]
            types = ['float*'] + ['int'] * (len(given) - 1)
            r = self.run([f'__global__ void {name}({", ".join(f"{t} {a}" for t, a in zip(types, given))}) {{}}', 'int main() {',
                          *(f'{t} {a} = {"nullptr" if "*" in t else 0};' for t, a in zip(types, given))], [x], ['}'], True)
            if not r['ok']:
                bad.append(f'{page}: {x} stops: {r["error"]}')
        for entry in re.split(r'(?m)^(?=id: )', path.read_text(encoding='utf-8'))[1:] if path.is_file() else []:
            block = lambda key: [x[2:] for x in m.group(1).split('\n')] if (m := re.search(rf'(?m)^{key}:\n((?:  .*\n?)+)', entry)) else []
            given, example = block('given'), [x for x in block('example') if x.strip()]
            if 'kind: item' in entry:
                pre, post = given, [] if any('int main(' in x for x in example) else ['int main() {}']   # a main says: this is a file, also when all it holds is an int function
            elif any('<<<' in x for x in example):
                pre, post = sorted(given, key=lambda x: '__global__' not in x), ['}']
                pre.insert(sum('__global__' in x for x in given), 'int main() {')
            else:
                pre, post = ['__global__ void inside() {', *given], ['}', 'int main() {}']
            r = self.run(pre, example, post, True)
            stops = (re.search(r'(?m)^error: *(.*)$', entry) or ['', ''])[1].strip()
            if stops and (r['ok'] or stops not in r['error']):
                bad.append(f'glossary {entry.split()[1]}: must stop with {stops!r}, got {r["error"] or "no error"}')
            elif not stops and not r['ok']:
                bad.append(f'glossary {entry.split()[1]}: the example stops: {r["error"]}')
        return bad

    def selftest_items(self):
        """The rows of C++, and what only CUDA has."""
        yield from selftest_items('cpp')
        kernel, start = '__global__ void add(int* n) { atomicAdd(n, 1); }', ['int main() {', 'int n = 0;', 'add<<<3, 4>>>(&n);', 'std::cout << n;', '}']
        words = {'fmt': 'predict', 'expect': '12', 'proof': '3 * 4', 'run': {'pre': [kernel, *start], 'stdout': '12'}}
        launch = {'fmt': 'choose', 'options': [{'text': 'add<<<2, 4>>>(&n);', 'ok': True}, {'text': 'add<<<4, 4>>>(&n);'}, {'text': 'add<2, 4>(&n);'}, {'text': 'add(&n);'}],
                  'run': {'pre': [kernel, 'int main() {', 'int n = 0;'], 'post': ['std::cout << n;', '}'], 'stdout': '8'}}
        spot = {'fmt': 'spot_mistake', 'code': ['__global__ void a() {}', '_global_ void b() {}', '__global__ void c() {}'], 'target': 'line', 'answer': 2,
                'fix': '__global__ void b() {}', 'run': {'post': ['int main() {', 'b<<<1, 1>>>();', 'std::cout << 1;', '}'], 'stdout': '1'}}
        place = {'fmt': 'fill_gap', 'code': ['int at = blockIdx.x * [[1]]', '  + threadIdx.x;'], 'blanks': [{'accept': ['blockDim.x']}],
                 'run': {'pre': ['__global__ void put(int* out) {'], 'post': ['out[at] = at;', '}', 'int main() {', 'int out[6] = {};', 'put<<<2, 3>>>(out);',
                                                                              'for (int v : out) std::cout << v;', '}'], 'stdout': '012345'}}
        for good in (words, launch, spot, place):
            yield None, good
        yield 'another number of threads', {**words, 'expect': '7'}
        yield 'a launch with the two numbers turned round', {**launch, 'options': [*launch['options'], {'text': 'add<<<4, 2>>>(&n);'}]}
        yield 'the wrong kernel marked', {**spot, 'answer': 1, 'fix': '__global__ void d() {}', 'code': [spot['code'][0], spot['code'][2], spot['code'][1]]}
        yield 'a kernel that gives something back', {**spot, 'fix': '__global__ int b() { return 1; }'}
        yield 'the index with the grid for the block', {**place, 'blanks': [{'accept': ['blockDim.x', 'gridDim.x']}]}


class Hip(Cuda):
    """The same two steps with amdclang++, for gfx942, the GPU of the HIP track. The flags are those of
    `cpp_compile_gate.py --track hip`, so host and device code are both checked."""
    track = 'hip'
    HEAD = ['#include <iostream>', '#include <hip/hip_runtime.h>']
    VERSION_AT = 0
    ERROR_AT = re.compile(r'^(?:<source>:)?book:(\d+):\d+: (?:fatal )?error:', re.M)
    ERROR = re.compile(r'^.*\berror:.*$', re.M)

    def extras(self, content):
        """Also the two lines of index code on page 4, and what the page says they work out."""
        bad = super().extras(content)
        text = re.sub(r'<</?[a-z]+>>', '', (content / self.track / 'page-4.md').read_text(encoding='utf-8')) if (content / self.track / 'page-4.md').is_file() else ''
        code = re.findall(r'(?m)^ {6}(int \w+ = .*;)$', text)
        said = re.search(r'in\s+block (\d+), at place (\d+),\s+and\s+each\s+block\s+has\s+(\d+)\s+threads.*?(\d+) \+ (\d+) = (\d+)', text, re.S)
        if len(code) != 2 or not said:
            return bad + ['page-4.md: the two lines of code or the worked place were not found']
        block, seat, size, *_, place = said.groups()
        r = self.run(['__global__ void at_page(int* out) {'], code,
                     [f'if (blockIdx.x == {block} && threadIdx.x == {seat}) *out = {code[-1].split()[1]};', '}', 'int main() {', 'int out = 0;',
                      f'at_page<<<{int(block) + 1}, {size}>>>(&out);', 'std::cout << out;', '}'], True)
        return bad + ([] if r['ok'] and r['stdout'] == place else [f'page-4.md: the page says {place}, the code gives {r["stdout"] or r["error"]}'])

    def selftest_items(self):
        yield from super().selftest_items()
        size = {'fmt': 'spot_mistake', 'code': ['int a = threadIdx.x;', 'int b = gridDim.x;'], 'target': 'line', 'answer': 2, 'fix': 'int b = blockDim.x;',
                'run': {'pre': ['__global__ void f(int* out) {'], 'post': ['if (a == 0) *out = b;', '}', 'int main() {', 'int out = 0;', 'f<<<2, 8>>>(&out);', 'std::cout << out;', '}'], 'stdout': '8'}}
        yield None, size
        yield 'a size mixed up in a grid as big as its blocks', {**size, 'run': {**size['run'], 'post': [x.replace('2, 8', '8, 8') for x in size['run']['post']]}}
        yield 'a call that only CUDA has', {'fmt': 'type_along', 'steps': [{'line': 'cudaDeviceSynchronize();'}], 'run': {'stdout': ''}}


RUNNERS.update(cuda=Cuda, hip=Hip)


# ------------------------------------------------------------------ main

def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--track', help='comma-separated; default: every track with content')
    ap.add_argument('--content', type=Path, default=CONTENT, help='folder with index.json and one folder per track')
    ap.add_argument('--godbolt', action='store_true', help='C++ on Compiler Explorer instead of the local g++')
    ap.add_argument('--cache', help='folder for compiler results')
    ap.add_argument('--dry-run', action='store_true', help='count the programs, run none')
    ap.add_argument('--rejects', action='store_true', help="run the red team's wrong answers too")
    ap.add_argument('--jobs', type=int, default=4)
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    ready = json.loads((args.content / 'index.json').read_text(encoding='utf-8'))['ready']
    written = sorted(d.name for d in args.content.iterdir() if (d / 'items.json').is_file())
    problems = []
    team = json.loads((ROOT / 'tests' / 'redteam_guided.json').read_text(encoding='utf-8')) if args.content == CONTENT else []
    for track in args.track.split(',') if args.track else written:
        if track not in RUNNERS:
            (problems.append if track in ready else print)(f'{track}: no runner in tests/beginner_gate.py yet')
            continue
        items = [it for f in ('items.json', 'exam.json') if (args.content / track / f).is_file()
                 for it in json.loads((args.content / track / f).read_text(encoding='utf-8'))['items']]
        if args.dry_run:
            print(f'{track}: {len(items)} items, {sum("run" in it or it["fmt"] == "write" for it in items)} with code to run (--dry-run)')
            continue
        runner = RUNNERS[track](args)
        found, tried = selftest(track, runner)
        problems += [f'{track}: {p}' for p in [*found, *(runner.extras(args.content) if hasattr(runner, 'extras') else [])]]
        with ThreadPoolExecutor(max_workers=runner.jobs) as pool:
            got = list(pool.map(lambda it: problems_of(it, runner), items))
            of = {it['id']: it for it in items}
            rows = [c for c in team if c['id'].split('.')[0] in of and (args.rejects or c['expect'] == 'accept')]
            said = list(pool.map(lambda c: redteam_problems(of[c['id'].split('.')[0]], c, runner), rows))
        problems += [f'redteam {c["id"]} {c["input"]!r}: {p}' for c, bad in zip(rows, said) for p in bad]
        if team and track in ready and not rows:
            problems.append(f'{track}: no case in tests/redteam_guided.json')
        problems += [f'{it["id"]}: {p}' for it, (bad, _, _) in zip(items, got) for p in bad]
        by_hand = [it['id'] for it, (_, _, hand) in zip(items, got) if hand]
        print(f'{track}: {runner.name}; self-test of {tried} items; {len(items)} items, {sum(n for _, n, _ in got)} programs; '
              f'answers in words, for a reader: {", ".join(by_hand) or "none"}; {len(rows)} red-team answers')
        if track in ready and len(items) != 46:
            problems.append(f'{track}: {len(items)} items read, must be 46')
    for p in problems:
        print('PROBLEM ' + p)
    print(f'beginner_gate: {"FAIL" if problems else "OK"}, {len(problems)} problems')
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
