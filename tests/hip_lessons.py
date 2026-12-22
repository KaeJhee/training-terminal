#!/usr/bin/env python3
"""The five HIP tier lessons and the code in the third hints, by real compilers (docs/v5/LEARNING.md 5):
a learner copies what a lesson shows, so it must compile, and what a table says must be so.

  code     each block marked `// HIP` compiles with AMD's compiler for gfx942, each marked `// CUDA` with nvcc,
           and a block marked `// CUDA and HIP` with both. CTX holds what stands around it
  hints    the pieces of code in each third hint compile as HIP (HINTS)
  figures  the numbers in the tables and sums of the lessons are worked out here again, wave by wave

Then each rule is shown to be red on a broken copy. No GPU program is run, and no lesson says what one prints.
  python3 tests/hip_lessons.py [--track hip]                amdclang++ (CI job hip)
  python3 tests/hip_lessons.py --track cuda                 nvcc (CI job cuda): the CUDA blocks of these lessons
  python3 tests/hip_lessons.py --track hip,cuda --godbolt --cache DIR     Compiler Explorer instead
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

TIERS = concept_check.CORE_TIERS
HOST, DEV = "void f({})", "__device__ void f({})"
CG = "#include <{}cooperative_groups.h>\nnamespace cg = cooperative_groups;"
HALVE = "__global__ void halve(float* v, int count) {}"

# (what stands before the function, the function around the block). None: the block stands in the file by itself.
# One line for each block of code in a section, in order.
CTX = {
    "introductory#SAME KERNEL, NEW HEADER": [None],
    "introductory#THE RUNTIME API: SWAP THE PREFIX": [("", HOST.format("int* d_ids, int count"))] * 2,
    "introductory#ERRORS: STATUS VALUES AND HIP_CHECK": [("", HOST.format("int* d_ids, size_t bytes"))] * 2,
    "introductory#LAUNCHING WITH THE MACRO": [(HALVE, HOST.format("int blocks, float* d_v, int count"))] * 2,
    "introductory#PINNED HOST MEMORY": [("", HOST.format("size_t bytes"))] * 2,
    "introductory#WAVEFRONTS": [("", DEV.format(""))] * 2,
    "introductory#WAVES IN A 2-D BLOCK": [("", DEV.format(""))],
    "introductory#THROWING A STATUS AWAY ON PURPOSE": [("", HOST.format("hipStream_t st"))],
    "introductory#LAUNCH ERRORS": [(HALVE, HOST.format("int g, float* d_v, int count"))] * 2,
    "introductory#ASKING FROM THE HOST": [("", HOST.format(""))] * 2,
    "introductory#ONE HELPER FOR BOTH SIDES": [None],
    "introductory#EXAMPLE 1": [("__global__ void renumber(int* p, int n) {}", HOST.format("int* h_ids, size_t bytes, int g, int count"))] * 2,
    "introductory#EXAMPLE 2": [("__global__ void blur(float* p, int c, int r) {}", HOST.format("int gx, int gy, float* d_img, int cols, int rows"))] * 2,
    "introductory#EXAMPLE 4": [("", HOST.format("int* d_ids, size_t bytes"))],
    "introductory#EXAMPLE 5": [("", HOST.format("float* h_log, size_t len"))] * 2,
    "introductory#EXAMPLE 6": [None],
    "introductory#EXAMPLE 7": [("__global__ void fade(float* p, int n) {}", "hipError_t f(int g, hipStream_t st, float* d_px, int count)")],
    "amateur#THE NUMBER OF MY WAVE": [None] * 2,
    "amateur#THE BALLOT: ASK THE WHOLE WAVE": [("", DEV.format("float v"))] * 2,
    "amateur#WHICH LANES ARE RUNNING": [("", DEV.format("float v, int k, int* cost"))] * 2,
    "amateur#A STREAM OF YOUR OWN": [("", HOST.format("double* d_sum, size_t bytes"))] * 2,
    "amateur#MANAGED MEMORY, MOVED IN TIME": [("", HOST.format("float* u_map, size_t bytes, int gpu, cudaStream_t side")), ("", HOST.format("float* u_map, size_t bytes, hipStream_t side"))],
    "amateur#LAUNCHING WITH LDS AND A STREAM": [("__global__ void rank_all(double* v, int n) {}", HOST.format("int g, XStream_t side, double* d_v, int count"))] * 2,
    "amateur#SETTING A GPU VARIABLE FROM THE HOST": [("", HOST.format("")), ("__constant__ int limits[4];", HOST.format(""))],
    "amateur#ATOMICS": [("", DEV.format("int k, int weight"))] * 2,
    "amateur#ONE RESULT PER WAVE": [("", DEV.format("float m, float* high"))] * 2,
    "amateur#EXAMPLE 1": [None],
    "amateur#EXAMPLE 2": [("", DEV.format("float err, float tol"))],
    "amateur#EXAMPLE 3": [("", DEV.format("unsigned long long neg"))],
    "amateur#EXAMPLE 4": [("__global__ void count_hits(int* k, int* h, int n) {}", HOST.format("int g, hipStream_t st, int* d_keys, int* d_hits, size_t bytes, int count"))],
    "amateur#EXAMPLE 5": [("__device__ int seen;", HOST.format("int h_seen"))] * 2,
    "amateur#EXAMPLE 6": [("", DEV.format("float* high, float* out"))],
    "amateur#EXAMPLE 7": [("", DEV.format("int* best, int* all_best, int bucket, int score"))],
    "intermediate#HOW MUCH LDS A BLOCK HAS": [("", DEV.format(""))],
    "intermediate#A PLACE FOR EACH WAVE": [("", DEV.format(""))] * 2,
    "intermediate#ADDING UP A WAVE": [("", DEV.format("float cost"))] * 2,
    "intermediate#THE BEST VALUE AND ITS PLACE": [("", DEV.format("int len, int id, int d"))],
    "intermediate#ONE LANE TELLS ALL": [("", DEV.format("float v"))],
    "intermediate#COUNTING IN THE WHOLE BLOCK": [("", DEV.format("float step, float tol"))],
    "intermediate#THE 64-BIT MASK RULE": [("", DEV.format("int key, int ref"))] * 2,
    "intermediate#DEVICE PROPERTIES": [("", HOST.format(""))],
    "intermediate#PRINTING WITH PRINTF": [("", HOST.format("const hipDeviceProp_t& d"))],
    "intermediate#ERROR CODES WITH NEW NAMES": [("", HOST.format("XEvent_t ev"))] * 2,
    "intermediate#EXAMPLE 1": [("", DEV.format(""))],
    "intermediate#EXAMPLE 2": [("", DEV.format("float peak"))],
    "intermediate#EXAMPLE 3": [("", DEV.format("float v"))],
    "intermediate#EXAMPLE 4": [("", DEV.format("float w, bool skip"))],
    "intermediate#EXAMPLE 5": [("struct Cell { int moved; };\n__device__ void relax(Cell* c, int i) {}", DEV.format("Cell* cells"))],
    "intermediate#EXAMPLE 6": [("", DEV.format("int best"))] * 2,
    "intermediate#EXAMPLE 7": [("", HOST.format("const hipDeviceProp_t& info, size_t want"))],
    "experienced#TIMING WITH EVENTS": [("", HOST.format("XEvent_t go, XEvent_t stop, XStream_t side, float* d_v, float* h_v, size_t bytes"))] * 3,
    "experienced#LOOKING AT AN ERROR WITHOUT TAKING IT": [("", HOST.format("int failures"))] * 2,
    "experienced#THE BIT OF ONE LANE": [("", DEV.format(""))] * 2,
    "experienced#THE LEADER: THE LOWEST LANE": [("", DEV.format("unsigned int mask32, unsigned long long mask"))] * 2,
    "experienced#STREAMS THAT DO NOT WAIT": [("", HOST.format(""))],
    "experienced#PITCHED IMAGES": [("", HOST.format("short* d_z, int cols, int rows"))],
    "experienced#A BALLOT WITH A MASK": [("", DEV.format("int k"))] * 2,
    "experienced#BUTTERFLIES": [("", DEV.format("float tot, int cnt"))] * 2,
    "experienced#WAVE ARITHMETIC ON THE HOST": [("", HOST.format("int tpb")), ("", HOST.format("int tpb, const hipDeviceProp_t& info"))],
    "experienced#EXAMPLE 1": [("", HOST.format(""))],
    "experienced#EXAMPLE 3": [("", DEV.format("int k"))],
    "experienced#EXAMPLE 4": [("", DEV.format("int key, int lo, int hi"))],
    "experienced#EXAMPLE 5": [("", DEV.format("int v"))],
    "experienced#EXAMPLE 6": [("__global__ void fade(float* p, int n) {}\n__global__ void join(float* p, float* q, int n) {}",
                               HOST.format("int g, hipStream_t a_st, hipStream_t b_st, hipEvent_t at, float* d_a, float* d_b, int n"))],
    "experienced#EXAMPLE 7": [None],
    "master#ONE ATOMIC FOR A WHOLE WAVE": [("", DEV.format("int* tail")), ("", DEV.format("int* tail, int* list, int item, int rank, int first, int lane, int n"))],
    "master#TEMPLATE KERNELS AND THE MACRO": [None] + [("template <typename T, int N>\n__global__ void tint(T* px) {}", HOST.format("int g, short* d_z"))] * 2,
    "master#COOPERATIVE GROUPS: TILES": [(CG, DEV.format(""))],
    "master#ASKING A TILE": [(CG, DEV.format("cg::thread_block_tile<4> quad, float v")), (CG, DEV.format("cg::thread_block_tile<4> quad, float v, float floor_v"))],
    "master#FINISHING WHAT HIPIFY STARTED": [("", DEV.format("float t, float deadline, int* worst"))] * 2,
    "master#LANES WITH THE SAME VALUE": [("", DEV.format("int page"))] * 2,
    "master#ADDING UP IN ONE CALL": [("", DEV.format("int len"))] * 2,
    "master#RUNNING TOTALS: THE WAVE SCAN": [("", DEV.format("int lane, int top"))] * 2,
    "master#LDS BUDGETS FOR TILES": [("__global__ void relax3d(float* u, int nx) {}", HOST.format("int gx, int gy, XStream_t side, float* d_u, int nx"))] * 2,
    "master#TELLING THE HOST THAT YOU ARE DONE": [("", DEV.format("float s, float* row_sum, int* rows_ready"))],
    "master#EXAMPLE 1": [("", DEV.format("int lane, int* heap_top, int sum"))],
    "master#EXAMPLE 2": [("", DEV.format("int at, int run, int len"))],
    "master#EXAMPLE 3": [("", DEV.format("int page, int* uses"))],
    "master#EXAMPLE 4": [(CG, DEV.format("float v"))],
    "master#EXAMPLE 5": [("", HOST.format("unsigned int* h_done, unsigned int blocks"))],
}

# The third hints: (before the function, the function). Kernels and structs that they name are declared here.
HINTS = {
    "hip_intro_01": ("", HOST.format("int* d_idx, int k")),
    "hip_intro_02": ("__global__ void zero(float* b, int n) {}", HOST.format("int g, float* buf, int len")),
    "hip_intro_03": ("", HOST.format("float* h_rows, size_t len")),
    "hip_intro_04": ("", DEV.format("")), "hip_intro_05": ("", HOST.format("hipStream_t side")),
    "hip_intro_06": ("", HOST.format("hipStream_t side")), "hip_intro_07": ("", DEV.format("")),
    "hip_intro_08": ("", HOST.format("int most, int gpu")), "hip_intro_09": None, "hip_intro_10": ("", HOST.format("float* d_rows")),
    "hip_ama_01": None, "hip_ama_02": ("", DEV.format("bool ok")), "hip_ama_03": ("", DEV.format("int work")),
    "hip_ama_04": ("", HOST.format("double* ids, int k, int gpu, hipStream_t side")),
    "hip_ama_05": ("__global__ void scan(int* v, int n) {}", HOST.format("int g, int* v, int len, hipStream_t side")),
    "hip_ama_06": ("", DEV.format("int len, int width")), "hip_ama_07": ("", HOST.format("int* d_flags, int k, hipStream_t side")),
    "hip_ama_08": ("__constant__ double scale;", HOST.format("double h_scale")), "hip_ama_09": ("", DEV.format("unsigned int* counts, int k")),
    "hip_ama_10": ("", DEV.format("float* tails, float s")), "hip_int_01": ("", DEV.format("")), "hip_int_02": ("", DEV.format("")),
    "hip_int_03": ("", DEV.format("float hi, int id")), "hip_int_04": ("", DEV.format("int left")), "hip_int_05": ("", DEV.format("int left")),
    "hip_int_06": ("", DEV.format("float m, int step")), "hip_int_07": ("", HOST.format("")), "hip_int_08": ("", HOST.format("const hipDeviceProp_t& prop")),
    "hip_int_09": ("", DEV.format("float first")), "hip_int_10": ("", HOST.format("hipError_t st, int n")),
    "hip_exp_01": ("__global__ void fill(float* p) {}", HOST.format("int g, hipEvent_t go, hipEvent_t halt, hipStream_t side, float* p")),
    "hip_exp_02": ("", HOST.format("")), "hip_exp_03": ("", DEV.format("int lane")), "hip_exp_04": ("", DEV.format("unsigned long long active")),
    "hip_exp_05": ("", DEV.format("unsigned long long done")), "hip_exp_06": ("", HOST.format("")),
    "hip_exp_07": ("", HOST.format("double* d_grid, size_t stride, int cols, int rows")), "hip_exp_08": ("", DEV.format("float temp, float lowest")),
    "hip_exp_09": ("", DEV.format("int lo, int hi")), "hip_exp_10": ("", HOST.format("int items, const hipDeviceProp_t& prop")),
    "hip_mas_01": ("", DEV.format("int rank, int start, int* tail, unsigned long long active, int leader")),
    "hip_mas_02": ("template <typename T, int N> __global__ void scale(T* p) {}", HOST.format("int g, double* p")),
    "hip_mas_03": (CG, DEV.format("")), "hip_mas_04": (CG, DEV.format("cg::thread_block_tile<16> quad, float t")),
    "hip_mas_05": ("", DEV.format("int q, int lane, int* n_idle")), "hip_mas_06": ("", DEV.format("int page")),
    "hip_mas_07": ("", DEV.format("unsigned int load")), "hip_mas_08": ("", DEV.format("int c, int lane")),
    "hip_mas_09": ("__global__ void conv(const float* i, float* o, int w) {}", HOST.format("int w, int h, hipStream_t side, const float* in, float* out")),
    "hip_mas_10": ("", DEV.format("unsigned int* tickets")),
}


def sections(text: str) -> dict[str, list[list[str]]]:
    """{header: its blocks of indented lines, without colour tags}, examples included."""
    out, name, block = {}, "TOP", []
    for line in [*re.sub(r"<</?[a-z]+>>", "", text).split("\n"), ""]:
        if line.startswith("    "):
            block.append(line[4:])
            continue
        if block:
            out.setdefault(name, []).append(block)
            block = []
        if line.startswith("# "):
            name = line[2:].strip()
    return out


def is_code(block: list[str]) -> bool:
    """A code line ends in ; { or } , a table never does. A block with only an #include is in the headers anyway."""
    return any(re.sub(r"\s*//.*", "", x).endswith((";", "{", "}")) for x in block)


