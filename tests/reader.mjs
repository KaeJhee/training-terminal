/**
 * The book reader in a browser: T1-T8 and T11-T19 of docs/v5/READER.md section 9, on the fixture
 * book. The shipped page shows nothing of a book until one is `final`, so the pages here come from
 * tests/lib/book_site.mjs, which switches the C++ book on; one part checks the shipped page itself.
 *
 *   PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tests/reader.mjs [T3 T7 ...]
 *
 * Needs Python, as build.py does. It runs its own server. Exit 0 when every check is green.
 */
import fs from 'fs';
import { pathToFileURL } from 'url';
import { begSeed } from './lib/beg_seed.mjs';
import { bookSite } from './lib/book_site.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const only = process.argv.slice(2);
const site = await bookSite(), begSite = await bookSite({ beg: ['cpp'] });
site.files.set('/shipped.html', fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'));
const BEG = 'beg.variables', WALL = 15000;
const browser = await chromium.launch();
let failed = 0, passed = 0;
const errors = [];
function check(ok, name, detail) {
  if (ok) { passed++; return; }
  failed++;
  console.log('FAIL ' + name + (detail === undefined ? '' : '\n     ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 700)));
}
async function part(id, title, fn) {
  if (only.length && !only.includes(id)) return;
  const before = failed;
  try { await fn(); } catch (e) { check(false, `${id} stopped`, String(e.stack || e).slice(0, 900)); }
  for (const s of [site, begSite]) { s.fail.clear(); s.wait.clear(); s.type.clear(); }   // a part that stopped leaves nothing to the next
  console.log(`${failed === before ? 'PASS' : 'FAIL'} ${id} ${title}`);
}

/* ---------- a page and what a person does on it ---------- */
async function visit({ hash = '', motion = 'off', store = {}, at = site, file = '', seed = true, wait = true, boot = false, ...ctx } = {}) {
  const c = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block', ...ctx });
  if (seed) await c.addInitScript(begSeed);
  // `boot`: a first visit, which plays the boot animation.
  if (!boot) await c.addInitScript(() => { try { sessionStorage.setItem('ghost.booted', '1'); } catch (_) {} });
  await c.addInitScript((s) => {
    if (location.protocol !== 'http:' || sessionStorage.getItem('t.stored')) return;
    sessionStorage.setItem('t.stored', '1');
    Object.entries(s).forEach(([k, v]) => { if (localStorage.getItem(k) === null) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); });
  }, { 'ghost.motion': motion, ...store });
  await c.addInitScript(() => {
    window.__said = []; window.__csp = [];
    document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI));
    document.addEventListener('DOMContentLoaded', () => document.getElementById('sr-live') && new MutationObserver(() => { const t = document.getElementById('sr-live').textContent; if (t) window.__said.push(t); }).observe(document.getElementById('sr-live'), { childList: true, characterData: true, subtree: true }));
  });
  const p = await c.newPage();
  p.on('pageerror', (e) => errors.push(e.message + ' ' + String(e.stack).slice(0, 300)));
  await p.goto(at.url + file + hash);
  if (wait) await ready(p);
  return p;
}
const ready = (p) => p.waitForFunction(() => window.__ghost && window.BEGINNER_BUNDLE && !window.__ghost.app._busy && window.CONTENT_BUNDLE !== null && document.querySelector('.xterm-helper-textarea'), null, { timeout: WALL });
const idle = (p) => p.waitForFunction(() => !window.__ghost.app._busy, null, { timeout: 60000 });
async function line(p, text) { await p.evaluate(() => window.__ghost.app.term.focus()); await p.keyboard.type(text); await p.keyboard.press('Enter'); await p.waitForTimeout(40); await idle(p); }
const shown = (p) => p.waitForFunction(() => { const h = document.querySelector('#reader .rd-page h1'); return h && h.textContent; }, null, { timeout: WALL }).then((h) => h.jsonValue());
const gone = (p) => p.waitForFunction(() => !document.querySelector('.reader'), null, { timeout: 3000 });
const isOpen = (p) => p.evaluate(() => !!document.getElementById('reader'));
const title = (p, want) => p.waitForFunction((w) => { const h = document.querySelector('#reader .rd-page h1'); return h && h.textContent === w; }, want, { timeout: 4000 }).then(() => true, () => false);
const screen = (p) => p.evaluate(() => new Promise((ok) => window.__ghost.app.term.write('', () => {
  const b = window.__ghost.app.term.buffer.active, out = [];
  for (let i = 0; i < b.length; i++) { const l = b.getLine(i), s = l.translateToString(true); if (l.isWrapped && out.length) out[out.length - 1] += s; else out.push(s); }
  ok(out.join('\n').trimEnd());
})));
const flat = (s) => s.replace(/\s+/g, ' ');
const app = (p, fn, arg) => p.evaluate(`(${fn})(window.__ghost.app, window.__ghost, ${JSON.stringify(arg === undefined ? null : arg)})`);
const record = (p, k = 'ghost.book.v1') => p.evaluate((x) => JSON.parse(localStorage.getItem(x)), k);
const focus = (p) => p.evaluate(() => { const a = document.activeElement; return a.classList.contains('xterm-helper-textarea') ? 'terminal' : a.id || a.tagName.toLowerCase() + ':' + a.textContent.trim().slice(0, 40); });
const where = (p) => p.evaluate(() => ({ hash: location.hash, state: history.state && { ...history.state } }));
const clearScreen = (p) => app(p, (a) => a.term.clear());
const enter = (p) => p.click('[data-r-go]:visible >> nth=0');
async function palette(p, text) { await p.keyboard.press('Control+k'); await p.waitForSelector('.palette-list li'); if (text) await p.keyboard.type(text); return p.$$eval('.palette-list li', (l) => l.map((x) => x.textContent)); }

/* ---------- T1 ---------- */
await part('T1', 'every way in, from GHOST> and from a track', async () => {
  let p = await visit();
  await line(p, 'book');
  check(await shown(p) === 'The C++ book' && await p.locator('.rd-toc.rd-main details').count() === 6, 'R10: a fresh profile gets the contents');
  check((await p.textContent('.rd-sum')) === '0 of 60 pages read', 'R53: the count of pages read');
  await p.click('.rd-start');
  check(await title(p, 'What a program is'), 'the contents page starts section 1.1');
  await p.keyboard.press('Escape'); await gone(p);
  await line(p, 'book cpp 1.4');
  check(await shown(p) === 'What a variable is' && await p.title() === '1.4 What a variable is, C++ book', 'R12, R38: `book cpp 1.4` and the title', await p.title());
  await p.keyboard.press('Escape'); await gone(p);
  check(!/C\+\+ book/.test(await p.title()), 'R38: the title is back');
  await line(p, 'book');
  check(await shown(p) === 'What a variable is', 'R10: `book` goes back to the last section');
  await p.keyboard.press('Escape'); await gone(p);
  for (const [words, h1] of [['book c++ 2.3', site.book.chapters[1].sections[2].title], ['book intro.division', site.book.chapters[1].sections.find((s) => s.id === 'intro.division').title]]) {
    await line(p, words);
    check(await shown(p) === h1, `R12: \`${words}\``);
    await p.keyboard.press('Escape'); await gone(p);
  }
  await line(p, 'book 9.9');
  check(await shown(p) === 'The C++ book' && /There is no section 9\.9 in this book\./.test(await p.textContent('.rd-page')), 'R12: an unknown number opens the contents and says so');
  await p.keyboard.press('Escape'); await gone(p);
  await line(p, 'book nonsense');
  check(!await isOpen(p) && /Type `book`/.test(await screen(p)), 'an unknown word prints how it is used');
  await p.keyboard.type('boo'); await p.keyboard.press('Tab');
  check(await app(p, (a) => a.inputBuffer) === 'book ', 'Tab completes `book`');
  await app(p, (a) => a._replaceBuffer('gl')); await p.keyboard.press('Tab');
  check(await app(p, (a) => a.inputBuffer) === 'glossary ', 'Tab completes `glossary`');
  await app(p, (a) => a._replaceBuffer(''));
  await clearScreen(p); await line(p, 'help');
  check(/book \[section\]/.test(await screen(p)) && /glossary \[word\]/.test(await screen(p)), '`help` names both');

  // In a track.
  await line(p, 'start cpp');
  const qid = await app(p, (a) => a.currentQ.id), home = await p.evaluate((q) => window.BEGINNER_BUNDLE.books.cpp.of[q], qid);
  check(qid === 'cpp_intro_01' && home === BEG, 'the index has a section for cpp_intro_01', { qid, home });
  check(/Read more: 1\.4 What a variable is/.test(await p.textContent('#active-question')), 'R16: the line on the question card at 1280');
  check(await p.isVisible('#btn-book'), 'R16: BOOK beside REF');
  const ledger = await p.evaluate(() => localStorage.getItem('ghost.learn.v1'));
  await clearScreen(p); await line(p, 'glossary variable');
  const text = await screen(p), rows = text.split('\n').filter((l) => l.trim()), said = await p.evaluate(() => window.__said.slice(-1)[0]);
  check(!await isOpen(p) && /labelled box/.test(flat(text)) && /Taught in 1\.4 What a variable is\./.test(flat(text)) && /Type `glossary` for the whole list\./.test(text) && rows.length >= 5 && rows.length <= 11, 'R14: `glossary variable` prints the entry', text);
  check(/^variable: /.test(said) && ledger === await p.evaluate(() => localStorage.getItem('ghost.learn.v1')), 'R14: said once, no hint recorded', said);
  await line(p, 'glossary std::move');
  check(/std::move/.test(await screen(p)), 'R14: a word with std::');
  await line(p, 'glossary zzz');
  check(/No word like that yet/.test(await screen(p)), 'R14: a word that is not there');
  await p.evaluate(() => { window.__ghost.app.shownConcepts.clear(); });
  await line(p, 'book');
  check(await shown(p) === 'What a variable is', 'R11: `book` on cpp_intro_01');
  await p.keyboard.press('Escape'); await gone(p);
  await p.click('#btn-book');
  check(await shown(p) === 'What a variable is', 'R16: the BOOK button');
  await p.keyboard.press('Escape'); await gone(p);
  await p.click('#active-question .q-card a');
  check(await shown(p) === 'What a variable is', 'R16: the line on the card');
  await p.keyboard.press('Escape'); await gone(p);
  let list = await palette(p, 'book');
  check(list.some((x) => /Book: more on this question/.test(x)) && list.some((x) => /Open the C\+\+ book/.test(x)), 'R15: the palette in a track', list);
  await p.keyboard.press('Escape');
  await palette(p, 'open the glossary'); await p.keyboard.press('Enter');
  await p.waitForSelector('#reader .rd-words a');
  check(await focus(p) === 'rd-find', 'R13: the glossary, with the focus in the search box', await focus(p));
  list = await palette(p, 'pointer');
  check(list.some((x) => /^\d\.\d+ .*pointer/i.test(x)), 'R15: with the reader open, section titles are in the palette', list.slice(0, 5));
  await p.keyboard.press('Escape');
  await palette(p, 'close the book'); await p.keyboard.press('Enter'); await gone(p);
  check(!await isOpen(p), 'R15: "Close the book"');

  // R17: a link in a lesson or cheatsheet, as build.py writes it.
  await p.evaluate(() => { const c = document.getElementById('active-question'); c.insertAdjacentHTML('beforeend', '<a class="cs-sec" id="t-link" href="#book/cpp/beg.types">1.5</a>'); });
  await p.click('#t-link');
  check(await shown(p) === 'Kinds of value', 'R17: a link in a lesson');
  await p.keyboard.press('Escape'); await gone(p);

  // R18
  await clearScreen(p);
  const miss = async () => { await p.evaluate(() => window.__ghost.app.term.focus()); await app(p, (a) => a._replaceBuffer('int x')); await p.keyboard.press('Control+Shift+Enter'); await idle(p); await p.waitForTimeout(60); return ((await screen(p)).match(/Still stuck\?/g) || []).length; };
  const counts = [await miss(), await miss(), await miss()];
  check(counts.join() === '0,1,1' && /Still stuck\? `book` opens 1\.4 What a variable is\./.test(flat(await screen(p))), 'R18: from the second miss, once', counts);
  await app(p, (a) => a._replaceBuffer(''));
  await p.context().close();

  // R16 at 768 and 375, R13 on touch.
  for (const width of [768, 375]) {
    p = await visit({ viewport: { width, height: 740 }, hasTouch: true, isMobile: true });
    await line(p, 'start cpp');
    check(await p.isVisible('#btn-book'), `R16: BOOK at ${width}`);
    check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `the action bar fits at ${width}`);
    await p.evaluate(() => document.querySelector('[data-sheet-open="question"]').click());
    await p.waitForTimeout(100);
    check(await p.isVisible('.m-sheet .q-card a'), `R16: the line in the Question sheet at ${width}`);
    await p.click('.m-sheet .q-card a');
    check(await shown(p) === 'What a variable is' && !await p.isVisible('.m-sheet'), `R16: it opens at ${width} and the sheet is closed`);
    await p.keyboard.press('Escape'); await gone(p);
    await line(p, 'glossary');
    await p.waitForSelector('#reader .rd-words a');
    if (width === 375) check(/^a:/.test(await focus(p)), 'R13: on touch the list has the focus', await focus(p));
    await p.context().close();
  }

  // R20
  for (const [hash, h1] of [['#book/cpp', 'The C++ book'], ['#book/cpp/' + BEG, 'What a variable is'], ['#glossary/cpp', 'C++ glossary'], ['#glossary/cpp/variable', 'variable'], ['#glossary/sql/input', 'input']]) {
    p = await visit({ hash });
    check(await shown(p) === h1, 'R20: a cold load of ' + hash);
    await p.context().close();
  }
  const boots = async (hash) => { const x = await visit({ hash, boot: true, motion: 'full', wait: false }); await x.waitForFunction(() => window.__ghost, null, { timeout: WALL }); const on = await x.evaluate(() => !document.getElementById('boot-overlay').hidden); await x.context().close(); return on; };
  check(await boots('') && !await boots('#book/cpp/' + BEG), 'R20: a first visit boots with the animation, but not at the address of a page');

  // The index of the page is missing, late or older than the book.
  site.fail.add('/beginner-bundle.js');
  const bare = async (hash) => { const x = await visit({ hash, wait: false }); await x.waitForFunction(() => window.__ghost && !window.__ghost.app._busy && document.querySelector('.xterm-helper-textarea'), null, { timeout: WALL }); await x.waitForTimeout(150); return x; };
  p = await bare('');
  await line(p, 'book cpp 1.4');
  check(await shown(p) === 'What a variable is' && (await where(p)).hash === '#book/cpp/' + BEG && (await where(p)).state.d === 1, 'R12: `book cpp 1.4` without the index: the book knows its sections', await where(p));
  await p.click('.rd-next a[data-r-next]'); await title(p, 'Kinds of value'); await p.goBack();
  check(await title(p, 'What a variable is') && await isOpen(p), 'R32: Back between sections without the index');
  await p.keyboard.press('Escape'); await gone(p); await line(p, 'book cpp 9.9');
  check(await shown(p) === 'The C++ book' && /There is no section 9\.9 in this book\./.test(await p.textContent('.rd-page')), 'R12: and it still says when there is none');
  await p.context().close();
  p = await bare('#book/cpp/' + BEG);
  check(await shown(p) === 'What a variable is', 'R20: an address without the index'); await p.context().close();
  site.fail.clear();
  p = await visit();
  await p.evaluate(() => { const b = window.BEGINNER_BUNDLE.books.cpp; b.sections = b.sections.filter(([id]) => id !== 'beg.types'); });
  await line(p, 'book cpp 1.4'); await title(p, 'What a variable is');
  await p.click('.rd-next a[data-r-next]'); await title(p, 'Kinds of value'); await p.click('.rd-next a[data-r-next]'); await p.waitForFunction(() => !/types/.test(location.hash)); await p.goBack();
  check(await title(p, 'Kinds of value') && await isOpen(p), 'R63: an old page with a newer book: Back to a section that its index does not have');
  await p.context().close();
  for (const hash of ['#book/cpp/beg.nothing', '#book/python/beg.variables', '#book', '#glossary/latin']) {
    p = await visit({ hash });
    await p.waitForTimeout(150);
    check(!await isOpen(p) && (await where(p)).hash === '', 'R20: an unknown address is taken away: ' + hash, await where(p));
    await p.context().close();
  }
});

