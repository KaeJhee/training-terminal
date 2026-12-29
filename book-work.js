/* The learner's own work in the books (docs/v5/READER.md 8.4): what was typed into a cell, which steps of a project
   were passed, and the file that takes both to another computer. Loaded with the reader, written by hand.
   `io` is all it gets of the page: read(n), write(n, text) and drop(n) for its two keys (0: the work, 1: what could
   not be read), announce(text) and download(name, text). Whatever comes from storage or from a file is checked here
   and shown with textContent or in a textarea, never as HTML.
   Stored: { v: 1, b: { <book>: { '<section>/<cell>': { c, u: [{ t, c }], p: { t, l, c, o }, t } } }, s: [[page, n]] }
     c  the code in the cell, absent while it is the start code     t  when c changed last, in ms
     u  code that something took out of the cell, the latest first. Nothing leaves this list but by the learner's hand
     p  a step that was passed: t first, l last, c and o the code that passed last and its output
     s  the pages that stored last, by a random name, each with the number of its last save */
window.GhostWork = (io) => {
  'use strict';
  const CODE = 20000, OUT = 10000, ALL = 1000000, FILE = 12 * 1024 * 1024, WAIT = 500, SOON = 5000, PAGES = 8, SHOWN = 20, ASKED = 100;
  const ID = /^[a-z0-9.-]{0,60}\/[a-z0-9-]{1,40}$/, BOOK = /^[a-z][a-z0-9]{0,23}$/;
  const LONG = 'This code is not kept: it is longer than 20,000 characters. It is lost when you close the page. Download it now.';
  const FULL = 'This browser could not keep your code. It is lost when you close the page. Download a copy now.';
  const plain = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const text = (s, most) => typeof s === 'string' && s.length <= most;
  const none = (o) => { for (const k in o) return !k; return true; };

  /* ---------- the record ---------- */
  const when = (t) => (Number.isInteger(t) && t > 0 && t < 2.5e14 ? t : 0);
  /** An entry with only what is right in it, its fields always in one order; null when nothing is left. */
  function entry(x) {
    if (!plain(x)) return null;
    const e = {}, u = (Array.isArray(x.u) ? x.u : []).filter((v) => plain(v) && text(v.c, CODE)).map((v) => ({ t: when(v.t), c: v.c }));
    if (text(x.c, CODE)) e.c = x.c;
    if (u.length) e.u = u;
    if (plain(x.p) && text(x.p.c, CODE) && text(x.p.o, OUT)) e.p = { t: when(x.p.t), l: when(x.p.l), c: x.p.c, o: x.p.o };
    if (none(e)) return null;
    e.t = when(x.t);
    return e;
  }
  const get = (o, k) => { const [t, id] = k.split(' '); return (o.b[t] || {})[id] || null; };
  function put(o, k, x) {
    const [t, id] = k.split(' '), e = entry(x);
    if (e) (o.b[t] = o.b[t] || {})[id] = e; else if (o.b[t]) { delete o.b[t][id]; if (none(o.b[t])) delete o.b[t]; }
  }
  /** The record in `raw`, and whether all of it could be read. The time grows with its length, however many cells it has. */
  function parse(raw) {
    const out = { v: 1, b: {} };
    if (raw === null) return { o: out, whole: true };
    try {
      const o = raw.length <= ALL && JSON.parse(raw);
      if (!plain(o) || o.v !== 1 || !plain(o.b)) return { o: out, whole: false };
      Object.keys(o.b).filter((t) => BOOK.test(t) && plain(o.b[t])).forEach((t) => {
        const all = {};
        Object.keys(o.b[t]).forEach((id) => { const e = ID.test(id) && entry(o.b[t][id]); if (e) all[id] = e; });
        if (!none(all)) out.b[t] = all;
      });
      const s = (Array.isArray(o.s) ? o.s : []).filter((x) => Array.isArray(x) && /^[a-z0-9]{1,8}$/.test(x[0]) && Number.isInteger(x[1])).slice(0, PAGES);
      if (s.length) out.s = s;
      return { o: out, whole: JSON.stringify(o) === JSON.stringify(out) };
    } catch (_) { return { o: out, whole: false }; }
  }
  const stamp = (e) => (e ? JSON.stringify(entry(e)) : '');
  const later = (a, b) => (b.t || 0) > (a.t || 0);
  /** Puts code in front of the earlier code of an entry. */
  const tuck = (e, c, t) => { e.u = [{ t, c }, ...(e.u || []).filter((v) => v.c !== c)]; };
  /** Two versions of one entry as one. `c`, `p`: the code in the cell, the passed step is that of `b`. The code that
   *  gives way becomes earlier code, so nothing is lost. */
  function unite(a, b, c, p) {
    const x = b.c !== undefined && (c || a.c === undefined), e = x ? { c: b.c, t: b.t } : { c: a.c, t: a.t || b.t }, seen = new Set([e.c]);
    const all = [...(x ? [a] : []), ...(a.u || []), ...(x ? [] : [b]), ...(b.u || [])];
    e.p = a.p || b.p;
    if (a.p && b.p) {
      const one = a.p.c === b.p.c, y = one ? b.p.l > a.p.l : p, last = y ? b.p : a.p;
      if (!one) all.push({ c: (y ? a : b).p.c, t: (y ? a : b).p.l });
      e.p = { t: Math.min(a.p.t || b.p.t, b.p.t || a.p.t), l: last.l, c: last.c, o: last.o };
    }
    e.u = all.filter((v) => v.c !== undefined && !seen.has(v.c) && seen.add(v.c));
    return e;
  }

  /* ---------- the store ---------- */
  /** What the browser did not take, by cell: { e, from: the entry that was stored then }. It lasts for this visit. */
  const mine = new Map();
  /** What this page stored a moment ago: { e, n: its save, past: what was there before, at, left: repairs }. */
  const recent = new Map(), me = 'p' + Math.random().toString(36).slice(2, 8);
  let turn = 0, mended = -SOON, soon;
  /** Code that is too long to keep: { now: in the box, t, old: taken out of it }. It lasts for this visit. */
  const loose = new Map();
  /** What the reader said about a book, by its id. */
  const books = {};
  const told = new Set();
  let memo = null;
  /** Said once aloud; the cell shows it. */
  const warn = (s) => { if (!told.has(s)) { told.add(s); io.announce(s); } };
  /** What is stored, to look at. */
  function stored() {
    const raw = io.read(0);
    if (!memo || memo.raw !== raw) memo = Object.assign(parse(raw), { raw });
    return memo;
  }
  /** What this page knows: the store, its own last saves that another tab wrote over, and what the browser did not take. */
  function known() {
    const { raw, o: { b, s } } = stored(), o = { v: 1, b: {}, s }, now = performance.now(), knows = ((s || []).find((x) => x[0] === me) || [0, 0])[1];
    Object.keys(b).forEach((t) => { o.b[t] = Object.assign({}, b[t]); });
    // No record at all: everything was deleted on purpose.
    recent.forEach((x, k) => { if (raw === null || now - x.at > SOON) recent.delete(k); else if (x.n > knows) put(o, k, join(get(o, k) || {}, x)); });
    mine.forEach((x, k) => { const e = get(o, k), m = x.e || {}; put(o, k, stamp(e) === x.from ? x.e : unite(e || {}, m, later(e || {}, m), later((e || {}).p || {}, m.p || {}))); });
    return o;
  }
  const look = (k) => get(mine.size || recent.size ? known() : stored().o, k);
  /** What could not be read, put aside earlier or still in its place. Only the learner deletes it. */
  function unread() { const r = stored(); return [io.read(1), r.whole ? null : r.raw].filter(Boolean).join('\n\n'); }
  function aside(raw) {
    const had = io.read(1), all = had && had.endsWith(raw) ? had : [had, raw].filter(Boolean).join('\n\n');
    if (io.write(1, all)) return true;
    io.drop(0);   // a long one has no room twice
    return io.write(1, all) || (io.write(0, raw), false);
  }
  /** Read, change and write in one go. `fn(entry, key)` changes a copy of the entry of each of `keys`, or returns another.
   *  False: not stored. Then the change lasts for the visit, or with `whole` does not happen at all. */
  function change(keys, fn, { whole = false, again = false } = {}) {
    const had = stored(), o = known(), from = keys.map((k) => stamp(get(had.o, k))), held = mine.size;
    keys.forEach((k) => { const e = Object.assign({}, get(o, k)); put(o, k, fn(e, k) || e); });
    if (had.whole && !held && keys.every((k, i) => stamp(get(o, k)) === from[i])) { panels(); return true; }
    o.s = [[me, again ? turn : ++turn], ...(o.s || []).filter((x) => x[0] !== me)].slice(0, PAGES);
    const s = JSON.stringify(o), ok = s.length <= ALL && (had.whole || aside(had.raw)) && io.write(0, s);
    if (ok) {
      if (!again) keys.forEach((k, i) => { const x = recent.get(k); recent.set(k, { e: get(o, k), n: turn, past: [...(x ? x.past : []), from[i]].slice(-6), at: performance.now(), left: 3 }); });
      mine.clear();
      memo = { raw: s, o, whole: true };
    } else if (whole) return false;
    else keys.forEach((k, i) => mine.set(k, { e: get(o, k), from: from[i] }));
    panels();
    if (held && ok) sync(document);
    new Set(keys.filter((k) => !get(had.o, k) !== !get(o, k)).map((k) => k.split(' ')[0])).forEach((t) => { if (books[t]) books[t].marks(); });
    return ok;
  }
  const codes = (e) => [e.c, ...(e.u || []).map((v) => v.c), (e.p || {}).c];
  /** `e`, stored by a tab that did not know the save `x` of this page, and that save, as one. In the box: what the other tab
   *  put there or, if it left the box alone, this page. The rest is earlier code. */
  function join(e, x) {
    const m = x.e || {}, was = x.past.map((s) => (s ? JSON.parse(s) : {})), before = new Set(was.flatMap(codes)), left = new Set(codes(m)), free = was.some((w) => w.c === e.c);
    const last = (p) => ({ t: (p || {}).l }), u = (e.u || []).filter((v) => left.has(v.c) || !before.has(v.c));   // not what this page deleted
    const r = unite({ u: m.u, p: m.p }, { c: free ? m.c : e.c, t: free ? m.t : e.t, u, p: e.p }, false, later(last(m.p), last(e.p)));
    if (m.c !== undefined && m.c !== r.c) tuck(r, m.c, m.t);
    return r;
  }
  /** Two tabs save at the same moment, and a browser may show one of them the record of before (Firefox does). A record whose
   *  `s` has the last save of this page was changed on purpose, and stands. In another one that save is missing: here it is
   *  stored again, at most three times, 300 ms apart, within SOON. It is no new save, so this ends. It asks no clock. */
  function mend() {
    const had = stored().o, o = known(), lost = [...recent].filter(([k, x]) => x.left && stamp(get(o, k)) !== stamp(get(had, k)));
    if (!lost.length) return;
    clearTimeout(soon);
    if (performance.now() - mended < 300) { soon = setTimeout(seen, 300); return; }
    mended = performance.now();
    lost.forEach(([, x]) => { x.left--; });
    change(lost.map(([k]) => k), () => 0, { again: true });
  }
  /** The pages of a book that have work of the learner. */
  const pages = (book) => new Set([...Object.keys(known().b[book] || {}), ...[...loose.keys()].filter((k) => k.startsWith(book + ' ')).map((k) => k.split(' ')[1])].map((id) => id.split('/')[0]));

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
  const listed = (a) => a.join(', ').replace(/, (?=[^,]*$)/, ', and ');
  const saves = (name) => (name ? `Your browser saves it as ${name}, where it puts its downloads.` : 'This browser refused the download.');
  /** Cells and panels that are on the page: what to do when the record has changed elsewhere. */
  const fresh = new WeakMap(), waiting = new Map();
  const renew = (root, which) => root.querySelectorAll(which).forEach((x) => { if (fresh.has(x)) fresh.get(x)(); });
  const panels = () => renew(document, '.rd-keep'), sync = (root) => renew(root, '.rd-area, .rd-keep');
  const flush = () => [...waiting.values()].forEach((f) => f());
  let nth = 0;

  /* ---------- one cell ---------- */
  /** `first`: the start code. `undo`: a button of the reader. `put(text)` types into the box, `fill(text)` only sets it. */
  function cell({ book, id, first, area, undo, put: type, fill }) {
    const k = book + ' ' + id, note = el('p', 'rd-small'), more = el('details', 'rd-old');
    let was = null, over = false, drawn = '';   // `was`: the code of the record as this box knows it; `over`: a step passed with code that is too long
    note.id = 'rd-own' + ++nth;
    area.setAttribute('aria-describedby', note.id);
    const rack = () => loose.get(k) || { old: [] };
    /** Code that is too long: what is in the box, and what was. */
    const hold = (now, old) => { if (now === undefined && !old.length) loose.delete(k); else loose.set(k, { now, t: Date.now(), old }); };
    const txt = (c) => { const name = 'my-code.txt'; io.announce(saves(io.download(name, c) && name)); };
    /** What else there is than the code in the box: what a reset, a file or another tab took out of it, and what passed. */
    const others = () => {
      const e = look(k) || {}, old = [...rack().old, ...(e.u || [])].filter((v) => v.c !== area.value), p = e.p;
      return { old, all: p && p.c !== area.value && !old.some((v) => v.c === p.c) ? [...old, { t: p.l, c: p.c }] : old, p };
    };
    const show = () => {
      const { old, all, p } = others(), l = rack(), said = [];
      let act = null;
      undo.hidden = !old.length;
      const bad = l.now !== undefined ? LONG : mine.has(k) ? FULL : '';
      if (bad) {
        said.push(bad + ' ', over && 'The step is passed, but that is not kept either. ');
        act = bad === FULL ? button('Download my work', () => io.announce(saves(save(book).file))) : button('Download this code', () => txt(area.value));
      } else if (area.value !== first) {
        said.push('This is your code. It is kept in this browser only. A private window forgets it when you close it. ');
        act = books[book] && button('Keep a copy', () => books[book].panel());
      } else if (old.length) said.push('This is the start code. Your earlier code is still here: press the button below. ');
      else if (unread()) said.push('Some of what this browser kept for you cannot be read any more. The contents page of this book gives it to you as a file. ');
      if (p) said.push(`You passed this step on ${date(p.t)}. `);
      said.push(act);
      // The same words stay as they are: the focus may be on a button in them.
      const kids = said.filter(Boolean), says = kids.map((x) => x.textContent || x).join('');
      if (note.textContent !== says) note.replaceChildren(...kids);
      note.hidden = !kids.length;
      note.className = bad ? 'rd-k is-bad' : 'rd-small';
      more.hidden = all.length < 2 && all.length === old.length;
      if (more.hidden) more.open = false;
      more.firstChild.textContent = `Earlier code (${all.length})`;
      draw();
    };
    /** The list of earlier code, once it is open. */
    function draw() {
      const { old, all, p } = others(), now = more.open ? JSON.stringify([all.map((v) => [v.t, v.c.length, v.c.slice(0, 200)]), p && p.l]) : '';
      if (now === drawn) return;
      drawn = now;
      let sure = false;
      const gone = button(`Delete ${old.length > 1 ? `these ${old.length}` : 'this'} for good`, () => {
        if (!sure) { sure = true; gone.textContent = 'Press again to delete. This cannot be undone'; io.announce(gone.textContent); return; }
        hold(rack().now, []);
        area.focus();
        change([k], (e) => { e.u = (e.u || []).filter((v) => !old.some((x) => x.c === v.c)); });
        show();
        io.announce('Deleted.');
      });
      more.replaceChildren(more.firstChild, ...(now ? [...all.slice(0, SHOWN).flatMap((v) => {
        const name = `${p && p.c === v.c ? 'The code that passed' : 'Earlier code'}, from ${time(v.t)}`, b = button('Bring this back', () => bring(v.c));
        b.setAttribute('aria-label', 'Bring this back: ' + name);
        return [el('p', 'rd-k', name + ':'), el('pre', 'rd-out is-said', v.c), b, v.c.length > CODE && button('Download this code', () => txt(v.c))].filter(Boolean);
      }), all.length > SHOWN && el('p', 'rd-k', `And ${all.length - SHOWN} more. "Download my work" has them all.`), old.length && el('p', '', gone)].filter(Boolean) : []));
    }
    more.append(el('summary', ''));
    more.addEventListener('toggle', draw);
    /** `then`: what else to do with the entry. */
    const write = (c, then) => {
      waiting.delete(k);
      const long = c !== null && c.length > CODE;
      if (long || rack().now !== undefined) hold(long ? c : undefined, rack().old);
      if (long) warn(LONG); else over = false;
      if ((!long || then) && !change([k], (e) => {
        // Another tab wrote into this cell since: its code is not lost.
        if (e.c !== undefined && e.c !== was && e.c !== c) tuck(e, e.c, e.t);
        if (then) then(e);
        if (long) return;
        if (c === null) delete e.c; else e.c = c;
        e.t = Date.now();
      })) warn(FULL);
      if (!long) was = c;
      show();
      if (long) panels();
    };
    const keep = () => {
      const c = area.value === first ? null : area.value;
      if (c === was && !mine.has(k) && rack().now === undefined) { waiting.delete(k); show(); } else write(c);
    };
    /** `c` leaves the box. One that is too long cannot be stored; then the last one that could be is not lost with it. */
    const leave = (c) => {
      if (c.length > CODE) hold(undefined, [{ t: Date.now(), c }, ...rack().old]);
      return (e) => { if (c.length <= CODE) tuck(e, c, e.c === c ? e.t : Date.now()); else if (e.c !== undefined) tuck(e, e.c, e.t); };
    };
    function bring(code) {
      if (area.readOnly) { io.announce('A program is running. Wait for its end, or press Stop.'); return; }
      if (waiting.has(k)) keep();
      const now = area.value, tucks = now === first ? () => {} : leave(now);
      hold(undefined, rack().old.filter((v) => v.c !== code));
      area.focus();
      type(code);
      write(code === first ? null : code, (e) => { e.u = (e.u || []).filter((v) => v.c !== code); tucks(e); });
    }
    /** What the record says goes into the box, but not over something that was typed here and is not saved yet. */
    const take = () => {
      if (waiting.has(k)) return;
      const e = look(k), c = rack().now;
      was = e && e.c !== undefined ? e.c : null;
      const code = c !== undefined ? c : was === null ? first : was;
      if (area.value !== code) fill(code);
      show();
    };
    flush();
    take();
    fresh.set(area, take);
    return {
      note, more,
      typed() { if (!waiting.has(k)) { waiting.set(k, keep); setTimeout(() => { if (waiting.get(k) === keep) keep(); }, WAIT); } show(); },
      /** The start code is back in the box; `code` was there before. */
      reset(code) { write(null, leave(code)); },
      undo() { const { old } = others(); if (old.length) bring(old[0].c); },
      passed(code, out) {
        flush();
        over = code.length > CODE;
        const now = Date.now(), o = out.length > OUT ? out.slice(0, OUT - 6) + '\n(cut)' : out;
        if (!over && !change([k], (e) => { e.p = { t: e.p ? e.p.t : now, l: now, c: code, o }; })) warn(FULL);
        show();
      },
    };
  }

  /* ---------- the file ---------- */
  /** In the time of this computer, as the page says it, with its distance from UTC. */
  function local(t) {
    if (!t) return '';
    const z = -new Date(t).getTimezoneOffset(), two = (n) => String(Math.floor(Math.abs(n))).padStart(2, '0');
    return new Date(t + z * 60000).toISOString().slice(0, -1) + (z < 0 ? '-' : '+') + two(z / 60) + ':' + two(z % 60);
  }
  /** All work in a book as a file that a person can read, too: code stands in it line by line. { file, out: cells with
   *  code that is too long for it }. */
  function save(book) {
    flush();
    const p = books[book], r = p.record(), lines = (s) => s.split('\n'), now = local(Date.now());
    const name = (id) => { const w = p.where(id); return { cell: id, page: w ? w.at : 'no longer in this book', title: w ? w.title : '' }; };
    const all = Object.entries(known().b[book] || {}), long = [...loose.keys()].filter((k) => k.startsWith(book + ' ')).map((k) => name(k.split(' ')[1]));
    const data = Object.assign({
      'ghost-work': 1, book, about: `My work in "${p.title}", a book of Ghost Training Terminal. To load it, open the contents page of that book and press "Load a file".`, saved: now,
      place: r.s, pages_read: r.r, checkpoints_done: r.c, bookmarks: r.m,
      steps_passed: all.filter(([, e]) => e.p).map(([id, e]) => Object.assign(name(id), { first_passed: local(e.p.t), last_passed: local(e.p.l), code: lines(e.p.c), output: lines(e.p.o) })),
      code: all.filter(([, e]) => e.c !== undefined || e.u).map(([id, e]) => Object.assign(name(id), { changed: local(e.t) }, e.c !== undefined ? { code: lines(e.c) } : {}, e.u ? { earlier: e.u.map((v) => ({ changed: local(v.t), code: lines(v.c) })) } : {})),
    }, long.length ? { too_long_for_this_file: long } : {});
    const file = `my-work-${book}-${now.slice(0, 10)}.json`;
    return { file: io.download(file, JSON.stringify(data, null, 1) + '\n') ? file : '', out: long.length };
  }
  /** A file as { cells: { id: entry }, rec, left }, or { no: why it is refused }. */
  function open(raw, book) {
    const all = new Map(), cells = {}, now = Date.now();
    let f, left = 0;
    try { f = JSON.parse(raw); } catch (_) {}
    if (!plain(f) || !Number.isInteger(f['ghost-work']) || f['ghost-work'] < 1) return { no: 'This is not a file of your work, or it is damaged.' };
    if (f['ghost-work'] > 1) return { no: 'This file comes from a later release of this page. Reload the page, then try again.' };
    if (f.book !== book) return { no: `This file belongs to another book${text(f.book, 24) && BOOK.test(f.book) ? `, "${f.book}"` : ''}. Load it on the contents page of that book.` };
    // null: there is something, and it is no code.
    const code = (x) => (x === undefined ? x : Array.isArray(x) && x.every((l) => typeof l === 'string') ? x.join('\n').replace(/\r\n?/g, '\n') : null), at = (x) => (typeof x === 'string' && Math.min(now, Date.parse(x))) || 0;
    const each = (list, make) => (Array.isArray(list) ? list : []).forEach((x) => {
      const id = plain(x) && typeof x.cell === 'string' && ID.test(x.cell) && x.cell, e = id && make(x), good = e && entry(e);
      // Something that is too long or no text is left out, and counted.
      if (!good || Object.keys(e).some((n) => n !== 't' && e[n] !== undefined && !(n in good)) || (e.u || []).length !== (good.u || []).length) left++;
      if (good && all.has(id)) all.get(id).push(good); else if (good) all.set(id, [{}, good]);
    });
    each(f.steps_passed, (x) => ({ p: { t: at(x.first_passed), l: at(x.last_passed), c: code(x.code), o: code(x.output) } }));
    each(f.code, (x) => ({ c: code(x.code), u: x.earlier === undefined ? x.earlier : Array.isArray(x.earlier) ? x.earlier.map((v) => ({ t: at(plain(v) && v.changed), c: plain(v) ? code(v.code) : null })) : [null], t: at(x.changed) }));
    // In halves, or a cell that is named very often would take too long.
    const fold = (l) => (l.length < 2 ? l[0] : unite(fold(l.slice(0, l.length >> 1)), fold(l.slice(l.length >> 1))));
    all.forEach((l, id) => { cells[id] = fold(l); });
    return { cells, rec: { s: f.place, r: f.pages_read, c: f.checkpoints_done, m: f.bookmarks }, left };
  }
  /** Puts a file into the record. `takes`: 'c <cell>' and 'p <cell>' where the code or the passed step of the file is the
   *  one from now on. What gives way, here or in the file, becomes earlier code. */
  function merge(f, book, takes) {
    const n = { codes: 0, old: 0, steps: 0 }, ids = Object.keys(f.cells);
    if (!ids.length) return n;
    const ok = change(ids.map((id) => book + ' ' + id), (e, k) => {
      const id = k.slice(book.length + 1), r = unite(e, f.cells[id], takes.has('c ' + id), takes.has('p ' + id)), had = new Set([e.c, (e.p || {}).c, ...(e.u || []).map((v) => v.c)]);
      if (r.c !== e.c) n.codes++;
      n.old += r.u.filter((v) => !had.has(v.c)).length;
      if (r.p && JSON.stringify(r.p) !== JSON.stringify(e.p)) n.steps++;
      return r;
    }, { whole: true });
    // Code that is too long for the store stands only in the box. It gives way in the same way.
    if (ok) loose.forEach((l, k) => { if (l.now !== undefined && takes.has('c ' + k.slice(book.length + 1)) && k.startsWith(book + ' ')) loose.set(k, { old: [{ t: l.t, c: l.now }, ...l.old] }); });
    return ok && n;
  }

  /* ---------- the panel on the contents page and at the end of a step ---------- */
  /** `p`: { book, title, where(id), record(), save(fn), clean(record), loaded(), marks(), panel(), link(section) } from the
   *  reader. `front`: on the contents page, where it also names the pages. */
  function panel(p, front) {
    const gem = el('span', 'hud-diamond');
    gem.setAttribute('aria-hidden', 'true');
    const { book } = p, box = el('div', 'rd-wb'), h = el('h3', '', 'Keep a copy of your work'), all = el('section', 'rd-w hud-panel rd-keep', el('div', 'rd-wh', gem, h), box);
    const here = el('p', ''), not = el('p', 'rd-k is-bad'), say = el('p', ''), ask = el('div', 'rd-res'), hurt = el('div', ''), pick = el('input');
    let named = '', broken = false;
    h.id = 'rd-keep' + ++nth;
    all.setAttribute('aria-labelledby', h.id);
    say.setAttribute('role', 'status');
    pick.type = 'file'; pick.accept = '.json,application/json'; pick.hidden = true;
    const tell = (s) => { say.textContent = s; };
    const down = ({ file, out }) => tell(saves(file) + (file && out ? ` The code in ${count(out, 'cell')} is not in it: it is longer than 20,000 characters. The cell has a button of its own for it.` : ''));
    const show = () => {
      const kept = stored().o.b[book] || {}, ids = Object.keys(kept), n = (fn) => ids.filter((id) => fn(kept[id])).length, codes = n((e) => e.c !== undefined), old = n((e) => e.u), steps = n((e) => e.p);
      const lost = new Set([...mine.keys(), ...loose.keys()].filter((k) => k.startsWith(book + ' '))).size, on = p.sections(new Set(ids.map((id) => id.split('/')[0]))), away = ids.filter((id) => !p.where(id)).length;
      const parts = [codes && 'code in ' + count(codes, 'cell'), old && 'earlier code of ' + count(old, 'cell'), steps && count(steps, 'passed step')].filter(Boolean);
      const full = (stored().raw || '').length > ALL * 0.9, says = JSON.stringify([parts, on, away, !lost, full]);
      if (says !== named) {
        named = says;
        here.replaceChildren(parts.length ? `Kept here now: ${listed(parts)}.` : 'Nothing of yours is kept here yet.' + (lost ? '' : ' It starts as soon as you change the code of a cell.'));
        if (front && on.length) here.append(' It is on: ', ...on.flatMap((id, i) => [i ? ', ' : '', p.link(id)]), '.');
        if (away) here.append(` ${count(away, 'cell')} of it ${away === 1 ? 'is' : 'are'} no longer in this book; the file has the code.`);
        if (full) here.append(' There is hardly any room left for the code of all books together. Download a copy, then delete earlier code at the cells that have much of it.');
      }
      not.textContent = lost ? `Not kept: code in ${count(lost, 'cell')}. It is lost when you close the page.` : '';
      not.hidden = !lost;
      if (broken === !!unread()) return;
      broken = !broken;
      hurt.replaceChildren(...(broken ? [el('p', '', 'Some of what this browser kept for you cannot be read any more. Nothing of it was deleted. You can have it as it is.'),
        el('div', 'rd-btns', button('Download what cannot be read', (e) => {
          const name = 'my-work-unread.txt', saved = io.download(name, unread()), row = e.target.parentNode;
          tell(saves(saved && name));
          if (saved && !row.children[1]) row.append(button('Delete it in this browser', () => { chooser.focus(); change([], () => {}); io.drop(1); sync(document); tell('Deleted.'); }));
        }))] : []));
    };
    const done = (f, takes, both) => {
      flush();
      const n = merge(f, book, takes), had = p.record(), rec = p.clean(f.rec), more = {};
      chooser.focus();
      ask.replaceChildren();
      if (!n) { tell('There is no room for this file in this browser. Nothing was changed.'); return; }
      ['r', 'c', 'm'].forEach((x) => { more[x] = rec[x].filter((id) => !had[x].includes(id)); });
      const over = Math.max(0, had.m.length + more.m.length - 50), place = !had.s && rec.s, w = p.link(rec.s);
      if (more.r.length + more.c.length + more.m.length || place) p.save((e) => { ['r', 'c', 'm'].forEach((x) => { e[x] = e[x].concat(more[x]); }); if (!e.s) e.s = rec.s; });
      const list = [n.codes && 'code for ' + count(n.codes, 'cell'), n.old && count(n.old, 'version') + ' of earlier code', n.steps && count(n.steps, 'passed step'), place && 'your place', more.r.length && count(more.r.length, 'page') + ' read', more.c.length && count(more.c.length, 'checkpoint'), more.m.length - over > 0 && count(more.m.length - over, 'bookmark')].filter(Boolean);
      const kept = both.filter((x) => !takes.has(x)), codes = kept.filter((x) => x[0] === 'c').length;
      sync(document);
      p.loaded();
      tell([list.length ? 'Loaded: ' + list.join(', ') + '.' : 'There is nothing in this file that is not here already.', codes && `${count(codes, 'cell')} kept the code that was here.`, kept.length - codes && `${count(kept.length - codes, 'passed step')} kept the code that was here.`,
        both.length && 'The other code is not gone: its cell has it as earlier code.', had.s && w && rec.s !== had.s && `Your place stays where it is here. In the file it was ${w.textContent}.`,
        f.left && `${count(f.left, 'entry', 'entries')} of the file could not be read and ${f.left === 1 ? 'was' : 'were'} left out.`, over && `${count(over, 'bookmark')} had no room: there can be 50.`].filter(Boolean).join(' '));
    };
    /** Where the code here and in the file differs: what differs, and which one to use. The later one is chosen at first. */
    const choose = (f) => {
      const mineOf = known().b[book] || {}, both = [];
      Object.keys(f.cells).forEach((id) => {
        const a = mineOf[id] || {}, b = f.cells[id], l = loose.get(book + ' ' + id), now = l && l.now !== undefined ? { c: l.now, t: l.t } : a;
        if (now.c !== undefined && b.c !== undefined && now.c !== b.c) both.push(['c ' + id, now, b]);
        if (a.p && b.p && a.p.c !== b.p.c) both.push(['p ' + id, { t: a.p.l, c: a.p.c, o: a.p.o }, { t: b.p.l, c: b.p.c, o: b.p.o }]);
      });
      const names = both.map((x) => x[0]), codes = names.filter((x) => x[0] === 'c').length, steps = names.length - codes;
      if (!both.length) { done(f, new Set(), names); return; }
      const more = both.length - ASKED, sets = both.slice(0, ASKED).map(([what, a, b]) => {
        const id = what.slice(2), w = p.where(id), name = el('p', 'rd-k', (w ? `${w.at}: ${w.title}` : `${id}, a cell that is no longer in this book`) + (what[0] === 'p' ? ', the code that passed the step' : '')), group = 'rd-pick' + ++nth;
        const part = (title, s, o) => [el('p', 'rd-k', title), el('pre', 'rd-out is-said', s), ...(o ? [el('p', 'rd-k', 'It gave:'), el('pre', 'rd-out is-said', o)] : [])];
        const option = (value, label, on) => { const r = el('input'); r.type = 'radio'; r.name = group; r.value = value; r.checked = on; return el('label', 'rd-opt', r, el('span', 'rd-ot is-prose', label + (on ? ' (the later one)' : ''))); };
        name.id = group;
        const s = el('div', '', name, option('here', `Keep what is here, from ${time(a.t)}`, !later(a, b)), option('file', `Take the one in the file, from ${time(b.t)}`, later(a, b)), el('details', '', el('summary', '', 'See both'), ...part('Here:', a.c, a.o), ...part('In the file:', b.c, b.o)));
        s.setAttribute('role', 'radiogroup');
        s.setAttribute('aria-labelledby', group);
        s.dataset.rCell = what;
        return s;
      });
      const go = () => done(f, new Set(sets.filter((s) => s.querySelector('[value="file"]').checked).map((s) => s.dataset.rCell)), names);
      ask.replaceChildren(...sets, ...(more > 0 ? [el('p', '', `And ${more} more. There the code that is here stays, and the other one becomes earlier code.`)] : []), el('div', 'rd-btns', button('Load with these choices', safe(go), true), button('Cancel', () => { chooser.focus(); ask.replaceChildren(); tell('Nothing was changed.'); })));
      const other = (n, one) => n && `${count(n, one)} ${n === 1 ? 'has' : 'have'} other code here than in the file.`;
      tell([other(codes, 'cell'), other(steps, 'passed step'), 'Nothing is changed yet. Choose below, then press "Load with these choices".'].filter(Boolean).join(' '));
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
          if (f.no) tell(f.no + ' Nothing was changed.'); else choose(f);
        }), () => tell('This file could not be opened. Nothing was changed.'));
      }
      pick.value = '';
    });
    box.append(el('p', '', 'What you type into a cell is kept in this browser only. It is not sent anywhere. Two people who share this browser share it, too. It is gone when the data of the browser is deleted, and a private window forgets it when you close it. So download a copy now and then.'),
      el('p', '', 'The file has your code, the steps you passed, your place, the pages read, checkpoints and bookmarks of this book. You can open it in any editor, and load it on another computer.'), here, not, el('div', 'rd-btns', button('Download my work', safe(() => down(save(book))), true), chooser, pick), say, ask, hurt);
    fresh.set(all, show);
    show();
    return all;
  }

  const seen = () => { mend(); sync(document); };
  window.addEventListener('storage', (e) => { if (!e.key || e.key === io.key) seen(); });
  window.addEventListener('pageshow', seen);
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); else seen(); });
  return { cell, panel, pages, sync, flush, unsaved: () => mine.size + loose.size, know: (p) => { books[p.book] = p; }, forget() { [mine, waiting, recent, loose].forEach((m) => m.clear()); memo = null; sync(document); } };
};