def unit(n: int, ctx, code: str, track: str) -> str:
    """One block in a namespace of its own, so that all of a track fit into one file."""
    head, sig = ctx or ("", "")
    top = [x for x in code.split("\n") if x.startswith("__constant__")]
    body = "\n".join(x for x in code.split("\n") if x not in top)
    head = "\n".join([head, *top]).strip().replace(CG, CG.split("\n")[1])
    if sig:
        extra = "int h_limits[4] = {0};\n" if "h_limits" in code else ""
        body = f"{sig} {{\n{extra}{body}\n}}"
    text = f"namespace b{n} {{\n{head}\n{body}\n}}"
    return text.replace("XStream_t", f"{track}Stream_t").replace("XEvent_t", f"{track}Event_t")


def snippets(texts: dict[str, str], hints: dict[str, str], track: str) -> tuple[list[tuple[str, str]], list[str]]:
    """([(where it stands, its text)], problems)"""
    out, bad, seen = [], [], set()
    for tier, text in texts.items():
        for name, blocks in sections(text).items():
            ref, code = f"{tier}#{name}", [b for b in blocks if is_code(b)]
            if not code:
                continue
            seen.add(ref)
            if len(CTX.get(ref, ())) != len(code):
                bad.append(f"[code] {ref} has {len(code)} blocks of code, CTX knows {len(CTX.get(ref, ()))}")
                continue
            for i, (block, ctx) in enumerate(zip(code, CTX[ref]), 1):
                mark = re.match(r"// (CUDA and HIP|CUDA|HIP)\b", block[0])
                if not mark:
                    bad.append(f"[code] {ref}, block {i} does not say CUDA or HIP")
                elif track.upper() in mark[1]:
                    out.append((f"{ref}, block {i}", unit(len(out), ctx, "\n".join(block), track)))
    bad += [f"[code] CTX has {r}, and no such section has code" for r in CTX if r not in seen]
    if track == "hip":
        for qid, hint in hints.items():
            code = "\n".join(re.findall(r"`([^`]*)`", hint))
            if qid not in HINTS or not code:
                bad.append(f"[hints] {qid}: no code in hint 3, or HINTS does not know it")
                continue
            out.append((f"{qid}, hint 3", unit(len(out), HINTS[qid], code, track)))
    return out, bad


