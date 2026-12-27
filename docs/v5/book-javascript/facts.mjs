// Runs each program of a facts file in the worker of the page and compares what it prints, or the kind of its error.
// Usage: node docs/v5/book-javascript/facts.mjs REPO FACTS   ("=== name :: line|line|!!ErrorKind", then the program)
import fs from 'fs'; import { pathToFileURL } from 'url'; import { MessageChannel, Worker } from 'worker_threads';
const R = process.argv[2];
const { GRADE_HELPERS } = await import(pathToFileURL(R + '/tests/lib/template_extract.mjs'));
const boot = fs.readFileSync(R + '/src/js-worker.js', 'utf8').replace('/*@GRADE_HELPERS*/', () => fs.readFileSync(GRADE_HELPERS, 'utf8'));
const run = (code) => new Promise((res) => { const w = new Worker(boot, { eval: true, stdout: true, stderr: true }), ch = new MessageChannel();
  const t = setTimeout(() => { w.terminate(); ch.port1.close(); res({ error: 'TIMEOUT' }); }, 3000);
  ch.port1.on('message', (d) => { if (d.kind === 'result') { clearTimeout(t); w.terminate(); ch.port1.close(); res(d); } });
  w.postMessage({ kind: 'preview', port: ch.port2, userCode: code, setup: '', read: null }, [ch.port2]); });
const AF = (async () => {}).constructor;
let bad = 0, all = 0;
for (const p of fs.readFileSync(process.argv[3], 'utf8').split(/^=== /m).slice(1)) {
  const nl = p.indexOf('\n'), [name, want] = p.slice(0, nl).split(' :: '), code = p.slice(nl + 1);
  const r = await run(code), exp = want.trim().split('|'), err = exp.at(-1).startsWith('!!') ? exp.pop().slice(2) : '';
  const out = (r.stdout || '').replace(/\n$/, ''); let kind = '';
  if (r.error === 'TIMEOUT') kind = 'TIMEOUT'; else if (r.error) { const log = console.log; console.log = () => {}; try { await new AF(code)(); } catch (e) { kind = e.name; } console.log = log; }
  const ok = out === exp.join('\n') && kind === err; all++; if (!ok) { bad++; console.log('BAD', name, JSON.stringify(out), kind, r.error || ''); }
}
console.log(`${all} facts, ${bad} bad`); process.exit(bad ? 1 : 0);
