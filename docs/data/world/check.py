"""Runs every snippet of cells/*.md and prints OK. `--write` first fills in the outputs. `--words` lists the words in the widgets of each section.
SQL runs in the page's own SQLite (vendor/sql.js, through tests/page_sqlite.py) on the page's own tables and world.sql, and is compared by the rules
of tests/book_bench.py. Python runs in this Python, in a folder that holds the course files. A `reject` must not give what the task asks for, nor may
the start, unless a `needs` refuses it, and then its `reply` is that of the `needs`. Every task, prompt and reply
goes through the voice lint of build.py (B10, B13), and the ids must be those that COURSE.md names."""
import importlib.util, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path[:0] = [str(HERE), str(ROOT / 'tests'), str(ROOT / 'tests' / 'lib')]
import book_bench
import build_world
import page_sqlite
import step_checks

FENCE = re.compile(r'^```(sql|python) (body|free) id=([\w-]+)(?: error="([^"]*)")?\n(.*?)^```\n(?:```output\n(.*?)^```\n)?'
                   r'|^```(cell|spot) (sql|python) id=([\w-]+)\n(.*?)^```\n', re.M | re.S)
WORLD = build_world.world()
PAGE = (ROOT / 'src' / 'index.template.html').read_text(encoding='utf-8')
SITE = '\n'.join(re.search(rf'\bconst {n} = `([^`]*)`', PAGE)[1] for n in ('SCHEMA_SQL', 'SEED_SQL'))     # the page's own four tables
CSVS = sorted((build_world.BOOK / 'files').glob('*.csv'))
FILES = {p.name: build_world.course_file(p.name).encode('utf-8') for p in CSVS}
BENCH = object.__new__(book_bench.Sql)                              # its rules only: nothing is started
show = book_bench.Sql.shown

spec = importlib.util.spec_from_file_location('ghost_build', ROOT / 'build.py')
build = importlib.util.module_from_spec(spec)
sys.modules['ghost_build'] = build
spec.loader.exec_module(build)


def sql(code, world=WORLD):
    """(text, sets, error): the rows of every statement, as the page joins them; `sets` is [(heads, rows)]."""
    db, sets = page_sqlite.connect(), []
    try:
        db.executescript(SITE + '\n' + world)
        for part in re.findall(r"(?:'[^']*'|--[^\n]*|[^;'])*(?:;|$)", code):
            if part.strip(' \n;'):
                got = db.execute(part)
                rows = got.fetchall()
                if got.description and (rows or not re.match(r'\s*(PRAGMA|INSERT|CREATE)', part)):
                    sets.append(([c[0] for c in got.description], rows))
        said = ''
    except page_sqlite.Error as e:
        said = str(e)
    finally:
        db.close()
    return BENCH.text(sets), sets, said


def python(*codes):
    """The same for Python. Several programs run one after the other in one folder, and the last one counts."""
    with tempfile.TemporaryDirectory(dir=HERE) as d:
        for name, data in FILES.items():
            (Path(d) / name).write_bytes(data)
        for code in codes:
            (Path(d) / 'cell.py').write_text(code, encoding='utf-8', newline='\n')
            r = subprocess.run([sys.executable, '-X', 'utf8', 'cell.py'], cwd=d, capture_output=True, encoding='utf-8', timeout=20)
    return re.sub(r'[ \t]+$', '', r.stdout, flags=re.M).rstrip('\n'), [], (r.stderr.strip().split('\n') or [''])[-1]


def table(head, rows):
    """An answer as the SQL book draws it: a head, a line under it, columns of one width (READER.md R107)."""
    cells = [head] + [[show(v) for v in r] for r in rows]
    wide = [max(len(r[k]) for r in cells) for k in range(len(head))]
    line = lambda r: ' | '.join(x.ljust(w) for x, w in zip(r, wide)).rstrip()
    return '\n'.join([line(cells[0]), '-+-'.join('-' * w for w in wide), *map(line, cells[1:])])


