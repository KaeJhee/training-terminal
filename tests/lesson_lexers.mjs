#!/usr/bin/env node
/**
 * The seam between the texts and the engines (docs/v5/README.md, chunk 11): code that a lesson, a cheatsheet, a
 * beginner page or a hint of Rust, C++, CUDA or HIP shows must not hold a sign that the page's own engine refuses
 * before it compares anything: `0f`, `4'`, an open quote, an odd attribute. A learner who puts such a piece into an
 * answer would be told that it is no code. The compiler tests do not see the engine, and tests/answer_leak.mjs
 * only wants a refusal, whatever its reason. Then broken copies of the texts are shown red.
 *
 *   node tests/lesson_lexers.mjs        exit 0 clean, 1 problems
 */
import fs from 'fs';
import path from 'path';
import { REPO, TIER_ORDER, readTemplate, loadGradeHelpers, loadPatternEngines, loadTrackQuestions, flattenTiers } from './lib/template_extract.mjs';

const tpl = readTemplate(), { truncate } = loadGradeHelpers();
const cut = (start, end) => {
  const a = tpl.indexOf(start), b = tpl.indexOf(end, a);
  if (a < 0 || b < 0) throw new Error(start.trim() + ' not found in the template');
  return tpl.slice(a, b + end.length);
};
const { CppEngine, CudaEngine, HipEngine } = loadPatternEngines(tpl);
const Rust = new Function('truncate', cut('\n  class RustEngine {\n', '\n  }\n') + '\nreturn RustEngine;')(truncate);
const rustBank = new Function('RUST_ALTERNATIVES_LIBRARY', 'return ({' + cut('/* STAGE2_RUST_QUESTIONS_BEGIN */', '/* STAGE2_RUST_QUESTIONS_END */') + '}).rust')(
  new Function('return ' + cut('const RUST_ALTERNATIVES_LIBRARY = {', '\n  };\n').replace(/^[^{]*/, ''))());
const ENGINES = { cpp: CppEngine, cuda: CudaEngine, hip: HipEngine };
const QUESTIONS = { rust: rustBank, ...Object.fromEntries(Object.keys(ENGINES).map((t) => [t, loadTrackQuestions(tpl, t)])) };
const TRACKS = Object.keys(QUESTIONS);

/** What the engine of the track says about the signs of `code`, '' when it can read them. */
function said(track, code) {
  if (track !== 'rust') return ENGINES[track].lex(code).err || '';
  const { detail = '' } = Rust.grade(code, rustBank.introductory[0]);
  return /never ends|does not belong here/.test(detail) ? detail : '';
}

/** [{at, code}]: the runs of indented lines that hold colour tags other than bold, as a learner reads them. A table is no code. */
function pieces(name, text) {
  const out = [];
  let run = [], from = 0;
  const flush = () => {
    const raw = run.join('\n');
    if (/<<(teal|amber|green|blue|purple)>>/.test(raw) && /[;{}]/.test(raw)) out.push({ at: name + ':' + from, code: raw.replace(/<<\/?(teal|amber|green|blue|purple|dim|bold|red|qid|sec)>>/g, '') });
    run = [];
  };
  text.replace(/\r\n?/g, '\n').split('\n').forEach((line, i) => {
    if (!/^ {4}/.test(line)) return flush();
    if (!run.length) from = i + 1;
    run.push(line.slice(4));
  });
  flush();
  return out;
}

const texts = [];                             // [track, piece]
for (const t of TRACKS) {
  const files = [...['cheatsheet', ...TIER_ORDER.map((x) => 'tier-' + x)].map((n) => `src/content/${t}/${n}.md`),
    ...fs.readdirSync(path.join(REPO, 'src/content/beginner', t)).filter((n) => /^page-\d+\.md$/.test(n)).map((n) => `src/content/beginner/${t}/${n}`)];
  for (const f of files) for (const p of pieces(f, fs.readFileSync(path.join(REPO, f), 'utf8'))) texts.push([t, p]);
  for (const { q } of flattenTiers(QUESTIONS[t])) q.hints.forEach((h, k) => {
    for (const m of h.matchAll(/`([^`]+)`/g)) if (/;/.test(m[1])) texts.push([t, { at: `${q.id}, hint ${k + 1}`, code: m[1] }]);
  });
}
const problems = texts.map(([t, p]) => [p.at, said(t, p.code)]).filter(([, e]) => e).map(([at, e]) => `[signs] ${at}: ${e}`);
const count = (t) => texts.filter(([x]) => x === t).length;
for (const t of TRACKS) if (count(t) < 60) problems.push(`[count] ${t}: only ${count(t)} pieces found, the reader of the texts is broken`);

const block = (code) => pieces('x', '# T\n\n      ' + code.replace(/(\S+)/, '<<teal>>$1<</teal>>') + '\n')[0].code;
const cases = [
  ...Object.keys(ENGINES).flatMap((t) => [[t, 'float a = 0f;'], [t, "int a = 4';"], [t, 'int a = 08;'], [t, 'std::cout << "a;'], [t, 'int a = 1; /* b']]),
  ['rust', 'let a = 1; /* b'], ['rust', '#[odd] let a = 1;'],
];
for (const [t, code] of cases) if (!said(t, block(code))) problems.push(`[selftest] ${t}: ${JSON.stringify(code)} must be red`);
problems.forEach((p) => console.log('FAIL ' + p));
console.log(`lesson_lexers: ${TRACKS.map((t) => t + ' ' + count(t)).join(', ')} pieces; self-test ${cases.length} broken pieces: ${problems.length ? problems.length + ' problems' : 'ok'}`);
process.exit(problems.length ? 1 : 0);
