#!/usr/bin/env python3
"""The five Rust tier lessons and the code in the hints, by a real rustc (docs/v5/LEARNING.md 5 and 5.6):
a learner copies what a lesson shows, so each piece of code must compile and do what the text beside it says.

  code     each code block of a section compiles and runs, all blocks of the section in one program. A comment states
           a fact: behind a `let` it is the value of the box (as {:?} shows it), `// queue is [7, 12]` the value of
           that box now, any other one what the line prints. A comment that starts with "fine" is a remark
  signs    the table of ASKING QUESTIONS: what stands under `true` is true, what stands under `false` is false
  refused  what a lesson says the compiler refuses (REFUSED), with the error it gives
  hints    the first piece of code in each third hint compiles (HINTS has what stands around it)
  sheet    each line of code of the cheat sheet compiles (SHEET has what stands around it)

Then each rule is shown to be red on a broken copy.
  python3 tests/rust_lessons.py                              rustc (CI)
  python3 tests/rust_lessons.py --godbolt [--cache DIR]      Compiler Explorer instead of rustc
Exit 0 clean, 1 problems. Needs node, which reads the question bank.
"""
from __future__ import annotations

import argparse
import operator
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import beginner_gate                             # noqa: E402
import concept_check                             # noqa: E402

TIERS = concept_check.CORE_TIERS
VALUE = re.compile(r'-?\d|[\[("]|(?:Some|Ok|Err)\(|(?:None|true|false)$')
SIGNS = {">": operator.gt, "<": operator.lt, ">=": operator.ge, "<=": operator.le, "==": operator.eq, "!=": operator.ne}
# std has no way to run a future; the lessons do not claim that it has.
BLOCK_ON = """fn block_on<F: std::future::Future>(f: F) -> F::Output {
    let mut f = std::pin::pin!(f);
    let mut cx = std::task::Context::from_waker(std::task::Waker::noop());
    loop { if let std::task::Poll::Ready(v) = f.as_mut().poll(&mut cx) { return v; } }
}"""

