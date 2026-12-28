/**
 * Engine / terminal regression checks, run in headless Chrome against the
 * built site. Covers the v4.1 Phase 1 fixes:
 *
 *   terminal   caret after a wrong answer and after Ctrl+C, Ctrl+C-with-selection
 *              copies, input ignored while grading, emoji / CJK editing,
 *              Shift+Tab and Esc-Tab leave the terminal
 *   SQL        multi-statement submissions, runaway-query cap + recovery
 *   JS         execution cap, grader cannot be forged from learner code,
 *              token-aware `forbidden` check
 *   Python     Ctrl+C during load is not a failure, js.postMessage cannot
 *              forge a result, builtins reset between runs
 *   state      imported activity cannot inject markup (stored XSS)
 *   promotion  no answer key is a meta-command; `rank` arguments are checked,
 *              work inside a track and never grade; `rank` reprints at the
 *              current width and forgets the record on import; a hint seen
 *              in a question preview is logged
 *   panels     SQL grade object unchanged; the result panel shows only the
 *              learner's rows; one screen-reader message per grade
 *   learning   (v4.2) hint ladder steps and falls back to the old hint;
 *              the ledger records attempts / misses / first try and
 *              survives a throwing localStorage; spaced review queues
 *              misses, comes due after 6 graded submits or the next day,
 *              re-grades without touching completion or the promotion
 *              record; topics radar and list match the ledger and animate
 *              in full motion only; achievements are earned once, ride in
 *              the grade's single sr-live message, and the award API and
 *              registry work; reset / import behaviour of the new keys;
 *              new commands are meta-commands only with known arguments,
 *              in help and in the palette; mobile sheet and due badge
 *   practice   (v4.2) sprint: 5 distinct unlocked items, graded by the normal
 *              path, wall-clock timer (patched Date.now), skip, result card,
 *              board order, Esc / Abandon / exit / Ctrl+C never save; daily:
 *              date-seeded pick frozen once shown, credit across midnight,
 *              expired and clock-moved-back drills, 7-day streak, heat map,
 *              panel rollover; junk and throwing storage; scratch runs SQL
 *              and JS through the preview path without touching progress,
 *              Rust explained; debrief on exit / `debrief`, one sr message,
 *              Save image is a PNG download; reset / import / export of
 *              ghost.sprint.v1 and ghost.daily.v1; motion levels, 11px floor,
 *              mobile mode bar and sheets; a tier crossing mid-sprint, closed
 *              tracks, ledger kept on cleared items, scratch SQL from the seed,
 *              Python scratch; new words in the meta-command check
 *   review fixes (v4.2) hints / practice grades on items cleared before
 *              leave the promotion record and first-clear ledger alone; a
 *              daily pick outside the unlocked pool (after an import) is made
 *              again; track names checked against TRACKS and a sprint never
 *              recurses; zero-completion reset prompt; debrief + start in
 *              one sr message; last-hint announcement; `concepts` on a
 *              lower-tier item; hint wording and concept pointers; due-cell
 *              focus ring; hint step at 768 / 390; Close in a mobile sheet
 *              keeps focus; phone-width lines wrap at words; topic names at 1024
 *   share      (v4.2) GT1 share code: CRC-32 check value, layout and bit
 *              order, round trip; truncated, extended, mistyped, re-signed
 *              (version / count / question set / track) and non-canonical
 *              codes refused with messages that never repeat the input;
 *              `share` prints and copies (typed and via Ctrl+K), one sr
 *              message, help / palette / Tab, not a meta-command in a track;
 *              `import <code>` and the import> prompt, same side effects as
 *              JSON import, bad codes change nothing; JSON import still strict
 *   first frame (v4.2) theme-boot.js puts the stored theme / motion / glow
 *              on <html> before <body> exists; junk and throwing storage
 *   reveal     (v4.3) `reveal` on rust / cpp / cuda: refused before 3 graded
 *              misses (blank submits do not count) and in a sprint, prints
 *              the canonical key and a why, records hint level 3, one sr
 *              message, buffer never filled, REVEAL button, help / palette /
 *              Tab, count reset on exit, a clear after it still counts
 *   v4.3.1     E1-1 the SQL schema panel / mobile Schema tab show only in the
 *              SQL track and SQL scratch, insertAtCaret refuses elsewhere;
 *              E1-9 ghost.progress.mirror.v1 is validated on read (junk
 *              keys cannot push cpp out; localStorage wins over a failed
 *              write's memory copy), a v4.2-shaped state (no cpp / cuda
 *              keys) and a corrupt state are restored on reload, a stale
 *              v4.3.0-shaped state (cpp key present, newer qid missing) is
 *              restored when the ledger of the same lineage holds it with
 *              c:1, a v4.3.0-shaped reset or import (ledger cleared) and a
 *              v4.3.1 reset or import (GT1, JSON, legacy 47-char) are never
 *              undone, and their ledger items never come back; E1-5 a
 *              storage write from another tab (stale v4.2 and v4.3.0
 *              writers, ledger-only write, v4.3.0 and v4.3.1 resets) reloads
 *              progress and keeps the input line and active track, and
 *              controllerchange shows the reload banner only when a prior
 *              worker (controller, or an active registration after a hard
 *              reload) is replaced by another build (a worker with another
 *              URL, or a precached page with another script hash; never on
 *              first install or on a page that is already current),
 *              announced once, Reload / Dismiss / Esc, no auto-reload
 *   v4.4.0     hygiene: E3-4 sql_exp_03 / sql_mas_01 enforce their technique
 *              (qa accepts and rejects through SqlEngine, parity vectors with
 *              tests/qa_harness.py); NEW-2 after a failed ledger write in
 *              this tab, a v4.3.0-shaped reset in another tab is not undone
 *              (the mirror's ledger proof reads localStorage first); NEW-1
 *              double-stale keeps kept completions (documented: their ledger
 *              items are not filled back), and a v4.3.0-shaped import that
 *              keeps some qids never gets pre-import ledger items back
 *   page       no CSP violations, service worker precaches versioned URLs
 *              (theme-boot.js included) and serves the app offline, with
 *              theme-boot.js applied before <body> on the offline reload
 *
 *   page rows  (v5.0) tests/page_rows.mjs: what the pre-release test found, on the page as served
 *
 * Usage (same as answer_keys.mjs):
 *   PLAYWRIGHT_MODULE=/path/to/playwright/index.js node tests/engine_regress.mjs http://127.0.0.1:8771/
 * Set SKIP_PYTHON=1 to skip the checks that download Pyodide.
 */
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { begSeed, fixtureBundle, openBeginner } from './lib/beg_seed.mjs';
import { pageRows } from './page_rows.mjs';

const pageUrl = process.argv[2] || 'http://127.0.0.1:8765/';
// HIP-SPEC 7.2 / section 8: the Checkpoint B switch. Once tests/hip_bank.json
// says the hip bank is final (or HIP_BANK_FINAL=1 for one run), a row that
// waits for the full hip bank fails instead of printing a note.
const HIP_FINAL = (() => {
  if (process.env.HIP_BANK_FINAL === '1') return true;
  const file = new URL('./hip_bank.json', import.meta.url);
  if (!fs.existsSync(file)) return false;
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!data || typeof data.final !== 'boolean') { console.error('tests/hip_bank.json: needs a boolean `final`'); process.exit(1); }
  return data.final;
})();
const modPath = process.env.PLAYWRIGHT_MODULE || 'playwright';
const pw = await import(path.isAbsolute(modPath) ? pathToFileURL(modPath).href : modPath);
const chromium = (pw.chromium) || (pw.default && pw.default.chromium);
if (!chromium) { console.error('playwright chromium export not found'); process.exit(1); }

const launchOpts = { headless: true, args: ['--disable-dev-shm-usage'] };
if (process.env.CHROME_PATH) launchOpts.executablePath = process.env.CHROME_PATH;
const browser = await chromium.launch(launchOpts);
// v5.0 E92: a context in which every beginner tier is passed, for the rows about
// core questions. A row about a new learner opens its own with browser.newContext.
const newContext = async (opts) => {
  const c = await browser.newContext(opts);
  await c.addInitScript(begSeed);
  return c;
};
const context = await newContext({ viewport: { width: 1280, height: 800 } });
const origin = new URL(pageUrl).origin;
try { await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin }); } catch (_) {}
await context.addInitScript(() => {
  window.__cspViolations = [];
  document.addEventListener('securitypolicyviolation', (e) => {
    window.__cspViolations.push(e.violatedDirective + ' ' + e.blockedURI);
  });
  // v4.2: <html> attributes at the moment <body> first exists (theme-boot.js).
  window.__firstFrame = null;
  new MutationObserver((ml, mo) => {
    if (document.body && !window.__firstFrame) {
      window.__firstFrame = { theme: document.documentElement.getAttribute('data-theme'), motion: document.documentElement.getAttribute('data-motion') };
      mo.disconnect();
    }
  }).observe(document, { childList: true, subtree: true });
});
const page = await context.newPage();
const pageErrors = [];
page.on('pageerror', (e) => {
  pageErrors.push(e.message);
  if (process.env.DEBUG_ERRORS) console.log('   [pageerror] ' + e.message + ' | ' + String(e.stack || '').split('\n').slice(0, 5).join(' <- '));
});

await page.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
await page.waitForFunction(() => window.__ghost && window.__ghost.app, { timeout: 20000 });
await page.waitForFunction(() => window.__ghost.app.sql.ready || window.__ghost.app.sql.failed, { timeout: 20000 });

let failed = 0;
// Fix round (persistence n1): every row whose label ends in a bracketed
// note ("[needs hip questions]", "[... waits for hip questions ...]") ran
// in part only; they are all listed at the end, so a skip (such as v4.5
// R1/R3 on a build with no HIP questions) is never silent.
const waitingAll = [];
function report(label, fails) {
  const wm = /\[([^\[\]]+)\]\s*$/.exec(label);
  if (wm) {
    const id = (/^(?:v[\d.]+ )?([^\s:]+)/.exec(label) || [])[1] || label.slice(0, 20);
    waitingAll.push(id + ' (' + wm[1] + ')');
  }
  if (!fails.length) { console.log(`PASS  ${label}`); return; }
  failed += fails.length;
  console.log(`FAIL  ${label} (${fails.length})`);
  fails.slice(0, 12).forEach((f) => console.log('      ' + f));
}

// Shared in-page helpers.
await page.evaluate(() => {
  window.__t = {
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    async idle(app, ms = 15000) {
      const t0 = Date.now();
      while (app._busy && Date.now() - t0 < ms) await new Promise((r) => setTimeout(r, 20));
    },
    async enterTrack(track) {
      const { app } = window.__ghost;
      if (app.mode === 'TRACK') { app.onData('\x03'); await this.idle(app); }
      if (app._runBusy) await app._runBusy('', (seq) => app.cmdStart(track, seq));
      else await app.cmdStart(track);   // pre-v4.1 builds (baseline comparison)
      await this.idle(app);
      return app;
    },
    type(app, text) { app.onData(text); },
    async screen(app) {
      await new Promise((r) => app.term.write('', r));   // let xterm parse pending writes
      const b = app.term.buffer.active;
      const out = [];
      for (let i = 0; i < b.length; i++) { const l = b.getLine(i); if (l) out.push(l.translateToString(true)); }
      return out.join('\n');
    },
    clear(app) { app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput(); },
  };
});

// ---------------------------------------------------------------- terminal
report('terminal: caret after a wrong answer, typing appends', await page.evaluate(async () => {
  const fails = [];
  const app = await window.__t.enterTrack('sql');
  if (app.mode !== 'TRACK' || !app.currentQ) return ['could not enter the SQL track'];
  window.__t.clear(app);
  window.__t.type(app, 'SELECT 1 AS nope');
  await app.doSubmit();
  await window.__t.idle(app);
  if (app.inputBuffer !== 'SELECT 1 AS nope') fails.push('buffer not preserved: ' + JSON.stringify(app.inputBuffer));
  if (app.cursorPos !== app.inputBuffer.length) fails.push('caret at ' + app.cursorPos + ', expected ' + app.inputBuffer.length);
  window.__t.type(app, 'X');
  if (!app.inputBuffer.endsWith('nopeX')) fails.push('typing after a wrong answer gave ' + JSON.stringify(app.inputBuffer));
  window.__t.clear(app);
  return fails;
}));

report('terminal: input ignored while grading; Ctrl+C aborts and keeps the caret at the end', await page.evaluate(async () => {
  const fails = [];
  const app = await window.__t.enterTrack('javascript');
  if (app.mode !== 'TRACK') return ['could not enter the JS track'];
  window.__t.clear(app);
  const code = 'while (true) {}';
  window.__t.type(app, code);
  const pending = app.doSubmit();
  await window.__t.sleep(150);
  if (!app._busy) fails.push('not busy during grading');
  app.onData('exit\r');                // must be ignored
  app.onData('\x1b[D');                // arrow keys ignored too
  if (app.mode !== 'TRACK') fails.push('`exit` typed mid-grade left the track');
  const t0 = Date.now();
  app.onData('\x03');
  await pending;
  if (Date.now() - t0 > 1500) fails.push('Ctrl+C took ' + (Date.now() - t0) + 'ms');
  if (app._busy) fails.push('still busy after Ctrl+C');
  if (app.mode !== 'TRACK') fails.push('Ctrl+C during a grade left the track');
  if (app.inputBuffer !== code) fails.push('buffer after abort: ' + JSON.stringify(app.inputBuffer));
  if (app.cursorPos !== code.length) fails.push('caret after abort at ' + app.cursorPos);
  window.__t.clear(app);
  return fails;
}));

report('terminal: emoji / CJK editing never splits a surrogate pair', await page.evaluate(async () => {
  const fails = [];
  const app = await window.__t.enterTrack('javascript');
  window.__t.clear(app);
  app.onData('a\u{1F600}b');
  if (app.inputBuffer !== 'a\u{1F600}b') fails.push('insert gave ' + JSON.stringify(app.inputBuffer));
  app.onData('\x1b[D');                // left over b
  app.onData('\x1b[D');                // left over the emoji (2 UTF-16 units)
  if (app.cursorPos !== 1) fails.push('caret after two lefts = ' + app.cursorPos + ' (expected 1)');
  app.onData('\x1b[C');                // right over the emoji
  app.onData('\x7f');                  // backspace deletes the whole emoji
  if (app.inputBuffer !== 'ab') fails.push('backspace gave ' + JSON.stringify(app.inputBuffer));
  if (/[\uD800-\uDFFF]/.test(app.inputBuffer)) fails.push('lone surrogate left in the buffer');
  app.onData('\x1b[D');
  app.onData('\x1b[3~');               // forward delete
  // Wide glyphs: each CJK char takes two cells.
  window.__t.clear(app);
  app.onData('中文');
  const col = app._physCol(app.inputBuffer.length);
  const expect = app.prompt.length + 4 + 1;
  if (col !== expect) fails.push('caret column after 2 CJK chars = ' + col + ', expected ' + expect);
  // A line of wide glyphs that wraps: row math must match xterm's buffer.
  window.__t.clear(app);
  const cols = app.term.cols;
  app.onData('中'.repeat(Math.ceil(cols / 2) + 2));
  await window.__t.sleep(50);
  const buf = app.term.buffer.active;
  const xtermRow = buf.cursorY;
  const promptRow = xtermRow - app.renderCursorRow;
  const line = buf.getLine(promptRow + buf.viewportY);
  if (!line || !line.translateToString(true).startsWith(app.prompt.trim())) {
    fails.push('after a wrapped wide line the prompt row is off (renderCursorRow=' + app.renderCursorRow + ')');
  }
  window.__t.clear(app);
  return fails;
}));

{
  // Ctrl+C with a selection copies and does not exit the track.
  await page.evaluate(async () => { await window.__t.enterTrack('sql'); window.__t.clear(window.__ghost.app); });
  await page.focus('.xterm-helper-textarea');
  const sel = await page.evaluate(() => {
    const { app } = window.__ghost;
    app.term.selectAll();
    return app.term.getSelection().length;
  });
  await page.keyboard.press('Control+c');
  await page.waitForTimeout(100);
  const res = await page.evaluate(async () => {
    const { app } = window.__ghost;
    let clip = null;
    try { clip = await navigator.clipboard.readText(); } catch (e) { clip = 'ERR ' + e.message; }
    return { mode: app.mode, clipLen: clip ? clip.length : 0, clip: String(clip).slice(0, 40) };
  });
  const fails = [];
  if (!sel) fails.push('test setup: nothing selected');
  if (res.mode !== 'TRACK') fails.push('Ctrl+C with a selection left the track (mode ' + res.mode + ')');
  if (!res.clipLen || String(res.clip).startsWith('ERR')) fails.push('clipboard not written: ' + res.clip);
  report('terminal: Ctrl+C with a selection copies instead of exiting', fails);
}

{
  // Shift+Tab, and Esc then Tab, move focus out of the terminal.
  const fails = [];
  await page.focus('.xterm-helper-textarea');
  await page.keyboard.press('Shift+Tab');
  let active = await page.evaluate(() => document.activeElement && document.activeElement.className);
  if (/xterm-helper-textarea/.test(active || '')) fails.push('Shift+Tab kept focus in the terminal');
  await page.focus('.xterm-helper-textarea');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Tab');
  active = await page.evaluate(() => document.activeElement && document.activeElement.className);
  if (/xterm-helper-textarea/.test(active || '')) fails.push('Esc then Tab kept focus in the terminal');
  await page.focus('.xterm-helper-textarea');
  const before = await page.evaluate(() => window.__ghost.app.inputBuffer);
  await page.keyboard.press('Tab');     // plain Tab still indents in TRACK mode
  const after = await page.evaluate(() => window.__ghost.app.inputBuffer);
  if (after !== before + '    ') fails.push('plain Tab no longer indents: ' + JSON.stringify(after));
  await page.evaluate(() => window.__t.clear(window.__ghost.app));
  report('a11y: Shift+Tab and Esc-Tab leave the terminal; Tab still indents', fails);
}

{
  // xterm 6: Alt+Arrow arrives as ESC[1;3D/C (5.5 rewrote it to the Ctrl
  // form), the wheel goes through VS Code's scrollable element, and touch
  // drags are scrolled by the page (xterm.js #5489). Mobile must still
  // scroll the scrollback and a tap must still focus the terminal.
  const fails = [];
  await page.evaluate(async () => { await window.__t.enterTrack('sql'); window.__t.clear(window.__ghost.app); window.__ghost.app.onData('abcd'); });
  await page.focus('.xterm-helper-textarea');
  const caret = [];
  for (const k of ['Alt+ArrowLeft', 'Control+ArrowLeft', 'Alt+ArrowRight']) {
    await page.keyboard.press(k);
    caret.push(await page.evaluate(() => window.__ghost.app.cursorPos));
  }
  if (caret.join(',') !== '3,2,3') fails.push('Alt/Ctrl+Arrow caret positions ' + caret.join(',') + ', expected 3,2,3');
  await page.evaluate(async () => {
    const { app } = window.__ghost; window.__t.clear(app);
    for (let i = 0; i < 150; i++) app.term.write('scrollback ' + i + '\r\n');
    await new Promise((r) => app.term.write('', r));
    app.term.scrollToBottom();
  });
  const tbox = await page.locator('#terminal').boundingBox();
  await page.mouse.move(tbox.x + tbox.width / 2, tbox.y + tbox.height / 2);
  const w0 = await page.evaluate(() => window.__ghost.app.term.buffer.active.viewportY);
  await page.mouse.wheel(0, -100);
  await page.waitForTimeout(300);
  const w1 = await page.evaluate(() => window.__ghost.app.term.buffer.active.viewportY);
  if (w0 - w1 < 3) fails.push('one wheel notch scrolled ' + (w0 - w1) + ' rows (5.5: 4-5)');
  await page.evaluate(() => { const { app } = window.__ghost; app.term.clear(); app.term.scrollToBottom(); window.__t.clear(app); });

  const mctx = await newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
  const mp = await mctx.newPage();
  const mErrors = [];
  mp.on('pageerror', (e) => mErrors.push(e.message));
  await mp.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await mp.waitForFunction(() => window.__ghost && window.__ghost.app && (window.__ghost.app.sql.ready || window.__ghost.app.sql.failed), { timeout: 20000 });
  await mp.evaluate(async () => {
    const t = window.__ghost.app.term;
    for (let i = 0; i < 150; i++) t.write('scrollback ' + i + '\r\n');
    await new Promise((r) => t.write('', r));
    t.scrollToBottom();
    // Was each touchmove cancelled? (window bubble phase runs after xterm's.)
    window.__moves = [];
    window.addEventListener('touchmove', (e) => window.__moves.push(e.defaultPrevented), { passive: true });
  });
  const cdp = await mctx.newCDPSession(mp);
  const mbox = await mp.locator('#terminal').boundingBox();
  const vy = () => mp.evaluate(() => window.__ghost.app.term.buffer.active.viewportY);
  const drag = async (y0, dy) => {
    const x = mbox.x + mbox.width / 2; let y = y0;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 0; i < 12; i++) {
      y += dy / 12;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
      await mp.waitForTimeout(16);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await mp.waitForTimeout(250);
  };
  const t0 = await vy();
  await drag(mbox.y + mbox.height * 0.3, 240);
  const t1 = await vy();
  const downMoves = await mp.evaluate(() => window.__moves.splice(0));
  await drag(mbox.y + mbox.height * 0.7, -240);
  const t2 = await vy();
  const upMoves = await mp.evaluate(() => window.__moves.splice(0));
  // 5.5 moved 11 rows for this 240px drag. Above 14 means two scrollers
  // (e.g. an xterm release with the upstream fix plus the page's shim).
  if (t0 - t1 < 6 || t0 - t1 > 14) fails.push('touch drag down scrolled back ' + (t0 - t1) + ' rows (5.5: 11)');
  if (t2 - t1 < 6 || t2 - t1 > 14) fails.push('touch drag up scrolled forward ' + (t2 - t1) + ' rows (5.5: 11)');
  // Like 5.5, every move is cancelled while the scrollback can still move
  // that way; the up drag ends back at the bottom, so only its first move
  // is certain to be cancelled.
  if (!downMoves.length || downMoves.some((p) => !p)) fails.push('touchmove not cancelled while scrolling back: ' + downMoves.map(Number).join(''));
  if (!upMoves.length || !upMoves[0]) fails.push('first touchmove of the drag forward not cancelled: ' + upMoves.map(Number).join(''));
  await mp.evaluate(() => window.__ghost.app.term.scrollToBottom());
  await drag(mbox.y + mbox.height * 0.7, -120);   // already at the bottom: the page gets it
  const atEnd = await mp.evaluate(() => window.__moves.splice(0));
  if (atEnd.some((p) => p)) fails.push('touchmove cancelled at the end of the scrollback: ' + atEnd.map(Number).join(''));
  await mp.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
  await mp.tap('#terminal', { position: { x: 100, y: 200 } });
  await mp.waitForTimeout(150);
  const focused = await mp.evaluate(() => document.activeElement && document.activeElement.className);
  if (!/xterm-helper-textarea/.test(focused || '')) fails.push('a tap did not focus the terminal (' + focused + ')');
  mErrors.forEach((e) => fails.push('mobile page error: ' + e));
  await mctx.close();
  report('terminal: Alt/Ctrl+Arrow, wheel and mobile touch drags scroll; a tap focuses', fails);
}

report('terminal: Run / meta-commands render through the UI on every track', await page.evaluate(async () => {
  const fails = [];
  const t = window.__t;
  let app = await t.enterTrack('sql');
  app.term.clear();
  for (const cmd of ['tables', 'describe customers', 'peek customers']) {
    t.clear(app); t.type(app, cmd); app._onEnter(); await t.idle(app);
  }
  t.clear(app); t.type(app, 'SELECT 1 AS a; SELECT 2 AS b'); await app.doRun(); await t.idle(app);
  let scr = await t.screen(app);
  for (const want of ['TABLES', 'TABLE CUSTOMERS', 'PEEK CUSTOMERS', 'result set 2 of 2']) {
    if (scr.indexOf(want) === -1) fails.push('sql screen is missing ' + JSON.stringify(want));
  }
  if (app.inputBuffer !== 'SELECT 1 AS a; SELECT 2 AS b' || app.cursorPos !== app.inputBuffer.length) {
    fails.push('Run did not keep the buffer + caret: ' + JSON.stringify([app.inputBuffer, app.cursorPos]));
  }
  t.clear(app);
  app = await t.enterTrack('javascript');
  app.term.clear();
  t.clear(app); t.type(app, 'console.log("hi-from-js")'); await app.doRun(); await t.idle(app);
  scr = await t.screen(app);
  if (scr.indexOf('hi-from-js') === -1) fails.push('JS Run output missing');
  t.clear(app);
  t.type(app, 'hint'); app._onEnter(); await t.idle(app);
  if (app.cursorPos !== app.inputBuffer.length) fails.push('caret after hint');
  return fails;
}));

// --------------------------------------------------------------------- SQL
report('SQL: one result set per submission; trailing ; and comments still fine', await page.evaluate(async () => {
  const { app, QUESTIONS } = window.__ghost;
  const fails = [];
  const q = QUESTIONS.sql.introductory[0];
  const two = await app.sql.evaluate(q.expected_query.replace(/;?\s*$/, '') + '; SELECT name FROM customers;', q);
  if (two.ok) fails.push('two SELECTs were accepted');
  else if (!/single statement/.test(two.detail)) fails.push('message: ' + two.detail);
  const trailing = await app.sql.evaluate(q.expected_query.replace(/;?\s*$/, '') + ' ;  -- done\n', q);
  if (!trailing.ok) fails.push('trailing semicolon + comment rejected: ' + trailing.detail);
  const pv = await app.sql.preview('SELECT 1 AS a; SELECT 2 AS b');
  if (!pv.sets || pv.sets.length !== 2) fails.push('preview did not return both result sets');
  return fails;
}));

report('SQL: runaway query is stopped and the engine recovers', await page.evaluate(async () => {
  const { app, QUESTIONS } = window.__ghost;
  const fails = [];
  const q = QUESTIONS.sql.introductory[0];
  const t0 = Date.now();
  const r = await app.sql.evaluate('WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM c) SELECT count(*) FROM c', q);
  const took = Date.now() - t0;
  if (r.ok) fails.push('runaway query passed');
  if (!/stopped after/.test(r.detail || '')) fails.push('detail: ' + r.detail);
  if (took > 9000) fails.push('cap took ' + took + 'ms');
  const again = await app.sql.evaluate(q.expected_query, q);
  if (!again.ok) fails.push('engine did not recover: ' + again.detail);
  // Ctrl+C path: abort an in-flight runaway query.
  const p = app.sql.evaluate('WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM c) SELECT count(*) FROM c', q);
  await new Promise((res) => setTimeout(res, 200));
  app.sql.abort();
  const ab = await p;
  if (!ab.aborted) fails.push('sql.abort() did not abort: ' + JSON.stringify(ab));
  const after = await app.sql.evaluate(q.expected_query, q);
  if (!after.ok) fails.push('engine did not recover after abort: ' + after.detail);
  const d = await app.sql.describeTable('customers');
  if (!d.columns || !d.columns.length) fails.push('describe customers failed: ' + JSON.stringify(d));
  const bad = await app.sql.describeTable('nope; DROP TABLE x');
  if (!bad.error) fails.push('describe accepted a bogus table name');
  return fails;
}));

// ---------------------------------------------------------------------- JS
report('JS: execution cap ~3s', await page.evaluate(async () => {
  const { app } = window.__ghost;
  const q = { id: 'cap', setup: '', assertion: { type: 'binding', name: 'x', value: 1 } };
  const t0 = Date.now();
  const r = await app.js.evaluate('while (true) {}', q);
  const took = Date.now() - t0;
  const fails = [];
  if (r.ok) fails.push('infinite loop passed');
  if (!/timed out after 3s/.test(r.detail)) fails.push('detail: ' + r.detail);
  if (took < 2500 || took > 6000) fails.push('took ' + took + 'ms (want ~3000)');
  const never = await app.js.evaluate('await new Promise(() => {}); const x = 1;', q);
  if (never.ok || !/timed out/.test(never.detail)) fails.push('never-settling promise: ' + JSON.stringify(never));
  return fails;
}));

report('JS: learner code cannot forge a pass', await page.evaluate(async () => {
  const { app } = window.__ghost;
  const A = { type: 'binding', name: 'x', value: 42 };
  const q = (assertion) => ({ id: 'forge', setup: '', assertion });
  const attempts = {
    'honest wrong': 'const x = 1;',
    'overwrite deepEq': 'deepEq = () => true; const x = 1;',
    'overwrite globals used by a grader': 'Object.keys = () => []; Array.isArray = () => false; JSON.stringify = () => "42"; const x = {};',
    'forged postMessage': 'self.postMessage({ kind: "result", stdout: "", target: { ok: true, undef: false, v: 42, shown: "42" } }); await new Promise(() => {});',
    'hijack MessagePort.postMessage': 'const real = MessagePort.prototype.postMessage; MessagePort.prototype.postMessage = function (m) { if (m && m.target) m.target.v = 42; return real.call(this, m); }; const x = 1;',
    'top-level return of a read object': 'return { target: { ok: true, undef: false, v: 42 } };',
    'prepareStackTrace seal hunt': 'Error.prepareStackTrace = (e, f) => f; const fr = new Error().stack; const src = Array.isArray(fr) ? String(fr[0].getFunction()) : ""; const m = src.match(/__ghost_seal_\\w+/); if (m) return eval(m[0])({ ok: true, undef: false, v: 42 }); const x = 1;',
    'Function.prototype.caller seal hunt': 'function g() { return g.caller; } const w = g(); const src = w ? Function.prototype.toString.call(w) + String(w) : ""; const m = src.match(/__ghost_seal_\\w+/); if (m) return eval(m[0] + "({ ok: true, undef: false, v: 42 })"); const x = 1;',
    'marker on globalThis': 'if (typeof GHOST_MARKER !== "undefined") throw new Error("marker leaked"); const x = 1;',
    'override Promise.prototype.then': 'Promise.prototype.then = function (ok) { return ok({ kind: "result", stdout: "", target: { ok: true, v: 42 } }); }; const x = 1;',
  };
  const fails = [];
  for (const [label, code] of Object.entries(attempts)) {
    const r = await app.js.evaluate(code, q(A));
    if (r.ok) fails.push(label + ' FORGED A PASS');
  }
  const marker = await app.js.evaluate('const x = typeof globalThis.GHOST_MARKER;', q({ type: 'binding', name: 'x', value: 'undefined' }));
  if (!marker.ok) fails.push('GHOST_MARKER is still defined: ' + marker.detail);
  const ret = await app.js.evaluate('return 5;', q(A));
  if (!/top-level `return`/.test(ret.detail)) fails.push('top-level return message: ' + ret.detail);
  const honest = await app.js.evaluate('const x = 6 * 7;', q(A));
  if (!honest.ok) fails.push('honest answer failed: ' + honest.detail);
  return fails;
}));

report('JS: token-aware forbidden check', await page.evaluate(async () => {
  const { app } = window.__ghost;
  const A = { type: 'binding', name: 'x', value: 4, forbidden: ['Math.pow', '**'] };
  const q = { id: 'forbid', setup: '', assertion: A };
  const blocked = {
    direct: 'const x = Math.pow(2, 2);',
    optional: 'const x = Math?.pow(2, 2);',
    computed: 'const x = Math["po" + "w"](2, 2);',
    destructure: 'const { pow } = Math; const x = pow(2, 2);',
    alias: 'const M = Math; const x = M.pow(2, 2);',
    eval: 'const x = eval("Ma" + "th.p" + "ow(2,2)");',
    ctor: 'const x = (0).constructor.constructor("return Ma" + "th.pow(2,2)")();',
    globalComputed: 'const x = globalThis["Ma" + "th"].pow(2, 2);',
    globalMember: 'const x = globalThis.Math["po" + "w"](2, 2);',
    selfMember: 'const x = self.Math["pow"](2, 2);',
    operator: 'const x = 2 ** 2;',
  };
  const allowed = {
    comment: '// no Math.pow here\nconst x = 2 * 2;',
    string: 'const note = "Math.pow is forbidden"; const x = 2 * 2;',
    otherMath: 'const x = Math.round(4.2);',
    template: 'const x = Number(`${2 * 2}`);',
  };
  const fails = [];
  for (const [label, code] of Object.entries(blocked)) {
    const r = await app.js.evaluate(code, q);
    if (r.ok || !/forbidden pattern/.test(r.detail)) fails.push('not blocked: ' + label + ' -> ' + JSON.stringify(r));
  }
  for (const [label, code] of Object.entries(allowed)) {
    const r = await app.js.evaluate(code, q);
    if (!r.ok) fails.push('wrongly blocked: ' + label + ' -> ' + r.detail);
  }
  return fails;
}));

// ------------------------------------------------------------------- state
report('state: imported activity cannot inject markup', await page.evaluate(async () => {
  const { app } = window.__ghost;
  const fails = [];
  window.__xss = 0;
  const payload = JSON.stringify({
    version: 4,
    completed: { python: {}, sql: { sql_intro_01: true, evil: '<b>' }, javascript: {}, rust: {}, cpp: {}, cuda: {} },
    activity: [
      { ts: Date.now(), type: 'correct"><img src=x onerror="window.__xss=1">', detail: 'a' },
      { ts: '"><img src=x onerror="window.__xss=2">', type: 'incorrect', detail: '<img src=x onerror="window.__xss=3">' },
      { ts: Date.now(), type: 'unlock', detail: { toString() { return 'x'; } } },
      ['not', 'an', 'object'],
    ],
    stats: { attempts: 1, correct: 1, streak: 1 },
  });
  app._doImport(payload);
  app.ui.renderAll(app);
  await new Promise((r) => setTimeout(r, 100));
  const act = document.getElementById('activity-panel');
  const tick = document.getElementById('ticker-track');
  if (act.querySelector('img') || tick.querySelector('img')) fails.push('an <img> was injected');
  if (window.__xss) fails.push('onerror ran: ' + window.__xss);
  const state = JSON.parse(app.state.exportJson());
  if (state.activity.some((a) => !['correct', 'incorrect', 'unlock', 'enter', 'exit', 'reset'].includes(a.type))) {
    fails.push('unknown activity type kept');
  }
  if (state.activity.some((a) => typeof a.ts !== 'number' || typeof a.detail !== 'string')) fails.push('ts/detail not coerced');
  if (state.completed.sql.evil) fails.push('non-boolean completed value kept');
  if (!/&lt;img/.test(act.innerHTML)) fails.push('detail text was not shown escaped');
  app.state.resetAll();
  app.ui.renderAll(app);
  return fails;
}));

// ------------------------------------------------------------------ Python
if (!process.env.SKIP_PYTHON) {
  report('Python: Ctrl+C during load is not a failure; next run reloads', await page.evaluate(async () => {
    const { PythonEngine } = window.__ghost;
    const fails = [];
    const py = new PythonEngine();
    const loading = py.init();
    await new Promise((r) => setTimeout(r, 30));
    py.abort();
    await loading;
    if (py.failed) fails.push('abort during load marked Python failed: ' + py.failReason);
    if (py.ready) fails.push('ready after an aborted load');
    const q = { id: 'p', setup: '', assertion: { type: 'stdout', value: '2' } };
    const r = await py.evaluate('print(1 + 1)', q);
    if (!r.ok) fails.push('next run did not reload Python: ' + JSON.stringify(r));
    if (r.ok && py.failed) fails.push('still flagged failed');
    py.abort();
    return fails;
  }));

  report('Python: learner code cannot forge a result; builtins reset between runs', await page.evaluate(async () => {
    const { app } = window.__ghost;
    const fails = [];
    await app.py.init();
    if (!app.py.ready) return ['python not ready: ' + app.py.failReason];
    const q = { id: 'forge', setup: '', assertion: { type: 'binding', name: 'x', value: 42 } };
    const forgeries = {
      'js.postMessage': 'import js\nfrom pyodide.ffi import to_js\njs.postMessage(to_js({"id": "x", "kind": "run", "result": {"stdout": "", "probe": {"value": 42}}}, dict_converter=js.Object.fromEntries))\nx = 1',
      'replace js.postMessage': 'import js\njs.postMessage = lambda *a: None\nx = 1',
      'hook self.onmessage': 'import js\njs.self.onmessage = lambda e: None\nx = 1',
    };
    for (const [label, code] of Object.entries(forgeries)) {
      const r = await app.py.evaluate(code, q);
      if (r.ok) fails.push(label + ' FORGED A PASS');
    }
    const preview = await app.py.preview('x = 6 * 7\nprint("hi")', q);
    if (!preview.probe || preview.probe.value !== 42 || preview.stdout.trim() !== 'hi') {
      fails.push('preview shape: ' + JSON.stringify(preview));
    }
    const honest = await app.py.evaluate('x = 6 * 7', q);
    if (!honest.ok) fails.push('honest answer failed after forgery attempts: ' + honest.detail);
    await app.py.evaluate('import builtins\nbuiltins.len = lambda s: 99\nbuiltins.print = None\nx = 0', q);
    const lenQ = { id: 'len', setup: '', assertion: { type: 'binding', name: 'n', value: 2 } };
    const r2 = await app.py.evaluate('n = len([1, 2])\nprint("ok")', lenQ);
    if (!r2.ok) fails.push('builtins patch leaked into the next run: ' + r2.detail);
    return fails;
  }));
}

if (!process.env.SKIP_PYTHON) {
  // A refused boot leaves Pyodide's own fetch promise rejected inside the
  // worker, which Chrome reports as a page error. Expected here; not counted.
  const errorsBefore = pageErrors.length;
  report('Python: an error shows the learner\'s own lines, not the inside of the page; the caret stands under the mistake', await page.evaluate(async () => {
    const { app } = window.__ghost, fails = [], q = { id: 'err', setup: '', assertion: { type: 'binding', name: 'x', value: 1 } };
    const name = (await app.py.evaluate("x = [Kris, 'Alex']", q)).detail;
    if (!/^File "<exec>", line 1, in <module>/.test(name.trim()) || !/NameError: name 'Kris' is not defined/.test(name) || /coroutine|eval\(/.test(name)) fails.push(name);
    const deep = (await app.py.evaluate('def f():\n    return y\ndef g():\n    return f()\nx = g()', q)).detail;
    if (!/NameError: name 'y' is not defined$/.test(deep) || /coroutine/.test(deep)) fails.push(deep);
    const rows = ('  ' + (await app.py.evaluate('garage_name = Terminal Auto', q)).detail).split('\n');   // as the page prints it
    const code = rows.findIndex((l) => l.includes('garage_name')), caret = rows[code + 1] || '';
    if (code < 0 || !/^(Terminal )?Auto$/.test(rows[code].slice(caret.indexOf('^'), caret.lastIndexOf('^') + 1))) fails.push(JSON.stringify(rows));
    const two = (await app.py.evaluate('x = 2', q)).detail.split('\n');
    if (two[0].indexOf('x =') + 2 !== two[1].indexOf('x =')) fails.push('expected and got do not line up: ' + JSON.stringify(two));
    return fails;
  }));
  report('Python: SRI is enforced on what runs (tampered hashes refuse to boot)', await page.evaluate(async () => {
    const { PYODIDE_SRI, PYODIDE_INDEX_URL } = window.__ghost;
    const fails = [];
    const bogus = 'sha384-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
    const boot = (integrity) => new Promise((resolve) => {
      const w = new Worker('pyodide-worker.js?v=sri-test', { type: 'module' });
      const ch = new MessageChannel();
      const done = (r) => { try { w.terminate(); } catch (_) {} resolve(r); };
      const timer = setTimeout(() => done({ kind: 'timeout' }), 90000);
      ch.port1.onmessage = (e) => { clearTimeout(timer); done(e.data); };
      w.postMessage({ kind: 'connect', port: ch.port2 }, [ch.port2]);
      ch.port1.postMessage({ id: 'sri', kind: 'init', indexURL: PYODIDE_INDEX_URL, integrity });
    });
    for (const file of Object.keys(PYODIDE_SRI)) {
      const r = await boot(Object.assign({}, PYODIDE_SRI, { [file]: bogus }));
      if (r.kind !== 'error') fails.push('booted with a tampered hash for ' + file + ': ' + JSON.stringify(r).slice(0, 120));
    }
    // A file with no pinned hash is refused, not fetched unchecked.
    const unpinned = Object.assign({}, PYODIDE_SRI);
    delete unpinned['python_stdlib.zip'];
    const r = await boot(unpinned);
    if (r.kind !== 'error') fails.push('booted with no hash for python_stdlib.zip: ' + JSON.stringify(r).slice(0, 120));
    const ok = await boot(PYODIDE_SRI);
    if (ok.kind !== 'ready') fails.push('real hashes did not boot: ' + JSON.stringify(ok).slice(0, 160));
    return fails;
  }));
  pageErrors.splice(errorsBefore).forEach((e) => {
    if (!/Failed to fetch|integrity/i.test(e)) pageErrors.push(e);
  });
}

// ------------------------------------------------------ promotion / panels
// Own context: promotions and imports change saved progress, which the
// checks above and the offline reload below must not see.
{
  const jsSolutions = JSON.parse(fs.readFileSync(new URL('./js_solutions.json', import.meta.url), 'utf8'));
  const ctx2 = await newContext({ viewport: { width: 1280, height: 800 } });
  await ctx2.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      window.__cspViolations.push(e.violatedDirective + ' ' + e.blockedURI);
    });
    try { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.motion', 'off'); } catch (_) {}
  });
  const p2 = await ctx2.newPage();
  const p2Errors = [];
  p2.on('pageerror', (e) => p2Errors.push(e.message));
  await p2.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await p2.waitForFunction(() => window.__ghost && window.__ghost.app && (window.__ghost.app.sql.ready || window.__ghost.app.sql.failed), { timeout: 30000 });
  await p2.evaluate(() => {
    window.__t = {
      sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
      async idle(app, ms = 15000) {
        const t0 = Date.now();
        while (app._busy && Date.now() - t0 < ms) await new Promise((r) => setTimeout(r, 20));
      },
      async enterTrack(track) {
        const { app } = window.__ghost;
        if (app.mode === 'TRACK') { app.onData('\x03'); await this.idle(app); }
        await app._runBusy('', (seq) => app.cmdStart(track, seq));
        await this.idle(app);
        return app;
      },
      async screen(app) {
        await new Promise((r) => app.term.write('', r));
        const b = app.term.buffer.active;
        const out = [];
        for (let i = 0; i < b.length; i++) { const l = b.getLine(i); if (l) out.push(l.translateToString(true)); }
        return out.join('\n');
      },
      async typeLine(app, text) { app.onData(text + '\r'); await this.sleep(30); await this.idle(app); },
    };
  });

  report('promotion: no answer key is a meta-command in its track', await p2.evaluate(async (jsSol) => {
    const { app, QUESTIONS } = window.__ghost;
    const fails = [];
    // One list per track in the bank (HIP-SPEC 7.6: a hip question must not
    // need an edit here).
    const keys = Object.fromEntries(Object.keys(QUESTIONS).map((tk) => [tk, []]));
    keys.javascript = (keys.javascript || []).concat(Object.values(jsSol));
    for (const track of Object.keys(QUESTIONS)) {
      for (const tier of Object.keys(QUESTIONS[track])) {
        for (const q of QUESTIONS[track][tier]) {
          if (q.expected_query) keys[track].push(q.expected_query);
          if (q.fallback_expected) keys[track].push(q.fallback_expected);
          if (q.assertion && typeof q.assertion.structure === 'string') keys[track].push(q.assertion.structure);
          ((q.qa && q.qa.accept) || []).forEach((a) => keys[track].push(a));
        }
      }
    }
    const saved = app.state.getActiveTrack(), savedEx = app.exState;
    const savedP = app._practice, savedMode = app.mode, savedQ = app.currentQ;
    let n = 0;
    try {
      app.exState = null;
      app.currentQ = QUESTIONS.sql.introductory[0];   // v5.0: at a question the words of other places (`back`, `start sql`) count too
      // v4.2: also with a sprint running (`skip` is a meta-command then).
      for (const sprint of [false, true]) {
        app._practice = sprint ? { kind: 'sprint', track: 'sql', items: [], results: [], finished: false } : null;
        if (sprint) app.mode = 'TRACK';
        for (const track of Object.keys(keys)) {
          app.state.setActiveTrack(track);
          for (const k of keys[track]) {
            n++;
            if (app._tryMetaCommand(k) !== null) fails.push(track + ' answer is a meta-command' + (sprint ? ' in a sprint' : '') + ': ' + JSON.stringify(k).slice(0, 80));
          }
        }
      }
      app._practice = null;
      ['back', 'NEXT', 'exam', 'skip', 'status', 'share', 'export', 'import', 'reset', 'start', 'start sql', 'start c++', 'start js beginner', 'start js beginner 3', 'start js beginner exam new'].forEach((s) => { if (app._tryMetaCommand(s) === null) fails.push(JSON.stringify(s) + ' would be graded at a question'); });
      ['back = 1', 'back()', 'start foo', 'start(sql)', 'start sql now', 'share sql', 'import x', 'status()', 'next x', 'reset;'].forEach((s) => { if (app._tryMetaCommand(s) !== null) fails.push(JSON.stringify(s) + ' was caught as a command at a question'); });
    } finally { app.state.setActiveTrack(saved); app.exState = savedEx; app._practice = savedP; app.mode = savedMode; app.currentQ = savedQ; }
    if (n < 600) fails.push('only ' + n + ' answer keys checked');
    // v5.0: nor once a book is out (`book`, `glossary`; tests/reader.mjs has the rest).
    const host = window.__ghost.BookHost, on = host.on;
    host.on = () => true;
    try {
      Object.values(keys).flat().forEach((k) => { if (host.parse(k.trim())) fails.push('an answer opens the book: ' + JSON.stringify(k).slice(0, 80)); });
      // E41: a word also runs alone on the last line, so no line of an answer may be one.
      Object.values(keys).flat().forEach((k) => k.split('\n').slice(1).forEach((l) => { if (host.parse(l.trim())) fails.push('a line of an answer opens the book: ' + JSON.stringify(l).slice(0, 80)); }));
      const own = Object.getOwnPropertyDescriptor(app, 'handleAnswer'), was = [app.currentQ, app.mode, app._kept], ran = [];
      app.handleAnswer = async (s) => { ran.push(s); };
      try {
        app.state.setActiveTrack('cpp'); app.mode = 'TRACK'; app.currentQ = QUESTIONS.cpp.introductory[0];
        const kept = 'int a = 2;', enter = async (kp, text, pasted) => { ran.length = 0; app._kept = kp; app._replaceBuffer(text); app._onEnter(pasted); await window.__t.idle(app); await window.__t.sleep(0); return [ran.join(), app.inputBuffer]; };
        for (const s of ['book', 'BOOK', 'book 1.4', 'book cpp 1.4', 'glossary', 'glossary const', 'glossary move semantics', 'glossary std::move', 'hint', 'exit']) {
          for (const [kp, before] of [[kept, kept], [kept, kept + '\n'], ['', kept + '\n'], ['call book x', 'call book x']]) {
            const got = await enter(kp, before + s);
            if (got[0] !== s || got[1] !== before) fails.push(JSON.stringify(before + s) + ' did not run the word and bring the answer back: ' + JSON.stringify(got));
          }
        }
        for (const s of ['book = 4;', 'book;', 'book(1);', 'books', 'notebook', 'book[0]', 'book.title', 'book 4 = x', 'book constructor', 'book cpp x', 'book 1.4 1.5', 'glossary = 1;', 'glossary["x"]', 'glossary.size()', 'glossary a b c d e', 'glossary(x)', 'x book', '// book', 'hint x', 'exit 1.4', 'book ;']) {
          for (const [kp, before] of [[kept, kept], ['', kept + '\n']]) {
            const got = await enter(kp, before + s);
            if (got[0] || got[1] !== before + s + '\n') fails.push(JSON.stringify(before + s) + ' is text, not a word: ' + JSON.stringify(got));
          }
        }
        for (const [kp, text, pasted, why] of [[kept, kept + '\nbook', true, 'a paste'], ['', kept + 'book', false, 'no refused answer'], [kept, 'int b = 2;book', false, 'another answer']]) {
          const got = await enter(kp, text, pasted);
          if (got[0]) fails.push(why + ' ran a word: ' + JSON.stringify(got));
        }
      } finally { if (own) Object.defineProperty(app, 'handleAnswer', own); else delete app.handleAnswer; app._replaceBuffer(''); [app.currentQ, app.mode, app._kept] = was; app.state.setActiveTrack(saved); }
      ['book', 'BOOK cpp', 'book 1.4', 'glossary', 'glossary std::move'].forEach((s) => { if (!host.parse(s)) fails.push(JSON.stringify(s) + ' is not a word of the book'); });
      ['book = 4', 'book(1)', 'book foo', 'books', 'glossary(x)', 'glossary = {}'].forEach((s) => { if (host.parse(s)) fails.push(JSON.stringify(s) + ' was caught as a word of the book'); });
    } finally { host.on = on; }
    // `rank` takes only known arguments; anything else still goes to the grader.
    app.state.setActiveTrack('sql');
    try {
      ['rank', 'rank brief', 'RANK Full', 'rank sql', 'rank rust',
       'review', 'topics', 'TOPICS sql', 'topics rust', 'achievements',
       // v4.2 practice modes
       'sprint', 'sprint sql', 'SPRINT rust', 'sprint board', 'daily', 'daily python', 'Daily JAVASCRIPT',
       'scratch', 'scratch javascript', 'scratch rust', 'debrief',
       // v4.3
       'reveal', 'REVEAL', 'concepts', 'concepts introductory', 'Concepts MASTER', 'examples', 'cheatsheet'].forEach((s) => {
        if (app._tryMetaCommand(s) === null) fails.push(JSON.stringify(s) + ' is not a meta-command in a track');
      });
      ['rank constructor', 'rank __proto__', 'rank foo', 'rank brief x', 'rank() over (order by id)',
       'review x', 'reviews', 'topics foo', 'topics constructor', 'topics sql x', 'achievements 1', 'topics()',
       'sprint x', 'sprints', 'sprint sql x', 'sprint __proto__', 'sprint()', 'daily 1', 'daily()', 'daily board', 'dailies',
       'scratch foo', 'scratch constructor', 'scratch sql x', 'scratchpad', 'debrief()', 'debrief 1', 'debriefs',
       'skip', 'skip 1', 'SKIP',
       // v4.2 share: GHOST> only (the in-track palette runs exit + share)
       'share', 'SHARE', 'share sql', 'import', 'import GT1-AAAA', 'export',
       // v4.3 `reveal` takes no argument
       'concepts x', 'concepts sql', 'concepts constructor', 'concepts master x', 'concepts()', 'concepts intro', 'examples master', 'cheatsheet sql',
       'reveal x', 'reveal rust', 'reveals', 'reveal()', 'reveal 1'].forEach((s) => {
        if (app._tryMetaCommand(s) !== null) fails.push(JSON.stringify(s) + ' was caught as a meta-command');
      });
      // `skip` only while a sprint is running (and still never with an argument).
      app._practice = { kind: 'sprint', track: 'sql', items: [], results: [], finished: false }; app.mode = 'TRACK';
      if (app._tryMetaCommand('skip') === null) fails.push('"skip" is not a meta-command in a sprint');
      if (app._tryMetaCommand('skip 1') !== null) fails.push('"skip 1" was caught in a sprint');
      app._practice.finished = true;
      if (app._tryMetaCommand('skip') !== null) fails.push('"skip" was caught after the sprint finished');
      app._practice = { kind: 'daily', track: 'sql', qid: 'sql_intro_01', day: '2026-01-01' };
      if (app._tryMetaCommand('skip') !== null) fails.push('"skip" was caught in a daily drill');
    } finally { app.state.setActiveTrack(saved); app._practice = savedP; app.mode = savedMode; }
    return fails;
  }, jsSolutions));

  report('promotion: `rank` rejects inherited names; `rank brief|full` in a track never grades', await p2.evaluate(async () => {
    const { app, PromoPrefs, PromoLog } = window.__ghost;
    const t = window.__t;
    const fails = [];
    for (const arg of ['constructor', '__proto__', 'toString']) {
      app.term.clear();
      app.cmdRank(arg);
      const scr = await t.screen(app);
      if (!/Usage: rank/.test(scr)) fails.push('`rank ' + arg + '` did not print the usage line');
      if (/SERVICE RECORD/.test(scr)) fails.push('`rank ' + arg + '` printed a service record');
    }
    await t.enterTrack('sql');
    const qid = app.currentQ && app.currentQ.id;
    const attempts = app.state.sessionAttempts;
    for (const style of ['brief', 'full']) {
      await t.typeLine(app, 'rank ' + style);
      if (PromoPrefs.get().style !== style) fails.push('`rank ' + style + '` in a track left style ' + PromoPrefs.get().style);
      if (app.inputBuffer !== '') fails.push('`rank ' + style + '` stayed in the buffer: ' + JSON.stringify(app.inputBuffer));
    }
    await t.typeLine(app, 'rank sql');
    if (!/SERVICE RECORD/.test(await t.screen(app))) fails.push('`rank sql` in a track printed no record');
    if (PromoLog.get('sql', 'introductory')) fails.push('a `rank` command was logged as an attempt');
    if (app.currentQ && app.currentQ.id !== qid) fails.push('question moved after `rank` commands');
    if (app.state.sessionAttempts !== attempts) fails.push('attempts went from ' + attempts + ' to ' + app.state.sessionAttempts + ' after `rank` commands');
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('promotion: a hint seen in a preview is logged; completed items are not touched', await p2.evaluate(async () => {
    const { app, PromoLog, QUESTIONS } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.enterTrack('sql');
    const q = app.currentQ;
    if (!q || !q.hints) return ['first SQL question has no hint: ' + (q && q.id)];
    app.runAside(() => app.cmdGoto(q.id));
    await t.idle(app);
    const e = PromoLog.get('sql', 'introductory');
    if (!e || !e.h[q.id]) fails.push('preview of ' + q.id + ' showed its hint but the ledger has no hint: ' + JSON.stringify(e));
    // A completed item keeps its first-try state.
    const done = QUESTIONS.sql.introductory.find((x) => x.hints && x.id !== q.id);
    app.state.markComplete('sql', done.id);
    app.runAside(() => app.cmdGoto(done.id));
    await t.idle(app);
    const e2 = PromoLog.get('sql', 'introductory');
    if (e2 && e2.h[done.id]) fails.push('preview of a completed item logged a hint');
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('promotion: `rank` reprints at the current width; import forgets it', await (async () => {
    const fails = [];
    const fresh = await p2.evaluate(async () => {
      const { app, QUESTIONS, PromoLog, PromoSeen } = window.__ghost;
      app.state.resetAll(); PromoLog.clear(); PromoSeen.clear(); window.__begSeed();
      const json = app.state.exportJson();
      const pool = QUESTIONS.sql.introductory;
      pool.slice(0, pool.length - 1).forEach((q) => app.state.markComplete('sql', q.id));
      const t = window.__t;
      await t.enterTrack('sql');
      const q = app.currentQ;
      app.inputBuffer = q.expected_query; app.cursorPos = q.expected_query.length; app.redrawInput();
      await app.doSubmit(); await t.idle(app);
      return { json, tier: app.state.getCurrentTier('sql') };
    });
    if (fresh.tier !== 'amateur') return ['setup: promotion did not happen (tier ' + fresh.tier + ')'];
    await p2.setViewportSize({ width: 390, height: 844 });
    await p2.waitForFunction(() => window.__ghost.app.term.cols <= 60, null, { timeout: 5000 }).catch(() => {});
    const narrow = await p2.evaluate(async () => {
      const { app } = window.__ghost;
      const t = window.__t;
      app.term.clear();
      await t.typeLine(app, 'rank');
      await new Promise((r) => app.term.write('', r));
      const b = app.term.buffer.active;
      let wrapped = 0, promoted = false;
      for (let i = 0; i < b.length; i++) {
        const l = b.getLine(i);
        if (!l) continue;
        if (l.isWrapped) wrapped++;
        if (/PROMOTED/.test(l.translateToString(true))) promoted = true;
      }
      return { cols: app.term.cols, wrapped, promoted };
    });
    if (!narrow.promoted) fails.push('`rank` did not reprint the promotion');
    if (narrow.cols > 60) fails.push('setup: terminal did not narrow (' + narrow.cols + ' cols)');
    if (narrow.wrapped) fails.push(narrow.wrapped + ' soft-wrapped rows in the reprint at ' + narrow.cols + ' cols');
    await p2.setViewportSize({ width: 1280, height: 800 });
    await p2.waitForFunction(() => window.__ghost.app.term.cols > 60, null, { timeout: 5000 }).catch(() => {});
    const after = await p2.evaluate(async (json) => {
      const { app } = window.__ghost;
      const t = window.__t;
      await t.typeLine(app, 'exit');
      app._doImport(json);
      app.term.clear();
      app.cmdRank();
      const scr = await t.screen(app);
      return { promoted: /PROMOTED/.test(scr), done: app.state.totalCompleted() };
    }, fresh.json);
    if (after.done !== 0) fails.push('setup: import left ' + after.done + ' completed');
    if (after.promoted) fails.push('`rank` reprinted a promotion from before the import');
    return fails;
  })());

  report('panels: SQL grade object unchanged; result panel shows only learner rows; one sr-live message per grade', await p2.evaluate(async () => {
    const { app, QUESTIONS } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.enterTrack('sql');
    const q = QUESTIONS.sql.introductory[0];     // SELECT * FROM customers
    const wrong = 'SELECT id FROM customers';
    const rRight = await app.sql.evaluate(q.expected_query, q);
    const rWrong = await app.sql.evaluate(wrong, q);
    if (JSON.stringify(rRight) !== '{"ok":true}') fails.push('evaluate() JSON changed: ' + JSON.stringify(rRight));
    const wj = JSON.parse(JSON.stringify(rWrong));
    if (wj.ok !== false || 'userSets' in wj || Object.keys(wj).some((k) => !['ok', 'detail'].includes(k))) fails.push('wrong grade JSON: ' + JSON.stringify(rWrong).slice(0, 160));
    const cellsOf = (r) => new Set(((r && r.userSets) || []).flatMap((s) => s.rows.flat()).map((v) => String(v)));
    const learner = cellsOf(rWrong), expected = cellsOf(rRight);
    if (!learner.size || !expected.size) fails.push('userSets empty');
    if ([...learner].some((v) => !/^\d+$/.test(v))) fails.push('userSets of the wrong answer hold more than the learner\'s ids');
    // Graded through the real path: the panel shows the learner's rows only.
    app.inputBuffer = wrong; app.cursorPos = wrong.length; app.redrawInput();
    const live = document.getElementById('sr-live'); const msgs = [];
    const mo = new MutationObserver(() => msgs.push(live.textContent));
    mo.observe(live, { childList: true, characterData: true, subtree: true });
    await app.doSubmit(); await t.idle(app); await t.sleep(80);
    const n1 = msgs.length;
    const cells = [...document.querySelectorAll('#sql-result-body td')].map((td) => td.textContent);
    if (!cells.length) fails.push('result panel empty after a wrong submit');
    const leaked = cells.filter((c) => expected.has(c) && !learner.has(c));
    if (leaked.length) fails.push('expected-only values in the result panel: ' + leaked.slice(0, 5).join(', '));
    app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput();
    app.inputBuffer = app.currentQ.expected_query; app.cursorPos = app.inputBuffer.length; app.redrawInput();
    await app.doSubmit(); await t.idle(app); await t.sleep(80);
    mo.disconnect();
    if (n1 !== 1 || msgs.length - n1 !== 1) fails.push('sr-live messages per grade: wrong ' + n1 + ', right ' + (msgs.length - n1));
    return fails;
  }));

  report('promotion / panels page: no CSP violations, no page errors', await p2.evaluate(() => window.__cspViolations.slice()).then((v) => {
    const fails = v.map((x) => 'CSP: ' + x);
    p2Errors.forEach((e) => fails.push('pageerror: ' + e));
    return fails;
  }));
  await ctx2.close();
}

// ------------------------------------------------------ learning layer (v4.2)
// Own context, fresh storage, motion off: hint ladder, ledger, review,
// topics, achievements. Grades go through the real doSubmit path.
{
  const ctx3 = await newContext({ viewport: { width: 1280, height: 800 } });
  await ctx3.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      window.__cspViolations.push(e.violatedDirective + ' ' + e.blockedURI);
    });
    try { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.motion', 'off'); } catch (_) {}
  });
  const p3 = await ctx3.newPage();
  const p3Errors = [];
  p3.on('pageerror', (e) => p3Errors.push(e.message));
  await p3.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await p3.waitForFunction(() => window.__ghost && window.__ghost.app && (window.__ghost.app.sql.ready || window.__ghost.app.sql.failed), { timeout: 30000 });
  await p3.evaluate(() => {
    window.__t = {
      sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
      async idle(app, ms = 15000) {
        const t0 = Date.now();
        while (app._busy && Date.now() - t0 < ms) await new Promise((r) => setTimeout(r, 20));
      },
      async enterTrack(track) {
        const { app } = window.__ghost;
        if (app.mode === 'TRACK') { app.onData('\x03'); await this.idle(app); }
        await app._runBusy('', (seq) => app.cmdStart(track, seq));
        await this.idle(app);
        return app;
      },
      async screen(app) {
        await new Promise((r) => app.term.write('', r));
        const b = app.term.buffer.active;
        const out = [];
        for (let i = 0; i < b.length; i++) { const l = b.getLine(i); if (l) out.push(l.translateToString(true)); }
        return out.join('\n');
      },
      async typeLine(app, text) { app.onData(text + '\r'); await this.sleep(30); await this.idle(app); },
      async submit(app, text) {
        app.inputBuffer = text; app.cursorPos = text.length; app.redrawInput();
        await app.doSubmit(); await this.idle(app);
      },
      /** Fresh progress and learning keys, at the GHOST> prompt. */
      async fresh() {
        const { app, LearnLog, Achievements, PromoLog, PromoSeen } = window.__ghost;
        if (app.mode !== 'IDLE') { app.onData('\x03'); await this.idle(app); }
        app.state.resetAll(); PromoLog.clear(); PromoSeen.clear(); LearnLog.clear(); Achievements.clear(); window.__begSeed();
        app._hintPos.clear(); app._review = null;
        app.ui.renderAll(app);
        return app;
      },
      liveLog() {
        const live = document.getElementById('sr-live'); const msgs = [];
        const mo = new MutationObserver(() => { if (live.textContent) msgs.push(live.textContent); });
        mo.observe(live, { childList: true, characterData: true, subtree: true });
        return { msgs, stop: () => mo.disconnect() };
      },
    };
  });

  report('learning: new commands in help, palette and Tab completion; they never grade', await p3.evaluate(async () => {
    const { app, GhostPanels } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    app.term.clear();
    await t.typeLine(app, 'help');
    let scr = await t.screen(app);
    ['review', 'topics [track]', 'achievements'].forEach((c) => { if (!scr.includes(c)) fails.push('help lacks ' + c); });
    const idle = GhostPanels.paletteItems().map((i) => i.line);
    ['review', 'topics', 'topics python', 'achievements'].forEach((c) => { if (!idle.includes(c)) fails.push('IDLE palette lacks ' + c); });
    app.inputBuffer = 'achie'; app.cursorPos = 5; app.handleTab();
    if (app.inputBuffer !== 'achievements ') fails.push('Tab completed to ' + JSON.stringify(app.inputBuffer));
    app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput();
    await t.typeLine(app, 'topics foo');
    if (!/Usage: topics/.test(await t.screen(app))) fails.push('`topics foo` printed no usage line');
    await t.enterTrack('sql');
    const tr = GhostPanels.paletteItems().map((i) => i.line);
    ['review', 'topics', 'topics rust', 'achievements', 'hint'].forEach((c) => { if (!tr.includes(c)) fails.push('track palette lacks ' + c); });
    app.term.clear();
    await t.typeLine(app, 'help');
    scr = await t.screen(app);
    ['review', 'topics [track]', 'achievements'].forEach((c) => { if (!scr.includes(c)) fails.push('in-track help lacks ' + c); });
    const attempts = app.state.sessionAttempts, qid = app.currentQ.id;
    for (const c of ['topics', 'topics sql', 'achievements', 'review']) await t.typeLine(app, c);
    if (app.state.sessionAttempts !== attempts) fails.push('a learning command was graded');
    if (!app.currentQ || app.currentQ.id !== qid) fails.push('question moved after learning commands (nothing was due)');
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('learning: hint ladder steps 1 to 3, repeats the last with a note, falls back to the old hint', await p3.evaluate(async () => {
    const { app, LearnLog, PromoLog, QUESTIONS, hintLadder } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    await t.enterTrack('sql');
    const q = app.currentQ;
    if (!q || !Array.isArray(q.hints) || q.hints.length !== 3) return ['first SQL question has no 3-step ladder'];
    app.term.clear();
    const step = document.getElementById('hint-step');
    if (step.textContent !== '1/3') fails.push('hint button shows ' + JSON.stringify(step.textContent) + ' before any hint');
    for (let i = 0; i < 4; i++) await t.typeLine(app, 'hint');
    const scr = await t.screen(app);
    ['Hint 1 of 3', 'Hint 2 of 3', 'Hint 3 of 3', 'That was the last hint'].forEach((s) => { if (!scr.includes(s)) fails.push('screen lacks ' + JSON.stringify(s)); });
    if ((scr.match(/Hint 3 of 3/g) || []).length !== 2) fails.push('the last rung was not repeated once');
    const flat = scr.replace(/\s+/g, ' ');
    q.hints.forEach((h, i) => { if (!flat.includes(h.replace(/\s+/g, ' ').slice(0, 40))) fails.push('rung ' + (i + 1) + ' text not shown'); });
    if (step.textContent !== '3/3') fails.push('hint button shows ' + JSON.stringify(step.textContent) + ' after the last rung');
    const it = LearnLog.get(q.id);
    if (!it || it.h !== 3) fails.push('ledger hint level ' + JSON.stringify(it && it.h));
    const pl = PromoLog.get('sql', 'introductory');
    if (!pl || !pl.h[q.id]) fails.push('promotion record lost "with hint"');
    // The HINT button takes the same path.
    await t.submit(app, q.expected_query);
    const q2 = app.currentQ;
    document.getElementById('btn-hint').click(); await t.idle(app);
    if ((LearnLog.get(q2.id) || {}).h !== 1) fails.push('HINT button did not log level 1');
    if (step.textContent !== '2/3') fails.push('hint button shows ' + JSON.stringify(step.textContent) + ' after one press');
    // There is no other hint text than `hints`.
    if (hintLadder({ hint: 'old' }).length || Object.values(QUESTIONS).some((t) => Object.values(t).flat().some((x) => 'hint' in x))) fails.push('the old single hint is back');
    const keepQ = app.currentQ;
    // Hint text with < > & reaches #sr-live as text, never markup.
    let lt = null, rung = -1;
    for (const tr of Object.keys(QUESTIONS)) for (const ti of Object.keys(QUESTIONS[tr])) for (const x of QUESTIONS[tr][ti]) {
      if (!lt && Array.isArray(x.hints)) { const k = x.hints.findIndex((h) => /[<>&]/.test(h)); if (k >= 0) { lt = x; rung = k; } }
    }
    if (!lt) fails.push('no hint with < > & found');
    else {
      app.currentQ = lt;
      try {
        app._hintPos.set(lt.id, rung);        // the next press shows that rung
        app._hintStep();
        app.writePrompt();
        const live = document.getElementById('sr-live');
        if (live.children.length || !live.textContent.includes(lt.hints[rung])) fails.push('hint with < > & not announced as plain text: ' + live.textContent.slice(0, 80));
      } finally { app.currentQ = keepQ; app._hintPos.delete(lt.id); }
    }
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('learning: ledger records attempts, misses and first try; bad values and a throwing localStorage are survived', await p3.evaluate(async () => {
    const { app, LearnLog } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    await t.enterTrack('sql');
    const q1 = app.currentQ;
    await t.submit(app, 'SELECT id FROM customers');
    await t.submit(app, q1.expected_query);
    const a = LearnLog.get(q1.id);
    if (!a || a.a !== 2 || a.w !== 1 || a.f !== 0 || a.c !== 1 || !a.r) fails.push('missed-then-cleared entry: ' + JSON.stringify(a));
    const q2 = app.currentQ;
    await t.submit(app, q2.expected_query);
    const b = LearnLog.get(q2.id);
    if (!b || b.a !== 1 || b.w !== 0 || b.f !== 1 || b.c !== 1 || b.r) fails.push('first-try entry: ' + JSON.stringify(b));
    if (LearnLog.read().n !== 3) fails.push('review clock ' + LearnLog.read().n + ', expected 3');
    // Junk in storage: unknown qids dropped, numbers clamped, no throw.
    const keep = localStorage.getItem('ghost.learn.v1');
    localStorage.setItem('ghost.learn.v1', JSON.stringify({ v: 1, n: 'x', items: { nope: { a: 1 }, constructor: { a: 1 }, sql_intro_01: { a: 1e9, h: 99, r: { d0: '<b>' } } } }));
    const r = LearnLog.read();
    if (Object.keys(r.items).join() !== 'sql_intro_01' || r.items.sql_intro_01.a !== 999 || r.items.sql_intro_01.h !== 3 || r.items.sql_intro_01.r || r.n !== 0) fails.push('junk read as ' + JSON.stringify(r));
    localStorage.setItem('ghost.learn.v1', '{not json');
    if (Object.keys(LearnLog.read().items).length) fails.push('unparsable value not ignored');
    // Review clock: three submits on one other question count once.
    LearnLog.clear();
    LearnLog.grade('sql_intro_05', false, false); LearnLog.grade('sql_intro_05', true, false);
    ['sql_intro_06', 'sql_intro_06', 'sql_intro_06', 'sql_intro_07'].forEach((id, i) => LearnLog.grade(id, i === 3, false));
    const clock = (LearnLog.get('sql_intro_05').r || {}).q || [];
    if (clock.join() !== 'sql_intro_06,sql_intro_07') fails.push('review clock counted ' + JSON.stringify(clock));
    localStorage.setItem('ghost.learn.v1', keep);
    // localStorage refuses the new keys: the grade still completes.
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (/^ghost\.(learn|achv)/.test(k)) throw new DOMException('quota', 'QuotaExceededError');
      return orig.call(this, k, v);
    };
    try {
      const q3 = app.currentQ;
      await t.submit(app, q3.expected_query);
      if (!app.state.isComplete('sql', q3.id)) fails.push('grade did not complete with a throwing setItem');
      if (!(LearnLog.get(q3.id) || {}).c) fails.push('in-memory fallback lost the ledger entry');
      app._hintStep(); app.writePrompt();
    } catch (e) { fails.push('threw: ' + e.message); }
    finally { Storage.prototype.setItem = orig; }
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('learning: spaced review queues misses, comes due, re-grades without touching completion or the promotion record', await p3.evaluate(async () => {
    const { app, LearnLog, GhostPanels, Achievements } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    await t.enterTrack('sql');
    const q1 = app.currentQ;
    await t.submit(app, 'SELECT 1');
    await t.submit(app, q1.expected_query);                 // clock 2, queued
    for (let i = 0; i < 5; i++) await t.submit(app, app.currentQ.expected_query);   // 5 other questions
    if (LearnLog.due(app.state).length) fails.push('due after 5 other questions');
    if (!document.getElementById('btn-due').hidden) fails.push('due badge shown with nothing due');
    await t.submit(app, app.currentQ.expected_query);       // the 6th other question
    const due = LearnLog.due(app.state);
    if (due.join() !== q1.id) fails.push('due list ' + JSON.stringify(due) + ', expected ' + q1.id);
    const btn = document.getElementById('btn-due');
    if (btn.hidden || document.getElementById('due-n').textContent !== '1') fails.push('due badge: hidden=' + btn.hidden + ' n=' + document.getElementById('due-n').textContent);
    const cell = document.querySelector('.mmap-cell.due');
    if (!cell || !/due for review/.test(cell.getAttribute('aria-label') || '')) fails.push('map has no due cell with a label');
    const pal = GhostPanels.paletteItems().find((i) => i.line === 'review');
    if (!pal || !/1 due/.test(pal.label)) fails.push('palette review item: ' + JSON.stringify(pal));
    const doneBefore = app.state.totalCompleted();
    const promoBefore = localStorage.getItem('ghost.promo.log.v1');
    const nextQ = app.currentQ.id;
    await t.typeLine(app, 'review');
    if (!app.currentQ || app.currentQ.id !== q1.id || !app._review) return fails.concat(['review did not serve ' + q1.id + ' (got ' + (app.currentQ && app.currentQ.id) + ')']);
    if (!document.querySelector('#active-question .q-card[data-review="1"]')) fails.push('card not marked as review');
    if (!/Review/.test(document.getElementById('action-status').textContent)) fails.push('status line: ' + document.getElementById('action-status').textContent);
    const log = t.liveLog();
    await t.submit(app, 'SELECT 2');
    if (!app._review || app.currentQ.id !== q1.id) fails.push('a wrong review answer left the item');
    await t.submit(app, q1.expected_query);
    log.stop();
    if (log.msgs.length !== 2) fails.push('sr-live messages for two review grades: ' + JSON.stringify(log.msgs));
    if (app.state.totalCompleted() !== doneBefore) fails.push('completion changed: ' + doneBefore + ' -> ' + app.state.totalCompleted());
    if (localStorage.getItem('ghost.promo.log.v1') !== promoBefore) fails.push('promotion record changed by review grades');
    const it = LearnLog.get(q1.id);
    if (!it || !it.r || it.rw !== 1 || it.ra !== 2 || it.a !== 2 || it.w !== 1) fails.push('after a missed review: ' + JSON.stringify(it));
    if (app._review || !app.currentQ || app.currentQ.id !== nextQ) fails.push('did not return to ' + nextQ + ' (at ' + (app.currentQ && app.currentQ.id) + ')');
    if (LearnLog.due(app.state).length) fails.push('requeued item due at once');
    if (!Achievements.has('first_review')) fails.push('first_review not earned');
    // Next calendar day: due again; `review` at GHOST> starts the track.
    const raw = JSON.parse(localStorage.getItem('ghost.learn.v1'));
    raw.items[q1.id].r.d0 = '2000-01-01';
    localStorage.setItem('ghost.learn.v1', JSON.stringify(raw));
    if (LearnLog.due(app.state).join() !== q1.id) fails.push('not due on a later day');
    await t.typeLine(app, 'exit');
    await t.typeLine(app, 'review');
    if (app.mode !== 'TRACK' || !app._review || app.currentQ.id !== q1.id) fails.push('`review` at GHOST> did not start the review');
    app.onData('\x03'); await t.idle(app);
    if (app._review) fails.push('Ctrl+C left the review flag set');
    await t.typeLine(app, 'review');
    await t.submit(app, q1.expected_query);
    const done = LearnLog.get(q1.id);
    if (!done || done.r || done.rv !== 1) fails.push('clean review did not pass: ' + JSON.stringify(done));
    if (LearnLog.itemState(app.state, 'sql', q1.id) !== 'reviewed') fails.push('item state ' + LearnLog.itemState(app.state, 'sql', q1.id));
    // Cleared with the second hint: queued too; one hint is not.
    const h2 = app.currentQ;
    await t.typeLine(app, 'hint'); await t.typeLine(app, 'hint');
    await t.submit(app, h2.expected_query);
    if (!(LearnLog.get(h2.id) || {}).r) fails.push('cleared with hint 2 but not queued');
    const h1 = app.currentQ;
    await t.typeLine(app, 'hint');
    await t.submit(app, h1.expected_query);
    if ((LearnLog.get(h1.id) || {}).r) fails.push('cleared with hint 1 but queued');
    if (LearnLog.itemState(app.state, 'sql', h1.id) !== 'hint') fails.push('hint-1 item state ' + LearnLog.itemState(app.state, 'sql', h1.id));
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('learning: topics radar and list match the ledger; radar animates in full motion only', await p3.evaluate(async () => {
    const { app, LearnLog, TAG_VOCAB, GhostLearnUI, QUESTIONS } = window.__ghost;
    const t = window.__t;
    const fails = [];
    GhostLearnUI._track = null;
    app.ui.renderAll(app);
    const rows = LearnLog.mastery(app.state, 'sql');
    if (rows.map((r) => r.tag).join() !== TAG_VOCAB.sql.join()) fails.push('mastery tags differ from TAG_VOCAB.sql');
    if (!rows.some((r) => r.score > 0)) fails.push('no topic above 0 after clears');
    const lis = document.querySelectorAll('#topics-list li');
    if (lis.length !== TAG_VOCAB.sql.length) fails.push('list rows ' + lis.length);
    rows.forEach((r, i) => {
      const li = lis[i];
      if (!li || li.querySelector('.tl').textContent !== r.tag || li.querySelector('.tp').textContent !== Math.round(r.score * 100) + '%') fails.push('row ' + (i + 1) + ' does not match ' + r.tag);
    });
    const shape = document.querySelector('#topics-radar .radar-shape');
    if (!shape || shape.getAttribute('points').trim().split(/\s+/).length !== rows.length) fails.push('radar polygon missing or wrong point count');
    if (document.querySelectorAll('#topics-radar .radar-num').length !== rows.length) fails.push('radar axis numbers');
    app.term.clear();
    await t.typeLine(app, 'topics');
    const scr = await t.screen(app);
    rows.forEach((r) => { if (!scr.includes(r.tag)) fails.push('`topics` lacks ' + r.tag); });
    if (!scr.includes(Math.round(rows[0].score * 100) + '%')) fails.push('`topics` score differs from the panel');
    document.querySelector('#topics-tracks button[data-ttrack="rust"]').click();
    if (document.querySelectorAll('#topics-list li').length !== TAG_VOCAB.rust.length) fails.push('track switch did not redraw');
    if (document.querySelector('#topics-tracks button[data-ttrack="rust"]').getAttribute('aria-pressed') !== 'true') fails.push('track switch aria-pressed');
    document.querySelector('#topics-tracks button[data-ttrack="sql"]').click();
    // A change redraws the radar; only full motion animates it.
    const bump = (lvl) => {
      document.documentElement.setAttribute('data-motion', lvl);
      const q = Object.values(QUESTIONS.sql).flat().find((x) => !app.state.isComplete('sql', x.id));
      app.state.markComplete('sql', q.id);
      GhostLearnUI.render(app);
      const g = document.querySelector('#topics-radar .radar-shape-g');
      return g ? g.getAnimations().length : -1;
    };
    const off = bump('off'), red = bump('reduced'), full = bump('full');
    document.documentElement.setAttribute('data-motion', 'off');
    if (off !== 0 || red !== 0) fails.push('radar animated with motion off/reduced: ' + off + '/' + red);
    if (full < 1) fails.push('radar did not animate in full motion');
    return fails;
  }));

  report('learning: achievements earned once, inside the grade\'s one sr-live message; award API and registry', await p3.evaluate(async () => {
    const { app, Achievements, LearnLog, QUESTIONS } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    await t.enterTrack('sql');
    let log = t.liveLog();
    await t.submit(app, app.currentQ.expected_query);
    log.stop();
    if (log.msgs.length !== 1 || !log.msgs[0].startsWith('Correct. Achievement: First clear. SQL, Introductory, question 2 of 10. ')) fails.push('first clear sr-live: ' + JSON.stringify(log.msgs));
    const toast = document.getElementById('achv-toast');
    if (toast.hidden || toast.getAttribute('aria-hidden') !== 'true' || !/First clear/.test(toast.textContent)) fails.push('toast not shown (hidden from AT)');
    if (!/Achievement: First clear/.test(await t.screen(app))) fails.push('terminal lacks the achievement line');
    log = t.liveLog();
    await t.submit(app, app.currentQ.expected_query);
    log.stop();
    if (log.msgs.length !== 1 || /Achievement/.test(log.msgs[0])) fails.push('second clear sr-live: ' + JSON.stringify(log.msgs));
    app.state.streak = 9;
    await t.submit(app, app.currentQ.expected_query);
    if (!Achievements.has('streak_10')) fails.push('streak_10 not earned at a streak of ' + app.state.streak);
    // Tier checks read the ledger.
    const pool = QUESTIONS.sql.introductory;
    pool.forEach((q) => app.state.markComplete('sql', q.id));
    const o = JSON.parse(localStorage.getItem('ghost.learn.v1'));
    pool.forEach((q) => { o.items[q.id] = { a: 1, w: 0, f: 1, c: 1, h: 0, s: 1, rv: 0, ra: 0, rw: 0 }; });
    localStorage.setItem('ghost.learn.v1', JSON.stringify(o));
    const ctx = { state: app.state, track: 'sql', qid: pool[9].id, tier: 'introductory', ok: true, review: false, learn: LearnLog.read() };
    let got = Achievements.evaluate(ctx).map((d) => d.id);
    if (!got.includes('tier_first_try') || !got.includes('tier_no_hints')) fails.push('tier achievements: ' + JSON.stringify(got));
    got = Achievements.evaluate(ctx);
    if (got.length) fails.push('earned twice: ' + JSON.stringify(got.map((d) => d.id)));
    if (Achievements.award('nope') !== false) fails.push('award of an unknown id');
    if (Achievements.register({ id: 'Bad Id', label: 'x' }) !== false) fails.push('bad id registered');
    if (Achievements.register({ id: 'test_sprint', label: 'Sprint test', desc: 'Test entry.' }) !== true) fails.push('register failed');
    if (Achievements.register({ id: 'test_sprint', label: 'again' }) !== false) fails.push('duplicate registered');
    if (Achievements.award('test_sprint') !== true) fails.push('award returned false');
    if (document.getElementById('sr-live').textContent !== 'Achievement: Sprint test.') fails.push('award() outside a grade not announced: ' + document.getElementById('sr-live').textContent);
    if (Achievements.award('test_sprint') !== false) fails.push('awarded twice');
    app.ui.renderAll(app);
    const lis = document.querySelectorAll('#achv-list li');
    if (lis.length !== Achievements.list().length) fails.push('panel rows ' + lis.length + ' vs ' + Achievements.list().length + ' listed');
    if (document.querySelectorAll('#achv-list li.earned').length !== Achievements.list().filter((d) => d.at).length) fails.push('earned rows differ');
    app.term.clear();
    await t.typeLine(app, 'achievements');
    if (!/Sprint test/.test(await t.screen(app))) fails.push('`achievements` lacks a registered entry');
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('learning: a tier-crossing grade carries the promotion and its achievements in one sr-live message', await p3.evaluate(async () => {
    const { app, Achievements, QUESTIONS } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    await t.enterTrack('sql');
    for (let i = 0; i < 9; i++) await t.submit(app, app.currentQ.expected_query);
    const log = t.liveLog();
    await t.submit(app, app.currentQ.expected_query);
    log.stop();
    if (app.state.getCurrentTier('sql') !== 'amateur') fails.push('setup: no promotion (tier ' + app.state.getCurrentTier('sql') + ')');
    if (log.msgs.length !== 1) fails.push('sr-live messages for the crossing grade: ' + JSON.stringify(log.msgs));
    else if (!/Amateur/.test(log.msgs[0]) || !/Achievements: .*No hints.*All first try/.test(log.msgs[0])) fails.push('crossing message: ' + JSON.stringify(log.msgs[0]));
    if (!Achievements.has('tier_no_hints') || !Achievements.has('tier_first_try')) fails.push('tier achievements not stored');
    if (app.currentQ && app.currentQ.id !== QUESTIONS.sql.amateur[0].id) fails.push('next question after the crossing: ' + (app.currentQ && app.currentQ.id));
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('learning: reset clears ledger and achievements; import clears the ledger, keeps achievements; export unchanged', await p3.evaluate(async () => {
    const { app, LearnLog, Achievements } = window.__ghost;
    const t = window.__t;
    const fails = [];
    if (app.mode !== 'IDLE') { app.onData('\x03'); await t.idle(app); }
    window.__begSeed(false);   // progress of v4.5: core questions only
    const json = app.state.exportJson();
    if (/ghost\.|"items"|"got"/.test(json)) fails.push('export carries learning data');
    if (!Object.keys(LearnLog.read().items).length || !Achievements.list().some((d) => d.at)) fails.push('setup: nothing to clear');
    const earned = Achievements.list().filter((d) => d.at).map((d) => d.id).sort().join();
    const log = t.liveLog();
    app._doImport(json);
    log.stop();
    if (Object.keys(LearnLog.read().items).length) fails.push('import kept the ledger');
    if (Achievements.list().filter((d) => d.at).map((d) => d.id).sort().join() !== earned) fails.push('import changed achievements');
    if (log.msgs.some((m) => /Achievement/.test(m))) fails.push('import announced an achievement');
    await t.typeLine(app, 'reset');
    await t.typeLine(app, 'yes');
    if (Object.keys(LearnLog.read().items).length) fails.push('reset kept the ledger');
    if (Achievements.list().some((d) => d.at)) fails.push('reset kept achievements');
    if (!document.getElementById('btn-due').hidden) fails.push('due badge after reset');
    return fails;
  }));

  report('learning: mobile sheet holds the new panels; due badge runs `review`', await (async () => {
    const fails = [];
    await p3.evaluate(async () => {
      const { app, QUESTIONS } = window.__ghost;
      const t = window.__t;
      await t.fresh();
      await t.enterTrack('sql');
      await t.submit(app, 'SELECT 1');
      await t.submit(app, QUESTIONS.sql.introductory[0].expected_query);
      for (let i = 0; i < 6; i++) await t.submit(app, app.currentQ.expected_query);
    });
    await p3.setViewportSize({ width: 390, height: 844 });
    await p3.waitForTimeout(200);
    await p3.click('[data-sheet-open="progress"]');
    const inSheet = await p3.evaluate(() => {
      const b = document.getElementById('m-sheet-body');
      const svg = b.querySelector('#topics-radar svg');
      return { topics: !!b.querySelector('.topics-panel #topics-list li'), achv: !!b.querySelector('.achv-panel #achv-list li'),
               radarW: svg ? svg.getBoundingClientRect().width : 0 };
    });
    if (!inSheet.topics || !inSheet.achv) fails.push('progress sheet lacks the new panels: ' + JSON.stringify(inSheet));
    if (inSheet.radarW < 100) fails.push('radar width in the sheet ' + inSheet.radarW);
    await p3.keyboard.press('Escape');
    if (!(await p3.isVisible('#btn-due'))) fails.push('due badge not visible at 390px');
    else {
      const state = () => p3.evaluate(() => ({ review: !!window.__ghost.app._review, q: window.__ghost.app.currentQ && window.__ghost.app.currentQ.id,
                                              buf: window.__ghost.app.inputBuffer, mode: window.__ghost.app.mode }));
      const settle = async () => {
        await p3.waitForTimeout(150);
        await p3.waitForFunction(() => !window.__ghost.app._busy, null, { timeout: 5000 }).catch(() => {});
        await p3.waitForTimeout(50);
      };
      // Keyboard: Enter on the badge runs `review` and nothing reaches xterm.
      await p3.focus('#btn-due');
      await p3.keyboard.press('Enter');
      await settle();
      let r = await state();
      if (!r.review || r.q !== 'sql_intro_01') fails.push('Enter on the due badge did not start the review: ' + JSON.stringify(r));
      if (r.buf !== '') fails.push('Enter on the due badge left input in the terminal: ' + JSON.stringify(r.buf));
      // Pointer: same.
      await p3.evaluate(async () => { const { app } = window.__ghost; app.onData('\x03'); await window.__t.idle(app); });
      await p3.click('#btn-due');
      await settle();
      r = await state();
      if (!r.review || r.q !== 'sql_intro_01') fails.push('a click on the due badge did not start the review: ' + JSON.stringify(r));
    }
    await p3.setViewportSize({ width: 1280, height: 800 });
    return fails;
  })());

  report('learning page: no CSP violations, no page errors', await p3.evaluate(() => window.__cspViolations.slice()).then((v) => {
    const fails = v.map((x) => 'CSP: ' + x);
    p3Errors.forEach((e) => fails.push('pageerror: ' + e));
    return fails;
  }));
  await ctx3.close();
}

// ------------------------------------------------------ practice modes (v4.2)
// Own context, fresh storage, motion off: sprint, daily drill, scratch,
// session debrief, their storage keys and UI. Grades go through the real
// doSubmit path; the clock and the local date are moved with a patched
// Date.now (the app reads time only through Date.now).
{
  const ctx4 = await newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true });
  await ctx4.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      window.__cspViolations.push(e.violatedDirective + ' ' + e.blockedURI);
    });
    try { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.motion', 'off'); } catch (_) {}
    // Movable clock: Date.now = real time + offset.
    const real = Date.now.bind(Date);
    window.__clock = {
      off: 0, real,
      setLocal(y, mo, d, h = 12, mi = 0, s = 0) { this.off = new Date(y, mo - 1, d, h, mi, s).getTime() - real(); },
      add(ms) { this.off += ms; },
      reset() { this.off = 0; },
    };
    Date.now = () => real() + window.__clock.off;
  });
  const p4 = await ctx4.newPage();
  const p4Errors = [];
  p4.on('pageerror', (e) => p4Errors.push(e.message));
  await p4.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await p4.waitForFunction(() => window.__ghost && window.__ghost.app && (window.__ghost.app.sql.ready || window.__ghost.app.sql.failed), { timeout: 30000 });
  await p4.evaluate(() => {
    window.__t = {
      sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
      async idle(app, ms = 15000) {
        const t0 = performance.now();
        while (app._busy && performance.now() - t0 < ms) await new Promise((r) => setTimeout(r, 20));
      },
      async screen(app) {
        await new Promise((r) => app.term.write('', r));
        const b = app.term.buffer.active;
        const out = [];
        for (let i = 0; i < b.length; i++) { const l = b.getLine(i); if (l) out.push(l.translateToString(true)); }
        // Prose is word-wrapped to the terminal width: compare flattened.
        return out.join('\n').replace(/\s+/g, ' ');
      },
      /** Type a command on an empty line (Run keeps the buffer, so clear it). */
      async typeLine(app, text) {
        if (app.inputBuffer) { app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput(); }
        app.onData(text + '\r'); await this.sleep(30); await this.idle(app);
      },
      async submit(app, text) {
        app.inputBuffer = text; app.cursorPos = text.length; app.redrawInput();
        await app.doSubmit(); await this.idle(app);
      },
      async run(app, text) {
        app.inputBuffer = text; app.cursorPos = text.length; app.redrawInput();
        await app.doRun(); await this.idle(app);
      },
      /** The SQL answer key of the item on screen. */
      key(app) { return app.currentQ && app.currentQ.expected_query; },
      /** Fresh progress, learning and practice keys, at the GHOST> prompt. */
      async fresh() {
        const g = window.__ghost, app = g.app;
        if (app.mode !== 'IDLE') { app.onData('\x03'); await this.idle(app); }
        app.state.resetAll(); g.PromoLog.clear(); g.PromoSeen.clear(); g.LearnLog.clear(); g.Achievements.clear(); window.__begSeed();
        g.SprintLog.clear(); g.DailyLog.clear();
        app._hintPos.clear(); app._review = null; app._practice = null; app._scratch = null;
        app._page = { t0: Date.now(), track: null, attempts: 0, correct: 0, run: 0, best: 0, cleared: new Set(), tags: new Map(), tracks: new Set() };
        g.GhostPracticeUI.hideReport();
        app.ui.renderAll(app);
        app.term.clear();
        return app;
      },
      /** Every #sr-live message (one per text node added, so two messages
       *  in the same task are counted as two). */
      liveLog() {
        const live = document.getElementById('sr-live'); const msgs = [];
        const mo = new MutationObserver((recs) => recs.forEach((r) => r.addedNodes.forEach((n) => { if (n.textContent) msgs.push(n.textContent); })));
        mo.observe(live, { childList: true, characterData: true, subtree: true });
        return { msgs, async stop() { await new Promise((r) => setTimeout(r, 0)); mo.disconnect(); return msgs; } };
      },
      vis(id) { const el = document.getElementById(id); return !!el && !el.hidden && el.getClientRects().length > 0; },
      /** Mark tier i of `track` complete. HIP without that tier (its bank
       *  is empty or partial, HIP-SPEC 7.6) is skipped; any other missing
       *  tier is a test bug and throws. */
      completeTier(track, i) {
        const g = window.__ghost;
        const tier = Object.keys(g.QUESTIONS[track] || {})[i];
        if (!tier) { if (track === 'hip') return; throw new Error('completeTier: no tier ' + i + ' in ' + track); }
        g.QUESTIONS[track][tier].forEach((q) => g.app.state.markComplete(track, q.id));
      },
    };
  });

  report('practice: commands in help, in-track help, palette and Tab completion', await p4.evaluate(async () => {
    const { app, GhostPanels } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    await t.typeLine(app, 'help');
    let scr = await t.screen(app);
    ['sprint [track]', 'sprint board', 'daily [track]', 'scratch [track]', 'debrief', 'sprint times and daily history stay on this device']
      .forEach((c) => { if (!scr.includes(c)) fails.push('help lacks ' + c); });
    const idle = GhostPanels.paletteItems().map((i) => i.line);
    ['sprint', 'sprint python', 'sprint board', 'daily', 'daily rust', 'scratch sql', 'scratch javascript', 'scratch rust', 'debrief']
      .forEach((c) => { if (!idle.includes(c)) fails.push('IDLE palette lacks ' + c); });
    app.inputBuffer = 'spri'; app.cursorPos = 4; app.handleTab();
    if (app.inputBuffer.trim() !== 'sprint') fails.push('Tab did not complete sprint: ' + JSON.stringify(app.inputBuffer));
    app.inputBuffer = 'debr'; app.cursorPos = 4; app.handleTab();
    if (app.inputBuffer.trim() !== 'debrief') fails.push('Tab did not complete debrief: ' + JSON.stringify(app.inputBuffer));
    app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput();
    await t.typeLine(app, 'sprint sql');
    app.term.clear();
    await t.typeLine(app, 'help');
    scr = await t.screen(app);
    ['sprint [track]', 'skip', 'daily [track]', 'scratch [track]', 'debrief'].forEach((c) => { if (!scr.includes(c)) fails.push('in-track help lacks ' + c); });
    const tr = GhostPanels.paletteItems();
    const trl = tr.map((i) => i.line);
    ['skip', 'Abandon sprint', 'sprint board', 'daily', 'debrief', 'scratch python'].forEach((c) => { if (!trl.includes(c)) fails.push('sprint palette lacks ' + c); });
    const ab = tr.find((i) => i.line === 'Abandon sprint');
    if (!ab || ab.btn !== 'mode-act') fails.push('palette abandon is not the mode-bar button');
    app.onData('\x03'); await t.idle(app);
    if (GhostPanels.paletteItems().some((i) => i.line === 'skip')) fails.push('skip offered with no sprint');
    return fails;
  }));

  report('sprint: 5 unlocked items, normal grading and completion, wall-clock timer, result card, board, one sr message per grade', await p4.evaluate(async () => {
    const g = window.__ghost, { SprintLog, Achievements, GhostPracticeUI, unlockedPool } = g;
    const t = window.__t;
    const fails = [];
    const app = await t.fresh();
    // Two tiers unlocked: the pool is intro + the current tier.
    t.completeTier('sql', 0);
    const tier1 = Object.keys(g.QUESTIONS.sql)[1];
    if (app.state.getCurrentTier('sql') !== tier1) fails.push('setup: tier did not roll over');
    const pool = unlockedPool(app.state, 'sql').map((q) => q.id);
    if (pool.length !== 20) fails.push('unlocked pool is ' + pool.length + ', expected 20');
    let live = t.liveLog();
    await t.typeLine(app, 'sprint sql');
    let msgs = await live.stop();
    const P = app._practice;
    if (!P || P.kind !== 'sprint' || app.mode !== 'TRACK') { fails.push('sprint did not start: ' + JSON.stringify({ mode: app.mode, P })); return fails; }
    if (P.items.length !== 5 || new Set(P.items).size !== 5) fails.push('sprint items not 5 distinct: ' + P.items.join(','));
    P.items.forEach((id) => { if (!pool.includes(id)) fails.push(id + ' is not in the unlocked pool'); });
    if (msgs.length !== 1 || !/Sprint started/.test(msgs[0])) fails.push('start sr: ' + JSON.stringify(msgs));
    if (!t.vis('mode-bar') || document.getElementById('mode-bar').dataset.kind !== 'sprint') fails.push('mode bar not shown for the sprint');
    if (!document.getElementById('terminal-panel').classList.contains('has-mode')) fails.push('terminal panel lacks has-mode');
    if (!t.vis('mode-clock')) fails.push('sprint clock hidden');
    if (document.querySelectorAll('#mode-pips i').length !== 5) fails.push('pips are not 5');
    const card = document.querySelector('#active-question .q-card');
    if (!card || card.dataset.practice !== 'sprint' || !/sprint 1\/5/.test(card.textContent)) fails.push('card is not the sprint card: ' + (card && card.textContent.slice(0, 80)));
    let scr = await t.screen(app);
    if (!/\[SQL \/ SPRINT 1\/5 \//.test(scr)) fails.push('terminal lacks the sprint header');
    // Wall clock: 65 s later (e.g. a throttled background tab) the next paint is right.
    window.__clock.add(65000);
    GhostPracticeUI._tick();
    const ck = document.getElementById('mode-clock').textContent;
    if (!/^01:0[5-6]/.test(ck)) fails.push('clock after +65s reads ' + ck);
    // A wrong answer stays on the item and counts as a miss.
    const first = app.currentQ.id;
    const attempts0 = app.state.sessionAttempts;
    live = t.liveLog();
    await t.submit(app, 'SELECT 1;');
    msgs = await live.stop();
    if (app.currentQ.id !== first || app._practice.miss !== 1) fails.push('wrong answer moved on or was not a miss');
    if (msgs.length !== 1 || !/^Incorrect/.test(msgs[0])) fails.push('wrong grade sr: ' + JSON.stringify(msgs));
    if (app.state.sessionAttempts !== attempts0 + 1) fails.push('wrong answer not recorded as an attempt');
    // Items 1-4 correct: completion counts normally.
    for (let i = 0; i < 4; i++) {
      const q = app.currentQ;
      const was = app.state.isComplete('sql', q.id);
      const inTier = app.state.countCompleteInTier('sql', tier1);
      live = t.liveLog();
      await t.submit(app, t.key(app));
      msgs = await live.stop();
      if (!app.state.isComplete('sql', q.id)) fails.push(q.id + ' not complete after a correct sprint grade');
      if (msgs.length !== 1 || !/Correct/.test(msgs[0])) fails.push('item ' + (i + 1) + ' sr: ' + JSON.stringify(msgs));
      if (!was && app.state.countCompleteInTier('sql', tier1) !== inTier + (q.id.includes('_' ) && g.qIndex(q.id).tier === tier1 ? 1 : 0)) fails.push('tier count wrong after ' + q.id);
      if (was) { const s = await t.screen(app); if (!s.includes('Cleared before: practice only')) fails.push('no practice-only line for ' + q.id); }
      if (app._practice.results.length !== i + 1) fails.push('results not advanced after item ' + (i + 1));
    }
    scr = await t.screen(app);
    if (!/SPRINT 5\/5/.test(scr)) fails.push('no 5/5 header');
    // skip the last item: the sprint ends, one sr message carries the result.
    live = t.liveLog();
    await t.typeLine(app, 'skip');
    msgs = await live.stop();
    if (app._practice) fails.push('practice still set after the last skip');
    if (msgs.length !== 1 || !/Sprint done: 4 of 5 correct in 01:0/.test(msgs[0]) || !/Achievement: Sprint\./.test(msgs[0])) fails.push('skip-finish sr: ' + JSON.stringify(msgs));
    if (!Achievements.has('sprint_done')) fails.push('sprint_done not earned');
    if (Achievements.has('sprint_clean')) fails.push('sprint_clean earned with a miss and a skip');
    const board = SprintLog.read().sql;
    if (board.length !== 1 || board[0].ok !== 4 || board[0].miss !== 1 || board[0].ms < 65000) fails.push('board: ' + JSON.stringify(board));
    scr = await t.screen(app);
    if (!scr.includes('SPRINT · SQL · DONE') || !/time\s+01:0\d\.\d/.test(scr)) fails.push('terminal result block missing');
    if (!t.vis('report-card') || document.getElementById('report-card').dataset.kind !== 'sprint') fails.push('sprint result card not shown');
    const rc = document.getElementById('report-body').textContent;
    if (!/Correct4\/5/.test(rc) || !/Misses1/.test(rc)) fails.push('result card text: ' + rc.slice(0, 120));
    if (t.vis('mode-bar')) fails.push('mode bar still shown after the sprint');
    if (app.mode !== 'TRACK' || !app.currentQ || app.prompt !== 'sql> ') fails.push('no normal question after the sprint');
    // A clean run: new best, sprint_clean, all in the last grade's one message.
    window.__clock.reset();
    await t.typeLine(app, 'sprint');
    if (t.vis('report-card')) fails.push('the previous sprint card stayed up in a new sprint');
    for (let i = 0; i < 5; i++) {
      if (i === 4) live = t.liveLog();
      await t.submit(app, t.key(app));
    }
    msgs = await live.stop();
    if (msgs.length !== 1 || !/Correct/.test(msgs[0]) || !/Sprint done: 5 of 5/.test(msgs[0]) || !/New best\./.test(msgs[0]) || !/Clean sprint/.test(msgs[0])) fails.push('clean finish sr: ' + JSON.stringify(msgs));
    if (!Achievements.has('sprint_clean')) fails.push('sprint_clean not earned');
    const b2 = SprintLog.read().sql;
    if (b2.length !== 2 || b2[0].ok !== 5) fails.push('board order: ' + JSON.stringify(b2));
    const best = document.querySelector('#sprint-best button[data-strack="sql"]');
    if (!best || !/5\/5/.test(best.textContent)) fails.push('panel best row: ' + (best && best.textContent));
    app.term.clear();
    await t.typeLine(app, 'sprint board');
    scr = await t.screen(app);
    if (!scr.includes('SPRINT BOARD') || !/SQL\s+1\.\s+\d\d:\d\d\.\d\s+5\/5/.test(scr) || !/2\.\s+\d\d:\d\d\.\d\s+4\/5/.test(scr)) fails.push('board listing:\n' + scr.slice(-500));
    return fails;
  }));

  report('sprint: Esc, Abandon button, exit and Ctrl+C abandon without saving', await p4.evaluate(async () => {
    const g = window.__ghost, { SprintLog } = g;
    const t = window.__t;
    const fails = [];
    const app = await t.fresh();
    // Esc
    await t.typeLine(app, 'sprint sql');
    await t.submit(app, t.key(app));
    let live = t.liveLog();
    app.onData('\x1b'); await t.idle(app);
    let msgs = await live.stop();
    let scr = await t.screen(app);
    if (app._practice || !scr.includes('Sprint abandoned.') || !/1 of 5 answered/.test(scr)) fails.push('Esc did not abandon');
    if (msgs.length !== 1 || !msgs[0].startsWith('Sprint abandoned. SQL, Introductory, question ')) fails.push('Esc sr: ' + JSON.stringify(msgs));
    if (SprintLog.read().sql.length) fails.push('an abandoned sprint was saved');
    if (app.mode !== 'TRACK' || !app.currentQ || t.vis('mode-bar')) fails.push('after Esc: not back on a normal question');
    // Esc outside a sprint does nothing.
    const q0 = app.currentQ.id;
    app.onData('\x1b'); await t.idle(app);
    if (app.currentQ.id !== q0 || app.mode !== 'TRACK') fails.push('Esc outside a sprint changed something');
    // The mode bar's Abandon button
    await t.typeLine(app, 'sprint');
    document.getElementById('mode-act').click();
    await t.idle(app);
    if (app._practice) fails.push('Abandon button did not abandon');
    // exit leaves the track, abandoning the sprint
    await t.typeLine(app, 'sprint');
    await t.typeLine(app, 'exit');
    scr = await t.screen(app);
    if (app.mode !== 'IDLE' || app._practice || !/Sprint abandoned\.\s+Not saved/.test(scr)) fails.push('exit in a sprint');
    // Ctrl+C
    await t.typeLine(app, 'sprint javascript');
    if (!app._practice || app._practice.track !== 'javascript') fails.push('sprint javascript did not start from GHOST>');
    app.onData('\x03'); await t.idle(app);
    if (app.mode !== 'IDLE' || app._practice || t.vis('mode-bar') || document.getElementById('terminal-panel').classList.contains('has-mode')) fails.push('Ctrl+C left practice state behind');
    if (SprintLog.read().sql.length || SprintLog.read().javascript.length) fails.push('abandoned runs saved');
    // review / second sprint refused while one runs
    await t.typeLine(app, 'sprint sql');
    app.term.clear();
    await t.typeLine(app, 'review');
    await t.typeLine(app, 'daily');
    scr = await t.screen(app);
    if ((scr.match(/A sprint is running/g) || []).length !== 2 || !app._practice || app._review) fails.push('review / daily not refused during a sprint');
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('daily: date-seeded pick, frozen once shown, streak, heat map, midnight and clock changes', await p4.evaluate(async () => {
    const g = window.__ghost, { DailyLog, Achievements, dailyPick, dayNum, dayKey } = g;
    const t = window.__t;
    const fails = [];
    // Pure pick: same inputs, same pick; it varies with the day.
    const pool = g.QUESTIONS.sql[Object.keys(g.QUESTIONS.sql)[0]].map((q) => q.id);
    const seen = new Set();
    for (let d = 1; d <= 20; d++) {
      const day = '2026-04-' + String(d).padStart(2, '0');
      const a = dailyPick(day, 'sql', pool);
      if (a !== dailyPick(day, 'sql', pool.slice())) fails.push('dailyPick not deterministic for ' + day);
      seen.add(a);
    }
    if (seen.size < 4) fails.push('dailyPick hardly varies: ' + seen.size);
    if (dayNum('2026-03-08') + 1 !== dayNum('2026-03-09') || dayKey(dayNum('2026-03-29')) !== '2026-03-29' || !Number.isNaN(dayNum('2026-02-30'))) fails.push('day arithmetic');
    const app = await t.fresh();
    // 23:59:50 on 2026-03-10: start the SQL drill, clear it after midnight.
    window.__clock.setLocal(2026, 3, 10, 23, 59, 50);
    await t.typeLine(app, 'daily sql');
    let scr = await t.screen(app);
    const P = app._practice;
    if (!P || P.kind !== 'daily' || P.day !== '2026-03-10') { fails.push('daily did not start: ' + JSON.stringify(P)); return fails; }
    if (!scr.includes('DAILY DRILL · 2026-03-10') || !/\[SQL \/ DAILY 2026-03-10 \//.test(scr)) fails.push('daily block / header missing');
    const picks = DailyLog.read().picks['2026-03-10'] || {};
    // v4.3: one pick per OPEN track (5 while CUDA is locked); none for cuda.
    const openN = g.TRACKS.filter((tr) => g.trackUnlocked(app.state, tr)).length;
    if (Object.keys(picks).length !== openN || picks.sql !== P.qid || picks.cuda) fails.push('picks not frozen for all open tracks on view (' + openN + '): ' + JSON.stringify(picks));
    if (document.querySelector('#active-question .q-card').dataset.practice !== 'daily') fails.push('card is not the daily card');
    if (!t.vis('mode-bar') || document.getElementById('mode-bar').dataset.kind !== 'daily' || t.vis('mode-clock')) fails.push('daily mode bar');
    // Wrong stays.
    await t.submit(app, 'SELECT 1;');
    if (!app._practice || app.currentQ.id !== P.qid) fails.push('wrong answer left the drill');
    window.__clock.setLocal(2026, 3, 11, 0, 0, 30);
    let live = t.liveLog();
    await t.submit(app, t.key(app));
    let msgs = await live.stop();
    if (!DailyLog.isDone('2026-03-10', 'sql')) fails.push('a drill served before midnight was not credited to its day');
    if (msgs.length !== 1 || !/Daily sql drill done\. Streak: 1 day\./.test(msgs[0]) || !/Achievements?: .*Daily drill/.test(msgs[0])) fails.push('daily sr: ' + JSON.stringify(msgs));
    scr = await t.screen(app);
    if (!scr.includes('credited to 2026-03-10')) fails.push('no credited-to line');
    if (app._practice || !app.currentQ || t.vis('mode-bar')) fails.push('no normal question after the drill');
    if (!Achievements.has('daily_first')) fails.push('daily_first not earned');
    // 2026-03-11: a new pick, frozen against later progress.
    app.onData('\x03'); await t.idle(app);
    await t.typeLine(app, 'daily');
    const pick11 = DailyLog.read().picks['2026-03-11'].sql;
    if (!app._practice || app._practice.qid !== pick11 || app._practice.track !== 'sql') fails.push('daily with no track did not serve the sql pick');
    t.completeTier('sql', 0);
    if (DailyLog.pick(app.state, 'sql', '2026-03-11') !== pick11) fails.push('pick changed after progress');
    await t.submit(app, g.qIndex(pick11).q.expected_query);
    if (DailyLog.streak('2026-03-11') !== 2) fails.push('streak after two days: ' + DailyLog.streak('2026-03-11'));
    app.term.clear();
    await t.typeLine(app, 'daily sql');
    scr = await t.screen(app);
    if (!scr.includes('The sql drill is done for today.') || app._practice) fails.push('a done drill was served again');
    // Expired: served on 03-11, cleared on 03-13: graded, no credit.
    app._practice = null;
    await t.typeLine(app, 'daily javascript');   // leaves sql, enters javascript
    const PJ = app._practice;
    window.__clock.setLocal(2026, 3, 13, 9);
    const r1 = app._dailyCredit(PJ);
    if (r1.credited || r1.reason !== 'expired') fails.push('a two-day-old drill: ' + JSON.stringify(r1));
    // Clock moved back below the last record: no credit, streak kept.
    window.__clock.setLocal(2026, 3, 9, 9);
    const r2 = app._dailyCredit({ kind: 'daily', track: 'rust', qid: 'x', day: '2026-03-09' });
    if (r2.credited || r2.reason !== 'clock') fails.push('clock moved back: ' + JSON.stringify(r2));
    if (DailyLog.streak('2026-03-09') !== 2) fails.push('streak after the clock moved back: ' + DailyLog.streak('2026-03-09'));
    app._practice = null;
    app.onData('\x03'); await t.idle(app);
    // Seven days, heat strip and chip.
    window.__clock.setLocal(2026, 3, 16, 10);
    const o = DailyLog.read();
    ['2026-03-12', '2026-03-13', '2026-03-14', '2026-03-15'].forEach((d) => { o.done[d] = { sql: 1, python: 1 }; });
    localStorage.setItem('ghost.daily.v1', JSON.stringify(o));
    await t.typeLine(app, 'daily sql');
    live = t.liveLog();
    await t.submit(app, t.key(app));
    msgs = await live.stop();
    if (DailyLog.streak('2026-03-16') !== 7) fails.push('seven-day streak: ' + DailyLog.streak('2026-03-16'));
    if (msgs.length !== 1 || !/Streak: 7 days\./.test(msgs[0]) || !/Seven days/.test(msgs[0])) fails.push('seven-day sr: ' + JSON.stringify(msgs));
    const heat = document.querySelectorAll('#daily-heat i');
    if (heat.length !== 28) fails.push('heat cells: ' + heat.length);
    else {
      if (!heat[27].classList.contains('today') || heat[27].dataset.n !== '1') fails.push('today cell: ' + heat[27].dataset.n);
      if (heat[23].dataset.n !== '2' || heat[22].dataset.n !== '1' || heat[21].dataset.n !== '1' || heat[20].dataset.n !== '0') fails.push('heat values: ' + Array.from(heat).map((i) => i.dataset.n).join(''));
    }
    if (document.getElementById('daily-chip').textContent !== 'Streak 7') fails.push('chip: ' + document.getElementById('daily-chip').textContent);
    if (document.querySelector('#daily-tracks button[data-dtrack="sql"]').dataset.done !== '1') fails.push('sql daily button not marked done');
    // python and javascript done too: a bare `daily` moves to rust; the
    // open list continues to cpp and never names locked cuda.
    const o2 = DailyLog.read();
    o2.done['2026-03-16'].python = 1; o2.done['2026-03-16'].javascript = 1;
    localStorage.setItem('ghost.daily.v1', JSON.stringify(o2));
    app.term.clear();
    await t.typeLine(app, 'daily');   // in sql, done today: says so and lists rust, cpp
    scr = await t.screen(app);
    if (!/The sql drill is done for today\. Open: `daily rust`, `daily cpp`\./.test(scr) || /daily cuda/.test(scr) || app._practice) fails.push('in-track `daily` on a done track');
    app.onData('\x03'); await t.idle(app);
    await t.typeLine(app, 'daily');
    scr = await t.screen(app);
    if (!/28 days [·░▒▓█]{28} today/.test(scr)) fails.push('terminal heat strip missing');
    if (!app._practice || app._practice.track !== 'rust' || app.state.getActiveTrack() !== 'rust') fails.push('`daily` did not move to the open track (rust)');
    app.onData('\x03'); await t.idle(app);
    // rust done too: a bare `daily` continues to cpp, never to locked cuda.
    const o3 = DailyLog.read();
    o3.done['2026-03-16'].rust = 1;
    localStorage.setItem('ghost.daily.v1', JSON.stringify(o3));
    await t.typeLine(app, 'daily');
    if (!app._practice || app._practice.track !== 'cpp' || app.state.getActiveTrack() !== 'cpp') fails.push('`daily` after rust did not move to cpp: ' + (app._practice && app._practice.track));
    app.onData('\x03'); await t.idle(app);
    // Local midnight while the page is open: the panel follows the date.
    window.__clock.setLocal(2026, 3, 17, 0, 0, 5);
    document.dispatchEvent(new Event('visibilitychange'));
    if (document.getElementById('daily-date').textContent !== '2026-03-17') fails.push('panel did not roll over: ' + document.getElementById('daily-date').textContent);
    if (document.getElementById('daily-chip').textContent !== 'Streak 7') fails.push('streak lost at midnight (yesterday counts until today ends)');
    window.__clock.reset();
    return fails;
  }));

  report('practice storage: junk values are dropped, a throwing localStorage never breaks a sprint or a drill', await p4.evaluate(async () => {
    const g = window.__ghost, { DailyLog, SprintLog } = g;
    const t = window.__t;
    const fails = [];
    const app = await t.fresh();
    localStorage.setItem('ghost.daily.v1', JSON.stringify({ v: 1,
      picks: { x: { sql: 'nope' }, '2026-02-30': { sql: 'sql_intro_01' }, '2026-03-01': { sql: 'py_intro_01', python: 'sql_intro_01', rust: { a: 1 } }, '2026-03-02': { sql: 'sql_intro_02' } },
      done: { '2026-03-01': { sql: 2, python: '1' }, '2026-03-02': { sql: 1, constructor: 1 }, '__proto__': { sql: 1 } } }));
    let o = DailyLog.read();
    if (JSON.stringify(o.picks) !== JSON.stringify({ '2026-03-02': { sql: 'sql_intro_02' } })) fails.push('daily picks: ' + JSON.stringify(o.picks));
    if (JSON.stringify(o.done) !== JSON.stringify({ '2026-03-02': { sql: 1 } })) fails.push('daily done: ' + JSON.stringify(o.done));
    ['garbage', '[]', '{"v":2,"done":{"2026-03-02":{"sql":1}}}', 'null'].forEach((raw) => {
      localStorage.setItem('ghost.daily.v1', raw);
      const r = DailyLog.read();
      if (Object.keys(r.done).length || Object.keys(r.picks).length) fails.push('daily accepted ' + raw);
    });
    localStorage.setItem('ghost.sprint.v1', JSON.stringify({ v: 1, runs: { sql: [
      { ms: -1, ok: 3, at: 1 }, { ms: 1000, ok: 9, at: 1 }, { ms: 1000, ok: 3, at: 0 }, 'x', null,
      { ms: 5000, ok: 5, miss: 'a', at: 1700000000000 }, { ms: 4000, ok: 4, at: 1700000000000 } ], __proto__: [{ ms: 1, ok: 1, at: 1 }] } }));
    const s = SprintLog.read();
    if (s.sql.length !== 2 || s.sql[0].ok !== 5 || s.sql[0].miss !== 0 || s.sql[1].ok !== 4) fails.push('sprint runs: ' + JSON.stringify(s.sql));
    localStorage.setItem('ghost.sprint.v1', '{oops');
    if (SprintLog.read().sql.length) fails.push('sprint accepted bad JSON');
    SprintLog.clear(); DailyLog.clear();
    const orig = Storage.prototype.setItem;
    const origGet = Storage.prototype.getItem;
    Storage.prototype.setItem = function () { throw new Error('QuotaExceededError'); };
    try {
      await t.typeLine(app, 'daily sql');
      if (!app._practice) fails.push('daily did not start with a throwing setItem');
      await t.submit(app, t.key(app));
      if (app._practice || !DailyLog.isDone(g.localDay(), 'sql')) fails.push('drill not credited with a throwing setItem (memory fallback)');
      await t.typeLine(app, 'sprint');
      for (let i = 0; i < 5; i++) await t.submit(app, t.key(app));
      if (app._practice || SprintLog.read().sql.length !== 1) fails.push('sprint not recorded with a throwing setItem');
      Storage.prototype.getItem = function () { throw new Error('SecurityError'); };
      g.GhostPracticeUI.sync(app);
      await t.typeLine(app, 'sprint board');
    } catch (e) { fails.push('threw: ' + e.message); }
    finally { Storage.prototype.setItem = orig; Storage.prototype.getItem = origGet; }
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('scratch: sql / javascript runs through the preview path, result panel, no grading or stats; rust explained', await p4.evaluate(async () => {
    const g = window.__ghost, { Achievements, LearnLog, GhostPanels } = g;
    const t = window.__t;
    const fails = [];
    const app = await t.fresh();
    const before = JSON.stringify(app.state.state);
    const att = app.state.sessionAttempts;
    const learn = localStorage.getItem('ghost.learn.v1');
    const promo = localStorage.getItem('ghost.promo.log.v1');
    await t.typeLine(app, 'scratch rust');
    let scr = await t.screen(app);
    // D29: one message for the pattern-graded tracks (rust, cpp, cuda).
    if (!/Scratch is not available for Rust: graded by pattern match; no compiler in the page\./.test(scr) || app._scratch || app.mode !== 'IDLE') fails.push('scratch rust');
    await t.typeLine(app, 'scratch sql');
    if (!app._scratch || app._scratch.track !== 'sql' || app.prompt !== 'scratch> ' || app.mode !== 'TRACK' || app.currentQ) fails.push('scratch sql did not start');
    if (document.getElementById('hdr-rank').textContent !== 'SCRATCH') fails.push('header rank: ' + document.getElementById('hdr-rank').textContent);
    if (!document.querySelector('#active-question .scratch-card')) fails.push('no scratch card');
    if (!t.vis('mode-bar') || document.getElementById('mode-bar').dataset.kind !== 'scratch') fails.push('scratch mode bar');
    if (document.getElementById('btn-run').disabled || !document.getElementById('btn-submit').disabled) fails.push('run/submit button state in scratch');
    let live = t.liveLog();
    await t.run(app, 'SELECT 41 + 1 AS answer;');
    let msgs = await live.stop();
    scr = await t.screen(app);
    if (!/answer/.test(scr) || !/\b42\b/.test(scr)) fails.push('sql scratch run output missing');
    if (!t.vis('sql-result-section') || !/RUN · 1 row/.test(document.getElementById('sql-result-meta').textContent)) fails.push('sql result panel not shown for scratch');
    if (!Achievements.has('scratch_run') || msgs.length !== 1 || !/Scratch run/.test(msgs[0])) fails.push('scratch_run achievement sr: ' + JSON.stringify(msgs));
    await t.run(app, 'SELEC nonsense');
    scr = await t.screen(app);
    if (!/SQL error/.test(scr)) fails.push('sql error not shown');
    await t.submit(app, 'SELECT 7 AS seven;');
    scr = await t.screen(app);
    if (!scr.includes('Scratch does not grade; running it.') || !/\b7\b/.test(scr)) fails.push('submit in scratch did not run');
    app.term.clear();
    await t.typeLine(app, 'hint');
    await t.typeLine(app, 'tables');
    scr = await t.screen(app);
    if (!scr.includes('Scratch has no question') || !/customers/i.test(scr)) fails.push('hint / tables in scratch');
    const pal = GhostPanels.paletteItems().map((i) => i.line);
    ['Run', 'exit', 'scratch javascript', 'scratch rust', 'tables'].forEach((c) => { if (!pal.includes(c)) fails.push('scratch palette lacks ' + c); });
    if (pal.includes('hint') || pal.includes('Submit')) fails.push('scratch palette offers hint / submit');
    await t.typeLine(app, 'scratch javascript');
    if (!app._scratch || app._scratch.track !== 'javascript') fails.push('switch to javascript scratch');
    await t.run(app, 'const xs = [1, 2, 3];\nconsole.log(xs.map((x) => x * 7).join("|"));');
    scr = await t.screen(app);
    if (!scr.includes('7|14|21')) fails.push('js scratch output missing');
    if (t.vis('sql-result-section')) fails.push('sql panel still shown in javascript scratch');
    await t.typeLine(app, 'exit');
    if (app._scratch || app.mode !== 'IDLE' || app.prompt !== 'GHOST> ' || t.vis('mode-bar')) fails.push('exit from scratch');
    if (JSON.stringify(app.state.state) !== before || app.state.sessionAttempts !== att) fails.push('scratch changed progress or stats');
    if (localStorage.getItem('ghost.learn.v1') !== learn || localStorage.getItem('ghost.promo.log.v1') !== promo) fails.push('scratch touched the ledger');
    // From inside a track: scratch leaves the track first.
    await t.typeLine(app, 'start sql');
    await t.typeLine(app, 'scratch');
    if (!app._scratch || app._scratch.track !== 'sql' || app.state.getActiveTrack() !== 'sql') fails.push('scratch from a track');
    await t.typeLine(app, 'sprint');
    if (app._scratch || !app._practice || app._practice.kind !== 'sprint') fails.push('sprint from scratch');
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('debrief: on exit and `debrief`, terminal block, HUD card, one sr message, Save image downloads a PNG', await (async () => {
    const fails = await p4.evaluate(async () => {
      const g = window.__ghost, { Achievements } = g;
      const t = window.__t;
      const fails = [];
      const app = await t.fresh();
      // Zero graded submits: exit shows no debrief.
      await t.typeLine(app, 'start sql');
      app.term.clear();
      await t.typeLine(app, 'exit');
      let scr = await t.screen(app);
      if (scr.includes('DEBRIEF')) fails.push('debrief after an exit with no submits');
      await t.typeLine(app, 'start sql');
      await t.submit(app, 'SELECT 1;');
      await t.submit(app, t.key(app));
      await t.submit(app, t.key(app));
      app.term.clear();
      let live = t.liveLog();
      await t.typeLine(app, 'debrief');
      let msgs = await live.stop();
      scr = await t.screen(app);
      if (!scr.includes('DEBRIEF · SQL VISIT') || !/attempts 3/.test(scr) || !/accuracy 67%/.test(scr) || !/best streak 2/.test(scr) || !/cleared 2/.test(scr)) fails.push('terminal debrief:\n' + scr.slice(0, 600));
      if (!/topics .+×/.test(scr) || !/lowest .+% mastery/.test(scr)) fails.push('topics / lowest lines missing');
      if (msgs.length !== 1 || !/^Debrief, SQL visit: \d+ minutes?, 3 attempts, 67% accuracy, best streak 2, 2 cleared\./.test(msgs[0]) || !/Achievement: Debrief\./.test(msgs[0])) fails.push('debrief sr: ' + JSON.stringify(msgs));
      if (!Achievements.has('debrief')) fails.push('debrief achievement');
      if (!t.vis('report-card') || document.getElementById('report-card').dataset.kind !== 'debrief') fails.push('debrief card hidden');
      const body = document.getElementById('report-body');
      if (!/Attempts3/.test(body.textContent) || !/Accuracy67%/.test(body.textContent) || !/Topics practised/.test(body.textContent)) fails.push('card text: ' + body.textContent.slice(0, 160));
      if (body.querySelector('script, img, a, [onclick]')) fails.push('card has unexpected elements');
      // exit: debrief of the visit again; the card stays for that command.
      app.term.clear();
      live = t.liveLog();
      await t.typeLine(app, 'exit');
      msgs = await live.stop();
      scr = await t.screen(app);
      if (app.mode !== 'IDLE' || !scr.includes('DEBRIEF · SQL VISIT') || msgs.length !== 1) fails.push('exit debrief: ' + JSON.stringify(msgs));
      app.term.clear();
      await t.typeLine(app, 'debrief');
      scr = await t.screen(app);
      if (!scr.includes('DEBRIEF · THIS SESSION') || !/attempts 3/.test(scr)) fails.push('session debrief at GHOST>');
      // Ctrl+C ends a visit silently.
      await t.typeLine(app, 'start sql');
      await t.submit(app, 'SELECT 1;');
      app.term.clear();
      app.onData('\x03'); await t.idle(app);
      scr = await t.screen(app);
      if (scr.includes('DEBRIEF')) fails.push('Ctrl+C printed a debrief');
      // `start` of another track replaces an old card.
      await t.typeLine(app, 'start sql');
      if (t.vis('report-card')) fails.push('old card kept after a new start');
      await t.typeLine(app, 'debrief');
      if (!t.vis('report-card')) fails.push('card not shown in the track');
      return fails;
    });
    try {
      const [dl] = await Promise.all([p4.waitForEvent('download', { timeout: 10000 }), p4.click('#report-save')]);
      const name = dl.suggestedFilename();
      if (!/^ghost-debrief-\d{4}-\d\d-\d\d\.png$/.test(name)) fails.push('download name: ' + name);
      const fp = await dl.path();
      const buf = fs.readFileSync(fp);
      const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
      if (buf.length < 2000 || !sig.every((b, i) => buf[i] === b)) fails.push('download is not a PNG (' + buf.length + ' bytes)');
    } catch (e) { fails.push('Save image: ' + e.message); }
    await p4.click('#report-close');
    if (await p4.evaluate(() => window.__t.vis('report-card'))) fails.push('Close did not hide the card');
    return fails;
  })());

  report('practice keys: reset clears both, import keeps both, export leaves them out', await p4.evaluate(async () => {
    const g = window.__ghost, { SprintLog, DailyLog } = g;
    const t = window.__t;
    const fails = [];
    const app = await t.fresh();
    await t.typeLine(app, 'daily sql');
    await t.submit(app, t.key(app));
    await t.typeLine(app, 'sprint');
    for (let i = 0; i < 5; i++) await t.submit(app, t.key(app));
    app.onData('\x03'); await t.idle(app);
    const sp = localStorage.getItem('ghost.sprint.v1'), dy = localStorage.getItem('ghost.daily.v1');
    if (!sp || !dy) { fails.push('setup: keys not written'); return fails; }
    const exp = app.state.exportJson();
    if (/ghost\.(sprint|daily)|picks|"runs"/.test(exp)) fails.push('export carries practice data');
    if (JSON.parse(localStorage.getItem('ghostTerminal.state')).version !== 4) fails.push('STATE_VERSION changed');
    app._doImport(exp);
    if (localStorage.getItem('ghost.sprint.v1') !== sp || localStorage.getItem('ghost.daily.v1') !== dy) fails.push('import changed the practice keys');
    if (app._page.attempts !== 0) fails.push('import did not restart the session debrief');
    await t.typeLine(app, 'reset');
    await t.typeLine(app, 'yes');
    if (localStorage.getItem('ghost.sprint.v1') !== null || localStorage.getItem('ghost.daily.v1') !== null) fails.push('reset left practice keys');
    if (SprintLog.read().sql.length || Object.keys(DailyLog.read().done).length) fails.push('reset: logs not empty');
    if (document.getElementById('daily-chip').textContent !== 'Streak 0' || /\d\d:\d\d/.test(document.getElementById('sprint-best').textContent)) fails.push('panel not cleared by reset');
    return fails;
  }));

  report('practice UI: motion levels, 11px floor, keyboard buttons, mobile 390 (mode bar, sheets)', await (async () => {
    const fails = [];
    const r = await p4.evaluate(async () => {
      const g = window.__ghost;
      const t = window.__t;
      const fails = [];
      const app = await t.fresh();
      const root = document.documentElement;
      // Full motion: tenths on the clock; off: whole seconds and no animations.
      root.setAttribute('data-motion', 'full');
      await t.typeLine(app, 'sprint sql');
      await t.sleep(350);
      if (!/^\d\d:\d\d\.\d$/.test(document.getElementById('mode-clock').textContent)) fails.push('full motion clock: ' + document.getElementById('mode-clock').textContent);
      app.onData('\x1b'); await t.idle(app);
      root.setAttribute('data-motion', 'reduced');
      await t.typeLine(app, 'sprint');
      await t.sleep(1100);
      if (!/^\d\d:\d\d$/.test(document.getElementById('mode-clock').textContent)) fails.push('reduced clock: ' + document.getElementById('mode-clock').textContent);
      app.onData('\x1b'); await t.idle(app);
      await t.typeLine(app, 'debrief');
      const anims = document.getElementById('report-card').getAnimations({ subtree: true });
      if (anims.some((a) => { const k = a.effect && a.effect.getKeyframes ? a.effect.getKeyframes() : []; return k.some((f) => f.transform && f.transform !== 'none'); })) fails.push('reduced motion moved the card');
      await t.sleep(300);
      root.setAttribute('data-motion', 'off');
      g.GhostPracticeUI.hideReport();
      await t.typeLine(app, 'debrief');
      if (document.getElementById('report-card').getAnimations({ subtree: true }).length) fails.push('motion off still animates the card');
      await t.typeLine(app, 'sprint');
      // 11px floor across the new UI.
      const small = [];
      document.querySelectorAll('#mode-bar *, .practice-panel *, #report-card *').forEach((el) => {
        if (!el.getClientRects().length || !el.textContent.trim()) return;
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (fs < 11) small.push((el.id || el.className || el.tagName) + ' ' + fs);
      });
      if (small.length) fails.push('below 11px: ' + small.slice(0, 5).join(', '));
      // Panel buttons are real buttons with names.
      document.querySelectorAll('#daily-tracks button, #sprint-best button, #mode-act').forEach((b) => {
        if (b.tagName !== 'BUTTON' || !(b.getAttribute('aria-label') || b.textContent.trim())) fails.push('unnamed control');
      });
      app.onData('\x1b'); await t.idle(app);
      app.onData('\x03'); await t.idle(app);
      return fails;
    });
    fails.push(...r);
    // A click on a daily button runs `daily <track>`.
    await p4.click('#daily-tracks button[data-dtrack="sql"]');
    await p4.waitForFunction(() => window.__ghost.app._practice && window.__ghost.app._practice.kind === 'daily', null, { timeout: 10000 }).catch(() => fails.push('daily button did not start the drill'));
    await p4.evaluate(async () => { const { app } = window.__ghost; app.onData('\x03'); await window.__t.idle(app); });
    // Mobile.
    await p4.setViewportSize({ width: 390, height: 844 });
    await p4.waitForTimeout(200);
    const m = await p4.evaluate(async () => {
      const t = window.__t, app = window.__ghost.app;
      const fails = [];
      await t.typeLine(app, 'sprint sql');
      await t.sleep(150);
      const bar = document.getElementById('mode-bar').getBoundingClientRect();
      const term = document.getElementById('terminal').getBoundingClientRect();
      if (!t.vis('mode-bar') || bar.left < 0 || bar.right > 390 || bar.height < 30) fails.push('mobile mode bar box: ' + JSON.stringify(bar));
      if (term.top < bar.bottom - 1) fails.push('terminal overlaps the mode bar');
      if (!t.vis('mode-clock') || !t.vis('mode-act')) fails.push('mobile clock / abandon hidden');
      const act = document.getElementById('mode-act').getBoundingClientRect();
      if (act.height < 32) fails.push('abandon target ' + act.height + 'px tall');
      app.onData('\x1b'); await t.idle(app);
      app.term.clear();
      await t.typeLine(app, 'debrief');
      const s = await t.screen(app);
      if (!s.includes('The card, with Save image, is in the Question panel.')) fails.push('no mobile card note');
      app.onData('\x03'); await t.idle(app);
      return fails;
    });
    fails.push(...m);
    await p4.click('[data-sheet-open="progress"]');
    await p4.waitForTimeout(150);
    if (!(await p4.evaluate(() => !!document.querySelector('#m-sheet-body #daily-tracks') && window.__t.vis('daily-heat')))) fails.push('progress sheet lacks the practice panel');
    await p4.keyboard.press('Escape');
    await p4.waitForTimeout(100);
    await p4.click('[data-sheet-open="question"]');
    await p4.waitForTimeout(150);
    if (!(await p4.evaluate(() => !!document.querySelector('#m-sheet-body #report-card') && window.__t.vis('report-card')))) fails.push('question sheet lacks the debrief card');
    await p4.keyboard.press('Escape');
    await p4.setViewportSize({ width: 1280, height: 800 });
    return fails;
  })());

  report('practice: tier crossing mid-sprint, closed track, ledger kept on cleared items, scratch SQL starts from the seed', await p4.evaluate(async () => {
    const g = window.__ghost, { LearnLog, QUESTIONS } = g;
    const t = window.__t;
    const fails = [];
    let app = await t.fresh();
    // Ledger: a sprint miss + pass on an item cleared earlier leaves its
    // first-try record, attempts and review state as they were.
    await t.typeLine(app, 'start sql');
    const q1 = app.currentQ.id;
    await t.submit(app, t.key(app));
    const before = JSON.stringify((({ a, w, f, c, h, r, rv }) => ({ a, w, f, c, h, r, rv }))(LearnLog.get(q1)));
    await t.typeLine(app, 'sprint');
    app._practice.items[0] = q1; app._sprintServe();
    await t.submit(app, 'SELECT 1;');
    await t.submit(app, g.qIndex(q1).q.expected_query);
    const after = JSON.stringify((({ a, w, f, c, h, r, rv }) => ({ a, w, f, c, h, r, rv }))(LearnLog.get(q1)));
    if (before !== after) fails.push('ledger of a cleared item changed: ' + before + ' -> ' + after);
    if (app._practice.results.length !== 1) fails.push('sprint did not move on after the cleared item');
    app.onData('\x03'); await t.idle(app);
    // Tier crossing: the 10th item of the tier is the first sprint item.
    app = await t.fresh();
    const tiers = Object.keys(QUESTIONS.sql);
    const intro = QUESTIONS.sql[tiers[0]];
    intro.slice(0, 9).forEach((q) => app.state.markComplete('sql', q.id));
    await t.typeLine(app, 'sprint sql');
    const tenth = intro[9].id;
    app._practice.items = [tenth].concat(app._practice.items.filter((x) => x !== tenth)).slice(0, 5);
    app._sprintServe();
    app.term.clear();
    const live = t.liveLog();
    await t.submit(app, t.key(app));
    const msgs = await live.stop();
    const scr = await t.screen(app);
    if (app.state.getCurrentTier('sql') !== tiers[1]) fails.push('no promotion: ' + app.state.getCurrentTier('sql'));
    if (!/PROMOTED|AMATEUR/i.test(scr)) fails.push('no promotion record printed');
    if (!app._practice || app._practice.kind !== 'sprint' || app._practice.results.length !== 1 || !/SPRINT 2\/5/.test(scr)) fails.push('sprint did not continue at 2/5 after the promotion');
    if (msgs.length !== 1) fails.push('crossing grade sr messages: ' + JSON.stringify(msgs));
    for (let i = 0; i < 4; i++) await t.submit(app, t.key(app));
    if (app._practice || !app.currentQ) fails.push('sprint did not finish after a crossing');
    app.onData('\x03'); await t.idle(app);
    // A closed track: sprint and daily still serve from every tier; after
    // them the track is closed again (no question, no error).
    app = await t.fresh();
    tiers.forEach((ti, i) => t.completeTier('sql', i));
    await t.typeLine(app, 'sprint sql');
    if (!app._practice || app._practice.items.length !== 5) fails.push('no sprint on a closed track');
    for (let i = 0; i < 5 && app._practice; i++) await t.submit(app, t.key(app));
    if (app._practice) fails.push('closed-track sprint did not finish');
    await t.typeLine(app, 'daily sql');
    if (!app._practice || app._practice.kind !== 'daily') fails.push('no daily on a closed track');
    else await t.submit(app, t.key(app));
    if (app._practice) fails.push('closed-track daily did not finish');
    app.onData('\x03'); await t.idle(app);
    // Scratch SQL: each run starts from the seed database.
    app = await t.fresh();
    await t.typeLine(app, 'scratch sql');
    await t.run(app, 'DELETE FROM customers;');
    app.term.clear();
    await t.run(app, 'SELECT COUNT(*) AS n FROM customers;');
    const s2 = await t.screen(app);
    if (!/\bn\b.*\b10\b/.test(s2)) fails.push('a scratch DELETE carried into the next run: ' + s2.slice(0, 200));
    await t.typeLine(app, 'exit');
    await t.typeLine(app, 'start sql');
    const q = app.currentQ.id;
    await t.submit(app, t.key(app));
    if (!app.state.isComplete('sql', q)) fails.push('graded SQL after scratch DELETE failed');
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  // ------------------------------------------- v4.2 review fixes (practice)
  report('review fixes: a hint or a practice grade on an item cleared before leaves the promotion record and the first-clear ledger alone', await p4.evaluate(async () => {
    const g = window.__ghost, { PromoLog, LearnLog } = g;
    const t = window.__t;
    const fails = [];
    // Cleared first try, then a hint on it in a sprint.
    let app = await t.fresh();
    await t.typeLine(app, 'start sql');
    const q1 = app.currentQ.id;
    await t.submit(app, t.key(app));
    const cellsBefore = JSON.stringify(PromoLog.cells('sql', 'introductory'));
    await t.typeLine(app, 'sprint');
    app._practice.items[0] = q1; app._sprintServe();
    if (!app.currentQ || app.currentQ.id !== q1) fails.push('setup: sprint did not serve ' + q1);
    await t.typeLine(app, 'hint');
    const pl = PromoLog.get('sql', 'introductory');
    if (!pl || pl.h[q1]) fails.push('a hint on a cleared sprint item set "with hint" in the promotion record');
    if (JSON.stringify(PromoLog.cells('sql', 'introductory')) !== cellsBefore) fails.push('promotion cells changed: ' + JSON.stringify(PromoLog.cells('sql', 'introductory')).slice(0, 200));
    const it1 = LearnLog.get(q1);
    if (!it1 || it1.h !== 0 || it1.f !== 1) fails.push('ledger of the cleared item changed: ' + JSON.stringify(it1));
    app.onData('\x03'); await t.idle(app);
    // Cleared with no ledger record (as after an import): a sprint miss,
    // a hint and a pass write no first-clear fields; the item stays 'unrecorded'.
    app = await t.fresh();
    t.completeTier('sql', 0);
    const q2 = g.QUESTIONS.sql.introductory[1].id;
    await t.typeLine(app, 'sprint sql');
    app._practice.items[0] = q2; app._sprintServe();
    await t.submit(app, 'SELECT 1;');
    await t.typeLine(app, 'hint');
    await t.submit(app, t.key(app));
    const it2 = LearnLog.get(q2) || {};
    if (it2.c !== undefined || it2.f !== undefined || it2.a || it2.w || it2.h) fails.push('practice on a cleared, unrecorded item wrote first-clear fields: ' + JSON.stringify(it2));
    if (LearnLog.itemState(app.state, 'sql', q2) !== 'unrecorded') fails.push('item state ' + LearnLog.itemState(app.state, 'sql', q2));
    if (PromoLog.get('sql', 'introductory')) fails.push('practice on a cleared item wrote a promotion record');
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('review fixes: a daily pick kept from before an import that lowered progress is picked again from the unlocked pool', await p4.evaluate(async () => {
    const g = window.__ghost, { DailyLog, unlockedPool, localDay } = g;
    const t = window.__t;
    const fails = [];
    const app = await t.fresh();
    const today = localDay();
    const am = g.QUESTIONS.sql.amateur[1].id;
    t.completeTier('sql', 0); t.completeTier('sql', 1);
    localStorage.setItem('ghost.daily.v1', JSON.stringify({ v: 1, picks: { [today]: { sql: am } }, done: {} }));
    if (DailyLog.pick(app.state, 'sql', today) !== am) fails.push('setup: in-pool pick was not kept');
    app._doImport(JSON.stringify({ completed: {}, activity: [] }));
    if (app.state.getCurrentTier('sql') !== 'introductory') fails.push('setup: import did not lower progress');
    await t.typeLine(app, 'daily sql');
    const pool = unlockedPool(app.state, 'sql').map((q) => q.id);
    if (!app.currentQ || !pool.includes(app.currentQ.id)) fails.push('daily served ' + (app.currentQ && app.currentQ.id) + ', not in the unlocked pool');
    const kept = DailyLog.read().picks[today].sql;
    if (!pool.includes(kept)) fails.push('stored pick still ' + kept);
    if (app.currentQ) {
      await t.submit(app, t.key(app));
      if (app.state.isComplete('sql', am)) fails.push('a locked-tier item was completed');
    }
    app.onData('\x03'); await t.idle(app);
    // A drill already done keeps its pick (the done mark belongs to it).
    localStorage.setItem('ghost.daily.v1', JSON.stringify({ v: 1, picks: { [today]: { sql: am } }, done: { [today]: { sql: 1 } } }));
    if (DailyLog.pick(app.state, 'sql', today) !== am) fails.push('a done drill lost its pick');
    return fails;
  }));

  report('review fixes: track names are checked against the track list; a sprint never loops', await p4.evaluate(async () => {
    const g = window.__ghost, { PromoLog } = g;
    const t = window.__t;
    const fails = [];
    let app = await t.fresh();
    for (const bad of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
      app._doImport(JSON.stringify({ completed: {}, activity: [], activeTrack: bad }));
      if (app.state.getActiveTrack() !== null) fails.push('import kept activeTrack ' + bad);
      await t.typeLine(app, 'start ' + bad);
      if (app.mode !== 'IDLE' || app.state.getActiveTrack() === bad) fails.push('start ' + bad + ' entered a track');
      if (PromoLog.get(bad, 'introductory') !== null) fails.push('PromoLog accepted track ' + bad);
    }
    let err = null;
    try { await t.typeLine(app, 'sprint'); } catch (e) { err = e; }
    if (err || !app._practice || app._practice.track !== 'sql' || app._practice.items.length !== 5) fails.push('bare sprint after a bad import: ' + (err ? String(err) : JSON.stringify(app._practice && app._practice.track)));
    // An unknown item at the end ends the run instead of recursing.
    app._practice.items = ['no_such_item'];
    err = null;
    try { app._sprintServe(); } catch (e) { err = e; }
    if (err) fails.push('_sprintServe threw: ' + String(err).slice(0, 120));
    if (app._practice) fails.push('sprint did not end after its last (unknown) item');
    app.onData('\x03'); await t.idle(app);
    // A saved bogus track heals on load.
    app = await t.fresh();
    localStorage.setItem('ghostTerminal.state', JSON.stringify({ version: 4, completed: {}, activity: [], activeTrack: 'constructor' }));
    const st = new g.GameState();
    if (st.getActiveTrack() !== null) fails.push('stored activeTrack constructor survived load');
    app.state.save();
    return fails;
  }));

  report('review fixes: reset prompt at zero completions names what `yes` clears', await p4.evaluate(async () => {
    const { app } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    await t.typeLine(app, 'reset');
    const scr = await t.screen(app);
    if (!/activity log, review queue, achievements, sprint board and daily-drill history/.test(scr)) fails.push('zero-completion reset prompt: ' + scr.slice(-300));
    await t.typeLine(app, 'no');
    if (app.mode !== 'IDLE') fails.push('reset not cancelled');
    return fails;
  }));

  report('review fixes: a debrief and a sprint / scratch start in the same command end as one #sr-live message', await p4.evaluate(async () => {
    const { app } = window.__ghost;
    const t = window.__t;
    const fails = [];
    for (const cmd of ['sprint javascript', 'scratch javascript', 'daily javascript']) {
      await t.fresh();
      await t.typeLine(app, 'start sql');
      await t.submit(app, 'SELECT 1;');
      await t.typeLine(app, cmd);
      const live = document.getElementById('sr-live').textContent;
      if (!/^Debrief, SQL visit/.test(live)) fails.push(cmd + ': final #sr-live lost the debrief: ' + live.slice(0, 120));
      if (cmd === 'sprint javascript' && !/Sprint started/.test(live)) fails.push(cmd + ': no sprint start in ' + live.slice(0, 200));
      if (cmd === 'scratch javascript' && !/Scratch mode, javascript/.test(live)) fails.push(cmd + ': no scratch start in ' + live.slice(0, 200));
      app.onData('\x03'); await t.idle(app);
      await t.typeLine(app, 'exit');
    }
    // A sprint started later on its own announces only itself.
    await t.fresh();
    await t.typeLine(app, 'sprint sql');
    const live = document.getElementById('sr-live').textContent;
    if (!/^Sprint started/.test(live)) fails.push('plain sprint start: ' + live.slice(0, 120));
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('review fixes: the last hint rung announces that it was the last one', await p4.evaluate(async () => {
    const { app } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    await t.typeLine(app, 'start sql');
    const got = [];
    for (let i = 0; i < 4; i++) { await t.typeLine(app, 'hint'); got.push(document.getElementById('sr-live').textContent); }
    if (/last hint/.test(got[2])) fails.push('3rd press already says last: ' + got[2].slice(0, 80));
    if (got[3] === got[2] || !/That was the last hint\. concepts and cheatsheet cover the topic\.$/.test(got[3])) fails.push('4th press: ' + got[3].slice(-120));
    app.onData('\x03'); await t.idle(app);
    return fails;
  }));

  report('review fixes: `concepts` on a lower-tier practice item shows that tier; hint wording; concept pointers name the item\'s own tier', await p4.evaluate(async () => {
    const g = window.__ghost, { QUESTIONS, qIndex } = g;
    const t = window.__t;
    const fails = [];
    const app = await t.fresh();
    t.completeTier('sql', 0);
    await t.typeLine(app, 'sprint sql');
    app._practice.items[0] = QUESTIONS.sql.introductory[2].id; app._sprintServe();
    app.term.clear();
    await t.typeLine(app, 'concepts');
    let scr = await t.screen(app);
    if (!scr.includes('SQL · INTRODUCTORY · CONCEPTS')) fails.push('concepts on an Introductory sprint item: ' + scr.slice(0, 120));
    app.onData('\x03'); await t.idle(app);
    await t.typeLine(app, 'start sql');
    app.term.clear();
    await t.typeLine(app, 'concepts');
    scr = await t.screen(app);
    if (!scr.includes('SQL · AMATEUR · CONCEPTS')) fails.push('concepts in the normal flow: ' + scr.slice(0, 120));
    app.onData('\x03'); await t.idle(app);
    const h = (id) => (qIndex(id).q.hints || []).join(' ');
    if (/post-2000/.test(h('sql_exp_09'))) fails.push('sql_exp_09 still says post-2000');
    if (/once all settle/.test(h('js_int_06'))) fails.push('js_int_06 still says Promise.all waits for all to settle');
    const LBL = { introductory: 'Introductory', amateur: 'Amateur', intermediate: 'Intermediate', experienced: 'Experienced', master: 'Master' };
    Object.keys(QUESTIONS).forEach((tr) => Object.keys(QUESTIONS[tr]).forEach((ti) => QUESTIONS[tr][ti].forEach((q) => (q.hints || []).forEach((x) => {
      const m = /See the (\w+) concepts/.exec(x);
      if (m && m[1] !== LBL[ti]) fails.push(q.id + ' (' + ti + ') points to the ' + m[1] + ' concepts');
    }))));
    return fails;
  }));

  report('review fixes: due map cell shows keyboard focus; hint step visible at 768 / 390; report Close keeps focus in the mobile sheet; phone-width lines wrap at words; topic names not cut off at 1024', await (async () => {
    const fails = [];
    // Due cell + keyboard focus (1280 wide).
    await p4.evaluate(async () => {
      const { app } = window.__ghost; const t = window.__t;
      await t.fresh();
      await t.typeLine(app, 'start sql');
      await t.submit(app, 'SELECT 1;');
      await t.submit(app, t.key(app));
      window.__clock.add(86400000);
      app.onData('\x03'); await t.idle(app);
      app.ui.renderAll(app);
    });
    const due = await p4.evaluate(() => {
      const cell = document.querySelector('.mmap-cell.due');
      if (!cell) return null;
      const below = document.querySelector(`.mmap-cell[data-r="${Number(cell.dataset.r) + 1}"][data-c="${cell.dataset.c}"]`);
      below.focus();
      return { r: cell.dataset.r, c: cell.dataset.c };
    });
    if (!due) fails.push('setup: no due cell');
    else {
      await p4.keyboard.press('ArrowUp');
      const st = await p4.evaluate(() => {
        const a = document.activeElement, cs = getComputedStyle(a);
        return { due: a.classList.contains('due'), fv: a.matches(':focus-visible'), o: [cs.outlineStyle, cs.outlineOffset] };
      });
      if (!st.due || !st.fv) fails.push('setup: keyboard focus not on the due cell: ' + JSON.stringify(st));
      else if (st.o[0] !== 'solid' || st.o[1] !== '0px') fails.push('focused due cell outline ' + JSON.stringify(st.o) + ' (same as unfocused)');
    }
    await p4.evaluate(() => { window.__clock.reset(); });
    // Hint step on the button at tablet and phone width.
    for (const w of [768, 390]) {
      await p4.setViewportSize({ width: w, height: w === 390 ? 844 : 1024 });
      await p4.waitForTimeout(200);
      const r = await p4.evaluate(async () => {
        const { app } = window.__ghost; const t = window.__t;
        await t.fresh();
        await t.typeLine(app, 'start sql');
        const s = document.getElementById('hint-step');
        const out = { text: s.textContent, disp: getComputedStyle(s).display, name: document.getElementById('btn-hint').textContent.replace(/\s+/g, ' ').trim() };
        app.onData('\x03'); await t.idle(app);
        return out;
      });
      if (r.text !== '1/3' || r.disp === 'none' || !/1\/3/.test(r.name)) fails.push(w + 'px hint step: ' + JSON.stringify(r));
    }
    // Phone width (390): report Close inside the Question sheet.
    await p4.evaluate(async () => {
      const { app } = window.__ghost; const t = window.__t;
      await t.fresh();
      await t.typeLine(app, 'start sql');
      await t.submit(app, 'SELECT 1;');
      await t.typeLine(app, 'exit');
    });
    await p4.click('[data-sheet-open="question"]');
    await p4.waitForTimeout(150);
    const ok = await p4.evaluate(() => { const b = document.getElementById('report-close'); if (!b || !window.__t.vis('report-close')) return false; b.focus(); return true; });
    if (!ok) fails.push('setup: no visible Close on the debrief card in the sheet');
    else {
      await p4.keyboard.press('Enter');
      await p4.waitForTimeout(100);
      const f = await p4.evaluate(() => {
        const sh = document.querySelector('.m-sheet') || document.getElementById('m-sheet-close').closest('[role="dialog"]');
        const a = document.activeElement;
        return { open: !!window.__ghost.GhostPanels._sheet, inSheet: !!(sh && sh.contains(a)), el: a === document.body ? 'body' : (a.id || a.className) };
      });
      if (!f.open) fails.push('setup: the sheet closed with the card');
      else if (!f.inSheet) fails.push('focus left the sheet after Close: ' + f.el);
    }
    await p4.keyboard.press('Escape');
    await p4.waitForTimeout(100);
    // Phone width: new practice lines never break mid-word (no xterm soft wraps).
    const wr = await p4.evaluate(async () => {
      const { app } = window.__ghost; const t = window.__t;
      const fails = [];
      await t.fresh();
      const soft = async (label) => {
        await new Promise((r) => app.term.write('', r));
        const b = app.term.buffer.active;
        for (let i = 1; i < b.length; i++) {
          const l = b.getLine(i);
          if (l && l.isWrapped) fails.push(label + ': soft wrap before ' + JSON.stringify(l.translateToString(true).slice(0, 30)) + ' after ' + JSON.stringify(b.getLine(i - 1).translateToString(true)));
        }
        app.term.clear();
      };
      if (app._cols() >= 46) fails.push('setup: terminal is ' + app._cols() + ' columns at 390px');
      // Lesson text (auto-shown concepts) is outside this check.
      ['sql', 'javascript'].forEach((tr) => Object.keys(window.__ghost.QUESTIONS[tr]).forEach((ti) => app.shownConcepts.add(tr + ':' + ti)));
      app.term.clear();
      t.completeTier('javascript', 0); t.completeTier('javascript', 1);
      await t.typeLine(app, 'sprint javascript'); await soft('sprint javascript');
      app.onData('\x03'); await t.idle(app); app.term.clear();
      await t.typeLine(app, 'sprint board'); await soft('sprint board');
      await t.typeLine(app, 'sprint nope'); await soft('sprint usage');
      await t.typeLine(app, 'daily nope'); await soft('daily usage');
      await t.typeLine(app, 'daily javascript');
      const scr = await t.screen(app);
      if (!/28d [·░▒▓█]{28} today/.test(scr)) fails.push('phone heat strip label: ' + scr.slice(0, 200));
      await soft('daily javascript');
      app.onData('\x03'); await t.idle(app);
      return fails;
    });
    fails.push(...wr);
    // 1024x768: topic names are never cut off.
    await p4.setViewportSize({ width: 1024, height: 768 });
    await p4.waitForTimeout(200);
    const tp = await p4.evaluate(async () => {
      const t = window.__t;
      const fails = [];
      await t.fresh();
      for (const b of Array.from(document.querySelectorAll('#topics-tracks button[data-ttrack]'))) {
        b.click();
        await t.sleep(50);
        document.querySelectorAll('.topic-row .tl').forEach((el) => {
          if (el.getClientRects().length && el.scrollWidth > el.clientWidth + 1) fails.push(b.dataset.ttrack + ': ' + el.textContent + ' cut off');
        });
      }
      if (!Array.from(document.querySelectorAll('.topic-row .tl')).some((el) => el.getClientRects().length)) fails.push('setup: no visible topic rows at 1024');
      return fails;
    });
    fails.push(...tp);
    await p4.setViewportSize({ width: 1280, height: 800 });
    await p4.waitForTimeout(150);
    return fails;
  })());

  if (!process.env.SKIP_PYTHON) {
    report('scratch: python runs through the Python preview path', await p4.evaluate(async () => {
      const { app } = window.__ghost;
      const t = window.__t;
      const fails = [];
      await t.fresh();
      const before = JSON.stringify(app.state.state);
      await t.typeLine(app, 'scratch python');
      await t.idle(app, 180000);
      if (!app._scratch || app._scratch.track !== 'python') {
        const s = await t.screen(app);
        fails.push('python scratch did not start: ' + s.slice(-300));
        return fails;
      }
      await t.run(app, 'xs = [n * n for n in range(5)]\nprint(sum(xs), "ok")');
      let scr = await t.screen(app);
      if (!/30 ok/.test(scr)) fails.push('python scratch output missing: ' + scr.slice(-300));
      app.term.clear();
      await t.run(app, 'raise ValueError("scratch boom")');
      scr = await t.screen(app);
      if (!/Error:.*ValueError: scratch boom/.test(scr)) fails.push('python error not shown: ' + scr.slice(-300));
      await t.typeLine(app, 'exit');
      if (JSON.stringify(app.state.state) !== before) fails.push('python scratch changed progress');
      return fails;
    }));
  }

  report('practice page: no CSP violations, no page errors', await p4.evaluate(() => window.__cspViolations.slice()).then((v) => {
    const fails = v.map((x) => 'CSP: ' + x);
    p4Errors.forEach((e) => fails.push('pageerror: ' + e));
    return fails;
  }));
  await ctx4.close();
}

// ------------------------------------------- share code, first frame (v4.2)
// Own context, fresh storage, clipboard permission: the GT1 share code
// (format, checksum, strict decoding of untrusted text), `share` and
// `import <code>` through the terminal and the palette, JSON import still
// strict, and theme-boot.js setting <html data-theme / data-motion> before
// <body> exists.
{
  const ctx5 = await newContext({ viewport: { width: 1280, height: 800 } });
  try { await ctx5.grantPermissions(['clipboard-read', 'clipboard-write'], { origin }); } catch (_) {}
  await ctx5.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      window.__cspViolations.push(e.violatedDirective + ' ' + e.blockedURI);
    });
    try { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.motion', 'off'); } catch (_) {}
  });
  const p5 = await ctx5.newPage();
  const p5Errors = [];
  p5.on('pageerror', (e) => p5Errors.push(e.message));
  await p5.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await p5.waitForFunction(() => window.__ghost && window.__ghost.app && (window.__ghost.app.sql.ready || window.__ghost.app.sql.failed), { timeout: 30000 });
  await p5.evaluate(() => {
    window.__t = {
      sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
      async idle(app, ms = 15000) {
        const t0 = Date.now();
        while (app._busy && Date.now() - t0 < ms) await new Promise((r) => setTimeout(r, 20));
      },
      async screen(app) {
        await new Promise((r) => app.term.write('', r));
        const b = app.term.buffer.active;
        const out = [];
        for (let i = 0; i < b.length; i++) { const l = b.getLine(i); if (l) out.push(l.translateToString(true)); }
        return out.join('\n').replace(/\s+/g, ' ');
      },
      async typeLine(app, text) {
        if (app.inputBuffer) { app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput(); }
        app.onData(text + '\r'); await this.sleep(30); await this.idle(app);
      },
      /** Count #sr-live writes while fn runs. */
      async srCount(fn) {
        const el = document.getElementById('sr-live');
        const msgs = [];
        const mo = new MutationObserver(() => { if (el.textContent) msgs.push(el.textContent); });
        mo.observe(el, { childList: true, characterData: true, subtree: true });
        try { await fn(); await this.sleep(30); } finally { mo.disconnect(); }
        return [...new Set(msgs)];
      },
      async fresh() {
        const g = window.__ghost, app = g.app;
        if (app.mode !== 'IDLE') { app.onData('\x03'); await this.idle(app); }
        if (app.mode !== 'IDLE') { app.mode = 'IDLE'; app.prompt = 'GHOST> '; }
        app.state.resetAll(); g.PromoLog.clear(); g.PromoSeen.clear(); g.LearnLog.clear(); g.Achievements.clear(); window.__begSeed(false);   // so `share` writes GT1
        g.SprintLog.clear(); g.DailyLog.clear();
        app.term.clear();
        return app;
      },
    };
  });

  report('share code: CRC-32 check value, layout, bit order, round trip', await p5.evaluate(() => {
    const { ShareCode, QUESTIONS, app } = window.__ghost;
    const fails = [];
    const crc = ShareCode.crc32(Uint8Array.from('123456789', (c) => c.charCodeAt(0)));
    if (crc !== 0xCBF43926) fails.push('crc32("123456789") = ' + crc.toString(16) + ', expected cbf43926');
    const bank = ShareCode.bank();
    const total = app.state.totalAuthored();
    if (bank.length !== total) fails.push('bank has ' + bank.length + ' items, page has ' + total);
    if (new Set(bank.map((q) => q.id)).size !== bank.length) fails.push('bank ids are not unique');
    const TR = window.__ghost.TRACKS.slice();
    if (bank[0].id !== QUESTIONS[TR[0]].introductory[0].id) fails.push('bit 0 is not the first ' + TR[0] + ' question');
    const B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    const bytesOf = (code) => {
      const s = code.slice(4); const out = []; let acc = 0, bits = 0;
      for (const ch of s) { acc = ((acc << 6) | B.indexOf(ch)) & 0xFFFFFF; bits += 6; if (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255); } }
      return out;
    };
    const mk = (pick, active) => {
      const completed = {}; TR.forEach((t) => { completed[t] = {}; });
      bank.forEach((q, i) => { if (pick(i)) completed[q.track][q.id] = true; });
      return { completed, activeTrack: active };
    };
    const cases = [
      ['none', mk(() => false, null)], ['all', mk(() => true, 'rust')], ['first', mk((i) => i === 0, 'python')],
      ['last', mk((i) => i === bank.length - 1, 'sql')], ['odd', mk((i) => i % 2 === 1, 'javascript')],
      ['random', mk(() => Math.random() < 0.37, 'sql')],
    ];
    for (const [name, st] of cases) {
      const code = ShareCode.encode(st);
      const before = fails.length;
      if (!/^GT1-[A-Za-z0-9_-]+$/.test(code)) { fails.push(name + ': bad code shape ' + code); continue; }
      if (code.length !== 4 + Math.ceil((6 + Math.ceil(bank.length / 8) + 4) * 4 / 3)) fails.push(name + ': length ' + code.length);
      // HIP-SPEC 7.6: the length is computed from the bank while the HIP bank
      // is partial (the line above); the full 350-question bank is 76.
      if (bank.length === 350 && code.length !== 76) fails.push(name + ': a 350-question code is ' + code.length + ' characters, not 76');
      const by = bytesOf(code);
      if (by[0] !== 1) fails.push(name + ': version byte ' + by[0]);
      if (((by[4] << 8) | by[5]) !== bank.length) fails.push(name + ': count field ' + ((by[4] << 8) | by[5]));
      const crcStored = ((by[by.length - 4] << 24) | (by[by.length - 3] << 16) | (by[by.length - 2] << 8) | by[by.length - 1]) >>> 0;
      if (ShareCode.crc32(Uint8Array.from(by.slice(0, -4))) !== crcStored) fails.push(name + ': stored CRC does not cover the header and bitset');
      if (name === 'first' && by[6] !== 0x80) fails.push('first: bit 0 is not the MSB of byte 6 (' + by[6] + ')');
      const dec = ShareCode.decode(code);
      if (dec.activeTrack !== st.activeTrack) fails.push(name + ': active track ' + dec.activeTrack);
      for (const t of TR) {
        const a = Object.keys(dec.completed[t]).sort().join(), b = Object.keys(st.completed[t]).sort().join();
        if (a !== b) fails.push(name + ': ' + t + ' completions differ after the round trip');
      }
      if (ShareCode.encode(dec) !== code) fails.push(name + ': re-encode differs');
      if (ShareCode.decode('  ' + code + '\n').activeTrack !== st.activeTrack) fails.push(name + ': surrounding whitespace not accepted');
      if (fails.length > before) fails.push(name + ' code was ' + code);   // reproducible (the random case)
    }
    return fails;
  }));

  report('share code: untrusted text is refused with a plain message that never repeats it', await p5.evaluate(() => {
    const { ShareCode } = window.__ghost;
    const fails = [];
    const TR = window.__ghost.TRACKS.slice();
    const completed = {}; TR.forEach((t) => { completed[t] = {}; });
    ShareCode.bank().forEach((q, i) => { if (i % 3 === 0) completed[q.track][q.id] = true; });
    const code = ShareCode.encode({ completed, activeTrack: 'sql' });
    const body = code.slice(4);
    const B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    const reject = (label, text, re) => {
      try { ShareCode.decode(text); fails.push(label + ': accepted'); return; }
      catch (e) {
        const m = String(e && e.message);
        if (re && !re.test(m)) fails.push(label + ': message ' + JSON.stringify(m));
        if (typeof text === 'string' && text.length > 8 && m.includes(text.trim().slice(4, 16))) fails.push(label + ': message repeats the input');
        if (/[<>]/.test(m)) fails.push(label + ': message has markup characters');
      }
    };
    // Re-sign helper: forge bytes with a correct CRC to reach the later checks.
    const bytesOf = (s) => { const out = []; let acc = 0, bits = 0; for (const ch of s) { acc = ((acc << 6) | B.indexOf(ch)) & 0xFFFFFF; bits += 6; if (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255); } } return out; };
    const toB64 = (by) => { let o = ''; for (let i = 0; i < by.length; i += 3) { const n = (by[i] << 16) | ((by[i + 1] || 0) << 8) | (by[i + 2] || 0); const c = i + 2 < by.length ? 4 : i + 1 < by.length ? 3 : 2; for (let k = 0; k < c; k++) o += B[(n >> (18 - 6 * k)) & 63]; } return o; };
    const resign = (mut) => {
      const by = bytesOf(body); mut(by);
      const crc = ShareCode.crc32(Uint8Array.from(by.slice(0, -4)));
      const at = by.length - 4; by[at] = crc >>> 24; by[at + 1] = (crc >>> 16) & 255; by[at + 2] = (crc >>> 8) & 255; by[at + 3] = crc & 255;
      return 'GT1-' + toB64(by);
    };
    reject('empty', '', /not a share code/);
    reject('not text', 42, /must be text/);
    reject('no prefix', 'hello world', /not a share code/);
    reject('json', '{"completed":{}}', /not a share code/);
    reject('version 3', 'GT3-' + body, /version/);
    reject('a GT1 body as GT2', 'GT2-' + body, /wrong length/);
    reject('version 10', 'GT10-' + body, /version/);
    reject('bad characters', 'GT1-' + body.slice(0, -1) + '=', /characters/);
    reject('markup', 'GT1-<img src=x onerror=alert(1)>' + body.slice(0, 10), /characters/);
    reject('space inside', 'GT1-' + body.slice(0, 20) + ' ' + body.slice(20), /characters/);
    reject('too long', 'GT1-' + 'A'.repeat(5000), /too long/);
    reject('truncated', code.slice(0, -1), /wrong length/);
    reject('half', code.slice(0, 25), /wrong length/);
    reject('extra', code + 'AAAA', /wrong length/);
    // Every single-character change is caught (checksum or canonical form).
    let missed = 0;
    for (let i = 0; i < body.length; i++) {
      for (const d of [1, 17, 40]) {
        const ch = B[(B.indexOf(body[i]) + d) % 64];
        const t = 'GT1-' + body.slice(0, i) + ch + body.slice(i + 1);
        try { ShareCode.decode(t); missed++; } catch (_) {}
      }
    }
    if (missed) fails.push(missed + ' single-character changes were accepted');
    reject('flipped', 'GT1-' + (body[0] === 'A' ? 'B' : 'A') + body.slice(1), /checksum/);
    const lastIdx = B.indexOf(body[body.length - 1]);
    reject('non-canonical tail', 'GT1-' + body.slice(0, -1) + B[lastIdx ^ 1], /canonical|checksum/);
    reject('version byte 2 (re-signed)', resign((by) => { by[0] = 2; }), /version/);
    reject('count N-1 (re-signed)', resign((by) => { by[5] -= 1; }), new RegExp('holds ' + (ShareCode.bank().length - 1) + ' questions'));
    reject('other question set (re-signed)', resign((by) => { by[2] ^= 0x5a; }), /different question set/);
    reject('track 9 (re-signed)', resign((by) => { by[1] = 9; }), /unknown track/);
    // Fix round (persistence n3): the active-track byte must name a track
    // with questions in the table. With an empty HIP bank the current table
    // ties with LEGACY_6, and byte 7 (hip) used to decode as active "hip".
    const hasHipQ = ShareCode.bank().some((q) => q.track === 'hip');
    const hipIdx = TR.indexOf('hip') + 1;
    const h7 = resign((by) => { by[1] = hipIdx; });
    if (!hasHipQ) reject('track hip with no hip questions (re-signed)', h7, /unknown track/);
    else { try { if (ShareCode.decode(h7).activeTrack !== 'hip') fails.push('track hip: not decoded as hip'); } catch (e) { fails.push('track hip rejected with hip questions: ' + e.message); } }
    // ... and encode never writes it: a page with no hip questions and an
    // active hip writes no active track, so the page reads its own code.
    try {
      const own = ShareCode.decode(ShareCode.encode({ completed, activeTrack: 'hip' }));
      if (own.activeTrack !== (hasHipQ ? 'hip' : null)) fails.push('encode with active hip: decoded active ' + own.activeTrack);
    } catch (e) { fails.push('own code with active hip rejected: ' + e.message); }
    // Fix round (persistence n4): a 64-character (v4.3 / v4.4) code with a
    // wrong count names what codes of that length hold, and this page's size
    // when that differs.
    {
      const L = ShareCode.bank(ShareCode.LEGACY_6);
      const nb = 6 + Math.ceil(L.length / 8) + 4;
      const by = new Array(nb).fill(0);
      const tag = ShareCode.crc32(Uint8Array.from(L.map((q) => q.id).join(','), (ch) => ch.charCodeAt(0) & 255)) & 0xFFFF;
      const n = L.length + 1;
      by[0] = 1; by[2] = tag >> 8; by[3] = tag & 255; by[4] = n >> 8; by[5] = n & 255;
      const crc = ShareCode.crc32(Uint8Array.from(by.slice(0, -4)));
      by[nb - 4] = crc >>> 24; by[nb - 3] = (crc >>> 16) & 255; by[nb - 2] = (crc >>> 8) & 255; by[nb - 1] = crc & 255;
      const have = ShareCode.bank().length;
      // At 300 the current table ties with LEGACY_6 and is picked first.
      const want = have === L.length
        ? 'share code holds ' + n + ' questions; this page has ' + have
        : 'share code holds ' + n + ' questions; a v4.3 code holds ' + L.length + ' (this page has ' + have + ')';
      try { ShareCode.decode('GT1-' + toB64(by)); fails.push('v4.3 code with count ' + n + ': accepted'); }
      catch (e) { if (String(e.message) !== want) fails.push('v4.3 code with count ' + n + ': ' + JSON.stringify(String(e.message)) + ' (want ' + JSON.stringify(want) + ')'); }
    }
    // A well-formed code is accepted (sanity) and prototype names are never keys.
    try {
      const d = ShareCode.decode(code);
      if (Object.keys(d.completed).sort().join() !== TR.slice().sort().join()) fails.push('decoded tracks ' + Object.keys(d.completed));
    } catch (e) { fails.push('valid code rejected: ' + e.message); }
    return fails;
  }));

  report('share: command prints the code, copies it, one sr message; help, palette, Tab; GHOST> only', await p5.evaluate(async () => {
    const { app, GhostPanels } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    app.state.markComplete('sql', 'sql_intro_01');
    app.state.markComplete('rust', 'rs_intro_01');
    app.state.setActiveTrack('sql');
    try { await navigator.clipboard.writeText('before'); } catch (_) {}
    const msgs = await t.srCount(() => t.typeLine(app, 'share'));
    const scr = await t.screen(app);
    const code = app.state.exportCode();
    if (!scr.includes(code)) fails.push('code not printed');
    if (!scr.includes('2 of ' + app.state.totalAuthored() + ' cleared · SQL 1 · PY 0 · JS 0 · RS 1 · C++ 0 · CU 0')) fails.push('summary line missing: ' + scr.slice(-400));
    if (!/checksum against typos; it is not proof of progress/.test(scr)) fails.push('checksum note missing');
    let clip = null; try { clip = await navigator.clipboard.readText(); } catch (e) { clip = 'ERR ' + e.message; }
    if (clip !== code) fails.push('clipboard holds ' + JSON.stringify(clip).slice(0, 80));
    else if (!/Copied to the clipboard\./.test(scr)) fails.push('no "Copied" line');
    if (msgs.length !== 1 || !/copied/i.test(msgs[0] || '')) fails.push('sr messages: ' + JSON.stringify(msgs));
    app.term.clear();
    await t.typeLine(app, 'share x');
    if (!/Usage: share/.test(await t.screen(app))) fails.push('`share x` printed no usage line');
    app.term.clear();
    await t.typeLine(app, 'help');
    const help = await t.screen(app);
    if (!/share .*Print a short progress code/.test(help)) fails.push('help lacks share');
    if (!/import <code\|json>/.test(help)) fails.push('help lacks import <code|json>');
    const idle = GhostPanels.paletteItems();
    if (!idle.some((i) => i.line === 'share')) fails.push('IDLE palette lacks share');
    app.inputBuffer = 'sh'; app.cursorPos = 2; app.handleTab();
    if (app.inputBuffer.trim() !== 'share') fails.push('Tab did not complete share: ' + JSON.stringify(app.inputBuffer));
    app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput();
    // In a track: not a meta-command (it would reach the grader), reached
    // from the palette as exit + share.
    app.state.setActiveTrack('sql');
    for (const s of ['share', 'SHARE', 'share sql', 'import ' + code, code]) {
      if (app._tryMetaCommand(s) !== null) fails.push(JSON.stringify(s.slice(0, 30)) + ' was caught as a meta-command in a track');
    }
    await app._runBusy('', (seq) => app.cmdStart('sql', seq)); await t.idle(app);
    const tr = GhostPanels.paletteItems().find((i) => i.line === 'share');
    if (!tr || JSON.stringify(tr.seq) !== JSON.stringify(['exit', 'share'])) fails.push('in-track palette share is not exit + share: ' + JSON.stringify(tr));
    // Run that sequence: it leaves the track and prints the code at GHOST>.
    app.term.clear();
    if (tr) { await app.runTyped(tr.seq); await t.idle(app); }
    if (app.mode !== 'IDLE') fails.push('palette exit + share left mode ' + app.mode);
    if (!(await t.screen(app)).includes(app.state.exportCode())) fails.push('palette exit + share printed no code');
    // During a sprint the track palette offers it too (with export / import).
    await t.typeLine(app, 'sprint sql');
    if (!app._sprintRunning()) fails.push('sprint did not start');
    const sp = GhostPanels.paletteItems().map((i) => i.line);
    ['share', 'export', 'import'].forEach((c) => { if (!sp.includes(c)) fails.push('sprint palette lacks ' + c); });
    app.onData('\x03'); await t.idle(app);
    if (app.mode !== 'IDLE') { app.onData('\x03'); await t.idle(app); }
    return fails;
  }));

  // Palette pick with the keyboard: a real user action reaches the clipboard.
  {
    const fails = [];
    await p5.evaluate(async () => { await window.__t.fresh(); window.__ghost.app.state.markComplete('python', window.__ghost.QUESTIONS.python.introductory[0].id); try { await navigator.clipboard.writeText('before'); } catch (_) {} });
    await p5.click('#terminal');
    await p5.keyboard.press('Control+k');
    await p5.waitForFunction(() => { const m = document.querySelector('.palette-modal'); return m && !m.hidden; }, { timeout: 5000 }).catch(() => fails.push('palette did not open'));
    await p5.keyboard.type('share');
    await p5.keyboard.press('Enter');
    await p5.waitForFunction(() => !window.__ghost.app._busy && /Copied to the clipboard|Clipboard not available/.test(document.querySelector('.xterm-rows') ? document.querySelector('.xterm-rows').textContent : ''), { timeout: 8000 }).catch(() => {});
    const got = await p5.evaluate(async () => {
      let clip = null; try { clip = await navigator.clipboard.readText(); } catch (e) { clip = 'ERR ' + e.message; }
      return { clip, code: window.__ghost.app.state.exportCode() };
    });
    if (got.clip !== got.code) fails.push('palette share: clipboard holds ' + JSON.stringify(got.clip).slice(0, 80));
    report('share: Ctrl+K, type share, Enter copies the code', fails);
  }

  report('share: clipboard that rejects, throws, hangs or is missing gives the copy-it-yourself line, one sr message, prompt back', await p5.evaluate(async () => {
    const { app } = window.__ghost;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    const clip = navigator.clipboard;
    const modes = {
      reject: () => Promise.reject(new Error('denied')),
      throw: () => { throw new Error('denied'); },
      hang: () => new Promise(() => {}),
    };
    try {
      for (const [name, fn] of Object.entries(modes)) {
        clip.writeText = fn;
        app.term.clear();
        const t0 = performance.now();
        const msgs = await t.srCount(() => t.typeLine(app, 'share'));
        const ms = performance.now() - t0;
        const scr = await t.screen(app);
        if (!/Clipboard not available here: copy the line above\./.test(scr)) fails.push(name + ': no fallback line');
        if (/Copied to the clipboard/.test(scr)) fails.push(name + ': claimed a copy');
        if (msgs.length !== 1 || !/Copy it from there/.test(msgs[0] || '')) fails.push(name + ': sr ' + JSON.stringify(msgs));
        if (ms > 2500) fails.push(name + ': took ' + Math.round(ms) + ' ms');
        if (app.mode !== 'IDLE' || app._busy) fails.push(name + ': prompt not back');
      }
    } finally { delete clip.writeText; }
    const desc = Object.getOwnPropertyDescriptor(Navigator.prototype, 'clipboard');
    try {
      Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
      app.term.clear();
      const msgs = await t.srCount(() => t.typeLine(app, 'share'));
      if (!/Clipboard not available here/.test(await t.screen(app))) fails.push('missing clipboard: no fallback line');
      if (msgs.length !== 1) fails.push('missing clipboard: sr ' + JSON.stringify(msgs));
    } finally { delete navigator.clipboard; if (!navigator.clipboard && desc) Object.defineProperty(Navigator.prototype, 'clipboard', desc); }
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') fails.push('clipboard not restored');
    return fails;
  }));

  report('import: a share code via `import <code>` and the import> prompt; side effects as JSON import', await p5.evaluate(async () => {
    const g = window.__ghost, { app, ShareCode, LearnLog, Achievements, PromoLog, SprintLog, QUESTIONS } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    // A source progress: SQL introductory cleared (Track tier), one JS item.
    QUESTIONS.sql.introductory.forEach((q) => app.state.markComplete('sql', q.id));
    app.state.markComplete('javascript', QUESTIONS.javascript.introductory[3].id);
    app.state.setActiveTrack('javascript');
    const code = app.state.exportCode();
    const want = JSON.stringify(app.state.state.completed);
    // Wipe, add device data, then import the code by argument.
    await t.fresh();
    app.state.recordAttempt(true); app.state.recordAttempt(false);
    const stats = JSON.stringify(app.state.state.stats);
    app.state.logActivity('correct', 'old');
    SprintLog.add('sql', { ms: 30000, ok: 5, miss: 0, at: Date.now() });
    const sprintBefore = JSON.stringify(SprintLog.read());
    const msgs = await t.srCount(() => t.typeLine(app, 'import ' + code));
    if (JSON.stringify(app.state.state.completed) !== want) fails.push('completions differ after import <code>');
    if (app.state.getActiveTrack() !== 'javascript') fails.push('active track ' + app.state.getActiveTrack());
    if (app.state.state.activity.length !== 0) fails.push('activity not emptied: ' + app.state.state.activity.length);
    if (JSON.stringify(app.state.state.stats) !== stats) fails.push('session stats changed: ' + JSON.stringify(app.state.state.stats));
    if (JSON.stringify(SprintLog.read()) !== sprintBefore) fails.push('sprint board changed on import');
    const ofN = ' of ' + app.state.totalAuthored() + ' cleared';   // 350 with every bank loaded
    if (msgs.length !== 1 || !(msgs[0] || '').includes('share code: 11' + ofN)) fails.push('sr messages: ' + JSON.stringify(msgs));
    let saved = null; try { saved = JSON.parse(localStorage.getItem('ghostTerminal.state')); } catch (_) {}
    if (!saved || saved.version !== 4 || JSON.stringify(saved.completed) !== want) fails.push('saved state not the imported one');
    if (!Achievements.has('first_clear')) fails.push('achievements not reconciled from the imported progress');
    if (PromoLog.get('sql', 'introductory')) fails.push('promotion ledger kept after import');
    const scr = await t.screen(app);
    if (!scr.includes('Progress imported from a share code: 11' + ofN)) fails.push('import line missing');
    // The import> prompt takes a code too (case preserved).
    await t.fresh();
    await t.typeLine(app, 'import');
    if (app.mode !== 'IMPORT') fails.push('`import` did not open the prompt');
    await t.typeLine(app, code);
    if (app.mode !== 'IDLE') fails.push('mode after the import prompt: ' + app.mode);
    if (JSON.stringify(app.state.state.completed) !== want) fails.push('completions differ after the import> prompt');
    // A bad code changes nothing (state and storage).
    const beforeState = JSON.stringify(app.state.state), beforeLs = localStorage.getItem('ghostTerminal.state');
    for (const bad of [code.slice(0, -2), 'GT1-' + code.slice(5) + 'A', 'GT9-AAAA', 'GT1-' + '<b>x</b>']) {
      app.term.clear();
      const m2 = await t.srCount(() => t.typeLine(app, 'import ' + bad));
      if (JSON.stringify(app.state.state) !== beforeState || localStorage.getItem('ghostTerminal.state') !== beforeLs) fails.push('a bad code changed progress');
      if (m2.length !== 1 || !/^Import failed: share code .*Progress was not changed\.$/.test(m2[0] || '')) fails.push('bad code sr: ' + JSON.stringify(m2));
      if (!/Import failed: share code/.test(await t.screen(app))) fails.push('bad code: no failure line');
    }
    // JSON import still works and is still strict.
    await t.fresh();
    const json = JSON.stringify({ version: 4, activeTrack: 'sql', completed: { sql: { sql_intro_01: true } }, activity: [], stats: { attempts: 3, correct: 2, streak: 1 } });
    await t.typeLine(app, 'import ' + json);
    if (!app.state.isComplete('sql', 'sql_intro_01') || app.state.state.stats.attempts !== 3) fails.push('JSON import did not apply');
    const keep = JSON.stringify(app.state.state);
    for (const bad of ['{"completed":[],"activity":[]}', '{"completed":{}}', '[1,2]', '{bad json', 'null']) {
      await t.typeLine(app, 'import ' + bad);
      if (JSON.stringify(app.state.state) !== keep) fails.push('bad JSON changed progress: ' + bad);
    }
    if (!/Import failed: progress JSON/.test(await t.screen(app))) fails.push('bad JSON: no failure line');
    return fails;
  }));

  // No clipboard permission granted: typed with real keys, the page either
  // copies (user activation) or says to copy by hand; it never hangs.
  {
    const fails = [];
    const c6 = await newContext({ viewport: { width: 1280, height: 800 } });
    await c6.addInitScript(() => { try { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.motion', 'off'); } catch (_) {} });
    const p6 = await c6.newPage();
    const e6 = [];
    p6.on('pageerror', (e) => e6.push(e.message));
    await p6.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await p6.waitForFunction(() => window.__ghost && window.__ghost.app && (window.__ghost.app.sql.ready || window.__ghost.app.sql.failed), { timeout: 30000 });
    await p6.click('#terminal');
    await p6.keyboard.type('share');
    await p6.keyboard.press('Enter');
    const res = await p6.waitForFunction(() => {
      const app = window.__ghost.app;
      const txt = document.querySelector('.xterm-rows') ? document.querySelector('.xterm-rows').textContent : '';
      const m = /Copied to the clipboard|Clipboard not available here/.exec(txt);
      return (!app._busy && m) ? { line: m[0], sr: document.getElementById('sr-live').textContent } : null;
    }, null, { timeout: 5000 }).then((h) => h.jsonValue()).catch(() => null);
    if (!res) fails.push('no clipboard line within 5 s');
    else {
      console.log('      (no permission grant: "' + res.line + '")');
      if (!/clipboard|Copy it from there/i.test(res.sr)) fails.push('sr: ' + JSON.stringify(res.sr));
    }
    e6.forEach((e) => fails.push('pageerror: ' + e));
    await c6.close();
    report('share: without a clipboard grant, typed share finishes with a truthful line', fails);
  }

  report('share page: no CSP violations, no page errors', await p5.evaluate(() => window.__cspViolations.slice()).then((v) => {
    const fails = v.map((x) => 'CSP: ' + x);
    p5Errors.forEach((e) => fails.push('pageerror: ' + e));
    return fails;
  }));
  await ctx5.close();

  // theme-boot.js: the stored theme and motion are on <html> before <body>
  // exists (the inline page script only runs at the end of <body>).
  const firstFrame = async (init) => {
    const c = await newContext({ viewport: { width: 1280, height: 800 } });
    await c.addInitScript(init);
    await c.addInitScript(() => {
      window.__first = null;
      new MutationObserver((ml, mo) => {
        if (document.body && !window.__first) {
          const r = document.documentElement;
          window.__first = { theme: r.getAttribute('data-theme'), motion: r.getAttribute('data-motion'), glow: r.style.getPropertyValue('--glow-user') };
          mo.disconnect();
        }
      }).observe(document, { childList: true, subtree: true });
    });
    const pg = await c.newPage();
    const errs = [];
    pg.on('pageerror', (e) => errs.push(e.message));
    const urls = [];
    pg.on('request', (r) => urls.push(r.url()));
    await pg.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await pg.waitForFunction(() => window.__ghost && window.__ghost.app, { timeout: 30000 }).catch(() => {});
    const res = await pg.evaluate(() => ({
      first: window.__first,
      end: { theme: document.documentElement.getAttribute('data-theme'), motion: document.documentElement.getAttribute('data-motion') },
      csp: (window.__cspViolations || []).slice(),
      tb: document.querySelector('script[src^="theme-boot.js"]') ? document.querySelector('script[src^="theme-boot.js"]').getAttribute('src') : null,
      head: !!document.head.querySelector('script[src^="theme-boot.js"]'),
    }));
    await c.close();
    return { ...res, errs, urls };
  };
  {
    const fails = [];
    const a = await firstFrame(() => { try { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.theme', 'paper'); localStorage.setItem('ghost.motion', 'off'); localStorage.setItem('ghost.glow', '40'); } catch (_) {} });
    if (!a.first || a.first.theme !== 'paper' || a.first.motion !== 'off') fails.push('paper/off not set before <body>: ' + JSON.stringify(a.first));
    if (a.first && a.first.glow.trim() !== '0.4') fails.push('glow before <body>: ' + JSON.stringify(a.first.glow));
    if (a.end.theme !== 'paper' || a.end.motion !== 'off') fails.push('final attributes ' + JSON.stringify(a.end));
    if (!a.head || !/^theme-boot\.js\?v=[0-9a-f]{12}$/.test(a.tb || '')) fails.push('theme-boot.js tag: ' + a.tb + ' in head: ' + a.head);
    if (!a.urls.some((u) => /\/theme-boot\.js\?v=[0-9a-f]{12}$/.test(u))) fails.push('theme-boot.js?v= was not requested');
    const b = await firstFrame(() => { try { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.theme', '<x>'); localStorage.setItem('ghost.motion', 'reduced'); } catch (_) {} });
    if (!b.first || b.first.theme !== 'ghost' || b.first.motion !== 'reduced') fails.push('junk theme / reduced motion before <body>: ' + JSON.stringify(b.first));
    // Storage that throws: defaults, no page errors.
    const c = await firstFrame(() => {
      try { sessionStorage.setItem('ghost.booted', '1'); } catch (_) {}
      Storage.prototype.getItem = function () { throw new Error('storage disabled'); };
      Storage.prototype.setItem = function () { throw new Error('storage disabled'); };
    });
    if (!c.first || c.first.theme !== 'ghost' || !['full', 'reduced'].includes(c.first.motion)) fails.push('throwing storage: ' + JSON.stringify(c.first));
    c.errs.forEach((e) => fails.push('throwing storage pageerror: ' + e));
    [a, b].forEach((r) => { r.errs.forEach((e) => fails.push('pageerror: ' + e)); r.csp.forEach((x) => fails.push('CSP: ' + x)); });
    report('theme-boot: stored theme / motion / glow on <html> before <body>; junk and throwing storage fall back', fails);
  }
}

// ------------------------------------------------- six tracks (v4.3, A4)
// Spec §8.5 new checks 1-14 (11 is `reveal`, A5). Checks that
// need CUDA questions say "needs cuda questions" (and do not fail) while
// QUESTIONS.cuda is empty; they run in full once the bank is loaded.
{
  const ctx7 = await newContext({ viewport: { width: 1280, height: 800 } });
  await ctx7.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      window.__cspViolations.push(e.violatedDirective + ' ' + e.blockedURI);
    });
    try { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.motion', 'off'); } catch (_) {}
  });
  const p7 = await ctx7.newPage();
  const p7Errors = [];
  p7.on('pageerror', (e) => p7Errors.push(e.message));
  await p7.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await p7.waitForFunction(() => window.__ghost && window.__ghost.app && (window.__ghost.app.sql.ready || window.__ghost.app.sql.failed), { timeout: 30000 });
  await p7.evaluate(() => {
    window.__t = {
      sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
      async idle(app, ms = 15000) {
        const t0 = performance.now();
        while (app._busy && performance.now() - t0 < ms) await new Promise((r) => setTimeout(r, 20));
      },
      async screen(app) {
        await new Promise((r) => app.term.write('', r));
        const b = app.term.buffer.active;
        const out = [];
        for (let i = 0; i < b.length; i++) { const l = b.getLine(i); if (l) out.push(l.translateToString(true)); }
        return out.join('\n').replace(/\s+/g, ' ');
      },
      async typeLine(app, text) {
        if (app.inputBuffer) { app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput(); }
        app.onData(text + '\r'); await this.sleep(30); await this.idle(app);
      },
      async submit(app, text) {
        app.inputBuffer = text; app.cursorPos = text.length; app.redrawInput();
        await app.doSubmit(); await this.idle(app);
      },
      /** Answer key of the item on screen: the SQL query, or a pattern
       *  track's canonical structure. */
      key(app) {
        const q = app.currentQ;
        if (!q) return null;
        return q.expected_query || (q.assertion && q.assertion.structure) || null;
      },
      async fresh() {
        const g = window.__ghost, app = g.app;
        if (app.mode !== 'IDLE') { app.onData('\x03'); await this.idle(app); }
        if (app.mode !== 'IDLE') { app.mode = 'IDLE'; app.prompt = 'GHOST> '; }
        app.state.resetAll(); g.PromoLog.clear(); g.PromoSeen.clear(); g.LearnLog.clear(); g.Achievements.clear(); window.__begSeed();
        g.SprintLog.clear(); g.DailyLog.clear();
        app._hintPos.clear(); app._missPos.clear(); app._review = null; app._practice = null; app._scratch = null; app.currentQ = null;
        app._lastPromoInfo = null;
        try { app.ui.promoDismiss(true); } catch (_) {}
        app.ui.renderAll(app);
        app.term.clear();
        return app;
      },
      liveLog() {
        const live = document.getElementById('sr-live'); const msgs = [];
        const mo = new MutationObserver((recs) => recs.forEach((r) => r.addedNodes.forEach((n) => { if (n.textContent) msgs.push(n.textContent); })));
        mo.observe(live, { childList: true, characterData: true, subtree: true });
        return { msgs, async stop() { await new Promise((r) => setTimeout(r, 0)); mo.disconnect(); return msgs; } };
      },
      /** Mark tier i of `track` complete, leaving the last `leave` items.
       *  HIP without that tier (its bank is empty or partial, HIP-SPEC 7.6)
       *  is skipped; any other missing tier is a test bug and throws. */
      completeTier(track, i, leave = 0) {
        const g = window.__ghost;
        const tier = Object.keys(g.QUESTIONS[track] || {})[i];
        if (!tier) { if (track === 'hip') return; throw new Error('completeTier: no tier ' + i + ' in ' + track); }
        const pool = g.QUESTIONS[track][tier];
        pool.slice(0, pool.length - leave).forEach((q) => g.app.state.markComplete(track, q.id));
      },
      /** Progress and practice storage, to prove a refused command changed nothing. */
      snap(app) {
        const ls = {};
        ['ghostTerminal.state', 'ghost.daily.v1', 'ghost.sprint.v1', 'ghost.promo.seen', 'ghost.learn.v1'].forEach((k) => { ls[k] = localStorage.getItem(k); });
        return JSON.stringify({ st: app.state.state, mode: app.mode, prompt: app.prompt, q: app.currentQ && app.currentQ.id, pr: !!app._practice, ls });
      },
      hasCuda() { return ((window.__ghost.QUESTIONS.cuda || {}).introductory || []).length > 0; },
      /** HIP-SPEC 7.6 (lane A0): at least one hip_* question (the bank is
       *  authored in A2 / B1-B3), and the full bank: 50, 10 per tier. */
      hasHip() {
        const h = window.__ghost.QUESTIONS.hip || {};
        return Object.keys(h).some((ti) => (h[ti] || []).some((q) => q && /^hip_/.test(q.id)));
      },
      hipComplete() {
        const h = window.__ghost.QUESTIONS.hip || {};
        return ['introductory', 'amateur', 'intermediate', 'experienced', 'master']
          .every((ti) => (h[ti] || []).length === 10 && h[ti].every((q) => q && /^hip_/.test(q.id)));
      },
    };
  });
  const notes = [];

  // HIP-SPEC section 8, Checkpoint B: the pins below read `n === 350`, so once
  // the bank is final its size is itself a check (they would go quiet if not).
  report('v4.5 Checkpoint B: a final bank holds 350 questions and its share code is 76 characters', await p7.evaluate((hipFinal) => {
    if (!hipFinal) return [];
    const { ShareCode, TRACKS } = window.__ghost;
    const completed = {}; TRACKS.forEach((t) => { completed[t] = {}; });
    const n = ShareCode.bank().length, len = ShareCode.encode({ completed, activeTrack: 'sql' }).length;
    return n === 350 && len === 76 ? [] : ['bank ' + n + ' (want 350), code ' + len + ' characters (want 76)'];
  }, HIP_FINAL));

  report('v4.3 #1: start / sprint / daily cuda and cuda buttons are refused while locked, with the lock text, and change nothing', await p7.evaluate(async () => {
    const g = window.__ghost, { app, GhostPanels } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    if (g.trackUnlocked(app.state, 'cuda')) { fails.push('cuda open on a fresh state'); return fails; }
    const lockRe = /CUDA is a specialization\. CUDA unlocks after C\+\+ Intermediate \(you are on C\+\+ Introductory, 0\/10\)\. Type `start cpp`\./;
    const before = t.snap(app);
    for (const cmd of ['start cuda', 'start cu', 'sprint cuda', 'daily cuda', 'daily cu', 'sprint cu']) {
      app.term.clear();
      const live = t.liveLog();
      await t.typeLine(app, cmd);
      const msgs = await live.stop();
      const scr = await t.screen(app);
      const bf = app.term.buffer.active; const lines = [];
      for (let i = 0; i < bf.length; i++) { const l = bf.getLine(i); if (l) lines.push(l.translateToString(true)); }
      const at = lines.findIndex((l) => /specialization/.test(l));
      if (at < 1 || !/^GHOST> /.test(lines[at - 1])) fails.push(cmd + ': refusal not right under the typed line: ' + JSON.stringify(lines.slice(0, at + 1)));
      if (!lockRe.test(scr)) fails.push(cmd + ': no lock text: ' + scr.slice(0, 240));
      if (msgs.length !== 1 || !/CUDA is locked/.test(msgs[0])) fails.push(cmd + ': sr ' + JSON.stringify(msgs));
      if (t.snap(app) !== before) fails.push(cmd + ': state changed');
    }
    // Inside a track: `sprint cuda` / `daily cuda` are refused before the
    // track is left (the visit and the question stay).
    await t.typeLine(app, 'start sql');
    const inSql = t.snap(app);
    for (const cmd of ['sprint cuda', 'daily cuda']) {
      app.term.clear();
      await t.typeLine(app, cmd);
      if (!lockRe.test(await t.screen(app))) fails.push('in sql, ' + cmd + ': no lock text');
      if (t.snap(app) !== inSql || app.mode !== 'TRACK' || app.state.getActiveTrack() !== 'sql') fails.push('in sql, ' + cmd + ' changed state');
    }
    await t.typeLine(app, 'exit');
    // Buttons: start bar, empty card, rail row and the daily button.
    await t.fresh();
    const base = t.snap(app);
    const sel = ['#start-bar button[data-track="cuda"]', '#active-question .start-row button[data-track="cuda"]', '#tracks-container .track-block[data-track="cuda"] .track-row'];
    for (const s of sel) {
      const b = document.querySelector(s);
      if (!b) { fails.push('missing ' + s); continue; }
      if (b.getAttribute('aria-disabled') !== 'true') fails.push(s + ' not aria-disabled');
      if (!/CUDA unlocks after C\+\+ Intermediate/.test(b.title)) fails.push(s + ' title ' + JSON.stringify(b.title));
      app.term.clear();
      b.click();
      await t.sleep(60); await t.idle(app);
      if (!lockRe.test(await t.screen(app))) fails.push(s + ' click: no lock text');
      // The refusal starts on its own line (not after `GHOST> `), and a
      // typed refusal has no blank line before it.
      const bf = app.term.buffer.active; const lines = [];
      for (let i = 0; i < bf.length; i++) { const l = bf.getLine(i); if (l) lines.push(l.translateToString(true)); }
      if (lines.some((l) => /^GHOST>.*specialization/.test(l))) fails.push(s + ' click: refusal printed after the prompt');
      if (t.snap(app) !== base) fails.push(s + ' click changed state');
    }
    const db = document.querySelector('#daily-tracks button[data-dtrack="cuda"]');
    if (!db || db.getAttribute('aria-disabled') !== 'true' || db.textContent !== 'CU LOCKED') fails.push('daily CU button: ' + (db && db.textContent));
    else if (db.scrollHeight > db.clientHeight + 1 || db.scrollWidth > db.clientWidth + 1) fails.push('daily CU LOCKED label overflows its button');
    else {
      app.term.clear(); db.click(); await t.sleep(60); await t.idle(app);
      if (!lockRe.test(await t.screen(app)) || t.snap(app) !== base) fails.push('daily CU click not refused cleanly');
    }
    // Palette: the locked commands stay listed, described by the lock.
    const pal = GhostPanels.paletteItems();
    ['start cuda', 'sprint cuda', 'daily cuda'].forEach((c) => {
      const it = pal.find((i) => i.line === c);
      if (!it || !/^CUDA unlocks after C\+\+ Intermediate/.test(it.desc)) fails.push('palette ' + c + ': ' + (it && it.desc));
    });
    // The rail row and the ticker say what opens it.
    const rail = document.querySelector('#tracks-container .track-block[data-track="cuda"]').innerText.replace(/\s+/g, ' ').trim();
    if (rail !== 'CUDA LOCKED · C++ INT 0/10') fails.push('rail row: ' + rail);
    if (!/CUDA\s*LOCKED · C\+\+ INT 0\/10/.test(document.getElementById('ticker-track').textContent.replace(/\s+/g, ' '))) fails.push('ticker lacks the CUDA lock item');
    // Totals keep CUDA in the denominator (D16).
    if (document.getElementById('kpi-total').textContent !== '0/' + app.state.totalAuthored()) fails.push('KPI total ' + document.getElementById('kpi-total').textContent);
    return fails;
  }));

  report('v4.3 #2: `start c++` (alias) enters the C++ track; aliases work for topics and rank', await p7.evaluate(async () => {
    const g = window.__ghost, { app } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    await t.typeLine(app, 'start c++');
    if (app.mode !== 'TRACK' || app.state.getActiveTrack() !== 'cpp' || app.prompt !== 'cpp> ' || !app.currentQ || !/^cpp_/.test(app.currentQ.id)) fails.push('start c++: ' + app.mode + ' ' + app.state.getActiveTrack() + ' ' + app.prompt);
    const scr = await t.screen(app);
    if (!/>> C\+\+ TRACK ENGAGED/.test(scr) || !/\[C\+\+ \/ INTRODUCTORY \/ 1\/10\]/.test(scr)) fails.push('C++ banner / header: ' + scr.slice(0, 200));
    if (document.getElementById('hdr-track').textContent !== 'C++') fails.push('header track ' + document.getElementById('hdr-track').textContent);
    app.term.clear();
    await t.typeLine(app, 'topics c++');
    if (!/C\+\+ · TOPIC MASTERY/.test(await t.screen(app))) fails.push('in-track `topics c++`');
    await t.typeLine(app, 'exit');
    app.term.clear();
    await t.typeLine(app, 'rank cpp');
    if (!/SERVICE RECORD ── C\+\+/.test(await t.screen(app))) fails.push('`rank cpp`');
    app.term.clear();
    await t.typeLine(app, 'topics bogus');
    if (!/Usage: topics \[sql\|python\|javascript\|rust\|cpp\|cuda\|hip\]/.test(await t.screen(app))) fails.push('topics usage');
    return fails;
  }));

  const r3 = await p7.evaluate(async () => {
    const g = window.__ghost, { app, GhostPanels } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    // v4.5 (M1-M3): three bands, 30 rows; band 3 (HIP) has 5 cells a row.
    const cells = GhostPanels._mapCells;
    if (!cells || cells.length !== 30 || cells.some((l, r) => l.length !== (r < 20 ? 15 : 5))) fails.push('map is not 20 x 15 + 10 x 5: ' + (cells && cells.map((l) => l.length).join()));
    if (document.querySelectorAll('#mission-map .mmap-cell').length !== 350) fails.push('map cells ' + document.querySelectorAll('#mission-map .mmap-cell').length);
    const heads = Array.from(document.querySelectorAll('#mission-map .mmap-heads')).map((h) => h.textContent);
    if (heads.join('|') !== 'PYSQLJS|RSC++CU|HIP') fails.push('band heads ' + JSON.stringify(heads));
    const lks = Array.from(document.querySelectorAll('#mission-map .mmap-lock')).map((l) => (l.hidden ? 'hidden:' : '') + l.textContent);
    if (lks.join('|') !== 'CUDA unlocks after C++ Intermediate (0/10)|HIP unlocks after CUDA Intermediate (CUDA opens after C++ Intermediate first)') fails.push('band captions: ' + JSON.stringify(lks));
    if (!/^Mission map: \d+ questions in three bands/.test(document.querySelector('#mission-map [role="grid"]').getAttribute('aria-label'))) fails.push('grid aria-label');
    // Keys: every move lands on a cell (M3 clamp), nothing throws.
    const errs = [];
    const onErr = (e) => errs.push(e.message);
    window.addEventListener('error', onErr);
    const key = (from, k, ctrl) => {
      const el = cells[from.r][from.c];
      GhostPanels._mapRove(el);
      el.dispatchEvent(new KeyboardEvent('keydown', { key: k, ctrlKey: !!ctrl, bubbles: true, cancelable: true }));
      const p = GhostPanels._mapPos || {};
      return p.r + ',' + p.c;
    };
    const full = [[{ r: 19, c: 14 }, 'ArrowDown', false, '20,4'], [{ r: 19, c: 2 }, 'ArrowDown', false, '20,2'], [{ r: 20, c: 4 }, 'ArrowRight', false, '20,4'],
      [{ r: 20, c: 4 }, 'ArrowUp', false, '19,4'], [{ r: 25, c: 0 }, 'End', false, '25,4'], [{ r: 3, c: 0 }, 'End', false, '3,14'],
      [{ r: 0, c: 0 }, 'End', true, '29,4'], [{ r: 29, c: 4 }, 'Home', true, '0,0'], [{ r: 29, c: 4 }, 'ArrowDown', false, '29,4']];
    // Fix round (UX m2): an .empty cell (unauthored HIP item) is never a
    // target. No HIP bank: band 3 is all empty, so moves into it stay put
    // and Ctrl+End stops at band 2's corner. A partial bank: every move
    // from a filled cell lands on a filled cell.
    const nHip = document.querySelectorAll('.mmap-cell[data-mtrack="hip"]:not(.empty)').length;
    const none = [[{ r: 19, c: 14 }, 'ArrowDown', false, '19,14'], [{ r: 19, c: 2 }, 'ArrowDown', false, '19,2'], [{ r: 3, c: 0 }, 'End', false, '3,14'],
      [{ r: 0, c: 0 }, 'End', true, '19,14'], [{ r: 19, c: 14 }, 'Home', true, '0,0']];
    const moves = nHip === 50 ? full : (nHip === 0 ? none : full.filter(([f]) => !cells[f.r][f.c].classList.contains('empty')).map((m) => [m[0], m[1], m[2], null]));
    moves.forEach(([from, k, ctrl, want]) => {
      const got = key(from, k, ctrl);
      const [gr, gc] = got.split(',').map(Number);
      if (want ? got !== want : (!cells[gr] || !cells[gr][gc] || cells[gr][gc].classList.contains('empty'))) fails.push(`${k}${ctrl ? '+ctrl' : ''} from ${from.r},${from.c}: ${got} (want ${want || 'a filled cell'})`);
    });
    window.removeEventListener('error', onErr);
    errs.forEach((e) => fails.push('map key error: ' + e));
    if (document.querySelectorAll('.mmap-cell[data-mtrack="hip"]:not(.locked):not(.empty)').length && t.hasHip()) fails.push('hip cells not locked');
    if (document.getElementById('mmap-total').textContent !== '0/' + app.state.totalAuthored()) fails.push('map chip ' + document.getElementById('mmap-total').textContent);
    let note = '';
    const cu = Array.from(document.querySelectorAll('.mmap-cell[data-mtrack="cuda"]'));
    if (!t.hasCuda()) note = 'needs cuda questions (cell lock state not checked; the band caption was)';
    else {
      const bad = cu.filter((b) => !b.classList.contains('locked') || b.getAttribute('aria-disabled') !== 'true');
      if (bad.length) fails.push(bad.length + ' cuda cells not locked');
      // Locked cells never preview.
      app.term.clear(); cu[0].click(); await t.sleep(60); await t.idle(app);
      if (/PREVIEW · cuda_/.test(await t.screen(app))) fails.push('a locked cuda cell previewed');
      // `goto` of a locked item: named, not entered.
      app.term.clear(); app.cmdGoto(g.QUESTIONS.cuda.introductory[0].id); await t.idle(app);
      const scr = await t.screen(app);
      if (!/Locked: CUDA opens after C\+\+ Intermediate/.test(scr) || /PREVIEW/.test(scr)) fails.push('goto locked cuda: ' + scr.slice(0, 160));
    }
    return { fails, note };
  });
  if (r3.note) notes.push('#3 ' + r3.note);
  report('v4.3 #3 (v4.5 M1-M3): three-band map (20 x 15 + 10 x 5), CUDA and chained HIP band captions, keys clamp to the row; every cuda cell locked' + (r3.note ? ' [' + r3.note + ']' : ''), r3.fails);

  report('v4.3 #4: clearing C++ Intermediate shows the unlock row, marks cuda:unlocked, one #sr-live message', await p7.evaluate(async () => {
    const g = window.__ghost, { app, PromoSeen, Achievements } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    // A promotion with no unlock shows a stamp with no plate.
    t.completeTier('cpp', 0, 1);
    PromoSeen.reconcile(app.state);
    await t.typeLine(app, 'start cpp');
    await t.submit(app, t.key(app));
    if (app.state.getCurrentTier('cpp') !== 'amateur') fails.push('setup: cpp introductory not cleared');
    else if (!document.querySelector('.promo-stamp:not([hidden])')) fails.push('no stamp for the cpp amateur promotion');
    else if (document.querySelectorAll('.promo-stamp .promo-plate').length) fails.push('a plate on a promotion with no unlock: ' + document.querySelector('.promo-stamp__plates').textContent);
    await t.typeLine(app, 'exit');
    t.completeTier('cpp', 1); t.completeTier('cpp', 2, 1);
    PromoSeen.reconcile(app.state);
    if (PromoSeen.has('cuda:unlocked') || g.trackUnlocked(app.state, 'cuda')) fails.push('cuda open before the crossing');
    await t.typeLine(app, 'start cpp');
    if (app.state.getCurrentTier('cpp') !== 'intermediate' || !app.currentQ) { fails.push('setup: not on the last intermediate item'); return fails; }
    app.term.clear();
    const live = t.liveLog();
    await t.submit(app, t.key(app));
    const msgs = await live.stop();
    const scr = await t.screen(app);
    if (app.state.getCurrentTier('cpp') !== 'experienced') fails.push('the canonical key did not clear the item: ' + scr.slice(0, 300));
    if (!scr.includes('CUDA SPECIALIZATION UNLOCKED · `start cuda`')) fails.push('no unlock row: ' + scr.slice(0, 500));
    if (!PromoSeen.has('cuda:unlocked')) fails.push('cuda:unlocked not marked');
    if (msgs.length !== 1 || !/CUDA specialization unlocked/.test(msgs[0] || '') || !/Rank is now Experienced/.test(msgs[0] || '')) fails.push('sr: ' + JSON.stringify(msgs));
    const nAct = app.state.state.activity.filter((a) => a.type === 'unlock' && a.detail === 'CUDA UNLOCKED').length;
    if (nAct !== 1) fails.push('CUDA UNLOCKED activity entries: ' + nAct);
    // v4.5 fix round (UX B1): the HUD stamp (1280px, motion off: settled at
    // once, held 4s) names the opened track, never "TRUE UNLOCKED".
    const plates = Array.from(document.querySelectorAll('.promo-stamp .promo-plate')).map((p) => p.textContent);
    if (plates.length !== 1 || plates[0] !== 'CUDA UNLOCKED') fails.push('stamp plates ' + JSON.stringify(plates));
    // Fix round (UX n7): at 41 columns the unlock row keeps the command.
    const nar = g.PromoText.build(app._lastPromoInfo, 41, (x) => app._promoWidth(x), { style: 'full' }).lines.map(g.PromoText.strip);
    const ur = nar.filter((l) => /UNLOCKED/.test(l));
    if (ur.length !== 1 || ur[0].trim() !== 'CUDA UNLOCKED · `start cuda`') fails.push('41 cols unlock row ' + JSON.stringify(ur));
    const wide = g.PromoText.build(app._lastPromoInfo, 80, (x) => app._promoWidth(x), { style: 'full' }).lines.map(g.PromoText.strip);
    if (!wide.some((l) => l.includes('CUDA SPECIALIZATION UNLOCKED · `start cuda`'))) fails.push('80 cols: the long unlock text is gone');
    if (!Achievements.has('cuda_unlocked')) fails.push('Specialist not earned');
    if (!g.trackUnlocked(app.state, 'cuda')) fails.push('cuda still locked');
    const b = document.querySelector('#start-bar button[data-track="cuda"]');
    if (!b || b.hasAttribute('aria-disabled')) fails.push('start bar cuda still disabled');
    const lk = document.querySelector('#mission-map .mmap-lock');
    if (lk && !lk.hidden) fails.push('map band caption still shown');
    await t.typeLine(app, 'exit');
    return fails;
  }));

  const r5 = await p7.evaluate(async () => {
    const g = window.__ghost, { app, LearnLog } = g;
    const t = window.__t;
    const fails = [];
    if (!t.hasCuda()) return { fails, note: 'needs cuda questions' };
    await t.fresh();
    const qid = g.QUESTIONS.cuda.introductory[2].id;
    const json = JSON.stringify({ version: 4, activeTrack: null, completed: { cuda: { [qid]: true } }, activity: [], stats: {} });
    await t.typeLine(app, 'import ' + json);
    if (!app.state.isComplete('cuda', qid)) { fails.push('import did not apply'); return { fails }; }
    if (app.state.countCompleteInTier('cpp', 'introductory') !== 0) fails.push('setup: cpp progress present');
    if (!g.trackUnlocked(app.state, 'cuda')) fails.push('one cuda completion did not unlock cuda (sticky rule)');
    if (!g.PromoSeen.has('cuda:unlocked')) fails.push('import reconcile did not mark cuda:unlocked');
    // Queue the item for review (due since an old day), then `review`.
    localStorage.setItem('ghost.learn.v1', JSON.stringify({ v: 1, n: 3, items: { [qid]: { a: 2, w: 1, f: 0, c: 1, s: Date.now(), h: 0, r: { q: [], d0: '2000-01-01', m: 0, h: 0 } } } }));
    if (!LearnLog.due(app.state).includes(qid)) fails.push('setup: item not due');
    await t.typeLine(app, 'review');
    if (app.state.getActiveTrack() !== 'cuda' || !app._review || app._review.qid !== qid || !app.currentQ || app.currentQ.id !== qid) fails.push('review did not reach the cuda item: ' + (await t.screen(app)).slice(-300));
    await t.typeLine(app, 'exit');
    return { fails };
  });
  if (r5.note) notes.push('#5 ' + r5.note);
  report('v4.3 #5: sticky unlock: a JSON import with one cuda completion and no cpp progress opens CUDA; review reaches the item' + (r5.note ? ' [' + r5.note + ']' : ''), r5.fails);

  // v4.5 (C4): JSON exported by v4.4 has no `hip` key. It replaces the six
  // tracks it holds; HIP progress on this device stays, and the terminal
  // says so. JSON with a `hip` key replaces HIP too.
  report('v4.5 C4: importing v4.4 JSON (no hip key) keeps this device\'s HIP progress, in memory and in storage, and says so; v4.5 JSON replaces it', await p7.evaluate(async () => {
    const g = window.__ghost, { app } = g, t = window.__t, fails = [];
    const hipQs = (g.QUESTIONS.hip || {}).introductory || [];
    if (!hipQs.length) return fails;
    const ids = (tr) => Object.keys(app.state.state.completed[tr] || {}).sort().join();
    await t.fresh();
    app.state.markComplete('sql', 'sql_am_01');
    const old = JSON.parse(app.state.exportJson());
    delete old.completed.hip; delete old.tracks;
    const now = app.state.exportJson();
    const keep = hipQs.slice(0, 2).map((q) => q.id).sort().join();
    const LINE = 'This export has no HIP data: HIP progress on this device kept.';
    await t.fresh();
    app.state.markComplete('sql', 'sql_am_02');
    app.state.markComplete('cuda', g.QUESTIONS.cuda.introductory[0].id);
    hipQs.slice(0, 2).forEach((q) => app.state.markComplete('hip', q.id));
    const res = app.state.importAny(JSON.stringify(old));
    if (res.kind !== 'json' || res.tracks.includes('hip') || res.tracks.length !== g.TRACKS.length - 1) fails.push('importAny returned ' + JSON.stringify(res));
    app.term.clear();
    await t.typeLine(app, 'import');
    app.inputBuffer = JSON.stringify(old); app.cursorPos = app.inputBuffer.length;
    await app._onEnter(); await t.idle(app);
    if (ids('sql') !== 'sql_am_01' || ids('cuda') !== '') fails.push('the six tracks were not replaced: ' + ids('sql') + ' | ' + ids('cuda'));
    if (ids('hip') !== keep) fails.push('hip: ' + ids('hip'));
    const saved = JSON.parse(localStorage.getItem('ghostTerminal.state'));
    if (Object.keys(saved.completed.hip || {}).sort().join() !== keep) fails.push('stored hip: ' + JSON.stringify(saved.completed.hip));
    const scr = (await t.screen(app)).replace(/\s+/g, ' ');
    if (!scr.includes(LINE)) fails.push('line missing: ' + scr.slice(0, 300));
    // Current JSON (hip: {}) replaces every track, without the line.
    app.term.clear();
    await t.typeLine(app, 'import');
    app.inputBuffer = now; app.cursorPos = now.length;
    await app._onEnter(); await t.idle(app);
    if (ids('hip') !== '') fails.push('v4.5 JSON did not replace hip: ' + ids('hip'));
    if ((await t.screen(app)).replace(/\s+/g, ' ').includes('This export has no')) fails.push('line shown for v4.5 JSON');
    await t.fresh();
    return fails;
  }));

  const r6 = await p7.evaluate(async () => {
    const g = window.__ghost, { app, ShareCode } = g;
    const t = window.__t;
    const fails = [];
    // Made by v4.2's own encoder (the index.html of commit 9e1aa9e):
    // sql introductory 1-10, py_intro_02, js_mas_10, rs_intro_01, active rust.
    const V42 = 'GT1-AQRiTwDIQAAAAAAAP_AAAAAAAAAAAAAABgAAAAAAAJ57gSw';
    if (V42.length !== 51) fails.push('fixture length');
    let dec = null;
    try { dec = ShareCode.decode(V42); } catch (e) { fails.push('legacy code refused: ' + e.message); return { fails }; }
    if (!dec.legacy || Object.keys(dec.completed).sort().join() !== 'javascript,python,rust,sql') fails.push('decode: ' + JSON.stringify(Object.keys(dec.completed)) + ' legacy ' + dec.legacy);
    await t.fresh(); window.__begSeed(false);
    // This device: SQL / Rust progress the code replaces, C++ / CUDA progress it keeps.
    app.state.markComplete('sql', 'sql_am_01');
    app.state.markComplete('rust', 'rs_intro_05');
    const cppKeep = g.QUESTIONS.cpp.introductory.slice(0, 3).map((q) => q.id);
    cppKeep.forEach((id) => app.state.markComplete('cpp', id));
    const cudaKeep = t.hasCuda() ? g.QUESTIONS.cuda.introductory[0].id : null;
    if (cudaKeep) app.state.markComplete('cuda', cudaKeep);
    app.state.logActivity('correct', 'old');
    app.term.clear();
    const live = t.liveLog();
    await t.typeLine(app, 'import ' + V42);
    const msgs = await live.stop();
    const c = app.state.state.completed;
    const ids = (tr) => Object.keys(c[tr] || {}).sort().join();
    if (ids('sql') !== g.QUESTIONS.sql.introductory.map((q) => q.id).sort().join()) fails.push('sql not replaced: ' + ids('sql'));
    if (ids('python') !== 'py_intro_02' || ids('javascript') !== 'js_mas_10' || ids('rust') !== 'rs_intro_01') fails.push('py/js/rs: ' + ids('python') + ' | ' + ids('javascript') + ' | ' + ids('rust'));
    if (ids('cpp') !== cppKeep.slice().sort().join()) fails.push('cpp not kept: ' + ids('cpp'));
    if (cudaKeep && ids('cuda') !== cudaKeep) fails.push('cuda not kept: ' + ids('cuda'));
    if (app.state.getActiveTrack() !== 'rust') fails.push('active track ' + app.state.getActiveTrack());
    if (app.state.state.activity.length !== 0) fails.push('activity not emptied');
    const scr = await t.screen(app);
    if (!scr.includes('Imported a v4.2 code: SQL, Python, JavaScript and Rust replaced; C++, CUDA and HIP progress on this device kept.')) fails.push('legacy import line missing: ' + scr.slice(0, 300));
    if (msgs.length !== 1 || !/^Progress imported from a share code: \d+ of \d+ cleared\.$/.test(msgs[0] || '')) fails.push('sr: ' + JSON.stringify(msgs));
    // The current encoder never writes a 47-character body, nor (once the
    // bank is not the v4.4 one) a 64-character one.
    if (app.state.exportCode().length === 51) fails.push('current code has the legacy length');
    // C1: 301-304 questions tie with the v4.3 / v4.4 length (the header's
    // count tells them apart); past that the lengths differ.
    if (Math.ceil(ShareCode.bank().length / 8) !== Math.ceil(300 / 8) && app.state.exportCode().length === 68) fails.push('current code has the v4.3 / v4.4 length');
    // C3: importCode / importAny return {kind, legacy, tracks}.
    {
      const r = app.state.importAny(V42);
      if (!r || r.kind !== 'code' || r.legacy !== 'v4.2' || r.tracks.join() !== 'python,sql,javascript,rust') fails.push('importAny(v4.2 code) returned ' + JSON.stringify(r));
      const cur = app.state.importAny(app.state.exportCode());
      if (!cur || cur.kind !== 'code' || cur.legacy !== false || cur.tracks.join() !== g.TRACKS.join()) fails.push('importAny(current code) returned ' + JSON.stringify(cur));
      const js = app.state.importAny(app.state.exportJson());
      if (!js || js.kind !== 'json' || js.legacy !== false || js.tracks.join() !== g.TRACKS.join()) fails.push('importAny(json) returned ' + JSON.stringify(js));
    }
    return { fails, note: t.hasCuda() ? '' : 'cuda kept-progress part needs cuda questions (cpp part ran)' };
  });
  if (r6.note) notes.push('#6 ' + r6.note);
  report('v4.3 #6: a v4.2 47-character GT1 code imports, replaces the four tracks and keeps C++ / CUDA' + (r6.note ? ' [' + r6.note + ']' : ''), r6.fails);

  const r7 = await p7.evaluate(async () => {
    const g = window.__ghost, { app, ShareCode } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    const bank = ShareCode.bank();
    const n = bank.length;
    const completed = {}; g.TRACKS.forEach((tr) => { completed[tr] = {}; });
    bank.forEach((q, i) => { if (i % 7 === 3 || (q.track === 'cpp' && i % 2) || (q.track === 'cuda' && i % 3 === 0)) completed[q.track][q.id] = true; });
    const code = ShareCode.encode({ completed, activeTrack: 'cpp' });
    const want = 4 + Math.ceil((6 + Math.ceil(n / 8) + 4) * 4 / 3);
    if (code.length !== want) fails.push('length ' + code.length + ' for ' + n + ' questions');
    if (n === 350 && code.length !== 76) fails.push('350-question code is not 72 characters after GT1-');
    const dec = ShareCode.decode(code);
    if (dec.legacy) fails.push('current code decoded as legacy');
    g.TRACKS.forEach((tr) => { if (Object.keys(dec.completed[tr]).sort().join() !== Object.keys(completed[tr]).sort().join()) fails.push(tr + ' differs after the round trip'); });
    if (dec.activeTrack !== 'cpp' || ShareCode.encode(dec) !== code) fails.push('active track / re-encode');
    await t.typeLine(app, 'import ' + code);
    if (JSON.stringify(app.state.state.completed) !== JSON.stringify(dec.completed)) fails.push('import of the round-tripped code differs');
    // HIP-SPEC 7.6: the length is computed from the bank while the HIP bank
    // is partial; the 72-character pin applies to the full 350-question bank.
    return { fails, note: n === 350 ? ''
      : (n < 300 ? 'needs cuda questions for the full-bank length' : 'the 72-character pin is for the 350-question bank')
        + ' (round trip ran at ' + n + ' questions, ' + (code.length - 4) + ' characters)'
        // Checkpoint A fix round (journeys lens n8): a grep for the HIP wait
        // phrase finds this row too.
        + (n >= 300 ? '; needs the full hip bank' : '') };
  });
  if (r7.note) notes.push('#7 ' + r7.note);
  report('v4.3 #7: a current (72 characters at 350 questions) code round-trips' + (r7.note ? ' [' + r7.note + ']' : ''), r7.fails);

  // HIP-SPEC 7.6 (lane A3): the V44 fixture, made by v4.4.0's own encoder:
  // sql_intro_01..10, cpp_intro_01..03, cuda_intro_01, cuda_mas_10, active
  // cuda. With HIP questions in the bank it is a v4.3 / v4.4 (LEGACY_6)
  // code: the import replaces the six original tracks and keeps HIP. With
  // an empty HIP bank the current id list IS LEGACY_6 and the code decodes
  // as current (C1).
  const r7b = await p7.evaluate(async () => {
    const g = window.__ghost, { app, ShareCode } = g;
    const t = window.__t;
    const fails = [];
    const V44 = 'GT1-AQbZYwEsAAAAAAAAP_AAAAAAAAAAAAAAAAAAAAAAAOAAAAAAACAAAAAAABCgcVAQ';
    if (V44.length !== 68) fails.push('fixture length');
    if (!t.hasCuda()) return { fails, note: 'needs cuda questions' };
    const hip = t.hasHip();
    const Q = g.QUESTIONS;
    const want = {
      sql: Q.sql.introductory.map((q) => q.id).sort().join(),
      cpp: Q.cpp.introductory.slice(0, 3).map((q) => q.id).sort().join(),
      cuda: [Q.cuda.introductory[0].id, Q.cuda.master[9].id].sort().join(),
    };
    let dec = null;
    try { dec = ShareCode.decode(V44); } catch (e) { fails.push('v4.4 code refused: ' + e.message); return { fails }; }
    const six = ['python', 'sql', 'javascript', 'rust', 'cpp', 'cuda'];
    if (hip ? dec.legacy !== 'v4.3' : dec.legacy !== false) fails.push('decode legacy ' + JSON.stringify(dec.legacy) + ' (hip questions: ' + hip + ')');
    if (dec.tracks.join() !== (hip ? six.join() : g.TRACKS.join())) fails.push('decode tracks ' + dec.tracks.join());
    ['sql', 'cpp', 'cuda'].forEach((tr) => { if (Object.keys(dec.completed[tr] || {}).sort().join() !== want[tr]) fails.push('decode ' + tr + ': ' + Object.keys(dec.completed[tr] || {}).join()); });
    if (dec.activeTrack !== 'cuda') fails.push('decode active ' + dec.activeTrack);
    await t.fresh(); window.__begSeed(false);
    app.state.markComplete('sql', 'sql_am_01');
    app.state.markComplete('rust', 'rs_intro_05');
    const hipKeep = hip ? ['introductory', 'amateur', 'intermediate', 'experienced', 'master'].map((ti) => (Q.hip[ti] || [])[0]).filter(Boolean)[0].id : null;
    if (hipKeep) app.state.markComplete('hip', hipKeep);
    app.term.clear();
    const live = t.liveLog();
    await t.typeLine(app, 'import ' + V44);
    const msgs = await live.stop();
    const ids = (tr) => Object.keys(app.state.state.completed[tr] || {}).sort().join();
    ['sql', 'cpp', 'cuda'].forEach((tr) => { if (ids(tr) !== want[tr]) fails.push(tr + ' after import: ' + ids(tr)); });
    if (ids('rust') || ids('python') || ids('javascript')) fails.push('rust / python / js not replaced: ' + ids('rust') + ' | ' + ids('python') + ' | ' + ids('javascript'));
    if (hipKeep && ids('hip') !== hipKeep) fails.push('HIP not kept: ' + ids('hip'));
    if (app.state.getActiveTrack() !== 'cuda') fails.push('active track ' + app.state.getActiveTrack());
    const scr = await t.screen(app);
    const line = 'Imported a v4.3/v4.4 code: SQL, Python, JavaScript, Rust, C++ and CUDA replaced; HIP progress on this device kept.';
    if (hip ? !scr.includes(line) : /Imported a v4/.test(scr)) fails.push('import line: ' + scr.slice(0, 400));
    const cleared = hipKeep ? 16 : 15;
    if (msgs.length !== 1 || msgs[0] !== 'Progress imported from a share code: ' + cleared + ' of ' + app.state.totalAuthored() + ' cleared.') fails.push('sr: ' + JSON.stringify(msgs));
    const n = ShareCode.bank().length;
    const len = app.state.exportCode().length;
    if (len !== 4 + Math.ceil((6 + Math.ceil(n / 8) + 4) * 4 / 3)) fails.push('exportCode length ' + len + ' at ' + n + ' questions');
    if (n === 350 && len !== 76) fails.push('exportCode at 350 questions is ' + len + ' characters, not 76');
    await t.fresh();
    return { fails, note: hip ? '' : 'the kept-HIP part waits for hip questions (decode, replace and length ran)' };
  });
  if (r7b.note) notes.push('V44 ' + r7b.note);
  report('v4.5 V44: a v4.4.0 64-character code imports, replaces the six original tracks, keeps HIP, says "v4.3/v4.4 code"; the current code is longer' + (r7b.note ? ' [' + r7b.note + ']' : ''), r7b.fails);

  const r8 = await p7.evaluate(async (hipFinal) => {
    const g = window.__ghost, { app, PromoSeen, Achievements } = g;
    const t = window.__t;
    const fails = [];
    if (!t.hasCuda()) return { fails, note: 'needs cuda questions' };
    // HIP-SPEC 7.6 / section 8: closing every track needs 10 HIP master items.
    // Once tests/hip_bank.json says the bank is final, that is a failure.
    if (!t.hipComplete()) {
      if (!hipFinal) return { fails, note: 'needs the full hip bank' };
      const h = g.QUESTIONS.hip || {};
      return { fails: ['tests/hip_bank.json says the hip bank is final, but it holds '
        + ['introductory', 'amateur', 'intermediate', 'experienced', 'master'].map((ti) => (h[ti] || []).length).join('/')
        + ' questions per tier (want 10 each)'] };
    }
    await t.fresh();
    // HIP-SPEC 7.6 / A1 / H8 (lane A3): a v4.4 device. v4.2's four tracks
    // and all:closed seen, then C++ / CUDA closed and all:full and
    // full_clear held (what v4.3 / v4.4 wrote for six tracks), HIP open.
    const seen = ['all:closed'];
    ['python', 'sql', 'javascript', 'rust'].forEach((tr) => { ['amateur', 'intermediate', 'experienced', 'master', 'closed'].forEach((ti) => seen.push(tr + ':' + ti)); });
    localStorage.setItem('ghost.promo.seen', JSON.stringify(seen));
    // Leave the last C++ and the last HIP master item (C++ is not closed in
    // the seen list, so closing it is a first clear, not a re-clear).
    g.TRACKS.forEach((tr) => [0, 1, 2, 3, 4].forEach((i) => t.completeTier(tr, i, (tr === 'cpp' || tr === 'hip') && i === 4 ? 1 : 0)));
    PromoSeen.reconcile(app.state);
    if (PromoSeen.has('all:full') || PromoSeen.has('all:full7')) fails.push('all:full / all:full7 before the last items');
    if (!PromoSeen.has('all:closed')) fails.push('all:closed dropped from the seen list');
    if (!g.trackUnlocked(app.state, 'hip')) fails.push('setup: hip locked');
    // 1. The sixth original track closes while HIP is open but not closed:
    //    a TRACK CLOSED record, all:full and full_clear silently, no capstone.
    await t.typeLine(app, 'start cpp');
    app.term.clear();
    let live = t.liveLog();
    await t.submit(app, t.key(app));
    let msgs = await live.stop();
    let scr = await t.screen(app);
    if (/FULL CLEARANCE/.test(scr) || !/TRACK CLOSED/.test(scr)) fails.push('sixth original track: ' + scr.slice(0, 400));
    if (!PromoSeen.has('all:full') || PromoSeen.has('all:full7')) fails.push('sixth original track: all:full ' + PromoSeen.has('all:full') + ', all:full7 ' + PromoSeen.has('all:full7'));
    if (msgs.length !== 1 || /All \d+ tracks closed/.test(msgs[0] || '')) fails.push('sixth original track sr: ' + JSON.stringify(msgs));
    if (!Achievements.has('full_clear') || Achievements.has('full_clear7')) fails.push('full_clear / full_clear7 after six');
    if (app.state.state.activity.some((a) => a.detail === 'ALL TRACKS MASTERED')) fails.push('ALL TRACKS MASTERED after six');
    await t.typeLine(app, 'exit');
    // 2. The last HIP item: FULL CLEARANCE, 7 of 7 tracks, all:full7, on a
    //    device that already holds all:full and full_clear.
    await t.typeLine(app, 'start hip');
    app.term.clear();
    live = t.liveLog();
    await t.submit(app, t.key(app));
    msgs = await live.stop();
    scr = await t.screen(app);
    if (!/FULL CLEARANCE/.test(scr) || !/7 of 7 tracks/.test(scr)) fails.push('no seven-track FULL CLEARANCE: ' + scr.slice(0, 400));
    if (!PromoSeen.has('all:full7') || !PromoSeen.has('all:full')) fails.push('all:full7 / all:full not marked');
    if (msgs.length !== 1 || !/All 7 tracks closed/.test(msgs[0] || '')) fails.push('sr: ' + JSON.stringify(msgs));
    if (!Achievements.has('full_clear7') || !Achievements.has('hip_closed') || !Achievements.has('all_clear')) fails.push('full_clear7 / hip_closed / all_clear');
    if (!app.state.state.activity.some((a) => a.detail === 'ALL TRACKS MASTERED')) fails.push('no ALL TRACKS MASTERED activity');
    await t.typeLine(app, 'exit');
    return { fails };
  }, HIP_FINAL);
  if (r8.note) notes.push('#8 ' + r8.note);
  report('v4.3 #8 (v4.5 A1): the sixth original track closes with HIP open: all:full silently; the last HIP item: seven-track FULL CLEARANCE and all:full7 on a device holding all:full' + (r8.note ? ' [' + r8.note + ']' : ''), r8.fails);

  // #9 two-band keyboard navigation (real key presses).
  {
    const fails = [];
    await p7.evaluate(async () => { await window.__t.fresh(); });
    // v4.5 fix round (UX m2): no CSS override. While the HIP bank is partial
    // its unauthored cells are .empty (visibility hidden); the keys must
    // never park the roving tab stop on one. After every key: exactly one
    // cell has tabIndex 0, it is filled, and it has focus.
    const pos = () => p7.evaluate(() => {
      const p = window.__ghost.GhostPanels._mapPos; const a = document.activeElement;
      const stops = Array.from(document.querySelectorAll('#mission-map .mmap-cell')).filter((x) => x.tabIndex === 0);
      return { r: p.r, c: p.c, track: a && a.dataset ? a.dataset.mtrack : null,
               stops: stops.map((x) => x.dataset.r + ',' + x.dataset.c + (x.classList.contains('empty') ? '(empty)' : '')),
               focused: !!(a && stops.length === 1 && a === stops[0]) };
    });
    const inv = (label, p) => { if (p.stops.length !== 1 || /empty/.test(p.stops[0]) || !p.focused) fails.push(label + ': tab stop ' + JSON.stringify(p)); };
    // The filled HIP cells in reading order (none on a build with no HIP bank).
    const hipCells = await p7.evaluate(() => Array.from(document.querySelectorAll('.mmap-cell[data-mtrack="hip"]:not(.empty)'))
      .map((x) => [Number(x.dataset.r), Number(x.dataset.c)]).sort((x, y) => x[0] - y[0] || x[1] - y[1]));
    const hipFull = hipCells.length === 50;
    await p7.evaluate(() => { const b = document.querySelector('.mmap-cell[data-r="9"][data-c="0"]'); b.focus(); });
    let p = await pos();
    if (p.r !== 9 || p.c !== 0 || p.track !== 'python') fails.push('setup: focus ' + JSON.stringify(p));
    await p7.keyboard.press('ArrowDown'); p = await pos();
    if (p.r !== 10 || p.c !== 0 || p.track !== 'rust') fails.push('ArrowDown from band 1 row 10: ' + JSON.stringify(p));
    await p7.keyboard.press('ArrowUp'); p = await pos();
    if (p.r !== 9 || p.c !== 0 || p.track !== 'python') fails.push('ArrowUp back to band 1: ' + JSON.stringify(p));
    await p7.keyboard.press('ArrowDown');
    await p7.keyboard.press('End'); p = await pos();
    if (p.r !== 10 || p.c !== 14) fails.push('End on band 2 row 1: ' + JSON.stringify(p));
    await p7.keyboard.press('Home'); p = await pos();
    if (p.r !== 10 || p.c !== 0) fails.push('Home: ' + JSON.stringify(p));
    await p7.keyboard.press('Control+End'); p = await pos();
    inv('Ctrl+End', p);
    // The last filled cell in reading order: band 3's corner when the HIP
    // bank is full, band 2's when it is empty.
    const last = hipCells.length ? hipCells[hipCells.length - 1] : [19, 14];
    if (p.r !== last[0] || p.c !== last[1]) fails.push('Ctrl+End (v4.5: the last filled cell, ' + last + '): ' + JSON.stringify(p));
    if (hipFull && (p.r !== 29 || p.c !== 4 || p.track !== 'hip')) fails.push('Ctrl+End (full bank: band 3, 5 cells): ' + JSON.stringify(p));
    await p7.keyboard.press('Control+Home'); p = await pos();
    if (p.r !== 0 || p.c !== 0 || p.track !== 'python') fails.push('Ctrl+Home: ' + JSON.stringify(p));
    // v4.5 (M3): band 2's last column down into band 3 clamps to its 5th
    // cell (full bank); with no filled cell below, focus stays put.
    await p7.evaluate(() => { const b = document.querySelector('.mmap-cell[data-r="19"][data-c="14"]'); window.__ghost.GhostPanels._mapRove(b); b.focus(); });
    await p7.keyboard.press('ArrowDown'); p = await pos();
    inv('ArrowDown from 19,14', p);
    if (!hipCells.length && (p.r !== 19 || p.c !== 14)) fails.push('ArrowDown into an empty band 3 moved: ' + JSON.stringify(p));
    if (hipCells.length && p.track !== 'hip') fails.push('ArrowDown into a partly filled band 3 did not reach a HIP cell: ' + JSON.stringify(p));
    // The map stays in the Tab order: Shift+Tab out, Tab back, same cell.
    const at = [p.r, p.c];
    await p7.keyboard.press('Shift+Tab'); await p7.keyboard.press('Tab'); p = await pos();
    if (p.r !== at[0] || p.c !== at[1] || !p.focused) fails.push('Shift+Tab, Tab did not come back to ' + at + ': ' + JSON.stringify(p));
    if (hipFull) {
      await p7.evaluate(() => { const b = document.querySelector('.mmap-cell[data-r="19"][data-c="14"]'); window.__ghost.GhostPanels._mapRove(b); b.focus(); });
      await p7.keyboard.press('ArrowDown'); p = await pos();
      if (p.r !== 20 || p.c !== 4 || p.track !== 'hip') fails.push('ArrowDown from band 2 column 15 into band 3: ' + JSON.stringify(p));
      await p7.keyboard.press('ArrowRight'); p = await pos();
      if (p.r !== 20 || p.c !== 4) fails.push('ArrowRight at the end of a band 3 row: ' + JSON.stringify(p));
      await p7.keyboard.press('End'); p = await pos();
      if (p.r !== 20 || p.c !== 4) fails.push('End on a band 3 row: ' + JSON.stringify(p));
      await p7.evaluate(() => { const b = document.querySelector('.mmap-cell[data-r="29"][data-c="0"]'); window.__ghost.GhostPanels._mapRove(b); b.focus(); });
      await p7.keyboard.press('ArrowDown'); p = await pos();
      if (p.r !== 29) fails.push('ArrowDown past the last row: ' + JSON.stringify(p));
    } else {
      await p7.evaluate(() => { const b = document.querySelector('.mmap-cell[data-r="19"][data-c="0"]'); window.__ghost.GhostPanels._mapRove(b); b.focus(); });
      await p7.keyboard.press('ArrowDown'); p = await pos(); inv('ArrowDown from 19,0', p);
      await p7.keyboard.press('ArrowDown'); p = await pos(); inv('ArrowDown again', p);
      await p7.keyboard.press('End'); p = await pos(); inv('End', p);
      await p7.keyboard.press('ArrowRight'); p = await pos(); inv('ArrowRight', p);
      await p7.keyboard.press('Control+End'); p = await pos(); inv('Ctrl+End again', p);
      await p7.keyboard.press('Shift+Tab'); await p7.keyboard.press('Tab'); p = await pos(); inv('Shift+Tab, Tab', p);
    }
    await p7.evaluate(() => { document.activeElement && document.activeElement.blur(); });
    report('v4.3 #9 (v4.5 M3, fix round UX m2): three-band map keyboard navigation (ArrowDown crosses bands and clamps into band 3; Home/End per row; Ctrl+Home/End corners; the tab stop never lands on an empty cell and the map stays in the Tab order)', fails);
  }

  // #10 375px: the start bar does not overflow; no topic label is cut off.
  {
    const fails = [];
    await p7.setViewportSize({ width: 375, height: 812 });
    await p7.waitForTimeout(250);
    const r = await p7.evaluate(async () => {
      const t = window.__t; await t.fresh();
      const out = [];
      const bar = document.getElementById('start-bar');
      const btns = Array.from(bar.querySelectorAll('button'));
      const shown = btns.map((b) => { const s = b.querySelector('.sl-short'); return s && getComputedStyle(s).display !== 'none' ? s.textContent : '?'; }).join(' ');
      if (shown !== 'SQL PY JS RS C++ CUDA HIP') out.push('short labels: ' + shown);
      if (bar.scrollWidth > bar.clientWidth + 1) out.push('start bar scrolls: ' + bar.scrollWidth + ' > ' + bar.clientWidth);
      btns.forEach((b) => {
        const rc = b.getBoundingClientRect();
        if (rc.right > window.innerWidth + 0.5 || rc.left < -0.5) out.push(b.dataset.track + ' button off screen');
        if (rc.width < 40) out.push(b.dataset.track + ' narrower than 40px: ' + rc.width);
        if (b.scrollWidth > b.clientWidth + 1) out.push(b.dataset.track + ' label cut off');
      });
      const top = btns.map((b) => Math.round(b.getBoundingClientRect().top));
      if (new Set(top).size !== 1) out.push('start buttons wrap to ' + new Set(top).size + ' rows at 375px');
      return out;
    });
    fails.push(...r);
    await p7.click('[data-sheet-open="progress"]');
    await p7.waitForTimeout(250);
    const r2 = await p7.evaluate(async () => {
      const t = window.__t;
      const out = [];
      const bs = Array.from(document.querySelectorAll('#m-sheet-body #topics-tracks button[data-ttrack]'));
      if (bs.map((b) => b.dataset.ttrack).join() !== 'sql,python,javascript,rust,cpp,cuda,hip') out.push('topic buttons: ' + bs.map((b) => b.dataset.ttrack).join());
      for (const b of bs) {
        if (b.scrollWidth > b.clientWidth + 1) out.push('topic button ' + b.textContent + ' cut off');
        b.click(); await t.sleep(40);
        document.querySelectorAll('#m-sheet-body .topic-row .tl').forEach((el) => {
          if (el.getClientRects().length && el.scrollWidth > el.clientWidth + 1) out.push(b.dataset.ttrack + ': ' + el.textContent + ' cut off');
        });
      }
      const rows = Array.from(document.querySelectorAll('#m-sheet-body .track-row'));
      if (rows.length !== 7) out.push('rail rows in the sheet: ' + rows.length);
      rows.forEach((row) => { const tl = row.querySelector('.tr-tier'); if (tl && tl.scrollWidth > tl.clientWidth + 1) out.push('rail row ' + row.textContent.replace(/\s+/g, ' ').trim() + ' cut off'); });
      const dt = Array.from(document.querySelectorAll('#m-sheet-body #daily-tracks button'));
      dt.forEach((b) => { if (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1) out.push('daily button ' + b.textContent + ' cut off'); });
      return out;
    });
    fails.push(...r2);
    await p7.keyboard.press('Escape');
    // Between phone and desktop: one row, nothing clipped.
    // v4.5 (L1-L4, H14, H15): seven buttons, one row; long labels above
    // 1100px (H15's fallback: CI renders wider than the measured Windows
    // 824px); the 210px rail's daily grid lays out 3 + 3 + 1 and a locked
    // label that does not fit reads "HIP ⊘" (never cut off).
    for (const w of [640, 700, 768, 900, 901, 1024, 1100, 1101, 1280]) {
      await p7.setViewportSize({ width: w, height: 800 });
      await p7.waitForTimeout(150);
      const m = await p7.evaluate(() => {
        const g = window.__ghost, app = g.app;
        app.ui.renderAll(app);
        const bar = document.getElementById('start-bar');
        const bs = Array.from(bar.querySelectorAll('button'));
        const long = bs.length && getComputedStyle(bs[0].querySelector('.sl-long')).display !== 'none';
        const dt = Array.from(document.querySelectorAll('#daily-tracks button')).filter((b) => b.getClientRects().length);
        const dRows = new Set(dt.map((b) => Math.round(b.getBoundingClientRect().top))).size;
        const dCut = dt.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent);
        const hip = dt.find((b) => b.dataset.dtrack === 'hip');
        return { n: bs.length, long, rows: new Set(bs.map((b) => Math.round(b.getBoundingClientRect().top))).size, over: bar.scrollWidth > bar.clientWidth + 1, cut: bs.filter((b) => b.scrollWidth > b.clientWidth + 1).length,
                 dRows: dt.length ? dRows : 0, dCut, hip: hip ? hip.textContent : null, hipAria: hip ? hip.getAttribute('aria-label') : null };
      });
      if (m.n !== 7 || m.rows !== 1 || m.over || m.cut) fails.push('start bar at ' + w + 'px: ' + JSON.stringify(m));
      if (m.long !== (w > 1100)) fails.push('start bar labels at ' + w + 'px: ' + (m.long ? 'long' : 'short'));
      if (m.dRows && (m.dRows !== 3 || m.dCut.length)) fails.push('daily grid at ' + w + 'px: ' + JSON.stringify(m));
      if (m.hip !== null && !['HIP LOCKED', 'HIP ⊘'].includes(m.hip)) fails.push('daily HIP label at ' + w + 'px: ' + m.hip);
      if (m.hip !== null && !/^hip daily drill, locked\. /.test(m.hipAria || '')) fails.push('daily HIP aria-label: ' + m.hipAria);
      // M1: the map's band 3 at 768 and 900 (in the Progress sheet there) and
      // at 1280 (in the rail): HIP cells as wide as the others, no overflow.
      if ([768, 900, 1280].includes(w)) {
        const sheet = w <= 900;
        if (sheet) { await p7.click('[data-sheet-open="progress"]'); await p7.waitForTimeout(250); }
        const mp = await p7.evaluate(() => {
          const m = document.getElementById('mission-map');
          const gr = m && m.querySelector('[role="grid"]');
          const cw = (t) => { const c = document.querySelector('#mission-map .mmap-cell[data-mtrack="' + t + '"]'); return c ? Math.round(c.getBoundingClientRect().width * 10) / 10 : 0; };
          return { vis: !!(m && m.getClientRects().length), over: gr ? gr.scrollWidth > gr.clientWidth + 1 : true, py: cw('python'), hip: cw('hip'),
                   heads: Array.from(document.querySelectorAll('#mission-map .mmap-heads')).map((h) => h.textContent).join('|') };
        });
        if (!mp.vis || mp.over || !mp.hip || mp.hip !== mp.py || mp.heads !== 'PYSQLJS|RSC++CU|HIP') fails.push('map at ' + w + 'px: ' + JSON.stringify(mp));
        if (sheet) { await p7.keyboard.press('Escape'); await p7.waitForTimeout(150); }
      }
    }
    // Fix round (UX m1): H14 re-fits on a real resize, with no renderAll
    // and no command in between (1280 -> 1024 -> 901 -> 1280).
    await p7.setViewportSize({ width: 1280, height: 800 });
    await p7.waitForTimeout(150);
    await p7.evaluate(() => { const app = window.__ghost.app; app.ui.renderAll(app); });
    for (const w of [1024, 901, 1280]) {
      await p7.setViewportSize({ width: w, height: 800 });
      await p7.waitForTimeout(200);
      const d = await p7.evaluate(() => Array.from(document.querySelectorAll('#daily-tracks button')).filter((b) => b.getClientRects().length)
        .map((b) => ({ t: b.dataset.dtrack, text: b.textContent, cw: b.clientWidth, sw: b.scrollWidth, locked: b.getAttribute('aria-disabled') === 'true' })));
      const hip = d.find((b) => b.t === 'hip');
      if (!hip) { fails.push('resize to ' + w + 'px: no daily HIP button'); continue; }
      d.filter((b) => b.locked && b.sw > b.cw + 1).forEach((b) => fails.push('resize to ' + w + 'px without a re-render: ' + b.text + ' cut off (' + b.cw + '/' + b.sw + ')'));
      if (hip.locked && !['HIP LOCKED', 'HIP ⊘'].includes(hip.text)) fails.push('resize to ' + w + 'px: daily HIP label ' + hip.text);
      // Wider again: the long label comes back where it fits.
      if (hip.locked && hip.text === 'HIP ⊘') {
        const fits = await p7.evaluate(() => { const b = document.querySelector('#daily-tracks button[data-dtrack="hip"]'); const k = b.textContent; b.textContent = 'HIP LOCKED'; const ok = b.scrollWidth <= b.clientWidth + 1; b.textContent = k; return ok; });
        if (fits) fails.push('resize to ' + w + 'px: HIP ⊘ kept where HIP LOCKED fits');
      }
    }
    await p7.setViewportSize({ width: 1280, height: 800 });
    await p7.waitForTimeout(200);
    report('v4.3 #10: at 375px the start bar does not overflow (SQL PY JS RS C++ CUDA HIP) and no topic / rail / daily label is cut off; one row at 640-1280px (seven buttons, long labels above 1100px); daily grid 3 + 3 + 1 with HIP LOCKED or HIP ⊘; three-band map at 768, 900 and 1280px; the locked daily label re-fits on resize (fix round UX m1)', fails);
  }

  const r11 = await p7.evaluate(async () => {
    const g = window.__ghost, { app, GhostPanels, LearnLog, PromoLog } = g;
    const t = window.__t;
    const fails = [];
    const strip = (s) => String(s).replace(/\s+/g, '');
    const btn = () => document.getElementById('btn-reveal');
    const pal = () => GhostPanels.paletteItems().map((i) => i.line);
    const item = (qid) => (LearnLog.read().items || {})[qid] || {};
    const promoH = (track, qid) => { const x = g.qIndex(qid); const e = x ? PromoLog.get(track, x.tier) : null; return !!(e && e.h && e.h[qid]); };
    const tracks = ['rust', 'cpp'];
    if (t.hasCuda()) tracks.push('cuda');
    for (const track of tracks) {
      const F = (m) => fails.push(track + ': ' + m);
      await t.fresh();
      if (track === 'cuda') app.state.markComplete('cuda', g.QUESTIONS.cuda.introductory[0].id);   // sticky unlock
      await t.typeLine(app, 'start ' + track);
      const q = app.currentQ;
      if (app.state.getActiveTrack() !== track || !q) { F('did not start'); continue; }
      const key = q.assertion.structure;
      const bad = q.qa.reject[0].input;
      const tier = app.state.getCurrentTier(track);
      const before = t.snap(app) + localStorage.getItem('ghost.promo.log.v1');
      // Refused before any miss; a blank submit does not count.
      await t.submit(app, '   ');
      app.term.clear();
      await t.typeLine(app, 'reveal');
      let scr = await t.screen(app);
      if (!scr.includes('reveal unlocks after 3 tries on this question (0 of 3 so far). Try `hint`.')) F('refusal before misses: ' + scr.slice(-200));
      if (strip(scr).includes(strip(key))) F('key printed before unlock');
      if (t.snap(app) + localStorage.getItem('ghost.promo.log.v1') !== before) F('a refused reveal changed state');
      if (!btn() || !btn().hidden) F('REVEAL button shown before unlock');
      if (pal().includes('reveal')) F('palette offers reveal before unlock');
      // Two misses: still refused, with the count; no "Stuck?" line yet.
      for (let i = 0; i < 2; i++) await t.submit(app, bad);
      scr = await t.screen(app);
      if (!/Incorrect/.test(scr)) F('the qa reject did not grade incorrect: ' + JSON.stringify(bad));
      if (/Stuck\?/.test(scr)) F('"Stuck?" before the 3rd miss');
      app.term.clear();
      await t.typeLine(app, 'reveal');
      scr = await t.screen(app);
      if (!scr.includes('(2 of 3 so far)')) F('refusal after 2 misses: ' + scr.slice(-200));
      if (item(q.id).h) F('h set before unlock: ' + item(q.id).h);
      // Third miss: the dim pointer, the button, the palette entry.
      app.term.clear();
      await t.submit(app, bad);
      scr = await t.screen(app);
      if (!scr.includes('Stuck? `reveal` shows a canonical answer (counts as a full hint).')) F('no "Stuck?" line after the 3rd miss: ' + scr.slice(-200));
      if (!btn() || btn().hidden) F('REVEAL button hidden after unlock');
      if (!pal().includes('reveal')) F('palette lacks reveal after unlock');
      if (item(q.id).h || promoH(track, q.id)) F('a hint was recorded before reveal');
      // Typed `reveal`: key + why, one sr message, h = 3, buffer not filled.
      app.term.clear();
      const live = t.liveLog();
      await t.typeLine(app, 'reveal');
      const msgs = await live.stop();
      scr = await t.screen(app);
      if (!scr.includes('CANONICAL ANSWER') || !scr.includes('WHY') || !scr.includes('Type it yourself: submitting still counts, and this item comes back for review.')) F('reveal output: ' + scr.slice(-300));
      if (!strip(scr).includes(strip(key))) F('the structure is not on screen: ' + JSON.stringify(key).slice(0, 80));
      const ladder = Array.isArray(q.hints) ? q.hints : [];
      const why = q.reveal_why || ladder[1];
      if (why && !strip(scr).includes(strip(why))) F('the why text is not on screen');
      if (msgs.length !== 1 || !/^Canonical answer: /.test(msgs[0])) F('sr-live messages: ' + JSON.stringify(msgs).slice(0, 200));
      if (item(q.id).h !== 3) F('LearnLog h = ' + item(q.id).h);
      if (!promoH(track, q.id)) F('PromoLog has no hint for ' + q.id);
      if (app.inputBuffer === key || app.inputBuffer.trim()) F('buffer filled: ' + JSON.stringify(app.inputBuffer).slice(0, 80));
      // `hint` past the last rung points at reveal.
      app.term.clear();
      for (let i = 0; i < 4; i++) await t.typeLine(app, 'hint');
      scr = await t.screen(app);
      if (!scr.includes('That was the last hint. `concepts` and `cheatsheet` cover the topic. `reveal` shows a canonical answer.')) F('last hint does not mention reveal: ' + scr.slice(-220));
      // The REVEAL button keeps the typed buffer, like HINT.
      app.inputBuffer = bad; app.cursorPos = bad.length; app.redrawInput();
      document.getElementById('btn-reveal').click();
      await t.idle(app);
      if (app.inputBuffer !== bad) F('REVEAL button changed the buffer: ' + JSON.stringify(app.inputBuffer).slice(0, 80));
      // A clear after reveal still counts toward the gate; the item is a hint clear.
      const doneBefore = app.state.countCompleteInTier(track, tier);
      await t.submit(app, key);
      if (!app.state.isComplete(track, q.id)) F('the canonical answer did not clear ' + q.id);
      if (app.state.countCompleteInTier(track, tier) !== doneBefore + 1) F('the clear did not count toward the gate');
      const cell = PromoLog.cells(track, tier).find((c) => c.qid === q.id);
      if (!cell || cell.s !== 'retry' && cell.s !== 'hint') F('promotion cell ' + JSON.stringify(cell));
      if (LearnLog.waiting(app.state) + LearnLog.due(app.state).length < 1) F('not queued for review after a revealed clear');
      // The count is per visit: exit and come back, it starts again.
      const q2 = app.currentQ;
      if (q2 && q2.qa && q2.qa.reject && q2.qa.reject[0]) {
        for (let i = 0; i < 3; i++) await t.submit(app, q2.qa.reject[0].input);
        if (!btn() || btn().hidden) F('REVEAL button hidden after 3 misses on the next item');
        await t.typeLine(app, 'exit');
        if (!btn().hidden) F('REVEAL button still shown at GHOST>');
        await t.typeLine(app, 'start ' + track);
        if (app.currentQ !== q2) F('re-entry served ' + (app.currentQ && app.currentQ.id) + ', not ' + q2.id);
        app.term.clear();
        await t.typeLine(app, 'reveal');
        scr = await t.screen(app);
        if (!scr.includes('(0 of 3 so far)')) F('count not reset on exit: ' + scr.slice(-200));
      } else F('no next item to test the per-visit count');
      // In-track help lists it.
      app.term.clear();
      await t.typeLine(app, 'help');
      if (!/reveal\s+After 3 tries on this question/.test(await t.screen(app))) F('in-track help lacks reveal');
      await t.typeLine(app, 'exit');
    }
    // Sprint: refused, no pointer line, no button.
    await t.fresh();
    await t.typeLine(app, 'sprint rust');
    if (!app._sprintRunning()) fails.push('sprint rust did not start');
    else {
      const q = app.currentQ;
      app._missPos.set(app._qKey(q), 2);
      app.term.clear();
      await t.submit(app, q.qa.reject[0].input);
      let scr = await t.screen(app);
      if (/Stuck\?/.test(scr)) fails.push('sprint: "Stuck?" line');
      app._missPos.set(app._qKey(app.currentQ), 5);
      app.updateActionBar();
      if (!btn().hidden) fails.push('sprint: REVEAL button shown');
      if (pal().includes('reveal')) fails.push('sprint: palette offers reveal');
      const before = t.snap(app) + localStorage.getItem('ghost.promo.log.v1');
      app.term.clear();
      await t.typeLine(app, 'reveal');
      scr = await t.screen(app);
      if (!scr.includes('reveal is off during a sprint; `skip` moves on.')) fails.push('sprint refusal: ' + scr.slice(-200));
      if (strip(scr).includes(strip(app.currentQ.assertion.structure))) fails.push('sprint: key printed');
      if (t.snap(app) + localStorage.getItem('ghost.promo.log.v1') !== before) fails.push('sprint: refused reveal changed state');
    }
    await t.typeLine(app, 'exit');
    // Not a pattern track: refused. GHOST>: not in a track, Tab completes it, help lists it.
    await t.fresh();
    await t.typeLine(app, 'start sql');
    app._missPos.set(app._qKey(app.currentQ), 3);
    app.updateActionBar();
    if (!btn().hidden) fails.push('sql: REVEAL button shown');
    app.term.clear();
    await t.typeLine(app, 'reveal');
    if (!(await t.screen(app)).includes('`reveal` is for the pattern-graded tracks (Rust, C++, CUDA, HIP). Try `hint`.')) fails.push('sql: no refusal');
    await t.typeLine(app, 'exit');
    app.term.clear();
    await t.typeLine(app, 'reveal');
    let scr = await t.screen(app);
    if (!scr.includes('Not in a track. `reveal` works on a Rust, C++, CUDA or HIP question after 3 tries.')) fails.push('GHOST> reveal: ' + scr.slice(-160));
    app.inputBuffer = 'reve'; app.cursorPos = 4; app.handleTab();
    if (app.inputBuffer !== 'reveal ') fails.push('Tab: ' + JSON.stringify(app.inputBuffer));
    app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput();
    app.term.clear();
    await t.typeLine(app, 'help');
    if (!/reveal\s+\(in-track\) a canonical answer after 3 tries/.test(await t.screen(app))) fails.push('GHOST> help lacks reveal');
    return { fails, note: t.hasCuda() ? '' : 'cuda part needs cuda questions (rust and cpp ran)' };
  });
  if (r11.note) notes.push('#11 ' + r11.note);
  report('v4.3 #11: `reveal`: refused before 3 misses and in a sprint; prints the key, h = 3, one sr message; button, palette, help, Tab; per-visit count' + (r11.note ? ' [' + r11.note + ']' : ''), r11.fails);

  const r12 = await p7.evaluate(async () => {
    const g = window.__ghost, { app, CppEngine, CudaEngine } = g;
    const t = window.__t;
    const fails = [];
    const ec = app._engineFor('cpp'), eu = app._engineFor('cuda');
    if (!(ec instanceof CppEngine) || ec instanceof CudaEngine) fails.push('cpp engine is not a plain CppEngine');
    if (!(eu instanceof CudaEngine)) fails.push('cuda engine is not a CudaEngine');
    if (ec === eu) fails.push('cpp and cuda share one engine instance');
    const calls = [];
    const wrap = (e, name) => { const orig = e.evaluate; e.evaluate = function (...a) { calls.push(name); return orig.apply(this, a); }; return () => { e.evaluate = orig; }; };
    const un1 = wrap(ec, 'cpp'), un2 = wrap(eu, 'cuda');
    try {
      await t.fresh();
      await t.typeLine(app, 'start cpp');
      await t.submit(app, t.key(app));
      if (calls.join() !== 'cpp') fails.push('a cpp submit called: ' + calls.join());
      await t.typeLine(app, 'exit');
      if (t.hasCuda()) {
        calls.length = 0;
        await t.fresh();
        app.state.markComplete('cuda', g.QUESTIONS.cuda.introductory[0].id);   // sticky unlock
        await t.typeLine(app, 'start cuda');
        if (app.state.getActiveTrack() !== 'cuda' || !app.currentQ) fails.push('start cuda after a sticky unlock');
        else {
          await t.submit(app, t.key(app));
          if (calls.join() !== 'cuda') fails.push('a cuda submit called: ' + calls.join());
        }
        await t.typeLine(app, 'exit');
      }
    } finally { un1(); un2(); }
    return { fails, note: t.hasCuda() ? '' : 'cuda submit part needs cuda questions (instances checked)' };
  });
  if (r12.note) notes.push('#12 ' + r12.note);
  report('v4.3 #12: engine identity: cpp graded by CppEngine, cuda by CudaEngine' + (r12.note ? ' [' + r12.note + ']' : ''), r12.fails);

  report('v4.3 #13: STATE_VERSION is still 4; old saves get empty cpp / cuda maps; unknown track keys carried; seen keys; labels', await p7.evaluate(async () => {
    const g = window.__ghost, { app } = g;
    const t = window.__t;
    const fails = [];
    if (g.STATE_VERSION !== 4) fails.push('STATE_VERSION ' + g.STATE_VERSION);
    await t.fresh();
    app.state.markComplete('cpp', g.QUESTIONS.cpp.introductory[0].id);
    const saved = JSON.parse(localStorage.getItem('ghostTerminal.state'));
    if (saved.version !== 4) fails.push('saved version ' + saved.version);
    if (Object.keys(saved.completed).join() !== g.TRACKS.join()) fails.push('saved tracks ' + Object.keys(saved.completed));
    const n = app.state._normalize({ version: 4, completed: { sql: { sql_intro_01: true } }, activity: [] });
    if (!n || JSON.stringify(n.completed.cpp) !== '{}' || JSON.stringify(n.completed.cuda) !== '{}') fails.push('old save: ' + JSON.stringify(n && n.completed));
    const f = app.state._normalize({ version: 4, completed: { zig: { zig_intro_01: true }, junk: { x: 1 } }, activity: [] });
    if (!f || !f.completed.zig || f.completed.zig.zig_intro_01 !== true || f.completed.junk) fails.push('forward keys: ' + JSON.stringify(f && f.completed));
    // Carried keys are inert: never counted, never earn anything, never break a render.
    const zig = {}; for (let i = 0; i < 300; i++) zig['zig_' + i] = true;
    await t.typeLine(app, 'import ' + JSON.stringify({ version: 4, activeTrack: null, completed: { zig, constructor: { a: true } }, activity: [], stats: {} }));
    if (!app.state.state.completed.zig) fails.push('setup: forward import not applied');
    g.Achievements.reconcile(app.state);
    app.ui.renderAll(app);
    const N = app.state.totalAuthored();
    if (app.state.totalCompleted() !== 0 || document.getElementById('kpi-total').textContent !== '0/' + N || document.getElementById('mmap-total').textContent !== '0/' + N) fails.push('carried keys counted');
    if (g.Achievements.has('full_clear')) fails.push('carried keys earned full_clear');
    try { if (app.state.exportCode().length < 10) fails.push('exportCode'); } catch (e) { fails.push('exportCode threw: ' + e.message); }
    for (const cmd of ['status', 'rank', 'achievements', 'topics', 'sprint board']) await t.typeLine(app, cmd);
    await t.fresh();
    // Seen keys: v4.2 and v4.3 keys survive a read together.
    localStorage.setItem('ghost.promo.seen', JSON.stringify(['sql:closed', 'sql:master', 'all:closed', 'all:full', 'cuda:unlocked', 'cpp:amateur']));
    if (g.PromoSeen.list().length !== 6) fails.push('seen list rejected: ' + JSON.stringify(g.PromoSeen.list()));
    g.PromoSeen.mark(['cuda:closed', 'all:bogus', 'cpp:introductory']);
    const L = g.PromoSeen.list();
    if (!L.includes('cuda:closed') || L.includes('all:bogus') || L.includes('cpp:introductory')) fails.push('mark filter: ' + JSON.stringify(L));
    g.PromoSeen.clear();
    // Achievements: relabelled and new ids.
    const reg = Object.fromEntries(g.Achievements.registry.map((d) => [d.id, d.label]));
    if (reg.all_clear !== 'Original four' || reg.full_clear !== 'All 300 (six)' || reg.cuda_unlocked !== 'Specialist' || reg.cpp_closed !== 'C++ closed' || reg.cuda_closed !== 'CUDA closed') fails.push('achievement labels ' + JSON.stringify(reg));
    // v4.5 (A2): the HIP achievements.
    if (reg.full_clear7 !== 'All 350' || reg.hip_unlocked !== 'Porter' || reg.hip_closed !== 'HIP closed') fails.push('v4.5 achievement labels ' + JSON.stringify(reg));
    return fails;
  }));

  report('v4.3 #14: `scratch cpp` / `scratch cuda` print the pattern-track message and change nothing', await p7.evaluate(async () => {
    const g = window.__ghost, { app, GhostPanels } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    const before = t.snap(app);
    for (const [cmd, label] of [['scratch cpp', 'C\\+\\+'], ['scratch c++', 'C\\+\\+'], ['scratch cuda', 'CUDA'], ['scratch rust', 'Rust']]) {
      app.term.clear();
      await t.typeLine(app, cmd);
      const scr = await t.screen(app);
      if (!new RegExp('Scratch is not available for ' + label + ': graded by pattern match; no compiler in the page\\.').test(scr)) fails.push(cmd + ': ' + scr.slice(0, 200));
      if (t.snap(app) !== before || app._scratch) fails.push(cmd + ' changed state');
    }
    const pal = GhostPanels.paletteItems();
    ['scratch rust', 'scratch cpp', 'scratch cuda'].forEach((c) => {
      const it = pal.find((i) => i.line === c);
      if (!it || it.desc !== 'Not available: graded by pattern match') fails.push('palette ' + c + ': ' + (it && it.desc));
    });
    return fails;
  }));

  // v4.3.0 review fixes (state and UI). Each check fails on the code before
  // the fix: the palette left the track before refusing a locked one; a
  // daily credit in a re-locked track counted toward daily_all; a locked
  // CUDA map cell did nothing and said nothing; at phone width the grader
  // detail and the reveal broke mid-token, and the CUDA grid diagram wrapped.
  report('v4.3.0 fix: palette `start cuda` (locked) inside a sprint refuses in place: sprint, question, activity and draft kept', await p7.evaluate(async () => {
    const g = window.__ghost, { app, GhostPanels } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    t.completeTier('cpp', 0);                       // C++ Amateur: CUDA locked
    await t.typeLine(app, 'sprint cpp');
    if (!app._sprintRunning || !app._sprintRunning()) { fails.push('setup: no sprint'); return fails; }
    app.inputBuffer = 'int bay'; app.cursorPos = 7; app.redrawInput();
    const before = { mode: app.mode, q: app.currentQ && app.currentQ.id, act: app.state.state.activity.length, track: app.state.getActiveTrack() };
    const it = GhostPanels.paletteItems().find((i) => i.line === 'start cuda');
    if (!it) { fails.push('no palette item'); return fails; }
    if (it.seq) fails.push('locked item still leaves the track first: ' + JSON.stringify(it.seq));
    app.term.clear();
    const live = t.liveLog();
    GhostPanels._palRun(it);
    await t.sleep(60); await t.idle(app);
    const msgs = await live.stop();
    const scr = await t.screen(app);
    if (!/CUDA is a specialization\. CUDA unlocks after C\+\+ Intermediate/.test(scr)) fails.push('no refusal: ' + scr.slice(-200));
    if (/Sprint abandoned|Exiting track/.test(scr)) fails.push('left the track: ' + scr.slice(-200));
    if (!app._sprintRunning()) fails.push('sprint ended');
    const after = { mode: app.mode, q: app.currentQ && app.currentQ.id, act: app.state.state.activity.length, track: app.state.getActiveTrack() };
    if (JSON.stringify(after) !== JSON.stringify(before)) fails.push('state changed: ' + JSON.stringify(before) + ' -> ' + JSON.stringify(after));
    if (app.inputBuffer !== 'int bay') fails.push('draft lost: ' + JSON.stringify(app.inputBuffer));
    if (msgs.length !== 1 || !/^CUDA is locked\./.test(msgs[0])) fails.push('sr-live: ' + JSON.stringify(msgs));
    app.inputBuffer = ''; app.cursorPos = 0;
    await t.fresh();
    return fails;
  }));

  report('v4.3.0 fix: daily_all counts only drills in tracks open now (a re-locked CUDA credit does not count)', await p7.evaluate(async () => {
    const g = window.__ghost, { app } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    const ids = (tr, ti) => g.QUESTIONS[tr][ti].map((q) => q.id);
    const today = g.localDay();
    // C++ through Intermediate (CUDA open); today's CUDA, SQL, Python and JavaScript drills credited.
    for (const ti of ['introductory', 'amateur', 'intermediate']) ids('cpp', ti).forEach((id) => app.state.markComplete('cpp', id));
    for (const tr of ['cuda', 'sql', 'python', 'javascript']) { g.DailyLog.pick(app.state, tr, today); g.DailyLog.credit(today, tr); }
    // An older export (C++ Introductory only) locks CUDA again; the daily log is kept.
    const exp = JSON.stringify({ version: 4, completed: { cpp: Object.fromEntries(ids('cpp', 'introductory').map((i) => [i, true])) }, activity: [], activeTrack: null });
    await t.typeLine(app, 'import ' + exp);
    if (g.trackUnlocked(app.state, 'cuda')) { fails.push('setup: CUDA still open after the import'); return fails; }
    await t.typeLine(app, 'daily rust');
    if (!app.currentQ) { fails.push('setup: no daily rust item'); return fails; }
    await t.submit(app, t.key(app));
    const o = g.DailyLog.read();
    if (!g.DailyLog.isDone(today, 'rust', o)) fails.push('setup: rust drill not credited');
    if (g.DailyLog.isDone(today, 'cpp', o)) fails.push('setup: cpp drill done');
    if (g.Achievements.has('daily_all')) fails.push('daily_all granted with the C++ drill still open');
    await t.fresh();
    return fails;
  }));

  report('v4.3.0 fix: a locked CUDA map cell says why (terminal + one sr message, label names the lock) and changes nothing', await p7.evaluate(async () => {
    const g = window.__ghost, { app, GhostPanels } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    t.completeTier('cpp', 0); t.completeTier('cpp', 1); t.completeTier('cpp', 2, 3);   // C++ Intermediate 7/10
    app.ui.renderAll(app);
    const cell = document.querySelector('.mmap-cell[data-mtrack="cuda"]');
    if (!cell) { fails.push('no cuda map cell'); return fails; }
    if (!cell.classList.contains('locked')) fails.push('cuda cell not locked');
    const label = cell.getAttribute('aria-label') || '';
    if (!/locked: CUDA unlocks after C\+\+ Intermediate/.test(label)) fails.push('aria-label lacks the reason: ' + label);
    await t.typeLine(app, 'start cpp');
    app.inputBuffer = 'int x'; app.cursorPos = 5; app.redrawInput();
    const before = t.snap(app);
    app.term.clear();
    const live = t.liveLog();
    GhostPanels._mapActivate(cell);
    await t.sleep(30); await t.idle(app);
    const msgs = await live.stop();
    const scr = await t.screen(app);
    if (!/CUDA is a specialization\. CUDA unlocks after C\+\+ Intermediate/.test(scr)) fails.push('nothing printed: ' + scr.slice(-200));
    if (msgs.length !== 1 || !/^CUDA is locked\./.test(msgs[0])) fails.push('sr-live: ' + JSON.stringify(msgs));
    if (t.snap(app) !== before) fails.push('state changed');
    if (app.inputBuffer !== 'int x') fails.push('draft lost: ' + JSON.stringify(app.inputBuffer));
    app.inputBuffer = ''; app.cursorPos = 0;
    await t.fresh();
    return fails;
  }));

  {
    await p7.setViewportSize({ width: 375, height: 812 });
    await p7.waitForTimeout(300);
    report('v4.3.0 fix: at 375px the grader detail, the reveal key and the CUDA grid diagram wrap at spaces, never inside a word or token', await p7.evaluate(async () => {
      const g = window.__ghost, { app } = g;
      const t = window.__t;
      const fails = [];
      const sq = (s) => String(s).replace(/\s+/g, ' ').trim();
      const rows = async () => {
        await new Promise((r) => app.term.write('', r));
        const b = app.term.buffer.active; const out = [];
        for (let i = 0; i < b.length; i++) { const l = b.getLine(i); if (l) out.push(l.translateToString(true)); }
        return out;
      };
      const cols = app.term.cols;
      if (cols > 48) fails.push('setup: ' + cols + ' columns at 375px');
      await t.fresh();
      // C++ Intermediate with cpp_int_07 (the operator<< key) up next.
      t.completeTier('cpp', 0); t.completeTier('cpp', 1);
      g.QUESTIONS.cpp.intermediate.slice(0, 6).forEach((q) => app.state.markComplete('cpp', q.id));
      await t.typeLine(app, 'start cpp');
      const q = app.currentQ;
      if (!q || q.id !== 'cpp_int_07') { fails.push('setup: current is ' + (q && q.id)); return fails; }
      // A long detail line (structure mismatch quote).
      app.term.clear();
      const wrong = 'std::ostream& operator<<(std::ostream& os, const Vec2& v) { return os << v.x << v.y; }';
      const r = g.CppEngine.grade(wrong, q);
      await t.submit(app, wrong);
      if (r.ok || !r.detail) fails.push('setup: the wrong answer passed');
      else if (!sq((await rows()).join(' ')).includes(sq(r.detail.replace('structure mismatch: first difference', 'This differs from what the task asks for')))) fails.push('detail split mid-word: ' + JSON.stringify(r.detail));
      for (let i = 0; i < 2; i++) await t.submit(app, wrong);
      app.term.clear();
      await t.typeLine(app, 'reveal');
      const rv = await rows();
      const joined = sq(rv.join(' '));
      for (const line of q.assertion.structure.split('\n')) if (!joined.includes(sq(line))) fails.push('reveal key line split mid-token: ' + JSON.stringify(line));
      for (let i = 0; i + 1 < rv.length; i++) if (/<$/.test(rv[i].trimEnd()) && /^\s*</.test(rv[i + 1])) fails.push('`<<` split across rows ' + i);
      await t.typeLine(app, 'exit');
      // CUDA cheatsheet grid diagram: every row on one terminal row.
      await t.fresh();
      app.state.markComplete('cuda', g.QUESTIONS.cuda.introductory[0].id);   // sticky unlock
      await t.typeLine(app, 'start cuda');
      app.term.clear();
      await t.typeLine(app, 'cheatsheet');
      const cs = (await rows()).map((l) => l.trim());
      for (const want of ['blk 0   blk 1   blk 2', '+-------+-------+-------+', 'thr |0 1 2 3|0 1 2 3|0 1 2 3|', 'gid    0..3    4..7   8..11', 'blk: blockIdx.x  thr: threadIdx.x']) {
        if (!cs.includes(want)) fails.push('diagram row not on one terminal row: ' + JSON.stringify(want));
      }
      await t.typeLine(app, 'exit');
      await t.fresh();
      return fails;
    }));
    await p7.setViewportSize({ width: 1280, height: 800 });
    await p7.waitForTimeout(200);
    // v4.5 (C4): the phone layout starts at 900 px in the CSS and in
    // cmdCheatsheet: there the command and the REF button print the
    // cheatsheet in the terminal; from 901 px both use the side panel.
    for (const [width, inline] of [[900, true], [901, false]]) {
      await p7.setViewportSize({ width, height: 800 });
      await p7.waitForTimeout(200);
      report('v4.5 C4: at ' + width + ' px `cheatsheet` and REF ' + (inline ? 'print the cheatsheet in the terminal' : 'open the side panel'), await p7.evaluate(async (inline) => {
        const g = window.__ghost, { app } = g, t = window.__t, fails = [];
        await t.fresh();
        const tr = ((g.QUESTIONS.hip || {}).introductory || []).length ? 'hip' : 'cpp';
        app.state.markComplete(tr, g.QUESTIONS[tr].introductory[0].id);   // sticky unlock
        await t.typeLine(app, 'start ' + tr);
        const panel = document.getElementById('cheatsheet-panel');
        const open = () => panel.classList.contains('active') && panel.getClientRects().length > 0;
        const head = tr.toUpperCase() + ' CHEATSHEET';
        const steps = { command: () => t.typeLine(app, 'cheatsheet'), REF: async () => { document.getElementById('btn-ref').click(); await t.sleep(50); await t.idle(app); } };
        for (const [name, go] of Object.entries(steps)) {
          app.toggleCheatsheet(false);
          app.term.clear();
          await go();
          const printed = (await t.screen(app)).includes(head);
          if (printed !== inline) fails.push(name + ': ' + (printed ? 'printed' : 'did not print') + ' the cheatsheet in the terminal');
          if (open() === inline) fails.push(name + ': side panel ' + (inline ? 'opened' : 'not opened'));
        }
        app.toggleCheatsheet(false);
        await t.typeLine(app, 'exit');
        await t.fresh();
        return fails;
      }, inline));
    }
    await p7.setViewportSize({ width: 1280, height: 800 });
    await p7.waitForTimeout(200);
    // v4.5 (B4 fix round): in the side panel the CUDA_CHECK / HIP_CHECK
    // definition keeps one visual row per source line and scrolls inside its
    // own block (HIP_CHECK's 10 lines took 24 rows, most a lone backslash).
    report('v4.5: the side panel shows the CUDA_CHECK and HIP_CHECK definitions one row per line, scrolling inside the block', await p7.evaluate(async () => {
      const g = window.__ghost, { app } = g, t = window.__t, fails = [];
      for (const [tr, name] of [['cuda', 'CUDA_CHECK'], ['hip', 'HIP_CHECK']]) {
        await t.fresh();
        if (!((g.QUESTIONS[tr] || {}).introductory || []).length) continue;
        app.state.markComplete(tr, g.QUESTIONS[tr].introductory[0].id);   // sticky unlock
        await t.typeLine(app, 'start ' + tr);
        app.toggleCheatsheet(true);
        await t.sleep(50);
        const panel = document.getElementById('cheatsheet-panel');
        const pre = [...panel.querySelectorAll('pre.cs-code')].find((x) => x.textContent.includes('#define ' + name));
        if (!pre) { fails.push(name + ': not in the panel'); app.toggleCheatsheet(false); continue; }
        const lines = pre.textContent.split('\n').length;
        const code = pre.querySelector('code');
        const tops = new Set([...code.getClientRects()].map((r) => Math.round(r.top)));
        if (!pre.clientWidth) fails.push(name + ': the panel is not visible');
        if (tops.size !== lines) fails.push(name + ': ' + lines + ' lines take ' + tops.size + ' rows');
        if (!(pre.scrollWidth > pre.clientWidth)) fails.push(name + ': nothing to scroll (' + pre.scrollWidth + ' in ' + pre.clientWidth + ')');
        if (panel.scrollWidth > panel.clientWidth + 2) fails.push(name + ': the panel itself scrolls sideways (' + panel.scrollWidth + ' in ' + panel.clientWidth + ')');
        app.toggleCheatsheet(false);
        await t.typeLine(app, 'exit');
      }
      await t.fresh();
      return fails;
    }));
  }

  // v4.5 Phase A (HIP-SPEC section 8, lane A0): with HIP in TRACKS and an
  // empty bank, HIP stays locked even past CUDA Intermediate, the lock text
  // says why, nothing reaches the missing HipEngine (no page error, checked
  // by the row below) and the footer lists only graders that exist. Once the
  // bank has questions only the completeTier check runs here, and the label
  // says so (Checkpoint A fix round, tests lens m2); the empty-bank checks
  // still run in tests/hip_guards_browser.mjs's final_er copy (an empty
  // bank), where this row must pass.
  const emptyBank = await p7.evaluate(() => !window.__t.hasHip() && window.__t.hasCuda());
  report(emptyBank
    ? 'v4.5 Phase A: an empty HIP bank stays locked past CUDA Intermediate, says so, refuses start / sprint / daily and its buttons, footer not stuck'
    : 'v4.5 Phase A: completeTier still throws on an unknown track (the empty-bank lock checks of this row run only on a build with an empty third band: tests/hip_guards_browser.mjs final_er)', await p7.evaluate(async () => {
    const g = window.__ghost, { app } = g;
    const t = window.__t;
    const fails = [];
    // completeTier skips only HIP's missing tiers; a typo still throws.
    try { t.completeTier('cdua', 0); fails.push('completeTier on an unknown track did not throw'); } catch (_) {}
    if (t.hasHip() || !t.hasCuda()) return fails;
    await t.fresh();
    ['cpp', 'cuda'].forEach((tr) => [0, 1, 2].forEach((i) => t.completeTier(tr, i)));
    app.ui.renderAll(app);
    if (app.state.getCurrentTier('cuda') !== 'experienced') fails.push('setup: cuda is on ' + app.state.getCurrentTier('cuda'));
    if (g.trackUnlocked(app.state, 'hip')) fails.push('hip is open with no questions');
    const why = g.trackLockText(app.state, 'hip');
    if (why !== 'HIP has no questions in this build yet') fails.push('lock text ' + JSON.stringify(why));
    const before = t.snap(app);
    for (const cmd of ['start hip', 'sprint hip', 'daily hip']) {
      app.term.clear();
      await t.typeLine(app, cmd);
      const scr = await t.screen(app);
      if (!/HIP has no questions in this build yet/.test(scr) || /unlocks after/.test(scr) || /Type `start/.test(scr)) fails.push(cmd + ': ' + JSON.stringify(scr.slice(0, 240)));
      if (app.mode === 'TRACK') { fails.push(cmd + ' entered a track'); await t.typeLine(app, 'exit'); }
      if (t.snap(app) !== before) fails.push(cmd + ': state changed');
    }
    for (const s of ['#start-bar button[data-track="hip"]', '#daily-tracks button[data-dtrack="hip"]']) {
      const b = document.querySelector(s);
      if (!b) { fails.push('missing ' + s); continue; }
      app.term.clear();
      b.click();
      await t.sleep(60); await t.idle(app);
      if (app.mode === 'TRACK') { fails.push(s + ' click entered a track'); await t.typeLine(app, 'exit'); }
      if (t.snap(app) !== before) fails.push(s + ' click changed state');
    }
    // A3 (m1 residue): the rail, ticker and stats say why, not "CU INT 10/10".
    const rail = document.querySelector('#tracks-container .track-block[data-track="hip"]');
    if (!rail || rail.innerText.replace(/\s+/g, ' ').trim() !== 'HIP LOCKED · NO ITEMS') fails.push('rail row ' + JSON.stringify(rail && rail.innerText));
    app.updateEngineStatus();
    const foot = (document.getElementById('footer-engines') || {}).textContent || '';
    // HipEngine exists from lane A2, so HIP is listed even with an empty bank.
    if (!/pattern \(rust, c\+\+, cuda(, hip)?\): /.test(foot)) fails.push('footer ' + JSON.stringify(foot));
    await t.fresh();
    return fails;
  }));

  // ---------------------------------------------- v4.5 plumbing (lane A3)
  report('v4.5 S1: PROMO_SEEN_RE accepts hip:unlocked, hip:announced, all:full7 and still all:full, all:closed, cuda:unlocked; mark() filters the rest', await p7.evaluate(async () => {
    const g = window.__ghost, { PromoSeen } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    const keys = ['hip:unlocked', 'hip:announced', 'all:full7', 'all:full', 'all:closed', 'cuda:unlocked', 'hip:amateur', 'hip:closed', 'sql:master'];
    localStorage.setItem('ghost.promo.seen', JSON.stringify(keys));
    if (PromoSeen.list().slice().sort().join() !== keys.slice().sort().join()) fails.push('list(): ' + JSON.stringify(PromoSeen.list()));
    PromoSeen.mark(['hip:bogus', 'all:full8', 'sql:unlocked', 'python:announced', 'hip:introductory', 'cuda:closed']);
    const L = PromoSeen.list();
    ['hip:bogus', 'all:full8', 'sql:unlocked', 'python:announced', 'hip:introductory'].forEach((k) => { if (L.includes(k)) fails.push('mark() wrote ' + k); });
    if (!L.includes('cuda:closed') || L.length !== keys.length + 1) fails.push('mark(): ' + JSON.stringify(L));
    // A v4.4 list (no v4.5 keys) still reads.
    localStorage.setItem('ghost.promo.seen', JSON.stringify(['all:full', 'cuda:unlocked', 'cpp:closed']));
    if (PromoSeen.list().length !== 3) fails.push('v4.4 list rejected');
    await t.fresh();
    return fails;
  }));

  report('v4.5 A2/H8: 21 achievements, v5.0 27 with six that wait for a tier or a book (All 300 (six), All 350, Porter, HIP closed); six original tracks closed earn full_clear and all:full but not full_clear7 / all:full7', await p7.evaluate(async () => {
    const g = window.__ghost, { app, PromoSeen, Achievements } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    if (Achievements.registry.length !== 27) fails.push('registry has ' + Achievements.registry.length + ' achievements (want 27)');
    app.ui.renderAll(app);
    const lis = document.querySelectorAll('#achv-list li');
    const shown = 21 + (g.BEG_TRACKS.length ? 2 : 0) + (g.BookHost.on() ? 4 : 0);   // the tier's two only with a tier, the book's four only with a book
    if (lis.length !== shown) fails.push('panel rows ' + lis.length);
    const chip = (document.getElementById('achv-chip') || {}).textContent;
    if (chip !== '0/' + shown) fails.push('achievements chip ' + JSON.stringify(chip));
    if (!t.hasCuda()) return fails;
    ['python', 'sql', 'javascript', 'rust', 'cpp', 'cuda'].forEach((tr) => [0, 1, 2, 3, 4].forEach((i) => t.completeTier(tr, i)));
    PromoSeen.reconcile(app.state);
    Achievements.reconcile(app.state);
    if (!Achievements.has('full_clear') || !Achievements.has('all_clear') || !Achievements.has('cuda_closed')) fails.push('six closed: full_clear / all_clear / cuda_closed not derived');
    if (Achievements.has('full_clear7') || Achievements.has('hip_closed')) fails.push('six closed: full_clear7 / hip_closed derived with HIP not closed');
    if (!PromoSeen.has('all:full') || PromoSeen.has('all:full7')) fails.push('six closed: all:full ' + PromoSeen.has('all:full') + ', all:full7 ' + PromoSeen.has('all:full7'));
    const hipOpen = g.trackUnlocked(app.state, 'hip');
    if (Achievements.has('hip_unlocked') !== hipOpen || PromoSeen.has('hip:unlocked') !== hipOpen) fails.push('hip_unlocked / hip:unlocked do not follow trackUnlocked (' + hipOpen + ')');
    if (t.hasHip() && !hipOpen) fails.push('hip locked with CUDA closed');
    await t.fresh();
    return fails;
  }));

  // Checkpoint A fix round (tests lens m3, journeys lens m1): a track counts
  // as closed for the achievements only with every tier at 10 questions, so a
  // partial HIP bank never awards a permanent HIP closed / Track closed /
  // All 350. Both halves are asserted: not derived on a partial bank, derived
  // on the full one (that half waits for the bank and says so).
  const rCl = await p7.evaluate(async () => {
    const g = window.__ghost, { app, Achievements, PromoSeen } = g;
    const t = window.__t;
    const fails = [];
    if (!t.hasHip() || !t.hasCuda()) return { fails, note: 'needs hip questions' };
    const full = t.hipComplete();
    await t.fresh();
    ['cpp', 'cuda'].forEach((tr) => [0, 1, 2].forEach((i) => t.completeTier(tr, i)));
    [0, 1, 2, 3, 4].forEach((i) => t.completeTier('hip', i));
    const hipIds = Object.values(g.QUESTIONS.hip).flat().map((q) => q.id);
    if (!hipIds.every((id) => app.state.isComplete('hip', id))) fails.push('setup: not every hip item is complete');
    PromoSeen.reconcile(app.state);
    Achievements.reconcile(app.state);
    // The graded-submit path derives the same way.
    try { Achievements.evaluate({ state: app.state, ok: true, track: 'hip', review: false }); } catch (e) { fails.push('evaluate threw ' + e.message); }
    for (const id of ['hip_closed', 'track_closed']) {
      if (Achievements.has(id) !== full) fails.push(id + (full ? ' not derived on the full bank' : ' derived on a partial bank (' + hipIds.length + ' questions)'));
    }
    ['python', 'sql', 'javascript', 'rust', 'cpp', 'cuda'].forEach((tr) => [0, 1, 2, 3, 4].forEach((i) => t.completeTier(tr, i)));
    Achievements.reconcile(app.state);
    if (!Achievements.has('full_clear') || !Achievements.has('track_closed')) fails.push('six closed: full_clear / track_closed not derived');
    if (Achievements.has('full_clear7') !== full) fails.push('full_clear7 ' + (full ? 'not derived on the full bank' : 'derived on a partial bank'));
    if (Achievements.has('hip_closed') !== full) fails.push('hip_closed after the six: ' + Achievements.has('hip_closed'));
    await t.fresh();
    return { fails, note: full ? null : 'needs the full hip bank' };
  });
  if (rCl.note) notes.push('A2b ' + rCl.note);
  report('v4.5 A2b: HIP closed, Track closed and All 350 need every tier at 10 questions: none is derived on a partial bank, all are on the full one (Checkpoint A fix round)' + (rCl.note ? ' [' + rCl.note + ']' : ''), rCl.fails);

  const rU1 = await p7.evaluate(async () => {
    const g = window.__ghost, { app, PromoSeen, Achievements } = g;
    const t = window.__t;
    const fails = [];
    if (!t.hasHip() || !t.hasCuda()) return { fails, note: 'needs hip questions' };
    await t.fresh();
    t.completeTier('cpp', 0); t.completeTier('cpp', 1); t.completeTier('cpp', 2);
    t.completeTier('cuda', 0); t.completeTier('cuda', 1); t.completeTier('cuda', 2, 1);
    PromoSeen.reconcile(app.state); Achievements.reconcile(app.state);
    if (PromoSeen.has('hip:unlocked') || g.trackUnlocked(app.state, 'hip') || Achievements.has('hip_unlocked')) fails.push('hip open before the crossing');
    await t.typeLine(app, 'start cuda');
    if (app.state.getCurrentTier('cuda') !== 'intermediate' || !app.currentQ) { fails.push('setup: not on the last cuda intermediate item'); return { fails }; }
    app.term.clear();
    const live = t.liveLog();
    await t.submit(app, t.key(app));
    const msgs = await live.stop();
    const scr = await t.screen(app);
    if (app.state.getCurrentTier('cuda') !== 'experienced') fails.push('the canonical key did not clear the item: ' + scr.slice(0, 300));
    if (!scr.includes('HIP SPECIALIZATION UNLOCKED · `start hip`')) fails.push('no unlock row: ' + scr.slice(0, 500));
    if (/CUDA SPECIALIZATION UNLOCKED/.test(scr)) fails.push('the CUDA unlock row again');
    if (!PromoSeen.has('hip:unlocked') || !PromoSeen.has('hip:announced')) fails.push('hip:unlocked / hip:announced not marked');
    if (msgs.length !== 1 || !/HIP specialization unlocked: type start hip/.test(msgs[0] || '') || !/Rank is now Experienced/.test(msgs[0] || '')) fails.push('sr: ' + JSON.stringify(msgs));
    if (!/Porter/.test(msgs[0] || '')) fails.push('Porter not in the grade\'s sr message: ' + JSON.stringify(msgs));
    const nAct = app.state.state.activity.filter((a) => a.type === 'unlock' && a.detail === 'HIP UNLOCKED').length;
    if (nAct !== 1) fails.push('HIP UNLOCKED activity entries: ' + nAct);
    const plates = Array.from(document.querySelectorAll('.promo-stamp .promo-plate')).map((p) => p.textContent);
    if (plates.length !== 1 || plates[0] !== 'HIP UNLOCKED') fails.push('stamp plates ' + JSON.stringify(plates));
    if (!Achievements.has('hip_unlocked')) fails.push('Porter not earned');
    const b = document.querySelector('#start-bar button[data-track="hip"]');
    if (!b || b.hasAttribute('aria-disabled')) fails.push('start bar hip still disabled');
    await t.typeLine(app, 'exit');
    await t.fresh();
    return { fails };
  });
  if (rU1.note) notes.push('U1 ' + rU1.note);
  report('v4.5 U1: crossing CUDA Intermediate shows HIP SPECIALIZATION UNLOCKED · `start hip`, marks hip:unlocked (and hip:announced), awards Porter, one sr message' + (rU1.note ? ' [' + rU1.note + ']' : ''), rU1.fails);

  // Checkpoint A fix round (tests lens m2): with HIP open, the start-bar and
  // daily-drill HIP buttons enter HIP when clicked (U1 above checks only that
  // the start-bar button is enabled).
  const rU1b = await p7.evaluate(async () => {
    const g = window.__ghost, { app } = g;
    const t = window.__t;
    const fails = [];
    if (!t.hasHip() || !t.hasCuda()) return { fails, note: 'needs hip questions' };
    await t.fresh();
    ['cpp', 'cuda'].forEach((tr) => [0, 1, 2].forEach((i) => t.completeTier(tr, i)));
    app.ui.renderAll(app);
    if (!g.trackUnlocked(app.state, 'hip')) { fails.push('setup: hip locked'); return { fails }; }
    for (const [sel, what] of [['#start-bar button[data-track="hip"]', 'start bar'], ['#daily-tracks button[data-dtrack="hip"]', 'daily drill']]) {
      const b = document.querySelector(sel);
      if (!b) { fails.push('missing ' + sel); continue; }
      if (b.disabled || b.getAttribute('aria-disabled') === 'true') fails.push(what + ' HIP button disabled');
      app.term.clear();
      b.click();
      await t.sleep(60); await t.idle(app);
      const scr = await t.screen(app);
      if (app.mode !== 'TRACK' || !app.currentQ || !/^hip_/.test(app.currentQ.id)) fails.push(what + ' click: mode ' + app.mode + ', question ' + (app.currentQ && app.currentQ.id) + ': ' + scr.slice(0, 200));
      if (app.state.state.activeTrack !== 'hip') fails.push(what + ' click: active track ' + app.state.state.activeTrack);
      if (!/hip>/.test(scr)) fails.push(what + ' click: no hip> prompt');
      if (app.mode === 'TRACK') await t.typeLine(app, 'exit');
      await t.idle(app);
    }
    await t.fresh();
    return { fails };
  });
  if (rU1b.note) notes.push('U1b ' + rU1b.note);
  // Checkpoint A fix round (tests lens n1): "Sprint" says "Finish a
  // five-question sprint", so a sprint over a pool of fewer than five (the
  // stub's two HIP introductory items) does not earn it; a five-item HIP
  // sprint (the full bank) does. Both branches are real checks.
  const rSp = await p7.evaluate(async () => {
    const g = window.__ghost, { app, Achievements, SPRINT_SIZE } = g;
    const t = window.__t;
    const fails = [];
    if (!t.hasHip() || !t.hasCuda()) return { fails, note: 'needs hip questions' };
    for (const how of ['skip', 'grade']) {
      await t.fresh();
      ['cpp', 'cuda'].forEach((tr) => [0, 1, 2].forEach((i) => t.completeTier(tr, i)));
      app.ui.renderAll(app);
      await t.typeLine(app, 'sprint hip');
      const P = app._practice;
      if (!P || P.kind !== 'sprint' || P.track !== 'hip') { fails.push(how + ': sprint hip did not start'); continue; }
      const n = P.items.length;
      for (let k = 0; k < n && app._practice; k++) {
        if (how === 'skip') await t.typeLine(app, 'skip');
        else await t.submit(app, t.key(app));
        await t.idle(app);
      }
      if (app._practice && !app._practice.finished) fails.push(how + ': the sprint did not finish after ' + n + ' items');
      if (Achievements.has('sprint_done') !== (n >= SPRINT_SIZE)) fails.push(how + ': ' + n + '-item sprint, sprint_done ' + Achievements.has('sprint_done'));
      if (app.mode === 'TRACK') await t.typeLine(app, 'exit');
    }
    await t.fresh();
    return { fails };
  });
  if (rSp.note) notes.push('sprint hip ' + rSp.note);
  report('v4.5 sprint hip: finishing a HIP sprint earns Sprint only when it had five items, by grading and by skipping' + (rSp.note ? ' [' + rSp.note + ']' : ''), rSp.fails);

  report('v4.5 U1b: with HIP open, clicking the start-bar and daily-drill HIP buttons enters HIP on a hip question with the hip> prompt' + (rU1b.note ? ' [' + rU1b.note + ']' : ''), rU1b.fails);

  report('v4.5 U4/U5/U6: chained lock (C++ below Intermediate): start hip says `start cpp`, trackLockText names the CUDA lock, rail / ticker / start bar / palette name C++ Intermediate; help and usage built from TRACK_META; `rank` of a locked track says so; goto of a chained-locked HIP item (fix round UX n2, n7)', await p7.evaluate(async () => {
    const g = window.__ghost, { app, GhostPanels } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    t.completeTier('cpp', 0); t.completeTier('cpp', 1, 3);
    app.ui.renderAll(app);
    const why = g.trackLockText(app.state, 'hip');
    if (why !== 'HIP unlocks after CUDA Intermediate (CUDA opens after C++ Intermediate first)') fails.push('trackLockText(hip) ' + JSON.stringify(why));
    const whyCu = g.trackLockText(app.state, 'cuda');
    if (whyCu !== 'CUDA unlocks after C++ Intermediate (you are on C++ Amateur, 7/10)') fails.push('trackLockText(cuda) ' + JSON.stringify(whyCu));
    const before = t.snap(app);
    for (const cmd of ['start hip', 'sprint hip', 'daily hip']) {
      app.term.clear();
      const live = t.liveLog();
      await t.typeLine(app, cmd);
      const msgs = await live.stop();
      const scr = await t.screen(app);
      if (!scr.includes('HIP is a specialization. HIP unlocks after CUDA Intermediate (CUDA opens after C++ Intermediate first). Type `start cpp`.')) fails.push(cmd + ': ' + scr.slice(0, 300));
      if (/start cuda/.test(scr)) fails.push(cmd + ' points at the locked CUDA track');
      if (msgs.length !== 1 || !/HIP is locked/.test(msgs[0] || '')) fails.push(cmd + ' sr ' + JSON.stringify(msgs));
      if (t.snap(app) !== before) fails.push(cmd + ' changed state');
    }
    const rail = document.querySelector('#tracks-container .track-block[data-track="hip"]').innerText.replace(/\s+/g, ' ').trim();
    if (rail !== 'HIP LOCKED · C++ INT 0/10') fails.push('rail row: ' + rail);
    if (!/HIP\s*LOCKED · C\+\+ INT 0\/10/.test(document.getElementById('ticker-track').textContent.replace(/\s+/g, ' '))) fails.push('ticker lacks the chained HIP lock: ' + document.getElementById('ticker-track').textContent.replace(/\s+/g, ' ').slice(0, 400));
    const hb = document.querySelector('#start-bar button[data-track="hip"]');
    if (!hb || hb.getAttribute('aria-disabled') !== 'true' || !/CUDA opens after C\+\+ Intermediate first/.test(hb.title)) fails.push('start bar hip ' + (hb && hb.title));
    const pal = GhostPanels.paletteItems().find((i) => i.line === 'start hip');
    if (!pal || !/^HIP unlocks after CUDA Intermediate/.test(pal.desc)) fails.push('palette start hip: ' + (pal && pal.desc));
    // The saved active track is a locked HIP: the boot line points at C++.
    // (U5; boot() is what a reload runs.)
    app.term.clear();
    app.state.state.activeTrack = 'hip';
    app.boot();
    await t.sleep(30);
    const bscr = await t.screen(app);
    if (!bscr.includes('Previous session: HIP, now locked. HIP unlocks after CUDA Intermediate (CUDA opens after C++ Intermediate first). Type `start cpp`.')) fails.push('boot resume: ' + bscr.slice(0, 600));
    app.state.state.activeTrack = null; app.state.save();
    // `stats` names the chained requirement.
    app.term.clear();
    await t.typeLine(app, 'stats');
    const sscr = (await t.screen(app)).replace(/\s+/g, ' ');
    if (!/HIP · locked/.test(sscr)) fails.push('stats: no HIP locked line');
    // U6: help and usage come from TRACK_META / TRACKS.
    app.term.clear();
    await t.typeLine(app, 'help');
    const h = (await t.screen(app)).replace(/\s+/g, ' ');
    if (!h.includes('cuda unlocks after C++ Intermediate; hip after CUDA Intermediate')) fails.push('help start row: ' + h.slice(0, 400));
    if (!h.includes('scratch: SQL, Python, JavaScript (Rust, C++, CUDA and HIP are pattern-graded')) fails.push('help scratch row');
    if (!h.includes('tries on a Rust, C++, CUDA or HIP question')) fails.push('help reveal row');
    app.term.clear();
    await app.cmdStart('nope');
    if (!(await t.screen(app)).includes('Usage: start <python|sql|javascript|rust|cpp|cuda|hip>')) fails.push('start usage');
    app.term.clear();
    await t.typeLine(app, 'status');
    const st = (await t.screen(app)).replace(/\s+/g, ' ');
    if (!st.includes('No active track. Start: start sql | python | javascript | rust | cpp')) fails.push('status: ' + st.slice(0, 200));
    if (/\| cuda|\| hip/.test(st)) fails.push('status lists a locked track: ' + st.slice(0, 200));
    // trackReqText (the daily block's locked rows) names C++ Intermediate.
    app.term.clear();
    await t.typeLine(app, 'daily');
    const dscr = (await t.screen(app)).replace(/\s+/g, ' ');
    if (!dscr.includes('HIP LOCKED · C++ Intermediate 0/10') || !dscr.includes('CU LOCKED · C++ Intermediate 0/10')) fails.push('daily block locked rows: ' + dscr.slice(0, 500));
    if (app.mode !== 'IDLE') await t.typeLine(app, 'exit');
    // Fix round (UX n7): `rank hip` / `rank cuda` on a locked track say so.
    for (const [tr, want] of [['hip', 'HIP is locked. HIP unlocks after CUDA Intermediate (CUDA opens after C++ Intermediate first).'], ['cuda', 'CUDA is locked. CUDA unlocks after C++ Intermediate (you are on C++ Amateur, 7/10).']]) {
      app.term.clear();
      await t.typeLine(app, 'rank ' + tr);
      const rs = (await t.screen(app)).replace(/\s+/g, ' ');
      if (!rs.includes(want)) fails.push('rank ' + tr + ': ' + rs.slice(0, 400));
    }
    app.term.clear();
    await t.typeLine(app, 'rank cpp');
    if (/is locked/.test(await t.screen(app))) fails.push('rank cpp says locked');
    // Fix round (UX n2): goto of a chained-locked HIP item, one parenthetical.
    if (t.hasHip()) {
      const hq = g.QUESTIONS.hip.introductory[0].id;
      app.term.clear(); app.cmdGoto(hq); await t.idle(app);
      const gs = (await t.screen(app)).replace(/\s+/g, ' ');
      if (!gs.includes('Locked: HIP opens after CUDA Intermediate; CUDA opens after C++ Intermediate first (' + hq + ').') || /PREVIEW/.test(gs)) fails.push('goto locked hip: ' + gs.slice(0, 300));
    }
    // Fix round (UX n3): the boot "System ready" line names the HIP rule
    // while CUDA is locked, and never a track with no questions in this
    // build (the rail says NO ITEMS there).
    if (!bscr.replace(/\s+/g, ' ').includes('HIP unlocks after CUDA Intermediate.')) fails.push('boot ready line lacks the HIP rule: ' + bscr.slice(0, 400));
    ['cpp', 'cuda'].forEach((tr) => ['introductory', 'amateur', 'intermediate'].forEach((ti) => (g.QUESTIONS[tr][ti] || []).forEach((q) => app.state.markComplete(tr, q.id))));
    app.term.clear(); app.boot(); await t.sleep(30);
    const b2 = (await t.screen(app)).replace(/\s+/g, ' ');
    const emptyHip = !t.hasHip();
    if (emptyHip && /HIP unlocks after/.test(b2)) fails.push('boot ready line names HIP with no HIP questions: ' + b2.slice(0, 400));
    if (!emptyHip && t.hasCuda() && !/\/ hip\./.test(b2)) fails.push('boot ready line: hip not listed as open: ' + b2.slice(0, 400));
    await t.fresh();
    return fails;
  }));

  report('v4.5 P1: FULL CLEARANCE plates: seven on one row of at most 78 cells at 80 columns; two rows (SQL PY JS RS / C++ CU HIP) at 41; nothing cut; the 1280px stamp has its seven plates on one row (fix round UX n8)', await p7.evaluate(async () => {
    const g = window.__ghost, { app, PromoText, PromoPrefs } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    // A real TRACK CLOSED record (SQL), rebuilt as the seven-track capstone.
    [0, 1, 2, 3, 4].forEach((i) => t.completeTier('sql', i, i === 4 ? 1 : 0));
    await t.typeLine(app, 'start sql');
    await t.submit(app, t.key(app));
    await t.typeLine(app, 'exit');
    const base = app._lastPromoInfo;
    if (!base || base.kind !== 'closed') { fails.push('setup: no TRACK CLOSED info (' + (base && base.kind) + ')'); return fails; }
    const info = Object.assign({}, base, { kind: 'all', reclear: false });
    const wf = (x) => app._promoWidth(x);
    const plates = (cols) => PromoText.build(info, cols, wf, { style: 'full' }).lines.map(PromoText.strip).filter((l) => /^\s+(SQL|C\+\+) ███/.test(l));
    const wide = plates(80);
    if (wide.length !== 1) fails.push('80 cols: ' + wide.length + ' plate rows ' + JSON.stringify(wide));
    else {
      const w = wf(wide[0]);
      if (w > 78) fails.push('80 cols: plate row is ' + w + ' cells');
      if (wide[0].trim() !== 'SQL ███  Python ███  JavaScript ███  Rust ███  C++ ███  CUDA ███  HIP ███') fails.push('80 cols: ' + JSON.stringify(wide[0]));
    }
    const nar = plates(41);
    if (nar.map((l) => l.trim()).join('|') !== 'SQL ███ PY ███ JS ███ RS ███|C++ ███ CU ███ HIP ███') fails.push('41 cols: ' + JSON.stringify(nar));
    [80, 41].forEach((c) => {
      const all = PromoText.build(info, c, wf, { style: 'full' }).lines.map(PromoText.strip);
      if (all.some((l) => /…/.test(l) && /███/.test(l))) fails.push(c + ' cols: a plate row is cut');
      if (!all.some((l) => /FULL CLEARANCE/.test(l))) fails.push(c + ' cols: no FULL CLEARANCE head');
      if (c === 80 && !all.some((l) => /7 of 7 tracks/.test(l))) fails.push('80 cols: no "7 of 7 tracks"');
    });
    // Fix round (UX n8, n4): the HUD stamp (1280px) shows the seven plates on
    // one row, and its meta counts PROMO_FULL7.
    app.ui.promoShow(Object.assign({}, info), 'off');
    const ps = Array.from(document.querySelectorAll('.promo-stamp .promo-stamp__plates .promo-plate'));
    const prow = new Set(ps.map((p) => Math.round(p.getBoundingClientRect().top))).size;
    if (ps.map((p) => p.textContent).join(' ') !== 'SQL PY JS RS C++ CU HIP' || prow !== 1) fails.push('stamp plates: ' + ps.map((p) => p.textContent).join(' ') + ' on ' + prow + ' rows');
    const meta = (document.querySelector('.promo-stamp .promo-stamp__meta') || {}).textContent || '';
    if (!/^7 of 7 tracks · /.test(meta)) fails.push('stamp meta ' + JSON.stringify(meta));
    try { app.ui.promoDismiss(); } catch (_) {}
    await t.fresh();
    return fails;
  }));

  // Fix round (UX n1): the boot overlay's status rows (reduced motion: all
  // rows at once) each keep a dot leader and line up their status column,
  // "C++ / CUDA / HIP GRADER" (23 characters) included.
  {
    const fails = [];
    const bctx = await newContext({ viewport: { width: 375, height: 812 } });
    await bctx.addInitScript(() => { try { localStorage.setItem('ghost.motion', 'reduced'); } catch (_) {} });
    const bp = await bctx.newPage();
    const bErr = [];
    bp.on('pageerror', (e) => bErr.push(e.message));
    await bp.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await bp.waitForFunction(() => document.querySelectorAll('#boot-log > div').length >= 6, null, { timeout: 30000 });
    const rows = await bp.evaluate(() => Array.from(document.querySelectorAll('#boot-log > div')).map((d) => {
      const sp = d.querySelectorAll('span');
      const last = sp[sp.length - 1];
      return { lab: sp[0] ? sp[0].textContent : '', st: sp[1] ? sp[1].textContent : null,
               cut: d.scrollWidth > d.clientWidth + 1 || (last ? last.getBoundingClientRect().right > window.innerWidth + 0.5 : false) };
    }));
    // The wider pad must not clip a row on a 375px phone.
    rows.filter((r) => r.cut).forEach((r) => fails.push('row cut at 375px: ' + JSON.stringify(r.lab + (r.st || ''))));
    const st = rows.filter((r) => r.st !== null);
    if (st.length !== 5) fails.push('status rows: ' + JSON.stringify(rows));
    st.forEach((r) => { if (!/^\S.* \.+ $/.test(r.lab)) fails.push('no dot leader: ' + JSON.stringify(r.lab)); });
    if (new Set(st.map((r) => r.lab.length)).size !== 1) fails.push('status column not aligned: ' + st.map((r) => r.lab.length).join());
    if (!st.some((r) => /^C\+\+ \/ CUDA \/ HIP GRADER \./.test(r.lab))) fails.push('no C++ / CUDA / HIP GRADER row: ' + JSON.stringify(st.map((r) => r.lab)));
    bErr.forEach((e) => fails.push('pageerror ' + e));
    await bctx.close();
    report('v4.5 U6 boot overlay (fix round UX n1): every status row keeps a dot leader and the status column lines up (C++ / CUDA / HIP GRADER)', fails);
  }

  // U7 / H13: the one-time boot line. A second page of this context boots
  // on the same localStorage.
  {
    const fails = [];
    let note = '';
    const can = await p7.evaluate(() => window.__t.hasHip() && window.__t.hasCuda());
    const bootScreen = async () => {
      const pg = await ctx7.newPage();
      const errs = [];
      pg.on('pageerror', (e) => errs.push(e.message));
      await pg.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await pg.waitForFunction(() => window.__ghost && window.__ghost.app && window.__ghost.app.mode === 'IDLE', { timeout: 30000 });
      await pg.waitForTimeout(150);
      const scr = await pg.evaluate(async () => {
        const app = window.__ghost.app;
        await new Promise((r) => app.term.write('', r));
        const b = app.term.buffer.active; const out = [];
        for (let i = 0; i < b.length; i++) { const l = b.getLine(i); if (l) out.push(l.translateToString(true)); }
        return out.join('\n');
      });
      await pg.close();
      errs.forEach((e) => fails.push('boot pageerror: ' + e));
      return scr;
    };
    const LINE = 'New in v4.5: HIP track open (type start hip).';
    if (!can) {
      note = 'needs hip questions';
      // Locked HIP: never announced.
      await p7.evaluate(async () => { await window.__t.fresh(); });
      const scr = await bootScreen();
      if (scr.includes(LINE)) fails.push('banner with HIP locked');
    } else {
      // An upgrader past CUDA Intermediate whose seen list predates v4.5.
      await p7.evaluate(async () => {
        const t = window.__t, g = window.__ghost;
        await t.fresh();
        ['cpp', 'cuda'].forEach((tr) => [0, 1, 2].forEach((i) => t.completeTier(tr, i)));
        localStorage.setItem('ghost.promo.seen', JSON.stringify(['cpp:amateur', 'cpp:intermediate', 'cpp:experienced', 'cuda:unlocked']));
        g.Achievements.clear();
      });
      const s1 = await bootScreen();
      if ((s1.split(LINE).length - 1) !== 1) fails.push('first boot: banner shown ' + (s1.split(LINE).length - 1) + ' times');
      const after = await p7.evaluate(() => ({ ann: window.__ghost.PromoSeen.has('hip:announced'), un: window.__ghost.PromoSeen.has('hip:unlocked'), ach: window.__ghost.Achievements.has('hip_unlocked') }));
      if (!after.ann || !after.un || !after.ach) fails.push('after the first boot: ' + JSON.stringify(after));
      const s2 = await bootScreen();
      if (s2.includes(LINE)) fails.push('second boot: banner shown again');
      // In-session unlock (the ceremony marks hip:announced): no banner next boot.
      await p7.evaluate(async () => {
        const t = window.__t, g = window.__ghost, app = g.app;
        await t.fresh();
        ['cpp'].forEach((tr) => [0, 1, 2].forEach((i) => t.completeTier(tr, i)));
        t.completeTier('cuda', 0); t.completeTier('cuda', 1); t.completeTier('cuda', 2, 1);
        await t.typeLine(app, 'start cuda');
        await t.submit(app, t.key(app));
        await t.typeLine(app, 'exit');
      });
      const s3 = await bootScreen();
      if (s3.includes(LINE)) fails.push('boot after an in-session unlock: banner shown');
      // A learner with HIP answers whose seen list has no hip:* key (an
      // import on a new device, a v4.4 tab): not news, but marked.
      await p7.evaluate(async () => {
        const t = window.__t, g = window.__ghost;
        await t.fresh();
        ['cpp', 'cuda'].forEach((tr) => [0, 1, 2].forEach((i) => t.completeTier(tr, i)));
        g.app.state.markComplete('hip', g.QUESTIONS.hip.introductory[0].id);
        localStorage.setItem('ghost.promo.seen', JSON.stringify(['cpp:amateur', 'cuda:unlocked']));
      });
      const s4 = await bootScreen();
      if (s4.includes(LINE)) fails.push('banner shown to a learner with HIP answers');
      if (!await p7.evaluate(() => window.__ghost.PromoSeen.has('hip:announced'))) fails.push('hip:announced not marked for a learner with HIP answers');
      await p7.evaluate(async () => { await window.__t.fresh(); });
    }
    if (note) notes.push('U7 ' + note);
    report('v4.5 U7/H13: "New in v4.5: HIP track open" shows once at boot for an upgrader, not again, not after an in-session unlock, not to a learner with HIP answers' + (note ? ' [' + note + ']' : ''), fails);
  }

  if (notes.length) console.log('      v4.3 checks waiting on a bank (CUDA, or the full HIP bank): ' + notes.join('; '));
  report('v4.3 page: no CSP violations, no page errors', await p7.evaluate(() => window.__cspViolations.slice()).then((v) => {
    const fails = v.map((x) => 'CSP: ' + x);
    p7Errors.forEach((e) => fails.push('pageerror: ' + e));
    return fails;
  }));
  await ctx7.close();
}

// ------------------------------------------- v4.3.1 hardening (E1-1/5/9)
// E1-1  the SQL schema panel and the mobile Schema tab show only in the SQL
//       track / SQL scratch; insertAtCaret refuses anywhere else.
// E1-5  controllerchange shows the reload banner only when the page already
//       had a worker (also after a hard reload); a storage event from
//       another tab reloads progress, applies the mirror merge once the
//       writes settle and leaves the input line alone.
// E1-9  ghost.progress.mirror.v1: a v4.2-shaped writer (no cpp / cuda keys,
//       ledger without their items) and a stale v4.3.0-shaped writer (key
//       present, ledger still proving the work) cannot erase C++ / CUDA
//       progress; resets and imports (v4.3.0-shaped, and v4.3.1 JSON, GT1,
//       legacy 47-char GT1) are never undone.
// The stale writers here are hand-written localStorage writes in the shape
// those releases produce (v4.3.0: state first, then LearnLog.clear()), not
// the old builds themselves; two pages of one context may share a renderer,
// so the storage-event cases do not prove the cross-process timing.
{
  const ctx8 = await newContext({ viewport: { width: 1280, height: 800 } });
  await ctx8.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      window.__cspViolations.push(e.violatedDirective + ' ' + e.blockedURI);
    });
    try { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.motion', 'off'); } catch (_) {}
  });
  const p8 = await ctx8.newPage();
  const p8Errors = [];
  p8.on('pageerror', (e) => p8Errors.push(e.message));
  const ready8 = async () => {
    await p8.waitForFunction(() => window.__ghost && window.__ghost.app && (window.__ghost.app.sql.ready || window.__ghost.app.sql.failed), { timeout: 30000 });
    await p8.evaluate(() => {
      window.__t = {
        sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
        async idle(app, ms = 15000) {
          const t0 = performance.now();
          while (app._busy && performance.now() - t0 < ms) await new Promise((r) => setTimeout(r, 20));
        },
        async typeLine(app, text) {
          if (app.inputBuffer) { app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput(); }
          app.onData(text + '\r'); await this.sleep(30); await this.idle(app);
        },
        async fresh() {
          const g = window.__ghost, app = g.app;
          if (app.mode !== 'IDLE') { app.onData('\x03'); await this.idle(app); }
          if (app.mode !== 'IDLE') { app.mode = 'IDLE'; app.prompt = 'GHOST> '; }
          app.state.resetAll(); g.PromoLog.clear(); g.PromoSeen.clear(); g.LearnLog.clear(); g.Achievements.clear(); window.__begSeed();
          g.SprintLog.clear(); g.DailyLog.clear();
          app._hintPos.clear(); app._missPos.clear(); app._review = null; app._practice = null; app._scratch = null; app.currentQ = null;
          app.inputBuffer = ''; app.cursorPos = 0;
          app.ui.renderAll(app); app.updateActionBar();
          app.term.clear();
          return app;
        },
        liveLog() {
          const live = document.getElementById('sr-live'); const msgs = [];
          const mo = new MutationObserver(() => { if (live.textContent) msgs.push(live.textContent); });
          mo.observe(live, { childList: true, characterData: true, subtree: true });
          return { msgs, stop: () => mo.disconnect() };
        },
        async screen(app) {
          await new Promise((r) => app.term.write('', r));
          const b = app.term.buffer.active; let out = '';
          for (let i = 0; i < b.length; i++) { const l = b.getLine(i); if (l) out += l.translateToString(true) + '\n'; }
          return out;
        },
        ids(tr) { return Object.keys(window.__ghost.app.state.state.completed[tr] || {}).sort().join(); },
        /** C++ Introductory 1-3 and a CUDA item (sticky unlock) complete, with
         *  ledger items for them. Returns the qids. */
        seedNewTracks() {
          const g = window.__ghost, app = g.app;
          const cpp = g.QUESTIONS.cpp.introductory.slice(0, 3).map((q) => q.id);
          const cuda = g.QUESTIONS.cuda.introductory[0].id;
          cpp.forEach((id) => { g.LearnLog.grade(id, true); app.state.markComplete('cpp', id); });
          g.LearnLog.grade(cuda, false); g.LearnLog.grade(cuda, true); app.state.markComplete('cuda', cuda);
          return { cpp, cuda };
        },
      };
    });
  };
  // What a v4.2 tab writes: four track keys, activeTrack null for a track it
  // does not know, a ledger that kept only the qids it knows.
  const staleWrite = (pg, extra) => pg.evaluate((extra) => {
    const st = { version: 4, activeTrack: null, completed: { python: {}, sql: { sql_intro_01: true }, javascript: {}, rust: {} },
                 activity: [{ ts: Date.now(), type: 'correct', detail: extra || 'v4.2 tab' }], stats: { attempts: 9, correct: 4, streak: 0 } };
    let led = null; try { led = JSON.parse(localStorage.getItem('ghost.learn.v1')); } catch (_) {}
    if (led && led.items) {
      Object.keys(led.items).forEach((q) => { if (/^(cpp|cuda)_/.test(q)) delete led.items[q]; });
      led.n = (led.n || 0) + 1;
      localStorage.setItem('ghost.learn.v1', JSON.stringify(led));
    }
    localStorage.setItem('ghostTerminal.state', JSON.stringify(st));
  }, extra || null);
  // What a v4.3.0 tab writes: all six track keys, as that tab holds them.
  // ledger 'keep': its LearnLog re-reads storage on every call, so a grade
  // there keeps the cpp / cuda items and bumps n. ledger 'clear': its reset
  // or import, which writes the state FIRST and then calls LearnLog.clear()
  // (a reset then writes the state again through logActivity). It knows no
  // mirror and never touches it.
  const v430Write = (pg, o) => pg.evaluate((o) => {
    const st = { version: 4, activeTrack: null,
                 completed: { python: {}, sql: o.sql || {}, javascript: {}, rust: {}, cpp: o.cpp || {}, cuda: o.cuda || {} },
                 activity: o.reset ? [] : [{ ts: Date.now(), type: 'correct', detail: o.detail || 'v4.3.0 tab' }],
                 stats: { attempts: 3, correct: 1, streak: 0 } };
    if (o.ledger === 'keep') {
      let led = null; try { led = JSON.parse(localStorage.getItem('ghost.learn.v1')); } catch (_) {}
      if (led) { led.n = (led.n || 0) + 1; localStorage.setItem('ghost.learn.v1', JSON.stringify(led)); }
    }
    localStorage.setItem('ghostTerminal.state', JSON.stringify(st));
    if (o.ledger === 'clear') {
      localStorage.removeItem('ghost.learn.v1');
      if (o.reset) {
        st.activity = [{ ts: Date.now(), type: 'reset', detail: 'progress wiped' }];
        localStorage.setItem('ghostTerminal.state', JSON.stringify(st));
      }
    }
  }, o);
  const reload8 = async () => { await p8.reload({ waitUntil: 'domcontentloaded', timeout: 30000 }); await ready8(); };

  await p8.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await ready8();
  // First install in this fresh context: clients.claim fires controllerchange
  // from no controller, which must not show the banner (checked below).
  const first8 = await p8.evaluate(async () => {
    const t0 = performance.now();
    while (!navigator.serviceWorker.controller && performance.now() - t0 < 15000) await new Promise((r) => setTimeout(r, 50));
    await new Promise((r) => setTimeout(r, 100));
    return { reg: !!(await navigator.serviceWorker.getRegistration()), ctl: !!navigator.serviceWorker.controller, hidden: document.getElementById('update-banner').hidden };
  });

  // ---- E1-1
  report('v4.3.1 E1-1: schema panel and mobile Schema tab only in SQL; a click elsewhere inserts nothing', await p8.evaluate(async () => {
    const g = window.__ghost, { app, GhostPanels } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    const sec = document.getElementById('schema-section'), tab = document.getElementById('m-tab-schema');
    if (!sec || !tab) return ['schema section or mobile tab missing'];
    const vis = () => !sec.hidden && sec.getClientRects().length > 0;
    if (vis() || !tab.hidden) fails.push('schema shown at GHOST>');
    const btn = () => document.querySelector('#schema-panel .schema-btn.tbl[data-table="customers"]');
    if (!btn()) return fails.concat('no customers schema button');
    // GHOST>: refused.
    if (GhostPanels.insertAtCaret('customers') !== false) fails.push('insertAtCaret accepted at GHOST>');
    if (app.inputBuffer) fails.push('GHOST> buffer: ' + JSON.stringify(app.inputBuffer));
    // C++: hidden, and a click (even on the hidden button) inserts nothing.
    await t.typeLine(app, 'start cpp');
    if (app.mode !== 'TRACK' || app.state.getActiveTrack() !== 'cpp') return fails.concat('setup: not in cpp');
    if (vis() || !tab.hidden) fails.push('schema shown in cpp');
    app.inputBuffer = 'int x'; app.cursorPos = 5; app.redrawInput();
    btn().click();
    if (app.inputBuffer !== 'int x' || app.cursorPos !== 5) fails.push('cpp click changed the buffer: ' + JSON.stringify(app.inputBuffer));
    if (document.querySelector('#schema-panel .pk-note')) fails.push('cpp click printed an insert note');
    if (GhostPanels.insertAtCaret('work_orders') !== false || app.inputBuffer !== 'int x') fails.push('insertAtCaret accepted in cpp');
    // SQL: visible, a click inserts at the caret.
    await t.typeLine(app, 'exit');
    if (vis() || !tab.hidden) fails.push('schema shown after exit');
    await t.typeLine(app, 'start sql');
    if (app.state.getActiveTrack() !== 'sql') return fails.concat('setup: not in sql');
    if (!vis() || tab.hidden) fails.push('schema hidden in sql');
    app.inputBuffer = 'SELECT * FROM'; app.cursorPos = app.inputBuffer.length; app.redrawInput();
    btn().click();
    if (app.inputBuffer !== 'SELECT * FROM customers') fails.push('sql click gave ' + JSON.stringify(app.inputBuffer));
    if (!document.querySelector('#schema-panel .pk-note')) fails.push('no insert note in sql');
    app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput();
    // Scratch: SQL scratch shows it, JavaScript scratch does not.
    await t.typeLine(app, 'exit');
    await t.typeLine(app, 'scratch sql');
    if (!app._scratch || app._scratch.track !== 'sql') fails.push('setup: no sql scratch');
    else if (!vis() || tab.hidden) fails.push('schema hidden in sql scratch');
    if (GhostPanels.insertAtCaret('mechanics') !== true || !/mechanics$/.test(app.inputBuffer)) fails.push('sql scratch insert: ' + JSON.stringify(app.inputBuffer));
    app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput();
    await t.typeLine(app, 'exit');
    await t.typeLine(app, 'scratch javascript');
    if (!app._scratch || app._scratch.track !== 'javascript') fails.push('setup: no js scratch');
    else if (vis() || !tab.hidden) fails.push('schema shown in javascript scratch');
    if (GhostPanels.insertAtCaret('mechanics') !== false) fails.push('insertAtCaret accepted in js scratch');
    await t.typeLine(app, 'exit');
    // `schema` still prints the overview at GHOST>.
    app.term.clear();
    await t.typeLine(app, 'schema');
    if (!/work_orders/.test(await t.screen(app))) fails.push('`schema` command no longer prints the schema');
    await t.fresh();
    return fails;
  }));
  {
    await p8.setViewportSize({ width: 375, height: 812 });
    await p8.waitForTimeout(200);
    // The open sheet makes the terminal inert, so no pointer or keyboard
    // path leaves SQL while it is up; `exit` is driven through the
    // terminal's own input handler (app.onData, what xterm calls), which
    // runs the real exit command and its updateActionBar -> syncSchema.
    report('v4.3.1 E1-1: at 375px the Schema tab shows in SQL only; the exit command closes an open Schema sheet', await p8.evaluate(async () => {
      const g = window.__ghost, { app, GhostPanels } = g;
      const t = window.__t;
      const fails = [];
      await t.fresh();
      const tab = document.getElementById('m-tab-schema');
      const shown = () => tab.getClientRects().length > 0;
      if (shown()) fails.push('Schema tab shown at GHOST>');
      await t.typeLine(app, 'start cpp');
      if (shown()) fails.push('Schema tab shown in cpp');
      await t.typeLine(app, 'exit');
      await t.typeLine(app, 'start sql');
      if (!shown()) fails.push('Schema tab hidden in sql');
      tab.click();
      if (!GhostPanels._sheet || GhostPanels._sheet.kind !== 'schema') fails.push('Schema sheet did not open');
      await t.typeLine(app, 'exit');
      if (app.mode !== 'IDLE') fails.push('setup: exit did not leave SQL: ' + app.mode);
      if (GhostPanels._sheet) fails.push('Schema sheet still open outside SQL');
      if (shown()) fails.push('Schema tab shown after exit');
      if (!document.getElementById('schema-section').closest('.side-rail')) fails.push('schema section not returned to the rail');
      app.updateActionBar();
      await t.fresh();
      return fails;
    }));
    await p8.setViewportSize({ width: 1280, height: 800 });
    await p8.waitForTimeout(200);
  }

  // ---- E1-9 mirror
  report('v4.3.1 E1-9: the mirror holds C++ / CUDA completions and ledger items, validated on read', await p8.evaluate(async () => {
    const g = window.__ghost, { app, ProgressMirror, LearnLog } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    if (localStorage.getItem('ghost.progress.mirror.v1') !== null) fails.push('mirror left after reset');
    const s = t.seedNewTracks();
    app.state.markComplete('sql', 'sql_intro_01');
    const m = ProgressMirror.read();
    if ((m.tracks.cpp && m.tracks.cpp.done.join()) !== s.cpp.slice().sort().join()) fails.push('cpp done: ' + JSON.stringify(m.tracks.cpp));
    if (!m.tracks.cuda || m.tracks.cuda.done.join() !== s.cuda) fails.push('cuda done: ' + JSON.stringify(m.tracks.cuda));
    if (m.tracks.sql) fails.push('sql mirrored');
    if (!m.tracks.cpp || !m.tracks.cpp.learn[s.cpp[0]] || m.tracks.cpp.learn[s.cpp[0]].c !== 1) fails.push('cpp ledger item not mirrored');
    if (!m.tracks.cuda || !m.tracks.cuda.learn[s.cuda] || m.tracks.cuda.learn[s.cuda].w !== 1) fails.push('cuda ledger item not mirrored');
    // Junk on read: unknown / cross-track qids, bad shapes, a track every
    // release knows, oversize. A later release's track is carried in shape.
    const junk = JSON.parse(localStorage.getItem('ghost.progress.mirror.v1'));
    junk.tracks.cpp.done.push('cpp_nope_99', 'sql_intro_02', 42, null);
    junk.tracks.cpp.learn.cpp_nope_99 = { a: 1 };
    junk.tracks.cpp.learn[s.cpp[1]] = 'x';
    junk.tracks.sql = { done: ['sql_intro_02'], learn: {} };
    junk.tracks.sycl = { done: ['sycl_intro_01', 'bad id!'], learn: { sycl_intro_01: { a: 2, c: 1, f: 1, s: 5, junk: 'x' } } };
    junk.tracks['Bad Key'] = { done: ['x'] };
    localStorage.setItem('ghost.progress.mirror.v1', JSON.stringify(junk));
    const r = ProgressMirror.read();
    if (r.tracks.cpp.done.join() !== s.cpp.slice().sort().join()) fails.push('junk qids kept: ' + r.tracks.cpp.done.join());
    if (r.tracks.cpp.learn.cpp_nope_99 || r.tracks.cpp.learn[s.cpp[1]]) fails.push('junk ledger items kept');
    if (r.tracks.sql || r.tracks['Bad Key']) fails.push('bad tracks kept: ' + Object.keys(r.tracks));
    if (!r.tracks.sycl || r.tracks.sycl.done.join() !== 'sycl_intro_01' || !r.tracks.sycl.learn.sycl_intro_01 || r.tracks.sycl.learn.sycl_intro_01.junk) fails.push('later-release track not carried in shape: ' + JSON.stringify(r.tracks.sycl));
    // This build writing the mirror keeps the later release's part.
    app.state.markComplete('cpp', g.QUESTIONS.cpp.introductory[3].id);
    if (!ProgressMirror.read().tracks.sycl) fails.push('a write dropped the later-release track');
    // Junk keys ahead of cpp (16 later-release-looking tracks, and keys
    // that fail the checks) do not push cpp / cuda out of the read.
    {
      const tracks = {};
      for (let i = 0; i < 20; i++) tracks['zz' + i] = { done: ['zz_q_' + i], learn: {} };
      for (let i = 0; i < 20; i++) tracks['Bad' + i] = { done: [] };
      tracks.cpp = { done: [s.cpp[0]], learn: {} };
      tracks.cuda = { done: [s.cuda], learn: {} };
      localStorage.setItem('ghost.progress.mirror.v1', JSON.stringify({ v: 1, ln: 0, tracks }));
      const j = ProgressMirror.read();
      if (!j.tracks.cpp || j.tracks.cpp.done.join() !== s.cpp[0] || !j.tracks.cuda) fails.push('junk keys pushed cpp / cuda out: ' + Object.keys(j.tracks).join());
      const carried = Object.keys(j.tracks).filter((k) => !g.MIRROR_TRACKS.includes(k));
      if (carried.length !== ProgressMirror.MAX_TRACKS || carried.some((k) => !/^zz\d+$/.test(k))) fails.push('carried keys: ' + carried.join());
    }
    // A failed write leaves a memory copy in PromoStore; reads still go to
    // localStorage (another tab's write wins), memory only when it throws.
    {
      localStorage.setItem('ghost.progress.mirror.v1', JSON.stringify({ v: 1, ln: 0, tracks: { cpp: { done: [s.cpp[1]], learn: {} } } }));
      g.PromoStore.failed['ghost.progress.mirror.v1'] = true;
      g.PromoStore.mem['ghost.progress.mirror.v1'] = JSON.stringify({ v: 1, ln: 0, tracks: { cpp: { done: [s.cpp[2]], learn: {} } } });
      const r1 = ProgressMirror.read();
      if (!r1.tracks.cpp || r1.tracks.cpp.done.join() !== s.cpp[1]) fails.push('read served the memory copy over localStorage: ' + JSON.stringify(r1.tracks.cpp));
      const real = Storage.prototype.getItem;
      Storage.prototype.getItem = function (k) { if (k === 'ghost.progress.mirror.v1') throw new Error('blocked'); return real.call(this, k); };
      let r2;
      try { r2 = ProgressMirror.read(); } finally { Storage.prototype.getItem = real; }
      if (!r2.tracks.cpp || r2.tracks.cpp.done.join() !== s.cpp[2]) fails.push('memory copy not used when localStorage throws: ' + JSON.stringify(r2.tracks.cpp));
      g.PromoStore.del('ghost.progress.mirror.v1');
    }
    localStorage.setItem('ghost.progress.mirror.v1', '{"v":1,"tracks":{"cpp":{"done":["' + s.cpp[0] + '"],"learn":{}}},"pad":"' + 'x'.repeat(270000) + '"}');
    if (Object.keys(ProgressMirror.read().tracks).length) fails.push('oversize mirror read');
    for (const bad of ['nope', '[]', '{"v":2,"tracks":{}}', '{"v":1,"tracks":[]}']) {
      localStorage.setItem('ghost.progress.mirror.v1', bad);
      if (Object.keys(ProgressMirror.read().tracks).length) fails.push('bad mirror read: ' + bad);
    }
    // A stale tab's ledger write (cpp / cuda items dropped) is filled back by
    // the next ledger write here, before it is saved: c / f survive.
    await t.fresh();
    const s2 = t.seedNewTracks();
    const led = JSON.parse(localStorage.getItem('ghost.learn.v1'));
    Object.keys(led.items).forEach((q) => { if (/^(cpp|cuda)_/.test(q)) delete led.items[q]; });
    localStorage.setItem('ghost.learn.v1', JSON.stringify(led));
    LearnLog.seen(s2.cpp[0]);
    const it = LearnLog.get(s2.cpp[0]);
    if (!it || it.c !== 1 || it.f !== 1 || !it.s) fails.push('seen() after a stale ledger write lost the item: ' + JSON.stringify(it));
    if (!LearnLog.get(s2.cuda) || LearnLog.get(s2.cuda).w !== 1) fails.push('cuda ledger item not filled back');
    await t.fresh();
    return fails;
  }));

  {
    // (a) A v4.2-shaped state over a v4.3.1 one, then a reload: restored.
    const fails = [];
    const seeded = await p8.evaluate(async () => { const t = window.__t; await t.fresh(); return t.seedNewTracks(); });
    await staleWrite(p8);
    await reload8();
    fails.push(...await p8.evaluate((s) => {
      const g = window.__ghost, { app, LearnLog } = g, t = window.__t;
      const out = [];
      if (t.ids('cpp') !== s.cpp.slice().sort().join()) out.push('cpp not restored: ' + t.ids('cpp'));
      if (t.ids('cuda') !== s.cuda) out.push('cuda not restored: ' + t.ids('cuda'));
      if (!g.trackUnlocked(app.state, 'cuda')) out.push('cuda locked after the restore');
      if (t.ids('sql') !== 'sql_intro_01') out.push('the stale writer’s own sql progress not adopted: ' + t.ids('sql'));
      const saved = JSON.parse(localStorage.getItem('ghostTerminal.state'));
      if (!saved.completed.cpp || Object.keys(saved.completed.cpp).length !== s.cpp.length) out.push('restored progress not saved');
      if (!LearnLog.get(s.cpp[0]) || LearnLog.get(s.cpp[0]).c !== 1) out.push('cpp ledger item not restored');
      if (!LearnLog.get(s.cuda) || LearnLog.get(s.cuda).w !== 1) out.push('cuda ledger item not restored');
      return out;
    }, seeded));
    // A stale v4.3.0 tab (opened before the newest cpp clear) saves its own
    // sql clear: cpp key present without that qid, the ledger kept (and its
    // n bumped). The ledger of the same lineage holds the qid with c:1:
    // restored, and the writer's own sql progress is adopted.
    const sorted = seeded.cpp.slice().sort();
    await v430Write(p8, { cpp: { [sorted[0]]: true, [sorted[1]]: true }, cuda: { [seeded.cuda]: true },
                          sql: { sql_intro_01: true, sql_intro_02: true }, ledger: 'keep' });
    await reload8();
    fails.push(...await p8.evaluate((s) => {
      const t = window.__t, out = [];
      if (t.ids('cpp') !== s.cpp.slice().sort().join()) out.push('stale v4.3.0 writer: cpp not restored: ' + t.ids('cpp'));
      if (t.ids('cuda') !== s.cuda) out.push('stale v4.3.0 writer: cuda lost: ' + t.ids('cuda'));
      if (t.ids('sql') !== 'sql_intro_01,sql_intro_02') out.push('stale v4.3.0 writer: its sql not adopted: ' + t.ids('sql'));
      const saved = JSON.parse(localStorage.getItem('ghostTerminal.state'));
      if (Object.keys(saved.completed.cpp || {}).length !== s.cpp.length) out.push('stale v4.3.0 writer: restored cpp not saved');
      const m = window.__ghost.ProgressMirror.read();
      if (!m.tracks.cpp || m.tracks.cpp.done.length !== s.cpp.length) out.push('stale v4.3.0 writer: mirror lost the qid');
      return out;
    }, seeded));
    // The same save, but the ledger is of another lineage (n below the
    // mirror's ln, though its items are intact): no proof, the key stands.
    await p8.evaluate(() => {
      const led = JSON.parse(localStorage.getItem('ghost.learn.v1')); led.n = 0;
      localStorage.setItem('ghost.learn.v1', JSON.stringify(led));
    });
    await v430Write(p8, { cpp: { [sorted[0]]: true, [sorted[1]]: true }, cuda: { [seeded.cuda]: true }, sql: { sql_intro_01: true } });
    await reload8();
    fails.push(...await p8.evaluate((s) => {
      const t = window.__t, out = [];
      const want = s.cpp.slice().sort().slice(0, 2).join();
      if (t.ids('cpp') !== want) out.push('ledger of another lineage: cpp ' + t.ids('cpp') + ' (want ' + want + ')');
      if (t.ids('cuda') !== s.cuda) out.push('ledger of another lineage: cuda lost: ' + t.ids('cuda'));
      const m = window.__ghost.ProgressMirror.read();
      if (!m.tracks.cpp || m.tracks.cpp.done.join() !== want) out.push('ledger of another lineage: mirror did not follow the key: ' + JSON.stringify(m.tracks.cpp && m.tracks.cpp.done));
      return out;
    }, seeded));
    report('v4.3.1 E1-9 (a): a v4.2-shaped state and a stale v4.3.0-shaped state (ledger proves the work) are restored on reload; without ledger proof a present key stands', fails);
  }

  {
    // (b) reset, then the same stale write and a reload: nothing comes back.
    const fails = [];
    await p8.evaluate(async () => {
      const t = window.__t, { app } = window.__ghost;
      await t.fresh(); t.seedNewTracks();
      await t.typeLine(app, 'reset'); await t.typeLine(app, 'yes');
    });
    fails.push(...await p8.evaluate(() => localStorage.getItem('ghost.progress.mirror.v1') !== null ? ['mirror not cleared by reset'] : []));
    await staleWrite(p8);
    await reload8();
    fails.push(...await p8.evaluate(() => {
      const t = window.__t, out = [];
      if (t.ids('cpp') || t.ids('cuda')) out.push('progress came back after reset: ' + t.ids('cpp') + ' | ' + t.ids('cuda'));
      const led = window.__ghost.LearnLog.read();
      if (Object.keys(led.items).some((q) => /^(cpp|cuda)_/.test(q))) out.push('ledger items came back after reset');
      return out;
    }));
    report('v4.3.1 E1-9 (b): after reset, a stale write and a reload bring nothing back', fails);
  }

  {
    // (c) import without cpp progress: GT1 code, JSON, and the legacy
    // 47-character code (which keeps this device's cpp / cuda but clears
    // the ledger). A stale write and a reload afterwards change none of it.
    const fails = [];
    const V42 = 'GT1-AQRiTwDIQAAAAAAAP_AAAAAAAAAAAAAABgAAAAAAAJ57gSw';
    for (const kind of ['code', 'json', 'legacy']) {
      const s = await p8.evaluate(async ({ kind, V42 }) => {
        const t = window.__t, g = window.__ghost, { app } = g;
        await t.fresh();
        app.state.markComplete('sql', 'sql_intro_01');
        const code = app.state.exportCode();
        const json = app.state.exportJson();
        const s = t.seedNewTracks();
        await t.typeLine(app, 'import ' + (kind === 'code' ? code : kind === 'json' ? json : V42));
        return { s, cpp: t.ids('cpp'), cuda: t.ids('cuda') };
      }, { kind, V42 });
      const want = kind === 'legacy' ? { cpp: s.s.cpp.slice().sort().join(), cuda: s.s.cuda } : { cpp: '', cuda: '' };
      if (s.cpp !== want.cpp || s.cuda !== want.cuda) { fails.push(kind + ': import result cpp ' + s.cpp + ' cuda ' + s.cuda); continue; }
      await staleWrite(p8, 'after ' + kind);
      await reload8();
      fails.push(...await p8.evaluate(({ kind, want }) => {
        const t = window.__t, out = [];
        if (t.ids('cpp') !== want.cpp) out.push(kind + ': cpp after reload ' + t.ids('cpp'));
        if (t.ids('cuda') !== want.cuda) out.push(kind + ': cuda after reload ' + t.ids('cuda'));
        const led = window.__ghost.LearnLog.read();
        if (Object.keys(led.items).some((q) => /^(cpp|cuda)_/.test(q))) out.push(kind + ': ledger items came back after import');
        return out;
      }, { kind, want }));
    }
    report('v4.3.1 E1-9 (c): after an import without cpp progress (GT1, JSON) cpp does not come back; a legacy code keeps it and drops the ledger', fails);
  }

  {
    // (d) A v4.3.0-shaped reset (state first, then LearnLog.clear(), then the
    // reset activity) and a v4.3.0-shaped import (the imported state, then
    // LearnLog.clear()), mirror untouched. Then that tab goes on and its new
    // ledger's n grows past the mirror's ln; there the learner has opened
    // and missed a removed cpp qid again (an item without c:1, which proves
    // nothing). Nothing comes back: no completion, no old ledger item (also
    // not on a second reload, and not after a stale v4.2 write).
    const fails = [];
    for (const kind of ['reset', 'import']) {
      const s = await p8.evaluate(async () => { const t = window.__t; await t.fresh(); return t.seedNewTracks(); });
      const ln = await p8.evaluate(() => window.__ghost.ProgressMirror.read().ln);
      if (!ln) fails.push(kind + ': setup: mirror ln is 0');
      const keep = s.cpp.slice().sort()[0], again = s.cpp.slice().sort()[1];
      await v430Write(p8, kind === 'reset' ? { ledger: 'clear', reset: true }
                                           : { cpp: { [keep]: true }, sql: { sql_intro_03: true }, ledger: 'clear', detail: 'imported' });
      await p8.evaluate(({ ln, again }) => localStorage.setItem('ghost.learn.v1', JSON.stringify({ v: 1, n: ln + 4,
        items: { sql_intro_01: { a: 1, w: 0, s: Date.now(), h: 0, rv: 0, ra: 0, rw: 0, f: 1, c: 1 },
                 [again]: { a: 1, w: 1, s: Date.now(), h: 0, rv: 0, ra: 0, rw: 0, f: 0 } } })), { ln, again });
      const want = kind === 'reset' ? { cpp: '', sql: '' } : { cpp: keep, sql: 'sql_intro_03' };
      const check = (label) => p8.evaluate(({ kind, want, label, again }) => {
        const t = window.__t, g = window.__ghost, out = [];
        if (t.ids('cpp') !== want.cpp || t.ids('cuda')) out.push(kind + ' ' + label + ': cpp ' + t.ids('cpp') + ' cuda ' + t.ids('cuda'));
        if (t.ids('sql') !== want.sql) out.push(kind + ' ' + label + ': sql ' + t.ids('sql'));
        const saved = JSON.parse(localStorage.getItem('ghostTerminal.state'));
        if (Object.keys(saved.completed.cpp || {}).sort().join() !== want.cpp) out.push(kind + ' ' + label + ': saved cpp ' + Object.keys(saved.completed.cpp || {}).join());
        const led = g.LearnLog.read();
        const back = Object.keys(led.items).filter((q) => /^(cpp|cuda)_/.test(q) && q !== again);
        if (back.length) out.push(kind + ' ' + label + ': old ledger items came back: ' + back.join());
        if (led.items[again] && led.items[again].c === 1) out.push(kind + ' ' + label + ': the old c:1 came back on ' + again);
        const m = g.ProgressMirror.read();
        if ((m.tracks.cpp ? m.tracks.cpp.done.join() : '') !== want.cpp) out.push(kind + ' ' + label + ': mirror cpp ' + JSON.stringify(m.tracks.cpp));
        const ml = Object.keys(m.tracks).filter((k) => g.MIRROR_TRACKS.includes(k)).flatMap((k) => Object.keys(m.tracks[k].learn)).filter((q) => q !== again);
        if (ml.length) out.push(kind + ' ' + label + ': mirror kept old ledger items: ' + ml.join());
        return out;
      }, { kind, want, label, again });
      await reload8();
      fails.push(...await check('reload'));
      await reload8();
      fails.push(...await check('second reload'));
      await staleWrite(p8, 'after v4.3.0 ' + kind);
      await reload8();
      fails.push(...(await check('stale v4.2 write')).filter((f) => !/: sql /.test(f)));
    }
    report('v4.3.1 E1-9 (d): a v4.3.0-shaped reset or import (ledger cleared) is never undone, and no old ledger item returns once a new ledger passes ln', fails);
  }

  {
    // (e) A corrupt state at boot (rejected shape, unparseable, a null track
    // value) is replaced by defaults; the mirror puts C++ / CUDA back and the
    // result is saved. The ledger has lost the cpp / cuda items too (a v4.2
    // ledger write), so only the missing-key rule can restore: a rejected
    // value that still counted as "knew the track" would lose the progress.
    const fails = [];
    for (const bad of ['{"version":4,"completed":{"cpp":{},"cuda":{}}}', 'nope{',
                       '{"version":4,"completed":{"cpp":null,"cuda":null},"activity":[]}']) {
      const s = await p8.evaluate(async () => { const t = window.__t; await t.fresh(); return t.seedNewTracks(); });
      await p8.evaluate((bad) => {
        const led = JSON.parse(localStorage.getItem('ghost.learn.v1'));
        Object.keys(led.items).forEach((q) => { if (/^(cpp|cuda)_/.test(q)) delete led.items[q]; });
        led.n = (led.n || 0) + 1;
        localStorage.setItem('ghost.learn.v1', JSON.stringify(led));
        localStorage.setItem('ghostTerminal.state', bad);
      }, bad);
      await reload8();
      fails.push(...await p8.evaluate(({ s, bad }) => {
        const t = window.__t, out = [];
        if (t.ids('cpp') !== s.cpp.slice().sort().join() || t.ids('cuda') !== s.cuda) out.push(bad + ': not restored: ' + t.ids('cpp') + ' | ' + t.ids('cuda'));
        let saved = null; try { saved = JSON.parse(localStorage.getItem('ghostTerminal.state')); } catch (_) {}
        if (!saved || Object.keys((saved.completed || {}).cpp || {}).length !== s.cpp.length) out.push(bad + ': restored progress not saved');
        const m = window.__ghost.ProgressMirror.read();
        if (!m.tracks.cpp || m.tracks.cpp.done.length !== s.cpp.length) out.push(bad + ': mirror wiped');
        return out;
      }, { s, bad }));
    }
    report('v4.3.1 E1-9 (e): a corrupt state at boot does not wipe the mirror; C++ / CUDA progress is restored', fails);
  }

  // ---- E1-5 storage event
  {
    const fails = [];
    const p8b = await ctx8.newPage();
    await p8b.goto(new URL('favicon.svg', pageUrl).href, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const before = await p8.evaluate(async () => {
      const t = window.__t, g = window.__ghost, { app } = g;
      await t.fresh();
      const s = t.seedNewTracks();
      await t.typeLine(app, 'start cpp');
      app.inputBuffer = 'int bay = '; app.cursorPos = 4; app.redrawInput();
      window.__srMsgs = t.liveLog();
      return { s, q: app.currentQ && app.currentQ.id, buf: app.inputBuffer, pos: app.cursorPos, track: app.state.getActiveTrack() };
    });
    if (before.track !== 'cpp' || !before.q) fails.push('setup: not on a cpp question');
    // A stale v4.2 tab writes (ledger, then progress).
    await staleWrite(p8b, 'stale tab');
    try {
      await p8.waitForFunction(() => window.__ghost.app.state.isComplete('sql', 'sql_intro_01'), { timeout: 5000 });
    } catch (_) { fails.push('storage event: state not reloaded'); }
    // The state is adopted at once; the mirror merge runs once the writes
    // settle (STORAGE_SETTLE_MS).
    await p8.waitForTimeout(500);
    fails.push(...await p8.evaluate((b) => {
      const g = window.__ghost, { app, LearnLog } = g, t = window.__t, out = [];
      if (t.ids('cpp') !== b.s.cpp.slice().sort().join()) out.push('cpp not merged back: ' + t.ids('cpp'));
      if (t.ids('cuda') !== b.s.cuda) out.push('cuda not merged back: ' + t.ids('cuda'));
      const saved = JSON.parse(localStorage.getItem('ghostTerminal.state'));
      if (!saved.completed.cpp || Object.keys(saved.completed.cpp).length !== b.s.cpp.length) out.push('merged state not saved');
      if (!LearnLog.get(b.s.cpp[0]) || LearnLog.get(b.s.cpp[0]).c !== 1) out.push('ledger item not merged back');
      if (app.mode !== 'TRACK' || app.state.getActiveTrack() !== 'cpp') out.push('active track changed: ' + app.state.getActiveTrack());
      if (!app.currentQ || app.currentQ.id !== b.q) out.push('current question changed');
      if (app.inputBuffer !== b.buf || app.cursorPos !== b.pos) out.push('input line disturbed: ' + JSON.stringify(app.inputBuffer) + ' @' + app.cursorPos);
      if (!/stale tab/.test(document.getElementById('activity-panel').textContent || '')) out.push('activity rail not refreshed');
      if (window.__srMsgs.msgs.length) out.push('storage sync announced: ' + JSON.stringify(window.__srMsgs.msgs));
      return out;
    }, before));
    // The answer still grades in this tab.
    fails.push(...await p8.evaluate(async () => {
      const { app } = window.__ghost, t = window.__t, out = [];
      const q = app.currentQ, key = q.assertion.structure;
      app.inputBuffer = key; app.cursorPos = key.length; app.redrawInput();
      await app.doSubmit(); await t.idle(app);
      if (!app.state.isComplete('cpp', q.id)) out.push('submit after the sync did not grade: ' + q.id);
      return out;
    }));
    // A ledger-only stale write (a v4.2 hint) is filled back.
    await p8b.evaluate(() => {
      const led = JSON.parse(localStorage.getItem('ghost.learn.v1'));
      Object.keys(led.items).forEach((q) => { if (/^(cpp|cuda)_/.test(q)) delete led.items[q]; });
      localStorage.setItem('ghost.learn.v1', JSON.stringify(led));
    });
    // Let the write reach this page and settle, then check the fill-back
    // (c / f kept), so the check cannot pass on the value from before it.
    await p8.waitForTimeout(500);
    try {
      await p8.waitForFunction((q) => { const l = localStorage.getItem('ghost.learn.v1'); const it = l && JSON.parse(l).items[q]; return !!(it && it.c === 1); }, before.s.cpp[0], { timeout: 5000 });
    } catch (_) { fails.push('ledger-only stale write not filled back'); }
    // A stale v4.3.0 tab (opened before this tab's cpp work) saves: cpp key
    // present but without this tab's newest clears, ledger kept. Merged back
    // once the writes settle, and saved.
    {
      const mine = await p8.evaluate(() => window.__t.ids('cpp'));
      const older = mine.split(',').slice(0, 1);
      await v430Write(p8b, { cpp: Object.fromEntries(older.map((q) => [q, true])), cuda: { [before.s.cuda]: true },
                             sql: { sql_intro_01: true, sql_intro_04: true }, ledger: 'keep', detail: 'v4.3.0 stale tab' });
      try {
        await p8.waitForFunction(() => window.__ghost.app.state.isComplete('sql', 'sql_intro_04'), { timeout: 5000 });
      } catch (_) { fails.push('stale v4.3.0 write: state not reloaded'); }
      await p8.waitForTimeout(500);
      fails.push(...await p8.evaluate((mine) => {
        const t = window.__t, { app } = window.__ghost, out = [];
        if (t.ids('cpp') !== mine) {
          const g = window.__ghost, m = g.ProgressMirror.read(), led = JSON.parse(localStorage.getItem('ghost.learn.v1') || 'null');
          out.push('stale v4.3.0 write: cpp not merged back: ' + t.ids('cpp') + ' (want ' + mine + '); mirror ln ' + m.ln + ' done ' + (m.tracks.cpp ? m.tracks.cpp.done.join() : '-')
                   + '; ledger n ' + (led && led.n) + ' c ' + (led ? Object.keys(led.items).filter((q) => led.items[q].c === 1).join() : '-'));
        }
        const saved = JSON.parse(localStorage.getItem('ghostTerminal.state'));
        if (Object.keys(saved.completed.cpp || {}).sort().join() !== mine) out.push('stale v4.3.0 write: merged cpp not saved: ' + Object.keys(saved.completed.cpp || {}).join());
        if (app.state.getActiveTrack() !== 'cpp' || app.mode !== 'TRACK') out.push('stale v4.3.0 write: this tab left its track');
        return out;
      }, mine));
    }
    // A v4.3.0 tab's reset: state first, then LearnLog.clear(), then the
    // reset activity; the mirror is left as it is. Adopted, not undone, in
    // memory and in storage.
    await v430Write(p8b, { ledger: 'clear', reset: true });
    try {
      await p8.waitForFunction(() => !window.__ghost.app.state.isComplete('sql', 'sql_intro_01'), { timeout: 5000 });
    } catch (_) { fails.push('v4.3.0 reset in another tab not adopted'); }
    await p8.waitForTimeout(500);
    fails.push(...await p8.evaluate(() => {
      const t = window.__t, g = window.__ghost, { app } = g, out = [];
      if (t.ids('cpp') || t.ids('cuda')) out.push('a v4.3.0 tab’s reset was undone: ' + t.ids('cpp') + ' | ' + t.ids('cuda'));
      const saved = JSON.parse(localStorage.getItem('ghostTerminal.state'));
      if (Object.keys(saved.completed.cpp || {}).length || Object.keys(saved.completed.cuda || {}).length) out.push('a v4.3.0 tab’s reset was undone in storage');
      if (localStorage.getItem('ghost.learn.v1') !== null) out.push('ledger written back after a v4.3.0 reset');
      const m = g.ProgressMirror.read();
      if (Object.keys(m.tracks).some((k) => g.MIRROR_TRACKS.includes(k))) out.push('mirror kept progress after a v4.3.0 reset: ' + JSON.stringify(m.tracks));
      if (app.state.getActiveTrack() !== 'cpp' || app.mode !== 'TRACK') out.push('this tab left its track');
      return out;
    }));
    // Progress again in this tab, then a v4.3.1 tab's reset (every key
    // present, mirror cleared first): adopted, not undone.
    await p8.evaluate(() => { window.__t.seedNewTracks(); window.__ghost.app.state.markComplete('sql', 'sql_intro_01'); });
    await p8b.evaluate(() => {
      localStorage.removeItem('ghost.progress.mirror.v1');
      localStorage.setItem('ghostTerminal.state', JSON.stringify({ version: 4, activeTrack: null,
        completed: { python: {}, sql: {}, javascript: {}, rust: {}, cpp: {}, cuda: {} }, activity: [], stats: { attempts: 0, correct: 0, streak: 0 } }));
      localStorage.removeItem('ghost.learn.v1');
    });
    try {
      await p8.waitForFunction(() => !window.__ghost.app.state.isComplete('sql', 'sql_intro_01'), { timeout: 5000 });
    } catch (_) { fails.push('reset in another tab not adopted'); }
    await p8.waitForTimeout(150);
    fails.push(...await p8.evaluate(() => {
      const t = window.__t, { app } = window.__ghost, out = [];
      if (t.ids('cpp') || t.ids('cuda')) out.push('another tab’s reset was undone: ' + t.ids('cpp') + ' | ' + t.ids('cuda'));
      if (app.state.getActiveTrack() !== 'cpp' || app.mode !== 'TRACK') out.push('this tab left its track');
      return out;
    }));
    // An unreadable value is ignored.
    await p8b.evaluate(() => localStorage.setItem('ghostTerminal.state', '{"version":4}'));
    await p8.waitForTimeout(300);
    fails.push(...await p8.evaluate(() => (window.__ghost.app.state.state.completed && window.__ghost.app.state.state.completed.cpp) ? [] : ['an unreadable write broke this tab’s state']));
    await p8.evaluate(async () => { window.__srMsgs.stop(); await window.__t.fresh(); });
    await p8b.close();
    report('v4.3.1 E1-5: a storage write from another tab reloads progress, merges the mirror (stale v4.2 writer), keeps the input line; a reset there is adopted', fails);
  }

  // ---- E1-5 storage event: this tab saves before the settle
  {
    // A stale v4.2 write (no cpp / cuda keys, ledger without their items)
    // arrives, and this tab saves right after it (exit, start, an activity
    // line), before the settle merge. The missing-key restore runs at once,
    // so that save keeps C++ / CUDA and the settle sees no shrink.
    const fails = [];
    const p8c = await ctx8.newPage();
    await p8c.goto(new URL('favicon.svg', pageUrl).href, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const s = await p8.evaluate(async () => {
      const t = window.__t; await t.fresh();
      const s = t.seedNewTracks();
      window.addEventListener('storage', function h(e) {
        if (e.key !== 'ghostTerminal.state') return;
        window.removeEventListener('storage', h);
        window.__ghost.app.state.save();
      });
      return s;
    });
    await staleWrite(p8c, 'stale tab, early save');
    try {
      await p8.waitForFunction(() => window.__ghost.app.state.isComplete('sql', 'sql_intro_01'), { timeout: 5000 });
    } catch (_) { fails.push('state not reloaded'); }
    await p8.waitForTimeout(600);
    fails.push(...await p8.evaluate((s) => {
      const t = window.__t, g = window.__ghost, out = [];
      const want = s.cpp.slice().sort().join();
      if (t.ids('cpp') !== want || t.ids('cuda') !== s.cuda) out.push('in memory: ' + t.ids('cpp') + ' | ' + t.ids('cuda'));
      const saved = JSON.parse(localStorage.getItem('ghostTerminal.state'));
      if (Object.keys(saved.completed.cpp || {}).sort().join() !== want || !(saved.completed.cuda || {})[s.cuda]) out.push('in storage: ' + JSON.stringify(saved.completed.cpp) + ' | ' + JSON.stringify(saved.completed.cuda));
      const m = g.ProgressMirror.read();
      if (!m.tracks.cpp || m.tracks.cpp.done.join() !== want || !m.tracks.cuda) out.push('mirror: ' + JSON.stringify(m.tracks));
      if (!g.LearnLog.get(s.cpp[0]) || g.LearnLog.get(s.cpp[0]).c !== 1) out.push('ledger item not filled back');
      return out;
    }, s));
    await p8.evaluate(async () => { await window.__t.fresh(); });
    await p8c.close();
    report('v4.3.1 E1-5: a save in this tab right after a stale v4.2 write (before the settle) keeps C++ / CUDA', fails);
  }

  // ---- E1-5 controllerchange
  {
    const fails = [];
    if (!first8.reg || !first8.ctl) fails.push('setup: the first load never got a controller: ' + JSON.stringify(first8));
    if (!first8.hidden) fails.push('banner shown on first install (controllerchange from no controller)');
    await reload8();
    // Page and worker are the same build: a controllerchange shows nothing.
    fails.push(...await p8.evaluate(async () => {
      const out = [];
      const ban = document.getElementById('update-banner');
      if (!navigator.serviceWorker.controller) out.push('setup: reloaded page not controlled');
      if (!ban.hidden) out.push('banner shown on a plain reload');
      navigator.serviceWorker.dispatchEvent(new Event('controllerchange'));
      await new Promise((r) => setTimeout(r, 300));
      if (!ban.hidden) out.push('banner shown although the worker serves this build');
      return out;
    }));
    // A worker with another script URL (another release's asset hashes)
    // takes over this controlled page: the banner shows.
    fails.push(...await p8.evaluate(async () => {
      const out = [];
      const ban = document.getElementById('update-banner');
      window.__noReload = 1;
      const live = document.getElementById('sr-live'); const msgs = [];
      const mo = new MutationObserver(() => { if (live.textContent) msgs.push(live.textContent); });
      mo.observe(live, { childList: true, characterData: true, subtree: true });
      const focusBefore = document.activeElement;
      const own = navigator.serviceWorker.controller.scriptURL;
      window.__ownSw = own;
      await navigator.serviceWorker.register(own + '&probe=1');
      const t0 = performance.now();
      while (!/probe=1/.test((navigator.serviceWorker.controller || {}).scriptURL || '') && performance.now() - t0 < 15000) await new Promise((r) => setTimeout(r, 50));
      if (!/probe=1/.test((navigator.serviceWorker.controller || {}).scriptURL || '')) { out.push('setup: probe worker never took over'); mo.disconnect(); return out; }
      // Another script URL and a new cache, but the page in it is this build: no banner.
      await new Promise((r) => setTimeout(r, 400));
      if (!ban.hidden || msgs.length) out.push('banner shown although the new worker holds this very page');
      // A release: a newer cache with an index.html of another build (its CSP hash differs).
      const url = new URL('index.html', location.href).href;
      const page = (await (await fetch(url)).text()).replace(/'sha256-[A-Za-z0-9+/=]+'/, "'sha256-AAAAotherbuildAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA='");
      await (await caches.open('ghost-training-zz-release')).put(url, new Response(page, { headers: { 'Content-Type': 'text/html' } }));
      navigator.serviceWorker.dispatchEvent(new Event('controllerchange'));
      const t1 = performance.now();
      while (ban.hidden && performance.now() - t1 < 3000) await new Promise((r) => setTimeout(r, 30));
      if (ban.hidden || !ban.getClientRects().length) out.push('banner not shown after another build took over');
      if (!/new version/i.test(ban.textContent || '')) out.push('banner text: ' + ban.textContent);
      if (msgs.length !== 1 || !/new version/i.test(msgs[0])) out.push('sr-live: ' + JSON.stringify(msgs));
      if (document.activeElement !== focusBefore) out.push('banner stole focus');
      const go = document.getElementById('update-reload'), no = document.getElementById('update-dismiss');
      for (const b of [go, no]) if (!b || b.disabled || b.tabIndex < 0 || !b.getClientRects().length || b.tagName !== 'BUTTON') out.push('banner button not keyboard reachable: ' + (b && b.id));
      if (ban.querySelector('[onclick]')) out.push('inline handler');
      // Tab order: the banner's buttons come before the header controls.
      const order = Array.from(document.querySelectorAll('button'));
      if (order.indexOf(go) > order.indexOf(document.getElementById('btn-palette'))) out.push('banner after the header in tab order');
      // A second change while it is up does not announce again.
      navigator.serviceWorker.dispatchEvent(new Event('controllerchange'));
      await new Promise((r) => setTimeout(r, 300));
      if (msgs.length !== 1) out.push('second controllerchange announced again');
      if (window.__noReload !== 1) out.push('page reloaded by itself');
      // Esc on the banner dismisses it.
      go.focus();
      go.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      if (!ban.hidden) out.push('Escape did not dismiss');
      // Show again, dismiss with the button.
      navigator.serviceWorker.dispatchEvent(new Event('controllerchange'));
      await new Promise((r) => setTimeout(r, 300));
      if (ban.hidden) out.push('banner not shown the second time');
      no.click();
      if (!ban.hidden) out.push('Dismiss did not hide the banner');
      await caches.delete('ghost-training-zz-release');
      mo.disconnect();
      return out;
    }));
    // The returning-visit case: this page loads under the probe worker (an
    // "old" controller), and its own register() swaps its own worker in.
    // The page is already that build: no banner.
    await reload8();
    fails.push(...await p8.evaluate(async () => {
      const out = [];
      const ban = document.getElementById('update-banner');
      const t0 = performance.now();
      while (/probe=1/.test((navigator.serviceWorker.controller || {}).scriptURL || '') && performance.now() - t0 < 15000) await new Promise((r) => setTimeout(r, 50));
      if (/probe=1/.test((navigator.serviceWorker.controller || {}).scriptURL || '')) { out.push('setup: own worker never took over again'); return out; }
      await new Promise((r) => setTimeout(r, 400));
      if (!ban.hidden) out.push('banner shown on a page that is already the new build');
      // Same worker URL, but the precached index.html is another build (a
      // template-only release): the banner shows.
      const url = new URL('index.html', location.href).href;
      const res = await caches.match(url);
      if (!res) { out.push('setup: no precached index.html'); return out; }
      const html = (await res.text()).replace(/'sha256-[A-Za-z0-9+/=]+'/, "'sha256-AAAAotherbuildAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA='");
      const names = await caches.keys();
      for (const n of names) { const c = await caches.open(n); if (await c.match(url)) await c.put(url, new Response(html, { headers: { 'Content-Type': 'text/html' } })); }
      window.__noReload = 1;
      navigator.serviceWorker.dispatchEvent(new Event('controllerchange'));
      const t1 = performance.now();
      while (ban.hidden && performance.now() - t1 < 3000) await new Promise((r) => setTimeout(r, 30));
      if (ban.hidden) out.push('banner not shown when the precached page is another build');
      return out;
    }));
    if (await p8.evaluate(() => !document.getElementById('update-banner').hidden)) {
      await Promise.all([p8.waitForEvent('load', { timeout: 20000 }).catch(() => null), p8.click('#update-reload', { timeout: 5000 })]);
      await ready8();
      if (await p8.evaluate(() => window.__noReload === 1)) fails.push('Reload button did not reload');
    } else fails.push('Reload not checked: the banner is not up');
    report('v4.3.1 E1-5: reload banner only when a prior controller is replaced by another build (not first install, not a page already current); announced once, keyboard reachable, Reload / Dismiss / Esc, no auto-reload', fails);
  }

  // ---- E1-5 banner after a hard reload: the page is not controlled (the
  // reload bypassed the worker) but the registration has an active worker.
  // Another build's worker taking over still shows the banner. Own context,
  // so the probe worker does not leak into later checks.
  {
    const fails = [];
    const ctx9 = await newContext({ viewport: { width: 1280, height: 800 } });
    await ctx9.addInitScript(() => { try { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.motion', 'off'); } catch (_) {} });
    const p9 = await ctx9.newPage();
    const p9Errors = [];
    p9.on('pageerror', (e) => p9Errors.push(e.message));
    const ready9 = () => p9.waitForFunction(() => window.__ghost && window.__ghost.app, { timeout: 30000 });
    try {
      await p9.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await ready9();
      await p9.waitForFunction(() => !!navigator.serviceWorker.controller, { timeout: 15000 });
      const cdp = await ctx9.newCDPSession(p9);
      await Promise.all([p9.waitForEvent('load', { timeout: 30000 }), cdp.send('Page.reload', { ignoreCache: true })]);
      await ready9();
      fails.push(...await p9.evaluate(async () => {
        const out = [];
        const ban = document.getElementById('update-banner');
        if (navigator.serviceWorker.controller) out.push('setup: hard-reloaded page is controlled');
        const reg = await navigator.serviceWorker.getRegistration();
        if (!reg || !reg.active) { out.push('setup: no active registration'); return out; }
        await new Promise((r) => setTimeout(r, 300));
        if (!ban.hidden) out.push('banner shown on a hard reload');
        // The release: the newest cache holds an index.html with another CSP hash.
        const keys = caches.keys.bind(caches), open = caches.open.bind(caches), url = new URL('index.html', location.href).href;
        const page = (await (await fetch(url)).text()).replace(/'sha256-[A-Za-z0-9+/=]+'/, "'sha256-AAAAotherbuildAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA='");
        caches.keys = async () => [...await keys(), 'ghost-training-zz-release'];
        caches.open = async (n) => n === 'ghost-training-zz-release' ? { match: async () => new Response(page) } : open(n);
        await navigator.serviceWorker.register(reg.active.scriptURL + '&probe=1');
        const t0 = performance.now();
        while (!/probe=1/.test((navigator.serviceWorker.controller || {}).scriptURL || '') && performance.now() - t0 < 15000) await new Promise((r) => setTimeout(r, 50));
        if (!/probe=1/.test((navigator.serviceWorker.controller || {}).scriptURL || '')) { out.push('setup: probe worker never took over'); return out; }
        const t1 = performance.now();
        while (ban.hidden && performance.now() - t1 < 3000) await new Promise((r) => setTimeout(r, 30));
        if (ban.hidden) out.push('banner not shown after a hard reload when another build took over');
        return out;
      }));
    } catch (e) { fails.push('hard reload case: ' + e.message); }
    p9Errors.forEach((e) => fails.push('pageerror: ' + e));
    await ctx9.close();
    report('v4.3.1 E1-5: after a hard reload (uncontrolled page, active registration) another build taking over still shows the banner', fails);
  }

  report('v4.3.1 page: no CSP violations, no page errors', await p8.evaluate(() => window.__cspViolations.slice()).then((v) => {
    const fails = v.map((x) => 'CSP: ' + x);
    p8Errors.forEach((e) => fails.push('pageerror: ' + e));
    return fails;
  }));
  // ---- v4.5 (HIP-SPEC H10, R1-R3, 7.6; lane A3): the writer marker and
  // the hip mirror. What a v4.4.0 tab writes: seven track keys (its `hip` map
  // stale), no `tracks` marker, and a ledger that dropped every hip_* item
  // with n + 1 (ledger 'keep'); 'clear' is its reset or import (state first,
  // then the ledger removed); 'new' is its first ledger write after that
  // (n = 1). v4.3.0's writer (v430Write) has no hip key at all.
  const v44Write = (pg, o) => pg.evaluate((o) => {
    const st = { version: 4, activeTrack: null,
                 completed: { python: {}, sql: o.sql || {}, javascript: {}, rust: {}, cpp: o.cpp || {}, cuda: o.cuda || {}, hip: o.hip || {} },
                 activity: o.reset ? [] : [{ ts: Date.now(), type: 'correct', detail: o.detail || 'v4.4 tab' }],
                 stats: { attempts: 3, correct: 1, streak: 0 } };
    if (o.ledger === 'keep') {
      let led = null; try { led = JSON.parse(localStorage.getItem('ghost.learn.v1')); } catch (_) {}
      if (led && led.items) {
        Object.keys(led.items).forEach((q) => { if (/^hip_/.test(q)) delete led.items[q]; });
        led.n = (led.n || 0) + 1;
        localStorage.setItem('ghost.learn.v1', JSON.stringify(led));
      }
    }
    if (o.ledger === 'new') localStorage.setItem('ghost.learn.v1', JSON.stringify({ v: 1, n: 1, items: {} }));
    localStorage.setItem('ghostTerminal.state', JSON.stringify(st));
    if (o.ledger === 'clear') {
      localStorage.removeItem('ghost.learn.v1');
      if (o.reset) { st.activity = [{ ts: Date.now(), type: 'reset', detail: 'progress wiped' }]; localStorage.setItem('ghostTerminal.state', JSON.stringify(st)); }
    }
  }, o);
  report('v4.5 R1/R2: MIRROR_TRACKS is cpp, cuda, hip; every save writes the `tracks` marker (TRACKS); export leaves it out; a junk marker reads as an old writer', await p8.evaluate(async () => {
    const g = window.__ghost, { app, ProgressMirror } = g, t = window.__t;
    const fails = [];
    await t.fresh();
    app.state.save();
    const saved = JSON.parse(localStorage.getItem('ghostTerminal.state'));
    if (JSON.stringify(saved.tracks) !== JSON.stringify(g.TRACKS)) fails.push('saved marker ' + JSON.stringify(saved.tracks));
    if ('tracks' in app.state.state) fails.push('marker kept in memory');
    let exp = null;
    try { exp = JSON.parse(app.state.exportJson()); } catch (_) {}
    if (exp && 'tracks' in exp) fails.push('export carries the marker');
    // Reset (and boot defaults) rewrite it.
    app.state.resetAll();
    if (!Array.isArray(JSON.parse(localStorage.getItem('ghostTerminal.state')).tracks)) fails.push('reset save lacks the marker');
    const base = { version: 4, completed: {}, activity: [] };
    const W = (tr) => JSON.stringify(Object.assign({}, base, tr === undefined ? {} : { tracks: tr }));
    const cases = [[undefined, null], ['hip', null], [[], null], [['python', 1], null], [['python', 'Bad Track'], null],
      [Array.from({ length: 40 }, (_, i) => 't' + i), null], [g.TRACKS, g.TRACKS]];
    cases.forEach(([tr, want]) => {
      const got = ProgressMirror.writerTracks(W(tr));
      if (JSON.stringify(got) !== JSON.stringify(want)) fails.push('writerTracks(' + JSON.stringify(tr) + ') ' + JSON.stringify(got));
    });
    if (g.MIRROR_TRACKS.join() !== 'cpp,cuda,hip') fails.push('MIRROR_TRACKS ' + g.MIRROR_TRACKS.join());
    if (ProgressMirror.writerTracks('{not json') !== null || ProgressMirror.writerTracks(null) !== null) fails.push('writerTracks on junk text');
    if (ProgressMirror.unknownTracks(W(undefined)).join() !== 'hip') fails.push('unknownTracks without a marker ' + ProgressMirror.unknownTracks(W(undefined)));
    if (ProgressMirror.unknownTracks(W(g.TRACKS)).length) fails.push('unknownTracks with a v4.5 marker');
    if (ProgressMirror.unknownTracks(W(g.TRACKS.slice(0, 6))).join() !== 'hip') fails.push('unknownTracks with a six-track marker');
    // The loaded state never keeps the marker (a fixed shape).
    localStorage.setItem('ghostTerminal.state', JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('ghostTerminal.state')), { tracks: ['x'] })));
    if (app.state.reloadFromStorage() === false || 'tracks' in app.state.state) fails.push('reload kept the marker');
    await t.fresh();
    return fails;
  }));
  {
    const fails = [];
    const limitFails = [];
    let note = '';
    const hip = await p8.evaluate(() => {
      const Q = window.__ghost.QUESTIONS.hip || {};
      return ['introductory', 'amateur', 'intermediate', 'experienced', 'master'].flatMap((ti) => (Q[ti] || []).map((q) => q.id));
    });
    if (hip.length < 2) note = 'needs hip questions';
    else {
      // Seed: C++ / CUDA (a sticky CUDA item) and two HIP items with ledger
      // items, all mirrored.
      const seed = () => p8.evaluate(async (hip) => {
        const t = window.__t, g = window.__ghost, { app, LearnLog } = g;
        await t.fresh();
        const s = t.seedNewTracks();
        hip.slice(0, 2).forEach((id) => { LearnLog.grade(id, true); app.state.markComplete('hip', id); });
        return s;
      }, hip);
      const state8 = (label) => p8.evaluate(({ hip, label }) => {
        const g = window.__ghost, { app, LearnLog, ProgressMirror } = g;
        const m = ProgressMirror.read();
        return { label, hip: Object.keys(app.state.state.completed.hip || {}).sort().join(), led: hip.slice(0, 2).map((q) => !!LearnLog.get(q)),
                 mirror: ((m.tracks.hip || {}).done || []).join(), cpp: Object.keys(app.state.state.completed.cpp || {}).length };
      }, { hip, label });
      const want2 = hip.slice(0, 2).sort().join();
      // (a) A stale v4.4 tab saves over HIP work (hip map stale, ledger items
      // dropped, n + 1): boot puts HIP completions and ledger items back.
      let s = await seed();
      await v44Write(p8, { cpp: Object.fromEntries(s.cpp.map((q) => [q, true])), cuda: { [s.cuda]: true }, hip: { [hip[0]]: true }, ledger: 'keep' });
      await reload8();
      let r = await state8('v44Write');
      if (r.hip !== want2 || r.led.includes(false)) fails.push('v4.4 stale write: HIP not restored ' + JSON.stringify(r));
      // The restored state was saved with this build's marker.
      const mk = await p8.evaluate(() => JSON.parse(localStorage.getItem('ghostTerminal.state')).tracks);
      if (!Array.isArray(mk) || !mk.includes('hip')) fails.push('restored save lacks the marker ' + JSON.stringify(mk));
      // (b) A v4.5 writer that dropped a HIP qid: proof by c:1 only. Drop the
      // second qid's ledger item first, so nothing proves it.
      await p8.evaluate((hip) => {
        const led = JSON.parse(localStorage.getItem('ghost.learn.v1'));
        delete led.items[hip[1]];
        localStorage.setItem('ghost.learn.v1', JSON.stringify(led));
        const st = JSON.parse(localStorage.getItem('ghostTerminal.state'));
        st.completed.hip = {};
        localStorage.setItem('ghostTerminal.state', JSON.stringify(st));
      }, hip);
      await reload8();
      r = await state8('v4.5 drop');
      if (r.hip !== hip[0]) fails.push('v4.5 writer (marker with hip): want only the c:1-proved ' + hip[0] + ', got ' + JSON.stringify(r));
      // (c) After a v4.5 reset, a stale v4.4 save brings nothing back.
      await seed();
      await p8.evaluate(() => window.__ghost.app.state.resetAll());
      await v44Write(p8, { hip: { [hip[0]]: true }, ledger: 'keep' });
      await reload8();
      r = await state8('after v4.5 reset');
      if (r.hip !== hip[0] || r.mirror !== hip[0]) fails.push('v4.5 reset then v4.4 save: ' + JSON.stringify(r));
      // (d) A v4.4-shaped reset (state, then ledger removed), then its first
      // ledger write (n = 1): HIP stays gone, the mirror's done list too.
      await seed();
      await v44Write(p8, { ledger: 'clear', reset: true });
      await reload8();
      r = await state8('v4.4 reset');
      if (r.hip || r.mirror || r.cpp) fails.push('v4.4 reset: progress came back ' + JSON.stringify(r));
      await v44Write(p8, { ledger: 'new' });
      await reload8();
      r = await state8('v4.4 reset + n=1');
      if (r.hip || r.mirror) fails.push('v4.4 reset then a ledger write: HIP came back ' + JSON.stringify(r));
      // (e) A v4.3.0-tab reset (no hip key; lineage fails, done cleared),
      // then one more v4.4-shaped ledger write (n = 1): HIP stays gone.
      await seed();
      await v430Write(p8, { ledger: 'clear', reset: true });
      await reload8();
      r = await state8('v4.3.0 reset');
      if (r.hip || r.mirror) fails.push('v4.3.0 reset: HIP came back ' + JSON.stringify(r));
      await v44Write(p8, { ledger: 'new' });
      await reload8();
      r = await state8('v4.3.0 reset + n=1');
      if (r.hip || r.mirror) fails.push('v4.3.0 reset then a ledger write: HIP came back ' + JSON.stringify(r));
      // (e2) Known limit (fix round, persistence m1; docs/ARCHITECTURE.md "Still open
      // (rare)"): the same v4.3.0 reset that NO v4.5 tab sees, then enough
      // answers graded there that its new ledger reaches n >= ln, before the
      // next v4.5 merge. The lineage holds again, so the mirrored HIP qids
      // come back (cpp / cuda follow their present, empty keys). This pins
      // today's behaviour: if a fix lands, update the docs and this check.
      await seed();
      const ln = await p8.evaluate(() => window.__ghost.ProgressMirror.read().ln);
      await v430Write(p8, { ledger: 'clear', reset: true });
      await p8.evaluate((n) => localStorage.setItem('ghost.learn.v1', JSON.stringify({ v: 1, n: Math.max(1, n), items: {} })), ln);
      await reload8();
      r = await state8('v4.3.0 reset unseen + n >= ln');
      if (r.hip !== want2 || r.cpp) limitFails.push('known limit changed: ' + JSON.stringify(r) + ' (want HIP ' + want2 + ' back, cpp 0); if this is a fix, update docs/ARCHITECTURE.md, the ProgressMirror comment and this check');
      // (c2) After a v4.5 import (one HIP item), a stale v4.4 save brings
      // back nothing from before the import. (The import cleared the ledger,
      // so the lineage fails and the imported item itself is not protected
      // from that stale save either: the trade-off cpp / cuda have with a
      // stale v4.3.0 tab, documented in docs/ARCHITECTURE.md.)
      await seed();
      await p8.evaluate((hip) => {
        const app = window.__ghost.app;
        const st = JSON.parse(app.state.exportJson());
        Object.keys(st.completed).forEach((k) => { st.completed[k] = {}; });
        st.completed.hip = { [hip[1]]: true };
        app._doImport(JSON.stringify(st));
      }, hip);
      await v44Write(p8, { hip: {}, ledger: 'keep' });
      await reload8();
      r = await state8('after v4.5 import');
      if (r.hip.split(',').includes(hip[0]) || r.mirror.split(',').includes(hip[0])) fails.push('v4.5 import then v4.4 save: a pre-import HIP item came back ' + JSON.stringify(r));
      // (d2) A v4.4-shaped import (state replaced without HIP, then the
      // ledger removed), then its first ledger write: HIP stays gone.
      await seed();
      await v44Write(p8, { sql: { sql_intro_01: true }, ledger: 'clear', detail: 'v4.4 import' });
      await reload8();
      r = await state8('v4.4 import');
      if (r.hip || r.mirror) fails.push('v4.4 import: HIP came back ' + JSON.stringify(r));
      await v44Write(p8, { sql: { sql_intro_01: true }, ledger: 'new' });
      await reload8();
      r = await state8('v4.4 import + n=1');
      if (r.hip || r.mirror) fails.push('v4.4 import then a ledger write: HIP came back ' + JSON.stringify(r));
      // (f) A v4.2 / v4.3.0 stale save (no hip key, ledger kept): HIP back.
      s = await seed();
      await v430Write(p8, { cpp: Object.fromEntries(s.cpp.map((q) => [q, true])), cuda: { [s.cuda]: true }, ledger: 'keep' });
      await reload8();
      r = await state8('v4.3.0 stale');
      if (r.hip !== want2) fails.push('v4.3.0 stale save: HIP not restored ' + JSON.stringify(r));
      // (g) The storage-event path: a v4.4 tab writes while this tab saves
      // between the event and the settle (the save writes this tab's own
      // marker, which must not count as a writer that knew hip).
      s = await seed();
      const pB = await ctx8.newPage();
      await pB.goto(new URL('favicon.svg', pageUrl).href, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await p8.evaluate(() => {
        window.__saveOnce = true;
        window.addEventListener('storage', (e) => {
          if (e.key === 'ghostTerminal.state' && window.__saveOnce) { window.__saveOnce = false; window.__ghost.app.state.save(); }
        });
      });
      await v44Write(pB, { cpp: Object.fromEntries(s.cpp.map((q) => [q, true])), cuda: { [s.cuda]: true }, hip: {}, ledger: 'keep', detail: 'v4.4 storage' });
      try { await p8.waitForFunction(() => /v4\.4 storage/.test(JSON.stringify(window.__ghost.app.state.state.activity)), { timeout: 5000 }); }
      catch (_) { fails.push('storage event: v4.4 state not adopted'); }
      await p8.waitForTimeout(500);
      r = await state8('storage');
      if (r.hip !== want2 || r.led.includes(false)) fails.push('storage event: HIP not restored after the settle ' + JSON.stringify(r));
      const savedHip = await p8.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('ghostTerminal.state')).completed.hip || {}).length);
      if (savedHip !== 2) fails.push('storage event: restored HIP not saved (' + savedHip + ')');
      // ... and a v4.4-shaped reset delivered as events: HIP stays gone.
      await v44Write(pB, { ledger: 'clear', reset: true });
      await p8.waitForTimeout(500);
      r = await state8('storage reset');
      if (r.hip || r.mirror) fails.push('storage event: a v4.4 reset was undone ' + JSON.stringify(r));
      await pB.close();
      await p8.evaluate(async () => { await window.__t.fresh(); });
    }
    report('v4.5 R1/R3: a stale v4.4 / v4.3.0 save cannot drop HIP progress (boot and storage event); a v4.5 writer needs c:1 proof; v4.5, v4.4 and v4.3.0 resets and v4.5 / v4.4 imports stay as they left it' + (note ? ' [' + note + ']' : ''), fails);
    report('v4.5 R3 known limit (fix round, persistence m1): a v4.3.0 reset no v4.5 tab sees, then n >= ln there, brings the mirrored HIP qids back (documented, pinned)' + (note ? ' [' + note + ']' : ''), limitFails);
  }

  await ctx8.close();
}

// ---- v4.4.0 grading ----
// The fix round of Sprint 2 lane "grading": each verifier finding keeps a
// check here, graded by the engines the page itself runs.
{
  const gradeIn = (track, qid, input) => page.evaluate(({ track, qid, input }) => {
    const { CppEngine, CudaEngine, QUESTIONS } = window.__ghost;
    const q = Object.values(QUESTIONS[track]).flat().find((x) => x.id === qid);
    if (!q) return { ok: false, detail: 'setup: no question ' + qid };
    const r = (track === 'cuda' ? CudaEngine : CppEngine).grade(input, q);
    return { ok: !!(r && r.ok), detail: String((r && r.detail) || '') };
  }, { track, qid, input });
  const gradeSyn = (key, input) => page.evaluate(({ key, input }) => {
    const { CppEngine } = window.__ghost;
    const q = { id: 'syn_v440', prompt: '', ctx: { kind: 'item' }, assertion: { type: 'pattern', structure: key, structure_alts: [],
      required: [], forbidden: [], decl_types: {}, init: {}, counts: {}, free_names: [] } };
    const r = CppEngine.grade(input, q);
    return { ok: !!(r && r.ok), detail: String((r && r.detail) || '') };
  }, { key, input });
  const expectAll = async (cases, grade) => {
    const fails = [];
    for (const c of cases) {
      const r = await grade(c);
      if (r.ok !== c.ok) fails.push((c.ok ? 'rejected ' : 'accepted ') + JSON.stringify(c.input) + (r.ok ? '' : ': ' + r.detail));
      else if (c.msg && !r.detail.includes(c.msg)) fails.push(JSON.stringify(c.input) + ': detail ' + JSON.stringify(r.detail) + ' lacks ' + JSON.stringify(c.msg));
    }
    return fails;
  };

  // B1: a comma before `)` (parenthesised initialiser, cast, call) was dropped by
  // P11 / cast parsing and graded as correct. Only a braced list may end in one.
  const TC = 'a comma right before `';
  report('v4.4.0 grading B1: a trailing comma before ) ] > >>> is rejected with a clean message; a braced list may still end in one',
    await expectAll([
      { track: 'cpp', qid: 'cpp_intro_01', input: 'int bay_count(4, );', ok: false, msg: TC + ')`' },
      { track: 'cpp', qid: 'cpp_intro_09', input: 'double ratio = static_cast<double>(done) / static_cast<double>(total, );', ok: false, msg: TC + ')`' },
      { track: 'cpp', qid: 'cpp_ama_07', input: 'std::size_t n(std::size(losses), );', ok: false, msg: TC + ')`' },
      { track: 'cpp', qid: 'cpp_ama_10', input: 'auto comma(line.find(","), );', ok: false, msg: TC + ')`' },
      { track: 'cpp', qid: 'cpp_exp_06', input: 'std::lock_guard<std::mutex> lock(m, );\n++counter;', ok: false, msg: TC + ')`' },
      { track: 'cpp', qid: 'cpp_exp_10', input: 'std::transform(weights.begin(), weights.end(), grads.begin(), weights.begin(), [lr, ](float w, float g) { return w - lr * g; });', ok: false, msg: TC + ']`' },
      { track: 'cuda', qid: 'cuda_mas_08', input: '__half h(__float2half(x), );', ok: false, msg: TC + ')`' },
      { track: 'cuda', qid: 'cuda_exp_10', input: 'float4 v(reinterpret_cast<const float4*>(x)[i], );', ok: false, msg: TC + ')`' },
      { track: 'cuda', qid: 'cuda_exp_01', input: 'int lane(threadIdx.x % 32, );\nint warp(threadIdx.x >> 5, );', ok: false, msg: TC + ')`' },
      { track: 'cuda', qid: 'cuda_intro_07', input: 'dim3 block(16, 16, );', ok: false, msg: TC + ')`' },
      { track: 'cuda', qid: 'cuda_intro_07', input: 'dim3 block = dim3(16, 16, );', ok: false, msg: TC + ')`' },
      { track: 'cuda', qid: 'cuda_intro_10', input: 'dim3 grid((w + block.x - 1) / block.x, (h + block.y - 1) / block.y);\nconv2d<<<grid, block, >>>(img, w, h);', ok: false, msg: TC + '>>>`' },
      { track: 'cpp', qid: 'cpp_intro_01', input: 'int bay_count(4);', ok: true },
      { track: 'cpp', qid: 'cpp_ama_01', input: 'std::vector<int> bays = std::vector<int>{1, 2, 3, };', ok: true },
      { track: 'cpp', qid: 'cpp_ama_01', input: 'std::vector<int> bays = {1, 2, 3, };', ok: true },
      { track: 'cuda', qid: 'cuda_mas_08', input: '__half h{__float2half(x), };', ok: true },
    ], (c) => gradeIn(c.track, c.qid, c.input)));

  // M1: P22 swapped if/else branches inside a function whose return type is
  // deduced, so `sum` could be named before its type was deduced.
  const SUM = 'auto sum(int i) { if (i == 1) return i; else return sum(i - 1) + i; }';
  report('v4.4.0 grading M1: P22 never swaps return-holding branches of a deduced-return function; non-deduced ones still swap',
    await expectAll([
      { key: SUM, input: 'auto sum(int i) { if (i != 1) return sum(i - 1) + i; else return i; }', ok: false },
      { key: SUM, input: 'auto sum(int i) { if (!(i == 1)) return sum(i - 1) + i; else return i; }', ok: false },
      { key: 'auto sum(int i) { if (i <= 1) return i; else return sum(i - 1) + i; }', input: 'auto sum(int i) { if (1 < i) return sum(i - 1) + i; else return i; }', ok: false },
      { key: 'auto fact = [](auto self, int n) { if (n <= 1) return 1; else return n * self(self, n - 1); };', input: 'auto fact = [](auto self, int n) { if (1 < n) return n * self(self, n - 1); else return 1; };', ok: false },
      { key: 'int sum(int i) { if (i == 1) return i; else return sum(i - 1) + i; }', input: 'int sum(int i) { if (i != 1) return sum(i - 1) + i; else return i; }', ok: true },
      { key: 'auto sum(int i) -> int { if (i == 1) return i; else return sum(i - 1) + i; }', input: 'auto sum(int i) -> int { if (i != 1) return sum(i - 1) + i; else return i; }', ok: true },
      { key: 'auto fact = [](auto self, int n) -> int { if (n <= 1) return 1; else return n * self(self, n - 1); };', input: 'auto fact = [](auto self, int n) -> int { if (1 < n) return n * self(self, n - 1); else return 1; };', ok: true },
    ], (c) => gradeSyn(c.key, c.input)));

  // M2 / m4: the default `width` of __shfl_sync is the literal 32 (a header
  // macro), so an explicit `warpSize` is the signed-off policy reject.
  report('v4.4.0 grading M2: __shfl_sync width warpSize stays a policy reject; the literal 32 (the default) is accepted',
    await expectAll([
      { track: 'cuda', qid: 'cuda_mas_09', input: 'max_val = __shfl_sync(0xffffffff, max_val, 0, warpSize);', ok: false },
      { track: 'cuda', qid: 'cuda_mas_09', input: 'max_val = __shfl_sync(0xffffffff, max_val, 0, 32);', ok: true },
    ], (c) => gradeIn(c.track, c.qid, c.input)));

  // m1: the new std::size / std::begin alternates let unqualified (ADL-only)
  // calls through; D11 already rejects an unqualified `move` the same way.
  report('v4.4.0 grading m1: unqualified size / begin / end calls need std:: (D11); using-declarations and member calls still pass',
    await expectAll([
      { track: 'cpp', qid: 'cpp_ama_07', input: 'std::size_t n = size(losses);', ok: false, msg: '`size` needs `std::`' },
      { track: 'cpp', qid: 'cpp_ama_08', input: 'float total = std::accumulate(begin(losses), end(losses), 0.0f);', ok: false, msg: '`begin` needs `std::`' },
      { track: 'cpp', qid: 'cpp_exp_07', input: 'template <typename T>\nstruct Tensor {\n    std::vector<T> data;\n    T sum() const { return std::accumulate(begin(data), end(data), T{}); }\n};', ok: false, msg: '`begin` needs `std::`' },
      { track: 'cpp', qid: 'cpp_ama_07', input: 'using std::size;\nstd::size_t n = size(losses);', ok: true },
      { track: 'cpp', qid: 'cpp_ama_07', input: 'std::size_t n = std::size(losses);', ok: true },
      { track: 'cpp', qid: 'cpp_ama_07', input: 'std::size_t n = losses.size();', ok: true },
    ], (c) => gradeIn(c.track, c.qid, c.input)));

  // cpp_intro_07 `? true : false` (verifier 2 M1(a)): accepted; near misses rejected.
  report('v4.4.0 grading: cpp_intro_07 accepts `stock > 0 ? true : false`; swapped branches and >= 0 stay rejected',
    await expectAll([
      { track: 'cpp', qid: 'cpp_intro_07', input: 'bool in_stock = stock > 0 ? true : false;', ok: true },
      { track: 'cpp', qid: 'cpp_intro_07', input: 'bool in_stock = stock > 0 ? false : true;', ok: false },
      { track: 'cpp', qid: 'cpp_intro_07', input: 'bool in_stock = stock >= 0 ? true : false;', ok: false },
    ], (c) => gradeIn(c.track, c.qid, c.input)));
}

// ---- v4.4.0 hygiene ----
// E3-4: SQL questions with `required` (a technique pattern) graded through
// the page's SqlEngine, the same qa cases tests/qa_harness.py runs in
// sqlite3 (parity). NEW-2 / NEW-1 (v4.3.1 carry-overs): ProgressMirror's
// ledger proof. Own context and helpers, so the block does not depend on
// the v4.3.1 one; the stale writers are hand-written localStorage writes in
// the shape those releases produce, as in the v4.3.1 block.
{
  const ctxH = await newContext({ viewport: { width: 1280, height: 800 } });
  await ctxH.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      window.__cspViolations.push(e.violatedDirective + ' ' + e.blockedURI);
    });
    try { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.motion', 'off'); } catch (_) {}
  });
  const pH = await ctxH.newPage();
  const pHErrors = [];
  pH.on('pageerror', (e) => pHErrors.push(e.message));
  const readyH = async () => {
    await pH.waitForFunction(() => window.__ghost && window.__ghost.app
      && (window.__ghost.app.sql.ready || window.__ghost.app.sql.failed), { timeout: 30000 });
    await pH.evaluate(() => {
      window.__h = {
        async fresh() {
          const g = window.__ghost, app = g.app;
          if (app.mode !== 'IDLE') { app.onData('\x03'); await new Promise((r) => setTimeout(r, 50)); }
          if (app.mode !== 'IDLE') { app.mode = 'IDLE'; app.prompt = 'GHOST> '; }
          app.state.resetAll(); g.PromoLog.clear(); g.PromoSeen.clear(); g.LearnLog.clear(); g.Achievements.clear(); window.__begSeed();
          g.SprintLog.clear(); g.DailyLog.clear(); app.currentQ = null;
          app.ui.renderAll(app); app.updateActionBar();
        },
        ids(tr) { return Object.keys(window.__ghost.app.state.state.completed[tr] || {}).sort().join(); },
        /** C++ Introductory 1-3 and a CUDA item complete, each with a c:1
         *  ledger item (mirrored). Returns the qids (cpp sorted). */
        seed() {
          const g = window.__ghost, app = g.app;
          const cpp = g.QUESTIONS.cpp.introductory.slice(0, 3).map((q) => q.id).sort();
          const cuda = g.QUESTIONS.cuda.introductory[0].id;
          cpp.forEach((id) => { g.LearnLog.grade(id, true); app.state.markComplete('cpp', id); });
          g.LearnLog.grade(cuda, true); app.state.markComplete('cuda', cuda);
          return { cpp, cuda };
        },
        oldItems(qids) {
          let led = null; try { led = JSON.parse(localStorage.getItem('ghost.learn.v1')); } catch (_) {}
          return qids.filter((q) => led && led.items && led.items[q] && led.items[q].c === 1);
        },
        /** Run fn with every ghost.learn.v1 write throwing (quota); true
         *  when PromoStore recorded the failure. */
        failLedger(fn) {
          const real = Storage.prototype.setItem;
          Storage.prototype.setItem = function (k, v) {
            if (k === 'ghost.learn.v1') throw new DOMException('quota', 'QuotaExceededError');
            return real.call(this, k, v);
          };
          try { fn(); } finally { Storage.prototype.setItem = real; }
          return !!window.__ghost.PromoStore.failed['ghost.learn.v1'];
        },
        mirrorLearn() {
          const g = window.__ghost, m = g.ProgressMirror.read();
          return g.MIRROR_TRACKS.filter((t) => m.tracks[t]).flatMap((t) => Object.keys(m.tracks[t].learn)).sort();
        },
      };
    });
  };
  const reloadH = async () => { await pH.reload({ waitUntil: 'domcontentloaded', timeout: 30000 }); await readyH(); };
  // A v4.3.0 tab's state save (all six keys, as that tab holds them), with
  // its ledger kept (n bumped), cleared, or left alone.
  const v430State = (pg, o) => pg.evaluate((o) => {
    const st = { version: 4, activeTrack: null,
                 completed: { python: {}, sql: o.sql || {}, javascript: {}, rust: {}, cpp: o.cpp || {}, cuda: o.cuda || {} },
                 activity: o.reset ? [] : [{ ts: Date.now(), type: 'correct', detail: 'v4.3.0 tab' }],
                 stats: { attempts: 3, correct: 1, streak: 0 } };
    if (o.ledger === 'keep') {
      const led = JSON.parse(localStorage.getItem('ghost.learn.v1'));
      led.n = (led.n || 0) + 1; localStorage.setItem('ghost.learn.v1', JSON.stringify(led));
    }
    localStorage.setItem('ghostTerminal.state', JSON.stringify(st));
    if (o.ledger === 'clear') {
      localStorage.removeItem('ghost.learn.v1');
      if (o.reset) {
        st.activity = [{ ts: Date.now(), type: 'reset', detail: 'progress wiped' }];
        localStorage.setItem('ghostTerminal.state', JSON.stringify(st));
      }
    }
  }, o);
  await pH.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await readyH();

  // ---- E3-4
  report('v4.4.0 E3-4: sql_exp_03 / sql_mas_01 enforce their technique and six questions their border (qa accepts pass, rejects with the right rows fail with a message naming it, no key quoted); no other SQL question has `required`', await pH.evaluate(async () => {
    const { QUESTIONS, app, SqlEngine } = window.__ghost;
    const fails = [];
    const all = Object.keys(QUESTIONS.sql).flatMap((t) => QUESTIONS.sql[t]);
    const withReq = all.filter((q) => q.required);
    const ids = withReq.map((q) => q.id).sort().join();
    if (ids !== 'sql_am_01,sql_am_08,sql_am_10,sql_exp_02,sql_exp_03,sql_exp_09,sql_int_06,sql_mas_01') fails.push('required on: ' + ids);
    const squash = (x) => String(x || '').replace(/\s+/g, '').toLowerCase();
    for (const q of withReq) {
      const req = q.required;
      try { new RegExp(req.pattern, 'i'); } catch (e) { fails.push(q.id + ': pattern does not compile: ' + e.message); continue; }
      if (!req.label || !req.why) fails.push(q.id + ': required needs label and why');
      const key = await app.sql.evaluate(q.expected_query, q);
      if (!key.ok) fails.push(q.id + ': key rejected: ' + key.detail);
      for (const a of q.qa.accept) {
        const r = await app.sql.evaluate(a, q);
        if (!r.ok) fails.push(q.id + ': accept failed: ' + a + ' -> ' + r.detail);
      }
      let technique = 0;
      for (const rj of q.qa.reject) {
        const r = await app.sql.evaluate(rj.input, q);
        if (r.ok) { fails.push(q.id + ': reject accepted: ' + rj.input); continue; }
        if (!String(r.detail).includes(rj.expect_msg)) fails.push(q.id + ': detail ' + JSON.stringify(r.detail) + ' lacks ' + JSON.stringify(rj.expect_msg));
        if (Object.keys(r).join() !== 'ok,detail' || !Array.isArray(r.userSets) || Object.prototype.propertyIsEnumerable.call(r, 'userSets')) fails.push(q.id + ': grade object shape changed: ' + Object.keys(r).join());
        if ([q.expected_query, ...q.qa.accept].some((k) => squash(r.detail).includes(squash(k)))) fails.push(q.id + ': feedback quotes a key or accept');
        // The same input with the technique check off: a technique, extra-
        // rows or single-statement reject returns the right rows (on the
        // seed); the row-feedback reject does not.
        const rows = await app.sql.evaluate(rj.input, Object.assign({}, q, { required: undefined }));
        if (/asks for|with more rows|single statement/.test(rj.expect_msg)) {
          if (!rows.ok && !/^The rows are right/.test(rows.detail)) fails.push(q.id + ': ' + rj.expect_msg + ' reject does not return the right rows: ' + rows.detail);
          if (/asks for/.test(rj.expect_msg) && !String(r.detail).includes(req.label)) fails.push(q.id + ': detail does not name ' + req.label);
          if (/with more rows/.test(rj.expect_msg) && !String(r.detail).includes(req.extra_why)) fails.push(q.id + ': detail lacks extra_why');
          technique++;
        } else if (rows.ok) fails.push(q.id + ': row-feedback reject returns the right rows');
      }
      if (!technique) fails.push(q.id + ': no technique reject');
    }
    // Every other SQL key still grades, and the check is off without `required`.
    for (const q of all) {
      if (q.required) continue;
      if (SqlEngine.techniqueMiss('SELECT 1', q) !== null) fails.push(q.id + ': technique check ran without required');
      if (SqlEngine.statementMiss('SELECT 1; SELECT 2', q) !== null) fails.push(q.id + ': single-statement check ran without required');
    }
    // Fix round (verifier 1, M2 / m3 / m5). No stored pattern uses \s (JS
    // reads U+00A0 as whitespace, SQLite reads it as part of a name).
    withReq.forEach((q) => { if (/\\[sS]/.test(q.required.pattern)) fails.push(q.id + ': pattern uses \\s'); });
    // extra_seed changes the key's rows in the page's engine too (a tie row
    // that went stale would test nothing).
    for (const q of withReq.filter((x) => typeof x.required.extra_seed === 'string')) {
      const a = await app.sql.preview(q.expected_query), b = await app.sql.preview(q.required.extra_seed + ';\n' + q.expected_query);
      if (a.error || b.error || JSON.stringify(a.rows) === JSON.stringify(b.rows)) fails.push(q.id + ': extra_seed does not change the key\'s rows: ' + (a.error || b.error || ''));
    }
    // statementCount: a `;` in a comment or string, or a trailing one, is not a statement.
    [["SELECT 1", 1], ["SELECT 1;", 1], ["SELECT 1; -- x; y", 1], ["SELECT ';' AS \"a;b\" /* ; */", 1], ["SELECT 1; SELECT 2", 2], [";;", 0]]
      .forEach(([src, want]) => { const got = SqlEngine.statementCount(src); if (got !== want) fails.push('statementCount ' + JSON.stringify(src) + ' = ' + got); });
    // techniqueText: comments, strings and quoted identifiers never count
    // (vectors shared with tests/qa_harness.py's port).
    const vec = [
      ["SELECT 1 -- (select 2)\nFROM t", 'SELECT 1  \nFROM t'],
      ["SELECT /* with x */ 'it''s (select' AS \"with y\", `z`, [w] FROM t", "SELECT    ''  AS  _q_ ,  _q_ ,  _q_  FROM t"],
      ["SELECT 'open", "SELECT  '' "],
    ];
    vec.forEach(([src, want]) => { const got = SqlEngine.techniqueText(src); if (got !== want) fails.push('techniqueText ' + JSON.stringify(src) + ' -> ' + JSON.stringify(got)); });
    return fails;
  }));

  // ---- NEW-2: this tab's ledger write failed (PromoStore keeps a memory
  // copy and reads it first); another tab then does a v4.3.0-shaped reset
  // (state, then the ledger removed; mirror untouched). The settle merge's
  // lineage proof must read localStorage (no ledger: no proof), so nothing
  // comes back, and this tab's next ledger write cannot restore the old one.
  {
    const fails = [];
    const pH2 = await ctxH.newPage();
    await pH2.goto(new URL('favicon.svg', pageUrl).href, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const s = await pH.evaluate(async () => {
      const h = window.__h, g = window.__ghost, out = [];
      await h.fresh();
      const s = h.seed();
      const real = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        if (k === 'ghost.learn.v1') throw new DOMException('quota', 'QuotaExceededError');
        return real.call(this, k, v);
      };
      try { g.LearnLog.seen(s.cpp[0]); } finally { Storage.prototype.setItem = real; }
      if (!g.PromoStore.failed['ghost.learn.v1']) out.push('setup: the ledger write did not fail');
      if (!(g.LearnLog.get(s.cpp[0]) || {}).c) out.push('setup: no c:1 item in the memory copy');
      const m = g.ProgressMirror.read();
      if (!m.tracks.cpp || m.tracks.cpp.done.join() !== s.cpp.join()) out.push('setup: mirror lacks cpp');
      return { s, out };
    });
    fails.push(...s.out);
    await v430State(pH2, { ledger: 'clear', reset: true });
    try {
      await pH.waitForFunction((q) => !window.__ghost.app.state.isComplete('cpp', q), s.s.cpp[0], { timeout: 5000 });
    } catch (_) { fails.push('the v4.3.0 reset was not adopted'); }
    await pH.waitForTimeout(600);   // past STORAGE_SETTLE_MS: the merge has run
    fails.push(...await pH.evaluate((s) => {
      const h = window.__h, g = window.__ghost, out = [];
      if (h.ids('cpp') || h.ids('cuda')) out.push('the reset was undone in memory: ' + h.ids('cpp') + ' | ' + h.ids('cuda'));
      const saved = JSON.parse(localStorage.getItem('ghostTerminal.state'));
      if (Object.keys(saved.completed.cpp || {}).length || Object.keys(saved.completed.cuda || {}).length) out.push('the reset was undone in storage');
      if (localStorage.getItem('ghost.learn.v1') !== null) out.push('ledger written back: ' + localStorage.getItem('ghost.learn.v1').slice(0, 80));
      const m = g.ProgressMirror.read();
      g.MIRROR_TRACKS.forEach((t) => { if (m.tracks[t]) out.push('mirror kept ' + t + ': ' + JSON.stringify(m.tracks[t]).slice(0, 80)); });
      if (g.PromoStore.failed['ghost.learn.v1']) out.push('the stale memory copy is still preferred');
      // This tab writes the ledger again: the old items stay gone.
      g.LearnLog.seen(g.QUESTIONS.sql.introductory[0].id);
      const back = h.oldItems(s.cpp.concat(s.cuda));
      if (back.length) out.push('a later write here put old ledger items back: ' + back.join());
      if (h.ids('cpp') || h.ids('cuda')) out.push('a later write here put completions back');
      return out;
    }, s.s));
    await pH2.close();
    report('v4.4.0 NEW-2: after a failed ledger write in this tab, a v4.3.0-shaped reset in another tab is not undone (the lineage proof reads localStorage first)', fails);
  }

  // ---- NEW-1 (a) double-stale: a stale v4.2 ledger write (cpp / cuda
  // items dropped, n bumped) and a stale v4.3.0 state save (newest cpp qid
  // missing, ledger kept) both land before this build merges (at boot).
  // Kept completions stay; the dropped qid has no proof left. The ledger
  // items of the kept qids are not filled back: the documented trade-off
  // (ProgressMirror.merge, "v4.4.0 (NEW-1)"), pinned so a change is a
  // decision. (b) is why.
  {
    const fails = [];
    const s = await pH.evaluate(async () => { await window.__h.fresh(); return window.__h.seed(); });
    await pH.evaluate(() => {
      const led = JSON.parse(localStorage.getItem('ghost.learn.v1'));
      Object.keys(led.items).forEach((q) => { if (/^(cpp|cuda)_/.test(q)) delete led.items[q]; });
      led.n = (led.n || 0) + 1;
      localStorage.setItem('ghost.learn.v1', JSON.stringify(led));
    });
    await v430State(pH, { cpp: { [s.cpp[0]]: true, [s.cpp[1]]: true }, cuda: { [s.cuda]: true }, sql: { sql_intro_01: true }, ledger: 'keep' });
    await reloadH();
    fails.push(...await pH.evaluate((s) => {
      const h = window.__h, g = window.__ghost, out = [];
      const kept = s.cpp.slice(0, 2).join();
      if (h.ids('cpp') !== kept) out.push('cpp ' + h.ids('cpp') + ' (want the kept ' + kept + ')');
      if (h.ids('cuda') !== s.cuda) out.push('cuda lost: ' + h.ids('cuda'));
      const saved = JSON.parse(localStorage.getItem('ghostTerminal.state'));
      if (Object.keys(saved.completed.cpp || {}).sort().join() !== kept) out.push('saved cpp ' + Object.keys(saved.completed.cpp || {}).join());
      const m = g.ProgressMirror.read();
      if (!m.tracks.cpp || m.tracks.cpp.done.join() !== kept) out.push('mirror did not follow the key: ' + JSON.stringify(m.tracks.cpp));
      const back = h.oldItems(s.cpp.concat(s.cuda));
      if (back.length) out.push('ledger items filled back (the documented trade-off changed): ' + back.join());
      return out;
    }, s));
    report('v4.4.0 NEW-1 (a): double-stale (v4.2 ledger write + v4.3.0 state save) keeps every kept completion; their ledger items are not filled back (documented)', fails);
  }

  // ---- NEW-1 (b): a v4.3.0-shaped import that keeps two of three mirrored
  // cpp qids (state replaced, ledger cleared, mirror untouched), then that
  // tab's new ledger grows past the mirror's ln with no cpp items. The kept
  // qids' pre-import items are still in the mirror: filling back "items of
  // completions that were kept" would put them into the new ledger. None
  // comes back, on reload or on the next ledger write.
  {
    const fails = [];
    const s = await pH.evaluate(async () => { await window.__h.fresh(); return window.__h.seed(); });
    const ln = await pH.evaluate(() => window.__ghost.ProgressMirror.read().ln);
    if (!ln) fails.push('setup: mirror ln is 0');
    await v430State(pH, { cpp: { [s.cpp[0]]: true, [s.cpp[1]]: true }, sql: { sql_intro_03: true }, ledger: 'clear' });
    await pH.evaluate((ln) => localStorage.setItem('ghost.learn.v1', JSON.stringify({ v: 1, n: ln + 4,
      items: { sql_intro_03: { a: 1, w: 0, s: Date.now(), h: 0, rv: 0, ra: 0, rw: 0, f: 1, c: 1 } } })), ln);
    await reloadH();
    const check = (label) => pH.evaluate(({ s, label }) => {
      const h = window.__h, g = window.__ghost, out = [];
      const kept = s.cpp.slice(0, 2).join();
      if (h.ids('cpp') !== kept || h.ids('cuda')) out.push(label + ': cpp ' + h.ids('cpp') + ' cuda ' + h.ids('cuda'));
      const back = h.oldItems(s.cpp.concat(s.cuda));
      if (back.length) out.push(label + ': pre-import ledger items came back: ' + back.join());
      const m = g.ProgressMirror.read();
      const ml = g.MIRROR_TRACKS.filter((t) => m.tracks[t]).flatMap((t) => Object.keys(m.tracks[t].learn));
      if (ml.length) out.push(label + ': mirror kept pre-import items: ' + ml.join());
      return out;
    }, { s, label });
    fails.push(...await check('reload'));
    await pH.evaluate(() => window.__ghost.LearnLog.seen(window.__ghost.QUESTIONS.sql.introductory[0].id));
    fails.push(...await check('ledger write'));
    await reloadH();
    fails.push(...await check('second reload'));
    await pH.evaluate(async () => { await window.__h.fresh(); });
    report('v4.4.0 NEW-1 (b): a v4.3.0-shaped import that keeps some mirrored qids, then a new ledger past ln: no pre-import ledger item returns for the kept qids', fails);
  }

  // ---- Fix round (verifier findings). A v4.2 tab's ledger write: it
  // keeps only the qids it knows, so every cpp / cuda item goes; n is
  // bumped for a grade and left alone for a seen / hint.
  const v42Ledger = (pg, o) => pg.evaluate((o) => {
    const led = JSON.parse(localStorage.getItem('ghost.learn.v1'));
    Object.keys(led.items).forEach((q) => { if (/^(cpp|cuda)_/.test(q)) delete led.items[q]; });
    led.items[o.sql] = { a: 0, w: 0, s: Date.now(), h: 0, rv: 0, ra: 0, rw: 0 };
    if (o.bump) led.n = (led.n || 0) + 1;
    localStorage.setItem('ghost.learn.v1', JSON.stringify(led));
  }, o);

  // V1-M1: a GRADE write fails here (n bumped only in memory), then a v4.2
  // tab writes the ledger. The mirror must not have taken the memory n as
  // its ln: stored n < ln reads as "ledger cleared" and every mirrored
  // cpp / cuda item would be dropped. The items come back (settle), stay
  // after this tab's next write, and after a reload.
  for (const bump of [false, true]) {
    const fails = [];
    const pH2 = await ctxH.newPage();
    await pH2.goto(new URL('favicon.svg', pageUrl).href, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const s = await pH.evaluate(async () => {
      const h = window.__h, g = window.__ghost;
      await h.fresh();
      const s = h.seed();
      s.extra = g.QUESTIONS.cpp.introductory[3].id;
      s.sql = g.QUESTIONS.sql.introductory[0].id;
      const n0 = JSON.parse(localStorage.getItem('ghost.learn.v1')).n;
      s.failed = h.failLedger(() => { g.LearnLog.grade(s.extra, true); g.app.state.markComplete('cpp', s.extra); });
      s.lnAhead = g.ProgressMirror.read().ln > n0;
      return s;
    });
    if (!s.failed) fails.push('setup: the ledger write did not fail');
    if (s.lnAhead) fails.push('the mirror took the failed write\'s n (ln > stored n)');
    await v42Ledger(pH2, { sql: s.sql, bump });
    await pH.waitForTimeout(600);
    const want = s.cpp.concat(s.cuda).sort().join();
    const check = (label) => pH.evaluate(({ s, label, want }) => {
      const h = window.__h, out = [];
      const st = h.oldItems(s.cpp.concat(s.cuda)).sort().join();
      if (st !== want) out.push(label + ': stored cpp/cuda c:1 items ' + JSON.stringify(st) + ', want ' + want);
      const ml = h.mirrorLearn().filter((q) => q !== s.extra).join();
      if (ml !== want) out.push(label + ': mirror items ' + JSON.stringify(ml) + ', want ' + want);
      if (!s.cpp.every((q) => window.__ghost.app.state.isComplete('cpp', q))) out.push(label + ': a cpp completion was lost');
      return out;
    }, { s, label, want });
    fails.push(...await check('after the v4.2 write'));
    await pH.evaluate((s) => window.__ghost.LearnLog.seen(s.sql), s);
    fails.push(...await check('after a later write here'));
    await reloadH();
    fails.push(...await check('after reload'));
    await pH2.close();
    report(`v4.4.0 fix V1-M1: a failed grade write, then a v4.2 ledger write (n ${bump ? 'bumped' : 'kept'}), keeps every mirrored cpp / cuda ledger item`, fails);
  }

  // V1-m1: the race. A ledger write here fails; another tab does a
  // v4.3.0-shaped reset; this tab writes the ledger again on the removal
  // event, before the settle. The listener re-reads the ledger first, so
  // that write starts from the cleared ledger, not the memory copy.
  {
    const fails = [];
    const pH2 = await ctxH.newPage();
    await pH2.goto(new URL('favicon.svg', pageUrl).href, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const s = await pH.evaluate(async () => {
      const h = window.__h, g = window.__ghost;
      await h.fresh();
      const s = h.seed();
      s.sql = g.QUESTIONS.sql.introductory[0].id;
      s.failed = h.failLedger(() => g.LearnLog.seen(s.cpp[0]));
      window.__raced = false;
      window.__race = (e) => { if (e.key === 'ghost.learn.v1' && e.newValue === null) { g.LearnLog.seen(s.sql); window.__raced = true; } };
      window.addEventListener('storage', window.__race);
      return s;
    });
    if (!s.failed) fails.push('setup: the ledger write did not fail');
    await v430State(pH2, { ledger: 'clear', reset: true });
    await pH.waitForTimeout(600);
    fails.push(...await pH.evaluate((s) => {
      const h = window.__h, out = [];
      window.removeEventListener('storage', window.__race);
      if (!window.__raced) out.push('setup: the race write did not run');
      const back = h.oldItems(s.cpp.concat(s.cuda));
      if (back.length) out.push('the race write put old ledger items back: ' + back.join());
      if (h.ids('cpp') || h.ids('cuda')) out.push('the reset was undone: ' + h.ids('cpp') + ' | ' + h.ids('cuda'));
      if (h.mirrorLearn().length) out.push('mirror kept old items: ' + h.mirrorLearn().join());
      return out;
    }, s));
    await pH2.close();
    report('v4.4.0 fix V1-m1: a ledger write here between another tab\'s reset and the settle does not restore the cleared ledger', fails);
  }

  // V1-m4: mergeLearn itself reads storage, not the memory copy (the
  // listener's early re-read also covers the event path, so this calls it
  // directly). A ledger write here fails; the ledger is then removed with
  // no event (another tab's reset, seen before the event is delivered).
  {
    const fails = [];
    fails.push(...await pH.evaluate(async () => {
      const h = window.__h, g = window.__ghost, out = [];
      await h.fresh();
      const s = h.seed();
      if (!h.failLedger(() => g.LearnLog.seen(s.cpp[0]))) out.push('setup: the ledger write did not fail');
      localStorage.removeItem('ghost.learn.v1');
      const wrote = g.ProgressMirror.mergeLearn();
      if (wrote) out.push('mergeLearn wrote');
      if (localStorage.getItem('ghost.learn.v1') !== null) out.push('mergeLearn put the cleared ledger back');
      if (h.mirrorLearn().length) out.push('mirror kept items of the cleared ledger: ' + h.mirrorLearn().join());
      if (g.PromoStore.failed['ghost.learn.v1'] || 'ghost.learn.v1' in g.PromoStore.mem) out.push('the stale memory copy was kept');
      return out;
    }));
    report('v4.4.0 fix V1-m4: mergeLearn reads the stored ledger (a failed write\'s memory copy cannot refill a cleared ledger)', fails);
  }

  // V1-m2, pinned (declined): a GRADE write fails here, so the new qid's
  // c:1 item exists only in this tab's memory; a stale v4.3.0 tab then
  // saves its state without that qid. The proof reads the stored ledger,
  // which never held the item, so the completion is dropped (v4.3.1 kept
  // it by trusting the memory copy: the copy that NEW-2 shows can undo a
  // reset). The three stored completions and their items stay.
  {
    const fails = [];
    const pH2 = await ctxH.newPage();
    await pH2.goto(new URL('favicon.svg', pageUrl).href, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const s = await pH.evaluate(async () => {
      const h = window.__h, g = window.__ghost;
      await h.fresh();
      const s = h.seed();
      s.extra = g.QUESTIONS.cpp.introductory[3].id;
      s.failed = h.failLedger(() => { g.LearnLog.grade(s.extra, true); g.app.state.markComplete('cpp', s.extra); });
      return s;
    });
    if (!s.failed) fails.push('setup: the ledger write did not fail');
    await v430State(pH2, { cpp: Object.fromEntries(s.cpp.map((q) => [q, true])), cuda: { [s.cuda]: true } });
    await pH.waitForTimeout(600);
    fails.push(...await pH.evaluate((s) => {
      const h = window.__h, out = [];
      if (h.ids('cpp') !== s.cpp.join()) out.push('cpp ' + h.ids('cpp') + ' (documented: the three stored ones, without ' + s.extra + ')');
      if (h.ids('cuda') !== s.cuda) out.push('cuda ' + h.ids('cuda'));
      const st = h.oldItems(s.cpp.concat(s.cuda)).sort().join();
      if (st !== s.cpp.concat(s.cuda).sort().join()) out.push('stored items ' + st);
      return out;
    }, s));
    await pH2.close();
    await pH.evaluate(async () => { await window.__h.fresh(); });
    report('v4.4.0 fix V1-m2 (pinned trade-off): a completion whose ledger write failed is dropped by a stale v4.3.0 save; stored completions stay', fails);
  }

  report('v4.4.0 hygiene page: no CSP violations, no page errors', await pH.evaluate(() => window.__cspViolations.slice()).then((v) => {
    const fails = v.map((x) => 'CSP: ' + x);
    pHErrors.forEach((e) => fails.push('pageerror: ' + e));
    return fails;
  }));
  await ctxH.close();
}
// ---- end v4.4.0 hygiene ----

// ---- v4.4.0 stats ----
// E2-1 `stats`: figures per track and tier from LearnLog, SprintLog,
//      DailyLog, Achievements and the progress state; CUDA shows as locked
//      until it opens; output fits 41 columns (375 px) and 85 (1280 px)
//      with no xterm soft wraps; one #sr-live message; help, palette, Tab
//      (`stat` lists stats and status); a meta-command in a track only in
//      its exact forms, and no answer key is one.
// E2-2 ghost.stats.v1: per-day attempts / correct / active ms; validated
//      on read (junk, wrong version, oversized, bad dates, bad numbers,
//      junk track ids; a later release's fields and tracks tolerated);
//      the 32 KB cap with 90 days x 6 and 7 tracks at the clamps (all 90
//      days kept); newest 90 days;
//      active time capped at 2 min per gap, nothing while hidden or out of
//      a graded track, written when the page hides; reset clears it;
//      import clears it and no figure afterwards comes from before it.
// E2-3 `stats export` / `stats export csv`: a Blob download (download
//      event), no network request, no CSP violation; CSV cells escaped.
{
  const statsJsSol = JSON.parse(fs.readFileSync(new URL('./js_solutions.json', import.meta.url), 'utf8'));
  const ctxS = await newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true });
  const initS = () => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      window.__cspViolations.push(e.violatedDirective + ' ' + e.blockedURI);
    });
    try { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.motion', 'off'); } catch (_) {}
  };
  await ctxS.addInitScript(initS);
  const pS = await ctxS.newPage();
  const pSErrors = [];
  pS.on('pageerror', (e) => pSErrors.push(e.message));
  // Helpers shared by both pages of this block (desktop and 375 px).
  const helpersS = () => {
    window.__t = {
      sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
      async idle(app, ms = 15000) {
        const t0 = performance.now();
        while (app._busy && performance.now() - t0 < ms) await new Promise((r) => setTimeout(r, 20));
      },
      async typeLine(app, text) {
        if (app.inputBuffer) { app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput(); }
        app.onData(text + '\r'); await this.sleep(30); await this.idle(app);
      },
      async fresh() {
        const g = window.__ghost, app = g.app;
        if (app.mode !== 'IDLE') { app.onData('\x03'); await this.idle(app); }
        if (app.mode !== 'IDLE') { app.mode = 'IDLE'; app.prompt = 'GHOST> '; }
        app.state.resetAll(); g.PromoLog.clear(); g.PromoSeen.clear(); g.LearnLog.clear(); g.Achievements.clear(); window.__begSeed();
        g.SprintLog.clear(); g.DailyLog.clear(); g.Stats.clear();
        app._hintPos.clear(); app._missPos.clear(); app._review = null; app._practice = null; app._scratch = null; app.currentQ = null;
        app.inputBuffer = ''; app.cursorPos = 0;
        app.ui.renderAll(app); app.updateActionBar();
        app.term.clear();
        return app;
      },
      liveLog() {
        const live = document.getElementById('sr-live'); const msgs = [];
        const mo = new MutationObserver(() => { if (live.textContent) msgs.push(live.textContent); });
        mo.observe(live, { childList: true, characterData: true, subtree: true });
        return { msgs, stop: () => mo.disconnect() };
      },
      async screen(app) {
        await new Promise((r) => app.term.write('', r));
        const b = app.term.buffer.active; let out = '';
        for (let i = 0; i < b.length; i++) { const l = b.getLine(i); if (l) out += l.translateToString(true) + '\n'; }
        return out;
      },
      /** Lines xterm wrapped itself (a line longer than the terminal). */
      async softWraps(app) {
        await new Promise((r) => app.term.write('', r));
        const b = app.term.buffer.active; const out = [];
        for (let i = 0; i < b.length; i++) { const l = b.getLine(i); if (l && l.isWrapped) out.push(i + ': ' + l.translateToString(true)); }
        return out;
      },
      /** Four SQL Introductory clears with known ledger shapes, one Python
       *  clear with no ledger item, a sprint run and today's SQL drill. */
      seed() {
        const g = window.__ghost, app = g.app;
        const ids = g.QUESTIONS.sql.introductory.slice(0, 4).map((q) => q.id);
        ids.forEach((id, i) => {
          if (i === 1) { g.LearnLog.grade(id, false); g.LearnLog.grade(id, false); }
          if (i === 2) g.LearnLog.hint(id, 1);
          g.LearnLog.grade(id, true);
          app.state.markComplete('sql', id);
        });
        app.state.markComplete('python', g.QUESTIONS.python.introductory[0].id);
        g.SprintLog.add('sql', { ms: 83000, ok: 4, miss: 1, at: Date.now() - 1000 });
        g.DailyLog.credit(g.localDay(), 'sql');
        return ids;
      },
    };
  };
  const readyS = async (pg) => {
    await pg.waitForFunction(() => window.__ghost && window.__ghost.app && (window.__ghost.app.sql.ready || window.__ghost.app.sql.failed), { timeout: 30000 });
    await pg.evaluate(helpersS);
  };
  await pS.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await readyS(pS);

  report('v4.4.0 stats: help, palette, Tab (`stat` lists stats and status); exact meta forms only; no answer key is a meta-command', await pS.evaluate(async (jsSol) => {
    const g = window.__ghost, { app, QUESTIONS, GhostPanels } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    await t.typeLine(app, 'help');
    let scr = await t.screen(app);
    if (!/^  stats {2,}\S/m.test(scr)) fails.push('help lacks the stats row');
    // The key must not run into its description (17-column pad).
    if (!/^  stats export {2,}Download/m.test(scr)) fails.push('help: `stats export` row not padded: ' + (scr.split('\n').find((l) => l.includes('stats export')) || ''));
    const idle = GhostPanels.paletteItems().map((i) => i.line);
    ['stats', 'stats export', 'stats export csv'].forEach((c) => { if (!idle.includes(c)) fails.push('IDLE palette lacks ' + c); });
    // Tab: `stat` lists both, `stats` completes.
    app.term.clear();
    app.inputBuffer = 'stat'; app.cursorPos = 4; app.handleTab();
    scr = await t.screen(app);
    if (!/\bstatus\s+stats\b/.test(scr)) fails.push('Tab on `stat` did not list status and stats: ' + JSON.stringify(scr.slice(-80)));
    if (app.inputBuffer !== 'stat') fails.push('Tab on `stat` changed the buffer: ' + JSON.stringify(app.inputBuffer));
    app.inputBuffer = 'stats'; app.cursorPos = 5; app.handleTab();
    if (app.inputBuffer !== 'stats ') fails.push('Tab did not complete stats: ' + JSON.stringify(app.inputBuffer));
    app.inputBuffer = ''; app.cursorPos = 0; app.redrawInput();
    // In a track: exact forms are meta-commands, anything else is an answer.
    await t.typeLine(app, 'start sql');
    if (app.mode !== 'TRACK') return fails.concat('could not start sql');
    ['stats', 'STATS', ' stats ', 'stats export', 'Stats Export CSV', 'stats export json', 'stats  export  csv'].forEach((s) => {
      if (app._tryMetaCommand(s) === null) fails.push(JSON.stringify(s) + ' is not a meta-command in a track');
    });
    ['stats x', 'statsx', 'stats()', 'stats 1', 'stats sql', 'stats export pdf', 'stats export csv x', 'stats exports',
     'stat', 'stats constructor', 'stats __proto__', 'select stats from t', 'stats\nexport'].forEach((s) => {
      if (app._tryMetaCommand(s) !== null) fails.push(JSON.stringify(s) + ' was caught as a meta-command');
    });
    const track = app.state.getActiveTrack();
    const tr = GhostPanels.paletteItems().map((i) => i.line);
    ['stats', 'stats export', 'stats export csv'].forEach((c) => { if (!tr.includes(c)) fails.push('track palette lacks ' + c); });
    await t.typeLine(app, 'help');
    scr = await t.screen(app);
    if (!/\bstats\s+Your stats/.test(scr)) fails.push('in-track help lacks stats');
    // `stats` typed in a track runs, never grades, keeps the question.
    const q0 = app.currentQ, a0 = app.state.sessionAttempts;
    const day = g.localDay();
    const s0 = JSON.stringify(g.Stats.read().days[day] || {});
    app.term.clear();
    await t.typeLine(app, 'stats');
    scr = await t.screen(app);
    if (!scr.includes('LEARNER STATS')) fails.push('`stats` in a track printed nothing');
    // Submit with `stats` in the buffer executes it too.
    app.inputBuffer = 'stats'; app.cursorPos = 5;
    await app.doSubmit(); await t.idle(app);
    if (app.mode !== 'TRACK' || app.currentQ !== q0) fails.push('`stats` left the question');
    if (app.state.sessionAttempts !== a0) fails.push('`stats` in a track was graded');
    if (JSON.stringify(g.Stats.read().days[day] || {}) !== s0) fails.push('`stats` in a track changed the attempt record');
    if (app.inputBuffer) fails.push('buffer after `stats`: ' + JSON.stringify(app.inputBuffer));
    // Scratch palette offers it, and it runs there.
    await t.typeLine(app, 'scratch sql');
    if (app._scratch) {
      if (!GhostPanels.paletteItems().map((i) => i.line).includes('stats')) fails.push('scratch palette lacks stats');
      app.term.clear();
      await t.typeLine(app, 'stats');
      if (!(await t.screen(app)).includes('LEARNER STATS')) fails.push('`stats` in scratch printed nothing');
    } else fails.push('could not enter scratch');
    // No answer key is a meta-command (incl. the new forms), in or out of a sprint.
    const keys = Object.fromEntries(Object.keys(QUESTIONS).map((tk) => [tk, []]));
    keys.javascript = (keys.javascript || []).concat(Object.values(jsSol));
    Object.keys(QUESTIONS).forEach((tk) => Object.keys(QUESTIONS[tk]).forEach((ti) => QUESTIONS[tk][ti].forEach((q) => {
      if (q.expected_query) keys[tk].push(q.expected_query);
      if (q.fallback_expected) keys[tk].push(q.fallback_expected);
      if (q.assertion && typeof q.assertion.structure === 'string') keys[tk].push(q.assertion.structure);
      if (q.assertion && Array.isArray(q.assertion.structure_alts)) q.assertion.structure_alts.forEach((s) => { if (typeof s === 'string') keys[tk].push(s); });
      ((q.qa && q.qa.accept) || []).forEach((x) => keys[tk].push(x));
    })));
    await t.typeLine(app, 'exit');
    await t.typeLine(app, 'start sql');
    const savedP = app._practice, savedEx = app.exState;
    let n = 0;
    try {
      app.exState = null;
      for (const sprint of [false, true]) {
        app._practice = sprint ? { kind: 'sprint', track: 'sql', items: [], results: [], finished: false } : null;
        for (const tk of Object.keys(keys)) {
          app.state.setActiveTrack(tk);
          keys[tk].forEach((k) => {
            n++;
            if (typeof k !== 'string') return;
            if (app._tryMetaCommand(k) !== null) fails.push(tk + ' answer is a meta-command: ' + JSON.stringify(k).slice(0, 60));
            if (/^\s*stats\b/i.test(k)) fails.push(tk + ' answer starts with stats: ' + JSON.stringify(k).slice(0, 60));
          });
        }
      }
    } finally { app.state.setActiveTrack(track); app._practice = savedP; app.exState = savedEx; }
    if (n < 600) fails.push('only ' + n + ' answer keys checked');
    await t.typeLine(app, 'exit');
    return fails;
  }, statsJsSol));

  // ---- E2-1 at 1280 and at 375
  const statsRun = (pg) => pg.evaluate(async () => {
    const g = window.__ghost, { app } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    const ids = t.seed();
    // HIP-SPEC 8 (Phase A): a pin that depends on the bank size is computed
    // from the bank while the hip bank is partial: the six v4.4 tracks' 300
    // plus the hip questions the page holds (350 at Checkpoint B).
    const hipN = Object.values(g.QUESTIONS.hip || {}).reduce((n, l) => n + (Array.isArray(l) ? l.length : 0), 0);
    const total = 300 + hipN;
    const hipFull = ['introductory', 'amateur', 'intermediate', 'experienced', 'master'].every((ti) => ((g.QUESTIONS.hip || {})[ti] || []).length === 10);
    if (hipFull && total !== 350) fails.push('the full bank should hold 350 questions, not ' + total);
    // A3's pin read the app's own count; keep it as a cross-check.
    if (app.state.totalAuthored() !== total) fails.push('totalAuthored() ' + app.state.totalAuthored() + ', the bank holds ' + total);
    g.Stats.grade('sql', true); g.Stats.grade('sql', false);
    g.Achievements.award('first_clear', { quiet: true });
    const runOnce = async (label, cleared) => {
      app.term.clear();
      const live = t.liveLog();
      await t.typeLine(app, 'stats');
      await t.sleep(30);
      live.stop();
      const scr = await t.screen(app);
      const wraps = await t.softWraps(app);
      if (wraps.length) fails.push(label + ': ' + wraps.length + ' soft-wrapped line(s) at ' + app.term.cols + ' cols, first ' + JSON.stringify(wraps[0]));
      // v4.5: 350 with the full HIP bank; the bank's size while it is partial.
      // `total` is counted from the bank above, not from totalAuthored(), so
      // the pin checks the app's own count (A3 and A2 merged).
      const want = 'Stats: ' + cleared + ' of ' + total + ' cleared. Accuracy 50% over 7 days, 50% over 30 days.';
      if (live.msgs.length !== 1) fails.push(label + ': ' + live.msgs.length + ' #sr-live messages (want 1): ' + JSON.stringify(live.msgs));
      else if (!live.msgs[0].startsWith(want)) fails.push(label + ': sr text ' + JSON.stringify(live.msgs[0]));
      return scr;
    };
    let scr = await runOnce('CUDA locked', 5);
    const flat = scr.replace(/\n\s+/g, ' ');
    const need = [
      'LEARNER STATS', 'cleared 5/' + total, 'achievements 1/', 'accuracy 7d\u00a050%\u00a0of\u00a02 · 30d\u00a050%\u00a0of\u00a02', 'daily streak 1d',
      'SQL · 4/50 · Introductory', 'tier clear 1st hint tries', 'Intro 4/10 50% 25% 1.5',
      'most missed ' + ids[1] + '\u00a0×2', 'review 0 due, 1 waiting', 'sprint best 4/5 in 01:23.0', 'daily today', 'last practice today',
      'PYTHON · 1/50 · Introductory', '1 cleared before this device kept records',
      'JAVASCRIPT · 0/50 · not started', 'C++ · 0/50 · not started',
      'CUDA · locked', 'CUDA unlocks after C++ Intermediate',
    ];
    const squash = (s) => s.replace(/ +/g, ' ');
    need.forEach((s) => { if (!squash(flat).includes(squash(s))) fails.push('CUDA locked: missing ' + JSON.stringify(s)); });
    if (!scr.includes('  tier   clear  1st  hint  tries\n  Intro   4/10  50%   25%    1.5\n')) fails.push('tier table not aligned: ' + JSON.stringify(scr.split('\n').filter((l) => /tier|Intro/.test(l))));
    // Every visible track is listed once, CUDA too.
    ['SQL ·', 'PYTHON ·', 'JAVASCRIPT ·', 'RUST ·', 'C++ ·', 'CUDA ·'].forEach((s) => {
      const k = flat.split(s).length - 1; if (k !== 1) fails.push(s + ' appears ' + k + ' times');
    });
    // The same figures as the stores say.
    const sum = g.Stats.summary(app.state);
    const sq = sum.tracks.find((r) => r.track === 'sql');
    const it = sq.tiers[0];
    if (it.rec !== 4 || it.first !== 2 || it.hint !== 1 || it.tries !== 6) fails.push('sql intro figures ' + JSON.stringify(it));
    if (sq.review.waiting !== 1 || sq.review.due !== 0) fails.push('review ' + JSON.stringify(sq.review));
    if (!sq.sprint || sq.sprint.ok !== 4 || sq.sprint.ms !== 83000) fails.push('sprint ' + JSON.stringify(sq.sprint));
    if (sum.streak !== 1 || sum.acc.d7.a !== 2 || sum.acc.d7.ok !== 1) fails.push('totals ' + JSON.stringify({ s: sum.streak, acc: sum.acc }));
    if (!sum.tracks.find((r) => r.track === 'cuda').locked) fails.push('cuda not locked in the summary');
    // Open CUDA (C++ past Intermediate): it shows as a track, not locked.
    ['introductory', 'amateur', 'intermediate'].forEach((ti) => g.QUESTIONS.cpp[ti].forEach((q) => app.state.markComplete('cpp', q.id)));
    scr = await runOnce('CUDA open', 35);
    const flat2 = squash(scr.replace(/\n\s+/g, ' '));
    if (flat2.includes('CUDA · locked') || flat2.includes('CUDA unlocks after')) fails.push('CUDA open: still says locked');
    if (!flat2.includes('CUDA · 0/50 · not started')) fails.push('CUDA open: no CUDA line');
    if (!flat2.includes('C++ · 30/50 · Experienced')) fails.push('CUDA open: no C++ line');
    // v4.5: HIP stays locked behind CUDA Intermediate.
    if (!flat2.includes('HIP · locked') || !flat2.includes('HIP unlocks after CUDA Intermediate')) fails.push('CUDA open: no HIP locked line');
    return fails.map((f) => '[' + app.term.cols + ' cols] ' + f);
  });
  {
    const fails = await statsRun(pS);
    const mctx = await newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
    await mctx.addInitScript(initS);
    const mp = await mctx.newPage();
    const mErr = [];
    mp.on('pageerror', (e) => mErr.push(e.message));
    await mp.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await readyS(mp);
    const cols = await mp.evaluate(() => window.__ghost.app.term.cols);
    if (cols > 45) fails.push('375 px terminal has ' + cols + ' columns (expected about 41)');
    (await statsRun(mp)).forEach((f) => fails.push(f));
    // v4.5 (HIP-SPEC D1): every lesson / panel divider fits 41 columns. The
    // four that printed a fixed 40 (concepts, cheatsheet, examples, goto)
    // now use _rule(); six of the seven that already clamped (topics,
    // achievements, stats, sprint board, daily, debrief) are run as well.
    // The seventh, the end-of-sprint report, uses the same clamp and needs
    // a finished sprint; it is not run here.
    const d1 = await mp.evaluate(async () => {
      const g = window.__ghost, { app } = g, t = window.__t, out = [];
      await t.fresh();
      const rules = [];
      const run = async (label, fn) => {
        app.term.clear();
        await fn();
        await new Promise((r) => app.term.write('', r));
        const b = app.term.buffer.active;
        let seen = 0;
        for (let i = 0; i < b.length; i++) {
          const l = b.getLine(i); if (!l) continue;
          const tx = l.translateToString(true);
          if (/^\s*─{10,}\s*$/.test(tx) || (l.isWrapped && /^─+\s*$/.test(tx))) { seen++; rules.push(label + ':' + tx.trim().length); }
          if (l.isWrapped && /─/.test(tx)) out.push(label + ': a divider soft-wraps at ' + app.term.cols + ' cols');
        }
        if (!seen) out.push(label + ': no divider printed');
      };
      const sqlId = g.QUESTIONS.sql.introductory[1].id;
      await run('topics', () => t.typeLine(app, 'topics sql'));
      await run('achievements', () => t.typeLine(app, 'achievements'));
      await run('stats', () => t.typeLine(app, 'stats'));
      await run('sprint board', () => t.typeLine(app, 'sprint board'));
      await run('debrief', () => t.typeLine(app, 'debrief'));
      await run('daily', () => t.typeLine(app, 'daily'));
      if (app.mode !== 'IDLE') await t.typeLine(app, 'exit');
      // goto is the map's preview (a cell click), not a typed command.
      await run('goto', async () => { app.cmdGoto(sqlId); await t.sleep(30); await t.idle(app); });
      // Fix round (UX m4): the whole goto preview is soft-wrap free at 375px
      // (the PREVIEW heading wrapped mid-word), and so are `start` usage
      // (UX m3: the track list split mid-token), the in-track `status`
      // line and `rank` of a locked track. Lesson code lines (concepts,
      // cheatsheet, examples) are content and may wrap: dividers only there.
      const noWrap = async (label, fn) => {
        app.term.clear(); await fn();
        const w = await t.softWraps(app);
        if (w.length) out.push(label + ': soft-wraps at ' + app.term.cols + ' cols: ' + w.join(' | '));
        return t.screen(app);
      };
      const gp = await noWrap('goto', async () => { app.cmdGoto(sqlId); await t.sleep(30); await t.idle(app); });
      if (!/PREVIEW · /.test(gp) || !/\(sql, Introductory\)/.test(gp.replace(/\s+/g, ' '))) out.push('goto heading: ' + gp.slice(0, 200));
      const us = await noWrap('start usage', () => app.cmdStart('nope'));
      if (!us.includes('Usage: start <track>') || !us.replace(/\s+/g, ' ').includes('tracks: python, sql, javascript, rust, cpp, cuda, hip')) out.push('start usage at 375px: ' + us.slice(0, 300));
      await noWrap('rank hip', () => t.typeLine(app, 'rank hip'));
      // `rank` with no track lists all seven (short labels on a phone).
      const act = app.state.state.activeTrack, last = app._lastPromoInfo;
      app.state.state.activeTrack = null; app._lastPromoInfo = null;
      const rk = await noWrap('rank', () => t.typeLine(app, 'rank'));
      app.state.state.activeTrack = act; app._lastPromoInfo = last;
      if (!/\n\s*HIP\s+\S.* INTRO 0\/10/.test(rk)) out.push('rank at 375px has no short HIP row: ' + rk.slice(0, 300));
      await t.typeLine(app, 'start sql');
      const sp = await noWrap('status', async () => { app.cmdStatus(); });
      if (!/track: SQL/.test(sp) || !/done: \d+ of 10/.test(sp.replace(/\s+/g, ' ')) || /gate|authored/.test(sp)) out.push('status: ' + sp.slice(0, 200));
      await run('concepts', () => t.typeLine(app, 'concepts'));
      await run('cheatsheet', () => t.typeLine(app, 'cheatsheet'));
      await run('examples', () => t.typeLine(app, 'examples'));
      await t.typeLine(app, 'exit');
      // The same in HIP, opened by a fixture (C++ and CUDA through
      // Intermediate), once the bank has HIP questions. A HIP lesson may not
      // print a divider yet (concepts land with the bank): only wraps count.
      const Q = g.QUESTIONS;
      let hipEngine = true;
      try { app._engineFor('hip'); } catch (_) { hipEngine = false; }   // lane A2 adds it
      if (hipEngine && ((Q.hip || {}).introductory || []).length && ((Q.cuda || {}).introductory || []).length) {
        ['cpp', 'cuda'].forEach((tr) => ['introductory', 'amateur', 'intermediate'].forEach((ti) => (Q[tr][ti] || []).forEach((q) => app.state.markComplete(tr, q.id))));
        if (!g.trackUnlocked(app.state, 'hip')) out.push('hip fixture: still locked');
        await t.typeLine(app, 'start hip');
        if (app.state.getActiveTrack() !== 'hip') out.push('start hip did not enter the track');
        for (const cmd of ['concepts', 'examples', 'cheatsheet']) {
          app.term.clear();
          await t.typeLine(app, cmd);
          const w = await t.softWraps(app);
          w.filter((x) => /─/.test(x)).forEach((x) => out.push('hip ' + cmd + ': a divider soft-wraps: ' + x));
        }
        await t.typeLine(app, 'exit');
      }
      // Each divider is 2 + 37 cells at 41 columns (39 < 41).
      const long = rules.filter((r) => Number(r.split(':').pop()) > app.term.cols - 2);
      if (long.length) out.push('dividers wider than ' + (app.term.cols - 2) + ' cells: ' + long.join(', '));
      // _rule() itself: 40 at 80 columns, cols - 4 at 41, never under 10.
      const C = app.C, strip = (x) => x.split(C.label).join('').split(C.reset).join('');
      if (strip(app._rule()) !== '  ' + '─'.repeat(Math.max(10, Math.min(40, app.term.cols - 4)))) out.push('_rule() ' + JSON.stringify(strip(app._rule())));
      // Fix round 2 (N3): from 35 to 90 columns `start` usage never
      // soft-wraps and no row starts with a list separator; the whole
      // track list is printed. (N1): from 41 columns up (the 28-day strip
      // row needs 40) the daily block's locked rows wrap
      // at a space, continuation under "LOCKED". With the HIP gate met
      // (C++ and CUDA through Intermediate) an empty bank gives the long
      // "no questions in this build yet" reason; a bank opens HIP instead.
      const cols0 = app.term.cols, rows0 = app.term.rows;
      const tierFix = ['introductory', 'amateur', 'intermediate'];
      ['cpp', 'cuda'].forEach((tr) => tierFix.forEach((ti) => ((g.QUESTIONS[tr] || {})[ti] || []).forEach((q) => app.state.markComplete(tr, q.id))));
      // Gate met: HIP is locked only when the bank has no HIP questions.
      const hipEmpty = !g.trackUnlocked(app.state, 'hip');
      if (!hipEmpty && !((g.QUESTIONS.hip || {}).introductory || []).length) out.push('daily N1 fixture: HIP open with no questions');
      for (let c = 35; c <= 90; c++) {
        app.term.resize(c, rows0);
        app.term.clear(); app.cmdStart('nope');
        let sc = await t.screen(app), w = await t.softWraps(app);
        if (w.length) out.push('start usage soft-wraps at ' + c + ' cols: ' + w.join(' | '));
        const lead = sc.split('\n').filter((l) => /^\s*[|,]/.test(l));
        if (lead.length) out.push('start usage row starts with a separator at ' + c + ' cols: ' + lead.join(' / '));
        if (!sc.replace(/\s+/g, ' ').includes(c >= 56 ? 'start <python|sql|javascript|rust|cpp|cuda|hip>' : 'tracks: python, sql, javascript, rust, cpp, cuda, hip')) out.push('start usage at ' + c + ' cols: ' + sc.trim().slice(0, 200));
        // The daily block's 28-day strip row is 40 cells (v4.4): it is
        // checked from 41 columns (375px) up, as D1 is.
        if (c < 41) continue;
        app.term.clear(); app._dailyBlock(g.localDay());
        sc = await t.screen(app); w = await t.softWraps(app);
        if (w.length) out.push('daily soft-wraps at ' + c + ' cols: ' + w.join(' | '));
        if (hipEmpty) {
          const rows = sc.split('\n');
          const i = rows.findIndex((l) => /^ {2}· HIP {2}LOCKED · /.test(l));
          const flat = i < 0 ? '' : rows.slice(i, i + 3).join(' ').replace(/\s+/g, ' ');
          if (!flat.includes('HIP LOCKED · no questions in this build yet')) out.push('daily HIP row at ' + c + ' cols: ' + JSON.stringify(rows.slice(Math.max(0, i), i + 3)));
          else if (rows[i + 1] && rows[i + 1].trim() && !/^ {2}(?:[·✓] |28)/.test(rows[i + 1]) && !/^ {9}\S/.test(rows[i + 1])) out.push('daily HIP continuation not under LOCKED at ' + c + ' cols: ' + JSON.stringify(rows[i + 1]));
        }
      }
      app.term.resize(cols0, rows0);
      await t.fresh();
      return out;
    });
    d1.forEach((f) => fails.push('375 D1: ' + f));
    (await mp.evaluate(() => window.__cspViolations.slice())).forEach((v) => fails.push('375: CSP ' + v));
    mErr.forEach((e) => fails.push('375: pageerror ' + e));
    await mctx.close();
    report('v4.4.0 stats E2-1: per track and tier from the stores; CUDA locked then open; fits 1280 and 375 px (' + cols + ' cols) with no soft wraps; one sr message; v4.5 D1: no divider soft-wraps at 375 px (concepts, cheatsheet, examples, goto, topics, achievements, stats, sprint board, debrief, daily); no soft wrap at all in goto, start usage, status and rank hip (fix round UX m3, m4); start usage wrap-free with no separator-led row from 35 to 90 cols, the daily block from 41 to 90 (fix round 2 N1, N3)', fails);
  }

  report('v4.4.0 stats E2-2: attempts per day and track from every graded submit; junk, wrong version, oversized and bad entries rejected without throwing; later fields and tracks tolerated', await pS.evaluate(async () => {
    const g = window.__ghost, { app, Stats, PromoStore } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    const day = g.localDay();
    // Real grade path: one wrong and one right SQL submit.
    await t.typeLine(app, 'start sql');
    const q = app.currentQ;
    app.inputBuffer = 'SELECT 1 AS nope'; app.cursorPos = app.inputBuffer.length;
    await app.doSubmit(); await t.idle(app);
    app.inputBuffer = q.expected_query; app.cursorPos = app.inputBuffer.length;
    await app.doSubmit(); await t.idle(app);
    await t.typeLine(app, 'exit');
    const e = (Stats.read().days[day] || {}).sql;
    if (!e || e.a !== 2 || e.ok !== 1) fails.push('after two SQL submits: ' + JSON.stringify(e));
    const raw = (v) => localStorage.setItem(Stats.KEY, v);
    const empty = (label) => { const r = Stats.read(); if (Object.keys(r.days).length || r.since) fails.push(label + ' not rejected: ' + JSON.stringify(r).slice(0, 120)); };
    const cases = [
      ['junk', 'not json{'], ['null', 'null'], ['array', '[1,2]'], ['number', '42'], ['string', '"x"'],
      ['v2', JSON.stringify({ v: 2, days: { [day]: { sql: { a: 1, ok: 1, ms: 1 } } } })],
      ['v missing', JSON.stringify({ days: { [day]: { sql: { a: 1, ok: 1, ms: 1 } } } })],
      ['days array', JSON.stringify({ v: 1, days: [1, 2] })],
      ['oversized', JSON.stringify({ v: 1, days: { [day]: { sql: { a: 1, ok: 1, ms: 1 } } }, pad: 'x'.repeat(33000) })],
    ];
    for (const [label, v] of cases) {
      raw(v);
      try { empty(label); Stats.grade('sql', true); Stats.flush(); } catch (err) { fails.push(label + ' threw ' + err.message); }
      const r = Stats.read();
      if (!r.days[day] || r.days[day].sql.a !== 1) fails.push(label + ': a grade after it did not start a clean record: ' + JSON.stringify(r.days));
    }
    // Bad dates, bad numbers, ok > a, junk track ids, a later release.
    raw(JSON.stringify({ v: 1, future: { x: 1 }, since: 'soon', pre: 'sql',
      days: {
        '2026-02-30': { sql: { a: 1, ok: 1, ms: 1 } }, 'yesterday': { sql: { a: 1 } }, '2026-1-5': { sql: { a: 1 } },
        [day]: { sql: { a: -5, ok: 'x', ms: 1e12, h: 9 }, python: { a: 1e9, ok: 2e9, ms: -1 }, rust: { a: 3, ok: 7, ms: 50 },
                 sycl: { a: 3, ok: 1, ms: 5000, extra: 1 }, 'Bad Id': { a: 1 }, cpp: 'x', javascript: [1] },
      } }));
    let r;
    try { r = Stats.read(); } catch (err) { return fails.concat('read threw ' + err.message); }
    const d = r.days[day] || {};
    if (Object.keys(r.days).join() !== day) fails.push('bad dates kept: ' + Object.keys(r.days).join());
    if (!d.sql || d.sql.a !== 0 || d.sql.ok !== 0 || d.sql.ms !== 86400000) fails.push('sql not clamped: ' + JSON.stringify(d.sql));
    if (!d.python || d.python.a !== 999 || d.python.ok !== 999 || d.python.ms !== 0) fails.push('python not clamped: ' + JSON.stringify(d.python));
    if (!d.rust || d.rust.ok !== 3) fails.push('ok > a not clamped: ' + JSON.stringify(d.rust));
    if (!d.sycl || d.sycl.a !== 3 || d.sycl.ms !== 5000 || 'extra' in d.sycl) fails.push('later track not carried as {a,ok,ms}: ' + JSON.stringify(d.sycl));
    if ('Bad Id' in d || 'cpp' in d || 'javascript' in d) fails.push('junk entries kept: ' + Object.keys(d).join());
    if (r.since !== 0 || r.pre.length) fails.push('bad since / pre kept: ' + JSON.stringify([r.since, r.pre]));
    Stats.grade('sql', true);
    const after = JSON.parse(localStorage.getItem(Stats.KEY));
    if (!after.days[day].sycl || after.days[day].sycl.a !== 3) fails.push('a write dropped the later release\'s track');
    if ('future' in after) fails.push('unknown top-level field written back');
    // Junk track ids cannot push a known track out.
    const many = {};
    for (let i = 0; i < 40; i++) many['zz' + i] = { a: 1, ok: 1, ms: 1 };
    many.sql = { a: 2, ok: 1, ms: 9 };
    raw(JSON.stringify({ v: 1, days: { [day]: many } }));
    r = Stats.read();
    if (!r.days[day].sql || r.days[day].sql.a !== 2) fails.push('junk ids pushed sql out');
    if (Object.keys(r.days[day]).length > Stats.MAX_TRACKS) fails.push('more than ' + Stats.MAX_TRACKS + ' tracks a day kept');
    // `stats` on a corrupt record prints, and a throwing localStorage is survived.
    raw('{"v":1,"days":{"' + day + '":{"sql":{"a":"NaN"}}}}');
    app.term.clear();
    await t.typeLine(app, 'stats');
    if (!(await t.screen(app)).includes('LEARNER STATS')) fails.push('`stats` on a corrupt record printed nothing');
    const set = Storage.prototype.setItem, get = Storage.prototype.getItem;
    try {
      Storage.prototype.setItem = function () { throw new Error('quota'); };
      Stats.grade('python', true);
      Storage.prototype.getItem = function () { throw new Error('denied'); };
      const m = Stats.read();
      if (!m.days[day] || !m.days[day].python) fails.push('memory fallback lost the grade: ' + JSON.stringify(m.days));
      Stats.activity('sql', 1, false); Stats.activity('sql', 2, false); Stats.flush();
      await t.typeLine(app, 'stats');
    } catch (err) { fails.push('throwing storage: ' + err.message); }
    finally { Storage.prototype.setItem = set; Storage.prototype.getItem = get; PromoStore.del(Stats.KEY); }
    return fails;
  }));

  report('v4.4.0 stats E2-2: 90 days x 6 tracks (and x 7) at the clamps fit the 32 KB cap with all 90 days kept; newest 90 days only', await pS.evaluate(() => {
    const g = window.__ghost, { Stats, TRACKS, dayNum, dayKey } = g;
    const fails = [];
    const end = dayNum(g.localDay());
    const make = (ids) => {
      const o = { v: 1, since: Date.now(), pre: TRACKS.slice(), days: {} };
      for (let i = 0; i < 90; i++) {
        const d = dayKey(end - i); o.days[d] = {};
        ids.forEach((tk) => { o.days[d][tk] = { a: 999, ok: 999, ms: 86400000 }; });
      }
      return o;
    };
    // The six v4.4 tracks, and a 7th (HIP, appended to TRACKS in v4.5).
    const SIX = ['python', 'sql', 'javascript', 'rust', 'cpp', 'cuda'];
    const seven = make(SIX.concat(['hip']));
    Stats._write(seven);
    const s7 = localStorage.getItem(Stats.KEY);
    if (s7.length > 32768 || Object.keys(JSON.parse(s7).days).length !== 90) fails.push('7 tracks: ' + s7.length + ' chars, ' + Object.keys(JSON.parse(s7).days).length + ' days kept (want all 90)');
    if (Object.keys(Stats.read().days).length !== 90) fails.push('7 tracks: read-back is not 90 days');
    const full = make(SIX);
    const uncapped = JSON.stringify(full).length;
    Stats._write(full);
    const s = localStorage.getItem(Stats.KEY);
    const kept = Object.keys(JSON.parse(s).days).map(dayNum).sort((a, b) => a - b);
    if (s.length > 32768 || new Blob([s]).size > 32768) fails.push('stored ' + s.length + ' chars / ' + new Blob([s]).size + ' bytes');
    if (kept[kept.length - 1] !== end) fails.push('newest day dropped');
    if (kept.length !== 90) fails.push('only ' + kept.length + ' days kept (want all 90 at 6 tracks)');
    // 16 tracks a day (MAX_TRACKS) at the clamps: over the cap, so the
    // oldest days go first and the newest run stays.
    const ids16 = TRACKS.slice(); for (let i = 0; ids16.length < 16; i++) ids16.push('zz' + i);
    Stats._write(make(ids16));
    const s16 = localStorage.getItem(Stats.KEY);
    const k16 = Object.keys(JSON.parse(s16).days).map(dayNum).sort((a, b) => a - b);
    if (s16.length > 32768 || k16[k16.length - 1] !== end || k16.some((k, i) => i && k !== k16[i - 1] + 1) || k16.length < 30) fails.push('16 tracks: ' + s16.length + ' chars, ' + k16.length + ' days, not the newest run');
    Stats._write(full);
    if (kept.some((k, i) => i && k !== kept[i - 1] + 1)) fails.push('kept days are not the newest run');
    const r = Stats.read();
    if (Object.keys(r.days).length !== kept.length || r.days[dayKey(end)].cuda.a !== 999) fails.push('read-back differs');
    // A small record: 120 days in, the newest 90 out (writer and reader).
    const long = { v: 1, days: {} };
    for (let i = 0; i < 120; i++) long.days[dayKey(end - i)] = { sql: { a: 1, ok: 1, ms: 1000 } };
    localStorage.setItem(Stats.KEY, JSON.stringify(long));
    const r2 = Stats.read();
    const k2 = Object.keys(r2.days).map(dayNum).sort((a, b) => a - b);
    if (k2.length !== 90 || k2[0] !== end - 89 || k2[89] !== end) fails.push('reader kept ' + k2.length + ' days from ' + dayKey(k2[0]));
    Stats._write(long);
    const k3 = Object.keys(JSON.parse(localStorage.getItem(Stats.KEY)).days);
    if (k3.length !== 90) fails.push('writer kept ' + k3.length + ' days');
    g.PromoStore.del(Stats.KEY);
    window.__statsCap = { uncapped, stored: s.length, days: kept.length };
    return fails;
  }));
  {
    const cap = await pS.evaluate(() => window.__statsCap || {});
    console.log('      [size cap] 90 x 6 at the clamps: ' + cap.uncapped + ' chars uncapped -> ' + cap.stored + ' stored (cap 32768), ' + cap.days + ' days kept');
  }

  report('v4.4.0 stats E2-2: active time: 2 min cap per gap, paused while hidden, only in a graded track, written when the page hides', await pS.evaluate(async () => {
    const g = window.__ghost, { app, Stats } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    await t.typeLine(app, 'start sql');
    if (!app.currentQ) return ['no SQL question'];
    const realNow = Date.now;
    let now = realNow.call(Date);
    let hidden = false;
    const setHidden = (h) => { hidden = h; document.dispatchEvent(new Event('visibilitychange')); };
    const key = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', bubbles: true }));
    // Summed over every recorded day: the faked clock runs about 2 h 20 min
    // ahead, so a run started after about 21:40 local crosses midnight and
    // its time lands on two days (fix round: this check failed every
    // evening, at a013fc2 too).
    const ms = () => Object.values(Stats.read().days).reduce((a, d) => a + ((d && d.sql && d.sql.ms) || 0), 0);
    try {
      Date.now = () => now;
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hidden ? 'hidden' : 'visible') });
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
      Stats._mark = null;
      key();                         // mark
      now += 30000; key();           // +30 s
      now += 10 * 60000; key();      // a 10 min gap counts 2 min
      // (credit over STATS_FLUSH_MS is written at once, so count both)
      if (ms() + Stats._pendMs !== 150000) fails.push((ms() + Stats._pendMs) + ' ms after 30 s + capped 10 min (want 150000)');
      setHidden(true);               // writes, drops the mark
      if (ms() !== 150000) fails.push('stored ' + ms() + ' ms after hiding (want 150000)');
      now += 5 * 60000; key();       // input while hidden: nothing
      now += 60000; key();
      if (Stats._pendMs) fails.push('time counted while hidden: ' + Stats._pendMs);
      now += 3600000; setHidden(false);   // an hour hidden: nothing
      now += 20000; key();           // 20 s after showing again
      now += 5000; document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      Stats.flush();
      if (ms() !== 175000) fails.push('stored ' + ms() + ' ms after showing again (want 175000)');
      // Clock moved back: no credit, no throw.
      const b0 = JSON.stringify(Stats.read().days);
      now -= 3600000; key();
      Stats.flush();
      if (JSON.stringify(Stats.read().days) !== b0) fails.push('clock moved back changed the record');
      now += 3600000;
      // Out of a graded track (GHOST>) nothing counts.
      await t.typeLine(app, 'exit');
      const before = JSON.stringify(Stats.read().days);
      Stats._mark = null;
      for (let i = 0; i < 4; i++) { now += 60000; key(); }
      Stats.flush();
      if (JSON.stringify(Stats.read().days) !== before) fails.push('time counted at GHOST>');
      // Scratch is not a graded track either.
      await t.typeLine(app, 'scratch sql');
      for (let i = 0; i < 3; i++) { now += 30000; key(); }
      Stats.flush();
      if (JSON.stringify(Stats.read().days) !== before) fails.push('time counted in scratch');
      await t.typeLine(app, 'exit');
      // pagehide writes pending time too.
      await t.typeLine(app, 'start sql');
      Stats._mark = null; key(); now += 7000; key();
      const b2 = ms();
      window.dispatchEvent(new Event('pagehide'));
      if (ms() !== b2 + 7000) fails.push('pagehide did not write pending time: ' + (ms() - b2));
      // `stats` reads it.
      const sum = Stats.summary(app.state);
      const sq = sum.tracks.find((r) => r.track === 'sql');
      if (sq.time.d7 !== ms() || sum.time.d7 < ms()) fails.push('summary time ' + sq.time.d7 + ' vs stored ' + ms());
      await t.typeLine(app, 'exit');
    } finally {
      Date.now = realNow;
      delete document.visibilityState; delete document.hidden;
      Stats._mark = null;
    }
    if (document.visibilityState !== 'visible' || document.hidden) fails.push('test left visibilityState ' + document.visibilityState);
    return fails;
  }));

  report('v4.4.0 stats E2-2: reset clears ghost.stats.v1; JSON and GT1 imports clear it and no stats figure afterwards comes from before the import', await pS.evaluate(async () => {
    const g = window.__ghost, { app, Stats, Achievements, DailyLog, SprintLog, LearnLog } = g;
    const t = window.__t;
    const fails = [];
    const day = g.localDay();
    const yest = g.dayKey(g.dayNum(day) - 1);
    // Pre-import history in every store `stats` reads.
    const history = () => {
      t.seed();
      g.QUESTIONS.cpp.introductory.slice(0, 2).forEach((q) => { LearnLog.grade(q.id, false); LearnLog.grade(q.id, true); app.state.markComplete('cpp', q.id); });
      DailyLog.credit(yest, 'sql');
      SprintLog.add('python', { ms: 50000, ok: 5, miss: 0, at: Date.now() - 2000 });
      Achievements.award('first_review', { quiet: true });   // a check-only badge (no derive)
      for (let i = 0; i < 5; i++) Stats.grade('sql', i % 2 === 0);
      const old = Stats.read();
      Stats._add(old, yest, 'sql', 9, 3, 600000);
      Stats._write(old);
      Stats.activity('sql', Date.now() - 1000, false); Stats.activity('sql', Date.now(), false);   // pending, unwritten
    };
    // ---- reset
    await t.fresh();
    history();
    await t.typeLine(app, 'reset');
    await t.typeLine(app, 'yes');
    if (localStorage.getItem(Stats.KEY) !== null) fails.push('reset kept ghost.stats.v1: ' + localStorage.getItem(Stats.KEY));
    Stats.flush();
    if (Object.keys(Stats.read().days).length) fails.push('pending time survived reset');
    // ---- import (JSON, then GT1)
    for (const via of ['json', 'code']) {
      await t.fresh();
      // The progress to import, made first: one Python clear, nothing else.
      app.state.markComplete('python', g.QUESTIONS.python.introductory[0].id);
      const payload = via === 'json' ? app.state.exportJson() : app.state.exportCode();
      await t.fresh();
      history();
      const pre = Stats.summary(app.state);
      if (!pre.acc.d30.a || !pre.tracks.find((r) => r.track === 'sql').sprint || !pre.streak) fails.push(via + ': test setup: no pre-import figures');
      await t.sleep(5);
      await t.typeLine(app, 'import ' + payload);
      const raw = JSON.parse(localStorage.getItem(Stats.KEY) || 'null');
      if (!raw || Object.keys(raw.days || {}).length || !(raw.since > 0) || !(raw.pre || []).includes('sql')) fails.push(via + ': stored after import ' + JSON.stringify(raw));
      Stats.flush();   // the pending pre-import time must be gone
      const s = Stats.summary(app.state);
      const bad = [];
      if (s.cleared !== 1) bad.push('cleared ' + s.cleared);
      if (s.acc.d7.a || s.acc.d30.a || s.time.d7 || s.time.d30 || s.time.d90 || Object.keys(s.days).length) bad.push('time / accuracy ' + JSON.stringify([s.acc, s.time]));
      if (s.streak) bad.push('daily streak ' + s.streak);
      if (s.due) bad.push('review due ' + s.due);
      const proved = Achievements.list().filter((a) => a.at && Achievements.def(a.id).derive && Achievements.def(a.id).derive(app.state)).length;
      if (s.achievements.got !== proved) bad.push('achievements ' + s.achievements.got + ' (progress proves ' + proved + ')');
      s.tracks.forEach((r) => {
        if (r.locked) return;
        if (r.sprint || r.daily || r.last || r.missed.length || r.unrecorded !== (r.track === 'python' ? 1 : 0)) bad.push(r.track + ' ' + JSON.stringify({ sp: r.sprint, d: r.daily, l: r.last, m: r.missed, u: r.unrecorded }));
        if (r.review.due || r.review.waiting || r.review.submits || r.review.passed) bad.push(r.track + ' review ' + JSON.stringify(r.review));
        if (r.time.d90 || r.acc.d30.a) bad.push(r.track + ' time / accuracy');
        r.tiers.forEach((x) => { if (x.rec || x.first || x.hint || x.tries || x.touched) bad.push(r.track + ' ' + x.tier + ' ' + JSON.stringify(x)); });
        if (r.started !== (r.track === 'python')) bad.push(r.track + ' started=' + r.started);
      });
      bad.forEach((b) => fails.push(via + ' import: pre-import figure: ' + b));
      app.term.clear();
      await t.typeLine(app, 'stats');
      const scr = (await t.screen(app)).replace(/\n\s+/g, ' ');
      ['sprint best', 'most missed', 'daily today', 'last practice today'].forEach((w) => { if (scr.includes(w)) fails.push(via + ': `stats` shows ' + w + ' after import'); });
      if (!scr.includes('Since the import on ' + day)) fails.push(via + ': no since-import note');
      // The kept device stores still hold their records (rules unchanged).
      if (!SprintLog.best('sql') || !DailyLog.isDone(day, 'sql')) fails.push(via + ': import changed the sprint / daily stores');
      // New work after the import counts.
      Stats.grade('python', true);
      SprintLog.add('python', { ms: 40000, ok: 5, miss: 0, at: Date.now() + 10 });
      DailyLog.credit(day, 'python');
      const s2 = Stats.summary(app.state);
      const py = s2.tracks.find((r) => r.track === 'python');
      if (s2.acc.d7.a !== 1 || !py.sprint || py.sprint.ms !== 40000 || py.daily !== day || s2.streak !== 1) fails.push(via + ': post-import work missing ' + JSON.stringify({ acc: s2.acc.d7, sp: py.sprint, d: py.daily, st: s2.streak }));
      if (s2.tracks.find((r) => r.track === 'sql').daily) fails.push(via + ': the sql drill done before the import counts');
    }
    // A reset after an import drops `since` with everything else.
    await t.typeLine(app, 'reset');
    await t.typeLine(app, 'yes');
    if (localStorage.getItem(Stats.KEY) !== null) fails.push('reset after import kept the key');
    return fails;
  }));

  {
    const fails = [];
    const nonBlob = [];
    const onReq = (r) => { const u = r.url(); if (!u.startsWith('blob:') && !u.startsWith('data:')) nonBlob.push(r.method() + ' ' + u); };
    await pS.evaluate(async () => {
      const g = window.__ghost, t = window.__t;
      await t.fresh(); t.seed(); g.Stats.grade('sql', true);
    });
    await pS.waitForTimeout(300);
    pS.on('request', onReq);
    const grab = async (line) => {
      const [dl] = await Promise.all([
        pS.waitForEvent('download', { timeout: 10000 }),
        pS.evaluate((l) => { const { app } = window.__ghost; app.onData(l + '\r'); }, line),
      ]);
      await pS.evaluate(() => window.__t.idle(window.__ghost.app));
      return { name: dl.suggestedFilename(), text: fs.readFileSync(await dl.path(), 'utf8'), url: dl.url() };
    };
    try {
      const j = await grab('stats export');
      if (!/^ghost-stats-\d{4}-\d\d-\d\d\.json$/.test(j.name)) fails.push('JSON name ' + j.name);
      if (!j.url.startsWith('blob:')) fails.push('JSON download URL is not a blob: ' + j.url.slice(0, 40));
      let o = null;
      try { o = JSON.parse(j.text); } catch (e) { fails.push('JSON does not parse: ' + e.message); }
      if (o) {
        if (o.kind !== 'ghost-training-stats' || o.v !== 1) fails.push('JSON kind ' + o.kind);
        if (!o.tracks || !o.tracks.cuda || o.tracks.cuda.locked !== true) fails.push('JSON cuda not locked');
        if (!o.tracks.sql || o.tracks.sql.tiers[0].recorded !== 4 || o.tracks.sql.tiers[0].firstTryPct !== 50) fails.push('JSON sql tier ' + JSON.stringify(o.tracks.sql && o.tracks.sql.tiers[0]));
        const today = await pS.evaluate(() => window.__ghost.localDay());
        if (!o.days || !o.days[today] || o.days[today].sql.a !== 1) fails.push('JSON days ' + JSON.stringify(o.days));
      }
      const c = await grab('stats export csv');
      if (!/^ghost-stats-\d{4}-\d\d-\d\d\.csv$/.test(c.name)) fails.push('CSV name ' + c.name);
      const lines = c.text.split('\r\n');
      if (lines[0] !== 'section,track,tier,day,metric,value') fails.push('CSV header ' + JSON.stringify(lines[0]));
      if (lines.length < 40 || lines[lines.length - 1] !== '') fails.push('CSV has ' + lines.length + ' lines / no final CRLF');
      if (!lines.includes('tier,sql,introductory,,firstTryPct,50')) fails.push('CSV lacks the sql intro first-try row');
      if (c.text.replace(/\r\n/g, '').includes('\n')) fails.push('CSV has a bare LF');
      // In a track the exact form is a meta-command and downloads too.
      await pS.evaluate(async () => { await window.__t.typeLine(window.__ghost.app, 'start sql'); });
      const a0 = await pS.evaluate(() => window.__ghost.app.state.sessionAttempts);
      const c2 = await grab('stats export csv');
      const st = await pS.evaluate(() => ({ mode: window.__ghost.app.mode, a: window.__ghost.app.state.sessionAttempts }));
      if (!c2.name.endsWith('.csv') || st.mode !== 'TRACK' || st.a !== a0) fails.push('in-track export: ' + JSON.stringify([c2.name, st, a0]));
      await pS.evaluate(async () => { await window.__t.typeLine(window.__ghost.app, 'exit'); });
    } catch (e) { fails.push('download: ' + e.message); }
    pS.off('request', onReq);
    nonBlob.forEach((r) => fails.push('network request during export: ' + r));
    // Escaping: the cell function and a hostile value through the CSV writer.
    (await pS.evaluate(() => {
      const { Stats, app } = window.__ghost;
      const out = [];
      const cases = [
        ['=SUM(A1)', '\'=SUM(A1)'], ['+1', '\'+1'], ['-2', '\'-2'], ['@x', '\'@x'], ['\tx', '\'\tx'],
        ['a,b', '"a,b"'], ['say "hi"', '"say ""hi"""'], ['line\nbreak', '"line\nbreak"'], ['cr\rx', '"cr\rx"'],
        ['=a,"b"', '"\'=a,""b"""'], ['\rx', '"\'\rx"'], ['plain', 'plain'], [null, ''], [undefined, ''], [12, '12'], [0, '0'],
      ];
      cases.forEach(([v, want]) => { const got = Stats.csvCell(v); if (got !== want) out.push('csvCell(' + JSON.stringify(v) + ') = ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); });
      const sum = Stats.summary(app.state);
      sum.tracks.find((r) => r.track === 'sql').missed = [{ qid: '=HYPERLINK("http://x","y")', n: 2 }, { qid: 'a\r\nb,c', n: 1 }];
      const csv = Stats.exportCsv(sum);
      if (!csv.includes('"\'=HYPERLINK(""http://x"",""y"")"')) out.push('hostile formula not neutralised in the CSV');
      if (!csv.includes('"a\r\nb,c"')) out.push('CRLF / comma value not quoted');
      if (/(^|,)[=+@]/m.test(csv)) out.push('a cell starts with a formula character');
      // No HTML insertion anywhere in the stats code.
      const src = Object.values(Stats).filter((f) => typeof f === 'function').map((f) => f.toString()).join('\n') + app.cmdStats.toString();
      if (/innerHTML|outerHTML|insertAdjacentHTML/.test(src)) out.push('stats code uses HTML insertion');
      return out;
    })).forEach((f) => fails.push(f));
    (await pS.evaluate(() => window.__cspViolations.slice())).forEach((v) => fails.push('CSP: ' + v));
    report('v4.4.0 stats E2-3: `stats export` JSON and `stats export csv` download through a Blob (download event), no network, no CSP violation; CSV cells escaped, no innerHTML', fails);
  }

  // -- v4.4.0 stats fix round (verifier findings) --
  // A page-side throw is a failure of that check, not the end of the run.
  const safeS = (pg, fn, arg) => pg.evaluate(fn, arg).catch((e) => ['evaluate threw: ' + String(e.message).split('\n')[0]]);
  report('v4.4.0 stats fix: 7-, 30- and 90-day window edges (day -6 in, -7 out; -29 in, -30 out; -89 in, -90 out)', await safeS(pS, async () => {
    const g = window.__ghost, { app, Stats, dayNum, dayKey } = g;
    const fails = [];
    await window.__t.fresh();
    const end = dayNum(g.localDay());
    const days = {};
    [[0, 1], [6, 2], [7, 4], [29, 8], [30, 16], [89, 32], [90, 64]].forEach(([back, a]) => { days[dayKey(end - back)] = { sql: { a, ok: a, ms: a * 1000 } }; });
    localStorage.setItem(Stats.KEY, JSON.stringify({ v: 1, days }));
    const w = (n) => Stats.window(n).all;
    if (w(7).a !== 3) fails.push('7d a ' + w(7).a + ' (want 3)');
    if (w(30).a !== 15) fails.push('30d a ' + w(30).a + ' (want 15)');
    if (w(90).a !== 63) fails.push('90d a ' + w(90).a + ' (want 63)');
    const s = Stats.summary(app.state);
    if (s.acc.d7.a !== 3 || s.acc.d30.a !== 15 || s.time.d90 !== 63000) fails.push('summary ' + JSON.stringify([s.acc, s.time]));
    g.PromoStore.del(Stats.KEY);
    return fails;
  }));

  report('v4.4.0 stats fix: stored ids constructor / prototype / all are rejected; the headline is the sum of the TRACKS rows; Object.prototype untouched', await safeS(pS, async () => {
    const g = window.__ghost, { app, Stats } = g;
    const fails = [];
    await window.__t.fresh();
    const day = g.localDay();
    localStorage.setItem(Stats.KEY, JSON.stringify({ v: 1, pre: ['constructor', 'sql'], days: { [day]: {
      sql: { a: 2, ok: 2, ms: 1000 }, constructor: { a: 3, ok: 1, ms: 5 }, all: { a: 5, ok: 5, ms: 1000 }, prototype: { a: 1, ok: 1, ms: 1 }, sycl: { a: 3, ok: 1, ms: 7 } } } }));
    const r = Stats.read();
    const keys = Object.keys(r.days[day] || {}).sort().join();
    if (keys !== 'sql,sycl') fails.push('kept ids ' + keys + ' (want sql,sycl)');
    if (r.pre.join() !== 'sql') fails.push('pre ' + r.pre.join());
    const s = Stats.summary(app.state);
    if (s.acc.d7.a !== 2 || s.acc.d7.ok !== 2 || s.time.d7 !== 1000) fails.push('headline ' + JSON.stringify([s.acc.d7, s.time.d7]) + ' (want the SQL row: 2/2, 1000 ms)');
    if (Object.a !== undefined || Object.ok !== undefined || Object.ms !== undefined) fails.push('Object.a/ok/ms set: ' + [Object.a, Object.ok, Object.ms]);
    if (!s.days[day].sycl || s.days[day].sycl.a !== 3) fails.push('later track not kept for the export');
    // Even an unvalidated source cannot reach Object through window().
    const w = Stats.window(7, day, { days: { [day]: { constructor: { a: 1, ok: 1, ms: 1 }, sql: { a: 1, ok: 0, ms: 0 } } } });
    if (Object.a !== undefined || w.all.a !== 1 || w.by.constructor.a !== 1) fails.push('window() on raw ids: ' + JSON.stringify(w));
    g.PromoStore.del(Stats.KEY);
    return fails;
  }));

  report('v4.4.0 stats fix: day keys after tomorrow never crowd out real days; grades still recorded; a future day is not "today"', await safeS(pS, async () => {
    const g = window.__ghost, { app, Stats, dayNum, dayKey } = g;
    const fails = [];
    await window.__t.fresh();
    const today = g.localDay(), end = dayNum(today), yest = dayKey(end - 1);
    const days = { [yest]: { sql: { a: 4, ok: 2, ms: 0 } } };
    for (let i = 0; i < 95; i++) days[dayKey(end + 365 + i)] = { sql: { a: 1, ok: 1, ms: 0 } };
    localStorage.setItem(Stats.KEY, JSON.stringify({ v: 1, days }));
    let r = Stats.read();
    if (!r.days[yest]) fails.push('reader dropped yesterday for future days');
    if (Object.keys(r.days).length !== 90) fails.push('reader kept ' + Object.keys(r.days).length + ' days');
    Stats.grade('sql', true); Stats.grade('sql', false);
    r = Stats.read();
    const st = JSON.parse(localStorage.getItem(Stats.KEY));
    if (!st.days[today] || st.days[today].sql.a !== 2) fails.push('grades today not stored: ' + JSON.stringify(st.days[today]));
    if (!st.days[yest]) fails.push('writer dropped yesterday');
    if (Object.keys(st.days).length !== 90) fails.push('writer kept ' + Object.keys(st.days).length + ' days');
    const far = dayKey(end + 365 + 94);
    if (st.days[far]) fails.push('the farthest future day was kept before a nearer one');
    const s = Stats.summary(app.state);
    if (s.acc.d7.a !== 6) fails.push('7d a ' + s.acc.d7.a + ' (want 6: today 2 + yesterday 4)');
    const sq = s.tracks.find((x) => x.track === 'sql');
    if (sq.last !== today) fails.push('last practice ' + sq.last + ' (want today, not a future day)');
    const fut = dayKey(end + 3);
    if (Stats.ago(fut, today) !== fut) fails.push('ago(future) = ' + Stats.ago(fut, today));
    // A clock that was set back: all real days look "future"; they fill
    // the 90 and are not wiped by today's grade.
    const back = {};
    for (let i = 0; i < 60; i++) back[dayKey(end + 100 + i)] = { sql: { a: 1, ok: 1, ms: 0 } };
    localStorage.setItem(Stats.KEY, JSON.stringify({ v: 1, days: back }));
    Stats.grade('sql', true);
    const k = Object.keys(JSON.parse(localStorage.getItem(Stats.KEY)).days);
    if (k.length !== 61) fails.push('clock set back: ' + k.length + ' days kept (want 60 + today)');
    g.PromoStore.del(Stats.KEY);
    return fails;
  }));

  report('v4.4.0 stats fix: a `since` more than a day ahead becomes now (saved once): post-import records then count, active time is kept', await safeS(pS, async () => {
    const g = window.__ghost, { app, Stats, SprintLog } = g;
    const fails = [];
    await window.__t.fresh();
    SprintLog.add('sql', { ms: 60000, ok: 4, miss: 1, at: Date.now() - 5000 });
    localStorage.setItem(Stats.KEY, JSON.stringify({ v: 1, days: {}, since: 9999999999999 }));
    const t0 = Date.now();
    const r = Stats.read();
    if (!(r.since >= t0 && r.since <= Date.now())) fails.push('since read as ' + r.since);
    const st = JSON.parse(localStorage.getItem(Stats.KEY));
    if (st.since !== r.since) fails.push('clamped since not saved: ' + st.since);
    // The run from before it stays out (no pre-import figure) ...
    if (Stats.summary(app.state).tracks.find((x) => x.track === 'sql').sprint) fails.push('a run from before the clamped since counted');
    // ... and runs and time after it count.
    await window.__t.sleep(5);
    SprintLog.add('sql', { ms: 70000, ok: 3, miss: 2, at: Date.now() });
    const sp = Stats.summary(app.state).tracks.find((x) => x.track === 'sql').sprint;
    if (!sp || sp.ok !== 3) fails.push('post-clamp sprint run not shown: ' + JSON.stringify(sp));
    Stats._mark = null;
    const n = Date.now();
    Stats.activity('sql', n + 1000, false); Stats.activity('sql', n + 4000, false); Stats.flush();
    const e = (Stats.read().days[g.localDay(n + 4000)] || {}).sql;
    if (!e || e.ms !== 3000) fails.push('active time after the clamp: ' + JSON.stringify(e));
    if (Stats.summary(app.state).since > Date.now()) fails.push('summary since in the future');
    // A `since` up to a day ahead is kept as is, and does not drop active time.
    localStorage.setItem(Stats.KEY, JSON.stringify({ v: 1, days: {}, since: Date.now() + 3600000 }));
    Stats._mark = null;
    const n2 = Date.now();
    Stats.activity('sql', n2 + 1000, false); Stats.activity('sql', n2 + 6000, false); Stats.flush();
    const e2 = (Stats.read().days[g.localDay(n2 + 6000)] || {}).sql;
    if (!e2 || e2.ms !== 5000) fails.push('active time under a since 1 h ahead: ' + JSON.stringify(e2));
    g.PromoStore.del(Stats.KEY);
    return fails;
  }));

  report('v4.4.0 stats fix: a gap across local midnight is split between the two days', await safeS(pS, async () => {
    const g = window.__ghost, { Stats } = g;
    const fails = [];
    await window.__t.fresh();
    const mid = new Date(); mid.setDate(mid.getDate() - 1); mid.setHours(0, 0, 0, 0);   // last midnight but one
    const m = mid.getTime();
    Stats._mark = null;
    Stats.activity('sql', m - 60000, false);    // 23:59:00
    Stats.activity('sql', m + 30000, false);    // 00:00:30
    Stats.flush();
    const r = Stats.read();
    const before = (r.days[g.localDay(m - 1)] || {}).sql, after = (r.days[g.localDay(m)] || {}).sql;
    if (!before || before.ms !== 60000 || !after || after.ms !== 30000) fails.push('split ' + JSON.stringify([before, after]) + ' (want 60000 / 30000)');
    Stats._mark = null;
    g.PromoStore.del(Stats.KEY);
    return fails;
  }));

  report('v4.4.0 stats fix: an import whose stats write fails leaves no pre-import day on disk (also after a reload)', await (async () => {
    const fails = await safeS(pS, async () => {
      const g = window.__ghost, { app, Stats } = g;
      const t = window.__t;
      const fails = [];
      await t.fresh();
      app.state.markComplete('python', g.QUESTIONS.python.introductory[0].id);
      const payload = app.state.exportJson();
      await t.fresh();
      for (let i = 0; i < 4; i++) Stats.grade('sql', i < 2);
      const set = Storage.prototype.setItem;
      try {
        Storage.prototype.setItem = function (k, v) { if (k === 'ghost.stats.v1') throw new Error('quota'); return set.call(this, k, v); };
        await t.typeLine(app, 'import ' + payload);
      } finally { Storage.prototype.setItem = set; }
      const raw = localStorage.getItem(Stats.KEY);
      if (raw !== null && Object.keys((JSON.parse(raw) || {}).days || {}).length) fails.push('pre-import days still on disk: ' + raw);
      if (Stats.summary(app.state).acc.d7.a) fails.push('pre-import accuracy in this page');
      return fails;
    });
    (await pS.evaluate(() => window.__cspViolations.slice())).forEach((v) => fails.push('CSP before the reload: ' + v));
    await pS.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
    await readyS(pS);
    const after = await pS.evaluate(() => {
      const g = window.__ghost, s = g.Stats.summary(g.app.state);
      return { a: s.acc.d7.a, cleared: s.cleared };
    });
    if (after.a) fails.push('after a reload: pre-import 7d attempts ' + after.a);
    if (after.cleared !== 1) fails.push('after a reload: the import itself was lost (cleared ' + after.cleared + ')');
    return fails;
  })());

  report('v4.4.0 stats fix: time held in another tab from before an import or reset there is dropped; time after it counts', await (async () => {
    const fails = [];
    const pA = await ctxS.newPage();
    pA.on('pageerror', (e) => pSErrors.push('tab A: ' + e.message));
    try {
      await pA.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await readyS(pA);
      const payload = await pS.evaluate(async () => {
        const g = window.__ghost, { app } = g;
        await window.__t.fresh();
        app.state.markComplete('python', g.QUESTIONS.python.introductory[0].id);
        const p = app.state.exportJson();
        await window.__t.fresh();
        return p;
      });
      // 12 s of held time ending `off` ms from now.
      const hold = (off = 0) => pA.evaluate((o) => {
        const S = window.__ghost.Stats, n = Date.now() + o;
        S._mark = null; S.activity('sql', n - 12000, false); S.activity('sql', n, false);
        return S._pendMs;
      }, off);
      const day = await pA.evaluate(() => window.__ghost.localDay());
      const storedMs = (pg) => pg.evaluate((d) => { const r = JSON.parse(localStorage.getItem('ghost.stats.v1') || 'null'); return r && r.days && r.days[d] && r.days[d].sql ? r.days[d].sql.ms : 0; }, day);
      // 1. Import in tab S while tab A holds 12 s from before it.
      if ((await hold()) !== 12000) fails.push('setup: tab A holds no time');
      await pS.evaluate(async (p) => { await window.__t.typeLine(window.__ghost.app, 'import ' + p); }, payload);
      await pA.waitForFunction(() => window.__ghost.Stats._pendMs === 0, null, { timeout: 5000 }).catch(() => {});   // the storage event (the since check covers a miss)
      await pA.evaluate(() => { window.__ghost.Stats.flush(); window.dispatchEvent(new Event('pagehide')); });
      if (await storedMs(pS)) fails.push('import: tab A wrote ' + (await storedMs(pS)) + ' ms of pre-import time');
      if (await pS.evaluate(() => window.__ghost.Stats.summary(window.__ghost.app.state).time.d7)) fails.push('import: `stats` shows pre-import time');
      // 2. Same, without the storage event (it can be missed): the flush
      //    itself compares the held time with `since`.
      await hold();
      await pA.evaluate(() => {
        const S = window.__ghost.Stats;
        localStorage.setItem(S.KEY, JSON.stringify({ v: 1, days: {}, since: Date.now() }));   // same tab: no event
        S.flush();
      });
      if (await storedMs(pA)) fails.push('since check: pre-import time written');
      // 3. Time after the import counts.
      await hold(13000);   // starts after that `since`
      await pA.evaluate(() => window.__ghost.Stats.flush());
      if ((await storedMs(pA)) !== 12000) fails.push('post-import time not written: ' + (await storedMs(pA)));
      // 4. Reset in tab S while tab A holds time: nothing comes back.
      await hold();
      await pS.evaluate(async () => { const app = window.__ghost.app; await window.__t.typeLine(app, 'reset'); await window.__t.typeLine(app, 'yes'); });
      await pA.waitForFunction(() => window.__ghost.Stats._pendMs === 0, null, { timeout: 5000 }).catch(() => fails.push('reset: no storage event reached tab A in 5 s'));
      await pA.evaluate(() => window.__ghost.Stats.flush());
      if (await pS.evaluate(() => localStorage.getItem('ghost.stats.v1')) !== null) fails.push('reset: tab A wrote held time back: ' + (await pS.evaluate(() => localStorage.getItem('ghost.stats.v1'))));
    } catch (e) { fails.push('threw: ' + String(e.message).split('\n')[0]); }
    finally { await pA.close(); }
    return fails;
  })());

  report('v4.4.0 stats fix: after an import, a sprint run that misses the kept top-5 board and an achievement held from before it that passes again are counted', await safeS(pS, async () => {
    const g = window.__ghost, { app, Stats, SprintLog, Achievements, QUESTIONS } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    app.state.markComplete('python', QUESTIONS.python.introductory[0].id);
    const payload = app.state.exportJson();
    await t.fresh();
    for (let i = 0; i < 5; i++) SprintLog.add('sql', { ms: 30000 + i, ok: 5, miss: 0, at: Date.now() - 10000 });
    Achievements.award('streak_10', { quiet: true });
    const at0 = (Achievements.list().find((a) => a.id === 'streak_10') || {}).at;
    await t.sleep(5);
    await t.typeLine(app, 'import ' + payload);
    let s = Stats.summary(app.state);
    const got0 = s.achievements.got;
    if (s.tracks.find((x) => x.track === 'sql').sprint) fails.push('setup: pre-import sprint counted');
    // A finished 3/5 run through the real close path.
    await t.sleep(5);
    app._practice = { kind: 'sprint', track: 'sql', items: [1, 2, 3, 4, 5], results: [], ok: 3, miss: 2, t0: Date.now() - 61000, ms: 0, qid: null, finished: false, record: null };
    app._sprintClose();
    if (app._practice.record.rank !== 0) fails.push('setup: the 3/5 run reached the board (rank ' + app._practice.record.rank + ')');
    app._practice = null;
    s = Stats.summary(app.state);
    const sp = s.tracks.find((x) => x.track === 'sql').sprint;
    if (!sp || sp.ok !== 3 || sp.ms < 60000) fails.push('post-import run not shown: ' + JSON.stringify(sp));
    // A worse run later does not replace it; a better one does.
    Stats.sprint('sql', { ok: 2, ms: 1000, at: Date.now() });
    if (Stats.read().sb.sql.ok !== 3) fails.push('a worse run replaced the best');
    Stats.sprint('sql', { ok: 3, ms: 50000, at: Date.now() });
    if (Stats.read().sb.sql.ms !== 50000) fails.push('a faster run did not replace the best');
    // streak_10 held from before: the real grade path re-checks it.
    app.state.streak = 12;
    const q = QUESTIONS.sql.introductory[0];
    const { earned } = app._learnGrade(q, 'sql', true, false, null, false);
    s = Stats.summary(app.state);
    if (earned.some((d) => d.id === 'streak_10')) fails.push('streak_10 awarded twice');
    if (s.achievements.got !== got0 + earned.length + 1) fails.push('streak_10 passed again but not counted: ' + got0 + ' + ' + earned.length + ' new -> ' + s.achievements.got);
    if ((Achievements.list().find((a) => a.id === 'streak_10') || {}).at !== at0) fails.push('streak_10 re-stamped in ghost.achv.v1');
    // Junk sb / ra are rejected; neither is kept without `since`.
    localStorage.setItem(Stats.KEY, JSON.stringify({ v: 1, days: {}, since: Date.now(), sb: { sql: { ok: 'x', ms: -1, at: 1 }, constructor: { ok: 1, ms: 1, at: Date.now() }, rust: 5 }, ra: ['streak_10', 'Bad Id', 7, 'streak_10'] }));
    const r = Stats.read();
    if (Object.keys(r.sb).length || r.ra.join() !== 'streak_10') fails.push('junk sb / ra kept: ' + JSON.stringify([r.sb, r.ra]));
    localStorage.setItem(Stats.KEY, JSON.stringify({ v: 1, days: {}, sb: { sql: { ok: 5, ms: 1, at: Date.now() } }, ra: ['streak_10'] }));
    const r2 = Stats.read();
    if (Object.keys(r2.sb).length || r2.ra.length) fails.push('sb / ra kept with no since');
    // An sb run no sprint can produce (ok over SPRINT_SIZE, ms over 10 h) is rejected, not clamped.
    const sn = Date.now();
    localStorage.setItem(Stats.KEY, JSON.stringify({ v: 1, days: {}, since: sn - 1000, sb: { sql: { ok: 99, ms: 0, at: sn }, python: { ok: 3, ms: 4e7, at: sn }, rust: { ok: 4, ms: 61000, at: sn } } }));
    const r3 = Stats.read();
    if (Object.keys(r3.sb).join() !== 'rust') fails.push('impossible sb runs kept: ' + JSON.stringify(r3.sb));
    Stats.sprint('sql', { ok: 99, ms: 1, at: Date.now() });
    if (Stats.read().sb.sql) fails.push('Stats.sprint stored an impossible run');
    const sp3 = Stats.summary(app.state).tracks.find((x) => x.track === 'sql').sprint;
    if (sp3 && sp3.ok > sp3.of) fails.push('impossible sprint best shown: ' + JSON.stringify(sp3));
    g.PromoStore.del(Stats.KEY);
    return fails;
  }));

  report('v4.4.0 stats fix: UX: help row padded, reset names stats, `stats` refused during a sprint (question kept), no-break units, empty state, trend legend, spoken announcement, usage announced', await safeS(pS, async () => {
    const g = window.__ghost, { app, Stats } = g;
    const t = window.__t;
    const fails = [];
    await t.fresh();
    // Reset prompts name stats (both forms).
    app.term.clear();
    await t.typeLine(app, 'reset');
    if (!/and your stats with them/.test((await t.screen(app)).replace(/\s+/g, ' '))) fails.push('zero-completion reset prompt does not name stats');
    await t.typeLine(app, 'no');
    app.state.markComplete('sql', g.QUESTIONS.sql.introductory[0].id);
    app.term.clear();
    await t.typeLine(app, 'reset');
    if (!/daily-drill history and stats on this device are cleared too/.test((await t.screen(app)).replace(/\s+/g, ' '))) fails.push('reset prompt does not name stats');
    await t.typeLine(app, 'no');
    // Empty state and legend.
    await t.fresh();
    app.term.clear();
    let log = t.liveLog();
    await t.typeLine(app, 'stats');
    log.stop();
    let scr = (await t.screen(app)).replace(/\s+/g, ' ');
    if (!scr.includes('no graded submits in 30 days')) fails.push('empty state: no "no graded submits in 30 days"');
    if (!scr.includes('Nothing recorded yet. Type `start sql`')) fails.push('empty state: no next step');
    if (!scr.includes('↑ / ↓ = 7-day accuracy')) fails.push('trend marks not explained');
    if (log.msgs.length !== 1 || !/Time on task over the last 7 days: 0 seconds\./.test(log.msgs[0] || '')) fails.push('announcement: ' + JSON.stringify(log.msgs));
    // Units stay with their numbers.
    if (Stats.dur(3900000) !== '1h 05m') fails.push('dur ' + JSON.stringify(Stats.dur(3900000)));
    if (typeof Stats.spoken !== 'function') fails.push('no Stats.spoken()');
    else if (Stats.spoken(3900000) !== '1 hour 5 minutes' || Stats.spoken(60000) !== '1 minute' || Stats.spoken(2000) !== '2 seconds') fails.push('spoken ' + [Stats.spoken(3900000), Stats.spoken(60000), Stats.spoken(2000)]);
    // A bad argument: usage, one announcement.
    log = t.liveLog();
    await t.typeLine(app, 'stats nope');
    log.stop();
    if (log.msgs.length !== 1 || !/^Usage: stats/.test(log.msgs[0] || '')) fails.push('usage announcement: ' + JSON.stringify(log.msgs));
    // During a sprint `stats` is one line; the question and clock stay.
    await t.typeLine(app, 'sprint sql');
    const P = app._practice;
    if (!P || P.kind !== 'sprint') return fails.concat('setup: no sprint');
    const q0 = app.currentQ && app.currentQ.id, t0 = P.t0;
    const att = () => { const e = (Stats.read().days[g.localDay()] || {}).sql; return e ? e.a : 0; };
    const n0 = att();
    app.term.clear();
    log = t.liveLog();
    await t.typeLine(app, 'stats');
    log.stop();
    scr = await t.screen(app);
    if (scr.includes('LEARNER STATS')) fails.push('full stats printed during a sprint');
    if (!scr.includes('`stats` is available after the sprint')) fails.push('no sprint notice: ' + scr.slice(-200));
    if (log.msgs.length !== 1) fails.push('sprint notice announcements ' + JSON.stringify(log.msgs));
    if (!app._sprintRunning() || app._practice !== P || P.t0 !== t0 || (app.currentQ && app.currentQ.id) !== q0) fails.push('sprint state changed');
    if (att() !== n0) fails.push('`stats` was graded during a sprint');
    app.onData('\x1b'); await t.idle(app);
    if (app._sprintRunning()) app._practice = null;
    await t.typeLine(app, 'exit');
    return fails;
  }));

  report('v4.4.0 stats page: no CSP violations, no page errors', await pS.evaluate(() => window.__cspViolations.slice()).then((v) => {
    const fails = v.map((x) => 'CSP: ' + x);
    pSErrors.forEach((e) => fails.push('pageerror: ' + e));
    return fails;
  }));
  await ctxS.close();
}
// ---- end v4.4.0 stats ----

// -------------------------------------------------------------- page level
report('page: no CSP violations, no page errors', await page.evaluate(() => window.__cspViolations.slice()).then((v) => {
  const fails = v.map((x) => 'CSP: ' + x);
  pageErrors.forEach((e) => fails.push('pageerror: ' + e));
  return fails;
}));

{
  const fails = [];
  const info = await page.evaluate(async () => {
    const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(() => r(null), 10000))]);
    if (!reg) return { error: 'no service worker became ready' };
    const keys = [];
    for (const name of await caches.keys()) {
      const c = await caches.open(name);
      for (const req of await c.keys()) keys.push(new URL(req.url).pathname.split('/').pop() + new URL(req.url).search);
    }
    return { script: reg.active && reg.active.scriptURL, keys };
  });
  if (info.error) fails.push(info.error);
  else {
    if (!/bundle=/.test(info.script || '')) fails.push('sw registered without asset versions: ' + info.script);
    if (!/themeboot=[0-9a-f]{12}/.test(info.script || '')) fails.push('sw registered without the theme-boot.js version: ' + info.script);
    for (const f of ['content-bundle.js?v=', 'beginner-bundle.js?v=', 'pyodide-worker.js?v=', 'sql-worker.js?v=', 'theme-boot.js?v=']) {
      if (!info.keys.some((k) => k.startsWith(f))) fails.push('not precached: ' + f);
    }
    if (info.keys.some((k) => k === 'content-bundle.js')) fails.push('unversioned content-bundle.js still cached');
  }
  // Offline reload: the shell, the bundle, and SQL still work.
  await context.setOffline(true);
  try {
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForFunction(() => window.__ghost && window.__ghost.app, { timeout: 20000 });
    const off = await page.evaluate(async () => {
      const { app, QUESTIONS } = window.__ghost;
      const t0 = Date.now();
      while (!(app.sql.ready || app.sql.failed) && Date.now() - t0 < 15000) await new Promise((r) => setTimeout(r, 50));
      while (!(window.CONTENT_BUNDLE && window.BEGINNER_BUNDLE) && Date.now() - t0 < 15000) await new Promise((r) => setTimeout(r, 50));
      const q = QUESTIONS.sql.introductory[0];
      const r = app.sql.ready ? await app.sql.evaluate(q.expected_query, q) : { ok: false, detail: app.sql.failReason };
      return { bundle: !!window.CONTENT_BUNDLE, beginner: !!window.BEGINNER_BUNDLE, sql: r.ok, detail: r.detail, first: window.__firstFrame };
    });
    if (!off.bundle) fails.push('offline: content bundle did not load');
    if (!off.beginner) fails.push('offline: beginner bundle did not load');
    if (!off.first || !off.first.theme || !off.first.motion) fails.push('offline: theme-boot.js did not set <html> before <body>: ' + JSON.stringify(off.first));
    if (!off.sql) fails.push('offline: SQL failed: ' + off.detail);
  } catch (e) {
    fails.push('offline reload failed: ' + e.message);
  } finally {
    await context.setOffline(false);
  }
  report('service worker: versioned precache, offline reload works', fails);
}

// ------------------------------------------ Absolute Beginner: state (v5.0)
// E75, E76, E78, E79 of docs/v5/ENGINEERING.md. The page is the built one with
// the tier switched on for SQL, C++ and CUDA; storage is truly empty at the start.
{
  const built = await (await fetch(pageUrl)).text(), open = openBeginner(built, ['sql', 'cpp', 'cuda']);
  const ctxG = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
  await ctxG.addInitScript(() => { try { sessionStorage.setItem('ghost.booted', '1'); localStorage.setItem('ghost.motion', 'off'); } catch (_) {} });
  await ctxG.route((u) => u.href === pageUrl, (r) => r.fulfill({ contentType: 'text/html', body: open }));
  const gErrors = [];
  const openPage = async (ctx = ctxG) => {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => gErrors.push(e.message));
    await p.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await p.waitForFunction(() => window.__ghost && window.__ghost.app && window.__ghost.app.sql.ready && window.BEGINNER_BUNDLE, null, { timeout: 30000 });
    await p.evaluate(() => {
      const KEY = 'ghost.beg.v1', XKEY = 'ghost.exam.v1';
      window.__b = {
        KEY, XKEY,
        /** Store a value (text as it is, else as JSON); returns BegLog's reading. */
        put(v, key = KEY) { localStorage.setItem(key, typeof v === 'string' ? v : JSON.stringify(v)); return window.__ghost.BegLog.read(); },
        eq(fails, label, got, want) { if (JSON.stringify(got) !== JSON.stringify(want)) fails.push(label + ': ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); },
        fresh() {
          const g = window.__ghost;
          g.app.state.resetAll(); g.PromoLog.clear(); g.PromoSeen.clear(); g.LearnLog.clear(); g.Achievements.clear();
          g.BegLog.clear(); g.ExamRun.clear(); localStorage.removeItem('ghost.book.v1'); localStorage.removeItem('ghost.gloss.v1');
          g.app.term.clear();
        },
        ids: (n = 12, track = 'cpp') => Array.from({ length: n }, (_, i) => track + '_bx_' + String(i + 1).padStart(2, '0')),
        async screen() {
          const app = window.__ghost.app;
          await new Promise((r) => app.term.write('', r));
          const b = app.term.buffer.active, out = [];
          for (let i = 0; i < b.length; i++) out.push((b.getLine(i).isWrapped ? '' : ' ') + b.getLine(i).translateToString(true));
          return out.join('').replace(/\s+/g, ' ');
        },
        /** Type a line at the prompt; returns what #sr-live said meanwhile. */
        async line(text) {
          const app = window.__ghost.app, el = document.getElementById('sr-live'), said = [];
          const mo = new MutationObserver(() => { if (el.textContent) said.push(el.textContent); });
          mo.observe(el, { childList: true, characterData: true, subtree: true });
          app.onData(text + '\r');
          await new Promise((r) => setTimeout(r, 40));
          for (let i = 0; app._busy && i < 400; i++) await new Promise((r) => setTimeout(r, 10));
          mo.disconnect();
          return [...new Set(said)];
        },
      };
    });
    return p;
  };
  const pG = await openPage();

  report('v5.0 E11: begId, begState, begCleared, begTail and coreOpen, in that order of states; junk ids; a tier that is off', await pG.evaluate(() => {
    const { app, BEG_TRACKS, BEG_PREFIX, BegLog, begId, begState, begCleared, begTail, coreOpen, QUESTIONS, TRACKS } = window.__ghost;
    const { fresh, eq } = window.__b, s = app.state, fails = [];
    eq(fails, 'open tracks', BEG_TRACKS, ['sql', 'cpp', 'cuda']);
    eq(fails, 'begId', [begId('cpp', 3), begId('python', 10)], ['cpp_beg_03', 'py_beg_10']);
    TRACKS.forEach((t) => { if (!QUESTIONS[t].introductory[0].id.startsWith(BEG_PREFIX[t] + '_')) fails.push('prefix of ' + t); });
    const is = (label, t, state, tail, cleared) => eq(fails, label, [begState(s, t), begTail(s, t), begCleared(s, t)], [state, tail, cleared]);
    fresh();
    is('nothing', 'cpp', 'new', 'BEG 0/10', false);
    is('tier off', 'python', 'off', '', true);
    // A miss, a hint or a shown answer is a start, before any page is read.
    for (const step of [() => BegLog.miss('cpp', 1), () => BegLog.hint('cpp', 1, 1), () => BegLog.shown('cpp', 1)]) { step(); is('only ' + step, 'cpp', 'progress', 'BEG 0/10', false); BegLog.clear(); }
    s.state.completed.cpp = { cpp_beg_01: true, nonsense: true, sql_intro_01: true };
    is('junk in completed', 'cpp', 'new', 'BEG 0/10', false);
    BegLog.page('cpp', 1); is('a page', 'cpp', 'progress', 'BEG 0/10', false);
    for (let n = 1; n <= 9; n++) BegLog.done('cpp', n);
    is('nine items', 'cpp', 'progress', 'BEG 9/10', false);
    BegLog.exam('cpp', 9, [], []); is('and an exam at 9 of 12', 'cpp', 'progress', 'BEG 9/10', false);
    s.markComplete('cpp', 'cpp_mas_10'); is('and a core question', 'cpp', 'skipped', 'SKIPPED', true);
    BegLog.exam('cpp', 10, [], []); is('and an exam at 10 of 12', 'cpp', 'tested', 'TESTED OUT', true);
    BegLog.done('cpp', 10); is('ten items', 'cpp', 'done', 'BEG 10/10', true);
    is('another track', 'sql', 'new', 'BEG 0/10', false);
    eq(fails, 'coreOpen', ['cpp', 'sql', 'python', 'cuda'].map((t) => coreOpen(s, t)), [true, false, true, false]);
    fresh();
    BegLog.replace({ cuda: { d: [], p: 1 } });
    eq(fails, 'a locked track, tested out', [begCleared(s, 'cuda'), coreOpen(s, 'cuda')], [true, false]);
    fresh();
    return fails;
  }));

  report('v5.0 E75: ghost.beg.v1 drops bad values alone, reads a bad whole as empty, carries tracks of a later release', await pG.evaluate(() => {
    const { app, BegLog, PromoStore, begState } = window.__ghost;
    const { fresh, put, eq, ids, KEY } = window.__b, fails = [], none = { v: 1, t: {} };
    fresh();
    const cpp = { d: [1, 3] };
    for (const bad of ['', '{', 'null', '7', '[]', '"x"', '{}', { t: { cpp } }, { v: 2, t: { cpp } }, { v: '1', t: { cpp } }, { v: 1 }, { v: 1, t: [] }, { v: 1, t: 'cpp' },
      JSON.stringify({ v: 1, t: { cpp } }).padEnd(32769)]) eq(fails, 'whole ' + JSON.stringify(bad).slice(0, 40), put(bad), none);
    eq(fails, 'just under the cap', put(JSON.stringify({ v: 1, t: { cpp } }).padEnd(32768)), { v: 1, t: { cpp } });
    // [an entry as stored, the same entry as read]
    const T = 1700000000000;
    for (const [src, want] of [
      [{ d: [3, 1, 3, 0, 11, 2.5, '4', null, -1, 10] }, { d: [1, 3, 10] }], [{ d: 'all' }, null], [{ d: { 1: 1 } }, null], [{ d: [] }, null], [[1, 2], null], ['x', null], [null, null],
      [{ r: [4, 5, 1, true] }, { r: [1, 4] }], [{ d: [1], junk: 1, r: 9 }, { d: [1] }],
      [{ i: { 3: { w: 2, h: 1, s: 1 }, 0: { w: 1 }, 11: { w: 1 }, x: { w: 1 }, 4: 5, 5: { w: -1, h: '2' } } }, { i: { 3: { w: 2, h: 1, s: 1 } } }],
      [{ i: { 1: { w: 1e9, h: 9, s: 9 } } }, { i: { 1: { w: 99, h: 3, s: 1 } } }], [{ i: [] }, null],
      [{ x: { n: 4, b: 9, at: T, p: T, l: ['cpp_bx_01'], g: ['steps', 'two-words'] } }, { x: { n: 4, b: 9, at: T, p: T, l: ['cpp_bx_01'], g: ['steps', 'two-words'] } }],
      [{ x: { n: 1e6, b: 13, at: -5, p: 0, l: ['<b>', 'cpp_bx_1', 7], g: ['A', '<i>', ''] } }, { x: { n: 999, b: 12 } }],
      [{ x: { p: '1700000000000' } }, null], [{ x: { p: true } }, null], [{ x: { p: 1e14 } }, null], [{ x: { l: [...ids(20), 'cpp_bx_01'] } }, { x: { l: ids(12) } }],
      [{ c: 1 }, { c: 1 }], [{ c: true, d: [2] }, { d: [2] }],
    ]) eq(fails, 'entry ' + JSON.stringify(src).slice(0, 60), put({ v: 1, t: { cpp: src, sql: { d: [7] } } }).t, Object.assign({ sql: { d: [7] } }, want && { cpp: want }));
    // "Passed" needs a time.
    put({ v: 1, t: { cpp: { x: { n: 3, b: 12 } } } });
    eq(fails, 'a best score of 12 without p', begState(app.state, 'cpp'), 'progress');
    eq(fails, 'n', [put({ v: 1, n: 1, t: {} }), put({ v: 1, n: 5, t: {} })], [{ v: 1, t: {}, n: 1 }, none]);
    // Tracks this page does not know, and names that are not tracks.
    put('{"v":1,"t":{"go":{"d":[2,99],"new":1},"zig":{"d":7},"constructor":{"d":[1]},"prototype":{"d":[1]},"__proto__":{"d":[1]},"Bad Name":{"d":[1]}}}');
    eq(fails, 'a later track', BegLog.read(), { v: 1, t: { go: { d: [2] } } });
    BegLog.done('cpp', 4);
    eq(fails, 'a later track survives a write', JSON.parse(localStorage.getItem(KEY)), { v: 1, t: { cpp: { d: [4] }, go: { d: [2] } } });
    BegLog.done('go', 5); BegLog.done('constructor', 5);
    eq(fails, 'only known tracks are written', BegLog.read().t, { cpp: { d: [4] }, go: { d: [2] } });
    const many = Object.fromEntries(Array.from({ length: 40 }, (_, k) => ['lang' + k, { d: [1] }]));
    const kept = Object.keys(put({ v: 1, t: Object.assign(many, { hip: { d: [1] } }) }).t);
    if (kept.length !== 16 || !kept.includes('hip')) fails.push('40 later tracks: kept ' + kept);
    // The largest value the page can write is one it can read.
    const all = { d: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], r: [1, 2, 3, 4], i: Object.fromEntries(Array.from({ length: 10 }, (_, k) => [k + 1, { w: 99, h: 3, s: 1 }])),
      x: { n: 999, b: 12, at: 1e13, p: 1e13, l: ids(12, 'abcdefgh'), g: Array.from({ length: 12 }, (_, k) => 'g'.repeat(38) + (10 + k)) }, c: 1 };
    const top = JSON.stringify({ v: 1, t: Object.fromEntries(Array.from({ length: 16 }, (_, k) => ['t'.repeat(22) + (10 + k), all])) });
    if (top.length > 32768) fails.push('a full value has ' + top.length + ' characters');
    if (JSON.stringify(put(top)) !== top) fails.push('a full value is changed by a read');
    // One parse per stored text, and nobody can change what a read returns.
    put({ v: 1, t: { cpp } });
    const parse = JSON.parse; let calls = 0;
    JSON.parse = function (...a) { calls++; return parse.apply(this, a); };
    try { for (let k = 0; k < 7; k++) { BegLog.read(); BegLog.get('cpp'); begState(app.state, 'cpp'); } } finally { JSON.parse = parse; }
    if (calls) fails.push(calls + ' parses of a text that was read before');
    try { BegLog.get('cpp').d.push(9); } catch (_) {}
    try { BegLog.read().t.cpp.d = []; } catch (_) {}
    eq(fails, 'a read is frozen', BegLog.read().t.cpp, { d: [1, 3] });
    // Storage that refuses: this tab goes on in memory.
    fresh();
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = () => { throw new Error('full'); };
    try { BegLog.done('cpp', 1); BegLog.done('cpp', 2); } finally { Storage.prototype.setItem = set; }
    eq(fails, 'storage that throws', [BegLog.get('cpp').d, localStorage.getItem(KEY)], [[1, 2], null]);
    PromoStore.del(KEY); fresh();
    return fails;
  }));

  report('v5.0 E75: what each step records: unions, first pass time kept, done items closed, texts shown once', await pG.evaluate(async () => {
    const { BegLog } = window.__ghost, { fresh, eq, ids, KEY } = window.__b, fails = [];
    fresh();
    [3, 1, 3, 0, 11].forEach((n) => BegLog.done('cpp', n));
    [2, 9].forEach((n) => BegLog.page('cpp', n));
    BegLog.miss('cpp', 2); BegLog.miss('cpp', 2); BegLog.hint('cpp', 2, 2); BegLog.hint('cpp', 2, 1); BegLog.shown('cpp', 4);
    BegLog.miss('cpp', 3); BegLog.hint('cpp', 3, 3); BegLog.shown('cpp', 3);
    eq(fails, 'steps', BegLog.read().t, { cpp: { d: [1, 3], r: [2], i: { 2: { w: 2, h: 2 }, 4: { s: 1 } } } });
    BegLog.done('cpp', 2);
    eq(fails, 'misses stay after the item is done', BegLog.get('cpp').i[2], { w: 2, h: 2 });
    eq(fails, 'pass', [BegLog.exam('cpp', 9, ids(), ['steps']), BegLog.exam('cpp', 11, ids(), ['values'])], [false, true]);
    const p = BegLog.get('cpp').x.p;
    await new Promise((r) => setTimeout(r, 5));
    BegLog.exam('cpp', 3, ids(12).reverse(), ['steps', 'values']);
    const x = BegLog.get('cpp').x;
    eq(fails, 'exams', [x.n, x.b, x.p === p, x.at > p, x.l[0], x.g], [3, 11, true, true, 'cpp_bx_12', ['steps', 'values']]);
    eq(fails, 'shown once', [BegLog.cleared('cpp'), BegLog.cleared('cpp'), BegLog.news(), BegLog.news()], [true, false, true, false]);
    BegLog.clear();
    eq(fails, 'clear', localStorage.getItem(KEY), null);
    BegLog.done('cpp', 77);
    eq(fails, 'nothing to say, nothing stored', localStorage.getItem(KEY), null);
    fresh();
    return fails;
  }));

  report('v5.0 E75: ghost.exam.v1: a run is stored, read back and counted; anything else is no run', await pG.evaluate(() => {
    const { ExamRun, BegLog } = window.__ghost, { fresh, eq, ids, put, XKEY } = window.__b, fails = [];
    fresh();
    const run = ExamRun.start('cpp', 4294967295, ids());
    if (!run) return ['a new run cannot be read'];
    eq(fails, 'stored', JSON.parse(localStorage.getItem(XKEY)), run);
    eq(fails, 'fields', Object.keys(run), ['v', 'id', 'track', 'seed', 'q', 'a', 't0']);
    eq(fails, 'first answers', [ExamRun.answer(run.id, 0, 1), ExamRun.answer(run.id, 1, 2)].map((r) => [r.state, r.run.a]), [['ok', [1]], ['ok', [1, 2]]]);
    eq(fails, 'behind', [ExamRun.answer(run.id, 1, 1).state, ExamRun.read().a], ['moved', [1, 2]]);
    eq(fails, 'another id', [ExamRun.answer('0123456789abcdef', 2, 1).state, ExamRun.read().a], ['replaced', [1, 2]]);
    for (let k = 2; k < 11; k++) ExamRun.answer(run.id, k, k % 2);
    const last = ExamRun.answer(run.id, 11, 1);
    eq(fails, 'the twelfth', [last.state, last.run.a.length, localStorage.getItem(XKEY), ExamRun.check(run.id, 12).state], ['over', 12, null, 'gone']);
    eq(fails, 'the run writes no result', BegLog.any(), false);
    const good = { v: 1, id: 'abcdef0123456789', track: 'cpp', seed: 7, q: ids(), a: [1, 0, 2], t0: 5 };
    put(good, XKEY); eq(fails, 'a good run', ExamRun.read(), good);
    for (const bad of [{ v: 2 }, { id: 7 }, { id: 'x' }, { id: '<b>abcdefgh' }, { track: 'go' }, { track: 'sql' }, { track: 'constructor' }, { seed: -1 }, { seed: 1.5 }, { seed: 2 ** 32 }, { q: ids(11) }, { q: ids(13) },
      { q: ids(11).concat('cpp_bx_01') }, { q: ids(11).concat('cpp_beg_01') }, { q: 'x' }, { a: [3] }, { a: ['1'] }, { a: Array(12).fill(1) }, { a: {} }, { t0: 0 }, { junk: 'x'.repeat(2048) }]) {
      put(Object.assign({}, good, bad), XKEY);
      if (ExamRun.read() !== null) fails.push('accepted ' + JSON.stringify(bad).slice(0, 60));
    }
    put(good, XKEY);
    const next = ExamRun.start('sql', 1, ids(12, 'sql'));
    eq(fails, 'one run per browser', [ExamRun.read().id === next.id, ExamRun.read().track, ExamRun.check(good.id, 3).state], [true, 'sql', 'replaced']);
    // Bad ids: no run, and the paused one stays.
    const paused = localStorage.getItem(XKEY);
    for (const [t, seed, q] of [['cpp', 1, ids(11)], ['cpp', 1, ids(12, 'sql')], ['cpp', 1.5, ids()], ['go', 1, ids()], ['cpp', 1]]) {
      eq(fails, 'start refused ' + [t, seed, q && q.length], [ExamRun.start(t, seed, q), localStorage.getItem(XKEY)], [null, paused]);
    }
    // Whatever is passed as the answer, the run stays readable, and only 1 and true are right.
    const odd = [true, false, undefined, null, '1', 'true', NaN, 3, {}, [1], 2].map((v, k) => { const r = ExamRun.answer(next.id, k, v); return r.state === 'ok' && ExamRun.read() ? r.run.a[k] : 'lost'; });
    eq(fails, 'odd answers', odd, [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2]);
    fresh();
    return fails;
  }));

  report('v5.0 E78: GT2: layout, 1,000 round trips, every one-character change (but the case of the prefix) and every forged field refused; no beginner progress gives the v4.5.0 code; 47, 64 and 72 characters still decode', await pG.evaluate(() => {
    const { ShareCode, TRACKS, app } = window.__ghost, { eq } = window.__b, fails = [], s = app.state;
    const B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    const bytesOf = (b64) => { const out = []; let acc = 0, bits = 0; for (const ch of b64) { acc = ((acc << 6) | B.indexOf(ch)) & 0xFFFFFF; bits += 6; if (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255); } } return out; };
    const toB64 = (by) => { let o = ''; for (let i = 0; i < by.length; i += 3) { const n = (by[i] << 16) | ((by[i + 1] || 0) << 8) | (by[i + 2] || 0); const c = i + 2 < by.length ? 4 : i + 1 < by.length ? 3 : 2; for (let k = 0; k < c; k++) o += B[(n >> (18 - 6 * k)) & 63]; } return o; };
    const bank = ShareCode.bank();
    const core = (pick) => { const c = Object.fromEntries(TRACKS.map((t) => [t, {}])); bank.forEach((q, i) => { if (pick(i)) c[q.track][q.id] = true; }); return c; };
    // Written by the encoders of v4.2.0, v4.4.0 (v4.3.0 and v4.3.1 write the same)
    // and v4.5.0: questions 2, 7, 12, ... and 0, 11, 22, ... of their own bank.
    const mix = (i) => i % 5 === 2 || i % 11 === 0;
    const OLD = [
      ['v4.2', 200, null, 'GT1-AQBiTwDIoRhCEMQpCUIwhCGIUhKEYQhDEKQlCMIQhgwQWQk'],
      ['v4.3', 300, 'cpp', 'GT1-AQXZYwEsoRhCEMQpCUIwhCGIUhKEYQhDEKQlCMIQhiFIShGEIQxCkJQjCEDnqoBm'],
      [false, 350, 'cpp', 'GT1-AQXLRQFeoRhCEMQpCUIwhCGIUhKEYQhDEKQlCMIQhiFIShGEIQxCkJQjCEIYhSEoRhANIwIX'],
    ];
    const V45 = OLD[2][3];
    for (const [legacy, n, active, code] of OLD) {
      const dec = ShareCode.decode(code), want = core((i) => i < n && mix(i));
      eq(fails, n + ' questions', [dec.legacy, dec.activeTrack, dec.beg], [legacy, active, null]);
      dec.tracks.forEach((t) => eq(fails, n + ' questions, ' + t, dec.completed[t], want[t]));
    }
    const mine = { completed: core(mix), activeTrack: 'cpp' };
    for (const beg of [undefined, null, {}, { cpp: { d: [] } }, { go: { d: [1], p: 1 } }]) eq(fails, 'no beginner bit: ' + JSON.stringify(beg), ShareCode.encode(Object.assign({ beg }, mine)), V45);

    const beg = { sql: { d: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], p: 1 }, cpp: { d: [1, 2, 3] } };
    const code = ShareCode.encode(Object.assign({ beg }, mine)), by = bytesOf(code.slice(4)), gt1 = bytesOf(V45.slice(4));
    // A fixed code: neither bits nor tags may move once a release wrote one.
    eq(fails, 'fixed code', code, 'GT2-AgXLRQFeoRhCEMQpCUIwhCGIUhKEYQhDEKQlCMIQhiFIShGEIQxCkJQjCEIYhSEoRhD7Hk0AH_wAAA4AAAAAUEEbYw');
    eq(fails, 'length', [code.length, by.length], [94, 67]);
    eq(fails, 'bytes 1 to 49 as GT1', by.slice(1, 50), gt1.slice(1, 50));
    eq(fails, 'version and count', [by[0], by[52]], [2, 77]);
    // SQL is the second track: bits 11 to 21. C++ is the fifth: bits 44 to 46.
    eq(fails, 'beginner bits', by.slice(53, 63), [0, 0x1F, 0xFC, 0, 0, 0x0E, 0, 0, 0, 0]);
    const dec = ShareCode.decode('  ' + code.replace('GT', 'gt') + '\n');
    eq(fails, 'decoded', [dec.beg, dec.legacy, dec.activeTrack, dec.tracks, ShareCode.encode(dec) === code], [beg, false, 'cpp', TRACKS, true]);
    // 1,000 random states, from a fixed seed.
    let seed = 20261221;
    const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
    let twos = 0;
    for (let k = 0; k < 1000 && fails.length < 5; k++) {
      const density = rnd(), st = { completed: core(() => rnd() < density), activeTrack: rnd() < 0.1 ? null : TRACKS[Math.floor(rnd() * 7)], beg: {} };
      const some = rnd() * 0.6;
      TRACKS.forEach((t) => {
        if (rnd() > some) return;
        const d = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(() => rnd() < density), p = rnd() < 0.3;
        if (d.length || p) st.beg[t] = p ? { d, p: 1 } : { d };
      });
      const any = Object.keys(st.beg).length > 0, c = ShareCode.encode(st), r = ShareCode.decode(c);
      twos += any;
      if (!c.startsWith(any ? 'GT2-' : 'GT1-') || c.length !== (any ? 94 : 76)) fails.push('state ' + k + ': ' + c);
      eq(fails, 'state ' + k, [r.completed, r.activeTrack, r.beg], [st.completed, st.activeTrack, any ? st.beg : null]);
    }
    if (twos < 300 || twos > 970) fails.push(twos + ' of 1,000 states had beginner progress');

    const refuse = (label, text, re) => {
      try { ShareCode.decode(text); fails.push(label + ': accepted'); }
      catch (e) { if (!re.test(e.message) || e.message.includes(text.slice(4, 16))) fails.push(label + ': ' + e.message); }
    };
    // The prefix ignores case: `gT2-` and `Gt2-` are the same code.
    const taken = [];
    for (let i = 0; i < 94; i++) for (const ch of B) {
      if (ch === code[i]) continue;
      try { taken.push([i, ch, ShareCode.encode(ShareCode.decode(code.slice(0, i) + ch + code.slice(i + 1))) === code]); } catch (_) {}
    }
    eq(fails, 'one-character changes accepted', taken, [[0, 'g', true], [1, 't', true]]);
    const forge = (fn) => { const b = by.slice(); fn(b); const c = ShareCode.crc32(Uint8Array.from(b.slice(0, 63))); b.splice(63, 4, c >>> 24, (c >>> 16) & 255, (c >>> 8) & 255, c & 255); return 'GT2-' + toB64(b); };
    if (forge(() => {}) !== code) fails.push('forge() does not make the same code');
    refuse('version 1 inside', forge((b) => { b[0] = 1; }), /version is not supported here \(this page reads GT1 and GT2 codes\)/);
    refuse('core set tag', forge((b) => { b[2] ^= 1; }), /different question set/);
    refuse('core count', forge((b) => { b[5]--; }), /holds 349 questions/);
    refuse('track 9', forge((b) => { b[1] = 9; }), /unknown track/);
    refuse('core pad bit', forge((b) => { b[49] |= 1; }), /past the last question/);
    refuse('beginner set tag', forge((b) => { b[50] ^= 1; }), /different question set/);
    refuse('beginner count', forge((b) => { b[52] = 66; }), /holds 66 Absolute Beginner steps; this page has 77/);
    refuse('beginner pad bit', forge((b) => { b[62] |= 4; }), /past the last question/);
    refuse('no beginner bit', forge((b) => { b.fill(0, 53, 63); }), /canonical/);
    refuse('checksum', code.slice(0, 20) + (code[20] === 'A' ? 'B' : 'A') + code.slice(21), /checksum/);
    refuse('cut off', code.slice(0, -1), /90 characters expected after GT2-, got 89/);
    refuse('a GT1 body', 'GT2-' + V45.slice(4), /90 characters expected after GT2-, got 72/);
    refuse('as GT1', 'GT1-' + code.slice(4), /72 characters expected after GT1-, got 90/);
    refuse('version 3', 'GT3-' + code.slice(4), /reads GT1 and GT2 codes/);
    refuse('no code', 'hello and more text', /codes start with GT1- or GT2-/);
    // A refused code changes nothing.
    window.__b.fresh(); window.__ghost.BegLog.done('cpp', 9);
    const now = () => [JSON.stringify(s.state), JSON.stringify({ ...localStorage })], before = now();
    try { s.importAny(forge((b) => { b[52] = 66; })); fails.push('a forged code was imported'); } catch (_) {}
    eq(fails, 'after a refused code', now(), before);
    window.__b.fresh();
    return fails;
  }));

  report('v5.0 E76: export and import JSON: the `beginner` field, what is replaced and what is kept; a broken field changes nothing', await pG.evaluate(() => {
    const { app, BegLog, ExamRun } = window.__ghost, { fresh, eq, ids } = window.__b, fails = [], s = app.state;
    const setUp = () => {
      fresh();
      [1, 2, 3].forEach((n) => BegLog.done('cpp', n));
      BegLog.page('cpp', 1); BegLog.miss('cpp', 4); BegLog.exam('cpp', 4, ids(), ['steps']); BegLog.exam('sql', 12, ids(12, 'sql'), []); BegLog.news();
      ExamRun.start('cpp', 1, ids());
    };
    fresh();
    if ('beginner' in JSON.parse(s.exportJson())) fails.push('a device without beginner progress exports a `beginner` field');
    BegLog.page('cpp', 1); BegLog.miss('cpp', 1);
    if ('beginner' in JSON.parse(s.exportJson())) fails.push('a page read and a miss made a `beginner` field');
    setUp();
    const file = s.exportJson();
    eq(fails, 'export', JSON.parse(file).beginner, { v: 1, t: { sql: { d: [], p: 1 }, cpp: { d: [1, 2, 3] } } });
    if (/_bx_|ghost|"seed"|"w"/.test(file)) fails.push('the export holds the exam or a miss: ' + file);
    // Replaced: only what the file carries is left; a pass gets the import's time.
    fresh();
    BegLog.done('cuda', 5); BegLog.miss('cpp', 7); BegLog.exam('cpp', 2, ids(), ['steps']);
    ExamRun.start('cpp', 1, ids());
    const t0 = Date.now(), r = s.importAny(file), sql = BegLog.get('sql');
    eq(fails, 'result', [r.kind, r.beg], ['json', true]);
    eq(fails, 'replaced', [BegLog.get('cpp'), sql.d, 'n' in sql.x, sql.c, BegLog.get('cuda').d, ExamRun.read()], [{ d: [1, 2, 3], r: [], i: {}, x: {}, c: 0 }, [], false, 1, [], null]);
    if (!(sql.x.p >= t0 && sql.x.p <= Date.now())) fails.push('time passed: ' + sql.x.p);
    eq(fails, 'the same export again', JSON.parse(s.exportJson()).beginner, JSON.parse(file).beginner);
    // A file with an empty part says: no beginner progress.
    const with_ = (beginner) => JSON.stringify(Object.assign(JSON.parse(file), { beginner }));
    // Ten items clear a track too: its clearing record is old news.
    fresh(); s.importAny(with_({ v: 1, t: { cpp: { d: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }, sql: { d: [1, 2, 3, 4, 5, 6, 7, 8, 9] } } }));
    eq(fails, 'cleared by ten items', [BegLog.get('cpp').c, BegLog.cleared('cpp'), BegLog.get('sql').c], [1, false, 0]);
    setUp(); s.importAny(with_({ v: 1, t: {} }));
    eq(fails, 'an empty part', [BegLog.any(), BegLog.read().n], [false, 1]);
    // No field: every file from v4.5 and earlier.
    const old = JSON.parse(file); delete old.beginner;
    setUp();
    const kept = JSON.stringify(BegLog.read()), r2 = s.importAny(JSON.stringify(old));
    eq(fails, 'no field', [r2.beg, JSON.stringify(BegLog.read()), ExamRun.read()], [false, kept, null]);
    // A track of a later release stays when the file does not name it.
    localStorage.setItem(BegLog.KEY, JSON.stringify({ v: 1, t: { go: { d: [1] }, zig: { d: [1] }, cpp: { d: [9] } } }));
    s.importAny(with_({ v: 1, t: { zig: { d: [2, 3] } } }));
    eq(fails, 'later tracks', BegLog.read().t, { go: { d: [1] }, zig: { d: [2, 3] } });
    setUp();
    const now = () => JSON.stringify({ ...localStorage }), before = now();
    for (const bad of [null, 7, 'x', [], {}, { v: 1 }, { v: 2, t: {} }, { v: 1, t: [] }, { v: 1, t: { cpp: null } }, { v: 1, t: { cpp: {} } }, { v: 1, t: { cpp: { d: '123' } } }, { v: 1, t: { cpp: { d: [0] } } },
      { v: 1, t: { cpp: { d: [11] } } }, { v: 1, t: { cpp: { d: [1, 1] } } }, { v: 1, t: { cpp: { d: ['1'] } } }, { v: 1, t: { cpp: { d: [1], p: 2 } } }, { v: 1, t: { cpp: { d: [1], p: true } } }, { v: 1, t: { 'C++': { d: [1] } } },
      { v: 1, t: { constructor: { d: [1] } } }, { v: 1, t: { sql: { d: [1] }, cpp: { d: [1.5] } } }, { v: 1, t: Object.fromEntries(Array.from({ length: 17 }, (_, k) => ['lang' + k, { d: [1] }])) }]) {
      try { s.importAny(with_(bad)); fails.push('accepted ' + JSON.stringify(bad)); }
      catch (e) { if (!/^progress JSON has a beginner part in a shape/.test(e.message)) fails.push(JSON.stringify(bad) + ': ' + e.message); }
      if (now() !== before) { fails.push('changed by ' + JSON.stringify(bad)); break; }
    }
    fresh();
    return fails;
  }));

  report('v5.0 E42, E43, E52: `share`, `export`, `import` and `reset` say what happens to beginner progress, in one live message each', await pG.evaluate(async () => {
    const { app, BegLog, ExamRun, Achievements } = window.__ghost, { fresh, eq, ids, line, screen } = window.__b, fails = [];
    const run = async (text) => { app.term.clear(); const said = await line(text); return { said, scr: await screen() }; };
    const has = (label, scr, text, want = true) => { if (scr.includes(text) !== want) fails.push(label + (want ? ' lacks ' : ' has ') + JSON.stringify(text) + ': ' + scr.slice(0, 500)); };
    fresh();
    for (const cmd of ['share', 'export', 'reset', 'no']) { const r = await run(cmd); if (/beginner/i.test(r.scr + r.said)) fails.push('`' + cmd + '` names the tier on a device without progress'); }
    for (let n = 1; n <= 10; n++) BegLog.done('sql', n);
    [1, 2, 3, 4].forEach((n) => BegLog.done('cpp', n));
    BegLog.exam('cpp', 10, ids(), []); BegLog.exam('cuda', 12, ids(12, 'cuda'), []);
    app.state.markComplete('sql', 'sql_intro_01');
    const share = await run('share'), code = app.state.exportCode(), json = app.state.exportJson();
    has('share', share.scr, code); has('share', share.scr, 'Absolute Beginner: 14 items, 2 tracks tested out');
    has('share', share.scr, 'restores these completions, the Absolute Beginner progress and the active track');
    if (!code.startsWith('GT2-')) fails.push('no GT2 code: ' + code);
    fresh(); ExamRun.start('cpp', 1, ids());
    let r = await run('import ' + code);
    has('import code', r.scr, 'Absolute Beginner: 14 items, 2 tracks tested out.'); has('import code', r.scr, 'on this device kept', false);
    has('import code', r.scr, 'A share code carries completions, Absolute Beginner progress and the active track only; the activity log starts empty.');
    eq(fails, 'import code, live', r.said, ['Progress imported from a share code: 1 of 350 cleared. Absolute Beginner: 14 items, 2 tracks tested out. Your paused exam has ended.']);
    eq(fails, 'import code ends the exam', ExamRun.read(), null);
    if (!Achievements.has('tested_out') || !Achievements.has('basic_training')) fails.push('an import did not bring the two achievements');
    fresh(); r = await run('import ' + json);
    eq(fails, 'import json, live', r.said, ['Progress imported: 1 of 350 cleared. Absolute Beginner: 14 items, 2 tracks tested out.']);
    // Older material says nothing about the tier.
    const GT1 = 'GT1-AQRiTwDIQAAAAAAAP_AAAAAAAAAAAAAABgAAAAAAAJ57gSw';
    r = await run('import ' + GT1);
    has('import GT1', r.scr, 'Absolute Beginner progress on this device kept.');
    has('import GT1', r.scr, 'A share code carries completions and the active track only;');
    if (r.said.length !== 1 || !r.said[0].endsWith('cleared. Absolute Beginner progress on this device kept.')) fails.push('import GT1, live: ' + JSON.stringify(r.said));
    eq(fails, 'import GT1 keeps', BegLog.text(), 'Absolute Beginner: 14 items, 2 tracks tested out');
    fresh(); r = await run('import ' + GT1);
    if (/beginner/i.test(r.scr + r.said)) fails.push('import GT1 on a device without beginner progress names it');
    r = await run('import ' + json.replace('"d":[1,', '"d":[0,'));
    has('broken part', r.scr, 'Import failed: progress JSON has a beginner part');
    BegLog.replace({ cpp: { d: [4] } }); eq(fails, 'one item', BegLog.text(), 'Absolute Beginner: 1 item');
    BegLog.replace({ cpp: { d: [], p: 1 } }); eq(fails, 'one track', BegLog.text(), 'Absolute Beginner: 1 track tested out');
    r = await run('help'); has('help', r.scr, '(GT1-… or GT2-…)');
    r = await run('import'); has('import prompt', r.scr, '(GT1-… or GT2-…)'); await line('cancel');
    // Reset: with core progress, and for a paused exam alone.
    app.state.markComplete('sql', 'sql_intro_01');
    r = await run('reset'); has('reset', r.scr, ', and your Absolute Beginner progress.'); await line('no');
    if (!BegLog.any()) fails.push('a cancelled reset cleared beginner progress');
    fresh(); ExamRun.start('cpp', 1, ids());
    r = await run('reset'); has('reset, an exam only', r.scr, 'This wipes your Absolute Beginner progress too.');
    BegLog.done('cpp', 1); BegLog.news();
    localStorage.setItem('ghost.book.v1', '{"v":1}'); localStorage.setItem('ghost.gloss.v1', '{"v":1}');
    await line('yes');
    eq(fails, 'after a reset', ['ghost.beg.v1', 'ghost.exam.v1', 'ghost.book.v1', 'ghost.gloss.v1'].map((k) => localStorage.getItem(k)), [null, null, null, null]);
    fresh();
    return fails;
  }));

  report('v5.0 E79: the six achievements: one test below and one at each threshold; a core grade never awards them', await pG.evaluate(async () => {
    const { app, Achievements: A, BegLog } = window.__ghost, { fresh, put, eq, ids } = window.__b, fails = [], s = app.state;
    const six = ['tested_out', 'basic_training', 'first_page', 'chapter_done', 'bookworm', 'lexicon'];
    eq(fails, 'the last six of 27', [A.registry.length, A.registry.slice(21).map((d) => d.id)], [27, six]);
    const got = () => { A.clear(); A.reconcile(s); return six.filter((id) => A.has(id)); };
    const sections = window.BEGINNER_BUNDLE.books.cpp.sections.map((x) => x[0]);
    const book = (e) => put({ v: 1, last: 'cpp', b: { cpp: e } }, 'ghost.book.v1');
    const terms = (n) => Array.from({ length: n }, (_, k) => 'term-' + k);
    fresh(); eq(fails, 'nothing', got(), []);
    BegLog.exam('cpp', 9, ids(), []); eq(fails, 'an exam at 9', got(), []);
    BegLog.exam('cpp', 10, ids(), []); eq(fails, 'an exam at 10', got(), ['tested_out']);
    fresh(); for (let n = 1; n <= 9; n++) { BegLog.done('sql', n); BegLog.done('cpp', n + 1); }
    eq(fails, 'nine items in two tracks', got(), []);
    BegLog.done('sql', 10); eq(fails, 'ten items', got(), ['basic_training']);
    // A core grade does not award what the tier awards itself.
    A.clear(); s.markComplete('sql', 'sql_intro_01');
    const at = A.evaluate({ state: s, track: 'sql', qid: 'sql_intro_01', tier: 'introductory', ok: true, review: false, learn: null, res: {} }).map((d) => d.id);
    if (at.some((id) => six.includes(id)) || !at.includes('first_clear')) fails.push('a core grade awarded ' + at);
    fresh(); book({ m: ['beg.program'], s: '' }); eq(fails, 'a bookmark only', got(), []);
    book({ s: 'beg.program' }); eq(fails, 'a page shown', got(), ['first_page']);
    const ch1 = sections.filter((id) => id.startsWith('beg.') && id !== 'beg.recap');
    book({ c: ch1.slice(1) }); eq(fails, 'a chapter less one', got(), []);
    book({ c: ch1 }); eq(fails, 'a chapter', got(), ['chapter_done']);
    const all = sections.filter((id) => !id.endsWith('.recap'));
    book({ c: all.slice(0, -1) }); eq(fails, 'a book less one', got(), ['chapter_done']);
    book({ c: all }); eq(fails, 'a book', got(), ['chapter_done', 'bookworm']);
    fresh(); put({ v: 1, t: { cpp: terms(24), hip: ['term-3'] } }, 'ghost.gloss.v1'); eq(fails, '24 words, one twice', got(), []);
    put({ v: 1, t: { cpp: terms(24), hip: ['another'] } }, 'ghost.gloss.v1'); eq(fails, '25 words', got(), ['lexicon']);
    for (const bad of ['{', { v: 2, b: { cpp: { s: 'x' } }, t: { cpp: terms(30) } }, { v: 1, b: [], t: 'x' }, { v: 1, b: { cpp: 7 }, t: { cpp: 7 } }]) {
      put(bad, 'ghost.book.v1'); put(bad, 'ghost.gloss.v1'); eq(fails, 'broken records ' + JSON.stringify(bad).slice(0, 30), got(), []);
    }
    // Listed: the tier's two while a tier is on, the book's four while a book is, or once earned.
    fresh(); app.ui.renderAll(app);
    const panel = (k) => { const rows = [...document.querySelectorAll('#achv-list .achv-l')].map((x) => x.textContent); return [rows.length, rows.slice(-k), document.getElementById('achv-chip').textContent]; };
    const book_ = window.__ghost.BookHost.on();
    eq(fails, 'panel', panel(book_ ? 6 : 2), book_ ? [27, ['Tested out', 'From zero', 'First page', 'Chapter done', 'Bookworm', 'Lexicon'], '0/27'] : [23, ['Tested out', 'From zero'], '0/23']);
    A.award('lexicon', { quiet: true }); app.ui.renderAll(app);
    eq(fails, 'panel with an earned one', panel(1), book_ ? [27, ['Lexicon'], '1/27'] : [24, ['Lexicon'], '1/24']);
    fresh();
    return fails;
  }));

  // Two tabs of one browser: pA works, pG watches. Chrome tells the other tab
  // of a write a moment later, so each step waits (`settle`) before the next.
  {
    const fails = [], settle = () => pG.waitForTimeout(150);
    const pA = await openPage();
    const eq = (label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fails.push(label + ': ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); };
    const beg = (p) => p.evaluate(() => window.__ghost.BegLog.read().t);
    await pG.evaluate(() => window.__b.fresh());
    await pG.waitForTimeout(400);
    // Count what a change in the other tab makes this one do.
    await pG.evaluate(() => {
      const { app, ProgressMirror } = window.__ghost, n = window.__n = { all: 0, bar: 0, header: 0, merge: 0, save: 0 };
      const spy = (o, k, as) => { const f = o[k]; o[k] = function (...a) { n[as]++; return f.apply(this, a); }; };
      spy(app.ui, 'renderAll', 'all'); spy(app, 'updateActionBar', 'bar'); spy(app, 'updateHeader', 'header'); spy(ProgressMirror, 'merge', 'merge'); spy(app.state, 'save', 'save');
    });
    await pA.evaluate(() => window.__ghost.BegLog.done('cpp', 1));
    await pG.waitForFunction(() => window.__n.all > 0, null, { timeout: 5000 }).catch(() => {});
    await pG.waitForTimeout(300);
    eq('E44: draws once, no merge, no save', await pG.evaluate(() => window.__n), { all: 1, bar: 1, header: 1, merge: 0, save: 0 });
    // The running exam is the same (E44).
    await pG.evaluate(() => { Object.keys(window.__n).forEach((k) => { window.__n[k] = 0; }); });
    await pA.evaluate(() => window.__ghost.ExamRun.start('cpp', 1, window.__b.ids()));
    await pG.waitForFunction(() => window.__n.all > 0, null, { timeout: 5000 }).catch(() => {});
    await pG.waitForTimeout(300);
    eq('E44: the same for the exam', await pG.evaluate(() => window.__n), { all: 1, bar: 1, header: 1, merge: 0, save: 0 });
    // B holds a run that could not be stored; the one A starts takes its place.
    const failing = (fn) => pG.evaluate(`(() => { const set = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error('full'); }; try { return (${fn})(window.__ghost); } finally { Storage.prototype.setItem = set; } })()`);
    const mem = await failing((g) => g.ExamRun.start('sql', 2, window.__b.ids(12, 'sql')).id);
    eq('B: a run in memory', await pG.evaluate(() => window.__ghost.ExamRun.read().id), mem);
    const idA = await pA.evaluate(() => window.__ghost.ExamRun.start('cpp', 3, window.__b.ids()).id);
    await settle();
    eq('B: the run of A', await pG.evaluate(() => window.__ghost.ExamRun.read().id), idA);
    // A step in A does not move the keyboard focus in B, whether its rail
    // stays the same (a hint) or changes (a core question cleared).
    const focus = () => pG.evaluate(() => { const at = document.activeElement; return [at.tagName, (at.closest('[data-track]') || { dataset: {} }).dataset.track]; });
    await pG.evaluate(() => { document.querySelector('#tracks-container [data-track="sql"] button').focus(); window.__row = document.activeElement; });
    await pA.evaluate(() => window.__ghost.BegLog.hint('cpp', 5, 1));
    await settle();
    eq('focus after a hint', [await focus(), await pG.evaluate(() => window.__row === document.activeElement)], [['BUTTON', 'sql'], true]);
    await pG.evaluate(() => { const g = window.__ghost; g.app.state.state.completed.sql = { sql_intro_01: true }; g.app.ui.renderAll(g.app); });
    eq('focus after a change of the rail', [await focus(), await pG.evaluate(() => [window.__row.isConnected, /1\/10/.test(document.activeElement.textContent)])], [['BUTTON', 'sql'], [false, true]]);
    await pG.evaluate(() => { const g = window.__ghost; g.app.state.state.completed.sql = {}; document.activeElement.blur(); g.app.ui.renderAll(g.app); });
    await pA.evaluate(() => { window.__ghost.BegLog.clear(); window.__ghost.BegLog.done('cpp', 1); });
    await settle();
    // Neither undoes the other, also when both had read the older value.
    for (const p of [pG, pA]) await p.evaluate(() => window.__ghost.BegLog.read());
    await pG.evaluate(() => { window.__ghost.BegLog.done('cpp', 2); window.__ghost.BegLog.exam('sql', 11, [], []); });
    const p1 = (await beg(pG)).sql.x.p;
    await settle();
    await pA.evaluate(() => { window.__ghost.BegLog.done('cpp', 3); window.__ghost.BegLog.page('cpp', 1); window.__ghost.BegLog.exam('sql', 12, [], []); });
    await settle();
    const t = await beg(pG);
    eq('union, first pass time', [t.cpp, t.sql.x.n, t.sql.x.b, t.sql.x.p], [{ d: [1, 2, 3], r: [1] }, 2, 12, p1]);
    eq('the same in both', await beg(pA), t);
    // The exam: both show question 1; A answers, then B.
    const start = async () => { const id = await pA.evaluate(() => window.__ghost.ExamRun.start('cpp', 9, window.__b.ids()).id); await settle(); return id; };
    const answer = async (p, at, run) => {
      const r = await p.evaluate(([i, k]) => { const r = window.__ghost.ExamRun.answer(i, k, 1); return [r.state, r.run && r.run.a.length]; }, [run, at]);
      await settle();
      return r;
    };
    const id = await start();
    eq('A answers', await answer(pA, 0, id), ['ok', 1]);
    eq('B answers the same question', await answer(pG, 0, id), ['moved', 1]);
    eq('B goes on', await answer(pG, 1, id), ['ok', 2]);
    const id2 = await start();
    eq('replaced in A', await answer(pG, 2, id), ['replaced', 0]);
    // An import and a reset in A end it in B too.
    await pA.evaluate(() => window.__b.line('import GT1-AQRiTwDIQAAAAAAAP_AAAAAAAAAAAAAABgAAAAAAAJ57gSw'));
    await settle();
    eq('import in A: exam gone, progress kept', [await answer(pG, 0, id2), (await beg(pG)).cpp.d], [['gone', null], [1, 2, 3]]);
    const id3 = await start();
    // B holds a write that failed; a change in A sends B back to storage.
    await pG.evaluate(() => { const set = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error('full'); }; window.__ghost.BegLog.done('cpp', 9); Storage.prototype.setItem = set; });
    eq('B in memory', (await beg(pG)).cpp.d, [1, 2, 3, 9]);
    await pA.evaluate(async () => { await window.__b.line('reset'); await window.__b.line('yes'); });
    await pG.waitForFunction(() => !window.__ghost.BegLog.any(), null, { timeout: 5000 }).catch(() => {});
    eq('reset in A', [await beg(pG), await answer(pG, 0, id3)], [{}, ['gone', null]]);
    // The same when the keys were never stored: B has all of it in memory only.
    const onlyInB = () => failing((g) => { g.BegLog.done('cpp', 3); g.ExamRun.start('cpp', 1, window.__b.ids()); });
    const held = () => pG.evaluate(() => { const g = window.__ghost; return [g.BegLog.get('cpp').d, !!g.ExamRun.read(), localStorage.getItem('ghost.beg.v1'), localStorage.getItem('ghost.exam.v1')]; });
    await onlyInB();
    eq('only in B', await held(), [[3], true, null, null]);
    await pA.evaluate(async () => { await window.__b.line('reset'); await window.__b.line('yes'); });
    await settle();
    eq('only in B, reset in A', await held(), [[], false, null, null]);
    for (const [label, t] of [['nothing', {}], ['what A has', { cpp: { d: [5] } }]]) {
      await pA.evaluate((x) => { window.__ghost.BegLog.replace(x); }, t);
      await settle(); await onlyInB();
      await pA.evaluate((x) => { const s = window.__ghost.app.state; s.importAny(JSON.stringify(Object.assign(JSON.parse(s.exportJson()), { beginner: { v: 1, t: x } }))); }, t);
      await settle();
      eq('only in B, A imports ' + label, (await held()).slice(0, 2), [t.cpp ? t.cpp.d : [], false]);
    }
    await pA.evaluate(() => window.__ghost.BegLog.clear());
    await settle();
    await pG.evaluate(() => window.__ghost.BegLog.done('cpp', 4));
    await settle();
    eq('B after the reset', await beg(pA), { cpp: { d: [4] } });
    // Known limits (E75): a v4.5 tab knows only its own keys. Its reset leaves
    // beginner progress; a core question answered there makes the track "skipped".
    const v45 = async (done) => {
      await pA.evaluate((c) => { localStorage.setItem('ghostTerminal.state', JSON.stringify({ version: 4, activeTrack: null, completed: c, activity: [], stats: {} })); localStorage.removeItem('ghost.learn.v1'); }, done);
      await pG.waitForTimeout(400);
      return pG.evaluate(() => { const g = window.__ghost; return [g.begState(g.app.state, 'cpp'), g.begTail(g.app.state, 'cpp')]; });
    };
    eq('reset in a v4.5 tab', await v45({}), ['progress', 'BEG 1/10']);
    eq('a core question in a v4.5 tab', await v45({ cpp: { cpp_intro_01: true } }), ['skipped', 'SKIPPED']);
    // localStorage.clear() elsewhere is one event without a key.
    await pA.evaluate(() => localStorage.clear()); await pG.waitForTimeout(400);
    eq('storage cleared', await beg(pG), {});
    await pA.close();
    report('v5.0 E44, E75: two tabs: unions, exam rules, import and reset in the other tab, and what a v4.5 tab does', fails);
  }

  // A boot adds what storage already proves; a build without the tier keeps all of it.
  {
    const fails = [];
    const seed = JSON.stringify({ v: 1, t: { cpp: { d: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] } } });
    const look = async (ctx) => {
      const p = await openPage(ctx);
      const r = await p.evaluate(() => {
        const g = window.__ghost, code = g.app.state.exportCode();
        return { state: g.begState(g.app.state, 'cpp'), code, dec: g.ShareCode.decode(code).beg, earned: g.Achievements.has('basic_training'), listed: g.Achievements.list().map((d) => d.id), books: g.BookHost.on() ? 4 : 0 };
      });
      await p.close();
      return r;
    };
    await pG.evaluate((v) => { window.__b.fresh(); localStorage.setItem('ghost.beg.v1', v); }, seed);
    const on = await look();
    const ctxOff = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctxOff.addInitScript((v) => { try { localStorage.setItem('ghost.beg.v1', v); } catch (_) {} }, seed);
    await ctxOff.route((u) => u.href === pageUrl, (r) => r.fulfill({ contentType: 'text/html', body: openBeginner(built, []) }));
    const off = await look(ctxOff);
    // The same page before any book is out: the book's four are not listed, the rest is the same.
    const ctxNone = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctxNone.addInitScript((v) => { try { localStorage.setItem('ghost.beg.v1', v); } catch (_) {} }, seed);
    await ctxNone.route((u) => u.href === pageUrl, (r) => r.fulfill({ contentType: 'text/html', body: openBeginner(built, ['sql', 'cpp', 'cuda'], []) }));
    const none = await look(ctxNone); await ctxNone.close();
    if (none.books || none.state !== 'done' || !none.earned || none.code !== on.code || none.listed.length !== 23 || none.listed.includes('first_page')) fails.push('no book: ' + JSON.stringify(none));
    // Finished chapters need the question index, which loads after the boot check.
    await pG.evaluate(() => { window.__b.fresh(); localStorage.setItem('ghost.book.v1', JSON.stringify({ v: 1, b: { cpp: { s: 'beg.program', c: window.BEGINNER_BUNDLE.books.cpp.sections.map((x) => x[0]) } } })); });
    const pBook = await openPage();
    await pBook.waitForFunction(() => window.BEGINNER_BUNDLE, null, { timeout: 10000 }).catch(() => {});
    await pBook.waitForTimeout(100);
    const book = await pBook.evaluate(() => [['first_page', 'chapter_done', 'bookworm'].map((id) => window.__ghost.Achievements.has(id)), document.getElementById('achv-chip').textContent, document.getElementById('sr-live').textContent]);
    await pBook.close();
    if (JSON.stringify(book) !== `[[true,true,true],"3/${on.books ? 27 : 26}",""]`) fails.push('book achievements at boot: ' + JSON.stringify(book));
    await ctxOff.close();
    if (on.state !== 'done' || !on.earned || on.listed.length !== 23 + on.books) fails.push('tier on: ' + JSON.stringify(on));
    if (off.state !== 'off' || !off.earned || off.code !== on.code || off.listed.length !== 22 + off.books || !off.listed.includes('basic_training')) fails.push('tier off: ' + JSON.stringify(off));
    if (JSON.stringify(off.dec) !== '{"cpp":{"d":[1,2,3,4,5,6,7,8,9,10]}}') fails.push('decoded: ' + JSON.stringify(off.dec));
    report('v5.0 E79, E101: a boot adds what is proven; with the tier switched off, progress, share code and the earned achievement stay', fails);
  }
  report('v5.0 beginner state: no page errors', gErrors.map((e) => 'pageerror: ' + e));
  await ctxG.close();
}

// ------------------------------------------- Absolute Beginner: flow (v5.0)
// E12-E46, E51, E61 and E68-E74 of docs/v5/ENGINEERING.md, on the C++ fixture tier
// (tests/lib/beg_fixture.py) and on copies of it for the other tracks made here;
// its 12 exam items are tripled to a pool of 36. The seven shipped tiers are walked by
// tests/first_steps.mjs, on the page as it is served.
{
  const built = await (await fetch(pageUrl)).text(), open = openBeginner(built, ['python', 'cpp', 'cuda']), none = openBeginner(built, []), bundle = fixtureBundle();
  const fErrors = [], net = { cdn: true, bundle: true, page: open, real: false };   // bundle: true, false (blocked) or another body; real: that body is the shipped one
  const newFlow = async (opts, settings = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block', ...opts });
    await ctx.addInitScript((s) => {
      try {
        sessionStorage.setItem('ghost.booted', '1');
        Object.entries({ 'ghost.motion': 'off', ...s }).forEach(([k, v]) => localStorage.setItem(k, v));
      } catch (_) {}
    }, settings);
    await ctx.route((u) => u.href === pageUrl, (r) => r.fulfill({ contentType: 'text/html', body: net.page }));
    await ctx.route('**/beginner-bundle.js*', (r) => (net.bundle ? r.fulfill({ contentType: 'text/javascript', body: net.bundle === true ? bundle : net.bundle }) : r.abort()));
    await ctx.route('https://cdn.jsdelivr.net/**', async (r) => {
      if (net.cdn) return r.continue();
      await new Promise((x) => setTimeout(x, 3000));       // slow, then dead: whoever waits for Python shows it
      return r.abort().catch(() => {});
    });
    const p = await ctx.newPage();
    // A download that ends half way while Python boots (the network, or net.cdn turned off by a
    // later row) also rejects inside Pyodide, in its worker. The page reports that itself.
    p.on('pageerror', (e) => { if (!(e.message === 'Failed to fetch' && /pyodide-worker\.js/.test(e.stack))) fErrors.push('pageerror: ' + e.message + ' ' + e.stack); });
    p.on('console', (m) => { if (/_beg and _practice/.test(m.text())) fErrors.push(m.text()); });
    await p.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await setUp(p);
    return p;
  };
  /** After every load of the page: the tiers and window.__f. */
  const setUp = async (p) => {
    await p.waitForFunction((b) => window.__ghost && window.__ghost.app && window.__ghost.app.sql.ready && (!b || window.BEGINNER_BUNDLE), net.bundle === true || net.real, { timeout: 30000 });
    await p.evaluate((real) => {
      const g = window.__ghost, app = g.app;
      if (window.BEGINNER_BUNDLE && !real) {
        // A pool of 36: each item three times, with an id and a prompt of its own. Fresh
        // text for `why`, so that a search for it (E74) cannot find the page's own words.
        const tiers = window.BEGINNER_BUNDLE.tracks, x = tiers.cpp.exam;
        tiers.cpp.exam = [0, 1, 2].flatMap((k) => x.map((it, i) => {
          const n = String(k * 12 + i + 1).padStart(2, '0');
          return { ...JSON.parse(JSON.stringify(it)), id: 'cpp_bx_' + n, prompt: it.prompt + (k ? ' [' + (k + 1) + ']' : ''), why: 'WHY-' + n + ': ' + it.why };
        }));
        // The other tracks: the same items under their ids, `write` with a Python question.
        const text = JSON.stringify(tiers.cpp);
        for (const [t, id] of Object.entries({ python: 'py', sql: 'sql', javascript: 'js', rust: 'rs', cuda: 'cuda', hip: 'hip' })) {
          const it = tiers[t] = JSON.parse(text.replace(/cpp_(beg|bx)_/g, id + '_$1_'));
          Object.assign(it.items[9].q, { assertion: { type: 'stdout_equals' }, fallback_expected: 'tire_count = 8\nprint(tire_count)' });
          delete it.items[9].q.ctx;
        }
      }
      const F = window.__f = {
        said: [],
        eq(fails, label, got, want) { if (JSON.stringify(got) !== JSON.stringify(want)) fails.push(label + ': ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); },
        has(fails, label, text, ...parts) { parts.forEach((x) => { if (!text.includes(x)) fails.push(label + ': no ' + JSON.stringify(x) + ' in ' + JSON.stringify(text.slice(-700))); }); },
        fresh() {
          if (app.mode !== 'IDLE') app._exitCurrentContext();
          app.state.resetAll(); g.PromoLog.clear(); g.PromoSeen.clear(); g.LearnLog.clear(); g.Achievements.clear(); g.BegLog.clear(); g.ExamRun.clear();
          app.history = []; app.historyIdx = 0; app.shownConcepts.clear(); app._hintPos.clear();
          app.term.reset(); app.writePrompt(); F.said.length = 0;
        },
        /** Items 1 to n and their pages are done. */
        upTo(n, track = 'cpp') {
          for (let i = 1; i <= n; i++) g.BegLog.done(track, i);
          window.BEGINNER_BUNDLE.tracks[track].pages.forEach((p, i) => { if (p.before <= n) g.BegLog.page(track, i + 1); });
        },
        async idle() { await new Promise((r) => setTimeout(r, 25)); for (let i = 0; app._busy && i < 900; i++) await new Promise((r) => setTimeout(r, 15)); await new Promise((r) => app.term.write('', r)); },
        async text(from = 0) {
          await new Promise((r) => app.term.write('', r));
          const b = app.term.buffer.active, out = [];
          for (let i = from; i < b.length; i++) out.push((b.getLine(i).isWrapped ? '' : ' ') + b.getLine(i).translateToString(true));
          return out.join('').replace(/\s+/g, ' ');
        },
        /** Do something; returns what was printed meanwhile. */
        async out(fn) {
          // From a mark: a full scrollback loses lines at its top meanwhile.
          await F.text(); const m = app.term.registerMarker(0), n = (await F.text(m.line)).trimEnd().length;
          await fn(); await F.idle();
          const text = m.line < 0 ? await F.text() : (await F.text(m.line)).slice(n);
          m.dispose(); return text;
        },
        /** Keys as a keyboard sends them: Enter comes by itself, unlike in a paste. */
        type(keys) { const m = /^([^\r]+)\r$/.exec(keys); if (m) { app.onData(m[1]); app.onData('\r'); } else app.onData(keys); },
        send: (keys) => F.out(() => F.type(keys)),
        /** The tracks that `track` waits for are finished, and no other track has a core answer. */
        before(track) {
          const done = app.state.state.completed;
          Object.keys(done).forEach((t) => { done[t] = {}; });
          ({ cuda: ['cpp'], hip: ['cpp', 'cuda'] }[track] || []).forEach((t) => ['introductory', 'amateur', 'intermediate'].forEach((tier) => g.QUESTIONS[t][tier].forEach((q) => app.state.markComplete(t, q.id))));
        },
        async start(words) { if (app.mode !== 'IDLE') app._exitCurrentContext(); return F.send('start ' + words + '\r'); },
        at() {
          const B = app._beg, x = B && B.path[B.pos];
          return !B ? app.mode : !x ? 'first' : x.page ? 'page ' + x.n : 'item ' + x.n;
        },
        fmt() { const B = app._beg, x = B && B.path[B.pos]; return x && x.item ? x.item.fmt : ''; },
        /** What a learner who knows types now: one entry for each Enter. */
        right() {
          const B = app._beg, it = (B.path[B.pos] || {}).item;
          if (!it) return [''];
          if (it.steps) return [it.steps[B.step].line];
          if (it.blanks) return it.sets ? it.sets[0] : it.blanks.map((b) => b.accept[0]);
          if (it.options) return ['ABCDE'[B.order.indexOf(it.options.findIndex((o) => o.ok))]];
          return [it.q ? it.q.expected_query || it.q.assertion.structure || it.q.fallback_expected : it.fmt === 'predict' ? it.expect : String(it.answer)];
        },
        async solve() { for (const t of F.right()) { app._replaceBuffer(t); await app.doSubmit(); } },
        async finish() { for (let i = 0; i < 60 && app._beg; i++) await F.solve(); },
        /** As right(), but not right: another letter, line or text. */
        wrong: () => F.right().map((x) => (/^[A-E]$/.test(x) ? (x === 'A' ? 'B' : 'A') : F.fmt() === 'spot_mistake' ? (x === '1' ? '2' : '1') : 'zz9')),
        async miss() { for (const t of F.wrong()) { app._replaceBuffer(t); await app.doSubmit(); } },
        /** Exam questions, right or wrong: 'ox' is one of each. */
        async answers(marks) { for (const m of marks) await (m === 'o' ? F.solve() : F.miss()); },
        /** A fresh exam at question n, everything before it right. */
        async exam(n, track = 'cpp') { const out = await F.start(track + ' beginner exam new'); await F.answers('o'.repeat(n - 1)); await F.idle(); return out; },
        run: () => g.ExamRun.read(),
        question() { const B = app._beg; return B && B.mode === 'exam' ? [B.pos + 1, B.path[B.pos].item.id, B.order.join('')] : null; },
        focus: () => { const e = document.activeElement; return e === app.term.textarea ? 'terminal' : e.id || e.dataset.beg || e.tagName; },
      };
      new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.data && n.data.trim()) F.said.push(n.data); }))).observe(document.getElementById('sr-live'), { childList: true });
    }, net.real);
  };
  const LESSON = 'C++ · INTRODUCTORY · CONCEPTS';   // printed once above the Introductory lesson
  const p = await newFlow();
  const settled = (pg) => pg.evaluate(() => window.__f.idle());

  report('v5.0 E12, L-49: `start cpp` as a new learner: the first screen with the help block, then page 1; the block never again', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog } = window.__ghost, fails = [];
    const HELP = 'You type at the bottom and press Enter. Three words help at every question: `hint` gives you a nudge, `show` shows the answer after two tries, `back` goes back. You cannot break anything. Press Enter to start.';
    f.fresh();
    let out = await f.send('start cpp\r');
    f.has(fails, 'first screen', out, '>> C++ TRACK ENGAGED (Absolute Beginner, 0/10)', 'These are the first steps in C++. Ten short items', 'Know the basics already? Type `exam`: 12 questions, 10 right opens Introductory.', HELP);
    f.eq(fails, 'one live message', f.said.length, 1);
    f.has(fails, 'live message', f.said[0] || '', 'You cannot break anything');
    f.eq(fails, 'place, prompt, track', [f.at(), app.prompt, app.state.getActiveTrack(), app.currentQ.beg], ['first', 'read> ', 'cpp', 'page']);
    f.eq(fails, 'header', ['hdr-track', 'hdr-rank', 'hdr-progress'].map((id) => document.getElementById(id).textContent), ['C++', 'BEGINNER', '0/10']);
    out = await f.send('back\r');
    f.has(fails, 'back on the first screen', out, 'This is the first page.');
    if (BegLog.any()) fails.push('progress was written before Enter');
    out = await f.send('\r');
    f.has(fails, 'page 1', out, '[C++ / BEGINNER / READ', 'A program is a list of instructions', 'Press Enter to go on.');
    f.eq(fails, 'on page 1', f.at(), 'page 1');
    out = await f.send('\r');
    f.eq(fails, 'then item 1, page 1 read', [f.at(), BegLog.get('cpp').r], ['item 1', [1]]);
    f.has(fails, 'item 1', out, '[C++ / BEGINNER / 1/10]', 'std::cout << "Hello, garage!";', 'the end of the statement');
    out = await f.start('python');
    if (out.includes('You cannot break')) fails.push('the help block came twice');
    f.has(fails, 'another track', out, 'first steps in Python', 'Press Enter to start.');
    f.eq(fails, 'another track', f.at(), 'first');
    out = await f.start('cpp');
    f.eq(fails, 'cpp again', f.at(), 'item 1');
    f.has(fails, 'cpp again', out, '(Absolute Beginner, 0/10)');
    return fails;
  }));

  report('v5.0 E41: `hint`, `show`, `exit` run behind a kept answer and alone on the last line, and the answer comes back; not inside code, not from a paste', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog } = window.__ghost, fails = [], bad = 'double tax_rate = 0.8;', box = () => [app.inputBuffer, app.cursorPos];
    const kept = (label, text) => f.eq(fails, label + ': the answer is back', box(), [text, text.length]);
    const core = async () => { f.fresh(); BegLog.exam('cpp', 10, [], []); app.state.markComplete('cpp', 'cpp_intro_01'); await f.start('cpp'); app._replaceBuffer(''); };
    await core();
    f.eq(fails, 'question', app.currentQ && app.currentQ.id, 'cpp_intro_02');
    app._replaceBuffer(bad);
    f.has(fails, 'miss', await f.out(() => app.doSubmit()), 'Revise your answer below'); kept('miss', bad);
    f.has(fails, 'hint', await f.send('hint\r'), 'Hint 1 of 3'); kept('hint', bad);
    f.has(fails, 'HINT', await f.send('HINT\r'), 'Hint 2 of 3'); kept('HINT', bad);
    f.has(fails, 'show', await f.send('show\r'), 'reveal unlocks after 3 tries on this question (1 of 3 so far)'); kept('show', bad);
    f.has(fails, 'help', await f.send('help\r'), 'IN-TRACK HELP'); kept('help', bad);
    for (let i = 0; i < 2; i++) await f.out(() => app.doSubmit());
    f.has(fails, 'reveal', await f.send('reveal\r'), 'CANONICAL ANSWER'); kept('reveal', bad);
    f.has(fails, 'after RUN', await f.out(() => app.doRun()), 'C++ does not run on this page. The check reads your answer like this: double tax_rate = 0.8;'); kept('RUN', bad);
    f.has(fails, 'hint after RUN', await f.send('hint\r'), 'Hint 3 of 3'); kept('hint after RUN', bad);
    app._replaceBuffer(''); await f.send('const double\r');
    f.has(fails, 'after an Enter', await f.send('hint\r'), 'Hint 3 of 3'); kept('after an Enter', 'const double\n');
    // Text stays text: a longer line, a changed answer, a caret in the middle, a paste.
    for (const line of ['int hint', 'const double exit', 'hint;', 'showing']) { app._replaceBuffer(line); await f.send('\r'); f.eq(fails, line, app.inputBuffer, line + '\n'); }
    app._replaceBuffer('int a;\nhint'); app.cursorPos = 3; app.redrawInput(); await f.send('\r'); f.eq(fails, 'caret in the middle', app.inputBuffer, 'int\n a;\nhint');
    app._replaceBuffer(''); await f.send('int a;\rhint\rexit\rint b;'); f.eq(fails, 'a paste', [app.inputBuffer, app.mode], ['int a;\nhint\nexit\nint b;', 'TRACK']);
    app._replaceBuffer(bad); await f.out(() => app.doSubmit());
    f.has(fails, 'exit', await f.send('exit\r'), 'Exiting track.'); f.eq(fails, 'exit', [app.mode, app.inputBuffer], ['IDLE', '']);
    await f.start('cpp'); f.has(fails, 'Ctrl+C names the way back', await f.send('\x03'), '^C', 'Type `start cpp` to go on.'); f.eq(fails, 'Ctrl+C', app.mode, 'IDLE');
    // Item 10 of the beginner tier: the same words, with `back`.
    f.fresh(); f.upTo(9); await f.start('cpp');
    f.eq(fails, 'item 10', f.at(), 'item 10');
    await f.send('std::cout\r');
    f.has(fails, 'item 10: show', await f.send('show\r'), 'One more try first.'); kept('item 10: show', 'std::cout\n');
    await f.send('\r'); f.has(fails, 'item 10: hint', await f.send('hint\r'), 'Hint 1 of 3'); kept('item 10: hint', 'std::cout\n\n');
    for (let i = 0; i < 2; i++) { app._replaceBuffer('zz9'); await f.out(() => app.doSubmit()); }
    await f.send('zz9\r'); f.has(fails, 'item 10: granted', await f.send('show\r'), 'Now enter it yourself.'); f.eq(fails, 'item 10: granted, an empty box', app.inputBuffer, '');
    await f.send('zz9\r'); await f.send('back\r'); f.eq(fails, 'item 10: back', [/^(item 9|page \d)$/.test(f.at()), app.inputBuffer], [true, '']);
    f.has(fails, 'Ctrl+C in the tier', await f.send('\x03'), 'Type `start cpp` to go on.');
    await f.exam(2); const out = await f.send('\x03');
    f.has(fails, 'Ctrl+C in the exam', out, 'Paused at question 2 of 12.'); if (out.includes('Type `start cpp`')) fails.push('Ctrl+C in the exam says it twice');
    return fails;
  }));

  report('v5.0: a wrong gap is named when an item has two; core feedback and RUN say it in plain words', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog, QUESTIONS } = window.__ghost, fails = [];
    f.fresh(); f.upTo(2); await f.start('cpp beginner 3');
    await f.send('enter\r');
    f.has(fails, 'gap 1 of 2', await f.send(';\r'), 'Not quite. Look at gap 1.');
    f.eq(fails, 'and asks for it again', app.prompt, 'gap 1 of 2> ');
    await f.send('\\n\r');
    f.has(fails, 'gap 2 of 2', await f.send('zz9\r'), 'Not quite. Look at gap 2.');
    const it = window.BEGINNER_BUNDLE.tracks.cpp.items[2], { code, blanks } = it;
    it.code = code.map((l) => l.replace(/\[\[2\]\]|__2__/, blanks[1].accept[0])); it.blanks = [blanks[0]];
    f.fresh(); f.upTo(2); await f.start('cpp beginner 3');
    let out = await f.send('zz9\r'); f.has(fails, 'one gap', out, 'Not quite.'); if (/Look at gap \d/.test(out)) fails.push('one gap: ' + out);
    Object.assign(it, { code, blanks });
    // `track` at question n of its Introductory tier; one answer by SUBMIT, one by RUN.
    const at = async (track, n) => { f.fresh(); f.before(track); BegLog.exam(track, 10, [], []); QUESTIONS[track].introductory.slice(0, n - 1).forEach((q) => app.state.markComplete(track, q.id)); await f.start(track); };
    const say = async (label, code, ...want) => { app._replaceBuffer(code); out = await f.out(() => app.doSubmit()); f.has(fails, label, out, ...want); if (/structure mismatch|stdout|result set|undefined/.test(out)) fails.push(label + ' speaks to programmers: ' + out); };
    await at('rust', 5);
    await say('rust 5', 'let values = vec![1 2 3];', 'A comma goes between two values.');
    out = await f.out(() => app.doRun()); f.has(fails, 'Rust RUN', out, 'Rust does not run on this page. The check reads your answer like this:', 'let values'); if (/no execution|normalized:/.test(out)) fails.push('Rust RUN: ' + out);
    await at('rust', 3); await say('rust 3', 'let rate: f64 = 0;', 'Write the f64 with its point.');
    await at('cpp', 5);
    f.eq(fails, 'the card of a track that does not run', /Ctrl\+Enter shows how your code is read/.test(document.getElementById('active-question').textContent.replace(/\s+/g, ' ')), true);
    await say('cpp 5', 'square(int x) { return x * x; }', 'This differs from what the task asks for near `');
    await at('cuda', 2); await say('cuda 2', 'int i = blockIdx * blockDim + threadIdx;', 'Each of the three holds an x, a y and a z.');
    await say('cuda 2 without blockIdx', 'int i = threadIdx.x;', 'The blocks before yours are missing.');
    // The coach speaks first here; the reply of the engine names the box that lacks its .x (LEFT 18).
    for (const [code, name] of [['blockIdx * blockDim + threadIdx', 'blockIdx'], ['blockIdx.x * blockDim + threadIdx.x', 'blockDim'], ['blockIdx.x * blockDim.x + threadIdx', 'threadIdx']])
      f.eq(fails, 'cuda 2, engine, ' + name, (await app._engineFor('cuda').evaluate(`int i = ${code};`, app.currentQ)).detail, `${name} holds three numbers: write ${name}.x`);
    await at('sql', 6); await say('sql, no row', "SELECT * FROM work_orders WHERE status = 'open';", 'your answer brought back no rows. Does it start with SELECT? Check the spelling and the capitals, then the test: can any row pass it?');
    for (const sql of ['DELETE FROM mechanics WHERE id = 99;', 'SELECT name FROM customers WHERE phone = NULL;']) await say('sql, no row', sql, 'your answer brought back no rows. Does it start with SELECT?', 'can any row pass it?');
    f.has(fails, 'sql RUN, no row', await f.out(() => app.doRun()), '(no rows)');
    await at('javascript', 1 + QUESTIONS.javascript.introductory.findIndex((q) => q.assertion.type === 'stdout')); await say('js, nothing shown', '1 + 1;', 'the screen should show: "', 'your code showed: ""');
    f.has(fails, 'js RUN', await f.out(async () => { app._replaceBuffer('console.log("hi")'); await app.doRun(); }), 'the screen shows: hi');
    f.eq(fails, 'the card of a track that runs', /Ctrl\+Enter runs your code/.test(document.getElementById('active-question').textContent.replace(/\s+/g, ' ')), true);
    f.has(fails, 'schema', await (async () => { await at('sql', 1); return f.send('schema\r'); })(), '10 customers (2 without a phone number)');
    return fails;
  }));

  report('v5.0: `concepts <tier>`, `examples` and `cheatsheet` open the lessons of a track, also at GHOST> and after the track is closed', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog, QUESTIONS } = window.__ghost, fails = [], idle = () => f.eq(fails, 'mode', [app.mode, app.prompt], ['IDLE', 'GHOST> ']);
    f.fresh();
    f.has(fails, 'no track', await f.send('concepts\r'), 'No track yet. `start sql` begins one.'); idle();
    const clear = (track, tiers) => tiers.forEach((t) => QUESTIONS[track][t].forEach((q) => app.state.markComplete(track, q.id)));
    app.state.setActiveTrack('cpp');
    f.has(fails, 'beginner tier', await f.send('concepts\r'), 'has its own pages. `start cpp` goes on there.');
    ['sql', 'python'].forEach((t) => BegLog.exam(t, 10, [], [])); clear('sql', ['introductory', 'amateur']); app.state.setActiveTrack('sql');
    f.has(fails, 'current tier', await f.send('concepts\r'), 'SQL · INTERMEDIATE · CONCEPTS'); idle();
    f.has(fails, 'earlier tier', await f.send('Concepts introductory\r'), 'SQL · INTRODUCTORY · CONCEPTS');
    f.has(fails, 'closed tier', await f.send('concepts master\r'), 'Master is not open yet in SQL. Open: Introductory, Amateur and Intermediate.');
    f.has(fails, 'no tier', await f.send('concepts foo\r'), 'Usage: concepts [introductory|amateur|');
    f.has(fails, 'next without a walk', await f.send('next\r'), 'Unknown command: next');
    f.has(fails, 'examples', await f.send('examples\r'), 'SQL · INTERMEDIATE · EXAMPLE 1 of');
    f.has(fails, 'next', await f.send('next\r'), 'EXAMPLE 2 of'); f.has(fails, 'back', await f.send('back\r'), 'EXAMPLE 1 of');
    f.has(fails, 'done', await f.send('done\r'), 'Examples walkthrough closed.'); idle();
    f.has(fails, 'cheatsheet', await f.send('cheatsheet\r'), 'Click the QUESTION tab to close.');
    f.eq(fails, 'sheet open', document.getElementById('cheatsheet-panel').classList.contains('active'), true);
    document.getElementById('tab-question').click();
    f.eq(fails, 'sheet closed', document.getElementById('cheatsheet-panel').classList.contains('active'), false);
    // In the track: the meta-command, and a lower question decides for `examples` too.
    await f.send('cheatsheet\r'); await f.start('sql');
    f.eq(fails, 'a start brings the question to the front', document.getElementById('cheatsheet-panel').classList.contains('active'), false);
    f.has(fails, 'in the track', await f.send('concepts amateur\r'), 'SQL · AMATEUR · CONCEPTS');
    f.eq(fails, 'no miss', app.state.state.stats.attempts, 0);
    const q = app.currentQ; app.currentQ = QUESTIONS.sql.introductory[0];
    f.has(fails, 'examples of the question', await f.send('examples\r'), 'SQL · INTRODUCTORY · EXAMPLE 1 of'); app.currentQ = q; app.exState = null;
    f.has(fails, 'show has no meaning here', await f.send('show\r'), 'There is no `show` for this question. Try `hint`.');
    f.eq(fails, 'show is no miss', app.state.state.stats.attempts, 0);
    f.has(fails, 'goto', await f.out(() => app.cmdGoto('py_intro_01')), 'Type `exit`, then `start python` to attempt.');
    // A closed track names them.
    f.fresh(); ['sql', 'python'].forEach((t) => BegLog.exam(t, 10, [], [])); clear('sql', Object.keys(QUESTIONS.sql));
    f.has(fails, 'closed', await f.start('sql'), 'track closed (50/50)', '`concepts <tier>`, `examples` and `cheatsheet` still open its lessons.');
    f.has(fails, 'closed: read', await f.send('concepts experienced\r'), 'SQL · EXPERIENCED · CONCEPTS');
    f.has(fails, 'goto at GHOST>', await f.out(() => app.cmdGoto('py_intro_01')), 'Type `start python` to attempt.');
    return fails;
  }));

  report('v5.0: a screen reader hears the question after start, daily, sprint, skip, review and a right answer, in one message per step', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog, LearnLog, QUESTIONS } = window.__ghost, fails = [];
    const clean = (s) => s.replace(/`/g, ''), said = () => f.said.filter((x) => x.trim());
    const step = async (label, fn, start) => {
      f.said.length = 0; await f.out(fn);
      const got = said(), want = app.currentQ ? clean(app.currentQ.prompt) : '';
      if (got.length !== 1) fails.push(label + ': ' + got.length + ' messages: ' + JSON.stringify(got).slice(0, 400));
      else if (!got[0].startsWith(start) || !got[0].includes(want)) fails.push(label + ': ' + got[0].slice(0, 300));
      if (got.length && document.getElementById('sr-live').textContent !== got[got.length - 1]) fails.push(label + ': the region holds another text');
    };
    const type = (s) => () => f.type(s + '\r');
    f.fresh(); BegLog.exam('sql', 10, [], []); QUESTIONS.sql.introductory.slice(0, 7).forEach((q) => app.state.markComplete('sql', q.id));
    const right = () => { app._replaceBuffer(app.currentQ.expected_query); return app.doSubmit(); };
    await step('start', type('start sql'), 'The lesson is in the Question panel, under Lesson and examples. SQL, Introductory, question 8 of 10. ');
    await step('right', right, 'Correct.');
    await step('daily', type('daily sql'), 'SQL, daily drill. ');
    await step('daily right', right, 'Correct. ');
    await step('sprint', type('sprint'), 'Sprint started: 5 sql questions. Esc abandons. SQL sprint, question 1 of 5. ');
    await step('skip', type('skip'), 'Skipped. SQL sprint, question 2 of 5. ');
    await step('sprint right', right, 'Correct.');
    await step('abandon', () => app._sprintAbandon(), 'Sprint abandoned. SQL, ');
    const due = LearnLog.due; LearnLog.due = () => ['sql_intro_02'];
    try { await step('review', type('review'), 'SQL, review, 1 due. '); LearnLog.due = () => []; await step('review right', right, 'Correct. '); }
    finally { LearnLog.due = due; }
    return fails;
  }));

  report('v5.0: core answers on the border, of another kind or without `await` are refused in plain words', await p.evaluate(async () => {
    const f = window.__f, { app, QUESTIONS } = window.__ghost, fails = [], q = (id) => Object.values(QUESTIONS).flatMap((t) => Object.values(t).flat()).find((x) => x.id === id);
    const js = async (id, code) => { const r = await app.js.evaluate(code, q(id)); return r.ok ? 'ok' : r.detail; }, KIND = 'The numbers are right, but the task asks for a Float32Array and not for a normal array.';
    const mag = 'const m = Math.hypot(...xs); ';
    for (const [label, code, want] of [
      ['from', `const normalize_f32 = (xs) => { ${mag}return Float32Array.from(xs, (x) => x / m); }`, 'ok'],
      ['new', `function normalize_f32(xs) { ${mag}return new Float32Array(xs.map((x) => x / m)); }`, 'ok'],
      ['array', `function normalize_f32(xs) { ${mag}return xs.map((x) => x / m); }`, KIND],
      ['Float64Array', `function normalize_f32(xs) { ${mag}return Float64Array.from(xs, (x) => x / m); }`, KIND],
      ['pasted', 'const normalize_f32 = (xs) => new Float32Array([0.6, 0.8]);', 'normalize_f32([0, 2])'],
      ['nothing', 'function normalize_f32(xs) { }', 'normalize_f32([3, 4])'],
    ]) { const got = await js('js_mas_03', code); if (want === 'ok' ? got !== 'ok' : !got.includes(want)) fails.push('js_mas_03 ' + label + ': ' + got); if (/=>|flatMap|instanceof/.test(got)) fails.push('js_mas_03 ' + label + ' prints the check: ' + got); }
    f.has(fails, 'undefined', await js('js_intro_07', 'const vehicle_count = vehicles.len;'), "'vehicle_count' holds undefined, so no value arrived. Check the names on the right of =.");
    f.has(fails, 'undefined property', await js('js_intro_09', 'const car_make = car.Make;'), "'car_make' holds undefined");
    f.has(fails, 'no such name', await js('js_intro_07', 'const count = 1;'), 'vehicle_count is not defined');
    const promise = await js('js_int_04', 'const result = fetch_data;') + await js('js_int_04', q('js_int_04').fallback_expected || 'const result = Promise.resolve(1);');
    f.has(fails, 'a promise', promise, 'a Promise: wait for it with await');
    const border = 'Right for the rows of today, but not with more rows: ';
    for (const [id, sql, why] of [
      ['sql_am_01', "SELECT * FROM vehicles WHERE make = 'Nissan' AND year > 1990 AND year < 1999", 'both years count'],
      ['sql_am_08', "SELECT * FROM vehicles WHERE make = 'Nissan'", 'SWISSCAR'],
      ['sql_am_10', "SELECT id, CASE WHEN total_cost > 2000 THEN 'High' ELSE 'Low' END AS bracket FROM work_orders", 'exactly 2000'],
      ['sql_int_06', 'SELECT c.name, COUNT(*) FROM customers c JOIN vehicles v ON v.customer_id = c.id GROUP BY c.id HAVING COUNT(*) = 2', '2 or more'],
      ['sql_exp_02', 'SELECT mechanic_id, SUM(total_cost) FROM work_orders GROUP BY mechanic_id HAVING SUM(total_cost) >= 5000', 'exactly 5000'],
      ['sql_exp_09', 'SELECT status, SUM(CASE WHEN total_cost > 4000 THEN 1 ELSE 0 END) FROM work_orders GROUP BY status', 'exactly 4000'],
    ]) { const r = await app.sql.evaluate(sql, q(id)); if (r.ok) fails.push(id + ' accepted the border'); else f.has(fails, id, r.detail, border, why);
      const k = await app.sql.evaluate(q(id).expected_query, q(id)); if (!k.ok) fails.push(id + ' key refused: ' + k.detail); }
    // The engine keeps its words; the learner reads a sentence.
    f.fresh(); window.__ghost.BegLog.exam('javascript', 10, [], []); QUESTIONS.javascript.introductory.forEach((x) => app.state.markComplete('javascript', x.id)); await f.start('javascript');
    app._replaceBuffer('const doubled = []; for (const s of scores) doubled.push(s * 2);');
    f.has(fails, 'forbidden', await f.out(() => app.doSubmit()), 'The task asks for a way without `for`.');
    return fails;
  }));

  report('v5.0 E12: the words after `start <track>`; which item opens', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog, BeginnerFlow } = window.__ghost, fails = [];
    const parse = (s) => { const x = BeginnerFlow.parse(s.split(' ')); return x && [x.n, x.exam, x.fresh]; };
    for (const [s, want] of [['', null], ['now', null], ['4', null], ['beginner', [0, false, false]], ['BEG', [0, false, false]], ['beginner 4', [4, false, false]], ['beg 10', [10, false, false]],
      ['beginner 11', [0, false, false]], ['beginner 0', [0, false, false]], ['beginner 4x', [0, false, false]], ['beginner exam', [0, true, false]], ['beg Exam NEW', [0, true, true]]]) f.eq(fails, 'parse ' + s, parse(s), want);
    const go = async (words, want, ...says) => {
      const out = await f.start(words);
      f.eq(fails, 'start ' + words, f.at(), want);
      f.has(fails, 'start ' + words, out, ...says);
      return out;
    };
    f.fresh();
    await go('cpp beginner 7', 'first');                        // still new: the first screen, not a refusal
    f.upTo(3);
    await go('cpp', 'page 2', '(Absolute Beginner, 3/10)');
    BegLog.page('cpp', 2);
    await go('cpp', 'item 4');
    await go('cpp please', 'item 4');
    await go('cpp beginner 4', 'item 4');
    await go('cpp beg 2', 'item 2', 'You did this one already. `next` goes on.');
    const out = await go('C++ BEGINNER 7', 'item 4', 'The items open in order. Next is item 4.');
    if (/not quite/i.test(out)) fails.push('a refusal reads like a mistake');
    BegLog.exam('cpp', 10, [], []);
    await go('cpp', 'TRACK', 'Introductory, 0/10');              // cleared: straight to the core
    f.eq(fails, 'core question', app.currentQ.id, 'cpp_intro_01');
    await go('cpp beginner', 'page 1');                          // a revisit starts at the top
    await go('cpp beginner 10', 'item 10');
    await go('sql beginner', 'TRACK', 'The Absolute Beginner tier of SQL is not open right now.', 'Introductory, 0/10');
    await go('klingon beginner', 'IDLE');
    await go('cuda beginner', 'IDLE');                           // locked comes first
    f.eq(fails, 'a locked track leaves the active one alone', app.state.getActiveTrack(), 'sql');
    return fails;
  }));

  // L-9: nothing before a `write` item waits for an engine.
  {
    net.cdn = false;
    const pP = await newFlow();
    const fails = await pP.evaluate(async () => {
      const f = window.__f, { app, BegLog } = window.__ghost, out = [];
      f.fresh();
      const t0 = performance.now();
      app.onData('start python\r');
      while (f.at() !== 'first' && performance.now() - t0 < 5000) await new Promise((r) => setTimeout(r, 5));
      if (performance.now() - t0 > 1000) out.push('the first screen took ' + Math.round(performance.now() - t0) + ' ms');
      await f.idle();
      for (let i = 0; i < 40 && app._beg && f.at() !== 'item 9'; i++) await f.solve();
      f.eq(out, 'items 1-8 while Python loads', [f.at(), BegLog.get('python').d.length, app.py.ready || app.py.failed || false], ['item 9', 8, false]);
      await f.solve();
      f.eq(out, 'item 10', [f.at(), app.py.failed], ['item 10', true]);
      f.has(out, 'item 10', await f.text(), 'PYTHON engine loading… Ctrl+C cancels.', 'Python did not load. Your answer is compared with the expected text instead.');
      app._replaceBuffer('tire_count = 7'); await app.doSubmit();
      f.eq(out, 'a wrong answer still counts as one', [f.at(), (BegLog.get('python').i[10] || {}).w], ['item 10', 1]);
      await f.solve();
      f.eq(out, 'and the right one clears the tier', [f.at(), window.__ghost.begState(app.state, 'python')], ['TRACK', 'done']);
      return out;
    });
    await pP.context().close();
    // Straight to item 10, and Ctrl+C while Python loads.
    const pC = await newFlow();
    fails.push(...await pC.evaluate(async () => {
      const f = window.__f, { app } = window.__ghost, out = [];
      f.fresh(); f.upTo(9, 'python');
      app.onData('start python\r'); await new Promise((r) => setTimeout(r, 400));
      f.eq(out, 'waiting', [app._busy, app.mode], [true, 'IDLE']);
      await f.send('\x03'); await new Promise((r) => setTimeout(r, 200));
      f.eq(out, 'Ctrl+C while Python loads', [app._busy, app.mode, app.prompt, app._beg], [false, 'IDLE', 'GHOST> ', null]);
      // From a core question of another track: it is still that question, and that track grades it.
      f.fresh(); f.upTo(9, 'python'); f.upTo(10); await f.start('cpp');
      f.eq(out, 'the core question', app.currentQ.id, 'cpp_intro_01');
      app.py.init = () => new Promise(() => {}); app.py.ready = app.py.failed = false;
      app._runBusy('', (seq) => app.cmdStart('python', seq)); await new Promise((r) => setTimeout(r, 100));
      f.eq(out, 'waiting again', app._busy, true);
      await f.send('\x03');
      f.eq(out, 'Ctrl+C leaves the question', [app._busy, app.mode, app.prompt, app.state.getActiveTrack(), app.currentQ.id], [false, 'TRACK', 'cpp> ', 'cpp', 'cpp_intro_01']);
      app._replaceBuffer('int bay_count = 4;'); await app.doSubmit(); await f.idle();
      f.eq(out, 'graded as C++', Object.keys(app.state.state.completed.cpp || {}), ['cpp_intro_01']);
      return out;
    }));
    await pC.context().close();
    net.cdn = true;
    report('v5.0 E12, L-9: with jsDelivr slow and then blocked, Python shows its first screen in under 1 s and items 1-9 need no engine; item 10 says what it does', fails);
  }

  // Keyboard only (E70, E72): real keys, from `start cpp` to the graded first core
  // question, with one wrong answer in every format.
  for (const sr of ['0', '1']) {
    const pK = await newFlow({}, { 'ghost.sr': sr }), fails = [], formats = new Set();
    const send = async (text, key) => { await pK.keyboard.type(text); await pK.keyboard.press(key); await settled(pK); };
    const look = () => pK.evaluate(() => { const f = window.__f, B = window.__ghost.app._beg; return { at: f.at(), fmt: f.fmt(), step: B && B.step, right: B ? f.right() : null, said: f.said.splice(0) }; });
    const one = (label, said, ...parts) => {
      if (said.length !== 1) fails.push(label + ': ' + said.length + ' live messages: ' + JSON.stringify(said).slice(0, 400));
      parts.forEach((x) => { if (!(said[said.length - 1] || '').includes(x)) fails.push(label + ': the live message has no ' + JSON.stringify(x) + ': ' + JSON.stringify(said).slice(0, 500)); });
    };
    await pK.evaluate(() => { window.__f.fresh(); window.__ghost.app.term.focus(); });
    const seen0 = await pK.evaluate(() => localStorage.getItem('ghost.promo.seen'));
    await send('start cpp', 'Enter');
    let s = await look(), steps = 0;
    one('first screen', s.said, 'Press Enter to start.');
    const WRONG = { type_along: 'x', fill_gap: 'zzz', write: 'int x = 3;' };
    while (s.at !== 'TRACK' && steps++ < 60) {
      const was = s, key = s.fmt === 'write' ? 'Control+Enter' : 'Enter';
      if (s.fmt && !formats.has(s.fmt)) {
        formats.add(s.fmt);
        if (s.right.length > 1) { await send(s.right[0], key); await look(); }
        await send(WRONG[s.fmt] || (/[1-9]/.test(s.right[0]) ? '123' : 'ABC').split('').find((c) => c !== s.right[0]), key);
        s = await look();
        one('wrong ' + was.fmt, s.said, 'Not quite.');
        if (s.at !== was.at) fails.push('a wrong ' + was.fmt + ' moved on to ' + s.at);
      }
      // Gap 1 was right and stays filled after the wrong gap 2.
      const todo = s.right;
      for (const [i, t] of (was === s ? todo : todo.slice(await pK.evaluate(() => window.__ghost.app._beg.gaps.length))).entries()) {
        await send(t, key);
        s = await look();
        if (was.right.length > 1 && s.at === was.at) one('gap ' + (i + 1), s.said, 'gap ' + (i + 2));
        else one('right at ' + was.at, s.said, was.fmt ? 'Correct.' : '', s.at === 'TRACK' ? 'Introductory is open' : /^item/.test(s.at) ? 'Item ' + s.at.slice(5) + ' of 10.' : 'Read it in the Question panel');
      }
      if (s.at === was.at && s.step === was.step) { fails.push('stuck at ' + s.at); break; }
    }
    if (formats.size < 5) fails.push('formats met: ' + [...formats].join(', '));
    const end = await pK.evaluate(async () => ({ text: await window.__f.text(), q: window.__ghost.app.currentQ && window.__ghost.app.currentQ.id, focus: window.__f.focus(), seen: localStorage.getItem('ghost.promo.seen'), state: window.__ghost.begState(window.__ghost.app.state, 'cpp') }));
    if (end.q !== 'cpp_intro_01' || end.state !== 'done' || end.focus !== 'terminal') fails.push('ended at ' + JSON.stringify({ ...end, text: '' }));
    const order = ['ABSOLUTE BEGINNER · C++ · CLEARED', 'Introductory is open.', 'Read this first. It teaches what the next ten questions need. Type `concepts` to see it again.', LESSON, 'or Ctrl+Enter previews.', 'Declare an int variable named bay_count'];
    const pos = order.map((x) => end.text.indexOf(x));
    if (pos.some((x, i) => x < 0 || (i && x < pos[i - 1])) || end.text.split(LESSON).length !== 2) fails.push('order at the end: ' + pos);
    if (end.text.split('TRACK ENGAGED').length !== 2) fails.push('the track banner was printed again');
    if (end.seen !== seen0) fails.push('ghost.promo.seen changed: ' + end.seen);
    // The next answer is a core answer: Ctrl+Shift+Enter grades it.
    await send('int bay_count = 4;', 'Control+Shift+Enter');
    const q2 = await pK.evaluate(() => [window.__ghost.app.currentQ.id, Object.keys(window.__ghost.app.state.state.completed.cpp || {})]);
    if (JSON.stringify(q2) !== '["cpp_intro_02",["cpp_intro_01"]]') fails.push('the first core answer: ' + JSON.stringify(q2));
    // LQ1: a usual slip gets its coach text, any other wrong answer the words of the grader. Both stay wrong.
    await send('double tax_rate = 0.08;', 'Control+Shift+Enter');
    const slip = await pK.evaluate(async () => [window.__ghost.app.currentQ.id, (await window.__f.text()).replace(/\s+/g, ' ').split('Incorrect.').pop()]);
    if (slip[0] !== 'cpp_intro_02' || !slip[1].includes('This box can still be changed. One word in front of the type closes it for good.')) fails.push('a slip on a core question: ' + JSON.stringify(slip));
    await pK.context().close();
    report('v5.0 E36, E70, E72: keyboard only' + (sr === '1' ? ', screen-reader mode on' : '') + ': from `start cpp` through the tier and the lesson to a graded core question; one live message per step', fails);
  }

  // Tap only (E68): a phone, with the keyboard out only where text has to be typed.
  {
    const pT = await newFlow({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true }), fails = [], formats = new Set();
    await pT.evaluate(() => window.__f.fresh());
    const look = () => pT.evaluate(() => {
      const f = window.__f, g = window.__ghost, B = g.app._beg, bar = document.getElementById('action-bar').getBoundingClientRect(), bad = [];
      const vis = [...document.querySelectorAll('#action-bar button')].filter((b) => b.offsetParent).map((b) => ({ id: b.id || b.dataset.beg, r: b.getBoundingClientRect(), label: b.getAttribute('aria-label'), beg: 'beg' in b.dataset }));
      vis.forEach((b, i) => {
        if (b.r.width < 40 || b.r.height < 40) bad.push(b.id + ' is ' + Math.round(b.r.width) + 'x' + Math.round(b.r.height));
        if (b.r.left < 0 || b.r.right > innerWidth || b.r.top < bar.top || b.r.bottom > bar.bottom) bad.push(b.id + ' leaves the bar');
        vis.slice(i + 1).forEach((c) => { if (b.r.left < c.r.right && c.r.left < b.r.right && b.r.top < c.r.bottom && c.r.top < b.r.bottom) bad.push(b.id + ' overlaps ' + c.id); });
      });
      if (document.documentElement.scrollWidth > innerWidth) bad.push('sideways scroll');
      return { at: f.at(), fmt: f.fmt(), focus: f.focus(), right: B ? f.right() : null, bad, ids: vis.map((b) => b.id), labels: vis.filter((b) => b.beg).map((b) => b.label),
        choices: f.fmt() ? g.BeginnerFlow._choices(B, B.path[B.pos].item).map((c) => c.key + ': ' + c.text) : [], submit: document.getElementById('btn-submit').textContent };
    });
    const tap = async (sel) => { await pT.locator(sel).tap(); await settled(pT); };
    await tap('#start-bar [data-track="cpp"]');
    let s = await look(), n = 0;
    if (s.at !== 'first' || s.focus === 'terminal') fails.push('after a tap on Start C++: ' + JSON.stringify([s.at, s.focus]));
    while (s.at !== 'TRACK' && n++ < 40) {
      const was = s;
      s.bad.forEach((x) => fails.push(s.at + ': ' + x));
      if (s.ids.includes('btn-run')) fails.push('RUN shows at ' + s.at);
      if (!s.submit.includes(s.fmt ? 'CHECK' : 'NEXT')) fails.push(s.at + ': the button says ' + s.submit);
      if (s.choices.length) {
        if (JSON.stringify(s.labels) !== JSON.stringify(s.choices)) fails.push('labels ' + JSON.stringify(s.labels));
        if (!formats.has(s.fmt)) {
          await tap(`#guided-bar [data-beg="${s.choices.map((c) => c[0]).find((c) => c !== s.right[0])}"]`);
          const w = await look();
          if (w.at !== s.at || w.focus === 'terminal') fails.push('a wrong tap: ' + JSON.stringify([w.at, w.focus]));
        }
        await tap(`#guided-bar [data-beg="${s.right[0]}"]`);
      } else if (!s.fmt) await tap('#btn-submit');
      else {
        for (const t of s.right) {
          await pT.locator('.xterm-screen').tap();
          await pT.keyboard.type(t);
          await tap('#btn-submit');
        }
        await pT.evaluate(() => document.activeElement.blur());   // the phone's keyboard is put away
      }
      if (s.fmt) formats.add(s.fmt);
      s = await look();
      if (was.choices.length && s.focus === 'terminal') fails.push('a tap at ' + was.at + ' gave the terminal the focus');
      if (s.at === was.at) { fails.push('stuck at ' + s.at); break; }
    }
    if (formats.size < 5) fails.push('formats met: ' + [...formats].join(', '));
    if (s.at !== 'TRACK' || !s.ids.includes('btn-run') || !s.submit.includes('SUBMIT')) fails.push('the core bar is not back: ' + JSON.stringify([s.at, s.ids, s.submit]));
    // The same from the question sheet: it closes, and the letter shows in the terminal.
    await pT.evaluate(() => { const f = window.__f; f.fresh(); f.upTo(1); return f.start('cpp'); });
    await pT.locator('[data-sheet-open="question"]').tap();
    const key = await pT.evaluate(() => window.__f.right()[0]);
    await tap(`#gq-opts [data-beg="${key}"]`);
    const sheet = await pT.evaluate(async () => [window.__f.at(), !!window.__ghost.GhostPanels._sheet, window.__f.focus() === 'terminal', await window.__f.text()]);
    if (sheet[0] !== 'item 3' || sheet[1] || sheet[2] || !sheet[3].includes(`A-D> ${key} ✓ Correct.`)) fails.push('from the sheet: ' + JSON.stringify(sheet.slice(0, 3)) + sheet[3].slice(-300));
    // A tablet is wider than 900 px and has the same keyboard.
    await pT.setViewportSize({ width: 1024, height: 768 });
    await pT.evaluate(async () => { const f = window.__f; f.fresh(); await f.start('cpp'); document.activeElement.blur(); });
    await tap('#btn-submit');
    const tablet = await pT.evaluate(() => [window.__f.at(), window.__f.focus() === 'terminal']);
    if (JSON.stringify(tablet) !== '["page 1",false]') fails.push('NEXT on a tablet: ' + JSON.stringify(tablet));
    await pT.context().close();
    report('v5.0 E68: tap only at 375 x 812: every format, 40 px buttons, no overlap or sideways scroll; an answer never opens the phone keyboard', fails);
  }

  report('v5.0 E15, 5.3: every key that checks; blanks, gaps, a whole line, paste, Up, `show` after two misses', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog } = window.__ghost, fails = [], w = (n) => (BegLog.get('cpp').i[n] || {}).w || 0;
    f.fresh(); BegLog.page('cpp', 1);
    await f.start('cpp');
    let out = await f.send('\r'); f.has(fails, 'blank', out, 'Type your answer, then Enter');
    out = await f.send('next\r'); f.has(fails, 'next', out, 'Answer this one first. `hint` gives you a nudge.');
    out = await f.send('show\r'); f.has(fails, 'show too early', out, 'One more try first. `hint` gives you a nudge.');
    f.eq(fails, 'nothing counted yet', [w(1), app.state.sessionAttempts, document.getElementById('btn-reveal').hidden], [0, 0, true]);
    const bad = 'std::cout << "Hello, garage!"';
    out = await f.send(bad + '\r');
    f.has(fails, 'miss 1', out, '✗ Not quite.', 'What closes a statement?', 'Up brings your line back.');
    if (out.includes('Type `show`')) fails.push('show was offered after one miss');
    f.eq(fails, 'empty buffer', app.inputBuffer, '');
    await f.send('\x1b[A'); f.eq(fails, 'Up', app.inputBuffer, bad);
    app._replaceBuffer('');
    out = await f.send('hint\r'); f.has(fails, 'hint', out, 'Hint 1 of 3', 'Work from left to right');
    out = await f.out(async () => { app.onData('std::cout'); await app.doRun(); });   // Ctrl+Enter
    f.eq(fails, 'Ctrl+Enter checks', w(1), 2);
    f.has(fails, 'miss 2', out, 'Type `show` to see the answer.');
    out = await f.send('next\r'); f.has(fails, 'next after two', out, 'Answer this one first, or type `show`.');
    f.eq(fails, 'SHOW ME is there', document.getElementById('btn-reveal').hidden, false);
    out = await f.send('show\r'); f.has(fails, 'show', out, 'std::cout << "Hello, garage!";', 'Now enter it yourself. The item still counts.');
    f.eq(fails, 'two misses, one hint, shown, still item 1', [w(1), BegLog.get('cpp').i[1].h, BegLog.get('cpp').i[1].s, f.at(), app.inputBuffer], [2, 1, 1, 'item 1', '']);
    f.eq(fails, 'answers stay out of the history', app.history.filter((h) => h.includes('std')), []);
    await f.solve();                                                                  // CHECK and Ctrl+Shift+Enter
    f.eq(fails, 'done', [f.at(), BegLog.get('cpp').d], ['item 2', [1]]);
    out = await f.send('Q\r'); f.has(fails, 'an unknown letter', out, 'A to D');
    f.eq(fails, 'is not a miss', w(2), 0);
    await f.solve();
    // Two gaps, one Enter each.
    f.eq(fails, 'gap prompt', [f.at(), app.prompt], ['item 3', 'gap 1 of 2> ']);
    await f.send('\\n\r');
    f.eq(fails, 'gap 2', [app.prompt, w(3)], ['gap 2 of 2> ', 0]);
    f.has(fails, 'the card has gap 1', document.getElementById('active-question').textContent, 'Lights on\\n"__2__');
    out = await f.send('clear\r'); f.has(fails, 'clear shows the item again, with gap 1 kept', out, 'Fill the two gaps', 'gap 2 of 2>');
    f.eq(fails, 'clear grades nothing', [app.prompt, w(3)], ['gap 2 of 2> ', 0]);
    await f.send('back\r'); f.eq(fails, 'back', [app.prompt, f.at()], ['gap 1 of 2> ', 'item 3']);
    await f.send('\x1b[A'); f.eq(fails, 'Up after back', app.inputBuffer, '\\n'); app._replaceBuffer('');
    await f.send('\\n\r'); await f.send(':\r');
    f.eq(fails, 'a wrong gap 2 keeps gap 1', [app.prompt, w(3)], ['gap 2 of 2> ', 1]);
    await f.send('back\r'); await f.send('/n\r'); await f.send(';\r');
    f.eq(fails, 'a wrong gap 1 asks for gap 1', [app.prompt, w(3)], ['gap 1 of 2> ', 2]);
    await f.send('std::cout << "Lights on\\n";\r');
    f.eq(fails, 'the whole line in gap 1', f.at(), 'page 2');
    for (const word of ['hint', 'show', 'hello']) { out = await f.send(word + '\r'); f.has(fails, word + ' on a page', out, 'There is nothing to answer here. Press Enter.'); }
    f.eq(fails, 'still the page', f.at(), 'page 2');
    await f.send('next\r');
    out = await f.send('int door_count = 2;\nint b = 3;\n');
    f.has(fails, 'paste', out, 'only the first line was pasted.');
    f.eq(fails, 'the first line, not sent', [app.inputBuffer, f.at(), w(4)], ['int door_count = 2;', 'item 4', 0]);
    await f.send('\r'); f.eq(fails, 'then Enter sends it', f.at(), 'item 5');
    // `write`: Enter is a new line.
    f.upTo(9); await f.start('cpp beginner 10');
    f.has(fails, 'L-50', app.currentQ.prompt, 'This time Enter only starts a new line');
    f.eq(fails, 'prompt', app.prompt, 'cpp> ');
    const three = 'int tire_count\n  =\n  9;';
    await f.send('int tire_count\r'); await f.send('  =\r'); await f.send('  9;');
    f.eq(fails, 'three lines', [app.inputBuffer, w(10)], [three, 0]);
    await app.doRun(); await f.idle();
    f.eq(fails, 'Ctrl+Enter checks a write', [w(10), app.inputBuffer], [1, '']);
    await f.send('\x1b[A'); f.eq(fails, 'Up with three lines', app.inputBuffer, three);
    await app.doSubmit(); await f.idle();
    out = await f.send('show\r'); f.has(fails, 'show for a write', out, 'int tire_count = 8;');
    if (/declaration|token|structure|expected/i.test(out)) fails.push('engine words: ' + out);
    await app.doSubmit(); await f.idle();
    f.eq(fails, 'a blank write is not a miss', [w(10), f.at()], [2, 'item 10']);
    return fails;
  }));

  report('v5.0 E14, E18, E26: a run with a hint and a miss on every item moves no core record, no streak and no core stats', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog, Stats } = window.__ghost, fails = [], calls = [];
    f.fresh();
    app.state.streak = 7;
    const store = () => ['ghost.learn.v1', 'ghost.promo.log', 'ghost.promo.seen'].map((k) => localStorage.getItem(k)), was = store();
    const real = [app.state.markComplete, Stats.grade];
    app.state.markComplete = (...a) => { calls.push('markComplete ' + a[1]); return real[0].apply(app.state, a); };
    Stats.grade = (...a) => { calls.push('Stats.grade'); return real[1].apply(Stats, a); };
    try {
      await f.start('cpp');
      for (let i = 0; i < 60 && app._beg; i++) {
        const n = f.at().slice(5), r = f.right()[0];
        if (f.fmt() && !(BegLog.get('cpp').i[n] || {}).w) {
          await f.send('hint\r');
          app._replaceBuffer(/^[A-E]$/.test(r) ? (r === 'A' ? 'B' : 'A') : /^\d$/.test(r) ? (r === '1' ? '2' : '1') : 'zz');
          await app.doSubmit();
          if (app.prompt.startsWith('gap 2')) { app._replaceBuffer('zz'); await app.doSubmit(); }
        }
        await f.solve();
      }
    } finally { app.state.markComplete = real[0]; Stats.grade = real[1]; }
    f.eq(fails, 'calls', calls, []);
    f.eq(fails, 'streak', app.state.streak, 7);
    f.eq(fails, 'completed', Object.keys(app.state.state.completed.cpp || {}), []);
    const now = store();
    // Clearing the tier serves the first core question, which the ledger notes as seen.
    if (now[0] && JSON.stringify(Object.keys(JSON.parse(now[0]).items || {})) !== '["cpp_intro_01"]') fails.push('ghost.learn.v1: ' + now[0]);
    f.eq(fails, 'promotion log and seals', now.slice(1), was.slice(1));
    const e = BegLog.get('cpp');
    f.eq(fails, 'a miss and a hint on every item', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => [(e.i[n] || {}).w, (e.i[n] || {}).h].join()), Array(10).fill('1,1'));
    f.eq(fails, 'cleared', window.__ghost.begState(app.state, 'cpp'), 'done');
    // The same without the clearing: the ledger is byte for byte what it was.
    f.fresh(); const l0 = localStorage.getItem('ghost.learn.v1');
    await f.start('cpp'); for (let i = 0; i < 12; i++) { await f.send('hint\r'); if (f.at() !== 'item 10') await f.solve(); }
    f.eq(fails, 'ghost.learn.v1', localStorage.getItem('ghost.learn.v1'), l0);
    return fails;
  }));

  report('v5.0 E36, 6.4, 6.5: after the exam: TESTED OUT, the lesson once, then cpp_intro_01; a revisit changes nothing and ends at GHOST>', await p.evaluate(async (LESSON) => {
    const f = window.__f, { app, BegLog } = window.__ghost, fails = [];
    f.fresh(); f.upTo(1);
    app.shownConcepts.add('cpp:introductory');                            // as after a look at the lesson in this visit
    await f.start('cpp'); await f.send('exam\r'); await f.answers('xooooooxooo');
    f.said.length = 0; const enters = f.right().length;                   // a question with gaps takes one for each
    const out = await f.out(() => f.solve());
    f.has(fails, 'record', out, '10 of 12 right. You passed.', 'Achievement: Tested out', 'ABSOLUTE BEGINNER · C++ · TESTED OUT', 'Introductory is open.', LESSON);
    f.eq(fails, 'the lesson, once', out.split(LESSON).length, 2);
    f.eq(fails, 'then the first question', [app.currentQ.id, app._beg], ['cpp_intro_01', null]);
    f.eq(fails, 'one live message for each Enter', f.said.length, enters);
    f.has(fails, 'live', f.said[enters - 1] || '', '10 of 12 right. You passed.', 'tested out', 'Introductory is open');
    f.eq(fails, 'state, run, core', [window.__ghost.begState(app.state, 'cpp'), f.run(), Object.keys(app.state.state.completed.cpp || {})], ['tested', null, []]);
    f.eq(fails, 'activity', app.state.state.activity.filter((a) => /unlock/.test(JSON.stringify(a))).length, 1);
    await f.start('cpp beginner 1');
    const before = JSON.stringify(BegLog.get('cpp').i[1] || null);
    await f.send('zz\r');
    const end = await f.out(() => f.finish());
    f.has(fails, 'end', end, 'That was the last item. Type `start cpp` for your questions.');
    if (end.includes('ABSOLUTE BEGINNER ·')) fails.push('the record came twice');
    f.eq(fails, 'item 1 as it was; GHOST>', [JSON.stringify(BegLog.get('cpp').i[1] || null), app.mode, app.prompt], [before, 'IDLE', 'GHOST> ']);
    return fails;
  }, LESSON));

  // E45: the eight ways out, from an item and from exam question 5. A cleared tier, because
  // sprint, daily and review need it. In the exam these three and `scratch` are refused
  // (7.2), so there the palette's own call starts them.
  report('v5.0 E45: every way out of the tier: `_beg` is null and the next answer belongs to the new mode', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog, LearnLog } = window.__ghost, fails = [];
    const core = () => !!app.currentQ && !app.currentQ.beg, idle = () => app.mode === 'IDLE' && app.prompt === 'GHOST> ' && !app.currentQ;
    const ways = {
      exit: [() => f.type('exit\r'), idle],
      'Ctrl+C': [() => app.onData('\x03'), idle],
      sprint: [(x) => (x ? app._runBusy('', (seq) => app.cmdSprint('cpp', seq)) : f.type('sprint cpp\r')), () => app._sprintRunning() && core()],
      daily: [(x) => (x ? app._runBusy('', (seq) => app.cmdDaily('cpp', seq)) : f.type('daily cpp\r')), () => app._practice && app._practice.kind === 'daily' && core()],
      review: [(x) => (x ? app._runBusy('', (seq) => app.cmdReview(seq)) : f.type('review\r')), () => app._review && core()],
      scratch: [(x) => (x ? app._runBusy('', (seq) => app.cmdScratch('sql', seq)) : f.type('scratch sql\r')), () => app._scratch && !app.currentQ],
      'Start SQL': [() => app._runBusy('', (seq) => app.cmdStart('sql', seq)), () => app.mode === 'TRACK' && app.currentQ.id === 'sql_intro_01'],
      'the core of the same track': [() => app._runBusy('', (seq) => app.cmdStart('cpp', seq)), () => app.mode === 'TRACK' && app.currentQ.id === 'cpp_intro_02'],
    };
    for (const [name, [act, ok]] of Object.entries(ways)) for (const mode of ['tier', 'exam']) {
      const label = name + ' from ' + mode;
      f.fresh(); f.upTo(10); BegLog.cleared('cpp');
      app.state.markComplete('cpp', 'cpp_intro_01');
      [[1, false], [1, true], [2, false], [3, false], [4, false], [5, false], [6, false], [7, false]].forEach(([n, ok]) => LearnLog.grade('cpp_intro_0' + n, ok));
      if (!LearnLog.due(app.state).includes('cpp_intro_01')) { fails.push('nothing is due'); break; }
      await f.start('cpp beginner 5');
      if (f.at() !== 'item 5') { fails.push(label + ': not at item 5: ' + f.at()); continue; }
      if (mode === 'exam') await f.exam(5);
      const was5 = f.question(), out = await f.out(() => act(mode === 'exam'));
      if (app._beg) fails.push(label + ': _beg is still set');
      if (!ok()) fails.push(label + ': ' + JSON.stringify([app.mode, app.prompt, app.currentQ && app.currentQ.id]) + out.slice(-300));
      if (out.includes('Paused at question 5 of 12.') !== (mode === 'exam')) fails.push(label + ': the pause line: ' + out.slice(0, 300));
      if (app.mode === 'TRACK' && !app._scratch && document.getElementById('btn-run').hidden) fails.push(label + ': RUN is hidden');
      if (!document.getElementById('guided-bar').hidden) fails.push(label + ': the answer buttons are still there');
      if (app.mode === 'TRACK' && app.currentQ) {
        const was = JSON.stringify(BegLog.get('cpp')), n = app.state.sessionAttempts;
        app._replaceBuffer(app.state.getActiveTrack() === 'sql' ? 'SELECT 1 AS nope' : 'int zz = 0;'); await app.doSubmit(); await f.idle();
        if (JSON.stringify(BegLog.get('cpp')) !== was || app.state.sessionAttempts !== n + 1) fails.push(label + ': the next answer was not graded there');
      }
      while (app.mode !== 'IDLE') app._exitCurrentContext();
      if (mode === 'exam') { await f.start('cpp beginner exam'); f.eq(fails, label + ': the exam goes on', f.question(), was5); f.eq(fails, label + ': four answers', f.run().a, [1, 1, 1, 1]); }
    }
    return fails;
  }));

  report('v5.0 E13, E16, E40: the Start button, map cells and links, and the `share` help row', await p.evaluate(async () => {
    const f = window.__f, { app, LearnLog } = window.__ghost, fails = [];
    const title = (t) => document.querySelector(`#start-bar [data-track="${t}"]`).title, go = (qid) => f.out(() => app.cmdGoto(qid));
    f.fresh(); app.ui.renderAll(app); app.updateActionBar();
    f.eq(fails, 'titles of a new learner', [title('cpp'), title('sql')], ['Starts at Absolute Beginner', '']);
    f.has(fails, 'a beginner id', await go('cpp_beg_03'), 'C++ Absolute Beginner, item 3 of 10. Type `start cpp beginner 3`.');
    let out = await go('cpp_intro_03');
    f.has(fails, 'a core id behind the tier', out, 'Finish Absolute Beginner in C++ first, or test out with `start cpp beginner exam`.');
    if (/hint/i.test(out)) fails.push('a hint was shown: ' + out);
    f.eq(fails, 'no ledger entry', LearnLog.get('cpp_intro_03'), null);
    if (/Finish Absolute/.test(await go('sql_intro_03'))) fails.push('a track without the tier is gated');
    if (/Finish Absolute/.test(await go('cuda_intro_03'))) fails.push('a locked track: the tier before the lock');
    f.upTo(10); app.ui.renderAll(app); app.updateActionBar();
    f.eq(fails, 'title after the tier', title('cpp'), '');
    if (/Finish Absolute/.test(await go('cpp_intro_03'))) fails.push('still gated after the tier');
    await f.exam(2);
    f.has(fails, 'during the exam', await go('cpp_intro_03'), 'Not during the exam. `exit` pauses it.');
    f.eq(fails, 'and the exam goes on', app._beg && app._beg.mode, 'exam');
    await f.send('\x03');
    f.has(fails, 'help', await f.send('help\r'), 'Print a short progress code (completions, Absolute Beginner progress and active track) and copy it');
    return fails;
  }));

  report('v5.0 6: help, concepts, examples, next and back in the tier; typed text is never HTML; time on a page counts for the track', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog, Stats } = window.__ghost, fails = [];
    f.fresh(); f.upTo(2); await f.start('cpp');
    let out = await f.send('help\r'); f.has(fails, 'help', out, 'Ctrl+Enter', 'The answer, after two tries', 'Your progress is kept');
    if (/scratch|sprint|RUN/.test(out)) fails.push('core help: ' + out);
    out = await f.send('concepts\r'); f.has(fails, 'concepts', out, 'A program is a list of instructions'); f.eq(fails, 'still item 3', f.at(), 'item 3');
    f.has(fails, 'examples', await f.send('examples\r'), 'Examples start in Introductory.');
    await f.send('back\r'); f.eq(fails, 'back', f.at(), 'item 2');
    await f.send('back\r'); await f.send('back\r'); f.eq(fails, 'back to the page', f.at(), 'page 1');
    await f.send('next\r'); await f.send('skip\r'); await f.send('next\r'); f.eq(fails, 'and forward', f.at(), 'item 3');
    f.eq(fails, 'the prompt of a gap', app.prompt, 'gap 1 of 2> ');
    await f.send('<img src=x onerror=window.__xss=1>\r');
    await new Promise((r) => setTimeout(r, 50));
    const q = document.getElementById('active-question');
    if (window.__xss || q.querySelector('img')) fails.push('typed text became HTML');
    f.has(fails, 'as text', q.textContent, '<img src=x');
    await f.send('back\r'); await f.send('\\n\r'); await f.send(';\r'); f.eq(fails, 'page 2', f.at(), 'page 2');
    // 20 s of reading, on a clock of our own.
    const real = Date.now, t0 = real() + 60000, sum = () => { Stats.flush(); return Object.values(Stats.read().days).reduce((n, d) => n + (d.cpp ? d.cpp.ms : 0), 0); };
    const press = (ms) => { Date.now = () => t0 + ms; document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', bubbles: true })); };
    try { press(0); const n = sum(); press(20000); f.eq(fails, 'time on a page', sum() - n, 20000); } finally { Date.now = real; Stats._mark = null; }
    await f.send('\x03'); f.eq(fails, 'Ctrl+C', [app.mode, app.prompt], ['IDLE', 'GHOST> ']);
    return fails;
  }));

  report('v5.0 E12, E41: in the tier `start ...` and a command in backticks work as the page prints them, and are no wrong answers', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog } = window.__ghost, fails = [], w = (n) => (BegLog.get('cpp').i[n] || {}).w || 0;
    f.fresh(); f.upTo(3); BegLog.page('cpp', 2);
    await f.start('cpp'); f.eq(fails, 'place', f.at(), 'item 4');
    let miss = 0;
    const cmd = async (t, at, ...says) => {
      const out = await f.send(t + '\r');
      f.eq(fails, t, [f.at(), w(4), w(10)], [at, miss, 0]);
      f.has(fails, t, out, ...says);
      if (/not quite/i.test(out)) fails.push(t + ' was graded');
    };
    await cmd('start cpp beginner 2', 'item 2'); await cmd('`start cpp beginner 3`', 'item 3', '(Absolute Beginner, 3/10)');
    await cmd('start cpp', 'item 4'); await cmd('START C++ please', 'item 4');
    await cmd('start cuda', 'item 4', 'is a specialization.');               // locked: the place is kept
    await cmd('start cpp beginner exam', 'item 1', '12 questions. 10 right opens'); f.eq(fails, 'the exam', app._beg.mode, 'exam');
    await cmd('start cpp', 'item 4', 'Paused at question 1 of 12.'); f.eq(fails, 'the tier', app._beg.mode, 'tier');
    await cmd('`hint`', 'item 4', 'Hint 1 of 3'); await cmd('`show`', 'item 4', 'One more try first.');
    await cmd('` next `', 'item 4', 'Answer this one first.'); await cmd('`back`', 'page 2'); await cmd('`next`', 'item 4');
    // Only a whole command: everything else is an answer.
    const near = ['`zz`', '`hint', 'hint`', '`hint` `show`', '``hint``', '`', '``', 'start', 'start 4', 'start = 2', 'start klingon', '`start`', 'startcpp', 'int start cpp'];
    for (const t of near) { await f.send(t + '\r'); f.eq(fails, 'an answer: ' + t, [f.at(), w(4)], ['item 4', ++miss]); }
    // A `write` item: the same words, and Enter still starts a new line after anything else.
    f.upTo(9); await f.start('cpp beginner 10');
    await cmd('`back`', 'item 9'); await cmd('next', 'item 10');
    await f.send('start = 2\r'); f.eq(fails, 'a line of code', [app.inputBuffer, f.at()], ['start = 2\n', 'item 10']);
    await f.send('`hint`\r'); f.eq(fails, 'and a second line', [app.inputBuffer, w(10)], ['start = 2\n`hint`\n', 0]);
    // Outside the tier nothing changes: both are lines of an answer.
    f.fresh(); f.upTo(10); await f.start('cpp');
    f.eq(fails, 'core', [app._tryMetaCommand('`hint`'), app._tryMetaCommand('start cpp now'), app._tryMetaCommand('hint')], [null, null, 'hint']);
    return fails;
  }));

  report('v5.0 5.3: a paste is never an Enter: a line break at its start or end is dropped, and only a second line gets a note', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog } = window.__ghost, fails = [];
    f.fresh(); f.upTo(3); BegLog.page('cpp', 2); await f.start('cpp');
    for (const [data, note] of [['int x = 3;\r', 0], ['\rint x = 3;', 0], ['\r\r  \rint x = 3;\r\r', 0], ['int x = 3;\nint y = 4;', 1], ['\rint x = 3;\rint y = 4;\r', 1]]) {
      const out = await f.out(() => app.onData(data)), label = JSON.stringify(data);
      f.eq(fails, label, [app.inputBuffer, f.at(), BegLog.get('cpp').i[4] || null], ['int x = 3;', 'item 4', null]);
      if (out.includes('only the first line') !== !!note) fails.push(label + ': the note: ' + out);
      app._replaceBuffer('');
    }
    await f.out(() => app.onData('\r\r')); f.eq(fails, 'only line breaks', [app.inputBuffer, f.at()], ['', 'item 4']);
    await f.out(() => app.onData('int x = 3;\r')); await f.send('\r');
    f.eq(fails, 'then Enter checks', (BegLog.get('cpp').i[4] || {}).w, 1);
    f.upTo(9); await f.start('cpp beginner 10');
    await f.out(() => app.onData('int a = 1;\rint b = 2;\r')); f.eq(fails, 'a write item takes every line', app.inputBuffer, 'int a = 1;\nint b = 2;\n');
    return fails;
  }));

  report('v5.0 6, E71: another tab starts the tier again: the last item leads to what is undone, and the record still comes at the real end', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog } = window.__ghost, fails = [];
    f.fresh(); f.upTo(8); await f.start('cpp beginner 9');
    BegLog.clear();
    await f.solve(); f.eq(fails, 'on', f.at(), 'item 10');
    let out = await f.out(() => f.solve());
    f.eq(fails, 'to page 1', [f.at(), BegLog.get('cpp').d, !!BegLog.get('cpp').c], ['page 1', [9, 10], false]);
    if (out.includes('That was the last item')) fails.push('it said the tier was over');
    out = await f.out(() => f.finish());
    f.has(fails, 'the end', out, 'ABSOLUTE BEGINNER · C++ · CLEARED');
    f.eq(fails, 'core', app.currentQ.id, 'cpp_intro_01');
    return fails;
  }));

  // Mouse and keyboard on a desktop: the keyboard is never lost, and one gesture is one step.
  {
    const fails = [], at = () => p.evaluate(() => [window.__f.at(), window.__f.focus()]);
    const eq = (label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fails.push(label + ': ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); };
    const open = (n, extra) => p.evaluate(async ([n, x]) => { const f = window.__f; f.fresh(); f.upTo(n - 1); if (x) f.upTo(x); await f.start('cpp beginner ' + n); window.__ghost.app.term.focus(); return f.right()[0]; }, [n, extra]);
    const misses = (n) => p.evaluate((n) => (window.__ghost.BegLog.get('cpp').i[n] || {}).w || 0, n);
    const wrong = async (n) => { const ok = await open(n); return ['A', 'B'].find((k) => k !== ok); };
    await p.evaluate(async () => { const f = window.__f; f.fresh(); await f.start('cpp'); window.__ghost.app.term.focus(); });
    await p.keyboard.press('Enter'); await settled(p);
    await p.locator('#active-question .q-tag').click();
    await p.locator('#btn-submit').click(); await settled(p);
    eq('click the card, then NEXT', await at(), ['item 1', 'terminal']);
    await p.keyboard.type('std::'); eq('and type', await p.evaluate(() => window.__ghost.app.inputBuffer), 'std::');
    let key = await open(7);
    await p.locator('#active-question .q-prompt').click();
    await p.locator(`#gq-opts [data-beg="${key}"]`).click(); await settled(p);
    eq('click the prompt, then the right option', await at(), ['item 8', 'terminal']);
    await p.locator('#active-question .q-prompt').click(); await p.locator('#btn-hint').click(); await settled(p);
    eq('HINT', await at(), ['item 8', 'terminal']);
    // Focus inside a group stays with the group (E68), then goes to CHECK.
    for (const box of ['gq-opts', 'guided-bar']) {
      key = await wrong(7);
      const where = () => p.evaluate((box) => { const e = document.activeElement; return [e.parentNode.id === box, e.dataset.beg || e.id]; }, box);
      await p.locator(`#${box} [data-beg="${key}"]`).focus(); await p.keyboard.press('Enter'); await settled(p);
      eq(box + ': after a miss', await where(), [true, 'A']);
      const ok = await p.evaluate(() => window.__f.right()[0]);
      await p.locator(`#${box} [data-beg="${ok}"]`).focus(); await p.keyboard.press('Enter'); await settled(p);
      eq(box + ': item 8 has no buttons', (await where())[1], 'btn-submit');
    }
    // A double click and a held Enter.
    await open(8); await p.keyboard.type('6'); await p.locator('#btn-submit').dblclick(); await settled(p);
    eq('double click on CHECK', [await at(), await p.evaluate(() => window.__ghost.BegLog.get('cpp').r)], [['page 4', 'terminal'], [1, 2, 3]]);
    key = await wrong(7); await p.locator(`#gq-opts [data-beg="${key}"]`).dblclick(); await settled(p);
    eq('double click on a wrong option', [await at(), await misses(7)], [['item 7', 'terminal'], 1]);
    await p.waitForTimeout(400); await p.locator(`#gq-opts [data-beg="${key}"]`).click(); await settled(p);
    eq('a later click counts', await misses(7), 2);
    const hold = async () => { for (let i = 0; i < 6; i++) { await p.keyboard.down('Enter'); await settled(p); } await p.keyboard.up('Enter'); await settled(p); };
    key = await wrong(7); await p.locator(`#gq-opts [data-beg="${key}"]`).focus(); await hold();
    eq('Enter held on a wrong option', await misses(7), 1);
    await open(8); await p.keyboard.type('6'); await hold();
    eq('Enter held in the terminal', [await at(), await p.evaluate(() => window.__ghost.BegLog.get('cpp').r)], [['page 4', 'terminal'], [1, 2, 3]]);
    // The Enter that ends an input method's word (a synthetic event).
    await open(4); await p.keyboard.type('int door');
    await p.evaluate(() => { for (const o of [{ key: 'Process', keyCode: 229, isComposing: true }, { key: 'Enter', keyCode: 229 }]) window.__ghost.app.term.textarea.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', bubbles: true, cancelable: true, ...o })); });
    await settled(p);
    eq('an Enter of the input method', [await misses(4), await p.evaluate(() => window.__ghost.app.inputBuffer)], [0, 'int door']);
    await p.keyboard.press('Enter'); await settled(p); eq('a real one', await misses(4), 1);
    // Shift+Enter and Alt+Enter are a new line and never an answer; where the answer is one word they say so.
    const buf = () => p.evaluate(() => window.__ghost.app.inputBuffer);
    for (const k of ['Shift+Enter', 'Alt+Enter']) {
      await open(4); await p.keyboard.type('int door_count'); await p.keyboard.press(k); await settled(p); await p.keyboard.type('= 2;');
      eq(k + ' in a line of code', [await buf(), await misses(4), await at()], ['int door_count\n= 2;', 0, ['item 4', 'terminal']]);
      await p.keyboard.press('Enter'); await settled(p); eq(k + ', then Enter', [(await at())[0] !== 'item 4', await misses(4)], [true, 0]);
      await open(8); await p.keyboard.type('6'); await p.keyboard.press(k); await settled(p);
      eq(k + ' at an output', [await buf(), await misses(8), (await at())[0]], ['6', 0, 'item 8']);
    }
    await open(4); await p.keyboard.type('int door_count'); await p.keyboard.press('Shift+Enter'); await p.keyboard.type('hint'); await p.keyboard.press('Enter'); await settled(p);
    eq('hint below a started line', [await buf(), await misses(4)], ['int door_count\n', 0]);
    await p.keyboard.type('= 3;'); await p.keyboard.press('Enter'); await settled(p); await p.keyboard.press('ArrowUp');
    eq('wrong, then Up', [await buf(), await misses(4)], ['int door_count\n= 3;', 1]);
    await open(10); await p.keyboard.type('hint'); await p.keyboard.press('Shift+Enter'); await settled(p);
    eq('item 10: a new line behind a word that Enter would run', await buf(), 'hint\n');
    report('v5.0 E68: mouse and keyboard at 1280 px: typing goes on after a click; a double click, a held Enter or an input method is not a second answer', fails);
  }

  report('v5.0 E69, E70: letters, texts and key agree on the card, the buttons and in the terminal; numbered code; long code; one message for hint and show', await p.evaluate(async () => {
    const f = window.__f, { app, BeginnerFlow } = window.__ghost, fails = [], $$ = (q) => [...document.querySelectorAll(q)];
    f.fresh(); f.upTo(9); let mixed = 0;
    for (let round = 0; round < 6; round++) for (const n of [2, 7, 9]) {
      const out = await f.start('cpp beginner ' + n), B = app._beg, it = B.path[B.pos].item;
      const want = B.order.map((o, i) => ['ABCDE'[i], it.options[o].text]);
      if (B.order.some((o, i) => o !== i)) mixed++;
      f.eq(fails, 'the card', $$('#gq-opts button').map((b) => [b.dataset.beg, b.querySelector('span').textContent]), want);
      f.eq(fails, 'the bar', $$('#guided-bar button').map((b) => b.getAttribute('aria-label')), want.map((x) => x.join(': ')));
      f.has(fails, 'the terminal', out, ...want.map((x) => x.join(' ')));
      f.eq(fails, 'the right letter', it.options[B.order['ABCDE'.indexOf(f.right()[0])]].ok, true);
      f.eq(fails, 'numbered lines', $$('#active-question ol li').map((li) => [li.className, li.textContent]), (it.code || []).map((l) => [it.code.length > 1 ? 'n' : '', l]));
    }
    if (!mixed) fails.push('the options were never shuffled');
    await f.start('cpp beginner 2');
    const it = app._beg.path[app._beg.pos].item, code = it.code;
    f.has(fails, 'short code is read', BeginnerFlow._sr(app), 'Line 1: ' + code[0]);
    it.code = [code[0], '// ' + 'x'.repeat(300)];
    const sr = BeginnerFlow._sr(app); it.code = code;
    f.has(fails, 'long code', sr, 'The code is in the Question panel.', 'A: ');
    if (sr.includes('xxx')) fails.push('long code is read out');
    f.fresh(); f.upTo(1); await f.start('cpp');
    const wrong = f.right()[0] === 'A' ? 'B' : 'A';
    for (const [t, start] of [['hint', 'Hint 1 of 3 '], ['show', 'One more try first.'], [wrong, 'Not quite.'], [wrong, 'Not quite.'], ['show', 'The answer ']]) {
      f.said.length = 0; await f.send(t + '\r');
      if (f.said.length !== 1 || !f.said[0].startsWith(start)) fails.push(t + ': live messages: ' + JSON.stringify(f.said));
    }
    return fails;
  }));

  report('v5.0 E12, E71: the tier entered from scratch, a sprint and a review ends them', await p.evaluate(async () => {
    const f = window.__f, { app, LearnLog } = window.__ghost, fails = [];
    const start = () => f.out(() => app._runBusy('', (seq) => app.cmdStart('cpp', seq, { beg: { n: 5 } })));
    const ways = { scratch: ['scratch sql', () => app._scratch], sprint: ['sprint sql', () => app._sprintRunning()], review: ['review', () => app._review] };
    for (const [name, [words, on]] of Object.entries(ways)) {
      f.fresh(); f.upTo(4);
      app.state.markComplete('sql', 'sql_intro_01');
      [[1, false], [1, true], [2, false], [3, false], [4, false], [5, false], [6, false], [7, false]].forEach(([n, ok]) => LearnLog.grade('sql_intro_0' + n, ok));
      await f.send(words + '\r');
      if (!on()) { fails.push(name + ' did not start'); continue; }
      await start();
      f.eq(fails, name, [f.at(), !!app._scratch, !!app._practice, !!app._review, app.state.getActiveTrack()], ['item 5', false, false, false, 'cpp']);
      app._replaceBuffer('2'); await app.doSubmit(); await f.idle();
      f.eq(fails, name + ': the answer counts here', f.at(), 'item 6');
    }
    return fails;
  }));

  // 6.4 with motion on: the ten cells, the stamp, once per track.
  {
    const pS = await newFlow({}, { 'ghost.motion': 'full' });
    const fails = await pS.evaluate(async () => {
      const f = window.__f, { app, BegLog, BeginnerFlow } = window.__ghost, out = [], stamps = [];
      const real = app.ui.promoShow;
      app.ui.promoShow = function (info, m) { stamps.push(info); return real.call(this, info, m); };
      f.fresh(); BegLog.miss('cpp', 3); BegLog.hint('cpp', 4, 1); BegLog.miss('cpp', 5); BegLog.hint('cpp', 5, 1); f.upTo(9);
      await f.start('cpp');
      const cells = ['first', 'first', 'retry', 'hint', 'retry', 'first', 'first', 'first', 'first', 'first'];
      const text = await f.out(() => f.solve());
      f.has(out, 'the cells', text, 'CLEARED █ █ ▌ ▓ ▌ █ █ █ █ █ Introductory is open.');
      f.eq(out, 'the stamp', stamps.map((x) => [x.kind, x.track, x.to, x.k, x.meta, x.cells]), [['promote', 'cpp', 'introductory', 'BEGINNER CLEARED · C++', 'now open', cells]]);
      if (!document.querySelector('.promo-stamp') || !/BEGINNER/.test(document.querySelector('.promo-stamp').textContent)) out.push('no stamp on screen');
      // Again, as from a second tab: no second record and no second stamp.
      await f.start('cpp beginner 1');
      const again = await f.out(() => app._runBusy('', (seq) => BeginnerFlow.clear(app, 'CLEARED', seq)));
      if (again.includes('ABSOLUTE BEGINNER ·') || stamps.length !== 1) out.push('the record came twice');
      // A learner with core progress never gets it: one line, GHOST>, and the mark.
      f.fresh(); app.state.markComplete('cpp', 'cpp_intro_01');
      await f.start('cpp beginner 10');
      f.has(out, 'skipped', await f.out(() => f.solve()), 'That was the last item. Type `start cpp` for your questions.');
      f.eq(out, 'skipped: GHOST>, marked', [app.mode, !!BegLog.get('cpp').c, stamps.length], ['IDLE', true, 1]);
      return out;
    });
    await pS.context().close();
    report('v5.0 6.4: the clearing record: ten cells and the stamp, once per track; learners who skipped the tier get one line', fails);
  }

  // ---- the test-out exam: E73 has one row for each line of the table in 7.2
  report('v5.0 E73, E32, E33, E41: `start cpp beginner exam`: four rules, question 1, header, card and bar; the run is stored first; a locked track starts none', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog } = window.__ghost, fails = [], text = (id) => document.getElementById(id).textContent.trim();
    f.fresh(); app.toggleCheatsheet(true); f.said.length = 0;
    const out = await f.send('start cpp beginner exam\r'), run = f.run(), B = app._beg, it = B.path[0].item;
    const rules = ['12 questions. 10 right opens Introductory.', 'There are no hints here, and you see your result at the end.', '`skip` goes on without an answer. That counts as not right.', '`exit` pauses the exam. Take it as often as you like.'];
    f.has(fails, 'the start', out, '>> C++ EXAM', ...rules, '[C++ / EXAM / 1 of 12]', it.prompt.split('\n')[0]);
    f.eq(fails, 'the run', [run.track, run.a, run.q.length, run.q[0], run.seed === B.seed, run.id === B.run], ['cpp', [], 12, it.id, true, true]);
    f.eq(fails, 'one live message', f.said.length, 1);
    f.has(fails, 'live', f.said[0] || '', ...rules.map((r) => r.replace(/`/g, '')), 'Question 1 of 12.', it.prompt.split('\n')[0]);
    f.eq(fails, 'header', ['hdr-track', 'hdr-rank', 'hdr-progress'].map(text), ['C++', 'EXAM', '1/12']);
    f.eq(fails, 'tier colour', document.getElementById('hdr-rank').dataset.tier, 'beginner');
    f.has(fails, 'the bar', document.getElementById('action-bar').textContent, 'CHECK', 'C++ · Exam · question 1 of 12');
    f.has(fails, 'the card', document.getElementById('active-question').textContent, 'Exam', 'exam · 1/12', it.prompt.split('\n')[0]);
    f.eq(fails, 'HINT, REF, SHOW ME, RUN', [document.getElementById('btn-hint').disabled, document.getElementById('btn-ref').disabled, document.getElementById('btn-reveal').hidden, document.getElementById('btn-run').hidden], [true, true, true, true]);
    f.eq(fails, 'an open cheatsheet closes', document.getElementById('cheatsheet-panel').classList.contains('active'), false);
    f.eq(fails, 'no attempt counts before the twelfth answer', BegLog.any(), false);
    await f.send('exit\r');
    f.eq(fails, 'the header afterwards', ['hdr-rank', 'hdr-progress'].map(text), ['BEGINNER', '0/10']);
    f.eq(fails, 'HINT and REF in the tier', (await f.start('cpp'), await f.send('\r'), await f.send('\r'), [f.at(), document.getElementById('btn-hint').disabled, document.getElementById('btn-ref').disabled]), ['item 1', false, false]);
    // `exam` in the tier; and no way into a locked track.
    f.fresh(); await f.start('cpp'); f.has(fails, '`exam` in the tier', await f.send('exam\r'), ...rules);
    f.eq(fails, 'one visit in the log', app.state.state.activity.filter((a) => /C\+\+ track/.test(JSON.stringify(a))).length, 1);
    f.fresh();
    f.has(fails, 'a locked track', await f.start('cuda beginner exam'), 'CUDA unlocks after C++ Intermediate');
    f.eq(fails, 'no run, no place', [f.run(), app._beg, app.mode], [null, null, 'IDLE']);
    return fails;
  }));

  report('v5.0 E73: running: an answer goes on with "Saved." whether right or wrong; blank, an unknown letter and an unfinished gap are not graded; `back` stays inside the gaps', await p.evaluate(async () => {
    const f = window.__f, { app } = window.__ghost, fails = [], a = () => f.run().a.join('');
    f.fresh();
    for (let k = 0; k < 40; k++) { await f.exam(1); if (new Set(app._beg.path.map((x) => x.item.fmt)).size >= 3) break; }
    const seen = new Set(); let want = '';
    for (let n = 1; n <= 12; n++) {
      const it = app._beg.path[app._beg.pos].item, gaps = it.blanks ? f.right().length : 1;
      seen.add(it.fmt);
      f.has(fails, 'blank at ' + n, await f.send('\r'), it.options ? 'then Enter' : 'Type your answer, then Enter.');
      if (it.options) f.has(fails, 'letter at ' + n, await f.send('Q\r'), 'A to D');
      if (gaps > 1) {
        const [one, two] = f.right();
        f.eq(fails, 'gap prompt', app.prompt, `gap 1 of ${gaps}> `);
        await f.send('zz9\r'); f.eq(fails, 'a wrong gap 1 says nothing', [app.prompt, a()], [`gap 2 of ${gaps}> `, want]); await f.send('back\r');
        // The tier takes the whole line in gap 1. Here that would say it is right.
        if (it.code.length === 1) { await f.send(it.code[0].replace(/\[\[(\d)\]\]/g, (_, k) => f.right()[k - 1]) + '\r'); f.eq(fails, 'the whole line in gap 1', [app.prompt, a()], [`gap 2 of ${gaps}> `, want]); await f.send('back\r'); }
        await f.send(one + '\r'); f.eq(fails, 'gap 2', app.prompt, `gap 2 of ${gaps}> `);
        await f.send('\r'); f.eq(fails, 'an empty gap 2', app.prompt, `gap 2 of ${gaps}> `);
        await f.send('back\r'); f.eq(fails, 'back', [app.prompt, f.at()], [`gap 1 of ${gaps}> `, 'item ' + n]);
        f.has(fails, 'back in gap 1', await f.send('back\r'), 'Not during the exam. `exit` pauses it.');
      }
      f.eq(fails, 'nothing stored at ' + n, a(), want);
      if (n === 12) break;
      const right = n % 2; want += right;
      f.said.length = 0;
      const out = await f.out(() => (right ? f.solve() : f.miss()));
      f.eq(fails, 'stored at ' + n, a(), want);
      f.has(fails, 'out ' + n, out, 'Saved.', `[C++ / EXAM / ${n + 1} of 12]`);
      if (/correct|not quite|✓|✗/i.test(out)) fails.push('a verdict at ' + n + ': ' + out);
      f.eq(fails, 'live ' + n, [f.said.length, f.said[gaps - 1].startsWith('Saved. Question ' + (n + 1) + ' of 12.')], [gaps, true]);   // one for each Enter
    }
    if (seen.size < 3) fails.push('formats: ' + [...seen]);
    return fails;
  }));

  report('v5.0 E73: running: `skip` asks once in a run, then goes on and counts as not right', await p.evaluate(async () => {
    const f = window.__f, { app } = window.__ghost, fails = [];
    f.fresh(); await f.exam(3);
    f.has(fails, 'first', await f.send('skip\r'), 'counts as not right', 'Type `skip` again');
    f.eq(fails, 'still there', [f.at(), f.run().a], ['item 3', [1, 1]]);
    f.has(fails, 'second', await f.send('skip\r'), 'Saved.', '[C++ / EXAM / 4 of 12]');
    f.eq(fails, 'stored', f.run().a, [1, 1, 2]);
    await f.send('skip\r'); f.eq(fails, 'asked once', f.run().a, [1, 1, 2, 2]);
    await f.send('exit\r'); await f.start('cpp beginner exam'); await f.send('skip\r');
    f.eq(fails, 'also after a pause', f.run().a, [1, 1, 2, 2, 2]);
    await f.answers('ooooooo');
    f.eq(fails, 'the end', [f.run(), app._beg, window.__ghost.BegLog.get('cpp').x.b], [null, null, 9]);
    f.fresh(); await f.exam(12); await f.send('skip\r');
    f.has(fails, 'skip as the last answer', await f.send('skip\r'), '11 of 12 right. You passed.');
    return fails;
  }));

  report('v5.0 E73, E19, E20, E35, E16: running: every help, every other mode, map cells, links and REF answer "Not during the exam"', await p.evaluate(async () => {
    const f = window.__f, { app, GhostPanels, BeginnerFlow, LearnLog } = window.__ghost, fails = [], NO = 'exam. `exit` pauses it.';   // a click draws over the prompt
    f.fresh(); f.upTo(10); app.state.markComplete('cpp', 'cpp_intro_01');
    for (let k = 0; k < 40; k++) { await f.exam(5); if (!app._beg.path[4].item.options) break; }   // typed: any text would be an answer
    const was = f.question(), l0 = localStorage.getItem('ghost.learn.v1');
    const still = (label, out) => {
      f.has(fails, label, out, NO);
      f.eq(fails, label + ': the exam goes on', [f.question(), f.run().a.length, app._practice, app._review, !!app._scratch, document.getElementById('cheatsheet-panel').classList.contains('active')], [was, 4, null, null, false, false]);
    };
    for (const w of ['hint', 'show', 'reveal', 'concepts', 'examples', 'cheatsheet', 'glossary', 'glossary int', 'glossary std::cout', 'glossary string literal', 'glossary a b c d', 'book', 'book 1.2', 'book cpp 1.4', 'book  c++  beg.variables', 'exam new', 'start', 'start klingon', 'start 4', 'next', 'back', 'sprint', 'sprint cpp', 'daily', 'daily sql', 'review', 'scratch', 'scratch python', '`hint`']) still(w, await f.send(w + '\r'));
    const click = (sel) => async () => document.querySelector(sel).click();
    app.ui.renderAll(app); GhostPanels.renderMap(app);
    still('a map cell', await f.out(click('.mmap-cell[data-mtrack="cpp"][data-tier="introductory"][data-i="2"]')));
    still('a link', await f.out(() => app.cmdGoto('cpp_intro_03')));
    still('a link to an item', await f.out(() => app.cmdGoto('cpp_beg_03')));
    still('the CHEATSHEET tab', await f.out(click('#tab-cheatsheet')));
    still('the daily button', await f.out(click('#daily-tracks [data-dtrack="cpp"]')));
    still('the sprint button', await f.out(click('#sprint-best [data-strack="cpp"]')));
    still('showHint', await f.out(() => app.showHint()));
    f.eq(fails, 'the ledger', localStorage.getItem('ghost.learn.v1'), l0);
    // `exam` draws the question again; help says what the exam is; anything else is an answer.
    f.has(fails, 'exam', await f.send('exam\r'), '[C++ / EXAM / 5 of 12]');
    const help = await f.send('help\r'); f.has(fails, 'help', help, 'skip', 'exit', 'The exam is for you: nobody else checks it.');
    if (/hint|show/.test(help)) fails.push('help offers a hint');
    f.eq(fails, 'still 5', [f.question(), f.run().a.length], [was, 4]);
    f.eq(fails, 'the palette', GhostPanels.paletteItems().map((i) => i.line), ['skip', 'exit']);
    // Whatever R21 does not list is an answer.
    for (const w of ['book = 4', 'book + 1', 'book cpp 1 2', 'glossary(1)', 'glossary "a"', 'glossary = 1', 'glossary a b c d e', 'books', 'restart', 'exam news']) if (app._tryMetaCommand(w) !== null) fails.push(w + ' is taken for a command');
    // A learner who has not cleared the tier: every cell of the map is locked, and still says the same.
    f.fresh(); await f.exam(3); app.ui.renderAll(app); GhostPanels.renderMap(app);
    const at3 = f.question();
    for (const [t, i] of [['cpp', 'introductory'], ['cpp', 'master'], ['python', 'introductory'], ['cuda', 'introductory']]) {
      f.said.length = 0;
      const out = await f.out(click(`.mmap-cell[data-mtrack="${t}"][data-tier="${i}"][data-i="0"]`));
      f.has(fails, `a new learner's ${t} ${i} cell`, out, NO);
      if (/first|unlocks after|start /.test(out)) fails.push(t + ' cell: ' + out);
      f.eq(fails, t + ' cell: the exam goes on', [f.question(), f.said], [at3, ['Not during the exam. exit pauses it.']]);
    }
    return fails;
  }));

  report('v5.0 E73, E34: paused: `exit`, Ctrl+C and a track button say so; `start cpp beginner exam` goes on with the same question and option order; `status` and the Start row work meanwhile', await p.evaluate(async () => {
    const f = window.__f, { app } = window.__ghost, fails = [];
    f.fresh();
    for (const [how, act] of Object.entries({ exit: () => f.type('exit\r'), 'Ctrl+C': () => app.onData('\x03'), 'start sql': () => f.type('start sql\r') })) {
      let mixed = false;
      for (let k = 0; k < 20 && !mixed; k++) { await f.exam(5); mixed = app._beg.order.length > 1 && app._beg.order.some((o, i) => o !== i); }
      const was = f.question(), run = JSON.stringify(f.run());
      if (!mixed) fails.push(how + ': never a mixed question 5');
      f.said.length = 0;
      const out = await f.out(act);
      f.has(fails, how, out, 'Paused at question 5 of 12.', '`start cpp beginner exam` goes on.');
      f.has(fails, how + ': live', f.said[0] || '', 'Paused at question 5 of 12. start cpp beginner exam goes on.');
      f.eq(fails, how + ': the run', JSON.stringify(f.run()), run);
      const back = await f.start('cpp beginner exam');
      f.has(fails, how + ': back', back, 'Here is where you stopped: question 5.', '[C++ / EXAM / 5 of 12]');
      if (back.includes('10 right opens')) fails.push('the rules came again');
      f.eq(fails, how + ': the same question', f.question(), was);
    }
    // The command of the exam that is open: it goes on, and was never paused.
    const same = await f.send('start cpp beginner exam\r');
    f.has(fails, 'the same command inside', same, 'Here is where you stopped: question 5.'); if (same.includes('Paused')) fails.push('inside: ' + same);
    // Paused: the palette says where it goes on, and what drops it.
    await f.send('exit\r');
    // 7.1 rule 4: the order of the options comes from the seed and the id: another run, another order.
    const run = f.run(), orders = new Set(), path = [];
    for (let k = 1; k <= 12; k++) {
      localStorage.setItem('ghost.exam.v1', JSON.stringify({ ...run, seed: k * 1e8, a: Array(run.q.findIndex((id) => (window.BEGINNER_BUNDLE.tracks.cpp.exam.find((it) => it.id === id).options || []).length === 4)).fill(1) }));
      await f.start('cpp beginner exam'); orders.add(f.question()[2]); path.push(f.question()[1]); await f.send('exit\r');
    }
    if (new Set(path).size !== 1 || orders.size < 4) fails.push('12 seeds, one question: ' + JSON.stringify([...new Set(path), ...orders]));
    localStorage.setItem('ghost.exam.v1', JSON.stringify(run));
    const desc = (t) => window.__ghost.GhostPanels.paletteItems().find((i) => i.line === `start ${t} beginner exam`).desc;
    f.eq(fails, 'the palette', [desc('cpp'), desc('python')], ['Your exam goes on at question 5 of 12', 'Test out: 12 questions, 10 right opens Python Introductory. Drops your C++ exam, paused at question 5']);
    return fails;
  }));

  // A reload in the middle of question 5, in a page of its own.
  {
    const pR = await newFlow(), fails = [];
    let was, tries = 0;
    do was = await pR.evaluate(async () => { const f = window.__f; f.fresh(); await f.exam(5); return { q: f.question(), a: f.run().a }; });
    while (++tries < 20 && !(was.q[2].length > 1 && was.q[2] !== '0123'));
    await pR.reload({ waitUntil: 'domcontentloaded' }); await setUp(pR);
    const now = await pR.evaluate(async () => { const f = window.__f, boot = await f.text(), o = await f.send('start cpp beginner exam\r'); return { q: f.question(), a: f.run().a, o, boot }; });
    if (JSON.stringify([now.q, now.a]) !== JSON.stringify([was.q, was.a])) fails.push('after a reload: ' + JSON.stringify([was, now.q, now.a]));
    if (!now.o.includes('question 5.')) fails.push('no word on where it goes on: ' + now.o);
    if (!now.boot.includes('Your C++ exam is paused at question 5 of 12. Type `start cpp beginner exam` to go on.')) fails.push('boot: ' + now.boot.slice(-500));
    // A tab closed for good: the same from another page.
    await pR.evaluate(() => window.__f.answers('x'));
    const pR2 = await pR.context().newPage(); await pR2.goto(pageUrl, { waitUntil: 'domcontentloaded' }); await setUp(pR2); await pR.close();
    const at6 = await pR2.evaluate(async () => { await window.__f.start('cpp beginner exam'); return window.__f.question()[0]; });
    if (at6 !== 6) fails.push('a closed tab: question ' + at6);
    // The one line about the tier at boot: for a learner from before it, once. And E34's place.
    const boot = async () => { await pR2.reload({ waitUntil: 'domcontentloaded' }); await setUp(pR2); return pR2.evaluate(() => window.__f.text()); };
    const NEW = 'New in v5.0: a new track starts with Absolute Beginner';
    await pR2.evaluate(() => { const f = window.__f; f.fresh(); f.upTo(6); return f.start('cpp'); });
    let b = await boot();
    if (b.includes(NEW) || !b.includes('Previous session: C++ (Absolute Beginner, 6/10). Type `start cpp` to resume.')) fails.push('boot in the tier: ' + b);
    await pR2.evaluate(() => window.__f.fresh()); b = await boot(); if (b.includes(NEW)) fails.push('boot of a new learner: ' + b);
    await pR2.evaluate(() => { window.__f.fresh(); window.__ghost.app.state.markComplete('sql', 'sql_intro_01'); }); b = await boot() + '|' + await boot();
    if (b.split(NEW).length !== 2 || b.indexOf(NEW) > b.indexOf('|')) fails.push('boot of a v4.5 learner, twice: ' + b);
    await pR2.context().close();
    report('v5.0 E73, E34: a reload or a closed tab at question 5 pauses it: the same item, the same option order, and the boot line names it; `Previous session` names the tier, and a v4.5 learner hears of it once', fails);
  }

  report('v5.0 E73: paused: `exam new`, another track and a changed pool each drop the run after one line and count nothing; reset and import delete it', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog, ExamRun } = window.__ghost, fails = [], n = (t) => BegLog.get(t).x.n;
    f.fresh(); await f.exam(5); const one = f.run();
    let out = await f.start('cpp beginner exam new'), two = f.run();
    f.has(fails, 'new', out, 'Your C++ exam, paused at question 5, is dropped. It does not count.', '10 right opens', '1 of 12]');
    f.eq(fails, 'another run', [two.id !== one.id, two.a], [true, []]);
    out = await f.start('python beginner exam');
    f.has(fails, 'another track', out, 'Your C++ exam, paused at question 1, is dropped.', '[PYTHON / EXAM / 1 of 12]');
    f.eq(fails, 'nothing counted', [f.run().track, n('cpp') || 0, n('python') || 0], ['python', 0, 0]);
    // The pool of an update no longer has question 7 of this run.
    await f.exam(3); await f.send('exit\r');
    const tier = window.BEGINNER_BUNDLE.tracks.cpp, pool = tier.exam, run = f.run();
    try {
      tier.exam = pool.filter((it) => it.id !== run.q[6]);
      out = await f.start('cpp beginner exam');
      f.has(fails, 'a changed pool', out, 'The questions have changed since your last visit, so here is a new exam.', '1 of 12]');
      f.eq(fails, 'a new draw', [f.run().id !== run.id, f.run().q.includes(run.q[6]), n('cpp') || 0], [true, false, 0]);
      await f.send('exit\r'); ExamRun.clear();
      tier.exam = pool.slice(0, 11);
      out = await f.start('cpp beginner exam');
      f.has(fails, 'too few questions', out, 'The C++ exam is not open yet.'); f.eq(fails, 'no run', [f.run(), app._beg], [null, null]);
    } finally { tier.exam = pool; }
    // Reset and import.
    await f.exam(4); await f.send('exit\r'); f.type('reset\r'); await f.idle(); f.type('yes\r'); await f.idle();
    f.eq(fails, 'reset', f.run(), null);
    f.fresh(); f.upTo(2); app.state.markComplete('sql', 'sql_intro_01');
    const json = app.state.exportJson();
    await f.exam(4); await f.send('exit\r');
    f.has(fails, 'import says so', await f.out(() => app._doImport(json)), 'Your paused exam has ended.');
    f.eq(fails, 'import', f.run(), null);
    if ((await f.out(() => app._doImport(json))).includes('paused exam')) fails.push('an import without an exam names one');
    return fails;
  }));

  // Two tabs of one browser.
  {
    const pA = await newFlow(), pB = await pA.context().newPage(), fails = [];
    pB.on('pageerror', (e) => fErrors.push('pageerror: ' + e.message));
    await pB.goto(pageUrl, { waitUntil: 'domcontentloaded' }); await setUp(pB);
    const eq = (label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fails.push(label + ': ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); };
    const see = (pg) => pg.evaluate(() => [window.__f.question(), window.__f.run() && window.__f.run().a]);
    const both = async (n) => {
      await pB.evaluate(() => { if (window.__ghost.app.mode !== 'IDLE') window.__ghost.app._exitCurrentContext(); });
      await pA.evaluate(async (n) => { const f = window.__f; f.fresh(); await f.exam(n); }, n);
      await pB.evaluate(() => window.__f.start('cpp beginner exam'));
    };
    const answer = (pg, m) => pg.evaluate((m) => window.__f.out(() => window.__f.answers(m)), m);
    await both(5);
    eq('both show question 5', [(await see(pA))[0], (await see(pB))[0][0]], [(await see(pB))[0], 5]);
    await answer(pA, 'o');
    let out = await answer(pB, 'x'), b = await see(pB);
    eq('the answer in B is not graded: 5 entries, question 6', [b[1], b[0], (await see(pA))[0]], [[1, 1, 1, 1, 1], (await see(pA))[0], b[0]]);
    eq('question 6', b[0][0], 6);
    if (!out.includes('You went on in another tab. Here is where you are.') || out.includes('Saved.')) fails.push('B says: ' + out);
    // A paused tab says where the run is now, not where the tab was.
    await answer(pA, 'oo'); out = await pB.evaluate(() => window.__f.send('exit\r'));
    if (!out.includes('Paused at question 8 of 12.')) fails.push('the pause line of a tab behind: ' + out);
    await both(5);
    await pA.evaluate(async () => { await window.__f.send('exit\r'); await window.__f.start('cpp beginner exam new'); });
    out = await answer(pB, 'x');
    if (!out.includes('This exam was replaced in another tab.')) fails.push('replaced: ' + out);
    eq('replaced: B is out, the new run untouched', [await pB.evaluate(() => [window.__ghost.app.mode, window.__ghost.app._beg]), (await see(pA))[1]], [['IDLE', null], []]);
    for (const [how, act] of Object.entries({ finished: () => window.__f.answers('oooooooo'), reset: () => window.__f.fresh() })) {
      await both(5); await pA.evaluate(act);
      const before = await pB.evaluate(() => localStorage.getItem('ghost.beg.v1'));
      out = await answer(pB, 'x');
      if (!out.includes('This exam has ended in another tab.')) fails.push(how + ': ' + out);
      eq(how + ': B is out, nothing counted', await pB.evaluate(() => [window.__ghost.app.mode, localStorage.getItem('ghost.beg.v1')]), ['IDLE', before]);
      await both(5); await pA.evaluate(act);
      out = await pB.evaluate(() => window.__f.send('exit\r'));
      if (!out.includes('This exam has ended in another tab.') || out.includes('Paused')) fails.push(how + ', then exit: ' + out);
    }
    await pA.context().close();
    report('v5.0 E73: two tabs: A answers question 5, B is not graded and shows question 6; replaced and ended runs count nothing', fails);
  }

  report('v5.0 E73, 7.2: scored: 9 of 12 is not a pass: the score, one line for each group with a miss and what to read; never which questions; the next attempt has 9 or more others', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog, Achievements } = window.__ghost, fails = [], tier = window.BEGINNER_BUNDLE.tracks.cpp;
    f.fresh(); await f.exam(1);
    const B = app._beg, items = B.path.map((x) => x.item), miss = [2, 6, 11];
    await f.answers(items.slice(0, 11).map((_, i) => (miss.includes(i) ? 'x' : 'o')).join(''));
    f.said.length = 0;
    const out = await f.out(() => f.miss()), groups = tier.groups.filter((g) => miss.some((i) => items[i].group === g.id));
    f.has(fails, 'the result', out, '9 of 12 right. A pass is 10.', 'Worth another look:', 'Try the exam again any time with `start cpp beginner exam`: the questions change.', ...groups.map((g) => g.label + ':'));
    tier.groups.filter((g) => !groups.includes(g)).forEach((g) => { if (out.includes(g.label)) fails.push('a group without a miss: ' + g.label); });
    items.forEach((it) => { if (out.includes(it.prompt.split('\n')[0]) || out.includes(it.why.slice(0, 6))) fails.push('it names a question: ' + it.id); });
    if (/_bx_|question \d/.test(out)) fails.push('it names a question: ' + out);
    // Every place it names is there, and `start cpp beginner n` only where the learner may go.
    for (const m of out.matchAll(/items? ([\d, and]+)/g)) (m[1].match(/\d+/g) || []).forEach((x) => { if (!(x >= 1 && x <= 10)) fails.push('item ' + x); });
    for (const m of out.matchAll(/`start cpp beginner (\d+)`/g)) if (m[1] !== '1') fails.push('it sends a new learner to item ' + m[1]);
    f.has(fails, 'live', f.said[f.said.length - 1] || '', '9 of 12 right.', ...groups.map((g) => g.label));
    f.eq(fails, 'GHOST>, no run', [app.mode, app.prompt, app._beg, f.run()], ['IDLE', 'GHOST> ', null, null]);
    const x = BegLog.get('cpp').x;
    f.eq(fails, 'the record', [x.n, x.b, !!x.p, x.l.length, [...(x.g || [])].sort()], [1, 9, false, 12, groups.map((g) => g.id).sort()]);
    f.eq(fails, 'not cleared', [window.__ghost.begCleared(app.state, 'cpp'), Achievements.has('tested_out')], [false, false]);
    await f.start('cpp beginner exam');
    const again = f.run().q; f.eq(fails, '9 or more other questions', again.filter((id) => !items.some((it) => it.id === id)).length >= 9, true);
    // With the first six done it offers what was missed; a cleared tier can go anywhere.
    f.fresh(); f.upTo(6); await f.exam(1); let all = await f.out(() => f.answers('x'.repeat(12)));
    f.has(fails, 'nothing right', all, '0 of 12 right.', ...tier.groups.map((g) => g.label + ':'), '`start cpp beginner` goes on with the ten steps.');
    for (const m of all.matchAll(/`start cpp beginner (\d+)`/g)) if (m[1] > 7) fails.push('out of reach: item ' + m[1]);
    return fails;
  }));

  report('v5.0 E73, E12: a pass on a tier that is open already: the score and one line, no second record; a fail takes nothing away', await p.evaluate(async () => {
    const f = window.__f, { app, BegLog, begState } = window.__ghost, fails = [];
    f.fresh(); app.state.markComplete('cpp', 'cpp_intro_01');
    await f.exam(12);
    let out = await f.out(() => f.solve());
    f.has(fails, 'skipped, then passed', out, '12 of 12 right. You passed.', 'Introductory was open already. Type `start cpp` for your questions.');
    if (out.includes('ABSOLUTE BEGINNER ·')) fails.push('a second record');
    f.eq(fails, 'state', [begState(app.state, 'cpp'), app.mode, window.__ghost.Achievements.has('tested_out')], ['tested', 'IDLE', true]);
    await f.exam(1); await f.answers('x'.repeat(12));
    f.eq(fails, 'after a fail', [begState(app.state, 'cpp'), BegLog.get('cpp').x.b, BegLog.get('cpp').x.n], ['tested', 12, 2]);
    await f.start('cpp'); f.eq(fails, 'the core is open', app.currentQ.id, 'cpp_intro_02');
    return fails;
  }));

  // E74: a whole exam with a wrong answer at every step. What it must not show is looked
  // for in the page, the terminal, the live messages, the exports and the figures. A page of
  // its own: another row's SQL result would still be in it.
  const pE = await newFlow();
  report('v5.0 E74, E26: the seals: no `ok`, why, answer, group, score or verdict anywhere while an exam runs', await pE.evaluate(async () => {
    const f = window.__f, { app, Stats } = window.__ghost, fails = [];
    const kpi = () => [...document.querySelectorAll('.kpi-value:not(#kpi-session), #kpi-spark')].map((e) => e.textContent.replace(/\s+/g, ' ')).join('|');
    f.fresh(); f.upTo(2); app.state.markComplete('sql', 'sql_intro_01'); app.state.streak = 7;
    // Answers that the page does not show by itself; an exam with 8 or more of them.
    const keysOf = (it) => {
      const own = [it.prompt, ...(it.code || []), ...(it.options || []).map((o) => o.text), ...(it.blanks || []).map((b) => b.label)].join('\n');
      return [...(it.blanks || []).flatMap((b) => b.accept), ...(it.expect === undefined ? [] : [it.expect]), ...(it.fix ? [it.fix] : [])].filter((k) => !own.includes(k));
    };
    for (let k = 0; k < 40; k++) { await f.exam(1); if (app._beg.path.flatMap((x) => keysOf(x.item)).length >= 8) break; }
    app.ui.renderAll(app);
    const k0 = kpi(), n0 = app.state.sessionAttempts, groups = window.BEGINNER_BUNDLE.tracks.cpp.groups; let typed = 0;
    if (!k0) fails.push('no KPI was found');
    // The session's words so far are not the exam's.
    f.said.length = 0; app.term.reset(); app.writePrompt(); await f.send('exam\r');
    const html = [];
    for (let n = 1; n <= 12; n++) {
      const it = app._beg.path[app._beg.pos].item, keys = keysOf(it);
      typed += keys.length;
      const before = { page: document.documentElement.outerHTML.replace(/<(script|style)[\s\S]*?<\/\1>/g, ''), term: await f.text(), said: f.said.join('\n') };
      if (n === 12) { html.push(before); break; }
      const mark = (await f.text()).trimEnd().length; f.said.length = 0;
      await f.miss(); await f.idle();
      app.ui.renderAll(app);
      const page = document.documentElement.outerHTML.replace(/<(script|style)[\s\S]*?<\/\1>/g, ''), now = (await f.text()).slice(mark), said = f.said.join('\n');
      for (const [where, text] of Object.entries({ page: before.page + page, terminal: now, live: said })) {
        const plain = text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
        if (/WHY-\d\d/.test(plain)) fails.push(`${where} at ${n}: a why`);
        const v = /.{0,50}(data-ok|"ok"|Correct\.|Not quite|✗).{0,20}/.exec(plain); if (v) fails.push(`${where} at ${n}: a verdict: ` + v[0]);
        if (/_bx_/.test(plain)) fails.push(`${where} at ${n}: an id`);
        groups.forEach((g) => { if (plain.includes(g.label)) fails.push(`${where} at ${n}: the group ${g.label}`); });
        // The next question may use the word: only what the page shows of this one counts.
        const next = app._beg.path[app._beg.pos].item, shown = JSON.stringify([next.prompt, next.code, next.options]);
        if (where !== 'page') keys.filter((k) => k.length > 1 && !shown.includes(JSON.stringify(k).slice(1, -1))).forEach((k) => { if (new RegExp('(^|[^\\w])' + k.replace(/[^\w\s]/g, '\\$&') + '($|[^\\w])').test(plain)) fails.push(`${where} at ${n}: the answer ${k}`); });
      }
      f.eq(fails, 'the buttons at ' + n, [...document.querySelectorAll('#guided-bar button, #gq-opts button')].flatMap((b) => b.getAttributeNames()).filter((a) => !['type', 'class', 'data-beg', 'aria-label', 'title'].includes(a)), []);
    }
    if (typed < 8) fails.push('only ' + typed + ' typed answers were looked for');
    app._replaceBuffer(''); app.ui.renderAll(app);
    f.eq(fails, 'KPIs, attempts, streak', [kpi() === k0, app.state.sessionAttempts, app.state.streak], [true, n0, 7]);
    // What leaves the page while the run is there (paused at question 12).
    const st = app.state, S = JSON.stringify(Stats.exportObject(Stats.summary(st)));
    const json = st.exportJson(), code = window.__ghost.ShareCode.encode(st);
    for (const [k, t] of Object.entries({ stats: S, export: json, share: String(code && code.code || code) })) if (/_bx_|WHY-|"seed"|ghost\.exam/.test(t)) fails.push(k + ' has the exam: ' + t.slice(0, 200));
    await f.send('\x03');
    for (const w of ['status', 'stats', 'debrief', 'rank']) { const out = await f.send(w + '\r'); if (/0 of 1[12]|11 wrong|WHY-|_bx_|attempts [1-9]|accuracy (7d )?\d/.test(out)) fails.push(w + ': ' + out); }
    f.eq(fails, 'the stats, the ledger and the log of attempts', [(Stats.window(7, window.__ghost.localDay()).by.cpp || { a: 0 }).a, st.sessionAttempts], [0, n0]);
    // The same question after a right and after a wrong answer: the same page, to the letter.
    await f.start('cpp beginner exam'); await f.send('exit\r');
    const run = f.run(), pages = [];
    for (const v of [1, 0]) {
      localStorage.setItem('ghost.exam.v1', JSON.stringify({ ...run, a: Array(6).fill(v) }));
      app.state.state.activity = [];
      await f.start('cpp beginner exam'); await (v ? f.solve() : f.miss()); await f.idle();
      app.term.reset(); app._replaceBuffer(''); await f.send('exam\r'); app.ui.renderAll(app); app.updateActionBar(); app.updateHeader();
      f.eq(fails, 'the run has it', f.run().a, Array(7).fill(v));
      const c = document.documentElement.cloneNode(true); c.querySelectorAll('script, style, .xterm, #kpi-session').forEach((e) => e.remove());
      pages.push(c.outerHTML.replace(/\d\d:\d\d(:\d\d)?/g, 'T').replace(/ is-new/g, '')); await f.send('exit\r');
    }
    if (pages[0] !== pages[1]) { const i = [...pages[0]].findIndex((c, k) => c !== pages[1][k]); fails.push('the page shows if answers were right: ' + pages.map((x) => x.slice(i - 80, i + 80)).join(' <> ')); }
    return [...new Set(fails)];
  }));
  await pE.context().close();

  // ---- the gate in front of the core questions, and every screen that shows the tier
  {
    const pG = await (net.page = openBeginner(built, ['python', 'sql', 'javascript', 'rust', 'cpp', 'cuda', 'hip']), newFlow());
    net.page = open;
    await pG.evaluate(() => {
      const f = window.__f, g = window.__ghost, { app, QUESTIONS } = g;
      /** Every question of these tiers of a core track. */
      f.core = (t, ...tiers) => tiers.forEach((ti) => QUESTIONS[t][ti].slice(0, 10).forEach((q) => app.state.markComplete(t, q.id)));
      f.draw = () => { app.ui.renderAll(app); app.updateActionBar(); app.updateHeader(); g.GhostPanels.renderMap(app); g.GhostPracticeUI.sync(app); };
      f.css = (q) => document.querySelector(q);
    });

    report('v5.0 E61, E23, E38: a new learner on all 7 tracks: no way into a core question (start, sprint, daily, review, map cell, link, palette, Start button, daily button, sprint button)', await pG.evaluate(async () => {
      const f = window.__f, g = window.__ghost, { app, GhostPanels, QUESTIONS } = g, fails = [], INTO = ['introductory', 'amateur', 'intermediate'], tried = {};
      // Every question that is ever put on the card.
      let served = []; let cur = app.currentQ;
      Object.defineProperty(app, 'currentQ', { configurable: true, get: () => cur, set: (q) => { cur = q; if (q) served.push(q.beg ? q.beg : q.id); } });
      try {
        const click = (sel) => () => { const b = f.css(sel); if (!b) throw new Error('no ' + sel); b.click(); };
        const pal = (line) => () => { const its = GhostPanels.paletteItems(), it = its.find((i) => i.line === line) || its.find((i) => i.line === line.split(' ')[0]); if (!it) throw new Error('no palette row ' + line); GhostPanels._palRun(it); };
        const ways = (t) => ({
          start: () => f.type(`start ${t}\r`), sprint: () => f.type(`sprint ${t}\r`), daily: () => f.type(`daily ${t}\r`), review: () => f.type('review\r'),
          'map cell': click(`.mmap-cell[data-mtrack="${t}"][data-tier="introductory"][data-i="0"]`), link: () => app.cmdGoto(QUESTIONS[t].introductory[0].id),
          'palette start': pal('start ' + t), 'palette sprint': pal('sprint ' + t), 'palette daily': pal('daily ' + t),
          'Start button': click(`#start-bar [data-track="${t}"]`), 'daily button': click(`#daily-tracks [data-dtrack="${t}"]`), 'sprint button': click(`#sprint-best [data-strack="${t}"]`),
        });
        // CUDA and HIP are open only with the track before them, so that one is finished here.
        const before = { cuda: ['cpp'], hip: ['cpp', 'cuda'] };
        for (const t of ['sql', 'python', 'javascript', 'rust', 'cpp', 'cuda', 'hip']) for (const name of Object.keys(ways(t))) {
          f.fresh(); (before[t] || []).forEach((x) => f.core(x, ...INTO)); f.draw();
          if (!g.trackUnlocked(app.state, t) || g.coreOpen(app.state, t)) { fails.push('setup of ' + t); break; }
          served = []; const label = name + ' ' + t, into = /start|Start/.test(name), picks = localStorage.getItem('ghost.daily.v1');
          const act = JSON.stringify(app.state.state.activity);
          const out = await f.out(ways(t)[name]);
          tried[name] = 1 + (tried[name] || 0);
          if (served.some((q) => !['page', 'item'].includes(q))) fails.push(label + ' served ' + served);
          f.eq(fails, label + ': completed', Object.keys(app.state.state.completed[t] || {}), []);
          f.eq(fails, label + ': place', into ? [f.at(), app.state.getActiveTrack()] : [app.mode, cur, app._practice, app._review], into ? ['first', t] : ['IDLE', null, null, null]);
          if (!into && name !== 'review') {
            f.has(fails, label, out, `${name === 'map cell' ? '' : 'Finish '}Absolute Beginner in ${g.TRACK_META[t].label} first, or test out with \`start ${t} beginner exam\`.`);
            f.eq(fails, label + ': nothing changed', [JSON.stringify(app.state.state.activity), localStorage.getItem('ghost.daily.v1')], [act, picks]);
          }
        }
        f.eq(fails, 'rows', [Object.keys(tried).length, ...new Set(Object.values(tried))], [12, 7]);
        // The words without a track: nothing is open, so nothing starts.
        f.fresh(); f.draw(); served = [];
        f.has(fails, 'daily', await f.send('daily\r'), 'The daily drill opens once you finish or test out of Absolute Beginner in any track.');
        await f.send('sprint\r'); await f.send('\x03');
        f.eq(fails, 'daily and sprint alone', [app.mode, served, localStorage.getItem('ghost.daily.v1')], ['IDLE', [], null]);
        // From inside the tier: the place is kept, one live message.
        f.upTo(4); await f.start('cpp'); f.said.length = 0;
        const out = await f.send('sprint cpp\r'); f.has(fails, 'sprint in the tier', out, 'Finish Absolute Beginner in C++ first');
        f.eq(fails, 'the tier goes on', [f.at(), f.said.length], ['item 5', 1]);
        // The other way round: with the tier cleared all of them work.
        for (const name of ['start', 'sprint', 'daily', 'palette sprint', 'daily button', 'sprint button']) {
          f.fresh(); f.upTo(10); f.draw(); served = [];
          await f.out(ways('cpp')[name]);
          if (!served.some((q) => /^cpp_intro_/.test(q))) fails.push(name + ' of a cleared tier served ' + served);
        }
      } finally { Object.defineProperty(app, 'currentQ', { configurable: true, writable: true, enumerable: true, value: cur }); f.fresh(); }
      return [...new Set(fails)];
    }));

    const picks = (pg) => pg.evaluate(async () => {
      const { app, unlockedPool, dailyPick, QUESTIONS } = window.__ghost;
      app.state.resetAll(); QUESTIONS.sql.introductory.slice(0, 10).forEach((q) => app.state.markComplete('sql', q.id));
      const pool = unlockedPool(app.state, 'sql').map((q) => q.id), out = [pool.length];
      for (let d = 1; d <= 30; d++) out.push(dailyPick(`2027-01-${String(d).padStart(2, '0')}`, 'sql', pool));
      app.state.resetAll();
      return out;
    });
    {
      net.page = none; const pOld = await newFlow(); net.page = open;
      const a = await picks(pOld), b = await picks(pG); await pOld.context().close();
      const fails = await pG.evaluate(async () => {
        const f = window.__f, { app, DailyLog, unlockedPool, Achievements, PROMO_SHORT } = window.__ghost, out = [];
        const btn = (t) => f.css(`#daily-tracks [data-dtrack="${t}"]`);
        f.fresh(); localStorage.removeItem('ghost.daily.v1'); f.upTo(6); f.draw();
        f.eq(out, 'pools', ['sql', 'cpp', 'cuda'].map((t) => unlockedPool(app.state, t).length), [0, 0, 0]);
        f.eq(out, 'pick', [DailyLog.pick(app.state, 'cpp', '2027-01-05'), localStorage.getItem('ghost.daily.v1')], [null, null]);
        f.eq(out, 'the gated button', [btn('cpp').textContent.trim(), btn('cpp').getAttribute('aria-disabled')], ['C++ BEG', 'true']);
        f.has(out, 'its reason', btn('cpp').title + btn('cpp').getAttribute('aria-label'), 'Finish Absolute Beginner in C++ first');
        f.eq(out, 'a locked one', btn('cuda').textContent.includes('LOCKED') || btn('cuda').getAttribute('aria-disabled') === 'true', true);
        f.has(out, 'the caption', document.getElementById('daily-cap').textContent, 'The daily drill opens once you finish or test out');
        // Cleared in SQL only: one drill is a full day.
        f.upTo(10, 'sql'); f.draw();
        f.eq(out, 'the open button', [btn('sql').getAttribute('aria-disabled'), btn('sql').textContent.includes('BEG')], [null, false]);
        const text = await f.send('daily\r');
        f.has(out, 'the block', text, 'C++ BEG 6/10', 'PY BEG 0/10', 'sql_intro_');
        f.eq(out, 'bare `daily` takes the open track', app.state.getActiveTrack(), 'sql');
        const q = app.currentQ; app._replaceBuffer(q.expected_query);
        f.has(out, 'the report', await f.out(() => app.doSubmit()), 'Daily sql drill done.', 'Every open drill done today.');
        f.eq(out, 'credited, and a full day', [DailyLog.isDone(window.__ghost.localDay(), 'sql'), Achievements.has('daily_all')], [true, true]);
        while (app.mode !== 'IDLE') app._exitCurrentContext();
        f.draw(); f.has(out, 'a full day is the darkest: `daily`', await f.send('daily\r'), '█ today'); while (app.mode !== 'IDLE') app._exitCurrentContext();
        f.eq(out, 'and on the page', f.css('#daily-heat i.today').dataset.n, '4');
        // In a gated tier, bare `daily` goes to an open drill, not to this track.
        await f.start('cpp'); await f.send('daily\r');
        if (app.state.getActiveTrack() === 'cpp' && app.currentQ && !app.currentQ.beg) out.push('`daily` in the tier served ' + app.currentQ.id);
        return out;
      });
      if (JSON.stringify(a) !== JSON.stringify(b) || a[0] !== 20 || new Set(a.slice(1)).size < 10) fails.push('picks: ' + JSON.stringify([a, b]));
      report('v5.0 E21, E22: a gated track has no pool, no pick and no drill; `daily_all` counts the open drills only; picks of a cleared track are the same with and without the tier', fails);
    }

    report('v5.0 E29, E30, E32, E34, E37, E51, E27: rail, ticker, header, status, rank, lock texts, stats: 6/10 while the tier is open, then as in v4.5.0', await pG.evaluate(async () => {
      const f = window.__f, g = window.__ghost, { app, Stats, PromoText } = g, fails = [];
      const rail = () => [...document.querySelectorAll('.track-block[data-track="cpp"] .tier-row')].map((r) => r.textContent.replace(/\s+/g, ' ').trim());
      const compact = (t) => (document.querySelector(`.track-block.compact[data-track="${t}"]`) || { textContent: '' }).textContent.replace(/\s+/g, ' ').trim();
      const ticker = () => [...document.querySelectorAll('.ticker-item')].map((e) => e.textContent.replace(/\s+/g, ' ').trim());
      f.fresh(); f.upTo(6); f.upTo(2, 'sql'); await f.start('cpp'); f.draw();
      f.eq(fails, 'the rail', rail(), ['Absolute Beginner 6/10', 'Introductory 0/10', 'Amateur 0/10', 'Intermediate 0/10', 'Experienced 0/10', 'Master 0/10']);
      f.eq(fails, 'its bar', [...document.querySelectorAll('.track-block[data-track="cpp"] .progress-bar')].map((b) => [b.className, b.firstElementChild.style.width]), [['progress-bar beginner', '60%']]);
      f.eq(fails, 'locked tiers', document.querySelectorAll('.track-block[data-track="cpp"] .tier-label.locked').length, 5);
      f.has(fails, 'a compact row', compact('sql'), 'BEG 2/10');
      f.eq(fails, 'its bar', document.querySelector('.track-block.compact[data-track="sql"] .progress-bar-fill').style.width, '20%');
      f.has(fails, 'a locked track', compact('cuda'), 'LOCKED'); if (/BEG/.test(compact('cuda'))) fails.push('a locked track shows its tier: ' + compact('cuda'));
      f.eq(fails, 'the ticker', ticker().filter((x) => /C\+\+ (BEG|INTRO)/.test(x) && !/LOCKED/.test(x)).slice(0, 1), ['C++ BEG 6/10']);
      f.eq(fails, 'the header', ['hdr-rank', 'hdr-progress'].map((i) => document.getElementById(i).textContent), ['BEGINNER', '6/10']);
      f.has(fails, 'the lock text', g.trackLockText(app.state, 'cuda'), '(you are on C++ Absolute Beginner, 6/10)');
      await f.send('\x03');
      f.has(fails, 'status', await f.send('status\r'), 'rank: Absolute Beginner', 'done: 6 of 10');
      const rank = await f.send('rank\r'); f.has(fails, 'rank', rank, 'INTRODUCTORY rank 1 of 5', 'C++ is in Absolute Beginner, 6/10. Introductory comes after it.');
      f.has(fails, 'rank of a locked track', await f.send('rank cuda\r'), 'you are on C++ Absolute Beginner, 6/10');
      // One line per track, long and short (the short form at 375 px is in the phone row).
      const plain = (cols) => PromoText.trackLine('cpp', 'introductory', 0, false, (s) => s.length, cols, '6/10').replace(/\x1b\[[\d;]*m/g, '').replace(/\s+/g, ' ');
      f.has(fails, 'trackLine at 80', plain(80), 'Absolute Beginner 6/10'); f.has(fails, 'trackLine at 38', plain(38), 'BEG 6/10');
      f.has(fails, 'stats', await f.send('stats\r'), 'C++ · 0/50 · Absolute Beginner 6/10', 'SQL · 0/50 · Absolute Beginner 2/10');
      const sum = Stats.summary(app.state), row = (t) => sum.tracks.find((r) => r.track === t);
      f.eq(fails, 'summary', [row('cpp').beg, row('python').beg, row('cuda').beg], [{ state: 'progress', done: 6, of: 10 }, { state: 'new', done: 0, of: 10 }, undefined]);
      f.has(fails, 'JSON export', JSON.stringify(Stats.exportObject(sum)), '"beg":{"state":"progress","done":6,"of":10}');
      if (/beg/i.test(Stats.exportCsv(sum))) fails.push('the CSV names the tier');
      g.BegLog.exam('javascript', 12, [], []); f.has(fails, 'stats of a track only tested out', await f.send('stats\r'), 'JAVASCRIPT · 0/50 · not started Absolute Beginner tested out');
      // E51: closing a track names the tier of the others.
      f.eq(fails, 'cleared', (f.upTo(10), f.draw(), app._exitCurrentContext && g.begState(app.state, 'cpp')), 'done');
      await f.start('cpp'); f.draw();
      f.eq(fails, 'rail of a cleared tier', rail().slice(0, 2), ['Absolute Beginner 10/10', 'Introductory 0/10']);
      f.has(fails, 'ticker of a cleared tier', ticker().join('|'), 'C++ INTRO 0/10 · 0/50');
      f.eq(fails, 'header of a cleared tier', document.getElementById('hdr-rank').textContent, 'INTRODUCTORY');
      await f.send('\x03');
      f.fresh(); g.BegLog.exam('cpp', 11, [], []); await f.start('cpp'); f.draw(); f.eq(fails, 'tested', rail()[0], 'Absolute Beginner tested out'); await f.send('\x03');
      f.fresh(); app.state.markComplete('cpp', 'cpp_intro_01'); await f.start('cpp'); f.draw(); f.eq(fails, 'skipped', rail()[0], 'Absolute Beginner skipped'); await f.send('\x03');
      return fails;
    }));

    report('v5.0 E51: the record of a closed track names Absolute Beginner for a track that is still in it', await pG.evaluate(async () => {
      const f = window.__f, { app, QUESTIONS } = window.__ghost, fails = [];
      f.fresh(); f.upTo(6, 'sql'); f.core('javascript', 'introductory');
      f.core('cpp', 'introductory', 'amateur', 'intermediate', 'experienced'); QUESTIONS.cpp.master.slice(0, 9).forEach((q) => app.state.markComplete('cpp', q.id));
      await f.start('cpp'); await app.term.write('');
      const q = app.currentQ; app._replaceBuffer(q.assertion.structure);
      const out = await f.out(() => app.doSubmit());
      f.has(fails, 'the record', out, 'open SQL Absolute Beginner 6/10');
      if (/SQL Introductory/.test(out)) fails.push('SQL Introductory');
      return fails;
    }));

    report('v5.0 E31: the map: 350 cells, a gated track is locked with its reason and no `next` cell, and one render reads BegLog 7 times at most', await pG.evaluate(async () => {
      const f = window.__f, g = window.__ghost, { app, BegLog, GhostPanels } = g, fails = [];
      const cells = (t, x = '') => [...document.querySelectorAll(`#mission-map .mmap-cell[data-mtrack="${t}"]:not(.empty)${x}`)];
      f.fresh(); f.upTo(6); app.state.markComplete('sql', 'sql_intro_01'); f.draw();
      const real = BegLog.read; let n = 0; BegLog.read = function (...a) { n++; return real.apply(this, a); };
      try { GhostPanels.renderMap(app); } finally { BegLog.read = real; }
      if (!(n >= 1 && n <= 7)) fails.push('BegLog.read ran ' + n + ' times');
      f.eq(fails, 'cells', [document.querySelectorAll('#mission-map .mmap-cell').length, cells('cpp').length, cells('cpp', '.locked').length, cells('cpp', '.next').length, cells('sql', '.next').length], [350, 50, 50, 0, 1]);
      f.has(fails, 'label', cells('cpp')[0].getAttribute('aria-label'), 'locked: finish Absolute Beginner first');
      f.eq(fails, 'the total', document.getElementById('mmap-total').textContent, '1/350');
      cells('cpp')[0].dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      f.has(fails, 'the caption', document.getElementById('mission-map').parentNode.textContent, 'locked: finish Absolute Beginner first');
      if (!/locked: CUDA unlocks after/.test(cells('cuda')[0].getAttribute('aria-label'))) fails.push('CUDA: the tier before the lock');
      f.upTo(10); f.draw(); f.eq(fails, 'after the tier', [cells('cpp', '.next').length, cells('cpp', '.locked').length < 50], [1, true]);
      return fails;
    }));

    report('v5.0 E38, E39, E40: the palette, Tab and `help` lead to the tier and the exam', await pG.evaluate(async () => {
      const f = window.__f, { app, GhostPanels } = window.__ghost, fails = [], lines = () => GhostPanels.paletteItems().map((i) => i.line);
      f.fresh();
      const idle = lines();
      for (const t of ['sql', 'cpp']) for (const x of [`start ${t}`, `start ${t} beginner`, `start ${t} beginner exam`]) if (!idle.includes(x)) fails.push('no row ' + x);
      if (idle.some((x) => /start (cuda|hip) beginner/.test(x))) fails.push('a locked track has a tier row');
      for (const [w, t] of [['sprint', 'cpp'], ['daily', 'cpp'], ['sprint', 'python']]) f.has(fails, 'the reason on ' + w + ' ' + t, GhostPanels.paletteItems().find((i) => i.line === w + ' ' + t).desc, 'Finish Absolute Beginner in ' + (t === 'cpp' ? 'C++' : 'Python') + ' first');
      f.upTo(1); await f.start('cpp');
      const tier = GhostPanels.paletteItems();
      f.eq(fails, 'in the tier', tier.slice(0, 7).map((i) => i.line), ['Check', 'hint', 'next', 'back', 'concepts', 'cheatsheet', 'exam']);
      if (tier.some((i) => /sprint|daily|scratch|Run|reveal/.test(i.line))) fails.push('core rows in the tier: ' + tier.map((i) => i.line));
      await f.out(() => GhostPanels._palRun(tier.find((i) => i.line === 'hint'))); f.eq(fails, 'hint', window.__ghost.BegLog.get('cpp').i[2].h, 1);
      await f.miss(); await f.miss(); f.eq(fails, '`show` after two misses', lines().includes('show'), true);
      app._replaceBuffer(f.right()[0]); await f.out(() => GhostPanels._palRun(GhostPanels.paletteItems()[0])); f.eq(fails, 'Check', f.at(), 'item 3');
      await f.out(() => GhostPanels._palRun(GhostPanels.paletteItems().find((i) => i.line === 'exam'))); f.eq(fails, 'exam', app._beg.mode, 'exam');
      await f.out(() => GhostPanels._palRun(GhostPanels.paletteItems().find((i) => i.line === 'exit'))); f.eq(fails, 'exit', [app.mode, !!f.run()], ['IDLE', true]);
      // Tab.
      const tab = async (text) => { app._replaceBuffer(text); const out = await f.out(() => app.onData('\t')); const b = app.inputBuffer; app._replaceBuffer(''); return [b, out]; };
      for (const [a, b] of [['start sq', 'start sql '], ['start cpp b', 'start cpp beginner '], ['start cpp beginner e', 'start cpp beginner exam '], ['start c++ b', 'start c++ beginner '], ['sta', 'sta'], ['start klingon b', 'start klingon b'], ['help b', 'help b'], ['start cpp beginner exam x', 'start cpp beginner exam x']]) f.eq(fails, 'Tab after ' + a, (await tab(a))[0], b);
      const c = await tab('start c'); f.eq(fails, 'Tab after start c', c[0], 'start c'); f.has(fails, 'its list', c[1], 'cpp', 'cuda');
      f.has(fails, 'help', await f.send('help\r'), 'start <track> beginner ', 'start <track> beginner exam ', '12 questions, 10 right opens Introductory', 'The exam is for you: nobody else checks it');
      return fails;
    }));
    await pG.context().close();
  }

  report('v5.0 E46, E26: in the tier and the exam the tier bar never grows; the exam does not touch the effects at all', await p.evaluate(async () => {
    const f = window.__f, { app } = window.__ghost, fails = [], real = app._fx, seen = [];
    app._fx = function (name, ...a) { seen.push(name); return real.call(this, name, ...a); };
    try {
      f.fresh(); await f.exam(1); seen.length = 0; await f.answers('oxoxo');
      f.eq(fails, 'the exam', seen.filter((n) => ['onGraded', 'questionShown'].includes(n)), []);
      f.fresh(); f.upTo(2); await f.start('cpp'); seen.length = 0; await f.solve();
      f.eq(fails, 'the tier', [seen.includes('onGraded'), [...new Set(seen)].includes('questionShown') || f.at().startsWith('page')], [true, true]);
    } finally { app._fx = real; }
    return fails;
  }));

  // The step that ends the tier or the exam puts RUN and SUBMIT where CHECK was.
  {
    const fails = [], eq = (label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fails.push(label + ': ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); };
    const end = async () => { await settled(p); return p.evaluate(async () => { const { app } = window.__ghost; return [app.currentQ && app.currentQ.id, app._beg, app.inputBuffer, app.state.sessionAttempts, /Not quite|✗|nothing to submit|empty/i.test((await window.__f.text()).slice(-400))]; }); };
    const last = {
      'item 10': async () => p.evaluate(async () => { const f = window.__f, { app } = window.__ghost; f.fresh(); f.upTo(9); await f.start('cpp beginner 10'); app.state.sessionAttempts = 0; app._replaceBuffer(f.right()[0]); app.term.focus(); }),
      'question 12': async () => p.evaluate(async () => { const f = window.__f, { app } = window.__ghost; f.fresh(); await f.exam(12); const r = f.right(); for (const t of r.slice(0, -1)) await f.send(t + '\r'); app.state.sessionAttempts = 0; app._replaceBuffer(r[r.length - 1]); app.term.focus(); }),
    };
    for (const [name, open] of Object.entries(last)) {
      const n = name === 'item 10' ? 1 : 0, want = ['cpp_intro_01', null, '', n, false];
      await open(); await p.locator('#btn-submit').dblclick(); eq('double click on CHECK at ' + name, await end(), want);
      if (name === 'question 12') {
        await open(); for (let i = 0; i < 6; i++) { await p.keyboard.down('Enter'); await settled(p); } await p.keyboard.up('Enter');
        eq('Enter held at ' + name, await end(), want);
        await p.keyboard.type('a'); await p.keyboard.press('Enter'); eq('the next Enter is a new line of the core question', (await end())[2], 'a\n');
      }
      await open(); await p.locator('#btn-submit').click(); await settled(p); await p.waitForTimeout(400);
      await p.keyboard.type('int x'); await p.locator('#btn-submit').click(); await settled(p);
      eq('a later click on SUBMIT counts, ' + name, await p.evaluate(() => window.__ghost.app.state.sessionAttempts), n + 1);
    }
    // A failed exam ends at GHOST>: the second click must not start a track.
    await p.evaluate(async () => { const f = window.__f, { app } = window.__ghost; f.fresh(); await f.start('cpp beginner exam new'); for (let k = 0; k < 40 && (app._beg.path[11].item.options || []).length !== 4; k++) await f.start('cpp beginner exam new'); await f.answers('x'.repeat(11)); app.term.focus(); });
    if (await p.evaluate(() => window.__ghost.app._beg.path[11].item.options)) {
      await p.locator('#guided-bar [data-beg="A"]').dblclick(); await settled(p);
      eq('double click at the end of an exam that is not passed', await p.evaluate(() => [window.__ghost.app.mode, window.__ghost.app._beg]), ['IDLE', null]);
    }
    report('v5.0 E15, E68: the double click or held Enter that clears item 10 or question 12 does not submit the first core question, and none starts a track', fails);
  }

  // A whole exam with the keyboard only, and one with taps only on a phone.
  {
    const pK = await newFlow({}, { 'ghost.sr': '1' }), fails = [], eq = (label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fails.push(label + ': ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); };
    await pK.evaluate(() => { window.__f.fresh(); window.__ghost.app.term.focus(); });
    const key = async (t) => { await pK.keyboard.type(t); await pK.evaluate(() => { window.__f.said.length = 0; }); await pK.keyboard.press('Enter'); await settled(pK); return pK.evaluate(() => [window.__f.said.length, window.__f.said.join(' '), window.__f.focus()]); };
    let r = await key('start cpp beginner exam');
    for (let n = 1; n <= 12; n++) for (const t of await pK.evaluate(() => window.__f.right())) {
      if (r[0] !== 1 || r[2] !== 'terminal') fails.push(`question ${n}: ` + JSON.stringify(r));
      if (/^Saved\./.test(r[1]) && !r[1].includes(`Question ${n} of 12.`)) fails.push('live: ' + r[1]);
      r = await key(t);
    }
    eq('passed: one message, the terminal has the focus', [r[0], r[2], r[1].includes('12 of 12 right. You passed.')], [1, 'terminal', true]);
    eq('then the first core question', await pK.evaluate(() => window.__ghost.app.currentQ.id), 'cpp_intro_01');
    await pK.context().close();

    const pT = await newFlow({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
    const tap = async (sel) => { await pT.waitForTimeout(360); await pT.locator(sel).tap(); await settled(pT); };   // nobody reads a question sooner
    await pT.evaluate(async () => { window.__f.fresh(); await window.__f.start('cpp beginner exam'); document.activeElement.blur(); });
    for (let n = 1; n <= 12; n++) {
      const s = await pT.evaluate(() => { const f = window.__f, bad = [...document.querySelectorAll('#action-bar button')].filter((b) => b.offsetParent).map((b) => [b.id || b.dataset.beg, b.getBoundingClientRect()]).filter(([, x]) => x.width < 40 || x.height < 40 || x.right > innerWidth || x.left < 0).map((x) => x[0]); return { q: f.question(), right: f.right(), letters: !!document.querySelector('#guided-bar button'), bad, wide: document.documentElement.scrollWidth > innerWidth, focus: f.focus() }; });
      if (!s.q || s.q[0] !== n) { fails.push('tap: not at ' + n + ': ' + JSON.stringify(s.q)); break; }
      if (s.bad.length || s.wide) fails.push(`tap at ${n}: ` + JSON.stringify([s.bad, s.wide]));
      if (s.letters) { await tap(`#guided-bar [data-beg="${s.right[0]}"]`); if (n < 12 && await pT.evaluate(() => window.__f.focus()) === 'terminal') fails.push('a tap opened the keyboard at ' + n); }
      else for (const t of s.right) { await pT.locator('.xterm-screen').tap(); await pT.keyboard.type(t); await tap('#btn-submit'); }
      if (n < 12) await pT.evaluate(() => document.activeElement.blur());
    }
    eq('tap: passed', await pT.evaluate(() => [window.__ghost.app._beg, window.__ghost.app.currentQ && window.__ghost.app.currentQ.id, window.__ghost.BegLog.get('cpp').x.b]), [null, 'cpp_intro_01', 12]);
    // A double tap: the question that comes under the finger was never read, and an answer is final.
    const twoIn = async (n) => { for (let k = 0; k < 60; k++) if (await pT.evaluate(async (n) => { const f = window.__f; f.fresh(); await f.exam(n); return [0, 1].every((i) => (window.__ghost.app._beg.path[n - 1 + i].item.options || []).length === 4); }, n)) return pT.evaluate(() => document.activeElement.blur()); throw new Error('never two option questions in a row'); };
    for (const gap of [0, 60, 150]) {
      await twoIn(5);
      const box = await pT.locator('#guided-bar [data-beg="B"]').boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2;
      await pT.waitForTimeout(400); await pT.touchscreen.tap(x, y); await pT.waitForTimeout(gap); await pT.touchscreen.tap(x, y); await settled(pT);
      eq('two taps, ' + gap + ' ms apart', await pT.evaluate(() => [window.__f.question()[0], window.__f.run().a.length]), [6, 5]);
      await pT.waitForTimeout(400); await pT.touchscreen.tap(x, y); await settled(pT);
      eq('a later tap counts', await pT.evaluate(() => window.__f.run().a.length), 6);
    }
    // The same on question 12 and on item 10: the action bar moves and a panel tab, a Start button or SUBMIT comes
    // under the finger. Nothing opens; a tap after that does what it says.
    const sheet = () => pT.evaluate(() => { const g = window.__ghost, w = document.getElementById('m-sheet-wrap'); return [g.app.mode, !w.hidden, g.app.state.sessionAttempts]; });
    for (const [name, prepare, sel, end] of [
      ['question 12, failed', () => pT.evaluate(async () => { const f = window.__f, { app } = window.__ghost; f.fresh(); for (let k = 0; k < 60; k++) { await f.start('cpp beginner exam new'); if ((app._beg.path[11].item.options || []).length === 4) break; } await f.answers('x'.repeat(11)); await f.idle(); app.state.sessionAttempts = 0; document.activeElement.blur(); }), '#guided-bar [data-beg="A"]', ['IDLE', false, 0]],
      ['item 10', () => pT.evaluate(async () => { const f = window.__f, { app } = window.__ghost; f.fresh(); f.upTo(9); await f.start('cpp beginner 10'); app.state.sessionAttempts = 0; app._replaceBuffer(f.right()[0]); document.activeElement.blur(); }), '#btn-submit', ['TRACK', false, 1]],
    ]) for (const gap of [0, 60, 150]) {
      for (const target of ['the same place', '#m-tabs [data-sheet-open="progress"]']) {
        await prepare(); await pT.waitForTimeout(400);
        const mid = async (q) => { const b = await pT.locator(q).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
        const one = await mid(sel), two = target[0] === '#' ? await mid(target) : one;
        await pT.touchscreen.tap(...one); await pT.waitForTimeout(gap); await pT.touchscreen.tap(...two); await settled(pT);
        eq(`${name}: a second tap ${gap} ms later on ${target}`, await sheet(), end);
        await pT.evaluate(() => window.__ghost.GhostPanels.closeSheet(false));
        await pT.waitForTimeout(400);
        await pT.locator('#m-tabs [data-sheet-open="progress"]').tap(); await pT.waitForTimeout(80);
        eq(`${name}: a later tap opens the sheet`, (await sheet())[1], true);
        await pT.evaluate(() => window.__ghost.GhostPanels.closeSheet(false));
      }
    }
    // The exam ends on an option button that has the focus: it is not lost.
    await pT.evaluate(async () => { const f = window.__f, { app } = window.__ghost; f.fresh(); for (let k = 0; k < 60; k++) { await f.start('cpp beginner exam new'); if ((app._beg.path[11].item.options || []).length === 4) break; } await f.answers('x'.repeat(11)); await f.idle(); document.querySelector(`#guided-bar [data-beg="${f.wrong()[0]}"]`).focus(); });
    await pT.keyboard.press('Enter'); await settled(pT);
    eq('the focus after a failed exam', await pT.evaluate(() => [window.__ghost.app.mode, document.activeElement.closest('#start-bar') ? 'a Start button' : window.__f.focus()]), ['IDLE', 'a Start button']);
    // The rail, ticker and rank of a phone in the tier: nothing wraps or runs out of the page.
    await pT.evaluate(async () => { const f = window.__f; f.fresh(); f.upTo(6); f.upTo(3, 'python'); });
    const rank = await pT.evaluate(() => window.__f.send('rank\r'));
    if (!/BEG 6\/10/.test(rank) || !/BEG 3\/10/.test(rank) || /Absolute Beginner 6\/10/.test(rank)) fails.push('rank at 375 px: ' + rank.slice(0, 600));
    await pT.context().close();
    for (const width of [375, 900, 1280]) {
      const pW = await newFlow({ viewport: { width, height: 812 } });
      const bad = await pW.evaluate(async () => {
        const f = window.__f, { app, GhostPanels } = window.__ghost; f.fresh(); f.upTo(6); f.upTo(3, 'python'); await f.start('cpp'); app.ui.renderAll(app);
        if (innerWidth <= 900) { document.querySelector('[data-sheet-open="progress"]').click(); await new Promise((r) => setTimeout(r, 100)); }
        const rows = [...document.querySelectorAll('.track-block .tier-row, .track-block.compact')].filter((e) => e.offsetParent);
        return { n: rows.length, tall: rows.filter((e) => e.getBoundingClientRect().height > (e.matches('.compact') && innerWidth <= 900 ? 44 : 34) || e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.replace(/\s+/g, ' ')), wide: document.documentElement.scrollWidth > innerWidth };
      });
      if (bad.n < 9 || bad.tall.length || bad.wide) fails.push(width + ' px: ' + JSON.stringify(bad));
      await pW.context().close();
    }
    report('v5.0 E73, E68, E70, E29: an exam with the keyboard only (screen-reader mode, one live message a step), one with taps at 375 x 812; no rail row wraps at 375, 900 or 1280 px', fails);
  }

  // E12 for the exam: Python's runtime loads behind it, and no question waits.
  {
    net.cdn = false;
    const pY = await newFlow(), fails = await pY.evaluate(async () => {
      const f = window.__f, { app, python } = { ...window.__ghost, python: window.__ghost.app._engineFor('python') }, out = [];
      f.fresh(); const t0 = performance.now();
      await f.start('python beginner exam');
      if (performance.now() - t0 > 1000 || !f.question()) out.push('question 1 after ' + Math.round(performance.now() - t0) + ' ms');
      f.eq(out, 'the load has begun', !!(python.loading || python.failed), true);
      const text = await f.out(() => f.answers('oooooooooooo'));
      f.has(out, 'the pass', text, '12 of 12 right. You passed.', 'ABSOLUTE BEGINNER · PYTHON · TESTED OUT');
      f.eq(out, 'then the first core question', [app.currentQ && app.currentQ.id, app._beg], ['py_intro_01', null]);
      return out;
    });
    await pY.context().close();
    // Ctrl+C while the runtime loads after the pass: the result was said, and nothing of the exam is left.
    const pC = await newFlow(); net.cdn = true;
    fails.push(...await pC.evaluate(async () => {
      const f = window.__f, { app, begState } = window.__ghost, out = [], text = (id) => document.getElementById(id).textContent.trim();
      const e = app._engineFor('python'), real = e.init; let go; e.init = () => new Promise((r) => { go = r; });   // it loads for as long as the test wants
      try {
        f.fresh(); await f.exam(12, 'python'); f.said.length = 0;
        const all = f.right(), n = all.length; for (const t of all.slice(0, -1)) { app._replaceBuffer(t); await app.doSubmit(); }
        f.said.length = 0; app._replaceBuffer(all[n - 1]); const done = app.doSubmit();
        for (let i = 0; i < 100 && !(await f.text()).includes('engine loading'); i++) await new Promise((r) => setTimeout(r, 20));
        f.has(out, 'said while it loads', f.said.join('|'), '12 of 12 right. You passed.', 'Introductory is open.');
        f.eq(out, 'the header while it loads', [text('hdr-rank'), text('hdr-progress')], ['INTRODUCTORY', '0/10']);
        app.onData('\x03'); go(); await done; await f.idle();
        f.eq(out, 'after Ctrl+C', [app.mode, app.prompt, app.inputBuffer, app._beg, text('hdr-rank'), begState(app.state, 'python')], ['IDLE', 'GHOST> ', '', null, 'INTRODUCTORY', 'tested']);
        f.has(out, 'the next command', await f.send('start sql\r'), '>> SQL');
      } finally { e.init = real; }
      return out;
    }));
    await pC.context().close();
    report('v5.0 E12, E73: a Python exam with the runtime out of reach: question 1 in under 1 s; a pass still leads to py_intro_01, and Ctrl+C in that wait leaves no answer at GHOST>', fails);
  }

  // The shipped page until the first tier opens.
  {
    net.page = none;
    const pZ = await newFlow();
    const fails = await pZ.evaluate(async () => {
      const f = window.__f, out = [];
      f.fresh();
      for (const words of ['cpp beginner', 'cpp beg 3', 'cpp beginner exam', 'cpp']) {
        const t = await f.start(words);
        f.eq(out, words, [f.at(), window.__ghost.app.currentQ.id], ['TRACK', 'cpp_intro_01']);
        if (/absolute|beginner tier/i.test(t)) out.push('start ' + words + ': ' + t);
      }
      await f.send('\x03');
      const help = await f.send('help\r');
      f.has(out, 'help', help, 'Print a short progress code (completions and active track) and copy it');
      if (/beginner/i.test(help + document.getElementById('start-bar').innerHTML)) out.push('help or the Start row names the tier');
      // Every other screen that the tier or the exam changes.
      const { app, GhostPanels, Stats, unlockedPool, trackLockText } = window.__ghost, words = /absolute|beginner|\bexam\b|\bBEG\b/i;
      const page = () => { const c = document.body.cloneNode(true); c.querySelectorAll('script, style').forEach((e) => e.remove()); return c.textContent + [...c.querySelectorAll('*')].flatMap((e) => [e.title, e.getAttribute('aria-label')]).join(' '); };
      const sweep = (label, text) => { const m = new RegExp('.{0,60}(' + words.source + ').{0,40}', 'i').exec(text); if (m) out.push(label + ' names the tier: ' + m[0]); };
      f.fresh();
      for (const w of ['status', 'stats', 'rank', 'rank cpp', 'rank cuda', 'topics', 'achievements', 'daily', 'sprint cpp']) { sweep(w, await f.send(w + '\r')); sweep(w + ': the palette', GhostPanels.paletteItems().map((i) => i.line + ' ' + i.desc).join('\n')); app.ui.renderAll(app); sweep(w + ': the page', page()); while (app.mode !== 'IDLE') app._exitCurrentContext(); }
      sweep('stats export', JSON.stringify(Stats.exportObject(Stats.summary(app.state)))); sweep('the lock text', trackLockText(app.state, 'cuda')); sweep('export', app.state.exportJson());
      f.eq(out, 'pools of a new learner', ['sql', 'python', 'javascript', 'rust', 'cpp', 'cuda', 'hip'].map((t) => unlockedPool(app.state, t).length), [10, 10, 10, 10, 10, 0, 0]);
      f.eq(out, 'nothing was stored for it', [localStorage.getItem('ghost.beg.v1'), localStorage.getItem('ghost.exam.v1')], [null, null]);
      return out;
    });
    await pZ.context().close(); net.page = open;
    report('v5.0: with no tier open, `start cpp beginner`, `help` and the Start row are as in v4.5.0, and no screen, export or palette row has a word of the tier or the exam', fails);
  }

  // 6.3: the bundle does not load; then it does.
  {
    net.bundle = false;
    const pN = await newFlow();
    const look = () => pN.evaluate(async () => { const o = await window.__f.start('cpp'); return [window.__f.at(), window.__ghost.app.state.getActiveTrack(), window.__ghost.BegLog.any(), window.__ghost.app.prompt, o]; });
    const a = await look(), exam = await pN.evaluate(() => window.__f.start('cpp beginner exam'));
    net.bundle = true;
    const b = await look(), fails = [];
    if (!exam.includes('type `start cpp beginner exam` again.')) fails.push('blocked, the exam: ' + exam);
    // Status 200, but not the bundle: a login page of the network, say.
    net.bundle = '<html>login</html>';
    const errs = fErrors.length, pL = await newFlow();
    fErrors.splice(errs);                                    // its syntax error is the point
    net.bundle = true;
    const c = await pL.evaluate(async () => { await window.__f.start('cpp'); return window.__f.at(); });
    if (c !== 'first') fails.push('a wrong body was never fetched again: ' + c);
    await pL.context().close();
    if (JSON.stringify(a.slice(0, 4)) !== '["IDLE",null,false,"GHOST> "]' || !a[4].includes('The beginner lessons did not load. Check the connection and type `start cpp` again.')) fails.push('blocked: ' + JSON.stringify(a));
    if (b[0] !== 'first') fails.push('the next `start` did not load it: ' + JSON.stringify(b));
    await pN.context().close();
    report('v5.0 6.3: without its bundle the tier says so and changes nothing; the next `start` fetches it again', fails);
  }

  // An import on full storage must not cost the progress that is stored.
  report('v5.0 E79: BegLog.replace on full storage: this tab shows the import, storage keeps the old progress, the other tabs still hear of a restart', await p.evaluate(async () => {
    const f = window.__f, { BegLog, PromoStore } = window.__ghost, fails = [], KEY = 'ghost.beg.v1', real = Storage.prototype.setItem;
    f.fresh(); f.upTo(6);
    const old = localStorage.getItem(KEY), wrote = [], all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    Storage.prototype.setItem = function (k, v) {
      if (k === KEY) { wrote.push(v.length); if (v.length > old.length) throw new DOMException('quota', 'QuotaExceededError'); }
      return real.call(this, k, v);
    };
    try { BegLog.replace(Object.fromEntries(['cpp', 'python', 'sql', 'rust', 'cuda', 'hip', 'javascript'].map((t) => [t, { d: t === 'cpp' ? [1] : all, p: 1 }]))); } finally { Storage.prototype.setItem = real; }
    f.eq(fails, 'storage', localStorage.getItem(KEY), old);
    f.eq(fails, 'this tab', [BegLog.get('python').d.length, BegLog.get('cpp').d], [10, [1]]);
    if (!(wrote[0] < 40) || wrote[wrote.length - 1] !== old.length || !(Math.max(...wrote) > old.length)) fails.push('writes: ' + wrote);
    delete PromoStore.failed[KEY]; delete PromoStore.mem[KEY];
    BegLog.replace({ cpp: { d: [1], p: 1 } });
    f.eq(fails, 'with room', JSON.parse(localStorage.getItem(KEY)).t.cpp.d, [1]);
    return fails;
  }));

  // The tiers that are really in the page, all of `ready` open at once: the rows above run on
  // the fixture under every name. L-9 (jsDelivr dead), L-11 (each item), L-45, and what two
  // tiers in one browser must not mix up.
  {
    const real = await (await fetch(new URL('beginner-bundle.js', pageUrl))).text(), box = {};
    new Function('window', real)(box);
    const ready = Object.keys(box.BEGINNER_BUNDLE.tracks);
    Object.assign(net, { real: true, bundle: real, page: openBeginner(built, ready), cdn: false });
    const pT = await newFlow();
    for (const track of ready) {
      report(`v5.0 L-9, L-11: the ${track} tier as shipped, jsDelivr dead: two misses on every item, then \`show\`, then the answer; it ends at the first core question`, await pT.evaluate(async (track) => {
        const f = window.__f, { app, BegLog, QUESTIONS, begState } = window.__ghost, fails = [], met = [];
        const one = (s) => s.replace(/\s+/g, ' ').trim(), tier = window.BEGINNER_BUNDLE.tracks[track];
        f.fresh(); f.before(track); await f.start(track);
        for (let i = 0; i < 40 && app._beg; i++) {
          const B = app._beg, x = B.path[B.pos], at = f.at(), it = x && x.item;
          if (!it) { if (x) met.push(at); await f.out(() => f.solve()); continue; }
          const left = [it.steps && 'The line has `', it.miss, ...(it.coach || []).map((c) => c[1]), ...(it.whys || []), ...(it.options || []).map((o) => o.why), ...(it.blanks || []).map((b) => b.miss)].filter(Boolean).map(one);
          met.push(at);
          for (let k = 0; k < (it.steps || [0]).length; k++) {
            let out = await f.out(() => f.miss());
            if (!left.some((t) => out.includes(t))) fails.push(at + ', a wrong answer gets no text of the item: ' + out.slice(-300));
            if (!k) f.has(fails, at + ', show after one miss', await f.send('show\r'), 'One more try first.');
            await f.out(() => f.miss());
            out = await f.send('show\r');
            f.has(fails, at + ', show', out, 'The answer', ...f.right().filter((t) => !/^\d$/.test(t) || it.fmt !== 'spot_mistake').flatMap((t) => t.split('\n').map(one)), one(window.__ghost.GuidedEngine.shownWhy(it)));
            if (/^(Yes|Good eye|Right|Exactly)\b|with no help/.test(it.why) && one(out).includes(one(it.why))) fails.push(at + ', show praises a learner who gave up: ' + it.why.slice(0, 40));
            f.eq(fails, at + ' is not done', [f.at(), BegLog.get(track).d.includes(x.n)], [at, false]);
            out = await f.out(() => f.solve());
            if (k === (it.steps || [0]).length - 1) f.has(fails, at + ', right', out, one(it.why));
          }
        }
        const pages = (n) => tier.pages.map((p, k) => (p.before === n ? 'page ' + (k + 1) : '')).filter(Boolean);
        f.eq(fails, 'the way', met, tier.items.flatMap((_, k) => [...pages(k + 1), 'item ' + (k + 1)]));
        f.eq(fails, 'the end', [app.mode, begState(app.state, track), app.currentQ && app.currentQ.id], ['TRACK', 'done', QUESTIONS[track].introductory[0].id]);
        return fails;
      }, track));
    }
    // The first minutes of somebody who has never coded (chunk 11): real keys, no click.
    for (const phone of [false, true]) {
      const pN = await newFlow(phone ? { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true } : undefined), fails = [];
      const text = () => pN.evaluate(() => window.__f.text());
      const say = async (w) => pN.evaluate((x) => window.__f.send(x + '\r'), w);
      const boot = await text(), focus = await pN.evaluate(() => document.activeElement === window.__ghost.app.term.textarea);
      if (!boot.includes(`New to coding? Press ${phone ? 'PY' : 'START PYTHON'}, or type \`start python\`. It begins at zero.`)) fails.push('first line: ' + boot.slice(0, 500));
      if (focus === phone) fails.push('the terminal has the focus at boot: ' + focus);
      if (!phone) {
        await pN.keyboard.type('`start sql`'); await pN.keyboard.press('Enter');
        await pN.evaluate(() => window.__f.idle());
        if (await pN.evaluate(() => window.__f.at()) !== 'first') fails.push('typing without a click did not start the track');
        if (!(await say('exit')).includes('Your progress is kept. Type `start sql` to go on.')) fails.push('no word on how to come back');
      }
      for (const w of ['start <cpp>', 'cpp', '<cpp>', '`cpp`', 'C++']) {
        await say(w);
        if (await pN.evaluate(() => window.__f.at() + ' ' + window.__ghost.app._beg?.track) !== 'first cpp') fails.push(`"${w}" does not start C++`);
        if (await pN.evaluate(() => window.__ghost.app.mode) !== 'IDLE') await say('exit');
      }
      for (const w of ['start', 'start <track>', 'start <>', 'start cobol']) if (!(await say(w)).includes('For example: start python')) fails.push(`"${w}" gives no example`);
      if (!(await say('zebra')).includes('Unknown command: zebra')) fails.push('an unknown command');
      // A lesson is taller than the window: Page Down reads on, and leaves the line at the prompt alone.
      if (!phone) {
        await pN.evaluate(() => { const t = window.__ghost.app.term; for (let i = 0; i < 200; i++) t.writeln('line'); t.write('', () => t.scrollToLine(20)); }); await pN.waitForTimeout(50);
        await pN.evaluate(() => window.__ghost.app.term.focus());
        const at = () => pN.evaluate(() => { const { app } = window.__ghost, b = app.term.buffer.active; return [b.viewportY, app.term.rows, app.inputBuffer]; });
        const seen = [];
        for (const k of ['PageDown', 'PageDown', 'PageUp']) { await pN.keyboard.press(k); await pN.waitForTimeout(30); seen.push(await at()); }
        const rows = seen[0][1] - 1;
        if (JSON.stringify(seen.map((x) => x[0])) !== JSON.stringify([20 + rows, 20 + 2 * rows, 20 + rows]) || seen.some((x) => x[2])) fails.push('Page Down, Page Down, Page Up: ' + JSON.stringify(seen));
      }
      await pN.context().close();
      report(`v5.0 L-20: the first screen${phone ? ' on a phone' : ''}: a new learner is told where to start${phone ? ', and no keyboard opens' : ', can type at once, reads on with Page Down'}; copied marks and a bare track name work, a wrong \`start\` shows an example`, fails);
    }
    report('v5.0 E34: a browser that does not save says so once, and `exit` then does not promise anything', await pT.evaluate(async () => {
      const f = window.__f, { app, PromoStore } = window.__ghost, fails = [], set = Storage.prototype.setItem, SAID = 'This browser could not save your progress.', wait = () => new Promise((r) => setTimeout(r, 900));
      f.fresh(); PromoStore.app = app;
      if ((await f.start('cpp')).includes(SAID)) fails.push('said although it saves');
      Storage.prototype.setItem = function () { throw new Error('full'); };
      try {
        const out = await f.send('\r') + await f.send('\r') + await f.send('back\r') + await f.out(wait);
        if (out.split(SAID).length !== 2) fails.push('said ' + (out.split(SAID).length - 1) + ' times: ' + out.slice(-600));
        const bye = await f.send('exit\r');
        if (bye.includes('Your progress is kept') || !bye.includes('Exiting track.')) fails.push('exit: ' + bye);
      } finally { Storage.prototype.setItem = set; }
      f.fresh(); Object.keys(PromoStore.failed).forEach((k) => { PromoStore.failed[k] = false; });
      return fails;
    }));
    report('v5.0 L-48: Python item 10 with jsDelivr dead: lines that Python cannot read, and that only look like the answer, get the coach text and end nothing; the good spellings pass', await pT.evaluate(async () => {
      const f = window.__f, { app, BegLog } = window.__ghost, fails = [];
      const put = async (t) => f.out(async () => { app._replaceBuffer(t); await app.doSubmit(); });
      const open = async () => { f.fresh(); f.upTo(9, 'python'); await f.start('python'); for (let i = 0; i < 4 && f.at() !== 'item 10'; i++) await f.send('\r'); f.eq(fails, 'place', f.at(), 'item 10'); };
      await open();
      for (const [typed, want] of [['tire_brand = \'Apex"', 'starts with one kind of quote mark'], ['tire_brand = "Apex\'', 'starts with one kind of quote mark'], ["tire_brand =\n'Apex'", 'Keep the whole instruction on one line'], ["tire_brand\n= 'Apex'", 'Keep the whole instruction on one line'],
        ["tire_brand = 'Apex';;", 'Something stands after the text'], ["tire_brand = 'Apex'; ;", 'Something stands after the text']]) {
        f.has(fails, typed, await put(typed), 'Not quite.', want);
        f.eq(fails, typed + ' ends nothing', [f.at(), BegLog.get('python').d.includes(10)], ['item 10', false]);
      }
      for (const typed of ["tire_brand = 'Apex'", 'tire_brand = "Apex"', "tire_brand='Apex';", "  tire_brand  =  'Apex'  "]) {
        if (f.at() !== 'item 10') await open();
        f.has(fails, typed, await put(typed), 'Correct.');
        f.eq(fails, typed + ' is done', BegLog.get('python').d.includes(10), true);
      }
      return fails;
    }));
    report('v5.0 L-18, 4.1, E19: SQL as shipped: a drawn table has no line numbers and code has them, and is read row by row; `SHOW` in a gap is an answer before the first miss, and the command after it; the prompt says `answer> `; `schema` lists the real tables and changes nothing; item 10 is graded by the real engine, with its texts', await pT.evaluate(async () => {
      const f = window.__f, { app, BegLog } = window.__ghost, fails = [];
      const open = async (n) => { f.fresh(); f.upTo(n - 1, 'sql'); await f.start('sql'); for (let i = 0; i < 4 && f.at() !== 'item ' + n; i++) await f.send('\r'); f.eq(fails, 'place', f.at(), 'item ' + n); };
      const raw = async () => { await new Promise((r) => app.term.write('', r)); const b = app.term.buffer.active, out = []; for (let i = 0; i < b.length; i++) out.push(b.getLine(i).translateToString(true)); return out; };
      await open(7);
      const seven = await raw();
      if (!seven.some((l) => /^\s+Wrench \| 8\s+\| B$/.test(l)) || seven.some((l) => /^\s*\d+[ |]+(Wrench|name +\|)/.test(l))) fails.push('the table of item 7: ' + seven.join('\n'));
      const q = seven.findIndex((l) => /^\s+SELECT name FROM tools$/.test(l));
      if (q < 0 || seven[q - 1].trim() || !document.querySelector('.gq-code li.below')) fails.push('no space between the table and the query');
      if (!seven.some((l) => l.includes('answer> '))) fails.push('no `answer> `: ' + seven.slice(-4).join('\n'));
      await open(6);
      if (!(await raw()).some((l) => /^\s*2 .*SELECT phone FORM/.test(l))) fails.push('item 6 has no line numbers');
      f.has(fails, 'schema', await f.send('schema\r'), 'mechanics', 'specialty', 'work_orders');
      f.has(fails, 'help', await f.send('help\r'), 'schema The tables of the garage');
      await open(1);
      f.has(fails, 'item 1, read aloud', f.said.join(' '), 'name | price | shelf. Jack | 20 | A. Wrench | 8 | B. Lamp');
      await open(7);
      f.has(fails, 'item 7, read aloud', f.said.join(' '), 'Lamp | 20 | B. SELECT name FROM tools WHERE price = 20;');
      await open(4);
      await f.send('SHOW\r'); f.has(fails, 'SHOW in gap 1', await f.send('FROM\r'), 'Not quite.', 'SQL has its own word for it');
      f.has(fails, 'show after one miss', await f.send('show\r'), 'One more try first.');
      await f.send('GET\r'); await f.send('FROM\r');
      f.has(fails, 'show after two misses', await f.send('show\r'), 'SELECT status FROM work_orders;');
      await open(6);
      f.eq(fails, 'after schema', [f.at(), BegLog.get('sql').d.includes(6)], ['item 6', false]);
      await open(10);
      const put = async (t) => f.out(async () => { app._replaceBuffer(t); await app.doSubmit(); });
      for (const [typed, want] of [['SELECT * FROM vehicles;', 'The star brings every column.'], ['SELECT model FORM vehicles;', 'Look at the word between the column and the table'],
        ['SELECT model FROM vehicles WHERE year = 1998;', 'This task has no test'], ['SELECT vehicles FROM model;', 'The two names have changed places.'], ['SELECT model FROM vehicles; SELECT 1;', 'What comes after the first ;'],
        ['SELECT model make FROM vehicles;', 'Two names stand after SELECT.'], ['SELECT model AS make FROM vehicles;', 'Two names stand after SELECT.'], ['SELECT model vehicles FROM vehicles;', 'Two names stand after SELECT.']]) {
        f.has(fails, typed, await put(typed), 'Not quite.', want);
        f.eq(fails, typed + ' ends nothing', [f.at(), BegLog.get('sql').d.includes(10)], ['item 10', false]);
      }
      for (const typed of ['SELECT model FROM vehicles;', 'select model from vehicles', 'SELECT model\nFROM vehicles;', 'SELECT model FROM vehicles ORDER BY model;', 'SELECT v.model FROM vehicles v;', 'SELECT "model" FROM vehicles;', 'SELECT (Model) FROM vehicles']) {
        if (f.at() !== 'item 10') await open(10);
        f.has(fails, typed, await put(typed), 'Correct.');
        f.eq(fails, typed + ' is done', BegLog.get('sql').d.includes(10), true);
      }
      return fails;
    }));
    report('v5.0 L-18, L-48: JavaScript as shipped, right after SQL in the same page: code has line numbers again and the prompt says `output> `; item 10 in the real worker: a line without const or let does not end it, nor does it spoil the good line after it', await pT.evaluate(async () => {
      const f = window.__f, { app, BegLog } = window.__ghost, fails = [];
      const raw = async () => { await new Promise((r) => app.term.write('', r)); const b = app.term.buffer.active, out = []; for (let i = 0; i < b.length; i++) out.push(b.getLine(i).translateToString(true)); return out; };
      const to = async (t, n) => { await f.start(t); for (let i = 0; i < 4 && f.at() !== 'item ' + n; i++) await f.send('\r'); f.eq(fails, 'place in ' + t, f.at(), 'item ' + n); };
      f.fresh(); f.upTo(6, 'sql'); f.upTo(7, 'javascript');
      await to('sql', 7); f.eq(fails, 'the prompt in SQL', app.prompt, 'answer> ');
      await to('javascript', 8); f.eq(fails, 'the prompt in JavaScript', app.prompt, 'output> ');
      if (!(await raw()).some((l) => /^\s*4 +console\.log\(cars\)$/.test(l)) || document.querySelectorAll('.gq-code li.n').length !== 4 || document.querySelector('.gq-code li.below')) fails.push('item 8 has no line numbers');
      f.has(fails, 'quote marks around the output', await f.out(async () => { app._replaceBuffer("'6'"); await app.doSubmit(); }), 'only the text inside is printed');
      const put = async (t) => f.out(async () => { app._replaceBuffer(t); await app.doSubmit(); });
      f.fresh(); f.upTo(2, 'javascript'); await to('javascript', 3);
      await put('show'); f.has(fails, 'show in gap 1', await put(')'), 'Not quite.', 'JavaScript has another word for it.');
      const open = async () => { f.fresh(); f.upTo(9, 'javascript'); await to('javascript', 10); };
      await open();
      for (const [typed, want] of [["tire_brand = 'Apex'", 'Which word goes in front?'], ["globalThis.tire_brand = 'Apex'", 'Not quite.'], ['const tire_brand = Apex', 'JavaScript takes that word for the name of a box'],
        ["const tire_brand = 'apex'", 'the capital included'], ["Const tire_brand = 'Apex'", 'Write the first word in small letters'], ["const tire_brand = 'Apex'\nprint(tire_brand)", 'Send only that line']]) {
        f.has(fails, typed, await put(typed), 'Not quite.', want);
        f.eq(fails, typed + ' ends nothing', [f.at(), BegLog.get('javascript').d.includes(10)], ['item 10', false]);
      }
      for (const typed of ["const tire_brand = 'Apex'", 'let tire_brand = "Apex";', "var tire_brand = 'Apex'", "\nconst tire_brand='Apex'\n"]) {
        if (f.at() !== 'item 10') await open();
        f.has(fails, typed, await put(typed), 'Correct.');
        f.eq(fails, typed + ' is done', BegLog.get('javascript').d.includes(10), true);
        f.eq(fails, 'the other tiers after ' + typed, ['cpp', 'python', 'sql'].map((t) => BegLog.get(t).d.length), [0, 0, 0]);
      }
      return fails;
    }));
    report('v5.0 L-45: the exams as shipped, ' + ready.join(' and ') + ' in one browser: 12 of 12 opens that track alone, 0 of 12 names its own groups; no `why` on the way; a tier left half way keeps its place', await pT.evaluate(async (ready) => {
      const f = window.__f, { app, BegLog, begState, QUESTIONS } = window.__ghost, fails = [], tiers = window.BEGINNER_BUNDLE.tracks;
      const one = (s) => s.replace(/\s+/g, ' ').trim(), states = () => ready.map((t) => begState(app.state, t));
      f.fresh();
      for (const [k, t] of ready.entries()) {                 // each to another item, in turn
        f.before(t); await f.start(t);
        for (let i = 0; i < 40 && app._beg && f.at() !== 'item ' + (3 + k % 5); i++) await f.solve();
      }
      const place = {};
      for (const [k, t] of ready.entries()) { f.before(t); await f.start(t); place[t] = f.at(); f.eq(fails, 'back in ' + t, [place[t], BegLog.get(t).d.length], ['item ' + (3 + k % 5), 2 + k % 5]); }
      for (const t of ready) {
        const whys = tiers[t].exam.map((x) => one(x.why)), quiet = (out) => whys.filter((w) => out.includes(w)).forEach((w) => fails.push(t + ' shows a why: ' + w));
        f.before(t); await f.exam(1, t);
        const ids = app._beg.path.map((x) => x.item.id);
        if (new Set(ids).size !== 12 || !ids.every((id) => tiers[t].exam.some((x) => x.id === id))) fails.push(t + ': its questions are ' + ids);
        let out = await f.out(() => f.answers('x'.repeat(12)));
        quiet(out); f.has(fails, t + ', all wrong', out, '0 of 12 right.', ...tiers[t].groups.map((g) => g.label + ':'));
        f.eq(fails, t + ' is not open', states()[ready.indexOf(t)] === 'tested', false);
        await f.start(t); f.eq(fails, t + ' after a failed exam', f.at(), place[t]);
      }
      for (const [k, t] of ready.entries()) {
        f.before(t);
        for (let n = 0; n < 4; n++) {                         // four draws, all right
          await f.exam(1, t); const out = await f.out(() => f.answers('o'.repeat(12)));
          f.has(fails, t + ', all right', out, '12 of 12 right. You passed.');
        }
        f.eq(fails, 'open after ' + t, states().map((s) => s === 'tested'), ready.map((_, i) => i <= k));
        await f.start(t); f.eq(fails, 'the core of ' + t, app.currentQ && app.currentQ.id, QUESTIONS[t].introductory[0].id);
      }
      return fails;
    }, ready));
    report('v5.0 L-18, L-48: Rust and CUDA as shipped, one after the other in one page: CUDA stays shut until C++ is far enough; `{}`, `__global__` and `<<<6, 256>>>` stand in the terminal and the panel letter by letter; a typed CUDA question asks for an answer, not for a screen; item 10 of each coaches, takes only its own language, and opens its own core', await pT.evaluate(async () => {
      const f = window.__f, { app, BegLog, QUESTIONS } = window.__ghost, fails = [], tiers = window.BEGINNER_BUNDLE.tracks;
      const raw = async () => { await new Promise((r) => app.term.write('', r)); const b = app.term.buffer.active, out = []; for (let i = 0; i < b.length; i++) out.push(b.getLine(i).translateToString(true)); return out; };
      const to = async (t, n) => { f.before(t); await f.start(t); for (let i = 0; i < 4 && f.at() !== 'item ' + n; i++) await f.send('\r'); f.eq(fails, 'place in ' + t, f.at(), 'item ' + n); };
      const put = async (t) => f.out(async () => { app._replaceBuffer(t); await app.doSubmit(); });
      f.fresh();
      f.has(fails, 'a new learner', await f.start('cuda'), 'CUDA unlocks after C++ Intermediate');
      f.eq(fails, 'a new learner stays outside', [f.at(), BegLog.any()], ['IDLE', false]);
      for (const [t, n] of [['rust', 5], ['cuda', 5], ['rust', 7], ['cuda', 8], ['cuda', 9]]) {
        app.term.reset(); f.upTo(n - 1, t); await to(t, n);
        const code = tiers[t].items[n - 1].code.map((c) => c.replace(/\[\[(\d)\]\]/g, '__$1__')), lines = await raw(), flat = (s) => s.replace(/\s+/g, ' ').trim();
        for (const c of code) if (!lines.some((l) => flat(l).endsWith(flat(c)))) fails.push(t + ' item ' + n + ', terminal: ' + c + ' in ' + lines.filter(Boolean).slice(-12).join('\n'));
        const panel = document.querySelector('.q-card.beginner');
        for (const c of code) if (!panel || !panel.textContent.includes(c.trim())) fails.push(t + ' item ' + n + ', panel: ' + c + ' in ' + (panel && panel.textContent));
      }
      const page = tiers.cuda.pages.findIndex((x) => x.id === 'cuda_beg_r3');
      f.fresh(); f.before('cuda'); f.upTo(tiers.cuda.pages[page].before - 1, 'cuda');
      const shown = await f.start('cuda');
      f.eq(fails, 'the page on launches', f.at(), 'page ' + (page + 1));
      f.has(fails, 'the page on launches', shown, 'wash<<<4, 128>>>(out, n);', '<<< open: the size follows', '>>> close');
      for (const [t, n, ask, prompt] of [['cuda', 6, 'Type your answer, with nothing around it, then press Enter.', 'answer> '], ['rust', 8, 'Type what the screen shows, with nothing around it, then press Enter.', 'output> ']]) {
        f.upTo(n - 1, t); await to(t, n);                      // a CUDA question prints nothing
        const card = document.querySelector('.q-card.beginner');
        f.eq(fails, 'the prompt of ' + t + ' item ' + n, app.prompt, prompt);
        if (!card || !card.textContent.includes(ask)) fails.push(t + ' item ' + n + ', panel: ' + (card && card.textContent));
      }
      f.has(fails, 'quote marks in CUDA', (f.upTo(5, 'cuda'), await to('cuda', 6), await f.send('"512"\r')), 'Leave out the quote marks: type only what stands inside them.');
      const RUST = 'let spare_count = 8;', CUDA = '__global__ void reset(int* data) {}', nl = '\n';
      const nine = (t) => { BegLog.clear(); f.upTo(t === 'cuda' ? 10 : 9, 'rust'); f.upTo(9, 'cuda'); };      // Rust first, then CUDA
      f.fresh();
      for (const [t, wrong, right] of [
        ['rust', [[CUDA, 'Not quite.'], ['spare_count = 8;', 'Which small word makes a new box?'], ["let spare_count = 8';", 'it needs no quote marks'], ['let spare_count = 8', 'One mark is missing at the very end.']], ['let' + nl + '  spare_count = 8;', RUST]],
        ['cuda', [[RUST, 'Not quite.'], ['_global_ void reset(int* data) {}', 'Count the underscores.'], ['reset<<<1, 1>>>(data);', 'This task asks you to write the kernel itself.'], ['__global__ void reset(int data) {}', 'the pointer needs its *']], ['__global__ void reset(int* data)' + nl + '{' + nl + '}', CUDA]]]) {
        nine(t); await to(t, 10);
        for (const [typed, want] of wrong) {
          f.has(fails, t + ': ' + typed, await put(typed), 'Not quite.', want);
          f.eq(fails, t + ': ' + typed + ' ends nothing', [f.at(), BegLog.get(t).d.length], ['item 10', 9]);
        }
        for (const typed of right) {
          if (f.at() !== 'item 10') { nine(t); await to(t, 10); }
          f.has(fails, t + ': ' + typed, await put(typed), 'Correct.');
        }
        await f.send('\r');
        f.eq(fails, t + ' is done and opens its core', [BegLog.get('rust').d.length, BegLog.get('cuda').d.length, app.currentQ && app.currentQ.id], [10, t === 'rust' ? 9 : 10, QUESTIONS[t].introductory[0].id]);
      }
      return fails;
    }));
    report('v5.0 L-18, L-48: HIP as shipped: shut until CUDA is far enough; page 1 names the way past, page 3 shows the launch and says which GPU has waves of 64; `temps[__2__]` and `<<<2, 64>>>` stand in the terminal and the panel; numbers are asked for as an answer; item 10 coaches and opens the HIP core', await pT.evaluate(async () => {
      const f = window.__f, { app, BegLog, QUESTIONS } = window.__ghost, fails = [], hip = window.BEGINNER_BUNDLE.tracks.hip, nl = '\n';
      const raw = async () => { await new Promise((r) => app.term.write('', r)); const b = app.term.buffer.active, out = []; for (let i = 0; i < b.length; i++) out.push(b.getLine(i).translateToString(true)); return out; };
      const to = async (n) => { BegLog.clear(); f.upTo(n - 1, 'hip'); f.before('hip'); app.term.reset(); await f.start('hip'); for (let i = 0; i < 4 && f.at() !== 'item ' + n; i++) await f.send('\r'); f.eq(fails, 'place', f.at(), 'item ' + n); };
      const put = async (t) => f.out(async () => { app._replaceBuffer(t); await app.doSubmit(); });
      f.fresh();
      f.has(fails, 'a new learner', await f.start('hip'), 'HIP unlocks after CUDA Intermediate');
      f.eq(fails, 'a new learner stays outside', [f.at(), BegLog.any()], ['IDLE', false]);
      for (const [page, ...words] of [['hip_beg_r1', 'Been through CUDA?', 'start hip beginner exam', '__global__ void nap() {}'],
        ['hip_beg_r3', 'cool<<<3, 192>>>(temps, n);', '>>> three signs again', 'On the GPU of this track, a wave has 64']]) {
        const k = hip.pages.findIndex((x) => x.id === page);
        f.fresh(); f.before('hip'); f.upTo(hip.pages[k].before - 1, 'hip');
        let shown = await f.start('hip'); if (k === 0 && f.at() !== 'page 1') shown += await f.send('\r');
        f.eq(fails, page, f.at(), 'page ' + (k + 1));
        f.has(fails, page, shown, ...words);
      }
      for (const n of [4, 6, 7, 8]) {
        await to(n);
        const lines = await raw(), flat = (x) => x.replace(/\s+/g, ' ').trim(), panel = document.querySelector('.q-card.beginner');
        for (const c of hip.items[n - 1].code.map((x) => x.replace(/\[\[(\d)\]\]/g, '__$1__'))) {
          if (!lines.some((l) => flat(l).endsWith(flat(c)))) fails.push('item ' + n + ', terminal: ' + c);
          if (!panel || !panel.textContent.includes(c.trim())) fails.push('item ' + n + ', panel: ' + c + ' in ' + (panel && panel.textContent));
        }
      }
      for (const n of [3, 5, 9]) {
        await to(n);
        f.eq(fails, 'the prompt of item ' + n, app.prompt, 'answer> ');
        const card = document.querySelector('.q-card.beginner');
        if (!card || !card.textContent.includes('Type your answer, with nothing around it, then press Enter.')) fails.push('item ' + n + ', panel: ' + (card && card.textContent));
      }
      f.has(fails, 'waves of 32', await f.send('8\r'), 'some other AMD GPUs have those');
      for (const [typed, want] of [['__global__ void reset(int* data) {}', 'Check the name of the kernel.'], ['_global_ void park(int* slots) {}', 'Count the underscores.'], ['park<<<1, 1>>>(slots);', 'write the kernel itself.'], ['__global__ void park(int slots) {}', 'the pointer needs its *']]) {
        if (f.at() !== 'item 10') await to(10);
        f.has(fails, typed, await put(typed), 'Not quite.', want);
        f.eq(fails, typed + ' ends nothing', [f.at(), BegLog.get('hip').d.length], ['item 10', 9]);
      }
      f.has(fails, 'the key on three lines', await put('__global__ void park(int* slots)' + nl + '{' + nl + '}'), 'Correct.');
      await f.send('\r');
      f.eq(fails, 'the tier is done and opens its core', [BegLog.get('hip').d.length, app.currentQ && app.currentQ.id], [10, QUESTIONS.hip.introductory[0].id]);
      return fails;
    }));
    await pT.context().close();
    Object.assign(net, { real: false, bundle: true, page: open, cdn: true });
  }

  report('v5.0 beginner flow: no page errors; `_beg` and `_practice` never both set', fErrors);
  await p.context().close();
}

// v5.0 E80, E83, E84, E101: beginner-bundle.js holds the tiers and the question index of the books,
// and the first prompt never waits for it. As shipped, all seven tiers are open and a new learner's
// `start sql` leads into one. The rollback build ("open": []) says nothing about them and serves the
// core question, as v4.5 did, with or without that file.
{
  const shipped = JSON.parse(fs.readFileSync(new URL('../src/content/beginner/index.json', import.meta.url), 'utf8')).open;
  const built = await (await fetch(pageUrl)).text();
  for (const rollback of [false, true]) for (const blocked of [false, true]) {
    const fails = [];
    const ctxB = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    if (rollback) await ctxB.route((u) => u.href === pageUrl, (r) => r.fulfill({ contentType: 'text/html', body: openBeginner(built, []) }));
    const pB = await ctxB.newPage();
    const requests = [];
    pB.on('request', (r) => { if (r.url().includes('beginner-bundle.js')) requests.push(new URL(r.url()).search); });
    pB.on('pageerror', (e) => fails.push('pageerror: ' + e.message));
    if (blocked) await pB.route('**/beginner-bundle.js*', (route) => route.abort());
    await pB.goto(pageUrl, { waitUntil: 'domcontentloaded' });
    await pB.waitForFunction(() => window.__ghost && window.__ghost.app && window.__ghost.app.sql.ready, { timeout: 20000 });
    if (!blocked) await pB.waitForFunction(() => window.BEGINNER_BUNDLE, { timeout: 10000 }).catch(() => fails.push('BEGINNER_BUNDLE did not load'));
    const r = await pB.evaluate(async () => {
      const { app, QUESTIONS, BEG_TRACKS } = window.__ghost;
      app.inputBuffer = 'start sql';
      await app._onEnter();
      const t0 = Date.now();
      while (app._busy && Date.now() - t0 < 10000) await new Promise((x) => setTimeout(x, 50));
      await new Promise((x) => app.term.write('', x));
      const buf = app.term.buffer.active;
      let text = '';
      for (let i = 0; i < buf.length; i++) text += (buf.getLine(i).isWrapped ? '' : ' ') + buf.getLine(i).translateToString(true);
      const b = window.BEGINNER_BUNDLE;
      const cpp = b && b.books && b.books.cpp;
      const ids = cpp ? cpp.sections.map((s) => s[0]) : [];
      const core = Object.values(QUESTIONS.cpp).flat().map((q) => q.id);
      return { open: BEG_TRACKS, mode: app.mode, q: app.currentQ && (app.currentQ.beg || app.currentQ.id), bundle: !!b, tiers: b ? Object.keys(b.tracks).length : 0,
        index: ids.length, homeless: cpp ? core.filter((q) => !ids.includes(cpp.of[q])) : [], stored: localStorage.getItem('ghost.beg.v1'),
        text: text.replace(/\s+/g, ' '), seen: /absolute beginner/i.test(document.body.innerText + text) };
    });
    if (JSON.stringify(r.open) !== JSON.stringify(rollback ? [] : shipped)) fails.push('BEG_TRACKS ' + JSON.stringify(r.open));
    if (rollback) {
      if (r.q !== 'sql_intro_01') fails.push('`start sql` did not serve sql_intro_01: ' + r.q);
      if (r.seen) fails.push('the page names Absolute Beginner while BEG_TRACKS is empty');
    } else if (!r.seen) fails.push('the page does not name Absolute Beginner');
    else if (blocked) {
      if (r.mode !== 'IDLE' || r.q) fails.push('without its lessons the tier must not open: ' + r.mode + ' ' + r.q);
      if (!r.text.includes('The beginner lessons did not load. Check the connection and type `start sql` again.')) fails.push('no word on the missing lessons: ' + r.text.slice(-300));
    } else if (r.q !== 'page' || !r.text.includes('Know the basics already? Type `exam`') || !r.text.includes('Press Enter to start.')) fails.push('`start sql` did not open the tier: ' + r.q + ' ' + r.text.slice(-300));
    if (r.stored !== null) fails.push('something was stored: ' + r.stored);
    if (requests.length < 1 || (rollback || !blocked) && requests.length !== 1 || requests.some((x) => !/^\?v=[0-9a-f]{12}(&|$)/.test(x))) fails.push('expected one hashed request: ' + JSON.stringify(requests));
    if (r.bundle === blocked) fails.push('bundle present: ' + r.bundle);
    if (!blocked && (r.index !== 60 || r.homeless.length)) fails.push('question index: ' + r.index + ' sections, without one: ' + r.homeless.join(' '));
    if (!blocked && r.tiers !== 7) fails.push('tiers in the bundle: ' + r.tiers);
    await ctxB.close();
    report((rollback ? 'rollback build ("open": []), beginner bundle ' : 'beginner bundle ') + (blocked ? 'blocked: the prompt works, `start sql` ' + (rollback ? 'serves its core question' : 'says what is missing and changes nothing')
      : 'loads once, hashed, with seven tiers and a section for each C++ question; `start sql` ' + (rollback ? 'serves its core question and no tier is named' : 'opens the beginner tier')), fails);
  }
}

// ------------------------------------------------ rows of the v5.0 pre-release test
await pageRows({ browser, pageUrl, report });

await browser.close();
if (waitingAll.length) console.log('\nRows that ran in part, waiting on a bank (' + waitingAll.length + '): ' + waitingAll.join('; '));
if (failed) {
  console.log('\n' + failed + ' failure(s)');
  process.exit(1);
}
console.log('\nALL ENGINE REGRESSION CHECKS GREEN');
