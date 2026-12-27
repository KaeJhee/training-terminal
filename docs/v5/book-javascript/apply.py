"""Puts the planned data of the JavaScript book in its places. Usage: python apply.py DATA_DIR REPO"""
import json, re, sys
from pathlib import Path
D, R = Path(sys.argv[1]), Path(sys.argv[2])
w = lambda p, t: (p.parent.mkdir(parents=True, exist_ok=True), p.write_text(t, encoding='utf-8', newline='\n'))
w(R/'src/content/books/javascript/book.json', (D/'book.json').read_text(encoding='utf-8'))
w(R/'src/content/glossary/javascript/terms.json', (D/'terms.json').read_text(encoding='utf-8'))
plan = json.loads((D/'concepts.json').read_text(encoding='utf-8'))
p = R/'src/content/concepts.json'; t = p.read_text(encoding='utf-8')
rows = json.loads(t)['tracks']['javascript']
for cid, sec in plan['places'].items():
    if not any(x['kind'] == 'book' for x in rows[cid]['taught']): rows[cid]['taught'].append({'kind': 'book', 'ref': sec, 'probe': ''})
rows.update({k: v for k, v in plan['new'].items() if k not in rows})
i = t.index('"javascript": {', t.index('"tracks"')); a = t.index('\n', i) + 1; b = re.compile(r'^ ?\}', re.M).search(t, a).start()
w(p, t[:a] + ',\n'.join('  ' + json.dumps(k) + ': ' + json.dumps(v, ensure_ascii=False) for k, v in rows.items()) + '\n' + t[b:])
json.loads(p.read_text(encoding='utf-8'))
g = R/'src/content/glossary/javascript/beg.md'; t = g.read_text(encoding='utf-8')
where = {e: s for s, es in json.loads((D/'terms.json').read_text(encoding='utf-8')).items() for e in es}
t = re.sub(r'(?m)^id: (.+)\n((?:(?!section:).*\n)*?)section: .*$', lambda m: f'id: {m[1]}\n{m[2]}section: {where[m[1]]}', t)
t = t.replace('also: number in quotes, type, joining text', 'also: number in quotes, joining text')      # `type` is an entry of its own (B22)
t = t.replace('also: variables, box, var\n', 'also: variables, box\n')                      # and so is `var`
t = t.replace('nothing after a decimal point', 'nothing after a [[decimal]] point')            # B11
w(g, t)
