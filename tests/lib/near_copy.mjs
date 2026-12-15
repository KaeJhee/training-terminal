/**
 * HIP-SPEC 7.4: the near-copy check (H6). Pure functions; pattern_qa runs
 * them for --track hip (tests/pattern_qa.mjs nearCopyCheck).
 *
 * Each HIP structure and alternate is mapped to CUDA spelling four ways
 * (cudaSpellings), then:
 *   1. engine     every spelling graded by CudaEngine against every CUDA
 *                 question: 0 accepts;
 *   2. snippet    masked bigram Dice between each spelling and every CUDA
 *                 structure and alternate: plain <= 0.85, any mapping <= 0.90;
 *   3. statement  each HIP statement of 6+ tokens (as mapped) against each
 *                 statement of every CUDA structure and alternate: <= 0.90;
 *   4. margin     every item sits 0.05 under each bar, so the hard limits are
 *                 plain 0.80, any mapping 0.85, statement 0.85.
 *
 * Masking (the spec names what is kept: "called names, keywords, types and
 * built-ins"): an identifier is kept when it is a C++ keyword, a type name
 * (CudaEngine's scalar / known / handle types, a name ending in `_t`), a
 * built-in (threadIdx / blockIdx / blockDim / gridDim / warpSize, anything
 * starting `__`, an API spelling starting `cuda`, `CUDA_` or `hip`, `std`), a
 * member after `.` / `->`, or a called name (followed by `(` or `<<<`, or a
 * template id followed by `(` / `<<<`); every other identifier (a variable)
 * becomes `ID`. Numbers, strings and punctuators are kept as written.
 * Calibrated against HIP-SPEC 5.2 (design-time values); see
 * docs/HIP-SPEC.md 7.4.
 */

export const BARS = { plain: 0.85, any: 0.90, statement: 0.90 };
export const MARGIN = 0.05;
export const STATEMENT_MIN_TOKENS = 6;
export const MAPPINGS = ['plain', 'warp32', 'check', 'lane32'];

const KEYWORDS = new Set(('alignas alignof asm auto bool break case catch char char8_t char16_t char32_t class const constexpr '
  + 'const_cast continue decltype default delete do double dynamic_cast else enum explicit export extern false float for friend '
  + 'goto if inline int long mutable namespace new noexcept nullptr operator private protected public register reinterpret_cast '
  + 'return short signed sizeof static static_assert static_cast struct switch template this thread_local throw true try typedef '
  + 'typeid typename union unsigned using virtual void volatile wchar_t while').split(' '));
const BUILTINS = new Set(['threadIdx', 'blockIdx', 'blockDim', 'gridDim', 'warpSize', 'std']);

/** HIP names whose CUDA spelling is not the `hip` -> `cuda` prefix swap
 *  (HIP-FACTS 3, HIP-SPEC 6.1): "the renamed APIs back to their CUDA names". */
export const HIP_TO_CUDA_RENAMED = [
  ['hipHostMallocMapped', 'cudaHostAllocMapped'], ['hipHostMallocPortable', 'cudaHostAllocPortable'],
  ['hipHostMallocDefault', 'cudaHostAllocDefault'], ['hipHostMalloc', 'cudaMallocHost'], ['hipHostFree', 'cudaFreeHost'],
  ['hipDeviceProp_t', 'cudaDeviceProp'], ['hipDeviceAttribute_t', 'cudaDeviceAttr'],
  ['hipDeviceAttributeMultiprocessorCount', 'cudaDevAttrMultiProcessorCount'],
  ['hipDeviceAttributeSharedMemPerBlockOptin', 'cudaDevAttrMaxSharedMemoryPerBlockOptin'],
  ['hipDeviceAttributeMemoryBusWidth', 'cudaDevAttrGlobalMemoryBusWidth'],
  ['hipErrorOutOfMemory', 'cudaErrorMemoryAllocation'], ['hipErrorInvalidHandle', 'cudaErrorInvalidResourceHandle'],
  ['hipFuncCache_t', 'cudaFuncCache'], ['hipLimit_t', 'cudaLimit'], ['hipPointerAttribute_t', 'cudaPointerAttributes'],
  ['hipUUID', 'cudaUUID_t'],
];