def compile_all(parts: list[tuple[str, str]], track: str, backend, cache) -> list[str]:
    inc = "\n".join(f"#include <{h}>" for h in gate.HEADERS[track])
    inc += f"\n#include <{'hip/hip_' if track == 'hip' else ''}cooperative_groups.h>\n"
    flags = list(gate.FLAGS[track])

    def run(some: list[tuple[str, str]]) -> dict:
        return gate.run_compile(backend, cache, inc + gate.PRELUDE.get(track, "") + "\n" + "\n".join(x for _, x in some) + "\n", flags)

    def hunt(some: list[tuple[str, str]]) -> list[str]:
        got = run(some)
        if got["ok"]:
            return []
        if len(some) == 1:
            first = next((x for x in got["stderr"].splitlines() if "error" in x), got["stderr"][:200])
            return [f"[code] {some[0][0]} does not compile with {backend.cid}: {first.strip()}"]
        half = len(some) // 2
        return hunt(some[:half]) + hunt(some[half:])

    return hunt(parts)


def row(values, width: int = 1) -> str:
    return " ".join(str(v).rjust(width) for v in values)


def figures(texts: dict[str, str]) -> list[str]:
    """Each number that a lesson works out, worked out again."""
    want: list[tuple[str, str]] = []

    def says(tier: str, text: str) -> None:
        want.append((tier, text))
    # waves
    says("introductory", f"100 / 64 = {100 // 64}   rest {100 % 64}")
    says("introductory", f"100 / 32 = {100 // 32}   rest {100 % 32}")
    flat = 5 * 16 + 3
    says("introductory", f"5 * 16 + 3 = {flat}. On gfx942 that is wave {flat // 64}, lane {flat % 64}")
    says("introductory", f"(6 + 5) % 4 is {(6 + 5) % 4}, and 6 + 5 % 4 is {6 + 5 % 4}")
    says("introductory", f"gfx942 200 / 64 = {200 // 64} rest {200 % 64} 256 / 64 = {256 // 64} waves RDNA 200 / 32 = {200 // 32} rest {200 % 32} 256 / 32 = {256 // 32} waves")
    ids = (0, 63, 64, 127, 128)
    says("amateur", "threadIdx.x " + row(ids) + " wave " + row(i // 64 for i in ids) + " lane " + row(i % 64 for i in ids))
    says("amateur", f"gfx942 64 + {100 - 64} {-(-100 // 64)} waves RDNA 32 + 32 + 32 + {100 - 96} {-(-100 // 32)} waves")
    # masks
    on = {1, 2, 5}
    bits = row(int(i in on) for i in range(7, -1, -1))
    says("amateur", "lane 7 6 5 4 3 2 1 0 mask bit " + bits)
    says("amateur", "v < 0 ? " + row("ny"[i in on] for i in range(7, -1, -1)) + " mask bit " + bits)
    says("amateur", f"here it gives {len(on)}")
    mask = sum(1 << i for i in on)
    says("amateur", f"mask ...{mask >> 4:04b} {mask & 15:04b} 5 to the right ...{mask >> 5 >> 4:04b} {mask >> 5 & 15:04b}")
    # LDS
    says("intermediate", f"64 * 1024 = {64 * 1024} bytes")
    says("intermediate", f"65536 / 8 = {65536 // 8} doubles")
    says("intermediate", f"128 / 32 = {128 // 32} waves waves of 64 128 / 64 = {128 // 64} waves")
    # a shuffle down by 1, and the reduction: a dot for a lane that no longer matters
    v = [5, 8, 2, 9, None, None, None, 4]
    says("intermediate", "shuffled " + row(v[i + 1] for i in range(3)) + f" . ... {v[7]}")
    x, d, live = [1] * 8, 4, 8
    lines = ["start " + row(x)]
    while d:
        x = [a + (x[i + d] if i + d < 8 else a) for i, a in enumerate(x)]
        live = min(live, d)
        lines.append(f"down {d} " + row(x[i] if i < live else "." for i in range(8)))
        d //= 2
    says("intermediate", "lane 0 1 2 3 4 5 6 7 " + " ".join(lines))
    # single lanes, ranks, the leader
    says("experienced", "1 " + " ".join(f"{1:08b}") + " 1 << 3 " + " ".join(f"{1 << 3:08b}"))
    says("experienced", "__lanemask_lt " + " ".join(f"{(1 << 3) - 1:08b}") + " __lanemask_eq " + " ".join(f"{1 << 3:08b}") + " __lanemask_gt " + " ".join(f"{255 & ~((2 << 3) - 1):08b}"))
    chosen = (1, 4, 6)
    mask, lt = sum(1 << i for i in chosen), (1 << 4) - 1
    says("experienced", "the mask " + " ".join(f"{mask:08b}") + " below me " + " ".join(f"{lt:08b}") + " both, with & " + " ".join(f"{mask & lt:08b}"))
    rank = {i: bin(mask & ((1 << i) - 1)).count("1") for i in chosen}
    says("experienced", f"Lane 4 finds one, so its rank is {rank[4]}. Lane 1 has rank {rank[1]}, and lane 6 has rank {rank[6]}")
    low = (mask & -mask).bit_length()
    says("experienced", f"it gives {low}, and the leader is lane {low - 1}")
    # the butterfly, or and and
    says("experienced", f"1 ^ 4 is {1 ^ 4}, and 5 ^ 4 is {5 ^ 4} again")
    x, lines = [5, 1, 2, 4], ["start " + row([5, 1, 2, 4])]
    for d in (2, 1):
        x = [a + x[i ^ d] for i, a in enumerate(x)]
        lines.append(f"after d = {d} " + row(x))
    says("experienced", " ".join(lines))
    a, b = 0b0110, 0b0011
    says("experienced", f"a {' '.join(f'{a:04b}')} b {' '.join(f'{b:04b}')} a or b {' '.join(f'{a | b:04b}')} a and b {' '.join(f'{a & b:04b}')}")
    # one atomic, tiles, equal values, scans
    says("master", f"goes from 20 to {20 + len(chosen)} the places start at 20 " + " ".join(f"lane {i} rank {rank[i]} place {20 + rank[i]}" for i in chosen))
    says("master", "1 shifted by 3 " + " ".join(f"{1 << 3:08b}") + " minus 1 " + " ".join(f"{(1 << 3) - 1:08b}"))
    page = (4, 9, 7, 7, 9, 7)                       # lane 0 first
    says("master", "value " + row(reversed(page)) + "".join(f" {t} " + row(int(p == k) for p in reversed(page)) for t, k in (("lanes with 7 get", 7), ("lanes with 9 get", 9), ("the lane with 4", 4))))
    says("master", f"with 5, 1 and 2 get 5, {5 + 1} and {5 + 1 + 2}")
    x, lines = [1] * 8, ["start " + row([1] * 8)]
    for d in (1, 2, 4):
        x = [a + (x[i - d] if i >= d else 0) for i, a in enumerate(x)]
        lines.append(f"d = {d} " + row(x))
    says("master", " ".join(lines))
    run, total = [], 0
    for n in (3, 1, 4, 2):
        total += n
        run.append(total)
    says("master", "len 3 1 4 2 scan " + row(run) + " minus len " + row(r - n for r, n in zip(run, (3, 1, 4, 2))))
    says("master", f"3 * 48 * 48 * 4 = {3 * 48 * 48 * 4} bytes")
    plain = {t: re.sub(r"\s+", " ", re.sub(r"<</?[a-z]+>>", "", s)) for t, s in texts.items()}
    return [f"[figures] the {t} lesson does not say {re.sub(r' +', ' ', s)!r}" for t, s in want if re.sub(r"\s+", " ", s) not in plain[t]]


def selftest(texts: dict[str, str], hints: dict[str, str]) -> list[str]:
    """Offline: each rule is red on a broken copy."""
    def swapped(tier: str, old: str, new: str) -> dict[str, str]:
        if old not in texts[tier]:
            raise SystemExit(f"hip_lessons: the self-test wants {old!r} in the {tier} lesson")
        return {**texts, tier: texts[tier].replace(old, new, 1)}
    cases = [
        ("a table with a wrong count", figures(swapped("intermediate", "down 2    4 4", "down 2    4 2")), "[figures]"),
        ("a rank that is one off", figures(swapped("experienced", "its rank is 1", "its rank is 2")), "[figures]"),
        ("a block without its mark", snippets(swapped("introductory", "<<dim>>// CUDA and HIP<</dim>>", "<<dim>>// both<</dim>>"), hints, "hip")[1], "does not say CUDA or HIP"),
        ("a new block", snippets(swapped("master", "# ASKING A TILE", "# ASKING A TILE\n\n    int x = 1;\n"), hints, "hip")[1], "CTX knows"),
        ("a hint without code", snippets(texts, {**hints, "hip_intro_01": "No code."}, "hip")[1], "[hints] hip_intro_01"),
    ]
    return [f"[self-test] {name} was not found" for name, got, want in cases if not any(want in g for g in got)]


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    p.add_argument("--track", default="hip")
    p.add_argument("--godbolt", action="store_true")
    p.add_argument("--cache")
    p.add_argument("--offline", action="store_true", help="figures, marks and the self-test only")
    a = p.parse_args()
    tracks = a.track.split(",")
    if set(tracks) - {"hip", "cuda"}:
        p.error("--track takes hip and cuda")
    d = concept_check.CONTENT / "hip"
    texts = {t: (d / f"tier-{t}.md").read_text(encoding="utf-8") for t in TIERS}
    hints = {q["id"]: q["hints"][2] for q in concept_check.World().core if q["track"] == "hip"}
    errors, done = figures(texts), []
    for track in tracks:
        parts, bad = snippets(texts, hints, track)
        errors += bad
        if not a.offline:
            backend = gate.GodboltBackend(track) if a.godbolt else gate.LocalBackend(track)
            errors += compile_all(parts, track, backend, gate.Cache(a.cache))
            broken = [*parts[:1], ("a broken block", "namespace bad { __device__ int f() { return no_such_name; } }")]
            if not any("a broken block" in e for e in compile_all(broken, track, backend, gate.Cache(a.cache))):
                errors.append(f"[self-test] {track}: code with an unknown name was not found")
        done.append(f"{len(parts)} pieces of {track}")
    errors += selftest(texts, hints)
    for e in dict.fromkeys(errors):
        print(e)
    print(f"hip_lessons: {'RED, %d problems' % len(set(errors)) if errors else 'ok'}; {', '.join(done)}{' (not compiled)' if a.offline else ' compiled'}")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
