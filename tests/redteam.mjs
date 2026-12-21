#!/usr/bin/env node
/**
 * Red-team runner for the C++ / CUDA / HIP pattern graders (v4.3.1, E1-8;
 * HIP-SPEC 7.7) and for GuidedEngine, the grader of the Absolute Beginner
 * formats (`guided`: tests/lib/redteam_guided.mjs, with rules of its own).
 *
 *   node tests/redteam.mjs [--track cpp,cuda,hip,guided] [--verbose]     all four by default
 *
 * Grades every case in tests/redteam_<track>.json (written by red-team
 * agents for v4.3: an answer and whether a fair grader should accept or
 * reject it) through the same CppEngine / CudaEngine the page runs, read
 * from src/index.template.html by tests/lib/template_extract.mjs. A case id
 * is `<question id>` plus a `#nn` or `.xn` suffix.
 *
 *   false accept   a case expected `reject` that grades ok. Always a failure:
 *                  the graders must never pass a wrong answer.
 *   false reject   a case expected `accept` that does not grade ok. Known ones
 *                  are listed per track in tests/redteam_baseline.json (the
 *                  fairness work in E3 shrinks it); a false reject whose id is
 *                  not listed is a failure. A listed id that now passes is a
 *                  warning: remove it from the baseline.
 *
 * Also a failure: a case whose question id is not in the bank (a renamed or
 * removed question would otherwise shrink the gate silently), a malformed or
 * duplicate case (the same id, or the same question and input up to runs of
 * whitespace: a copy would pad the case-count floors), a grade() that
 * throws, and a baseline id with no case.
 *
 * Case-count floors: tests/redteam_baseline.json "counts" holds, per track,
 * the number of accept and reject cases graded. Fewer than that is a failure
 * (cases dropped or relabelled would hollow the 0-false-accept gate); more is
 * a warning: raise the floor in the baseline. A requested track with no
 * counts entry is a failure, and so is an empty case list. The default is every
 * pattern-graded track: cpp, cuda and hip (HIP-SPEC 7.7), and guided.
 * Exit 0 when green (warnings allowed), 1 on any failure, 2 on bad usage
 * (an unknown argument, or a --track with no value or an unknown track).
 */
import fs from 'fs';
import path from 'path';
import { REPO, readTemplate, loadPatternEngines, loadTrackQuestions, flattenTiers } from './lib/template_extract.mjs';
import { runGuided } from './lib/redteam_guided.mjs';

const USAGE = 'usage: node tests/redteam.mjs [--track cpp,cuda,hip,guided] [--verbose]';
const usage = (msg) => { console.error(msg + '\n' + USAGE); process.exit(2); };
let VERBOSE = false;
let trackArg = 'cpp,cuda,hip,guided';
{
  const argv = process.argv.slice(2);
  for (let k = 0; k < argv.length; k++) {
    const a = argv[k];
    if (a === '--verbose') VERBOSE = true;
    else if (a === '--track') {
      if (k + 1 >= argv.length || argv[k + 1].startsWith('--')) usage('--track: no track given (cpp, cuda, hip, guided)');
      trackArg = argv[++k];
    } else if (a.startsWith('--track=')) trackArg = a.slice('--track='.length);
    else if (a === '-h' || a === '--help') { console.log(USAGE); process.exit(0); }
    else usage('unknown argument: ' + a);
  }
}
const TRACKS = trackArg.split(',').map((s) => s.trim()).filter(Boolean);
for (const t of TRACKS) {
  if (!['cpp', 'cuda', 'hip', 'guided'].includes(t)) { console.error('unknown track: ' + t + ' (cpp, cuda, hip, guided)'); process.exit(2); }
}
if (!TRACKS.length) { console.error('--track: no track given (cpp, cuda, hip, guided)'); process.exit(2); }

const TESTS = path.join(REPO, 'tests');
const BASELINE_FILE = path.join(TESTS, 'redteam_baseline.json');
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const show = (s) => JSON.stringify(String(s).length > 140 ? String(s).slice(0, 137) + '...' : String(s));

const tpl = readTemplate();
const ENGINES = loadPatternEngines(tpl);
const ENGINE_OF = { cpp: ENGINES.CppEngine, cuda: ENGINES.CudaEngine, hip: ENGINES.HipEngine };
const baseline = readJson(BASELINE_FILE);
const counts = baseline.counts && typeof baseline.counts === 'object' ? baseline.counts : {};

let failures = 0;
let warnings = 0;
const fail = (msg) => { failures++; console.log('  FAIL ' + msg); };
const warn = (msg) => { warnings++; console.log('  WARN ' + msg); };

