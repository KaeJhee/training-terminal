/**
 * Literal lint of the dialect engines (HIP spec 2.1 item 4), shared by
 * tests/pattern_qa.mjs (data lint) and tests/engine_diff.mjs --selftest
 * (its regression cases).
 *
 *   scanJs(src)        { code, literals, ambiguous }: code is src with JS
 *                      comments removed (strings, template literals and regex
 *                      literals kept); literals lists every string, template
 *                      and regex literal {kind, text}; ambiguous lists the
 *                      comment starts a misread regex could have produced
 *   literalLint(tpl)   [problem strings]; [] when green
 *
 * CudaEngine (between `  class CudaEngine extends CppEngine {` and
 * `  CudaEngine.LANG =`), with comments and `/* WMMA *\/ ... /* END_WMMA *\/`
 * regions stripped:
 *   - code must not match the spec's pattern (plus `cuda[A-Z]` as written in
 *     a regex source, and `"wmma"` / `wmma` in backquotes);
 *   - no string, template or regex literal may hold a CUDA-shaped word
 *     (cudaWord): `cuda...` / `CUDA_...` / `...Cuda...` in any case, so
 *     `'cuda' + 'Memcpy'`, `startsWith('cuda')`, `/^cuda\w+$/` and
 *     `'CUDA_CHECK'` are caught (the prose word `CUDA` and `nvcuda` are not
 *     CUDA-shaped);
 *   - each WMMA region must test `HAS_WMMA`, and may name only `nvcuda`,
 *     `wmma` and `fill_fragment`: no CUDA-shaped word in its code or literals.
 * HipEngine (the `  class HipEngine` block through `/* END_HIP_ENGINE *\/`),
 * comments stripped, the H-D1 table assignments (HIP_PREFIX_SWAPS,
 * HIP_DEPRECATED_SWAPS, HIP_RENAMED) dropped and `.cuda` field reads masked:
 *   - code must not match `/\bcuda/` (spec), and no literal may hold a
 *     CUDA-shaped word (`'CUDA_CHECK'`, `'checkCudaErrors'`);
 *   - a `class HipEngine` line the lint cannot anchor is itself a problem,
 *     so a block that template_extract loads is never skipped.
 * In both blocks a comment that starts right after `\` or `[` is a problem:
 * only a regex literal misread as division produces one, and it would hide
 * the rest of the line (or block) from the lint.
 */

/** A word of a literal that names a CUDA API spelling (any case), but not
 *  the prose word `CUDA` and not `nvcuda` (a vendor namespace, allowed in
 *  WMMA regions and by the spec's HipEngine pattern). */
export function cudaWord(w) {
  if (w === 'CUDA') return false;
  return /^cuda/i.test(w) || /_cuda/i.test(w) || /[A-Za-z0-9]C[Uu][Dd][Aa]/.test(w);
}
const wordsOf = (s) => String(s).match(/[A-Za-z_][A-Za-z0-9_]*/g) || [];
const cudaWordsOf = (s) => Array.from(new Set(wordsOf(s).filter(cudaWord)));

