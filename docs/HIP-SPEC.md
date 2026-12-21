# Ghost Training Terminal v4.5.0: HIP specialization (build spec)

Status: lead-engineer spec for Sprint 3 (E4-1 .. E4-7 in `docs/AGILE-PLAN.md`), revised after two adversarial reviews (technical facts; plan fit), ready to execute. The sign-off list and the review log are at the end. It follows the shape of `docs/CPP-CUDA-SPEC.md`, and every rule of that spec still holds unless a row below changes it. Three implementers execute it in order:

1. **Phase A:** engine refactor (E4-1), `HipEngine` (E4-2) and plumbing (E4-3).
2. **Phase B:** content: the 50-question bank (E4-4) and the lessons (E4-5).
3. **Phase C:** gates, review and the v4.5.0 release (E4-6, E4-7).

Each phase ends at a checkpoint (section 8). Everything an implementer needs is inline or in the repo: the compile contexts, the reject reasons, the gate recipe and the Compiler Explorer results.

**Evidence levels used below**

- **[CE]:** compiled during design on Compiler Explorer `hipclang-rocm-100000` (ROCm 10.0.0 HIP-Clang, HIP 7.15.0). That is the same compiler release CI installs from AMD's apt repo (expected package `10.0.0-4`; the spike installed unpinned, so A4 pins the exact version from the spike's apt log, 7.8). Default flags: `-x hip --offload-arch=gfx942 -std=c++17 -fsyntax-only`. Every one of the 50 keys and its alternates, every accept and every reject was compiled this way in the gate's own translation-unit shape: see the appendix (A.1 has the exact recipe, A.2 the per-question result, A.6 the rejects).
- **[FACT hNN]:** a probe from the fact sheet `docs/HIP-FACTS.md` (committed with this spec). Its 50 probe sources are committed as `tests/hip_fixtures/hNN_*.hip`. Phase C turns them into gate self-test fixtures (section 7.1).
- **[HDR]:** read in the ROCm 10.0 headers (`ROCm/rocm-systems` tag `therock-10.0`), file and line in `docs/HIP-FACTS.md`.
- **Measured reject column:** every reject's `compiles` value was compiled singly in its question's ctx on Compiler Explorer in this revision (A.6), and independently by the facts review in a second TU shape. Phase C re-measures the whole column on the CI compiler (checkpoint C2), as v4.3 did.

**What was sent to Compiler Explorer.** Only text that is in this repository: the fixtures above, and for this spec the bank text of section 5 (keys, alternates, accepts, ctx), the `decl_types` checks printed beside each key in A.2, the gate prelude of A.1, the narrowing reject recorded in A.3, the four codegen-dependent rejects in A.5, every reject singly (A.6), and the superseded drafts listed in A.4, including the bank text the facts review sent in its own TU shape (A.4, second block). Requests were spaced at least 2.5 s apart and cached.

---

## 1. Decisions

Rows H1-H30 settle every open point from the audits (`engine_audit`, `plumbing_audit`) and the fact sheet. "D*n*" refers to `docs/CPP-CUDA-SPEC.md` section 1; "Q*n*" are the product questions of the plumbing audit. A row marked **default, PO to confirm** is what the implementers build unless the product owner changes it before Phase A ends.

### 1.1 Track, scope and content

| # | Decision | One-line rationale |
|---|---|---|
| H1 | Track id `hip` is **appended** to `TRACKS` (`[..., 'cpp', 'cuda', 'hip']`); label `HIP`, short `HIP`; `TRACK_META.hip = { label: 'HIP', short: 'HIP', engine: 'hip', scratch: false, kind: 'specialization', requires: { track: 'cuda', tier: 'intermediate' } }`. No alias (`hip` is already short). `TRACKS` stays append-only. | Appending keeps the GT1 bit order and the active-track byte of the first 300 questions (D1). |
| H2 | **50 questions, 10 per tier**, ids `hip_intro_01` .. `hip_mas_10`. `GATE_SIZE` stays global. | Same reason as D3. |
| H3 | **Unlock:** HIP opens once CUDA's current tier is past Intermediate, and is **sticky**: any completed HIP item keeps it open. This is exactly the existing generic `trackUnlocked` with H1's `requires`. Nothing new is stored. The chain (HIP needs CUDA, which needs C++) needs the lock texts fixed (section 3.1, item U). | Signed-off product rule; the generic function already implements it. |
| H4 | **Target:** ROCm 10.0 HIP-Clang, `--offload-arch=gfx942` (CDNA3, wave64), C++17. Runtime API of HIP 7.15. **No WMMA and no rocWMMA**; no matrix cores in any key, prompt or lesson exercise. No GPU execution anywhere (pattern-graded, like cuda). | Signed-off (D-C). gfx942 is the wave64 part that makes the 32-vs-64 porting lessons bite. |
| H5 | **HIP is taught as porting from CUDA.** Every lesson starts from the CUDA idiom, shown in a `// CUDA` block. HIP opens after CUDA Intermediate, but the CUDA track grades warps, streams, pinned memory, atomics and shuffles only at Experienced and Master (and ballots, `__activemask` and `__match_any_sync` nowhere), so where the learner has not been graded on the idiom yet the lesson explains it before porting it (section 6). **39 of 50 questions are HIP-specific** (floor 25): porting renames, wave64 vs wave32, 64-bit lane masks, LDS, hipify and error handling. The `hs` flag in section 5 marks them; `pattern_qa --track hip` fails if fewer than 25 are flagged (once the bank is complete, 7.2). | Signed-off floor is 25; 39 leaves margin (review moved `hip_mas_10` out: its answer is unchanged CUDA). |
| H6 | **No near-copy of a CUDA key.** Every bank line states its nearest CUDA item and why it differs. A mechanical check (section 7.4) maps each HIP key and alternate to CUDA spelling four ways (plain, warp32, check, lane32) and grades it against all 50 CUDA questions with the real `CudaEngine`: **0 accepts**. Masked-token similarity bars (7.4): whole snippet **at most 0.85 on the plain mapping** and **at most 0.90 on any mapping** (the draft's bars, kept), and, new, **statement level at most 0.90** (each HIP statement of 6 or more tokens against each statement of every CUDA key and alternate). The statement bar was set before its first run; the 6-token floor was added after it, when the only statements over the bar were `__syncthreads();` and `hipStream_t s;`. Every kept item must also sit at least **0.05 under** each bar. Measured on the final bank: 0 engine accepts; whole-snippet plain maximum 0.75 (`hip_intro_01` vs `cuda_ama_09`), any-mapping maximum 0.80 (`hip_int_09` vs `cuda_mas_09`, warp32), statement-level maximum 0.83 (`hip_ama_04` vs `cuda_ama_09`, lane32: `cudaMallocManaged(&counts, n * sizeof(int));` against `cudaMallocManaged(&data, n * sizeof(float));`). History, all in A.4: the draft's maxima sat on or over these levels and those items were replaced: `hip_intro_03` (0.85 plain), `hip_int_03` (0.88, warp32), `hip_exp_09` (0.86, warp32), `hip_mas_04` (the same halving loop as `cuda_mas_01`, though it scored only 0.68), `hip_intro_04` (1.00 at statement level, measured: `int lane_in_wave = threadIdx.x % warpSize;` is `cuda_exp_01`'s first statement under the warp32 mapping). | Signed-off. The masked-similarity figure catches same-shape answers with renamed variables, which the engine check cannot; the statement level catches a key that is one statement of a longer CUDA key. |
| H7 | Achievements: `full_clear` **keeps its id**, is pinned to the six original tracks (`ShareCode.LEGACY_6`) and is relabelled **"All 300 (six)"**. New **`full_clear7`** "All 350" (derive over the explicit list `LEGACY_6.concat(['hip'])`, never over `TRACKS`), seen key `all:full7`. New **`hip_unlocked`** (label **"Porter"**) and **`hip_closed`** ("HIP closed"). Ids and labels: **default, PO to confirm (Q4)**. | Signed-off; pinning to explicit lists stops an eighth track from moving the awards again. |
| H8 | `all:full` keeps its v4.3/v4.4 meaning, "the six original tracks closed". `reconcile` writes `all:full` when every `LEGACY_6` track is closed and `all:full7` when all seven are. The FULL CLEARANCE ceremony is gated on `all:full7`. | A device that already holds `all:full` must still see the seven-track ceremony (plumbing audit 5.2). |
| H9 | Share codes: add **`LEGACY_6`** beside `LEGACY_4`. Body lengths: 200 questions = **47** characters, 300 = **64**, 350 = **72** (`byteLength(n) = 6 + ceil(n/8) + 4`, base64url, no padding). The decoder picks the table by body length, and when two tables share a length (a bank of 301-304 questions is also 64 characters) it keeps the tables whose question count and set tag match the header's `n` field (bytes 4-5, covered by the CRC) and tag, and among identical lists takes the current one (C1); `legacy` becomes `'v4.2' \| 'v4.3' \| false` plus the table's `tracks`. The encoder writes only the 72-character form. | Signed-off; the three lengths are distinct, so D18's mechanism extends without a version byte. |
| H10 | The progress mirror covers HIP: `MIRROR_TRACKS = ['cpp', 'cuda', 'hip']`. v4.5 `save()` writes a writer marker **`tracks: TRACKS.slice()`** (name: **default, PO to confirm, Q2**). For a track the writer did not know (absent from its `tracks`, or no `tracks` at all and not in `LEGACY_6`), mirrored qids are put back only when ledger lineage holds. | The v4.4 writer carries a stale `hip` key and drops `hip_*` ledger items (plumbing audit section 7); a missing-key rule cannot see that. |
| H11 | Invariants: `STATE_VERSION` stays **4**; no build dependencies; still **one** hashed inline script; the new bank sits in the template between `/* HIP_QUESTIONS_BEGIN */` and `/* HIP_QUESTIONS_END */` as pure JSON (D7). | Signed-off. |
| H12 | Mission map: **option A** (`MAP_BANDS = [TRACKS.slice(0,3), TRACKS.slice(3,6), TRACKS.slice(6)]`, a one-track third band at `--map-cols: 3`) with per-row column clamping in `_mapKey`. **Default, PO to confirm (Q1).** | Least churn: bands 1 and 2 and their pins stay valid. |
| H13 | Upgraders already past CUDA Intermediate get `hip:unlocked` and `hip_unlocked` silently from `reconcile`, as CUDA did in v4.3, **plus** one boot-banner line `New in v4.5: HIP track open (type start hip).`, shown once (seen key `hip:announced`, added to `PROMO_SEEN_RE`). **Default, PO to confirm (Q3).** | Otherwise a returning learner never learns the track exists. |
| H14 | Daily grid locked label in the 210 px rail: **`HIP ⊘`** when the cell is narrower than the measured width of `HIP LOCKED`; `HIP LOCKED` otherwise. **Default, PO to confirm (Q5).** | `HIP LOCKED` is about 66 px against a 59-62 px cell at 901-1200 px (estimate). |
| H15 | Start bar: keep long labels down to 901 px if the 900/901/1024 layout tests show one row; otherwise raise the `#start-bar` short-label breakpoint to 1100 px. **Default, PO to confirm (Q6):** measure first. | Seven long labels need about 810 px (estimate); the CI runner renders wider than Windows. |

### 1.2 Grading: CUDA rules that change in HIP

| # | Decision | One-line rationale |
|---|---|---|
| H16 | **`hipLaunchKernelGGL` ≡ `<<<>>>`, with arguments split as the preprocessor splits them.** New pass **H-P1** (section 2.4) rewrites the statement `hipLaunchKernelGGL(k, G, B, S, St, args...);` into the launch node `k<<<G, B, S, St>>>(args...);` right after P2 and before P9. It strips `HIP_KERNEL_NAME(...)` and one pair of parentheses around the kernel. It needs at least 5 arguments and statement position; otherwise detectors H-D3/H-D4 fire. **After parsing and before any pass or match**, the pre-grade check H-D5 splits every `hipLaunchKernelGGL(...)` and `HIP_SYMBOL(...)` argument list on raw tokens the way the preprocessor does (a comma separates arguments unless it is inside parentheses; `<>`, `{}` and `[]` do not protect it). If that count differs from the parser's argument count, the answer cannot compile: it is rejected outright, and H-P1/H-P2 never rewrite it. C2 then drops `0, 0`. A question that **teaches** the macro lists `"hipLaunchKernelGGL"` in `required` (raw text), so chevrons get `missing hipLaunchKernelGGL` there; everywhere else both spellings grade alike. | The macro is two-level: `#define hipLaunchKernelGGL(kernelName, ...) hipLaunchKernelGGLInternal((kernelName), __VA_ARGS__)` and `#define hipLaunchKernelGGLInternal(kernelName, numBlocks, numThreads, memPerBlock, streamId, ...) do { kernelName<<<(numBlocks), (numThreads), (memPerBlock), (streamId)>>>(__VA_ARGS__); } while (0)` [HDR amd_hip_runtime.h:221-226, FACT h18]. Macro arguments split at every comma not inside parentheses ([cpp.replace]/11), so a bare `fill<float, 4>` is two arguments and does not compile (h20), while the engine's parser reads it as one: without H-D5, H-P1 would turn a non-compiling answer into the key. Running H-P1 before P9 keeps P9's "written names" identical to the chevron form (engine audit 8.4). |
| H17 | **`HIP_SYMBOL(x)` folds to `x`** (H-P2, in `_profileExpr`'s call branch, only when `HIP_SYMBOL` is not declared in ctx and the call has exactly one preprocessor argument; any other count is H-D5's pre-grade reject). Wrong spellings that compile and copy the wrong thing (`HIP_SYMBOL(&eps)`, `"eps"`) do not match the key after the fold and are red-team cases (7.7). | `#define HIP_SYMBOL(X) X` [HDR amd_hip_runtime.h:167]; the template `hipMemcpyToSymbol` takes the variable [FACT h25]. |
| H18 | **64-bit mask detector (H-D6) is a hard error**, matching the header's `static_assert(std::is_integral<MaskT>::value && sizeof(MaskT) == 8)`. It fires on the first argument of every `*_sync` intrinsic (`__shfl*_sync`, `__ballot_sync`, `__any_sync`, `__all_sync`, `__match_any_sync`, `__match_all_sync`, `__reduce_*_sync`, `__syncwarp` with an argument) when the argument's type is known and is not an 8-byte integer: `0xffffffff`, `0xffffffffu`, `-1`, `~0`, `~0u`, an `unsigned`/`int` variable. | [FACT h10, h11, h14, h16]: all fail on gfx942 **and** gfx1100 (wave32). |
| H19 | **Mask-literal family (H-P3):** in mask position only, an integral constant expression whose type is an **8-byte unsigned integer** and whose value is 2^64-1 prints as `~0ull`: `~0ull` with any suffix case and order (`ull`, `ULL`, `llu`, `LLU`), `0xffffffffffffffff` with any suffix or none, `UINT64_MAX`, `ULLONG_MAX` (the gate adds `<climits>`, H29), `(unsigned long long)-1`, `uint64_t(-1)`, `~uint64_t{0}` and `~uint64_t(0)`. **Not in the family**, each with its own message (2.5): `__activemask()` (differs when lanes are inactive; plain mismatch); `~0ul` and other `unsigned long` masks (4 bytes on Windows HIP, LLP64: H-D6c); signed all-ones 8-byte values such as `~0ll` and `-1ll` (they compile, but the header text does not show how a signed mask is converted, so they are a policy reject "write the mask unsigned", H-D6c, listed in `redteam_baseline.json`); an 8-byte constant that is not all ones, such as `0xffffffffull`, where the key's mask is the full mask (H-D6b, "sets lanes 0-31 only"). | Every family member is an unsigned 8-byte integer of value 2^64-1 on every HIP host model (a hex literal takes the first type that holds it; `uint64_t` is 8 bytes everywhere), and the intrinsics only read the value. |
| H20 | **warpSize policy (H-D9..H-D12):** in graded device code the wave width is written `warpSize`. (a) A literal `32` or `64` (or `16`, `31`, `63` derived from them) where the key's expression mentions `warpSize` is a **policy reject**, "hard-coded wave size" (it compiles). (b) `warpSize` in a constant expression (`constexpr`, array bound, template argument) does not compile [FACT h02, h03]. (c) `auto x = warpSize;` deduces the anonymous struct, not `int` [FACT h05]: reject. The engine models this with a type of its own: `GLOBAL_VARS.warpSize = '__hip_warpsize_t'`, which any arithmetic operator converts to `int`, so D14's type check (step 10) rejects `auto w = warpSize;` during matching and H-D10 only supplies the message; `auto half = warpSize / 2;` stays `int`. (d) In host code the wave size is the properties member `prop.warpSize` (`hip_exp_10`): the same literals there are the same policy reject, and H-D12 has a host text (Sprint 3 B2 fix round); `warpSize` in host code fails host code generation [FACT h04, h04c; A.5]: reject, with the host-side spellings in the message. **Exception:** a compile-time tile size (`cg::tiled_partition<64>`, `cg::thread_block_tile<64>`, hip_mas_03/04) must be a constant, so there the prompt states the gfx942 wavefront width and the key writes 64; H-D12 does not fire because the key's subtree has no `warpSize`. | gfx942 is wave64 and RDNA is wave32; a learner who writes either number is right on one family only. |
| H21 | **Shuffle width default is `warpSize`.** HIP's `CUDA_DEFAULT_ARGS` lists width `{3:'warpSize'}` for the `__shfl*_sync` calls and `{2:'warpSize'}` for the maskless `__shfl*`. So an explicit `warpSize` width is the default (accepted by C13), and an explicit `32` or `64` width is not (H20a). | [HDR amd_warp_sync_functions.h:276-296; amd_warp_functions.h]. This flips CUDA's C13, where the default is the literal 32. |
| H22 | **Narrowing is a hard error.** `HipEngine.NARROW_TAIL = 'that does not compile (HIP-Clang rejects narrowing in braces)'`. | [CE A.3]: `int lane_in_wave{threadIdx.x % warpSize};` fails; [FACT h38]. nvcc only warned (#2361-D). |
| H23 | **Lane-mask truncation (H-D7) and 32-bit shifts (H-D8).** A 64-bit lane-mask value (`__ballot`, `__ballot_sync`, `__activemask`, `__lanemask_lt/gt/eq`, `__match_any_sync`, or a variable of `unsigned long long` holding one) stored in a 32-bit integer, or passed to `__popc`/`__ffs`, is rejected; so is any value passed to `__popc`/`__ffs` whose type is 8 bytes on LP64 and LLP64 alike, such as `hip_mas_01`'s mask parameter `active` (the engine cannot see that a parameter holds a mask, and the flag below rejects every such call; `long` / `unsigned long` are 4 bytes on LLP64 and are left to the structural message; Sprint 3 B3 fix round): "keeps lanes 0-31 only". The gate adds `-Werror=shorten-64-to-32`, which makes these compile errors [FACT h13s], while the clean probes still pass [FACT h09s, h17s, h24s, h35s]. A `1 << lane` / `1u << lane` whose result reaches a 64-bit mask is a policy reject (it compiles; shifting by 32 or more is undefined); `1ul << lane` gets H-D8's LLP64 text (8 bytes on Linux, 4 on Windows HIP). The porting guide's own 64-bit spellings `uint64_t{1} << lane` and `1llu << lane` are alternates of `hip_exp_03`, and so are the cast spellings of the same value and width: `uint64_t(1)`, `static_cast<uint64_t>(1)`, `static_cast<unsigned long long>(1)`, `(uint64_t)1` and `(unsigned long long)1` (Sprint 3 B2 fix round). | The two most common silent wave64 bugs (fact sheet W1, W2, W7). |
| H24 | **`hipError_t` capture:** C7 is unchanged in shape with `API_ERROR_TYPE = 'hipError_t'` (one-directional; `auto err = hipX(...)` deduces `hipError_t`). `hipError_t` is `[[nodiscard]]` (C++17) [HDR hip_runtime_api.h:277, 289], so a bare discarded call **warns** only; the gate compiles keys and alternates with `-Werror=unused-value`, so no key can discard a status [FACT h22, h23, h23b]. A question whose prompt asks to discard on purpose lists `"void"` in `required` (hip_intro_05). | `-Werror=unused-result` does not catch it; `-Werror=unused-value` does (measured). |
| H25 | **`HIP_CHECK`:** C6 strips the closed HIP macro set `HIP_CHECK`, `CHECK_HIP`, `hipCheck`, `HIPCHECK`, `checkHipErrors`, `gpuErrchk` around a `hip*` call, and `(void)hipX(...)` → `hipX(...)`. The page never defines the macro. The gate's HIP prelude defines `HIP_CHECK` exactly as the cheatsheet prints it (A.1). A prompt that says "wrapped in HIP_CHECK" lists `"HIP_CHECK"` in `required`. A learner `#define HIP_CHECK` gets `_ppCheck`'s "leave the macro definition out" message. | AMD's documented macros are flawed (fact sheet section 4); one definition in one place. |
| H26 | **CUDA policy rejects that carry over** (CPP-CUDA-SPEC v4.4 policy table): `nullptr` vs `NULL`/`0`; `printf` vs `cout`; C cast vs named cast (**amended at C4:** HipEngine drops either form where the cast changes nothing, H-P4; the policy stays for a cast that converts); `i <= n - 1` vs `i < n`; `(n - 1) / B + 1` vs ceil-div; an explicit `hipMemcpyDefault` vs an explicit kind; `/= 2` vs `>>= 1` (only via `structure_alts`; `hip_int_10` lists `bytes >>= 1`); `__shfl_down` vs `__shfl_down_sync` (different functions in HIP too). **Do not carry over:** the explicit-`warpSize`-width reject (`cuda_mas_09.a4`, H21), and `warpSize` vs `32` "only through alts" (H20 makes `32` a reject, not an alternative). | Policies that rest on C++ semantics stay; the two that rested on nvcc's `#define warpSize 32` invert. |
| H27 | **No graded answer is a preprocessor line.** P1 drops preprocessor tokens, so `#if __AMDGCN_WAVEFRONT_SIZE == 64` cannot be graded. Platform macros (`__HIP_PLATFORM_AMD__`, `__gfx942__`, `__GFX9__`) and why `__AMDGCN_WAVEFRONT_SIZE` is gone are lesson text only. Detector H-D2 still names `__AMDGCN_WAVEFRONT_SIZE` if it appears in an answer. | The macro was deprecated in ROCm 6.4 and removed in ROCm 7.2 (release notes; LLVM PR #164217); in 10.0 it is undefined and `#if` treats it as 0 [FACT h08, h08b, h08c]. |
| H28 | **CUDA names in a HIP answer (H-D1)** are rejected before parsing. Three closed tables decide the message [HDR hip_runtime_api.h, therock-10.0]: **`HIP_PREFIX_SWAPS`** (the `hip` swap exists and is current, including `cudaHostAlloc` → `hipHostAlloc` and `cudaFreeHost` → `hipFreeHost`): the message names the swap; **`HIP_DEPRECATED_SWAPS`** (`cudaMallocHost`, `cudaErrorMemoryAllocation`, `cudaErrorInvalidResourceHandle`: the swap compiles but is deprecated): "the HIP spelling `hipX` is deprecated: see the porting table (type `cheatsheet`)"; **`HIP_RENAMED`** (no swap exists: `cudaDeviceProp`, `cudaDevAttr*`): "HIP renames it: see the porting table". The deprecated `hip*` aliases themselves (`hipMallocHost`, `hipErrorMemoryAllocation`, `hipErrorInvalidResourceHandle`) get H-D1b on mismatch. | Never leaks a key token that is not a plain swap. Five of the draft's seven "renamed" names have a compiling swap (facts review M2); clang itself suggests `hipErrorMemoryAllocation` for `cudaErrorMemoryAllocation`. |
| H29 | **Gate flags** (`tests/cpp_compile_gate.py --track hip`): `-x hip --offload-arch=gfx942 -std=c++17 -fsyntax-only -Werror=return-type -Werror=shorten-64-to-32 -fno-color-diagnostics`; keys and alternates also `-Werror=unused-value`. Two extra CI passes compile every key with `--cuda-device-only -S -o /dev/null` and `--cuda-host-only -S -o /dev/null`, because `-fsyntax-only` misses host `warpSize` and LDS over 64 KiB [FACT h04, h32]. The backend charges LDS only for arrays a kernel uses, so a declared-but-unused over-budget array compiles even in the device pass (A.5): the bank's LDS rejects are policy rejects caught by H-D13, not by the gate. Headers: `HEADERS_CPP` minus `immintrin.h`, plus `hip/hip_runtime.h` first, `hip/hip_fp16.h`, `cstdlib`, `cstdint`, `climits` (for `ULLONG_MAX`, H19). | Each flag is backed by a measured probe; immintrin has no meaning in a device pass. |
| H30 | `--rocm-path` is a **local-backend-only** flag (`LocalBackend.compile` appends `--rocm-path=$ROCM_PATH`, default `/opt/rocm/core-10.0`). `FLAGS['hip']`, the printed flags line and the Compiler Explorer request stay backend-neutral. CE id `hipclang-rocm-100000`, **language id `cuda`**: `GODBOLT_IDS['hip'] = ('cuda', 'hipclang-rocm-100000')` (verified on 2026-12-14: `/api/compilers?fields=id,lang` lists it under `cuda`, and `/api/compilers/hip` is empty, so the audit's guess `hip` would make `version()` raise). `GodboltBackend.SPACING` becomes 2.0 s for every track. | CE has its own ROCm at `/opt/compiler-explorer/libs/rocm/10.0.0`. |
| H31 | **Array-bound answers.** `HipEngine` folds an array bound built from integer literals with `*`, `+`, `-`, exact `/`, and `sizeof(T)` for a scalar `T` of known size (`char` 1, `short` 2, `int`/`unsigned`/`float` 4, `long long`/`double`/`size_t` 8; `long` is not folded, LLP64), so `65536 / sizeof(float)` and `65536 / 4` equal `16384`. When only an array bound differs from the key's type, detector 7's message never prints the key's type: it says "the array bound of `lds` is not the size the prompt asks for" (or H-D9's text when the answer reads `warpSize` in a constant expression, 2.5). **C4:** the fold also reads `u` / `ll` suffixes, `%`, `<<`, `>>` and truncating `/` with C++'s types and conversions, and only when LP64 and LLP64 give the same value, so `(256 + 31) / 32` and `65536u / sizeof(float)` are sizes. A bound with a named constant is not folded, and the message says "write the array bound of `lds` from numbers: the grader does not work out a named constant" instead of calling the size wrong. | `hip_int_01`'s hint leads to `65536 / sizeof(float)`, which the inherited engine rejected, and the inherited message printed `float[16384]`, revealing the key (facts review M5). HipEngine-only overrides (E4-1 adds the hooks with today's behaviour), so cpp and cuda do not move. |


---

## 2. Engine

Line numbers are `src/index.template.html` ("T") at `8b47c90` (v4.4.0). Each site is also named, so it can be found by search after earlier edits move it.

### 2.1 E4-1: refactor CudaEngine literals into statics (zero diff)

E4-1 contains **no HIP code**. It moves every CUDA literal that sits in a method body into a static, assigned the same value, so that `HipEngine` can later replace tables instead of methods.

**Principles**

1. Keep every existing static, field and method name: `CUDA_ALLOC`, `CUDA_CHECK_MACROS`, `CUDA_DEFAULT_ARGS`, `CUDA_BYVALUE`, `CUDA_ATOMICS*`, `CUDA_LAUNCH`, `CUDA_SPECIFIERS`, `spec.cuda`, `info.cuda`, `keyInfo.cuda`, `_cudaName`, `_isCudaCall`. Read `CUDA_*` as "the CUDA-dialect family (CUDA and HIP)"; the comment block above `CudaEngine`'s statics says so.
2. Add statics only for literals that are inline today, with today's values.
3. Methods read the new statics through `this` / `E` (the extraction contract, CPP-CUDA-SPEC 2.1).
4. Do not reorder any Set or Object literal.

**New statics** (all on `CudaEngine` except `VENDOR_NS`):

| Static | CUDA value (= today) | Replaces (T line, method) |
|---|---|---|
| `API_CALL_RE` | `/^cuda[A-Z]\w*$/` | 21711 `_byValueCall`, 21798 `_isCudaCall`, 21950 C15, 22456 `FUNC_TYPE_PATTERNS` |
| `SHFL_SYNC_RE` | `/^__shfl\w*_sync$/` | 21711, 22456 |
| `NOT_STD_RE` | the first regex of 21721, verbatim | 21720-21723 `_cudaName` |
| `VECTOR_TYPE_RE` | the second regex of 21722, verbatim | 21722 |
| `API_ERROR_TYPE` | `'cudaError_t'` | 22150 `_pass_C7`, the `FUNC_TYPE_PATTERNS` build |
| `API_COPY_CALLS` | `new Set(['cudaMemcpy', 'cudaMemcpyAsync'])` | 22288 `_collectInfo` |
| `API_COPY_H2D` / `API_COPY_D2H` | `'cudaMemcpyHostToDevice'` / `'cudaMemcpyDeviceToHost'` | 22385-22386 detector 18 |
| `ALLOC_WHAT` | the 22358-22359 map, verbatim | 22353-22361 `_rawNewMsg` (read with `hasOwnProperty`) |
| `HAS_WMMA` | `true` | gates 21738-21752 (WMMA branch of `_bareStd`), 21764 and 21781 (C14 in P1/P2), 21944 (C14 in `_profileExpr`), 21962 (C16) |
| `VENDOR_NS` (on **CppEngine**, inherited) | `'nvcuda'` | 18483 `_scanUsing`, 19338 `_canon`, 19370 P1, 19376-19388 P2, 20950 `_usingAtMember`, and the nvcuda regexes in C14. Build the regexes once (`_vendorNsRe()`), `null`-short-circuit. |
| `BOUND_FOLD_SIZEOF` / `BOUND_MSG_HIDES_KEY` (on **CppEngine**, inherited) | `false` / `false` | the array-bound fold used for `16 * 1024` and detector 7's bound branch (T:19925-19943, `'the array bound of ... must be the number itself'`): with `false` both behave exactly as today. `HipEngine` sets both `true` (H31). |
| (no static) WMMA literals | unchanged | `_bareStd`'s WMMA branch (T:21738 `/^(::)?nvcuda$/`, 21742 `/^(::)?nvcuda::wmma$/`, 21752 the `nvcuda::wmma` message), `{ id: 'wmma' }` (T:21788, 21946) and C16 (T:21962-21968, `'fill_fragment'` and its regex) stay in the method bodies behind `HAS_WMMA`. Each such region is wrapped in `/* WMMA */ ... /* END_WMMA */` comments, which change no behaviour and which the literal lint (item 4) strips before it searches. |

`FUNC_TYPE_PATTERNS` is rewritten as `CppEngine.FUNC_TYPE_PATTERNS.concat([[CudaEngine.API_CALL_RE, CudaEngine.API_ERROR_TYPE], [CudaEngine.SHFL_SYNC_RE, '#1']])`, assigned after those statics: same regexes, same order. About 25 method lines change, about 15 static lines are added, no data changes.

**Pre-existing false accept, separate commit (E4-1b).** P1 drops `using namespace nvcuda;` in **every** engine (T:19369-19370), so `CppEngine.grade('using namespace nvcuda;\n' + key, cpp_intro_01)` is `{ok:true}` although g++ rejects the line. After E4-1 is merged and proved, a second commit sets `CppEngine.VENDOR_NS = null` and `CudaEngine.VENDOR_NS = 'nvcuda'`, adds the case to `tests/redteam_cpp.json` as a reject, and records the one expected difference class in the harness (every changed record contains `nvcuda` and is a cpp record). `HipEngine.VENDOR_NS = null`.

**Zero-diff proof plan** (all four are E4-1 acceptance; the plan's "pattern_qa, corpus, gate output, red-team identical" is too weak because pattern_qa prints timings, qa rejects match `expect_msg` as a substring, red-team prints counts and the compile gate never loads the engine):

1. **Differential harness `tests/engine_diff.mjs`** (kept in the repo; acceptance for the E4-1 and E4-1b PRs and for Checkpoint A, not part of the permanent `test` job). It loads the old engines from `git show 8b47c90:src/index.template.html` (written to a temp file, then `loadPatternEngines(oldTpl)`) and the new ones from the working tree, in one process, and asserts `src/grade-helpers.js` is unchanged since 8b47c90. Questions come from the new template; the harness asserts the cpp and cuda question JSON is byte-identical in both templates. For every input it records `grade(code, q)`, `canonicalForm(code, q)`, `canonicalSource(code, q)` and `await new E().preview(code, q)` stdout, catching throws as `{throw: e.name}`. Inputs per track (cpp, cuda): every `structure`, `structure_alts`, qa accept and qa reject; every `tests/cpp_variants.mjs` case; every red-team case (713 cpp, 651 cuda); 5000 seeded token mutants (pattern_qa's delete/swap/duplicate ops, fixed seed); each structure and accept graded against every other question of the track; every qa accept and reject graded once per pass id with `opts.off = [id]`. It writes sorted JSON lines plus a sha256 and exits 1 on the first differing record, printing both. About 30-40k grade calls per track, 1-2 minutes. **Where it runs:** a separate CI job `engine-diff` with `actions/checkout@v4` `fetch-depth: 0` (the default shallow checkout has no `8b47c90`), on pull requests that touch `src/index.template.html`, `src/grade-helpers.js` or `tests/engine_diff.mjs`; it is off the critical-path `test` job (AGILE-PLAN §6). **Expected differences:** `tests/engine_diff_expected.json`, a list of `{"track": "cpp"|"cuda", "input_sha": <sha256 of the input text and qid>, "before": <old record>, "after": <new record>}`; the harness fails on any differing record not listed and on any listed record that no longer differs. E4-1 ships it empty; E4-1b adds exactly its `nvcuda` records. **Retirement:** at C6 the `engine-diff` job is removed and the harness is re-baselined on the `v4.5.0` tag (`--base v4.5.0`), kept as a manual tool for the next engine refactor.
2. **Sanity mutation (required in the PR):** show the harness goes red on a one-character engine change, for example `'cudaMemcpyAsync'` → `'cudaMemcpyAsynx'` in `API_COPY_CALLS`, and on `__shfl_sync: {3:'32'}` → `'64'`.
3. **Rename-isomorphism test (completeness).** In the harness, `class Renamed extends CudaEngine` maps every CUDA-API static through `f`: `^cuda(?=[A-Z])` → `hip`, `CUDA` → `HIP`, `Cuda` → `Hip` (device names, `gpuErrchk` and `HAS_WMMA` untouched); derived tables are rebuilt from `CppEngine` with renamed names. Each CUDA input has its identifier tokens (lexer `t === 'id'` only, never strings) and its question's `ctx`, `decl_types` and `structure*` renamed the same way, and is graded by `Renamed`: the verdict must equal `CudaEngine`'s on the original, and the detail must equal `f(detail)`. Any `cuda` literal left in a method body shows up as a difference. Runs in the permanent `test` job beside pattern_qa (about 2 s), with the literal lint; it does not need git history.
4. **Literal lint** (in pattern_qa's data lint). The text between `  class CudaEngine extends CppEngine {` and `  CudaEngine.LANG =`, with comments and every `/* WMMA */ ... /* END_WMMA */` region stripped, must not match `/\bcuda[A-Z]|cudaError_t|cudaMemcpy|nvcuda|'wmma'|fill_fragment/` (allowed: the method names `_cudaName`, `_isCudaCall` and `.cuda` field reads). The same lint on the HipEngine block forbids `/\bcuda/` except in `HIP_PREFIX_SWAPS`, `HIP_DEPRECATED_SWAPS` and `HIP_RENAMED` (the H-D1 tables, which name CUDA spellings on purpose) and in `.cuda` field reads (`info.cuda`, `keyInfo.cuda`, `spec.cuda`, which H-P1 and the H detectors read).

Also run, old vs new, with full-stdout comparison: `node tests/pattern_qa.mjs --track cpp,cuda --verbose` (normalised with `sed -E 's/[0-9]+ ms each/N ms each/'`), `node tests/redteam.mjs --verbose`, the cpp/cuda sections of `node tests/answer_leak.mjs`, and `python3 tests/cpp_compile_gate.py --track cpp|cuda --dry-run -v` (this one only proves the bank and the cpp/cuda TUs did not move; add a check that `sha256(build_tu(...))` of every cpp/cuda batch is unchanged once the hip gate edits land).

### 2.2 E4-2: `class HipEngine extends CudaEngine`

**Placement and extraction.** `  class HipEngine extends CudaEngine {` goes right after `/* END_CUDA_ENGINE */` and before `class TerminalApp`; its statics block ends with `/* END_HIP_ENGINE */`. It references only `truncate` and its own statics through `this` / `super`. `tests/lib/template_extract.mjs` `loadPatternEngines` also slices `HipEngine`, **optionally** (returns `undefined` when `  class HipEngine` is absent, so the harness can load 8b47c90).

**Statics.** Tables built from `CudaEngine` by class name are **rebuilt from `CppEngine`** (the engine audit's finding 2: inheriting them would leak CUDA names).

| Static | HIP value |
|---|---|
| `LANG` | `'HIP'` (preview text "(no execution: HIP is graded by pattern match)", "HIP requires a pattern assertion.") |
| `NARROW_TAIL` | `'that does not compile (HIP-Clang rejects narrowing in braces)'` (H22) |
| `HAS_WMMA` / `VENDOR_NS` | `false` / `null` |
| `API_CALL_RE` | `/^hip[A-Z]\w*$/` |
| `SHFL_SYNC_RE`, `VECTOR_TYPE_RE` | inherited |
| `NOT_STD_RE` | CUDA's regex minus `cuda[A-Z]\w*`, `nvcuda`, `wmma`, plus `hip[A-Z]\w*`, `HIP_\w+`, `__\w+` (already present) |
| `API_ERROR_TYPE` | `'hipError_t'` |
| `API_COPY_CALLS` / `API_COPY_H2D` / `API_COPY_D2H` | `new Set(['hipMemcpy', 'hipMemcpyAsync'])` / `'hipMemcpyHostToDevice'` / `'hipMemcpyDeviceToHost'` |
| `ALLOC_WHAT` | `{hipMalloc: 'device memory', hipHostMalloc: 'pinned host memory', hipHostAlloc: 'pinned host memory', hipMallocHost: 'pinned host memory', hipMallocManaged: 'managed memory', hipMallocPitch: 'pitched device memory'}` |
| `CUDA_ALLOC` | `new Set(['hipMalloc', 'hipMallocManaged', 'hipHostMalloc', 'hipHostAlloc', 'hipMallocHost', 'hipMallocPitch'])` (C4 drops the cast; `hipMallocHost` is deprecated but compiles [FACT h29]) |
| `CUDA_CHECK_MACROS` | `new Set(['HIP_CHECK', 'CHECK_HIP', 'hipCheck', 'HIPCHECK', 'checkHipErrors', 'gpuErrchk'])` (H25) |
| `HANDLE_TYPES` | `new Set(['hipStream_t', 'hipEvent_t'])` |
| `GLOBAL_VARS` | `CppEngine.GLOBAL_VARS` + `warpSize: '__hip_warpsize_t'` (H20c: a type of its own that any arithmetic operator converts to `int`; `disp()` prints it as "the warpSize object", so `auto w = warpSize;` fails D14 in step 10 with H-D10's wording), `hipSuccess: 'hipError_t'`, `hipErrorOutOfMemory`, `hipErrorInvalidValue`, `hipErrorInvalidHandle`, `hipErrorNotReady`, and the deprecated aliases `hipErrorMemoryAllocation`, `hipErrorInvalidResourceHandle`: `'hipError_t'` (they compile, H-D1b names them), the five `hipMemcpy*` kinds: `'hipMemcpyKind'`, `hipStreamNonBlocking`, `hipStreamDefault`, `hipHostMallocDefault`, `hipHostMallocMapped`, `hipHostMallocPortable`, `hipHostAllocMapped`, `hipMemAttachGlobal: 'unsigned int'`, the `hipDeviceAttribute*` used by the bank and lessons: `'hipDeviceAttribute_t'` |
| `KNOWN_TYPES` | `CppEngine.KNOWN_TYPES` + `dim3 uint3 __half half __half2 float2 float4 int2 int4 hipError_t hipStream_t hipEvent_t hipMemcpyKind hipDeviceProp_t hipDeviceAttribute_t`. **No WMMA names.** |
| `KNOWN_TEMPLATES` | `CppEngine.KNOWN_TEMPLATES` + `thread_block_tile`, `tiled_partition` |
| cooperative groups | ctx introduces `namespace cg = cooperative_groups;` (`hip_mas_03`/`hip_mas_04` prelude); the engine resolves `cg::` through ctx's namespace alias. `FUNC_TYPES`: `this_thread_block: 'thread_block'`, `tiled_partition<N>(parent)`: `'thread_block_tile<N, P>'` (template argument copied; `P` is the argument's type, cv and reference dropped; unknown when the argument's type is unknown). Measured (A.2 `hip_mas_03`, Sprint 3 B3 fix round): `tiled_partition<64>(this_thread_block())` is `thread_block_tile<64, thread_block>`, not `thread_block_tile<64>`, so `auto wave = ...` declares another type than the prompt's and D14 rejects it. `BUILTIN_TYPE_MEMBERS['thread_block_tile']` (method returns): `size: 'unsigned int'` (measured: `wave.size() / 2` is `unsigned int`, A.2), `thread_rank: 'unsigned int'`, `shfl`, `shfl_up`, `shfl_down`, `shfl_xor: '#0'`, `ballot: 'unsigned long long'` (measured, A.2 `hip_mas_04`), `sync: 'void'`; other members (`any`, `all`, `match_*`) are added only with a measured return type. `KNOWN_TYPES` adds `thread_block`, `thread_group`, `thread_block_tile` (so `cg::thread_block_tile<64>(x)` parses as a functional cast and D13's copy class admits `= T(args)`, which the gate compiles as an init form; Sprint 3 B3 fix round). |
| `SCALAR_TYPES` | `CppEngine.SCALAR_TYPES` + `hipError_t hipStream_t hipEvent_t hipMemcpyKind hipDeviceAttribute_t` |
| `FUNC_TYPES` | `CppEngine.FUNC_TYPES` + the device math/sync entries CUDA has (`__syncthreads`, `__syncwarp`, `__expf`, `__logf`, `__float2half*`, `__half2float`) + `hipGetErrorString`, `hipGetErrorName: 'const char*'`; **`unsigned long long`**: `__activemask`, `__ballot`, `__ballot_sync`, `__lanemask_lt`, `__lanemask_gt`, `__lanemask_eq`, `__match_any_sync`; **`unsigned int`**: `__popc`, `__popcll`; **`int`**: `__ffs`, `__ffsll`, `__syncthreads_count`, `__any_sync`, `__all_sync`; `'#1p'` (the type of argument 1 after integral promotion: the header declares fixed overloads for `int`, `unsigned int`, `long long`, `unsigned long long`, `float` and `double`, so a `short` argument binds to `int`): `__reduce_add_sync`, `__reduce_min_sync`, `__reduce_max_sync`; `'#1'`: the atomics (as CUDA); `'#0'`: the maskless `__shfl`, `__shfl_up`, `__shfl_down`, `__shfl_xor`. Every return type is measured by a `decl_types` static_assert in A.2 (for example `__popcll` is `unsigned int`, so `auto voters = __popcll(...)` is not an `int`). |
| `FUNC_TYPE_PATTERNS` | `CppEngine.FUNC_TYPE_PATTERNS.concat([[HipEngine.API_CALL_RE, 'hipError_t'], [HipEngine.SHFL_SYNC_RE, '#1']])` |
| `BUILTIN_TYPE_MEMBERS` | CUDA's (dim3, uint3, float2, float4, int2, int4, same key order) + `hipDeviceProp_t: {warpSize: 'int', multiProcessorCount: 'int', maxThreadsPerBlock: 'int', sharedMemPerBlock: 'size_t', maxSharedMemoryPerMultiProcessor: 'size_t', name: 'char[256]', gcnArchName: 'char[256]'}` |
| `CUDA_ATOMICS` / `CUDA_ATOMICS_ALL` | CUDA's + `atomicAdd_system`, `atomicSub_system`, `atomicMax_system`, `atomicMin_system`, `atomicExch_system`, `atomicCAS_system`, `unsafeAtomicAdd`, `safeAtomicAdd` (C9's `&p[0]` rule applies to all). **No `_block` names**: HIP has none [HDR amd_hip_atomic.h], so `atomicAdd_block` stays unknown and fails to compile. |
| `CUDA_BYVALUE`, `FLOAT_ARG_FUNCS`, `CUDA_SPECIFIERS`, `BUILTIN_STRUCTS`, `CUDA_LAUNCH`, `STD_NAMES`, `NOT_STD_MATH` | inherited; `NOT_STD_MATH` and `STD_NAMES` max/min are re-measured by the gate (CI GCC 13 libstdc++ vs CE). |
| `WMMA_TYPE_NAMES`, `WMMA_NAMES` | `new Set()` |
| `CUDA_DEFAULT_ARGS` | `hipMemcpyToSymbol: {3: '0', 4: 'hipMemcpyHostToDevice'}`, `hipMemcpyFromSymbol: {3: '0', 4: 'hipMemcpyDeviceToHost'}`, `hipMemcpyAsync: {4: 'stream0'}`, `hipMemsetAsync: {3: 'stream0'}`, `hipEventRecord: {1: 'stream0'}`, `hipMemPrefetchAsync: {3: 'stream0'}`, `hipMallocManaged: {2: 'hipMemAttachGlobal'}`, `hipHostMalloc: {2: 'hipHostMallocDefault'}`, every `__shfl*_sync: {3: 'warpSize'}`, every maskless `__shfl*: {2: 'warpSize'}` (H21). Evidence [HDR] lines in the fact sheet; the hip CI job's header probe prints each declaration. |
| `HIP_PREFIX_SWAPS` | closed list of `cudaX` whose HIP name is `hipX`, exists and is not deprecated [HDR hip_runtime_api.h]: every `cuda*` name in CUDA's tables whose `hip` swap is in this table set, plus `cudaGetLastError`, `cudaPeekAtLastError`, `cudaDeviceSynchronize`, `cudaStreamCreate`, `cudaStreamCreateWithFlags`, `cudaStreamSynchronize`, `cudaEventCreate`, `cudaEventSynchronize`, `cudaEventElapsedTime`, `cudaGetDeviceProperties`, `cudaDeviceGetAttribute`, `cudaFree`, `cudaMemset`, `cudaMemcpy*`, `cudaHostAlloc`, `cudaHostAllocMapped`, `cudaFreeHost` (its swap `hipFreeHost` is current; `hipHostFree` is the common spelling) |
| `HIP_DEPRECATED_SWAPS` | `{cudaMallocHost: 'hipMallocHost', cudaErrorMemoryAllocation: 'hipErrorMemoryAllocation', cudaErrorInvalidResourceHandle: 'hipErrorInvalidResourceHandle'}`: the swap compiles but is deprecated (`HIP_DEPRECATED("use hipHostMalloc instead")` on `hipMallocHost`; `// Deprecated` comments on the two enumerators, which carry no attribute, so the compiler does not warn) [HDR hip_runtime_api.h:293-295, 340-342, 4002]. The same three `hip*` names form `HIP_DEPRECATED_ALIASES` for H-D1b. |
| `HIP_RENAMED` | `{cudaDeviceProp}` and the prefix `cudaDevAttr`: no `hip` swap exists (`hipDeviceProp` is undeclared; `hipDeviceProp_t` is a macro for `hipDeviceProp_tR0600`) (H28) |
| `PASSES` | the Cpp P-list with **H-P1 spliced right after P2**; then C1-C7, C9-C13, C15 (no C14, C16); then H-P2, H-P3 (`_profileExpr` hooks). H-D5's split check is not a pass: it runs before matching (2.5). The `desc` strings are HIP's own (no `cuda` names). |
| `BOUND_FOLD_SIZEOF`, `BOUND_MSG_HIDES_KEY` | `true`, `true` (H31). The fold uses `SIZEOF = {char: 1, 'signed char': 1, 'unsigned char': 1, short: 2, 'unsigned short': 2, int: 4, unsigned: 4, 'unsigned int': 4, float: 4, 'long long': 8, 'unsigned long long': 8, double: 8, size_t: 8}` and folds `/` only when it divides exactly; anything else stays unfolded and is compared as today. |

`TerminalApp` gets the engine: constructor `(term, state, py, sql, js, rust, ui, cpp, cuda, hip)`, `this.engines.hip`, `const hip = new HipEngine()` at T:25679, and `window.__ghost.HipEngine` at T:25978. `_engineFor` already throws on an unknown engine.

### 2.3 Lexer and parser

Unchanged. `<<<`/`>>>` stay on (`CUDA_LAUNCH` inherited); the qualifier list is inherited. `hipLaunchKernelGGL(...)` parses as an ordinary call expression statement; H-P1 turns it into a `launch` node. Integer literal types come from the existing lexer (`INT_INFO` bits and suffixes), which H18/H19/H23 read. The parser reads `hipLaunchKernelGGL(fill<float, 4>, ...)` with `fill<float, 4>` as **one** argument (it knows the template); the preprocessor makes it two. That difference is the reason for H-D5's pre-grade split check (2.5), which works on raw tokens and needs no parser change.

### 2.4 HIP passes and their proofs

| Id | Rule | Proof |
|---|---|---|
| H-P1 | **GGL → launch** (statement level, after P2, before P9). Runs only on answers that passed H-D5's split check, so the parser's argument list equals the preprocessor's. An expression statement whose expression is a call to the undeclared name `hipLaunchKernelGGL` with **at least 5** top-level arguments `k, G, B, S, St, a...` becomes the launch node `k<<<G, B, S, St>>>(a...)`. `k` is unwrapped from `HIP_KERNEL_NAME(x...)` (its arguments re-joined with their commas) and from one pair of parentheses. The node keeps the call's `s`/`e` spans, so fallback messages quote the learner's text. C2 and C3 then normalise the config exactly as for chevrons. | The header defines two levels [HDR amd_hip_runtime.h:221-226, with `HIP_TEMPLATE_KERNEL_LAUNCH` undefined]: `#define hipLaunchKernelGGLInternal(kernelName, numBlocks, numThreads, memPerBlock, streamId, ...) do { kernelName<<<(numBlocks), (numThreads), (memPerBlock), (streamId)>>>(__VA_ARGS__); } while (0)` and `#define hipLaunchKernelGGL(kernelName, ...) hipLaunchKernelGGLInternal((kernelName), __VA_ARGS__)`. The outer level adds parentheses around the kernel, which is why `(fill<float, 4>)` and `HIP_KERNEL_NAME(fill<float, 4>)` compile and a bare `fill<float, 4>` does not (the bare comma splits it before the outer parentheses are added; h20). Given the split check, each macro argument is exactly one of the parser's arguments, so `G`, `B`, `S`, `St` and `a...` are the substituted texts. As a statement, `do { X; } while (0)` executes X exactly once, and X contains no `break`/`continue` of its own, so it is equivalent to `X;` ([stmt.do]). The added parentheses do not change the value of an argument expression, because each argument is already a complete assignment-expression, and `HIP_KERNEL_NAME(...)` is `#define HIP_KERNEL_NAME(...) __VA_ARGS__`. Statement position is required: the macro is not an expression [FACT h19]. Running before P9 keeps P9's "written names" (launch arguments count, the config does not) identical to the chevron form. Evidence: both forms compile and are interchangeable [FACT h18, h21, h37]. |
| H-P2 | **`HIP_SYMBOL(x)` → `x`** in `_profileExpr`'s call branch, when `HIP_SYMBOL` is not declared by ctx and the call has exactly one preprocessor argument (H-D5 has rejected every other count). | `#define HIP_SYMBOL(X) X` [HDR amd_hip_runtime.h:167]: textual identity for one argument; with two or none it is a macro arity error. [FACT h25] compiles both forms. |
| H-P3 | **Mask-literal family → `~0ull`** for the first argument of a `*_sync` intrinsic only (H19's list: integral constant expressions of an 8-byte unsigned type with value 2^64-1). | Every member is an unsigned integer type of size 8 with value 2^64-1 (`0xffffffffffffffff` takes the first of int, unsigned, long, unsigned long, long long, unsigned long long that holds it, which is 8 bytes on LP64 and LLP64 hosts; `UINT64_MAX`, `ULLONG_MAX`, `uint64_t(-1)` and `(unsigned long long)-1` are 2^64-1 by [conv.integral]; `~` of a zero 8-byte unsigned value sets all 64 bits). The intrinsics take `MaskT` by value, static_assert only `is_integral` and size 8, and use the value as a 64-bit lane set [HDR amd_warp_sync_functions.h:177-307]. So the observable behaviour depends only on the value. Signed spellings and `unsigned long` are excluded (H19). |
| H-L1 (tokens, C4) | **A qualifier that adds nothing is dropped before every check.** `::hipX(...)` → `hipX(...)` when every use of that name in the answer is a call and the `::` starts the name; not for the `hipLaunchKernelGGL` macros. `hipDeviceAttribute_t::hipDeviceAttributeX`, `hipError_t::hipSuccess` / `hipErrorX` and `hipMemcpyKind::hipMemcpyHostToDevice` (and the other four kinds) → the enumerator. | The runtime declares its functions at global scope [HDR], so qualified and unqualified lookup find the same function unless the answer declares the name, and then it is not only called. An unscoped enumerator is also a member of its enum ([dcl.enum]/11). `::hipLaunchKernelGGL(...)` expands to `::do {`, which does not compile, so it stays a reject. |
| H-L2 (tokens, C4) | **`cooperative_groups::` and `::cooperative_groups::` → the ctx's alias `cg::`** (not `::cg::`: the alias need not be at global scope, and the gate rejects it), when the ctx has `namespace cg = cooperative_groups;` and the answer uses both names only as qualifiers. | A namespace alias denotes the namespace ([namespace.alias]/1). |
| H-P4 (C4) | **A cast that changes nothing is dropped** (`static_cast<T>(e)`, `(T)e`, one-word `T(e)`; never `T{e}`, and never a reference type: `(long long&)b` reads the object's bytes, and `static_cast<int&>(a + b)` does not bind): (a) `T` is `int`, `unsigned int` or `float` and `e` is a prvalue of `T`, not a literal; (b) `(int)warpSize` as an operand of a built-in arithmetic, shift, bitwise or comparison operator; (c) `(size_t)n * x` when `x` is a 64-bit unsigned integer; (d) the right side of `=` to a `T` object, the initialiser of a `T` variable whose key has no cast, an atomic's value (`atomicAdd(T*, T)`), a shuffle's lane number and `__popcll`'s operand: `(S)e` goes when `S` is `T`, or when all three are integers and `S` is at least as wide as `T`; (e) a shift count, or a comparison with a literal by `==` / `!=`, through a cast of the same width; (f) an operand of `/` or `%` where both sides are thread-index expressions (`threadIdx`, `blockDim`, `warpSize`, literals, `+ * / %`) bounded below 2^31, and a subscript of the same shape; (g) `(void*)p` for a runtime parameter of type `void*` (`hipFree`, `hipHostFree`, `hipFreeHost`, `hipMemset`, `hipMemsetAsync`, `hipMemPrefetchAsync`, `hipMemcpyToSymbol`'s source), when no `const` is cast away. | (a) identity. (b) `warpSize`'s only conversion is `operator int`, which the operator applies itself [HDR]. (c) the usual arithmetic conversions convert `n` the same way. (d) one conversion replaces the same conversion, and conversion to an integer keeps the value modulo 2^N ([conv.integral]), so a detour through a type at least as wide loses nothing. (e) a count is defined only in 0 .. width - 1, and equality modulo 2^32 is equality. (f) a workgroup has at most 1024 threads, so the value is the same `int` and `unsigned int`; **convention:** `blockIdx` in a subscript counts too, because `int i = blockIdx.x * blockDim.x + threadIdx.x; a[i]` is how the bank's own ctx and lessons index (good below 2^31 elements). (g) [conv.ptr]/2. A cast that narrows (`(unsigned)`, `(char)` of a mask or a lane) is kept and still fails. |
| H-P5 (C4) | **Vote predicates:** in the predicate slot of `__ballot`, `__ballot_sync`, `__any_sync`, `__all_sync`, `__syncthreads_count` and a tile's `ballot`, `p ? 1 : 0` and `p ? true : false` → `p`; `e != 0` → `e` for an integer `e` of at most 32 bits. | The headers use the `int predicate` only as true or false [HDR `__ballot`, `!!predicate`]. A 64-bit `e` would be cut to `int` first, so it is not folded. |
| H-P6 (C4, one-directional) | **A local the learner adds to name a sub-expression is written out where it is read**, with a cast to its type, which H-P4 then drops only when the value is the same. Conditions: the declaration compiles as written (it has its `;`, no `struct` / `enum` / `typename` in front of the type, no standard macro as its name; otherwise it stays in the answer, so its error is reported); one plain or `const` arithmetic local with one `=` or `()` initialiser, declared once, never written, not in the key or the ctx, read only later in its own statement list; the initialiser is pure (names the answer never writes, operators, `sizeof`, `__popc*`, `__ffs*`, `thread_rank()`), reads no memory, and each name in it is declared once. A cross-lane call (`__ballot*`, `__activemask`, `__lanemask_*`, `__match_any_sync`, `__shfl*`) moves only into the next statement, read once and unconditionally. `auto w = warpSize;`, a `long` literal and `unsigned long long f = -1;` stay as they are (H-D10, H-P3, H19). | The initialiser has the same value at the read as at the declaration: nothing it reads changes, and for a cross-lane call the same lanes reach the next statement. The lessons teach these forms (`int flat = ...; flat % warpSize`), and the prompts do not forbid them. |
| H-P7 (C4) | **`auto x = T(e);`** (also `T{e}`, `(T)e`, `static_cast<T>(e)`) → `T x = T(e);`, for a `T` written without `&`, `[]` or cv. | `auto` deduces `T` from a prvalue of type `T` ([dcl.type.auto.deduct]), and the initialiser is the same. Before this, `auto wave = cg::thread_block_tile<64>{...}` was rejected with "`auto` makes `wave` a `cg::thread_block_tile<64, cg::thread_block>`", which is not what it makes. |
| H-P8 (C4) | **The shared-memory bytes of a launch print as their value** when they are a product of positive integer literals and `sizeof(T)`: `2 * 64 * 64 * sizeof(float)`, `32 * 1024` and `32768` are one launch. | The slot is one `size_t`; `sizeof` of these types is the same on LP64 and LLP64 (H31's table; `long` is not folded). |
| C5, C6, C9, C15, P9, P11 (HIP additions, C4) | C5: `sizeof(v)` of an arithmetic variable as the byte count of a symbol copy is `sizeof` of its type (`::v` only when `v` is a global: a parameter or local has no `::` name). C6: `(void)printf(...);` → `printf(...);`. C9: `p + i` as an atomic's address is `&p[i]`. C15: `&a[0]` as a printf argument is `a`. P9: writing `out[i]` does not write a pointer parameter `out`, so `int* const out` is `int* out`. P11: `hipDeviceProp_t p = hipDeviceProp_t{};` is `hipDeviceProp_t p{};`. | [expr.sizeof], [stmt.expr], [expr.sub], [conv.array], [dcl.init]/17 (the prvalue initialises the object itself). |
| C2 (inherited) | Also applies to the launch nodes from H-P1: `hipLaunchKernelGGL(k, G, B, 0, 0, a)` ≡ `k<<<G, B>>>(a)`. | CPP-CUDA-SPEC C2. |
| C6 (HIP set) | `HIP_CHECK(e)` → `e` (closed set, H25); `(void)hipX(...)` → `hipX(...)`. | As C6. `required` (raw text) keeps a prompt's wrapper or cast mandatory. |
| C7 (HIP) | `hipError_t NAME = hipX(...);` / `auto NAME = hipX(...);` → `hipX(...);` when the key does not capture and NAME is unused. | As C7; `hipError_t` is the return type of every `hip*` runtime call [HDR]. |
| C13 (HIP table) | A learner-added argument equal to the declared default is dropped (one-directional), with H21's width entries. `__shfl_down(v, off, warpSize)` ≡ `__shfl_down(v, off)`. | The default argument expression is `warpSize` in the header declaration [HDR], so the call is the same call. |

Not equivalent in HIP (each has its own detector or simply does not match): `__activemask()` vs `~0ull`; `__shfl_down` vs `__shfl_down_sync`; `warpSize` vs any literal; `__popc` vs `__popcll`; `hipMallocHost` vs `hipHostMalloc` (the first is deprecated and has no flags parameter); `hipHostAlloc` vs `hipHostMalloc` (two current functions with equal flag values; a question names one, as `hip_intro_03` does); `hipFreeHost` vs `hipHostFree` (only via `structure_alts`, hip_intro_10); `atomicAdd` vs `atomicAdd_system`; `wave.ballot(p)` vs `__ballot_sync(~0ull, p)` (equal only when the tile is the whole wave and every lane is active); `__threadfence` vs `__threadfence_system`.

### 2.5 Message catalogue additions

**Two phases.** CPP-CUDA-SPEC 2.3 runs lex (detector 1) and the bare-std check before matching, and every other detector only after a mismatch (step 11: `keys.includes(learner.text)` → `{ok: true}`, else the first detector that fires). The HIP detectors are placed in those two phases explicitly:

- **Pre-grade (before matching; a hit is a reject whatever the match would say).** H-D1 and H-D2 run on raw tokens right after lex; H-D5 runs right after parsing (it compares a raw-token split with the parser's argument list), before any pass and before matching; H-D5b runs right after it. Each finds text that cannot compile in HIP, so rejecting before the match can never turn a correct answer into a wrong one, and a match can never turn a non-compiling answer into a right one.
- **Post-mismatch (step 11, first hit wins).** Everything else, at the positions given in the table, interleaved with CPP-CUDA-SPEC 2.8's #2-#22.

All quote only the learner's own text, or text the prompt already gives (never a key, alternate or accept the prompt does not show), so the reveal and leak guarantees (CPP-CUDA-SPEC 4.1, 4.6) hold.

| # | Phase, position | Detector | Fires when | Detail text |
|---|---|---|---|---|
| H-D1 | pre, after 1 (lex) | CUDA name | a raw `id` token matches `/^cuda[A-Z]\w*$/` or is `cudaError_t`/`cudaStream_t`/`cudaEvent_t`/`cudaDeviceProp` | `HIP_PREFIX_SWAPS`: `` `cudaFree` is a CUDA name: HIP spells it `hipFree` `` / `HIP_DEPRECATED_SWAPS`: `` `cudaMallocHost` is a CUDA name, and its HIP spelling `hipMallocHost` is deprecated: see the porting table (type `cheatsheet`) `` / `HIP_RENAMED`: `` `cudaDeviceProp` is a CUDA name, and HIP renames it: see the porting table (type `cheatsheet`) `` / otherwise `` `cudaX` is a CUDA name with no HIP equivalent in this track `` |
| H-D2 | pre, after H-D1 | wave macro | raw text contains `__AMDGCN_WAVEFRONT_SIZE` | `` `__AMDGCN_WAVEFRONT_SIZE` was removed in ROCm 7.2 (deprecated since 6.4): read `warpSize` `` |
| H-D5 | pre, after parsing | macro split | for each call of `hipLaunchKernelGGL` or `HIP_SYMBOL`, the argument count from a preprocessor split of its raw tokens up to the matching `)` (commas at parenthesis depth 0 only; `<>`, `{}`, `[]` ignored) differs from the parser's argument count for that call. Every comma the parser treats as a separator is also one for the preprocessor, so equal counts mean equal arguments. Also fires for `HIP_SYMBOL` with other than one argument. | ``the comma in `fill<float, 4>` splits the macro's arguments: wrap that argument in parentheses or `HIP_KERNEL_NAME(...)` `` (quotes the learner's argument; for a `{}` or `[]` comma it says "the comma in `dim3{a, b}`") / ``` `HIP_SYMBOL` takes exactly one argument``` |
| H-D5b | pre, after H-D5 | impossible type-id | the type of a `sizeof` / `alignof` or of a cast has a parameter list, such as `sizeof(float())` or `static_cast<uint64_t(int)>(1)` (a function type: [expr.sizeof]/1, [expr.static.cast]), or holds a storage, function or `__shared__`-style specifier, such as `(unsigned static long)1` ([dcl.name]), or puts `struct` / `class` / `union` / `enum` before a typedef or built-in type, or `typename` before an unqualified name, such as `static_cast<struct uint64_t>(1)` or `(typename uint64_t)1` ([dcl.type.elab]/2, [temp.res]; added at C4). The last rule also covers the type of a declaration, a parameter or a loop variable (`enum int lane = ...`). The type printer would show the plain type. HipEngine only: cpp and cuda do not move (Sprint 3 B2 fix round) | `` `sizeof(float())` does not compile: `float()` is a function type, which has no size `` / `` `(uint64_t())1` does not compile: `uint64_t()` is a function type, which no cast can make `` / `` `(static int)1` does not compile: `static` belongs in a declaration, not in this type `` / `` `(typename uint64_t)1` does not compile: drop the `typename` in front of `uint64_t` `` |
| H-D1b | post, before 2 | deprecated HIP alias | a token in `HIP_DEPRECATED_ALIASES` (`hipMallocHost`, `hipErrorMemoryAllocation`, `hipErrorInvalidResourceHandle`) | `` `hipErrorMemoryAllocation` is a deprecated HIP alias: see the porting table (type `cheatsheet`) `` |
| H-D3 | post, after H-D1b | GGL position | `hipLaunchKernelGGL` used as an expression (initialiser, operand, argument, return value) | `` `hipLaunchKernelGGL` is a statement (a `do { } while (0)` macro), not an expression `` |
| H-D4 | post, after H-D3 | GGL arity | fewer than 5 top-level arguments | `` `hipLaunchKernelGGL` takes the kernel, grid, block, shared-memory bytes and stream before the kernel's arguments (write `0, 0` for none) `` |
| H-D4b | post, after H-D4 | GGL slots | 5 or more arguments, but argument 4 (shared-memory bytes) is not of integral type, or argument 5 (stream) is neither `hipStream_t`, `0`, `NULL` nor `nullptr` (for example a `float` and a pointer, as in `hip_intro_02`'s reject) | ``the shared-memory and stream slots look missing: `hipLaunchKernelGGL` needs both before the kernel's arguments (write `0, 0` for none)`` |
| 14-20 | as CUDA | inherited; 16 (bounds) only for a parameter that a key `if` compares where that `if` guards an array access or returns early (`return` / `break` / `continue`): a leader-lane `if (rank == 0)` (`hip_mas_01`) or a scan step `if (lane >= d)` (`hip_mas_08`) is not a bounds check, and those answers get the structural message (Sprint 3 B3 fix round) | | 15's text gains "(or `hipLaunchKernelGGL(k, grid, block, 0, 0, ...)`)"; 18 uses `API_COPY_*` |
| 7 (changed) | as CUDA | type | an array bound is the only difference from the key's type (H31) | ``the array bound of `lds` is not the size the prompt asks for`` (no type is printed); H-D9's text instead when the answer reads `warpSize` in a constant expression |
| H-D6 | post, after 20 | mask width | H18 | ``a HIP lane mask is 64-bit: `0xffffffff` is a 32-bit `unsigned int` (the header static_asserts sizeof == 8)`` (quotes the learner's argument and names its type) |
| H-D6b | post, after H-D6 | partial full mask | the key's mask is in H19's family and the learner's is another 8-byte constant | ``` `0xffffffffull` sets lanes 0-31 only: a full wave64 mask has all 64 bits set``` (names the learner's set bits when they are one contiguous run) |
| H-D6c | post, after H-D6b | mask portability | a mask (or a lane bit, H-D8) of type `unsigned long`, or a signed 8-byte all-ones constant | ``` `~0ul` is an `unsigned long`: 8 bytes on Linux but 4 on Windows HIP (LLP64); a lane mask needs an `unsigned long long` ``` / ``` `~0ll` is signed: write a lane mask as an unsigned 64-bit value``` (policy, listed in `redteam_baseline.json`) |
| H-D7 | post, after H-D6c | mask truncation | H23, first half (the `__popc` / `__ffs` texts also for an argument of an 8-byte type on both host models, H23) | ``a 32-bit `unsigned int` keeps lanes 0-31 only: a HIP lane mask is `unsigned long long` `` / ``` `__popc` counts 32 bits: a HIP lane mask needs the 64-bit count``` / ``` `__ffs` reads 32 bits: a HIP lane mask needs the 64-bit form``` |
| H-D8 | post, after H-D7 | 32-bit shift | H23, second half | ``` `1u << lane` is 32-bit: on a wave64 GPU lane reaches 63, past its width``` (names the shift count when it is a single name; otherwise says "the shift count": ``` `1u << wave.thread_rank()` is 32-bit: on a wave64 GPU the shift count reaches 63, past its width```, `hip_mas_04`) / for `1ul`: ``` `1ul` is 8 bytes on Linux but 4 on Windows HIP (LLP64), where lanes 32-63 shift past its width``` |
| H-D9 | post, after H-D8; also in place of detector 7's template-argument text when the differing argument is `warpSize` (`hip_mas_03.r1`, Sprint 3 B3 fix round), and in place of its array-bound text when a constant expression in the answer reads `warpSize` (`hip_int_02.r2`, `.r3`, Sprint 3 B2 fix round) | warpSize constant | `warpSize` inside `constexpr` initialiser, array bound, template argument, `case` label or `static_assert` | ``` `warpSize` is not a constant expression in HIP (ROCm 7 and later)``` |
| H-D10 | message of D14 (step 10) | auto warpSize | D14 finds a placeholder declaration whose deduced type is `__hip_warpsize_t` (H20c) | ``` `auto` makes `w` the warpSize object, not `int` ``` |
| H-D11 | post, after H-D9 | host warpSize | `warpSize` read in a ctx whose function is neither `__global__` nor `__device__` (and in no lambda marked `__device__`) | ``` `warpSize` exists only in device code: on the host read `hipDeviceProp_t::warpSize` or `hipDeviceAttributeWarpSize` ``` (both host questions name these in their prompts) |
| H-D12 | post, after H-D11 | hard-coded wave size | at the first differing node the key's subtree mentions `warpSize` and the learner's has an integer literal in {16, 31, 32, 63, 64} and no `warpSize`. When the key's subtree reads only the properties member (`prop.warpSize`, `hip_exp_10`), the literal may be anywhere from that node on (a sum prints in sorted order) and the text is the host one (Sprint 3 B2 fix round). The text quotes a literal the answer contains (`64` for `64 - 1`, not the folded 63), or none when there is none, as in `8 * 8` (C4) | ``hard-coded wave size `32`: a gfx942 wavefront has 64 lanes and RDNA 32; write it from `warpSize` `` / on the host ``hard-coded wave size `63`: a gfx942 wavefront has 64 lanes and RDNA 32; on the host read `hipDeviceProp_t::warpSize` `` |
| 19 (changed) | as CUDA | bytes | "size is in bytes: multiply by sizeof(float)" fires only when the learner's argument is the key's with the `sizeof` factor left out (`2 * 64 * 64`), so a right byte count written another way gets the structural message, not advice that makes it four times too large (C4) | unchanged |
| H-D14 | post, last before 21 | `NULL` stream | the stream slot of the learner's launch is `NULL` and the key's launch uses the default stream (H26 keeps the reject; the fallback used to point at the `0` before it) | ``write the default stream as `0` or `nullptr`: the grader does not take `NULL` in the stream slot`` |
| H-D13 | post, after H-D12 | LDS budget | the static `__shared__` bytes declared in the answer plus ctx (known element sizes, folded bounds) exceed 65536 | `` `__shared__` total 262144 bytes exceeds the 65536-byte LDS of a gfx942 workgroup `` |
| 21-22 | as CUDA | counts, fallback | | unchanged, except that a `counts` entry that is a single name the key calls (`HIP_CHECK`) counts only the places where the answer calls it, as `required` does, so `hipError_t HIP_CHECK = ...;` does not count (Sprint 3 B1 fix round) |

`NARROW_TAIL` (H22) changes the tail of the existing narrowing message. `_rawNewMsg` uses `ALLOC_WHAT`.


---

## 3. Plumbing change list (file → change)

Source: the plumbing audit at 8b47c90. Line numbers are T unless a file is named. Items are lettered so tests and PRs can cite them.

### 3.1 `src/index.template.html`

**What silently breaks if only `TRACKS` is appended** (each is fixed below): map drops HIP (M); unlock is CUDA-literal (U); `PROMO_SEEN_RE` rejects new keys (S); `full_clear` changes meaning (A); plates row is 81 cells (P); stale v4.4 tab loses HIP (R); a 64-character code fails "wrong length" (C); answer_leak grades HIP with CppEngine (section 3.3); `_refuseLocked` points at a locked track (U); tests pinned to 300/6 go dead (section 7.6).

| Item | Site (line) | Change |
|---|---|---|
| K1 | `const TRACKS` (1883), `TRACKS_DISPLAY` (1885) | append `'hip'` |
| K2 | `TRACK_META` (1892-1900) | add H1's entry |
| K3 | `REVEAL_ENGINES` (1878) | add `'hip'` |
| K4 | `TAG_VOCAB` (2076-2083) | add `"hip"` (section 4) |
| K5 | after `/* CUDA_QUESTIONS_END */` (8861), before `/* QUESTIONS_END */` | `/* HIP_QUESTIONS_BEGIN */ "hip": {...}, /* HIP_QUESTIONS_END */`, pure JSON, from section 5 via the field mapping of CPP-CUDA-SPEC 6.1 |
| E1 | after `/* END_CUDA_ENGINE */` (22526) | `class HipEngine` (section 2.2), ending `/* END_HIP_ENGINE */` |
| E2 | `TerminalApp` constructor (22529-22532), construction (25679-25682), `window.__ghost` (25978-25984) | add `hip` |
| U1 | `_promote` (24455-24484) | generic over specializations: for each `s` with `TRACK_META[s].requires.track === track`, the same crossing test; `info.unlock = s` (a track id); seen key `${s}:unlocked`; activity `trackUpper(s) + ' UNLOCKED'` |
| U2 | `UNLOCK_TEXT` (11108; used 11234, 11270, 11293), `srText` (11202), stamp plate (14874) | functions of `info.unlock`: ``${trackUpper(u)} SPECIALIZATION UNLOCKED · `start ${u}` `` |
| U3 | `PromoSeen.reconcile` (9794) | loop over specializations (`hip:unlocked`); `all:full` / `all:full7` per H8 |
| U4 | `trackLockText` (1926-1936), `trackLockShort` (8930-8935), `trackReqText` (8937-8942) | all three walk the `requires` chain (today they read only the direct parent, so with C++ below Intermediate they print "LOCKED · CU INT 0/10" for HIP). `trackLockText`: when the required track is itself locked, append its lock: "HIP unlocks after CUDA Intermediate (CUDA opens after C++ Intermediate first)"; `trackLockShort` and `trackReqText` name the first locked ancestor's requirement (for HIP with CUDA locked: C++ Intermediate). |
| U5 | `_refuseLocked` (24766-24772), boot resume (22827-22830) | walk `requires` up to the first open ancestor: "Type `start cpp`" when CUDA is also locked |
| U6 | `cmdHelp` start row (24695), `start` usage (24786), reveal texts (23449, 24682, 24711), scratch help (24707), boot overlay row (12512), footer engines (22884-22888) | build from `TRACK_META` / `TRACKS_DISPLAY` / `REVEAL_ENGINES` (no literals): "cuda unlocks after C++ Intermediate; hip after CUDA Intermediate", `Usage: start <python\|sql\|javascript\|rust\|cpp\|cuda\|hip>`, "C++ / CUDA / HIP GRADER", "pattern (rust, c++, cuda, hip)" |
| U7 | boot banner | H13: one line `New in v4.5: HIP track open (type start hip).` when `trackUnlocked(state, 'hip')`, `hip:announced` is unseen and no HIP question is complete yet (C4); then mark it. `_promote` marks `hip:announced` together with `hip:unlocked`, so a learner who unlocks HIP in-session (and saw the ceremony) does not also get the banner at the next boot. A stale v4.4 tab rewrites the seen list without `hip:*` keys (T:9771, then `mark`), so the banner can show once more after such a write; the CHANGELOG note says so. |
| S1 | `PROMO_SEEN_RE` (9764) | `` new RegExp(`^(${TRACKS.join('\|')}):(${TIER_ORDER.slice(1).join('\|')}\|closed)$\|^all:closed$\|^all:full$\|^all:full7$\|^(${SPECS.join('\|')}):(unlocked\|announced)$`) `` with `SPECS = TRACKS.filter(t => TRACK_META[t].requires)`. **Keep** `all:closed` and `all:full`: `list()` returns `[]` if any stored key fails the regex. Ships in the same release that first writes the keys. |
| A1 | `_promote` (24441-24470) | `kind = 'all'` only when all 7 are closed, gated on `has('all:full7')`; push `all:full7`. When the sixth original closes while HIP is open but not closed, `kind = 'closed'` and `all:full` is pushed silently. When the last of the seven closes (whichever track it is), push `all:full` as well as `all:full7` if it is not yet held; `reconcile` repairs a missing `all:full` at the next boot anyway, but the ceremony path should not depend on that. |
| A2 | `Achievements` (10265-10297) | `full_clear`: label `'All 300 (six)'`, desc "Clear every question in the six original tracks.", derive `ShareCode.LEGACY_6.every(closed)`. New `full_clear7` ("All 350", derive over `LEGACY_6.concat(['hip'])`), `hip_unlocked` ("Porter", desc "Open the HIP track (clear CUDA Intermediate).", derive `trackUnlocked(s, 'hip')`), `hip_closed` ("HIP closed", the `promoTrackItems` pattern). The panel grows from **18 to 21** chips (11 registry entries at T:10277-10297 plus 7 at T:11059-11071, verified); layout checks and acceptance count 21. A stale v4.4 tab keeps unknown ids (`_read` filters by `ID_RE` only). |
| P1 | `PromoText.build` plates row (11349-11353) | wide: join plates with 2 spaces (75 cells ≤ 78); if the row still exceeds `W + 2`, use short labels. Narrow: two rows, `SQL ███ PY ███ JS ███ RS ███` (30) and `C++ ███ CU ███ HIP ███` (24). Update the comment "Six plates: ~71 of 76 cells". |
| C1 | `ShareCode` (8944-9097) | H9. `LEGACY_6 = ['python', 'sql', 'javascript', 'rust', 'cpp', 'cuda']` beside `LEGACY_4`; `tables()` builds `{47: v4.2, 64: v4.3, 72: current}`. When two tables share a body length (a bank of 301-304 questions is also 64 characters, so the A2 stub must not rely on luck), `decode` keeps the tables whose question count equals the header's `n` field (bytes 4-5, covered by the CRC) and whose `bankTag(list)` equals the header's set tag; if several remain their id lists are identical (A0-A3 run with an empty HIP track, so the current list equals `LEGACY_6`) and it takes the current one; if none remains it fails with the existing "wrong length" text. "Current wins a tie" is gone; each legacy table recomputes its set tag from its own ids (`bankTag(list)`), which requires the first 300 ids never renamed or reordered (say so in the comment at 8990). `decode` returns `legacy: 'v4.2' \| 'v4.3' \| false` and `tracks`. Header comment: "54 bytes, 72 characters, for the 350-question bank". |
| C2 | `'share code is too long (a code is about 68 characters)'` (9063) | "about 76" |
| C3 | import message (25532), `importCode` (T:9336-9338), `importAny` (T:9339-9342) | **Data path (verified: today `importCode` returns only `!!dec.legacy` and `importAny` only `'code' \| 'legacy-code' \| 'json'`):** `importCode` returns `{legacy, tracks}` (the decoded table's track list) and `importAny` returns `{kind: 'code' \| 'json', legacy, tracks}`; update the call site T:25528-25533 and engine_regress #6 (3205-3216), which compares the old return strings. The message is built from `tracks` and `TRACKS_DISPLAY`: "Imported a v4.2 code: SQL, Python, JavaScript and Rust replaced; C++, CUDA and HIP progress on this device kept." / "Imported a v4.3/v4.4 code: SQL, Python, JavaScript, Rust, C++ and CUDA replaced; HIP progress on this device kept." (`legacy: 'v4.3'` covers every 64-character code, made by v4.3.0 to v4.4.x.) |
| R1 | `MIRROR_TRACKS` (9484) | `['cpp', 'cuda', 'hip']`; header comment (9445-9483) updated |
| R2 | `GameState.save()` | write `tracks: TRACKS.slice()` (H10). `_normalize` of older pages drops it (they rebuild a fixed shape), which is the point. |
| R3 | `ProgressMirror.merge()` (9644-9722), `restoreMissing()` (9733-9744) | Two cases, so the shipped cpp/cuda contract does not move:<br>• **Track key absent** from the stored `completed` (a v4.2 writer, or a corrupt or rejected state): **today's rule, unchanged**: every mirrored qid comes back unconditionally, and `restoreMissing` still does this at once on the storage event with no ledger read (T:9455-9458, 9722-9733; CLAUDE.md:159; the E1-9 tests).<br>• **Track key present, but the writer did not know the track** (no `tracks` marker, or a marker without `t`, and `t` not in `LEGACY_6`; in practice a v4.4 tab writing a stale `hip` map): mirrored qids come back **only when lineage holds** (ledger present, `n >= ln`), checked in `merge` only; never by per-qid `c:1` proof (impossible for that writer). When lineage **fails** in this branch, `merge` clears `m.tracks[t].done` before it sets `m.ln = o.n`, so a later ledger write cannot make lineage pass again and bring back progress a stale-tab reset removed.<br>Reset and import still clear or replace the whole mirror (`clear` 9577, `replaceFrom` 9580-9592), so nothing returns after them. engine_regress covers both branches, including the storage-event path (immediate `restoreMissing`, then the settle `merge`) and the v4.3.0-tab reset (7.6). |
| M1 | `MAP_BANDS` (12905) | H12 option A: `[TRACKS.slice(0, 3), TRACKS.slice(3, 6), TRACKS.slice(6)]` |
| M2 | `initMap` (13218-13275) | aria-label "in three bands" (generic count); `_mapCells` 30 rows; rows 20-29 have 5 cells |
| M3 | `_mapKey` (13303-13323) | after any vertical move `c = Math.min(c, this._mapCells[r].length - 1)`; `End` uses the row length; `Ctrl+End` goes to the last row's last cell (`{r: 29, c: 4}`). Without the clamp `this._mapCells[r][c]` is `undefined` and `focus()` throws. |
| L1 | static `#start-bar` buttons (1626-1633), q-card `.start-row` (1572-1579) | add the `hip` button (`Start HIP` / `HIP`), `aria-disabled="true"` |
| L2 | CSS comment "Six long labels need about 720px" (568-571) | "Seven long labels need about 810px"; H15 decides the breakpoint after measuring |
| L3 | topics static buttons (1505-1510) | add `<button type="button" data-ttrack="hip" aria-pressed="false">HIP</button>` (not generated) |
| L4 | daily grid (14216-14238, CSS 1193-1200) | 7 buttons lay out 3+3+1; H14's short locked label |
| L5 | rail/ticker/palette/sprint/review/stats/status/rank | generic over `TRACKS*`; comments only ("six tracks" at 396, 14516, `renderStartRow` 14608 comment) |
| D1 | `cmdConcepts` (25082), `cmdCheatsheet` narrow (25112), `_renderCurrentExample` (25205), `cmdGoto` preview (25250) | **375 px lesson divider fix.** Add to `TerminalApp` next to `_cols()` (22673): `_rule() { return this.C.label + '  ' + '─'.repeat(Math.max(10, Math.min(40, this._cols() - 4))) + this.C.reset; }` and use it at these four sites, which print a fixed `'─'.repeat(40)`. The other seven rule sites (23721, 23742, 23788, 24066, 24086, 24144, 24400) already clamp to the terminal width and stay as they are. At 41 columns (375 px) it prints 2 + 37 = 39 cells instead of 42 (which soft-wraps one `─`); at 80+ columns it is unchanged. Not HIP-specific, but HIP lessons are the longest and land in this release. |
| V1 | footer (1662), `CONTENT BUNDLE (v4.5.0)` comment (1862), banners (22808, 22810) | version sites (section 8, C-phase) |
| V2 | head meta 6, 8, 14, 17 | "seven tracks (..., C++, a CUDA specialization and HIP), 350"; line 14 (`og:image:alt`) describes the regenerated image (C5): "progress rails for all seven tracks" |

**Layout targets** (each is an engine_regress check, section 7.6):

| Width | Must hold |
|---|---|
| 375 px (41 cols) | start bar one row with short labels (`SQL PY JS RS C++ CUDA HIP`, about 320 of 363 px, estimate); 7 topic buttons; 7 rail rows in the Progress sheet; daily buttons not cut off; lesson commands produce no soft wraps (D1), checked after `start sql` and after `start hip` (HIP unlocked by fixture: its lessons have the longest code lines and cheatsheet rows); map band 3 renders 5 columns per row |
| 768 px | start bar one row; map three bands, no overflow; daily grid 3+3+1 |
| 900 px | short labels; map and daily grid fit the rail |
| 901 px and 1024 px | long labels in one row, else H15's 1100 px breakpoint; daily `HIP ⊘`/`HIP LOCKED` not clipped in the 210 px rail |
| 1280 px | as today plus `HIP LOCKED` overflow check beside `CU LOCKED` |

### 3.2 `build.py`

| Site (build.py line) | Change |
|---|---|
| `TRACKS` (87) | append `"hip"` (bundle key order; `--check` compares with the template's `TRACKS` and `TAG_VOCAB` keys) |
| `TRACK_WORDS_LABEL` (89-90) | `"hip": "hip"` |
| `PATTERN_QS_MARKERS` (163-166) | `"hip": ("/* HIP_QUESTIONS_BEGIN */", "/* HIP_QUESTIONS_END */")`; `warn_pattern_question_shape` then lints the shape, and must allow the two new fields: question-level `hip_specific` (boolean) and qa-reject-level `fails_in` (`"syntax" \| "device" \| "host"`) |
| `QID_TRACK_PREFIX` (1124-1125) | `"hip_": "hip"` (lane A0, with K4: before it, a `hip_*` question with `tags` fails `--check` with "TAG_VOCAB has no 'None' list", build.py:1279, 1300-1302) |
| `warn_cpp_launch_and_shift` (1341, 1362) | track set `("cpp", "cuda", "hip")` |
| content dir | `src/content/hip/` with `cheatsheet.md` and the five tier files (`build_track_bundle` raises if one is missing, build.py:1330, 1335, 1355). Lane A0 adds one-heading placeholders in the same commit that adds `"hip"` to `TRACKS`; B4 replaces them. |
| docstrings "C++/CUDA" (1070, 1157, 1396, 2150, 2253) | wording |

The bundle stays a separate hashed file (`content-bundle.js`, about 396 KB today; HIP adds an estimated 30-50 KB). One inline script; build.py recomputes its sha256.

### 3.3 Other files

| File | Change |
|---|---|
| `tests/lib/template_extract.mjs` | optional `HipEngine` slice (2.2); header doc |
| `tests/pattern_qa.mjs` | `--track` accepts `hip` (43, 47-49), `ENGINES.hip` (52-53); fuzz seed `{cpp: 0, cuda: 1, hip: 2}[track]` (273, keeps cpp/cuda streams identical); corpus track by prefix adds `hip_` (361-364, else every `hip_*` corpus case fails as "unknown qid"); explicit per-track branches for bounds cases (380-387) and placeholder-preview cases (403-406); the HS floor and the near-copy check (7.4) |
| `tests/answer_leak.mjs` | aliases/usage/default list add `hip` (91, 116, 128); `hip` → `HipEngine` (995, today falls to CppEngine); grader branch (1149); cross-checks hip→cuda and hip→cpp lesson blocks (1191-1201; porting lessons show CUDA code that must not answer a CUDA or C++ item), plus cuda→hip; reveal cross-check (1203) |
| `tests/answer_keys.mjs` | tracks loop and routing checks add `hip` / `HipEngine` (151-188) |
| `tests/redteam.mjs` | whitelist, usage, `ENGINE_OF.hip` (5, 39, 42, 49, 56-58, 69); default `'cpp,cuda,hip'` once `redteam_hip.json` exists |
| `tests/cpp_variants.mjs` | `hip_*` cases (7.5) |
| `tests/cpp_compile_gate.py` | section 7.1 |
| `tools/og_shot.mjs` (27, 67) | `KEY_TRACKS` adds `'hip'`; for `hip` fill **both** cpp and cuda through Intermediate (else HIP stays locked). E4-7's acceptance regenerates `og.png` with it: the image shows seven progress rails (the script fills every track); the default scene stays the CUDA unlock |
| `sw.js` (19) | `CACHE = 'ghost-training-v4.5.0'` |
| `README.md` | badge (4); "Seven tracks ... (350 total)" (13-14); a "How HIP unlocks" paragraph (18-23); "Rust, C++, CUDA and HIP" (31, 45); "all 350 items" (59); legacy codes 47 and 64 (67); a HIP row in the grader table (78: pattern match, ROCm 10.0 HIP-Clang gfx942, wave64, no WMMA, no GPU execution); test commands `--track hip` (124-128); CI list (134); og text (153); content tree (169); docs list adds `docs/HIP-SPEC.md`, `docs/HIP-FACTS.md` (173) |
| `CLAUDE.md` | current state (24); migration keeps `hip` (138); track gating chain (140); seen keys `hip:unlocked`, `hip:announced`, `all:full7`, meaning of `all:full` (151); mirror `cpp\|cuda\|hip` and the writer-marker rule (159); share code 350 bits / 72 characters, legacy 47 and 64 (164-165); docs list |
| `CHANGELOG.md` | v4.5.0 entry with the downgrade note: a v4.4 page reading v4.5 data keeps `hip` as an unknown key, drops `hip_*` ledger items, and its `PromoSeen.list()` returns `[]` once `hip:*` keys exist; v4.5 `reconcile` re-adds them at its next boot, and the one-time "New in v4.5" banner can show once more after such a write (U7). It also states the rollback rule of C7. |

### 3.4 Persistence summary

| Store | v4.5 change | Old page reading v4.5 data |
|---|---|---|
| `ghost.state` | gains `hip` completions and the `tracks` marker; `STATE_VERSION` 4 | v4.3/v4.4 carry `hip` unchanged (D19) and drop `tracks` |
| `ghost.learn` | `hip_*` items | v4.4 drops them on its next ledger write (R3 restores) |
| progress mirror | `hip` mirrored | v4.4 carries the key, stale (R3) |
| `ghost.promo.seen` | `hip:*`, `all:full7`, `hip:announced` | v4.4 `list()` returns `[]`; v4.5 `reconcile` re-adds |
| achievements | `full_clear7`, `hip_unlocked`, `hip_closed` | kept (unknown ids pass `ID_RE`) |
| `ghost.daily.v1` | `picks[day].hip`, `done[day].hip` | v4.4 drops both, for every stored day, the next time a daily is viewed or cleared there; a day on which only HIP was drilled then leaves the streak. HIP completions, stats days and sprint runs stay |
| JSON export | has a `hip` key | an export made by v4.4 or older has none: v4.5 `import` replaces the tracks it holds and keeps this device's HIP progress, and says so (C4) |
| share code | 72-character body | v4.4 rejects it ("wrong length"); accepted limitation, as in v4.3 |


---

## 4. TAG_VOCAB additions

Add to the template's `TAG_VOCAB` (build.py checks its keys against `TRACKS`):

```json
"hip": ["porting", "kernels", "thread-indexing", "launch", "memory-management", "error-handling", "lds", "synchronization", "wavefronts", "lane-masks", "warp-intrinsics", "streams-events", "atomics-reductions", "device-query", "hipify", "cooperative-groups", "performance"]
```

Every tag is used by at least two questions (pattern_qa lint). Use counts in the section 5 bank: `porting` 8, `kernels` 2, `thread-indexing` 3, `launch` 7, `memory-management` 7, `error-handling` 4, `lds` 6, `synchronization` 3, `wavefronts` 14, `lane-masks` 12, `warp-intrinsics` 11, `streams-events` 4, `atomics-reductions` 6, `device-query` 4, `hipify` 3, `cooperative-groups` 2, `performance` 2. `porting`, `wavefronts`, `lane-masks`, `lds`, `hipify` and `device-query` are new relative to the CUDA list; `launch` replaces CUDA's `launch-config` (it also covers the macro); `memory-spaces`, `tiling`, `coalescing` and `tensor-cores` are not used.


---

## 5. Question bank (E4-4)

### 5.1 Field mapping (bank → template)

As CPP-CUDA-SPEC 6.1, with these HIP additions: `hs` → `"hip_specific": true|false` (read by the HS floor check, 7.2); `point` and `near` are spec-only (they document the porting point and the CUDA comparison and are not copied into the template); a reject's `ev` cites evidence for its `compiles` value (a fixture id, A.2 or A.3) and is spec-only; a reject may carry `fails_in` (`"device"` or `"host"`, 7.1), copied to the template's qa reject. `grading.required`, `counts`, `init` and `decl_types` map to `assertion` exactly as for cuda. `hints` are the three-step ladder (nudge, concept, near-miss), copied verbatim. The `checks` lines of A.2 are the gate's `decl_types` static_asserts, generated by the gate, not stored.

### 5.2 Summary

**50 questions, 10 per tier, 39 HIP-specific** (floor 25). Similarity columns: the nearest CUDA key or alternate and the masked-token score (7.4), for the plain mapping of the key, for the worst of all four mappings over the key and its alternates, and at statement level (statements of 6+ tokens, against CUDA keys and alternates); engine column: CudaEngine accepts of the four CUDA spellings (must be 0). Bars (7.4): 0.85 / 0.90 / 0.90, each with a 0.05 margin.

| id | HS | tags | porting point | nearest CUDA, plain | nearest CUDA, any mapping | statement level | engine |
|---|---|---|---|---|---|---|---|
| hip_intro_01 | no | porting, memory-management | hipMalloc is a prefix swap; HIP_CHECK wraps a [[nodiscard]] hipError_t | cuda_ama_09 (0.75) | cuda_ama_09 (0.75, plain) | cuda_ama_09 (0.75, plain, CUDA key) | 0 |
| hip_intro_02 | yes | launch, porting | hipLaunchKernelGGL: five config slots, shared memory and stream are mandatory | cuda_exp_04 (0.40) | cuda_exp_04 (0.40, plain) | cuda_exp_04 (0.40, plain, CUDA key) | 0 |
| hip_intro_03 | yes | porting, memory-management | mapped pinned memory: cudaHostAlloc(..., cudaHostAllocMapped) ports to hipHostMalloc with hipHostMallocMapped; hipHostAlloc is the prefix swap, hipMallocHost is deprecated | cuda_exp_06 (0.57) | cuda_exp_06 (0.57, lane32) | cuda_exp_09 (0.67, plain, CUDA key) | 0 |
| hip_intro_04 | yes | wavefronts, thread-indexing | lane = flattened thread index % warpSize; gfx942 waves have 64 lanes, RDNA 32 | cuda_intro_02 (0.56) | cuda_intro_02 (0.56, lane32) | cuda_ama_10 (0.56, lane32, CUDA key) | 0 |
| hip_intro_05 | yes | error-handling, porting | hipError_t is [[nodiscard]] (on the enum type): discard on purpose with a void cast | cuda_int_04 (0.33) | cuda_int_04 (0.38, lane32) | cuda_int_04 (0.38, lane32, CUDA alternate) | 0 |
| hip_intro_06 | no | error-handling, synchronization | launch errors come from hipGetLastError (returns and clears); then synchronize | cuda_intro_06 (0.32) | cuda_intro_06 (0.32, plain) | cuda_intro_06 (0.50, check, CUDA key) | 0 |
| hip_intro_07 | yes | wavefronts | warpSize is a runtime value (since ROCm 7.0), not constexpr | cuda_exp_02 (0.29) | cuda_exp_02 (0.33, lane32) | cuda_exp_01 (0.38, plain, CUDA alternate) | 0 |
| hip_intro_08 | yes | device-query, wavefronts | host code queries the wave size: hipDeviceAttributeWarpSize (not hipDevAttr*, never warpSize) | cuda_exp_09 (0.52) | cuda_exp_09 (0.52, lane32) | cuda_exp_09 (0.67, plain, CUDA key) | 0 |
| hip_intro_09 | no | kernels, launch | __host__ __device__ helpers port unchanged | cuda_intro_05 (0.57) | cuda_intro_05 (0.57, lane32) | cuda_intro_05 (0.82, plain, CUDA key) | 0 |
| hip_intro_10 | yes | porting, memory-management | cudaFreeHost is hipHostFree (hipFreeHost also exists) | cuda_intro_03 (0.40) | cuda_int_04 (0.44, check) | cuda_int_04 (0.44, check, CUDA alternate) | 0 |
| hip_ama_01 | yes | kernels, thread-indexing, wavefronts | kernel syntax ports unchanged; the wave number is threadIdx.x / warpSize | cuda_intro_02 (0.45) | cuda_intro_02 (0.45, lane32) | cuda_intro_02 (0.59, plain, CUDA key) | 0 |
| hip_ama_02 | yes | lane-masks, wavefronts | __activemask() returns unsigned long long: lane masks are 64-bit | cuda_mas_08 (0.27) | cuda_mas_08 (0.31, lane32) | cuda_intro_06 (0.50, lane32, CUDA key) | 0 |
| hip_ama_03 | yes | lane-masks, warp-intrinsics | __popcll(__ballot(p)): __popc would drop lanes 32-63 | cuda_mas_10 (0.31) | cuda_mas_10 (0.38, lane32) | cuda_mas_10 (0.38, lane32, CUDA key) | 0 |
| hip_ama_04 | no | memory-management, streams-events | managed memory plus an explicit prefetch to one device on a stream | cuda_exp_05 (0.53) | cuda_exp_05 (0.53, lane32) | cuda_ama_09 (0.83, lane32, CUDA key) | 0 |
| hip_ama_05 | yes | launch, lds | hipLaunchKernelGGL argument order: grid, block, LDS bytes, stream | cuda_exp_05 (0.53) | cuda_exp_05 (0.53, lane32) | cuda_exp_05 (0.53, lane32, CUDA key) | 0 |
| hip_ama_06 | yes | wavefronts, launch | wavefronts per block from the runtime warpSize | cuda_intro_05 (0.46) | cuda_intro_05 (0.46, check) | cuda_exp_01 (0.50, warp32, CUDA key) | 0 |
| hip_ama_07 | no | memory-management, streams-events | async memset on a stream | cuda_ama_06 (0.62) | cuda_ama_06 (0.63, check) | cuda_ama_06 (0.63, check, CUDA key) | 0 |
| hip_ama_08 | yes | porting, memory-management | HIP_SYMBOL(x) is an identity macro; hipMemcpyToSymbol takes the variable | cuda_int_04 (0.72) | cuda_int_04 (0.72, plain) | cuda_int_04 (0.72, plain, CUDA key) | 0 |
| hip_ama_09 | yes | atomics-reductions, lds | HIP has no atomicAdd_block: plain atomicAdd on LDS | cuda_exp_03 (0.33) | cuda_exp_03 (0.33, lane32) | cuda_exp_03 (0.40, plain, CUDA key) | 0 |
| hip_ama_10 | yes | wavefronts, lds, thread-indexing | the first lane of each wavefront is threadIdx.x % warpSize == 0 | cuda_exp_01 (0.42) | cuda_exp_01 (0.42, lane32) | cuda_mas_02 (0.39, plain, CUDA key) | 0 |
| hip_int_01 | yes | lds, performance | gfx942 LDS is 64 KiB per workgroup (65536 bytes) | cuda_int_01 (0.67) | cuda_int_01 (0.67, plain) | cuda_int_01 (0.67, plain, CUDA key) | 0 |
| hip_int_02 | yes | lds, wavefronts | static LDS sizes must be constants: size per-wave slots for the smallest wave (32) | cuda_int_01 (0.67) | cuda_int_01 (0.71, lane32) | cuda_int_01 (0.71, lane32, CUDA key) | 0 |
| hip_int_03 | yes | warp-intrinsics, wavefronts, atomics-reductions | wave argmin with the maskless __shfl_down: shuffle the value and its lane together; start at warpSize / 2; default width is warpSize | cuda_mas_10 (0.51) | cuda_mas_01 (0.58, lane32) | cuda_mas_01 (0.58, lane32, CUDA alternate) | 0 |
| hip_int_04 | no | synchronization | __syncthreads_count: a barrier that also counts | cuda_exp_09 (0.30) | cuda_exp_09 (0.30, plain) | cuda_mas_05 (0.45, lane32, CUDA key) | 0 |
| hip_int_05 | yes | lane-masks, warp-intrinsics | *_sync masks must be 64-bit: __activemask() passes, 0xffffffff and -1 fail | cuda_mas_09 (0.33) | cuda_mas_09 (0.33, lane32) | cuda_mas_09 (0.33, lane32, CUDA key) | 0 |
| hip_int_06 | yes | hipify, lane-masks | hipify keeps __shfl_xor_sync and its 32-bit mask: fix the mask by hand | cuda_mas_09 (0.48) | cuda_mas_09 (0.48, plain) | cuda_exp_09 (0.50, plain, CUDA key) | 0 |
| hip_int_07 | yes | device-query, porting | cudaDeviceProp is hipDeviceProp_t (gains _t) | cuda_exp_03 (0.56) | cuda_exp_09 (0.69, lane32) | cuda_exp_09 (0.75, plain, CUDA key) | 0 |
| hip_int_08 | yes | device-query | hipDeviceProp_t::gcnArchName is HIP-only (e.g. gfx942:sramecc+:xnack-) | cuda_mas_06 (0.34) | cuda_mas_06 (0.34, lane32) | cuda_mas_06 (0.34, lane32, CUDA key) | 0 |
| hip_int_09 | yes | warp-intrinsics, wavefronts | the last lane is warpSize - 1 (63 on gfx942), read with the maskless __shfl | cuda_mas_09 (0.73) | cuda_mas_09 (0.80, warp32) | cuda_mas_09 (0.80, warp32, CUDA key) | 0 |
| hip_int_10 | yes | error-handling, porting | cudaErrorMemoryAllocation is hipErrorOutOfMemory (the swap hipErrorMemoryAllocation is a deprecated alias) | cuda_ama_02 (0.49) | cuda_ama_02 (0.49, plain) | cuda_ama_02 (0.72, plain, CUDA key) | 0 |
| hip_exp_01 | no | streams-events, launch | events bracket a stream-ordered macro launch | cuda_exp_04 (0.44) | cuda_exp_04 (0.44, lane32) | cuda_int_04 (0.60, check, CUDA alternate) | 0 |
| hip_exp_02 | no | error-handling | hipPeekAtLastError reads without clearing (hipGetLastError clears) | cuda_intro_06 (0.33) | cuda_intro_06 (0.33, lane32) | cuda_intro_06 (0.67, plain, CUDA key) | 0 |
| hip_exp_03 | yes | lane-masks | a lane bit needs a 64-bit 1: 1ull << lane (lanes reach 63) | cuda_exp_02 (0.24) | cuda_exp_02 (0.33, lane32) | cuda_exp_03 (0.40, lane32, CUDA alternate) | 0 |
| hip_exp_04 | yes | lane-masks, warp-intrinsics | __lanemask_lt() is 64-bit; rank = __popcll(active & __lanemask_lt()) | cuda_intro_06 (0.28) | cuda_intro_06 (0.28, plain) | cuda_ama_05 (0.35, lane32, CUDA key) | 0 |
| hip_exp_05 | yes | lane-masks, warp-intrinsics | __ffsll finds the lowest set bit of a 64-bit mask (1-based) | cuda_intro_05 (0.38) | cuda_intro_05 (0.38, lane32) | cuda_intro_05 (0.38, lane32, CUDA key) | 0 |
| hip_exp_06 | no | streams-events | a non-blocking stream does not synchronize with the null stream | cuda_exp_03 (0.56) | cuda_exp_03 (0.64, plain) | cuda_exp_03 (0.50, plain, CUDA key) | 0 |
| hip_exp_07 | no | memory-management, performance | pitched 2-D allocation: width in bytes, height in rows | cuda_exp_05 (0.71) | cuda_exp_05 (0.71, plain) | cuda_exp_05 (0.71, plain, CUDA key) | 0 |
| hip_exp_08 | yes | lane-masks, warp-intrinsics | __ballot_sync returns 64 bits and needs a 64-bit mask | cuda_mas_09 (0.43) | cuda_mas_09 (0.48, lane32) | cuda_mas_09 (0.48, lane32, CUDA key) | 0 |
| hip_exp_09 | yes | warp-intrinsics, wavefronts | butterfly all-reduce of two results in one loop, with the 64-bit mask and a warpSize / 2 start | cuda_mas_10 (0.59) | cuda_mas_10 (0.68, warp32) | cuda_mas_10 (0.68, warp32, CUDA alternate) | 0 |
| hip_exp_10 | yes | device-query, wavefronts | host code reads the wave size from hipDeviceProp_t::warpSize | cuda_intro_05 (0.71) | cuda_intro_05 (0.71, check) | cuda_intro_05 (0.71, check, CUDA key) | 0 |
| hip_mas_01 | yes | atomics-reductions, lane-masks | wave-aggregated atomic: one atomicAdd per wave, then broadcast the base | cuda_mas_10 (0.47) | cuda_mas_02 (0.48, check) | cuda_mas_09 (0.80, plain, CUDA key) | 0 |
| hip_mas_02 | yes | launch, hipify | a template kernel with a comma breaks the macro: HIP_KERNEL_NAME (or parentheses) | cuda_exp_04 (0.26) | cuda_exp_04 (0.26, plain) | cuda_exp_04 (0.26, plain, CUDA key) | 0 |
| hip_mas_03 | yes | cooperative-groups, wavefronts | cg::tiled_partition<64> is exactly one gfx942 wavefront | cuda_mas_05 (0.44) | cuda_mas_05 (0.44, plain) | cuda_mas_04 (0.42, plain, CUDA key) | 0 |
| hip_mas_04 | yes | cooperative-groups, lane-masks | a 64-lane tile votes into 64 bits: wave.ballot, a 64-bit 1 for the lanes-below mask, __popcll | cuda_mas_10 (0.23) | cuda_mas_10 (0.23, lane32) | cuda_mas_05 (0.33, lane32, CUDA key) | 0 |
| hip_mas_05 | yes | hipify, lane-masks, atomics-reductions | hipify keeps wave32 assumptions: widen the mask, the vote variable and the count, and pick the first lane with warpSize | cuda_mas_02 (0.60) | cuda_mas_02 (0.62, lane32) | cuda_mas_02 (0.74, lane32, CUDA key) | 0 |
| hip_mas_06 | yes | lane-masks, warp-intrinsics | __match_any_sync returns a 64-bit mask of lanes with the same value | cuda_intro_06 (0.32) | cuda_intro_06 (0.34, lane32) | cuda_ama_05 (0.35, lane32, CUDA key) | 0 |
| hip_mas_07 | yes | warp-intrinsics, atomics-reductions | __reduce_add_sync with a 64-bit mask | cuda_mas_09 (0.50) | cuda_mas_09 (0.50, plain) | cuda_mas_09 (0.50, plain, CUDA key) | 0 |
| hip_mas_08 | yes | warp-intrinsics, wavefronts | inclusive wave scan bounded by warpSize; shuffle outside the branch | cuda_mas_01 (0.64) | cuda_mas_01 (0.64, plain) | cuda_mas_01 (0.64, plain, CUDA alternate) | 0 |
| hip_mas_09 | yes | launch, lds | 2-D macro launch with an LDS budget measured against gfx942's 64 KiB | cuda_exp_05 (0.44) | cuda_exp_05 (0.44, lane32) | cuda_exp_05 (0.44, lane32, CUDA key) | 0 |
| hip_mas_10 | no | atomics-reductions, synchronization | host-visible completion: every thread fences at system scope, the block meets at a barrier, then one system-scope atomic; HIP has _system but no _block atomics | cuda_mas_02 (0.58) | cuda_mas_02 (0.58, plain) | cuda_mas_02 (0.73, lane32, CUDA key) | 0 |

### 5.3 The bank (one question per line)

Each line: `id`, `tier`, `tags`, `hs`, `point`, `near` (the CUDA comparison), `prompt`, `ctx`, `canonical`, `alts`, `accept`, `reject` (`input`, `why`, `compiles`, optional `ev`, `fails_in`), `hints` (nudge, concept, near-miss) and `grading`.

```json
{
 "hip": [
  {"id": "hip_intro_01", "tier": "introductory", "tags": ["porting", "memory-management"], "hs": false, "point": "hipMalloc is a prefix swap; HIP_CHECK wraps a [[nodiscard]] hipError_t", "near": "cuda_ama_02 (float, status captured in `cudaError_t err`): different element type, names and error idiom (wrapper, no capture). Not a near-copy. Measured (7.4): plain mapping nearest cuda_ama_09 0.75; any mapping nearest cuda_ama_09 0.75 (plain, key); statement level cuda_ama_09 (0.75, plain, CUDA key); CudaEngine accepts 0.", "prompt": "Ported from CUDA: given double* d_w (declared) and int m, allocate room for m doubles on the GPU with hipMalloc, wrapped in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(int m)", "pre": "double* d_w = nullptr;"}, "canonical": "HIP_CHECK(hipMalloc(&d_w, m * sizeof(double)));", "alts": [], "accept": ["HIP_CHECK(hipMalloc(&d_w, sizeof(double) * m));", "HIP_CHECK(hipMalloc((void**)&d_w, m * sizeof(double)));", "HIP_CHECK(hipMalloc(reinterpret_cast<void**>(&d_w), m * sizeof(double)));"], "reject": [{"input": "hipMalloc(&d_w, m * sizeof(double));", "why": "status dropped: the prompt asks for HIP_CHECK (a bare call only warns: [[nodiscard]] hipError_t)", "compiles": true, "ev": "h22"}, {"input": "HIP_CHECK(cudaMalloc(&d_w, m * sizeof(double)));", "why": "CUDA leftover: cudaMalloc is undeclared in HIP", "compiles": false, "ev": "h33"}, {"input": "HIP_CHECK(hipMalloc(&d_w, m));", "why": "m bytes, not m doubles", "compiles": true}], "hints": ["Same allocation call as CUDA with a hip prefix. The size is in bytes.", "hipMalloc(&ptr, bytes) returns a [[nodiscard]] hipError_t. HIP_CHECK(e) evaluates e once and exits with the error name if it is not hipSuccess. Bytes are count * sizeof(element).", "`HIP_CHECK(hipMalloc(&d_idx, k * sizeof(int)));` allocates k ints into d_idx. Yours allocates m doubles into d_w."], "grading": {"required": ["HIP_CHECK"], "decl_types": {}}},
  {"id": "hip_intro_02", "tier": "introductory", "tags": ["launch", "porting"], "hs": true, "point": "hipLaunchKernelGGL: five config slots, shared memory and stream are mandatory", "near": "cuda_intro_03 (`fill<<<blocks, threads>>>(out, n)`): different kernel and arguments; the graded point is the macro (required), which CUDA does not have. Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_04 0.40; any mapping nearest cuda_exp_04 0.40 (plain, key); statement level cuda_exp_04 (0.40, plain, CUDA key); CudaEngine accepts 0.", "prompt": "Launch kernel saxpy with hipLaunchKernelGGL: dim3(blocks) blocks of dim3(threads) threads, no dynamic shared memory (0), the default stream (0), passing a, x, y and n.", "ctx": {"kind": "fn", "sig": "void _q(float a, const float* x, float* y, int n, int blocks, int threads)", "prelude": "__global__ void saxpy(float a, const float* x, float* y, int n) {}"}, "canonical": "hipLaunchKernelGGL(saxpy, dim3(blocks), dim3(threads), 0, 0, a, x, y, n);", "alts": [], "accept": ["hipLaunchKernelGGL(saxpy, blocks, threads, 0, 0, a, x, y, n);", "hipLaunchKernelGGL(saxpy, dim3(blocks), dim3(threads), 0, nullptr, a, x, y, n);", "hipLaunchKernelGGL(saxpy, dim3(blocks, 1, 1), dim3(threads), 0, 0, a, x, y, n);"], "reject": [{"input": "saxpy<<<blocks, threads>>>(a, x, y, n);", "why": "the same launch, but the prompt asks for the HIP macro (required)", "compiles": true}, {"input": "hipLaunchKernelGGL(saxpy, dim3(blocks), dim3(threads), a, x, y, n);", "why": "shared-memory and stream slots left out: a becomes the byte count and x the stream (detector H-D4b)", "compiles": false}, {"input": "hipLaunchKernelGGL(saxpy, dim3(threads), dim3(blocks), 0, 0, a, x, y, n);", "why": "grid and block swapped", "compiles": true}], "hints": ["HIP's launch macro takes the kernel, the grid, the block, the shared-memory bytes and the stream, then the arguments.", "hipLaunchKernelGGL(k, grid, block, shmem, stream, args...) expands to k<<<grid, block, shmem, stream>>>(args...). Unlike <<<>>>, the shared-memory and stream slots cannot be left out.", "`hipLaunchKernelGGL(zero, dim3(g), dim3(128), 0, 0, buf, len);` launches zero with g blocks of 128. Yours launches saxpy with blocks and threads."], "grading": {"required": ["hipLaunchKernelGGL"], "decl_types": {}}},
  {"id": "hip_intro_03", "tier": "introductory", "tags": ["porting", "memory-management"], "hs": true, "point": "mapped pinned memory: cudaHostAlloc(..., cudaHostAllocMapped) ports to hipHostMalloc with hipHostMallocMapped; hipHostAlloc is the prefix swap, hipMallocHost is deprecated", "near": "cuda_exp_06 (`cudaMallocHost(&h_batch, n * sizeof(float))`, no flags): this key ports a different call (cudaHostAlloc with the mapped flag) to a different HIP function and takes a byte count. Two earlier drafts scored masked similarity 1.00 and 0.85 against cuda_exp_06 and were replaced (A.4). Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_06 0.57; any mapping nearest cuda_exp_06 0.57 (lane32, key); statement level cuda_exp_09 (0.67, plain, CUDA key); CudaEngine accepts 0.", "prompt": "Port this CUDA line to HIP: cudaHostAlloc(&h_stage, bytes, cudaHostAllocMapped); (float* h_stage is declared). Call hipHostMalloc, whose flags are spelled hipHostMalloc*, keep the mapped flag explicit as hipHostMallocMapped, and wrap the call in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(size_t bytes)", "pre": "float* h_stage = nullptr;"}, "canonical": "HIP_CHECK(hipHostMalloc(&h_stage, bytes, hipHostMallocMapped));", "alts": [], "accept": ["HIP_CHECK(hipHostMalloc((void**)&h_stage, bytes, hipHostMallocMapped));", "HIP_CHECK(hipHostMalloc(reinterpret_cast<void**>(&h_stage), bytes, hipHostMallocMapped));"], "reject": [{"input": "HIP_CHECK(hipHostMalloc(&h_stage, bytes));", "why": "the mapped flag is dropped: the prompt asks for the explicit hipHostMallocMapped (required). On AMD the default allocation is already mapped into every GPU's address space, so this is a prompt requirement, not a bug", "compiles": true}, {"input": "HIP_CHECK(hipHostAlloc(&h_stage, bytes, hipHostAllocMapped));", "why": "compiles and is the same allocation (hipHostAllocMapped equals hipHostMallocMapped), but the prompt asks for hipHostMalloc (required)", "compiles": true}, {"input": "HIP_CHECK(hipMallocHost((void**)&h_stage, bytes));", "why": "hipMallocHost is deprecated (\"use hipHostMalloc instead\") and takes no flags", "compiles": true, "ev": "h29"}, {"input": "HIP_CHECK(cudaHostAlloc(&h_stage, bytes, cudaHostAllocMapped));", "why": "CUDA leftover", "compiles": false, "ev": "h33"}], "hints": ["HIP has more than one pinned-memory allocator. The one the prompt names takes flags with its own prefix.", "hipHostMalloc(&ptr, bytes, flags) allocates pinned host memory; its mapped flag is hipHostMallocMapped. cudaHostAlloc also ports as hipHostAlloc; cudaMallocHost's swap hipMallocHost is deprecated.", "`HIP_CHECK(hipHostMalloc(&h_rows, len, hipHostMallocPortable));` pins len bytes for all contexts. Yours maps bytes into h_stage."], "grading": {"required": ["HIP_CHECK", "hipHostMalloc", "hipHostMallocMapped"], "decl_types": {}}},
  {"id": "hip_intro_04", "tier": "introductory", "tags": ["wavefronts", "thread-indexing"], "hs": true, "point": "lane = flattened thread index % warpSize; gfx942 waves have 64 lanes, RDNA 32", "near": "cuda_exp_01 (`int lane = threadIdx.x % 32; int warp = threadIdx.x / 32;`, alternate with warpSize): 1-D, the first of two statements; this key flattens a 2-D block first and requires warpSize (in CUDA the literal 32 is the key and warpSize is tolerated; HIP inverts that). A first draft (`int lane_in_wave = threadIdx.x % warpSize;`) equalled the first statement of that CUDA key under the warp32 mapping (statement-level check, 7.4) and was replaced (A.4). Not a near-copy. Measured (7.4): plain mapping nearest cuda_intro_02 0.56; any mapping nearest cuda_intro_02 0.56 (lane32, key); statement level cuda_ama_10 (0.56, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "A kernel runs with 2-D blocks, and its wavefronts are cut from the flattened thread index threadIdx.y * blockDim.x + threadIdx.x. Declare int lane_in_wave, this thread's position in its wavefront: that index modulo warpSize. A gfx942 wavefront has 64 lanes and an RDNA one 32, so never write the number.", "ctx": {"kind": "fn", "sig": "__global__ void _q(float* out)"}, "canonical": "int lane_in_wave = (threadIdx.y * blockDim.x + threadIdx.x) % warpSize;", "alts": [], "accept": ["const int lane_in_wave = (threadIdx.y * blockDim.x + threadIdx.x) % warpSize;", "int lane_in_wave((threadIdx.y * blockDim.x + threadIdx.x) % warpSize);", "int lane_in_wave = (threadIdx.x + threadIdx.y * blockDim.x) % warpSize;", "int flat = threadIdx.y * blockDim.x + threadIdx.x;\nint lane_in_wave = flat % warpSize;"], "reject": [{"input": "int lane_in_wave = (threadIdx.y * blockDim.x + threadIdx.x) % 32;", "why": "wave32 assumption: on gfx942 lanes 32-63 alias lanes 0-31 (detector H-D12)", "compiles": true}, {"input": "int lane_in_wave = (threadIdx.y * blockDim.x + threadIdx.x) % 64;", "why": "hard-coded wave size: right on gfx942 only (policy H20, detector H-D12)", "compiles": true}, {"input": "int lane_in_wave{(threadIdx.y * blockDim.x + threadIdx.x) % warpSize};", "why": "narrowing in braces: unsigned int to int is a hard error in HIP-Clang", "compiles": false, "ev": "A.3"}, {"input": "int lane_in_wave = threadIdx.x % warpSize;", "why": "ignores threadIdx.y: in a 2-D block the waves are cut from the flattened index", "compiles": true}], "hints": ["A lane number is the flattened thread index modulo the wavefront width. HIP gives you the width as a name.", "Waves are cut from the flattened index y * blockDim.x + x. warpSize is 64 on gfx942 and 32 on RDNA GPUs; code that writes 32 or 64 is right on one family only.", "`int wave_in_block = (threadIdx.y * blockDim.x + threadIdx.x) / warpSize;` numbers the waves. Yours numbers the lanes, named lane_in_wave."], "grading": {"required": [], "decl_types": {"lane_in_wave": {"type": "int", "deduce": "unsigned int prvalue"}}}},
  {"id": "hip_intro_05", "tier": "introductory", "tags": ["error-handling", "porting"], "hs": true, "point": "hipError_t is [[nodiscard]] (on the enum type): discard on purpose with a void cast", "near": "none: the CUDA bank has no cudaFree item, and cudaError_t is not [[nodiscard]]. Measured (7.4): plain mapping nearest cuda_int_04 0.33; any mapping nearest cuda_int_04 0.38 (lane32, alt1); statement level cuda_int_04 (0.38, lane32, CUDA alternate); CudaEngine accepts 0.", "prompt": "Cleanup code frees d_tmp and deliberately ignores the result. hipError_t is [[nodiscard]] in HIP, so a bare call warns. Call hipFree on d_tmp with the result cast to void.", "ctx": {"kind": "fn", "sig": "void _q()", "pre": "float* d_tmp = nullptr;"}, "canonical": "(void)hipFree(d_tmp);", "alts": ["static_cast<void>(hipFree(d_tmp));"], "accept": ["(void) hipFree(d_tmp);", "(void)hipFree(d_tmp); // cleanup: result ignored on purpose"], "reject": [{"input": "hipFree(d_tmp);", "why": "the bare call warns (ignoring a [[nodiscard]] hipError_t); the prompt asks for the void cast (required `void`)", "compiles": true, "ev": "h22"}, {"input": "(void)hipFree(&d_tmp);", "why": "frees the address of the pointer variable, not the buffer", "compiles": true}, {"input": "(void)cudaFree(d_tmp);", "why": "CUDA leftover", "compiles": false, "ev": "h33"}], "hints": ["A cast can tell the compiler that throwing a value away is deliberate.", "HIP declares hipError_t as an enum marked [[nodiscard]] (C++17), so every runtime call that is not checked warns. Casting the call to void silences that one warning on purpose.", "`(void)hipStreamDestroy(side);` ignores a destroy result on purpose. Yours frees d_tmp."], "grading": {"required": ["void"], "decl_types": {}}},
  {"id": "hip_intro_06", "tier": "introductory", "tags": ["error-handling", "synchronization"], "hs": false, "point": "launch errors come from hipGetLastError (returns and clears); then synchronize", "near": "cuda_ama_05 (capture cudaGetLastError, print it) and cuda_intro_06 (capture the sync status): this key is the macro pair with no capture or print. Not a near-copy. Measured (7.4): plain mapping nearest cuda_intro_06 0.32; any mapping nearest cuda_intro_06 0.32 (plain, key); statement level cuda_intro_06 (0.50, check, CUDA key); CudaEngine accepts 0.", "prompt": "Right after the launch, check it with the call that returns and clears the last error, then wait for all work on the device to finish. Wrap each call in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(float* x, int n)", "pre": "scale<<<(n + 255) / 256, 256>>>(x, 2.0f, n);", "prelude": "__global__ void scale(float* x, float a, int n) {}"}, "canonical": "HIP_CHECK(hipGetLastError());\nHIP_CHECK(hipDeviceSynchronize());", "alts": [], "accept": ["HIP_CHECK(hipGetLastError());\n  HIP_CHECK(hipDeviceSynchronize());", "HIP_CHECK( hipGetLastError() );\nHIP_CHECK( hipDeviceSynchronize() );"], "reject": [{"input": "HIP_CHECK(hipDeviceSynchronize());", "why": "a bad launch configuration is reported by hipGetLastError, not by the sync", "compiles": true}, {"input": "HIP_CHECK(hipPeekAtLastError());\nHIP_CHECK(hipDeviceSynchronize());", "why": "Peek leaves the error set; the prompt asks for the call that clears it", "compiles": true}, {"input": "HIP_CHECK(hipGetLastError);\nHIP_CHECK(hipDeviceSynchronize());", "why": "names the function instead of calling it", "compiles": false}], "hints": ["Two checks: one for the launch itself, one for the kernel run. Order matters.", "A launch returns nothing. hipGetLastError returns the last launch or API error in this thread and resets it to hipSuccess; hipDeviceSynchronize waits and returns faults from inside the kernel.", "A checker that only needs one stream finishes with `HIP_CHECK(hipStreamSynchronize(side));`. Yours checks the launch status first, then waits for the whole device."], "grading": {"required": ["HIP_CHECK"], "counts": {"HIP_CHECK": 2}, "decl_types": {}}},
  {"id": "hip_intro_07", "tier": "introductory", "tags": ["wavefronts"], "hs": true, "point": "warpSize is a runtime value (since ROCm 7.0), not constexpr", "near": "none: no CUDA key uses warpSize / 2 (cuda_mas_01 dropped it as an accept). Measured (7.4): plain mapping nearest cuda_exp_02 0.29; any mapping nearest cuda_exp_02 0.33 (lane32, key); statement level cuda_exp_01 (0.38, plain, CUDA alternate); CudaEngine accepts 0.", "prompt": "warpSize is a runtime value in HIP, not a constexpr. Inside a kernel, declare int half_wave as warpSize / 2.", "ctx": {"kind": "fn", "sig": "__global__ void _q(float* out)"}, "canonical": "int half_wave = warpSize / 2;", "alts": ["int half_wave = warpSize >> 1;"], "accept": ["const int half_wave = warpSize / 2;", "auto half_wave = warpSize / 2;", "int half_wave{warpSize / 2};", "int half_wave = (int)warpSize / 2;"], "reject": [{"input": "constexpr int half_wave = warpSize / 2;", "why": "warpSize is not a constant expression since ROCm 7.0", "compiles": false, "ev": "h02"}, {"input": "int half_wave = 16;", "why": "half of a wave32; gfx942 waves have 64 lanes", "compiles": true}, {"input": "int half_wave = 32;", "why": "right on gfx942 only (policy H20: no hard-coded wave size)", "compiles": true}], "hints": ["Divide the wave width HIP gives you. Do not ask the compiler to treat it as a constant.", "Before ROCm 7.0 warpSize was constexpr. Now it is a device-side object read at run time (still folded early), so constexpr int w = warpSize no longer compiles. A plain int works.", "`int quarter = warpSize / 4;` is a quarter wave. Yours is half a wave, named half_wave."], "grading": {"required": [], "decl_types": {"half_wave": {"type": "int", "deduce": "int prvalue"}}}},
  {"id": "hip_intro_08", "tier": "introductory", "tags": ["device-query", "wavefronts"], "hs": true, "point": "host code queries the wave size: hipDeviceAttributeWarpSize (not hipDevAttr*, never warpSize)", "near": "none: the CUDA bank has no device-attribute item. Measured (7.4): plain mapping nearest cuda_exp_09 0.52; any mapping nearest cuda_exp_09 0.52 (lane32, key); statement level cuda_exp_09 (0.67, plain, CUDA key); CudaEngine accepts 0.", "prompt": "Host code cannot read warpSize: it is a device-side object. Given int dev and int w, fill w with the wavefront size of device dev using hipDeviceGetAttribute and hipDeviceAttributeWarpSize, wrapped in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(int dev)", "pre": "int w = 0;"}, "canonical": "HIP_CHECK(hipDeviceGetAttribute(&w, hipDeviceAttributeWarpSize, dev));", "alts": [], "accept": ["HIP_CHECK(hipDeviceGetAttribute(&w, hipDeviceAttributeWarpSize, dev) );", "HIP_CHECK(hipDeviceGetAttribute(&w,\n                              hipDeviceAttributeWarpSize, dev));"], "reject": [{"input": "w = warpSize;", "why": "warpSize in host code: passes -fsyntax-only only when device code alone is checked, fails host + device -fsyntax-only and host codegen; H-D11 names it, but the required HIP_CHECK check fires first on this input", "compiles": false, "ev": "A.5, h04c", "fails_in": "host"}, {"input": "HIP_CHECK(hipDeviceGetAttribute(&w, hipDevAttrWarpSize, dev));", "why": "CUDA-style enum name: HIP spells it hipDeviceAttributeWarpSize", "compiles": false}, {"input": "HIP_CHECK(hipDeviceGetAttribute(&w, hipDeviceAttributeWarpSize, 0));", "why": "queries device 0, not dev", "compiles": true}], "hints": ["Ask the runtime for one device attribute. The attribute names start hipDeviceAttribute.", "hipDeviceGetAttribute(&value, attribute, device) fills one int. CUDA's cudaDevAttrX becomes hipDeviceAttributeX. On the host this is how you learn the wave size; warpSize only exists in device code.", "`HIP_CHECK(hipDeviceGetAttribute(&cus, hipDeviceAttributeMultiprocessorCount, gpu));` reads the compute-unit count. Yours reads the wave size of dev into w."], "grading": {"required": ["HIP_CHECK"], "decl_types": {}}},
  {"id": "hip_intro_09", "tier": "introductory", "tags": ["kernels", "launch"], "hs": false, "point": "__host__ __device__ helpers port unchanged", "near": "cuda_intro_09 (`__host__ __device__ float relu`) and cuda_intro_05 (ceil division as a declaration): combines the two into a new function with a different name and body. Not a near-copy of either key. Measured (7.4): plain mapping nearest cuda_intro_05 0.57; any mapping nearest cuda_intro_05 0.57 (lane32, key); statement level cuda_intro_05 (0.82, plain, CUDA key); CudaEngine accepts 0.", "prompt": "Grid sizing is shared by host code and kernels. Define ceil_div so both can call it: it takes int a and int b and returns (a + b - 1) / b.", "ctx": {"kind": "item"}, "canonical": "__host__ __device__ int ceil_div(int a, int b) { return (a + b - 1) / b; }", "alts": [], "accept": ["__device__ __host__ int ceil_div(int a, int b) { return (a + b - 1) / b; }", "__host__ __device__ int ceil_div(int a, int b) { return (b - 1 + a) / b; }", "__host__ __device__ inline int ceil_div(int a, int b) {\n    return (a + b - 1) / b;\n}"], "reject": [{"input": "__device__ int ceil_div(int a, int b) { return (a + b - 1) / b; }", "why": "device-only: host code cannot call it", "compiles": true}, {"input": "__host__ __device__ int ceil_div(int a, int b) { return a / b + 1; }", "why": "one too many when b divides a", "compiles": true}, {"input": "__global__ int ceil_div(int a, int b) { return (a + b - 1) / b; }", "why": "a kernel must return void", "compiles": false}], "hints": ["One function, two kinds of caller. Combine the two execution-space qualifiers.", "__host__ __device__ compiles a function for the CPU and the GPU. HIP keeps CUDA's qualifiers unchanged. Ceiling division adds b - 1 before dividing.", "`__host__ __device__ int round_up(int v, int m) { return (v + m - 1) / m * m; }` rounds v up to a multiple. Yours returns the count, named ceil_div."], "grading": {"required": [], "decl_types": {"a": {"type": "int"}, "b": {"type": "int"}}}},
  {"id": "hip_intro_10", "tier": "introductory", "tags": ["porting", "memory-management"], "hs": true, "point": "cudaFreeHost is hipHostFree (hipFreeHost also exists)", "near": "none: the CUDA bank has no cudaFreeHost item. Measured (7.4): plain mapping nearest cuda_intro_03 0.40; any mapping nearest cuda_int_04 0.44 (check, alt1); statement level cuda_int_04 (0.44, check, CUDA alternate); CudaEngine accepts 0.", "prompt": "Free the pinned host buffer h_stage that hipHostMalloc allocated, with HIP's name for cudaFreeHost, wrapped in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(float* h_stage)"}, "canonical": "HIP_CHECK(hipHostFree(h_stage));", "alts": ["HIP_CHECK(hipFreeHost(h_stage));"], "accept": ["HIP_CHECK( hipHostFree(h_stage) );", "HIP_CHECK(hipHostFree(h_stage)); // pinned buffer released"], "reject": [{"input": "HIP_CHECK(hipFree(h_stage));", "why": "hipFree is for device allocations; pinned host memory goes back through hipHostFree", "compiles": true}, {"input": "HIP_CHECK(cudaFreeHost(h_stage));", "why": "CUDA leftover", "compiles": false, "ev": "h33"}, {"input": "free(h_stage);", "why": "the C allocator did not allocate it", "compiles": true}], "hints": ["Pinned memory is freed by the partner of the call that allocated it.", "The pinned-host pair in HIP is hipHostMalloc / hipHostFree (CUDA: cudaMallocHost / cudaFreeHost). hipFreeHost, the plain prefix swap, is also current; hipFree is only for device memory.", "`HIP_CHECK(hipFree(d_rows));` releases a device buffer. Pinned host memory goes back through the partner of hipHostMalloc, not through hipFree."], "grading": {"required": ["HIP_CHECK"], "decl_types": {}}},
  {"id": "hip_ama_01", "tier": "amateur", "tags": ["kernels", "thread-indexing", "wavefronts"], "hs": true, "point": "kernel syntax ports unchanged; the wave number is threadIdx.x / warpSize", "near": "cuda_ama_08 / cuda_ama_07 (guarded 1-D elementwise kernels): this kernel has no guard and stores the wave index. cuda_exp_01 computes the same index as threadIdx.x / 32 (key) or threadIdx.x / warpSize (alternate); here it sits inside a whole kernel definition, and as in hip_intro_04 the HIP point inverts CUDA's (warpSize required, 32 rejected). A first draft (a clamp kernel) scored masked similarity 0.88 against cuda_ama_08 and was replaced. Not a near-copy. Measured (7.4): plain mapping nearest cuda_intro_02 0.45; any mapping nearest cuda_intro_02 0.45 (lane32, key); statement level cuda_intro_02 (0.59, plain, CUDA key); CudaEngine accepts 0.", "prompt": "Kernel syntax ports to HIP unchanged. Define kernel wave_of(int* out), launched with exactly one thread per element of out, whose body stores in out[blockIdx.x * blockDim.x + threadIdx.x] the index of this thread's wavefront within its block, threadIdx.x / warpSize.", "ctx": {"kind": "item"}, "canonical": "__global__ void wave_of(int* out) {\n    out[blockIdx.x * blockDim.x + threadIdx.x] = threadIdx.x / warpSize;\n}", "alts": [], "accept": ["__global__ void wave_of(int* out) { out[blockDim.x * blockIdx.x + threadIdx.x] = threadIdx.x / warpSize; }", "__global__ void wave_of(int* out) {\n    out[threadIdx.x + blockIdx.x * blockDim.x] = threadIdx.x / warpSize;\n}", "__global__ void wave_of(int* out) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    out[i] = threadIdx.x / warpSize;\n}"], "reject": [{"input": "__global__ void wave_of(int* out) {\n    out[blockIdx.x * blockDim.x + threadIdx.x] = threadIdx.x / 32;\n}", "why": "wave32 assumption: on gfx942 threads 32-63 are still wave 0", "compiles": true}, {"input": "__global__ void wave_of(int* out) {\n    out[blockIdx.x * blockDim.x + threadIdx.x] = threadIdx.x % warpSize;\n}", "why": "the lane, not the wave", "compiles": true}, {"input": "__device__ void wave_of(int* out) {\n    out[blockIdx.x * blockDim.x + threadIdx.x] = threadIdx.x / warpSize;\n}", "why": "a __device__ function cannot be launched", "compiles": true}], "hints": ["A HIP kernel looks exactly like a CUDA one. Wave numbers come from dividing by the wave width.", "__global__ void, blockIdx / blockDim / threadIdx and the global index formula port unchanged. Within a block, threads 0 to warpSize - 1 are wave 0, the next warpSize are wave 1, and so on.", "`__global__ void lane_of(int* out) { out[blockIdx.x * blockDim.x + threadIdx.x] = threadIdx.x % warpSize; }` stores lanes. Yours stores wave numbers, named wave_of."], "grading": {"required": [], "decl_types": {"out": {"type": "int*"}}}},
  {"id": "hip_ama_02", "tier": "amateur", "tags": ["lane-masks", "wavefronts"], "hs": true, "point": "__activemask() returns unsigned long long: lane masks are 64-bit", "near": "none: no CUDA item uses __activemask. Measured (7.4): plain mapping nearest cuda_mas_08 0.27; any mapping nearest cuda_mas_08 0.31 (lane32, key); statement level cuda_intro_06 (0.50, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "Inside a kernel, record which lanes of this wavefront are active: declare unsigned long long active from __activemask(). HIP lane masks are 64-bit, even on wave32 GPUs.", "ctx": {"kind": "fn", "sig": "__global__ void _q(int* out)"}, "canonical": "unsigned long long active = __activemask();", "alts": [], "accept": ["const unsigned long long active = __activemask();", "auto active = __activemask();", "unsigned long long active{__activemask()};", "long long unsigned active = __activemask();"], "reject": [{"input": "unsigned active = __activemask();", "why": "keeps lanes 0-31 only (-Werror=shorten-64-to-32; H-D7's case, but detector 7's type check fires first: the prompt states the type)", "compiles": false, "ev": "h13s"}, {"input": "unsigned int active{__activemask()};", "why": "brace narrowing from unsigned long long", "compiles": false, "ev": "h38"}, {"input": "unsigned long long active = __activemask;", "why": "names the function instead of calling it", "compiles": false}], "hints": ["The active-lane mask has one bit per lane. How many lanes can a gfx942 wavefront have?", "Every HIP lane mask is a 64-bit unsigned long long, also on wave32 targets. A 32-bit unsigned silently drops lanes 32-63 of a wave64.", "`unsigned long long voters = __ballot(ok);` stores a 64-bit ballot. Yours stores the active-lane mask in active."], "grading": {"required": [], "decl_types": {"active": {"type": "unsigned long long", "deduce": "unsigned long long prvalue"}}}},
  {"id": "hip_ama_03", "tier": "amateur", "tags": ["lane-masks", "warp-intrinsics"], "hs": true, "point": "__popcll(__ballot(p)): __popc would drop lanes 32-63", "near": "none: no CUDA item uses a ballot or a population count. Measured (7.4): plain mapping nearest cuda_mas_10 0.31; any mapping nearest cuda_mas_10 0.38 (lane32, key); statement level cuda_mas_10 (0.38, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "Given float score (this thread's), declare int voters: the number of lanes in the wavefront with score > 0.5f, from __ballot and the 64-bit population count __popcll.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* scores)", "pre": "float score = scores[blockIdx.x * blockDim.x + threadIdx.x];"}, "canonical": "int voters = __popcll(__ballot(score > 0.5f));", "alts": [], "accept": ["const int voters = __popcll(__ballot(score > 0.5f));", "int voters = __popcll(__ballot(0.5f < score));", "unsigned long long hot = __ballot(score > 0.5f);\nint voters = __popcll(hot);"], "reject": [{"input": "int voters = __popc(__ballot(score > 0.5f));", "why": "__popc takes 32 bits: lanes 32-63 are dropped (gate -Werror=shorten-64-to-32; detector H-D7)", "compiles": false, "ev": "h13s"}, {"input": "int voters = __popcll(__ballot_sync(0xffffffff, score > 0.5f));", "why": "32-bit mask: HIP static_asserts a 64-bit mask", "compiles": false, "ev": "h10"}, {"input": "int voters = __popcll(__ballot(score >= 0.5f));", "why": ">= counts 0.5f too", "compiles": true}, {"input": "auto voters = __popcll(__ballot(score > 0.5f));", "why": "__popcll returns unsigned int in HIP, so auto does not make voters an int (D14)", "compiles": true, "ev": "A.2 static_assert"}], "hints": ["A ballot gives one bit per lane; counting the set bits counts the lanes.", "__ballot(p) returns a 64-bit mask of the lanes where p is true. __popc counts 32 bits and __popcll counts 64, so only __popcll sees all of a wave64.", "`int idle = __popcll(__ballot(work == 0));` counts idle lanes. Yours counts lanes whose score is above 0.5f."], "grading": {"required": [], "decl_types": {"voters": {"type": "int", "deduce": "unsigned int prvalue"}}}},
  {"id": "hip_ama_04", "tier": "amateur", "tags": ["memory-management", "streams-events"], "hs": false, "point": "managed memory plus an explicit prefetch to one device on a stream", "near": "cuda_ama_09 (`cudaMallocManaged(&data, n * sizeof(float))`): the first statement is the same kind of call on ints; this key adds the prefetch on a stream and the wrapper. Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_05 0.53; any mapping nearest cuda_exp_05 0.53 (lane32, key); statement level cuda_ama_09 (0.83, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "Given int* counts (declared), int n, int dev and hipStream_t s: allocate n ints of managed memory with hipMallocManaged, then prefetch them to device dev on stream s with hipMemPrefetchAsync. Wrap both calls in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(int n, int dev, hipStream_t s)", "pre": "int* counts = nullptr;"}, "canonical": "HIP_CHECK(hipMallocManaged(&counts, n * sizeof(int)));\nHIP_CHECK(hipMemPrefetchAsync(counts, n * sizeof(int), dev, s));", "alts": [], "accept": ["HIP_CHECK(hipMallocManaged(&counts, n * sizeof(int), hipMemAttachGlobal));\nHIP_CHECK(hipMemPrefetchAsync(counts, n * sizeof(int), dev, s));", "HIP_CHECK(hipMallocManaged(&counts, sizeof(int) * n));\nHIP_CHECK(hipMemPrefetchAsync(counts, sizeof(int) * n, dev, s));", "size_t bytes = n * sizeof(int);\nHIP_CHECK(hipMallocManaged(&counts, bytes));\nHIP_CHECK(hipMemPrefetchAsync(counts, bytes, dev, s));"], "reject": [{"input": "HIP_CHECK(hipMemPrefetchAsync(counts, n * sizeof(int), dev, s));\nHIP_CHECK(hipMallocManaged(&counts, n * sizeof(int)));", "why": "prefetches before the allocation exists", "compiles": true}, {"input": "HIP_CHECK(hipMallocManaged(&counts, n * sizeof(int)));\nHIP_CHECK(hipMemPrefetchAsync(counts, n * sizeof(int), dev, 0));", "why": "prefetches on the null stream, not s", "compiles": true}, {"input": "HIP_CHECK(hipMalloc(&counts, n * sizeof(int)));\nHIP_CHECK(hipMemPrefetchAsync(counts, n * sizeof(int), dev, s));", "why": "device memory is not managed: the host cannot touch it", "compiles": true}], "hints": ["Allocate first, then move the pages to the GPU before the kernel needs them.", "hipMallocManaged gives one pointer valid on host and device (flags default to hipMemAttachGlobal). hipMemPrefetchAsync(ptr, bytes, device, stream) migrates the pages ahead of use.", "`HIP_CHECK(hipMallocManaged(&ids, k * sizeof(long)));` then `HIP_CHECK(hipMemPrefetchAsync(ids, k * sizeof(long), gpu, side));` stages k longs. Yours stages n ints on s."], "grading": {"required": ["HIP_CHECK"], "counts": {"HIP_CHECK": 2}, "decl_types": {}}},
  {"id": "hip_ama_05", "tier": "amateur", "tags": ["launch", "lds"], "hs": true, "point": "hipLaunchKernelGGL argument order: grid, block, LDS bytes, stream", "near": "cuda_int_08 (`softmax<<<rows, threads, threads * sizeof(float)>>>(x, cols)`) and cuda_exp_04 (stream launch): different kernel, LDS expression and arguments, and the macro form is required. Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_05 0.53; any mapping nearest cuda_exp_05 0.53 (lane32, key); statement level cuda_exp_05 (0.53, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "Launch pair_sum with hipLaunchKernelGGL: dim3(blocks) blocks of dim3(256) threads, dynamic LDS for two 256-float arrays (2 * 256 * sizeof(float) bytes), on stream s, passing a, b, out and n.", "ctx": {"kind": "fn", "sig": "void _q(const float* a, const float* b, float* out, int n, int blocks, hipStream_t s)", "prelude": "__global__ void pair_sum(const float* a, const float* b, float* out, int n) {}"}, "canonical": "hipLaunchKernelGGL(pair_sum, dim3(blocks), dim3(256), 2 * 256 * sizeof(float), s, a, b, out, n);", "alts": [], "accept": ["hipLaunchKernelGGL(pair_sum, blocks, 256, 2 * 256 * sizeof(float), s, a, b, out, n);", "hipLaunchKernelGGL(pair_sum, dim3(blocks), dim3(256, 1, 1), 2 * 256 * sizeof(float), s, a, b, out, n);", "hipLaunchKernelGGL(pair_sum, dim3(blocks), dim3(256), 2048, s, a, b, out, n);"], "reject": [{"input": "hipLaunchKernelGGL(pair_sum, dim3(blocks), dim3(256), s, 2 * 256 * sizeof(float), a, b, out, n);", "why": "LDS bytes and stream swapped", "compiles": false}, {"input": "pair_sum<<<blocks, 256, 2 * 256 * sizeof(float), s>>>(a, b, out, n);", "why": "the same launch, but the prompt asks for the HIP macro (required)", "compiles": true}, {"input": "hipLaunchKernelGGL(pair_sum, dim3(blocks), dim3(256), 2 * 256, s, a, b, out, n);", "why": "512 bytes, not 512 floats", "compiles": true}], "hints": ["The macro's fourth and fifth slots are the LDS bytes and the stream, in that order.", "hipLaunchKernelGGL(k, grid, block, ldsBytes, stream, args...). Dynamic LDS (extern __shared__) is sized in bytes by the launch, so two arrays of 256 floats need 2 * 256 * sizeof(float).", "`hipLaunchKernelGGL(scan, dim3(g), dim3(128), 128 * sizeof(int), side, v, len);` gives scan 128 ints of LDS on side. Yours launches pair_sum."], "grading": {"required": ["hipLaunchKernelGGL"], "decl_types": {}}},
  {"id": "hip_ama_06", "tier": "amateur", "tags": ["wavefronts", "launch"], "hs": true, "point": "wavefronts per block from the runtime warpSize", "near": "cuda_intro_05 (`(n + threads - 1) / threads`): same ceil-division idiom on different operands; the point is the runtime wave width. Not a near-copy. Measured (7.4): plain mapping nearest cuda_intro_05 0.46; any mapping nearest cuda_intro_05 0.46 (check, key); statement level cuda_exp_01 (0.50, warp32, CUDA key); CudaEngine accepts 0.", "prompt": "Inside a kernel, declare int waves: how many wavefronts the block has, rounding up, from blockDim.x and warpSize.", "ctx": {"kind": "fn", "sig": "__global__ void _q(float* out)"}, "canonical": "int waves = (blockDim.x + warpSize - 1) / warpSize;", "alts": ["int waves = blockDim.x / warpSize + (blockDim.x % warpSize != 0);"], "accept": ["const int waves = (blockDim.x + warpSize - 1) / warpSize;", "int waves = (warpSize - 1 + blockDim.x) / warpSize;", "int waves = (blockDim.x - 1 + warpSize) / warpSize;"], "reject": [{"input": "int waves = blockDim.x / warpSize;", "why": "rounds down: a partial wave is lost", "compiles": true}, {"input": "int waves = (blockDim.x + 63) / 64;", "why": "hard-coded wave size (policy H20)", "compiles": true}, {"input": "int waves = (blockDim.x + 31) / 32;", "why": "wave32 assumption: twice the count on gfx942", "compiles": true}], "hints": ["Ceiling-divide the block size by the wave width.", "A block of blockDim.x threads runs as ceil(blockDim.x / warpSize) wavefronts: 4 for 256 threads on gfx942, 8 on RDNA. Integer ceiling division adds divisor - 1 first.", "`int tiles = (len + width - 1) / width;` rounds up for tiles of width. Yours divides blockDim.x by warpSize."], "grading": {"required": [], "decl_types": {"waves": {"type": "int", "deduce": "unsigned int prvalue"}}}},
  {"id": "hip_ama_07", "tier": "amateur", "tags": ["memory-management", "streams-events"], "hs": false, "point": "async memset on a stream", "near": "cuda_ama_06 (`cudaMemset(d_grad, 0, n * sizeof(float))`): synchronous and float; this is the stream-ordered async call on unsigned ints. Not a near-copy. Measured (7.4): plain mapping nearest cuda_ama_06 0.62; any mapping nearest cuda_ama_06 0.63 (check, key); statement level cuda_ama_06 (0.63, check, CUDA key); CudaEngine accepts 0.", "prompt": "Zero the device histogram d_hist (bins unsigned ints) asynchronously on stream s with hipMemsetAsync, wrapped in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(unsigned int* d_hist, int bins, hipStream_t s)"}, "canonical": "HIP_CHECK(hipMemsetAsync(d_hist, 0, bins * sizeof(unsigned int), s));", "alts": [], "accept": ["HIP_CHECK(hipMemsetAsync(d_hist, 0, sizeof(unsigned int) * bins, s));", "HIP_CHECK(hipMemsetAsync(d_hist, 0, bins * sizeof(unsigned), s));"], "reject": [{"input": "HIP_CHECK(hipMemsetAsync(d_hist, 0, bins, s));", "why": "bins bytes, not bins unsigned ints", "compiles": true}, {"input": "HIP_CHECK(hipMemset(d_hist, 0, bins * sizeof(unsigned int)));", "why": "not ordered on s", "compiles": true}, {"input": "HIP_CHECK(hipMemsetAsync(d_hist, 0, bins * sizeof(unsigned int)));", "why": "the stream defaults to the null stream, not s", "compiles": true}], "hints": ["The async memset takes the same three arguments as hipMemset, plus a stream.", "hipMemsetAsync(ptr, byteValue, bytes, stream) queues the fill on stream, so it runs in order with that stream's kernels and copies. The size is in bytes.", "`HIP_CHECK(hipMemsetAsync(d_flags, 0, k * sizeof(int), side));` clears k ints on side. Yours clears bins unsigned ints on s."], "grading": {"required": ["HIP_CHECK"], "decl_types": {}}},
  {"id": "hip_ama_08", "tier": "amateur", "tags": ["porting", "memory-management"], "hs": true, "point": "HIP_SYMBOL(x) is an identity macro; hipMemcpyToSymbol takes the variable", "near": "cuda_int_04 (`cudaMemcpyToSymbol(conv_w, h_w, 9 * sizeof(float))`): an array upload; this uploads a scalar through its address with HIP_SYMBOL. Different names and size. Not a near-copy. Measured (7.4): plain mapping nearest cuda_int_04 0.72; any mapping nearest cuda_int_04 0.72 (plain, key); statement level cuda_int_04 (0.72, plain, CUDA key); CudaEngine accepts 0.", "prompt": "Set the __constant__ float eps from host float h_eps with hipMemcpyToSymbol, naming the symbol through HIP_SYMBOL as hipify writes it (HIP_SYMBOL expands to its argument), wrapped in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(float h_eps)", "prelude": "__constant__ float eps;"}, "canonical": "HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(eps), &h_eps, sizeof(float)));", "alts": [], "accept": ["HIP_CHECK(hipMemcpyToSymbol(eps, &h_eps, sizeof(float)));", "HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(eps), &h_eps, sizeof(float), 0, hipMemcpyHostToDevice));", "HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(eps), &h_eps, sizeof(h_eps)));", "HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(eps), &h_eps, sizeof(eps)));"], "reject": [{"input": "HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(eps), h_eps, sizeof(float)));", "why": "passes the float, not its address", "compiles": false}, {"input": "HIP_CHECK(hipMemcpy(&eps, &h_eps, sizeof(float), hipMemcpyHostToDevice));", "why": "host code's &eps is not the device address of the symbol", "compiles": true}, {"input": "HIP_CHECK(hipMemcpyFromSymbol(&h_eps, HIP_SYMBOL(eps), sizeof(float)));", "why": "copies the wrong way", "compiles": true}], "hints": ["A __constant__ variable is set through the symbol API, not hipMemcpy. The source is a host address.", "hipMemcpyToSymbol(symbol, src, bytes) copies host bytes into a device symbol. HIP_SYMBOL(x) is defined as x; hipify, the script that renames CUDA code to HIP, adds it so code also builds for NVIDIA.", "`HIP_CHECK(hipMemcpyFromSymbol(&h_scale, HIP_SYMBOL(scale), sizeof(double)));` reads a double back to the host. Yours copies the other way, into eps from h_eps."], "grading": {"required": ["HIP_CHECK"], "decl_types": {}}},
  {"id": "hip_ama_09", "tier": "amateur", "tags": ["atomics-reductions", "lds"], "hs": true, "point": "HIP has no atomicAdd_block: plain atomicAdd on LDS", "near": "cuda_mas_02 (`if (threadIdx.x == 0) atomicAdd(total, block_count)`): a guarded global counter; this is an LDS histogram increment. Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_03 0.33; any mapping nearest cuda_exp_03 0.33 (lane32, alt1); statement level cuda_exp_03 (0.40, plain, CUDA key); CudaEngine accepts 0.", "prompt": "Given __shared__ unsigned int bins[256] and int b (this thread's bin), add 1 to bins[b] atomically. CUDA code often writes atomicAdd_block here; HIP has no _block variants, and atomicAdd on LDS already stays inside the block.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const unsigned char* in)", "pre": "__shared__ unsigned int bins[256];\nint b = in[blockIdx.x * blockDim.x + threadIdx.x];"}, "canonical": "atomicAdd(&bins[b], 1u);", "alts": ["atomicAdd(&bins[b], 1);"], "accept": ["(void)atomicAdd(&bins[b], 1u);", "atomicAdd(&bins[b], 1U);"], "reject": [{"input": "atomicAdd_block(&bins[b], 1u);", "why": "HIP has no _block atomics", "compiles": false, "ev": "HDR amd_hip_atomic.h"}, {"input": "bins[b] += 1;", "why": "a data race between threads with the same bin", "compiles": true}, {"input": "atomicAdd(bins[b], 1u);", "why": "passes the value, not its address", "compiles": false}], "hints": ["Many threads may hit the same bin. Use the atomic add, and pass the bin's address.", "HIP provides atomicAdd and the _system variants but no _block ones. An atomic on __shared__ (LDS) memory is only visible inside the block anyway, so plain atomicAdd is the port.", "`atomicAdd(&counts[k], 2u);` adds 2 to bin k. Yours adds 1 to bins[b]."], "grading": {"required": [], "decl_types": {}}},
  {"id": "hip_ama_10", "tier": "amateur", "tags": ["wavefronts", "lds", "thread-indexing"], "hs": true, "point": "the first lane of each wavefront is threadIdx.x % warpSize == 0", "near": "none: no CUDA item stores a per-warp result. Measured (7.4): plain mapping nearest cuda_exp_01 0.42; any mapping nearest cuda_exp_01 0.42 (lane32, key); statement level cuda_mas_02 (0.39, plain, CUDA key); CudaEngine accepts 0.", "prompt": "After a wavefront reduction, float v holds the wave's sum in the wave's first lane. If threadIdx.x % warpSize == 0, write v to partial[threadIdx.x / warpSize] (partial is a __shared__ array).", "ctx": {"kind": "fn", "sig": "__global__ void _q(float v)", "pre": "__shared__ float partial[32];"}, "canonical": "if (threadIdx.x % warpSize == 0) partial[threadIdx.x / warpSize] = v;", "alts": [], "accept": ["if (threadIdx.x % warpSize == 0) { partial[threadIdx.x / warpSize] = v; }", "if (0 == threadIdx.x % warpSize) partial[threadIdx.x / warpSize] = v;", "int wave = threadIdx.x / warpSize;\nint lane = threadIdx.x % warpSize;\nif (lane == 0) partial[wave] = v;"], "reject": [{"input": "if (threadIdx.x % 32 == 0) partial[threadIdx.x / 32] = v;", "why": "wave32 assumption: on gfx942 lane 32 is mid-wave and holds no sum", "compiles": true}, {"input": "if (threadIdx.x == 0) partial[threadIdx.x / warpSize] = v;", "why": "only wave 0 writes", "compiles": true}, {"input": "partial[threadIdx.x / warpSize] = v;", "why": "every lane writes, most of them a partial value", "compiles": true}], "hints": ["One lane per wavefront writes, into the slot numbered by its wavefront.", "Lane 0 of wave w is the thread with threadIdx.x % warpSize == 0, and w = threadIdx.x / warpSize. Writing 32 instead of warpSize picks the wrong lanes on gfx942.", "`if (threadIdx.x % warpSize == warpSize - 1) tails[threadIdx.x / warpSize] = s;` lets each wave's last lane write. Yours lets the first lane write v into partial."], "grading": {"required": [], "decl_types": {}}},
  {"id": "hip_int_01", "tier": "intermediate", "tags": ["lds", "performance"], "hs": true, "point": "gfx942 LDS is 64 KiB per workgroup (65536 bytes)", "near": "cuda_int_01 (`__shared__ float tile[256];`): the same statement shape, but a 256-float tile with no budget; this asks for the whole gfx942 LDS budget. Not a near-copy. Measured (7.4): plain mapping nearest cuda_int_01 0.67; any mapping nearest cuda_int_01 0.67 (plain, key); statement level cuda_int_01 (0.67, plain, CUDA key); CudaEngine accepts 0.", "prompt": "On gfx942 a workgroup can use 64 KiB of LDS (__shared__ memory). Inside a kernel, declare __shared__ float lds sized to use all of it.", "ctx": {"kind": "fn", "sig": "__global__ void _q(float* out)"}, "canonical": "__shared__ float lds[16384];", "alts": [], "accept": ["__shared__ float lds[16 * 1024];", "__shared__ float lds[64 * 256];", "__shared__ float lds[65536 / sizeof(float)];", "__shared__ float lds[64 * 1024 / sizeof(float)];", "__shared__ float lds[65536 / 4];", "__shared__ float lds[65536u / sizeof(float)];"], "reject": [{"input": "__shared__ float lds[65536];", "why": "64 Ki floats is 256 KiB, four times the gfx942 LDS (H-D13's case, but detector 7's array-bound text, H31, fires first). It compiles here, even through device codegen, because the array is never used; any kernel that uses it fails in the backend (h32b)", "compiles": true, "ev": "A.5"}, {"input": "__shared__ float lds[16385];", "why": "one float over 65536 bytes (H-D13's case, but detector 7's array-bound text, H31, fires first); compiles here only because the array is unused (h32b fails once it is used)", "compiles": true, "ev": "A.5"}, {"input": "__shared__ float lds[8192];", "why": "half the budget", "compiles": true}], "hints": ["Divide the LDS budget in bytes by the size of a float.", "MI300-series (gfx942) compute units have 64 KiB of LDS, and one workgroup may use all 65536 bytes. A float is 4 bytes; 65536 / sizeof(float) is fine as the bound. The compiler checks the limit only in code generation.", "`__shared__ double big[8192];` fills 64 KiB with doubles. Yours fills it with floats, named lds."], "grading": {"required": [], "decl_types": {"lds": {"type": "float[16384]"}}}},
  {"id": "hip_int_02", "tier": "intermediate", "tags": ["lds", "wavefronts"], "hs": true, "point": "static LDS sizes must be constants: size per-wave slots for the smallest wave (32)", "near": "none. Measured (7.4): plain mapping nearest cuda_int_01 0.67; any mapping nearest cuda_int_01 0.71 (lane32, alt1); statement level cuda_int_01 (0.71, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "A block of 256 threads keeps one float per wavefront in __shared__ float wave_sums. Size it with the smallest constant that gives every wavefront a slot on both wave64 (gfx942) and wave32 (RDNA) GPUs.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* in)"}, "canonical": "__shared__ float wave_sums[8];", "alts": ["__shared__ float wave_sums[256 / 32];"], "accept": ["__shared__ float wave_sums[2 * 4];", "__shared__ float wave_sums[4 + 4];", "__shared__ float wave_sums[(256 + 31) / 32];"], "reject": [{"input": "__shared__ float wave_sums[4];", "why": "enough for wave64 only: a wave32 block of 256 has 8 waves", "compiles": true}, {"input": "__shared__ float wave_sums[16];", "why": "fits, but twice the slots any target needs: the prompt asks for the smallest constant", "compiles": true}, {"input": "__shared__ float wave_sums[warpSize];", "why": "warpSize is not a constant expression", "compiles": false, "ev": "h03"}, {"input": "__shared__ float wave_sums[256 / warpSize];", "why": "warpSize is not a constant expression", "compiles": false}], "hints": ["An array bound must be known at compile time, so it cannot read warpSize. Which wave width gives the most waves?", "A 256-thread block is 4 wavefronts on gfx942 and 8 on RDNA (wave32). Sizing per-wave slots for the narrowest wave is right on both; warpSize cannot appear in a bound.", "`__shared__ int wave_max[512 / 32];` gives a 512-thread block one slot per wave on any target. Yours is for 256 threads, named wave_sums."], "grading": {"required": [], "decl_types": {"wave_sums": {"type": "float[8]"}}}},
  {"id": "hip_int_03", "tier": "intermediate", "tags": ["warp-intrinsics", "wavefronts", "atomics-reductions"], "hs": true, "point": "wave argmin with the maskless __shfl_down: shuffle the value and its lane together; start at warpSize / 2; default width is warpSize", "near": "cuda_mas_01 (sum, offset from 16, `__shfl_down_sync(0xffffffff, ...)`) and cuda_mas_10 (fmaxf butterfly with __shfl_xor_sync): this loop moves two values per step and keeps a pair by comparison, with the maskless HIP call and a warpSize start; the CUDA bank has no argmin. Two earlier drafts (a sum, then a fminf fold scoring 0.88 under the warp32 mapping against cuda_mas_10) were replaced (A.4). Not a near-copy. Measured (7.4): plain mapping nearest cuda_mas_10 0.51; any mapping nearest cuda_mas_01 0.58 (lane32, alt1); statement level cuda_mas_01 (0.58, lane32, CUDA alternate); CudaEngine accepts 0.", "prompt": "Wavefront argmin: float lo is this lane's value and int at its index. Loop int off from warpSize / 2, halving while off > 0. Each step reads float o = __shfl_down(lo, off) and int o_at = __shfl_down(at, off), and if o < lo takes both (lo = o; at = o_at;). Leave the shuffle width at its default (warpSize).", "ctx": {"kind": "fn", "sig": "__device__ void _q(float lo, int at)"}, "canonical": "for (int off = warpSize / 2; off > 0; off /= 2) {\n    float o = __shfl_down(lo, off);\n    int o_at = __shfl_down(at, off);\n    if (o < lo) { lo = o; at = o_at; }\n}", "alts": ["for (int off = warpSize / 2; off > 0; off >>= 1) {\n    float o = __shfl_down(lo, off);\n    int o_at = __shfl_down(at, off);\n    if (o < lo) { lo = o; at = o_at; }\n}", "for (int off = warpSize / 2; off > 0; off /= 2) {\n    float o = __shfl_down(lo, off);\n    int o_at = __shfl_down(at, off);\n    if (o < lo) { at = o_at; lo = o; }\n}", "for (int off = warpSize / 2; off > 0; off >>= 1) {\n    float o = __shfl_down(lo, off);\n    int o_at = __shfl_down(at, off);\n    if (o < lo) { at = o_at; lo = o; }\n}"], "accept": ["for (int off = warpSize / 2; off > 0; off /= 2) {\n    const float o = __shfl_down(lo, off);\n    const int o_at = __shfl_down(at, off);\n    if (o < lo) { lo = o; at = o_at; }\n}", "for (int off = warpSize / 2; off > 0; off /= 2) {\n    float o = __shfl_down(lo, off);\n    int o_at = __shfl_down(at, off);\n    if (lo > o) { lo = o; at = o_at; }\n}", "for (int off = warpSize / 2; off > 0; off /= 2) {\n    float o = __shfl_down(lo, off, warpSize);\n    int o_at = __shfl_down(at, off, warpSize);\n    if (o < lo) { lo = o; at = o_at; }\n}"], "reject": [{"input": "for (int off = 16; off > 0; off /= 2) {\n    float o = __shfl_down(lo, off);\n    int o_at = __shfl_down(at, off);\n    if (o < lo) { lo = o; at = o_at; }\n}", "why": "covers 32 lanes: half a gfx942 wavefront is never compared (detector H-D12)", "compiles": true}, {"input": "for (int off = warpSize / 2; off > 0; off /= 2) {\n    float o = __shfl_down(lo, off, 32);\n    int o_at = __shfl_down(at, off, 32);\n    if (o < lo) { lo = o; at = o_at; }\n}", "why": "width 32 splits a wave64 into two independent halves (H20a / H21; the key writes no width, so H-D12 has no `warpSize` to compare and the structural message names the 32)", "compiles": true}, {"input": "for (int off = warpSize / 2; off > 0; off /= 2) {\n    float o = __shfl_down(lo, off);\n    int o_at = __shfl_down(at, off);\n    if (o < lo) lo = o;\n}", "why": "the index is never moved: at ends as lane 0's own index", "compiles": true}], "hints": ["Shuffle the value and its index together, and only then decide whether to keep them.", "HIP's maskless __shfl_down(var, delta, width = warpSize) works on int and float. Starting at warpSize / 2 folds a whole wave64 or wave32; lane 0 ends with the minimum and where it came from.", "`for (int s = warpSize / 2; s > 0; s /= 2) { float h = __shfl_down(hi, s); int h_at = __shfl_down(id, s); if (h > hi) { hi = h; id = h_at; } }` is an argmax. Yours is an argmin of lo and at."], "grading": {"required": [], "decl_types": {"off": {"type": "int", "deduce": "int prvalue"}, "o": {"type": "float", "deduce": "float prvalue"}, "o_at": {"type": "int", "deduce": "int prvalue"}}}},
  {"id": "hip_int_04", "tier": "intermediate", "tags": ["synchronization"], "hs": false, "point": "__syncthreads_count: a barrier that also counts", "near": "none: no CUDA item uses the counting barrier. Measured (7.4): plain mapping nearest cuda_exp_09 0.30; any mapping nearest cuda_exp_09 0.30 (plain, key); statement level cuda_mas_05 (0.45, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "Every thread holds float r, its residual. Declare int negatives: the number of threads in the block with r < 0.0f, using the counting barrier __syncthreads_count.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* res)", "pre": "float r = res[blockIdx.x * blockDim.x + threadIdx.x];"}, "canonical": "int negatives = __syncthreads_count(r < 0.0f);", "alts": [], "accept": ["const int negatives = __syncthreads_count(r < 0.0f);", "int negatives = __syncthreads_count(0.0f > r);", "auto negatives = __syncthreads_count(r < 0.0f);"], "reject": [{"input": "int negatives = __syncthreads_count(r <= 0.0f);", "why": "counts zeros too", "compiles": true}, {"input": "int negatives = __popcll(__ballot(r < 0.0f));", "why": "counts one wavefront, not the block", "compiles": true}, {"input": "int negatives = __syncthreads_count(r);", "why": "counts nonzero residuals, not negative ones", "compiles": true}], "hints": ["One call can both wait for the block and count a condition across it.", "__syncthreads_count(p) is a block barrier that returns, to every thread, how many threads passed a nonzero p. A ballot only sees one wavefront.", "`int done = __syncthreads_count(left == 0);` counts finished threads. Yours counts negative residuals."], "grading": {"required": [], "decl_types": {"negatives": {"type": "int", "deduce": "int prvalue"}}}},
  {"id": "hip_int_05", "tier": "intermediate", "tags": ["lane-masks", "warp-intrinsics"], "hs": true, "point": "*_sync masks must be 64-bit: __activemask() passes, 0xffffffff and -1 fail", "near": "none: no CUDA item uses __any_sync. Measured (7.4): plain mapping nearest cuda_mas_09 0.33; any mapping nearest cuda_mas_09 0.33 (lane32, key); statement level cuda_mas_09 (0.33, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "Declare int any_bad: nonzero when any active lane of the wavefront has bad != 0, using __any_sync with __activemask() as the mask.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const int* flags)", "pre": "int bad = flags[blockIdx.x * blockDim.x + threadIdx.x];"}, "canonical": "int any_bad = __any_sync(__activemask(), bad != 0);", "alts": [], "accept": ["const int any_bad = __any_sync(__activemask(), bad != 0);", "int any_bad = __any_sync(__activemask(), 0 != bad);", "auto any_bad = __any_sync(__activemask(), bad != 0);"], "reject": [{"input": "int any_bad = __any_sync(0xffffffff, bad != 0);", "why": "32-bit mask: static_assert \"The mask must be a 64-bit integer\" (detector H-D6)", "compiles": false, "ev": "h10"}, {"input": "int any_bad = __any_sync(-1, bad != 0);", "why": "-1 is an int: same static_assert", "compiles": false, "ev": "h11"}, {"input": "int any_bad = __all_sync(__activemask(), bad != 0);", "why": "all, not any", "compiles": true}], "hints": ["A vote across the wave. The mask names the lanes taking part, and HIP wants it 64 bits wide.", "Every HIP *_sync intrinsic static_asserts that its mask is an 8-byte integer, on wave32 targets too. __activemask() returns unsigned long long, so it always fits; 0xffffffff and -1 do not.", "`int all_done = __all_sync(__activemask(), left == 0);` asks whether every lane is done. Yours asks whether any lane is bad."], "grading": {"required": [], "decl_types": {"any_bad": {"type": "int", "deduce": "int prvalue"}}}},
  {"id": "hip_int_06", "tier": "intermediate", "tags": ["hipify", "lane-masks"], "hs": true, "point": "hipify keeps __shfl_xor_sync and its 32-bit mask: fix the mask by hand", "near": "cuda_mas_10 uses `__shfl_xor_sync(0xffffffff, m, offset)` inside fmaxf in a loop; this is one statement with the 64-bit mask. Not a near-copy. Measured (7.4): plain mapping nearest cuda_mas_09 0.48; any mapping nearest cuda_mas_09 0.48 (plain, key); statement level cuda_exp_09 (0.50, plain, CUDA key); CudaEngine accepts 0.", "prompt": "hipify-perl left this CUDA line unchanged (HIP keeps the name __shfl_xor_sync), including its 32-bit mask: v += __shfl_xor_sync(0xffffffff, v, bit); which fails HIP's 64-bit mask check. Write the line again with the full 64-lane mask spelled ~0ull.", "ctx": {"kind": "fn", "sig": "__device__ void _q(float v, int bit)"}, "canonical": "v += __shfl_xor_sync(~0ull, v, bit);", "alts": [], "accept": ["v += __shfl_xor_sync(0xffffffffffffffffull, v, bit);", "v = v + __shfl_xor_sync(~0ull, v, bit);", "v += __shfl_xor_sync(~0ULL, v, bit);", "v += __shfl_xor_sync(UINT64_MAX, v, bit);"], "reject": [{"input": "v += __shfl_xor_sync(0xffffffff, v, bit);", "why": "the hipify output: a 32-bit mask (detector H-D6)", "compiles": false, "ev": "h10"}, {"input": "v += __shfl_xor_sync(~0u, v, bit);", "why": "~0u is a 32-bit unsigned int", "compiles": false}, {"input": "v += __shfl_xor_sync(~0, v, bit);", "why": "~0 is an int", "compiles": false}], "hints": ["hipify changes API names only, and this one keeps its name. The mask literal is still 32 bits wide.", "HIP masks are 64-bit. ~0ull is all 64 bits set; 0xffffffff, ~0u and ~0 are 32-bit types and trip the header's static_assert. hipify-perl has no rule that widens a mask.", "`m = fmaxf(m, __shfl_xor_sync(~0ull, m, step));` is a fixed max step. Yours adds into v with bit."], "grading": {"required": [], "decl_types": {}}},
  {"id": "hip_int_07", "tier": "intermediate", "tags": ["device-query", "porting"], "hs": true, "point": "cudaDeviceProp is hipDeviceProp_t (gains _t)", "near": "none: the CUDA bank has no device-properties item. Measured (7.4): plain mapping nearest cuda_exp_03 0.56; any mapping nearest cuda_exp_09 0.69 (lane32, alt1); statement level cuda_exp_09 (0.75, plain, CUDA key); CudaEngine accepts 0.", "prompt": "Given int dev, declare hipDeviceProp_t prop and fill it with hipGetDeviceProperties, wrapped in HIP_CHECK. (CUDA's cudaDeviceProp gains a _t in HIP.)", "ctx": {"kind": "fn", "sig": "void _q(int dev)"}, "canonical": "hipDeviceProp_t prop;\nHIP_CHECK(hipGetDeviceProperties(&prop, dev));", "alts": ["hipDeviceProp_t prop{};\nHIP_CHECK(hipGetDeviceProperties(&prop, dev));"], "accept": ["hipDeviceProp_t prop;\nHIP_CHECK( hipGetDeviceProperties(&prop, dev) );", "hipDeviceProp_t prop; // filled by the runtime\nHIP_CHECK(hipGetDeviceProperties(&prop, dev));", "hipDeviceProp_t prop = {};\nHIP_CHECK(hipGetDeviceProperties(&prop, dev));"], "reject": [{"input": "cudaDeviceProp prop;\nHIP_CHECK(hipGetDeviceProperties(&prop, dev));", "why": "CUDA type name", "compiles": false, "ev": "h33 (analogue)"}, {"input": "hipDeviceProp prop;\nHIP_CHECK(hipGetDeviceProperties(&prop, dev));", "why": "the HIP type ends in _t", "compiles": false}, {"input": "hipDeviceProp_t prop;\nHIP_CHECK(hipGetDeviceProperties(prop, dev));", "why": "needs the address of prop", "compiles": false}], "hints": ["One struct holds every device property. Its HIP name is not a plain prefix swap.", "cudaDeviceProp becomes hipDeviceProp_t; hipGetDeviceProperties takes a pointer to the struct, then the device number (a macro for an ABI-versioned function, which does not change how you call it).", "`hipDeviceProp_t info; HIP_CHECK(hipGetDeviceProperties(&info, 0));` reads device 0. Yours reads dev into prop."], "grading": {"required": ["HIP_CHECK"], "decl_types": {"prop": {"type": "hipDeviceProp_t"}}, "init": {"prop": "list"}}},
  {"id": "hip_int_08", "tier": "intermediate", "tags": ["device-query"], "hs": true, "point": "hipDeviceProp_t::gcnArchName is HIP-only (e.g. gfx942:sramecc+:xnack-)", "near": "none. Measured (7.4): plain mapping nearest cuda_mas_06 0.34; any mapping nearest cuda_mas_06 0.34 (lane32, key); statement level cuda_mas_06 (0.34, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "Given a filled hipDeviceProp_t prop, print the GPU architecture name from the HIP-only field gcnArchName (for example gfx942:sramecc+:xnack-) with std::printf and the format \"%s\\n\".", "ctx": {"kind": "fn", "sig": "void _q(const hipDeviceProp_t& prop)"}, "canonical": "std::printf(\"%s\\n\", prop.gcnArchName);", "alts": [], "accept": ["std::printf( \"%s\\n\", prop.gcnArchName );", "std::printf(\"%s\" \"\\n\", prop.gcnArchName);"], "reject": [{"input": "std::printf(\"%s\\n\", prop.name);", "why": "the marketing name, not the architecture", "compiles": true}, {"input": "std::cout << prop.gcnArchName << '\\n';", "why": "the prompt asks for printf", "compiles": true}, {"input": "std::printf(\"%s\\n\", prop.gcnArchname);", "why": "misspelt field", "compiles": false}], "hints": ["The architecture string is a char array inside the properties struct; %s prints it.", "hipDeviceProp_t has fields CUDA lacks, such as gcnArchName (\"AMD GCN Arch Name. HIP Only.\"): the gfx target plus feature flags. prop.name is the product name.", "`std::printf(\"%d\\n\", prop.multiProcessorCount);` prints the compute-unit count. Yours prints the arch string."], "grading": {"required": [], "decl_types": {}}},
  {"id": "hip_int_09", "tier": "intermediate", "tags": ["warp-intrinsics", "wavefronts"], "hs": true, "point": "the last lane is warpSize - 1 (63 on gfx942), read with the maskless __shfl", "near": "cuda_mas_09 broadcasts from lane 0 with `__shfl_sync(0xffffffff, ...)`; this reads the last lane, which is the HIP point. Not a near-copy. Measured (7.4): plain mapping nearest cuda_mas_09 0.73; any mapping nearest cuda_mas_09 0.80 (warp32, key); statement level cuda_mas_09 (0.80, warp32, CUDA key); CudaEngine accepts 0.", "prompt": "Broadcast the running total of the wavefront's last lane (lane warpSize - 1) to every lane: set float total with HIP's maskless __shfl, leaving the width at its default.", "ctx": {"kind": "fn", "sig": "__device__ void _q(float total)"}, "canonical": "total = __shfl(total, warpSize - 1);", "alts": [], "accept": ["total = __shfl(total, warpSize - 1, warpSize);", "total = __shfl(total, -1 + warpSize);"], "reject": [{"input": "total = __shfl(total, 31);", "why": "lane 31 is mid-wave on gfx942", "compiles": true}, {"input": "total = __shfl(total, 63);", "why": "hard-coded wave size (policy H20); wrong on wave32", "compiles": true}, {"input": "total = __shfl_sync(0xffffffff, total, warpSize - 1);", "why": "32-bit mask", "compiles": false, "ev": "h10"}], "hints": ["Lanes are numbered 0 to warpSize - 1. Read from the last one.", "After an inclusive scan the last lane holds the wave total. On gfx942 that is lane 63, on RDNA lane 31: write warpSize - 1. __shfl(var, src) reads var from lane src.", "`first = __shfl(first, 0);` broadcasts lane 0. Yours broadcasts the last lane's total."], "grading": {"required": [], "decl_types": {}}},
  {"id": "hip_int_10", "tier": "intermediate", "tags": ["error-handling", "porting"], "hs": true, "point": "cudaErrorMemoryAllocation is hipErrorOutOfMemory (the swap hipErrorMemoryAllocation is a deprecated alias)", "near": "cuda_ama_02 captures a cudaMalloc status; this key adds the error-code comparison under its HIP name and a recovery step. Not a near-copy. Measured (7.4): plain mapping nearest cuda_ama_02 0.49; any mapping nearest cuda_ama_02 0.49 (plain, key); statement level cuda_ama_02 (0.72, plain, CUDA key); CudaEngine accepts 0.", "prompt": "Try to allocate bytes of device memory into d_big, keeping the status in hipError_t err; if err is HIP's out-of-memory code, halve bytes. CUDA calls it cudaErrorMemoryAllocation; use HIP's current name, not the deprecated alias.", "ctx": {"kind": "fn", "sig": "void _q(size_t bytes)", "pre": "float* d_big = nullptr;"}, "canonical": "hipError_t err = hipMalloc(&d_big, bytes);\nif (err == hipErrorOutOfMemory) bytes /= 2;", "alts": ["hipError_t err = hipMalloc(&d_big, bytes);\nif (err == hipErrorOutOfMemory) bytes >>= 1;"], "accept": ["auto err = hipMalloc(&d_big, bytes);\nif (err == hipErrorOutOfMemory) bytes /= 2;", "hipError_t err = hipMalloc(&d_big, bytes);\nif (hipErrorOutOfMemory == err) { bytes /= 2; }", "hipError_t err = hipMalloc(&d_big, bytes);\nif (err == hipErrorOutOfMemory) bytes = bytes / 2;"], "reject": [{"input": "hipError_t err = hipMalloc(&d_big, bytes);\nif (err == cudaErrorMemoryAllocation) bytes /= 2;", "why": "CUDA error name", "compiles": false}, {"input": "hipError_t err = hipMalloc(&d_big, bytes);\nif (err == hipErrorMemoryAllocation) bytes /= 2;", "why": "compiles and has the same value (2), but hipErrorMemoryAllocation is the deprecated alias of hipErrorOutOfMemory and the prompt asks for the current name (detector H-D1b)", "compiles": true}, {"input": "hipError_t err = hipMalloc(&d_big, bytes);\nif (err != hipSuccess) bytes /= 2;", "why": "halves on any error, not only out of memory", "compiles": true}, {"input": "hipError_t err = hipMalloc(&d_big, bytes);\nif (err == hipErrorOutOfMemory) bytes *= 2;", "why": "grows the request", "compiles": true}], "hints": ["Compare the status with HIP's out-of-memory code. The plain cuda-to-hip swap is only a deprecated alias.", "Some error codes have new HIP names: cudaErrorMemoryAllocation is hipErrorOutOfMemory, cudaErrorInvalidResourceHandle is hipErrorInvalidHandle. The prefix swaps compile but are deprecated aliases.", "`if (st == hipErrorInvalidValue) n = 0;` reacts to one specific code. Yours reacts to out of memory by halving bytes."], "grading": {"required": [], "decl_types": {"err": {"type": "hipError_t", "deduce": "hipError_t prvalue"}}}},
  {"id": "hip_exp_01", "tier": "experienced", "tags": ["streams-events", "launch"], "hs": false, "point": "events bracket a stream-ordered macro launch", "near": "cuda_exp_09 (elapsed time) and cuda_exp_04 (stream launch): this records the events around a macro launch; no CUDA key has this shape. Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_04 0.44; any mapping nearest cuda_exp_04 0.44 (lane32, key); statement level cuda_int_04 (0.60, check, CUDA alternate); CudaEngine accepts 0.", "prompt": "Time a launch on stream s: record event t0 on s; launch gemv with hipLaunchKernelGGL (dim3(rows) blocks of dim3(256), no LDS, on s, passing A, x, y and cols); record t1 on s. Wrap the two records in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(const float* A, const float* x, float* y, int rows, int cols, hipStream_t s, hipEvent_t t0, hipEvent_t t1)", "prelude": "__global__ void gemv(const float* A, const float* x, float* y, int cols) {}"}, "canonical": "HIP_CHECK(hipEventRecord(t0, s));\nhipLaunchKernelGGL(gemv, dim3(rows), dim3(256), 0, s, A, x, y, cols);\nHIP_CHECK(hipEventRecord(t1, s));", "alts": [], "accept": ["HIP_CHECK(hipEventRecord(t0, s));\nhipLaunchKernelGGL(gemv, rows, 256, 0, s, A, x, y, cols);\nHIP_CHECK(hipEventRecord(t1, s));", "HIP_CHECK(hipEventRecord(t0, s));\nhipLaunchKernelGGL(gemv, dim3(rows), dim3(256, 1, 1), 0, s, A, x, y, cols);\nHIP_CHECK(hipEventRecord(t1, s));"], "reject": [{"input": "HIP_CHECK(hipEventRecord(t0));\nhipLaunchKernelGGL(gemv, dim3(rows), dim3(256), 0, s, A, x, y, cols);\nHIP_CHECK(hipEventRecord(t1));", "why": "records on the null stream, not s", "compiles": true}, {"input": "HIP_CHECK(hipEventRecord(t0, s));\nHIP_CHECK(hipEventRecord(t1, s));\nhipLaunchKernelGGL(gemv, dim3(rows), dim3(256), 0, s, A, x, y, cols);", "why": "the interval closes before the launch", "compiles": true}, {"input": "HIP_CHECK(hipEventRecord(t0, s));\nhipLaunchKernelGGL(gemv, dim3(rows), dim3(256), 0, 0, A, x, y, cols);\nHIP_CHECK(hipEventRecord(t1, s));", "why": "the kernel runs on the null stream, outside the interval on s", "compiles": true}], "hints": ["Event, launch, event: all three on the same stream.", "hipEventRecord(e, stream) puts a timestamp into stream order, so two records around a launch on the same stream time that launch. The macro's fifth slot is the stream.", "`HIP_CHECK(hipEventRecord(go, side)); hipLaunchKernelGGL(fill, dim3(g), dim3(64), 0, side, p); HIP_CHECK(hipEventRecord(halt, side));` times fill on side. Yours times gemv on s."], "grading": {"required": ["hipLaunchKernelGGL", "HIP_CHECK"], "counts": {"HIP_CHECK": 2}, "decl_types": {}}},
  {"id": "hip_exp_02", "tier": "experienced", "tags": ["error-handling"], "hs": false, "point": "hipPeekAtLastError reads without clearing (hipGetLastError clears)", "near": "cuda_ama_05 captures cudaGetLastError and prints it; this is the non-clearing call with no print. Not a near-copy. Measured (7.4): plain mapping nearest cuda_intro_06 0.33; any mapping nearest cuda_intro_06 0.33 (lane32, key); statement level cuda_intro_06 (0.67, plain, CUDA key); CudaEngine accepts 0.", "prompt": "A later handler must still see any launch error. Read the current error into hipError_t err without clearing it.", "ctx": {"kind": "fn", "sig": "void _q(float* x, int n)", "pre": "scale<<<(n + 255) / 256, 256>>>(x, 2.0f, n);", "prelude": "__global__ void scale(float* x, float a, int n) {}"}, "canonical": "hipError_t err = hipPeekAtLastError();", "alts": [], "accept": ["auto err = hipPeekAtLastError();", "const hipError_t err = hipPeekAtLastError();", "hipError_t err{hipPeekAtLastError()};"], "reject": [{"input": "hipError_t err = hipGetLastError();", "why": "resets the error to hipSuccess, so the later handler sees nothing", "compiles": true}, {"input": "hipError_t err = hipPeekAtLastError;", "why": "names the function instead of calling it", "compiles": false}, {"input": "int err = hipPeekAtLastError();", "why": "the prompt asks for hipError_t", "compiles": true}], "hints": ["There are two ways to read the last error. Only one leaves it in place.", "hipGetLastError returns the last error and resets it to hipSuccess; hipPeekAtLastError returns it unchanged (\"does not reset the saved error code\"). Since ROCm 7.0 both report the last real error in this thread.", "`hipError_t seen = hipGetLastError();` reads and clears. Yours must read and keep."], "grading": {"required": [], "decl_types": {"err": {"type": "hipError_t", "deduce": "hipError_t prvalue"}}}},
  {"id": "hip_exp_03", "tier": "experienced", "tags": ["lane-masks"], "hs": true, "point": "a lane bit needs a 64-bit 1: 1ull << lane (lanes reach 63)", "near": "none. Measured (7.4): plain mapping nearest cuda_exp_02 0.24; any mapping nearest cuda_exp_02 0.33 (lane32, alt1); statement level cuda_exp_03 (0.40, lane32, CUDA alternate); CudaEngine accepts 0.", "prompt": "Given int lane (0 to warpSize - 1), declare unsigned long long my_bit, this lane's bit in a lane mask. On gfx942 lane goes up to 63, so the 1 must be 64-bit.", "ctx": {"kind": "fn", "sig": "__global__ void _q(int* out)", "pre": "int lane = threadIdx.x % warpSize;"}, "canonical": "unsigned long long my_bit = 1ull << lane;", "alts": ["unsigned long long my_bit = uint64_t{1} << lane;", "unsigned long long my_bit = 1llu << lane;", "unsigned long long my_bit = uint64_t(1) << lane;", "unsigned long long my_bit = static_cast<uint64_t>(1) << lane;", "unsigned long long my_bit = static_cast<unsigned long long>(1) << lane;", "unsigned long long my_bit = (uint64_t)1 << lane;", "unsigned long long my_bit = (unsigned long long)1 << lane;", "unsigned long long my_bit = 1ll << lane;"], "accept": ["const unsigned long long my_bit = 1ull << lane;", "auto my_bit = 1ull << lane;", "unsigned long long my_bit = 1ULL << lane;"], "reject": [{"input": "unsigned long long my_bit = 1u << lane;", "why": "a 32-bit 1 shifted by 32 or more is undefined (detector H-D8)", "compiles": true}, {"input": "unsigned long long my_bit = 1 << lane;", "why": "an int 1: same problem, plus the sign bit at lane 31 (detector H-D8)", "compiles": true}, {"input": "unsigned my_bit = 1ull << lane;", "why": "truncates the mask to 32 bits", "compiles": false, "ev": "h13s (analogue)"}, {"input": "unsigned long long my_bit = 1ul << lane;", "why": "unsigned long is 8 bytes on Linux but 4 on Windows HIP (LLP64), where lanes 32-63 shift past its width (detector H-D8, LLP64 text)", "compiles": true}], "hints": ["The shift happens in the type of the 1, before it is stored.", "A shift by at least the width of the promoted left operand is undefined ([expr.shift]). 1 and 1u are 32 bits, and gfx942 lanes reach 63, so the 1 must be unsigned long long.", "`unsigned long long upto = (2ull << lane) - 1;` is the mask of the lanes up to and including this one. Yours is the lane's own bit, named my_bit."], "grading": {"required": [], "decl_types": {"my_bit": {"type": "unsigned long long", "deduce": "unsigned long long prvalue"}}}},
  {"id": "hip_exp_04", "tier": "experienced", "tags": ["lane-masks", "warp-intrinsics"], "hs": true, "point": "__lanemask_lt() is 64-bit; rank = __popcll(active & __lanemask_lt())", "near": "none. Measured (7.4): plain mapping nearest cuda_intro_06 0.28; any mapping nearest cuda_intro_06 0.28 (plain, key); statement level cuda_ama_05 (0.35, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "Given unsigned long long active (the active-lane mask), declare int rank: how many active lanes sit below this one, from active, __lanemask_lt() and __popcll.", "ctx": {"kind": "fn", "sig": "__global__ void _q(int* out)", "pre": "unsigned long long active = __activemask();"}, "canonical": "int rank = __popcll(active & __lanemask_lt());", "alts": [], "accept": ["int rank = __popcll(__lanemask_lt() & active);", "const int rank = __popcll(active & __lanemask_lt());"], "reject": [{"input": "int rank = __popc(active & __lanemask_lt());", "why": "__popc drops lanes 32-63", "compiles": false, "ev": "h13s"}, {"input": "int rank = __popcll(active & __lanemask_gt());", "why": "counts the lanes above", "compiles": true}, {"input": "int rank = __popcll(active);", "why": "counts every active lane", "compiles": true}, {"input": "auto rank = __popcll(active & __lanemask_lt());", "why": "__popcll returns unsigned int, so auto does not make rank an int (D14)", "compiles": true, "ev": "A.2 static_assert"}], "hints": ["Mask off the lanes at or above this one, then count what is left.", "__lanemask_lt() has a bit for each active lane below the caller at the point of the call (64-bit). AND it with the mask you saved to keep only those lanes, then count with __popcll.", "`int above = __popcll(active & __lanemask_gt());` counts active lanes above. Yours counts the ones below."], "grading": {"required": [], "decl_types": {"rank": {"type": "int", "deduce": "unsigned int prvalue"}}}},
  {"id": "hip_exp_05", "tier": "experienced", "tags": ["lane-masks", "warp-intrinsics"], "hs": true, "point": "__ffsll finds the lowest set bit of a 64-bit mask (1-based)", "near": "none. Measured (7.4): plain mapping nearest cuda_intro_05 0.38; any mapping nearest cuda_intro_05 0.38 (lane32, key); statement level cuda_intro_05 (0.38, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "Given unsigned long long active, declare int leader: the lowest active lane. __ffsll returns a 1-based bit position (0 when no bit is set).", "ctx": {"kind": "fn", "sig": "__global__ void _q(int* out)", "pre": "unsigned long long active = __activemask();"}, "canonical": "int leader = __ffsll(active) - 1;", "alts": [], "accept": ["const int leader = __ffsll(active) - 1;", "int leader = -1 + __ffsll(active);", "auto leader = __ffsll(active) - 1;"], "reject": [{"input": "int leader = __ffsll(active);", "why": "1-based: one past the lane", "compiles": true}, {"input": "int leader = __ffs(active) - 1;", "why": "__ffs takes 32 bits", "compiles": false, "ev": "h13s (analogue)"}, {"input": "int leader = __popcll(active) - 1;", "why": "the count of active lanes, not the lowest one", "compiles": true}], "hints": ["\"Find first set\" gives the position of the lowest 1 bit, counting from 1.", "__ffsll(x) returns 1 + the index of the least significant set bit of a 64-bit value, or 0 for 0. The 32-bit __ffs would see only lanes 0-31.", "`int top = 63 - __clzll(active);` is the highest active lane. Yours is the lowest."], "grading": {"required": [], "decl_types": {"leader": {"type": "int", "deduce": "int prvalue"}}}},
  {"id": "hip_exp_06", "tier": "experienced", "tags": ["streams-events"], "hs": false, "point": "a non-blocking stream does not synchronize with the null stream", "near": "cuda_exp_03 (`cudaStream_t s; cudaStreamCreate(&s);`): the declaration matches modulo prefix, the call and flag differ. Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_03 0.56; any mapping nearest cuda_exp_03 0.64 (plain, alt1); statement level cuda_exp_03 (0.50, plain, CUDA key); CudaEngine accepts 0.", "prompt": "Declare hipStream_t s and create it as a non-blocking stream (one that does not synchronize with the null stream) with hipStreamCreateWithFlags, wrapped in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q()"}, "canonical": "hipStream_t s;\nHIP_CHECK(hipStreamCreateWithFlags(&s, hipStreamNonBlocking));", "alts": ["hipStream_t s{};\nHIP_CHECK(hipStreamCreateWithFlags(&s, hipStreamNonBlocking));", "hipStream_t s = nullptr;\nHIP_CHECK(hipStreamCreateWithFlags(&s, hipStreamNonBlocking));"], "accept": ["hipStream_t s;\nHIP_CHECK( hipStreamCreateWithFlags(&s, hipStreamNonBlocking) );", "hipStream_t s;\nHIP_CHECK(hipStreamCreateWithFlags(&s, hipStreamNonBlocking)); // independent of stream 0"], "reject": [{"input": "hipStream_t s;\nHIP_CHECK(hipStreamCreate(&s));", "why": "a blocking stream", "compiles": true}, {"input": "hipStream_t s;\nHIP_CHECK(hipStreamCreateWithFlags(&s, hipStreamDefault));", "why": "the default (blocking) flag", "compiles": true}, {"input": "hipStream_t s;\nHIP_CHECK(hipStreamCreateWithFlags(s, hipStreamNonBlocking));", "why": "needs the address of s", "compiles": false}], "hints": ["Streams can be created with flags. One flag stops the stream waiting on the null stream.", "hipStreamCreateWithFlags takes a pointer to the stream, then a flag. hipStreamNonBlocking gives a stream whose work does not serialize with the null stream (stream 0). hipStreamCreate makes a blocking one.", "`hipStream_t io; HIP_CHECK(hipStreamCreateWithPriority(&io, hipStreamNonBlocking, -1));` also sets a priority. Yours only sets the flag on s."], "grading": {"required": ["HIP_CHECK"], "decl_types": {"s": {"type": "hipStream_t"}}}},
  {"id": "hip_exp_07", "tier": "experienced", "tags": ["memory-management", "performance"], "hs": false, "point": "pitched 2-D allocation: width in bytes, height in rows", "near": "none: the CUDA bank has no pitched allocation. Measured (7.4): plain mapping nearest cuda_exp_05 0.71; any mapping nearest cuda_exp_05 0.71 (plain, key); statement level cuda_exp_05 (0.71, plain, CUDA key); CudaEngine accepts 0.", "prompt": "Allocate a pitched w x h float image: given float* d_img and size_t pitch (declared), call hipMallocPitch with the row width in bytes and h rows, wrapped in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(int w, int h)", "pre": "float* d_img = nullptr;\nsize_t pitch = 0;"}, "canonical": "HIP_CHECK(hipMallocPitch(&d_img, &pitch, w * sizeof(float), h));", "alts": [], "accept": ["HIP_CHECK(hipMallocPitch(&d_img, &pitch, sizeof(float) * w, h));", "HIP_CHECK(hipMallocPitch((void**)&d_img, &pitch, w * sizeof(float), h));"], "reject": [{"input": "HIP_CHECK(hipMallocPitch(&d_img, &pitch, w, h));", "why": "width must be in bytes", "compiles": true}, {"input": "HIP_CHECK(hipMallocPitch(&d_img, pitch, w * sizeof(float), h));", "why": "needs the address of pitch", "compiles": false}, {"input": "HIP_CHECK(hipMallocPitch(&d_img, &pitch, h * sizeof(float), w));", "why": "rows and columns swapped", "compiles": true}], "hints": ["A pitched allocation pads each row. You give the row width in bytes and the number of rows.", "hipMallocPitch(&ptr, &pitch, widthBytes, height) allocates height rows, each padded to pitch bytes for aligned access, and returns the pitch. Index rows by pitch, not by w.", "`HIP_CHECK(hipMallocPitch(&d_grid, &stride, cols * sizeof(double), rows));` pitches a double grid. Yours pitches a float image of w by h."], "grading": {"required": ["HIP_CHECK"], "decl_types": {}}},
  {"id": "hip_exp_08", "tier": "experienced", "tags": ["lane-masks", "warp-intrinsics"], "hs": true, "point": "__ballot_sync returns 64 bits and needs a 64-bit mask", "near": "none. Measured (7.4): plain mapping nearest cuda_mas_09 0.43; any mapping nearest cuda_mas_09 0.48 (lane32, key); statement level cuda_mas_09 (0.48, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "Declare unsigned long long hot: the lanes of the full wavefront whose temp > limit, from __ballot_sync with the 64-bit full mask ~0ull.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* t, float limit)", "pre": "float temp = t[blockIdx.x * blockDim.x + threadIdx.x];"}, "canonical": "unsigned long long hot = __ballot_sync(~0ull, temp > limit);", "alts": [], "accept": ["auto hot = __ballot_sync(~0ull, temp > limit);", "unsigned long long hot = __ballot_sync(0xffffffffffffffffull, limit < temp);", "const unsigned long long hot = __ballot_sync(~0ULL, temp > limit);"], "reject": [{"input": "unsigned hot = __ballot_sync(~0ull, temp > limit);", "why": "truncates the ballot to 32 bits (H-D7's case, but detector 7's type check fires first: the prompt states the type)", "compiles": false, "ev": "h13s"}, {"input": "unsigned long long hot = __ballot_sync(0xffffffff, temp > limit);", "why": "32-bit mask (detector H-D6)", "compiles": false, "ev": "h10"}, {"input": "unsigned long long hot = __ballot_sync(~0ull, temp >= limit);", "why": "includes temp == limit", "compiles": true}], "hints": ["Both the mask you pass and the ballot you get back are 64 bits wide.", "__ballot_sync(mask, p) returns an unsigned long long with a bit per lane where p holds. The mask must be an 8-byte integer; ~0ull names all 64 lanes.", "`unsigned long long cold = __ballot_sync(~0ull, temp < floor_t);` collects cold lanes. Yours collects lanes above limit."], "grading": {"required": [], "decl_types": {"hot": {"type": "unsigned long long", "deduce": "unsigned long long prvalue"}}}},
  {"id": "hip_exp_09", "tier": "experienced", "tags": ["warp-intrinsics", "wavefronts"], "hs": true, "point": "butterfly all-reduce of two results in one loop, with the 64-bit mask and a warpSize / 2 start", "near": "cuda_mas_10 (float fmaxf butterfly from 16 with 0xffffffff) and cuda_mas_01 (sum with __shfl_down_sync): this loop all-reduces an OR and an AND of unsigned flags together, with the start and mask HIP needs. A first draft (OR only) scored 0.86 under the warp32 mapping against cuda_mas_01 and was replaced (A.4). Not a near-copy. Measured (7.4): plain mapping nearest cuda_mas_10 0.59; any mapping nearest cuda_mas_10 0.68 (warp32, alt1); statement level cuda_mas_10 (0.68, warp32, CUDA alternate); CudaEngine accepts 0.", "prompt": "Every lane needs both the OR and the AND of unsigned int flags across the wavefront (any_f and all_f start as flags). Loop int off from warpSize / 2, halving while off > 0; each step OR-s __shfl_xor_sync(~0ull, any_f, off) into any_f and AND-s __shfl_xor_sync(~0ull, all_f, off) into all_f.", "ctx": {"kind": "fn", "sig": "__device__ void _q(unsigned int flags)", "pre": "unsigned int any_f = flags, all_f = flags;"}, "canonical": "for (int off = warpSize / 2; off > 0; off /= 2) {\n    any_f |= __shfl_xor_sync(~0ull, any_f, off);\n    all_f &= __shfl_xor_sync(~0ull, all_f, off);\n}", "alts": ["for (int off = warpSize / 2; off > 0; off >>= 1) {\n    any_f |= __shfl_xor_sync(~0ull, any_f, off);\n    all_f &= __shfl_xor_sync(~0ull, all_f, off);\n}", "for (int off = warpSize / 2; off > 0; off /= 2) {\n    all_f &= __shfl_xor_sync(~0ull, all_f, off);\n    any_f |= __shfl_xor_sync(~0ull, any_f, off);\n}", "for (int off = warpSize / 2; off > 0; off >>= 1) {\n    all_f &= __shfl_xor_sync(~0ull, all_f, off);\n    any_f |= __shfl_xor_sync(~0ull, any_f, off);\n}"], "accept": ["for (int off = warpSize / 2; off > 0; off /= 2) {\n    any_f = any_f | __shfl_xor_sync(~0ull, any_f, off);\n    all_f = all_f & __shfl_xor_sync(~0ull, all_f, off);\n}", "for (int off = warpSize / 2; off > 0; off /= 2) {\n    any_f |= __shfl_xor_sync(0xffffffffffffffffull, any_f, off);\n    all_f &= __shfl_xor_sync(0xffffffffffffffffull, all_f, off);\n}"], "reject": [{"input": "for (int off = 16; off > 0; off /= 2) {\n    any_f |= __shfl_xor_sync(~0ull, any_f, off);\n    all_f &= __shfl_xor_sync(~0ull, all_f, off);\n}", "why": "combines within 32-lane halves only (detector H-D12)", "compiles": true}, {"input": "for (int off = warpSize / 2; off > 0; off /= 2) {\n    any_f |= __shfl_xor_sync(0xffffffff, any_f, off);\n    all_f &= __shfl_xor_sync(0xffffffff, all_f, off);\n}", "why": "32-bit mask (detector H-D6)", "compiles": false, "ev": "h10"}, {"input": "for (int off = warpSize / 2; off > 0; off /= 2) {\n    any_f |= __shfl_down_sync(~0ull, any_f, off);\n    all_f &= __shfl_down_sync(~0ull, all_f, off);\n}", "why": "a down-shuffle leaves the full result in lane 0 only", "compiles": true}, {"input": "for (int off = warpSize / 2; off > 0; off /= 2) {\n    any_f |= __shfl_xor_sync(~0ull, any_f, off);\n    all_f |= __shfl_xor_sync(~0ull, all_f, off);\n}", "why": "all_f is OR-ed too: it ends equal to any_f", "compiles": true}], "hints": ["XOR pairs lanes symmetrically, so every lane ends with the full result. One loop can carry two results.", "In a butterfly each step exchanges with lane ^ off, so after log2(warpSize) steps all lanes agree. Start at warpSize / 2 and pass ~0ull: a HIP mask is 64-bit.", "`for (int s = warpSize / 2; s > 0; s /= 2) { lo = min(lo, __shfl_xor_sync(~0ull, lo, s)); hi = max(hi, __shfl_xor_sync(~0ull, hi, s)); }` all-reduces a range. Yours ORs any_f and ANDs all_f."], "grading": {"required": [], "decl_types": {"off": {"type": "int", "deduce": "int prvalue"}}}},
  {"id": "hip_exp_10", "tier": "experienced", "tags": ["device-query", "wavefronts"], "hs": true, "point": "host code reads the wave size from hipDeviceProp_t::warpSize", "near": "cuda_intro_05 (ceil division of n by threads): same idiom, different operands; the point is the host-side wave size. Not a near-copy. Measured (7.4): plain mapping nearest cuda_intro_05 0.71; any mapping nearest cuda_intro_05 0.71 (check, key); statement level cuda_intro_05 (0.71, check, CUDA key); CudaEngine accepts 0.", "prompt": "Host code sizing work in wavefronts: given a filled hipDeviceProp_t prop and int threads, declare int waves = threads / prop.warpSize rounded up. (Host code reads the wave size from prop; warpSize is device-only.)", "ctx": {"kind": "fn", "sig": "void _q(const hipDeviceProp_t& prop, int threads)"}, "canonical": "int waves = (threads + prop.warpSize - 1) / prop.warpSize;", "alts": [], "accept": ["const int waves = (threads + prop.warpSize - 1) / prop.warpSize;", "int waves = (prop.warpSize - 1 + threads) / prop.warpSize;"], "reject": [{"input": "int waves = (threads + warpSize - 1) / warpSize;", "why": "warpSize in host code: passes -fsyntax-only only when device code alone is checked, fails host + device -fsyntax-only and host codegen (detector H-D11)", "compiles": false, "ev": "A.5, h04c", "fails_in": "host"}, {"input": "int waves = threads / prop.warpSize;", "why": "rounds down", "compiles": true}, {"input": "int waves = (threads + 63) / 64;", "why": "hard-coded wave size (policy H20)", "compiles": true}], "hints": ["Same ceiling division as on the device, but the wave width comes from the properties struct.", "warpSize exists only in device code; on the host it does not compile. hipDeviceProp_t::warpSize (or hipDeviceAttributeWarpSize) gives 64 on gfx942.", "`int groups = (items + prop.maxThreadsPerBlock - 1) / prop.maxThreadsPerBlock;` rounds up by block size. Yours rounds threads up by the wave size."], "grading": {"required": [], "decl_types": {"waves": {"type": "int", "deduce": "int prvalue"}}}},
  {"id": "hip_mas_01", "tier": "master", "tags": ["atomics-reductions", "lane-masks"], "hs": true, "point": "wave-aggregated atomic: one atomicAdd per wave, then broadcast the base", "near": "cuda_mas_02 (`if (threadIdx.x == 0) atomicAdd(total, block_count)`): different guard, the return value is used and broadcast. Not a near-copy. Measured (7.4): plain mapping nearest cuda_mas_10 0.47; any mapping nearest cuda_mas_02 0.48 (check, key); statement level cuda_mas_09 (0.80, plain, CUDA key); CudaEngine accepts 0.", "prompt": "Wave-aggregated append. Given unsigned long long active, int rank (active lanes below this one), int leader (lowest active lane), int* counter and int base = 0: the lane with rank 0 adds __popcll(active) to *counter with atomicAdd and keeps the old value in base; then every lane reads base from lane leader with __shfl.", "ctx": {"kind": "fn", "sig": "__device__ void _q(int* counter, unsigned long long active, int rank, int leader)", "pre": "int base = 0;"}, "canonical": "if (rank == 0) base = atomicAdd(counter, __popcll(active));\nbase = __shfl(base, leader);", "alts": [], "accept": ["if (rank == 0) { base = atomicAdd(counter, __popcll(active)); }\nbase = __shfl(base, leader);", "if (0 == rank) base = atomicAdd(counter, __popcll(active));\nbase = __shfl(base, leader, warpSize);", "int n = __popcll(active);\nif (rank == 0) base = atomicAdd(counter, n);\nbase = __shfl(base, leader);"], "reject": [{"input": "if (rank == 0) base = atomicAdd(counter, __popc(active));\nbase = __shfl(base, leader);", "why": "__popc drops lanes 32-63", "compiles": false, "ev": "h13s"}, {"input": "if (rank == 0) base = atomicAdd(counter, __popcll(active));\nbase = __shfl(base, 0);", "why": "lane 0 may be inactive; the leader holds base", "compiles": true}, {"input": "if (rank == 0) base = atomicAdd(counter, __popcll(active));", "why": "only the leader learns base", "compiles": true}], "hints": ["One lane reserves room for the whole wave, then shares where the room starts.", "Instead of one atomic per lane, the leader adds the active count once and gets the old value back. __shfl(base, leader) copies it to every lane, which then writes at base + rank.", "`if (rank == 0) start = atomicAdd(tail, __popcll(active) * 2); start = __shfl(start, leader);` reserves two slots per lane. Yours reserves one into base."], "grading": {"required": [], "decl_types": {}}},
  {"id": "hip_mas_02", "tier": "master", "tags": ["launch", "hipify"], "hs": true, "point": "a template kernel with a comma breaks the macro: HIP_KERNEL_NAME (or parentheses)", "near": "none: the CUDA bank launches no template kernel. Measured (7.4): plain mapping nearest cuda_exp_04 0.26; any mapping nearest cuda_exp_04 0.26 (plain, key); statement level cuda_exp_04 (0.26, plain, CUDA key); CudaEngine accepts 0.", "prompt": "Launch the template kernel fill<float, 4> with hipLaunchKernelGGL (dim3(blocks) blocks of dim3(256), no LDS, the default stream, passing out). The comma in the template arguments would split the macro's arguments, so wrap the kernel in HIP_KERNEL_NAME, as hipify does.", "ctx": {"kind": "fn", "sig": "void _q(float* out, int blocks)", "prelude": "template <typename T, int N> __global__ void fill(T* p) { p[threadIdx.x] = T(N); }"}, "canonical": "hipLaunchKernelGGL(HIP_KERNEL_NAME(fill<float, 4>), dim3(blocks), dim3(256), 0, 0, out);", "alts": [], "accept": ["hipLaunchKernelGGL((fill<float, 4>), dim3(blocks), dim3(256), 0, 0, out);", "hipLaunchKernelGGL(HIP_KERNEL_NAME(fill<float, 4>), blocks, 256, 0, 0, out);"], "reject": [{"input": "hipLaunchKernelGGL(fill<float, 4>, dim3(blocks), dim3(256), 0, 0, out);", "why": "the comma splits fill<float, 4> into two macro arguments (H-D5, the pre-grade split check)", "compiles": false, "ev": "h20"}, {"input": "hipLaunchKernelGGL(HIP_KERNEL_NAME(fill<float, 4>), dim3(blocks), dim3(256), out);", "why": "LDS and stream slots missing", "compiles": false, "ev": "h36"}, {"input": "fill<float, 4><<<blocks, 256>>>(out);", "why": "the same launch, but the prompt asks for the HIP macro (required)", "compiles": true}], "hints": ["A preprocessor macro splits its arguments at every top-level comma, including the one inside <...>.", "HIP_KERNEL_NAME(...) expands to its arguments, so hipLaunchKernelGGL sees fill<float, 4> as one argument. hipify-perl adds it to templated kernels when it writes the macro form.", "`hipLaunchKernelGGL(HIP_KERNEL_NAME(scale<double, 2>), dim3(g), dim3(64), 0, 0, p);` launches another template. Yours launches fill<float, 4> with blocks of 256."], "grading": {"required": ["hipLaunchKernelGGL"], "decl_types": {}}},
  {"id": "hip_mas_03", "tier": "master", "tags": ["cooperative-groups", "wavefronts"], "hs": true, "point": "cg::tiled_partition<64> is exactly one gfx942 wavefront", "near": "none: the CUDA bank has no cooperative-groups item. Measured (7.4): plain mapping nearest cuda_mas_05 0.44; any mapping nearest cuda_mas_05 0.44 (plain, key); statement level cuda_mas_04 (0.42, plain, CUDA key); CudaEngine accepts 0.", "prompt": "With cooperative groups (namespace cg), declare cg::thread_block_tile<64> wave as a 64-thread tile of this block (cg::this_thread_block()) made with cg::tiled_partition<64>. On gfx942 that tile is exactly one wavefront.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* in, float* out)", "prelude": "#include <hip/hip_cooperative_groups.h>\nnamespace cg = cooperative_groups;"}, "canonical": "cg::thread_block_tile<64> wave = cg::tiled_partition<64>(cg::this_thread_block());", "alts": [], "accept": ["cg::thread_block_tile<64> wave(cg::tiled_partition<64>(cg::this_thread_block()));", "cg::thread_block_tile<64> wave{cg::tiled_partition<64>(cg::this_thread_block())};"], "reject": [{"input": "cg::thread_block_tile<32> wave = cg::tiled_partition<32>(cg::this_thread_block());", "why": "half a gfx942 wavefront", "compiles": true}, {"input": "cg::thread_block_tile<warpSize> wave = cg::tiled_partition<warpSize>(cg::this_thread_block());", "why": "a template argument must be a constant", "compiles": false}, {"input": "cg::thread_group wave = cg::tiled_partition(cg::this_thread_block(), 64);", "why": "a run-time tile: a different type with no shfl members", "compiles": true}], "hints": ["A compile-time tile size goes in the template argument, and the tile is cut from the block.", "cg::tiled_partition<N>(parent) returns a tile of N threads that converts to thread_block_tile<N>; its shfl, ballot and sync members act on those N threads. With N = 64 on gfx942 that is one whole wavefront.", "`cg::thread_block_tile<16> quad = cg::tiled_partition<16>(cg::this_thread_block());` makes 16-thread tiles. Yours makes the 64-thread tile named wave."], "grading": {"required": [], "init": {"wave": "copy"}, "decl_types": {"wave": {"type": "cg::thread_block_tile<64>", "deduce": "cg::thread_block_tile<64, cg::thread_block> prvalue"}}}},
  {"id": "hip_mas_04", "tier": "master", "tags": ["cooperative-groups", "lane-masks"], "hs": true, "point": "a 64-lane tile votes into 64 bits: wave.ballot, a 64-bit 1 for the lanes-below mask, __popcll", "near": "cuda_exp_01 / cuda_mas_* (warp index, shuffle reductions): no CUDA key votes, masks lanes or uses cooperative groups. A first draft (a tile sum with wave.shfl_down, the same halving loop as cuda_mas_01) was replaced (A.4). Not a near-copy. Measured (7.4): plain mapping nearest cuda_mas_10 0.23; any mapping nearest cuda_mas_10 0.23 (lane32, key); statement level cuda_mas_05 (0.33, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "Given the 64-lane tile wave (cg::thread_block_tile<64>) and float v, compute each lane's compaction slot: declare unsigned long long hot, the tile's vote on v > 1.0f from wave.ballot, then unsigned int below, the number of voting lanes with a lower wave.thread_rank(): __popcll of hot masked with (1ull << wave.thread_rank()) - 1.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* in, float* out)", "prelude": "#include <hip/hip_cooperative_groups.h>\nnamespace cg = cooperative_groups;", "pre": "cg::thread_block_tile<64> wave = cg::tiled_partition<64>(cg::this_thread_block());\nfloat v = in[blockIdx.x * blockDim.x + threadIdx.x];"}, "canonical": "unsigned long long hot = wave.ballot(v > 1.0f);\nunsigned int below = __popcll(hot & ((1ull << wave.thread_rank()) - 1));", "alts": [], "accept": ["auto hot = wave.ballot(v > 1.0f);\nunsigned int below = __popcll(hot & ((1ull << wave.thread_rank()) - 1));", "const unsigned long long hot = wave.ballot(v > 1.0f);\nconst unsigned int below = __popcll(hot & ((1ull << wave.thread_rank()) - 1));", "int r = wave.thread_rank();\nunsigned long long hot = wave.ballot(v > 1.0f);\nunsigned int below = __popcll(hot & ((1ull << r) - 1));"], "reject": [{"input": "unsigned hot = wave.ballot(v > 1.0f);\nunsigned int below = __popcll(hot & ((1ull << wave.thread_rank()) - 1));", "why": "keeps lanes 0-31 of the vote only (-Werror=shorten-64-to-32; H-D7's case, but detector 7's type check fires first: the prompt states the type)", "compiles": false}, {"input": "unsigned long long hot = wave.ballot(v > 1.0f);\nunsigned int below = __popcll(hot & ((1u << wave.thread_rank()) - 1));", "why": "a 32-bit 1 shifted by thread_rank, which reaches 63 (detector H-D8)", "compiles": true}, {"input": "unsigned long long hot = wave.ballot(v > 1.0f);\nunsigned int below = __popcll(hot & (1ull << wave.thread_rank()));", "why": "counts only this lane's own bit (0 or 1)", "compiles": true}, {"input": "unsigned long long hot = wave.ballot(v > 1.0f);\nunsigned int below = __popc(hot & ((1ull << wave.thread_rank()) - 1));", "why": "__popc counts 32 bits (-Werror=shorten-64-to-32; detector H-D7)", "compiles": false}], "hints": ["The tile votes like a wave, into one bit per lane. The lanes below you are the bits under your own.", "thread_block_tile<64>::ballot(p) returns an unsigned long long. (1ull << r) - 1 sets bits 0 to r - 1; the 1 must be 64-bit because r reaches 63. __popcll counts the bits.", "`unsigned long long cold = quad.ballot(t < 0.0f); unsigned int above = __popcll(cold >> (quad.thread_rank() + 1));` counts voters above you in a 16-tile. Yours counts voters below you in wave."], "grading": {"required": ["wave.ballot"], "decl_types": {"hot": {"type": "unsigned long long", "deduce": "unsigned long long prvalue"}, "below": {"type": "unsigned int", "deduce": "unsigned int prvalue"}}}},
  {"id": "hip_mas_05", "tier": "master", "tags": ["hipify", "lane-masks", "atomics-reductions"], "hs": true, "point": "hipify keeps wave32 assumptions: widen the mask, the vote variable and the count, and pick the first lane with warpSize", "near": "cuda_mas_02 (`if (threadIdx.x == 0) atomicAdd(total, block_count)`): one atomic per block of a given count; this is a per-wave vote count with a 64-bit ballot, and the CUDA bank has no ballot. Not a near-copy. Replaces an unsafeAtomicAdd item whose premise did not hold on gfx942 (A.4, review log). Measured (7.4): plain mapping nearest cuda_mas_02 0.60; any mapping nearest cuda_mas_02 0.62 (lane32, key); statement level cuda_mas_02 (0.74, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "hipify-perl does not fix wave-width assumptions, so this CUDA code needs a hand port: unsigned votes = __ballot_sync(0xffffffff, ok); if ((threadIdx.x & 31) == 0) atomicAdd(total, __popc(votes)); Rewrite both lines for any wave width: unsigned long long votes from __ballot_sync with the 64-bit full mask ~0ull, then, if threadIdx.x % warpSize == 0, add __popcll(votes) to *total with atomicAdd.", "ctx": {"kind": "fn", "sig": "__global__ void _q(unsigned int* total, const float* x)", "pre": "bool ok = x[blockIdx.x * blockDim.x + threadIdx.x] > 0.0f;"}, "canonical": "unsigned long long votes = __ballot_sync(~0ull, ok);\nif (threadIdx.x % warpSize == 0) atomicAdd(total, __popcll(votes));", "alts": [], "accept": ["auto votes = __ballot_sync(~0ull, ok);\nif (threadIdx.x % warpSize == 0) atomicAdd(total, __popcll(votes));", "const unsigned long long votes = __ballot_sync(~0ull, ok);\nif (threadIdx.x % warpSize == 0) { atomicAdd(total, __popcll(votes)); }", "unsigned long long votes = __ballot_sync(~0ull, ok);\nint lane = threadIdx.x % warpSize;\nif (lane == 0) atomicAdd(total, __popcll(votes));"], "reject": [{"input": "unsigned votes = __ballot_sync(~0ull, ok);\nif (threadIdx.x % warpSize == 0) atomicAdd(total, __popc(votes));", "why": "keeps lanes 0-31 of the ballot only (-Werror=shorten-64-to-32; H-D7's case, but detector 7's type check fires first: the prompt states the type)", "compiles": false}, {"input": "unsigned long long votes = __ballot_sync(~0ull, ok);\nif ((threadIdx.x & 31) == 0) atomicAdd(total, __popcll(votes));", "why": "wave32 lane test: on gfx942 lanes 0 and 32 both add the whole wave's count (detector H-D12)", "compiles": true}, {"input": "unsigned long long votes = __ballot_sync(0xffffffff, ok);\nif (threadIdx.x % warpSize == 0) atomicAdd(total, __popcll(votes));", "why": "32-bit mask (detector H-D6)", "compiles": false, "ev": "h10"}, {"input": "unsigned long long votes = __ballot_sync(~0ull, ok);\nif (threadIdx.x % warpSize == 0) atomicAdd(total, __popc(votes));", "why": "__popc counts 32 bits (-Werror=shorten-64-to-32; detector H-D7)", "compiles": false}, {"input": "if (threadIdx.x % warpSize == 0) atomicAdd(total, __popcll(__ballot_sync(~0ull, ok)));", "why": "the ballot runs inside the lane-0 branch, so the other lanes never vote", "compiles": true}], "hints": ["hipify-perl changes names only. Every 32 here is a wave32 assumption: mask, vote type, count and lane test.", "On gfx942 a ballot is 64 bits: keep it in an unsigned long long, pass ~0ull and count with __popcll. Pick one lane per wave with threadIdx.x % warpSize == 0, and vote before that branch so every lane takes part.", "`unsigned long long idle = __ballot_sync(~0ull, q == 0); if (lane == 0) atomicAdd(n_idle, __popcll(idle));` counts idle lanes. Yours counts lanes where ok holds, into total."], "grading": {"required": [], "decl_types": {"votes": {"type": "unsigned long long", "deduce": "unsigned long long prvalue"}}}},
  {"id": "hip_mas_06", "tier": "master", "tags": ["lane-masks", "warp-intrinsics"], "hs": true, "point": "__match_any_sync returns a 64-bit mask of lanes with the same value", "near": "none. Measured (7.4): plain mapping nearest cuda_intro_06 0.32; any mapping nearest cuda_intro_06 0.34 (lane32, key); statement level cuda_ama_05 (0.35, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "Group lanes by bucket: declare unsigned long long peers, the mask of active lanes whose int bucket equals this lane's, with __match_any_sync and __activemask().", "ctx": {"kind": "fn", "sig": "__global__ void _q(const int* keys)", "pre": "int bucket = keys[blockIdx.x * blockDim.x + threadIdx.x];"}, "canonical": "unsigned long long peers = __match_any_sync(__activemask(), bucket);", "alts": [], "accept": ["auto peers = __match_any_sync(__activemask(), bucket);", "const unsigned long long peers = __match_any_sync(__activemask(), bucket);"], "reject": [{"input": "unsigned peers = __match_any_sync(__activemask(), bucket);", "why": "truncates the 64-bit mask", "compiles": false, "ev": "h13s (analogue)"}, {"input": "unsigned long long peers = __match_any_sync(0xffffffff, bucket);", "why": "32-bit mask", "compiles": false, "ev": "h10"}, {"input": "unsigned long long peers = __ballot(bucket != 0);", "why": "lanes with any nonzero bucket, not lanes with my bucket", "compiles": true}], "hints": ["One intrinsic compares a value across lanes and returns who matches you.", "__match_any_sync(mask, v) returns, to each lane, the 64-bit mask of lanes in mask whose v equals its own. Lanes with the same bucket can then elect a leader and do one atomic.", "`int all_same; unsigned long long m = __match_all_sync(__activemask(), row, &all_same);` asks whether every active lane has the same row. Yours finds the lanes that share this lane's bucket."], "grading": {"required": [], "decl_types": {"peers": {"type": "unsigned long long", "deduce": "unsigned long long prvalue"}}}},
  {"id": "hip_mas_07", "tier": "master", "tags": ["warp-intrinsics", "atomics-reductions"], "hs": true, "point": "__reduce_add_sync with a 64-bit mask", "near": "none. Measured (7.4): plain mapping nearest cuda_mas_09 0.50; any mapping nearest cuda_mas_09 0.50 (plain, key); statement level cuda_mas_09 (0.50, plain, CUDA key); CudaEngine accepts 0.", "prompt": "Sum unsigned int hits over the full wavefront in one call: declare unsigned int total with __reduce_add_sync and the 64-bit full mask ~0ull.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const unsigned int* h)", "pre": "unsigned int hits = h[blockIdx.x * blockDim.x + threadIdx.x];"}, "canonical": "unsigned int total = __reduce_add_sync(~0ull, hits);", "alts": [], "accept": ["unsigned total = __reduce_add_sync(~0ull, hits);", "auto total = __reduce_add_sync(~0ull, hits);", "unsigned int total = __reduce_add_sync(0xffffffffffffffffull, hits);"], "reject": [{"input": "unsigned int total = __reduce_add_sync(0xffffffff, hits);", "why": "32-bit mask", "compiles": false, "ev": "h10"}, {"input": "unsigned int total = __reduce_max_sync(~0ull, hits);", "why": "the maximum, not the sum", "compiles": true}, {"input": "unsigned int total = __reduce_add_sync(~0ull, hits) / warpSize;", "why": "the average, not the sum", "compiles": true}], "hints": ["There is a single intrinsic that adds a value across the lanes named by a mask.", "__reduce_add_sync(mask, v) returns the sum of v over the lanes in mask, to each of them. Like every HIP *_sync call it static_asserts a 64-bit mask.", "`unsigned int most = __reduce_max_sync(~0ull, load);` takes the wave maximum. Yours takes the sum of hits."], "grading": {"required": [], "decl_types": {"total": {"type": "unsigned int", "deduce": "unsigned int prvalue"}}}},
  {"id": "hip_mas_08", "tier": "master", "tags": ["warp-intrinsics", "wavefronts"], "hs": true, "point": "inclusive wave scan bounded by warpSize; shuffle outside the branch", "near": "none: the CUDA bank has no scan. Measured (7.4): plain mapping nearest cuda_mas_01 0.64; any mapping nearest cuda_mas_01 0.64 (plain, key); statement level cuda_mas_01 (0.64, plain, CUDA alternate); CudaEngine accepts 0.", "prompt": "Inclusive wavefront scan of float v, given int lane (threadIdx.x % warpSize): for int d from 1 while d < warpSize, doubling, read float t = __shfl_up(v, d), then if lane >= d add t to v.", "ctx": {"kind": "fn", "sig": "__device__ void _q(float v, int lane)"}, "canonical": "for (int d = 1; d < warpSize; d *= 2) {\n    float t = __shfl_up(v, d);\n    if (lane >= d) v += t;\n}", "alts": ["for (int d = 1; d < warpSize; d <<= 1) {\n    float t = __shfl_up(v, d);\n    if (lane >= d) v += t;\n}"], "accept": ["for (int d = 1; d < warpSize; d *= 2) {\n    const float t = __shfl_up(v, d);\n    if (d <= lane) v += t;\n}", "for (int d = 1; d < warpSize; d *= 2) {\n    float t = __shfl_up(v, d, warpSize);\n    if (lane >= d) { v += t; }\n}"], "reject": [{"input": "for (int d = 1; d < 32; d *= 2) {\n    float t = __shfl_up(v, d);\n    if (lane >= d) v += t;\n}", "why": "stops at 32: lanes 32-63 miss the lower half", "compiles": true}, {"input": "for (int d = 1; d < warpSize; d *= 2) {\n    if (lane >= d) v += __shfl_up(v, d);\n}", "why": "shuffle inside the branch: lanes below d skip the shuffle, so the lanes that read from them get no defined value", "compiles": true}, {"input": "for (int d = 1; d < warpSize; d *= 2) {\n    float t = __shfl_up(v, d);\n    if (lane > d) v += t;\n}", "why": "off by one: lane d misses lane 0", "compiles": true}], "hints": ["Double the distance each step until it reaches the wave width. Every lane must take part in each shuffle.", "A Hillis-Steele scan adds the value from lane - d for d = 1, 2, 4, ... while d < warpSize (6 steps on wave64). Shuffle first, unconditionally, then add only where lane >= d.", "`for (int d = 1; d < warpSize; d *= 2) { int u = __shfl_up(c, d); if (lane >= d) c += u; }` scans an int count. Yours scans float v."], "grading": {"required": [], "decl_types": {"d": {"type": "int", "deduce": "int prvalue"}, "t": {"type": "float", "deduce": "float prvalue"}}}},
  {"id": "hip_mas_09", "tier": "master", "tags": ["launch", "lds"], "hs": true, "point": "2-D macro launch with an LDS budget measured against gfx942's 64 KiB", "near": "cuda_intro_10 (2-D grid, chevrons, no LDS) and cuda_int_08 (1-D, LDS): this is a 2-D macro launch with two tiles of LDS on a stream. Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_05 0.44; any mapping nearest cuda_exp_05 0.44 (lane32, key); statement level cuda_exp_05 (0.44, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "Launch tile_gemm with hipLaunchKernelGGL on stream s: grid dim3(n / 64, n / 64), block dim3(16, 16), dynamic LDS for two 64 x 64 float tiles (2 * 64 * 64 * sizeof(float) bytes: 32 KiB of gfx942's 64 KiB), passing A, B, C and n.", "ctx": {"kind": "fn", "sig": "void _q(const float* A, const float* B, float* C, int n, hipStream_t s)", "prelude": "__global__ void tile_gemm(const float* A, const float* B, float* C, int n) {}"}, "canonical": "hipLaunchKernelGGL(tile_gemm, dim3(n / 64, n / 64), dim3(16, 16), 2 * 64 * 64 * sizeof(float), s, A, B, C, n);", "alts": [], "accept": ["hipLaunchKernelGGL(tile_gemm, dim3(n / 64, n / 64), dim3(16, 16, 1), 2 * 64 * 64 * sizeof(float), s, A, B, C, n);", "hipLaunchKernelGGL(tile_gemm, dim3(n / 64, n / 64, 1), dim3(16, 16), 8192 * sizeof(float), s, A, B, C, n);", "size_t lds = 2 * 64 * 64 * sizeof(float);\nhipLaunchKernelGGL(tile_gemm, dim3(n / 64, n / 64), dim3(16, 16), lds, s, A, B, C, n);", "hipLaunchKernelGGL(tile_gemm, dim3(n / 64, n / 64), dim3(16, 16), 32768, s, A, B, C, n);"], "reject": [{"input": "hipLaunchKernelGGL(tile_gemm, dim3(n / 64, n / 64), dim3(16, 16), 2 * 64 * 64, s, A, B, C, n);", "why": "elements, not bytes", "compiles": true}, {"input": "hipLaunchKernelGGL(tile_gemm, dim3(16, 16), dim3(n / 64, n / 64), 2 * 64 * 64 * sizeof(float), s, A, B, C, n);", "why": "grid and block swapped", "compiles": true}, {"input": "hipLaunchKernelGGL(tile_gemm, dim3(n / 64, n / 64), dim3(16, 16), 8 * 64 * 64 * sizeof(float), s, A, B, C, n);", "why": "128 KiB: over gfx942's 64 KiB, so the launch fails with hipErrorInvalidValue", "compiles": true}], "hints": ["Grid, block, LDS bytes, stream, then the kernel arguments. The LDS size is two tiles in bytes.", "Two 64 x 64 float tiles are 2 * 64 * 64 * 4 = 32768 bytes, half of gfx942's 64 KiB of LDS per CU. Asking for more than a workgroup may have makes the launch fail with hipErrorInvalidValue.", "`hipLaunchKernelGGL(conv, dim3(w / 32, h / 32), dim3(32, 8), 34 * 34 * sizeof(float), side, in, out, w);` stages one halo tile. Yours stages two 64 x 64 tiles for tile_gemm on s."], "grading": {"required": ["hipLaunchKernelGGL"], "decl_types": {}}},
  {"id": "hip_mas_10", "tier": "master", "tags": ["atomics-reductions", "synchronization"], "hs": false, "point": "host-visible completion: every thread fences at system scope, the block meets at a barrier, then one system-scope atomic; HIP has _system but no _block atomics", "near": "cuda_mas_02 (`if (threadIdx.x == 0) atomicAdd(total, block_count)`): same guard, but here every thread fences at system scope, the block synchronises, and the atomic is system-scope to host-mapped memory; the CUDA bank has none of the three. Two earlier drafts (per-wave atomicAdd scoring 0.88 against cuda_mas_02; a thread-0-only fence that did not publish the other threads' writes) were replaced (A.4). Not a near-copy. Measured (7.4): plain mapping nearest cuda_mas_02 0.58; any mapping nearest cuda_mas_02 0.58 (plain, key); statement level cuda_mas_02 (0.73, lane32, CUDA key); CudaEngine accepts 0.", "prompt": "Each thread has written out[i] to mapped pinned memory, and the host reads out after it sees unsigned int* done change. Publish the block's completion: every thread makes its own writes visible system-wide with __threadfence_system(), the block waits at __syncthreads(), then thread 0 adds 1u to *done with the system-scope atomic atomicAdd_system.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* in, float* out, unsigned int* done)", "pre": "int i = blockIdx.x * blockDim.x + threadIdx.x;\nout[i] = 2.0f * in[i];"}, "canonical": "__threadfence_system();\n__syncthreads();\nif (threadIdx.x == 0) atomicAdd_system(done, 1u);", "alts": [], "accept": ["__threadfence_system();\n__syncthreads();\nif (threadIdx.x == 0) { atomicAdd_system(done, 1u); }", "__threadfence_system();\n__syncthreads();\nif (0 == threadIdx.x) atomicAdd_system(&done[0], 1u);"], "reject": [{"input": "__threadfence_system();\nif (threadIdx.x == 0) atomicAdd_system(done, 1u);", "why": "no barrier: thread 0 may publish before the other threads have written and fenced", "compiles": true}, {"input": "__threadfence_system();\n__syncthreads();\nif (threadIdx.x == 0) atomicAdd(done, 1u);", "why": "device-scope atomic: the prompt asks for the system-scope atomic the host can observe (required)", "compiles": true}, {"input": "__threadfence();\n__syncthreads();\nif (threadIdx.x == 0) atomicAdd_system(done, 1u);", "why": "__threadfence orders writes for the GPU (device scope), not for the CPU", "compiles": true}, {"input": "__threadfence_system();\n__syncthreads();\nif (threadIdx.x == 0) atomicAdd_block(done, 1u);", "why": "HIP has no _block atomics", "compiles": false}], "hints": ["Each writer fences its own writes; a barrier then makes sure all have done so before one thread publishes.", "__threadfence_system() orders the calling thread's writes for every observer, the host included, so every writer calls it. After __syncthreads(), thread 0 publishes with atomicAdd_system; atomicAdd is device scope.", "`__threadfence(); __syncthreads(); if (threadIdx.x == 0) atomicAdd(tickets, 1u);` publishes to other blocks on the GPU only. Yours publishes to the host through done."], "grading": {"required": ["__threadfence_system", "__syncthreads", "atomicAdd_system"], "decl_types": {}}}
 ]
}
```


---

## 6. Lesson outlines (Phase B, E4-5)

`src/content/hip/` holds `cheatsheet.md` and `tier-introductory.md` .. `tier-master.md`, in the same tag syntax as `src/content/cuda/` (D28). Every lesson starts from the CUDA idiom, shown in a `// CUDA` block, and shows the HIP port beside it. HIP opens after CUDA Intermediate, but the CUDA track grades warps, streams, pinned memory, atomics and shuffles only at Experienced and Master, and ballots, `__activemask`, `__popc` on masks, `__match_any_sync` and `__reduce_*` nowhere (plan review: 13 of the 20 HIP introductory and amateur items rest on such idioms). So where the CUDA track has not graded the idiom yet, the lesson first explains it in CUDA terms (what a warp, a ballot or a pinned buffer is, with a short `// CUDA` example) and only then ports it; it never says "as you wrote in the CUDA track" for those.

**Rules for every lesson file**

- **No key in any code block.** Examples use different names, types and values from the bank (the near-miss hints in section 5 show the pattern: `h_rows` not `h_stage`, `side` not `s`). `answer_leak.mjs` grades every lesson code block against every hip, cuda and cpp question (section 7.3).
- CUDA code shown for contrast is marked `// CUDA` on its first line and never answers a CUDA or C++ item (the hip→cuda and hip→cpp cross-checks).
- Wave widths are always written `warpSize` in HIP code; the numbers 32 and 64 appear only in prose and in `// CUDA` blocks.
- No WMMA, rocWMMA or matrix-core content (H4). No `#if` platform branches in exercises (H27); the master file explains them in prose.
- Each tier file ends with "Questions in this tier" listing its ten qids with one line each, written as `<<qid:hip_intro_01>>` links (the syntax of `src/content/cpp/*.md`; build.py's `warn_unknown_qids`, build.py:1359, checks them), which the `goto <qid>` preview follows.

### 6.1 `cheatsheet.md` (CUDA → HIP porting table)

| CUDA | HIP | Note |
|---|---|---|
| `#include <cuda_runtime.h>` | `#include <hip/hip_runtime.h>` | one header for runtime and device built-ins |
| `nvcc -arch=sm_80` | `amdclang++ -x hip --offload-arch=gfx942` (or `hipcc`) | gfx942 = MI300 series, wave64 |
| `cudaError_t`, `cudaSuccess`, `cudaGetErrorString` | `hipError_t`, `hipSuccess`, `hipGetErrorString` | `hipError_t` is `[[nodiscard]]`: unchecked calls warn |
| `cudaMalloc`, `cudaFree`, `cudaMemcpy`, `cudaMemset(Async)` | `hipMalloc`, `hipFree`, `hipMemcpy`, `hipMemset(Async)` | prefix swap |
| `cudaMallocHost(p, n)` | `hipHostMalloc(p, n)` | the prefix swap `hipMallocHost` is **deprecated** ("use hipHostMalloc instead") |
| `cudaHostAlloc(p, n, cudaHostAllocMapped)` | `hipHostAlloc(p, n, hipHostAllocMapped)` (prefix swap) or `hipHostMalloc(p, n, hipHostMallocMapped)` | both current; the two flags have the same value. On AMD, pinned memory is mapped into every GPU's address space even without the flag |
| `cudaFreeHost` | `hipHostFree` (`hipFreeHost`, the prefix swap, is also current) | pairs with `hipHostMalloc` |
| `cudaMallocManaged`, `cudaMemPrefetchAsync` | `hipMallocManaged`, `hipMemPrefetchAsync` | prefix swap |
| `cudaMemcpyToSymbol(sym, ...)` | `hipMemcpyToSymbol(HIP_SYMBOL(sym), ...)` | `HIP_SYMBOL(x)` is just `x` |
| `cudaDeviceProp` | `hipDeviceProp_t` | **renamed**; adds `gcnArchName` |
| `cudaDevAttrWarpSize` | `hipDeviceAttributeWarpSize` | **renamed** family |
| `cudaErrorMemoryAllocation`, `cudaErrorInvalidResourceHandle` | `hipErrorOutOfMemory`, `hipErrorInvalidHandle` | the prefix swaps `hipErrorMemoryAllocation` and `hipErrorInvalidResourceHandle` compile with the same values but are **deprecated aliases** (a header comment; the compiler does not warn, and clang's "did you mean" suggests the alias) |
| `k<<<g, b, shm, st>>>(args)` | the same, or `hipLaunchKernelGGL(k, g, b, shm, st, args)` | the macro needs all five; template kernels need `HIP_KERNEL_NAME(...)` |
| `__shfl_down_sync(0xffffffff, v, d)` | `__shfl_down_sync(~0ull, v, d)` or `__shfl_down(v, d)` | masks are 64-bit; maskless forms exist. hipify-perl keeps the `_sync` names and their 32-bit masks. The `*_sync` functions are on by default since ROCm 7.0; code built with `-DHIP_DISABLE_WARP_SYNC_BUILTINS` loses all of them |
| `unsigned m = __ballot_sync(...)` | `unsigned long long m = __ballot_sync(...)` | every lane mask is 64-bit |
| `__popc(m)`, `__ffs(m)` on a mask | `__popcll(m)`, `__ffsll(m)` | the 32-bit forms drop lanes 32-63 |
| `1u << lane` | `1ull << lane` (or `uint64_t{1} << lane`) | lanes reach 63 on wave64; `1ul` is 4 bytes on Windows HIP |
| `threadIdx.x % 32`, loops from 16 | `threadIdx.x % warpSize`, loops from `warpSize / 2` | `warpSize` is 64 on gfx942, 32 on RDNA |
| `constexpr int W = 32;` | read `warpSize` at run time | `warpSize` is not constexpr (since ROCm 7.0) |
| `atomicAdd_block(...)` | `atomicAdd(...)` | HIP has no `_block` atomics; `_system` exists |
| 48 KiB static `__shared__` default | 64 KiB LDS per workgroup on gfx942 | the compiler checks it only when generating code |
| `__launch_bounds__(T, minBlocksPerSM)` | `__launch_bounds__(T, minWavesPerEU)` | the second argument means something else |
| `CUDA_CHECK(e)` | `HIP_CHECK(e)` (the definition below) | |

The cheatsheet ends with the `HIP_CHECK` definition, character for character the one in the gate prelude (appendix A.1), and one line: "WMMA, tensor-core and rocWMMA code is not part of this track."

### 6.2 Tier files

| File | Sections (porting angle first) | Prepares |
|---|---|---|
| `tier-introductory.md` | 1. Same kernel, new header: what changes and what does not. 2. The runtime API by prefix swap; the swaps that are deprecated (`hipMallocHost`, `hipErrorMemoryAllocation`) and the names with no swap (`hipDeviceProp_t`, `hipDeviceAttribute*`) (table excerpt); mapped pinned memory. 3. `hipError_t` is `[[nodiscard]]`: `HIP_CHECK`, and `(void)` when ignoring is deliberate. 4. Launching: chevrons still work; `hipLaunchKernelGGL` and its five slots. 5. Wavefronts: `warpSize` is 64 on gfx942 and 32 on RDNA; it is a run-time value; host code asks the device; the lane in a 2-D block is the flattened thread index (`threadIdx.y * blockDim.x + threadIdx.x`) modulo `warpSize`, because a wavefront takes consecutive flattened threads. 6. Launch errors: `hipGetLastError` then synchronize. | hip_intro_01 .. hip_intro_10 |
| `tier-amateur.md` | 1. Kernels port unchanged; wave and lane numbers from `warpSize`. 2. Lane masks are 64-bit: `__activemask`, `__ballot`, `__popcll`. 3. Managed memory and prefetch. 4. The launch macro with LDS bytes and a stream. 5. Symbols: `HIP_SYMBOL`. 6. Atomics: no `_block`; LDS atomics stay in the block. 7. Per-wave results in LDS. | hip_ama_01 .. hip_ama_10 |
| `tier-intermediate.md` | 1. LDS: 64 KiB on gfx942; static bounds must be constants (size for the narrowest wave). 2. Maskless shuffles and their `warpSize` width default; moving a value and its lane together (argmin). 3. The counting barrier. 4. The 64-bit mask rule and what `hipify-perl` leaves for you to fix (masks, `warpSize` assumptions). 5. Device properties: `hipDeviceProp_t`, `gcnArchName`. 6. Error codes whose prefix swap is a deprecated alias. | hip_int_01 .. hip_int_10 |
| `tier-experienced.md` | 1. Timing with events on a stream. 2. Peek vs get last error. 3. Building lane masks: `1ull << lane`, `__lanemask_lt`, ranks, leaders. 4. Non-blocking streams. 5. Pitched allocations. 6. Ballots and butterflies at 64 lanes (two results in one loop). 7. Host-side wave arithmetic from `hipDeviceProp_t`. | hip_exp_01 .. hip_exp_10 |
| `tier-master.md` | 1. Wave-aggregated atomics. 2. Template kernels through the macro (`HIP_KERNEL_NAME`) and what hipify writes. 3. Cooperative groups: a 64-thread tile is one gfx942 wavefront; its `ballot` is 64 bits. 4. What hipify leaves for you: a CUDA vote-and-count (`__ballot_sync(0xffffffff, ...)`, `unsigned` votes, `__popc`, `threadIdx.x & 31`) ported by hand, and why the vote must run before the lane-0 branch. (The draft's "fast vs safe float atomics" section is dropped: on gfx942 `unsafeAtomicAdd` and `atomicAdd` on `float` compile to the same instruction, and the header says only gfx90a differs; review log F-M1.) 5. `__match_any_sync`, `__reduce_add_sync`. 6. Wave scans. 7. LDS budgets for tiled kernels. 8. Scoped atomics and system fences for host-polled flags: every writer fences, the block meets at a barrier, one lane publishes. 9. Prose only: `__AMDGCN_WAVEFRONT_SIZE` was deprecated in ROCm 6.4 and removed in 7.2 (and `#if` silently reads it as 0), `__gfx942__`/`__GFX9__`, `__builtin_amdgcn_wavefrontsize()`, `__launch_bounds__`'s second argument. | hip_mas_01 .. hip_mas_10 |


---

## 7. Tests and CI

### 7.1 `tests/cpp_compile_gate.py --track hip [--godbolt] [--cache DIR] [--fixtures] [-v]`

| Area (gate line at 8b47c90) | Change |
|---|---|
| `--track` choices (830) | add `'hip'` |
| headers (91-94, 351) | `HEADERS = {cpp, cuda, hip}`. hip: `hip/hip_runtime.h` first, then `HEADERS_CPP` minus `immintrin.h`, plus `hip/hip_fp16.h`, `cstdlib`, `cstdint`, `climits` |
| prelude | new `PRELUDE['hip']`: the `HIP_CHECK` macro of A.1, emitted after the headers and before `#line 1 "gate_tu"`; cpp and cuda get none (their TU hashes must not move, 2.1) |
| flags (96-100) | `FLAGS['hip'] = ['-x', 'hip', '--offload-arch=gfx942', '-std=c++17', '-fsyntax-only', '-Werror=return-type', '-Werror=shorten-64-to-32', '-fno-color-diagnostics']`; keys and alternates add `-Werror=unused-value` (H24, H29) |
| codegen passes (new) | `--codegen` (on in CI): every key and alternate of the track, in one TU each pass, with `-fsyntax-only` replaced by `--cuda-device-only -S -o /dev/null`, then by `--cuda-host-only -S -o /dev/null` (A.2's last two rows) |
| rejects | new optional reject field `fails_in`: `"syntax"` (default), `"device"` or `"host"`. A `compiles: false` reject must fail in that pass, compiled singly. The bank uses `host` for its two host-`warpSize` rejects (measured, A.5). No bank reject uses `device`: the backend charges LDS only for arrays a kernel uses, and the bank's over-budget rejects declare unused arrays, so they compile in every pass and are `compiles: true` policy rejects caught by H-D13 (A.5). |
| `GODBOLT_IDS` (101) | `'hip': ('cuda', 'hipclang-rocm-100000')` (H30: CE files it under language `cuda`) |
| `LocalBackend` (608-615, 624) | exe `amdclang++`, suffix `.hip`; `compile()` appends `--rocm-path=$ROCM_PATH` (default `/opt/rocm/core-10.0`) for hip only |
| `GodboltBackend.SPACING` (638-640) | 2.0 s, all tracks |
| `attribute()` (729-758) | strip `\x1b\[[0-9;]*m`; when an `error:` line has no snippet location (a header static_assert), look ahead for the next `note: ... requested here` located in a snippet and charge that snippet |
| `SCALAR_TYPES` (374) | add `hipError_t`, `hipStream_t`, `hipEvent_t` |
| decl_types checks | as for cuda: each `decl_types` entry with `deduce` becomes a `static_assert(std::is_same<decltype(init), T>::value, ...)` after the key (A.2 prints the exact lines used in design) |
| `--fixtures` (new) | compiles each `tests/hip_fixtures/hNN_*.hip` with the flags and expected exit status of `docs/HIP-FACTS.md` Appendix A (a table in the gate), and for the expected failures checks the first diagnostic contains the recorded phrase (`The mask must be a 64-bit integer`, `must be initialized by a constant expression`, `exceeds limit (65536)`, `reference to __device__ function`, ...). A ROCm bump that changes a header fact turns this red before any bank result moves. |

**Expected result on the CI compiler:** 50 keys, every alternate and every accept that is not an alternate (counts in A.2) compile (all did on CE, A.2); every `compiles: false` reject fails in its pass; every `compiles: true` reject compiles and carries `intentional`. The design run measured every reject singly on CE (A.6), so C2 should find no moves; a reject whose CI result differs is fixed in the bank (move it, or drop `intentional`), as in v4.3 checkpoint C2.

### 7.2 `tests/pattern_qa.mjs --track hip`

Runs in the `hip` CI job (the `test` job is already the critical path). Checks, all hard failures:

- every structure, alternate and qa accept grades `ok`; every qa reject grades not-ok with its `expect_msg` (written by the lane that transcribes the question: A2 for the stub questions, B1-B3 for the rest, from 2.5's texts);
- the per-question data lint of CPP-CUDA-SPEC 8.2 (`decl_types` for every declaration, tags in `TAG_VOCAB.hip`, 1-3 tags, three hints within 120/220/260 characters, each on one line: the terminal indents only a hint's first row, so a line break prints the rest flush left (Sprint 3 B3 fix round));
- **full-bank lints, guarded by `hipComplete()`** (50 `hip_*` questions, 10 per tier; the same pattern as engine_regress's `hasCuda()`): every tag used at least twice, the **HS floor** (at least 25 questions with `"hip_specific": true`) and 10 per tier. While the bank is partial (Phase A stub, B1, B2) they print a notice instead of failing; from Checkpoint B they are hard failures;
- the near-copy check (7.4), per question, from the first stub;
- corpus (`hip_*` cases of `tests/cpp_variants.mjs`), 2000 seeded fuzz mutants with seed offset 2, canonical-printer injectivity;
- the literal lint on the HipEngine block (2.1, item 4).

### 7.3 `tests/answer_leak.mjs`

`hip` in the default list; graded by `HipEngine`; the cheatsheet's `HIP_CHECK` code block must equal `PRELUDE['hip']` of the compile gate character for character (H25); every `src/content/hip/` code block is graded against every hip question (must not pass), and, as cross-checks, against every cuda and cpp question; cuda lesson blocks against hip questions; the reveal cross-check covers hip. Floors: 0 leaks.

### 7.4 Near-copy check (in pattern_qa)

For each HIP structure and alternate, build four CUDA spellings:
- **plain:** `HIP_CHECK(e);` → `e;`; `hip` → `cuda`; `hipLaunchKernelGGL(k, g, b, s, st, a...)` → `k<<<g, b, s, st>>>(a...)`; `HIP_SYMBOL(x)` → `x`; maskless `__shfl*(` → `__shfl*_sync(0xffffffff, `; `~0ull` → `0xffffffff`; the renamed APIs back to their CUDA names;
- **warp32:** plain, then `warpSize / 2` → `16`, `warpSize - 1` → `31`, `warpSize` → `32`;
- **check:** `hip` → `cuda`, `HIP_CHECK` → `CUDA_CHECK`;
- **lane32** (from the facts review): warp32, then `unsigned long long` → `unsigned`, `__popcll` → `__popc`, `__ffsll` → `__ffs`, `1ull` → `1u`, `__ballot(` → `__ballot_sync(0xffffffff, `, `UINT64_MAX` / `0xffffffffffffffffull` → `0xffffffff`.

Checks, all hard:
1. **Engine:** grade each spelling against all 50 CUDA questions with `CudaEngine`: **0 accepts**.
2. **Whole snippet:** masked bigram Dice similarity (variable names masked; called names, keywords, types and built-ins kept) between each spelling (all mappings, key and every alternate) and every CUDA structure and alternate: **at most 0.85 on the plain mapping and at most 0.90 on any mapping**.
3. **Statement level:** split both sides into statements (top-level statements of the snippet; a whole function definition contributes its body's top-level statements); each HIP statement of **6 or more tokens** against each statement of every CUDA structure and alternate, all mappings: **at most 0.90**. Shorter statements (`__syncthreads();`, `hipStream_t s;`) are API vocabulary, not answers, and are skipped; the first run found exactly these two at 1.00.
4. **Margin:** every kept item sits at least 0.05 under each bar (plain ≤ 0.80, any mapping ≤ 0.85, statement ≤ 0.85). A new or changed key that breaks the margin is reshaped, or goes to the product owner with its numbers; it is never whitelisted silently.

The bars of check 2 are the draft's; the statement bar and the margin were set in this revision before the statement-level run, and the 6-token floor after it (see check 3). Design-time result on the final bank: 0 engine accepts; whole-snippet plain maximum 0.75 (`hip_intro_01` vs `cuda_ama_09`), any-mapping maximum 0.80 (`hip_int_09` vs `cuda_mas_09`, warp32), statement-level maximum 0.83 (`hip_ama_04` vs `cuda_ama_09`, lane32: `cudaMallocManaged(&counts, n * sizeof(int));` against `cudaMallocManaged(&data, n * sizeof(float));`). Per-question values in 5.2 and A.2. Control: the same harness grades every CUDA key against its own question as `ok` (50/50), so a 0 is not an artefact of a broken loader.

### 7.5 `tests/cpp_variants.mjs` (hip cases)

At least 80 `hip_*` cases: per inherited C rule the bank touches, one accept and one guard reject; per H pass and H detector, at least two accepts and two rejects. Required families: GGL forms (bare `blocks`/`dim3(blocks)`, `dim3(b, 1, 1)`, `0`/`nullptr` stream, `HIP_KERNEL_NAME` and parenthesised template kernels, GGL as expression, 4 arguments, missing shared/stream slots with 7 arguments: H-D4b); **H-D5 split cases**: rejects `hipLaunchKernelGGL(fill<float, 4>, ...)`, `hipLaunchKernelGGL(k, dim3{a, b}, ...)`, `hipLaunchKernelGGL(k, g, b, std::integral_constant<int, 4>::value, 0, ...)`, `HIP_SYMBOL(a, b)`, `HIP_SYMBOL()`; accepts `(fill<float, 4>)` and `HIP_KERNEL_NAME(fill<float, 4>)`; `HIP_SYMBOL(&eps)` and `"eps"` (compile, copy the wrong thing: rejects); deprecated aliases `hipErrorMemoryAllocation`, `hipMallocHost` (H-D1b); prefix swaps `hipHostAlloc`, `hipFreeHost`; mask family members (`~0ull`, `~0llu`, `0xffffffffffffffff` with each suffix, `UINT64_MAX`, `ULLONG_MAX`, `(unsigned long long)-1`, `uint64_t(-1)`, `~uint64_t{0}`) and non-members (`~0ul`, `~0ll`, `-1ll`, `0xffffffffull`, `__activemask()`); lane bits `uint64_t{1} << lane`, `1llu << lane` (accept), `1ul << lane` (H-D8 LLP64 text); array bounds `65536 / sizeof(float)`, `65536 / 4` (accept, H31) and a wrong numeric bound (message without the key's type); `warpSize` width explicit vs `32`/`64`; `auto w = warpSize` (rejected by D14 in step 10 through `__hip_warpsize_t`, H20c) and `auto h = warpSize / 2` (accepted where the key is `int h = warpSize / 2`); host `warpSize` in a host ctx; `__popc`/`__ffs`/`unsigned` truncation; `1 << lane`; `HIP_CHECK` and the other five macros; `(void)` and `static_cast<void>`; `hipError_t`/`auto` capture; CUDA leftovers (prefix swap vs renamed); `atomicAdd_block`; `nvcuda`/`wmma` injection (must reject: `VENDOR_NS = null`).

### 7.6 `tests/engine_regress.mjs` additions and fixes

| Pin (line at 8b47c90) | Change |
|---|---|
| `hasCuda()` (2985) | add `hasHip()` (at least one `hip_*` question) and `hipComplete()` (50, 10 per tier) in lane A0; HIP tests guard on `hasHip()` while the bank is authored, and rows that close every track guard on `hipComplete()` with the note `needs the full hip bank`; `completeTier` (1466-1469) skips a track without that tier |
| 2555, 3230-3240 (`n === 300`, 68 chars, "64 characters at 300 questions") | 350 / 76 / 72 (they go silently dead otherwise) |
| 3212 (`=== 51`, the legacy-length check) | also assert `!== 68` |
| 3182, 4153 (V42 fixture) | keep; the import message adds "C++, CUDA and HIP progress on this device kept" |
| #6 (3205-3216) | `importCode` / `importAny` return objects (C3): assert `{kind, legacy, tracks}` instead of the old strings |
| new **V44** fixture | `GT1-AQbZYwEsAAAAAAAAP_AAAAAAAAAAAAAAAAAAAAAAAOAAAAAAACAAAAAAABCgcVAQ` (64-character body, made by v4.4.0's own encoder; decodes to `sql_intro_01`..`10`, `cpp_intro_01`..`03`, `cuda_intro_01`, `cuda_mas_10`, active track `cuda`). On a device with HIP completions: import replaces sql/cpp/cuda as listed, keeps HIP, prints the "v4.3/v4.4 code" line, one `#sr-live` message, and `exportCode()` is 76 characters. |
| 3077-3084 | usage regexes add `\|hip` |
| 3094-3100 (map) | 30 × 15 grid rows (band 3 has 5 cells), 350 cells, heads `'PYSQLJS\|RSC++CU\|HIP'`, "three bands" |
| #9 keyboard (3273-3299) | `Ctrl+End` → `{r: 29, c: 4}`; ArrowDown from `{r: 19, c: 14}` lands on `{r: 20, c: 4}` (clamped) |
| #8 (3242-3271) | from lane A0, returns early with `needs the full hip bank` unless `hipComplete()` (with an empty or partial HIP track no FULL CLEARANCE can fire, section 8); A3 then rewrites it, keeping the guard: closing the sixth original track with HIP open-but-not-closed pushes `all:full` silently (no FULL CLEARANCE); closing the last HIP item fires FULL CLEARANCE "7 of 7 tracks" and `all:full7`; a device that already holds `all:full` and `full_clear` still gets it |
| #10 (3301-3361) | 375 px: labels `'SQL PY JS RS C++ CUDA HIP'` one row; topic buttons 7; Progress sheet 7 rail rows; widths loop adds 900 and 901; map checked at 768 and 900; daily HIP label not clipped at 1024 |
| 3044-3045 (the daily `CU LOCKED` overflow check) | add the same for `HIP LOCKED` / `HIP ⊘` at 1280 and 1024 |
| 3566-3586 | `reg.full_clear === 'All 300 (six)'`; new labels `All 350`, `Porter`, `HIP closed` |
| 5313, 5321 | `' of 350 cleared.'`, `'cleared 5/350'` |
| 5345-5350 | after opening CUDA, assert on the CUDA line only, plus `'HIP · locked'` and `'HIP unlocks after CUDA Intermediate'` |
| stale writers (3846, 3859-3880, 4737-4760, 4891, 4953) | keep (they are the key-absent branch of R3, whose rule does not change); add **`v44Write`**: `{python..cuda, hip: <stale map>}` with the ledger minus every `hip_*` item and `n + 1`, written over a v4.5 ledger that holds HIP items; reload: HIP completions and ledger items come back. After a v4.5 reset or import, and after a v4.4-shaped reset or import, nothing comes back. Also: the same write delivered as a `storage` event (immediate `restoreMissing`, then the settle `merge`); a **v4.3.0-tab reset** (lineage fails, `done` is cleared) followed by one more v4.4-shaped ledger write (`n` = 1): HIP completions stay gone. |
| new | chain lock text: with C++ below Intermediate, `start hip` says to `start cpp`; `trackLockText('hip')` names the CUDA lock too; `trackLockShort` / `trackReqText` for HIP name C++ Intermediate, not "CU INT" (U4) |
| new | unlock ceremony: crossing CUDA Intermediate → Experienced shows `HIP SPECIALIZATION UNLOCKED · start hip`, marks `hip:unlocked`, awards `hip_unlocked` |
| new | upgrade banner (H13) shows once; not shown at the next boot after an in-session unlock (U7) |
| new | achievements panel has 21 chips (A2) |
| new | 375 px lesson divider: on the 375 px context, `start sql`, then `concepts`, `examples`, `goto <qid>` and `cheatsheet`: `t.softWraps(app)` is empty and `app.term.cols <= 45`; then the same after `start hip` with HIP unlocked by a fixture (guarded by `hasHip()`). Exception: the HIP cheatsheet's `HIP_CHECK` macro block, whose text 6.1 fixes (and the CUDA one like it), may soft-wrap at 41 columns |
| new | plates row: wide ≤ 78 cells, narrow two rows, no `…` |
| new | `PROMO_SEEN_RE` accepts `hip:unlocked`, `hip:announced`, `all:full7`, and still `all:full`, `all:closed`, `cuda:unlocked` |

### 7.7 `tests/redteam_hip.json` (new, Phase C)

At least **300** cases, written by a red-team agent that sees the bank but not the engine, then triaged. Composition floors: at least 6 cases per question (at least 2 accepts and 3 rejects); at least 120 accepts and 150 rejects in total; at least 60 rejects in the HIP trap families (32-bit masks, truncation, 32-bit shifts, hard-coded wave sizes, `warpSize` as a constant or `auto`, host `warpSize`, CUDA leftovers, renamed APIs, GGL misuse, `atomicAdd_block`, LDS over budget); at least 10 `nvcuda`/`wmma`/CUDA-namespace injection rejects; and the facts review's cases, each with its compile status from the gate: the three H-D5 split rejects and two parenthesised accepts of 7.5, `HIP_SYMBOL(&eps)`, `hipMemcpyToSymbol("eps", ...)`, `hipErrorMemoryAllocation`, the mask family members and non-members of H19, `uint64_t{1} << lane`, `1ul << lane`, `auto w = warpSize`. Gates: **0 false accepts** (hard); known false rejects listed in `tests/redteam_baseline.json` under `"hip"` and capped at 3 % of accepts (the policy rejects of H19/H-D6c, `threadIdx.x & (warpSize - 1)` and `__builtin_amdgcn_wavefrontsize()` are listed there with their reasons); `counts.hip` recorded. `redteam.mjs` runs `cpp,cuda,hip` by default, and an empty case file is an error in every track.

**State at C4:** 509 cases (170 accept, 339 reject), 0 false accepts, 4 false rejects (2.4 % of accepts). The first run (477 cases) had 39 false rejects; the rules marked C4 in 2.4 and the alternates of 5.3 (`hip_ama_06`, `hip_int_03`, `hip_int_10`, `hip_exp_03`, `hip_exp_09`) cover 34, and one case was relabelled: `hip_intro_06.a4` (`hipStreamSynchronize(nullptr)`) is now the reject `hip_intro_06.r6`, because the prompt now asks to wait for all work on the device. The four baseline entries are policy, not oversight:

| Case | Answer | Why it stays a reject |
|---|---|---|
| `hip_intro_04.a3` | `... & (warpSize - 1)` | equal to `% warpSize` only because every wave width is a power of two; the prompt asks for the modulo |
| `hip_int_09.a3` | `__builtin_amdgcn_wavefrontsize() - 1` | a compiler builtin behind `warpSize`, not a HIP name; the track teaches `warpSize` (H20) |
| `hip_exp_08.a4` | `__ballot_sync(~0ll, ...)` | signed mask: H19 lists only 8-byte unsigned spellings, with its own message (H-D6c) |
| `hip_mas_07.a4` | `__reduce_add_sync(-1ll, ...)` | the same |

### 7.8 CI: new `hip` job (from `spike/hip:.github/workflows/spike-hip.yml`)

```yaml
  hip:
    runs-on: ubuntu-24.04
    timeout-minutes: 25
    env:
      ROCM_PKG: '10.0'
      ROCM_VER: '10.0.0-4'
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.12' }
      - uses: actions/setup-node@v4
        with: { node-version: '22' }
      - name: Cache ROCm apt downloads
        uses: actions/cache@v4
        with:
          path: ~/rocm-apt
          key: rocm-apt-ubuntu2404-${{ env.ROCM_VER }}-v1
      - name: ROCm 10.0 from AMD apt repo (compiler + HIP headers only)
        shell: bash
        run: |
          trap 'echo "::error title=rocm apt install::line $LINENO: $BASH_COMMAND"' ERR
          start=$(date +%s)
          mkdir -p "$HOME/rocm-apt/partial"
          sudo mkdir --parents --mode=0755 /etc/apt/keyrings
          wget -q https://stable.repo.amd.com/rocm/gpg/packages.gpg -O - | gpg --dearmor | sudo tee /etc/apt/keyrings/amdrocm.gpg > /dev/null
          printf '%s\n' 'X-Repo-Id: amdrocm-stable' 'Types: deb' \
            'URIs: https://stable.repo.amd.com/rocm/core/packages/ubuntu2404/' \
            'Suites: stable' 'Components: main' 'Architectures: amd64' \
            'Signed-By: /etc/apt/keyrings/amdrocm.gpg' 'Enabled: yes' \
            | sudo tee /etc/apt/sources.list.d/amdrocm-stable.sources
          sudo apt-get update -q
          sudo apt-get install -y -q --no-install-recommends -o Dir::Cache::Archives="$HOME/rocm-apt" \
            libatomic1 libquadmath0 "amdrocm-llvm$ROCM_PKG=$ROCM_VER" "amdrocm-runtime-dev$ROCM_PKG=$ROCM_VER"
          sudo rm -f "$HOME/rocm-apt/lock"; sudo chown -R "$(id -u):$(id -g)" "$HOME/rocm-apt"
          AMDCLANG=$(dpkg -L "amdrocm-llvm$ROCM_PKG" | grep -E '/bin/amdclang\+\+$' | head -1)
          HDR=$(dpkg -L "amdrocm-runtime-dev$ROCM_PKG" | grep -E '/include/hip/hip_runtime\.h$' | head -1)
          echo "AMDCLANG=$AMDCLANG" >> "$GITHUB_ENV"; echo "ROCM_PATH=${HDR%/include/hip/hip_runtime.h}" >> "$GITHUB_ENV"
          echo "$(dirname "$AMDCLANG")" >> "$GITHUB_PATH"
          echo "::notice title=rocm apt install::$(( $(date +%s) - start ))s; $("$AMDCLANG" --version | head -1)"
      - name: Header probe (facts the engine tables rely on)
        shell: bash
        run: |
          inc="$ROCM_PATH/include/hip/amd_detail"
          grep -n 'The mask must be a 64-bit integer' "$inc/amd_warp_sync_functions.h" | head -3
          grep -n -A3 'warpSize' "$inc/amd_warp_functions.h" | head -12
          grep -n 'define hipLaunchKernelGGL\|define HIP_SYMBOL\|define HIP_KERNEL_NAME' "$inc/amd_hip_runtime.h"
          grep -n 'hipMemcpyToSymbol\|hipMallocManaged(' "$ROCM_PATH/include/hip/hip_runtime_api.h" | head -8
          python3 tests/cpp_compile_gate.py --track hip --fixtures -v
      - name: HIP compile gate (ROCm 10.0 HIP-Clang, gfx942)
        shell: bash
        run: |
          set +e
          python3 tests/cpp_compile_gate.py --track hip --codegen -v 2>&1 | tee /tmp/gate.out
          status=${PIPESTATUS[0]}
          # same notice/awk annotation block as the cuda job, title "hip compile gate"
          exit $status
      - name: HIP grader (pattern_qa)
        run: node tests/pattern_qa.mjs --track hip
      - name: HIP red-team (skips with a notice while tests/redteam_hip.json is empty)
        run: node tests/redteam.mjs --track hip
```

The ROCm packages are pinned to `10.0.0-4` so a point release cannot move the compiler away from its Compiler Explorer twin. The spike installed them unpinned (`spike-hip.yml`:42), so lane A4 copies the exact `Version:` strings from the spike run's install log (`apt-cache policy amdrocm-llvm10.0 amdrocm-runtime-dev10.0`, added to the job as a step) before it pins; if they differ from `10.0.0-4`, A4 pins what the log says and records it in the PR. Estimated job time: about 100 s install, about 50 fixture compiles and about 200 gate compiles at 1-2 s each (4-7 minutes), 1-2 minutes of pattern_qa and red-team: about 7-10 minutes in parallel with `test`, inside the 25-minute timeout. C1 records the measured time (AGILE-PLAN §7). Measured on the spike: about 100 s install, about 3.3 GB on disk, about 386 MiB of `.deb` files (cached). The `test` job is unchanged apart from answer_leak, answer_keys and engine_regress picking up HIP through their scripts, and the 2-second rename-isomorphism test and literal lint of E4-1 (2.1). The differential harness runs in its own `engine-diff` job (2.1: `fetch-depth: 0`, E4-1/E4-1b PRs and Checkpoint A only, removed at C6). `ci.yml` has one owner at a time: A1 adds only the `engine-diff` job (its PR needs it, and A1 merges first); A4, which merges last in Phase A, adds the `hip` job and owns `ci.yml` from then on; C6 removes `engine-diff`.


---

## 8. Build order and checkpoints

Branch per lane off `s3/spec` (or its successor `s3/main`); merge order is fixed below. "Template region" names the part of `src/index.template.html` a lane may edit; two lanes never edit the same region, so merges are mechanical. Each PR carries its own tests.

### Phase A: engine and plumbing

Every merge must leave CI green (the plan review found the draft's order could not). Three rules make that possible:

- full-bank lints wait for `hipComplete()` (7.2);
- every engine_regress pin that depends on the bank size (share-code length, totals, map rows) is computed from the bank while it is partial and becomes the literal 350/76/72 at Checkpoint B (7.6);
- engine_regress rows that must close every track wait for the full bank, in the repo's existing `hasCuda()` pattern. Today that is #8, which closes every track in `g.TRACKS` through `t.completeTier` (engine_regress:1466-1469 throws on a track with no tiers). With `hip` in `PROMO_TRACKS` but fewer than 10 master items, `isClosed('hip')` (T:24442) is false, so neither the six- nor the seven-track FULL CLEARANCE can fire. Lane A0 adds `t.hasHip()` and `t.hipComplete()` beside `hasCuda()` (engine_regress:2985), makes `completeTier` skip a track without that tier, and returns #8 early with the note `needs the full hip bank`. A3's rewrite of #8 keeps that guard.

This is argued from a read of `engine_regress.mjs` and the template at 8b47c90, not from a run. Each Phase A PR runs the whole suite; any other row that throws or fails on an empty or partial HIP track gets the same `hipComplete()` note in that PR.

| Lane | Story | Template region | Other files | Depends on |
|---|---|---|---|---|
| A1 | E4-1 refactor (2.1) | `CppEngine` (16765-21639, `VENDOR_NS` and bound-hook sites only) and `CudaEngine` (21645-22526) | `tests/engine_diff.mjs` (new), `tests/engine_diff_expected.json` (empty), the `engine-diff` CI job, pattern_qa literal lint (with the `/* WMMA */` markers), rename-isomorphism test, `template_extract.mjs` optional HipEngine | none |
| A1b | E4-1b nvcuda false-accept fix | `CppEngine.VENDOR_NS`, `CudaEngine.VENDOR_NS` | `redteam_cpp.json` (+1 reject), `engine_diff_expected.json` (the `nvcuda` records) | A1 merged |
| A0 | track skeleton (new lane) | constants: K1 `TRACKS`/`TRACKS_DISPLAY`, K2 `TRACK_META.hip`, K3 `REVEAL_ENGINES`, K4 `TAG_VOCAB.hip` (1878-2083); empty K5 markers `/* HIP_QUESTIONS_BEGIN */ "hip": {} /* HIP_QUESTIONS_END */` | all of build.py 3.2 (`TRACKS`, labels, markers, `QID_TRACK_PREFIX`, launch/shift lint, shape lint with `hip_specific` and `fails_in`); six one-heading placeholders `src/content/hip/{cheatsheet,tier-*}.md`; `tests/redteam_hip.json` = `[]`; engine_regress `hasHip()`, `hipComplete()`, the `completeTier` skip and the #8 guard; `hip` accepted by pattern_qa, redteam (empty-file skip), answer_keys and answer_leak with `hasHip()`/`hipComplete()` guards | A1b merged |
| A3 | E4-3 plumbing (3.1 U, S, A, P, C, R, M, L, D, V2) | ShareCode/GameState/mirror/promo/achievements (8900-10970), PromoText (11100-11400), map (12900-13420), start/topics/daily markup and CSS, TerminalApp commands (22528-26000, excluding the engine construction lines owned by A2) | engine_regress pins and new rows (7.6, HIP-question rows guarded by `hasHip()`), README/CLAUDE.md drafts | A0 merged |
| A2 | E4-2 `HipEngine` (2.2-2.5) with a **5-question stub bank** (`hip_intro_01`, `hip_intro_02`, `hip_ama_05`, `hip_int_05`, `hip_mas_02` from section 5: HIP_CHECK, the macro, LDS and stream slots, the mask check, the H-D5 split) | new region after `/* END_CUDA_ENGINE */`; the K5 block; the TerminalApp constructor and engine construction lines (E2) | `cpp_variants.mjs` hip cases (7.5); `expect_msg` for the five stub questions | A3 merged |
| A4 | gate and CI (7.1, 7.8) | none | `cpp_compile_gate.py`, the `hip` job in `.github/workflows/ci.yml` (owner of `ci.yml` from here on), `tests/hip_fixtures/` table, the pinned package versions from the spike log | A2 merged |

**Merge order:** A1 → A1b → A0 → A3 → A2 → A4.

Why this order (the plan review proposed A0 → A2 → A3): with the stub before the plumbing, the share-code tests would see 305 questions with no `LEGACY_6` table, so a v4.3/v4.4 64-character code would no longer decode, and they would go red until A3. On an empty HIP track the bank's id list is the v4.4 list, so those tests stay green until A3 adds `LEGACY_6`; #8 is guarded either way (above); A3's HIP-question rows are guarded by `hasHip()` and switch on when A2 adds the stub, and A2's acceptance runs them. A stub of 5 gives 305 questions, a 66-character code, so no length ties with the 64-character legacy form (301-304 would tie; C1's tag-and-`n` rule resolves a tie anyway).

**Checkpoint A** (all must hold before Phase B merges anything):

1. `engine_diff.mjs`: 0 differences for A1 (and exactly the listed `nvcuda` records for A1b); sanity mutation shown red in the A1 PR; rename-isomorphism and literal lint green.
2. `pattern_qa --track cpp,cuda` and `redteam` unchanged (normalised full stdout).
3. `pattern_qa --track hip` green on the stub bank (full-bank lints print their notice); `cpp_compile_gate --track hip --fixtures --codegen` green in CI; the header probe matches the fact sheet; `redteam --track hip` skips with its notice.
4. engine_regress green, including every 7.6 row that does not need the full bank (share codes with computed lengths, the V44 fixture, mirror `v44Write` and the v4.3.0-tab reset, map, seen keys, achievements (21 chips), chain lock, divider, plates).
5. `build.py --check` green with `hip` in `TRACKS`, `TAG_VOCAB` and the markers, and `--selftest-tags` green.
6. The only engine_regress notes that mention `hip` are `needs the full hip bank`, each on a row listed in the A0, A3 or A2 PR.

### Phase B: content

| Lane | Story | Owns | Notes |
|---|---|---|---|
| B1 | E4-4 bank, introductory + amateur | `hip_intro_*`, `hip_ama_*` in the K5 block | transcribe section 5 lines through the 6.1 field mapping; write `expect_msg` from 2.5 (the transcribing lane owns them, 7.2); `hip_specific` flag from `hs` |
| B2 | E4-4 bank, intermediate + experienced | `hip_int_*`, `hip_exp_*` | as B1 |
| B3 | E4-4 bank, master | `hip_mas_*` | as B1 |
| B4 | E4-5 lessons | `src/content/hip/` (6.1, 6.2), replacing A0's placeholders | starts after B1 merges, so the leak check sees real keys; qid links use the `<<qid:hip_...>>` syntax of `src/content/cpp/*.md` (build.py's `warn_unknown_qids`, build.py:1359, checks them) |

Merge order: B1 → B2 → B3 → B4. Each bank lane must leave `pattern_qa --track hip` and the near-copy check green, and must not change a key from section 5 without re-running the appendix compile (record the new result in the PR).

**Checkpoint B:** 50 questions, 10 per tier, `hip_specific` ≥ 25 (section 5 has 39); the full-bank lints are now hard (`hipComplete()` is true); engine_regress prints no `needs the full hip bank` note (so #8 and every other guarded row ran); engine_regress's size pins switch to the literal 350/76/72; answer_leak 0 for hip and the cross-checks, including the `HIP_CHECK` exact-match check; build.py word counts print a `hip` row.

### Phase C: gates, review, release v4.5.0

| Step | Story | What |
|---|---|---|
| C1 | E4-6 | CI `hip` job green on the full bank: gate (syntax + codegen + fixtures), pattern_qa, red-team |
| C2 | E4-6 | the CI-measured `compiles` column confirms A.6's CE measurement (expected: no moves); every `compiles: true` reject has `intentional` |
| C3 | E4-6 | `redteam_hip.json` (7.7): ≥ 300 cases, 0 false accepts, baseline recorded; from here an empty file is an error |
| C4 | review | an independent reviewer reads the bank against this spec (porting point, HS flag, near-copy note, hints that do not leak) and the plumbing PR against 3.1; findings fixed before tagging |
| C5 | E4-7 | the seven version sites (footer, bundle comment, two banners, README badge, CHANGELOG with md5s, `sw.js` CACHE) say v4.5.0; head meta and README totals say 350 / seven tracks; grep `\b300\b` and `\bsix\b` in template, README, CLAUDE.md and tests and justify every hit; **`og.png` regenerated** with `tools/og_shot.mjs` (seven rails; E4-7's acceptance) and `og:image:alt` updated (V2); DoD 1-2 in full: `build.py --check` and `--selftest-tags`, `qa_harness`, `pattern_qa`, `answer_leak`, `answer_keys`, `engine_regress`, red-team, the three compile gates; DoD 6: `CLAUDE.md` (state, commands, the seen keys and the `tracks` marker with their reset and import rules), `PROMPTS.md` handoff, README |
| C6 | release | tag v4.5.0 after every CI job is green on the branch and on `main` and the Pages deploy succeeded (DoD 4); a live browser check finds v4.5.0, no page errors, and the headline behaviour: HIP opens after CUDA Intermediate, a HIP question grades, a 72-character code round-trips and a 64-character v4.4 code imports (DoD 5); CHANGELOG downgrade note (3.3); remove the `engine-diff` job and re-baseline the harness on `v4.5.0` (2.1) |
| C7 | rollback rule (DoD 8, made concrete for a storage-format release) | A bad v4.5.0 is rolled back by shipping **v4.5.1 with a new `CACHE` that hides HIP**, not by reverting to v4.4 code: `TRACK_META.hip.hidden = true` (no start-bar button, map band, topic or daily cell; `start hip` says the track is paused), while v4.5.1 **keeps** `hip` in `TRACKS`, S1 (`PROMO_SEEN_RE` with the `hip:*`, `all:full7` and `hip:announced` keys), C1 (72-character codes still decode), R1-R3 (the mirror and the `tracks` marker) and the achievements registry. A plain revert would make `PromoSeen.list()` return `[]` on every upgrader past CUDA Intermediate (T:9771; `reconcile` wrote `hip:unlocked` at first boot), so the next `mark` would rewrite the seen list without those keys; it would also reject 72-character codes and drop `hip_*` ledger items. The CHANGELOG states this rule. |

**Estimate.** E4's backlog points (AGILE-PLAN: 5 + 8 + 8 + 13 + 5 + 5 + 2 = 46) predate this spec's added scope: the four-part zero-diff proof in E4-1, E4-1b, H-P1 to H-P3 with 15 detectors and the bound fold in E4-2, lane A0, the H13 banner, the D1 divider fix, the codegen passes and fixtures, the near-copy tool, and the rollback rule. Re-estimate: **about 55-60 points** (plan review, estimate), so about 8-9 agent sessions at Sprint 2's velocity. Nothing is moved out of the sprint by this spec; if the sprint must shrink, D1, H13 and E4-1b are the stories that can move to a follow-up without touching D-C. AGILE-PLAN's E4 rows are updated at sprint planning, not in this commit.


---

## 9. Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| E4-1 changes CUDA or C++ grading by accident | Medium | High | Differential harness with a demonstrated sanity mutation, rename-isomorphism, literal lint (2.1); A1b isolates the one intended change |
| A key relies on `-fsyntax-only` missing an error (host `warpSize`, LDS > 64 KiB) | Low (all 50 pass both codegen passes, A.2) | High | `--codegen` passes in CI; `fails_in: host` on the host-`warpSize` rejects; LDS over budget is only a backend error for used arrays, so H-D13 is the net for unused ones (A.5) |
| ROCm or CE drift (a 10.0.x point release, CE upgrading its 10.0.0 install, the LLVM 23 vs 24 version-string question in the fact sheet) | Low | High (CI red or CE/CI disagree) | packages pinned to `10.0.0-4`; `--fixtures` turns header-fact changes red first; gate on the package version, not the clang version string |
| `GODBOLT_IDS` language id wrong | Was certain (`hip`) | Medium | corrected to `cuda` (H30), verified against `/api/compilers` |
| Engine return types differ from the bank's `decl_types` | Was real (`__popcll` is `unsigned int`; two first-draft keys failed) | Medium | every `deduce` is a static_assert in the gate (A.2); FUNC_TYPES table in 2.2 matches the measured types |
| Near-copy judgement disputed in review | Medium | Medium | mechanical check with four mappings and a statement level, recorded numbers and a 0.05 margin under every bar (7.4, A.2); every draft item on or over a bar was replaced (A.4); a future item that breaks the margin goes to the PO with its numbers |
| Stale v4.4 tab drops HIP progress | Medium (the HTML is network-first; tabs stay open across deploys) | High | writer marker + lineage rule (H10, R3) and the `v44Write` fixture; CHANGELOG downgrade note |
| Device holding `all:full` misses the seven-track ceremony | Certain for finishers without the fix | Medium | H8, A1, engine_regress #8 rewrite |
| Seventh track breaks narrow layouts (start bar, daily grid, plates, map band) | Medium | Medium | 3.1 layout targets at 375/768/900/901/1024/1280; H14, H15 defaults |
| Totals 300 → 350 or "six" missed in text | High | Low | C5 grep with justification of every hit |
| Chained lock text points at a locked track | Certain without U4/U5 | Low | U4, U5 and an engine_regress test |
| `HIP_CHECK` definition drifts between cheatsheet and gate | Low | Medium | one text, copied from A.1; answer_leak compares the cheatsheet block with the gate prelude, exact match (7.3) |
| Lessons leak keys because porting tables show near-key code | Medium | Medium | lesson rules in 6 (different names), answer_leak hip/cuda/cpp cross-checks |
| CI time grows | Certain | Low | `hip` job runs in parallel with `test` and `cuda`; apt cache; pattern_qa for HIP lives in the `hip` job |
| Wave32 learners (RDNA owners) find gfx942-only answers wrong on their GPU | Low | Low | H20: answers are written from `warpSize`, correct on both, except the cooperative-groups tile, whose size must be a constant (`hip_mas_03` writes 64 and says it is the gfx942 width; `hip_mas_04` uses that tile from its ctx); the LDS and wave-count numbers in prompts are stated as gfx942 facts |
| A macro argument the parser and the preprocessor split differently is graded as the key (a non-compiling false accept) | Was certain for `hipLaunchKernelGGL(fill<float, 4>, ...)` (facts review F-B1) | High | H-D5's pre-grade split check (2.5) on raw tokens before matching; the three split cases are 7.5 and 7.7 rejects |
| A rollback to v4.4 code loses seen keys and codes on every upgrader | Low | High | C7: roll back by hiding HIP in v4.5.1 with a new `CACHE`, keeping S1, C1, R1-R3 and the registry |
| Phase A merges go red between lanes | Was certain in the draft order; now argued green from a read of the tests, not run | Medium | lane A0, order A1 → A1b → A0 → A3 → A2 → A4, a 5-question stub, `hipComplete()` guards on full-bank lints and on engine_regress #8, computed size pins (section 8); each Phase A PR runs the whole suite and guards any further row the same way |
| E4 overruns its 46 backlog points | High | Medium | re-estimate about 55-60 points (section 8); D1, H13 and E4-1b can move to a follow-up without touching D-C |
| An AMD-only API teaches a difference that does not exist on gfx942 | Was real (`unsafeAtomicAdd` vs `atomicAdd`, identical device code on gfx942) | Medium | the item was replaced; every AMD-specific claim cites the ROCm 10 header text, not only the how-to pages, where they disagree |


---

## Appendix A. Compile check of every key on Compiler Explorer

Compiler: Compiler Explorer `hipclang-rocm-100000` ("clang rocm-10.0.0", filed under language `cuda`), the twin of the CI packages `amdrocm-llvm10.0` / `amdrocm-runtime-dev10.0` `10.0.0-4`. Run on 2026-12-14 from a local script (`POST /api/compiler/hipclang-rocm-100000/compile` with `filters.binary=false`, `filters.execute=false`, `compilerOptions.skipAsm=true`), requests at least 2.5 s apart, each response cached by `sha256(compiler, flags, source)`. `code` is the compiler exit status.

### A.1 Translation-unit recipe (the gate's shape)

Flags:

- **strict** (keys and alternates): `-x hip --offload-arch=gfx942 -std=c++17 -fsyntax-only -Werror=return-type -Werror=shorten-64-to-32 -fno-color-diagnostics -Werror=unused-value`
- **base** (accepts, and the narrowing reject): `-x hip --offload-arch=gfx942 -std=c++17 -fsyntax-only -Werror=return-type -Werror=shorten-64-to-32 -fno-color-diagnostics`
- **device codegen** (all keys and alternates, one TU): `-x hip --offload-arch=gfx942 -std=c++17 --cuda-device-only -S -Werror=return-type -Werror=shorten-64-to-32 -fno-color-diagnostics`
- **host codegen** (same TU): `-x hip --offload-arch=gfx942 -std=c++17 --cuda-host-only -S -Werror=return-type -Werror=shorten-64-to-32 -fno-color-diagnostics`

TU layout, as `tests/cpp_compile_gate.py` `build_tu` builds it: the header includes, then any `#include` lines hoisted from the questions' `ctx.prelude`, then the HIP prelude, then `#line 1 "gate_tu"`, then one namespace per snippet. A snippet unit is `namespace q_<qid>_<k> {`, `#line 1 "<qid>.<k>"`, the prelude minus its `#include` lines, the wrapped snippet, `}`. `fn` ctx wraps as `<sig> {\n<pre>\n<snippet>\n}`; `item` ctx is the snippet itself. In a key TU, `k = 0` is the key followed by its `checks` lines (A.2), and `k = 1..` are the alternates; in an accept TU, `k = 10..` are the accepts.

Headers, in order: `<hip/hip_runtime.h>`, `<iostream>`, `<vector>`, `<string>`, `<string_view>`, `<array>`, `<memory>`, `<utility>`, `<algorithm>`, `<numeric>`, `<type_traits>`, `<cmath>`, `<cstddef>`, `<cstdio>`, `<cstdlib>`, `<cstdint>`, `<climits>`, `<mutex>`. (The gate adds `<hip/hip_fp16.h>`; no bank snippet needs it. `<climits>` was added in this revision for `ULLONG_MAX` (H19), and every TU below was re-sent with it.)

HIP prelude (the gate prelude and the cheatsheet text, H25):

```cpp
#define HIP_CHECK(expr)                                                     \
  do {                                                                      \
    hipError_t hip_check_err_ = (expr);                                     \
    if (hip_check_err_ != hipSuccess) {                                     \
      std::fprintf(stderr, "HIP error %s (%s) at %s:%d\n",                  \
                   hipGetErrorString(hip_check_err_),                       \
                   hipGetErrorName(hip_check_err_), __FILE__, __LINE__);    \
      std::exit(EXIT_FAILURE);                                              \
    }                                                                       \
  } while (0)
```

The exact strict TU sent for `hip_intro_01` (every other TU differs only in its units):

```cpp
#include <hip/hip_runtime.h>
#include <iostream>
#include <vector>
#include <string>
#include <string_view>
#include <array>
#include <memory>
#include <utility>
#include <algorithm>
#include <numeric>
#include <type_traits>
#include <cmath>
#include <cstddef>
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <climits>
#include <mutex>
#define HIP_CHECK(expr)                                                     \
  do {                                                                      \
    hipError_t hip_check_err_ = (expr);                                     \
    if (hip_check_err_ != hipSuccess) {                                     \
      std::fprintf(stderr, "HIP error %s (%s) at %s:%d\n",                  \
                   hipGetErrorString(hip_check_err_),                       \
                   hipGetErrorName(hip_check_err_), __FILE__, __LINE__);    \
      std::exit(EXIT_FAILURE);                                              \
    }                                                                       \
  } while (0)
#line 1 "gate_tu"
namespace q_hip_intro_01_0 {
#line 1 "hip_intro_01.0"
void _q(int m) {
double* d_w = nullptr;
HIP_CHECK(hipMalloc(&d_w, m * sizeof(double)));
}
}
```

### A.2 Per-question result

`key` = strict TU of the key (with its checks) and alternates; `accepts` = base TU of the accepts that are not alternates (n); similarity and engine columns as 5.2. Diagnostics: none were printed for any passing TU (no warnings, so no key discards a `[[nodiscard]]` status and none uses a deprecated name).

| id | key + alts (strict) | accepts (base) | decl_types checks | nearest CUDA (any mapping) | engine hits |
|---|---|---|---|---|---|
| hip_intro_01 | code 0 (1 + 0) | code 0 (3) | 0 | cuda_ama_09 0.75 | 0 |
| hip_intro_02 | code 0 (1 + 0) | code 0 (3) | 0 | cuda_exp_04 0.40 | 0 |
| hip_intro_03 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_06 0.57 | 0 |
| hip_intro_04 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_intro_02 0.56 | 0 |
| hip_intro_05 | code 0 (1 + 1) | code 0 (2) | 0 | cuda_int_04 0.38 | 0 |
| hip_intro_06 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_intro_06 0.32 | 0 |
| hip_intro_07 | code 0 (1 + 1) | code 0 (3) | 1 | cuda_exp_02 0.33 | 0 |
| hip_intro_08 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_09 0.52 | 0 |
| hip_intro_09 | code 0 (1 + 0) | code 0 (3) | 0 | cuda_intro_05 0.57 | 0 |
| hip_intro_10 | code 0 (1 + 1) | code 0 (2) | 0 | cuda_int_04 0.44 | 0 |
| hip_ama_01 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_intro_02 0.45 | 0 |
| hip_ama_02 | code 0 (1 + 0) | code 0 (4) | 1 | cuda_mas_08 0.31 | 0 |
| hip_ama_03 | code 0 (1 + 0) | code 0 (2) | 1 | cuda_mas_10 0.38 | 0 |
| hip_ama_04 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_05 0.53 | 0 |
| hip_ama_05 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_05 0.53 | 0 |
| hip_ama_06 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_intro_05 0.46 | 0 |
| hip_ama_07 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_ama_06 0.63 | 0 |
| hip_ama_08 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_int_04 0.72 | 0 |
| hip_ama_09 | code 0 (1 + 1) | code 0 (2) | 0 | cuda_exp_03 0.33 | 0 |
| hip_ama_10 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_01 0.42 | 0 |
| hip_int_01 | code 0 (1 + 0) | code 0 (5) | 0 | cuda_int_01 0.67 | 0 |
| hip_int_02 | code 0 (1 + 1) | code 0 (2) | 0 | cuda_int_01 0.71 | 0 |
| hip_int_03 | code 0 (1 + 1) | code 0 (3) | 2 | cuda_mas_01 0.58 | 0 |
| hip_int_04 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_exp_09 0.30 | 0 |
| hip_int_05 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_mas_09 0.33 | 0 |
| hip_int_06 | code 0 (1 + 0) | code 0 (4) | 0 | cuda_mas_09 0.48 | 0 |
| hip_int_07 | code 0 (1 + 1) | code 0 (3) | 0 | cuda_exp_09 0.69 | 0 |
| hip_int_08 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_mas_06 0.34 | 0 |
| hip_int_09 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_mas_09 0.80 | 0 |
| hip_int_10 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_ama_02 0.49 | 0 |
| hip_exp_01 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_04 0.44 | 0 |
| hip_exp_02 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_intro_06 0.33 | 0 |
| hip_exp_03 | code 0 (1 + 7) | code 0 (3) | 1 | cuda_exp_02 0.33 | 0 |
| hip_exp_04 | code 0 (1 + 0) | code 0 (2) | 1 | cuda_intro_06 0.28 | 0 |
| hip_exp_05 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_intro_05 0.38 | 0 |
| hip_exp_06 | code 0 (1 + 2) | code 0 (2) | 0 | cuda_exp_03 0.64 | 0 |
| hip_exp_07 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_05 0.71 | 0 |
| hip_exp_08 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_mas_09 0.48 | 0 |
| hip_exp_09 | code 0 (1 + 1) | code 0 (2) | 0 | cuda_mas_10 0.68 | 0 |
| hip_exp_10 | code 0 (1 + 0) | code 0 (2) | 1 | cuda_intro_05 0.71 | 0 |
| hip_mas_01 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_mas_02 0.48 | 0 |
| hip_mas_02 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_04 0.26 | 0 |
| hip_mas_03 | code 0 (1 + 0) | code 0 (2) | 1 | cuda_mas_05 0.44 | 0 |
| hip_mas_04 | code 0 (1 + 0) | code 0 (2) | 2 | cuda_mas_10 0.23 | 0 |
| hip_mas_05 | code 0 (1 + 0) | code 0 (2) | 1 | cuda_mas_02 0.62 | 0 |
| hip_mas_06 | code 0 (1 + 0) | code 0 (2) | 1 | cuda_intro_06 0.34 | 0 |
| hip_mas_07 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_mas_09 0.50 | 0 |
| hip_mas_08 | code 0 (1 + 1) | code 0 (2) | 1 | cuda_mas_01 0.64 | 0 |
| hip_mas_09 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_05 0.44 | 0 |
| hip_mas_10 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_mas_02 0.58 | 0 |
| all keys + alts | device codegen: code 0 | host codegen: code 0 | | | |

Totals: 50 keys and 18 alternates compile under strict flags; 123 accepts compile under base flags; both codegen passes succeed on all 68 key and alternate snippets.

The `checks` lines (gate-generated `decl_types` static_asserts, sent verbatim after the key):

```cpp
// hip_intro_04
static_assert(std::is_same<decltype((threadIdx.y * blockDim.x + threadIdx.x) % warpSize), unsigned int>::value, "deduce lane_in_wave");
// hip_intro_07
static_assert(std::is_same<decltype(warpSize / 2), int>::value, "deduce half_wave");
// hip_ama_02
static_assert(std::is_same<decltype(__activemask()), unsigned long long>::value, "deduce active");
// hip_ama_03
static_assert(std::is_same<decltype(__popcll(__ballot(score > 0.5f))), unsigned int>::value, "deduce voters");
// hip_ama_06
static_assert(std::is_same<decltype((blockDim.x + warpSize - 1) / warpSize), unsigned int>::value, "deduce waves");
// hip_int_03
static_assert(std::is_same<decltype(__shfl_down(lo, 1)), float>::value, "deduce o");
// hip_int_03
static_assert(std::is_same<decltype(__shfl_down(at, 1)), int>::value, "deduce o_at");
// hip_int_04
static_assert(std::is_same<decltype(__syncthreads_count(r < 0.0f)), int>::value, "deduce negatives");
// hip_int_05
static_assert(std::is_same<decltype(__any_sync(__activemask(), bad != 0)), int>::value, "deduce any_bad");
// hip_int_10
static_assert(std::is_same<decltype(hipMalloc(&d_big, bytes)), hipError_t>::value, "deduce err");
// hip_exp_02
static_assert(std::is_same<decltype(hipPeekAtLastError()), hipError_t>::value, "deduce err");
// hip_exp_03
static_assert(std::is_same<decltype(1ull << lane), unsigned long long>::value, "deduce my_bit");
// hip_exp_04
static_assert(std::is_same<decltype(__popcll(active & __lanemask_lt())), unsigned int>::value, "deduce rank");
// hip_exp_05
static_assert(std::is_same<decltype(__ffsll(active) - 1), int>::value, "deduce leader");
// hip_exp_08
static_assert(std::is_same<decltype(__ballot_sync(~0ull, temp > limit)), unsigned long long>::value, "deduce hot");
// hip_exp_10
static_assert(std::is_same<decltype((threads + prop.warpSize - 1) / prop.warpSize), int>::value, "deduce waves");
// hip_mas_03 (Sprint 3 B3 fix round)
static_assert(std::is_same<decltype(cg::tiled_partition<64>(cg::this_thread_block())), cg::thread_block_tile<64, cg::thread_block>>::value, "deduce wave");
// hip_mas_04
static_assert(std::is_same<decltype(wave.ballot(v > 1.0f)), unsigned long long>::value, "deduce hot");
// hip_mas_04
static_assert(std::is_same<decltype(__popcll(hot & ((1ull << wave.thread_rank()) - 1))), unsigned int>::value, "deduce below");
// hip_mas_05
static_assert(std::is_same<decltype(__ballot_sync(~0ull, ok)), unsigned long long>::value, "deduce votes");
// hip_mas_06
static_assert(std::is_same<decltype(__match_any_sync(__activemask(), bucket)), unsigned long long>::value, "deduce peers");
// hip_mas_07
static_assert(std::is_same<decltype(__reduce_add_sync(~0ull, hits)), unsigned int>::value, "deduce total");
// hip_mas_08
static_assert(std::is_same<decltype(__shfl_up(v, 1)), float>::value, "deduce t");
```

Measured return types this settles (2.2 `FUNC_TYPES`): `__popcll` → `unsigned int`; `__ffsll`, `__syncthreads_count`, `__any_sync` → `int`; `__activemask`, `__ballot_sync`, `__match_any_sync` → `unsigned long long`; `__reduce_add_sync(mask, unsigned)` → `unsigned int`; `hipMalloc`, `hipPeekAtLastError` → `hipError_t`; `threadIdx.x % warpSize` and `(blockDim.x + warpSize - 1) / warpSize` → `unsigned int`; `warpSize / 2` → `int`; `wave.size() / 2` (a `thread_block_tile<64>`) → `unsigned int`; `wave.ballot(p)` → `unsigned long long`; `cg::tiled_partition<64>(cg::this_thread_block())` → `cg::thread_block_tile<64, cg::thread_block>` (Sprint 3 B3 fix round: the first run asserted `cg::thread_block_tile<64>` and failed with `static assertion failed due to requirement 'std::is_same<cooperative_groups::thread_block_tile<64, cooperative_groups::thread_block>, cooperative_groups::thread_block_tile<64, void>>::value'`; the row now asserts the measured type and compiles in the syntax pass and both codegen passes); `__shfl_down` on `float` / `int` → `float` / `int`; `__ballot_sync(~0ull, b)` with a `bool` predicate → `unsigned long long`; `(threadIdx.y * blockDim.x + threadIdx.x) % warpSize` → `unsigned int`.

### A.3 Narrowing reject (H22)

`int lane_in_wave{(threadIdx.y * blockDim.x + threadIdx.x) % warpSize};` in `hip_intro_04`'s ctx, base flags: code 1.

```
hip_intro_04.20:2:18: error: non-constant-expression cannot be narrowed from type 'unsigned int' to 'int' in initializer list [-Wc++11-narrowing]
1 error generated when compiling for gfx942.
```

### A.4 Superseded snippets (sent during design, replaced in the final bank)

Superseded during design: four first-draft keys scored masked similarity above 0.85 (0.88 to 1.00) against a CUDA key and were replaced (`hip_intro_03`, `hip_ama_01`, `hip_int_03`, `hip_mas_10`); two `decl_types` checks asserted `int` where `__popcll` returns `unsigned int` and failed (`hip_ama_03`, `hip_exp_04`), so the bank's `deduce` was corrected and `auto` moved from accept to reject. Superseded in this revision (review log): `hip_intro_03` (mapped-memory wording, byte count, prefix-swap reject), `hip_intro_04` (statement-level near-copy), `hip_int_03`, `hip_exp_09` and `hip_mas_04` (shuffle-loop near-copies), `hip_mas_05` (the `unsafeAtomicAdd` premise), `hip_mas_10` (missing barrier). Every TU sent before this revision used the A.1 header list without `<climits>` and is otherwise made of units printed in A.2, A.5 or here. Every unit sent for the superseded versions is listed here verbatim, with the request tag and its exit status (the device/host codegen TUs also contained the old keys).

```cpp
// request hip_mas_10:key: code 0
namespace q_hip_mas_10_0 {
#line 1 "hip_mas_10.0"
__global__ void _q(unsigned int* done) {
if (threadIdx.x == 0) {
    __threadfence_system();
    atomicAdd_system(done, 1u);
}
}
}
// request hip_intro_04:key: code 0
namespace q_hip_intro_04_0 {
#line 1 "hip_intro_04.0"
__global__ void _q(float* out) {
int lane_in_wave = threadIdx.x % warpSize;
static_assert(std::is_same<decltype(threadIdx.x % warpSize), unsigned int>::value, "deduce lane_in_wave");
}
}
// request hip_mas_04:key: code 0
namespace q_hip_mas_04_0 {
#line 1 "hip_mas_04.0"
namespace cg = cooperative_groups;
__global__ void _q(const float* in, float* out) {
cg::thread_block_tile<64> wave = cg::tiled_partition<64>(cg::this_thread_block());
float v = in[blockIdx.x * blockDim.x + threadIdx.x];
for (int off = wave.size() / 2; off > 0; off /= 2) v += wave.shfl_down(v, off);
static_assert(std::is_same<decltype(wave.size() / 2), unsigned int>::value, "deduce off");
}
}
// request hip_mas_04:key: code 0
namespace q_hip_mas_04_1 {
#line 1 "hip_mas_04.1"
namespace cg = cooperative_groups;
__global__ void _q(const float* in, float* out) {
cg::thread_block_tile<64> wave = cg::tiled_partition<64>(cg::this_thread_block());
float v = in[blockIdx.x * blockDim.x + threadIdx.x];
for (int off = wave.size() / 2; off > 0; off >>= 1) v += wave.shfl_down(v, off);
}
}
// request codegen-host: code 0
namespace q_hip_intro_03_0 {
#line 1 "hip_intro_03.0"
void _q(int n) {
float* h_stage = nullptr;
HIP_CHECK(hipHostMalloc(&h_stage, n * sizeof(float), hipHostMallocMapped));
}
}
// request codegen-host: code 0
namespace q_hip_intro_04_0 {
#line 1 "hip_intro_04.0"
__global__ void _q(float* out) {
int lane_in_wave = threadIdx.x % warpSize;
}
}
// request codegen-host: code 0
namespace q_hip_int_03_0 {
#line 1 "hip_int_03.0"
__device__ void _q(float lo) {
for (int off = warpSize / 2; off > 0; off /= 2) lo = fminf(lo, __shfl_down(lo, off));
}
}
// request codegen-host: code 0
namespace q_hip_int_03_1 {
#line 1 "hip_int_03.1"
__device__ void _q(float lo) {
for (int off = warpSize / 2; off > 0; off >>= 1) lo = fminf(lo, __shfl_down(lo, off));
}
}
// request codegen-host: code 0
namespace q_hip_exp_09_0 {
#line 1 "hip_exp_09.0"
__device__ void _q(unsigned int flags) {
for (int off = warpSize / 2; off > 0; off /= 2) flags |= __shfl_xor_sync(~0ull, flags, off);
}
}
// request codegen-host: code 0
namespace q_hip_exp_09_1 {
#line 1 "hip_exp_09.1"
__device__ void _q(unsigned int flags) {
for (int off = warpSize / 2; off > 0; off >>= 1) flags |= __shfl_xor_sync(~0ull, flags, off);
}
}
// request codegen-host: code 0
namespace q_hip_mas_04_0 {
#line 1 "hip_mas_04.0"
namespace cg = cooperative_groups;
__global__ void _q(const float* in, float* out) {
cg::thread_block_tile<64> wave = cg::tiled_partition<64>(cg::this_thread_block());
float v = in[blockIdx.x * blockDim.x + threadIdx.x];
for (int off = wave.size() / 2; off > 0; off /= 2) v += wave.shfl_down(v, off);
}
}
// request codegen-host: code 0
namespace q_hip_mas_05_0 {
#line 1 "hip_mas_05.0"
__global__ void _q(float* grad_sum, const float* g_in, int n) {
int i = blockIdx.x * blockDim.x + threadIdx.x;
float g = i < n ? g_in[i] : 0.0f;
if (i < n) unsafeAtomicAdd(grad_sum, g);
}
}
// request hip_int_03:accept: code 0
namespace q_hip_int_03_10 {
#line 1 "hip_int_03.10"
__device__ void _q(float lo) {
for (int off = warpSize / 2; off > 0; off /= 2) { lo = fminf(lo, __shfl_down(lo, off)); }
}
}
// request hip_int_03:accept: code 0
namespace q_hip_int_03_11 {
#line 1 "hip_int_03.11"
__device__ void _q(float lo) {
for (int off = warpSize / 2; off > 0; off /= 2) lo = fminf(__shfl_down(lo, off), lo);
}
}
// request hip_int_03:accept: code 0
namespace q_hip_int_03_12 {
#line 1 "hip_int_03.12"
__device__ void _q(float lo) {
for (int off = warpSize / 2; off > 0; off /= 2) lo = fminf(lo, __shfl_down(lo, off, warpSize));
}
}
// request hip_intro_04:accept: code 0
namespace q_hip_intro_04_10 {
#line 1 "hip_intro_04.10"
__global__ void _q(float* out) {
const int lane_in_wave = threadIdx.x % warpSize;
}
}
// request hip_intro_04:accept: code 0
namespace q_hip_intro_04_11 {
#line 1 "hip_intro_04.11"
__global__ void _q(float* out) {
int lane_in_wave(threadIdx.x % warpSize);
}
}
// request hip_mas_10:key: code 0
namespace q_hip_mas_10_0 {
#line 1 "hip_mas_10.0"
__global__ void _q(float* out, float v) {
if (threadIdx.x % warpSize == 0) atomicAdd(out, v);
}
}
// request hip_intro_03:accept: code 0
namespace q_hip_intro_03_10 {
#line 1 "hip_intro_03.10"
void _q(int n) {
float* h_stage = nullptr;
HIP_CHECK(hipHostMalloc(&h_stage, sizeof(float) * n));
}
}
// request hip_intro_03:accept: code 0
namespace q_hip_intro_03_11 {
#line 1 "hip_intro_03.11"
void _q(int n) {
float* h_stage = nullptr;
HIP_CHECK(hipHostMalloc(&h_stage, n * sizeof(float), hipHostMallocDefault));
}
}
// request hip_intro_03:accept: code 0
namespace q_hip_intro_03_10 {
#line 1 "hip_intro_03.10"
void _q(int n) {
float* h_stage = nullptr;
HIP_CHECK(hipHostMalloc(&h_stage, sizeof(float) * n, hipHostMallocMapped));
}
}
// request hip_intro_03:accept: code 0
namespace q_hip_intro_03_11 {
#line 1 "hip_intro_03.11"
void _q(int n) {
float* h_stage = nullptr;
HIP_CHECK(hipHostMalloc((void**)&h_stage, n * sizeof(float), hipHostMallocMapped));
}
}
// request hip_intro_04:reject-narrowing: code 1
namespace q_hip_intro_04_20 {
#line 1 "hip_intro_04.20"
__global__ void _q(float* out) {
int lane_in_wave{threadIdx.x % warpSize};
}
}
// request hip_exp_09:accept: code 0
namespace q_hip_exp_09_10 {
#line 1 "hip_exp_09.10"
__device__ void _q(unsigned int flags) {
for (int off = warpSize / 2; off > 0; off /= 2) { flags |= __shfl_xor_sync(~0ull, flags, off); }
}
}
// request hip_exp_09:accept: code 0
namespace q_hip_exp_09_11 {
#line 1 "hip_exp_09.11"
__device__ void _q(unsigned int flags) {
for (int off = warpSize / 2; off > 0; off /= 2) flags = flags | __shfl_xor_sync(~0ull, flags, off);
}
}
// request hip_exp_09:accept: code 0
namespace q_hip_exp_09_12 {
#line 1 "hip_exp_09.12"
__device__ void _q(unsigned int flags) {
for (int off = warpSize / 2; off > 0; off /= 2) flags = __shfl_xor_sync(~0ull, flags, off) | flags;
}
}
// request hip_ama_03:accept: code 0
namespace q_hip_ama_03_12 {
#line 1 "hip_ama_03.12"
__global__ void _q(const float* scores) {
float score = scores[blockIdx.x * blockDim.x + threadIdx.x];
auto voters = __popcll(__ballot(score > 0.5f));
}
}
// request hip_intro_03:key: code 0
namespace q_hip_intro_03_0 {
#line 1 "hip_intro_03.0"
void _q(int n) {
float* h_stage = nullptr;
HIP_CHECK(hipHostMalloc(&h_stage, n * sizeof(float)));
}
}
// request hip_exp_04:accept: code 0
namespace q_hip_exp_04_12 {
#line 1 "hip_exp_04.12"
__global__ void _q(int* out) {
unsigned long long active = __activemask();
auto rank = __popcll(active & __lanemask_lt());
}
}
// request codegen-device: code 0
namespace q_hip_ama_01_0 {
#line 1 "hip_ama_01.0"
__global__ void clamp01(float* x, int n) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i < n) x[i] = fminf(fmaxf(x[i], 0.0f), 1.0f);
}
}
// request codegen-device: code 0
namespace q_hip_int_03_0 {
#line 1 "hip_int_03.0"
__device__ void _q(float v) {
for (int off = warpSize / 2; off > 0; off /= 2) v += __shfl_down(v, off);
}
}
// request codegen-device: code 0
namespace q_hip_int_03_1 {
#line 1 "hip_int_03.1"
__device__ void _q(float v) {
for (int off = warpSize / 2; off > 0; off >>= 1) v += __shfl_down(v, off);
}
}
// request hip_int_03:accept: code 0
namespace q_hip_int_03_10 {
#line 1 "hip_int_03.10"
__device__ void _q(float v) {
for (int off = warpSize / 2; off > 0; off /= 2) { v += __shfl_down(v, off); }
}
}
// request hip_int_03:accept: code 0
namespace q_hip_int_03_11 {
#line 1 "hip_int_03.11"
__device__ void _q(float v) {
for (int off = warpSize / 2; off > 0; off /= 2) v = v + __shfl_down(v, off);
}
}
// request hip_int_03:accept: code 0
namespace q_hip_int_03_12 {
#line 1 "hip_int_03.12"
__device__ void _q(float v) {
for (int off = warpSize / 2; off > 0; off /= 2) v += __shfl_down(v, off, warpSize);
}
}
// request hip_mas_10:accept: code 0
namespace q_hip_mas_10_10 {
#line 1 "hip_mas_10.10"
__global__ void _q(float* out, float v) {
if (threadIdx.x % warpSize == 0) { atomicAdd(out, v); }
}
}
// request hip_mas_10:accept: code 0
namespace q_hip_mas_10_11 {
#line 1 "hip_mas_10.11"
__global__ void _q(float* out, float v) {
if (0 == threadIdx.x % warpSize) atomicAdd(&out[0], v);
}
}
// request hip_mas_04:accept: code 0
namespace q_hip_mas_04_10 {
#line 1 "hip_mas_04.10"
namespace cg = cooperative_groups;
__global__ void _q(const float* in, float* out) {
cg::thread_block_tile<64> wave = cg::tiled_partition<64>(cg::this_thread_block());
float v = in[blockIdx.x * blockDim.x + threadIdx.x];
for (int off = wave.size() / 2; off > 0; off /= 2) { v += wave.shfl_down(v, off); }
}
}
// request hip_mas_04:accept: code 0
namespace q_hip_mas_04_11 {
#line 1 "hip_mas_04.11"
namespace cg = cooperative_groups;
__global__ void _q(const float* in, float* out) {
cg::thread_block_tile<64> wave = cg::tiled_partition<64>(cg::this_thread_block());
float v = in[blockIdx.x * blockDim.x + threadIdx.x];
for (int off = wave.size() / 2; off > 0; off /= 2) v = v + wave.shfl_down(v, off);
}
}
// request hip_exp_04:key: code 1
namespace q_hip_exp_04_0 {
#line 1 "hip_exp_04.0"
__global__ void _q(int* out) {
unsigned long long active = __activemask();
int rank = __popcll(active & __lanemask_lt());
static_assert(std::is_same<decltype(__popcll(active & __lanemask_lt())), int>::value, "deduce rank");
}
}
// request hip_mas_10:accept: code 0
namespace q_hip_mas_10_10 {
#line 1 "hip_mas_10.10"
__global__ void _q(unsigned int* done) {
if (threadIdx.x == 0) { __threadfence_system(); atomicAdd_system(done, 1u); }
}
}
// request hip_mas_10:accept: code 0
namespace q_hip_mas_10_11 {
#line 1 "hip_mas_10.11"
__global__ void _q(unsigned int* done) {
if (0 == threadIdx.x) {
    __threadfence_system();
    atomicAdd_system(&done[0], 1u);
}
}
}
// request hip_ama_03:key: code 1
namespace q_hip_ama_03_0 {
#line 1 "hip_ama_03.0"
__global__ void _q(const float* scores) {
float score = scores[blockIdx.x * blockDim.x + threadIdx.x];
int voters = __popcll(__ballot(score > 0.5f));
static_assert(std::is_same<decltype(__popcll(__ballot(score > 0.5f))), int>::value, "deduce voters");
}
}
// request hip_ama_01:accept: code 0
namespace q_hip_ama_01_10 {
#line 1 "hip_ama_01.10"
__global__ void clamp01(float* x, int n) {
    int i = threadIdx.x + blockIdx.x * blockDim.x;
    if (i < n) { x[i] = fminf(fmaxf(0.0f, x[i]), 1.0f); }
}
}
// request hip_ama_01:accept: code 0
namespace q_hip_ama_01_11 {
#line 1 "hip_ama_01.11"
__global__ void clamp01(float* x, int n) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i >= n) return;
    x[i] = fminf(1.0f, fmaxf(x[i], 0.0f));
}
}
// request hip_mas_05:accept: code 0
namespace q_hip_mas_05_10 {
#line 1 "hip_mas_05.10"
__global__ void _q(float* grad_sum, const float* g_in, int n) {
int i = blockIdx.x * blockDim.x + threadIdx.x;
float g = i < n ? g_in[i] : 0.0f;
if (i < n) { unsafeAtomicAdd(grad_sum, g); }
}
}
// request hip_mas_05:accept: code 0
namespace q_hip_mas_05_11 {
#line 1 "hip_mas_05.11"
__global__ void _q(float* grad_sum, const float* g_in, int n) {
int i = blockIdx.x * blockDim.x + threadIdx.x;
float g = i < n ? g_in[i] : 0.0f;
if (n > i) unsafeAtomicAdd(grad_sum, g);
}
}
// request hip_mas_05:accept: code 0
namespace q_hip_mas_05_12 {
#line 1 "hip_mas_05.12"
__global__ void _q(float* grad_sum, const float* g_in, int n) {
int i = blockIdx.x * blockDim.x + threadIdx.x;
float g = i < n ? g_in[i] : 0.0f;
if (i < n) unsafeAtomicAdd(&grad_sum[0], g);
}
}
```

The facts review (2026-12-14) sent the draft's bank text in its own TU shape: the headers `hip/hip_runtime.h`, `cstdio`, `cstdlib`, `cstdint`, `type_traits`, `iostream`, the A.1 `HIP_CHECK` prelude, then one snippet per TU wrapped in its ctx. The requests whose snippet is no longer in this spec are listed here verbatim from the end of the prelude, with the request tag and exit status:

```cpp
// review request hip_mas_04:rej1: code 1
#line 1 "hip_mas_04"
namespace cg = cooperative_groups;
__global__ void _q(const float* in, float* out) {
cg::thread_block_tile<64> wave = cg::tiled_partition<64>(cg::this_thread_block());
float v = in[blockIdx.x * blockDim.x + threadIdx.x];
for (int off = wave.size() / 2; off > 0; off /= 2) v += __shfl_down_sync(0xffffffff, v, off);
}
// review request hip_mas_04:rej0: code 0
#line 1 "hip_mas_04"
namespace cg = cooperative_groups;
__global__ void _q(const float* in, float* out) {
cg::thread_block_tile<64> wave = cg::tiled_partition<64>(cg::this_thread_block());
float v = in[blockIdx.x * blockDim.x + threadIdx.x];
for (int off = 16; off > 0; off /= 2) v += wave.shfl_down(v, off);
}
// review request hip_mas_04:rej2: code 0
#line 1 "hip_mas_04"
namespace cg = cooperative_groups;
__global__ void _q(const float* in, float* out) {
cg::thread_block_tile<64> wave = cg::tiled_partition<64>(cg::this_thread_block());
float v = in[blockIdx.x * blockDim.x + threadIdx.x];
for (int off = wave.size(); off > 0; off /= 2) v += wave.shfl_down(v, off);
}
// review request hip_mas_10:rej2: code 0
#line 1 "hip_mas_10"
__global__ void _q(unsigned int* done) {
if (threadIdx.x == 0) {
    __threadfence_block();
    atomicAdd_system(done, 1u);
}
}
// review request hip_intro_03:key: code 0
#line 1 "hip_intro_03"
void _q(int n) {
float* h_stage = nullptr;
HIP_CHECK(hipHostMalloc(&h_stage, n * sizeof(float), hipHostMallocMapped));
}
// review request hip_int_03:rej1: code 0
#line 1 "hip_int_03"
__device__ void _q(float lo) {
for (int off = warpSize / 2; off > 0; off /= 2) lo = fminf(lo, __shfl_down(lo, off, 32));
}
// review request hip_mas_04:alt0: code 0
#line 1 "hip_mas_04"
namespace cg = cooperative_groups;
__global__ void _q(const float* in, float* out) {
cg::thread_block_tile<64> wave = cg::tiled_partition<64>(cg::this_thread_block());
float v = in[blockIdx.x * blockDim.x + threadIdx.x];
for (int off = wave.size() / 2; off > 0; off >>= 1) v += wave.shfl_down(v, off);
}
// review request hip_mas_05:rej0: code 0
#line 1 "hip_mas_05"
__global__ void _q(float* grad_sum, const float* g_in, int n) {
int i = blockIdx.x * blockDim.x + threadIdx.x;
float g = i < n ? g_in[i] : 0.0f;
if (i < n) atomicAdd(grad_sum, g);
}
// review request hip_intro_04:key: code 0
#line 1 "hip_intro_04"
__global__ void _q(float* out) {
int lane_in_wave = threadIdx.x % warpSize;
static_assert(std::is_same<decltype(threadIdx.x % warpSize), unsigned int>::value, "deduce lane_in_wave");
}
// review request hip_mas_05:key: code 0
#line 1 "hip_mas_05"
__global__ void _q(float* grad_sum, const float* g_in, int n) {
int i = blockIdx.x * blockDim.x + threadIdx.x;
float g = i < n ? g_in[i] : 0.0f;
if (i < n) unsafeAtomicAdd(grad_sum, g);
}
// review request hip_int_03:rej2: code 0
#line 1 "hip_int_03"
__device__ void _q(float lo) {
for (int off = warpSize / 2; off > 0; off /= 2) lo = fmaxf(lo, __shfl_down(lo, off));
}
// review request hip_mas_05:asm:key: code 0
#line 1 "hip_mas_05"
__global__ void _q(float* grad_sum, const float* g_in, int n) {
int i = blockIdx.x * blockDim.x + threadIdx.x;
float g = i < n ? g_in[i] : 0.0f;
if (i < n) unsafeAtomicAdd(grad_sum, g);
}
// review request hip_exp_09:alt0: code 0
#line 1 "hip_exp_09"
__device__ void _q(unsigned int flags) {
for (int off = warpSize / 2; off > 0; off >>= 1) flags |= __shfl_xor_sync(~0ull, flags, off);
}
// review request hip_mas_05:rej2: code 1
#line 1 "hip_mas_05"
__global__ void _q(float* grad_sum, const float* g_in, int n) {
int i = blockIdx.x * blockDim.x + threadIdx.x;
float g = i < n ? g_in[i] : 0.0f;
if (i < n) unsafeAtomicAdd(*grad_sum, g);
}
// review request hip_intro_03:rej2: code 1
#line 1 "hip_intro_03"
void _q(int n) {
float* h_stage = nullptr;
HIP_CHECK(cudaHostAlloc(&h_stage, n * sizeof(float), cudaHostAllocMapped));
}
// review request hip_intro_03:rej1: code 0
#line 1 "hip_intro_03"
void _q(int n) {
float* h_stage = nullptr;
HIP_CHECK(hipMallocHost((void**)&h_stage, n * sizeof(float)));
}
// review request hip_intro_04:rej0: code 0
#line 1 "hip_intro_04"
__global__ void _q(float* out) {
int lane_in_wave = threadIdx.x % 32;
}
// review request hip_exp_09:rej1: code 1
#line 1 "hip_exp_09"
__device__ void _q(unsigned int flags) {
for (int off = warpSize / 2; off > 0; off /= 2) flags |= __shfl_xor_sync(0xffffffff, flags, off);
}
// review request hip_int_03:key: code 0
#line 1 "hip_int_03"
__device__ void _q(float lo) {
for (int off = warpSize / 2; off > 0; off /= 2) lo = fminf(lo, __shfl_down(lo, off));
}
// review request hip_mas_04:key: code 0
#line 1 "hip_mas_04"
namespace cg = cooperative_groups;
__global__ void _q(const float* in, float* out) {
cg::thread_block_tile<64> wave = cg::tiled_partition<64>(cg::this_thread_block());
float v = in[blockIdx.x * blockDim.x + threadIdx.x];
for (int off = wave.size() / 2; off > 0; off /= 2) v += wave.shfl_down(v, off);
static_assert(std::is_same<decltype(wave.size() / 2), unsigned int>::value, "deduce off");
}
// review request hip_mas_10:key: code 0
#line 1 "hip_mas_10"
__global__ void _q(unsigned int* done) {
if (threadIdx.x == 0) {
    __threadfence_system();
    atomicAdd_system(done, 1u);
}
}
// review request hip_mas_10:rej1: code 0
#line 1 "hip_mas_10"
__global__ void _q(unsigned int* done) {
if (threadIdx.x == 0) {
    __threadfence_system();
    atomicAdd(done, 1u);
}
}
// review request hip_exp_09:rej0: code 0
#line 1 "hip_exp_09"
__device__ void _q(unsigned int flags) {
for (int off = 16; off > 0; off /= 2) flags |= __shfl_xor_sync(~0ull, flags, off);
}
// review request hip_intro_03:rej0: code 0
#line 1 "hip_intro_03"
void _q(int n) {
float* h_stage = nullptr;
HIP_CHECK(hipHostMalloc(&h_stage, n * sizeof(float)));
}
// review request hip_mas_05:rej1: code 0
#line 1 "hip_mas_05"
__global__ void _q(float* grad_sum, const float* g_in, int n) {
int i = blockIdx.x * blockDim.x + threadIdx.x;
float g = i < n ? g_in[i] : 0.0f;
if (i < n) *grad_sum += g;
}
// review request hip_mas_05:asm:rej0: code 0
#line 1 "hip_mas_05"
__global__ void _q(float* grad_sum, const float* g_in, int n) {
int i = blockIdx.x * blockDim.x + threadIdx.x;
float g = i < n ? g_in[i] : 0.0f;
if (i < n) atomicAdd(grad_sum, g);
}
// review request hip_mas_10:rej0: code 0
#line 1 "hip_mas_10"
__global__ void _q(unsigned int* done) {
if (threadIdx.x == 0) {
    atomicAdd_system(done, 1u);
    __threadfence_system();
}
}
// review request hip_int_03:alt0: code 0
#line 1 "hip_int_03"
__device__ void _q(float lo) {
for (int off = warpSize / 2; off > 0; off >>= 1) lo = fminf(lo, __shfl_down(lo, off));
}
// review request hip_intro_04:rej1: code 0
#line 1 "hip_intro_04"
__global__ void _q(float* out) {
int lane_in_wave = threadIdx.x % 64;
}
// review request hip_exp_09:rej2: code 0
#line 1 "hip_exp_09"
__device__ void _q(unsigned int flags) {
for (int off = warpSize / 2; off > 0; off /= 2) flags |= __shfl_down_sync(~0ull, flags, off);
}
// review request hip_exp_09:key: code 0
#line 1 "hip_exp_09"
__device__ void _q(unsigned int flags) {
for (int off = warpSize / 2; off > 0; off /= 2) flags |= __shfl_xor_sync(~0ull, flags, off);
}
// review request hip_int_03:rej0: code 0
#line 1 "hip_int_03"
__device__ void _q(float lo) {
for (int off = 16; off > 0; off /= 2) lo = fminf(lo, __shfl_down(lo, off));
}
// review request hip_intro_04:rej2: code 1
#line 1 "hip_intro_04"
__global__ void _q(float* out) {
int lane_in_wave{threadIdx.x % warpSize};
}
```

### A.5 Rejects that depend on code generation

Each compiled singly in its question's ctx (unit `k = 30 + reject index`), with the codegen flags of A.1. The host `warpSize` rejects fail as predicted; the LDS rejects compile because the backend charges LDS only for arrays a kernel uses (the fixture h32b, which uses its array, fails), so they are policy rejects for detector H-D13.

| question.reject | input | pass | code | first error |
|---|---|---|---|---|
| hip_int_01.r0 | `__shared__ float lds[65536];` | device | 0 | - |
| hip_int_01.r1 | `__shared__ float lds[16385];` | device | 0 | - |
| hip_intro_08.r0 | `w = warpSize;` | host | 1 | `hip_intro_08.30:3:5: error: reference to __device__ function 'operator int' in __host__ function` |
| hip_exp_10.r0 | `int waves = (threads + warpSize - 1) / warpSize;` | host | 1 | `hip_exp_10.30:2:24: error: reference to __device__ function 'operator int' in __host__ function` |

### A.6 Every reject, compiled singly

Each of the 162 rejects in its question's ctx (unit `k = 30 + reject index`, the A.1 TU shape, base flags, `-fsyntax-only`); the 2 host-`warpSize` rejects (H-D11) also with the host codegen flags of A.1, and for those the host pass decides (under `-fsyntax-only --cuda-device-only`, Compiler Explorer's default for this compiler, they compile, because the device-only conversion is diagnosed only when host code is checked; under `-fsyntax-only` on host and device, the gate's mode, they fail with the host error: measured for hip_intro_08.r0 in Sprint 3 B1 and for hip_exp_10.r0 in Sprint 3 B2). Result: 106 rejects compile and 56 fail; the bank's `compiles` column agrees with the measurement on 162 of 162 (0 disagreements). Every `compiles: true` reject is a policy reject with a detector or a reason in its `why` (CPP-CUDA-SPEC's `intentional` rule, 7.2). The facts review measured the draft's 152 rejects in its own TU shape (A.4) with the same agreement.

| question.reject | pass | code | bank `compiles` | first error |
|---|---|---|---|---|
| hip_intro_01.r0 | syntax | 0 | true | - |
| hip_intro_01.r1 | syntax | 1 | false | `hip_intro_01.31:3:11: error: use of undeclared identifier 'cudaMalloc'` |
| hip_intro_01.r2 | syntax | 0 | true | - |
| hip_intro_02.r0 | syntax | 0 | true | - |
| hip_intro_02.r1 | syntax | 1 | false | `hip_intro_02.31:3:1: error: cannot initialize a parameter of type 'hipStream_t' (aka 'struct ihipStream_t *') with an lvalue of type 'const float *'` |
| hip_intro_02.r2 | syntax | 0 | true | - |
| hip_intro_03.r0 | syntax | 0 | true | - |
| hip_intro_03.r1 | syntax | 0 | true | - |
| hip_intro_03.r2 | syntax | 0 | true | - |
| hip_intro_03.r3 | syntax | 1 | false | `hip_intro_03.33:3:42: error: use of undeclared identifier 'cudaHostAllocMapped'` |
| hip_intro_04.r0 | syntax | 0 | true | - |
| hip_intro_04.r1 | syntax | 0 | true | - |
| hip_intro_04.r2 | syntax | 1 | false | `hip_intro_04.32:2:18: error: non-constant-expression cannot be narrowed from type 'unsigned int' to 'int' in initializer list [-Wc++11-narrowing]` |
| hip_intro_04.r3 | syntax | 0 | true | - |
| hip_intro_05.r0 | syntax | 0 | true | - |
| hip_intro_05.r1 | syntax | 0 | true | - |
| hip_intro_05.r2 | syntax | 1 | false | `hip_intro_05.32:3:7: error: use of undeclared identifier 'cudaFree'` |
| hip_intro_06.r0 | syntax | 0 | true | - |
| hip_intro_06.r1 | syntax | 0 | true | - |
| hip_intro_06.r2 | syntax | 1 | false | `hip_intro_06.32:4:1: error: cannot initialize a variable of type 'hipError_t' (aka 'enum hipError_t') with an lvalue of type 'hipError_t ()' (aka 'enum hipError_t ()')` |
| hip_intro_07.r0 | syntax | 1 | false | `hip_intro_07.30:2:15: error: constexpr variable 'half_wave' must be initialized by a constant expression` |
| hip_intro_07.r1 | syntax | 0 | true | - |
| hip_intro_07.r2 | syntax | 0 | true | - |
| hip_intro_08.r0 | syntax (device-only, CE default) | 0 | false (host pass decides) | - |
| hip_intro_08.r0 | syntax (host + device, the gate's mode; Sprint 3 B1) | 1 | false | `hip_intro_08.30:3:5: error: reference to __device__ function 'operator int' in __host__ function` |
| hip_intro_08.r0 | host | 1 | false | `hip_intro_08.30:3:5: error: reference to __device__ function 'operator int' in __host__ function` |
| hip_intro_08.r1 | syntax | 1 | false | `hip_intro_08.31:3:37: error: use of undeclared identifier 'hipDevAttrWarpSize'` |
| hip_intro_08.r2 | syntax | 0 | true | - |
| hip_intro_09.r0 | syntax | 0 | true | - |
| hip_intro_09.r1 | syntax | 0 | true | - |
| hip_intro_09.r2 | syntax | 1 | false | `hip_intro_09.32:1:12: error: kernel function type 'int (int, int)' must have void return type` |
| hip_intro_10.r0 | syntax | 0 | true | - |
| hip_intro_10.r1 | syntax | 1 | false | `hip_intro_10.31:2:11: error: use of undeclared identifier 'cudaFreeHost'; did you mean 'hipFreeHost'?` |
| hip_intro_10.r2 | syntax | 0 | true | - |
| hip_ama_01.r0 | syntax | 0 | true | - |
| hip_ama_01.r1 | syntax | 0 | true | - |
| hip_ama_01.r2 | syntax | 0 | true | - |
| hip_ama_02.r0 | syntax | 1 | false | `hip_ama_02.30:2:19: error: implicit conversion loses integer precision: 'unsigned long long' to 'unsigned int' [-Werror,-Wshorten-64-to-32]` |
| hip_ama_02.r1 | syntax | 1 | false | `hip_ama_02.31:2:21: error: non-constant-expression cannot be narrowed from type 'unsigned long long' to 'unsigned int' in initializer list [-Wc++11-narrowing]` |
| hip_ama_02.r2 | syntax | 1 | false | `hip_ama_02.32:2:20: error: cannot initialize a variable of type 'unsigned long long' with an lvalue of type 'unsigned long long ()'` |
| hip_ama_03.r0 | syntax | 1 | false | `hip_ama_03.30:3:21: error: implicit conversion loses integer precision: 'unsigned long long' to 'unsigned int' [-Werror,-Wshorten-64-to-32]` |
| hip_ama_03.r1 | syntax | 1 | false | `/opt/compiler-explorer/libs/rocm/10.0.0/include/hip/amd_detail/amd_warp_sync_functions.h:188:62: error: static assertion failed due to requirement 'sizeof(unsigned int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| hip_ama_03.r2 | syntax | 0 | true | - |
| hip_ama_03.r3 | syntax | 0 | true | - |
| hip_ama_04.r0 | syntax | 0 | true | - |
| hip_ama_04.r1 | syntax | 0 | true | - |
| hip_ama_04.r2 | syntax | 0 | true | - |
| hip_ama_05.r0 | syntax | 1 | false | `hip_ama_05.30:3:1: error: cannot initialize a parameter of type 'size_t' (aka 'unsigned long') with an lvalue of type 'hipStream_t' (aka 'struct ihipStream_t *')` |
| hip_ama_05.r1 | syntax | 0 | true | - |
| hip_ama_05.r2 | syntax | 0 | true | - |
| hip_ama_06.r0 | syntax | 0 | true | - |
| hip_ama_06.r1 | syntax | 0 | true | - |
| hip_ama_06.r2 | syntax | 0 | true | - |
| hip_ama_07.r0 | syntax | 0 | true | - |
| hip_ama_07.r1 | syntax | 0 | true | - |
| hip_ama_07.r2 | syntax | 0 | true | - |
| hip_ama_08.r0 | syntax | 1 | false | `hip_ama_08.30:3:11: error: no matching function for call to 'hipMemcpyToSymbol'` |
| hip_ama_08.r1 | syntax | 0 | true | - |
| hip_ama_08.r2 | syntax | 0 | true | - |
| hip_ama_09.r0 | syntax | 1 | false | `hip_ama_09.30:4:1: error: use of undeclared identifier 'atomicAdd_block'` |
| hip_ama_09.r1 | syntax | 0 | true | - |
| hip_ama_09.r2 | syntax | 1 | false | `hip_ama_09.32:4:1: error: no matching function for call to 'atomicAdd'` |
| hip_ama_10.r0 | syntax | 0 | true | - |
| hip_ama_10.r1 | syntax | 0 | true | - |
| hip_ama_10.r2 | syntax | 0 | true | - |
| hip_int_01.r0 | syntax | 0 | true | - |
| hip_int_01.r1 | syntax | 0 | true | - |
| hip_int_01.r2 | syntax | 0 | true | - |
| hip_int_02.r0 | syntax | 0 | true | - |
| hip_int_02.r1 | syntax | 0 | true | - |
| hip_int_02.r2 | syntax | 1 | false | `hip_int_02.32:2:28: error: array size is not a constant expression` |
| hip_int_02.r3 | syntax | 1 | false | `hip_int_02.33:2:18: error: variable length array declaration cannot have 'static' storage duration` |
| hip_int_03.r0 | syntax | 0 | true | - |
| hip_int_03.r1 | syntax | 0 | true | - |
| hip_int_03.r2 | syntax | 0 | true | - |
| hip_int_04.r0 | syntax | 0 | true | - |
| hip_int_04.r1 | syntax | 0 | true | - |
| hip_int_04.r2 | syntax | 0 | true | - |
| hip_int_05.r0 | syntax | 1 | false | `/opt/compiler-explorer/libs/rocm/10.0.0/include/hip/amd_detail/amd_warp_sync_functions.h:205:62: error: static assertion failed due to requirement 'sizeof(unsigned int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| hip_int_05.r1 | syntax | 1 | false | `/opt/compiler-explorer/libs/rocm/10.0.0/include/hip/amd_detail/amd_warp_sync_functions.h:205:62: error: static assertion failed due to requirement 'sizeof(int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| hip_int_05.r2 | syntax | 0 | true | - |
| hip_int_06.r0 | syntax | 1 | false | `/opt/compiler-explorer/libs/rocm/10.0.0/include/hip/amd_detail/amd_warp_sync_functions.h:307:62: error: static assertion failed due to requirement 'sizeof(unsigned int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| hip_int_06.r1 | syntax | 1 | false | `/opt/compiler-explorer/libs/rocm/10.0.0/include/hip/amd_detail/amd_warp_sync_functions.h:307:62: error: static assertion failed due to requirement 'sizeof(unsigned int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| hip_int_06.r2 | syntax | 1 | false | `/opt/compiler-explorer/libs/rocm/10.0.0/include/hip/amd_detail/amd_warp_sync_functions.h:307:62: error: static assertion failed due to requirement 'sizeof(int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| hip_int_07.r0 | syntax | 1 | false | `hip_int_07.30:2:1: error: unknown type name 'cudaDeviceProp'` |
| hip_int_07.r1 | syntax | 1 | false | `hip_int_07.31:2:1: error: unknown type name 'hipDeviceProp'` |
| hip_int_07.r2 | syntax | 1 | false | `hip_int_07.32:3:11: error: no matching function for call to 'hipGetDevicePropertiesR0600'` |
| hip_int_08.r0 | syntax | 0 | true | - |
| hip_int_08.r1 | syntax | 0 | true | - |
| hip_int_08.r2 | syntax | 1 | false | `hip_int_08.32:2:26: error: no member named 'gcnArchname' in 'hipDeviceProp_tR0600'` |
| hip_int_09.r0 | syntax | 0 | true | - |
| hip_int_09.r1 | syntax | 0 | true | - |
| hip_int_09.r2 | syntax | 1 | false | `/opt/compiler-explorer/libs/rocm/10.0.0/include/hip/amd_detail/amd_warp_sync_functions.h:277:62: error: static assertion failed due to requirement 'sizeof(unsigned int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| hip_int_10.r0 | syntax | 1 | false | `hip_int_10.30:4:12: error: use of undeclared identifier 'cudaErrorMemoryAllocation'; did you mean 'hipErrorMemoryAllocation'?` |
| hip_int_10.r1 | syntax | 0 | true | - |
| hip_int_10.r2 | syntax | 0 | true | - |
| hip_int_10.r3 | syntax | 0 | true | - |
| hip_exp_01.r0 | syntax | 0 | true | - |
| hip_exp_01.r1 | syntax | 0 | true | - |
| hip_exp_01.r2 | syntax | 0 | true | - |
| hip_exp_02.r0 | syntax | 0 | true | - |
| hip_exp_02.r1 | syntax | 1 | false | `hip_exp_02.31:4:12: error: cannot initialize a variable of type 'hipError_t' (aka 'enum hipError_t') with an lvalue of type 'hipError_t ()' (aka 'enum hipError_t ()')` |
| hip_exp_02.r2 | syntax | 0 | true | - |
| hip_exp_03.r0 | syntax | 0 | true | - |
| hip_exp_03.r1 | syntax | 0 | true | - |
| hip_exp_03.r2 | syntax | 1 | false | `hip_exp_03.32:3:24: error: implicit conversion loses integer precision: 'unsigned long long' to 'unsigned int' [-Werror,-Wshorten-64-to-32]` |
| hip_exp_03.r3 | syntax | 0 | true | - |
| hip_exp_04.r0 | syntax | 1 | false | `hip_exp_04.30:3:26: error: implicit conversion loses integer precision: 'unsigned long long' to 'unsigned int' [-Werror,-Wshorten-64-to-32]` |
| hip_exp_04.r1 | syntax | 0 | true | - |
| hip_exp_04.r2 | syntax | 0 | true | - |
| hip_exp_04.r3 | syntax | 0 | true | - |
| hip_exp_05.r0 | syntax | 0 | true | - |
| hip_exp_05.r1 | syntax | 1 | false | `hip_exp_05.31:3:14: error: call to '__ffs' is ambiguous` |
| hip_exp_05.r2 | syntax | 0 | true | - |
| hip_exp_06.r0 | syntax | 0 | true | - |
| hip_exp_06.r1 | syntax | 0 | true | - |
| hip_exp_06.r2 | syntax | 1 | false | `hip_exp_06.32:3:11: error: no matching function for call to 'hipStreamCreateWithFlags'` |
| hip_exp_07.r0 | syntax | 0 | true | - |
| hip_exp_07.r1 | syntax | 1 | false | `hip_exp_07.31:4:11: error: no matching function for call to 'hipMallocPitch'` |
| hip_exp_07.r2 | syntax | 0 | true | - |
| hip_exp_08.r0 | syntax | 1 | false | `hip_exp_08.30:3:16: error: implicit conversion loses integer precision: 'unsigned long long' to 'unsigned int' [-Werror,-Wshorten-64-to-32]` |
| hip_exp_08.r1 | syntax | 1 | false | `/opt/compiler-explorer/libs/rocm/10.0.0/include/hip/amd_detail/amd_warp_sync_functions.h:188:62: error: static assertion failed due to requirement 'sizeof(unsigned int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| hip_exp_08.r2 | syntax | 0 | true | - |
| hip_exp_09.r0 | syntax | 0 | true | - |
| hip_exp_09.r1 | syntax | 1 | false | `/opt/compiler-explorer/libs/rocm/10.0.0/include/hip/amd_detail/amd_warp_sync_functions.h:307:62: error: static assertion failed due to requirement 'sizeof(unsigned int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| hip_exp_09.r2 | syntax | 0 | true | - |
| hip_exp_09.r3 | syntax | 0 | true | - |
| hip_exp_10.r0 | syntax (device-only, CE default) | 0 | false (host pass decides) | - |
| hip_exp_10.r0 | syntax (host + device, the gate's mode; Sprint 3 B2) | 1 | false | `hip_exp_10.30:2:24: error: reference to __device__ function 'operator int' in __host__ function` |
| hip_exp_10.r0 | host | 1 | false | `hip_exp_10.30:2:24: error: reference to __device__ function 'operator int' in __host__ function` |
| hip_exp_10.r1 | syntax | 0 | true | - |
| hip_exp_10.r2 | syntax | 0 | true | - |
| hip_mas_01.r0 | syntax | 1 | false | `hip_mas_01.30:3:49: error: implicit conversion loses integer precision: 'unsigned long long' to 'unsigned int' [-Werror,-Wshorten-64-to-32]` |
| hip_mas_01.r1 | syntax | 0 | true | - |
| hip_mas_01.r2 | syntax | 0 | true | - |
| hip_mas_02.r0 | syntax | 1 | false | `hip_mas_02.30:3:1: error: expected '>'` |
| hip_mas_02.r1 | syntax | 1 | false | `hip_mas_02.31:3:1: error: too few arguments provided to function-like macro invocation` |
| hip_mas_02.r2 | syntax | 0 | true | - |
| hip_mas_03.r0 | syntax | 0 | true | - |
| hip_mas_03.r1 | syntax | 1 | false | `hip_mas_03.31:3:23: error: non-type template argument is not a constant expression` |
| hip_mas_03.r2 | syntax | 0 | true | - |
| hip_mas_04.r0 | syntax | 1 | false | `hip_mas_04.30:5:21: error: implicit conversion loses integer precision: 'unsigned long long' to 'unsigned int' [-Werror,-Wshorten-64-to-32]` |
| hip_mas_04.r1 | syntax | 0 | true | - |
| hip_mas_04.r2 | syntax | 0 | true | - |
| hip_mas_04.r3 | syntax | 1 | false | `hip_mas_04.33:6:33: error: implicit conversion loses integer precision: 'unsigned long long' to 'unsigned int' [-Werror,-Wshorten-64-to-32]` |
| hip_mas_05.r0 | syntax | 1 | false | `hip_mas_05.30:3:18: error: implicit conversion loses integer precision: 'unsigned long long' to 'unsigned int' [-Werror,-Wshorten-64-to-32]` |
| hip_mas_05.r1 | syntax | 0 | true | - |
| hip_mas_05.r2 | syntax | 1 | false | `/opt/compiler-explorer/libs/rocm/10.0.0/include/hip/amd_detail/amd_warp_sync_functions.h:188:62: error: static assertion failed due to requirement 'sizeof(unsigned int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| hip_mas_05.r3 | syntax | 1 | false | `hip_mas_05.33:4:58: error: implicit conversion loses integer precision: 'unsigned long long' to 'unsigned int' [-Werror,-Wshorten-64-to-32]` |
| hip_mas_05.r4 | syntax | 0 | true | - |
| hip_mas_06.r0 | syntax | 1 | false | `hip_mas_06.30:3:18: error: implicit conversion loses integer precision: 'unsigned long long' to 'unsigned int' [-Werror,-Wshorten-64-to-32]` |
| hip_mas_06.r1 | syntax | 1 | false | `/opt/compiler-explorer/libs/rocm/10.0.0/include/hip/amd_detail/amd_warp_sync_functions.h:238:62: error: static assertion failed due to requirement 'sizeof(unsigned int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| hip_mas_06.r2 | syntax | 0 | true | - |
| hip_mas_07.r0 | syntax | 1 | false | `/opt/compiler-explorer/libs/rocm/10.0.0/include/hip/amd_detail/amd_warp_sync_functions.h:495:62: error: static assertion failed due to requirement 'sizeof(unsigned int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| hip_mas_07.r1 | syntax | 0 | true | - |
| hip_mas_07.r2 | syntax | 0 | true | - |
| hip_mas_08.r0 | syntax | 0 | true | - |
| hip_mas_08.r1 | syntax | 0 | true | - |
| hip_mas_08.r2 | syntax | 0 | true | - |
| hip_mas_09.r0 | syntax | 0 | true | - |
| hip_mas_09.r1 | syntax | 0 | true | - |
| hip_mas_09.r2 | syntax | 0 | true | - |
| hip_mas_10.r0 | syntax | 0 | true | - |
| hip_mas_10.r1 | syntax | 0 | true | - |
| hip_mas_10.r2 | syntax | 0 | true | - |
| hip_mas_10.r3 | syntax | 1 | false | `hip_mas_10.33:6:23: error: use of undeclared identifier 'atomicAdd_block'` |

---

## Needs sign-off

**None.** No change in this revision departs from D-C (a full 50-question track, open after CUDA Intermediate, compile-gated against ROCm 10.0 on gfx942, no WMMA) or from the HIP smaller calls (`full_clear` kept and pinned to six tracks as "All 300 (six)", a new "All 350" with seen key `all:full7`, `hip_unlocked`, `hip_closed`, track id `hip`, label "HIP"). Each review finding was fixed inside those rules, so none is listed here.

The product owner should still see three things. None of them departs from a signed-off decision:
- **Q1-Q6 defaults.** These were already marked "default, PO to confirm" in section 1: map option A, the writer marker `tracks`, the `hip:announced` banner, the ids `full_clear7` and `Porter`, `HIP ⊘`, and the start-bar breakpoint.
- **C7 rollback rule.** It makes DoD 8 concrete for a storage-format release: roll back by hiding HIP in v4.5.1, not by reverting to v4.4 code.
- **E4 re-estimate.** About 55-60 points instead of 46 (section 8).

---

## Review log

The log covers two reviews of the draft (0b8f423):
- **Facts review:** technical truth against the ROCm 10.0 headers and Compiler Explorer. Its findings are prefixed **F-**.
- **Plan review:** fit with the repo, build order and Definition of Done. Its findings are prefixed **P-**.

**Verification column:**
- **verified:** re-checked in this revision, against the clone at 8b47c90 or by a new Compiler Explorer run.
- **accepted on citation:** taken from the reviewer's primary-source quote or measurement and consistent with everything re-checked.

**Re-compile.** Every key, alternate, accept and reject of the final bank was compiled again on Compiler Explorer in the gate's TU shape (A.2, A.5, A.6).

| Finding | Severity | Verification | What was done |
|---|---|---|---|
| F-B1 `hipLaunchKernelGGL(fill<float, 4>, ...)` false accept: the parser keeps `fill<float, 4>` as one argument, so H-P1 rewrites a non-compiling call into the key. The phase of H-D5 was unspecified. | blocker | accepted on citation (reviewer's `CudaEngine` simulation); consistent with [cpp.replace]/11 and the bank's own `compiles: false` (h20, A.6) | H-D5 is now a **pre-grade** check (after parsing, before any pass or match) on raw tokens. It splits `hipLaunchKernelGGL(...)` and `HIP_SYMBOL(...)` as the preprocessor does, and rejects outright when the count differs from the parser's (H16, H17, 2.3, 2.5). H-P1 runs only on answers that passed the check. 2.5 now states the pre-grade and post-mismatch phases of every H detector. 7.5 and 7.7 add the three split rejects (`fill<float, 4>`, `dim3{a, b}`, `std::integral_constant<int, 4>::value`), `HIP_SYMBOL(a, b)` and `HIP_SYMBOL()`, and keep `(fill<float, 4>)` and `HIP_KERNEL_NAME(...)` as accepts. |
| F-M1 `hip_mas_05`: `unsafeAtomicAdd` and `atomicAdd(float*)` compile to identical gfx942 code; the header says only gfx90a differs. | major | accepted on citation (reviewer's CE asm diff and header note) | `hip_mas_05` replaced with a hipify hand-port item: a 64-bit ballot, `unsigned long long` votes, `__popcll`, the `threadIdx.x % warpSize` lane test, and the vote placed before the branch. Master lesson section 4 replaced. 9 records the risk class. |
| F-M2 Five of seven "renamed" names have a compiling prefix swap; `hip_int_10` had an unlisted correct answer. | major | accepted on citation (header lines); the CE "did you mean `hipErrorMemoryAllocation`" message reproduced in A.6 for `hip_int_10`'s CUDA reject | H28 is split into `HIP_PREFIX_SWAPS` (now including `cudaHostAlloc`, `cudaFreeHost`), `HIP_DEPRECATED_SWAPS` and `HIP_RENAMED` (2.2), each with its own H-D1 text. The new H-D1b covers the deprecated `hip*` aliases. `hip_int_10` gains the `hipErrorMemoryAllocation` reject (`compiles: true`, measured), and its prompt and hints now name the deprecated alias. `hip_intro_03` (prompt, hint, `hipHostAlloc` reject) and the cheatsheet rows are corrected. |
| F-M3 "Pinned but not mapped" is false: default `hipHostMalloc` memory is mapped into every GPU. | major | accepted on citation (header doc block) | `hip_intro_03` rewritten. It ports `cudaHostAlloc(..., cudaHostAllocMapped)` to `hipHostMalloc(..., hipHostMallocMapped)`. The no-flag reject is now stated as a prompt requirement, and hint 2 and the cheatsheet say the default is already mapped. The question was not re-targeted to a coherence flag, because those flags' header comments were not checked in this revision. |
| F-M4 `hip_mas_10`: no barrier, so thread 0's fence does not publish the other threads' writes. | major | accepted on citation; P-m1 found the same | The key is now the documented pattern. Every thread calls `__threadfence_system()`, then `__syncthreads()`, then thread 0 calls `atomicAdd_system`. The ctx writes `out[i]` first. New rejects cover no barrier, `atomicAdd`, `__threadfence()` and `atomicAdd_block`. `required` adds `__syncthreads`. All of it was re-compiled. |
| F-M5 `hip_int_01`: hint 1 leads to `65536 / sizeof(float)`, which was rejected, and the type message printed `float[16384]`. | major | verified (message source T:19925-19943) | The new H31 adds `BOUND_FOLD_SIZEOF` (exact `/`, `sizeof` of sized scalars) and `BOUND_MSG_HIDES_KEY`. These are CppEngine hooks with today's behaviour, set to `true` only in HipEngine (2.1, 2.2, 2.5 detector 7). `65536 / sizeof(float)`, `64 * 1024 / sizeof(float)` and `65536 / 4` are accepts, re-compiled. |
| F-M6 `hip_int_02` admits 16, 32 and 256. | major | accepted on citation | The prompt now asks for "the smallest constant that gives every wavefront a slot on both". A `[16]` reject was added, and H31 hides the key type in the message. Same as P-m11. |
| F-m1 `__AMDGCN_WAVEFRONT_SIZE` was removed in ROCm 7.2, not 7.0. | minor | accepted on citation (7.2.0 release notes, LLVM PR #164217) | H27, the H-D2 text and master lesson section 9 now say "deprecated in 6.4, removed in 7.2". |
| F-m2 H-P1 quoted a one-level macro. | minor | verified (HIP-FACTS 1.6, lines 221-226) | H16 and H-P1 quote the two-level definition, and the proof uses the outer parentheses. |
| F-m3 Mask family: correct spellings rejected; `0xffffffffull` and `~0ul` got no specific message. | minor | accepted on citation | H19 now defines the family by type and value (8-byte unsigned, all ones) and adds `ULLONG_MAX` (the gate adds `<climits>`, re-sent), `(unsigned long long)-1`, `uint64_t(-1)`, `~uint64_t{0}` and `~0llu`. New H-D6b covers `0xffffffffull` ("lanes 0-31 only"). New H-D6c covers `~0ul` (LLP64). Signed `~0ll` and `-1ll` were **not** folded, because the header text seen does not show how a signed mask is converted. They are a policy reject with their own message and are listed in `redteam_baseline.json`. This is less than the reviewer proposed and is the safer choice. |
| F-m4 `uint64_t{1} << lane` and `1llu << lane` were rejected; `1ul` got no message. | minor | accepted on citation | Both are alternates of `hip_exp_03`, compiled strictly. `1ul << lane` is a new reject with H-D8's LLP64 text. |
| F-m5 `auto x = warpSize` could not be rejected as specified. | minor | verified (D14 runs in step 10, before the post-mismatch detectors) | `GLOBAL_VARS.warpSize = '__hip_warpsize_t'` (H20c, 2.2). D14 rejects in step 10, and H-D10 becomes D14's wording. |
| F-m6 Statement-level copies were invisible, and two `near` notes were wrong. | minor | verified (new statement-level run, 7.4) | 7.4 adds the statement-level check (statements of 6+ tokens) and the reviewer's lane32 mapping. `hip_intro_04` scored 1.00 against `cuda_exp_01`'s first statement under warp32, so it was reshaped (a 2-D flattened index). The `hip_ama_01` and `hip_intro_04` notes were rewritten. All 50 now sit at least 0.05 under every bar. |
| F-m7 Reject reasons and prompts that misstate HIP. | minor | accepted on citation | `hip_mas_04` was replaced, so its wrong `why` is gone. `hip_int_06`'s prompt now says hipify-perl left the line unchanged. `hip_mas_08`'s `why` no longer claims UB. |
| F-m8 `HIP_DISABLE_WARP_SYNC_BUILTINS`; `__reduce_*_sync` typing. | minor | accepted on citation | Cheatsheet sentence added. `FUNC_TYPES` uses `'#1p'` (the argument type after integral promotion) for `__reduce_*_sync`. |
| P-B1 Phase A cannot go green in the draft order: (a) the stub lands before the track is registered; (b) no lane owns the lesson placeholders; (c) the CI job merges before what it tests; (d) a 303-question stub ties with 64-character codes; (e) full-bank lints fail early. | blocker | verified (a: build.py:1279, 1300-1302; b: build.py:1330, 1335; d: arithmetic) | (a, b) New lane A0 owns K1-K4, the empty K5 markers, all of build.py 3.2, six placeholder lesson files and `redteam_hip.json = []`. (c) A4 merges last. (d) The stub grows to 5 questions (305, 66 characters), and C1 resolves a tie by header `n` plus the set tag, so "current wins a tie" is gone. (e) Full-bank lints and engine_regress #8 (which closes every track and cannot pass while HIP has fewer than 10 master items) are guarded by `hipComplete()`, red-team skips an empty file, and size pins are computed until Checkpoint B. That Phase A stays green is argued from a read of the tests at 8b47c90, not run (section 8). **Order differs from the reviewer's:** A1 → A1b → A0 → A3 → A2 → A4. With A2 before A3, engine_regress's ceremony test (#8) and the share-code tests would see 305 questions without `LEGACY_6` and go red until A3 (section 8). |
| P-M1 The literal lint fails on E4-1's own output (WMMA literals). | major | accepted on citation (T lines listed) | The WMMA regions are wrapped in `/* WMMA */ ... /* END_WMMA */` comments, which the lint strips (zero behaviour change). The HipEngine lint allows `.cuda` field reads (2.1 item 4). |
| P-M2 `engine_diff.mjs` cannot run in CI as planned. | major | verified (ci.yml:13, default shallow checkout) | It runs in its own `engine-diff` job with `fetch-depth: 0`, on E4-1/E4-1b PRs and Checkpoint A only. The `tests/engine_diff_expected.json` format is specified. The job is removed at C6 and the harness is re-baselined on `v4.5.0`. Only the 2 s rename test and the lint stay in `test`. |
| P-M3 DoD items missing; no rollback rule. | major | verified (AGILE-PLAN DoD 1-9) | C5 and C6 now list DoD 1, 2, 4, 5 and 6 (`--selftest-tags`, `qa_harness`, Pages deploy, live browser check, `PROMPTS.md`). The new C7 rollback hides HIP in v4.5.1 with a new `CACHE`, keeping S1, C1, R1-R3 and the registry. |
| P-M4 `og.png` left stale, against E4-7. | major | verified (head meta line 14 is `og:image:alt`) | C5 regenerates `og.png` with `tools/og_shot.mjs`. V2 updates `og:image:alt`, and 3.3 describes the seven-rail image. |
| P-M5 Early HIP tiers port CUDA idioms the CUDA track grades only later. | major | accepted on citation | The H5 and section 6 rule is now "start from the CUDA idiom in a `// CUDA` block, and explain it first where CUDA has not graded it yet". The optional id swaps were not made, because the lesson rule fixes the cause without renumbering. |
| P-M6 Three items repeat CUDA's shuffle-reduction loop; the thresholds were fitted to the data. | major | verified (re-run, 7.4) | `hip_int_03` is now an argmin moving value and lane. `hip_exp_09` is now an OR-and-AND butterfly. `hip_mas_04` is now a tile ballot with a lanes-below count. The bars were fixed before the re-measure, a 0.05 margin is required, and the new maxima are in H6 and 7.4. No PO ruling is needed, because no kept item is near a bar. |
| P-M7 The import message has no data path. | major | verified (T:9336-9342) | C3: `importCode` returns `{legacy, tracks}` and `importAny` returns `{kind, legacy, tracks}`. The call site and engine_regress #6 are updated, and the message says "v4.3/v4.4 code". |
| P-M8 R3 changes the shipped mirror contract, and a reset can bring HIP back. | major | accepted on citation (T:9455-9458, 9722-9733, 10013) | R3 is split. With the key absent, today's unconditional restore is unchanged. With the key present but the track unknown to the writer, the lineage gate applies in `merge` only, and `done` is cleared when lineage fails. 7.6 adds the storage-event path and the v4.3.0-tab reset. |
| P-M9 Chip count is 18, not 12; E4 is under-estimated. | major | verified (11 + 7 registry ids) | A2 now says 18 → 21, and 7.6 adds a 21-chip check. Section 8 re-estimates to about 55-60 points and names the stories that could move. AGILE-PLAN rows are updated at sprint planning. |
| P-m1 `hip_mas_10` fence overclaim. | minor | see F-M4 | Fixed with F-M4. |
| P-m2 The `hip` job used node 20. | minor | verified (ci.yml:33, 106) | Now node 22. |
| P-m3 The `10.0.0-4` pin is unverifiable from the repo. | minor | verified (spike installs unpinned) | A4 copies the exact `Version:` from the spike's apt log, adds an `apt-cache policy` step, and records any difference. |
| P-m4 Region overlaps; two lanes edit `ci.yml`. | minor | verified | A3's region now starts at 22528. A1 adds only `engine-diff`, and A4 owns `ci.yml` afterwards. |
| P-m5 `trackLockShort` and `trackReqText` are chain-blind. | minor | verified (T:8930, 8937) | U4 covers all three functions, with a test in 7.6. |
| P-m6 The upgrade banner can repeat. | minor | accepted on citation | `_promote` marks `hip:announced` together with `hip:unlocked`. The stale-tab case is stated in U7 and the CHANGELOG note. |
| P-m7 `all:full` was not pushed on the last close. | minor | accepted on citation | A1 now pushes `all:full` too when the last of the seven closes. |
| P-m8 Only four divider sites are buggy; the test needs `start hip`. | minor | verified (T:25082, 25112, 25205, 25250 fixed width; 23721, 24400 clamp) | D1 changes the four sites only. The divider test also runs after `start hip`. |
| P-m9 The qid link syntax was unnamed. | minor | accepted on citation (build.py:1359) | Section 6 and B4 specify `<<qid:hip_...>>`. |
| P-m10 The `expect_msg` owner was stated two ways. | minor | verified | One owner: the transcribing lane (A2 for the stub, B1-B3 for the rest), in 7.2 and section 8. |
| P-m11 `hip_int_02` prompt. | minor | see F-M6 | Fixed with F-M6. |
| P-m12 A 7-argument call that omits `0, 0` got an unhelpful message. | minor | accepted on citation | New H-D4b, "the shared-memory and stream slots look missing", fires on a non-integral argument 4 or a non-stream argument 5. Added to the 7.5 families. |
| P-m13 Several rung-3 hints were the key with a name changed. | minor | verified | Hints changed: `hip_intro_10` (a device free), `hip_ama_08` (the reverse copy), `hip_ama_10` (last lane), `hip_mas_06` (`__match_all_sync`). The new items vary the operation. Hint code is still not compile-gated, as in the CUDA bank. |
| P-m14 Thin tags; hipify thin. | minor | verified (tag counts in section 4) | `hipify` is now used 3 times (new `hip_mas_05`) and `thread-indexing` 3 times (`hip_ama_10`). `kernels` and `cooperative-groups` stay at 2; the "used twice" lint is guarded until Checkpoint B, so a drop in review is caught there. |
| P-m15 The master tier was flat. | minor | verified | `hip_mas_04`, `hip_mas_05` and `hip_mas_10` are now multi-statement. `hip_mas_03`, `06` and `07` remain single calls, which matches the CUDA master style. |
| P-m16 CI time. | minor | estimate | 7.8 records the 7-10 minute estimate. C1 records the measured time. |
| P-m17 The `HIP_CHECK` exact match was only listed as a risk. | minor | verified | It is now an answer_leak check (7.3), and 9 points to it. |
| P-m18 Pins that miss. | minor | verified (engine_regress 3212, 3044-3045) | 7.6 now uses 3212 and 3044-3045, and 3.3 uses CLAUDE.md 151 and 159. The README and other lines the reviewer did not check were not re-checked here; A3's PR re-pins them. |

**Overlaps between the reviews:**
- the `hip_mas_10` fence (F-M4 = P-m1);
- the `hip_int_02` prompt (F-M6 = P-m11);
- near-copy (F-m6 and P-M6, one change in 7.4 and three replaced items).

**Not taken, and why:**
- **F-M3's re-target to a coherence flag.** Those flags' header comments were not read in this revision; the prompt-requirement fix is the reviewer's first option.
- **F-m3's signed-mask fold.** The header text seen does not show how a signed mask is converted, so the fold would have no proof (H-P3 needs one).
- **P-M5's optional id swaps.** The lesson rule fixes the cause without renumbering.
- **P-B1's exact merge order.** See the P-B1 row.

**C4 review (43a2c1f: bank and lessons, plumbing, red team).** No blocker. Four majors and thirteen minors, all fixed at C4; the red-team triage is in 7.7.
- **Majors:** `sizeof(h_eps)` accepted (`hip_ama_08`); byte counts and byte-count locals accepted, and the false "multiply by sizeof" message gone (`hip_mas_09`, `hip_ama_05`, `hip_ama_04`, `hip_intro_01`); the lessons' two-statement forms accepted (H-P6); `hip_mas_05` hint 3 votes on the condition itself, because `~busy` counted 32 missing lanes on a wave32 GPU.
- **Re-verify of the C4 fixes:** H-P6 took a helper line's error away with the line, so `int flat = ...` without its `;` was graded correct on 11 questions; a cast to a reference type was dropped as a no-op; `sizeof(::h_eps)` was read as `sizeof(h_eps)`. All three are rejects now, with 23 red-team rejects compiled on Compiler Explorer (21 do not compile; `(int&)warpSize` and `(long long&)b` compile and read the wrong bytes). H-D5b also covers declarations (`enum int lane = ...`).
- **Bank:** `hip_mas_10` is not HIP-specific (39 of 50); `hip_intro_06` asks to wait for all work on the device; `hip_exp_04` hint 2 and the lesson say `__lanemask_lt()` holds *active* lanes only [HDR amd_device_functions.h].
- **Kept as policy:** `NULL` in the stream slot (H26), now with its own message (H-D14).
