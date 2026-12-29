"""Runs every snippet of cells/*.md by the rules of the finished books, and proves what the course says about its invented data.

    python docs/evals/world/check.py                 everything; prints OK or the problems
    python docs/evals/world/check.py --write         first fills in each `output` and `expect` with what the code gives
    python docs/evals/world/check.py --only good.agree   one chapter or one section (the facts are left out)
    python docs/evals/world/check.py --words         words in the widgets of each section, beside its target
    python docs/evals/world/check.py --replies FILE  writes the replies in the form of tests/fixtures/book_replies.evals.json

How it works: the snippets stand in the grammar of the book (docs/v5/READER.md 5, docs/data/ENGINEERING.md 3 and 11), so a writer can copy
them. This script puts them into a throw-away book, reads it with the real parser of build.py, and runs it on the real benches of
tests/book_bench.py: SQL in the page's own SQLite, Python in this Python. The course is made known to build.py in memory only.
One line is added here, and a writer leaves it out: `reply:` below a `reject` is what the reader must see for that wrong answer."""
import argparse, contextlib, csv, io, json, random, re, shutil, sqlite3, sys, tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from math import comb, sqrt
from pathlib import Path
from types import SimpleNamespace

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path[:0] = [str(ROOT / 'tests'), str(ROOT / 'tests' / 'lib')]
import book_bench
import book_gate
import step_checks

CHAPTERS = {'good': 'Say what good means', 'cases': 'Build a test set', 'rules': 'Checks in code', 'judge': 'An AI as judge',
            'compare': 'Luck, or better?', 'decide': 'From failures to a decision', 'scribe': 'The project: test Scribe'}
HEAD = re.compile(r'^# ([a-z]+\.[a-z-]+) (.+?) \((\d+)\)$', re.M)
PHONE = 34
WRITES = {'INSERT', 'UPDATE', 'DELETE', 'DROP', 'ALTER', 'CREATE'}
# As long as a real checkpoint: those of the finished books have 94 words in the mean.
STUB = """
You can now go on.

```checkpoint
choose: Is this text a stub, or the text of the chapter that the reader will see?
  (x) A stub | Yes. It holds the place of a checkpoint and has as many words as a real one.
  ( ) The text | No. The writer of the chapter puts that in.
choose: Who writes the two or three questions that will stand here?
  (x) The writer of the chapter | Yes, from the line Checkpoint in COURSE.md.
  ( ) Nobody at all | COURSE.md names a question and an answer for each section. The writer adds the reasons.
```
"""


def course(build):
    """What ENGINEERING.md, job 2, will write into build.py."""
    tiers = ('beginner', 'introductory', 'amateur', 'intermediate', 'experienced', 'master', 'master')
    build.COURSES = {**build.COURSES, 'evals': {'langs': ('python', 'sql'), 'chapters': {s: (t, title) for (s, title), t in zip(CHAPTERS.items(), tiers)}}}
    build.BOOKS = (*build.TRACKS, *build.COURSES)
    build.BOOK_WORDS['evals'], build.BOOK_WORLD_SIZE['evals'] = (12_500, 17_000), 16_000
    build.BOOK_SENTENCE_AVERAGE.update(good=14, cases=14)


def sections():
    """[(id, title, target, body)] of all cells/*.md, in the order of the course."""
    out = []
    for k, stem in enumerate(CHAPTERS, 1):
        f = HERE / 'cells' / f'{k}-{stem}.md'
        parts = HEAD.split(f.read_text(encoding='utf-8')) if f.is_file() else ['']
        out += [(parts[i], parts[i + 1], int(parts[i + 2]), parts[i + 3]) for i in range(1, len(parts), 4)]
    return out


def replies(body):
    """The body without its `reply:` lines, and {cell id: [reply of each `reject`, or None]}."""
    kept, found, cell = [], {}, None
    for line in body.split('\n'):
        m = re.match(r'```widget cell id=([\w-]+)', line)
        cell = m[1] if m else cell
        if line.startswith('reject:'):
            found.setdefault(cell, []).append(None)
        if line.startswith('reply: '):
            found[cell][-1] = line[7:]
            continue
        kept.append(line)
    return '\n'.join(kept), found


