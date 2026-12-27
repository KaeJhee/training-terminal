/**
 * LEARNING.md L-42: a question of the test-out exam is new to a learner who has seen the
 * tier, its pages and hints, the book's checkpoints and the other questions of the pool.
 * New numbers alone do not make it new. Pure functions; guided_qa runs them on every track
 * and answer_leak on the checkpoints of the book. Language words and strings are read with
 * GuidedEngine's own tokeniser, passed in as `G`.
 *
 *   prompt    the same words, numbers aside. A short standard question ("What does the
 *             screen show?") may come again when the item has code of its own
 *   line      a code line of 3 or more tokens (`door_count = 2`), numbers aside
 *   options   the same set of answers, in any order; numbers aside when there are words
 *   shown     a code line of the item stands in a page, a hint or another text
 *   near      the question and its code, with names and numbers masked, are the same for
 *             more than BARS.statement (0.90) of their bigrams, from 14 tokens up. Two
 *             questions of one kind (pick an answer, or type it) also with the texts in
 *             quotes masked: other words on the screen do not make another question
 *
 * Between two tracks (`examTwins`): the names, values and texts of the code or of the options
 *   are the same for TWIN or more of them. A question of another track with other keywords
 *   around it is no new question.
 */
import { BARS, dice } from './near_copy.mjs';

export const LINE_MIN_TOKENS = 3;
export const NEAR_MIN_TOKENS = 14;
export const STOCK_MAX_WORDS = 8;
export const TWIN = 0.7;

/** Words that are kept when names are masked: they say what the code does. */
const KEEP = new Set(('int double float bool char auto const void long string return if else for while std cout cin endl include main true false '
  + 'print println input def in range str len and or not None True False let var function console log mut fn i32 f64 u32 usize struct impl '
  + 'select from where order by asc desc count distinct limit as sum avg join on group insert update delete '
  + '__global__ __device__ __host__ kernel threadIdx blockIdx blockDim gridDim x y z cudaMalloc cudaMemcpy cudaFree hipMalloc hipMemcpy hipFree').split(' '));

