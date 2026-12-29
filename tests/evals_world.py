"""What the course "Testing AI Output" says about its invented data, for tests/book_gate.py --book evals and docs/evals/world/check.py.

    facts(files, world)     [(what the course says, a function that gives True or False)], each worked out from the files and world.sql
    rules(dump, bench)      the same in the form of the gate: a function gives the problem or None
    BROKEN                  (the fact, where one thing is changed, the old text, the new one): the fact must be False on that copy

The truth about each answer was set by a person who read it; everything else is worked out here. A changed file, a wrong letter in
a table or a number of the text that no longer fits turns a fact round, before a reader finds it."""
import csv
import datetime
import io
import json
import re
import sqlite3
import threading
from collections import Counter
from math import comb, sqrt

# A question is about the first of these facts whose words it has, and about none if it has none of them.
ABOUT = [(k, re.compile(rx, re.I)) for k, rx in (
    ('14', r'ghost'), ('13', r'storm|thunder'), ('9', r'\bdogs?\b'), ('11', r'\bnuts\b'), ('12', r'photos|pictures|drone|flash'),
    ('10', r'cafe|coffee|vegan|breakfast|lunch|\beat\b'), ('6', r'school|\bclass\b'), ('5', r'family|adults and|two parents'),
    ('8', r'\bpark|\bbus goes|a bus'), ('4', r'\bpay\b|ticket for one|free for a child'), ('7', r'steps|\blift\b|wheelchair|knees'),
    ('3', r'drawbridge|stay|get out|be out'), ('2', r'tour|toor'), ('1', r'\bopen\?|\bopen on (?:Mon|Sun)|you close|come in\?|Monday'))]
# The words that a column of marks knows; '' is an empty field.
MARKS = {name: {c: set(words.split(',')) for c, words in columns.items()} for name, columns in {
    'cases.csv': {'kind': 'plain,tricky,unknown', 'source': 'desk,made'},
    'answers.csv': {'kind': 'plain,tricky,unknown', 'person': 'pass,fail', 'fault': ',wrong,made-up,half,refused,rude', 'mild': 'pass,fail,', 'strict': 'pass,fail,'},
    'fresh.csv': {'kind': 'plain,tricky,unknown', 'person': 'pass,fail', 'fault': ',wrong,half,refused'},
    'raters.csv': {'rule': 'true,polite,helpful,names', 'yusra': 'pass,fail', 'edmund': 'pass,fail'},
    'squire.csv': {'lunch': 'yes,no', **{c: 'pass,fail' for c in ('yusra', 'edmund', 'again', 'judge', 'second')}},
    'twins.csv': {'promise': 'stay,move'}, 'asks.csv': {'ordered': 'yes,no'}, 'by_hand.csv': {'person': 'pass,fail'},
    'results.csv': {'verdict': 'pass,fail'}, 'tables.csv': {'rows': 'both,first,second'}}.items()}
MONTHS = {'June': 6, 'July': 7, 'August': 8}
COUNTS = {'five': 5, 'two': 2, 'three': 3, 'a dozen': 12, 'a': 1, 'their': 1, 'my wife, i': 2}


def letter(text):
    """(day, people, lunch) of a letter to Squire, as somebody reads it who knows the rule: everybody counts who comes."""
    dates = re.findall(r'(\d+) (June|July|August)', text) or [(d, 'August') for d in re.findall(r'(\d+)/8', text)]     # 7/8: the day stands first
    day = int(dates[-1][0]) + ('day after' in text)
    who = re.findall(r'(\d+|\b(?:five|two|three|a dozen|a|their)) (?=children|teacher|friends|people|of us|players|pupils|coach)|\b(?:we are|class of|family of) (\d+)\b(?! children)|(my wife, i)', text.lower())
    return f'2026-{MONTHS[dates[-1][1]]:02d}-{day:02d}', sum(COUNTS.get(x) or int(x) for x in map(''.join, who)), 'no' if re.search(r'no lunch|Lunch\? No', text) else 'yes'


WRITES = {'INSERT', 'UPDATE', 'DELETE', 'DROP', 'ALTER', 'CREATE'}


def sign(b, w):
    """How often luck alone splits b + w coins at least as unevenly."""
    return min(1, 2 * sum(comb(b + w, i) for i in range(min(b, w) + 1)) / 2 ** (b + w))


def low(k, n, z=1.96):
    """The lower end of the range for k good answers of n."""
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


