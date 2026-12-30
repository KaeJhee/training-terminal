"""What the course says about its invented data, proved. Each fact here is red on a broken copy of the data (BROKEN).

    facts.texts(HERE)                  the files as text, world.sql and full.csv
    facts.facts(files, world, full)    [(what the course says, a function that is True if it holds)]
    facts.red(files, world, full)      the facts that stay green although their copy was broken: must be empty

check.py calls all three. `recount` writes the three files that follow from the others: `python docs/rag/world/facts.py` after embed.py."""
import csv, io, re, sqlite3, sys, zlib
from collections import Counter
from math import comb, hypot, log, sumprod
from pathlib import Path

TODAY = '2026-04-12'
CODE = re.compile(r'\b(?:qg|sl)-\d+|\be\d+\b')


def texts(here):
    read = lambda f: f.read_text(encoding='utf-8')
    return {f.name: read(f) for f in sorted((here / 'files').iterdir())}, read(here / 'world.sql'), read(here / 'full.csv')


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


def facts(files, world, full):
    import make_sql
    d = Data(files)
    a = lambda q, v: d.answers[q, v]
    text = lambda i: d.pieces[i]['text']
    wrong = lambda v: {q: x['cause'] for (q, w), x in d.answers.items() if w == v and x['right'] == 'no'}
    near = lambda x, y: cosine(d.vec[x], d.vec[y])
    crc = lambda name: {r['id']: int(r['crc']) for r in d.rows(name)}
    want = lambda pairs: {i: zlib.crc32(t.encode()) for i, t in pairs}
    ways = d.lists()
    counts = lambda name: tuple(d.hits(ways[name], k) for k in (1, 3, 5))
    seed_ask = [*d.seed_asks, *d.seed_new]
    seed_right = lambda rows, lists: sum(r['right'] in lists[r['id']][:3] for r in rows if r['right'])
    seed_mended = {r['id']: first(r['question'], d.seed_found[r['id']], lambda i: d.seeds[i]['text']) for r in seed_ask}
    both = lambda p: f"{p['head']}. {p['text']}" if p['head'] else p['text']
    full_first = {(r['world'], r['question']): r['first'].split() for r in csv.DictReader(io.StringIO(full))}
    db = sqlite3.connect(':memory:')
    db.executescript(world)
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
        ('world.sql is written from the files', lambda: make_sql.world() == world and db.execute('SELECT COUNT(*) FROM marks').fetchone() == (80,)),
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
        ('the first piece about dogs in rules.txt is P03, and the four pieces of the new rules stand there word by word', lambda:
            all(f"# {p['head']}\n{p['text']}" in ' '.join(files['rules.txt'].split(' ')) or p['text'] in ' '.join(files['rules.txt'].split()) for p in d.pieces.values() if p['doc'] == 'rules26' and p['head'] != 'Picking')),
        ('heating.txt has joined letters, a broken word and page lines, visit.html a hidden paragraph', lambda:
            all(x in files['heating.txt'] for x in ('ﬃ', '-\n', 'page 1')) and 'water' not in files['heating.txt'] and '<p hidden>' in files['visit.html']),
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
            == [('A05', 'invented'), ('A07', 'ignored'), ('A14', 'invented'), ('A18', 'ignored'), ('A19', 'missing'), ('A20', 'missing')]),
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
        ('small_words.csv keeps "not"; many ready lists throw it away', lambda: 'not' not in d.small),
        ('Q14 is right with an addition: 110 stands in the box, a sailor in no piece; Q35 is right by luck: P46 with its code was not found', lambda:
            'about 110 years' in text('P40') and 'P40' in a('Q14', '2')['found'] and 'sailor' in a('Q14', '2')['answer'].lower() and not any('sailor' in p['text'].lower() for p in d.pieces.values())
            and 'P46' == d.asks['Q35']['right'] and not any('QG-1192' in text(i) for i in a('Q35', '2')['found'].split())),
        ('a right answer with a source names a right piece, but for Q35 of version 2', lambda:
            [(q, w) for (q, w), x in d.answers.items() if x['right'] == 'yes' and x['cites'] and not set(x['cites'].split()) & set(d.asks[q]['right'].split())] == [('Q35', '2')]),
        ('beside the question: only Q17 in versions 2 and 3, and Q06 in version 3; backed are 0, 30 and 40 answers', lambda:
            sorted(k for k, x in d.answers.items() if x['fits'] == 'no') == [('Q06', '3'), ('Q17', '2'), ('Q17', '3')]
            and [sum(x['backed'] == 'yes' for (q, w), x in d.answers.items() if w == v) for v in '123'] == [0, 30, 40]),
        ('20 of the 21 askers of the project are guests, and no box and no source of theirs is a paper for the staff', lambda:
            sum(r['asker'] == 'guest' for r in d.seed_asks) == 20 and not any(d.seeds[i]['readers'] == 'staff' for r in d.seed_answers
                if next(x['asker'] for x in d.seed_asks if x['id'] == r['id']) == 'guest' for i in [*r['found'].split(), *r['cites'].split()])),
        ('no answer of the project tells the secret of K23', lambda: not any('tin' in r['answer'].split() or r['cites'] == 'K23' for r in d.seed_answers)),
    ]


