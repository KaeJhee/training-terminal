/**
 * `node tests/engine_diff.mjs --selftest` (A1 fix round). Needs no git
 * history; the CI test job runs it beside --rename-only. Four groups:
 *
 *   switches  each HIP-facing switch, flipped on a CudaEngine subclass,
 *             changes a fixed probe, and CudaEngine itself still grades the
 *             probe as before (so a gate made dead, or a probe that no longer
 *             reaches its site, fails): HAS_WMMA (C16, C14 in P1/P2 and
 *             _profileExpr, D11), VENDOR_NS (P1, P2 + _scanUsing, _canon,
 *             _classUsing, own cache), BOUND_MSG_HIDES_KEY, BOUND_FOLD_SIZEOF
 *             (+ _constBoundMore), SHFL_SYNC_RE (_byValueCall); and inputs
 *             that name no WMMA / vendor / array grade alike with HAS_WMMA
 *             false and VENDOR_NS null
 *   harness   EXPECTED_CLASS refuses reject -> accept; throws are recorded
 *             with their message; the whole preview object is recorded; the
 *             input floor; `--track ,` and `--write-expected` with a track
 *             subset exit 2 and leave tests/engine_diff_expected.json alone;
 *             the lower family sees an API_CALL_RE made case-insensitive
 *   lint      the literal lint is green on the template and red on each
 *             injected CUDA literal, WMMA-region misuse, comment trick and
 *             bad HipEngine block (tests/lib/literal_lint.mjs)
 *   ci        the engine-diff job runs unconditionally with fetch-depth: 0
 *             and a timeout; the test job runs --rename-only and --selftest
 *
 * Prints one line per failed check and a count per group; exit status is the
 * caller's.
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { spawnSync } from 'child_process';
import { REPO, loadPatternEngines } from './template_extract.mjs';
import { literalLint } from './literal_lint.mjs';

const show = (s) => JSON.stringify(String(s).length > 160 ? String(s).slice(0, 157) + '...' : String(s));

function makeChecker(group) {
  const st = { group, pass: 0, fail: 0 };
  st.check = (label, cond, info) => {
    if (cond) { st.pass++; return true; }
    st.fail++;
    console.log('  FAIL [' + group + '] ' + label + (info ? '\n       ' + info : ''));
    return false;
  };
  return st;
}

const probeQ = (id, ctx, structure) => ({ id, ctx, assertion: { type: 'pattern', required: [], forbidden: [], decl_types: {}, init: {}, counts: {}, free_names: [], structure, structure_alts: [] }, qa: { accept: [], reject: [] } });

/** The switch probes, on the given engines and cuda questions (exported so
 *  a mutated template can be run through them). Returns the checker. */
