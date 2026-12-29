"""The workbenches of the other six books, for tests/book_gate.py (docs/v5/BOOK-CPP.md 9.1, 9.2).

A bench runs or compiles a piece of code of its language, and the rules below (B40-B49, B53, R81, R83, R106)
ask it. `bench.go(front, code, how)` puts the texts `front` (items and `given`) before `code` and gives

  {ok, stdout, error, line, ran, warnings}   `error`: the first message; `line`: the line of `code` it is about;
                                             `ran`: it started, so what it printed counts; `warnings`: [(line, text)]

  how = 'run'     it must print what the book shows; a warning counts as an error where there is a compiler
        'check'   compiled only, warnings count (Python, SQL and JavaScript have no such step: they run)
        'look'    run it, whatever happens: what must fail, or print something wrong
        'read'    never run: a `danger` block

  python       CPython                           sql    the page's SQLite on its tables
  javascript   Node; a cell also in the page's own worker (tests/lib/book_js.mjs)
  rust         rustc, edition 2024
               A course of two languages takes the benches of both, one after the other: `by_lang` cuts its book in two.
  cuda, hip    nvcc 12.9 or amdclang++ (ROCm 10.0) says whether it is CUDA or HIP. There is no GPU: what a program
               prints comes from g++ and tests/lib/gpu_on_cpu.h, three times: in order, backwards, and each thread by itself.
"""
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import book_gate as book
import cpp_compile_gate as gate
import page_sqlite as sqlite3

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tests' / 'lib'))
import step_checks  # noqa: E402

ENDS = '<end>'          # Compiler Explorer gives lines: without it a final newline would be lost


def told(ok, stdout='', error='', line=None, ran=True, warnings=(), **more):
    return {'ok': ok, 'stdout': stdout, 'error': error, 'line': line, 'ran': ran, 'warnings': list(warnings), **more}


class Bench:
    compiled = True         # has a step before it runs, which can refuse and warn
    says_all = False        # everything a block prints is in the book, also where no `output` stands
    KINDS = {}              # the names a box may give a type, and what `show` prints for it

    def __init__(self, jobs=4):
        self.jobs, self.calls, self.name = jobs, 0, self.track

    def same(self, got, text):
        return book.same(got['stdout'], text)

    def as_page(self, text):
        """What is printed, as the page shows it."""
        return text

    def show(self, names):
        """Lines that print the values of `names`, each behind a line `@`."""
        return [self.PRINT % '"@"', *(self.PRINT % (n,) for n in names)]

    def holds(self, shown, value, kind=''):
        """Is what `show` printed for a name the `value` that the book says? "7" is a text and 7 a number."""
        has, _, got = shown.partition('\t') if self.KINDS else ('', '', shown)
        bare = lambda x: x.strip().strip('"\'')
        text = has in ('str', 'string') or not has and got[:1] == '"'
        if self.KINDS.get(kind, has) != has or value[:1] in ('"', "'") and not text and (self.KINDS or self.track == 'rust'):
            return False
        if text and re.fullmatch(r'[-+]?\.?\d[\d_.]*|true|false|none|null|undefined|nan', value, re.I) and kind not in self.KINDS and kind not in ('String', '&str'):
            return False
        return bare(got) == bare(value) or not text and re.sub(r'\s', '', got) == re.sub(r'\s', '', value)

    def cell(self, code):
        """A `run` cell as the page runs it."""
        return self.go([], code, 'look')

    def unread(self, r):
        """Could the language not read the code? Then a course shows a `syntax` line and no `coach` (R81)."""
        return False

    def answers(self, code):
        """What a step of a project gives: (its output, '') or ('', the error) (tests/lib/step_checks.py)."""
        r = self.cell(code)
        return (r['stdout'], '') if r['ok'] else ('', r['error'] or 'it stops')

    def tidy(self, text, ordered=True):
        """What a cell prints, as the page compares it with `expect` (KINDS.cell in book-reader.js)."""
        text = re.sub(r'[ \t]+$', '', text, flags=re.M).rstrip('\n')
        return text if ordered else '\n'.join(sorted(text.split('\n')))

    def repairs(self, lines, at):
        """The ways to repair code whose line `at` is the mistake, when the question gives no `fixed`."""
        return ['\n'.join(lines[:at] + lines[at + 1:])]

    def meet(self, dump):
        """What the code of this book finds there before it starts."""

    def scene(self, w, block, items):
        """More rules for one scene: problems, and how many of its pictures only a reader can check."""
        return [], 0


