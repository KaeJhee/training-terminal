/**
 * What the C++ book and glossary may not give away (docs/v5/BOOK-CPP.md 7, B30-B35).
 * Pure functions over the JSON of `build.py --dump-book cpp`; tests/answer_leak.mjs runs them.
 */
import { BARS, STATEMENT_MIN_TOKENS, maskedTokens, dice } from './near_copy.mjs';

export const KEY_MIN_TOKENS = 14;          // B31: shorter keys are ordinary C++
export const EXAM_MIN_TOKENS = 6;          // B34
export const PROMPT_RUN = 8;               // B35, and B34 for the prompts of exam items

const bare = (code) => code.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/[ \t]+$/gm, '').trim();
const spansOf = (text) => text.split('`').filter((_, k) => k % 2 === 1);
const combine = (lists) => lists.reduce((acc, xs) => acc.flatMap((a) => xs.map((x) => a.concat([x]))), [[]]);
const fillIn = (code, fill) => code.replace(/\[\[([1-3])\]\]/g, (_, n) => fill[n - 1]);

/** Every text a string of `d` holds, without code (HTML of code, keys, patterns). */
function textsOf(d) {
  const out = [];
  const walk = (v, key) => {
    if (typeof v === 'string') { if (!['h', 'given', 'code', 'key', 'start', 'accept', 'out', 'id', 'fmt', 'fix', 'form', 'k', 'sig'].includes(key)) out.push(v); }
    else if (Array.isArray(v)) { if (key === 'coach') v.forEach(([, text]) => out.push(text)); else if (key !== 'pieces') v.forEach((x) => walk(x, key)); else v.forEach((p) => out.push(p[1], p[2])); }
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => walk(x, k));
  };
  walk(d, '');
  return out;
}

/** { codes: [{ where, line, scope, code, whole }], texts: [{ where, line, text }] } of a dump.
 *  `whole` marks a piece that B31, B32 and B34 read line by line; the others are parts of those. */
export function bookPieces(dump) {
  const codes = [], texts = [];
  const file = (kind, name) => `${kind}/${dump.track}/${name}`;
  const add = (at, scope, code, whole = true) => { if (code && code.trim()) codes.push({ ...at, scope, code: code.trim(), whole }); };
  const spans = (at, text) => {
    const xs = spansOf(text).map((s) => s.trim()).filter(Boolean);
    xs.forEach((x) => add(at, 'inline code', x, false));
    if (xs.length > 1) { add(at, 'inline code joined', xs.join('\n'), false); add(at, 'inline code joined', xs.join(' '), false); }
  };
  for (const b of dump.blocks) add({ where: file('books', b.file), line: b.line, section: b.section }, `block ${b.id}`, b.code);
  for (const sid of new Set(dump.blocks.map((b) => b.section))) {
    const bs = dump.blocks.filter((b) => b.section === sid);
    if (bs.length > 1) add({ where: file('books', bs[0].file), line: bs[0].line, section: sid }, 'the blocks of the section joined', bs.map((b) => b.code).join('\n'), false);
  }
  for (const w of dump.widgets) {
    const at = { where: file('books', w.file), line: w.line, section: w.section }, d = w.d;
    textsOf(d).forEach((text) => { texts.push({ ...at, text }); spans(at, text); });
    if (w.kind === 'anatomy') add(at, 'anatomy', d.code.join('\n'));
    if (w.kind === 'scene') d.steps.forEach((s) => s.parts.filter((p) => p.k === 'expr').forEach((p) => add(at, 'scene', p.text.replace(/[{}]/g, ''))));
    if (w.kind === 'cell' && w.runs) w.runs.forEach((r) => add(at, 'cell', r.code));
    else if (w.kind === 'cell') {
      const given = (Array.isArray(d.given) ? d.given : [d.given || '']).join('\n');
      for (const code of [given, d.start, d.key, ...(d.accept || []), (d.form === 'run' ? d.code : []).join('\n')]) add(at, 'cell', code);
      if (given) for (const code of [d.key, ...d.accept]) add(at, 'cell with its given code', given + '\n' + code, false);
    }
  }
  for (const { section, file: name, line, given, item } of dump.items) {
    const at = { where: file('books', name), line, section };
    textsOf(item).forEach((text) => { texts.push({ ...at, text }); spans(at, text); });
    const code = (item.code || []).join('\n');
    add(at, 'question', given);
    for (const fill of combine((item.blanks || []).map((b) => b.accept))) add(at, 'question', fillIn(code, fill));
    if (item.fix) { add(at, 'question', item.fix); add(at, 'question', item.code.map((l, k) => (k + 1 === item.answer ? item.fix : l)).join('\n')); }
    (item.options || []).forEach((o) => add(at, 'answer choice', o.text));
  }
  for (const p of dump.prose) {
    const at = { where: file('books', p.file), line: p.line, section: p.section };
    texts.push({ ...at, text: p.text });
    spans(at, p.spans.map((s) => '`' + s + '`').join(' '));
  }
  for (const e of dump.glossary) {
    const at = { where: file('glossary', e.file), line: e.line, section: e.id };
    texts.push({ ...at, text: e.def });
    spans(at, e.def);
    add(at, 'example', e.example);
    if (e.given) add(at, 'example with its given code', e.given + '\n' + e.example);
  }
  return { codes, texts };
}

