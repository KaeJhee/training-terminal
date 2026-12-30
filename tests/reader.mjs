/**
 * The book reader in a browser: T1-T20 of docs/v5/READER.md section 9, on the fixture
 * books, from tests/lib/book_site.mjs. The part SHIPPED takes the page as built instead: with the books
 * that are open in it, and with none. COURSE is the course of docs/data, on its sample;
 * PROJECT its guided projects, on the sample and, once it is written, on the real one.
 *
 *   PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tests/reader.mjs [T3 T7 WRITTEN:python ...]
 *
 * Needs Python, as build.py does. It runs its own server. BROWSER=firefox takes another browser than Chrome, CHANNEL=msedge the installed Edge. Exit 0 when every check is green.
 */
import { spawnSync } from 'child_process';
import { createHash } from 'crypto';
import fs from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';
import { begSeed } from './lib/beg_seed.mjs';
import { bookSite, withMarks } from './lib/book_site.mjs';
import { loadCourses } from './lib/template_extract.mjs';

const pw = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const COURSES = loadCourses();   // the books beside the tracks: { data: { label, title, langs, about }, ... }
const kind = process.env.BROWSER || 'chromium', type = pw[kind] || pw.default[kind];   // index.mjs, or index.js as in CI
const only = process.argv.slice(2);
const site = await bookSite(), begSite = await bookSite({ beg: ['cpp'] }), widgets = await bookSite({ on: ['cpp', 'cuda', 'sql', 'javascript', 'python'] });
const BEG = 'beg.variables', WALL = 15000;
const browser = await type.launch(kind === 'chromium' && process.env.CHANNEL ? { channel: process.env.CHANNEL } : {});
let failed = 0, passed = 0;
const errors = [];
function check(ok, name, detail) {
  if (ok) { passed++; return; }
  failed++;
  console.log('FAIL ' + name + (detail === undefined ? '' : '\n     ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 700)));
}
async function part(id, title, fn) {
  if (only.length && !only.some((x) => x.split(':')[0] === id)) return;
  const before = failed;
  try { await fn(); } catch (e) { const st = String(e.stack || e), at = (st.match(/reader\.mjs:\d+(:\d+)?/g) || []).join(' < '); check(false, `${id} stopped at ${at || 'an unknown line'}`, st.slice(0, 900)); }
  for (const s of [site, begSite, widgets]) { s.fail.clear(); s.wait.clear(); s.type.clear(); }   // a part that stopped leaves nothing to the next
  console.log(`${failed === before ? 'PASS' : 'FAIL'} ${id} ${title}`);
}

/* ---------- a page and what a person does on it ---------- */
async function visit({ hash = '', motion = 'off', store = {}, at = site, file = '', seed = true, wait = true, boot = false, ...ctx } = {}) {
  if (kind === 'firefox') delete ctx.isMobile;   // it has no such mode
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

/** For T9 and T14, in the page: contrast and size of every text, edges of controls; controls lower than `min`. */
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
  check(/book \[track\]/.test(await screen(p)) && /glossary \[word\]/.test(await screen(p)), '`help` names both');

  // In a track.
  await line(p, 'start cpp');
  const qid = await app(p, (a) => a.currentQ.id), home = await p.evaluate((q) => window.BEGINNER_BUNDLE.books.cpp.of[q], qid);
  check(qid === 'cpp_intro_01' && home === BEG, 'the index has a section for cpp_intro_01', { qid, home });
  check(/Read more: 1\.4 What a variable is/.test(await p.textContent('#active-question')), 'R16: the line on the question card at 1280');
  check(await p.isVisible('#btn-book'), 'R16: BOOK beside REF');
  const ledger = await p.evaluate(() => localStorage.getItem('ghost.learn.v1'));
  await clearScreen(p); await line(p, 'glossary variable');
  const text = await screen(p), rows = text.split('\n').filter((l) => l.trim()), said = await p.evaluate(() => window.__said.slice(-1)[0]);
  check(!await isOpen(p) && /labelled box/.test(flat(text)) && /Taught in 1\.4 What a variable is, in the C\+\+ book\./.test(flat(text)) && /Type `glossary` for the whole list\./.test(text) && rows.length >= 5 && rows.length <= 11, 'R14: `glossary variable` prints the entry', text);
  check(/^variable: /.test(said) && ledger === await p.evaluate(() => localStorage.getItem('ghost.learn.v1')), 'R14: said once, no hint recorded', said);
  await line(p, 'glossary std::move');
  check(/std::move/.test(await screen(p)), 'R14: a word with std::');
  await line(p, 'glossary zzz');
  check(/No word like that yet/.test(await screen(p)), 'R14: a word that is not there');
  check(/No word like that yet in the C\+\+ glossary\./.test(flat(await screen(p))), 'R14: and in which glossary', await screen(p));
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
  p = await bare('#book/cpp/1.4');
  check(await shown(p) === 'What a variable is' && (await where(p)).hash === '#book/cpp/' + BEG, 'R20: a number without the index', await where(p)); await p.context().close();
  site.fail.clear();
  p = await visit();
  await p.evaluate(() => { const b = window.BEGINNER_BUNDLE.books.cpp; b.sections = b.sections.filter(([id]) => id !== 'beg.types'); });
  await line(p, 'book cpp 1.4'); await title(p, 'What a variable is');
  await p.click('.rd-next a[data-r-next]'); await title(p, 'Kinds of value'); await p.click('.rd-next a[data-r-next]'); await p.waitForFunction(() => !/types/.test(location.hash)); await p.goBack();
  check(await title(p, 'Kinds of value') && await isOpen(p), 'R63: an old page with a newer book: Back to a section that its index does not have');
  await p.context().close();
  p = await visit({ hash: '#book/cpp/1.4' });
  check(await shown(p) === 'What a variable is' && (await where(p)).hash === '#book/cpp/' + BEG, 'R20: an address with a number', await where(p));
  await p.reload(); await ready(p); check(await shown(p) === 'What a variable is', 'R20: and a reload of it');
  // The scroll of a section goes on for a moment after Esc.
  const warned = []; p.on('console', (m) => { if (/book reader/.test(m.text())) warned.push(m.text()); });
  await p.evaluate(() => { window.__old = document.querySelector('.rd-page'); }); await p.keyboard.press('Escape'); await gone(p);
  await p.evaluate(() => window.__old.dispatchEvent(new Event('scroll'))); await p.waitForTimeout(50);
  check(!warned.length, 'R31: a scroll that is still running when the book closes', warned); await p.context().close();
  for (const hash of ['#book/cpp/9.9', '#book/cpp/beg.nothing', '#book/python/beg.variables', '#book', '#glossary/latin']) {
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
  check(/book \[track\]/.test(await screen(p)) && /glossary \[word\]/.test(await screen(p)), '`help` in the tier names both');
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
  const order = await app(p, (a, g) => { const all = g.BookHost.sections('cpp'); return g.BookHost.weak('cpp', [[2, 0], [1, 2]].map((l) => ({ read: l.map((i) => ({ kind: 'book', ref: all[i].id })) }))).map((s) => s.no); });
  check(order.join() === '1.1,1.2,1.3', 'R19: in the order of the book, each once', order);
  await p.click('#active-question a[href^="#book/cpp/"]');
  check(links[0].endsWith(await shown(p)), 'R19: the link opens it');
  await p.context().close();
});

await part('T1c', 'exam result (R19) in every track whose book is open, with the real tiers and books', async () => {
  const real = await bookSite({ shipped: true });
  const p = await visit({ at: real, seed: false });
  const tracks = await app(p, (a, g) => {
    ['cuda', 'hip'].forEach((t) => { a.state.state.completed[t][g.QUESTIONS[t].introductory[0].id] = true; });   // one answer from before keeps a locked track open
    return g.TRACKS.filter((t) => g.BookHost.sections(t).length);
  });
  check(tracks.length === JSON.parse(/\/\*@BOOKS_ON\*\/(.*?)\/\*@END_BOOKS_ON\*\//.exec(fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'))[1]).filter((t) => !COURSES[t]).length, 'R19: every open book is looked at', tracks);
  for (const t of tracks) {
    await line(p, `start ${t} beginner exam`);
    const groups = await p.evaluate((x) => window.BEGINNER_BUNDLE.tracks[x].groups, t);
    check(await app(p, (a) => a.mode !== 'IDLE'), `R19: the ${t} exam starts`);
    await clearScreen(p);
    for (let i = 0; i < 13 && await app(p, (a) => a.mode !== 'IDLE'); i++) await line(p, 'skip');
    await p.waitForFunction(() => window.__ghost.app.mode === 'IDLE', null, { timeout: 5000 });
    const text = flat(await screen(p)), links = await p.$$eval(`#active-question a[href^="#book/${t}/"]`, (l) => l.map((a) => [a.getAttribute('href').split('/')[2], a.textContent]));
    const bare = groups.filter((g) => text.includes(`· ${g.label}: `) && !g.read.some((r) => r.kind === 'book' && links.some(([id]) => id === r.ref)));
    check(groups.every((g) => text.includes(`· ${g.label}: `)) && !bare.length, `R19: ${t}: each weak group has a section on the card`, { bare: bare.map((g) => g.label), links });
    check(text.includes('In the book: · ') && links.every(([, name]) => text.includes(`\`book ${t} ${name.split(' ')[0]}\``)), `R19: ${t}: and the terminal names the same ones`, text.slice(-700));
    if (links.length) {
      await p.click(`#active-question a[href="#book/${t}/${links[0][0]}"]`);
      check(links[0][1].endsWith(await shown(p)), `R19: ${t}: the link opens it`, links[0]);
      await p.keyboard.press('Escape'); await gone(p);
    }
  }
  await p.context().close(); await real.close();
});

/* ---------- T2 ---------- */
await part('T2', 'refusals and the grammar', async () => {
  const p = await visit();
  const parse = (s) => p.evaluate((x) => !!window.__ghost.app._tryMetaCommand(x), s);
  await line(p, 'start cpp');
  for (const s of ['book', 'book cpp', 'book 1.4', 'book c++ 1.4', 'book cpp beg.types', 'glossary', 'glossary integer division', 'glossary std::unique_ptr', 'glossary cuda kernel', 'glossary c++ a b c d']) check(await parse(s), 'R21: a command: ' + s);
  for (const s of ['book = 4', 'book cpp 1.4 now', 'book x', 'book(1)', 'book\n', 'book 1', 'glossary(x)', 'glossary = 1', 'glossary "a"', 'glossary a b c d e', 'glossary c++ a b c d e', 'glossary cuda = 1', 'books', 'int book;']) check(s === 'book\n' || !await parse(s), 'R21: an answer: ' + s);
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
  await Promise.all([p.waitForNavigation(), p.evaluate(() => { setTimeout(() => location.reload(), 10); })]); await ready(p);   // like a person: Playwright's own reload loses history.state in Firefox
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
  const store = {}, KEYS = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!/^ghost\.(book|gloss|achv|achievements|stats|work)/.test(k)) o[k] = localStorage.getItem(k); } return JSON.stringify(o, Object.keys(o).sort()); };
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
  const locks = await p.$$eval('.rd-page [data-r-qid].is-locked', (l) => l.map((x) => [x.textContent, x.title]));
  check(locks.length === 2 && locks[1][0] === 'cpp_exp_08' && locks.every((x) => x[1] === 'opens after Intermediate'), 'R24: a page says each reason once', locks);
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
  check((await app(b, (a, g) => g.BookHost.state('cpp_exp_02'))).why === 'opens after Intermediate', 'R24: a later tier names the tier before it, also for a new learner', await app(b, (a, g) => g.BookHost.state('cpp_exp_02')));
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
  check(await p.getAttribute('.reader', 'data-busy') === 'Opening the glossary' && (await p.evaluate(() => window.__said)).includes('Opening the glossary') && await p.evaluate(() => (() => { const s = getComputedStyle(document.querySelector('.reader'), '::before'); return ['"Opening the glossary"', 'attr(data-busy)'].includes(s.content) && parseFloat(s.height) < 50 && parseFloat(s.width) < 400; })()), 'R45: then it is, on screen and aloud', await p.evaluate(() => window.__said));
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
  const real = site.files.get('/books/book-cpp.json'), names = () => p.evaluate(async () => { const out = []; for (const k of await caches.keys()) out.push(...(await (await caches.open(k)).keys()).map((r) => r.url).filter((u) => /book-cpp/.test(u))); return out; });
  for (const [what, body, type] of [['a sign-in page', '<html>Sign in</html>', 'text/html; charset=utf-8'], ['the notice of a filter', 'Blocked by the network policy.', 'text/plain'], ['an error in JSON', '{"error":"blocked"}', 'application/json'], ['half of the file', String(real).slice(0, 5000), 'application/json']]) {
    site.files.set('/books/book-cpp.json', body); site.type.set('/books/book-cpp.json', type);
    await line(p, 'book'); await p.waitForTimeout(400); check(/did not load|was updated/.test((await note(p)).text), `E82: ${what} instead of the book`, await note(p));
    check(!(await names()).length, `E82: ${what} is not stored`, await names());
    site.files.set('/books/book-cpp.json', real); site.type.clear();
    if (what !== 'half of the file') { await p.keyboard.press('Escape'); await gone(p); await p.reload(); await ready(p); }
  }
  await p.click('text=Try again'); check(await shown(p) === 'The C++ book', 'E82: was not stored, so Try again gets the book'); await p.waitForTimeout(200);
  const kept = await p.evaluate(async () => { const out = []; for (const k of await caches.keys()) out.push(...(await (await caches.open(k)).keys()).map((r) => r.url).filter((u) => /book-cpp/.test(u))); return out; });
  check(kept.length === 1 && /\?v=[0-9a-f]{12}$/.test(kept[0]), 'E82: stored once, without the number of the try', kept);
  drop(true); await p.reload(); await ready(p); check(await shown(p) === 'The C++ book', 'E82: and found again without a connection'); drop(false);
  await w.close();
});

/* ---------- widgets ---------- */
const CPP = '#book/cpp/', PARTS = '#book/cuda/beg.parts', DOING = '#book/cuda/beg.doing', CELLS = (t) => `#book/${t}/beg.cells`;
/** A widget by its title. */
const box = (p, name, nth = 0) => p.locator('.rd-w', { has: p.locator(`h3:text-is("${name}")`) }).nth(nth);
const button = (w, name) => w.locator(`button:text-is("${name}")`);
const off = (l) => l.getAttribute('aria-disabled').then((x) => x === 'true');
const words = (l) => l.innerText().then(flat);
/** Collects what the live regions of the widgets say from now on: one entry for each change. */
const listen = (p) => p.evaluate(() => {
  window.__log = [];
  document.querySelectorAll('.rd-w [role=status]').forEach((e) => new MutationObserver(() => { const t = e.textContent.replace(/\s+/g, ' ').trim(); if (t) window.__log.push(t); }).observe(e, { childList: true, characterData: true, subtree: true }));
});
const heard = (p) => p.evaluate(() => window.__log.splice(0));
const widgetsOf = async (hash, more = {}) => { const p = await visit({ at: widgets, hash, ...more }); await shown(p); await p.waitForTimeout(80); await listen(p); return p; };
const stepOf = (w) => w.locator('.rd-pos').textContent();
const nameOf = (w) => w.locator('.rd-stage').getAttribute('aria-label');
/** Everything that moves in the stage right now: what, how far, for how long. */
const moving = (w) => w.locator('.rd-stage').evaluate((s) => s.getAnimations({ subtree: true }).map((a) => ({ end: a.effect.getComputedTiming().endTime, travel: a.effect.getKeyframes().some((k) => /translate|scale/.test(k.transform || '')) })));

/* ---------- T9 ---------- */
await part('T9', 'the widgets: keyboard, touch, what they say, how they move', async () => {
  // Anatomy, by keyboard (R75, R90-R93).
  let p = await widgetsOf(CPP + BEG), w = box(p, 'Tap a piece to see what it does');
  const names = (x) => x.locator('.rd-parts button').evaluateAll((l) => l.map((b) => b.getAttribute('aria-label')));
  check((await names(w)).join(' / ') === 'int, the type, 1 of 5 / loaves, the name, 2 of 5 / equals sign, 3 of 5 / 12, the value, 4 of 5 / semicolon, 5 of 5', 'R92: the names of the pieces', await names(w));
  check(await w.locator('[role=toolbar]').count() === 1 && await w.locator('.rd-parts [tabindex="0"]').count() === 1 && /^Five pieces\. Start with the first one\.$/.test((await w.locator('[role=status]').innerText()).trim()), 'R91: a toolbar with one Tab stop');
  const tall = async (x) => Math.round(100 * (await x.boundingBox()).height) / 100, h0 = await tall(w), here = () => p.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent);
  await w.locator('.rd-parts button').first().focus(); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
  check(/^equals sign/.test(await here()) && await w.locator('[aria-pressed=true]').count() === 0 && !(await heard(p)).length, 'R91: arrows move the focus and choose nothing', await here());
  await p.keyboard.press('End'); check(/^semicolon/.test(await here()), 'R91: End'); await p.keyboard.press('ArrowRight'); check(/^semicolon/.test(await here()), 'R91: and no further');
  await p.keyboard.press('Home'); await p.keyboard.press('Enter');
  let said = await heard(p);
  check(said.length === 1 && said[0] === 'int The type. Says what kind of value fits in the box: a whole number.' && await w.locator('[aria-pressed=true]').textContent() === 'int', 'R76, R91: Enter chooses, one message', said);
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('Space');
  check(await w.locator('[aria-pressed=true]').textContent() === 'loaves' && await w.locator('.is-seen').count() === 2 && await tall(w) === h0, 'R91, R93: Space too; what was seen has a dot; nothing jumps', [h0, await tall(w)]);
  check(await w.locator('.rd-parts button').evaluateAll((l) => l.map((b) => getComputedStyle(b, '::after').width).join()) === '5px,5px,auto,auto,auto', 'R93: the dot is there to see', await w.locator('.rd-parts button').evaluateAll((l) => l.map((b) => getComputedStyle(b, '::after').width).join()));
  check(await w.locator('.rd-parts button').nth(1).evaluate((b) => ['altKey', 'ctrlKey', 'metaKey', 'shiftKey'].every((k) => b.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', [k]: true, bubbles: true, cancelable: true })))) && /^loaves/.test(await here()), 'R91: Alt+Left and its like stay with the browser');
  await p.keyboard.press('Tab'); check(!await w.evaluate((x) => x.contains(document.activeElement)), 'R91: Tab leaves it'); await p.keyboard.press('Shift+Tab'); check(/^loaves/.test(await here()), 'and comes back to the same piece', await here());
  await p.context().close();
  p = await widgetsOf(DOING, { motion: 'full' }); w = box(p, 'Tap a piece to see what it does');
  const rows = await w.locator('.rd-line').evaluateAll((l) => l.map((r) => [...r.children].map((b) => b.textContent).join(' ') + '|' + parseFloat(getComputedStyle(r).paddingLeft)));
  check(rows.length === 3 && rows[0] === '__global__ void fill (int* out) {|0' && /^out\[0\] = 12;\|[1-9]/.test(rows[1]) && rows[2] === '}|0', 'R93: line breaks and indentation stay', rows);
  check((await names(w))[3] === 'round bracket int star out closing round bracket, the parameter, 4 of 7' && (await names(w))[4] === 'brace, the start of the body, 5 of 7', 'R92: signs in words', await names(w));
  check(await w.locator('.rd-parts button').first().evaluate((b) => { const s = getComputedStyle(b); return s.transitionProperty.split(', ').every((x) => /color/.test(x)) && parseFloat(s.transitionDuration) === 0.12; }), 'R93: only the colour changes, in 120 ms');
  await w.locator('.rd-parts button').nth(3).click(); check(await w.locator('.rd-word a').isVisible(), 'R90: a piece with a word has a link to it');
  await w.locator('.rd-parts button').nth(1).click(); check(!await w.locator('.rd-word a').count(), 'and the others have none');
  await p.context().close();

  // The names of the pictures (R102): one scene of each kind of part, step 2.
  p = await widgetsOf(PARTS);
  for (const [title2, want] of [['Copying a box', 'a, int, holds 4, read. b, int, holds 4, new.'], ['Two labels, one box', 'loaves, int, holds 12. rolls, int, holds an unknown value. bread, a label on loaves, new.'],
    ['A label walks along a row', 'trays, a row of 6: 3, 1 read, 4, 1, 5, empty. it, a label on trays[1]. The screen shows 1.'], ['Calling a function', 'call of main, trays 3. call of doubled, n 3, on top, new.'],
    ['Arrows', 'first, on the stack, points to A. spare, on the stack, holds 7, read. A, on the heap, Node, value 1, next points to B, written. B, on the heap, Node, value 2, next points to nothing, new.'],
    ['Two threads and a lock', 'one: adds 1, written. two: holds the lock. owners, 2 of 2.'], ['One question, two roads', 'if (trays > 5) bake();, with bake(); lit. trays > 5? Yes.'],
    ['From text to numbers', 'kernel.cu, your text. nvcc, compiler. program, for the card, new.'], ['Threads in warps', 'threads, 2 rows of 8, in groups of 4 called warp, working: 0 2 4 6 8 10 12 14.'], ['Row by row', 'cells, 3 rows of 4, seen: 0-4, now at row 1 column 1.']]) {
    w = box(p, title2); await button(w, 'Next').click(); check(await nameOf(w) === want, 'R102: ' + title2, await nameOf(w));
  }
  w = box(p, 'Arrows'); await button(w, 'Next').click(); check(/A, on the heap, Node, value 1, next points to B, where nothing is any more\./.test(await nameOf(w)) && await w.locator('.is-now .is-dead').count() > 0 && /nothing there/.test(await w.locator('.is-now').innerText()), 'R102: an arrow to something that is gone', await nameOf(w));
  w = box(p, 'Calling a function'); await button(w, 'Next').click(); await button(w, 'Next').click(); check(/order, Order, loaves 12, rolls 30, new\./.test(await nameOf(w)), 'R102: an object', await nameOf(w));
  const tags = await p.locator('.rd-layer.is-now').evaluateAll((l) => l.map((x) => x.innerText).join(' '));
  check(['new', 'read', 'written', 'gone', 'this way'].every((x) => tags.includes(x)), 'R78: a changed part has a word', tags);
  // What colour says, a shape says too (R78).
  const shape = (name, sel) => box(p, name).locator('.is-now .rd-g').evaluateAll((l, s) => { const look = (e) => e && getComputedStyle(e).borderTopStyle + ' ' + getComputedStyle(e, '::after').width; return [look(l.find((e) => e.matches(s))), look(l.find((e) => !e.matches(s)))]; }, sel);
  check((await shape('Row by row', '.is-seen')).join() === 'solid 5px,solid auto' && (await shape('Threads in warps', '.is-off')).join() === 'dashed auto,solid auto', 'R78: seen cells have a dot, waiting ones a dashed edge', [await shape('Row by row', '.is-seen'), await shape('Threads in warps', '.is-off')]);
  // Every arrow lands on its part, at both widths, and the memory goes one above the other on a phone (R104).
  w = box(p, 'Arrows'); await button(w, 'Back').click();
  for (const width of [1280, 375]) {
    await p.setViewportSize({ width, height: 800 }); await p.waitForTimeout(150);
    const o = await w.locator('.is-now').evaluate((l) => {
      const at = (k) => l.querySelector(`[data-r-k="${k}"]`).getBoundingClientRect(), box0 = l.getBoundingClientRect(), ends = [...l.querySelectorAll('.rd-wires path')].filter((x, i) => i % 2 === 0).map((x) => { const e = x.getPointAtLength(x.getTotalLength()); return [e.x + box0.left, e.y + box0.top]; });
      return { ends: ends.map(([x, y], i) => { const t = at(['A', 'B'][i]); return Math.min(Math.abs(x - t.left), Math.abs(x - t.right)) < 5 && y > t.top && y < t.bottom && x < box0.right; }), above: at('spare').bottom < at('A').top };
    });
    check(o.ends.length === 2 && o.ends.every(Boolean) && o.above === (width === 375), `R104: arrows and memory at ${width}`, o);
  }
  // At 375 a wide row scrolls to its marked cell (R104).
  w = box(p, 'Twelve lanes');
  const seenIn = (sel) => w.locator('.is-now').evaluate((l, s) => { const c = l.querySelector('.rd-cells, .rd-gs').getBoundingClientRect(), x = l.querySelector(s).getBoundingClientRect(); return x.left >= c.left - 1 && x.right <= c.right + 1; }, sel);
  check(await seenIn('.is-write'), 'R104: the last cell is in view'); await button(w, 'Next').click(); check(await seenIn('.is-read'), 'R104: then the first');
  w = box(p, 'Threads in one long line'); check(await seenIn('.is-at'), 'R104: a wide grid too');
  const near = await p.locator('.is-now .rd-gs').evaluateAll((l) => l.map((g) => Math.min(...[...g.children].map((c, i, all) => { const a = c.getBoundingClientRect(), n = all[i + 1] && all[i + 1].getBoundingClientRect(); return n && n.top === a.top ? n.left - a.right : 4; })))); check(near.every((x) => x > 3), 'R104: no cell of a grid lies over the next', near); await button(w, 'Next').click(); check(await seenIn('.is-at'), 'R104: and back');
  check(await p.evaluate(() => document.querySelector('.rd-page').scrollWidth <= document.querySelector('.rd-page').clientWidth + 1), 'R104: the page itself does not scroll sideways');
  await p.context().close();

  // The player (R101, R105) by keyboard.
  p = await widgetsOf(CPP + BEG, { motion: 'full' }); w = box(p, 'Two boxes on a shelf'); const h1 = await tall(w);
  const lit = () => w.locator('.rd-walk > .is-lit').evaluateAll((l) => l.map((x) => [...x.parentNode.children].indexOf(x) + 1).join());
  check(await stepOf(w) === 'Step 1 of 3' && await off(button(w, 'Back')) && !await off(button(w, 'Next')) && await lit() === '1', 'R101: at the start');
  await button(w, 'Next').focus(); await p.keyboard.press('Enter'); said = await heard(p);
  check(await stepOf(w) === 'Step 2 of 3' && said.length === 1 && said[0] === 'The second line makes another box. The first one has not changed.' && await lit() === '2', 'R101, R102, R105: Enter on Next: one message, line 2 is lit', [said, await lit()]);
  const look = await w.locator('.rd-walk > span').evaluateAll((l) => l.map((x) => { const s = getComputedStyle(x); return s.backgroundColor + s.borderLeftColor; })); check(look[1] !== look[0] && !look[1].includes('rgba(0, 0, 0, 0)') && look[0].split('rgba(0, 0, 0, 0)').length === 3, 'R105: and looks lit: a tint and an edge', look);
  await p.keyboard.press('ArrowRight'); check(await stepOf(w) === 'Step 3 of 3' && await off(button(w, 'Next')) && await p.evaluate(() => document.activeElement.textContent) === 'Next', 'R101: Right; Next is off and keeps the focus');
  await p.keyboard.press('Enter'); await p.keyboard.press('ArrowRight'); check(await stepOf(w) === 'Step 3 of 3', 'R101: and does nothing');
  await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); check(await stepOf(w) === 'Step 1 of 3' && await tall(w) === h1, 'R101: Left; the widget keeps its height', [h1, await tall(w)]);
  // Play.
  await p.waitForTimeout(700); await heard(p); await p.clock.install(); await p.clock.runFor(6000); check(await stepOf(w) === 'Step 1 of 3' && !(await moving(w)).length, 'R101: nothing moves without a press');
  await button(w, 'Play').click(); check(await button(w, 'Pause').count() === 1 && await stepOf(w) === 'Step 1 of 3', 'R101: Play'); await p.clock.runFor(1850); check(await stepOf(w) === 'Step 2 of 3', 'R101: a step after 1.8 s', await stepOf(w));
  await p.clock.runFor(1850); check(await stepOf(w) === 'Step 3 of 3' && await button(w, 'Play').count() === 1, 'R101: it stops at the end'); said = await heard(p); check(said.length === 2, 'R102: each caption once', said);
  await button(w, 'Play').click(); check(await stepOf(w) === 'Step 1 of 3', 'R101: at the end, Play starts over'); await button(w, 'Pause').click(); await p.clock.runFor(4000); check(await stepOf(w) === 'Step 1 of 3', 'R101: Pause');
  await button(w, 'Play').click(); await button(w, 'Next').click(); await p.clock.runFor(4000); check(await stepOf(w) === 'Step 2 of 3' && await button(w, 'Play').count() === 1, 'R101: another control stops it');
  await button(w, 'Back').click(); await button(w, 'Play').click(); await p.evaluate(() => { document.querySelector('.rd-page').scrollTop = 1e6; }); await p.waitForTimeout(150); await p.clock.runFor(4000); check(await stepOf(w) === 'Step 1 of 3', 'R101: out of the window it stops', await stepOf(w));
  await w.scrollIntoViewIfNeeded(); await button(w, 'Play').click(); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await p.clock.runFor(4000); check(await stepOf(w) === 'Step 1 of 3', 'R101: in a hidden tab it stops', await stepOf(w));
  await p.context().close();

  // How a step moves (R103): the label of the row, one cell of 53 px and a gap of 4 to the right.
  const place = {};
  for (const motion of ['full', 'reduced', 'off']) {
    p = await widgetsOf(PARTS, { motion }); w = box(p, 'A label walks along a row'); await w.scrollIntoViewIfNeeded(); await p.waitForTimeout(150);
    const run = await w.evaluate((x) => {
      const next = x.querySelector('.rd-main-btn'), stage = x.querySelector('.rd-stage'), at = () => x.querySelector('.is-now .rd-label').getBoundingClientRect().left, from = at();
      next.click();
      const all = stage.getAnimations({ subtree: true }), ends = all.map((a) => a.effect.getComputedTiming().endTime), times = [0, 120, 400].map((t) => { all.forEach((a) => { a.pause(); a.currentTime = Math.min(t, a.effect.getComputedTiming().endTime); }); return Math.round((at() - from) * 10) / 10; });
      return { times, ends, travel: all.some((a) => a.effect.getKeyframes().some((k) => /translate/.test(k.transform || ''))) };
    });
    const [t0, t1, t2] = run.times;
    if (motion === 'full') check(Math.abs(t0) < 1.5 && t1 > 5 && t1 < 66 && t2 > 51 && t2 < 62 && Math.max(...run.ends) <= 400, 'R103: full: it slides over, in at most 400 ms', run);
    else check(t0 === t2 && t0 > 45 && !run.travel && (motion === 'off' ? !run.ends.length : run.ends.every((e) => e <= 120)), `R103: ${motion}: no travel`, run);
    await p.context().close();
    // Next at 100 ms: the first move ends at once, and the end is the same at every level.
    p = await widgetsOf(PARTS, { motion }); w = box(p, 'A label walks along a row'); await w.scrollIntoViewIfNeeded(); await button(w, 'Next').click(); await p.waitForTimeout(100); await button(w, 'Next').click();
    check(await stepOf(w) === 'Step 3 of 3', 'R103: Next while it moves'); await p.waitForTimeout(700);
    place[motion] = await w.evaluate((x) => [x.querySelectorAll('.is-leaving').length, x.querySelector('.rd-stage').getAnimations({ subtree: true }).length, x.querySelector('.is-now').innerText, ...[...x.querySelectorAll('.is-now .rd-label, .is-now .rd-c')].map((e) => Math.round(e.getBoundingClientRect().left - x.getBoundingClientRect().left))].join());
    check(place[motion].startsWith('0,0,'), `R103: ${motion}: nothing is left over`, place[motion]);
    // Every step of every scene, there and back, as fast as a finger can.
    const wild = await p.evaluate(async () => { const out = []; for (const x of document.querySelectorAll('[data-r-kind=scene]')) { const [b, n] = x.querySelectorAll('button'); for (let i = 0; i < 9; i++) { n.click(); if (i % 3 === 0) await new Promise((ok) => setTimeout(ok, 30)); } for (let i = 0; i < 9; i++) b.click(); await new Promise((ok) => setTimeout(ok, 520)); out.push(x.querySelector('.rd-pos').textContent.startsWith('Step 1 ') && x.querySelectorAll('.is-now').length === 1 && !x.querySelector('.is-leaving') && !x.querySelector('.rd-plain')); } return out; });
    check(wild.length === 12 && wild.every(Boolean), `R103: ${motion}: fast clicks do no harm`, wild);
    await p.context().close();
  }
  check(place.full === place.off && place.reduced === place.off, 'R103: the same picture at each level', place);
  // What each kind of change looks like in full motion (R103): part, first and last frame, end.
  p = await widgetsOf(PARTS, { motion: 'full' });
  // Between the end of its fade and the tidying up, a part that left stays out of sight: at every step, there and back.
  const back = await p.evaluate(() => { let left = 0; const seen = []; for (const x of document.querySelectorAll('[data-r-kind=scene]')) { const [b, n] = x.querySelectorAll('button'), pos = x.querySelector('.rd-pos'), last = Number(pos.textContent.split(' of ')[1]) - 1; for (let i = 0; i < 2 * last; i++) { (i < last ? n : b).click(); x.querySelector('.rd-stage').getAnimations({ subtree: true }).forEach((a) => a.finish()); x.querySelectorAll('.is-leaving').forEach((e) => { left++; if (getComputedStyle(e).opacity !== '0') seen.push(`${i < last ? 'Next' : 'Back'} to ${pos.textContent}: ${e.dataset.rK || e.className}`); }); } } return { left, seen }; });
  check(back.left > 5 && !back.seen.length, 'R103: what faded out does not come back before it is removed', back);
  await p.context().close(); p = await widgetsOf(PARTS, { motion: 'full' });
  const moves = async (name, step) => {
    w = box(p, name); await w.scrollIntoViewIfNeeded();
    for (let i = 2; i < step; i++) await button(w, 'Next').click();
    return w.evaluate((x) => { x.querySelector('.rd-main-btn').click(); return x.querySelector('.rd-stage').getAnimations({ subtree: true }).map((a) => { const e = a.effect.target, k = a.effect.getKeyframes(), f = (y) => [y.opacity, y.transform, y.strokeDashoffset].map((v) => v ?? '').join(' '); return { at: (e.closest('[data-r-k]') || e).dataset.rK || e.tagName, gone: !!e.closest('.is-leaving'), cls: String(e.getAttribute('class')), from: f(k[0]), to: f(k[k.length - 1]), end: a.effect.getComputedTiming().endTime }; }); });
  };
  let m = await moves('Copying a box', 2); check(m.some((a) => a.at === 'b' && /rd-p-box/.test(a.cls) && /^0 /.test(a.from) && /^1/.test(a.to)) && m.some((a) => a.at === 'b' && /rd-v/.test(a.cls) && /^0\.6 translate\(-\d+/.test(a.from) && a.end === 360), 'R103: a new box fades in, and the value that was read travels to it', m);
  m = await moves('Arrows', 2); check(m.some((a) => a.at === 'B' && /^0 /.test(a.from)) && m.filter((a) => a.at === 'path').length >= 2 && Math.max(...m.map((a) => a.end)) <= 400, 'R103: a new object fades in, and its arrow draws itself', m);
  m = await moves('Calling a function', 3); await button(w, 'Next').click(); await p.waitForTimeout(500); m = await moves('A label walks along a row', 2); check(m.some((a) => /rd-label/.test(a.cls) && /translate/.test(a.from)), 'R103: a label slides', m);
  await button(box(p, 'Calling a function'), 'Back').click(); await p.waitForTimeout(500); await button(box(p, 'Calling a function'), 'Back').click(); await p.waitForTimeout(500); m = await moves('Calling a function', 2); check(m.some((a) => a.gone && /^1/.test(a.from) && /^0/.test(a.to) && a.end === 200), 'R103: what is gone fades out', m);
  m = await moves('Threads in warps', 2); check(m.length === 8 && m.every((a) => /rd-g is-off/.test(a.cls) && /^0\.35/.test(a.from) && a.end <= 400), 'R103: the threads that change place light up', m);
  m = await moves('Row by row', 2); check(m.length === 6 && m.every((a) => /rd-g/.test(a.cls)), 'R103: only the cells that change', m);
  m = await moves('One question, two roads', 2); check(m.filter((a) => /rd-road/.test(a.cls)).length === 2 && m.some((a) => /rd-p-expr/.test(a.cls)), 'R103: the roads and the lit part', m);
  await p.context().close();

  // Predict and spot (R95-R98).
  p = await widgetsOf(CPP + BEG); w = box(p, 'What does this print?'); const kept = () => p.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => k !== 'ghost.book.v1' && k !== 'ghost.achv.v1').sort())), before = await kept();
  check(await w.locator('fieldset > legend').innerText() === 'What does the second line print?' && await w.getByRole('radio', { name: 'loaves', exact: true }).count() === 1 && await off(button(w, 'Check')), 'R96, R97: radios in a fieldset; Check is off');
  await w.locator('input').first().focus(); await p.keyboard.press('Space'); check(!await off(button(w, 'Check')), 'R96: a choice switches Check on'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); check(await w.locator('input').nth(2).isChecked(), 'R97: arrow keys change the choice');
  await p.keyboard.press('ArrowUp'); await p.keyboard.press('ArrowUp'); await p.keyboard.press('Tab'); await heard(p); await p.keyboard.press('Enter'); said = await heard(p); let t = await words(w);
  check(said.length === 1 && /^It prints loaves ?That is what the box holds\./.test(said[0]) && /12 Your guess/.test(t) && /loaves It prints this/.test(t) && !/wrong|not yet|incorrect/i.test(t) && await w.locator('.is-right').innerText().then(flat) === 'loaves It prints this', 'R96: a guess that is not it', [said, t]);
  check(await p.evaluate(() => document.activeElement.textContent) === 'Try again', 'R96: Try again has the focus'); await p.keyboard.press('Enter'); check(!/Your guess|It prints/.test(await words(w)) && await w.locator('input:checked').count() === 0, 'R96: and starts over');
  await w.locator('input').nth(1).focus(); await p.keyboard.press('Space'); await button(w, 'Check').click(); t = await words(w); check(/loaves Your guess\. It prints this/.test(t) && /Yes Quotes mean/.test(t), 'R96: the right guess', t);
  await button(w, 'Try again').click(); await button(w, 'I\u2019m not sure, show me').click(); t = await words(w); check(/It prints loaves ?Quotes mean/.test(t) && !/Your guess/.test(t) && await button(w, 'Try again').count() === 1, 'R98: show me', t);
  check(before === await kept(), 'R94, R98: nothing is stored'); await p.context().close();
  p = await widgetsOf(DOING); w = box(p, 'What does this print?'); const field = w.locator('.rd-field'); check(await off(button(w, 'Check')), 'typed: Check is off'); await field.fill('33'); await field.press('Enter'); t = await words(w);
  check(/It prints 6 That would be the two texts side by side\. 3 and 3 make 6\./.test(t), 'R95: a typed guess with its own reply', t); await button(w, 'Try again').click(); check(await field.inputValue() === '' && await field.evaluate((e) => e === document.activeElement), 'typed: Try again'); await field.fill(' 6 '); await field.press('Enter'); check(/Yes 3 and 3 make 6\./.test(await words(w)), 'typed: right', await words(w));
  await button(w, 'Try again').click(); await field.fill('5'); await button(w, 'Check').click(); t = await words(w); check(/It prints 6 3 and 3 make 6\. Try again$/.test(t.replace(/(.*)(Try again)(.*)/, '$1$3 $2')) && !/not yet|one at a time/i.test(t), 'R96: a guess that nobody foresaw is not called wrong', t);
  await button(w, 'Try again').click(); await field.fill('33'); await field.focus(); for (let i = 0; i < 4; i++) await p.keyboard.down('Enter'); await p.keyboard.up('Enter'); await p.keyboard.press('Enter'); check(/It prints 6/.test(await words(w)) && await field.inputValue() === '33', 'R96: Enter held down, or pressed again, does not wipe the answer', await words(w));
  w = p.locator('.rd-w', { has: p.locator('h3 code') }); check(await w.locator('h3 code').textContent() === 'printf' && await w.locator('legend.rd-sr').count() === 1, 'R75: code in a title');
  check(await w.locator('.rd-ot').evaluateAll((l) => l.map((x) => x.classList.contains('is-prose')).join()) === 'false,false,false,true', 'R97: outputs look like code, words like words');
  await w.locator('label').nth(3).click(); await button(w, 'Check').click(); t = await words(w); check(/It prints 5 5 This compiles\./.test(t) && !/5 5\./.test(t) && /5 5 It prints this/.test(t), 'R96: an output of two words is an output', t);
  w = box(p, 'Find the mistake'); check(await w.getByRole('radio').count() === 3 && await w.locator('label').first().innerText().then(flat).then((x) => /^1 ?: ?int jam = 4$/.test(x)), 'R97: a line with its number', await w.locator('label').first().innerText());
  await w.locator('label').nth(1).click(); await button(w, 'Check').click(); t = await words(w); check(/It is line 1\. Line 2: That line is fine\. The ; at the end is missing\. Put right: int jam = 4;/.test(t) && !/Look at another/.test(t), 'R96: the spot widget', t); await p.context().close();

  // Checkpoints (R110-R112): a wrong answer gives nothing away, the last right one ends the section.
  p = await widgetsOf(DOING); w = box(p, 'Check yourself'); const fill = w.locator('.rd-ck').first(), gaps = fill.locator('input'); await gaps.nth(0).fill('int'); await gaps.nth(1).fill('Buns'); await gaps.nth(1).press('Enter'); t = await words(fill);
  check(/Not yet Gap 2\. Capital letters matter in C\+\+\./.test(t) && !/buns.*This one|One way/.test(t) && await button(fill, 'Show me').isHidden() && await gaps.nth(1).evaluate((e) => e.classList.contains('is-bad')), 'R111: the reason, and nothing given away', t);
  const guess = w.locator('.rd-ck').nth(1); await guess.locator('input').fill('43'); await button(guess, 'Check').focus(); for (let i = 0; i < 4; i++) await p.keyboard.down('Enter'); await p.keyboard.up('Enter'); t = await words(guess);
  check(/Not yet Follow the lines from the top/.test(t) && await button(guess, 'Show me').isHidden(), 'R111: "Not yet" once; Enter held down is one try', t);
  await guess.locator('input').fill('4 2'); await button(guess, 'Check').click(); t = await words(guess); check(/Not yet Nearly: check the spaces\./.test(t), 'R95: right but for a space', t);
  await gaps.nth(0).fill('string'); await gaps.nth(1).fill('buns'); await button(fill, 'Check').click(); t = await words(fill); check(/Gap 1\. Which word says: a whole number\?/.test(t) && await button(fill, 'Show me').isVisible(), 'R111: after two tries, Show me', t);
  await button(fill, 'Show me').click(); check(await gaps.nth(1).inputValue() === 'buns' && await w.locator('.rd-tag').textContent() === '0 of 2', 'R111: shown does not count'); await button(fill, 'Try again').click(); await gaps.nth(0).fill('int'); await gaps.nth(1).fill('buns'); await button(fill, 'Check').click();
  check(await w.locator('.rd-tag').textContent() === '1 of 2' && !/Section done/.test(await words(w)), 'R111: tried again, it does'); await p.context().close();
  p = await widgetsOf(DOING); const two = box(p, 'Check yourself').locator('.rd-ck').first(); await two.locator('input').nth(0).fill('int'); await two.locator('input').nth(1).fill('zzz'); await button(two, 'Check').click(); check(/Not yet Gap 2\. Look at this gap again\./.test(await words(two)), 'R111: a gap without its own reply', await words(two)); await p.context().close();
  for (const id of [BEG, 'exp.unique-ptr']) {
    p = await visit({ hash: CPP + id, viewport: { width: 375, height: 740 }, hasTouch: true, isMobile: true }); await shown(p); await p.waitForTimeout(80); await listen(p); w = box(p, 'Check yourself');
    const items = site.book.chapters.flatMap((c) => c.sections).find((s) => s.id === id).blocks.find((b) => b.t === 'check').d;
    for (const [i, item] of items.entries()) {
      const one = w.locator('.rd-ck').nth(i), bad = item.options ? item.options.findIndex((o) => !o.ok) : 0, good = item.options ? item.options.findIndex((o) => o.ok) : item.answer - 1;
      if (item.options || item.fmt === 'spot_mistake') { await one.locator('label').nth(bad === good ? 2 : bad).tap(); await button(one, 'Check').tap(); t = await words(one); check(/Not this one/.test(t) && /Not yet/.test(t) && !await one.locator('.is-right').count() && !/It is |This one/.test(t.replace(/Not this one/, '')), `R111: ${id} ${i + 1}: a wrong answer`, t); await one.locator('label').nth(good).tap(); } else await one.locator('input').fill(item.expect);
      await heard(p); await button(one, 'Check').tap();
    }
    said = await heard(p); check(said.length === 1 && /^Yes.*Section done\.$/.test(said[0]) && /Section done\./.test(await words(w)) && await w.locator('.rd-tag').textContent() === '3 of 3', `R112: ${id}: one message at the end`, said);
    check((await record(p)).b.cpp.c.join() === id && !/^h1|^body/.test(await focus(p)), 'R112: recorded; the focus stays', await focus(p)); await p.context().close();
  }

  // By touch at 375, at each level: the same words come out.
  const texts = {};
  for (const motion of ['full', 'reduced', 'off']) {
    p = await widgetsOf(CPP + BEG, { motion, viewport: { width: 375, height: 740 }, hasTouch: true, isMobile: true });
    w = box(p, 'Tap a piece to see what it does'); const high = [await tall(w)]; for (let i = 0; i < 5; i++) { await w.locator('.rd-parts button').nth(i).tap(); high.push(await tall(w)); }
    check(new Set(high).size === 1, 'R91: the page does not jump at 375, ' + motion, high); await button(box(p, 'Two boxes on a shelf'), 'Next').tap(); await button(box(p, 'Two boxes on a shelf'), 'Next').tap();
    w = box(p, 'Change the 12. What will the screen show?'); await w.locator('textarea').fill('int loaves = 40;\nstd::cout << loaves;'); await button(w, 'Show output').tap(); w = box(p, 'Your turn'); await button(w, 'Hint').tap(); await w.locator('textarea').fill('int trays = 6;'); await button(w, 'Check').tap();
    w = box(p, 'What does this print?'); await w.locator('label').first().tap(); await button(w, 'Check').tap(); await p.waitForTimeout(700); texts[motion] = (await p.locator('.rd-w').evaluateAll((l) => l.map((x) => x.innerText).join('\n'))).replace(/\s+/g, ' ');
    check(['The semicolon.', 'Step 3 of 3', 'It prints 40', 'Hint. Type, name', 'Yes That does what', 'Your guess'].every((x) => texts[motion].includes(x)), 'R75: every kind by touch, ' + motion, texts[motion]); await p.context().close();
  }
  check(texts.full === texts.off && texts.reduced === texts.off, 'the motion level changes no words');
  // The plain fence of a book, and what is off when a section opens.
  p = await visit({ hash: CPP + 'exp.unique-ptr' }); await shown(p); check(!/could not start/.test(await p.textContent('.rd-page')) && (await p.evaluate(() => window.__said)).every((x) => /^Achievement/.test(x)), 'R76: no widget fails, and none speaks on opening', await p.evaluate(() => window.__said)); await p.context().close();
  const old = site.files.get('/books/book-cpp.json'), book = JSON.parse(old); book.chapters[0].sections[3].blocks = [{ t: 'text', h: 'a &lt;b&gt;\n  c' }]; site.files.set('/books/book-cpp.json', JSON.stringify(book));
  p = await visit({ hash: CPP + BEG }); await shown(p); check(await p.locator('.rd-col .rd-codebox > .rd-out').textContent() === 'a <b>\n  c' && !await p.locator('.rd-w').count(), 'R70: a `text` fence is text, not a widget', await p.textContent('.rd-col')); await p.context().close(); site.files.set('/books/book-cpp.json', old);

  // Contrast, targets and small text with every widget in use, in both themes.
  for (const theme of ['ghost', 'paper']) for (const width of [375, 1280]) for (const hash of [PARTS, DOING]) {
    p = await widgetsOf(hash, { store: { 'ghost.theme': theme }, viewport: { width, height: 900 } });
    for (const x of await p.locator('[data-r-kind=scene] .rd-main-btn').all()) await x.click();
    for (const x of await p.locator('.rd-opt:nth-of-type(2)').all()) await x.click();
    for (const x of await p.locator('.rd-field').all()) await x.fill('zz');
    await p.evaluate(() => [...document.querySelectorAll('.rd-parts button:first-child, [data-r-kind=predict] .rd-main-btn, [data-r-kind=spot] .rd-main-btn, [data-r-kind=check] .rd-main-btn, [data-r-kind=cell] .rd-btns button')].filter((x) => x.textContent !== 'Reset').forEach((x) => x.click())); await p.waitForTimeout(60);
    const r = await p.evaluate(contrast), small = await p.evaluate(targets, width <= 1000 ? 44 : 32); check(r.texts > 60 && !r.bad.length && !r.small.length && !small.length, `R51, R77, R141: widgets of ${hash} at ${width}, ${theme}`, { bad: r.bad, small: r.small, targets: small }); await p.context().close();
  }
});