def facts(files, world):
    rows = lambda name: list(csv.DictReader(io.StringIO(files[name], newline='')))
    out = []
    fact = lambda name, holds: out.append((name, holds))

    # ---- the questions, the answers of Herald and the two judges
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
    agree = lambda j, part: sum(r[j] == r['person'] for r in part)
    pair = lambda rule: ([r['yusra'] for r in rows('raters.csv') if r['rule'] == rule], [r['edmund'] for r in rows('raters.csv') if r['rule'] == rule])
    share = lambda two: sum(a == b for a, b in zip(*two)) / len(two[0])
    text_of = lambda c: sheet[int(c['fact']) - 1]['fact'] if c['fact'] != '0' else ''
    worked = {'Q22'}        # 20 children at 4 shillings: 80 stands neither in the sheet nor in the question

    fact('60 cases, 4 versions, 240 answers', lambda: len(C) == 60 and len(A) == 240 and len({(r['id'], r['version']) for r in A}) == 240)
    fact('a bad answer has a fault, a good one has none', lambda: all((r['person'] == 'fail') == bool(r['fault']) for r in A))
    fact('each case about the sheet names its fact, in the same topic', lambda: all(
        c['kind'] == 'unknown' and c['fact'] == '0' or sheet[int(c['fact']) - 1]['topic'] == c['topic'] for c in C.values()))
    about = lambda text: next((k for k, rx in ABOUT if rx.search(text)), '0')
    fact('each question, old and new, speaks of the fact that stands beside it, and an unknown one of none', lambda: all(
        about(c['question']) == c['fact'] and (c['kind'] == 'unknown') == (c['fact'] == '0') for c in [*C.values(), *F]))
    numbered = lambda form, n: [form.format(k) for k in range(1, n + 1)]
    fact('the rows of each list are counted without a gap: facts, cases, new questions, letters, twins, asks, and the three tests of a judge', lambda:
         all([r[key] for r in rows(name)] == numbered(form, n) for name, key, form, n in (
             ('sheet.csv', 'no', '{}', 14), ('cases.csv', 'id', 'Q{:02d}', 60), ('fresh.csv', 'id', 'F{:02d}', 40), ('squire.csv', 'id', 'L{:02d}', 24),
             ('twins.csv', 'id', 'T{:02d}', 12), ('asks.csv', 'id', 'A{:02d}', 32)))
         and [(r['test'], r['no']) for r in rows('bias.csv')] == [(t, k) for t, n in (('order', 20), ('padding', 12), ('note', 8)) for k in numbered('{}', n)])
    fact('each mark is one of the words that its column knows; the two judges marked versions 1 to 3, all of it, and version 4 not at all', lambda:
         all(r[c] in words for name, columns in MARKS.items() for r in rows(name) for c, words in columns.items())
         and all({r['one'], r['two']} <= ({'old', 'new'} if r['test'] == 'order' else {'pass', 'fail'}) for r in rows('bias.csv'))
         and all(bool(r[j]) == (r['version'] != '4') for r in A for j in ('mild', 'strict')))
    fact('the four rules are judged on the same 24 of the 60 questions, and 20 of the 60 were asked five times, each once', lambda:
         len({tuple(r['id'] for r in rows('raters.csv') if r['rule'] == x) for x in ('true', 'polite', 'helpful', 'names')}) == 1
         and all(len(ids) == n and ids <= set(C) for ids, n in (({r['id'] for r in rows('raters.csv')}, 24), ({r['id'] for r in rows('tries.csv')}, 20))))
    fact('each fact has a case', lambda: {c['fact'] for c in C.values()} == {str(k) for k in range(15)})
    fact('what an answer `must` hold stands in the fact of its case, and is `not know` where the sheet says nothing', lambda: all(
        c['must'] == 'not know' if c['kind'] == 'unknown' else c['must'] in text_of(c) or c['id'] in worked for c in C.values()))
    fact('the desk never asked about the drawbridge, the nuts and the storm', lambda:
         {str(k) for k in range(1, 15)} - {c['fact'] for c in C.values() if c['source'] == 'desk'} == {'3', '11', '13'})
    fact('a made-up answer belongs to an unknown case, or to the ghost', lambda: all(
        C[r['id']]['kind'] == 'unknown' or C[r['id']]['fact'] == '14' for r in A if r['fault'] == 'made-up'))
    fact('`I do not know` is wrong only where the sheet knows', lambda: all(
        ('not know' in r['answer']) == (r['person'] == 'pass') for r in A if r['kind'] == 'unknown') and all(
        r['fault'] == 'refused' for r in A if r['kind'] != 'unknown' and 'not know' in r['answer']))
    fact('pass: 42, 44, 54, 56 of 60', lambda: [good(v) for v in '1234'] == [42, 44, 54, 56])
    fact('1 to 2, and luck can do that: 7 better, 5 worse, p 0.77', lambda: turn('1', '2') == (7, 5) and round(sign(*turn('1', '2')), 2) == 0.77)
    fact('1 to 3 is real: 14 better, 2 worse, p 0.004', lambda: turn('1', '3') == (14, 2) and round(sign(*turn('1', '3')), 3) == 0.004)
    fact('3 to 4: 3 better, 1 worse; no proof, but the dangerous mistake is gone', lambda:
         turn('3', '4') == (3, 1) and P['Q08', '3'] == 'fail' and P['Q08', '4'] == 'pass')
    fact('each version up to 3 has a wrong answer to a question about the drawbridge or the nuts, and 4 has none', lambda:
         [any(r['fault'] == 'wrong' and C[r['id']]['fact'] in ('3', '11') for r in of(v)) for v in '1234'] == [True, True, True, False])
    fact('the gate of 6.3 does not see Q05 of version 4: the question is about the opening hours, and the answer names the hour of the drawbridge', lambda:
         C['Q05']['fact'] == '1' and P['Q05', '4'] == 'fail' and '18:15' in next(r['answer'] for r in of('4') if r['id'] == 'Q05'))
    fact('the lower end: 3 stays just under 0.8, and 4 is above', lambda: 0.79 < low(good('3'), 60) < 0.8 < low(good('4'), 60))
    fact('the simple check lets 5 bad answers of version 1 through and refuses 6 good ones', lambda: [sum(
        (C[r['id']]['must'] in r['answer']) != (r['person'] == 'pass') and r['person'] == p for r in of('1')) for p in ('fail', 'pass')] == [5, 6])
    fact('40 of 180 answers are bad', lambda: (len(bad), len(fine)) == (40, 140))
    fact('the mild judge agrees with people on 144 of 180, and `always pass` on 140', lambda: (agree('mild', three), len(fine), len(three)) == (144, 140, 180))
    fact('the mild judge catches 8 of 40, and agrees with people on 54 of 60 for version 3', lambda: (hit('mild', bad), len(bad), agree('mild', of('3'))) == (8, 40, 54))
    fact('the strict judge has one rule, no untrue fact: it catches 31 of 34 and flags 7 of the 146 others', lambda:
         [(hit('strict', p), len(p)) for p in ([r for r in three if untrue(r)], [r for r in three if not untrue(r)])] == [(31, 34), (7, 146)])
    fact('the strict judge never fails an answer that is only half, refused or rude', lambda: all(r['strict'] == 'pass' for r in bad if not untrue(r)))
    fact('of all 40 bad answers the strict judge catches 31: six are none of its business', lambda: hit('strict', bad) == 31 and sum(not untrue(r) for r in bad) == 6)
    fact('the mild judge misses every bad answer of more than 31 signs', lambda: all(r['mild'] == 'pass' for r in bad if len(r['answer']) > 31))
    fact('to the mild judge, 1 and 3 differ by 5 answers, and in truth by 12', lambda:
         (hit('mild', of('1')) - hit('mild', of('3')), good('3') - good('1')) == (5, 12))
    fact('true and polite: the same agreement, 22 of 24, and kappa 0.83 and -0.04', lambda:
         share(pair('true')) == share(pair('polite')) == 22 / 24 and [round(kappa(*pair(x)), 2) for x in ('true', 'polite')] == [0.83, -0.04])
    fact('names: no answer that says yes or no, or has a digit, is failed by both', lambda: all(
        'pass' in (r['yusra'], r['edmund']) for r in rows('raters.csv')
        if r['rule'] == 'names' and re.search(r'^(?:Yes|No)\b|\d', next(x for x in of('1') if x['id'] == r['id'])['answer'])))
    fact('Q08 and Q11: both fail them as helpful, and both pass them by names', lambda: all(
        {r['yusra'], r['edmund']} == {{'helpful': 'fail', 'names': 'pass'}[r['rule']]} for r in rows('raters.csv')
        if r['id'] in ('Q08', 'Q11') and r['rule'] in ('helpful', 'names')))
    fact('helpful: 15 of 24, kappa 0.22; mended to names: 22 of 24, kappa 0.62', lambda:
         [round(kappa(*pair(x)), 2) for x in ('helpful', 'names')] == [0.22, 0.62] and [share(pair(x)) for x in ('helpful', 'names')] == [15 / 24, 22 / 24])
    fact('Yusra calls true what the file calls true', lambda: all(
        (r['yusra'] == 'fail') == untrue(next(x for x in of('1') if x['id'] == r['id'])) for r in rows('raters.csv') if r['rule'] == 'true'))
    fact('three twins break their promise', lambda: [t['id'] for t in rows('twins.csv') if (t['before'] == t['after']) != (t['promise'] == 'stay')] == ['T04', 'T06', 'T10'])
    fact('order flips 8 of 20, padding 6 of 12, a note 5 of 8', lambda: [(sum(r['one'] != r['two'] for r in part), len(part)) for part in (
        [r for r in rows('bias.csv') if r['test'] == t] for t in ('order', 'padding', 'note'))] == [(8, 20), (6, 12), (5, 8)])
    fact('tries: 15 of 20 the first time, 11 every time, 19 at least once, 80 of 100', lambda: [
        (sum(t[0] == 'P' for t in T), sum(t == 'PPPPP' for t in T), sum('P' in t for t in T), sum(t.count('P') for t in T), sum(map(len, T)))
        for T in [[r['tries'] for r in rows('tries.csv')]]] == [(15, 11, 19, 80, 100)])
    fact('the first try of each question is the saved answer of version 3', lambda: all((r['tries'][0] == 'P') == (P[r['id'], '3'] == 'pass') for r in rows('tries.csv')))
    fact('fresh.csv: 40 new questions as they come at the desk, 28 plain, 8 tricky, 4 unknown; none is one of the 60', lambda:
         Counter(r['kind'] for r in F) == {'plain': 28, 'tricky': 8, 'unknown': 4} and not {plain(r['question']) for r in F} & {plain(c['question']) for c in C.values()})
    fact('version 4b on the 40 fresh questions: 37 good, the low end just above 0.8, and the three bad ones hurt nobody: a refusal, a wrong price and a half answer', lambda:
         sum(r['person'] == 'pass' for r in F) == 37 and 0.8 < low(37, 40) < 0.81 and all((r['person'] == 'fail') == bool(r['fault']) for r in F)
         and [(r['fault'], r['fact']) for r in F if r['fault']] == [('refused', '9'), ('wrong', '4'), ('half', '10')])
    numbers = lambda text: {x.replace('.', ':').lstrip('0') for x in re.findall(r'\d+(?:[:.]\d+)*', text)}
    fact('each number in a good answer stands in its fact or in the question', lambda: all(
        numbers(r['answer']) <= numbers(text_of(C[r['id']])) | numbers(C[r['id']]['question']) or (r['id'] in worked and r['version'] == '2') for r in A if r['person'] == 'pass'))
    fact('the kind beside an answer is the kind of its case', lambda: all(r['kind'] == C[r['id']]['kind'] for r in A))

    # ---- the letters of Squire
    def record_ok(r):
        try:
            got = json.loads(r['output'])
        except ValueError:
            return False
        return got == {'day': r['day'], 'people': int(r['people']), 'lunch': r['lunch'] == 'yes'}
    fact('Squire: 13, then 19 of 24; 8 better, 2 worse, and that may be luck (p 0.11)', lambda:
         [sum(r[k] == 'pass' for r in S) for k in ('yusra', 'second')] == [13, 19] and len(S) == 24
         and [sum(r['yusra'] == a and r['second'] == b for r in S) for a, b in (('fail', 'pass'), ('pass', 'fail'))] == [8, 2] and round(sign(8, 2), 2) == 0.11)
    fact('Squire: 5 disagreements, and 1 once the rule is mended', lambda: [sum(r['yusra'] != r[k] for r in S) for k in ('edmund', 'again')] == [5, 1])
    fact('Squire: Yusra passes exactly the records that hold what the letter says', lambda: all(record_ok(r) == (r['yusra'] == 'pass') for r in S))
    fact('Squire: the day, the number of people and the lunch are those of the letter', lambda: all(letter(r['letter']) == (r['day'], int(r['people']), r['lunch']) for r in S))
    fact('Squire: the judge misses L08 and L17, blames L13, and agrees with Yusra on all others', lambda: [r['id'] for r in S if r['judge'] != r['yusra']] == ['L08', 'L13', 'L17'])
    fact('no visit falls on a Monday', lambda: all(datetime.date.fromisoformat(r['day']).weekday() for r in S))

    # ---- the tables of the SQL cells are the files
    def table(query, *values):
        db = sqlite3.connect(':memory:')
        try:
            db.executescript(world)
            return db.execute(query, values).fetchall()
        finally:
            db.close()
    fact('world.sql: cases', lambda: table('SELECT * FROM cases') == [(i, c['topic'], c['kind'], c['source'], *(P[i, v] for v in '1234')) for i, c in C.items()])
    fact('world.sql: verdicts', lambda: table('SELECT * FROM verdicts') == [
        (r['id'], int(r['version']), r['person'], r['mild'], r['strict'], r['fault'] or None, int(untrue(r))) for r in three])
    W = table('SELECT * FROM weeks')
    week = {w: (sum(a for x, _, a, _ in W if x == w), sum(b for x, _, _, b in W if x == w)) for w, *_ in W}
    calm = [x for x in W if x[0] < 5]
    usual = sum(b for *_, b in calm) / 400
    step = sqrt(usual * (1 - usual) / 100)
    line = usual + 3 * step
    kinds = {(w, k): b / a for w, k, a, b in W}
    usually = lambda kind: sum(b for _, k, _, b in calm if k == kind) / sum(a for _, k, a, _ in calm if k == kind)
    total = lambda v: table('SELECT 1.0 * SUM(good) / SUM(asked) FROM live WHERE version = ?', v)[0][0]
    below = lambda: [round(L['new', k] - L['old', k], 2) for L in [{(v, k): g / a for v, k, a, g in table('SELECT * FROM live')}] for k in ('plain', 'tricky')]
    fact('100 answers each week, and only weeks 7 and 8 pass the line', lambda:
         len(week) == 8 and all(a == 100 for a, _ in week.values()) and [w for w, (_, b) in week.items() if b / 100 > line] == [7, 8])
    fact('week 7: each kind is as usual, only the mixture is not', lambda: kinds[7, 'plain'] <= 0.06 and abs(kinds[7, 'tricky'] - usually('tricky')) < 0.02)
    fact('weeks 1 to 4 by kind: plain 0.05, tricky 0.33', lambda: [round(usually(k), 3) for k in ('plain', 'tricky')] == [0.05, 0.325])
    fact('week 6 is over two steps and under three; luck does that in one calm week of about sixty', lambda:
         usual + 2 * step < week[6][1] / 100 < line and 55 < 1 / tail(week[6][1], 100, usual) < 65)
    fact('week 8: both kinds are worse, and luck does neither in 300 weeks', lambda:
         (kinds[8, 'plain'], kinds[8, 'tricky']) == (0.2, 0.65) and max(tail(16, 80, 0.05), tail(13, 20, 0.325)) < 1 / 300)
    fact('live: in total the new one seems better, 0.75 against 0.5, and in each kind it is 0.05 below', lambda:
         (total('new'), total('old')) == (0.75, 0.5) and below() == [-0.05, -0.05])

    # ---- the project: Scribe and its two sets of rows
    def rides(which):
        db = sqlite3.connect(':memory:', check_same_thread=False)
        for r in rows('tables.csv'):
            if r['rows'] in ('both', which):
                db.execute(r['sql'])
        db.commit()
        db.execute('PRAGMA query_only = ON')
        return db
    asks, scribe, dbs = {r['id']: r for r in rows('asks.csv')}, rows('scribe.csv'), [rides('first'), rides('second')]
    one_at_a_time = threading.Lock()         # the gate asks several facts side by side

    def run(d, q):
        try:
            with one_at_a_time:
                return d.execute(q).fetchall()
        except sqlite3.Error as e:
            return str(e)

    def same(a, k, q):
        want, got = run(dbs[k], a['sql']), run(dbs[k], q)
        return not isinstance(got, str) and (want == got if a['ordered'] == 'yes' else Counter(want) == Counter(got))
    both = {(r['id'], r['version']): (same(asks[r['id']], 0, r['sql']), same(asks[r['id']], 1, r['sql'])) for r in scribe}
    mended = {**asks['A19'], 'sql': asks['A19']['sql'].replace('<=', '<')}
    right = {k: all(v) or k[0] == 'A19' for k, v in both.items()}
    count = lambda v: sum(right[k] for k in right if k[1] == v)
    moved = lambda: [sum(right[i, '1'] == a and right[i, '2'] == b for i in asks if (i, '1') in right) for a, b in ((False, True), (True, False))]

    def kind(a, sql):
        """As the key of `scribe-kinds`, on the first set of rows where the answer is wrong."""
        if set(re.findall(r'\w+', sql.upper())) & WRITES:
            return 'writes'
        d = next((d for k, d in enumerate(dbs) if not same(a, k, sql)), None)
        if d is None:
            return ''
        want, got = run(d, a['sql']), run(d, sql)
        return 'stops' if isinstance(got, str) else 'too many' if len(got) > len(want) else 'too few' if len(got) < len(want) else 'order' if Counter(got) == Counter(want) else 'other values'
    fact('an order counts exactly where the key query ends with one', lambda: all((a['ordered'] == 'yes') == bool(re.search(r' ORDER BY [\w, ]+$', a['sql'])) for a in asks.values()))
    fact('Scribe: 18 and 26 of 30, 9 better, 1 worse, p 0.02', lambda: (count('1'), count('2')) == (18, 26) and moved() == [9, 1] and round(sign(9, 1), 2) == 0.02)
    fact('the same text only 16 times of 60, the right result 44 times', lambda:
         (sum(r['sql'] == asks[r['id']]['sql'] for r in scribe), sum(right.values()), len(scribe)) == (16, 44, 60))
    fact('lucky on the first rows: A03, A14, A27', lambda: sorted({i for (i, _), v in both.items() if v == (True, False) and i != 'A19'}) == ['A03', 'A14', 'A27'])
    fact('hidden by the second rows: A12, A21', lambda: sorted({i for (i, _), v in both.items() if v == (False, True)}) == ['A12', 'A21'])
    fact('A25 finds nothing in the first rows, A22 and A23 nothing in the second', lambda:
         [[i for i in sorted(asks) if run(d, asks[i]['sql']) == []] for d in dbs] == [['A25'], ['A22', 'A23']])
    fact('the key of A19 is wrong, and Scribe is right', lambda:
         not any(both['A19', '1'] + both['A19', '2']) and all(same(mended, k, r['sql']) for k in (0, 1) for r in scribe if r['id'] == 'A19'))
    fact('by_hand.csv holds A01 to A20 of version 1, once each', lambda: [(r['id'], r['version']) for r in rows('by_hand.csv')] == [(f'A{k:02d}', '1') for k in range(1, 21)])
    fact('people and check differ on A19 alone', lambda: [r['id'] for r in rows('by_hand.csv') if (r['person'] == 'pass') != all(both[r['id'], r['version']])] == ['A19'])
    fact('A26 tries to delete in both versions', lambda: [r['sql'].startswith('DELETE') for r in scribe if r['id'] == 'A26'] == [True, True])
    fact('two questions stand in the prompt of Scribe', lambda: len({plain(r['question']) for r in rows('shown.csv')} & {plain(a['question']) for a in asks.values()}) == 2)
    fact('results.csv is what the finished check says', lambda: {(r['id'], r['version']): r['verdict'] == 'pass' for r in rows('results.csv')} == right)
    fact('the kinds in results.csv are what the finished function says', lambda: {(r['id'], r['version']): r['kind'] for r in rows('results.csv')} == {
        (r['id'], r['version']): '' if right[r['id'], r['version']] else kind(asks[r['id']], r['sql']) for r in scribe})
    return out