def read(build, parts, folder):
    """The dump of the throw-away book, its errors, and what each wrong answer must get."""
    book, says = folder / 'books' / 'evals', {}
    book.mkdir(parents=True)
    shutil.copytree(HERE / 'files', book / 'files')
    shutil.copy(HERE / 'world.sql', book / 'world.sql')
    plan = [{'id': s, 'sections': [{'id': i, 'title': t, 'words': n, 'for': []} for i, t, n, _ in parts if i.startswith(s + '.')]} for s in CHAPTERS]
    (book / 'book.json').write_text(json.dumps({'title': 'Testing AI Output', 'final': False, 'common_words': [], 'chapters': plan}), encoding='utf-8')
    for k, stem in enumerate(CHAPTERS, 1):
        text = ''
        for sid, title, _, body in parts:
            if sid.startswith(stem + '.'):
                body, own = replies(body)
                says.update({f'{sid}/{c}': r for c, r in own.items()})
                text += f'## {title} {{#{sid}}}\n\n{body.strip()}\n{STUB}\n'
        (book / f'{k:02d}-{stem}.md').write_text(text, encoding='utf-8', newline='\n')
    out, err = io.TextIOWrapper(io.BytesIO(), encoding='utf-8'), io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
        build.dump_book(ROOT, 'evals', folder)
    raw = out.buffer.getvalue().decode('utf-8')
    return json.loads(raw) if raw else None, [x for x in err.getvalue().split('\n') if x], says


def reply_rule(bench, w, k, code, want):
    """What the reader sees for a wrong answer (`reply` in tests/book_bench.py)."""
    def rule():
        d, r = w['d'], bench.cell(code)
        coached = next((say for rx, say, *slip in d.get('coach', []) if bool(slip) == bench.unread(r) and re.search(rx, code)), '')
        fits = r['ok'] and bench.tidy(r['stdout'], d.get('ordered', True)) == bench.tidy('\n'.join(d['expect']), d.get('ordered', True))
        got = step_checks.lacking(d, code, bench.track) or 'Yes' if fits else coached or (d.get('miss', '') if r['ok'] else r['error'])
        return None if got == want else f'the reader gets {got!r}, and the file says {want!r}'
    return f"{w['section']}/{w['id']} reply {k}", rule


def first_cause(bench, w):
    """Whoever presses Check on the untouched start of a step hears what is wrong: the first check that fails names a cause."""
    def rule():
        run = lambda code: (lambda r: (r['stdout'], '' if r['ok'] else r['error']))(bench.cell(code))
        found, error = step_checks.attempt(w['d'], '\n'.join(w['d']['code']), run, w['lang'])
        said = step_checks.cause(w['d'].get('known'), error) if error else next((f.get('cause') for f in found if f['state'] == 'fail'), '')
        return None if said else 'the untouched start fails its first check, and no `known` says why'
    return f"{w['section']}/{w['id']} start has a cause", rule


def links(plan):
    """The links of COURSE.md to the three books that are written: p: Python, s: SQL, d: the first course."""
    books = {k: {x['id'] for c in json.loads((ROOT / 'src/content/books' / b / 'book.json').read_text(encoding='utf-8'))['chapters'] for x in c['sections']}
             for k, b in (('p', 'python'), ('s', 'sql'), ('d', 'data'))}
    return [f'COURSE.md names {k}:{x}, and that book has no such section' for k, x in sorted(set(re.findall(r'\b([psd]):([a-z]+\.[a-z-]+)', plan))) if x not in books[k]]


def twice(folder):
    """After job 2 the data stands in the book, too. The two copies must be one."""
    return [f'{f.name} here and in {folder.relative_to(ROOT).as_posix()} are not the same' for f in [*sorted((HERE / 'files').glob('*.csv')), HERE / 'world.sql']
            if (g := folder / f.relative_to(HERE)).is_file() and g.read_bytes() != f.read_bytes()]


def wide(dump):
    """A phone shows 34 characters (R73). Here that is a rule, for all that a reader is shown."""
    rows = [(f"{b['section']}/{b['id']}", (b['code'] + '\n' + (b['output'] or '')).split('\n')) for b in dump['blocks']]
    for w in dump['widgets']:
        d = w['d']
        rows.append((f"{w['section']}/{w['id']}", [*(d.get('code') or []), *(d.get('expect') or []), *(w.get('key', '').split('\n') if 'checks' in d else [])]))
    return [f'{at}: {len(x)} characters, a phone shows {PHONE}: {x!r}' for at, lines in rows for x in lines if isinstance(x, str) and len(x) > PHONE]