# (lesson and section that says so, code, the error of rustc)
REFUSED = [
    ("introductory#BINDING VALUES", "let tyres = 4;\ntyres = 5;", "E0384"),
    ("introductory#NUMBERS", "let discount: f64 = 20;", "E0308"),
    ("introductory#ASKING QUESTIONS", "let price = 9.5;\nlet more = price > 8;", "E0277"),
    ("introductory#CHOOSING WITH IF AND ELSE", 'let cars = 9;\nif cars >= 8 println!("Long day");', "expected `{`"),
    ("introductory#CHOOSING WITH MATCH", 'let free = 3;\nlet sign = match free { 0 => "full", 3 => "empty" };', "E0004"),
    ("introductory#FUNCTIONS FROM ZERO", "fn with_tip(bill: i32) -> i32 { bill + 5; }", "E0308"),
    ("amateur#GROWING A VEC", "let queue: Vec<i32> = Vec::new();\nqueue.push(7);", "E0596"),
    ("amateur#OPTION: MAYBE A VALUE", "let found = Some(10);\nlet more = found + 1;", "E0369"),
    ("amateur#RESULT: MAYBE A FAILURE", "fn order(parts: i32) -> Result<i32, String> { parts }", "E0308"),
    ("intermediate#WHO OWNS A VALUE", 'let parts = vec![3, 8];\nlet shelf = parts;\nprintln!("{:?}", parts);', "E0382"),
    ("intermediate#OWNERSHIP AND BORROWING", "fn start_over(queue: &Vec<i32>) { queue.clear(); }", "E0596"),
    ("intermediate#OWNERSHIP AND BORROWING", "let mut q = vec![4];\nlet reader = &q;\nlet writer = &mut q;\nwriter.push(1);\nlet n = reader.len();", "E0502"),
    ("intermediate#SHOWING A WHOLE ROW", 'println!("{}", vec![4, 9]);', "E0277"),
    ("intermediate#ITERATORS", "let bills = vec![4.0, 6.5];\nlet paid = bills.iter().sum();", "E0283"),
    ("intermediate#FILTER: KEEP SOME VALUES", "let hours = vec![4, 6, 2];\nlet long = hours.iter().filter(|&h| h >= 4).count();", "E0308"),
    ("experienced#METHODS: THE IMPL BLOCK", "struct Tank { litres: f64 }\nimpl Tank { fn drain(&self, out: f64) { self.litres -= out; } }", "E0594"),
    ("experienced#TRAITS", "trait Describe { fn label(&self) -> String; }\nstruct Bolt;\nimpl Describe for Bolt {}", "E0046"),
    ("experienced#GENERICS AND BOUNDS", "fn three<T>(x: T) -> (T, T, T) { (x, x, x) }", "E0382"),
    ("experienced#GENERICS AND BOUNDS", "fn fits<T>(part: T, gap: T) -> bool { part < gap }", "E0369"),
    ("experienced#LIFETIMES", "struct Shelf { parts: &Vec<i32> }", "E0106"),
    ("experienced#RETURNING RESULTS", 'fn next_bay(text: &str) -> i32 { let n: i32 = text.parse()?; n + 1 }', "E0277"),
    ("master#ASYNC AND AWAIT", "async fn read_temp() -> i32 { 21 }\nfn report() { let t = read_temp().await; }", "E0728"),
    ("master#SEVERAL OWNERS: RC AND ARC", "let names = std::rc::Rc::new(vec![1]);\nstd::thread::spawn(move || names.len());", "E0277"),
    ("master#RAW POINTERS AND UNSAFE", "let temp = 36.5;\nlet at = &temp as *const f64;\nlet t = *at;", "E0133"),
    ("master#THE LARGEST VALUE: MAX_BY", "let temps = vec![18.5, 21.0];\nlet top = temps.iter().max();", "E0277"),
]

# What stands around the code of a third hint: names it uses that the prompt of its own would give.
HINTS = {
    "rs_intro_07": "let temp = -3;", "rs_intro_09": "let k = 0;",
    "rs_ama_03": "let crates = vec![1];", "rs_ama_05": "let saved = Some(80);", "rs_ama_06": "let outcome: Result<i32, String> = Ok(1);",
    "rs_ama_08": "let attempts = Some(1);", "rs_ama_09": "let events = vec![1];", "rs_ama_10": "let reading = Some(0.5);",
    "rs_int_03": "let ys = vec![1, 2];", "rs_int_04": "let ys = &vec![1, 2];", "rs_int_05": "let sizes = &vec![1, 12];",
    "rs_int_06": "let ys = &vec![0.5];", "rs_int_07": "let ys = &vec![0.5];", "rs_int_09": "let temps = &vec![-9.5];",
    "rs_int_10": "let xs = &vec![0.5]; let offset = 1.0;",
    "rs_exp_02": "struct Robot; trait Named { fn name(&self) -> &str; fn id(&self) -> i32; }", "rs_exp_08": "struct Counter { hits: i32 }",
    "rs_exp_09": "struct Countdown { n: i32 }", "rs_mas_02": "async fn fetch_ids() -> Vec<i32> { vec![7] }",
    "rs_mas_03": "trait Shape {} struct Circle { r: f64 } impl Shape for Circle {}", "rs_mas_04": "use std::rc::Rc;",
    "rs_mas_05": "use std::rc::Rc;", "rs_mas_09": "let temps: Vec<f64> = vec![18.5, 2.0];", "rs_mas_10": "let p: &Vec<f64> = &vec![0.5]; let q = &vec![1.5];",
}

