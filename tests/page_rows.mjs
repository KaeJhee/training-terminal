/**
 * Rows from the v5.0 pre-release test: what a learner meets on the page as it is served,
 * driven with real keys, taps and clicks, each in a context of its own. engine_regress.mjs
 * runs them all in Chromium. By itself, also in another browser:
 *
 *   PLAYWRIGHT_MODULE=… node tests/page_rows.mjs http://127.0.0.1:8765/ [row ...]
 *   BROWSER=firefox PLAYWRIGHT_MODULE=… node tests/page_rows.mjs http://127.0.0.1:8765/ python loop
 *
 * Rows that need Chromium's debugger or its emulation are left out elsewhere (`only`).
 * SKIP_PYTHON=1 leaves out the row that downloads Pyodide.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { begSeed } from './lib/beg_seed.mjs';

const CDN = 'https://cdn.jsdelivr.net/**';
const PHONE = { hasTouch: true, isMobile: true };
const ALL = { python: {}, sql: {}, javascript: {}, rust: {}, cpp: {}, cuda: {}, hip: {} };

export async function pageRows({ browser, name = 'chromium', pageUrl, report, rows = [] }) {
  const errors = [];
  /** A page with nothing stored but `keys`; `passed`: every beginner tier is passed. */
  const open = async (opts = {}, { passed = false, keys = {}, before } = {}) => {
    if (name === 'firefox') { opts = { ...opts }; delete opts.isMobile; }
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block', ...opts });
    ctx.setDefaultTimeout(60000);
    await ctx.addInitScript((k) => {
      try {
        if (sessionStorage.getItem('ghost.booted')) return;
        sessionStorage.setItem('ghost.booted', '1');
        Object.entries({ 'ghost.motion': 'off', ...k }).forEach(([a, b]) => localStorage.setItem(a, b));
      } catch (_) {}
    }, keys);
    if (passed) await ctx.addInitScript(begSeed);
    if (before) await ctx.addInitScript(before);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(pageUrl, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => window.__ghost && window.__ghost.app.sql.ready && window.CONTENT_BUNDLE && window.BEGINNER_BUNDLE);
    await idle(p);
    return p;
  };
  const idle = async (p) => {
    await p.waitForTimeout(40);
    await p.waitForFunction(() => !window.__ghost.app._busy, null, { timeout: 120000 });
    await p.evaluate(() => new Promise((r) => window.__ghost.app.term.write('', r)));
  };
  /** What is typed at the bottom: `words` as a paste (no key at a time), then Enter. */
  const say = async (p, words, key = 'Enter') => {
    const was = await p.evaluate(() => { const { app } = window.__ghost; app.term.focus(); return app.inputBuffer; });
    if (words) {
      await p.keyboard.insertText(words);
      // Firefox hands the text over a moment later: Enter must not overtake it. (Text that the page refuses never comes.)
      await p.waitForFunction((b) => window.__ghost.app.inputBuffer !== b, was, { timeout: 1500 }).catch(() => {});
    }
    await p.keyboard.press(key);
    await idle(p);
  };
  const text = (p) => p.evaluate(() => {
    const b = window.__ghost.app.term.buffer.active, out = [];
    for (let i = 0; i < b.length; i++) out.push((b.getLine(i).isWrapped ? '' : ' ') + b.getLine(i).translateToString(true));
    return out.join('').replace(/\s+/g, ' ');
  });
  /** What `words` printed. */
  const reply = async (p, words, key) => { await p.evaluate(() => window.__ghost.app.term.clear()); await say(p, words, key); return text(p); };
  /** The exam of `track` with question `id` first. */
  const exam = async (p, track, id) => {
    await p.evaluate(([track, id]) => {
      const { app, ExamRun } = window.__ghost, ids = window.BEGINNER_BUNDLE.tracks[track].exam.map((x) => x.id);
      if (app.mode !== 'IDLE') app._exitCurrentContext();
      ExamRun.start(track, 1, [id, ...ids.filter((x) => x !== id)].slice(0, 12));
    }, [track, id]);
    await say(p, `start ${track} beginner exam`);
  };
  const marks = (p) => p.evaluate(() => (window.__ghost.ExamRun.read() || { a: null }).a);
  const buffer = (p) => p.evaluate(() => window.__ghost.app.inputBuffer);
  /** The step on screen, and what answers it. */
  const here = (p) => p.evaluate(() => {
    const { app } = window.__ghost, B = app._beg, x = B && B.path[B.pos], it = x && x.item;
    return { at: !B ? app.mode : B.mode === 'exam' ? 'question ' + x.n : !x ? 'first' : (it ? 'item ' : 'page ') + x.n, options: !!(it && it.options),
      right: !it ? [''] : it.steps ? [it.steps[B.step].line] : it.blanks ? (it.sets ? it.sets[0] : it.blanks.map((b) => b.accept[0]))
        : it.options ? ['ABCDE'[B.order.indexOf(it.options.findIndex((o) => o.ok))]] : [it.fmt === 'predict' ? it.expect : String(it.answer)] };
  });
  const solve = async (p) => { for (const line of (await here(p)).right) await say(p, line); };
  const walk = async (p, stop) => { for (let i = 0; i < 60 && (await here(p)).at !== stop; i++) await solve(p); };
  /** The rows of the terminal that are in view, and how far the end is below. */
  const view = (p) => p.evaluate(async () => {
    const t = window.__ghost.app.term;
    await new Promise((r) => setTimeout(r, 60));
    const b = t.buffer.active, out = [];
    for (let i = 0; i < t.rows; i++) out.push(b.getLine(b.viewportY + i).translateToString(true));
    return { back: b.baseY - b.viewportY, text: out.join('\n').replace(/\s+/g, ' ') };
  });
  const eq = (fails, label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fails.push(`${label}: ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); };
  const has = (fails, label, got, want) => { if (!got.includes(want)) fails.push(`${label}: no ${JSON.stringify(want)} in ${JSON.stringify(got.slice(-500))}`); };

  const R = {
    python: ['Python: a download that failed is tried again by `start python`, from the lesson and from the beginner tier', {}, async (fails) => {
      if (process.env.SKIP_PYTHON) return;
      for (const passed of [true, false]) {
        const p = await open({}, { passed }), way = passed ? 'questions' : 'beginner tier';
        await p.context().route(CDN, (r) => r.abort());
        await say(p, 'start python');
        await p.waitForFunction(() => window.__ghost.app.py.failed).catch(() => fails.push(way + ': a blocked download did not fail'));
        await say(p, 'exit');
        await p.context().unroute(CDN);
        await say(p, 'start python');
        await p.waitForFunction(() => window.__ghost.app.py.ready, null, { timeout: 90000 }).catch(() => {});
        eq(fails, way + ', ready, reason', await p.evaluate(() => [window.__ghost.app.py.ready, window.__ghost.app.py.failReason]), [true, '']);
        await p.context().close();
      }
    }],

    pyhang: ['Python: when the download hangs after a failure, `start python` gives a question within 12 s; when it comes back, Python is ready without another command', {}, async (fails) => {
      if (process.env.SKIP_PYTHON) return;
      const p = await open({}, { passed: true });
      await p.context().route(CDN, (r) => r.abort());
      await say(p, 'start python');
      await p.waitForFunction(() => window.__ghost.app.py.failed);
      await say(p, 'exit');
      await p.context().unroute(CDN);
      const held = [];
      await p.context().route(CDN, (r) => { held.push(r); });
      const t = Date.now();
      await say(p, 'start python');
      const ms = Date.now() - t;
      if (ms > 12000) fails.push('the prompt came after ' + ms + ' ms');
      eq(fails, 'the question is there', await p.evaluate(() => { const a = window.__ghost.app; return [a.mode, !!a.currentQ, a.py.failed, a.py.ready]; }), ['TRACK', true, true, false]);
      has(fails, 'what it says', await text(p), 'Python keeps loading behind it; your code runs as soon as it is here.');
      has(fails, 'graded by its text', await reply(p, 'zz9', 'Control+Shift+Enter'), 'Incorrect.');
      await p.context().unroute(CDN);
      for (const r of held) await r.continue().catch(() => {});
      await p.waitForFunction(() => window.__ghost.app.py.ready, null, { timeout: 90000 }).catch(() => fails.push('Python did not come back'));
      eq(fails, 'ready, failed, reason', await p.evaluate(() => { const y = window.__ghost.app.py; return [y.ready, y.failed, y.failReason]; }), [true, false, '']);
      await p.context().close();
    }],

    pywords: ['Python: the replies write True, False and None; an empty box is named; a hidden check shows its data; no frame of the page in an error', {}, async (fails) => {
      if (process.env.SKIP_PYTHON) return;
      const p = await open({}, { passed: true });
      await say(p, 'start python');
      await p.waitForFunction(() => window.__ghost.app.py.ready, null, { timeout: 90000 });
      const got = await p.evaluate(async () => {
        const { app, QUESTIONS } = window.__ghost, all = Object.values(QUESTIONS.python).flat(), out = {};
        for (const [id, code] of [['py_intro_10', "is_open = 'True'"], ['py_am_02', 'def add_two(a, b):\n    a + b'], ['py_am_07', 'desc = nums.sort(reverse=True)'], ['py_int_08', "value = d.get('c')"],
          ['py_intro_10', 'open = 1'], ['py_am_02', 'def add_two(a, b):\n    return a + c']]) {
          const r = await app.py.evaluate(code, all.find((q) => q.id === id)); out[id + (id in out ? ' b' : '')] = r.ok ? 'ok' : r.detail;
        }
        const h = window.__ghost.PYTHON_HIDDEN, id = 'py_int_01'; out.hidden = !!h[id];
        const r = await app.py.evaluate(all.find((q) => q.id === id).fallback_expected.replace(/>(?!=)/g, '>='), all.find((q) => q.id === id)); out.int01 = r.ok ? 'ok' : r.detail;
        return out;
      });
      for (const [id, ...want] of [['py_intro_10', 'is_open = True', 'is_open = "True"'], ['py_am_02', '== None'], ['py_am_07', 'desc = None'], ['py_int_08', 'value = '], ['py_intro_10 b', 'is_open'], ['py_am_02 b', "name 'c' is not defined"], ['int01', 'Passed the sample but failed a hidden check, with ']]) want.forEach((w) => has(fails, id, got[id], w));
      if (!got.hidden) fails.push('py_int_01 has no hidden check'); delete got.hidden;
      Object.entries(got).forEach(([id, r]) => { if (/in <module>|<check>|\btrue\b|\bnull\b|_ghost/.test(r) || r === 'ok') fails.push(id + ': ' + r); });
      await p.context().close();
    }],

    loop: ['JavaScript: a loop that never ends is stopped after 3 s and called that', {}, async (fails) => {
      const p = await open();
      const r = await p.evaluate(async () => {
        const { app, QUESTIONS } = window.__ghost, t = performance.now(), v = await app.js.evaluate('while (true) {}', QUESTIONS.javascript.introductory[0]);
        return { ok: v.ok, detail: v.detail, ms: performance.now() - t };
      });
      if (r.ok || !/infinite loop/i.test(r.detail)) fails.push('verdict: ' + JSON.stringify(r));
      if (r.ms > 4800) fails.push('it took ' + Math.round(r.ms) + ' ms');
      await p.context().close();
    }],

    ban: ['JavaScript: a banned method is refused also behind a dot; a property with the name of a keyword is not', {}, async (fails) => {
      const p = await open();
      const got = await p.evaluate(async () => {
        const { app, QUESTIONS } = window.__ghost, all = Object.values(QUESTIONS.javascript).flat(), out = {};
        const cases = [
          ['js_am_01', 'const doubled = []; scores.forEach((s) => doubled.push(s * 2));', 'forEach'], ['js_am_01', 'const doubled = []; scores?.forEach((s) => doubled.push(s * 2));', 'forEach'],
          ['js_am_01', 'const y = [scores.for, scores.while]; const doubled = scores.map((s) => s * 2);', null],
          ['js_am_01', 'const doubled = []; for (const s of scores) doubled.push(s * 2);', 'for'],
          ['js_am_06', 'const all_mechanics = primary.concat(backup);', 'concat'], ['js_am_06', 'const all_mechanics = [...primary]; all_mechanics.push(...backup);', 'push'],
          ['js_am_06', 'const all_mechanics = [...primary, ...backup]; // not concat, not push', null],
        ];
        for (const [id, code, ban] of cases) {
          const r = await app.js.evaluate(code, all.find((q) => q.id === id));
          if (ban ? r.ok || !r.detail.includes('forbidden pattern: ' + ban) : !r.ok) out[code] = r.detail || 'accepted';
        }
        return out;
      });
      Object.entries(got).forEach((x) => fails.push(x.join(' -> ')));
      await p.context().close();
    }],

    words: ['exam: no command of the terminal, and no text of an option, is graded as an answer', {}, async (fails) => {
      const p = await open(), src = fs.readFileSync(fileURLToPath(new URL('../src/index.template.html', import.meta.url)), 'utf8');
      const idle_ = [.../const COMMANDS_IDLE = \[(.*?)\]/.exec(src)[1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
      if (idle_.length < 20) fails.push('COMMANDS_IDLE not read: ' + idle_);
      const words = [...idle_.filter((w) => w !== 'exit'), 'Share', '`status`', 'import GT1-AAAA', 'import {"completed":{}}', 'start', 'tables', 'describe customers', 'peek customers', 'book', 'glossary join'];
      for (const [id, where] of [['sql_bx_25', 'gap'], ['sql_bx_05', 'letters']]) {
        await exam(p, 'sql', id);
        for (const w of words) {
          const out = await reply(p, w), now = await p.evaluate(() => { const { app } = window.__ghost, B = app._beg; return [app.mode, B && B.mode, B && B.pos, B && B.gaps && B.gaps.length]; });
          eq(fails, `${where}: \`${w}\``, [await marks(p), now[0], now[1], now[2], now[3] || 0], [[], 'TRACK', 'exam', 0, 0]);
          if (/^(share|status|export|reset|import|tables|describe|peek)/i.test(w)) has(fails, `${where}: \`${w}\``, out, 'Not during the exam. `exit` pauses it.');
          if (w === 'schema') has(fails, `${where}: schema`, out, where === 'letters' ? 'Type the letter, A to D.' : 'Not during the exam.');
          await p.keyboard.press('Escape');   // `settings`
          if (await buffer(p)) { fails.push(`${where}: \`${w}\` left ${await buffer(p)}`); await p.evaluate(() => window.__ghost.app._replaceBuffer('')); }
        }
      }
      await p.context().close();
    }],

    again: ['exam: `exam new` brings at most 3 questions of the exam it drops, and prints no "Paused" line', {}, async (fails) => {
      const p = await open(), run = () => p.evaluate(() => window.__ghost.ExamRun.read().q);
      await say(p, 'start sql beginner exam');
      let last = await run();
      for (let i = 0; i < 12; i++) {
        const out = await reply(p, 'start sql beginner exam new'), q = await run(), same = q.filter((x) => last.includes(x)).length;
        if (same > 3) fails.push('shared with the exam before: ' + same);
        if (/Paused/.test(out)) fails.push('a Paused line: ' + out.slice(0, 200));
        has(fails, 'new exam', out, 'is dropped. It does not count.');
        last = q;
      }
      const out = await reply(p, 'start python');
      has(fails, 'another track still pauses it', out, 'Paused at question 1 of 12.');
      await p.context().close();
    }],

    import: ['import: an export from before C++ and CUDA keeps both and HIP and says so; one that names C++ replaces it; `completed: {}` clears', {}, async (fails) => {
      const mine = { ...ALL, sql: { sql_intro_01: true }, cpp: { cpp_intro_01: true, cpp_intro_02: true }, cuda: { cuda_intro_01: true }, hip: { hip_intro_01: true } };
      const file = (completed) => JSON.stringify({ version: 4, activeTrack: null, completed, activity: [], stats: {} });
      const four = { python: { py_intro_01: true }, sql: {}, javascript: {}, rust: {} };
      for (const [label, completed, want, line] of [
        ['v4.2', four, { python: 1, sql: 0, cpp: 2, cuda: 1, hip: 1 }, 'This export has no C++, CUDA and HIP data: C++, CUDA and HIP progress on this device kept.'],
        ['v3', { python: { py_intro_01: true }, sql: {} }, { python: 1, sql: 0, cpp: 2, cuda: 1, hip: 1 }, 'C++, CUDA and HIP progress on this device kept.'],
        ['v4.3', { ...four, cpp: { cpp_intro_03: true }, cuda: {} }, { python: 1, sql: 0, cpp: 1, cuda: 0, hip: 1 }, 'This export has no HIP data'],
        ['empty', {}, { python: 0, sql: 0, cpp: 0, cuda: 0, hip: 1 }, 'This export has no HIP data'],
      ]) {
        const p = await open({}, { keys: { 'ghostTerminal.state': file(mine) } });
        const out = await reply(p, 'import ' + file(completed));
        eq(fails, label, await p.evaluate((ts) => Object.fromEntries(ts.map((t) => [t, Object.keys(window.__ghost.app.state.state.completed[t]).length])), Object.keys(want)), want);
        has(fails, label, out, line);
        await p.context().close();
      }
    }],

    junk: ['import and paste: control characters never reach the terminal, a detail that is an object and counts below 0 are dropped', {}, async (fails) => {
      const p = await open({}, { passed: true });
      const link = '\u009d8;;https://example.com/\u009cCLICK\u009d8;;\u009c';
      const out = await reply(p, 'import ' + JSON.stringify({ completed: { python: {}, sql: { [link]: true, sql_intro_01: true } }, stats: { attempts: -3, correct: -1 },
        activity: [{ ts: 1, type: 'correct', detail: { toString: 1 } }, { ts: 2, type: 'correct', detail: 'a\u009b31m\x1b[31m\nb' }] }).replace(/[\x7f-\x9f]/g, (c) => '\\u00' + c.charCodeAt(0).toString(16)));
      has(fails, 'import', out, 'Progress imported: 1 of 350 cleared.');
      const s = await p.evaluate(() => { const x = window.__ghost.app.state.state; return [Object.keys(x.completed.sql), x.activity.map((a) => a.detail), x.stats.attempts, x.stats.correct]; });
      eq(fails, 'state', [s[0], s[2], s[3]], [['sql_intro_01'], 0, 0]);
      if (/[\x00-\x1f\x7f-\x9f]|object/.test(s[1].join('')) || !s[1].some((d) => d.includes('a31m'))) fails.push('details: ' + JSON.stringify(s[1]));
      await p.evaluate(() => window.__ghost.app.onData('SEL\u009b?1049hECT\u0085\x7f'));
      await idle(p);
      eq(fails, 'paste', await p.evaluate(() => [window.__ghost.app.term.buffer.active.type, window.__ghost.app.inputBuffer]), ['normal', 'SEL?1049hEC']);
      await p.context().close();
    }],

    storage: ['full storage: one line says that progress is not saved, also when the write fails while a command runs; none when storage works', {}, async (fails) => {
      const LINE = 'This browser could not save your progress.';
      const before = () => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (window.__full && this === localStorage) throw new DOMException('full', 'QuotaExceededError'); return set.call(this, k, v); }; };
      const p = await open({}, { passed: true, before });
      await say(p, 'start sql');
      await say(p, 'SELECT 1', 'Control+Shift+Enter');
      await p.waitForTimeout(900);
      if ((await text(p)).includes(LINE)) fails.push('the line came with working storage');
      await p.evaluate(() => { window.__full = true; window.__said = 0; new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (/could not save/.test(n.textContent)) window.__said++; }))).observe(document.getElementById('sr-live'), { childList: true }); });
      for (let i = 0; i < 3; i++) await say(p, 'SELECT ' + i, 'Control+Shift+Enter');
      await p.evaluate(() => window.__ghost.app.onData('SEL'));   // a draft stays
      await p.waitForTimeout(1200);
      await say(p, 'ECT 5', 'Control+Shift+Enter');
      await p.waitForTimeout(900);
      const out = await text(p);
      if (/does not let the page save/.test(out)) fails.push('a second message says the same');
      eq(fails, 'times printed and spoken', [out.split(LINE).length - 1, await p.evaluate(() => window.__said)], [1, 1]);
      has(fails, 'what to do', out, 'It is lost when you close the page. Type `exit`, then `share`, and keep the code.');
      if (!/SELECT 5/.test(out)) fails.push('the draft was lost: ' + out.slice(-300));
      await p.context().close();
      // The exam: `share` waits there, and an answer that is not kept is not called saved.
      const q = await open({}, { passed: true, before });
      await say(q, 'start sql beginner exam');
      const answer = async () => { let out = ''; for (const x of (await here(q)).right) out = await reply(q, x); return out; };
      has(fails, 'saved', await answer(), 'Saved.');
      await q.evaluate(() => { window.__full = true; });
      const said = await answer();
      has(fails, 'full', said, 'Noted.');
      if (/Saved\./.test(said)) fails.push('the exam says Saved. with full storage: ' + said.slice(-300));
      await q.waitForTimeout(900);
      has(fails, 'exam', await text(q), 'Type `exit`, then `share`, and keep the code.');
      await q.context().close();
    }],

    pasted: ['a paste comes once and keeps its lines; one insertText with a line break is a paste too', {}, async (fails) => {
      const p = await open({}, { passed: true });
      await say(p, 'start sql');
      const clear = () => p.evaluate(() => window.__ghost.app._replaceBuffer(''));
      // Firefox gives a made event an empty clipboard: there only the real paste below counts.
      if (name !== 'firefox') await p.evaluate(() => { const t = window.__ghost.app.term.textarea, d = new DataTransfer(); d.setData('text/plain', 'SELECT 1\nFROM x'); t.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); });
      await idle(p);
      if (name !== 'firefox') eq(fails, 'paste event', await buffer(p), 'SELECT 1\nFROM x');
      await clear();
      if (name !== 'webkit') {
        if (name === 'chromium') {
          await p.context().grantPermissions(['clipboard-read', 'clipboard-write']);
          await p.evaluate(() => navigator.clipboard.writeText('SELECT 2\nFROM y'));
        } else {
          await p.evaluate(() => { const a = document.createElement('textarea'); a.id = 'copy-me'; a.value = 'SELECT 2\nFROM y'; document.body.append(a); a.select(); });
          await p.keyboard.press('Control+C');
          await p.evaluate(() => document.getElementById('copy-me').remove());
        }
        await p.evaluate(() => window.__ghost.app.term.focus());
        await p.keyboard.press('Control+V'); await p.waitForTimeout(200); await idle(p);
        eq(fails, 'Ctrl+V', await buffer(p), 'SELECT 2\nFROM y');
        await clear();
      }
      await p.evaluate(() => window.__ghost.app.term.focus());
      await p.keyboard.insertText('SELECT 3\nFROM z'); await p.waitForTimeout(100); await idle(p);
      eq(fails, 'insertText', await buffer(p), 'SELECT 3\nFROM z');
      await p.context().close();
    }],

    lastrow: ['the input line is inside the terminal after `daily sql` and after a long lesson, at three sizes', {}, async (fails) => {
      for (const [w, h] of [[1280, 800], [1440, 900], [375, 812]]) {
        const p = await open({ viewport: { width: w, height: h } }, { passed: true });
        for (const words of ['daily sql', 'concepts']) {
          await say(p, words);
          await p.waitForTimeout(250);
          const gap = await p.evaluate(() => {
            const t = window.__ghost.app.term, box = document.querySelector('.terminal-container').getBoundingClientRect(), rows = document.querySelector('.xterm-screen').getBoundingClientRect();
            return [Math.round(box.bottom - rows.bottom), t.buffer.active.viewportY === t.buffer.active.baseY];
          });
          if (gap[0] < 0 || !gap[1]) fails.push(`${w}x${h} ${words}: the last row ends ${-gap[0]} px below its box, at the end: ${gap[1]}`);
        }
        await p.context().close();
      }
    }],

    iphone: ['iPhone and iPad: the 90 seconds are named where Python loads, in the lesson and at item 10; nowhere else', {}, async (fails) => {
      const LINE = 'On an iPhone or iPad this can take 90 seconds.', safari = (os) => ({ userAgent: `Mozilla/5.0 (${os}) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1` });
      const nine = { 'ghost.beg.v1': JSON.stringify({ v: 1, n: 1, t: { python: { d: [1, 2, 3, 4, 5, 6, 7, 8, 9], r: [1, 2, 3, 4, 5] } } }) };
      for (const [who, os, touch, want] of [['iPhone', 'iPhone; CPU iPhone OS 18_5 like Mac OS X', 5, true], ['iPad', 'Macintosh; Intel Mac OS X 10_15_7', 5, true], ['Mac', 'Macintosh; Intel Mac OS X 10_15_7', 0, false]]) for (const passed of [true, false]) {
        const p = await open(safari(os), { passed, keys: passed ? {} : nine, before: `Object.defineProperty(navigator, 'platform', { get: () => '${who === 'iPhone' ? 'iPhone' : 'MacIntel'}' }); Object.defineProperty(navigator, 'maxTouchPoints', { get: () => ${touch} });` });
        await p.context().route(CDN, () => {});   // a download that takes its time
        await p.evaluate((w) => { const { app } = window.__ghost; app.onData(w); app.onData('\r'); }, passed ? 'start python' : 'start python beginner 10');
        await p.waitForTimeout(700);
        const out = await text(p);
        if (out.includes(LINE) !== want || !/engine loading/.test(out)) fails.push(`${who}, ${passed ? 'lesson' : 'item 10'}: ${out.slice(-300)}`);
        await p.context().close();
      }
    }],

    sqlretry: ['SQL that did not load is asked for again by `start sql`; while it fails, the page says what to do', {}, async (fails) => {
      const p = await open({}, { passed: true });
      await p.evaluate(() => { const { sql } = window.__ghost.app; sql._kill(); sql._spawn = () => { throw new Error('no file'); }; return sql.init(); });
      has(fails, 'still down', await reply(p, 'start sql'), 'SQL engine failed: no file. Check the connection, then type `start sql` again.');
      await p.evaluate(() => { delete window.__ghost.app.sql._spawn; });
      await say(p, 'start sql');
      eq(fails, 'after that', await p.evaluate(() => { const { app } = window.__ghost; return [app.mode, app.sql.ready, app.sql.failed]; }), ['TRACK', true, false]);
      await p.context().close();
    }],

    toolong: ['import: a text of more than 262,144 characters is refused with a reason, and nothing changes', {}, async (fails) => {
      const p = await open({}, { passed: true }), kept = () => p.evaluate(() => localStorage.getItem('ghostTerminal.state')), was = await kept();
      await say(p, 'import');
      await p.evaluate(() => { window.__ghost.app.onData(JSON.stringify({ version: 4, completed: { python: Object.fromEntries(Array.from({ length: 20000 }, (_, i) => ['x' + i, true])) }, activity: [] }) + '\r'); });
      await idle(p);
      has(fails, 'reply', await text(p), 'Import failed: this text is too long for a progress export');
      eq(fails, 'state', await kept(), was);
      await p.context().close();
    }],

    waits: ['a paused exam: `start` says that it waits, at every track; leaving the exam says it once', {}, async (fails) => {
      const p = await open(), LINE = 'Your C++ exam is paused at question 1 of 12. Type `start cpp beginner exam` to go on.';
      await exam(p, 'cpp', 'cpp_bx_01');
      if ((await reply(p, 'start sql')).includes(LINE)) fails.push('said twice when `start` leaves the exam');
      for (const t of ['cpp', 'python', 'cpp']) { await say(p, 'exit'); has(fails, 'start ' + t, await reply(p, 'start ' + t), LINE); }
      await p.context().close();
    }],

    fonts: ['the font file hangs on a first visit: the prompt is there all the same', {}, async (fails) => {
      const ctx = await browser.newContext({ serviceWorkers: 'block' }), p = await ctx.newPage();
      await ctx.route(/fonts\.css/, () => {});
      p.goto(pageUrl).catch(() => {});
      await p.waitForFunction(() => window.__ghost && window.__ghost.app._shellReady, null, { timeout: 8000 }).catch(() => fails.push('no prompt in 8 s'));
      await ctx.close();
    }],

    narrow: ['41 columns from 320 px on; a wide phone on its side has the phone layout, with no control below 40 px', { only: 'chromium' }, async (fails) => {
      for (const [width, height, cols] of [[320, 568, 41], [349, 740, 41], [350, 740, 41], [359, 740, 41], [360, 740, 41], [375, 667, 41], [389, 740, 41], [390, 740, 41], [932, 430, 80]]) {
        const p = await open({ viewport: { width, height }, ...PHONE });
        const [c, side, small] = await p.evaluate(() => [window.__ghost.app.term.cols, document.documentElement.scrollWidth > innerWidth,
          [...document.querySelectorAll('button, a[href]')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.closest('[inert], .sr-only') && Math.min(r.width, r.height) < 40; }).map((e) => e.id || e.className)]);
        // Some systems (Linux) round a letter to whole pixels: the columns must fit then too. 14 px is xterm's scrollbar.
        const whole = await p.evaluate(() => { const t = window.__ghost.app.term; return Math.floor((t.element.parentElement.clientWidth - 14) / Math.round(t._core._renderService.dimensions.css.cell.width)); });
        if (whole < cols) fails.push(`${width}x${height}: ${whole} columns when letters are whole pixels`);
        if (c < cols || side || small.length) fails.push(`${width}x${height}: ${c} columns, sideways ${side}, small ${small}`);
        await p.context().close();
      }
    }],

    outlines: ['the outline of every control on the main page is at least 3:1, in both themes', {}, async (fails) => {
      for (const theme of ['ghost', 'paper']) {
        const p = await open({}, { passed: true, keys: { 'ghost.theme': theme } });
        const low = async (where) => fails.push(...await p.evaluate(({ where }) => {
          const rgb = (c) => { const m = c.match(/[\d.]+/g).map(Number); return [m[0], m[1], m[2], m[3] === undefined ? 1 : m[3]]; };
          const over = (f, g) => [0, 1, 2].map((i) => f[i] * f[3] + g[i] * (1 - f[3])).concat(1);
          const lum = (c) => { const [r, g, b] = c.map((v) => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
          const probe = document.body.appendChild(document.createElement('i')); probe.style.color = 'hsl(var(--h-bg))';
          const root = rgb(getComputedStyle(probe).color); probe.remove();
          const under = (e) => { const all = []; for (let q = e; q; q = q.parentElement) { const c = rgb(getComputedStyle(q).backgroundColor); if (c[3]) all.push(c); if (c[3] === 1) break; } return all.reverse().reduce((g, c) => over(c, g), root); };
          return [...new Set([...document.querySelectorAll('button, input, a[href], .seg-opt span')].filter((e) => {
            const r = e.getBoundingClientRect(), s = getComputedStyle(e);
            // Off is off, and a table name in the schema list is a word without a box.
            if (!r.width || e.closest('[inert]') || e.disabled || e.matches('.locked, .tbl, .m-tab, .seg-opt input') || !parseFloat(s.borderTopWidth)) return false;
            const g = under(e.parentElement), [a, b] = [lum(over(rgb(s.borderTopColor), g)), lum(g)].sort((x, y) => y - x);
            return (a + .05) / (b + .05) < 3;
          }).map((e) => `${document.documentElement.dataset.theme}, ${where}: ${e.id || e.className || e.textContent}`))];
        }, { where }));
        await low('idle'); await say(p, 'start sql'); await low('sql'); await say(p, 'settings'); await low('settings');
        await p.context().close();
      }
    }],

    ime: ['phone keyboard: CHECK and RUN take the word that is still being composed, once', { only: 'chromium' }, async (fails) => {
      const compose = async (p, d, done, word) => {
        await p.locator('.xterm-screen').tap();
        await d.send('Input.insertText', { text: done });
        for (let i = 1; i <= word.length; i++) await d.send('Input.imeSetComposition', { text: word.slice(0, i), selectionStart: i, selectionEnd: i });
        await p.waitForTimeout(300);
      };
      for (const [done, word, commit] of [['Slow ', 'down'], ['Slow ', 'down', true], ['Slow down', '']]) {
        const p = await open({ viewport: { width: 375, height: 667 }, ...PHONE }), d = await p.context().newCDPSession(p);
        await exam(p, 'cpp', 'cpp_bx_18');
        await compose(p, d, done, word);
        if (commit) { await d.send('Input.insertText', { text: word }); await p.waitForTimeout(100); }
        await p.locator('#btn-submit').tap();
        await p.waitForTimeout(300); await idle(p);
        eq(fails, `CHECK, ${done}+ ${word}${commit ? ', finished' : ''}`, [await marks(p), await buffer(p)], [[1], '']);
        await p.context().close();
      }
      const p = await open({ viewport: { width: 375, height: 667 }, ...PHONE }, { passed: true }), d = await p.context().newCDPSession(p);
      await say(p, 'start sql');
      await compose(p, d, 'SELECT name FROM ', 'customers');
      await p.locator('#btn-run').tap();
      await p.waitForTimeout(300); await idle(p);
      eq(fails, 'RUN', await buffer(p), 'SELECT name FROM customers');
      await p.context().close();
    }],

    taps: ['exam: the second tap of a double tap is no answer, also when the browser calls its click a mouse (WebKit)', {}, async (fails) => {
      const p = await open();
      await exam(p, 'sql', 'sql_bx_05');
      const tap = (gap, type) => p.evaluate(async ([gap, type]) => {
        const app = window.__ghost.app, one = async () => {
          const b = document.querySelector('#guided-bar [data-beg="A"]') || document.getElementById('btn-submit');
          b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: type }));
          b.dispatchEvent(new PointerEvent('click', { bubbles: true, cancelable: true, pointerType: 'mouse', detail: 1 }));
          for (let i = 0; app._busy && i < 200; i++) await new Promise((r) => setTimeout(r, 5));
        };
        // Two questions with letters in a row, so that a button is there for the second tap.
        const run = window.__ghost.ExamRun.read();
        await one(); await new Promise((r) => setTimeout(r, gap)); await one();
        return window.__ghost.ExamRun.read().a.length - run.a.length;
      }, [gap, type]);
      const ids = await p.evaluate(() => window.BEGINNER_BUNDLE.tracks.sql.exam.filter((x) => x.options).map((x) => x.id).slice(0, 12));
      const go = async () => { await p.evaluate((ids) => { const { app, ExamRun } = window.__ghost; app._exitCurrentContext(); ExamRun.start('sql', 1, ids); }, ids); await say(p, 'start sql beginner exam'); await p.waitForTimeout(400); };
      if (ids.length < 12) fails.push('only ' + ids.length + ' questions with letters');
      for (const gap of [0, 60, 150]) { await go(); eq(fails, `touch, ${gap} ms apart`, await tap(gap, 'touch'), 1); }
      await go(); eq(fails, 'touch, 450 ms apart', await tap(450, 'touch'), 2);
      await p.context().close();
    }],

    tall: ['320x568: question 1 of the exam is in view; every step that is taller than the terminal says "scroll down", a shorter one does not', {}, async (fails) => {
      for (const t of ['cpp', 'sql', 'rust']) {
        let tall = 0, short = 0, p;
        const check = async (at) => {
          const v = await view(p), said = /scroll\s*down\s*for\s*the\s*rest/.test(v.text);
          if (v.back > 0) tall++; else short++;
          if (said !== (v.back > 0)) fails.push(`${t}, ${at}: ${v.back} rows below, ${said ? '' : 'not '}said: ${v.text.slice(0, 120)}`);
          return v;
        };
        // Every question of the bank, twelve at a time: a drawn exam can be without a tall one.
        for (let k = 0, n = 12; k < n; k += 12) {
          p = await open({ viewport: { width: 320, height: 568 }, ...PHONE });
          n = await p.evaluate(([t, k]) => {
            const ids = window.BEGINNER_BUNDLE.tracks[t].exam.map((x) => x.id);
            window.__ghost.ExamRun.start(t, 1, [...ids.slice(k), ...ids].slice(0, 12));
            return ids.length;
          }, [t, k]);
          await say(p, `start ${t} beginner exam`);
          for (let i = 1; i <= 12; i++) {
            const v = await check('question ' + (k + i));
            if (i === 1) has(fails, t + ', question 1', v.text, '/ 1 of 12');
            await solve(p);
          }
          await p.context().close();
        }
        if (!tall || !short) fails.push(`${t}: tall ${tall}, short ${short}`);
        const q = await open({ viewport: { width: 320, height: 568 }, ...PHONE });
        await say(q, 'start ' + t); await say(q, '');
        for (let i = 0; i < 12 && (await here(q)).at !== 'item 10'; i++) {
          const v = await view(q), at = (await here(q)).at, said = /scroll\s*down\s*for\s*the\s*rest/.test(v.text), step = await q.evaluate(() => window.__ghost.app._beg.step);
          if (!step && said !== (v.back > 0)) fails.push(`${t}, ${at}: ${v.back} rows below, ${said ? '' : 'not '}said: ${v.text.slice(0, 120)}`);
          await solve(q);
        }
        await q.context().close();
      }
    }],

    small: ['a phone on its side shows at least 4 rows of the terminal, and the buttons stay in view', {}, async (fails) => {
      for (const [width, height, rows] of [[568, 320, 4], [667, 375, 4], [375, 330, 4], [375, 667, 8]]) {
        const p = await open({ viewport: { width, height }, ...PHONE });
        await say(p, 'start cpp'); await walk(p, 'item 2');
        await p.waitForTimeout(200);
        const [n, bottom] = await p.evaluate(() => [window.__ghost.app.term.rows, document.querySelector('.action-bar').getBoundingClientRect().bottom]);
        if (n < rows || bottom > height + 1) fails.push(`${width}x${height}: ${n} rows, buttons end at ${bottom}`);
        await p.context().close();
      }
    }],

    focus: ['focus stays on HINT and SHOW ME when Enter presses them, and is on a button after item 10', {}, async (fails) => {
      const p = await open({ viewport: { width: 640, height: 400 } });
      const press = async (id) => { await p.evaluate((id) => document.getElementById(id).focus(), id); await p.keyboard.press('Enter'); await idle(p); await p.waitForTimeout(150); return p.evaluate(() => document.activeElement.id || document.activeElement.tagName); };
      await say(p, 'start cpp'); await walk(p, 'item 2');
      eq(fails, 'HINT', await press('btn-hint'), 'btn-hint');
      await walk(p, 'item 4');
      await say(p, 'zz'); await say(p, 'zz');
      eq(fails, 'SHOW ME', await press('btn-reveal'), 'btn-reveal');
      await walk(p, 'item 10');
      await say(p, 'int tire_count = 8;', 'ArrowRight');
      const last = await press('btn-submit');
      eq(fails, 'item 10 cleared', (await here(p)).at, 'TRACK');
      if (last === 'BODY') fails.push('after item 10 the focus is on the page itself');
      await p.context().close();
    }],

    spoken: ['screen reader: xterm\'s own live region is silent in the tier and speaks again after `exit`', {}, async (fails) => {
      const p = await open({}, { keys: { 'ghost.sr': '1' } });
      const live = () => p.evaluate(() => { const l = document.querySelector('.live-region'); return l && l.getAttribute('aria-live'); });
      eq(fails, 'at GHOST>', await live(), 'assertive');
      await p.evaluate(() => window.__ghost.app.term.focus());   // in this mode xterm takes single keys only
      await p.keyboard.type('start cpp\n'); await idle(p); await say(p, ''); await say(p, '');
      eq(fails, 'on the way', (await here(p)).at, 'item 1');
      eq(fails, 'in the tier', await live(), 'off');
      await p.keyboard.type('exit\n'); await idle(p);
      eq(fails, 'after exit', await live(), 'assertive');
      await p.context().close();
    }],

    contrast: ['forced colours: the selected row of the palette has an outline, the others have none', { only: 'chromium' }, async (fails) => {
      const p = await open({ forcedColors: 'active' });
      await p.keyboard.press('Control+k');
      await p.waitForSelector('.palette-list [aria-selected="true"]');
      const got = await p.evaluate(() => [...document.querySelectorAll('.palette-list [role="option"], .palette-list li')].slice(0, 2).map((e) => getComputedStyle(e).outlineStyle));
      eq(fails, 'outline', got, ['solid', 'none']);
      await p.context().close();
    }],
  };
  for (const [id, [label, { only }, run]] of Object.entries(R)) {
    if ((rows.length && !rows.includes(id)) || (only && only !== name)) continue;
    const fails = [];
    try { await run(fails); } catch (e) { fails.push('threw: ' + e.message.split('\n')[0]); }
    report(`v5.0 ${id}: ${label}`, fails);
  }
  // A download that is cut off rejects inside Pyodide too; the page reports that itself.
  report('v5.0 page rows: no page errors', errors.filter((e) => !/fetch|NetworkError/i.test(e)));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [pageUrl = 'http://127.0.0.1:8765/', ...rows] = process.argv.slice(2);
  const modPath = process.env.PLAYWRIGHT_MODULE || 'playwright', name = process.env.BROWSER || 'chromium';
  const pw = await import(path.isAbsolute(modPath) ? pathToFileURL(modPath).href : modPath);
  const type = pw[name] || (pw.default && pw.default[name]);
  if (!type) { console.error(`playwright has no browser ${name}`); process.exit(1); }
  const opts = { headless: true };
  if (process.env.CHROME_PATH && name === 'chromium') opts.executablePath = process.env.CHROME_PATH;
  const browser = await type.launch(opts);
  let bad = 0;
  await pageRows({ browser, name, pageUrl, rows, report: (label, fails) => {
    bad += fails.length;
    console.log((fails.length ? 'FAIL  ' : 'PASS  ') + label);
    fails.slice(0, 12).forEach((f) => console.log('      ' + f));
  } });
  await browser.close();
  process.exit(bad ? 1 : 0);
}
