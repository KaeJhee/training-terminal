"""The checks of a project step outside the page (docs/data/ENGINEERING.md 11): the same rules as `judged` in book-reader.js.

    judge(d, [output, output of each `run`])   what each check finds
    report(d, found)                           the same as text, in the format of a checker on the command line
    prove(widget, run)                         the problems of a step: its key and its other right answers pass every check,
                                               each planted mistake is recognised, and a wrong answer nobody described is not

`d` is the `d` of a widget in `build.py --dump-book`. `run(code)` returns (what it printed, the message of its error or '').
"""
import re

PART = re.compile('\x1e\n?')


def tidy(text, ordered=True):
    text = re.sub(r'[ \t]+$', '', text, flags=re.M).rstrip('\n')
    return text if ordered else '\n'.join(sorted(text.split('\n')))


def cause(known, text):
    """What the author says about an output that looks like this, or ''."""
    fits = lambda when: all(bool(text and re.search(rx, text, re.M)) == bool(yes) for yes, rx in when)
    return next((say for when, say in known or [] if fits(when)), '')


def judge(d, texts, unit='line'):
    """[{name, state: 'pass', 'fail' or 'skip', want, got, cause}]. Words that are no output stand in brackets."""
    ordered, rest, bad, out = d.get('ordered', True), iter(texts[1:]), False, []
    count = lambda n: f"({n} {unit}{'' if n == 1 else 's'})"
    head = lambda x: x.split(' | ' if ' | ' in x else ' ')[0]
    for c in d['checks']:
        text, want = next(rest) if 'run' in c else texts[0], c['want']
        lines = text.split('\n') if text else []
        miss = [x for x in want if x not in lines]
        if bad and c.get('last'):
            out.append({'name': c['name'], 'state': 'skip'})
            continue
        if len(lines) == c['rows'] if 'rows' in c else not miss if 'part' in c else tidy(text, ordered) == tidy('\n'.join(want), ordered):
            out.append({'name': c['name'], 'state': 'pass'})
            continue
        bad, whole = True, 'part' not in c and max(len(lines), len(want)) < 7
        near = [x for x in lines if (head(x) in map(head, miss) if 'part' in c else x not in want)]
        out.append({'name': c['name'], 'state': 'fail', 'cause': cause(c.get('known'), text),
                    'want': [count(c['rows'])] if 'rows' in c else miss if miss and not whole else want,
                    'got': ['(nothing)'] if not lines else [count(len(lines)), *lines] if 'rows' in c else lines if whole else near or [f'(no such {unit})']})
    return out


def report(d, found, error='', title=''):
    """The report of a step as text. `error`: the program stopped, so no check ran."""
    step, total = d.get('step', [1, 1]), len(d['checks'])
    out = [f"STEP {step[0]} of {step[1]}" + (f": {title}" if title else '')]
    if error:
        out += [f'STOP {error}', f"  cause: {cause(d.get('known'), error) or 'not known'}"]
    known = any(f.get('cause') for f in found)
    for f in found:
        out.append(f"{f['state'].upper()} {f['name']}")
        if f['state'] == 'fail':
            for key, rows in (('expected', f['want']), ('got', f['got'])):
                out += [f'  {key}:', *(f'    {x}' for x in rows[:6]), *([f'    (and {len(rows) - 6} more)'] if len(rows) > 6 else [])]
            if f['cause'] or not known:
                out.append(f"  cause: {f['cause'] or 'not known'}")
    passed = sum(f['state'] == 'pass' for f in found)
    return '\n'.join([*out, f'RESULT {passed} of {total} checks passed'] + ([] if passed == total else ['NEXT hint 1']))


def attempt(d, code, run, unit='line'):
    """(what each check finds, '') or ([], the error)."""
    text, error = run(code)
    if error:
        return [], error
    texts = [tidy(text)]
    for c in (c for c in d['checks'] if 'run' in c):
        text, error = run(code + c['run'])
        texts.append(error or tidy((PART.split(text) + [''])[1]))
    return judge(d, texts, unit), ''


def prove(w, run):
    d, unit, problems = w['d'], 'row' if w['lang'] == 'sql' else 'line', []
    say = lambda what, code: problems.append(f"{w['section']}/{w['id']}: {what}:\n{code}")
    told = lambda found, error: cause(d.get('known'), error) if error else ' '.join(f['cause'] for f in found if f.get('cause'))
    for what, code in [('the key', w['key'])] + [('an `accept`', x) for x in w.get('accept', [])]:
        found, error = attempt(d, code, run, unit)
        if error or any(f['state'] != 'pass' for f in found):
            say(f'{what} does not pass: {report(d, found, error=error)}', code)
    found, error = attempt(d, '\n'.join(d['code']), run, unit)
    if not error and all(f['state'] == 'pass' for f in found):
        say('the starting code passes already', '\n'.join(d['code']))
    for m in w['known']:
        found, error = attempt(d, m['code'], run, unit)
        seen = [f['name'] for f in found if f.get('cause') == m['text']] if found else ['' if cause(d.get('known'), error) == m['text'] else None]
        if m['check'] not in seen:
            say(f"the mistake {m['text'][:50]!r} is not recognised: {report(d, found, error=error)}", m['code'])
    for code in w.get('reject', []):
        found, error = attempt(d, code, run, unit)
        if not error and all(f['state'] == 'pass' for f in found):
            say('a `reject` passes every check', code)
        elif told(found, error):
            say(f'a `reject` is for a mistake that nobody described, and the page names a cause for it: {told(found, error)[:60]!r}', code)
    return problems
