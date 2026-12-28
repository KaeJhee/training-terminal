/**
 * GuidedEngine checks (docs/v5/ENGINEERING.md E65-E67, 5.1-5.2; LEARNING.md L-12 to L-16, L-48).
 *
 *   node tests/guided_qa.mjs [--verbose]
 *   node tests/guided_qa.mjs --lines     print every [language, line, E66 reasons] it knows, as JSON
 *
 * Needs no browser and no network. Sections:
 *   1 isolation   the class loads with no outside name; clock, random and DOM are out of reach
 *   2 lines       accept / reject pairs per rule of 5.1, all seven languages
 *   3 targets     what E66 refuses in a target
 *   4 formats     a case per row of 5.2, and the calls that must not count as a miss
 *   5 feedback    the texts of E67, word for word
 *   6 items       every item: own answers right; wrong ones wrong; no feedback states an answer
 *   7 coach       the tables of LEARNING.md 2.12 and L-48
 *   8 fuzz        at least 20,000 seeded mutations of hand-tokenised lines
 *   9 cost        time bounds on hostile input
 *  10 draw        drawExam and begOrder over 200 seeds and six shapes of pool (ENGINEERING.md 7.1)
 *  11 copies      no exam question is a near copy of anything the learner has seen (LEARNING.md L-42)
 * Items come from LEARNING.md, tests/fixtures/beginner/ and src/content/beginner/.
 */
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { examCopies, examTwins } from './lib/exam_copies.mjs';
import { REPO, readTemplate, extractClassBlock, loadGuidedEngine, loadPatternEngines, loadTrackQuestions } from './lib/template_extract.mjs';

const VERBOSE = process.argv.includes('--verbose');
const tpl = readTemplate();
const G = loadGuidedEngine(tpl);
const LANGS = ['python', 'sql', 'javascript', 'rust', 'cpp', 'cuda', 'hip'];

let checks = 0;
const failures = [], notes = [];
function check(ok, label, more) {
  checks++;
  if (!ok) failures.push(label + (more === undefined ? '' : '  ' + (typeof more === 'string' ? more : JSON.stringify(more))));
}
const line = (target, input, lang, ctx) => G.grade({ fmt: 'type_along', steps: [{ line: target }] }, input, { lang, ...ctx });
const sections = [];
const knownLines = [];                 // [language, line] of sections 2 and 3, for --lines
function section(name, fn) {
  const c = checks, f = failures.length;
  fn();
  sections.push(`${name}: ${checks - c} checks, ${failures.length - f} failed`);
}

/* ------------------------------------------------------------ 1 isolation */
section('isolation', () => {
  const src = extractClassBlock(tpl, 'GuidedEngine', '/* END_GUIDED_ENGINE */');
  check(tpl.indexOf('/* END_HIP_ENGINE */') < tpl.indexOf('  class GuidedEngine {'), 'GuidedEngine comes after the HIP engine');
  check(!/<\/script/i.test(src), 'no </script in the block');
  const box = vm.createContext(Object.create(null));
  vm.runInContext(`'use strict';
    for (const [o, k] of [[Math, 'random'], [Date, 'now'], [globalThis, 'Date'], [globalThis, 'eval'], [globalThis, 'Function']])
      Object.defineProperty(o, k, { get() { throw new Error('used ' + k); } });
    ${src}
    globalThis.run = (list) => JSON.stringify(JSON.parse(list).map((a) => GuidedEngine.grade(...a)));`, box);
  const calls = [
    [{ fmt: 'type_along', steps: [{ line: 'int a = 1;' }] }, 'int a=2', { lang: 'cpp' }],
    [{ fmt: 'fill_gap', code: ['f([[1]])'], blanks: [{ accept: ['1'] }] }, ['1'], { lang: 'javascript' }],
    [{ fmt: 'choose', options: [{ text: 'x', ok: true }, { text: 'y' }] }, 'b', { lang: 'sql', exam: true }],
    [{ fmt: 'predict', expect: '6' }, '"6"', { lang: 'python' }],
    [{ fmt: 'spot_mistake', code: ['a', 'b'], answer: 1 }, '2', { lang: 'rust' }],
  ];
  const got = box.run(JSON.stringify(calls));
  check(got === JSON.stringify(calls.map((a) => G.grade(...a))), 'the same verdicts in an empty realm', got);
  const frozen = JSON.stringify(calls);
  calls.forEach((a) => G.grade(...a));
  check(JSON.stringify(calls) === frozen, 'grade does not change its input');
});

