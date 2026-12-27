/**
 * The JavaScript Absolute Beginner tier, run by the page's own worker and grader
 * (tests/lib/js_run.mjs). tests/beginner_gate.py runs the code of the items (docs/v5/ENGINEERING.md
 * E94) and tests/answer_leak.mjs compares it with the core questions; this file has the rest:
 *
 *   E94     the code of each page and glossary example runs, and `console.log(x)  // v` shows v;
 *           options in words say what is shown
 *   L-7     no glossary example passes a core question or item 10
 *   L-17    item 10's key with the core question's name and value is js_intro_01's key; the key that
 *           `show` prints is the one in tests/js_solutions.json
 *   L-18    tests/coach_rows/javascript.json: each wrong answer to items 1, 4 and 10 fails and gets its text
 *   L-19    the accepted spellings of item 10 pass
 *   L-48    a text that says a part is right has 5 near misses that do not get it
 *
 * Then each rule is shown to be red on a broken copy.
 *   node tests/beginner_javascript.mjs        exit 0 clean, 1 problems
 */
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { REPO, loadGuidedEngine, readTemplate } from './lib/template_extract.mjs';
import { inTurns, jsGrader } from './lib/js_run.mjs';

const tpl = readTemplate(), G = loadGuidedEngine(tpl), run = jsGrader(tpl);
const PRAISE = /\b(is|are) right\b|Everything is|Good, that is|in the right place/;   // as in guided_qa
const CODE = /^(?:(?:const|let) \w+ = \S.*|\w+ = \S.*|console\.log\(.*\);?(?: +\/\/.*)?)$/;
const read = (...p) => fs.readFileSync(path.join(REPO, ...p), 'utf8').replace(/\r\n?/g, '\n');
const json = (...p) => JSON.parse(read(...p));
// the core bank, as tests/beginner_python.py reads it
const CORE = JSON.parse(spawnSync(process.execPath, [path.join(REPO, 'tests', 'lib', 'beg_bank.mjs'), 'javascript'], { input: '[]', encoding: 'utf8', maxBuffer: 1 << 26 }).stdout).questions;
const memo = new Map();
const once = (key, f) => { if (!memo.has(key)) memo.set(key, f()); return memo.get(key); };
const passes = (code, q) => once(JSON.stringify([code, q.setup || '', q.assertion]), async () => (await run(code, q)).ok);

/** { shown, error } of a program. */
async function output(code) {
  const mark = '(no program shows this)';
  const r = await once('out ' + code, () => run(code, { assertion: { type: 'stdout', value: mark } }));
  const m = /(?:got stdout|your code showed): +(.*)$/s.exec(r.detail || '');
  return m ? { shown: JSON.parse(m[1]), error: '' } : { shown: '', error: r.detail || '' };
}

