"""Makes the vectors of the course, vectors.csv and seed_vectors.csv in src/content/books/rag/files/, and full.csv beside this script,
the order of the whole model.

    python tools/rag/embed.py MODEL_FOLDER          needs NumPy and SciPy, and a copy of the model; nothing is downloaded

The model is WhereIsAI/UAE-Large-V1 (MIT licence): English, 1,024 numbers a text. No code that comes with it runs. Its weights are plain
numbers in `model.safetensors`, and the lines below do what a model of this kind (BERT) does with them: word pieces, 24 layers, the first
place, length 1. Then all texts of one world, pieces and questions together, are turned (SVD) so that no more numbers are left than there are
texts: 96 for the gardens, 54 for the seeds. That loses nothing, for 96 texts never need more than 96 directions; it works for a small fixed
collection only. Then each row is made 1 long and rounded to whole hundredths, the one step that costs something. docs/rag/FACTS.md 13 says
why. compare.py proves that the lines below work the network out as its makers exported it.

    vectors.csv        id,crc,vector    a row for each piece and question of the gardens
    seed_vectors.csv   the same for the project; rows of the two files cannot be compared, for each was turned by itself
    full.csv           world,question,first: the first five pieces by all 1,024 numbers. tests/rag_world.py compares the short rows with it

`crc` is the checksum of the text that the row belongs to (zlib.crc32). Change one letter of a text and the check is red until this ran."""
import csv, hashlib, json, sys, unicodedata, zlib
from pathlib import Path

HERE = Path(__file__).resolve().parent
FILES = HERE.parents[1] / 'src' / 'content' / 'books' / 'rag' / 'files'
SHA256 = '8ac0e0e2eb9f5371c528f5269876e33b298790699ddf3b824efeef9ded542e24'      # model.safetensors, as on the model's own page
ASK = 'Represent this sentence for searching relevant passages: '                # this model wants it in front of a question
SIZE = 96


def rows(name):
    with open(FILES / name, encoding='utf-8', newline='') as f:
        return list(csv.DictReader(f))


def worlds():
    """{name: (file of the rows, pieces, questions, other sentences)}, each a list of (id, text). A piece is its heading and its text."""
    both = lambda r: f"{r['head']}. {r['text']}" if r['head'] else r['text']
    out = {'gardens': ('vectors.csv', [(r['id'], both(r)) for r in rows('pieces.csv')],
                       [(r['id'], r['question']) for r in rows('questions.csv')], [(r['id'], r['text']) for r in rows('pairs.csv')])}
    if (FILES / 'seed_pieces.csv').is_file():
        out['seeds'] = ('seed_vectors.csv', [(r['id'], r['text']) for r in rows('seed_pieces.csv')],
                        [(r['id'], r['question']) for name in ('seed_asks.csv', 'seed_new.csv') for r in rows(name)], [])
    return out


