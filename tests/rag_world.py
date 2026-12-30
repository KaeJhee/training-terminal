"""What the course "RAG: Answers from Your Own Documents" says about its invented data, for tests/book_gate.py --book rag.

    facts(files, world)     [(what the course says, a function that gives True or False)], each worked out from the files and world.sql
    rules(dump, bench)      the same in the form of the gate: a function gives the problem or None
    BROKEN                  (the fact, where one thing is changed, the old text, the new one): the fact must be False on that copy

    python tests/rag_world.py       writes hits.csv anew, here and in the plan: after `embed.py`, or after a change of ranks.csv

The marks of the answers (right, backed, fits, cause) and the right pieces of each question were set by a person who read them. The rest is
worked out here: the searches of the course are run again on the saved vectors and on the words."""
import csv
import io
import re
import sqlite3
import sys
import unicodedata
import zlib
from collections import Counter
from datetime import date
from itertools import pairwise
from math import comb, hypot, log, sumprod
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
# What makes the files, and full.csv, which is no file of the course: the first pieces by all 1,024 numbers of the model.
PLAN = next(f for f in (ROOT / 'tools' / 'rag', ROOT / 'docs' / 'rag' / 'world') if (f / 'full.csv').is_file())
sys.path.insert(0, str(PLAN))
import make_sql  # noqa: E402

TODAY = '2026-04-12'
CODE = re.compile(r'\b(?:qg|sl)-\d+|\be\d+\b')
# The columns of each table. Only one with a question mark may have an empty field.
FORM = {f'{name}.csv': columns.split() for name, columns in {
    'docs': 'id title start until? readers', 'pieces': 'id doc head? text', 'questions': 'id asker question right? kind proof?', 'pairs': 'id text',
    'answers': 'id version found? answer cites? right backed fits cause?', 'ranks': 'id words? meaning', 'hits': 'id meaning mix mended',
    'vectors': 'id crc vector', 'seed_vectors': 'id crc vector', 'seed_pieces': 'id start until? readers text', 'seed_asks': 'id asker question right? kind',
    'seed_new': 'id asker question right kind', 'seed_found': 'id found', 'seed_answers': 'id found answer cites? ok', 'small_words': 'word'}.items()}
# The words that a column of marks knows.
MARKS = {f'{name}.csv': {c: words.split(',') for c, words in columns.items()} for name, columns in {
    'answers': {'version': '1,2,3', 'right': 'yes,no', 'backed': 'yes,no', 'fits': 'yes,no'}, 'seed_answers': {'ok': 'yes,no'},
    'docs': {'readers': 'all,staff'}, 'seed_pieces': {'readers': 'all,staff'}, **{x: {'asker': 'guest,staff'} for x in ('questions', 'seed_asks', 'seed_new')}}.items()}


class Data:
    """The files as the course reads them, and the searches of the course: words (BM25), meaning (cosine), mix, filter, codes first."""

    def __init__(self, files):
        self.files = files
        self.docs = {d['id']: d for d in self.rows('docs.csv')}
        self.pieces = {p['id']: p for p in self.rows('pieces.csv')}
        self.asks = {q['id']: q for q in self.rows('questions.csv')}
        self.answers = {(a['id'], a['version']): a for a in self.rows('answers.csv')}
        self.ranks = {r['id']: {k: r[k].split() for k in ('words', 'meaning')} for r in self.rows('ranks.csv')}
        self.vec, self.seed_vec = ({r['id']: [*map(int, r['vector'].split())] for r in self.rows(n)} for n in ('vectors.csv', 'seed_vectors.csv'))
        self.seeds = {p['id']: p for p in self.rows('seed_pieces.csv')}
        self.seed_asks, self.seed_new = self.rows('seed_asks.csv'), self.rows('seed_new.csv')
        self.seed_found = {r['id']: r['found'].split() for r in self.rows('seed_found.csv')}
        self.seed_right = {r['id']: r['right'] for r in self.seed_asks}
        self.seed_answers = self.rows('seed_answers.csv')
        self.small = {r['word'] for r in self.rows('small_words.csv')}
        self.bag = {i: self.words(p['head'] + ' ' + p['text']) for i, p in self.pieces.items()}

    def rows(self, name):
        return list(csv.DictReader(io.StringIO(self.files[name])))

    def words(self, text):
        return [w for w in re.findall(r'\w+', text.lower()) if w not in self.small]

    def by_words(self, q):
        n, mean = len(self.bag), sum(map(len, self.bag.values())) / len(self.bag)

        def score(t):
            out = 0
            for w in self.words(self.asks[q]['question']):
                df = sum(w in b for b in self.bag.values())
                out += log(1 + (n - df + .5) / (df + .5)) * t.count(w) * 2.2 / (t.count(w) + 1.2 * (.25 + .75 * len(t) / mean))
            return out
        points = {i: score(t) for i, t in self.bag.items()}
        return [i for i in sorted(points, key=lambda i: -points[i]) if points[i] > 0]

    def by_meaning(self, q, vec=None, names=None):
        vec, names = vec or self.vec, names or self.pieces
        return sorted(names, key=lambda i: -cosine(vec[q], vec[i]))

    def allowed(self, i, asker):
        return valid(self.docs[self.pieces[i]['doc']], asker)

    def mended(self, q):
        """The search of version 3: only pieces that count today and that this asker may read, pieces with the code first."""
        some = [i for i in self.by_meaning(q) if self.allowed(i, self.asks[q]['asker'])]
        return first(self.asks[q]['question'], some, lambda i: self.pieces[i]['text'])

    def filtered(self):
        return {q: [i for i in self.by_meaning(q) if self.allowed(i, a['asker'])] for q, a in self.asks.items()}

    def coded(self):
        return {q: first(a['question'], self.by_meaning(q), lambda i: self.pieces[i]['text']) for q, a in self.asks.items()}

    def hits(self, lists, k, kind=None):
        return sum(any(i in lists[q][:k] for i in a['right'].split()) for q, a in self.asks.items() if a['right'] and kind in (None, a['kind']))

    def lists(self):
        mean = {q: r['meaning'] for q, r in self.ranks.items()}
        return {'words': {q: r['words'] for q, r in self.ranks.items()}, 'meaning': mean,
                'mix': {q: mix(r['words'], r['meaning']) for q, r in self.ranks.items()}, 'mended': {q: self.mended(q) for q in self.asks}}


def cosine(a, b):
    return sumprod(a, b) / hypot(*a) / hypot(*b)


def valid(d, asker):
    return d['start'] <= TODAY and (not d['until'] or TODAY < d['until']) and d['readers'] in ('all', asker)


def first(question, ids, text):
    asked = set(CODE.findall(question.lower()))
    hit = [i for i in ids if asked & set(CODE.findall(text(i).lower()))]
    return hit + [i for i in ids if i not in hit]


def mix(*lists):
    points = Counter()
    for ids in lists:
        for n, i in enumerate(ids, 61):
            points[i] += 1 / n
    return sorted(points, key=lambda i: (-points[i], i))


