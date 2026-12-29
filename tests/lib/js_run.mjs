/**
 * Runs learner JavaScript as the page does: src/js-worker.js in a fresh worker, then the page's own
 * `jsReadFor` and `gradeJsResult`, both read from the template. Used by tests/beginner_javascript.mjs.
 *   const grade = jsGrader();  await grade(code, { setup, assertion })  ->  { ok, detail }
 */
import fs from 'fs';
import path from 'path';
import { MessageChannel, Worker } from 'worker_threads';
import { GRADE_HELPERS, REPO, readTemplate } from './template_extract.mjs';

const lf = (s) => s.replace(/\r\n?/g, '\n');

export function jsGrader(tpl = readTemplate()) {
  const helpers = lf(fs.readFileSync(GRADE_HELPERS, 'utf8'));
  const worker = lf(fs.readFileSync(path.join(REPO, 'src', 'js-worker.js'), 'utf8'));
  if (!worker.includes('/*@GRADE_HELPERS*/')) throw new Error('src/js-worker.js has no place for the grade helpers');
  const boot = worker.replace('/*@GRADE_HELPERS*/', () => helpers);
  const source = ['jsFmtNum', 'jsApproxScalar', 'jsApproxArray', 'jsReadFor', 'gradeJsResult'].map((name) => {
    const at = tpl.indexOf(`\n  function ${name}(`), end = tpl.indexOf('\n  }\n', at);
    if (at < 0 || end < 0) throw new Error(`function ${name} not found in the template`);
    return tpl.slice(at, end + 5);
  }).join('\n');
  // eslint-disable-next-line no-new-func
  const page = new Function(helpers + '\n' + source + '\nreturn { jsReadFor, gradeJsResult };')();
  return (code, q) => new Promise((resolve) => {
    const w = new Worker(boot, { eval: true, stdout: true, stderr: true }), ch = new MessageChannel();
    const done = (r) => { clearTimeout(timer); ch.port1.close(); w.terminate(); resolve(r); };
    const timer = setTimeout(() => done({ ok: false, detail: 'no end' }), 8000);
    ch.port1.on('message', (d) => { if (d && d.kind === 'started') ch.port1.postMessage('go'); if (d && d.kind === 'result') done(page.gradeJsResult(q.assertion, d)); });
    w.on('error', (e) => done({ ok: false, detail: String(e) }));
    w.postMessage({ kind: 'evaluate', port: ch.port2, userCode: code, setup: q.setup || '', read: page.jsReadFor(q.assertion) }, [ch.port2]);
  });
}

/** `f` over `list`, eight at a time, results in order. */
export async function inTurns(list, f, wide = 8) {
  const out = new Array(list.length);
  let next = 0;
  await Promise.all(Array.from({ length: wide }, async () => { while (next < list.length) { const i = next++; out[i] = await f(list[i], i); } }));
  return out;
}