/** Index of the parenthesis that closes the one opening at src[open]. */
function closeParen(src, open) {
  let d = 0;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (c === '"' || c === "'") { const q = c; i++; while (i < src.length && src[i] !== q) { if (src[i] === '\\') i++; i++; } continue; }
    if (c === '(' || c === '[' || c === '{') d++;
    else if (c === ')' || c === ']' || c === '}') { d--; if (d === 0) return i; }
  }
  return -1;
}

/** Top-level comma split of an argument list (parentheses, brackets and
 *  braces nest; `<...>` does not, as in the macro's own expansion). */
function splitArgs(s) {
  const out = [];
  let d = 0, cur = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(' || c === '[' || c === '{') d++;
    else if (c === ')' || c === ']' || c === '}') d--;
    if (c === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += c;
  }
  if (cur.trim() || out.length) out.push(cur.trim());
  return out;
}

/** Replace every call `name(args)` with fn(argsText) (innermost last). */
function rewriteCalls(src, name, fn) {
  const re = new RegExp('\\b' + name + '\\s*\\(', 'g');
  let out = src, guard = 0;
  for (;;) {
    re.lastIndex = 0;
    const m = re.exec(out);
    if (!m || guard++ > 200) return out;
    const open = m.index + m[0].length - 1;
    const close = closeParen(out, open);
    if (close < 0) return out;
    const rep = fn(out.slice(open + 1, close));
    if (rep === null) return out;
    out = out.slice(0, m.index) + rep + out.slice(close + 1);
  }
}

function renameBack(src) {
  let s = src;
  for (const [h, c] of HIP_TO_CUDA_RENAMED) s = s.replace(new RegExp('\\b' + h + '\\b', 'g'), c);
  // hipDeviceAttributeX -> cudaDevAttrX (the renamed family).
  s = s.replace(/\bhipDeviceAttribute(?=[A-Z])/g, 'cudaDevAttr');
  return s;
}

function plain(src) {
  let s = rewriteCalls(src, 'HIP_CHECK', (a) => a);
  s = rewriteCalls(s, 'HIP_KERNEL_NAME', (a) => a);
  s = rewriteCalls(s, 'HIP_SYMBOL', (a) => a);
  s = rewriteCalls(s, 'hipLaunchKernelGGL', (a) => {
    const args = splitArgs(a);
    if (args.length < 5) return null;
    return args[0] + '<<<' + args.slice(1, 5).join(', ') + '>>>(' + args.slice(5).join(', ') + ')';
  });
  s = s.replace(/\b(__shfl(?:_up|_down|_xor)?)\s*\(/g, '$1_sync(0xffffffff, ');
  s = s.replace(/~\s*0ull\b/gi, '0xffffffff');
  s = renameBack(s);
  return s.replace(/\bhip(?=[A-Z_])/g, 'cuda');
}
function warp32(src) {
  return plain(src).replace(/\bwarpSize\s*\/\s*2\b/g, '16').replace(/\bwarpSize\s*-\s*1\b/g, '31').replace(/\bwarpSize\b/g, '32');
}
function check(src) {
  return src.replace(/\bHIP_CHECK\b/g, 'CUDA_CHECK').replace(/\bhip(?=[A-Z_])/g, 'cuda');
}
function lane32(src) {
  return warp32(src).replace(/\bunsigned\s+long\s+long\b/g, 'unsigned').replace(/\b__popcll\b/g, '__popc').replace(/\b__ffsll\b/g, '__ffs')
    .replace(/\b1ull\b/gi, '1u').replace(/\b__ballot\s*\(/g, '__ballot_sync(0xffffffff, ')
    .replace(/\bUINT64_MAX\b/g, '0xffffffff').replace(/\b0xffffffffffffffffull\b/gi, '0xffffffff');
}

/** The four CUDA spellings of one HIP snippet: { plain, warp32, check, lane32 }. */
export function cudaSpellings(src) {
  return { plain: plain(src), warp32: warp32(src), check: check(src), lane32: lane32(src) };
}

/** Masked token texts of src (lexed by E, CudaEngine), pp lines dropped. */
export function maskedTokens(E, src) {
  const lx = E.lex(src);
  if (!lx || lx.err || !Array.isArray(lx.toks)) return null;
  const toks = lx.toks.filter((t) => t.t !== 'pp');
  const types = new Set([...(E.SCALAR_TYPES || []), ...(E.KNOWN_TYPES || []), ...(E.HANDLE_TYPES || [])]);
  const out = [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.t !== 'id') { out.push(t.t === 'num' || t.t === 'str' || t.t === 'chr' ? String(t.raw != null ? t.raw : t.v) : String(t.v)); continue; }
    const v = t.v, prev = toks[i - 1], next = toks[i + 1];
    let keep = KEYWORDS.has(v) || types.has(v) || /_t$/.test(v) || BUILTINS.has(v) || /^__/.test(v) || /^(cuda|CUDA_|hip|HIP_)/.test(v);
    if (!keep && prev && prev.t === 'punct' && (prev.v === '.' || prev.v === '->' || prev.v === '::')) keep = true;
    if (!keep && next && next.t === 'punct' && (next.v === '(' || next.v === '<<<' || next.v === '::')) keep = true;
    if (!keep && next && next.t === 'punct' && next.v === '<') {
      // A template id: called when its closing `>` is followed by `(` / `<<<`.
      let d = 0, j = i + 1;
      for (; j < toks.length; j++) {
        const u = toks[j];
        if (u.t !== 'punct') continue;
        if (u.v === '<') d++;
        else if (u.v === '>') { d--; if (d === 0) break; }
        else if (u.v === '>>') { d -= 2; if (d <= 0) break; }
        else if (u.v === ';' || u.v === '{' || u.v === '}') { j = toks.length; break; }
      }
      const after = toks[j + 1];
      if (after && after.t === 'punct' && (after.v === '(' || after.v === '<<<')) keep = true;
    }
    out.push(keep ? v : 'ID');
  }
  return { texts: out, toks };
}

/** Masked bigram Dice similarity of two masked token lists (multisets). */
export function dice(a, b) {
  const bg = (xs) => { const m = new Map(); for (let i = 0; i + 1 < xs.length; i++) { const k = xs[i] + '\u0000' + xs[i + 1]; m.set(k, (m.get(k) || 0) + 1); } return m; };
  const A = bg(a), B = bg(b);
  let na = 0, nb = 0, both = 0;
  for (const v of A.values()) na += v;
  for (const v of B.values()) nb += v;
  if (!na || !nb) return 0;
  for (const [k, v] of A) if (B.has(k)) both += Math.min(v, B.get(k));
  return (2 * both) / (na + nb);
}

/** Top-level statements of a masked token list: split at `;` at depth 0 and
 *  after a top-level `{ ... }` block; a function definition (a `( ... )`
 *  head and a body, no `=`, not a control statement) contributes its body's
 *  top-level statements instead. Each statement is a list of masked texts. */
export function statements(texts) {
  const out = [];
  const CONTROL = new Set(['if', 'for', 'while', 'switch', 'do', 'else', 'try', 'catch']);
  const split = (xs) => {
    let cur = [], d = 0, brace = 0;
    const flush = () => { if (cur.length) out.push(cur); cur = []; };
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i];
      cur.push(x);
      if (x === '(' || x === '[') d++;
      else if (x === ')' || x === ']') d--;
      else if (x === '{') brace++;
      else if (x === '}') {
        brace--;
        if (brace === 0 && d === 0) {
          const next = xs[i + 1];
          if (next === ';' || next === 'else' || next === 'while' || next === 'catch' || next === ',') continue;
          const open = cur.indexOf('{');
          const head = cur.slice(0, open);
          const isFn = head.includes('(') && !head.includes('=') && !CONTROL.has(head[0]) && head[0] !== 'struct' && head[0] !== 'class'
            && head[head.length - 1] !== ']';
          if (isFn) { const body = cur.slice(open + 1, -1); cur = []; split(body); } else flush();
        }
      } else if (x === ';' && d === 0 && brace === 0) flush();
    }
    flush();
  };
  split(texts);
  return out;
}

/** Run checks 1-4 over hip items ({q}) against the CUDA bank ({q}).
 *  Returns { rows: per-question summary, failures: [msg], control: {ok, n} }. */
export function nearCopy({ CudaEngine, hipItems, cudaItems }) {
  const E = CudaEngine;
  const failures = [];
  const cudaSnips = [];
  for (const { q } of cudaItems) {
    const srcs = [q.assertion.structure].concat(q.assertion.structure_alts || []);
    srcs.forEach((src, k) => {
      const m = maskedTokens(E, src);
      if (!m) { failures.push(q.id + (k ? ' alternate ' + k : ' key') + ': the CUDA snippet does not lex'); return; }
      cudaSnips.push({ id: q.id, which: k ? 'alternate ' + k : 'key', texts: m.texts, stmts: statements(m.texts) });
    });
  }
  // Control: every CUDA key passes its own question (a 0 below is not a broken loader).
  let ctlOk = 0;
  for (const { q } of cudaItems) {
    let r; try { r = E.grade(q.assertion.structure, q); } catch (e) { r = { ok: false }; }
    if (r && r.ok) ctlOk++;
    else failures.push('control: ' + q.id + "'s own key does not pass it under CudaEngine");
  }
  const lim = { plain: BARS.plain - MARGIN, any: BARS.any - MARGIN, statement: BARS.statement - MARGIN };
  const r2 = (x) => Math.round(x * 100) / 100;
  const rows = [];
  for (const { q } of hipItems) {
    const srcs = [q.assertion.structure].concat(q.assertion.structure_alts || []);
    const best = { plain: { v: -1 }, any: { v: -1 }, statement: { v: -1 } };
    let accepts = 0;
    const seen = new Set();
    srcs.forEach((src, k) => {
      const which = k ? 'alternate ' + k : 'key';
      const sp = cudaSpellings(src);
      for (const mp of MAPPINGS) {
        const s = sp[mp];
        if (!seen.has(s)) {
          seen.add(s);
          for (const { q: cq } of cudaItems) {
            let r; try { r = E.grade(s, cq); } catch (e) { r = { ok: false }; }
            if (r && r.ok) { accepts++; failures.push(q.id + ' ' + which + ' (' + mp + '): CudaEngine accepts it for ' + cq.id + ': ' + JSON.stringify(s)); }
          }
        }
        const m = maskedTokens(E, s);
        if (!m) { failures.push(q.id + ' ' + which + ' (' + mp + '): the CUDA spelling does not lex: ' + JSON.stringify(s)); continue; }
        const hs = statements(m.texts).filter((st) => st.length >= STATEMENT_MIN_TOKENS);
        for (const c of cudaSnips) {
          const v = dice(m.texts, c.texts);
          if (mp === 'plain' && v > best.plain.v) best.plain = { v, id: c.id, mp, which, cw: c.which };
          if (v > best.any.v) best.any = { v, id: c.id, mp, which, cw: c.which };
          for (const st of hs) for (const ct of c.stmts) {
            const w = dice(st, ct);
            if (w > best.statement.v) best.statement = { v: w, id: c.id, mp, which, cw: c.which, st: st.join(' '), ct: ct.join(' ') };
          }
        }
      }
    });
    for (const [k, b] of Object.entries(best)) {
      if (b.v > lim[k] + 1e-9) {
        failures.push(q.id + ': ' + k + ' similarity ' + r2(b.v).toFixed(2) + ' against ' + b.id + ' (' + b.cw + ', ' + b.mp + ' mapping of the ' + b.which + ')'
          + ' is over ' + lim[k].toFixed(2) + ' (bar ' + BARS[k].toFixed(2) + ' less the 0.05 margin, HIP-SPEC 7.4)'
          + (b.st ? ': ' + JSON.stringify(b.st) + ' vs ' + JSON.stringify(b.ct) : ''));
      }
    }
    rows.push({ id: q.id, accepts, best });
  }
  return { rows, failures, control: { ok: ctlOk, n: cudaItems.length }, limits: lim };
}
