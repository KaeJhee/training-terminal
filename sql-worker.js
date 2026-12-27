/* sql.js runs in this worker so a runaway query (a recursive CTE with no
   stop condition, a huge cross join) can be killed from the page with
   worker.terminate(). SQLite has no cooperative cancel inside one exec().

   The page posts {id, kind, ...}; this file replies {id, kind, ...}.
   Every query runs against a freshly rebuilt database, so DML in one answer
   cannot leak into the next, and the expected query runs on a clean copy too.
   Results are returned raw; the page compares them. */
(function () {
  'use strict';

  /* sql.js 1.16+ warns on EVERY call to a legacy extension function (sqrt,
     power, median, ...). Legacy mode stays on so results do not change
     (native log() would mean log10), but one console.warn per row made a
     100k-row sqrt() query ~100x slower. Show each distinct warning once. */
  const consoleWarn = console.warn.bind(console);
  const legacySeen = new Set();
  console.warn = function (first, ...rest) {
    if (typeof first === 'string' && first.startsWith('sql.js: legacy function ')) {
      if (legacySeen.has(first)) return;
      legacySeen.add(first);
    }
    return consoleWarn(first, ...rest);
  };

  let SQL = null;
  let db = null;
  let schema = '';
  let seed = '';

  function rebuild() {
    if (db) { try { db.close(); } catch (_) {} }
    db = new SQL.Database();
    db.run(schema);
    db.run(seed);
  }

  function execAll(query) {
    return db.exec(String(query)).map(r => ({ columns: r.columns, values: r.values }));
  }

  function tableNames() {
    const r = db.exec("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name");
    return r.length ? r[0].values.map(v => v[0]) : [];
  }

  function errText(e) { return String((e && e.message) || e); }

  async function handle(msg) {
    const id = msg.id;
    const reply = (body) => self.postMessage(Object.assign({ id }, body));
    try {
      if (msg.kind === 'init') {
        if (!SQL) {
          importScripts(msg.scriptUrl);
          SQL = await initSqlJs({ locateFile: f => msg.baseUrl + f });
        }
        schema = String(msg.schema || '');
        seed = String(msg.seed || '');
        rebuild();
        reply({ kind: 'ready' });
        return;
      }
      if (!SQL) { reply({ kind: 'error', detail: 'SQL engine is not initialized.' }); return; }

      if (msg.kind === 'exec') {
        rebuild();
        if (msg.world) db.exec(msg.world);      // the tables of the SQL book (docs/v5/READER.md R85)
        try { reply({ kind: 'result', sets: execAll(msg.query) }); }
        catch (e) { reply({ kind: 'result', error: errText(e) }); }
        return;
      }
      if (msg.kind === 'evaluate') {
        rebuild();
        let user;
        try { user = execAll(msg.query); }
        catch (e) { reply({ kind: 'result', userError: errText(e) }); return; }
        rebuild();
        let expected;
        try { expected = execAll(msg.expected); }
        catch (e) { reply({ kind: 'result', expectedError: errText(e) }); return; }
        reply({ kind: 'result', user, expected });
        return;
      }
      if (msg.kind === 'tables') {
        rebuild();
        reply({ kind: 'result', tables: tableNames() });
        return;
      }
      if (msg.kind === 'describe') {
        // One rebuild, then validate the name against the real table list
        // (PRAGMA does not take bound parameters).
        rebuild();
        const name = String(msg.table || '');
        const match = tableNames().find(t => t.toLowerCase() === name.toLowerCase());
        if (!match) { reply({ kind: 'result', error: 'No such table: ' + name }); return; }
        const r = db.exec('PRAGMA table_info("' + match.replace(/"/g, '""') + '")');
        if (!r.length) { reply({ kind: 'result', error: 'No such table: ' + name }); return; }
        // columns: cid, name, type, notnull, dflt_value, pk
        reply({
          kind: 'result',
          columns: r[0].values.map(row => ({ name: row[1], type: row[2], notnull: !!row[3], pk: !!row[5] })),
        });
        return;
      }
      reply({ kind: 'error', detail: 'Unknown worker message.' });
    } catch (e) {
      reply({ kind: 'error', detail: errText(e) });
    }
  }

  self.onmessage = (event) => { handle(event.data || {}); };
})();