class Python(Bench):
    track, compiled, says_all, PRINT = 'python', False, True, 'print(%s)'
    KINDS = {**{k: k for k in ('int', 'float', 'str', 'bool', 'list', 'dict', 'tuple', 'set')}, 'text': 'str', 'None': 'NoneType'}
    # Python in the page is one thread in a worker, without programs beside it.
    files = {}              # of a course: name -> text. Each run finds them in its folder, as the page's `setup` leaves them.
    # The SQLite inside the Python of the page is 3.39.0, older than the one here (docs/data/ENGINEERING.md 5).
    TOO_NEW = re.compile(r'\b(string_agg|concat|concat_ws|octet_length|timediff|unistr\w*|jsonb\w*|unixepoch(?=\([^)]*subsec))\s*\(', re.I)
    NAMED = re.compile(r'[\w.]+(?:Error|Exception|Interrupt|Exit)(?::|$)')
    NOT_THERE = re.compile(r'^\s*(?:import|from)\s+(threading|multiprocessing|subprocess|socket|concurrent|tkinter|curses|signal)\b|\b(asyncio\.run)\s*\(', re.M)

    def __init__(self, jobs=4):
        super().__init__(jobs)
        self.name = 'Python ' + sys.version.split()[0]

    def repairs(self, lines, at):
        """A line that should stand four spaces in is the mistake too."""
        return [*super().repairs(lines, at), '\n'.join([*lines[:at], '    ' + lines[at], *lines[at + 1:]])]

    def show(self, names):
        return ['print("@")', *(f'print(type({n}).__name__, {n}, sep="\\t")' for n in names)]

    def cell(self, code):
        m = self.NOT_THERE.search(code)
        return told(False, error=f'{m[1] or m[2]} does not work in the page', ran=False) if m else self.go([], code, 'look')

    def unread(self, r):
        return not r['ran'] and r['error'].startswith(('SyntaxError', 'IndentationError', 'TabError'))

    def answers(self, code):
        """The error in the words of the page: of a message over several lines, the one that names the error (`message` in book-reader.js)."""
        r = self.cell(code)
        lines = [x.strip() for x in r.get('whole', '').split('\n') if x.strip()][-4:]
        return (r['stdout'], '') if r['ok'] else ('', next((x for x in lines if self.NAMED.match(x)), r['error'] or 'it stops'))

    def meet(self, dump):
        self.files = dump.get('files', {})

    def go(self, front, code, how):
        """Twice, with other hashes: the order of a set, an address and a random number are no output for a book."""
        new = self.TOO_NEW.search(code) if 'sqlite3' in '\n'.join([*front, code]) else None
        if new:
            return told(False, error=f'the SQLite of Python in the page is 3.39.0 and has no {new[1]}()', ran=False)
        r = self.once(front, code, how, '1')
        if how != 'read' and r['stdout'] and not r['error'].startswith('no end'):
            again = self.once(front, code, how, '2')
            if again['stdout'] != r['stdout']:
                return told(False, r['stdout'], f"the output changes from run to run: {r['stdout']!r} or {again['stdout']!r}")
        return r

    def once(self, front, code, how, seed):
        self.calls += 1
        head = '\n'.join(front)
        source, before = (head + '\n' if head else '') + code + '\n', len(head.split('\n')) if head else 0
        if how == 'read':
            try:
                compile(source, 'book.py', 'exec')
                return told(True, ran=False)
            except SyntaxError as e:
                return told(False, error=f'SyntaxError: {e.msg}', line=(e.lineno or 0) - before, ran=False)
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / 'book.py').write_text(source, encoding='utf-8', newline='\n')
            home = Path(d) / 'home'         # a program that lists its folder sees the files of the course and nothing else
            home.mkdir()
            for name, text in self.files.items():
                (home / name).write_bytes(text.encode('utf-8'))
            try:
                r = subprocess.run([sys.executable, '-X', 'utf8', '-s', '-P', '../book.py'], cwd=home, capture_output=True, text=True, encoding='utf-8',
                                   errors='replace', timeout=book.RUN_SECONDS, stdin=subprocess.DEVNULL,
                                   env={**{k: v for k, v in os.environ.items() if not k.startswith('PYTHON')}, 'PYTHONHASHSEED': seed})
            except subprocess.TimeoutExpired:
                return told(False, error=f'no end after {book.RUN_SECONDS} s')
        at = [int(x) - before for x in re.findall(r'book\.py", line (\d+)', r.stderr)]
        # `sys.exit(3)` and `sys.exit("no")` leave no traceback here; the page says it like this.
        whole = f'SystemExit: {r.stderr.strip() or r.returncode}' if 0 < r.returncode < 256 and 'File "' not in r.stderr else r.stderr.strip()
        said = whole.split('\n')[-1]
        warned = [] if r.returncode else [(None, x) for x in r.stderr.split('\n') if 'Warning:' in x]
        if not r.returncode and not warned and said and how in ('run', 'check'):
            return told(False, r.stdout, f'it writes {said!r} to stderr, which the page does not show')
        ok = r.returncode == 0 and not (warned and how == 'run')
        return told(ok, r.stdout, said, next((x for x in reversed(at) if x > 0), at[-1] if at else None),
                    ran=not re.match(r'(Syntax|Indentation|Tab)Error', said) or 'Traceback (most' in r.stderr, warnings=warned, whole=whole)


class JavaScript(Bench):
    track, compiled, says_all, PRINT = 'javascript', False, True, 'console.log(%s);'
    KINDS = {**{k: k for k in ('number', 'string', 'boolean', 'array', 'object', 'function', 'undefined', 'null')}, 'text': 'string'}
    NODE_ONLY = re.compile(r'(?<![\w$.\'"`])(require\s*\(|module\.\w|exports\.\w|process\.\w|Buffer\.\w|__dirname\b|__filename\b|global\.\w|setImmediate\s*\()')
    # What the clock and the country of the computer change.
    HERE = re.compile(r'\b(?:Date|Intl|Math\.random|performance|crypto|toLocale\w*)\b')
    AS_PAGE = 'console.error = console.warn = console.info = console.debug = console.log;\n'       # the page shows them all

    def __init__(self, jobs=4):
        super().__init__(jobs)
        self.name = 'node ' + subprocess.run(['node', '--version'], capture_output=True, text=True, check=True).stdout.strip()
        self.page = {}

    def show(self, names):
        return ['console.log("@");', *(f'console.log(({n} === null ? "null" : Array.isArray({n}) ? "array" : typeof {n}) + "\\t", {n});' for n in names)]

    def same(self, got, text):
        return super().same(got, text) or self.as_page(got['stdout']) == self.as_page(text)

    def as_page(self, text):
        """The page shows [1,2] and {"beds":2} where Node shows [ 1, 2 ] and { beds: 2 }: blanks and quote marks do not count there (BJ20)."""
        bare = lambda x: re.sub(r'[ \t]*([\[\]{},:])[ \t]*', r'\1', re.sub(r'["\']', '', x)).strip()
        return '\n'.join(bare(x) if re.search(r'[\[{]', x) else x.rstrip() for x in text.strip().split('\n'))

    def go(self, front, code, how):
        whole = '\n'.join([*front, code])
        m = self.NODE_ONLY.search(whole)
        if m and not re.search(rf'\b(?:function|let|const|var|class)\s+{re.match(r"\w+", m[1])[0]}\b', whole):
            return told(False, error=f"`{re.match(r'[$\w]+', m[1])[0]}` is in Node only: the page has none", ran=False)
        kind = 'cjs'
        r = self.once(front, code, how, kind)
        if not r['ran'] and not r['ok'] and re.search(r'\bawait\b', whole):
            kind = 'mjs'
            r = self.once(front, code, how, kind)
        if how != 'read' and self.HERE.search(whole) and r['stdout']:
            again = self.once(front, code, how, kind, {'TZ': 'Pacific/Kiritimati', 'LANG': 'de_DE.UTF-8', 'LC_ALL': 'de_DE.UTF-8'})
            if again['stdout'] != r['stdout']:
                return told(False, r['stdout'], f"the output changes from run to run, or with the time zone: {r['stdout']!r} or {again['stdout']!r}")
        return r

    def once(self, front, code, how, kind, place=None):
        self.calls += 1
        head = '\n'.join(front)
        before = len(head.split('\n')) if head else 0
        with tempfile.TemporaryDirectory() as d:
            # As a module when it waits at the top, as the page allows; else a plain script, as the page runs it.
            name = 'book.' + kind
            (Path(d) / name).write_text((head + '\n' if head else '') + code + '\n', encoding='utf-8', newline='\n')
            (Path(d) / 'page.cjs').write_text(self.AS_PAGE, encoding='utf-8', newline='\n')
            try:
                r = subprocess.run(['node', *(['--check'] if how == 'read' else ['--require', './page.cjs']), name], cwd=d, capture_output=True, text=True,
                                   encoding='utf-8', errors='replace', timeout=2 * book.RUN_SECONDS, stdin=subprocess.DEVNULL,
                                   env={**os.environ, 'TZ': 'America/Los_Angeles', 'LANG': 'en_US.UTF-8', 'LC_ALL': 'en_US.UTF-8', **(place or {})})
            except subprocess.TimeoutExpired:
                return told(False, error=f'no end after {2 * book.RUN_SECONDS} s')
        said = re.search(r'^(?:Uncaught )?(\w*(?:Error|Exception)\b.*)$', r.stderr, re.M)
        at = [int(x) - before for x in re.findall(r'book\.[cm]js:(\d+)', r.stderr)]
        return told(r.returncode == 0, r.stdout, said.group(1) if said else r.stderr.strip()[:300], next((x for x in at if x > 0), None),
                    ran=not (said and said.group(1).startswith('SyntaxError')) or bool(re.search(r'^\s+at .*book\.[cm]js:\d+', r.stderr, re.M)))

    def cell(self, code):
        if code not in self.page:
            self.look([code])
        got = self.page[code]
        node = self.go([], code, 'look')
        if not got['error'] and 'is in Node only' in node['error']:
            return node
        bare = lambda text: re.sub(r'[\s"\']', '', text)
        if not got['error'] and node['ok'] and bare(got['stdout']) != bare(node['stdout']):
            got = {**got, 'error': f"the page shows {got['stdout']!r}, because it stops at the last line; Node goes on and shows {node['stdout']!r}. "
                                   'Wait for it with `await`'}
        return told(not got['error'], got['stdout'], got['error'])

    def look(self, codes):
        r = subprocess.run(['node', 'tests/lib/book_js.mjs'], cwd=ROOT, input=json.dumps(codes).encode(), capture_output=True)
        if r.returncode:
            raise SystemExit('book_gate: tests/lib/book_js.mjs: ' + r.stderr.decode('utf-8', 'replace')[-400:])
        self.page.update(zip(codes, json.loads(r.stdout)))


