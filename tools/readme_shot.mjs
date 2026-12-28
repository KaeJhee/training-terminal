/**
 * README screenshots: the first screen of a fresh visit at a given viewport, or what one typed line shows.
 *
 * Dev-only; not part of the build. Needs a served copy of the site and
 * Playwright with Chromium (the same PLAYWRIGHT_MODULE the browser tests use):
 *
 *   python3 -m http.server 8765 --bind 127.0.0.1
 *   PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/readme_shot.mjs http://127.0.0.1:8765/ docs/screenshots/first-screen.png 1440 900
 *   PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/readme_shot.mjs http://127.0.0.1:8765/ docs/screenshots/mobile.png 390 844
 *   … docs/screenshots/beginner.png 1280 800 "start python"
 *   … docs/screenshots/book.png 1280 800 "book python 1.4"
 *
 * Width and height default to 1440 x 900. A fifth argument is typed at the
 * prompt, with Enter, before the shot. The shot waits until the app,
 * the content bundle and the SQL engine are up and the boot overlay has
 * closed (it hard-stops at 2.8 s), then settles briefly for the panel
 * fade-in. Exits 1 if the page threw an error.
 */
import path from 'path';
import { pathToFileURL } from 'url';

const [url, out, w = '1440', h = '900', line = ''] = process.argv.slice(2);
if (!url || !out) {
  console.error('usage: PLAYWRIGHT_MODULE=... node tools/readme_shot.mjs <url> <out.png> [width] [height] [line to type]');
  process.exit(2);
}
const modPath = process.env.PLAYWRIGHT_MODULE || 'playwright';
const pw = await import(path.isAbsolute(modPath) ? pathToFileURL(modPath).href : modPath);
const chromium = (pw.chromium) || (pw.default && pw.default.chromium);
if (!chromium) { console.error('playwright chromium export not found'); process.exit(1); }

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
const errs = [];
page.on('pageerror', (e) => errs.push(String(e)));
await page.goto(url);
await page.waitForFunction(() => {
  const g = window.__ghost;
  const overlay = document.getElementById('boot-overlay');
  return g && g.app && window.CONTENT_BUNDLE && g.app.sql.ready && (!overlay || overlay.hidden);
}, null, { timeout: 30000 });
await page.waitForTimeout(800);
if (line) {
  await page.keyboard.type(line);
  await page.keyboard.press('Enter');
  if (/^(book|glossary$)/.test(line)) await page.waitForFunction(() => document.querySelector('#reader h1, #reader h2'), null, { timeout: 30000 });
  await page.waitForFunction(() => !window.__ghost.app._busy, null, { timeout: 60000 });
  await page.waitForTimeout(2500);
}
// The cursor stands still for the picture, and no notice covers the page.
await page.evaluate(() => { window.__ghost.app.term.options.cursorBlink = false; document.getElementById('achv-toast').hidden = true; });
await page.waitForTimeout(200);
await page.screenshot({ path: out });
await browser.close();
console.log('errors:', errs.length ? errs : 'none');
console.log('ok', out, `${w}x${h}`);
if (errs.length) process.exit(1);