def fields(text):
    """[(key, value)] of a cell: a value stands behind the colon or indented below it."""
    out = []
    for line in text.split('\n'):
        m = re.match(r'(\w+):(?: (.*))?$', line)
        if m:
            out.append([m[1], [m[2]] if m[2] else []])
        elif line.strip() or out[-1][1]:
            out[-1][1].append(line[2:])
    return [(k, '\n'.join(v).rstrip('\n')) for k, v in out]


def voice(bid, texts):
    """What build.py would say about the words of a widget, once the book is final."""
    errors, notices = [], []
    l = build.BookLint(bid, True, errors, notices)
    p = build.BookParser('sql', l, None, set())
    p.about = lambda sid: {'texts': []}
    for t in texts:
        p.voice('x', bid, t)
    return errors


def one(m):
    """(problems, the block with fresh outputs, the code shown, words in the widget)"""
    lang, kind, bid, error, code = m.group(1, 2, 3, 4, 5)
    if lang:
        text, sets, said = (sql if lang == 'sql' else python)(code)
        bad = [f'{bid}: says {said!r}'] if said and (error is None or error not in said) or error and not said else []
        if lang == 'sql' and len(sets) == 1 and not said:
            text = table(*sets[0])
        if lang == 'sql' and not said and not BENCH.same({'sets': sets}, text):
            bad.append(f'{bid}: the book gate would not read its output')
        block = f'```{lang} {kind} id={bid}' + (f' error="{error}"' if error else '') + f'\n{code}```\n' + (f'```output\n{text}\n```\n' if text else '')
        return bad, block, code, 0
    kind, lang, bid, body = m.group(7, 8, 9, 10)
    run, parts, bad = sql if lang == 'sql' else python, fields(body), []
    get = lambda k: [v for key, v in parts if key == k]
    first = lambda k: (get(k) or [''])[0]
    needs = [x.split('\n', 1) for x in get('needs')]
    lack = lambda x: step_checks.lacking({'needs': [build.LOOSE_CODE[lang], [[build.loose_code(c, lang), say] for say, c in needs]]}, x, lang) if needs else ''
    texts = get('task') + get('prompt') + get('reply') + [say for say, _ in needs]
    words = sum(len(t.split()) for t in get('task') + get('prompt')) + max((len(t.split()) for t in get('reply')), default=0)
    bad += voice(bid, texts)
    if kind == 'spot':
        lines, at = first('code').split('\n'), int(first('answer')) - 1
        mended = '\n'.join([*lines[:at], re.match(r'\s*', lines[at])[0] + first('fixed'), *lines[at + 1:]])
        wrong, right = run(first('code')), run(mended)
        if wrong[2] or right[2] or wrong[0] == right[0] or right[0] != first('output'):
            bad.append(f'{bid}: gives {wrong[0]!r} {wrong[2]}, mended {right[0]!r} {right[2]}')
        return bad, m[0], first('code'), words
    ordered = lang == 'python' or build.sql_ordered(first('key'))
    tidy = lambda t: t if ordered else '\n'.join(sorted(t.split('\n')))
    want, _, said = run(first('key'))
    if said or not want:
        bad.append(f'{bid}: the key says {said!r}')
    if not get('task') or not get('reject') or len(get('reject')) != len(get('reply')):
        bad.append(f'{bid}: task, reject or reply is missing')
    for kind, same in (('accept', True), ('reject', False), ('code', False)):
        for k, x in enumerate(get(kind), 1):
            text, _, said = run(x)
            fits, no = not said and tidy(text) == tidy(want), lack(x)
            if (fits and not no) != same:
                bad.append(f'{bid}: {kind} {k} gives {text!r} {said}{no}')
            elif kind == 'reject' and fits and no != get('reply')[k - 1]:
                bad.append(f'{bid}: {kind} {k} gets {no!r}')
    bad += [f'{bid}: no `reject` shows {say!r}' for say, _ in needs if say not in get('reply')] + ([f'{bid}: the key has not got its `needs`'] if lack(first('key')) else [])
    body = re.sub(r'^expect:.*', '', body, flags=re.M | re.S).rstrip('\n')
    return bad, f'```cell {lang} id={bid}\n{body}\nexpect:\n' + ''.join(f'  {x}\n' for x in want.split('\n')) + '```\n', first('code'), words


