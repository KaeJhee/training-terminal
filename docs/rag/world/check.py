"""Runs every snippet of cells/*.md by the rules of the finished books, and proves what the course says about its invented data.

    python docs/rag/world/check.py                 everything; prints OK or the problems
    python docs/rag/world/check.py --write         first fills in each `output` and `expect` with what the code gives
    python docs/rag/world/check.py --only words.hits   one chapter or one section (the facts and COURSE.md are left out)
    python docs/rag/world/check.py --words         words in the widgets of each section, beside its target
    python docs/rag/world/check.py --replies FILE  writes what each wrong answer must be told into FILE, and keeps what else stands there.
                                                     FILE is tests/fixtures/book_replies.rag.json, which the gate reads
    python docs/rag/world/check.py --programs FILE writes the files, the tables, and each program that ran here with what it gave, for page.mjs

How it works: the snippets stand in the grammar of the book (docs/v5/READER.md 5, docs/data/ENGINEERING.md 3 and 11), so a writer can copy
them. This script puts them into a throw-away book, reads it with the real parser of build.py, and runs it on the real benches of
tests/book_bench.py: SQL in the page's own SQLite, Python in this Python. The chapters are those of COURSES in build.py. The book is read twice: as a draft, and once as a
finished book with terms.json beside it, for only then the build is red on a long sentence (B10) and on a word before its page (B11).
As soon as a chapter stands in src/content/books/rag/, each block of its cells must stand there letter by letter. The files, the tables,
the plan of the sections and the list of the glossary stand there already, and must be the same as here (`twice`).
One line is added here, and a writer leaves it out: `reply:` below a `reject` is what the reader must see for that wrong answer.
In tests/fixtures/book_replies.rag.json stand, for each task and step, also right answers that a reader would type in another way.
They are typed there by hand, with the reply "Yes", and the gate runs them. What the course says about its data is proved in
tests/rag_world.py, and tests/book_gate.py shows each fact red on a broken copy."""
import argparse, contextlib, io, json, re, shutil, sys, tempfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from itertools import zip_longest
from pathlib import Path
from types import SimpleNamespace

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path[:0] = [str(HERE), str(ROOT / 'tests'), str(ROOT / 'tests' / 'lib')]
import book_bench
import book_gate
import rag_world
import step_checks

build = book_gate.load_build()
CHAPTERS = [*build.COURSES['rag']['chapters']]
HEAD = re.compile(r'^# ([a-z]+\.[a-z-]+) (.+?) \((\d+)\)$', re.M)
PHONE = 34
COMMON = ['token', 'vector', 'agent', 'overlap', 'citation', 'baseline']      # `common_words` of book.json, COURSE.md 8
REPLIES = 'tests/fixtures/book_replies.rag.json'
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
    book, says = folder / 'books' / 'rag', {}
    book.mkdir(parents=True)
    shutil.copytree(HERE / 'files', book / 'files')
    shutil.copy(HERE / 'world.sql', book / 'world.sql')
    plan = [{'id': s, 'sections': [{'id': i, 'title': t, 'words': n, 'for': []} for i, t, n, _ in parts if i.startswith(s + '.')]} for s in CHAPTERS]
    (book / 'book.json').write_text(json.dumps({'title': 'RAG', 'final': False, 'common_words': [], 'chapters': plan}), encoding='utf-8')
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
        build.dump_book(ROOT, 'rag', folder)
    raw = out.buffer.getvalue().decode('utf-8')
    errors = [x for x in err.getvalue().split('\n') if x]
    return json.loads(raw) if raw else None, errors + (finished(build, book, plan, folder) if not errors else []), says


def finished(build, book, plan, folder):
    """What the build says about the widgets' own text as soon as the book is `final`: B10 (a sentence of more than 30 words)
    and B11 (a word of the glossary before its page). What it says about the missing text of the chapters is left out."""
    (book / 'book.json').write_text(json.dumps({'title': 'RAG', 'final': True, 'common_words': COMMON, 'chapters': plan}), encoding='utf-8')
    (folder / 'glossary' / 'rag').mkdir(parents=True)
    (book / '00-welcome.md').write_text('This text stands here for the welcome page.\n', encoding='utf-8')
    terms = json.loads((HERE / 'terms.json').read_text(encoding='utf-8'))
    (folder / 'glossary' / 'rag' / 'terms.json').write_text(json.dumps({s: {t: [] for t in ids} for s, ids in terms.items()}), encoding='utf-8')
    out, err = io.TextIOWrapper(io.BytesIO(), encoding='utf-8'), io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
        build.dump_book(ROOT, 'rag', folder)
    said = [x for x in err.getvalue().split('\n') if x]
    if not any('[B2]' in x for x in said):
        return ['the second reading, as a finished book, did not happen: ' + '; '.join(said[:3])]
    return [x for x in said if '[B10]' in x and 'a sentence of' in x or '[B11]' in x and 'never shows' not in x]


