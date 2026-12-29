#!/usr/bin/env node
/**
 * Answer-leak guardrail.
 *
 * House rule (CLAUDE.md): examples never duplicate the graded questions, so
 * pasting a lesson snippet must NOT pass a question. This script enforces it.
 *
 * It reads src/ directly (no build needed):
 *   - QUESTIONS (and PYTHON_HIDDEN, SCHEMA_SQL, SEED_SQL, RUST_ALTERNATIVES_LIBRARY)
 *     from src/index.template.html
 *   - the JS worker from src/js-worker.js and deepEq/truncate/cleanError from
 *     src/grade-helpers.js, pasted together the way build.py does it
 *   - every 4-space-indented code block in src/content/<track>/{cheatsheet,tier-*}.md,
 *     split the way build.py splits it (concepts above the `---` divider,
 *     `# EXAMPLE N` sections below), with <<tag>> markup stripped
 *
 * Each code block is graded against every graded question of the same track
 * (all tiers, not only the block's own tier). A block is tried as written and
 * with its <<dim>> output annotations removed, and the blocks of one
 * section/example are also tried concatenated, because that is what a learner
 * would paste. SQL blocks are additionally tried one statement at a time.
 * Every single line and every run of up to 14 lines of a block is tried too.
 *
 * The same goes for each question's hint ladder (`hints` in QUESTIONS): every
 * `backtick span`, the spans of one hint joined, the whole hint text (as
 * written and with backticks dropped), the text up to its second backtick,
 * and all spans of a question's hints joined are graded against every
 * question of the track, the hint's own question included. Python joins are
 * also tried with the fragment after a `...:` fragment indented.
 *
 * Graders:
 *   SQL     vendor/sql.js in Node + the template's own SqlEngine._compare
 *           (extracted; falls back to a ported copy with a warning)
 *   JS      src/js-worker.js (JsEngine.BOOT_SOURCE once built) run in
 *           worker_threads, driven with the same message protocol
 *           JsEngine._runInWorker uses
 *   Python  CPython subprocess with a runner that mirrors pyodide-worker.js
 *           (binding / stdout / call / expression + PYTHON_HIDDEN checks).
 *           Skipped with a warning when no python executable is found.
 *           Not Pyodide: modules missing from CPython or Pyodide can differ.
 *   Rust    the template's RustEngine (extracted)
 *
 * Before hunting leaks it grades each track's own reference answers (SQL
 * expected_query, Python fallback_expected, tests/js_solutions.json, Rust
 * qa.accept). If those don't pass, the harness itself is broken and the
 * script exits 2 instead of reporting a false "clean".
 *
 * Each Python grading has a limit of time and of memory. Code that hits one does not pass, as on the page.
 * A result that is missing is asked for once more; when it stays missing, in any track, the script exits 2.
 * Both are tried on small samples before the Python track starts.
 *
 * It also prints a warning (never a failure) for questions that provide
 * setup data yet accept the expected value pasted as a literal, i.e. a
 * question with no hidden check.
 *
 * Not caught: a snippet that would pass after renaming a function or
 * variable. Keep example names different from question names and review
 * near-misses by hand.
 *
 * Usage:
 *   node tests/answer_leak.mjs                 # all tracks
 *   node tests/answer_leak.mjs --track js      # js|javascript, sql, py|python, rs|rust; repeatable or comma list
 *   node tests/answer_leak.mjs --verbose       # list every unit graded
 *   node tests/answer_leak.mjs --track py --debug tier-amateur.md:27   # per-question result for one block
 *
 * v4.3 `reveal` (spec §4.6): a question's `reveal_why` is graded like a hint
 * (a). On the pattern tracks (rust, cpp, cuda) each question's
 * assertion.structure, the text `reveal` prints, must pass its own question
 * and no other question of the track (b). CUDA lesson code blocks are also
 * graded against every C++ question with CppEngine (c): CUDA lessons are
 * C++ plus extensions, so a CUDA example must not answer a C++ item either.
 *
 * v4.5 HIP (HIP-SPEC 7.3): hip is graded by the template's HipEngine (never
 * CppEngine). HIP lesson blocks are also graded against every CUDA and C++
 * question (porting lessons show CUDA code), and CUDA lesson blocks against
 * every HIP question once the hip bank has one. The HIP cheatsheet's
 * `#define HIP_CHECK` block must equal PRELUDE['hip'] of
 * tests/cpp_compile_gate.py character for character (H25), so the macro a
 * learner reads is the one every key compiles with. A HIP lesson may not show
 * a HIP key under other variable names either: every run of whole lines in a
 * HIP block is compared with every HIP key and alternate by the masked
 * similarity of HIP-SPEC 7.4, at most 0.90. While the hip bank is empty
 * (Phase A) the hip track is skipped with a notice; hip questions with no
 * HipEngine in the template are a harness error.
 *
 * The C++ book (docs/v5/BOOK-CPP.md 7): `--track cpp` also reads `build.py --dump-book cpp`,
 * for src/content and for the samples in tests/fixtures/book. No piece of its code passes a
 * C++, CUDA or HIP question or a `write` item of the C++ beginner tier (B30); none is a C++ key
 * of 14 tokens or more under other names (B31); none declares a name of the bank (B32); none is
 * the code of an exam item (B34); no text quotes 8 words of a prompt (B34, B35). The rules are in
 * tests/lib/book_leak.mjs. `--book DIR` checks only the book in that folder.
 *
 * A course (docs/data/ENGINEERING.md 8): `--track data` or `--track evals` reads its book once for each of its languages,
 * against the questions, the beginner tier and the exam of that track. It has no lessons, hints and tier of its own.
 *
 * The Absolute Beginner tiers (docs/v5/ENGINEERING.md 11.1, LEARNING.md L-5, L-7), for each
 * track with files in src/content/beginner: the code of its pages, its items and its exam
 * questions (each line, all lines, each way to fill the gaps, each option, the corrected line)
 * and every piece of code in a hint or another text passes no question of the track and not
 * its `write` item either; that item's own key passes no core question. CUDA tiers also against
 * C++, HIP tiers against CUDA and C++. `--beginner DIR` checks only the tiers in that folder.
 *
 * Exit: 0 clean, 1 leaks or near-copies found or HIP_CHECK differs (printed as file:line -> qid; for hints,
 * template line, hint and the passing code), 2 harness error.
 */
import fs from 'fs';
import path from 'path';
import os from 'os';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { Worker, MessageChannel } from 'worker_threads';
import { spawn, spawnSync } from 'child_process';
import { loadCourses, loadGuidedEngine, loadPatternEngines } from './lib/template_extract.mjs';
import { langFor } from './lib/book_langs.mjs';
import { bookPieces, endless, gradingUnits, bookNearCopies, reservedNames, reservedInBook, promptLeaks } from './lib/book_leak.mjs';
import { codesOf, examCopies, textsOf } from './lib/exam_copies.mjs';
import { BARS, STATEMENT_MIN_TOKENS, maskedTokens, dice } from './lib/near_copy.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATE = path.join(ROOT, 'src', 'index.template.html');
const JS_WORKER = path.join(ROOT, 'src', 'js-worker.js');
const GRADE_HELPERS = path.join(ROOT, 'src', 'grade-helpers.js');
const CONTENT = path.join(ROOT, 'src', 'content');
const TIERS = ['introductory', 'amateur', 'intermediate', 'experienced', 'master'];
const VALID_TAGS = new Set(['bold', 'amber', 'teal', 'green', 'blue', 'purple', 'red', 'dim']);
/** Books beside the tracks, and the languages of their code (COURSES in the template and in build.py). */
const COURSES = Object.fromEntries(Object.entries(loadCourses()).map(([id, c]) => [id, c.langs]));
const TRACK_ALIASES = {
  js: 'javascript', javascript: 'javascript', sql: 'sql',
  py: 'python', python: 'python', rs: 'rust', rust: 'rust',
  cpp: 'cpp', 'c++': 'cpp', cuda: 'cuda', cu: 'cuda', hip: 'hip',
  ...Object.fromEntries(Object.keys(COURSES).map((id) => [id, id])),
};
const CONCURRENCY = Math.max(2, Math.min(8, (os.cpus() || []).length || 4));

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------
const argv = process.argv.slice(2);
let tracks = [];
let verbose = false;
let debugAt = null;
let bookDirs = null;
let begDir = null;
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--track' || a === '-t') {
    const v = argv[++i];
    if (!v) die('--track needs a value');
    tracks.push(...v.split(','));
  } else if (a.startsWith('--track=')) {
    tracks.push(...a.slice(8).split(','));
  } else if (a === '--debug') {
    debugAt = argv[++i];
    if (!debugAt) die('--debug needs file:line');
  } else if (a === '--book') {
    if (!argv[i + 1]) die('--book needs a folder');
    bookDirs = [...(bookDirs || []), argv[++i]];
  } else if (a === '--beginner') {
    begDir = argv[++i];
    if (!begDir) die('--beginner needs a folder');
  } else if (a === '--verbose' || a === '-v') {
    verbose = true;
  } else if (a === '--help' || a === '-h') {
    console.log('usage: node tests/answer_leak.mjs [--track js|sql|python|rust|cpp|cuda|hip|' + Object.keys(COURSES).join('|') + '] [--book DIR] [--beginner DIR] [--verbose]');
    process.exit(0);
  } else {
    die('unknown argument: ' + a);
  }
}
tracks = tracks.length
  ? [...new Set(tracks.map((t) => {
      const k = TRACK_ALIASES[t.trim().toLowerCase()];
      if (!k) die('unknown track: ' + t);
      return k;
    }))]
  : ['sql', 'python', 'javascript', 'rust', 'cpp', 'cuda', 'hip', ...Object.keys(COURSES)];
if (begDir && tracks.every((t) => COURSES[t])) die('a course has no beginner tier');

function die(msg) {
  console.error('answer_leak: ' + msg);
  process.exit(2);
}
function warn(msg) {
  console.log('WARN  ' + msg);
}

// ---------------------------------------------------------------------------
// Template extraction. A small JS scanner that skips strings, template
// literals, comments and regex literals so braces inside them don't count.
// ---------------------------------------------------------------------------
const TEMPLATE_TEXT = fs.readFileSync(TEMPLATE, 'utf8').replace(/\r\n?/g, '\n');

function skipString(src, i) {
  // src[i] is ' or ". Returns index just past the closing quote.
  const q = src[i];
  i++;
  while (i < src.length) {
    const c = src[i];
    if (c === '\\') { i += 2; continue; }
    if (c === q) return i + 1;
    if (c === '\n') throw new Error('unterminated string literal');
    i++;
  }
  throw new Error('unterminated string literal');
}

function skipTemplate(src, i) {
  // src[i] is a backtick. Handles ${ ... } nesting.
  i++;
  while (i < src.length) {
    const c = src[i];
    if (c === '\\') { i += 2; continue; }
    if (c === '`') return i + 1;
    if (c === '$' && src[i + 1] === '{') {
      i = matchBrace(src, i + 1) + 1;
      continue;
    }
    i++;
  }
  throw new Error('unterminated template literal');
}

function skipRegex(src, i) {
  // src[i] is '/', the start of a regex literal.
  i++;
  let inClass = false;
  while (i < src.length) {
    const c = src[i];
    if (c === '\\') { i += 2; continue; }
    if (c === '\n') throw new Error('unterminated regex literal');
    if (inClass) { if (c === ']') inClass = false; }
    else if (c === '[') inClass = true;
    else if (c === '/') { i++; while (/[a-z]/i.test(src[i] || '')) i++; return i; }
    i++;
  }
  throw new Error('unterminated regex literal');
}

