# Ghost Training Terminal v4.5.0: HIP specialization (build spec)

Status: lead-engineer spec for Sprint 3 (E4-1 .. E4-7 in `docs/AGILE-PLAN.md`), ready to execute. It follows the shape of `docs/CPP-CUDA-SPEC.md`, and every rule of that spec still holds unless a row below changes it. Three implementers execute it in order:

1. **Phase A:** engine refactor (E4-1), `HipEngine` (E4-2) and plumbing (E4-3).
2. **Phase B:** content: the 50-question bank (E4-4) and the lessons (E4-5).
3. **Phase C:** gates, review and the v4.5.0 release (E4-6, E4-7).

Each phase ends at a checkpoint (section 8). Everything an implementer needs is inline or in the repo: the compile contexts, the reject reasons, the gate recipe and the Compiler Explorer results.

**Evidence levels used below**

- **[CE]:** compiled during design on Compiler Explorer `hipclang-rocm-100000` (ROCm 10.0.0 HIP-Clang, HIP 7.15.0). That is the same compiler commit CI installs from AMD's apt repo (package `10.0.0-4`). Default flags: `-x hip --offload-arch=gfx942 -std=c++17 -fsyntax-only`. Every one of the 50 keys and its alternates, and every accept, was compiled this way in the gate's own translation-unit shape: see the appendix (A.1 has the exact recipe and A.2 has the per-question result).
- **[FACT hNN]:** a probe from the fact sheet `docs/HIP-FACTS.md` (committed with this spec). Its 50 probe sources are committed as `tests/hip_fixtures/hNN_*.hip`. Phase C turns them into gate self-test fixtures (section 7.1).
- **[HDR]:** read in the ROCm 10.0 headers (`ROCm/rocm-systems` tag `therock-10.0`), file and line in `docs/HIP-FACTS.md`.
- **Predicted:** a reject's `compiles` column is predicted unless it cites evidence. Phase C measures the whole column on the CI compiler (checkpoint C2), as v4.3 did.

**What was sent to Compiler Explorer.** Only text that is in this repository: the fixtures above, and for this spec the bank text of section 5 (keys, alternates, accepts, ctx), the `decl_types` checks printed beside each key in A.2, the gate prelude of A.1, the narrowing reject recorded in A.3, the four codegen-dependent rejects in A.5, and the superseded drafts listed in A.4. Requests were spaced at least 2.5 s apart and cached.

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
| H5 | **HIP is taught as porting from CUDA.** Every lesson starts from CUDA code the learner already knows. **39 of 50 questions are HIP-specific** (floor 25): porting renames, wave64 vs wave32, 64-bit lane masks, LDS, hipify and error handling. The `hs` flag in section 5 marks them; `pattern_qa --track hip` fails if fewer than 25 are flagged. | Signed-off floor is 25; 39 leaves margin if review drops some. |
| H6 | **No near-copy of a CUDA key.** Every bank line states its nearest CUDA item and why it differs. A mechanical check (section 7.4) maps each HIP key and alternate to CUDA spelling three ways and grades it against all 50 CUDA questions with the real `CudaEngine`: 0 accepts. Masked-token similarity (7.4) is at most **0.85 on the plain mapping** and at most **0.90 on any mapping**, keys and alternates alike. Both bars were set after the design measurements, not before: four first drafts scored 0.88-1.00 on the plain mapping and were replaced (A.4); two kept items exceed 0.85 only on the warp32 mapping, which by construction erases the HIP-specific tokens (`hip_int_03` 0.88 vs `cuda_mas_10`: min with `__shfl_down` vs max with `__shfl_xor_sync`; `hip_exp_09` 0.86 vs `cuda_mas_01`: OR butterfly with `__shfl_xor_sync` vs sum with `__shfl_down_sync`). Reviewers may tighten the bars. | Signed-off. The masked-similarity figure catches same-shape answers with renamed variables, which the engine check cannot. |
| H7 | Achievements: `full_clear` **keeps its id**, is pinned to the six original tracks (`ShareCode.LEGACY_6`) and is relabelled **"All 300 (six)"**. New **`full_clear7`** "All 350" (derive over the explicit list `LEGACY_6.concat(['hip'])`, never over `TRACKS`), seen key `all:full7`. New **`hip_unlocked`** (label **"Porter"**) and **`hip_closed`** ("HIP closed"). Ids and labels: **default, PO to confirm (Q4)**. | Signed-off; pinning to explicit lists stops an eighth track from moving the awards again. |
| H8 | `all:full` keeps its v4.3/v4.4 meaning, "the six original tracks closed". `reconcile` writes `all:full` when every `LEGACY_6` track is closed and `all:full7` when all seven are. The FULL CLEARANCE ceremony is gated on `all:full7`. | A device that already holds `all:full` must still see the seven-track ceremony (plumbing audit 5.2). |
| H9 | Share codes: add **`LEGACY_6`** beside `LEGACY_4`. Body lengths: 200 questions = **47** characters, 300 = **64**, 350 = **72** (`byteLength(n) = 6 + ceil(n/8) + 4`, base64url, no padding). The decoder picks the table by body length; `legacy` becomes `'v4.2' \| 'v4.3' \| false` plus the table's `tracks`. The encoder writes only the 72-character form. | Signed-off; the three lengths are distinct, so D18's mechanism extends without a version byte. |
| H10 | The progress mirror covers HIP: `MIRROR_TRACKS = ['cpp', 'cuda', 'hip']`. v4.5 `save()` writes a writer marker **`tracks: TRACKS.slice()`** (name: **default, PO to confirm, Q2**). For a track the writer did not know (absent from its `tracks`, or no `tracks` at all and not in `LEGACY_6`), mirrored qids are put back only when ledger lineage holds. | The v4.4 writer carries a stale `hip` key and drops `hip_*` ledger items (plumbing audit section 7); a missing-key rule cannot see that. |
| H11 | Invariants: `STATE_VERSION` stays **4**; no build dependencies; still **one** hashed inline script; the new bank sits in the template between `/* HIP_QUESTIONS_BEGIN */` and `/* HIP_QUESTIONS_END */` as pure JSON (D7). | Signed-off. |
| H12 | Mission map: **option A** (`MAP_BANDS = [TRACKS.slice(0,3), TRACKS.slice(3,6), TRACKS.slice(6)]`, a one-track third band at `--map-cols: 3`) with per-row column clamping in `_mapKey`. **Default, PO to confirm (Q1).** | Least churn: bands 1 and 2 and their pins stay valid. |
| H13 | Upgraders already past CUDA Intermediate get `hip:unlocked` and `hip_unlocked` silently from `reconcile`, as CUDA did in v4.3, **plus** one boot-banner line `New in v4.5: HIP track open (type start hip).`, shown once (seen key `hip:announced`, added to `PROMO_SEEN_RE`). **Default, PO to confirm (Q3).** | Otherwise a returning learner never learns the track exists. |
| H14 | Daily grid locked label in the 210 px rail: **`HIP ⊘`** when the cell is narrower than the measured width of `HIP LOCKED`; `HIP LOCKED` otherwise. **Default, PO to confirm (Q5).** | `HIP LOCKED` is about 66 px against a 59-62 px cell at 901-1200 px (estimate). |
| H15 | Start bar: keep long labels down to 901 px if the 900/901/1024 layout tests show one row; otherwise raise the `#start-bar` short-label breakpoint to 1100 px. **Default, PO to confirm (Q6):** measure first. | Seven long labels need about 810 px (estimate); the CI runner renders wider than Windows. |

### 1.2 Grading: CUDA rules that change in HIP