def written():
    """Each block of cells/ stands letter by letter in its chapter, as soon as the chapter is there."""
    out = []
    for k, stem in enumerate(CHAPTERS, 1):
        f = ROOT / 'src' / 'content' / 'books' / 'rag' / f'{k:02d}-{stem}.md'
        text = f.read_text(encoding='utf-8') if f.is_file() else ''
        for sid, _, _, body in sections() if text else ():
            if sid.startswith(stem + '.') and f'{{#{sid}}}' in text:
                blocks = re.findall(r'^```(?:(?:python|sql) body|widget) .*?^```$', replies(body)[0], re.M | re.S)
                out += [f'{f.name} and cells/{k}-{stem}.md differ in {sid}: {b.split(chr(10))[0][3:]}' for b in blocks if b not in text]
    return out


def typed_rules(dump, typed, mine):
    """The file of the replies: two right answers or more for each task and step, all wrong ones of cells/*.md with the reply that stands
    there, and nothing without a cell. `mine`: the sections that were asked for."""
    have, cells = book_bench.typed_by_readers('rag'), [w for w in dump['widgets'] if w['kind'] == 'cell' and ('checks' in w['d'] or w['d'].get('expect'))]
    names = {f"{w['section']}/{w['id']}" for w in cells}
    return ([f'the replies have {x}, and there is no such task' for x in sorted(set(have) - names) if mine(x.split('/')[0])]
            + [f'{x}: the replies want two or more right answers in other words' for x in sorted(names) if mine(x.split('/')[0]) and sum(say == 'Yes' for say in have.get(x, {}).values()) < 2]
            + [f"{x}: the replies lack a wrong answer of the cell, or say something else to it: run check.py --only {x.split('.')[0]} --replies {REPLIES}" for x in sorted(typed) if not typed[x].items() <= have.get(x, {}).items()])


def twice():
    """The data and the plan stand in the book, too. The two copies must be one, and none may have a file that the other lacks."""
    content = ROOT / 'src' / 'content'
    folder, terms = content / 'books' / 'rag', content / 'glossary' / 'rag' / 'terms.json'
    names = lambda home: {f.relative_to(home).as_posix(): f.read_bytes() for f in [*(home / 'files').iterdir(), home / 'world.sql'] if f.is_file()}
    here, there = names(HERE), names(folder)
    out = [f'{x} here and in src/content/books/rag/ are not the same' for x in sorted({*here, *there}) if here.get(x) != there.get(x)]
    plan = json.loads((folder / 'book.json').read_text(encoding='utf-8'))
    if [(x['id'], x['title'], x['words']) for c in plan['chapters'] for x in c['sections']] != [x[:3] for x in sections()]:
        out.append('book.json and the cells name a section, its title or its target differently')
    if plan['common_words'] != COMMON:
        out.append(f"book.json has the common words {plan['common_words']}, and COMMON is {COMMON}")
    if {s: [*x] for s, x in json.loads(terms.read_text(encoding='utf-8')).items()} != json.loads((HERE / 'terms.json').read_text(encoding='utf-8')):
        out.append('terms.json here and in src/content/glossary/rag/ name other entries')
    return out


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


def texts():
    """The files and the tables, as tests/rag_world.py wants them."""
    return {f.name: f.read_text(encoding='utf-8') for f in sorted((HERE / 'files').iterdir())}, (HERE / 'world.sql').read_text(encoding='utf-8')


def links(plan):
    """The links of COURSE.md to the books that are written: p: Python, s: SQL, d: and e: the two finished courses."""
    books = {k: {x['id'] for c in json.loads((ROOT / 'src/content/books' / b / 'book.json').read_text(encoding='utf-8'))['chapters'] for x in c['sections']}
             for k, b in (('p', 'python'), ('s', 'sql'), ('d', 'data'), ('e', 'evals'))}
    return [f'COURSE.md names {k}:{x}, and that book has no such section' for k, x in sorted(set(re.findall(r'\b([psde]):([a-z]+\.[a-z-]+)', plan))) if x not in books[k]]