def snippet(name, bid, key='key'):
    for m in FENCE.finditer((HERE / 'cells' / name).read_text(encoding='utf-8')):
        if m[3] == bid:
            return m[5]
        if m[9] == bid:
            return dict(reversed(fields(m[10])))[key]
    raise SystemExit(f'no {bid} in {name}')


def steps():
    """The clean tables of world.sql are what the queries of the course make of the raw files."""
    bad = []
    def same(what, a, b):
        (x, _, e), (y, _, f) = sql(a), sql(b)
        if e or f or x != y or not x:
            bad.append(f'{what}: {e}{f}\n{x}\n--\n{y}')
    iso = lambda c: f"CASE WHEN {c} <> '' THEN substr({c},7)||'-'||substr({c},4,2)||'-'||substr({c},1,2) END"
    four = lambda c: f"CASE WHEN {c} GLOB '[0-9][0-9]' THEN '00'||{c} ELSE {c} END"
    cents = "CASE WHEN replace(fee,',','') GLOB '*[0-9].[0-9][0-9]' THEN CAST(replace(replace(fee,',',''),'.','') AS INTEGER) END"
    ref = "nullif(substr(upper(trim(ref)),1,1)||replace(substr(upper(trim(ref)),2),'O','0'),'')"
    for t, hours in (('', '+1 hour'), ('_may', '+2 hours')):
        staged, last = ('desk_staged', 'CAST(pieces AS INTEGER)') if not t else ('may_staged', 'pieces')
        same(staged, f"SELECT line, {ref}, {four('band')}, {iso('out')}, {iso('back')}, {last}, {cents} FROM raw_desk{t} ORDER BY line", f'SELECT * FROM {staged} ORDER BY line')
        same('desk' + t, f"""SELECT DISTINCT ref, band, out, back, CAST(pieces AS INTEGER), cents FROM {staged}
             WHERE date(out) IS out AND pieces NOT GLOB '*[^0-9]*' AND band IN (SELECT id FROM cards) AND (back >= out) IS NOT FALSE ORDER BY 1""", f'SELECT * FROM desk{t} ORDER BY 1')
        same('store' + t, f"SELECT CAST(scan AS INTEGER), {ref}, date(left_at,'{hours}'), CAST(pieces AS INTEGER) FROM raw_store{t} ORDER BY 1", f'SELECT * FROM store{t} ORDER BY 1')
        same('aside' + t, f"SELECT DISTINCT ref, cents FROM {staged} WHERE ref NOT IN (SELECT ref FROM desk{t}) ORDER BY 1", f'SELECT ref, cents FROM aside{t} ORDER BY 1')
    same('cards', f"""SELECT id, trim(name), CASE WHEN phone NOT IN ('','n/a','-') THEN phone END FROM (SELECT line, name, phone, {four('id')} AS id,
         ROW_NUMBER() OVER (PARTITION BY {four('id')} ORDER BY changed DESC, line DESC) AS n FROM raw_cards) WHERE n = 1 ORDER BY 1""", 'SELECT * FROM cards ORDER BY 1')
    same('explained', snippet('4-match.md', 'one-reason-each'), 'SELECT * FROM explained ORDER BY 1')
    movers = python("import csv\nfor r in csv.reader(open('movers.csv', encoding='utf-8')): print(' | '.join(x or 'NULL' for x in r))")[0].split('\n')[1:]
    if movers != sql('SELECT job, no, day, piano FROM movers')[0].split('\n'):
        bad.append('movers: the table is not the file')
    # The programs of the capstone must also be right for March, which holds other faults: a hire that is still out, 31 February, an unknown band.
    got = sql(snippet('7-may.md', 'may-judge').replace('raw_desk_may', 'raw_desk'))[0]
    if got != 'H105 | exact copy':
        bad.append(f'may-judge on March: {got}')
    whole = snippet('7-may.md', 'may-in-one-go').replace('desk_may', 'desk').replace('store_may', 'store').replace('HOURS = 2', 'HOURS = 1')
    got, _, said = python(whole)
    want = ("13 lines: 10 clean, 2 put aside, 1 copy\n(11, 'H109', 'no such day', 'H109;0007;31/02/2026;30/03/2026;1;20.00')\n"
            "(12, 'H110', 'no such band', 'H110;0999;24/03/2026;27/03/2026;1;20.00')\nfee not known: H108\n12 trips\nno ref: scan 509")
    if got != want or said:
        bad.append(f'may-in-one-go on March: {got} {said}')
    # With 'may.db' it keeps May, and a run that stops, early or half way, leaves the May that was saved.
    keeps = snippet('7-may.md', 'may-in-one-go').replace("':memory:')", "'may.db')")
    count = "import sqlite3\ndb = sqlite3.connect('may.db')\nfor t in ('hires', 'put_aside', 'trips'): print(*db.execute(f'SELECT COUNT(*) FROM {t}').fetchone())"
    for what, a, b, stops in (('runs twice', '', '', ''), ('stops at a header', "'fee'])", "'price'])", 'ValueError: desk_may.csv'),
                              ('stops at a moment', '%dT%H', '%d %H', 'ValueError: time data'), ('stops at the count', '= clean + aside', '= aside', 'ValueError: a booking is lost')):
        again = keeps.replace(a, b) if a else keeps
        said, got = python(keeps, again)[2], python(keeps, again, count)[0]
        if not (said.startswith(stops) if stops else not said) or a and again == keeps or got != '9\n2\n12':
            bad.append(f'may-in-one-go with may.db {what}: {said!r}, and then it holds {got.split()}, not 9, 2 and 12')
    return bad


