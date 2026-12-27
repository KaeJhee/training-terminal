#!/usr/bin/env node
/**
 * QA for the C++ / CUDA / HIP pattern graders (spec 8.2, HIP-SPEC 7.2). No
 * Python port, no parity.
 *
 *   node tests/pattern_qa.mjs [--track cpp,cuda,hip] [--dump FILE] [--verbose]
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
 *                structure_alts listed in qa.accept; ctx present; (once,
 *                in the first of cuda / hip) the literal lint of HIP spec
 *                2.1 item 4 (tests/lib/literal_lint.mjs): CudaEngine's
 *                method bodies, with comments and WMMA ... END_WMMA regions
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
 *   write        the key of the beginner tier's `write` item passes it and no other
 *                question, and no answer of the bank passes that item (v5.0, E86)
 * hip only (HIP-SPEC 7.2): per question, a boolean `hip_specific`, 1-3 tags
 * from TAG_VOCAB.hip and three one-line hints within 120 / 220 / 260 characters; a
 * tier with more than 10 questions always fails. The near-copy check of 7.4
 * (tests/lib/near_copy.mjs: 0 CudaEngine accepts of the four CUDA spellings,
 * masked bigram similarity under each bar less the 0.05 margin, the 50/50
 * control) is a hard failure from the first hip question; --verbose prints
 * each question's nearest CUDA item. The full-bank lints (10 per
 * tier, every tag used at least twice, at least 25 `hip_specific`) and the
 * hip floors (at least 80 corpus cases, bounds
 * and preview cases) print a notice while the bank is partial, and are hard
 * failures once tests/hip_bank.json says the bank is final (Checkpoint B;
 * HIP_BANK_FINAL=1 turns that on for one run). A hip bank with no HipEngine
 * fails; an empty bank with none is a notice (Phase A). hip gate forms
 * (Sprint 3 B3 fix round): every P11 / D13 init form that
 * `cpp_compile_gate.py --track hip --dry-run` generates (the gate compiles
 * them as must-compile snippets) passes its question; a notice when no
 * Python 3 is found.
 * Exit 0 when everything is green, 1 otherwise.
 */
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { REPO, readTemplate, loadPatternEngines, loadTrackQuestions, flattenTiers, TIER_ORDER } from './lib/template_extract.mjs';
import { CASES as CORPUS, HIP_SYNTH } from './cpp_variants.mjs';
import { literalLint } from './lib/literal_lint.mjs';
import { nearCopy, MAPPINGS } from './lib/near_copy.mjs';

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
  if (t !== 'cpp' && t !== 'cuda' && t !== 'hip') { console.error('unknown track: ' + t + ' (cpp, cuda, hip)'); process.exit(2); }
}

const tpl = readTemplate();
const LOADED = loadPatternEngines(tpl);
const { CppEngine, CudaEngine } = LOADED;
// HipEngine is sliced only once the template has it (lane A2; template_extract
// returns undefined before that).
const ENGINES = { cpp: CppEngine, cuda: CudaEngine, hip: LOADED.HipEngine };
// HIP-SPEC 7.2 / section 8: the Checkpoint B switch (tests/hip_bank.json).
const HIP_FINAL = (() => {
  if (process.env.HIP_BANK_FINAL === '1') return true;
  const file = path.join(REPO, 'tests', 'hip_bank.json');
  if (!fs.existsSync(file)) return false;
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!data || typeof data.final !== 'boolean') { console.error(file + ': needs a boolean `final`'); process.exit(2); }
  return data.final;
})();
const HIP_CORPUS_FLOOR = 80;   // HIP-SPEC 7.5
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

let literalLintDone = false;