def entries(plan):
    """Each entry of terms.json stands in the plan of its own section as a link, `[[id]]`, and in the table of section 8:
    the build is red on a page that lacks one of them (B11), and a writer reads the plan of the section, not the table."""
    terms = json.loads((HERE / 'terms.json').read_text(encoding='utf-8'))
    parts, out = re.split(r'\n(?=\*\*\d\.\d `)', plan), []
    table = {no: re.findall(r'`([a-z0-9-]+)`', row) for no, row in re.findall(r'^\| (\d\.\d) \| (.*) \|$', plan.partition('\n## 8. ')[2], re.M)}
    for m, part in ((re.match(r'\*\*(\d\.\d) `([a-z.-]+)`', p), p) for p in parts[1:]):
        line = re.search(r'Links: ((?:`\[\[[a-z0-9-]+\]\]`(?:, )?)+)', part)
        said, want = re.findall(r'\[\[([a-z0-9-]+)\]\]', line[1] if line else ''), [*terms.pop(m[2], {})]
        out += [f"COURSE.md {m[1]} {m[2]}: {where} {', '.join(ids) or 'no entry'}, and terms.json has {', '.join(want) or 'none'}"
                for where, ids in (('`Links:` names', said), ('the table of section 8 names', table.get(m[1], []))) if sorted(ids) != sorted(want)]
    return out + [f'terms.json has the section {sid}, and COURSE.md has not' for sid in terms]


def listen(bench):
    """From now on `bench.heard` keeps each program that runs, with what it gave."""
    go, bench.heard = bench.go, {}

    def heard(front, code, how):
        r = go(front, code, how)
        if how != 'read':
            bench.heard['\n'.join([*front, code])] = r
        return r
    bench.go = heard


def ran(dump, benches):
    """[{lang, name, code, out, error, want}] of all programs that ran, for page.mjs. `want` is what the book will show, where it shows it."""
    typed, own, out = book_bench.typed_by_readers('rag'), {}, []
    for b in dump['blocks']:
        own.setdefault(b['code'], (f"{b['section']}/{b['id']}", b['output'] if b['lang'] == 'python' and not b['error'] else None))
    for w in dump['widgets']:
        d, at = w['d'], f"{w['section']}/{w['id']}"
        want = '\n'.join(d['expect']) if w['kind'] == 'cell' and d.get('expect') and d.get('ordered', True) else None
        right = [w.get('key'), *w.get('accept', []), *(code for code, say in typed.get(at, {}).items() if say == 'Yes')]
        for name, codes in (('right', right), ('reject', w.get('reject', [])), ('known', [m['code'] for m in w.get('known', [])]),
                            ('start', ['\n'.join(d['code'])] if isinstance(d.get('code'), list) else [])):
            for k, code in enumerate(codes):
                if code:
                    own.setdefault(code, (f'{at} {name} {k}', want if name == 'right' else None))
    for lang, bench in benches.items():
        for code, r in bench.heard.items():
            name, want = own.get(code) or next(((f'{at}, with a check behind it', None) for x, (at, _) in own.items() if code.startswith(x + '\n') or repr(x) in code), ('?', None))
            lines = [x.strip() for x in r.get('whole', '').split('\n')]
            error = '' if r['ok'] else next((x for x in lines[-4:] if lang == 'python' and bench.NAMED.match(x)), r['error'])
            out.append({'lang': lang, 'name': name, 'code': code, 'out': r['stdout'], 'error': error, 'want': want})
    return out