function regexAllowedAfter(src, i) {
  // Classic heuristic: a '/' starts a regex when the previous significant
  // token cannot end an expression.
  let j = i - 1;
  while (j >= 0 && /\s/.test(src[j])) j--;
  if (j < 0) return true;
  const c = src[j];
  if ('(,=:[!&|?{};+-*%<>~^'.includes(c)) return true;
  const m = /([A-Za-z_$][\w$]*)$/.exec(src.slice(Math.max(0, j - 20), j + 1));
  return !!(m && /^(return|typeof|case|do|else|in|of|new|delete|void|throw|yield|await)$/.test(m[1]));
}

/** src[open] must be '{' (or '(' / '['). Returns index of the matching closer. */
function matchBrace(src, open) {
  const pairs = { '{': '}', '(': ')', '[': ']' };
  const stack = [pairs[src[open]]];
  if (!stack[0]) throw new Error('matchBrace: not an opener at ' + open);
  let i = open + 1;
  while (i < src.length) {
    const c = src[i];
    if (c === '"' || c === "'") { i = skipString(src, i); continue; }
    if (c === '`') { i = skipTemplate(src, i); continue; }
    if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2) + 2; if (i < 2) break; continue; }
    if (c === '/' && regexAllowedAfter(src, i)) { i = skipRegex(src, i); continue; }
    if (pairs[c]) { stack.push(pairs[c]); i++; continue; }
    if (c === '}' || c === ')' || c === ']') {
      if (stack.pop() !== c) throw new Error('unbalanced ' + c + ' at offset ' + i);
      if (!stack.length) return i;
    }
    i++;
  }
  throw new Error('no matching closer for offset ' + open);
}

function lineOf(src, idx) {
  let n = 1;
  for (let i = 0; i < idx; i++) if (src.charCodeAt(i) === 10) n++;
  return n;
}

/** Source text of `const NAME = {...}` (the object literal only), or null. */
function extractConstObject(name) {
  const m = new RegExp('\\bconst\\s+' + name + '\\s*=\\s*\\{').exec(TEMPLATE_TEXT);
  if (!m) return null;
  const open = m.index + m[0].length - 1;
  return TEMPLATE_TEXT.slice(open, matchBrace(TEMPLATE_TEXT, open) + 1);
}