if __name__ == '__main__':
    problems, count = steps(), {'body': 0, 'free': 0, 'cell': 0, 'spot': 0}
    if len(WORLD) > 16000:
        problems.append('the world is too long')
    seen = set()
    for p in sorted((HERE / 'cells').glob('*.md')):
        text = p.read_text(encoding='utf-8')
        found = list(FENCE.finditer(text))
        if len(found) != len(re.findall(r'^```(?:sql|python|cell|spot) ', text, re.M)):
            problems.append(f'{p.name}: a fence was not read')
        with ThreadPoolExecutor(1 if '--slow' in sys.argv else 6) as pool:
            done = list(pool.map(one, found))
        new, spent = text, {}
        for m, (bad, block, code, words) in zip(found, done):
            bid, section = m[3] or m[9], re.findall(r'^# (\S+)$', text[:m.start()], re.M)[-1]
            spent[section] = spent.get(section, 0) + words
            count[m[2] or m[7]] += 1
            problems += bad + ([f'{bid}: used twice'] if bid in seen else [])
            seen.add(bid)
            for line in code.split('\n'):
                if len(line) > build.BOOK_PHONE_COLS:
                    problems.append(f'{bid}: a phone shows {build.BOOK_PHONE_COLS} characters, this line has {len(line)}: {line}')
            if block != m[0] and '--write' not in sys.argv:
                problems.append(f'{bid}: the output in the file is not what it gives')
            new = new.replace(m[0], block, 1)
        if '--write' in sys.argv:
            p.write_text(new, encoding='utf-8', newline='\n')
        if '--words' in sys.argv:
            print('\n'.join(f'{s}: {n}' for s, n in spent.items()))
    course = (HERE.parent / 'COURSE.md').read_text(encoding='utf-8')
    problems += [f'COURSE.md does not show {p.name} as it is' for p in CSVS
                 if p.read_text(encoding='utf-8').replace('\\r', '').rstrip('\n') not in course]
    plan = course.split('\n## 4. ')[1].split('\n## 6. ')[0]
    forgotten = [b for b in sorted(seen) if f'`{b}`' not in plan]
    missing = sorted(set(re.findall(r'`((?:p|s|ws\d)-[\w-]+)`', plan)) - seen)
    if forgotten or missing:
        problems.append(f"COURSE.md does not name: {', '.join(forgotten) or 'none'}; names, and nothing is there: {', '.join(missing) or 'none'}")
    print('\n'.join(problems) or f"OK {count['body']} examples, {count['cell']} cells with a task, {count['free']} free cell, {count['spot']} spots, "
          f"{len(WORLD)} characters of world, SQLite {page_sqlite.sqlite_version}, no shown line over {build.BOOK_PHONE_COLS}")
    sys.exit(bool(problems))
