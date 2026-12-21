/**
 * What tests/beginner_rust.py needs from JavaScript, as JSON on stdout:
 *   node tests/lib/beg_rust.mjs < { "texts": [{"item": {...}, "input": "..."}], "grade": [{"q": {...}, "code": "..."}] }
 *     { questions: [...], texts: [the text a learner reads for each input], ok: [RustEngine's verdicts] }
 * `questions` is the Rust core bank in order; a `q` that is a text is the id of one of them. The text
 * of a `write` item comes from its `coach` and `miss`, that of the other formats from
 * GuidedEngine.grade, and only for a refused input: "" when the input is right.
 */
import fs from 'fs';
import { TIER_ORDER, loadGradeHelpers, loadGuidedEngine, readTemplate } from './template_extract.mjs';

const tpl = readTemplate();
function block(start, end) {
  const a = tpl.indexOf(start), b = tpl.indexOf(end, a);
  if (a < 0 || b < 0) throw new Error(start.trim() + ' not found in the template');
  return tpl.slice(a, b + end.length);
}
const constant = (name, lib) => new Function('RUST_ALTERNATIVES_LIBRARY',
  'return (' + block(`\n  const ${name} = {\n`, '\n  };\n').replace(/^\s*const \w+ = /, '').replace(/;\s*$/, '') + ')')(lib);
const { truncate } = loadGradeHelpers();
const RustEngine = new Function('truncate', block('\n  class RustEngine {\n', '\n  }\n') + '\nreturn RustEngine;')(truncate);
const G = loadGuidedEngine(tpl);
const bank = constant('QUESTIONS', constant('RUST_ALTERNATIVES_LIBRARY')).rust;
const questions = TIER_ORDER.flatMap((t) => bank[t] || []), byId = new Map(questions.map((q) => [q.id, q]));
const { texts = [], grade = [] } = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
const said = ({ item, input }) => {
  if (item.fmt === 'write') return RustEngine.grade(input, item.q).ok ? '' : G.coachText(item, input);
  const r = G.grade(item, input, { lang: 'rust', step: 0, misses: 0 });
  return r.ok ? '' : r.detail;
};
process.stdout.write(JSON.stringify({
  questions, texts: texts.map(said),
  ok: grade.map(({ q, code }) => RustEngine.grade(code, typeof q === 'string' ? byId.get(q) : q).ok === true),
}));
