"""Good and bad examples for the six books beside C++ (docs/v5/BOOK-CPP.md B50 and 9) and for the course, read by tests/book_gate.py.

Each language gives a few pieces of code, and `every_kind` makes one good and at least one bad example of each kind
of block and widget from them. What only one language has stands behind that. (what it shows, good, text of one section)
"""
import re


def pad(code):
    return code.replace('\n', '\n  ')


def every_kind(track, *, seven, item, use, stops, error, before, danger, broken, fragment, spot, wrong, fill, value, glossary_item,
               scene, no_code):
    """seven: prints 7. item: a definition; use: prints 8 with it. stops: fails with `error`, after printing `before`.
    danger: right, but not for running. broken: does not parse. fragment: a part of a whole. spot: three lines, the second is
    wrong. wrong: (lines, answer, repaired line, a line that changes nothing, what each of the two prints). fill: (code, two words, a wrong word).
    value: `name = expr   // 3`. glossary_item: an item with a use of it or None. scene: (code, box line, wrong box line).
    no_code: a text that is no code at all."""
    def code(kind, text, out=None, more='', key='aa'):
        return f'```{"js" if track == "javascript" else track} {kind} id={key}{more}\n{text}\n```' + (f'\n```output\n{out}\n```' if out is not None else '')

    def widget(kind, text, key='aa'):
        return f'```widget {kind} id={key}\n{text}\n```'

    ask = 'prompt: What?\ncode:\n  '
    parts = lambda text: 'piece: {} | the name | One.\npiece: {} | the rest | Two.'.format(*re.match(r'(\w+)\s*(.*)', text).groups())
    choice = 'choose: Which?\n  (x) one | Yes.\n  ( ) two | That is not it.'
    spot_at = lambda text, at, more='': widget('spot', f'prompt: Which?\ncode:\n  {pad(text)}\nanswer: {at}\n{more}why: So it is.')
    entry = lambda text, more='': f'id: aa\nterm: aa\nsection: beg.a\ndef: One.\n{more}example:\n  {pad(text)}'
    walk = lambda box: code('body', scene[0]) + '\n' + widget('scene', f'title: A\nstep: One.\n  {scene[1]}\nstep: Two.\n  {box}', 'bb').replace(
        'id=bb', 'id=bb follows=aa')
    filled = lambda words: f'```checkpoint\nfill: Fill it.\n  code:\n    {fill[0]}\n  blank: {" or ".join(words)} | the word\n  why: So.\n{choice}\n```'
    rows = [
        ('body with its output', True, code('body', seven, '7')),
        ('body with another output', False, code('body', seven, '8')),
        ('body that stops', False, code('body', stops, before or '7')),
        ('body on an item', True, code('item', item) + '\n' + code('body', use, '8', ' uses=aa', 'bb')),
        ('body without its item', False, code('body', use, '8')),
        ('item that is no code', False, code('item', no_code)),
        ('error', True, code('body', stops, before, f' error="{error}"')),
        ('error with another phrase', False, code('body', stops, before, ' error="the oven is cold"')),
        ('error that is none', False, code('body', seven, None, f' error="{error}"')),
        ('danger', True, code('danger', danger)),
        ('danger that is no code', False, code('danger', broken)),
        ('predict', True, widget('predict', f'{ask}{pad(seven)}\nanswer: 7\nwhy: So.')),
        ('predict with a wrong answer', False, widget('predict', f'{ask}{pad(seven)}\nanswer: 8\nwhy: So.')),
        ('predict that accepts another number', False, widget('predict', f'{ask}{pad(seven)}\nanswer: 7\naccept: 7.5\nwhy: So.')),
        ('predict with options', True, widget('predict', f'{ask}{pad(seven)}\noption: 7 (x)\n  why: Yes.\noption: 5\n  why: That is not it.')),
        ('predict an error', True, widget('predict', f'{ask}{pad(stops)}\noption: It is an error (x)\n  why: Yes.\noption: 5\n  why: That is not it.')),
        ('predict an error that is none', False, widget('predict', f'{ask}{pad(seven)}\noption: It is an error (x)\n  why: Yes.\noption: 5\n  why: That is not it.')),
        ('anatomy', True, widget('anatomy', f'code:\n  {pad(seven)}\n{parts(seven)}')),
        ('anatomy that is no code', False, widget('anatomy', f'code:\n  {pad(broken)}\n{parts(broken)}')),
        ('anatomy of a fragment', True, widget('anatomy', f'code: {fragment}\n{parts(fragment)}\nbecause: fragment')),
        ('anatomy of a fragment that is none', False, widget('anatomy', f'code:\n  {pad(seven)}\n{parts(seven)}\nbecause: fragment')),
        ('spot', True, spot_at(spot, 2)),
        ('spot on another line', False, spot_at(spot, 1)),
        ('spot in code that is right', False, spot_at(f'{seven}\n{seven}', 2)),
        ('spot a wrong result', True, spot_at(wrong[0], wrong[1], f'fixed: {wrong[2]}\nbecause: wrong result\noutput: {wrong[4]}\n')),
        ('spot a wrong result that stays', False, spot_at(wrong[0], wrong[1], f'fixed: {wrong[3]}\nbecause: wrong result\noutput: {wrong[5]}\n')),
        ('spot a wrong result with another promise', False, spot_at(wrong[0], wrong[1], f'fixed: {wrong[2]}\nbecause: wrong result\noutput: 99\n')),
        ('fill', True, filled(fill[1][:1])),
        ('fill with a wrong word', False, filled([fill[1][0], fill[2]])),
        ('glossary value', True, entry(value)),
        ('glossary value that is wrong', False, entry(value.replace('3', '4') if value.endswith('3') else value)),
        ('glossary item', True, entry(glossary_item, 'kind: item\n')),
        ('glossary entry that is no code', False, entry(broken)),
    ]
    if len(fill[1]) > 1:
        rows.append(('fill with two words that do the same', True, filled(fill[1])))
    if scene:
        rows += [('scene', True, walk(scene[2])), ('scene with an old value', False, walk(scene[1].replace(' new', ' write')))]
    return rows


def run_cells(start, key, out, bad_key, stops):
    cell = lambda code, key, expect: f'```widget cell id=aa\ntask: Do it.\ncode:\n  {pad(code)}\nkey:\n  {pad(key)}\nexpect:\n  {pad(expect)}\n```'
    bare = lambda code: f'```widget cell id=aa\ncode:\n  {pad(code)}\n```'
    more = lambda lines: cell(start, key, out)[:-3] + lines + '\n```'
    one = lambda code: ' '.join(code.split('\n'))
    return [
        ('run cell with a task', True, cell(start, key, out)),
        ('run cell whose key does something else', False, cell(start, bad_key, out)),
        ('run cell whose key stops', False, cell(start, stops, out)),
        ('run cell that does the task before the reader does', False, cell(key, key, out)),
        ('run cell without a task', True, bare(key)),
        ('run cell with programs that do it and that do not', True, more(f'accept: {one(key)}\nreject: {one(bad_key)}\ncoach: ^4 => No.\nmiss: No.')),
        ('run cell with an accept that does something else', False, more(f'accept: {one(bad_key)}')),
        ('run cell with a reject that does the task', False, more(f'reject: {one(key)}')),
        ('run cell that stops at once', False, bare(stops)),
    ]