/** Cooked value of a template literal assigned with `<marker regex>`. */
function extractTemplateLiteral(markerRe, label) {
  const m = markerRe.exec(TEMPLATE_TEXT);
  if (!m) return null;
  const start = m.index + m[0].length - 1;
  if (TEMPLATE_TEXT[start] !== '`') throw new Error(label + ': marker does not end at a backtick');
  const end = skipTemplate(TEMPLATE_TEXT, start);
  const literal = TEMPLATE_TEXT.slice(start, end);
  if (/(^|[^\\])\$\{/.test(literal)) {
    throw new Error(label + ': template literal contains ${...} interpolation; cannot evaluate it standalone');
  }
  return (0, eval)(literal);
}

/** Source of `class NAME { ... }`, or null. */
function extractClass(name) {
  const m = new RegExp('\\bclass\\s+' + name + '\\s*\\{').exec(TEMPLATE_TEXT);
  if (!m) return null;
  const open = m.index + m[0].length - 1;
  return TEMPLATE_TEXT.slice(m.index, matchBrace(TEMPLATE_TEXT, open) + 1);
}

function loadQuestions() {
  const qsrc = extractConstObject('QUESTIONS');
  if (!qsrc) die('could not find `const QUESTIONS = {` in src/index.template.html');
  const libSrc = extractConstObject('RUST_ALTERNATIVES_LIBRARY');
  const lib = libSrc ? (0, eval)('(' + libSrc + ')') : {};
  try {
    // eslint-disable-next-line no-new-func
    return new Function('RUST_ALTERNATIVES_LIBRARY', 'return (' + qsrc + ');')(lib);
  } catch (e) {
    die('could not evaluate QUESTIONS: ' + e.message);
  }
  return null;
}

const QUESTIONS = loadQuestions();

function questionsFor(track) {
  const byTier = QUESTIONS[track] || {};
  const out = [];
  for (const tier of TIERS) for (const q of byTier[tier] || []) out.push({ tier, q });
  return out;
}

// ---------------------------------------------------------------------------
// Content parsing (mirrors build.py: _classify, split_tier_file, render_inline)
// ---------------------------------------------------------------------------
function classify(line) {
  if (line.trim() === '') return ['blank', ''];
  if (line.startsWith('# ')) return ['header', line.slice(2).trimEnd()];
  const indent = line.length - line.replace(/^ +/, '').length;
  if (indent >= 4) return ['code', line.slice(4).trimEnd()];
  return ['prose', ''];
}

function stripTags(s) {
  return s
    .replace(/<<qid:([a-z0-9_]+)>>/g, '$1')
    .replace(/<<sec:[a-z]+:[a-z0-9.-]+(?:\|([^<>|]+))?>>/g, (all, text) => text || '')
    .replace(/<<\/?([a-z]+)>>/g, (all, t) => (VALID_TAGS.has(t) ? '' : all));
}

/** Drop <<dim>>…<</dim>> output annotations (and an unclosed trailing one). */
function stripAnnotations(s) {
  return s.split('\n').map((ln) => {
    let out = ln.replace(/<<dim>>.*?<<\/dim>>/g, '');
    const k = out.indexOf('<<dim>>');
    if (k >= 0) out = out.slice(0, k);
    return out.trimEnd();
  }).join('\n');
}

/**
 * Returns [{ file, line, tier, region, section, raw }] for every code block,
 * where raw keeps the <<tag>> markup (variants are derived later).
 */
function parseContentFile(track, name) {
  const abs = path.join(CONTENT, track, name);
  const rel = path.relative(ROOT, abs).split(path.sep).join('/');
  const text = fs.readFileSync(abs, 'utf8').replace(/\r\n?/g, '\n').replace(/\n+$/, '');
  const lines = text.split('\n');
  const isTier = name.startsWith('tier-');
  const tier = isTier ? name.slice(5, -3) : null;
  let divider = -1;
  if (isTier) divider = lines.findIndex((l) => /^---+\s*$/.test(l));
  const blocks = [];
  let region = isTier ? 'concepts' : 'cheatsheet';
  let section = '(top)';
  let cur = null;
  const flush = () => { if (cur) { blocks.push(cur); cur = null; } };
  lines.forEach((ln, idx) => {
    if (isTier && idx === divider) { flush(); region = 'examples'; section = '(before first example)'; return; }
    const [kind, payload] = classify(ln);
    if (kind === 'header') { flush(); section = payload; return; }
    if (kind !== 'code') { flush(); return; }
    if (!cur) cur = { file: rel, line: idx + 1, tier, region, section, lines: [] };
    cur.lines.push(payload);
  });
  flush();
  return blocks.map((b) => ({ ...b, raw: dedent(b.lines) }));
}

/** Remove the indentation common to every non-blank line (textwrap.dedent). */
function dedent(lines) {
  const widths = lines.filter((l) => l.trim()).map((l) => l.length - l.replace(/^ +/, '').length);
  const cut = widths.length ? Math.min(...widths) : 0;
  return lines.map((l) => l.slice(cut)).join('\n');
}

function contentFiles(track) {
  const dir = path.join(CONTENT, track);
  const names = ['cheatsheet.md', ...TIERS.map((t) => 'tier-' + t + '.md')];
  return names.filter((n) => fs.existsSync(path.join(dir, n)));
}

const RUN_LINES = 14;
/**
 * Grading units: each block, plus the concatenation of all blocks in one
 * section/example, plus each run of up to RUN_LINES lines of a block. Each unit is tried as written and with annotations
 * stripped; duplicates collapse.
 */
function unitsFor(track) {
  const units = [];
  for (const name of contentFiles(track)) {
    const blocks = parseContentFile(track, name);
    const groups = new Map();
    for (const b of blocks) {
      const key = b.region + '\u0000' + b.section;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(b);
    }
    const raws = blocks.map((b) => ({ ...b, scope: 'block' }));
    for (const g of groups.values()) {
      if (g.length > 1) {
        raws.push({ ...g[0], raw: g.map((b) => b.raw).join('\n'), scope: 'section (' + g.length + ' blocks)' });
      }
    }
    for (const r of raws) {
      const seen = new Set();
      for (const [variant, code] of [['as written', stripTags(r.raw)],
                                     ['annotations stripped', stripTags(stripAnnotations(r.raw))]]) {
        if (!code.trim() || seen.has(code)) continue;
        seen.add(code);
        units.push({ file: r.file, line: r.line, tier: r.tier, region: r.region,
                     section: r.section, scope: r.scope, variant, code });
      }
    }
    // A learner may copy one line, or a few: every run of whole lines, without the annotations.
    const runs = new Set(units.map((u) => u.code));
    for (const b of blocks) {
      const lines = b.raw.split('\n');
      for (let i = 0; i < lines.length; i++) {
        for (let n = 1; n <= RUN_LINES && i + n <= lines.length; n++) {
          const code = stripTags(stripAnnotations(dedent(lines.slice(i, i + n)))).trim();
          if (!code || runs.has(code)) continue;
          runs.add(code);
          units.push({ file: b.file, line: b.line + i, tier: b.tier, region: b.region,
                       section: b.section, scope: n > 1 ? 'lines ' + (b.line + i) + '-' + (b.line + i + n - 1) : 'one line', variant: 'annotations stripped', code });
        }
      }
    }
  }
  return units;
}

// ---------------------------------------------------------------------------
// Hint ladders (QUESTIONS[track][tier][i].hints)
// ---------------------------------------------------------------------------
/**
 * Python: put fragments on separate lines, indenting the one after a
 * fragment that ends in ':' (`if x:` + `print(x)` is one if-block).
 */
function joinFragments(track, frags, indent) {
  if (!indent || track !== 'python') return frags.join('\n');
  return frags.map((f, i) => (i > 0 && /:\s*$/.test(frags[i - 1]) ? '    ' + f : f)).join('\n');
}

/**
 * Code a learner could copy out of one hint string: each `backtick span`, the
 * spans joined, the whole text as written and with the backticks dropped, and
 * (when the hint does not open with a span) the text up to its second
 * backtick, because a statement whose own code holds backticks (a JS
 * template literal) is cut short by span extraction.
 */
function hintVariants(track, h) {
  const spans = [...h.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  const out = [];
  spans.forEach((s) => out.push(['span', s]));
  if (spans.length > 1) {
    out.push(['spans joined', joinFragments(track, spans, false)]);
    out.push(['spans joined, indented', joinFragments(track, spans, true)]);
  }
  out.push(['whole hint', h]);
  out.push(['backticks removed', h.replace(/`/g, '')]);
  const first = h.indexOf('`');
  const second = first >= 0 ? h.indexOf('`', first + 1) : -1;
  if (first > 0 && second > 0) out.push(['leading code', h.slice(0, second + 1)]);
  return { spans, variants: out };
}

/**
 * Grading units for every hint of every question in the track: the variants
 * of each hint, plus all spans of one question's hints joined, since a
 * learner can read the whole ladder. Each unit points at its hint's line in
 * the template. Units are graded against every question of the track, the
 * hint's own question included.
 */
function hintUnitsFor(track) {
  const units = [];
  let hints = 0, whys = 0;
  for (const { tier, q } of questionsFor(track)) {
    const why = typeof q.reveal_why === 'string' && q.reveal_why.trim() ? q.reveal_why : null;
    if (!Array.isArray(q.hints) && !why) continue;
    const idAt = TEMPLATE_TEXT.search(new RegExp(`["']?id["']?\\s*:\\s*["']${q.id}["']`));
    const qLine = idAt >= 0 ? lineOf(TEMPLATE_TEXT, idAt) : 0;
    const seen = new Set();
    const add = (line, scope, variant, code) => {
      if (!code.trim() || seen.has(code)) return;
      seen.add(code);
      units.push({ file: 'src/index.template.html', line, tier, region: 'hints', section: q.id,
                   qid: q.id, scope, variant, code });
    };
    const allSpans = [];
    (q.hints || []).forEach((h, k) => {
      hints++;
      const at = idAt >= 0 ? TEMPLATE_TEXT.indexOf(JSON.stringify(h), idAt) : -1;
      const line = at >= 0 ? lineOf(TEMPLATE_TEXT, at) : qLine;
      const { spans, variants } = hintVariants(track, h);
      allSpans.push(...spans);
      for (const [variant, code] of variants) add(line, 'hint ' + (k + 1), variant, code);
    });
    // v4.3 §4.6a: `reveal` prints reveal_why; it is graded like a hint.
    if (why) {
      whys++;
      const at = idAt >= 0 ? TEMPLATE_TEXT.indexOf(JSON.stringify(why), idAt) : -1;
      const { spans, variants } = hintVariants(track, why);
      allSpans.push(...spans);
      for (const [variant, code] of variants) add(at >= 0 ? lineOf(TEMPLATE_TEXT, at) : qLine, 'reveal_why', variant, code);
    }
    if (allSpans.length > 1) {
      add(qLine, 'all hints', 'spans joined', joinFragments(track, allSpans, false));
      add(qLine, 'all hints', 'spans joined, indented', joinFragments(track, allSpans, true));
    }
  }
  return { units, hints, whys };
}

/**
 * v4.3 §4.6b: `reveal` prints assertion.structure. On a pattern track it must
 * pass its own question (or `reveal` would print a wrong answer) and no other
 * question of the track (or one reveal would clear two items). Returns the
 * number of structures checked and the failures.
 */
async function revealCrossCheck(track, grader) {
  const qs = questionsFor(track).filter(({ q }) => q.assertion && typeof q.assertion.structure === 'string');
  const pairs = [];
  for (const { q: own } of qs) for (const { q } of qs) pairs.push({ own, q, code: own.assertion.structure });
  const res = await gradePairs(grader, pairs);
  const fails = [];
  pairs.forEach((p, i) => {
    const ok = !!(res[i] && res[i].ok);
    if (p.own === p.q && !ok) {
      fails.push(`${p.own.id}: its structure does not pass its own question: ` +
                 String((res[i] && res[i].detail) || 'no result').split('\n')[0].slice(0, 140));
    } else if (p.own !== p.q && ok) {
      fails.push(`${p.own.id}: its structure also passes ${p.q.id}`);
    }
  });
  return { count: qs.length, gradings: pairs.length, fails };
}

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------
async function pool(items, n, fn) {
  const out = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(n, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return out;
}

// The page's grading helpers, from their one source. build.py pastes this
// file into the page, the JS worker and pyodide-worker.js.
const GRADE_HELPERS_SRC = fs.readFileSync(GRADE_HELPERS, 'utf8').replace(/\r\n?/g, '\n');
// eslint-disable-next-line no-new-func
const { deepEq, truncate } = new Function(GRADE_HELPERS_SRC + '\nreturn { deepEq, truncate, cleanError };')();
// Python values are compared with the page's tolerance (gradePythonRun).
const PY_FLOAT_TOL = (() => {
  const m = /\bconst\s+PY_FLOAT_TOL\s*=\s*([0-9.eE+-]+)\s*;/.exec(TEMPLATE_TEXT);
  if (!m) die('Python: `const PY_FLOAT_TOL = <number>;` not found in the template; update answer_leak.mjs.');
  return Number(m[1]);
})();

/** Same rule as build.py's paste_grade_helpers: the one line holding only the
 *  GRADE_HELPERS marker becomes grade-helpers.js, indented like the marker. */
function pasteGradeHelpers(src, label) {
  const re = /^([ \t]*)\/\*@GRADE_HELPERS\*\/[ \t]*$/gm;
  const hits = src.match(re) || [];
  if (hits.length !== 1) die(label + ': expected one /*@GRADE_HELPERS*/ marker line, found ' + hits.length);
  const body = GRADE_HELPERS_SRC.replace(/\n+$/, '');
  return src.replace(re, (_m, ind) => body.split('\n').map((l) => (l ? ind + l : l)).join('\n'));
}

/** Extra checks a question carries beyond its primary assertion. */
function hiddenChecks(track, q, PYTHON_HIDDEN) {
  const own = Array.isArray(q.hidden) ? q.hidden : [];
  const ext = (track === 'python' && PYTHON_HIDDEN && PYTHON_HIDDEN[q.id]) || [];
  return [...own, ...ext];
}

// ---------------------------------------------------------------------------
// JavaScript: src/js-worker.js (JsEngine.BOOT_SOURCE) in worker_threads
// ---------------------------------------------------------------------------
function loadJsBoot() {
  if (!fs.existsSync(JS_WORKER)) {
    die('JS: src/js-worker.js not found. The JS worker source moved; update loadJsBoot() ' +
        'in tests/answer_leak.mjs.');
  }
  if (!/JsEngine\.BOOT_SOURCE\s*=\s*`\{\{JS_WORKER_SOURCE\}\}`/.test(TEMPLATE_TEXT)) {
    die('JS: the template no longer sets JsEngine.BOOT_SOURCE from {{JS_WORKER_SOURCE}}; ' +
        'update loadJsBoot() in tests/answer_leak.mjs.');
  }
  const boot = pasteGradeHelpers(fs.readFileSync(JS_WORKER, 'utf8').replace(/\r\n?/g, '\n'),
                                 'src/js-worker.js');
  if (!/parentPort/.test(boot) || !/kind:\s*'started'/.test(boot)) {
    die('JS: BOOT_SOURCE no longer speaks the private-port protocol ({kind, port, userCode, ' +
        'setup, read} in, {started} out, an answer in, {result} out); update gradeJs() in tests/answer_leak.mjs.');
  }
  return boot;
}

/** Source of a top-level `function NAME(...) {...}` in the template, or null. */
function extractFunction(name) {
  const m = new RegExp('\\bfunction\\s+' + name + '\\s*\\(').exec(TEMPLATE_TEXT);
  if (!m) return null;
  const paren = m.index + m[0].length - 1;
  const open = TEMPLATE_TEXT.indexOf('{', matchBrace(TEMPLATE_TEXT, paren));
  return TEMPLATE_TEXT.slice(m.index, matchBrace(TEMPLATE_TEXT, open) + 1);
}

// The page grades JS (the worker only returns data). Pull the page-side
// helpers out of the template (deepEq/truncate from grade-helpers.js) so the
// harness grades exactly as JsEngine does.
function loadJsPageGrader() {
  const names = ['jsFmtNum', 'jsApproxScalar', 'jsApproxArray', 'jsReadFor', 'gradeJsResult'];
  const srcs = names.map((n) => {
    const s = extractFunction(n);
    if (!s) die('JS: page-side helper ' + n + '() not found in the template; update loadJsPageGrader().');
    return s;
  });
  // eslint-disable-next-line no-new-func
  return new Function(GRADE_HELPERS_SRC + '\n' + srcs.join('\n') + '\nreturn { jsReadFor, gradeJsResult };')();
}

function gradeJs(boot, page, code, q) {
  // Mirrors JsEngine._runInWorker + evaluate: one fresh worker per round,
  // a private MessagePort, the page-side read spec and page-side grading.
  return new Promise((resolve) => {
    let w;
    try {
      w = new Worker(boot, { eval: true, stdout: true, stderr: true });
    } catch (e) {
      resolve({ ok: false, detail: 'worker spawn failed: ' + e.message, harness: true });
      return;
    }
    const ch = new MessageChannel();
    let settled = false;
    const finish = (r) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { ch.port1.close(); } catch (_) {}
      w.terminate().catch(() => {});
      resolve(r);
    };
    const timer = setTimeout(() => finish({ ok: false, detail: 'worker timeout', timeout: true }), 8000);
    w.stdout.resume();
    w.stderr.resume();
    ch.port1.on('message', (d) => {
      if (d && d.kind === 'started') ch.port1.postMessage('go');
      if (!d || d.kind !== 'result') return;
      if (d.engineError !== undefined) { finish({ ok: false, detail: d.engineError }); return; }
      const r = page.gradeJsResult(q.assertion || null, d);
      finish({ ok: !!r.ok, detail: r.detail || '' });
    });
    w.on('error', (e) => finish({ ok: false, detail: 'worker error: ' + (e && e.message) }));
    // A reply posted just before the worker exits can arrive after 'exit';
    // give the port a moment to drain before calling it a failure.
    w.on('exit', () => setTimeout(() => finish({ ok: false, detail: 'worker exited without a result' }), 250));
    w.postMessage({
      kind: 'evaluate', port: ch.port2, userCode: code, setup: q.setup || '',
      read: page.jsReadFor(q.assertion || null),
    }, [ch.port2]);
  });
}

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
function jsParses(code) {
  try { new AsyncFunction(code); return true; } catch (_) { return false; }
}

/** The question calls or reads a name of its answer that `code` and the setup never mention, or the screen without
 *  `console`, so it fails without a run. A book has thousands of pieces, and each run takes a worker of its own. */
const JS_READS = new Map();
function jsCannotPass(code, q) {
  const all = code + '\n' + (q.setup || ''), a = q.assertion || {}, has = (text, name) => (text.match(/[\w$]+/g) || []).includes(name);
  if (/\b(?:globalThis|eval|Function|self|this|window|Object|Reflect)\b|\\u/.test(code)) return false;
  if (a.type === 'stdout') return !!String(a.value).trim() && !has(all, 'console');
  if (!q.id) return false;
  if (!JS_READS.has(q.id)) {
    const file = path.join(ROOT, 'tests', 'js_solutions.json'), key = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8'))[q.id] : '';
    const read = String(a.call || a.expression || a.name || '');
    JS_READS.set(q.id, langFor('javascript').declared(key || '').map((d) => d.name).filter((n) => has(read, n)));
  }
  const names = JS_READS.get(q.id);
  return names.length > 0 && !names.some((n) => has(all, n));
}

async function makeJsGrader() {
  const boot = loadJsBoot();
  const page = loadJsPageGrader();
  return {
    prefilter: (code) => jsParses(code),
    async grade(code, q) {
      if (jsCannotPass(code, q)) return { ok: false, detail: 'never mentions what the question reads' };
      const r = await gradeJs(boot, page, code, q);
      if (!r.ok) return r;
      for (const h of hiddenChecks('javascript', q)) {
        const setup = Object.prototype.hasOwnProperty.call(h, 'setup') ? (h.setup || '') : (q.setup || '');
        const x = await gradeJs(boot, page, code, { setup, assertion: h.assertion });
        if (!x.ok) return { ok: false, detail: 'hidden: ' + x.detail };
      }
      return r;
    },
    references() {
      const file = path.join(ROOT, 'tests', 'js_solutions.json');
      if (!fs.existsSync(file)) return [];
      const sols = JSON.parse(fs.readFileSync(file, 'utf8'));
      return questionsFor('javascript').filter(({ q }) => sols[q.id]).map(({ q }) => ({ q, code: sols[q.id] }));
    },
  };
}

// ---------------------------------------------------------------------------
// SQL: vendored sql.js + the template's SqlEngine._compare
// ---------------------------------------------------------------------------
const PORTED_SQL_COMPARE = function (user, expected, orderSensitive) {
  // Ported from SqlEngine._compare (v4.0.5). Used only if extraction fails.
  const uEmpty = !user.length, eEmpty = !expected.length;
  if (uEmpty && eEmpty) return { ok: true };
  if (uEmpty) return { ok: false, detail: 'your query found no rows' };
  if (eEmpty) return { ok: false, detail: 'your query should not return a result set' };
  const u = user[0], e = expected[0];
  if (u.columns.length !== e.columns.length) return { ok: false, detail: 'column count' };
  if (u.values.length !== e.values.length) return { ok: false, detail: 'row count' };
  const rowCmp = (a, b) => {
    const sa = a.map((v) => (v === null ? '\x00' : String(v))).join('\x01');
    const sb = b.map((v) => (v === null ? '\x00' : String(v))).join('\x01');
    return sa < sb ? -1 : sa > sb ? 1 : 0;
  };
  let uRows = u.values, eRows = e.values;
  if (!orderSensitive) { uRows = [...uRows].sort(rowCmp); eRows = [...eRows].sort(rowCmp); }
  for (let i = 0; i < uRows.length; i++) {
    for (let j = 0; j < uRows[i].length; j++) {
      const uv = uRows[i][j], ev = eRows[i][j];
      const same = (uv === null && ev === null) ||
                   (typeof uv === 'number' && typeof ev === 'number'
                     ? Math.abs(uv - ev) < 1e-9 : String(uv) === String(ev));
      if (!same) return { ok: false, detail: 'row ' + (i + 1) + ' differs' };
    }
  }
  return { ok: true };
};

// Extracts every `_compare*` method of SqlEngine (the grader is split into
// `_compare`, which handles result-set counts, and `_compareSet`, which
// compares one set) onto a plain object, so `this._compareSet(...)` calls
// inside the extracted code resolve. Returns the bound `_compare`.
function loadSqlCompare() {
  const cls = extractClass('SqlEngine');
  const src = cls || TEMPLATE_TEXT;
  const re = /\n\s*(_compare\w*)\s*\(([^)]*)\)\s*\{/g;
  const obj = {};
  let m;
  try {
    while ((m = re.exec(src))) {
      const open = m.index + m[0].length - 1;
      const body = src.slice(open + 1, matchBrace(src, open));
      // eslint-disable-next-line no-new-func
      obj[m[1]] = new Function(...m[2].split(',').map((s) => s.trim()).filter(Boolean), body);
    }
  } catch (e) {
    warn('SQL: could not compile the extracted _compare methods (' + e.message + '); using the ported copy.');
    return PORTED_SQL_COMPARE;
  }
  if (!obj._compare) {
    warn('SQL: SqlEngine._compare not found in the template; using the ported copy in answer_leak.mjs.');
    return PORTED_SQL_COMPARE;
  }
  return obj._compare.bind(obj);
}

async function makeSqlGrader() {
  const require = createRequire(import.meta.url);
  const dir = path.join(ROOT, 'vendor', 'sql.js');
  const initSqlJs = require(path.join(dir, 'sql-wasm.js'));
  const SQL = await initSqlJs({ locateFile: (f) => path.join(dir, f) });
  const SCHEMA = extractTemplateLiteral(/\bconst\s+SCHEMA_SQL\s*=\s*`/, 'SCHEMA_SQL');
  const SEED = extractTemplateLiteral(/\bconst\s+SEED_SQL\s*=\s*`/, 'SEED_SQL');
  if (SCHEMA == null || SEED == null) die('SQL: SCHEMA_SQL / SEED_SQL not found in the template.');
  const compare = loadSqlCompare();
  const fresh = () => { const db = new SQL.Database(); db.run(SCHEMA); db.run(SEED); return db; };
  const run = (sql) => {
    const db = fresh();
    try { return { rows: db.exec(sql) }; } catch (e) { return { err: e.message }; } finally { db.close(); }
  };
  const expectedCache = new Map();
  const statements = (sql) => {
    const db = new SQL.Database();
    const out = [];
    try {
      for (const st of db.iterateStatements(sql)) { out.push(st.getSQL()); st.free(); }
    } catch (_) { /* unparsable tail: keep what we have */ }
    db.close();
    return out;
  };
  return {
    // Whole unit (current engine semantics: first result set is graded), then
    // each statement alone, since a learner can paste one statement.
    expand(code) {
      const parts = statements(code);
      return parts.length > 1 ? [code, ...parts] : [code];
    },
    prefilter: () => true,
    async grade(code, q) {
      if (!expectedCache.has(q.id)) expectedCache.set(q.id, run(q.expected_query));
      const exp = expectedCache.get(q.id);
      if (exp.err) return { ok: false, detail: 'expected query error: ' + exp.err };
      const got = run(code);
      if (got.err) return { ok: false, detail: got.err };
      return compare.call({}, got.rows, exp.rows, !!q.order_sensitive);
    },
    references() {
      return questionsFor('sql').map(({ q }) => ({ q, code: q.expected_query }));
    },
  };
}

// ---------------------------------------------------------------------------
// Python: CPython subprocess mirroring pyodide-worker.js gradeOne()
// ---------------------------------------------------------------------------
const PY_RUNNER = String.raw`
import ast, asyncio, io, json, math, sys

def conv(v):
    # Mirror pyToJs + toJs({dict_converter: Object.fromEntries}).
    if v is None: return None
    if isinstance(v, bool): return v
    if isinstance(v, int): return v
    if isinstance(v, float):
        if math.isnan(v): return {"__nan__": True}
        if math.isinf(v): return {"__inf__": 1 if v > 0 else -1}
        return v
    if isinstance(v, str): return v
    if isinstance(v, (list, tuple)): return [conv(x) for x in v]
    if isinstance(v, dict): return {str(k): conv(x) for k, x in v.items()}
    if isinstance(v, (set, frozenset)): return {"__pyset__": sorted(repr(x) for x in v)}
    return {"__pyobject__": type(v).__name__}

def run(src, ns, label):
    code = compile(src, label, "exec", flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
    r = eval(code, ns)
    if asyncio.iscoroutine(r):
        asyncio.run(r)

def evaluate(expr, ns):
    # runPythonAsync returns the value of a trailing expression statement.
    tree = ast.parse(expr, mode="exec")
    if not tree.body or not isinstance(tree.body[-1], ast.Expr):
        run(expr, ns, "<expr>")
        return None
    last = ast.Expression(tree.body.pop().value)
    if tree.body:
        exec(compile(tree, "<expr>", "exec"), ns)
    return eval(compile(last, "<expr>", "eval"), ns)

def short(e):
    return (type(e).__name__ + ": " + str(e))[:200]

def grade_one(code, setup, a, ran):
    ns = {}
    buf = io.StringIO()
    old = sys.stdout
    sys.stdout = buf
    try:
        if setup:
            try: run(setup, ns, "<setup>")
            except BaseException as e: return {"err": "setup error: " + short(e)}
        try: run(code, ns, "<user>")
        except BaseException as e: return {"err": short(e)}
        ran()
        stdout = buf.getvalue()
        t = (a or {}).get("type")
        if t == "binding":
            if a["name"] not in ns: return {"err": "not defined: " + a["name"]}
            return {"value": conv(ns[a["name"]])}
        if t == "stdout":
            return {"stdout": stdout}
        if t in ("call", "expression"):
            try: return {"value": conv(evaluate(a.get("call") or a.get("expression"), ns))}
            except BaseException as e: return {"err": "eval error: " + short(e)}
        return {"err": "unknown assertion type: " + str(t)}
    finally:
        sys.stdout = old

def set_limits(mb, seconds):
    # Past the memory limit Python raises MemoryError inside the code that asks for more. The limit on processor
    # time is for a process that nobody stops any more, because the test itself was killed: the system ends it.
    if sys.platform != "win32":
        import resource
        resource.setrlimit(resource.RLIMIT_CPU, (seconds, seconds))
        try: resource.setrlimit(resource.RLIMIT_AS, (mb << 20, mb << 20))
        except (ValueError, OSError): pass          # macOS: the time limit alone
        return
    import ctypes
    from ctypes import wintypes as w
    size = ctypes.c_size_t
    class Basic(ctypes.Structure):
        _fields_ = [("a", ctypes.c_int64), ("b", ctypes.c_int64), ("flags", w.DWORD), ("c", size), ("d", size),
                    ("e", w.DWORD), ("f", size), ("g", w.DWORD), ("h", w.DWORD)]
    class Extended(ctypes.Structure):
        _fields_ = [("basic", Basic), ("io", ctypes.c_uint64 * 6), ("process", size), ("job", size), ("p", size), ("q", size)]
    k = ctypes.WinDLL("kernel32", use_last_error=True)
    k.CreateJobObjectW.restype = k.GetCurrentProcess.restype = w.HANDLE
    k.SetInformationJobObject.argtypes = [w.HANDLE, ctypes.c_int, ctypes.c_void_p, w.DWORD]
    k.AssignProcessToJobObject.argtypes = [w.HANDLE, w.HANDLE]
    info = Extended()
    info.basic.flags, info.process = 0x102, mb << 20     # JOB_OBJECT_LIMIT_PROCESS_MEMORY and _PROCESS_TIME
    info.basic.a = seconds * 10**7                       # in units of 100 ns
    job = k.CreateJobObjectW(None, None)
    if not (k.SetInformationJobObject(job, 9, ctypes.byref(info), ctypes.sizeof(info))
            and k.AssignProcessToJobObject(job, k.GetCurrentProcess())):
        sys.exit("no limits, error %d" % ctypes.get_last_error())

job = json.loads(sys.stdin.read())
OUT = sys.stdout
def say(x):
    OUT.write(json.dumps(x) + "\n")
    OUT.flush()

# One line for each step: "ready", "ran" when the learner's code has ended, and [question, check, result].
set_limits(job["mb"], job["cpu"])
stuck, said = set(job["stuck"]), 0
say("ready")
for q in job["questions"]:
    for k, chk in enumerate(q["checks"]):
        if k < q["from"]: continue
        setup = chk.get("setup") or ""
        ran = []
        if setup in stuck:
            r = {"err": "does not end", "limit": True}
        else:
            try: r = grade_one(job["code"], setup, chk.get("assertion"), lambda: (ran.append(1), say("ran")))
            except BaseException as e: r = {"err": short(e)}
            if r.get("err", "").startswith(("MemoryError", "eval error: MemoryError", "setup error: MemoryError")):
                r = {"err": "memory limit", "limit": True}
                if not ran: stuck.add(setup)
        if job["drop"] is not None and said >= job["drop"]: sys.exit(0)    # self-test: results go missing
        said += 1
        say([q["i"], k, r])
        if "err" in r: break
`;

function findPython() {
  const names = process.platform === 'win32' ? ['python', 'python3', 'py'] : ['python3', 'python'];
  for (const n of names) {
    // The program itself, not its name: the name can be a launcher, and stopping that leaves Python running.
    const r = spawnSync(n, ['-c', 'import sys; print(sys.version_info[0]); print(ascii(sys.executable))'], { encoding: 'utf8' });
    const [major, exe] = String(r.stdout).trim().split(/\r?\n/);
    if (r.status === 0 && major === '3') return exe && exe !== "''" ? (0, eval)(exe) : n;
  }
  return null;
}

function revive(v) {
  if (Array.isArray(v)) return v.map(revive);
  if (v && typeof v === 'object') {
    if (v.__nan__) return NaN;
    if (v.__inf__) return v.__inf__ * Infinity;
    if (v.__pyset__ || v.__pyobject__) return v; // never equal to a plain expected value
    const o = {};
    for (const k of Object.keys(v)) o[k] = revive(v[k]);
    return o;
  }
  return v;
}

function checkPy(r, a) {
  if (!r) return { ok: false, detail: 'no result' };
  if (r.err) return { ok: false, detail: r.err, timeout: !!r.limit };
  if (a.type === 'stdout') {
    return String(a.value).trim() === String(r.stdout).trim() ? { ok: true } : { ok: false, detail: 'stdout differs' };
  }
  const exp = a.type === 'binding' ? a.value : a.expected;
  return deepEq(revive(r.value), exp, PY_FLOAT_TOL) ? { ok: true } : { ok: false, detail: 'value differs' };
}

const PY_LIMIT_MS = 5000;      // one grading; the page stops Python after 5 s too
const PY_TOTAL_MS = 120000;    // one process with all its gradings; a normal one needs a few seconds
const PY_CPU_S = 150;          // processor time of one process, for when this test is killed and cannot stop it
const PY_LIMIT_MB = 512;       // one process; the page has no more than its tab gives it

async function makePythonGrader() {
  const py = findPython();
  if (!py) return null;
  const hiddenSrc = extractConstObject('PYTHON_HIDDEN');
  const PYTHON_HIDDEN = hiddenSrc ? (0, eval)('(' + hiddenSrc + ')') : {};
  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'ghost-leak-py-'));
  const checksOf = (q) => [{ setup: q.setup || '', assertion: q.assertion },
    ...hiddenChecks('python', q, PYTHON_HIDDEN).map((h) => ({
      setup: Object.prototype.hasOwnProperty.call(h, 'setup') ? (h.setup || '') : (q.setup || ''),
      assertion: h.assertion,
    }))];
  const finished = (got, want) => got.length === want.length || (got.length > 0 && !!got[got.length - 1].err);

  // One CPython process grades one code block against all questions that are not finished. It gives back '' when
  // it did all of them, 'limit' when one grading hit the time limit (the caller goes on behind it), or what failed.
  const runOnce = (code, want, got, stuck, o, attempt) => new Promise((resolve) => {
    const order = want.map((_, i) => i).filter((i) => !finished(got[i], want[i]));
    const current = () => order.find((i) => !finished(got[i], want[i]));
    // -I: isolated mode, so a content block can't import files from the repo.
    // cwd is a scratch dir so any file a block writes lands outside the repo.
    let child, timer = null, total = null, settled = false, ran = false, lines = 0, rest = '', err = '';
    const end = (why) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearTimeout(total);
      if (child && child.exitCode === null) child.kill('SIGKILL');
      resolve(why);
    };
    const wait = (ms) => {
      clearTimeout(timer);
      const at = lines;
      // The pause lets a line in that came while this process was busy.
      timer = setTimeout(() => { timer = setTimeout(() => { if (lines === at) stop(ms); }, 50); }, ms);
    };
    const stop = (ms) => {
      if (!lines) { end(`no start within ${ms / 1000} s`); return; }
      const i = current();
      if (i === undefined) { end(''); return; }
      if (!ran) stuck.add(want[i][got[i].length].setup);
      got[i].push({ err: `time limit, ${ms / 1000} s`, limit: true });
      end('limit');
    };
    // The code can write to this pipe too. Only the lines that are due start the clock again:
    // "ready" once, "ran" once for a grading, and the result that comes next.
    const read = (line) => {
      const x = JSON.parse(line);
      if (x === 'ran' && ran) return;
      if (!Array.isArray(x) && x !== (lines ? 'ran' : 'ready')) throw new Error('a line that is not due');
      lines++;
      if (x === 'ran') ran = true;
      else if (Array.isArray(x)) {
        const [i, k, r] = x;
        if (i !== current() || k !== got[i].length || !r) throw new Error('a result out of order');
        if (r.limit && !ran) stuck.add(want[i][k].setup);
        got[i].push(r);
        ran = false;
      }
      wait(o.limitMs);
    };
    try {
      child = spawn(py, ['-I', '-c', PY_RUNNER], { cwd: sandbox, stdio: ['pipe', 'pipe', 'pipe'] });
    } catch (e) {
      end('spawn: ' + e.message);
      return;
    }
    wait(attempt ? 90000 : 30000);
    total = setTimeout(() => end(`total limit, ${o.totalMs / 1000} s`), o.totalMs);
    child.on('error', (e) => end('spawn: ' + e.message));
    child.stdin.on('error', () => {});
    child.stderr.on('data', (d) => { err += d; });
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (d) => {
      if (settled) return;
      const parts = (rest + d).split('\n');
      rest = parts.pop();
      try { parts.forEach(read); } catch (e) { end('unreadable: ' + e.message); }
    });
    child.on('close', (codeNum, signal) => {
      const left = order.filter((i) => !finished(got[i], want[i])).length;
      end(left ? `exit ${codeNum}${signal ? ' ' + signal : ''}, ${left} question(s) without a result ${err.trim()}` : '');
    });
    child.stdin.end(JSON.stringify({
      code, mb: PY_LIMIT_MB, cpu: o.cpuS, stuck: [...stuck], drop: o.drop && o.drop(attempt) ? 1 : null,
      questions: order.map((i) => ({ i, from: got[i].length, checks: want[i] })),
    }));
  });

  // A process that fails, or that leaves results out, is run once more for what is missing. What is still missing
  // then is marked `harness`: it was not graded, so it proves nothing, and the run ends with exit 2 (gradePairs).
  // A grading that hits a limit does have a result: the page stops such code too, so it does not pass.
  let retries = 0;
  const gradeMany = async (code, qs, opt = {}) => {
    const o = { limitMs: PY_LIMIT_MS, totalMs: PY_TOTAL_MS, cpuS: PY_CPU_S, ...opt };
    const want = qs.map(checksOf), got = want.map(() => []), stuck = new Set();
    let failed = '';
    for (let attempt = 0; ;) {
      const why = await runOnce(code, want, got, stuck, o, attempt);
      if (!why) break;
      if (why === 'limit') continue;
      failed = why;
      if (attempt++ || why.startsWith('total limit')) break;
      if (!opt.limitMs) retries++;
      await new Promise((r) => setTimeout(r, 300));
    }
    return want.map((checks, i) => {
      for (let k = 0; k < got[i].length; k++) {
        const c = checkPy(got[i][k], checks[k].assertion || {});
        if (!c.ok) return { ...c, detail: (k ? 'hidden: ' : '') + c.detail };
      }
      if (got[i].length < checks.length) return { ok: false, detail: 'runner failed: ' + failed.slice(0, 200), harness: true };
      return { ok: true };
    });
  };

  // Endless code has to stop and count as "does not pass"; a result that goes missing has to be seen.
  const selfTest = async () => {
    const q = (setup) => ({ id: 'selftest', setup, assertion: { type: 'binding', name: 'x', value: 1 } });
    const three = [q('go = True'), q('go = False'), q('go = True\n')];
    const quick = { limitMs: 1000 };
    const [mem, time, late, forged, tooLong, left, once, always] = await Promise.all([
      gradeMany('k = 2\nwhile k < 11:\n    kept.append([k] * 99)', [q('kept = []')], { limitMs: 10000 }),
      gradeMany('while go:\n    pass\nx = 1', three, quick),
      gradeMany('def slow():\n    while True: pass\nx = 1',
        [{ ...q(''), assertion: { type: 'call', call: 'slow()', expected: 1 } }, q('')], quick),
      gradeMany('import sys\nwhile True:\n    sys.__stdout__.write(\'"ran"\\n\')', [q('')], quick),
      gradeMany('import time\ntime.sleep(0.4)\nx = 1', Array.from({ length: 40 }, () => q('')), { limitMs: 20000, totalMs: 4000 }),
      gradeMany('while True: pass', [q('')], { limitMs: 60000, cpuS: 1 }),
      gradeMany('x = 1', three, { limitMs: 20000, drop: (attempt) => !attempt }),
      gradeMany('x = 1', three, { limitMs: 20000, drop: () => true }),
    ]);
    const is = (rs, want) => rs.map((r) => (r.harness ? 'missing' : r.timeout ? 'limit' : r.ok ? 'ok' : 'no')).join() === want;
    return [
      ['a loop that fills the memory', is(mem, 'limit') && (process.platform === 'darwin' || /memory/.test(mem[0].detail))],
      ['a loop without end, for some of the questions', is(time, 'limit,ok,limit')],
      ['a call without end', is(late, 'limit,ok')],
      ['a loop that prints "ran" for ever', is(forged, 'limit')],
      ['a process over its total limit', missing(tooLong) > 0 && /total limit/.test(tooLong[39].detail)],
      ['a process that only the system can stop', missing(left) === 1 && /exit/.test(left[0].detail)],
      ['a result that is missing once', is(once, 'ok,ok,ok') && !missing(once)],
      ['a result that stays missing', is(always, 'ok,ok,missing') && missing(always) === 1],
    ].filter(([, ok]) => !ok).map(([what]) => what);
  };
  return {
    batch: true,
    cleanup: () => { try { fs.rmSync(sandbox, { recursive: true, force: true }); } catch (_) {} },
    prefilter: () => true,
    gradeMany,
    selfTest,
    retries: () => retries,
    references() {
      return questionsFor('python').filter(({ q }) => q.fallback_expected)
        .map(({ q }) => ({ q, code: q.fallback_expected }));
    },
  };
}

// ---------------------------------------------------------------------------
// Rust: the template's RustEngine
// ---------------------------------------------------------------------------
async function makeRustGrader() {
  const cls = extractClass('RustEngine');
  if (!cls) die('Rust: `class RustEngine {` not found in the template.');
  const libSrc = extractConstObject('RUST_ALTERNATIVES_LIBRARY');
  const lib = libSrc ? (0, eval)('(' + libSrc + ')') : {};
  let RustEngine;
  try {
    // eslint-disable-next-line no-new-func
    RustEngine = new Function('truncate', 'RUST_ALTERNATIVES_LIBRARY', cls + '\nreturn RustEngine;')(truncate, lib);
  } catch (e) {
    die('Rust: could not evaluate RustEngine: ' + e.message);
  }
  const engine = new RustEngine();
  return {
    prefilter: () => true,
    grade: (code, q) => Promise.resolve(engine.evaluate(code, q)).then((r) => r || { ok: false }),
    references() {
      const out = [];
      for (const { q } of questionsFor('rust')) for (const code of (q.qa && q.qa.accept) || []) out.push({ q, code });
      return out;
    },
  };
}

// ---------------------------------------------------------------------------
// C++ / CUDA / HIP: the template's CppEngine / CudaEngine / HipEngine
// (tests/lib/template_extract.mjs; HipEngine once lane A2 adds it)
// ---------------------------------------------------------------------------
async function makePatternGrader(track) {
  let engines;
  try {
    engines = loadPatternEngines(TEMPLATE_TEXT);
  } catch (e) {
    die(track + ': could not evaluate CppEngine / CudaEngine: ' + e.message);
  }
  const Engine = { cpp: engines.CppEngine, cuda: engines.CudaEngine, hip: engines.HipEngine }[track];
  if (!Engine) die(track + ': the template has no engine for this track (HipEngine is added in lane A2)');
  const engine = new Engine();
  return {
    prefilter: () => true,
    grade: (code, q) => Promise.resolve(engine.evaluate(code, q)).then((r) => r || { ok: false }),
    references() {
      const out = [];
      for (const { q } of questionsFor(track)) for (const code of (q.qa && q.qa.accept) || []) out.push({ q, code });
      return out;
    },
  };
}

// ---------------------------------------------------------------------------
// Driver
// ---------------------------------------------------------------------------
/** How many of these results are none: the slot is empty, or the grader could not run. */
const missing = (res) => Array.from(res).filter((r) => !r || r.ok === undefined || r.harness).length;
let lost = 0;      // over the whole run and all tracks: with one of them the script ends with exit 2

async function gradePairs(grader, pairs) {
  // pairs: [{ code, q }] -> [{ ok, detail }]
  const res = await gradeAll(grader, pairs);
  lost += res.length === pairs.length ? missing(res) : pairs.length;
  return res;
}

async function gradeAll(grader, pairs) {
  if (grader.batch) {
    const byCode = new Map();
    pairs.forEach((p, i) => {
      if (!byCode.has(p.code)) byCode.set(p.code, []);
      byCode.get(p.code).push(i);
    });
    const out = new Array(pairs.length);
    await pool([...byCode.entries()], CONCURRENCY, async ([code, idxs]) => {
      const rs = await grader.gradeMany(code, idxs.map((i) => pairs[i].q));
      idxs.forEach((i, k) => { out[i] = rs[k]; });
    });
    return out;
  }
  return pool(pairs, CONCURRENCY, (p) => grader.grade(p.code, p.q));
}

async function sanity(track, grader) {
  const refs = grader.references();
  if (!refs.length) {
    warn(track + ': no reference answers to self-test the harness with.');
    return true;
  }
  const res = await gradePairs(grader, refs);
  const fails = refs.filter((_, i) => !res[i] || !res[i].ok).map((r, i) => r.q.id);
  const passed = refs.length - fails.length;
  const ratio = passed / refs.length;
  console.log(`      ${track} harness self-test: ${passed}/${refs.length} reference answers pass`);
  if (fails.length) {
    const details = refs.map((r, i) => [r, res[i] || { detail: 'no result' }]).filter(([, x]) => !x.ok).slice(0, 8)
      .map(([r, x]) => r.q.id + ': ' + String(x.detail || '').split('\n')[0].slice(0, 140));
    details.forEach((d) => warn(track + ' reference failed  ' + d));
  }
  return ratio >= 0.9;
}

/**
 * Hidden-check coverage (warning only). For questions whose answer should
 * be computed from provided setup data, paste the expected value as a
 * literal (`const x = <value>` / `print(<value>)`) and grade it. If that
 * passes, nothing checks that the learner did the computation; the fix is a
 * hidden check with different setup data (Python: PYTHON_HIDDEN) or a
 * forbidden token / setup-derived assertion (JS), or a second run in
 * src/content/asks/<track>.json (`again`; tests/asks.mjs proves those).
 */
function literalAnswer(track, a) {
  if (track === 'javascript') {
    if (a.type === 'binding') return `const ${a.name} = ${JSON.stringify(a.value)};`;
    if (a.type === 'stdout') return `console.log(${JSON.stringify(String(a.value))});`;
  }
  if (track === 'python') {
    // A JSON string literal is also a valid Python string literal.
    if (a.type === 'binding') {
      return `${a.name} = __import__('json').loads(${JSON.stringify(JSON.stringify(a.value))})`;
    }
    if (a.type === 'stdout') return `print(${JSON.stringify(String(a.value))})`;
  }
  return null;
}

async function literalPaste(track, grader) {
  const pairs = [], file = path.join(CONTENT, 'asks', `${track}.json`);
  const asks = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};   // the page also runs `again`, with other data
  for (const { q } of questionsFor(track)) {
    if (!q.setup || !q.assertion || (asks[q.id] || {}).again) continue;
    const code = literalAnswer(track, q.assertion);
    if (code) pairs.push({ q, code });
  }
  if (!pairs.length) return [];
  const res = await gradePairs(grader, pairs);
  return pairs.filter((_, i) => res[i] && res[i].ok).map((p) => p.q.id);
}