| # | Decision | One-line rationale |
|---|---|---|
| H16 | **`hipLaunchKernelGGL` ≡ `<<<>>>`.** New pass **H-P1** (section 2.4) rewrites the statement `hipLaunchKernelGGL(k, G, B, S, St, args...);` into the launch node `k<<<G, B, S, St>>>(args...);` right after P2 and before P9. It strips `HIP_KERNEL_NAME(...)` and one pair of parentheses around the kernel. It needs at least 5 arguments and statement position; otherwise detectors H-D3/H-D4 fire. C2 then drops `0, 0`. A question that **teaches** the macro lists `"hipLaunchKernelGGL"` in `required` (raw text), so chevrons get `missing hipLaunchKernelGGL` there; everywhere else both spellings grade alike. | The macro is literally `do { k<<<(G),(B),(S),(St)>>>(args); } while (0)` [HDR, FACT h18]. Running before P9 keeps P9's "written names" identical to the chevron form (engine audit 8.4). |
| H17 | **`HIP_SYMBOL(x)` folds to `x`** (H-P2, in `_profileExpr`'s call branch, only when `HIP_SYMBOL` is not declared in ctx). | `#define HIP_SYMBOL(X) X` [HDR amd_hip_runtime.h:167]; the template `hipMemcpyToSymbol` takes the variable [FACT h25]. |
| H18 | **64-bit mask detector (H-D6) is a hard error**, matching the header's `static_assert(std::is_integral<MaskT>::value && sizeof(MaskT) == 8)`. It fires on the first argument of every `*_sync` intrinsic (`__shfl*_sync`, `__ballot_sync`, `__any_sync`, `__all_sync`, `__match_any_sync`, `__match_all_sync`, `__reduce_*_sync`, `__syncwarp` with an argument) when the argument's type is known and is not an 8-byte integer: `0xffffffff`, `0xffffffffu`, `-1`, `~0`, `~0u`, an `unsigned`/`int` variable. | [FACT h10, h11, h14, h16]: all fail on gfx942 **and** gfx1100 (wave32). |
| H19 | **Mask-literal family (H-P3):** in mask position only, `~0ull`, `~0ULL`, `~0llu`, `~0LLU`, `UINT64_MAX`, and `0xffffffffffffffff` with any suffix (none, `u`, `ul`, `ull`, any case) print as `~0ull`. `__activemask()` is **not** in the family (it differs when lanes are inactive). `~0ul` is **not** in the family (4 bytes on LLP64 hosts). | All family members are 8-byte unsigned integers of value 2^64-1 on every HIP host model (a hex literal takes the first type that holds it), and the intrinsics only read the value. |
| H20 | **warpSize policy (H-D9..H-D12):** in graded device code the wave width is written `warpSize`. (a) A literal `32` or `64` (or `16`, `31`, `63` derived from them) where the key's expression mentions `warpSize` is a **policy reject**, "hard-coded wave size" (it compiles). (b) `warpSize` in a constant expression (`constexpr`, array bound, template argument) does not compile [FACT h02, h03]. (c) `auto x = warpSize;` deduces the anonymous struct, not `int` [FACT h05]: reject. (d) `warpSize` in host code fails host code generation [FACT h04, h04c; A.5]: reject, with the host-side spellings in the message. **Exception:** a compile-time tile size (`cg::tiled_partition<64>`, `cg::thread_block_tile<64>`, hip_mas_03/04) must be a constant, so there the prompt states the gfx942 wavefront width and the key writes 64; H-D12 does not fire because the key's subtree has no `warpSize`. | gfx942 is wave64 and RDNA is wave32; a learner who writes either number is right on one family only. |
| H21 | **Shuffle width default is `warpSize`.** HIP's `CUDA_DEFAULT_ARGS` lists width `{3:'warpSize'}` for the `__shfl*_sync` calls and `{2:'warpSize'}` for the maskless `__shfl*`. So an explicit `warpSize` width is the default (accepted by C13), and an explicit `32` or `64` width is not (H20a). | [HDR amd_warp_sync_functions.h:276-296; amd_warp_functions.h]. This flips CUDA's C13, where the default is the literal 32. |
| H22 | **Narrowing is a hard error.** `HipEngine.NARROW_TAIL = 'that does not compile (HIP-Clang rejects narrowing in braces)'`. | [CE A.3]: `int lane_in_wave{threadIdx.x % warpSize};` fails; [FACT h38]. nvcc only warned (#2361-D). |
| H23 | **Lane-mask truncation (H-D7) and 32-bit shifts (H-D8).** A 64-bit lane-mask value (`__ballot`, `__ballot_sync`, `__activemask`, `__lanemask_lt/gt/eq`, `__match_any_sync`, or a variable of `unsigned long long` holding one) stored in a 32-bit integer, or passed to `__popc`/`__ffs`, is rejected: "keeps lanes 0-31 only". The gate adds `-Werror=shorten-64-to-32`, which makes these compile errors [FACT h13s], while the clean probes still pass [FACT h09s, h17s, h24s, h35s]. A `1 << lane` / `1u << lane` whose result reaches a 64-bit mask is a policy reject (it compiles; shifting by 32 or more is undefined). | The two most common silent wave64 bugs (fact sheet W1, W2, W7). |
| H24 | **`hipError_t` capture:** C7 is unchanged in shape with `API_ERROR_TYPE = 'hipError_t'` (one-directional; `auto err = hipX(...)` deduces `hipError_t`). `hipError_t` is `[[nodiscard]]` (C++17) [HDR hip_runtime_api.h:277, 289], so a bare discarded call **warns** only; the gate compiles keys and alternates with `-Werror=unused-value`, so no key can discard a status [FACT h22, h23, h23b]. A question whose prompt asks to discard on purpose lists `"void"` in `required` (hip_intro_05). | `-Werror=unused-result` does not catch it; `-Werror=unused-value` does (measured). |
| H25 | **`HIP_CHECK`:** C6 strips the closed HIP macro set `HIP_CHECK`, `CHECK_HIP`, `hipCheck`, `HIPCHECK`, `checkHipErrors`, `gpuErrchk` around a `hip*` call, and `(void)hipX(...)` → `hipX(...)`. The page never defines the macro. The gate's HIP prelude defines `HIP_CHECK` exactly as the cheatsheet prints it (A.1). A prompt that says "wrapped in HIP_CHECK" lists `"HIP_CHECK"` in `required`. A learner `#define HIP_CHECK` gets `_ppCheck`'s "leave the macro definition out" message. | AMD's documented macros are flawed (fact sheet section 4); one definition in one place. |
| H26 | **CUDA policy rejects that carry over** (CPP-CUDA-SPEC v4.4 policy table): `nullptr` vs `NULL`/`0`; `printf` vs `cout`; C cast vs named cast; `i <= n - 1` vs `i < n`; `(n - 1) / B + 1` vs ceil-div; an explicit `hipMemcpyDefault` vs an explicit kind; `/= 2` vs `>>= 1` (only via `structure_alts`); `__shfl_down` vs `__shfl_down_sync` (different functions in HIP too). **Do not carry over:** the explicit-`warpSize`-width reject (`cuda_mas_09.a4`, H21), and `warpSize` vs `32` "only through alts" (H20 makes `32` a reject, not an alternative). | Policies that rest on C++ semantics stay; the two that rested on nvcc's `#define warpSize 32` invert. |
| H27 | **No graded answer is a preprocessor line.** P1 drops preprocessor tokens, so `#if __AMDGCN_WAVEFRONT_SIZE == 64` cannot be graded. Platform macros (`__HIP_PLATFORM_AMD__`, `__gfx942__`, `__GFX9__`) and why `__AMDGCN_WAVEFRONT_SIZE` is gone are lesson text only. Detector H-D2 still names `__AMDGCN_WAVEFRONT_SIZE` if it appears in an answer. | The macro is undefined in ROCm 7+ and `#if` treats it as 0 [FACT h08, h08b, h08c]. |
| H28 | **CUDA names in a HIP answer (H-D1)** are rejected before parsing. The message gives the HIP spelling only when it is a plain `cuda`→`hip` prefix swap **that exists in HIP** (closed list `HIP_PREFIX_SWAPS`); for a renamed API (`cudaMallocHost`, `cudaFreeHost`, `cudaHostAlloc`, `cudaDeviceProp`, `cudaDevAttr*`, `cudaErrorMemoryAllocation`, `cudaErrorInvalidResourceHandle`) it says the name differs and points to the porting table (`cheatsheet`). | Never leaks a renamed key token; the plain swap is derivable anyway. |
| H29 | **Gate flags** (`tests/cpp_compile_gate.py --track hip`): `-x hip --offload-arch=gfx942 -std=c++17 -fsyntax-only -Werror=return-type -Werror=shorten-64-to-32 -fno-color-diagnostics`; keys and alternates also `-Werror=unused-value`. Two extra CI passes compile every key with `--cuda-device-only -S -o /dev/null` and `--cuda-host-only -S -o /dev/null`, because `-fsyntax-only` misses host `warpSize` and LDS over 64 KiB [FACT h04, h32]. The backend charges LDS only for arrays a kernel uses, so a declared-but-unused over-budget array compiles even in the device pass (A.5): the bank's LDS rejects are policy rejects caught by H-D13, not by the gate. Headers: `HEADERS_CPP` minus `immintrin.h`, plus `hip/hip_runtime.h` first, `hip/hip_fp16.h`, `cstdlib`, `cstdint`. | Each flag is backed by a measured probe; immintrin has no meaning in a device pass. |
| H30 | `--rocm-path` is a **local-backend-only** flag (`LocalBackend.compile` appends `--rocm-path=$ROCM_PATH`, default `/opt/rocm/core-10.0`). `FLAGS['hip']`, the printed flags line and the Compiler Explorer request stay backend-neutral. CE id `hipclang-rocm-100000`, **language id `cuda`**: `GODBOLT_IDS['hip'] = ('cuda', 'hipclang-rocm-100000')` (verified on 2026-12-14: `/api/compilers?fields=id,lang` lists it under `cuda`, and `/api/compilers/hip` is empty, so the audit's guess `hip` would make `version()` raise). `GodboltBackend.SPACING` becomes 2.0 s for every track. | CE has its own ROCm at `/opt/compiler-explorer/libs/rocm/10.0.0`. |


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

`FUNC_TYPE_PATTERNS` is rewritten as `CppEngine.FUNC_TYPE_PATTERNS.concat([[CudaEngine.API_CALL_RE, CudaEngine.API_ERROR_TYPE], [CudaEngine.SHFL_SYNC_RE, '#1']])`, assigned after those statics: same regexes, same order. About 25 method lines change, about 15 static lines are added, no data changes.

**Pre-existing false accept, separate commit (E4-1b).** P1 drops `using namespace nvcuda;` in **every** engine (T:19369-19370), so `CppEngine.grade('using namespace nvcuda;\n' + key, cpp_intro_01)` is `{ok:true}` although g++ rejects the line. After E4-1 is merged and proved, a second commit sets `CppEngine.VENDOR_NS = null` and `CudaEngine.VENDOR_NS = 'nvcuda'`, adds the case to `tests/redteam_cpp.json` as a reject, and records the one expected difference class in the harness (every changed record contains `nvcuda` and is a cpp record). `HipEngine.VENDOR_NS = null`.

**Zero-diff proof plan** (all four are E4-1 acceptance; the plan's "pattern_qa, corpus, gate output, red-team identical" is too weak because pattern_qa prints timings, qa rejects match `expect_msg` as a substring, red-team prints counts and the compile gate never loads the engine):

1. **Differential harness `tests/engine_diff.mjs`** (kept in the repo). It loads the old engines from `git show 8b47c90:src/index.template.html` (written to a temp file, then `loadPatternEngines(oldTpl)`) and the new ones from the working tree, in one process, and asserts `src/grade-helpers.js` is unchanged since 8b47c90. Questions come from the new template; the harness asserts the cpp and cuda question JSON is byte-identical in both templates. For every input it records `grade(code, q)`, `canonicalForm(code, q)`, `canonicalSource(code, q)` and `await new E().preview(code, q)` stdout, catching throws as `{throw: e.name}`. Inputs per track (cpp, cuda): every `structure`, `structure_alts`, qa accept and qa reject; every `tests/cpp_variants.mjs` case; every red-team case (713 cpp, 651 cuda); 5000 seeded token mutants (pattern_qa's delete/swap/duplicate ops, fixed seed); each structure and accept graded against every other question of the track; every qa accept and reject graded once per pass id with `opts.off = [id]`. It writes sorted JSON lines plus a sha256 and exits 1 on the first differing record, printing both. About 30-40k grade calls per track, 1-2 minutes.
2. **Sanity mutation (required in the PR):** show the harness goes red on a one-character engine change, for example `'cudaMemcpyAsync'` → `'cudaMemcpyAsynx'` in `API_COPY_CALLS`, and on `__shfl_sync: {3:'32'}` → `'64'`.
3. **Rename-isomorphism test (completeness).** In the harness, `class Renamed extends CudaEngine` maps every CUDA-API static through `f`: `^cuda(?=[A-Z])` → `hip`, `CUDA` → `HIP`, `Cuda` → `Hip` (device names, `gpuErrchk` and `HAS_WMMA` untouched); derived tables are rebuilt from `CppEngine` with renamed names. Each CUDA input has its identifier tokens (lexer `t === 'id'` only, never strings) and its question's `ctx`, `decl_types` and `structure*` renamed the same way, and is graded by `Renamed`: the verdict must equal `CudaEngine`'s on the original, and the detail must equal `f(detail)`. Any `cuda` literal left in a method body shows up as a difference. Runs in CI beside pattern_qa (about 2 s).
4. **Literal lint** (in pattern_qa's data lint). The text between `  class CudaEngine extends CppEngine {` and `  CudaEngine.LANG =`, comments stripped, must not match `/\bcuda[A-Z]|cudaError_t|cudaMemcpy|nvcuda|'wmma'|fill_fragment/` (allowed: the method names `_cudaName`, `_isCudaCall` and `.cuda` fields). The same lint on the HipEngine block forbids `/\bcuda/` except in `HIP_PREFIX_SWAPS` and `HIP_RENAMED` (the H-D1 tables, which name CUDA spellings on purpose).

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
| `GLOBAL_VARS` | `CppEngine.GLOBAL_VARS` + `warpSize: 'int'` (arithmetic type; H-D10 handles `auto`), `hipSuccess: 'hipError_t'`, `hipErrorOutOfMemory`, `hipErrorInvalidValue`, `hipErrorInvalidHandle`, `hipErrorNotReady: 'hipError_t'`, the five `hipMemcpy*` kinds: `'hipMemcpyKind'`, `hipStreamNonBlocking`, `hipStreamDefault`, `hipHostMallocDefault`, `hipHostMallocMapped`, `hipHostMallocPortable`, `hipMemAttachGlobal: 'unsigned int'`, the `hipDeviceAttribute*` used by the bank and lessons: `'hipDeviceAttribute_t'` |
| `KNOWN_TYPES` | `CppEngine.KNOWN_TYPES` + `dim3 uint3 __half half __half2 float2 float4 int2 int4 hipError_t hipStream_t hipEvent_t hipMemcpyKind hipDeviceProp_t hipDeviceAttribute_t`. **No WMMA names.** |
| `KNOWN_TEMPLATES` | `CppEngine.KNOWN_TEMPLATES` + `thread_block_tile`, `tiled_partition` |
| cooperative groups | ctx introduces `namespace cg = cooperative_groups;` (hip_mas_03/04 prelude); the engine resolves `cg::` through ctx's namespace alias. `FUNC_TYPES`: `this_thread_block: 'thread_block'`, `tiled_partition<N>(parent)`: `'thread_block_tile<N>'` (template argument copied). `BUILTIN_TYPE_MEMBERS['thread_block_tile']` (method returns): `size: 'unsigned int'` (measured: `wave.size() / 2` is `unsigned int`, A.2), `thread_rank: 'unsigned int'`, `shfl`, `shfl_up`, `shfl_down`, `shfl_xor: '#0'`, `sync: 'void'`. `KNOWN_TYPES` adds `thread_block`, `thread_group`. |
| `SCALAR_TYPES` | `CppEngine.SCALAR_TYPES` + `hipError_t hipStream_t hipEvent_t hipMemcpyKind hipDeviceAttribute_t` |
| `FUNC_TYPES` | `CppEngine.FUNC_TYPES` + the device math/sync entries CUDA has (`__syncthreads`, `__syncwarp`, `__expf`, `__logf`, `__float2half*`, `__half2float`) + `hipGetErrorString`, `hipGetErrorName: 'const char*'`; **`unsigned long long`**: `__activemask`, `__ballot`, `__ballot_sync`, `__lanemask_lt`, `__lanemask_gt`, `__lanemask_eq`, `__match_any_sync`; **`unsigned int`**: `__popc`, `__popcll`; **`int`**: `__ffs`, `__ffsll`, `__syncthreads_count`, `__any_sync`, `__all_sync`; `'#1'`: `__reduce_add_sync`, `__reduce_min_sync`, `__reduce_max_sync`, the atomics (as CUDA); `'#0'`: the maskless `__shfl`, `__shfl_up`, `__shfl_down`, `__shfl_xor`. Every return type is measured by a `decl_types` static_assert in A.2 (for example `__popcll` is `unsigned int`, so `auto voters = __popcll(...)` is not an `int`). |
| `FUNC_TYPE_PATTERNS` | `CppEngine.FUNC_TYPE_PATTERNS.concat([[HipEngine.API_CALL_RE, 'hipError_t'], [HipEngine.SHFL_SYNC_RE, '#1']])` |
| `BUILTIN_TYPE_MEMBERS` | CUDA's (dim3, uint3, float2, float4, int2, int4, same key order) + `hipDeviceProp_t: {warpSize: 'int', multiProcessorCount: 'int', maxThreadsPerBlock: 'int', sharedMemPerBlock: 'size_t', maxSharedMemoryPerMultiProcessor: 'size_t', name: 'char[256]', gcnArchName: 'char[256]'}` |
| `CUDA_ATOMICS` / `CUDA_ATOMICS_ALL` | CUDA's + `atomicAdd_system`, `atomicSub_system`, `atomicMax_system`, `atomicMin_system`, `atomicExch_system`, `atomicCAS_system`, `unsafeAtomicAdd`, `safeAtomicAdd` (C9's `&p[0]` rule applies to all). **No `_block` names**: HIP has none [HDR amd_hip_atomic.h], so `atomicAdd_block` stays unknown and fails to compile. |
| `CUDA_BYVALUE`, `FLOAT_ARG_FUNCS`, `CUDA_SPECIFIERS`, `BUILTIN_STRUCTS`, `CUDA_LAUNCH`, `STD_NAMES`, `NOT_STD_MATH` | inherited; `NOT_STD_MATH` and `STD_NAMES` max/min are re-measured by the gate (CI GCC 13 libstdc++ vs CE). |
| `WMMA_TYPE_NAMES`, `WMMA_NAMES` | `new Set()` |
| `CUDA_DEFAULT_ARGS` | `hipMemcpyToSymbol: {3: '0', 4: 'hipMemcpyHostToDevice'}`, `hipMemcpyFromSymbol: {3: '0', 4: 'hipMemcpyDeviceToHost'}`, `hipMemcpyAsync: {4: 'stream0'}`, `hipMemsetAsync: {3: 'stream0'}`, `hipEventRecord: {1: 'stream0'}`, `hipMemPrefetchAsync: {3: 'stream0'}`, `hipMallocManaged: {2: 'hipMemAttachGlobal'}`, `hipHostMalloc: {2: 'hipHostMallocDefault'}`, every `__shfl*_sync: {3: 'warpSize'}`, every maskless `__shfl*: {2: 'warpSize'}` (H21). Evidence [HDR] lines in the fact sheet; the hip CI job's header probe prints each declaration. |
| `HIP_PREFIX_SWAPS` | closed list of `cudaX` whose HIP name is `hipX` and exists: every `cuda*` name in CUDA's tables whose `hip` swap is in this table set, plus `cudaGetLastError`, `cudaPeekAtLastError`, `cudaDeviceSynchronize`, `cudaStreamCreate`, `cudaStreamCreateWithFlags`, `cudaStreamSynchronize`, `cudaEventCreate`, `cudaEventSynchronize`, `cudaEventElapsedTime`, `cudaGetDeviceProperties`, `cudaDeviceGetAttribute`, `cudaFree`, `cudaMemset`, `cudaMemcpy*` |
| `HIP_RENAMED` | `{cudaMallocHost, cudaFreeHost, cudaHostAlloc, cudaDeviceProp, cudaErrorMemoryAllocation, cudaErrorInvalidResourceHandle}` and the prefix `cudaDevAttr` (H28) |
| `PASSES` | the Cpp P-list with **H-P1 spliced right after P2**; then C1-C7, C9-C13, C15 (no C14, C16); then H-P2, H-P3 (`_profileExpr` hooks). The `desc` strings are HIP's own (no `cuda` names). |

`TerminalApp` gets the engine: constructor `(term, state, py, sql, js, rust, ui, cpp, cuda, hip)`, `this.engines.hip`, `const hip = new HipEngine()` at T:25679, and `window.__ghost.HipEngine` at T:25978. `_engineFor` already throws on an unknown engine.

### 2.3 Lexer and parser

Unchanged. `<<<`/`>>>` stay on (`CUDA_LAUNCH` inherited); the qualifier list is inherited. `hipLaunchKernelGGL(...)` parses as an ordinary call expression statement; H-P1 turns it into a `launch` node. Integer literal types come from the existing lexer (`INT_INFO` bits and suffixes), which H18/H19/H23 read.

### 2.4 HIP passes and their proofs

| Id | Rule | Proof |
|---|---|---|
| H-P1 | **GGL → launch** (statement level, after P2, before P9). An expression statement whose expression is a call to the undeclared name `hipLaunchKernelGGL` with **at least 5** top-level arguments `k, G, B, S, St, a...` becomes the launch node `k<<<G, B, S, St>>>(a...)`. `k` is unwrapped from `HIP_KERNEL_NAME(x...)` (its arguments re-joined with their commas) and from one pair of parentheses. The node keeps the call's `s`/`e` spans, so fallback messages quote the learner's text. C2 and C3 then normalise the config exactly as for chevrons. | `#define hipLaunchKernelGGL(kernelName, numBlocks, numThreads, memPerBlock, streamId, ...) do { kernelName<<<(numBlocks), (numThreads), (memPerBlock), (streamId)>>>(__VA_ARGS__); } while (0)` [HDR amd_hip_runtime.h:205-226, with `HIP_TEMPLATE_KERNEL_LAUNCH` undefined]. As a statement, `do { X; } while (0)` executes X exactly once, and X contains no `break`/`continue` of its own, so it is equivalent to `X;` ([stmt.do]). The added parentheses do not change the value of an argument expression, because each argument is already a complete assignment-expression, and `HIP_KERNEL_NAME(...)` is `#define HIP_KERNEL_NAME(...) __VA_ARGS__`. Statement position is required: the macro is not an expression [FACT h19]. Running before P9 keeps P9's "written names" (launch arguments count, the config does not) identical to the chevron form. Evidence: both forms compile and are interchangeable [FACT h18, h21, h37]. |
| H-P2 | **`HIP_SYMBOL(x)` → `x`** in `_profileExpr`'s call branch, when `HIP_SYMBOL` is not declared by ctx. | `#define HIP_SYMBOL(X) X` [HDR amd_hip_runtime.h:167]: textual identity. [FACT h25] compiles both forms. |
| H-P3 | **Mask-literal family → `~0ull`** for the first argument of a `*_sync` intrinsic only (H19's list). | Every member is an unsigned integer type of size 8 with value 2^64-1 (`0xffffffffffffffff` takes the first of int, unsigned, long, unsigned long, long long, unsigned long long that holds it, which is 8 bytes on LP64 and LLP64 hosts; `UINT64_MAX` is `uint64_t`). The intrinsics take `MaskT` by value, static_assert only `is_integral` and size 8, and use the value as a 64-bit lane set [HDR amd_warp_sync_functions.h]. So the observable behaviour depends only on the value. `__activemask()` and `~0ul` are excluded (H19). |
| C2 (inherited) | Also applies to the launch nodes from H-P1: `hipLaunchKernelGGL(k, G, B, 0, 0, a)` ≡ `k<<<G, B>>>(a)`. | CPP-CUDA-SPEC C2. |
| C6 (HIP set) | `HIP_CHECK(e)` → `e` (closed set, H25); `(void)hipX(...)` → `hipX(...)`. | As C6. `required` (raw text) keeps a prompt's wrapper or cast mandatory. |
| C7 (HIP) | `hipError_t NAME = hipX(...);` / `auto NAME = hipX(...);` → `hipX(...);` when the key does not capture and NAME is unused. | As C7; `hipError_t` is the return type of every `hip*` runtime call [HDR]. |
| C13 (HIP table) | A learner-added argument equal to the declared default is dropped (one-directional), with H21's width entries. `__shfl_down(v, off, warpSize)` ≡ `__shfl_down(v, off)`. | The default argument expression is `warpSize` in the header declaration [HDR], so the call is the same call. |

Not equivalent in HIP (each has its own detector or simply does not match): `__activemask()` vs `~0ull`; `__shfl_down` vs `__shfl_down_sync`; `warpSize` vs any literal; `__popc` vs `__popcll`; `hipMallocHost` vs `hipHostMalloc` (the first is deprecated and has no flags parameter); `hipFreeHost` vs `hipHostFree` (only via `structure_alts`, hip_intro_10); `atomicAdd` vs `unsafeAtomicAdd` vs `atomicAdd_system`; `__threadfence` vs `__threadfence_system`.

### 2.5 Message catalogue additions

The HIP detectors are inserted into CPP-CUDA-SPEC 2.8's order at the positions given; the first that fires wins. All quote only the learner's own text (never a key, alternate or accept), so the reveal and leak guarantees (CPP-CUDA-SPEC 4.1, 4.6) hold.

| # | Position | Detector | Fires when | Detail text |
|---|---|---|---|---|
| H-D1 | after 1 (lex) | CUDA name | a raw `id` token matches `/^cuda[A-Z]\w*$/` or is `cudaError_t`/`cudaStream_t`/`cudaEvent_t`/`cudaDeviceProp` | `` `cudaFree` is a CUDA name: HIP spells it `hipFree` `` (only for `HIP_PREFIX_SWAPS`) / `` `cudaMallocHost` is a CUDA name, and HIP renames it: see the porting table (type `cheatsheet`) `` (`HIP_RENAMED`) / `` `cudaX` is a CUDA name with no HIP equivalent in this track `` |
| H-D2 | after H-D1 | wave macro | raw text contains `__AMDGCN_WAVEFRONT_SIZE` | `` `__AMDGCN_WAVEFRONT_SIZE` is not defined in ROCm 7 and later: read `warpSize` `` |
| H-D3 | after H-D2 | GGL position | `hipLaunchKernelGGL` used as an expression (initialiser, operand, argument, return value) | `` `hipLaunchKernelGGL` is a statement (a `do { } while (0)` macro), not an expression `` |
| H-D4 | after H-D3 | GGL arity | fewer than 5 top-level arguments | `` `hipLaunchKernelGGL` takes the kernel, grid, block, shared-memory bytes and stream before the kernel's arguments (write `0, 0` for none) `` |
| H-D5 | after H-D4 | GGL template comma | the first argument is a template-id with a top-level comma and no `HIP_KERNEL_NAME`/parentheses | ``the comma in `fill<float, 4>` splits the macro's arguments: wrap the kernel in `HIP_KERNEL_NAME(...)` `` (quotes the learner's text) |
| 14-20 | as CUDA | inherited | | 15's text gains "(or `hipLaunchKernelGGL(k, grid, block, 0, 0, ...)`)"; 18 uses `API_COPY_*` |
| H-D6 | after 20 | mask width | H18 | ``a HIP lane mask is 64-bit: `0xffffffff` is a 32-bit `unsigned int` (the header static_asserts sizeof == 8)`` (quotes the learner's argument and names its type) |
| H-D7 | after H-D6 | mask truncation | H23, first half | ``a 32-bit `unsigned int` keeps lanes 0-31 only: a HIP lane mask is `unsigned long long` `` / ``` `__popc` counts 32 bits: a HIP lane mask needs the 64-bit count``` / ``` `__ffs` reads 32 bits: a HIP lane mask needs the 64-bit form``` |
| H-D8 | after H-D7 | 32-bit shift | H23, second half | ``` `1u << lane` is 32-bit: on a wave64 GPU lane reaches 63, past its width``` |
| H-D9 | after H-D8 | warpSize constant | `warpSize` inside `constexpr` initialiser, array bound, template argument, `case` label or `static_assert` | ``` `warpSize` is not a constant expression in HIP (ROCm 7 and later)``` |
| H-D10 | after H-D9 | auto warpSize | a placeholder declaration initialised by bare `warpSize` | ``` `auto` makes `w` the warpSize object, not `int` ``` |
| H-D11 | after H-D10 | host warpSize | `warpSize` read in a ctx whose function is neither `__global__` nor `__device__` (and in no lambda marked `__device__`) | ``` `warpSize` exists only in device code: on the host read `hipDeviceProp_t::warpSize` or `hipDeviceAttributeWarpSize` ``` |
| H-D12 | after H-D11 | hard-coded wave size | at the first differing node the key's subtree mentions `warpSize` and the learner's has an integer literal in {16, 31, 32, 63, 64} and no `warpSize` | ``hard-coded wave size `32`: a gfx942 wavefront has 64 lanes and RDNA 32; write it from `warpSize` `` |
| H-D13 | after H-D12 | LDS budget | the static `__shared__` bytes declared in the answer plus ctx (known element sizes, folded bounds) exceed 65536 | `` `__shared__` total 262144 bytes exceeds the 65536-byte LDS of a gfx942 workgroup `` |
| 21-22 | as CUDA | counts, fallback | | unchanged |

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
| U4 | `trackLockText` (1926-1936) | when the required track is itself locked, append its lock: "HIP unlocks after CUDA Intermediate (CUDA opens after C++ Intermediate first)" |
| U5 | `_refuseLocked` (24766-24772), boot resume (22827-22830) | walk `requires` up to the first open ancestor: "Type `start cpp`" when CUDA is also locked |
| U6 | `cmdHelp` start row (24695), `start` usage (24786), reveal texts (23449, 24682, 24711), scratch help (24707), boot overlay row (12512), footer engines (22884-22888) | build from `TRACK_META` / `TRACKS_DISPLAY` / `REVEAL_ENGINES` (no literals): "cuda unlocks after C++ Intermediate; hip after CUDA Intermediate", `Usage: start <python\|sql\|javascript\|rust\|cpp\|cuda\|hip>`, "C++ / CUDA / HIP GRADER", "pattern (rust, c++, cuda, hip)" |
| U7 | boot banner | H13: one line `New in v4.5: HIP track open (type start hip).` when `trackUnlocked(state, 'hip')` and `hip:announced` is unseen; then mark it |
| S1 | `PROMO_SEEN_RE` (9764) | `` new RegExp(`^(${TRACKS.join('\|')}):(${TIER_ORDER.slice(1).join('\|')}\|closed)$\|^all:closed$\|^all:full$\|^all:full7$\|^(${SPECS.join('\|')}):(unlocked\|announced)$`) `` with `SPECS = TRACKS.filter(t => TRACK_META[t].requires)`. **Keep** `all:closed` and `all:full`: `list()` returns `[]` if any stored key fails the regex. Ships in the same release that first writes the keys. |
| A1 | `_promote` (24441-24470) | `kind = 'all'` only when all 7 are closed, gated on `has('all:full7')`; push `all:full7`. When the sixth original closes while HIP is open but not closed, `kind = 'closed'` and `all:full` is pushed silently. |
| A2 | `Achievements` (10265-10297) | `full_clear`: label `'All 300 (six)'`, desc "Clear every question in the six original tracks.", derive `ShareCode.LEGACY_6.every(closed)`. New `full_clear7` ("All 350", derive over `LEGACY_6.concat(['hip'])`), `hip_unlocked` ("Porter", desc "Open the HIP track (clear CUDA Intermediate).", derive `trackUnlocked(s, 'hip')`), `hip_closed` ("HIP closed", the `promoTrackItems` pattern). Panel grows from 12 to 15 chips. A stale v4.4 tab keeps unknown ids (`_read` filters by `ID_RE` only). |
| P1 | `PromoText.build` plates row (11349-11353) | wide: join plates with 2 spaces (75 cells ≤ 78); if the row still exceeds `W + 2`, use short labels. Narrow: two rows, `SQL ███ PY ███ JS ███ RS ███` (30) and `C++ ███ CU ███ HIP ███` (24). Update the comment "Six plates: ~71 of 76 cells". |
| C1 | `ShareCode` (8944-9097) | H9. `LEGACY_6 = ['python', 'sql', 'javascript', 'rust', 'cpp', 'cuda']` beside `LEGACY_4`; `tables()` builds `{47: v4.2, 64: v4.3, 72: current}` (current wins a tie); each legacy table recomputes its set tag from its own ids (`bankTag(list)`), which requires the first 300 ids never renamed or reordered (say so in the comment at 8990). `decode` returns `legacy: 'v4.2' \| 'v4.3' \| false` and `tracks`. Header comment: "54 bytes, 72 characters, for the 350-question bank". |
| C2 | `'share code is too long (a code is about 68 characters)'` (9063) | "about 76" |
| C3 | import message (25532) | built from `dec.tracks` and `TRACKS_DISPLAY`: "Imported a v4.2 code: SQL, Python, JavaScript and Rust replaced; C++, CUDA and HIP progress on this device kept." / "Imported a v4.4 code: SQL, Python, JavaScript, Rust, C++ and CUDA replaced; HIP progress on this device kept." (`legacy: 'v4.3'` prints "v4.4 code": codes from v4.3.0-v4.4.x are the same 300-bit form, and v4.4 is what users have) |
| R1 | `MIRROR_TRACKS` (9484) | `['cpp', 'cuda', 'hip']`; header comment (9445-9483) updated |
| R2 | `GameState.save()` | write `tracks: TRACKS.slice()` (H10). `_normalize` of older pages drops it (they rebuild a fixed shape), which is the point. |
| R3 | `ProgressMirror.merge()` (9644-9722), `restoreMissing()` (9733-9744) | the writer "knew" track `t` only if the key is present and plain **and** (`LEGACY_6.includes(t)` or the stored `tracks` includes `t`). For a mirrored `t` the writer did not know, put back every mirrored qid **only when lineage holds** (ledger present, `n >= ln`); never by per-qid `c:1` proof (impossible for that writer). Reset and import still clear or replace the whole mirror (`clear` 9577, `replaceFrom` 9580-9592), so nothing returns after them. |
| M1 | `MAP_BANDS` (12905) | H12 option A: `[TRACKS.slice(0, 3), TRACKS.slice(3, 6), TRACKS.slice(6)]` |
| M2 | `initMap` (13218-13275) | aria-label "in three bands" (generic count); `_mapCells` 30 rows; rows 20-29 have 5 cells |
| M3 | `_mapKey` (13303-13323) | after any vertical move `c = Math.min(c, this._mapCells[r].length - 1)`; `End` uses the row length; `Ctrl+End` goes to the last row's last cell (`{r: 29, c: 4}`). Without the clamp `this._mapCells[r][c]` is `undefined` and `focus()` throws. |
| L1 | static `#start-bar` buttons (1626-1633), q-card `.start-row` (1572-1579) | add the `hip` button (`Start HIP` / `HIP`), `aria-disabled="true"` |
| L2 | CSS comment "Six long labels need about 720px" (568-571) | "Seven long labels need about 810px"; H15 decides the breakpoint after measuring |
| L3 | topics static buttons (1505-1510) | add `<button type="button" data-ttrack="hip" aria-pressed="false">HIP</button>` (not generated) |
| L4 | daily grid (14216-14238, CSS 1193-1200) | 7 buttons lay out 3+3+1; H14's short locked label |
| L5 | rail/ticker/palette/sprint/review/stats/status/rank | generic over `TRACKS*`; comments only ("six tracks" at 396, 14516, `renderStartRow` 14608 comment) |
| D1 | `cmdConcepts` (25082), `cmdCheatsheet` narrow (25112), `_renderCurrentExample` (25205), `cmdGoto` preview (25250), and 23721, 23742, 23788, 24066, 24086, 24144, 24400 | **375 px lesson divider fix.** Add to `TerminalApp` next to `_cols()` (22673): `_rule() { return this.C.label + '  ' + '─'.repeat(Math.max(10, Math.min(40, this._cols() - 4))) + this.C.reset; }` and use it at all eleven sites. At 41 columns (375 px) it prints 2 + 37 = 39 cells instead of 42 (which soft-wraps one `─`); at 80+ columns it is unchanged. Not HIP-specific, but HIP lessons are the longest and land in this release. |
| V1 | footer (1662), `CONTENT BUNDLE (v4.5.0)` comment (1862), banners (22808, 22810) | version sites (section 8, C-phase) |
| V2 | head meta 6, 8, 14, 17 | "seven tracks (..., C++, a CUDA specialization and HIP), 350" |

**Layout targets** (each is an engine_regress check, section 7.6):

| Width | Must hold |
|---|---|
| 375 px (41 cols) | start bar one row with short labels (`SQL PY JS RS C++ CUDA HIP`, about 320 of 363 px, estimate); 7 topic buttons; 7 rail rows in the Progress sheet; daily buttons not cut off; lesson commands produce no soft wraps (D1); map band 3 renders 5 columns per row |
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
| `QID_TRACK_PREFIX` (1124-1125) | `"hip_": "hip"` |
| `warn_cpp_launch_and_shift` (1341, 1362) | track set `("cpp", "cuda", "hip")` |
| content dir | `src/content/hip/` with `cheatsheet.md` and the five tier files (`build_track_bundle` raises if one is missing) |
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
| `tools/og_shot.mjs` (27, 67) | `KEY_TRACKS` adds `'hip'`; for `hip` fill **both** cpp and cuda through Intermediate (else HIP stays locked); the default og image stays the CUDA unlock |
| `sw.js` (19) | `CACHE = 'ghost-training-v4.5.0'` |
| `README.md` | badge (4); "Seven tracks ... (350 total)" (13-14); a "How HIP unlocks" paragraph (18-23); "Rust, C++, CUDA and HIP" (31, 45); "all 350 items" (59); legacy codes 47 and 64 (67); a HIP row in the grader table (78: pattern match, ROCm 10.0 HIP-Clang gfx942, wave64, no WMMA, no GPU execution); test commands `--track hip` (124-128); CI list (134); og text (153); content tree (169); docs list adds `docs/HIP-SPEC.md`, `docs/HIP-FACTS.md` (173) |
| `CLAUDE.md` | current state (24); migration keeps `hip` (138); track gating chain (140); seen keys `hip:unlocked`, `hip:announced`, `all:full7`, meaning of `all:full` (147); mirror `cpp\|cuda\|hip` and the writer-marker rule (157); share code 350 bits / 72 characters, legacy 47 and 64 (164-165); docs list |
| `CHANGELOG.md` | v4.5.0 entry with the downgrade note: a v4.4 page reading v4.5 data keeps `hip` as an unknown key, drops `hip_*` ledger items, and its `PromoSeen.list()` returns `[]` once `hip:*` keys exist; v4.5 `reconcile` re-adds them at its next boot |

### 3.4 Persistence summary

| Store | v4.5 change | Old page reading v4.5 data |
|---|---|---|
| `ghost.state` | gains `hip` completions and the `tracks` marker; `STATE_VERSION` 4 | v4.3/v4.4 carry `hip` unchanged (D19) and drop `tracks` |
| `ghost.learn` | `hip_*` items | v4.4 drops them on its next ledger write (R3 restores) |
| progress mirror | `hip` mirrored | v4.4 carries the key, stale (R3) |
| `ghost.promo.seen` | `hip:*`, `all:full7`, `hip:announced` | v4.4 `list()` returns `[]`; v4.5 `reconcile` re-adds |
| achievements | `full_clear7`, `hip_unlocked`, `hip_closed` | kept (unknown ids pass `ID_RE`) |
| share code | 72-character body | v4.4 rejects it ("wrong length"); accepted limitation, as in v4.3 |


---

## 4. TAG_VOCAB additions

Add to the template's `TAG_VOCAB` (build.py checks its keys against `TRACKS`):

```json
"hip": ["porting", "kernels", "thread-indexing", "launch", "memory-management", "error-handling", "lds", "synchronization", "wavefronts", "lane-masks", "warp-intrinsics", "streams-events", "atomics-reductions", "device-query", "hipify", "cooperative-groups", "performance"]
```

Every tag is used by at least two questions (pattern_qa lint). Use counts in the section 5 bank: `porting` 8, `kernels` 2, `thread-indexing` 2, `launch` 7, `memory-management` 7, `error-handling` 4, `lds` 6, `synchronization` 3, `wavefronts` 14, `lane-masks` 10, `warp-intrinsics` 12, `streams-events` 4, `atomics-reductions` 6, `device-query` 4, `hipify` 2, `cooperative-groups` 2, `performance` 3. `porting`, `wavefronts`, `lane-masks`, `lds`, `hipify` and `device-query` are new relative to the CUDA list; `launch` replaces CUDA's `launch-config` (it also covers the macro); `memory-spaces`, `tiling`, `coalescing` and `tensor-cores` are not used.


---

## 5. Question bank (E4-4)

### 5.1 Field mapping (bank → template)

As CPP-CUDA-SPEC 6.1, with these HIP additions: `hs` → `"hip_specific": true|false` (read by the HS floor check, 7.2); `point` and `near` are spec-only (they document the porting point and the CUDA comparison and are not copied into the template); a reject's `ev` cites evidence for its `compiles` value (a fixture id, A.2 or A.3) and is spec-only; a reject may carry `fails_in` (`"device"` or `"host"`, 7.1), copied to the template's qa reject. `grading.required`, `counts`, `init` and `decl_types` map to `assertion` exactly as for cuda. `hints` are the three-step ladder (nudge, concept, near-miss), copied verbatim. The `checks` lines of A.2 are the gate's `decl_types` static_asserts, generated by the gate, not stored.

### 5.2 Summary

**50 questions, 10 per tier, 39 HIP-specific** (floor 25). Similarity columns: the nearest CUDA key or alternate and the masked-token score (7.4), for the plain mapping of the key, and for the worst of all three mappings over the key and its alternates; engine column: CudaEngine accepts of the three CUDA spellings (must be 0).

| id | HS | tags | porting point | nearest CUDA, plain | nearest CUDA, any mapping | engine |
|---|---|---|---|---|---|---|
| hip_intro_01 | no | porting, memory-management | hipMalloc is a prefix swap; HIP_CHECK wraps a [[nodiscard]] hipError_t | cuda_ama_09 (0.75) | cuda_ama_09 (0.75, plain) | 0 |
| hip_intro_02 | yes | launch, porting | hipLaunchKernelGGL: five config slots, shared memory and stream are mandatory | cuda_exp_04 (0.40) | cuda_exp_04 (0.40, plain) | 0 |
| hip_intro_03 | yes | porting, memory-management | cudaMallocHost/cudaHostAlloc become hipHostMalloc (renamed, takes flags; hipMallocHost is deprecated) | cuda_exp_06 (0.85) | cuda_exp_06 (0.85, plain) | 0 |
| hip_intro_04 | yes | wavefronts, thread-indexing | lane = threadIdx.x % warpSize; gfx942 waves have 64 lanes, RDNA 32 | cuda_exp_01 (0.64) | cuda_exp_01 (0.64, plain) | 0 |
| hip_intro_05 | yes | error-handling, porting | hipError_t is [[nodiscard]] (on the enum type): discard on purpose with a void cast | cuda_int_04 (0.33) | cuda_int_04 (0.38, check) | 0 |
| hip_intro_06 | no | error-handling, synchronization | launch errors come from hipGetLastError (returns and clears); then synchronize | cuda_intro_06 (0.32) | cuda_intro_06 (0.32, plain) | 0 |
| hip_intro_07 | yes | wavefronts | warpSize is a runtime value (since ROCm 7.0), not constexpr | cuda_exp_02 (0.29) | cuda_exp_02 (0.33, warp32) | 0 |
| hip_intro_08 | yes | device-query, wavefronts | host code queries the wave size: hipDeviceAttributeWarpSize (not hipDevAttr*, never warpSize) | cuda_exp_09 (0.52) | cuda_exp_09 (0.52, warp32) | 0 |
| hip_intro_09 | no | kernels, launch | __host__ __device__ helpers port unchanged | cuda_intro_05 (0.57) | cuda_intro_05 (0.57, check) | 0 |
| hip_intro_10 | yes | porting, memory-management | cudaFreeHost is hipHostFree (hipFreeHost also exists) | cuda_intro_03 (0.40) | cuda_int_04 (0.44, check) | 0 |
| hip_ama_01 | yes | kernels, thread-indexing, wavefronts | kernel syntax ports unchanged; the wave number is threadIdx.x / warpSize | cuda_intro_02 (0.45) | cuda_intro_02 (0.45, check) | 0 |
| hip_ama_02 | yes | lane-masks, wavefronts | __activemask() returns unsigned long long: lane masks are 64-bit | cuda_mas_08 (0.27) | cuda_mas_08 (0.27, plain) | 0 |
| hip_ama_03 | yes | lane-masks, warp-intrinsics | __popcll(__ballot(p)): __popc would drop lanes 32-63 | cuda_mas_10 (0.31) | cuda_mas_10 (0.31, check) | 0 |
| hip_ama_04 | no | memory-management, streams-events | managed memory plus an explicit prefetch to one device on a stream | cuda_exp_05 (0.53) | cuda_exp_05 (0.53, warp32) | 0 |
| hip_ama_05 | yes | launch, lds | hipLaunchKernelGGL argument order: grid, block, LDS bytes, stream | cuda_exp_05 (0.53) | cuda_exp_05 (0.53, check) | 0 |
| hip_ama_06 | yes | wavefronts, launch | wavefronts per block from the runtime warpSize | cuda_intro_05 (0.46) | cuda_intro_05 (0.46, check) | 0 |
| hip_ama_07 | no | memory-management, streams-events | async memset on a stream | cuda_ama_06 (0.62) | cuda_ama_06 (0.63, check) | 0 |
| hip_ama_08 | yes | porting, memory-management | HIP_SYMBOL(x) is an identity macro; hipMemcpyToSymbol takes the variable | cuda_int_04 (0.72) | cuda_int_04 (0.72, plain) | 0 |
| hip_ama_09 | yes | atomics-reductions, lds | HIP has no atomicAdd_block: plain atomicAdd on LDS | cuda_exp_03 (0.33) | cuda_exp_03 (0.33, check) | 0 |
| hip_ama_10 | yes | wavefronts, lds | the first lane of each wavefront is threadIdx.x % warpSize == 0 | cuda_exp_01 (0.42) | cuda_exp_01 (0.42, check) | 0 |
| hip_int_01 | yes | lds, performance | gfx942 LDS is 64 KiB per workgroup (65536 bytes) | cuda_int_01 (0.67) | cuda_int_01 (0.67, plain) | 0 |
| hip_int_02 | yes | lds, wavefronts | static LDS sizes must be constants: size per-wave slots for the smallest wave (32) | cuda_int_01 (0.67) | cuda_int_01 (0.71, check) | 0 |
| hip_int_03 | yes | warp-intrinsics, wavefronts, atomics-reductions | wave reduction with the maskless __shfl_down; start at warpSize / 2; default width is warpSize | cuda_mas_10 (0.78) | cuda_mas_10 (0.88, warp32) | 0 |
| hip_int_04 | no | synchronization | __syncthreads_count: a barrier that also counts | cuda_exp_09 (0.30) | cuda_exp_09 (0.30, plain) | 0 |
| hip_int_05 | yes | lane-masks, warp-intrinsics | *_sync masks must be 64-bit: __activemask() passes, 0xffffffff and -1 fail | cuda_mas_09 (0.33) | cuda_mas_09 (0.33, check) | 0 |
| hip_int_06 | yes | hipify, lane-masks | hipify renames calls but keeps 32-bit masks: fix the mask by hand | cuda_mas_09 (0.48) | cuda_mas_09 (0.48, plain) | 0 |
| hip_int_07 | yes | device-query, porting | cudaDeviceProp is hipDeviceProp_t (gains _t) | cuda_exp_03 (0.56) | cuda_exp_09 (0.69, warp32) | 0 |
| hip_int_08 | yes | device-query | hipDeviceProp_t::gcnArchName is HIP-only (e.g. gfx942:sramecc+:xnack-) | cuda_mas_06 (0.34) | cuda_mas_06 (0.34, check) | 0 |
| hip_int_09 | yes | warp-intrinsics, wavefronts | the last lane is warpSize - 1 (63 on gfx942), read with the maskless __shfl | cuda_mas_09 (0.73) | cuda_mas_09 (0.80, warp32) | 0 |
| hip_int_10 | yes | error-handling, porting | cudaErrorMemoryAllocation is hipErrorOutOfMemory | cuda_ama_02 (0.49) | cuda_ama_02 (0.49, plain) | 0 |
| hip_exp_01 | no | streams-events, launch | events bracket a stream-ordered macro launch | cuda_exp_04 (0.44) | cuda_exp_04 (0.44, warp32) | 0 |
| hip_exp_02 | no | error-handling | hipPeekAtLastError reads without clearing (hipGetLastError clears) | cuda_intro_06 (0.33) | cuda_intro_06 (0.33, check) | 0 |
| hip_exp_03 | yes | lane-masks | a lane bit needs a 64-bit 1: 1ull << lane (lanes reach 63) | cuda_exp_02 (0.24) | cuda_exp_02 (0.24, plain) | 0 |
| hip_exp_04 | yes | lane-masks, warp-intrinsics | __lanemask_lt() is 64-bit; rank = __popcll(active & __lanemask_lt()) | cuda_intro_06 (0.28) | cuda_intro_06 (0.28, plain) | 0 |
| hip_exp_05 | yes | lane-masks, warp-intrinsics | __ffsll finds the lowest set bit of a 64-bit mask (1-based) | cuda_intro_05 (0.38) | cuda_intro_05 (0.38, check) | 0 |
| hip_exp_06 | no | streams-events | a non-blocking stream does not synchronize with the null stream | cuda_exp_03 (0.56) | cuda_exp_03 (0.64, plain) | 0 |
| hip_exp_07 | no | memory-management, performance | pitched 2-D allocation: width in bytes, height in rows | cuda_exp_05 (0.71) | cuda_exp_05 (0.71, plain) | 0 |
| hip_exp_08 | yes | lane-masks, warp-intrinsics | __ballot_sync returns 64 bits and needs a 64-bit mask | cuda_mas_09 (0.43) | cuda_mas_09 (0.43, warp32) | 0 |
| hip_exp_09 | yes | warp-intrinsics, wavefronts | butterfly all-reduce with the 64-bit mask and a warpSize / 2 start | cuda_mas_01 (0.75) | cuda_mas_01 (0.86, warp32) | 0 |
| hip_exp_10 | yes | device-query, wavefronts | host code reads the wave size from hipDeviceProp_t::warpSize | cuda_intro_05 (0.71) | cuda_intro_05 (0.71, check) | 0 |
| hip_mas_01 | yes | atomics-reductions, lane-masks | wave-aggregated atomic: one atomicAdd per wave, then broadcast the base | cuda_mas_10 (0.47) | cuda_mas_02 (0.48, check) | 0 |
| hip_mas_02 | yes | launch, hipify | a template kernel with a comma breaks the macro: HIP_KERNEL_NAME (or parentheses) | cuda_exp_04 (0.26) | cuda_exp_04 (0.26, plain) | 0 |
| hip_mas_03 | yes | cooperative-groups, wavefronts | cg::tiled_partition<64> is exactly one gfx942 wavefront | cuda_mas_05 (0.44) | cuda_mas_05 (0.44, plain) | 0 |
| hip_mas_04 | no | cooperative-groups, warp-intrinsics | tile shuffles: wave.shfl_down over wave.size() | cuda_mas_01 (0.67) | cuda_mas_01 (0.68, plain) | 0 |
| hip_mas_05 | yes | atomics-reductions, performance | unsafeAtomicAdd forces AMD's fast float atomic (atomicAdd follows -mno-unsafe-fp-atomics) | cuda_int_04 (0.52) | cuda_int_04 (0.52, check) | 0 |
| hip_mas_06 | yes | lane-masks, warp-intrinsics | __match_any_sync returns a 64-bit mask of lanes with the same value | cuda_intro_06 (0.32) | cuda_intro_06 (0.32, check) | 0 |
| hip_mas_07 | yes | warp-intrinsics, atomics-reductions | __reduce_add_sync with a 64-bit mask | cuda_mas_09 (0.50) | cuda_mas_09 (0.50, plain) | 0 |
| hip_mas_08 | yes | warp-intrinsics, wavefronts | inclusive wave scan bounded by warpSize; shuffle outside the branch | cuda_mas_01 (0.64) | cuda_mas_01 (0.64, plain) | 0 |
| hip_mas_09 | yes | launch, lds | 2-D macro launch with an LDS budget measured against gfx942's 64 KiB | cuda_exp_05 (0.44) | cuda_exp_05 (0.44, check) | 0 |
| hip_mas_10 | yes | atomics-reductions, synchronization | scoped atomics: HIP has _system (host-visible) but no _block variants; fence before publishing | cuda_mas_02 (0.61) | cuda_mas_02 (0.61, check) | 0 |

### 5.3 The bank (one question per line)

Each line: `id`, `tier`, `tags`, `hs`, `point`, `near` (the CUDA comparison), `prompt`, `ctx`, `canonical`, `alts`, `accept`, `reject` (`input`, `why`, `compiles`, optional `ev`, `fails_in`), `hints` (nudge, concept, near-miss) and `grading`.

```json
{
 "hip": [
  {"id": "hip_intro_01", "tier": "introductory", "tags": ["porting", "memory-management"], "hs": false, "point": "hipMalloc is a prefix swap; HIP_CHECK wraps a [[nodiscard]] hipError_t", "near": "cuda_ama_02 (float, status captured in `cudaError_t err`): different element type, names and error idiom (wrapper, no capture). Not a near-copy. Measured (7.4): plain mapping nearest cuda_ama_09 0.75; any mapping nearest cuda_ama_09 0.75 (plain, key); CudaEngine accepts 0.", "prompt": "Ported from CUDA: given double* d_w (declared) and int m, allocate room for m doubles on the GPU with hipMalloc, wrapped in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(int m)", "pre": "double* d_w = nullptr;"}, "canonical": "HIP_CHECK(hipMalloc(&d_w, m * sizeof(double)));", "alts": [], "accept": ["HIP_CHECK(hipMalloc(&d_w, sizeof(double) * m));", "HIP_CHECK(hipMalloc((void**)&d_w, m * sizeof(double)));", "HIP_CHECK(hipMalloc(reinterpret_cast<void**>(&d_w), m * sizeof(double)));"], "reject": [{"input": "hipMalloc(&d_w, m * sizeof(double));", "why": "status dropped: the prompt asks for HIP_CHECK (a bare call only warns: [[nodiscard]] hipError_t)", "compiles": true, "ev": "h22"}, {"input": "HIP_CHECK(cudaMalloc(&d_w, m * sizeof(double)));", "why": "CUDA leftover: cudaMalloc is undeclared in HIP", "compiles": false, "ev": "h33"}, {"input": "HIP_CHECK(hipMalloc(&d_w, m));", "why": "m bytes, not m doubles", "compiles": true}], "hints": ["Same allocation call as CUDA with a hip prefix. The size is in bytes.", "hipMalloc(&ptr, bytes) returns a [[nodiscard]] hipError_t. HIP_CHECK(e) evaluates e once and aborts with the error name if it is not hipSuccess. Bytes are count * sizeof(element).", "`HIP_CHECK(hipMalloc(&d_idx, k * sizeof(int)));` allocates k ints into d_idx. Yours allocates m doubles into d_w."], "grading": {"required": ["HIP_CHECK"], "decl_types": {}}},
  {"id": "hip_intro_02", "tier": "introductory", "tags": ["launch", "porting"], "hs": true, "point": "hipLaunchKernelGGL: five config slots, shared memory and stream are mandatory", "near": "cuda_intro_03 (`fill<<<blocks, threads>>>(out, n)`): different kernel and arguments; the graded point is the macro (required), which CUDA does not have. Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_04 0.40; any mapping nearest cuda_exp_04 0.40 (plain, key); CudaEngine accepts 0.", "prompt": "Launch kernel saxpy with hipLaunchKernelGGL: dim3(blocks) blocks of dim3(threads) threads, no dynamic shared memory (0), the default stream (0), passing a, x, y and n.", "ctx": {"kind": "fn", "sig": "void _q(float a, const float* x, float* y, int n, int blocks, int threads)", "prelude": "__global__ void saxpy(float a, const float* x, float* y, int n) {}"}, "canonical": "hipLaunchKernelGGL(saxpy, dim3(blocks), dim3(threads), 0, 0, a, x, y, n);", "alts": [], "accept": ["hipLaunchKernelGGL(saxpy, blocks, threads, 0, 0, a, x, y, n);", "hipLaunchKernelGGL(saxpy, dim3(blocks), dim3(threads), 0, nullptr, a, x, y, n);", "hipLaunchKernelGGL(saxpy, dim3(blocks, 1, 1), dim3(threads), 0, 0, a, x, y, n);"], "reject": [{"input": "saxpy<<<blocks, threads>>>(a, x, y, n);", "why": "the same launch, but the prompt asks for the HIP macro (required)", "compiles": true}, {"input": "hipLaunchKernelGGL(saxpy, dim3(blocks), dim3(threads), a, x, y, n);", "why": "shared-memory and stream slots left out: a becomes the byte count and x the stream", "compiles": false}, {"input": "hipLaunchKernelGGL(saxpy, dim3(threads), dim3(blocks), 0, 0, a, x, y, n);", "why": "grid and block swapped", "compiles": true}], "hints": ["HIP's launch macro takes the kernel, the grid, the block, the shared-memory bytes and the stream, then the arguments.", "hipLaunchKernelGGL(k, grid, block, shmem, stream, args...) expands to k<<<grid, block, shmem, stream>>>(args...). Unlike <<<>>>, the shared-memory and stream slots cannot be left out.", "`hipLaunchKernelGGL(zero, dim3(g), dim3(128), 0, 0, buf, len);` launches zero with g blocks of 128. Yours launches saxpy with blocks and threads."], "grading": {"required": ["hipLaunchKernelGGL"], "decl_types": {}}},
  {"id": "hip_intro_03", "tier": "introductory", "tags": ["porting", "memory-management"], "hs": true, "point": "cudaMallocHost/cudaHostAlloc become hipHostMalloc (renamed, takes flags; hipMallocHost is deprecated)", "near": "cuda_exp_06 (`cudaMallocHost(&h_batch, n * sizeof(float))`, no flags): this key is mapped (zero-copy) pinned memory, which needs the flag argument and the renamed function; the first draft (no flag) scored masked similarity 1.00 against cuda_exp_06 and was replaced. Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_06 0.85; any mapping nearest cuda_exp_06 0.85 (plain, key); CudaEngine accepts 0.", "prompt": "Given float* h_stage (declared) and int n, allocate n floats of pinned host memory that is also mapped into the GPU address space: call hipHostMalloc (HIP's name for cudaHostAlloc / cudaMallocHost) with the flag hipHostMallocMapped, wrapped in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(int n)", "pre": "float* h_stage = nullptr;"}, "canonical": "HIP_CHECK(hipHostMalloc(&h_stage, n * sizeof(float), hipHostMallocMapped));", "alts": [], "accept": ["HIP_CHECK(hipHostMalloc(&h_stage, sizeof(float) * n, hipHostMallocMapped));", "HIP_CHECK(hipHostMalloc((void**)&h_stage, n * sizeof(float), hipHostMallocMapped));"], "reject": [{"input": "HIP_CHECK(hipHostMalloc(&h_stage, n * sizeof(float)));", "why": "pinned but not mapped: the flags default to hipHostMallocDefault", "compiles": true}, {"input": "HIP_CHECK(hipMallocHost((void**)&h_stage, n * sizeof(float)));", "why": "deprecated alias with no flags argument: not mapped", "compiles": true, "ev": "h29"}, {"input": "HIP_CHECK(cudaHostAlloc(&h_stage, n * sizeof(float), cudaHostAllocMapped));", "why": "CUDA leftover", "compiles": false, "ev": "h33"}], "hints": ["Pinned host memory has its own allocator in HIP, with the words in a different order than CUDA. It takes flags.", "hipHostMalloc(&ptr, bytes, flags) replaces cudaMallocHost and cudaHostAlloc. hipHostMallocMapped also maps the buffer into the device address space (zero-copy). hipMallocHost is deprecated.", "`HIP_CHECK(hipHostMalloc(&h_rows, r * sizeof(int), hipHostMallocPortable));` pins r ints for all contexts. Yours maps n floats into h_stage."], "grading": {"required": ["HIP_CHECK", "hipHostMallocMapped"], "decl_types": {}}},
  {"id": "hip_intro_04", "tier": "introductory", "tags": ["wavefronts", "thread-indexing"], "hs": true, "point": "lane = threadIdx.x % warpSize; gfx942 waves have 64 lanes, RDNA 32", "near": "cuda_exp_01 (`int lane = threadIdx.x % 32; int warp = threadIdx.x / 32;`): the CUDA key hard-codes 32, which this question rejects; one statement, different name. Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_01 0.64; any mapping nearest cuda_exp_01 0.64 (plain, key); CudaEngine accepts 0.", "prompt": "Inside a kernel, declare int lane_in_wave, this thread's position in its wavefront, as threadIdx.x % warpSize. A gfx942 wavefront has 64 lanes and an RDNA one 32, so never write the number.", "ctx": {"kind": "fn", "sig": "__global__ void _q(float* out)"}, "canonical": "int lane_in_wave = threadIdx.x % warpSize;", "alts": [], "accept": ["const int lane_in_wave = threadIdx.x % warpSize;", "int lane_in_wave(threadIdx.x % warpSize);"], "reject": [{"input": "int lane_in_wave = threadIdx.x % 32;", "why": "wave32 assumption: on gfx942 lanes 32-63 alias lanes 0-31", "compiles": true}, {"input": "int lane_in_wave = threadIdx.x % 64;", "why": "hard-coded wave size: right on gfx942 only (policy H20)", "compiles": true}, {"input": "int lane_in_wave{threadIdx.x % warpSize};", "why": "narrowing in braces: unsigned int to int is a hard error in HIP-Clang", "compiles": false, "ev": "A.3"}], "hints": ["A lane number is the thread index modulo the wavefront width. HIP gives you the width as a name.", "warpSize is 64 on gfx942 (CDNA3) and 32 on RDNA GPUs. Code that writes 32 or 64 is right on one family only; threadIdx.x % warpSize is right on both.", "`int slot = threadIdx.y % warpSize;` numbers lanes along y. Yours uses threadIdx.x and is named lane_in_wave."], "grading": {"required": [], "decl_types": {"lane_in_wave": {"type": "int", "deduce": "unsigned int prvalue"}}}},
  {"id": "hip_intro_05", "tier": "introductory", "tags": ["error-handling", "porting"], "hs": true, "point": "hipError_t is [[nodiscard]] (on the enum type): discard on purpose with a void cast", "near": "none: the CUDA bank has no cudaFree item, and cudaError_t is not [[nodiscard]]. Measured (7.4): plain mapping nearest cuda_int_04 0.33; any mapping nearest cuda_int_04 0.38 (check, alt1); CudaEngine accepts 0.", "prompt": "Cleanup code frees d_tmp and deliberately ignores the result. hipError_t is [[nodiscard]] in HIP, so a bare call warns. Call hipFree on d_tmp with the result cast to void.", "ctx": {"kind": "fn", "sig": "void _q()", "pre": "float* d_tmp = nullptr;"}, "canonical": "(void)hipFree(d_tmp);", "alts": ["static_cast<void>(hipFree(d_tmp));"], "accept": ["(void) hipFree(d_tmp);", "(void)hipFree(d_tmp); // cleanup: result ignored on purpose"], "reject": [{"input": "hipFree(d_tmp);", "why": "the bare call warns (ignoring a [[nodiscard]] hipError_t); the prompt asks for the void cast (required `void`)", "compiles": true, "ev": "h22"}, {"input": "(void)hipFree(&d_tmp);", "why": "frees the address of the pointer variable, not the buffer", "compiles": true}, {"input": "(void)cudaFree(d_tmp);", "why": "CUDA leftover", "compiles": false, "ev": "h33"}], "hints": ["A cast can tell the compiler that throwing a value away is deliberate.", "HIP declares hipError_t as an enum marked [[nodiscard]] (C++17), so every runtime call that is not checked warns. Casting the call to void silences that one warning on purpose.", "`(void)hipStreamDestroy(side);` ignores a destroy result on purpose. Yours frees d_tmp."], "grading": {"required": ["void"], "decl_types": {}}},
  {"id": "hip_intro_06", "tier": "introductory", "tags": ["error-handling", "synchronization"], "hs": false, "point": "launch errors come from hipGetLastError (returns and clears); then synchronize", "near": "cuda_ama_05 (capture cudaGetLastError, print it) and cuda_intro_06 (capture the sync status): this key is the macro pair with no capture or print. Not a near-copy. Measured (7.4): plain mapping nearest cuda_intro_06 0.32; any mapping nearest cuda_intro_06 0.32 (plain, key); CudaEngine accepts 0.", "prompt": "Right after the launch, check it with the call that returns and clears the last error, then wait for the kernel to finish. Wrap each call in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(float* x, int n)", "pre": "scale<<<(n + 255) / 256, 256>>>(x, 2.0f, n);", "prelude": "__global__ void scale(float* x, float a, int n) {}"}, "canonical": "HIP_CHECK(hipGetLastError());\nHIP_CHECK(hipDeviceSynchronize());", "alts": [], "accept": ["HIP_CHECK(hipGetLastError());\n  HIP_CHECK(hipDeviceSynchronize());", "HIP_CHECK( hipGetLastError() );\nHIP_CHECK( hipDeviceSynchronize() );"], "reject": [{"input": "HIP_CHECK(hipDeviceSynchronize());", "why": "a bad launch configuration is reported by hipGetLastError, not by the sync", "compiles": true}, {"input": "HIP_CHECK(hipPeekAtLastError());\nHIP_CHECK(hipDeviceSynchronize());", "why": "Peek leaves the error set; the prompt asks for the call that clears it", "compiles": true}, {"input": "HIP_CHECK(hipGetLastError);\nHIP_CHECK(hipDeviceSynchronize());", "why": "names the function instead of calling it", "compiles": false}], "hints": ["Two checks: one for the launch itself, one for the kernel run. Order matters.", "A launch returns nothing. hipGetLastError returns the last launch or API error in this thread and resets it to hipSuccess; hipDeviceSynchronize waits and returns faults from inside the kernel.", "A checker that only needs one stream finishes with `HIP_CHECK(hipStreamSynchronize(side));`. Yours checks the launch status first, then waits for the whole device."], "grading": {"required": ["HIP_CHECK"], "counts": {"HIP_CHECK": 2}, "decl_types": {}}},
  {"id": "hip_intro_07", "tier": "introductory", "tags": ["wavefronts"], "hs": true, "point": "warpSize is a runtime value (since ROCm 7.0), not constexpr", "near": "none: no CUDA key uses warpSize / 2 (cuda_mas_01 dropped it as an accept). Measured (7.4): plain mapping nearest cuda_exp_02 0.29; any mapping nearest cuda_exp_02 0.33 (warp32, key); CudaEngine accepts 0.", "prompt": "warpSize is a runtime value in HIP, not a constexpr. Inside a kernel, declare int half_wave as warpSize / 2.", "ctx": {"kind": "fn", "sig": "__global__ void _q(float* out)"}, "canonical": "int half_wave = warpSize / 2;", "alts": ["int half_wave = warpSize >> 1;"], "accept": ["const int half_wave = warpSize / 2;", "auto half_wave = warpSize / 2;", "int half_wave{warpSize / 2};"], "reject": [{"input": "constexpr int half_wave = warpSize / 2;", "why": "warpSize is not a constant expression since ROCm 7.0", "compiles": false, "ev": "h02"}, {"input": "int half_wave = 16;", "why": "half of a wave32; gfx942 waves have 64 lanes", "compiles": true}, {"input": "int half_wave = 32;", "why": "right on gfx942 only (policy H20: no hard-coded wave size)", "compiles": true}], "hints": ["Divide the wave width HIP gives you. Do not ask the compiler to treat it as a constant.", "Before ROCm 7.0 warpSize was constexpr. Now it is a device-side object read at run time (still folded early), so constexpr int w = warpSize no longer compiles. A plain int works.", "`int quarter = warpSize / 4;` is a quarter wave. Yours is half a wave, named half_wave."], "grading": {"required": [], "decl_types": {"half_wave": {"type": "int", "deduce": "int prvalue"}}}},
  {"id": "hip_intro_08", "tier": "introductory", "tags": ["device-query", "wavefronts"], "hs": true, "point": "host code queries the wave size: hipDeviceAttributeWarpSize (not hipDevAttr*, never warpSize)", "near": "none: the CUDA bank has no device-attribute item. Measured (7.4): plain mapping nearest cuda_exp_09 0.52; any mapping nearest cuda_exp_09 0.52 (warp32, key); CudaEngine accepts 0.", "prompt": "Host code cannot read warpSize: it is a device-side object. Given int dev and int w, fill w with the wavefront size of device dev using hipDeviceGetAttribute and hipDeviceAttributeWarpSize, wrapped in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(int dev)", "pre": "int w = 0;"}, "canonical": "HIP_CHECK(hipDeviceGetAttribute(&w, hipDeviceAttributeWarpSize, dev));", "alts": [], "accept": ["HIP_CHECK(hipDeviceGetAttribute(&w, hipDeviceAttributeWarpSize, dev) );", "HIP_CHECK(hipDeviceGetAttribute(&w,\n                              hipDeviceAttributeWarpSize, dev));"], "reject": [{"input": "w = warpSize;", "why": "warpSize in host code: passes -fsyntax-only, fails host codegen and detector H-D11", "compiles": false, "ev": "A.5, h04c", "fails_in": "host"}, {"input": "HIP_CHECK(hipDeviceGetAttribute(&w, hipDevAttrWarpSize, dev));", "why": "CUDA-style enum name: HIP spells it hipDeviceAttributeWarpSize", "compiles": false}, {"input": "HIP_CHECK(hipDeviceGetAttribute(&w, hipDeviceAttributeWarpSize, 0));", "why": "queries device 0, not dev", "compiles": true}], "hints": ["Ask the runtime for one device attribute. The attribute names start hipDeviceAttribute.", "hipDeviceGetAttribute(&value, attribute, device) fills one int. CUDA's cudaDevAttrX becomes hipDeviceAttributeX. On the host this is how you learn the wave size; warpSize only exists in device code.", "`HIP_CHECK(hipDeviceGetAttribute(&cus, hipDeviceAttributeMultiprocessorCount, gpu));` reads the compute-unit count. Yours reads the wave size of dev into w."], "grading": {"required": ["HIP_CHECK"], "decl_types": {}}},
  {"id": "hip_intro_09", "tier": "introductory", "tags": ["kernels", "launch"], "hs": false, "point": "__host__ __device__ helpers port unchanged", "near": "cuda_intro_09 (`__host__ __device__ float relu`) and cuda_intro_05 (ceil division as a declaration): combines the two into a new function with a different name and body. Not a near-copy of either key. Measured (7.4): plain mapping nearest cuda_intro_05 0.57; any mapping nearest cuda_intro_05 0.57 (check, key); CudaEngine accepts 0.", "prompt": "Grid sizing is shared by host code and kernels. Define ceil_div so both can call it: it takes int a and int b and returns (a + b - 1) / b.", "ctx": {"kind": "item"}, "canonical": "__host__ __device__ int ceil_div(int a, int b) { return (a + b - 1) / b; }", "alts": [], "accept": ["__device__ __host__ int ceil_div(int a, int b) { return (a + b - 1) / b; }", "__host__ __device__ int ceil_div(int a, int b) { return (b - 1 + a) / b; }", "__host__ __device__ inline int ceil_div(int a, int b) {\n    return (a + b - 1) / b;\n}"], "reject": [{"input": "__device__ int ceil_div(int a, int b) { return (a + b - 1) / b; }", "why": "device-only: host code cannot call it", "compiles": true}, {"input": "__host__ __device__ int ceil_div(int a, int b) { return a / b + 1; }", "why": "one too many when b divides a", "compiles": true}, {"input": "__global__ int ceil_div(int a, int b) { return (a + b - 1) / b; }", "why": "a kernel must return void", "compiles": false}], "hints": ["One function, two kinds of caller. Combine the two execution-space qualifiers.", "__host__ __device__ compiles a function for the CPU and the GPU. HIP keeps CUDA's qualifiers unchanged. Ceiling division adds b - 1 before dividing.", "`__host__ __device__ int round_up(int v, int m) { return (v + m - 1) / m * m; }` rounds v up to a multiple. Yours returns the count, named ceil_div."], "grading": {"required": [], "decl_types": {"a": {"type": "int"}, "b": {"type": "int"}}}},
  {"id": "hip_intro_10", "tier": "introductory", "tags": ["porting", "memory-management"], "hs": true, "point": "cudaFreeHost is hipHostFree (hipFreeHost also exists)", "near": "none: the CUDA bank has no cudaFreeHost item. Measured (7.4): plain mapping nearest cuda_intro_03 0.40; any mapping nearest cuda_int_04 0.44 (check, alt1); CudaEngine accepts 0.", "prompt": "Free the pinned host buffer h_stage that hipHostMalloc allocated, with HIP's name for cudaFreeHost, wrapped in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(float* h_stage)"}, "canonical": "HIP_CHECK(hipHostFree(h_stage));", "alts": ["HIP_CHECK(hipFreeHost(h_stage));"], "accept": ["HIP_CHECK( hipHostFree(h_stage) );", "HIP_CHECK(hipHostFree(h_stage)); // pinned buffer released"], "reject": [{"input": "HIP_CHECK(hipFree(h_stage));", "why": "hipFree is for device allocations; pinned host memory goes back through hipHostFree", "compiles": true}, {"input": "HIP_CHECK(cudaFreeHost(h_stage));", "why": "CUDA leftover", "compiles": false, "ev": "h33"}, {"input": "free(h_stage);", "why": "the C allocator did not allocate it", "compiles": true}], "hints": ["Pinned memory is freed by the partner of the call that allocated it.", "The pinned-host pair in HIP is hipHostMalloc / hipHostFree (CUDA: cudaMallocHost / cudaFreeHost). hipFreeHost is an older spelling that still compiles; hipFree is only for device memory.", "`HIP_CHECK(hipHostFree(h_rows));` releases pinned h_rows. Yours releases h_stage."], "grading": {"required": ["HIP_CHECK"], "decl_types": {}}},
  {"id": "hip_ama_01", "tier": "amateur", "tags": ["kernels", "thread-indexing", "wavefronts"], "hs": true, "point": "kernel syntax ports unchanged; the wave number is threadIdx.x / warpSize", "near": "cuda_ama_08 / cuda_ama_07 (guarded 1-D elementwise kernels): this kernel has no guard and stores the wave index, which the CUDA bank never computes. A first draft (a clamp kernel) scored masked similarity 0.88 against cuda_ama_08 and was replaced. Not a near-copy. Measured (7.4): plain mapping nearest cuda_intro_02 0.45; any mapping nearest cuda_intro_02 0.45 (check, key); CudaEngine accepts 0.", "prompt": "Kernel syntax ports to HIP unchanged. Define kernel wave_of(int* out), launched with exactly one thread per element of out, whose body stores in out[blockIdx.x * blockDim.x + threadIdx.x] the index of this thread's wavefront within its block, threadIdx.x / warpSize.", "ctx": {"kind": "item"}, "canonical": "__global__ void wave_of(int* out) {\n    out[blockIdx.x * blockDim.x + threadIdx.x] = threadIdx.x / warpSize;\n}", "alts": [], "accept": ["__global__ void wave_of(int* out) { out[blockDim.x * blockIdx.x + threadIdx.x] = threadIdx.x / warpSize; }", "__global__ void wave_of(int* out) {\n    out[threadIdx.x + blockIdx.x * blockDim.x] = threadIdx.x / warpSize;\n}"], "reject": [{"input": "__global__ void wave_of(int* out) {\n    out[blockIdx.x * blockDim.x + threadIdx.x] = threadIdx.x / 32;\n}", "why": "wave32 assumption: on gfx942 threads 32-63 are still wave 0", "compiles": true}, {"input": "__global__ void wave_of(int* out) {\n    out[blockIdx.x * blockDim.x + threadIdx.x] = threadIdx.x % warpSize;\n}", "why": "the lane, not the wave", "compiles": true}, {"input": "__device__ void wave_of(int* out) {\n    out[blockIdx.x * blockDim.x + threadIdx.x] = threadIdx.x / warpSize;\n}", "why": "a __device__ function cannot be launched", "compiles": true}], "hints": ["A HIP kernel looks exactly like a CUDA one. Wave numbers come from dividing by the wave width.", "__global__ void, blockIdx / blockDim / threadIdx and the global index formula port unchanged. Within a block, threads 0 to warpSize - 1 are wave 0, the next warpSize are wave 1, and so on.", "`__global__ void lane_of(int* out) { out[blockIdx.x * blockDim.x + threadIdx.x] = threadIdx.x % warpSize; }` stores lanes. Yours stores wave numbers, named wave_of."], "grading": {"required": [], "decl_types": {"out": {"type": "int*"}}}},
  {"id": "hip_ama_02", "tier": "amateur", "tags": ["lane-masks", "wavefronts"], "hs": true, "point": "__activemask() returns unsigned long long: lane masks are 64-bit", "near": "none: no CUDA item uses __activemask. Measured (7.4): plain mapping nearest cuda_mas_08 0.27; any mapping nearest cuda_mas_08 0.27 (plain, key); CudaEngine accepts 0.", "prompt": "Inside a kernel, record which lanes of this wavefront are active: declare unsigned long long active from __activemask(). HIP lane masks are 64-bit, even on wave32 GPUs.", "ctx": {"kind": "fn", "sig": "__global__ void _q(int* out)"}, "canonical": "unsigned long long active = __activemask();", "alts": [], "accept": ["const unsigned long long active = __activemask();", "auto active = __activemask();", "unsigned long long active{__activemask()};", "long long unsigned active = __activemask();"], "reject": [{"input": "unsigned active = __activemask();", "why": "keeps lanes 0-31 only (-Werror=shorten-64-to-32; detector H-D7)", "compiles": false, "ev": "h13s"}, {"input": "unsigned int active{__activemask()};", "why": "brace narrowing from unsigned long long", "compiles": false, "ev": "h38"}, {"input": "unsigned long long active = __activemask;", "why": "names the function instead of calling it", "compiles": false}], "hints": ["The active-lane mask has one bit per lane. How many lanes can a gfx942 wavefront have?", "Every HIP lane mask is a 64-bit unsigned long long, also on wave32 targets. A 32-bit unsigned silently drops lanes 32-63 of a wave64.", "`unsigned long long voters = __ballot(ok);` stores a 64-bit ballot. Yours stores the active-lane mask in active."], "grading": {"required": [], "decl_types": {"active": {"type": "unsigned long long", "deduce": "unsigned long long prvalue"}}}},
  {"id": "hip_ama_03", "tier": "amateur", "tags": ["lane-masks", "warp-intrinsics"], "hs": true, "point": "__popcll(__ballot(p)): __popc would drop lanes 32-63", "near": "none: no CUDA item uses a ballot or a population count. Measured (7.4): plain mapping nearest cuda_mas_10 0.31; any mapping nearest cuda_mas_10 0.31 (check, key); CudaEngine accepts 0.", "prompt": "Given float score (this thread's), declare int voters: the number of lanes in the wavefront with score > 0.5f, from __ballot and the 64-bit population count __popcll.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* scores)", "pre": "float score = scores[blockIdx.x * blockDim.x + threadIdx.x];"}, "canonical": "int voters = __popcll(__ballot(score > 0.5f));", "alts": [], "accept": ["const int voters = __popcll(__ballot(score > 0.5f));", "int voters = __popcll(__ballot(0.5f < score));"], "reject": [{"input": "int voters = __popc(__ballot(score > 0.5f));", "why": "__popc takes 32 bits: lanes 32-63 are dropped (gate -Werror=shorten-64-to-32; detector H-D7)", "compiles": false, "ev": "h13s"}, {"input": "int voters = __popcll(__ballot_sync(0xffffffff, score > 0.5f));", "why": "32-bit mask: HIP static_asserts a 64-bit mask", "compiles": false, "ev": "h10"}, {"input": "int voters = __popcll(__ballot(score >= 0.5f));", "why": ">= counts 0.5f too", "compiles": true}, {"input": "auto voters = __popcll(__ballot(score > 0.5f));", "why": "__popcll returns unsigned int in HIP, so auto does not make voters an int (D14)", "compiles": true, "ev": "A.2 static_assert"}], "hints": ["A ballot gives one bit per lane; counting the set bits counts the lanes.", "__ballot(p) returns a 64-bit mask of the lanes where p is true. __popc counts 32 bits and __popcll counts 64, so only __popcll sees all of a wave64.", "`int idle = __popcll(__ballot(work == 0));` counts idle lanes. Yours counts lanes whose score is above 0.5f."], "grading": {"required": [], "decl_types": {"voters": {"type": "int", "deduce": "unsigned int prvalue"}}}},
  {"id": "hip_ama_04", "tier": "amateur", "tags": ["memory-management", "streams-events"], "hs": false, "point": "managed memory plus an explicit prefetch to one device on a stream", "near": "cuda_ama_09 (`cudaMallocManaged(&data, n * sizeof(float))`): the first statement is the same kind of call on ints; this key adds the prefetch on a stream and the wrapper. Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_05 0.53; any mapping nearest cuda_exp_05 0.53 (warp32, key); CudaEngine accepts 0.", "prompt": "Given int* counts (declared), int n, int dev and hipStream_t s: allocate n ints of managed memory with hipMallocManaged, then prefetch them to device dev on stream s with hipMemPrefetchAsync. Wrap both calls in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(int n, int dev, hipStream_t s)", "pre": "int* counts = nullptr;"}, "canonical": "HIP_CHECK(hipMallocManaged(&counts, n * sizeof(int)));\nHIP_CHECK(hipMemPrefetchAsync(counts, n * sizeof(int), dev, s));", "alts": [], "accept": ["HIP_CHECK(hipMallocManaged(&counts, n * sizeof(int), hipMemAttachGlobal));\nHIP_CHECK(hipMemPrefetchAsync(counts, n * sizeof(int), dev, s));", "HIP_CHECK(hipMallocManaged(&counts, sizeof(int) * n));\nHIP_CHECK(hipMemPrefetchAsync(counts, sizeof(int) * n, dev, s));"], "reject": [{"input": "HIP_CHECK(hipMemPrefetchAsync(counts, n * sizeof(int), dev, s));\nHIP_CHECK(hipMallocManaged(&counts, n * sizeof(int)));", "why": "prefetches before the allocation exists", "compiles": true}, {"input": "HIP_CHECK(hipMallocManaged(&counts, n * sizeof(int)));\nHIP_CHECK(hipMemPrefetchAsync(counts, n * sizeof(int), dev, 0));", "why": "prefetches on the null stream, not s", "compiles": true}, {"input": "HIP_CHECK(hipMalloc(&counts, n * sizeof(int)));\nHIP_CHECK(hipMemPrefetchAsync(counts, n * sizeof(int), dev, s));", "why": "device memory is not managed: the host cannot touch it", "compiles": true}], "hints": ["Allocate first, then move the pages to the GPU before the kernel needs them.", "hipMallocManaged gives one pointer valid on host and device (flags default to hipMemAttachGlobal). hipMemPrefetchAsync(ptr, bytes, device, stream) migrates the pages ahead of use.", "`HIP_CHECK(hipMallocManaged(&ids, k * sizeof(long)));` then `HIP_CHECK(hipMemPrefetchAsync(ids, k * sizeof(long), gpu, side));` stages k longs. Yours stages n ints on s."], "grading": {"required": ["HIP_CHECK"], "decl_types": {}}},
  {"id": "hip_ama_05", "tier": "amateur", "tags": ["launch", "lds"], "hs": true, "point": "hipLaunchKernelGGL argument order: grid, block, LDS bytes, stream", "near": "cuda_int_08 (`softmax<<<rows, threads, threads * sizeof(float)>>>(x, cols)`) and cuda_exp_04 (stream launch): different kernel, LDS expression and arguments, and the macro form is required. Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_05 0.53; any mapping nearest cuda_exp_05 0.53 (check, key); CudaEngine accepts 0.", "prompt": "Launch pair_sum with hipLaunchKernelGGL: dim3(blocks) blocks of dim3(256) threads, dynamic LDS for two 256-float arrays (2 * 256 * sizeof(float) bytes), on stream s, passing a, b, out and n.", "ctx": {"kind": "fn", "sig": "void _q(const float* a, const float* b, float* out, int n, int blocks, hipStream_t s)", "prelude": "__global__ void pair_sum(const float* a, const float* b, float* out, int n) {}"}, "canonical": "hipLaunchKernelGGL(pair_sum, dim3(blocks), dim3(256), 2 * 256 * sizeof(float), s, a, b, out, n);", "alts": [], "accept": ["hipLaunchKernelGGL(pair_sum, blocks, 256, 2 * 256 * sizeof(float), s, a, b, out, n);", "hipLaunchKernelGGL(pair_sum, dim3(blocks), dim3(256, 1, 1), 2 * 256 * sizeof(float), s, a, b, out, n);"], "reject": [{"input": "hipLaunchKernelGGL(pair_sum, dim3(blocks), dim3(256), s, 2 * 256 * sizeof(float), a, b, out, n);", "why": "LDS bytes and stream swapped", "compiles": false}, {"input": "pair_sum<<<blocks, 256, 2 * 256 * sizeof(float), s>>>(a, b, out, n);", "why": "the same launch, but the prompt asks for the HIP macro (required)", "compiles": true}, {"input": "hipLaunchKernelGGL(pair_sum, dim3(blocks), dim3(256), 2 * 256, s, a, b, out, n);", "why": "512 bytes, not 512 floats", "compiles": true}], "hints": ["The macro's fourth and fifth slots are the LDS bytes and the stream, in that order.", "hipLaunchKernelGGL(k, grid, block, ldsBytes, stream, args...). Dynamic LDS (extern __shared__) is sized in bytes by the launch, so two arrays of 256 floats need 2 * 256 * sizeof(float).", "`hipLaunchKernelGGL(scan, dim3(g), dim3(128), 128 * sizeof(int), side, v, len);` gives scan 128 ints of LDS on side. Yours launches pair_sum."], "grading": {"required": ["hipLaunchKernelGGL"], "decl_types": {}}},
  {"id": "hip_ama_06", "tier": "amateur", "tags": ["wavefronts", "launch"], "hs": true, "point": "wavefronts per block from the runtime warpSize", "near": "cuda_intro_05 (`(n + threads - 1) / threads`): same ceil-division idiom on different operands; the point is the runtime wave width. Not a near-copy. Measured (7.4): plain mapping nearest cuda_intro_05 0.46; any mapping nearest cuda_intro_05 0.46 (check, key); CudaEngine accepts 0.", "prompt": "Inside a kernel, declare int waves: how many wavefronts the block has, rounding up, from blockDim.x and warpSize.", "ctx": {"kind": "fn", "sig": "__global__ void _q(float* out)"}, "canonical": "int waves = (blockDim.x + warpSize - 1) / warpSize;", "alts": [], "accept": ["const int waves = (blockDim.x + warpSize - 1) / warpSize;", "int waves = (warpSize - 1 + blockDim.x) / warpSize;", "int waves = (blockDim.x - 1 + warpSize) / warpSize;"], "reject": [{"input": "int waves = blockDim.x / warpSize;", "why": "rounds down: a partial wave is lost", "compiles": true}, {"input": "int waves = (blockDim.x + 63) / 64;", "why": "hard-coded wave size (policy H20)", "compiles": true}, {"input": "int waves = (blockDim.x + 31) / 32;", "why": "wave32 assumption: twice the count on gfx942", "compiles": true}], "hints": ["Ceiling-divide the block size by the wave width.", "A block of blockDim.x threads runs as ceil(blockDim.x / warpSize) wavefronts: 4 for 256 threads on gfx942, 8 on RDNA. Integer ceiling division adds divisor - 1 first.", "`int tiles = (len + width - 1) / width;` rounds up for tiles of width. Yours divides blockDim.x by warpSize."], "grading": {"required": [], "decl_types": {"waves": {"type": "int", "deduce": "unsigned int prvalue"}}}},
  {"id": "hip_ama_07", "tier": "amateur", "tags": ["memory-management", "streams-events"], "hs": false, "point": "async memset on a stream", "near": "cuda_ama_06 (`cudaMemset(d_grad, 0, n * sizeof(float))`): synchronous and float; this is the stream-ordered async call on unsigned ints. Not a near-copy. Measured (7.4): plain mapping nearest cuda_ama_06 0.62; any mapping nearest cuda_ama_06 0.63 (check, key); CudaEngine accepts 0.", "prompt": "Zero the device histogram d_hist (bins unsigned ints) asynchronously on stream s with hipMemsetAsync, wrapped in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(unsigned int* d_hist, int bins, hipStream_t s)"}, "canonical": "HIP_CHECK(hipMemsetAsync(d_hist, 0, bins * sizeof(unsigned int), s));", "alts": [], "accept": ["HIP_CHECK(hipMemsetAsync(d_hist, 0, sizeof(unsigned int) * bins, s));", "HIP_CHECK(hipMemsetAsync(d_hist, 0, bins * sizeof(unsigned), s));"], "reject": [{"input": "HIP_CHECK(hipMemsetAsync(d_hist, 0, bins, s));", "why": "bins bytes, not bins unsigned ints", "compiles": true}, {"input": "HIP_CHECK(hipMemset(d_hist, 0, bins * sizeof(unsigned int)));", "why": "not ordered on s", "compiles": true}, {"input": "HIP_CHECK(hipMemsetAsync(d_hist, 0, bins * sizeof(unsigned int)));", "why": "the stream defaults to the null stream, not s", "compiles": true}], "hints": ["The async memset takes the same three arguments as hipMemset, plus a stream.", "hipMemsetAsync(ptr, byteValue, bytes, stream) queues the fill on stream, so it runs in order with that stream's kernels and copies. The size is in bytes.", "`HIP_CHECK(hipMemsetAsync(d_flags, 0, k * sizeof(int), side));` clears k ints on side. Yours clears bins unsigned ints on s."], "grading": {"required": ["HIP_CHECK"], "decl_types": {}}},
  {"id": "hip_ama_08", "tier": "amateur", "tags": ["porting", "memory-management"], "hs": true, "point": "HIP_SYMBOL(x) is an identity macro; hipMemcpyToSymbol takes the variable", "near": "cuda_int_04 (`cudaMemcpyToSymbol(conv_w, h_w, 9 * sizeof(float))`): an array upload; this uploads a scalar through its address with HIP_SYMBOL. Different names and size. Not a near-copy. Measured (7.4): plain mapping nearest cuda_int_04 0.72; any mapping nearest cuda_int_04 0.72 (plain, key); CudaEngine accepts 0.", "prompt": "Set the __constant__ float eps from host float h_eps with hipMemcpyToSymbol, naming the symbol through HIP_SYMBOL as hipify writes it (HIP_SYMBOL expands to its argument), wrapped in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(float h_eps)", "prelude": "__constant__ float eps;"}, "canonical": "HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(eps), &h_eps, sizeof(float)));", "alts": [], "accept": ["HIP_CHECK(hipMemcpyToSymbol(eps, &h_eps, sizeof(float)));", "HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(eps), &h_eps, sizeof(float), 0, hipMemcpyHostToDevice));"], "reject": [{"input": "HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(eps), h_eps, sizeof(float)));", "why": "passes the float, not its address", "compiles": false}, {"input": "HIP_CHECK(hipMemcpy(&eps, &h_eps, sizeof(float), hipMemcpyHostToDevice));", "why": "host code's &eps is not the device address of the symbol", "compiles": true}, {"input": "HIP_CHECK(hipMemcpyFromSymbol(&h_eps, HIP_SYMBOL(eps), sizeof(float)));", "why": "copies the wrong way", "compiles": true}], "hints": ["A __constant__ variable is set through the symbol API, not hipMemcpy. The source is a host address.", "hipMemcpyToSymbol(symbol, src, bytes) copies host bytes into a device symbol. HIP_SYMBOL(x) is defined as x; hipify adds it so code also builds on the NVIDIA path.", "`HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(scale), &h_scale, sizeof(double)));` sets a double. Yours sets the float eps from h_eps."], "grading": {"required": ["HIP_CHECK"], "decl_types": {}}},
  {"id": "hip_ama_09", "tier": "amateur", "tags": ["atomics-reductions", "lds"], "hs": true, "point": "HIP has no atomicAdd_block: plain atomicAdd on LDS", "near": "cuda_mas_02 (`if (threadIdx.x == 0) atomicAdd(total, block_count)`): a guarded global counter; this is an LDS histogram increment. Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_03 0.33; any mapping nearest cuda_exp_03 0.33 (check, alt1); CudaEngine accepts 0.", "prompt": "Given __shared__ unsigned int bins[256] and int b (this thread's bin), add 1 to bins[b] atomically. CUDA code often writes atomicAdd_block here; HIP has no _block variants, and atomicAdd on LDS already stays inside the block.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const unsigned char* in)", "pre": "__shared__ unsigned int bins[256];\nint b = in[blockIdx.x * blockDim.x + threadIdx.x];"}, "canonical": "atomicAdd(&bins[b], 1u);", "alts": ["atomicAdd(&bins[b], 1);"], "accept": ["(void)atomicAdd(&bins[b], 1u);", "atomicAdd(&bins[b], 1U);"], "reject": [{"input": "atomicAdd_block(&bins[b], 1u);", "why": "HIP has no _block atomics", "compiles": false, "ev": "HDR amd_hip_atomic.h"}, {"input": "bins[b] += 1;", "why": "a data race between threads with the same bin", "compiles": true}, {"input": "atomicAdd(bins[b], 1u);", "why": "passes the value, not its address", "compiles": false}], "hints": ["Many threads may hit the same bin. Use the atomic add, and pass the bin's address.", "HIP provides atomicAdd and the _system variants but no _block ones. An atomic on __shared__ (LDS) memory is only visible inside the block anyway, so plain atomicAdd is the port.", "`atomicAdd(&counts[k], 2u);` adds 2 to bin k. Yours adds 1 to bins[b]."], "grading": {"required": [], "decl_types": {}}},
  {"id": "hip_ama_10", "tier": "amateur", "tags": ["wavefronts", "lds"], "hs": true, "point": "the first lane of each wavefront is threadIdx.x % warpSize == 0", "near": "none: no CUDA item stores a per-warp result. Measured (7.4): plain mapping nearest cuda_exp_01 0.42; any mapping nearest cuda_exp_01 0.42 (check, key); CudaEngine accepts 0.", "prompt": "After a wavefront reduction, float v holds the wave's sum in the wave's first lane. If threadIdx.x % warpSize == 0, write v to partial[threadIdx.x / warpSize] (partial is a __shared__ array).", "ctx": {"kind": "fn", "sig": "__global__ void _q(float v)", "pre": "__shared__ float partial[32];"}, "canonical": "if (threadIdx.x % warpSize == 0) partial[threadIdx.x / warpSize] = v;", "alts": [], "accept": ["if (threadIdx.x % warpSize == 0) { partial[threadIdx.x / warpSize] = v; }", "if (0 == threadIdx.x % warpSize) partial[threadIdx.x / warpSize] = v;"], "reject": [{"input": "if (threadIdx.x % 32 == 0) partial[threadIdx.x / 32] = v;", "why": "wave32 assumption: on gfx942 lane 32 is mid-wave and holds no sum", "compiles": true}, {"input": "if (threadIdx.x == 0) partial[threadIdx.x / warpSize] = v;", "why": "only wave 0 writes", "compiles": true}, {"input": "partial[threadIdx.x / warpSize] = v;", "why": "every lane writes, most of them a partial value", "compiles": true}], "hints": ["One lane per wavefront writes, into the slot numbered by its wavefront.", "Lane 0 of wave w is the thread with threadIdx.x % warpSize == 0, and w = threadIdx.x / warpSize. Writing 32 instead of warpSize picks the wrong lanes on gfx942.", "`if (threadIdx.x % warpSize == 0) peaks[threadIdx.x / warpSize] = m;` stores each wave's maximum. Yours stores v into partial."], "grading": {"required": [], "decl_types": {}}},
  {"id": "hip_int_01", "tier": "intermediate", "tags": ["lds", "performance"], "hs": true, "point": "gfx942 LDS is 64 KiB per workgroup (65536 bytes)", "near": "cuda_int_01 (`__shared__ float tile[256];`): the same statement shape, but a 256-float tile with no budget; this asks for the whole gfx942 LDS budget. Not a near-copy. Measured (7.4): plain mapping nearest cuda_int_01 0.67; any mapping nearest cuda_int_01 0.67 (plain, key); CudaEngine accepts 0.", "prompt": "On gfx942 a workgroup can use 64 KiB of LDS (__shared__ memory). Inside a kernel, declare __shared__ float lds sized to use all of it.", "ctx": {"kind": "fn", "sig": "__global__ void _q(float* out)"}, "canonical": "__shared__ float lds[16384];", "alts": [], "accept": ["__shared__ float lds[16 * 1024];", "__shared__ float lds[64 * 256];"], "reject": [{"input": "__shared__ float lds[65536];", "why": "64 Ki floats is 256 KiB, four times the gfx942 LDS (detector H-D13). It compiles here, even through device codegen, because the array is never used; any kernel that uses it fails in the backend (h32b)", "compiles": true, "ev": "A.5"}, {"input": "__shared__ float lds[16385];", "why": "one float over 65536 bytes (detector H-D13); compiles here only because the array is unused (h32b fails once it is used)", "compiles": true, "ev": "A.5"}, {"input": "__shared__ float lds[8192];", "why": "half the budget", "compiles": true}], "hints": ["Divide the LDS budget in bytes by the size of a float.", "MI300-series (gfx942) compute units have 64 KiB of LDS, and one workgroup may use all 65536 bytes. A float is 4 bytes. The compiler only checks the limit when it generates code.", "`__shared__ double big[8192];` fills 64 KiB with doubles. Yours fills it with floats, named lds."], "grading": {"required": [], "decl_types": {"lds": {"type": "float[16384]"}}}},
  {"id": "hip_int_02", "tier": "intermediate", "tags": ["lds", "wavefronts"], "hs": true, "point": "static LDS sizes must be constants: size per-wave slots for the smallest wave (32)", "near": "none. Measured (7.4): plain mapping nearest cuda_int_01 0.67; any mapping nearest cuda_int_01 0.71 (check, alt1); CudaEngine accepts 0.", "prompt": "A block of 256 threads keeps one float per wavefront in __shared__ float wave_sums. Size it with a constant that is big enough on wave64 (gfx942) and wave32 (RDNA) GPUs alike.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* in)"}, "canonical": "__shared__ float wave_sums[8];", "alts": ["__shared__ float wave_sums[256 / 32];"], "accept": ["__shared__ float wave_sums[2 * 4];", "__shared__ float wave_sums[4 + 4];"], "reject": [{"input": "__shared__ float wave_sums[4];", "why": "enough for wave64 only: a wave32 block of 256 has 8 waves", "compiles": true}, {"input": "__shared__ float wave_sums[warpSize];", "why": "warpSize is not a constant expression", "compiles": false, "ev": "h03"}, {"input": "__shared__ float wave_sums[256 / warpSize];", "why": "warpSize is not a constant expression", "compiles": false}], "hints": ["An array bound must be known at compile time, so it cannot read warpSize. Which wave width gives the most waves?", "A 256-thread block is 4 wavefronts on gfx942 and 8 on RDNA (wave32). Sizing per-wave slots for the narrowest wave is right on both; warpSize cannot appear in a bound.", "`__shared__ int wave_max[512 / 32];` gives a 512-thread block one slot per wave on any target. Yours is for 256 threads, named wave_sums."], "grading": {"required": [], "decl_types": {"wave_sums": {"type": "float[8]"}}}},
  {"id": "hip_int_03", "tier": "intermediate", "tags": ["warp-intrinsics", "wavefronts", "atomics-reductions"], "hs": true, "point": "wave reduction with the maskless __shfl_down; start at warpSize / 2; default width is warpSize", "near": "cuda_mas_01 (sum, offset from 16, `__shfl_down_sync(0xffffffff, ...)`) and cuda_mas_10 (fmaxf butterfly with __shfl_xor_sync): a minimum, the maskless HIP call and a warpSize start. A first draft (a sum) scored masked similarity 0.89 against cuda_mas_01 and was replaced. Not a near-copy. Measured (7.4): plain mapping nearest cuda_mas_10 0.78; any mapping nearest cuda_mas_10 0.88 (warp32, alt1); CudaEngine accepts 0.", "prompt": "Wavefront minimum of float lo with HIP's maskless shuffle: loop int off from warpSize / 2, halving while off > 0, setting lo = fminf(lo, __shfl_down(lo, off)). Leave the width at its default (warpSize).", "ctx": {"kind": "fn", "sig": "__device__ void _q(float lo)"}, "canonical": "for (int off = warpSize / 2; off > 0; off /= 2) lo = fminf(lo, __shfl_down(lo, off));", "alts": ["for (int off = warpSize / 2; off > 0; off >>= 1) lo = fminf(lo, __shfl_down(lo, off));"], "accept": ["for (int off = warpSize / 2; off > 0; off /= 2) { lo = fminf(lo, __shfl_down(lo, off)); }", "for (int off = warpSize / 2; off > 0; off /= 2) lo = fminf(__shfl_down(lo, off), lo);", "for (int off = warpSize / 2; off > 0; off /= 2) lo = fminf(lo, __shfl_down(lo, off, warpSize));"], "reject": [{"input": "for (int off = 16; off > 0; off /= 2) lo = fminf(lo, __shfl_down(lo, off));", "why": "covers 32 lanes: half a gfx942 wavefront is never compared", "compiles": true}, {"input": "for (int off = warpSize / 2; off > 0; off /= 2) lo = fminf(lo, __shfl_down(lo, off, 32));", "why": "width 32 splits a wave64 into two independent halves", "compiles": true}, {"input": "for (int off = warpSize / 2; off > 0; off /= 2) lo = fmaxf(lo, __shfl_down(lo, off));", "why": "the maximum, not the minimum", "compiles": true}], "hints": ["Halve the distance each step, starting from half a wavefront, and keep the smaller value.", "HIP's native shuffles have no mask: __shfl_down(var, delta, width = warpSize). Starting at warpSize / 2 folds the whole wave on wave64 and wave32; lane 0 ends with the result.", "`for (int s = warpSize / 2; s > 0; s /= 2) hi = fmaxf(hi, __shfl_down(hi, s));` takes the wave maximum. Yours takes the minimum of lo."], "grading": {"required": [], "decl_types": {"off": {"type": "int", "deduce": "int prvalue"}}}},
  {"id": "hip_int_04", "tier": "intermediate", "tags": ["synchronization"], "hs": false, "point": "__syncthreads_count: a barrier that also counts", "near": "none: no CUDA item uses the counting barrier. Measured (7.4): plain mapping nearest cuda_exp_09 0.30; any mapping nearest cuda_exp_09 0.30 (plain, key); CudaEngine accepts 0.", "prompt": "Every thread holds float r, its residual. Declare int negatives: the number of threads in the block with r < 0.0f, using the counting barrier __syncthreads_count.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* res)", "pre": "float r = res[blockIdx.x * blockDim.x + threadIdx.x];"}, "canonical": "int negatives = __syncthreads_count(r < 0.0f);", "alts": [], "accept": ["const int negatives = __syncthreads_count(r < 0.0f);", "int negatives = __syncthreads_count(0.0f > r);", "auto negatives = __syncthreads_count(r < 0.0f);"], "reject": [{"input": "int negatives = __syncthreads_count(r <= 0.0f);", "why": "counts zeros too", "compiles": true}, {"input": "int negatives = __popcll(__ballot(r < 0.0f));", "why": "counts one wavefront, not the block", "compiles": true}, {"input": "int negatives = __syncthreads_count(r);", "why": "counts nonzero residuals, not negative ones", "compiles": true}], "hints": ["One call can both wait for the block and count a condition across it.", "__syncthreads_count(p) is a block barrier that returns, to every thread, how many threads passed a nonzero p. A ballot only sees one wavefront.", "`int done = __syncthreads_count(left == 0);` counts finished threads. Yours counts negative residuals."], "grading": {"required": [], "decl_types": {"negatives": {"type": "int", "deduce": "int prvalue"}}}},
  {"id": "hip_int_05", "tier": "intermediate", "tags": ["lane-masks", "warp-intrinsics"], "hs": true, "point": "*_sync masks must be 64-bit: __activemask() passes, 0xffffffff and -1 fail", "near": "none: no CUDA item uses __any_sync. Measured (7.4): plain mapping nearest cuda_mas_09 0.33; any mapping nearest cuda_mas_09 0.33 (check, key); CudaEngine accepts 0.", "prompt": "Declare int any_bad: nonzero when any active lane of the wavefront has bad != 0, using __any_sync with __activemask() as the mask.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const int* flags)", "pre": "int bad = flags[blockIdx.x * blockDim.x + threadIdx.x];"}, "canonical": "int any_bad = __any_sync(__activemask(), bad != 0);", "alts": [], "accept": ["const int any_bad = __any_sync(__activemask(), bad != 0);", "int any_bad = __any_sync(__activemask(), 0 != bad);", "auto any_bad = __any_sync(__activemask(), bad != 0);"], "reject": [{"input": "int any_bad = __any_sync(0xffffffff, bad != 0);", "why": "32-bit mask: static_assert \"The mask must be a 64-bit integer\" (detector H-D6)", "compiles": false, "ev": "h10"}, {"input": "int any_bad = __any_sync(-1, bad != 0);", "why": "-1 is an int: same static_assert", "compiles": false, "ev": "h11"}, {"input": "int any_bad = __all_sync(__activemask(), bad != 0);", "why": "all, not any", "compiles": true}], "hints": ["A vote across the wave. The mask names the lanes taking part, and HIP wants it 64 bits wide.", "Every HIP *_sync intrinsic static_asserts that its mask is an 8-byte integer, on wave32 targets too. __activemask() returns unsigned long long, so it always fits; 0xffffffff and -1 do not.", "`int all_done = __all_sync(__activemask(), left == 0);` asks whether every lane is done. Yours asks whether any lane is bad."], "grading": {"required": [], "decl_types": {"any_bad": {"type": "int", "deduce": "int prvalue"}}}},
  {"id": "hip_int_06", "tier": "intermediate", "tags": ["hipify", "lane-masks"], "hs": true, "point": "hipify renames calls but keeps 32-bit masks: fix the mask by hand", "near": "cuda_mas_10 uses `__shfl_xor_sync(0xffffffff, m, offset)` inside fmaxf in a loop; this is one statement with the 64-bit mask. Not a near-copy. Measured (7.4): plain mapping nearest cuda_mas_09 0.48; any mapping nearest cuda_mas_09 0.48 (plain, key); CudaEngine accepts 0.", "prompt": "hipify-perl renamed this CUDA line but kept its mask: v += __shfl_xor_sync(0xffffffff, v, bit); which fails HIP's 64-bit mask check. Write the line again with the full 64-lane mask spelled ~0ull.", "ctx": {"kind": "fn", "sig": "__device__ void _q(float v, int bit)"}, "canonical": "v += __shfl_xor_sync(~0ull, v, bit);", "alts": [], "accept": ["v += __shfl_xor_sync(0xffffffffffffffffull, v, bit);", "v = v + __shfl_xor_sync(~0ull, v, bit);", "v += __shfl_xor_sync(~0ULL, v, bit);", "v += __shfl_xor_sync(UINT64_MAX, v, bit);"], "reject": [{"input": "v += __shfl_xor_sync(0xffffffff, v, bit);", "why": "the hipify output: a 32-bit mask (detector H-D6)", "compiles": false, "ev": "h10"}, {"input": "v += __shfl_xor_sync(~0u, v, bit);", "why": "~0u is a 32-bit unsigned int", "compiles": false}, {"input": "v += __shfl_xor_sync(~0, v, bit);", "why": "~0 is an int", "compiles": false}], "hints": ["hipify changes names only. The mask literal is still 32 bits wide.", "HIP masks are 64-bit. ~0ull is all 64 bits set; 0xffffffff, ~0u and ~0 are 32-bit types and trip the header's static_assert. hipify-perl has no rule that widens a mask.", "`m = fmaxf(m, __shfl_xor_sync(~0ull, m, step));` is a fixed max step. Yours adds into v with bit."], "grading": {"required": [], "decl_types": {}}},
  {"id": "hip_int_07", "tier": "intermediate", "tags": ["device-query", "porting"], "hs": true, "point": "cudaDeviceProp is hipDeviceProp_t (gains _t)", "near": "none: the CUDA bank has no device-properties item. Measured (7.4): plain mapping nearest cuda_exp_03 0.56; any mapping nearest cuda_exp_09 0.69 (warp32, alt1); CudaEngine accepts 0.", "prompt": "Given int dev, declare hipDeviceProp_t prop and fill it with hipGetDeviceProperties, wrapped in HIP_CHECK. (CUDA's cudaDeviceProp gains a _t in HIP.)", "ctx": {"kind": "fn", "sig": "void _q(int dev)"}, "canonical": "hipDeviceProp_t prop;\nHIP_CHECK(hipGetDeviceProperties(&prop, dev));", "alts": ["hipDeviceProp_t prop{};\nHIP_CHECK(hipGetDeviceProperties(&prop, dev));"], "accept": ["hipDeviceProp_t prop;\nHIP_CHECK( hipGetDeviceProperties(&prop, dev) );", "hipDeviceProp_t prop; // filled by the runtime\nHIP_CHECK(hipGetDeviceProperties(&prop, dev));"], "reject": [{"input": "cudaDeviceProp prop;\nHIP_CHECK(hipGetDeviceProperties(&prop, dev));", "why": "CUDA type name", "compiles": false, "ev": "h33 (analogue)"}, {"input": "hipDeviceProp prop;\nHIP_CHECK(hipGetDeviceProperties(&prop, dev));", "why": "the HIP type ends in _t", "compiles": false}, {"input": "hipDeviceProp_t prop;\nHIP_CHECK(hipGetDeviceProperties(prop, dev));", "why": "needs the address of prop", "compiles": false}], "hints": ["One struct holds every device property. Its HIP name is not a plain prefix swap.", "cudaDeviceProp becomes hipDeviceProp_t; hipGetDeviceProperties(&prop, dev) fills it (a macro for an ABI-versioned function, which does not change how you call it).", "`hipDeviceProp_t info; HIP_CHECK(hipGetDeviceProperties(&info, 0));` reads device 0. Yours reads dev into prop."], "grading": {"required": ["HIP_CHECK"], "decl_types": {"prop": {"type": "hipDeviceProp_t"}}}},
  {"id": "hip_int_08", "tier": "intermediate", "tags": ["device-query"], "hs": true, "point": "hipDeviceProp_t::gcnArchName is HIP-only (e.g. gfx942:sramecc+:xnack-)", "near": "none. Measured (7.4): plain mapping nearest cuda_mas_06 0.34; any mapping nearest cuda_mas_06 0.34 (check, key); CudaEngine accepts 0.", "prompt": "Given a filled hipDeviceProp_t prop, print the GPU architecture name from the HIP-only field gcnArchName (for example gfx942:sramecc+:xnack-) with std::printf and the format \"%s\\n\".", "ctx": {"kind": "fn", "sig": "void _q(const hipDeviceProp_t& prop)"}, "canonical": "std::printf(\"%s\\n\", prop.gcnArchName);", "alts": [], "accept": ["std::printf( \"%s\\n\", prop.gcnArchName );", "std::printf(\"%s\" \"\\n\", prop.gcnArchName);"], "reject": [{"input": "std::printf(\"%s\\n\", prop.name);", "why": "the marketing name, not the architecture", "compiles": true}, {"input": "std::cout << prop.gcnArchName << '\\n';", "why": "the prompt asks for printf", "compiles": true}, {"input": "std::printf(\"%s\\n\", prop.gcnArchname);", "why": "misspelt field", "compiles": false}], "hints": ["The architecture string is a char array inside the properties struct; %s prints it.", "hipDeviceProp_t has fields CUDA lacks, such as gcnArchName (\"AMD GCN Arch Name. HIP Only.\"): the gfx target plus feature flags. prop.name is the product name.", "`std::printf(\"%d\\n\", prop.multiProcessorCount);` prints the compute-unit count. Yours prints the arch string."], "grading": {"required": [], "decl_types": {}}},
  {"id": "hip_int_09", "tier": "intermediate", "tags": ["warp-intrinsics", "wavefronts"], "hs": true, "point": "the last lane is warpSize - 1 (63 on gfx942), read with the maskless __shfl", "near": "cuda_mas_09 broadcasts from lane 0 with `__shfl_sync(0xffffffff, ...)`; this reads the last lane, which is the HIP point. Not a near-copy. Measured (7.4): plain mapping nearest cuda_mas_09 0.73; any mapping nearest cuda_mas_09 0.80 (warp32, key); CudaEngine accepts 0.", "prompt": "Broadcast the running total of the wavefront's last lane (lane warpSize - 1) to every lane: set float total with HIP's maskless __shfl, leaving the width at its default.", "ctx": {"kind": "fn", "sig": "__device__ void _q(float total)"}, "canonical": "total = __shfl(total, warpSize - 1);", "alts": [], "accept": ["total = __shfl(total, warpSize - 1, warpSize);", "total = __shfl(total, -1 + warpSize);"], "reject": [{"input": "total = __shfl(total, 31);", "why": "lane 31 is mid-wave on gfx942", "compiles": true}, {"input": "total = __shfl(total, 63);", "why": "hard-coded wave size (policy H20); wrong on wave32", "compiles": true}, {"input": "total = __shfl_sync(0xffffffff, total, warpSize - 1);", "why": "32-bit mask", "compiles": false, "ev": "h10"}], "hints": ["Lanes are numbered 0 to warpSize - 1. Read from the last one.", "After an inclusive scan the last lane holds the wave total. On gfx942 that is lane 63, on RDNA lane 31: write warpSize - 1. __shfl(var, src) reads var from lane src.", "`first = __shfl(first, 0);` broadcasts lane 0. Yours broadcasts the last lane's total."], "grading": {"required": [], "decl_types": {}}},
  {"id": "hip_int_10", "tier": "intermediate", "tags": ["error-handling", "porting"], "hs": true, "point": "cudaErrorMemoryAllocation is hipErrorOutOfMemory", "near": "cuda_ama_02 captures a cudaMalloc status; this key adds the error-code comparison under its HIP name and a recovery step. Not a near-copy. Measured (7.4): plain mapping nearest cuda_ama_02 0.49; any mapping nearest cuda_ama_02 0.49 (plain, key); CudaEngine accepts 0.", "prompt": "Try to allocate bytes of device memory into d_big, keeping the status in hipError_t err; if err is HIP's out-of-memory code (CUDA calls it cudaErrorMemoryAllocation), halve bytes.", "ctx": {"kind": "fn", "sig": "void _q(size_t bytes)", "pre": "float* d_big = nullptr;"}, "canonical": "hipError_t err = hipMalloc(&d_big, bytes);\nif (err == hipErrorOutOfMemory) bytes /= 2;", "alts": [], "accept": ["auto err = hipMalloc(&d_big, bytes);\nif (err == hipErrorOutOfMemory) bytes /= 2;", "hipError_t err = hipMalloc(&d_big, bytes);\nif (hipErrorOutOfMemory == err) { bytes /= 2; }", "hipError_t err = hipMalloc(&d_big, bytes);\nif (err == hipErrorOutOfMemory) bytes = bytes / 2;"], "reject": [{"input": "hipError_t err = hipMalloc(&d_big, bytes);\nif (err == cudaErrorMemoryAllocation) bytes /= 2;", "why": "CUDA error name", "compiles": false}, {"input": "hipError_t err = hipMalloc(&d_big, bytes);\nif (err != hipSuccess) bytes /= 2;", "why": "halves on any error, not only out of memory", "compiles": true}, {"input": "hipError_t err = hipMalloc(&d_big, bytes);\nif (err == hipErrorOutOfMemory) bytes *= 2;", "why": "grows the request", "compiles": true}], "hints": ["Compare the status with HIP's out-of-memory code. Its name is not cuda swapped for hip.", "Some error codes are renamed: cudaErrorMemoryAllocation is hipErrorOutOfMemory, cudaErrorInvalidResourceHandle is hipErrorInvalidHandle. Keep the status in a hipError_t so you can test it.", "`if (st == hipErrorInvalidValue) n = 0;` reacts to one specific code. Yours reacts to out of memory by halving bytes."], "grading": {"required": [], "decl_types": {"err": {"type": "hipError_t", "deduce": "hipError_t prvalue"}}}},
  {"id": "hip_exp_01", "tier": "experienced", "tags": ["streams-events", "launch"], "hs": false, "point": "events bracket a stream-ordered macro launch", "near": "cuda_exp_09 (elapsed time) and cuda_exp_04 (stream launch): this records the events around a macro launch; no CUDA key has this shape. Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_04 0.44; any mapping nearest cuda_exp_04 0.44 (warp32, key); CudaEngine accepts 0.", "prompt": "Time a launch on stream s: record event t0 on s; launch gemv with hipLaunchKernelGGL (dim3(rows) blocks of dim3(256), no LDS, on s, passing A, x, y and cols); record t1 on s. Wrap the two records in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(const float* A, const float* x, float* y, int rows, int cols, hipStream_t s, hipEvent_t t0, hipEvent_t t1)", "prelude": "__global__ void gemv(const float* A, const float* x, float* y, int cols) {}"}, "canonical": "HIP_CHECK(hipEventRecord(t0, s));\nhipLaunchKernelGGL(gemv, dim3(rows), dim3(256), 0, s, A, x, y, cols);\nHIP_CHECK(hipEventRecord(t1, s));", "alts": [], "accept": ["HIP_CHECK(hipEventRecord(t0, s));\nhipLaunchKernelGGL(gemv, rows, 256, 0, s, A, x, y, cols);\nHIP_CHECK(hipEventRecord(t1, s));", "HIP_CHECK(hipEventRecord(t0, s));\nhipLaunchKernelGGL(gemv, dim3(rows), dim3(256, 1, 1), 0, s, A, x, y, cols);\nHIP_CHECK(hipEventRecord(t1, s));"], "reject": [{"input": "HIP_CHECK(hipEventRecord(t0));\nhipLaunchKernelGGL(gemv, dim3(rows), dim3(256), 0, s, A, x, y, cols);\nHIP_CHECK(hipEventRecord(t1));", "why": "records on the null stream, not s", "compiles": true}, {"input": "HIP_CHECK(hipEventRecord(t0, s));\nHIP_CHECK(hipEventRecord(t1, s));\nhipLaunchKernelGGL(gemv, dim3(rows), dim3(256), 0, s, A, x, y, cols);", "why": "the interval closes before the launch", "compiles": true}, {"input": "HIP_CHECK(hipEventRecord(t0, s));\nhipLaunchKernelGGL(gemv, dim3(rows), dim3(256), 0, 0, A, x, y, cols);\nHIP_CHECK(hipEventRecord(t1, s));", "why": "the kernel runs on the null stream, outside the interval on s", "compiles": true}], "hints": ["Event, launch, event: all three on the same stream.", "hipEventRecord(e, stream) puts a timestamp into stream order, so two records around a launch on the same stream time that launch. The macro's fifth slot is the stream.", "`HIP_CHECK(hipEventRecord(go, side)); hipLaunchKernelGGL(fill, dim3(g), dim3(64), 0, side, p); HIP_CHECK(hipEventRecord(halt, side));` times fill on side. Yours times gemv on s."], "grading": {"required": ["hipLaunchKernelGGL", "HIP_CHECK"], "decl_types": {}}},
  {"id": "hip_exp_02", "tier": "experienced", "tags": ["error-handling"], "hs": false, "point": "hipPeekAtLastError reads without clearing (hipGetLastError clears)", "near": "cuda_ama_05 captures cudaGetLastError and prints it; this is the non-clearing call with no print. Not a near-copy. Measured (7.4): plain mapping nearest cuda_intro_06 0.33; any mapping nearest cuda_intro_06 0.33 (check, key); CudaEngine accepts 0.", "prompt": "A later handler must still see any launch error. Read the current error into hipError_t err without clearing it.", "ctx": {"kind": "fn", "sig": "void _q(float* x, int n)", "pre": "scale<<<(n + 255) / 256, 256>>>(x, 2.0f, n);", "prelude": "__global__ void scale(float* x, float a, int n) {}"}, "canonical": "hipError_t err = hipPeekAtLastError();", "alts": [], "accept": ["auto err = hipPeekAtLastError();", "const hipError_t err = hipPeekAtLastError();", "hipError_t err{hipPeekAtLastError()};"], "reject": [{"input": "hipError_t err = hipGetLastError();", "why": "resets the error to hipSuccess, so the later handler sees nothing", "compiles": true}, {"input": "hipError_t err = hipPeekAtLastError;", "why": "names the function instead of calling it", "compiles": false}, {"input": "int err = hipPeekAtLastError();", "why": "the prompt asks for hipError_t", "compiles": true}], "hints": ["There are two ways to read the last error. Only one leaves it in place.", "hipGetLastError returns the last error and resets it to hipSuccess; hipPeekAtLastError returns it unchanged (\"does not reset the saved error code\"). Since ROCm 7.0 both report the last real error in this thread.", "`hipError_t seen = hipGetLastError();` reads and clears. Yours must read and keep."], "grading": {"required": [], "decl_types": {"err": {"type": "hipError_t", "deduce": "hipError_t prvalue"}}}},
  {"id": "hip_exp_03", "tier": "experienced", "tags": ["lane-masks"], "hs": true, "point": "a lane bit needs a 64-bit 1: 1ull << lane (lanes reach 63)", "near": "none. Measured (7.4): plain mapping nearest cuda_exp_02 0.24; any mapping nearest cuda_exp_02 0.24 (plain, key); CudaEngine accepts 0.", "prompt": "Given int lane (0 to warpSize - 1), declare unsigned long long my_bit, this lane's bit in a lane mask. On gfx942 lane goes up to 63, so the 1 must be 64-bit.", "ctx": {"kind": "fn", "sig": "__global__ void _q(int* out)", "pre": "int lane = threadIdx.x % warpSize;"}, "canonical": "unsigned long long my_bit = 1ull << lane;", "alts": [], "accept": ["const unsigned long long my_bit = 1ull << lane;", "auto my_bit = 1ull << lane;", "unsigned long long my_bit = 1ULL << lane;"], "reject": [{"input": "unsigned long long my_bit = 1u << lane;", "why": "a 32-bit 1 shifted by 32 or more is undefined (detector H-D8)", "compiles": true}, {"input": "unsigned long long my_bit = 1 << lane;", "why": "an int 1: same problem, plus the sign bit at lane 31 (detector H-D8)", "compiles": true}, {"input": "unsigned my_bit = 1ull << lane;", "why": "truncates the mask to 32 bits", "compiles": false, "ev": "h13s (analogue)"}], "hints": ["The shift happens in the type of the 1, before it is stored.", "A shift by at least the width of the promoted left operand is undefined ([expr.shift]). 1 and 1u are 32 bits, and gfx942 lanes reach 63, so the 1 must be unsigned long long.", "`unsigned long long below = (1ull << lane) - 1;` is the mask of lower lanes. Yours is the lane's own bit, named my_bit."], "grading": {"required": [], "decl_types": {"my_bit": {"type": "unsigned long long", "deduce": "unsigned long long prvalue"}}}},
  {"id": "hip_exp_04", "tier": "experienced", "tags": ["lane-masks", "warp-intrinsics"], "hs": true, "point": "__lanemask_lt() is 64-bit; rank = __popcll(active & __lanemask_lt())", "near": "none. Measured (7.4): plain mapping nearest cuda_intro_06 0.28; any mapping nearest cuda_intro_06 0.28 (plain, key); CudaEngine accepts 0.", "prompt": "Given unsigned long long active (the active-lane mask), declare int rank: how many active lanes sit below this one, from active, __lanemask_lt() and __popcll.", "ctx": {"kind": "fn", "sig": "__global__ void _q(int* out)", "pre": "unsigned long long active = __activemask();"}, "canonical": "int rank = __popcll(active & __lanemask_lt());", "alts": [], "accept": ["int rank = __popcll(__lanemask_lt() & active);", "const int rank = __popcll(active & __lanemask_lt());"], "reject": [{"input": "int rank = __popc(active & __lanemask_lt());", "why": "__popc drops lanes 32-63", "compiles": false, "ev": "h13s"}, {"input": "int rank = __popcll(active & __lanemask_gt());", "why": "counts the lanes above", "compiles": true}, {"input": "int rank = __popcll(active);", "why": "counts every active lane", "compiles": true}, {"input": "auto rank = __popcll(active & __lanemask_lt());", "why": "__popcll returns unsigned int, so auto does not make rank an int (D14)", "compiles": true, "ev": "A.2 static_assert"}], "hints": ["Mask off the lanes at or above this one, then count what is left.", "__lanemask_lt() has a bit for each lane below the caller (64-bit, like every HIP lane mask). AND it with the active mask and count with __popcll to get a dense rank among active lanes.", "`int above = __popcll(active & __lanemask_gt());` counts active lanes above. Yours counts the ones below."], "grading": {"required": [], "decl_types": {"rank": {"type": "int", "deduce": "unsigned int prvalue"}}}},
  {"id": "hip_exp_05", "tier": "experienced", "tags": ["lane-masks", "warp-intrinsics"], "hs": true, "point": "__ffsll finds the lowest set bit of a 64-bit mask (1-based)", "near": "none. Measured (7.4): plain mapping nearest cuda_intro_05 0.38; any mapping nearest cuda_intro_05 0.38 (check, key); CudaEngine accepts 0.", "prompt": "Given unsigned long long active, declare int leader: the lowest active lane. __ffsll returns a 1-based bit position (0 when no bit is set).", "ctx": {"kind": "fn", "sig": "__global__ void _q(int* out)", "pre": "unsigned long long active = __activemask();"}, "canonical": "int leader = __ffsll(active) - 1;", "alts": [], "accept": ["const int leader = __ffsll(active) - 1;", "int leader = -1 + __ffsll(active);", "auto leader = __ffsll(active) - 1;"], "reject": [{"input": "int leader = __ffsll(active);", "why": "1-based: one past the lane", "compiles": true}, {"input": "int leader = __ffs(active) - 1;", "why": "__ffs takes 32 bits", "compiles": false, "ev": "h13s (analogue)"}, {"input": "int leader = __popcll(active) - 1;", "why": "the count of active lanes, not the lowest one", "compiles": true}], "hints": ["\"Find first set\" gives the position of the lowest 1 bit, counting from 1.", "__ffsll(x) returns 1 + the index of the least significant set bit of a 64-bit value, or 0 for 0. The 32-bit __ffs would see only lanes 0-31.", "`int top = 63 - __clzll(active);` is the highest active lane. Yours is the lowest."], "grading": {"required": [], "decl_types": {"leader": {"type": "int", "deduce": "int prvalue"}}}},
  {"id": "hip_exp_06", "tier": "experienced", "tags": ["streams-events"], "hs": false, "point": "a non-blocking stream does not synchronize with the null stream", "near": "cuda_exp_03 (`cudaStream_t s; cudaStreamCreate(&s);`): the declaration matches modulo prefix, the call and flag differ. Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_03 0.56; any mapping nearest cuda_exp_03 0.64 (plain, alt1); CudaEngine accepts 0.", "prompt": "Declare hipStream_t s and create it as a non-blocking stream (one that does not synchronize with the null stream) with hipStreamCreateWithFlags, wrapped in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q()"}, "canonical": "hipStream_t s;\nHIP_CHECK(hipStreamCreateWithFlags(&s, hipStreamNonBlocking));", "alts": ["hipStream_t s{};\nHIP_CHECK(hipStreamCreateWithFlags(&s, hipStreamNonBlocking));", "hipStream_t s = nullptr;\nHIP_CHECK(hipStreamCreateWithFlags(&s, hipStreamNonBlocking));"], "accept": ["hipStream_t s;\nHIP_CHECK( hipStreamCreateWithFlags(&s, hipStreamNonBlocking) );", "hipStream_t s;\nHIP_CHECK(hipStreamCreateWithFlags(&s, hipStreamNonBlocking)); // independent of stream 0"], "reject": [{"input": "hipStream_t s;\nHIP_CHECK(hipStreamCreate(&s));", "why": "a blocking stream", "compiles": true}, {"input": "hipStream_t s;\nHIP_CHECK(hipStreamCreateWithFlags(&s, hipStreamDefault));", "why": "the default (blocking) flag", "compiles": true}, {"input": "hipStream_t s;\nHIP_CHECK(hipStreamCreateWithFlags(s, hipStreamNonBlocking));", "why": "needs the address of s", "compiles": false}], "hints": ["Streams can be created with flags. One flag stops the stream waiting on the null stream.", "hipStreamCreateWithFlags(&s, hipStreamNonBlocking) creates a stream whose work does not serialize with the null stream (stream 0). hipStreamCreate makes a blocking one.", "`hipStream_t io; HIP_CHECK(hipStreamCreateWithPriority(&io, hipStreamNonBlocking, -1));` also sets a priority. Yours only sets the flag on s."], "grading": {"required": ["HIP_CHECK"], "decl_types": {"s": {"type": "hipStream_t"}}}},
  {"id": "hip_exp_07", "tier": "experienced", "tags": ["memory-management", "performance"], "hs": false, "point": "pitched 2-D allocation: width in bytes, height in rows", "near": "none: the CUDA bank has no pitched allocation. Measured (7.4): plain mapping nearest cuda_exp_05 0.71; any mapping nearest cuda_exp_05 0.71 (plain, key); CudaEngine accepts 0.", "prompt": "Allocate a pitched w x h float image: given float* d_img and size_t pitch (declared), call hipMallocPitch with the row width in bytes and h rows, wrapped in HIP_CHECK.", "ctx": {"kind": "fn", "sig": "void _q(int w, int h)", "pre": "float* d_img = nullptr;\nsize_t pitch = 0;"}, "canonical": "HIP_CHECK(hipMallocPitch(&d_img, &pitch, w * sizeof(float), h));", "alts": [], "accept": ["HIP_CHECK(hipMallocPitch(&d_img, &pitch, sizeof(float) * w, h));", "HIP_CHECK(hipMallocPitch((void**)&d_img, &pitch, w * sizeof(float), h));"], "reject": [{"input": "HIP_CHECK(hipMallocPitch(&d_img, &pitch, w, h));", "why": "width must be in bytes", "compiles": true}, {"input": "HIP_CHECK(hipMallocPitch(&d_img, pitch, w * sizeof(float), h));", "why": "needs the address of pitch", "compiles": false}, {"input": "HIP_CHECK(hipMallocPitch(&d_img, &pitch, h * sizeof(float), w));", "why": "rows and columns swapped", "compiles": true}], "hints": ["A pitched allocation pads each row. You give the row width in bytes and the number of rows.", "hipMallocPitch(&ptr, &pitch, widthBytes, height) allocates height rows, each padded to pitch bytes for aligned access, and returns the pitch. Index rows by pitch, not by w.", "`HIP_CHECK(hipMallocPitch(&d_grid, &stride, cols * sizeof(double), rows));` pitches a double grid. Yours pitches a float image of w by h."], "grading": {"required": ["HIP_CHECK"], "decl_types": {}}},
  {"id": "hip_exp_08", "tier": "experienced", "tags": ["lane-masks", "warp-intrinsics"], "hs": true, "point": "__ballot_sync returns 64 bits and needs a 64-bit mask", "near": "none. Measured (7.4): plain mapping nearest cuda_mas_09 0.43; any mapping nearest cuda_mas_09 0.43 (warp32, key); CudaEngine accepts 0.", "prompt": "Declare unsigned long long hot: the lanes of the full wavefront whose temp > limit, from __ballot_sync with the 64-bit full mask ~0ull.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* t, float limit)", "pre": "float temp = t[blockIdx.x * blockDim.x + threadIdx.x];"}, "canonical": "unsigned long long hot = __ballot_sync(~0ull, temp > limit);", "alts": [], "accept": ["auto hot = __ballot_sync(~0ull, temp > limit);", "unsigned long long hot = __ballot_sync(0xffffffffffffffffull, limit < temp);", "const unsigned long long hot = __ballot_sync(~0ULL, temp > limit);"], "reject": [{"input": "unsigned hot = __ballot_sync(~0ull, temp > limit);", "why": "truncates the ballot to 32 bits (detector H-D7)", "compiles": false, "ev": "h13s"}, {"input": "unsigned long long hot = __ballot_sync(0xffffffff, temp > limit);", "why": "32-bit mask (detector H-D6)", "compiles": false, "ev": "h10"}, {"input": "unsigned long long hot = __ballot_sync(~0ull, temp >= limit);", "why": "includes temp == limit", "compiles": true}], "hints": ["Both the mask you pass and the ballot you get back are 64 bits wide.", "__ballot_sync(mask, p) returns an unsigned long long with a bit per lane where p holds. The mask must be an 8-byte integer; ~0ull names all 64 lanes.", "`unsigned long long cold = __ballot_sync(~0ull, temp < floor_t);` collects cold lanes. Yours collects lanes above limit."], "grading": {"required": [], "decl_types": {"hot": {"type": "unsigned long long", "deduce": "unsigned long long prvalue"}}}},
  {"id": "hip_exp_09", "tier": "experienced", "tags": ["warp-intrinsics", "wavefronts"], "hs": true, "point": "butterfly all-reduce with the 64-bit mask and a warpSize / 2 start", "near": "cuda_mas_10 (float fmaxf butterfly from 16 with 0xffffffff): this is an integer OR with the start and mask HIP needs; operator, type, start and mask all differ. Not a near-copy. Measured (7.4): plain mapping nearest cuda_mas_01 0.75; any mapping nearest cuda_mas_01 0.86 (warp32, alt1); CudaEngine accepts 0.", "prompt": "Every lane needs the OR of unsigned int flags across the wavefront: loop int off from warpSize / 2, halving while off > 0, OR-ing __shfl_xor_sync(~0ull, flags, off) into flags.", "ctx": {"kind": "fn", "sig": "__device__ void _q(unsigned int flags)"}, "canonical": "for (int off = warpSize / 2; off > 0; off /= 2) flags |= __shfl_xor_sync(~0ull, flags, off);", "alts": ["for (int off = warpSize / 2; off > 0; off >>= 1) flags |= __shfl_xor_sync(~0ull, flags, off);"], "accept": ["for (int off = warpSize / 2; off > 0; off /= 2) { flags |= __shfl_xor_sync(~0ull, flags, off); }", "for (int off = warpSize / 2; off > 0; off /= 2) flags = flags | __shfl_xor_sync(~0ull, flags, off);", "for (int off = warpSize / 2; off > 0; off /= 2) flags = __shfl_xor_sync(~0ull, flags, off) | flags;"], "reject": [{"input": "for (int off = 16; off > 0; off /= 2) flags |= __shfl_xor_sync(~0ull, flags, off);", "why": "combines within 32-lane halves only", "compiles": true}, {"input": "for (int off = warpSize / 2; off > 0; off /= 2) flags |= __shfl_xor_sync(0xffffffff, flags, off);", "why": "32-bit mask", "compiles": false, "ev": "h10"}, {"input": "for (int off = warpSize / 2; off > 0; off /= 2) flags |= __shfl_down_sync(~0ull, flags, off);", "why": "a down-shuffle leaves the result in lane 0 only", "compiles": true}], "hints": ["XOR pairs lanes symmetrically, so every lane ends with the full result.", "In a butterfly each step exchanges with lane ^ off, so after log2(warpSize) steps all lanes agree. Start at warpSize / 2 and pass ~0ull: a HIP mask is 64-bit.", "`for (int s = warpSize / 2; s > 0; s /= 2) lo = min(lo, __shfl_xor_sync(~0ull, lo, s));` all-reduces a minimum. Yours ORs flags."], "grading": {"required": [], "decl_types": {"off": {"type": "int", "deduce": "int prvalue"}}}},
  {"id": "hip_exp_10", "tier": "experienced", "tags": ["device-query", "wavefronts"], "hs": true, "point": "host code reads the wave size from hipDeviceProp_t::warpSize", "near": "cuda_intro_05 (ceil division of n by threads): same idiom, different operands; the point is the host-side wave size. Not a near-copy. Measured (7.4): plain mapping nearest cuda_intro_05 0.71; any mapping nearest cuda_intro_05 0.71 (check, key); CudaEngine accepts 0.", "prompt": "Host code sizing work in wavefronts: given a filled hipDeviceProp_t prop and int threads, declare int waves = threads / prop.warpSize rounded up. (Host code reads the wave size from prop; warpSize is device-only.)", "ctx": {"kind": "fn", "sig": "void _q(const hipDeviceProp_t& prop, int threads)"}, "canonical": "int waves = (threads + prop.warpSize - 1) / prop.warpSize;", "alts": [], "accept": ["const int waves = (threads + prop.warpSize - 1) / prop.warpSize;", "int waves = (prop.warpSize - 1 + threads) / prop.warpSize;"], "reject": [{"input": "int waves = (threads + warpSize - 1) / warpSize;", "why": "warpSize in host code: passes -fsyntax-only, fails host codegen and detector H-D11", "compiles": false, "ev": "A.5, h04c", "fails_in": "host"}, {"input": "int waves = threads / prop.warpSize;", "why": "rounds down", "compiles": true}, {"input": "int waves = (threads + 63) / 64;", "why": "hard-coded wave size (policy H20)", "compiles": true}], "hints": ["Same ceiling division as on the device, but the wave width comes from the properties struct.", "warpSize exists only in device code; on the host it fails at code generation. hipDeviceProp_t::warpSize (or hipDeviceAttributeWarpSize) gives 64 on gfx942.", "`int groups = (items + prop.maxThreadsPerBlock - 1) / prop.maxThreadsPerBlock;` rounds up by block size. Yours rounds threads up by the wave size."], "grading": {"required": [], "decl_types": {"waves": {"type": "int", "deduce": "int prvalue"}}}},
  {"id": "hip_mas_01", "tier": "master", "tags": ["atomics-reductions", "lane-masks"], "hs": true, "point": "wave-aggregated atomic: one atomicAdd per wave, then broadcast the base", "near": "cuda_mas_02 (`if (threadIdx.x == 0) atomicAdd(total, block_count)`): different guard, the return value is used and broadcast. Not a near-copy. Measured (7.4): plain mapping nearest cuda_mas_10 0.47; any mapping nearest cuda_mas_02 0.48 (check, key); CudaEngine accepts 0.", "prompt": "Wave-aggregated append. Given unsigned long long active, int rank (active lanes below this one), int leader (lowest active lane), int* counter and int base = 0: the lane with rank 0 adds __popcll(active) to *counter with atomicAdd and keeps the old value in base; then every lane reads base from lane leader with __shfl.", "ctx": {"kind": "fn", "sig": "__device__ void _q(int* counter, unsigned long long active, int rank, int leader)", "pre": "int base = 0;"}, "canonical": "if (rank == 0) base = atomicAdd(counter, __popcll(active));\nbase = __shfl(base, leader);", "alts": [], "accept": ["if (rank == 0) { base = atomicAdd(counter, __popcll(active)); }\nbase = __shfl(base, leader);", "if (0 == rank) base = atomicAdd(counter, __popcll(active));\nbase = __shfl(base, leader, warpSize);"], "reject": [{"input": "if (rank == 0) base = atomicAdd(counter, __popc(active));\nbase = __shfl(base, leader);", "why": "__popc drops lanes 32-63", "compiles": false, "ev": "h13s"}, {"input": "if (rank == 0) base = atomicAdd(counter, __popcll(active));\nbase = __shfl(base, 0);", "why": "lane 0 may be inactive; the leader holds base", "compiles": true}, {"input": "if (rank == 0) base = atomicAdd(counter, __popcll(active));", "why": "only the leader learns base", "compiles": true}], "hints": ["One lane reserves room for the whole wave, then shares where the room starts.", "Instead of one atomic per lane, the leader adds the active count once and gets the old value back. __shfl(base, leader) copies it to every lane, which then writes at base + rank.", "`if (rank == 0) start = atomicAdd(tail, __popcll(active) * 2); start = __shfl(start, leader);` reserves two slots per lane. Yours reserves one into base."], "grading": {"required": [], "decl_types": {}}},
  {"id": "hip_mas_02", "tier": "master", "tags": ["launch", "hipify"], "hs": true, "point": "a template kernel with a comma breaks the macro: HIP_KERNEL_NAME (or parentheses)", "near": "none: the CUDA bank launches no template kernel. Measured (7.4): plain mapping nearest cuda_exp_04 0.26; any mapping nearest cuda_exp_04 0.26 (plain, key); CudaEngine accepts 0.", "prompt": "Launch the template kernel fill<float, 4> with hipLaunchKernelGGL (dim3(blocks) blocks of dim3(256), no LDS, the default stream, passing out). The comma in the template arguments would split the macro's arguments, so wrap the kernel in HIP_KERNEL_NAME, as hipify does.", "ctx": {"kind": "fn", "sig": "void _q(float* out, int blocks)", "prelude": "template <typename T, int N> __global__ void fill(T* p) { p[threadIdx.x] = T(N); }"}, "canonical": "hipLaunchKernelGGL(HIP_KERNEL_NAME(fill<float, 4>), dim3(blocks), dim3(256), 0, 0, out);", "alts": [], "accept": ["hipLaunchKernelGGL((fill<float, 4>), dim3(blocks), dim3(256), 0, 0, out);", "hipLaunchKernelGGL(HIP_KERNEL_NAME(fill<float, 4>), blocks, 256, 0, 0, out);"], "reject": [{"input": "hipLaunchKernelGGL(fill<float, 4>, dim3(blocks), dim3(256), 0, 0, out);", "why": "the comma splits fill<float, 4> into two macro arguments (detector H-D5)", "compiles": false, "ev": "h20"}, {"input": "hipLaunchKernelGGL(HIP_KERNEL_NAME(fill<float, 4>), dim3(blocks), dim3(256), out);", "why": "LDS and stream slots missing", "compiles": false, "ev": "h36"}, {"input": "fill<float, 4><<<blocks, 256>>>(out);", "why": "the same launch, but the prompt asks for the HIP macro (required)", "compiles": true}], "hints": ["A preprocessor macro splits its arguments at every top-level comma, including the one inside <...>.", "HIP_KERNEL_NAME(...) expands to its arguments, so hipLaunchKernelGGL sees fill<float, 4> as one argument. hipify-perl adds it to templated kernels when it writes the macro form.", "`hipLaunchKernelGGL(HIP_KERNEL_NAME(scale<double, 2>), dim3(g), dim3(64), 0, 0, p);` launches another template. Yours launches fill<float, 4> with blocks of 256."], "grading": {"required": ["hipLaunchKernelGGL"], "decl_types": {}}},
  {"id": "hip_mas_03", "tier": "master", "tags": ["cooperative-groups", "wavefronts"], "hs": true, "point": "cg::tiled_partition<64> is exactly one gfx942 wavefront", "near": "none: the CUDA bank has no cooperative-groups item. Measured (7.4): plain mapping nearest cuda_mas_05 0.44; any mapping nearest cuda_mas_05 0.44 (plain, key); CudaEngine accepts 0.", "prompt": "With cooperative groups (namespace cg), declare cg::thread_block_tile<64> wave as a 64-thread tile of this block (cg::this_thread_block()) made with cg::tiled_partition<64>. On gfx942 that tile is exactly one wavefront.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* in, float* out)", "prelude": "#include <hip/hip_cooperative_groups.h>\nnamespace cg = cooperative_groups;"}, "canonical": "cg::thread_block_tile<64> wave = cg::tiled_partition<64>(cg::this_thread_block());", "alts": [], "accept": ["cg::thread_block_tile<64> wave(cg::tiled_partition<64>(cg::this_thread_block()));", "cg::thread_block_tile<64> wave{cg::tiled_partition<64>(cg::this_thread_block())};"], "reject": [{"input": "cg::thread_block_tile<32> wave = cg::tiled_partition<32>(cg::this_thread_block());", "why": "half a gfx942 wavefront", "compiles": true}, {"input": "cg::thread_block_tile<warpSize> wave = cg::tiled_partition<warpSize>(cg::this_thread_block());", "why": "a template argument must be a constant", "compiles": false}, {"input": "cg::thread_group wave = cg::tiled_partition(cg::this_thread_block(), 64);", "why": "a run-time tile: a different type with no shfl members", "compiles": true}], "hints": ["A compile-time tile size goes in the template argument, and the tile is cut from the block.", "cg::tiled_partition<N>(parent) returns a thread_block_tile<N> whose shfl, ballot and sync members act on N threads. With N = 64 on gfx942 that is one whole wavefront.", "`cg::thread_block_tile<16> quad = cg::tiled_partition<16>(cg::this_thread_block());` makes 16-thread tiles. Yours makes the 64-thread tile named wave."], "grading": {"required": [], "init": {"wave": "copy"}, "decl_types": {"wave": {"type": "cg::thread_block_tile<64>"}}}},
  {"id": "hip_mas_04", "tier": "master", "tags": ["cooperative-groups", "warp-intrinsics"], "hs": false, "point": "tile shuffles: wave.shfl_down over wave.size()", "near": "cuda_mas_01 has the same halving-loop skeleton but a different call and start; no CUDA key uses cooperative groups. Not a near-copy. Measured (7.4): plain mapping nearest cuda_mas_01 0.67; any mapping nearest cuda_mas_01 0.68 (plain, alt1); CudaEngine accepts 0.", "prompt": "Given the 64-lane tile wave (cg::thread_block_tile<64>) and float v, sum v across the tile: loop int off from wave.size() / 2, halving while off > 0, adding wave.shfl_down(v, off) to v.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* in, float* out)", "prelude": "#include <hip/hip_cooperative_groups.h>\nnamespace cg = cooperative_groups;", "pre": "cg::thread_block_tile<64> wave = cg::tiled_partition<64>(cg::this_thread_block());\nfloat v = in[blockIdx.x * blockDim.x + threadIdx.x];"}, "canonical": "for (int off = wave.size() / 2; off > 0; off /= 2) v += wave.shfl_down(v, off);", "alts": ["for (int off = wave.size() / 2; off > 0; off >>= 1) v += wave.shfl_down(v, off);"], "accept": ["for (int off = wave.size() / 2; off > 0; off /= 2) { v += wave.shfl_down(v, off); }", "for (int off = wave.size() / 2; off > 0; off /= 2) v = v + wave.shfl_down(v, off);"], "reject": [{"input": "for (int off = 16; off > 0; off /= 2) v += wave.shfl_down(v, off);", "why": "sums 32 of the 64 lanes", "compiles": true}, {"input": "for (int off = wave.size() / 2; off > 0; off /= 2) v += __shfl_down_sync(0xffffffff, v, off);", "why": "32-bit mask", "compiles": false, "ev": "h10"}, {"input": "for (int off = wave.size(); off > 0; off /= 2) v += wave.shfl_down(v, off);", "why": "the first step reads past the tile", "compiles": true}], "hints": ["The tile knows its own size and has its own shuffle members.", "thread_block_tile<N>::shfl_down(v, d) shuffles within the tile, with no mask to get wrong, and size() returns N. Halving from size() / 2 reduces the tile into its first lane.", "`for (int s = quad.size() / 2; s > 0; s /= 2) m = fmaxf(m, quad.shfl_xor(m, s));` all-reduces a max over a 16-tile. Yours sums v over wave."], "grading": {"required": [], "decl_types": {"off": {"type": "int", "deduce": "unsigned int prvalue"}}}},
  {"id": "hip_mas_05", "tier": "master", "tags": ["atomics-reductions", "performance"], "hs": true, "point": "unsafeAtomicAdd forces AMD's fast float atomic (atomicAdd follows -mno-unsafe-fp-atomics)", "near": "cuda_mas_02 (atomicAdd of an int count): a different (AMD-only) function on floats. Not a near-copy. Measured (7.4): plain mapping nearest cuda_int_04 0.52; any mapping nearest cuda_int_04 0.52 (check, key); CudaEngine accepts 0.", "prompt": "Accumulate float g into *grad_sum with AMD's fast floating-point atomic, unsafeAtomicAdd. (atomicAdd on float follows the compiler default, -mno-unsafe-fp-atomics; the fast path may round differently.) Only threads with i < n add.", "ctx": {"kind": "fn", "sig": "__global__ void _q(float* grad_sum, const float* g_in, int n)", "pre": "int i = blockIdx.x * blockDim.x + threadIdx.x;\nfloat g = i < n ? g_in[i] : 0.0f;"}, "canonical": "if (i < n) unsafeAtomicAdd(grad_sum, g);", "alts": [], "accept": ["if (i < n) { unsafeAtomicAdd(grad_sum, g); }", "if (n > i) unsafeAtomicAdd(grad_sum, g);", "if (i < n) unsafeAtomicAdd(&grad_sum[0], g);"], "reject": [{"input": "if (i < n) atomicAdd(grad_sum, g);", "why": "the prompt asks for the fast path", "compiles": true}, {"input": "if (i < n) *grad_sum += g;", "why": "a data race", "compiles": true}, {"input": "if (i < n) unsafeAtomicAdd(*grad_sum, g);", "why": "passes the value, not the address", "compiles": false}], "hints": ["Same shape as atomicAdd, but the AMD function that always takes the hardware float path.", "HIP builds with -mno-unsafe-fp-atomics by default. unsafeAtomicAdd(addr, v) forces the fast hardware float atomic and safeAtomicAdd forces the safe one, whatever the flag says.", "`if (j < m) unsafeAtomicAdd(loss, l);` accumulates a loss. Yours accumulates g into grad_sum when i < n."], "grading": {"required": [], "decl_types": {}}},
  {"id": "hip_mas_06", "tier": "master", "tags": ["lane-masks", "warp-intrinsics"], "hs": true, "point": "__match_any_sync returns a 64-bit mask of lanes with the same value", "near": "none. Measured (7.4): plain mapping nearest cuda_intro_06 0.32; any mapping nearest cuda_intro_06 0.32 (check, key); CudaEngine accepts 0.", "prompt": "Group lanes by bucket: declare unsigned long long peers, the mask of active lanes whose int bucket equals this lane's, with __match_any_sync and __activemask().", "ctx": {"kind": "fn", "sig": "__global__ void _q(const int* keys)", "pre": "int bucket = keys[blockIdx.x * blockDim.x + threadIdx.x];"}, "canonical": "unsigned long long peers = __match_any_sync(__activemask(), bucket);", "alts": [], "accept": ["auto peers = __match_any_sync(__activemask(), bucket);", "const unsigned long long peers = __match_any_sync(__activemask(), bucket);"], "reject": [{"input": "unsigned peers = __match_any_sync(__activemask(), bucket);", "why": "truncates the 64-bit mask", "compiles": false, "ev": "h13s (analogue)"}, {"input": "unsigned long long peers = __match_any_sync(0xffffffff, bucket);", "why": "32-bit mask", "compiles": false, "ev": "h10"}, {"input": "unsigned long long peers = __ballot(bucket != 0);", "why": "lanes with any nonzero bucket, not lanes with my bucket", "compiles": true}], "hints": ["One intrinsic compares a value across lanes and returns who matches you.", "__match_any_sync(mask, v) returns, to each lane, the 64-bit mask of lanes in mask whose v equals its own. Lanes with the same bucket can then elect a leader and do one atomic.", "`unsigned long long same_row = __match_any_sync(__activemask(), row);` groups by row. Yours groups by bucket into peers."], "grading": {"required": [], "decl_types": {"peers": {"type": "unsigned long long", "deduce": "unsigned long long prvalue"}}}},
  {"id": "hip_mas_07", "tier": "master", "tags": ["warp-intrinsics", "atomics-reductions"], "hs": true, "point": "__reduce_add_sync with a 64-bit mask", "near": "none. Measured (7.4): plain mapping nearest cuda_mas_09 0.50; any mapping nearest cuda_mas_09 0.50 (plain, key); CudaEngine accepts 0.", "prompt": "Sum unsigned int hits over the full wavefront in one call: declare unsigned int total with __reduce_add_sync and the 64-bit full mask ~0ull.", "ctx": {"kind": "fn", "sig": "__global__ void _q(const unsigned int* h)", "pre": "unsigned int hits = h[blockIdx.x * blockDim.x + threadIdx.x];"}, "canonical": "unsigned int total = __reduce_add_sync(~0ull, hits);", "alts": [], "accept": ["unsigned total = __reduce_add_sync(~0ull, hits);", "auto total = __reduce_add_sync(~0ull, hits);", "unsigned int total = __reduce_add_sync(0xffffffffffffffffull, hits);"], "reject": [{"input": "unsigned int total = __reduce_add_sync(0xffffffff, hits);", "why": "32-bit mask", "compiles": false, "ev": "h10"}, {"input": "unsigned int total = __reduce_max_sync(~0ull, hits);", "why": "the maximum, not the sum", "compiles": true}, {"input": "unsigned int total = __reduce_add_sync(~0ull, hits) / warpSize;", "why": "the average, not the sum", "compiles": true}], "hints": ["There is a single intrinsic that adds a value across the lanes named by a mask.", "__reduce_add_sync(mask, v) returns the sum of v over the lanes in mask, to each of them. Like every HIP *_sync call it static_asserts a 64-bit mask.", "`unsigned int most = __reduce_max_sync(~0ull, load);` takes the wave maximum. Yours takes the sum of hits."], "grading": {"required": [], "decl_types": {"total": {"type": "unsigned int", "deduce": "unsigned int prvalue"}}}},
  {"id": "hip_mas_08", "tier": "master", "tags": ["warp-intrinsics", "wavefronts"], "hs": true, "point": "inclusive wave scan bounded by warpSize; shuffle outside the branch", "near": "none: the CUDA bank has no scan. Measured (7.4): plain mapping nearest cuda_mas_01 0.64; any mapping nearest cuda_mas_01 0.64 (plain, key); CudaEngine accepts 0.", "prompt": "Inclusive wavefront scan of float v, given int lane (threadIdx.x % warpSize): for int d from 1 while d < warpSize, doubling, read float t = __shfl_up(v, d), then if lane >= d add t to v.", "ctx": {"kind": "fn", "sig": "__device__ void _q(float v, int lane)"}, "canonical": "for (int d = 1; d < warpSize; d *= 2) {\n    float t = __shfl_up(v, d);\n    if (lane >= d) v += t;\n}", "alts": ["for (int d = 1; d < warpSize; d <<= 1) {\n    float t = __shfl_up(v, d);\n    if (lane >= d) v += t;\n}"], "accept": ["for (int d = 1; d < warpSize; d *= 2) {\n    const float t = __shfl_up(v, d);\n    if (d <= lane) v += t;\n}", "for (int d = 1; d < warpSize; d *= 2) {\n    float t = __shfl_up(v, d, warpSize);\n    if (lane >= d) { v += t; }\n}"], "reject": [{"input": "for (int d = 1; d < 32; d *= 2) {\n    float t = __shfl_up(v, d);\n    if (lane >= d) v += t;\n}", "why": "stops at 32: lanes 32-63 miss the lower half", "compiles": true}, {"input": "for (int d = 1; d < warpSize; d *= 2) {\n    if (lane >= d) v += __shfl_up(v, d);\n}", "why": "shuffle inside the branch: lanes below d do not take part, so the lanes reading from them get undefined values", "compiles": true}, {"input": "for (int d = 1; d < warpSize; d *= 2) {\n    float t = __shfl_up(v, d);\n    if (lane > d) v += t;\n}", "why": "off by one: lane d misses lane 0", "compiles": true}], "hints": ["Double the distance each step until it reaches the wave width. Every lane must take part in each shuffle.", "A Hillis-Steele scan adds the value from lane - d for d = 1, 2, 4, ... while d < warpSize (6 steps on wave64). Shuffle first, unconditionally, then add only where lane >= d.", "`for (int d = 1; d < warpSize; d *= 2) { int u = __shfl_up(c, d); if (lane >= d) c += u; }` scans an int count. Yours scans float v."], "grading": {"required": [], "decl_types": {"d": {"type": "int", "deduce": "int prvalue"}, "t": {"type": "float", "deduce": "float prvalue"}}}},
  {"id": "hip_mas_09", "tier": "master", "tags": ["launch", "lds"], "hs": true, "point": "2-D macro launch with an LDS budget measured against gfx942's 64 KiB", "near": "cuda_intro_10 (2-D grid, chevrons, no LDS) and cuda_int_08 (1-D, LDS): this is a 2-D macro launch with two tiles of LDS on a stream. Not a near-copy. Measured (7.4): plain mapping nearest cuda_exp_05 0.44; any mapping nearest cuda_exp_05 0.44 (check, key); CudaEngine accepts 0.", "prompt": "Launch tile_gemm with hipLaunchKernelGGL on stream s: grid dim3(n / 64, n / 64), block dim3(16, 16), dynamic LDS for two 64 x 64 float tiles (2 * 64 * 64 * sizeof(float) bytes: 32 KiB of gfx942's 64 KiB), passing A, B, C and n.", "ctx": {"kind": "fn", "sig": "void _q(const float* A, const float* B, float* C, int n, hipStream_t s)", "prelude": "__global__ void tile_gemm(const float* A, const float* B, float* C, int n) {}"}, "canonical": "hipLaunchKernelGGL(tile_gemm, dim3(n / 64, n / 64), dim3(16, 16), 2 * 64 * 64 * sizeof(float), s, A, B, C, n);", "alts": [], "accept": ["hipLaunchKernelGGL(tile_gemm, dim3(n / 64, n / 64), dim3(16, 16, 1), 2 * 64 * 64 * sizeof(float), s, A, B, C, n);", "hipLaunchKernelGGL(tile_gemm, dim3(n / 64, n / 64, 1), dim3(16, 16), 8192 * sizeof(float), s, A, B, C, n);"], "reject": [{"input": "hipLaunchKernelGGL(tile_gemm, dim3(n / 64, n / 64), dim3(16, 16), 2 * 64 * 64, s, A, B, C, n);", "why": "elements, not bytes", "compiles": true}, {"input": "hipLaunchKernelGGL(tile_gemm, dim3(16, 16), dim3(n / 64, n / 64), 2 * 64 * 64 * sizeof(float), s, A, B, C, n);", "why": "grid and block swapped", "compiles": true}, {"input": "hipLaunchKernelGGL(tile_gemm, dim3(n / 64, n / 64), dim3(16, 16), 8 * 64 * 64 * sizeof(float), s, A, B, C, n);", "why": "128 KiB: over gfx942's 64 KiB, so the launch fails with hipErrorInvalidValue", "compiles": true}], "hints": ["Grid, block, LDS bytes, stream, then the kernel arguments. The LDS size is two tiles in bytes.", "Two 64 x 64 float tiles are 2 * 64 * 64 * 4 = 32768 bytes, half of gfx942's 64 KiB of LDS per CU. Asking for more than a workgroup may have makes the launch fail with hipErrorInvalidValue.", "`hipLaunchKernelGGL(conv, dim3(w / 32, h / 32), dim3(32, 8), 34 * 34 * sizeof(float), side, in, out, w);` stages one halo tile. Yours stages two 64 x 64 tiles for tile_gemm on s."], "grading": {"required": ["hipLaunchKernelGGL"], "decl_types": {}}},
  {"id": "hip_mas_10", "tier": "master", "tags": ["atomics-reductions", "synchronization"], "hs": true, "point": "scoped atomics: HIP has _system (host-visible) but no _block variants; fence before publishing", "near": "cuda_mas_02 (`if (threadIdx.x == 0) atomicAdd(total, block_count)`): same guard, but a system-scope fence plus a system-scope atomic to host-mapped memory; the CUDA bank has neither. A first draft (per-wave atomicAdd) scored 0.88 against cuda_mas_02 and was replaced. Not a near-copy. Measured (7.4): plain mapping nearest cuda_mas_02 0.61; any mapping nearest cuda_mas_02 0.61 (check, key); CudaEngine accepts 0.", "prompt": "The host polls unsigned int* done in mapped pinned memory. When the block has finished, thread 0 makes the block's writes visible to the CPU with __threadfence_system(), then adds 1u to *done with the system-scope atomic atomicAdd_system.", "ctx": {"kind": "fn", "sig": "__global__ void _q(unsigned int* done)"}, "canonical": "if (threadIdx.x == 0) {\n    __threadfence_system();\n    atomicAdd_system(done, 1u);\n}", "alts": [], "accept": ["if (threadIdx.x == 0) { __threadfence_system(); atomicAdd_system(done, 1u); }", "if (0 == threadIdx.x) {\n    __threadfence_system();\n    atomicAdd_system(&done[0], 1u);\n}"], "reject": [{"input": "if (threadIdx.x == 0) {\n    atomicAdd_system(done, 1u);\n    __threadfence_system();\n}", "why": "publishes before the fence: the CPU may see the count before the data", "compiles": true}, {"input": "if (threadIdx.x == 0) {\n    __threadfence_system();\n    atomicAdd(done, 1u);\n}", "why": "device scope: the prompt asks for the system-scope atomic the host can observe", "compiles": true}, {"input": "if (threadIdx.x == 0) {\n    __threadfence_block();\n    atomicAdd_system(done, 1u);\n}", "why": "a block fence orders nothing for the CPU", "compiles": true}], "hints": ["Fence first, then publish, and use the atomic whose scope includes the CPU.", "HIP atomics come in device scope (atomicAdd) and system scope (atomicAdd_system); there are no _block ones. __threadfence_system() orders this thread's writes for all observers, the host included.", "`if (threadIdx.x == 0) { __threadfence(); atomicAdd(tickets, 1u); }` publishes to other blocks only. Yours publishes to the host through done."], "grading": {"required": ["__threadfence_system", "atomicAdd_system"], "decl_types": {}}}
 ]
}
```


---

## 6. Lesson outlines (Phase B, E4-5)

`src/content/hip/` holds `cheatsheet.md` and `tier-introductory.md` .. `tier-master.md`, in the same tag syntax as `src/content/cuda/` (D28). Every lesson starts from CUDA code the learner already wrote in the CUDA track and shows the HIP port beside it.

**Rules for every lesson file**

- **No key in any code block.** Examples use different names, types and values from the bank (the near-miss hints in section 5 show the pattern: `h_rows` not `h_stage`, `side` not `s`). `answer_leak.mjs` grades every lesson code block against every hip, cuda and cpp question (section 7.3).
- CUDA code shown for contrast is marked `// CUDA` on its first line and never answers a CUDA or C++ item (the hip→cuda and hip→cpp cross-checks).
- Wave widths are always written `warpSize` in HIP code; the numbers 32 and 64 appear only in prose and in `// CUDA` blocks.
- No WMMA, rocWMMA or matrix-core content (H4). No `#if` platform branches in exercises (H27); the master file explains them in prose.
- Each tier file ends with "Questions in this tier" listing its ten qids with one line each, which the `goto <qid>` preview links.

