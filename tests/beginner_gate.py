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
  write         C++ through tests/cpp_compile_gate.py --bank; Python and Rust run their own key

  python tests/beginner_gate.py [--track cpp,python]     g++ and CPython (CI)
  python tests/beginner_gate.py --track cpp --godbolt [--cache DIR]    Compiler Explorer, gcc 13.3
  python tests/beginner_gate.py --track rust [--godbolt [--cache DIR]]    rustc (CI), or Compiler Explorer, rustc 1.99
  python tests/beginner_gate.py --dry-run                 lists the programs, runs none

A final newline that Python's print or Rust's println! adds need not be in `run.stdout`; in C++ it counts. A track in
`ready` without a runner here is an error: the chunk that writes the track adds one to RUNNERS.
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
            bank.write_text(json.dumps({'cpp': [q]}), encoding='utf-8')
            r = subprocess.run([sys.executable, str(ROOT / 'tests' / 'cpp_compile_gate.py'), '--track', 'cpp', '--bank', str(bank), *self.extra],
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


RUNNERS = {'cpp': Cpp, 'python': Python}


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
    pre, post, want = run.get('pre', []), run.get('post', []), run['stdout']
    # `same` is exact but for blanks at the end of a line, which a page cannot show either.
    ends = lambda text: [x.rstrip(' \t') for x in text.split('\n')]
    same = lambda out: ends(out) == ends(want) or (runner.adds_newline and ends(out.removesuffix('\n')) == ends(want))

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
        r = must_print(item['code'], 'the code')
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


# ------------------------------------------------------------------ self-test

def selftest_items(track):
    """(what is wrong, item) for one track; the first of each kind is right and named None."""
    cpp = track == 'cpp'
    show = (lambda x: f'std::cout << {x};') if cpp else (lambda x: f'print({x})')
    put = (lambda n, v: f'int {n} = {v};') if cpp else (lambda n, v: f'{n} = {v}')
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
        yield 'a new line that `run.stdout` does not have', {**along, 'steps': [{'line': 'std::cout << "4\\n";'}]}


def selftest(track, runner):
    bad, rows = [], list(selftest_items(track))
    with ThreadPoolExecutor(max_workers=runner.jobs) as pool:
        got = list(pool.map(lambda row: problems_of(copy.deepcopy(row[1]), runner)[0], rows))
    for (what, item), problems in zip(rows, got):
        if what is None and problems:
            bad.append(f'self-test: a right {item["fmt"]} is refused: {problems}')
        elif what and not problems:
            bad.append(f'self-test: accepted {what} ({item["fmt"]})')
    return bad, len(rows)


# ------------------------------------------------------------------ main

def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--track', help='comma-separated; default: every track with content')
    ap.add_argument('--content', type=Path, default=CONTENT, help='folder with index.json and one folder per track')
    ap.add_argument('--godbolt', action='store_true', help='C++ on Compiler Explorer instead of the local g++')
    ap.add_argument('--cache', help='folder for compiler results')
    ap.add_argument('--dry-run', action='store_true', help='count the programs, run none')
    ap.add_argument('--jobs', type=int, default=4)
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    ready = json.loads((args.content / 'index.json').read_text(encoding='utf-8'))['ready']
    written = sorted(d.name for d in args.content.iterdir() if (d / 'items.json').is_file())
    problems = []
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
        found, rows = selftest(track, runner)
        problems += [f'{track}: {p}' for p in found]
        with ThreadPoolExecutor(max_workers=runner.jobs) as pool:
            got = list(pool.map(lambda it: problems_of(it, runner), items))
        problems += [f'{it["id"]}: {p}' for it, (bad, _, _) in zip(items, got) for p in bad]
        by_hand = [it['id'] for it, (_, _, hand) in zip(items, got) if hand]
        print(f'{track}: {runner.name}; self-test of {rows} items; {len(items)} items, {sum(n for _, n, _ in got)} programs; '
              f'answers in words, for a reader: {", ".join(by_hand) or "none"}')
        if track in ready and len(items) != 46:
            problems.append(f'{track}: {len(items)} items read, must be 46')
    for p in problems:
        print('PROBLEM ' + p)
    print(f'beginner_gate: {"FAIL" if problems else "OK"}, {len(problems)} problems')
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
