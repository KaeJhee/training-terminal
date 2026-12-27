#!/usr/bin/env node
/**
 * What a core prompt asks for and the result cannot show (src/content/asks/<track>.json), and the coach rows of the
 * tracks whose engines need the page. Every row goes through the engine of the page, as Submit does:
 *
 *   keys      the answer key of each Python, SQL and JavaScript question is right
 *   accepted  other good answers of tests/coach_rows/asks.json are right
 *   refused   an answer that gets the result in another way is refused, with a reply that begins like this
 *   coach     the Python, SQL, JavaScript and Rust rows of tests/coach_rows/core.json are refused and get their text
 *   note      a JavaScript line without const or let is right, and says so (item 16 of docs/v5/LEFTOVERS.md)
 *   used      every rule refuses at least one row
 *
 *   PLAYWRIGHT_MODULE=… node tests/asks.mjs http://127.0.0.1:8765/     needs jsDelivr, for Pyodide and sql.js
 */
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { REPO } from './lib/template_extract.mjs';

const url = process.argv[2], read = (...p) => JSON.parse(fs.readFileSync(path.join(REPO, ...p), 'utf8'));
if (!url || !process.env.PLAYWRIGHT_MODULE) { console.log('usage: PLAYWRIGHT_MODULE=… node tests/asks.mjs http://127.0.0.1:8765/'); process.exit(2); }
const pw = await import(pathToFileURL(path.resolve(process.env.PLAYWRIGHT_MODULE)).href), browser = await (pw.chromium || pw.default.chromium).launch();
const rows = read('tests', 'coach_rows', 'asks.json'), coach = read('tests', 'coach_rows', 'core.json').refused.filter(([id]) => /^(py|sql|js|rs)_/.test(id));
let bad = [];
try {
  const p = await (await browser.newContext({ serviceWorkers: 'block' })).newPage();
  await p.goto(url);
  await p.waitForFunction(() => window.__ghost && window.__ghost.app && window.CONTENT_BUNDLE);
  bad = await p.evaluate(async ({ rows, coach, js }) => {
    const { app, QUESTIONS, GuidedEngine } = window.__ghost, by = {}, out = [], replies = new Set();
    for (const [t, tiers] of Object.entries(QUESTIONS)) for (const q of Object.values(tiers).flat()) by[q.id] = [t, q];
    const grade = (id, code) => app._engineFor(by[id][0]).evaluate(code, by[id][1]);
    const say = (id, code, r) => GuidedEngine._coach({ coach: (window.CONTENT_BUNDLE[by[id][0]].coach || {})[id] }, code) || String(r.detail || '');
    const keys = Object.entries(by).filter(([, [t]]) => /^(python|sql|javascript)$/.test(t)).map(([id, [, q]]) => [id, js[id] || q.fallback_expected || q.expected_query]);
    for (const [id, code] of [...keys, ...rows.accepted]) {
      const r = await grade(id, code);
      if (!r.ok || r.degraded) out.push(`[accepted] ${id}: ${JSON.stringify(code)} gets ${JSON.stringify(r.detail || 'a degraded pass')}`);
    }
    for (const [id, code, want] of [...rows.refused, ...coach]) {
      const r = await grade(id, code), got = r.ok ? '(right)' : say(id, code, r);
      if (r.ok || (want && !got.startsWith(want))) out.push(`[refused] ${id}: ${JSON.stringify(code)} gets ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
      replies.add(id);
    }
    for (const t of ['python', 'sql', 'javascript']) for (const id of Object.keys(window.CONTENT_BUNDLE[t].asks)) if (!replies.has(id)) out.push(`[used] no row is refused by the rule of ${id}`);
    for (const [code, want] of [['open_jobs = 7', true], ['const open_jobs = 7', false], ['let open_jobs = 7;', false]]) {
      const r = await grade('js_intro_02', code);
      if (!r.ok || !!r.note !== want) out.push(`[note] ${code}: ${JSON.stringify(r)}`);
    }
    return out;
  }, { rows, coach, js: read('tests', 'js_solutions.json') });
} finally { await browser.close(); }
bad.forEach((b) => console.log('FAIL ' + b));
console.log(`asks: 150 keys, ${rows.accepted.length} other good answers, ${rows.refused.length} refused, ${coach.length} coach rows: ${bad.length ? bad.length + ' PROBLEMS' : 'ok'}`);
process.exit(bad.length ? 1 : 0);
