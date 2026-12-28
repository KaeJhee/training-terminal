/**
 * og.png: the 1200x630 social card.
 *
 * Fills progress across all seven tracks, clears the last item of C++
 * Intermediate (the promotion to Experienced that also opens CUDA) and takes
 * the screenshot. Motion is off, and the terminal is cleared before the
 * submit, so the answer key is never echoed into the image.
 *
 * Dev-only; not part of the build. Needs a served copy of the site and
 * Playwright with Chromium (the same PLAYWRIGHT_MODULE the browser tests use):
 *
 *   python3 -m http.server 8765 --bind 127.0.0.1
 *   PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/og_shot.mjs http://127.0.0.1:8765/ og.png
 *
 * Optional third and fourth arguments pick another track and tier to clear
 * (defaults: cpp intermediate). The track must be one whose answer key the
 * script knows how to submit (sql, cpp, cuda, hip) and the tier one of the five;
 * anything else prints usage and exits 2. Prints page errors (expect "none")
 * and the start of the page text so the shot can be checked without opening
 * it. Exits 1 if the page threw an error or no promotion shows on screen.
 */
import path from 'path';
import { pathToFileURL } from 'url';
import { begSeed } from '../tests/lib/beg_seed.mjs';

// Tracks whose answer key field the submit step below knows: SQL keys are
// expected_query, C++ / CUDA / HIP keys are assertion.structure.
const KEY_TRACKS = ['sql', 'cpp', 'cuda', 'hip'];
const TIERS = ['introductory', 'amateur', 'intermediate', 'experienced', 'master'];
const [url, out, track = 'cpp', fromTier = 'intermediate'] = process.argv.slice(2);
if (!url || !out || !KEY_TRACKS.includes(track) || !TIERS.includes(fromTier)) {
  console.error('usage: PLAYWRIGHT_MODULE=... node tools/og_shot.mjs <url> <out.png> [track] [tier]');
  console.error(`  track: ${KEY_TRACKS.join(' | ')} (default cpp)`);
  console.error(`  tier:  ${TIERS.join(' | ')} (default intermediate)`);
  process.exit(2);
}
const modPath = process.env.PLAYWRIGHT_MODULE || 'playwright';
const pw = await import(path.isAbsolute(modPath) ? pathToFileURL(modPath).href : modPath);
const chromium = (pw.chromium) || (pw.default && pw.default.chromium);
if (!chromium) { console.error('playwright chromium export not found'); process.exit(1); }

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await ctx.addInitScript(begSeed);   // the picture is of core questions: every beginner tier counts as tested out (E50)
await ctx.addInitScript(() => {
  localStorage.setItem('ghost.motion', 'off');
  localStorage.setItem('ghost.theme', 'ghost');
  sessionStorage.setItem('ghost.booted', '1');
});
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(String(e)));
await page.goto(url);
await page.waitForFunction(() => window.__ghost && window.__ghost.app && window.__ghost.app.sql.ready && window.CONTENT_BUNDLE);
await page.evaluate(async ([track, fromTier]) => {
  const { QUESTIONS, app, PromoLog } = window.__ghost;
  const fill = (t, spec) => {
    for (const [tier, n] of Object.entries(spec)) QUESTIONS[t][tier].slice(0, n).forEach((q) => app.state.markComplete(t, q.id));
  };
  // Background progress on the other tracks (never the chosen one, so its
  // tiers start empty), C++ through Intermediate when CUDA or HIP is chosen,
  // and CUDA through Intermediate for HIP: each opens only after that.
  const base = {
    sql: { introductory: 10, amateur: 10, intermediate: 6 },
    python: { introductory: 10, amateur: 7 },
    javascript: { introductory: 10, amateur: 4 },
    rust: { introductory: 10, amateur: 3 },
  };
  const open = { introductory: 10, amateur: 10, intermediate: 10 };
  if (track === 'cuda' || track === 'hip') base.cpp = open;
  if (track === 'hip') base.cuda = open;
  for (const [t, spec] of Object.entries(base)) if (t !== track) fill(t, spec);
  // Every tier before fromTier complete, and nine of fromTier's ten.
  const order = ['introductory', 'amateur', 'intermediate', 'experienced', 'master'];
  const spec = {};
  for (const ti of order) { if (ti === fromTier) { spec[ti] = 9; break; } spec[ti] = 10; }
  fill(track, spec);
  // A promotion record with one retry and one hint, so the card shows all three marks.
  QUESTIONS[track][fromTier].forEach((q, i) => {
    if (i === 9) return;
    if (i === 3) PromoLog.grade(track, fromTier, q.id, false);
    if (i === 6) PromoLog.hint(track, fromTier, q.id);
    PromoLog.grade(track, fromTier, q.id, true);
  });
  window.__ghost.Achievements.reconcile(app.state);
  await app._runBusy('', (s) => app.cmdStart(track, s));
  while (app._busy) await new Promise((r) => setTimeout(r, 20));
  app.term.clear();
  // Submit the tenth item's key: the promotion fires and the key is not on screen.
  const q = app.currentQ;
  const a = q.expected_query || (q.assertion && q.assertion.structure);
  app.inputBuffer = a;
  app.cursorPos = a.length;
  await app.doSubmit();
}, [track, fromTier]);
await page.waitForTimeout(1500);
await page.evaluate(() => { const t = document.getElementById('achv-toast'); if (t) t.hidden = true; window.__ghost.app.term.options.cursorBlink = false; });
await page.waitForTimeout(100);
await page.screenshot({ path: out });
const text = await page.evaluate(() => document.body.innerText);
console.log('errors:', errs.length ? errs : 'none');
console.log(text.slice(0, 2500));
await browser.close();
if (errs.length) process.exit(1);
// The card must show the promotion; otherwise the shot is of a plain answer.
if (!/PROMOTED|UNLOCKED/.test(text)) {
  console.error('no PROMOTED or UNLOCKED line on screen: the submit did not promote');
  process.exit(1);
}
