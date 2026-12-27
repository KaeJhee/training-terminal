"""The SQLite of the page (vendor/sql.js, run by tests/lib/page_sqlite.mjs) with the few calls of Python's sqlite3
that the tests use. Python brings another SQLite on every computer (3.45 on GitHub, 3.50 here), and their
messages and rows are not always those a learner gets.

    import page_sqlite as sqlite3

A number is a float only when it has a fraction, as in the page: 3.0 comes back as 3."""
import atexit
import itertools
import json
import subprocess
import threading
import time
from pathlib import Path
from sqlite3 import complete_statement      # noqa: F401  (it only looks at quotes, comments and semicolons)

SECONDS = 8         # one statement; the page stops a query after 4
HOST = Path(__file__).resolve().parent / 'lib' / 'page_sqlite.mjs'


class Error(Exception):
    pass


Warning = OperationalError = Error
_mine, _all, _ids = threading.local(), [], itertools.count(1)


class _Host:
    """One Node process for each thread of the test."""

    def __init__(self):
        self.p = subprocess.Popen(['node', str(HOST)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, encoding='utf-8')
        self.until, self.slow = None, False
        _all.append(self.p)
        threading.Thread(target=self.watch, daemon=True).start()

    def watch(self):
        while self.p.poll() is None:
            time.sleep(0.25)
            until = self.until
            if until and time.monotonic() > until:
                self.slow = True
                self.p.kill()

    def tell(self, **q):
        """A request without an answer."""
        self.p.stdin.write(json.dumps(q) + '\n')

    def ask(self, **q):
        self.until = time.monotonic() + SECONDS
        try:
            self.tell(**q)
            self.p.stdin.flush()
            line = self.p.stdout.readline()
        except OSError:
            line = ''
        finally:
            self.until = None
        if not line:
            _mine.host = None
            self.p.wait()
            if self.slow:
                raise Error('interrupted')
            raise SystemExit('page_sqlite: node tests/lib/page_sqlite.mjs stopped')
        got = json.loads(line)
        if 'error' in got:
            raise Error(got['error'])
        return got


@atexit.register
def _stop():
    for p in _all:
        p.kill()


def _host():
    if getattr(_mine, 'host', None) is None:
        _mine.host = _Host()
    return _mine.host


def _value(v):
    return bytes.fromhex(v['blob']) if isinstance(v, dict) else v


class Cursor:
    def __init__(self, got):
        self.description = [(c,) for c in got['cols']] or None
        self.rows = [tuple(map(_value, r)) for r in got['rows']]

    def fetchall(self):
        return self.rows

    def fetchone(self):
        return self.rows[0] if self.rows else None

    def __iter__(self):
        return iter(self.rows)


class Connection:
    def __init__(self):
        self.id, self.host = next(_ids), _host()

    def execute(self, sql):
        return Cursor(self.host.ask(db=self.id, sql=sql))

    def executemany(self, sql, rows):
        self.host.ask(db=self.id, sql=sql, many=[list(r) for r in rows])

    def executescript(self, sql):
        self.host.ask(db=self.id, sql=sql, all=True)

    def commit(self):
        pass

    def close(self):
        if self.host is getattr(_mine, 'host', None):       # else its process ended with an endless query
            self.host.tell(db=self.id, close=True)


def connect(where=':memory:', isolation_level=None):
    return Connection()


def __getattr__(name):
    if name == 'sqlite_version':        # asked only when wanted: it starts Node
        return _host().ask(version=True)['version']
    raise AttributeError(name)
