/**
 * The JavaScript cells of a book as the page runs them: src/js-worker.js in a fresh worker, `preview`
 * (READER.md R85). tests/book_gate.py sends a JSON list of programs on stdin and gets a list of
 * { stdout, error } back, in order.
 */
import fs from 'fs';
import path from 'path';
import { MessageChannel, Worker } from 'worker_threads';
import { GRADE_HELPERS, REPO } from './template_extract.mjs';
import { inTurns } from './js_run.mjs';

const lf = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n?/g, '\n');
const boot = lf(path.join(REPO, 'src', 'js-worker.js')).replace('/*@GRADE_HELPERS*/', () => lf(GRADE_HELPERS));
const run = (code) => new Promise((resolve) => {
  const w = new Worker(boot, { eval: true, stdout: true, stderr: true }), ch = new MessageChannel();
  const done = (r) => { clearTimeout(timer); ch.port1.close(); w.terminate(); resolve({ stdout: r.stdout || '', error: r.error || '' }); };
  const timer = setTimeout(() => done({ error: 'no end after 8 s' }), 8000);
  ch.port1.on('message', (d) => { if (d && d.kind === 'started') ch.port1.postMessage('go'); if (d && d.kind === 'result') done(d); });
  w.on('error', (e) => done({ error: String(e) }));
  w.postMessage({ kind: 'preview', port: ch.port2, userCode: code, setup: '', read: null }, [ch.port2]);
});
process.stdout.write(JSON.stringify(await inTurns(JSON.parse(fs.readFileSync(0, 'utf8')), run)));