await part('T1b', 'exam result (R19) and the words of the tier', async () => {
  const p = await visit({ at: begSite, seed: false });
  await p.evaluate(() => { const t = window.BEGINNER_BUNDLE.tracks.cpp, e = t.exam; t.exam = [0, 1, 2].flatMap((k) => e.map((it, i) => ({ ...it, id: 'cpp_bx_' + String(k * 12 + i + 1).padStart(2, '0'), prompt: it.prompt + ' '.repeat(k) }))); });
  await line(p, 'start cpp beginner');
  await clearScreen(p); await line(p, 'help');
  check(/book \[section\]/.test(await screen(p)) && /glossary \[word\]/.test(await screen(p)), '`help` in the tier names both');
  await line(p, 'book');
  check(!!await shown(p), '`book` works in the tier');
  await p.keyboard.press('Escape'); await gone(p);
  await line(p, 'start cpp beginner 4');
  for (let i = 0; i < 9 && /read> *$/.test(await screen(p)); i++) await line(p, '');
  await clearScreen(p);
  const item = await app(p, (a) => a.currentQ.id), stuck = [];
  for (let i = 0; i < 3; i++) { await line(p, 'zzz ' + i); stuck.push(((await screen(p)).match(/Still stuck\?/g) || []).length); }
  check(stuck.join() === '0,1,1' && /Type `show` to see the answer\. Up brings your line back\. Still stuck\? `book` opens 1\.\d+ /.test(flat(await screen(p))), 'R18: in the tier after the `show` line, from the second miss, once: ' + item, { stuck, s: flat(await screen(p)).slice(-500) });
  await line(p, 'start cpp beginner exam');
  await clearScreen(p); await line(p, 'book');
  check(!await isOpen(p) && /Not during the exam\. `exit` pauses it\./.test(await screen(p)), 'R22: `book` in the exam');
  await line(p, 'glossary variable');
  check(!/labelled box/.test(await screen(p)), 'R22: `glossary <word>` in the exam prints nothing of it');
  check(await p.evaluate(() => document.getElementById('btn-book').disabled && !document.querySelector('#active-question a')), 'R22: no way in on the page during the exam');
  await p.evaluate((b) => { location.hash = '#book/cpp/' + b; }, BEG); await p.waitForTimeout(150);
  check(!await isOpen(p) && (await where(p)).hash === '' && !(await where(p)).state, 'R22: an address typed in the exam', await where(p));
  check((await palette(p, 'book')).every((x) => !/C\+\+ book/.test(x)), 'R22: not in the palette'); await p.keyboard.press('Escape');
  await line(p, 'skip');
  for (let i = 0; i < 12; i++) await line(p, 'skip');
  await p.waitForFunction(() => window.__ghost.app.mode === 'IDLE', null, { timeout: 5000 });
  const text = flat(await screen(p)), links = await p.$$eval('#active-question a[href^="#book/cpp/"]', (l) => l.map((a) => a.textContent));
  check(/In the book: · .*`book cpp 1\.\d+`/.test(text) && links.length > 0 && /^1\.\d+ /.test(links[0]), 'R19: a failed exam names sections, as text and as links', { links, text: text.slice(-600) });
  await p.click('#active-question a[href^="#book/cpp/"]');
  check(links[0].endsWith(await shown(p)), 'R19: the link opens it');
  await p.context().close();
});

/* ---------- T2 ---------- */
await part('T2', 'refusals and the grammar', async () => {
  const p = await visit();
  const parse = (s) => p.evaluate((x) => !!window.__ghost.app._tryMetaCommand(x), s);
  await line(p, 'start cpp');
  for (const s of ['book', 'book cpp', 'book 1.4', 'book c++ 1.4', 'book cpp beg.types', 'glossary', 'glossary integer division', 'glossary std::unique_ptr']) check(await parse(s), 'R21: a command: ' + s);
  for (const s of ['book = 4', 'book cpp 1.4 now', 'book x', 'book(1)', 'book\n', 'book 1', 'glossary(x)', 'glossary = 1', 'glossary "a"', 'glossary a b c d e', 'books', 'int book;']) check(s === 'book\n' || !await parse(s), 'R21: an answer: ' + s);
  const strings = await p.evaluate(() => {
    const out = [], walk = (v) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
    Object.values(window.__ghost.QUESTIONS).forEach((t) => Object.values(t).flat().forEach((q) => walk(q.assertion || q)));
    return { n: out.length, bad: out.filter((s) => window.__ghost.BookHost.parse(s.trim())) };
  });
  check(strings.n > 1000 && !strings.bad.length, 'R21: no key of a question is a command', strings);

  // `book = 4` is graded.
  await clearScreen(p); await p.keyboard.type('book = 4'); await p.keyboard.press('Control+Shift+Enter'); await idle(p); await p.waitForTimeout(80);
  check(!await isOpen(p) && /Incorrect/.test(await screen(p)), 'R21: `book = 4` is graded');
  await app(p, (a) => a._replaceBuffer(''));

  // Busy: a click and an address while something runs.
  await app(p, (a) => { a._busy = true; });
  await p.evaluate(() => document.getElementById('btn-book').click()); await p.waitForTimeout(60);
  check(!await isOpen(p) && /still running/.test(await screen(p)), 'R22: busy, by the button');
  await p.evaluate((b) => { location.hash = '#book/cpp/' + b; }, BEG); await p.waitForTimeout(120);
  check(!await isOpen(p) && (await where(p)).hash === '', 'R22: busy, by address');
  await app(p, (a) => { a._busy = false; a.writePrompt(); });
  check(await p.evaluate(() => document.activeElement.classList.contains('xterm-helper-textarea')), 'R22: the terminal keeps the focus');

  // Sprint: by command, by Forward and by address.
  await line(p, 'book'); await shown(p); await p.goBack(); await gone(p);
  const daily = await visit();
  await line(daily, 'daily cpp'); await line(daily, 'book');
  check(!!await shown(daily), 'R22: allowed in the daily drill'); await daily.context().close();
  await line(p, 'sprint cpp');
  check(await app(p, (a) => a._sprintRunning()), 'a sprint is on');
  check(!/Read more/.test(await p.textContent('#active-question')) && await p.isDisabled('#btn-book'), 'no line on a sprint card');
  await clearScreen(p); await line(p, 'book');
  const no = /Finish or exit the sprint first\. The clock is running\./g;
  check(!await isOpen(p) && no.test(flat(await screen(p))), 'R22: `book` in a sprint');
  await p.goForward(); await p.waitForTimeout(150);
  check(!await isOpen(p) && (await where(p)).hash === '' && !(await where(p)).state && flat(await screen(p)).match(no).length === 2, 'R22: Forward in a sprint', { w: await where(p), s: await screen(p) });
  await p.evaluate(() => { location.hash = '#glossary/cpp'; }); await p.waitForTimeout(150);
  check(!await isOpen(p) && (await where(p)).hash === '' && await app(p, (a) => a._sprintRunning()), 'R22: an address in a sprint');
  for (let i = 0; i < 2; i++) { await app(p, (a) => a._replaceBuffer('x')); await p.keyboard.press('Control+Shift+Enter'); await idle(p); await p.waitForTimeout(60); }
  check(!/Still stuck/.test(await screen(p)), 'R18: not in a sprint');
  await p.context().close();
});

/* ---------- T3 ---------- */
await part('T3', 'the same question and the same text', async () => {
  const p = await visit();
  await line(p, 'start cpp');
  const buf = () => app(p, (a) => a.inputBuffer), cells = () => p.evaluate(() => [window.__ghost.app.term.cols, window.__ghost.app.term.rows].join());
  await p.keyboard.type('int bay_cou');
  const size = await cells(), before = await screen(p);
  await p.click('#btn-book'); await shown(p);
  check(await p.evaluate(() => document.getElementById('terminal-panel').closest('[inert]') !== null), 'R30: the terminal is inert');
  await p.keyboard.type('zzz');
  await p.click('.rd-next a >> nth=1'); await title(p, 'Kinds of value');
  await p.click('.rd-toc a >> nth=1'); await title(p, 'Putting words on the screen');
  await p.keyboard.press('Escape'); await gone(p);
  await p.keyboard.type('nt = 4;');
  check(await buf() === 'int bay_count = 4;' && await cells() === size, 'R30: one line, Esc', await buf());
  check(before.split('\n').slice(0, -1).join('\n') === (await screen(p)).split('\n').slice(0, before.split('\n').length - 1).join('\n'), 'R30: nothing was written on the terminal');
  await app(p, (a) => a._replaceBuffer(''));
  await p.evaluate(() => window.__ghost.app.term.focus());
  await p.keyboard.type('int a = 1;'); await p.keyboard.press('Enter'); await p.keyboard.type('int b = 2;'); await p.keyboard.press('Enter'); await p.keyboard.type('int c');
  for (const [how, leave] of [['Back', () => p.goBack()], ['the button', () => p.click('.rd-back')], ['a resize while open, Esc', async () => { await p.setViewportSize({ width: 1100, height: 700 }); await p.waitForTimeout(200); await p.keyboard.press('Escape'); }],
    ['an achievement notice, Esc', async () => { await app(p, (a, g) => g.GhostLearnUI.toast([{ label: 'First page' }])); check(await p.evaluate(() => { const r = document.getElementById('achv-toast').getBoundingClientRect(); return document.getElementById('achv-toast').contains(document.elementFromPoint(r.x + 5, r.y + 5)) || getComputedStyle(document.getElementById('achv-toast')).zIndex === '65'; }), 'the notice is above the reader'); await p.keyboard.press('Escape'); }]]) {
    await p.click('#btn-book'); await shown(p); await leave(); await gone(p); await p.waitForTimeout(120);
    await p.keyboard.type('x');
    check(await buf() === 'int a = 1;\nint b = 2;\nint cx', 'R30: three lines, ' + how, await buf());
    await p.keyboard.press('Backspace');
    if (how.startsWith('a resize')) await p.setViewportSize({ width: 1280, height: 800 });
  }
  check(await app(p, (a) => a.currentQ.id) === 'cpp_intro_01', 'R30: the same question');
  await p.context().close();
});

