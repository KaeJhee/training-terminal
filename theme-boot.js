/* First-frame theme and motion (v4.2), and the fonts. Loaded as a blocking classic script
   in <head>, so <html data-theme / data-motion> and the glow level are set
   before the first paint: a paper-theme visitor no longer sees a dark frame,
   and a motion-off visitor no longer sees the first animation frame.

   Same keys and validation as GhostSettings in src/index.template.html
   (ghost.theme, ghost.motion, ghost.glow). Keep the two in step. The page
   script runs GhostSettings later and applies the same values again, so if
   this file fails to load the page still ends up right, one frame late.

   A same-origin file, so the CSP's script-src 'self' allows it; the page
   loads it as theme-boot.js?v=<content hash> (build.py stamps the hash) and
   sw.js precaches that URL. */
(function () {
  var root = document.documentElement;
  function read(key) {
    try { return window.localStorage.getItem(key); } catch (_) { return null; }
  }
  var theme = read('ghost.theme');
  if (theme !== 'ghost' && theme !== 'paper') theme = 'ghost';
  var motion = read('ghost.motion');
  if (motion !== 'auto' && motion !== 'full' && motion !== 'reduced' && motion !== 'off') motion = 'auto';
  if (motion === 'auto') {
    var reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) {}
    motion = reduce ? 'reduced' : 'full';
  }
  var glow = 100;
  var rawGlow = read('ghost.glow');
  if (rawGlow !== null && rawGlow !== '') {
    var n = Number(rawGlow);
    if (isFinite(n)) glow = Math.max(0, Math.min(100, Math.round(n)));
  }
  try {
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-motion', motion);
    root.style.setProperty('--glow-user', String(glow / 100));
  } catch (_) {}
  // The fonts. A <link> in the page would hold back every script below it, so a
  // font file that hangs on a first visit left no prompt; one that a script adds
  // does not. Until it is here the page uses the fallback fonts (font-display: swap).
  var fonts = document.createElement('link');
  fonts.rel = 'stylesheet';
  fonts.href = 'vendor/fonts/fonts.css';
  // Safari also waits for a stylesheet that a script adds, unless it is for another medium.
  fonts.media = 'print';
  fonts.onload = function () { fonts.media = 'all'; };
  document.head.appendChild(fonts);
})();