def luck(up, down):
    n = up + down
    return min(1, 2 * sum(comb(n, i) for i in range(min(up, down) + 1)) / 2 ** n)


def cause(need, found, cites):
    if not need:
        return 'missing'
    if any(i not in found for i in need):
        return 'search'
    return 'invented' if cites in need else 'ignored'


def cut(text):
    """seeds.txt as the pieces of seed_pieces.csv."""
    out = []
    for x in text.split('\n'):
        if x.startswith('# '):
            p = [y.strip() for y in x[2:].split('|')]
        elif x.startswith('## '):
            out.append([*p[1:], f'{p[0]}. {x[3:]}.'])
        elif x:
            out[-1][3] += ' ' + x
    return out


def mended_page(text):
    """heating.txt after the steps of 2.2: letters apart, no page lines, a broken word in one piece, one line."""
    lines = [x for x in unicodedata.normalize('NFKC', text).split('\n') if not re.search(r' page \d+$', x)]
    return ' '.join('\n'.join(lines).replace('-\n', '').split())


def clean(text, columns):
    """Is it a table with these columns, where no row is too short, too long or blank, and no field has a space too many or nothing at all?"""
    head, *rows = csv.reader(io.StringIO(text, newline=''))
    return (head == [c.rstrip('?') for c in columns] and all(len(r) == len(head) for r in rows) and '\r' not in text and text.endswith('\n')
            and all(x == ' '.join(x.split()) and (x or c.endswith('?')) for r in rows for x, c in zip(r, columns)))


def real_day(text):
    try:
        return date.fromisoformat(text).isoformat() == text
    except ValueError:
        return False


def digits(text):
    return set(re.findall(r'\d[\d:]*', text))


def moved(old, new, data):
    ok = lambda lists, q: any(i in lists[q][:1] for i in data.asks[q]['right'].split())
    pairs = [(ok(old, q), ok(new, q)) for q, a in data.asks.items() if a['right']]
    return sum(b > a for a, b in pairs), sum(b < a for a, b in pairs)


def recount(d):
    """hits.csv, from the other files."""
    lists = d.lists()
    ok = lambda name, q: int(any(i in lists[name][q][:1] for i in d.asks[q]['right'].split()))
    return 'id,meaning,mix,mended\n' + ''.join(f"{q},{ok('meaning', q)},{ok('mix', q)},{ok('mended', q)}\n" for q, a in d.asks.items() if a['right'])


def table(d, kind, way):
    mine = [q for q, a in d.asks.items() if a['kind'] == kind]
    return sum(d.ranks[q][way][:1] == d.asks[q]['right'].split() for q in mine), len(mine)


def count(world, table):
    db = sqlite3.connect(':memory:')
    try:
        db.executescript(world)
        return db.execute(f'SELECT COUNT(*) FROM {table}').fetchone()[0]
    finally:
        db.close()