const num = (s) => s.replace(/\d+(?:\.\d+)?/g, '#');
const plain = (s) => num(String(s).toLowerCase()).replace(/[`"'.,:;!?()]/g, ' ').replace(/\s+/g, ' ').trim();
const flat = (s) => num(String(s)).replace(/\s+/g, ' ').trim();
const combine = (lists) => lists.reduce((acc, xs) => acc.flatMap((a) => xs.map((x) => a.concat([x]))), [[]]);
const fillIn = (code, fill) => code.replace(/\[\[([1-3])\]\]/g, (_, n) => fill[n - 1]);

/** Code of an item as a learner may see or type it: one list of lines for each way to fill it in. */
export function codesOf(it) {
  const code = it.code || [], q = it.q || {}, a = q.assertion || {}, fills = it.sets || combine((it.blanks || []).map((b) => b.accept));
  const out = code.length ? fills.map((f) => code.map((l) => fillIn(l, f))) : [];
  if (it.fix) out.push(code.map((l, k) => (k + 1 === it.answer ? it.fix : l)));
  if (it.steps) out.push(it.steps.map((s) => s.line));
  [a.structure, ...(a.structure_alts || []), q.fallback_expected, q.expected_query].filter(Boolean).forEach((s) => out.push(s.split('\n')));
  return out;
}
/** Everything an item says beside its code: hints, coach texts, answers with their reasons. */
export function textsOf(it) {
  const out = [];
  const walk = (v, k) => {
    if (typeof v === 'string') { if (!['id', 'fmt', 'group', 'line', 'fix', 'accept', 'expect', 'structure', 'type', 'engine'].includes(k)) out.push(v); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, k));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([x, y]) => { if (!['code', 'concepts', 'assumes', 'run', 'assertion', 'ctx', 'sets'].includes(x)) walk(y, x); });
  };
  walk(it, '');
  return out;
}

/** The parts of an item that are compared. */
export function examParts(it, G, lang) {
  const toks = (s) => G._lex(s, lang).toks.map((t) => (typeof t === 'string' ? t : t.t !== undefined ? t.t : t.text !== undefined ? t.text : String(t[0])));
  const prompt = (it.q || it).prompt || '', codes = codesOf(it), lines = new Set();
  codes.flat().forEach((l) => { if (toks(l).length >= LINE_MIN_TOKENS) lines.add(flat(l)); });
  const own = codes.flat().join(' ');
  // Standard: short, and it names nothing of the code.
  const words = prompt.match(/[A-Za-z_][\w]*/g) || [];
  const stock = !!codes.length && words.length <= STOCK_MAX_WORDS && !/[\d"`_]/.test(prompt) && !words.some((w) => w.length > 3 && new RegExp(`\\b${w}\\b`).test(own));
  const opts = (it.options || []).map((o) => String(o.text)), letters = opts.some((o) => /[A-Za-z]/.test(o));
  // Line by line, as the page reads code: an `#include` is one line to the tokeniser.
  const mask = (c, str) => c.flatMap(toks).map((t) => (/^[A-Za-z_]\w*$/.test(t) && !KEEP.has(t) && !KEEP.has(t.toLowerCase()) ? 'ID' : str && /^["'`]/.test(t) ? 'STR' : num(t)));
  // What is asked, names masked: words that also stand in the code or look like a name.
  const asked = (prompt.match(/[A-Za-z_]\w*|\d+/g) || []).map((w) => (/^\d/.test(w) ? '#' : /_/.test(w) || new RegExp(`\\b${w}\\b`).test(own) ? 'ID' : w.toLowerCase()));
  const near = (ask, str) => (codes.length ? codes : [[]]).map((c) => [...ask, '|', ...mask(c, str)]).concat(opts.length ? [[...ask, '|', ...opts.flatMap((o) => mask([o], str))]] : []).filter((t) => t.length >= NEAR_MIN_TOKENS);
  // The question without the texts of the code: "Make this line show the words Wash bay free".
  const quoted = new Set((own.match(/"[^"\n]*"|'[^'\n]*'/g) || []).join(' ').toLowerCase().match(/[a-z_]\w*|\d+/g) || []);
  const bare = (prompt.match(/[A-Za-z_]\w*|\d+/g) || []).map((w, i) => (quoted.has(w.toLowerCase()) ? '' : asked[i])).filter(Boolean);
  return {
    id: it.id, prompt: plain(prompt), stock, lines, pick: !!opts.length,
    options: opts.length ? opts.map((o) => (letters ? plain(o) : o.trim())).sort().join('\n') : '',
    near: near(asked), said: near(bare, true),
    texts: textsOf(it).map(flat),
  };
}

/** What `a` (a pool item's parts) shares with `b`. */
function shared(a, b) {
  const out = [];
  if (a.prompt && a.prompt === b.prompt && !(a.stock && b.stock)) out.push(['prompt', a.prompt]);
  for (const l of a.lines) if (b.lines.has(l)) out.push(['line', l]);
  if (a.options && a.options === b.options) out.push(['options', a.options.replace(/\n/g, ' / ')]);
  for (const l of a.lines) if (b.texts.some((t) => t.includes(l))) out.push(['shown', l]);
  let best = 0;
  for (const x of a.near) for (const y of b.near) best = Math.max(best, dice(x, y));
  if (a.pick === b.pick) for (const x of a.said) for (const y of b.said) best = Math.max(best, dice(x, y));
  if (best > BARS.statement) out.push(['near', best.toFixed(3)]);
  return out;
}

/**
 * [{ id, where, why, what }]: what the exam questions `pool` share with one another, with
 * the items `others` ({ where, it }) and with the texts `texts` ({ where, text }): pages,
 * prose. A pair of the pool is named once.
 */
export function examCopies(pool, others, texts, G, lang) {
  const out = [], own = pool.map((it) => examParts(it, G, lang));
  const seen = others.map((o) => [o.where, examParts(o.it, G, lang)]);
  own.forEach((a, i) => {
    const push = (where, list) => { const done = new Set(); list.forEach(([why, what]) => { if (!done.has(why)) { done.add(why); out.push({ id: a.id, where, why, what }); } }); };
    own.slice(i + 1).forEach((b) => push(b.id, shared(a, b).concat(shared(b, a).filter(([w]) => w === 'shown'))));
    seen.forEach(([where, b]) => push(where, shared(a, b).concat(shared(b, a).filter(([w]) => w === 'shown'))));
    for (const t of texts) {
      const flatText = flat(t.text), p = plain(t.text);
      for (const l of a.lines) if (flatText.includes(l)) { push(t.where, [['shown', l]]); break; }
      if (!a.stock && a.prompt.split(' ').length > 3 && p.includes(a.prompt)) push(t.where, [['prompt', a.prompt]]);
    }
  });
  return out;
}

/** The names, numbers and words of texts in the code (filled in) and the options of an item. */
function stuff(it) {
  const own = [...(codesOf(it)[0] || []), ...(it.options || []).map((o) => String(o.text))].join('\n');
  return new Set((own.match(/[A-Za-z_]\w*|\d+/g) || []).filter((w) => !KEEP.has(w) && !KEEP.has(w.toLowerCase())).map((w) => w.toLowerCase()));
}

/** [{ id, where, what }]: the questions of `a` that stand in `b`, the pool of another track, too. */
export function examTwins(a, b) {
  const other = b.map((it) => [it, stuff(it)]), out = [];
  for (const it of a) {
    const mine = stuff(it);
    if (mine.size < 2) continue;
    for (const [x, its] of other) {
      const both = [...mine].filter((w) => its.has(w)).length, share = its.size > 1 ? 2 * both / (mine.size + its.size) : 0;
      if (share >= TWIN) out.push({ id: it.id, where: x.id, what: share.toFixed(2) + ': ' + [...mine].join(' ') });
    }
  }
  return out;
}