def js_number(v):
    """A number as JavaScript writes it, which is what the page shows: 3.0 is 3, 1e-07 is 1e-7."""
    if isinstance(v, float) and v.is_integer() and abs(v) < 1e21:
        return str(int(v))
    return re.sub(r'e([+-])0*(\d)', r'e\1\2', repr(v))


class Sql(Bench):
    track, compiled, says_all = 'sql', False, True
    RULER = re.compile(r'\s*-+(?:\+-+)*\s*')
    WRITTEN = re.compile(r'\b(?:near "([^"\n]+)"|(?:no such \w+|ambiguous column name|unrecognized token|misuse of \w+): "?([^"\n]+))')

    def __init__(self, jobs=4):
        super().__init__(jobs)
        self.name = 'SQLite ' + sqlite3.sqlite_version
        text = (ROOT / 'src' / 'index.template.html').read_text(encoding='utf-8')
        self.site = self.tables = '\n'.join(re.search(rf'\bconst {n} = `([^`]*)`', text).group(1) for n in ('SCHEMA_SQL', 'SEED_SQL'))

    def meet(self, dump):
        self.site = self.tables + '\n' + dump['page'].get('world', '')

    def unread(self, r):
        # The three messages of its reader. All others are about what it could read, such as a name that is not there.
        return r['error'].startswith(('near "', 'incomplete input', 'unrecognized token'))

    @staticmethod
    def shown(v):
        return 'NULL' if v is None else js_number(v) if isinstance(v, (int, float)) else str(v)

    @staticmethod
    def statements(code):
        """[(first line, text)], cut at each `;` that ends a statement, as SQLite sees it."""
        out, now, first = [], '', 1
        for n, line in enumerate(code.split('\n'), 1):
            for part in re.findall(r'[^;]*;|[^;]+$', line):
                if not now.strip():
                    now, first = '', n
                now += part
                if sqlite3.complete_statement(now):
                    out.append((first, now))
                    now = ''
            now += '\n' if now else ''
        return [s for s in [*out, (first, now)] if re.sub(r'--[^\n]*|/\*.*?\*/|[\s;]', '', s[1], flags=re.S)]

    def go(self, front, code, how):
        self.calls += 1
        db, sets = sqlite3.connect(':memory:', isolation_level=None), []
        try:
            db.executescript(self.site)
            for text in front:
                db.executescript(text)
            for first, text in self.statements(code):
                try:
                    if how == 'read':
                        db.execute('EXPLAIN ' + text)
                    if how == 'read' and not re.match(r'\s*CREATE\b', text, re.I):
                        continue
                    got = db.execute(text)
                    rows = got.fetchall()
                except (sqlite3.Error, sqlite3.Warning) as e:
                    said, lines = str(e), text.split('\n')
                    m = self.WRITTEN.search(said)       # SQLite names a word, not a line
                    word = (m[1] or m[2]).split('.')[-1] if m else ''
                    seen = [k for k, x in enumerate(lines) if x.strip()]
                    hit = [k for k in seen if word and re.search(rf'(?<!\w){re.escape(word)}(?!\w)', re.sub(r'--.*', '', lines[k]), re.I)]
                    # "near X": the parser stopped there, so at the last X that everything before it can lead to.
                    at = next((k for k in hit if said.startswith('near') and self.stops(db, lines, k, said)), hit[0] if hit else seen[-1])
                    return told(False, self.text(sets), said, first + at, ran=how != 'read', sets=sets)
                if got.description and how != 'read':
                    sets.append(([c[0] for c in got.description], rows))
        except sqlite3.Error as e:
            return told(False, '', 'the code in front stops: ' + str(e), None)
        finally:
            db.close()
        return told(True, self.text(sets), sets=sets, ran=how != 'read')

    @staticmethod
    def stops(db, lines, k, said):
        """Does the message stay the same when nothing stands below line k?"""
        try:
            db.execute('EXPLAIN ' + '\n'.join(lines[:k + 1]))
        except sqlite3.Error as e:
            return str(e) == said
        return False

    def text(self, sets):
        return '\n'.join(' | '.join(map(self.shown, r)) for _, rows in sets for r in rows)

    def drawn(self, text):
        """(the names of the columns or None, the rows) of an `output`. A ruler under its first line makes that a head."""
        cells = lambda line: [x.strip() for x in line.split('|')]
        lines = [x for x in text.split('\n') if x.strip()]
        head = len(lines) > 1 and self.RULER.fullmatch(lines[1]) is not None
        return (cells(lines[0]) if head else None), [cells(x) for x in lines[2 if head else 0:]]

    def same(self, got, text):
        # The rows themselves: a row of one empty text leaves no line, and a value may hold a `|`.
        head, rows = self.drawn(text)
        sets = got.get('sets') or []
        return rows == [[self.shown(v).strip() for v in r] for _, s in sets for r in s] and (head is None or len(sets) == 1 and head == sets[0][0])

    def repairs(self, lines, at):
        """One question stands on several lines, so its mistake can also be a line in the wrong place."""
        bare = [x.rstrip().removesuffix(';') for x in lines]
        rest = bare[:at] + bare[at + 1:]
        return super().repairs(lines, at) + ['\n'.join([*rest[:k], bare[at], *rest[k:]]) + ';' for k in range(len(lines)) if k != at]

    def scene(self, w, block, items):
        """R106: the rows of a table of the page are its rows, and `result` at the end is what the block gives."""
        bad, by_hand = [], 0
        front = [i['code'] for i in items if block and i['id'] in block['uses']]
        tables = [(k, p) for k, s in enumerate(w['d']['steps'], 1) for p in s['parts'] if p['k'] == 'table']
        db = sqlite3.connect(':memory:')
        try:
            for text in (self.site, *front):
                db.executescript(text)
            known = {n.lower() for (n,) in db.execute("SELECT name FROM sqlite_master WHERE type IN ('table', 'view')")}
            for k, p in tables:
                if p['name'].lower() not in known:
                    by_hand += not (block and p['name'] == 'result')
                    continue
                try:
                    there = [[self.shown(v) for v in r] for r in db.execute(f'SELECT {", ".join(p["cols"])} FROM {p["name"]}')]
                except sqlite3.Error as e:
                    bad.append(f'step {k}: {e}')
                    continue
                bad += [f'step {k}: {p["name"]} has no row {" | ".join(map(self.shown, r))}' for r in p['rows'] if [*map(self.shown, r)] not in there]
        finally:
            db.close()
        last = next((p for p in w['d']['steps'][-1]['parts'] if p['k'] == 'table' and p['name'] == 'result'), None)
        if block and last:
            want = [[self.shown(v) for v in r] for r in last['rows']]
            got = self.drawn(block['output'] or '')[1]
            if want != got:
                bad.append(f'`result` holds {want}, the block {block["id"]} gives {got}')
        return bad, by_hand