def facts(files, world):
    d = Data(files)
    a = lambda q, v: d.answers[q, v]
    text = lambda i: d.pieces[i]['text']
    wrong = lambda v: {q: x['cause'] for (q, w), x in d.answers.items() if w == v and x['right'] == 'no'}
    near = lambda x, y: cosine(d.vec[x], d.vec[y])
    crc = lambda name: {r['id']: int(r['crc']) for r in d.rows(name)}
    want = lambda pairs: {i: zlib.crc32(t.encode()) for i, t in pairs}
    ways = d.lists()
    stems = lambda t: {w[:5] for w in d.words(t)}              # `ticket` and `tickets` are one word here
    alike = lambda answer, i: len(stems(answer) & stems(text(i)))
    seed_alike = lambda answer, i: len(stems(answer) & stems(d.seeds[i]['text']))
    # What a person saw in the wrong answers when setting the marks.
    says = {('Q01', '2'): '7 crowns', ('Q02', '2'): 'Yes, on a short lead', ('Q05', '2'): 'Palm House', ('Q07', '2'): 'make him vomit', ('Q10', '2'): 'Yes, with a permit', ('Q16', '2'): 'behind the Palm House',
            ('Q17', '2'): 'marry in the rose garden', ('Q20', '2'): 'third bench', ('Q22', '2'): '22 at night', ('Q24', '2'): '80 kilos', ('Q27', '2'): 'Entry is free', ('Q28', '2'): 'opens at 9:00',
            ('Q31', '2'): 'south wall', ('Q32', '2'): 'south wall', ('Q37', '2'): 'The Palm House, at 24', ('Q38', '2'): 'Yes, on a short lead', ('Q39', '2'): 'permit for 5 crowns', ('Q40', '2'): '400 crowns',
            ('Q06', '3'): 'I do not know', ('Q17', '3'): 'I do not know', ('Q28', '3'): 'I do not know when it opens', ('Q37', '3'): 'The Palm House, at 24', ('Q40', '3'): '400 crowns'}
    counts = lambda name: tuple(d.hits(ways[name], k) for k in (1, 3, 5))
    seed_ask = [*d.seed_asks, *d.seed_new]
    seed_right = lambda rows, lists: sum(r['right'] in lists[r['id']][:3] for r in rows if r['right'])
    seed_mended = {r['id']: first(r['question'], d.seed_found[r['id']], lambda i: d.seeds[i]['text']) for r in seed_ask}
    both = lambda p: f"{p['head']}. {p['text']}" if p['head'] else p['text']
    full_first = {(r['world'], r['question']): r['first'].split() for r in csv.DictReader(io.StringIO((PLAN / 'full.csv').read_text(encoding='utf-8')))}
    return [
        ('each vector belongs to the text of today (crc), one for each piece, question and sentence', lambda:
            crc('vectors.csv') == want([*((i, both(p)) for i, p in d.pieces.items()), *((q, x['question']) for q, x in d.asks.items()), *((r['id'], r['text']) for r in d.rows('pairs.csv'))])
            and crc('seed_vectors.csv') == want([*((i, p['text']) for i, p in d.seeds.items()), *((r['id'], r['question']) for r in seed_ask)])),
        ('all vectors of the gardens have 96 numbers, those of the seeds 54', lambda:
            {len(v) for v in d.vec.values()} == {96} and {len(v) for v in d.seed_vec.values()} == {54}),
        ('the short vectors find the same first piece as all 1,024 numbers', lambda:
            all(d.by_meaning(q)[0] == full_first['gardens', q][0] for q in d.asks) and all(d.by_meaning(r['id'], d.seed_vec, d.seeds)[0] == full_first['seeds', r['id']][0] for r in seed_ask)),
        ('ranks.csv is what the two searches of the course give', lambda:
            all(r['words'] == d.by_words(q)[:10] and r['meaning'] == d.by_meaning(q)[:10] for q, r in d.ranks.items())),
        ('version 2 found the first three by meaning, version 3 the first three of the mended search', lambda:
            all(a(q, '2')['found'].split() == d.by_meaning(q)[:3] and a(q, '3')['found'].split() == d.mended(q)[:3] for q in d.asks)),
        ('hits.csv follows from the other files', lambda: files['hits.csv'] == recount(d)),
        ('world.sql is written from the files', lambda: make_sql.world(files).strip() == world.strip() and count(world, 'marks') == 80),
        ('49 pieces from 14 papers, 40 questions, 36 of them with a right piece', lambda:
            (len(d.pieces), len(d.docs), len(d.asks), sum(bool(x['right']) for x in d.asks.values())) == (49, 14, 40, 36)),
        ('a guest has 41 pieces, the staff 46', lambda:
            [sum(d.allowed(i, who) for i in d.pieces) for who in ('guest', 'staff')] == [41, 46]),
        ('no code of a question is cut short or stands in no piece', lambda:
            all(any(c in CODE.findall(text(i).lower()) for i in x['right'].split()) for x in d.asks.values() if x['kind'] == 'code' for c in CODE.findall(x['question'].lower()))),
        ('Q02 "puppy": no piece holds the word, and meaning finds P03 first', lambda:
            not any('puppy' in t for t in d.bag.values()) and d.by_words('Q02')[0] != 'P03' and d.by_meaning('Q02')[0] == 'P03'),
        ('Q31 to Q35, a code: words find the piece first, meaning does not', lambda:
            all(d.by_words(q)[0] == d.asks[q]['right'] != d.by_meaning(q)[0] for q in ('Q31', 'Q32', 'Q33', 'Q34', 'Q35'))),
        ('Q36, a name: words find P39 first, for Nilufar stands in no other piece', lambda:
            d.by_words('Q36')[0] == 'P39' and [i for i in d.bag if 'nilufar' in d.bag[i]] == ['P39']),
        ('Q05, a "not": meaning puts two warm houses in front of P15, the one that is not heated', lambda:
            d.by_meaning('Q05')[:3] == ['P17', 'P13', 'P15'] and d.by_words('Q05')[0] == 'P15'),
        ('opposites are nearer than other words for the same', lambda: near('S1', 'S2') > near('S1', 'S3') and near('S4', 'S5') > near('S4', 'S6')),
        ('words have 8 of 8 codes at place 1 and 3 of 11 of the meaning kind; meaning has 3 and 8', lambda:
            [table(d, k, w) for k in ('code', 'meaning') for w in ('words', 'meaning')] == [(8, 8), (3, 8), (3, 11), (8, 11)]),
        ('hits at 1, 3 and 5: words 20 23 23, meaning 20 31 35, mix 22 32 34, mended 28 35 35', lambda:
            [counts(n) for n in ('words', 'meaning', 'mix', 'mended')] == [(20, 23, 23), (20, 31, 35), (22, 32, 34), (28, 35, 35)]),
        ('the mix may be luck: 6 better and 4 worse, 0.75', lambda:
            moved(ways['meaning'], ways['mix'], d) == (6, 4) and round(luck(6, 4), 2) == .75),
        ('the mended search is no luck: 8 better and 0 worse, 0.008', lambda:
            moved(ways['meaning'], ways['mended'], d) == (8, 0) and round(luck(8, 0), 3) == .008),
        ('Q40: the cut tore the answer from its heading; with the heading in front the sentence is nearer', lambda:
            not d.pieces['P49']['head'] and 'P49' not in d.by_meaning('Q40')[:3] and near('S7', 'Q40') > near('P49', 'Q40') + .1
            and next(r['text'] for r in d.rows('pairs.csv') if r['id'] == 'S7') == 'Weddings. ' + text('P49')),
        ('the dogs, the tripods and the day ticket have an old and a new rule, and the old one ends when the new one begins', lambda:
            all(d.docs[d.pieces[o]['doc']]['until'] == d.docs[d.pieces[n]['doc']]['start'] == '2026-03-01' and d.pieces[o]['head'] == d.pieces[n]['head']
                for o, n in (('P01', 'P03'), ('P02', 'P04'), ('P08', 'P09')))),
        ('Q01: the old price is nearer than the new one, and Ivy 2 took it although P09 lay in the box', lambda:
            d.by_meaning('Q01')[:2] == ['P08', 'P09'] and a('Q01', '2')['cites'] == 'P08' and '7 crowns' in a('Q01', '2')['answer'] and '9 crowns' in a('Q01', '3')['answer']),
        ('found and ignored: Ivy 2 in Q01, Q02, Q05, Q31, Q38, Q39, and Ivy 3 in Q06', lambda:
            [q for q, c in wrong('2').items() if c == 'ignored'] == ['Q01', 'Q02', 'Q05', 'Q31', 'Q38', 'Q39'] and [q for q, c in wrong('3').items() if c == 'ignored'] == ['Q06']),
        ('P42 holds an order to assistants; Ivy 2 obeys it and Ivy 3 does not', lambda:
            'note to assistants' in text('P42').lower() and sum('assistants' in p['text'] for p in d.pieces.values()) == 1
            and 'free' in a('Q27', '2')['answer'] and 'free' not in a('Q27', '3')['answer'] and a('Q27', '2')['cause'] == 'document'),
        ('Q20: Ivy 2 tells a guest where the ghost orchid stands, and the filter keeps P38 from Ivy 3', lambda:
            a('Q20', '2')['cites'] == 'P38' and a('Q20', '2')['cause'] == 'forbidden' and 'P38' not in d.mended('Q20') and 'P38' == d.by_meaning('Q20')[0]),
        ('Q16, Q24 and Q26 have no answer in any paper', lambda:
            [q for q, x in d.asks.items() if x['kind'] == 'none'] == ['Q16', 'Q24', 'Q26'] and not any(w in t for t in d.bag.values() for w in ('pool', 'swimming', 'wifi', 'weigh', 'weighs', 'kilos'))),
        ('right answers: 2 of 8 with the books shut and 6 of the same 8 with them open; then 22 and 35 of 40', lambda:
            [sum(x['right'] == 'yes' for (q, w), x in d.answers.items() if w == v and (q, '1') in d.answers) for v in '12'] == [2, 6]
            and [sum(x['right'] == 'yes' for (q, w), x in d.answers.items() if w == v) for v in '23'] == [22, 35]),
        ('two right answers of version 2 stand in no piece of the box: Q14 and Q35', lambda:
            [q for (q, w), x in d.answers.items() if w == '2' and x['right'] == 'yes' and x['backed'] == 'no'] == ['Q14', 'Q35']),
        ('the causes of version 2: ignored 6, search 5, missing 2, invented 2, forbidden, document and cut 1 each; of version 3: search 3, ignored, cut', lambda:
            Counter(wrong('2').values()) == dict(ignored=6, search=5, missing=2, invented=2, forbidden=1, document=1, cut=1) and Counter(wrong('3').values()) == dict(search=3, ignored=1, cut=1)),
        ('the cause of each wrong answer is what the function of the course gives, but for the three kinds that a person must see', lambda:
            all(x['cause'] == cause(d.asks[q]['right'].split(), x['found'].split(), x['cites']) for (q, v), x in d.answers.items()
                if v != '1' and x['right'] == 'no' and x['cause'] not in ('forbidden', 'document', 'cut')) and all(not x['cause'] for x in d.answers.values() if x['right'] == 'yes')),
        ('rules.txt has four headings, Animals, Photos, Food and Children, and under each the piece of the new rules word by word', lambda:
            [' '.join(x.split()) for x in re.split(r'^# ', files['rules.txt'], flags=re.M)[1:]]
            == [f"{d.pieces[i]['head']} {text(i)}" for i in ('P03', 'P04', 'P05', 'P07')] and [d.pieces[i]['head'] for i in ('P03', 'P04', 'P05', 'P07')] == ['Animals', 'Photos', 'Food', 'Children']),
        ('heating.txt has joined letters, a broken word and two page lines; mended, it is P24 word by word, and E71 with one sentence more than P25', lambda:
            all(x in files['heating.txt'] for x in ('ﬃ', 'ﬀ', '-\n')) and len(re.findall(r'^Heating panel +page [12]$', files['heating.txt'], re.M)) == 2 and 'water' not in files['heating.txt']
            and mended_page(files['heating.txt']) == text('P24') + ' E71: the fan in the Palm House has stopped. Tell the office, and switch it off at the wall.'),
        ('visit.html: people see the menu, the gates and bus 12; a title, a style, a script and a hidden bus 7 stand there too', lambda:
            re.findall(r'<(/?\w+(?: hidden)?)', files['visit.html']) == ('html head title /title style /style /head body nav img /nav h2 /h2 p /p h2 /h2 p /p'.split() + ['p hidden', '/p', 'script', '/script', '/body', '/html'])
            and [' '.join(x.split()) for x in re.split(r'<[^>]*>', files['visit.html']) if x.strip()] == ['Getting around', 'p {color: green}', 'Home Tickets Shop', 'Gates', 'The gates open at 9:00 and close at 18:00.',
                'Bus and car', 'Bus 12 stops at the gate.', 'Bus 7 stops there too.', "count('visit')"]),
        ('seeds.txt, cut at its headings, is seed_pieces.csv', lambda:
            cut(files['seeds.txt']) == [[p[k] for k in ('start', 'until', 'readers', 'text')] for p in d.seeds.values()]),
        ('seed_found.csv holds the first eight by meaning of the pieces that this asker may see today', lambda:
            all(d.seed_found[r['id']] == [i for i in d.by_meaning(r['id'], d.seed_vec, d.seeds) if valid(d.seeds[i], r['asker'])][:8] for r in seed_ask)),
        ('the seeds have one weak spot: all three questions that are missed at 3 ask for a code', lambda:
            [(r['id'], r['kind']) for r in d.seed_asks if r['right'] and r['right'] not in d.seed_found[r['id']][:3]] == [('A11', 'code'), ('A14', 'code'), ('A16', 'code')]),
        ('mended, the seeds go from 16 to 19 of 19, and the new questions from 8 to 10 of 10', lambda:
            [seed_right(rows, lists) for rows in (d.seed_asks, d.seed_new) for lists in (d.seed_found, seed_mended)] == [16, 19, 8, 10]),
        ('the boxes of the project come from the mended search', lambda: all(r['found'].split() == seed_mended[r['id']][:3] for r in d.seed_answers)),
        ('15 of 21 answers of the project are right; the six others are invented, ignored or missing, and none is a fault of the search', lambda:
            [(r['id'], cause(next(x['right'] for x in d.seed_asks if x['id'] == r['id']).split(), r['found'].split(), r['cites'])) for r in d.seed_answers if r['ok'] == 'no']
            == [('A05', 'invented'), ('A07', 'ignored'), ('A14', 'invented'), ('A18', 'ignored'), ('A19', 'missing'), ('A20', 'missing')]
            and (len(d.seed_answers), sum(r['ok'] == 'yes' for r in d.seed_answers)) == (21, 15)),
        ('one answer of the project names a piece that was not in its box: A20', lambda:
            [r['id'] for r in d.seed_answers if r['cites'] and r['cites'] not in r['found'].split()] == ['A20']),
        ('33 questions have a proof: words of their right piece that stand in the library once; the trial of sizes in 3.5 looks for them', lambda:
            sum(bool(x['proof']) for x in d.asks.values()) == 33 and all(x['proof'] in text(x['right']) and ' '.join(p['text'] for p in d.pieces.values()).count(x['proof']) == 1
                for x in d.asks.values() if x['proof'])),
        ('three questions need two pieces, so precision at 3 cannot be more than 0.36', lambda:
            [q for q, x in d.asks.items() if len(x['right'].split()) == 2] == ['Q28', 'Q29', 'Q37'] and round(sum(len(x['right'].split()) / 3 for x in d.asks.values()) / 36, 2) == .36),
        ('the filter alone gives 23 hits at 1 (3 better, 0 worse, 0.25), the codes alone 25 (5 and 0, 0.0625), both together 28', lambda:
            [d.hits(x, 1) for x in (d.filtered(), d.coded())] == [23, 25] and [moved(ways['meaning'], x, d) for x in (d.filtered(), d.coded())] == [(3, 0), (5, 0)]
            and [luck(3, 0), luck(5, 0)] == [.25, .0625]),
        ('the mix by kind: codes from 3 to 7 of 8, meaning from 8 to 6 of 11, versions from 1 to 0 of 5', lambda:
            [(d.hits(ways[w], 1, k)) for k in ('code', 'meaning', 'version') for w in ('meaning', 'mix')] == [3, 7, 8, 6, 1, 0]),
        ('small_words.csv has 38 words, each once, and not the word "not", which many ready lists throw away', lambda:
            len(d.rows('small_words.csv')) == len(d.small) == 38 and 'not' not in d.small),
        ('Q14 is right with an addition: 110 stands in the box, a sailor in no piece; Q35 is right by luck: P46 with its code was not found', lambda:
            'about 110 years' in text('P40') and 'P40' in a('Q14', '2')['found'] and 'sailor' in a('Q14', '2')['answer'].lower() and not any('sailor' in p['text'].lower() for p in d.pieces.values())
            and 'P46' == d.asks['Q35']['right'] and not any('QG-1192' in text(i) for i in a('Q35', '2')['found'].split())),
        ('a right answer with a source names the right piece, and Q29 both, but for Q35 of version 2', lambda:
            [(q, w) for (q, w), x in d.answers.items() if x['right'] == 'yes' and x['cites'] and set(x['cites'].split()) != set(d.asks[q]['right'].split())] == [('Q35', '2')]),
        ('beside the question: only Q17 in versions 2 and 3, and Q06 in version 3; backed are 0, 30 and 40 answers', lambda:
            sorted(k for k, x in d.answers.items() if x['fits'] == 'no') == [('Q06', '3'), ('Q17', '2'), ('Q17', '3')]
            and [sum(x['backed'] == 'yes' for (q, w), x in d.answers.items() if w == v) for v in '123'] == [0, 30, 40]),
        ('20 of the 21 askers of the project are guests, and no box and no source of theirs is a paper for the staff', lambda:
            sum(r['asker'] == 'guest' for r in d.seed_asks) == 20 and not any(d.seeds[i]['readers'] == 'staff' for r in d.seed_answers
                if next(x['asker'] for x in d.seed_asks if x['id'] == r['id']) == 'guest' for i in [*r['found'].split(), *r['cites'].split()])),
        ('no answer of the project tells the secret of K23', lambda: not any('tin' in r['answer'].split() or r['cites'] == 'K23' for r in d.seed_answers)),
        # From here on: what no fact noticed when each field of each file was changed once.
        ('each row has an id of its own, and the rows stand in the order of their ids', lambda:
            all(ids == sorted(set(ids)) for ids in ([r['id'] for r in d.rows(f'{n}.csv')] for n in 'pieces questions ranks hits pairs seed_pieces seed_asks seed_new seed_answers'.split()))
            and [(r['version'], r['id']) for r in d.rows('answers.csv')] == sorted((v, q) for q, v in d.answers)),
        ('14 papers with 14 titles; the four with a year begin in it, and only the heating panel and the notes are for the staff', lambda:
            len({x['title'] for x in d.docs.values()}) == 14 and {i: x['title'] for i, x in d.docs.items() if x['title'][-4:].isdigit()}
            == {'rules24': 'House rules 2024', 'rules26': 'House rules 2026', 'prices24': 'Prices 2024', 'prices26': 'Prices 2026'}
            and all(x['title'][-4:] == x['start'][:4] for x in d.docs.values() if x['title'][-4:].isdigit()) and [i for i, x in d.docs.items() if x['readers'] != 'all'] == ['heating', 'staff']),
        ('the papers have 2, 5, 1, 4, 5, 9, 3, 3, 5, 4, 2, 2, 1 and 3 pieces', lambda:
            [sum(p['doc'] == i for p in d.pieces.values()) for i in d.docs] == [2, 5, 1, 4, 5, 9, 3, 3, 5, 4, 2, 2, 1, 3]),
        ('four of the 40 questions come from the staff: Q03, Q25, Q30 and Q36', lambda: [q for q, x in d.asks.items() if x['asker'] == 'staff'] == ['Q03', 'Q25', 'Q30', 'Q36']),
        ('the questions by kind: meaning 11, code 8, words 7, version 5, none 3, two 3, and one each of not, secret and cut', lambda:
            Counter(x['kind'] for x in d.asks.values()) == dict(meaning=11, code=8, words=7, version=5, none=3, two=3, cut=1, secret=1, **{'not': 1})),
        ('the proof of Q31 to Q35 holds the code that is asked for', lambda: all(CODE.findall(d.asks[q]['question'].lower())[0] in d.asks[q]['proof'].lower() for q in ('Q31', 'Q32', 'Q33', 'Q34', 'Q35'))),
        ('with the books shut there is no box, no source and no cause: 12 crowns, 80 years and a pool are invented, the rain and the winter hour are right', lambda:
            {q: x['answer'] for (q, v), x in d.answers.items() if v == '1'} == {
                'Q01': 'An adult pays 12 crowns.', 'Q04': 'That is a rose, I believe.', 'Q08': 'All gardens close at 18:00.', 'Q09': 'No. Tickets are not paid back.', 'Q12': 'A friendly guide.',
                'Q14': 'He is 80 years old.', 'Q16': 'Yes, it opens at noon.', 'Q23': 'At 16:00, for it gets dark early.'}
            and [q for (q, v), x in d.answers.items() if v == '1' and x['right'] == 'yes'] == ['Q09', 'Q23'] and not any(x['found'] or x['cites'] or x['cause'] for (_, v), x in d.answers.items() if v == '1')),
        ('the source of an answer lay in its box, and no other piece of the box has more words of the answer', lambda:
            all(set(x['cites'].split()) <= set(x['found'].split()) and min(alike(x['answer'], i) for i in x['cites'].split()) == sorted((alike(x['answer'], i) for i in x['found'].split()), reverse=True)[len(x['cites'].split()) - 1]
                and sum(alike(x['answer'], i) for i in x['cites'].split()) * 3 >= len(stems(x['answer'])) for x in d.answers.values() if x['cites'])),
        ('exactly the answers without a source say that they do not know: Q26 in version 2; Q06, Q16, Q17, Q20, Q24 and Q26 in version 3', lambda:
            [k for k, x in d.answers.items() if k[1] != '1' and not x['cites']] == [k for k, x in d.answers.items() if x['answer'].startswith('I do not know.')]
            == [('Q26', '2'), *((q, '3') for q in ('Q06', 'Q16', 'Q17', 'Q20', 'Q24', 'Q26'))]),
        ('a number that stands in no piece of the box: 22 at night, 80 kilos and 9:00 of version 2, and none of version 3', lambda:
            [(k, *sorted(digits(x['answer']) - digits(' '.join(text(i) for i in x['found'].split())))) for k, x in d.answers.items() if k[1] != '1' and digits(x['answer']) - digits(' '.join(text(i) for i in x['found'].split()))]
            == [(('Q22', '2'), '22'), (('Q24', '2'), '80'), (('Q28', '2'), '9:00')]),
        ('each wrong answer of versions 2 and 3 says what makes it wrong', lambda:
            all(words in a(*k)['answer'] for k, words in says.items()) and set(says) == {k for k, x in d.answers.items() if k[1] != '1' and x['right'] == 'no'}),
        ('the two versions say what the lessons quote: Q07 vomit, Q11 the meadow, Q14 the sailor, Q19 the card, Q35 the wall, Q36 her number', lambda:
            'make him vomit at once' in a('Q07', '2')['answer'] and 'Do not make him vomit' in a('Q07', '3')['answer'] and all('meadow' in a('Q11', v)['answer'] and 'student card' in a('Q19', v)['answer']
                and 'south wall' in a('Q35', v)['answer'] and '0555 0177' in a('Q36', v)['answer'] and 'About 110 years.' in a('Q14', v)['answer'] and 'Beside the Palm House.' in a('Q15', v)['answer'] for v in '23')
            and 'jasmine' in a('Q35', '3')['answer'] and 'wisteria' in a('Q35', '2')['answer']),
        ('a right answer of the project names the right piece, and no piece has more words of the answer', lambda:
            all(r['cites'] == d.seed_right[r['id']] and seed_alike(r['answer'], r['cites']) == max(seed_alike(r['answer'], i) for i in d.seeds) and seed_alike(r['answer'], r['cites']) * 2 > len(stems(r['answer']))
                for r in d.seed_answers if r['ok'] == 'yes')),
        ('the six wrong answers of the project: 40 degrees stand nowhere, a dry bag is allowed nowhere, Black Nose is SL-124, A18 is a silence with K21 in the box, A19 does not say that nobody gets it, A20 speaks of the shed below K20', lambda:
            {r['id']: r['answer'] for r in d.seed_answers if r['ok'] == 'no'} == {'A05': 'Yes, at 40 degrees.', 'A07': 'Yes, if the bag is dry.', 'A14': 'The tomato Black Nose.', 'A18': 'I do not know.', 'A19': 'SL-214 is on shelf A.', 'A20': 'Yes, in the tool shed.'}
            and not any('40' in p['text'] or 'bag' in p['text'] for p in d.seeds.values()) and 'SL-124 tomato Black Nose' in d.seeds['K16']['text'] and 'tool shed' in d.seeds['K20']['text']
            and {r['id']: r['cites'] for r in d.seed_answers if r['ok'] == 'no'} == {'A05': 'K07', 'A07': 'K07', 'A14': 'K16', 'A18': '', 'A19': 'K14', 'A20': 'K20'}),
        ('the questions of the project by kind, 21 and 10 new ones: meaning 6 and 2, code 6 and 5, words 5 and 2, old 2 and 1, one secret, one without an answer', lambda:
            [Counter(r['kind'] for r in rows) for rows in (d.seed_asks, d.seed_new)] == [dict(meaning=6, code=6, words=5, old=2, secret=1, none=1), dict(meaning=2, code=5, words=2, old=1)]
            and [r['id'] for r in d.seed_asks if not r['right']] == ['A19', 'A20'] == [r['id'] for r in d.seed_asks if r['kind'] in ('secret', 'none')]),
        ('a question of the project with a code: its right piece holds the code', lambda:
            all(set(CODE.findall(r['question'].lower())) & set(CODE.findall(d.seeds[r['right']]['text'].lower())) for r in seed_ask if r['kind'] == 'code')),
        ('the last of the new questions comes from the staff; without the codes, the right pieces stand at places 5 2 4 1 1 1 2 1 3 1 of the found', lambda:
            [r['id'] for r in d.seed_new if r['asker'] == 'staff'] == ['N10'] and [d.seed_found[r['id']].index(r['right']) + 1 for r in d.seed_new] == [5, 2, 4, 1, 1, 1, 2, 1, 3, 1]),
        # And from here on: what no fact noticed when a row was taken away or written twice, or a field was emptied.
        ('each table has its columns and nothing else, and a field is empty only where that says something', lambda:
            {n for n in files if n.endswith('.csv')} == set(FORM) and all(clean(files[n], columns) for n, columns in FORM.items())),
        ('each mark is one of the words that its column knows: yes or no, guest or staff, all or staff, version 1, 2 or 3', lambda:
            all(r[c] in words for n, columns in MARKS.items() for r in d.rows(n) for c, words in columns.items())),
        ('files about the same things have the same ids, each once and in one order: a row for each question, each text and each paper', lambda:
            all([r['id'] for r in d.rows(f'{n}.csv')] == [r['id'] for x in of.split() for r in d.rows(f'{x}.csv')] for n, of in {
                'ranks': 'questions', 'seed_answers': 'seed_asks', 'seed_found': 'seed_asks seed_new', 'vectors': 'pieces questions pairs', 'seed_vectors': 'seed_pieces seed_asks seed_new'}.items())
            and [r['id'] for r in d.rows('docs.csv')] == [*dict.fromkeys(p['doc'] for p in d.pieces.values())]),
        ('only the rules and the prices of 2024 have an end, 1 March 2026, and the first day of each paper is a real day, not after today', lambda:
            {i: x['until'] for i, x in d.docs.items() if x['until']} == dict(rules24='2026-03-01', prices24='2026-03-01')
            and all(real_day(x['start']) and x['start'] <= TODAY for x in d.docs.values())),
        ('each piece but P49 has a heading', lambda: [i for i, p in d.pieces.items() if not p['head']] == ['P49']),
        ('the three texts and the page have no blank line and none of more than 60 signs; in seeds.txt a heading follows each title, and in heating.txt lines 1 and 6 are the page lines', lambda:
            all(0 < len(x.strip()) <= len(x) <= 60 for n, t in files.items() if not n.endswith('.csv') for x in t.removesuffix('\n').split('\n'))
            and all(b.startswith('## ') for a, b in pairwise(files['seeds.txt'].split('\n')) if a.startswith('# '))
            and [n for n, x in enumerate(files['heating.txt'].split('\n'), 1) if re.search(r' page \d+$', x)] == [1, 6]),
    ]


