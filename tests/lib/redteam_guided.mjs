/**
 * The red-team set of the Absolute Beginner grader (docs/v5/ENGINEERING.md 11.2, E93).
 * Run by `node tests/redteam.mjs --track guided`.
 *
 * tests/redteam_guided.json was written from the items alone, before its author looked at
 * GuidedEngine. A case is { id, input, expect, reason }: `id` is the item id plus `.aN` or `.xN`,
 * `input` is what a learner types (a list, one text per gap, when the item has more than one),
 * `expect` is accept or reject. `"works": true` marks a reject whose code does the same as the
 * answer, but that the task rules out; `beginner_gate.py --rejects` keeps those marks honest, and
 * `beginner_gate.py` runs every accept.
 *
 * Red on: any false accept; a false reject that is not listed in redteam_baseline.json, or that
 * is one of spacing alone in `type_along`; more than 2% of the accept cases refused; a typed item
 * of a track in `ready` without at least one accept and two rejects; fewer cases than the floors;
 * a verdict that changes between the tier and the exam; and any breach of the mutation property,
 * which reads the items themselves and so needs no cases.
 */
import fs from 'fs';
import path from 'path';
import { REPO, readTemplate, loadGuidedEngine } from './template_extract.mjs';

const MIN = { all: 800, accept: 250, reject: 500, each: 15, falseRejects: 0.02 };
const TYPED = ['type_along', 'fill_gap', 'predict'];
const typedFormat = (it) => TYPED.includes(it.fmt) && !it.options;
const squeeze = (s) => String(s).replace(/\s+/g, '');
const show = (v) => JSON.stringify(v).slice(0, 140);

function readItems() {
  const dir = path.join(REPO, 'src', 'content', 'beginner');
  const items = new Map(), { ready } = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8'));
  for (const track of ready) for (const part of ['items', 'exam']) {
    for (const it of JSON.parse(fs.readFileSync(path.join(dir, track, part + '.json'), 'utf8')).items) {
      if (it.fmt !== 'write') items.set(it.id, { it, track, exam: part === 'exam' });
    }
  }
  return { items, ready };
}

/* ---------- the mutation property ---------- */

/** Tokens with their place, cut by rules of our own: the lines of the tiers are simple. */
function cut(text) {
  const re = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\d+(?:\.\d+)?\w*|\w+|<<<|>>>|<<|>>|::|\S/g;
  return [...text.matchAll(re)].map((m) => ({ t: m[0], at: m.index }));
}
function mutations(toks) {
  const out = [], put = (kind, list) => { if (list.length) out.push([kind, list]); };
  toks.forEach((t, i) => {
    put('delete', toks.filter((x, k) => k !== i));
    put('double', [...toks.slice(0, i + 1), ...toks.slice(i)]);
    if (i + 1 < toks.length) put('swap', [...toks.slice(0, i), toks[i + 1], t, ...toks.slice(i + 2)]);
    const flip = (c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase());
    for (const x of new Set([t.toUpperCase(), t.replace(/[a-z]/i, flip), t.replace(/[a-z](?=[^a-z]*$)/i, flip)])) {
      if (x !== t) put('case', toks.map((y, k) => (k === i ? x : y)));
    }
  });
  return out;
}