/** B30: what a reader could paste, each spelling once: with and without comments, and line by line. */
export function gradingUnits(codes) {
  const seen = new Set(), out = [];
  for (const c of codes) {
    const lines = c.whole ? c.code.split('\n').map((code) => [code, 'one line']) : [];
    for (const [code, variant] of [[c.code, 'as written'], [bare(c.code), 'without comments'], ...lines]) {
      const text = code.trim();
      if (!/\w\W|\W\w/.test(text) || seen.has(text)) continue;       // one token cannot be an answer
      seen.add(text);
      out.push({ file: c.where, line: c.line, region: 'book', section: c.section, scope: c.scope, variant, code: text, raw: text });
    }
  }
  return out;
}

/** Every run of whole lines of a piece, comments and blank lines dropped. */
function* runsOf(code) {
  const lines = bare(code).split('\n').filter((l) => l.trim());
  for (let i = 0; i < lines.length; i++) for (let j = i + 1; j <= lines.length; j++) yield lines.slice(i, j).join('\n');
}

/** maskedTokens, which keeps the name in `std::vector<int> v(3)` because it looks called: a variable is masked here too. */
function masked(E, code) {
  let m = null;
  try { m = maskedTokens(E, code); } catch (e) { /* half a literal: no answer either */ }
  if (!m) return null;
  const vars = new Set(declaredNames(E, code).filter((d) => d.kind === 'var').map((d) => d.name));
  return m.texts.map((x, i) => (m.toks[i].t === 'id' && vars.has(x) ? 'ID' : x));
}

/** B31. `keys`: [{ id, src }]. Returns the worst run per piece and key over the bar. */
export function bookNearCopies(E, codes, keys) {
  const long = keys.map((k) => ({ ...k, m: masked(E, k.src) })).filter((k) => k.m && k.m.length >= KEY_MIN_TOKENS);
  const over = new Map(), seen = new Set();
  let top = { v: 0 }, runs = 0;
  for (const c of codes.filter((x) => x.whole)) for (const code of runsOf(c.code)) {
    if (seen.has(code)) continue;
    seen.add(code);
    const m = masked(E, code);
    if (!m || m.length < STATEMENT_MIN_TOKENS) continue;
    runs++;
    for (const k of long) {
      const v = dice(m, k.m);
      const hit = { v, where: `${c.where}:${c.line}`, scope: c.scope, id: k.id, code: code.replace(/\s+/g, ' ') };
      if (v > top.v) top = hit;
      const at = hit.where + '>' + k.id;
      if (v > BARS.statement + 1e-9 && (!over.has(at) || v > over.get(at).v)) over.set(at, hit);
    }
  }
  return { over: [...over.values()], top, runs, keys: long.length };
}

const NOT_TYPES = new Set(('return new delete throw else case goto using typename sizeof operator template namespace public private '
  + 'protected if while for switch do try catch this true false nullptr default break continue co_return friend explicit virtual inline '
  + 'static mutable extern constexpr alignas struct class enum union').split(' '));
const QUALIFIERS = new Set(['const', 'constexpr', 'static', 'inline', 'mutable', 'extern', 'virtual', 'explicit', 'struct', 'class', 'volatile']);
const CPP_TYPES = new Set('int long short unsigned signed char bool float double void auto size_t'.split(' '));