# The cheat sheet, section by section: @0 is its first line of code, @1<x> its second with x in the empty braces.
SHEET = {
    "VARIABLES AND TYPES": "@0 @1 count += 1; @2",
    "OWNERSHIP AND BORROWING": "@0 @1",
    "COLLECTIONS": "@0 @1 @2 @3",
    "CONTROL FLOW": "let (cost, n) = (1200, 1); let a = @0; let b = @1;",
    "MACROS": "let (count, n) = (1, 2); @0 @1",
    "FUNCTIONS AND CLOSURES": "let weights = vec![1]; @0 @1 let w = @2;",
    "ITERATORS": "let xs = vec![0.5_f64]; @0 @1",
    "OPTION AND RESULT": "fn a(s: &str, x: Option<f64>) -> Result<f64, std::num::ParseFloatError> { @0 let y = @1; Ok(v + y) } "
                         "fn b(x: Option<f64>) { @2 } fn c(x: Option<f64>) { @3 }",
    "TRAITS AND GENERICS": "struct Relu; @0 @1<fn apply(&self, x: f64) -> f64 { x }> @2",
    "LIFETIMES": "@0",
    "SMART POINTERS": "use std::rc::Rc; trait Activation {} struct Relu; impl Activation for Relu {} let table = vec![1]; @0 @1",
    "ASYNC AND UNSAFE": "async fn load_checkpoint() -> i32 { 1 } async fn a(p: *const i32) { @0 let v = @1; }",
    "EDITION 2024": "@0",
}


def sections(text: str, strip) -> dict[str, list[list[str]]]:
    """{header: its blocks of indented lines, without colour tags}, examples included."""
    out, name, block = {}, "TOP", []
    for line in [*text.split("\n"), ""]:
        if line.startswith("      "):
            block.append(strip(line[6:]))
        else:
            if block:
                out.setdefault(name, []).append(block)
                block = []
            if line.startswith("# "):
                name = line[2:].strip()
    return out


def is_code(block: list[str]) -> bool:
    """A table explains signs or steps in two columns or more; a code line ends in ; { } or ,"""
    return any(re.sub(r"\s*//.*", "", x).endswith((";", "{", "}")) for x in block)


def program(blocks: list[list[str]]) -> tuple[list[str], list[str]]:
    """(the lines to run, what they have to print). A value is printed by a line of its own behind its `let`."""
    code, want = [], []
    for line in (x for b in blocks for x in b):
        m = re.search(r"(?:^|(?<=[;,{}]))\s*// (.*)$", line)
        bare, note = (line[:m.start()], m[1]) if m else (line, "")
        code.append(line)
        box = re.match(r"let (?:mut )?(\w+)", bare)
        now = re.fullmatch(r"(\w+) is (\[.*\])", note)
        if not note or note.startswith("fine"):
            continue
        name, value = (now[1], now[2]) if now else (box[1], note) if box else ("", note)
        if box and not now and not VALUE.match(note):
            raise ValueError(f"the comment {note!r} behind a `let` is no value")
        if name:
            code.append(f'println!("{{:?}}", {name});')
        want.append(value)
    text = "\n".join(code)
    waits = re.findall(r"async fn (\w+)\(\) \{", text)          # nobody calls these: they show how one is written
    return [*([BLOCK_ON] if waits else []), *code, *(f"block_on({f}());" for f in waits)], want


def table_errors(at: str, block: list[str]) -> list[str]:
    out, seen = [], 0
    for line in block[1:]:
        m = re.fullmatch(r"(\S+)\s+\S.*?\?\s+(\d+) (\S+) (\d+)\s+(\d+) (\S+) (\d+)", line)
        if not m:
            return [f"[signs] {at}: cannot read {line!r}"]
        for (a, sign, b), answer in ((m.groups()[1:4], True), (m.groups()[4:], False)):
            seen += 1
            if sign != m[1] or SIGNS[sign](int(a), int(b)) != answer:
                out.append(f"[signs] {at}: {a} {sign} {b} does not belong in the row of {m[1]} under {str(answer).lower()}")
    return out if seen == 2 * len(SIGNS) else out + [f"[signs] {at}: {seen // 2} signs, must be {len(SIGNS)}"]


