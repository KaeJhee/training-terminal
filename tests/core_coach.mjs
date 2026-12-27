#!/usr/bin/env node
/**
 * The coach texts of the first core questions (docs/v5/LEARNING.md LQ1), src/content/coach/<track>.json: they answer
 * the usual slips in plain words instead of with the grader's detail. tests/coach_rows/core.json holds what learners type:
 *   refused  [question, answer, the text it gets, or '' when the grader's own detail is the right word]
 *
 *   verdict  each of these answers is refused: `coach` changes the text and never the grade. C++, CUDA and HIP here;
 *            tests/asks.mjs grades the rows of the other tracks in the page
 *   text     it gets this text, and every text has an answer that gets it
 *   voice    L-38 and L-39 for the texts (at most 25 words a sentence, no banned word)
 *   time     each pattern is quick on a long line (tests/lib/guided_selfcheck.mjs, L-12); build.py lints their form
 * That the page shows the text is a row of tests/engine_regress.mjs. Then each rule is shown red on a broken copy.
 *
 *   node tests/core_coach.mjs        exit 0 clean, 1 problems
 */
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { REPO, readTemplate, loadPatternEngines, loadTrackQuestions, loadGuidedEngine, flattenTiers } from './lib/template_extract.mjs';

const tpl = readTemplate();
const { CppEngine, CudaEngine, HipEngine } = loadPatternEngines(tpl), G = loadGuidedEngine(tpl);
const ENGINES = { cpp: CppEngine, cuda: CudaEngine, hip: HipEngine }, engineOf = (id) => ENGINES[id.split('_')[0]];
const asked = Object.fromEntries(['cpp', 'cuda', 'hip'].flatMap((t) => flattenTiers(loadTrackQuestions(tpl, t))).map((x) => x.q || x).map((q) => [q.id, q]));
const tables = Object.assign({}, ...['python', 'sql', 'javascript', 'rust', 'cpp', 'cuda', 'hip'].map((t) => JSON.parse(fs.readFileSync(path.join(REPO, 'src', 'content', 'coach', t + '.json'), 'utf8'))));
const bank = Object.entries(tables).map(([id, coach]) => ({ ...asked[id], id, coach }));
const ROWS = JSON.parse(fs.readFileSync(path.join(REPO, 'tests', 'coach_rows', 'core.json'), 'utf8')).refused;
const IDS = ['cpp_intro_01', 'cpp_intro_02', 'cpp_intro_03', 'cpp_intro_04',
  ...['py', 'sql', 'js', 'rs', 'cuda', 'hip'].flatMap((t) => [1, 2, 3, 4, 5].map((n) => `${t}_intro_0${n}`))];
// 7.3, without the words that these questions explain
const BANNED = /\b(simply|obviously|easy|trivial|of course|incorrect|invalid|syntax|expression|parameter|instantiate|stdout|token|string|just)\b/i;

function check(questions, rows) {
  const out = [], used = new Set(), by = Object.fromEntries(questions.map((q) => [q.id, q]));
  for (const id of IDS) if (!by[id].coach) out.push(`[LQ1] ${id} has no coach texts`);
  for (const [id, input, want] of rows) {
    const q = by[id], got = G._coach(q, input);
    if (engineOf(id) && engineOf(id).grade(input, q).ok) out.push(`[verdict] ${id}: ${JSON.stringify(input)} is right, so it needs no coach`);
    if (got !== want) out.push(`[text] ${id}: ${JSON.stringify(input)} gets ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
    used.add(id + got);
  }
  for (const q of questions) for (const [, say] of q.coach || []) {
    if (!used.has(q.id + say)) out.push(`[text] ${q.id}: no answer gets ${JSON.stringify(say)}`);
    if (BANNED.test(say)) out.push(`[voice] ${q.id}: ${JSON.stringify(say)} has a banned word`);
    for (const s of say.split(/(?<=[.!?:])\s+/)) if (s.split(/\s+/).length > 25) out.push(`[voice] ${q.id}: a sentence of ${s.split(/\s+/).length} words`);
  }
  const sets = [{ track: 'cpp', exam: false, items: questions.filter((q) => q.coach).map((q) => ({ id: q.id, fmt: 'write', coach: q.coach, q })) }];
  const r = spawnSync(process.execPath, [path.join(REPO, 'tests', 'lib', 'guided_selfcheck.mjs'), '--sets'], { input: JSON.stringify(sets), encoding: 'utf8' });
  if (/ takes .*L-12/.test(r.stdout)) out.push(...r.stdout.split('\n').filter((l) => /L-12/.test(l)).map((l) => '[time] ' + l));
  else if (!/^guided_selfcheck: /m.test(r.stdout)) out.push('[time] guided_selfcheck did not run: ' + (r.stdout + r.stderr).slice(0, 300));
  return out;
}

const problems = check(bank, ROWS);
const broken = (id, change) => { const b = structuredClone(bank); change(b.find((q) => q.id === id)); return b; };
const cases = [
  ['a right answer as a row', check(bank, [...ROWS, [IDS[0], 'int bay_count = 4;', 'x']]), '[verdict] cpp_intro_01'],
  ['another text', check(broken(IDS[1], (q) => { q.coach[4][1] = 'Look again.'; }), ROWS), '[text] cpp_intro_02'],
  ['a text that no answer gets', check(broken(IDS[2], (q) => { q.coach.push(['zebra', 'There is no zebra here.']); }), ROWS), '[text] cpp_intro_03: no answer gets'],
  ['a rule before all others', check(broken(IDS[3], (q) => { q.coach.unshift(['.', 'Look at the line again.']); }), ROWS), '[text] cpp_intro_04'],
  ['no coach texts', check(broken(IDS[0], (q) => { delete q.coach; }), []), '[LQ1] cpp_intro_01'],
  ['a banned word', check(broken(IDS[0], (q) => { q.coach[0][1] = 'That is invalid.'; }), ROWS), '[voice] cpp_intro_01'],
  ['a pattern that hangs', check(broken(IDS[0], (q) => { q.coach.push(['\\w*\\w*\\w*\\w*!$', 'Look at the end.']); }), ROWS), '[time]'],
];
for (const [what, got, want] of cases) if (!got.some((g) => g.startsWith(want))) problems.push(`[selftest] ${what}: must be red with ${want}, got ${JSON.stringify(got.slice(0, 2))}`);
problems.forEach((p) => console.log('FAIL ' + p));
console.log(`core_coach: ${ROWS.length} answers, ${bank.reduce((n, q) => n + (q.coach || []).length, 0)} texts on ${IDS.length} questions; self-test ${cases.length} broken copies: ${problems.length ? problems.length + ' PROBLEMS' : 'ok'}`);
process.exit(problems.length ? 1 : 0);
