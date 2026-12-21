/**
 * An Absolute Beginner tier of a GPU track against the page's own graders, for tests/beginner_cuda.mjs
 * and tests/beginner_hip.mjs. tests/beginner_gate.py compiles its code (docs/v5/ENGINEERING.md E94) and
 * tests/answer_leak.mjs compares it with the core questions; this has what needs a learner's answer,
 * with the rows of tests/coach_rows/<track>.json:
 *
 *   L-18    each wrong answer to the `type_along` items and item 10 fails and gets its text, and no
 *           text is without a row
 *   L-19    the accepted spellings of item 10 pass
 *   L-48    a text that says a part is right has 5 near misses that do not get it
 *   L-7     no glossary example passes a core question of the track or of a track it builds on, or item 10
 *
 * and `own`, the rules that only one track has. Then each rule is shown to be red on a broken copy.
 */
import fs from 'fs';
import path from 'path';
import { REPO, flattenTiers, loadGuidedEngine, loadPatternEngines, loadTrackQuestions, readTemplate } from './template_extract.mjs';

const tpl = readTemplate(), G = loadGuidedEngine(tpl), { CppEngine, CudaEngine, HipEngine } = loadPatternEngines(tpl);
const ENGINES = { cpp: CppEngine, cuda: CudaEngine, hip: HipEngine };
const PRAISE = /\b(is|are) (right|good)\b|Everything is|Good, that is|in the right place/;
const read = (...p) => fs.readFileSync(path.join(REPO, ...p), 'utf8').replace(/\r\n?/g, '\n');
export const readJson = (...p) => JSON.parse(read(...p));
const core = (track) => flattenTiers(loadTrackQuestions(tpl, track)).map((x) => x.q || x);

function check({ track, reach, own, minGlossary }, { items, rows, glossary, pages, exam }) {
  const E = ENGINES[track], banks = reach.map((t) => [ENGINES[t], core(t)]);
  const out = [], item = Object.fromEntries(items.map((i) => [i.id, i])), ten = items[9];
  const passes = (it, input) => (it.fmt === 'write' ? E.grade(input, it.q).ok : G.grade(it, input, { lang: track }).ok);
  const textFor = (it, input) => (it.fmt === 'write' ? G.coachText(it, input) : G.grade(it, input, { lang: track }).detail);
  out.push(...own({ items, ten, key: ten.q.assertion.structure, first: banks[0][1][0], glossary, pages, exam }));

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
  if (examples.length < minGlossary) out.push(`[L-7] only ${examples.length} glossary entries were read`);
  for (const [id, code] of examples) for (const text of [code, ...code.split('\n')].filter((x) => x.trim())) for (const [Eng, bank] of [...banks, [E, [ten.q]]]) {
    for (const q of bank) if (Eng.grade(text, q).ok) out.push(`[L-7] glossary ${id}: ${text.trim()} passes ${q.id}`);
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

/** The whole run for `spec`: { track, reach, own(data), broken: [[rule, what, change(data)]], minGlossary }. */
export function runGpuTier(spec) {
  const { track } = spec, folder = path.join(REPO, 'src', 'content', 'beginner', track);
  const DATA = {
    items: readJson('src', 'content', 'beginner', track, 'items.json').items,
    exam: readJson('src', 'content', 'beginner', track, 'exam.json').items,
    pages: fs.readdirSync(folder).filter((f) => /^page-\d\.md$/.test(f)).sort().map((f) => read('src', 'content', 'beginner', track, f)),
    rows: readJson('tests', 'coach_rows', `${track}.json`),
    glossary: read('src', 'content', 'glossary', track, 'beg.md'),
  };
  const found = check(spec, DATA);
  found.forEach((p) => console.log('FAIL ' + p));
  const praised = DATA.items.flatMap((i) => (i.coach || []).filter(([, s]) => PRAISE.test(s)).map(([, s]) => [i.id, s]))[0];
  const along = DATA.items.find((i) => i.steps), line = along.steps[0].line;
  const BROKEN = [
    ['L-19', 'a spelling that is not a kernel', (d) => { d.rows.accepted[1] = d.rows.accepted[0].replace('__global__', '_global_'); }],
    ['L-18', 'a right answer among the wrong ones', (d) => { d.rows.refused[0] = [along.id, `  ${line}  `, '']; }],
    ['L-18', 'another text', (d) => { d.items.find((i) => i.id === along.id).coach[0][1] = 'Start again.'; }],
    ['L-18', 'a text that no row gets', (d) => { d.items.find((i) => i.id === along.id).coach.push(['zebra', 'There is no zebra here.']); }],
    ['L-18', 'a rule that never has its turn', (d) => { d.items[9].coach.unshift(['.', 'Look at the line again.']); }],
    ['L-48', 'praise without near misses', (d) => { d.rows.refused = d.rows.refused.filter(([id, , say]) => id !== praised[0] || say === praised[1]); }],
    ['L-7', 'a core key in the glossary', (d) => { d.glossary = d.glossary.replace(/^ {2}int \w+ = blockIdx\.x;$/m, '  int i = blockIdx.x * blockDim.x + threadIdx.x;'); }],
    ...spec.broken,
  ];
  let red = 0;
  for (const [rule, what, change] of found.length ? [] : BROKEN) {
    const d = structuredClone(DATA);
    change(d);
    if (check(spec, d).some((p) => p.startsWith(`[${rule}]`))) red++;
    else { found.push(what); console.log(`FAIL [selftest] ${what} must be red with [${rule}]`); }
  }
  console.log(found.length ? `beginner_${track}: ${found.length} problems` : `beginner_${track}: clean; ${DATA.rows.refused.length} wrong and ${DATA.rows.accepted.length} right answers; ${red} broken copies, all red`);
  process.exit(found.length ? 1 : 0);
}
