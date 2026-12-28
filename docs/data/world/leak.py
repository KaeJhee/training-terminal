"""The repository's own leak test over the snippets of cells/*.md: they are written into a small throw-away book for each language,
and tests/answer_leak.mjs --book reads it (rules B30 to B35). Prints its lines; exit code 1 when an answer leaks."""
import json, re, shutil, string, subprocess, sys
from pathlib import Path
from check import FENCE, HERE, WORLD, fields

ROOT, TMP = HERE.parents[2], HERE / 'tmp-leak'
FIXTURE = ROOT / 'tests' / 'fixtures' / 'book'


def name(n):
    return ''.join(string.ascii_lowercase[int(d)] for d in f'{n:03d}')


worst = 0
for lang in ('sql', 'python'):
    shutil.rmtree(TMP, ignore_errors=True)
    for part in ('books', 'glossary'):
        shutil.copytree(FIXTURE / part / lang, TMP / part / lang)
    pieces = []                                                     # [(texts, code)]
    for p in sorted((HERE / 'cells').glob('*.md')):
        for m in FENCE.finditer(p.read_text(encoding='utf-8')):
            if m[1] == lang:
                pieces.append(([], m[5]))
            elif m[8] == lang:
                f = fields(m[10])
                texts = [v for k, v in f if k in ('task', 'prompt', 'reply')]
                for k, v in f:
                    if k in ('code', 'key', 'accept'):
                        pieces.append((texts, v + '\n'))
                        texts = []
    book = json.loads((TMP / 'books' / lang / 'book.json').read_text(encoding='utf-8'))
    first = book['chapters'][0]['sections'][0]['for']
    book['chapters'][0]['sections'] = [{'id': 'beg.x-' + name(k), 'title': 'Piece ' + name(k), 'words': 60, 'for': first if not k else []} for k in range(len(pieces))]
    (TMP / 'books' / lang / 'book.json').write_text(json.dumps(book), encoding='utf-8')
    if lang == 'sql':
        (TMP / 'books' / lang / 'world.sql').write_text(WORLD, encoding='utf-8')
    (TMP / 'books' / lang / '01-beg.md').write_text('\n'.join(
        f'## Piece {name(k)} {{#beg.x-{name(k)}}}\n\n' + '\n\n'.join(texts) + f'\n\n```{lang} body id=p-{name(k)}\n{code}```\n'
        for k, (texts, code) in enumerate(pieces)), encoding='utf-8', newline='\n')
    for g in (TMP / 'glossary' / lang).glob('*.md'):
        g.unlink()
    (TMP / 'glossary' / lang / 'terms.json').write_text('{}', encoding='utf-8')
    r = subprocess.run(['node', 'tests/answer_leak.mjs', '--track', lang, '--book', str(TMP)], cwd=ROOT, stdin=subprocess.DEVNULL, capture_output=True, encoding='utf-8')
    said = [x for x in r.stdout.split('\n') if 'book' in x.lower() or re.match(r'\s+(B3\d|L-)', x)]
    print(f'{lang}: {len(pieces)} pieces\n' + '\n'.join(said[:60]) or r.stdout[-800:] + r.stderr[-800:])
    worst |= r.returncode
shutil.rmtree(TMP, ignore_errors=True)
sys.exit(worst)