export function scanJs(src) {
  let code = '';
  const literals = [], ambiguous = [];
  let i = 0;
  let prev = '';   // last significant character outside comments
  const n = src.length;
  const commentAt = (k) => {
    const before = k > 0 ? src[k - 1] : '';
    if (before === '\\' || before === '[') {
      const ls = src.lastIndexOf('\n', k) + 1, le = src.indexOf('\n', k);
      ambiguous.push(src.slice(ls, le < 0 ? n : le).trim());
    }
  };
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { commentAt(i); while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { commentAt(i); const e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; code += ' '; continue; }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      while (j < n && src[j] !== c) j += src[j] === '\\' ? 2 : 1;
      literals.push({ kind: c === '`' ? 'template' : 'string', text: src.slice(i + 1, j) });
      code += src.slice(i, j + 1); i = j + 1; prev = c; continue;
    }
    if (c === '/' && (prev === '' || /[(,=:[!&|?{};+\-*%<>~^]/.test(prev) || /\breturn\s*$/.test(code.slice(-16)))) {
      let j = i + 1, cls = false;
      while (j < n && (cls || src[j] !== '/') && src[j] !== '\n') {
        if (src[j] === '\\') j++;
        else if (src[j] === '[') cls = true;
        else if (src[j] === ']') cls = false;
        j++;
      }
      literals.push({ kind: 'regex', text: src.slice(i + 1, j) });
      j++;
      while (j < n && /[a-z]/.test(src[j])) j++;
      code += src.slice(i, j); i = j; prev = '/'; continue;
    }
    code += c;
    if (!/\s/.test(c)) prev = c;
    i++;
  }
  return { code, literals, ambiguous };
}

/** Back-compat name: source with JS comments removed. */
export function stripJsComments(src) { return scanJs(src).code; }

const show = (s) => String(s).trim().slice(0, 120);

/** Drop `HipEngine.<TABLE> = ...;` for the H-D1 tables (to the `;` at
 *  bracket depth 0, quotes skipped so a bracket inside a string does not
 *  count). */
function dropTables(hb) {
  const re = /\bHipEngine\.(HIP_PREFIX_SWAPS|HIP_DEPRECATED_SWAPS|HIP_RENAMED)\s*=/g;
  let out = '', last = 0, m;
  while ((m = re.exec(hb))) {
    if (m.index < last) continue;
    out += hb.slice(last, m.index) + ' ';
    let j = m.index + m[0].length, depth = 0;
    while (j < hb.length && !(depth === 0 && hb[j] === ';')) {
      const ch = hb[j];
      if (ch === '"' || ch === "'" || ch === '`') {
        let k = j + 1;
        while (k < hb.length && hb[k] !== ch) k += hb[k] === '\\' ? 2 : 1;
        j = k + 1; continue;
      }
      if ('([{'.includes(ch)) depth++;
      else if (')]}'.includes(ch)) depth--;
      j++;
    }
    last = j + 1;
    re.lastIndex = last;
  }
  return out + hb.slice(last);
}

export function literalLint(tpl) {
  const problems = [];
  const cuStart = tpl.indexOf('\n  class CudaEngine extends CppEngine {\n');
  const cuEnd = cuStart < 0 ? -1 : tpl.indexOf('\n  CudaEngine.LANG =', cuStart);
  if (cuStart < 0 || cuEnd < 0) return ['CudaEngine block not found (`  class CudaEngine extends CppEngine {` .. `  CudaEngine.LANG =`)'];
  let body = tpl.slice(cuStart, cuEnd);
  const opens = (body.match(/\/\* WMMA \*\//g) || []).length, closes = (body.match(/\/\* END_WMMA \*\//g) || []).length;
  if (opens !== closes || /\/\* WMMA \*\/(?:(?!\/\* END_WMMA \*\/)[\s\S])*\/\* WMMA \*\//.test(body)) {
    problems.push('CudaEngine: unbalanced or nested /* WMMA */ ... /* END_WMMA */ markers (' + opens + ' open, ' + closes + ' close)');
  }
  // WMMA regions: gated by HAS_WMMA, and only the WMMA names inside.
  const regions = body.match(/\/\* WMMA \*\/[\s\S]*?\/\* END_WMMA \*\//g) || [];
  regions.forEach((r, k) => {
    const s = scanJs(r.slice('/* WMMA */'.length, -'/* END_WMMA */'.length));
    const head = show(s.code.split('\n').find((ln) => ln.trim()) || '');
    if (!/\bHAS_WMMA\b/.test(s.code)) problems.push('CudaEngine WMMA region ' + (k + 1) + ' does not test HAS_WMMA: ' + head);
    const bad = new Set((s.code.match(/\bcuda[A-Z]\w*|cudaError_t|cudaMemcpy\w*|\bCUDA_[A-Z]\w*|[a-z]Cuda[A-Z]\w*/g) || []));
    for (const l of s.literals) for (const w of cudaWordsOf(l.text)) bad.add(w);
    if (bad.size) problems.push('CudaEngine WMMA region ' + (k + 1) + ' holds ' + Array.from(bad).map((x) => '`' + x + '`').join(', ') + ' (only nvcuda / wmma / fill_fragment may sit there): ' + head);
    for (const a of s.ambiguous) problems.push('CudaEngine WMMA region ' + (k + 1) + ': a comment starts right after `\\` or `[` (a regex misread as division?): ' + show(a));
  });
  body = body.replace(/\/\* WMMA \*\/[\s\S]*?\/\* END_WMMA \*\//g, ' ');
  const { code, literals, ambiguous } = scanJs(body);
  // The spec's pattern, plus `cuda[A-Z]` (a regex source such as
  // /^cuda[A-Z]\w*$/, which `\bcuda[A-Z]` does not see), "wmma" / `wmma`,
  // (literals are checked word by word below).
  const bad = /\bcuda[A-Z]\w*|cudaError_t|cudaMemcpy\w*|nvcuda|'wmma'|"wmma"|`wmma`|fill_fragment|cuda\[A-Z\]/g;
  code.split('\n').forEach((ln) => {
    const m = ln.match(bad);
    if (m) problems.push('CudaEngine method body holds ' + Array.from(new Set(m)).map((x) => '`' + x + '`').join(', ') + ': ' + show(ln));
  });
  for (const l of literals) {
    const w = cudaWordsOf(l.text);
    if (w.length) problems.push('CudaEngine method body has a ' + l.kind + ' literal naming ' + w.map((x) => '`' + x + '`').join(', ') + ' (read a static): ' + show(l.text));
  }
  for (const a of ambiguous) problems.push('CudaEngine: a comment starts right after `\\` or `[` (a regex misread as division?): ' + show(a));

  const anyHip = /^[ \t]*class HipEngine\b/m.exec(tpl);
  const hipRe = /^  class HipEngine extends CudaEngine \{$/m;
  const hm = hipRe.exec(tpl);
  if (anyHip && !hm) {
    problems.push('HipEngine: `' + show(tpl.slice(anyHip.index, tpl.indexOf('\n', anyHip.index))) + '` is not `  class HipEngine extends CudaEngine {`, so the lint cannot anchor it');
  } else if (hm) {
    const hiEnd = tpl.indexOf('/* END_HIP_ENGINE */', hm.index);
    if (hiEnd < 0) problems.push('HipEngine block has no /* END_HIP_ENGINE */');
    else {
      const s0 = scanJs(tpl.slice(hm.index, hiEnd));
      for (const a of s0.ambiguous) problems.push('HipEngine: a comment starts right after `\\` or `[` (a regex misread as division?): ' + show(a));
      // The H-D1 tables name CUDA spellings on purpose: drop each assignment.
      const out = dropTables(s0.code).replace(/\.cuda\b/g, '.FIELD');
      out.split('\n').forEach((ln) => {
        if (/\bcuda/.test(ln)) problems.push('HipEngine holds a `cuda` name outside HIP_PREFIX_SWAPS / HIP_DEPRECATED_SWAPS / HIP_RENAMED and `.cuda` field reads: ' + show(ln));
      });
      for (const l of scanJs(out).literals) {
        const w = cudaWordsOf(l.text);
        if (w.length) problems.push('HipEngine has a ' + l.kind + ' literal naming ' + w.map((x) => '`' + x + '`').join(', ') + ' outside the H-D1 tables: ' + show(l.text));
      }
    }
  }
  return problems;
}