/** Names that `code` declares: [{ name, kind: 'type' | 'var' | 'fn' | 'method' | 'param' }]. A name between
 *  parentheses is a `param`; template parameters are left out. */
export function declaredNames(E, code) {
  let toks;
  try { toks = E.lex(code).toks || []; } catch (e) { return []; }
  toks = toks.filter((t) => t.t !== 'pp');
  for (let i = 0; i < toks.length; i++) {                // `template <...>` starts a declaration, as `;` does
    if (toks[i].v !== 'template' || !toks[i + 1] || toks[i + 1].v !== '<') continue;
    let d = 0, j = i + 1;
    for (; j < toks.length; j++) { if (toks[j].v === '<') d++; else if (/^>+$/.test(toks[j].v)) d -= toks[j].v.length; if (d <= 0) break; }
    toks.splice(i, j - i + 1, { t: 'punct', v: ';' });
  }
  const v = (i) => (toks[i] ? toks[i].v : '');
  const isId = (i) => !!toks[i] && toks[i].t === 'id';
  const out = [], open = [];                     // open: '(' '[' '{' or 'S' for the braces of a struct
  let structAhead = false;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i], p = v(i - 1), n = v(i + 1);
    if (t.t === 'punct') {
      if (t.v === '(' || t.v === '[') open.push(t.v);
      else if (t.v === '{') { open.push(structAhead ? 'S' : '{'); structAhead = false; }
      else if (t.v === ')' || t.v === ']' || t.v === '}') open.pop();
      else if (t.v === ';') structAhead = false;
      if (t.v === '[' && ['auto', '&', '&&'].includes(p)) for (let j = i + 1; toks[j] && v(j) !== ']'; j++) if (isId(j)) out.push({ name: v(j), kind: 'var' });
      continue;
    }
    if (t.t !== 'id' || ['::', '.', '->'].includes(p)) continue;
    if ((t.v === 'struct' || t.v === 'class') && !['<', ',', 'enum'].includes(p)) { structAhead = true; continue; }
    if (NOT_TYPES.has(t.v) || QUALIFIERS.has(t.v) || CPP_TYPES.has(t.v)) continue;
    if (['struct', 'class', 'enum', 'union'].includes(p) && !['<', ','].includes(v(i - 2))) { if (n !== ';' || p !== 'enum') out.push({ name: t.v, kind: 'type' }); continue; }
    if (p === 'using' && n === '=') { out.push({ name: t.v, kind: 'type' }); continue; }
    if (!['=', ';', '(', '{', '[', ',', ')', ':', ''].includes(n)) continue;
    // Back to the start of the declaration: type names, `::`, `<...>`, `*`, `&` and qualifiers only.
    let j = i - 1, angle = 0, types = 0, known = false, good = true;
    for (; j >= 0; j--) {
      const x = v(j);
      if (angle === 0 && [';', '{', '}', '(', ')', ',', ':'].includes(x)) break;
      if (x === '>' || x === '>>') angle += x.length;
      else if (x === '<') { angle -= 1; known = true; if (angle < 0) { good = false; break; } }
      else if (isId(j)) {
        if (QUALIFIERS.has(x)) { known = true; continue; }
        if (NOT_TYPES.has(x) && x !== 'typename') { good = false; break; }
        if (angle === 0 && isId(j + 1) && !QUALIFIERS.has(v(j + 1)) && j + 1 !== i && !CPP_TYPES.has(x)) { good = false; break; }
        types += angle === 0;
        known = known || CPP_TYPES.has(x) || /^[A-Z]/.test(x);
      } else if (x === '::') known = true;
      else if (angle === 0 && !['*', '&', '&&', '...'].includes(x)) { good = false; break; }
    }
    // `T name(...)` is a variable when a `;` follows and the parentheses hold values, not parameters.
    let shut = i + 1, params = v(i + 2) === ')';
    for (let d = 0; n === '(' && shut < toks.length; shut++) {
      d += { '(': 1, ')': -1 }[v(shut)] || 0;
      if (d === 0) break;
      params = params || (isId(shut) && (CPP_TYPES.has(v(shut)) || v(shut) === 'const' || isId(shut - 1)));
    }
    const direct = n === '(' && v(shut + 1) === ';' && !params;
    const inParens = open[open.length - 1] === '(';
    if (!good || !types || angle > 0 || (!known && (inParens || !isId(i - 1)))) continue;
    out.push({ name: t.v, kind: inParens ? 'param' : n !== '(' || direct ? 'var' : open[open.length - 1] === 'S' ? 'method' : 'fn' });
  }
  return out;
}