def check_lessons(texts: dict[str, str], strip, run) -> tuple[list[str], int, int]:
    out, ran, tables = [], 0, 0
    for tier, text in texts.items():
        for name, blocks in sections(text, strip).items():
            at = f"{tier}#{name}"
            for b in (b for b in blocks if not is_code(b)):
                tables += 1
                if b[0].split()[:1] == ["sign"]:
                    out += table_errors(at, b)
            blocks = [b for b in blocks if is_code(b)]
            if not blocks:
                continue
            try:
                code, want = program(blocks)
            except ValueError as e:
                out.append(f"[code] {at}: {e}")
                continue
            r = run(code)
            ran += len(blocks)
            if not r["ok"]:
                out.append(f"[code] {at}: {r['error']}")
            elif r["stdout"].splitlines() != want:
                out.append(f"[code] {at}: the comments say {want}, it prints {r['stdout'].splitlines()}")
        if "ASKING QUESTIONS" in text and not any(b[0].split()[:1] == ["sign"] for b in sections(text, strip).get("ASKING QUESTIONS", [])):
            out.append(f"[signs] {tier}: ASKING QUESTIONS has no table of signs")
    return out, ran, tables


def check_refused(rows: list[tuple], heads: set[str], run) -> list[str]:
    out = []
    for at, code, error in rows:
        if at not in heads:
            out.append(f"[refused] {at}: no such section")
        r = run(code.split("\n"))
        if r["ok"] or error not in r["error"]:
            out.append(f"[refused] {at}: must give {error}, got {r['error'] or 'no error'}: {code!r}")
    return out


def hint_code(q: dict) -> str:
    return next(iter(re.findall(r"`([^`]+)`", q["hints"][2])), "")


def check_hints(bank: list[dict], run) -> list[str]:
    out = [f"[hints] {q['id']}: its third hint shows no code" for q in bank if not hint_code(q)]
    parts = [f"{'async ' if 'await' in hint_code(q) else ''}fn {q['id']}() {{ {HINTS.get(q['id'], '')}\n{hint_code(q)}\n}}" for q in bank]
    r = run(parts)
    return out + ([] if r["ok"] else [f"[hints] {r['error']} (line {r['line']} of the {len(bank)} hints, 3 each)"])


