/**
 * Absolute Beginner in the browser tests (docs/v5/ENGINEERING.md E92).
 *
 *   begSeed        an init script for a browser context: every track counts as tested
 *                  out, so a test about core questions meets no beginner tier. It
 *                  writes ghost.beg.v1 only when the key is absent, and leaves
 *                  window.__begSeed(on = true) behind: call it after a reset, or with
 *                  `false` to have no beginner progress at all (a new learner; also
 *                  `share` prints a GT1 code and `export` has no `beginner` field)
 *   openBeginner   the built page with the tier switched on for exactly these tracks,
 *                  whatever index.json has in `open`; serve it through page.route
 *   fixtureBundle  beginner-bundle.js with the C++ fixture tier in it (needs Python,
 *                  as build.py does); serve it through page.route
 *
 *   await context.addInitScript(begSeed);
 *   await context.route(pageUrl, (r) => r.fulfill({ contentType: 'text/html', body: openBeginner(html, ['cpp']) }));
 *
 * A test about new learners must not use begSeed.
 */
import { createHash } from 'crypto';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

export function begSeed() {
  const KEY = 'ghost.beg.v1', AT = 1700000000000;
  const passed = { x: { n: 1, b: 12, at: AT, p: AT }, c: 1 };
  const text = JSON.stringify({ v: 1, n: 1, t: Object.fromEntries(
    ['python', 'sql', 'javascript', 'rust', 'cpp', 'cuda', 'hip'].map((t) => [t, passed])) });
  window.__begSeed = (on = true) => {
    try { if (on) localStorage.setItem(KEY, text); else localStorage.removeItem(KEY); } catch (_) {}
  };
  try { if (localStorage.getItem(KEY) === null) window.__begSeed(); } catch (_) {}
}

export function openBeginner(html, tracks, books) {
  const hash = (page) => {
    const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    if (scripts.length !== 1) throw new Error('expected one inline script, found ' + scripts.length);
    return "'sha256-" + createHash('sha256').update(scripts[0][1]).digest('base64') + "'";
  };
  const list = /\/\*@BEG_TRACKS\*\/.*?\/\*@END_BEG_TRACKS\*\//, was = hash(html);
  if (!list.test(html) || !html.includes(was)) throw new Error('the page has no BEG_TRACKS list, or its script hash is not in the CSP');
  let open = html.replace(list, () => '/*@BEG_TRACKS*/' + JSON.stringify(tracks) + '/*@END_BEG_TRACKS*/');
  if (books) {   // also other open books; [] is the page before any book is `final`
    const on = /\/\*@BOOKS_ON\*\/.*?\/\*@END_BOOKS_ON\*\//;
    if (!on.test(open)) throw new Error('the page has no BOOKS_ON list');
    open = open.replace(on, () => '/*@BOOKS_ON*/' + JSON.stringify(books) + '/*@END_BOOKS_ON*/');
  }
  return open.replace(was, () => hash(open));
}

export function fixtureBundle() {
  const script = fileURLToPath(new URL('./beg_fixture.py', import.meta.url));
  let last = '';
  for (const python of process.platform === 'win32' ? ['python', 'python3'] : ['python3', 'python']) {
    const r = spawnSync(python, [script], { encoding: 'utf8', maxBuffer: 1 << 26, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
    if (r.status === 0) return r.stdout;
    last = r.error ? String(r.error) : r.stderr;
  }
  throw new Error('no fixture bundle: ' + last);
}