/* ---------- T4 ---------- */
await part('T4', 'Back, Forward, Esc, reload and addresses', async () => {
  let p = await visit();
  const deep = async () => { await line(p, 'book cpp 1.1'); await title(p, 'What a program is'); await p.click('.rd-next a[data-r-next]'); await title(p, 'Putting words on the screen'); await p.click('.rd-next a[data-r-next]'); await title(p, 'Your first program, piece by piece'); };
  await deep();
  check((await where(p)).state.d === 3 && (await where(p)).hash === '#book/cpp/beg.first-program', 'R32: three entries', await where(p));
  await p.goBack(); check(await title(p, 'Putting words on the screen'), 'R32: Back gives the second');
  await p.goBack(); check(await title(p, 'What a program is'), 'R32: then the first');
  await p.goBack(); await gone(p); check((await where(p)).hash === '', 'R32: then the question');
  await p.goForward(); check(await title(p, 'What a program is'), 'R32: Forward opens it again');
  await p.goForward(); check(await title(p, 'Putting words on the screen'), 'R32: and goes on');
  await p.goForward(); await title(p, 'Your first program, piece by piece');
  await p.keyboard.press('Escape'); await gone(p); await p.waitForTimeout(350);
  check(JSON.stringify(await where(p)) === '{"hash":"","state":null}', 'R32: Esc from the third goes back in one step', await where(p));
  await deep();
  await p.reload(); await ready(p);
  check(await title(p, 'Your first program, piece by piece') && (await where(p)).state.d === 3, 'R32: a reload stays on the page', await where(p));
  await p.keyboard.press('Escape'); await gone(p); await p.waitForTimeout(400);
  check((await where(p)).hash === '' && !await isOpen(p), 'R32: Esc after a reload', await where(p));
  await p.evaluate(() => history.back()); await p.waitForTimeout(400);
  check(!/book-reader|#book/.test(p.url()) && !(await p.$('#reader')), 'R32: Back after that does not open the book', p.url());
  await p.context().close();

  p = await visit({ hash: '#book/cpp/' + BEG });
  await shown(p);
  check((await where(p)).state.d === 0, 'R33: a cold start has d 0');
  await p.keyboard.press('Escape'); await gone(p); await p.waitForTimeout(350);
  check(p.url() === site.url && /GHOST>/.test(await screen(p)) && await focus(p) === 'terminal', 'R33: leaving a deep link stays on the page', p.url());
  // Typed by hand, also over an open book, then Esc and a quick second opening.
  await p.evaluate((b) => { location.hash = '#book/cpp/' + b; }, BEG); await title(p, 'What a variable is');
  await p.evaluate(() => { location.hash = '#glossary/cpp/type'; });
  check(await title(p, 'type'), 'R20: an address typed over the open book');
  await p.goBack(); check(await title(p, 'What a variable is'), 'R32: and Back from it');
  await p.keyboard.press('Escape'); await gone(p); await p.waitForTimeout(350);
  await line(p, 'book 1.2'); await title(p, 'Putting words on the screen');
  await p.evaluate(() => { window.__ghost.BookHost.leave(); window.__ghost.BookHost.open({ k: 'book', t: 'cpp', id: 'beg.types' }); });
  check(await title(p, 'Kinds of value') && (await where(p)).hash === '#book/cpp/beg.types' && (await where(p)).state.d === 1, 'an opening right after leaving waits for the way back', await where(p));
  // More moves than a browser keeps entries (Chromium: 50).
  for (const back of [0, 3]) {
    const x = await visit(); await line(x, 'book cpp 1.1'); await title(x, 'What a program is');
    for (let i = 0; i < 54; i++) { const h = await x.evaluate(() => location.hash); await x.click('.rd-next a[data-r-next]'); await x.waitForFunction((was) => location.hash !== was, h); }
    for (let i = 0; i < back; i++) { const h = await x.evaluate(() => location.hash); await x.goBack(); await x.waitForFunction((was) => location.hash !== was, h); }
    check((await where(x)).state.d === 55 - back && await x.evaluate(() => history.length) === 50, 'R32: 55 entries of ours, of which 50 are kept', await where(x));
    await x.keyboard.press('Escape'); await gone(x); await x.waitForTimeout(400);
    check((await where(x)).hash === '', 'R32: Esc after 54 moves and ' + back + ' back leaves no hash', await where(x));
    await x.evaluate(() => history.back()); await x.waitForTimeout(400);
    check(!await isOpen(x) && !/#book/.test(x.url()), 'R32: and Back does not open the book again', x.url()); await x.context().close();
  }
  await p.evaluate(() => { history.go = () => {}; });
  await p.keyboard.press('Escape'); await gone(p); await p.waitForTimeout(400);
  check((await where(p)).hash === '' && !await isOpen(p), 'R32: closes also when the way back never arrives');
  await p.context().close();
});

/* ---------- T5 ---------- */
await part('T5', 'where the focus goes', async () => {
  const p = await visit();
  await line(p, 'start cpp');
  await line(p, 'book'); await shown(p);
  check(/^h1:What a variable is/.test(await focus(p)), 'focus on the h1', await focus(p));
  await p.keyboard.press('Escape'); await gone(p);
  check(await focus(p) === 'terminal', 'R34: from a command to the terminal', await focus(p));
  await p.focus('#btn-book'); await p.keyboard.press('Enter'); await shown(p); await p.keyboard.press('Escape'); await gone(p);
  check(await focus(p) === 'btn-book', 'R34: from the button to the button', await focus(p));
  await p.focus('#active-question .q-card a'); await p.keyboard.press('Enter'); await shown(p); await p.keyboard.press('Escape'); await gone(p);
  check(/^a:1\.4/.test(await focus(p)), 'R34: from the card to the card', await focus(p));
  await p.focus('#active-question .q-card a'); await p.keyboard.press('Enter'); await shown(p);
  await p.evaluate(() => document.querySelector('#active-question .q-card a').remove()); await p.keyboard.press('Escape'); await gone(p);
  check(await focus(p) === 'terminal', 'R34: the control is gone: the terminal', await focus(p));
  await line(p, 'book'); await shown(p);
  await p.focus('.rd-toc a >> nth=2'); const at = await focus(p);
  await palette(p, ''); await p.keyboard.press('Escape'); await p.waitForTimeout(50);
  check(await focus(p) === at && await isOpen(p), 'R35: the palette gives the focus back to the page', await focus(p));
  await palette(p, 'settings'); await p.keyboard.press('Enter'); await p.waitForTimeout(120);
  check(await isOpen(p) && await p.isVisible('#settings-modal') && await p.evaluate(() => { const d = document.querySelector('#settings-modal [role=dialog]'), r = d.getBoundingClientRect(); return d.contains(document.activeElement) && d.contains(document.elementFromPoint(r.x + r.width / 2, r.y + 20)); }), 'R36: Settings from the palette, over the book');
  await p.keyboard.press('Escape'); await p.waitForTimeout(80);
  check(await isOpen(p) && await focus(p) === at, 'R35: Settings too, and its Esc keeps the book open', await focus(p));
  await palette(p, 'start sql'); await p.keyboard.press('Enter'); await gone(p); await idle(p); await p.waitForTimeout(100);
  check(await app(p, (a) => a.state.getActiveTrack()) === 'sql' && await focus(p) === 'terminal' && !await isOpen(p), 'R36: `start sql` from the palette closes the book first, then runs', await app(p, (a) => a.state.getActiveTrack()));
  // R31
  await line(p, 'book cpp 1.4'); await title(p, 'What a variable is');
  await p.setViewportSize({ width: 768, height: 900 });
  await p.click('.rd-bar button >> nth=1');
  check(/^a:1\.4/.test(await focus(p)) && await p.evaluate(() => document.querySelector('.rd-page').inert), 'the drawer has the focus', await focus(p));
  await p.keyboard.press('Escape');
  check(await isOpen(p) && /Contents/.test(await focus(p)), 'R31: Esc closes the drawer first', await focus(p));
  await p.click('[data-r-term="variable"]'); await p.waitForSelector('.rd-card');
  await p.keyboard.press('Escape');
  check(await isOpen(p) && !await p.$('.rd-card') && /variable/.test(await focus(p)), 'R31: then the card', await focus(p));
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.click('.rd-head .hud-btn >> nth=2'); await p.waitForSelector('#rd-find'); await p.fill('#rd-find', 'poi'); await p.focus('#rd-find');
  await p.keyboard.press('Escape'); await gone(p);
  await line(p, 'glossary'); await p.waitForSelector('#rd-find');
  check(await p.inputValue('#rd-find') === 'poi', 'R31: Esc in a field leaves, and its text is kept', await p.inputValue('#rd-find'));
  await p.context().close();
});

/* ---------- T6 ---------- */
await part('T6', 'nothing is graded', async () => {
  const store = {}, KEYS = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!/^ghost\.(book|gloss|achv|achievements|stats)/.test(k)) o[k] = localStorage.getItem(k); } return JSON.stringify(o, Object.keys(o).sort()); };
  const p = await visit({ store }), tries = () => p.evaluate(() => Object.values((JSON.parse(localStorage.getItem('ghost.stats.v1')) || { days: {} }).days).flatMap((d) => Object.values(d)).reduce((n, x) => n + x.a, 0));
  await line(p, 'start cpp');
  await app(p, (a) => { a.state.markComplete('cpp', 'cpp_intro_01'); a.serveNextQuestion(); }); await idle(p);
  const next = await app(p, (a) => a.currentQ.id);
  await p.waitForTimeout(100); await app(p, (a, g) => g.Stats.visibility(true, Date.now()));
  const before = await p.evaluate(KEYS), acc = await app(p, (a) => a.state.accuracy());
  await line(p, 'book cpp 1.4'); await title(p, 'What a variable is');
  await p.click('[data-r-term="type"]'); await p.waitForSelector('.rd-card');
  await p.evaluate(() => document.querySelector('.rd-end').scrollIntoView()); await p.waitForTimeout(200);
  check((await record(p)).b.cpp.r.includes(BEG), 'R54: read when its end was on screen', await record(p));
  const state = (q) => app(p, (a, g, x) => g.BookHost.state(x), q);
  check((await state('cpp_intro_01')).state === 'done' && (await state(next)).state === 'next' && (await state('cpp_intro_05')).state === 'open' && (await state('cpp_exp_02')).state === 'locked' && (await state('cuda_intro_01')).state === 'locked', 'R24: the four states');
  await p.focus('[data-r-qid="cpp_intro_01"]'); await p.keyboard.press('Enter'); await gone(p); await p.waitForTimeout(350);
  check(/You have done this one\./.test(flat(await screen(p))), 'R24, R144: Enter follows a question link');
  await line(p, 'book cpp 1.4'); await title(p, 'What a variable is'); await p.focus('[data-r-qid="cpp_intro_01"]'); await p.keyboard.press('Space'); await gone(p); await p.waitForTimeout(350);
  await line(p, 'book cpp 1.4'); await title(p, 'What a variable is');
  await clearScreen(p); await p.click('[data-r-qid="cpp_intro_01"]'); await gone(p); await p.waitForTimeout(350);
  let text = flat(await screen(p));
  check(/cpp_intro_01/.test(text) && /You have done this one\./.test(text) && await app(p, (a) => a.currentQ.id) === next, 'R24: done: a preview', text);
  await line(p, 'book cpp 5.4'); await title(p, 'One owner: std::unique_ptr');
  check(/cpp_exp_02 \(opens after Intermediate\)/.test(await p.textContent('.rd-page')) && !await p.$('[data-r-qid="cpp_exp_02"][tabindex]'), 'R24: locked: plain text that says why');
  await clearScreen(p); await p.evaluate(() => window.__ghost.BookHost.goto('cpp_intro_05')); await gone(p);
  text = flat(await screen(p));
  check(/cpp_intro_05/.test(text) && /You are on question 2\. This one comes later\./.test(text), 'R24: open: a preview', text);
  await line(p, 'glossary pointer'); await p.waitForTimeout(100);
  await app(p, (a, g) => g.Stats.visibility(true, Date.now()));
  const after = await p.evaluate(KEYS);
  check(before === after && acc === await app(p, (a) => a.state.accuracy()), 'R5, R24: state, ledger, promotion records and accuracy are byte-identical', Object.entries(JSON.parse(after)).filter(([k, v]) => JSON.parse(before)[k] !== v).map(([k, v]) => [k, JSON.parse(before)[k], v]));
  check(await tries() === 0, 'R5: no attempt in the figures of the day');
  // next: with typed text on another question it asks first.
  await app(p, (a) => { a.state.markComplete('cpp', a.currentQ.id); }); // the page now stands on a question that is done
  const go = await app(p, (a) => a.state.getNextQuestion('cpp').id);
  await p.evaluate(() => window.__ghost.app.term.focus()); await p.keyboard.type('int half');
  await p.click('#btn-book'); await shown(p);
  await p.evaluate((q) => { const a = document.createElement('a'); a.dataset.rQid = q; a.textContent = q; a.id = 't-q'; a.tabIndex = 0; document.querySelector('.rd-page h1').after(a); }, go);
  await p.click('#t-q'); await p.waitForSelector('.rd-card');
  check(/Your typed text will be cleared\./.test(await p.textContent('.rd-card')) && /Leave it and go/.test(await focus(p)), 'R24: it asks before typed text goes');
  await p.click('.rd-card >> text=Stay here');
  check(await isOpen(p) && await app(p, (a) => a.inputBuffer) === 'int half', 'R24: and stays');
  const ledger = () => p.evaluate(() => JSON.parse(localStorage.getItem('ghost.learn.v1') || '{"items":{}}').items || {});
  const l0 = await ledger(), promo = await p.evaluate(() => JSON.stringify(Object.keys(localStorage).filter((k) => /^ghost\.promo/.test(k)).sort().map((k) => [k, localStorage.getItem(k)])));
  await p.click('#t-q'); await p.click('.rd-card >> text=Leave it and go'); await gone(p); await idle(p); await p.waitForTimeout(150);
  const l1 = await ledger(), changed = [...new Set([...Object.keys(l0), ...Object.keys(l1)])].filter((k) => JSON.stringify(l0[k]) !== JSON.stringify(l1[k]));
  check(await app(p, (a) => a.currentQ.id) === go && await app(p, (a) => a.inputBuffer) === '', 'R24: next: the question is served');
  check(changed.every((k) => k === go) && !(l1[go] && l1[go].h), 'R24: only the seen time of that item, no hint', { changed, item: l1[go] });
  check(promo === await p.evaluate(() => JSON.stringify(Object.keys(localStorage).filter((k) => /^ghost\.promo/.test(k)).sort().map((k) => [k, localStorage.getItem(k)]))), 'R24: no hint in the promotion records');
  await p.context().close();
  const b = await visit({ at: begSite, seed: false });
  const shut = await app(b, (a, g) => g.BookHost.state('cpp_intro_01'));
  check(shut.state === 'locked' && shut.why === 'opens after Absolute Beginner', 'R24: locked until Absolute Beginner is cleared', shut);
  await line(b, 'book cpp 1.4'); await title(b, 'What a variable is');
  check(/cpp_intro_01 \(opens after Absolute Beginner\)/.test(await b.textContent('.rd-page')) && !await b.$('[data-r-qid="cpp_intro_01"][tabindex]'), 'R24: and the page says so');
  await b.keyboard.press('Escape'); await gone(b);
  await line(b, 'glossary'); await b.waitForSelector('.rd-words a');
  await b.evaluate(() => window.__ghost.BookHost.goto('cpp_beg_01')); await idle(b); await b.waitForTimeout(200);
  check(await app(b, (a) => !!a._beg && a._beg.track === 'cpp'), 'R24: an item of the tier starts the tier there');
  await b.context().close();
});