/* ---------- T10 ---------- */
await part('T10', 'cells: tasks, outputs, programs that run', async () => {
  const type = (w, code) => w.locator('textarea').fill(code), out = (w) => words(w.locator('.rd-res')), press = async (w, name) => { await button(w, name).click(); await w.page().waitForTimeout(30); return out(w); };
  let p = await widgetsOf(CPP + BEG), w = box(p, 'Your turn'), t;
  const stored = () => p.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => k !== 'ghost.book.v1' && k !== 'ghost.achv.v1' && k !== 'ghost.work.v1').sort())), before = await stored();
  check(await w.locator('textarea').inputValue() === 'int' && await w.locator('.rd-tag').textContent() === 'C++' && await off(button(w, 'Reset')), 'R84, R88: the start, the language, Reset is off');
  check(await w.locator('textarea').evaluate((e) => ['spellcheck', 'autocapitalize', 'autocorrect', 'autocomplete'].map((k) => e.getAttribute(k)).join()).then((x) => /^false,(off|none),off,off$/.test(x)), 'R88: the phone keyboard leaves the code alone');
  check((await p.locator('.rd-page').innerText()).split('it does not run it').length === 2, 'R84: said once');
  for (const code of ['int trays = 6;', 'int trays{6};', 'int   trays=6 ;', '  int trays = 6; // six']) { await type(w, code); t = await press(w, 'Check'); check(/^Yes /.test(t), 'R81: right: ' + code, t); }
  for (const [code, say] of [['trays = 6;', 'The box does not exist yet'], ['auto trays = 6;', 'auto is a real C++ word'], ['int trays = 6', 'One mark is missing'], ['int trays;', 'Now give it its first value'], ['int tray = 6;', 'Letter for letter: int, trays'], ['int trays = 7;', 'Fill this from left to right'], ['double trays = 6;', 'Fill this from left to right'], ['int trays = "6";', 'Fill this'], ['zzz {{{', 'Fill this']]) {
    await type(w, code); t = await press(w, 'Check'); check(/^Not yet /.test(t) && t.includes(say) && !/structure/i.test(t), 'R81: not yet: ' + code, t);
  }
  await type(w, '  '); t = await press(w, 'Check'); check(/The box is empty/.test(t), 'an empty box is not wrong', t);
  await heard(p); await type(w, 'int trays = \u201c6\u201d;'); await w.locator('textarea').press('Control+Enter'); await p.waitForTimeout(40); let said = await heard(p); check(said.length === 1 && /curly quotes/.test(said[0]) && await w.locator('textarea').inputValue() === 'int trays = "6";', 'R88: curly quotes; Ctrl+Enter', said);
  await type(w, 'int trays =\u00a06;'); t = await press(w, 'Check'); check(/^Yes .*There was a special space/.test(t) && !/curly/.test(t), 'R88: a special space has its own line', t);
  await type(w, 'int trays = \u20186\u2019;'); await w.locator('textarea').press('Control+Enter'); await p.keyboard.press('Control+z'); check(/\u2018/.test(await w.locator('textarea').inputValue()), 'R88: Ctrl+Z takes the straight quotes back', await w.locator('textarea').inputValue());
  await type(w, '<img src=x onerror=window.__x=1>'); await press(w, 'Check'); check(await p.evaluate(() => !window.__x && !document.querySelector('.rd-w img')), 'R62: typed markup stays text');
  check(await button(w, 'Hint').count() === 1, 'R89: a hint'); await button(w, 'Hint').click(); check(/^Hint\. Type, name/.test(await words(w.locator('.rd-hints'))) && await off(button(w, 'Hint')), 'R89: one press, one hint', await words(w.locator('.rd-hints')));
  await press(w, 'Reset'); await p.keyboard.press('Control+z'); check(await w.locator('textarea').inputValue() === '<img src=x onerror=window.__x=1>' && !await off(button(w, 'Reset')), 'R88: Ctrl+Z after Reset', await w.locator('textarea').inputValue());
  await press(w, 'Reset'); check(await w.locator('textarea').inputValue() === 'int' && await off(button(w, 'Reset')) && await out(w) === '', 'R88: Reset');
  await w.locator('textarea').focus(); await p.keyboard.press('Tab'); check(await p.evaluate(() => document.activeElement.tagName) === 'BUTTON', 'R88: Tab leaves the box');
  check(before === await stored() && await app(p, (a) => a.track) !== 'cpp', 'R81, R89: no attempt and no hint is recorded');
  // vary (R82)
  w = box(p, 'Change the 12. What will the screen show?'); const two = (a, b = 'std::cout << loaves;') => `${a}\n${b}`; check(/This page reads your code; it does not run it\. Outputs were recorded from a real compiler\./.test(await words(w)), 'R84: said at the first cell of the book');
  for (const [code, want] of [[two('int loaves = 0;'), /^It prints 0$/], [two('int loaves = 999;'), /^It prints 999$/], ['int  loaves=007 ;/* x */ std::cout<<loaves ; // y', /^It prints 7$/], [two('int loaves = 1000;'), /^I can\u2019t show that one\. This page has no C\+\+ compiler\. It knows what this program prints for any whole number from 0 to 999\.$/],
    [two('int loaves = -1;'), /can\u2019t show/], [two('int loaves = 1.5;'), /can\u2019t show/], [two('int loaves = 5u;'), /can\u2019t show/], [two('int rolls = 5;', 'std::cout << rolls;'), /can\u2019t show/], [two('int loaves = 5;', 'std::cout << loaves + 1;'), /can\u2019t show/],
    [two('int loaves = 5'), /^Not yet C\+\+ would stop here: a ; is missing\.$/], [two('int loaves = 5;', 'std::cout << loaves'), /a ; is missing/], [two('int loaves = 5;', 'std::cout << "loaves;'), /C\+\+ would stop here: a text has no closing "/], ['', /can\u2019t show/],
    // Numbers that the lexer reads and C++ does not (F1, M1), and other ways to write one that it does.
    ...['08', '09', '018', '0\'9'].map((n) => [two(`int loaves = ${n};`), /^Not yet C\+\+ would stop here: a number that starts with 0 has no 8 or 9\. Leave out the 0\.$/]),
    ...["12'", "0x'1", "0x1'"].map((n) => [two(`int loaves = ${n};`), /^Not yet C\+\+ would stop here: a ' has no partner\.$/]),
    ...['0x', '0b', '0b2', "1''2", '1_2', '5L', '0u', '1e2', '12.', '--5', '+5', "'5'", '1 2', '0x3e8', '99999999999999999999'].map((n) => [two(`int loaves = ${n};`), /can\u2019t show/]),
    ...[['012', 10], ["1'2", 12], ['0x1F', 31], ['0b11', 3], ["0b1'1", 3], ['00', 0], ["9'9'9", 999]].map(([n, v]) => [two(`int loaves = ${n};`), new RegExp(`^It prints ${v}$`)])]) { await type(w, code); t = await press(w, 'Show output'); check(want.test(t), 'R82: ' + JSON.stringify(code), t); }
  await p.context().close();
  p = await widgetsOf(DOING); w = box(p, 'Change both numbers'); const three = (r, c, more = '') => `int rows = ${r};\nint cols = ${c};\nstd::printf("%d", rows * cols + 1);${more}`;
  check(/one's|This page reads your code/.test(await words(w)), 'R84: the first cell of this book says it too');
  for (const [code, want] of [[three(9, 99), /^It prints 892$/], [three(1, -5), /^It prints -4$/], [three(3, 0), /^It prints 1$/], [three(0, 4), /can\u2019t show.*r from 1 to 9, c from -5 to 99/], [three(3, -6), /can\u2019t show/], [three(-3, 4), /can\u2019t show/], [three(3, 4).replace('+ 1', '+ 01'), /can\u2019t show/], [three(3, 4).replace('"%d"', 'L"%d"'), /can\u2019t show/], [three(3, 4).replace('+ 1', "+ 1'"), /a ' has no partner/], [three(3, '08'), /no 8 or 9/], [three(3, '- 5'), /^It prints -14$/], [three(3, 4, ' int x;'), /can\u2019t show/]]) { await type(w, code); t = await press(w, 'Show output'); check(want.test(t), 'R82: two slots: ' + code.split('\n').slice(0, 2).join(' '), t); }
  w = box(p, 'Your turn'); await type(w, 'int i = 0;'); t = await press(w, 'Check'); check(/^Not yet Type, name, equals sign/.test(t), 'R81: CUDA, not yet', t); await type(w, 'int i = threadIdx.x;'); t = await press(w, 'Check'); check(/^Yes Every thread gets its own number\.$/.test(t), 'R81: CUDA, right', t);
  for (const k of ['Hint', 'Next hint', 'Next hint']) await button(w, k).click(); check(/Hint 1\. Four pieces.*Hint 2\. The value is.*Hint 3\. The line starts/.test(await words(w.locator('.rd-hints'))) && await off(button(w, 'Hint')), 'R89: three hints, one at a time', await words(w.locator('.rd-hints')));
  w = box(p, 'No words for a wrong answer here'); await type(w, 'int week = 7;'); t = await press(w, 'Check'); check(/^Yes .*It prints: 7$/.test(t) && !/real compiler/.test(t), 'R81, R84: with its output, which no GPU gave', t); await p.context().close();
  p = await widgetsOf(CPP + 'exp.unique-ptr'); w = box(p, 'Your turn'); check(!/This page reads your code/.test(await words(w)), 'R84: and only there');
  for (const code of ['auto mixer = std::make_unique<Mixer>(3);', 'std::unique_ptr<Mixer> mixer = std::make_unique<Mixer>(3);']) { await type(w, code); t = await press(w, 'Check'); check(/^Yes /.test(t), 'R81: ' + code, t); }
  await type(w, 'Mixer mixer(3);'); t = await press(w, 'Check'); check(/^I can\u2019t tell This page checks code by its shape/.test(t) && !/structure mismatch/.test(t), 'R81: a form that is not known is not called wrong', t); await p.context().close();

  // JavaScript (R85, R87)
  p = await widgetsOf(CELLS('javascript')); w = box(p, 'Your turn'); await button(w, 'Run').click(); await w.locator('.rd-res-t').waitFor(); t = await out(w); check(/^Not yet 5 The task asks for: 6$/.test(t), 'R85: JavaScript runs, and the task asks for more', t);
  await type(w, "throw new Error('Flour shelf unavailable');"); await p.keyboard.press('Control+Enter'); await w.getByText('Flour shelf unavailable').last().waitFor({ timeout: 5000 }).catch(() => {}); await p.waitForTimeout(300); t = await out(w); check(/Flour shelf unavailable/.test(t) && !/did not load/.test(t), "R85: the learner's own error is not a failed download", t);
  await type(w, 'console.log(2 + 4);'); await p.keyboard.press('Control+Enter'); await w.locator('.is-ok').waitFor(); check(/^Yes 6$/.test(await out(w)), 'R85: right', await out(w));
  w = box(p, 'A loop that never ends'); await heard(p); await button(w, 'Run').click(); check(await button(w, 'Stop').count() === 1 && await w.locator('[aria-busy=true]').count() === 1, 'R85: it reads Stop');

  await box(p, 'Your turn').locator('.rd-main-btn').click(); await p.waitForTimeout(1300); check(/Still running/.test(await out(w)) && /Still waiting for the program before it/.test(await out(box(p, 'Your turn'))), 'R85: after a second it says so, and the second one waits', [await out(w), await out(box(p, 'Your turn'))]);
  await w.locator('.is-no').waitFor({ timeout: 6000 }); t = await out(w); check(/^It ran for 3 seconds without finishing\. Is there a loop that never ends\?$/.test(t) && await button(w, 'Run').count() === 1 && !await w.locator('[aria-busy]').count(), 'R85: an endless loop', t);
  await box(p, 'Your turn').locator('.is-ok').waitFor({ timeout: 4000 }); said = await heard(p); check(said.findIndex((x) => /It ran for 3/.test(x)) < said.lastIndexOf('Yes6') || said.findIndex((x) => /It ran for 3/.test(x)) < said.lastIndexOf('Yes 6'), 'R85: two quick runs come in order', said);
  await button(w, 'Run').click(); await p.waitForTimeout(200); await button(w, 'Stop').click(); check(await out(w) === 'Stopped.' && await button(w, 'Run').count() === 1, 'R85: Stop', await out(w));
  // Reset waits for the end of a run, or the old result would stand under the new code.
  await type(w, 'const t = Date.now(); while (Date.now() - t < 500) {} console.log("OLD");'); await button(w, 'Run').click(); check(await off(button(w, 'Reset')), 'R88: Reset is off while it runs'); await button(w, 'Reset').click({ force: true }); await w.locator('samp').waitFor(); check(await out(w) === 'It prints OLD' && /OLD/.test(await w.locator('textarea').inputValue()) && !await off(button(w, 'Reset')), 'R88: and on again after it', await out(w));
  w = box(p, 'Quotes in a text'); await type(w, 'console.log(`\u201chi\u201d \u2014`, "\u2018", \u2018x\u2019);'); await button(w, 'Run').click(); await w.locator('samp').waitFor(); check(await out(w) === 'It prints \u201chi\u201d \u2014 \u2018 x Your keyboard typed curly quotes or a long dash. Code needs the plain ones, so they were changed for you.', 'R88: a text of the program keeps its quotes', await out(w));
  w = box(p, 'Many lines'); const draw = await w.evaluate((x) => new Promise((ok) => { new PerformanceObserver((l) => l.getEntries().forEach((e) => { x.long = Math.max(x.long || 0, e.duration); })).observe({ type: 'longtask' }); const o = new MutationObserver(() => { const s = x.querySelector('samp'); if (s) { o.disconnect(); setTimeout(() => ok({ long: x.long || 0, lines: s.textContent.split('\n').length, end: s.parentNode.nextSibling.textContent }), 100); } }); o.observe(x, { childList: true, subtree: true }); x.querySelector('.rd-main-btn').click(); }));
  check(draw.lines === 200 && draw.end === 'and 9800 more lines' && draw.long < 100, 'R87: 10,000 lines', draw);
  w = box(p, 'A name that is not there'); await button(w, 'Run').click(); await w.locator('.is-no').waitFor(); t = await out(w); check(/^It stopped with an error before .*loaves is not defined/.test(t), 'R87: what it printed, then the message', t);
  // Closing while it runs, then a graded answer (T10).
  w = box(p, 'A loop that never ends'); await button(w, 'Run').click(); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await gone(p); await line(p, 'start javascript'); await app(p, (a) => { a._replaceBuffer(a.currentQ.assertion.structure || a.currentQ.solution || 'let x = 1;'); }); const t0 = Date.now(); await p.keyboard.press('Control+Shift+Enter'); await idle(p); await p.waitForTimeout(80);
  check(/Correct\.|Incorrect\./.test(await screen(p)) && Date.now() - t0 < 2500, 'R85: closed while it ran: the next answer is graded at once', [Date.now() - t0, (await screen(p)).slice(-300)]); await p.context().close();

  // SQL (R87)
  p = await widgetsOf(CELLS('sql')); w = box(p, 'Three makes'); await button(w, 'Run').click(); await w.locator('table').waitFor({ timeout: 20000 });
  check(await w.locator('th[scope=col]').allTextContents().then((x) => x.join()) === 'id,make' && await w.locator('tbody tr').allInnerTexts().then((x) => x.map(flat).join('/')) === '1 Honda/2 NULL/3 <b>Ford</b>' && /3 rows/.test(await out(w)), 'R87: a table, and markup in it is text', await w.locator('.rd-res').innerHTML());
  w = box(p, 'Sixty rows'); await button(w, 'Run').click(); await w.locator('table').waitFor(); check(await w.locator('tbody tr').count() === 50 && /60 rows .*and 10 more rows$/.test(await out(w)), 'R87: fifty rows at most', (await out(w)).slice(-60));
  w = box(p, 'A very long text'); await button(w, 'Run').click(); await w.locator('table').waitFor(); check(await w.locator('td').evaluateAll((l) => l.map((x) => x.textContent.length).join()) === '10001,1' && /and more text$/.test(await out(w)), 'R87: 10,000 characters of a table', await w.locator('td').evaluateAll((l) => l.map((x) => x.textContent.length)));
  w = box(p, 'A query that never ends'); await button(w, 'Run').click(); await w.locator('.is-no').waitFor({ timeout: 9000 }); check(/^It ran for 4 seconds without finishing\./.test(await out(w)), 'R85: an endless query', await out(w));
  w = box(p, 'Three makes'); await type(w, 'SELEC 1'); await button(w, 'Run').click(); await w.locator('.is-no').waitFor({ timeout: 20000 }); check(/^It stopped with an error .*syntax/i.test(await out(w)), 'R87: a query that is wrong', await out(w)); await p.context().close();

  // An engine that did not load is asked for again.
  widgets.fail.add('/sql-worker.js'); p = await widgetsOf(CELLS('sql')); w = box(p, 'Three makes'); await button(w, 'Run').click(); await w.locator('.is-no').waitFor({ timeout: 20000 }); check(/^SQL did not load\. Check the connection/.test(await out(w)), 'R86: SQL that did not load', await out(w));
  widgets.fail.clear(); await button(w, 'Try again').click(); await w.locator('table').waitFor({ timeout: 20000 }); check(/3 rows/.test(await out(w)) && await button(w, 'Run').count() === 1, 'R86: and does the next time', await out(w)); await p.context().close();

  // Python (R86)
  let from = widgets.asked.length; const asks = [], load = 'Run (loads Python once, about 10 MB)';
  p = await widgetsOf(CELLS('python')); p.on('request', (r) => { if (/pyodide/.test(r.url())) asks.push(r.url()); }); await p.waitForTimeout(400); w = box(p, 'Your turn');
  check(!asks.length && !widgets.asked.slice(from).some((x) => /pyodide/.test(x)) && await button(w, load).count() === 1, 'R86: opening the page asks for no Python', widgets.asked.slice(from));
  widgets.fail.add('/pyodide-worker.js'); await button(w, load).click(); await w.locator('.is-no').waitFor({ timeout: 20000 }); check(/^Python did not load\. Check the connection, then try again\./.test(await out(w)) && await button(w, 'Try again').count() === 1, 'R86: it did not load', await out(w)); widgets.fail.clear();
  check(await app(p, (a) => !a.py.failed && !a.py.requested && !a.py.ready), 'R86: the Python track may still try for itself');
  await button(w, 'Try again').click(); await p.waitForTimeout(100); check(/Loading Python/.test(await out(w)) && await button(w, 'Stop').count() === 1, 'R86: it says that it loads', await out(w)); const other = box(p, 'A name that is not there'); await other.locator('textarea').fill('print(1)\nprint(loaves)'); check(true, 'R86: the page goes on meanwhile');
  await w.locator('.is-ok').waitFor({ timeout: 90000 }); check(/^Yes good bread$/.test(await out(w)) && await button(other, load).count() === 0 && await button(other, 'Run').count() === 1, 'R85, R86: Python; no cell says any more that it loads it', await out(w));
  await other.locator('.rd-main-btn').click(); await other.locator('.is-no').waitFor({ timeout: 20000 }); t = await out(other); check(/^It stopped with an error 1 NameError: name 'loaves' is not defined/.test(t) && await other.locator('.rd-res details').count() === 1, 'R87: what it printed, the message, the rest behind it', t);
  await type(other, 'raise ValueError("a\\nb")'); await button(other, 'Run').click(); await p.waitForFunction(() => /ValueError/.test(document.querySelector('.rd-page').innerText)); check(/^It stopped with an error ValueError: a The whole message/.test(await out(other)), 'R87: a message of two lines keeps its name', await out(other));
  await type(other, 's = """\u201cone\u201d\n\u2018two\u2019"""\nprint(s, \u201cx\u201d)'); await button(other, 'Run').click(); await other.locator('samp').waitFor(); check(/^It prints \u201cone\u201d \u2018two\u2019 x Your keyboard/.test(await out(other)), 'R88: a text over two lines keeps its quotes', await out(other));
  w = box(p, 'A loop that never ends'); await w.locator('.rd-main-btn').click(); await w.locator('.is-no').waitFor({ timeout: 12000 }); check(/^It ran for 5 seconds without finishing\. Is there a loop that never ends\?$/.test(await out(w)), 'R85: an endless loop in Python', await out(w)); await p.context().close();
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
  g.entries.push({ ...g.entries[0], id: 'std-prefix', term: 'std::', also: [], keys: [], q: [] });   // the C++ book has this one: nothing is left without the prefix
  site.files.set('/books/glossary-cpp.json', JSON.stringify(g));
  p = await visit({ hash: '#glossary/cpp' }); await p.waitForSelector('.rd-words a');
  check((await words()).join().includes('reference,std::,template') && (await find('std::')).join() === 'std::', 'R126: `std::` alone is a word too, under S', await words());
  await p.context().close();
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

/* ---------- T22 ---------- */
await part('T22', 'one glossary for each language, the way back to a link, and nothing left behind', async () => {
  // R13, R14, R21: which glossary.
  let p = await visit(); const out = async (words) => { await clearScreen(p); await line(p, words); return flat(await screen(p)); }, h1 = () => p.waitForSelector('#reader .rd-page h1').then((h) => h.textContent());
  let text = await out('glossary sql input');
  check(/What goes in\./.test(text) && !await isOpen(p), 'R14: `glossary sql input` from GHOST>', text);
  check(/What goes in\./.test(await out('glossary input sql')), 'R14: the track behind the word, too');
  await line(p, 'start cpp');
  text = await out('glossary input');
  check(/Not in the C\+\+ glossary\. Try `glossary sql input`\./.test(text), 'R14: a word of another glossary: the command that finds it', text);
  check(/What goes in\./.test(await out('glossary sql input')) && /labelled box/.test(await out('glossary variable')), 'R14: a named glossary does not change that of the track');
  text = await out('glossary sql variable'); check(/Not in the SQL glossary\. Try `glossary cpp variable`\./.test(text), 'R14: and the other way round', text);
  await line(p, 'glossary sql'); check(await h1() === 'SQL glossary' && (await where(p)).hash === '#glossary/sql', 'R13: a track alone opens its list', await where(p));
  await p.keyboard.press('Escape'); await gone(p);
  check(/labelled box/.test(await out('glossary variable')), 'R14: in a track its own glossary answers, whatever was open');
  await line(p, 'exit'); await p.context().close();
  p = await visit(); await line(p, 'glossary sql'); await h1(); await p.keyboard.press('Escape'); await gone(p);
  await line(p, 'book cpp 1.4'); await title(p, 'What a variable is'); await p.keyboard.press('Escape'); await gone(p);
  check(/labelled box/.test(await out('glossary variable')), 'R14: outside a track: the language of the page seen last, of a book too');
  await line(p, 'glossary'); check(await h1() === 'C++ glossary' && (await where(p)).hash === '#glossary/cpp' && await p.locator('.rd-words [aria-current]').count() === 0, 'R13: `glossary` alone is the whole list, also after a word', await where(p));
  await p.context().close();

  // R119, R31: the way back.
  p = await visit({ hash: '#book/cpp/' + BEG }); await shown(p); await p.waitForTimeout(150);
  const at = () => p.evaluate(() => { const a = document.activeElement, m = document.querySelector('.rd-page'), r = a.getBoundingClientRect(), v = m.getBoundingClientRect(); return [a.dataset.rTerm || a.getAttribute('href') || a.textContent, m.contains(a) && r.top >= v.top - 1 && r.bottom <= v.bottom + 1]; });
  const words = await p.$$eval('.rd-page [data-r-term]', (l) => l.map((a) => a.dataset.rTerm)), far = words.findLastIndex((id) => site.glossary.entries.some((e) => e.id === id));
  await p.focus(`.rd-page [data-r-term] >> nth=${far}`); await p.keyboard.press('Enter'); await p.waitForSelector('.rd-card'); await p.focus('.rd-card a[data-r-go]'); await p.keyboard.press('Enter'); await p.waitForFunction(() => /glossary$/.test(document.title));
  await p.goBack(); await title(p, 'What a variable is'); await p.waitForTimeout(80);
  check(JSON.stringify(await at()) === JSON.stringify([words[far], true]), 'R129: Back from the glossary: the focus is on the word again, in sight', [await at(), words[far]]);
  await p.keyboard.press('Tab'); check((await at())[1], 'R129: and Tab goes on from there', await at());
  await p.focus('.rd-page a[data-r-next]'); await p.keyboard.press('Enter'); await title(p, 'Kinds of value'); await p.goBack(); await title(p, 'What a variable is'); await p.waitForTimeout(80);
  check((await at())[0] === '#book/cpp/beg.types' && (await at())[1], 'R32: Back from the next page: on the link', await at());
  await p.focus(`.rd-page [data-r-term] >> nth=${far}`); await p.evaluate(() => { document.activeElement.scrollIntoView({ block: 'center' }); }); await p.click('.rd-head .hud-btn >> nth=2'); await p.waitForSelector('#rd-find');
  await p.click('.rd-head .hud-btn >> nth=2'); await title(p, 'What a variable is'); await p.waitForTimeout(80);
  check((await at())[1] && !/What a variable is/.test((await at())[0]), 'R52: "Back to page": the focus is on a control in sight', await at());
  await p.goto(site.url + '#glossary/cpp/pointer'); await title(p, 'pointer'); await p.focus('.rd-page dd a'); const link = await at(); await p.keyboard.press('Enter'); await p.waitForFunction(() => /book$/.test(document.title)); await p.goBack(); await title(p, 'pointer'); await p.waitForTimeout(80);
  check((await at())[0] === link[0], 'R129: Back to an entry: on its link', [await at(), link]);
  await p.context().close();

  // R118: the card goes when the focus goes on; not under a pointer.
  p = await visit({ hash: '#book/cpp/' + BEG }); await shown(p); await p.waitForTimeout(150);
  const card = () => p.locator('.rd-card').count(), open = (id) => p.getAttribute(`[data-r-term="${id}"]`, 'aria-expanded');
  await p.focus('[data-r-term="variable"]'); await p.keyboard.press('Enter'); await p.waitForSelector('.rd-card');
  const n = await p.locator('.rd-card a, .rd-card button').count(); for (let i = 0; i < n; i++) await p.keyboard.press('Tab');
  check(await card() === 1, 'R118: Tab through the card leaves it open'); await p.keyboard.press('Tab');
  check(await card() === 0 && await open('variable') === 'false' && !/^body/.test(await focus(p)), 'R118: Tab out of it closes it, and the focus is where Tab went', [await card(), await focus(p)]);
  await p.hover('[data-r-term="variable"]'); await p.waitForSelector('.rd-card'); await p.keyboard.press('Tab'); check(await card() === 1, 'R118: a card under the pointer stays'); await p.mouse.move(700, 790); await p.waitForTimeout(350);
  // A word inside a card: its card takes the place of the first one.
  await p.focus('[data-r-term="declaration"]'); await p.keyboard.press('Enter'); await p.focus('.rd-card [data-r-term="function"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(80);
  check(await card() === 1 && /^function/.test(await p.textContent('.rd-card')) && /^a:declaration/.test(await focus(p)) && await open('declaration') === 'true', 'R118: a word in a card opens its own card', [await card(), await focus(p)]); await p.keyboard.press('Escape');
  // X and Contents say and do what they are for.
  await p.click('[data-r-term="variable"]'); await p.waitForSelector('.rd-card'); check(await open('variable') === 'true', 'R115: open'); await p.click('.rd-x');
  check(await card() === 0 && /^a:variable/.test(await focus(p)) && await open('variable') === 'false', 'R118: X closes the card, the focus is on the word, and it says so', [await focus(p), await open('variable')]);
  await p.setViewportSize({ width: 768, height: 800 }); const menu = '.rd-bar button >> nth=1', said = () => p.getAttribute(menu, 'aria-expanded');
  const three = [await said()]; await p.click(menu); three.push(await said()); await p.keyboard.press('Escape'); three.push(await said());
  check(three.join() === 'false,true,false', 'R147: Contents says whether it is open', three);
  await p.setViewportSize({ width: 320, height: 700 }); await p.goto(site.url + '#book/cpp/exp.unique-ptr'); await title(p, 'One owner: std::unique_ptr'); await p.waitForTimeout(300);
  const pres = await p.$$eval('.rd-page pre', (l) => l.map((x) => [x.scrollWidth > x.clientWidth, x.tabIndex])); check(pres.some((x) => x[0]) && pres.every(([w, t]) => !w || t === 0), 'R59: code that is wider than its box can be scrolled by keyboard', pres);
  await p.context().close();

  // R116, R46: the glossary of the cards is late, fails, or its card cannot be drawn.
  site.wait.set('/books/glossary-cpp.json', 700); p = await visit({ hash: '#book/cpp/' + BEG }); await shown(p);
  await p.click('[data-r-term="variable"]'); await p.click('.rd-next a[data-r-next]'); await title(p, 'Kinds of value'); await p.waitForTimeout(1000);
  check(await p.locator('.rd-card').count() === 0 && !(await p.evaluate(() => window.__said)).some((x) => /^variable: /.test(x)), 'R116: a word clicked before the page was left says nothing on the next one', await p.evaluate(() => window.__said));
  site.wait.clear(); await p.context().close();
  for (const off of [false, true]) {
    site.fail.add('/books/glossary-cpp.json'); p = await visit({ hash: '#book/cpp/' + BEG }); await shown(p); await p.waitForFunction(() => window.__ghost.app.sql.ready); if (off) await p.context().setOffline(true);
    await p.click('[data-r-term="variable"]'); await p.waitForSelector('.rd-note'); const want = off ? 'Connect once to download this glossary. After that it works offline.' : 'The glossary did not load. Check the connection.';
    check(await p.textContent('.rd-note') === want && (await p.evaluate(() => window.__said)).includes(want), 'R46: a card without its glossary' + (off ? ', offline' : '') + ': on screen and aloud', [await p.textContent('.rd-note'), await p.evaluate(() => window.__said)]);
    if (off) { await p.keyboard.press('Escape'); await gone(p); text = await out('glossary variable'); check(text.includes(want), 'R46: `glossary <word>` offline', text); await line(p, 'glossary'); await p.waitForSelector('text=Try again'); check((await p.textContent('.reader-note p')) === want && (await p.evaluate(() => window.__said)).includes(want), 'R46: the glossary page offline'); }
    site.fail.clear(); await p.context().close();
  }
  p = await visit({ hash: '#book/cpp/' + BEG }); await shown(p); await p.waitForTimeout(200); await p.evaluate(() => { window.__ghost.BookHost.looked = () => { throw new Error('looked'); }; });
  await p.click('[data-r-term="variable"]'); await gone(p); check(/The book closed because of a problem/.test(flat(await screen(p))), 'R167: a card that fails is not "no connection"', (await screen(p)).slice(-200)); await p.context().close();
  p = await visit({ hash: '#book/cpp/' + BEG }); await shown(p); await p.evaluate(() => { window.__ghost.BookHost.update = () => { throw new Error('update'); }; });
  await p.click('[aria-label="Bookmark this section"]'); check(await gone(p).then(() => true, () => false) && /The book closed because of a problem/.test(flat(await screen(p))), 'R167: an error in a handler of the reader closes it, with a reason'); await p.context().close();

  // R167: a closed reader leaves no listener and no timer behind; a page that was left plays nothing.
  p = await visit({ at: widgets, wait: false }); await p.addInitScript(() => {
    const live = new Map(), many = {}, reader = () => new Error().stack.split('\n').filter((l) => /https?:/.test(l)).slice(0, 1).some((l) => /book-reader/.test(l));   // who calls: the page has timers of its own
    for (const [name, x] of [['document', document], ['window', window]]) { const add = x.addEventListener.bind(x), rem = x.removeEventListener.bind(x);
      x.addEventListener = (t, f, o) => { if (reader()) { const k = name + ' ' + t; (many[k] = many[k] || new Set()).add(f); } add(t, f, o); };
      x.removeEventListener = (t, f, o) => { const k = name + ' ' + t; if (many[k]) many[k].delete(f); rem(t, f, o); }; }
    const set = window.setTimeout, clear = window.clearTimeout;
    window.setTimeout = (f, ms, ...a) => { const mine = reader(), id = set(() => { live.delete(id); f(...a); }, ms); if (mine) live.set(id, ms); return id; };
    window.clearTimeout = (id) => { live.delete(id); clear(id); };
    window.__left = () => [[...live.values()], Object.entries(many).filter(([, l]) => l.size).map(([k, l]) => k + ' ' + l.size)];
  });
  await p.reload(); await ready(p); await line(p, 'book cpp 1.4'); await title(p, 'What a variable is'); await p.waitForTimeout(200);
  const busy = await p.evaluate(() => window.__left()); check(busy[1].length > 3, 'the count of listeners counts', busy);
  await p.hover('[data-r-term="variable"]'); await p.waitForSelector('.rd-card'); await p.evaluate(() => { document.querySelector('.rd-page').scrollTop = 60; }); await p.waitForTimeout(40);
  await p.keyboard.press('Escape');   // the card; then closing within the 250 ms before the next one
  const soon = await p.evaluate(() => { document.querySelector('.rd-page [data-r-term="type"]').dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })); const l = window.__left()[0]; window.GhostReader.close(); return [l, window.__left()[0]]; });
  check(soon[0].includes(250) && !soon[1].length, 'R167: the timers go with it', soon); await p.reload(); await ready(p); await line(p, 'book cpp 1.4'); await title(p, 'What a variable is'); await p.waitForTimeout(100); await p.keyboard.press('Escape'); await gone(p);
  check(JSON.stringify(await p.evaluate(() => window.__left())) === '[[],[]]', 'R167: nothing of the reader is left after closing', await p.evaluate(() => window.__left()));
  await line(p, 'book cpp 1.4'); await title(p, 'What a variable is'); await p.waitForTimeout(300); const idleLeft = await p.evaluate(() => window.__left()[1].join());
  const player = p.locator('.rd-player').first(), pos = () => player.locator('.rd-pos').textContent(), was = await pos();
  await player.scrollIntoViewIfNeeded(); await player.locator('button:text-is("Play")').click(); await p.waitForTimeout(200); check(await p.evaluate(() => window.__left()[1].join()) !== idleLeft, 'R95: Play listens for a hidden page');
  await p.evaluate(() => { location.hash = '#book/cpp/beg.types'; }); await title(p, 'Kinds of value'); await p.waitForTimeout(2200);
  check(await p.evaluate(() => window.__left()[1].join()) === idleLeft && !(await p.evaluate(() => window.__left()[0])).includes(1800), 'R95: a page that was left stops playing and listening', await p.evaluate(() => window.__left()));
  await p.goBack(); await title(p, 'What a variable is'); check(await pos() === was && await player.locator('button:text-is("Play")').count() === 1, 'R95: and is where it was', [was, await pos()]); await p.context().close();
  // The same in a browser that cannot say what is in sight: the player asks whether its page is still there.
  p = await visit({ at: widgets, wait: false }); await p.addInitScript(() => {
    delete window.IntersectionObserver; window.__ticks = 0; const set = window.setTimeout; window.setTimeout = (f, ms, ...a) => { if (ms === 1800) window.__ticks++; return set(f, ms, ...a); };
  });
  await p.reload(); await ready(p); await line(p, 'book cpp 1.4'); await title(p, 'What a variable is'); await p.locator('.rd-player button:text-is("Play")').first().click(); await p.evaluate(() => { location.hash = '#book/cpp/beg.types'; }); await title(p, 'Kinds of value'); await p.waitForTimeout(2200);
  check(await p.evaluate(() => window.__ticks) === 1, 'R95: and without IntersectionObserver', await p.evaluate(() => window.__ticks)); await p.context().close();
  // R85: the answer of a program that was stopped is not taken for that of the next one.
  p = await visit({ at: widgets, hash: '#book/javascript/beg.cells' }); await shown(p); await p.evaluate(() => { window.__runs = []; window.__ghost.BookHost.run = (t, code, on) => { on('run'); return new Promise((ok) => window.__runs.push(ok)); }; });
  const cell = p.locator('.rd-w', { has: p.locator('textarea') }).first(), press = (w) => cell.locator(`button:text-is("${w}")`).click();
  await press('Run'); await press('Stop'); await press('Run'); await p.evaluate(() => window.__runs[0]({ stdout: 'the old one\n' })); await p.waitForTimeout(80);
  check(!/the old one/.test(await cell.textContent()) && await cell.locator('button:text-is("Stop")').count() === 1, 'R85: a stopped program that ends late says nothing', (await cell.textContent()).slice(-200));
  await p.evaluate(() => window.__runs[1]({ stdout: 'the new one\n' })); await p.waitForTimeout(80); check(/the new one/.test(await cell.textContent()), 'R85: the new one does', (await cell.textContent()).slice(-200));
  await p.context().close();
});

/* ---------- T14 ---------- */
await part('T14', 'contrast, sizes, outline, narrow and large text', async () => {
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
  // The buttons in the boxes, with the longest words on them: whole, and inside the window.
  for (const [what, css, width] of [['320 px', '', 320], ['200% text', '.rd-page,.rd-toc{zoom:2}', 640], ['text spacing', '.reader *{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}', 320]]) for (const t of ['python', 'javascript', 'cpp']) {
    await p.setViewportSize({ width, height: 700 }); await p.goto(widgets.url + (t === 'cpp' ? '#book/cpp/' + BEG : `#book/${t}/beg.cells`)); await shown(p); await p.waitForTimeout(250);
    await p.evaluate((c) => { const s = new CSSStyleSheet(); s.replaceSync(c); document.adoptedStyleSheets = [s]; }, css); await p.waitForTimeout(60);
    const bad = await p.evaluate(() => [...document.querySelectorAll('.rd-w button')].filter((b) => b.checkVisibility() && !b.closest('pre, .rd-cells')).filter((b) => { const r = b.getBoundingClientRect(), w = b.closest('.rd-w').getBoundingClientRect(); return r.right > Math.min(innerWidth, w.right) + 1 || b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1; }).map((b) => b.textContent)), n = await p.locator('.rd-w button').count();
    check(n > 2 && !bad.length, `R59, R142: the buttons of the ${t} boxes, ${what}`, [n, bad]);
    await p.evaluate(() => { document.adoptedStyleSheets = []; });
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
  check(!ours(from).length && !site.asked.slice(from).some((x) => /book-work/.test(x)), 'R165: a first visit asks for none of the five', site.asked.slice(from));
  await p.hover('#btn-book'); await p.waitForTimeout(400);
  check(ours(from).join() === '/book-reader.css,/book-reader.js,/books/book-cpp.json,/books/glossary-cpp.json', 'R47: a pointer over BOOK warms them up, once', ours(from)); check(site.asked.slice(from).filter((x) => x === '/book-work.js').length === 1, 'R169: and with them the file that keeps typed code');
  await p.context().close();
  p = await visit(); await line(p, 'start cpp'); await p.evaluate(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true })); from = site.asked.length;
  await p.hover('#btn-book'); await p.waitForTimeout(300); check(!ours(from).length, 'R47: not when data is saved'); await p.context().close();
  p = await visit({ hasTouch: true, viewport: { width: 375, height: 700 } }); await line(p, 'start cpp'); from = site.asked.length;
  await p.evaluate(() => document.getElementById('btn-book').dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'touch' }))); await p.waitForTimeout(300); check(!ours(from).length, 'R47: not on touch'); await p.context().close();
  // E82: a book that was used is fetched again some time after a visit begins, without opening it.
  p = await visit({ store: { 'ghost.book.v1': { v: 1, last: 'cpp', b: { cpp: { s: BEG, y: 0, r: [], c: [], m: [] } } } } }); from = site.asked.length; await p.waitForTimeout(8600);
  check(ours(from).length === 4, 'E82: a used book is stored again after a release', ours(from)); await p.context().close();
  // Not for somebody who only looked words up; and it is the book last read, whatever the track is now.
  const used = { v: 1, last: 'cpp', b: { cpp: { s: BEG, y: 0, r: [], c: [], m: [] } } }; from = site.asked.length;
  const at = widgets.asked.length, two = await Promise.all([visit({ store: { 'ghost.gloss.v1': { v: 1, t: { sql: ['input'] } } } }), visit({ at: widgets, store: { 'ghost.book.v1': used } })]);
  await line(two[1], 'start sql'); await two[1].waitForTimeout(8600);
  check(!ours(from).length, 'E82: words looked up download no book', ours(from));
  check(widgets.asked.slice(at).filter((x) => /\/books\//.test(x)).sort().join() === '/books/book-cpp.json,/books/glossary-cpp.json', 'E82: the last book, not the one of the track', widgets.asked.slice(at)); for (const x of two) await x.context().close();
  // E82: offline right after a release, with the real worker: the old text until the new one is there.
  const rel = await bookSite(), sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), keys = JSON.parse(/\/\*@ASSET_V\*\/(.*?)\/\*@END_ASSET_V\*\//.exec(rel.html)[1]);
  p = await visit({ at: rel, serviceWorkers: 'allow' }); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: WALL }).catch(() => p.reload()); await ready(p);
  await line(p, 'glossary variable'); await line(p, 'start sql'); await line(p, 'glossary input'); await line(p, 'exit'); await line(p, 'book cpp 1.4'); await title(p, 'What a variable is'); await p.waitForTimeout(500); await p.keyboard.press('Escape'); await gone(p);
  const book = JSON.parse(rel.files.get('/books/book-cpp.json')); book.chapters[0].sections.find((s) => s.id === BEG).title = 'The new text';
  rel.files.set('/books/book-cpp.json', JSON.stringify(book)); rel.files.set('/books/glossary-sql.json', rel.files.get('/books/glossary-sql.json') + '\n'); const stamp = (f) => createHash('sha256').update(rel.files.get(f)).digest('hex').slice(0, 12); rel.files.set('/sw.js', sw.replace(/const CACHE = '[^']+'/, "const CACHE = 'ghost-training-next'"));
  rel.files.set('/index.html', withMarks(rel.html, { ASSET_V: { ...keys, book_cpp: stamp('/books/book-cpp.json'), gloss_sql: stamp('/books/glossary-sql.json') } }));
  const names = () => p.evaluate(() => caches.keys()), held = () => p.evaluate(async () => (await (await caches.open('ghost-training-next')).keys()).map((r) => new URL(r.url)).filter((u) => /\/books\/|book-reader/.test(u.pathname)).map((u) => u.pathname + u.search).sort());
  for (const f of ['/books/book-cpp.json', '/books/glossary-sql.json']) rel.fail.add(f);   // the visit is too short for them
  await p.reload(); await ready(p); for (let i = 0; i < 150 && (await names()).join() !== 'ghost-training-next'; i++) await p.waitForTimeout(100);
  check((await names()).join() === 'ghost-training-next' && (await held()).length === 5, 'E82: the new worker takes over what was read', [await names(), await held()]);
  await p.context().setOffline(true); await p.reload(); await ready(p);
  await line(p, 'book cpp 1.4'); check(await title(p, 'What a variable is'), 'E82: offline after a short visit to a new release: the old text opens', await p.textContent('#reader').catch(() => 'closed')); await p.keyboard.press('Escape'); await gone(p);
  await clearScreen(p); await line(p, 'start sql'); await line(p, 'glossary input'); check(/What goes in\./.test(await screen(p)), 'E82: and the words of another track', (await screen(p)).slice(-300));
  await p.context().setOffline(false); rel.fail.clear(); await p.reload(); await ready(p); await p.waitForTimeout(8900);
  check((await held()).filter((x) => /book-cpp/.test(x)).join() === '/books/book-cpp.json?v=' + stamp('/books/book-cpp.json'), 'E82: a longer visit stores the new version and drops the old one', await held());
  await p.context().setOffline(true); await p.reload(); await ready(p); await line(p, 'book cpp 1.4'); check(await title(p, 'The new text'), 'E82: and then the new text opens offline');
  await p.context().close(); await rel.close();
  if (kind !== 'chromium') return;   // the rest slows the processor down, which only Chrome can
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
    check(!await isOpen(p) && text.includes(`The ${await app(p, (a, g, x) => g.TRACK_META[x].label, t)} book is not ready yet. Its lessons are above.`) && /CONCEPTS/.test(text), 'R23: `' + words + '`', text.slice(-300));
    const seen = await p.evaluate(() => { const t = window.__ghost.app.term, b = t.buffer.active; return Array.from({ length: t.rows }, (_, i) => b.getLine(b.viewportY + i)).map((l) => (l ? l.translateToString(true) : '')).join(' '); });
    check(/is not ready yet/.test(seen), 'R23: and the line is on the screen: `' + words + '`', seen.slice(-300));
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

/* ---------- T20 ---------- */
await part('T20', 'the fixture books of the other six tracks', async () => {
  const all = await bookSite({ all: true }), pages = { python: ['beg.printing', 'beg.variables'], javascript: ['beg.printing', 'beg.variables'], rust: ['beg.printing', 'beg.variables'], sql: ['beg.tables', 'beg.filters'], cuda: ['beg.kernels', 'beg.blocks'], hip: ['beg.kernels', 'beg.blocks'] };
  const res = (w) => words(w.locator('.rd-res')), go = async (w, name, code) => { if (code !== undefined) await w.locator('textarea').fill(code); await button(w, name).click(); await w.page().waitForTimeout(40); return res(w); };
  for (const [t, ids] of Object.entries(pages)) for (const [width, theme] of [[1280, 'ghost'], [375, 'paper']]) {
    const p = await visit({ at: all, hash: `#book/${t}/${ids[0]}`, store: { 'ghost.theme': theme }, viewport: { width, height: 800 }, hasTouch: width === 375 });
    for (const [i, id] of ids.entries()) {
      const at = `${t} ${id} at ${width}`, s = all.books[t].chapters[0].sections[i];
      check(await title(p, s.title), at, await shown(p));
      const o = await p.evaluate(() => { const v = document.querySelector('.rd-page'); return { wide: [document.documentElement.scrollWidth - innerWidth, v.scrollWidth - v.clientWidth, ...[...v.querySelectorAll('pre, .rd-walk, .rd-table, .rd-gs')].filter((e) => e.checkVisibility({ visibilityProperty: true })).map((e) => e.scrollWidth - e.clientWidth)], n: v.querySelectorAll('.rd-w').length, plain: v.querySelectorAll('.rd-plain').length }; });
      check(o.wide.every((x) => x <= 1) && o.n === s.blocks.filter((b) => b.t === 'w' || b.t === 'check').length && !o.plain, `${at}: every widget starts, and nothing scrolls sideways`, o);
      for (const w of await p.locator('.rd-w[data-r-kind=scene]').all()) {
        for (let k = 0; k < 9 && await w.getByRole('button', { name: 'Next', exact: true }).isEnabled(); k++) {
          await w.getByRole('button', { name: 'Next', exact: true }).click();
          check((await w.locator('.rd-stage').getAttribute('aria-label')).length > 10, `${at}: each picture has words`);
        }
        check(/Step (\d) of \1/.test(await words(w)), `${at}: a scene runs to its end`, await words(w));
      }
      const r = await p.evaluate(contrast), small = await p.evaluate(targets, width === 375 ? 44 : 32);
      check(!r.bad.length && !r.small.length && !small.length, `${at}: contrast and sizes, ${theme}`, [r.bad, r.small, small]);
      if (!i) await p.locator('.rd-next a[data-r-next]').click();
    }
    await p.locator('.rd-page [data-r-term]').first().click(); check(await p.locator('.rd-card').count() === 1, `${t} at ${width}: the card of a word`); await p.context().close();
  }
  // What a program prints, what stops it, and who says so.
  const label = async (t, id, want) => { const p = await visit({ at: all, hash: `#book/${t}/${id}` }); await shown(p); const got = (await p.locator('.rd-codebox .rd-k').allTextContents()).filter((x) => /stop|refuse/.test(x)); check(got.join() === want, `${t}: who stops the code`, got); return p; };
  let p = await label('python', 'beg.printing', 'Then it stops with an error:');
  check(await p.locator('.rd-page a[href="#book/cpp/beg.printing"]').count() === 1, 'R62: a link to another book'); await p.locator('.rd-page a[href="#book/cpp/beg.printing"]').click(); check(await title(p, 'Printing on the screen') || /#book\/cpp/.test(p.url()), 'and it leads there', p.url()); await p.context().close();
  const alone = await bookSite({ all: true, on: ['python'] }); p = await visit({ at: alone, hash: '#book/python/beg.printing' }); await shown(p);
  check(!await p.locator('.rd-page a[href^="#book/cpp"]').count() && /The C\+\+ book does the same in \S/.test(await p.locator('.rd-page').innerText()), 'a link to a book that is not here is plain text', (await p.locator('.rd-page').innerText()).slice(0, 300)); await p.context().close(); await alone.close();
  p = await label('rust', 'beg.variables', 'Rust stops here:,Then it stops with an error:'); let w = box(p, 'Your turn'), t;
  check(!/does not run it/.test(await words(w)), 'R84: only at the first cell'); await p.goto(all.url + '#book/rust/beg.printing'); await title(p, 'Putting words on the screen'); w = box(p, 'Write your own sign');
  check(/does not run it\. Outputs were recorded from a real compiler\./.test(await words(w)), 'R84: Rust', await words(w));
  t = await go(w, 'Check', 'print("Closed");'); check(/^Not yet Rust wants println/.test(t), 'R81: Rust, not yet', t); t = await go(w, 'Check', 'println!("Closed");'); check(/^Yes .*A real compiler prints: Closed$/.test(t), 'R81: Rust, right', t); await p.context().close();
  for (const g of ['cuda', 'hip']) {
    p = await label(g, 'beg.blocks', 'The compiler refuses it:'); w = box(p, 'The same seat in each block');
    check(await w.locator('.is-now .rd-g').allTextContents().then((x) => x.join('')) === '0123456701234567' && /the numbers start again in each one/.test(await w.locator('.rd-stage').getAttribute('aria-label')), `R106: ${g}: each block starts again at 0`, await w.locator('.is-now .rd-g').allTextContents());
    w = box(p, 'Change both numbers'); t = await go(w, 'Show output', 'int groups = 3;\nint seats = 5;\nstd::cout << groups * seats;'); check(t === 'It prints 15', `R82: ${g}`, t);
    await p.goto(all.url + `#book/${g}/beg.kernels`); await title(p, 'Many small helpers'); w = box(p, 'Which helper am I?'); check(/No GPU ran it: an ordinary processor worked out what it prints\./.test(await words(w)), `R84: ${g} says where its outputs are from`, await words(w));
    t = await go(w, 'Check', 'int chair = threadIdx.x;'); check(/^Yes Every thread gets another number\.$/.test(t), `R81: ${g}`, t); await p.context().close();
  }
  // An accepted line, a box that is empty now, a warning, and code that may wait.
  p = await visit({ at: all, hash: '#book/rust/beg.variables' }); await shown(p); w = box(p, 'Your turn'); t = await go(w, 'Check', 'let lid: i32 = 6;'); check(/^Yes /.test(t), 'R81: Rust takes an `accept` line', t);
  w = box(p, 'One box is empty now'); await w.getByRole('button', { name: 'Next', exact: true }).click(); t = await w.locator('.rd-stage').getAttribute('aria-label');
  check(/jam, String, moved out/.test(t) && !/jam, String, holds/.test(t) && await w.locator('.is-now .rd-p-box.is-moved > .rd-v').evaluate((e) => getComputedStyle(e).borderTopStyle) === 'dashed', 'R105: a box whose value moved out', t);
  t = (await p.locator('.rd-codebox .rd-k').allTextContents()).join(); check(/The compiler warns:/.test(t) && /Inside an async function:/.test(t), 'a warning, and code in an async function, say so', t); await p.context().close();
  // JavaScript and SQL run here; Python does in T10.
  p = await label('javascript', 'beg.printing', 'Then it stops with an error:'); w = box(p, 'Write your own sign'); await go(w, 'Run', 'console.log("Closed");'); await w.locator('.is-ok').waitFor({ timeout: 9000 }); check(/^Yes Closed$/.test(await res(w)), 'R85: JavaScript', await res(w));
  await go(w, 'Run', 'console.log([NaN, undefined], new Map([["rye", 4]]), new Set([1]));\nconsole.log(tray);'); await w.locator('.is-no').waitFor({ timeout: 9000 }); t = await res(w);
  check(/^It stopped with an error \[NaN,undefined\] Map\(1\) \{"rye" => 4\} Set\(1\) \{1\} ReferenceError: tray is not defined$/.test(t), 'R87: JavaScript shows values as they are, and names the error', t); await p.context().close();
  p = await label('sql', 'beg.tables', 'It stops with an error:');
  check(await p.locator('.rd-codebox th').allTextContents().then((x) => x.join()) === 'id,name' && await p.locator('.rd-codebox tbody tr').count() === 3, 'R107: a drawn output is a table', await p.locator('.rd-codebox').first().innerHTML());
  w = box(p, 'Ask for something else'); await go(w, 'Run', "SELECT name FROM mechanics WHERE specialty = 'Brakes';"); await w.locator('table').waitFor({ timeout: 20000 }); check(/^Yes /.test(await res(w)), 'R85: SQL', await res(w));
  await p.goto(all.url + '#book/sql/beg.filters'); await title(p, 'Keeping some rows');
  check((await p.locator('.rd-codebox tbody').filter({ hasText: '007' }).innerText()).replace(/\s+/g, ' ') === '01 3.50 007 02 4.00 007', 'R107: an output keeps its zeros', await p.locator('.rd-codebox tbody').filter({ hasText: '007' }).allInnerTexts());
  w = box(p, 'Find the plum jam'); const ran = async (code) => { await go(w, 'Run', code); await w.locator('table').waitFor({ timeout: 20000 }); await p.waitForFunction((e) => /^(Yes|Not yet)/.test(e.innerText.trim()), await w.locator('.rd-res').elementHandle()); return res(w); };
  t = await ran(); check(/^Not yet Look at the word between the quote marks\./.test(t), 'R81: a run cell says `miss`, and finds the table of the book', t);
  t = await ran("SELECT jam FROM jars WHERE jam = 'plum';"); check(/^Not yet That shows the jam\./.test(t), 'R81: a run cell coaches', t);
  await go(w, 'Run', "SELECT jam FROM jar;"); await w.locator('.rd-res.is-no details, .rd-res.is-no code').first().waitFor({ timeout: 20000 }); t = await res(w); check(/^It stopped with an error .*no such table: jar.* That shows the jam\./.test(t), 'R85: a program that stops gets its coach line too', t);
  t = await ran("DELETE FROM jars WHERE id = 1; SELECT id FROM jars WHERE jam = 'plum';"); check(/^Not yet /.test(t), 'one cell changes the table of the book', t);
  t = await ran("SELECT id FROM jars WHERE jam = 'plum' ORDER BY id DESC;"); check(/^Yes /.test(t), 'B48: and the next one has it whole, with its rows in any order', t);
  w = box(p, 'What comes back?'); await button(w, 'I\u2019m not sure, show me').click(); t = await res(w); check(/The answer is 3/.test(t) && !/print/i.test(await words(w)), 'R95: a question about SQL does not speak of printing', t);
  w = box(p, 'WHERE keeps some rows'); await listen(p);
  const field = w.getByLabel('Keep the rows where year is more than'), off2 = () => w.locator('.is-now .rd-tr.is-off').count(), next = w.getByRole('button', { name: 'Next', exact: true });
  check(!await w.locator('.rd-test').isVisible(), 'R106: no test in the first step'); await next.click();
  check(await field.inputValue() === '1996' && await off2() === 2 && /2 of 4 rows stay\./.test(await words(w)), 'R106: the test drops two rows', await words(w));
  await heard(p); await field.fill('1990'); check(await off2() === 0 && /4 of 4 rows stay\./.test(await words(w)) && !/ leaves/.test(await w.locator('.rd-stage').getAttribute('aria-label')), 'R106: another number, other rows', await words(w)); await p.waitForTimeout(60); const said = await heard(p); check(said.some((x) => /4 of 4 rows stay/.test(x)), 'R102: and it is said', said);
  await field.fill(''); check(await off2() === 0, 'an empty box changes nothing'); await button(w, 'Reset').click(); check(await off2() === 2 && await field.inputValue() === '1996', 'R106: Reset');
  await field.fill('1990'); await next.click(); check(!await w.locator('.rd-test').isVisible() && await w.locator('.is-now .rd-tr').count() === 2, 'R106: the answer has its rows'); await button(w, 'Back').click(); check(await off2() === 2, 'R106: a step starts as it was written'); await p.context().close(); await all.close();
});

/* ---------- COURSE ---------- */
await part('COURSE', 'a course: two languages on one page, its own record, and every way in (docs/data/ENGINEERING.md 3.3, 6, 7)', async () => {
  const at = await bookSite({ all: true, beg: ['cpp', 'sql'] }), data = JSON.parse(at.files.get('/books/book-data.json')), H1 = data.title, NEW = 'ghost.course.v1';
  // The sample has no files of its own: tables and a file as build.py writes them, and lines of the file on the page.
  data.world = 'DROP TABLE work_orders;\nDROP TABLE vehicles;\nDROP TABLE mechanics;\nDROP TABLE customers;\nCREATE TABLE hooks (hook INTEGER, coat TEXT);\nINSERT INTO hooks VALUES (1, \'red\'), (2, NULL);';
  data.setup = 'def _start():\n    import os\n    for x in os.listdir():\n        os.remove(x)\n    with open("coats.csv", "wb") as f:\n        f.write(b"\\xef\\xbb\\xbfticket;name\\r\\n007;Zo\\xc3\\xab \\r\\n")\n_start()\ndel _start';
  data.chapters[1].sections[0].blocks.splice(1, 0, { t: 'text', h: 'ticket;name<span class="cs-dim">\u21b5</span>', name: 'coats.csv, line 1 of 2 (\u21b5 carriage return)' },
    { t: 'text', h: '&lt;script&gt;window.visited = 1&lt;/script&gt;\n&lt;p hidden&gt;Bus 7&lt;/p&gt;', name: 'visit.html, lines 1 to 2 of 2' });
  at.files.set('/books/book-data.json', JSON.stringify(data));
  // A word of the course that is called as the second half of "data race".
  const gloss = JSON.parse(at.files.get('/books/glossary-data.json')); gloss.entries.find((e) => e.id === 'ticket').keys.push('race'); at.files.set('/books/glossary-data.json', JSON.stringify(gloss));
  const old = { v: 1, last: 'cpp', b: { cpp: { s: 'beg.types', y: 0.2, r: ['beg.program'], c: ['beg.program'], m: [] } } }, seven = JSON.stringify(old);
  const raw = (p, k = 'ghost.book.v1') => p.evaluate((x) => localStorage.getItem(x), k), res = (w) => words(w.locator('.rd-res'));
  const run = async (w, code) => { if (code !== undefined) await w.locator('textarea').fill(code); await w.locator('.rd-main-btn').click(); await w.locator('.rd-main-btn:text-is("Run")').waitFor({ timeout: 90000 }); return res(w); };

  // From the home screen, by the link; Enter works as a click does.
  let p = await visit({ at, store: { 'ghost.book.v1': seven } });
  const code = await app(p, (a) => a.state.exportCode()), link = p.locator('#active-question a[href="#book/data"]');
  check(await link.count() === 1 && flat(await p.innerText('#active-question')).includes(`Or take a course. It is always open. ${COURSES.data.title} ${COURSES.data.about}`) && await p.locator('#active-question .start-btn').count() === 7, 'the home screen has a link to the course, beside the seven tracks', await p.textContent('#active-question'));
  check(!at.asked.some((x) => /book-reader|\/books\//.test(x)), 'and loads nothing of it');
  await link.hover(); await p.waitForTimeout(400);
  check(at.asked.filter((x) => /\/books\//.test(x)).sort().join() === '/books/book-data.json,/books/glossary-data.json', 'R47: a pointer over the link warms up the course, not the last book', at.asked.filter((x) => /\/books\//.test(x)));
  await link.click(); check(await shown(p) === H1 && (await where(p)).hash === '#book/data', 'the link opens the course', await where(p));
  check(await p.locator('.rd-toc.rd-main details').count() === 7 && await p.textContent('.rd-sum') === '0 of 4 pages read' && await p.textContent('.rd-title b') === 'Data book', 'its seven chapters', await p.textContent('.rd-head'));
  await p.keyboard.press('Escape'); await gone(p); check(await focus(p) === 'terminal' && (await where(p)).hash === '', 'Escape goes back to the terminal', [await focus(p), await where(p)]);
  await link.focus(); await p.keyboard.press('Enter'); await shown(p); await p.keyboard.press('Escape'); await gone(p);
  check(await p.evaluate(() => document.activeElement.getAttribute('href')) === '#book/data', 'opened with Enter, the focus comes back to the link', await focus(p));

  // The words of the terminal.
  const closed = async (text) => { await clearScreen(p); await line(p, text); const open = await isOpen(p); if (open) { await shown(p); await p.keyboard.press('Escape'); await gone(p); } return !open && flat(await screen(p)); };
  for (const [text, want] of [['book data', H1], ['book data 1.1', 'One ticket, one coat'], ['BOOK Data 2.1', 'Blanks at both ends'], ['book data load.blanks', 'Blanks at both ends'], ['book data', 'Blanks at both ends'], ['book data 9.9', H1], ['glossary data', 'Data glossary']]) {
    await line(p, text); check(await shown(p) === want, `\`${text}\``, await isOpen(p) && await shown(p)); await p.keyboard.press('Escape'); await gone(p);
  }
  let text = await closed('glossary data ticket');
  check(/ticket A number that names one thing\./.test(text) && /Taught in 1\.1 One ticket, one coat, in the Data book\./.test(text) && /SELECT '007' AS ticket;/.test(text), '`glossary data ticket`', text);
  check(/A number that names one thing/.test(await closed('glossary tickets data')), 'the name of the course behind the word');
  // "data race" is a word of C++, also after the name of a course was put in front of it.
  await line(p, 'start cpp'); text = await closed('glossary data race'); check(/^.*data race .*in the C\+\+ book/.test(text), '`glossary data race` in C++ is the word of C++', text);
  text = await closed('glossary data ticket'); check(/Taught in .*Data book/.test(text), 'and a word of the course is found from there', text);
  text = await closed('glossary ticket'); check(/Not in the C\+\+ glossary\. Try `glossary data ticket`\./.test(text), 'a word that only the course has', text);
  await line(p, 'exit'); await line(p, 'start sql'); text = await closed('glossary data race'); check(/A number that names one thing/.test(text), 'and in SQL, which has no such word, that of the course', text);
  text = await closed('glossary data pointer'); check(/Not in the Data glossary\. Try `glossary cpp pointer`\./.test(text), 'a word that the course has not: the command that finds it', text);
  text = await closed('glossary data zzz'); check(/No word like that yet in the Data glossary\./.test(text), 'a word that nobody has', text);
  await line(p, 'exit'); await p.context().close();
  ['cpp', 'python'].forEach((t) => at.fail.add(`/books/glossary-${t}.json`)); p = await visit({ at }); text = await closed('glossary data blank'); check(/A sign that you cannot see/.test(text), 'a word of the course needs no other glossary, for a visit without a connection', text); at.fail.clear();
  check(!/Unknown/.test(await closed('help')) && /book data +Databases and Data Cleaning: a course in SQL and Python, always open/.test(await closed('help')), '`help` has a row for it', await screen(p));
  const rows = await palette(p, 'open the'); check(rows.some((x) => /^Open the Data book/.test(x)) && rows.findIndex((x) => /Data book/.test(x)) > rows.findIndex((x) => /SQL book/.test(x)), 'the palette, behind the tracks', rows);
  await p.keyboard.type(' data'); await p.keyboard.press('Enter'); check(await shown(p) === H1, 'the palette opens it'); await p.keyboard.press('Escape'); await gone(p);
  await line(p, 'book'); check(await shown(p) === at.books.python.title, '`book` alone is still the first book of the tracks', await shown(p)); await p.keyboard.press('Escape'); await gone(p);

  // It is no track.
  text = await closed('start data'); check(/Usage: start <python\|sql\|javascript\|rust\|cpp\|cuda\|hip>/.test(text) && await app(p, (a) => a.mode) === 'IDLE', '`start data` is refused', text);
  text = await closed('data'); check(/Unknown command: data/.test(text), 'nor is its name a command', text);
  check(await app(p, (a, g) => g.TRACKS.length === 7 && !g.TRACK_META.data && g.resolveTrack('data') === null && !('data' in a.state.state.completed)), 'it is in no list of tracks');
  await p.context().close();

  // Two languages on one page.
  p = await visit({ at, hash: '#book/data/tables.tickets', store: { 'ghost.book.v1': seven } }); await title(p, 'One ticket, one coat');
  const heads = await p.$$eval('.rd-page .rd-codebox', (l) => l.map((x) => [...x.querySelectorAll('.rd-k')].map((k) => k.textContent).join(' ')));
  check(heads.join('|') === '|The answer:||The screen shows:|It stops with an error:' && await p.locator('.rd-codebox table').count() === 1 && await p.locator('.rd-page .rd-plain').count() === 0, 'SQL gives an answer, Python fills the screen, and every widget starts', heads);
  const sql = box(p, 'Hang up one more coat'), py = box(p, 'Give the zeros back'), free = box(p, 'Your turn');
  check(await sql.locator('.rd-tag').textContent() === 'SQL' && await py.locator('.rd-tag').textContent() === 'Python' && await sql.locator('.rd-main-btn').textContent() === 'Run' && /^Run \(loads Python once/.test(await py.locator('.rd-main-btn').textContent()), 'each cell names its language, and only Python has something to load', [await sql.innerText(), await py.innerText()]);
  text = await run(sql); check(/^Not yet Without quote marks it is a number, .* 31 blue The task asks for: 031 \| blue$/.test(text), 'a SQL cell runs, and a mistake has its reply', text);
  text = await run(sql, "CREATE TABLE coats (ticket TEXT, colour TEXT);\nINSERT INTO coats VALUES ('031', 'blue');\nSELECT ticket, colour FROM coats;"); check(/^Yes /.test(text), 'the right rows', text);
  // R175: rows typed by hand are the right rows without the work. Another spelling, layout and letter case are the work.
  text = await run(sql, "SELECT '031', 'blue';"); check(/^Not yet The coat has to hang in the table\. Leave the last line as it is, .* 031 blue$/.test(text) && !await sql.locator('.rd-res .is-ok, .rd-res.is-ok').count(), 'the rows typed by hand are refused, with the reply of the author and without "The task asks for"', text);
  text = await run(sql, "CREATE TABLE coats (ticket TEXT);\n-- SELECT ticket, colour FROM coats;\nSELECT '031', 'blue';"); check(/^Not yet The coat has to hang/.test(text), 'what has to be there does not count in a comment', text);
  text = await run(sql, "create table COATS(ticket text, colour text);insert into coats values('031','blue');\nselect ticket ,\n  colour /* both */ from Coats"); check(/^Yes /.test(text), 'another layout, small letters and no last semicolon are right', text);
  for (const n of [1, 2]) { text = await run(sql, "SELECT name FROM sqlite_master ORDER BY name;\nSELECT hook, coat FROM hooks;\nCREATE TABLE customers (id INTEGER);"); check(/1 row name hooks 2 rows hook coat 1 red 2 NULL/.test(text), `run ${n}: a SQL cell has the tables of the course and none of the page`, text); }
  text = await run(py); check(/^Not yet Three signs, with zeros in front\. 7 The task asks for: 007$/.test(text), 'a Python cell runs on the same page', text);
  check(await free.locator('.rd-main-btn').textContent() === 'Run', 'and Python is loaded once');
  text = await run(py, 'print(str(7).zfill(2))'); check(/^Not yet That makes two signs\./.test(text), 'its reply', text);
  // What Python cannot read did not run: a coach line speaks of it only if the author marked it `syntax:`.
  text = await run(py, 'print(str(7).zfill(2)) +'); check(/^It stopped with an error SyntaxError: .* Python cannot read line 1, so nothing ran\. Look there first\./.test(text) && !/two signs/.test(text), 'a coach line about something else is not shown under a SyntaxError', text);
  text = await run(py, 'ticket = 7\nprint(str(ticket).zfill(2)) +'); check(/Python cannot read line 2, so nothing ran\. Look there first, then at the line above it\./.test(text), 'the line, in plain words', text);
  text = await run(py, 'print(str(7).zfill(2)'); check(/Two brackets open one after the other, and only one closes\./.test(text) && !/two signs|cannot read line/.test(text), 'a `syntax` line is shown instead', text);
  text = await run(py, 'print(str(7).zfill(2)); print(nothing)'); check(/NameError/.test(text) && /That makes two signs/.test(text) && !/cannot read line/.test(text), 'an error while it runs keeps its coach line', text);
  text = await run(py, 'print(str(7).zfill(3))'); check(/^Yes 007$/.test(text), 'the right output', text);
  text = await run(free); check(text === 'It prints 007012', 'a cell to look around', text);
  for (const n of [1, 2]) { text = await run(free, 'import os\nprint(sorted(os.listdir()), "_start" in globals())\nprint(open("coats.csv", "rb").read())\nopen("mine.txt", "w").write("x")\nopen("coats.csv", "w").write("y")'); check(text === "It prints ['coats.csv'] False b'\\xef\\xbb\\xbfticket;name\\r\\n007;Zo\\xc3\\xab \\r\\n'", `run ${n}: a Python cell finds the files as they were, byte for byte`, text); }
  text = await run(free, 'x = 1\ny = z'); check(/^It stopped with an error NameError: name 'z' is not defined/.test(text) && !/_start/.test(text), 'an error of the reader names no program of the page', text);
  text = await run(sql, 'SELEC 1'); check(/^It stopped with an error .*syntax/i.test(text), 'and SQL goes on after Python', text);

  // An answer higher than its frame: a sign at the lower edge says so, until the last row is there. `glow`: how far the colour there is from the
  // colour in the middle of the frame, on the bare ground right of the rows. The focus moves the page in Firefox, so the frame comes into view first.
  const colour = async (up) => { const b = await sql.locator('.rd-res .rd-table').boundingBox(), shot = await p.screenshot({ clip: { x: b.x + b.width - 100, y: b.y + b.height - up, width: 60, height: 6 } });
    return p.evaluate(async (text) => { const bits = await createImageBitmap(new Blob([Uint8Array.from(atob(text), (c) => c.charCodeAt(0))])), c = new OffscreenCanvas(60, 6).getContext('2d'); c.drawImage(bits, 0, 0); const d = c.getImageData(0, 0, 60, 6).data; return [0, 1, 2].map((k) => d.filter((_, i) => i % 4 === k).reduce((x, y) => x + y, 0) / 360); }, shot.toString('base64')); };
  const glow = async () => { await frame.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); const [low, mid] = [await colour(7), await colour(80)]; return Math.max(...low.map((x, i) => Math.abs(x - mid[i]))); };
  const many = (n) => `WITH RECURSIVE t(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM t WHERE n < ${n}) SELECT n FROM t;`, frame = sql.locator('.rd-res .rd-table');
  await run(sql, many(30)); await frame.scrollIntoViewIfNeeded();
  check(await frame.evaluate((e) => e.scrollHeight > e.clientHeight + 300) && await glow() > 40, 'more rows below: the lower edge of the answer shows it');
  await sql.locator('.rd-main-btn').focus(); for (let i = 0; i < 6 && !await frame.evaluate((e) => e === document.activeElement); i++) await p.keyboard.press('Tab');
  check(await frame.evaluate((e) => e === document.activeElement && getComputedStyle(e).outlineStyle === 'solid'), 'Tab reaches the answer, and the frame shows it');
  await p.keyboard.press('PageDown'); await p.waitForFunction(() => document.activeElement.scrollTop > 200, null, { timeout: 5000 }).catch(() => {});
  check(await frame.evaluate((e) => e.scrollTop > 200), 'the keys move the rows', await frame.evaluate((e) => e.scrollTop));
  await p.keyboard.press('End'); await p.waitForFunction(() => { const e = document.activeElement; return e.scrollTop + e.clientHeight >= e.scrollHeight - 1; }, null, { timeout: 5000 }).catch(() => {});
  check(await glow() < 6, 'at the last row the sign is gone', await glow());
  await run(sql, many(3)); await frame.scrollIntoViewIfNeeded(); check(await glow() < 6, 'an answer that fits has no sign', await glow());
  // The same for SQL: its reader has three messages, and a coach line is for all the others.
  const START = "CREATE TABLE coats (ticket TEXT, colour TEXT);\nINSERT INTO coats VALUES (31, 'blue')", POINT = 'SQL cannot read past that point. Look there first, then just in front of it.';
  for (const [end, says] of [[';\nSELEC ticket FROM coats;', 'near "SELEC": syntax error'], [";\nSELECT 'ticket FROM coats;", 'unrecognized token: "'], [';\nSELECT (ticket', 'incomplete input']]) {
    text = await run(sql, START + end); check(text.startsWith('It stopped with an error ' + says) && text.endsWith(POINT) && !/quote marks/.test(text), `a coach line about something else is not shown under \`${says}\``, text);
  }
  text = await run(sql, "INSERT INTO coats VALUES (31, 'blue' 'red');"); check(/Between two values goes a comma\.$/.test(text) && !/quote marks|past that point/.test(text), 'a `syntax` line is shown instead, in SQL too', text);
  text = await run(sql, START + ';\nSELECT tickets FROM coats;'); check(/no such column: tickets Without quote marks/.test(text) && !/past that point/.test(text), 'a query that SQL can read keeps its coach line, also when it stops', text);
  // The questions: the words and the engine of the language.
  const guess = async (name, answer) => { const w = box(p, name), again = button(w, 'Try again'); if (await again.count()) await again.click(); await w.locator('input').fill(answer); await button(w, 'Check').click(); return res(w); };
  text = await guess('What comes back?', '3'); check(/^The answer is 2/.test(text), 'a question about SQL', text);
  text = await guess('What does this print?', 'False'); check(/^It prints True As numbers they are the same\./.test(text), 'a question about Python', text);
  text = await guess('What does this print?', ' YES '); check(/^Yes They are the same\. Python writes it as True\. Both are the number 7\.$/.test(text), '`also`: right in other words, under a heading that is true', text);
  text = await guess('What does this print?', 'true'); check(!/^Yes They/.test(text), 'and only for those words', text);

  // The checkpoint: SQL and Python in one, and what is stored.
  check(await raw(p) === seven && (await record(p, NEW)).b.data.s === 'tables.tickets' && !(await record(p, NEW)).b.data.c.length, 'the place goes to the record of the course, that of the books stays as it was', [await raw(p), await raw(p, NEW)]);
  const ck = p.locator('.rd-ck'), press = async (i, name = 'Check') => { await button(ck.nth(i), name).click(); return words(ck.nth(i).locator('.rd-res')); };
  await ck.nth(0).locator('.rd-opt', { hasText: 'Nobody counts with it' }).locator('input').check(); await press(0);
  await ck.nth(1).locator('input').fill('007'); text = await press(1); check(/Python refuses a number that starts with zeros/.test(text), 'a gap in Python', text);
  await ck.nth(1).locator('input').fill('\'007\''); text = await press(1); check(/^Yes/.test(text), 'the other quote marks of Python', text);
  for (const x of ['7', '8']) { await ck.nth(2).locator('input').fill(x); await press(2); } text = await press(2, 'Show me'); check(/^The answer is 007 A text comes back/.test(text), 'a question about SQL beside it', text); await press(2, 'Try again');
  await ck.nth(2).locator('input').fill('007'); text = await press(2); check(/^Yes/.test(text) && /Section done\./.test(await p.textContent('.rd-done')), 'the last one: the section is done', [text, await p.textContent('.rd-done')]);
  let r = await record(p, NEW); check(r.v === 1 && Object.keys(r.b).join() === 'data' && r.b.data.c.join() === 'tables.tickets' && r.b.data.r.join() === 'tables.tickets' && await raw(p) === seven, 'the checkpoint is stored in ghost.course.v1 alone', [r, await raw(p)]);
  check(await app(p, (a, g) => g.Achievements.has('chapter_done') && !g.Achievements.has('bookworm')), 'a chapter of the course counts for the badge of a chapter');
  await p.click('.rd-head [aria-pressed]'); await p.click('.rd-next a[data-r-next]'); await title(p, 'Blanks at both ends');
  check(flat(await p.locator('.rd-codebox').first().innerText()) === 'The file coats.csv, line 1 of 2 (\u21b5 carriage return): ticket;name\u21b5', 'the caption of a file, and what nobody sees', await p.locator('.rd-codebox').first().innerText());
  const asText = p.locator('.rd-codebox').nth(1);
  check(flat(await asText.innerText()) === 'The file visit.html, lines 1 to 2 of 2: <script>window.visited = 1</script> <p hidden>Bus 7</p>' && !await asText.locator('script, [hidden]').count() && !await p.evaluate(() => 'visited' in window),
    'a page among the files of a course is text: nothing of it is opened or run', await asText.innerHTML());
  if (kind === 'chromium') { const see = await p.evaluate(contrast); check(!see.bad.length && !see.small.length, 'and both can be read', see); }
  const spots = box(p, 'Find the mistake', 1); await spots.locator('input').nth(0).check(); await button(spots, 'Check').click(); check(/^It is line 2\. .*One bracket never closes\. Put right: WHERE/.test(await res(spots)), 'a mistake to find in SQL', await res(spots));
  // After a reload it is all there, and Escape and `book data` know the place.
  await p.reload(); await ready(p); await title(p, 'Blanks at both ends');
  check(await p.textContent('.rd-sum') === '1 of 4 pages read', 'a reload keeps the record', await p.textContent('.rd-sum'));
  check(/finished/.test(await p.textContent('.rd-toc a[href="#book/data/tables.tickets"]')) && /Bookmarks/.test(await p.textContent('.rd-toc')), 'the finished section and the bookmark', await p.textContent('.rd-toc'));
  await p.keyboard.press('Escape'); await gone(p); await line(p, 'book data'); check(await shown(p) === 'Blanks at both ends', '`book data` goes back to the page'); await p.keyboard.press('Escape'); await gone(p);
  check(await app(p, (a) => a.state.exportCode()) === code && await app(p, (a, g) => a.state.state.version === g.STATE_VERSION && g.STATE_VERSION === 4), 'the share code and the saved progress know nothing of it');
  // Back to a question, with what was typed.
  await line(p, 'start sql'); const q = await app(p, (a) => a.currentQ.id); await p.keyboard.type('SELECT na'); const typed = await app(p, (a) => a.inputBuffer);
  await p.keyboard.type('\nbook data 1.1'); if (!await isOpen(p)) await p.keyboard.press('Enter'); check(await title(p, 'One ticket, one coat'), '`book data 1.1` on a line below an answer opens it', await app(p, (a) => a.inputBuffer));
  await p.keyboard.press('Escape'); await gone(p); check(await app(p, (a) => a.currentQ.id) === q && (await app(p, (a) => a.inputBuffer)).trim() === typed && await focus(p) === 'terminal', 'Escape comes back to the question with the typed text', [await app(p, (a) => a.inputBuffer), await focus(p)]);
  await p.click('#btn-book'); await shown(p); check(/SQL book$/.test(await p.title()), 'and the button there still opens the book of the track', await p.title()); await p.keyboard.press('Escape'); await gone(p);
  await app(p, (a) => a._replaceBuffer('')); await line(p, 'exit');
  // `reset` and an import.
  const before = await raw(p, NEW), json = await app(p, (a) => JSON.stringify(a.state.state)); await line(p, 'import'); await p.keyboard.type(json); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  check(before && await raw(p, NEW) === before, 'an import keeps the record');
  await line(p, 'reset'); await line(p, 'yes'); await p.waitForTimeout(100); check(await raw(p, NEW) === null && await raw(p) === null, '`reset` clears it, with that of the books', [await raw(p, NEW), await raw(p)]);
  check(!(await p.evaluate(() => window.__csp)).length, 'the policy of the page stops nothing', await p.evaluate(() => window.__csp)); await p.context().close();

  // On a phone the mark beside a long option stays one word.
  const long = JSON.parse(at.files.get('/books/book-data.json')), opts = long.chapters[0].sections[0].blocks.find((b) => b.t === 'check').d[0].options; opts.forEach((o) => { o.text = 'Nobody counts with it, and it has to keep every sign that is printed on the paper'; });
  const small = await bookSite({ all: true }); small.files.set('/books/book-data.json', JSON.stringify(long));
  p = await visit({ at: small, hash: '#book/data/tables.tickets', viewport: { width: 360, height: 740 } }); await title(p, 'One ticket, one coat');
  const first = p.locator('.rd-ck').first(); await first.locator('input').nth(opts.findIndex((o) => o.ok)).check(); await button(first, 'Check').click();
  const marks = await first.locator('.rd-mk').evaluateAll((l) => l.filter((e) => e.textContent).map((e) => { const g = document.createRange(); g.selectNodeContents(e); return [e.textContent, new Set([...g.getClientRects()].map((r) => Math.round(r.top))).size]; }));
  check(marks.length && marks.every(([x, lines]) => lines === 1), 'at 360 px "Yes" beside an option of several lines stands on one line', marks); await p.context().close(); await small.close();

  // The sample as build.py makes it, tables and files included: every cell runs as it is given, twice with the same result, and none is right yet.
  const plain = await bookSite({ all: true }); p = await visit({ at: plain, hash: '#book/data' }); await shown(p);
  for (const s of plain.books.data.chapters.flatMap((c) => c.sections)) {
    await p.evaluate((h) => { location.hash = h; }, '#book/data/' + s.id); await title(p, s.title);
    for (const [k, b] of s.blocks.filter((x) => x.t === 'w' && x.kind === 'cell').entries()) {
      const w = p.locator('.rd-page .rd-w[data-r-kind=cell]').nth(k), got = [await run(w), await run(w)];
      check(got[0] === got[1] && (b.d.checks ? /^Step \d of \d: [\dn]/ : b.d.expect.length ? /^Not yet / : /^It prints /).test(got[0]), `${s.id}/${b.id} runs as it is given`, got);
    }
  }
  await p.context().close(); await plain.close();

  // A record that cannot be read is one of a new reader; one book in the record of the other kind counts for nothing.
  for (const [what, store] of [['broken JSON', { [NEW]: '{"v":1,' }], ['another version', { [NEW]: '{"v":2,"b":{"data":{"s":"load.blanks"}}}' }], ['wrong shapes', { [NEW]: '{"v":1,"last":7,"b":{"data":{"s":4,"y":"x","r":"tables.tickets","c":{"a":1},"m":[1,null,"<b>"]}}}' }], ['a course among the books, a book among the courses', { 'ghost.book.v1': '{"v":1,"last":"cpp","b":{"data":{"s":"load.blanks","r":["load.blanks"],"c":["tables.tickets"]}}}', [NEW]: '{"v":1,"b":{"cpp":{"s":"beg.types","c":["beg.program"]}}}' }]]) {
    p = await visit({ at, store }); await line(p, 'book data'); check(await shown(p) === H1 && await p.textContent('.rd-sum') === '0 of 4 pages read', 'opens as new with ' + what, await shown(p)); await p.keyboard.press('Escape'); await gone(p);
    if (/among/.test(what)) { await line(p, 'book cpp'); check(await shown(p) === 'The C++ book', 'the C++ book, too', await shown(p)); await p.keyboard.press('Escape'); await gone(p); check(!await app(p, (a, g) => g.Achievements.has('chapter_done')), 'and no badge comes of it'); }
    else { await line(p, 'book data 1.1'); await p.click('.rd-next a[data-r-next]'); await title(p, 'Blanks at both ends'); check((await record(p, NEW)).b.data.r.join() === 'tables.tickets', 'and works on with ' + what, await raw(p, NEW)); }
    await p.context().close();
  }
  // E82: somebody who read the course alone has it again after a release.
  const from = at.asked.length; p = await visit({ at, store: { [NEW]: { v: 1, last: 'data', b: { data: { s: 'load.blanks', y: 0, r: [], c: [], m: [] } } } } }); await p.waitForTimeout(8600);
  check(at.asked.slice(from).filter((x) => /\/books\/|book-reader/.test(x)).sort().join() === '/book-reader.css,/book-reader.js,/books/book-data.json,/books/glossary-data.json', 'E82: the course is stored again after a release', at.asked.slice(from)); await p.context().close();

  // Not finished yet: its files are there, and nothing shows.
  const draft = await bookSite({ all: true, on: ['cpp', 'sql'] }); draft.files.set('/books/book-data.json', JSON.stringify(data));
  draft.files.set('/books/glossary-data.json', at.files.get('/books/glossary-data.json')); draft.files.set('/index.html', withMarks(draft.html, { ASSET_V: { ...JSON.parse(/\/\*@ASSET_V\*\/(.*?)\/\*@END_ASSET_V\*\//.exec(draft.html)[1]), book_data: 'x', gloss_data: 'x' } }));
  p = await visit({ at: draft }); check(!/course/i.test(await p.textContent('#active-question')), 'a draft: no link'); check(!/course/i.test(await screen(p)), 'a draft: the greeting does not name it'); text = await closed('book data'); check(/Type `book`/.test(text), 'a draft: `book data` opens nothing', text);
  check(!/book data/.test(await closed('help')) && !(await palette(p, 'data')).some((x) => /Data book/.test(x)), 'a draft: no row in `help` or in the palette'); await p.keyboard.press('Escape');
  text = await closed('glossary data ticket'); check(text && !/names one thing/.test(text) && !/glossary data/.test(text.replace(/^.*?GHOST> glossary data ticket/, '')), 'a draft: nor its words', text);
  for (const h of ['#book/data', '#book/data/tables.tickets', '#glossary/data', '#glossary/data/ticket']) { await p.goto(draft.url + h); await p.waitForTimeout(150); check(!await isOpen(p), 'a draft: ' + h); }
  await line(p, 'glossary'); await p.waitForSelector('.rd-toc select'); check(!(await p.$$eval('.rd-toc select option', (l) => l.map((o) => o.value))).includes('data'), 'a draft: not in the list of glossaries'); await p.context().close(); await draft.close();
  // In the list of an open course it is the last.
  p = await visit({ at, hash: '#glossary/data' }); await p.waitForSelector('.rd-toc select'); check((await p.$$eval('.rd-toc select option', (l) => l.map((o) => o.textContent))).join() === 'SQL,Python,JavaScript,Rust,C++,CUDA,HIP,Data' && await p.$eval('.rd-toc select', (s) => s.value) === 'data', 'the glossaries of an open course', await p.$$eval('.rd-toc select option', (l) => l.map((o) => o.textContent)));
  await p.click('.rd-head [aria-label="Back to page"]'); check(await title(p, H1), 'and the way from there to the course', await shown(p)); await p.context().close();
  // The home screen with the courses that are there now, with all of them open, and with five: invented ones fill the list up.
  const more = Object.fromEntries(Object.entries({ x1: 'Search in Documents', x2: 'Agents and Their Tools', x3: 'A Course with a Name That Needs Two Lines' }).slice(Math.max(0, Object.keys(COURSES).length - 2))), now = JSON.parse(/\/\*@BOOKS_ON\*\/(.*?)\/\*@END_BOOKS_ON\*\//.exec(fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'))[1]);
  const five = { ...COURSES, ...Object.fromEntries(Object.entries(more).map(([t, title]) => [t, { label: title, title, langs: ['python'], about: 'Say in one short line what a learner can do after it' }])) };
  for (const [ids, all] of [[Object.keys(COURSES).filter((t) => now.includes(t)), COURSES], [Object.keys(COURSES), COURSES], [Object.keys(five), five]]) {
    const home = await bookSite({ shipped: true }), n = ids.length, had = home.files.get('/index.html');
    home.files.set('/index.html', withMarks(had, { BOOKS_ON: [...now.filter((t) => !COURSES[t]), ...ids] }, (x) => x.replace(/const COURSES = \{[^]*?\n(?=  \};)/, (m) => m + Object.entries(all).filter(([t]) => !COURSES[t]).map(([t, c]) => `${t}: ${JSON.stringify(c)},`).join(''))));
    for (const [width, theme] of [[1280, 'ghost'], [1280, 'paper'], [375, 'ghost'], [320, 'paper']]) {
      const at = `${n} course(s) at ${width}, ${theme}`, phone = width < 900; p = await visit({ at: home, store: { 'ghost.theme': theme }, viewport: { width, height: phone ? 720 : 800 }, ...(phone ? { hasTouch: true, isMobile: true } : {}) });
      const said = `${n > 1 ? 'Courses' : 'A course'}, always open: ${ids.map((t) => `${all[t].title} (\`book ${t}\`)`).join(', ')}.`;
      check(flat(await screen(p)).replace(/ /g, '').includes(said.replace(/ /g, '')), `the greeting names ${at}`, await screen(p));
      if (phone) { await p.click('[data-sheet-open="question"]'); await p.waitForTimeout(300); }
      const card = p.locator('#active-question .q-card'), list = card.getByRole('list', { name: `Or take a course. ${n > 1 ? 'They are always open, in any order.' : 'It is always open.'}`, exact: true });
      check(await list.count() === 1 && await list.getByRole('listitem').count() === n && (await list.getByRole('link').allTextContents()).join('|') === ids.map((t) => all[t].title).join('|') && flat(await list.innerText()) === ids.map((t) => `${all[t].title} ${all[t].about}`).join(' '), `the card has a list with a name, a link and a line for each: ${at}`, await card.innerText());
      const size = await card.evaluate((c) => { const box = c.getBoundingClientRect(), inside = [...c.querySelectorAll('.q-courses a, .q-courses div')].map((e) => { const r = e.getBoundingClientRect(); return [r.top, r.bottom, box.right - r.right, r.height]; }); return { high: Math.round(box.height), room: Math.round(document.querySelector('.action-bar').getBoundingClientRect().top - box.bottom), flow: inside.every((r, i) => r[2] >= 0 && (!i || r[0] >= inside[i - 1][1] - 1)), links: [...c.querySelectorAll('.q-courses a')].map((e) => e.getBoundingClientRect().height), wide: [document.documentElement.scrollWidth - innerWidth, c.scrollWidth - c.clientWidth] }; });
      check(size.flow && size.wide.every((x) => x <= 1) && (!phone || kind === 'firefox' || size.links.every((x) => x >= 40)) && (phone || size.room >= 0), `nothing overlaps, sticks out or is too small to touch: ${at}`, size);
      const rows = card.locator('.q-courses a, .q-courses div, #q-courses'); check((await rows.evaluateAll((l) => l.map((e) => { const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }; let b = e; while (b && !/rgb\(/.test(getComputedStyle(b).backgroundColor)) b = b.parentElement; const [x, y] = [lum(getComputedStyle(e).color), lum(b ? getComputedStyle(b).backgroundColor : 'rgb(0,0,0)')].sort((s, t) => t - s); return (x + 0.05) / (y + 0.05); }))).every((x) => x >= 4.5), `and all of it can be read: ${at}`);
      if (!phone && theme === 'ghost') {   // by keyboard: behind the last start button, one stop for each, in order, with a ring that shows
        await card.locator('.start-btn').last().focus(); const way = [];
        for (let i = 0; i < n; i++) { await p.keyboard.press('Tab'); way.push(await p.evaluate(() => { const a = document.activeElement, s = getComputedStyle(a); return [a.getAttribute('href'), parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== 'none']; })); }
        check(way.map((x) => x[0]).join() === ids.map((t) => '#book/' + t).join() && way.every((x) => x[1]), `Tab stops at each link: ${at}`, way);
        const told = await closed('help'); check(ids.every((t) => new RegExp(`book ${t} +${all[t].title}: a course in ${all[t].langs.map((x) => ({ sql: 'SQL', python: 'Python' })[x]).join(' and ')}, always open`).test(told)), `help has a row with its languages for each: ${at}`, told.slice(-900));
        const found = await palette(p, 'open the'); check(ids.every((t) => found.some((x) => x.startsWith(`Open the ${all[t].label} book`))), `the palette opens each: ${at}`, found); await p.keyboard.press('Escape');
      }
      await p.context().close();
    }
    await home.close();
  }
  // Saved answers are text that wraps, with the name of the field in front.
  for (const [width, theme] of [[375, 'paper'], [375, 'ghost'], [1280, 'ghost']]) {
    p = await visit({ at, hash: '#book/data/load.blanks', store: { 'ghost.theme': theme }, viewport: { width, height: 800 } }); await title(p, 'Blanks at both ends');
    const said = await p.$$eval('.rd-page p:has(> small)', (l) => l.map((e) => { const r = document.createRange(); r.selectNodeContents(e.firstChild); return [e.innerText, r.getBoundingClientRect().height, parseFloat(getComputedStyle(e.firstChild).fontSize), parseFloat(getComputedStyle(e).fontSize)]; }));
    check(said.length === 6 && said[0][0] === 'Q2, question: How long do you keep a coat?' && /^Q1, version 2, answer: Your ticket .* <b>in words<\/b> & wait/.test(said[4][0]) && said.every((x) => x[2] >= 13 && x[2] < x[3] && x[1] < 30), `R176: saved answers at ${width}, ${theme}`, said);
    const wide = await p.evaluate(() => { const v = document.querySelector('.rd-page'); return [document.documentElement.scrollWidth - innerWidth, v.scrollWidth - v.clientWidth, ...[...v.querySelectorAll('p')].map((e) => e.scrollWidth - e.clientWidth)]; });
    check(wide.every((x) => x <= 1), `R176: and nothing scrolls sideways at ${width}, ${theme}`, wide);
    if (kind === 'chromium') { const see = await p.evaluate(contrast); check(!see.bad.length && !see.small.length, `R176: and all of it can be read at ${width}, ${theme}`, see); }
    await p.context().close();
  }
  // On a phone the link is there, tall enough and inside the window.
  p = await visit({ at, viewport: { width: 375, height: 720 }, hasTouch: true, isMobile: true }); check(/A course, always open: Databases and Data Cleaning \(`book data`\)\./.test(flat(await screen(p))), 'a phone shows no card at first: the greeting names the course', await screen(p));
  await p.click('[data-sheet-open="question"]'); const there = p.locator('a[href="#book/data"]:visible'); await there.waitFor(); await p.waitForTimeout(300); const o = await there.evaluate((a) => { const r = a.getBoundingClientRect(); return [r.left, innerWidth - r.right, innerHeight - r.bottom, document.documentElement.scrollWidth - innerWidth]; });
  check(o[0] > 0 && o[1] > 0 && o[2] > 0 && o[3] <= 0, 'and QUESTION has the link, inside the window', o); await there.click(); check(await shown(p) === H1, 'which opens it there, too'); await p.context().close(); await at.close();
});

/* ---------- T21 ---------- */
/* ---------- PROJECT ---------- */
await part('PROJECT', 'a guided project: its checks, known and unknown mistakes, the hints, by keyboard, by ear and on a phone (docs/data/ENGINEERING.md 11)', async () => {
  const PASS = /^Step (\d+) of (\d+): (\d+) of \3 checks passed/, COUNT = 'Count the coats', PEGS = 'Build the table pegs', UNKNOWN = 'This page does not know this mistake, so it names no cause.';
  const dumpOf = (dir, book = 'data') => {
    const r = ['python', 'python3'].map((py) => spawnSync(py, ['build.py', '--dump-book', book, '--content', dir], { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8', maxBuffer: 1 << 26, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } })).find((x) => x.status === 0);
    return JSON.parse(r.stdout).widgets.filter((w) => w.d.checks);
  };
  const res = (w) => words(w.locator('.rd-res')), hints = (w) => w.locator('.rd-help button'), area = (w) => w.locator('textarea');
  const over = async (w) => { await w.locator('.rd-w-body[aria-busy], [aria-busy=true]').first().waitFor({ state: 'detached', timeout: 90000 }).catch(() => {}); await w.page().waitForFunction((e) => !e.querySelector('[aria-busy=true]') && !/^Stop$/.test(e.querySelector('.rd-main-btn').textContent), await w.elementHandle(), { timeout: 90000 }); };
  const go = async (w, code) => { if (code !== undefined) await area(w).fill(code); await w.locator('.rd-main-btn').click(); await over(w); return res(w); };
  const failedLines = (w) => w.locator('.rd-checks li').evaluateAll((l) => l.map((x) => { const [state, name] = [x.querySelector('b').textContent.trim(), x.childNodes[1].textContent], [want, got] = [...x.querySelectorAll('pre')].map((e) => e.textContent), last = x.querySelector('pre ~ p:last-child'); return { state, name, want, got, cause: last && /^Likely cause/.test(last.textContent) ? last.textContent : '' }; }));
  const open = async (at, id, name, more = {}, book = 'data') => { const p = await visit({ at, hash: `#book/${book}/${id}`, ...more }); await shown(p); await p.waitForTimeout(80); await listen(p); return [p, box(p, name)]; };

  // Every step of every project: the answer passes, each mistake that the author describes is recognised, and the others are not.
  // A course whose last chapter is not written yet has no project to look at.
  const ended = (c) => { const plan = JSON.parse(fs.readFileSync(new URL(`../src/content/books/${c}/book.json`, import.meta.url), 'utf8')).chapters, n = plan.length; return fs.existsSync(new URL(`../src/content/books/${c}/${String(n).padStart(2, '0')}-${plan[n - 1].id}.md`, import.meta.url)); };
  const at = await bookSite({ all: true }), real = fs.existsSync(new URL('../src/content/books/data/07-may.md', import.meta.url)) ? await bookSite({ content: 'src/content' }) : null;
  for (const [home, dir, book] of [[at, 'tests/fixtures/book', 'data'], ...(real ? Object.keys(COURSES).filter(ended).map((c) => [real, 'src/content', c]) : [])]) {
    const steps = dumpOf(dir, book);
    check(steps.length > 1 && steps.flatMap((s) => s.known).length > 2, `${dir}, ${book}: at least two steps and three planted mistakes`, steps.length);
    for (const s of steps) {
      const shows = (t) => flat(t.replace(/`([^`]*)`/g, '$1'));      // code in a cause stands there without its marks
      const [p, w] = await open(home, s.section, s.title, {}, book), name = s.section + '/' + s.id;
      for (const code of [s.key, ...(s.accept || [])]) { const said = await go(w, code); check(PASS.test(said) && !/Failed|Not checked|cause/.test(said) && !await hints(w).count(), `${name}: a right answer passes every check, and there is no hint`, said); }
      for (const m of s.known) {
        const text = shows(m.text), said = await go(w, m.code), hit = m.check ? (await failedLines(w)).find((x) => x.name === m.check) : { state: 'Failed.', cause: said };
        check(!PASS.test(said) && hit.state === 'Failed.' && flat(hit.cause).includes('Likely cause: ' + text) && said.split('Likely cause: ').every((x, k) => !k || x.startsWith(text)) && !said.includes(UNKNOWN) && await hints(w).count() === 1, `${name}: the mistake "${m.text.slice(0, 40)}" is recognised at its check, and no other`, said);
      }
      const forbids = ((s.d.needs || [])[1] || []).map(([, say]) => shows(say)), refused = [];
      for (const code of s.reject || []) {
        const said = await go(w, code), lack = forbids.find((x) => said.includes(x));
        if (lack) { refused.push(lack); check(!PASS.test(said) && !/Likely cause|Expected|does not know/.test(said) && (said.match(/Failed\./g) || []).length === 1 && await hints(w).count() === 1, `${name}: the right output without the work is refused, with the reply of the author`, said); continue; }
        check(!PASS.test(said) && said.includes(UNKNOWN) === !/ too many: /.test(said) && !/Likely cause/.test(said) && await hints(w).count() === 1, `${name}: a mistake that nobody described gets no cause`, said);
      }
      check(forbids.every((x) => refused.includes(x)), `${name}: each \`needs\` refuses something`, forbids);
      await p.context().close();
    }
  }
  if (real) await real.close();

  // What a failed run says: which step, which checks, what stands against what.
  let [p, w] = await open(at, 'may.count', COUNT);
  check(/Step 1 of 2, Python/.test(await words(w)) && !/checks passed|Hint/.test(await words(w)), 'before the first run a step says only which one it is', await words(w));
  await go(w, 'print("007 3")\nprint("012 9")\nprint("031 3")\nprint("3 coats")');
  let list = await failedLines(w);
  check(list.map((x) => x.state).join() === 'Passed.,Passed.,Passed.,Failed.' && list[3].want === '007 3\n012 8\n031 3\n3 coats' && list[3].got === '007 3\n012 9\n031 3\n3 coats', 'the last check compares all of it, and shows both', list);
  check((await res(w)).startsWith('Step 1 of 2: 3 of 4 checks passed') && await w.locator('.rd-res .is-no, .rd-res.is-no').count() + /is-no/.test(await w.locator('.rd-res').innerHTML()) > 0, 'the first line counts the checks', await res(w));
  await go(w, 'print("007 4")\nprint("3 coats")'); list = await failedLines(w);
  check(list[0].want === '(4 lines)' && list[0].got === '(2 lines)\n007 4\n3 coats' && list[1].want === '007 3\n031 3' && list[1].got === '007 4' && list[2].state === 'Passed.' && list[3].state === 'Not checked yet.' && list[3].want === undefined, 'a number of lines, and the line of the same ticket', list);
  check(/Mend the mistake with a cause first/.test(await res(w)) && /All that your code gave: Copy the output 007 4 3 coats/.test(await words(w)), 'one known and one unknown mistake: what to mend first, and all that came out', await words(w));
  check(/They are about this check: Blanks are no letters/.test(await words(w.locator('.rd-help'))), 'and the hints are about the check with the cause, not about the first', await words(w.locator('.rd-help')));
  check(await w.locator('.rd-seen').innerText().then((x) => x.trim().endsWith('3 coats')), 'below the output stands nothing else', await w.locator('.rd-seen').innerText());
  await go(w, 'for k in range(9): print(k, "x")'); list = await failedLines(w);
  check(list[0].got === '(9 lines)\n0 x\n1 x\n2 x\n3 x\n4 x\n(and 4 more)', 'a long output is cut in the report and whole below it', list[0]); check(/8 x/.test(await w.locator('.rd-seen').innerText()), 'all of it stands below');
  let said = await go(w, 'print("<img src=x onerror=alert(1)>")'); check(said.includes('<img src=x') && !await w.locator('img').count(), 'an output is text and no HTML', said);
  said = await go(w, 'print("hi")\nprint(nothing)');
  check(/^Step 1 of 2: no check could run\. It stopped with an error/.test(said) && /NameError: name 'nothing' is not defined/.test(said) && said.includes(UNKNOWN) && !await w.locator('.rd-checks').count(), 'a program that stops: no check ran, and no cause is guessed', said);
  said = await go(w, ''); check(/0 of 4 checks passed/.test(said) && said.includes('(nothing)'), 'an empty box gives nothing, and says so', said);
  await go(w, 'print("007 3")'); await button(w, 'Reset').click();
  check(!await res(w) && !await w.locator('.rd-help, .rd-seen').evaluateAll((l) => l.map((x) => x.textContent).join('')) && /csv\.reader/.test(await area(w).inputValue()), 'Reset takes the report, the hints and the output away', await words(w));
  await go(w, 'print(nothing)'); check(/about this check: Each coat has its line/.test(await words(w.locator('.rd-help'))) && await hints(w).count() === 1, 'a program that stops has hints too, those of the first check', await words(w));
  await p.context().close();

  // The tables, not the wording: each check looks at the database that the program made.
  [p, w] = await open(at, 'may.table', PEGS);
  said = await go(w, 'create table pegs(name text, ticket text unique);\ninsert into pegs(ticket, name) select ticket, rtrim(name) from raw_coats order by line desc;');
  check(PASS.test(said), 'another way to the same table passes', said);
  said = await go(w, 'CREATE TABLE coats (ticket TEXT);'); list = await failedLines(w);
  check(list.slice(0, 3).every((x) => x.state === 'Failed.' && x.got === 'no such table: pegs') && list[3].state === 'Not checked yet.' && said.includes(UNKNOWN), 'a check that cannot look shows the message as what the code gave', list);
  said = await go(w, 'CREATE TABLE pegs (ticket TEXT PRIMARY KEY, name TEXT) -- no semicolon'); check(/of 4 checks passed/.test(said) && !/syntax/.test(said), 'a last line without a semicolon, or with a comment, does not break the checks', said);
  said = await go(w, 'WITH RECURSIVE a(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM a) SELECT COUNT(*) FROM a;');
  check(/^Step 2 of 2: no check could run\. It ran for \d+ seconds without finishing/.test(said) && await hints(w).count() === 1, 'a program without an end says so, and has hints', said);

  // What stands behind the program does not depend on how the program ends, nor on what it left behind.
  const keys = Object.fromEntries(dumpOf('tests/fixtures/book').map((s) => [s.id, s.key])), key = keys['build-pegs'];
  for (const end of ['/* pegs is ready', '\n/* pegs is\nready', '-- ready', '/* ready */']) { said = await go(w, key + '\n' + end); check(PASS.test(said), `a right program that ends in ${JSON.stringify(end)} passes`, said); }
  await p.context().close();
  [p, w] = await open(at, 'may.count', COUNT);
  for (const end of ['import sys\nsys.exit(0)', 'import sys\nsys.exit()', 'exit()']) { said = await go(w, keys['count-coats'] + '\n' + end); check(PASS.test(said), `a right program that ends with ${JSON.stringify(end)} passes`, said); }
  said = await go(w, 'import sys\nsys.exit(3)'); check(/no check could run\. It stopped with an error/.test(said) && /SystemExit: 3/.test(said), 'a program that says it failed has failed', said);
  // R85: the files are laid out anew whatever the program before did to the modules and to its folder.
  for (const mess of ['os.path = "coats.csv"', 'os.remove = None', 'os.walk = os.listdir = os.chdir = os.rmdir = os.unlink = None', 'import posix; posix.unlink = posix.remove = posix.listdir = None', 'os = open = None',
    'import importlib; importlib.reload(os); os.mkdir("a"); os.mkdir("a/b"); open("a/b/c", "w").close(); os.symlink("/lib", "a/link"); os.symlink("nowhere", "gone"); os.chmod("a", 0); os.chmod(".", 0)', 'import posix; posix.chdir("/"); posix.rename("/home/pyodide", "/home/other")']) {
    await go(w, 'import os\n' + mess + '\nprint(1)'); said = await go(w, keys['count-coats']); check(PASS.test(said), `after \`${mess.slice(0, 60)}\` the next program starts as if nothing had been`, said);
  }
  await p.context().close();

  // What is no output is never judged as one: the message of a check that stops, and a check whose code had no turn.
  const odd = await bookSite({ all: true }), doc = JSON.parse(odd.files.get('/books/book-data.json')), stepOf = (id) => doc.chapters.flatMap((c) => c.sections).flatMap((s) => s.blocks).find((b) => b.id === id).d;
  const pegs = stepOf('build-pegs'), coats = stepOf('count-coats'), behind = pegs.checks[0].run.split('SELECT ticket')[0], more = { want: [], help: pegs.checks[0].help };
  pegs.checks = [{ ...more, name: 'One coat', rows: 1, run: behind + 'SELECT ticket FROM pegs;', known: [[[[0, '^031$']], 'Ticket 031 is missing.']] }, { ...more, name: 'No name is empty', rows: 0, run: behind + "SELECT ticket FROM pegs WHERE name = '';" }];
  Object.assign(coats, { expect: [], known: [], checks: [{ ...more, name: 'Two letters', want: ['2'], run: "\nprint('\\x1e')\nprint(how_many('ab'))", known: [[[[0, '^2$']], 'Two is missing.']] }, { ...more, name: 'One line', rows: 1, run: "\nprint('\\x1e')\nprint(how_many(''))" }] });
  doc.setup += '\nimport sys\nif hasattr(sys, "worn"):\n    raise OSError("worn out")\ndel sys';
  odd.files.set('/books/book-data.json', JSON.stringify(doc));
  const none = (l, got) => l.length === 2 && l.every((x) => x.state === 'Failed.' && x.got === got && !x.cause);
  [p, w] = await open(odd, 'may.table', PEGS);
  for (const code of ['', 'SELECT 1;', 'CREATE TABLE coats (ticket TEXT);']) { said = await go(w, code); list = await failedLines(w); check(none(list, 'no such table: pegs') && said.includes(UNKNOWN), `a check that stops with an error does not pass, and its message is not counted as a row: ${code || 'nothing typed'}`, list); }
  said = await go(w, "CREATE TABLE pegs (ticket TEXT, name TEXT);\nINSERT INTO pegs VALUES ('031', 'Mia');"); check(PASS.test(said), 'the same checks pass when the table is there', said);
  // The engine is lost, or stopped, between the program and its checks: nothing is judged.
  for (const [lost, says] of [[{ error: 'SQL engine unavailable: gone. Run the query again to retry.' }, /^SQL did not load\./], [{ aborted: true, error: 'Aborted.' }, /^Stopped\.$/]]) {
    await button(w, 'Reset').click(); await area(w).fill('SELECT 2;');
    await p.evaluate((r) => { const e = window.__ghost.app._engineFor('sql'); window.__runs = 0; e.preview = function (...a) { if (++window.__runs < 2) return Object.getPrototypeOf(e).preview.apply(e, a); return Promise.resolve(r); }; }, lost);
    said = await go(w); check(says.test(said) && !await w.locator('.rd-checks').count() && !await words(w.locator('.rd-help')), 'an engine that is gone before the checks: no check is judged, and no hint is offered', [said, await words(w)]);
    const runs = await p.evaluate(() => { delete window.__ghost.app._engineFor('sql').preview; return window.__runs; }); check(runs === 2, 'and the checks after it are not tried, since nothing would be shown of them', runs);
  }
  // An engine that does not load is asked for once in a run, not once more for each check: on a stalled line that is a minute each.
  const loads = () => p.evaluate(() => window.__loads);
  // The server drops the line: in Firefox, Playwright does not stop what a worker asks for.
  ['sql-wasm.js', 'sql-wasm.wasm'].forEach((x) => odd.fail.add('/vendor/sql.js/' + x));
  await p.evaluate(() => { const e = window.__ghost.app._engineFor('sql'), was = e._spawn; window.__loads = 0; e._spawn = function () { if (!this.worker) window.__loads++; return was.call(this); }; e._kill(); });
  said = await go(w, 'SELECT 1;'); check(/^SQL did not load\./.test(said) && await loads() === 1, 'SQL that does not load: one try for the program and all its checks', [said, await loads()]);
  odd.fail.clear(); said = await go(w, "CREATE TABLE pegs (ticket TEXT, name TEXT);\nINSERT INTO pegs VALUES ('031', 'Mia');"); check(PASS.test(said) && await loads() === 2, 'and the next run tries again', [said, await loads()]);
  await p.context().close();
  p = await visit({ at: odd, hash: '#book/data/may.count' }); let asked = 0; await p.context().route(/jsdelivr/, (r) => (asked++ ? r.continue() : r.abort())); await shown(p); w = box(p, COUNT);
  const hasPython = () => p.evaluate(() => window.__ghost.app._engineFor('python').ready);
  said = await go(w, 'def how_many(x): return len(x)'); check(/^Python did not load\./.test(said) && asked === 1 && !await hasPython(), 'Python that does not load: one try, and the page does not say so of a Python that is there', [said, asked, await hasPython()]);
  said = await go(w); check(PASS.test(said), 'and the next run loads it', said);
  await p.context().close();
  [p, w] = await open(odd, 'may.count', COUNT);
  await go(w, 'pass'); list = await failedLines(w); check(none(list, "NameError: name 'how_many' is not defined"), 'the same in Python: a function that is not there', list);
  for (const end of ['', '\nimport sys\nsys.exit(0)', '\nexit()\nprint("late")']) { said = await go(w, 'def how_many(x):\n    return len(x)  # "quoted" \\ \u00eb \u{1F600}' + end); check(PASS.test(said), `a check that calls a function of the program, which ends with ${JSON.stringify(end)}`, said); }
  said = await go(w, 'def how_many(x): return len(x)\nprint = str'); list = await failedLines(w); check(none(list, '(could not run)') && said.includes(UNKNOWN), 'a check without a sign of its output is not an empty output, and no cause is guessed', list);
  await go(w, 'def how_many(x): return 5\nprint("\\x1e2")'); list = await failedLines(w); check(list[0].state === 'Failed.' && list[0].got === '5', 'what the program prints is not taken for what the check gave', list);
  // R85: a folder that cannot be laid out is no mistake of the program. The next run starts Python anew.
  for (const [when, code] of [['before the program', 'def how_many(x): return len(x)'], ['before its first check', 'def how_many(x): return len(x)\nimport sys\nsys.worn = 1']]) {
    await button(w, 'Reset').click(); if (/program/.test(when)) await p.evaluate(() => window.__ghost.app._engineFor('python').preview('import sys\nsys.worn = 1'));
    said = await go(w, code); check(/^Python did not load\./.test(said) && !/setup|OSError|this mistake/.test(said), `a setup that fails ${when} is not shown as an error of the program`, said);
    check(!await p.evaluate(() => { const e = window.__ghost.app._engineFor('python'); return e.ready || e.requested; }), `${when}: no check loads Python again for a report that is thrown away`);
    said = await go(w, 'def how_many(x): return len(x)'); check(PASS.test(said), 'and the next run has a new Python', said);
  }
  await p.context().close(); await odd.close();

  // Python cannot be loaded: nothing ran, so there is nothing to give hints about.
  p = await visit({ at, hash: '#book/data/may.count' }); await p.context().route(/jsdelivr/, (r) => r.abort()); await shown(p); w = box(p, COUNT);
  said = await go(w, 'print(1)'); check(/^Python did not load\. Check the connection/.test(said) && !await words(w.locator('.rd-help')), 'Python that did not load: no hints, since no check failed', await words(w));
  await p.context().close();
  [p, w] = await open(at, 'may.table', PEGS);

  // The hints: one at a time, about the first failed check, the answer last and only on request.
  await go(w, 'CREATE TABLE pegs (ticket TEXT PRIMARY KEY, name TEXT); INSERT INTO pegs SELECT ticket, name FROM raw_coats;');
  const help = () => words(w.locator('.rd-help')), names = ['a question', 'the idea', 'a similar example', 'the answer of this step'];
  check(/They are about this check: No name ends in a blank/.test(await help()) && !await w.locator('.rd-help .rd-hints > *').count(), 'a failed run opens no hint by itself', await help());
  await p.evaluate(() => { window.__said.length = 0; }); await heard(p);
  for (const [k, name] of names.entries()) {
    check(!(await w.innerText()).includes(key.split('\n')[4]), `hint ${k + 1}: the answer is not there yet`);
    check(await words(hints(w)) === `Hint ${k + 1} of 4: ${name}`, 'the button names the next hint', await words(hints(w)));
    await hints(w).click();
    check((await w.locator('.rd-help .rd-hints > .rd-k').allInnerTexts()).join() === names.slice(0, k + 1).map((x, i) => `Hint ${i + 1} of 4: ${x}`).join(), `hint ${k + 1} opens alone`, await help());
  }
  const text = await help();
  check(/What does a text keep at its end/.test(text) && /First make the table with its rule/.test(text) && !/What must be true of a ticket/.test(text), 'a check has its own question in place of that of the step', text);
  check((await w.locator('.rd-help pre').last().innerText()).trim() === key && await off(hints(w)) && await words(hints(w)) === 'All hints are open', 'the last one is the answer of the step', await words(hints(w)));
  await p.waitForTimeout(300); const told = await p.evaluate(() => window.__said.join(' / '));
  check(/Hint 1 of 4: a question\. What does a text keep/.test(told) && /Hint 4 of 4: the answer of this step\. It stands below the button/.test(told) && !told.includes('CREATE TABLE') && !(await heard(p)).length, 'by ear: each hint is said once, and no code is read out', told);
  await go(w); check((await w.locator('.rd-help .rd-hints > .rd-k').count()) === 4, 'the same check fails again: its hints stay open');
  await go(w, 'CREATE TABLE pegs (ticket TEXT PRIMARY KEY, name TEXT);'); check(!await w.locator('.rd-help .rd-hints > *').count() && /about this check: Every coat is there/.test(await help()), 'another check is the first that fails: its own hints, all closed', await help());
  await hints(w).click(); await hints(w).click(); await w.locator('.rd-help a').first().click();
  check(await title(p, 'One ticket, one coat'), 'the idea leads to its section'); await p.goBack(); check(await title(p, 'A table that guards itself'), 'and Back to the step');
  await p.context().close();

  // By keyboard alone, and what is said meanwhile.
  [p, w] = await open(at, 'may.table', PEGS); await area(w).focus(); await p.keyboard.press('Control+a'); await p.keyboard.insertText('CREATE TABLE pegs (ticket TEXT, name TEXT);\nINSERT INTO pegs SELECT ticket, trim(name) FROM raw_coats;');
  await p.keyboard.press('Control+Enter'); await w.locator('.rd-checks').waitFor(); await over(w); await p.waitForTimeout(200);
  const log = await heard(p), reports = log.filter((x) => /checks passed/.test(x));
  check(reports.length === 1 && /^Step 2 of 2: 2 of 4 checks passed\s*Passed\. Every coat is there\s*Passed\. No name ends in a blank\s*Failed\. A second coat/.test(reports[0]) && !log.some((x) => /All that your code gave/.test(x)), 'by ear: the report is said once, in words, without the whole output', log);
  check(await area(w).evaluate((e) => e === document.activeElement), 'the focus stays in the box');
  const tabTo = async (l) => { for (let k = 0; k < 8; k++) { if (await l.evaluate((e) => e === document.activeElement)) return true; await p.keyboard.press('Tab'); } return false; };
  check(await tabTo(hints(w)), 'Tab leads to the hints'); for (let k = 0; k < 4; k++) await p.keyboard.press('Enter');
  check(await off(hints(w)) && await hints(w).evaluate((e) => e === document.activeElement) && await w.locator('.rd-help .rd-hints > .rd-k').count() === 4, 'Enter opens them one by one, and the focus stays on the button');
  await p.keyboard.press('Enter'); check(await w.locator('.rd-help .rd-hints > .rd-k').count() === 4, 'a fifth Enter does nothing'); check(await tabTo(w.locator('.rd-help a').first()), 'Tab goes on to the link in the hint');
  await p.context().close();

  // On a phone of 360 px, dark on light sizes and all: nothing moves sideways, everything is tall enough, and colour is not alone.
  for (const [id, name, code] of [['may.count', COUNT, 'print("007 " + "x" * 80)'], ['may.table', PEGS, 'CREATE TABLE pegs (ticket TEXT, name TEXT);']]) {
    [p, w] = await open(at, id, name, { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }); await go(w, code);
    for (let k = 0; k < 4; k++) await hints(w).click(); await p.waitForTimeout(300);
    const wide = await p.evaluate(() => { const g = document.querySelector('#reader .rd-page'); return [document.documentElement.scrollWidth - innerWidth, g.scrollWidth - g.clientWidth, ...[...document.querySelectorAll('.rd-w[data-r-kind=cell] .rd-checks, .rd-w[data-r-kind=cell] .rd-help')].map((e) => e.scrollWidth - e.clientWidth)]; });
    check(wide.every((x) => x <= 0), `360 px: ${id} does not move sideways`, wide);
    const cut = await w.locator('.rd-help pre').evaluateAll((l) => l.filter((x) => x.scrollWidth > x.clientWidth).map((x) => x.tabIndex));
    check(cut.length && cut.every((x) => x === 0), `360 px: ${id}: code in a hint that is wider than the page moves by keyboard`, cut);
    const seen = await p.evaluate(contrast), low = await p.evaluate(targets, 44);
    check(seen.texts > 20 && !seen.bad.length && !seen.small.length, `360 px: ${id}: contrast and sizes`, { bad: seen.bad, small: seen.small }); check(!low.length, `360 px: ${id}: every control is 44 px`, low);
    await p.context().close();
  }
  await at.close();
});

/* ---------- T23 ---------- */
await part('T23', 'what the writers of a course asked for: 34 signs on a phone, a line too many, a text to copy, a program without an end', async () => {
  const at = await bookSite({ all: true }), doc = JSON.parse(at.files.get('/books/book-data.json')), sections = doc.chapters.flatMap((c) => c.sections), LINE = 'x'.repeat(33) + 'y';
  const res = (w) => words(w.locator('.rd-res')), go = async (w, code) => { await w.locator('textarea').fill(code); await w.locator('.rd-main-btn').click(); await w.page().waitForFunction((e) => !e.querySelector('[aria-busy=true]') && !/^Stop$/.test(e.querySelector('.rd-main-btn').textContent), await w.elementHandle(), { timeout: 90000 }); return res(w); };
  const block = (id) => sections.flatMap((s) => s.blocks).find((b) => b.id === id), COUNT = 'Count the coats', RIGHT = ['007 3', '012 8', '031 3', '3 coats'], print = (lines) => lines.map((x) => `print(${JSON.stringify(x)})`).join('\n');
  // A cell that is no step, with a reply of its author and a hint, and lines of 34 signs in every box of code.
  Object.assign(block('three-signs').d, { coach: [['while\\s+True', 'Nothing in this loop ever says stop.']], hints: ['Look at the loop.'] });
  block('count-coats').d.checks[0].known = [[[[1, '^total$']], 'The author knows this one.']];
  Object.assign(block('one-line'), { h: LINE, out: LINE }); Object.assign(block('lost-zeros'), { h: LINE + '\n' + LINE });
  block('count-coats').d.rungs.find((r) => r[0] === 'the answer of this step')[1][0].h = LINE;
  at.files.set('/books/book-data.json', JSON.stringify(doc));

  // 34 signs, the limit of a line of code (R73), at 360 px: in code, in an output, in a report, in a hint, in a scene and in the editor.
  const phone = { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 };   // as on a phone, part of a pixel counts
  let p = await visit({ at, hash: '#book/data/may.count', ...phone }); await shown(p); let w = box(p, COUNT), said;
  await go(w, `print("${LINE}")`); for (let k = 0; k < 4; k++) await w.locator('.rd-help button').click();
  await w.locator('textarea').fill(LINE); await p.evaluate(() => document.fonts.ready);
  const boxes = () => p.evaluate((line) => [...document.querySelectorAll('.rd-page pre, .rd-page .rd-walk, .rd-page textarea')].filter((e) => (e.value || e.textContent).includes(line)).map((e) => { const s = getComputedStyle(e), r = document.createRange(), t = [...e.querySelectorAll('code, samp')].pop(); if (t) r.selectNodeContents(t); return { cls: e.className, over: e.scrollWidth - e.clientWidth, size: parseFloat(s.fontSize), more: t ? new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size - t.textContent.split('\n').length : 0 }; }), LINE);
  let seen = await boxes();
  check(seen.length >= 6 && ['rd-code', 'rd-out', 'rd-area', 'is-said'].every((c) => seen.some((x) => x.cls.includes(c))) && seen.every((x) => x.over <= 0 && x.more === 0 && x.size >= (/rd-area/.test(x.cls) ? 16 : 15)), 'R73: 34 signs fit at 360 px in every box', seen);
  // Linux may round a letter up to whole pixels (9.6 to 10 at 16 px): the editor has room for that too.
  seen = await p.evaluate(() => [...document.querySelectorAll('.rd-page textarea')].map((e) => { const s = getComputedStyle(e), c = document.createElement('canvas').getContext('2d'); c.font = s.font; const one = c.measureText('x'.repeat(100)).width / 100; e.style.letterSpacing = (parseFloat(s.letterSpacing) || 0) + Math.ceil(one - .01) - one + 'px'; const over = e.scrollWidth - e.clientWidth; e.style.letterSpacing = ''; return [one, over]; }));
  check(seen.length && seen.every((x) => x[1] <= 0), 'R73: also with letters of whole pixels, as on Linux', seen);
  const page = () => p.evaluate(() => { const g = document.querySelector('.rd-page'); return [document.documentElement.scrollWidth - innerWidth, g.scrollWidth - g.clientWidth]; });
  check((await page()).every((x) => x <= 0), 'and the page does not move sideways', await page());
  await p.evaluate(() => { location.hash = '#book/data/tables.tickets'; }); await title(p, 'One ticket, one coat'); seen = await boxes();
  check(seen.some((x) => /rd-walk/.test(x.cls)) && seen.every((x) => x.over <= 0), 'R73: also beside a scene, where each line has its mark', seen); await p.context().close();

  // A line too many: the learner's own print is named, shown, and asked to go (R171).
  p = await visit({ at, hash: '#book/data/may.count' }); await shown(p); await listen(p); w = box(p, COUNT);
  const NONE = 'This page does not know this mistake';
  for (const [what, lines, says] of [
    ['one print to look at something', ['look: 3', ...RIGHT], 'There is a line too many: look: 3 All the others are right. Did you print it to look at something? Then take that print out.'],
    ['two of them, between the lines', [RIGHT[0], 'here', RIGHT[1], '', RIGHT[2], RIGHT[3]], 'There are 2 lines too many: here (an empty line) All the others are right. Did you print them to look at something? Then take that print out.'],
    ['a line that is there twice', [...RIGHT, '3 coats'], 'There is a line too many: 3 coats All the others are right.'],
    ['as many as the task asks for', [...RIGHT, ...RIGHT], 'There are 4 lines too many: 007 3 012 8 031 3 3 coats All the others are right.'],
    ['more than the task asks for: what fits may be an accident', [...RIGHT, 'a', 'b', 'c', 'd', 'e'], ''],
    ['one line too many, and one wrong', ['look', RIGHT[0], '012 9', RIGHT[2], RIGHT[3]], ''],
    ['another order', [RIGHT[1], RIGHT[0], RIGHT[2], RIGHT[3]], ''],
    ['a line too few', RIGHT.slice(0, 3), ''],
    ['a mistake that the author knows', ['total', ...RIGHT], '']]) {
    said = await go(w, print(lines)); check(!/^Step 1 of 2: 4 of 4/.test(said) && (says ? said.includes(says) && !said.includes(NONE) && !/Likely cause/.test(said) : !/too many:/.test(said)), 'R171: ' + what, said);
  }
  check((await go(w, print(['<b>007</b>', ...RIGHT]))).includes('<b>007</b> All the others') && !await w.locator('.rd-res b:text-is("007")').count(), 'R171: a line too many is text and no HTML');

  // In a step whose other checks do not count the lines, the last check says it.
  const [counts] = block('count-coats').d.checks.splice(0, 1); at.files.set('/books/book-data.json', JSON.stringify(doc)); await p.context().close(); p = await visit({ at, hash: '#book/data/may.count' }); await shown(p); await listen(p); w = box(p, COUNT);
  said = await go(w, print(['look', ...RIGHT])); check(/2 of 3 checks passed .*Failed\. Nothing is missing, and nothing is left over Expected: .* There is a line too many: look All the others are right\./.test(said) && /about this check: Nothing is missing/.test(await words(w.locator('.rd-help'))), 'R171: the last check names it, too', said);
  block('count-coats').d.checks.unshift(counts); at.files.set('/books/book-data.json', JSON.stringify(doc));

  // A text to take along, and the output of a cell (R178). The clipboard is read as a person does, by pasting it.
  if (kind === 'chromium') await p.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  const COACH = 'You are a coach. Ask first:\n  which check failed, and why?\n\nNever write the answer & "no" code.', pasted = async () => { await w.locator('textarea').focus(); await p.keyboard.press('Control+a'); await p.keyboard.press('Delete'); await p.keyboard.press('Control+v'); await p.waitForTimeout(80); return (await w.locator('textarea').inputValue()).replace(/\r/g, ''); };
  const take = p.locator('.rd-codebox > button:text-is("Copy this text")'), done = (l) => l.waitFor({ timeout: 3000 }).then(() => true, () => false);
  for (const way of ['the clipboard of the page', 'an older browser']) {
    if (way !== 'the clipboard of the page') await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }));
    check(await take.count() === 1, 'R178: only the text that is there to be copied has the button'); await take.focus(); await heard(p); await p.evaluate(() => { window.__said.length = 0; }); await p.keyboard.press('Enter');
    check(await done(p.locator('.rd-codebox > button:text-is("Copied")')) && await p.evaluate(() => document.activeElement.textContent === 'Copied' && window.__said.includes('Copied')), `R178, ${way}: by keyboard; it says so, and the focus stays`, [await focus(p), await p.evaluate(() => window.__said)]);
    said = await pasted(); check(said === COACH, `R178, ${way}: the text as it stands, and nothing else`, said); check(await done(take), 'R178: the button is itself again');
    await go(w, print(RIGHT.concat('<look> & see'))); const out = w.locator('.rd-seen button:text-is("Copy the output")'); await out.click(); await done(w.locator('.rd-seen button:text-is("Copied")'));
    said = await pasted(); check(said === [...RIGHT, '<look> & see'].join('\n'), `R178, ${way}: the output of a step`, said);
  }
  await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('no')) } })); await p.evaluate(() => { document.execCommand = () => false; });
  await take.click(); check(await done(p.locator('.rd-codebox > button:text-is("This browser did not copy it. Mark the text and copy it yourself")')), 'R178: a browser that refuses: it says so, and what to do');
  await go(w, 'x = 1'); check(!await w.locator('.rd-seen button').count(), 'R178: nothing came out, so there is nothing to copy'); await p.context().close();
  p = await visit({ at, hash: '#book/data/load.blanks' }); await shown(p); w = box(p, block('trim-names').title); await p.evaluate(() => { window.__took = []; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (x) => { window.__took.push(x); return Promise.resolve(); } } }); });
  await go(w, "SELECT 'a' AS one, NULL AS two; SELECT 3 AS n;"); await w.locator('.rd-seen button').click(); said = await p.evaluate(() => window.__took); check(said.length === 1 && said[0] === 'one | two\na | NULL\n\nn\n3', 'R178: rows, with their names', said); await p.context().close();
  // It needs nothing of the file that keeps code.
  at.fail.add('/book-work.js'); p = await visit({ at }); await line(p, 'book data may.count'); await shown(p); w = box(p, COUNT);
  said = await go(w, print(RIGHT)); check(/4 of 4 checks passed/.test(said) && await w.locator('.rd-seen button:text-is("Copy the output")').count() === 1, 'R178: also when `book-work.js` did not load', said); at.fail.clear(); await p.context().close();

  // A program without an end: the reply of the author, or the hint.
  p = await visit({ at, hash: '#book/data/tables.tickets' }); await shown(p); w = box(p, block('three-signs').title);
  said = await go(w, 'while True:\n    pass'); check(/^It ran for 5 seconds without finishing\. Is there a loop that never ends\? Nothing in this loop ever says stop\. The hint below your code may help\.$/.test(said), 'R85: a `coach` that fits the code answers a program without an end, and the hint is offered', said);
  said = await go(w, 'while 1:\n    pass'); check(/^It ran for 5 seconds without finishing\. Is there a loop that never ends\? The hint below your code may help\.$/.test(said), 'R85: no `coach` fits: the general words, and the hint', said); await p.context().close();
  // Behind a `run` of a check, too: the program has an end, and what the check does with it has none.
  block('count-coats').d.checks.unshift({ name: 'It stops by itself', run: "\nprint('\\x1e')\nwhile True:\n    pass", want: ['done'], known: [[[[1, '^no end.*$']], 'Nothing ever says stop.']], help: counts.help });
  at.files.set('/books/book-data.json', JSON.stringify(doc)); p = await visit({ at, hash: '#book/data/may.count' }); await shown(p); w = box(p, COUNT); said = await go(w, print(RIGHT));
  check(/Failed\. It stops by itself Expected: done Your code gave: no end after 5 s Likely cause: Nothing ever says stop\./.test(said) && !said.includes(NONE), 'R173: `shows: no end*` answers a check whose `run` has no end', said); await p.context().close();
  await at.close();
});

/* ---------- WORK ---------- */
/** What both parts about the learner's own code need. `kept` gives of the earlier code the first as `u`, and all as `all`. */
const workRoom = async () => {
  const KEY = 'ghost.work.v1', ASIDE = 'ghost.work.aside.v1', PEGS = 'Build the table pegs', STEP = '#book/data/may.table', CELL = 'may.table/' , BACK = 'Bring back my earlier code';
  const at = await bookSite({ all: true }), data = at.books.data, sections = data.chapters.flatMap((c) => c.sections), sec = sections.find((s) => s.id === 'may.table'), step = sec.blocks.find((b) => b.kind === 'cell'), id = CELL + step.id, start = step.d.code.join('\n');
  const other = sections.find((s) => s.id === 'tables.tickets') || sections[0], plainCell = other.blocks.find((b) => b.kind === 'cell'), otherId = other.id + '/' + plainCell.id;
  const right = 'create table pegs(name text, ticket text unique);\ninsert into pegs(ticket, name) select ticket, rtrim(name) from raw_coats order by line desc;';
  const area = (p, n = 0) => p.locator('.rd-area').nth(n), own = (p) => p.locator('.rd-area + p').first(), said = async (p) => (await own(p).isVisible().catch(() => false) ? flat(await own(p).innerText()) : ''), raw = (p, k = KEY) => p.evaluate((x) => localStorage.getItem(x), k);
  const kept = async (p, k = id) => { const o = JSON.parse(await raw(p) || '{"b":{}}'); const e = (o.b.data || {})[k]; return e && e.u ? { ...e, u: e.u[0].c, all: e.u.map((v) => v.c) } : e; }, open = async (hash = STEP, more = {}) => { const p = await visit({ at, hash, ...more }); await shown(p); await p.waitForTimeout(60); return p; };
  const again = async (p) => { await p.reload(); await ready(p); await shown(p); await p.waitForTimeout(60); }, settled = (p) => p.waitForTimeout(650), panel = (p) => p.locator('.rd-keep'), state = (p) => panel(p).locator('[role=status]').innerText().then(flat);
  const store = (c, { t = 1000, ...more } = {}) => ({ [KEY]: { v: 1, b: { data: { [id]: { c, ...more, t } } } } }), press = (p, name) => p.locator(`#reader button:text-is("${name}"):visible`).first().click();
  const take = async (p, name = 'Download my work') => { const [d] = await Promise.all([p.waitForEvent('download'), press(p, name)]), text = fs.readFileSync(await d.path(), 'utf8'); return { name: d.suggestedFilename(), text, json: /\.json$/.test(d.suggestedFilename()) ? JSON.parse(text) : null }; };
  const give = async (p, body) => { const was = await state(p); await panel(p).locator('input[type=file]').setInputFiles({ name: 'work.json', mimeType: 'application/json', buffer: Buffer.from(typeof body === 'string' ? body : JSON.stringify(body)) }); await p.waitForFunction((x) => { const s = document.querySelector('.rd-keep [role=status]').textContent.replace(/\s+/g, ' ').trim(); return s && s !== x; }, was, { timeout: 20000 }).catch(() => {}); return state(p); };
  const file = (code, more = {}) => ({ 'ghost-work': 1, book: 'data', code: [{ cell: id, changed: '2026-01-02T12:00:00.000Z', code: code.split('\n') }], ...more });

  const set = (p, n) => area(p).evaluate((a, k) => { a.value = '\n'.repeat(k); a.dispatchEvent(new Event('input', { bubbles: true })); }, n);   // `fill` takes half a minute for so many lines
  return { KEY, ASIDE, PEGS, STEP, CELL, BACK, at, data, sections, sec, step, id, start, other, plainCell, otherId, right, area, own, said, raw, kept, open, again, settled, panel, state, store, press, take, give, file, set };
};
await part('WORK', 'the learner\'s own code: kept, brought back, taken along in a file, and never lost without a word (READER.md 8.4)', async () => {
  const { KEY, ASIDE, PEGS, STEP, CELL, BACK, at, data, sections, sec, step, id, start, other, plainCell, otherId, right, area, own, said, raw, kept, open, again, settled, panel, state, store, press, take, give, file, set } = await workRoom();

  // Typed, kept, there again. An untouched cell stores nothing.
  let p = await open(); check(await raw(p) === null && !await said(p) && await area(p).inputValue() === start, 'an untouched cell stores nothing and says nothing', [await raw(p), await said(p)]);
  await area(p).fill('SELECT 1;\n-- mine'); check(/This is your code\. It is kept in this browser only\./.test(await said(p)), 'the cell says at once whose code it is, and where', await said(p)); await settled(p);
  check((await kept(p)).c === 'SELECT 1;\n-- mine' && Object.keys(JSON.parse(await raw(p)).b.data).join() === id && await p.evaluate(() => !/mine/.test(JSON.stringify([localStorage['ghost.course.v1'], localStorage['ghostTerminal.state']]))), 'typed code goes into its own key, for this cell only', await raw(p));
  await again(p); check(await area(p).inputValue() === 'SELECT 1;\n-- mine' && /This is your code/.test(await said(p)) && !await off(button(p.locator('.rd-w').first(), 'Reset')), 'after a reload it is there, and the cell says that it is theirs', [await area(p).inputValue(), await said(p)]);
  const heardName = await area(p).evaluate((a) => document.getElementById(a.getAttribute('aria-describedby')).textContent); check(/This is your code/.test(heardName), 'a screen reader hears it with the box', heardName);
  await area(p).fill('SELECT 2;'); await again(p); check(await area(p).inputValue() === 'SELECT 2;', 'a reload right after the last key loses nothing', await area(p).inputValue());
  await area(p).fill('SELECT 3;'); await p.keyboard.press('Escape'); await gone(p); check((await kept(p)).c === 'SELECT 3;', 'nor does leaving the book', await kept(p));
  await line(p, 'book data 1.1'); await shown(p); await line(p, 'x').catch(() => {}); await p.goto(at.url + STEP); await title(p, sec.title); check(await area(p).inputValue() === 'SELECT 3;', 'nor going to another page and back');
  await area(p).fill('SELECT 4;'); await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); check((await kept(p)).c === 'SELECT 4;', 'a page that is hidden saves at once'); await p.evaluate(() => { delete document.visibilityState; });
  await area(p).fill(start); await settled(p); check(!await kept(p) && !/SELECT|b":\{"/.test(await raw(p)) && !await said(p), 'the start code typed again: no code is stored', await raw(p));

  // Reset, and one way back.
  await area(p).fill('SELECT 5;'); await settled(p); await press(p, 'Reset'); check(await area(p).inputValue() === start && /This is the start code\. Your earlier code is still here/.test(await said(p)) && (await kept(p)).u === 'SELECT 5;' && (await kept(p)).c === undefined, 'Reset gives the start code, and keeps the other', [await said(p), await kept(p)]);
  await again(p); check(await area(p).inputValue() === start && await button(p.locator('.rd-w').first(), BACK).isVisible(), 'the way back lasts over a reload'); await button(p.locator('.rd-w').first(), BACK).focus(); await p.keyboard.press('Enter');
  check(await area(p).inputValue() === 'SELECT 5;' && (await kept(p)).c === 'SELECT 5;' && (await kept(p)).u === undefined && !await button(p.locator('.rd-w').first(), BACK).isVisible() && await p.evaluate(() => document.activeElement.className) === 'rd-area', 'by keyboard: the code is back, once, and the focus is in the box', await kept(p));
  await press(p, 'Reset'); await area(p).fill('SELECT 6;'); await press(p, BACK); check(await area(p).inputValue() === 'SELECT 5;' && (await kept(p)).u === 'SELECT 6;', 'what was typed after a reset is not lost by the way back', await kept(p)); await p.context().close();

  // A later release: another start code, and a cell that is gone.
  const later = await bookSite({ all: true }), change = (fn) => { const b = JSON.parse(JSON.stringify(data)); fn(b.chapters.flatMap((c) => c.sections).find((s) => s.id === 'may.table')); later.files.set('/books/book-data.json', JSON.stringify(b)); };
  change((s) => { s.blocks.find((b) => b.id === step.id).d.code = ['-- a new start']; });
  p = await visit({ at: later, hash: STEP, store: store('SELECT 7;') }); await shown(p); check(await area(p).inputValue() === 'SELECT 7;' && /This is your code/.test(await said(p)), 'another start code in a later release: the code stays theirs', await area(p).inputValue());
  await press(p, 'Reset'); check(await area(p).inputValue() === '-- a new start', 'and Reset gives the new one'); await p.context().close();
  change((s) => { s.blocks = s.blocks.filter((b) => b.id !== step.id); });
  p = await visit({ at: later, hash: '#book/data', store: store('SELECT 7;') }); await shown(p); let got = await take(p); check(got.json.code.length === 1 && got.json.code[0].code.join() === 'SELECT 7;' && got.json.code[0].page === 'no longer in this book', 'the code of a cell that is gone still comes out in the file', got.json); await p.context().close(); await later.close();

  // A passed step: the first date stays; the code and its output are those that passed last.
  p = await open(); const run = async (code) => { await area(p).fill(code); await p.locator('.rd-main-btn').first().click(); await p.waitForFunction(() => /checks passed|no check could run/.test(document.querySelector('.rd-res').textContent), null, { timeout: 60000 }); };
  await run('SELECT 1;'); check(!(await kept(p) || {}).p, 'a try that fails is no passed step'); await run(right); let e = await kept(p); const today = await p.evaluate(() => Date.now());
  check(e.p && e.p.c === right && today - e.p.t < 60000 && e.p.t === e.p.l && typeof e.p.o === 'string' && /You passed this step on \d+ \w+ \d{4}\./.test(await said(p)), 'a passed step: date, code and output', [e, await said(p)]);
  await p.evaluate(([k, i]) => { const o = JSON.parse(localStorage.getItem(k)); o.b.data[i].p.t = o.b.data[i].p.l = Date.UTC(2026, 0, 2, 12); localStorage.setItem(k, JSON.stringify(o)); }, [KEY, id]); await again(p);
  await run(right + ' -- shorter'); e = await kept(p); check(e.p.t === Date.UTC(2026, 0, 2, 12) && e.p.l > e.p.t && e.p.c.endsWith('-- shorter') && /You passed this step on 2 January 2026\./.test(await said(p)), 'passed again: the first date stays, the better code is kept', e);
  await p.locator('.rd-next a[data-r-next], .rd-next button').first().scrollIntoViewIfNeeded();

  // One file with everything, made without a network, and loaded on another computer.
  await p.click('.rd-head [aria-pressed]'); await p.goto(at.url + '#book/data'); await p.waitForSelector('.rd-start'); check(/Kept here now: code in 1 cell, and 1 passed step\./.test(flat(await panel(p).innerText())) && /kept in this browser only\. It is not sent anywhere\. Two people who share this browser share it, too\./.test(flat(await panel(p).innerText())), 'the contents page says what is kept, where, and who shares it', await panel(p).innerText());
  await p.context().setOffline(true); got = await take(p); await p.context().setOffline(false); const j = got.json;
  check(/^my-work-data-\d{4}-\d\d-\d\d\.json$/.test(got.name) && j['ghost-work'] === 1 && j.book === 'data' && Date.parse(j.steps_passed[0].first_passed) === Date.UTC(2026, 0, 2, 12) && j.steps_passed[0].code.join('\n') === e.p.c && j.steps_passed[0].title === PEGS && j.code[0].code.length === 2 && j.bookmarks.join() === 'may.table' && j.place === 'may.table' && Array.isArray(j.checkpoints_done), 'the file has the code line by line, the step with its date, place, pages and bookmarks', got.text);
  await p.context().close(); p = await open('#book/data', { acceptDownloads: true }); let text = await give(p, got.text); check(/^Loaded: code for 1 cell, 1 passed step, .*1 bookmark\./.test(text) && JSON.stringify(await kept(p)) === JSON.stringify(e) && (await record(p, 'ghost.course.v1')).b.data.m.join() === 'may.table', 'another computer has it all after one action', [text, await kept(p)]);
  const once = await raw(p); text = await give(p, got.text); check(/There is nothing in this file that is not here already\./.test(text) && await raw(p) === once, 'the same file again changes nothing', text); await p.goto(at.url + STEP); await title(p, sec.title); check(await area(p).inputValue() === e.c, 'and the cell shows it'); 

  // Other code here than in the file: the page says so, and the learner chooses. Nothing is gone either way.
  await give(p, file('SELECT 8;')); let picks = panel(p).locator('[role=radiogroup]'); check(/1 cell has other code here than in the file\. Nothing is changed yet\./.test(await state(p)) && await picks.count() === 1 && await raw(p) === once && /Take the one in the file, from 2 January 2026/.test(flat(await picks.innerText())), 'two versions: it asks first', [await state(p), await picks.allInnerTexts()]);
  check(await picks.locator('[value=here]').isChecked() && /Keep what is here.*\(the later one\)/.test(flat(await picks.locator('label').first().innerText())), 'the later one is chosen, and called so'); await press(p, 'Cancel'); check(/Nothing was changed/.test(await state(p)) && await raw(p) === once && !await picks.count(), 'Cancel changes nothing');
  await give(p, file('SELECT 8;')); await press(p, 'Load with these choices'); check((await kept(p)).c === e.c && /1 cell kept the code that was here/.test(await state(p)), 'the code here stays', await state(p)); await p.evaluate(() => { document.querySelector('.rd-keep [role=status]').textContent = ''; });
  await give(p, file('SELECT 8;\n<img src=x onerror=window.__x=1>')); await picks.locator('summary').click(); check(/onerror/.test(await picks.innerText()) && !await panel(p).locator('img').count(), 'the text of a file is shown as text'); await picks.locator('[value=file]').check(); await press(p, 'Load with these choices');
  check((await kept(p)).c.startsWith('SELECT 8;') && (await kept(p)).u === e.c && (await area(p).inputValue()).startsWith('SELECT 8;') && (await kept(p)).p.t === e.p.t && await focus(p) === 'button:Load a file', 'the code of the file is in the cell on the page, and the other is behind the button', [await kept(p), await focus(p)]);
  await press(p, BACK); check(await area(p).inputValue() === e.c && !await p.evaluate(() => window.__x), 'which brings it back'); await p.context().close();

  // Files that are not ours, or not whole.
  p = await open(STEP, { store: store('SELECT 9;') }); const before = await raw(p), bad = [['no JSON', '{"ghost-work":1,', /not a file of your work, or it is damaged/], ['an empty file', '', /not a file of your work/], ['a list', '[]', /not a file of your work/], ['another JSON', '{"v":1,"completed":{}}', /not a file of your work/], ['a later release', { 'ghost-work': 2, book: 'data' }, /later release of this page/], ['another book', { ...file('x'), book: 'cpp' }, /another book, "cpp"/], ['markup for a book', { ...file('x'), book: '<b>x</b>' }, /belongs to another book\./], ['13 MB', ' '.repeat(13 << 20), /too big/]];
  for (const [what, body, want] of bad) { await p.evaluate(() => { document.querySelector('.rd-keep [role=status]').textContent = ''; }); text = await give(p, body); check(want.test(text) && /Nothing was changed\./.test(text) && await raw(p) === before, 'refused: ' + what, text); }
  text = await give(p, { 'ghost-work': 1, book: 'data', pages_read: ['<b>', 7, 'tables.tickets'], bookmarks: 'x', place: {}, steps_passed: [{ cell: id, code: ['ok'], output: 5 }, null], code: [{ cell: '__proto__', code: ['x'] }, { cell: otherId, code: 'x' }, { cell: otherId, earlier: 'x' }, { cell: otherId, changed: 'never', code: ['x'.repeat(20001)] }, { cell: 'old.page/gone', changed: '9999-01-01', code: ['a', 'b'] }] });
  const odd = JSON.parse(await raw(p)).b.data; check(/Loaded: code for 1 cell, 1 page read\. 6 entries of the file could not be read and were left out\./.test(text) && Object.keys(odd).sort().join() === [id, 'old.page/gone'].sort().join() && odd['old.page/gone'].c === 'a\nb' && odd['old.page/gone'].t <= Date.now() + 5000 && odd[id].c === 'SELECT 9;', 'what is wrong in a file is left out and counted, the rest is loaded', [text, odd]); await p.context().close();

  // Two tabs with the same cell.
  p = await open(); const q = await p.context().newPage(); await q.goto(at.url + STEP); await ready(q); await shown(q); await area(p).fill('SELECT 10;'); await settled(p); await q.waitForTimeout(200); check(await area(q).inputValue() === 'SELECT 10;' && /This is your code/.test(await said(q)), 'the other tab shows what was typed here', await area(q).inputValue());
  await Promise.all([area(p).fill('SELECT 11;'), area(q).fill('SELECT 12;')]); await p.waitForTimeout(1500); let both = await kept(p); check([both.c, both.u].sort().join() === 'SELECT 11;,SELECT 12;' && await area(p).inputValue() === await area(q).inputValue(), 'typed in both at once: both are kept, and both tabs show the same', [both, await area(p).inputValue(), await area(q).inputValue()]);
  // A tab that saves with the record of a moment ago (Firefox may do so) wipes nothing that was typed here.
  const stale = await raw(p); await area(p).fill('SELECT 23;'); await settled(p); await q.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, stale]); await p.waitForTimeout(300); check((await kept(p)).c === 'SELECT 23;' && await area(p).inputValue() === 'SELECT 23;', 'a record of before, written by another tab: typed code is stored again', [await kept(p), await area(p).inputValue()]);
  // A tab that heard nothing of the other one.
  await p.waitForTimeout(300); await q.evaluate(() => { document.querySelectorAll('.rd-area').forEach((a) => { a.className = 'x'; }); }); await area(p).fill('SELECT 24;'); await settled(p); await q.waitForTimeout(200); await q.evaluate(() => { document.querySelectorAll('textarea.x').forEach((a) => { a.className = 'rd-area'; }); }); await area(q).fill('SELECT 25;'); await settled(q);
  both = await kept(p); check(both.c === 'SELECT 25;' && both.u === 'SELECT 24;', 'typed over code that this tab had not seen: that is kept, too', both); await p.context().close();

  // Storage that is full, or forbidden.
  for (const [what, get] of [['full', false], ['forbidden', true]]) {
    p = await visit({ at }); await p.evaluate((g) => { Storage.prototype.setItem = () => { throw new Error('full'); }; if (g) Storage.prototype.getItem = () => { throw new Error('no'); }; }, get); await line(p, 'book data may.table'); await title(p, sec.title); await p.evaluate(() => { window.__said.length = 0; });
    await area(p).fill('SELECT 13;'); await settled(p); await area(p).fill('SELECT 14;'); await settled(p); const loud = (await p.evaluate(() => window.__said)).filter((x) => /could not keep your code/.test(x));
    check(loud.length === 1 && /This browser could not keep your code\. It is lost when you close the page\. Download a copy now\./.test(await said(p)), `storage ${what}: said once, in plain words`, [loud, await said(p)]); got = await take(p); check(got.json.code[0].code.join() === 'SELECT 14;', `storage ${what}: the file has it all the same`, got.text);
    await line(p, '').catch(() => {}); await p.evaluate(() => window.__ghost.BookHost.open({ k: 'book', t: 'data', id: 'may.count' })); await p.waitForTimeout(200); await p.goBack(); await title(p, sec.title); check(await area(p).inputValue() === 'SELECT 14;', `storage ${what}: it lasts for the visit`); await p.context().close();
  }
  // The limits: 20,000 characters for a cell, 1,000,000 for all of it.
  p = await open(); await area(p).fill('x'.repeat(20000)); await settled(p); check((await kept(p)).c.length === 20000, 'a cell holds 20,000 characters'); await area(p).fill('x'.repeat(20001)); await settled(p); check(/not kept: it is longer than 20,000 characters/.test(await said(p)) && (await kept(p)).c.length === 20000, 'one more is not kept, and the cell says so', await said(p)); await p.context().close();
  const many = (n) => ({ [KEY]: { v: 1, b: { data: Object.fromEntries(Array.from({ length: n }, (_, i) => ['x.y/c' + i, { c: '\n'.repeat(20000), t: 5 }])) } } }), size = JSON.stringify(many(24)[KEY]).length;
  p = await open(STEP, { store: many(24) }); check(size > 950000 && size < 1000000, 'the sample is near the limit', size); got = await take(p); await area(p).fill('y'.repeat(20000)); await settled(p); check((await kept(p)).c.length === 20000, 'there is still room below the limit', await said(p)); await set(p, 20000); await settled(p); check(/could not keep your code/.test(await said(p)) && (await kept(p)).c[0] === 'y' && (await raw(p)).length <= 1000000, 'more than 1,000,000 characters: not kept, and said', await said(p)); check(/There is hardly any room left/.test(flat(await panel(p).innerText())), 'and the panel says what to do', await panel(p).innerText()); await p.context().close();
  p = await open(); text = await give(p, got.text); check(/Loaded: code for 24 cells/.test(text) && Object.keys(JSON.parse(await raw(p)).b.data).length === 24, 'the file of a record near the limit can be loaded again', [text.slice(0, 200), got.text.length]);
  await set(p, 9000); await settled(p); const full = await raw(p); text = await give(p, { 'ghost-work': 1, book: 'data', code: [{ cell: 'z.z/z', code: Array(20000).fill('') }] }); check(/no room for this file in this browser\. Nothing was changed\./.test(text) && await raw(p) === full, 'a file without room changes nothing', text); await p.context().close();

  // A record that is damaged, too long, or of a later release: read as far as it goes, and never thrown away.
  for (const [what, value] of [['broken JSON', '{"v":1,"b":{"data":{"' + id + '":{"c":"SELECT 15'], ['another version', '{"v":2,"b":{"data":{}}}'], ['a list', '{"v":1,"b":[]}'], ['wrong shapes', JSON.stringify({ v: 1, b: { data: { [id]: { c: 7, t: 'x' }, 'a b': 1 }, __proto__x: 3 } })], ['3,000,000 characters', JSON.stringify({ v: 1, b: { data: { [id]: { c: 'x'.repeat(3e6) } } } })]]) {
    p = await open(STEP, { store: { [KEY]: value } }); check(await area(p).inputValue() === start && /cannot be read any more/.test(await said(p)) && /cannot be read any more\. Nothing of it was deleted/.test(flat(await panel(p).innerText())), `${what}: the cell works, and says what happened`, await said(p));
    await area(p).fill('SELECT 16;'); await settled(p); check((await kept(p)).c === 'SELECT 16;' && await raw(p, ASIDE) === value, `${what}: new code is kept, the old text is put aside`, [await raw(p).then((x) => x.slice(0, 80)), (await raw(p, ASIDE) || '').length]);
    got = await take(p, 'Download what cannot be read'); check(got.text === value, `${what}: and can be downloaded as it was`, got.text.slice(0, 80));
    await press(p, 'Delete it in this browser'); check(await raw(p, ASIDE) === null && (await kept(p)).c === 'SELECT 16;' && !/cannot be read/.test(flat(await panel(p).innerText())), `${what}: gone only when the learner says so`, await panel(p).innerText()); await p.context().close();
  }
  p = await open(STEP, { store: { [KEY]: { v: 1, b: { data: { [id]: { c: 'SELECT 17;', t: 1 }, 'x.y/z': { c: 5 } } } } } }); check(await area(p).inputValue() === 'SELECT 17;', 'one bad entry does not cost the good ones'); await p.context().close();

  // `reset` keeps it and says so; `yes all` deletes it. `export` and `share` say that it is not in them.
  p = await visit({ at, store: store('SELECT 18;') }); await line(p, 'reset'); check(/The code you typed in the books stays, and so do the project steps you passed\. To delete them too, type `?yes all`?/.test(flat(await screen(p))), '`reset` says what happens to the code', (await screen(p)).slice(-600)); await line(p, 'yes'); check((await kept(p)).c === 'SELECT 18;' && /Progress wiped\. The code you typed in the books is still there\./.test(flat(await screen(p))), '`yes` keeps it');
  for (const w of ['export', 'share']) { await clearScreen(p); await line(p, w); await p.waitForTimeout(100); check(/The code you typed in the books is not in it\./.test(flat(await screen(p))), `\`${w}\` says that the code is not in it`, (await screen(p)).slice(-300)); }
  await line(p, 'book data may.table'); await title(p, sec.title); await area(p).fill('SELECT 19;'); await p.keyboard.press('Escape'); await gone(p); await line(p, 'reset'); await line(p, 'yes all'); check(await raw(p) === null && /The code you typed in the books is deleted\./.test(flat(await screen(p))), '`yes all` deletes it', await raw(p));
  await line(p, 'book data may.table'); await title(p, sec.title); check(await area(p).inputValue() === start && !await said(p), 'also in a page that was open before', await area(p).inputValue()); await p.keyboard.press('Escape'); await gone(p); await clearScreen(p); await line(p, 'reset'); check(!/typed in the books/.test(flat(await screen(p))), 'nothing typed: `reset` speaks as before'); await line(p, 'no'); await p.context().close();
  // A browser that refuses to store the code: `reset` does not promise more than there is, before and after.
  p = await visit({ at, store: store('SELECT 18;') }); await p.evaluate(() => { const put = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (/^ghost\.work/.test(k)) throw new Error('full'); put.call(this, k, v); }; });
  await line(p, 'book data may.table'); await title(p, sec.title); await area(p).fill('SELECT 19;'); await settled(p); await p.keyboard.press('Escape'); await gone(p); await clearScreen(p); await line(p, 'reset'); check(/steps you passed\. This browser has not kept all of it: the rest is gone when you close the page\. To delete them too/.test(flat(await screen(p))), 'storage refused: `reset` says what will be lost', (await screen(p)).slice(-600));
  await clearScreen(p); await line(p, 'yes'); check(/is still there\. This browser has not kept all of it/.test(flat(await screen(p))) && (await kept(p)).c === 'SELECT 18;', 'storage refused: and so does its answer', (await screen(p)).slice(-300)); await p.context().close();
  p = await open(STEP); await area(p).fill('x'.repeat(20001)); await settled(p); await p.keyboard.press('Escape'); await gone(p); await clearScreen(p); await line(p, 'reset'); check(/This browser has not kept all of it: the rest is gone/.test(flat(await screen(p))), 'code that is too long, and nothing stored: `reset` says it too', (await screen(p)).slice(-600)); await clearScreen(p); await line(p, 'yes all'); check(/is deleted\./.test(flat(await screen(p))), 'and `yes all` deletes it', (await screen(p)).slice(-300)); await p.context().close();
  // A file that did not fit changed nothing, so `reset` has nothing to add.
  p = await open(STEP, { store: store('SELECT 18;') }); await p.evaluate(() => { const put = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (/^ghost\.work/.test(k)) throw new Error('full'); put.call(this, k, v); }; }); text = await give(p, { 'ghost-work': 1, book: 'data', code: [{ cell: 'z.z/z', code: ['1'] }] });
  await p.keyboard.press('Escape'); await gone(p); await clearScreen(p); await line(p, 'reset'); check(/Nothing was changed\./.test(text) && /steps you passed\. To delete them too/.test(flat(await screen(p))), 'a refused file: `reset` tells of no loss', [text, (await screen(p)).slice(-400)]); await line(p, 'no'); await p.context().close();

  // On a phone and by keyboard, in both themes: names, sizes, contrast, no sideways scrolling.
  for (const theme of ['ghost', 'paper']) {
    p = await open(STEP, { store: { ...store('SELECT 20;', { u: [{ t: 1, c: 'SELECT 21;' }] }), 'ghost.theme': theme }, viewport: { width: 360, height: 740 } }); await give(p, file('SELECT 22;')); await panel(p).locator('summary').click(); const sight = await p.evaluate(contrast), low = await p.evaluate(targets, 44), wide = await p.evaluate(() => { const m = document.querySelector('.rd-page'); return m.scrollWidth - m.clientWidth; });
    check(!sight.bad.length && !sight.small.length && !low.length && wide <= 0, `360 px, ${theme}: contrast, sizes, no sideways scrolling`, [sight.bad, sight.small, low, wide]);
    const names = await p.evaluate(() => ({ group: [...document.querySelectorAll('.rd-keep [role=radiogroup]')].map((g) => document.getElementById(g.getAttribute('aria-labelledby')).textContent), panel: document.getElementById(document.querySelector('.rd-keep').getAttribute('aria-labelledby')).textContent })); check(/Build the table pegs/.test(names.group[0]) && names.panel === 'Keep a copy of your work', `360 px, ${theme}: the names`, names);
    await panel(p).locator('[value=file]').focus(); await p.keyboard.press('ArrowUp'); check(await panel(p).locator('[value=here]').isChecked(), 'the choice by keyboard'); await p.context().close();
  }
  // A book of a track keeps code in the same way, and a page of an older release goes on without.
  p = await visit({ at, hash: '#book/data/may.table', wait: true }); await p.keyboard.press('Escape'); await gone(p); await app(p, (a, g) => { const h = g.BookHost.host; g.BookHost.host = function () { const { work, ...o } = h.call(this); return o; }; }); await line(p, 'book data ' + other.id); await shown(p); await area(p).fill('x'); await settled(p); check(await area(p).inputValue() === 'x' && await raw(p) === null && /What you type here is not kept: a part of this page is missing/.test(await said(p)), 'a page of an older release: the cell works, keeps nothing, and says so', await said(p)); await p.context().close();
  at.fail.add('/book-work.js'); p = await open(); check(/What you type here is not kept/.test(await said(p)) && !await panel(p).count(), 'the file did not load: the book opens, and the cell says that it keeps nothing', await said(p)); at.fail.clear(); await p.reload(); await ready(p); await shown(p); check(await panel(p).count() === 1 && !await said(p), 'and with it, all is well again'); await p.context().close(); await at.close();
  p = await visit({ at: widgets, hash: '#book/cpp/' + BEG }); await shown(p); await area(p).fill('int own = 1;'); await settled(p); await again(p); check(await area(p).inputValue() === 'int own = 1;' && Object.keys(JSON.parse(await raw(p)).b).join() === 'cpp', 'a book of a track, too', await raw(p)); await p.keyboard.press('Escape'); await gone(p); await line(p, 'book cpp'); await p.goto(widgets.url + '#book/cpp'); await p.waitForSelector('.rd-start'); check(await panel(p).isVisible(), 'and its contents page has the file'); await p.context().close();
  // The page as built, without a connection after one visit.
  const real = await bookSite({ shipped: true }); p = await visit({ at: real, serviceWorkers: 'allow' }); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await ready(p); await line(p, 'book data may.load'); await title(p, 'Open both files'); await p.waitForTimeout(800); await p.context().setOffline(true);
  await area(p).fill('# offline'); await again(p); check(await area(p).inputValue() === '# offline' && (await take(p)).json.code[0].code[0] === '# offline', 'the page as built, offline: kept, there after a reload, and in the file'); await p.context().close();
  // The first visit goes straight to the address of a book, so its files come before there is a worker (E82).
  p = await visit({ at: real, hash: '#book/data/may.load', serviceWorkers: 'allow' }); await title(p, 'Open both files'); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: WALL });
  const stored = () => p.evaluate(async () => { const all = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) all.push(new URL(r.url).pathname); return all.filter((x) => /\/book-|\/glossary-/.test(x)).sort().join(); });
  for (let i = 0; i < 50 && (await stored()).split(',').length < 5; i++) await p.waitForTimeout(100);
  check(await stored() === '/book-reader.css,/book-reader.js,/book-work.js,/books/book-data.json,/books/glossary-data.json', 'E82: a first visit that began in a book: its five files are stored', await stored());
  await p.context().setOffline(true); await area(p).fill('# first'); await again(p); check(await title(p, 'Open both files') && await area(p).inputValue() === '# first', 'E82: and it opens offline, with what was typed'); await p.context().close();
  p = await visit({ at: real, serviceWorkers: 'allow' }); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: WALL }); await p.waitForTimeout(500); check(await stored() === '', 'E82: a first visit without a book stores none', await stored()); await p.context().close();
  // Words looked up in the terminal: no book comes with them.
  p = await visit({ at: real, serviceWorkers: 'allow' }); await p.evaluate(() => { const g = window.__ghost, B = g.BookHost; return B.data('glossary', 'cpp').then(() => { window.__asked = []; const f = window.fetch; window.fetch = (u, ...a) => { window.__asked.push(String(u).split('?')[0]); return f(u, ...a); }; B.store(); }); });
  check((await p.evaluate(() => window.__asked)).join() === 'books/glossary-cpp.json', 'E82: a word looked up on a first visit: its glossary is stored, and no book', await p.evaluate(() => window.__asked)); await p.context().close(); await real.close();
});