class Model:
    def __init__(self, folder):
        import numpy as np
        from scipy.special import erf
        self.np, self.erf = np, erf
        path = Path(folder) / 'model.safetensors'
        with open(path, 'rb') as f:
            n = int.from_bytes(f.read(8), 'little')
            head = json.loads(f.read(n))
        raw = np.memmap(path, mode='r', dtype=np.uint8, offset=8 + n)

        def part(name):
            h = head.get(name) or head['bert.' + name]
            a, b = h['data_offsets']
            return np.frombuffer(raw[a:b], dtype=np.float32).reshape(h['shape'])
        self.vocab = {w.rstrip('\n'): i for i, w in enumerate(open(Path(folder) / 'vocab.txt', encoding='utf-8'))}
        two = lambda name: (part(name + '.weight'), part(name + '.bias'))
        names = dict(q='attention.self.query', k='attention.self.key', v='attention.self.value', o='attention.output.dense',
                     n1='attention.output.LayerNorm', up='intermediate.dense', dn='output.dense', n2='output.LayerNorm')
        self.layers = [{k: two(f'encoder.layer.{i}.{v}') for k, v in names.items()} for i in range(24)]
        self.words, self.places, self.kinds = (part(f'embeddings.{x}_embeddings.weight') for x in ('word', 'position', 'token_type'))
        self.first = two('embeddings.LayerNorm')

    def cut(self, text):
        """Word pieces: small letters, no accents, signs apart, and each word by the longest parts that the model knows."""
        text = ''.join(c for c in unicodedata.normalize('NFD', text.lower()) if unicodedata.category(c) != 'Mn')
        text = ''.join(f' {c} ' if unicodedata.category(c)[0] == 'P' or c in '$+<=>^`|~' else c for c in text)
        out = []
        for w in text.split():
            at, sub = 0, []
            while at < len(w):
                end = len(w)
                while end > at and ('##' if at else '') + w[at:end] not in self.vocab:
                    end -= 1
                if end == at:
                    sub = ['[UNK]']
                    break
                sub.append(('##' if at else '') + w[at:end])
                at = end
            out += sub
        return out

    def embed(self, text):
        np = self.np

        def norm(x, wb):
            m = x.mean(-1, keepdims=True)
            return (x - m) / np.sqrt(((x - m) ** 2).mean(-1, keepdims=True) + 1e-12) * wb[0] + wb[1]
        line = lambda x, wb: x @ wb[0].T + wb[1]
        ids = [self.vocab[x] for x in ['[CLS]', *self.cut(text)[:510], '[SEP]']]
        n = len(ids)
        heads = lambda a: a.reshape(n, 16, 64).transpose(1, 0, 2)
        x = norm(self.words[ids] + self.places[:n] + self.kinds[0], self.first)
        for l in self.layers:
            q, k, v = (heads(line(x, l[name])) for name in 'qkv')
            a = q @ k.transpose(0, 2, 1) / 8
            a = np.exp(a - a.max(-1, keepdims=True))
            a /= a.sum(-1, keepdims=True)
            x = norm(x + line((a @ v).transpose(1, 0, 2).reshape(n, 1024), l['o']), l['n1'])
            h = line(x, l['up'])
            x = norm(x + line(h * .5 * (1 + self.erf(h / np.sqrt(2, dtype=np.float32))), l['dn']), l['n2'])
        c = x[0].astype(np.float64)
        return c / np.linalg.norm(c)


def main():
    with open(Path(sys.argv[1]) / 'model.safetensors', 'rb') as f:
        if hashlib.file_digest(f, 'sha256').hexdigest() != SHA256:
            sys.exit('not the model that made these files')
    model = Model(sys.argv[1])
    np, best = model.np, []
    for world, (name, pieces, asks, more) in worlds().items():
        full = np.array([model.embed(t) for _, t in pieces] + [model.embed(ASK + t) for _, t in asks] + [model.embed(t) for _, t in more])
        turn = np.linalg.svd(full, full_matrices=False)[2][:SIZE]
        turn = turn * np.sign(turn[np.arange(len(turn)), np.abs(turn).argmax(1)])[:, None]       # the sign of an axis is free: fix it
        short = full @ turn.T
        short = np.round(100 * short / np.linalg.norm(short, axis=1, keepdims=True)).astype(int)
        with open(FILES / name, 'w', encoding='utf-8', newline='\n') as f:
            f.write('id,crc,vector\n')
            for (i, text), v in zip([*pieces, *asks, *more], short):
                f.write(f"{i},{zlib.crc32(text.encode())},{' '.join(map(str, v))}\n")
        n, m = len(pieces), len(pieces) + len(asks)
        score, unit = full[n:m] @ full[:n].T, short / np.linalg.norm(short, axis=1, keepdims=True)
        order, mine = np.argsort(-score, 1, kind='stable'), np.argsort(-(unit[n:m] @ unit[:n].T), 1, kind='stable')
        best += [(world, i, ' '.join(pieces[k][0] for k in order[j][:5])) for j, (i, _) in enumerate(asks)]
        print(f"{world}: {n} pieces, {len(asks)} questions, {short.shape[1]} numbers; same first piece {np.mean(order[:, 0] == mine[:, 0]):.2f}, "
              f"overlap of the first three {np.mean([len({*a[:3]} & {*b[:3]}) / 3 for a, b in zip(order, mine)]):.2f}, "
              f"largest error of a cosine {np.abs(unit[n:m] @ unit[:n].T - score).max():.3f}")
    with open(HERE / 'full.csv', 'w', encoding='utf-8', newline='\n') as f:
        f.write('world,question,first\n' + ''.join(','.join(r) + '\n' for r in best))


if __name__ == '__main__':
    main()
