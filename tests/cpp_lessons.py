#!/usr/bin/env python3
"""The five C++ tier lessons and the code in the hints, by a real g++ (docs/v5/LEARNING.md 5 and 5.6):
a learner copies what a lesson shows, so each piece of code must compile and do what the text beside it says.

  code     the code blocks of a section are one program: functions and types stand in front of main, the rest runs
           in it, in order. What a comment says must be so:
             int half = 7 / 2;    // 3             the value of that box
             ++used;              // used is 5     the value of that box or member now
             std::cout << km;     // 12.5          what was printed since the last comment; also on lines of its own
             vat = 0.19;          // refused: ...  the compiler refuses the program with this line in it
           `// note: ...` is a remark. Each section stands on its own, as a learner would copy it
  signs    the table of ASKING QUESTIONS (as in rust_lessons.py)
  hints    the first piece of code in each third hint compiles (HINTS has what stands around it)

Then each rule is shown to be red on a broken copy.
  python3 tests/cpp_lessons.py                              g++ (CI)
  python3 tests/cpp_lessons.py --godbolt [--cache DIR]      Compiler Explorer, gcc 13.3
Exit 0 clean, 1 problems. Needs node, which reads the question bank.
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import beginner_gate                             # noqa: E402
import book_gate as book                         # noqa: E402
import concept_check                             # noqa: E402
import cpp_compile_gate as gate                  # noqa: E402
import rust_lessons                              # noqa: E402

TIERS = concept_check.CORE_TIERS
HEADERS = "algorithm array cstddef iostream memory mutex numeric string string_view thread type_traits utility vector".split()
SHOW = """template <typename T> void qa_show(const T& x) { std::cout << x; }
inline void qa_show(const bool& x) { std::cout << (x ? "true" : "false"); }
template <typename R> void qa_show_all(const R& r) { const char* gap = ""; for (const auto& x : r) { std::cout << gap; qa_show(x); gap = ", "; } }
template <typename T> void qa_show(const std::vector<T>& v) { qa_show_all(v); }
template <typename T, std::size_t N> void qa_show(const std::array<T, N>& v) { qa_show_all(v); }
template <typename T, std::size_t N> void qa_show(const T (&v)[N]) { qa_show_all(v); }
inline void qa_mark(int k) { std::cout << "\\n@" << k << "\\n"; }"""
# What stands around the code of a third hint: (code in front of it, "item") outside of a function, (a struct up to it, "}")
# inside of that struct, (code, names that its own task would give) in a function. Without a row it stands alone in one.
SIZE, VEC2, HEAD = "struct Size { int w, h; };", "struct Vec2 { float x, y; };", "struct Head { int n; Head() {} explicit Head(int k) : n(k) {} };"
HINTS: dict[str, tuple[str, str]] = {
    **{q: ("", "item") for q in ("cpp_intro_05", "cpp_intro_06", "cpp_intro_10", "cpp_ama_06", "cpp_int_01", "cpp_int_02", "cpp_int_06", "cpp_int_10",
                                 "cpp_exp_01", "cpp_exp_07", "cpp_exp_09", "cpp_mas_01", "cpp_mas_02", "cpp_mas_03", "cpp_mas_04", "cpp_mas_05", "cpp_mas_10")},
    "cpp_intro_04": ("", "int lift = 2;"), "cpp_intro_07": ("", "int stock = 0;"), "cpp_intro_08": ("", "int m = 3, sum = 0;"), "cpp_intro_09": ("", "int sum = 9, count = 2;"),
    "cpp_ama_02": ("", "std::vector<int> ids;"), "cpp_ama_03": ("", 'std::string make = "a", model = "b";'), "cpp_ama_04": ("", "std::vector<std::string> ids;"),
    "cpp_ama_05": ("", "std::vector<float> biases;"), "cpp_ama_07": ("", "std::vector<int> grid;"), "cpp_ama_08": ("", "std::vector<int> counts;"),
    "cpp_ama_10": ("", 'std::string name = "a.b";'), "cpp_int_03": ("struct Inside { std::vector<float> data;", "}"), "cpp_int_04": (VEC2, "item"),
    "cpp_int_05": ("struct Inside { int rows, cols; std::vector<float> data;", "}"), "cpp_int_07": (SIZE, "item"), "cpp_int_08": ("struct Grad { std::vector<float> data;", "}"),
    "cpp_exp_02": (HEAD, ""), "cpp_exp_03": ("", 'std::string name = "a";'), "cpp_exp_04": ("struct Pool { std::vector<int> slots;", "}"),
    "cpp_exp_05": ("struct Cache { explicit Cache(int) {} };", ""), "cpp_exp_06": ("", "std::mutex log_mtx; std::vector<std::string> lines; std::string msg;"),
    "cpp_exp_08": (HEAD, "std::vector<std::unique_ptr<Head>> heads; std::unique_ptr<Head> head;"), "cpp_exp_10": ("", "std::vector<float> xs, ys; float k = 1.0f;"),
    "cpp_mas_06": ("", "int r = 1, cols = 2, k = 1;"), "cpp_mas_08": ("", "float x[8] = {}, y[8];"), "cpp_mas_09": ("", "int n = 2; float M[4] = {}, x[2] = {}, y[2] = {};"),
}

DECL = re.compile(r"^(?:const(?:expr)? )?[\w:]+(?:<.*>)?(?: const)?[&*]? (\w+)\s*(?:\[\w*\])?\s*(?:=(?!=)|\(|\{)")
OUTSIDE = re.compile(r"^(?:struct|class|template|static_assert|constexpr [\w:]+ \w+\()\b|^(?!for|if|while|else|auto|return|\{)[\w:<>&*, ]+?[ &*](?:\w+|operator\S+)\([^;]*\{", re.S)
NOW = re.compile(r"^([A-Za-z_][\w.\[\]()*]*) is (.+)$")


def pieces(lines: list[str]) -> list[list[str]]:
    """The statements and definitions of a block, each with the comment lines that follow it."""
    out, cur, depth = [], [], 0
    for line in lines:
        bare = re.sub(r"\s*//.*", "", line)
        if not bare.strip():                     # a comment of its own belongs to what stands above it
            (cur if depth or not out else out[-1]).append(line)
            continue
        cur.append(line)
        plain = re.sub(r'"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])+\'', "", bare)
        depth += sum(plain.count(c) for c in "({[") - sum(plain.count(c) for c in ")}]")
        if depth == 0 and (bare.endswith((";", "}"))):
            out.append(cur)
            cur = []
    return out + ([cur] if cur else [])


class Program:
    """The program of one section, and what its comments say."""

    def __init__(self, blocks: list[list[str]]):
        self.top, self.body, self.refused, self.checks = [], [], [], []
        for piece in (p for b in blocks for p in pieces(b)):
            self.add(piece)

    def add(self, piece: list[str]) -> None:
        code, said, value = [], [], None
        for line in piece:
            m = re.search(r"\s*// (.*)$", line)
            bare, note = (line[:m.start()], m[1]) if m else (line, "")
            if note.startswith("refused"):
                self.refused.append((len(self.top), len(self.body), bare, note))
                continue
            if bare.strip():
                code.append(bare)
            if not note or note.startswith("note:"):
                continue
            now, box = NOW.match(note), DECL.match("".join(code).strip()) if bare.strip() else None
            if now and re.search(rf"\b{re.match(r'\w+', now[1])[0]}\b", "\n".join([*self.top, *self.body, *code])):
                value = (now[1], now[2])
            elif box and "std::cout" not in bare:
                value = (box[1], note)
            else:
                said.append(note)
        text = "\n".join(code)
        if OUTSIDE.match(text):
            if value or said:
                raise ValueError(f"a comment inside a definition says {value or said}: write `note:`, or move it")
            self.top.append(text)
            return
        self.body.append(text)
        if value:
            self.check([f"qa_show({value[0]});"], value[1], f"{value[0]} ")
        elif said:
            self.check([], "\n".join(said), "")

    def check(self, code: list[str], want: str, name: str) -> None:
        k = len(self.checks)
        self.body += ["qa_mark(-1);", *code, f"qa_mark({k});"] if code else [f"qa_mark({k});"]
        self.checks.append((name, want))

    def source(self, refused: tuple | None = None) -> str:
        top, body = self.top, self.body
        if refused:
            t, b, line, _ = refused
            top, body = top[:t], [*body[:b], line]
        inc = [f"#include <{h}>" for h in HEADERS] + (["#include <immintrin.h>"] if "_mm256" in "".join([*top, *body]) else [])
        return "\n".join([*inc, SHOW, '#line 1 "lesson"', *top, "int main() {", *body, "}", ""])


def flags_of(source: str) -> list[str]:
    return ["-mavx2"] if "_mm256" in source else []


def check_section(at: str, blocks: list[list[str]], run) -> list[str]:
    try:
        p = Program(blocks)
    except ValueError as e:
        return [f"[code] {at}: {e}"]
    r = run(p.source(), True)
    if not r["ok"]:
        return [f"[code] {at}: {r['error']}"]
    out, parts = [], re.split(r"(?:\A|\n)@(-?\d+)\n", "\n" + r["stdout"] + "\n")
    seen = {int(parts[i + 1]): "\n".join(x.rstrip() for x in parts[i].strip("\n").split("\n")) for i in range(0, len(parts) - 1, 2) if parts[i + 1] != "-1"}
    for k, (name, want) in enumerate(p.checks):
        if seen.get(k) != want.rstrip():
            out.append(f"[code] {at}: the comment says {name}{'is ' if name else ''}{want!r}, the program {'has' if name else 'prints'} {seen.get(k)!r}")
    for x in p.refused:
        if run(p.source(x), False)["ok"]:
            out.append(f"[refused] {at}: the compiler takes {x[2].strip()!r}")
    return out


def check_lessons(texts: dict[str, str], strip, run) -> tuple[list[str], int, int, int]:
    out, ran, tables, no = [], 0, 0, 0
    for tier, text in texts.items():
        for name, blocks in rust_lessons.sections(text, strip).items():
            at = f"{tier}#{name}"
            code = [b for b in blocks if rust_lessons.is_code(b)]
            for b in (b for b in blocks if not rust_lessons.is_code(b)):
                tables += 1
                if b[0].split()[:1] == ["sign"]:
                    out += rust_lessons.table_errors(at, b)
            if code:
                ran += len(code)
                no += sum(line.count("// refused") for b in code for line in b)
                out += check_section(at, code, run)
        if tier == "introductory" and "ASKING QUESTIONS" in text and not any(b[0].split()[:1] == ["sign"] for b in rust_lessons.sections(text, strip).get("ASKING QUESTIONS", [])):
            out.append(f"[signs] {tier}: ASKING QUESTIONS has no table of signs")
    return out, ran, tables, no


def check_hints(bank: list[dict], run) -> list[str]:
    out = [f"[hints] {q['id']}: its third hint shows no code" for q in bank if not rust_lessons.hint_code(q)]
    parts = []
    for q in bank:
        before, inside = HINTS.get(q["id"], ("", ""))
        code = rust_lessons.hint_code(q)
        body = f"{before}\n{code}" + ("\n};" if inside == "}" else "") if inside in ("item", "}") else f"{before}\nvoid shown() {{ {inside}\n{code}\n}}"
        parts.append(f'namespace {q["id"]} {{\n#line 1 "{q["id"]}"\n{body}\n}}')
    source = "\n".join([*(f"#include <{h}>" for h in HEADERS), "#include <immintrin.h>", *parts, "int main() {}", ""])
    r = run(source, True)
    return out + ([] if r["ok"] else [f"[hints] {r['error']}"])


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="The C++ lessons and third hints by g++.")
    ap.add_argument("--godbolt", action="store_true", help="Compiler Explorer instead of g++")
    ap.add_argument("--cache", help="folder with earlier results")
    ap.add_argument("--tier", help="only this tier, without the hints and the self-test (while writing)")
    args = ap.parse_args()
    args.jobs = 1
    cpp = beginner_gate.Cpp(args)

    def run(source: str, strict: bool) -> dict:
        res = gate.run_compile(cpp.backend, cpp.cache, source, (book.STRICT if strict else book.FLAGS) + flags_of(source) + [book.RUN])
        if res["timed_out"]:
            raise SystemExit("cpp_lessons: the compiler ran out of time")
        if not res["ok"]:
            return {"ok": False, "stdout": "", "error": (book.diagnostics(res, "error") or [res["stderr"].strip()[:300]])[0]}
        return {"ok": res["code"] == 0, "stdout": res["stdout"], "error": res["run_stderr"].strip()[:300]}

    w = concept_check.World()
    texts = {t: (concept_check.CONTENT / "cpp" / f"tier-{t}.md").read_text(encoding="utf-8") for t in TIERS if args.tier in (None, t)}
    bank = [q for q in w.core if q["track"] == "cpp"]
    out, ran, tables, no = check_lessons(texts, w.strip, run)
    cases = []
    if not args.tier:
        out += check_hints(bank, run)

        # the check has teeth
        def broken(tier: str, old: str, new: str) -> list[str]:
            plain = "\n".join(w.strip(x) for x in texts[tier].split("\n"))
            if old not in plain:
                return [f"the self-test looks for {old!r}"]
            part = next(p for p in re.split(r"(?m)^(?=# )", plain) if old in p)
            return check_lessons({tier: part.replace(old, new, 1)}, w.strip, run)[0]
        one = lambda hint: check_hints([{**bank[0], "hints": ["", "", hint]}], run)
        cases = [
            ("a wrong value", broken("introductory", "// 45", "// 46"), "[code] introductory#FUNCTIONS FROM ZERO: the comment says total is '46'"),
            ("a wrong box later on", broken("introductory", "used is 8", "used is 7"), "[code] introductory#LOOPS FROM ZERO: the comment says used is '7'"),
            ("a wrong print", broken("introductory", "// Long day", "// Short day"), "[code] introductory#CHOOSING WITH IF: the comment says 'Short day'"),
            ("a missing semicolon", broken("introductory", "return price + 5;", "return price + 5"), "[code] introductory#FUNCTIONS FROM ZERO: "),
            ("a refusal that compiles", broken("introductory", "const double vat", "double vat"), "[refused] introductory#VALUES THAT NEVER CHANGE: the compiler takes 'vat = 0.19;'"),
            ("a sign in the wrong column", broken("introductory", "3 > 3\n", "4 > 3\n"), "[signs] introductory#ASKING QUESTIONS: 4 > 3"),
            ("a sign less", broken("introductory", "      !=    different?  3 != 4  3 != 3\n", ""), "[signs] introductory#ASKING QUESTIONS: 5 signs"),
            ("a hint that does not compile", one("`int x = 1`"), "[hints] "),
            ("a hint without code", one("no code"), "[hints] cpp_intro_01: its third hint"),
        ]
        out += [f"[selftest] {what}: must be red with {want!r}, got {got[:2]}" for what, got, want in cases if not any(g.startswith(want) for g in got)]
    for line in out:
        print(f"FAIL {line}")
    print(f"cpp_lessons: {cpp.name}; {ran} blocks of code, {tables} tables, {no} refusals, {0 if args.tier else len(bank)} hints; "
          f"self-test {len(cases)} broken copies: {f'{len(out)} PROBLEMS' if out else 'ok'}")
    return bool(out)


if __name__ == "__main__":
    sys.exit(main())
