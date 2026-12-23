#!/usr/bin/env node
/**
 * Engine refactor proof (HIP spec 2.1, E4-1 / E4-1b).
 *
 *   node tests/engine_diff.mjs [--base REV] [--track cpp,cuda] [--mutants N] [--seed S]
 *                              [--out DIR] [--write-expected] [--verbose]
 *   node tests/engine_diff.mjs --rename-only
 *   node tests/engine_diff.mjs --selftest
 *
 * 1. Differential harness. Loads CppEngine / CudaEngine twice in one
 *    process: the old ones from `git show REV:src/index.template.html`
 *    (default REV 43a2c1f, whose CppEngine / CudaEngine are v4.5.0's; needs
 *    git history. Local only since v4.5.0: the CI job was for the HIP refactor) and the new ones from the working tree. Both are
 *    evaluated with the working tree's src/grade-helpers.js, so the harness
 *    first checks that file is unchanged since REV (cleanError aside: no
 *    pattern engine calls it), and that the cpp / cuda
 *    question JSON is byte-identical in both templates, prompts and hints left out. Questions come from
 *    the new template. Inputs per track:
 *      own      every structure, structure_alt, qa accept and qa reject
 *      corpus   every tests/cpp_variants.mjs case
 *      redteam  every tests/redteam_<track>.json case
 *      mutant   N seeded token mutants (delete / swap / duplicate, as in
 *               pattern_qa) of the keys and accepts (duplicates of earlier
 *               inputs are dropped, so fewer than N are counted)
 *      argmut   for every call in a key or accept: each pair of adjacent
 *               arguments swapped, the last argument dropped, and (base
 *               engine's CUDA_DEFAULT_ARGS) each explicit default appended,
 *               so every argument-order detector and default table entry
 *               the bank calls is reached
 *      vendor   each structure with a vendor-namespace line before it
 *               (`using namespace nvcuda;`, `::nvcuda`, `nvcuda::wmma`,
 *               `using namespace wmma;` after `nvcuda`, a class-scope
 *               `using nvcuda::wmma;`) or an `nvcuda::wmma::` name after it,
 *               so every VENDOR_NS site is reached in both tracks
 *      stdq     each structure with `std::` written before one of its
 *               identifiers (each distinct unqualified name once), so the
 *               not-in-std tables (NOT_STD_RE, VECTOR_TYPE_RE, ...) are read
 *      alloc    each allocator call of a key (base engine's CUDA_ALLOC)
 *               replaced by `p = new float[size]`, on its own question and on
 *               a probe copy of that question for every other allocator in
 *               CUDA_ALLOC (qid `<id>~<allocator>`), so every detector-12
 *               table entry is read even when no key calls it
 *      lower    each qa accept and reject with one `cuda<Capital>` name
 *               lowercased (`cudaMalloc` -> `cudamalloc`, one occurrence at
 *               a time and all at once), and each structure after a
 *               `cudaError_t e0 = cudamalloc(&p, 4);` line, so the case of
 *               the API-name statics (API_CALL_RE, ...) is read
 *      cross    each structure and accept graded against every other
 *               question of the track
 *      off      each qa accept and reject once per pass id, opts.off = [id]
 *    Each input is recorded as {qid, input, opts, grade, form, source,
 *    preview}: grade(code, q[, opts]), canonicalForm(code, q[, opts]),
 *    canonicalSource(code, q) and the whole `await new E().preview(code, q)`
 *    object (the last two only without opts); a throw is recorded as
 *    {throw: 'Name: message'}. A track with fewer than INPUT_FLOOR inputs
 *    fails (a vacuous run is not a proof).
 *    Old and new records are compared input by input. A differing record
 *    must be listed in tests/engine_diff_expected.json, a list of
 *    {track, input_sha, before, after} (input_sha: sha256 of qid, opts and
 *    input); the first one that is not (or that differs from its listing)
 *    is printed, old and new, and the run exits 1. A listed record that no
 *    longer differs fails too, and so does a listed record outside
 *    EXPECTED_CLASS (cpp records whose input holds `nvcuda` and that do not
 *    turn a reject into an accept; answers refused on both sides, or now and by the red-team set; a later
 *    intended change edits it with its listing). The sorted JSON lines of both sides go to
 *    --out (default: the OS temp directory) with their sha256.
 *    --write-expected rewrites tests/engine_diff_expected.json with the
 *    differences found (to record an intended change; review the file). It
 *    needs every track (a subset would drop the other tracks' listings), so
 *    it refuses --track. A run of a track subset says PARTIAL and names the
 *    listings it did not check.
 *
 * 2. Rename-isomorphism (also alone with --rename-only, which needs no git
 *    history; the CI test job runs it beside pattern_qa). `Renamed extends
 *    CudaEngine` takes every data static through f (`cuda` + capital at the
 *    start of a name -> `hip`, `CUDA` -> `HIP`, `Cuda` -> `Hip`; regex
 *    sources likewise; device names, `nvcuda`, `gpuErrchk` and HAS_WMMA do
 *    not change). Every CUDA input (own, corpus, redteam) has its identifier
 *    tokens renamed by f (never strings or comments), and so do its
 *    question's ctx, structure*, decl_types, init, counts, required,
 *    forbidden and free_names (a preprocessor line is one token: its words
 *    are renamed, its strings are not). Renamed must give the same verdict,
 *    and the detail f(detail), where f renames words outside "..." strings
 *    (a quote cut at its length limit may end one character later per
 *    renamed name: `hip` is one shorter than `cuda`). A CUDA
 *    literal left in a method body shows up as a difference. Inputs that
 *    already hold a hip / HIP / Hip name are skipped (f would merge names).
 *
 * 3. --selftest (no git history; the CI test job runs it beside
 *    --rename-only): tests/lib/engine_diff_selftest.mjs. The HIP-facing
 *    switches (HAS_WMMA, VENDOR_NS, BOUND_MSG_HIDES_KEY, BOUND_FOLD_SIZEOF,
 *    SHFL_SYNC_RE) each change a fixed probe when a subclass flips them; the
 *    harness guards (EXPECTED_CLASS, throw records, input floor, --track /
 *    --write-expected refusals, the lower family's power); the literal lint's
 *    regression cases; the engine-diff CI job's shape.
 *
 * The literal lint (spec 2.1 item 4, tests/lib/literal_lint.mjs) is part of
 * pattern_qa's data lint.
 * Exit 0 green, 1 on a difference or failed precondition, 2 on bad usage.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { execFileSync } from 'child_process';
import { REPO, GRADE_HELPERS, readTemplate, loadPatternEngines, loadTrackQuestions, flattenTiers } from './lib/template_extract.mjs';
import { CASES as CORPUS } from './cpp_variants.mjs';

const USAGE = 'usage: node tests/engine_diff.mjs [--base REV] [--track cpp,cuda] [--mutants N] [--seed S] [--out DIR] [--write-expected] [--verbose]\n'
  + '       node tests/engine_diff.mjs --rename-only\n'
  + '       node tests/engine_diff.mjs --selftest';
const ALL_TRACKS = ['cpp', 'cuda'];
const args = { base: '43a2c1f', track: 'cpp,cuda', trackGiven: false, mutants: 5000, seed: 4511, out: path.join(os.tmpdir(), 'engine_diff'),
  writeExpected: false, verbose: false, renameOnly: false, selftest: false };
{
  const argv = process.argv.slice(2);
  const val = (k) => {
    if (k + 1 >= argv.length || argv[k + 1].startsWith('--')) { console.error(argv[k] + ': no value\n' + USAGE); process.exit(2); }
    return argv[k + 1];
  };
  for (let k = 0; k < argv.length; k++) {
    const a = argv[k];
    if (a === '--base') args.base = val(k++);
    else if (a === '--track') { args.track = val(k++); args.trackGiven = true; }
    else if (a === '--mutants') args.mutants = parseInt(val(k++), 10);
    else if (a === '--seed') args.seed = parseInt(val(k++), 10);
    else if (a === '--out') args.out = val(k++);
    else if (a === '--write-expected') args.writeExpected = true;
    else if (a === '--verbose') args.verbose = true;
    else if (a === '--rename-only') args.renameOnly = true;
    else if (a === '--selftest') args.selftest = true;
    else if (a === '-h' || a === '--help') { console.log(USAGE); process.exit(0); }
    else { console.error('unknown argument: ' + a + '\n' + USAGE); process.exit(2); }
  }
  if (!Number.isInteger(args.mutants) || args.mutants < 0 || !Number.isInteger(args.seed)) { console.error(USAGE); process.exit(2); }
}
const TRACKS = Array.from(new Set(args.track.split(',').map((s) => s.trim()).filter(Boolean)));
for (const t of TRACKS) if (!ALL_TRACKS.includes(t)) { console.error('unknown track: ' + t + ' (cpp, cuda)'); process.exit(2); }
// A run with no track grades nothing and would pass vacuously.
if (!TRACKS.length) { console.error('--track names no track\n' + USAGE); process.exit(2); }
// --write-expected rewrites the whole list: with a track subset it would
// drop the other tracks' listings.
if (args.writeExpected && args.trackGiven && ALL_TRACKS.some((t) => !TRACKS.includes(t))) {
  console.error('--write-expected needs every track (' + ALL_TRACKS.join(',') + '): a subset would drop the other tracks\' listings');
  process.exit(2);
}
if (args.renameOnly && args.selftest) { console.error('--rename-only and --selftest are separate runs\n' + USAGE); process.exit(2); }

const EXPECTED_FILE = path.join(REPO, 'tests', 'engine_diff_expected.json');
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const show = (s) => JSON.stringify(String(s).length > 200 ? String(s).slice(0, 197) + '...' : String(s));
const lf = (s) => String(s).replace(/\r\n?/g, '\n');
const die = (msg) => { console.log('engine_diff: FAIL ' + msg); process.exit(1); };

const newTpl = readTemplate();
const NEW = loadPatternEngines(newTpl);
const ENGINE_KEY = { cpp: 'CppEngine', cuda: 'CudaEngine' };
const questionsOf = (tpl, track) => flattenTiers(loadTrackQuestions(tpl, track)).map(({ q }) => q);
const keysOf = (q) => Array.from(new Set([q.assertion.structure].concat(q.assertion.structure_alts || [])));
const acceptsOf = (q) => Array.from(new Set(keysOf(q).concat((q.qa && q.qa.accept) || [])));

/* ------------------------------------------------------------------------
 * Rename-isomorphism
 * ---------------------------------------------------------------------- */