def task_cells(show, more, bad, ctx=''):
    """show: prints 4. more: prints 44. bad: does not compile."""
    cell = lambda key, accept='', out='': (f'```widget cell id=aa\ntask: Do it.\n{ctx}key: {key}\n' + (f'accept: {accept}\n' if accept else '')
                                          + 'coach: ^4 => No.\nmiss: No.\n' + (f'output: {out}\n' if out else '') + '```')
    return [
        ('cell with its output', True, cell(show, '', '4')),
        ('cell with another output', False, cell(show, '', '5')),
        ('cell with an accept that prints more', False, cell(show, more, '4')),
        ('cell without an output', True, cell(show)),
        ('cell with a key that does not compile', False, cell(bad)),
    ]


def vary_cells(times):
    cell = lambda out: f'```widget cell id=aa\ncode: {times}\noutput: {{{{{out}}}}}\n```'
    return [('vary', True, cell('n*3')), ('vary with another sum', False, cell('n+4'))]


SCENE_PY = '```python body id=aa\na = {}\n```\n```widget scene id=bb follows=aa\ntitle: A\nstep: One.\n  box b int 1\nstep: Two.\n  box a {} new\n```'
SPOT_PY = '```widget spot id=aa\nprompt: Which?\ncode:\n  {}\nanswer: {}\nfixed: {}\nbecause: {}\nwhy: So.\n```'
FILL_PY = '```checkpoint\nfill: Fill it, so that the screen shows 5.\n  code: print([[1]](4, 5))\n  blank: {} | the word\n  {}why: So.\nchoose: Which?\n  (x) one | Yes.\n  ( ) two | That is not it.\n```'