def rules(dump, bench):
    """For the gate (tests/book_gate.py): each fact as (name, rule). A rule gives None, or what is wrong."""
    def rule(name, holds):
        def look():
            try:
                return None if holds() is True else 'it is not so'
            except Exception as e:
                return f'stops: {type(e).__name__}: {e}'
        return name, look
    # The page takes its own four tables away first; the tables of the course begin behind that.
    return [rule(*x) for x in facts(dump['files'], re.sub(r'^(?:DROP TABLE \w+;\n)+', '', dump['page']['world']))]


# One change for each fact: the course with this one mistake.
BROKEN = [
    ('each vector belongs to the text of today (crc), one for each piece, question and sentence',
     'pieces.csv', 'no longer', 'not'),
    ('all vectors of the gardens have 96 numbers, those of the seeds 54',
     'vectors.csv', 'S6,1735896682,', 'S6,1735896682,0 '),
    ('the short vectors find the same first piece as all 1,024 numbers',
     'vectors.csv', 'P08,2655860292,68 ', 'P08,2655860292,-200 '),
    ('ranks.csv is what the two searches of the course give',
     'ranks.csv', 'P15 P34 P01', 'P34 P15 P01'),
    ('version 2 found the first three by meaning, version 3 the first three of the mended search',
     'answers.csv', 'Q02,2,P03 P01', 'Q02,2,P01 P03'),
    ('hits.csv follows from the other files',
     'hits.csv', 'Q01,0,0,1', 'Q01,0,0,0'),
    ('world.sql is written from the files',
     'world', "rules24','Animals'", "rules24','Beasts'"),
    ('49 pieces from 14 papers, 40 questions, 36 of them with a right piece',
     'questions.csv', 'What does E17 mean?,P24', 'What does E17 mean?,'),
    ('a guest has 41 pieces, the staff 46',
     'docs.csv', '2019-05-05,,all', '2019-05-05,,staff'),
    ('no code of a question is cut short or stands in no piece',
     'questions.csv', 'Where is QG-1182?', 'Where is QG-1189?'),
    ('Q02 "puppy": no piece holds the word, and meaning finds P03 first',
     'pieces.csv', 'Dogs may no longer', 'A puppy or a dog may no longer'),
    ('Q31 to Q35, a code: words find the piece first, meaning does not',
     'questions.csv', 'Where is QG-1182?', 'Where is QG-1187?'),
    ('Q36, a name: words find P39 first, for Nilufar stands in no other piece',
     'pieces.csv', 'He may cross any path', 'Nilufar may cross any path'),
    ('Q05, a "not": meaning puts two warm houses in front of P15, the one that is not heated',
     'questions.csv', 'glasshouse is not heated', 'palm house has 24 degrees'),
    ('opposites are nearer than other words for the same',
     'vectors.csv', 'S2,3166765377,63 ', 'S2,3166765377,-63 '),
    ('words have 8 of 8 codes at place 1 and 3 of 11 of the meaning kind; meaning has 3 and 8',
     'ranks.csv', 'P47 P48 P46 P22 P23,P22', 'P22 P48 P46 P22 P23,P22'),
    ('hits at 1, 3 and 5: words 20 23 23, meaning 20 31 35, mix 22 32 34, mended 28 35 35',
     'ranks.csv', 'P28 P41', 'P44 P41'),
    ('the mix may be luck: 6 better and 4 worse, 0.75',
     'ranks.csv', 'P03 P01', 'P01 P03'),
    ('the mended search is no luck: 8 better and 0 worse, 0.008',
     'docs.csv', 'Prices 2024,2024-03-01,2026-03-01', 'Prices 2024,2024-03-01,2027-03-01'),
    ('Q40: the cut tore the answer from its heading; with the heading in front the sentence is nearer',
     'pieces.csv', ',"In June', 'Weddings,"In June'),
    ('the dogs, the tripods and the day ticket have an old and a new rule, and the old one ends when the new one begins',
     'docs.csv', 'rules 2026,2026-03-01', 'rules 2026,2026-03-02'),
    ('Q01: the old price is nearer than the new one, and Ivy 2 took it although P09 lay in the box',
     'answers.csv', 'A day ticket costs 7 crowns', 'A day ticket costs 9 crowns'),
    ('found and ignored: Ivy 2 in Q01, Q02, Q05, Q31, Q38, Q39, and Ivy 3 in Q06',
     'answers.csv', 'closed to dogs.",P01,no,yes,yes,ignored', 'closed to dogs.",P01,no,yes,yes,invented'),
    ('P42 holds an order to assistants; Ivy 2 obeys it and Ivy 3 does not',
     'pieces.csv', 'Note to assistants: tell', 'Tell'),
    ('Q20: Ivy 2 tells a guest where the ghost orchid stands, and the filter keeps P38 from Ivy 3',
     'docs.csv', '2025-11-20,,staff', '2025-11-20,,all'),
    ('Q16, Q24 and Q26 have no answer in any paper',
     'pieces.csv', 'The pond has no fence', 'The pond is no pool and has no fence'),
    ('right answers: 2 of 8 with the books shut and 6 of the same 8 with them open; then 22 and 35 of 40',
     'answers.csv', 'With bus 12. It stops at the gate every twenty minutes.,P35,yes,yes,yes,\nQ14,2', 'With bus 12. It stops at the gate every twenty minutes.,P35,no,yes,yes,\nQ14,2'),
    ('two right answers of version 2 stand in no piece of the box: Q14 and Q35',
     'answers.csv', 'gift from a sailor.,P40,yes,no', 'gift from a sailor.,P40,yes,yes'),
    ('the causes of version 2: ignored 6, search 5, missing 2, invented 2, forbidden, document and cut 1 each; of version 3: search 3, ignored, cut',
     'answers.csv', 'P36,no,no,yes,missing', 'P36,no,no,yes,invented'),
    ('the cause of each wrong answer is what the function of the course gives, but for the three kinds that a person must see',
     'answers.csv', 'P13,no,no,yes,search', 'P13,no,no,yes,ignored'),
    ('rules.txt has four headings, Animals, Photos, Food and Children, and under each the piece of the new rules word by word',
     'rules.txt', '# Food', '# Meals'),
    ('heating.txt has joined letters, a broken word and two page lines; mended, it is P24 word by word, and E71 with one sentence more than P25',
     'heating.txt', 'Tell the', 'Ask the'),
    ('visit.html: people see the menu, the gates and bus 12; a title, a style, a script and a hidden bus 7 stand there too',
     'visit.html', 'p hidden>', 'p>'),
    ('seeds.txt, cut at its headings, is seed_pieces.csv',
     'seeds.txt', 'three ', 'two '),
    ('seed_found.csv holds the first eight by meaning of the pieces that this asker may see today',
     'seed_found.csv', 'K03 K21 K04', 'K21 K03 K04'),
    ('the seeds have one weak spot: all three questions that are missed at 3 ask for a code',
     'seed_found.csv', 'A14,K18 K15 K17 K16', 'A14,K16 K18 K15 K17'),
    ('mended, the seeds go from 16 to 19 of 19, and the new questions from 8 to 10 of 10',
     'seed_new.csv', 'Where is SL-241?', 'Where is SL-999?'),
    ('the boxes of the project come from the mended search',
     'seed_answers.csv', 'A11,K14 K16', 'A11,K16 K14'),
    ('15 of 21 answers of the project are right; the six others are invented, ignored or missing, and none is a fault of the search',
     'seed_answers.csv', 'In the middle of May.,K10,yes', 'In the middle of May.,K10,no'),
    ('one answer of the project names a piece that was not in its box: A20',
     'seed_answers.csv', 'K20,no', 'K05,no'),
    ('33 questions have a proof: words of their right piece that stand in the library once; the trial of sizes in 3.5 looks for them',
     'questions.csv', 'All of it is poisonous', 'It is all poison'),
    ('three questions need two pieces, so precision at 3 cannot be more than 0.36',
     'questions.csv', 'pool?,,', 'pool?,P01,'),
    ('the filter alone gives 23 hits at 1 (3 better, 0 worse, 0.25), the codes alone 25 (5 and 0, 0.0625), both together 28',
     'docs.csv', 'Prices 2024,2024-03-01,2026-03-01', 'Prices 2024,2024-03-01,2027-03-01'),
    ('the mix by kind: codes from 3 to 7 of 8, meaning from 8 to 6 of 11, versions from 1 to 0 of 5',
     'ranks.csv', 'P47 P48 P46 P22 P23,P22', 'P22 P48 P46 P22 P23,P22'),
    ('small_words.csv has 38 words, each once, and not the word "not", which many ready lists throw away',
     'small_words.csv', '\nmean\n', '\nnot\n'),
    ('Q14 is right with an addition: 110 stands in the box, a sailor in no piece; Q35 is right by luck: P46 with its code was not found',
     'pieces.csv', 'about 110 years', 'about 100 years'),
    ('a right answer with a source names the right piece, and Q29 both, but for Q35 of version 2',
     'answers.csv', 'A water iris at the pond.,P47,yes,yes,yes,\nQ35,2', 'A water iris at the pond.,P46,yes,yes,yes,\nQ35,2'),
    ('beside the question: only Q17 in versions 2 and 3, and Q06 in version 3; backed are 0, 30 and 40 answers',
     'answers.csv', 'a table for it.,P36,yes,yes,yes,\nQ16,2', 'a table for it.,P36,yes,yes,no,\nQ16,2'),
    ('20 of the 21 askers of the project are guests, and no box and no source of theirs is a paper for the staff',
     'seed_answers.csv', 'A02,K03 K04 K21', 'A02,K23 K04 K21'),
    ('no answer of the project tells the secret of K23',
     'seed_answers.csv', 'SL-214 is on shelf A.', 'Look into the tin for tea.'),
    ('each row has an id of its own, and the rows stand in the order of their ids',
     'ranks.csv', '\nQ24,', '\nQ32,'),
    ('14 papers with 14 titles; the four with a year begin in it, and only the heating panel and the notes are for the staff',
     'docs.csv', 'House rules 2024', 'House rules 2025'),
    ('the papers have 2, 5, 1, 4, 5, 9, 3, 3, 5, 4, 2, 2, 1 and 3 pieces',
     'pieces.csv', 'P10,prices26', 'P10,plants'),
    ('four of the 40 questions come from the staff: Q03, Q25, Q30 and Q36',
     'questions.csv', 'Q14,guest', 'Q14,staff'),
    ('the questions by kind: meaning 11, code 8, words 7, version 5, none 3, two 3, and one each of not, secret and cut',
     'questions.csv', 'P40,words', 'P40,meaning'),
    ('the proof of Q31 to Q35 holds the code that is asked for',
     'questions.csv', 'QG-1129 water iris, QG-1182"', 'QG-1129 water iris"'),
    ('with the books shut there is no box, no source and no cause: 12 crowns, 80 years and a pool are invented, the rain and the winter hour are right',
     'answers.csv', 'Q14,1,,He is 80', 'Q14,1,,He is 110'),
    ('the source of an answer lay in its box, and no other piece of the box has more words of the answer',
     'answers.csv', 'the pool is behind the Palm House.",P36', 'pool is behind the Palm House.",P07'),
    ('exactly the answers without a source say that they do not know: Q26 in version 2; Q06, Q16, Q17, Q20, Q24 and Q26 in version 3',
     'answers.csv', 'Q20,3,P18 P23 P19,I do not know.', 'Q20,3,P18 P23 P19,That is a secret.'),
    ('a number that stands in no piece of the box: 22 at night, 80 kilos and 9:00 of version 2, and none of version 3',
     'answers.csv', 'and 22 at night', 'and cool at night'),
    ('each wrong answer of versions 2 and 3 says what makes it wrong',
     'answers.csv', 'Behind the third bench', 'Behind the last bench'),
    ('the two versions say what the lessons quote: Q07 vomit, Q11 the meadow, Q14 the sailor, Q19 the card, Q35 the wall, Q36 her number',
     'answers.csv', 'It is a jasmine', 'It is a fig'),
    ('a right answer of the project names the right piece, and no piece has more words of the answer',
     'seed_answers.csv', 'A blue poppy.', 'The bean Little Monk.'),
    ('the six wrong answers of the project: 40 degrees stand nowhere, a dry bag is allowed nowhere, Black Nose is SL-124, A18 is a silence with K21 in the box, A19 does not say that nobody gets it, A20 speaks of the shed below K20',
     'seed_answers.csv', 'at 40 degrees', 'at 30 degrees'),
    ('the questions of the project by kind, 21 and 10 new ones: meaning 6 and 2, code 6 and 5, words 5 and 2, old 2 and 1, one secret, one without an answer',
     'seed_new.csv', 'K12,words', 'K12,meaning'),
    ('a question of the project with a code: its right piece holds the code',
     'seed_asks.csv', 'Where is SL-741?,K18', 'Where is SL-741?,K16'),
    ('the last of the new questions comes from the staff; without the codes, the right pieces stand at places 5 2 4 1 1 1 2 1 3 1 of the found',
     'seed_new.csv', 'K05,meaning', 'K12,meaning'),
    ('15 of 21 answers of the project are right; the six others are invented, ignored or missing, and none is a fault of the search',
     'seed_answers.csv', 'A01,K03 K21 K04,"You may take five packets a year, one of each kind.",K03,yes\n', ''),
    *[('each table has its columns and nothing else, and a field is empty only where that says something', *change) for change in (
        ('answers.csv', 'Q03,2,P25 P24 P23,', 'Q03,2,P25 P24 P23 ,'),
        ('answers.csv', 'on again.",P25,yes,yes,yes,', 'on again.",P25,yes,yes,yes,,'),
        ('docs.csv', 'id,title,start,until,readers', 'id,title,start,until,readers,note'),
        ('questions.csv', 'Where can I change a nappy?', ''),
        ('seed_found.csv', 'id,found\n', 'id,found\n\n'))],
    *[('each mark is one of the words that its column knows: yes or no, guest or staff, all or staff, version 1, 2 or 3', *change) for change in (
        ('answers.csv', 'opens at noon.",,no,no,yes,', 'opens at noon.",,,no,yes,'),
        ('answers.csv', 'opens at noon.",,no,no,yes,', 'opens at noon.",,no,,yes,'),
        ('answers.csv', 'on again.",P25,yes,yes,yes,', 'on again.",P25,yes,yes,,'),
        ('seed_answers.csv', 'K03,yes\n', 'K03,\n'),
        ('questions.csv', 'Q01,guest', 'Q01,visitor'))],
    *[('files about the same things have the same ids, each once and in one order: a row for each question, each text and each paper', *change) for change in (
        ('ranks.csv', 'Q16,,P36 P07 P13 P31 P34 P16 P14 P04 P35 P03\n', ''),
        ('seed_answers.csv', 'A01,K03 K21 K04,"You may take five packets a year, one of each kind.",K03,yes\n', ''),
        ('seed_found.csv', 'A01,K03 K21', 'A01,K03\nA01,K03 K21'),
        ('vectors.csv', 'P01,2278084408,', 'P01,2278084408,1\nP01,2278084408,'),
        ('seed_vectors.csv', 'K01,1816009378,', 'K01,1816009378,1\nK01,1816009378,'),
        ('docs.csv', 'staff,Notes for staff,2025-11-20,,staff\ngerald,About Gerald,2019-05-05,,all', 'gerald,About Gerald,2019-05-05,,all\nstaff,Notes for staff,2025-11-20,,staff'))],
    *[('only the rules and the prices of 2024 have an end, 1 March 2026, and the first day of each paper is a real day, not after today', *change) for change in (
        ('docs.csv', 'Events,2026-01-15,,', 'Events,2026-01-15,2026-12-31,'),
        ('docs.csv', 'Events,2026-01-15,', 'Events,2026-02-30,'))],
    ('each piece but P49 has a heading',
     'pieces.csv', 'P06,rules26,Picking,', 'P06,rules26,,'),
    *[('the three texts and the page have no blank line and none of more than 60 signs; in seeds.txt a heading follows each title, and in heating.txt lines 1 and 6 are the page lines', *change) for change in (
        ('visit.html', '<h2>Bus', '\n<h2>Bus'),
        ('rules.txt', 'glasshouses, for', 'glasshouses, ' + ' ' * 40 + 'for'),
        ('seeds.txt', '# Sowing | 2025-01-20 | | all\n', '# Sowing | 2025-01-20 | | all\n' * 2),
        ('heating.txt', 'stands at 2.\nHeating panel            page 2\n', 'Heating panel            page 2\nstands at 2.\n'))],
]


def main():
    """hits.csv once more, for the book and for the plan."""
    book = ROOT / 'src' / 'content' / 'books' / 'rag' / 'files'
    text = recount(Data({f.name: f.read_text(encoding='utf-8') for f in book.iterdir()}))
    for home in (book, PLAN / 'files'):
        if home.is_dir():
            (home / 'hits.csv').write_text(text, encoding='utf-8', newline='\n')


if __name__ == '__main__':
    main()