/* B32. Three method names of the bank are ordinary words, reserved for member functions only; the fields
   of its structs in FREE_FIELDS are ordinary words too, and B30 and B31 still see code built on them. */
export const RESERVED_METHODS = ['size', 'at', 'sum'];
const FREE_FIELDS = ['data', 'rows', 'cols', 'weight', 'bias'];

/** B32: the names that the keys, preludes and heads of `questions` declare. Parameters and names of one letter are free. */
export function reservedNames(E, questions) {
  const out = new Map();
  for (const q of questions) {
    const c = q.ctx || {}, a = q.assertion || {};
    for (const code of [a.structure, ...(a.structure_alts || []), c.prelude, c.pre, [c.head, a.structure, c.tail].filter(Boolean).join('\n')]) {
      for (const d of code ? declaredNames(E, code) : []) if (d.name.length > 1 && d.kind !== 'param' && ![...RESERVED_METHODS, ...FREE_FIELDS].includes(d.name) && !out.has(d.name)) out.set(d.name, q.id);
    }
  }
  return out;
}

export function reservedInBook(E, codes, reserved) {
  const out = new Map();
  for (const c of codes.filter((x) => x.whole)) for (const d of declaredNames(E, bare(c.code))) {
    const bad = d.kind === 'method' && RESERVED_METHODS.includes(d.name) ? 'a member function' : reserved.has(d.name) ? reserved.get(d.name) : null;
    if (bad) out.set(`${c.where}:${c.line}>${d.name}`, { where: `${c.where}:${c.line}`, scope: c.scope, name: d.name, of: bad });
  }
  return [...out.values()];
}

const flat = (s) => s.replace(/\s+/g, '').toLowerCase();
const words = (s) => s.replace(/`/g, '').toLowerCase().match(/[\p{L}\p{N}_]+/gu) || [];

/** B34, B35. `prompts`: [{ id, prompt }]; `exam`: beginner exam items. Returns [{ where, id, why }]. */
export function promptLeaks({ codes, texts }, prompts, exam, E) {
  const out = [], grams = new Map();
  for (const { id, prompt } of prompts) {
    const w = words(prompt);
    for (let i = 0; i + PROMPT_RUN <= w.length; i++) {
      const gram = w.slice(i, i + PROMPT_RUN).join(' ');
      if (!grams.has(gram)) grams.set(gram, id);
    }
  }
  for (const t of texts) {
    const w = words(t.text);
    for (let i = 0; i + PROMPT_RUN <= w.length; i++) {
      const id = grams.get(w.slice(i, i + PROMPT_RUN).join(' '));
      if (id) { out.push({ where: `${t.where}:${t.line}`, id, why: `quotes its prompt: ${JSON.stringify(w.slice(i, i + PROMPT_RUN).join(' '))}` }); break; }
    }
  }
  const secret = new Map();
  for (const it of exam) {
    const fills = combine((it.blanks || []).map((b) => b.accept)), code = (it.code || []).join('\n'), q = it.q || {};
    const a = q.assertion || {};
    const all = [code, it.fix, ...fills.map((f) => fillIn(code, f)), ...(it.steps || []).map((s) => s.line), a.structure, ...(a.structure_alts || [])];
    for (const src of all.filter(Boolean)) {
      let n = 0;
      try { n = E.lex(src).toks.length; } catch (e) { n = src.split(/\W+/).length; }
      if (n >= EXAM_MIN_TOKENS) secret.set(flat(bare(src)), it.id);
    }
  }
  for (const c of codes.filter((x) => x.whole)) for (const code of runsOf(c.code)) {
    const id = secret.get(flat(code));
    if (id) { out.push({ where: `${c.where}:${c.line}`, id, why: `shows the code of an exam item: ${JSON.stringify(code)}` }); break; }
  }
  return out;
}
