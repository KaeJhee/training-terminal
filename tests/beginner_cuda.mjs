/**
 * The CUDA Absolute Beginner tier against the page's own graders. tests/beginner_gate.py compiles its
 * code (docs/v5/ENGINEERING.md E94) and tests/answer_leak.mjs compares it with the core questions; this
 * file has what needs a learner's answer, with the rows of tests/coach_rows/cuda.json:
 *
 *   L-17    item 10's key with the core question's name, type and one more pointer or number is
 *           cuda_intro_01's key: the "one new idea" of LEARNING.md L-23
 *   L-18    each wrong answer to items 3, 4 and 10 fails and gets its text, and no text is without a row
 *   L-19    the accepted spellings of item 10 pass
 *   L-48    a text that says a part is right has 5 near misses that do not get it
 *   L-7     no glossary example passes a core question of CUDA or C++, or item 10
 *
 * Then each rule is shown to be red on a broken copy.
 *   node tests/beginner_cuda.mjs        exit 0 clean, 1 problems
 */
import fs from 'fs';
import path from 'path';
import { REPO, flattenTiers, loadGuidedEngine, loadPatternEngines, loadTrackQuestions, readTemplate } from './lib/template_extract.mjs';

const tpl = readTemplate(), G = loadGuidedEngine(tpl), { CppEngine, CudaEngine } = loadPatternEngines(tpl);
const PRAISE = /\b(is|are) (right|good)\b|Everything is|Good, that is|in the right place/;
const read = (...p) => fs.readFileSync(path.join(REPO, ...p), 'utf8').replace(/\r\n?/g, '\n');
const core = (track) => flattenTiers(loadTrackQuestions(tpl, track)).map((x) => x.q || x);
const BANKS = [[CudaEngine, core('cuda')], [CppEngine, core('cpp')]];
const DATA = {
  items: JSON.parse(read('src', 'content', 'beginner', 'cuda', 'items.json')).items,
  rows: JSON.parse(read('tests', 'coach_rows', 'cuda.json')),
  glossary: read('src', 'content', 'glossary', 'cuda', 'beg.md'),
};

function check({ items, rows, glossary }) {
  const out = [], item = Object.fromEntries(items.map((i) => [i.id, i])), ten = item.cuda_beg_10, key = ten.q.assertion.structure;
  const passes = (it, input) => (it.fmt === 'write' ? CudaEngine.grade(input, it.q).ok : G.grade(it, input, { lang: 'cuda' }).ok);
  const textFor = (it, input) => (it.fmt === 'write' ? G.coachText(it, input) : G.grade(it, input, { lang: 'cuda' }).detail);

  const first = BANKS[0][1][0], next = key.replace('reset', 'fill').replace('int* data', 'float* out, int n');
  if (first.id !== 'cuda_intro_01' || next !== first.assertion.structure) out.push(`[L-17] item 10 leads to ${next}, ${first.id} is ${first.assertion.structure}`);

  if (rows.accepted.length < 6) out.push('[L-19] fewer than 6 accepted spellings');
  for (const s of rows.accepted) if (!passes(ten, s)) out.push(`[L-19] item 10 refuses ${s}`);

  const used = new Map();
  for (const [id, input, want] of rows.refused) {
    const got = textFor(item[id], input);
    if (passes(item[id], input)) out.push(`[L-18] ${id} accepts ${input}`);
    if (got !== want) out.push(`[L-18] ${id} ${JSON.stringify(input)}: ${got}`);
    used.set(id + got, (used.get(id + got) || []).concat(input));
  }
  for (const it of items) for (const [, say] of it.coach || []) {
    if (!used.has(it.id + say)) out.push(`[L-18] ${it.id}: no row gets the text ${say}`);
    if (!PRAISE.test(say)) continue;
    // Near misses: rows that are a mark or two away from one that gets the text.
    const close = rows.refused.filter(([id, input, want]) => id === it.id && want !== say && (used.get(it.id + say) || []).some((s) => apart(s, input) <= 3));
    if (close.length < 5) out.push(`[L-48] ${it.id}: ${close.length} near misses for ${say}`);
  }

  const examples = glossary.split(/^(?=id: )/m).filter((e) => e.startsWith('id: ')).map((e) => [/^id: (.*)$/m.exec(e)[1], ((/^example:\n((?: {2}.*\n?)+)/m.exec(e) || [])[1] || '').replace(/^ {2}/gm, '')]);
  if (examples.length < 15) out.push(`[L-7] only ${examples.length} glossary entries were read`);
  for (const [id, code] of examples) for (const text of [code, ...code.split('\n')].filter((x) => x.trim())) for (const [E, bank] of [...BANKS, [CudaEngine, [ten.q]]]) {
    for (const q of bank) if (E.grade(text, q).ok) out.push(`[L-7] glossary ${id}: ${text.trim()} passes ${q.id}`);
  }
  return out;
}

/** How many marks to add, take away or change. */
function apart(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const now = [i];
    for (let j = 1; j <= b.length; j++) now.push(Math.min(row[j] + 1, now[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])));
    row = now;
  }
  return row[b.length];
}

const found = check(DATA);
found.forEach((p) => console.log('FAIL ' + p));
const praised = DATA.items.flatMap((i) => (i.coach || []).filter(([, s]) => PRAISE.test(s)).map(([, s]) => [i.id, s]))[0];
const BROKEN = [
  ['L-17', 'another key', (d) => { d.items[9].q.assertion.structure = '__global__ void reset(float* data) {}'; }],
  ['L-19', 'a spelling that is not CUDA', (d) => { d.rows.accepted[1] = '_global_ void reset(int* data) {}'; }],
  ['L-18', 'a right answer among the wrong ones', (d) => { d.rows.refused[0] = ['cuda_beg_04', '__global__  void warm_up( ) { }', '']; }],
  ['L-18', 'another text', (d) => { d.items[2].coach[0][1] = 'Start with out.'; }],
  ['L-18', 'a text that no row gets', (d) => { d.items[3].coach.push(['zebra', 'There is no zebra here.']); }],
  ['L-18', 'a rule that never has its turn', (d) => { d.items[9].coach.unshift(['.', 'Look at the line again.']); }],
  ['L-48', 'praise without near misses', (d) => { d.rows.refused = d.rows.refused.filter(([id, , say]) => id !== praised[0] || say === praised[1]); }],
  ['L-7', 'a core key in the glossary', (d) => { d.glossary = d.glossary.replace('  int my_block = blockIdx.x;', '  int i = blockIdx.x * blockDim.x + threadIdx.x;'); }],
];
let red = 0;
for (const [rule, what, change] of found.length ? [] : BROKEN) {
  const d = structuredClone(DATA);
  change(d);
  if (check(d).some((p) => p.startsWith(`[${rule}]`))) red++;
  else { found.push(what); console.log(`FAIL [selftest] ${what} must be red with [${rule}]`); }
}
console.log(found.length ? `beginner_cuda: ${found.length} problems` : `beginner_cuda: clean; ${DATA.rows.refused.length} wrong and ${DATA.rows.accepted.length} right answers; ${red} broken copies, all red`);
process.exit(found.length ? 1 : 0);