/* ------------------------------------------------------------ 2 lines */
// [language, target, [accepted], [refused]]
const LINES = [
  // spaces between tokens never matter; spaces that split or join one always do
  ['cpp', 'int bay_count = 4;', ['int  bay_count=4 ;', '  int bay_count = 4;  ', 'int\tbay_count\t=\t4;'],
    ['intbay_count = 4;', 'int bay_count = 4', 'int bay_count == 4;', 'int bay_count = = 4;', 'int bay count = 4;', 'Int bay_count = 4;',
      'int Bay_count = 4;', 'int bay_count = 4;;', 'int bay_count = 4; // four', 'int bay_count = 4 /**/;', 'int bay_count = 04;', 'int bay_count = 4.;', 'bay_count = 4;', 'int bay_count = 4\uFF1B', 'int b\u0430y_count = 4;', 'int bay_count = 4;\\']],
  ['cpp', 'if (a == b) c = 1;', ['if(a==b)c=1;'], ['if (a = = b) c = 1;', 'if (a = b) c = 1;', 'if (a === b) c = 1;']],
  ['cpp', 'std::cout << "Hello, garage!";', ['std :: cout<<"Hello, garage!" ;'],
    ['std: :cout << "Hello, garage!";', 'std::cout < < "Hello, garage!";', 'std::cout << "Hello,  garage!";', 'std::cout << "Hello, garage! ";', 'std::cout << "hello, garage!";', "std::cout << 'Hello, garage!';", 'std::cout << "Hello, garage!;']],
  ['cpp', 'float x = 1.0f;', ['float x=1.0f;'], ['float x = 1.0 f;', 'float x = 1 .0f;', 'float x = 1. 0f;', 'float x = 1.0F;', 'float x = 1.0;']],
  ['cpp', 'int n = 1\'000;', [], ["int n = 1' 000;", 'int n = 1000;', "int n = 1 '000;"]],
  ['cpp', 'double d = .5;', ['double d=.5;'], ['double d = . 5;', 'double d = 0.5;']],
  ['cpp', 'int k = 0xe + 1;', ['int k=0xe +1;'], ['int k = 0xe+1;']],
  ['cpp', 'x = a / *p;', ['x=a/ *p;'], ['x = a /*p;', 'x = a//p;']],
  ['cpp', 'y = a - -b;', ['y=a- -b;'], ['y = a--b;', 'y = a -- b;']],
  ['cpp', 'y = a+++b;', ['y = a++ +b;'], ['y = a+ ++b;', 'y = a + + + b;']],
  ['cpp', 'auto s = "abc"s;', [], ['auto s = "abc" s;']],
  ['cpp', 'auto s = L"abc";', [], ['auto s = L "abc";']],
  ['cpp', 'x = a.*b;', [], ['x = a. *b;']],
  ['cpp', 'x = a->b;', ['x = a -> b;'], ['x = a- >b;']],
  ['cpp', 'f(args...);', [], ['f(args. ..);', 'f(args.. .);']],
  ['cpp', 'std::less<> cmp;', ['std::less< > cmp;'], []],
  ['cpp', 'char** p;', ['char * * p;', 'char **p;'], ['char* p;']],
  ['cpp', "char c = ' ';", [], ["char c = '  ';", "char c = '';"]],
  ['cpp', 'std::cout << "a \\" b";', [], ['std::cout << "a \\"  b";', 'std::cout << "a " b";']],
  // rule 3: directives
  ['cpp', '#include <cstdio>', ['# include  <cstdio>', '  #include<cstdio>  '], ['#include <cstdlib>', '#include < cstdio>', '#includ <cstdio>', '#include <cstdio>;', 'include <cstdio>', '#Include <cstdio>']],
  ['cuda', '#define N 128', ['#  define   N 128'], ['#define N  128', '#defineN 128', '#define N(128)']],
  ['hip', '#include "a  b.h"', [], ['#include "a b.h"']],
  // CUDA and HIP: the launch marks are one token
  ['cuda', 'wash<<<4, 128>>>(out, n);', ['wash <<< 4,128 >>> ( out , n ) ;'], ['wash<< <4, 128>>>(out, n);', 'wash<<<4, 128>> >(out, n);', 'wash<<4, 128>>(out, n);', 'wash<<<128, 4>>>(out, n);']],
  ['cuda', '__global__ void warm_up() {}', ['__global__ void warm_up(){}', '__global__ void warm_up ( ) { }'], ['_global_ void warm_up() {}', '__global__void warm_up() {}', '__Global__ void warm_up() {}', '__global__ void warm_up() {};', '_ _global__ void warm_up() {}']],
  ['cuda', 'out[0] = 1.5f;', ['out [ 0 ]=1.5f;'], ['out[0] = 1.5;', 'out(0) = 1.5f;', 'out[O] = 1.5f;']],
  ['hip', 'int seat = threadIdx.x;', ['int seat = threadIdx . x;'], ['int seat = threadIdx,x;', 'int seat = threadidx.x;', 'int seat = threadIdx.X;']],
  // rule 2: Python's leading spaces
  ['python', '    print(n)', ['\tprint(n)', '    print( n )  '], ['print(n)', '  print(n)', '     print(n)', '\t print(n)']],
  ['python', 'door_count = 2', ['door_count=2', 'door_count  =  2 '], [' door_count = 2', 'door_count == 2', 'door_count = 2;', 'door_count = 2 # two', "door_count = '2'", 'Door_count = 2']],
  ['python', "print('Hello, garage!')", ["print ( 'Hello, garage!' )"], ['print("Hello, garage!")', "Print('Hello, garage!')", "print('Hello, garage!'", "print('Hello,garage!')", "print['Hello, garage!']"]],
  ['python', 'print(f"{n} bays")', [], ['print(f "{n} bays")', 'print("{n} bays")', 'print(F"{n} bays")', 'print(f"{ n} bays")']],
  ['python', 'x = a if b else c', [], ['x = aif b else c', 'x = a if b elsec', 'x = a If b else c']],
  ['python', 'x = 7 // 2', ['x=7//2'], ['x = 7 / / 2', 'x = 7 / 2']],
  ['python', 'x = 2 ** 3', ['x=2**3'], ['x = 2 * * 3', 'x = 2 * 3']],
  ['python', 'x = "" "a"', ['x = ""  "a"'], ['x = """a"']],
  ['python', 'x = f"{d["a b"]}"', [], ['x = f"{d["a  b"]}"', 'x = f"{d[" a b"]}"']],
  ['python', 'n = 1_000', [], ['n = 1 _000', 'n = 1000']],
  // rule 9: SQL words in any capitals, quoted text exactly
  ['sql', "SELECT name FROM mechanics WHERE name = 'Al';", ["select NAME from Mechanics where name='Al' ;"],
    ["SELECT name FROM mechanics WHERE name = 'al';", "SELECT name FROM mechanics WHERE name = 'Al ';", 'SELECT name FROM mechanics WHERE name = "Al";', "SELECT name FROM mechanics WHERE name = 'Al'", 'SELECT name FROM mechanics WHERE name = Al;', "SELECTname FROM mechanics WHERE name = 'Al';", "SELECT names FROM mechanics WHERE name = 'Al';", "SELECT name FROM mechanics; WHERE name = 'Al';"]],
  ['sql', 'SELECT * FROM mechanics;', ['select*from mechanics;'], ['SELECT FROM mechanics;', 'SELECT * FORM mechanics;', 'SELECT * FROM mechanics; --', 'SELECT * FROM mechanics;;']],
  ['sql', "WHERE note = 'It''s'", [], ["WHERE note = 'It' 's'", "WHERE note = 'It\\'s'", "WHERE note = 'Its'"]],
  ['sql', "WHERE path = 'a\\' AND b = 1", ["where path='a\\'and b=1"], ["WHERE path = 'a\\ ' AND b = 1"]],
  ['sql', 'WHERE a <> 1', ['where A<>1'], ['WHERE a < > 1', 'WHERE a != 1']],
  ['sql', 'WHERE a >= 1', [], ['WHERE a > = 1', 'WHERE a => 1']],
  ['sql', 'SELECT 5 - -3', ['select 5- -3'], ['SELECT 5 --3']],
  ['sql', "SELECT x'4142'", [], ["SELECT x '4142'"]],
  ['sql', "SELECT d ->> 'a'", ["select d->>'a'"], ["SELECT d -> > 'a'", "SELECT d - >> 'a'"]],
  ['sql', 'SELECT [work orders]', [], ['SELECT [work  orders]', 'SELECT [Work orders]', 'SELECT [ work orders]']],
  ['sql', 'SELECT "Full  Name"', ['select "Full  Name"'], ['SELECT "Full Name"', 'SELECT "full  name"']],
  ['sql', 'WHERE id = @id', [], ['WHERE id = @ id']],
  // rule 7: JavaScript's last `;`
  ['javascript', "console.log('Hello, garage!')", ["console . log('Hello, garage!');", "console.log( 'Hello, garage!' ) ;"],
    ["console.log('Hello, garage!');;", 'console.log("Hello, garage!")', "Console.log('Hello, garage!')", "console.log('Hello, garage!'", "console,log('Hello, garage!')", "console.log;('Hello, garage!')"]],
  ['javascript', 'const door_count = 2;', ['const door_count=2'], ['const door_count = 2,', 'Const door_count = 2;', 'constdoor_count = 2;', 'let door_count = 2;']],
  ['javascript', 'if (a) b = 1', ['if(a)b=1;'], ['if (a); b = 1']],
  ['javascript', 'if (open) {', ['if(open){'], ['if (open) {;', 'if (open);']],
  ['javascript', 'if (open)', [], ['if (open);']],
  ['javascript', 'while (n < 3)', ['while(n<3)'], ['while (n < 3);']],
  ['javascript', 'while (n < 3);', [], ['while (n < 3)']],
  ['javascript', 'else', [], ['else;']],
  ['javascript', '}', [], ['};']],
  ['javascript', 'const total = a +', [], ['const total = a +;']],
  ['javascript', 'const f = (x) => x * 2', ['const f=(x)=>x*2;'], ['const f = (x) = > x * 2']],
  ['javascript', 'if (a === b) c++', ['if (a===b) c ++;'], ['if (a == b) c++', 'if (a == = b) c++', 'if (a === b) c+ +']],
  ['javascript', 'const v = a?.b ?? 1', [], ['const v = a? .b ?? 1', 'const v = a?.b ? ? 1']],
  ['javascript', 'const v = a ? .5 : 1', ['const v = a?.5:1'], ['const v = a ? . 5 : 1']],
  ['javascript', 'this.#n = 1', [], ['this.# n = 1']],
  ['javascript', 'if (a < !--b) c()', [], ['if (a <!--b) c()']],
  ['javascript', 'const s = 1..toFixed(2)', [], ['const s = 1 ..toFixed(2)', 'const s = 1. .toFixed(2) + 0', 'const s = 1.toFixed(2)']],
  // Rust
  ['rust', 'println!("Hello, garage!");', ['println ! ( "Hello, garage!" ) ;'], ['println("Hello, garage!");', 'println!("Hello, garage!")', "println!('Hello, garage!');", 'Println!("Hello, garage!");']],
  ['rust', 'for i in 0..5 {', ['for i in 0 .. 5{'], ['for i in 0. .5 {', 'for i in 0...5 {', 'for i in 0..=5 {', 'for i in 0.5 {']],
  ['rust', 'for i in 1..=n {', ['for i in 1 ..= n {'], ['for i in 1.. =n {', 'for i in 1..n {']],
  ['rust', "fn f<'a>(s: &'a str) -> &'a str {", ["fn f < 'a > ( s : & 'a str )->&'a str{"], ["fn f<' a>(s: &'a str) -> &'a str {", "fn f<'a>(s: &'b str) -> &'a str {", "fn f<'a>(s: &'a str) - > &'a str {"]],
  ['rust', "let c = 'x';", ["let c='x' ;"], ["let c = 'x ';", "let c = ' x';", 'let c = "x";']],
  ['rust', "let c = '\\'';", [], ["let c = '\\' ';"]],
  ['rust', 'if x < -1 {', ['if x< -1{'], ['if x <-1 {']],
  ['rust', 'let r#type = 1;', [], ['let r# type = 1;', 'let r #type = 1;']],
  ['rust', 'let ok = a && !b;', ['let ok=a&&!b;'], ['let ok = a & & !b;']],
  ['rust', 'let y = 2.max(3);', ['let y = 2 .max(3);'], ['let y = 2. max(3);']],
];
section('lines', () => {
  for (const [lang, target, yes, no] of LINES) {
    for (const input of [target, ...yes]) {
      const r = line(target, input, lang);
      check(r.ok && r.graded && r.code === 'ok' && r.detail === 'Correct.', `accept ${lang}: ${input}   for   ${target}`, r);
    }
    for (const input of no) {
      const r = line(target, input, lang);
      check(!r.ok && r.graded, `REFUSE ${lang}: ${input}   for   ${target}`, r);
      check(r.detail.length > 10 && !/undefined|NaN|\[object/.test(r.detail), `feedback ${lang}: ${input}`, r);
    }
  }
  for (const lang of LANGS) check(LINES.some((l) => l[0] === lang), 'lines cover ' + lang);

  // JavaScript's `;` depends on the lines around it.
  const step = (lines, n, input) => G.grade({ fmt: 'type_along', steps: lines.map((l) => ({ line: l })) }, input, { lang: 'javascript', step: n }).ok;
  const SEMI = [
    [['do { x() }', 'while (y)'], 0, 'do { x() };', false], [['import {a}', 'from "x"'], 0, 'import {a};', false], [['import a', 'from "x"'], 0, 'import a;', false],
    [['for await (const x of y)', '  z(x)'], 0, 'for await (const x of y);', false], [['for await (const x of y)'], 0, 'for await(const x of y)', true],
    [['await (save())', 'b()'], 0, 'await (save());', true], [['class A', 'extends B {'], 0, 'class A;', false], [['a = b', 'while (y) {'], 0, 'a = b;', true],
    [['const a = {', 'b: 1', '}'], 1, 'b: 1;', false], [['f(', '1', ')'], 1, '1;', false], [['const a = [', 'b', ']'], 1, 'b;', false],
    [['fetch(url)', '.then(f)'], 0, 'fetch(url);', false], [['const a = b', '(c)'], 0, 'const a = b;', false], [['const a = b;', '[1].map(f)'], 0, 'const a = b', false],
    [['function f()', '{', '}'], 0, 'function f();', false], [['if (a) b()', 'else c()'], 0, 'if (a) b();', true], [['if (a) { b() }', 'else c()'], 0, 'if (a) { b() };', false],
    [['function f() {', 'g()', '}'], 1, 'g();', true], [['xs.map((x) => {', 'g(x);', '});'], 1, 'g(x)', true], [['if (a) {', 'g()', '} else {', 'h()', '}'], 3, 'h();', true],
    [['let a = 1', 'a = 2'], 0, 'let a = 1;', true], [['let a = 1', '// next', 'a = 2'], 0, 'let a = 1;', true], [['xs.map((x) => {', 'g(x)', '})'], 2, '});', false],
    // `from` goes on with an import or export only before a text; else it is a name.
    [['const a = 1;', 'from = 2;'], 0, 'const a = 1', true], [['const a = 1', 'from.push(a)'], 0, 'const a = 1;', true], [['const a = 1', '// next', 'from(a)'], 0, 'const a = 1;', true],
    [['import a', 'from"x"'], 0, 'import a;', false], [['import {a}', "from 'x'"], 0, 'import {a};', false], [['import a', 'from', '"x"'], 0, 'import a;', false],
    [['import a', 'from // here', '"x"'], 0, 'import a;', false], [['export {a}', 'from `x`'], 0, 'export {a};', false], [['import a', 'from'], 0, 'import a;', false],
    [['let', 'from = 2'], 0, 'let;', false],
  ];
  for (const [lines, n, input, want] of SEMI) check(step(lines, n, input) === want, `; in context: ${input}  in  ${lines.join(' | ')}  is ${want}`);
});

/* ------------------------------------------------------------ 3 targets (E66) */
section('targets', () => {
  const BAD = [
    ['cpp', 'int a = 1; // one', 'comment'], ['cpp', 'int a /* x */ = 1;', 'comment'], ['python', 'a = 1 # one', 'comment'], ['sql', 'SELECT 1 -- one', 'comment'],
    ['sql', 'SELECT /* a */ 1', 'comment'], ['rust', 'let a = 1; // one', 'comment'], ['javascript', 'a = 1 // one', 'comment'], ['javascript', 'a <!-- b', 'comment'],
    ['cpp', '#define A 1 // one', 'comment'],
    ['javascript', 'const r = /a b/', 'regex'], ['javascript', 'x.replace(/a/g, y)', 'regex'], ['javascript', 'return /a/', 'regex'],
    ['javascript', 'const s = `a b`', 'template'], ['javascript', 'const s = String.raw`a`', 'template'],
    ['python', 's = """a"""', 'triple quotes'], ['python', "s = '''a'''", 'triple quotes'], ['python', 's = f"""a"""', 'triple quotes'],
    ['python', "s = r'a'", 'raw text'], ['python', 's = Rb"a"', 'raw text'], ['rust', 'let s = r"a";', 'raw text'], ['rust', 'let s = r#"a"#;', 'raw text'], ['cpp', 'auto s = R"(a)";', 'raw text'], ['hip', 'auto s = u8R"(a)";', 'raw text'],
    ['python', 'x = f"{d["a b"]}"', 'nested quotes'], ['python', 'x = f"}}{x:{d["a  b"]}}"', 'nested quotes'],
    ['python', 'caf\u00e9 = 1', 'character'], ['cpp', 'int a = 1\uFF1B', 'character'], ['cpp', 'int a = \\', 'character'],
    ['cpp', 'std::cout << "a;', 'open quote'], ['python', "print('a)", 'open quote'], ['cpp', 'int a;\nint b;', 'line break'], ['cpp', '  ', 'empty'], ['go', 'x := 1', 'language'],
  ];
  knownLines.push(...BAD.filter((r) => LANGS.includes(r[0])));
  for (const [lang, t, why] of BAD) {
    check(G.problems(t, lang).includes(why), `problems ${lang}: ${t} names "${why}"`, G.problems(t, lang));
    if (why === 'empty' || why === 'line break') continue;
    check(line(t, t, lang).ok, `a target with a problem still takes its own text: ${t}`);
    if (why !== 'comment' && / /.test(t)) check(!line(t, t.replace(' ', '  '), lang).ok, `a target with a problem is compared as text: ${t}`);
  }
  check(!line('const r = /a b/', 'const r = /a  b/', 'javascript').ok, 'spaces in a regex count');
  check(!line('const s = `a b`', 'const s = `a  b`', 'javascript').ok, 'spaces in a template text count');
  const FINE = [['cpp', 'std::cout << "caf\u00e9 // it\'s";'], ['python', "print('# not a note')"], ['javascript', 'const h = a / b / c'], ['javascript', 'x = (a) / 2'],
    ['sql', "SELECT '--'"], ['rust', "let c: &'static str = \"/* a */\";"], ['python', 'x = 7 // 2'], ['python', 'print(f"{{n}} {n:>{w}}")'], ['python', "print(f'{d[\"a\"]}')"]];
  knownLines.push(...FINE, ...LINES);
  for (const [lang, t] of [...FINE, ...LINES.filter((l) => l[1] !== 'x = f"{d["a b"]}"').map((l) => [l[0], l[1]])]) {
    check(G.problems(t, lang).length === 0, `no problem in ${lang}: ${t}`, G.problems(t, lang));
  }
});

/* ------------------------------------------------------------ 4 formats */
const gap = (code, blanks, more) => ({ fmt: 'fill_gap', code: [].concat(code), blanks: blanks.map((b) => (Array.isArray(b) ? { accept: b } : b)), ...more });
const OPTS = { fmt: 'choose', options: [{ text: 'int = a;', why: 'W0' }, { text: 'int a;', ok: true }, { text: 'a int;', why: 'W2' }, { text: 'int;' }] };
section('formats', () => {
  const is = (label, r, want) => {
    const got = Object.fromEntries(Object.keys(want).map((k) => [k, r[k]]));
    check(JSON.stringify(got) === JSON.stringify(want), label, r);
  };
  const OK = { ok: true, graded: true, code: 'ok' }, WRONG = { ok: false, graded: true, code: 'wrong' }, NOT = { ok: false, graded: false };
  const SPACE = { ok: false, graded: true, code: 'space' }, NEARLY = 'Nearly: take away the space before or after it.';

  // type_along: each step graded alone
  const two = { fmt: 'type_along', why: 'WHY', steps: [{ line: 'int a = 1;' }, { line: 'int b = 2;' }] };
  is('step 0', G.grade(two, 'int a=1;', { lang: 'cpp' }), { ...OK, detail: 'Correct.' });
  is('step 0 refuses step 1', G.grade(two, 'int b = 2;', { lang: 'cpp', step: 0 }), WRONG);
  is('step 1 is the last', G.grade(two, 'int b=2;', { lang: 'cpp', step: 1 }), { ...OK, detail: 'Correct.\nWHY' });
  is('a step that is not there', G.grade(two, 'int b=2;', { lang: 'cpp', step: 2 }), { ...NOT, code: 'item' });

  // fill_gap
  const seat = gap('[[1]] seat_count [[2]] 5;', [['int'], ['=']]);
  const cpp = { lang: 'cpp' };
  is('gaps right', G.grade(seat, ['int', '='], cpp), OK);
  is('gaps right, spaces around', G.grade(seat, [' int ', ' = '], cpp), OK);
  is('gap 1 wrong', G.grade(seat, ['Int', '='], cpp), { ...WRONG, blank: 1 });
  is('gap 2 wrong', G.grade(seat, ['int', '=='], cpp), { ...WRONG, blank: 2 });
  is('gap 2 split', G.grade(gap('a [[1]] b;', [['==']]), ['= ='], cpp), { ...WRONG, blank: 1 });
  is('swapped gaps', G.grade(seat, ['=', 'int'], cpp), { ...WRONG, blank: 1 });
  is('gap 2 empty is not a miss', G.grade(seat, ['int', ' '], cpp), { ...NOT, code: 'blank', blank: 2 });
  is('gap 2 missing', G.grade(seat, ['int'], cpp), { ...NOT, code: 'blank', blank: 2 });
  is('gap 1 empty, gap 2 wrong', G.grade(seat, ['', 'x'], cpp), { ...NOT, code: 'blank', blank: 1 });
  is('one text for one gap', G.grade(gap('x = [[1]];', [['4']]), '4', cpp), OK);
  is('extra text in a gap', G.grade(gap('x = [[1]];', [['4']]), ['4; y = 5'], cpp), WRONG);
  is('a comment in a gap', G.grade(gap('x = [[1]];', [['4']]), ['4 //'], cpp), WRONG);
  is('the whole line', G.grade(seat, ['int seat_count=5;', '='], cpp), OK);
  is('the whole line alone fills its gaps', G.grade(seat, ['int seat_count = 5;', ''], cpp), OK);
  is('the whole line in gap 2', G.grade(seat, ['int', 'int seat_count = 5;'], cpp), OK);
  is('a wrong whole line', G.grade(seat, ['int seat_count == 5;', '='], cpp), { ...WRONG, blank: 1 });
  is('the whole line, gap 2 wrong', G.grade(seat, ['int seat_count = 5;', 'x'], cpp), { ...WRONG, blank: 2 });
  is('the whole line of another line', G.grade(gap(['int a = [[1]];', 'int b = 2;'], [['1']]), ['int b = 2;'], cpp), WRONG);
  const pair = gap('for (int [[1]] = 0; [[2]] < 3; ++i) {}', [{ miss: 'M1' }, { miss: 'M2' }], { sets: [['i', 'i'], ['n', 'n']] });
  is('sets: first', G.grade(pair, ['i', 'i'], cpp), OK);
  is('sets: second', G.grade(pair, ['n', 'n'], cpp), OK);
  is('sets: mixed', G.grade(pair, ['i', 'n'], cpp), { ...WRONG, blank: 2, detail: 'M2' });
  is('sets: neither', G.grade(pair, ['k', 'n'], cpp), { ...WRONG, blank: 1, detail: 'M1' });
  const inside = gap('std::cout << "Lights [[1]]";', [['on now']]);
  is('a gap inside quotes', G.grade(inside, ['on now'], cpp), OK);
  is('a gap inside quotes counts spaces', G.grade(inside, ['on  now'], cpp), WRONG);
  is('a gap inside quotes counts end spaces', G.grade(inside, ['on now '], cpp), { ...SPACE, blank: 1, detail: NEARLY });
  is('SQL capitals inside quotes', G.grade(gap("WHERE name = '[[1]]'", [['Al']]), ['al'], { lang: 'sql' }), WRONG);
  is('SQL capitals outside quotes', G.grade(gap('[[1]] name FROM t;', [['SELECT']]), ['select'], { lang: 'sql' }), OK);
  const raw = gap('std::cout << "a[[1]]";', [{ accept: ['\\n'], raw: true, miss: 'M' }]);
  is('raw', G.grade(raw, ['\\n'], cpp), OK);
  is('raw is exact', G.grade(raw, ['\\ n'], cpp), { ...WRONG, detail: 'M' });
  is('raw with a space around', G.grade(raw, ['\\n '], cpp), { ok: false, graded: true, code: 'space', blank: 1 });
  is('raw: a real line break is not \\n', G.grade(raw, ['x\ny'], cpp), { ...NOT, code: 'lines' });
  is('a lone quote mark, curly', G.grade(gap("WHERE s = [[1]]Brakes[[2]];", [{ accept: ["'"], raw: true }, { accept: ["'"], raw: true }]), ['\u2018', '\u2019'], { lang: 'sql' }), OK);
  is('blank 2 in an index', G.grade(gap('float f = temps[[[2]]]; [[1]]', [['}'], ['0']]), ['}', '0'], { lang: 'hip' }), OK);
  const py = gap(['[[1]] n > 3:', '    print(n)'], [['if']]);
  is('Python gap at the line start', G.grade(py, ['if '], { lang: 'python' }), OK);
  is('Python gap with spaces in front', G.grade(py, [' if'], { lang: 'python' }), { ...SPACE, blank: 1, detail: 'In Python, spaces at the start of a line count. Type it with no space in front.' });
  // A phone keyboard adds a space after a word. Where it counts, the text says so.
  const N = [{ accept: ['n'], miss: 'M' }];
  for (const [lang, code] of [['python', 'print(f"{[[1]]}")'], ['python', '[[1]] = f"{n}"; print("[[2]]")'], ['rust', 'println!("{[[1]]}");'], ['cpp', '#include <[[1]]>'], ['sql', "WHERE name = '[[1]]'"], ['cuda', 'printf("[[1]]");']]) {
    const two = code.includes('[[2]]'), item = gap(code, two ? [...N, ...N] : N), k = two ? 2 : 1, put = (x) => (two ? ['n', x] : [x]);
    is(`${lang} ${code}: right`, G.grade(item, put('n'), { lang }), OK);
    for (const x of ['n ', ' n', ' n\u00a0', '\tn']) is(`${lang} ${code}: ${JSON.stringify(x)}`, G.grade(item, put(x), { lang }), { ...SPACE, blank: k, detail: NEARLY });
    for (const x of ['m ', 'n n', 'n .']) is(`${lang} ${code}: ${JSON.stringify(x)}`, G.grade(item, put(x), { lang }), { ...WRONG, blank: k, detail: 'M' });
    is(`${lang} ${code}: a space in an exam`, G.grade(item, put('n '), { lang, exam: true }), { ...WRONG, detail: 'Saved.' });
  }
  is('an accepted text that ends in a space', G.grade(gap('f("[[1]]b")', [{ accept: ['a '], miss: 'M' }]), ['a'], cpp), { ...WRONG, detail: 'M' });
  const js = gap('[[1]] seat_count = [[2]]', [['const', 'let'], ['5']]);
  is('JavaScript gap', G.grade(js, ['let', '5'], { lang: 'javascript' }), OK);
  is('JavaScript `;` in the last gap', G.grade(js, ['const', '5;'], { lang: 'javascript' }), OK);
  // backticks round a plain text are a third kind of quote marks (red team, js_bx_02.a3)
  const day = { fmt: 'fill_gap', code: ['console.log([[1]])'], blanks: [{ accept: ["'Tue'", '"Tue"'] }] };
  for (const [x, ok] of [['`Tue`', true], [' `Tue` ', true], ['`Tue', false], ['`tue`', false], ['` Tue`', false], ['`T${1}`', false], ['x`Tue`', false],
    ['`Tue``', false], ['`Tue"', false], ['(`Tue`)', false]]) check(G.grade(day, x, { lang: 'javascript' }).ok === ok, 'JavaScript backticks: ' + x);
  for (const lang of ['python', 'cpp', 'rust']) check(!G.grade(day, '`Tue`', { lang }).ok, 'backticks are JavaScript only: ' + lang);
  is('backticks round a number are text', G.grade(js, ['let', '`5`'], { lang: 'javascript' }), { ...WRONG, blank: 2 });
  is('JavaScript `;` in the first gap', G.grade(js, ['const;', '5'], { lang: 'javascript' }), { ...WRONG, blank: 1 });
  is('JavaScript whole line', G.grade(js, ['let seat_count = 5;', ''], { lang: 'javascript' }), OK);
  is('JavaScript `;` before more code', G.grade(gap('f([[1]])', [['5']]), ['5;'], { lang: 'javascript' }), WRONG);
  is('an empty accepted text never makes an empty gap right', G.grade(gap('int x[[1]] = 5;', [['']]), [''], cpp), { ...NOT, code: 'blank' });
  is('a comment beside the gap', G.grade(gap("int a = [[1]]; // it's five", [['5']]), [' 5 '], cpp), OK);

  // In an exam nothing is compared while a gap is empty, so a try is never free.
  const exam = { lang: 'cpp', exam: true };
  const free = gap('[[1]] << "Wash bay free"[[2]]', [['std::cout'], [';']]);
  is('exam: a right line, gap 2 empty', G.grade(free, ['std::cout << "Wash bay free";', ''], exam), { ...NOT, code: 'blank', blank: 2 });
  is('exam: a wrong line, gap 2 empty', G.grade(free, ['std::cout >> "Wash bay free";', ''], exam), { ...NOT, code: 'blank', blank: 2 });
  is('exam: a right line in both gaps', G.grade(free, ['std::cout << "Wash bay free";', ';'], exam), { ...OK, detail: 'Saved.' });
  is('exam: a line in gap 2, gap 1 empty', G.grade(free, ['', 'std::cout << "Wash bay free";'], exam), { ...NOT, code: 'blank', blank: 1 });
  is('not in an exam: a right line fills the gaps', G.grade(free, ['std::cout << "Wash bay free";', ''], cpp), OK);
  // spot_mistake
  const spot = { fmt: 'spot_mistake', target: 'line', code: ['a', 'b', 'c'], answer: 3, whys: ['Y1', 'Y2', null] };
  for (const t of ['3', 'line 3', '#3', ' 3 ', 'Line 3', '3.', 'line #3']) is('spot ' + t, G.grade(spot, t, cpp), { ...OK, option: 2 });
  is('spot wrong', G.grade(spot, '1', cpp), { ...WRONG, option: 0, detail: 'Y1' });
  for (const t of ['4', '0', 'c', '33', '3 1', '-3', '3.0', 'line']) is('spot not an answer ' + t, G.grade(spot, t, cpp), { ...NOT, code: 'number' });
  const tok = { fmt: 'spot_mistake', target: 'token', code: ['int 5 = a;'], tokens: ['int', '5', '=', 'a', ';'], answer: 2, whys: ['Y1', null] };
  is('spot a piece', G.grade(tok, '2', cpp), OK);
  is('spot a piece, last', G.grade(tok, '5', cpp), WRONG);
  is('spot a piece, range', G.grade(tok, '6', cpp), { ...NOT, detail: 'Type the number of the piece, 1 to 5.' });

  // choose, with and without a shuffle
  for (const t of ['b', 'B', 'b)', 'b.', '(b)', '2']) is('choose ' + t, G.grade(OPTS, t, cpp), { ...OK, option: 1 });
  is('choose wrong', G.grade(OPTS, 'a', cpp), { ...WRONG, option: 0, detail: 'W0' });
  for (const t of ['e', '5', 'bb', '?', 'int a;', '02']) is('choose not an answer ' + t, G.grade(OPTS, t, cpp), { ...NOT, code: 'letter', detail: 'Type the letter, A to D.' });
  is('shuffled', G.grade(OPTS, 'd', { ...cpp, order: [3, 2, 0, 1] }), { ...OK, option: 1 });
  is('shuffled wrong', G.grade(OPTS, 'b', { ...cpp, order: [3, 2, 0, 1] }), { ...WRONG, option: 2, detail: 'W2' });
  is('shuffled by number', G.grade(OPTS, '4', { ...cpp, order: [3, 2, 0, 1] }), OK);
  for (const order of [[0, 1, 2], [0, 0, 1, 2], [1, 2, 3, 4], 'abcd']) is('bad order ' + order, G.grade(OPTS, 'b', { ...cpp, order }), { ...NOT, code: 'item' });
  const nums = { fmt: 'predict', options: [{ text: '3' }, { text: 'lift_count', ok: true }] };
  is('an option is a number', G.grade(nums, '2', cpp), { ...NOT, detail: 'Type the letter, A or B.' });
  is('an option is a number, exam', G.grade(nums, '2', { ...cpp, exam: true }), { ...NOT, detail: 'Type the letter, A or B.' });
  is('an option is a number: no text answers', G.grade(nums, 'lift_count', cpp), NOT);
  is('an option is a number: letters', G.grade(nums, 'b', cpp), OK);
  for (const texts of [['2 rows', '1 row', '3 rows'], ['1.0f', '1', '2.0'], ['Line 2', 'Line 1', 'line 3'], ['Row 2', 'Row 1', 'Row 3'], ['step #2', 'Gap: 1', 'No. 3'], ['"2"', '"1"', 'a'], ['$2', '-1', 'x'], ['.5', 'half', 'one']]) {
    for (const c of [cpp, { ...cpp, exam: true }]) for (const fmt of ['choose', 'predict']) {
      const it = { fmt, options: texts.map((text, i) => (i ? { text } : { text, ok: true })) };
      for (const typed of ['1', '2', '3', '2)', '(2)', '2.']) is(`${typed} at ${texts}`, G.grade(it, typed, c), { ...NOT, code: 'letter' });
      is(`a at ${texts}`, G.grade(it, 'a', c), OK);
    }
  }
  // `2` may mean the 2 inside a sentence: ask for the letter, whichever option holds it.
  for (const texts of [['It prints 2', 'It prints 1', 'It prints 3'], ['After line 2', 'After line 1', 'Never'], ['Row number 2', 'x', 'y'], ['Row (2)', 'x', 'y'], ['Row `2`', 'x', 'y'], ['Row-2', 'x', 'y'],
    ['It prints 2.', 'x', 'y'], ['It prints 2.0', 'x', 'y'], ['It is 2x faster', 'x', 'y'], ['x = 2;', 'x == 2;', 'y'], ['It stops at row 2', 'It shows row 1', 'y'], ['x', 'y', 'a[2]']]) {
    for (const c of [cpp, { ...cpp, exam: true }, { ...cpp, order: [2, 0, 1] }]) for (const fmt of ['choose', 'predict']) for (const typed of ['2', '2)', '(2)', '2.']) {
      is(`${typed} at ${texts}`, G.grade({ fmt, options: texts.map((text, i) => (i === 1 ? { text, ok: true } : { text })) }, typed, c), { ...NOT, code: 'letter', detail: 'Type the letter, A to C.' });
    }
    is(`b at ${texts}`, G.grade({ fmt: 'choose', options: texts.map((text, i) => (i === 1 ? { text, ok: true } : { text })) }, 'b', cpp), OK);
  }
  // A number no option holds is still the place in the list.
  for (const text of ['i32', 'x12', 'arr2', 'It prints 20', 'It prints 12', 'It prints 1.2', 'It prints 3']) is('2 beside ' + text, G.grade({ fmt: 'choose', options: [{ text }, { text: 'f64', ok: true }] }, '2', cpp), OK);
  const words = { fmt: 'predict', options: [{ text: 'OpenLate', ok: true }, { text: 'LateOpen', why: 'W' }] };
  is('predict by its text', G.grade(words, 'OpenLate', { ...cpp, order: [1, 0] }), { ...OK, option: 0 });
  is('predict by a wrong text', G.grade(words, 'LateOpen', cpp), { ...WRONG, option: 1 });
  is('predict by its text, other capitals', G.grade(words, 'openlate', cpp), NOT);

  // predict, typed
  const six = { fmt: 'predict', expect: '6', accept: ['six'], wrong: [{ input: ['7', '8'], say: 'S' }], miss: 'M' };
  for (const t of ['6', ' 6 ', 'six', '\u00a06']) is('predict ' + t, G.grade(six, t, cpp), OK);
  for (const [t, d] of [['7', 'S'], ['"8"', 'S'], ['6.0', 'M'], ['06', 'M'], ['5', 'M'], ['6 6', 'M']]) is('predict wrong ' + t, G.grade(six, t, cpp), { ...WRONG, detail: d });
  is('predict: inner spaces', G.grade({ fmt: 'predict', expect: 'level 6' }, 'level  6', cpp), WRONG);
  is('predict: 4 is not 4.0', G.grade({ fmt: 'predict', expect: '4.0' }, '4', cpp), WRONG);

  // device folding
  const FOLD = 'Correct.\nYour keyboard typed curly quotes; code needs straight ones. Fixed for you.';
  is('curly quotes', line('std::cout << "Hi";', 'std::cout << \u201CHi\u201D;', 'cpp'), { ...OK, detail: FOLD });
  is('curly quote in a wrong line', line('std::cout << "Hi";', 'std::cout << \u201CHi\u201D', 'cpp'), WRONG);
  is('special spaces', line('int a = 1;', 'int\u00a0a\u2003=\u200b1;\ufeff', 'cpp'), OK);
  is('a zero-width mark joins', line('int bay = 1;', 'int b\u200bay = 1;', 'cpp'), OK);
  for (const mark of ['\u202a', '\u202e', '\u2066', '\u2069', '\u200e', '\u061c']) {
    is('a direction mark at the end', line('int a = 1;', 'int a = 1;' + mark, 'cpp'), OK);
    is('a direction mark in front', line('int a = 1;', mark + 'int a = 1;', 'cpp'), OK);
    is('a direction mark hides no letter', line('int a = 1;', 'int b' + mark + ' = 1;', 'cpp'), { ...WRONG, detail: 'You typed `b`. The line has `a`.' });
    is('a direction mark never stands for a space', line('int a = 1;', 'int' + mark + 'a = 1;', 'cpp'), WRONG);
    is('a direction mark does not split a mark', line('a == b;', 'a =' + mark + ' = b;', 'cpp'), WRONG);
    is('only a direction mark', line('int a = 1;', mark, 'cpp'), { ...NOT, code: 'blank' });
  }
  is('a special space splits', line('int bay = 1;', 'int b\u00a0ay = 1;', 'cpp'), WRONG);
  is('long dash', line('a--;', 'a\u2014;', 'cpp'), { ...OK, detail: 'Correct.\nYour keyboard typed one long dash; code needs two short ones. Fixed for you.' });
  is('a dash the text really has', line('print("a \u2014 b")', 'print("a \u2014 b")', 'python'), { ...OK, detail: 'Correct.' });
  is('that text with two dashes', line('print("a \u2014 b")', 'print("a -- b")', 'python'), WRONG);
  is('no note in an exam', G.grade({ fmt: 'predict', expect: "it's" }, 'it\u2019s', { lang: 'cpp', exam: true }), { ...OK, detail: 'Saved.' });

  // not an answer
  for (const fmt of [two, OPTS, spot, six]) for (const t of ['', '   ', '\t', '\u00a0', null, undefined, {}, [], '\n']) is('blank ' + fmt.fmt, G.grade(fmt, t, cpp), { ...NOT, code: 'blank' });
  is('two instructions', line('int a = 1;', 'int a = 1;\nint b;', 'cpp'), WRONG);
  is('two lines in a gap', G.grade(seat, ['in\nt', '='], cpp), { ...NOT, code: 'lines', detail: 'One line at a time.' });
  // Shift+Enter: one instruction over several lines, where the language allows it.
  const LINES = { ...NOT, code: 'lines', detail: 'This belongs on one line. It did not count. Up brings it back.' };
  is('C++ over three lines', line('std::cout << "Hello, garage!";', 'std::cout\n  << "Hello, garage!"\n\n;', 'cpp'), OK);
  is('SQL over two lines', line('SELECT name FROM mechanics;', 'select name\r\nfrom mechanics;', 'sql'), OK);
  is('JavaScript over two lines', line('const door_count = 2', 'const door_count =\n  2', 'javascript'), OK);
  is('Rust over two lines', line('let door_count = 2;', 'let door_count\n= 2;', 'rust'), OK);
  is('a blank line in front', line('int a = 1;', '\n\nint a = 1;', 'cpp'), OK);
  is('a break inside a word', line('int bay = 1;', 'int b\nay = 1;', 'cpp'), WRONG);
  is('a break inside a mark', line('a == b;', 'a =\n= b;', 'cpp'), WRONG);
  is('a break inside a text', line('std::cout << "Hello, garage!";', 'std::cout << "Hello,\ngarage!";', 'cpp'), LINES);
  is('a break inside an SQL text', line("SELECT 'a b';", "SELECT 'a\nb';", 'sql'), LINES);
  is('a break behind a note', line('int a = 1;', 'int a // x\n= 1;', 'cpp'), LINES);
  is('a break in a # line', line('#include <iostream>', '#include\n<iostream>', 'cpp'), LINES);
  is('Python inside brackets', line("print('Hello, garage!')", "print(\n    'Hello, garage!'\n)", 'python'), OK);
  is('Python outside brackets', line('door_count = 2', 'door_count =\n2', 'python'), LINES);
  is('Python behind the brackets', line('print(a) + 1', 'print(a)\n+ 1', 'python'), LINES);
  is('a last line break is nothing', line('int a = 1;', 'int a = 1;\r\n', 'cpp'), OK);
  is('500 is fine', line('int a = 1;', 'x'.repeat(500), 'cpp'), WRONG);
  is('501 is long', line('int a = 1;', 'x'.repeat(501), 'cpp'), { ...NOT, code: 'long' });
  is('long in a gap', G.grade(seat, ['int', '='.repeat(501)], cpp), { ...NOT, code: 'long' });

  // exam: verdict only
  for (const [it, good, bad] of [[OPTS, 'b', 'a'], [spot, '3', '1'], [six, '6', '"6"'], [seat, ['int', '='], ['int', 'x']]]) {
    is('exam right', { x: JSON.stringify(G.grade({ ...it, why: 'WHY' }, good, { lang: 'cpp', exam: true, misses: 3 })) }, { x: '{"ok":true,"graded":true,"code":"ok","detail":"Saved."}' });
    is('exam wrong', { x: JSON.stringify(G.grade({ ...it, why: 'WHY' }, bad, { lang: 'cpp', exam: true, misses: 3 })) }, { x: '{"ok":false,"graded":true,"code":"wrong","detail":"Saved."}' });
  }

  // never throws, never accepts what it cannot check
  const broken = [null, undefined, 5, {}, { fmt: 'write', q: {} }, { fmt: 'toString' }, { fmt: 'type_along' }, { fmt: 'type_along', steps: [] }, { fmt: 'fill_gap' }, { fmt: 'fill_gap', code: ['x'], blanks: [{}] },
    { fmt: 'choose' }, { fmt: 'choose', options: [] }, { fmt: 'predict' }, { fmt: 'predict', options: null }, { fmt: 'spot_mistake' }, { fmt: 'spot_mistake', code: [] }];
  for (const it of broken) for (const input of ['a', '1', ['a'], null, 7, '', { a: 1 }]) for (const ctx of [undefined, null, {}, { lang: 'cpp' }, { lang: '__proto__' }, { order: 3 }]) {
    let r = null;
    try { r = G.grade(it, input, ctx); } catch (e) { r = { threw: String(e) }; }
    check(r && r.ok === false && typeof r.detail === 'string' && !r.threw, 'broken item: ' + JSON.stringify([it, input, ctx]), r);
  }
  check(line('x = 1', 'x = 1', 'go').ok && !line('x = 1', 'x  = 1', 'go').ok, 'an unknown language compares the text');
});

/* ------------------------------------------------------------ 5 feedback (E67) */
const BANNED = /\b(simply|obviously|easy|trivial|of course|incorrect|invalid|syntax|literal|expression|operator|parameter|argument|instantiate|stdout|token|string|just|wrong|oops)\b/i;
const builtIn = new Set();
section('feedback', () => {
  const T = [
    ['cpp', 'int a = 2;', 'Int a = 2;', 'You typed `Int`. The line has `int`: capital letters matter.'],
    ['cpp', 'int a = 2;', 'int a = 2', 'The `;` at the end is missing.'],
    ['cpp', 'int a = 2;', 'int a =', 'Your line stops early. After `=` comes `2`.'],
    ['cpp', 'int a = 2;', 'int a = 2;;', 'There is something extra at the end: `;`. Take it away.'],
    ['cpp', 'int a = 2;', 'int a 2;', 'The `=` before `2` is missing.'],
    ['cpp', 'int a = 2;', 'int the a = 2;', 'The `the` before `a` is extra. Take it away.'],
    ['cpp', 'int a = 2;', 'int b = 2;', 'You typed `b`. The line has `a`.'],
    ['cpp', 'int a_b = 2;', 'inta_b = 2;', 'You typed `inta_b`. The line has a space there: `int a_b`.'],
    ['cpp', 'x == y;', 'x = = y;', 'You typed `= =`. The line has `==`, with no space inside.'],
    ['cpp', 'f("a b");', 'f("a  b");', 'The text between the quote marks is different. Compare it letter by letter, spaces too.'],
    ['cpp', 'f("a b");', 'f("a b);', 'The text has no closing quote mark.'],
    ['python', "f('a')", 'f("a")', 'You used double quotes. Python takes both kinds, but this line has single ones. Copy the line as it is.'],
    ['javascript', 'f("a")', "f('a')", 'You used single quotes. JavaScript takes both kinds, but this line has double ones. Copy the line as it is.'],
    ['sql', "WHERE a = 'b'", 'WHERE a = "b"', 'The text between the quote marks is different. Compare it letter by letter, spaces too.'],
    ['python', '    f(x)', 'f(x)', 'This line starts with 4 spaces. Yours starts with none.'],
    ['python', '    f(x)', '  f(x)', 'This line starts with 4 spaces. Yours starts with 2.'],
    ['python', 'f(x)', '  f(x)', 'This line starts at the left edge. Take away the spaces in front.'],
  ];
  for (const [lang, target, input, want] of T) {
    const r = line(target, input, lang);
    builtIn.add(r.detail);
    check(!r.ok && r.detail === want, `text for ${input}`, r.detail);
  }
  const t = (item, input, ctx) => G.grade(item, input, { lang: 'cpp', ...ctx }).detail;
  const eq = (got, want, label) => { builtIn.add(got); check(got === want, label, got); };
  eq(t({ fmt: 'predict', expect: '6' }, '"6"'), 'Leave out the quote marks: only the text inside is printed.', 'quotes text');
  for (const lang of ['sql', 'cuda', 'hip']) eq(t({ fmt: 'predict', expect: '6' }, '"6"', { lang }), 'Leave out the quote marks: type only what stands inside them.', 'quotes text in ' + lang + ', which prints nothing');
  eq(t({ fmt: 'predict', expect: 'Oil' }, 'oil'), 'Nearly: check the capital letters.', 'capitals text');
  eq(t({ fmt: 'predict', expect: 'Oil', wrong: [{ input: 'oil', say: 'S' }] }, "'Oil'"), 'Leave out the quote marks: only the text inside is printed.', 'quotes come before wrong');
  eq(t(OPTS, 'd'), 'Not that one. Read the question once more.', 'an option with no why');
  eq(t({ fmt: 'type_along', coach: [['^x', 'C1'], ['x', 'C2']], miss: 'M', steps: [{ line: 'a' }] }, 'xx'), 'C1', 'first coach text');
  eq(t({ fmt: 'type_along', coach: [['^x', 'C1'], ['x', 'C2']], miss: 'M', steps: [{ line: 'a' }] }, 'bx'), 'C2', 'second coach text');
  eq(t({ fmt: 'type_along', coach: [['^x', 'C1'], ['(', 'C2']], miss: 'M', steps: [{ line: 'a' }] }, 'b'), 'You typed `b`. The line has `a`.', 'the first difference when no coach text fits');
  eq(t({ fmt: 'type_along', miss: 'M', steps: [{ line: 'a' }] }, 'b', { lang: 'go' }), 'M', 'miss when no difference can be named');
  eq(t({ fmt: 'type_along', miss: 'M', steps: [{ line: 'x = "a b' }] }, 'x  =  "a b'), 'M', 'miss when the pieces are the same');
  eq(t({ fmt: 'type_along', steps: [{ line: 'a' }] }, 'b', { lang: 'go' }), 'Compare your line with the one above, one piece at a time, from the left.', 'the last resort without a miss');
  eq(t({ fmt: 'type_along', coach: [['\u201C', 'C1']], miss: 'M', steps: [{ line: '"a"' }] }, '\u201Cb"'), 'The text between the quote marks is different. Compare it letter by letter, spaces too.', 'coach reads the text that was graded');
  check(G.coachText({ coach: [['\u201C', 'C1']] }, '\u201C') === 'C1', 'coachText reads the text it is given (write items)');
  for (const lang of ['constructor', 'toString', '__proto__', 'hasOwnProperty', '', undefined, null]) check(JSON.stringify(G.problems('a', lang)) === '["language"]', `problems knows no language ${lang}`);
  for (const x of [undefined, null, 5, {}, []]) check(G.coachText({ coach: [['', 'C']], miss: 'M' }, x) === 'M', 'coachText without a text');
  check(G.coachText(undefined, 'x') === '' && G.coachText(null, null) === '', 'coachText without an item');
  check(G.coachText({}, 'x') === '' && G.coachText({ coach: [['x', 'C']], miss: 'M' }, 'x'.repeat(501)) === 'M', 'coachText without a match');
  // the second miss names `show`; the first and the right answer do not
  const SHOW = 'Type `show` to see the answer.';
  for (const it of [OPTS, { fmt: 'spot_mistake', code: ['a', 'b'], answer: 2 }, { fmt: 'type_along', steps: [{ line: '9' }] }]) {
    const bad = it.fmt === 'type_along' ? '8' : '1';
    check(!t(it, bad).includes(SHOW) && !t(it, bad, { misses: 0 }).includes(SHOW), 'no show line on the first miss');
    check(t(it, bad, { misses: 1 }).endsWith('\n' + SHOW) && t(it, bad, { misses: 4 }).endsWith('\n' + SHOW), 'show line from the second miss');
    check(!t(it, it.fmt === 'type_along' ? '9' : '2', { misses: 4 }).includes(SHOW), 'no show line when right');
    check(!t(it, '', { misses: 4 }).includes(SHOW), 'no show line when not graded');
  }
  // what the learner typed is echoed without control characters, and cut
  const echo = line('a', '\x1b[31m\x07' + 'b'.repeat(90), 'cpp').detail;
  check(!/[\x00-\x09\x0b-\x1f]/.test(echo) && echo.length < 220, 'echo is clean', echo);
  for (const d of [line('a', '', 'cpp'), line('a', 'a\nb', 'cpp'), line('a', 'a'.repeat(501), 'cpp'), G.grade(null, 'x'), G.grade(OPTS, 'z'), G.grade(gap('[[1]]', [['a']]), [''], { lang: 'cpp' }), G.grade(gap('[[1]]', [['a']]), ['b'], { lang: 'cpp' }),
    G.grade(gap('"[[1]]"', [{ accept: ['a'], raw: true }]), [' a'], { lang: 'cpp' }), G.grade(gap('[[1]] a', [['b']]), [' b'], { lang: 'python' }), G.grade({ fmt: 'predict', expect: 'a' }, 'b')]) builtIn.add(d.detail);
  for (const s of builtIn) check(!BANNED.test(s.replace(/`[^`]*`/g, '')), 'no word that 7.3 bans', s);
});

/* ------------------------------------------------------------ 6 items */
const PREFIX = { py: 'python', sql: 'sql', js: 'javascript', rs: 'rust', cpp: 'cpp', cuda: 'cuda', hip: 'hip' };
const langOf = (id) => PREFIX[id.split('_')[0]];
const LEARNING = fs.readFileSync(path.join(REPO, 'docs', 'v5', 'LEARNING.md'), 'utf8').replace(/\r\n?/g, '\n');
function allItems() {
  const out = [];
  for (const m of LEARNING.matchAll(/^```json\n([\s\S]*?)^```$/gm)) {
    if (!/"id": "cpp_b[xe]/.test(m[1])) continue;
    for (const it of [].concat(JSON.parse(m[1]))) out.push({ from: 'LEARNING.md', it });
  }
  for (const root of ['tests/fixtures/beginner', 'src/content/beginner']) {
    const dir = path.join(REPO, root);
    for (const track of fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []) for (const file of ['items.json', 'exam.json']) {
      const f = path.join(dir, track, file);
      if (fs.existsSync(f)) for (const it of JSON.parse(fs.readFileSync(f, 'utf8')).items || []) out.push({ from: `${root}/${track}/${file}`, it });
    }
  }
  return out;
}
const ITEMS = allItems();
// The fixture is what build.py lints, LEARNING.md is what this file and the authors read.
section('fixture', () => {
  const spec = new Map(ITEMS.filter((x) => x.from === 'LEARNING.md').map((x) => [x.it.id, JSON.stringify(x.it)]));
  const copies = ITEMS.filter((x) => x.from.startsWith('tests/fixtures/beginner/cpp/'));
  check(copies.length === spec.size, 'the C++ fixture has every item of LEARNING.md', copies.length);
  for (const { it } of copies) check(JSON.stringify(it) === spec.get(it.id), `${it.id} is the same in the fixture and in LEARNING.md`);
  // What learners get: the same ten items, four pages and first twelve questions. Pages may add colour tags.
  const real = ITEMS.filter((x) => x.from.startsWith('src/content/beginner/cpp/') && spec.has(x.it.id));
  check(real.length === spec.size, 'the C++ tier has every item of LEARNING.md', real.length);
  for (const { it } of real) check(JSON.stringify(it) === spec.get(it.id), `${it.id} is the same in src/content and in LEARNING.md`);
  const bare = (s) => s.replace(/\r\n?/g, '\n').replace(/<<\/?(?:bold|amber|teal|green|blue|purple|red|dim)>>/g, '').trim();
  const pages = [...LEARNING.matchAll(/^```text\n(# [\s\S]*?)^```$/gm)].map((m) => bare(m[1]));
  check(pages.length === 4, '4 pages in LEARNING.md', pages.length);
  for (const root of ['tests/fixtures/beginner/cpp', 'src/content/beginner/cpp']) pages.forEach((text, k) => {
    check(bare(fs.readFileSync(path.join(REPO, root, `page-${k + 1}.md`), 'utf8')) === text, `${root}/page-${k + 1}.md is the page of LEARNING.md`);
  });
});
// Is `answer` in `text` as whole words? The rule of E67's acceptance check.
function states(text, answer) {
  const words = (s) => String(s).match(/[A-Za-z0-9_$]+|[^\sA-Za-z0-9_$]/g) || [];
  const t = words(text), a = words(answer);
  if (!a.length) return false;
  return t.some((x, i) => a.every((y, j) => t[i + j] === y));
}
const combos = (lists) => lists.reduce((acc, l) => acc.flatMap((c) => l.map((x) => [...c, x])), [[]]);
// `show` gives the answer to a learner who gave up: its text praises nobody (chunk 8 adversarial n4).
section('show', () => {
  const PRAISE = /^(Yes|Good|Right|Exactly|Correct|Well done|Nice)\b|^You (wrote|made|read)\b|with no help/;
  for (const { from, it } of ITEMS) if (it.why && from.startsWith('src/')) {
    const t = G.shownWhy(it);
    check(t.length > 20 && !PRAISE.test(t), `${it.id}: show says ${JSON.stringify(t.slice(0, 60))}`);
  }
  check(G.shownWhy({ why: 'Yes, 4 times 128. Blocks times threads.' }) === '4 times 128. Blocks times threads.', 'show: "Yes," goes', G.shownWhy({ why: 'Yes, 4 times 128. Blocks times threads.' }));
  check(G.shownWhy({ why: 'Good eye. line 2 has no semicolon.' }) === 'Line 2 has no semicolon.', 'show: "Good eye." goes and the next word starts big');
  check(G.shownWhy({ why: 'You wrote a kernel from a plain sentence, with no help. The next tier starts here.' }) === 'The next tier starts here.', 'show: "with no help" goes');
  check(G.shownWhy({ why: 'Yesterday the row held 3.' }) === 'Yesterday the row held 3.', 'show: a word that starts with Yes stays');
  check(G.shownWhy({}) === '' && G.shownWhy(null) === '', 'show: no why, no text');
});
section('items', () => {
  const tier = ITEMS.filter((x) => x.from === 'LEARNING.md');
  check(tier.length === 22, '10 tier items and 12 exam items in LEARNING.md', tier.length);
  const GARBAGE = ['x', 'foo', '0', '99', 'A', 'int', '=', ';', '"', '()', 'show', '-', '/*', 'null', 'one two'];
  let authored = 0;
  for (const { from, it } of ITEMS) {
    const lang = langOf(it.id), exam = /_bx_/.test(it.id), ctx = { lang }, label = `${it.id} (${from})`;
    const right = (input, c, what) => { const r = G.grade(it, input, { ...ctx, ...c }); check(r.ok && r.graded, `${label}: ${what} is right`, [input, r]); };
    // Refused, and the text does not state the answer unless an author wrote it there.
    const wrong = (input, answers, c, what) => {
      const r = G.grade(it, input, { ...ctx, ...c });
      check(!r.ok, `${label}: ${what} is REFUSED`, [input, r]);
      check(!/undefined|\[object/.test(r.detail), `${label}: text`, r);
      if (!r.graded || !answers) return;
      const said = JSON.stringify([it.miss, it.wrong, it.whys, (it.options || []).map((o) => o.why), (it.blanks || []).map((b) => [b.miss, b.wrong])]);
      const own = said.includes(JSON.stringify(r.detail).slice(1, -1));
      for (const a of answers) if (states(r.detail, a)) {
        if (own) { authored++; notes.push(`${it.id}: the text for ${JSON.stringify(input)} holds the answer ${JSON.stringify(a)}: ${r.detail}`); }
        else check(false, `${label}: the engine's text states the answer ${a}`, r.detail);
      }
      if (!exam) return;
      const e = G.grade(it, input, { ...ctx, ...c, exam: true });
      check(e.detail === 'Saved.' && e.blank === undefined && e.option === undefined, `${label}: the exam says nothing`, e);
    };
    if (it.fmt === 'type_along') {
      it.steps.forEach((s, step) => {
        check(G.problems(s.line, lang).length === 0, `${label}: E66`, G.problems(s.line, lang));
        check(s.line.length <= 37, `${label}: line length`);
        right(s.line, { step }, 'its own line');
        for (const g of GARBAGE) if (g !== s.line) wrong(g, null, { step }, 'garbage');
      });
    } else if (it.fmt === 'fill_gap') {
      const sets = it.sets || combos(it.blanks.map((b) => b.accept));
      const every = it.blanks.map((b, k) => [...new Set(sets.map((s) => s[k]))]);
      it.blanks.forEach((b, k) => { if (!b.raw) for (const a of every[k]) check(G.problems(a, lang).length === 0, `${label}: E66 gap ${k + 1}`, G.problems(a, lang)); });
      check(it.code.join('').match(G.MARKER).length === it.blanks.length, `${label}: a marker per gap`);
      for (const s of sets) {
        right(s, {}, 'its own answer');
        for (const l of it.code.filter((x) => x.match(G.MARKER))) {
          const whole = l.replace(G.MARKER, (m, d) => s[d - 1]);
          right(s.map((v, k) => (l.includes(`[[${k + 1}]]`) ? whole : v)), {}, 'the whole line');
        }
        it.blanks.forEach((b, k) => {
          const bad = [].concat(...(b.wrong || []).map((w) => w.input), GARBAGE, every[k].map((a) => a.toUpperCase()), every[k].map((a) => a + a), every[k].map((a) => 'x' + a));
          for (const x of bad) {
            const good = every[k].some((a) => a === x || (lang === 'sql' && !b.raw && a.toLowerCase() === x.toLowerCase()));
            if (!good && x.trim()) wrong(s.map((v, j) => (j === k ? x : v)), every[k], {}, `gap ${k + 1}`);
          }
          for (const w of b.wrong || []) for (const x of [].concat(w.input)) {
            check(G.grade(it, s.map((v, j) => (j === k ? x : v)), ctx).detail === w.say, `${label}: gap ${k + 1} ${x} gets its own text`);
          }
        });
      }
    } else if (it.options) {
      const n = it.options.length, answer = it.options.findIndex((o) => o.ok);
      check(it.options.filter((o) => o.ok === true).length === 1, `${label}: one right option`);
      for (let s = 0; s < n; s++) {
        const order = it.options.map((o, i) => (i + s) % n);
        order.forEach((o, at) => {
          const letter = String.fromCharCode(65 + at);
          if (o === answer) right(letter, { order }, 'its own option');
          else wrong(letter, [it.options[answer].text], { order }, 'option ' + letter);
          if (o !== answer && !exam) check(G.grade(it, letter, { ...ctx, order }).detail === it.options[o].why, `${label}: option ${o} gets its own text`);
        });
      }
    } else if (it.fmt === 'predict') {
      const answers = [it.expect, ...(it.accept || [])];
      for (const a of answers) right(a, {}, 'its own answer');
      for (const x of [].concat(...(it.wrong || []).map((w) => w.input), GARBAGE, answers.map((a) => a + '0'), answers.map((a) => `"${a}"`), answers.map((a) => ' ' + a + ' ' + a))) if (!answers.includes(x)) wrong(x, answers, {}, 'typed');
      for (const w of it.wrong || []) for (const x of [].concat(w.input)) check(G.grade(it, x, ctx).detail === w.say, `${label}: ${x} gets its own text`);
    } else if (it.fmt === 'spot_mistake') {
      const n = (it.target === 'token' ? it.tokens : it.code).length;
      for (let k = 1; k <= n; k++) {
        if (k === it.answer) { right(String(k), {}, 'its own line'); continue; }
        wrong(String(k), [it.fix, 'line ' + it.answer], {}, 'line ' + k);
        if (!exam) check(G.grade(it, String(k), ctx).detail === it.whys[k - 1], `${label}: line ${k} gets its own text`);
      }
    } else {
      check(it.fmt === 'write' && G.grade(it, 'x', ctx).graded === false, `${label}: write is not graded here`);
    }
    if (it.why && it.fmt !== 'write' && !exam) check(it.why.split('\n').every((w) => !/^Correct/.test(w)), `${label}: why does not repeat "Correct."`);
  }
  // E65: an exam gives no verdict on one gap while another is empty.
  for (const { it } of ITEMS.filter((x) => x.it.fmt === 'fill_gap' && x.it.blanks.length > 1)) {
    const own = it.sets ? it.sets[0] : it.blanks.map((b) => b.accept[0]);
    const whole = it.code.find((l) => l.includes('[[1]]')).replace(G.MARKER, (m, d) => own[d - 1]);
    for (let k = 0; k < own.length; k++) for (const empty of ['', ' ', '\u00a0', '\u200b', '\u202e', undefined, null]) {
      const shown = [own, own.map(() => 'zz'), own.map(() => whole)].map((v) => JSON.stringify(G.grade(it, v.map((x, j) => (j === k ? empty : x)), { lang: langOf(it.id), exam: true })));
      check(new Set(shown).size === 1 && JSON.parse(shown[0]).code === 'blank', `${it.id}: an empty gap ${k + 1} tells nothing in an exam`, shown);
    }
  }
  sections.push(`items: ${ITEMS.length} from ${[...new Set(ITEMS.map((x) => x.from))].join(', ')}; ${authored} authored texts hold an answer (listed with --verbose)`);
});

/* ------------------------------------------------------------ 7 coach texts */
section('coach', () => {
  const byId = Object.fromEntries(ITEMS.filter((x) => x.from === 'LEARNING.md').map((x) => [x.it.id, x.it]));
  const ten = byId.cpp_beg_10;
  const { CppEngine } = loadPatternEngines(tpl);
  // LEARNING.md 2.12, row by row
  const part = LEARNING.slice(LEARNING.indexOf('### 2.12'), LEARNING.indexOf('## 3. The other six tracks'));
  const rows = [...part.matchAll(/^\| `(.+?)` \| (.+?) \|$/gm)].map((m) => [m[1].replace(/\\n/g, '\n'), m[2].replace(/^\(else\) /, '')]);
  check(rows.length >= 39, 'rows of 2.12', rows.length);
  for (const [typed, want] of rows) {
    check(!CppEngine.grade(typed, ten.q).ok, `2.12: ${typed} is refused`);
    check(G.coachText(ten, typed) === want, `2.12: ${typed}`, G.coachText(ten, typed));
  }
  for (const m of part.slice(0, part.indexOf('| Typed')).split('Accepted:')[1].split('The engine also')[0].matchAll(/`(.+?)`/g)) check(CppEngine.grade(m[1], ten.q).ok, `2.12 accepted: ${m[1]}`);

  // Item 4: "write a plain digit" only when there is none.
  for (const [typed, plain] of [['int door_count = two;', true], ['int door_count =Two;', true], ['int door_count = "2";', true], ['int two_count = 2;', false], ['int door_count = 2; // two', false]]) {
    const got = G.coachText(byId.cpp_beg_04, typed);
    check(got.startsWith('Write the number as a plain digit') === plain, `item 4: ${typed}`, got);
  }

  // L-17, L-19: the first core question is item 10 with another name and value, and item 10 takes each of its spellings.
  const first = loadTrackQuestions(tpl, 'cpp').introductory[0], as = (t, ...pairs) => pairs.reduce((x, [from, to]) => x.replace(new RegExp(`\\b${from}\\b`, 'g'), to), t);
  check(first.id === 'cpp_intro_01' && as(ten.q.assertion.structure, ['tire_count', 'bay_count'], ['8', '4']) === first.assertion.structure, 'L-17: item 10 leads to cpp_intro_01', first.assertion.structure);
  check(first.qa.accept.length >= 6, 'L-19: 6 spellings', first.qa.accept.length);
  for (const x of first.qa.accept) check(CppEngine.grade(as(x, ['bay_count', 'tire_count'], ['4', '8']), ten.q).ok, `L-19: item 10 accepts ${x}, renamed`);

  // L-48: [item, a text that says a part is right, near misses with the text each must get]
  const c1 = Object.fromEntries(byId.cpp_beg_01.coach), c4 = Object.fromEntries(byId.cpp_beg_04.coach);
  const say = (item, start) => { const s = [...item.coach.map((c) => c[1]), item.miss].find((x) => x.startsWith(start)); if (!s) throw new Error('no text: ' + start); return s; };
  const one = byId.cpp_beg_01, four = byId.cpp_beg_04;
  const TEXT = 'The text between the quote marks is different. Compare it letter by letter, spaces too.', typed = (a, b) => `You typed \`${a}\`. The line has \`${b}\`.`;
  const NEAR = [
    [one, 'Good, that is the right word.', [['coutt << "Hello, garage!";', typed('coutt', 'std')], ['count << "Hello, garage!";', typed('count', 'std')], ['Cout << "Hello, garage!";', say(one, 'Small letters')], ['std:cout << "Hello, garage!";', say(one, 'Two colons')], ['std::cut << "Hello, garage!";', typed('cut', 'cout')], ['out << "Hello, garage!";', typed('out', 'std')]]],
    [one, 'Everything is right', [['std::cout "Hello, garage!"', say(one, 'The two arrows')], ['std::cout << "Hello, Garage!"', TEXT], ['std::cout << "Hello garage!"', TEXT], ['std::cout << "Hello, garage!', say(one, 'The text has no closing')], ['std::cout << Hello, garage!"', say(one, 'The text has no opening')], ['std::cout < "Hello, garage!"', say(one, 'One arrow')], ['std::cout >> "Hello, garage!"', say(one, 'The arrows point')]]],
    [four, 'Everything is there', [['door_count = 2', 'The `int` before `door_count` is missing.'], ['int door_count 2', 'The `=` before `2` is missing.'], ['int doorcount = 2', typed('doorcount', 'door_count')], ['int door_count = 3', typed('3', '2')], ['int door count = 2', say(four, 'A name is one word')], ['int door_count == 2', say(four, 'Just one =')], ['int door_count = 22', typed('22', '2')]]],
    [ten, 'Good, that is what a full program', [['int domain(8);', say(ten, 'Check the name')], ['int tire_main = 8;', say(ten, 'Check the name')], ['main = 8;', ten.miss], ['int main = 8;', say(ten, 'Check the name')], ['remain(8);', ten.miss]]],
    [ten, 'Your first line is right.', [['int tire_count = 4;\nint x;', say(ten, 'The shape is right')], ['int tire_counts = 8;\nx', say(ten, 'Check the name')], ['int tire_count = 8\nx', ten.miss], ['Int tire_count = 8;\nx', say(ten, 'The line starts')], ['int tire_count == 8;\nx', say(ten, 'One = is enough')], ['int tire_count = 80;\nx', say(ten, 'The shape is right')]]],
    [ten, 'The name and the value are right.', [['tire_count = 4;', say(ten, 'The box does not exist yet, so start the line with its type. Then')], ['tire_counts = 8;', ten.miss], ['tire_count = 80;', say(ten, 'The box does not exist yet, so start the line with its type. Then')], ['Tire_count = 8;', ten.miss], ['tire_count 8;', say(ten, 'The type comes first')], ['tire_count = 8.0;', say(ten, 'The box does not exist yet, so start the line with its type. Then')]]],
    [ten, 'The shape is right.', [['int tire_count 4;', say(ten, 'The sign that puts')], ['int tire_count: 4;', say(ten, 'Good order')], ['int tire_count;', say(ten, 'You made the box')], ['double tire_count = 4;', say(ten, 'That is a real type')], ['int tire_count == 4;', say(ten, 'One = is enough')], ['int tires = 4;', say(ten, 'Check the name')],
      ["int tire_count = '8';", say(ten, '8 is a number')], ["int tire_count = '6';", say(ten, 'No quote marks')], ['int tire_count = 6', ten.miss], ["int tire_count = 8';", say(ten, '8 is a number')], ['int tire_count = {8;', ten.miss], ['int tire_count = (8;', ten.miss], ['int tire_count = [8];', ten.miss], ['int tire_count = #8;', ten.miss],
      ['int tire_count = = 8;', ten.miss], ['int tire_count =, 8;', ten.miss], ['int tire_count = 8 8;', ten.miss], ['int tire_count = int 8;', ten.miss], ['string tire_count = 6;', ten.miss], ['cout tire_count = 6;', ten.miss]]],
    [ten, 'The type is in the right place.', [['Int = 8;', say(ten, 'The line starts')], ['integer = 8;', say(ten, 'The line starts')], ['int x = 8;', say(ten, 'Check the name')], ['int 8 = x;', say(ten, 'The box goes')], ['= 8;', ten.miss]]],
  ];
  for (const [item, start, near] of NEAR) {
    const text = say(item, start);
    if (item === ten) for (const [input] of near) check(!CppEngine.grade(input, ten.q).ok, `L-48: ${input} is refused`);
    check(near.length >= 5, `L-48: 5 near misses for "${start}"`);
    for (const [input, want] of near) {
      const got = item.fmt === 'write' ? G.coachText(item, input) : G.grade(item, input, { lang: 'cpp' }).detail;
      check(got === want && got !== text, `L-48: ${input}   must not get "${start}"`, got);
    }
  }
  // A text that names the wrong mark is as false as praise: [item, a text, input that must not get it].
  const eight = byId.cpp_beg_08, py = Object.fromEntries(ITEMS.filter((x) => /^py_beg/.test(x.it.id)).map((x) => [x.it.id, x.it])), pyOne = py.py_beg_01;
  for (const [item, start, inputs] of [
    [one, 'The text has no opening', ['std::cout <<< "Hello, garage!";', 'std::cout << << "Hello, garage!";', 'std::cout << ("Hello, garage!");', 'std::cout << std::endl << "Hello, garage!";', 'std::cout << the "Hello, garage!";', 'std::cout << Hello, "garage!";']],
    [pyOne, 'Text needs quote marks.', ['print()', 'print( )']], [pyOne, 'The text has no opening', ["print()'Hello, garage!'", "print(Hello, 'garage!')"]],
    [ten, 'Everything after //', ['// tires\nint tire_count = 6;']],
  ]) {
    const text = say(item, start);
    for (const input of inputs) { const got = item.fmt === 'write' ? G.coachText(item, input) : G.grade(item, input, { lang: langOf(item.id) }).detail; check(got && got !== text, `L-48: ${input}   must not get "${start}"`, got); }
  }
  check(G.grade(one, 'std::cout << Hello, garage!";', { lang: 'cpp' }).detail === say(one, 'The text has no opening'), 'the slip itself still gets its text');
  // The right result in another dress is not told to start over.
  for (const [item, inputs] of [[eight, ['cars = 6;', 'cars=6;', '6 cars', '6;', '2,5,6', 'error', 'nothing']], [py.py_beg_08, ['cars: 6', 'cars 6', '6;', '2,5,6']]])
    for (const input of inputs) { const r = G.grade(item, input, { lang: langOf(item.id) }); check(!r.ok && r.detail !== item.miss, `${item.id}: ${input} gets a text of its own`, r.detail); }
  // no such text without its near misses
  const praise = /\b(is|are) right\b|Everything is|Good, that is|in the right place/;
  for (const it of [one, four, ten]) for (const [, s] of it.coach) if (praise.test(s)) check(NEAR.some(([i, start]) => i === it && s.startsWith(start)), `L-48: near misses for "${s}"`);
  check(Object.keys(c1).length === one.coach.length && Object.keys(c4).length === four.coach.length, 'coach rules are distinct');
});

/* ------------------------------------------------------------ 8 fuzz */
// Lines cut into tokens by hand (two spaces between them), so the expected
// verdicts do not come from the engine's own lexer.
const TOKENS = {
  cpp: [['int door_count = 2;', 'int  door_count  =  2  ;'], ['std::cout << "Hello, garage!";', 'std  ::  cout  <<  "Hello, garage!"  ;'], ['cars = cars + 1;', 'cars  =  cars  +  1  ;'],
    ['if (a >= 1.5f && b != c) { ++d; }', 'if  (  a  >=  1.5f  &&  b  !=  c  )  {  ++  d  ;  }'], ['auto p = std::make_unique<int>(7);', 'auto  p  =  std  ::  make_unique  <  int  >  (  7  )  ;'], ['v[i] += w->n * 2;', 'v  [  i  ]  +=  w  ->  n  *  2  ;']],
  cuda: [['__global__ void warm_up() {}', '__global__  void  warm_up  (  )  {  }'], ['wash<<<4, 128>>>(out, n);', 'wash  <<<  4  ,  128  >>>  (  out  ,  n  )  ;'], ['int spot = blockIdx.x * blockDim.x', 'int  spot  =  blockIdx  .  x  *  blockDim  .  x'], ['out[0] = 1.5f;', 'out  [  0  ]  =  1.5f  ;']],
  hip: [['__global__ void park(int* slots) {}', '__global__  void  park  (  int  *  slots  )  {  }'], ['float first = temps[0]; }', 'float  first  =  temps  [  0  ]  ;  }'], ['HIP_CHECK(hipFree(p));', 'HIP_CHECK  (  hipFree  (  p  )  )  ;']],
  python: [['door_count = 2', 'door_count  =  2'], ["print('Hello, garage!')", "print  (  'Hello, garage!'  )"], ['    total += prices[i] ** 2', 'total  +=  prices  [  i  ]  **  2'], ['x = [n for n in range(3) if n != 1]', 'x  =  [  n  for  n  in  range  (  3  )  if  n  !=  1  ]'], ['print(f"{n:.2f} left", end="")', 'print  (  f"{n:.2f} left"  ,  end  =  ""  )'], ['def add(a: int) -> int:', 'def  add  (  a  :  int  )  ->  int  :']],
  sql: [['SELECT name FROM mechanics;', 'SELECT  name  FROM  mechanics  ;'], ["SELECT * FROM t WHERE a = 'Al' AND b >= 2;", "SELECT  *  FROM  t  WHERE  a  =  'Al'  AND  b  >=  2  ;"], ["SELECT COUNT(*) AS n FROM t WHERE c <> 'It''s';", "SELECT  COUNT  (  *  )  AS  n  FROM  t  WHERE  c  <>  'It''s'  ;"]],
  javascript: [["console.log('Hello, garage!')", "console  .  log  (  'Hello, garage!'  )"], ['const door_count = 2', 'const  door_count  =  2'], ['const f = (a, b) => a === b || a >= 0.5', 'const  f  =  (  a  ,  b  )  =>  a  ===  b  ||  a  >=  0.5'], ['let o = { ...p, n: xs[0]?.id ?? 1 }', 'let  o  =  {  ...  p  ,  n  :  xs  [  0  ]  ?.  id  ??  1  }']],
  rust: [['println!("bays: {}", bays);', 'println  !  (  "bays: {}"  ,  bays  )  ;'], ['let mut fuel: i32 = 10;', 'let  mut  fuel  :  i32  =  10  ;'], ['for i in 0..n { s += &v[i]; }', 'for  i  in  0  ..  n  {  s  +=  &  v  [  i  ]  ;  }'], ["fn f<'a>(s: &'a str) -> char { 'x' }", "fn  f  <  'a  >  (  s  :  &  'a  str  )  ->  char  {  'x'  }"]],
};
section('fuzz', () => {
  let seed = 0x5eed;
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = (n) => Math.floor(rnd() * n), pick = (a) => a[int(a.length)];
  const squeeze = (s) => s.replace(/\s/g, '');
  // Two tokens may touch only when one is a word or number and the other a bracket, comma or the like.
  const word = /[\w$"'.]/, safe = /^[()[\]{},;]$/;
  const mayTouch = (a, b) => { const x = a[a.length - 1], y = b[0]; return (safe.test(x) && !/["']/.test(y)) || (safe.test(y) && !/["']/.test(x)) || (safe.test(x) && /["']/.test(y)) || (/["']/.test(x) && safe.test(y)); };
  const blanks = () => ' '.repeat(1 + int(3));
  const render = (toks) => toks.map((t, i) => (i && !(mayTouch(toks[i - 1], t) && rnd() < 0.5) ? (rnd() < 0.1 ? '\t' : blanks()) : '') + t).join('');
  const count = { accept: 0, reject: 0 };
  const runs = 1000;
  for (const lang of LANGS) for (const [target, cut] of TOKENS[lang]) {
    const toks = cut.split(/ {2}/), lead = lang === 'python' ? /^ */.exec(target)[0] : '';
    check(squeeze(target) === squeeze(cut), `fuzz: ${target} is cut right`);
    const key = (t) => (lang === 'sql' && /^\w+$/.test(t) ? t.toLowerCase() : t);
    const sameList = (a, b) => a.length === b.length && a.every((t, i) => key(t) === key(b[i]));
    for (let n = 0; n < runs; n++) {
      const kind = pick(['space', 'space', 'delete', 'double', 'swap', 'case', 'split', 'join', 'letter']);
      let input = null, list = toks.slice(), want = false;
      const i = int(toks.length), t = toks[i];
      if (kind === 'space') { input = render(toks); want = true; }
      else if (kind === 'delete') list.splice(i, 1);
      else if (kind === 'double') list.splice(i, 0, t);
      else if (kind === 'swap') { const j = int(toks.length); [list[i], list[j]] = [list[j], list[i]]; }
      else if (kind === 'case') list[i] = rnd() < 0.5 ? t.toUpperCase() : t.replace(/[a-zA-Z]/, (c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase()));
      else if (kind === 'letter') { const k = int(t.length); list[i] = t.slice(0, k) + pick([...'aZ_0;=(."\'+/#\\ \u00e9`']) + t.slice(k + 1); }
      else if (kind === 'split') { if (t.length < 2) continue; const k = 1 + int(t.length - 1); list[i] = t.slice(0, k) + ' ' + t.slice(k); }
      else if (kind === 'join') { if (!i || !/[\w$]$/.test(toks[i - 1]) || !/^[\w$]/.test(t)) continue; list.splice(i - 1, 2, toks[i - 1] + t); }
      if (input === null) {
        want = sameList(list, toks);
        input = list.map((x, k) => (k ? ' ' : '') + x).join('');
        // one JavaScript `;` at the end is optional, and a letter turned into a blank only moves spaces
        if (lang === 'javascript' && /;\s*$/.test(input)) continue;
        if (kind === 'letter' && sameList(input.trim().split(/\s+/), cut.trim().split(/\s+/))) continue;
      }
      const r = line(target, lead + input, lang);
      if (!input.trim()) continue;
      count[want ? 'accept' : 'reject']++;
      check(r.ok === want, `fuzz ${kind} ${want ? 'accept' : 'REFUSE'} ${lang}: ${lead + input}   for   ${target}`, r.detail);
    }
  }
  check(count.accept + count.reject >= 20000 && count.reject >= 10000, 'fuzz size', count);
  // the same through fill_gap: a typed gap is right only when it is an accepted text up to spaces
  const pool = [...'ab1_.;:=<>+-*/"\'()[] \\n', 'int', '<<', '\\n', 'std', '==', 'Bay_Total', '30'];
  let gaps = 0;
  for (const { it } of ITEMS.filter((x) => x.it.fmt === 'fill_gap' && !x.it.sets)) {
    const own = it.blanks.map((b) => b.accept[0]);
    for (let n = 0; n < 400; n++) {
      const k = int(own.length), b = it.blanks[k], x = Array.from({ length: 1 + int(4) }, () => pick(pool)).join('');
      if (!x.trim()) continue;
      const l = it.code.find((c) => c.includes(`[[${k + 1}]]`)).replace(G.MARKER, (m, d) => own[d - 1]);
      // one JavaScript `;` at the end of a line is optional (5.1, rule 7)
      const cut = langOf(it.id) === 'javascript' && !b.raw ? (s) => s.trim().replace(/\s*;$/, '') : (s) => s.trim(), last = it.code.some((c) => c.endsWith(`[[${k + 1}]]`));
      const want = b.accept.some((a) => (b.raw ? x === a : x.trim() === a || (last && cut(x) === a))) || squeeze(cut(x)) === squeeze(cut(l));
      const r = G.grade(it, own.map((v, j) => (j === k ? x : v)), { lang: langOf(it.id) });
      gaps++;
      check(r.ok === want, `fuzz gap ${it.id}: ${JSON.stringify(x)}`, r);
    }
  }
  sections.push(`fuzz: ${count.accept} accepts, ${count.reject} rejects, ${gaps} gap fills`);
});

/* ------------------------------------------------------------ 9 cost */
section('cost', () => {
  const HOSTILE = ['"', "'", '`', '(', '[', '/*', '//', '#', '.', '1.', "1'", 'e+', "'a", 'r#', '{', 'f"{', '\\', ' ', 'a ', '<', '=', '\u201C', '--', '$', '[[1]]', '0x', '_', '\ud83d\ude97', '\ud83d'].map((s) => s.repeat(Math.ceil(500 / s.length)).slice(0, 500));
  let worst = 0;
  const timed = (label, limit, fn) => { const t0 = process.hrtime.bigint(); fn(); const ms = Number(process.hrtime.bigint() - t0) / 1e6; worst = Math.max(worst, ms); check(ms < limit, `cost: ${label} took ${ms.toFixed(1)} ms`); };
  for (const h of HOSTILE) for (const lang of LANGS) {
    timed(lang + ' line ' + h.slice(0, 6), 200, () => line('int door_count = 2;', h, lang));
    timed(lang + ' target ' + h.slice(0, 6), 400, () => line(h, 'x' + h.slice(1), lang, { step: 0 }));
  }
  for (const { it } of ITEMS) for (const h of HOSTILE) {
    timed(it.id + ' ' + h.slice(0, 6), 200, () => { const r = G.grade(it, it.blanks ? it.blanks.map(() => h) : h, { lang: langOf(it.id) }); check(!r.ok, `${it.id} refuses ${h.slice(0, 6)}...`, r); });
    timed(it.id + ' coach ' + h.slice(0, 6), 200, () => G.coachText(it, h));
  }
  const wide = gap('f([[1]], [[2]], [[3]])', [0, 1, 2].map(() => Array.from({ length: 30 }, (x, i) => 'name' + i)));
  timed('30 x 30 x 30 accepted answers', 1000, () => G.grade(wide, ['f(name1, name2, zzz)', 'q', 'q'], { lang: 'python' }));
  timed('5 MB of input', 200, () => G.grade(OPTS, '\n'.repeat(5e6), { lang: 'cpp' }));
  sections.push(`cost: slowest call ${worst.toFixed(1)} ms`);
});

/* ------------------------------------------------------------ 10 draw */
section('draw', () => {
  const cut = (a, b) => { const i = tpl.indexOf(a), j = tpl.indexOf(b, i); if (i < 0 || j < 0) throw new Error('not in the template: ' + a); return tpl.slice(i, j); };
  const fn = (name) => { const s = cut(`  function ${name}(`, '\n  }\n') + '\n  }\n'; return s; };
  const N = Number(/BEG_EXAM_N = (\d+)/.exec(tpl)[1]);
  check(N === 12, 'an exam has 12 questions', N);
  const src = cut('/* EXAM_DRAW_BEGIN', '/* EXAM_DRAW_END */');
  const load = (code) => {
    const box = vm.createContext(Object.create(null));
    vm.runInContext(`'use strict'; const BEG_EXAM_N = ${N};
      Object.defineProperty(Math, 'random', { get() { throw new Error('used Math.random'); } });
      ${fn('hash32')} ${fn('mulberry32')} ${code}
      globalThis.draw = (p, s, l) => JSON.stringify(drawExam(JSON.parse(p), s, JSON.parse(l)));
      globalThis.order = (it, s) => JSON.stringify(begOrder(JSON.parse(it), s));`, box);
    return { draw: (p, s, l) => JSON.parse(box.draw(JSON.stringify(p), s, JSON.stringify(l))), order: (it, s) => JSON.parse(box.order(JSON.stringify(it), s)), seedOf: (s) => vm.runInContext(`hash32(${JSON.stringify(s)})`, box) };
  };
  const real = load(src);
  // `typed` of each group are typed: half of them fill_gap, half predict with `expect`.
  const pool = (sizes, typed) => sizes.flatMap((n, g) => Array.from({ length: n }, (_, i) => {
    const it = { id: `g${g}_${i}`, group: 'g' + g };
    if (i < typed) return i % 2 ? { ...it, fmt: 'fill_gap', blanks: [{ accept: ['x'] }] } : { ...it, fmt: 'predict', expect: 'x' };
    return { ...it, fmt: ['choose', 'predict', 'spot_mistake'][i % 3], options: [{ text: 'a' }, { text: 'b' }] };
  }));
  const SHAPES = { '6 x 6 (every track, L-40)': pool(Array(6).fill(6), 3), '6 x 5': pool(Array(6).fill(5), 2), '8, 30 items': pool([4, 4, 4, 4, 4, 4, 3, 3], 2),
    '10 x 3': pool(Array(10).fill(3), 2), '12 x 3': pool(Array(12).fill(3), 2), '7, uneven': pool([9, 6, 5, 4, 3, 3, 3], 2) };
  /** What is wrong with 200 attempts in a row. */
  const problems = (draw, p) => {
    const out = new Set(), byId = new Map(p.map((it) => [it.id, it])), groups = new Set(p.map((it) => it.group)), reached = new Set(), firsts = new Set();
    let last = [];
    for (let s = 0; s < 200; s++) {
      const seed = real.seedOf('seed ' + s), ids = draw(p, seed, last), items = ids.map((id) => byId.get(id));
      if (ids.length !== N || new Set(ids).size !== N || items.includes(undefined)) { out.add('12 distinct items'); continue; }
      const n = [...groups].map((g) => items.filter((it) => it.group === g).length);
      if (Math.max(...n) - Math.min(...n) > 1) out.add('groups differ by more than 1');
      if (items.filter((it) => it.blanks || it.expect !== undefined).length < 5) out.add('fewer than 5 typed');
      if (last.length && ids.filter((id) => !last.includes(id)).length < 9) out.add('fewer than 9 new');
      if (JSON.stringify(draw(p, seed, last)) !== JSON.stringify(ids)) out.add('not the same for one seed');
      ids.forEach((id) => reached.add(id)); firsts.add(items[0].group);
      last = ids;
    }
    if (reached.size !== p.length) out.add('an item is never drawn');
    if (firsts.size !== groups.size) out.add('a group is never first');
    return [...out];
  };
  for (const [name, p] of Object.entries(SHAPES)) { const got = problems(real.draw, p); check(!got.length, `200 seeds, ${name}`, got); }
  // The fixture's 12 items: every one is in the exam. Too small a pool gives what there is, and ends.
  const fixture = ITEMS.filter((x) => /_bx_/.test(x.it.id) && x.from.startsWith('tests/')).map((x) => x.it);
  check(new Set(real.draw(fixture, 7, [])).size === 12, 'the fixture is one valid exam');
  check(real.draw(pool([1, 2, 1], 1), 7, []).length === 4 && real.draw([], 7, []).length === 0, 'a pool that is too small');
  check(JSON.stringify(real.draw(fixture, 1, [])) !== JSON.stringify(real.draw(fixture, 2, [])), 'another seed, another order');
  // Must fail: each rule taken out of the source.
  const six = SHAPES['6 x 5'], few = pool(Array(6).fill(6), 1);
  check(problems(real.draw, few).join() === 'fewer than 9 new', '6 typed in all: always 5 of them, so the retake is less fresh', problems(real.draw, few));
  for (const [what, from, to, p] of [
    ['fewer than 9 new', 'own.filter((it) => !old(it)).concat(own.filter(old))', 'own', six],
    ['fewer than 5 typed', 'length < 5; i--', 'length < 0; i--', few],
    ['groups differ by more than 1', 'if (g[k] && out.length < BEG_EXAM_N) out.push(g[k]);', 'if (!k) g.forEach((x) => { if (out.length < BEG_EXAM_N) out.push(x); });', six],
    ['12 distinct items', '&& !out.includes(it)', '', few],
    ['an item is never drawn', 'begMix(pool.filter((it) => it.group === g), rnd)', 'pool.filter((it) => it.group === g)', SHAPES['7, uneven']],
    ['a group is never first', 'return begMix(out, rnd).map(', 'return out.sort((a, b) => (a.group < b.group ? -1 : 1)).map(', SHAPES['12 x 3']],
  ]) {
    check(src.split(from).length === 2, 'the source has ' + from);
    const got = problems(load(src.replace(from, to)).draw, p);
    check(got.includes(what), `REFUSED: a draw without that rule: ${what}`, got);
  }
  // The order of the options.
  const four = { id: 'a', options: [1, 2, 3, 4].map((text) => ({ text })) }, places = new Set(), all = new Set();
  for (let s = 0; s < 200; s++) {
    const o = real.order(four, real.seedOf('o' + s));
    check(o.slice().sort().join() === '0,1,2,3' && real.order(four, real.seedOf('o' + s)).join() === o.join(), 'an order of four, the same for one seed', o);
    o.forEach((x, i) => places.add(x + ':' + i)); all.add(o.join());
  }
  check(places.size === 16 && all.size === 24, 'every option in every place', [places.size, all.size]);
  check(real.order({ ...four, fixed: true }, 5).join() === '0,1,2,3' && real.order({ id: 'x' }, 5).length === 0, '`fixed` keeps the order; no options, no order');
});

/* ------------------------------------------------------------ 11 copies */
section('copies', () => {
  const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''), itemsOf = (f) => (read(f) ? JSON.parse(read(f)).items : []);
  /** The questions, the items and the pages of a tier folder. */
  const tierOf = (dir) => ({
    pool: itemsOf(path.join(dir, 'exam.json')), others: itemsOf(path.join(dir, 'items.json')).map((it) => ({ where: it.id, it })),
    texts: fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => ({ where: f, text: read(path.join(dir, f)) })),
  });
  const say = (x) => `${x.id} and ${x.where}: ${x.why}: ${x.what}`;
  const fx = tierOf(path.join(REPO, 'tests', 'fixtures', 'beginner', 'cpp'));
  check(fx.pool.length === 12 && fx.others.length === 10 && fx.texts.length === 4, 'the fixture tier was read');
  const run = (pool, others = fx.others, texts = fx.texts) => examCopies(pool, others, texts, G, 'cpp');
  for (const x of run(fx.pool)) check(false, 'L-42 ' + say(x));
  // The tracks: an error once a track is ready, a note while it is being written.
  const base = path.join(REPO, 'src', 'content', 'beginner'), ready = JSON.parse(read(path.join(base, 'index.json'))).ready;
  for (const t of fs.readdirSync(base).filter((d) => LANGS.includes(d))) {
    const { pool, others, texts } = tierOf(path.join(base, t));
    if (ready.includes(t)) check(pool.length === 36 && others.length === 10, `${t}: 36 questions and 10 items were read`);
    for (const x of examCopies(pool, others, texts, G, t)) ready.includes(t) ? check(false, 'L-42 ' + say(x)) : notes.push('L-42 ' + say(x));
  }
  // Between tracks: the same question with other keywords around it.
  const pools = ready.map((t) => [t, tierOf(path.join(base, t)).pool]);
  pools.forEach(([, a], i) => pools.slice(0, i).forEach(([, b]) => examTwins(a, b).forEach((x) => check(false, `L-42 ${x.id} is ${x.where} in another language: ${x.what}`))));
  // Must fail: copies as a tired author makes them.
  const by = (id) => JSON.parse(JSON.stringify(fx.pool.concat(fx.others.map((o) => o.it)).find((it) => it.id === id)));
  const as = (it, id, change) => { const out = { ...it, id, group: 'steps' }; change(out); return out; };
  const sub = (it, ...pairs) => { let s = JSON.stringify(it); pairs.forEach(([a, b]) => { s = s.split(a).join(b); }); return JSON.parse(s); };
  const refused = (what, item, where, ...why) => {
    const got = run([...fx.pool, item]).filter((x) => x.id === item.id || x.where === item.id), hit = got.filter((x) => x.id === where || x.where === where).map((x) => x.why);
    check(why.every((w) => hit.includes(w)), `REFUSED: ${what}`, got.map(say));
  };
  refused('a tier item with new numbers', sub(by('cpp_beg_08'), ['cpp_beg_08', 'cpp_bx_90'], ['2', '4'], ['5', '7']), 'cpp_beg_08', 'prompt', 'line', 'near');
  refused('a pool item with new names and numbers', sub(by('cpp_bx_09'), ['cpp_bx_09', 'cpp_bx_90'], ['fuel', 'water'], ['40', '30']), 'cpp_bx_09', 'near');
  refused('the same options in another order', as(by('cpp_bx_08'), 'cpp_bx_90', (it) => { it.prompt = 'A box needs a name. Pick one that works.'; it.options.reverse(); }), 'cpp_bx_08', 'options');
  refused('a prompt with other numbers', as(by('cpp_bx_05'), 'cpp_bx_90', (it) => { it.prompt = it.prompt.replace('11', '12'); it.code = ['[[1]] a_b [[2]] 1[[3]]']; }), 'cpp_bx_05', 'prompt');
  refused('the line of a page', as(by('cpp_bx_07'), 'cpp_bx_90', (it) => { it.prompt = 'What goes in the gap?'; it.code = ['std::[[1]] << "Lights on";']; it.blanks = [{ accept: ['cout'], label: 'the screen' }]; }), 'page-1.md', 'shown');
  refused('the line of a hint', as(by('cpp_bx_06'), 'cpp_bx_90', (it) => { it.code = ['int a_x = 1;', 'int 4 = b_x;', 'int belt_count = 0;']; it.answer = 2; it.fix = 'int b_x = 4;'; }), 'cpp_beg_10', 'shown');
  refused('one line of a pool item', as(by('cpp_bx_01'), 'cpp_bx_90', (it) => { it.code = ['int fuel = 9;', 'std::cout << "Z";', 'std::cout << fuel;']; }), 'cpp_bx_09', 'line');
  refused('a pool item with another text on the screen', sub(by('cpp_bx_03'), ['cpp_bx_03', 'cpp_bx_90'], ['Wash bay free', 'Gate two shut']), 'cpp_bx_03', 'near');
  refused('a pool item with other letters', as(sub(by('cpp_bx_01'), ['\\"C\\"', '\\"X\\"'], ['\\"A\\"', '\\"Y\\"'], ['\\"B\\"', '\\"Z\\"']), 'cpp_bx_90', () => {}), 'cpp_bx_01', 'near');
  // A whole program, as the checkpoints of the book show it: an #include line is no obstacle.
  const whole = (text) => ({ id: 'cpp_bx_90', prompt: 'What does this whole program print?', code: ['#include <iostream>', '', 'int main() {', `    std::cout << "${text}";`, '}'], answer: 1 });
  check(run([whole('Hi')], [{ where: 'beg.a', it: whole('Yo') }], []).some((x) => x.why === 'near'), 'REFUSED: a whole program asked twice');
  // Python's shortest whole line has three tokens.
  const tierPy = tierOf(path.join(base, 'python')), copied = { ...tierPy.pool[0], id: 'py_bx_90', prompt: 'Which line stops Python?', code: ['door_count = 7', '3 = keys'] };
  check(examCopies([copied], tierPy.others, tierPy.texts, G, 'python').some((x) => x.where === 'py_beg_04' && x.why === 'line'), 'REFUSED: a Python line of three tokens from the tier');
  const fuelPy = { id: 'py_bx_90', code: ['fuel = 40', 'fuel = fuel - 10', 'fuel = fuel - 5', 'print(fuel)'] };
  check(examTwins([fuelPy], fx.pool).some((x) => x.where === 'cpp_bx_09'), 'REFUSED: a question of the C++ pool in Python');
  check(!examTwins([{ ...fuelPy, code: ['water = 9', 'print(water)', 'water = water + 6'] }], fx.pool).length, 'accepted: another question in Python');
  // Must pass: a standard question about other code.
  const fine = as(by('cpp_bx_09'), 'cpp_bx_90', (it) => { it.code = ['int keys = 3;', 'int doors = keys;', 'keys = 8;', 'std::cout << doors + keys;']; });
  check(!run([...fx.pool, fine]).length, 'accepted: the same standard question about other code', run([...fx.pool, fine]).map(say));
});

/* ------------------------------------------------------------ report */
if (process.argv.includes('--lines')) {
  console.log(JSON.stringify(knownLines.map(([lang, t]) => [lang, t, G.problems(t, lang)])));
  process.exit(failures.length ? 1 : 0);
}
for (const s of sections) console.log('  ' + s);
if (VERBOSE) for (const n of notes) console.log('  note: ' + n);
for (const f of failures.slice(0, 60)) console.log('  FAIL ' + f);
if (failures.length > 60) console.log(`  ... and ${failures.length - 60} more`);
console.log(failures.length ? `guided_qa: ${failures.length} of ${checks} checks FAILED` : `guided_qa: all ${checks} checks passed`);
process.exit(failures.length ? 1 : 0);
