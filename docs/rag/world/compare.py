"""Compares embed.py with the network as the makers of the model exported it (`onnx/model.onnx`, in the same folder as the model).

    py -3.12 docs/rag/world/compare.py MODEL_FOLDER      needs NumPy, SciPy and the folder of the model; downloads nothing, writes nothing

embed.py works the network out by its own lines. The file here lists the 2,456 steps of it in the makers' order, with its own copy of the
weights; it holds numbers and names of steps, no program. This script reads that list and does each step in NumPy, for all 150 texts of the
course. What stays unproved: the cutting into word pieces, which both take from embed.py. Exit code 1 if a cosine is below 0.9999."""
import json, mmap, struct, sys
from pathlib import Path

import numpy as np
from scipy.special import erf

import embed


def varint(b, i):
    n = s = 0
    while True:
        c = b[i]; i += 1; n |= (c & 127) << s; s += 7
        if c < 128: return n, i


def fields(b, i, end):
    while i < end:
        t, i = varint(b, i); f, w = t >> 3, t & 7
        if w == 0: v, i = varint(b, i)
        elif w == 2: n, i = varint(b, i); v = (i, i + n); i += n
        elif w == 5: v = b[i:i+4]; i += 4
        elif w == 1: v = b[i:i+8]; i += 8
        else: raise ValueError(w)
        yield f, w, v


TYPES = {1: np.float32, 6: np.int32, 7: np.int64, 9: np.bool_, 11: np.float64, 10: np.float16}


sg = lambda v: v - (1 << 64) if v >> 63 else v


def packed(b, w, v):
    if w == 0: return [sg(v)]
    out, i = [], v[0]
    while i < v[1]: x, i = varint(b, i); out.append(sg(x))
    return out


def tensor(b, r):
    dims, kind, name, raw, fl, i64, i32 = [], 1, '', None, [], [], []
    for f, w, v in fields(b, *r):
        if f == 1: dims += packed(b, w, v)
        elif f == 2: kind = v
        elif f == 4: fl += list(np.frombuffer(b[v[0]:v[1]] if w == 2 else v, np.float32))
        elif f == 5: i32 += packed(b, w, v)
        elif f == 7: i64 += packed(b, w, v)
        elif f == 8: name = b[v[0]:v[1]].decode()
        elif f == 9: raw = b[v[0]:v[1]]
    a = np.frombuffer(raw, TYPES[kind]) if raw is not None else np.array(fl or i64 or i32, TYPES[kind])
    return name, a.reshape(dims)


def attr(b, r):
    name, val, ints = '', None, []
    for f, w, v in fields(b, *r):
        if f == 1: name = b[v[0]:v[1]].decode()
        elif f == 2: val = struct.unpack('<f', v)[0]
        elif f == 3: val = sg(v)
        elif f == 4: val = b[v[0]:v[1]].decode()
        elif f == 5: val = tensor(b, v)[1]
        elif f == 8: ints += packed(b, w, v)
    return name, ints or val


def load(path):
    f = open(path, 'rb'); b = mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ)
    nodes, init, inp, out, ops = [], {}, [], [], []
    for f_, w, v in fields(b, 0, len(b)):
        if f_ == 7:
            for g, w2, x in fields(b, *v):
                if g == 1:
                    n = {'i': [], 'o': [], 'a': {}, 'op': ''}
                    for h, _, y in fields(b, *x):
                        if h == 1: n['i'].append(b[y[0]:y[1]].decode())
                        elif h == 2: n['o'].append(b[y[0]:y[1]].decode())
                        elif h == 4: n['op'] = b[y[0]:y[1]].decode()
                        elif h == 5: k, val = attr(b, y); n['a'][k] = val
                    nodes.append(n)
                elif g == 5: k, a = tensor(b, x); init[k] = a
                elif g in (11, 12):
                    nm = next(b[y[0]:y[1]].decode() for h, _, y in fields(b, *x) if h == 1); (inp if g == 11 else out).append(nm)
    return nodes, init, inp, out


def axes(n, x, k=1):
    a = x[k] if len(x) > k and x[k] is not None else n['a'].get('axes')
    return tuple(int(i) for i in np.atleast_1d(a))