const fId = (s) => s.replace(/^cuda(?=[A-Z])/, 'hip').replace(/CUDA/g, 'HIP').replace(/Cuda/g, 'Hip');
/** f on text: every identifier-like word, except inside "..." strings. */
const fText = (s) => String(s).replace(/"(?:[^"\\\n]|\\.)*"|[A-Za-z_][A-Za-z0-9_]*/g, (w) => (w[0] === '"' ? w : fId(w)));
const fRegex = (re) => new RegExp(re.source.replace(/(?<![A-Za-z0-9_])cuda(?=\[A-Z\]|[A-Z])/g, 'hip').replace(/CUDA/g, 'HIP').replace(/Cuda/g, 'Hip'), re.flags);
const HIP_NAME = /(^|[^A-Za-z0-9_])(hip[A-Z]|[A-Za-z0-9_]*(HIP|Hip))/;

function deepMap(v) {
  if (typeof v === 'string') return fText(v);
  if (v instanceof RegExp) return fRegex(v);
  if (v instanceof Set) return new Set(Array.from(v, deepMap));
  if (v instanceof Map) return new Map(Array.from(v, ([k, x]) => [deepMap(k), deepMap(x)]));
  if (Array.isArray(v)) return v.map(deepMap);
  if (v && typeof v === 'object') {
    const o = {};
    for (const k of Object.keys(v)) o[fText(k)] = deepMap(v[k]);
    return o;
  }
  return v;
}