/* What a second look found (READER.md R185, R187), and the first visit after a release. */
await part('WORK', 'storage that is forbidden, files made to take long, and an old reader after a visit offline', async () => {
  const { KEY, CELL, STEP, at, id, start, area, said, raw, kept, open, again, settled, panel, state, press, give, file } = await workRoom(), says = async (p) => flat(await panel(p).innerText());
  const look = (p) => p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); }).then(() => p.waitForTimeout(100));

  // No access to the storage at all: a file that was refused does not come in by the back door, and no cell is called kept and not kept.
  let p = await open(), text; await p.evaluate(() => { for (const f of ['getItem', 'setItem', 'removeItem']) Storage.prototype[f] = () => { throw new Error('no'); }; }); await area(p).fill('# mine'); await settled(p);
  check(/Not kept: code in 1 cell\./.test(await says(p)) && !/Kept here now/.test(await says(p)), 'storage forbidden: what is not kept is not called kept', await says(p));
  await give(p, file('# FROM FILE', { code: [{ cell: id, changed: '2026-01-02T12:00:00.000Z', code: ['# FROM FILE'] }, { cell: CELL + 'other', code: ['# TWO'] }] })); await panel(p).locator('[value=file]').check(); await press(p, 'Load with these choices'); text = await state(p); await look(p);
  check(/There is no room for this file in this browser\. Nothing was changed\./.test(text) && await area(p).inputValue() === '# mine' && !/Kept here now/.test(await says(p)), 'storage forbidden: "Nothing was changed" stays true', [text, await area(p).inputValue(), await says(p)]);
  await area(p).fill('# mine, more'); await settled(p); await press(p, 'Reset'); await press(p, 'Bring back my earlier code'); check(await area(p).inputValue() === '# mine, more', 'storage forbidden: Reset and the way back work for the visit', await area(p).inputValue()); await p.context().close();

  // One cell that is named very often: the time grows with the length of the file.
  p = await open('#book/data'); const often = (n) => ({ 'ghost-work': 1, book: 'data', code: Array.from({ length: n }, (_, i) => ({ cell: 'a.b/c', code: ['c' + i] })) }); let t0 = Date.now(); text = await give(p, often(20000)); const load = Date.now() - t0;
  check(/code for 1 cell, 19999 versions of earlier code/.test(text) && load < 3000, 'one cell named 20,000 times: loaded in a moment', [load, text]); const e = await kept(p, 'a.b/c'); check(e.c === 'c0' && e.all.length === 19999 && e.all[0] === 'c1' && e.all.at(-1) === 'c19999', 'and all of it is there, in the order of the file', [e.c, e.all.length, e.all[0]]);
  t0 = Date.now(); await panel(p).evaluate((x) => { x.querySelector('[role=status]').textContent = ''; }); const body = JSON.stringify(often(330000)); text = await give(p, body); const huge = Date.now() - t0; check(/no room for this file/.test(text) && huge < 15000, 'one of nearly 12 MB: refused in seconds', [body.length, huge, text]); console.log(`     one cell 20,000 times: ${load} ms; ${body.length} characters: ${huge} ms`); await p.context().close();

  // Very many cells with other code: 100 of them are listed, for the others the code that is here stays.
  p = await open('#book/data'); const many = (x) => ({ 'ghost-work': 1, book: 'data', code: Array.from({ length: 5000 }, (_, i) => ({ cell: 'a.b/c' + i, changed: x === 'q' ? '2026-01-02' : '2026-01-03', code: [x + i] })) }); await give(p, many('q')); t0 = Date.now(); text = await give(p, many('r')); const ask = Date.now() - t0;
  check(/5000 cells have other code here than in the file/.test(text) && await panel(p).locator('[role=radiogroup]').count() === 100 && /And 4900 more\. There the code that is here stays, and the other one becomes earlier code\./.test(await says(p)) && ask < 3000, '5,000 cells with other code: 100 are listed, and the page says what happens to the others', [ask, text]);
  t0 = Date.now(); await press(p, 'Load with these choices'); text = await state(p); const put = Date.now() - t0; const o = JSON.parse(await raw(p)).b.data; check(put < 3000 && /Loaded: code for 100 cells, 4900 versions of earlier code\. 4900 cells kept the code that was here\./.test(text) && o['a.b/c99'].c === 'r99' && o['a.b/c99'].u[0].c === 'q99' && o['a.b/c100'].c === 'q100' && o['a.b/c100'].u[0].c === 'r100', 'and so it is', [put, text, o['a.b/c100']]); console.log(`     5,000 cells with other code: listed in ${ask} ms, loaded in ${put} ms`); await p.context().close();

  // A record without code is no code: `reset` does not speak of it.
  p = await open(); await area(p).fill('# x'); await settled(p); await area(p).fill(start); await settled(p); await p.keyboard.press('Escape'); await gone(p); await line(p, 'reset'); check(!/typed in the books/.test(flat(await screen(p))), 'nothing of the learner is left: `reset` does not say that code stays', (await screen(p)).slice(-500)); await line(p, 'no'); await p.context().close(); await at.close();

  // The old reader is stored, a new release is out, the book is opened offline: the old one answers. Online again, one reload brings the new one, which keeps code.
  const real = await bookSite({ shipped: true }), html = real.files.get('/index.html'), js = fs.readFileSync(new URL('../book-reader.js', import.meta.url), 'utf8') + '\nwindow.__old = true;\n', keys = JSON.parse(/\/\*@ASSET_V\*\/(.*?)\/\*@END_ASSET_V\*\//.exec(html)[1]); real.cache = 'max-age=600';
  real.files.set('/book-reader.js', js); real.files.set('/index.html', withMarks(html, { ASSET_V: { ...keys, reader: createHash('sha256').update(js).digest('hex').slice(0, 12) } }));
  p = await visit({ at: real, serviceWorkers: 'allow' }); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await ready(p); await line(p, 'book data may.load'); await title(p, 'Open both files'); await p.waitForTimeout(800); check(await p.evaluate(() => window.__old === true), 'the old release runs');
  real.files.delete('/book-reader.js'); real.files.set('/index.html', html); await p.goto(real.url + '?new'); await ready(p); await p.waitForFunction((v) => navigator.serviceWorker.controller && navigator.serviceWorker.controller.scriptURL.includes(v), keys.reader, { timeout: WALL }); await p.waitForTimeout(500);
  const files = ['/', '/index.html', '/book-reader.js', '/book-reader.css', '/book-work.js']; files.forEach((f) => real.fail.add(f)); await p.context().setOffline(true);   // a service worker may still get through
  await line(p, 'book data may.load'); await title(p, 'Open both files'); check(await p.evaluate(() => window.__old === true), 'offline after a release: the book opens, with the old reader');
  real.fail.clear(); await p.context().setOffline(false); await p.reload(); await ready(p); await shown(p); await area(p).fill('# kept'); await settled(p); check(await p.evaluate(() => !window.__old) && /# kept/.test(await raw(p)), 'online again, one reload: the new reader, and what is typed is kept', [await p.evaluate(() => window.__old), await raw(p)]); await p.context().close(); await real.close();
});

