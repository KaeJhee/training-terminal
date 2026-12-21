#!/usr/bin/env node
/**
 * engine_regress cases of the v4.5 Phase A HIP guard regression tests (the
 * rest are in tests/hip_guards.py). Each case runs engine_regress from a
 * throwaway copy of the working tree under .tmp/hip_guards/ (git ignores
 * it); nothing in the checkout changes.
 *
 *   PLAYWRIGHT_MODULE=/path/to/playwright/index.js \
 *     node tests/hip_guards_browser.mjs http://127.0.0.1:8841/ [--keep]
 *
 * The URL must serve this checkout's root (the copies are loaded from
 * <URL>.tmp/hip_guards/<name>/).
 *   hip_one   one hip question (no HipEngine): engine_regress runs to its
 *             summary, both "no answer key is a meta-command" rows pass (they
 *             threw a TypeError on a track missing from a pinned map), and
 *             the #7 note names the bank size, not cuda.
 *   final_er  tests/hip_bank.json final=true with the empty bank (`{}` in the
 *             copy, built and loaded from <URL>.tmp/hip_guards/final_er/): #8
 *             fails, and nothing else does.
 * Exit 0 when both behave, 1 otherwise.
 */
import fs from 'fs';
import path from 'path';
import { spawnSync, execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WORK = path.join(REPO, '.tmp', 'hip_guards');
const TEMPLATE = path.join('src', 'index.template.html');
const TIERS = ['introductory', 'amateur', 'intermediate', 'experienced', 'master'];
const url = (process.argv[2] || '').replace(/\/?$/, '/');
const KEEP = process.argv.includes('--keep');
if (!/^https?:\/\//.test(url)) { console.error('usage: node tests/hip_guards_browser.mjs <URL of this checkout> [--keep]'); process.exit(2); }
if (!process.env.PLAYWRIGHT_MODULE) { console.error('PLAYWRIGHT_MODULE is not set (as for engine_regress)'); process.exit(2); }

let failures = 0;
const check = (ok, label, detail) => {
  if (ok) console.log('PASS  ' + label);
  else { failures++; console.log('FAIL  ' + label + (detail ? '\n      ' + detail : '')); }
};
const tail = (out, n = 8) => out.trim().split('\n').slice(-n).join(' | ');

/** A fresh copy of the working tree (tracked and new unignored files). */
function makeCopy(name) {
  const dest = path.join(WORK, name);
  fs.rmSync(dest, { recursive: true, force: true });
  const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: REPO })
    .toString('utf8').split('\0').filter(Boolean);
  for (const rel of files) {
    const src = path.join(REPO, rel);
    if (!fs.existsSync(src) || !fs.statSync(src).isFile()) continue;
    fs.mkdirSync(path.dirname(path.join(dest, rel)), { recursive: true });
    fs.copyFileSync(src, path.join(dest, rel));
  }
  // The tree's switch says final (Checkpoint B); a copy starts partial.
  const sw = path.join(dest, 'tests', 'hip_bank.json');
  fs.writeFileSync(sw, JSON.stringify({ ...JSON.parse(fs.readFileSync(sw, 'utf8')), final: false }, null, 2) + '\n');
  // Both copies replace the hip bank, so the lessons' links to its questions
  // would not resolve and build.py would refuse them: plain text instead.
  const md = path.join(dest, 'src', 'content', 'hip');
  for (const f of fs.readdirSync(md)) {
    const t = fs.readFileSync(path.join(md, f), 'utf8');
    fs.writeFileSync(path.join(md, f), t.replace(/<<qid:(hip_[a-z0-9_]+)>>/g, '$1'));
  }
  return dest;
}

function block(text, track) {
  const b = '/* ' + track.toUpperCase() + '_QUESTIONS_BEGIN */', e = '/* ' + track.toUpperCase() + '_QUESTIONS_END */';
  return [text.indexOf(b) + b.length, text.indexOf(e)];
}
const loadBank = (text, track) => { const [i, j] = block(text, track); return JSON.parse('{' + text.slice(i, j).trim().replace(/,$/, '') + '}')[track]; };
const storeBank = (text, track, bank) => {
  const [i, j] = block(text, track);
  return text.slice(0, i) + '\n    ' + JSON.stringify({ [track]: bank }, null, 1).slice(1, -1).trim() + ',\n    ' + text.slice(j);
};