/* ---------- T7 ---------- */
await part('T7', 'the transition', async () => {
  const names = (p) => p.evaluate(() => { const el = document.querySelector('.reader'); return [...new Set(document.getAnimations({ subtree: true }).filter((a) => !(a instanceof CSSTransition) && a.effect && a.effect.target && (el === a.effect.target || (el && el.contains(a.effect.target)))).flatMap((a) => a.effect.getKeyframes().flatMap((k) => Object.keys(k).filter((x) => !['offset', 'easing', 'composite', 'computedOffset'].includes(x)))))].sort(); });
  const clean = (p) => p.evaluate(() => { const el = document.getElementById('reader'), s = getComputedStyle(el); return s.clipPath === 'none' && s.transform === 'none' && s.opacity === '1' && !el.classList.contains('rd-in') && !el.querySelector('[style*="--i"]') && getComputedStyle(document.querySelector('.rd-page h1')).opacity === '1' && document.getAnimations({ subtree: true }).every((a) => a instanceof CSSTransition || !el.contains(a.effect.target) || a.playState !== 'running'); });
  const openBook = async (p) => { await p.evaluate((b) => window.__ghost.BookHost.load({ k: 'book', t: 'cpp', id: b }), BEG); await p.evaluate((b) => { window.__t0 = performance.now(); window.__ghost.BookHost.open({ k: 'book', t: 'cpp', id: b }); }, BEG); };
  let p = await visit({ motion: 'full' });
  await openBook(p); await p.waitForTimeout(60);
  const seen = await names(p);
  check(seen.includes('clipPath') && seen.every((x) => ['clipPath', 'transform', 'opacity'].includes(x)), 'R44: only opacity, transform and clip-path', seen);
  check(/^h1:/.test(await focus(p)), '2.1: the focus is on the h1 from the start');
  const steps = await p.$$eval('.rd-toc [data-r-i]', (l) => l.map((x) => Number(x.style.getPropertyValue('--i'))));
  check(steps.length > 14 && steps.every((x, i) => x === Math.min(i, 13)) && await p.evaluate(() => [...document.querySelectorAll('.rd-toc summary, .rd-toc details[open] li')].every((x) => x.dataset.rI !== undefined)), '2.1: chapters and rows of the contents come from top to bottom', steps);
  await p.waitForTimeout(700 - await p.evaluate(() => performance.now() - window.__t0));
  check(await clean(p), 'R43: 700 ms after opening nothing is left of it');
  await p.keyboard.press('Escape'); await gone(p);
  for (const [how, act] of [['a key', () => p.keyboard.press('Shift')], ['a tap', () => p.mouse.click(900, 700)], ['a wheel', () => p.mouse.wheel(0, 5)], ['a hidden tab', () => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))]]) {
    await openBook(p); await p.waitForTimeout(100); await act(); await p.waitForTimeout(30);
    check(await clean(p), 'R42: ended at once by ' + how);
    await p.keyboard.press('Escape'); await gone(p); await p.waitForTimeout(60);
  }
  await openBook(p); await p.waitForTimeout(100); await p.keyboard.press('Escape'); await gone(p); await p.waitForTimeout(400);
  check(!await isOpen(p) && (await where(p)).hash === '' && await focus(p) === 'terminal', 'R42: Esc during it closes');
  await openBook(p); await p.waitForTimeout(100);
  await p.evaluate(() => window.__ghost.BookHost.open({ k: 'book', t: 'cpp', id: 'beg.types' }));
  check(await title(p, 'Kinds of value') && await p.evaluate(() => document.querySelectorAll('.reader').length) === 1, 'R42: a second request changes the target');
  await p.waitForTimeout(150); await p.click('.rd-next a[data-r-next]');
  await p.waitForTimeout(30);
  const turn = await names(p);
  check(!turn.length || turn.join() === 'opacity', '2.1: between sections only opacity', turn);
  await p.context().close();

  p = await visit({ motion: 'reduced' });
  await openBook(p); await p.waitForTimeout(40);
  check((await names(p)).join() === 'opacity' && !await p.evaluate(() => document.getElementById('reader').classList.contains('rd-in')), 'R41: reduced: opacity only', await names(p));
  await p.waitForTimeout(260); check(await clean(p), 'R41: and over after 180 ms');
  await p.context().close();
  p = await visit({ motion: 'off' });
  await openBook(p); await p.waitForTimeout(20);
  check(!(await names(p)).length && await clean(p), 'R41: off: none', await names(p));
  await p.context().close();

  p = await visit({ motion: 'full' });
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await openBook(p); await p.waitForTimeout(720);
  check(await clean(p), 'R43: with animation frames stopped');
  await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  check(!await p.$('.reader'), 'the exit does not need them either');
  await p.context().close();

  // R44: no layout shift while it opens. T16 has the times at a quarter of the speed.
  p = await visit({ motion: 'full' });
  await p.evaluate((b) => window.__ghost.BookHost.load({ k: 'book', t: 'cpp', id: b }), BEG);
  await p.evaluate(() => { window.__shift = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__shift += e.value; })).observe({ type: 'layout-shift' }); });
  await openBook(p); await p.waitForTimeout(900);
  check(await p.evaluate(() => window.__shift) < 0.01, 'R44: no layout shift', await p.evaluate(() => window.__shift));
  await p.context().close();
});

/* ---------- T8 ---------- */
await part('T8', 'slow, failed, offline, another version', async () => {
  const note = (p) => p.evaluate(() => { const n = document.querySelector('.reader-note'); return n && { on: n.classList.contains('is-on'), text: n.querySelector('[role=status]').textContent, bars: n.querySelectorAll('i').length, buttons: [...n.querySelectorAll('button')].map((b) => b.textContent) }; });
  let p = await visit();
  site.wait.set('/books/book-cpp.json', 1500);
  await line(p, 'book'); await p.waitForTimeout(120);
  check((await note(p)).text === '' && /Terminal/.test(await focus(p)), 'R45: before 400 ms only the button, with the focus', await note(p));
  await p.waitForTimeout(450);
  let n = await note(p);
  check(n.on && n.text === 'Opening the book' && n.bars === 3, 'R45: then three lines and "Opening the book"', n);
  check(await shown(p) === 'The C++ book' && /^h1:/.test(await focus(p)), 'R45: the focus goes to the h1 when it is there', await focus(p));
  await p.context().close();

  p = await visit(); await line(p, 'book'); await p.waitForTimeout(500);
  await p.evaluate(() => { const u = document.getElementById('update-banner'); u.hidden = false; document.getElementById('update-reload').focus(); });
  await shown(p);
  check(await focus(p) === 'update-reload', 'R45: a person who moved the focus keeps it', await focus(p));
  await p.context().close();
  p = await visit(); await line(p, 'book'); await p.waitForTimeout(100); await p.keyboard.press('Escape'); await gone(p);
  check(await focus(p) === 'terminal' && !await isOpen(p), 'Esc while it loads'); await p.waitForTimeout(1700);
  check(!await isOpen(p), 'and nothing opens later'); await p.context().close();
  site.wait.clear();

  p = await visit();
  site.fail.add('/books/book-cpp.json');
  await line(p, 'book'); await p.waitForTimeout(300); n = await note(p);
  check(n && n.text === 'The book did not load. Check the connection.' && n.buttons.join() === 'Try again,Back to the terminal' && /Try again/.test(await focus(p)), 'R46: a failed download', n);
  site.fail.clear(); await p.click('text=Try again');
  check(await shown(p) === 'The C++ book', 'R46: Try again');
  await p.keyboard.press('Escape'); await gone(p); await p.context().close();
  p = await visit(); site.fail.add('/book-reader.js');
  await line(p, 'book'); await p.waitForTimeout(300);
  check(/did not load/.test((await note(p)).text), 'R46: a failed script'); await p.click('text=Back to the terminal'); await gone(p);
  check(await focus(p) === 'terminal', 'R46: Back to the terminal');
  site.fail.clear(); await line(p, 'book'); check(await shown(p) === 'The C++ book', 'and it opens the next time'); await p.context().close();
  p = await visit(); await p.clock.install(); site.wait.set('/book-reader.css', Infinity);
  await p.evaluate(() => window.__ghost.BookHost.open({ k: 'book', t: 'cpp', id: '' })); await p.clock.runFor(8100);
  check(/did not load/.test((await note(p)).text), 'R46: after 8 seconds', await note(p)); await p.context().close();
  site.wait.clear();
  // A download that hangs is asked for again, by the button and by the next `book`.
  for (const f of ['/books/book-cpp.json', '/book-reader.js', '/book-reader.css']) for (const how of ['Try again', '`book`']) {
    p = await visit(); await p.clock.install(); site.wait.set(f, Infinity); const from = site.asked.length;
    await p.evaluate(() => window.__ghost.BookHost.open({ k: 'book', t: 'cpp', id: 'beg.variables' })); await p.waitForTimeout(150); await p.clock.runFor(8100);
    check(/did not load/.test((await note(p)).text), `R46: ${f} hangs`, await note(p));
    site.wait.clear();
    if (how === 'Try again') await p.click('text=Try again'); else { await p.keyboard.press('Escape'); await p.clock.runFor(700); await p.evaluate(() => window.__ghost.BookHost.open({ k: 'book', t: 'cpp', id: 'beg.variables' })); }
    check(await title(p, 'What a variable is') && site.asked.slice(from).filter((x) => x === f).length === 2, `R46: ${how} after ${f} hung asks for it again`, site.asked.slice(from));
    await p.context().close();
  }
  // Slow, not dead: the first script arrives after the second one has opened the book.
  p = await visit(); await p.clock.install(); site.wait.set('/book-reader.js', 2500);
  await p.evaluate(() => window.__ghost.BookHost.open({ k: 'book', t: 'cpp', id: 'beg.variables' })); await p.waitForTimeout(150); await p.clock.runFor(8100); await p.waitForTimeout(500);
  site.wait.clear(); await p.click('text=Try again'); check(await title(p, 'What a variable is'), 'R46: the second try opens the book');
  await p.waitForTimeout(2500); check(await p.evaluate(() => document.querySelectorAll('script[src*="book-reader.js"]').length === 2 && window.GhostReader.isOpen()), 'R46: the second copy of the script does not replace the reader that is open');
  await p.click('[data-r-term="variable"]'); await p.waitForSelector('.rd-card'); await p.keyboard.press('Escape'); await p.keyboard.press('Escape');
  check(await gone(p).then(() => true, () => false) && await p.locator('.reader').count() === 0, 'R46: and one reader is in charge'); await p.context().close();
  site.wait.clear();

  // Slow every time: the copy that was asked for first opens the book, whatever happens to the second.
  for (const f of ['/books/book-cpp.json', '/book-reader.js', '/book-reader.css']) {
    p = await visit(); await p.clock.install(); site.wait.set(f, 2000);
    await p.evaluate(() => window.__ghost.BookHost.open({ k: 'book', t: 'cpp', id: 'beg.variables' })); await p.waitForTimeout(150); await p.clock.runFor(8100);
    check(/did not load/.test((await note(p)).text), `R46: ${f} is slow`); site.wait.set(f, Infinity); await p.click('text=Try again');
    check(await title(p, 'What a variable is'), `R46: Try again waits for the first copy of ${f} too`); await p.context().close(); site.wait.clear();
  }
  p = await visit(); site.wait.set('/books/book-cpp.json', 10000); await line(p, 'book cpp 1.4');
  await p.waitForSelector('text=Try again', { timeout: 9500 }); await p.click('text=Try again');
  check(await title(p, 'What a variable is'), 'R46: a file that takes 10 seconds opens the book'); await p.context().close(); site.wait.clear();

  // `glossary <word>` has the same guards (R46, R63, R166).
  for (const [what, name, body, says] of [['a reader with api 2', '/book-reader.js', 'window.GhostReader = { api: 2, schema: 1 };', /The book was updated\. Reload the page to read it\./],
    ['a glossary with schema 2', '/books/glossary-cpp.json', '{"schema":2}', /The book was updated\. Reload the page to read it\./], ['a glossary that hangs', '/books/glossary-cpp.json', '', /The glossary did not load\. Check the connection\./]]) {
    p = await visit(); const old = site.files.get(name); await p.clock.install();
    if (body) site.files.set(name, body); else site.wait.set(name, Infinity);
    await clearScreen(p); await p.evaluate(() => window.__ghost.app.term.focus()); await p.keyboard.type('glossary variable'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); await p.clock.runFor(8100);
    await idle(p); check(says.test(flat(await screen(p))) && /GHOST> *$/.test(await screen(p)), '`glossary variable` with ' + what, await screen(p));
    if (old === undefined) site.files.delete(name); else site.files.set(name, old);
    site.wait.clear();
    if (!body) { await clearScreen(p); await line(p, 'glossary variable'); check(/labelled box/.test(flat(await screen(p))), 'R46: and the next `glossary variable` works', await screen(p)); }
    await p.context().close();
  }

  // The next view is slow, or fails, while a page is open.
  p = await visit({ hash: '#book/cpp/beg.types' }); await shown(p); await p.waitForTimeout(150);
  await p.evaluate(() => { const m = document.querySelector('.rd-page'); m.scrollTop = 0.25 * m.scrollHeight; }); await p.waitForTimeout(700);
  const y = (await record(p)).b.cpp.y; site.wait.set('/books/glossary-sql.json', 900);
  await p.evaluate(() => { location.hash = '#glossary/sql'; }); await p.waitForTimeout(250);
  check(!await p.getAttribute('.reader', 'data-busy'), 'R45: over an open page nothing is said before 400 ms'); await p.waitForTimeout(350);
  check(await p.getAttribute('.reader', 'data-busy') === 'Opening the glossary' && (await p.evaluate(() => window.__said)).includes('Opening the glossary') && await p.evaluate(() => (() => { const s = getComputedStyle(document.querySelector('.reader'), '::before'); return s.content === '"Opening the glossary"' && parseFloat(s.height) < 50 && parseFloat(s.width) < 400; })()), 'R45: then it is, on screen and aloud', await p.evaluate(() => window.__said));
  await p.waitForSelector('#rd-find'); check(!await p.getAttribute('.reader', 'data-busy'), 'R45: and gone when it is there');
  site.wait.clear(); await p.goBack(); await title(p, 'Kinds of value'); await p.waitForTimeout(700);
  site.fail.add('/books/glossary-rust.json'); await p.evaluate(() => { location.hash = '#glossary/rust'; }); await p.waitForTimeout(300);
  check(/did not load/.test(((await note(p)) || {}).text), 'R46: the glossary fails over an open page'); await p.keyboard.press('Escape'); await gone(p);
  await p.setViewportSize({ width: 1000, height: 600 }); await p.waitForTimeout(700);
  check(y > 0.1 && Math.abs((await record(p)).b.cpp.y - y) < 0.01, 'R56: the place in the book is kept', [y, (await record(p)).b.cpp.y]);
  site.fail.clear(); await p.context().close();

  for (const [what, name, body, hook] of [['a book with schema 2', '/books/book-cpp.json', JSON.stringify({ ...site.book, schema: 2 })], ['a reader with api 2', '/book-reader.js', 'window.GhostReader = { api: 2, schema: 1, open() { throw new Error("opened"); }, close() {}, isOpen: () => false };']]) {
    p = await visit(); await line(p, 'start cpp'); await p.keyboard.type('int k'); const old = site.files.get(name);
    site.files.set(name, body);
    await p.click('#btn-book'); await p.waitForTimeout(300); n = await note(p);
    check(n && n.text === 'The book was updated. Reload the page to read it.' && n.buttons[0] === 'Reload', 'R63, R166: ' + what, n);
    await p.keyboard.press('Escape'); await gone(p); await p.keyboard.type('=1');
    check(await app(p, (a) => a.inputBuffer) === 'int k=1', 'and the question is as it was');
    if (old === undefined) site.files.delete(name); else site.files.set(name, old);
    await p.context().close();
  }

  // Offline: with the service worker.
  const c = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await c.addInitScript(begSeed); await c.addInitScript(() => { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.motion', 'off'); });
  p = await c.newPage(); await p.goto(site.url); await ready(p);
  await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await ready(p);
  await p.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: WALL });
  // The page is told that it is offline, and the server drops the four files for the worker.
  const drop = (on) => ['/book-reader.js', '/book-reader.css', '/books/book-cpp.json', '/books/glossary-cpp.json'].forEach((f) => site.fail[on ? 'add' : 'delete'](f));
  await c.setOffline(true); drop(true); await line(p, 'book'); await p.waitForTimeout(400); n = await note(p);
  check(n && n.text === 'Connect once to download this book. After that it works offline.', 'R46: offline and never opened', n);
  await c.setOffline(false); drop(false); await p.click('text=Try again'); await shown(p); await p.waitForTimeout(300);
  await c.setOffline(true); drop(true); await p.reload(); await ready(p);
  check(await shown(p) === 'The C++ book', 'R32, R165: a reload offline comes back to the page');
  await p.keyboard.press('Escape'); await gone(p); await line(p, 'book cpp 1.4');
  check(await shown(p) === 'What a variable is', 'R165: the second time it opens offline');
  const stored = await p.evaluate(async () => { const out = []; for (const k of await caches.keys()) out.push(...(await (await caches.open(k)).keys()).map((r) => new URL(r.url)).filter((u) => /book|glossary/.test(u.pathname)).map((u) => u.pathname + u.search)); return out; });
  check(stored.length >= 4 && stored.every((s) => /\?v=[0-9a-f]{12}$/.test(s)), 'E82: stored under their hashes', stored);
  drop(false); await c.close();

  // The worker keeps no sign-in page in place of a file, and one copy after a second try.
  const w = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await w.addInitScript(begSeed); await w.addInitScript(() => { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.motion', 'off'); });
  p = await w.newPage(); await p.goto(site.url); await ready(p); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await ready(p);
  await p.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: WALL });
  const real = site.files.get('/books/book-cpp.json');
  site.files.set('/books/book-cpp.json', '<html>Sign in</html>'); site.type.set('/books/book-cpp.json', 'text/html; charset=utf-8');
  await line(p, 'book'); await p.waitForTimeout(400); check(/did not load/.test((await note(p)).text), 'E82: a sign-in page instead of the book', await note(p));
  site.files.set('/books/book-cpp.json', real); site.type.clear();
  await p.click('text=Try again'); check(await shown(p) === 'The C++ book', 'E82: was not stored, so Try again gets the book'); await p.waitForTimeout(200);
  const kept = await p.evaluate(async () => { const out = []; for (const k of await caches.keys()) out.push(...(await (await caches.open(k)).keys()).map((r) => r.url).filter((u) => /book-cpp/.test(u))); return out; });
  check(kept.length === 1 && /\?v=[0-9a-f]{12}$/.test(kept[0]), 'E82: stored once, without the number of the try', kept);
  drop(true); await p.reload(); await ready(p); check(await shown(p) === 'The C++ book', 'E82: and found again without a connection'); drop(false);
  await w.close();
});

