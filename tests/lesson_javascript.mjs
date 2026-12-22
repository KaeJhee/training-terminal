#!/usr/bin/env node
/**
 * The JavaScript lessons show true results (docs/v5/LEARNING.md 5.6; CLAUDE.md: recorded output is real).
 *
 * Runs every code block of src/content/javascript/tier-*.md. The blocks of one section (or example) share one
 * scope, as a learner reads them. A note after `//` is compared with what the line really gives:
 *
 *   sum(2, 3)          // 5              an expression: its value
 *   const x = 2 * 3    // 6              one new name: its value
 *   console.log(x)     // 6              output, as the trainer shows it (arrays as JSON)
 *   log('hi')                            output of the lines above, on lines of their own
 *   // hi
 *   -Math.log(0.9)     // about 0.105    rounded to the digits that are written
 *   strict.typo        // error: text    the line stops with this error
 *   i++                // adds 1         words are a note, allowed only where a value is stored
 *
 * Three or more spaces end the value; what follows is a remark. Each section is also run once more just as it is
 * written, so that no line breaks when it is pasted (a line that starts with ( or [ goes on with the line above).
 * A block that is no JavaScript must be a table: two columns on every line.
 *
 * Usage: node tests/lesson_javascript.mjs [--verbose]
 * Then each rule is shown red on a broken copy. Exit 0 clean, 1 errors.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'src', 'content', 'javascript');
const TIERS = ['introductory', 'amateur', 'intermediate', 'experienced', 'master'];
const TAG = /<<\/?(?:bold|amber|teal|green|blue|purple|red|dim)>>/g;
const AsyncFunction = (async () => {}).constructor;
const parses = (code) => { try { new AsyncFunction(code); return true; } catch { return false; } };

/** [{head, blocks: [[{n, text}]]}] of one lesson */
function sections(md) {
  const out = [];
  let block = null;
  md.split('\n').forEach((raw, k) => {
    const text = raw.replace(TAG, '');
    if (/^# /.test(text)) { out.push({ head: text.slice(2), blocks: [] }); block = null; }
    else if (/^ {6}\S/.test(text) || (block && /^ {6}/.test(text))) {
      if (!block) out.at(-1).blocks.push(block = []);
      block.push({ n: k + 1, text: text.slice(6) });
    } else block = null;
  });
  return out;
}

/** [code, note] of a line; a // inside quotes is text */
function split(line) {
  const m = /^((?:[^'"`/]|'[^']*'|"[^"]*"|`[^`]*`|\/(?!\/))*)\/\/ ?(.*)$/.exec(line);
  return m ? [m[1].trimEnd(), m[2]] : [line.trimEnd(), null];
}

/** a value as the lessons write it */
function show(v) {
  if (typeof v === 'string') return v.includes("'") ? JSON.stringify(v) : `'${v}'`;
  if (Array.isArray(v)) return `[${v.map(show).join(', ')}]`;
  if (v && typeof v === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(v)))
    return `{ ${Object.entries(v).map(([k, x]) => `${k}: ${show(x)}`).join(', ')} }`;
  return Object.is(v, -0) ? '0' : String(v);
}
/** what the trainer prints: stringifyArg of src/js-worker.js */
const printed = (v) => (v === undefined || v === null || typeof v === 'string' ? String(v) : JSON.stringify(v));

function matches(want, value) {
  const about = /^about (-?\d+(?:\.(\d+))?)$/.exec(want);
  if (about) return typeof value === 'number' && Math.abs(value - Number(about[1])) <= 0.5 * 10 ** -(about[2] || '').length + 1e-12;
  return show(value) === want;
}
const valueOf = (note) => note.split(/ {3,}/)[0].trim();
const isTable = (block) => block.every(({ text }) => /^ *\S.*? {2,}\S/.test(text)) || block.length === 1;

async function runSection(sec, where, errors, count) {
  const say = (n, text) => errors.push(`${where}:${n} [${sec.head}] ${text}`);
  const live = [], pasted = [];
  for (const block of sec.blocks) {
    const code = block.map((l) => l.text).join('\n');
    if (!parses(code)) {
      if (block.some((l) => l.text.includes('//')) || !isTable(block)) say(block[0].n, 'does not parse as JavaScript, and is no table');
      else count.tables++;
      continue;
    }
    if (isTable(block) && !block.some((l) => /[=(/]/.test(l.text))) { count.tables++; continue; }
    count.blocks++;
    for (let k = 0; k < block.length; k++) {
      const { n, text } = block[k], [src, note] = split(text);
      if (!/^error/.test(note || '')) pasted.push(text);
      if (!src.trim()) {                                    // a line with only a note: the output so far
        const lines = [note];
        while (k + 1 < block.length && /^\/\//.test(block[k + 1].text)) { lines.push(split(block[++k].text)[1]); pasted.push(block[k].text); }
        live.push(`__out(${n}, ${JSON.stringify(lines.join('\n'))});`);
        count.notes++;
        continue;
      }
      if (note === null) { live.push(src); continue; }
      const want = valueOf(note), at = `${n}, ${JSON.stringify(want)}`;
      const words = /^[a-z]+(?:,| )/.test(note) && !/^(?:true|false|null|undefined|about|error)\b/.test(note);
      const name = /^(?:const|let) (\w+) = /.exec(src);
      if (/^\s/.test(text) || !parses(src)) { live.push(src); say(n, 'a note stands inside a statement, where nothing checks it'); continue; }
      count.notes++;
      if (words) {
        live.push(src + ';');
        if (!/(?:^|[^=!<>])=(?![=>])|\+\+|--/.test(src)) say(n, `the note ${JSON.stringify(note)} is no value`);
      } else if (want.startsWith('error')) live.push(`try { ${src}; __miss(${n}, 'does not stop'); } catch (e) { __err(${at}, e); }`);
      else if (name) live.push(`${src}; __val(${at}, ${name[1]});`);
      else if (parses(`return (${src})`)) live.push(`__val(${at}, (${src}));`);
      else live.push(`${src}; __val(${at}, undefined);`);
    }
    live.push('');
    pasted.push('');
  }
  const run = async (lines, helpers) => {
    const out = [], log = (...a) => { out.push(a.map(printed).join(' ')); }, all = { console: { log }, ...helpers(out) };
    try { await new AsyncFunction(...Object.keys(all), lines.join('\n'))(...Object.values(all)); return null; } catch (e) { return e; }
  };
  const failed = await run(live, (out) => ({
    __val: (n, want, v) => {
      if (out.length) { const got = out.splice(0).join('\n'); if (got !== want) say(n, `prints ${JSON.stringify(got)}, the lesson says ${JSON.stringify(want)}`); }
      else if (!matches(want, v)) say(n, `gives ${show(v)}, the lesson says ${want}`);
    },
    __out: (n, want) => { const got = out.splice(0).join('\n'); if (got !== want) say(n, `the output is ${JSON.stringify(got)}, the lesson says ${JSON.stringify(want)}`); },
    __err: (n, want, e) => { if (want !== `error: ${e.message}`) say(n, `stops with ${e.message}, the lesson says ${want}`); },
    __miss: say,
  }));
  if (failed) say(sec.blocks[0]?.[0].n ?? 0, `the section stops: ${failed}`);
  else {
    const e = await run(pasted, () => ({}));
    if (e) say(sec.blocks[0]?.[0].n ?? 0, `breaks when it is pasted as it is: ${e}`);
  }
}

async function check(md, where) {
  const errors = [], count = { blocks: 0, tables: 0, notes: 0 };
  for (const sec of sections(md)) await runSection(sec, where, errors, count);
  return { errors, count };
}

const errors = [];
for (const tier of TIERS) {
  const file = `tier-${tier}.md`, r = await check(fs.readFileSync(path.join(DIR, file), 'utf8'), file);
  errors.push(...r.errors);
  console.log(`${file}: ${r.count.blocks} code blocks, ${r.count.notes} results compared, ${r.count.tables} tables`);
}

// The check has teeth: each broken copy must be red with these words, and the sound one must pass.
const wrap = (...lines) => `# T\n\n${lines.map((l) => (l ? '      ' + l : '')).join('\n')}\n`;
const SOUND = [
  "const a = [1, 2]", 'a.map(x => x + 1)     // [2, 3]', "const s = 'x' + 1     // 'x1'", 'console.log(a, s)     // [1,2] x1', 'let i = 0',
  'i++     // adds 1', '-Math.log(0.9)     // about 0.105', "null.x     // error: Cannot read properties of null (reading 'x')", '',
  'function f() {', "    console.log('in')", '}', 'f()', '// in', '', 'word     what it is'];
const cases = [
  ['a wrong value', (t) => t.replace('// [2, 3]', '// [2, 4]'), 'gives [2, 3]'],
  ['a wrong new box', (t) => t.replace("// 'x1'", "// 'x2'"), "gives 'x1'"],
  ['wrong output', (t) => t.replace('// [1,2] x1', '// [1, 2] x1'), 'prints "[1,2] x1"'],
  ['wrong output on its own line', (t) => t.replace('// in', '// on'), 'the output is "in"'],
  ['wrong last digit', (t) => t.replace('about 0.105', 'about 0.106'), 'gives 0.105'],
  ['another error', (t) => t.replace('// error: Cannot', '// error: Can'), 'stops with Cannot'],
  ['no error', (t) => t.replace('null.x ', 's.x '), 'does not stop'],
  ['words where a value belongs', (t) => t.replace('// [2, 3]', '// one more'), 'is no value'],
  ['a line that stops the program', (t) => t.replace('let i = 0', 'let i = nope'), 'the section stops'],
  ['a line that goes on with the one above', (t) => t.replace('let i = 0', '(1 + 2) * 2     // 6\n      let i = 0'), 'breaks when it is pasted'],
  ['broken code', (t) => t.replace('// in', '// in\n      )('), 'does not parse'],
  ['a note inside a statement', (t) => t.replace("console.log('in')", "console.log('in')     // in"), 'where nothing checks it'],
];
const sound = await check(wrap(...SOUND), 'copy');
if (sound.errors.length) errors.push(`[self-test] the sound copy must pass: ${sound.errors[0]}`);
for (const [what, change, want] of cases) {
  const text = change(wrap(...SOUND)), got = (await check(text, 'copy')).errors;
  if (text === wrap(...SOUND) || !got.some((e) => e.includes(want))) errors.push(`[self-test] ${what}: must be red with ${JSON.stringify(want)}, got ${JSON.stringify(got.slice(0, 2))}`);
}
for (const e of errors) console.log(`FAIL ${e}`);
console.log(`lesson_javascript: ${errors.length ? `RED, ${errors.length} errors` : 'ok'}; ${cases.length} broken copies`);
process.exit(errors.length ? 1 : 0);
