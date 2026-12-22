#!/usr/bin/env python3
"""The five CUDA tier lessons and the code in the hints, by a real nvcc (docs/v5/LEARNING.md 5 and 5.6):
a learner copies what a lesson shows, so each piece of code must compile. No machine here has a GPU, so no
lesson says what a kernel prints; the numbers that it does say are checked by the compiler.

  code     each code block of a section, examples included, compiles for sm_80. NAMES and WHERE hold what stands around it
  facts    the arithmetic in the text (FACTS): the sentence is there, and the compiler agrees (static_assert)
  refused  what a lesson says the compiler refuses (REFUSED), with the words of its error
  hints    each piece of code in a hint compiles

Then each rule is shown to be red on a broken copy.
  python3 tests/cuda_lessons.py                              nvcc (CI)
  python3 tests/cuda_lessons.py --godbolt [--cache DIR]      Compiler Explorer instead of nvcc
Exit 0 clean, 1 problems. Needs node, which reads the question bank.
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import concept_check                             # noqa: E402
import cpp_compile_gate as gate                  # noqa: E402
from rust_lessons import sections                # noqa: E402

TIERS = concept_check.CORE_TIERS
HEAD = ["#include <iostream>", "#include <cuda_runtime.h>", "#include <cuda_fp16.h>", "#include <mma.h>", "using namespace nvcuda;"]
WMMA = "wmma::fragment<wmma::{}, 16, 16, 16, {}> {};"

# A name that a block uses and does not make itself: the line that makes it. `@` marks a line outside any function.
NAMES = {
    # kernels and helpers
    "fade": "@__global__ void fade(float* lamp, int count) {}", "blur": "@__global__ void blur(float* img) {}",
    "clear": "@__global__ void clear(int* data) {}", "tidy": "@__global__ void tidy(int* keys) {}", "wax": "@__global__ void wax(int* car, int count) {}",
    "count_hits": "@__global__ void count_hits(int* keys, int n) {}", "dimmer": "@__device__ float dimmer(float v) { return v; }",
    "zero": "@__global__ void zero(int* buf, int len) {}", "scan": "@__global__ void scan(int* v, int n) {}", "scale": "@__global__ void scale(float* v, int n) {}",
    # places outside a function
    "shift": "@__constant__ int shift[4];", "offsets": "@__constant__ int offsets[4];",
    # pointers and rows
    **{n: f"float* {n} = nullptr;" for n in ("lamp", "d_gas", "h_gas", "img", "d_img", "row_sum", "h_out", "d_out", "y", "v", "x", "out", "gain")},
    **{n: f"int* {n} = nullptr;" for n in ("keys", "d_keys", "car", "now", "d_next", "h_next", "d_ids", "h_ids", "h_shift", "h_off", "d_data", "data", "hits", "seen",
                                             "peak", "best_of_all", "d_idx", "d_mask", "counts", "buf", "src")},
    "ids": "const int* ids = nullptr;", "M": "const float* M = nullptr;", "bias": "const float* bias = nullptr;",
    # numbers and sizes
    **{n: f"int {n} = 4;" for n in ("k", "count", "n", "a_n", "per_box", "parts", "cols", "rows", "len", "size", "tx", "ty", "r", "c", "z", "lines", "groups", "width",
                                      "m", "g", "w", "t", "plane", "j", "block_peak", "block_max", "i")},
    **{n: f"float {n} = 0.0f;" for n in ("best", "all", "tail", "total", "acc", "a", "b", "s")},
    "tile": "dim3 tile(8, 8);", "work": "cudaStream_t work;", "load": "cudaStream_t load;", "copy_stream": "cudaStream_t copy_stream;", "s2": "cudaStream_t s2;",
    "t0": "cudaEvent_t t0;", "t1": "cudaEvent_t t1;",
    "score": "__shared__ int score[64];", "seat": "__shared__ int seat[2][5];", "P": "__shared__ float P[8][8];", "Q": "__shared__ float Q[8][8];",
    "Ts": "__shared__ float Ts[8][8];", "top": "__shared__ float top[256];", "smax": "extern __shared__ float smax[];",
    "left": WMMA.format("matrix_a", "half, wmma::row_major", "left"), "right": WMMA.format("matrix_b", "half, wmma::col_major", "right"),
    "a_frag": WMMA.format("matrix_a", "half, wmma::row_major", "a_frag"), "b_frag": WMMA.format("matrix_b", "half, wmma::col_major", "b_frag"),
    **{n: WMMA.format("accumulator", "float", n) for n in ("sums", "next", "out_frag", "zero_frag")},
    "b_tile": "const half* b_tile = nullptr;", "out_tile": "float* out_tile = nullptr;", "h_in": "__half h_in;",
}
# Where a name means something else than in NAMES.
WHERE = {
    "introductory#HOW MANY BLOCKS": {"a": "int a = 9;", "b": "int b = 4;"},
    "experienced#HOW FULL IS THE GPU: OCCUPANCY": {"best": "int best = 0;"},
    "experienced#EXAMPLE 2": {"y": "int y = 4;"}, "experienced#EXAMPLE 3": {}, "experienced#EXAMPLE 6": {},
    "master#EXAMPLE 2": {"all": "int all = 1;"}, "master#EXAMPLE 3": {}, "master#WORKING WITH FRAGMENTS": {},
    "cuda_intro_10": {"b": "dim3 b(8, 8);"}, "cuda_intro_02": {}, "cuda_ama_01": {"a": "const float* a = nullptr;", "b": "const float* b = nullptr;", "c": "float* c = nullptr;"},
    "cuda_mas_02": {"best": "int* best = nullptr;"}, "cuda_int_10": {"v": "float* v = nullptr;"}, "cuda_exp_07": {"g": "int g = 0;", "b": "int b = 0;"},
    "cuda_int_02": {"buf": "__shared__ float buf[64];", "src": "const float* src = nullptr;"}, "cuda_intro_03": {}, "cuda_intro_06": {},
    "cuda_exp_04": {}, "cuda_int_08": {"v": "int* v = nullptr;"},
}
DEVICE = re.compile(r"threadIdx|blockIdx|blockDim|gridDim|__shared__|__syncthreads|__shfl|atomic|wmma::|fmaxf|fminf|warpSize|int2|__half")
FILE = re.compile(r"\s*(?:extern \"C\" )?(?:__global__|__device__|__host__|__constant__)")

# (section, the words that say it, what the compiler must find true). `up` is the ceiling division of the lesson.
UP = "constexpr int up(int a, int b) { return (a + b - 1) / b; }"
FACTS = [
    ("introductory#FINDING YOUR PLACE", "2 * 256 + 3, which is 515", "2 * 256 + 3 == 515"),
    ("introductory#THE LAUNCH", "That makes 10240 threads", "40 * 256 == 10240"),
    ("introductory#HOW MANY BLOCKS", "1000 / 256 gives 3", "1000 / 256 == 3"),
    ("introductory#HOW MANY BLOCKS", "3 blocks have only 768 threads", "3 * 256 == 768"),
    ("introductory#HOW MANY BLOCKS", "(1000 + 255) / 256 4 right", "(1000 + 255) / 256 == 4"),
    ("introductory#HOW MANY BLOCKS", "(1024 + 255) / 256 4 right too", "(1024 + 255) / 256 == 4 && up(1024, 256) == 4"),
    ("introductory#TWO OR THREE SIZES: DIM3", "8 * 8 threads, which is 64", "8 * 8 == 64"),
    ("introductory#COVERING AN IMAGE", "(100 + 7) / 8 13 blocks", "(100 + 7) / 8 == 13"),
    ("introductory#COVERING AN IMAGE", "(60 + 7) / 8 8 blocks", "(60 + 7) / 8 == 8"),
    ("introductory#EXAMPLE 3", "5120 / 256 is exactly 20", "5120 % 256 == 0 && 5120 / 256 == 20"),
    ("introductory#EXAMPLE 5", "// 4", "(1000 + 300 - 1) / 300 == 4"),
    ("introductory#EXAMPLE 6", "320 x 200 pixels", "10 * 32 == 320 && 50 * 4 == 200"),
    ("introductory#EXAMPLE 7", "1024 threads. The last 24", "4 * 256 - 1000 == 24"),
    ("amateur#THE SPARE THREADS", "1024 threads. The last 24 have no element", "up(1000, 256) * 256 - 1000 == 24"),
    ("amateur#COUNTING IN BYTES", "A float takes 4 bytes, and so does an int. A double takes 8", "sizeof(float) == 4 && sizeof(int) == 4 && sizeof(double) == 8"),
    ("amateur#COUNTING IN BYTES", "200 * sizeof(float) 800 bytes", "200 * sizeof(float) == 800"),
    ("amateur#A MATRIX IN ONE ROW", "index / 3 0 0 0 1 1 1 index % 3 0 1 2 0 1 2", "2 / 3 == 0 && 3 / 3 == 1 && 5 / 3 == 1 && 2 % 3 == 2 && 3 % 3 == 0 && 5 % 3 == 2"),
    ("intermediate#MEMORY FOR ONE BLOCK", "room for 12288 floats", "48 * 1024 / sizeof(float) == 12288"),
    ("intermediate#MULTIPLYING TWO MATRICES", "1*4 + 2*5 + 3*6 = 32", "1*4 + 2*5 + 3*6 == 32"),
    ("intermediate#TILE BY TILE", "column 2 * 4 + 3, which is 11", "2 * 4 + 3 == 11"),
    ("intermediate#ONE EXTRA COLUMN: BANK CONFLICTS", "4 columns 5 columns 0 1 2 3 0 1 2 3 0 0 1 2 3 1 2 3 0 1 0 1 2 3 2 3 0 1 2",
     "4 % 4 == 0 && 8 % 4 == 0 && 5 % 4 == 1 && 9 % 4 == 1 && 10 % 4 == 2 && 14 % 4 == 2"),
    ("intermediate#STEPPING OVER THE GRID", "thread 1 1 5 9", "1 + 4 == 5 && 5 + 4 == 9 && 9 + 4 >= 10"),
    ("intermediate#EXAMPLE 2", "16 bytes here", "sizeof(int[4]) == 16"),
    ("experienced#WARPS AND LANES", "thread / 4 0 0 0 0 1 1 1 1 thread % 4 0 1 2 3 0 1 2 3", "3 / 4 == 0 && 4 / 4 == 1 && 7 / 4 == 1 && 3 % 4 == 3 && 4 % 4 == 0 && 7 % 4 == 3"),
    ("experienced#READING SIDE BY SIDE", "32 bytes, which is 8 floats", "32 / sizeof(float) == 8 && 32 / 8 == 4"),
    ("experienced#SEVERAL NUMBERS IN ONE READ", "bundle 3 holds ids[6] and ids[7]", "sizeof(int2) == 2 * sizeof(int) && 3 * 2 == 6"),
    ("experienced#SEVERAL NUMBERS IN ONE READ", "multiple of 16", "sizeof(float4) == 16 && alignof(float4) == 16"),
    ("master#LANES THAT TALK: SHUFFLES", "32 ones, a one for each lane", "0xffffffff == ~0u && sizeof(0xffffffff) * 8 == 32"),
    ("master#ADDING UP A WARP", "start 5 2 7 1 d = 2 12 3 d = 1 15", "5 + 7 == 12 && 2 + 1 == 3 && 12 + 3 == 15"),
    ("master#ADDING UP A BLOCK", "start 5 2 7 1 4 6 3 8 s = 4 9 8 10 9 s = 2 19 17 s = 1 36",
     "5+4 == 9 && 2+6 == 8 && 7+3 == 10 && 1+8 == 9 && 9+10 == 19 && 8+9 == 17 && 19+17 == 36"),
    ("master#SMALL FLOATS", "a float of only 2 bytes", "sizeof(__half) == 2"),
    ("master#COUNTING THE WORK", "An int ends near 2.1 billion, and n = 1100 is already too much", "2147483647 / 1000000 == 2147 && 2.0 * 1100 * 1100 * 1100 > 2147483647.0"),
    ("master#EXAMPLE 7", "bytes is 12000", "3.0 * 1000 * sizeof(float) == 12000.0"),
]

# (section that says so, code, words of nvcc's error)
REFUSED = [
    ("introductory#WRITING A KERNEL", "__global__ int fade(float* lamp, int count) { return 1; }", "must have void return type"),
    ("introductory#HELPERS FOR THE GPU", "float half_of(float v) { return v * 0.5f; }\n__global__ void k(float* x) { x[0] = half_of(x[0]); }", 'calling a __host__ function'),
    ("introductory#TWO OR THREE SIZES: DIM3", "void f() { dim3 tile(8, 8, 1, 1); }", "no instance of constructor"),
    ("amateur#ROWS THAT ARE ONLY READ", "__global__ void copy_row(const float* from, float* to, int count) { from[0] = to[0]; }", "must be a modifiable lvalue"),
    ("amateur#MAKING ROOM: CUDAMALLOC", "void f() { float* d_gas = cudaMalloc(&d_gas, 200 * sizeof(float)); }", "cannot be used to initialize"),
    ("intermediate#MEMORY FOR ONE BLOCK", "__global__ void k() { __shared__ int score[64] = {0}; }", "initializer not allowed"),
    ("intermediate#CONSTANT MEMORY", "__constant__ int shift[4];\n__global__ void k() { shift[0] = 1; }", "must be a modifiable lvalue"),
    ("intermediate#TILE BY TILE", "__global__ void k(const float* A, float* y) { y[0] = A[1][2]; }", "must have pointer-to-object type"),
    ("intermediate#A SIZE KNOWN ONLY AT THE LAUNCH", "__global__ void k() { __shared__ int pile[]; }", "incomplete type"),
    ("experienced#SEVERAL NUMBERS IN ONE READ", "__global__ void k(const int* ids) { int2 pair = reinterpret_cast<int2*>(ids)[3]; }", "cannot cast away const"),
    ("master#SMALL FLOATS", "__global__ void k(float x) { __half h = x; }", "no suitable constructor"),
]


def is_code(block: list[str]) -> bool:
    """A table has no line that ends in ; or a brace."""
    return any(re.sub(r"\s*//.*", "", x).endswith((";", "{", "}")) for x in block)


def around(at: str, block: list[str]) -> tuple[list[str], list[str]]:
    """The lines outside a function, and those before the block inside its function, for the names it does not make."""
    text = re.sub(r"//.*|\"[^\"]*\"", "", "\n".join(block))
    names, front, inside = {**NAMES, **WHERE.get(at, {})}, [], []
    todo, done = [text], set()
    while todo:
        for name in dict.fromkeys(re.findall(r"(?<![\w.:])[A-Za-z_]\w*", todo.pop())):
            made = re.search(rf"(?:\b(?:int|float|double|void|dim3|bool|int2|float4|__half|half|cuda\w+_t)\*?|>|,) (?:__launch_bounds__\(\d+\)\s)?{name}\b(?!\s*[<>=]=)", text)
            if name in names and name not in done and not (made and not re.search(rf", {name}\b", made[0])) and not re.search(rf"\b(?:cudaEvent_t|cudaStream_t) \w+, {name}\b", text):
                done.add(name)
                line = names[name]
                (front if line.startswith("@") else inside).append(line.removeprefix("@"))
    return front, inside


def wrapped(k: int, at: str, block: list[str]) -> list[str]:
    """One piece of code in a namespace of its own: the file itself, the inside of a kernel, or lines on the host."""
    front, inside = around(at, block)
    text = "\n".join(block)
    if FILE.match(text) and not text.startswith("__shared__"):
        body = [*front, *block]
    else:
        body = [*front, f"{'__global__ ' if DEVICE.search(text) and '<<<' not in text else ''}void piece() {{", *inside, *block, "}"]
    return [f"namespace n{k} {{", *body, "}"]


def compiled(pieces: list[tuple[str, list[str]]], run) -> list[str]:
    """[(where, code)] in one file; the first error in each piece."""
    lines, owner = list(HEAD), []
    owner = [""] * len(HEAD)
    for k, (at, block) in enumerate(pieces):
        part = wrapped(k, at, block)
        lines += part
        owner += [at] * len(part)
    r = run("\n".join(lines) + "\n")
    found = {}
    for m in re.finditer(r"^\S*?\((\d+)\): (?:catastrophic )?(error.*)$", r["stderr"], re.M):
        n = int(m[1])
        found.setdefault(owner[n - 1] if n <= len(owner) else "?", f"{m[2]} in {lines[n - 1].strip()!r}" if n <= len(lines) else m[2])
    if not r["ok"] and not found:
        found["?"] = r["stderr"][:300]
    return [f"{at}: {said}" for at, said in found.items()]


def lesson_code(texts: dict[str, str], strip) -> list[tuple[str, list[str]]]:
    return [(f"{t}#{name}", b) for t, text in texts.items() for name, blocks in sections(text, strip).items() for b in blocks if is_code(b)]


def hint_code(bank: list[dict]) -> list[tuple[str, list[str]]]:
    return [(q["id"], [code]) for q in bank for h in q["hints"] for code in re.findall(r"`([^`]+)`", h)]


def check_facts(rows: list[tuple], parts: dict[str, str], run) -> list[str]:
    out = [f"[facts] {at}: the lesson does not say {said!r}" for at, said, _ in rows if said not in parts.get(at, "")]
    r = run("\n".join([*HEAD, UP, *(f'static_assert({true}, "fact {k}");' for k, (_, _, true) in enumerate(rows))]) + "\n")
    wrong = sorted({int(k) for k in re.findall(r"fact (\d+)", r["stderr"])})
    out += [f"[facts] {rows[k][0]}: {rows[k][1]!r} is not true" for k in wrong]
    return out + ([] if r["ok"] or wrong else [f"[facts] {r['stderr'][:300]}"])


def check_refused(rows: list[tuple], parts: dict[str, str], run) -> list[str]:
    out = [f"[refused] {at}: no such section" for at, _, _ in rows if at not in parts]
    for at, code, error in rows:
        r = run("\n".join([*HEAD, code]) + "\n")
        if r["ok"] or error not in r["stderr"]:
            out.append(f"[refused] {at}: must say {error!r}, got {r['stderr'][:200] or 'no error'}: {code!r}")
    return out


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="The CUDA lessons and the code in hints by nvcc.")
    ap.add_argument("--godbolt", action="store_true", help="Compiler Explorer instead of nvcc")
    ap.add_argument("--cache", help="folder with earlier results")
    args = ap.parse_args()
    backend, cache = gate.GodboltBackend("cuda") if args.godbolt else gate.LocalBackend("cuda"), gate.Cache(args.cache)

    def run(source: str) -> dict:
        r = gate.run_compile(backend, cache, source, gate.FLAGS["cuda"])
        if r["timed_out"]:
            raise SystemExit("cuda_lessons: the compiler ran out of time")
        return r

    w = concept_check.World()
    texts = {t: (concept_check.CONTENT / "cuda" / f"tier-{t}.md").read_text(encoding="utf-8") for t in TIERS}
    bank = [q for q in w.core if q["track"] == "cuda"]
    plain = lambda text: {m[1].strip(): " ".join(m[2].split()) for m in re.finditer(r"(?ms)^# (.+?)$(.*?)(?=^# |\Z)", "\n".join(w.strip(x) for x in text.split("\n")))}
    parts = {f"{t}#{h}": body for t, text in texts.items() for h, body in plain(text).items()}

    code, hints = lesson_code(texts, w.strip), hint_code(bank)
    out = [f"[code] {x}" for x in compiled(code, run)] + [f"[hints] {x}" for x in compiled(hints, run)]
    out += [f"[hints] {q['id']}: its third hint shows no code" for q in bank if "`" not in q["hints"][2]]
    out += check_facts(FACTS, parts, run) + check_refused(REFUSED, parts, run)

    # the check has teeth: broken copies, in one file per rule
    broken = [("a missing semicolon", "introductory#THE LAUNCH", "int teams = 40;", "int teams = 40"),
              ("a launch with two signs", "introductory#WAITING FOR THE GPU", "<<<40, 256>>>", "<<40, 256>>"),
              ("a pointer without &", "amateur#MAKING ROOM: CUDAMALLOC", "&d_gas", "d_gas"),
              ("a shared row outside its kernel", "intermediate#EXAMPLE 1", "__shared__ int hold[128];", ""),
              ("a fragment without a layout", "master#TENSOR CORES", "half, wmma::col_major>", "half>")]
    cases = []
    for what, at, old, new in broken:
        got = compiled([(a, "\n".join(b).replace(old, new).split("\n")) for a, b in code if a == at], run)
        cases.append((what, got if any(old in "\n".join(b) for a, b in code if a == at) else [f"the self-test looks for {old!r}"], f"{at}: error"))
    cases += [("a hint that does not compile", compiled([("cuda_intro_07", ["dim3 tile(8, 8)"])], run), "cuda_intro_07: error"),
              ("a wrong sum", check_facts([(*FACTS[0][:2], "2 * 256 + 3 == 516")], parts, run), "[facts] introductory#FINDING YOUR PLACE: '2 * 256 + 3, which is 515' is not true"),
              ("a sentence that is gone", check_facts([(FACTS[0][0], "which is 516", "true")], parts, run), "[facts] introductory#FINDING YOUR PLACE: the lesson does not say"),
              ("a refusal that compiles", check_refused([(REFUSED[0][0], "__global__ void fade(float* lamp) {}", REFUSED[0][2])], parts, run), "[refused] introductory#WRITING A KERNEL: must say"),
              ("a refusal of no section", check_refused([("introductory#NOWHERE", *REFUSED[0][1:])], parts, run), "[refused] introductory#NOWHERE: no such section")]
    out += [f"[selftest] {what}: must be red with {want!r}, got {got[:2]}" for what, got, want in cases if not any(g.startswith(want) for g in got)]
    for line in out:
        print(f"FAIL {line}")
    print(f"cuda_lessons: {' '.join(backend.version().split())[-90:]}; {len(code)} blocks of code, {len(hints)} pieces in hints, {len(FACTS)} facts, "
          f"{len(REFUSED)} refusals; self-test {len(cases)} broken copies: {f'{len(out)} PROBLEMS' if out else 'ok'}")
    return bool(out)


if __name__ == "__main__":
    sys.exit(main())
