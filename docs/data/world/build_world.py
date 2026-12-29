"""The world of a cell: world.sql with each line `-- load <file> as <table>` (and maybe ` delimiter=;`) replaced by a table.
The sources stand with the book, in src/content/books/data/. build.py reads them there in the same way (ENGINEERING.md 4.4), so nothing made
from them is kept in the repository. In files/ a byte-order mark and a CR stand as \\ufeff and \\r (git would lose them). `python build_world.py` prints the finished SQL."""
import csv, io, re, sys
from pathlib import Path

BOOK = Path(__file__).resolve().parents[3] / 'src' / 'content' / 'books' / 'data'
LOAD = re.compile(r'^-- load (\S+\.csv) as (raw_\w+)(?: delimiter=(\S))?$', re.M)


def course_file(name):
    """The text of a file as a cell finds it."""
    text = (BOOK / 'files' / name).read_text(encoding='utf-8')
    return re.sub(r'\\ufeff|\\r|\\t|\\u00a0', lambda m: {'\\ufeff': '\ufeff', '\\r': '\r', '\\t': '\t', '\\u00a0': '\u00a0'}[m[0]], text)


def table(m):
    """`line` (a number: the physical line where the record ends), then the columns of the file, all TEXT."""
    reader = csv.reader(io.StringIO(course_file(m[1]).lstrip('\ufeff'), newline=''), delimiter=m[3] or ',')
    head = next(reader)
    rows = [(reader.line_num, *r) for r in reader]
    if any(len(r) != len(head) + 1 for r in rows):
        raise SystemExit(f'{m[1]}: a record has another number of fields than the header')
    put = lambda v: str(v) if isinstance(v, int) else "'" + v.replace("'", "''") + "'"
    return (f"CREATE TABLE {m[2]} (line INTEGER, {', '.join(c + ' TEXT' for c in head)});\nINSERT INTO {m[2]} VALUES\n"
            + ',\n'.join('  (' + ','.join(map(put, r)) + ')' for r in rows) + ';')


def world():
    source = (BOOK / 'world.sql').read_text(encoding='utf-8')
    text = LOAD.sub(table, source)
    if '-- load' in text:
        raise SystemExit('world.sql: a load line that is not `-- load <file> as raw_<name>`')
    return text


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    print(world())