PYTHON = every_kind(
    'python', seven='print(7)', item='def twice(n):\n    return n + n', use='print(twice(4))',
    stops='print("one")\nprint(tray)', error="NameError: name 'tray' is not defined", before='one', danger='while True:\n    pass',
    broken='print(7', fragment='for i in range(3):', spot='a = 1\n2b = 2\nc = 3', wrong=('a = 7\nprint(a // 2)', 2, 'print(a / 2)', 'print(7 // 2)', '3.5', '3'),
    fill=('[[1]](4 + 5)', ['print'], 'max'), value='a = 7 // 2   # 3', glossary_item='def twice(n):\n    return n + n\nfour = twice(2)   # 4',
    scene=('a = 7\na += 1', 'box a int 7 new', 'box a int 8 write'), no_code='def twice(n:') + run_cells(
    'print("Open")', 'print("Closed")', 'Closed', 'print("closed")', 'print(tray)') + [
    ('two words in a fill that print different things', False, '```checkpoint\nfill: Fill it.\n  code: print([[1]](4, 5))\n  blank: max or min | the word\n'
     '  why: So.\nchoose: Which?\n  (x) one | Yes.\n  ( ) two | That is not it.\n```'),
    ('predict two lines', True, '```widget predict id=aa\nprompt: What?\ncode:\n  print(7)\n  print(7)\noption: 7 7\n  why: That is one line.\noption: 7 ⏎ 7 (x)\n  why: Yes.\n```'),
    ('predict two lines where one line is marked', False, '```widget predict id=aa\nprompt: What?\ncode:\n  print(7)\n  print(7)\noption: 7 7 (x)\n  why: Yes.\noption: 7 ⏎ 7\n  why: That is two lines.\n```'),
    ('spot a line that should stand four spaces in', True, '```widget spot id=aa\nprompt: Which?\ncode:\n  if 2 > 1:\n  print(7)\nanswer: 2\nwhy: So it is.\n```'),
    ('spot a line that four spaces do not mend', False, '```widget spot id=aa\nprompt: Which?\ncode:\n  if 2 > 1:\n  print(tray)\nanswer: 2\nwhy: So it is.\n```'),
    ('body that prints and does not show it', False, '```python body id=aa\nprint(7)\n```'),
    ('sqlite3 with a word that the page has', True, '```python body id=aa\nimport sqlite3\ndb = sqlite3.connect(":memory:")\nfor row in db.execute("SELECT group_concat(7)"):\n    print(row[0])\n```\n```output\n7\n```'),
    ('sqlite3 with a word that is newer than the page', False, '```python body id=aa\nimport sqlite3\ndb = sqlite3.connect(":memory:")\nfor row in db.execute("SELECT string_agg(7, 1)"):\n    print(row[0])\n```\n```output\n7\n```'),
    ('error in the middle that prints first and does not show it', False, '```python body id=aa error="NameError"\nprint(7)\nprint(tray)\n```'),
    ('error that no line comes before', True, '```python body id=aa error="SyntaxError"\nprint(7)\nprint(8\n```'),
    ('output of code that never starts', False, '```python body id=aa error="SyntaxError"\nprint(7)\nprint(8\n```\n```output\n7\n```'),
    ('glossary line that prints', True, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nexample: print("Rye")   # Rye'),
    ('glossary line that prints something else', False, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nexample: print("Rye")   # Oat'),
    ('glossary example that must stop', True, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nerror: is not defined\nexample: print(rye)'),
    ('glossary example that must stop, with another message', False, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nerror: is not defined\nexample: print(1 / 0)'),
    ('glossary example that must stop and does not', False, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nerror: is not defined\nexample: rye = 4'),
    ('glossary line that prints, with the result below', True, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nexample:\n  print(4, "loaves")\n  # 4 loaves'),
    ('glossary line that prints, with a wrong result below', False, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nexample:\n  print(4, "loaves")\n  # 5 loaves'),
    ('code that waits for the keyboard', False, '```python body id=aa\nname = input()\n```'),
    ('error in a text that is run as code', True, '```python body id=aa error="SyntaxError"\nprint(7)\neval("1 +")\n```\n```output\n7\n```'),
    ('set of texts, whose order changes', False, '```python body id=aa\nprint({"rye", "oat", "malt", "bran"})\n```\n```output\n{\'rye\', \'oat\', \'malt\', \'bran\'}\n```'),
    ('body that writes to stderr only', False, '```python body id=aa\nimport sys\nprint("Rye", file=sys.stderr)\n```'),
    ('box that says number where a text is', False, SCENE_PY.format('"7"', 'int 7')),
    ('box with a text', True, SCENE_PY.format('"7"', 'str """7"""').replace('"""7"""', "\"'7'\"")),
    ('box with a text that has no quote marks', False, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nexample: a = "3"   # 3'),
    ('glossary text that is a number', False, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nexample: a = 3   # "3"'),
    ('predict that takes two numbers for one', False, '```widget predict id=aa\nprompt: What?\ncode: print(1, 2)\nanswer: 1 2\naccept: 12\nwhy: So.\n```'),
    ('predict that takes true for True', False, '```widget predict id=aa\nprompt: What?\ncode: print(1 < 2)\nanswer: True\naccept: true\nwhy: So.\n```'),
    ('predict that takes a list without its spaces', True, '```widget predict id=aa\nprompt: What?\ncode: print([1, 2])\nanswer: [1, 2]\naccept: [1,2]\nwhy: So.\n```'),
    ('predict of another error', False, '```widget predict id=aa\nprompt: What?\ncode: print(tray)\noption: A TypeError (x)\n  why: Yes.\noption: 5\n  why: That is not it.\n```'),
    ('predict an error in code that never ends', False, '```widget predict id=aa\nprompt: What?\ncode:\n  while True:\n    pass\noption: It is an error (x)\n  why: Yes.\noption: 5\n  why: That is not it.\n```'),
    ('run cell whose first code never ends', False, '```widget cell id=aa\ntask: Do it.\ncode:\n  while True:\n    pass\nkey: print(7)\nexpect: 7\n```'),
    ('run cell with threads', False, '```widget cell id=aa\ncode:\n  import threading\n  print(7)\n```'),
    ('run cell with asyncio.run', False, '```widget cell id=aa\ncode:\n  import asyncio\n  async def tea():\n    print(7)\n  asyncio.run(tea())\n```'),
    ('spot a loop that never ends', True, SPOT_PY.format('n = 3\n  while n > 0:\n    print(n)\n    n + 1', 4, '  n = n - 1', 'endless')),
    ('spot a loop that ends', False, SPOT_PY.format('n = 3\n  while n > 0:\n    print(n)\n    n = n - 1', 4, '  n = n - 2', 'endless')),
    ('spot a mistake that stops the code further down', True, SPOT_PY.format('a = "3"\n  b = 4\n  print(a + b)', 1, 'a = 3', 'stops elsewhere')),
    ('spot a mistake that stops the code at its own line', False, SPOT_PY.format('a = 3\n  b = 4\n  print(a + bb)', 3, 'print(a + b)', 'stops elsewhere')),
    ('fill that shows what its question says', True, FILL_PY.format('max', 'output: 5\n  ')),
    ('fill that shows something else', False, FILL_PY.format('min', 'output: 5\n  ')),
    ('fill whose promise nothing checks', False, FILL_PY.format('max', '')),
]

JAVASCRIPT = every_kind(
    'javascript', seven='console.log(7);', item='function twice(n) {\n  return n + n;\n}', use='console.log(twice(4));',
    stops='console.log("one");\nconsole.log(tray);', error='tray is not defined', before='one', danger='while (true) {}',
    broken='console.log(7', fragment='for (let i = 0; i < 3; i++) {', spot='let a = 1;\nlet 2b = 2;\nlet c = 3;',
    wrong=('let a = "3";\nconsole.log(a + 4);', 1, 'let a = 3;', "let a = '3';", '7', '34'), fill=('console.[[1]](4 + 5);', ['log'], 'lag'),
    value='let a = 6 / 2;   // 3', glossary_item='function twice(n) { return n + n; }\nconst four = twice(2);   // 4',
    scene=('let a = 7;\na += 1;', 'box a number 7 new', 'box a number 8 write'), no_code='function twice(n {') + run_cells(
    'console.log("Open");', 'console.log("Closed");', 'Closed', 'console.log("closed");', 'console.log(tray);') + [
    ('run cell that ends before its timer', False, '```widget cell id=aa\ncode: setTimeout(() => console.log(7), 5);\n```'),
    ('run cell that waits for its timer', True, '```widget cell id=aa\ncode:\n  await new Promise((done) => setTimeout(done, 5));\n  console.log(7);\n```'),
    ('body that waits at the top', True, '```js body id=aa\nconst seven = await Promise.resolve(7);\nconsole.log(seven);\n```\n```output\n7\n```'),
    ('body that prints and does not show it', False, '```js body id=aa\nconsole.log(7);\n```'),
    ('body that waits inside a call', True, '```js body id=aa\nconst seven = Promise.resolve(7);\nconsole.log(await seven);\n```\n```output\n7\n```'),
    ('error in a text that is read as JSON', True, '```js body id=aa error="SyntaxError"\nconsole.log(7);\nJSON.parse("{");\n```\n```output\n7\n```'),
    ('body that uses what only Node has', False, '```js body id=aa\nconst fs = require("fs");\n```'),
    ('run cell that uses what only Node has', False, '```widget cell id=aa\ncode: console.log(process.version.length > 1);\n```'),
    ('function of that name', True, '```js body id=aa\nfunction require(n) { return n; }\nconsole.log(require(7));\n```\n```output\n7\n```'),
    ('body whose array is shown as the page prints it', True, '```js body id=aa\nconsole.log([7, "rye"], { jars: 2 });\n```\n```output\n[7,"rye"] {"jars":2}\n```'),
    ('body whose array holds something else', False, '```js body id=aa\nconsole.log([7, 8]);\n```\n```output\n[7,9]\n```'),
    ('question whose answer is an array', True, '```widget predict id=aa\nprompt: What does this print?\ncode: console.log([7, 8]);\noption: [7,8] (x)\n  why: Yes, in that order.\noption: [8,7]\n  why: No, the 7 is first.\n```'),
    ('question whose wrong option is what it prints', False, '```widget predict id=aa\nprompt: What does this print?\ncode: console.log([7, 8]);\noption: [8,7] (x)\n  why: Yes, in that order.\noption: [7,8]\n  why: No, the 8 is first.\n```'),
    ('glossary line that prints an array', True, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nexample: console.log([7, 8]);   // [7, 8]'),
    ('body whose lines run together', False, '```js body id=aa\nconsole.log([7], 8);\n```\n```output\n[78]\n```'),
    ('body that writes with console.error', True, '```js body id=aa\nconsole.error(7);\n```\n```output\n7\n```'),
    ('body that hides what console.error writes', False, '```js body id=aa\nconsole.error(7);\n```'),
    ('run cell with console.error', True, '```widget cell id=aa\ncode: console.error(7);\n```'),
    ('time of day in another country', False, '```js body id=aa\nconsole.log(new Date(0).getHours());\n```\n```output\n16\n```'),
    ('run cell that prints NaN, undefined and a Map', True, '```widget cell id=aa\ntask: Do it.\ncode: console.log(1);\nkey:\n  console.log([NaN, undefined], new Map([["rye", 4]]));\n'
     'expect: [NaN,undefined] Map(1) {"rye" => 4}\n```'),
    ('box that says number where a text is', False, '```js body id=aa\nlet a = "7";\n```\n```widget scene id=bb follows=aa\ntitle: A\nstep: One.\n  box b number 1\nstep: Two.\n  box a number 7 new\n```'),
    ('box with a list', True, '```js body id=aa\nlet a = [1, 2];\n```\n```widget scene id=bb follows=aa\ntitle: A\nstep: One.\n  box b number 1\nstep: Two.\n  box a array "[1, 2]" new\n```'),
    ('glossary line that prints something else', False, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nexample: console.log("Rye");   // Oat'),
]

WORLD = 'world:\nCREATE TABLE jam (jars INTEGER);\nINSERT INTO jam VALUES (8);\n\n'

SQL = [r for r in every_kind(
    'sql', seven='SELECT 7;', item='CREATE TABLE jam (jars INTEGER);\nINSERT INTO jam VALUES (8);', use='SELECT jars FROM jam;',
    stops='SELECT 1;\nSELECT * FROM planes;', error='no such table: planes', before='1', danger='DELETE FROM vehicles;', broken='SELEC 7;',
    fragment='WHERE year > 2000', spot='SELECT make\nWHERE year > 2000\nFROM vehicles;', wrong=('SELECT\n  7 / 2;', 2, '7 / 2.0;', '14 / 4;', '3.5', '3'),
    fill=('SELECT [[1]](id) FROM mechanics WHERE id < 5;', ['count', 'max'], 'total'), value='SELECT 3;', glossary_item='CREATE TABLE jam (jars INTEGER);', scene=None,
    no_code='CREATE TABEL jam (jars INTEGER);')
    if r[0] not in ('spot', 'spot on another line', 'glossary value that is wrong')] + run_cells(
    "SELECT name FROM mechanics WHERE id = 1;", "SELECT name FROM mechanics WHERE id = 2;", 'Emily Ross', 'SELECT name FROM mechanics WHERE id = 3;',
    'SELECT * FROM planes;') + [
    # SQLite reads WHERE without FROM as a whole question, and stops at the FROM that comes too late.
    ('spot', True, '```widget spot id=aa\nprompt: Which?\ncode:\n  SELECT make\n  WHERE year > 2000\n  FROM vehicles;\nanswer: 3\nwhy: Too late.\n```'),
    ('spot on another line', False, '```widget spot id=aa\nprompt: Which?\ncode:\n  SELECT make\n  WHERE year > 2000\n  FROM vehicles;\nanswer: 2\nwhy: No.\n```'),
    ('spot a name that is not there', True, '```widget spot id=aa\nprompt: Which?\ncode:\n  SELECT make,\n    colour\n  FROM vehicles;\nanswer: 2\nfixed: year\nwhy: No such column.\n```'),
    ('run cell with a drawn table in `expect`', False, '```widget cell id=aa\ntask: Do it.\ncode: SELECT 1;\nkey: SELECT id, name FROM mechanics WHERE id < 3;\nexpect:\n  id | name\n  ---+-----------\n'
     '  1  | Dave Kim\n  2  | Emily Ross\n```'),
    ('run cell whose rows come in any order', True, '```widget cell id=aa\ntask: Do it.\ncode: SELECT 1;\nkey: SELECT id FROM mechanics WHERE id < 3;\naccept: SELECT id FROM mechanics WHERE id < 3 ORDER BY id DESC;\n'
     'expect:\n  1\n  2\n```'),
    ('run cell that asks for an order', False, '```widget cell id=aa\ntask: Do it.\ncode: SELECT 1;\nkey: SELECT id FROM mechanics WHERE id < 3 ORDER BY id;\naccept: SELECT id FROM mechanics WHERE id < 3 ORDER BY id DESC;\n'
     'expect:\n  1\n  2\n```'),
    ('a change that is taken back', True, '```sql body id=aa\nBEGIN;\nDELETE FROM vehicles;\nROLLBACK;\nSELECT count(*) > 0 FROM vehicles;\n```\n```output\n1\n```'),
    ('ROLLBACK without BEGIN', False, '```sql body id=aa\nDELETE FROM vehicles;\nROLLBACK;\n```'),
    ('danger that makes a table and drops it', True, '```sql danger id=aa\nCREATE TABLE jam (jars INTEGER);\nDROP TABLE jam;\n```'),
    ('row of one empty text that the output leaves out', False, "```sql body id=aa\nSELECT 1 UNION ALL SELECT '' ORDER BY 1;\n```\n```output\n1\n```"),
    ('value with a bar in it', False, "```sql body id=aa\nSELECT 'a | b';\n```\n```output\na | b\n```"),
    ('predict how many rows', True, '```widget predict id=aa\nprompt: What?\ncode: SELECT name FROM mechanics WHERE id < 3;\nasks: rows\nanswer: 2\naccept: 2 rows\nwhy: So.\n```'),
    ('predict another number of rows', False, '```widget predict id=aa\nprompt: What?\ncode: SELECT name FROM mechanics WHERE id < 3;\nasks: rows\nanswer: 3\nwhy: So.\n```'),
    ('predict the columns', True, '```widget predict id=aa\nprompt: What?\ncode: SELECT id, name AS who FROM mechanics;\nasks: columns\noption: id, who (x)\n  why: Yes.\noption: id, name\n  why: That is not it.\n```'),
    ('predict other columns', False, '```widget predict id=aa\nprompt: What?\ncode: SELECT id, name AS who FROM mechanics;\nasks: columns\noption: id, who\n  why: That is not it.\noption: id, name (x)\n  why: That is not it.\n```'),
    ('table of the book', True, WORLD + '```sql body id=aa\nSELECT jars FROM jam;\n```\n```output\n8\n```'),
    ('scene with a table of the book', False, WORLD + '```widget scene id=bb\ntitle: A\nstep: One.\n  table jam jars\n    9\nstep: Two.\n  table jam jars\n    9\n```'),
    ('table of a book that has none', False, '```sql body id=aa\nSELECT jars FROM jam;\n```\n```output\n8\n```'),
    ('spot a question that never ends', True, '```widget spot id=aa\nprompt: Which?\ncode:\n  WITH RECURSIVE n(i) AS (\n    SELECT 1 UNION ALL\n    SELECT i + 1 FROM n)\n  SELECT max(i) FROM n;\nanswer: 3\n'
     'fixed: SELECT i + 1 FROM n WHERE i < 9)\nbecause: endless\nwhy: So.\n```'),
    ('drawn table', True, '```sql body id=aa\nSELECT id, name FROM mechanics WHERE id < 3;\n```\n```output\nid | name\n---+-----------\n1  | Dave Kim\n2  | Emily Ross\n```'),
    ('drawn table with another head', False, '```sql body id=aa\nSELECT id, name FROM mechanics WHERE id < 3;\n```\n```output\nid | who\n---+-----------\n1  | Dave Kim\n2  | Emily Ross\n```'),
    ('drawn table with a row too few', False, '```sql body id=aa\nSELECT id, name FROM mechanics WHERE id < 3;\n```\n```output\nid | name\n---+-----------\n1  | Dave Kim\n```'),
    ('NULL and a number with a point', True, '```sql body id=aa\nSELECT NULL, 7 / 2.0, 6 / 2.0;\n```\n```output\nNULL | 3.5 | 3\n```'),
    ('scene table', True, '```sql body id=aa\nSELECT make FROM vehicles WHERE id < 3;\n```\n```output\nNissan\nNissan\n```\n```widget scene id=bb follows=aa\ntitle: A\n'
     'step: One.\n  table vehicles id make\n    1 Nissan\n    2 Nissan\n    3 Toyota\nstep: Two.\n  table result make\n    Nissan new\n    Nissan new\n```'),
    ('scene table with a row that the site has not', False, '```widget scene id=bb\ntitle: A\nstep: One.\n  table vehicles id make\n    1 Zeppelin\nstep: Two.\n'
     '  table vehicles id make\n    1 Zeppelin\n```'),
    ('scene table whose result is not the output', False, '```sql body id=aa\nSELECT make FROM vehicles WHERE id < 3;\n```\n```output\nNissan\nNissan\n```\n'
     '```widget scene id=bb follows=aa\ntitle: A\nstep: One.\n  table vehicles id make\n    1 Nissan\nstep: Two.\n  table result make\n    Nissan new\n```'),
]

RUST = every_kind(
    'rust', seven='println!("{}", 7);', item='fn twice(n: i32) -> i32 {\n    n + n\n}', use='println!("{}", twice(4));',
    stops='println!("one");\nlet v: Vec<i32> = Vec::new();\nprintln!("{}", v[v.len()]);', error='index out of bounds', before='one', danger='loop {}',
    broken='println!("{}", 7;', fragment='for i in 0..3 {', spot='let a = 1;\nlet 2b = 2;\nlet c = 3;',
    wrong=('let a = 7;\nprintln!("{}", a / 2);', 2, 'println!("{}", a as f64 / 2.0);', 'println!("{}", 7 / 2);', '3.5', '3'), fill=('[[1]]("{}", 4 + 5);', ['println!', 'print!'], 'printn!'),
    value='let a = 7 / 2;   // 3', glossary_item='fn twice(n: i32) -> i32 { n + n }',
    scene=('let mut a = 7;\na += 1;', 'box a i32 7 new', 'box a i32 8 write'), no_code='fn twice(n i32) {}') + task_cells(
    'println!("{}", 4);', 'println!("{}", 44);', 'let 4;') + [
    ('cell with a box that is given', True, '```widget cell id=aa\ntask: Do it.\ngiven: let mut n = 7;\nkey: n += 4;\ncoach: ^4 => No.\nmiss: No.\n```'),
    ('cell whose key does not fit the given box', False, '```widget cell id=aa\ntask: Do it.\ngiven: let n = 7;\nkey: n += 4;\ncoach: ^4 => No.\nmiss: No.\n```'),
    ('error of the compiler', True, '```rust body id=aa error="borrow of moved value"\nlet a = String::from("x");\nlet b = a;\nprintln!("{a}{b}");\n```'),
    ('output under an error of the compiler', False, '```rust body id=aa error="borrow of moved value"\nlet a = String::from("x");\nlet b = a;\nprintln!("{a}{b}");\n```\n```output\nx\n```'),
    ('body with a warning', False, '```rust body id=aa\nlet v = vec![1, 2];\nv.len() == 2;\n```'),
    ('program', True, '```rust program id=aa\nfn main() {\n    println!("{}", 7);\n}\n```\n```output\n7\n```'),
    ('danger with its warning', True, '```rust danger id=aa warn="unused variable"\nlet a = 3;\n```'),
    ('danger without that warning', False, '```rust danger id=aa warn="unused variable"\nlet a = 3;\nprintln!("{a}");\n```'),
    ('error with its number', True, '```rust body id=aa error="E0382 borrow of moved value"\nlet a = String::from("x");\nlet b = a;\nprintln!("{a}{b}");\n```'),
    ('error with another number', False, '```rust body id=aa error="E0384 borrow of moved value"\nlet a = String::from("x");\nlet b = a;\nprintln!("{a}{b}");\n```'),
    ('a `mut` that nothing needs', False, '```rust body id=aa\nlet mut a = 7;\nprintln!("{a}");\n```\n```output\n7\n```'),
    ('body that waits', True, '```rust item id=bb\nasync fn depth() -> f64 {\n    println!("reading");\n    3.5\n}\n```\n```rust body async id=aa uses=bb\nlet later = depth();\nprintln!("nothing yet");\n'
     'println!("{}", later.await);\n```\n```output\nnothing yet\nreading\n3.5\n```'),
    ('body that waits outside an async function', False, '```rust item id=bb\nasync fn depth() -> f64 {\n    3.5\n}\n```\n```rust body id=aa uses=bb\nprintln!("{}", depth().await);\n```\n```output\n3.5\n```'),
    ('body that runs, with its warning', True, '```rust body id=aa warn="must be used"\nlet v = vec![1, 2];\nv.iter().map(|n| n + 1);\nprintln!("{}", v.len());\n```\n```output\n2\n```'),
    ('body with a warning that does not come', False, '```rust body id=aa warn="must be used"\nlet v = vec![1, 2];\nprintln!("{}", v.len());\n```\n```output\n2\n```'),
    ('scene with a box that moved', True, '```rust body id=aa\nlet a = String::from("x");\nlet b = a;\n```\n```widget scene id=bb follows=aa\ntitle: A\nstep: One.\n  box a String "x" new\nstep: Two.\n'
     '  box a String ? moved\n  box b String "x" new\n```'),
    ('spot a move', True, '```widget spot id=aa\nprompt: Which?\ncode:\n  let a = String::from("x");\n  let b = a;\n  println!("{a}{b}");\nanswer: 3\nwhy: It moved.\n```'),
]


def gpu(track, card):
    """The same for CUDA and HIP: the names differ in their first letters only."""
    vote = '(int)__ballot_sync(~0u, i % 2)' if track == 'cuda' else '(int)__ballot(i % 2)'
    launch = '__global__ void five(int* t) { t[threadIdx.x] = threadIdx.x * 5; }'
    show = f'int* t = nullptr;\n{track}Malloc(&t, 4 * sizeof(int));\nfive<<<1, 4>>>(t);\nint h[4];\n{track}Memcpy(h, t, sizeof(h), {track}MemcpyDeviceToHost);\n' \
           f"for (int v : h) std::cout << v << ' ';\n{track}Free(t);"
    if track == 'hip':      # its functions want their answer looked at, as in the lessons
        show = re.sub(r'^(hip\w+\(.*\));$', r'HIP_CHECK(\1);', show, flags=re.M).replace('sizeof(h), hip', 'sizeof(h),\n  hip')
    lines = lambda kernel: re.sub(r'^([^\n]*?\{) (.*) \}$', r'\1\n  \2\n}', kernel)
    block = lambda kernel, body, out: f'```{track} item id=aa\n{lines(kernel)}\n```\n```{track} body id=bb uses=aa\n{body}\n```\n```output\n{out}\n```'
    five = lambda text: f'__global__ void five(int* t) {{\n  int i = threadIdx.x;\n  {text}\n}}'

    small = lambda a, b: show.replace('<<<1, 4>>>', f'<<<{a}, {b}>>>')
    check = (lambda call: f'HIP_CHECK({call});') if track == 'hip' else (lambda call: call + ';')
    late = lambda wait: re.sub(rf'(?s)(HIP_CHECK\()?{track}Memcpy\(h.*?\);', lambda m: check(f'{track}MemcpyAsync(h, t, sizeof(h),\n  {track}MemcpyDeviceToHost, nullptr)') + wait, show.replace('h[4];', 'h[4] = {};'), count=1)
    managed = lambda wait: '\n'.join(['int* t = nullptr;', check(f'{track}MallocManaged(&t, 4 * sizeof(int))'), 'five<<<1, 4>>>(t);', *([wait] if wait else []),
                                      "for (int k = 0; k < 4; ++k) std::cout << t[k] << ' ';", check(f'{track}Free(t)')])
    shared = ('__global__ void turn(int* t) {\n  __shared__ int s[4];\n  int i = threadIdx.x;\n  s[i] = i;\n  __syncthreads();\n  t[i] = s[3 - i];\n}')
    return every_kind(
        track, seven='std::cout << 7;', item='int twice(int n) { return n + n; }', use='std::cout << twice(4);',
        stops='std::cout << tray;', error='undeclared' if track == 'hip' else 'is undefined', before=None, danger='while (true) { std::cout << 1; }',
        broken='std::cout << (7;', fragment='for (int i = 0; i < 3; ++i) {', spot='int a = 1;\nint 2b = 2;\nint c = 3;',
        wrong=('int a = 7;\nstd::cout << a / 2;', 2, 'std::cout << a / 2.0;', 'std::cout << 7 / 2;', '3.5', '3'), fill=('[[1]] a = 1.5;', ['double', 'float'], 'real'),
        value='int a = 7 / 2;   // 3', glossary_item='__global__ void ring() {}',
        scene=('int a = 7;\na += 1;', 'box a int 7 new', 'box a int 8 write'), no_code='__global__ void ring( {}') + task_cells(
        'std::cout << 4;', 'std::cout << 44;', 'int 4;') + vary_cells('std::cout << {{n:int 1..9=2}} * 3;') + [
        ('kernel with its output', True, block(launch, show, '0 5 10 15')),
        ('kernel with another output', False, block(launch, show, '0 5 10 20')),
        ('a whole program with the header of its runtime', True, f'```{track} program id=aa\n#include <{"hip/hip" if track == "hip" else "cuda"}_runtime.h>\n#include <iostream>\n{lines(launch)}\n'
         f'int main() {{\n{show}\n}}\n```\n```output\n0 5 10 15\n```'),
        ('kernel that must return nothing', True, f'```{track} item id=aa error="{"must have" if track == "cuda" else "must have void return type"}"\n__global__ int five() {{ return 5; }}\n```'),
        ('threads that wait for each other', True, block(shared.replace('turn', 'five'), show, '3 2 1 0')),
        ('threads that do not wait', False, block(shared.replace('turn', 'five').replace('  __syncthreads();\n', ''), show, '3 2 1 0')),
        ('output that depends on the order', False, block('__global__ void five(int* t) { t[0] = threadIdx.x; t[1] = t[2] = t[3] = 0; }', show, '3 0 0 0')),
        ('a pointer to the memory of the CPU', False, block(launch, f"int h[4];\nfive<<<1, 4>>>(h);\nfor (int v : h) std::cout << v << ' ';", '0 5 10 15')),
        ('the CPU reads the memory of the card', False, block(launch, show.replace("(int v : h) std::cout << v", "(int i = 0; i < 4; ++i) std::cout << t[i]"), '0 5 10 15')),
        ('a copy in the wrong direction', False, block(launch, show.replace('MemcpyDeviceToHost', 'MemcpyHostToDevice'), '0 5 10 15')),
        ('a thread beyond the tray', False, block(launch, show.replace('<<<1, 4>>>', '<<<1, 8>>>'), '0 5 10 15')),
        ('atomicAdd', True, block('__global__ void five(int* t) {\n  if (threadIdx.x == 0) t[0] = t[1] = t[2] = t[3] = 0;\n  __syncthreads();\n  atomicAdd(&t[0], 2);\n}', show, '8 0 0 0')),
        ('cell in a kernel', True, f'```widget cell id=aa\ntask: Do it.\nctx: fn __global__ void k(int* t)\nkey: int i = threadIdx.x;\ncoach: ^4 => No.\nmiss: No.\n```'),
        ('cell in a kernel that does not compile', False, f'```widget cell id=aa\ntask: Do it.\nctx: fn __global__ void k(int* t)\nkey: int i = threadIdx.q;\ncoach: ^4 => No.\nmiss: No.\n```'),
        ('two blocks', True, block('__global__ void five(int* t) { t[blockIdx.x * blockDim.x + threadIdx.x] = blockIdx.x; }', show.replace('<<<1, 4>>>', '<<<2, 2>>>'), '0 0 1 1')),
        (f'a {card} and its shuffle', True, block('__global__ void five(int* t) {\n  int me = threadIdx.x;\n  t[me] = '
         + ('__shfl_down_sync(~0u, me, 1);' if track == 'cuda' else '__shfl_down(me, 1);') + '\n}', show, '1 2 3 3')),
        (f'a block of 1024 threads that pass notes: each {card} is whole', True, block(five('int note = '
         + ('__shfl_down_sync(~0u, i, 1);' if track == 'cuda' else '__shfl_down(i, 1);') + '\n  if (i < 4) t[i] = note;'), small(1, 1024), '1 2 3 4')),
        ('threads that count in one place', False, block(five('if (i == 0) t[0] = t[1] = t[2] = t[3] = 0;\n  __syncthreads();\n  t[0] = t[0] + 1;'), show, '4 0 0 0')),
        ('blocks that count in one place', False, block(five('if (blockIdx.x == 0) t[1] = t[2] = t[3] = 0;\n  t[0] = blockIdx.x == 0 ? 1 : t[0] + 1;'), small(4, 1), '4 0 0 0')),
        ('a thread that reads what its neighbour writes', False, block(five('t[i] = i;\n  t[i] = i < 3 ? t[i + 1] : 9;'), show, '1 2 3 9')),
        ('threads that write different values to one place', False, block(five('t[i] = i;\n  __shared__ int last;\n  last = i;\n  __syncthreads();\n  if (last < 0) t[i] = 7;'), show, '0 1 2 3')),
        ('shared memory that nobody cleared', False, block(five('__shared__ int sum;\n  atomicAdd(&sum, i);\n  __syncthreads();\n  t[i] = sum;'), show, '6 6 6 6')),
        ('shared memory that one thread clears', True, block(five('__shared__ int sum;\n  if (i == 0) sum = 0;\n  __syncthreads();\n  atomicAdd(&sum, i);\n  __syncthreads();\n  t[i] = sum;'), show, '6 6 6 6')),
        ('shared memory of the block before', False, block(five('__shared__ int s;\n  if (blockIdx.x == 0) s = 5;\n  t[blockIdx.x] = s;'), small(4, 1), '5 5 5 5')),
        ('a copy that nobody waits for', False, block(launch, late(''), '0 5 10 15')),
        ('a copy that somebody waits for', True, block(launch, late('\n' + check(f'{track}DeviceSynchronize()')), '0 5 10 15')),
        ('managed memory without a wait', False, block(launch, managed(''), '0 5 10 15')),
        ('managed memory after a wait', True, block(launch, managed(check(f'{track}DeviceSynchronize()')), '0 5 10 15')),
        ('a barrier that one thread leaves out', False, block(five('t[i] = i;\n  if (i > 0) __syncthreads();'), show, '0 1 2 3')),
        ('a vote inside an if', False, block(five(f't[i] = 0;\n  if (i % 2) t[i] = {vote};'), show, '0 10 0 10')),
        ('a vote of all lanes', True, block(five(f't[i] = {vote};'), show, '10 10 10 10')),
        ('a block of 2000 threads', False, block(five('if (i < 4) t[i] = i;'), small(1, 2000), '0 1 2 3')),
        ('a constant that is set by its name', True, f'```{track} item id=aa\n__constant__ int step;\n__global__ void five(int* t) {{\n  t[threadIdx.x] = threadIdx.x * step;\n}}\n```\n```{track} body id=bb uses=aa\n'
         + 'int five_ = 5;\n' + check(f'{track}MemcpyToSymbol({"HIP_SYMBOL(step)" if track == "hip" else "step"},\n  &five_, sizeof(int))') + f'\n{show}\n```\n```output\n0 5 10 15\n```'),
        ('memory of the CPU that stays in place', True, block(launch, show.replace('int h[4];', 'int* h = nullptr;\n' + check(f'{"hipHostMalloc" if track == "hip" else "cudaMallocHost"}(&h, 4 * sizeof(int))'))
         .replace('sizeof(h)', '4 * sizeof(int)').replace("(int v : h) std::cout << v", '(int k = 0; k < 4; ++k) std::cout << h[k]') + '\n' + check(f'{"hipHostFree" if track == "hip" else "cudaFreeHost"}(h)'), '0 5 10 15')),
        ('the sum of a barrier, and pairs', True, block(five('int2 p = make_int2(i, 1);\n  t[i] = __syncthreads_count(p.x > 1) + p.y;'), show, '3 3 3 3')),
    ] + ([
        ('a mask cut to 32 lanes, with its warning', True, '```hip danger id=aa warn="loses integer precision"\nunsigned int m = __ballot(1);\n```'),
        ('spot a mask cut to 32 lanes', True, '```widget spot id=aa\nprompt: Which?\ncode:\n  int i = threadIdx.x;\n  unsigned int m = __ballot(i < 9);\n  int n = __popcll(m);\nanswer: 2\n'
         'fixed: unsigned long long m = __ballot(i < 9);\nbecause: warning\nwhy: Half of it is gone.\n```'),
        ('a mask cut to 32 lanes in a body', False, '```hip body id=aa\nunsigned int m = __ballot(1);\n```'),
        ('a kernel started with the macro', True, block(launch, show.replace('five<<<1, 4>>>(t);', 'hipLaunchKernelGGL(HIP_KERNEL_NAME(five),\n  dim3(1), dim3(4), 0, nullptr, t);'), '0 5 10 15')),
    ] if track == 'hip' else [
        ('a reduction of the warp', True, block(five('t[i] = __reduce_add_sync(~0u, i);'), show, '6 6 6 6')),
        ('a tile of a tensor core', True, '```cuda body id=aa\nwmma::fragment<wmma::accumulator,\n  16, 16, 16, half> sums;\nwmma::fill_fragment(sums, 0.0f);\n```'),
        ('a mask that leaves lanes out', False, block(five('t[i] = __shfl_down_sync(3u, i, 1);'), show, '1 2 3 3')),
    ])


# ------------------------------------------------------------------ the course: two languages, files and steps

def step(lang, code, key, expect, checks, more):
    """A section with an example, and one with a step (docs/data/ENGINEERING.md 11)."""
    lines = lambda name, text: f'{name}:\n  {pad(text)}\n'
    example = {'sql': ('SELECT 5;', '5'), 'python': ('print(5)', '5')}[lang]
    return (f'```{lang} body id=five\n{example[0]}\n```\n```output\n{example[1]}\n```\nYou can now count.\n\n## B {{#beg.b}}\n```widget cell id=bb\nlang: {lang}\n'
            f'title: Count\ntask: Count the loaves.\n{lines("code", code)}{lines("key", key)}{lines("expect", expect) if expect else ""}{checks}'
            f'ask: How many are there?\nidea: Count each one.\nsee: beg.a\nexample: beg.a/five\n{more}```')


SQL_STEP = dict(
    lang='sql', code='CREATE TABLE tray (loaf TEXT);', key="CREATE TABLE tray (loaf TEXT UNIQUE);\nINSERT INTO tray VALUES ('rye'), ('oat');", expect='',
    checks='check: Two loaves are there\n  run: SELECT COUNT(*) FROM tray;\n  gives: 2\n  known: The tray is still empty.\n    shows: 0\n    from: CREATE TABLE tray (loaf TEXT);\n'
           "check: No loaf is there twice\n  run: INSERT OR IGNORE INTO tray VALUES ('rye'); SELECT COUNT(*) FROM tray WHERE loaf = 'rye';\n  gives: 1\n"
           "  known: Nothing stops a second rye.\n    shows: 2\n    from: CREATE TABLE tray (loaf TEXT); INSERT INTO tray VALUES ('rye'), ('oat');\n",
    more="reject: CREATE TABLE tray (loaf TEXT UNIQUE); INSERT INTO tray VALUES ('rye'), ('oat'), ('bun');\n")
PYTHON_STEP = dict(
    lang='python', code='print(1)', key='print("rye", 7)\nprint("oat", 2)', expect='rye 7\noat 2',
    checks='check: The rye is counted\n  row: rye 7\n  known: One rye was counted twice.\n    shows: rye 8\n    from: print("rye", 8); print("oat", 2)\n'
           'check: The oat is counted\n  row: oat 2\n  known: The oat was counted with its tray.\n    shows: oat 3\n    from: print("rye", 7); print("oat", 3)\n',
    more='known: Nobody said what a loaf is.\n  shows: NameError: *\n  from: print(loaf)\naccept: print("rye 7\\noat 2")\nreject: print("bun")\nreject: print(1 / 0)\n')


def but(example, old, new):
    assert any(old in x for x in example.values()), old
    return step(**{k: x.replace(old, new, 1) for k, x in example.items()})


BOTH = '```sql body id=aa\nSELECT 3 + 4;\n```\n```output\n7\n```\n```python body id=bb\nprint(3 + 4)\n```\n```output\n7\n```'
FILE = ('```widget cell id=aa\nlang: python\ntask: Show the file.\ncode: print(1)\nkey:\n  with open("till.csv", "rb") as f:\n      print(f.read())\n'
        "expect: b'\\xef\\xbb\\xbfday;loaves\\r\\nmonday;7 \\r\\n'\ncoach: x => No.\nmiss: No.\n```")
WROTE = '```python body id=aa\nimport os\nprint(os.listdir())\nopen("mine.txt", "w").close()\n```\n```output\n[\'till.csv\']\n```\n'
# A cell whose task is to change the table (R175), a question that is right in other words too (R95), and a mark for a coach line (R81).
KEEP = ("```widget cell id=aa\nlang: sql\ntask: Let the tray take each loaf once.\ncode:\n  CREATE TABLE tray (loaf TEXT);\n  INSERT OR IGNORE INTO tray VALUES ('oat'), ('oat');\n"
        "  SELECT loaf FROM tray;\nkey:\n  CREATE TABLE tray (loaf TEXT UNIQUE);\n  INSERT OR IGNORE INTO tray VALUES ('oat'), ('oat');\n  SELECT loaf FROM tray;\n"
        "accept: create table tray(loaf text primary key); insert or ignore into tray values('oat'),('oat'); select loaf from tray\nreject: SELECT 'oat';\n"
        "needs: The tray has to do it. Leave the last two lines as they are.\n  INSERT OR IGNORE INTO tray VALUES ('oat'), ('oat');\n  SELECT loaf FROM tray;\n"
        "expect: oat\ncoach: x => No.\nmiss: No.\n```")
ALSO = '```widget predict id=aa\nlang: sql\nprompt: How many rows?\ncode: SELECT 1 UNION SELECT 2;\nasks: rows\nanswer: 2\nalso: two rows => Yes, two.\nwhy: They differ.\n```'
CUT = '```widget cell id=aa\nlang: python\ntask: Print 7.\ncode: print(1)\nkey: print(7)\nreject: print(7\nexpect: 7\ncoach: x => No.\nsyntax: 7$ => The bracket never closes.\nmiss: No.\n```'
CUT_SQL = '```widget cell id=aa\nlang: sql\ntask: Show 7.\ncode: SELECT 1;\nkey: SELECT 7;\nreject: SELECT (7;\nexpect: 7\ncoach: x => No.\nsyntax: \\(\\d => The bracket never closes.\nmiss: No.\n```'
COURSE = [
    ('a cell that needs the lines it was given', True, KEEP),
    ('a cell whose `needs` no `reject` shows', False, KEEP.replace("reject: SELECT 'oat';", "reject: SELECT 'rye';")),
    ('a cell without `needs` and with the rows typed by hand', False, re.sub(r'needs: .*\n(?:  .*\n)+', '', KEEP)),
    ('a question with the answer in other words', True, ALSO),
    ('a question with another number in other words', False, ALSO.replace('also: two rows', 'also: three rows')),
    ('a question with another number, in digits', False, ALSO.replace('also: two rows', 'also: 3 rows')),
    ('a coach line for code that Python cannot read', True, CUT),
    ('a coach line for that, and no `reject` that Python cannot read', False, CUT.replace('reject: print(7\n', 'reject: print(8)\n')),
    ('a coach line for that, and Python can read what it fits', False, CUT.replace('reject: print(7\n', 'reject: n = 7\n')),
    ('a coach line for code that SQL cannot read', True, CUT_SQL),
    ('a coach line for a text that never ends', True, CUT_SQL.replace('SELECT (7;', "SELECT (7, 'x;")),
    ('a coach line for a statement that is not whole', True, CUT_SQL.replace('SELECT (7;', 'SELECT (7')),
    ('a coach line for that, and SQL can read what it fits', False, CUT_SQL.replace('SELECT (7;', 'SELECT (7, 8);')),
    ('a coach line for that, and what it fits stops for another reason', False, CUT_SQL.replace('SELECT (7;', 'SELECT (7) FROM nowhere;')),
    ('two languages', True, BOTH),
    ('two languages, and the SQL gives something else', False, BOTH.replace('SELECT 3 + 4', 'SELECT 3 + 5')),
    ('two languages, and the Python prints something else', False, BOTH.replace('print(3 + 4)', 'print(3 + 5)')),
    ('a cell that reads a file byte for byte', True, FILE),
    ('a cell that finds other bytes', False, FILE.replace('\\r\\nmonday', '\\nmonday')),
    ('two programs that find the files of the course, and nothing of each other', True, WROTE + WROTE.replace('id=aa', 'id=bb')),
    ('SQL that reads the table of the course', True, 'world:\nCREATE TABLE tray (loaf TEXT);\nINSERT INTO tray VALUES (\'rye\');\n\n'
     '```sql body id=aa\nSELECT loaf FROM tray;\n```\n```output\nrye\n```'),
    ('a step in SQL', True, step(**SQL_STEP)),
    ('a step in Python', True, step(**PYTHON_STEP)),
    ('a step whose key misses a check', False, but(SQL_STEP, 'loaf TEXT UNIQUE);\nINSERT', 'loaf TEXT);\nINSERT')),
    ('a step whose key prints something else', False, but(PYTHON_STEP, 'print("oat", 2)', 'print("oat", 3)')),
    ('a step whose starting code is the answer', False, but(PYTHON_STEP, 'print(1)', 'print("rye 7\\noat 2")')),
    ('a step whose starting code never ends', False, but(PYTHON_STEP, 'print(1)', 'while True: pass')),
    ('a step with an `accept` that is wrong', False, but(PYTHON_STEP, 'rye 7\\noat 2")', 'rye 7\\noat 4")')),
    ('a step with a mistake that nobody recognises', False, but(PYTHON_STEP, 'print("rye", 8);', 'print("rye", 9);')),
    ('a step with an error that nobody recognises', False, but(PYTHON_STEP, 'from: print(loaf)', 'from: print(1 / 0)')),
    ('a step with a mistake that gets another cause too', False, but(PYTHON_STEP, 'print("rye", 8); print("oat", 2)', 'print("rye", 8); print("oat", 3)')),
    ('a step with a mistake that gets only the cause of another', False, but(PYTHON_STEP, 'print("rye", 8); print("oat", 2)', 'print("rye", 7); print("oat", 3)')),
    ('a step with the right cause at the wrong check', False, but(dict(PYTHON_STEP, checks=PYTHON_STEP['checks'].replace(
        'The oat was counted with its tray.', 'One rye was counted twice.')), 'print("rye", 8); print("oat", 2)', 'print("rye", 7); print("oat", 3)')),
    ('a step with a `reject` that passes', False, but(SQL_STEP, ", ('bun')", '')),
    ('a step that needs a piece of code', True, but(PYTHON_STEP, 'reject: print("bun")', 'reject: print("rye 7\\noat 2")\nneeds: Count them.\n  "rye", 7').replace('accept: print("rye 7\\noat 2")\n', '')),
    ('a step whose `needs` no `reject` shows', False, but(PYTHON_STEP, 'reject: print("bun")', 'reject: print("bun")\nneeds: Count them.\n  "rye", 7').replace('accept: print("rye 7\\noat 2")\n', '')),
    ('a step with a `reject` that gets a cause', False, but(PYTHON_STEP, 'reject: print("bun")', 'reject: print("rye 8")')),
]

EXAMPLES = {'data': COURSE, 'python': PYTHON, 'javascript': JAVASCRIPT, 'sql': SQL, 'rust': RUST, 'cuda': gpu('cuda', 'warp'), 'hip': gpu('hip', 'wavefront')}