### 6.1 `cheatsheet.md` (CUDA → HIP porting table)

| CUDA | HIP | Note |
|---|---|---|
| `#include <cuda_runtime.h>` | `#include <hip/hip_runtime.h>` | one header for runtime and device built-ins |
| `nvcc -arch=sm_80` | `amdclang++ -x hip --offload-arch=gfx942` (or `hipcc`) | gfx942 = MI300 series, wave64 |
| `cudaError_t`, `cudaSuccess`, `cudaGetErrorString` | `hipError_t`, `hipSuccess`, `hipGetErrorString` | `hipError_t` is `[[nodiscard]]`: unchecked calls warn |
| `cudaMalloc`, `cudaFree`, `cudaMemcpy`, `cudaMemset(Async)` | `hipMalloc`, `hipFree`, `hipMemcpy`, `hipMemset(Async)` | prefix swap |
| `cudaMallocHost`, `cudaHostAlloc(p, n, cudaHostAllocMapped)` | `hipHostMalloc(p, n[, hipHostMallocMapped])` | **renamed**; `hipMallocHost` is deprecated |
| `cudaFreeHost` | `hipHostFree` | **renamed** (`hipFreeHost` also compiles) |
| `cudaMallocManaged`, `cudaMemPrefetchAsync` | `hipMallocManaged`, `hipMemPrefetchAsync` | prefix swap |
| `cudaMemcpyToSymbol(sym, ...)` | `hipMemcpyToSymbol(HIP_SYMBOL(sym), ...)` | `HIP_SYMBOL(x)` is just `x` |
| `cudaDeviceProp` | `hipDeviceProp_t` | **renamed**; adds `gcnArchName` |
| `cudaDevAttrWarpSize` | `hipDeviceAttributeWarpSize` | **renamed** family |
| `cudaErrorMemoryAllocation` | `hipErrorOutOfMemory` | **renamed** |
| `k<<<g, b, shm, st>>>(args)` | the same, or `hipLaunchKernelGGL(k, g, b, shm, st, args)` | the macro needs all five; template kernels need `HIP_KERNEL_NAME(...)` |
| `__shfl_down_sync(0xffffffff, v, d)` | `__shfl_down_sync(~0ull, v, d)` or `__shfl_down(v, d)` | masks are 64-bit; maskless forms exist |
| `unsigned m = __ballot_sync(...)` | `unsigned long long m = __ballot_sync(...)` | every lane mask is 64-bit |
| `__popc(m)`, `__ffs(m)` on a mask | `__popcll(m)`, `__ffsll(m)` | the 32-bit forms drop lanes 32-63 |
| `1u << lane` | `1ull << lane` | lanes reach 63 on wave64 |
| `threadIdx.x % 32`, loops from 16 | `threadIdx.x % warpSize`, loops from `warpSize / 2` | `warpSize` is 64 on gfx942, 32 on RDNA |
| `constexpr int W = 32;` | read `warpSize` at run time | `warpSize` is not constexpr (ROCm 7+) |
| `atomicAdd_block(...)` | `atomicAdd(...)` | HIP has no `_block` atomics; `_system` exists |
| 48 KiB static `__shared__` default | 64 KiB LDS per workgroup on gfx942 | the compiler checks it only when generating code |
| `__launch_bounds__(T, minBlocksPerSM)` | `__launch_bounds__(T, minWavesPerEU)` | the second argument means something else |
| `CUDA_CHECK(e)` | `HIP_CHECK(e)` (the definition below) | |

