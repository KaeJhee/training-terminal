/**
 * How tests/lib/book_leak.mjs reads the code of a book that is not C++-like: Python, SQL, JavaScript and Rust.
 * C++, CUDA and HIP have the lexers of their engines. `langFor(track, engine)` gives one shape for all seven:
 *   lex(code)        { toks: [{ t: 'id' | 'num' | 'str' | 'punct', v }] }, comments dropped, as CppEngine.lex
 *   SCALAR_TYPES     words that maskedTokens keeps, beside those of C++
 *   TOKEN, comment   a pattern for texts and comments, and which of its matches are comments
 *   statements       the pieces of `code` that stand alone, or null: braces and semicolons, as in C++
 *   declared(code)   [{ name, kind }] as declaredNames gives them, or null for the C++ reading
 */
const C_TOKEN = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])+'|\/\/.*|\/\*[\s\S]*?\*\//g;
const words = (s) => new Set(s.split(' '));
/** Up to three neighbours of `list` in a row. */
const runs = (list, glue) => list.flatMap((_, k) => [1, 2, 3].filter((n) => k + n <= list.length).map((n) => list.slice(k, k + n).join(glue)));
const LONGEST = /\*\*=|\/\/=|===|!==|>>>|\.\.\.|\.\.=|<<=|>>=|=>|->|::|==|!=|<>|<=|>=|&&|\|\||\?\?|\?\.|\*\*|\/\/|\+\+|--|[-+*/%&|^:]=|\.\.|<<|>>|./y;

