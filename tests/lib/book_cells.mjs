/**
 * The cells of a book in the page's own engine (docs/v5/BOOK-CPP.md B48, READER.md R81, R82).
 *   node tests/lib/book_cells.mjs [cpp|rust|cuda|hip]
 * tests/book_gate.py sends the `cell` widgets of `build.py --dump-book <track>` as JSON on stdin.
 *
 *   task  `key` and every `accept` pass; each `reject` fails with its part of the engine's
 *         message; in the chapters beg and intro a coach line or `miss` answers each reject,
 *         so the reader never sees the engine's own words.
 *         tests/fixtures/book_replies.json holds what readers typed into the cells of every written chapter, right
 *         and wrong, and the start of the reply each must get (chunk 15's reviews, B51 and B52): by
 *         section/id for C++, and in tests/fixtures/book_replies.<track>.json for another book.
 *   vary  the code lexes for every slot value that the gate runs, and with one `;` taken out.
 *
 * One problem per line; exit 1 when there is any, or when nothing was graded.
 */
import fs from 'fs';
import { loadCellEngine } from './template_extract.mjs';

const track = process.argv[2] || 'cpp', Engine = loadCellEngine(track);
const replies = new URL(`../fixtures/book_replies${track === 'cpp' ? '' : '.' + track}.json`, import.meta.url);
const REPLIES = fs.existsSync(replies) ? JSON.parse(fs.readFileSync(replies, 'utf8')) : {};
const problems = [];
let graded = 0;

/** The throwaway question of R81. `given` goes to the engine as the prelude. */
export function cellQuestion(d) {
  return { id: '_book', ctx: { ...d.ctx, ...(d.given.length ? { prelude: d.given.join('\n') } : {}) },
    assertion: { type: 'pattern', structure: d.key, ...(d.accept.length ? { structure_alts: d.accept } : {}), ...(d.needs ? { required: d.needs } : {}), ...(d.free ? { free_names: d.free } : {}), ...(d.closures ? { closure_types: d.closures, binding_types: Object.fromEntries([...d.key.matchAll(/let (\w+)\s*=\s*(?:move\s*)?\|/g)].map((m) => [m[1], '{closure}'])) } : {}) } };
}

/** What a cell shows for a wrong answer: the first coach line that fits, else `miss`, else the engine. */
const shown = (d, code, detail) => (d.coach.find(([re]) => new RegExp(re).test(code)) || [, d.miss || detail])[1];

for (const w of JSON.parse(fs.readFileSync(0, 'utf8'))) {
  const id = `${w.section}/${w.id}`, d = w.d;
  const say = (msg) => problems.push(`${id}: ${msg}`);
  const early = /^(beg|intro)\./.test(w.section);
  if (d.form === 'vary') {
    for (const { code } of w.runs) {
      graded += 1;
      try { Engine.lex(code); Engine.lex(code.replace(';', '')); } catch (e) { say(`[R82] ${e.message}`); }
    }
    continue;
  }
  if (d.form !== 'task') continue;
  // As KINDS.cell in book-reader.js: the Rust engine compares with one line at a time.
  const each = track === 'rust' ? [d.key, ...d.accept].map((key) => cellQuestion({ ...d, key, accept: [] })) : [cellQuestion(d)];
  const grade = (code) => {
    graded += 1;
    try { const all = each.map((q) => Engine.grade(code, q)); return all.find((r) => r.ok) || all[0]; } catch (e) { return { ok: null, detail: String(e) }; }
  };
  for (const code of [d.key, ...d.accept]) {
    const r = grade(code);
    if (r.ok !== true) say(`[B48] ${JSON.stringify(code)} must pass, got: ${r.detail}`);
  }
  if (d.start && grade(d.start).ok) say(`[B48] the starting text ${JSON.stringify(d.start)} is the answer already`);
  for (const [code, part] of w.reject) {
    const r = grade(code), text = r.ok === false ? shown(d, code, r.detail) : '';
    if (r.ok !== false) say(`[B48] the reject ${JSON.stringify(code)} must fail, got: ${JSON.stringify(r)}`);
    else if (!String(r.detail).includes(part)) say(`[B48] the reject ${JSON.stringify(code)} fails with ${JSON.stringify(r.detail)}, without ${JSON.stringify(part)}`);
    else if (early && (text === r.detail || /\bstructure\b/i.test(text))) say(`[R81] ${JSON.stringify(code)} would show the engine's words: ${JSON.stringify(text)}`);
  }
  for (const [code, want] of Object.entries(REPLIES[id] || {})) {
    const r = grade(code), got = r.ok === true ? 'Yes' : r.ok === false ? shown(d, code, r.detail) : `no verdict: ${r.detail}`;
    if (!got.startsWith(want)) say(`[R81] ${JSON.stringify(code)} must get ${JSON.stringify(want)}, got: ${JSON.stringify(got)}`);
  }
}
problems.forEach((p) => console.log(p));
if (!graded) console.log('no cell was graded');
process.exit(problems.length || !graded ? 1 : 0);