The cheatsheet ends with the `HIP_CHECK` definition, character for character the one in the gate prelude (appendix A.1), and one line: "WMMA, tensor-core and rocWMMA code is not part of this track."

### 6.2 Tier files

| File | Sections (porting angle first) | Prepares |
|---|---|---|
| `tier-introductory.md` | 1. Same kernel, new header: what changes and what does not. 2. The runtime API by prefix swap, and the five names that are not a swap (table excerpt). 3. `hipError_t` is `[[nodiscard]]`: `HIP_CHECK`, and `(void)` when ignoring is deliberate. 4. Launching: chevrons still work; `hipLaunchKernelGGL` and its five slots. 5. Wavefronts: `warpSize` is 64 on gfx942 and 32 on RDNA; it is a run-time value; host code asks the device. 6. Launch errors: `hipGetLastError` then synchronize. | hip_intro_01 .. hip_intro_10 |
| `tier-amateur.md` | 1. Kernels port unchanged; wave and lane numbers from `warpSize`. 2. Lane masks are 64-bit: `__activemask`, `__ballot`, `__popcll`. 3. Managed memory and prefetch. 4. The launch macro with LDS bytes and a stream. 5. Symbols: `HIP_SYMBOL`. 6. Atomics: no `_block`; LDS atomics stay in the block. 7. Per-wave results in LDS. | hip_ama_01 .. hip_ama_10 |
| `tier-intermediate.md` | 1. LDS: 64 KiB on gfx942; static bounds must be constants (size for the narrowest wave). 2. Maskless shuffles and their `warpSize` width default. 3. The counting barrier. 4. The 64-bit mask rule and what `hipify-perl` leaves for you to fix (masks, `warpSize` assumptions). 5. Device properties: `hipDeviceProp_t`, `gcnArchName`. 6. Renamed error codes. | hip_int_01 .. hip_int_10 |
| `tier-experienced.md` | 1. Timing with events on a stream. 2. Peek vs get last error. 3. Building lane masks: `1ull << lane`, `__lanemask_lt`, ranks, leaders. 4. Non-blocking streams. 5. Pitched allocations. 6. Ballots and butterflies at 64 lanes. 7. Host-side wave arithmetic from `hipDeviceProp_t`. | hip_exp_01 .. hip_exp_10 |
| `tier-master.md` | 1. Wave-aggregated atomics. 2. Template kernels through the macro (`HIP_KERNEL_NAME`) and what hipify writes. 3. Cooperative groups: a 64-thread tile is one gfx942 wavefront. 4. Fast vs safe float atomics (`unsafeAtomicAdd`, `-munsafe-fp-atomics`). 5. `__match_any_sync`, `__reduce_add_sync`. 6. Wave scans. 7. LDS budgets for tiled kernels. 8. Scoped atomics and system fences for host-polled flags. 9. Prose only: `__AMDGCN_WAVEFRONT_SIZE` is gone (and `#if` silently reads it as 0), `__gfx942__`/`__GFX9__`, `__builtin_amdgcn_wavefrontsize()`, `__launch_bounds__`'s second argument. | hip_mas_01 .. hip_mas_10 |