/* ---------- T11 ---------- */
await part('T11', 'a widget that throws, a reader that throws', async () => {
  const real = fs.readFileSync(new URL('../book-reader.js', import.meta.url), 'utf8'), empty = '  window.GhostReader = { api: 1';
  check(real.includes(empty), 'the registry of widgets is where this test puts its own');
  site.files.set('/book-reader.js', real.replace(empty, () => 'Object.keys(KINDS).forEach((k) => { delete KINDS[k]; });\n' + empty));
  let p = await visit({ hash: '#book/cpp/exp.unique-ptr' }); await shown(p);
  const all = await p.$$eval('.rd-w', (l) => l.map((w) => ({ h: w.querySelector('h3').textContent, t: w.querySelector('.rd-plain').textContent })));
  const want = site.book.chapters[4].sections.find((s) => s.id === 'exp.unique-ptr').blocks.filter((b) => b.t === 'w' || b.t === 'check');
  check(all.length === want.length && all.every((x, i) => x.t.length > 20 && want[i].text.includes(x.t)), 'R79: every widget shows its plain text', all);
  await p.context().close();

  site.files.set('/book-reader.js', real.replace(empty, () => `Object.assign(KINDS, {
    scene(box) { box.append('half'); throw new Error('scene'); },
    anatomy(box, b, ctx) { const x = document.createElement('button'); x.textContent = 'press'; ctx.on(x, 'click', () => { throw new Error('click'); }); box.append(x); },
    check(box, b, ctx) { const x = document.createElement('button'); x.textContent = 'all right'; ctx.on(x, 'click', () => { box.append(ctx.done() || 'nothing new'); }); box.append(x); } });\n` + empty));
  p = await visit({ hash: '#book/cpp/' + BEG }); await shown(p);
  const scene = p.locator('.rd-w', { hasText: 'Two boxes on a shelf' }), pieces = p.locator('.rd-w', { hasText: 'Tap a piece' });
  check(/could not start\. Here is what it shows\./.test(await scene.textContent()) && !/half/.test(await scene.textContent()), 'R79: a widget that throws shows its text');
  check(await pieces.locator('button').count() === 1, 'R79: the ones around it work');
  await pieces.locator('button').click();
  check(/could not start/.test(await pieces.textContent()) && await isOpen(p), 'R79: a handler that throws, too');
  await p.click('text=all right');
  check((await record(p)).b.cpp.c.includes(BEG) && /finished/.test(await p.textContent('.rd-toc [aria-current]')), 'the end of a checkpoint is recorded and marked', await record(p));
  // chapter_done at the last one (R54, R112)
  await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('ghost.book.v1')); o.b.cpp.c = window.BEGINNER_BUNDLE.books.cpp.sections.map((s) => s[0]).filter((s) => /^beg\./.test(s) && !/recap/.test(s) && s !== 'beg.variables'); localStorage.setItem('ghost.book.v1', JSON.stringify(o)); });
  check(!await app(p, (a, g) => g.Achievements.has('chapter_done')), 'one checkpoint is missing: not yet');
  await p.click('text=all right');
  check(await app(p, (a, g) => g.Achievements.has('chapter_done')) && /Chapter done/.test(await p.locator('.rd-w', { hasText: 'Check yourself' }).textContent()), 'R112: chapter_done at the last checkpoint');
  // R80: a widget keeps its state while its section is in memory.
  const chosen = () => p.locator('.rd-w', { hasText: 'Check yourself' }).textContent(), had = await chosen();
  await p.click('.rd-next a[data-r-next]'); await title(p, 'Kinds of value'); await p.goBack(); await title(p, 'What a variable is');
  check(await chosen() === had && /Chapter done/.test(had), 'R80: the next section and Back: as it was', await chosen());
  await p.reload(); await ready(p); await title(p, 'What a variable is'); check(!/Chapter done/.test(await chosen()), 'R80: a reload starts anew');
  await p.context().close();
  site.files.delete('/book-reader.js');

  // R81: what the host gives to the cells of chunk 14. Nothing of it is an attempt.
  p = await visit({ at: begSite, seed: false }); await line(p, 'book'); await shown(p);
  const host = await p.evaluate(async () => {
    const g = window.__ghost, h = g.BookHost.host(), q = g.QUESTIONS.cpp.introductory[0], cell = { track: 'cpp', assertion: { type: 'pattern', structure: q.assertion.structure } }, was = JSON.stringify(g.app.state.state);
    const typed = window.BEGINNER_BUNDLE.tracks.cpp.items.find((x) => x.fmt === 'predict' && x.options), key = 'ABCD'[typed.options.findIndex((o) => o.ok)];
    return { right: (await h.grade('cpp', q.assertion.structure, cell)).ok, wrong: await h.grade('cpp', 'zzz', cell), lex: h.lex('cpp', 'int a;').toks.map((t) => t.v).join(' '), key,
      guided: [key, key === 'A' ? 'B' : 'A'].map((x) => h.guided(typed, x, { lang: 'cpp', step: 0, misses: 0 })), same: was === JSON.stringify(g.app.state.state) };
  });
  check(host.right === true && host.wrong.ok === false && !!host.wrong.detail && host.lex === 'int a ;' && host.same, 'R81: `grade` and `lex` of the host', host);
  check(host.guided && host.guided[0].ok === true && host.guided[1].ok === false, 'R81: `guided` of the host', host.guided);
  await p.context().close();

  const bad = (o, c, extra = '') => `(() => { let r = null; window.GhostReader = { api: 1, schema: 1, isOpen: () => !!r, find() {},
    open(el, host) { ${o} r = el; el.innerHTML = '<h1 tabindex="-1">x</h1><button id="t-b">b</button>'; document.getElementById('t-b').addEventListener('click', () => { ${extra} }); }, close() { ${c} r = null; } }; })();`;
  for (const [what, body, act] of [['open', bad("throw new Error('open');", '')], ['a click', bad('', '', "throw new Error('click');"), () => p.click('#t-b')], ['close', bad('', "throw new Error('close');"), () => p.keyboard.press('Escape')]]) {
    site.files.set('/book-reader.js', body);
    p = await visit(); await line(p, 'start cpp'); await p.keyboard.type('int bay_count = 4;');
    await p.click('#btn-book'); await p.waitForTimeout(250);
    if (act) await act();
    await gone(p); await p.waitForTimeout(350);
    check(/The book closed because of a problem\. Your question is as you left it\./.test(flat(await screen(p))) && !await p.evaluate(() => !!document.querySelector('.main-grid[inert]')) && (await where(p)).hash === '', 'R167: a reader that throws in ' + what, await where(p));
    check(await app(p, (a) => a.inputBuffer) === 'int bay_count = 4;' && await focus(p) === 'terminal', 'R167: the draft is there', await focus(p));
    await p.keyboard.press('Control+Shift+Enter'); await idle(p); await p.waitForTimeout(80);
    check(/Correct\.|Incorrect\./.test(await screen(p)), 'R167: and an answer is graded');
    errors.splice(0, errors.length, ...errors.filter((e) => !/^(click|open|close) /.test(e)));
    await p.context().close();
  }
  // The click that crashed it was on a link of the book: that link opens nothing.
  site.files.set('/book-reader.js', bad("setTimeout(() => { const a = document.createElement('a'); a.href = '#book/cpp/beg.types'; a.textContent = 'next'; r.append(a); a.addEventListener('click', () => { throw new Error('click'); }); });", ''));
  p = await visit(); await line(p, 'book'); await p.click('.reader a'); await gone(p); await p.waitForTimeout(700);
  check(!await isOpen(p) && (await where(p)).hash === '' && (await screen(p)).match(/The book closed because/g).length === 1, 'R167: a crash on a link closes the book, once, and it stays closed', await where(p));
  errors.splice(0, errors.length, ...errors.filter((e) => !/^click /.test(e))); await p.context().close();
  site.files.delete('/book-reader.js');
});

