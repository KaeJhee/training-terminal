/**
 * The part of lint E77.4 that needs the grader (docs/v5/ENGINEERING.md E65, E66):
 * GuidedEngine must accept every answer an item calls right, and refuse every wrong
 * answer it lists. tests/beginner_guards.py runs it on the fixture and on every
 * track under src/content/beginner/. It also asks GuidedEngine.problems about each
 * line of code an item accepts, and JavaScript about each `coach` pattern.
 *
 *   node tests/lib/guided_selfcheck.mjs <folder with items.json and exam.json> ...
 *   node tests/lib/guided_selfcheck.mjs beginner-bundle.js     the same for the items as shipped
 *   node tests/lib/guided_selfcheck.mjs --problems < [[language, line], ...]
 *
 * The last form prints the E66 reasons for each line, as JSON.
 * Exit 1 on a problem, or when nothing was graded.
 */
import fs from 'fs';
import path from 'path';
import { loadGuidedEngine } from './template_extract.mjs';

const GuidedEngine = loadGuidedEngine();
if (process.argv[2] === '--problems') {
  const rows = JSON.parse(fs.readFileSync(0, 'utf8'));
  console.log(JSON.stringify(rows.map(([lang, line]) => GuidedEngine.problems(line, lang))));
  process.exit(0);
}

const problems = [];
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
  return [...new Set(fills.flatMap((f) => item.code.map((l) => l.replace(/\[\[([1-3])\]\]/g, (m, n) => f[n - 1]))))];
}

/** [{ track, exam, items }] of a folder with the sources, or of a built bundle. */
function sets(at) {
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
        try { new RegExp(re); } catch (e) { problems.push(`${item.id}: coach ${JSON.stringify(re)}: ${e.message}`); }
      }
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
problems.slice(0, 40).forEach((p) => console.log('PROBLEM ' + p));
console.log(`guided_selfcheck: ${graded} answers graded, ${problems.length} problems`);
process.exit(problems.length || !graded ? 1 : 0);
