#!/usr/bin/env node
/**
 * QA for the C++ / CUDA pattern graders (spec 8.2). No Python port, no parity.
 *
 *   node tests/pattern_qa.mjs [--track cpp,cuda] [--dump FILE] [--verbose]
 *                             [--fuzz N] [--seed S]
 *
 * Reads src/index.template.html directly (no build): the engines through
 * tests/lib/template_extract.mjs, the questions from the pure-JSON
 * CPP/CUDA_QUESTIONS blocks. Checks, per track:
 *   qa           every structure, structure_alt and accept passes; every reject
 *                fails with its expect_msg inside the detail
 *   data lint    decl_types for every key declaration; a type source for every
 *                free identifier of a key; counts tokens in the key; init names
 *                declared; rejects carry exactly one of intentional / why;
 *                structure_alts listed in qa.accept; ctx present; (cuda) the
 *                literal lint of HIP spec 2.1 item 4: CudaEngine's method
 *                bodies, with comments and WMMA ... END_WMMA regions
 *                stripped, hold no CUDA API literal (they read statics);
 *                HipEngine's (when present) hold no `cuda` outside the H-D1
 *                tables and `.cuda` field reads
 *   reachability which rules (passes) or alternate each accept needs (--verbose);
 *                an accept that only passes through an unlisted alternate fails
 *   idempotence  canonicalForm(printed source) == canonicalForm(source), and the
 *                printed source is a fixed point; two runs agree
 *   variations   spaces, newlines, Allman braces, a trailing // comment: same verdict
 *   fuzz         N seeded token mutations (delete / swap / duplicate) of keys and
 *                accepts: no throw, deterministic, and a passing mutant must have
 *                the same canonical tree as the key it matched (injectivity)
 *   leak         no detail quotes a structure, structure_alt or accept (spec 4.1)
 *   reveal       each structure passes only its own question
 *   cross        no accept passes another question of the track
 *   corpus       tests/cpp_variants.mjs
 *   bounds       a pasted program / deep template arguments: bounded grade() calls and time
 *   preview      the Run preview of an `auto` answer never shows the key's type
 * Exit 0 when everything is green, 1 otherwise.
 */
import fs from 'fs';
import { readTemplate, loadPatternEngines, loadTrackQuestions, flattenTiers } from './lib/template_extract.mjs';
import { CASES as CORPUS } from './cpp_variants.mjs';

const argv = process.argv.slice(2);
const opt = (name, dflt) => {
  const k = argv.indexOf(name);
  return k >= 0 && k + 1 < argv.length ? argv[k + 1] : dflt;
};
const VERBOSE = argv.includes('--verbose');
const TRACKS = String(opt('--track', 'cpp,cuda')).split(',').map((s) => s.trim()).filter(Boolean);
const FUZZ_N = parseInt(opt('--fuzz', '2000'), 10);
const SEED = parseInt(opt('--seed', '4300'), 10);
const DUMP = opt('--dump', null);
for (const t of TRACKS) {
  if (t !== 'cpp' && t !== 'cuda') { console.error('unknown track: ' + t + ' (cpp, cuda)'); process.exit(2); }
}

const tpl = readTemplate();
const { CppEngine, CudaEngine } = loadPatternEngines(tpl);
const ENGINES = { cpp: CppEngine, cuda: CudaEngine };
const squash = (s) => String(s == null ? '' : s).replace(/\s+/g, '');
const uniq = (xs) => Array.from(new Set(xs));
let failures = 0;
const fail = (section, msg) => { failures++; console.log('  FAIL [' + section + '] ' + msg); };
const show = (s) => JSON.stringify(String(s).length > 160 ? String(s).slice(0, 157) + '...' : String(s));

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Source text from tokens (pp lines keep their own line). */
function render(E, toks) {
  let out = '';
  for (const t of toks) {
    if (t.t === 'pp') out += (out && !out.endsWith('\n') ? '\n' : '') + E._tokText(t) + '\n';
    else out += (out && !out.endsWith('\n') ? ' ' : '') + E._tokText(t);
  }
  return out;
}