/* ---------- T12 ---------- */
await part('T12', 'the card of a word', async () => {
  let p = await visit({ hash: '#book/cpp/' + BEG }); await shown(p); await p.waitForTimeout(100);
  const term = '[data-r-term="variable"]', card = () => p.$('.rd-card'), gloss = () => record(p, 'ghost.gloss.v1');
  await p.hover(term); await p.waitForTimeout(180); check(!await card(), 'R116: not at 180 ms');
  await p.waitForTimeout(170); check(!!await card(), 'R116: open after 250 ms');
  await p.waitForTimeout(150);
  check(!await gloss(), 'R120: 500 ms of hover add nothing');
  const box = await p.locator('.rd-card').boundingBox();
  await p.mouse.move(box.x + 40, box.y + 30, { steps: 4 }); await p.waitForTimeout(300);
  check(!!await card(), 'R118: the pointer can move into it');
  await p.waitForTimeout(900);
  check(((await gloss()) || { t: {} }).t.cpp.join() === 'variable', 'R120: after a second it counts', await gloss());
  const content = await p.textContent('.rd-card');
  check(/labelled box/.test(content) && /int loaves = 12;/.test(content) && /Open in the glossary/.test(content) && !/Taught in/.test(content), 'R117: what is on it; no "Taught in" at home', content);
  check(await p.$eval('.rd-card', (c) => c.previousElementSibling.dataset.rTerm) === 'variable', 'R118: it follows the word');
  await p.mouse.move(700, 790); await p.waitForTimeout(350); check(!await card(), 'a hover card goes with the pointer');
  const said = (await p.evaluate(() => window.__said.filter((s) => /^variable: /.test(s)))).length;
  check(said === 1, 'R119: said once', said);
  await p.hover(term); await p.waitForSelector('.rd-card'); await p.hover('[data-r-term="type"]'); await p.waitForTimeout(900);
  check(await p.evaluate(() => { const c = document.querySelector('.rd-card'); return c && c.previousElementSibling.dataset.rTerm; }) === 'type', 'R116: straight from one word to another: the card of the other word');
  await p.mouse.move(700, 790); await p.waitForTimeout(350); await p.evaluate(() => { window.__said.length = 0; window.__said.push('variable: '); });
  await p.hover(term); await p.waitForSelector('.rd-card'); await p.click(term); await p.waitForTimeout(100);
  check(await p.locator('.rd-card').count() === 1 && await p.evaluate(() => window.__said.filter((s) => /^variable: /.test(s)).length) === 2, 'R119: a click on the word of a hover card keeps it and says nothing again');
  await p.mouse.move(700, 790); await p.waitForTimeout(350); check(!!await card(), 'R118: and it stays from then on');
  await p.hover('[data-r-term="type"]'); await p.waitForTimeout(400); check(await p.$eval('.rd-card', (c) => c.previousElementSibling.dataset.rTerm) === 'variable', 'R118: also when the pointer crosses another word');
  await p.click(term); await p.waitForTimeout(60); check(!await card(), 'a second click closes it'); await p.mouse.move(700, 790);
  await p.click(term); await p.waitForSelector('.rd-card'); await p.mouse.move(700, 790); await p.waitForTimeout(350);
  check(!!await card(), 'R118: a card that was clicked stays');
  await p.keyboard.press('Escape'); check(!await card() && await isOpen(p), 'R118: Esc closes only the card');
  check((await gloss()).t.cpp.join() === 'variable', 'R120: once in the record');
  await p.focus('.rd-page h1'); for (let i = 0; i < 10; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(30); }
  await p.waitForTimeout(300); check(!await card(), 'R116: Tab over the words opens none');
  await p.focus('[data-r-term="type"]'); await p.keyboard.press('Enter'); await p.waitForSelector('.rd-card');
  check(await p.getAttribute('[data-r-term="type"]', 'aria-expanded') === 'true', 'R115: Enter opens it');
  await p.keyboard.press('Tab');
  check(/Open in the glossary/.test(await focus(p)), 'R118: Tab goes from the word into the card', await focus(p));
  await p.focus('[data-r-term="type"]'); await p.keyboard.press('Space'); await p.waitForTimeout(60); check(!await card(), 'R115: Space closes it');
  await p.keyboard.press('Space'); await p.waitForSelector('.rd-card'); check(true, 'R115: and opens it');
  await p.evaluate(() => document.querySelectorAll('[data-r-term]')[4].click()); await p.waitForTimeout(80);
  check(await p.locator('.rd-card').count() <= 1, 'R118: one card at a time');
  await p.context().close();

  // The glossary is late: a card does not open behind a pointer that has gone.
  site.wait.set('/books/glossary-cpp.json', 900); p = await visit({ hash: '#book/cpp/' + BEG }); await shown(p);
  await p.hover(term); await p.waitForTimeout(350); await p.mouse.move(700, 790); await p.waitForTimeout(900);
  check(!await p.$('.rd-card') && !(await p.evaluate(() => window.__said)).some((s) => /^variable: /.test(s)), 'R116: the pointer left before the glossary came: no card');
  site.wait.clear(); await p.context().close();
  // On a small screen the card never covers its word, and the notice does not cover the card.
  for (const [width, height] of [[320, 480], [375, 740], [667, 375], [768, 600]]) {
    p = await visit({ hash: '#book/cpp/' + BEG, viewport: { width, height }, hasTouch: true, isMobile: true }); await shown(p); const over = [];
    for (let i = 0, n = await p.locator('.rd-page [data-r-term]').count(); i < n; i++) {
      await p.evaluate(([k, end]) => { document.querySelectorAll('.rd-page [data-r-term]')[k].scrollIntoView({ block: end ? 'end' : 'center' }); }, [i, i % 2]); await p.waitForTimeout(30);
      await p.locator('.rd-page [data-r-term]').nth(i).tap(); await p.waitForTimeout(60);
      const r = await p.evaluate((k) => { const c = document.querySelector('.rd-card'); if (!c) return null; const a = document.querySelectorAll('.rd-page [data-r-term]')[k].getBoundingClientRect(), b = c.getBoundingClientRect(); return a.bottom > b.top + 1 && a.top < b.bottom - 1 && a.right > b.left && a.left < b.right ? [k, a.top, a.bottom, b.top, b.bottom].map(Math.round) : null; }, i);
      if (r) over.push(r);
      if (await p.$('.rd-card')) await p.keyboard.press('Escape');
    }
    check(!over.length, `R118: the word stays in sight at ${width} by ${height}`, over);
    await p.locator('.rd-page [data-r-term]').first().tap(); await p.waitForSelector('.rd-card');
    await app(p, (a, g) => g.GhostLearnUI.toast([{ label: 'First page' }])); await p.waitForTimeout(60);
    const hit = await p.evaluate(() => { const t = document.getElementById('achv-toast').getBoundingClientRect(), c = document.querySelector('.rd-card').getBoundingClientRect(); return t.height && t.bottom > c.top && t.top < c.bottom && t.right > c.left && t.left < c.right ? [t.top, t.bottom, c.top, c.bottom] : null; });
    check(!hit, `the notice leaves the card free at ${width} by ${height}`, hit);
    await p.context().close();
  }

  p = await visit({ hash: '#book/cpp/exp.unique-ptr' }); await shown(p);
  await p.evaluate(() => { document.querySelector('[data-r-term="std-move"]').dataset.rTerm = 'raii'; }); await p.click('[data-r-term="raii"]'); await p.waitForSelector('.rd-card');
  check(/Taught in 4\.\d+ /.test(await p.textContent('.rd-card')), 'R117: "Taught in" on another page', await p.textContent('.rd-card'));
  await p.context().close();
  for (const width of [375, 768, 1280]) {
    p = await visit({ hash: '#book/cpp/' + BEG, viewport: { width, height: 740 }, hasTouch: width < 1000 }); await shown(p);
    const n = await p.locator('[data-r-term]').count(), bad = [];
    for (let i = 0; i < n; i++) {
      const t = p.locator('[data-r-term]').nth(i);
      await t.scrollIntoViewIfNeeded(); await (width < 1000 ? t.tap() : t.click()); await p.waitForTimeout(40);
      const r = await p.evaluate(() => { const c = document.querySelector('.rd-card'); if (!c) return null; const b = c.getBoundingClientRect(), bar = document.querySelector('.rd-bar').getBoundingClientRect(), x = c.querySelector('.rd-x').getBoundingClientRect(); return { in: b.left >= 0 && b.right <= innerWidth && b.top >= 48 && b.bottom <= innerHeight, over: bar.height && b.bottom > bar.top + 1, dock: Math.round(b.width) === innerWidth - 16, x: x.height }; });
      if (r && (!r.in || r.over || (width === 375 && (!r.dock || r.x < 44)))) bad.push([i, r]);
      await p.keyboard.press('Escape');
      if (!await isOpen(p)) { await p.evaluate((b) => { location.hash = '#book/cpp/' + b; }, BEG); await shown(p); }   // a word without an entry has no card
    }
    check(!bad.length, `R118: inside the window at ${width}` + (width === 375 ? ', docked above the bar' : ''), bad);
    await p.context().close();
  }
  // R115: the dot after a word never goes to the next line alone.
  p = await visit({ hash: '#book/cpp/' + BEG }); await shown(p); const split = [];
  for (let width = 320; width < 700; width += 20) {
    await p.setViewportSize({ width, height: 700 });
    split.push(...await p.evaluate((w) => [...document.querySelectorAll('[data-r-term]')].filter((a) => a.nextSibling && a.nextSibling.nodeType === 3 && /^[.,:]/.test(a.nextSibling.data)).filter((a) => { const r = document.createRange(); r.setStart(a.nextSibling, 0); r.setEnd(a.nextSibling, 1); const d = r.getBoundingClientRect(), l = [...a.getClientRects()].pop(); return d.top > l.top + 12; }).map((a) => w + ' ' + a.textContent), width));
  }
  check(!split.length, 'R115: a full stop stays with its word', split);
  await p.context().close();
});

/* ---------- T13 ---------- */
await part('T13', 'the glossary page', async () => {
  let p = await visit();
  await line(p, 'glossary'); await p.waitForSelector('#rd-find');
  const words = () => p.$$eval('.rd-words a', (l) => l.map((a) => a.textContent)), find = async (s) => { await p.fill('#rd-find', s); return words(); };
  for (const s of ['move', 'std::move', 'STD move', 'std_move']) check((await find(s))[0] === 'std::move', 'R126: finds std::move by ' + s, await words());
  check((await find('undefined-behaviour')).join() === (await find('Undefined behaviour')).join() && (await words())[0] === 'undefined behaviour', 'R126: case, spaces and signs do not matter');
  check((await find('type'))[0] === 'type' && (await words()).length > 1 && /^\d+ of 15 words$/.test(await p.textContent('.rd-count')), 'R126: exact first, then the others, and the count', await words());
  check((await find('variable-use')).includes('variable'), 'R126: the folded names (`keys`) too, as `glossary <word>` does', await words());
  await find('qqq');
  check(await p.textContent('.rd-count') === 'No word like that yet. Try a shorter part of it.' && await p.isVisible('.rd-clear'), 'R126: none found');
  await p.click('.rd-clear'); check((await words()).length === 15 && await focus(p) === 'rd-find', 'R126: Clear');
  await p.keyboard.type('po'); await p.keyboard.press('ArrowDown'); check(await focus(p) === 'a:pointer', 'R127: Down goes to the first result', await focus(p));
  check(await p.$$eval('.rd-words a[tabindex="0"]', (l) => l.length) === 1, 'R127: one Tab stop');
  await p.keyboard.press('Enter'); check(await title(p, 'pointer') && (await where(p)).hash === '#glossary/cpp/pointer', 'R127: Enter opens');
  const page = await p.textContent('.rd-page');
  check(/Also called/.test(page) && /Taught in3\.\d+ /.test(page), 'R128: what an entry has', page);
  // Round trip.
  await p.click('.rd-page dd a[href^="#book/"]'); await p.waitForFunction(() => /book$/.test(document.title));
  check(/, C\+\+ book$/.test(await p.title()), 'R129: entry to section');
  await p.goBack(); check(await title(p, 'pointer') && await p.inputValue('#rd-find') === 'po', 'R129: Back returns to the entry, the search text is there', await p.inputValue('#rd-find'));
  await p.keyboard.press('Escape'); await gone(p);
  await line(p, 'book cpp 1.4'); await title(p, 'What a variable is'); await p.click('[data-r-term="declaration"]'); await p.click('.rd-card >> text=Open in the glossary');
  check(await title(p, 'declaration'), 'R129: card to entry');
  await p.click('.rd-page dd a[href="#book/cpp/beg.variables"]'); await title(p, 'What a variable is');
  check(await p.evaluate(() => { const a = document.querySelector('.is-here'), r = a && a.getBoundingClientRect(); return !!a && a.dataset.rTerm === 'declaration' && r.top > 50 && r.bottom < innerHeight; }), 'R129: and to the first use of the word, marked');
  await p.waitForTimeout(2100); check(!await p.$('.is-here'), 'R129: for two seconds');
  await p.click('.rd-head .hud-btn >> nth=2'); await p.waitForSelector('#rd-find');
  check(await p.textContent('.rd-head .hud-btn >> nth=2') === 'Back to page' && !await p.isVisible('[aria-pressed]'), 'R52: the header in the glossary');
  await p.click('.rd-head .hud-btn >> nth=2'); check(await title(p, 'What a variable is'), 'R52: "Back to page"');
  // R130, all seven.
  await p.keyboard.press('Escape'); await gone(p); await line(p, 'glossary'); await p.waitForSelector('#rd-find');
  check((await p.$$eval('.rd-toc select option', (l) => l.map((o) => o.value))).length === 7, 'R130: seven tracks');
  await p.focus('.rd-toc select');
  for (const t of ['python', 'javascript', 'rust', 'cuda', 'hip', 'sql']) { await p.selectOption('.rd-toc select', t); await p.waitForFunction((x) => location.hash === '#glossary/' + x && document.querySelectorAll('.rd-words a').length === 2, t); }
  check(await focus(p) === 'select:PythonSQLJavaScriptRustC++CUDAHIP' || /^select/.test(await focus(p)), 'R148: choosing keeps the focus on the choice', await focus(p));
  await p.keyboard.press('Escape'); await gone(p); await line(p, 'glossary'); await p.waitForSelector('#rd-find');
  check(await p.$eval('.rd-toc select', (s) => s.value) === 'sql', 'R130: SQL again after closing');
  await p.click('.rd-words a'); await title(p, 'input');
  check(/Absolute Beginner, item 2/.test(await p.textContent('.rd-page')), 'R125: "Taught in" names the item of the other tracks', await p.textContent('.rd-page'));
  await p.context().close();
  // R148: the other glossary is slow, and the person goes on typing.
  p = await visit(); await line(p, 'glossary'); await p.waitForSelector('#rd-find'); await p.fill('#rd-find', 'poi'); site.wait.set('/books/glossary-sql.json', 700);
  await p.focus('.rd-toc select'); await p.selectOption('.rd-toc select', 'sql'); await p.waitForTimeout(80);
  await p.click('#rd-find'); await p.keyboard.press('Control+a'); await p.keyboard.type('ou'); await p.waitForFunction(() => document.querySelectorAll('.rd-words a').length === 1 && /SQL/.test(document.title));
  await p.keyboard.type('t');
  check(await focus(p) === 'rd-find' && await p.inputValue('#rd-find') === 'out' && (await words()).join() === 'output' && (await where(p)).hash === '#glossary/sql', 'R148: focus and text stay with the person', [await focus(p), await p.inputValue('#rd-find'), await words()]);
  await p.selectOption('.rd-toc select', 'cpp'); await p.waitForFunction(() => /C\+\+/.test(document.title));
  check(await p.inputValue('#rd-find') === 'poi', 'R31: each glossary keeps its own search', await p.inputValue('#rd-find'));
  site.wait.clear(); await p.context().close();

  // R128: 13 questions; one that is open and one that is locked.
  const g = JSON.parse(site.files.get('/books/glossary-cpp.json')), was = site.files.get('/books/glossary-cpp.json');
  g.entries[0].q = [...Array.from({ length: 7 }, (_, i) => `cpp_intro_0${i + 1}`), 'cpp_mas_01', ...Array.from({ length: 5 }, (_, i) => `cpp_ama_0${i + 1}`)];
  site.files.set('/books/glossary-cpp.json', JSON.stringify(g));
  p = await visit({ hash: '#glossary/cpp/' + g.entries[0].id }); await shown(p);
  const used = await p.$$eval('.rd-page [data-r-qid]', (l) => l.map((a) => [a.dataset.rQid, a.getAttribute('tabindex')]));
  check(used.length === 8 && /and 5 more/.test(await p.textContent('.rd-page')) && used[0][1] === '0' && used[7][1] === null, 'R128: 8 and "and 5 more"; a locked one is text', used);
  await p.focus('.rd-page [data-r-qid="cpp_intro_01"]'); await p.keyboard.press('Enter'); await gone(p); await idle(p); await p.waitForTimeout(150);
  check(await app(p, (a) => a.currentQ && a.currentQ.id) === 'cpp_intro_01', 'R24, R144: Enter on "Used in"');
  await p.context().close();
  site.files.set('/books/glossary-cpp.json', was);
  // By tap at 375.
  p = await visit({ hash: '#glossary/cpp', viewport: { width: 375, height: 740 }, hasTouch: true, isMobile: true }); await p.waitForSelector('.rd-words a');
  check(!await p.isVisible('.rd-page'), 'R127: at 375 the list alone'); await p.tap('.rd-words a >> nth=2'); await p.waitForSelector('.rd-page h1');
  check(!await p.isVisible('.rd-words') && await p.isVisible('.rd-all'), 'R127: then the entry with "All words"'); await p.tap('.rd-all'); await p.waitForTimeout(100);
  check(await p.isVisible('.rd-words') && !await p.isVisible('.rd-page'), 'R127: and back');
  await p.context().close();
});