/** Rename the identifier tokens of a code string (strings, comments and
 *  preprocessor lines untouched). null when it does not lex. */
function renameCode(E, src) {
  const s = String(src);
  const lx = E.lex(s);
  if (lx.err) return null;
  let out = '';
  let pos = 0;
  for (const t of lx.toks) {
    // Identifier tokens; a preprocessor line is one token, so its words
    // (`#define CUDA_CHECK(x) x`) go through f too, its strings do not.
    if (t.t !== 'id' && t.t !== 'pp') continue;
    out += s.slice(pos, t.s) + (t.t === 'id' ? fId : fText)(s.slice(t.s, t.e));
    pos = t.e;
  }
  return out + s.slice(pos);
}

/** Details are equal, except that a quote of the learner's text cut at a
 *  fixed length (`...…`) may cut the renamed text one character later per
 *  renamed name (`hip` is shorter than `cuda`): a cut quote need only be a
 *  prefix of the other side's quote. */
function sameDetail(got, want) {
  if (got === want) return true;
  const a = got.split('`'), b = want.split('`');
  if (a.length !== b.length) return false;
  return a.every((x, k) => {
    const y = b[k];
    if (x === y) return true;
    if (k % 2 === 0) return false;
    if (y.endsWith('\u2026') && x.startsWith(y.slice(0, -1))) return true;
    if (x.endsWith('\u2026') && y.startsWith(x.slice(0, -1))) return true;
    return false;
  });
}

function renameQuestion(E, q) {
  const r = (x) => { const y = renameCode(E, x); return y === null ? x : y; };
  const rq = JSON.parse(JSON.stringify(q));
  for (const k of Object.keys(rq.ctx || {})) if (typeof rq.ctx[k] === 'string' && k !== 'kind') rq.ctx[k] = r(rq.ctx[k]);
  const a = rq.assertion;
  a.structure = r(a.structure);
  a.structure_alts = (a.structure_alts || []).map(r);
  a.required = (a.required || []).map(r);
  a.forbidden = (a.forbidden || []).map(r);
  a.free_names = (a.free_names || []).map(r);
  const remapKeys = (o, fv) => { const n = {}; for (const k of Object.keys(o || {})) n[r(k)] = fv ? fv(o[k]) : o[k]; return n; };
  a.decl_types = remapKeys(a.decl_types, (d) => {
    const n = {};
    for (const k of Object.keys(d)) n[k] = typeof d[k] === 'string' ? r(d[k]) : d[k];
    return n;
  });
  a.init = remapKeys(a.init);
  a.counts = remapKeys(a.counts);
  if (rq.qa) {
    rq.qa.accept = (rq.qa.accept || []).map(r);
    rq.qa.reject = (rq.qa.reject || []).map((x) => Object.assign({}, x, { input: r(x.input) }));
  }
  return rq;
}

/** Renamed extends CudaEngine: every data static (own or from CppEngine)
 *  through f. Methods are inherited unchanged: that is what is tested. */