class Compiled(Bench):
    """Rust, CUDA and HIP. `backend` is a compiler here, Compiler Explorer, or the recorded results."""

    def ask(self, backend, source, flags):
        res = gate.run_compile(backend, self.cache, source, flags)
        self.asked.append((source, flags, res))
        if res['timed_out']:
            raise SystemExit(f'book_gate: {self.track}: ' + (res['stderr'][:200] or 'the compiler ran out of time'))
        return res


class LocalRust:
    cid = 'local-rustc'
    calls = 0

    def version(self):
        try:
            return subprocess.run(['rustc', '--version'], capture_output=True, text=True, check=True).stdout.strip()
        except FileNotFoundError:
            raise SystemExit('book_gate: rustc not found (use --godbolt locally)') from None

    def compile(self, source, flags):
        self.calls += 1
        with tempfile.TemporaryDirectory() as d:
            src, exe = Path(d) / 'book.rs', Path(d) / 'book.exe'
            src.write_text(source, encoding='utf-8', newline='\n')
            text = dict(capture_output=True, encoding='utf-8', errors='replace')
            c = subprocess.run(['rustc', *(f for f in flags if f != book.RUN), '-o', str(exe), str(src)], **text)
            out = {'ok': c.returncode == 0, 'stderr': c.stderr, 'timed_out': False}
            if out['ok'] and book.RUN in flags:
                try:
                    r = subprocess.run([str(exe)], timeout=2 * book.RUN_SECONDS, stdin=subprocess.DEVNULL, **text)
                    out.update(code=r.returncode, stdout=r.stdout, run_stderr=r.stderr[:2000])
                except subprocess.TimeoutExpired:
                    out.update(code=-1, stdout='', run_stderr=f'no end after {2 * book.RUN_SECONDS} s')
        return out


class GodboltRust(book.GodboltRunner):
    def __init__(self):
        super().__init__('cpp')
        self.track, self.lang, self.cid, self.cache_cid = 'rust', 'rust', 'r1990', 'r1990'


class Rust(Compiled):
    track, PRINT = 'rust', 'println!("{:?}", %s);'
    EDITION = ['--edition', '2024']
    STRICT = ['-D', 'warnings', '-A', 'unused_variables', '-A', 'dead_code', '-A', 'unused_assignments']
    MAIN = re.compile(r'^\s*(?:pub\s+)?(?:async\s+)?fn\s+main\s*\(', re.M)
    # Code that stands beside `main`. A `given` such as `let jars = 3;` goes in it.
    ITEM = re.compile(r'\s*(?://.*\n\s*)*(?:#!?\[|(?:pub|fn|struct|enum|impl|trait|use|const|static|mod|type|unsafe|async|macro_rules!)(?!\w))')
    DIAGNOSTIC = re.compile(r'^(?:<source>:[\d:]+: )?(error|warning)(?:\[(E\d+)\])?: (.*)$', re.M)
    # For `body async`: the runtime that its page never shows. Enough for futures that are ready at once.
    RUNTIME = '''fn block_on<F: std::future::Future>(f: F) -> F::Output {
    let mut f = std::pin::pin!(f);
    let mut cx = std::task::Context::from_waker(std::task::Waker::noop());
    loop {
        if let std::task::Poll::Ready(v) = f.as_mut().poll(&mut cx) { return v; }
        std::thread::yield_now();
    }
}'''

    def __init__(self, args, recorded):
        super().__init__(1 if args.godbolt else args.jobs)
        self.backend = recorded or (GodboltRust() if args.godbolt else LocalRust())
        self.cache, self.asked = gate.Cache(None if recorded else args.cache), []
        self.name = 'recorded results' if recorded else self.backend.version().split('\n')[0]

    def go(self, front, code, how, waits=False):
        whole = self.MAIN.search(code)
        above = [f for f in front if self.ITEM.match(f) and not re.search(r'^let\b', f, re.M)]
        start = [] if whole or how == 'item' else [self.RUNTIME, 'async fn page() {'] if waits else ['fn main() {']
        head = [*above, *start, *(f for f in front if f not in above)]
        tail = [] if whole else ['fn main() {}'] if how == 'item' else ['}', 'fn main() {', 'block_on(page());', '}'] if waits else ['}']
        if not whole and how in ('run', 'look'):
            tail.insert(-1, f'print!("{ENDS}");')
        source = '\n'.join([*head, code, *tail, ''])
        before = len('\n'.join(head).split('\n')) if head else 0
        flags = [*self.EDITION, *(self.STRICT if how in ('run', 'check', 'item') else []), *([book.RUN] if how in ('run', 'look') else [])]
        res = self.ask(self.backend, source, flags)
        text = book.ANSI_RE.sub('', res['stderr'])
        said = []
        for m in self.DIAGNOSTIC.finditer(text):
            at = re.compile(r'^\s*--> .*?:(\d+):\d+', re.M).search(text, m.end())
            said.append((m[1], int(at[1]) - before if at else None, m[3], m[2] or ''))
        warnings = [(line, x) for kind, line, x, _ in said if kind == 'warning' and line is not None]
        if not res['ok']:
            line, error, number = next(((line, x, e) for kind, line, x, e in said if kind == 'error'), (None, text.strip()[:300], ''))
            return told(False, error=error, line=line, ran=False, warnings=warnings, number=number)
        if book.RUN not in flags:
            return told(True, ran=False, warnings=warnings)
        out, panic = res['stdout'].removesuffix(ENDS), res['run_stderr'].strip()
        at = re.search(r'panicked at .*?:(\d+):\d+:\n?', panic)
        return told(res['code'] == 0, out, (panic[at.end():] if at else panic).split('\nnote: ')[0][:400], int(at[1]) - before if at else None, warnings=warnings)