/* Two tabs: what one does to a cell against what the other does to it, each with each, within the seconds in which a page
   repairs what another tab may have overwritten (R186). */
await part('WORK', 'two tabs, everything against everything: a repair ends, both tabs show what is stored, nothing is lost', async () => {
  const { KEY, STEP, at, id, start, area, said, raw, kept, open, settled, panel, store, press } = await workRoom();
  const counted = async (p) => p.evaluate((k) => { window.__writes = 0; const put = Storage.prototype.setItem; Storage.prototype.setItem = function (key, v) { if (key === k) window.__writes++; return put.call(this, key, v); }; }, KEY), writes = (p) => p.evaluate(() => window.__writes);
  const two = async (more) => { const p = await open(STEP, more), q = await p.context().newPage(); await q.goto(at.url + STEP); await ready(q); await shown(q); await counted(p); await counted(q); return [p, q]; };
  const agree = async (p, q) => { const [a, b, c, d] = [await area(p).inputValue(), await area(q).inputValue(), ((await kept(p)) || {}).c, await raw(q)]; return a === b && a === (c === undefined ? start : c) && d === await raw(p); };

  // By hand: typed in one tab, then taken out in the other one, before the first forgets its save.
  for (const [what, act] of [['Reset', (q) => press(q, 'Reset')], ['the start code by hand', async (q) => { await area(q).fill(start); }]]) {
    const [p, q] = await two(); await area(p).fill('# mine'); await settled(p); await q.waitForTimeout(300); await act(q); await settled(q); await p.waitForTimeout(800);
    const n = [await writes(p), await writes(q)]; await p.waitForTimeout(700); check(n.join() === '1,1' && [await writes(p), await writes(q)].join() === '1,1', `${what} in the other tab: one save in each tab, and then silence`, [n, await writes(p), await writes(q)]);
    check(await agree(p, q) && await area(p).inputValue() === start && (what === 'Reset' ? (await kept(p)).u === '# mine' : !await kept(p)), `${what} in the other tab: both show the start code, and that stands`, [await kept(p), await area(p).inputValue()]); await p.context().close();
  }

  // The table. Each pair has a cell of its own, with BASE in the box and two earlier codes; all pairs run in the same two tabs.
  const ACTS = ['type', 'start', 'reset', 'bring', 'delete', 'pass', 'load'], pairs = ACTS.flatMap((a) => ACTS.map((b) => [a, b])), name = ([a, b]) => `x.y/${a}-${b}`;
  const seed = { [KEY]: { v: 1, b: { data: Object.fromEntries(pairs.map((x) => [name(x), { c: 'BASE', u: [{ t: 5, c: 'OLD' }, { t: 4, c: 'OLDER' }], t: 9 }])) } } };
  /** Makes the cells of all pairs in a tab. `side`: 0 does the first action of a pair, 1 the second. The file stands ready behind its question. */
  const lay = async (p, side) => {
    await p.evaluate(([list, s, key]) => {
      const work = window.__ghost.BookHost.work, box = document.createElement('div'), F = 'START'; document.body.append(box); window.__cells = {};
      list.forEach(([k, act]) => {
        const area = document.createElement('textarea'), undo = document.createElement('button'); area.className = 'rd-area'; box.append(area, undo); let c;
        c = work.cell({ book: 'data', id: k, first: F, area, undo, put(t) { area.value = t; c.typed(); }, fill(t) { area.value = t; } }); box.append(c.note, c.more); c.more.open = true;
        const set = (t) => { area.value = t; c.typed(); }, old = () => [...c.more.querySelectorAll('pre')].map((x) => x.textContent);
        const go = { type: () => set('NEW' + s), start: () => set(F), reset() { const was = area.value; if (was === F) return; set(F); c.reset(was); }, bring: () => c.undo(), pass: () => c.passed('PASSED' + s, 'out'), load() {},
          delete() { const b = [...c.more.querySelectorAll('button')].find((x) => /^Delete/.test(x.textContent)); if (b) { b.click(); b.click(); } } }[act];
        // What the tab saw when it acted: in its box, in its list, and the step that was passed.
        window.__cells[k] = { area, go() { const e = ((JSON.parse(localStorage.getItem(key)) || { b: {} }).b.data || {})[k] || {}; this.saw = { box: area.value, old: old(), p: (e.p || {}).c }; go(); this.saw.after = area.value; } };
      });
    }, [pairs.map((x) => [name(x), x[side]]), side, KEY]);
    await panel(p).locator('input[type=file]').setInputFiles({ name: 'w.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ 'ghost-work': 1, book: 'data', code: pairs.filter((x) => x[side] === 'load').map((x) => ({ cell: name(x), changed: '2026-01-02T12:00:00.000Z', code: ['FILE' + side] })) })) });
    await panel(p).locator('[role=radiogroup]').first().waitFor(); for (const r of await panel(p).locator('[value=file]').all()) await r.check();
  };
  /** At the time `t`: all actions of a tab in one go, or one after the other, up to `gap` ms apart. */
  const act = (p, t, gap) => p.evaluate(async ([when, ms]) => {
    const wait = (n) => new Promise((ok) => { setTimeout(ok, n); }), file = [...document.querySelectorAll('.rd-keep button')].find((b) => b.textContent === 'Load with these choices'), list = Object.values(window.__cells), flush = window.__ghost.BookHost.work.flush;
    await wait(when - Date.now());
    list.forEach((c) => { if (!ms) c.go(); });   // the file comes last here, first there
    file.click(); flush();
    if (ms) for (const c of list) { c.go(); flush(); await wait(ms * Math.random()); }
  }, [t, gap]);
  /** What an action makes of { c: in the box, u: earlier code, p: passed }, when the tab knows all of it. */
  const model = (e, a, s) => {
    const box = (c) => ({ ...e, c, u: [...new Set([...(e.c === undefined ? [] : [e.c]), ...e.u])].filter((x) => x !== c) });
    return { type: () => ({ ...e, c: 'NEW' + s }), start: () => ({ ...e, c: undefined }), reset: () => box(undefined), bring: () => (e.u.length ? box(e.u[0]) : e), delete: () => ({ ...e, u: [] }), pass: () => ({ ...e, p: 'PASSED' + s }), load: () => box('FILE' + s) }[a]();
  };
  /** From now on this tab sees the record as it is now, and what it writes itself: so a browser may show it to a tab for a moment. The end: `window.__see()`. */
  const blind = (p) => p.evaluate((k) => {
    let last = localStorage.getItem(k); const S = Storage.prototype, { getItem, setItem } = S;
    S.getItem = function (key) { return key === k ? last : getItem.call(this, key); }; S.setItem = function (key, v) { if (key === k) last = v; return setItem.call(this, key, v); };
    window.__see = () => { Object.assign(S, { getItem, setItem }); window.dispatchEvent(new StorageEvent('storage', { key: k })); };
  }, KEY);
  for (const [mode, gap, later] of [['in the same moment', 0, 0], ['side by side', 30, 0], ['the second tab a second after the first', 0, 1000], ['the second tab with the record of before', 0, 300]]) {
    const [p, q] = await two({ store: seed }); await lay(p, 0); await lay(q, 1); await p.waitForTimeout(200); const from = [await writes(p), await writes(q)], stale = later === 300; if (stale) await blind(q);
    const t = Date.now() + 400; await Promise.all([act(p, t, gap), act(q, t + later, gap)]); if (stale) { await p.waitForTimeout(300); await q.evaluate(() => window.__see()); } await p.waitForTimeout(1500);
    const n = [await writes(p), await writes(q)], most = 4 * (pairs.length + 1); await p.waitForTimeout(800); const end = [await writes(p), await writes(q)];
    check(n.join() === end.join() && end.every((x, i) => x - from[i] <= most), `${mode}: the writes end, at most four for a save`, [from, n, end]);
    const [a, b] = await Promise.all([p, q].map((x) => x.evaluate((k) => ({ raw: localStorage.getItem(k), box: Object.fromEntries(Object.entries(window.__cells).map(([i, c]) => [i, c.area.value])), saw: Object.fromEntries(Object.entries(window.__cells).map(([i, c]) => [i, c.saw])) }), KEY))), o = JSON.parse(a.raw).b.data;
    check(a.raw === b.raw, `${mode}: both tabs see one record`); const wrong = { show: [], lost: [], back: [], other: [] };
    for (const x of pairs) {
      const k = name(x), e = o[k] || {}, has = [e.c, ...(e.u || []).map((v) => v.c), (e.p || {}).c], saw = [a.saw[k], b.saw[k]], seen = [k, a.box[k], b.box[k], JSON.stringify(e), saw];
      if (a.box[k] !== (e.c === undefined ? 'START' : e.c) || a.box[k] !== b.box[k]) wrong.show.push(seen);
      if (later && !stale) {   // the second one knew what the first one did: the outcome is exact
        const w = model(model({ c: 'BASE', u: ['OLD', 'OLDER'] }, x[0], 0), x[1], 1), want = JSON.stringify([w.c, w.p, w.u]), got = JSON.stringify([e.c, (e.p || {}).c, (e.u || []).map((v) => v.c)]); if (got !== want) wrong.other.push([k, 'wanted', want, 'got', got]);
        continue;
      }
      // Kept is what a tab made or took out of the box, and what was there: but not what the other one saw and typed over, deleted, or passed again.
      const takes = ['reset', 'bring', 'load'], over = (c, s) => (['type', 'start'].includes(x[s]) && saw[s].box === c) || (x[s] === 'delete' && saw[s].old.includes(c)) || (x[s] === 'pass' && saw[s].p === c);
      const made = x.flatMap((y, s) => [...(y === 'type' ? ['NEW' + s] : y === 'pass' ? ['PASSED' + s] : y === 'load' ? ['FILE' + s] : []), ...(takes.includes(y) ? [saw[s].box] : [])].filter((c) => c !== 'START' && !over(c, 1 - s)));
      const gone1 = [...made, ...['OLD', 'OLDER'].filter((c) => !over(c, 0) && !over(c, 1))].filter((c) => !has.includes(c)); if (gone1.length) wrong.lost.push([...seen, 'lost', gone1]);
      if (e.c === 'BASE' && x.some((y) => !['delete', 'pass'].includes(y)) && !x.some((y, s) => y === 'bring' && saw[s].after === 'BASE')) wrong.back.push(seen);
    }
    check(!wrong.show.length, `${mode}: every cell shows in both tabs what is stored`, wrong.show); check(!wrong.lost.length, `${mode}: nothing is lost`, wrong.lost); check(!wrong.back.length, `${mode}: no code comes back into a box that somebody took it out of`, wrong.back); check(!wrong.other.length, `${mode}: each cell is as the second tab left it`, wrong.other);
    await p.context().close();
  }
  // `reset` with `yes all` in one tab against everything in the other one: before it, in the same moment (either may win), after it.
  for (const [mode, later] of [['a second before it', 1000], ['in the same moment', 0], ['after it', -400]]) {
    const [p, q] = await two({ store: seed }); await lay(p, 0); await q.keyboard.press('Escape'); await gone(q); await p.waitForTimeout(200);
    const t = Date.now() + 600; await Promise.all([act(p, t, 0), q.evaluate(async ([when, keys]) => { await new Promise((ok) => { setTimeout(ok, when - Date.now()); }); keys.forEach((k) => localStorage.removeItem(k)); window.__ghost.BookHost.work.forget(); }, [t + later, [KEY, 'ghost.work.aside.v1']])]); await p.waitForTimeout(1400);
    const n = [await writes(p), await writes(q)]; await p.waitForTimeout(700); check(n.join() === [await writes(p), await writes(q)].join() && n[0] <= 4 * (pairs.length + 1) && n[1] === 0, `everything deleted, ${mode}: the writes end`, n);
    const now = await p.evaluate((k) => ({ raw: localStorage.getItem(k), box: Object.fromEntries(Object.entries(window.__cells).map(([i, c]) => [i, c.area.value])) }), KEY), o = (JSON.parse(now.raw) || { b: {} }).b.data || {}; check(now.raw === await raw(q), `everything deleted, ${mode}: both tabs see one record`);
    check(pairs.every((x) => now.box[name(x)] === ((o[name(x)] || {}).c === undefined ? 'START' : o[name(x)].c)), `everything deleted, ${mode}: every cell shows what is stored`, now); if (later > 0) check(now.raw === null, `everything deleted, ${mode}: it stays deleted`, now.raw); else if (later < 0) check(!/OLD|BASE/.test(now.raw), `everything deleted, ${mode}: what was there stays deleted`, now.raw);
    await p.context().close();
  }
  await at.close();
});

/* ---------- WORK2 ---------- */
await part('WORK2', 'what two people found who tried to lose their code (READER.md R183, R185-R187, R190, R191)', async () => {
  const { KEY, STEP, BACK, at, sections, sec, step, id, start, other, otherId, right, area, own, said, raw, kept, open, again, settled, panel, state, store, press, take, give, file, set } = await workRoom();
  const DAY = Date.UTC(2026, 0, 5, 12), pass = (c, t = DAY, o = 'mine') => ({ t, l: t, c, o }), says = async (p) => flat(await panel(p).innerText()), more = (p) => p.locator('.rd-old').first(), choices = (p) => panel(p).locator('[role=radiogroup]');
  const steps = (code, day, out = 'theirs') => [{ cell: id, first_passed: day, last_passed: day, code: [code], output: [out] }], mark = (p) => p.evaluate(() => { document.querySelector('.rd-keep [role=status]').textContent = ''; });
  const type = async (p, text, n = 0) => { await area(p, n).fill(text); await settled(p); }, has = async (p, text) => (await raw(p) || '').includes(text);
  /** One that stops does not hide the others. */
  const scene = async (fn) => { try { await fn(); } catch (x) { check(false, 'a scene stopped', String(x.stack || x).slice(0, 700)); } };

  // Reset, one key, Reset again: the hours are still there, on the page, in the store and in the file.
  await scene(async () => {
    let p, q, got, e, text;
    p = await open(); await type(p, '# HOURS OF WORK'); await press(p, 'Reset'); await area(p).focus(); await p.keyboard.type('x'); await settled(p); await press(p, 'Reset'); await settled(p);
    check(await has(p, 'HOURS OF WORK'), 'Reset, one key, Reset again: the first code is still kept', await raw(p)); got = await take(p); check(/HOURS OF WORK/.test(got.text), 'and it is in the file', got.text);
    await more(p).locator('summary').click(); await p.waitForTimeout(150); check(await more(p).locator('pre').count() === 2 && /Earlier code \(2\)/.test(await more(p).innerText()), 'the cell lists all earlier code', await more(p).innerText().catch(String)); await again(p);
    await more(p).locator('summary').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(100); await more(p).getByRole('button', { name: /^Bring this back: Earlier code, from/ }).nth(1).focus(); await p.keyboard.press('Enter'); check(await area(p).inputValue() === '# HOURS OF WORK' && await p.evaluate(() => document.activeElement.className) === 'rd-area', 'by keyboard, after a reload: any of them comes back', await area(p).inputValue());
    await press(p, 'Reset'); for (let i = 0; i < 24; i++) { await area(p).fill('# try ' + i); await press(p, 'Reset'); } await settled(p); check(await has(p, 'HOURS OF WORK') && await has(p, '# try 0"') && (await kept(p)).all.length === 26, 'however often: nothing falls off the end', (await kept(p)).all.length);
    if (!await more(p).evaluate((d) => d.open)) await more(p).locator('summary').click(); await p.waitForTimeout(150); check(await more(p).locator('pre').count() === 20 && /And 6 more\. "Download my work" has them all\./.test(await more(p).innerText()), 'the list shows 20, and says where the rest is', await more(p).innerText().then((x) => x.slice(-200)));
    await more(p).getByRole('button', { name: /^Delete these 26 for good$/ }).click(); check(await has(p, 'HOURS OF WORK') && /Press again to delete\. This cannot be undone/.test(await more(p).innerText()), 'to delete them takes two presses'); await more(p).getByRole('button', { name: /^Press again/ }).click(); check(!await has(p, 'HOURS OF WORK') && !await more(p).isVisible() && await p.evaluate(() => document.activeElement.className) === 'rd-area', 'then they are gone, and the focus is in the box', await raw(p)); await p.context().close();
  });

  // A file whose code is taken pushes nothing out either.
  await scene(async () => {
    let p, q, got, e, text;
    p = await open(STEP, { store: store('# here', { u: [{ t: 5, c: '# earlier here' }] }) }); await give(p, file('# from file')); await panel(p).locator('[value=file]').check(); await press(p, 'Load with these choices'); e = await kept(p); check(e.c === '# from file' && (await has(p, '"# here"')) && await has(p, '# earlier here'), 'the code of a file is taken: what was here and the earlier code are both kept', e);
    await press(p, BACK); check(await area(p).inputValue() === '# here', 'and the button brings back the one that gave way', await area(p).inputValue()); await p.context().close();
  });

  // A step that was passed here and there with other code: it asks, for the step too, and nothing is lost either way.
  await scene(async () => {
    let p, q, got, e, text;
    for (const choice of ['here', 'file']) {
      p = await open(STEP, { store: store('# my box', { p: pass('# MY PASSED CODE') }) }); const before = await raw(p); text = await give(p, { 'ghost-work': 1, book: 'data', steps_passed: steps('# other code', '2026-01-06T12:00:00.000Z') });
      check(await choices(p).count() === 1 && await raw(p) === before && /1 passed step has other code here than in the file\. Nothing is changed yet\./.test(text) && /the code that passed the step/.test(await choices(p).innerText()), 'a step passed with other code: it says what differs and asks', [text, await choices(p).count()]);
      if (!await choices(p).count()) { check(await has(p, 'MY PASSED CODE'), 'the code that passed here is still kept', await raw(p)); await p.context().close(); continue; }
      await choices(p).locator('summary').click(); check(/# MY PASSED CODE[\s\S]*mine[\s\S]*# other code[\s\S]*theirs/.test(await choices(p).innerText()), 'both codes and what they gave can be seen', await choices(p).innerText());
      await choices(p).locator(`[value=${choice}]`).check(); await press(p, 'Load with these choices'); e = await kept(p); check(e.p.c === (choice === 'here' ? '# MY PASSED CODE' : '# other code') && e.p.o === (choice === 'here' ? 'mine' : 'theirs') && e.p.t === DAY && e.c === '# my box' && e.all.join() === (choice === 'here' ? '# other code' : '# MY PASSED CODE'), `chosen "${choice}": the step has that code, the other one is earlier code`, e);
      check(/The other code is not gone: its cell has it as earlier code\./.test(await state(p)), 'and the page says so', await state(p)); await p.context().close();
    }
  });

  // "Nothing in this file that is not here" is said only when it is true.
  await scene(async () => {
    let p, q, got, e, text;
    p = await open(STEP, { store: store('# here', { u: [{ t: 5, c: '# earlier here' }], p: pass('# MY PASSED CODE') }) }); const both = { 'ghost-work': 1, book: 'data', code: [{ cell: id, code: ['# here'], earlier: [{ changed: '2026-01-02T12:00:00.000Z', code: ['# ONLY IN FILE'] }], earlier_code: ['# ONLY IN FILE'] }], steps_passed: steps('# STEP ONLY IN FILE', '2026-01-05T12:00:00.000Z') };
    await give(p, both); if (await choices(p).count()) await press(p, 'Load with these choices'); check(await has(p, '# ONLY IN FILE') && await has(p, '# STEP ONLY IN FILE') && !/nothing in this file/.test(await state(p)) && /2 versions of earlier code/.test(await state(p)), 'earlier code and a passed step that only the file has are taken in, and named', [await state(p), await raw(p)]);
    await mark(p); await give(p, both); if (await choices(p).count()) await press(p, 'Load with these choices'); check(/There is nothing in this file that is not here already\./.test(await state(p)), 'the same file again: now it is true', await state(p)); await p.context().close();
  });

  // Code that is too long to keep stands only in the box. A file does not take its place without a question, and it has a file of its own.
  await scene(async () => {
    let p, q, got, e, text;
    const LONG = '#' + 'z'.repeat(20511); p = await open(); await type(p, LONG); await give(p, file('# OLD FILE')); check(await area(p).inputValue() === LONG && await choices(p).count() === 1, 'too long to keep: a file does not take its place without a question', [(await area(p).inputValue()).length, await state(p)]); await p.context().close();
    p = await open(); await type(p, LONG); got = await take(p, 'Download this code'); check(got.text === LONG && got.name === 'my-code.txt', 'too long to keep: the cell gives it as a file', [got.name, got.text.length]);
    got = await take(p); check(got.json.too_long_for_this_file[0].cell === id && /The code in 1 cell is not in it: it is longer than 20,000 characters/.test(await state(p)) && /Not kept: code in 1 cell/.test(await says(p)), 'the file of all work says that this code is not in it, and so does the page', [got.text.slice(0, 500), await state(p)]);
    await mark(p); await give(p, file('# OLD FILE')); check(await choices(p).count() === 1 && await area(p).inputValue() === LONG, 'too long to keep: a file asks before it takes the place', await state(p));
    if (await choices(p).count()) { await choices(p).locator('[value=file]').check(); await press(p, 'Load with these choices'); } check(await area(p).inputValue() === '# OLD FILE' && !/not kept/.test(await said(p)) && await button(p, BACK).first().isVisible(), 'then the cell shows the code of the file and speaks of that', await said(p)); await p.locator('.rd-w').first().locator(`button:text-is("${BACK}")`).click({ timeout: 2000 }).catch(() => {}); check(await area(p).inputValue() === LONG && await has(p, '# OLD FILE'), 'the button brings the long one back, and the other one is kept', (await area(p).inputValue()).length);
    await press(p, 'Reset'); await settled(p); check(await has(p, '# OLD FILE') && await button(p, BACK).first().isVisible(), 'Reset of a long one: the last code that could be kept is still there', await raw(p)); await press(p, BACK);
    for (const s of sections.filter((x) => x.id !== sec.id).slice(0, 8)) { await p.goto(at.url + '#book/data/' + s.id); await title(p, s.title); } for (const h of ['#book/cpp/beg.program', '#book/cpp/beg.printing', '#book/cpp/beg.variables', '#book/cpp/beg.changing', '#book/sql', '#book/cpp']) { await p.goto(at.url + h); await p.waitForTimeout(150); } await p.goto(at.url + STEP); await title(p, sec.title); check(await area(p).inputValue() === LONG && /This code is not kept/.test(await said(p)), 'after many other pages it is still in the box', [(await area(p).inputValue()).length, await said(p)]); await p.context().close();
    p = await open(); await area(p).evaluate((a, c) => { a.value = c; a.dispatchEvent(new Event('input', { bubbles: true })); }, right + ' '.repeat(20001)); await settled(p); await p.locator('.rd-main-btn').first().click(); await p.waitForFunction(() => /checks passed|no check could run/.test(document.querySelector('.rd-res').textContent), null, { timeout: 60000 }); check(!(await kept(p) || {}).p && /The step is passed, but that is not kept either\./.test(await said(p)), 'a step that such code passes: the cell says that this is not kept either', [await p.locator('.rd-res').first().innerText(), await said(p)]); await p.context().close();
  });

  // Two tabs. A clock that somebody set back decides nothing.
  await scene(async () => {
    let p, q, got, e, text;
    const back = () => { const D = Date; window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() - 36e5); } static now() { return D.now() - 36e5; } }; };
    p = await open(); q = await p.context().newPage(); await q.goto(at.url + STEP); await ready(q); await shown(q); await area(p).fill('# first tab'); await settled(p); await Promise.all([p.evaluate(back), q.evaluate(back)]); await p.waitForTimeout(2300);
    await area(q).fill('# second tab, NEWER'); await q.waitForTimeout(900); check((await kept(p)).c === '# second tab, NEWER' && await area(p).inputValue() === '# second tab, NEWER' && await area(q).inputValue() === '# second tab, NEWER', 'the clock was set back: the newer code of the other tab stays', [await kept(p), await area(q).inputValue()]);
    await area(q).fill('# NEWEST, then closed'); await q.close({ runBeforeUnload: false }); await p.waitForTimeout(900); check((await kept(p)).c === '# NEWEST, then closed' || !await has(p, 'NEWEST'), 'and is not replaced when that tab closes', await kept(p)); await p.context().close();
  });

  // Not stored in one tab, stored in the other: the later save stays in the cell, the other becomes earlier code.
  await scene(async () => {
    let p, q, got, e, text;
    p = await open(); q = await p.context().newPage(); await q.goto(at.url + STEP); await ready(q); await shown(q); await p.evaluate(() => { const put = Storage.prototype.setItem; window.__room = () => { Storage.prototype.setItem = put; }; Storage.prototype.setItem = function (k, v) { if (/^ghost\.work/.test(k)) throw new Error('full'); put.call(this, k, v); }; });
    await type(p, '# tab one, not kept'); check(/Not kept: code in 1 cell\. It is lost when you close the page\./.test(await says(p)) && !/Kept here now: code/.test(await says(p)) && !/It starts as soon/.test(await says(p)), 'what the browser did not take is not called kept', await says(p)); await type(q, '# tab two, NEWER and kept'); await p.waitForTimeout(2200); await p.evaluate(() => window.__room()); await p.evaluate((id) => window.__ghost.BookHost.open({ k: 'book', t: 'data', id }), other.id); await title(p, other.title); await type(p, '# elsewhere'); await q.waitForTimeout(300);
    check(await has(p, '# tab one, not kept') && await has(p, '# tab two, NEWER and kept') && (await kept(p)).c === '# tab two, NEWER and kept' && await area(q).inputValue() === '# tab two, NEWER and kept', 'code that one tab could not store does not wipe what the other did: both are there', [await kept(p), await area(q).inputValue()]);
    await p.goto(at.url + STEP); await title(p, sec.title); check(!/could not keep/.test(await said(p)) && await area(p).inputValue() === '# tab two, NEWER and kept', 'and the first tab says so', [await said(p), await area(p).inputValue()]); await p.context().close();
  });

  // Steps that two tabs pass at the same moment, as fast as they can.
  await scene(async () => {
    let p, q, got, e, text;
    p = await open(); q = await p.context().newPage(); await q.goto(at.url + STEP); await ready(q); await shown(q);
    const race = (x, who) => x.evaluate(async (w) => { const make = (id) => { const area = document.createElement('textarea'), undo = document.createElement('button'); return window.__ghost.BookHost.work.cell({ book: 'data', id, first: '', area, undo, put() {}, fill() {} }); }; for (let i = 0; i < 60; i++) { make(`x.y/${w}${i}`).passed('# ' + w + i, 'ok'); await new Promise((r) => setTimeout(r, 20 + Math.random() * 60)); } }, who);
    await Promise.all([race(p, 'p'), race(q, 'q')]); await p.waitForTimeout(1200); const all = Object.keys(JSON.parse(await raw(p)).b.data); check(all.length === 120, 'two tabs pass 60 steps each at the same moment: 120 are kept', [all.filter((x) => /\/p/.test(x)).length, all.filter((x) => /\/q/.test(x)).length]); await p.context().close();
  });

  // The panel tells the truth at any moment, not only after a reload.
  await scene(async () => {
    let p, q, got, e, text;
    p = await open(); check(/Nothing of yours is kept here yet/.test(await says(p)), 'nothing yet, and the panel says so'); await type(p, '# mine '); check(/Kept here now: code in 1 cell\./.test(await says(p)) && !/Nothing of yours/.test(await says(p)), 'after typing the panel on the same page says that it is kept', await says(p));
    await area(p).fill(right); await p.locator('.rd-main-btn').first().click(); await p.waitForFunction(() => /checks passed|no check could run/.test(document.querySelector('.rd-res').textContent), null, { timeout: 60000 }); check(/Kept here now: code in 1 cell, and 1 passed step\./.test(await says(p)), 'after a passed step, too', await says(p));
    // The code that passed can be seen and brought back.
    await type(p, right + '\nbroken('); check(await more(p).isVisible(), 'the code that passed stays within reach when the code in the box is another'); await more(p).locator('summary').click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(150); check(/The code that passed, from/.test(await more(p).innerText()), 'and is called so', await more(p).innerText().catch(String)); await more(p).getByRole('button', { name: /^Bring this back: The code that passed/ }).click({ timeout: 2000 }).catch(() => {}); check(await area(p).inputValue() === right && await has(p, 'broken('), 'one press brings it back', await area(p).inputValue());
    await p.context().close(); p = await open(); await type(p, '# HOURS'); await press(p, 'Reset'); check(/Kept here now: earlier code of 1 cell\./.test(await says(p)), 'after Reset it names the earlier code', await says(p)); await p.goto(at.url + '#book/data'); await p.waitForSelector('.rd-start'); check(/Kept here now: earlier code of 1 cell\./.test(await says(p)), 'on the contents page as well', await says(p)); await p.context().close();
  });

  // Private window, and where a copy is to be had: said at the cell and in the panel.
  await scene(async () => {
    let p, q, got, e, text;
    p = await open('#book/data/' + other.id); check(!await panel(p).count(), 'a page without a step has no panel'); await type(p, '# hours'); check(/A private window forgets it when you close it\./.test(await said(p)), 'the cell says what a private window does', await said(p)); await own(p).locator('button:text-is("Keep a copy")').click({ timeout: 2000 }).catch(() => {}); await p.waitForSelector('.rd-start', { timeout: 3000 }).catch(() => {}); await p.waitForTimeout(200);
    check(await focus(p) === 'rd-keep' + (await focus(p)).slice(7) && await panel(p).locator('h3').isVisible() && await p.evaluate(() => { const r = document.querySelector('.rd-keep h3'); const b = r && r.getBoundingClientRect(); return !!b && b.top >= 0 && b.bottom <= innerHeight; }), 'one press goes from the cell to the panel', await focus(p)); check(/a private window forgets it when you close it/.test(await says(p).catch(String)), 'the panel says it, too');
    // The way back to one's own code from the contents page.
    check(/Kept here now: code in 1 cell\. It is on: [\d.]+ /.test(await says(p).catch(String)) && await panel(p).locator(`a[href="#book/data/${other.id}"]`).count() === 1, 'the panel names the page with the code, as a link', await says(p).catch(String)); check(/with code of yours/.test(await p.locator(`.rd-toc.rd-main a[href="#book/data/${other.id}"]`).first().textContent()), 'the list of contents marks it');
    await p.goto(at.url + STEP); await title(p, sec.title); await p.goto(at.url + '#book/data'); await p.waitForSelector('.rd-start'); check(/You were last on 7\.2 A table that guards itself\./.test(flat(await p.textContent('.rd-page'))), 'and the page that was open last has a link'); await p.context().close();
    p = await open('#book/data', { viewport: { width: 360, height: 740 } }); await p.locator('button:text-is("Keep a copy of your work, or load one")').click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(150); check(await p.evaluate(() => { const b = document.querySelector('.rd-keep h3').getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight; }), '360 px: a button near the top leads to the panel'); const wide = await p.evaluate(() => { const m = document.querySelector('.rd-page'); return m.scrollWidth - m.clientWidth; }), low = await p.evaluate(targets, 44), sight = await p.evaluate(contrast); check(wide <= 0 && !low.length && !sight.bad.length && !sight.small.length, '360 px: the contents page fits', [wide, low, sight.bad, sight.small]);
    // A file brings the place; the start button and the list agree at once.
    text = await give(p, { 'ghost-work': 1, book: 'data', place: 'may.table', pages_read: [sections[0].id], code: [{ cell: id, code: ['# moved'] }] }); check((await record(p, 'ghost.course.v1')).b.data.s === 'may.table' && /your place/.test(text), 'the place of the file arrives', [text, await record(p, 'ghost.course.v1')]); check(/^Go on with/.test(await p.textContent('.rd-start')) && /You were last on 7\.2/.test(flat(await p.textContent('.rd-page'))) && /It is on: 7\.2 A table that guards itself\./.test(await says(p)), 'and the page shows it at once: where to go on, and where the code is', [await p.textContent('.rd-start'), await says(p)]);
    await p.goto(at.url + '#book/data/' + other.id); await title(p, other.title); await p.goto(at.url + '#book/data'); await p.waitForSelector('.rd-start'); text = await give(p, { 'ghost-work': 1, book: 'data', place: 'may.count' }); check(/Your place stays where it is here\. In the file it was 7\./.test(text), 'a place that is not taken is named', text);
    await p.keyboard.press('Escape'); await gone(p); await p.context().close(); p = await open('#book/data'); await give(p, { 'ghost-work': 1, book: 'data', place: 'may.table' }); await p.keyboard.press('Escape'); await gone(p); await line(p, 'book data'); check(await title(p, sec.title), '`book data` opens it'); await p.context().close();
  });

  // The dates of the file are those of the page.
  await scene(async () => {
    let p, q, got, e, text;
    p = await open(STEP, { timezoneId: 'America/Chicago', store: store('# x', { t: Date.UTC(2026, 11, 6, 1, 30), p: pass('# y', Date.UTC(2026, 11, 6, 1, 30, 3, 492)) }) }); await p.clock.setFixedTime(new Date('2026-12-11T01:30:00Z')); got = await take(p); check(got.name === 'my-work-data-2026-12-10.json' && got.json.steps_passed[0].first_passed === '2026-12-05T19:30:03.492-06:00' && got.json.saved.startsWith('2026-12-10T19:30:00') && /You passed this step on 5 December 2026/.test(await said(p)), 'in the evening in Chicago: the same day in the name, in the file and on the page', [got.name, got.json.steps_passed[0], await said(p)]);
    const once = await raw(p); text = await give(p, got.text); check(/nothing in this file that is not here already/.test(text) && await raw(p) === once, 'and they come back to the millisecond', text); await p.context().close();
  });

  // A file that somebody made to freeze the page: the time grows with the length, not with its square.
  await scene(async () => {
    let p, q, got, e, text;
    p = await open('#book/data'); const huge = { 'ghost-work': 1, book: 'data', code: Array.from({ length: 20000 }, (_, i) => ({ cell: 'a.b/c' + i, code: ['x'] })) }; let t0 = Date.now(); text = await give(p, huge); const load = Date.now() - t0; t0 = Date.now(); await p.goto(at.url + STEP); await area(p).waitFor(); /* or Firefox may reload the page before */ await p.reload(); await shown(p); const reload = Date.now() - t0; t0 = Date.now(); await area(p).fill('# mine'); await p.waitForFunction((k) => localStorage.getItem(k).includes('# mine'), KEY, { timeout: 30000 }); const save = Date.now() - t0;
    check(/code for 20000 cells/.test(text) && load < 6000 && reload < 6000 && save < 3000, '20,000 invented cells: loaded, opened again and saved in seconds', { load, reload, save, text: text.slice(0, 100) }); console.log(`     20,000 cells: loaded in ${load} ms, page opened in ${reload} ms, saved ${save} ms after the key`); await p.context().close();
  });

  // `reset` names what goes and what stays; the menus do not say "all".
  await scene(async () => {
    let p, q, got, e, text;
    p = await visit({ at, store: { ...store('SELECT 18;'), 'ghost.course.v1': { v: 1, last: 'data', b: { data: { s: 'may.table', y: 0, r: ['may.table'], c: [], m: ['may.table'] } } } } }); await line(p, 'reset'); check(/Your place in the books, the pages read, checkpoints, bookmarks and the words you looked up go too\./.test(flat(await screen(p))), '`reset` names what goes of the books', (await screen(p)).slice(-700)); await line(p, 'no'); await clearScreen(p); await line(p, 'help'); check(!/Wipe all saved/.test(flat(await screen(p))) && /Wipe your saved progress \(asks to confirm\)\. The code you typed in the books stays/.test(flat(await screen(p))), '`help` says what stays', (await screen(p)).slice(-900));
    check((await palette(p, 'reset')).some((x) => /not the code you typed in the books/.test(x)), 'and so does the palette'); await p.context().close();
  });
  await at.close();
});