---

## 7. Tests and CI

### 7.1 `tests/cpp_compile_gate.py --track hip [--godbolt] [--cache DIR] [--fixtures] [-v]`

| Area (gate line at 8b47c90) | Change |
|---|---|
| `--track` choices (830) | add `'hip'` |
| headers (91-94, 351) | `HEADERS = {cpp, cuda, hip}`. hip: `hip/hip_runtime.h` first, then `HEADERS_CPP` minus `immintrin.h`, plus `hip/hip_fp16.h`, `cstdlib`, `cstdint` |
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

**Expected result on the CI compiler:** 50 keys, 12 alternates and every accept that is not an alternate (count in A.2) compile (all did on CE, A.2); every `compiles: false` reject fails in its pass; every `compiles: true` reject compiles and carries `intentional`. A reject whose prediction is wrong is fixed in the bank (move it, or drop `intentional`), as in v4.3 checkpoint C2.

### 7.2 `tests/pattern_qa.mjs --track hip`

Runs in the `hip` CI job (the `test` job is already the critical path). Checks, all hard failures:

- every structure, alternate and qa accept grades `ok`; every qa reject grades not-ok with its `expect_msg` (written in Phase A after 2.5 exists);
- the data lint of CPP-CUDA-SPEC 8.2 (`decl_types` for every declaration, tags in `TAG_VOCAB.hip`, 1-3 tags, three hints within 120/220/260 characters, every tag used at least twice);
- **HS floor:** at least 25 questions with `"hip_specific": true`;
- the near-copy check (7.4);
- corpus (`hip_*` cases of `tests/cpp_variants.mjs`), 2000 seeded fuzz mutants with seed offset 2, canonical-printer injectivity;
- the literal lint on the HipEngine block (2.1, item 4).