/** Runs `code`; a comment after console.log says what that line shows. `stops`: a phrase of the message it must stop with. */
async function commented(code, at, stops = '') {
  const { shown, error } = await output(code);
  if (stops) return error.includes(stops) ? [] : [`[E94] ${at}: must stop with ${JSON.stringify(stops)}, got ${error || 'no error'}`];
  if (error) return [`[E94] ${at}: ${error}`];
  const shows = shown.split('\n'), logs = code.split('\n').filter((l) => /^console\.log\(/.test(l));
  if (logs.length && logs.length !== shows.length) return [`[E94] ${at}: ${logs.length} lines show something, the screen has ${shows.length}`];
  return logs.flatMap((l, k) => { const m = /\/\/ (.*)$/.exec(l); return m && m[1].trim() !== shows[k] ? [`[E94] ${at}: ${l}   shows ${shows[k]}`] : []; });
}

const pageCode = (text) => text.split('\n').filter((l) => l.startsWith('      ')).map((l) => l.trim()).filter((l) => CODE.test(l));
const examples = (text) => text.split(/^(?=id:)/m).filter((e) => e.startsWith('id:'))
  .map((e) => [/^id: *(.*)$/m.exec(e)[1], ((/^example:\n((?: {2}.*\n?)+)/m.exec(e) || [])[1] || '').replace(/^ {2}/gm, '').trimEnd(), (/^error: *(.*)$/m.exec(e) || ['', ''])[1].trim()]);
const textFor = (item, input) => (item.fmt === 'write' ? G.coachText(item, input) : G.grade(item, input, { lang: 'javascript', step: 0, misses: 0 }).detail);

function load() {
  const dir = ['src', 'content', 'beginner', 'javascript'];
  return {
    items: json(...dir, 'items.json').items, exam: json(...dir, 'exam.json').items,
    pages: Object.fromEntries([1, 2, 3, 4].map((n) => [`page-${n}.md`, read(...dir, `page-${n}.md`).replace(/<<\/?\w+>>/g, '')])),
    glossary: read('src', 'content', 'glossary', 'javascript', 'beg.md'),
    rows: json('tests', 'coach_rows', 'javascript.json'), keys: json('tests', 'js_solutions.json'),
    core: CORE,
  };
}

async function check(d) {
  const out = [], item = Object.fromEntries(d.items.map((i) => [i.id, i])), ten = item.js_beg_10, key = ten.q.fallback_expected;
  // E94
  for (const [name, text] of Object.entries(d.pages)) {
    const code = pageCode(text);
    out.push(...(code.length ? await commented(code.join('\n'), name) : [`[E94] ${name}: no code was found on this page`]));
  }
  const shown = examples(d.glossary);
  if (shown.length < 15) out.push(`[E94] only ${shown.length} glossary entries were read`);
  for (const [id, code, stops] of shown) out.push(...await commented(code, `glossary ${id}`, stops));
  for (const it of [...d.items, ...d.exam]) for (const o of it.fmt === 'predict' && it.options ? it.options : []) {
    // "Two lines: A, then B", "A, then B on a new line", "One line: A", or the text itself
    const says = o.text.replace(/^(One line|Two lines): | on a new line$/g, '').split(', then ').join('\n');
    if ((says === it.run.stdout) !== !!o.ok) out.push(`[E94] ${it.id}: option ${JSON.stringify(o.text)} is ${o.ok ? '' : 'not '}marked right; the screen shows ${JSON.stringify(it.run.stdout)}`);
  }
  // L-7: answer_leak has the pages and the items; the harness sees an answer when there is one
  const first = d.core.find((q) => q.id === 'js_intro_01'), asked = [...d.core, ten.q];
  if (d.core.length !== 50 || !(await passes(d.keys.js_intro_01, first))) out.push(`[L-7] ${d.core.length} core questions, or js_intro_01 refuses its key here`);
  const pairs = shown.flatMap(([id, code]) => asked.map((q) => [id, code, q]));
  (await inTurns(pairs, ([, code, q]) => passes(code, q))).forEach((ok, k) => { if (ok) out.push(`[L-7] glossary ${pairs[k][0]}: its example passes ${pairs[k][2].id}`); });
  // L-17
  const bare = (s) => s.replace(/;$/, ''), renamed = key.replace('tire_brand', first.assertion.name).replace('Apex', first.assertion.value);
  if (bare(renamed) !== bare(d.keys.js_intro_01)) out.push(`[L-17] ${key} with other names is not ${d.keys.js_intro_01}`);
  if (key !== d.keys.js_beg_10) out.push(`[L-17] \`show\` prints ${key}, tests/js_solutions.json has ${d.keys.js_beg_10}`);
  // L-18, L-19
  const { refused, accepted, near } = d.rows;
  const verdicts = await inTurns([...accepted, ...refused.filter(([i]) => i === ten.id).map((r) => r[1])], (x) => passes(x, ten.q));
  accepted.forEach((x, k) => { if (!verdicts[k]) out.push(`[L-19] js_beg_10: ${JSON.stringify(x)} is refused`); });
  refused.filter(([i]) => i === ten.id).forEach(([, x], k) => { if (verdicts[accepted.length + k]) out.push(`[L-18] js_beg_10: ${JSON.stringify(x)} is listed as wrong, but it passes`); });
  const got = refused.map(([i, x]) => textFor(item[i], x));
  refused.forEach(([i, x, want], k) => {
    if (!got[k].startsWith(want)) out.push(`[L-18] ${i}: ${JSON.stringify(x)} should get ${JSON.stringify(want)}, gets ${JSON.stringify(got[k])}`);
    if (i !== ten.id && G.grade(item[i], x, { lang: 'javascript', step: 0 }).ok) out.push(`[L-18] ${i}: ${JSON.stringify(x)} is listed as wrong, but it passes`);
  });
  // Each coach text is met by a row, and praise has its near misses (L-48).
  for (const i of ['js_beg_01', 'js_beg_04', 'js_beg_10']) for (const [, text] of item[i].coach) {
    if (!refused.some(([at], k) => at === i && got[k] === text)) out.push(`[L-18] ${i}: no row gets the coach text ${JSON.stringify(text)}`);
    const rows = near[text] || [];
    if (PRAISE.test(text) && rows.length < 5) out.push(`[L-48] ${i}: ${rows.length} near misses for ${JSON.stringify(text)}, at least 5`);
    for (const x of rows) if (textFor(item[i], x) === text) out.push(`[L-48] ${i}: ${JSON.stringify(x)} gets ${JSON.stringify(text)}`);
  }
  return { out, line: `${d.items.length + d.exam.length} items, 4 pages, ${shown.length} glossary examples against ${asked.length} questions; ${refused.length} wrong answers with their texts, `
    + `${accepted.length} accepted, ${Object.values(near).flat().length} near misses` };
}

/** One thing broken at a time, with the rule that must be red. */
const it = (d, id) => [...d.items, ...d.exam].find((x) => x.id === id);
const swap = (d, page, a, b) => { if (!d.pages[page].includes(a)) throw new Error(`${page} has no ${a}`); d.pages[page] = d.pages[page].replace(a, b); };
const word = (d, a, b) => { if (!d.glossary.includes(a)) throw new Error(`the glossary has no ${a}`); d.glossary = d.glossary.replace(a, b); };
const BROKEN = [
  ['E94', 'a comment on a page that is not the result', (d) => swap(d, 'page-3.md', '// 91', '// 10')],
  ['E94', 'a page line that does not run', (d) => swap(d, 'page-4.md', "const mirror_count = 5", 'const mirror_count = 5 6')],
  ['E94', 'a glossary example that stops', (d) => word(d, 'let towels = 20', 'const towels = 20')],
  ['E94', 'an example with `error:` that runs', (d) => { d.glossary = d.glossary.replace(/^example:\n(?: {2}.*\n)+/m, (x) => `${x}error: is not defined\n`); }],
  ['E94', 'the wrong option marked right', (d) => { const o = it(d, 'js_beg_02').options; delete o[1].ok; o[2].ok = true; }],
  ['L-7', 'a core answer in the glossary', (d) => word(d, "console.log('Sea view')\n  console.log('Low ceiling')", "console.log('Shop open')")],
  ['L-17', 'an item 10 of another shape', (d) => { it(d, 'js_beg_10').q.fallback_expected = "let tire_brand = 'Apex'"; }],
  ['L-17', 'two keys', (d) => { d.keys.js_beg_10 = "const tire_brand = 'Volta'"; }],
  ['L-18', 'a missing coach text', (d) => { it(d, 'js_beg_10').coach.splice(6, 1); }],
  ['L-18', 'a right answer listed as wrong', (d) => { d.rows.refused.push(['js_beg_10', 'let tire_brand = "Apex"', '']); }],
  ['L-18', 'an item 10 that needs no const', (d) => { it(d, 'js_beg_10').q.assertion = { type: 'binding', name: 'tire_brand', value: 'Apex' }; }],
  ['L-19', 'a wrong answer listed as accepted', (d) => { d.rows.accepted.push('const tire_brand = Apex'); }],
  ['L-48', 'a text that praises too much', (d) => { it(d, 'js_beg_01').coach.at(-1)[0] = '^\\s*console'; }],
  ['L-48', 'praise without near misses', (d) => { d.rows.near = {}; }],
];

let { out, line } = await check(load());
if (!out.length) {
  for (const [rule, what, change] of BROKEN) {
    const d = load();
    change(d);
    const red = (await check(d)).out;
    if (!red.some((p) => p.startsWith(`[${rule}]`))) out.push(`[selftest] ${what} must be red with [${rule}]; got ${red.slice(0, 3)}`);
  }
  line += `; ${BROKEN.length} broken copies, ${BROKEN.length - out.length} red`;
}
out.slice(0, 60).forEach((p) => console.log('FAIL ' + p));
console.log(line);
console.log('beginner_javascript: ' + (out.length ? 'RED' : 'clean'));
process.exit(out.length ? 1 : 0);
