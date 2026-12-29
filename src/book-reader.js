/* The book reader: contents, section pages, word cards and the glossary page
   (docs/v5/READER.md; 8.1 has the contract with the page). `host` is the only
   way back into the page: nothing here can record an attempt (R167).
   innerHTML gets only `h` of the built JSON, which build.py escapes (R62).
   Markup made here carries data-r-* and never data-track or data-qid (R25).
   build.py writes ../book-reader.js from this file, without the lines that hold only a comment. */
(() => {
  'use strict';
  if (window.GhostReader) return;   // a second try to load this file while the first was only slow (R46)
  const KEEP = 5;
  /** Languages whose code stops while it runs: the message is not a compiler's. */
  const RUNS = ['python', 'sql', 'javascript'];
  /** R84: said above the first cell that is only read, and before what a right answer prints. */
  const GPU = ['This page reads your code; it does not run it. Our tests compiled the code with a real GPU compiler. No GPU ran it: an ordinary processor worked out what it prints.', 'It prints:'];
  const PROOF = { cuda: GPU, hip: GPU, other: ['This page reads your code; it does not run it. Outputs were recorded from a real compiler.', 'A real compiler prints:'] };
  const TIER = { beginner: '--h-blue', introductory: '--h-up', amateur: '--h-hit', intermediate: '--h-amber', experienced: '--h-violet', master: '--h-magenta' };
  /* Widgets by kind: (box, block, ctx) fills `box` and may throw (R79). In ctx `track` is the book, `lang` the
     language of the block and `head` the title line; what throws inside on() or safe() leaves the plain text. */
  const KINDS = {};

  let host = null, root = null, view = null, ui = {}, card = null, off = [], timers = {}, glossary = {};
  const books = {}, pages = new Map(), places = {}, asked = {};
  let spots = {};
  let lastBook = null;

  /* ---------- small tools ---------- */
  function el(tag, cls, ...kids) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    e.append(...kids.filter((k) => k != null));
    return e;
  }
  function attrs(e, o) { Object.entries(o).forEach(([k, v]) => e.setAttribute(k, v)); return e; }
  function button(cls, label, fn, ...kids) {
    const b = el('button', cls, ...(kids.length ? kids : [label]));
    b.type = 'button';
    if (kids.length) b.setAttribute('aria-label', label);
    on(b, 'click', fn);
    return b;
  }
  /** Every handler runs in here: an error closes the reader, never the page. */
  function on(target, type, fn, opts) {
    const run = (e) => { try { fn(e); } catch (err) { trouble(err); } };
    target.addEventListener(type, run, opts);
    return () => target.removeEventListener(type, run, opts);
  }
  function trouble(err) {
    try { console.warn('book reader:', err); } catch (_) {}
    if (host) host.onClose('error');
  }
  const vector = (tag, o) => attrs(document.createElementNS('http://www.w3.org/2000/svg', tag), o);
  function icon(d) {
    const s = vector('svg', { class: 'rd-ic', viewBox: '0 0 16 16', 'aria-hidden': 'true' });
    s.append(vector('path', { d }));
    return s;
  }
  const ICON = { back: 'M10 3 5 8l5 5', mark: 'M4 2h8v12l-4-3-4 3z', find: 'M11.5 7a4.5 4.5 0 1 1-9 0a4.5 4.5 0 0 1 9 0m-1.3 3.2 3.8 3.8', list: 'M2 4h12M2 8h12M2 12h12', page: 'M8 4C6 2.5 4 2.3 2 2.8v9.5c2-.5 4-.3 6 1.2 2-1.5 4-1.7 6-1.2V2.8C12 2.3 10 2.5 8 4v9.5', next: 'm6 3 5 5-5 5', pen: 'M2.5 13.5 3.5 10 11 2.5 13.5 5 6 12.5z' };
  const hidden = (text) => el('span', 'rd-sr', text);
  const wide = () => window.matchMedia('(min-width: 1001px)').matches;
  const touch = () => window.matchMedia('(pointer: coarse)').matches;
  const moving = () => host.motion.level();
  const same = (a, b) => !!a && !!b && a.k === b.k && a.t === b.t && a.id === b.id;
  const address = (k, t, id) => `#${k}/${t}${id ? '/' + id : ''}`;
  function link(text, k, t, id, more) {
    const a = el('a', '', text);
    a.href = address(k, t, id);
    a.dataset.rGo = '';
    if (more) a.dataset.rWord = more;
    return a;
  }
  function html(text) { const t = document.createElement('template'); t.innerHTML = text; return t.content; }

  /* ---------- the book ---------- */
  function book(t, data) {
    if (data && data.track !== t) throw new Error(`the book of ${data.track} under the name of ${t}`);
    if (data && !books[t]) {
      const b = books[t] = { title: data.title, world: data.world || '', setup: data.setup || '', welcome: data.welcome || [], chapters: [], list: [], by: {} };
      data.chapters.forEach((c, i) => {
        const ch = { no: i + 1, title: c.title, tier: c.tier, list: [] };
        c.sections.forEach((s, k) => {
          const sec = Object.assign({}, s, { no: `${i + 1}.${k + 1}`, at: b.list.length, nth: k + 1, chapter: ch });
          ch.list.push(sec); b.list.push(sec); b.by[s.id] = sec;
        });
        b.chapters.push(ch);
      });
    }
    return books[t];
  }
  /** The name of a book or language, from the page. A page that was open before the release that brought `label` gives
      none, and it has these eight books. They change no more, and may go once no such page can be open. */
  const BEFORE = { sql: 'SQL', python: 'Python', javascript: 'JavaScript', rust: 'Rust', cpp: 'C++', cuda: 'CUDA', hip: 'HIP', data: 'Data' };
  const titleOf = (t) => (host.label ? host.label(t) : BEFORE[t] || t);
  const name = (t) => titleOf(t) + ' book';
  const recap = (s) => /\.recap$/.test(s.id);

  /* ---------- what was read (READER.md 8.2); a course has a record of its own ---------- */
  function clean(e) {
    const x = e && typeof e === 'object' ? e : {};
    const ids = (v, n) => (Array.isArray(v) ? v : []).filter((s, i, all) => typeof s === 'string' && /^[a-z0-9.-]{1,60}$/.test(s) && all.indexOf(s) === i).slice(0, n);
    return { s: ids([x.s], 1)[0] || '', y: x.y > 0 && x.y <= 1 ? x.y : 0, r: ids(x.r, 200), c: ids(x.c, 200), m: ids(x.m, 50) };
  }
  function record(t) { const o = host.store.read(host.recordOf(t)); return clean(o && o.b && o.b[t]); }
  function save(t, fn) {
    host.store.update(host.recordOf(t), (o) => {
      if (!o.b || typeof o.b !== 'object' || Array.isArray(o.b)) o.b = {};
      const e = o.b[t] = clean(o.b[t]);
      o.last = t;
      fn(e);
      o.b[t] = clean(e);
    });
  }
  /** A full list first gives up the ids that this book does not have (R170). */
  function add(t, list, id, most = 200) {
    if (list.includes(id)) return;
    if (list.length >= most) list.splice(0, list.length, ...list.filter((x) => books[t].by[x]));
    list.push(id);
  }
  /** 'done', 'read' or ''. A recap has no checkpoint: read is done (R54). */
  function state(rec, s) { return rec.c.includes(s.id) || (recap(s) && rec.r.includes(s.id)) ? 'done' : rec.r.includes(s.id) ? 'read' : ''; }
  function wasRead(t, s) {
    if (record(t).r.includes(s.id)) return;
    save(t, (e) => { add(t, e.r, s.id); if (recap(s)) add(t, e.c, s.id); });
    marks();
    const got = host.award();
    if (got) host.announce(got);
  }
  /** The checkpoint of a section is all right. Returns what that earned. */
  function finished(t, s) {
    save(t, (e) => { add(t, e.r, s.id); add(t, e.c, s.id); });
    marks();
    return host.award();
  }
  function keepPlace() {
    clearTimeout(timers.place);
    if (!view || view.k !== 'book' || !view.id || !ui.page) return;
    const y = ui.page.scrollTop / Math.max(1, ui.page.scrollHeight), id = view.id;
    places[view.d] = { id, y };
    // Another tab may have cleared the record: then there is no place to keep.
    if (record(view.t).s === id) save(view.t, (e) => { e.y = Math.min(1, Math.round(y * 1e4) / 1e4); });
  }

  /* ---------- the frame ---------- */
  function frame() {
    ui = {};
    ui.back = button('hud-btn rd-back', 'Back to the terminal', () => host.onClose('back'), icon(ICON.back), el('span', 'rd-lbl', 'Terminal'));
    ui.name = el('b'); ui.sub = el('span');
    ui.mark = button('hud-btn', 'Bookmark this section', bookmark, icon(ICON.mark), el('span', 'rd-lbl', 'Bookmark'));
    ui.gloss = button('hud-btn', 'Glossary', other, icon(ICON.find), el('span', 'rd-lbl', 'Glossary'));
    ui.line = el('i');
    ui.toc = attrs(el('nav', 'rd-toc'), { 'aria-label': 'Contents', id: 'rd-toc' });
    ui.page = el('main', 'rd-page');
    ui.side = attrs(el('aside', 'rd-side'), { 'aria-label': 'About this section' });
    ui.scrim = el('div', 'rd-scrim');
    ui.scrim.hidden = true;
    ui.prev = button('', 'Previous', () => step(-1), icon(ICON.back), el('span', '', 'Previous'));
    ui.menu = attrs(button('', 'Contents', () => drawer(true), icon(ICON.list), el('span', '', 'Contents')), { 'aria-expanded': 'false', 'aria-controls': 'rd-toc' });
    ui.next = button('', 'Next', () => step(1), el('span', '', 'Next'), icon(ICON.next));
    ui.bar = attrs(el('div', 'rd-bar', ui.prev, ui.menu, ui.next), { role: 'group', 'aria-label': 'Sections' });
    ui.head = el('header', 'rd-head', ui.back, el('div', 'rd-title', ui.name, ui.sub), ui.mark, ui.gloss);
    ui.prog = attrs(el('div', 'rd-prog', ui.line), { 'aria-hidden': 'true' });
    ui.body = el('div', 'rd-body', ui.toc, ui.page, ui.side);
    root.replaceChildren(ui.head, ui.prog, ui.body, ui.bar, ui.scrim);
    on(ui.scrim, 'click', () => drawer(false));
    on(ui.page, 'scroll', scrolled, { passive: true });
    on(root, 'click', clicked);
    on(root, 'keydown', (e) => {
      // A browser follows Enter only on a link with an address; a question link has none (R24).
      const t = (e.key === ' ' || e.key === 'Enter') && e.target.closest('a[role="button"], a[role="link"]');
      if (t && (e.key === ' ' || !t.hasAttribute('href'))) { e.preventDefault(); t.click(); }
    });
    // The card goes when the focus goes on, or it would lie over what comes next. One that a pointer rests on stays.
    on(root, 'focusin', (e) => {
      if (card && !card.box.contains(e.target) && !card.at.contains(e.target) && !(card.hover && (card.box.matches(':hover') || card.at.matches(':hover')))) closeCard();
    });
    on(root, 'pointerover', over);
    on(root, 'pointerout', out);
  }
  function scrolled() {
    if (!root) return;   // the scroll went on after the book had closed
    const p = ui.page, room = p.scrollHeight - p.clientHeight;
    ui.line.style.transform = `scaleX(${view.k !== 'book' || !view.id ? 0 : room > 4 ? Math.min(1, p.scrollTop / room) : 1})`;
    if (card) place(card);
    clearTimeout(timers.place);
    timers.place = setTimeout(keepPlace, 500);
  }
  function escape(e) {
    if (e.key !== 'Escape' || !root || e.defaultPrevented || (e.target !== document.body && !root.contains(e.target))) return;
    if (card) { const t = card.at; closeCard(); if (t.isConnected) t.focus({ preventScroll: true }); } else if (!ui.scrim.hidden) drawer(false); else return;
    e.preventDefault();
    e.stopPropagation();
  }
  /** Ends the opening at once; its styles go with the class (R42, R43). */
  function settle() {
    clearTimeout(timers.start);
    if (root && ui.page.querySelector('.is-late')) lay(true);
    if (!root || !root.classList.contains('rd-in')) return;
    root.classList.remove('rd-in');
    root.style.removeProperty('--late');
    root.querySelectorAll('[data-r-i]').forEach((x) => { x.style.removeProperty('--i'); delete x.dataset.rI; });
    host.motion.stop(root, 'scan');
    host.motion.stop(root, 'scan-line');
  }
  function begin(after) {
    if (moving() !== 'full') return;
    const line = (list, n) => list.forEach((x, i) => { x.style.setProperty('--i', Math.min(i, n - 1)); x.dataset.rI = ''; });
    line([...ui.toc.querySelectorAll('.rd-sum, summary, details[open] li')], 14);
    line([...ui.page.querySelectorAll('.rd-col > *')], 7);
    const late = Math.min(200, Math.max(0, after));
    root.style.setProperty('--late', -late + 'ms');
    root.classList.add('rd-in');
    timers.start = setTimeout(settle, 660 - late);
  }

  /* ---------- contents ---------- */
  function row(t, s, rec, own) {
    const st = state(rec, s), a = link('', 'book', t, s.id), signs = el('span');
    a.append(el('i', 'rd-st' + (st ? ' is-' + st : '')), el('span', 'rd-no', s.no), el('span', '', s.title, hidden(st === 'done' ? ', finished' : st ? ', read' : '')));
    if (own.has(s.id)) signs.append(icon(ICON.pen), hidden(', with code of yours'));
    if (rec.m.includes(s.id)) signs.append(icon(ICON.mark), hidden(', bookmarked'));
    if (signs.firstChild) a.append(signs);
    if (view.k === 'book' && view.id === s.id) a.setAttribute('aria-current', 'page');
    return el('li', '', a);
  }
  function contents(t, inPage) {
    const b = book(t), rec = record(t), box = document.createDocumentFragment(), read = b.list.filter((s) => state(rec, s)).length, own = host.work ? host.work.pages(t) : new Set();
    const here = view.k === 'book' && b.by[view.id];
    box.append(el('h2', '', 'Contents'), el('p', 'rd-sum', `${read} of ${b.list.length} pages read`));
    const saved = b.list.filter((s) => rec.m.includes(s.id));
    const group = (cls, title, count, list, open) => {
      const d = el('details', cls, el('summary', '', attrs(el('span', 'hud-diamond'), { 'aria-hidden': 'true' }), title, el('em', '', count)), el('ol', '', ...list.map((s) => row(t, s, rec, own))));
      d.open = open;
      d.dataset.rCh = title;
      return d;
    };
    if (saved.length) box.append(group('rd-marks', 'Bookmarks', String(saved.length), saved, !here));
    b.chapters.forEach((c) => {
      const n = c.list.filter((s) => state(rec, s)).length;
      const d = group('', `${c.no}. ${c.title}`, `${n}/${c.list.length}`, c.list, here ? here.chapter === c : c === b.chapters[0] && !inPage);
      d.style.setProperty('--panel-accent', `var(${TIER[c.tier] || '--h-up'})`);
      box.append(d);
    });
    return box;
  }
  /** Draws the contents again and keeps what the reader had folded open. */
  function marks() {
    if (!view || view.k !== 'book' || !ui.toc) return;
    const spot = (x) => x.closest('details').dataset.rCh + ' ' + (x.getAttribute('href') || '');
    const open = new Set([...ui.toc.querySelectorAll('details[open]')].map((d) => d.dataset.rCh)), had = ui.toc.contains(document.activeElement) && spot(document.activeElement), y = ui.toc.scrollTop;
    ui.toc.replaceChildren(contents(view.t));
    ui.toc.querySelectorAll('details').forEach((d) => { d.open = open.has(d.dataset.rCh); });
    ui.toc.scrollTop = y;
    const f = had && [...ui.toc.querySelectorAll('a, summary')].find((x) => spot(x) === had);
    if (f) f.focus({ preventScroll: true });
    pressed();
  }
  const pressed = () => ui.mark.setAttribute('aria-pressed', String(!!view.id && record(view.t).m.includes(view.id)));
  function drawer(open) {
    if (ui.scrim.hidden === !open) return;
    ui.scrim.hidden = !open;
    ui.toc.classList.toggle('is-open', open);
    ui.menu.setAttribute('aria-expanded', String(open));
    [ui.head, ui.page, ui.bar].forEach((x) => { x.inert = open; });
    if (!open) { ui.menu.focus(); return; }
    const to = ui.toc.querySelector('[aria-current]') || ui.toc.querySelector('summary');
    to.focus();
    to.scrollIntoView({ block: 'center' });
  }
  function bookmark() {
    const { t, id } = view, m = record(t).m, has = m.includes(id);
    if (!has && m.filter((x) => books[t].by[x]).length >= 50) { host.announce('You have 50 bookmarks. Remove one first.'); note('You have 50 bookmarks. Remove one first.'); return; }
    save(t, (e) => { if (has) e.m = e.m.filter((x) => x !== id); else add(t, e.m, id, 50); });
    marks();
    host.announce(has ? 'Bookmark removed.' : 'Bookmark added.');
  }
  function note(text) {
    if (ui.note) ui.note.remove();
    ui.note = el('p', 'rd-note', text);
    ui.head.after(ui.note);
    clearTimeout(timers.note);
    timers.note = setTimeout(() => { if (ui.note) ui.note.remove(); }, 5000);
  }

  /* ---------- a section ---------- */
  const code = (h, cls = 'rd-code') => el('pre', cls, attrs(el('code', '', html(h)), { translate: 'no' }));
  /** An `output` of SQL that is drawn with a line under its head is a table (R107). */
  function drawn(text) {
    const lines = text.split('\n').filter((x) => x.trim()), cells = (x) => x.split('|').map((c) => c.trim());
    if (lines.length < 2 || !/^\s*-+(\+-+)*\s*$/.test(lines[1])) return null;
    return table({ columns: cells(lines[0]), rows: lines.slice(2).map((x) => cells(x).map((v) => (v === 'NULL' ? null : String(Number(v)) === v ? Number(v) : v))) });
  }
  function codeBlock(b, t) {
    const box = el('div', 'rd-codebox');
    if (b.kind === 'danger') box.append(el('p', 'rd-k is-bad', 'Do not do this:'));
    if (b.async) box.append(el('p', 'rd-k', 'Inside an async function:'));
    box.append(code(b.h, 'rd-code' + (b.kind === 'danger' ? ' is-bad' : '')));
    const rows = t === 'sql' && b.out ? drawn(b.out) : null, then = b.out != null;
    if (rows) box.append(el('p', 'rd-k', 'The answer:'), ...rows.filter(Boolean));
    else if (then) box.append(el('p', 'rd-k', t === 'sql' ? 'The answer:' : 'The screen shows:'), samp(b.out));
    if (b.warn) box.append(el('p', 'rd-k', 'The compiler warns:'), samp(b.warn, ' is-said'));
    // Rust can refuse a program, or stop while it runs.
    const says = then ? 'Then it stops with an error:' : RUNS.includes(t) ? 'It stops with an error:' : t === 'rust' ? 'Rust stops here:' : 'The compiler refuses it:';
    if (b.error) box.append(el('p', 'rd-k is-bad', says), samp(b.error, ' is-said'));
    return box;
  }
  let nth = 0;
  function widget(b, ctx) {
    const title = b.title || (b.t === 'check' ? 'Check yourself' : 'Try it'), h = attrs(el('h3', '', ...rich(title)), { id: 'rd-w' + ++nth });
    const body = el('div', 'rd-wb'), head = el('div', 'rd-wh', attrs(el('span', 'hud-diamond'), { 'aria-hidden': 'true' }), h);
    const kind = b.t === 'check' ? 'check' : b.kind, box = attrs(el('section', 'rd-w hud-panel', head, body), { 'aria-labelledby': h.id, 'data-r-kind': kind });
    const plain = () => {
      const text = String(b.text || ''), rest = text.startsWith(title + '\n') ? text.slice(title.length + 1) : text;
      body.replaceChildren(el('p', 'rd-small', 'This part could not start. Here is what it shows.'), attrs(el('pre', 'rd-plain', rest), { translate: 'no' }));
    };
    const safe = (fn) => (...a) => { try { return fn(...a); } catch (err) { console.warn('book widget:', err); plain(); } };
    safe(() => {
      if (!Object.prototype.hasOwnProperty.call(KINDS, kind)) throw new Error('no widget of the kind ' + kind);
      KINDS[kind](body, b, Object.assign({ head, safe, on: (target, type, fn) => target.addEventListener(type, safe(fn)) }, ctx));
    })();
    return box;
  }
  /** R178: a button that puts `text` on the clipboard, and says whether it did. */
  function copier(label, text) {
    if (!text.trim()) return null;
    const b = button('hud-btn', label, () => {
      const by = () => {   // no clipboard for this page: the way of older browsers, from a box that nobody sees
        const x = el('textarea', 'rd-sr');
        x.value = text;
        b.after(x);
        x.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (_) {}
        x.remove();
        b.focus({ preventScroll: true });
        return ok;
      };
      (navigator.clipboard ? navigator.clipboard.writeText(text).then(() => true, by) : Promise.resolve(by())).then((ok) => {
        b.textContent = ok ? 'Copied' : 'This browser did not copy it. Mark the text and copy it yourself';
        host.announce(b.textContent);
        setTimeout(() => { b.textContent = label; }, ok ? 2000 : 8000);
      });
    });
    return b;
  }
  function draw(blocks, ctx) {
    return blocks.flatMap((b) => {
      if (b.t === 'html') return [...html(b.h).children];
      // `name`: the file that these lines come from, with what build.py says about them.
      if (b.t === 'text') return [el('div', 'rd-codebox', b.name && el('p', 'rd-k', `The file ${b.name}:`), b.copy && copier('Copy this text', html(b.h).textContent), code(b.h, 'rd-out'))];
      const lang = b.lang || ctx.track;
      return b.t === 'code' ? [codeBlock(b, lang)] : [widget(b, Object.assign({ blocks, lang }, ctx))];
    });
  }
  /** What the page of the learner's own work asks about a book (READER.md 8.4). */
  const workOf = (t) => ({
    book: t, title: book(t).title || name(t), clean, record: () => record(t), save: (fn) => save(t, fn),
    where: (id) => { const [s, c] = id.split('/'), sec = book(t).by[s], w = sec && (sec.blocks || []).find((x) => x.id === c); return w && { at: `${sec.no} ${sec.title}`, title: w.title || 'Your turn' }; },
    sections: (ids) => book(t).list.filter((s) => ids.has(s.id)).map((s) => s.id),
    link: (id) => { const s = book(t).by[id]; return s && s.no ? link(`${s.no} ${s.title}`, 'book', t, id) : null; },
    marks() { if (view && view.t === t) marks(); },
    panel: () => toWork(t),
    loaded() {
      marks();
      const list = ui.page.querySelector('.rd-inline'), go = ui.page.querySelector('.rd-go');
      if (list) list.replaceChildren(contents(t, true));
      if (go) go.replaceChildren(...starts(t));
      const got = host.award();
      if (got) host.announce(got);
    },
  });
  /** To the panel "Keep a copy of your work": on this page, or else on the contents page. */
  function toWork(t) {
    const h = ui.page.querySelector('.rd-keep h3');
    if (!h) { host.go({ k: 'book', t, id: '', work: true }); return; }
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
    h.scrollIntoView({ block: 'start' });
  }
  function column(t, s) {
    const key = t + ' ' + s.id;
    let col = pages.get(key);
    pages.delete(key);
    if (!col) {
      const b = book(t), before = b.list[s.at - 1], after = b.list[s.at + 1], c = s.chapter;
      col = el('article', 'rd-col');
      col.style.setProperty('--panel-accent', `var(${TIER[c.tier] || '--h-up'})`);
      col.append(el('p', 'rd-crumb', el('b', '', c.title), `, section ${s.nth} of ${c.list.length}.` + (s.min ? ` About ${s.min} minute${s.min > 1 ? 's' : ''}.` : '')),
        attrs(el('h1', '', s.title), { tabindex: '-1' }));
      const body = draw(s.blocks || [], { host, track: t, section: s.id, done: () => finished(t, s) });
      if (body[0] && body[0].tagName === 'P') body[0].classList.add('rd-lead');
      col.append(...(body.length ? body : [el('p', 'rd-lead', 'This section is not written yet.')]), el('i', 'rd-end'));
      if (host.work && (s.blocks || []).some((x) => x.d && x.d.checks)) col.append(host.work.panel(workOf(t)));
      const nav = attrs(el('nav', 'rd-next'), { 'aria-label': 'Previous and next section' });
      const go = (sec, word) => { const a = link('', 'book', t, sec.id); a.append(el('small', '', word), `${sec.no} ${sec.title}`); if (word === 'Next') a.dataset.rNext = ''; return a; };
      nav.append(before ? go(before, 'Previous') : el('span'), after ? go(after, 'Next') : button('hud-btn', 'Back to the terminal', () => { wasRead(t, s); host.onClose('back'); }));
      col.append(nav);
    }
    pages.set(key, col);
    if (pages.size > KEEP) pages.delete(pages.keys().next().value);
    if (host.work) host.work.sync(col);
    python(col);
    questions(col);
    away(col);
    return col;
  }
  /** A link to a book that this page has not is plain text. */
  function away(box) {
    box.querySelectorAll('a[href^="#book/"]').forEach((a) => {
      const [, t, id] = a.getAttribute('href').split('/');
      if (t !== view.t && !host.section(t, id)) a.replaceWith(...a.childNodes);
    });
  }
  /** The ways on from the contents page: the first page that was not read, and the one that was open last. */
  function starts(t) {
    const b = book(t), rec = record(t), first = b.list.find((s) => !state(rec, s)) || b.list[0], last = b.list.find((s) => s.id === rec.s);
    const a = link(`${rec.r.length ? 'Go on with' : 'Start with'} ${first.no} ${first.title}`, 'book', t, first.id);
    a.className = 'hud-btn rd-start';
    return [el('p', '', a), last && last !== first ? el('p', '', 'You were last on ', link(`${last.no} ${last.title}`, 'book', t, last.id), '.') : '',
      host.work ? el('p', '', button('hud-btn', 'Keep a copy of your work, or load one', () => toWork(t))) : ''].filter(Boolean);
  }
  function front(t, no) {
    const b = book(t), col = el('article', 'rd-col');
    col.append(attrs(el('h1', '', b.title || name(t)), { tabindex: '-1' }));
    if (no) col.append(attrs(el('p', 'rd-lead', `There is no section ${no} in this book.`), { role: 'status' }));
    col.append(...draw(b.welcome, { host, track: t, section: '', done: () => '' }));
    col.append(el('div', 'rd-go', ...starts(t)), el('div', 'rd-toc rd-inline', contents(t, true)));
    if (host.work) col.append(host.work.panel(workOf(t), true));
    questions(col);
    return col;
  }
  /** Questions named in the text (R24). A locked one is plain text. The page says each reason once:
      that of a tier in brackets, that of a whole locked track in a line below the paragraph. */
  function questions(box) {
    const told = new Set();
    box.querySelectorAll('.rd-shut').forEach((n) => n.remove());
    box.querySelectorAll('[data-r-qid]').forEach((q) => {
      const s = host.questionState(q.dataset.rQid), locked = s.state === 'locked', text = q.dataset.rText || (q.dataset.rText = q.textContent);
      const why = locked && s.why, whole = why && !why.startsWith('opens after');
      q.textContent = text + (whole ? ' (locked)' : why && !told.has(why) ? ` (${why.replace(/ \((.*)\)$/, '; $1')})` : '');
      if (whole && !told.has(why)) {
        let at = q;
        while (at.parentNode !== box) at = at.parentNode;
        at.after(el('p', 'rd-k rd-shut', `Locked for now: ${why}. You can read on without it.`));
      }
      if (why) { told.add(why); q.title = why; } else q.removeAttribute('title');
      q.classList.toggle('is-locked', locked);
      if (locked) { q.removeAttribute('role'); q.removeAttribute('tabindex'); } else attrs(q, { role: 'link', tabindex: '0' });
    });
  }
  function side(t, s) {
    const col = ui.page.querySelector('.rd-col'), heads = [...col.querySelectorAll('h2, .rd-wh h3')].filter((h, i, all) => !i || h.textContent !== all[i - 1].textContent);
    ui.side.replaceChildren();
    if (heads.length) {
      ui.side.append(el('h2', '', 'In this section'), el('ol', '', ...heads.map((h) => el('li', '', button('', h.textContent, () => {
        h.tabIndex = -1; h.scrollIntoView({ block: 'start' }); h.focus({ preventScroll: true });
      })))));
    }
    const words = () => {
      const g = glossary[t], list = g ? g.entries.filter((e) => e.section === s.id) : [];
      if (list.length && view && view.id === s.id) ui.side.append(el('h2', '', 'New words here'), el('ul', '', ...list.map((e) => el('li', '', link(e.term, 'glossary', t, e.id)))));
    };
    if (glossary[t]) words(); else entries(t).then(words).catch(() => {});
  }
  function step(n) {
    const b = book(view.t), s = b.by[view.id], to = s ? b.list[s.at + n] : n > 0 ? b.list[0] : null;
    if (s && n > 0) wasRead(view.t, s);
    if (to) host.go({ k: 'book', t: view.t, id: to.id }); else if (n > 0) host.onClose('back');
  }
  function other() {
    if (view.k === 'book') host.go({ k: 'glossary', t: view.t, id: '' });
    else host.go(lastBook ? { k: 'book', t: lastBook.t, id: lastBook.id, last: true } : { k: 'book', t: host.section(view.t, '1.1') ? view.t : 'cpp', id: '' });
  }

  /* ---------- words: the card (READER.md 5.7) ---------- */
  function entries(t) {
    return glossary[t] ? Promise.resolve(glossary[t]) : host.data('glossary', t).then((g) => {
      if (g.schema !== window.GhostReader.schema) throw new Error('schema');
      return (glossary[t] = g);
    });
  }
  function closeCard() {
    clearTimeout(timers.shut); clearTimeout(timers.look);   // not `open`: that is the next word (R116)
    if (!card) return;
    const c = card;
    card = null;
    c.box.remove();
    if (c.at.dataset.rTerm) c.at.setAttribute('aria-expanded', 'false');
  }
  /** Beside `at`, inside the window; at the bottom of a phone the style docks it. */
  function place(c) {
    if (window.matchMedia('(max-width: 600px)').matches) { c.box.style.left = c.box.style.top = ''; return; }
    const a = c.at.getClientRects()[0] || c.at.getBoundingClientRect(), w = c.box.offsetWidth, h = c.box.offsetHeight, W = document.documentElement.clientWidth, H = window.innerHeight - (wide() ? 8 : 60);
    const below = a.bottom + 8 + h <= H || a.top - 8 - h < 56;
    c.box.style.left = Math.max(8, Math.min(a.left, W - w - 8)) + 'px';
    c.box.style.top = Math.max(56, Math.min(below ? a.bottom + 8 : a.top - 8 - h, H - h)) + 'px';
  }
  function popup(at, label, kids, hover) {
    closeCard();
    const box = attrs(el('div', 'rd-card', ...kids), { role: 'group', 'aria-label': label });
    card = { at, box, hover };
    box.append(button('rd-x', 'Close', () => { closeCard(); at.focus({ preventScroll: true }); }, '\u00d7'));
    at.after(box);
    place(card);
    // On a small screen the card can cover its own word: the word goes to the top.
    const a = at.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (!hover && b.top < a.bottom && b.bottom > a.top) { ui.page.scrollTop += a.top - ui.page.getBoundingClientRect().top - 8; place(card); }
    return card;
  }
  function openTerm(a, hover) {
    const t = view.t, id = a.dataset.rTerm, now = view;
    entries(t).then((g) => {
      if (!root || view !== now || !a.isConnected || (card && card.at === a)) return;
      if (hover && (!a.matches(':hover') || (card && !card.hover))) return;   // gone by now, or a card that stays (R118)
      const e = g.entries.find((x) => x.id === id), s = e && host.section(t, e.section);
      if (!e) { host.announce('This word is not in the glossary yet.'); return; }
      const kids = [el('b', 'rd-term', e.term), el('p', '', html(e.h)), code(e.x), link('Open in the glossary', 'glossary', t, e.id)];
      if (s && s.id !== view.id) kids.push(link(`Taught in ${s.no} ${s.title}`, 'book', t, s.id, e.id));
      // A word in a card goes with that card: the new one hangs on the same word of the page.
      const inside = card && card.box.contains(a), at = inside ? card.at : a;
      popup(at, e.term, kids, hover).seen = () => { const x = host.looked(t, e.id); if (x) host.announce(x); };
      if (at.dataset.rTerm) at.setAttribute('aria-expanded', 'true');
      if (inside && !hover) at.focus({ preventScroll: true });
      if (hover) timers.look = setTimeout(() => { try { card.seen(); } catch (err) { trouble(err); } }, 1000);
      const got = hover ? '' : host.looked(t, e.id);
      host.announce(`${e.term}: ${e.def}${got ? ' ' + got : ''}`);
    }, (err) => {
      if (view !== now) return;
      const text = err.message === 'schema' ? 'The book was updated. Reload the page to read it.' : navigator.onLine ? 'The glossary did not load. Check the connection.' : 'Connect once to download this glossary. After that it works offline.';
      note(text);
      if (!hover) host.announce(text);
    }).catch(trouble);
  }
  function over(e) {
    if (e.pointerType !== 'mouse') return;
    const a = e.target.closest('[data-r-term]');
    if (card && (card.box.contains(e.target) || a === card.at)) { clearTimeout(timers.shut); return; }
    if (!a) return;
    clearTimeout(timers.open);
    timers.open = setTimeout(() => openTerm(a, true), 250);
  }
  function out(e) {
    if (e.pointerType !== 'mouse') return;
    const to = e.relatedTarget, a = e.target.closest('[data-r-term]');
    if (a && !a.contains(to)) clearTimeout(timers.open);
    if (card && card.hover && !card.box.contains(to) && !card.at.contains(to)) { clearTimeout(timers.shut); timers.shut = setTimeout(closeCard, 200); }
  }

  /* ---------- clicks on anything drawn from data ---------- */
  function clicked(e) {
    const term = e.target.closest('[data-r-term]'), q = e.target.closest('[data-r-qid]'), a = e.target.closest('a[href^="#"]');
    if (card && !card.box.contains(e.target) && term !== card.at) closeCard();
    if (term) {
      e.preventDefault();
      clearTimeout(timers.open);
      if (!card || card.at !== term) openTerm(term, false);
      else if (!card.hover) closeCard();
      else {   // the card of a hover stays from now on; it was read out already (R119)
        clearTimeout(timers.shut); clearTimeout(timers.look);
        card.hover = false;
        card.seen();
      }
      return;
    }
    if (q) {
      e.preventDefault();
      if (!q.classList.contains('is-locked') && host.gotoFromBook(q.dataset.rQid) === 'ask') ask(q);
      return;
    }
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const m = /^#(book|glossary)\/([a-z]+)(?:\/([a-z0-9.-]+))?$/.exec(a.getAttribute('href'));
    if (!m) return;
    e.preventDefault();
    if (a.dataset.rNext !== undefined && view.k === 'book' && view.id) wasRead(view.t, books[view.t].by[view.id]);
    if (view.k === m[1] && view.t === m[2] && view.id === (m[3] || '')) { drawer(false); return; }
    host.go({ k: m[1], t: m[2], id: m[3] || '', term: a.dataset.rWord || '' });
  }
  function ask(q) {
    const id = q.dataset.rQid, yes = button('hud-btn', 'Leave it and go', () => host.gotoFromBook(id, true));
    popup(q, 'Leave the question', [el('p', '', 'Leave the question you are on? Your typed text will be cleared.'), yes, button('hud-btn', 'Stay here', () => { closeCard(); q.focus(); })]);
    yes.focus();
  }

  /* ---------- the glossary page (READER.md 6) ---------- */
  const bare = (s) => String(s).replace(/^std::(?=.)/i, ''), key = (s) => bare(s).toLowerCase().replace(/[\s_-]/g, '');
  /** The entry that is called `word`, or undefined. */
  function find(g, word) {
    const k = key(word), names = (e) => [e.id, e.term, ...e.also, ...e.keys];
    return g.entries.find((e) => key(e.term) === k) || g.entries.find((e) => names(e).some((w) => key(w) === k));
  }
  /** Exact, then starting with it, then containing it, then in the meaning (R126). */
  function search(g, word) {
    const plain = (s) => s.toLowerCase().replace(/[\s_-]+/g, ' ').trim(), k = key(word), low = plain(word);
    if (!k) return g.entries;
    const rank = (e) => {
      const n = [e.term, e.id, ...e.also, ...e.keys].map(key);
      return n.includes(k) ? 0 : n.some((w) => w.startsWith(k)) ? 1 : n.some((w) => w.includes(k)) ? 2 : plain(e.def).includes(low) ? 3 : 4;
    };
    return g.entries.map((e) => [rank(e), e]).filter(([r]) => r < 4).sort((a, b) => a[0] - b[0]).map(([, e]) => e);
  }
  const letter = (e) => { const c = bare(e.term)[0].toUpperCase(); return c >= 'A' && c <= 'Z' ? c : 'Symbols'; };
  function wordList(t) {
    const g = glossary[t], word = asked[t] || '', hits = search(g, word), ul = ui.words;
    ui.count.textContent = hits.length ? `${hits.length} of ${g.entries.length} words` : 'No word like that yet. Try a shorter part of it.';
    ui.clear.hidden = !word;
    const items = [];
    let last = '';
    const sorted = key(word) ? hits : [...hits].sort((a, b) => (letter(a) === 'Symbols' ? 0 : 1) - (letter(b) === 'Symbols' ? 0 : 1) || bare(a.term).localeCompare(bare(b.term), 'en', { sensitivity: 'base' }));
    sorted.forEach((e) => {
      if (!key(word) && letter(e) !== last) { last = letter(e); items.push(attrs(el('li', 'rd-letter', last), { 'aria-hidden': 'true' })); }
      const b = link(e.term, 'glossary', t, e.id);
      if (view.id === e.id) b.setAttribute('aria-current', 'true');
      b.tabIndex = -1;
      items.push(el('li', '', b));
    });
    ul.replaceChildren(...items);
    const stop = ul.querySelector('[aria-current]') || ul.querySelector('a');
    if (stop) stop.tabIndex = 0;
  }
  function glossaryPage(t) {
    const pick = attrs(el('select', 'rd-find'), { 'aria-label': 'Glossary of' }), box = attrs(el('input', 'rd-find'), { type: 'text', id: 'rd-find', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search' });
    host.glossaries.forEach((x) => { const o = el('option', '', titleOf(x)); o.value = x; o.selected = x === t; pick.append(o); });
    ui.find = box;
    ui.count = attrs(el('p', 'rd-count'), { role: 'status' });
    ui.words = el('ul', 'rd-words');
    ui.clear = button('hud-btn rd-clear', 'Clear', () => { asked[view.t] = box.value = ''; wordList(view.t); box.focus(); });
    box.value = asked[t] || '';
    on(pick, 'change', () => host.go({ k: 'glossary', t: pick.value, id: '', kept: { word: box.value } }));
    on(box, 'input', () => { asked[view.t] = box.value; wordList(view.t); });
    const rows = () => [...ui.words.querySelectorAll('a')];
    const to = (a) => { if (!a) return; rows().forEach((x) => { x.tabIndex = -1; }); a.tabIndex = 0; a.focus(); };
    on(box, 'keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); to(rows()[0]); }
      if (e.key === 'Enter' && !e.isComposing && asked[view.t] && rows()[0]) rows()[0].click();
    });
    on(ui.words, 'keydown', (e) => {
      const list = rows(), at = list.indexOf(e.target), d = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: list.length - 1 }[e.key];
      if (d === undefined || at < 0) return;
      e.preventDefault();
      if (d < 0) box.focus(); else to(list[Math.min(d, list.length - 1)]);
    });
    const side = attrs(el('nav', 'rd-toc rd-gside', el('div', 'rd-pick', pick), attrs(el('label', '', 'Find a word'), { for: 'rd-find' }), box, el('div', 'rd-row', ui.count, ui.clear), ui.words), { 'aria-label': 'Words' });
    ui.toc.replaceWith(side);
    ui.toc = side;
  }
  function entry(t, e) {
    const col = el('article', 'rd-col'), g = glossary[t], dl = el('dl');
    const all = link('All words', 'glossary', t, '');
    all.className = 'hud-btn rd-all';
    col.append(all);
    if (!e) {
      col.append(attrs(el('h1', '', `${titleOf(t)} glossary`), { tabindex: '-1' }), el('p', '', `${g.entries.length} words. Pick one from the list, or search for it.`));
      return col;
    }
    const row = (title, ...kids) => dl.append(el('dt', '', title), ...kids.map((k) => el('dd', '', k)));
    col.append(attrs(el('h1', '', e.term), { tabindex: '-1' }), el('p', 'rd-lead', html(e.h)), code(e.x), dl);
    if (e.also.length) row('Also called', e.also.join(', '));
    const s = host.section(t, e.section), n = /_beg_(\d+)$/.exec(e.section);
    if (s) row('Taught in', link(`${s.no} ${s.title}`, 'book', t, s.id, e.id));
    else if (n) { const q = el('a', '', `Absolute Beginner, item ${Number(n[1])}`); q.dataset.rQid = e.section; row('Taught in', q); }
    if (e.q.length) {
      row('Used in', ...e.q.slice(0, 8).map((id) => { const q = el('a', '', id); q.dataset.rQid = id; return q; }), ...(e.q.length > 8 ? [`and ${e.q.length - 8} more`] : []));
    }
    const see = e.see.map((id) => g.entries.find((x) => x.id === id)).filter(Boolean);
    if (see.length) row('See also', ...see.map((x) => link(x.term, 'glossary', t, x.id)));
    questions(col);
    return col;
  }

  /* ---------- widgets: what they share (READER.md 5.1) ---------- */
  const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  /** Text of the book, `code` between backticks. */
  const rich = (text) => String(text).split('`').map((x, i) => (i % 2 ? coded(x) : x));
  const para = (cls, text) => el('p', cls, ...rich(text));
  const live = (cls) => attrs(el('div', cls), { role: 'status' });
  const samp = (text, more = '') => el('pre', 'rd-out' + more, attrs(el('samp', '', text), { translate: 'no' }));
  const coded = (text) => attrs(el('code', '', text), { translate: 'no' });
  /** An option of a question: words, or code (as build.py decides it). */
  const prose = (text) => /\S\s+\S/.test(text) && !/[;=(){}<>[\]"]|::|[&*]$/.test(text.replace(/`[^`]*`/g, 'x'));
  /** A control that is off keeps the focus, so nobody loses their place (R75). */
  const turnOff = (b, yes) => attrs(b, { 'aria-disabled': String(!!yes) });
  /** A key that is held down presses once: the next one would be another try. */
  const held = (e) => e.repeat && e.key === 'Enter' && !e.preventDefault();
  const isOff = (b) => b.getAttribute('aria-disabled') === 'true';
  function control(ctx, label, fn, main) {
    const b = el('button', 'hud-btn' + (main ? ' rd-main-btn' : ''), label);
    b.type = 'button';
    ctx.on(b, 'keydown', held);
    ctx.on(b, 'click', () => { if (!isOff(b)) fn(); });
    return b;
  }
  /** One result, as one message: a tone (ok, no or none), a headline and what follows. */
  function tell(box, tone, title, ...kids) {
    box.className = 'rd-res' + (tone ? ' is-' + tone : '');
    box.replaceChildren(...(title ? [el('p', 'rd-res-t', ...[].concat(title))] : []), ...kids.filter(Boolean));
    if (box.isConnected) host.motion.reveal(box.children, { y: 4, duration: 180 });
  }
  /** All of `texts` in one place, hidden: the box is as high as the longest of them. */
  const sizers = (texts, draw) => texts.map((t) => attrs(el('div', 'rd-size', ...draw(t)), { 'aria-hidden': 'true' }));
  const DASHES = { '\u2014': '--', '\u2018': "'", '\u2019': "'", '\u201a': "'", '\u201b': "'", '\u201c': '"', '\u201d': '"', '\u201e': '"', '\u201f': '"' };
  /** What phone keyboards change, put right outside the texts of the code (R88); and what to say. */
  const TEXT = { python: /"""(?:\\[^]|[^\\])*?"""|'''(?:\\[^]|[^\\])*?'''/, javascript: /`(?:\\[^]|[^`\\])*`/ };
  function straight(code, lang) {
    const own = TEXT[lang];
    let said = '';
    const s = code.replace(new RegExp((own ? own.source + '|' : '') + /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|[\u2014\u2018-\u201f]|[\u00a0\u2000-\u200a\u202f\u3000]|[\u200b-\u200f\u2060\ufeff]/.source, 'g'), (m) => {
      if (m.length > 1) return m;
      said = DASHES[m] ? 'Your keyboard typed curly quotes or a long dash. Code needs the plain ones, so they were changed for you.' : said || 'There was a special space or a hidden character. It was changed for you.';
      return DASHES[m] || (/[\u200b-\u200f\u2060\ufeff]/.test(m) ? '' : ' ');
    });
    return [s, said];
  }

  /* ---------- anatomy (READER.md 5.3) ---------- */
  const SPOKEN = { '->': 'arrow', '=>': 'arrow', '!=': 'not equal', '<=': 'less than or equal', '>=': 'greater than or equal', '+=': 'plus equals', '-=': 'minus equals', '*=': 'star equals',
    ';': 'semicolon', '=': 'equals sign', '<': 'less-than sign', '>': 'greater-than sign', '(': 'round bracket', ')': 'closing round bracket', '{': 'brace', '}': 'closing brace', '[': 'square bracket', ']': 'closing square bracket',
    ',': 'comma', '.': 'dot', ':': 'colon', '&': 'ampersand', '*': 'star', '+': 'plus sign', '-': 'minus sign', '/': 'slash', '%': 'percent sign', '!': 'exclamation mark', '?': 'question mark', '|': 'bar', '~': 'tilde', '#': 'hash',
    '"': 'quote mark', "'": 'single quote mark', '`': 'backtick', '\\': 'backslash', '@': 'at sign', '$': 'dollar sign', '^': 'caret' };
  /** Signs as words: many screen readers leave them out (R92). The same sign twice is "two colons". */
  const spoken = (text) => text.replace(/\d+\.\d+|[<>:&|+[\]=-]{2}|[^\w\s]/g, (m) => (/^\d/.test(m) ? m : m[1] && m[0] === m[1] ? ` two ${SPOKEN[m[0]]}s ` : SPOKEN[m] ? ` ${SPOKEN[m]} ` : m.length < 2 ? m : [...m].map((c) => ` ${SPOKEN[c]} `).join(''))).replace(/\s+/g, ' ').trim();
  KINDS.anatomy = (box, b, ctx) => {
    const { code: lines, pieces } = b.d, n = pieces.length, text = lines.join('\n');
    const bar = attrs(el('div', 'rd-parts'), { role: 'toolbar', 'aria-label': 'The pieces of the code' }), say = live('rd-say'), more = el('p', 'rd-small rd-word');
    const sentence = ([t, name, meaning]) => [coded(t), ` ${name[0].toUpperCase()}${name.slice(1)}. `, ...rich(meaning)];
    let at = 0, row = null;
    const all = pieces.map((p, i) => {
      const from = text.indexOf(p[0], at), before = text.slice(at, from);
      if (from < 0) throw new Error('piece');
      if (!row || before.includes('\n')) {
        row = el('div', 'rd-line');
        row.style.paddingLeft = Math.min(8, /[^\n]*$/.exec(text.slice(0, from))[0].length) + 'ch';
        bar.append(row);
      }
      at = from + p[0].length;
      const name = spoken(p[0]), a = attrs(el('button', '', p[0]), { type: 'button', 'aria-pressed': 'false', translate: 'no', 'aria-label': `${name}, ${p[1].replace(/^the /, '') === name ? '' : p[1] + ', '}${i + 1} of ${n}` });
      a.tabIndex = i ? -1 : 0;
      ctx.on(a, 'click', () => {
        all.forEach((x) => { x.setAttribute('aria-pressed', String(x === a)); x.tabIndex = x === a ? 0 : -1; });
        a.classList.add('is-seen');
        say.replaceChildren(...sentence(p));
        more.replaceChildren(...(p[3] ? [attrs(el('a', '', 'More about this word'), { role: 'button', href: address('glossary', ctx.track, p[3]), 'data-r-term': p[3], 'aria-expanded': 'false' })] : []));
      });
      row.append(a);
      return a;
    });
    ctx.on(bar, 'keydown', (e) => {
      const i = all.indexOf(e.target), to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
      if (i < 0 || to === undefined || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      e.preventDefault();
      const next = all[Math.max(0, Math.min(n - 1, to))];
      all.forEach((x) => { x.tabIndex = x === next ? 0 : -1; });
      next.focus();
    });
    say.append(`${COUNT[n] || n} pieces. Start with the first one.`);
    box.append(bar, el('div', 'rd-stackbox', ...sizers(pieces, sentence), say));
    if (pieces.some((p) => p[3])) box.append(more);
  };

  /* ---------- questions: predict, spot, checkpoint (READER.md 5.4, 5.6) ---------- */
  const codeLines = (list) => code(list.join('\n'));
  /** One question. `end`: it belongs to a checkpoint, so nothing is given away unasked (R111). */
  function question(ctx, box, item, end) {
    const name = 'rd-q' + ++nth, spot = item.fmt === 'spot_mistake', fill = item.fmt === 'fill_gap', out = live('rd-res'), row = el('div', 'rd-btns');
    const q = fill || !(item.options || spot) ? el('div', 'rd-ask', attrs(para('rd-prompt', item.prompt), { id: name })) : el('fieldset', 'rd-ask', el('legend', 'rd-prompt', ...rich(item.prompt)));
    if (item.prompt.replace(/`/g, '') === ctx.head.querySelector('h3').textContent) q.firstChild.classList.add('rd-sr');   // the title of the widget says it
    const lang = item.lang || ctx.lang, inputs = [], options = [], correct = item.options && item.options.find((o) => o.ok).text;
    /** Is an option words, or code? In a `predict` the right one is the exact output, or words about an error (B46). */
    const about = (text) => /\berror\b|not compile|^Nothing/.test(text), words = (text) => !text.includes('\n') && (item.fmt === 'predict' ? about(text) || (prose(text) && (about(correct) || !prose(correct))) : prose(text));
    let tries = 0, over = false;
    if (item.given) q.append(el('p', 'rd-k', 'This is there already:'), codeLines(item.given));
    if (item.h && !spot) q.append(codeLines(item.h));
    const field = (label, size) => {
      const f = attrs(el('input', 'rd-field'), { type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', maxlength: '400', 'aria-label': label, 'aria-describedby': name });
      f.style.width = `calc(${Math.max(6, Math.min(24, size + 2))}ch + 20px)`;
      ctx.on(f, 'input', () => { f.classList.remove('is-bad'); ready(); });
      ctx.on(f, 'keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (!e.repeat && !over && !isOff(check)) press(); } });
      inputs.push(f);
      return f;
    };
    if (fill) {
      const body = attrs(el('div', 'rd-code rd-gaps'), { translate: 'no' });
      item.code.forEach((l) => body.append(el('div', '', ...l.split(/\[\[(\d)\]\]/).map((x, i) => (i % 2
        ? el('span', 'rd-gap', field(`Gap ${x}: ${item.blanks[x - 1].label}`, item.blanks[x - 1].accept[0].length), attrs(el('small', '', item.blanks[x - 1].label), { 'aria-hidden': 'true' })) : x)))));
      q.append(body);
    } else if (item.options || spot) {
      (spot ? item.h : item.options).forEach((o, i) => {
        const r = attrs(el('input'), { type: 'radio', name, value: String(i) }), mark = el('span', 'rd-mk');
        const what = spot ? el('span', 'rd-ot', el('span', 'rd-n', String(i + 1), hidden(':')), ' ', attrs(el('code', '', html(o || ' ')), { translate: 'no' }))
          : words(o.text) ? el('span', 'rd-ot is-prose', ...rich(o.text)) : attrs(el('code', 'rd-ot', o.text.replace(/`/g, '')), { translate: 'no' });
        const l = el('label', 'rd-opt' + (spot ? ' is-line' : ''), r, what, mark);
        ctx.on(r, 'change', () => { if (end) tell(out, ''); ready(); });
        options.push({ l, r, mark });
        q.append(l);
      });
    } else q.append(el('p', 'rd-typed', field(item.prompt.replace(/`/g, ''), String(item.expect).length)));
    const right = spot ? item.answer - 1 : item.options ? item.options.findIndex((o) => o.ok) : -1;
    const chosen = () => options.findIndex((o) => o.r.checked);
    const ready = () => turnOff(check, options.length ? chosen() < 0 : inputs.some((f) => !f.value.trim()));
    const lock = (yes) => { over = yes; options.forEach((o) => { o.r.disabled = yes; }); inputs.forEach((f) => { f.readOnly = yes; }); };
    const mark = (i, cls, word) => { if (options[i]) { options[i].l.classList.add(cls); options[i].mark.textContent = word; } };
    const unmark = () => options.forEach((o) => { o.l.classList.remove('is-right', 'is-tried'); o.mark.textContent = ''; });
    const gives = lang === 'sql' ? 'The answer is ' : 'It prints ';
    /** The words for the right answer: what it prints, or which line it is. */
    const answer = () => (spot ? [`It is line ${item.answer}.`] : item.options ? (words(correct) ? rich(correct)
      : [item.fmt === 'predict' ? gives : 'It is ', attrs(el('code', correct.includes('\n') ? 'is-lines' : '', correct), { translate: 'no' })]) : fill ? ['One way to fill it.'] : [gives, coded(String(item.expect))]);
    const it = spot || !end || item.fmt === 'predict' ? (spot ? 'This line' : item.options && words(correct) ? 'This is what happens' : lang === 'sql' ? 'This comes back' : 'It prints this') : 'This one';
    const why = (text = item.why) => String(text).replace(/^Yes[.,!] (.)/, (m, c) => c.toUpperCase());
    const fixed = () => item.fix && el('p', '', 'Put right: ', coded(item.fix));
    const again = () => {
      lock(false); unmark();
      options.forEach((o) => { o.r.checked = false; });
      inputs.forEach((f) => { f.value = ''; f.classList.remove('is-bad'); });
      tell(out, '');
      check.textContent = 'Check';
      show.hidden = end && tries < 2;
      ready();
      (inputs[0] || options[0].r).focus();
    };
    const finish = () => {
      lock(true);
      show.hidden = true;
      if (!end || !q.dataset.rRight) check.textContent = 'Try again'; else { check.textContent = 'Done'; turnOff(check, true); }
    };
    const reveal = () => {
      unmark();
      mark(right, 'is-right', it);
      if (fill) inputs.forEach((f, i) => { f.value = item.blanks[i].accept[0]; f.classList.remove('is-bad'); });
      tell(out, '', answer(), para('', why()), fixed());
      finish();
      turnOff(check, false);
      check.focus();
    };
    const press = () => {
      if (over) { again(); return; }
      const at = chosen(), typed = fill ? inputs.map((f) => f.value) : inputs.length ? inputs[0].value : spot ? String(at + 1) : String.fromCharCode(65 + at);
      const r = ctx.host.guided(item, typed, { lang, step: 0, misses: 0 });
      if (!r.graded) { tell(out, '', '', para('', r.detail.replace(/, then Enter\./, '.'))); return; }
      // R95: only the spaces differ, and nobody wrote a reply for this answer. `also`: right in other words, with its own reply.
      const bare = (x) => String(x).replace(/\s+/g, ''), also = (item.also || []).find(([x]) => bare(x).toLowerCase() === bare(typed).toLowerCase());
      if (also) r.ok = r.detail = ' '; else if (!r.ok && !fill && inputs.length && r.detail.endsWith(item.miss || 'one at a time.') && [item.expect, ...(item.accept || [])].some((x) => bare(x) === bare(typed))) r.detail = 'Nearly: check the spaces.';
      unmark();
      if (r.ok) {
        q.dataset.rRight = '1';
        mark(right, 'is-right', end ? 'Yes' : 'Your guess. ' + it);
        // What the engine adds, such as a note on curly quotes, comes last.
        const note = r.detail.split('\n').slice(1).filter((x) => x && x !== item.why).join(' ');
        const said = [also && para('', why(also[1])), para('', why()), note && para('', note), fixed()], more = end && end();
        finish();
        tell(out, 'ok', 'Yes', ...said, more && hidden(more));
        return;
      }
      tries++;
      if (end) {
        mark(at, 'is-tried', 'Not this one');
        if (r.blank) inputs[r.blank - 1].classList.add('is-bad');
        tell(out, 'no', 'Not yet', para('', (inputs.length > 1 && r.blank ? `Gap ${r.blank}. ` : '') + r.detail.replace(/^Not yet\. /, '')));
        show.hidden = tries < 2;
        return;
      }
      mark(right, 'is-right', it);
      mark(at, 'is-tried', 'Your guess');
      // The engine's own words are for a graded answer.
      const reason = r.detail.replace(/ Look at another one\.$|^Not yet\. (?:Follow the lines from the top, one at a time\.)?/, '');
      tell(out, '', answer(), reason && para('', (spot ? `Line ${at + 1}: ` : '') + reason), (spot || inputs.length) && para('', why()), fixed());
      finish();
    };
    const check = control(ctx, 'Check', press, true), show = control(ctx, end ? 'Show me' : 'I\u2019m not sure, show me', reveal);
    show.hidden = !!end;
    row.append(check, show);
    ready();
    box.append(q, row, out);
    return () => !!q.dataset.rRight;
  }
  KINDS.predict = KINDS.spot = (box, b, ctx) => { question(ctx, box, b.d); };
  KINDS.check = (box, b, ctx) => {
    const tag = el('span', 'rd-tag'), foot = attrs(el('p', 'rd-done'), { 'aria-hidden': 'true' }), all = [];
    const count = () => { const n = all.filter((is) => is()).length; tag.textContent = `${n} of ${b.d.length}`; return n; };
    /** Called at each right answer. After the last one, returns the words for the one message (R112). */
    const end = () => {
      if (count() < b.d.length) return '';
      const got = ctx.done();
      foot.textContent = 'Section done.' + (got ? ' ' + got : '');
      return ' ' + foot.textContent;
    };
    b.d.forEach((item) => { const one = el('div', 'rd-ck'); box.append(one); all.push(question(ctx, one, item, end)); });
    count();
    ctx.head.append(tag);
    box.append(foot);
  };

  /* ---------- cells (READER.md 5.2) ---------- */
  const TIMEOUT = /^(?:Execution timed out|query stopped) after (\d+)s/;
  /** The sum in a slot of `output`: + - * of whole numbers, slots and brackets (R82). No eval: the page forbids it. */
  function sum(text, values) {
    const toks = text.match(/\d+|\w+|[-+*()]/g) || [];
    let i = 0;
    const one = () => {
      const t = toks[i++];
      if (t === '-') return -one();
      if (t === '(') { const v = plus(); i++; return v; }
      const v = /^\d/.test(t) ? Number(t) : values[t];
      if (!Number.isFinite(v)) throw new Error('slot ' + t);
      return v;
    };
    const mul = () => { let v = one(); while (toks[i] === '*') { i++; v *= one(); } return v; };
    const plus = () => { let v = mul(); while (toks[i] === '+' || toks[i] === '-') v += toks[i++] === '+' ? mul() : -mul(); return v; };
    return plus();
  }
  let hasPython = false;
  /** Once Python is there, no cell says that it loads it (R86). */
  function python(box) {
    hasPython = hasPython || host.ready('python');
    if (hasPython) box.querySelectorAll('[data-r-loads]').forEach((b) => { b.textContent = 'Run'; delete b.dataset.rLoads; });
  }
  const SLOT = /\{\{(\w+):int (-?\d+)\.\.(-?\d+)=(-?\d+)\}\}/g;
  /** A whole number of C++. The lexer takes `08` and `5'` as well. */
  const WHOLE = /^(?:0|[1-9](?:'?\d)*|0(?:'?[0-7])+|0x[\da-f](?:'?[\da-f])*|0b[01](?:'?[01])*)$/i;
  /** What a program with slots prints, or why this page cannot tell (R82). */
  function vary(ctx, d) {
    const lang = titleOf(ctx.lang), toks = (s) => { const r = ctx.host.lex(ctx.lang, s); return r.err ? r : r.toks.map((t) => ({ t, v: [t.t, t.pre || '', t.t === 'num' ? t.raw : t.v].join(' '), slot: '' })); };
    const first = d.code.join('\n').replace(SLOT, (m, n, lo, hi, v) => v), want = toks(first), names = Object.keys(d.slots);
    let shift = 0;
    d.code.join('\n').replace(SLOT, (m, n, lo, hi, v, at) => {
      const t = want.find((x) => x.t.s === at + shift + (v[0] === '-' ? 1 : 0));
      if (!t) throw new Error('slot in no token');
      t.slot = n; t.minus = v[0] === '-';
      shift += v.length - m.length;
      return v;
    });
    // A minus sign in front of a slot belongs to its value.
    const plain = want.filter((t, i) => !(want[i + 1] && want[i + 1].minus));
    const fits = (got, target) => {
      const values = {};
      let k = 0;
      for (const w of target) {
        const minus = w.slot && d.slots[w.slot][0] < 0 && got[k] && got[k].t.v === '-' ? 1 : 0, g = got[k + minus];
        if (!g) return null;
        if (w.slot) {
          const n = g.t.isInt && g.t.ty === 'int' && WHOLE.test(g.t.raw) ? Number(g.t.big) * (minus ? -1 : 1) : NaN;
          if (!(n >= d.slots[w.slot][0] && n <= d.slots[w.slot][1])) return null;
          values[w.slot] = n;
        } else if (g.v !== w.v) return null;
        k += 1 + minus;
      }
      return k === got.length ? values : null;
    };
    const range = names.length === 1 ? `any whole number from ${d.slots[names[0]][0]} to ${d.slots[names[0]][1]}` : 'whole numbers: ' + names.map((n) => `${n} from ${d.slots[n][0]} to ${d.slots[n][1]}`).join(', ');
    return (code) => {
      const got = toks(code);
      if (got.err) {
        const word = /string/.test(got.err) ? 'a text has no closing `"`.' : /character/.test(got.err) ? "a `'` has no partner." : /comment/.test(got.err) ? 'a comment has no end.' : /octal/.test(got.err) ? 'a number that starts with 0 has no 8 or 9. Leave out the 0.' : got.err + '.';
        return { no: `${lang} would stop here: ${word}` };
      }
      const values = fits(got, plain);
      if (values) return { out: d.output.join('\n').replace(/\{\{(.*?)\}\}/g, (m, x) => String(sum(x.split(':')[0], values))) };
      if (plain.some((t, i) => t.t.v === ';' && fits(got, plain.filter((x, k) => k !== i)))) return { no: `${lang} would stop here: a \`;\` is missing.` };
      return { cannot: `I can\u2019t show that one. This page has no ${lang} compiler. It knows what this program prints for ${range}.` };
    };
  }
  /** At most 200 lines and 10,000 characters of a program's output (R87). */
  function printed(text) {
    const lines = text.replace(/\n$/, '').split('\n');
    let cut = lines.slice(0, 200).join('\n');
    if (cut.length > 10000) { cut = cut.slice(0, 10000); if (cut.includes('\n')) cut = cut.slice(0, cut.lastIndexOf('\n')); }
    const rest = lines.length - cut.split('\n').length;
    return [samp(cut), rest || cut.length < lines[0].length ? el('p', 'rd-small', rest ? `and ${rest} more line${rest > 1 ? 's' : ''}` : 'and more on this line') : null];
  }
  function table(set) {
    let room = 10000, cut = false;
    const cell = (v) => {
      if (v === null || v === undefined) return el('td', 'is-null', 'NULL');
      const all = String(v), s = all.slice(0, room);
      room -= s.length;
      cut = cut || s !== all;
      return el('td', typeof v === 'number' ? 'is-num' : '', s + (s === all ? '' : '\u2026'));
    }, rows = set.rows.length;
    const t = el('table', '', el('thead', '', el('tr', '', ...set.columns.map((c) => attrs(el('th', '', String(c)), { scope: 'col' })))), el('tbody', '', ...set.rows.slice(0, 50).map((r) => el('tr', '', ...r.map(cell)))));
    const box = attrs(el('div', 'rd-table', t), { translate: 'no', tabindex: '0', role: 'group', 'aria-label': 'The rows' });
    return [el('p', 'rd-small', `${rows} row${rows === 1 ? '' : 's'}`), box, rows > 50 || cut ? el('p', 'rd-small', rows > 50 ? `and ${rows - 50} more rows` : 'and more text') : null];
  }
  /* A step of a guided project (R171 to R174). */
  const UNKNOWN = 'This page does not know this mistake, so it names no cause.';
  /** What the author says about an output like this. If it is `dead`, something must be shown. */
  const knows = (list, text, dead) => ((list || []).find(([when]) => (!dead || when.some((x) => x[0])) && when.every(([yes, re]) => (text !== '' && new RegExp(re, 'm').test(text)) === !!yes)) || [])[1];
  /** The lines that an output has too many, when all that is asked for is there in its order (R171). None if there are more of
   *  them than lines that were asked for: then what fits may be an accident. */
  function spare(want, lines, any) {
    const rest = [...want], more = lines.filter((x) => { const i = any ? rest.indexOf(x) : rest[0] === x ? 0 : -1; return i < 0 || !rest.splice(i, 1); });
    return rest.length || more.length > want.length ? [] : more;
  }
  /** What each check finds in `texts`: the output of the program, then that of each `run`, as [text, dead]. */
  function judged(d, texts, tidy, unit, lack) {
    const cells = (x) => x.split(' | ').length, head = (x) => x.split(cells(x) > 1 ? ' | ' : ' ')[0], count = (n, more) => `(${n} ${unit}${n === 1 ? '' : 's'}${more || ''})`;
    let k = 0, bad = false;
    const list = d.checks.map((c) => {
      const [text, dead] = texts[c.run ? ++k : 0], lines = text ? text.split('\n') : [], n = lines.length, miss = c.want.filter((x) => !lines.includes(x)), more = lines.filter((x) => !c.want.includes(x)), number = c.rows !== undefined, w = number ? c.rows : c.want.length;
      if (bad && c.last) return { c };
      if (c.needs) return lack ? { c, cause: lack, want: [], got: [] } : { c, ok: true };
      if (!dead && (number ? n === w : c.part ? !miss.length : tidy(text) === tidy(c.want.join('\n')))) return { c, ok: true };
      bad = true;
      const long = number || !c.part && Math.max(n, w) > 6 && n && !dead, near = more.filter((x) => miss.some((m) => cells(m) === cells(x) && (head(m) === head(x) || unit === 'row' && cells(x) < 2)));
      return { c, cause: knows(c.known, text, dead), want: long ? [count(w, miss[0] && ', and these are missing:'), ...miss] : c.part && miss[0] ? miss : c.want,
        got: !n ? [dead ? '(could not run)' : '(nothing)'] : dead ? lines : long ? [count(n, !number && (more[0] ? ', and these are wrong:' : !miss[0] && ', twice or in another order')), ...more] : !c.part ? lines : near[0] ? near : [`(no such ${unit})`] };
    });
    // Nobody can foresee what a learner prints to look at it. But a line too many can be seen in any step.
    const at = list.find((x) => x.want && !x.c.run && !x.c.needs), more = at && !list.some((x) => x.cause) ? spare(d.expect, texts[0][0].split('\n'), d.ordered === false) : [], one = more.length < 2;
    if (more.length) Object.assign(at, { over: [`There ${one ? 'is' : 'are'} ${one ? 'a' : more.length} ${unit}${one ? '' : 's'} too many:`, more.map((x) => x || '(an empty line)')],
      cause: `All the others are right. Did you ${unit === 'row' ? 'add a SELECT' : one ? 'print it' : 'print them'} to look at something? Then take that ${unit === 'row' ? 'SELECT' : 'print'} out.` });
    return list;
  }
  const checked = ({ c, ok, want, got, cause, over }) => {
    const part = (title, v) => !v.length ? [] : [el('p', 'rd-k', title), samp(v.slice(0, 6).join('\n') + (v.length > 6 ? `\n(and ${v.length - 6} more)` : ''), ' is-said')];
    return el('li', '', el('b', '', ok ? 'Passed. ' : want ? 'Failed. ' : 'Not checked yet. '), c.name, ...(want ? [...part('Expected:', want), ...part('Your code gave:', got), ...(over ? part(...over) : []), cause && para('', (c.needs || over ? '' : 'Likely cause: ') + cause)] : []));
  };
  KINDS.cell = (box, b, ctx) => {
    const d = b.d, t = ctx.lang, own = books[ctx.track], lang = titleOf(t), run = d.form === 'run', proof = PROOF[t] || PROOF.other, out = live('rd-res'), first = d.form === 'vary' ? d.code.join('\n').replace(SLOT, (m, n, lo, hi, v) => v) : run ? d.code.join('\n') : d.start;
    const step = d.checks && `Step ${d.step.join(' of ')}`, stop = step ? step + ': no check could run. ' : '';
    ctx.head.append(el('span', 'rd-tag', (step ? step + ', ' : '') + lang));
    // R84: the first cell of the book that is not run says so.
    const cells = (s) => (s.blocks || []).filter((x) => x.t === 'w' && x.kind === 'cell' && x.d && x.d.form !== 'run'), home = own && own.list.find((s) => cells(s).length);
    if (home && home.id === ctx.section && cells(home)[0] === b) box.append(el('p', 'rd-small', proof[0]));
    const h3 = ctx.head.querySelector('h3'), task = d.task ? attrs(para('rd-task', d.task), { id: 'rd-t' + ++nth }) : null;
    if (task) box.append(task);
    if (d.given && d.given.length) box.append(el('p', 'rd-k', 'This is there already:'), codeLines(d.h || d.given));
    const area = attrs(el('textarea', 'rd-area'), { 'aria-label': 'Your code. ' + h3.textContent + (d.task ? '. ' + d.task.replace(/`/g, '') : ''), spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off', autocomplete: 'off', wrap: 'off', translate: 'no' });
    const least = Math.max(first.split('\n').length, d.form === 'task' ? d.key.split('\n').length : 1), size = () => { area.rows = Math.max(least, Math.min(16, area.value.split('\n').length)); };
    area.value = first;
    size();
    /** Other text in the box: typed, if it has the focus, so that Ctrl+Z works. */
    const put = (text) => {
      const typing = document.activeElement === area;
      if (typing) { area.select(); document.execCommand('insertText', false, text); }
      if (area.value !== text) area.value = text;
      edited();
      if (kept) kept.typed();
    };
    /** The code as it will be read: curly quotes made straight. */
    let changed = null;
    const typed = () => {
      const [s, said] = straight(area.value, t);
      changed = said ? para('rd-small', said) : null;
      if (changed) put(s);
      return s;
    };
    /** The hints for the check with a known cause, or else for the first that failed. */
    const help = el('div', 'rd-help'), seen = el('div', 'rd-seen');
    let at = -1;
    const ladder = (i) => {
      if (i === at) return;
      at = i;
      help.replaceChildren();
      if (i < 0) return;
      const c = d.checks[i], own = c.help.map((k) => d.rungs[k]), open = el('div', 'rd-hints'), name = () => `Hint ${n + 1} of ${own.length}: ${own[n][0]}`;
      let n = 0;
      const more = control(ctx, name(), () => {
        const kids = draw(own[n][1], ctx);
        open.append(el('p', 'rd-k', name()), ...kids);
        ctx.host.announce(name() + '. ' + (n < 2 ? kids[0].textContent : 'It stands below the button.'));
        reach(open);
        if (++n < own.length) more.textContent = name(); else turnOff(more, more.textContent = 'All hints are open');
      });
      help.append(el('p', 'rd-k', 'What to do next? Open one hint at a time. They are about this check: ' + c.name), more, open);
    };
    const right = () => { if (ctx.host.motion.level() === 'full') ctx.host.motion.flash(box.parentNode, 'up'); };
    let act, job = null, slow = 0;
    /** What to say about a wrong answer: the first `coach` that fits, or `miss`. In a course a marked one, and no other, is for code that cannot be read. */
    const coached = (code, slip) => ((d.coach || []).find(([re, , marked]) => (ctx.track === t || !marked === !slip) && new RegExp(re).test(code)) || [])[1], hint = (code) => coached(code) || d.miss;
    /** What to say about code without a piece that it `needs` (R175). */
    const lacking = (code) => {
      const [re, needs] = d.needs || ['', []], all = ' ' + [...code.matchAll(new RegExp(re, 'gu'))].map(([m, skip, quote, text]) => (skip ? '' : (quote ? text : m) + ' ')).join('') + '; ';
      return (needs.find(([x]) => !(t === 'sql' ? all.toLowerCase() : all).includes(x)) || [])[1];
    };
    if (d.form === 'vary') {
      const read = vary(ctx, d);
      act = () => {
        const r = read(typed());
        if (r.out !== undefined) tell(out, 'ok', 'It prints', samp(r.out), changed);
        else tell(out, r.no ? 'no' : '', r.no ? 'Not yet' : '', para('', r.no || r.cannot), changed);
      };
    } else if (d.form === 'task') {
      // The Rust engine compares with one line at a time, so it is asked once for each.
      const alts = t === 'rust' ? d.accept : [], q = (key) => ({ id: '_book', ctx: Object.assign({}, d.ctx, d.given.length ? { prelude: d.given.join('\n') } : {}), assertion: Object.assign({ type: 'pattern', structure: key }, d.accept.length && !alts.length ? { structure_alts: d.accept } : {}, d.needs ? { required: d.needs } : {}, d.free ? { free_names: d.free } : {}, d.closures ? { closure_types: d.closures, binding_types: Object.fromEntries([...key.matchAll(/let (\w+)\s*=\s*(?:move\s*)?\|/g)].map((m) => [m[1], '{closure}'])) } : {}) });
      const graded = (code) => alts.reduce((was, key) => was.then((r) => (r.ok ? r : ctx.host.grade(t, code, q(key)).then((x) => (x.ok ? x : r)))), ctx.host.grade(t, code, q(d.key)));
      act = () => {
        const code = typed();
        if (!code.trim()) { tell(out, '', '', para('', 'The box is empty. Type your line first.')); return; }
        graded(code).then(ctx.safe((r) => {
          if (r.ok) {
            tell(out, 'ok', 'Yes', para('', d.says || 'That does what the task asks.'), ...(d.out ? [el('p', 'rd-k', proof[1]), samp(d.out)] : []), changed);
            right();
            return;
          }
          const say = hint(code), detail = String(r.detail || '');
          // A shape that the engine cannot name is not wrong C++ (R81, B48).
          if (!say && (!detail || /structure mismatch|could not grade|too deeply nested/i.test(detail))) tell(out, '', 'I can\u2019t tell', para('', 'This page checks code by its shape, and I don\u2019t know this one.'), changed);
          else tell(out, 'no', 'Not yet', para('', say || detail[0].toUpperCase() + detail.slice(1)), changed);
        }), ctx.safe((e) => { throw e; }));
      };
    } else {
      const idle = () => { job = null; clearTimeout(slow); label(); edited(); area.readOnly = false; box.removeAttribute('aria-busy'); };
      const trim = (x) => x.replace(/[ \t]+$/gm, '').replace(/\n+$/, ''), value = (r) => (r.sets ? r.sets.map((s) => s.rows.map((x) => x.map((v) => (v === null ? 'NULL' : v)).join(' | ')).join('\n')).join('\n') : String(r.stdout || ''));
      // `ordered: false`: the task asks for no order, so the rows may come in any (B48).
      const tidy = (x) => (d.ordered === false ? trim(x).split('\n').sort().join('\n') : trim(x));
      /** The line of a message that says what is wrong, and all its lines. A program without an end has one name, here and in every bench (R173). */
      const message = (error) => { const late = TIMEOUT.exec(error); if (late) return [`no end after ${late[1]} s`, []]; const lines = error.split('\n').map((x) => x.trim()).filter(Boolean); return [(t === 'python' && lines.find((x) => /^[\w.]+(?:Error|Exception|Interrupt|Exit)(?::|$)/.test(x))) || lines[t === 'python' ? lines.length - 1 : 0] || error, lines]; };
      const done = (r, ran, all = [r]) => {
        python(ui.page || box);
        idle();
        const error = String(r.error || ''), late = TIMEOUT.exec(error);
        if (r.aborted) { tell(out, '', '', el('p', '', 'Stopped.')); return; }
        if (r.lost) { ladder(-1); tell(out, 'no', lang + ' did not load.', el('p', '', 'Check the connection, then try again. The rest of the page works without it.')); main.textContent = 'Try again'; delete main.dataset.rLoads; return; }
        if (step && error) ladder(0);
        if (late) {
          // The author can have a reply for this, too: `shows: no end*` in a step, a `coach` for the code in another cell.
          const also = step ? knows(d.known, message(error)[0]) : coached(ran);
          tell(out, 'no', `${stop}It ran for ${late[1]} seconds without finishing.`, step && also ? null : el('p', '', t === 'sql' ? 'Does it pair every row with every row, or repeat without an end?' : 'Is there a loop that never ends?'), also && para('', (step ? 'Likely cause: ' : '') + also), (d.hints || [])[0] && el('p', '', 'The hint below your code may help.'), changed);
          return;
        }
        const text = String(r.stdout || ''), before = text ? printed(text) : [];
        if (error) {
          const [said, lines] = message(error), cause = step && knows(d.known, said), slip = /^(?: *File "<exec>", line (\d+)\n|near "|incomplete input|unrecognized token)/.exec(error), also = step ? cause && 'Likely cause: ' + cause : coached(ran, slip);
          tell(out, 'no', stop + 'It stopped with an error', ...before, el('p', '', coded(said)), also ? para('', also) : slip && el('p', '', slip[1] ? `Python cannot read line ${slip[1]}, so nothing ran. Look there first${slip[1] > 1 ? ', then at the line above it' : ''}.` : 'SQL cannot read past that point. Look there first, then just in front of it.'), step && !also && el('p', '', UNKNOWN), lines.length > 1 ? el('details', '', el('summary', '', 'The whole message'), samp(error)) : null, changed);
          return;
        }
        const sets = r.sets || [], shown = r.sets ? sets.flatMap(table) : before;
        const lack = lacking(ran), fits = !d.expect.length || tidy(value(r)) === tidy(d.expect.join('\n')), good = fits && !lack, say = fits ? lack : hint(ran);
        // As one text: to copy, and for the record of a passed step.
        const whole = r.sets ? sets.map((s) => [s.columns, ...s.rows].map((x) => x.map((v) => (v === null ? 'NULL' : v)).join(' | ')).join('\n')).join('\n\n') : text, take = copier('Copy the output', whole.replace(/\n$/, ''));
        if (!shown.length) shown.push(el('p', '', t === 'sql' ? 'It ran, and gave no rows back.' : 'It ran, and printed nothing.'));
        if (step) {
          const list = judged(d, all.map((x) => (x.error ? [message(String(x.error))[0], 1] : [trim(value(x)), x.none])), tidy, t === 'sql' ? 'row' : 'line', lack), bad = list.filter((x) => x.want), known = bad.some((x) => x.cause);
          tell(out, bad.length ? 'no' : 'ok', `${step}: ${list.filter((x) => x.ok).length} of ${list.length} checks passed`, el('ol', 'rd-checks', ...list.map(checked)),
            bad.length && (!known || bad.length > 1) && el('p', '', known ? 'Mend the mistake with a cause first, then run it again. The other checks may change with it.' : UNKNOWN + ' Compare what the step expects with what your code gave.'), changed);
          seen.replaceChildren(el('div', 'rd-copy', el('p', 'rd-k', 'All that your code gave:'), take), ...shown.filter(Boolean));
          ladder(list.indexOf(bad.find((x) => x.cause) || bad[0]));
          if (!bad.length) right();
          if (!bad.length && kept) kept.passed(ran, whole);
          return;
        }
        tell(out, d.expect.length && good ? 'ok' : '', d.expect.length ? (good ? 'Yes' : 'Not yet') : t === 'sql' ? '' : text ? 'It prints' : '', say && para('', say), ...shown, ...(fits ? [] : [el('p', 'rd-k', 'The task asks for:'), samp(d.expect.join('\n'))]), changed);
        if (take) seen.replaceChildren(take);
        if (d.expect.length && good) right();
      };
      act = () => {
        if (job) { const was = job; done({ aborted: true }); if (was.on) ctx.host.abort(); return; }
        const mine = job = { on: false }, code = typed();
        main.textContent = 'Stop';
        delete main.dataset.rLoads;
        edited();
        area.readOnly = true;
        box.setAttribute('aria-busy', 'true');
        tell(out, '');
        seen.replaceChildren();
        slow = setTimeout(ctx.safe(() => { if (job === mine) tell(out, '', '', el('p', '', 'Still waiting for the program before it.')); }), 1000);
        // Each `run` of a check: the program again, and that code behind it.
        const looks = step ? d.checks.filter((c) => c.run) : [], all = [], go = (run) => ctx.host.run(t, code, (what) => {
          if (job !== mine) return false;
          if (mine.on === what) return true;
          mine.on = what;
          clearTimeout(slow);
          if (what === 'load') tell(out, '', '', el('p', '', t === 'python' ? 'Loading Python. The first time takes a little while.' : 'Getting ready.'));
          else { tell(out, ''); slow = setTimeout(ctx.safe(() => { if (job === mine) tell(out, '', '', el('p', '', 'Still running')); }), 1000); }
          return true;
        }, own && (t === 'sql' ? own.world : own.setup), run, all[0]), next = (r) => { const c = looks[all.push(r) - 1]; return r.lost || r.aborted ? [r] : c && !all[0].error && job === mine ? go(c.run).then(next) : all; };
        go().then(next).then(ctx.safe((all) => { if (job === mine) done(all[0], code, all); }));
      };
    }
    const main = control(ctx, '', () => act(), true), reset = turnOff(control(ctx, 'Reset', () => { const code = area.value; area.focus(); put(first); if (kept) kept.reset(code); tell(out, ''); seen.replaceChildren(); if (step) ladder(-1); }), true);
    const label = () => {
      main.textContent = d.form === 'vary' ? 'Show output' : !run ? 'Check' : 'Run';
      if (run && t === 'python' && !hasPython) { main.textContent = 'Run (loads Python once, about 10 MB)'; main.dataset.rLoads = ''; }
    };
    const undo = control(ctx, 'Bring back my earlier code', () => kept.undo());
    undo.hidden = true;
    const edited = () => { turnOff(reset, job || area.value === first); turnOff(undo, job); size(); };
    label();
    // What is typed stays in this browser (READER.md 8.4). `work` is missing in a page of an older release, or when its file did not load.
    const kept = ctx.host.work && ctx.host.work.cell({ book: ctx.track, id: ctx.section + '/' + b.id, first, area, undo, put, fill: (text) => { area.value = text; edited(); } });
    ctx.on(area, 'input', () => { edited(); if (kept) kept.typed(); });
    ctx.on(area, 'keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); e.stopPropagation(); if (!job && !e.repeat) act(); } });
    const row = el('div', 'rd-btns', main), hints = d.hints || [], list = attrs(live('rd-hints'), { 'aria-atomic': 'false' });
    if (hints.length) {
      let n = 0;
      const more = control(ctx, 'Hint', () => {
        list.append(el('p', '', el('b', '', hints.length > 1 ? `Hint ${n + 1}. ` : 'Hint. '), ...rich(hints[n++])));
        more.textContent = n < hints.length ? 'Next hint' : 'Hint';
        turnOff(more, n === hints.length);
      });
      row.append(more);
    }
    row.append(reset, undo);
    box.append(area, kept ? kept.note : el('p', 'rd-small', 'What you type here is not kept: a part of this page is missing. Reload the page while you are online.'), row, kept ? kept.more : '', list, out, help, seen);
  };

  /* ---------- scene: diagrams that move (READER.md 5.5) ---------- */
  const MARK = { new: 'new', read: 'read', write: 'written', gone: 'gone', wait: 'waiting', moved: 'moved out' };
  const EASE = 'cubic-bezier(.2, .8, .2, 1)';
  /** `data-r-k` names a part, so that the next step finds it again. */
  const named = (e, k) => { e.dataset.rK = k; return e; };
  const value = (v, more) => el('span', 'rd-v' + (String(v).length > 5 ? ' is-long' : '') + (more || ''), v);
  const markOf = (marks) => (marks.length ? el('span', 'rd-mark', marks.map((m) => MARK[m]).join(', ')) : null);
  /** An arrow starts at this dot. `-> null` ends in a bar. */
  function pointer(to, from, all) {
    if (to === 'null') return el('span', 'rd-ptr is-null', 'null', icon('M0 8h12M13 2v12'));
    const gone = all.some((p) => p.name === to && p.marks.includes('gone')), dot = attrs(el('i', 'rd-dot' + (gone ? ' is-dead' : '')), { 'data-r-to': to, 'data-r-from': from });
    return el('span', 'rd-ptr', ...(gone ? ['nothing there'] : []), dot);
  }
  const fieldsOf = (p, all) => p.fields.map(([k, v]) => named(el('div', 'rd-f', el('span', '', k), v.startsWith('->') ? pointer(v.slice(2).trim(), p.name + '.' + k, all) : value(v, ' is-long')), p.name + '.' + k));
  const listOf = (text, most) => {
    const out = new Set();
    String(text || '').split(',').filter(Boolean).forEach((x) => {
      const m = /^(\d+)(?:-(\d+))?$/.exec(x.trim());
      if (!m || Number(m[2] || m[1]) >= most) throw new Error('grid list ' + text);
      for (let i = Number(m[1]); i <= Number(m[2] || m[1]); i++) out.add(i);
    });
    return out;
  };
  const TESTS = { '=': (a, b) => a === b, '<>': (a, b) => a !== b, '!=': (a, b) => a !== b, '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b };
  const IS = { '=': 'is', '<>': 'is not', '!=': 'is not', '<': 'is less than', '>': 'is more than', '<=': 'is at most', '>=': 'is at least' };
  /** Which rows of a table pass `where column op value` (R106). NULL passes no test. */
  const kept = (p, want) => p.rows.map((r) => { const v = r[p.cols.indexOf(p.where[0])]; return v !== null && TESTS[p.where[1]](v, want); });
  /** The names of a table's rows: a row that comes back in the next step is the same row, wherever it stands. */
  const rowKeys = (p) => { const n = {}; return p.rows.map((r) => { const k = JSON.stringify(r); n[k] = (n[k] || 0) + 1; return `${p.name}#${n[k]}${k}`; }); };
  /** Which row of the picture a part stands in, and how it is drawn. */
  const PARTS = {
    box: ['boxes', (p) => [el('span', 'rd-nm', el('b', '', p.name), el('i', '', p.type)), value(p.value), markOf(p.marks) || el('span', 'rd-mark', '\u00a0')]],
    row: ['', (p) => [el('span', 'rd-nm', el('b', '', p.name)), el('div', 'rd-cells', ...p.cells.map(([v, m], i) => named(el('div', 'rd-c' + (m ? ' is-' + m : '') + (v === '_' ? ' is-empty' : ''), value(v === '_' ? '' : v), p.cells.length > 1 || !/ /.test(p.name) ? el('small', '', String(i)) : null, el('div', 'rd-tags'), m ? markOf([m]) : null), `${p.name}[${i}]`)))]],
    object: ['boxes', (p, all) => [el('span', 'rd-nm', el('b', '', p.name), markOf(p.marks), el('i', '', p.type)), el('div', 'rd-fs', ...fieldsOf(p, all))]],
    stack: ['mem', (p, all) => [el('div', 'rd-f', el('b', '', p.name), markOf(p.marks), p.to ? pointer(p.to, p.name, all) : value(p.value, ' is-long'))]],
    heap: ['mem', (p, all) => [el('span', 'rd-nm', el('b', '', p.name), markOf(p.marks), el('i', '', p.type)), el('div', 'rd-fs', ...fieldsOf(p, all))]],
    frame: ['frames', (p, all) => [el('span', 'rd-nm', el('b', '', p.name + '()'), markOf(p.marks)), el('div', 'rd-fs is-line', ...fieldsOf(p, all))]],
    lane: ['lanes', (p) => [el('b', '', p.name), value(p.text, ' is-long'), markOf(p.marks)]],
    grid: ['', (p) => {
      const n = p.rows * p.cols, on = listOf(p.on, n), seen = listOf(p.seen, n), at = p.at ? p.at.split(',').reduce((r, c) => r * p.cols + Number(c), 0) : -1, per = Number(p.groups) || n, inner = Math.min(p.cols, per);
      const one = (i) => named(el('span', 'rd-g' + (on.has(i) ? ' is-on' : p.on ? ' is-off' : '') + (seen.has(i) ? ' is-seen' : '') + (i === at ? ' is-at' : ''), String(p.ids === 'local' ? i % per : i)), `${p.name}[${i}]`);
      const groups = Array.from({ length: Math.ceil(n / per) }, (_, g) => {
        const cells = el('div', 'rd-gs', ...Array.from({ length: Math.min(per, n - g * per) }, (x, i) => one(g * per + i)));
        cells.style.gridTemplateColumns = `repeat(${inner}, minmax(26px, 40px))`;
        return el('div', 'rd-group' + (p.groups ? ' is-framed' : ''), p.groups ? el('small', '', `${p.as || 'group'} ${g}`) : null, cells);
      });
      const wrap = el('div', 'rd-groups', ...groups);
      wrap.style.maxWidth = p.groups ? Math.max(1, Math.floor(p.cols / inner)) * (inner * 44 + 34) + 'px' : p.cols * 44 + 'px';
      return [el('span', 'rd-nm', el('b', '', p.name), markOf(p.marks)), wrap];
    }],
    table: ['tables', (p) => {
      const keys = rowKeys(p), stays = p.where && kept(p, p.where[2]);
      const row = (r, i) => named(el('tr', 'rd-tr' + (p.on[i] ? ' is-' + p.on[i] : '') + (stays && !stays[i] ? ' is-off' : ''),
        ...r.map((v) => el('td', v === null ? 'is-null' : typeof v === 'number' ? 'is-num' : '', v === null ? 'NULL' : String(v))), el('td', 'rd-tm', p.on[i] ? el('span', 'rd-mark', MARK[p.on[i]]) : null)), keys[i]);
      return [el('span', 'rd-nm', el('b', '', p.name), markOf(p.marks)), el('div', 'rd-table', el('table', '', el('thead', '', el('tr', '', ...p.cols.map((c) => el('th', '', c)), el('td', 'rd-tm'))), el('tbody', '', ...p.rows.map(row))))];
    }],
    meter: ['', (p) => { const bar = el('i'); bar.style.transform = `scaleX(${p.used / p.total})`; return [el('span', 'rd-nm', el('b', '', p.name), markOf(p.marks), value(`${p.used} of ${p.total}`, ' is-long')), named(el('span', 'rd-gauge', bar), p.name + '.bar')]; }],
    expr: ['', (p) => [el('code', '', ...p.text.split(/\{([^{}]+)\}/).map((x, i) => (i % 2 ? el('mark', '', x) : x)))]],
    fork: ['', (p) => [el('span', 'rd-if', p.name), el('div', 'rd-roads', ...['yes', 'no'].map((r) => named(el('span', 'rd-road' + (p.road === r ? ' is-lit' : p.road === 'open' ? '' : ' is-dark'), icon(r === 'yes' ? 'M8 1 L3 13 M2 8.500 L3 13 L7.500 11' : 'M8 1 L13 13 M8.500 11 L13 13 L14 8.500'), r, p.road === r ? el('small', '', 'this way') : null), p.name + ' ' + r))), markOf(p.marks)]],
    tile: ['tiles', (p) => [el('b', '', p.name), p.text ? value(p.text, ' is-long') : null, markOf(p.marks)]],
    screen: ['', (p) => [el('small', '', 'screen'), el('samp', 'rd-v is-long', p.text)]],
  };
  const keyOf = (p) => (p.k === 'screen' || p.k === 'expr' ? ':' + p.k : p.name);
  /** The picture in one sentence for each part: the name of the stage (R102). */
  function described(step) {
    const parts = step.parts, held = (v) => (v === '?' ? 'an unknown value' : v), dead = (to) => (parts.some((p) => p.name === to && p.marks.includes('gone')) ? ', where nothing is any more' : '');
    const points = (to) => (to === 'null' ? 'points to nothing' : `points to ${to}${dead(to)}`), fields = (p) => p.fields.map(([k, v]) => `, ${k} ${v.startsWith('->') ? points(v.slice(2).trim()) : held(v)}`).join('');
    const top = [...parts].reverse().find((p) => p.k === 'frame');
    const words = {
      table: (p) => {
        const stays = p.where && kept(p, p.where[2]);
        return `${p.name}, a table with the columns ${p.cols.join(', ')}: ` + (p.rows.map((r, i) => r.map((v) => (v === null ? 'NULL' : v)).join(' ') + (p.on[i] ? ' ' + MARK[p.on[i]] : '') + (stays ? (stays[i] ? ' stays' : ' leaves') : '')).join('; ') || 'no rows');
      },
      box: (p) => `${p.name}, ${p.type}` + (p.marks.includes('moved') ? '' : `, holds ${held(p.value)}`), label: (p) => `${p.name}, a label on ${p.to}`,
      row: (p) => p.name + (p.cells.length > 1 || !/ /.test(p.name) ? `, a row of ${p.cells.length}: ` : ', ') + p.cells.map(([v, m]) => (v === '_' ? 'empty' : v) + (m ? ' ' + MARK[m] : '')).join(', '),
      object: (p) => `${p.name}, ${p.type}${fields(p)}`, stack: (p) => `${p.name}, on the stack` + (p.to ? ', ' + points(p.to) : p.value ? `, holds ${held(p.value)}` : ''),
      heap: (p) => `${p.name}, on the heap, ${p.type}${fields(p)}`, frame: (p) => `call of ${p.name}${fields(p)}${p === top ? ', on top' : ''}`,
      lane: (p) => `${p.name}: ${p.text}`, meter: (p) => `${p.name}, ${p.used} of ${p.total}`, tile: (p) => p.name + (p.text ? ', ' + p.text : ''),
      grid: (p) => `${p.name}, ${p.rows} rows of ${p.cols}` + (p.groups ? `, in groups of ${p.groups} called ${p.as || 'group'}` + (p.ids === 'local' ? ', the numbers start again in each one' : '') : '') + (p.on ? `, working: ${p.on.replace(/,/g, ' ')}` : '') + (p.seen ? `, seen: ${p.seen.replace(/,/g, ' ')}` : '') + (p.at ? `, now at row ${p.at.replace(',', ' column ')}` : ''),
      expr: (p) => { const lit = p.text.match(/\{([^{}]+)\}/g).map((x) => x.slice(1, -1)).join(' and '); return `${p.text.replace(/\{([^{}]+)\}/g, '$1')}, with ${lit} lit`; },
      fork: (p) => `${p.name} ${p.road === 'open' ? 'Not decided yet' : p.road[0].toUpperCase() + p.road.slice(1)}`, screen: (p) => `The screen shows ${p.text}`,
    };
    return parts.map((p) => words[p.k](p) + (p.marks || []).map((m) => ', ' + MARK[m]).join('') + '.').join(' ');
  }
  /** One step, drawn whole. `plan` is the order of the rows over all steps, so nothing jumps about. */
  function picture(step, plan) {
    const layer = el('div', 'rd-layer'), rows = {}, at = new Map();
    plan.forEach((g) => {
      if (g === 'mem') rows.mem = el('div', 'rd-mem', ...plan.mem.map((side) => { const c = el('div', 'rd-memcol', el('small', '', side)); rows[side] = c; return c; }));
      else rows[g] = el('div', 'rd-rank is-' + g.replace(/ .*/, ''));
      layer.append(rows[g]);
    });
    step.parts.filter((p) => p.k !== 'label').forEach((p) => {
      const [, draw] = PARTS[p.k], e = named(el('div', `rd-p rd-p-${p.k}` + (p.marks || []).map((m) => ' is-' + m).join(''), ...draw(p, step.parts)), keyOf(p));
      rows[p.k === 'stack' || p.k === 'heap' ? p.k : planKey(p)].append(e);
    });
    layer.querySelectorAll('[data-r-k]').forEach((e) => at.set(e.dataset.rK, e));
    Object.entries(plan.wide).forEach(([k, n]) => { if (at.has(k)) at.get(k).firstElementChild.style.minWidth = `calc(${n}ch + var(--edge, 20px))`; });   // --edge: its padding and border
    step.parts.filter((p) => p.k === 'label').forEach((p) => {
      const on = at.get(p.to), tag = named(el('span', 'rd-label' + p.marks.map((m) => ' is-' + m).join(''), p.name, p.marks.length ? el('small', '', p.marks.map((m) => MARK[m]).join(', ')) : null), p.name);
      let into = on.querySelector(':scope > .rd-tags');
      if (!into) { into = el('div', 'rd-tags'); on.insertBefore(into, on.querySelector(':scope > .rd-mark')); }
      into.append(tag);
      at.set(p.name, tag);
    });
    return { layer, at };
  }
  const planKey = (p) => PARTS[p.k][0] || `${p.k} ${p.name || ''}`;
  function planOf(steps) {
    const plan = [], sides = new Set(), wide = plan.wide = {};   // wide: the longest value of each place in a row, so it is as wide in every step (R104)
    steps.forEach((s) => s.parts.forEach((p) => {
      if (p.k === 'label') return;
      if (p.k === 'row') p.cells.forEach(([v], i) => { const k = `${p.name}[${i}]`; wide[k] = Math.max(wide[k] || 0, v.length); });
      if (p.k === 'stack' || p.k === 'heap') sides.add(p.k);
      if (!plan.includes(planKey(p))) plan.push(planKey(p));
    }));
    const screen = planKey({ k: 'screen' });
    if (plan.includes(screen)) plan.push(plan.splice(plan.indexOf(screen), 1)[0]);   // the screen is always at the bottom
    plan.mem = ['stack', 'heap'].filter((x) => sides.has(x));
    return plan;
  }
  /** The arrows of one picture, from where its parts are now. `fresh(from, to)`: this arrow draws itself in. */
  function wires(pic, motion, fresh) {
    const { layer, at } = pic, dots = [...layer.querySelectorAll('[data-r-to]')];
    if (pic.svg) pic.svg.remove();
    pic.svg = null;
    if (!dots.length || !layer.offsetWidth) return;
    const o = layer.getBoundingClientRect(), svg = vector('svg', { class: 'rd-wires', 'aria-hidden': 'true' }), found = [];
    dots.forEach((d) => {
      const to = at.get(d.dataset.rTo);
      if (!to) return;
      const s = d.getBoundingClientRect(), own = d.closest('.rd-p').getBoundingClientRect(), t = to.getBoundingClientRect(), x = s.left + s.width / 2 - o.left, y = s.top + s.height / 2 - o.top;
      const beside = t.left > own.right + 16, low = t.top - o.top + Math.min(20, t.height / 2), ty = Math.abs(low - y) < 6 ? y : low, dead = d.classList.contains('is-dead'), k = found.length;
      const mid = beside ? own.right - o.left + (t.left - own.right) / 2 + (k % 3 - 1) * 6 * (dots.length > 1) : Math.max(own.right, t.right) - o.left + 14 + 8 * (k % 3), end = beside ? t.left - o.left - 3 : t.right - o.left + 3;
      const path = (d) => vector('path', { d, class: dead ? 'is-dead' : '' });
      found.push([path(`M${x} ${y}H${mid}V${ty}H${end}`), path(beside ? `M${end - 7} ${ty - 5}l7 5l-7 5` : `M${end + 7} ${ty - 5}l-7 5l7 5`), fresh && fresh(d.dataset.rFrom, d.dataset.rTo)]);
    });
    layer.append(svg);
    pic.svg = svg;
    found.forEach(([line, head, isNew]) => {
      svg.append(line, head);
      if (!isNew) return;
      if (line.classList.contains('is-dead')) motion.draw(line, { fade: true, duration: 200, delay: 80 }); else motion.draw(line, { duration: 260, delay: 80 });
      motion.draw(head, { fade: true, duration: 80, delay: 300 });
    });
  }
  const TWEEN = 240;
  /** From picture `a` to picture `b`: what is in both moves, what is new fades in, what left fades out (R103). */
  function morph(a, b) {
    const cornerOf = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top]; }, moved = new Map(), jobs = [], left = [];
    const text = (e) => { const v = e.matches('.rd-p, .rd-c, .rd-f') && e.querySelector(e.matches('.rd-p') ? ':scope > .rd-v, :scope > .rd-f > .rd-v' : ':scope > .rd-v'); return v || null; };
    b.at.forEach((e, k) => {
      const was = a.at.get(k);
      if (!was) { jobs.push([e, [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], TWEEN, 60, k]); return; }
      const [x0, y0] = cornerOf(was), [x1, y1] = cornerOf(e), up = e.parentElement.closest('[data-r-k]'), [px, py] = (up && moved.get(up)) || [0, 0], dx = x0 - x1, dy = y0 - y1;
      moved.set(e, [dx, dy]);
      if (Math.abs(dx - px) > 1 || Math.abs(dy - py) > 1) jobs.push([e, [{ transform: `translate(${dx - px}px, ${dy - py}px)` }, { transform: 'none' }], TWEEN, 0]);
      // A cell, a road or a lit part changes where it is.
      if (e.matches('.rd-g, .rd-road, .rd-p-expr, .rd-tr') && !e.isEqualNode(was)) jobs.push([e, [{ opacity: 0.35 }, { opacity: 1 }], TWEEN, Math.min(120, 8 * [...e.parentNode.children].indexOf(e) * e.matches('.rd-g'))]);
      const v = text(e), w = text(was);
      if (v && w && v.textContent !== w.textContent) jobs.push([v, [{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], TWEEN, 40, k]);
      const bar = e.matches('.rd-gauge') && e.firstChild;
      if (bar && bar.style.transform !== was.firstChild.style.transform) jobs.push([bar, [{ transform: was.firstChild.style.transform }, { transform: bar.style.transform }], TWEEN, 0]);
      if (e.classList.contains('is-gone') && !was.classList.contains('is-gone')) left.push(was);
    });
    a.at.forEach((e, k) => { if (!b.at.has(k) && !left.some((x) => x.contains(e))) left.push(e); });
    // A value that was read and turns up elsewhere travels there: to the screen, or into another box.
    const reads = [...b.at.values()].filter((e) => e.classList.contains('is-read') && text(e));
    if (reads.length === 1) {
      const from = text(reads[0]), [x0, y0] = cornerOf(from);
      jobs.forEach((j) => {
        const e = j[4] && b.at.get(j[4]), v = e && e !== reads[0] && (text(e) || (e.matches('.rd-v') && e));
        if (!v || v.textContent !== from.textContent || /^\s*$/.test(v.textContent)) return;
        const [x1, y1] = cornerOf(v);
        jobs.push([v, [{ transform: `translate(${x0 - x1}px, ${y0 - y1}px)`, opacity: 0.6 }, { transform: 'none', opacity: 1 }], 360, 0]);
        if (j[0] === v) j[0] = null; else j[1] = [{ opacity: 0 }, { opacity: 1 }];
      });
    }
    // `both`: it stays out of sight until it is tidied away, some time after its fade.
    left.forEach((e) => { e.classList.add('is-leaving'); jobs.push([e, [{ opacity: 1 }, { opacity: 0 }], 200, 0, '', 'both']); });
    jobs.forEach(([e, frames, duration, delay, , fill = 'backwards']) => { if (e && e.animate) e.animate(frames, { duration, delay, easing: EASE, fill }); });
    return () => left.forEach((e) => e.classList.remove('is-leaving'));
  }
  KINDS.scene = (box, b, ctx) => {
    const steps = b.d.steps, n = steps.length, plan = planOf(steps), pics = steps.map((s) => picture(s, plan)), motion = ctx.host.motion;
    const src = b.follows && ctx.blocks.find((x) => x.t === 'code' && x.id === b.follows), stage = attrs(el('div', 'rd-stage', ...pics.map((p) => p.layer)), { role: 'img', translate: 'no' }), say = live('rd-say');
    if (b.follows && !src) throw new Error('follows');
    const walk = src && attrs(el('div', 'rd-walk', ...src.h.split('\n').map((l) => el('span', '', html(l || ' ')))), { translate: 'no' });
    let i = 0, timer = 0, seen = null, unhide = null, tidy = null, tidyAt = 0;
    const pos = el('span', 'rd-pos');
    /** The number in `where` can be changed: the rows that fail it fade at once (R106). It stands below the picture, which has no controls. */
    const asks = steps.map((s) => s.parts.find((p) => p.where)), some = asks.find(Boolean), test = some && el('div', 'rd-test'), left = some && live('rd-small');
    const filter = (want) => {
      const p = asks[i], stays = kept(p, want), keys = rowKeys(p);
      stays.forEach((yes, k) => pics[i].at.get(keys[k]).classList.toggle('is-off', !yes));
      left.textContent = `${stays.filter(Boolean).length} of ${stays.length} rows stay.`;
      stage.setAttribute('aria-label', described({ parts: steps[i].parts.map((x) => (x === p ? Object.assign({}, p, { where: [p.where[0], p.where[1], want] }) : x)) }));
    };
    const testRow = () => {
      if (!some) return;
      const p = asks[i];
      test.classList.toggle('is-idle', !p);
      left.textContent = '';
      if (!p) { test.querySelectorAll('input, select').forEach((x) => { x.disabled = true; }); return; }
      const [col, op, want] = p.where, number = typeof want === 'number', at = p.cols.indexOf(col), id = 'rd-t' + ++nth;
      const field = attrs(number ? el('input') : el('select', '', ...[...new Set([want, ...p.rows.map((r) => r[at])])].filter((v) => v !== null).map((v) => el('option', '', v))), { id, 'aria-label': `Keep the rows where ${col} ${IS[op]}` });
      if (number) attrs(field, { type: 'number', step: 'any', inputmode: 'decimal' });
      field.value = want;
      ctx.on(field, 'input', () => { if (number ? field.value !== '' && Number.isFinite(Number(field.value)) : true) { stop(); filter(number ? Number(field.value) : field.value); } });
      const back = control(ctx, 'Reset', () => { field.value = want; filter(want); });
      test.replaceChildren(el('code', '', `WHERE ${col} ${op}`), field, back);
      if (p.rows.length) filter(want);
    };
    /** Ends what is moving, at its end (R103). */
    const snap = () => {
      clearTimeout(tidyAt);
      if (stage.getAnimations) stage.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      if (tidy) tidy();
      tidy = null;
    };
    const stop = () => {
      if (!timer) return;
      clearTimeout(timer);
      timer = 0;
      play.textContent = 'Play';
      if (seen) seen.disconnect();
      if (unhide) unhide();
      seen = unhide = null;
    };
    const paint = () => {
      const s = steps[i];
      pics.forEach((p, k) => p.layer.classList.toggle('is-now', k === i));
      stage.setAttribute('aria-label', described(s));
      if (walk) [...walk.children].forEach((l, k) => l.classList.toggle('is-lit', k + 1 === s.line));
      pos.textContent = `Step ${i + 1} of ${n}`;
      turnOff(back, !i); turnOff(next, i === n - 1);
      say.replaceChildren(...rich(s.say));
      testRow();
    };
    /** A row or grid that is wider than the box shows its marked cell (R104). */
    const follow = (from) => pics[i].layer.querySelectorAll('.rd-cells, .rd-gs').forEach((c) => {
      if (c.scrollWidth <= c.clientWidth) return;
      const was = from && from.at.get(c.closest('.rd-p').dataset.rK), before = was && was.querySelector('.rd-cells, .rd-gs');
      if (before) c.scrollLeft = before.scrollLeft;
      const hot = c.querySelector('.is-at, .is-read, .is-write, .is-new, .is-wait, .is-gone') || c.querySelector('.rd-label'), x = hot && (hot.closest('.rd-c') || hot).getBoundingClientRect(), o = c.getBoundingClientRect();
      if (x) c.scrollLeft += x.left < o.left ? x.left - o.left - 8 : x.right > o.right ? x.right - o.right + 8 : 0;
    });
    const go = (to) => {
      if (to < 0 || to >= n || to === i) return;
      snap();
      const a = pics[i], z = pics[to], level = motion.level();
      i = to;
      paint();
      follow(a);
      if (level === 'full' && stage.offsetWidth) {
        const had = new Set([...a.layer.querySelectorAll('[data-r-to]')].map((d) => d.dataset.rFrom + '>' + d.dataset.rTo));
        tidy = morph(a, z);
        wires(z, motion, (from, end) => !had.has(from + '>' + end));
        tidyAt = setTimeout(snap, 460);
      } else {
        wires(z, motion);
        if (level === 'reduced' && z.layer.animate) z.layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
      }
    };
    const tick = () => { timer = setTimeout(ctx.safe(() => { if (!stage.isConnected) { stop(); return; } go(i + 1); if (i === n - 1) stop(); else tick(); }), 1800); };
    const back = control(ctx, 'Back', () => { stop(); go(i - 1); }), next = control(ctx, 'Next', () => { stop(); go(i + 1); }, true);
    const play = control(ctx, 'Play', () => {
      if (timer) { stop(); return; }
      if (i === n - 1) go(0);
      tick();
      play.textContent = 'Pause';
      if (window.IntersectionObserver) { seen = new IntersectionObserver(ctx.safe((hits) => { if (!hits[hits.length - 1].isIntersecting) stop(); })); seen.observe(box); }
      const hide = () => { if (document.hidden) stop(); };
      document.addEventListener('visibilitychange', hide);
      unhide = () => document.removeEventListener('visibilitychange', hide);
    });
    const bar = attrs(el('div', 'rd-btns rd-player', back, next, play, pos), { role: 'group', 'aria-label': 'Steps' });
    ctx.on(box, 'keydown', (e) => {
      const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!d || !bar.contains(e.target) || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      e.preventDefault();
      stop();
      go(i + d);
    });
    // The arrows are drawn from where the parts are: once the page has room for them, and again when that changes.
    if (window.ResizeObserver) new ResizeObserver(ctx.safe(() => { if (stage.offsetWidth) { snap(); follow(); wires(pics[i], motion); } })).observe(stage);
    paint();
    if (walk) box.append(walk);
    box.append(stage, ...(some ? [test, left] : []), el('div', 'rd-stackbox', ...sizers(steps, (s) => rich(s.say)), say), bar);
  };

  /* ---------- drawing a view ---------- */
  function turn(label, d) {
    ui.gloss.replaceChildren(icon(d), el('span', 'rd-lbl', label));
    ui.gloss.setAttribute('aria-label', label);
  }
  function showBook(how) {
    const { t } = view, b = book(t, how.data), s = b.by[view.id] || b.list.find((x) => x.no === view.no || x.id === view.no);
    // `book cpp 1.4` before the page had its index of the book: the address is known only now.
    if (s && !view.id) { view.id = s.id; history.replaceState(history.state, '', address('book', t, s.id)); }
    const id = view.id;
    if (!ui.toc.classList.contains('rd-main')) { const n = attrs(el('nav', 'rd-toc rd-main'), { 'aria-label': 'Contents', id: 'rd-toc' }); ui.toc.replaceWith(n); ui.toc = n; }
    lastBook = { t, id: s ? id : '' };
    if (host.work) host.work.know(workOf(t));
    if (s) save(t, (e) => { if (e.s !== id) { e.s = id; e.y = 0; } });
    ui.page.replaceChildren(s ? column(t, s) : front(t, view.no));
    [...ui.page.firstChild.children].slice(3).forEach((x) => x.classList.add('is-late'));
    ui.name.textContent = name(t);
    ui.sub.textContent = s ? `${s.no} ${s.title}` : 'Contents';
    document.title = (s ? `${s.no} ${s.title}, ` : '') + name(t);
    ui.mark.hidden = !s;
    pressed();
    turn('Glossary', ICON.find);
    ui.prev.disabled = !s || !s.at;
    ui.next.lastElementChild.previousElementSibling.textContent = s && s.at === b.list.length - 1 ? 'Terminal' : 'Next';
    ui.next.setAttribute('aria-label', s && s.at === b.list.length - 1 ? 'Back to the terminal' : 'Next');
    ui.side.replaceChildren();
    if (s) side(t, s);
    if (ui.seen) ui.seen.disconnect();
    const end = s && ui.page.querySelector('.rd-end');
    if (end && s.blocks.length && window.IntersectionObserver) {
      const now = view;
      ui.seen = new IntersectionObserver((hits) => { try { if (hits.some((x) => x.isIntersecting) && view === now) { ui.seen.disconnect(); wasRead(t, s); } } catch (err) { trouble(err); } }, { root: ui.page });
      ui.seen.observe(end);
    }
    // In the drawer it is out of sight: a task of its own, after the page.
    const list = () => {
      ui.toc.replaceChildren(contents(t));
      const cur = ui.toc.querySelector('[aria-current]');
      if (cur) ui.toc.scrollTop = Math.max(0, cur.offsetTop - ui.toc.clientHeight / 2);
    };
    clearTimeout(timers.toc);
    if (ui.toc.firstChild || wide()) list(); else timers.toc = setTimeout(list, 30);
  }
  function showWords(how) {
    const { t } = view, g = glossary[t] = how.data, e = g.entries.find((x) => x.id === view.id);
    if (ui.toc.classList.contains('rd-main') || ui.wordsOf !== t) glossaryPage(t);
    ui.wordsOf = t;
    if (ui.find.value !== (asked[t] || '')) ui.find.value = asked[t] || '';
    wordList(t);
    ui.page.replaceChildren(entry(t, e));
    ui.name.textContent = titleOf(t) + ' glossary';
    ui.sub.textContent = e ? e.term : '';
    document.title = (e ? e.term + ', ' : '') + titleOf(t) + ' glossary';
    ui.mark.hidden = true;
    turn('Back to page', ICON.page);
    ui.side.replaceChildren();
    const got = e ? host.looked(t, e.id) : '';
    if (got) host.announce(got);
    const cur = ui.words.querySelector('[aria-current]');
    if (cur) ui.words.scrollTop = Math.max(0, cur.offsetTop - ui.words.offsetTop - ui.words.clientHeight / 2);
  }
  /** Code that is wider than its box: the arrow keys move it once it has the focus. */
  function reach(box) { box.querySelectorAll('pre').forEach((x) => { if (x.scrollWidth > x.clientWidth) x.tabIndex = 0; }); }
  /** The first layout of a long page is too much for one task: the blocks after the third wait (`is-late`),
   *  and what is below the window follows in tasks of a few ms. `all`: now. */
  function lay(all) {
    const p = ui.page, late = [...p.querySelectorAll('.is-late')], t0 = performance.now();
    if (all) late.splice(0).forEach((x) => x.classList.remove('is-late'));
    while (late.length && (p.scrollHeight < p.clientHeight * 1.2 || (!ui.late && performance.now() - t0 < 12))) late.shift().classList.remove('is-late');
    ui.late = false;
    clearTimeout(timers.late);
    if (late.length) timers.late = setTimeout(lay, 0);
    else reach(p);
    scrolled();
  }
  /** The first use of a word in the page, marked for two seconds (R129). */
  function firstUse(id) {
    const a = [...ui.page.querySelectorAll('[data-r-term]')].find((x) => x.dataset.rTerm === id);
    if (!a) return;
    a.scrollIntoView({ block: 'center' });
    a.classList.add('is-here');
    clearTimeout(timers.here);
    timers.here = setTimeout(() => a.classList.remove('is-here'), 2000);
  }
  /** Where the focus is on a page that goes, for the way back to it. In a card: the word of the card. */
  const spot = (x) => x.getAttribute('href') || x.dataset.rTerm || x.dataset.rQid || x.textContent, STOPS = 'a, button, input, select, textarea, summary, [tabindex]';
  function leaving() {
    const f = document.activeElement, x = card && card.box.contains(f) ? card.at : f;
    const kept = ui.page.contains(x) && x.matches(STOPS) && x.tagName !== 'H1' && { x, key: spot(x), n: [...ui.page.querySelectorAll(STOPS)].filter((o) => spot(o) === spot(x)).indexOf(x) };
    spots[address(view.k, view.t, view.id)] = kept;
  }
  /** The same control, on a page that was drawn again the one like it; else the first one in sight. */
  function returned(v, y) {
    const s = spots[address(v.k, v.t, v.id)], all = [...ui.page.querySelectorAll(STOPS)];
    if (s) return ui.page.contains(s.x) ? s.x : all.filter((o) => spot(o) === s.key)[s.n];
    const top = ui.page.getBoundingClientRect().top;
    return y > 0 && all.find((o) => o.tabIndex >= 0 && o.getClientRects()[0] && o.getBoundingClientRect().top >= top);
  }
  function open(at, h, v, how) {
    const first = root !== at || !ui.head || ui.head.parentNode !== at;
    if (first) spots = {}; else leaving();
    if (!first) { closeCard(); drawer(false); keepPlace(); settle(); }
    // Nothing takes the focus from a person who moved it while the book loaded (R45).
    const f = document.activeElement, moved = first && f && f !== document.body && !(at.contains(f) && f.closest('.reader-note'));
    // Choosing another track keeps what was typed in the search box since (R148).
    const typing = v.kept && f === ui.find, stays = v.kept && !typing && f !== document.body && !(ui.toc && ui.toc.contains(f));
    if (typing && ui.find.value !== v.kept.word) { asked[v.t] = ui.find.value; asked[view.t] = v.kept.word; }
    const caret = typing ? ui.find.selectionStart : 0;
    host = h; root = at; view = v;
    if (first) {
      frame();
      off.forEach((x) => x());
      off = [on(document, 'keydown', escape, true), on(window, 'resize', () => { if (card) place(card); scrolled(); if (wide()) drawer(false); })];
      ['keydown', 'pointerdown', 'wheel', 'visibilitychange'].forEach((ev) => off.push(on(document, ev, settle, { capture: true, passive: true })));
    }
    ui.page.classList.remove('rd-turn');
    if (v.k === 'book') showBook(how); else showWords(how);
    root.dataset.rView = v.k;
    root.dataset.rPane = v.k === 'glossary' && !v.id ? 'list' : 'page';
    const was = places[v.d], rec = v.k === 'book' ? record(v.t) : null;
    let y = 0;
    if (how.back) y = was && was.id === v.id ? was.y : rec && rec.s === v.id ? rec.y : 0;
    else if (v.last && rec && rec.s === v.id) y = rec.y;
    ui.late = true;
    const again = !first && (how.back || v.last);
    lay(y || v.term || again);
    ui.page.scrollTop = y * ui.page.scrollHeight;
    if (v.term) firstUse(v.term);
    scrolled();
    if (!moved && !(stays && f.isConnected)) {
      const words = v.k === 'glossary' && (!v.id || v.last), row = words && ui.words.querySelector('a[tabindex="0"]');
      const to = typing ? ui.find : v.kept ? ui.toc.querySelector('select') : words && !how.back ? (touch() ? (ui.toc.offsetParent ? row : null) : ui.find) : again ? returned(v, y) : null;
      const h1 = ui.page.querySelector('h1');
      if (to && to.getClientRects()[0]) to.focus({ preventScroll: true }); else if (h1.offsetParent) h1.focus({ preventScroll: true }); else (row || ui.find).focus({ preventScroll: true });
      if (typing) ui.find.setSelectionRange(caret, caret);
    }
    if (v.work && ui.page.querySelector('.rd-keep')) toWork(v.t);
    if (how.after >= 0) begin(how.after);
    else if (moving() !== 'off') { void ui.page.offsetWidth; ui.page.classList.add('rd-turn'); }
    if (v.k === 'book' && v.id) { const got = host.award(); if (got) host.announce(got); }
  }
  function close() {
    if (!root) return;
    try { if (host.work) host.work.flush(); closeCard(); settle(); keepPlace(); if (ui.seen) ui.seen.disconnect(); } finally {
      off.forEach((x) => x());
      Object.values(timers).forEach(clearTimeout);
      off = []; ui = {}; root = null; view = null;
    }
  }

  window.GhostReader = { api: 1, schema: 1, open, close, isOpen: () => !!root, find };
})();