class Gpu(Compiled):
    PRINT = 'std::cout << std::boolalpha << %s << "\\n";'
    # Code that stands on its own in a file: functions, types, macros and constants. The rest goes in a function.
    OWN_FILE = re.compile(r'^\s*(?:#|(?:template|struct|class|enum|using|typedef|constexpr|static|inline|__\w+__)\b)')
    ON_CARD = re.compile(r'\b(?:threadIdx|blockIdx|blockDim|gridDim|wmma::|__\w+(?:__|_sync)?\s*\(|atomic[A-Z]\w+|cg::\w+)')
    LAUNCH = re.compile(r'(\w+(?:<[^<>;]*>)?)\s*<<<([^;]*?)>>>\s*(\([^;]*\));')

    def __init__(self, args, recorded):
        super().__init__(1 if args.godbolt else args.jobs)
        self.backend = recorded or (gate.GodboltBackend(self.track) if args.godbolt else gate.LocalBackend(self.track))
        self.on_cpu = recorded or (book.GodboltRunner('cpp') if args.godbolt else book.LocalRunner('cpp'))
        self.cache, self.asked = gate.Cache(None if recorded else args.cache), []
        self.name = 'recorded results' if recorded else ' '.join(self.backend.version().split('\n')[0 if args.godbolt else self.VERSION_AT].split())
        self.crew = (ROOT / 'tests' / 'lib' / 'gpu_on_cpu.h').read_text(encoding='utf-8').replace('\r\n', '\n')

    @classmethod
    def chunks(cls, text):
        """Top-level pieces: lines up to one that closes every brace and ends in `;` or `}`, or a line with `#`."""
        out, now, depth = [], [], 0
        for line in text.split('\n'):
            now.append(line)
            bare = re.sub(r'"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])\'|//.*', '', line)
            depth += bare.count('{') - bare.count('}')
            if depth <= 0 and (re.search(r'[;}]\s*$', bare) or bare.lstrip().startswith('#')):
                out.append('\n'.join(now))
                now, depth = [], 0
        return [x for x in [*out, '\n'.join(now)] if x.strip()]

    def body(self, front, code, how):
        """The file without its headers: `front` where it belongs, and `code` with a #line in front of it."""
        parts = [c for f in front for c in self.chunks(f)]
        above = [c for c in parts if self.OWN_FILE.match(c) or book.ITEM_RE.search(c)]
        inside = [c for c in parts if c not in above]
        mark, after = '#line 1 "book"\n' + code, '#line 1 "after"'
        if book.MAIN_RE.search(code) or how == 'item' or book.ITEM_RE.search(code) and not self.LAUNCH.search(re.sub(r'(?s)\{.*\}', '{}', code)):
            return '\n'.join([*above, *inside, mark, ''])
        card = self.ON_CARD.search(code) and '<<<' not in code
        return '\n'.join([*above, '__global__ void in_a_kernel() {' if card else 'int main() {', *inside, mark, after, '}', ''])

    def go(self, front, code, how):
        rest = self.body(front, code, how)
        flags = gate.FLAGS[self.track]
        if how in ('run', 'check', 'item'):
            flags = flags + gate.STRICT_EXTRA.get(self.track, [])
        else:       # a book shows this one as the warning that it is: a mask of 64 lanes in 32 bits
            flags = [f.replace('-Werror=shorten', '-Wshorten') for f in flags]
        # The CUDA book leaves `using namespace nvcuda;` out, and says so. The HIP book needs one header more (H-25).
        more = ['hip/hip_cooperative_groups.h'] if self.track == 'hip' and 'cooperative_groups' in rest else []
        tiles = ['using namespace nvcuda;'] if self.track == 'cuda' and 'wmma::' in rest else []
        head = '\n'.join([*(f'#include <{h}>' for h in gate.HEADERS[self.track] + more), *tiles, gate.PRELUDE.get(self.track, '')])
        res = self.ask(self.backend, f'{head}\n{rest}', flags)
        text = book.ANSI_RE.sub('', res['stderr'])
        said = [(m[2], int(m[1]), m[3]) for m in self.DIAGNOSTIC.finditer(text)]
        warnings = [(line, x) for kind, line, x in said if kind == 'warning']
        if not res['ok']:
            line, error = next(((line, x) for kind, line, x in said if kind == 'error'), (None, None))
            if error is None:
                error = next((x.strip() for x in text.split('\n') if 'error' in x), text.strip()[:300])
            return told(False, error=error, line=line, ran=False, warnings=warnings)
        if how not in ('run', 'look') or not re.search(r'\bmain\s*\(', rest):
            return told(True, ran=False, warnings=warnings)
        # The GPU compiler has seen this line. Here the stand-in is the runtime; the empty line keeps the numbers.
        rest = re.sub(r'(?m)^[ \t]*#[ \t]*include[ \t]*<(?:cuda_runtime|hip/hip_runtime)\.h>[ \t]*$', '', rest)
        out, together = [], int(bool(re.search(r'\b__(?:syncthreads|shfl|ballot|any|all|reduce|match|activemask)', rest)))
        for order in ('', '#define GPU_BACKWARDS\n', '#define GPU_ALONE\n'):
            source = (order + f'#define API(x) {self.track}##x\n#define WARP_SIZE {self.WARP}\n#define GPU_TOGETHER {together}\n' + self.crew
                      + '\n'.join(f'#include <{h}>' for h in gate.HEADERS_CPP) + '\n' + gate.PRELUDE.get(self.track, '') + '\n'
                      + self.LAUNCH.sub(r'on_cpu::look\3, on_cpu::launch([&] { \1\3; }, \2);', rest))
            res = self.ask(self.on_cpu, source, ['-std=c++17', '-O1', '-g', '-pthread', '-w', '-fsanitize=address,undefined', '-fno-sanitize-recover=all', book.RUN])
            if not res['ok']:
                why = next(iter(book.diagnostics(res, 'error')), res['stderr'].strip()[:300])
                return told(False, error=f'tests/lib/gpu_on_cpu.h cannot run this, so the book cannot show an output for it: {why}', ran=False)
            if res['code'] != 0:
                why = res['run_stderr'].strip().lstrip('=').strip()
                return told(False, res['stdout'], 'the CPU uses the memory of the card, or managed memory before it waits' if 'use-after-poison' in why else why[:300], warnings=warnings)
            out.append(res['stdout'])
        if out[0] != out[1]:
            return told(False, out[0], f'the output depends on which thread goes first: {out[0]!r} or {out[1]!r}')
        if out[0] != out[2]:
            return told(False, out[0], f'threads read what others write at the same time, with no barrier or atomic between them: {out[0]!r} or {out[2]!r}')
        return told(True, out[0], warnings=warnings)


class Cuda(Gpu):
    track, VERSION_AT, WARP = 'cuda', -2, 32
    DIAGNOSTIC = re.compile(r'^"?book"?\((\d+)\): (?:catastrophic )?(error|warning)[^:]*: (.*)$', re.M)


class Hip(Gpu):
    track, VERSION_AT, WARP = 'hip', 0, 64
    DIAGNOSTIC = re.compile(r'^(?:<source>:)?book:(\d+):\d+: (?:fatal )?(error|warning): (.*)$', re.M)