function runTrack(track) {
  const E = ENGINES[track];
  const items = flattenTiers(loadTrackQuestions(tpl, track));
  console.log('\n=== ' + track + ' (' + E.LANG + '): ' + items.length + ' questions ===');
  const stats = { accept: [0, 0], reject: [0, 0], lint: 0, reach: 0, idem: 0, det: 0, vari: 0, fuzz: 0, fuzzPass: 0, fuzzInj: 0,
    leakInputs: 0, leakFailing: 0, leaks: 0, reveal: 0, cross: 0, write: 0, corpus: [0, 0], ruleUse: {},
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
  // The literal lint covers CudaEngine and HipEngine: once per run, in the
  // first dialect track (cuda or hip) that runs.
  if ((track === 'cuda' || track === 'hip') && !literalLintDone) {
    literalLintDone = true;
    for (const m of literalLint(tpl)) { stats.lint++; fail('lint', 'literal lint: ' + m); }
  }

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
  const rnd = mulberry32(SEED + { cpp: 0, cuda: 1, hip: 2 }[track]);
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
  // A corpus row names a bank question, or (hip only) one of the synthetic
  // questions in cpp_variants.mjs's HIP_SYNTH (`hip_syn_*`, spec keys the
  // stub bank does not hold yet): corpus and leak checks only.
  const qOf = (qid) => byId.get(qid) || (track === 'hip' && HIP_SYNTH && Object.prototype.hasOwnProperty.call(HIP_SYNTH, qid) ? HIP_SYNTH[qid] : null);
  const corpus = CORPUS.filter((c) => qOf(c.qid));
  const leakInputs = [];
  for (const { q } of items) {
    const key = q.assertion.structure;
    for (const rj of q.qa.reject || []) leakInputs.push([q, rj.input]);
    leakInputs.push([q, key + ' x'], [q, key + key], [q, key.slice(0, -1)], [q, key.slice(0, Math.floor(key.length / 2))], [q, 'x' + key]);
  }
  for (const m of mutants) leakInputs.push([m.q, m.src]);
  for (const c of corpus) leakInputs.push([qOf(c.qid), c.src]);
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

  // ---- the `write` item of the Absolute Beginner tier (v5.0, E86)
  const tier = path.join(REPO, 'src', 'content', 'beginner', track, 'items.json');
  for (const it of fs.existsSync(tier) ? JSON.parse(fs.readFileSync(tier, 'utf8')).items.filter((x) => x.fmt === 'write') : []) {
    stats.write++;
    for (const src of keysOf(it.q)) {
      const r = E.grade(src, it.q);
      if (!r.ok) fail('write', it.id + ' refuses its own key ' + show(src) + ': ' + r.detail);
      for (const { q: o } of items) if (E.grade(src, o).ok) fail('write', 'the key of ' + it.id + ' passes ' + o.id);
    }
    for (const { q: o } of items) for (const src of keysOf(o).concat(acceptsOf(o))) if (E.grade(src, it.q).ok) fail('write', 'an answer of ' + o.id + ' passes ' + it.id + ': ' + show(src));
  }

  // ---- corpus
  for (const c of corpus) {
    const q = qOf(c.qid);
    const r = E.grade(c.src, q);
    const good = r.ok === c.expect_ok && (c.expect_ok || !c.msg || String(r.detail || '').includes(c.msg));
    if (good) stats.corpus[0]++;
    else { stats.corpus[1]++; fail('corpus', c.qid + ' expect_ok=' + c.expect_ok + ' got ' + JSON.stringify(r) + ' for ' + show(c.src) + ' (' + c.reason + ')'); }
  }
  for (const c of CORPUS) {
    const tr = c.qid.startsWith('cuda_') ? 'cuda' : c.qid.startsWith('hip_') ? 'hip' : 'cpp';
    if (tr === track && !qOf(c.qid)) fail('corpus', 'unknown qid ' + c.qid);
  }
  if (track === 'hip') {
    for (const id of Object.keys(HIP_SYNTH || {})) {
      if (!/^hip_syn_/.test(id) || HIP_SYNTH[id].id !== id) fail('corpus', 'HIP_SYNTH entry ' + id + ' must be named hip_syn_* and carry its own id');
      if (byId.has(id)) fail('corpus', 'HIP_SYNTH entry ' + id + ' shadows a bank question');
    }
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
    const cases = track === 'hip'
      ? [['hip_int_05', '__global__ void k(const int* flags) {\n' + big(120) + '\n}'],
         ['hip_intro_02', 'std::vector<'.repeat(20) + 'int v;'],
         ['hip_mas_02', 'hipLaunchKernelGGL(HIP_KERNEL_NAME(fill<' + 'std::vector<'.repeat(20) + 'float, 4>), dim3(blocks), dim3(256), 0, 0, out);'],
         ['hip_intro_02', 'hipLaunchKernelGGL(saxpy, ' + 'dim3('.repeat(40) + 'blocks' + ')'.repeat(40) + ', dim3(threads), 0, 0, a, x, y, n);']]
      : track === 'cpp'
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
    const cases = track === 'hip'
      ? [['hip_int_05', 'auto any_bad = 1.0f;', 'int'], ['hip_int_05', 'auto any_bad = warpSize;', '__hip_warpsize_t']]
      : track === 'cpp'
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
  console.log('  fuzz: ' + stats.fuzz + ' mutants (seed ' + SEED + (track === 'hip' ? ' + 2' : '') + '), ' + stats.fuzzPass + ' pass, ' + stats.fuzzInj + ' injectivity violations');
  console.log('  feedback leak: ' + stats.leakInputs + ' inputs, ' + stats.leakFailing + ' graded incorrect, ' + stats.leaks + ' details quote a key, structure_alt or accept');
  console.log('  reveal: ' + stats.reveal + ' structures pass another question   cross-question: ' + stats.cross + ' accepts pass another question   beginner `write` items: ' + stats.write);
  console.log('  bounds: ' + stats.bounds + ' oversized answers, at most ' + stats.boundsMaxCalls + ' grade calls / ' + stats.boundsMaxMs + ' ms each   preview: '
    + stats.preview + ' placeholder previews checked');
  console.log('  corpus (tests/cpp_variants.mjs): ' + stats.corpus[0] + ' pass / ' + stats.corpus[1] + ' fail of ' + corpus.length + ' ' + track + ' cases');
  if (track === 'hip') {
    // HIP-SPEC 3.3 / 7.5: the hip bounds and preview cases and the hip_*
    // corpus come with the bank (lane A2 and later); say so instead of
    // reporting an empty list as checked.
    const short = [];
    if (!stats.bounds) short.push('no bounds cases');
    if (!stats.preview) short.push('no preview cases');
    if (corpus.length < HIP_CORPUS_FLOOR) short.push(corpus.length + ' corpus cases (at least ' + HIP_CORPUS_FLOOR + ')');
    if (short.length) hipFloor('hip-cases', 'hip bounds / preview / corpus: ' + short.join(', '));
  }
  return items;
}

/** A hip check that is a notice while the bank is partial and a failure once
 *  tests/hip_bank.json says it is final. */
function hipFloor(section, msg) {
  if (HIP_FINAL) fail(section, msg + ' (tests/hip_bank.json: the hip bank is final)');
  else console.log('  NOTICE ' + msg + ' (a failure once tests/hip_bank.json says the hip bank is final)');
}

/** HIP-SPEC 7.2: hip data lints. Per question always; the full-bank lints
 *  once the bank is complete (hipComplete), a notice before that unless the
 *  bank is final. */
const HIP_HINT_MAX = [120, 220, 260];
const HIP_HS_FLOOR = 25;
function hipLints(byTier) {
  const items = flattenTiers(byTier);
  const m = /\bconst\s+TAG_VOCAB\s*=\s*(\{[\s\S]*?\n\s*\});/.exec(tpl);
  let vocab = null;
  try { vocab = m ? JSON.parse(m[1]).hip : null; } catch (_) { vocab = null; }
  if (!Array.isArray(vocab)) { fail('hip-lint', 'TAG_VOCAB.hip not found in the template'); vocab = []; }
  let n = 0;
  for (const { q } of items) {
    const lint = (msg) => { n++; fail('hip-lint', q.id + ': ' + msg); };
    if (typeof q.hip_specific !== 'boolean') lint('`hip_specific` must be true or false');
    const tags = Array.isArray(q.tags) ? q.tags : [];
    if (tags.length < 1 || tags.length > 3) lint(tags.length + ' tags (want 1-3)');
    for (const tg of tags) if (!vocab.includes(tg)) lint('tag ' + show(tg) + ' is not in TAG_VOCAB.hip');
    const hints = Array.isArray(q.hints) ? q.hints : [];
    if (hints.length !== 3) lint(hints.length + ' hints (want 3)');
    hints.forEach((h, k) => {
      if (typeof h !== 'string' || !h.trim()) lint('hint ' + (k + 1) + ' is empty');
      else if (k < 3 && h.length > HIP_HINT_MAX[k]) lint('hint ' + (k + 1) + ' is ' + h.length + ' characters (at most ' + HIP_HINT_MAX[k] + ')');
      // The terminal indents a hint's first row only (_hintStep, wrapAnsi):
      // a line break would print the rest flush left (Sprint 3 B3 fix round).
      if (typeof h === 'string' && /[\r\n]/.test(h)) lint('hint ' + (k + 1) + ' has a line break: write the code on one line');
    });
  }
  console.log('  hip data lint: ' + n + ' problems in ' + items.length + ' questions');
  const perTier = TIER_ORDER.map((ti) => (byTier[ti] || []).length);
  // A partial bank never holds more than 10 in a tier, so this is a failure
  // at any stage (an 11/9/10/10/10 bank is 50 questions but not complete).
  TIER_ORDER.forEach((ti, k) => {
    if (perTier[k] > 10) fail('hip-bank', 'hip.' + ti + ' has ' + perTier[k] + ' questions (at most 10)');
  });
  // HIP-SPEC 7.2 / 7.4: the near-copy check, hard from the first stub.
  if (items.length) nearCopyCheck(items);
  const complete = perTier.every((k) => k === 10) && items.every(({ q }) => /^hip_/.test(q.id));
  if (!complete) {
    hipFloor('hip-bank', 'hip full-bank lints (10 per tier, every tag used twice, at least ' + HIP_HS_FLOOR
      + ' hip_specific) wait for the full hip bank: ' + items.length + ' of 50 questions (' + perTier.join('/') + ' per tier)');
    return;
  }
  const use = {};
  for (const { q } of items) for (const tg of q.tags || []) use[tg] = (use[tg] || 0) + 1;
  for (const tg of vocab) if ((use[tg] || 0) < 2) fail('hip-bank', 'tag ' + show(tg) + ' is used by ' + (use[tg] || 0) + ' question(s) (at least 2)');
  const hs = items.filter(({ q }) => q.hip_specific === true).length;
  if (hs < HIP_HS_FLOOR) fail('hip-bank', hs + ' questions are hip_specific (at least ' + HIP_HS_FLOOR + ', HIP-SPEC H5)');
  console.log('  hip full bank: 50 questions, 10 per tier, ' + hs + ' hip_specific, every TAG_VOCAB.hip tag used at least twice: '
    + (vocab.every((tg) => (use[tg] || 0) >= 2) && hs >= HIP_HS_FLOOR ? 'ok' : 'FAILED'));
}

/** HIP-SPEC 7.4 (H6): each hip structure and alternate, mapped to CUDA four
 *  ways, is accepted by no CUDA question and stays under the similarity bars
 *  less the 0.05 margin; control: every CUDA key passes its own question. */
function nearCopyCheck(items) {
  const cudaItems = flattenTiers(loadTrackQuestions(tpl, 'cuda'));
  if (!CudaEngine || !cudaItems.length) { fail('near-copy', 'needs CudaEngine and the CUDA bank'); return; }
  const res = nearCopy({ CudaEngine, hipItems: items, cudaItems });
  const f2 = (x) => (x < 0 ? '-' : x.toFixed(2));
  const at = (b) => (b.id ? b.id + (b.mp && b.mp !== 'plain' ? ' ' + b.mp : '') : 'none');
  const max = { plain: { v: -1 }, any: { v: -1 }, statement: { v: -1 } };
  for (const r of res.rows) {
    for (const k of Object.keys(max)) if (r.best[k].v > max[k].v) max[k] = Object.assign({ q: r.id }, r.best[k]);
    if (VERBOSE) {
      console.log('    ' + r.id.padEnd(14) + ' engine ' + r.accepts + '   plain ' + f2(r.best.plain.v) + ' ' + at(r.best.plain).padEnd(14)
        + ' any ' + f2(r.best.any.v) + ' ' + at(r.best.any).padEnd(20) + ' statement ' + f2(r.best.statement.v) + ' ' + at(r.best.statement));
    }
  }
  for (const msg of res.failures) fail('near-copy', msg);
  const L = res.limits;
  console.log('  near-copy (HIP-SPEC 7.4): ' + items.length + ' questions x ' + MAPPINGS.length + ' CUDA spellings vs ' + cudaItems.length
    + ' CUDA questions: engine accepts ' + res.rows.reduce((n, r) => n + r.accepts, 0) + ', control ' + res.control.ok + '/' + res.control.n
    + ' CUDA keys pass their own question');
  console.log('  near-copy maxima: plain ' + f2(max.plain.v) + ' (' + (max.plain.q || '-') + ' vs ' + at(max.plain) + ', limit ' + L.plain.toFixed(2) + ')'
    + '  any mapping ' + f2(max.any.v) + ' (' + (max.any.q || '-') + ' vs ' + at(max.any) + ', limit ' + L.any.toFixed(2) + ')'
    + '  statement ' + f2(max.statement.v) + ' (' + (max.statement.q || '-') + ' vs ' + at(max.statement) + ', limit ' + L.statement.toFixed(2) + ')');
}

/** Sprint 3 B3 fix round (verifier 2 M1): the gate compiles every P11 / D13
 *  init form of an `init` declaration (`T x(a)`, `T x{a}`, `T x = T(a)`,
 *  `T x = T{a}`, `T x = {a}`) as a must-compile snippet, so the engine must
 *  accept each one. The forms come from the gate itself (--dry-run, no
 *  compiler); an `auto` key's forms spell the type `std::decay_t<decltype(..)>`,
 *  which no learner writes, and D14 asserts are not answers. */
function findPython() {
  const names = process.platform === 'win32' ? ['python', 'python3', 'py'] : ['python3', 'python'];
  for (const n of names) {
    // The program itself, not its name, which can be a launcher (see tests/answer_leak.mjs).
    const r = spawnSync(n, ['-c', 'import sys; print(sys.version_info[0]); print(ascii(sys.executable))'], { encoding: 'utf8' });
    const [major, exe] = String(r.stdout).trim().split(/\r?\n/);
    if (r.status === 0 && major === '3') return exe && exe !== "''" ? (0, eval)(exe) : n;
  }
  return null;
}
function hipGateForms(items) {
  const E = ENGINES.hip;
  if (!E || !items.length) return;
  const py = findPython();
  if (!py) { console.log('  NOTICE hip gate forms: no Python 3 found, so tests/cpp_compile_gate.py --dry-run did not run'); return; }
  const r = spawnSync(py, [path.join(REPO, 'tests', 'cpp_compile_gate.py'), '--track', 'hip', '--dry-run'], { encoding: 'utf8', cwd: REPO, maxBuffer: 1 << 28 });
  if (r.status !== 0) { fail('gate-forms', 'cpp_compile_gate.py --track hip --dry-run exited ' + r.status + ': ' + show(String(r.stderr || '').slice(-300))); return; }
  const byId = new Map(items.map(({ q }) => [q.id, q]));
  const sn = [];
  for (const ln of String(r.stdout).split(/\r?\n/)) {
    const m = /^(\S+)\s+(canonical|alt|accept|init-form|scalar-form|reject)\s+(".*")$/.exec(ln);
    if (m) { sn.push({ qid: m[1].replace(/\.\d+$/, ''), kind: m[2], src: JSON.parse(m[3]), note: null }); continue; }
    if (sn.length && sn[sn.length - 1].note === null && /^\s+\S/.test(ln)) sn[sn.length - 1].note = ln.trim();
  }
  let n = 0, bad = 0;
  for (const s of sn) {
    if (s.kind !== 'init-form' || !/^P11 /.test(s.note || '') || s.src.includes('std::decay_t<decltype(')) continue;
    const q = byId.get(s.qid);
    if (!q) { fail('gate-forms', 'gate snippet for unknown question ' + s.qid); continue; }
    n++;
    const g = E.grade(s.src, q);
    if (!g.ok) { bad++; fail('gate-forms', s.qid + ' rejects the gate\'s init form ' + show(s.src) + ' -> ' + show(g.detail) + ' (' + s.note + ')'); }
  }
  console.log('  hip gate forms (P11 / D13): ' + n + ' init forms from cpp_compile_gate.py --dry-run (' + sn.length + ' snippets), ' + bad + ' rejected');
}

const dump = {};
for (const t of TRACKS) {
  let items;
  if (t === 'hip' && !ENGINES.hip) {
    const byTier = loadTrackQuestions(tpl, 'hip');
    const n = flattenTiers(byTier).length;
    console.log('\n=== hip: ' + n + ' questions, no HipEngine in the template ===');
    if (n) fail('engine', 'the hip bank has ' + n + ' questions but there is no HipEngine (not in the template, or not sliced by tests/lib/template_extract.mjs)');
    else console.log('  NOTICE no hip questions and no HipEngine yet (Phase A): every per-question check is vacuous');
    hipLints(byTier);
    items = [];
  } else {
    items = runTrack(t);
    if (t === 'hip') { hipLints(loadTrackQuestions(tpl, 'hip')); hipGateForms(items); }
  }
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
