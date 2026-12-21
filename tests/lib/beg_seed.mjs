/**
 * Absolute Beginner in the browser tests (docs/v5/ENGINEERING.md E92).
 *
 *   begSeed        an init script for a browser context: every track counts as tested
 *                  out, so a test about core questions meets no beginner tier. It
 *                  writes ghost.beg.v1 only when the key is absent, and leaves
 *                  window.__begSeed(on = true) behind: call it after a reset, or with
 *                  `false` to have no beginner progress at all (a new learner; also
 *                  `share` prints a GT1 code and `export` has no `beginner` field)
 *   openBeginner   the built page with the tier switched on for some tracks. The list
 *                  in the page is empty until the content is finished, so a test serves
 *                  this copy through page.route
 *
 *   await context.addInitScript(begSeed);
 *   await context.route(pageUrl, (r) => r.fulfill({ contentType: 'text/html', body: openBeginner(html, ['cpp']) }));
 *
 * A test about new learners must not use begSeed.
 */
import { createHash } from 'crypto';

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

export function openBeginner(html, tracks) {
  const hash = (page) => {
    const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    if (scripts.length !== 1) throw new Error('expected one inline script, found ' + scripts.length);
    return "'sha256-" + createHash('sha256').update(scripts[0][1]).digest('base64') + "'";
  };
  const open = html.replace(/\/\*@BEG_TRACKS\*\/.*?\/\*@END_BEG_TRACKS\*\//, () => '/*@BEG_TRACKS*/' + JSON.stringify(tracks) + '/*@END_BEG_TRACKS*/');
  const was = hash(html);
  if (open === html || !html.includes(was)) throw new Error('the page has no BEG_TRACKS list, or its script hash is not in the CSP');
  return open.replace(was, () => hash(open));
}