### 7.3 `tests/answer_leak.mjs`

`hip` in the default list; graded by `HipEngine`; every `src/content/hip/` code block is graded against every hip question (must not pass), and, as cross-checks, against every cuda and cpp question; cuda lesson blocks against hip questions; the reveal cross-check covers hip. Floors: 0 leaks.

### 7.4 Near-copy check (in pattern_qa)

For each HIP structure and alternate, build three CUDA spellings: **plain** (`HIP_CHECK(e);` → `e;`; `hip` → `cuda`; `hipLaunchKernelGGL(k, g, b, s, st, a...)` → `k<<<g, b, s, st>>>(a...)`; `HIP_SYMBOL(x)` → `x`; maskless `__shfl*(` → `__shfl*_sync(0xffffffff, `; `~0ull` → `0xffffffff`; the renamed APIs back to their CUDA names), **warp32** (plain, then `warpSize / 2` → `16`, `warpSize - 1` → `31`, `warpSize` → `32`) and **check** (`hip` → `cuda`, `HIP_CHECK` → `CUDA_CHECK`). Grade each against all 50 CUDA questions with `CudaEngine`: **0 accepts** required. Then compute the masked bigram Dice similarity between each spelling (all three mappings, key and every alternate) and every CUDA structure and alternate, with variable names masked and called names, keywords, types and built-ins kept: **at most 0.85 for the plain mapping and at most 0.90 for any mapping** (H6; both bars were set from the design data). Design-time result: 0 accepts; plain maximum 0.85 (`hip_intro_03` vs `cuda_exp_06`, which differ in the required flag argument); any-mapping maximum 0.88 (`hip_int_03` vs `cuda_mas_10`, warp32 mapping of the `>>= 1` alternate). Per-question values in 5.2 and A.2. Control: the same harness grades every CUDA key against its own question as `ok` (50/50), so a 0 is not an artefact of a broken loader.

