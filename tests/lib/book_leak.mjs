/**
 * What a book and its glossary may not give away (docs/v5/BOOK-CPP.md 7, B30-B35).
 * Pure functions over the JSON of `build.py --dump-book <track>`; tests/answer_leak.mjs runs them.
 * `E` is the language of the track, from langFor in tests/lib/book_langs.mjs. A course has code in two languages
 * (docs/data/ENGINEERING.md 8): it is read once for each, its code of that language and all of its prose.
 */
import { langFor } from './book_langs.mjs';
import { BARS, STATEMENT_MIN_TOKENS, maskedTokens, dice } from './near_copy.mjs';

export const KEY_MIN_TOKENS = 14;          // B31: shorter keys are ordinary C++
export const EXAM_MIN_TOKENS = 6;          // B34
export const PROMPT_RUN = 8;               // B35, and B34 for the prompts of exam items

const bare = (E, code) => code.replace(E.TOKEN, (t) => (E.comment(t) ? '' : t)).replace(/[ \t]+$/gm, '').trim();
const commentsOf = (E, code) => (code.match(E.TOKEN) || []).filter((t) => E.comment(t)).map((t) => t.replace(/^(?:\/[/*]|#|--)|\*\/$/g, '')).join(' ');
const spansOf = (text) => text.split('`').filter((_, k) => k % 2 === 1);
const combine = (lists) => lists.reduce((acc, xs) => acc.flatMap((a) => xs.map((x) => a.concat([x]))), [[]]);
const fillIn = (code, fill) => code.replace(/\[\[([1-3])\]\]/g, (_, n) => fill[n - 1]);

/** SQL that stands between quote marks in a Python program: `db.execute("SELECT ...")` shows it as well as a SQL block does. */
const PY_TEXT = /[rbfu]{0,2}(?:"""([\s\S]*?)"""|'''([\s\S]*?)'''|"((?:\\.|[^"\\\n])*)"|'((?:\\.|[^'\\\n])*)')/gi;
const PY_TEXTS = new RegExp(`(?:${PY_TEXT.source}\\s*)+`, 'gi');
export const quotedSql = (code) => (code.match(PY_TEXTS) || []).map((run) => [...run.matchAll(PY_TEXT)].map((m) => m[1] || m[2] || m[3] || m[4] || '').join('')
  .replace(/\\n/g, '\n').replace(/\\(["'])/g, '$1').trim()).filter((x) => /^(?:select|with|insert|update|delete|create)\b/i.test(x));
/** The words of a piece of the page's HTML; what stands in <code> keeps its backticks. */
const wordsOf = (html) => html.replace(/<\/?code>/g, '`').replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, '&');

/** Every text a string of `d` holds, without code (HTML of code, keys, patterns). */
function textsOf(d) {
  const out = [];
  const walk = (v, key) => {
    if (typeof v === 'string') { if (!['h', 'given', 'code', 'key', 'start', 'accept', 'out', 'id', 'fmt', 'fix', 'form', 'k', 'sig', 'run', 'rungs'].includes(key)) out.push(v); }
    else if (Array.isArray(v)) { if (key === 'coach' || key === 'also') v.forEach(([, text]) => out.push(text)); else if (key === 'needs' && Array.isArray(v[1])) v[1].forEach(([, text]) => out.push(text)); else if (key !== 'pieces') v.forEach((x) => walk(x, key)); else v.forEach((p) => out.push(p[1], p[2])); }
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => walk(x, k));
  };
  walk(d, '');
  return out;
}

/** A loop without a way out never ends, so it answers nothing; a grader would wait for it once per question. */
export const endless = (code) => /^\s*(?:while\s+(?:True|1)\s*:|while\s*\((?:true|1)\)|for\s*\(;;\))/m.test(code) &&
  !/\b(?:break|return|yield|raise|throw|await|exit)\b/.test(code);

/** Code that stands in a sentence without backticks, cut behind each word, because prose does not say where it ends. */
export function proseCode(track, text) {
  const bare = String(text || '').replace(/`[^`]*`/g, ' ; '), out = new Set(), ends = '(?:(?!\\.\\s|\\.$|[;\\n]).)+';
  const cut = (code, least) => code.trim().split(/(?=\s)/).slice(0, 40).reduce((s, w, k) => { if (k + 1 >= least) out.add((s + w).trim().replace(/[,:)?!]+$/, '')); return s + w; }, '');
  if (track === 'sql') {
    for (const m of bare.matchAll(new RegExp(`\\b(?:SELECT\\s(?=.*\\bFROM\\s)|WITH\\s(?=.*\\bSELECT\\s)|INSERT\\s+INTO\\s|UPDATE\\s+\\w+\\s+SET\\s|DELETE\\s+FROM\\s|CREATE\\s)${ends}`, 'g'))) cut(m[0], 3);
    return [...out];
  }
  for (const m of bare.matchAll(new RegExp(`(?:\\b(?:let|const|var|auto|mut|int|double|float|bool)\\s+)*\\b[A-Za-z_][\\w.]*(?:\\s*,\\s*[A-Za-z_]\\w*)*\\s*=\\s*(?=[^\\s=])${ends}`, 'g'))) cut(m[0], 1);
  for (const m of bare.matchAll(/\b[A-Za-z_][\w.:]*!?\((?:[^()\n]|\((?:[^()\n]|\([^()\n]*\))*\))+\);?/g)) out.add(m[0]);
  // A whole function or type: from its first word to the last brace of the line.
  if (track !== 'python') for (const m of bare.matchAll(/\b(?:__\w+__|template|constexpr|void|int|float|double|bool|auto|fn|pub|struct|class|enum|impl|async|function)\b[^\n;{]*\{[^\n]*\}/g)) out.add(m[0]);
  const count = (x, c) => x.split(c).length;
  const semi = (x) => (track === 'python' ? [x] : x.endsWith('}') ? [x, x + ';'] : [x.replace(/;?$/, ';')]);
  return [...out].flatMap(semi).filter((x) => /[=({].*[\w)\]}'"]\s*;?$/.test(x) && !/\w\s[a-z]+\s[a-z]+\s[a-z]+$/.test(x) && '() [] {}'.split(' ').every(([a, b]) => count(x, a) === count(x, b)));
}

/** { codes: [{ where, line, scope, code, whole, quoted }], texts: [{ where, line, text }] } of a dump.
 *  `whole` marks a piece that B31, B32 and B34 read line by line; the others join such pieces.
 *  `quoted` is a `text` fence or an output: prose that may hold code.
 *  `lang` is one language of a course. Of the code in the other one only the comments count, and SQL in quote marks. */
export function bookPieces(E, dump, lang = dump.track) {
  const codes = [], texts = [];
  const file = (kind, name) => `${kind}/${dump.track}/${name}`;
  const other = (row) => !!row.lang && row.lang !== lang;
  /** Code of the book itself, where `at.lang` says in which language. */
  const add = (at, scope, code, whole = true, quoted = false) => {
    if (!code || !code.trim()) return;
    if (other(at)) {
      const here = { ...at, lang: undefined }, said = whole ? commentsOf(langFor(at.lang), code) : '';
      if (said.trim()) texts.push({ ...here, text: said });
      if (lang === 'sql' && at.lang === 'python') quotedSql(code).forEach((x) => add(here, scope + ', between quote marks', x, whole));
      return;
    }
    codes.push({ ...at, scope, code: code.trim(), whole, quoted });
    const said = whole && !quoted ? commentsOf(E, code) : '';
    if (said.trim()) texts.push({ ...at, text: said });
  };
  // Prose, an output and code in a sentence may show either language.
  const quote = (at, scope, text) => { if (text) { add({ ...at, lang: undefined }, scope, text, true, true); texts.push({ ...at, text }); } };
  const spans = (row, text) => {
    const at = { ...row, lang: undefined };
    proseCode(lang, text).forEach((x) => add(at, 'code in a sentence', x, false));
    const xs = spansOf(text).map((s) => s.trim()).filter(Boolean);
    xs.forEach((x) => add(at, 'inline code', x));
    if (xs.length > 1) { add(at, 'inline code joined', xs.join('\n'), false); add(at, 'inline code joined', xs.join(' '), false); }
  };
  for (const b of dump.blocks) {
    const at = { where: file('books', b.file), line: b.line, section: b.section, lang: b.lang };
    add(at, `block ${b.id}`, b.code);
    quote(at, `the output of ${b.id}`, b.output);
  }
  for (const t of dump.texts) quote({ where: file('books', t.file), line: t.line, section: t.section }, 'text fence', t.text);
  for (const sid of new Set(dump.blocks.map((b) => b.section))) {
    const bs = dump.blocks.filter((b) => b.section === sid && !other(b) && !endless(b.code));
    if (bs.length > 1) add({ where: file('books', bs[0].file), line: bs[0].line, section: sid }, 'the blocks of the section joined', bs.map((b) => b.code).join('\n'), false);
  }
  for (const w of dump.widgets) {
    const at = { where: file('books', w.file), line: w.line, section: w.section, lang: w.lang }, d = w.d;
    [w.title, ...textsOf(d)].forEach((text) => { texts.push({ ...at, text }); spans(at, text); });
    if (w.kind === 'anatomy') { add(at, 'anatomy', d.code.join('\n')); add(at, 'anatomy', w.given); }
    if (w.kind === 'scene') d.steps.forEach((s) => s.parts.filter((p) => p.k === 'expr').forEach((p) => add(at, 'scene', p.text.replace(/[{}]/g, ''))));
    if (w.kind === 'scene') d.steps.forEach((s) => s.parts.filter((p) => p.k === 'screen').forEach((p) => add(at, 'scene', p.text, true, true)));
    if (w.kind === 'cell') [w.key, ...(w.accept || [])].forEach((x) => add(at, 'the key of a cell', x));
    // A step of a project: what its checks run, and its hints, the last of which is the key (docs/data/ENGINEERING.md 11).
    (d.checks || []).forEach((c) => add(at, 'a check of a step', (c.run || '').replace(/^[^]*?(?:char\(30\)|\\x1e'\));?\n/, '')));
    for (const [name, blocks] of d.rungs || []) for (const b of blocks) {
      if (b.t !== 'html') { add({ ...at, lang: b.lang }, `the hint "${name}"`, wordsOf(b.h)); continue; }
      texts.push({ ...at, text: wordsOf(b.h) });
      spans(at, wordsOf(b.h));
    }
    if (w.kind === 'cell' && w.runs) w.runs.forEach((r) => { add(at, 'cell', r.code); quote(at, 'the output of a cell', r.output); });
    else if (w.kind === 'cell') {
      const given = (Array.isArray(d.given) ? d.given : [d.given || '']).join('\n');
      for (const code of [given, d.start, d.key, ...(d.accept || []), (d.form === 'run' ? d.code : []).join('\n')]) add(at, 'cell', code);
      quote(at, 'the output of a cell', d.out || (d.expect || []).join('\n'));
      if (given.trim()) for (const code of [d.key, ...(d.accept || [])]) add(at, 'cell with its given code', given + '\n' + code, false);
    }
  }
  for (const { section, file: name, line, given, item, lang: own } of dump.items) {
    const at = { where: file('books', name), line, section, lang: own };
    textsOf(item).forEach((text) => { texts.push({ ...at, text }); spans(at, text); });
    const code = (item.code || []).join('\n');
    add(at, 'question', given);
    for (const fill of combine((item.blanks || []).map((b) => b.accept))) add(at, 'question', fillIn(code, fill));
    if (item.fix) { add(at, 'question', item.fix); add(at, 'question', item.code.map((l, k) => (k + 1 === item.answer ? item.fix : l)).join('\n')); }
    (item.options || []).forEach((o) => add({ ...at, lang: undefined }, 'answer choice', o.text));
  }
  for (const p of dump.prose) {
    const at = { where: file('books', p.file), line: p.line, section: p.section };
    texts.push({ ...at, text: p.text });
    spans(at, p.spans.map((s) => '`' + s + '`').join(' '));
    proseCode(lang, p.text).forEach((x) => add(at, 'code in a sentence', x, false));
  }
  for (const e of dump.glossary) {
    const at = { where: file('glossary', e.file), line: e.line, section: e.id, lang: e.lang };
    texts.push({ ...at, text: e.def });
    spans(at, e.def);
    add(at, 'example', e.example);
    if (e.given) add(at, 'example with its given code', e.given + '\n' + e.example);
  }
  return { codes, texts };
}

/** The statements of `code` at every level of braces, alone and up to three in a row, however the lines are
 *  broken: `if (a) { b; c; }` gives itself, `b; c;`, `b;` and `c;`. Comments are dropped. */
export function statementsOf(E, code) {
  const src = bare(E, code), out = [];
  if (E.statements) return E.statements(src);
  const starts = new Map();                                                 // strings are stepped over whole
  for (const m of src.matchAll(E.TOKEN)) starts.set(m.index, m.index + m[0].length);
  const level = (from) => {                                                 // returns the index behind its `}`
    const rows = [];
    let begin = from, depth = 0, i = from;
    const end = (to) => { if (src.slice(begin, to).trim()) rows.push([begin, to]); begin = to; };
    while (i < src.length && !(src[i] === '}' && depth <= 0)) {
      const c = src[i];
      if (starts.has(i)) { i = starts.get(i); continue; }
      if (c === '(' || c === '[') depth++;
      else if (c === ')' || c === ']') depth--;
      else if (c === '{') {
        i = level(i + 1);
        if (depth <= 0 && !/^\s*(?:[;,.)]|else\b|while\b)/.test(src.slice(i))) end(i);
        continue;
      } else if (c === '}') break;                                           // a `}` inside open parentheses: the level ends anyway
      else if (c === ';' && depth <= 0) { i++; end(i); continue; }
      i++;
    }
    end(i);
    rows.forEach(([a], k) => rows.slice(k, k + 3).forEach(([, b]) => out.push(src.slice(a, b).trim())));
    for (const [a, b] of rows) {                                            // `else x;`, `if (a) x;`, `public: x;`
      let rest = src.slice(a, b).trim();
      for (let m; (m = /^(?:else\b|do\b|(?:public|private|protected|default|case\b[^:;{}]*):(?!:)|(?:if|for|while|switch)\b[^(]*(?=\())\s*/.exec(rest));) {
        rest = rest.slice(m[0].length);
        if (rest[0] === '(') { let d = 0, k = 0; for (; k < rest.length; k++) { d += { '(': 1, ')': -1 }[rest[k]] || 0; if (!d) break; } rest = rest.slice(k + 1).trim(); }
        if (rest && rest[0] !== '{') out.push(rest);
      }
    }
    return i + 1;
  };
  for (let i = 0; i < src.length;) i = level(i);
  return [...new Set(out)];
}

/** B30: what a reader could paste, each spelling once: with and without comments, by line and by statement. */
export function gradingUnits(E, codes) {
  const seen = new Set(), out = [];
  for (const c of codes) {
    const lines = (c.whole ? c.code.split('\n') : []).map((code) => [code, 'one line']).concat(statementsOf(E, c.code).map((code) => [code, 'one statement']));
    for (const [code, variant] of [[c.code, 'as written'], [bare(E, c.code), 'without comments'], ...lines]) {
      const text = code.trim();
      if (!/\w\W|\W\w/.test(text) || seen.has(text)) continue;       // one token cannot be an answer
      seen.add(text);
      out.push({ file: c.where, line: c.line, region: 'book', section: c.section, scope: c.scope, variant, code: text, raw: text });
    }
  }
  return out;
}

/** Every run of whole lines of a piece, comments and blank lines dropped, and its statements. */
function* runsOf(E, code) {
  yield* statementsOf(E, code);
  const lines = bare(E, code).split('\n').filter((l) => l.trim());
  for (let i = 0; i < lines.length; i++) for (let j = i + 1; j <= lines.length; j++) yield lines.slice(i, j).join('\n');
}

/** maskedTokens, which keeps names that look called, as in `std::vector<int> v(3)` or `int area(int w)`: here
 *  every name that the code itself declares is masked, so new names alone do not hide a key (B33). */
function masked(E, code) {
  let m = null;
  try { m = maskedTokens(E, code); } catch (e) { /* half a literal: no answer either */ }
  if (!m) return null;
  const vars = new Set(declaredNames(E, code).map((d) => d.name));
  return m.texts.map((x, i) => (m.toks[i].t === 'id' && vars.has(x) ? 'ID' : x));
}

/** B31. `keys`: [{ id, src }]. Returns the worst run per piece and key over the bar. */
export function bookNearCopies(E, codes, keys) {
  const long = keys.map((k) => ({ ...k, m: masked(E, k.src) })).filter((k) => k.m && k.m.length >= KEY_MIN_TOKENS);
  const over = new Map(), seen = new Set();
  let top = { v: 0 }, runs = 0;
  for (const c of codes.filter((x) => x.whole)) for (const code of runsOf(E, c.code)) {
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
  if (E.declared) return E.declared(code);
  let toks;
  try { toks = E.lex(code).toks || []; } catch (e) { return []; }
  const out = [...code.matchAll(/^[ \t]*#[ \t]*define[ \t]+(\w+)/gm)].map((m) => ({ name: m[1], kind: 'var' }));
  toks = toks.filter((t) => t.t !== 'pp');
  for (let i = 0; i < toks.length; i++) {                // `template <...>` starts a declaration, as `;` does
    if (toks[i].v !== 'template' || !toks[i + 1] || toks[i + 1].v !== '<') continue;
    let d = 0, j = i + 1;
    for (; j < toks.length; j++) { if (toks[j].v === '<') d++; else if (/^>+$/.test(toks[j].v)) d -= toks[j].v.length; if (d <= 0) break; }
    toks.splice(i, j - i + 1, { t: 'punct', v: ';' });
  }
  const v = (i) => (toks[i] ? toks[i].v : '');
  const isId = (i) => !!toks[i] && toks[i].t === 'id';
  const open = [], openAt = [];                  // open: '(' '[' '{' or 'S' for the braces of a struct
  let structAhead = false;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i], p = v(i - 1), n = v(i + 1);
    if (t.t === 'punct') {
      if (t.v === '(' || t.v === '[') { open.push(t.v); openAt.push(i); }
      else if (t.v === '{') { open.push(structAhead ? 'S' : '{'); openAt.push(i); structAhead = false; }
      else if (t.v === ')' || t.v === ']' || t.v === '}') { open.pop(); openAt.pop(); }
      else if (t.v === ';') structAhead = false;
      if (t.v === '[' && ['auto', '&', '&&'].includes(p)) for (let j = i + 1; toks[j] && v(j) !== ']'; j++) if (isId(j)) out.push({ name: v(j), kind: 'var' });
      continue;
    }
    if (t.t !== 'id' || ['::', '.', '->'].includes(p)) continue;
    if (t.v === 'typedef') {                             // the name before `;`, or in `(*name)(...)`
      let j = i;
      while (j < toks.length && v(j) !== ';' && !(v(j) === '(' && v(j + 1) === '*')) j++;
      const at = v(j) === '(' ? j + 2 : j - 1;
      if (isId(at)) out.push({ name: v(at), kind: 'type' });
      continue;
    }
    if (t.v === 'enum') {                                // its values; its own name is found below
      let j = i + 1;
      while (j < toks.length && v(j) !== '{' && v(j) !== ';') j++;
      for (; j < toks.length && v(j) !== '}' && v(j) !== ';'; j++) if (['{', ','].includes(v(j)) && isId(j + 1)) out.push({ name: v(j + 1), kind: 'var' });
      continue;
    }
    if (p === 'namespace' && v(i - 2) !== 'using') { out.push({ name: t.v, kind: 'type' }); continue; }
    if (open[open.length - 1] === '[' && n === '=' && ['[', ',', '&'].includes(p)) { out.push({ name: t.v, kind: 'var' }); continue; }
    if (p === '*' && v(i - 2) === '(' && n === ')' && v(i + 2) === '(' && isId(i - 3) && !NOT_TYPES.has(v(i - 3))) { out.push({ name: t.v, kind: 'var' }); continue; }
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
    const kind = inParens ? 'param' : n !== '(' || direct ? 'var' : open[open.length - 1] === 'S' ? 'method' : 'fn';
    out.push({ name: t.v, kind });
    // `int a = 1, *b, c{2};`: the names behind the commas, up to the `;`.
    if (kind === 'var' || inParens && v(openAt[openAt.length - 1] - 1) === 'for') for (let k = i + 1, d = 0; k < toks.length && d >= 0 && (d || v(k) !== ';'); k++) {
      d += { '(': 1, '[': 1, '{': 1, ')': -1, ']': -1, '}': -1 }[v(k)] || 0;
      if (d || v(k) !== ',') continue;
      let j = k + 1;
      while (['*', '&', 'const'].includes(v(j))) j++;
      if (isId(j) && ['=', ';', ',', '{', '[', '('].includes(v(j + 1))) out.push({ name: v(j), kind });
    }
  }
  return out;
}

/* B32. Three method names of the bank are ordinary words, reserved for member functions only; the fields
   of its structs in FREE_FIELDS are ordinary words too, and B30 and B31 still see code built on them. */
export const RESERVED_METHODS = ['size', 'at', 'sum'];
const FREE_FIELDS = ['data', 'rows', 'cols', 'weight', 'bias'];
/* `namespace cg = cooperative_groups;` is a given of the HIP bank and the usual short name, not a part of an answer. */
const FREE_ALIASES = ['cg'];

/** B32: the names that the keys, preludes and heads of `questions` declare. Parameters and names of one letter are free.
 *  In Python, SQL, JavaScript and Rust only functions and types are reserved: there a value may be called `total`, and
 *  B30 and B31 still see what is done with it.
 *  `__init__` and its like belong to the language, so they are free. `more`: { id: [answers] } where the question itself has none. */
export function reservedNames(E, questions, more = {}) {
  const out = new Map(), free = (d) => d.name.length < 2 || /^__\w+__$/.test(d.name) || (E.declared ? d.kind === 'var' : d.kind === 'param' || [...RESERVED_METHODS, ...FREE_FIELDS, ...FREE_ALIASES].includes(d.name));
  for (const q of questions) {
    const c = q.ctx || {}, a = q.assertion || {};
    for (const code of [a.structure, ...(a.structure_alts || []), ...(more[q.id] || []), c.prelude, c.pre, [c.head, a.structure, c.tail].filter(Boolean).join('\n')]) {
      for (const d of code ? declaredNames(E, code) : []) if (!free(d) && !out.has(d.name)) out.set(d.name, q.id);
    }
  }
  return out;
}

export function reservedInBook(E, codes, reserved) {
  const out = new Map();
  // In a `text` fence or an output only a line that ends like code can declare something: "the total" does not.
  const codeOf = (c) => (c.quoted ? bare(E, c.code).split('\n').filter((l) => /[;{}]\s*$/.test(l)).join('\n') : bare(E, c.code));
  for (const c of codes.filter((x) => x.whole)) for (const d of declaredNames(E, codeOf(c))) {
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
      if (n >= EXAM_MIN_TOKENS) secret.set(flat(bare(E, src)), it.id);
    }
  }
  for (const c of codes.filter((x) => x.whole)) for (const code of runsOf(E, c.code)) {
    const id = secret.get(flat(code));
    if (id) { out.push({ where: `${c.where}:${c.line}`, id, why: `shows the code of an exam item: ${JSON.stringify(code)}` }); break; }
  }
  return out;
}
