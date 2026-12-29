/* The learner's own work in the books (docs/v5/READER.md 8.4): what was typed into a cell, which steps of a project
   were passed, and the file that takes both to another computer. Loaded with the reader, written by hand.
   `io` is all it gets of the page: read(n), write(n, text) and drop(n) for its two keys (0: the work, 1: what could
   not be read), announce(text) and download(name, text). Whatever comes from storage or from a file is checked here
   and shown with textContent or in a textarea, never as HTML.
   Stored: { v: 1, b: { <book>: { '<section>/<cell>': { c, u, p: { t, l, c, o }, t } } } }
     c  the code in the cell, absent while it is the start code     t  when c changed last, in ms
     u  the code that a reset, a file or another tab took out of the cell
     p  a step that was passed: t first, l last, c and o the code that passed last and its output */
window.GhostWork = (io) => {
  'use strict';
  const CODE = 20000, OUT = 10000, ALL = 1000000, FILE = 12 * 1024 * 1024, WAIT = 500, SOON = 2000;
  const ID = /^[a-z0-9.-]{0,60}\/[a-z0-9-]{1,40}$/, BOOK = /^[a-z][a-z0-9]{0,23}$/;
  const LONG = 'This code is not kept: it is longer than 20,000 characters. Copy it into a file of your own before you leave.';
  const FULL = 'This browser could not keep your code. It is lost when you close the page. Download a copy now.';
  const plain = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const text = (s, most) => typeof s === 'string' && s.length <= most;

  /* ---------- the record ---------- */
  /** An entry with only what is right in it, its fields always in one order; null when nothing is left. */
  function entry(x) {
    const e = {}, when = (t) => (Number.isInteger(t) && t > 0 && t < 8.64e15 ? t : 0);
    if (!plain(x)) return null;
    if (text(x.c, CODE)) e.c = x.c;
    if (text(x.u, CODE)) e.u = x.u;
    if (plain(x.p) && text(x.p.c, CODE) && text(x.p.o, OUT)) e.p = { t: when(x.p.t), l: when(x.p.l), c: x.p.c, o: x.p.o };
    if (!Object.keys(e).length) return null;
    e.t = when(x.t);
    return e;
  }
  const get = (o, k) => { const [t, id] = k.split(' '); return (o.b[t] || {})[id] || null; };
  function put(o, k, x) {
    const [t, id] = k.split(' '), e = entry(x);
    if (e) (o.b[t] = o.b[t] || {})[id] = e; else if (o.b[t]) delete o.b[t][id];
    if (o.b[t] && !Object.keys(o.b[t]).length) delete o.b[t];
  }
  /** The record in `raw`, and whether all of it could be read. */
  function parse(raw) {
    const out = { v: 1, b: {} };
    if (raw === null) return { o: out, whole: true };
    try {
      const o = raw.length <= ALL && JSON.parse(raw);
      if (!plain(o) || o.v !== 1 || !plain(o.b)) return { o: out, whole: false };
      Object.keys(o.b).filter((t) => BOOK.test(t) && plain(o.b[t])).forEach((t) => Object.keys(o.b[t]).forEach((id) => { if (ID.test(id)) put(out, t + ' ' + id, o.b[t][id]); }));
      return { o: out, whole: JSON.stringify(o) === JSON.stringify(out) };
    } catch (_) { return { o: out, whole: false }; }
  }
  /** What the browser did not take: it lasts for this visit, and goes over what is stored. */
  const mine = new Map();
  let memo = null, era = 0;   // `era` goes up when all of it was deleted on purpose
  const told = new Set();
  /** A failure is said once aloud; the cell goes on showing it. */
  const warn = (s) => { if (!told.has(s)) { told.add(s); io.announce(s); } };
  function load() {
    const raw = io.read(0), r = parse(raw);
    mine.forEach((e, k) => put(r.o, k, e));
    return Object.assign(r, { raw });
  }
  /** One entry, for looking only. */
  function look(k) {
    if (mine.has(k)) return mine.get(k);
    const raw = io.read(0);
    if (!memo || memo.raw !== raw) memo = Object.assign(parse(raw), { raw });
    return get(memo.o, k);
  }
  /** What could not be read, put aside earlier or still in its place. Only the learner deletes it. */
  function unread() { look(' '); return [io.read(1), memo.whole ? null : memo.raw].filter(Boolean).join('\n\n'); }
  function aside(raw) {
    const had = io.read(1), all = had && had.endsWith(raw) ? had : [had, raw].filter(Boolean).join('\n\n');
    if (io.write(1, all)) return true;
    io.drop(0);   // a long one has no room twice
    return io.write(1, all) || (io.write(0, raw), false);
  }
  /** Read, change and write in one go. `fn` returns the keys that it changed. False: not stored. Then the change
   *  lasts for the visit, or with `whole` does not happen at all. */
  function change(fn, whole) {
    const r = load(), keys = fn(r.o), s = JSON.stringify(r.o);
    const ok = s.length <= ALL && (r.whole || aside(r.raw)) && (Object.keys(r.o.b).length ? io.write(0, s) : (io.drop(0), true));
    if (ok) mine.clear(); else if (!whole) keys.forEach((k) => mine.set(k, get(r.o, k)));
    return ok;
  }

  /* ---------- small tools ---------- */
  function el(tag, cls, ...kids) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    e.append(...kids.filter((k) => k || k === 0));
    return e;
  }
  function button(label, fn, main) {
    const b = el('button', 'hud-btn' + (main ? ' rd-main-btn' : ''), label);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  const date = (t, more) => (t ? new Date(t).toLocaleString('en-GB', Object.assign({ day: 'numeric', month: 'long', year: 'numeric' }, more)) : 'an unknown day');
  const time = (t) => date(t, { hour: '2-digit', minute: '2-digit' });
  const count = (n, one, more) => `${n} ${n === 1 ? one : more || one + 's'}`;
  /** Cells and panels that are on the page: what to do when the record has changed elsewhere. */
  const fresh = new WeakMap(), waiting = new Map();
  const sync = (root, now) => root.querySelectorAll('.rd-area, .rd-keep').forEach((x) => { if (fresh.has(x)) fresh.get(x)(now); });
  const flush = () => [...waiting.values()].forEach((f) => f());
  let nth = 0;

  /* ---------- one cell ---------- */
  /** `first`: the start code. `undo`: a button of the reader. `put(text)` types into the box, `fill(text)` only sets it. */
  function cell({ book, id, first, area, undo, put: type, fill }) {
    const k = book + ' ' + id, note = el('p', 'rd-small');
    let was = null, bad = '', old = null, born = era, at = 0;   // `at`: when this box saved last
    // `was`: the code of the record as this box knows it; `old`: one that is too long to keep
    note.id = 'rd-own' + ++nth;
    area.setAttribute('aria-describedby', note.id);
    const show = () => {
      const e = look(k) || {}, own = area.value !== first, back = e.u !== undefined || old !== null, said = [];
      undo.hidden = !back;
      if (bad) said.push(bad + ' ', bad === FULL && button('Download my work', () => save(book)));
      else if (own) said.push('This is your code. It is kept in this browser only. ');
      else if (back) said.push('This is the start code. Your earlier code is still here: press the button below. ');
      else if (unread()) said.push('Some of what this browser kept for you cannot be read any more. The contents page of this book gives it to you as a file. ');
      if (e.p) said.push(`You passed this step on ${date(e.p.t)}.`);
      note.replaceChildren(...said.filter(Boolean));
      note.hidden = !note.firstChild;
      note.className = bad ? 'rd-k is-bad' : 'rd-small';
    };
    const write = (c, more) => {
      waiting.delete(k);
      bad = c !== null && c.length > CODE ? LONG : '';
      if (!bad && !change((o) => {
        const e = get(o, k) || {}, now = e.c === undefined ? null : e.c;
        // Another tab wrote into this cell since: its code is not lost.
        if (now !== null && now !== was && now !== c) e.u = now;
        if (c === null) delete e.c; else e.c = c;
        if (more) more(e);
        e.t = Date.now();
        put(o, k, e);
        return [k];
      })) bad = FULL;
      if (bad !== LONG) { was = c; at = Date.now(); }
      if (bad) warn(bad);
      show();
    };
    const keep = () => {
      const c = area.value === first ? null : area.value;
      if (c === was && !bad) { waiting.delete(k); show(); } else write(c);
    };
    /** `now`: what the record says counts, whatever was typed here. */
    const take = (now) => {
      const gone = born !== era;
      if (gone) { born = era; bad = ''; old = null; }
      if (!now && (waiting.has(k) || bad)) return;
      const e = look(k), c = e && e.c !== undefined ? e.c : null;
      if (!now && !gone && c !== was && Date.now() - at < SOON) {
        // Two tabs saved at the same moment, and a browser may show one of them the record of before. Mine is not lost by that.
        const typed = was;
        if (!e || e.t < at) { was = c; write(typed); return; }
        if (typed !== null && e.u !== typed) change((o) => { put(o, k, Object.assign(get(o, k) || {}, { u: typed })); return [k]; });
      }
      if (c !== was || gone) { was = c; fill(c === null ? first : c); }
      show();
    };
    flush();
    take(true);
    fresh.set(area, take);
    return {
      note,
      typed() { if (!waiting.has(k)) { waiting.set(k, keep); setTimeout(() => { if (waiting.get(k) === keep) keep(); }, WAIT); } show(); },
      /** The start code is back in the box; `code` was there before. */
      reset(code) {
        old = code.length > CODE ? code : null;
        was = code;
        write(null, (e) => { if (old === null) e.u = code; });
      },
      undo() {
        const code = old !== null ? old : (look(k) || {}).u, now = area.value;
        if (code === undefined) return;
        old = now.length > CODE ? now : null;
        area.focus();
        type(code);
        was = now;
        write(code, (e) => { if (now === first || old !== null) delete e.u; else e.u = now; });
      },
      passed(code, out) {
        flush();
        if (code.length > CODE) return;   // the cell says already that it is too long
        const now = Date.now(), o = out.length > OUT ? out.slice(0, OUT - 6) + '\n(cut)' : out;
        if (!change((r) => { const e = get(r, k) || {}; put(r, k, Object.assign(e, { p: { t: e.p ? e.p.t : now, l: now, c: code, o } })); return [k]; })) {
          bad = FULL;
          warn(bad);
        }
        show();
      },
    };
  }

  /* ---------- the file ---------- */
  const books = {};   // what the reader said about a book, by its id
  /** All work in a book as a file that a person can read, too: code stands in it line by line. */
  function save(book) {
    flush();
    const p = books[book], mineOf = load().o.b[book] || {}, r = p.record(), iso = (t) => (t ? new Date(t).toISOString() : ''), lines = (s) => s.split('\n');
    const name = (id) => { const w = p.where(id); return { cell: id, page: w ? w.at : 'no longer in this book', title: w ? w.title : '' }; };
    const all = Object.entries(mineOf), now = new Date();
    const data = {
      'ghost-work': 1, book, about: `My work in "${p.title}", a book of Ghost Training Terminal. To load it, open the contents page of that book and press "Load a file".`, saved: now.toISOString(),
      place: r.s, pages_read: r.r, checkpoints_done: r.c, bookmarks: r.m,
      steps_passed: all.filter(([, e]) => e.p).map(([id, e]) => Object.assign(name(id), { first_passed: iso(e.p.t), last_passed: iso(e.p.l), code: lines(e.p.c), output: lines(e.p.o) })),
      code: all.filter(([, e]) => e.c !== undefined || e.u !== undefined).map(([id, e]) => Object.assign(name(id), { changed: iso(e.t) }, e.c !== undefined ? { code: lines(e.c) } : {}, e.u !== undefined ? { earlier_code: lines(e.u) } : {})),
    };
    const file = `my-work-${book}-${now.toISOString().slice(0, 10)}.json`;
    return io.download(file, JSON.stringify(data, null, 1) + '\n') ? file : '';
  }
  /** A file as { cells: { id: entry }, rec, left }, or { no: why it is refused }. */
  function open(raw, book) {
    const cells = {}, now = Date.now();
    let f, left = 0;
    try { f = JSON.parse(raw); } catch (_) {}
    if (!plain(f) || !Number.isInteger(f['ghost-work']) || f['ghost-work'] < 1) return { no: 'This is not a file of your work, or it is damaged.' };
    if (f['ghost-work'] > 1) return { no: 'This file comes from a later release of this page. Reload the page, then try again.' };
    if (f.book !== book) return { no: `This file belongs to another book${text(f.book, 24) && BOOK.test(f.book) ? `, "${f.book}"` : ''}. Load it on the contents page of that book.` };
    // null: there is something, and it is no code.
    const code = (x) => (x === undefined ? x : Array.isArray(x) && x.every((l) => typeof l === 'string') ? x.join('\n').replace(/\r\n?/g, '\n') : null), when = (x) => (typeof x === 'string' && Math.min(now, Date.parse(x))) || 0;
    const each = (list, make) => (Array.isArray(list) ? list : []).forEach((x) => {
      const id = plain(x) && typeof x.cell === 'string' && ID.test(x.cell) && x.cell, e = id && make(x), good = e && entry(e);
      // Something that is too long or no text is left out, and counted.
      if (!good || Object.keys(e).some((n) => n !== 't' && e[n] !== undefined && !(n in good))) left++;
      if (good) cells[id] = Object.assign(cells[id] || {}, good);
    });
    each(f.steps_passed, (x) => ({ p: { t: when(x.first_passed), l: when(x.last_passed), c: code(x.code), o: code(x.output) } }));
    each(f.code, (x) => ({ c: code(x.code), u: code(x.earlier_code), t: when(x.changed) }));
    return { cells, rec: { s: [f.place], r: f.pages_read, c: f.checkpoints_done, m: f.bookmarks }, left };
  }
  /** Puts a file into the record. `takes`: the cells whose code here gives way; it stays behind the undo button. */
  function merge(f, book, takes) {
    const n = { codes: 0, steps: 0 };
    const ok = change((o) => Object.entries(f.cells).map(([id, x]) => {
      const k = book + ' ' + id, e = get(o, k) || {};
      if (x.c !== undefined && x.c !== e.c && (e.c === undefined || takes.has(id))) { if (e.c !== undefined) e.u = e.c; e.c = x.c; e.t = x.t; n.codes++; }
      if (x.u !== undefined && e.u === undefined && x.u !== e.c) e.u = x.u;
      if (x.p && JSON.stringify(x.p) !== JSON.stringify(e.p)) {
        const p = e.p || x.p, last = x.p.l > p.l ? x.p : p, next = { t: Math.min(x.p.t || p.t, p.t || x.p.t), l: last.l, c: last.c, o: last.o };
        if (JSON.stringify(next) !== JSON.stringify(e.p)) n.steps++;
        e.p = next;
      }
      put(o, k, e);
      return k;
    }), true);
    return ok && n;
  }

  /* ---------- the panel on the contents page and at the end of a step ---------- */
  /** `p`: { book, title, where(id), record(), save(fn), clean(record), loaded() } from the reader. */
  function panel(p) {
    const gem = el('span', 'hud-diamond');
    gem.setAttribute('aria-hidden', 'true');
    const { book } = p, box = el('div', 'rd-wb'), h = el('h3', '', 'Keep a copy of your work'), all = el('section', 'rd-w hud-panel rd-keep', el('div', 'rd-wh', gem, h), box);
    const here = el('p', ''), say = el('p', ''), ask = el('div', 'rd-res'), hurt = el('div', ''), pick = el('input');
    h.id = 'rd-keep' + ++nth;
    all.setAttribute('aria-labelledby', h.id);
    say.setAttribute('role', 'status');
    pick.type = 'file'; pick.accept = '.json,application/json'; pick.hidden = true;
    const tell = (s) => { say.textContent = s; };
    const down = (name) => tell(name ? `Your browser saves it as ${name}, where it puts its downloads.` : 'This browser refused the download.');
    const show = () => {
      const list = Object.values(load().o.b[book] || {}), codes = list.filter((e) => e.c !== undefined).length, steps = list.filter((e) => e.p).length, broken = unread();
      here.textContent = codes || steps ? `Kept here now: code in ${count(codes, 'cell')}${steps ? `, and ${count(steps, 'passed step')}` : ''}.` : 'Nothing of yours is kept here yet. It starts as soon as you change the code of a cell.';
      hurt.replaceChildren(...(broken ? [el('p', '', 'Some of what this browser kept for you cannot be read any more. Nothing of it was deleted. You can have it as it is.'),
        el('div', 'rd-btns', button('Download what cannot be read', (e) => {
          const saved = io.download('my-work-unread.txt', unread()), row = e.target.parentNode;
          down(saved && 'my-work-unread.txt');
          if (saved && !row.children[1]) row.append(button('Delete it in this browser', () => { chooser.focus(); change(() => []); io.drop(1); memo = null; sync(document); tell('Deleted.'); }));
        }))] : []));
    };
    const done = (f, takes, both) => {
      const n = merge(f, book, takes), had = p.record(), rec = p.clean(f.rec), more = {};
      chooser.focus();
      ask.replaceChildren();
      if (!n) { tell('There is no room for this file in this browser. Nothing was changed.'); return; }
      ['r', 'c', 'm'].forEach((x) => { more[x] = rec[x].filter((id) => !had[x].includes(id)); });
      const over = Math.max(0, had.m.length + more.m.length - 50);
      if (more.r.length + more.c.length + more.m.length || (!had.s && rec.s)) p.save((e) => { ['r', 'c', 'm'].forEach((x) => { e[x] = e[x].concat(more[x]); }); if (!e.s) e.s = rec.s; });
      const list = [n.codes && 'code for ' + count(n.codes, 'cell'), n.steps && count(n.steps, 'passed step'), more.r.length && count(more.r.length, 'page') + ' read', more.c.length && count(more.c.length, 'checkpoint'), more.m.length - over > 0 && count(more.m.length - over, 'bookmark')].filter(Boolean);
      const kept = both.length - takes.size;
      sync(document, true);
      p.loaded();
      tell([list.length ? 'Loaded: ' + list.join(', ') + '.' : 'There is nothing in this file that is not here already.', kept && `${count(kept, 'cell')} kept the code that was here.`,
        takes.size && 'The code that gave way is behind the button "Bring back my earlier code" of its cell.', f.left && `${count(f.left, 'entry', 'entries')} of the file could not be read and ${f.left === 1 ? 'was' : 'were'} left out.`, over && `${count(over, 'bookmark')} had no room: there can be 50.`].filter(Boolean).join(' '));
    };
    /** The cells with other code here than in the file: what differs, and which one to use. The later one is chosen at first. */
    const choose = (f, o) => {
      const mineOf = o.b[book] || {}, both = Object.keys(f.cells).filter((id) => mineOf[id] && mineOf[id].c !== undefined && f.cells[id].c !== undefined && mineOf[id].c !== f.cells[id].c);
      if (!both.length) { done(f, new Set(), both); return; }
      const sets = both.map((id) => {
        const a = mineOf[id], b = f.cells[id], w = p.where(id), name = el('p', 'rd-k', w ? `${w.at}: ${w.title}` : `${id}, a cell that is no longer in this book`), group = 'rd-pick' + ++nth;
        const part = (title, s) => [el('p', 'rd-k', title), el('pre', 'rd-out is-said', s)];
        const option = (value, label, on) => { const r = el('input'); r.type = 'radio'; r.name = group; r.value = value; r.checked = on; return el('label', 'rd-opt', r, el('span', 'rd-ot is-prose', label + (on ? ' (the later one)' : ''))); };
        name.id = group;
        const s = el('div', '', name, option('here', `Keep what is here, from ${time(a.t)}`, a.t >= b.t), option('file', `Take the one in the file, from ${time(b.t)}`, a.t < b.t), el('details', '', el('summary', '', 'See both'), ...part('Here:', a.c), ...part('In the file:', b.c)));
        s.setAttribute('role', 'radiogroup');
        s.setAttribute('aria-labelledby', group);
        s.dataset.rCell = id;
        return s;
      });
      const go = () => done(f, new Set(sets.filter((s) => s.querySelector('[value="file"]').checked).map((s) => s.dataset.rCell)), both);
      ask.replaceChildren(...sets, el('div', 'rd-btns', button('Load with these choices', safe(go), true), button('Cancel', () => { chooser.focus(); ask.replaceChildren(); tell('Nothing was changed.'); })));
      tell(`${count(both.length, 'cell')} ${both.length === 1 ? 'has' : 'have'} other code here than in the file. Nothing is changed yet. Choose below, then press "Load with these choices".`);
    };
    const safe = (fn) => (...a) => { try { return fn(...a); } catch (err) { console.warn('book work:', err); tell('That did not work.'); return null; } };
    const chooser = button('Load a file', () => pick.click());
    pick.addEventListener('change', () => {
      const file = pick.files[0];
      ask.replaceChildren();
      if (!file) return;
      if (file.size > FILE) tell('This file is too big: a file of your work has at most 12 MB. Nothing was changed.');
      else {
        file.text().then(safe((raw) => {
          flush();
          const f = open(raw, book);
          if (f.no) tell(f.no + ' Nothing was changed.'); else choose(f, load().o);
        }), () => tell('This file could not be opened. Nothing was changed.'));
      }
      pick.value = '';
    });
    box.append(el('p', '', 'What you type into a cell is kept in this browser only. It is not sent anywhere. Two people who share this browser share it, too. It is gone when the data of the browser is deleted, so download a copy now and then.'),
      el('p', '', 'The file has your code, the steps you passed, your place, the pages read, checkpoints and bookmarks of this book. You can open it in any editor, and load it on another computer.'), here, el('div', 'rd-btns', button('Download my work', safe(() => down(save(book))), true), chooser, pick), say, ask, hurt);
    fresh.set(all, show);
    show();
    return all;
  }

  window.addEventListener('storage', (e) => { if (!e.key || e.key === io.key) sync(document); });
  window.addEventListener('pageshow', () => sync(document));
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); else sync(document); });
  return { cell, panel, sync, flush, know: (p) => { books[p.book] = p; }, forget() { mine.clear(); waiting.clear(); memo = null; era++; sync(document); } };
};
