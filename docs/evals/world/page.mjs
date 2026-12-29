/**
 * The programs of cells/*.md in the page's own Python and SQLite.
 *
 *   python docs/evals/world/check.py --programs FILE
 *   PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node docs/evals/world/page.mjs FILE
 *
 * check.py runs every example, start, key, right and wrong answer, planted mistake and check of a step in the Python and the SQLite of
 * this computer, and compares them with the text. This script gives the same programs to the page (`BookHost.run`, as a cell does, with
 * the files and tables of the course laid out before each) and wants the same output and the same error. Where the book shows an output,
 * the page is compared with that too. CHANNEL=msedge takes an installed browser. Exit 0 when nothing differs.
 */
import fs from 'fs';
import { pathToFileURL } from 'url';
import { bookSite } from '../../../tests/lib/book_site.mjs';

const pw = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const programs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const site = await bookSite({ content: 'src/content' });
const browser = await (pw.chromium || pw.default.chromium).launch(process.env.CHANNEL ? { channel: process.env.CHANNEL } : {});
const page = await (await browser.newContext({ serviceWorkers: 'block' })).newPage();
await page.addInitScript(() => sessionStorage.setItem('ghost.booted', '1'));
await page.goto(site.url);
await page.waitForFunction(() => window.__ghost && window.__ghost.BookHost && !window.__ghost.app._busy, null, { timeout: 60000 });

/** Runs one program and gives {out, error} in the words of the page. */
const run = (p) => page.evaluate(async ({ lang, code, first }) => {
  if (first) window.__book = await (await fetch('books/book-evals.json')).json();
  const b = window.__book, r = await window.__ghost.BookHost.run(lang, code, () => true, lang === 'sql' ? b.world : b.setup);
  const shown = (v) => (v === null ? 'NULL' : String(v));
  return { lost: !!(r.lost || r.aborted), out: r.sets ? r.sets.flatMap((s) => s.rows.map((x) => x.map(shown).join(' | '))).join('\n') : String(r.stdout || ''), error: String(r.error || '') };
}, p);

const trim = (text) => text.replace(/[ \t]+$/gm, '').replace(/\n+$/, '');
/** The line that names the error (`message` in src/book-reader.js). A program without an end is stopped sooner in the page than here. */
const message = (lang, error) => { if (/^(?:Execution timed out|query stopped) after |^no end|^interrupted$/.test(error)) return 'no end'; const lines = error.split('\n').map((x) => x.trim()).filter(Boolean);
  return (lang === 'python' && lines.find((x) => /^[\w.]+(?:Error|Exception|Interrupt|Exit)(?::|$)/.test(x))) || lines[lang === 'python' ? lines.length - 1 : 0] || ''; };
const versions = { python: (await run({ lang: 'python', code: 'import sys, sqlite3\nprint(sys.version.split()[0], "with SQLite", sqlite3.sqlite_version)', first: true })).out.trim(),
  sql: (await run({ lang: 'sql', code: 'SELECT sqlite_version()' })).out };
console.log(`page: Python ${versions.python}; SQL cells SQLite ${versions.sql}`);
let bad = 0, slowest = [0, ''], stops = 0, book = 0;
const count = {};
for (const p of programs) {
  const t0 = Date.now(), r = await run(p), ms = Date.now() - t0, said = message(p.lang, r.error);
  if (ms > slowest[0]) slowest = [ms, p.name];
  count[p.lang] = (count[p.lang] || 0) + 1;
  stops += !!r.error;
  book += p.want !== null;
  const why = r.lost ? 'did not run' : said !== message(p.lang, p.error) ? `error: ${JSON.stringify(said)}, here ${JSON.stringify(p.error)}`
    : !(p.lang === 'sql' && r.error) && trim(r.out) !== trim(p.out) ? `output: ${JSON.stringify(r.out)}, here ${JSON.stringify(p.out)}`
    : p.want !== null && trim(r.out) !== trim(p.want) ? `output: ${JSON.stringify(r.out)}, the book says ${JSON.stringify(p.want)}` : '';
  if (why) { bad += 1; console.log(`DIFFERENT ${p.lang} ${p.name}: ${why.slice(0, 700)}`); }
}
console.log(`${Object.entries(count).map(([lang, n]) => `${n} ${lang}`).join(', ')} programs in the page: ${book} beside an output of the book, ${stops} that stop, ${bad} differences; the slowest took ${slowest[0]} ms (${slowest[1]})`);
await browser.close();
await site.close();
process.exit(bad || !programs.length ? 1 : 0);
