"""The checks of a project step outside the page (docs/data/ENGINEERING.md 11): the same rules as `judged` in book-reader.js.

    lacking(d, code, lang)                     what to say about code without what the cell `needs` (R175), or ''; for every `run` cell
    judge(d, [output, output of each `run`])   what each check finds; `Stopped(message)` is no output
    report(d, found)                           the same as text, in the format of a checker on the command line
    proofs(widget, run, typed={})              [(name, rule)] for each program of a step; a rule gives its problem or None:
                                               the key and the other right answers pass every check, a planted mistake gets
                                               its own cause and no other, and a wrong answer nobody described gets none;
                                               a `reject` for each `needs` passes all other checks
    prove(widget, run)                         the problems of all of them

`d` is the `d` of a widget in `build.py --dump-book`. `run(code)` returns (what it printed, the message of its error or '').
"""
import re

PART = re.compile('\x1e\n?')
NOT_SHOWN = 'no `reject` shows what `%s` is for: add a wrong answer that gets the reply %r'


class Stopped(str):
    """What stands in place of the output of a check that stopped with an error (its message) or had no turn (''). It never passes."""


def tidy(text, ordered=True):
    text = re.sub(r'[ \t]+$', '', text, flags=re.M).rstrip('\n')
    return text if ordered else '\n'.join(sorted(text.split('\n')))


def cause(known, text):
    """What the author says about an output that looks like this, or ''. A message lacks every line, so there something must be shown."""
    fits = lambda when: (not isinstance(text, Stopped) or any(yes for yes, _ in when)) and all(bool(text and re.search(rx, text, re.M)) == bool(yes) for yes, rx in when)
    return next((say for when, say in known or [] if fits(when)), '')


def lacking(d, code, lang):
    """`lacking` in book-reader.js. `needs` is [the pattern of words and signs, [[code that must be there, what to say], ...]]."""
    pattern, needs = d.get('needs', ['', []])
    code = ' ' + ''.join('' if m[1] else (m[3] if m[2] else m[0]) + ' ' for m in re.finditer(pattern, code, re.ASCII)) if needs else ''
    return next((say for piece, say in needs if piece not in (code.lower() if lang == 'sql' else code) + '; '), '')


def spare(want, lines, ordered=True):
    """The lines that an output has too many, when all of `want` is there in its order; none if there are more of them than of `want`."""
    rest, more = list(want), []
    for x in lines:
        if x in (rest[:1] if ordered else rest):
            rest.remove(x)
        else:
            more.append(x)
    return more if not rest and len(more) <= len(want) else []


def judge(d, texts, unit='line', lack=''):
    """[{name, state: 'pass', 'fail' or 'skip', want, got, cause, over}]. Words that are no output stand in brackets. `over`:
    the lines too many, which the page sees in any step without a word of the author."""
    ordered, rest, bad, out = d.get('ordered', True), iter(texts[1:]), False, []
    count = lambda n, more='': f"({n} {unit}{'' if n == 1 else 's'}{more or ''})"
    cells, head = lambda x: x.count(' | '), lambda x: x.split(' | ' if ' | ' in x else ' ')[0]
    # What stands beside a missing line: one of the same shape with the same first value. A row of one value has no other name.
    kin = lambda x, m: cells(x) == cells(m) and (head(x) == head(m) or unit == 'row' and not cells(x))
    for c in d['checks']:
        text, want = next(rest) if 'run' in c else texts[0], c['want']
        lines = text.split('\n') if text else []
        miss = [x for x in want if x not in lines]
        if bad and c.get('last'):
            out.append({'name': c['name'], 'state': 'skip'})
            continue
        if 'needs' in c:
            out.append({'name': c['name'], 'state': 'fail', 'cause': lack, 'want': [], 'got': []} if lack else {'name': c['name'], 'state': 'pass'})
            continue
        dead = isinstance(text, Stopped)
        if not dead and (len(lines) == c['rows'] if 'rows' in c else not miss if 'part' in c else tidy(text, ordered) == tidy('\n'.join(want), ordered)):
            out.append({'name': c['name'], 'state': 'pass'})
            continue
        bad, more = True, [x for x in lines if x not in want]
        # More than six lines cannot stand side by side (the report cuts them), so there the two lists say only where they differ.
        long = 'part' not in c and max(len(lines), len(want)) > 6 and lines and not dead
        wrong = ', and these are wrong:' if more else '' if miss else ', twice or in another order'
        out.append({'name': c['name'], 'state': 'fail', 'cause': cause(c.get('known'), text),
                    'want': [count(c['rows'])] if 'rows' in c else [count(len(want), miss and ', and these are missing:'), *miss] if long else miss if miss and 'part' in c else want,
                    'got': ['(could not run)' if dead else '(nothing)'] if not lines else lines if dead else [count(len(lines)), *lines] if 'rows' in c
                    else [count(len(lines), wrong), *more] if long else lines if 'part' not in c
                    else [x for x in more if any(kin(x, m) for m in miss)] or [f'(no such {unit})']})
    # Nobody can foresee what a learner prints to look at it.
    at = next((f for f, c in zip(out, d['checks']) if f['state'] == 'fail' and 'run' not in c and 'needs' not in c), None)
    if at and not any(f.get('cause') for f in out):
        at['over'] = spare(d['expect'], texts[0].split('\n'), ordered)
        if at['over']:
            add = 'add a SELECT' if unit == 'row' else 'print it' if len(at['over']) == 1 else 'print them'
            at['cause'] = f"All the others are right. Did you {add} to look at something? Then take that {'SELECT' if unit == 'row' else 'print'} out."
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
            for key, rows in (('expected', f['want']), ('got', f['got']), ('too many', [x or '(an empty line)' for x in f.get('over', [])])):
                out += rows and [f'  {key}:', *(f'    {x}' for x in rows[:6]), *([f'    (and {len(rows) - 6} more)'] if len(rows) > 6 else [])]
            if f['cause'] or not known:
                out.append(f"  cause: {f['cause'] or 'not known'}")
    passed = sum(f['state'] == 'pass' for f in found)
    return '\n'.join([*out, f'RESULT {passed} of {total} checks passed'] + ([] if passed == total else ['NEXT hint 1']))