/** Whitespace / comment variations (token-aware: string literals untouched). */
function variations(E, src) {
  const lx = E.lex(src);
  if (lx.err || !lx.toks.length) return [];
  const T = lx.toks;
  const build = (gapFn) => {
    let out = '';
    let pos = 0;
    T.forEach((t, k) => {
      out += gapFn(src.slice(pos, t.s), k) + src.slice(t.s, t.e);
      pos = t.e;
    });
    return out + src.slice(pos);
  };
  const spaced = build((gap) => gap.replace(/ /g, '  ').replace(/\n/g, '\n\n'));
  const newlines = build((gap, k) => (k > 0 && T[k - 1].t === 'punct' && (T[k - 1].v === ';' || T[k - 1].v === '{') && !/\n/.test(gap) ? '\n' + gap : gap));
  const allman = build((gap, k) => (T[k].t === 'punct' && T[k].v === '{' && k > 0 && T[k - 1].t !== 'punct' || (T[k].v === '{' && T[k - 1] && T[k - 1].v === ')') ? '\n' : gap));
  const comment = src + ' // trailing comment';
  return [['spaces', spaced], ['newlines', newlines], ['allman', allman], ['comment', comment]];
}

/** Declarations a key makes (names that need decl_types). */
function keyDeclarations(E, q, src) {
  const lx = E.lex(src);
  if (lx.err) return { names: [], err: lx.err };
  const env = E._env(q);
  const { ast } = E._canon(lx.toks, env, q, null, null, { parseOnly: true });
  const names = [];
  const isLambdaInit = (d) => {
    const a = E._initArgs(d.init);
    return a.length === 1 && a[0] && a[0].k === 'lambda';
  };
  E._eachNode(ast, (n) => {
    if (n.k === 'decl') {
      for (const d of n.ds) {
        if (!d.name || d.suffix.some((x) => x.k === 'fn')) continue;
        if (isLambdaInit(d)) continue;   // a closure type cannot be spelled
        names.push(E._declName(d));
      }
    } else if (n.k === 'param' || n.k === 'rfor') {
      if (n.d && n.d.name) names.push(E._declName(n.d));
    }
  });
  return { names: uniq(names), ast };
}

/** Free identifiers of a key expression with no type source (spec 2.5). */
function untypedIdentifiers(E, q, src) {
  const lx = E.lex(src);
  if (lx.err) return [];
  const env = E._env(q);
  const cx = E._newCx(env, q, null, null);
  const p = E._parse(lx.toks, env, E._mode(env));
  E._pass_P1(p.ast, cx);
  E._pass_P2(p.ast, cx);
  E._collectDeclared(p.ast, cx.declaredAll);
  const out = [];
  const callees = new Set();
  E._eachNode(p.ast, (n) => {
    if ((n.k === 'call' || n.k === 'launch') && n.f) callees.add(n.f);
    if (n.k === 'fcast' || n.k === 'cast' || n.k === 'ccast') callees.add(n);
  });
  E._walk(p.ast, cx, {
    expr: (x, scope) => {
      if (x.k === 'id' && !callees.has(x) && x.name.parts.length === 1 && !x.name.parts[0].targs) {
        const id = x.name.parts[0].id;
        const known = E._lookup(scope, id, cx) || Object.prototype.hasOwnProperty.call(E.GLOBAL_VARS, id)
          || Object.prototype.hasOwnProperty.call(E.BUILTIN_STRUCTS, id) || cx.tparams.has(id) || cx.funcs.has(id) || cx.structs.has(id);
        if (!known) out.push(id);
      }
      return x;
    },
  });
  return uniq(out);
}