function mutationProperty(items, grade, fail) {
  const count = { refused: 0, accepted: 0 };
  const expect = (want, ok, what) => {
    count[want ? 'accepted' : 'refused']++;
    if (ok !== want) fail('mutation ' + (want ? 'refused, but only spaces differ' : 'accepted') + ': ' + what);
  };
  for (const { it, track } of items.values()) {
    if (!typedFormat(it)) continue;
    const key = (t) => (track === 'sql' && /^\w+$/.test(t) ? t.toLowerCase() : t);
    const code = (list, ends) => {                                // JavaScript: a line may end with one `;` or not (5.1, rule 7)
      const s = list.map(key).join('\u0001');
      return track === 'javascript' && ends ? s.replace(/\u0001;$/, '') : s;
    };
    if (it.fmt === 'predict') {
      const right = [it.expect, ...(it.accept || [])], s = String(it.expect);
      const seen = new Set();
      for (let i = 0; i < s.length; i++) {
        const c = s[i], flip = c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase();
        for (const x of [s.slice(0, i) + s.slice(i + 1), s.slice(0, i + 1) + s.slice(i), s.slice(0, i) + (s[i + 1] || '') + c + s.slice(i + 2), s.slice(0, i) + flip + s.slice(i + 1)]) seen.add(x.trim());
      }
      for (const x of seen) if (x) expect(right.includes(x), grade(it, x, track), it.id + ' ' + show(x));
      continue;
    }
    // [the texts that are right, the one to change, how to grade it, may a space stand in front, does it end its line]
    const jobs = [];
    if (it.fmt === 'type_along') it.steps.forEach((s, step) => jobs.push([[s.line], s.line, (x) => grade(it, x, track, step), track !== 'python', true]));
    else {
      it.blanks.forEach((b, k) => {
        const own = it.blanks.map((x) => x.accept[0]);
        const starts = track === 'python' && it.code.some((l) => l.startsWith('[[' + (k + 1) + ']]'));
        const ends = it.code.some((l) => l.endsWith('[[' + (k + 1) + ']]'));
        if (!b.raw && !it.sets) for (const a of b.accept) jobs.push([b.accept, a, (x) => grade(it, own.map((v, j) => (j === k ? x : v)), track), !starts, ends]);
      });
      // and each line with its gaps filled, as a line of its own
      for (const line of it.code.filter((l) => /\[\[\d\]\]/.test(l))) {
        const whole = line.replace(/\[\[(\d)\]\]/g, (m, d) => it.blanks[d - 1].accept[0]);
        jobs.push([[whole], whole, (x) => grade({ fmt: 'type_along', steps: [{ line: whole }] }, x, track), track !== 'python', true]);
      }
    }
    for (const [right, text, ok, mayLead, ends] of jobs) {
      const toks = cut(text), rights = right.map((r) => code(cut(r).map((t) => t.t), ends));
      if (/^['"]$/.test(text)) continue;                          // a gap that is one quote mark has no token of its own
      for (const [kind, list] of mutations(toks.map((t) => t.t))) {
        const x = list.join(' ');
        expect(rights.includes(code(list, ends)), ok(x), it.id + ' ' + kind + ' ' + show(x) + ' for ' + show(text));
      }
      for (const [i, { at, t }] of toks.entries()) {
        const put = (n, s) => text.slice(0, n) + s + text.slice(n);
        for (const s of [' ', '   ', '\t']) {
          if (i || mayLead) expect(true, ok(put(at, s)), it.id + ' space ' + show(put(at, s)));
          if (i === toks.length - 1) expect(true, ok(text + s), it.id + ' space ' + show(text + s));
        }
        for (let n = 1; n < t.length; n++) {
          if (t[n - 1] === '\\') continue;
          expect(false, ok(put(at + n, ' ')), it.id + ' split ' + show(put(at + n, ' ')) + ' for ' + show(text));
        }
      }
    }
  }
  return count;
}

/* ---------- the cases ---------- */

export function runGuided({ baseline, fail, warn, verbose }) {
  const file = 'tests/redteam_guided.json';
  console.log('guided: ' + file);
  const G = loadGuidedEngine(readTemplate());
  const { items, ready } = readItems();
  const cases = JSON.parse(fs.readFileSync(path.join(REPO, file), 'utf8'));
  const known = baseline.guided;
  if (!Array.isArray(cases) || !cases.length) return fail(file + ': must be a JSON list with cases');
  if (!Array.isArray(known) || known.some((id) => typeof id !== 'string') || new Set(known).size !== known.length) {
    return fail('tests/redteam_baseline.json: "guided" must be a list of case ids, each once');
  }
  // In the tier and in the exam, on the first try and later: the verdict is the same.
  const grade = (it, input, lang, step) => {
    const got = [{}, { exam: true }, { misses: 2 }].map((c) => G.grade(it, input, { lang, step, ...c }).ok === true);
    if (got.some((ok) => ok !== got[0])) fail('the verdict depends on the mode: ' + (it.id || '') + ' ' + show(input));
    return got[0];
  };

  const seen = new Set(), inputs = new Map(), falseRejects = [], cells = new Map(), perItem = new Map();
  const got = { accept: 0, reject: 0 };
  let falseAccepts = 0, accepts = 0;
  for (const c of cases) {
    const id = c && c.id, own = /^([a-z]+_(?:beg|bx)_\d\d)\.([ax])\d+$/.exec(id || '');
    if (!own || !['accept', 'reject'].includes(c.expect) || (own[2] === 'a') !== (c.expect === 'accept') || typeof c.reason !== 'string' || !c.reason
        || (c.works !== undefined && (c.works !== true || c.expect !== 'reject'))) {
      fail('malformed case ' + show(c) + ' (needs id <item>.aN for accept or .xN for reject, input, expect, reason)');
      continue;
    }
    if (seen.has(id)) { fail(id + ': duplicate case id'); continue; }
    seen.add(id);
    const q = items.get(own[1]);
    if (!q) { fail(id + ': item ' + own[1] + ' is in no tier of `ready`'); continue; }
    const { it, track } = q, gaps = it.fmt === 'fill_gap' ? it.blanks.length : 1;
    if (gaps > 1 ? !Array.isArray(c.input) || c.input.length !== gaps || c.input.some((x) => typeof x !== 'string') : typeof c.input !== 'string') {
      fail(id + ': `input` must be ' + (gaps > 1 ? 'a list of ' + gaps + ' texts' : 'a text'));
      continue;
    }
    const exact = own[1] + JSON.stringify(c.input);
    if (inputs.has(exact)) { fail(id + ': same item and input as ' + inputs.get(exact)); continue; }
    inputs.set(exact, id);
    const ok = grade(it, c.input, track);
    // A reject that the page never grades (an empty gap, a letter or line that is not there) only asks
    // again and records nothing: it holds nothing, so it must not fill the floors.
    const asked = [{}, { exam: true }, { misses: 2 }].map((x) => G.grade(it, c.input, { lang: track, ...x })).find((r) => r.graded !== true);
    if (c.expect === 'reject' && asked) { fail(id + ': never graded, the page only asks again (' + show(asked.detail) + '); a reject is a wrong answer that is graded (E93)'); continue; }
    if (c.expect === 'accept') accepts++;
    if (ok && c.expect === 'reject') { falseAccepts++; fail('false accept ' + id + ': ' + show(c.input) + '  -- ' + c.reason); }
    if (!ok && c.expect === 'accept') falseRejects.push({ c, it });
    // Two cases that differ only in the length of a run of spaces count once: copies must not fill the floors.
    const loose = own[1] + JSON.stringify([].concat(c.input).map((x) => x.replace(/\s+/g, ' ').trim()));
    if (inputs.has(loose + '~')) continue;
    inputs.set(loose + '~', id);
    got[c.expect]++;
    const n = perItem.get(own[1]) || { accept: 0, reject: 0 };
    n[c.expect]++;
    perItem.set(own[1], n);
    if (typedFormat(it)) cells.set(track + ' ' + it.fmt, (cells.get(track + ' ' + it.fmt) || 0) + 1);
  }

  const isNew = falseRejects.filter(({ c }) => !known.includes(c.id));
  console.log('  cases ' + seen.size + ', ' + (got.accept + got.reject) + ' of them different (' + got.accept + ' accept, ' + got.reject + ' reject)'
    + '  false accepts ' + falseAccepts + '  false rejects ' + falseRejects.length + ' (' + isNew.length + ' new)');
  for (const { c } of isNew) fail('false reject ' + c.id + ' (not in tests/redteam_baseline.json): ' + show(c.input) + '  -- ' + c.reason);
  for (const { c, it } of falseRejects) {
    if (it.fmt === 'type_along' && it.steps.some((s) => squeeze(s.line) === squeeze(c.input))) {
      fail('false reject ' + c.id + ': type_along, and only the spacing differs: ' + show(c.input) + ' (never allowed, listed or not)');
    }
    if (verbose && known.includes(c.id)) console.log('  known false reject ' + c.id + ': ' + show(c.input) + '  -- ' + c.reason);
  }
  if (falseRejects.length > MIN.falseRejects * got.accept) {
    fail('guided: ' + falseRejects.length + ' of ' + got.accept + ' different accept cases refused, more than ' + 100 * MIN.falseRejects + '% (E93)');
  }
  for (const id of known) if (!seen.has(id)) fail('tests/redteam_baseline.json: guided id ' + id + ' has no case in ' + file);
  const passing = known.filter((id) => seen.has(id) && !falseRejects.some(({ c }) => c.id === id));
  if (passing.length) warn(passing.length + ' baseline false reject(s) now pass; remove them from tests/redteam_baseline.json: ' + passing.join(' '));

  const floor = (baseline.counts || {}).guided || {};
  for (const kind of ['accept', 'reject']) {
    const want = Math.max(MIN[kind], Number.isInteger(floor[kind]) ? floor[kind] : Infinity);
    if (got[kind] < want) fail('guided: ' + got[kind] + ' ' + kind + ' cases, below the floor of ' + want + ' (E93, and counts.guided in tests/redteam_baseline.json)');
    else if (got[kind] > want) warn('guided: ' + got[kind] + ' ' + kind + ' cases, above the floor of ' + want + '; raise counts.guided.' + kind + ' in tests/redteam_baseline.json');
  }
  if (got.accept + got.reject < MIN.all) fail('guided: ' + (got.accept + got.reject) + ' cases, below ' + MIN.all + ' (E93)');
  for (const track of ready) for (const fmt of TYPED) {
    const n = cells.get(track + ' ' + fmt) || 0;
    if (n < MIN.each) fail('guided: ' + n + ' cases for ' + fmt + ' in ' + track + ', below ' + MIN.each + ' (E93)');
  }
  const thin = [...items].filter(([id, { it }]) => { const n = perItem.get(id) || { accept: 0, reject: 0 }; return typedFormat(it) && (n.accept < 1 || n.reject < 2); });
  if (thin.length) fail('guided: a typed item needs at least 1 accept and 2 reject cases: ' + thin.map(([id]) => id).join(' '));

  let shown = 0;
  const m = mutationProperty(items, grade, (msg) => { if (shown++ < 20) fail(msg); });
  if (shown > 20) fail('and ' + (shown - 20) + ' more mutations');
  if (m.refused < 600 * ready.length || m.accepted < 300 * ready.length) fail('guided: too few mutations tried (' + m.refused + ' to refuse, ' + m.accepted + ' to accept)');
  console.log('  mutation property: ' + m.refused + ' changed targets refused, ' + m.accepted + ' respaced or equal ones accepted' + (shown ? ', ' + shown + ' wrong' : ''));
}