def attempt(d, code, run, lang):
    """(what each check finds, '') or ([], the error)."""
    named = lambda error: 'no end' if error == 'interrupted' else error      # as the page says it: `shows: no end*`
    text, error = run(code)
    if error:
        return [], named(error)
    texts, own = [tidy(text)], len(PART.split(text))
    # What a check gave stands behind the last mark, and there is one mark more than the program alone prints. A Python program
    # that ends itself with `exit()` would end its checks too.
    left = f'try:\n    exec({code!r}, globals())\nexcept SystemExit:\n    pass\n'
    for c in (c for c in d['checks'] if 'run' in c):
        for program in (code, left) if lang == 'python' else (code,):
            text, error = run(program + c['run'])
            if error or len(PART.split(text)) > own:
                break
        texts.append(Stopped(named(error)) if error or len(PART.split(text)) <= own else tidy(PART.split(text)[-1]))
    return judge(d, texts, 'row' if lang == 'sql' else 'line', lacking(d, code, lang)), ''


UNKNOWN = 'This page does not know this mistake'


def proofs(w, run, typed=None):
    d, at, start = w['d'], f"{w['section']}/{w['id']}", '\n'.join(w['d']['code'])
    passes = lambda found, error: not error and all(f['state'] == 'pass' for f in found)

    def rule(name, code, wrong):
        """`wrong` gets (what each check finds, the error, the causes that the page names) and says what is wrong with them."""
        def look():
            found, error = attempt(d, code, run, w['lang'])
            causes = [('', cause(d.get('known'), error))] if error else [(f['name'], f.get('cause')) for f in found]
            said = wrong(found, error, [(check, text) for check, text in causes if text])
            return said and f'{said}:\n{code}\n{report(d, found, error)}'
        return f'{at} {name}', look

    def planted(m):
        def wrong(found, error, causes):
            if (m['check'], m['text']) not in causes:
                return f"the mistake {m['text'][:50]!r} is not recognised" + (f" at the check {m['check']!r}" if m['check'] else '')
            more = next((text for _, text in causes if text != m['text']), None)
            return more and f"the mistake {m['text'][:50]!r} gets another cause too, {more[:50]!r}: let `from` make one mistake"
        return wrong

    def nobody(found, error, causes):
        if passes(found, error):
            return 'a `reject` passes every check'
        if [f['name'] for f in found if f['state'] == 'fail'] == [c['name'] for c in d['checks'] if 'needs' in c]:
            return None
        own = [f['cause'] for f in found if f.get('over')]           # what the page says of a line too many is no guess
        causes = [text for _, text in causes if text not in own]
        return causes and f'a `reject` is for a mistake that nobody described, and the page names a cause for it, {causes[0][:50]!r}'

    def reader(starts):
        """What somebody typed: `Yes`, a cause that the page names (there may be others beside it), or that it knows none."""
        def wrong(found, error, causes):
            got = ['Yes'] if passes(found, error) else [text for _, text in causes] or [UNKNOWN]
            return None if any(text.startswith(starts) for text in got) else f'must get {starts!r}, got {got}'
        return wrong
    right = lambda what: lambda found, error, _: None if passes(found, error) else f'{what} does not pass'
    out = [rule('key', w['key'], right('the key')),
           rule('start', start, lambda found, error, _: 'the starting code passes already' if passes(found, error)
                else 'the starting code never ends' if error.startswith(('no end', 'interrupted')) else None)]
    out += [rule(f'accept {k}', code, right('an `accept`')) for k, code in enumerate(w.get('accept', []), 1)]
    out += [rule(f'known {k}', m['code'], planted(m)) for k, m in enumerate(w['known'], 1)]
    out += [rule(f'reject {k}', code, nobody) for k, code in enumerate(w.get('reject', []), 1)]
    out += [rule(f'typed {k}', code, reader(starts)) for k, (code, starts) in enumerate((typed or {}).items(), 1)]
    needs, shown = [say for _, say in d.get('needs', ['', []])[1]], lambda say: any(
        f['state'] == 'fail' and f['cause'] == say and not f['want'] for code in w.get('reject', []) for f in attempt(d, code, run, w['lang'])[0])
    return out + [(f'{at} needs {k}', lambda say=say: None if shown(say) else NOT_SHOWN % ('needs', say)) for k, say in enumerate(needs, 1)]


def prove(w, run):
    return [f'{name}: {said}' for name, look in proofs(w, run) if (said := look())]
