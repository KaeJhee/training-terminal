/**
 * The part of lint E77.4 that needs the grader (docs/v5/ENGINEERING.md E65, E66):
 * GuidedEngine must accept every answer an item calls right, and refuse every wrong
 * answer it lists. tests/beginner_guards.py runs it on the fixture and on every
 * track under src/content/beginner/. It also asks GuidedEngine.problems about each
 * line of code an item accepts, and JavaScript about each `coach` pattern: it must
 * compile, and answer within COACH_MS on hostile lines of 500 characters. A `fix` that
 * GuidedEngine reads as one of the item's own lines corrects nothing.
 *
 *   node tests/lib/guided_selfcheck.mjs <folder with items.json and exam.json> ...
 *   node tests/lib/guided_selfcheck.mjs beginner-bundle.js     the same for the items as shipped
 *   node tests/lib/guided_selfcheck.mjs --sets < [{track, exam, items}, ...]   the questions of the book
 *   node tests/lib/guided_selfcheck.mjs --problems < [[language, line], ...]
 *
 *   node tests/lib/guided_selfcheck.mjs --folded   the code points that _fold changes, as JSON
 *
 * The --problems form prints the E66 reasons for each line, as JSON.
 * Exit 1 on a problem, or when nothing was graded.
 */
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { loadGuidedEngine } from './template_extract.mjs';

const COACH_MS = 100;
/* `--time`, for this file's own use: [pattern, [a right line, ...]] pairs on stdin, one
   line out per pattern with the slowest answer in ms. A pattern may never answer, so this
   runs in a child process, which the parent stops; it also ends itself between two
   patterns after 2 s, and the parent goes on from there. */
if (process.argv[2] === '--time') {
  const began = Date.now();
  for (const [source, lines] of JSON.parse(fs.readFileSync(0, 'utf8'))) {
    if (Date.now() - began > 2000) break;
    const re = new RegExp(source);
    const units = new Set([' ', '\t', 'a', 'A', '_', '0', '"', "'", '<', '=', ';', ':', ',', '.', '-', '(', 'a ', ' \t', 'a_', 'a"', '\u201C', '\n',
      ...(source.match(/[A-Za-z_]\w*|[^\w\s\\]/g) || [])]);
    const starts = new Set(['']);
    for (const l of lines) for (const m of l.matchAll(/\w+|[^\w\s]+|\s+/g)) starts.add(l.slice(0, m.index + m[0].length));
    let worst = 0;
    search: for (const start of starts) for (const unit of units) {
      const text = (start + unit.repeat(500)).slice(0, 499) + '\u0001';
      let ms = Infinity;                                   // the better of two, so a pause of the machine is no finding
      for (let k = 0; k < 2 && ms > COACH_MS; k++) {
        const t0 = process.hrtime.bigint();
        re.test(text);
        ms = Math.min(ms, Number(process.hrtime.bigint() - t0) / 1e6);
      }
      worst = Math.max(worst, ms);
      if (worst > COACH_MS) break search;
    }
    fs.writeSync(1, worst.toFixed(1) + '\n');
  }
  process.exit(0);
}

/** The slowest answer of each pattern in ms; Infinity for one that had to be stopped. */
function timeCoach(rows) {
  const out = [];
  while (out.length < rows.length) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--time'],
      { input: JSON.stringify(rows.slice(out.length)), timeout: 8000, encoding: 'utf8' });
    const got = (r.stdout || '').split('\n').filter(Boolean).map(Number);
    out.push(...got);
    if (r.status !== 0) out.push(Infinity);
    else if (!got.length) throw new Error('--time gave no answer: ' + r.stderr);
  }
  return out;
}

const GuidedEngine = loadGuidedEngine();
if (process.argv[2] === '--folded') {
  const points = Array.from({ length: 0x10000 }, (_, k) => k).filter((k) => GuidedEngine._fold(String.fromCharCode(k)) !== String.fromCharCode(k));
  console.log(JSON.stringify(points));
  process.exit(0);
}
if (process.argv[2] === '--problems') {
  const rows = JSON.parse(fs.readFileSync(0, 'utf8'));
  console.log(JSON.stringify(rows.map(([lang, line]) => GuidedEngine.problems(line, lang))));
  process.exit(0);
}

const problems = [], coach = [];
let graded = 0;

/** Every way to take one entry of each list. */
const combine = (lists) => lists.reduce((acc, xs) => acc.flatMap((a) => xs.map((x) => a.concat([x]))), [[]]);
const list = (v) => (Array.isArray(v) ? v : [v]);