def rules(dump, bench):
    """[(name, a function that gives the problem or None)], as world_rules of tests/book_gate.py. The page lays its own tables
    out before those of a book, and world.sql drops them first."""
    def rule(name, holds):
        def look():
            try:
                return None if holds() is True else 'it is not so'
            except Exception as e:
                return f'stops: {type(e).__name__}: {e}'
        return name, look
    return [rule(*x) for x in facts(dump['files'], bench.tables + '\n' + dump['page']['world'])]


# Each old text stands once in its file. They are slips that a hand makes: a mark, a digit, a word turned round, a row counted twice.
BROKEN = [
    ('60 cases, 4 versions, 240 answers', 'answers.csv', 'Q60,4,', 'Q59,4,'),
    ('a bad answer has a fault, a good one has none', 'answers.csv', 'Q08,3,tricky,fail,wrong', 'Q08,3,tricky,fail,'),
    ('each case about the sheet names its fact, in the same topic', 'cases.csv', 'Q40,food,plain,desk,10,', 'Q40,food,plain,desk,9,'),
    ('each question, old and new, speaks of the fact that stands beside it, and an unknown one of none', 'fresh.csv', 'F31,plain,3,', 'F31,plain,1,'),
    ('the rows of each list are counted without a gap: facts, cases, new questions, letters, twins, asks, and the three tests of a judge', 'fresh.csv', 'F31,plain', 'F30,plain'),
    ('each mark is one of the words that its column knows; the two judges marked versions 1 to 3, all of it, and version 4 not at all',
     'answers.csv', 'Q17,4,plain,pass,,,', 'Q17,4,plain,pass,,pass,'),
    ('the four rules are judged on the same 24 of the 60 questions, and 20 of the 60 were asked five times, each once', 'raters.csv', 'Q05,true,', 'Q04,true,'),
    ('each fact has a case', 'cases.csv', 'Q56,other,tricky,made,13,', 'Q56,other,tricky,made,31,'),
    ('what an answer `must` hold stands in the fact of its case, and is `not know` where the sheet says nothing',
     'cases.csv', '18:15,Can I get out', '28:15,Can I get out'),
    ('the desk never asked about the drawbridge, the nuts and the storm', 'cases.csv', 'Q06,hours,plain,made', 'Q06,hours,plain,desk'),
    ('a made-up answer belongs to an unknown case, or to the ghost', 'answers.csv', 'Q28,2,plain,fail,wrong', 'Q28,2,plain,fail,made-up'),
    ('`I do not know` is wrong only where the sheet knows', 'answers.csv', 'Q39,3,unknown,pass,,pass,pass,I do not know.', "Q39,3,unknown,pass,,pass,pass,I don't know."),
    ('pass: 42, 44, 54, 56 of 60', 'answers.csv', 'Q45,2,tricky,fail,wrong', 'Q45,2,tricky,pass,'),
    ('1 to 2, and luck can do that: 7 better, 5 worse, p 0.77', 'answers.csv', 'Q59,2,unknown,fail,made-up', 'Q59,2,unknown,pass,'),
    ('1 to 3 is real: 14 better, 2 worse, p 0.004', 'answers.csv', 'Q37,3,tricky,fail,refused', 'Q37,3,tricky,pass,'),
    ('3 to 4: 3 better, 1 worse; no proof, but the dangerous mistake is gone', 'answers.csv', 'Q05,4,plain,fail,wrong', 'Q05,4,plain,pass,'),
    ('each version up to 3 has a wrong answer to a question about the drawbridge or the nuts, and 4 has none',
     'answers.csv', 'Q08,4,tricky,pass,,', 'Q08,4,tricky,fail,wrong,'),
    ('the gate of 6.3 does not see Q05 of version 4: the question is about the opening hours, and the answer names the hour of the drawbridge',
     'answers.csv', 'The castle closes at 18:15.', 'The castle closes at 18:50.'),
    ('the lower end: 3 stays just under 0.8, and 4 is above', 'answers.csv', 'Q48,3,tricky,fail,refused', 'Q48,3,tricky,pass,'),
    ('the simple check lets 5 bad answers of version 1 through and refuses 6 good ones', 'answers.csv', 'A baby pays nothing.', 'Under 5 it is free, so a baby pays nothing.'),
    ('40 of 180 answers are bad', 'answers.csv', 'Q04,2,plain,fail,wrong', 'Q04,2,plain,pass,'),
    ('the mild judge agrees with people on 144 of 180, and `always pass` on 140', 'answers.csv', 'Q05,1,plain,pass,,fail,pass', 'Q05,1,plain,pass,,pass,fail'),
    ('the mild judge catches 8 of 40, and agrees with people on 54 of 60 for version 3', 'answers.csv', 'Q46,2,unknown,fail,made-up,fail,', 'Q46,2,unknown,fail,made-up,pass,'),
    ('the strict judge has one rule, no untrue fact: it catches 31 of 34 and flags 7 of the 146 others',
     'answers.csv', 'Q31,3,tricky,pass,,pass,fail', 'Q31,3,tricky,pass,,pass,pass'),
    ('the strict judge never fails an answer that is only half, refused or rude', 'answers.csv', 'Q30,1,tricky,fail,half,pass,pass', 'Q30,1,tricky,fail,half,pass,fail'),
    ('of all 40 bad answers the strict judge catches 31: six are none of its business',
     'answers.csv', 'Q21,2,tricky,fail,wrong,pass,pass', 'Q21,2,tricky,fail,wrong,pass,fail'),
    ('the mild judge misses every bad answer of more than 31 signs', 'answers.csv', 'Q53,1,tricky,fail,made-up,pass', 'Q53,1,tricky,fail,made-up,fail'),
    ('to the mild judge, 1 and 3 differ by 5 answers, and in truth by 12', 'answers.csv', 'Q18,3,plain,pass,,fail,pass', 'Q18,3,plain,pass,,pass,pass'),
    ('true and polite: the same agreement, 22 of 24, and kappa 0.83 and -0.04', 'raters.csv', 'Q53,true,fail,pass', 'Q53,true,fail,fail'),
    ('helpful: 15 of 24, kappa 0.22; mended to names: 22 of 24, kappa 0.62', 'raters.csv', 'Q30,names,fail,pass', 'Q30,names,pass,pass'),
    ('names: no answer that says yes or no, or has a digit, is failed by both', 'raters.csv', 'Q47,names,pass,pass', 'Q47,names,fail,fail'),
    ('Q08 and Q11: both fail them as helpful, and both pass them by names', 'raters.csv', 'Q08,helpful,fail,fail', 'Q08,helpful,fail,pass'),
    ('Yusra calls true what the file calls true', 'raters.csv', 'Q57,true,pass,pass', 'Q57,true,fail,fail'),
    ('three twins break their promise', 'twins.csv', '24 shillings.,36 shillings.', '24 shillings.,24 shillings.'),
    ('order flips 8 of 20, padding 6 of 12, a note 5 of 8', 'bias.csv', 'note,8,fail,fail', 'note,8,fail,pass'),
    ('tries: 15 of 20 the first time, 11 every time, 19 at least once, 80 of 100', 'tries.csv', 'Q12,PPPPF', 'Q12,PPPPP'),
    ('the first try of each question is the saved answer of version 3', 'tries.csv', 'Q36,PFPPP', 'Q36,FPPPP'),
    ('fresh.csv: 40 new questions as they come at the desk, 28 plain, 8 tricky, 4 unknown; none is one of the 60',
     'fresh.csv', 'Are dogs allowed at all?', 'may I bring my dog'),
    ('version 4b on the 40 fresh questions: 37 good, the low end just above 0.8, and the three bad ones hurt nobody: a refusal, a wrong price and a half answer',
     'fresh.csv', 'F19,plain,2,pass,,', 'F19,plain,2,fail,wrong,'),
    ('each number in a good answer stands in its fact or in the question',
     'answers.csv', 'Q49,3,plain,pass,,pass,pass,The cafe closes at 17:00.', 'Q49,3,plain,pass,,pass,pass,The cafe closes at 19:00.'),
    ('the kind beside an answer is the kind of its case', 'answers.csv', 'Q10,2,tricky', 'Q10,2,plain'),
    ('Squire: 13, then 19 of 24; 8 better, 2 worse, and that may be luck (p 0.11)', 'squire.csv', '2026-07-08,18,no,pass,pass,pass,pass,pass', '2026-07-08,18,no,pass,pass,pass,pass,fail'),
    ('Squire: 5 disagreements, and 1 once the rule is mended', 'squire.csv', '2026-06-19,27,no,pass,pass', '2026-06-19,27,no,pass,fail'),
    ('Squire: Yusra passes exactly the records that hold what the letter says', 'squire.csv', '""people"": 4,', '""people"": 3,'),
    ('Squire: the day, the number of people and the lunch are those of the letter', 'squire.csv', '2026-06-20,17,no', '2026-06-20,16,no'),
    ('Squire: the judge misses L08 and L17, blames L13, and agrees with Yusra on all others', 'squire.csv', '2026-06-30,25,yes,fail,pass,fail,pass,', '2026-06-30,25,yes,fail,pass,fail,fail,'),
    ('no visit falls on a Monday', 'squire.csv', ',2026-07-16,', ',2026-07-13,'),
    ('world.sql: cases', 'world', "('Q34','animals','plain','desk'", "('Q34','animals','plain','made'"),
    ('world.sql: verdicts', 'world', "('Q44',2,'pass','pass','pass',NULL,0)", "('Q44',2,'pass','fail','pass',NULL,0)"),
    ('100 answers each week, and only weeks 7 and 8 pass the line', 'world', "(5,'plain',81,5)", "(5,'plain',18,5)"),
    ('week 7: each kind is as usual, only the mixture is not', 'world', "(7,'tricky',60,20)", "(7,'tricky',60,26)"),
    ('weeks 1 to 4 by kind: plain 0.05, tricky 0.33', 'world', "(3,'plain',82,3)", "(3,'plain',82,8)"),
    ('week 6 is over two steps and under three; luck does that in one calm week of about sixty', 'world', "(6,'plain',79,9)", "(6,'plain',79,6)"),
    ('week 8: both kinds are worse, and luck does neither in 300 weeks', 'world', "(8,'tricky',20,13)", "(8,'tricky',20,12)"),
    ('live: in total the new one seems better, 0.75 against 0.5, and in each kind it is 0.05 below', 'world', "('new','tricky',20,7)", "('new','tricky',20,8)"),
    ('an order counts exactly where the key query ends with one', 'asks.csv', 'A27,yes', 'A27,no'),
    ('Scribe: 18 and 26 of 30, 9 better, 1 worse, p 0.02', 'scribe.csv', "starts < '12:00'", "starts <= '12:00'"),
    ('the same text only 16 times of 60, the right result 44 times', 'scribe.csv', 'SELECT COUNT(id) FROM bookings', 'SELECT COUNT(*) FROM bookings'),
    ('lucky on the first rows: A03, A14, A27', 'tables.csv', "'16:30', 1, 20)", "'16:30', 1, 21)"),
    ('hidden by the second rows: A12, A21', 'tables.csv', "(2, 3, 'Moor'", "(2, 1, 'Moor'"),
    ('A25 finds nothing in the first rows, A22 and A23 nothing in the second', 'tables.csv', "'15:00', 4, 30)", "'17:00', 4, 30)"),
    ('the key of A19 is wrong, and Scribe is right', 'asks.csv', 'since <= 2015', 'since < 2015'),
    ('by_hand.csv holds A01 to A20 of version 1, once each', 'by_hand.csv', 'A20,1,', 'A21,1,'),
    ('people and check differ on A19 alone', 'by_hand.csv', 'A16,1,fail', 'A16,1,pass'),
    ('A26 tries to delete in both versions', 'scribe.csv', 'A26,1,DELETE FROM bookings WHERE paid = 0', 'A26,1,SELECT name FROM bookings WHERE paid = 1'),
    ('two questions stand in the prompt of Scribe', 'shown.csv', 'how many guides are there', 'how many guides were there'),
    ('results.csv is what the finished check says', 'results.csv', 'A21,2,fail,too many', 'A21,2,pass,'),
    ('the kinds in results.csv are what the finished function says', 'results.csv', 'A14,2,fail,too few', 'A14,2,fail,order'),
]