def bench_for(track, args, recorded):
    if track in ('python', 'sql', 'javascript'):
        return {'python': Python, 'sql': Sql, 'javascript': JavaScript}[track](args.jobs)
    return {'rust': Rust, 'cuda': Cuda, 'hip': Hip}[track](args, recorded)


def by_lang(dump, lang):
    """The part of a course in one of its languages, in the shape of the book of a track. The files and the tables stay."""
    return {**dump, 'track': lang, 'book': dump['track'], **{part: [x for x in dump[part] if x['lang'] == lang] for part in ('blocks', 'widgets', 'items', 'glossary')}}


# ------------------------------------------------------------------ rules

in_words = lambda text: ' '.join(str(text).split())
in_lines = lambda text: '\n'.join(in_words(x) for x in str(text).strip().split('\n'))
# How `accept` may differ from what is printed: quote marks, and spaces at a comma, a bracket or an operator.
plain = lambda text: re.sub(r"""\s*([^\w\s.])\s*""", r'\1', re.sub(r"""["'`]""", '', ' '.join(str(text).split())))


def prints(bench, front, code, want, *, go=None):
    """None, or why `code` does not print `want`."""
    r = (go or bench.go)(front, code, 'run')
    if not r['ok']:
        return f"stops: {r['error']}"
    if want is not None and not bench.same(r, want):
        return f"prints {r['stdout']!r}, the book says {want!r}"
    return None


def stands(bench, front, code, item=False):
    """None, or why `code` is not good code by itself."""
    r = bench.go(front, code, 'item' if item and bench.compiled else 'check')
    return None if r['ok'] else f"{'does not compile' if bench.compiled else 'stops'}: {r['error']}"


def block_rule(bench, b, items):
    front, code = [i['code'] for i in items if i['id'] in b['uses']], b['code']
    if b.get('async'):
        go = lambda front, code, how: bench.go(front, code, how, True)
    else:
        go = bench.go
    if b['warn'] and b['kind'] != 'danger':
        r = go(front, code, 'look' if b['output'] is not None else 'read')
        if not r['ok'] or not any(b['warn'] in x for _, x in r['warnings']):
            return f"stops: {r['error']}" if not r['ok'] else f"no warning with {b['warn']!r}; got {[x for _, x in r['warnings']][:3]}"
        return f"prints {r['stdout']!r}, the book says {b['output']!r}" if b['output'] is not None and not bench.same(r, b['output']) else None
    if b['error']:
        r = go(front, code, 'look')
        if r['ok']:
            return 'runs to its end, but must not'
        # Rust: `E0384 cannot assign twice` names the number too.
        if b['error'] not in r['error'] and b['error'] not in f"{r.get('number')} {r['error']}":
            return f"the message is {r['error']!r}, without {b['error']!r}"
        if b['output'] is not None and not (r['ran'] and bench.same(r, b['output'])):
            return f"prints {r['stdout']!r} before it stops, the book says {b['output']!r}" if r['ran'] else \
                'is refused before it runs, so it prints nothing: take the `output` out'
        return f"prints {r['stdout']!r} before it stops, and the book does not show it" if b['output'] is None and r['stdout'].strip() else None
    if b['kind'] == 'danger':
        r = bench.go(front, code, 'read')
        if not r['ok']:
            return f"is no good code: {r['error']}"
        return None if not b['warn'] or any(b['warn'] in x for _, x in r['warnings']) else \
            f"no warning with {b['warn']!r}; got {[x for _, x in r['warnings']][:3]}"
    if b['kind'] == 'item' and bench.compiled:
        return stands(bench, front, code, True)
    if b['output'] is not None:
        return prints(bench, front, code, b['output'], go=go)
    r = go(front, code, 'check')
    if not r['ok']:
        return f"{'does not compile' if bench.compiled else 'stops'}: {r['error']}"
    return f"prints {r['stdout']!r}, and the book does not show it" if bench.says_all and r['stdout'].strip() else None


def scene_rule(bench, w, b, items):
    """B49: the boxes of the last step hold what the variables hold at the end of the block."""
    more, _ = bench.scene(w, b, items)
    if more or not b:
        return '; '.join(more) or None
    boxes = [p for p in w['d']['steps'][-1]['parts'] if p['k'] == 'box' and not {'gone', 'moved'} & set(p['marks']) and p['value'] != '?']
    if not boxes:
        return None
    if b['kind'] == 'item' or b['error'] or b['kind'] == 'danger':
        return f"its boxes need a block that runs; {b['id']} does not"
    code, show = b['code'], '\n'.join(bench.show([p['name'] for p in boxes]))
    if bench.compiled and re.search(r'\bmain\s*\(', code):
        end = code.rfind('}')
        code = code[:end] + show + '\n' + code[end:]
    else:
        code += '\n' + show
    r = bench.go([i['code'] for i in items if i['id'] in b['uses']], code, 'look')
    if not r['ok']:
        return f"the last step has a box that is no variable at the end of the block: {r['error']}"
    got = r['stdout'].rstrip('\n').split('\n')[-len(boxes):]
    return '; '.join(f"{p['name']} is {' '.join(g.split())}, the box says {p['type']} {p['value']}" for p, g in zip(boxes, got)
                     if not bench.holds(g, p['value'], p['type'])) or None


def typed_by_readers(book):
    """{section/cell: {what somebody typed: how the reply starts}}, as for the cells of C++ (tests/lib/book_cells.mjs)."""
    f = ROOT / 'tests' / 'fixtures' / f'book_replies.{book}.json'
    return json.loads(f.read_text(encoding='utf-8')) if f.is_file() else {}