def check_sheet(text: str, strip, run) -> list[str]:
    """Its remarks are dim and have no //, its drawings stand further in: both go."""
    found = sections(re.sub(r"<<dim>>.*?<</dim>>", "", text), strip)
    found = {name: [x for b in blocks for x in b if x.strip() and not x.startswith("    ")] for name, blocks in found.items()}
    out, parts = [], []
    for name in sorted({*SHEET, *(n for n, lines in found.items() if lines)}):
        lines, around = found.get(name, []), SHEET.get(name, "")
        if sorted(re.findall(r"@(\d)", around)) != [str(i) for i in range(len(lines))]:
            out.append(f"[sheet] {name}: SHEET must use each of its {len(lines)} lines of code once")
            continue
        body = re.sub(r"@(\d)(?:<(.*?)>(?= @))?", lambda m: re.sub(r"\{\s*\}$", lambda _: f"{{ {m[2]} }}", lines[int(m[1])].rstrip()) if m[2]
                      else lines[int(m[1])].rstrip(), around)
        parts.append(f"fn sheet_{len(parts)}() {{ {body} }}")
    r = run(parts)
    return out + ([] if r["ok"] else [f"[sheet] {r['error']}"])


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="The Rust lessons and third hints by rustc.")
    ap.add_argument("--godbolt", action="store_true", help="Compiler Explorer instead of rustc")
    ap.add_argument("--cache", help="folder with earlier results")
    args = ap.parse_args()
    args.jobs = 1
    rust = beginner_gate.Rust(args)
    run = lambda code: rust.run([], code, [], True)
    w = concept_check.World()
    texts = {t: (concept_check.CONTENT / "rust" / f"tier-{t}.md").read_text(encoding="utf-8") for t in TIERS}
    bank = [q for q in w.core if q["track"] == "rust"]
    heads = {f"{t}#{h}" for t in TIERS for h in w.lesson_parts("rust", t)}

    out, ran, tables = check_lessons(texts, w.strip, run)
    sheet = (concept_check.CONTENT / "rust" / "cheatsheet.md").read_text(encoding="utf-8")
    out += check_refused(REFUSED, heads, run) + check_hints(bank, run) + check_sheet(sheet, w.strip, run)

    # the check has teeth
    def broken(tier: str, old: str, new: str) -> list[str]:
        text = texts[tier]
        plain = "\n".join(w.strip(x) for x in text.split("\n"))
        if old not in plain:
            return [f"the self-test looks for {old!r}"]
        part = next(p for p in re.split(r"(?m)^(?=# )", plain) if old in p)
        return check_lessons({tier: part.replace(old, new, 1)}, w.strip, run)[0]
    one = lambda hint: check_hints([{**bank[0], "hints": ["", "", hint]}], run)
    cases = [
        ("a wrong value", broken("introductory", "// 45", "// 46"), "[code] introductory#FUNCTIONS FROM ZERO: the comments say"),
        ("a wrong row", broken("amateur", "queue is [7, 12]", "queue is [7]"), "[code] amateur#GROWING A VEC: the comments say"),
        ("a wrong print", broken("introductory", "// Long day", "// Short day"), "[code] introductory#CHOOSING WITH IF AND ELSE: the comments say"),
        ("a missing semicolon", broken("introductory", "let shift = (9, 17);", "let shift = (9, 17)"), "[code] introductory#A SMALL GROUP: TUPLE: "),
        ("a remark behind a let", broken("introductory", "// 95.5", "// the price"), "[code] introductory#NUMBERS: the comment"),
        ("a sign in the wrong column", broken("introductory", "3 > 3\n", "4 > 3\n"), "[signs] introductory#ASKING QUESTIONS: 4 > 3"),
        ("a sign less", broken("introductory", "      !=    different?  3 != 4  3 != 3\n", ""), "[signs] introductory#ASKING QUESTIONS: 5 signs"),
        ("a refusal that compiles", check_refused([(REFUSED[0][0], "let tyres = 4;", "E0384")], heads, run), "[refused] introductory#BINDING VALUES: must give E0384"),
        ("a refusal of no section", check_refused([("introductory#NOWHERE", *REFUSED[0][1:])], heads, run), "[refused] introductory#NOWHERE: no such section"),
        ("a hint that does not compile", one("`let x = 1`"), "[hints] error"),
        ("a line of the sheet without its type", check_sheet(sheet.replace("v: <<teal>>f64<</teal>> =", "v ="), w.strip, run), "[sheet] error[E0277]"),
        ("a line of the sheet that nobody compiles", check_sheet(sheet.replace("# LIFETIMES\n", "# LIFETIMES\n\n      let x = 1;\n"), w.strip, run), "[sheet] LIFETIMES: "),
        ("a hint without code", one("no code"), "[hints] rs_intro_01: its third hint"),
    ]
    out += [f"[selftest] {what}: must be red with {want!r}, got {got[:2]}" for what, got, want in cases if not any(g.startswith(want) for g in got)]
    for line in out:
        print(f"FAIL {line}")
    print(f"rust_lessons: {rust.name}; {ran} blocks of code, {tables} tables, {len(REFUSED)} refusals, {len(bank)} hints, {len(SHEET)} parts of the cheat sheet; "
          f"self-test {len(cases)} broken copies: {f'{len(out)} PROBLEMS' if out else 'ok'}")
    return bool(out)


if __name__ == "__main__":
    sys.exit(main())
