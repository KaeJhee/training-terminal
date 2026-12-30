"""Writes world.sql from the files of the gardens, so that a table and a file cannot differ.    python tools/rag/make_sql.py"""
import csv
import io
from pathlib import Path

BOOK = Path(__file__).resolve().parents[2] / 'src' / 'content' / 'books' / 'rag'


def world(files):
    """`files`: {name: text} of the course, as tests/rag_world.py has them."""
    rows = {n: list(csv.DictReader(io.StringIO(files[f'{n}.csv'], newline=''))) for n in ('docs', 'pieces', 'questions', 'answers')}
    kind = {q['id']: q['kind'] for q in rows['questions']}
    put = lambda v: 'NULL' if v is None else str(v) if isinstance(v, int) else "'" + v.replace("'", "''") + "'"
    table = lambda name, cols, data: f"CREATE TABLE {name} ({cols});\nINSERT INTO {name} VALUES\n" + ',\n'.join('(' + ','.join(map(put, r)) + ')' for r in data) + ';\n'
    late = [a for a in rows['answers'] if a['version'] != '1']
    return ('-- The tables of the SQL cells. Written by tools/rag/make_sql.py from the files of the course.\n'
            + table('docs', 'id TEXT PRIMARY KEY, title TEXT, start TEXT, until TEXT, readers TEXT',
                    [(d['id'], d['title'], d['start'], d['until'] or None, d['readers']) for d in rows['docs']])
            + table('pieces', 'id TEXT PRIMARY KEY, doc TEXT, head TEXT', [(p['id'], p['doc'], p['head']) for p in rows['pieces']])
            + table('found', 'version INTEGER, question TEXT, place INTEGER, piece TEXT',
                    [(int(a['version']), a['id'], n, i) for a in late for n, i in enumerate(a['found'].split(), 1)])
            + table('marks', 'version INTEGER, question TEXT, kind TEXT, is_right INTEGER, backed INTEGER, fits INTEGER, cause TEXT',
                    [(int(a['version']), a['id'], kind[a['id']], *(int(a[c] == 'yes') for c in ('right', 'backed', 'fits')), a['cause'] or None) for a in late]))


if __name__ == '__main__':
    (BOOK / 'world.sql').write_text(world({f.name: f.read_text(encoding='utf-8') for f in (BOOK / 'files').iterdir()}), encoding='utf-8', newline='\n')
