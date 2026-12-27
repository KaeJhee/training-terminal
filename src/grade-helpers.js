// grade-helpers.js — the one copy of deepEq / truncate / cleanError.
//
// build.py pastes this file, indented to match, in three places:
//   - src/index.template.html and src/js-worker.js: in place of a line that
//     holds only the GRADE_HELPERS marker comment (at build time);
//   - pyodide-worker.js, which ships as written: between its GRADE_HELPERS
//     and END_GRADE_HELPERS marker lines, rewritten in place.
// Edit this file, then run `python build.py`. `build.py --check` fails while
// pyodide-worker.js holds an older copy. tests/answer_leak.mjs and
// tests/rust_engine_parity.py load the helpers from this file too.
//
// The helpers live in their own closure and capture the built-ins they use
// when this text runs. In the workers that is at boot, before learner code,
// so learner code that replaces String or Object.keys cannot change them.
const { deepEq, truncate, cleanError } = (function () {
  'use strict';
  const StringCtor = String;
  const ObjectKeys = Object.keys;
  const isArray = Array.isArray;
  const abs = Math.abs;

  // Structural equality for graded values: arrays by index, plain objects by
  // own enumerable keys, everything else by ===.
  //
  // Numbers: equal under === unless `tol` is a positive number, then equal
  // when |a - b| < tol. The two graders that call this differ on purpose:
  //   - Python passes 1e-9. Values arrive as converted Python floats, and an
  //     answer that sums or divides in a different order than the key can
  //     differ in the last bits; that should not fail a right answer.
  //   - JavaScript passes nothing (strict). Its float questions use an
  //     `approx` assertion with an explicit `tol`; a binding/call answer must
  //     match exactly, as it always has.
  // Before v4.2 these were two functions (deepEq, jsDeepEq) that differed only
  // in that line. Grading is unchanged for both tracks.
  function deepEq(a, b, tol) {
    if (a === b) return true;
    if (typeof a !== typeof b) return false;
    if (a === null || b === null) return a === b;
    if (isArray(a)) {
      if (!isArray(b) || a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) if (!deepEq(a[i], b[i], tol)) return false;
      return true;
    }
    if (typeof a === 'object') {
      const ak = ObjectKeys(a), bk = ObjectKeys(b);
      if (ak.length !== bk.length) return false;
      for (const k of ak) if (!deepEq(a[k], b[k], tol)) return false;
      return true;
    }
    if (typeof a === 'number' && typeof b === 'number') return tol > 0 && abs(a - b) < tol;
    return false;
  }

  // Shorten text for a one-line message: at most n characters, ending in an
  // ellipsis (U+2026) when cut.
  function truncate(s, n = 120) {
    s = StringCtor(s);
    return s.length > n ? s.slice(0, n - 1) + '\u2026' : s;
  }

  // An error as at most 3 non-empty lines, joined with the indent the
  // terminal uses for continuation lines. `keep` picks which:
  //   'head' (default) — JavaScript: the message leads with the useful line.
  //   'tail'           — Python, and 4 lines: a SyntaxError has its line
  //                      number in the fourth line from the end. A
  //                      traceback ends with `Type: message`, and
  //                      its first line is always "Traceback (most recent
  //                      call last):".
  function cleanError(e, keep) {
    const msg = StringCtor((e && e.message) || e);
    const lines = msg.split('\n').map((l) => l.trimEnd()).filter((l) => l.length);
    if (keep !== 'tail') return lines.slice(0, 3).join('\n  ');
    // The lines above the learner's own code are the inside of the page, and
    // so is the expression that a check runs (its file name is <check>).
    const last = lines.map((l) => l.includes('File "<check>"')).lastIndexOf(true);
    const own = lines.findIndex((l) => l.includes('File "<exec>"'));
    return lines.slice(own < 0 ? last + 1 : own).slice(-4).join('\n  ');
  }

  return { deepEq, truncate, cleanError };
})();