function makeRenamed(Cuda, Cpp) {
  const Renamed = class extends Cuda {};
  const SKIP = new Set(['length', 'name', 'prototype', 'HAS_WMMA']);
  let rebuilt = 0, cppTouched = [];
  for (const C of [Cpp, Cuda]) {
    for (const p of Object.getOwnPropertyNames(C)) {
      if (SKIP.has(p) || p.startsWith('_')) continue;
      const v = Cuda[p];
      if (typeof v === 'function') continue;
      const m = deepMap(v);
      Renamed[p] = m;
      rebuilt++;
      if (C === Cpp && !Object.prototype.hasOwnProperty.call(Cuda, p) && JSON.stringify(m, rx) !== JSON.stringify(v, rx)) cppTouched.push(p);
    }
  }
  return { Renamed, rebuilt, cppTouched };
}
function rx(k, v) {
  if (v instanceof RegExp) return 're:' + v.source + '/' + v.flags;
  if (v instanceof Set) return Array.from(v);
  if (v instanceof Map) return Array.from(v);
  return typeof v === 'bigint' ? 'n' + v : v;
}

function renameIsomorphism(engines) {
  const { CppEngine, CudaEngine } = engines;
  const { Renamed, rebuilt, cppTouched } = makeRenamed(CudaEngine, CppEngine);
  const qs = questionsOf(newTpl, 'cuda');
  const byId = new Map(qs.map((q) => [q.id, q]));
  const renamedQ = new Map(qs.map((q) => [q.id, renameQuestion(CudaEngine, q)]));
  const inputs = [];
  for (const q of qs) {
    for (const s of acceptsOf(q)) inputs.push(['own', q.id, s]);
    for (const rj of q.qa.reject || []) inputs.push(['own', q.id, rj.input]);
  }
  for (const c of CORPUS) if (byId.has(c.qid)) inputs.push(['corpus', c.qid, c.src]);
  for (const c of JSON.parse(fs.readFileSync(path.join(REPO, 'tests', 'redteam_cuda.json'), 'utf8'))) {
    const qid = String(c.id).split(/[#.]/)[0];
    if (byId.has(qid)) inputs.push(['redteam', qid, c.input]);
  }
  let checked = 0, skipped = 0, renamedInputs = 0;
  const diffs = [];
  const t0 = Date.now();
  for (const [kind, qid, code] of inputs) {
    if (HIP_NAME.test(code)) { skipped++; continue; }
    const rc = renameCode(CudaEngine, code);
    if (rc === null) { skipped++; continue; }
    if (rc !== code) renamedInputs++;
    const a = CudaEngine.grade(code, byId.get(qid));
    const b = Renamed.grade(rc, renamedQ.get(qid));
    checked++;
    const want = fText(a.detail || '');
    if (!!a.ok !== !!b.ok || !sameDetail(b.detail || '', want)) diffs.push({ kind, qid, code, renamed: rc, cuda: a, renamedResult: b, want });
  }
  console.log('rename-isomorphism: ' + rebuilt + ' data statics through f (' + (cppTouched.length ? 'CppEngine statics changed by f: ' + cppTouched.join(' ') : 'f leaves every CppEngine static unchanged')
    + '); ' + checked + ' CUDA inputs graded (' + renamedInputs + ' with a renamed identifier), ' + skipped + ' skipped, '
    + diffs.length + ' differences, ' + (Date.now() - t0) + ' ms');
  for (const d of diffs.slice(0, 10)) {
    console.log('  DIFF [' + d.kind + '] ' + d.qid + ' ' + show(d.code) + '\n       renamed ' + show(d.renamed)
      + '\n       CudaEngine ' + show(JSON.stringify(d.cuda)) + '\n       Renamed    ' + show(JSON.stringify(d.renamedResult))
      + '\n       want detail ' + show(d.want));
  }
  if (diffs.length > 10) console.log('  ... ' + (diffs.length - 10) + ' more');
  return diffs.length === 0 && checked > 0;
}

/* ------------------------------------------------------------------------
 * Shared by the differential and --selftest
 * ---------------------------------------------------------------------- */

/* The classes of difference that may be listed: cpp records whose input
 * holds `nvcuda`, none of them turning a reject into an accept (E4-1b, HIP
 * spec 2.1); answers refused before and after with another message; and an
 * answer that is refused now and is a `reject` of the red-team set (v5.0
 * chunk 11: numbers, second parameter lists) or holds `return }`, which no compiler takes. */
const REDTEAM_REJECTS = new Set(['cpp', 'cuda'].flatMap((t) => JSON.parse(fs.readFileSync(path.join(REPO, 'tests', `redteam_${t}.json`), 'utf8'))
  .filter((c) => c.expect === 'reject').map((c) => /^[a-z]+_[a-z]+_\d+/.exec(c.id)[0] + '\n' + c.input)));
const isOk = (rec) => !!(rec && rec.grade && rec.grade.ok === true);
const EXPECTED_CLASS = {
  about: 'cpp records whose input holds `nvcuda`, never reject -> accept (E4-1b), an answer refused before and after, or one refused now that is a red-team `reject` or holds `return }`',
  ok: (x) => (x.before && x.after && x.before.grade && x.after.grade && x.after.grade.ok === false
      && (x.before.grade.ok === false || REDTEAM_REJECTS.has(x.before.qid + '\n' + x.before.input) || /\breturn\s*\}/.test(x.before.input)))
    || x.track === 'cpp' && /nvcuda/.test(String(x.before && x.before.input)) && /nvcuda/.test(String(x.after && x.after.input))
    && !(isOk(x.after) && !isOk(x.before)),
};
/** A track graded on fewer inputs is not a proof (V1-m3). */
const INPUT_FLOOR = 1000;
const floorProblem = (track, n) => (n < INPUT_FLOOR ? track + ': only ' + n + ' inputs (at least ' + INPUT_FLOOR + ' expected)' : null);

/** A throw as `Name: message`, so two different throws never compare equal. */
const throwRec = (e) => ({ throw: e && e.name ? e.name + ': ' + String(e.message) : String(e) });
async function record(E, q, it) {
  const cap = (fn) => { try { return fn(); } catch (e) { return throwRec(e); } };
  const rec = { qid: it.qid, input: it.code, opts: it.opts };
  rec.grade = cap(() => E.grade(it.code, q, it.opts || undefined));
  rec.form = cap(() => E.canonicalForm(it.code, q, it.opts || undefined));
  if (!it.opts) {
    rec.source = cap(() => E.canonicalSource(it.code, q));
    try { rec.preview = await new E().preview(it.code, q); } catch (e) { rec.preview = throwRec(e); }
  }
  return rec;
}
const recJSON = (r) => JSON.stringify(r, (k, v) => (typeof v === 'bigint' ? 'n' + v : v));

/** The `lower` family: `cuda<Capital>` names lowercased, one occurrence at a
 *  time and all at once, in every qa accept / reject (and key), plus each
 *  structure after a lowercased-API line. [qid, code] pairs. */
function lowerInputs(qs) {
  const out = [];
  const re = /\bcuda([A-Z])/g;
  for (const q of qs) {
    const xs = acceptsOf(q).concat(((q.qa && q.qa.reject) || []).map((r) => r.input));
    for (const s of xs) {
      const hits = Array.from(String(s).matchAll(re));
      hits.forEach((m) => out.push([q.id, s.slice(0, m.index) + 'cuda' + m[1].toLowerCase() + s.slice(m.index + 5)]));
      if (hits.length > 1) out.push([q.id, s.replace(re, (m0, c) => 'cuda' + c.toLowerCase())]);
    }
    out.push([q.id, 'cudaError_t e0 = cudamalloc(&p, 4);\n' + q.assertion.structure]);
  }
  return out;
}

if (args.selftest) {
  const { runSelftest } = await import('./lib/engine_diff_selftest.mjs');
  const ok = await runSelftest({ NEW, newTpl, questionsOf, acceptsOf, EXPECTED_CLASS, INPUT_FLOOR, floorProblem, record, recJSON, lowerInputs, renameIsomorphism });
  console.log(ok ? 'engine_diff --selftest: OK' : 'engine_diff --selftest: FAIL');
  process.exit(ok ? 0 : 1);
}

if (args.renameOnly) {
  const ok = renameIsomorphism(NEW);
  console.log(ok ? 'engine_diff --rename-only: OK' : 'engine_diff --rename-only: FAIL');
  process.exit(ok ? 0 : 1);
}

/* ------------------------------------------------------------------------
 * Differential harness
 * ---------------------------------------------------------------------- */

function git(argv) {
  return execFileSync('git', ['-C', REPO].concat(argv), { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
}
let oldTplText, oldHelpers;
try {
  oldTplText = git(['show', args.base + ':src/index.template.html']);
  oldHelpers = git(['show', args.base + ':src/grade-helpers.js']);
} catch (e) {
  die('cannot read ' + args.base + ' from git (' + String(e.stderr || e.message).trim().split('\n')[0]
    + '): the harness needs the history, e.g. actions/checkout with fetch-depth: 0');
}
// Error texts of Python, JavaScript and SQL only: it may change, as long as no pattern engine uses it.
const noErrors = (src) => lf(src).replace(/\n( *)function cleanError\([^]*?\n\1\}\n/, '\n');
const engines = (tpl) => tpl.slice(tpl.indexOf('  class CppEngine {'), tpl.indexOf('  class TerminalApp {'));
if (noErrors(oldHelpers) !== noErrors(fs.readFileSync(GRADE_HELPERS, 'utf8')) || [oldTplText, fs.readFileSync(path.join(REPO, 'src/index.template.html'), 'utf8')].some((t) => !engines(t) || /\bcleanError\b/.test(engines(t)))) {
  die('src/grade-helpers.js changed since ' + args.base + ': both engine sets are evaluated with the working-tree copy, so the comparison would not hold');
}
const tmpFile = path.join(os.tmpdir(), 'engine_diff_base_' + process.pid + '.html');
fs.writeFileSync(tmpFile, oldTplText);
const oldTpl = readTemplate(tmpFile);
fs.unlinkSync(tmpFile);
const OLD = loadPatternEngines(oldTpl);
const markerBlock = (tpl, track) => {
  const tag = track.toUpperCase();
  const a = tpl.indexOf('/* ' + tag + '_QUESTIONS_BEGIN */'), b = tpl.indexOf('/* ' + tag + '_QUESTIONS_END */');
  // The audit of v5.0 changes prompts and hints (L-33); no engine reads them, and tests/audit_check.py pins the rest.
  const str = '"(?:[^"\\\\]|\\\\.)*"';
  const texts = new RegExp('"prompt":\\s*' + str + '|"hint":\\s*' + str + '|"hints":\\s*\\[(?:\\s*' + str + ',?)*\\s*\\]', 'g');
  const coach = new RegExp('\\n\\s*"coach":\\s*\\[(?:\\s*\\[' + str + ',\\s*' + str + '\\],?)*\\s*\\],', 'g');      // LQ1, a new field
  return a < 0 || b < a ? null : tpl.slice(a, b).replace(coach, '').replace(texts, '');
};
for (const t of TRACKS) {
  const a = markerBlock(oldTpl, t), b = markerBlock(newTpl, t);
  if (a === null || b === null || a !== b) die('the ' + t + ' question JSON differs between ' + args.base + ' and the working tree');
}

let expected = [];
try {
  expected = JSON.parse(fs.readFileSync(EXPECTED_FILE, 'utf8'));
} catch (e) {
  die('tests/engine_diff_expected.json: ' + e.message);
}
if (!Array.isArray(expected) || expected.some((x) => !x || typeof x.track !== 'string' || typeof x.input_sha !== 'string' || !('before' in x) || !('after' in x))) {
  die('tests/engine_diff_expected.json must be a list of {track, input_sha, before, after}');
}
const outside = expected.filter((x) => !EXPECTED_CLASS.ok(x));
if (outside.length) die('tests/engine_diff_expected.json lists ' + outside.length + ' record(s) outside the expected class (' + EXPECTED_CLASS.about + '), first: ' + outside[0].track + ' ' + outside[0].input_sha);
const expectedBy = new Map(expected.map((x) => [x.track + ':' + x.input_sha, x]));
if (expectedBy.size !== expected.length) die('tests/engine_diff_expected.json lists an input twice');

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Source text from tokens (pattern_qa's render). */
function render(E, toks) {
  let out = '';
  for (const t of toks) {
    if (t.t === 'pp') out += (out && !out.endsWith('\n') ? '\n' : '') + E._tokText(t) + '\n';
    else out += (out && !out.endsWith('\n') ? ' ' : '') + E._tokText(t);
  }
  return out;
}

/** Probe copies of bank questions (alloc family), by qid. */
const probes = new Map();

function inputsFor(track, E, qs) {
  const byId = new Map(qs.map((q) => [q.id, q]));
  const list = [];
  const seen = new Set();
  const counts = {};
  const add = (kind, qid, code, opts) => {
    const key = qid + '\u0000' + (opts ? JSON.stringify(opts) : '') + '\u0000' + code;
    if (seen.has(key)) return;
    seen.add(key);
    counts[kind] = (counts[kind] || 0) + 1;
    list.push({ kind, qid, code, opts: opts || null, sha: sha256(key) });
  };
  for (const q of qs) {
    for (const s of acceptsOf(q)) add('own', q.id, s);
    for (const rj of q.qa.reject || []) add('own', q.id, rj.input);
  }
  for (const c of CORPUS) if (byId.has(c.qid)) add('corpus', c.qid, c.src);
  for (const c of JSON.parse(fs.readFileSync(path.join(REPO, 'tests', 'redteam_' + track + '.json'), 'utf8'))) {
    const qid = String(c.id).split(/[#.]/)[0];
    if (byId.has(qid)) add('redteam', qid, c.input);
  }
  const rnd = mulberry32(args.seed + (track === 'cuda' ? 1 : 0));
  const pool = [];
  for (const q of qs) for (const src of acceptsOf(q)) pool.push({ q, src });
  for (let n = 0; n < args.mutants && pool.length; n++) {
    const { q, src } = pool[Math.floor(rnd() * pool.length)];
    const lx = E.lex(src);
    if (lx.err || lx.toks.length < 2) continue;
    const T = lx.toks.slice();
    const op = Math.floor(rnd() * 3);
    const i = Math.floor(rnd() * T.length);
    if (op === 0) T.splice(i, 1);
    else if (op === 1) { const j = Math.min(i + 1, T.length - 1); const t = T[i]; T[i] = T[j]; T[j] = t; }
    else T.splice(i, 0, T[i]);
    add('mutant', q.id, render(E, T));
  }
  // Argument mutants (spans are character offsets into the source).
  const defs = E.CUDA_DEFAULT_ARGS || {};
  for (const q of qs) {
    for (const src of acceptsOf(q)) {
      const lx = E.lex(src);
      if (lx.err) continue;
      let ast = null;
      try { const env = E._env(q); ast = E._parse(lx.toks, env, E._mode(env)).ast; } catch (e) { continue; }
      const calls = [];
      E._eachNode(ast, (n) => { if (n.k === 'call' && n.args && n.args.length && n.args.every((a) => a && Number.isInteger(a.s) && Number.isInteger(a.e))) calls.push(n); });
      for (const c of calls) {
        const A = c.args;
        const txt = (a) => src.slice(a.s, a.e);
        for (let k = 0; k + 1 < A.length; k++) {
          add('argmut', q.id, src.slice(0, A[k].s) + txt(A[k + 1]) + src.slice(A[k].e, A[k + 1].s) + txt(A[k]) + src.slice(A[k + 1].e));
        }
        const last = A[A.length - 1];
        const cut = A.length > 1 ? A[A.length - 2].e : A[0].s;
        add('argmut', q.id, src.slice(0, cut) + src.slice(last.e));
        const nm = c.f && c.f.k === 'id' && c.f.name.parts.length === 1 ? c.f.name.parts[0].id : null;
        if (nm && Object.prototype.hasOwnProperty.call(defs, nm)) {
          let tail = '';
          for (let k = A.length; Object.prototype.hasOwnProperty.call(defs[nm], k); k++) {
            for (const v of String(defs[nm][k]).split('|')) {
              const lit = v === 'stream0' ? ['0', 'nullptr'] : [v];
              for (const l of lit) add('argmut', q.id, src.slice(0, last.e) + tail + ', ' + l + src.slice(last.e));
            }
            const first = String(defs[nm][k]).split('|')[0];
            tail += ', ' + (first === 'stream0' ? '0' : first);
          }
        }
      }
    }
  }
  // Vendor-namespace lines around each structure (VENDOR_NS sites).
  for (const q of qs) {
    const S = q.assertion.structure;
    for (const pre of ['using namespace nvcuda;\n', 'using namespace ::nvcuda;\n', 'using namespace nvcuda::wmma;\n',
      'using namespace nvcuda;\nusing namespace wmma;\n', 'struct VendorProbe { using nvcuda::wmma; };\n']) add('vendor', q.id, pre + S);
    add('vendor', q.id, 'using namespace nvcuda;\n' + S + '\nnvcuda::wmma::fill_fragment(frag, 0);');
    add('vendor', q.id, S + '\nnvcuda::wmma::fill_fragment(frag, 0);');
    add('vendor', q.id, S + '\nstd::nvcuda::wmma::fill_fragment(frag, 0);');
  }
  // `std::` before each distinct unqualified identifier of the structure.
  for (const q of qs) {
    const S = q.assertion.structure;
    const lx = E.lex(S);
    if (lx.err) continue;
    const T = lx.toks, done = new Set();
    T.forEach((t, k) => {
      if (t.t !== 'id' || done.has(t.v)) return;
      const prev = T[k - 1];
      if (prev && prev.t === 'punct' && (prev.v === '::' || prev.v === '.' || prev.v === '->')) return;
      done.add(t.v);
      add('stdq', q.id, S.slice(0, t.s) + 'std::' + S.slice(t.s));
    });
  }
  // Allocator calls replaced by `new` (detector 12), on probe copies too.
  const allocs = E.CUDA_ALLOC ? Array.from(E.CUDA_ALLOC) : [];
  for (const q of qs) {
    for (const src of acceptsOf(q)) {
      const lx = E.lex(src);
      if (lx.err) continue;
      let ast = null;
      try { const env = E._env(q); ast = E._parse(lx.toks, env, E._mode(env)).ast; } catch (e) { continue; }
      E._eachNode(ast, (n) => {
        if (n.k !== 'call' || !n.f || n.f.k !== 'id' || n.f.name.parts.length !== 1 || n.args.length < 2) return;
        const nm = n.f.name.parts[0].id;
        if (!allocs.includes(nm) || !Number.isInteger(n.s) || !Number.isInteger(n.e)) return;
        const m = /&\s*([A-Za-z_]\w*)\s*$/.exec(src.slice(n.args[0].s, n.args[0].e));
        if (!m) return;
        const input = src.slice(0, n.s) + m[1] + ' = new float[' + src.slice(n.args[1].s, n.args[1].e) + ']' + src.slice(n.e);
        add('alloc', q.id, input);
        for (const other of allocs) {
          if (other === nm) continue;
          const re = new RegExp('\\b' + nm + '\\b', 'g');
          const pq = JSON.parse(JSON.stringify(q));
          pq.id = q.id + '~' + other;
          pq.assertion.structure = pq.assertion.structure.replace(re, other);
          pq.assertion.structure_alts = (pq.assertion.structure_alts || []).map((x) => x.replace(re, other));
          probes.set(pq.id, pq);
          add('alloc', pq.id, input);
        }
      });
    }
  }
  for (const [qid, code] of lowerInputs(qs)) add('lower', qid, code);
  for (const q of qs) for (const o of qs) if (o !== q) for (const src of acceptsOf(q)) add('cross', o.id, src);
  const ids = E.PASSES.map((p) => p.id);
  for (const q of qs) {
    const xs = ((q.qa && q.qa.accept) || []).concat(((q.qa && q.qa.reject) || []).map((r) => r.input));
    for (const s of xs) for (const id of ids) add('off', q.id, s, { off: [id] });
  }
  return { list, counts };
}


const t0 = Date.now();
console.log('engine_diff: base ' + args.base + ' vs working tree; src/grade-helpers.js unchanged but for cleanError; ' + TRACKS.join('/') + ' question JSON identical but for prompts and hints');
const oldLines = [], newLines = [];
const found = [];
const seenExpected = new Set();
let unexpected = null;
for (const track of TRACKS) {
  const Eo = OLD[ENGINE_KEY[track]], En = NEW[ENGINE_KEY[track]];
  const po = Eo.PASSES.map((p) => p.id).join(' '), pn = En.PASSES.map((p) => p.id).join(' ');
  if (po !== pn) die(track + ': pass ids differ: ' + args.base + ' [' + po + '] vs new [' + pn + ']');
  const qs = questionsOf(newTpl, track);
  const byId = new Map(qs.map((q) => [q.id, q]));
  const { list, counts } = inputsFor(track, Eo, qs);
  const fp = floorProblem(track, list.length);
  if (fp) die(fp);
  let diffs = 0, listed = 0;
  const tt = Date.now();
  for (const it of list) {
    const q = byId.get(it.qid) || probes.get(it.qid);
    const a = recJSON(await record(Eo, q, it));
    const b = recJSON(await record(En, q, it));
    oldLines.push(track + '\t' + it.sha + '\t' + a);
    newLines.push(track + '\t' + it.sha + '\t' + b);
    if (a === b) continue;
    diffs++;
    const ent = { track, input_sha: it.sha, before: JSON.parse(a), after: JSON.parse(b) };
    found.push(ent);
    const ex = expectedBy.get(track + ':' + it.sha);
    if (ex && recJSON(ex.before) === a && recJSON(ex.after) === b) { listed++; seenExpected.add(track + ':' + it.sha); continue; }
    if (!args.writeExpected && !unexpected) {
      unexpected = { track, it, a, b, listedDifferently: !!ex };
      break;
    }
  }
  if (unexpected) break;
  console.log('  ' + track + ': ' + list.length + ' inputs (' + Object.keys(counts).map((k) => k + ' ' + counts[k]).join(', ') + '), '
    + diffs + ' differing records (' + listed + ' listed in tests/engine_diff_expected.json), ' + ((Date.now() - tt) / 1000).toFixed(1) + ' s');
}

if (unexpected) {
  const { track, it, a, b, listedDifferently } = unexpected;
  console.log('\nengine_diff: FAIL first ' + (listedDifferently ? 'difference that does not match its listing' : 'unlisted difference')
    + ' (' + track + ' ' + it.kind + ', input_sha ' + it.sha + ')');
  console.log('  qid    ' + it.qid + (it.opts ? '  opts ' + JSON.stringify(it.opts) : ''));
  console.log('  input  ' + JSON.stringify(it.code));
  console.log('  old    ' + a);
  console.log('  new    ' + b);
  process.exit(1);
}

if (args.writeExpected) {
  fs.writeFileSync(EXPECTED_FILE, found.length ? '[\n' + found.map((x) => '  ' + recJSON(x)).join(',\n') + '\n]\n' : '[]\n');
  console.log('engine_diff: wrote ' + found.length + ' differing records to tests/engine_diff_expected.json');
  const tracks = new Set(found.map((x) => x.track));
  const allNv = found.every((x) => /nvcuda/.test(x.before.input));
  console.log('  class: tracks ' + (Array.from(tracks).join(',') || '-') + '; every input holds `nvcuda`: ' + allNv
    + '; all inside EXPECTED_CLASS: ' + found.every(EXPECTED_CLASS.ok));
}

fs.mkdirSync(args.out, { recursive: true });
const sortLines = (xs) => xs.slice().sort();
const oldText = sortLines(oldLines).join('\n') + '\n', newText = sortLines(newLines).join('\n') + '\n';
fs.writeFileSync(path.join(args.out, 'old.jsonl'), oldText);
fs.writeFileSync(path.join(args.out, 'new.jsonl'), newText);
console.log('  records: ' + oldLines.length + ' per side; sha256 old ' + sha256(oldText) + '  new ' + sha256(newText));
console.log('  written to ' + path.join(args.out, 'old.jsonl') + ' / new.jsonl; ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');

const missing = expected.filter((x) => TRACKS.includes(x.track) && !seenExpected.has(x.track + ':' + x.input_sha));
if (!args.writeExpected && missing.length) {
  for (const x of missing) console.log('  FAIL listed record no longer differs as listed: ' + x.track + ' ' + x.input_sha + ' ' + show(x.before && x.before.input));
  console.log('\nengine_diff: FAIL ' + missing.length + ' listed record(s) in tests/engine_diff_expected.json did not differ as listed');
  process.exit(1);
}

const renameOk = renameIsomorphism(NEW);
if (!renameOk) { console.log('\nengine_diff: FAIL rename-isomorphism'); process.exit(1); }
const notRun = ALL_TRACKS.filter((t) => !TRACKS.includes(t));
const unchecked = expected.filter((x) => notRun.includes(x.track)).length;
console.log('\nengine_diff: OK (' + found.length + ' differing records, all listed; ' + expected.length + ' listed)'
  + (notRun.length ? ' PARTIAL: track ' + notRun.join(',') + ' not run, ' + unchecked + ' of its listings unchecked' : ''));