/**
 * Grade every unit against every graded question of the track. Returns the
 * passing pairs (leaks), how many unit variants were unparsable, and the
 * units whose grading produced no result at all.
 */
async function gradeUnits(track, grader, units, questions) {
  const pairs = [];
  let unparsable = 0;
  for (const u of units) {
    const codes = grader.expand ? grader.expand(u.code) : [u.code];
    codes.forEach((code, ci) => {
      if (!grader.prefilter(code)) {
        unparsable++;
        if (verbose) console.log(`      unparsable ${u.file}:${u.line} (${u.scope}, ${u.variant}): ` +
                                 JSON.stringify(code.slice(0, 100)));
        return;
      }
      const label = codes.length > 1 && ci > 0 ? 'statement ' + ci : null;
      for (const { tier, q } of questions) pairs.push({ unit: u, code, q, tier, label });
    });
    if (verbose) console.log(`      unit ${u.file}:${u.line} [${u.region} / ${u.section}] ${u.scope}, ${u.variant}`);
  }
  const res = await gradePairs(grader, pairs);
  if (debugAt) {
    pairs.forEach((p, i) => {
      if (!(p.unit.file + ':' + p.unit.line).endsWith(debugAt)) return;
      console.log(`      debug ${p.unit.file}:${p.unit.line} (${p.unit.scope}, ${p.unit.variant}` +
                  (p.label ? ', ' + p.label : '') + `) ${p.q.id}: ` +
                  (res[i] && res[i].ok ? 'PASS' : String((res[i] && res[i].detail) || '').split('\n')[0].slice(0, 160)));
    });
  }
  const leaks = [];
  const seen = new Set();
  pairs.forEach((p, i) => {
    if (!res[i] || !res[i].ok) return;
    const key = p.unit.file + ':' + p.unit.line + '>' + p.q.id;
    if (seen.has(key)) return;
    seen.add(key);
    leaks.push(p);
  });
  const timeouts = res.filter((r) => r && r.timeout).length;
  if (timeouts) warn(`${track}: ${timeouts} grading round(s) timed out (treated as not passing).`);
  // A result the harness could not produce is not evidence of "no leak".
  const broken = new Map();
  pairs.forEach((p, i) => {
    if (res[i] && !res[i].harness) return;
    const where = p.unit.file + ':' + p.unit.line;
    if (!broken.has(where)) broken.set(where, { n: 0, detail: res[i] ? res[i].detail : 'no result' });
    broken.get(where).n++;
  });
  return { pairs, leaks, unparsable, broken };
}

