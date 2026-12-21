/**
 * What tests/beginner_python.py and beginner_sql.py need from JavaScript, as JSON on stdout:
 *   node tests/lib/beg_bank.mjs python < [{"item": {...}, "input": "..."}, ...]
 *     { questions: [...], hidden: {id: [checks]}, texts: [the text a learner reads for each input] }
 * `questions` is the track's core bank in order. The text of a `write` item comes from its
 * `coach` and `miss`, that of the other formats from GuidedEngine.grade (LEARNING.md L-12, L-13).
 */
import fs from 'fs';
import { TIER_ORDER, loadGuidedEngine, readTemplate } from './template_extract.mjs';

const tpl = readTemplate(), track = process.argv[2];
/** `const NAME = {...};` with its closing brace at two spaces, evaluated. */
function constant(name, lib = {}) {
  const a = tpl.indexOf(`\n  const ${name} = {\n`), b = tpl.indexOf('\n  };\n', a);
  if (a < 0 || b < 0) throw new Error('const ' + name + ' not found in the template');
  // eslint-disable-next-line no-new-func
  return new Function('RUST_ALTERNATIVES_LIBRARY', 'return (' + tpl.slice(tpl.indexOf('{', a), b + 4) + ')')(lib);
}
const G = loadGuidedEngine(tpl);
const bank = constant('QUESTIONS', constant('RUST_ALTERNATIVES_LIBRARY'))[track];
const asked = JSON.parse(fs.readFileSync(0, 'utf8') || '[]');
process.stdout.write(JSON.stringify({
  questions: TIER_ORDER.flatMap((t) => bank[t] || []),
  hidden: track === 'python' ? constant('PYTHON_HIDDEN') : {},
  texts: asked.map(({ item, input }) => (item.fmt === 'write' ? G.coachText(item, input) : G.grade(item, input, { lang: track, step: 0, misses: 0 }).detail)),
}));