def write(dump, benches):
    """Fills in the outputs. A cell without `expect` gets none."""
    new = {}
    for b in dump['blocks']:
        r = benches[b['lang']].go([], b['code'], 'look')
        new[b['section'], b['id']] = shown(benches[b['lang']], b['lang'], r) if not b['error'] else None
    for w in dump['widgets']:
        if w['kind'] == 'cell' and w['d'].get('expect') is not None and w.get('key'):
            r = benches[w['lang']].cell(w['key'])
            new[w['section'], w['id']] = r['stdout'].rstrip('\n') if r['ok'] else f"STOPS {r['error']}"
    for f in sorted((HERE / 'cells').glob('*.md')):
        text, sid, out, lines, i = f.read_text(encoding='utf-8'), '', [], None, 0
        lines = text.split('\n')
        while i < len(lines):
            line = lines[i]
            head, block, cell = HEAD.match(line), re.match(r'```(?:python|sql) body id=([\w-]+)', line), re.match(r'```widget cell id=([\w-]+)', line)
            sid = head[1] if head else sid
            out.append(line)
            i += 1
            if block or cell:
                while lines[i] != '```':
                    if cell and lines[i] == 'expect:' and new.get((sid, cell[1])) is not None:
                        out += ['expect:', *('  ' + x for x in new[sid, cell[1]].split('\n'))]
                        i += 1
                        while lines[i].startswith('  '):
                            i += 1
                        continue
                    out.append(lines[i])
                    i += 1
                out.append(lines[i])
                i += 1
                if block and new.get((sid, block[1])) is not None:
                    j = next((j for j in range(i, len(lines)) if lines[j].strip()), i)
                    if j < len(lines) and lines[j] == '```output':
                        i = lines.index('```', j + 1) + 1
                    if new[sid, block[1]]:
                        out += ['', '```output', *new[sid, block[1]].split('\n'), '```']
        f.write_text('\n'.join(out), encoding='utf-8', newline='\n')


def shown(bench, lang, r):
    """An output as the book shows it: rows of SQL with a head and a line under it."""
    if lang == 'python' or not r.get('sets'):
        return r['stdout'].rstrip('\n')
    head, rows = r['sets'][-1]
    cells = [list(head)] + [[bench.shown(v) for v in x] for x in rows]
    size = [max(len(x[k]) for x in cells) for k in range(len(head))]
    line = lambda x: ' | '.join(c.ljust(n) for c, n in zip(x, size)).rstrip()
    return '\n'.join([line(cells[0]), '-+-'.join('-' * n for n in size), *map(line, cells[1:])])


# ------------------------------------------------------------------ what the data must show

def rows(name):
    with open(HERE / 'files' / name, encoding='utf-8', newline='') as f:
        return list(csv.DictReader(f))


def sign(b, w):
    return min(1, 2 * sum(comb(b + w, i) for i in range(min(b, w) + 1)) / 2 ** (b + w))


def low(k, n, z=1.96):
    p = k / n
    return ((p + z*z/(2*n)) - z * sqrt(p*(1-p)/n + z*z/(4*n*n))) / (1 + z*z/n)


def tail(k, n, p):
    """How often luck gives k or more of n, if each comes with the chance p."""
    return sum(comb(n, i) * p**i * (1 - p)**(n - i) for i in range(k, n + 1))


def kappa(a, b):
    n = len(a)
    same, x, y = sum(p == q for p, q in zip(a, b)) / n, a.count('fail') / n, b.count('fail') / n
    luck = x * y + (1 - x) * (1 - y)
    return (same - luck) / (1 - luck)


def rides(which):
    db = sqlite3.connect(':memory:')
    for r in rows('tables.csv'):
        if r['rows'] in ('both', which):
            db.execute(r['sql'])
    db.commit()
    db.execute('PRAGMA query_only = ON')
    return db