function brokenError(track, broken) {
  for (const [where, b] of broken) {
    warn(`${track}: harness failed on ${where} (${b.n} grading(s)): ${String(b.detail).split('\n')[0].slice(0, 160)}`);
  }
  return `${[...broken.values()].reduce((a, b) => a + b.n, 0)} grading(s) ` +
         `in ${broken.size} block(s) produced no result, even after a retry`;
}

/** HIP-SPEC 7.3 cross-checks: `track`'s lesson units against the questions
 *  of each track in `against` (graded by that track's engine). */
async function crossChecks(track, units, against) {
  const cross = [];
  for (const other of against) {
    const t2 = Date.now();
    const otherGrader = await makePatternGrader(other);
    const otherQuestions = questionsFor(other).filter(({ q }) => q.assertion);
    const c = await gradeUnits(track + '->' + other, otherGrader, units, otherQuestions);
    if (c.broken.size) return { harnessError: other + ' questions: ' + brokenError(track, c.broken), cross };
    cross.push({ against: other, leaks: c.leaks, questions: otherQuestions.length });
    console.log(`      ${other} questions: ${units.length} ${track} units x ${otherQuestions.length} questions, ` +
                `${c.pairs.length} gradings, ${((Date.now() - t2) / 1000).toFixed(1)}s`);
  }
  return { cross };
}