def wide(dump):
    """A phone shows 34 characters (R73). Here that is a rule, for all that a reader is shown.
    Rows of SQL are left out: the page draws them as a table (R107)."""
    rows = [(f"{b['section']}/{b['id']}", (b['code'] + ('\n' + (b['output'] or '') if b['lang'] == 'python' else '')).split('\n')) for b in dump['blocks']]
    for w in dump['widgets']:
        d = w['d']
        rows.append((f"{w['section']}/{w['id']}", [*(d.get('code') or []), *(d.get('expect') or [] if w['lang'] == 'python' else []), *(w.get('key', '').split('\n') if 'checks' in d else [])]))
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


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    for flag in ('--write', '--words'):
        ap.add_argument(flag, action='store_true')
    ap.add_argument('--only')
    ap.add_argument('--replies', type=Path)
    ap.add_argument('--programs', type=Path)
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding='utf-8')
    problems, jobs = [], 10
    benches = {t: book_bench.bench_for(t, SimpleNamespace(jobs=jobs), None) for t in ('python', 'sql')}
    for bench in benches.values() if args.programs else ():
        listen(bench)
    with tempfile.TemporaryDirectory() as d:
        dump, errors, says = read(build, sections(), Path(d) / 'one')
        if args.write and dump:
            for b in benches.values():
                b.meet(dump)
            write(dump, benches)
            dump, errors, says = read(build, sections(), Path(d) / 'two')
    problems += errors + written() + twice()
    if dump:
        # tests/reader.mjs takes these words in the reply to a right answer for a failure, and the names of the checks stand there.
        problems += [f"{w['section']}/{w['id']}: the name of a check holds a word of a failure: {c['name']}" for w in dump['widgets']
                     for c in w['d'].get('checks', []) if re.search(r'Failed|Not checked|cause', c['name'])]
        mine = lambda sid: not args.only or sid == args.only or sid.startswith(args.only + '.')
        problems += [x for x in wide(dump) if mine(x.split('/')[0])]
        todo, typed = [], {}
        for w in dump['widgets']:
            at = f"{w['section']}/{w['id']}"
            if w['kind'] == 'cell' and 'checks' not in w['d'] and w['d'].get('expect') and mine(w['section']):
                want = says.get(at, [])
                if len(w.get('reject', [])) < 2 or not w.get('accept') or None in want:
                    problems.append(f'{at}: wants an `accept`, two or more `reject`, and a `reply` for each')
                typed[at] = {code: say for code, say in zip(w.get('reject', []), want) if say}
        if args.replies:
            old = json.loads(args.replies.read_text(encoding='utf-8')) if args.replies.is_file() else {}
            order = [f"{w['section']}/{w['id']}" for w in dump['widgets']]
            both = {at: {**{code: say for code, say in old.get(at, {}).items() if code not in typed.get(at, {})}, **typed.get(at, {})} for at in {*old, *typed}}
            both = {at: both[at] for at in sorted(both, key=lambda at: order.index(at) if at in order else len(order))}
            args.replies.write_text(json.dumps(both, indent=1, ensure_ascii=False) + '\n', encoding='utf-8', newline='\n')
        problems += typed_rules(dump, typed, mine)
        for lang, bench in benches.items():
            part = book_bench.by_lang(dump, lang)
            part = {**part, **{k: [x for x in part[k] if mine(x['section'])] for k in ('blocks', 'widgets', 'items')}}
            todo += book_bench.rules(bench, part)
            for w in part['widgets']:
                at = f"{w['section']}/{w['id']}"
                if 'checks' in w['d']:
                    todo.append(first_cause(bench, w))
                todo += [reply_rule(bench, w, k, code, say) for k, (code, say) in enumerate(typed.get(at, {}).items(), 1)]
        with ThreadPoolExecutor(jobs) as pool:
            problems += [f'{name}: {said}' for (name, _), said in zip(todo, pool.map(lambda x: x[1](), todo)) if said]
        if args.programs:
            files, world = texts()
            course = {'world': world, 'setup': build.python_setup(files), 'programs': ran(dump, benches)}
            args.programs.write_text(json.dumps(course, ensure_ascii=False), encoding='utf-8', newline='\n')
        words = {sid: n for _, sid, _, n, _ in dump['words']}
        target = {sid: n for sid, _, n, _ in sections()}
        if args.words:
            print('\n'.join(f'{sid}: {words.get(sid, 0)} in widgets, target {n}' for sid, n in target.items()))
        problems += [f'{sid}: {words[sid]} words in its widgets, more than its target of {n} (B3)' for sid, n in target.items() if words.get(sid, 0) > n]
    if not args.only:
        proved = [(what, holds()) for what, holds in rag_world.facts(*texts())]
        problems += [f'not so: {what}' for what, true in proved if not true]
        plan = (HERE.parent / 'COURSE.md').read_text(encoding='utf-8') if (HERE.parent / 'COURSE.md').is_file() else ''
        ids = [x['id'] for x in (dump or {'blocks': [], 'widgets': []})['blocks'] + (dump or {'widgets': []})['widgets']]
        problems += [f'COURSE.md does not name `{x}`' for x in ids if f'`{x}`' not in plan]
        problems += [f'the id {x} is used twice' for x, n in Counter(ids).items() if n > 1]
        planned = [(sid, title, int(n)) for sid, title, n in re.findall(r'^\*\*\d\.\d `([a-z.]+)` (.+?)\*\* \((\d+)\)', plan, re.M)]
        problems += [f'COURSE.md and the cells name a section, its title or its target differently: {a} and {b}' for a, b in zip_longest(planned, [x[:3] for x in sections()]) if a != b]
        problems += links(plan) + entries(plan)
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