/** A line of Python with everything that is indented below it, at every depth. */
function pythonStatements(code) {
  const out = [], lines = code.split('\n').filter((l) => l.trim());
  const depth = (l) => /^\s*/.exec(l)[0].length;
  const level = (from, to) => {
    const at = depth(lines[from]), rows = [];
    for (let i = from; i < to;) {
      let j = i + 1, open = 0;
      const more = (l) => { for (const c of l.replace(/#.*|"[^"]*"|'[^']*'/g, '')) open += '([{'.includes(c) ? 1 : ')]}'.includes(c) ? -1 : 0; return open > 0; };
      let wide = more(lines[i]);
      while (j < to && (wide || depth(lines[j]) > at || /^\s*(?:elif|else|except|finally)\b/.test(lines[j]) && depth(lines[j]) === at)) wide = more(lines[j++]);
      rows.push(lines.slice(i, j).map((l) => l.slice(Math.min(at, depth(l)))).join('\n'));
      const inner = lines.findIndex((l, k) => k > i && k < j && depth(l) > at);
      if (inner > 0 && /:\s*(?:#.*)?$/.test(lines[inner - 1])) { let end = inner; while (end < j && depth(lines[end]) >= depth(lines[inner])) end++; level(inner, end); }
      i = j;
    }
    out.push(...runs(rows, '\n'));
  };
  if (lines.length) level(0, lines.length);
  return [...new Set(out)];
}

const LANGS = {
  python: {
    TOKEN: /"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#.*/g, comment: (t) => t[0] === '#',
    keep: words('and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield None True False self int float str bool list dict set tuple'),
    statements: pythonStatements,
    names: [[/\bdef\s+(\w+)/g, 'fn'], [/\bclass\s+(\w+)/g, 'type'], [/^[ \t]*(\w+)(?:\s*:[^=\n]+)?\s*=(?!=)/gm, 'var'], [/\bfor\s+(\w+)\s+in\b/g, 'var'], [/\bas\s+(\w+)/g, 'var']],
  },
  sql: {
    TOKEN: /'(?:''|[^'])*'|"[^"\n]*"|--.*|\/\*[\s\S]*?\*\//g, comment: (t) => /^(?:--|\/\*)/.test(t), fold: true,
    keep: words('select from where and or not in is null like between order group by having limit offset join left right inner outer cross full on using as distinct union all except intersect exists case when then else end with recursive over partition rows range unbounded preceding following current row asc desc insert into values update set delete create table view index drop alter add primary key foreign references unique check default integer text real blob conflict do nothing returning cast'),
    statements: (code) => runs(code.split(/(?<=;)/).map((x) => x.trim()).filter(Boolean), '\n'),
    names: [[/\bcreate\s+(?:temp(?:orary)?\s+)?(?:table|view)\s+(?:if\s+not\s+exists\s+)?(\w+)/gi, 'type'], [/(?:\bwith\s+(?:recursive\s+)?|\)\s*,\s*)(\w+)(?:\s*\([^()]*\))?\s+as\s*\(/gi, 'type'], [/\bas\s+(\w+)/gi, 'var']],
  },
  javascript: {
    TOKEN: /`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\/.*|\/\*[\s\S]*?\*\//g, comment: (t) => /^\/[/*]/.test(t),
    keep: words('async await break case catch class const continue debugger default delete do else export extends finally for from function get if import in instanceof let new null of return set static super switch this throw true false try typeof undefined var void while yield Array Object Map Set Promise Symbol Proxy Math Number String JSON console'),
    names: [[/\bfunction\s*\*?\s*(\w+)/g, 'fn'], [/\bclass\s+(\w+)/g, 'type'], [/\b(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?(?:\([^()]*\)|\w+)\s*=>/g, 'fn'], [/\b(?:const|let|var)\s+(\w+)/g, 'var']],
  },
  rust: {   // `next` and `Item` are the names that the trait Iterator asks for, so nobody declares them
    TOKEN: /"(?:\\[\s\S]|[^"\\])*"|'(?:\\.[^']*|[^'\\\n])'|\/\/.*|\/\*[\s\S]*?\*\//g, comment: (t) => /^\/[/*]/.test(t),
    keep: words('as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while i8 i16 i32 i64 i128 u8 u16 u32 u64 u128 usize isize f32 f64 bool char str String Vec Option Some None Result Ok Err Box Rc Arc'),
    names: [[/\bfn\s+(?!next\b)(\w+)/g, 'fn'], [/\b(?:struct|enum|trait|type|mod)\s+(?!Item\b)(\w+)/g, 'type'], [/\b(?:let|for)\s+(?:mut\s+)?(\w+)/g, 'var'], [/\b(?:const|static)\s+(?:mut\s+)?(\w+)\s*:/g, 'var']],
  },
};
for (const L of Object.values(LANGS)) {
  L.SCALAR_TYPES = L.keep;
  L.lex = (code) => {
    const toks = [], texts = new Map([...code.matchAll(L.TOKEN)].map((m) => [m.index, m[0]]));
    for (let i = 0; i < code.length;) {
      const text = texts.get(i);
      if (text) { if (!L.comment(text)) toks.push({ t: 'str', v: text, raw: text }); i += text.length; continue; }
      if (/\s/.test(code[i])) { i++; continue; }
      const m = /[\p{L}_]\w*!?|\d[\w]*(?:\.\d\w*)?/uy; m.lastIndex = i;
      LONGEST.lastIndex = i;
      const hit = m.exec(code), v = (hit || LONGEST.exec(code))[0];
      toks.push(hit ? (/\d/.test(v[0]) ? { t: 'num', v, raw: v } : { t: 'id', v: L.fold ? v.toLowerCase() : v }) : { t: 'punct', v });
      i += v.length;
    }
    return { toks };
  };
  L.declared = (code) => {
    const bare = code.replace(L.TOKEN, (t) => (L.comment(t) ? '' : t[0] + t[0])), out = new Map();
    for (const [re, kind] of L.names) for (const m of bare.matchAll(re)) if (!L.keep.has(m[1]) && !out.has(m[1])) out.set(m[1], { name: L.fold ? m[1].toLowerCase() : m[1], kind });
    return [...out.values()];
  };
}
export const langFor = (track, Engine) => LANGS[track] || Object.assign(Object.create(Engine), { TOKEN: C_TOKEN, comment: (t) => t[0] === '/' && t.length > 1, statements: null, declared: null });