/** HIP-SPEC 7.3 / H25: the cheatsheet prints the gate's HIP_CHECK exactly.
 *  Both texts are read raw (no tag stripping, no trimming): a space after a
 *  line's final backslash would break the macro. Returns null or the problem. */
function hipCheckMismatch() {
  const py = fs.readFileSync(path.join(ROOT, 'tests', 'cpp_compile_gate.py'), 'utf8').replace(/\r\n?/g, '\n');
  const m = /^PRELUDE = \{\n\s*'hip': r'''([\s\S]*?)''',/m.exec(py);
  if (!m) die("hip: PRELUDE['hip'] not found in tests/cpp_compile_gate.py; update hipCheckMismatch().");
  const rel = 'src/content/hip/cheatsheet.md';
  const lines = fs.readFileSync(path.join(CONTENT, 'hip', 'cheatsheet.md'), 'utf8').replace(/\r\n?/g, '\n').split('\n');
  const at = lines.flatMap((l, i) => (/^ {4,}#define HIP_CHECK\b/.test(l) ? [i] : []));
  if (at.length !== 1) return `${rel}: expected one HIP_CHECK definition, found ${at.length}`;
  const want = m[1].split('\n');
  let end = at[0];
  while (end < lines.length && /^ {4}/.test(lines[end])) end++;
  const got = lines.slice(at[0], end).map((l) => l.slice(4));
  const n = Math.max(want.length, got.length);
  for (let i = 0; i < n; i++) {
    if (got[i] !== want[i]) {
      return `${rel}:${at[0] + 1 + i}: HIP_CHECK differs from the gate prelude: ` +
             `${JSON.stringify(got[i])}, expected ${JSON.stringify(want[i])}`;
    }
  }
  return null;
}

/** A HIP lesson line (or run of lines) that is a HIP key with the variables
 *  renamed: it grades as wrong only because of the names, so gradeUnits
 *  cannot see it. Same measure and bar as HIP-SPEC 7.4 (variables masked,
 *  bigram Dice). Returns the worst run per block and question over the bar,
 *  and the highest similarity seen. */
function lessonNearCopies() {
  const E = loadPatternEngines(TEMPLATE_TEXT).HipEngine;
  const keys = [];
  for (const { q } of questionsFor('hip')) {
    if (!q.assertion) continue;
    for (const src of [q.assertion.structure].concat(q.assertion.structure_alts || [])) {
      const m = maskedTokens(E, src);
      if (!m) die('hip: the key of ' + q.id + ' does not lex');
      keys.push({ id: q.id, texts: m.texts });
    }
  }
  const over = new Map();
  let top = { v: 0 }, runs = 0;
  for (const name of contentFiles('hip')) {
    for (const b of parseContentFile('hip', name)) {
      const lines = stripTags(b.raw).split('\n').map((l) => l.replace(/\/\/.*$/, ''));
      for (let i = 0; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        for (let j = i + 1; j <= lines.length; j++) {
          if (!lines[j - 1].trim()) continue;
          const code = lines.slice(i, j).join('\n').trim();
          const m = maskedTokens(E, code);
          if (!m || m.texts.length < STATEMENT_MIN_TOKENS) continue;
          runs++;
          for (const k of keys) {
            const v = dice(m.texts, k.texts);
            const hit = { v, where: b.file + ':' + (b.line + i), id: k.id, code: code.replace(/\s+/g, ' ') };
            if (v > top.v) top = hit;
            if (v <= BARS.statement + 1e-9) continue;
            const at = b.file + ':' + b.line + '>' + k.id;
            if (!over.has(at) || v > over.get(at).v) over.set(at, hit);
          }
        }
      }
    }
  }
  return { over: [...over.values()], top, runs, keys: keys.length };
}

/** The grader of a track, or null when this machine cannot run it. */
const MAKE = { javascript: makeJsGrader, sql: makeSqlGrader, python: makePythonGrader, rust: makeRustGrader };
const graderFor = (track) => (MAKE[track] || makePatternGrader)(track);
/** Whose questions a book must not answer: CUDA and HIP code is C++ too (B30). */
const BOOK_AGAINST = { cpp: ['cpp', 'cuda', 'hip'], cuda: ['cuda', 'hip', 'cpp'], hip: ['hip', 'cuda', 'cpp'] };

/** The book `book` in `dir` against the questions of `track`: one line per finding, or { harnessError }. For a course
 *  `track` is one of its languages; else the two are the same. */
async function checkBook(book, dir, track = book) {
  const t0 = Date.now(), py = findPython(), root = path.resolve(ROOT, dir), at = { track: book, dir, lang: track === book ? '' : track };
  if (!['books', 'glossary'].some((d) => fs.existsSync(path.join(root, d)))) return { ...at, harnessError: 'no such folder with books/ or glossary/ in it' };
  if (!['books', 'glossary'].some((d) => fs.existsSync(path.join(root, d, book)))) return { ...at, skipped: 'no such book here' };
  if (!py) return { ...at, skipped: 'no python3 to run build.py --dump-book' };
  const r = spawnSync(py, ['build.py', '--dump-book', book, '--content', root], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (/\bno book for \w+\s*$/.test(r.stderr || '')) return { ...at, skipped: 'no book.json: this book is not planned yet' };
  if (!r.stdout || r.status === 2) return { ...at, harnessError: `build.py --dump-book ${book}: ` + (r.stderr || 'no output').trim().slice(0, 400) };
  const E = langFor(track, loadPatternEngines(TEMPLATE_TEXT)[{ cuda: 'CudaEngine', hip: 'HipEngine' }[track] || 'CppEngine']);
  const dump = JSON.parse(r.stdout), pieces = bookPieces(E, dump, track), rows = [...dump.blocks, ...dump.widgets, ...dump.items, ...dump.glossary];
  const strange = COURSES[book] && rows.find((x) => !COURSES[book].includes(x.lang));
  if (strange) return { ...at, harnessError: `nothing here reads the language ${strange.lang} of ${strange.file}:${strange.line}` };
  if (!pieces.codes.length && !pieces.texts.length) return { ...at, skipped: 'nothing written yet' };
  const units = gradingUnits(E, pieces.codes).filter((u) => !endless(u.code));
  const bank = questionsFor(track).map(({ q }) => q);
  const tier = path.join(CONTENT, 'beginner', track);
  const load = (f) => (fs.existsSync(path.join(tier, f)) ? JSON.parse(fs.readFileSync(path.join(tier, f), 'utf8')).items : []);
  const items = load('items.json'), exam = load('exam.json');
  const found = [], targets = {}, answers = {};
  for (const t of BOOK_AGAINST[track] || [track]) targets[t] = questionsFor(t).filter(({ q }) => q.assertion || q.expected_query);
  targets[track].push(...tierWrites([...items, ...exam]));
  for (const [t, questions] of Object.entries(targets)) {
    if (!questions.length) continue;
    const grader = await graderFor(t);
    if (!grader) return { ...at, skipped: `${t}: nothing here can grade it` };
    try {
      if (t === track) for (const { q, code } of grader.references()) (answers[q.id] = answers[q.id] || []).push(code);
      const g = await gradeUnits('book->' + t, grader, units, questions);
      if (g.broken.size) return { ...at, harnessError: brokenError('book', g.broken) };
      g.leaks.forEach((p) => found.push(`B30 ${p.unit.file}:${p.unit.line} (${p.unit.scope}, ${p.unit.variant}) passes ${p.q.id}: ${JSON.stringify(p.code.slice(0, 120))}`));
    } finally { if (grader.cleanup) grader.cleanup(); }
  }
  const keys = bank.flatMap((q) => { const a = q.assertion || {}; return (E.declared ? answers[q.id] || [] : [a.structure, ...(a.structure_alts || [])]).filter(Boolean).map((src) => ({ id: q.id, src })); });
  const near = bookNearCopies(E, pieces.codes, keys);
  near.over.forEach((o) => found.push(`B31 ${o.where} (${o.scope}) is the key of ${o.id} with other names, ${o.v.toFixed(2)}: ${JSON.stringify(o.code)}`));
  const reserved = reservedNames(E, bank, E.declared ? answers : {});
  reservedInBook(E, pieces.codes, reserved).forEach((x) => found.push(`B32 ${x.where} (${x.scope}) declares \`${x.name}\`, a name reserved for ${x.of}`));
  const prompts = [...bank, ...items, ...exam].map((q) => ({ id: q.id, prompt: q.prompt || '' }));
  promptLeaks(pieces, prompts, exam, E).forEach((x) => found.push(`${exam.some((e) => e.id === x.id) ? 'B34' : 'B35'} ${x.where}: ${x.id}, ${x.why}`));
  // L-42 for the checkpoints: their questions, answers and code against the exam's.
  const asked = dump.items.map((x) => ({ where: `books/${book}/${x.file}:${x.line}`, it: x.item })), own = new Set(exam.map((x) => x.id));
  examCopies(exam, asked, [], loadGuidedEngine(TEMPLATE_TEXT), track).filter((x) => !own.has(x.where))
    .forEach((x) => found.push(`L-42 ${x.where}: ${x.id}, ${x.why}: ${x.what}`));
  if (!units.length && (!COURSES[book] || rows.some((x) => x.lang === track)) || !near.keys || (track === 'cpp' && reserved.size < 40)) return { ...at, harnessError: 'nothing was compared' };
  return { ...at, found, line: `${units.length} pieces against ${Object.values(targets).reduce((n, q) => n + q.length, 0)} questions, ` +
    `${near.runs} runs of lines against ${near.keys} long keys (highest ${near.top.v.toFixed(2)}${near.top.id ? `, ${near.top.where} against ${near.top.id}` : ''}), ${reserved.size} reserved names, ` +
    `${pieces.texts.length} texts, ${((Date.now() - t0) / 1000).toFixed(1)}s` };
}

/** The `write` items of a tier, as questions of the track. */
const tierWrites = (items) => items.filter((it) => it.fmt === 'write' && it.q).map((it) => ({ tier: 'beginner', q: { ...it.q, id: it.id } }));

/** What a learner can copy out of one tier, as grading units (`own`: the item whose answer it is). */
function tierUnits(track, dir, items) {
  const units = [], seen = new Set();
  const add = (file, line, section, scope, variant, code, own) => {
    const key = file + '\u0000' + section + '\u0000' + code;
    if (!code || !code.trim() || seen.has(key)) return;
    seen.add(key);
    units.push({ file, line, tier: 'beginner', region: 'beginner', section, scope, variant, code, own });
  };
  const at = (f) => path.relative(ROOT, path.join(dir, f)).split(path.sep).join('/');
  for (const f of fs.readdirSync(dir).filter((x) => /^page-\d+\.md$/.test(x)).sort()) {
    const blocks = [];
    let cur = null;
    fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n?/g, '\n').split('\n').forEach((ln, k) => {
      const [kind, payload] = classify(ln);
      if (kind !== 'code') { cur = null; return; }
      if (!cur) blocks.push(cur = { line: k + 1, lines: [] });
      cur.lines.push(payload);
    });
    const raws = blocks.map((b) => [b.line, 'block', dedent(b.lines)]).concat(blocks.flatMap((b) => b.lines.map((l, k) => [b.line + k, 'line', l.trim()])));
    if (blocks.length > 1) raws.push([blocks[0].line, 'page', blocks.map((b) => dedent(b.lines)).join('\n')]);
    for (const [line, scope, raw] of raws) {
      add(at(f), line, f, scope, 'as written', stripTags(raw));
      add(at(f), line, f, scope, 'annotations stripped', stripTags(stripAnnotations(raw)));
    }
  }
  items.forEach((it) => {
    const file = at(/_bx_/.test(it.id) ? 'exam.json' : 'items.json'), own = it.fmt === 'write' ? it.id : undefined;
    const push = (scope, code, mine) => add(file, it.id, it.id, scope, 'as written', code, mine);
    for (const code of codesOf(it).concat(it.code ? [it.code] : [])) { push('code', code.join('\n'), own); if (code.length > 1) code.forEach((l) => push('line', l, own)); }
    (it.options || []).forEach((o) => push('option', o.text));
    (it.blanks || []).forEach((b) => (b.accept || []).forEach((x) => push('gap', x)));
    [it.fix, it.expect].forEach((x) => push('answer', x));
    const spans = [];
    for (const text of textsOf(it).filter((t) => t.includes('`'))) {
      const h = hintVariants(track, text);
      spans.push(...h.spans);
      h.variants.forEach(([variant, code]) => push('text, ' + variant, code));
    }
    if (spans.length > 1) push('all texts, spans joined', joinFragments(track, spans, false));
  });
  return units;
}

/** ENGINEERING.md 11.1: a tier shows no answer of the track. null without files. */
async function checkTier(track, grader) {
  const dir = path.join(begDir ? path.resolve(ROOT, begDir) : path.join(CONTENT, 'beginner'), track);
  if (!fs.existsSync(path.join(dir, 'items.json'))) return null;
  const load = (f) => (fs.existsSync(path.join(dir, f)) ? JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).items : []);
  const items = [...load('items.json'), ...load('exam.json')], units = tierUnits(track, dir, items);
  const core = (t) => questionsFor(t).filter(({ q }) => q.assertion || q.expected_query);
  const targets = [[track, [...core(track), ...tierWrites(items)]], ...({ cuda: ['cpp'], hip: ['cuda', 'cpp'] }[track] || []).map((t) => [t, core(t)])];
  const leaks = [];
  let graded = 0;
  for (const [t, questions] of targets) {
    const g = await gradeUnits('tier->' + t, t === track ? grader : await makePatternGrader(t), units, questions);
    if (g.broken.size) return { harnessError: brokenError(track + ' tier', g.broken) };
    graded += g.pairs.length;
    leaks.push(...g.leaks.filter((p) => p.unit.own !== p.q.id));
  }
  // The harness sees an answer when there is one: the key of the `write` item passes its own question.
  const blind = tierWrites(items).map(({ q }) => ({ q, code: (q.assertion && q.assertion.structure) || q.expected_query })).filter(({ code }) => code);
  const seen = await gradePairs(grader, blind);
  if (seen.some((r) => !r || !r.ok) || !units.length) return { harnessError: 'the key of the `write` item does not pass its own question, or there is nothing to grade' };
  return { leaks, line: `${units.length} pieces of code against ${targets.reduce((n, [, q]) => n + q.length, 0)} questions, ${graded} gradings` };
}

async function runTrack(track) {
  const t0 = Date.now();
  let grader;
  if (track === 'javascript') grader = await makeJsGrader();
  else if (track === 'sql') grader = await makeSqlGrader();
  else if (track === 'rust') grader = await makeRustGrader();
  else if (track === 'hip' && !questionsFor('hip').length) {
    // HIP-SPEC section 8: the bank is `{}` until lane A2's stub. Nothing of
    // its own to grade, but the HIP lesson blocks are still graded against
    // the CUDA and C++ questions (7.3), which need no HipEngine.
    console.log('----  hip');
    console.log('      no hip questions yet (Phase A): only the lesson cross-checks run');
    const units = unitsFor('hip');
    const c = await crossChecks('hip', units, ['cuda', 'cpp']);
    if (c.harnessError) return { track, crossOnly: true, harnessError: c.harnessError, leaks: [], hintLeaks: [] };
    return { track, crossOnly: true, why: 'no hip questions yet', leaks: [], hintLeaks: [], cross: c.cross };
  }
  else if (track === 'cpp' || track === 'cuda' || track === 'hip') grader = await makePatternGrader(track);
  else if (track === 'python') {
    grader = await makePythonGrader();
    if (!grader) {
      warn('python: no python3 executable found; Python track skipped.');
      return { track, skipped: true, leaks: [], hintLeaks: [] };
    }
  }
  if (begDir) {
    try { return { track, onlyTier: true, leaks: [], hintLeaks: [], tier: await checkTier(track, grader) }; }
    finally { if (grader.cleanup) grader.cleanup(); }
  }
  try {
    console.log(`----  ${track}`);
    const wrong = grader.selfTest ? await grader.selfTest() : [];
    if (wrong.length) return { track, harnessError: 'self-test of the limits: ' + wrong.join('; '), leaks: [], hintLeaks: [] };
    if (!(await sanity(track, grader))) {
      return { track, harnessError: 'fewer than 90% of reference answers pass; the harness is not grading like the app', leaks: [], hintLeaks: [] };
    }
    const questions = questionsFor(track).filter(({ q }) => q.assertion || q.expected_query);
    const units = unitsFor(track);
    const content = await gradeUnits(track, grader, units, questions);
    const leaks = content.leaks;
    if (content.broken.size) return { track, harnessError: brokenError(track, content.broken), leaks, hintLeaks: [] };
    console.log(`      ${units.length} units, ${content.pairs.length} gradings` +
                (content.unparsable ? `, ${content.unparsable} unit variant(s) skipped as unparsable` : '') +
                `, ${((Date.now() - t0) / 1000).toFixed(1)}s`);

    const t1 = Date.now();
    const { units: hUnits, hints, whys } = hintUnitsFor(track);
    const withHints = questionsFor(track).filter(({ q }) => Array.isArray(q.hints)).length;
    let hintLeaks = [];
    if (hUnits.length) {
      const h = await gradeUnits(track, grader, hUnits, questions);
      hintLeaks = h.leaks;
      if (h.broken.size) return { track, harnessError: 'hints: ' + brokenError(track, h.broken), leaks, hintLeaks };
      console.log(`      hints: ${hints} hints on ${withHints} questions` + (whys ? ` (+ ${whys} reveal_why)` : '') + `, ${hUnits.length} units, ` +
                  `${h.pairs.length} gradings` +
                  (h.unparsable ? `, ${h.unparsable} unit variant(s) skipped as unparsable` : '') +
                  `, ${((Date.now() - t1) / 1000).toFixed(1)}s`);
    } else {
      console.log('      hints: none');
    }
    if (grader.retries && grader.retries()) {
      warn(`${track}: runner failed and was retried for ${grader.retries()} block(s).`);
    }
    // §4.6(c): CUDA lesson blocks against the C++ questions (CppEngine);
    // HIP-SPEC 7.3: HIP lesson blocks against the CUDA and C++ questions, and
    // CUDA lesson blocks against the HIP questions once there are any.
    const against = { cuda: ['cpp'].concat(questionsFor('hip').length ? ['hip'] : []), hip: ['cuda', 'cpp'] }[track] || [];
    const cc = await crossChecks(track, units, against);
    if (cc.harnessError) return { track, harnessError: cc.harnessError, leaks, hintLeaks };
    const cross = cc.cross;
    const literals = await literalPaste(track, grader);
    let reveal = null;
    if (track === 'rust' || track === 'cpp' || track === 'cuda' || track === 'hip') {
      reveal = await revealCrossCheck(track, grader);
      console.log(`      reveal: ${reveal.count} canonical answers, ${reveal.gradings} gradings`);
    }
    const tier = await checkTier(track, grader);
    return { track, leaks, hintLeaks, hintCount: hints, literals, reveal, cross, tier };
  } finally {
    if (grader && grader.cleanup) grader.cleanup();
  }
}

const results = [];
if (!bookDirs) for (const t of tracks) if (!COURSES[t]) results.push(await runTrack(t));
const books = [];
if (!begDir) for (const t of tracks) for (const dir of bookDirs || ['src/content', 'tests/fixtures/book']) for (const lang of COURSES[t] || [t]) books.push(await checkBook(t, dir, lang));

let leakCount = 0;
let harness = false;
console.log('');
for (const r of results) {
  if (r.tier || r.onlyTier) {
    const t = r.tier || { harnessError: 'no tier in this folder' };
    if (t.harnessError) { harness = true; console.log(`ERROR ${r.track} beginner tier: ${t.harnessError}`); }
    else {
      console.log(`${t.leaks.length ? 'FAIL' : 'PASS'}  ${r.track} beginner tier: ${t.leaks.length} leak(s); ${t.line}`);
      for (const p of t.leaks) console.log(`      ${p.unit.file}:${p.unit.line} (${p.unit.scope}, ${p.unit.variant}) passes ${p.q.id}: ${JSON.stringify(p.code.slice(0, 120))}`);
      leakCount += t.leaks.length;
    }
    if (r.onlyTier) continue;
  }
  if (r.skipped) { console.log(`SKIP  ${r.track}` + (r.why ? ': ' + r.why : '')); continue; }
  if (r.crossOnly && !r.harnessError) console.log(`SKIP  ${r.track}: ${r.why} (lesson cross-checks ran)`);
  if (r.harnessError) {
    harness = true;
    console.log(`ERROR ${r.track}: ${r.harnessError}`);
    if (!r.leaks.length && !r.hintLeaks.length) continue;
  }
  if (r.crossOnly) {
    // no questions of its own: only the cross-checks below
  } else if (!r.leaks.length) {
    console.log(`PASS  ${r.track}: no content code block passes a graded question`);
  } else {
    console.log(`FAIL  ${r.track}: ${r.leaks.length} leak(s)`);
    for (const p of r.leaks) {
      const where = p.unit.region === 'cheatsheet' ? 'cheatsheet' : `${p.unit.region} / ${p.unit.section}`;
      const how = [p.unit.scope !== 'block' ? p.unit.scope : null,
                   p.unit.variant !== 'as written' ? p.unit.variant : null, p.label].filter(Boolean).join(', ');
      console.log(`      ${p.unit.file}:${p.unit.line} -> ${p.q.id}  [${where}]` +
                  (p.tier !== p.unit.tier && p.unit.tier ? `  (question tier: ${p.tier})` : '') +
                  (how ? `  (${how})` : ''));
    }
    leakCount += r.leaks.length;
  }
  if (r.harnessError) continue;
  if (r.crossOnly) {
    // no hints of its own
  } else if (!r.hintLeaks.length) {
    console.log(`PASS  ${r.track} hints: no hint code passes a graded question (${r.hintCount || 0} hints)`);
  } else {
    console.log(`FAIL  ${r.track} hints: ${r.hintLeaks.length} leak(s)`);
    for (const p of r.hintLeaks) {
      const how = [p.unit.variant, p.label].filter(Boolean).join(', ');
      console.log(`      ${p.unit.file}:${p.unit.line} ${p.unit.qid} ${p.unit.scope} -> ${p.q.id}` +
                  (p.q.id === p.unit.qid ? ' (its own question)' : '') + `  (${how}): ` +
                  JSON.stringify(p.code.length > 120 ? p.code.slice(0, 117) + '...' : p.code));
    }
    leakCount += r.hintLeaks.length;
  }
  const LABEL = { cpp: 'C++', cuda: 'CUDA', hip: 'HIP' };
  for (const x of r.cross || []) {
    if (!x.leaks.length) {
      console.log(`PASS  ${r.track} vs ${x.against}: no ${LABEL[r.track]} content code block passes a ${LABEL[x.against]} question (${x.questions} questions)`);
    } else {
      console.log(`FAIL  ${r.track} vs ${x.against}: ${x.leaks.length} leak(s)`);
      for (const p of x.leaks) {
        const where = p.unit.region === 'cheatsheet' ? 'cheatsheet' : `${p.unit.region} / ${p.unit.section}`;
        console.log(`      ${p.unit.file}:${p.unit.line} -> ${p.q.id}  [${where}]` + (p.label ? `  (${p.label})` : ''));
      }
      leakCount += x.leaks.length;
    }
  }
  if (r.reveal) {
    if (!r.reveal.count) console.log(`SKIP  ${r.track} reveal: no questions in the track yet`);
    else if (!r.reveal.fails.length) {
      console.log(`PASS  ${r.track} reveal: each canonical answer passes its own question and no other (${r.reveal.count} questions)`);
    } else {
      console.log(`FAIL  ${r.track} reveal: ${r.reveal.fails.length} problem(s)`);
      r.reveal.fails.forEach((f) => console.log('      ' + f));
      leakCount += r.reveal.fails.length;
    }
  }
}
for (const b of books) {
  if (b.lang) b.dir += `, against ${b.lang}`;
  if (b.harnessError) { harness = true; console.log(`ERROR ${b.track} book ${b.dir}: ${b.harnessError}`); }
  else if (b.skipped) console.log(`SKIP  ${b.track} book ${b.dir}: ${b.skipped}`);
  else {
    console.log(`${b.found.length ? 'FAIL' : 'PASS'}  ${b.track} book ${b.dir}: ${b.found.length} finding(s); ${b.line}`);
    b.found.forEach((f) => console.log('      ' + f));
    leakCount += b.found.length;
  }
}
if (!bookDirs && !begDir && tracks.includes('hip')) {
  const bad = hipCheckMismatch();
  if (bad) { leakCount++; console.log('FAIL  hip HIP_CHECK: ' + bad); }
  else console.log("PASS  hip HIP_CHECK: the cheatsheet's definition is the compile gate's prelude, character for character");
  if (questionsFor('hip').length) {
    const n = lessonNearCopies();
    if (!n.runs || !n.keys) { harness = true; console.log('ERROR hip near-copy: nothing compared'); }
    else if (n.over.length) {
      leakCount += n.over.length;
      console.log(`FAIL  hip near-copy: ${n.over.length} lesson snippet(s) are a HIP key with other names (over ${BARS.statement.toFixed(2)})`);
      for (const o of n.over) console.log(`      ${o.where} -> ${o.id}  ${o.v.toFixed(2)}  ${JSON.stringify(o.code)}`);
    } else {
      console.log(`PASS  hip near-copy: ${n.runs} lesson snippets against ${n.keys} keys and alternates, highest ${n.top.v.toFixed(2)} (${n.top.where} vs ${n.top.id}), bar ${BARS.statement.toFixed(2)}`);
    }
  }
}
const lit = results.filter((r) => r.literals && r.literals.length);
if (lit.length) {
  console.log('');
  console.log('Warning only (does not fail): these questions provide setup data, yet pasting the');
  console.log('expected value as a literal passes. Add a hidden check with different data.');
  for (const r of lit) console.log(`WARN  ${r.track}: ${r.literals.join(', ')}`);
}
if (lost) {
  harness = true;
  console.log(`ERROR ${lost} grading(s) of this run have no result, so it proves nothing. Run it again.`);
}
process.exit(harness ? 2 : leakCount ? 1 : 0);