/** Source with JS comments removed (strings, template literals and regex
 *  literals are kept as they are, so a `//` inside one is not a comment). */
function stripJsComments(src) {
  let out = '';
  let i = 0;
  let prev = '';   // last significant character outside comments
  const n = src.length;
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; out += ' '; continue; }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      while (j < n && src[j] !== c) j += src[j] === '\\' ? 2 : 1;
      out += src.slice(i, j + 1); i = j + 1; prev = c; continue;
    }
    if (c === '/' && (prev === '' || /[(,=:[!&|?{};+\-*%<>~^]/.test(prev) || /\breturn\s*$/.test(out.slice(-16)))) {
      let j = i + 1, cls = false;
      while (j < n && (cls || src[j] !== '/') && src[j] !== '\n') {
        if (src[j] === '\\') j++;
        else if (src[j] === '[') cls = true;
        else if (src[j] === ']') cls = false;
        j++;
      }
      j++;
      while (j < n && /[a-z]/.test(src[j])) j++;
      out += src.slice(i, j); i = j; prev = '/'; continue;
    }
    out += c;
    if (!/\s/.test(c)) prev = c;
    i++;
  }
  return out;
}

/** HIP spec 2.1 item 4: literal lint of the dialect engines' method bodies. */
function literalLint(tpl) {
  const problems = [];
  const cuStart = tpl.indexOf('\n  class CudaEngine extends CppEngine {\n');
  const cuEnd = cuStart < 0 ? -1 : tpl.indexOf('\n  CudaEngine.LANG =', cuStart);
  if (cuStart < 0 || cuEnd < 0) return ['CudaEngine block not found (`  class CudaEngine extends CppEngine {` .. `  CudaEngine.LANG =`)'];
  let body = tpl.slice(cuStart, cuEnd);
  const opens = (body.match(/\/\* WMMA \*\//g) || []).length, closes = (body.match(/\/\* END_WMMA \*\//g) || []).length;
  if (opens !== closes || /\/\* WMMA \*\/(?:(?!\/\* END_WMMA \*\/)[\s\S])*\/\* WMMA \*\//.test(body)) {
    problems.push('CudaEngine: unbalanced or nested /* WMMA */ ... /* END_WMMA */ markers (' + opens + ' open, ' + closes + ' close)');
  }
  body = body.replace(/\/\* WMMA \*\/[\s\S]*?\/\* END_WMMA \*\//g, ' ');
  const code = stripJsComments(body);
  // The spec's pattern, plus `cuda[A-Z]` (a regex source such as
  // /^cuda[A-Z]\w*$/, which `\bcuda[A-Z]` does not see).
  const bad = /\bcuda[A-Z]\w*|cudaError_t|cudaMemcpy\w*|nvcuda|'wmma'|fill_fragment|cuda\[A-Z\]/g;
  const lines = code.split('\n');
  lines.forEach((ln) => {
    const m = ln.match(bad);
    if (m) problems.push('CudaEngine method body holds ' + Array.from(new Set(m)).map((x) => '`' + x + '`').join(', ') + ': ' + ln.trim().slice(0, 120));
  });
  const hiStart = tpl.indexOf('\n  class HipEngine extends CudaEngine {\n');
  if (hiStart >= 0) {
    const hiEnd = tpl.indexOf('/* END_HIP_ENGINE */', hiStart);
    if (hiEnd < 0) problems.push('HipEngine block has no /* END_HIP_ENGINE */');
    else {
      let hb = stripJsComments(tpl.slice(hiStart, hiEnd));
      // The H-D1 tables name CUDA spellings on purpose: drop each assignment
      // (up to the `;` that ends it at bracket depth 0).
      hb = hb.replace(/\bHipEngine\.(HIP_PREFIX_SWAPS|HIP_DEPRECATED_SWAPS|HIP_RENAMED)\s*=/g, (m0, nm, off) => '\u0000' + nm + '\u0000');
      let out = '', k = 0;
      while (k < hb.length) {
        if (hb[k] === '\u0000') {
          let j = hb.indexOf('\u0000', k + 1) + 1, depth = 0;
          while (j < hb.length && !(depth === 0 && hb[j] === ';')) { if ('([{'.includes(hb[j])) depth++; else if (')]}'.includes(hb[j])) depth--; j++; }
          k = j + 1; out += ' '; continue;
        }
        out += hb[k++];
      }
      out.replace(/\.cuda\b/g, '.FIELD').split('\n').forEach((ln) => {
        if (/\bcuda/.test(ln)) problems.push('HipEngine holds a `cuda` name outside HIP_PREFIX_SWAPS / HIP_DEPRECATED_SWAPS / HIP_RENAMED and `.cuda` field reads: ' + ln.trim().slice(0, 120));
      });
    }
  }
  return problems;
}

function runTrack(track) {
  const E = ENGINES[track];
  const items = flattenTiers(loadTrackQuestions(tpl, track));
  console.log('\n=== ' + track + ' (' + E.LANG + '): ' + items.length + ' questions ===');
  const stats = { accept: [0, 0], reject: [0, 0], lint: 0, reach: 0, idem: 0, det: 0, vari: 0, fuzz: 0, fuzzPass: 0, fuzzInj: 0,
    leakInputs: 0, leakFailing: 0, leaks: 0, reveal: 0, cross: 0, corpus: [0, 0], ruleUse: {},
    bounds: 0, boundsMaxCalls: 0, boundsMaxMs: 0, preview: 0 };
  if (!items.length) {
    console.log('  (no questions: every check is vacuous)');
  }
  const byId = new Map(items.map(({ q }) => [q.id, q]));
  const keysOf = (q) => uniq([q.assertion.structure].concat(q.assertion.structure_alts || []));
  const acceptsOf = (q) => uniq(keysOf(q).concat((q.qa && q.qa.accept) || []));

  // ---- qa table
  if (items.length) {
    console.log('\n  tier            qid            accept       reject');
    console.log('  ----            ---           pass fail    pass fail');
  }
  for (const { tier, q } of items) {
    let ap = 0, af = 0, rp = 0, rf = 0;
    for (const src of acceptsOf(q)) {
      const r = E.grade(src, q);
      if (r.ok) ap++; else { af++; fail('qa', q.id + ' accept failed: ' + show(src) + ' -> ' + show(r.detail)); }
    }
    (q.qa.reject || []).forEach((rj, k) => {
      const r = E.grade(rj.input, q);
      const msgOk = typeof rj.expect_msg === 'string' && rj.expect_msg && String(r.detail || '').includes(rj.expect_msg);
      if (!r.ok && msgOk) rp++;
      else { rf++; fail('qa', q.id + ' reject #' + k + (r.ok ? ' passed' : ' detail ' + show(r.detail) + ' lacks expect_msg ' + show(rj.expect_msg)) + ': ' + show(rj.input)); }
    });
    stats.accept[0] += ap; stats.accept[1] += af; stats.reject[0] += rp; stats.reject[1] += rf;
    console.log('  ' + tier.padEnd(15) + ' ' + q.id.padEnd(14) + String(ap).padStart(5) + String(af).padStart(5) + '   ' + String(rp).padStart(5) + String(rf).padStart(5));
  }

  // ---- data lint
  for (const { q } of items) {
    const a = q.assertion || {};
    const lint = (m) => { stats.lint++; fail('lint', q.id + ': ' + m); };
    if (!q.ctx || !q.ctx.kind) lint('no ctx');
    if (a.type !== 'pattern') lint('assertion.type is not "pattern"');
    const dt = a.decl_types || {};
    const declared = new Set();
    for (const src of keysOf(q)) {
      const { names, err } = keyDeclarations(E, q, src);
      if (err) lint('key does not lex: ' + err);
      for (const n of names) {
        declared.add(n);
        if (!dt[n] || !dt[n].type) lint('decl_types has no entry for `' + n + '`');
      }
      for (const id of untypedIdentifiers(E, q, src)) lint('identifier `' + id + '` in a key has no type source');
    }
    for (const n of Object.keys(dt)) if (!declared.has(n)) lint('decl_types names `' + n + '`, which no key declares');
    for (const c of Object.keys(a.counts || {})) {
      if (!(a.structure || '').includes(c)) lint('counts token `' + c + '` is not in the structure');
    }
    for (const n of Object.keys(a.init || {})) {
      if (!declared.has(n)) lint('init names `' + n + '`, which no key declares');
      if (!['copy', 'direct', 'list'].includes(a.init[n])) lint('init class of `' + n + '` is ' + show(a.init[n]));
    }
    (q.qa.reject || []).forEach((rj, k) => {
      const hasI = typeof rj.intentional === 'string' && rj.intentional.length > 0;
      const hasW = typeof rj.why === 'string' && rj.why.length > 0;
      if (hasI === hasW) lint('reject #' + k + ' needs exactly one of intentional (compiles) / why (does not compile)');
      if (typeof rj.expect_msg !== 'string' || !rj.expect_msg) lint('reject #' + k + ' has no expect_msg');
    });
    for (const s of a.structure_alts || []) if (!(q.qa.accept || []).includes(s)) lint('structure_alt not in qa.accept: ' + show(s));
  }
  if (track === 'cuda') for (const m of literalLint(tpl)) { stats.lint++; fail('lint', 'literal lint: ' + m); }

  // ---- reachability (which rules / alternate each accept needs)
  const passIds = E.PASSES.map((p) => p.id);
  for (const { q } of items) {
    for (const src of acceptsOf(q)) {
      const r = E.grade(src, q, { explain: true });
      if (!r.ok) continue;
      const altSrc = r.key > 0 ? keysOf(q)[r.key] : null;
      if (altSrc && !(q.qa.accept || []).includes(altSrc)) {
        stats.reach++; fail('reach', q.id + ' accept passes only through an unlisted alternate: ' + show(src));
      }
      const needs = [];
      for (const id of passIds) {
        const g = E.grade(src, q, { off: [id] });
        if (!g.ok) needs.push(id);
      }
      for (const id of needs) stats.ruleUse[id] = (stats.ruleUse[id] || 0) + 1;
      if (VERBOSE) console.log('  reach ' + q.id + ' ' + (r.key > 0 ? 'alt#' + r.key : 'structure') + ' rules[' + needs.join(' ') + '] ' + show(src));
    }
  }

  // ---- idempotence and determinism
  for (const { q } of items) {
    for (const src of acceptsOf(q)) {
      const f1 = E.canonicalForm(src, q);
      const s1 = E.canonicalSource(src, q);
      const f2 = E.canonicalForm(s1, q);
      const s2 = E.canonicalSource(s1, q);
      if (f1 !== f2) { stats.idem++; fail('idem', q.id + ' canonicalForm changes on its printed source: ' + show(src) + ' printed ' + show(s1)); }
      else if (s1 !== s2) { stats.idem++; fail('idem', q.id + ' printed source is not a fixed point: ' + show(s1) + ' -> ' + show(s2)); }
      if (E.canonicalForm(src, q) !== f1 || E.canonicalTree(src, q) !== E.canonicalTree(src, q)) { stats.det++; fail('determinism', q.id + ' ' + show(src)); }
    }
    for (const rj of q.qa.reject || []) {
      const a = E.grade(rj.input, q), b = E.grade(rj.input, q);
      if (a.ok !== b.ok || a.detail !== b.detail) { stats.det++; fail('determinism', q.id + ' reject ' + show(rj.input)); }
    }
  }

  // ---- variations
  for (const { q } of items) {
    const cases = acceptsOf(q).map((s) => [s, true]).concat((q.qa.reject || []).map((r) => [r.input, false]));
    for (const [src, want] of cases) {
      for (const [kind, v] of variations(E, src)) {
        const r = E.grade(v, q);
        if (r.ok !== want) { stats.vari++; fail('variation', q.id + ' ' + kind + ' changed the verdict of ' + show(src) + ' (as ' + show(v) + ')'); }
      }
    }
  }

  // ---- fuzz (injectivity regression)
  const rnd = mulberry32(SEED + (track === 'cuda' ? 1 : 0));
  const pool = [];
  for (const { q } of items) for (const src of acceptsOf(q)) pool.push({ q, src });
  const mutants = [];
  if (pool.length) {
    for (let n = 0; n < FUZZ_N; n++) {
      const { q, src } = pool[Math.floor(rnd() * pool.length)];
      const lx = E.lex(src);
      if (lx.err || lx.toks.length < 2) continue;
      const T = lx.toks.slice();
      const op = Math.floor(rnd() * 3);
      const i = Math.floor(rnd() * T.length);
      if (op === 0) T.splice(i, 1);
      else if (op === 1) { const j = Math.min(i + 1, T.length - 1); const t = T[i]; T[i] = T[j]; T[j] = t; }
      else T.splice(i, 0, T[i]);
      mutants.push({ q, src: render(E, T), from: src, op: ['delete', 'swap', 'duplicate'][op] });
    }
  }
  // Every accept: a pass must mean the same canonical tree as the key it matched.
  for (const { q, src } of pool) {
    const r = E.grade(src, q, { explain: true });
    if (!r.ok) continue;
    const K = E._keys(q, E._env(q))[r.key];
    if (E._treeJSON(r.learner.ast) !== E._treeJSON(K.ast)) {
      stats.fuzzInj++;
      fail('fuzz', q.id + ' injectivity: accept ' + show(src) + ' prints like key #' + r.key + ' but its tree differs');
    }
  }
  for (const m of mutants) {
    stats.fuzz++;
    let r1, r2;
    try { r1 = E.grade(m.src, m.q, { explain: true }); r2 = E.grade(m.src, m.q); } catch (e) { fail('fuzz', m.q.id + ' threw: ' + e.message + ' on ' + show(m.src)); continue; }
    if (!r1.ok && /^could not grade/.test(r1.detail || '')) { fail('fuzz', m.q.id + ' internal error ' + show(r1.detail) + ' on ' + show(m.src)); continue; }
    if (r1.ok !== r2.ok) { fail('fuzz', m.q.id + ' nondeterministic on ' + show(m.src)); continue; }
    if (!r1.ok) continue;
    stats.fuzzPass++;
    const K = E._keys(m.q, E._env(m.q))[r1.key];
    if (E._treeJSON(r1.learner.ast) !== E._treeJSON(K.ast)) {
      stats.fuzzInj++;
      fail('fuzz', m.q.id + ' injectivity: ' + m.op + ' mutant ' + show(m.src) + ' of ' + show(m.from) + ' prints like key #' + r1.key + ' but its tree differs');
    } else if (VERBOSE) {
      if (squash(render(E, E.lex(m.from).toks)) !== squash(m.src)) console.log('  fuzz-pass ' + m.q.id + ' ' + m.op + ': ' + show(m.src) + ' from ' + show(m.from));
    }
  }

  // ---- feedback leak (spec 4.1)
  const corpus = CORPUS.filter((c) => byId.has(c.qid));
  const leakInputs = [];
  for (const { q } of items) {
    const key = q.assertion.structure;
    for (const rj of q.qa.reject || []) leakInputs.push([q, rj.input]);
    leakInputs.push([q, key + ' x'], [q, key + key], [q, key.slice(0, -1)], [q, key.slice(0, Math.floor(key.length / 2))], [q, 'x' + key]);
  }
  for (const m of mutants) leakInputs.push([m.q, m.src]);
  for (const c of corpus) leakInputs.push([byId.get(c.qid), c.src]);
  for (const [q, inp] of leakInputs) {
    stats.leakInputs++;
    const r = E.grade(inp, q);
    if (r.ok) continue;
    stats.leakFailing++;
    const d = squash(r.detail);
    const needles = keysOf(q).map((s) => ['structure', s]).concat(((q.qa && q.qa.accept) || []).map((s) => ['accept', s]));
    for (const [kind, nd] of needles) {
      const n = squash(nd);
      if (n && d.includes(n)) { stats.leaks++; fail('leak', q.id + ' detail quotes a ' + kind + ': input ' + show(inp) + ' -> ' + show(r.detail)); break; }
    }
  }

  // ---- reveal and cross-question
  for (const { q } of items) {
    for (const { q: o } of items) {
      if (o === q) continue;
      if (E.grade(q.assertion.structure, o).ok) { stats.reveal++; fail('reveal', 'the structure of ' + q.id + ' passes ' + o.id); }
      for (const src of acceptsOf(q)) {
        if (src === q.assertion.structure) continue;
        if (E.grade(src, o).ok) { stats.cross++; fail('cross', 'an accept of ' + q.id + ' passes ' + o.id + ': ' + show(src)); }
      }
    }
  }

  // ---- corpus
  for (const c of corpus) {
    const q = byId.get(c.qid);
    const r = E.grade(c.src, q);
    const good = r.ok === c.expect_ok && (c.expect_ok || !c.msg || String(r.detail || '').includes(c.msg));
    if (good) stats.corpus[0]++;
    else { stats.corpus[1]++; fail('corpus', c.qid + ' expect_ok=' + c.expect_ok + ' got ' + JSON.stringify(r) + ' for ' + show(c.src) + ' (' + c.reason + ')'); }
  }
  for (const c of CORPUS) {
    const tr = c.qid.startsWith('cuda_') ? 'cuda' : 'cpp';
    if (tr === track && !byId.has(c.qid)) fail('corpus', 'unknown qid ' + c.qid);
  }

  // ---- bounds: a pasted program and deeply nested template arguments grade
  // in bounded work (v4.3.0 review: the quote guard re-graded every pair of
  // statements, and each template-argument level was parsed twice).
  {
    const countCalls = (fn) => {
      const orig = E.grade;
      let calls = 0;
      E.grade = function (...a) { calls++; return orig.apply(this, a); };
      const t0 = Date.now();
      let r;
      try { r = fn(); } finally { E.grade = orig; }
      return { r, calls, ms: Date.now() - t0 };
    };
    const big = (n) => Array.from({ length: n }, (_, j) => '    int v' + j + ' = ' + j + ';').join('\n');
    const cases = track === 'cpp'
      ? [['cpp_intro_03', '#include <iostream>\nint main() {\n' + big(120) + '\n    std::cout << "Shop open\\n";\n    return 0;\n}'],
         ['cpp_intro_01', '{\n' + 'int x = 4;\n'.repeat(200) + '}'],
         ['cpp_intro_01', 'std::vector<'.repeat(20) + 'int v;'],
         ['cpp_intro_01', 'std::vector<'.repeat(30) + 'int' + '>'.repeat(30) + ' v;'],
         ['cpp_ama_01', 'std::pair<int, '.repeat(24) + 'int m;']]
      : [['cuda_ama_01', '__global__ void vec_add(const float* a, const float* b, float* c, int n) {\n' + big(120) + '\n}'],
         ['cuda_intro_02', 'std::vector<'.repeat(20) + 'int v;']];
    for (const [qid, src] of cases) {
      const q = byId.get(qid);
      if (!q) continue;
      const m = countCalls(() => E.grade(src, q));
      stats.bounds++;
      // One outer call; the quote guard adds at most a few hundred small ones.
      if (m.r.ok || m.calls > 600 || m.ms > 5000) fail('bounds', qid + ' ' + m.calls + ' grade calls, ' + m.ms + ' ms, ok=' + m.r.ok + ' for ' + show(src));
      stats.boundsMaxCalls = Math.max(stats.boundsMaxCalls, m.calls);
      stats.boundsMaxMs = Math.max(stats.boundsMaxMs, m.ms);
    }
  }

  // ---- preview: the Run preview prints the answer's own declared types,
  // never the key's (a placeholder resolves from its own initialiser).
  {
    const cases = track === 'cpp'
      ? [['cpp_ama_10', 'auto comma = 5;', 'size_t'], ['cpp_exp_02', 'auto layer = 1;', 'unique_ptr'],
         ['cpp_int_01', 'struct Point { auto x = 1; };', 'float']]
      : [['cuda_mas_08', 'auto h = x;', '__half'], ['cuda_exp_09', 'auto ms = 0;', 'float']];
    for (const [qid, src, bad] of cases) {
      const q = byId.get(qid);
      if (!q) continue;
      stats.preview++;
      const text = E.canonicalSource(src, q);
      if (String(text).includes(bad)) fail('preview', qid + ' preview of ' + show(src) + ' shows `' + bad + '`: ' + show(text));
    }
  }

  // ---- summary
  console.log('\n  TOTAL: accept ' + stats.accept[0] + ' pass / ' + stats.accept[1] + ' fail   reject ' + stats.reject[0] + ' pass / ' + stats.reject[1] + ' fail');
  console.log('  data lint: ' + stats.lint + ' problems');
  console.log('  reachability: ' + stats.reach + ' accepts through unlisted alternates; accepts needing each rule: '
    + (passIds.map((id) => id + '=' + (stats.ruleUse[id] || 0)).join(' ')));
  console.log('  idempotence: ' + stats.idem + ' unstable   determinism: ' + stats.det + ' differences');
  console.log('  variations: ' + stats.vari + ' verdict changes');
  console.log('  fuzz: ' + stats.fuzz + ' mutants (seed ' + SEED + '), ' + stats.fuzzPass + ' pass, ' + stats.fuzzInj + ' injectivity violations');
  console.log('  feedback leak: ' + stats.leakInputs + ' inputs, ' + stats.leakFailing + ' graded incorrect, ' + stats.leaks + ' details quote a key, structure_alt or accept');
  console.log('  reveal: ' + stats.reveal + ' structures pass another question   cross-question: ' + stats.cross + ' accepts pass another question');
  console.log('  bounds: ' + stats.bounds + ' oversized answers, at most ' + stats.boundsMaxCalls + ' grade calls / ' + stats.boundsMaxMs + ' ms each   preview: '
    + stats.preview + ' placeholder previews checked');
  console.log('  corpus (tests/cpp_variants.mjs): ' + stats.corpus[0] + ' pass / ' + stats.corpus[1] + ' fail of ' + corpus.length + ' ' + track + ' cases');
  return items;
}

const dump = {};
for (const t of TRACKS) {
  const items = runTrack(t);
  dump[t] = items.map(({ q }) => ({
    id: q.id, ctx: q.ctx, structure: q.assertion.structure, structure_alts: q.assertion.structure_alts || [],
    accept: (q.qa && q.qa.accept) || [], reject: (q.qa && q.qa.reject) || [], decl_types: q.assertion.decl_types || {},
    init: q.assertion.init || {}, gate_flags: q.gate_flags || [],
  }));
}
if (DUMP) {
  fs.writeFileSync(DUMP, JSON.stringify(dump, null, 1) + '\n');
  console.log('\ndump: ' + DUMP);
}
console.log(failures ? '\n' + failures + ' FAILURES.' : '\nALL GREEN.');
process.exit(failures ? 1 : 0);
