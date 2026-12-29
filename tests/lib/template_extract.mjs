/**
 * Shared template extraction for the Node test scripts (spec 2.1 / 8.1).
 *
 *   readTemplate()                      the template text (LF)
 *   extractClassBlock(tpl, cls, end)    `  class <cls> ...` up to the END marker
 *   loadGradeHelpers()                  { deepEq, truncate, cleanError } from src/grade-helpers.js
 *   loadPatternEngines(tpl)             { CppEngine, CudaEngine, HipEngine } evaluated with
 *                                       `truncate` only; HipEngine is undefined when the
 *                                       template has no `  class HipEngine` (8b47c90, v4.4)
 *   loadGuidedEngine(tpl)               GuidedEngine (docs/v5/ENGINEERING.md 5), evaluated alone
 *   loadTrackQuestions(tpl, track)      { tier: [questions] } from the pure-JSON
 *                                       <TRACK>_QUESTIONS_BEGIN/END block (cpp, cuda)
 *   loadCourses(tpl)                    { id: { label, title, langs, about } }, the books beside the tracks
 *                                       (build.py holds them against its own COURSES)
 *   flattenTiers(byTier)                [{ tier, q }] in TIER_ORDER
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..');
export const TEMPLATE = path.join(REPO, 'src', 'index.template.html');
export const GRADE_HELPERS = path.join(REPO, 'src', 'grade-helpers.js');
export const TIER_ORDER = ['introductory', 'amateur', 'intermediate', 'experienced', 'master'];

export function readTemplate(file = TEMPLATE) {
  return fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
}

/** Source of `class <cls>` (with or without `extends`) through `endMarker`
 *  (the constants block after the class is part of the slice). */
export function extractClassBlock(tpl, cls, endMarker) {
  const re = new RegExp('^  class ' + cls + '( extends \\w+)? \\{$', 'm');
  const m = re.exec(tpl);
  if (!m) throw new Error('`  class ' + cls + ' {` not found in the template');
  const end = tpl.indexOf(endMarker, m.index);
  if (end < 0) throw new Error('`' + endMarker + '` not found after class ' + cls);
  return tpl.slice(m.index, end + endMarker.length);
}

export function loadGradeHelpers() {
  const src = fs.readFileSync(GRADE_HELPERS, 'utf8').replace(/\r\n?/g, '\n');
  // eslint-disable-next-line no-new-func
  return new Function(src + '\nreturn { deepEq, truncate, cleanError };')();
}

/** CppEngine, CudaEngine and (optionally, HIP spec 2.2) HipEngine, self-contained
 *  apart from `truncate` (spec 2.1). HipEngine is sliced through
 *  the END_HIP_ENGINE marker when `  class HipEngine` is in the template, and is
 *  undefined otherwise, so an older template (tests/engine_diff.mjs loads
 *  8b47c90) still loads. */
export function loadPatternEngines(tpl = readTemplate()) {
  const cpp = extractClassBlock(tpl, 'CppEngine', '/* END_CPP_ENGINE */');
  const cuda = extractClassBlock(tpl, 'CudaEngine', '/* END_CUDA_ENGINE */');
  const hasHip = /^  class HipEngine( extends \w+)? \{$/m.test(tpl);
  const hip = hasHip ? extractClassBlock(tpl, 'HipEngine', '/* END_HIP_ENGINE */') : '';
  const { truncate } = loadGradeHelpers();
  // eslint-disable-next-line no-new-func
  return new Function('truncate', cpp + '\n' + cuda + '\n' + hip
    + '\nreturn { CppEngine, CudaEngine, HipEngine: ' + (hasHip ? 'HipEngine' : 'undefined') + ' };')(truncate);
}

/** RustEngine has no marker behind it: the class ends at the first `  }` of its depth. */
export function loadRustEngine(tpl = readTemplate()) {
  const { truncate } = loadGradeHelpers();
  // eslint-disable-next-line no-new-func
  return new Function('truncate', extractClassBlock(tpl, 'RustEngine', '\n  }\n') + '\nreturn RustEngine;')(truncate);
}

/** The engine that checks the cells of a book: the C++ family by token, Rust by shape. */
export function loadCellEngine(track, tpl = readTemplate()) {
  if (track === 'rust') return loadRustEngine(tpl);
  const E = loadPatternEngines(tpl);
  return { cpp: E.CppEngine, cuda: E.CudaEngine, hip: E.HipEngine }[track];
}

/** GuidedEngine uses no name from outside its block, so nothing is passed in. */
export function loadGuidedEngine(tpl = readTemplate()) {
  // eslint-disable-next-line no-new-func
  return new Function('"use strict";\n' + extractClassBlock(tpl, 'GuidedEngine', '/* END_GUIDED_ENGINE */') + '\nreturn GuidedEngine;')();
}

export function loadCourses(tpl = readTemplate()) {
  const m = /\n  const COURSES = (\{\n[\s\S]*?\n  \});\n/.exec(tpl);
  if (!m) throw new Error('`const COURSES = {` not found in the template');
  // eslint-disable-next-line no-new-func
  return new Function('return ' + m[1])();
}

/** The `"<track>": {tier: [...]}` block between the markers, parsed as JSON (D7). */
export function loadTrackQuestions(tpl, track) {
  const tag = track.toUpperCase();
  const a = tpl.indexOf('/* ' + tag + '_QUESTIONS_BEGIN */');
  const b = tpl.indexOf('/* ' + tag + '_QUESTIONS_END */');
  if (a < 0 || b < 0 || b < a) throw new Error(tag + '_QUESTIONS_BEGIN/END not found in the template');
  const body = tpl.slice(a + ('/* ' + tag + '_QUESTIONS_BEGIN */').length, b).trim().replace(/,\s*$/, '');
  const obj = JSON.parse('{' + body + '}');
  if (!obj[track]) throw new Error('the ' + tag + ' block has no "' + track + '" key');
  return obj[track];
}

export function flattenTiers(byTier) {
  const out = [];
  for (const tier of TIER_ORDER) for (const q of (byTier[tier] || [])) out.push({ tier, q });
  return out;
}