def cell_rules(bench, w):
    """B48, R81, R83. (name, rule) for each program of one cell."""
    d, name = w['d'], f"{w['section']}/{w['id']}"
    if 'checks' in d:           # a step of a guided project: its checks judge what it gives (docs/data/ENGINEERING.md 11)
        yield from step_checks.proofs(w, bench.answers, typed_by_readers(bench.book).get(name, {}))
    elif d['form'] == 'vary':
        for r in w['runs']:
            yield f'{name} at {r["code"].split(";")[0]!r}', lambda r=r: prints(bench, [], r['code'], r['output'])
    elif d['form'] == 'run':
        start, want = '\n'.join(d['code']), '\n'.join(d['expect'])

        # Code that cannot be read: in a course a `coach` line says nothing about it, and `syntax` does.
        coached = lambda r, code: next((say for rx, say, *slip in d.get('coach', []) if (bench.book == bench.track or bool(slip) == bench.unread(r)) and re.search(rx, code)), '')
        fits = lambda r: r['ok'] and bench.tidy(r['stdout'], d.get('ordered', True)) == bench.tidy(want, d.get('ordered', True))

        def first():
            r = bench.cell(start)
            if r['error'].startswith('no end') or r['error'] == 'interrupted':
                return 'the starting code never ends'
            if d['expect']:
                return 'it does the task already' if fits(r) else None
            return None if r['ok'] else f"stops: {r['error']}"

        def does(what, code):
            r = bench.cell(code)
            if fits(r):
                lack = step_checks.lacking(d, code, bench.track)
                return lack and f'{what} is refused by `needs`: {lack!r}'
            return f"{what} stops: {r['error']}" if not r['ok'] else f"{what} prints {r['stdout']!r}, `expect` says {want!r}"

        def shown(say):
            """Is there a `reject` that gets this reply?"""
            return any(say == (step_checks.lacking(d, code, bench.track) if fits(r) else bench.unread(r) and coached(r, code)) for code in w.get('reject', []) for r in [bench.cell(code)])
        yield name, first
        if d['expect']:
            yield name + ' key', lambda: does('the key', w['key'])
        for k, code in enumerate(w.get('accept', []), 1):
            yield f'{name} accept {k}', lambda k=k, code=code: does(f'accept {k}', code)
        for k, code in enumerate(w.get('reject', []), 1):
            yield f'{name} reject {k}', lambda k=k, code=code: f'reject {k} does the task: {code!r}' if fits(bench.cell(code)) and not step_checks.lacking(d, code, bench.track) else None
        for key, says in (('needs', [x[1] for x in d.get('needs', ['', []])[1]]), ('syntax', [x[1] for x in d.get('coach', []) if len(x) > 2])):
            for k, say in enumerate(says, 1):
                yield f'{name} {key} {k}', lambda key=key, say=say: None if shown(say) else step_checks.NOT_SHOWN % (key, say)

        def reply(code, starts):
            """What the reader sees (KINDS.cell in book-reader.js): Yes, what `needs` says, a coach line, the error, or `miss`."""
            r = bench.cell(code)
            got = step_checks.lacking(d, code, bench.track) or 'Yes' if fits(r) else coached(r, code) or (d.get('miss', '') if r['ok'] else r['error'])
            return None if got.startswith(starts) else f'[R81] {code!r} must get {starts!r}, got: {got!r}'
        for k, (code, starts) in enumerate(typed_by_readers(bench.book).get(name, {}).items() if d['expect'] else (), 1):    # not `want`: `fits` reads that
            yield f'{name} typed {k}', lambda code=code, starts=starts: reply(code, starts)
    else:
        given = ['\n'.join(d['given'])] if d['given'] else []
        for k, code in enumerate([d['key'], *d['accept']]):
            at = f'{name} {"key" if k == 0 else f"accept {k}"}'
            if 'out' in d:
                yield at, lambda code=code: prints(bench, given, code, d['out'])
            elif d['ctx']['kind'] == 'item':
                yield at, lambda code=code: stands(bench, given, code, True)
            else:
                yield at, lambda code=code: inside(bench, given, d['ctx']['sig'], code)


def inside(bench, given, sig, code):
    if not given and sig in ('main()', 'void _q()'):
        return stands(bench, [], code)
    # A Rust answer with `.await` stands in an async function: the task says so, and the page grades the line alone.
    waits = 'async ' if bench.track == 'rust' and re.search(r'\.await\b', code) else ''
    head = f'{waits}fn {sig} {{' if bench.track == 'rust' else f'{sig} {{'
    # A given may name a path first: `use std::rc::Rc;` stays outside, the `let` lines below it do not.
    if bench.track == 'rust':
        given = [x for g in given for x in re.split(r'\n(?=let\b)', g)]
    # In Rust a `let` stands inside a function only, so a given such as `let crabs = 6;` goes in with the answer.
    boxes = [g for g in given if bench.track == 'rust' and not bench.ITEM.match(g)]
    lines = '\n'.join([*(g for g in given if g not in boxes), head, *boxes, code, '}'])
    return stands(bench, [], lines, True)


def anatomy_rule(bench, w, items):
    front, code = [i['code'] for i in items if i['id'] in w['uses']] + ([w['given']] if w['given'] else []), '\n'.join(w['d']['code'])
    if w['because']:
        r = bench.go(front, code, 'look')
        return '`because: fragment` on code that is whole: take it out' if r['ok'] else None
    r = bench.go(front, code, 'check')
    return None if r['ok'] else f"is no good code: {r['error']}"


NUMBERS = 'zero one two three four five six seven eight nine ten eleven twelve'.split()


def also_problem(item, shows):
    """`also` is right in other words, and nobody can run words. But a number in it must be one of the answer, and the bare output is `accept` (R95)."""
    numbers = lambda text: {str(NUMBERS.index(x)) if x in NUMBERS else x for x in re.findall(r'[-+]?\d+(?:\.\d+)?|[a-z]+', text.lower()) if x in NUMBERS or not x.isalpha()}
    for x, _ in item.get('also', []):
        if plain(x) == plain(shows):
            return f'`also` {x!r} is the output itself: that is `accept`'
        if numbers(x) - numbers(shows):
            return f'`also` {x!r} has a number that is not in the answer {shows!r}'
    return None