### 7.5 `tests/cpp_variants.mjs` (hip cases)

At least 80 `hip_*` cases: per inherited C rule the bank touches, one accept and one guard reject; per H pass and H detector, at least two accepts and two rejects. Required families: GGL forms (bare `blocks`/`dim3(blocks)`, `dim3(b, 1, 1)`, `0`/`nullptr` stream, `HIP_KERNEL_NAME` and parenthesised template kernels, GGL as expression, 4 arguments); mask family members and non-members (`~0ul`, `__activemask()`); `warpSize` width explicit vs `32`/`64`; `auto w = warpSize`; host `warpSize` in a host ctx; `__popc`/`__ffs`/`unsigned` truncation; `1 << lane`; `HIP_CHECK` and the other five macros; `(void)` and `static_cast<void>`; `hipError_t`/`auto` capture; CUDA leftovers (prefix swap vs renamed); `atomicAdd_block`; `nvcuda`/`wmma` injection (must reject: `VENDOR_NS = null`).

### 7.6 `tests/engine_regress.mjs` additions and fixes

| Pin (line at 8b47c90) | Change |
|---|---|
| `hasCuda()` (2985) | add `hasHip()`; HIP tests guard on it while the bank is authored |
| 2555, 3230-3240 (`n === 300`, 68 chars, "64 characters at 300 questions") | 350 / 76 / 72 (they go silently dead otherwise) |
| 3219 | also assert `!== 68` |
| 3182, 4153 (V42 fixture) | keep; the import message adds "C++, CUDA and HIP progress on this device kept" |
| new **V44** fixture | `GT1-AQbZYwEsAAAAAAAAP_AAAAAAAAAAAAAAAAAAAAAAAOAAAAAAACAAAAAAABCgcVAQ` (64-character body, made by v4.4.0's own encoder; decodes to `sql_intro_01`..`10`, `cpp_intro_01`..`03`, `cuda_intro_01`, `cuda_mas_10`, active track `cuda`). On a device with HIP completions: import replaces sql/cpp/cuda as listed, keeps HIP, prints the "v4.4 code" line, one `#sr-live` message, and `exportCode()` is 76 characters. |
| 3077-3084 | usage regexes add `\|hip` |
| 3094-3100 (map) | 30 × 15 grid rows (band 3 has 5 cells), 350 cells, heads `'PYSQLJS\|RSC++CU\|HIP'`, "three bands" |
| #9 keyboard (3273-3299) | `Ctrl+End` → `{r: 29, c: 4}`; ArrowDown from `{r: 19, c: 14}` lands on `{r: 20, c: 4}` (clamped) |
| #8 (3242-3271) | rewrite: closing the sixth original track with HIP open-but-not-closed pushes `all:full` silently (no FULL CLEARANCE); closing the last HIP item fires FULL CLEARANCE "7 of 7 tracks" and `all:full7`; a device that already holds `all:full` and `full_clear` still gets it |
| #10 (3301-3361) | 375 px: labels `'SQL PY JS RS C++ CUDA HIP'` one row; topic buttons 7; Progress sheet 7 rail rows; widths loop adds 900 and 901; map checked at 768 and 900; daily HIP label not clipped at 1024 |
| 3133-3140 | `HIP LOCKED` / `HIP ⊘` overflow at 1280 and 1024 |
| 3566-3586 | `reg.full_clear === 'All 300 (six)'`; new labels `All 350`, `Porter`, `HIP closed` |
| 5313, 5321 | `' of 350 cleared.'`, `'cleared 5/350'` |
| 5345-5350 | after opening CUDA, assert on the CUDA line only, plus `'HIP · locked'` and `'HIP unlocks after CUDA Intermediate'` |
| stale writers (3846, 3859-3880, 4737-4760, 4891, 4953) | keep; add **`v44Write`**: `{python..cuda, hip: <stale map>}` with the ledger minus every `hip_*` item and `n + 1`, written over a v4.5 ledger that holds HIP items; reload: HIP completions and ledger items come back. After a v4.5 reset or import, and after a v4.4-shaped reset or import, nothing comes back. |
| new | chain lock text: with C++ below Intermediate, `start hip` says to `start cpp`; `trackLockText('hip')` names the CUDA lock too |
| new | unlock ceremony: crossing CUDA Intermediate → Experienced shows `HIP SPECIALIZATION UNLOCKED · start hip`, marks `hip:unlocked`, awards `hip_unlocked` |
| new | upgrade banner (H13) shows once |
| new | 375 px lesson divider: on the 375 px context, `start sql`, then `concepts`, `examples`, `goto <qid>` and `cheatsheet`: `t.softWraps(app)` is empty and `app.term.cols <= 45` |
| new | plates row: wide ≤ 78 cells, narrow two rows, no `…` |
| new | `PROMO_SEEN_RE` accepts `hip:unlocked`, `hip:announced`, `all:full7`, and still `all:full`, `all:closed`, `cuda:unlocked` |

### 7.7 `tests/redteam_hip.json` (new, Phase C)

At least **300** cases, written by a red-team agent that sees the bank but not the engine, then triaged. Composition floors: at least 6 cases per question (at least 2 accepts and 3 rejects); at least 120 accepts and 150 rejects in total; at least 60 rejects in the HIP trap families (32-bit masks, truncation, 32-bit shifts, hard-coded wave sizes, `warpSize` as a constant or `auto`, host `warpSize`, CUDA leftovers, renamed APIs, GGL misuse, `atomicAdd_block`, LDS over budget); at least 10 `nvcuda`/`wmma`/CUDA-namespace injection rejects. Gates: **0 false accepts** (hard); known false rejects listed in `tests/redteam_baseline.json` under `"hip"` and capped at 3 % of accepts; `counts.hip` recorded. `redteam.mjs` default becomes `cpp,cuda,hip`.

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
        with: { node-version: '20' }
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
      - name: HIP red-team
        run: node tests/redteam.mjs --track hip
```

The ROCm packages are pinned to `10.0.0-4` so a point release cannot move the compiler away from its Compiler Explorer twin. Measured on the spike: about 100 s install, about 3.3 GB on disk, about 386 MiB of `.deb` files (cached). The `test` job is unchanged apart from answer_leak, answer_keys and engine_regress picking up HIP through their scripts, and the E4-1 harness (`node tests/engine_diff.mjs`, about 2 minutes) added after pattern_qa.


---

## 8. Build order and checkpoints

Branch per lane off `s3/spec` (or its successor `s3/main`); merge order is fixed below. "Template region" names the part of `src/index.template.html` a lane may edit; two lanes never edit the same region, so merges are mechanical. Each PR carries its own tests.

### Phase A: engine and plumbing

| Lane | Story | Template region | Other files | Depends on |
|---|---|---|---|---|
| A1 | E4-1 refactor (2.1) | `CppEngine` (16765-21639, `VENDOR_NS` sites only) and `CudaEngine` (21645-22526) | `tests/engine_diff.mjs` (new), pattern_qa literal lint, `template_extract.mjs` optional HipEngine | none |
| A1b | E4-1b nvcuda false-accept fix | `CppEngine.VENDOR_NS`, `CudaEngine.VENDOR_NS` | `redteam_cpp.json` (+1 reject), harness expected-diff class | A1 merged |
| A2 | E4-2 `HipEngine` (2.2-2.5) with a 3-question stub bank (`hip_intro_01`, `hip_ama_05`, `hip_int_05` from section 5) | new region after `/* END_CUDA_ENGINE */`; K5 marker block | `cpp_variants.mjs` hip cases (7.5), pattern_qa/redteam/answer_keys/answer_leak track plumbing (3.3) | A1 merged |
| A3 | E4-3 plumbing (3.1 K1-K4, U, S, A, P, C, R, M, L, D, V2) | constants (1878-2083), ShareCode/GameState/mirror/promo/achievements (8900-10970), PromoText (11100-11400), map (12900-13420), start/topics/daily markup and CSS, TerminalApp commands (22500-25900, excluding engine construction lines owned by A2) | `build.py` (3.2), engine_regress pins (7.6), README/CLAUDE.md drafts | A1 merged; rebases on A2 for the `TerminalApp` constructor line |
| A4 | gate and CI (7.1, 7.8) | none | `cpp_compile_gate.py`, `.github/workflows/ci.yml` (`hip` job), `tests/hip_fixtures/` table | none (runs on the A2 stub bank) |

**Merge order:** A1 → A1b → A4 → A2 → A3.

**Checkpoint A** (all must hold before Phase B merges anything):

1. `engine_diff.mjs`: 0 differences for A1 (and exactly the `nvcuda` class for A1b); sanity mutation shown red in the A1 PR; rename-isomorphism green.
2. `pattern_qa --track cpp,cuda` and `redteam` unchanged (normalised full stdout).
3. `pattern_qa --track hip` green on the stub bank; `cpp_compile_gate --track hip --fixtures --codegen` green in CI; the header probe matches the fact sheet.
4. engine_regress green, including every 7.6 row that does not need the full bank (share codes, mirror `v44Write`, map, seen keys, achievements, chain lock, divider, plates).
5. `build.py --check` green with `hip` in `TRACKS`, `TAG_VOCAB` and the markers.

### Phase B: content

| Lane | Story | Owns | Notes |
|---|---|---|---|
| B1 | E4-4 bank, introductory + amateur | `hip_intro_*`, `hip_ama_*` in the K5 block | transcribe section 5 lines through the 6.1 field mapping; write `expect_msg` from 2.5; `hip_specific` flag from `hs` |
| B2 | E4-4 bank, intermediate + experienced | `hip_int_*`, `hip_exp_*` | as B1 |
| B3 | E4-4 bank, master | `hip_mas_*` | as B1 |
| B4 | E4-5 lessons | `src/content/hip/` (6.1, 6.2) | starts after B1 merges, so the leak check sees real keys |

Merge order: B1 → B2 → B3 → B4. Each bank lane must leave `pattern_qa --track hip` and the near-copy check green, and must not change a key from section 5 without re-running the appendix compile (record the new result in the PR).

**Checkpoint B:** 50 questions, 10 per tier, `hip_specific` ≥ 25 (section 5 has 39); answer_leak 0 for hip and the cross-checks; build.py word counts print a `hip` row.

### Phase C: gates, review, release v4.5.0

| Step | Story | What |
|---|---|---|
| C1 | E4-6 | CI `hip` job green on the full bank: gate (syntax + codegen + fixtures), pattern_qa, red-team |
| C2 | E4-6 | the measured `compiles` column replaces the predicted one; every `compiles: true` reject has `intentional` |
| C3 | E4-6 | `redteam_hip.json` (7.7): ≥ 300 cases, 0 false accepts, baseline recorded |
| C4 | review | an independent reviewer reads the bank against this spec (porting point, HS flag, near-copy note, hints that do not leak) and the plumbing PR against 3.1; findings fixed before tagging |
| C5 | E4-7 | the seven version sites (footer, bundle comment, two banners, README badge, CHANGELOG, `sw.js` CACHE) say v4.5.0; head meta and README totals say 350 / seven tracks; grep `\b300\b` and `\bsix\b` in template, README, CLAUDE.md and tests and justify every hit; og.png unchanged unless the PO wants the HIP unlock |
| C6 | release | tag v4.5.0 after CI is green on `main`; CHANGELOG downgrade note (3.3) |


---

## 9. Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| E4-1 changes CUDA or C++ grading by accident | Medium | High | Differential harness with a demonstrated sanity mutation, rename-isomorphism, literal lint (2.1); A1b isolates the one intended change |
| A key relies on `-fsyntax-only` missing an error (host `warpSize`, LDS > 64 KiB) | Low (all 50 pass both codegen passes, A.2) | High | `--codegen` passes in CI; `fails_in: host` on the host-`warpSize` rejects; LDS over budget is only a backend error for used arrays, so H-D13 is the net for unused ones (A.5) |
| ROCm or CE drift (a 10.0.x point release, CE upgrading its 10.0.0 install, the LLVM 23 vs 24 version-string question in the fact sheet) | Low | High (CI red or CE/CI disagree) | packages pinned to `10.0.0-4`; `--fixtures` turns header-fact changes red first; gate on the package version, not the clang version string |
| `GODBOLT_IDS` language id wrong | Was certain (`hip`) | Medium | corrected to `cuda` (H30), verified against `/api/compilers` |
| Engine return types differ from the bank's `decl_types` | Was real (`__popcll` is `unsigned int`; two first-draft keys failed) | Medium | every `deduce` is a static_assert in the gate (A.2); FUNC_TYPES table in 2.2 matches the measured types |
| Near-copy judgement disputed in review | Medium | Medium | mechanical check with recorded numbers (7.4, A.2); four drafts above 0.85 already replaced (A.4) |
| Stale v4.4 tab drops HIP progress | Medium (the HTML is network-first; tabs stay open across deploys) | High | writer marker + lineage rule (H10, R3) and the `v44Write` fixture; CHANGELOG downgrade note |
| Device holding `all:full` misses the seven-track ceremony | Certain for finishers without the fix | Medium | H8, A1, engine_regress #8 rewrite |
| Seventh track breaks narrow layouts (start bar, daily grid, plates, map band) | Medium | Medium | 3.1 layout targets at 375/768/900/901/1024/1280; H14, H15 defaults |
| Totals 300 → 350 or "six" missed in text | High | Low | C5 grep with justification of every hit |
| Chained lock text points at a locked track | Certain without U4/U5 | Low | U4, U5 and an engine_regress test |
| `HIP_CHECK` definition drifts between cheatsheet and gate | Low | Medium | one text, copied from A.1; answer_leak compares the cheatsheet block with the gate prelude (exact match) |
| Lessons leak keys because porting tables show near-key code | Medium | Medium | lesson rules in 6 (different names), answer_leak hip/cuda/cpp cross-checks |
| CI time grows | Certain | Low | `hip` job runs in parallel with `test` and `cuda`; apt cache; pattern_qa for HIP lives in the `hip` job |
| Wave32 learners (RDNA owners) find gfx942-only answers wrong on their GPU | Low | Low | H20: answers are written from `warpSize`, correct on both, except the two cooperative-groups items whose tile size must be a constant (hip_mas_03/04 write 64 and say it is the gfx942 width); the LDS and wave-count numbers in prompts are stated as gfx942 facts |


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

Headers, in order: `<hip/hip_runtime.h>`, `<iostream>`, `<vector>`, `<string>`, `<string_view>`, `<array>`, `<memory>`, `<utility>`, `<algorithm>`, `<numeric>`, `<type_traits>`, `<cmath>`, `<cstddef>`, `<cstdio>`, `<cstdlib>`, `<cstdint>`, `<mutex>`. (The gate adds `<hip/hip_fp16.h>`; no bank snippet needs it.)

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
| hip_intro_03 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_06 0.85 | 0 |
| hip_intro_04 | code 0 (1 + 0) | code 0 (2) | 1 | cuda_exp_01 0.64 | 0 |
| hip_intro_05 | code 0 (1 + 1) | code 0 (2) | 0 | cuda_int_04 0.38 | 0 |
| hip_intro_06 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_intro_06 0.32 | 0 |
| hip_intro_07 | code 0 (1 + 1) | code 0 (3) | 1 | cuda_exp_02 0.33 | 0 |
| hip_intro_08 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_09 0.52 | 0 |
| hip_intro_09 | code 0 (1 + 0) | code 0 (3) | 0 | cuda_intro_05 0.57 | 0 |
| hip_intro_10 | code 0 (1 + 1) | code 0 (2) | 0 | cuda_int_04 0.44 | 0 |
| hip_ama_01 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_intro_02 0.45 | 0 |
| hip_ama_02 | code 0 (1 + 0) | code 0 (4) | 1 | cuda_mas_08 0.27 | 0 |
| hip_ama_03 | code 0 (1 + 0) | code 0 (2) | 1 | cuda_mas_10 0.31 | 0 |
| hip_ama_04 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_05 0.53 | 0 |
| hip_ama_05 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_05 0.53 | 0 |
| hip_ama_06 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_intro_05 0.46 | 0 |
| hip_ama_07 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_ama_06 0.63 | 0 |
| hip_ama_08 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_int_04 0.72 | 0 |
| hip_ama_09 | code 0 (1 + 1) | code 0 (2) | 0 | cuda_exp_03 0.33 | 0 |
| hip_ama_10 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_01 0.42 | 0 |
| hip_int_01 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_int_01 0.67 | 0 |
| hip_int_02 | code 0 (1 + 1) | code 0 (2) | 0 | cuda_int_01 0.71 | 0 |
| hip_int_03 | code 0 (1 + 1) | code 0 (3) | 0 | cuda_mas_10 0.88 | 0 |
| hip_int_04 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_exp_09 0.30 | 0 |
| hip_int_05 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_mas_09 0.33 | 0 |
| hip_int_06 | code 0 (1 + 0) | code 0 (4) | 0 | cuda_mas_09 0.48 | 0 |
| hip_int_07 | code 0 (1 + 1) | code 0 (2) | 0 | cuda_exp_09 0.69 | 0 |
| hip_int_08 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_mas_06 0.34 | 0 |
| hip_int_09 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_mas_09 0.80 | 0 |
| hip_int_10 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_ama_02 0.49 | 0 |
| hip_exp_01 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_04 0.44 | 0 |
| hip_exp_02 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_intro_06 0.33 | 0 |
| hip_exp_03 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_exp_02 0.24 | 0 |
| hip_exp_04 | code 0 (1 + 0) | code 0 (2) | 1 | cuda_intro_06 0.28 | 0 |
| hip_exp_05 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_intro_05 0.38 | 0 |
| hip_exp_06 | code 0 (1 + 2) | code 0 (2) | 0 | cuda_exp_03 0.64 | 0 |
| hip_exp_07 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_05 0.71 | 0 |
| hip_exp_08 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_mas_09 0.43 | 0 |
| hip_exp_09 | code 0 (1 + 1) | code 0 (3) | 0 | cuda_mas_01 0.86 | 0 |
| hip_exp_10 | code 0 (1 + 0) | code 0 (2) | 1 | cuda_intro_05 0.71 | 0 |
| hip_mas_01 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_mas_02 0.48 | 0 |
| hip_mas_02 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_04 0.26 | 0 |
| hip_mas_03 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_mas_05 0.44 | 0 |
| hip_mas_04 | code 0 (1 + 1) | code 0 (2) | 1 | cuda_mas_01 0.68 | 0 |
| hip_mas_05 | code 0 (1 + 0) | code 0 (3) | 0 | cuda_int_04 0.52 | 0 |
| hip_mas_06 | code 0 (1 + 0) | code 0 (2) | 1 | cuda_intro_06 0.32 | 0 |
| hip_mas_07 | code 0 (1 + 0) | code 0 (3) | 1 | cuda_mas_09 0.50 | 0 |
| hip_mas_08 | code 0 (1 + 1) | code 0 (2) | 1 | cuda_mas_01 0.64 | 0 |
| hip_mas_09 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_exp_05 0.44 | 0 |
| hip_mas_10 | code 0 (1 + 0) | code 0 (2) | 0 | cuda_mas_02 0.61 | 0 |
| all keys + alts | device codegen: code 0 | host codegen: code 0 | | | |

Totals: 50 keys and 12 alternates compile under strict flags; 120 accepts compile under base flags; both codegen passes succeed on all 62 key and alternate snippets.

The `checks` lines (gate-generated `decl_types` static_asserts, sent verbatim after the key):

```cpp
// hip_intro_04
static_assert(std::is_same<decltype(threadIdx.x % warpSize), unsigned int>::value, "deduce lane_in_wave");
// hip_intro_07
static_assert(std::is_same<decltype(warpSize / 2), int>::value, "deduce half_wave");
// hip_ama_02
static_assert(std::is_same<decltype(__activemask()), unsigned long long>::value, "deduce active");
// hip_ama_03
static_assert(std::is_same<decltype(__popcll(__ballot(score > 0.5f))), unsigned int>::value, "deduce voters");
// hip_ama_06
static_assert(std::is_same<decltype((blockDim.x + warpSize - 1) / warpSize), unsigned int>::value, "deduce waves");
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
// hip_mas_04
static_assert(std::is_same<decltype(wave.size() / 2), unsigned int>::value, "deduce off");
// hip_mas_06
static_assert(std::is_same<decltype(__match_any_sync(__activemask(), bucket)), unsigned long long>::value, "deduce peers");
// hip_mas_07
static_assert(std::is_same<decltype(__reduce_add_sync(~0ull, hits)), unsigned int>::value, "deduce total");
// hip_mas_08
static_assert(std::is_same<decltype(__shfl_up(v, 1)), float>::value, "deduce t");
```

Measured return types this settles (2.2 `FUNC_TYPES`): `__popcll` → `unsigned int`; `__ffsll`, `__syncthreads_count`, `__any_sync` → `int`; `__activemask`, `__ballot_sync`, `__match_any_sync` → `unsigned long long`; `__reduce_add_sync(mask, unsigned)` → `unsigned int`; `hipMalloc`, `hipPeekAtLastError` → `hipError_t`; `threadIdx.x % warpSize` and `(blockDim.x + warpSize - 1) / warpSize` → `unsigned int`; `warpSize / 2` → `int`; `wave.size() / 2` (a `thread_block_tile<64>`) → `unsigned int`.

### A.3 Narrowing reject (H22)

`int lane_in_wave{threadIdx.x % warpSize};` in `hip_intro_04`'s ctx, base flags: code 1.

```
hip_intro_04.20:2:18: error: non-constant-expression cannot be narrowed from type 'unsigned int' to 'int' in initializer list [-Wc++11-narrowing]
1 error generated when compiling for gfx942.
```

### A.4 Superseded snippets (sent during design, replaced in the final bank)

Four first-draft keys scored masked similarity above 0.85 (0.88 to 1.00) against a CUDA key and were replaced (`hip_intro_03`, `hip_ama_01`, `hip_int_03`, `hip_mas_10`); two `decl_types` checks asserted `int` where `__popcll` returns `unsigned int` and failed (`hip_ama_03`, `hip_exp_04`), so the bank's `deduce` was corrected and `auto` moved from accept to reject. Every unit sent for those drafts is listed here verbatim, with the request tag and its exit status (the device/host codegen TUs of the first run also contained the four old keys).

```cpp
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
// request hip_exp_04:key: code 1
namespace q_hip_exp_04_0 {
#line 1 "hip_exp_04.0"
__global__ void _q(int* out) {
unsigned long long active = __activemask();
int rank = __popcll(active & __lanemask_lt());
static_assert(std::is_same<decltype(__popcll(active & __lanemask_lt())), int>::value, "deduce rank");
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
```

### A.5 Rejects that depend on code generation

Each compiled singly in its question's ctx (unit `k = 30 + reject index`), with the codegen flags of A.1. The host `warpSize` rejects fail as predicted; the LDS rejects compile because the backend charges LDS only for arrays a kernel uses (the fixture h32b, which uses its array, fails), so they are policy rejects for detector H-D13.

| question.reject | input | pass | code | first error |
|---|---|---|---|---|
| hip_int_01.r0 | `__shared__ float lds[65536];` | device | 0 | - |
| hip_int_01.r1 | `__shared__ float lds[16385];` | device | 0 | - |
| hip_intro_08.r0 | `w = warpSize;` | host | 1 | `hip_intro_08.30:3:5: error: reference to __device__ function 'operator int' in __host__ function` |
| hip_exp_10.r0 | `int waves = (threads + warpSize - 1) / warpSize;` | host | 1 | `hip_exp_10.30:2:24: error: reference to __device__ function 'operator int' in __host__ function` |
