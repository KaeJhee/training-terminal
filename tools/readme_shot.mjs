/**
 * README screenshots: the first screen of a fresh visit, at a given viewport.
 *
 * Dev-only; not part of the build. Needs a served copy of the site and
 * Playwright with Chromium (the same PLAYWRIGHT_MODULE the browser tests use):
 *
 *   python3 -m http.server 8765 --bind 127.0.0.1
 *   PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/readme_shot.mjs http://127.0.0.1:8765/ docs/screenshots/first-screen.png 1440 900
 *   PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/readme_shot.mjs http://127.0.0.1:8765/ docs/screenshots/mobile.png 390 844
 *
 * Width and height default to 1440 x 900. The page is given 4.5 s to finish
 * its boot animation before the shot. Exits 1 if the page threw an error.
 */
import path from 'path';
import { pathToFileURL } from 'url';

const [url, out, w = '1440', h = '900'] = process.argv.slice(2);
if (!url || !out) {
  console.error('usage: PLAYWRIGHT_MODULE=... node tools/readme_shot.mjs <url> <out.png> [width] [height]');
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
await page.waitForTimeout(4500);
await page.screenshot({ path: out });
await browser.close();
console.log('errors:', errs.length ? errs : 'none');
console.log('ok', out, `${w}x${h}`);
if (errs.length) process.exit(1);