/** One hip question (a cuda question renamed, with hip fields). */
function oneHipQuestion(text) {
  const q = JSON.parse(JSON.stringify(loadBank(text, 'cuda').introductory[0]));
  Object.assign(q, { id: 'hip_intro_01', tags: ['kernels'], hip_specific: false });
  q.hints = [q.hints[0].slice(0, 110), q.hints[1].slice(0, 200), q.hints[2].slice(0, 250)];
  q.assertion.structure = '__global__ void fill_hip(float* out, int n) {}';
  q.assertion.structure_alts = [];
  q.qa = { accept: ['__global__ void fill_hip(float* out, int n) {}'], reject: [] };
  const bank = Object.fromEntries(TIERS.map((t) => [t, []]));
  bank.introductory = [q];
  return storeBank(text, 'hip', bank);
}

function run(cwd, cmd, args, env = {}) {
  const e = { ...process.env, ...env };
  delete e.HIP_BANK_FINAL;
  const r = spawnSync(cmd, args, { cwd, env: e, encoding: 'utf8', timeout: 900000, maxBuffer: 64 * 1024 * 1024 });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
}

try {
  {
    const root = makeCopy('hip_one');
    const tp = path.join(root, TEMPLATE);
    fs.writeFileSync(tp, oneHipQuestion(fs.readFileSync(tp, 'utf8')));
    const b = run(root, process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'), ['build.py']);
    check(b.code === 0, 'the one-question copy builds', tail(b.out));
    const { out } = run(root, 'node', ['tests/engine_regress.mjs', url + '.tmp/hip_guards/hip_one/']);
    const lines = out.split('\n').map((l) => l.replace(/\r$/, ''));
    const last = lines.filter(Boolean).slice(-1)[0] || '';
    check(!out.includes("Cannot read properties of undefined (reading 'push')")
      && lines.some((l) => l.startsWith('PASS  promotion: no answer key is a meta-command'))
      && lines.some((l) => l.startsWith('PASS  v4.4.0 stats: help, palette, Tab'))
      && (last === 'ALL ENGINE REGRESSION CHECKS GREEN' || /^\d+ failure\(s\)$/.test(last)),
    'engine_regress with one hip question runs to its summary; both answer-key rows pass', tail(out, 12));
    check(out.includes('#7 the 72-character pin is for the 350-question bank (round trip ran at 301 questions'),
      'engine_regress: the #7 note names the bank size, not cuda', tail(out, 4));
    console.log('      (rows still red with one hip question, for A3 / A2: '
      + (lines.filter((l) => l.startsWith('FAIL')).map((l) => l.slice(6, 90)).join(' ; ') || 'none') + ')');
  }
  {
    const root = makeCopy('final_er');
    // `{}` whatever the tree holds (lane A2 adds a five-question stub), built
    // and served from the copy, so the page and the tests see the same bank.
    const tp = path.join(root, TEMPLATE);
    fs.writeFileSync(tp, storeBank(fs.readFileSync(tp, 'utf8'), 'hip', {}));
    const b = run(root, process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'), ['build.py']);
    check(b.code === 0, 'the empty-bank copy builds', tail(b.out));
    const sw = path.join(root, 'tests', 'hip_bank.json');
    fs.writeFileSync(sw, JSON.stringify({ ...JSON.parse(fs.readFileSync(sw, 'utf8')), final: true }, null, 2) + '\n');
    const { code, out } = run(root, 'node', ['tests/engine_regress.mjs', url + '.tmp/hip_guards/final_er/']);
    const fails = out.split('\n').filter((l) => l.startsWith('FAIL'));
    check(code === 1 && fails.length === 2 && fails.some((l) => l.includes('#8')) && fails.some((l) => l.includes('v4.5 Checkpoint B:'))
      && out.includes('says the hip bank is final, but it holds 0/0/0/0/0'),
    'engine_regress: #8 and the bank-size row fail, and only they, once the bank is final but incomplete', fails.join(' | ') || tail(out));
  }
} finally {
  if (!KEEP) fs.rmSync(WORK, { recursive: true, force: true });
}
console.log(failures ? '\nhip_guards_browser: ' + failures + ' failure(s)' : '\nhip_guards_browser: ALL GREEN');
process.exit(failures ? 1 : 0);
