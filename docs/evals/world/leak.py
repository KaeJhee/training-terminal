"""The repository's own leak test over the snippets of cells/*.md: does one of them pass a graded question of a track?

    python docs/evals/world/leak.py        needs node; writes only into a temporary folder

Each snippet, key and accepted answer goes into a small throw-away book of its language, and tests/answer_leak.mjs --book
reads it (rules B30 to B35). Prints its lines about the book; exit code 1 when an answer leaks."""
import json
import re
import shutil
import string
import subprocess
import sys
import tempfile
from pathlib import Path

import check

FIXTURE = check.ROOT / 'tests' / 'fixtures' / 'book'
name = lambda n: ''.join(string.ascii_lowercase[int(d)] for d in f'{n:03d}')


def pieces(dump, lang):
    """[(the texts of a widget, or none, a piece of code)]"""
    out = [([], b['code']) for b in dump['blocks'] if b['lang'] == lang]
    for w in dump['widgets']:
        d = w['d']
        if w['lang'] != lang or w['kind'] not in ('cell', 'predict'):
            continue
        texts = [x for x in (d.get('task'), d.get('prompt')) if x] + [c[1] for c in d.get('coach', [])]
        for code in ['\n'.join(d.get('code') or []), w.get('key', ''), *w.get('accept', [])]:
            if code:
                out.append((texts, code))
                texts = []
    return out


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    build, worst = check.book_gate.load_build(), 0
    check.course(build)
    with tempfile.TemporaryDirectory() as d:
        dump, errors, _ = check.read(build, check.sections(), Path(d) / 'one')
        if errors:
            sys.exit('check.py first:\n' + '\n'.join(errors))
        for lang in ('sql', 'python'):
            tmp = Path(d) / lang
            for part in ('books', 'glossary'):
                shutil.copytree(FIXTURE / part / lang, tmp / part / lang)
            found, book = pieces(dump, lang), json.loads((tmp / 'books' / lang / 'book.json').read_text(encoding='utf-8'))
            first = book['chapters'][0]['sections'][0]['for']
            book['chapters'][0]['sections'] = [{'id': 'beg.x-' + name(k), 'title': 'Piece ' + name(k), 'words': 60, 'for': [] if k else first} for k in range(len(found))]
            (tmp / 'books' / lang / 'book.json').write_text(json.dumps(book), encoding='utf-8')
            if lang == 'sql':
                shutil.copy(check.HERE / 'world.sql', tmp / 'books' / lang / 'world.sql')
            (tmp / 'books' / lang / '01-beg.md').write_text('\n'.join(
                f'## Piece {name(k)} {{#beg.x-{name(k)}}}\n\n' + '\n\n'.join(texts) + f'\n\n```{lang} body id=p-{name(k)}\n{code}\n```\n'
                for k, (texts, code) in enumerate(found)), encoding='utf-8', newline='\n')
            for g in (tmp / 'glossary' / lang).glob('*.md'):
                g.unlink()
            (tmp / 'glossary' / lang / 'terms.json').write_text('{}', encoding='utf-8')
            r = subprocess.run(['node', 'tests/answer_leak.mjs', '--track', lang, '--book', str(tmp)], cwd=check.ROOT, stdin=subprocess.DEVNULL, capture_output=True, encoding='utf-8')
            said = [x for x in r.stdout.split('\n') if 'book' in x.lower() or re.match(r'\s+(B3\d|L-)', x)]
            print(f'{lang}: {len(found)} pieces\n' + ('\n'.join(said[:60]) or r.stdout[-800:] + r.stderr[-800:]))
            worst |= r.returncode
    return worst


if __name__ == '__main__':
    sys.exit(main())