/** [input, ctx, right] for everything `item` says about its own answers. */
function claims(item) {
  const out = [];
  if (item.fmt === 'type_along') {
    item.steps.forEach((s, step) => out.push([s.line, { step }, true]));
  } else if (item.fmt === 'fill_gap') {
    const right = item.sets || combine(item.blanks.map((b) => b.accept));
    right.forEach((f) => out.push([f, {}, true]));
    item.blanks.forEach((b, k) => (b.wrong || []).forEach((w) => list(w.input).forEach((x) => {
      const f = right[0].slice(); f[k] = x;
      out.push([f, {}, false]);
    })));
  } else if (item.fmt === 'spot_mistake') {
    const n = (item.target === 'token' ? item.tokens : item.code).length;
    for (let k = 1; k <= n; k++) out.push([String(k), {}, k === item.answer]);
  } else if (item.options) {
    const order = item.options.map((_, k) => k);
    [order, order.slice().reverse()].forEach((o) => o.forEach((opt, pos) => {
      out.push([String.fromCharCode(65 + pos), { order: o }, item.options[opt].ok === true]);
    }));
  } else {
    [item.expect].concat(item.accept || []).forEach((x) => out.push([x, {}, true]));
    (item.wrong || []).forEach((w) => list(w.input).forEach((x) => out.push([x, {}, false])));
  }
  return out;
}

/** Every line of code a learner may end up with; the engine must be able to compare it. */
function targets(item) {
  if (item.fmt === 'type_along') return item.steps.map((s) => s.line);
  if (item.fmt === 'spot_mistake') return [item.fix];
  if (item.fmt !== 'fill_gap') return [];
  const fills = item.sets || combine(item.blanks.map((b) => b.accept));
  // The ruler of a drawn table (SQL) is no code, though `--` starts a comment there.
  return [...new Set(fills.flatMap((f) => item.code.map((l) => l.replace(/\[\[([1-3])\]\]/g, (m, n) => f[n - 1]))))].filter((l) => !/^-+(?:\+-+)+$/.test(l));
}

/** [{ track, exam, items }] of a folder with the sources, or of a built bundle. */
function sets(at) {
  if (at === '--sets') return JSON.parse(fs.readFileSync(0, 'utf8'));
  if (at.endsWith('.js')) {
    const { tracks } = JSON.parse(/^window\.BEGINNER_BUNDLE = (.*);\n$/.exec(fs.readFileSync(at, 'utf8'))[1]);
    return Object.entries(tracks).flatMap(([track, t]) => [{ track, exam: false, items: t.items }, { track, exam: true, items: t.exam }]);
  }
  return ['items.json', 'exam.json'].filter((f) => fs.existsSync(path.join(at, f)))
    .map((f) => ({ ...JSON.parse(fs.readFileSync(path.join(at, f), 'utf8')), exam: f === 'exam.json' }));
}

for (const at of process.argv.slice(2)) {
  for (const doc of sets(at)) {
    for (const item of doc.items) {
      for (const line of targets(item).filter((l) => l && l.trim())) {
        const why = GuidedEngine.problems(line, doc.track);
        if (why.length) problems.push(`${item.id}: E66, ${JSON.stringify(line)} has ${why.join(', ')}`);
      }
      for (const [re] of item.coach || (item.q && item.q.coach) || []) {
        try { new RegExp(re); } catch (e) { problems.push(`${item.id}: coach ${JSON.stringify(re)}: ${e.message}`); continue; }
        const a = (item.q && item.q.assertion) || {};
        coach.push([item.id, re, item.steps ? targets(item) : [a.structure, item.q.fallback_expected, item.q.expected_query].filter((x) => typeof x === 'string')]);
      }
      if (item.fmt === 'spot_mistake') item.code.forEach((_, k) => {
        const lines = { fmt: 'type_along', steps: item.code.map((line) => ({ line })) };
        if (GuidedEngine.grade(lines, item.fix, { lang: doc.track, step: k }).ok) problems.push(`${item.id}: \`fix\` ${JSON.stringify(item.fix)} is the same code as line ${k + 1}, so it corrects nothing`);
      });
      if (item.fmt === 'write') continue;          // the track's own engine grades it (C4)
      for (const [input, more, right] of claims(item)) {
        const ctx = Object.assign({ lang: doc.track, exam: doc.exam, step: 0,
          order: (item.options || []).map((_, k) => k) }, more);
        let r;
        try { r = GuidedEngine.grade(item, input, ctx); } catch (e) { r = { error: String(e) }; }
        graded += 1;
        if (!r || r.ok !== right || r.graded !== true) {
          problems.push(`${item.id}: ${JSON.stringify(input)} should be ${right ? 'right' : 'wrong'}, got ${JSON.stringify(r).slice(0, 200)}`);
        }
      }
    }
  }
}
timeCoach(coach.map(([, re, lines]) => [re, lines])).forEach((ms, k) => {
  if (ms > COACH_MS) problems.push(`${coach[k][0]}: coach ${JSON.stringify(coach[k][1])} takes ${ms === Infinity ? 'seconds' : ms + ' ms'} on a line of 500 characters, at most ${COACH_MS} ms (L-12)`);
});
problems.slice(0, 40).forEach((p) => console.log('PROBLEM ' + p));
console.log(`guided_selfcheck: ${graded} answers graded, ${problems.length} problems`);
process.exit(problems.length || !graded ? 1 : 0);