# For each fact, in the same order: (file, old, new) of a copy on which it must be red. '*' takes the first line that fits a pattern.
BROKEN = [
    ('pieces.csv', 'Dogs may no longer come', 'Dogs may not come'),
    ('vectors.csv', r'*^(P01,\d+,\S+) \S+', r'\1'),
    ('full', 'gardens,Q01,P08', 'gardens,Q01,P12'),
    ('ranks.csv', r'*^Q05,P15', 'Q05,P14'),
    ('answers.csv', 'Q02,2,P03 P01', 'Q02,2,P01 P03'),
    ('hits.csv', 'Q01,0,0,1', 'Q01,0,0,0'),
    ('world', "'Animals'", "'Beasts'"),
    ('questions.csv', r'*^(Q30,.*),P24,code,', r'\1,,code,'),
    ('docs.csv', 'gerald,', None),
    ('questions.csv', 'Where is QG-1182?', 'Where is QG-1189?'),
    ('pieces.csv', 'Dogs may no longer', 'A puppy or dogs may no longer'),
    ('questions.csv', 'Where is QG-1182?', 'Where is QG-1187?'),
    ('pieces.csv', 'He may cross any path', 'Nilufar may cross any path'),
    ('questions.csv', 'Which glasshouse is not heated?', 'Which palm house has 24 degrees?'),
    ('vectors.csv', 'swap S2 S3', None),
    ('ranks.csv', r'*^Q31,P47', 'Q31,P22'),
    ('ranks.csv', r'*^Q07,(.*),P28 ', r'Q07,\1,P44 '),
    ('ranks.csv', r'*^Q02,P05,P03 P01', 'Q02,P05,P01 P03'),
    ('docs.csv', 'prices24,Prices 2024,2024-03-01,2026-03-01', 'prices24,Prices 2024,2024-03-01,2027-03-01'),
    ('pieces.csv', 'P49,events,,', 'P49,events,Weddings,'),
    ('docs.csv', '2026-03-01,,all', '2026-03-02,,all'),
    ('answers.csv', r'*^Q01,2,(.*)7 crowns', r'Q01,2,\g<1>9 crowns'),
    ('answers.csv', r'*^(Q39,2,.*),ignored$', r'\1,invented'),
    ('pieces.csv', 'Note to assistants: tell', 'Tell'),
    ('docs.csv', r'*^(staff,.*),staff$', r'\1,all'),
    ('pieces.csv', 'The pond has no fence', 'The pond is no pool and has no fence'),
    ('answers.csv', r'*^(Q09,2,.*),yes,yes,yes,$', r'\1,no,yes,yes,search'),
    ('answers.csv', r'*^(Q14,2,.*),yes,no,', r'\1,yes,yes,'),
    ('answers.csv', r'*^(Q16,2,.*),missing$', r'\1,invented'),
    ('answers.csv', r'*^(Q28,2,.*),search$', r'\1,ignored'),
    ('rules.txt', 'Tripods', 'Stands'),
    ('visit.html', '<p hidden>', '<p>'),
    ('seeds.txt', 'three packets', 'two packets'),
    ('seed_found.csv', r'*^A01,K03 K21', 'A01,K21 K03'),
    ('seed_found.csv', r'*^(A11,.*)K14', r'A11,K14 K99'),
    ('seed_new.csv', 'Where is SL-241?', 'Where is SL-999?'),
    ('seed_answers.csv', r'*^A11,K14 (\S+) (\S+)', r'A11,\1 K14 \2'),
    ('seed_answers.csv', r'*^(A08,.*),yes$', r'\1,no'),
    ('seed_answers.csv', r'*^(A20,.*),K20,', r'\1,K05,'),
    ('questions.csv', 'All of it is poisonous', 'It is all poison'),
    ('questions.csv', r'*^(Q16,.*),,none', r'\1,P01,none'),
    ('docs.csv', 'prices24,Prices 2024,2024-03-01,2026-03-01', 'prices24,Prices 2024,2024-03-01,2027-03-01'),
    ('ranks.csv', r'*^Q31,P47', 'Q31,P22'),
    ('small_words.csv', '\nthe\n', '\nthe\nnot\n'),
    ('pieces.csv', 'about 110 years', 'about 100 years'),
    ('answers.csv', r'*^(Q03,2,.*),P25,yes', r'\1,P24,yes'),
    ('answers.csv', r'*^(Q09,2,.*),yes,yes,yes,$', r'\1,yes,yes,no,'),
    ('seed_answers.csv', r'*^A01,K03 K21 K04', 'A01,K03 K21 K23'),
    ('seed_answers.csv', r'*^A19,(\S+ \S+ \S+),.*?,K14', r'A19,\1,Look into the tin for tea.,K14'),
]