for (const track of TRACKS) {
  if (track === 'guided') { runGuided({ baseline, fail, warn, verbose: VERBOSE }); continue; }
  const Eng = ENGINE_OF[track];
  const qs = new Map(flattenTiers(loadTrackQuestions(tpl, track)).map(({ q }) => [q.id, q]));
  const file = 'tests/redteam_' + track + '.json';
  const cases = readJson(path.join(REPO, file));
  if (!Array.isArray(cases)) { fail(file + ': must be a JSON list of cases'); continue; }
  // An emptied file would pass the gate on nothing.
  if (!cases.length) { fail(file + ': no cases (an empty red-team set checks nothing)'); continue; }
  const known = baseline[track];
  console.log(track + ': ' + file);
  if (!Eng) { fail(file + ': ' + cases.length + ' case(s) but the template has no engine for ' + track); continue; }
  if (!Array.isArray(known) || known.some((id) => typeof id !== 'string')) {
    fail('tests/redteam_baseline.json: "' + track + '" must be a list of case ids');
    continue;
  }
  const knownSet = new Set(known);
  if (knownSet.size !== known.length) fail('tests/redteam_baseline.json: "' + track + '" lists an id twice');

  const seen = new Set();
  const inputs = new Map();
  const falseAccepts = [];
  const falseRejects = [];
  let graded = 0;
  let accepts = 0;
  for (const c of cases) {
    if (!c || typeof c.id !== 'string' || typeof c.input !== 'string'
        || (c.expect !== 'accept' && c.expect !== 'reject')) {
      fail('malformed case ' + show(JSON.stringify(c)) + ' (needs id, input, expect accept|reject)');
      continue;
    }
    if (seen.has(c.id)) { fail(c.id + ': duplicate case id'); continue; }
    seen.add(c.id);
    const qid = c.id.split(/[#.]/)[0];
    const sameKey = qid + '\u0000' + c.input.replace(/\s+/g, ' ').trim();
    if (inputs.has(sameKey)) { fail(c.id + ': same question and input as ' + inputs.get(sameKey)); continue; }
    inputs.set(sameKey, c.id);
    const q = qs.get(qid);
    if (!q) { fail(c.id + ': question ' + qid + ' is not in the ' + track + ' bank'); continue; }
    let r;
    try {
      r = Eng.grade(c.input, q);
    } catch (e) {
      fail(c.id + ': grade() threw ' + show(e && e.stack ? e.stack.split('\n')[0] : e));
      continue;
    }
    graded++;
    const ok = !!(r && r.ok);
    if (c.expect === 'accept') accepts++;
    if (ok && c.expect === 'reject') falseAccepts.push(c);
    if (!ok && c.expect === 'accept') falseRejects.push({ c, detail: r && (r.detail || r.message || r.msg) });
  }

  const newRejects = falseRejects.filter(({ c }) => !knownSet.has(c.id));
  const rejectIds = new Set(falseRejects.map(({ c }) => c.id));
  const nowPass = known.filter((id) => seen.has(id) && !rejectIds.has(id));
  const noCase = known.filter((id) => !seen.has(id));

  console.log('  cases ' + graded + ' (' + accepts + ' accept, ' + (graded - accepts) + ' reject)'
    + '  false accepts ' + falseAccepts.length
    + '  false rejects ' + falseRejects.length
    + ' (' + (falseRejects.length - newRejects.length) + ' in baseline, ' + newRejects.length + ' new)');
  for (const c of falseAccepts) {
    fail('false accept ' + c.id + ': ' + show(c.input) + (c.reason ? '  -- ' + c.reason : ''));
  }
  for (const { c, detail } of newRejects) {
    fail('false reject ' + c.id + ' (not in tests/redteam_baseline.json): ' + show(c.input)
      + (c.reason ? '  -- ' + c.reason : '') + (detail ? '\n         grader: ' + show(detail) : ''));
  }
  for (const id of noCase) fail('tests/redteam_baseline.json: ' + track + ' id ' + id + ' has no case in ' + file);
  const floor = counts[track];
  const got = { accept: accepts, reject: graded - accepts };
  if (!floor || typeof floor !== 'object') {
    fail('tests/redteam_baseline.json: counts.' + track + ' is missing; add {"accept": ' + got.accept
      + ', "reject": ' + got.reject + '}');
  } else {
    for (const kind of ['accept', 'reject']) {
      const want = floor[kind];
      if (!Number.isInteger(want) || want < 0) {
        fail('tests/redteam_baseline.json: counts.' + track + '.' + kind + ' must be a whole number');
      } else if (got[kind] < want) {
        fail(track + ': ' + got[kind] + ' ' + kind + ' cases graded, below the floor of ' + want
          + ' in tests/redteam_baseline.json counts (cases dropped or relabelled?)');
      } else if (got[kind] > want) {
        warn(track + ': ' + got[kind] + ' ' + kind + ' cases graded, above the floor of ' + want
          + '; raise counts.' + track + '.' + kind + ' in tests/redteam_baseline.json to ' + got[kind]);
      }
    }
  }
  if (nowPass.length) {
    warn(nowPass.length + ' baseline false reject(s) now pass; remove them from tests/redteam_baseline.json: '
      + nowPass.join(' '));
  }
  if (VERBOSE) {
    for (const { c, detail } of falseRejects) {
      if (knownSet.has(c.id)) console.log('  known false reject ' + c.id + ': ' + show(c.input) + (detail ? ' -> ' + show(detail) : ''));
    }
  }
}

console.log('\nredteam: ' + (failures ? failures + ' failure(s)' : 'OK') + (warnings ? ', ' + warnings + ' warning(s)' : ''));
process.exit(failures ? 1 : 0);