/* ---------- T14 ---------- */
await part('T14', 'contrast, sizes, outline, narrow and large text', async () => {
  const contrast = () => {
    const num = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c); const v = m ? m[1].split(/[ ,/]+/).map(Number) : [0, 0, 0, 0]; return [v[0], v[1], v[2], v[3] === undefined ? 1 : v[3]]; };
    const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), lum = (c) => { const f = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
    const back = (e) => { const stack = []; for (let x = e; x; x = x.parentElement) { const c = num(getComputedStyle(x).backgroundColor); stack.push(c); if (c[3] === 1) break; } return stack.reverse().reduce((b, c) => over(c, b), [0, 0, 0, 1]); };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    const root = document.getElementById('reader'), seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[aria-hidden]'); }, bad = [], small = [];
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let texts = 0;
    while (walk.nextNode()) { const e = walk.currentNode.parentElement; if (!walk.currentNode.data.trim() || !seen(e) || e.closest('button:disabled, [aria-disabled="true"], option')) continue; texts++; const s = getComputedStyle(e), b = back(e), r = ratio(over(num(s.color), b), b); if (r < 4.5) bad.push([r.toFixed(2), walk.currentNode.data.trim().slice(0, 30), s.color]); if (parseFloat(s.fontSize) < 13) small.push([s.fontSize, walk.currentNode.data.trim().slice(0, 30)]); }
    root.querySelectorAll('button, input:not([type=radio]), textarea, .rd-opt, select, .rd-next a, .rd-start').forEach((e) => { if (!seen(e) || e.disabled || e.getAttribute('aria-disabled') === 'true') return; const s = getComputedStyle(e); if (parseFloat(s.borderTopWidth) < 1 || s.borderTopColor === 'rgba(0, 0, 0, 0)') return; const b = back(e.parentElement), r = ratio(over(num(s.borderTopColor), b), b); if (r < 3) bad.push([r.toFixed(2), 'border of ' + (e.textContent || e.id).trim().slice(0, 24)]); });
    return { texts, bad, small };
  };
  const targets = (min) => [...document.querySelectorAll('#reader button, #reader summary, #reader input:not([type=radio]), #reader textarea, #reader .rd-opt, #reader .rd-word a, #reader select, #reader .rd-toc a, #reader .rd-next a, #reader .rd-card > a, #reader .rd-start')].filter((e) => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 1).map((e) => [Math.round(e.getBoundingClientRect().height), e.textContent.trim().slice(0, 30)]).filter(([h]) => h < min);
  for (const theme of ['ghost', 'paper']) for (const width of [375, 1280, 1920]) {
    const p = await visit({ store: { 'ghost.theme': theme, 'ghost.book.v1': { v: 1, last: 'cpp', b: { cpp: { s: BEG, y: 0, r: ['beg.program', 'beg.printing'], c: ['beg.program'], m: [BEG] } } } }, viewport: { width, height: 900 }, hasTouch: width === 375, hash: '#book/cpp/' + BEG }), at = ` at ${width}, ${theme}`;
    await shown(p); check(await p.evaluate(() => document.documentElement.getAttribute('data-theme') || 'ghost') === theme, 'the theme is on' + at);
    const look = async (what) => { const r = await p.evaluate(contrast); check(r.texts > 10 && !r.bad.length, `R141: contrast of ${what}` + at, r.bad); check(!r.small.length, `R51: no text under 13 px in ${what}` + at, r.small); const t = await p.evaluate(targets, width <= 1000 ? 44 : 32); check(!t.length, `R77: targets of ${what}` + at, t); };
    await look('a section');
    await p.click('[data-r-term="variable"]'); await p.waitForSelector('.rd-card'); await look('a card'); await p.keyboard.press('Escape');
    if (width === 375) { await p.click('.rd-bar button >> nth=1'); await look('the contents'); await p.keyboard.press('Escape'); }
    await p.goto(site.url + '#book/cpp/exp.unique-ptr'); await title(p, 'One owner: std::unique_ptr'); await look('a long section');
    await p.goto(site.url + '#book/cpp'); await title(p, 'The C++ book'); await look('the first page');
    await p.goto(site.url + '#glossary/cpp/pointer'); await title(p, 'pointer'); await look('the glossary');
    await p.context().close();
  }
  let p = await visit({ hash: '#book/cpp/' + BEG }); await shown(p);
  for (const hash of ['#book/cpp/' + BEG, '#book/cpp/exp.unique-ptr', '#book/cpp', '#glossary/cpp/type']) {
    await p.goto(site.url + hash); await p.waitForTimeout(120);
    const o = await p.evaluate(() => ({ h: [...document.querySelectorAll('#reader .rd-page h1, #reader .rd-page h2, #reader .rd-page h3')].filter((h) => h.checkVisibility()).map((h) => +h.tagName[1]), marks: ['header', 'nav', 'main'].map((t) => document.querySelectorAll('#reader ' + t).length > 0) }));
    check(o.h[0] === 1 && o.h.filter((x) => x === 1).length === 1 && o.h.every((x, i) => !i || x <= o.h[i - 1] + 2) && o.marks.every(Boolean), 'R140: one h1 first, and landmarks: ' + hash, o);
  }
  // R50, R51
  for (const width of [1280, 1920]) {
    await p.setViewportSize({ width, height: 900 }); await p.goto(site.url + '#book/cpp/exp.unique-ptr'); await title(p, 'One owner: std::unique_ptr');
    const m = await p.evaluate(() => {
      const lens = [];
      document.querySelectorAll('.rd-col > p:not(.rd-crumb):not(.rd-lead)').forEach((e) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), rows = new Map(); while (w.nextNode()) for (let i = 0; i < w.currentNode.length; i++) { const r = document.createRange(); r.setStart(w.currentNode, i); r.setEnd(w.currentNode, i + 1); const y = Math.round(r.getBoundingClientRect().bottom / 12); rows.set(y, (rows.get(y) || 0) + 1); } const v = [...rows.values()]; v.pop(); lens.push(...v); });
      lens.sort((a, b) => a - b); const s = (q, k) => getComputedStyle(document.querySelector(q))[k];
      return { median: lens[lens.length >> 1], n: lens.length, h1: s('.rd-col h1', 'fontSize'), p: s('.rd-col > p:nth-of-type(3)', 'fontSize'), code: s('.rd-code', 'fontSize'), w: document.querySelector('.rd-col > p').getBoundingClientRect().width };
    });
    check(m.median >= 60 && m.median <= 80 && m.w <= 640 && m.h1 === '34px' && m.p === '17px' && m.code === '15px', `R50, R51: the measure and the sizes at ${width}`, m);
  }
  check(await p.isVisible('.rd-side') && /New words here/.test(await p.textContent('.rd-side')), 'R129: the side column at 1920 names the new words', await p.textContent('.rd-side'));
  // R59, R142
  await p.setViewportSize({ width: 320, height: 700 });
  const wide = () => p.evaluate(() => { const v = document.querySelector('.rd-page'); return { doc: document.documentElement.scrollWidth - innerWidth, page: v.scrollWidth - v.clientWidth, cut: [...document.querySelectorAll('#reader .rd-head *, #reader .rd-bar *')].filter((e) => e.checkVisibility() && (e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1)).map((e) => e.className + ':' + e.textContent), out: [...v.querySelectorAll('*')].filter((e) => e.checkVisibility() && !e.closest('pre') && e.getBoundingClientRect().right > innerWidth + 1).map((e) => e.className + ':' + e.textContent.slice(0, 30)).slice(0, 4) }; });
  for (const [what, css] of [['320 px', ''], ['200% text', '.rd-page,.rd-toc{zoom:2}'], ['text spacing', '.reader *{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}.reader p{margin-bottom:2em!important}']]) {
    await p.setViewportSize({ width: what === '200% text' ? 640 : 320, height: 700 });
    for (const hash of ['#book/cpp/exp.unique-ptr', '#glossary/cpp/pointer', '#book/cpp']) {
      await p.goto(site.url + hash); await p.waitForTimeout(120);
      await p.evaluate((c) => { const s = new CSSStyleSheet(); s.replaceSync(c); document.adoptedStyleSheets = [s]; }, css);
      await p.waitForTimeout(40); const w = await wide(); check(w.doc <= 0 && w.page <= 1 && !w.cut.length, `R59, R142: ${what}, ${hash}`, w);
      await p.evaluate(() => { document.adoptedStyleSheets = []; });
    }
  }
  // R59: print, upright and on its side.
  for (const width of [718, 1046, 1700]) {
    await p.setViewportSize({ width, height: 700 }); await p.goto(site.url + '#book/cpp/exp.unique-ptr'); await title(p, 'One owner: std::unique_ptr'); await p.emulateMedia({ media: 'print' });
    const o = await p.evaluate(() => ({ seen: ['.rd-head', '.rd-toc', '.rd-side', '.rd-bar', '.rd-next', '.main-grid'].filter((q) => document.querySelector(q) && document.querySelector(q).checkVisibility()), col: document.querySelector('.rd-col').getBoundingClientRect().width, all: document.documentElement.scrollHeight >= document.querySelector('.rd-col').scrollHeight && document.querySelector('.rd-page').scrollHeight === document.querySelector('.rd-page').clientHeight }));
    check(!o.seen.length && o.col > 600 && o.all, `R59: print at ${width}: the section alone, whole, in its full width`, o); await p.emulateMedia({ media: null });
  }
  check(await p.evaluate(() => document.querySelectorAll('.rd-page pre').length > 3 && [...document.querySelectorAll('.rd-page pre > *')].every((c) => c.getAttribute('translate') === 'no' || c.closest('[translate="no"]'))), 'R151: code is not translated');
  // R52, R57: the line under the header, and the first and the last page.
  await p.setViewportSize({ width: 768, height: 600 }); const line2 = () => p.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.rd-prog i')).transform).a);
  await p.goto(site.url + '#book/cpp/beg.program'); await title(p, 'What a program is');
  check(await line2() === 0 && await p.isDisabled('.rd-bar button >> nth=0') && await p.locator('.rd-next a').count() === 1, 'R57: the first page has no Previous');
  await p.evaluate(() => { const m = document.querySelector('.rd-page'); m.scrollTop = (m.scrollHeight - m.clientHeight) / 2; }); await p.waitForTimeout(80); const half = await line2();
  await p.evaluate(() => { const m = document.querySelector('.rd-page'); m.scrollTop = m.scrollHeight; }); await p.waitForTimeout(80);
  check(Math.abs(half - 0.5) < 0.02 && await line2() > 0.98, 'R52: the line shows how far down it is', [half, await line2()]);
  const lastOne = site.book.chapters[5].sections.slice(-1)[0];
  await p.goto(site.url + '#book/cpp/' + lastOne.id); await title(p, lastOne.title);
  check(await p.textContent('.rd-next > :last-child') === 'Back to the terminal' && await p.getAttribute('.rd-bar button >> nth=2', 'aria-label') === 'Back to the terminal' && await p.locator('.rd-next a').count() === 1, 'R57: the last page has "Back to the terminal"');
  await p.click('.rd-next button'); await gone(p); check((await record(p)).b.cpp.r.includes(lastOne.id), 'R54: and pressing it marks it read');
  // R146: Tab through a page: what has the focus is never under the header or the bar.
  await p.setViewportSize({ width: 768, height: 600 }); await p.goto(site.url + '#book/cpp/' + BEG); await title(p, 'What a variable is'); await p.focus('.rd-page h1'); const hid = [];
  for (let i = 0; i < 30; i++) { await p.keyboard.press('Tab'); const r = await p.evaluate(() => { const a = document.activeElement, m = document.querySelector('.rd-page'); if (!m.contains(a)) return null; const b = a.getBoundingClientRect(), v = m.getBoundingClientRect(); return b.top < v.top - 1 || b.bottom > v.bottom + 1 ? a.textContent.slice(0, 20) : null; }); if (r) hid.push(r); }
  check(!hid.length, 'R146: the focus is never covered', hid);
  await p.context().close();
});

/* ---------- T15 ---------- */
await part('T15', 'nothing gets in', async () => {
  const p = await visit(); await line(p, 'glossary'); await p.waitForSelector('#rd-find');
  await p.fill('#rd-find', '<img src=x onerror=window.__x=1>'); await p.waitForTimeout(80);
  check(await p.evaluate(() => !window.__x && !document.querySelector('#reader img')), 'R62: markup in the search box stays text');
  for (const hash of ['#book/cpp', '#book/cpp/' + BEG, '#book/cpp/exp.unique-ptr', '#glossary/cpp/type']) {
    await p.goto(site.url + hash); await p.waitForTimeout(150);
    check(await p.evaluate(() => !document.querySelector('#reader [data-track], #reader [data-qid], #reader [data-cmd]')), 'R25: no data-track, data-qid or data-cmd in ' + hash);
  }
  check(!(await p.evaluate(() => window.__csp)).length, 'no CSP report', await p.evaluate(() => window.__csp));
  const code = fs.readFileSync(new URL('../book-reader.js', import.meta.url), 'utf8');
  check(!/data-(track|qid|cmd)\b(?! or)/.test(code.replace(/\/\*[\s\S]*?\*\//g, '')) && !/dataset\.(track|qid|cmd)\b/.test(code), 'R25: nor in book-reader.js');
  check((code.replace(/\/\*[\s\S]*?\*\//g, '').match(/innerHTML/g) || []).length === 1, 'R62: innerHTML in one place');
  check(!/localStorage|sessionStorage|__ghost|recordAttempt|GameState|LearnLog|PromoLog|\bStats\b/.test(code), 'R167: the reader names nothing of grading or storage');
  await p.context().close();
});

/* ---------- T16 ---------- */
await part('T16', 'what is loaded, and when', async () => {
  const ours = (from) => site.asked.slice(from).filter((x) => /book-reader|\/books\//.test(x)).sort();
  let from = site.asked.length, p = await visit(); await line(p, 'start cpp'); await p.waitForTimeout(400);
  check(!ours(from).length, 'R165: a first visit asks for none of the four', ours(from));
  await p.hover('#btn-book'); await p.waitForTimeout(400);
  check(ours(from).join() === '/book-reader.css,/book-reader.js,/books/book-cpp.json,/books/glossary-cpp.json', 'R47: a pointer over BOOK warms them up, once', ours(from));
  await p.context().close();
  p = await visit(); await line(p, 'start cpp'); await p.evaluate(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true })); from = site.asked.length;
  await p.hover('#btn-book'); await p.waitForTimeout(300); check(!ours(from).length, 'R47: not when data is saved'); await p.context().close();
  p = await visit({ hasTouch: true, viewport: { width: 375, height: 700 } }); await line(p, 'start cpp'); from = site.asked.length;
  await p.evaluate(() => document.getElementById('btn-book').dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'touch' }))); await p.waitForTimeout(300); check(!ours(from).length, 'R47: not on touch'); await p.context().close();
  // E82: a book that was used is fetched again some time after a visit begins, without opening it.
  p = await visit({ store: { 'ghost.book.v1': { v: 1, last: 'cpp', b: { cpp: { s: BEG, y: 0, r: [], c: [], m: [] } } } } }); from = site.asked.length; await p.waitForTimeout(8600);
  check(ours(from).length === 4, 'E82: a used book is stored again after a release', ours(from)); await p.context().close();
  // R168, on this machine and without a throttle: far under the limits for a phone.
  p = await visit(); await p.evaluate(() => window.__ghost.BookHost.load({ k: 'book', t: 'cpp', id: '' })); const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => { window.__long = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push(Math.round(e.duration)))).observe({ type: 'longtask' }); });
  const ms = await p.evaluate((b) => new Promise((ok) => { const t = performance.now(); window.__ghost.BookHost.open({ k: 'book', t: 'cpp', id: b }); const look = () => (document.querySelector('.rd-page h1') ? ok(performance.now() - t) : setTimeout(look, 4)); look(); }), BEG); await p.waitForTimeout(500);
  const long = await p.evaluate(() => window.__long);
  const turn = await p.evaluate(() => { const t = performance.now(); document.querySelector('.rd-next a[data-r-next]').click(); return new Promise((ok) => { const look = () => (/Kinds/.test(document.querySelector('.rd-page h1').textContent) ? ok(performance.now() - t) : setTimeout(look, 2)); look(); }); });
  check(ms < 700 && turn < 200, 'R168: warm opening and section change at 4x CPU', { ms, turn }); console.log('     at 4x CPU, in ms: ' + JSON.stringify({ open: Math.round(ms), turn: Math.round(turn), long })); await p.context().close();
});