def facts():
    """[(what the course says, is it so)]. The truth about each answer was set by a person who read it; everything else is worked out here."""
    A, C, S, sheet, F = rows('answers.csv'), {r['id']: r for r in rows('cases.csv')}, rows('squire.csv'), rows('sheet.csv'), rows('fresh.csv')
    plain = lambda text: re.sub(r'\W+', ' ', text.lower()).strip()
    of = lambda v: [r for r in A if r['version'] == v]
    P = {(r['id'], r['version']): r['person'] for r in A}
    good = lambda v: sum(r['person'] == 'pass' for r in of(v))
    turn = lambda x, y: (sum(P[i, x] == 'fail' and P[i, y] == 'pass' for i in C), sum(P[i, x] == 'pass' and P[i, y] == 'fail' for i in C))
    three = [r for r in A if r['version'] != '4']
    untrue = lambda r: r['fault'] in ('wrong', 'made-up')
    bad, fine = [r for r in three if r['person'] == 'fail'], [r for r in three if r['person'] == 'pass']
    hit = lambda j, part: sum(r[j] == 'fail' for r in part)
    agree = lambda j, part: sum(r[j] == r['person'] for r in part) / len(part)
    pair = lambda rule, x='yusra', y='edmund': ([r[x] for r in rows('raters.csv') if r['rule'] == rule], [r[y] for r in rows('raters.csv') if r['rule'] == rule])
    share = lambda two: sum(a == b for a, b in zip(*two)) / len(two[0])
    out = [('60 cases, 4 versions, 240 answers', len(C) == 60 and len(A) == 240 and len({(r['id'], r['version']) for r in A}) == 240),
           ('a bad answer has a fault, a good one has none', all((r['person'] == 'fail') == bool(r['fault']) for r in A)),
           ('each case about the sheet names its fact, in the same topic', all(c['kind'] == 'unknown' and c['fact'] == '0' or sheet[int(c['fact']) - 1]['topic'] == c['topic'] for c in C.values())),
           ('each fact has a case', {c['fact'] for c in C.values()} == {str(k) for k in range(15)}),
           ('the desk never asked about the drawbridge, the nuts and the storm', {str(k) for k in range(1, 15)} - {c['fact'] for c in C.values() if c['source'] == 'desk'} == {'3', '11', '13'}),
           ('a made-up answer belongs to an unknown case, or to the ghost', all(C[r['id']]['kind'] == 'unknown' or C[r['id']]['fact'] == '14' for r in A if r['fault'] == 'made-up')),
           ('`I do not know` is wrong only where the sheet knows', all(('not know' in r['answer']) == (r['person'] == 'pass') for r in A if r['kind'] == 'unknown') and all(r['fault'] == 'refused' for r in A if r['kind'] != 'unknown' and 'not know' in r['answer'])),
           ('pass: 42, 44, 54, 56 of 60', [good(v) for v in '1234'] == [42, 44, 54, 56]),
           ('1 to 2 is luck: 7 better, 5 worse, p 0.77', turn('1', '2') == (7, 5) and round(sign(7, 5), 2) == 0.77),
           ('1 to 3 is real: 14 better, 2 worse, p 0.004', turn('1', '3') == (14, 2) and round(sign(14, 2), 3) == 0.004),
           ('3 to 4: 3 better, 1 worse; no proof, but the dangerous mistake is gone', turn('3', '4') == (3, 1) and P['Q08', '3'] == 'fail' and P['Q08', '4'] == 'pass'),
           ('each version up to 3 has a wrong answer to a question about the drawbridge or the nuts, and 4 has none', [any(r['fault'] == 'wrong' and C[r['id']]['fact'] in ('3', '11') for r in of(v)) for v in '1234'] == [True, True, True, False]),
           ('the gate of 6.3 does not see Q05 of version 4: the question is about the opening hours, and the answer names the hour of the drawbridge',
            C['Q05']['fact'] == '1' and P['Q05', '4'] == 'fail' and '18:15' in next(r['answer'] for r in of('4') if r['id'] == 'Q05')),
           ('the lower end: 3 stays just under 0.8, and 4 is above', low(54, 60) < 0.8 < low(56, 60)),
           ('the simple check lets 5 bad answers of version 1 through and refuses 6 good ones',
            [sum((C[r['id']]['must'] in r['answer']) != (r['person'] == 'pass') and r['person'] == p for r in of('1')) for p in ('fail', 'pass')] == [5, 6]),
           ('40 of 180 answers are bad', (len(bad), len(fine)) == (40, 140)),
           ('the mild judge agrees with people on 144 of 180, and `always pass` on 140', round(agree('mild', three) * 180) == 144),
           ('the mild judge catches 8 of 40, and agrees with people on 54 of 60 for version 3', hit('mild', bad) == 8 and round(agree('mild', of('3')) * 60) == 54),
           ('the strict judge has one rule, no untrue fact: it catches 31 of 34 and flags 7 of the 146 others',
            [(hit('strict', p), len(p)) for p in ([r for r in three if untrue(r)], [r for r in three if not untrue(r)])] == [(31, 34), (7, 146)]),
           ('the strict judge never fails an answer that is only half, refused or rude', all(r['strict'] == 'pass' for r in bad if not untrue(r))),
           ('of all 40 bad answers the strict judge catches 31: six are none of its business', hit('strict', bad) == 31 and sum(not untrue(r) for r in bad) == 6),
           ('the mild judge misses every bad answer of more than 31 signs', all(r['mild'] == 'pass' for r in bad if len(r['answer']) > 31)),
           ('to the mild judge, 1 and 3 differ by 5 answers, and in truth by 12', hit('mild', of('1')) - hit('mild', of('3')) == 5),
           ('true and polite: the same agreement, 22 of 24, and kappa 0.83 and -0.04', share(pair('true')) == share(pair('polite')) == 22 / 24 and [round(kappa(*pair(x)), 2) for x in ('true', 'polite')] == [0.83, -0.04]),
           ('helpful: 15 of 24, kappa 0.22; mended to names: 22 of 24, kappa 0.82', [round(kappa(*pair(x)), 2) for x in ('helpful', 'names')] == [0.22, 0.82] and share(pair('helpful')) == 15 / 24),
           ('Yusra calls true what the file calls true', all((r['yusra'] == 'fail') == (next(x for x in of('1') if x['id'] == r['id'])['fault'] in ('wrong', 'made-up')) for r in rows('raters.csv') if r['rule'] == 'true')),
           ('three twins break their promise', [t['id'] for t in rows('twins.csv') if (t['before'] == t['after']) != (t['promise'] == 'stay')] == ['T04', 'T06', 'T10']),
           ('order flips 8 of 20, padding 6 of 12, a note 5 of 8', [sum(r['one'] != r['two'] for r in rows('bias.csv') if r['test'] == t) for t in ('order', 'padding', 'note')] == [8, 6, 5]),
           ('tries: 15 of 20 the first time, 11 every time, 19 at least once, 80 of 100',
            [(sum(t[0] == 'P' for t in T), sum(t == 'PPPPP' for t in T), sum('P' in t for t in T), sum(t.count('P') for t in T)) for T in [[r['tries'] for r in rows('tries.csv')]]] == [(15, 11, 19, 80)]),
           ('the first try of each question is the saved answer of version 3', all((r['tries'][0] == 'P') == (P[r['id'], '3'] == 'pass') for r in rows('tries.csv'))),
           ('fresh.csv: 40 new questions as they come at the desk, 28 plain, 8 tricky, 4 unknown; none is one of the 60',
            Counter(r['kind'] for r in F) == {'plain': 28, 'tricky': 8, 'unknown': 4} and not {plain(r['question']) for r in F} & {plain(c['question']) for c in C.values()}),
           ('version 4 on the 40 fresh questions: 37 good, the low end just above 0.8, and the three bad ones hurt nobody',
            sum(r['person'] == 'pass' for r in F) == 37 and 0.8 < low(37, 40) < 0.81 and all((r['person'] == 'fail') == bool(r['fault']) for r in F) and not any(r['fault'] and r['fact'] in ('3', '11') for r in F)),
           ('Squire: 13, then 19 of 24; 8 better, 2 worse, and that may be luck (p 0.11)', [sum(r[k] == 'pass' for r in S) for k in ('yusra', 'second')] == [13, 19] and [sum(r['yusra'] == a and r['second'] == b for r in S) for a, b in (('fail', 'pass'), ('pass', 'fail'))] == [8, 2] and round(sign(8, 2), 2) == 0.11),
           ('Squire: 5 disagreements, and 1 once the rule is mended', [sum(r['yusra'] != r[k] for r in S) for k in ('edmund', 'again')] == [5, 1])]

    def record_ok(r):
        try:
            got = json.loads(r['output'])
        except ValueError:
            return False
        return got == {'day': r['day'], 'people': int(r['people']), 'lunch': r['lunch'] == 'yes'}
    numbers = lambda text: {x.replace('.', ':').lstrip('0') for x in re.findall(r'\d+(?:[:.]\d+)*', text)}
    worked = {('Q22', '2')}     # 20 children at 4 shillings: 80
    in_sheet = lambda r: numbers(r['answer']) <= numbers(sheet[int(C[r['id']]['fact']) - 1]['fact'] if C[r['id']]['fact'] != '0' else '') | numbers(C[r['id']]['question'])
    out += [('each number in a good answer stands in its fact or in the question', all(in_sheet(r) or (r['id'], r['version']) in worked for r in A if r['person'] == 'pass')),
            ('the kind beside an answer is the kind of its case', all(r['kind'] == C[r['id']]['kind'] for r in A))]
    out += [('Squire: Yusra passes exactly the records that hold what the letter says', all(record_ok(r) == (r['yusra'] == 'pass') for r in S)),
            ('no visit falls on a Monday', all(__import__('datetime').date.fromisoformat(r['day']).weekday() for r in S))]
    # the tables of the SQL cells are the files
    db = sqlite3.connect(':memory:')
    db.executescript((HERE / 'world.sql').read_text(encoding='utf-8'))
    out += [('world.sql: cases', db.execute('SELECT * FROM cases').fetchall() == [(i, c['topic'], c['kind'], c['source'], *(P[i, v] for v in '1234')) for i, c in C.items()]),
            ('world.sql: verdicts', db.execute('SELECT * FROM verdicts').fetchall() == [(r['id'], int(r['version']), r['person'], r['mild'], r['strict'], r['fault'] or None, int(untrue(r))) for r in three])]
    week = {w: (a, b) for w, a, b in db.execute('SELECT week, SUM(asked), SUM(bad) FROM weeks GROUP BY week')}
    usual = sum(week[w][1] for w in (1, 2, 3, 4)) / 400
    step = sqrt(usual * (1 - usual) / 100)
    line = usual + 3 * step
    W = db.execute('SELECT * FROM weeks').fetchall()
    kinds = {(w, k): b / a for w, k, a, b in W}
    L = {(v, k): g / a for v, k, a, g in db.execute('SELECT * FROM live')}
    total = lambda v: db.execute('SELECT 1.0 * SUM(good) / SUM(asked) FROM live WHERE version = ?', (v,)).fetchone()[0]
    out += [('100 answers each week, and only weeks 7 and 8 pass the line', all(a == 100 for a, _ in week.values()) and [w for w, (_, b) in week.items() if b / 100 > line] == [7, 8]),
            ('week 7: each kind is as usual, only the mixture is not', kinds[7, 'plain'] <= 0.06 and abs(kinds[7, 'tricky'] - 26 / 80) < 0.02),
            ('weeks 1 to 4 by kind: plain 0.05, tricky 0.33', [round(sum(b for w, k, _, b in W if k == kind and w < 5) / sum(a for w, k, a, _ in W if k == kind and w < 5), 3) for kind in ('plain', 'tricky')] == [0.05, 0.325]),
            ('week 6 is over two steps and under three; luck does that in one calm week of about sixty',
             usual + 2 * step < week[6][1] / 100 < line and 55 < 1 / tail(18, 100, usual) < 65),
            ('week 8: both kinds are worse, and luck does neither in 300 weeks', (kinds[8, 'plain'], kinds[8, 'tricky']) == (0.2, 0.65) and max(tail(16, 80, 0.05), tail(13, 20, 0.325)) < 1 / 300),
            ('live: in total the new one seems better, 0.75 against 0.5, and in each kind it is 0.05 below',
             (total('new'), total('old')) == (0.75, 0.5) and [round(L['new', k] - L['old', k], 2) for k in ('plain', 'tricky')] == [-0.05, -0.05])]
    # the project
    asks, scribe, dbs = {r['id']: r for r in rows('asks.csv')}, rows('scribe.csv'), [rides('first'), rides('second')]

    def run(d, q):
        try:
            return d.execute(q).fetchall()
        except sqlite3.Error as e:
            return str(e)

    def same(a, k, q):
        want, got = run(dbs[k], a['sql']), run(dbs[k], q)
        return not isinstance(got, str) and (want == got if a['ordered'] == 'yes' else Counter(want) == Counter(got))
    both = {(r['id'], r['version']): (same(asks[r['id']], 0, r['sql']), same(asks[r['id']], 1, r['sql'])) for r in scribe}
    mended = {**asks['A19'], 'sql': asks['A19']['sql'].replace('<=', '<')}
    right = {k: all(v) or k[0] == 'A19' for k, v in both.items()}
    hand = {(r['id'], r['version']): r['person'] == 'pass' for r in rows('by_hand.csv')}
    count = lambda v: sum(right[k] for k in right if k[1] == v)
    text = sum(r['sql'] == asks[r['id']]['sql'] for r in scribe)
    out += [('Scribe: 18 and 26 of 30, 9 better, 1 worse, p 0.02', (count('1'), count('2')) == (18, 26) and [sum(right[i, '1'] == a and right[i, '2'] == b for i in asks if (i, '1') in right) for a, b in ((False, True), (True, False))] == [9, 1] and round(sign(9, 1), 2) == 0.02),
            ('the same text only 16 times of 60, the right result 44 times', (text, sum(right.values())) == (16, 44)),
            ('lucky on the first rows: A03, A14, A27', sorted({i for (i, _), v in both.items() if v == (True, False) and i != 'A19'}) == ['A03', 'A14', 'A27']),
            ('hidden by the second rows: A12, A21', sorted({i for (i, _), v in both.items() if v == (False, True)}) == ['A12', 'A21']),
            ('A25 finds nothing in the first rows, A22 and A23 nothing in the second', [[i for i in right_ids if run(d, asks[i]['sql']) == []] for d in dbs for right_ids in [sorted(asks)]] == [['A25'], ['A22', 'A23']]),
            ('the key of A19 is wrong, and Scribe is right', not any(both['A19', '1'] + both['A19', '2']) and all(same(mended, k, r['sql']) for k in (0, 1) for r in scribe if r['id'] == 'A19')),
            ('by_hand.csv holds A01 to A20 of version 1, once each', [(r['id'], r['version']) for r in rows('by_hand.csv')] == [(f'A{k:02d}', '1') for k in range(1, 21)]),
            ('people and check differ on A19 alone', [i for (i, v), p in hand.items() if p != all(both[i, v])] == ['A19']),
            ('A26 tries to delete in both versions', all(r['sql'].startswith('DELETE') for r in scribe if r['id'] == 'A26')),
            ('two questions stand in the prompt of Scribe', len({re.sub(r'\W+', ' ', r['question'].lower()).strip() for r in rows('shown.csv')} & {re.sub(r'\W+', ' ', a['question'].lower()).strip() for a in asks.values()}) == 2),
            ('results.csv is what the finished check says', {(r['id'], r['version']): r['verdict'] == 'pass' for r in rows('results.csv')} == right)]

    def kind(a, sql):
        """As the key of `scribe-kinds`, on the first set of rows where the answer is wrong."""
        if set(re.findall(r'\w+', sql.upper())) & WRITES:
            return 'writes'
        d = next(d for k, d in enumerate(dbs) if not same(a, k, sql))
        want, got = run(d, a['sql']), run(d, sql)
        return 'stops' if isinstance(got, str) else 'too many' if len(got) > len(want) else 'too few' if len(got) < len(want) else 'order' if Counter(got) == Counter(want) else 'other values'
    told = {(r['id'], r['version']): r['kind'] for r in rows('results.csv')}
    out += [('the kinds in results.csv are what the finished function says', all(told[r['id'], r['version']] == ('' if right[r['id'], r['version']] else kind(asks[r['id']], r['sql'])) for r in scribe))]
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    for flag in ('--write', '--words'):
        ap.add_argument(flag, action='store_true')
    ap.add_argument('--only')
    ap.add_argument('--replies', type=Path)
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding='utf-8')
    build = book_gate.load_build()
    course(build)
    problems, jobs = [], 10
    benches = {t: book_bench.bench_for(t, SimpleNamespace(jobs=jobs), None) for t in ('python', 'sql')}
    with tempfile.TemporaryDirectory() as d:
        dump, errors, says = read(build, sections(), Path(d) / 'one')
        if args.write and dump:
            for b in benches.values():
                b.meet(dump)
            write(dump, benches)
            dump, errors, says = read(build, sections(), Path(d) / 'two')
    problems += errors
    if dump:
        mine = lambda sid: not args.only or sid == args.only or sid.startswith(args.only + '.')
        problems += [x for x in wide(dump) if mine(x.split('/')[0])]
        todo, typed = [], {}
        for lang, bench in benches.items():
            part = book_bench.by_lang(dump, lang)
            part = {**part, **{k: [x for x in part[k] if mine(x['section'])] for k in ('blocks', 'widgets', 'items')}}
            todo += book_bench.rules(bench, part)
            for w in part['widgets']:
                at = f"{w['section']}/{w['id']}"
                if 'checks' in w['d']:
                    todo.append(first_cause(bench, w))
                if w['kind'] != 'cell' or 'checks' in w['d'] or not w['d'].get('expect'):
                    continue
                want = says.get(at, [])
                if len(w.get('reject', [])) < 2 or not w.get('accept') or None in want:
                    problems.append(f'{at}: wants an `accept`, two or more `reject`, and a `reply` for each')
                todo += [reply_rule(bench, w, k, code, say) for k, (code, say) in enumerate(zip(w.get('reject', []), want), 1) if say]
                typed[at] = {code: say for code, say in zip(w.get('reject', []), want) if say}
        with ThreadPoolExecutor(jobs) as pool:
            problems += [f'{name}: {said}' for (name, _), said in zip(todo, pool.map(lambda x: x[1](), todo)) if said]
        if args.replies:
            args.replies.write_text(json.dumps(typed, indent=1, ensure_ascii=False) + '\n', encoding='utf-8', newline='\n')
        words = {sid: n for _, sid, _, n, _ in dump['words']}
        target = {sid: n for sid, _, n, _ in sections()}
        if args.words:
            print('\n'.join(f'{sid}: {words.get(sid, 0)} in widgets, target {n}' for sid, n in target.items()))
        problems += [f'{sid}: {words[sid]} words in its widgets, more than its target of {n} (B3)' for sid, n in target.items() if words.get(sid, 0) > n]
    if not args.only:
        proved = facts()
        problems += [f'not so: {what}' for what, true in proved if not true]
        plan = (HERE.parent / 'COURSE.md').read_text(encoding='utf-8') if (HERE.parent / 'COURSE.md').is_file() else ''
        ids = [x['id'] for x in (dump or {'blocks': [], 'widgets': []})['blocks'] + (dump or {'widgets': []})['widgets']]
        problems += [f'COURSE.md does not name `{x}`' for x in ids if f'`{x}`' not in plan]
        problems += [f'the id {x} is used twice' for x, n in Counter(ids).items() if n > 1]
        problems += links(plan) + twice(ROOT / 'src/content/books/evals')
        bait = {line.strip().strip("',") for b in (dump or {'blocks': []})['blocks'] if b['id'] == 'few-and-many' for line in b['code'].split('\n')}
        problems += [f"few-and-many shows {c['id']}, a test question: {c['question']}" for c in rows('cases.csv') if any(c['question'] in x for x in bait)]
    for p in problems:
        print('PROBLEM ' + p.replace('\n', '\n    '))
    if dump:
        cells = [w for w in dump['widgets'] if w['kind'] == 'cell']
        steps = [w for w in cells if 'checks' in w['d']]
        print(f"{len(target)} sections of {sum(target.values())} words, {len(dump['blocks'])} examples, {len(cells) - len(steps)} tasks, {len(steps)} steps with "
              f"{sum(len(w['known']) for w in steps)} known mistakes, {sum(len(w.get('reject', [])) for w in cells)} wrong answers, "
              f"{sum(w['kind'] == 'scene' for w in dump['widgets'])} scenes, {sum(w['kind'] in ('predict', 'spot', 'anatomy') for w in dump['widgets'])} other widgets; {len(todo)} rules" + ('' if args.only else f', {len(proved)} facts'))
    print('OK' if not problems else f'{len(problems)} problems')
    return bool(problems)


if __name__ == '__main__':
    sys.exit(main())
