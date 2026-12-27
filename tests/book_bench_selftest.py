"""Good and bad examples for the six books beside C++ (docs/v5/BOOK-CPP.md B50 and 9), read by tests/book_gate.py.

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
    wrong. wrong: (lines, answer, repaired line, a line that changes nothing). fill: (code, two words, a wrong word).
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
        ('spot a wrong result', True, spot_at(wrong[0], wrong[1], f'fixed: {wrong[2]}\nbecause: wrong result\n')),
        ('spot a wrong result that stays', False, spot_at(wrong[0], wrong[1], f'fixed: {wrong[3]}\nbecause: wrong result\n')),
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
    return [
        ('run cell with a task', True, cell(start, key, out)),
        ('run cell whose key does something else', False, cell(start, bad_key, out)),
        ('run cell whose key stops', False, cell(start, stops, out)),
        ('run cell that does the task before the reader does', False, cell(key, key, out)),
        ('run cell without a task', True, bare(key)),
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


PYTHON = every_kind(
    'python', seven='print(7)', item='def twice(n):\n    return n + n', use='print(twice(4))',
    stops='print("one")\nprint(tray)', error="NameError: name 'tray' is not defined", before='one', danger='while True:\n    pass',
    broken='print(7', fragment='for i in range(3):', spot='a = 1\n2b = 2\nc = 3', wrong=('a = 7\nprint(a // 2)', 2, 'print(a / 2)', 'print(7 // 2)'),
    fill=('[[1]](4 + 5)', ['print'], 'max'), value='a = 7 // 2   # 3', glossary_item='def twice(n):\n    return n + n\nfour = twice(2)   # 4',
    scene=('a = 7\na += 1', 'box a int 7 new', 'box a int 8 write'), no_code='def twice(n:') + run_cells(
    'print("Open")', 'print("Closed")', 'Closed', 'print("closed")', 'print(tray)') + [
    ('two words in a fill that print different things', False, '```checkpoint\nfill: Fill it.\n  code: print([[1]](4, 5))\n  blank: max or min | the word\n'
     '  why: So.\nchoose: Which?\n  (x) one | Yes.\n  ( ) two | That is not it.\n```'),
    ('body that prints and does not show it', False, '```python body id=aa\nprint(7)\n```'),
    ('error in the middle that prints first and does not show it', False, '```python body id=aa error="NameError"\nprint(7)\nprint(tray)\n```'),
    ('error that no line comes before', True, '```python body id=aa error="SyntaxError"\nprint(7)\nprint(8\n```'),
    ('output of code that never starts', False, '```python body id=aa error="SyntaxError"\nprint(7)\nprint(8\n```\n```output\n7\n```'),
    ('glossary line that prints', True, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nexample: print("Rye")   # Rye'),
    ('glossary line that prints something else', False, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nexample: print("Rye")   # Oat'),
    ('code that waits for the keyboard', False, '```python body id=aa\nname = input()\n```'),
]

JAVASCRIPT = every_kind(
    'javascript', seven='console.log(7);', item='function twice(n) {\n  return n + n;\n}', use='console.log(twice(4));',
    stops='console.log("one");\nconsole.log(tray);', error='tray is not defined', before='one', danger='while (true) {}',
    broken='console.log(7', fragment='for (let i = 0; i < 3; i++) {', spot='let a = 1;\nlet 2b = 2;\nlet c = 3;',
    wrong=('let a = "3";\nconsole.log(a + 4);', 1, 'let a = 3;', "let a = '3';"), fill=('console.[[1]](4 + 5);', ['log'], 'lag'),
    value='let a = 6 / 2;   // 3', glossary_item='function twice(n) { return n + n; }\nconst four = twice(2);   // 4',
    scene=('let a = 7;\na += 1;', 'box a number 7 new', 'box a number 8 write'), no_code='function twice(n {') + run_cells(
    'console.log("Open");', 'console.log("Closed");', 'Closed', 'console.log("closed");', 'console.log(tray);') + [
    ('run cell that ends before its timer', False, '```widget cell id=aa\ncode: setTimeout(() => console.log(7), 5);\n```'),
    ('run cell that waits for its timer', True, '```widget cell id=aa\ncode:\n  await new Promise((done) => setTimeout(done, 5));\n  console.log(7);\n```'),
    ('body that waits at the top', True, '```js body id=aa\nconst seven = await Promise.resolve(7);\nconsole.log(seven);\n```\n```output\n7\n```'),
    ('body that prints and does not show it', False, '```js body id=aa\nconsole.log(7);\n```'),
    ('glossary line that prints something else', False, 'id: aa\nterm: aa\nsection: beg.a\ndef: One.\nexample: console.log("Rye");   // Oat'),
]

SQL = [r for r in every_kind(
    'sql', seven='SELECT 7;', item='CREATE TABLE jam (jars INTEGER);\nINSERT INTO jam VALUES (8);', use='SELECT jars FROM jam;',
    stops='SELECT 1;\nSELECT * FROM planes;', error='no such table: planes', before='1', danger='DELETE FROM vehicles;', broken='SELEC 7;',
    fragment='WHERE year > 2000', spot='SELECT make\nWHERE year > 2000\nFROM vehicles;', wrong=('SELECT\n  7 / 2;', 2, '7 / 2.0;', '14 / 4;'),
    fill=('SELECT [[1]](id) FROM mechanics WHERE id < 5;', ['count', 'max'], 'total'), value='SELECT 3;', glossary_item='CREATE TABLE jam (jars INTEGER);', scene=None,
    no_code='CREATE TABEL jam (jars INTEGER);')
    if r[0] not in ('spot', 'spot on another line', 'glossary value that is wrong')] + run_cells(
    "SELECT name FROM mechanics WHERE id = 1;", "SELECT name FROM mechanics WHERE id = 2;", 'Emily Ross', 'SELECT name FROM mechanics WHERE id = 3;',
    'SELECT * FROM planes;') + [
    # SQLite reads WHERE without FROM as a whole question, and stops at the FROM that comes too late.
    ('spot', True, '```widget spot id=aa\nprompt: Which?\ncode:\n  SELECT make\n  WHERE year > 2000\n  FROM vehicles;\nanswer: 3\nwhy: Too late.\n```'),
    ('spot on another line', False, '```widget spot id=aa\nprompt: Which?\ncode:\n  SELECT make\n  WHERE year > 2000\n  FROM vehicles;\nanswer: 2\nwhy: No.\n```'),
    ('spot a name that is not there', True, '```widget spot id=aa\nprompt: Which?\ncode:\n  SELECT make,\n    colour\n  FROM vehicles;\nanswer: 2\nfixed: year\nwhy: No such column.\n```'),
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
    wrong=('let a = 7;\nprintln!("{}", a / 2);', 2, 'println!("{}", a as f64 / 2.0);', 'println!("{}", 7 / 2);'), fill=('[[1]]("{}", 4 + 5);', ['println!', 'print!'], 'printn!'),
    value='let a = 7 / 2;   // 3', glossary_item='fn twice(n: i32) -> i32 { n + n }',
    scene=('let mut a = 7;\na += 1;', 'box a i32 7 new', 'box a i32 8 write'), no_code='fn twice(n i32) {}') + task_cells(
    'println!("{}", 4);', 'println!("{}", 44);', 'let 4;') + [
    ('error of the compiler', True, '```rust body id=aa error="borrow of moved value"\nlet a = String::from("x");\nlet b = a;\nprintln!("{a}{b}");\n```'),
    ('output under an error of the compiler', False, '```rust body id=aa error="borrow of moved value"\nlet a = String::from("x");\nlet b = a;\nprintln!("{a}{b}");\n```\n```output\nx\n```'),
    ('body with a warning', False, '```rust body id=aa\nlet v = vec![1, 2];\nv.len() == 2;\n```'),
    ('program', True, '```rust program id=aa\nfn main() {\n    println!("{}", 7);\n}\n```\n```output\n7\n```'),
    ('danger with its warning', True, '```rust danger id=aa warn="unused variable"\nlet a = 3;\n```'),
    ('danger without that warning', False, '```rust danger id=aa warn="unused variable"\nlet a = 3;\nprintln!("{a}");\n```'),
    ('spot a move', True, '```widget spot id=aa\nprompt: Which?\ncode:\n  let a = String::from("x");\n  let b = a;\n  println!("{a}{b}");\nanswer: 3\nwhy: It moved.\n```'),
]


def gpu(track, card):
    """The same for CUDA and HIP: the names differ in their first letters only."""
    launch = '__global__ void five(int* t) { t[threadIdx.x] = threadIdx.x * 5; }'
    show = f'int* t = nullptr;\n{track}Malloc(&t, 4 * sizeof(int));\nfive<<<1, 4>>>(t);\nint h[4];\n{track}Memcpy(h, t, sizeof(h), {track}MemcpyDeviceToHost);\n' \
           f"for (int v : h) std::cout << v << ' ';\n{track}Free(t);"
    if track == 'hip':      # its functions want their answer looked at, as in the lessons
        show = re.sub(r'^(hip\w+\(.*\));$', r'HIP_CHECK(\1);', show, flags=re.M).replace('sizeof(h), hip', 'sizeof(h),\n  hip')
    lines = lambda kernel: re.sub(r'^([^\n]*?\{) (.*) \}$', r'\1\n  \2\n}', kernel)
    block = lambda kernel, body, out: f'```{track} item id=aa\n{lines(kernel)}\n```\n```{track} body id=bb uses=aa\n{body}\n```\n```output\n{out}\n```'
    shared = ('__global__ void turn(int* t) {\n  __shared__ int s[4];\n  int i = threadIdx.x;\n  s[i] = i;\n  __syncthreads();\n  t[i] = s[3 - i];\n}')
    return every_kind(
        track, seven='std::cout << 7;', item='int twice(int n) { return n + n; }', use='std::cout << twice(4);',
        stops='std::cout << tray;', error='undeclared' if track == 'hip' else 'is undefined', before=None, danger='while (true) { std::cout << 1; }',
        broken='std::cout << (7;', fragment='for (int i = 0; i < 3; ++i) {', spot='int a = 1;\nint 2b = 2;\nint c = 3;',
        wrong=('int a = 7;\nstd::cout << a / 2;', 2, 'std::cout << a / 2.0;', 'std::cout << 7 / 2;'), fill=('[[1]] a = 1.5;', ['double', 'float'], 'real'),
        value='int a = 7 / 2;   // 3', glossary_item='__global__ void ring() {}',
        scene=('int a = 7;\na += 1;', 'box a int 7 new', 'box a int 8 write'), no_code='__global__ void ring( {}') + task_cells(
        'std::cout << 4;', 'std::cout << 44;', 'int 4;') + vary_cells('std::cout << {{n:int 1..9=2}} * 3;') + [
        ('kernel with its output', True, block(launch, show, '0 5 10 15')),
        ('kernel with another output', False, block(launch, show, '0 5 10 20')),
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
    ]


EXAMPLES = {'python': PYTHON, 'javascript': JAVASCRIPT, 'sql': SQL, 'rust': RUST, 'cuda': gpu('cuda', 'warp'), 'hip': gpu('hip', 'wavefront')}
