/**
 * The part of lint E77.4 that needs the grader (docs/v5/ENGINEERING.md E65, E66):
 * GuidedEngine must accept every answer an item calls right, and refuse every wrong
 * answer it lists. tests/beginner_guards.py runs it on the fixture and on every
 * track under src/content/beginner/.
 *
 *   node tests/lib/guided_selfcheck.mjs <folder with items.json and exam.json> ...
 *
 * Exit 0 with a NOTICE while the template has no `class GuidedEngine`, 1 on a problem.
 */
import fs from 'fs';
import path from 'path';
import { readTemplate, extractClassBlock } from './template_extract.mjs';

const tpl = readTemplate();
if (!/^  class GuidedEngine \{$/m.test(tpl)) {
  console.log('NOTICE: the template has no class GuidedEngine yet, so no answer was graded');
  process.exit(0);
}
// E65: the class uses no name from outside itself.
// eslint-disable-next-line no-new-func
const GuidedEngine = new Function(extractClassBlock(tpl, 'GuidedEngine', '/* END_GUIDED_ENGINE */')
  + '\nreturn GuidedEngine;')();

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

for (const dir of process.argv.slice(2)) {
  for (const file of ['items.json', 'exam.json']) {
    const at = path.join(dir, file);
    if (!fs.existsSync(at)) continue;
    const doc = JSON.parse(fs.readFileSync(at, 'utf8'));
    for (const item of doc.items) {
      if (item.fmt === 'write') continue;          // the track's own engine grades it (C4)
      for (const [input, more, right] of claims(item)) {
        const ctx = Object.assign({ lang: doc.track, exam: file === 'exam.json', step: 0,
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
