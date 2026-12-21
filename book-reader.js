/* The book reader: contents, section pages, word cards and the glossary page
   (docs/v5/READER.md). index.html loads this file when a book is first opened
   (`BookHost`, region R) and hands it `host`, the only way back into the page:
   nothing here can record an attempt, a hint or practice time (R167).

   window.GhostReader = { api, schema, open, close, isOpen, find }
     open(el, host, view, how)   draws `view` in `el`; again for every move
       view  { k: 'book' | 'glossary', t: track, id, d }, and
             last: back to where reading stopped, no: a section number that is
             not there, term: the word a glossary entry led here with
       how   { data: the parsed JSON of the view, back: the browser went back,
             after: ms since the layer appeared, -1 when it was open already }

   innerHTML gets only `h` of the built JSON, which build.py escapes (R62).
   Markup made here carries data-r-* and never data-track or data-qid (R25). */
(() => {
  'use strict';
  if (window.GhostReader) return;   // a second try to load this file while the first was only slow (R46)
  const BOOK = 'ghost.book.v1', KEEP = 5, NAMES = {
    python: 'Python', sql: 'SQL', javascript: 'JavaScript', rust: 'Rust', cpp: 'C++', cuda: 'CUDA', hip: 'HIP',
  };
  const TIER = { beginner: '--h-blue', introductory: '--h-up', amateur: '--h-hit', intermediate: '--h-amber', experienced: '--h-violet', master: '--h-magenta' };
  /* Widgets by kind: (box, block, ctx) fills `box` and may throw (R79). ctx is
     { host, track, section, done() }; done() marks the checkpoint as finished.
     A kind that is not here shows its plain text. */
  const KINDS = {};

  let host = null, root = null, view = null, ui = {}, card = null, off = [], timers = {}, glossary = {};
  const books = {}, pages = new Map(), places = {}, asked = {};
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
  function icon(d) {
    const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    attrs(s, { class: 'rd-ic', viewBox: '0 0 16 16', 'aria-hidden': 'true' });
    p.setAttribute('d', d);
    s.append(p);
    return s;
  }
  const ICON = { back: 'M10 3 5 8l5 5', mark: 'M4 2h8v12l-4-3-4 3z', find: 'M11.500 7a4.500 4.500 0 1 1-9 0a4.500 4.500 0 0 1 9 0m-1.300 3.200 3.800 3.800', list: 'M2 4h12M2 8h12M2 12h12', page: 'M8 4C6 2.500 4 2.300 2 2.800v9.500c2-.5 4-.3 6 1.200 2-1.500 4-1.700 6-1.200V2.800C12 2.300 10 2.500 8 4v9.500', next: 'm6 3 5 5-5 5' };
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
    if (data && !books[t]) {
      const b = books[t] = { title: data.title, welcome: data.welcome || [], chapters: [], list: [], by: {} };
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
  const name = (t) => (NAMES[t] || t) + ' book';
  const recap = (s) => /\.recap$/.test(s.id);

  /* ---------- what was read (READER.md 8.2) ---------- */
  function clean(e) {
    const x = e && typeof e === 'object' ? e : {};
    const ids = (v, n) => (Array.isArray(v) ? v : []).filter((s, i, all) => typeof s === 'string' && /^[a-z0-9.-]{1,60}$/.test(s) && all.indexOf(s) === i).slice(0, n);
    return { s: ids([x.s], 1)[0] || '', y: x.y > 0 && x.y <= 1 ? x.y : 0, r: ids(x.r, 200), c: ids(x.c, 200), m: ids(x.m, 50) };
  }
  function record(t) { const o = host.store.read(BOOK); return clean(o && o.b && o.b[t]); }
  function save(t, fn) {
    host.store.update(BOOK, (o) => {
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
    on(root, 'pointerover', over);
    on(root, 'pointerout', out);
  }
  function scrolled() {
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
    root.style.setProperty('--late', -Math.min(200, Math.max(0, after)) + 'ms');
    root.classList.add('rd-in');
    timers.start = setTimeout(settle, 660);
  }

  /* ---------- contents ---------- */
  function row(t, s, rec) {
    const st = state(rec, s), a = link('', 'book', t, s.id);
    a.append(el('i', 'rd-st' + (st ? ' is-' + st : '')), el('span', 'rd-no', s.no), el('span', '', s.title, hidden(st === 'done' ? ', finished' : st ? ', read' : '')));
    if (rec.m.includes(s.id)) { a.append(icon(ICON.mark)); a.append(hidden(', bookmarked')); }
    if (view.k === 'book' && view.id === s.id) a.setAttribute('aria-current', 'page');
    return el('li', '', a);
  }
  function contents(t, inPage) {
    const b = book(t), rec = record(t), box = document.createDocumentFragment(), read = b.list.filter((s) => state(rec, s)).length;
    const H = 'h2', here = view.k === 'book' && b.by[view.id];
    box.append(el(H, '', 'Contents'), el('p', 'rd-sum', `${read} of ${b.list.length} pages read`));
    const saved = b.list.filter((s) => rec.m.includes(s.id));
    const group = (cls, title, count, list, open) => {
      const d = el('details', cls, el('summary', '', attrs(el('span', 'hud-diamond'), { 'aria-hidden': 'true' }), title, el('em', '', count)), el('ol', '', ...list.map((s) => row(t, s, rec))));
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
    if (view.k !== 'book') return;
    const spot = (x) => x.closest('details').dataset.rCh + ' ' + (x.getAttribute('href') || '');
    const open = new Set([...ui.toc.querySelectorAll('details[open]')].map((d) => d.dataset.rCh)), had = ui.toc.contains(document.activeElement) && spot(document.activeElement), y = ui.toc.scrollTop;
    ui.toc.replaceChildren(contents(view.t));
    ui.toc.querySelectorAll('details').forEach((d) => { d.open = open.has(d.dataset.rCh); });
    ui.toc.scrollTop = y;
    const f = had && [...ui.toc.querySelectorAll('a, summary')].find((x) => spot(x) === had);
    if (f) f.focus({ preventScroll: true });
    const on = !!view.id && record(view.t).m.includes(view.id);
    ui.mark.setAttribute('aria-pressed', String(on));
  }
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
  function code(h, cls) {
    const p = el('pre', cls || 'rd-code', attrs(el('code', '', html(h)), { translate: 'no' }));
    return p;
  }
  function codeBlock(b) {
    const box = el('div', 'rd-codebox');
    if (b.kind === 'danger') box.append(el('p', 'rd-k is-bad', 'Do not do this:'));
    box.append(code(b.h, 'rd-code' + (b.kind === 'danger' ? ' is-bad' : '')));
    if (b.out != null) box.append(el('p', 'rd-k', 'The screen shows:'), el('pre', 'rd-out', attrs(el('samp', '', b.out), { translate: 'no' })));
    if (b.error) box.append(el('p', 'rd-k is-bad', 'The compiler refuses it:'), el('pre', 'rd-out', attrs(el('samp', '', b.error), { translate: 'no' })));
    return box;
  }
  let nth = 0;
  function widget(b, ctx) {
    const title = b.title || (b.t === 'check' ? 'Check yourself' : 'Try it'), h = attrs(el('h3', '', title), { id: 'rd-w' + ++nth });
    const body = el('div', 'rd-wb'), box = attrs(el('section', 'rd-w hud-panel', el('div', 'rd-wh', attrs(el('span', 'hud-diamond'), { 'aria-hidden': 'true' }), h), body), { 'aria-labelledby': h.id });
    const plain = () => {
      const text = String(b.text || ''), rest = text.startsWith(title + '\n') ? text.slice(title.length + 1) : text;
      body.replaceChildren(el('p', 'rd-small', 'This part could not start. Here is what it shows.'), attrs(el('pre', 'rd-plain', rest), { translate: 'no' }));
    };
    const kind = b.t === 'check' ? 'check' : b.kind;
    try {
      if (!Object.prototype.hasOwnProperty.call(KINDS, kind)) throw new Error('no widget of the kind ' + kind);
      KINDS[kind](body, b, Object.assign({ on: (target, type, fn) => target.addEventListener(type, (e) => { try { fn(e); } catch (_) { plain(); } }) }, ctx));
    } catch (_) { plain(); }
    return box;
  }
  function draw(blocks, ctx) {
    return blocks.flatMap((b) => {
      if (b.t === 'html') return [...html(b.h).children];
      return b.t === 'code' ? [codeBlock(b)] : [widget(b, ctx)];
    });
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
      const nav = attrs(el('nav', 'rd-next'), { 'aria-label': 'Previous and next section' });
      const go = (sec, word) => { const a = link('', 'book', t, sec.id); a.append(el('small', '', word), `${sec.no} ${sec.title}`); if (word === 'Next') a.dataset.rNext = ''; return a; };
      nav.append(before ? go(before, 'Previous') : el('span'), after ? go(after, 'Next') : button('hud-btn', 'Back to the terminal', () => { wasRead(t, s); host.onClose('back'); }));
      col.append(nav);
    }
    pages.set(key, col);
    if (pages.size > KEEP) pages.delete(pages.keys().next().value);
    questions(col);
    return col;
  }
  function front(t, no) {
    const b = book(t), col = el('article', 'rd-col'), rec = record(t), first = b.list.find((s) => !state(rec, s)) || b.list[0];
    col.append(attrs(el('h1', '', b.title || name(t)), { tabindex: '-1' }));
    if (no) col.append(attrs(el('p', 'rd-lead', `There is no section ${no} in this book.`), { role: 'status' }));
    col.append(...draw(b.welcome, { host, track: t, section: '', done: () => '' }));
    const a = link(`${rec.r.length ? 'Go on with' : 'Start with'} ${first.no} ${first.title}`, 'book', t, first.id);
    a.className = 'hud-btn rd-start';
    col.append(el('p', '', a), attrs(el('div', 'rd-toc rd-inline', contents(t, true)), {}));
    questions(col);
    return col;
  }
  /** Questions named in the text (R24). A locked one is plain text. */
  function questions(box) {
    box.querySelectorAll('[data-r-qid]').forEach((q) => {
      const s = host.questionState(q.dataset.rQid), locked = s.state === 'locked', text = q.dataset.rText || (q.dataset.rText = q.textContent);
      q.textContent = text + (locked && s.why ? ` (${s.why})` : '');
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
    else host.go(lastBook ? { k: 'book', t: lastBook.t, id: lastBook.id, last: true } : { k: 'book', t: 'cpp', id: '' });
  }

  /* ---------- words: the card (READER.md 5.7) ---------- */
  function entries(t) {
    return glossary[t] ? Promise.resolve(glossary[t]) : host.data('glossary', t).then((g) => {
      if (g.schema !== window.GhostReader.schema) throw new Error('schema');
      return (glossary[t] = g);
    });
  }
  function example(e) { return code(e.x, 'rd-code'); }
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
      const kids = [el('b', 'rd-term', e.term), el('p', '', html(e.h)), example(e), link('Open in the glossary', 'glossary', t, e.id)];
      if (s && s.id !== view.id) kids.push(link(`Taught in ${s.no} ${s.title}`, 'book', t, s.id, e.id));
      a.setAttribute('aria-expanded', 'true');
      popup(a, e.term, kids, hover).seen = () => { const x = host.looked(t, e.id); if (x) host.announce(x); };
      if (hover) timers.look = setTimeout(() => { try { card.seen(); } catch (err) { trouble(err); } }, 1000);
      const got = hover ? '' : host.looked(t, e.id);
      host.announce(`${e.term}: ${e.def}${got ? ' ' + got : ''}`);
    }).catch(() => { if (view === now) note('The glossary did not load. Check the connection.'); });
  }
  function over(e) {
    if (e.pointerType !== 'mouse') return;
    const a = e.target.closest('[data-r-term]');
    if (card && (card.box.contains(e.target) || a === card.at)) { clearTimeout(timers.shut); return; }
    if (!a || a.dataset.rTerm === undefined) return;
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
  const key = (s) => String(s).toLowerCase().replace(/^std::/, '').replace(/[\s_-]/g, '');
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
  const letter = (e) => { const c = e.term.replace(/^std::/, '')[0].toUpperCase(); return c >= 'A' && c <= 'Z' ? c : 'Symbols'; };
  function wordList(t) {
    const g = glossary[t], word = asked[t] || '', hits = search(g, word), ul = ui.words;
    ui.count.textContent = hits.length ? `${hits.length} of ${g.entries.length} words` : 'No word like that yet. Try a shorter part of it.';
    ui.clear.hidden = !word;
    const items = [];
    let last = '';
    const sorted = key(word) ? hits : [...hits].sort((a, b) => (letter(a) === 'Symbols' ? 0 : 1) - (letter(b) === 'Symbols' ? 0 : 1) || a.term.replace(/^std::/, '').localeCompare(b.term.replace(/^std::/, ''), 'en', { sensitivity: 'base' }));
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
    host.glossaries.forEach((x) => { const o = el('option', '', NAMES[x] || x); o.value = x; o.selected = x === t; pick.append(o); });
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
      col.append(attrs(el('h1', '', `${NAMES[t]} glossary`), { tabindex: '-1' }), el('p', '', `${g.entries.length} words. Pick one from the list, or search for it.`));
      return col;
    }
    const row = (title, ...kids) => dl.append(el('dt', '', title), ...kids.map((k) => el('dd', '', k)));
    col.append(attrs(el('h1', '', e.term), { tabindex: '-1' }), el('p', 'rd-lead', html(e.h)), example(e), dl);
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
    if (s) save(t, (e) => { if (e.s !== id) { e.s = id; e.y = 0; } });
    ui.toc.replaceChildren(contents(t));
    ui.page.replaceChildren(s ? column(t, s) : front(t, view.no));
    ui.name.textContent = name(t);
    ui.sub.textContent = s ? `${s.no} ${s.title}` : 'Contents';
    document.title = (s ? `${s.no} ${s.title}, ` : '') + name(t);
    ui.mark.hidden = !s;
    marks();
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
    const cur = ui.toc.querySelector('[aria-current]');
    if (cur) ui.toc.scrollTop = Math.max(0, cur.offsetTop - ui.toc.clientHeight / 2);
  }
  function showWords(how) {
    const { t } = view, g = glossary[t] = how.data, e = g.entries.find((x) => x.id === view.id);
    if (ui.toc.classList.contains('rd-main') || ui.wordsOf !== t) glossaryPage(t);
    ui.wordsOf = t;
    if (ui.find.value !== (asked[t] || '')) ui.find.value = asked[t] || '';
    wordList(t);
    ui.page.replaceChildren(entry(t, e));
    ui.name.textContent = NAMES[t] + ' glossary';
    ui.sub.textContent = e ? e.term : '';
    document.title = (e ? e.term + ', ' : '') + NAMES[t] + ' glossary';
    ui.mark.hidden = true;
    turn('Back to page', ICON.page);
    ui.side.replaceChildren();
    const got = e ? host.looked(t, e.id) : '';
    if (got) host.announce(got);
    const cur = ui.words.querySelector('[aria-current]');
    if (cur) ui.words.scrollTop = Math.max(0, cur.offsetTop - ui.words.offsetTop - ui.words.clientHeight / 2);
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
  function open(at, h, v, how) {
    const first = root !== at || !ui.head || ui.head.parentNode !== at;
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
    ui.page.scrollTop = y * ui.page.scrollHeight;
    if (v.term) firstUse(v.term);
    ui.page.querySelectorAll('pre').forEach((p) => { if (p.scrollWidth > p.clientWidth) { p.tabIndex = 0; } });
    scrolled();
    if (!moved && !(stays && f.isConnected)) {
      const words = v.k === 'glossary' && (!v.id || v.last), row = words && ui.words.querySelector('a[tabindex="0"]');
      const to = typing ? ui.find : v.kept ? ui.toc.querySelector('select') : words && !how.back ? (touch() ? (ui.toc.offsetParent ? row : null) : ui.find) : null;
      const h1 = ui.page.querySelector('h1');
      if (to && to.offsetParent) to.focus({ preventScroll: true }); else if (h1.offsetParent) h1.focus({ preventScroll: true }); else (row || ui.find).focus({ preventScroll: true });
      if (typing) ui.find.setSelectionRange(caret, caret);
    }
    if (how.after >= 0) begin(how.after);
    else if (moving() !== 'off') { void ui.page.offsetWidth; ui.page.classList.add('rd-turn'); }
    if (v.k === 'book' && v.id) { const got = host.award(); if (got) host.announce(got); }
  }
  function close() {
    if (!root) return;
    try { closeCard(); settle(); keepPlace(); if (ui.seen) ui.seen.disconnect(); } finally {
      off.forEach((x) => x());
      Object.values(timers).forEach(clearTimeout);
      off = []; ui = {}; root = null; view = null;
    }
  }

  window.GhostReader = { api: 1, schema: 1, open, close, isOpen: () => !!root, find };
})();