/* ---------- T17 ---------- */
await part('T17', 'the record', async () => {
  const good = { v: 1, last: 'cpp', b: { cpp: { s: 'beg.types', y: 0.3, r: ['beg.program', 'zzz.gone'], c: [], m: ['beg.changing'] } } };
  let p = await visit({ store: { 'ghost.book.v1': good } });
  await line(p, 'book'); await title(p, 'Kinds of value'); await p.waitForTimeout(100);
  const y = await p.evaluate(() => { const m = document.querySelector('.rd-page'); return [m.scrollTop, 0.3 * m.scrollHeight]; });
  check(Math.abs(y[0] - y[1]) < 40, 'R56: back at the place', y);
  check(/^2 of 60/.test(await p.textContent('.rd-sum')) && /Bookmarks/.test(await p.textContent('.rd-toc')), 'R170: an unknown id is not counted', await p.textContent('.rd-sum'));
  await p.click('.rd-toc a[href="#book/cpp/beg.printing"]'); await title(p, 'Putting words on the screen');
  check(await p.evaluate(() => document.querySelector('.rd-page').scrollTop) === 0, 'R56: a link goes to the top');
  // Two tabs: unions for what was read, the last writer for bookmarks.
  await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('ghost.book.v1')); o.b.cpp.r.push('beg.recap'); localStorage.setItem('ghost.book.v1', JSON.stringify(o)); });
  await p.click('.rd-head [aria-pressed]');
  let r = (await record(p)).b.cpp;
  check(r.r.includes('beg.recap') && r.r.includes('zzz.gone') && r.m.join() === 'beg.changing,beg.printing' && await p.getAttribute('.rd-head [aria-pressed]', 'aria-pressed') === 'true', 'R170, R55: what another tab wrote stays; bookmark on', r);
  await p.click('.rd-head [aria-pressed]'); check((await record(p)).b.cpp.m.join() === 'beg.changing', 'R55: bookmark off');
  await p.evaluate(() => { const m = document.querySelector('.rd-page'); m.scrollTop = 300; }); await p.waitForTimeout(750);
  r = (await record(p)).b.cpp; check(r.s === 'beg.printing' && r.y > 0.05 && r.y < 1, 'R170: the place, 500 ms after scrolling', r);
  await p.click('.rd-next a[data-r-next]'); await title(p, 'Your first program, piece by piece'); check((await record(p)).b.cpp.r.includes('beg.printing'), 'R54: Next marks it read');
  await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('ghost.book.v1')); o.b.cpp.m = window.BEGINNER_BUNDLE.books.cpp.sections.map((s) => s[0]).filter((s) => s !== 'beg.first-program').slice(0, 50); localStorage.setItem('ghost.book.v1', JSON.stringify(o)); });
  await p.click('.rd-head [aria-pressed]');
  check((await record(p)).b.cpp.m.length === 50 && /You have 50 bookmarks\. Remove one first\./.test(await p.textContent('.reader')), 'R55: the 51st is refused');
  // R170: a list full of ids that this book does not have makes room.
  await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('ghost.book.v1')); o.b.cpp.m = Array.from({ length: 50 }, (_, i) => 'x.' + i); o.b.cpp.r = Array.from({ length: 200 }, (_, i) => 'x.' + i); localStorage.setItem('ghost.book.v1', JSON.stringify(o)); });
  await p.click('.rd-head [aria-pressed]'); await p.click('.rd-next a[data-r-next]'); await p.waitForFunction(() => !/first-program/.test(location.hash)); r = (await record(p)).b.cpp;
  check(r.m.join() === 'beg.first-program' && r.r[0] === 'beg.first-program', 'R170: unknown ids give way when a list is full', r);
  // R53: the count of a chapter; the focus on a chapter and what is folded survive a mark.
  await p.goBack(); await title(p, 'Your first program, piece by piece');
  check(await p.textContent('.rd-toc details:not(.rd-marks) summary em') === '1/10', 'R53: chapter 1: 1 of 10', await p.textContent('.rd-toc details:not(.rd-marks) summary em'));
  await p.evaluate(() => { document.querySelectorAll('.rd-toc details').forEach((d) => { d.open = false; }); document.querySelectorAll('.rd-toc summary')[3].focus(); });
  const chapter = await focus(p); await p.evaluate(() => document.querySelector('.rd-head [aria-pressed]').click()); await p.evaluate(() => document.querySelector('.rd-head [aria-pressed]').click());
  check(await p.locator('.rd-toc details[open]').count() === 0 && await focus(p) === chapter && /^summary:/.test(chapter), 'R53: a mark leaves the folded chapters and the focus alone', [chapter, await focus(p)]);
  // R54: a recap has no checkpoint: read is done.
  await p.goto(site.url + '#book/cpp/beg.recap'); await p.waitForFunction(() => /recap/i.test(document.querySelector('.rd-page h1').textContent));
  await p.evaluate(() => document.querySelector('.rd-end').scrollIntoView()); await p.waitForTimeout(200);
  check((await record(p)).b.cpp.c.includes('beg.recap') && /finished/.test(await p.evaluate(() => document.querySelector('.rd-toc a[href="#book/cpp/beg.recap"]').textContent)), 'R54: a recap that was read is done');
  // Cleared in another tab: closing here writes nothing back.
  await p.evaluate(() => localStorage.removeItem('ghost.book.v1')); await p.keyboard.press('Escape'); await gone(p);
  check(await p.evaluate(() => localStorage.getItem('ghost.book.v1')) === null, '8.2: a reset in another tab stands');
  await line(p, 'book cpp 1.3'); await shown(p);
  check(await app(p, (a, g) => g.Achievements.has('first_page')), 'E79: first_page');
  await p.keyboard.press('Escape'); await gone(p);
  const json = await app(p, (a) => JSON.stringify(a.state.state)), rec = await p.evaluate(() => localStorage.getItem('ghost.book.v1'));
  await line(p, 'import'); await p.keyboard.type(json.replace(/\n/g, '')); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  check(await p.evaluate(() => localStorage.getItem('ghost.book.v1')) === rec, '8.2: import keeps it');
  await line(p, 'reset'); await line(p, 'yes'); await p.waitForTimeout(100);
  check(await p.evaluate(() => !localStorage.getItem('ghost.book.v1') && !localStorage.getItem('ghost.gloss.v1')), '8.2: reset clears it');
  await p.context().close();

  for (const [what, value] of [['broken JSON', '{"v":1,'], ['another version', '{"v":2,"b":{}}'], ['70,000 characters', JSON.stringify({ v: 1, last: 'cpp', b: { cpp: { s: 'beg.types', x: 'x'.repeat(70000) } } })], ['wrong shapes', '{"v":1,"last":7,"b":{"cpp":{"s":4,"y":"x","r":"beg","c":{"a":1},"m":[1,null,"<b>"]}}}'], ['a list', '{"v":1,"last":"cpp","b":[]}']]) {
    p = await visit({ store: { 'ghost.book.v1': value, 'ghost.gloss.v1': value } });
    await line(p, 'book'); check(await shown(p) === 'The C++ book', 'R170: opens as new with ' + what, await shown(p));
    await p.click('.rd-start'); await title(p, 'What a program is'); await p.click('.rd-next a[data-r-next]'); await title(p, 'Putting words on the screen');
    check(((await record(p)).b.cpp || {}).s === 'beg.printing' && (await record(p)).b.cpp.r.join() === 'beg.program', 'R170: and works on with ' + what, await record(p));
    await p.context().close();
  }
  p = await visit(); await p.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; Storage.prototype.getItem = () => { throw new Error('no'); }; });
  await line(p, 'book cpp 1.1'); await title(p, 'What a program is'); await p.click('.rd-next a[data-r-next]'); await title(p, 'Putting words on the screen');
  check(/^1 of 60/.test(await p.textContent('.rd-sum')), 'R170: storage that throws: the record lasts for the visit', await p.textContent('.rd-sum'));
  await p.context().close();
});

/* ---------- T18 ---------- */
await part('T18', 'the other six tracks', async () => {
  const p = await visit(), names = { python: 'Python', sql: 'SQL', javascript: 'JavaScript', rust: 'Rust', cuda: 'CUDA', hip: 'HIP' };
  const ask = async (words, t) => {
    await clearScreen(p); await line(p, words); const text = flat(await screen(p));
    check(!await isOpen(p) && text.includes(`The ${await app(p, (a, g, x) => g.TRACK_META[x].label, t)} book arrives in v5.1. Until then, these are its lessons:`) && /CONCEPTS/.test(text), 'R23: `' + words + '`', text.slice(0, 300));
  };
  for (const t of Object.keys(names)) await ask('book ' + t, t);
  await line(p, 'start cpp');
  const q = await app(p, (a) => a.currentQ.id);
  await ask('book python', 'python'); await ask('book hip', 'hip');
  check(await app(p, (a) => a.currentQ.id) === q && await app(p, (a) => a.state.getActiveTrack()) === 'cpp', 'R23: the learner stays on the question');
  await line(p, 'exit'); await line(p, 'start sql'); await ask('book', 'sql');
  check(!await p.isVisible('#btn-book'), 'no BOOK button for a track without a book');
  await line(p, 'book 1.4'); check(await shown(p) === 'What a variable is', '`book 1.4` in SQL is the C++ book'); await p.keyboard.press('Escape'); await gone(p);
  await line(p, 'glossary input'); check(/What goes in\./.test(await screen(p)) && /`start sql beginner 2`/.test(await screen(p)), 'R23: `glossary` works there');
  await p.context().close();
  const f = await visit(); await line(f, 'book python');
  check(!await app(f, (a, g) => g.Achievements.has('first_page')) && !await record(f), 'R23: no first_page');
  await f.context().close();
});

/* ---------- T19 ---------- */
await part('T19', 'the palette and the update banner over the reader', async () => {
  for (const [who, store] of [['a fresh visitor', {}], ['a returning learner', { 'ghost.book.v1': { v: 1, last: 'cpp', b: { cpp: { s: BEG, y: 0, r: [BEG], c: [], m: [] } } } }]]) {
    const p = await visit({ store }); await line(p, 'book'); await shown(p);
    const list = await palette(p, ''); check(/Close the book/.test(list[0]) && list.filter((x) => /^\d\.\d+ /.test(x)).length === 60, 'R36: Ctrl+K over the reader, ' + who, list.slice(0, 3));
    await p.keyboard.type('1.5'); await p.keyboard.press('Enter'); check(await title(p, 'Kinds of value'), 'a section from the palette, ' + who);
    await p.evaluate(() => { document.getElementById('update-banner').hidden = false; });
    const top = await p.evaluate(() => { const r = document.getElementById('update-dismiss').getBoundingClientRect(); return document.getElementById('update-dismiss').contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) && !document.getElementById('update-banner').inert; });
    check(top, 'R39: the banner is on top and works, ' + who);
    await p.click('#update-dismiss'); check(await isOpen(p) && await p.evaluate(() => document.getElementById('reader').contains(document.activeElement)), 'R39: after it the focus is in the book', await focus(p));
    check(await p.evaluate(() => getComputedStyle(document.querySelector('.ticker-track')).animationPlayState) === 'paused', 'R39: the ticker pauses');
    await p.context().close();
  }
  // R39: reading is not practice time.
  const p = await visit(); await line(p, 'start cpp'); await line(p, 'book'); await shown(p);
  const t = () => app(p, (a, g) => { g.Stats.visibility(true, Date.now()); return localStorage.getItem('ghost.stats.v1'); }), before = await t();
  for (let i = 0; i < 12; i++) { await p.keyboard.press('ArrowDown'); await p.waitForTimeout(250); }
  check(await t() === before, 'R39: no practice time while reading'); await p.context().close();
});

/* ---------- the page as it ships ---------- */
await part('SHIPPED', 'nothing of it shows while no book is final', async () => {
  const html = site.files.get('/shipped.html');
  if (!/\/\*@BOOKS_ON\*\/\[\]\/\*@END_BOOKS_ON\*\//.test(html)) { check(true, ''); return; }   // a book is out
  const from = site.asked.length, p = await visit({ file: 'shipped.html', hash: '#book/cpp/' + BEG });
  await p.waitForTimeout(200);
  check(!await isOpen(p), 'an address does nothing');
  await line(p, 'book'); check(/Unknown command: book/.test(await screen(p)) && !await isOpen(p), '`book` is no command');
  await clearScreen(p); await line(p, 'help'); check(!/glossary|\bbook\b/i.test(await screen(p)), 'help does not name it');
  await p.keyboard.type('boo'); await p.keyboard.press('Tab'); check(await app(p, (a) => a.inputBuffer) === 'boo', 'nor does Tab'); await app(p, (a) => a._replaceBuffer(''));
  check(!(await palette(p, 'book')).some((x) => /C\+\+ book|Open the glossary/.test(x)), 'nor the palette'); await p.keyboard.press('Escape');
  await line(p, 'start cpp');
  check(!await p.isVisible('#btn-book') && !/Read more/.test(await p.textContent('#active-question')), 'no button and no line');
  check(!await p.evaluate(() => !!window.__ghost.app._tryMetaCommand('book') || !!window.__ghost.app._tryMetaCommand('glossary x')), 'in a track the words are answers');
  for (let i = 0; i < 2; i++) { await app(p, (a) => a._replaceBuffer('x')); await p.keyboard.press('Control+Shift+Enter'); await idle(p); await p.waitForTimeout(60); }
  check(!/`book`/.test(await screen(p)), 'no line after a second miss');
  check(!site.asked.slice(from).some((x) => /book-reader|\/books\//.test(x)), 'and no file of it is asked for');
  await p.context().close();
});

check(!errors.length, 'no page errors', errors);
await browser.close(); await site.close(); await begSite.close();
console.log(failed ? `\n${failed} of ${failed + passed} checks failed` : `\nREADER OK: ${passed} checks`);
process.exit(failed ? 1 : 0);