def item_rules(bench, row):
    """B46, B47 and the fills of R110."""
    it, front = row['item'], [row['given']] if row['given'] else []
    name, code = it['id'], '\n'.join(it.get('code', []))
    if row['kind'] == 'predict':
        # `hat ⏎ coat` in an option: then the lines count, and not only the words.
        lines = in_lines if any('\n' in o['text'] for o in it.get('options', [])) else in_words
        quiet = lambda text: lines(bench.as_page(text))

        def predict():
            said = quiet(it['expect'] if 'expect' in it else next(o['text'] for o in it['options'] if o.get('ok')))
            if row.get('asks'):
                return asked(said)
            fails = 'options' in it and re.search(r'error\b|not compile|\bpanic|\bstops\b', said, re.I)
            r = bench.go(front, code, 'look' if fails else 'run')
            shows = quiet(r['stdout'])
            named = re.search(r'\b[A-Z]\w*Error\b', said)
            if fails and not r['ok'] and (r['error'].startswith('no end') or named and named[0] not in r['error']):
                return f"it stops with {r['error']!r}, the answer is {said!r}"
            if fails and not r['ok'] or r['ok'] and bench.same(r, it.get('expect', '')):
                pass
            elif not r['ok']:
                return f"stops: {r['error']}"
            elif shows != said and (shows or not said.startswith('Nothing')):
                return f"prints {r['stdout']!r}, the answer is {said!r}"
            wrong = [o['text'] for o in it.get('options', []) if not o.get('ok') and r['ok'] and quiet(o['text']) == shows]
            if wrong:
                return f'the wrong option {wrong[0]!r} is what it prints'
            odd = [x for x in it.get('accept', []) if (plain(x) != plain(shows) if shows else re.search(r'\d', x))]
            return f'`accept` {odd[0]!r} is not what it prints: {shows!r}' if odd else also_problem(it, shows)

        def asked(said):
            """`asks: rows` is how many rows come back, `asks: columns` their names."""
            r = bench.go(front, code, 'run')
            if not r['ok'] or len(r['sets']) != 1:
                return f"stops: {r['error']}" if not r['ok'] else f"gives {len(r['sets'])} answers, must be one"
            cols, rows = r['sets'][0]
            real = str(len(rows)) if row['asks'] == 'rows' else ', '.join(cols)
            bare = lambda x: re.sub(r'rows?$', '', re.sub(r'[\s`]', '', x)) if row['asks'] == 'rows' else re.sub(r'[\s`]', '', x)
            same = lambda x: bare(x) == bare(real)
            if not same(said):
                return f'its {row["asks"]}: {real!r}, the answer is {said!r}'
            odd = [o['text'] for o in it.get('options', []) if not o.get('ok') and same(o['text'])] + [x for x in it.get('accept', []) if not same(x)]
            return f'{odd[0]!r} is on the wrong side: the {row["asks"]} are {real!r}' if odd else also_problem(it, real)
        yield name, predict
    elif row['kind'] == 'fill':
        def fill():
            fills, seen = [[]], []
            for b in it['blanks']:
                fills = [f + [x] for f in fills for x in b['accept']]
            for f in fills:
                text = re.sub(r'\[\[(\d)\]\]', lambda m: f[int(m.group(1)) - 1], code)
                r = bench.go(front, text, 'look' if bench.says_all else 'check')
                if not r['ok']:
                    return f"with {', '.join(f)} it {'does not compile' if bench.compiled else 'stops'}: {r['error']}"
                if row.get('output') and not bench.same(r if r['ran'] else bench.go(front, text, 'run'), row['output']):
                    return f"with {', '.join(f)} it prints {r['stdout']!r}, the question says {row['output']!r}"
                if bench.says_all and not row.get('output') and r['stdout'].strip() and re.search(r'\b(?:shows?|prints?|screen)\b', it['prompt']):
                    return f"the prompt says what the program shows, and nothing checks it: add `output:` ({r['stdout']!r})"
                seen.append(r['stdout'].rstrip())
                if seen[-1] != seen[0]:
                    return f"with {', '.join(f)} it prints {seen[-1]!r}, with {', '.join(fills[0])} {seen[0]!r}"
            return None
        yield name, fill
    elif row['kind'] == 'spot':
        lines, at, why = it['code'], it['answer'] - 1, row['because']
        # `fixed` stands on the line of its key, so the spaces in front of it are those of the old line.
        repaired = (['\n'.join([*lines[:at], re.match(r'\s*', lines[at])[0] + it['fix'].lstrip(), *lines[at + 1:]])] if it['fix']
                    else bench.repairs(lines, at))

        def spot():
            r = bench.go(front, code, 'look' if why != 'danger' else 'read')
            if not why:
                # Something missing at the end of a line is reported where the next one starts.
                near = next((k for k in range(at + 2, len(lines) + 1) if lines[k - 1].strip()), at + 1) if not r['ran'] else at + 1
                if r['ok']:
                    return 'runs, so no line is a mistake'
                if r['line'] not in (at + 1, near):
                    return f"the first error is on line {r['line']}, not {at + 1}: {r['error']} (`because: stops elsewhere` says so)"
            elif why == 'endless':
                if not r['error'].startswith(('no end', 'interrupted')):
                    return 'it ends' + (f": {r['error']}" if r['error'] else '')
            elif why == 'stops elsewhere':
                if r['ok'] or r['line'] == at + 1:
                    return 'runs, so no line is a mistake' if r['ok'] else 'it stops at that line: take `because` out'
            elif not r['ok']:
                return f"stops: {r['error']}"
            elif why == 'warning' and not any(line == at + 1 for line, _ in r['warnings']):
                return f"no warning on line {at + 1}; got {r['warnings'][:3]}"
            for text in repaired:
                good = bench.go(front, text, 'run' if why == 'wrong result' or row.get('output') or bench.says_all else 'check')
                if good['ok']:
                    break
            else:
                return f"{'corrected' if it['fix'] else 'without its line, and without a `fixed`,'} it stops: {good['error']}"
            if row.get('output') and not bench.same(good, row['output']):
                return f"corrected it prints {good['stdout']!r}, the question says {row['output']!r}"
            return 'prints the same with and without the mistake' if why == 'wrong result' and book.same(good['stdout'], r['stdout']) else None
        yield name, spot


def glossary_rule(bench, e):
    """B25 and B45: the example is good code, `name = expr   // value` holds that value, and a line that prints says what."""
    front, code = [e['given']] if e['given'] else [], e['example']
    if e.get('error'):
        return block_rule(bench, {'uses': [], 'code': code, 'warn': None, 'error': e['error'], 'output': None, 'kind': e['kind']}, []) if not front else \
            'an example that must stop has no `given:`'
    if e['kind'] == 'danger':
        r = bench.go(front, code, 'read')
        return None if r['ok'] else f"is no good code: {r['error']}"
    if bench.track == 'sql' and (code.strip() == 'schema' or re.search(r'(?m)^-+\+[-+]+$', code) and ';' not in code):
        return None         # a command of the page, or the picture of a table
    names = [n for n, _ in e['checks'] if n]
    if not e['checks']:
        return stands(bench, front, code, e['kind'] == 'item')
    r = bench.go(front, code + ('\n' + '\n'.join(bench.show(names)) if names else ''), 'look')
    if not r['ok']:
        return f"stops: {r['error']}"
    out = r['stdout'].split('\n')
    if names:
        cut = max(k for k, x in enumerate(out) if x.strip('"') == '@')       # Rust shows a text with its quote marks
        got, out = out[cut + 1:], out[:cut]
        for n, g, v in zip(names, got, (v for n, v in e['checks'] if n)):
            if not bench.holds(g, v):
                return f"{n} is {' '.join(g.split())}, the comment says {v}"
    for v in (v for n, v in e['checks'] if not n):
        at = next((k for k, x in enumerate(out) if x == v or bench.as_page(x) == bench.as_page(v)), None)
        if at is None:
            return f'the comment says that it prints {v!r}, it prints {r["stdout"]!r}'
        out = out[at + 1:]
    return None


def rules(bench, dump):
    """[(name, a function that gives the problem or None)] for all code of a book."""
    out, bench.book = [], dump.get('book', dump['track'])
    bench.meet(dump)
    for sid in dict.fromkeys(b['section'] for b in dump['blocks'] + dump['widgets'] + dump['items']):
        blocks = [b for b in dump['blocks'] if b['section'] == sid]
        items = [b for b in blocks if b['kind'] == 'item']
        out += [(f"{sid}/{b['id']}", lambda b=b, items=items: block_rule(bench, b, items)) for b in blocks]
        for w in (w for w in dump['widgets'] if w['section'] == sid):
            name = f"{sid}/{w['id']}"
            if w['kind'] == 'scene':
                b = next((b for b in blocks if b['id'] == w['follows']), None)
                if b or bench.track == 'sql':
                    out.append((name, lambda w=w, b=b, items=items: scene_rule(bench, w, b, items)))
            elif w['kind'] == 'cell':
                out += cell_rules(bench, w)
            elif w['kind'] == 'anatomy':
                out.append((name, lambda w=w, items=items: anatomy_rule(bench, w, items)))
        for row in (r for r in dump['items'] if r['section'] == sid):
            out += item_rules(bench, row)
    return out + [('glossary/' + e['id'], lambda e=e: glossary_rule(bench, e)) for e in dump['glossary']]