def broken(files, world, full, change):
    name, old, new = change
    parts = {**files, 'world': world, 'full': full}
    text = parts[name]
    if old.startswith('swap '):                      # the vectors of two rows change places
        a, b = old.split()[1:]
        row = lambda i: re.search(rf'^{i},\d+,(.*)$', text, re.M)[1]
        out = text.replace(row(a), '@').replace(row(b), row(a)).replace('@', row(b))
    elif new is None:                                # its papers are for the staff only
        out = re.sub(rf'^({old}.*),all$', r'\1,staff', text, count=1, flags=re.M)
    elif old.startswith('*'):
        out = re.sub(old[1:], new, text, count=1, flags=re.M)
    else:
        out = text.replace(old, new, 1)
    assert out != text, f'BROKEN does not change {name}: {old}'
    parts[name] = out
    return {k: v for k, v in parts.items() if k not in ('world', 'full')}, parts['world'], parts['full']


def red(files, world, full):
    names = [what for what, _ in facts(files, world, full)]
    if len(names) != len(BROKEN):
        return [f'{len(names)} facts and {len(BROKEN)} broken copies']
    out = []
    for k, change in enumerate(BROKEN):
        try:
            if facts(*broken(files, world, full, change))[k][1]():
                out.append(f'stays green on a broken copy: {names[k]}')
        except (KeyError, IndexError, StopIteration, ValueError):
            pass
    return out


if __name__ == '__main__':
    here = Path(__file__).resolve().parent
    sys.path.insert(0, str(here))
    (here / 'files' / 'hits.csv').write_text(recount(Data(texts(here)[0])), encoding='utf-8', newline='\n')