await part('T21', 'a book under the name of another', async () => {
  const mixed = await bookSite({ all: true }); mixed.files.set('/books/book-sql.json', mixed.files.get('/books/book-python.json'));
  const p = await visit({ at: mixed, hash: '#book/sql/beg.printing' }); await p.waitForTimeout(1500);
  check(!await isOpen(p) || !/Putting words on the screen/.test(await p.locator('#reader').innerText()), 'the Python book does not open as the SQL book'); await p.context().close(); await mixed.close();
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

/* ---------- the book that is being written ---------- */
await part('WRITTEN', 'from the welcome page through every written chapter by the Next link, wide and dark, narrow and on paper', async () => {
  const real = await bookSite({ content: fileURLToPath(new URL('../src/content', import.meta.url)) });
  const some = only.filter((x) => x.startsWith('WRITTEN:')).map((x) => x.slice(8));
  for (const t of some) check(!!real.books[t], `WRITTEN:${t}: there is a book of that name`, Object.keys(real.books));
  for (const [t, b] of Object.entries(real.books)) {
  // A book in progress may have a gap between two written chapters: Next leads through it. A final book has none.
  const every = b.chapters.flatMap((c) => c.sections), written = every.filter((s) => s.blocks.length), secs = written.length ? every.slice(every.indexOf(written[0]), every.indexOf(written.at(-1)) + 1) : every;
  if (t === 'cpp') check(secs.length >= 48, 'chapters 1 to 5 are there', secs.length);
  if (some.length && !some.includes(t)) continue;
  if (b.final) check(written.length === every.length, `${t}: a final book has no empty page`, every.filter((s) => !s.blocks.length).map((s) => s.id));
  const words = JSON.parse(real.files.get(`/books/glossary-${t}.json`)).entries, have = new Set(words.map((e) => e.id)), early = new Set();
  if (!written.length && !some.length) continue;   // a book that is named is read, also while all its pages are empty
  for (const [width, theme] of [[1280, 'ghost'], [360, 'paper']]) {
    const p = await visit({ at: real, hash: `#book/${t}/${secs[0].id}`, store: { 'ghost.theme': theme }, viewport: { width, height: 800 } });
    const saved = () => p.evaluate(() => ({ ...localStorage }));
    await shown(p); const before = await saved();
    for (const [i, s] of secs.entries()) {
      const at = `${t} ${s.id} at ${width}`;
      if (!await title(p, s.title)) { check(false, `${at}: Next leads here`, await shown(p)); break; }
      passed++;
      await p.waitForFunction(() => !document.querySelector('.is-late'));
      check(/This section is not written yet\./.test(await p.textContent('.rd-page')) === !s.blocks.length, `${at}: an empty page says so, and no other does`);
      const wide = await p.evaluate(() => { const v = document.querySelector('.rd-page'); return [document.documentElement.scrollWidth - innerWidth, v.scrollWidth - v.clientWidth, ...[...v.querySelectorAll('pre, .rd-walk')].map((e) => e.scrollWidth - e.clientWidth)]; });
      check(wide.every((x) => x <= 1), `${at}: nothing scrolls sideways, code included`, wide);
      const widgets = s.blocks.filter((b) => b.t === 'w' || b.t === 'check');
      check(await p.locator('.rd-page .rd-w:not(.rd-keep)').count() === widgets.length, `${at}: every widget is drawn`);
      for (const [k, b] of widgets.entries()) {
        if (b.kind !== 'scene') continue;
        const next = p.locator('.rd-page .rd-w').nth(k).getByRole('button', { name: 'Next', exact: true });
        const cells = () => p.locator('.rd-page .rd-w').nth(k).evaluate((e) => [...e.querySelectorAll('.rd-layer.is-now .rd-c')].map((c) => [c.dataset.rK, c.getBoundingClientRect().width]));
        // Each place by itself, under its own name: a row of texts has long and short ones.
        let n = 1; const places = {}, keep = (xs) => xs.forEach(([k, x]) => (places[k] = places[k] || []).push(x)); keep(await cells());
        for (; n < 9 && await next.isEnabled(); n++) { await next.click(); keep(await cells()); }
        check(n === b.d.steps.length, `${at}: ${b.id} runs to its end`, n);
        // an empty place is as wide as three letters: 53 px, also with the whole-pixel fonts of Linux; less than a pixel is the font, not a label
        check(Object.values(places).every((xs) => Math.max(...xs) - Math.min(...xs) < 1), `${at}: the row in ${b.id} stands still, whatever labels it gets`, places);
      }
      for (const word of await p.locator('.rd-page a[role=button]').all()) {
        // The writers of a draft work side by side: a link may stand here before the entry of another chapter does. The reader says so, and no card comes.
        const id = await word.getAttribute('data-r-term');
        if (!b.final && !have.has(id)) {
          await p.evaluate(() => { document.querySelector('#sr-live').textContent = ''; }); await word.click();
          await p.waitForFunction(() => /not in the glossary yet/.test(document.querySelector('#sr-live').textContent)); check(await p.locator('.rd-card').count() === 0, `${at}: no card for ${id}, which is not written yet`);
          if (!early.has(id)) { early.add(id); console.log(`  ${t}: ${s.id} links to ${id}, which has no entry yet`); }
          continue;
        }
        await word.click(); check(await p.locator('.rd-card').count() === 1, `${at}: a card for ${await word.innerText()}`); await p.keyboard.press('Escape');
      }
      if (i < secs.length - 1) await p.locator('.rd-next a[data-r-next]').click();
    }
    const now = await saved(), changed = [...new Set([...Object.keys(before), ...Object.keys(now)])].filter((k) => before[k] !== now[k] && ![COURSES[t] ? 'ghost.course.v1' : 'ghost.book.v1', 'ghost.gloss.v1', 'ghost.achv.v1'].includes(k));
    check(!changed.length, `reading changes nothing but the records of the book, its words and the badges, at ${width}`, changed.map((k) => [k, before[k], now[k]]));
    await p.context().close();
  }
  // Its glossary: the whole list, and the page of every word.
  const p = await visit({ at: real, hash: '#glossary/' + t });
  await p.waitForSelector('.rd-words a');
  const links = await p.$$eval('.rd-words a', (l) => l.map((x) => x.getAttribute('href')));
  check(links.length === words.length, `${t}: the glossary lists every word`, [links.length, words.length]);
  for (const e of words) {
    await p.evaluate((h) => { location.hash = h; }, `#glossary/${t}/${e.id}`);
    if (!await title(p, e.term)) { check(false, `${t}: the page of ${e.id}`); break; }
    passed++;
    if (kind === 'firefox') await p.waitForTimeout(130);   // it takes 200 changes of the address in 10 s, and each word is two
  }
  await p.context().close();
  }
  await real.close();
});

/* ---------- the page as it ships ---------- */
await part('SHIPPED', 'the page as built: what a learner meets when the C++ book is open, and nothing of it when no book is', async () => {
  const list = JSON.parse(/\/\*@BOOKS_ON\*\/(.*?)\/\*@END_BOOKS_ON\*\//.exec(fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'))[1]);
  const miss = async (p) => { await app(p, (a) => a._replaceBuffer('x')); await p.keyboard.press('Control+Shift+Enter'); await idle(p); await p.waitForTimeout(60); };

  // No book is open: the same page with an empty list.
  const none = await bookSite({ shipped: true, on: [] });
  let p = await visit({ at: none, hash: '#book/cpp/' + BEG });
  await p.waitForTimeout(200);
  check(!await isOpen(p), 'none: an address does nothing');
  await line(p, 'book'); check(/Unknown command: book/.test(await screen(p)) && !await isOpen(p), 'none: `book` is no command');
  await clearScreen(p); await line(p, 'help'); check(!/glossary|\bbook\b/i.test(await screen(p)), 'none: help does not name it');
  await p.keyboard.type('boo'); await p.keyboard.press('Tab'); check(await app(p, (a) => a.inputBuffer) === 'boo', 'none: nor does Tab'); await app(p, (a) => a._replaceBuffer(''));
  check(!(await palette(p, 'book')).some((x) => /C\+\+ book|Open the glossary/.test(x)), 'none: nor the palette'); await p.keyboard.press('Escape');
  await line(p, 'start cpp');
  check(!await p.isVisible('#btn-book') && !/Read more/.test(await p.textContent('#active-question')), 'none: no button and no line');
  check(!await p.evaluate(() => !!window.__ghost.app._tryMetaCommand('book') || !!window.__ghost.app._tryMetaCommand('glossary x')), 'none: in a track the words are answers');
  for (let i = 0; i < 2; i++) await miss(p);
  check(!/`book`/.test(await screen(p)), 'none: no line after a second miss');
  check(!none.asked.some((x) => /book-reader|\/books\//.test(x)), 'none: and no file of it is asked for');
  await p.context().close(); await none.close();
  if (!list.includes('cpp')) return;

  // The C++ book is open, with the real files. A new learner first, then the first core question.
  const real = await bookSite({ shipped: true }), names = { python: 'Python', sql: 'SQL', javascript: 'JavaScript', rust: 'Rust', cuda: 'CUDA', hip: 'HIP' };
  p = await visit({ at: real, seed: false });
  await clearScreen(p); await line(p, 'help'); let text = flat(await screen(p));
  check(/book \[track\]/.test(text) && /A book for each language: `book \w+`, or `book \w+ 1\.4`\. Alone: where you stopped\. Esc comes back here/.test(text) && /glossary \[word\] What a word means, also `glossary \w+ index`\. Alone: the whole list/.test(text), 'open: help says what the two words do', text.slice(0, 600));
  for (const [part, whole] of [['boo', 'book '], ['gl', 'glossary ']]) { await p.keyboard.type(part); await p.keyboard.press('Tab'); check(await app(p, (a) => a.inputBuffer) === whole, 'open: Tab completes ' + whole); await app(p, (a) => a._replaceBuffer('')); }
  const rows = await palette(p, 'open the'); check(rows.some((x) => /Open the C\+\+ book/.test(x)) && rows.some((x) => /Open the glossary/.test(x)), 'open: the palette', rows); await p.keyboard.press('Escape');
  check(!real.asked.some((x) => /book-reader|\/books\//.test(x)), 'open: nothing of a book is loaded before it is opened', real.asked);
  for (const [t, name] of Object.entries(names)) {
    await clearScreen(p); await line(p, 'book ' + t); text = flat(await screen(p));
    if (list.includes(t)) { check(await isOpen(p), `open: the ${name} book`); await p.keyboard.press('Escape'); await gone(p); } else check(!await isOpen(p) && text.includes(`The ${name} book is not ready yet. Its lessons are above.`), 'R23: ' + name, text.slice(-200));
    await clearScreen(p); await line(p, 'glossary qqq'); check(/No word like that yet in the/.test(flat(await screen(p))), 'open: `glossary <word>` answers', await screen(p));
  }
  for (const t of list) { await clearScreen(p); await line(p, `glossary ${t} index`); const got = flat(await screen(p)); check(/Taught in/.test(got), `open: the example that help gives for \`glossary\` finds a word (${t})`, got); }
  await line(p, 'book'); check(await shown(p) === 'The C++ book' && /^0 of 60/.test(await p.textContent('.rd-sum')), 'open: `book` for a new learner is the contents');
  await p.keyboard.press('Escape'); await gone(p);
  await line(p, 'start cpp'); await line(p, 'start cpp beginner 1'); await idle(p);
  for (let i = 0; i < 3 && !/Read more/.test(await p.textContent('#active-question')); i++) await line(p, '');
  check(await p.isVisible('#btn-book') && /Read more: \d\.\d+ /.test(await p.textContent('#active-question')), 'open: the tier has the button and the line', await p.textContent('#active-question'));
  await p.context().close();
  p = await visit({ at: real }); await line(p, 'start cpp');
  const more = /Read more: (\d\.\d+ [^\n]+)/.exec(await p.textContent('#active-question'));
  check(more && await p.isVisible('#btn-book'), 'open: the button and the line on the card');
  await miss(p); const once = /Still stuck\?/.test(await screen(p)); await miss(p); text = flat(await screen(p));
  check(!once && more && text.includes(`Still stuck? \`book\` opens ${more[1].trim()}.`), 'open: the line after the second miss names the same section', [more && more[1], text.slice(-300)]);
  for (const back of [false, true]) {   // as the line says, with the refused answer still there
    if (back) await p.keyboard.press('Enter');
    const kept = await app(p, (a) => a.inputBuffer); await p.keyboard.type('book'); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
    check(await isOpen(p), 'open: `book` ' + (back ? 'on a line below' : 'right behind') + ' the refused answer opens it', await app(p, (a) => a.inputBuffer));
    if (await isOpen(p)) { await shown(p); await p.keyboard.press('Escape'); await gone(p); }
    check(await app(p, (a) => a.inputBuffer) === kept, 'open: and the answer comes back', await app(p, (a) => a.inputBuffer));
  }
  await app(p, (a) => a._replaceBuffer('')); await p.keyboard.type('int bay_cou');
  await p.click('#active-question .q-card a'); check(more && (await shown(p), await p.title()) === `${more[1].trim()}, C++ book`, 'open: the line opens that section', await p.title());
  await p.keyboard.press('Escape'); await gone(p); await p.keyboard.type('n');
  check(await app(p, (a) => a.inputBuffer) === 'int bay_coun' && await app(p, (a) => a.currentQ.id) === 'cpp_intro_01', 'open: Esc comes back to the question with the typed text');
  check(!(await p.evaluate(() => window.__csp)).length, 'open: the policy of the page stops nothing', await p.evaluate(() => window.__csp));
  await p.context().close();
  // Words of a locked track: the reason stands once, in a line of its own.
  const word = JSON.parse(fs.readFileSync(new URL('../books/glossary-cuda.json', import.meta.url), 'utf8')).entries.find((e) => e.q.length);
  p = await visit({ at: real, seed: false, hash: '#glossary/cuda/' + word.id }); await p.waitForSelector('.rd-page [data-r-qid]'); text = await p.textContent('.rd-page');
  const shut = await p.$$eval('.rd-page .rd-shut', (l) => l.map((x) => x.textContent)), ids = await p.$$eval('.rd-page [data-r-qid]', (l) => l.map((x) => x.textContent));
  check(shut.length === 1 && /^Locked for now: CUDA unlocks after [^()]* \(you are on [^()]*\)\. You can read on without it\.$/.test(shut[0]) && ids.every((x) => /^cuda_\w+ \(locked\)$/.test(x)) && !/\([^()]*\(/.test(text), 'R24: why a question is locked', [shut, ids]); await p.context().close();
  // A cold load of an address, and the second visit without a connection, with the real worker.
  p = await visit({ at: real, hash: '#book/cpp/' + BEG, serviceWorkers: 'allow' }); check(await shown(p) === 'What a variable is', 'open: an address');
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: WALL }).catch(() => p.reload()); await ready(p);
  await p.keyboard.press('Escape'); await gone(p); await p.reload(); await ready(p);
  await line(p, 'book'); await shown(p); await p.keyboard.press('Escape'); await gone(p); await line(p, 'glossary'); await p.waitForSelector('.rd-words a'); await p.waitForTimeout(500);
  await p.context().setOffline(true); await p.reload(); await ready(p);
  check(await p.waitForSelector('.rd-words a').then(() => true, () => false), 'open: offline, a reload comes back to the glossary');
  await p.keyboard.press('Escape'); await gone(p); await line(p, 'book cpp 6.8');
  check(await shown(p).then((x) => x.length > 3) && await p.locator('.rd-page .rd-w').count() > 0, 'open: the second visit works offline');
  await p.context().close();
  // A course that is still written: the learner meets neither its name nor its words, by any way in.
  for (const t of Object.keys(COURSES).filter((x) => !list.includes(x))) {
    const name = COURSES[t].title, from = real.asked.length; p = await visit({ at: real, hash: `#book/${t}` }); await p.waitForTimeout(200); check(!await isOpen(p), `the draft ${t}: its address opens nothing`);
    await p.evaluate((h) => { location.hash = h; }, `#glossary/${t}`); await p.waitForTimeout(200); check(!await isOpen(p), `the draft ${t}: nor that of its glossary`);
    check(!(await p.locator('body').innerText()).includes(name) && !new RegExp(`${name}|book ${t}`).test(flat(await screen(p))) && /always open: [\w ]+ \(`book/.test(flat(await screen(p))), `the draft ${t}: the home screen does not name it, nor does the greeting`, await screen(p));
    await clearScreen(p); await line(p, 'help'); await line(p, 'book ' + t); text = flat(await screen(p));
    check(!await isOpen(p) && !text.includes(name) && /Type `book`, `book cpp 1\.4`/.test(text) && !text.replace('GHOST> book ' + t, '').includes('book ' + t), `the draft ${t}: help and the command do not know it`, text.slice(-300));
    check(!(await palette(p, 'open the')).some((x) => x.includes(COURSES[t].label + ' book')), `the draft ${t}: nor does the palette`); await p.keyboard.press('Escape');
    check(!real.asked.slice(from).some((x) => x.includes(t)), `the draft ${t}: no file of it is asked for`, real.asked.slice(from)); await p.context().close();
  }
  // The page gives the names of the books and languages. A page that was open before the release gives none, and the reader has those of its books:
  // the seven and `data`, for a later course is in no such page.
  const later = Object.keys(COURSES).filter((t) => t !== 'data');
  const called = { ...names, cpp: 'C++', ...Object.fromEntries(Object.entries(COURSES).map(([t, c]) => [t, c.label])) };
  for (const old of [false, true]) for (const t of old ? ['cpp', 'javascript', 'data'] : list) {
    const say = called[t], code = COURSES[t] ? COURSES[t].langs[0] : t, lang = called[code];
    p = await visit({ at: real }); if (old) await app(p, (a, g, later) => { const h = g.BookHost.host; g.BookHost.host = function () { const { label, ...o } = h.call(this); return { ...o, glossaries: o.glossaries.filter((x) => !later.includes(x)) }; }; }, later);
    const book = JSON.parse(fs.readFileSync(new URL(`../books/book-${t}.json`, import.meta.url), 'utf8')), sec = book.chapters.flatMap((c) => c.sections).find((s) => s.blocks.some((b) => b.t === 'w' && b.kind === 'cell' && (b.lang || t) === code));
    await line(p, `book ${t} ${sec.id}`); await title(p, sec.title);
    check((await p.title()).endsWith(`, ${say} book`) && (await p.$$eval('.rd-w .rd-tag', (l) => l.map((x) => x.textContent))).includes(lang), `the names: the ${say} book${old ? ' in an older page' : ''}`, [await p.title(), await p.$$eval('.rd-w .rd-tag', (l) => l.map((x) => x.textContent))]);
    await p.evaluate((h) => { location.hash = h; }, '#glossary/' + t); await p.waitForSelector('.rd-toc select');
    check(await p.title() === say + ' glossary' && await p.textContent('.rd-page h1') === say + ' glossary' && await p.$eval('.rd-toc select', (s) => s.selectedOptions[0].textContent) === say, `the names: the ${say} glossary${old ? ' in an older page' : ''}`, await p.title());
    if (old) check((await p.$$eval('.rd-toc select option', (l) => l.map((o) => o.textContent))).sort().join() === list.filter((x) => !later.includes(x)).map((x) => called[x]).sort().join(), `the names: the menu of the glossaries in an older page, from ${say}`, await p.$$eval('.rd-toc select option', (l) => l.map((o) => o.textContent)));
    await p.context().close();
  }
  // A course, with its real files: by the link of the home screen, there again after a reload, and without a connection after this one visit.
  for (const t of list.filter((x) => COURSES[x])) {
    const course = JSON.parse(fs.readFileSync(new URL(`../books/book-${t}.json`, import.meta.url), 'utf8')), all = course.chapters.flatMap((c) => c.sections), last = all[all.length - 1];
    p = await visit({ at: real, serviceWorkers: 'allow' }); const code = await app(p, (a) => a.state.exportCode()); await p.evaluate(() => navigator.serviceWorker.ready);
    await p.click(`#active-question a[href="#book/${t}"]`); check(await shown(p) === course.title && (await p.textContent('.rd-sum')) === `0 of ${all.length} pages read`, 'the course: the home screen opens it', await p.textContent('.rd-sum'));
    await p.keyboard.press('Escape'); await gone(p); await line(p, `book ${t} 1.1`); await p.click('.rd-next a[data-r-next]'); await title(p, all[1].title); await p.waitForTimeout(700);
    await p.context().setOffline(true); await p.reload(); await ready(p); check(await title(p, all[1].title) && (await p.textContent('.rd-sum')) === `1 of ${all.length} pages read`, 'the course: the page and the record are there after a reload without a connection', await p.textContent('.rd-sum'));
    check((await record(p, 'ghost.course.v1')).b[t].r.join() === all[0].id && await record(p) === null && await app(p, (a) => a.state.exportCode()) === code, 'the course: the record of the seven books and the share code know nothing of it');
    await p.keyboard.press('Escape'); await gone(p); await line(p, `book ${t} ${last.id}`); check(await title(p, last.title), 'the course: its last page, too, without a connection', await shown(p)); await p.context().close();
  }
  await real.close();
});

check(!errors.length, 'no page errors', errors);
await browser.close(); await site.close(); await begSite.close(); await widgets.close();
console.log(failed ? `\n${failed} of ${failed + passed} checks failed` : `\nREADER OK: ${passed} checks`);
process.exit(failed ? 1 : 0);
