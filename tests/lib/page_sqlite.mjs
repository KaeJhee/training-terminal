/**
 * The page's own SQLite (vendor/sql.js) for the Python tests: tests/page_sqlite.py writes one JSON request a
 * line and reads one JSON answer a line. {db, sql, all} runs one statement, or with `all` a whole script;
 * {db, sql, many} runs a statement once for each list of values; {db, close} forgets a database and has no answer; {version} asks which SQLite this is.
 */
import path from 'path';
import readline from 'readline';
import { createRequire } from 'module';
import { REPO } from './template_extract.mjs';

const dir = path.join(REPO, 'vendor', 'sql.js');
console.warn = () => {};        // sql.js names its legacy functions there
const SQL = await createRequire(import.meta.url)(path.join(dir, 'sql-wasm.js'))({ locateFile: (f) => path.join(dir, f) });
const open = new Map();
const plain = (v) => v instanceof Uint8Array ? { blob: Buffer.from(v).toString('hex') } : v;

function answer({ db: id, sql, all, many, close, version }) {
  if (version) return { version: new SQL.Database().exec('SELECT sqlite_version()')[0].values[0][0] };
  if (close) { open.get(id)?.close(); open.delete(id); return null; }
  if (!open.has(id)) open.set(id, new SQL.Database());
  const db = open.get(id);
  if (all) { db.exec(sql); return {}; }
  // As in Python: nothing but a comment gives nothing, and a second statement is an error, not silence.
  const it = db.iterateStatements(sql), rows = [], first = it.next();
  if (first.done) return { cols: [], rows };
  if (it.getRemainingSQL().replace(/--[^\n]*|\/\*[^]*?\*\/|[\s;]/g, '')) throw new Error('You can only execute one statement at a time.');
  const st = first.value;
  try {
    if (many) { many.forEach((v) => st.run(v)); return {}; }
    const cols = st.getColumnNames();
    while (st.step()) rows.push(st.get().map(plain));
    return { cols, rows };
  } finally { it.next(); }      // frees the statement and the text
}
for await (const line of readline.createInterface({ input: process.stdin })) {
  let out;
  try { out = answer(JSON.parse(line)); } catch (e) { out = { error: String((e && e.message) || e) }; }
  if (out) process.stdout.write(JSON.stringify(out) + '\n');
}