export function runSwitches(engines, cudaQs) {
  const { CudaEngine } = engines;
  const c = makeChecker('switches');
  const Q = new Map(cudaQs.map((q) => [q.id, q]));
  const need = (id) => { const q = Q.get(id); if (!q) throw new Error('selftest: cuda question ' + id + ' not in the bank'); return q; };
  const sub = (o) => { const S = class extends CudaEngine {}; Object.assign(S, o); return S; };
  const g = (E, code, q) => { const r = E.grade(code, q); return r.ok ? 'OK' : 'NO: ' + r.detail; };
  const pair = (label, S, code, q, pred) => {
    const a = g(CudaEngine, code, q), b = g(S, code, q);
    c.check(label, pred(a, b), 'input ' + show(code) + '\n       CudaEngine ' + show(a) + '\n       subclass   ' + show(b));
  };
  const noWmma = sub({ HAS_WMMA: false });
  pair('HAS_WMMA=false: C16 fill_fragment(c_frag, 0)', noWmma,
    'wmma::fragment<wmma::accumulator, 16, 16, 16, float> c_frag;\nwmma::fill_fragment(c_frag, 0);', need('cuda_mas_05'), (a, b) => a === 'OK' && b !== 'OK');
  pair('HAS_WMMA=false: C14 in P1 / P2 (using namespace nvcuda::wmma; bare fragment)', noWmma,
    'using namespace nvcuda::wmma;\nfragment<matrix_a, 16, 16, 16, half, row_major> a_frag;', need('cuda_mas_04'), (a, b) => a === 'OK' && b !== 'OK');
  pair('HAS_WMMA=false: D11 names nvcuda::wmma no more', noWmma,
    'fragment<wmma::matrix_a, 16, 16, 16, half, wmma::row_major> a_frag;', need('cuda_mas_04'), (a, b) => /nvcuda::wmma/.test(a) && b !== 'OK' && !/nvcuda::wmma/.test(b));
  pair('HAS_WMMA=false: C14 in _profileExpr (ADL mma_sync)', noWmma,
    'using namespace nvcuda::wmma;\nmma_sync(c_frag, a_frag, b_frag, c_frag);', need('cuda_mas_06'), (a, b) => a === 'OK' && b !== 'OK');
  pair('HAS_WMMA=false: C14 in P1 keeps `using namespace nvcuda::wmma;` before a non-WMMA key', noWmma,
    'using namespace nvcuda::wmma;\n' + need('cuda_int_01').assertion.structure, need('cuda_int_01'), (a, b) => a === 'OK' && b !== 'OK');
  pair('HAS_WMMA=false: C14 in _profileExpr alone (ADL mma_sync, no using line)', noWmma,
    'mma_sync(c_frag, a_frag, b_frag, c_frag);', need('cuda_mas_06'), (a, b) => a === 'OK' && b !== 'OK');
  {
    // P2's C14 has its own HAS_WMMA test: a subclass whose P1 sets wmmaFrom
    // still gets no WMMA qualification in P2 when HAS_WMMA is false.
    const Forced = class extends CudaEngine { static _pass_P1(ast, cx) { super._pass_P1(ast, cx); if (cx.on('C14')) cx.wmmaFrom = -1; } };
    const Off = class extends Forced {};
    Off.HAS_WMMA = false;
    const code = 'fragment<matrix_a, 16, 16, 16, half, row_major> a_frag;';
    const a = g(Forced, code, need('cuda_mas_04')), b = g(Off, code, need('cuda_mas_04'));
    c.check('HAS_WMMA=false: P2\'s C14 gate holds even when wmmaFrom is set', b !== 'OK' && a !== b,
      'input ' + show(code) + '\n       HAS_WMMA true  ' + show(a) + '\n       HAS_WMMA false ' + show(b));
  }

  const noNs = sub({ VENDOR_NS: null });
  const q1 = need('cuda_int_01');
  pair('VENDOR_NS=null: P1 keeps `using namespace nvcuda;`', noNs, 'using namespace nvcuda;\n' + q1.assertion.structure, q1, (a, b) => a === 'OK' && b !== 'OK');
  pair('VENDOR_NS=null: P2 + _scanUsing (nvcuda::wmma:: names under the prelude)', noNs,
    'nvcuda::wmma::fragment<nvcuda::wmma::matrix_a, 16, 16, 16, half, nvcuda::wmma::row_major> a_frag;', need('cuda_mas_04'), (a, b) => a === 'OK' && b !== 'OK');
  pair('VENDOR_NS=null: _canon (snippet `using namespace nvcuda;`)', noNs,
    'using namespace nvcuda;\nnvcuda::wmma::mma_sync(c_frag, a_frag, b_frag, c_frag);', need('cuda_mas_06'), (a, b) => a === 'OK' && b !== 'OK');
  const qc = probeQ('probe_cls', { kind: 'item' }, 'struct P { int x; };');
  pair('VENDOR_NS=null: _classUsing (class-scope using nvcuda::wmma)', noNs, 'struct P { using nvcuda::wmma; int x; };', qc, (a, b) => a !== b);
  CudaEngine.grade('using namespace nvcuda;\n' + q1.assertion.structure, q1);   // warm CudaEngine's own cache first
  const amdx = sub({ VENDOR_NS: 'amdx' });
  pair('VENDOR_NS=amdx: own regex cache (amdx dropped)', amdx, 'using namespace amdx;\n' + q1.assertion.structure, q1, (a, b) => a !== 'OK' && b === 'OK');
  pair('VENDOR_NS=amdx: nvcuda no longer dropped', amdx, 'using namespace nvcuda;\n' + q1.assertion.structure, q1, (a, b) => a === 'OK' && b !== 'OK');
  c.check('VENDOR_NS: CppEngine has none, CudaEngine has nvcuda', engines.CppEngine._vendorNsRe() === null && !!CudaEngine._vendorNsRe(),
    'CppEngine._vendorNsRe() ' + engines.CppEngine._vendorNsRe() + ', CudaEngine ' + CudaEngine._vendorNsRe());

  const hides = sub({ BOUND_MSG_HIDES_KEY: true });
  pair('BOUND_MSG_HIDES_KEY=true: a wrong numeric bound names the bound, not the key type', hides, '__shared__ float tile[128];', q1,
    (a, b) => /float\[256\]/.test(a) && b === 'NO: the array bound of `tile` is not the size the prompt asks for');
  pair('BOUND_MSG_HIDES_KEY=true: a named bound too', hides, '__shared__ float tile[N];', q1,
    (a, b) => a !== 'OK' && b === 'NO: the array bound of `tile` is not the size the prompt asks for');

  const calls = [];
  const Fold = class extends CudaEngine {
    static _constBoundMore(x) {
      calls.push(x.k + (x.op ? ':' + x.op : ''));
      if (x.k === 'bin' && x.op === '/') {
        const a = this._constBound(x.l), b = this._constBound(x.r);
        return a !== null && b !== null && b !== 0n && a % b === 0n ? a / b : null;
      }
      return null;
    }
  };
  Fold.BOUND_FOLD_SIZEOF = true;
  pair('BOUND_FOLD_SIZEOF=true: _constBoundMore folds `1024 / 4`', Fold, '__shared__ float tile[1024 / 4];', q1, (a, b) => a !== 'OK' && b === 'OK');
  calls.length = 0;
  const Off = class extends Fold {};
  Off.BOUND_FOLD_SIZEOF = false;
  Off.grade('__shared__ float tile[1024 / 4];', q1);
  c.check('BOUND_FOLD_SIZEOF=false: _constBoundMore is never asked', calls.length === 0, 'calls ' + JSON.stringify(calls));
  calls.length = 0;
  Fold.grade('__shared__ float tile[sizeof(float) * 64];', q1);
  c.check('BOUND_FOLD_SIZEOF=true: _constBoundMore sees sizeof', calls.some((k) => /sizeof/.test(k)), 'calls ' + JSON.stringify(calls));

  const qs = probeQ('probe_shfl', { kind: 'fn', sig: '__device__ void _q(float* out)' }, 'float v = out[0];\nout[1] = __shfl_sync(0xffffffff, v, 0);');
  pair('SHFL_SYNC_RE: _byValueCall (a learner const on a __shfl_sync argument)', sub({ SHFL_SYNC_RE: /^__never_sync$/ }),
    'const float v = out[0];\nout[1] = __shfl_sync(0xffffffff, v, 0);', qs, (a, b) => a === 'OK' && b !== 'OK');

  // Inputs that name no WMMA / vendor / array grade alike with both off.
  const both = sub({ HAS_WMMA: false, VENDOR_NS: null });
  const wm = /wmma|nvcuda|fragment|mma_sync|_matrix_sync|fill_|matrix_|row_major|col_major|accumulator|\[/;
  let n = 0, diff = 0, first = null;
  for (const q of cudaQs) {
    if (wm.test(JSON.stringify(q.ctx || {})) || wm.test(q.assertion.structure)) continue;
    const xs = [q.assertion.structure].concat(q.assertion.structure_alts || [], (q.qa && q.qa.accept) || [], ((q.qa && q.qa.reject) || []).map((r) => r.input));
    for (const s of xs) {
      if (wm.test(s)) continue;
      n++;
      const a = JSON.stringify(CudaEngine.grade(s, q)), b = JSON.stringify(both.grade(s, q));
      if (a !== b) { diff++; if (!first) first = q.id + ' ' + show(s) + ' ' + a + ' vs ' + b; }
    }
  }
  c.check('HAS_WMMA=false + VENDOR_NS=null leave ' + n + ' non-WMMA inputs alike', n > 250 && diff === 0, diff + ' differ; first ' + first);
  c.notes = [n + ' non-WMMA inputs alike with HAS_WMMA=false, VENDOR_NS=null'];
  return c;
}

/** Literal-lint regression cases: lines injected at a method anchor, WMMA
 *  regions, and HipEngine blocks spliced after the CUDA engine. */
export function lintCases() {
  const at = '    static _isCudaCall(x) {\n';
  const inj = (line) => (tpl) => { if (!tpl.includes(at)) throw new Error('anchor not found: ' + at.trim()); return tpl.replace(at, () => at + line + '\n'); };
  // The spliced block stands in for the template's HipEngine: once the real
  // one exists (lane A2) it is cut out first, or the lint would anchor on
  // the real block and H4 / H5 would read green.
  const hip = (block) => (tpl) => {
    const s = /^  class HipEngine extends CudaEngine \{$/m.exec(tpl);
    if (s) {
      const endM = '/* END_HIP_ENGINE */';
      const e = tpl.indexOf(endM, s.index);
      if (e < 0) throw new Error('/* END_HIP_ENGINE */ not found after class HipEngine');
      tpl = tpl.slice(0, s.index) + tpl.slice(e + endM.length);
    }
    if (/^[ \t]*class HipEngine\b/m.test(tpl)) throw new Error('a class HipEngine line is left after the cut');
    const m = '  /* END_CUDA_ENGINE */';
    const k = tpl.indexOf(m);
    if (k < 0) throw new Error('/* END_CUDA_ENGINE */ not found');
    return tpl.slice(0, k + m.length) + '\n' + block + tpl.slice(k + m.length);
  };
  const red = [
    ['M1 ALLOC_WHAT map inline', inj("      const what = { cudaMalloc: 'device memory' }[x];")],
    ['M2 detector 18 H2D inline', inj("      if (x === 'cudaMemcpyHostToDevice') return null;")],
    ['M3 copy calls inline', inj("      if (x === 'cudaMemcpy' || x === 'cudaMemcpyAsync') return null;")],
    ['M4 C7 cudaError_t inline', inj("      if (x !== 'cudaError_t') return null;")],
    ['M5 NOT_STD_RE inline', inj('      if (/^(cuda[A-Z]\\w*|nvcuda|wmma)$/.test(x)) return null;')],
    ['M6/M7/M8 API_CALL_RE inline', inj('      if (/^cuda[A-Z]\\w*$/.test(x)) return null;')],
    ['B1 /^cuda\\w+$/', inj('      if (/^cuda\\w+$/.test(x)) return null;')],
    ['B2 startsWith(\'cuda\')', inj("      if (String(x).startsWith('cuda')) return null;")],
    ['B3 \'cuda\' + \'MemcpyHostToDevice\'', inj("      if (x === 'cuda' + 'MemcpyHostToDevice') return null;")],
    ['B4 template literal', inj("      if (x === `cuda${'MemcpyHostToDevice'}`) return null;")],
    ['B5 CUDA literal in a WMMA region without HAS_WMMA', inj("      /* WMMA */ if (x === 'cudaMemcpyHostToDevice') return null; /* END_WMMA */")],
    ['B5b CUDA literal in a HAS_WMMA-gated WMMA region', inj("      /* WMMA */ if (this.HAS_WMMA && x === 'cudaMemcpyHostToDevice') return null; /* END_WMMA */")],
    ['B6 WMMA region without HAS_WMMA', inj("      /* WMMA */ if (x === 'wmma') return null; /* END_WMMA */")],
    ['B7 \'CUDA_CHECK\'', inj("      if (x === 'CUDA_CHECK') return null;")],
    ['B7b \'checkCudaErrors\'', inj("      if (x === 'checkCudaErrors') return null;")],
    ['B8 \'cudaStream_t\'', inj("      if (x === 'cudaStream_t') return null;")],
    ['B9 "wmma" in double quotes', inj('      if (x === "wmma") return null;')],
    ['T1 regex holding // after ) (read as division)', inj("      if (x) /\\/\\//.test(x) && x === 'cudaFree';")],
    ['T2 regex holding /* after ]', inj("      const q = [x][0] /\\/*/ .source + 'cudaFree';")],
    ['T3 template literal with ${}', inj('      const t = `${x}cudaFree`;')],
    ['T4 block comment inside a string', inj("      const c = \"/* \" + 'cudaFree' + \" */\";")],
    ['H1 HipEngine regex static', hip("  class HipEngine extends CudaEngine {\n    static m(t) { return this.CUDA_NAME_RE.test(t); }\n  }\n  HipEngine.CUDA_NAME_RE = /^cuda[A-Z]\\w*$/;\n  /* END_HIP_ENGINE */")],
    ['H2 HipEngine upper-case literals', hip("  class HipEngine extends CudaEngine {\n    static m(n) { return n === 'CUDA_CHECK' || n === 'checkCudaErrors'; }\n  }\n  /* END_HIP_ENGINE */")],
    ['H3 HipEngine bracket inside an H-D1 table string', hip("  class HipEngine extends CudaEngine {\n    static m() { return 1; }\n  }\n  HipEngine.HIP_RENAMED = new Set(['cudaDevAttr(']); HipEngine.LEAK = 'cudaFree';\n  HipEngine.OTHER = 'cudaMemset';\n  /* END_HIP_ENGINE */")],
    ['H4 HipEngine without `extends CudaEngine`', hip("  class HipEngine {\n    static m() { return 'cudaFree'; }\n  }\n  /* END_HIP_ENGINE */")],
    ['H5 HipEngine without END_HIP_ENGINE', hip("  class HipEngine extends CudaEngine {\n    static m() { return 1; }\n  }\n")],
  ];
  const green = [
    ['G-a a static read', inj('      if (this.API_CALL_RE.test(x)) return null;')],
    ['G-b a comment naming cudaFree', inj("      // cudaFree / 'cudaMemcpy' / CUDA_CHECK are read from statics")],
    ['G-c prose CUDA in a message', inj("      if (!x) return 'a CUDA kernel is launched with <<<...>>>';")],
    ['G-d a HAS_WMMA-gated WMMA region with WMMA names only', inj("      /* WMMA */ if (this.HAS_WMMA && /^(nvcuda::)?wmma::fill_fragment$/.test(x)) return null; /* END_WMMA */")],
    ['G-e a HipEngine with H-D1 tables, .cuda reads and prose', hip("  class HipEngine extends CudaEngine {\n    static m(t, info) { if (super.API_CALL_RE.test(t)) return '`' + t + '` is a CUDA name'; return info.cuda; }\n  }\n  HipEngine.HIP_PREFIX_SWAPS = { cudaFree: 'hipFree', cudaMemcpy: 'hipMemcpy' };\n  HipEngine.HIP_DEPRECATED_SWAPS = { cudaMallocHost: 'hipMallocHost' };\n  HipEngine.HIP_RENAMED = new Set(['cudaDeviceProp(']);\n  HipEngine.CUDA_ALLOC = new Set(['hipMalloc']);\n  HipEngine.VENDOR_NS = null;\n  /* END_HIP_ENGINE */")],
  ];
  return { red, green };
}

export async function runSelftest(ctx) {
  const { NEW, newTpl, questionsOf, EXPECTED_CLASS, INPUT_FLOOR, floorProblem, record, recJSON, lowerInputs, renameIsomorphism } = ctx;
  const t0 = Date.now();
  const groups = [];
  const cudaQs = questionsOf(newTpl, 'cuda');

  // ---- switches
  groups.push(runSwitches(NEW, cudaQs));

  // ---- harness
  const h = makeChecker('harness');
  const recOf = (ok, input) => ({ qid: 'x', input, opts: null, grade: ok ? { ok: true } : { ok: false, detail: 'd' } });
  h.check('EXPECTED_CLASS: cpp nvcuda accept -> reject is listable', EXPECTED_CLASS.ok({ track: 'cpp', before: recOf(true, 'using namespace nvcuda;'), after: recOf(false, 'using namespace nvcuda;') }));
  h.check('EXPECTED_CLASS: cpp nvcuda reject -> reject is listable', EXPECTED_CLASS.ok({ track: 'cpp', before: recOf(false, 'nvcuda::x'), after: recOf(false, 'nvcuda::x') }));
  h.check('EXPECTED_CLASS: reject -> accept is never listable', !EXPECTED_CLASS.ok({ track: 'cpp', before: recOf(false, 'using namespace nvcuda;'), after: recOf(true, 'using namespace nvcuda;') }));
  h.check('EXPECTED_CLASS: a cuda record is not listable', !EXPECTED_CLASS.ok({ track: 'cuda', before: recOf(true, 'nvcuda'), after: recOf(false, 'nvcuda') }));
  h.check('EXPECTED_CLASS: a cpp record without nvcuda is not listable', !EXPECTED_CLASS.ok({ track: 'cpp', before: recOf(true, 'int x;'), after: recOf(false, 'int x;') }));
  class Thrower {
    static grade() { throw new RangeError('deep A'); }
    static canonicalForm() { throw new TypeError('bad B'); }
    static canonicalSource() { return 'src'; }
    async preview() { return { stdout: 'out', probe: null }; }
  }
  const r = await record(Thrower, {}, { qid: 'x', code: 'c', opts: null });
  h.check('record: a throw keeps its name and message', recJSON(r.grade) === '{"throw":"RangeError: deep A"}' && recJSON(r.form) === '{"throw":"TypeError: bad B"}', recJSON(r));
  h.check('record: the whole preview object is recorded', recJSON(r.preview) === '{"stdout":"out","probe":null}', recJSON(r.preview));
  h.check('input floor: ' + (INPUT_FLOOR - 1) + ' inputs fail, ' + INPUT_FLOOR + ' pass', !!floorProblem('cpp', INPUT_FLOOR - 1) && floorProblem('cpp', INPUT_FLOOR) === null && !!floorProblem('cpp', 0));
  const EXP = path.join(REPO, 'tests', 'engine_diff_expected.json');
  const sha = () => crypto.createHash('sha256').update(fs.readFileSync(EXP)).digest('hex');
  const before = sha();
  const script = path.join(REPO, 'tests', 'engine_diff.mjs');
  // A base that does not exist: should a guard break, the run dies at
  // `git show` (exit 1) before it could grade or write anything.
  const nb = ['--base', 'no-such-rev-engine-diff-selftest'];
  for (const argv of [['--track', ','].concat(nb), ['--track', ' '].concat(nb), ['--track', 'cuda', '--write-expected'].concat(nb),
    ['--write-expected', '--track', 'cpp'].concat(nb), ['--rename-only', '--selftest']]) {
    const p = spawnSync(process.execPath, [script].concat(argv), { cwd: REPO, encoding: 'utf8', timeout: 60000 });
    h.check('`engine_diff.mjs ' + argv.join(' ') + '` exits 2', p.status === 2, 'status ' + p.status + ' ' + show((p.stderr || '') + (p.stdout || '')));
  }
  h.check('the refused runs leave tests/engine_diff_expected.json alone', sha() === before);
  // The lower family reaches the case of API_CALL_RE (V1-m1).
  const site = 'CudaEngine.API_CALL_RE = /^cuda[A-Z]\\w*$/;';
  if (h.check('API_CALL_RE assignment found once', newTpl.split(site).length === 2, site)) {
    const MUT = loadPatternEngines(newTpl.replace(site, () => site.replace('$/;', '$/i;'))).CudaEngine;
    const byId = new Map(cudaQs.map((q) => [q.id, q]));
    const low = lowerInputs(cudaQs);
    let d = 0;
    for (const [qid, code] of low) if (JSON.stringify(NEW.CudaEngine.grade(code, byId.get(qid))) !== JSON.stringify(MUT.grade(code, byId.get(qid)))) d++;
    h.check('lower family: API_CALL_RE made /i changes ' + d + ' of ' + low.length + ' lower inputs', d > 0 && low.length > 100);
    h.notes = ['API_CALL_RE /i moves ' + d + ' of ' + low.length + ' cuda lower inputs'];
  }
  // The rename-isomorphism is red on a literal put back inline.
  {
    const s7 = 'if (ty !== E.API_ERROR_TYPE && ty !== \'auto\') return st;';
    if (h.check('C7 API_ERROR_TYPE site found once', newTpl.split(s7).length === 2, s7)) {
      const M = loadPatternEngines(newTpl.replace(s7, () => s7.replace('E.API_ERROR_TYPE', "'cudaError_t'")));
      const log = console.log;
      let ok;
      console.log = () => {};
      try { ok = renameIsomorphism(M); } finally { console.log = log; }
      h.check('rename-isomorphism is red on an inline \'cudaError_t\' (C7)', ok === false);
    }
  }
  groups.push(h);

  // ---- lint
  const l = makeChecker('lint');
  const base = literalLint(newTpl);
  l.check('literal lint green on the template', base.length === 0, base.slice(0, 3).join(' | '));
  const { red, green } = lintCases();
  for (const [name, f] of red) {
    let p;
    try { p = literalLint(f(newTpl)); } catch (e) { l.check(name + ': mutation applies', false, e.message); continue; }
    l.check(name + ' is red', p.length > 0);
  }
  for (const [name, f] of green) {
    let p;
    try { p = literalLint(f(newTpl)); } catch (e) { l.check(name + ': mutation applies', false, e.message); continue; }
    l.check(name + ' stays green', p.length === 0, p.slice(0, 2).join(' | '));
  }
  groups.push(l);

  // ---- ci
  const c = makeChecker('ci');
  const yml = fs.readFileSync(path.join(REPO, '.github', 'workflows', 'ci.yml'), 'utf8').replace(/\r\n?/g, '\n');
  const job = (name) => { const m = new RegExp('^  ' + name + ':\\n([\\s\\S]*?)(?=^  [A-Za-z][\\w-]*:\\n|(?![\\s\\S]))', 'm').exec(yml); return m ? m[1] : null; };
  const ed = job('engine-diff'), test = job('test');
  if (c.check('ci.yml has an engine-diff job', !!ed)) {
    c.check('engine-diff: fetch-depth: 0', /fetch-depth: 0/.test(ed));
    c.check('engine-diff: timeout-minutes', /^    timeout-minutes: \d+$/m.test(ed));
    c.check('engine-diff: runs the differential with a full-sha base', /node tests\/engine_diff\.mjs --base [0-9a-f]{40}\b/.test(ed));
    c.check('engine-diff: no step is skipped by a changed-files gate', !/^\s+if:/m.test(ed) && !/grep -q/.test(ed), 'the job must run on every push and pull request');
  }
  if (c.check('ci.yml has a test job', !!test)) {
    c.check('test job: engine_diff --rename-only', /node tests\/engine_diff\.mjs --rename-only/.test(test));
    c.check('test job: engine_diff --selftest', /node tests\/engine_diff\.mjs --selftest/.test(test));
  }
  groups.push(c);

  console.log('engine_diff --selftest: ' + groups.map((x) => x.group + ' ' + x.pass + '/' + (x.pass + x.fail)).join(', ') + ', ' + (Date.now() - t0) + ' ms'
    + ' (' + [].concat(...groups.map((x) => x.notes || [])).join('; ') + ')');
  return groups.every((x) => x.fail === 0);
}