def soft(x, ax):
    e = np.exp(x - x.max(ax, keepdims=True))
    return e / e.sum(ax, keepdims=True)


def sliced(d, st, en, ax=None, step=None):
    s = [slice(None)] * d.ndim
    for k, (p, q) in enumerate(zip(st, en)): s[int(ax[k]) if ax is not None else k] = slice(int(p), int(q), int(step[k]) if step is not None else None)
    return d[tuple(s)]


OPS = {
    'Add': lambda n, x: x[0] + x[1],
    'Sub': lambda n, x: x[0] - x[1],
    'Mul': lambda n, x: x[0] * x[1],
    'Pow': lambda n, x: (x[0] ** x[1]).astype(x[0].dtype),
    'Sqrt': lambda n, x: np.sqrt(x[0]),
    'Div': lambda n, x: x[0] / x[1] if x[0].dtype.kind == 'f' else x[0] // x[1],
    'MatMul': lambda n, x: x[0] @ x[1],
    'Erf': lambda n, x: erf(x[0]).astype(x[0].dtype),
    'Softmax': lambda n, x: soft(x[0], n['a'].get('axis', -1)),
    'Transpose': lambda n, x: x[0].transpose(n['a']['perm']),
    'Shape': lambda n, x: np.array(x[0].shape, np.int64),
    'Gather': lambda n, x: np.take(x[0], x[1], n['a'].get('axis') or 0),
    'Unsqueeze': lambda n, x: np.expand_dims(x[0], axes(n, x)),
    'Concat': lambda n, x: np.concatenate([np.atleast_1d(y) for y in x], n['a']['axis']),
    'Reshape': lambda n, x: x[0].reshape([x[0].shape[k] if d == 0 else int(d) for k, d in enumerate(x[1])]),
    'Slice': lambda n, x: sliced(x[0], *x[1:]),
    'Cast': lambda n, x: x[0].astype(TYPES[n['a']['to']]),
    'Constant': lambda n, x: n['a']['value'],
    'Identity': lambda n, x: x[0],
    'ConstantOfShape': lambda n, x: np.full([int(i) for i in x[0]], n['a']['value'].item() if 'value' in n['a'] else 0,
                                              n['a']['value'].dtype if 'value' in n['a'] else np.float32),
    'ReduceMean': lambda n, x: x[0].mean(axes(n, x), keepdims=bool(n['a'].get('keepdims', 1))),
    'Equal': lambda n, x: x[0] == x[1],
    'Where': lambda n, x: np.where(*x),
    'Expand': lambda n, x: np.broadcast_to(x[0], np.broadcast_shapes(x[0].shape, tuple(int(i) for i in x[1]))),
}


def run(m, feed):
    nodes, init, inp, out = m; v = {**init, **feed}
    for n in nodes: v[n['o'][0]] = np.asarray(OPS[n['op']](n, [v.get(k) if k else None for k in n['i']]))
    return [v[k] for k in out]


def main():
    folder = Path(sys.argv[1])
    graph, model = load(folder / 'onnx' / 'model.onnx'), embed.Model(folder)
    cut = json.loads((folder / 'tokenizer.json').read_text(encoding='utf-8'))
    if cut['model']['vocab'] != model.vocab or not cut['normalizer']['lowercase']:
        sys.exit('another list of word pieces')
    low, far, n = 1, 0, 0
    for _, pieces, asks, more in embed.worlds().values():
        for text in [*(t for _, t in pieces), *(embed.ASK + t for _, t in asks), *(t for _, t in more)]:
            ids = np.array([[model.vocab[x] for x in ['[CLS]', *model.cut(text)[:510], '[SEP]']]])
            theirs = run(graph, dict(input_ids=ids, attention_mask=np.ones_like(ids), token_type_ids=np.zeros_like(ids)))[0][0, 0].astype(float)
            theirs, ours = theirs / np.linalg.norm(theirs), model.embed(text)
            low, far, n = min(low, theirs @ ours), max(far, np.abs(theirs - ours).max()), n + 1
    print(f'{n} texts: the lowest cosine between the two is {low:.6f}, the largest difference of one number {far:.1e}')
    return bool(low < .9999)


if __name__ == '__main__':
    sys.exit(main())
