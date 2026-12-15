# HIP fact sheet for the Sprint 3 spec (E4, v4.5.0)

Research Task A. Compiled 2026-12-14. Primary sources only: rocm.docs.amd.com (the `docs-10.0.0` tree), the ROCm source tags on GitHub, and Compiler Explorer runs.

## 0. How to read this sheet

**Version facts. Read these first.**

- **ROCm 10.0.0 ships HIP 7.15.0.** "HIP 7.x" in the docs is the HIP component version, not a ROCm 7.x release. The 10.0.0 changelog heading reads "HIP (7.15.0)".
  - Source: https://rocm.docs.amd.com/en/docs-10.0.0/release/changelog.html
  - The `docs-10.0.0` HIP pages print "HIP 7.15.0 Documentation".
  - `/latest/` currently prints HIP 7.17.0. Do not cite it.
- **The 10.0 sources live in `ROCm/rocm-systems`.** The release tag is `therock-10.0`.
  - `projects/hip/include/hip/...` holds the public headers.
  - `projects/clr/hipamd/include/hip/amd_detail/...` holds the AMD implementation headers.
  - The old `ROCm/hip` and `ROCm/clr` repositories stop at tag `rocm-7.2.4`. Do not cite them for 10.0.
  - HIPIFY is `ROCm/HIPIFY` at tag `therock-10.0`.
  - The 10.0.0 release notes say "Since ROCm 7.14, ROCm uses TheRock as its build and release system" (https://rocm.docs.amd.com/en/docs-10.0.0/about/release-notes.html).
- **Compiler Explorer uses the same headers as `therock-10.0`.**
  - CE `hipclang-rocm-100000` reads headers from `/opt/compiler-explorer/libs/rocm/10.0.0/include`.
  - Every static_assert line number CE reported matches the `therock-10.0` blob line for line: 177, 188, 197, 205, 297 and 307 in `amd_warp_sync_functions.h`.
- **Possible LLVM version mismatch (unresolved).** The 10.0.0 release notes list LLVM "23.0.0 ⇒ 24.0.0". T-HIP recorded clang 23.0.0git 8f497e0 on both CI and CE. Treat the clang version string as unverified and gate on the package version (10.0.0-4), not on a clang version.

**Doc quotes.** Every [DOC] quote from the three HIP how-to pages and from `hip-7-changes` was string-checked against the raw `.rst` sources at `ROCm/rocm-systems` tag `therock-10.0`, under `projects/hip/docs/`. These are the sources the `docs-10.0.0` pages are built from. Quotes from the release notes and the GPU spec table come from the rendered `docs-10.0.0` / `docs-6.4.1` / `docs-7.0.0` pages.

**Evidence tags used below**

- **[CE]**: compiled on Compiler Explorer `hipclang-rocm-100000` with `-x hip --offload-arch=gfx942 -std=c++17 -fsyntax-only`, unless the line says otherwise.
  - Snippet ids `hNN` refer to `tests/hip_fixtures/hNN_*.hip`. Each source is in Appendix B.
  - Results are cached under a local cache (not committed).
- **[HDR]**: read in the ROCm 10.0 header source at `therock-10.0`, with file and line given.
- **[DOC]**: stated on a `docs-10.0.0` page, or on the versioned release notes named.

Header URL prefixes used below:

- `CLR` = https://github.com/ROCm/rocm-systems/blob/therock-10.0/projects/clr/hipamd/include/hip/amd_detail/
- `HIPH` = https://github.com/ROCm/rocm-systems/blob/therock-10.0/projects/hip/include/hip/

## 1. Gate-critical findings (surprises)

These change how the spec must write the compile gate, the engine detectors, or the bank.

1. **`-fsyntax-only` does not emit HIP deferred diagnostics or backend checks.** The gate flags cannot catch either of these:
   - **`warpSize` in a `__host__` function.**
     - It passes `-fsyntax-only` when only device code is checked (h04, h04b, both exit 0: Compiler Explorer's hipclang compilers add `--cuda-device-only` to every request). With host and device checked (`-fsyntax-only --cuda-compile-host-device`, what amdclang++ does in CI and what `cpp_compile_gate.py` asks Compiler Explorer for) it fails with the same error as h04c (the `--fixtures` table expects both modes; Sprint 3 B1 measured the host+device mode on `w = warpSize;`, hip_intro_08.r0).
     - Host codegen rejects it. With `--cuda-host-only -S` (h04c) the error is `error: reference to __device__ function 'operator int' in __host__ function`.
   - **LDS over 64 KiB.**
     - `__shared__ float lds[16385]` passes `-fsyntax-only` (h32).
     - Device codegen rejects it. With `--cuda-device-only -S` (h32b) the error is `error: local memory (65540) exceeds limit (65536) in 'too_big(float*)'`.
   - **What the spec must do:**
     - Either a HipEngine detector covers both cases, or the bank never relies on the compiler to reject them.
     - Do not write a question whose wrong answer is only "caught by the compiler" for these two.
     - A second gate pass with `-S --cuda-device-only` / `--cuda-host-only` would catch them, but that changes the signed-off gate flags. That is a decision for the spec author.
2. **An unchecked `hipError_t` is a warning under `-Wunused-value`, not `-Wunused-result`.** [CE] [HDR]
   - The default compile exits with code 0 and prints:
     `warning: ignoring return value of type 'hipError_t' declared with 'nodiscard' attribute [-Wunused-value]` (h22)
   - `-Werror=unused-result` does **not** promote it: still code 0 (h23).
   - `-Werror=unused-value` does: code 1, `error: ignoring return value of type 'hipError_t' declared with 'nodiscard' attribute [-Werror,-Wunused-value]` (h23b).
   - The mechanism is that the attribute sits on the enum *type*, not on each function: `#define __HIP_NODISCARD [[nodiscard]]` when `__cplusplus >= 201703L`, then `typedef enum __HIP_NODISCARD hipError_t {...}` (`HIPH`hip_runtime_api.h#L274-L289).
   - Consequences:
     - Below C++17 the attribute vanishes.
     - `hipGetLastError();` on its own line warns too (h22 line 4).
     - `(void)hipFree(p);` silences it (h24-h28).
   - **What the spec must do:** if the bank wants "unchecked HIP call" to fail compile-gating, the gate needs `-Werror=unused-value`, not `-Werror=unused-result`. Otherwise the gate must treat warnings as a separate signal.
3. **`__AMDGCN_WAVEFRONT_SIZE` is not defined in ROCm 10.0, and code that tests it still compiles.** [CE] [DOC]
   - In the gfx942 device pass, `#ifndef __AMDGCN_WAVEFRONT_SIZE` fires (h08b: `error: "__AMDGCN_WAVEFRONT_SIZE is not defined in the device pass"`), and so does `#ifndef __AMDGCN_WAVEFRONT_SIZE__` (h08c). Both spellings are gone.
   - `#if __AMDGCN_WAVEFRONT_SIZE == 64` therefore evaluates the undefined macro as 0 and **silently takes the wave32 branch** on a wave64 GPU (h08 exits 0).
   - History:
     - 6.4.1 release notes: "Stop using `__AMDGCN_WAVEFRONT_SIZE` and `warpSize` as compile-time constants." Also "The `__AMDGCN_WAVEFRONT_SIZE__` macro and `__AMDGCN_WAVEFRONT_SIZE` alias will be removed in an upcoming release." (https://rocm.docs.amd.com/en/docs-6.4.1/about/release-notes.html)
     - 7.0.0 release notes, llvm-project 20 "Upcoming changes": "`__AMDGCN_WAVEFRONT_SIZE__` macro and HIP's `warpSize` variable as `constexpr` are deprecated" (https://rocm.docs.amd.com/en/docs-7.0.0/about/release-notes.html)
     - By 10.0 both `__AMDGCN_WAVEFRONT_SIZE` and `__AMDGCN_WAVEFRONT_SIZE__` are gone [CE h08b, h08c].
   - The replacements still work:
     - `__builtin_amdgcn_wavefrontsize()` in device code [CE h08, h34].
     - The architecture macros `__GFX9__` and `__gfx942__`, which are defined in the gfx942 device pass [CE h07].
4. **`warpSize` is a device-side object, not `constexpr`.** [HDR] [CE]
   - Definition at `CLR`amd_warp_functions.h#L111-L117:
     `inline __device__ const struct { __device__ ... operator int() const noexcept { ... return __builtin_amdgcn_wavefrontsize(); ... } } warpSize{};`
   - `constexpr int W = warpSize;` fails: `error: constexpr variable 'W' must be initialized by a constant expression` (h02).
   - `__shared__ float partial[warpSize];` fails: `error: array size is not a constant expression` (h03).
   - These work:
     - Runtime use: `for (int off = warpSize / 2; ...)` and `threadIdx.x % warpSize` (h01).
     - `auto w = warpSize; int a = w;` (h05). Note that `auto` deduces the anonymous struct type, not `int`.
     - `min(int(warpSize), 32)` (h05).
   - All the `__shfl*` default `width` parameters are `int width = warpSize` (`CLR`amd_warp_functions.h#L151 onward).
   - [DOC] The HIP C++ language extensions page says that before ROCm 7.0 `warpSize` was a compile-time constant. From 7.0 it is "early folded by the compiler", so it still unrolls loops. Its value is 64 on gfx9 and 32 on gfx10 and later, and HIP does not support wave64 on gfx10+. (https://rocm.docs.amd.com/projects/HIP/en/docs-10.0.0/how-to/hip_cpp_language_extensions.html)
   - [DOC] The 7.0 changes page: "`warpSize` is no longer a `constexpr`" (https://rocm.docs.amd.com/projects/HIP/en/docs-10.0.0/hip-7-changes.html).
5. **All `*_sync` masks must be exactly 8-byte integers.** [HDR] [CE]
   - Each of these opens with `static_assert(__hip_internal::is_integral<MaskT>::value && sizeof(MaskT) == 8, "The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.");`:

     | Function | Line in `CLR`amd_warp_sync_functions.h |
     |---|---|
     | `__syncwarp(mask)` | L177 |
     | `__ballot_sync` | L188 |
     | `__all_sync` | L197 |
     | `__any_sync` | L205 |
     | `__match_any_sync` | L238 |
     | `__match_all_sync` | L264 |
     | `__shfl_sync` | L277 |
     | `__shfl_up_sync` | L287 |
     | `__shfl_down_sync` | L297 |
     | `__shfl_xor_sync` | L307 |
     | `__reduce_*_sync` | L327 onward |

   - Exact CE error for a 32-bit literal (h10):
     `amd_warp_sync_functions.h:307:62: error: static assertion failed due to requirement 'sizeof(unsigned int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.`
     - It is followed by `note: in instantiation of function template specialization '__shfl_xor_sync<unsigned int, float>' requested here`.
     - The `note: expression evaluates to '4 == 8'` is also present in T-HIP's capture.
   - **Fails:**
     - `0xffffffff` (h10)
     - `-1`, which deduces `int`. The error names `'sizeof(int) == 8'` (h11).
     - `unsigned mask = __activemask();` then `__all_sync(mask, ...)` (h14)
     - `__syncwarp(0xffffffffu)` (h16)
   - **Fails on wave32 targets too.** The check is on the type, not the architecture: h10b with `--offload-arch=gfx1100` gives the same error.
   - **Passes:**
     - `__activemask()` (returns `unsigned long long`)
     - `~0ull`
     - `UINT64_MAX`
     - `uint64_t{...}`
     - `0xffffffffffffffffull`
     - the unsuffixed `0xffffffffffffffff`, which on LP64 Linux is `unsigned long` (8 bytes) (h09, h12)
     - `__syncwarp()` with no argument (h15)
   - [DOC] The language extensions page says "All mask values returned or accepted by these built-ins are 64-bit unsigned integer values, even when compiled for a device with 32 threads per warp". The `_sync` variants are on by default since 7.0, and `HIP_DISABLE_WARP_SYNC_BUILTINS` turns them off. This matches the header comment at `CLR`amd_warp_sync_functions.h#L9-L14: introduced in 6.2 as a preview, enabled by default.
6. **`hipLaunchKernelGGL` is a statement macro by default.** [HDR] [CE]
   - Definition at `CLR`amd_hip_runtime.h#L221-L226:
     `#define hipLaunchKernelGGLInternal(kernelName, numBlocks, numThreads, memPerBlock, streamId, ...) do { kernelName<<<(numBlocks), (numThreads), (memPerBlock), (streamId)>>>(__VA_ARGS__); } while (0)`
     `#define hipLaunchKernelGGL(kernelName, ...) hipLaunchKernelGGLInternal((kernelName), __VA_ARGS__)`
   - Consequences, all [CE]:
     - Shared memory and stream are **mandatory**, unlike `<<<g,b>>>`. `hipLaunchKernelGGL(k, dim3(1), dim3(64), p)` gives `error: too few arguments provided to function-like macro invocation` (h36).
     - A zero-argument kernel is fine: `hipLaunchKernelGGL(ping, dim3(1), dim3(64), 0, 0)` (h37).
     - It **cannot be used as an expression**. `hipError_t e = hipLaunchKernelGGL(...)` gives `error: expected expression` (h19). Launch errors come from `hipGetLastError()`, as in CUDA.
     - A template kernel with a comma in its arguments breaks the macro. `hipLaunchKernelGGL(fill<float, 4>, ...)` gives `error: expected '>'` (h20). It works when wrapped as `HIP_KERNEL_NAME(fill<float, 4>)` (h21), where `#define HIP_KERNEL_NAME(...) __VA_ARGS__` (`CLR`amd_hip_runtime.h#L166).
   - With `-DHIP_TEMPLATE_KERNEL_LAUNCH` it becomes a function template that calls `hipLaunchKernel` (`CLR`amd_hip_runtime.h#L204-L219). Not used by the bank.
   - [DOC] The porting guide says the macro "expands to the `<<<>>>` syntax by default" (https://rocm.docs.amd.com/projects/HIP/en/docs-10.0.0/how-to/hip_porting_guide.html, section "Kernel launching").

7. **`-Werror=shorten-64-to-32` turns the silent 64→32 mask truncations (W1, W2) into gate errors.** [CE]
   - h13s (h13 plus the flag) exits with code 1:
     - `<source>:3:16: error: implicit conversion loses integer precision: 'unsigned long long' to 'unsigned int' [-Werror,-Wshorten-64-to-32]`, from `unsigned m = __ballot(...)`
     - the same error at `<source>:4:26`, from `__popc(__ballot(...))`
   - Clean snippets still pass with the flag: h09s, h17s, h24s and h35s all exit with code 0. The ROCm headers themselves raise nothing under it.
   - Adding it would be a gate-flag change, like `-Werror=unused-value`. Two cautions:
     - it also fires on any `size_t`/`long` → `int` narrowing in keys (for example `int n = v.size();`);
     - the whole HIP bank, plus the T-HIP seed kernels, must be re-run with it before adopting.

## 2. "Compiles but wrong": the engine or detectors must catch these, the gate cannot

Each item exits with code 0 under the gate flags.

| # | Pattern | Why it is wrong on gfx942 | Evidence |
|---|---|---|---|
| W1 | `__popc(__ballot(p))` | `__ballot` returns `unsigned long long`, and `__popc(unsigned int)` silently drops lanes 32-63. Use `__popcll`. | [CE h13]; [HDR] `CLR`amd_device_functions.h#L48-L53 (`__popc(unsigned int)`, `__popcll(unsigned long long)`) Gate-catchable with `-Werror=shorten-64-to-32` [CE h13s]. |
| W2 | `unsigned m = __ballot(p);` or `unsigned m = __activemask();` | Silent truncation. It only becomes a compile error once `m` is passed to a `*_sync` call (h14). | [CE h13, h14] Gate-catchable with `-Werror=shorten-64-to-32` [CE h13s]. |
| W3 | `#if __AMDGCN_WAVEFRONT_SIZE == 64` | The macro is undefined in 10.0, so the wave32 branch is taken. | [CE h08, h08b] |
| W4 | `warpSize` used in host code | Passes `-fsyntax-only --cuda-device-only`; fails `-fsyntax-only` on host and device and at host codegen. | [CE h04/h04b/h04c] |
| W5 | `__shared__` larger than 64 KiB on gfx942 | Passes `-fsyntax-only`, fails in the backend. | [CE h32/h32b] |
| W6 | A hard-coded 32: `threadIdx.x % 32`, `for (off = 16; ...)`, `__shfl_down(v, 16)` as the first step of a "full warp" reduction | Reduces only half of a 64-lane wavefront. Compiles fine. | [DOC] porting guide §warpSize: "Code should not assume a warp size of 32 or 64" |
| W7 | `1 << lane` or `1u << lane` building a lane mask | Undefined or zero for lane ≥ 32. The porting guide's "Lane masks bit-shift" section prescribes a 64-bit type (`lane_mask_t{1} << ...`). | [DOC] porting guide; not CE-tested, because it compiles by construction |
| W8 | Unchecked `hipError_t` | Warning only (§1.2). | [CE h22] |
| W9 | `hipify-perl` output keeps `0xffffffff` masks | hipify only renames identifiers (`k("__shfl_down_sync", "__shfl_down_sync", ...)`), so the mask literal is left 32-bit. *That* is then caught by the static_assert. Good teaching moment: "hipify is not enough". | [HDR] HIPIFY `bin/hipify-perl` L6015-6022 at `therock-10.0`; no `0xffffffff` rewrite rule exists in the script |

## 3. Runtime API: names that differ beyond `cuda` → `hip`

Source for everything in this section: HIPIFY's generated table, https://github.com/ROCm/HIPIFY/blob/therock-10.0/docs/reference/tables/CUDA_Runtime_API_functions_supported_by_HIP.md [DOC]. Signatures were cross-checked in `HIPH`hip_runtime_api.h [HDR].

**Functions**

| CUDA | HIP | Note |
|---|---|---|
| `cudaMallocHost` | `hipHostMalloc` | HIP also has `hipMallocHost`, but it is `HIP_DEPRECATED("use hipHostMalloc instead")` (`HIPH`hip_runtime_api.h#L4002-L4003). CE: `warning: 'hipMallocHost' is deprecated: use hipHostMalloc instead [-Wdeprecated-declarations]` (h29). |
| `cudaFreeHost` | `hipHostFree` | `hipFreeHost` also exists, at L4959, with no deprecation attribute. Its doc says "Frees page-locked memory"; `hipHostFree` (L4976) is the one HIPIFY emits. |
| `cudaHostAlloc` | `hipHostAlloc` | Plain rename; listed so nobody "fixes" it to `hipHostMalloc`. |
| `cudaThreadSynchronize` / `cudaThreadExit` | `hipDeviceSynchronize` / `hipDeviceReset` | CUDA-deprecated names. |
| `cudaThreadGetCacheConfig` / `cudaThreadSetCacheConfig` | `hipDeviceGetCacheConfig` / `hipDeviceSetCacheConfig` | |
| `cudaLaunch` | `hipLaunchByPtr` | |

**Types and enums**

| CUDA | HIP |
|---|---|
| `cudaDeviceProp` | `hipDeviceProp_t` |
| `cudaError` / `cudaError_t` | `hipError_t` |
| `cudaDeviceAttr` | `hipDeviceAttribute_t` |
| `cudaFuncCache` | `hipFuncCache_t` |
| `cudaLimit` | `hipLimit_t` |
| `cudaPointerAttributes` | `hipPointerAttribute_t` |
| `cudaUUID_t` | `hipUUID` |
| `cudaStreamAttr*` | `hipLaunchAttribute*` |

**Device attributes**

- `cudaDevAttrX` becomes `hipDeviceAttributeX`, not `hipDevAttrX`.
  - Example: `cudaDevAttrWarpSize` → `hipDeviceAttributeWarpSize`.
- Some names change beyond the prefix:

  | CUDA | HIP |
  |---|---|
  | `cudaDevAttrMultiProcessorCount` | `hipDeviceAttributeMultiprocessorCount` (lower-case p) |
  | `cudaDevAttrMaxSharedMemoryPerBlockOptin` | `hipDeviceAttributeSharedMemPerBlockOptin` |
  | `cudaDevAttrGlobalMemoryBusWidth` | `hipDeviceAttributeMemoryBusWidth` |

**Host-allocation flags**

| CUDA | HIP |
|---|---|
| `cudaHostAllocDefault` | `hipHostMallocDefault` |
| `cudaHostAllocMapped` | `hipHostMallocMapped` |
| `cudaHostAllocPortable` | `hipHostMallocPortable` |
| `cudaHostAllocWriteCombined` | `hipHostMallocWriteCombined` |

- `hipHostAllocDefault` also exists (`HIPH`hip_runtime_api.h#L895, L899).
- `cudaDeviceBlockingSync` → `hipDeviceScheduleBlockingSync`.

**Error codes**

| CUDA | HIP |
|---|---|
| `cudaErrorMemoryAllocation` | `hipErrorOutOfMemory` |
| `cudaErrorInitializationError` | `hipErrorNotInitialized` |
| `cudaErrorInvalidResourceHandle` | `hipErrorInvalidHandle` |
| `cudaErrorNoKernelImageForDevice` | `hipErrorNoBinaryForGpu` |
| `cudaErrorInvalidPtx` | `hipErrorInvalidKernelFile` |
| `cudaErrorInvalidKernelImage` | `hipErrorInvalidImage` |
| `cudaErrorLaunchTimeout` | `hipErrorLaunchTimeOut` (capital O) |
| `cudaErrorSymbolNotFound` | `hipErrorNotFound` |
| `cudaErrorECCUncorrectable` | `hipErrorECCNotCorrectable` |
| `cudaErrorCudartUnloading` | `hipErrorDeinitialized` |
| `cudaErrorDeviceUninitialized` | `hipErrorInvalidContext` |
| `cudaErrorMapBufferObjectFailed` / `cudaErrorUnmapBufferObjectFailed` | `hipErrorMapFailed` / `hipErrorUnmapFailed` |

**Plain prefix swaps**

These are plain swaps (verified in the table), so the bank can treat them as `cuda`→`hip`:

- `cudaMalloc`, `cudaFree`, `cudaMemcpy`, `cudaMemcpyAsync`, `cudaMemset`
- `cudaMallocManaged`, `cudaMemPrefetchAsync`, `cudaMemAdvise`
- `cudaMemcpyToSymbol`
- `cudaGetLastError`, `cudaPeekAtLastError`, `cudaGetErrorString`, `cudaGetErrorName`
- `cudaDeviceSynchronize`, `cudaGetDeviceProperties`, `cudaDeviceGetAttribute`
- `cudaStreamCreate[WithFlags]`, `cudaStreamSynchronize`, `cudaStreamDestroy`
- `cudaEventCreate[WithFlags]`, `cudaEventRecord`, `cudaEventSynchronize`, `cudaEventElapsedTime`, `cudaEventDestroy`
- `cudaLaunchKernel`, `cudaFuncSetAttribute`, `cudaOccupancyMaxActiveBlocksPerMultiprocessor`
- `cudaHostGetDevicePointer`
- Flags: `cudaStreamNonBlocking`, `cudaEventDisableTiming`, `cudaMemAttachGlobal`, `cudaMemcpyHostToDevice`

The stream/event and managed set is CE-verified in h26-h28.

**HIP-only extras worth one question each**

- **`hipDeviceProp_t::gcnArchName`** (`char[256]`, "AMD GCN Arch Name. HIP Only.") and **`maxSharedMemoryPerMultiProcessor`** ("Maximum Shared Memory Per CU. HIP Only.") (`HIPH`hip_runtime_api.h#L217-L218) [HDR, CE h06].
- **`hipGetDeviceProperties` is a macro** for `hipGetDevicePropertiesR0600` (L87). It is ABI versioned, and nothing changes for users.
- **`hipExtGetLastError`** (L2922). The 7.0 changes page says it gives the pre-7.0 `hipGetLastError` behaviour.
- **`hipMemcpyHtoD` / `DtoH` / `DtoD`** direction-specific copies. The porting guide says these "might be faster in some cases".
- **C++ typed overloads** (`HIPH`hip_runtime_api.h#L11019, L11050, L11066, L11085):
  - `template<class T> hipMalloc(T**, size_t)`, plus the same form for `hipHostMalloc`, `hipHostAlloc` and `hipMallocManaged`.
  - So `float* d; hipMalloc(&d, n)` needs no `(void**)` cast [CE h24, h26, h28].
  - The typed `hipHostMalloc` / `hipHostAlloc` overloads default `flags` (`unsigned int flags = hipHostMallocDefault` / `hipHostAllocDefault`, L11050-L11068). The C `hipHostMalloc(void**, size_t, unsigned)` at L4055 has no default.
  - The wrappers can be suppressed with `__HIP_DISABLE_CPP_FUNCTIONS__`.
- **`hipMallocManaged`'s flags default** to `hipMemAttachGlobal` (L4090-L4091) [CE h26].

## 4. Error handling

**`hipGetLastError` vs `hipPeekAtLastError`** [DOC] [HDR]

- [DOC] `hipGetLastError` "returns and resets that error to `hipSuccess`". `hipPeekAtLastError` "just returns the error without changing it". It is "the last actual HIP API error caught in the current thread". Prior to ROCm 7.0 it "might also return `hipSuccess` or `hipErrorNotReady`". (https://rocm.docs.amd.com/projects/HIP/en/docs-10.0.0/how-to/hip_runtime_api/error_handling.html)
- [DOC] The 7.0 release notes say `hipGetLastError` "now returns the error code which is the last actual error caught in the current thread" (https://rocm.docs.amd.com/en/docs-7.0.0/about/release-notes.html). The HIP 7 changes page says this matches CUDA, and that `hipExtGetLastError` keeps the old behaviour.
- [HDR] Doc comments at `HIPH`hip_runtime_api.h#L2900-L2934. `hipPeekAtLastError`: "Unlike hipGetLastError, this function does not reset the saved error code."

**Kernel launches**

- [DOC] "Every HIP runtime function, apart from launching kernels, has `hipError_t` as return type".
- The documented pattern is `HIP_CHECK(hipGetLastError())` after the launch, then `HIP_CHECK(hipDeviceSynchronize())`.

**HIP_CHECK: AMD's two documented versions are both flawed. The bank should define its own in ctx.**

- The porting guide version has a stray `)`: `hipGetErrorString(err))` in `projects/hip/docs/how-to/hip_porting_guide.rst` L596 at `therock-10.0`. It does not compile as printed.
- The error-handling page version prints the error but never exits.
- **Recommended ctx macro**, CE-verified in h24 under the gate flags:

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

- It needs `<cstdio>` and `<cstdlib>`.
- Using `do { } while (0)` keeps `if (x) HIP_CHECK(a); else ...` safe.

**Other 7.0 behaviour changes that affect lessons** [DOC] (https://rocm.docs.amd.com/projects/HIP/en/docs-10.0.0/hip-7-changes.html)

- Invalid streams are no longer validated and now segfault, as in CUDA 12+.
- Kernel launch config errors:
  - too many threads per block → `hipErrorInvalidConfiguration`;
  - zero grid → `hipErrorInvalidValue`;
  - excess shared memory → `hipErrorInvalidValue`.
- `hipFree` no longer waits on `hipMallocAsync` allocations.
- hipRTC is a separate library.
- Some STL headers were removed from HIP headers. Include `<cstdio>` and friends yourself, as h06 and h24 do.

## 5. Device-side facts

**Wavefront size and LDS** [DOC] (https://rocm.docs.amd.com/en/docs-10.0.0/reference/gpu-specs.html; header "AMD ROCm 10.0.0")

| GPU | LLVM target | Compute Units | Wavefront Size | LDS (KiB) | VGPR File (KiB) | GFXIP |
|---|---|---|---|---|---|---|
| MI300X | gfx942 | 304 (38 per XCD) | 64 | 64 | 512 | 9.4 |
| MI300A | gfx942 | 228 | 64 | 64 | 512 | 9.4 |
| MI325X | gfx942 | 304 | 64 | 64 | 512 | 9.4 |
| MI355X | gfx950 | 256 | 64 | 160 | 512 | 9.5 |
| RX 7900 XTX | gfx1100 | 96 | 32 or 64 | 128 | 768 | 11.0 |

- The column header is printed as "LDS (KiB)" with no "per CU". The header's `maxSharedMemoryPerMultiProcessor` comment says "Maximum Shared Memory Per CU".
- The backend limit on gfx942 is 65536 bytes per workgroup [CE h32b]: `local memory (65540) exceeds limit (65536)`.
- **Teach it as: 64 KiB of LDS per CU on gfx942, and one workgroup can use all 64 KiB.**
- RDNA hardware can run wave64, but HIP uses wave32 on gfx10+ [DOC language extensions].

**Cross-lane operations** [HDR] (`CLR`amd_warp_functions.h)

- `__ballot(int)` returns `unsigned long long` (L124). `__ballot64` is the same (L130).
- `__activemask()` is `__ballot(true)`, with the comment "threads in a wave do not make independent progress" (L134-L136).
- `__all` / `__any` return `int`.
- `__lane_id()` uses `mbcnt_lo`/`mbcnt_hi` (L139).
- The legacy maskless `__shfl` / `__shfl_up` / `__shfl_down` / `__shfl_xor` all exist with `int width = warpSize`. They are AMD's "native" spelling [CE h01, h17].

**Lane masks** [HDR] (`CLR`amd_device_functions.h#L660-L680)

- `__lanemask_lt()`, `__lanemask_gt()` and `__lanemask_eq()` all return `__hip_uint64_t`.
- Warp-aggregated atomic using `__lanemask_lt` + `__popcll` + `__ffsll` + `__shfl`: [CE h17].

**Bit intrinsics** [HDR] (`CLR`amd_device_functions.h#L48-L75)

- `__popc(unsigned)`, `__popcll(unsigned long long)`, `__clz`, `__clzll`, `__ffs`, `__ffsll`.
- `__fns64` / `__fns32` / `__fns` (L82-L150): `__fns` is a "Wrapper around __fns32() to make porting from CUDA easier".

**Synchronisation** [HDR]

- `__syncthreads()` is `__barrier(__CLK_GLOBAL_MEM_FENCE | __CLK_LOCAL_MEM_FENCE)` (`CLR`amd_device_functions.h#L720-L722).
- `__syncthreads_count`, `_and` and `_or` exist (L724-L734).
- `__syncwarp()` is a wave barrier plus a wavefront-scope acquire fence. `__syncwarp(mask)` requires a 64-bit mask (`CLR`amd_warp_sync_functions.h#L167-L182) [CE h15, h16].
- `__threadfence()` is an agent-scope fence. `__threadfence_block()` is workgroup scope (L683-L695).

**`__builtin_amdgcn_*`** [CE h34] (none needed for the bank, but they explain the headers)

- These are usable in device code: `__builtin_amdgcn_wavefrontsize()`, `__builtin_amdgcn_readfirstlane(int)`, `__builtin_amdgcn_ballot_w64(bool)`, and `__lane_id()`.
- The headers guard every builtin with the new `__builtin_amdgcn_is_invocable(...)`, falling back to `__builtin_trap()`.

**Atomics** [HDR] (`CLR`amd_hip_atomic.h)

- Every op has a `_system` variant, for example `atomicAdd_system`.
- **There are no `_block` variants.** A CUDA `atomicAdd_block` does not port by rename.
- `atomicAdd(float*)` is a relaxed agent-scope `__hip_atomic_fetch_add`. It is an `unsafeAtomicAdd` only under `-munsafe-fp-atomics` (`__AMDGCN_UNSAFE_FP_ATOMICS__`) (L243-L251).
- `atomicAdd(double*)` exists (L264).
- `atomicMax` / `atomicMin` exist for `float` and `double` (L488, L559, L579). Whether CUDA has a float `atomicMax` was not checked here. Do not write a question that depends on that difference.
- `atomicAddNoRet` is deprecated.
- [DOC] The compiler defaults to `-mno-unsafe-fp-atomics`. `unsafeAtomicAdd` and `safeAtomicAdd` force either mode. Fast FP atomics may round differently.
- CE: `atomicAdd` on float, double and `unsigned long long`, float `atomicMax`, and `atomicAdd_system` all compile (h30).

**Cooperative groups** [CE h35]

- `#include <hip/hip_cooperative_groups.h>`.
- `cg::tiled_partition<64>(block)` and `tile.shfl_down` compile for gfx942.
- [DOC] The 10.0.0 changelog adds `cooperative_groups::inclusive_scan` / `exclusive_scan`, and fixes `cooperative_groups::reduce()` for blocks whose `.y` or `.z` is not 1.

**`__launch_bounds__`** [DOC] (porting guide, "Porting from CUDA __launch_bounds__")

- The second parameter means `MIN_WARPS_PER_EXECUTION_UNIT`, not CUDA's min blocks per SM. In CU mode (CDNA), convert by dividing by `warpSize * 2`.
- `--maxregcount` is not supported by amdclang++.
- `__launch_bounds__(256)` compiles [CE h35].

**`__constant__` and `__device__` symbols** [HDR] [CE h25]

- `#define HIP_SYMBOL(X) X` (`CLR`amd_hip_runtime.h#L167). It is an identity macro, kept for portability with the nvcc path.
- A template `hipMemcpyToSymbol(const T& symbol, ...)` takes the variable directly (`HIPH`hip_runtime_api.h#L10394-L10399).
- So `hipMemcpyToSymbol(HIP_SYMBOL(taps), ...)` and `hipMemcpyToSymbol(hits, ...)` both compile.
- hipify-perl wraps symbol arguments in `HIP_SYMBOL(...)` (HIPIFY `bin/hipify-perl` L10036-L10101).

**Platform and pass macros** [CE h07] [DOC]

- `__HIP_PLATFORM_AMD__` is defined by amdclang++ with `-x hip`.
- `__HIP_DEVICE_COMPILE__` "can be used to replace the `__CUDA_ARCH__` macro" (porting guide).
- `__GFX9__` and `__gfx942__` are defined in the gfx942 device pass.
- `-fsyntax-only` with `-x hip --offload-arch=gfx942` runs the **device** pass: h08b's `__HIP_DEVICE_COMPILE__`-guarded `#error` fired. Host code is parsed too: h33's undeclared `cudaMalloc` in a host function fired. Deferred host/device diagnostics and backend limits are not emitted (§1.1).

**CUDA leftovers fail cleanly** [CE h33]

- `cudaMalloc` gives `error: use of undeclared identifier 'cudaMalloc'`.

## 6. Toolchain: hipcc, amdclang++, hipify

**hipcc** [DOC] (https://rocm.docs.amd.com/projects/HIPCC/en/docs-10.0.0/index.html and .../env.html, "HIPCC 1.1.1")

- It is "a compiler driver utility that will call `clang` or `nvcc`, depending on target", provided as "C++ executable versions of `hipcc` and `hipconfig`".
- Environment variables:
  - `HIP_PLATFORM` (`amd`/`nvidia`, auto-detected from `nvcc`)
  - `ROCM_PATH` (default `/opt/rocm`)
  - `HIP_CLANG_PATH` (default `ROCM_PATH/llvm/bin`)
  - `HIPCC_COMPILE_FLAGS_APPEND`
  - `HIPCC_VERBOSE`
- The Perl `hipcc.pl` and `hipconfig.pl` were deprecated in 6.4.1 and "removed in this release" in 7.0.0 (release notes for both versions).
- The porting guide says `hipcc` "invokes `amdclang++` (HIP-Clang)".
- **For the gate, call `amdclang++ -x hip` directly, as T-HIP did.**
  - The 10.0 install root is `/opt/rocm/core-10.0`, not `/opt/rocm`, so hipcc's `ROCM_PATH` default would need overriding.
  - `--rocm-path=/opt/rocm/core-10.0` is what T-HIP used.
  - Whether `/opt/rocm/core-10.0/bin/hipcc` exists in the `amdrocm-*10.0` packages was **not checked**. It is not needed.
- Porting guide: `hipconfig --cpp_config` gives the flags for building host-only HIP API code with a non-HIP compiler.

**hipify** [DOC] [HDR] (HIPIFY `therock-10.0`)

- `hipify-perl`
  - It is "perl-based script that heavily uses regular expressions, that is automatically generated from `hipify-clang`" (`docs/how-to/hipify-perl.rst`).
  - Usage: `hipify-perl square.cu -o square.cu.hip`.
  - Its listed advantages include "No checks for input source NVIDIA CUDA code for correctness required" and "No dependency on third party tools, including CUDA".
  - Its listed weaknesses include macro expansion, namespaces, some templates, and "Device or host function calls differentiation".
- `hipify-clang`
  - It is Clang-based and needs compilable CUDA plus a CUDA install.
  - Example: `./hipify-clang square.cu --cuda-path=/usr/local/cuda-12.9 -I /usr/local/cuda-12.9/samples/common/inc`.
  - Extra clang flags go after `--`, for example `-- -std=c++17`.
  - `--print-stats` and `--print-stats-csv` report statistics (`docs/how-to/hipify-clang.rst`).
- hipify-perl options (from the script's USAGE block):
  - `-inplace`: backs up to `.prehip`.
  - `-examine`: `-no-output` + `-print-stats`.
  - `-o=`
  - `-roc`
  - `-hip-kernel-execution-syntax`
  - `-cuda-kernel-execution-syntax`, which is the default.
- The porting guide also names `hipexamine-perl.sh`, which scans a tree.
- **Chevrons stay chevrons by default.** hipify-perl's `$cuda_kernel_execution_syntax = 1` (L89) keeps `<<<>>>`. Only `-hip-kernel-execution-syntax` rewrites to `hipLaunchKernelGGL(...)`. That rewrite wraps both dims in `dim3(...)`, fills the missing shared memory and stream with `0`, and wraps templated kernels in `HIP_KERNEL_NAME(...)` (L9989-L10011).
- **It rewrites includes:** `cuda_runtime.h` / `cuda.h` → `hip/hip_runtime.h` (L9935, L9941).
- **It does not touch mask literals or `warpSize` assumptions** (see W9). This is the core "porting is more than renaming" lesson.

## 7. What a porting curriculum must teach (mapped to the D-C "≥ 25 HIP-specific" requirement)

Every row is backed by a fact above. "Gate-checkable" means a wrong answer fails `-fsyntax-only`.

| Topic | Gate-checkable? | Facts |
|---|---|---|
| 64-bit `*_sync` masks (`__activemask()`, `~0ull`) | yes, by static_assert | §1.5 |
| `__ballot` / `__activemask` return 64 bits; `__popcll` not `__popc` | **no** by default (W1, W2); yes with `-Werror=shorten-64-to-32` (§1.7) | §2, §5 |
| `warpSize` is runtime, not constexpr; no `__shared__ x[warpSize]` | yes (h02, h03) | §1.4 |
| `warpSize` not in host code; query `hipDeviceAttributeWarpSize` / `prop.warpSize` | **no** under `-fsyntax-only` (W4) | §1.1, h06 |
| Wave64 vs wave32 (gfx942 = 64, gfx10+/RDNA = 32); never hard-code 32 | **no** (W6) | §5, §1.4 |
| `__AMDGCN_WAVEFRONT_SIZE` gone; use `__builtin_amdgcn_wavefrontsize()` / `__GFX9__` | **no** (W3) | §1.3 |
| Lane masks: `__lanemask_lt()` is 64-bit; `1ull << lane` | partly | §5, W7 |
| `hipLaunchKernelGGL`: five config args, statement-only, `HIP_KERNEL_NAME` | yes (h19, h20, h36) | §1.6 |
| `[[nodiscard]] hipError_t`; `HIP_CHECK`; `(void)` to discard | warning only, unless `-Werror=unused-value` | §1.2, §4 |
| `hipGetLastError` (resets) vs `hipPeekAtLastError` (does not); check after launch, then sync | no (semantic) | §4 |
| Renames beyond the prefix (`hipHostMalloc`, `hipHostFree`, `hipDeviceAttribute*`, `hipErrorOutOfMemory`, ...) | yes (undeclared identifier) | §3 |
| `hipMallocHost` deprecated → `hipHostMalloc` | warning only | §3, h29 |
| LDS = `__shared__`, 64 KiB on gfx942; dynamic `extern __shared__` + launch shared-memory arg | **no** for overflow (W5) | §5, h31, h32 |
| `HIP_SYMBOL` / `hipMemcpyToSymbol` | yes | §5, h25 |
| Atomics: `_system` yes, `_block` no; float/double `atomicMax`; unsafe FP atomics flag | partly | §5, h30 |
| `__launch_bounds__` second arg semantics; no `--maxregcount` | no | §5 |
| hipify-perl vs hipify-clang; chevrons kept by default; masks not fixed | no (concept) | §6 |
| Platform macros `__HIP_PLATFORM_AMD__`, `__HIP_DEVICE_COMPILE__` (vs `__CUDA_ARCH__`) | yes | §5, h07 |
| `hipDeviceProp_t::gcnArchName`, `maxSharedMemoryPerMultiProcessor` | yes | §3, h06 |
| Managed memory: `hipMallocManaged` (default `hipMemAttachGlobal`) + `hipMemPrefetchAsync` | yes | §3, h26 |
| Streams/events: `hipStreamCreateWithFlags(&s, hipStreamNonBlocking)`, `hipEventElapsedTime` | yes | h27 |
| Cooperative groups `tiled_partition<64>` | yes | h35 |

**Out of scope for the bank:** WMMA/rocWMMA. D-C excludes them, and T-HIP's `t7.hip` (`#include <rocwmma/rocwmma.hpp>`) is not in the CE toolchain.

## 8. Engine (E4-2) notes derived from the above

These were checked against `docs/CPP-CUDA-SPEC.md` rules C2, C4, C6, C7, C13 and D24 at `8b47c90`. Each HIP point below names the CUDA rule it extends.

- **`hipLaunchKernelGGL(k, g, b, shm, s, args...)` is equivalent to `k<<<g, b, shm, s>>>(args...)`.**
  - The `shm` and `s` arguments are mandatory in the macro form.
  - The first argument may be `HIP_KERNEL_NAME(...)`.
  - When normalising, strip `HIP_KERNEL_NAME(` `)` and the macro's own wrapping parentheses.
  - After rewriting to chevrons, CUDA rule C2 applies unchanged: trailing `0` / `0, 0` / `0, nullptr` are dropped, and `dim3(e)` → `e` in launch position. That absorbs hipify's `dim3(...)` wrappers and the mandatory `0, 0`.
- **C4 carries over** with the HIP names `hipMalloc`, `hipMallocManaged`, `hipHostMalloc`, `hipHostAlloc` and `hipMallocPitch`, where a cast on the first argument is dropped. This matches the typed C++ overloads (§3), which make the cast unnecessary.
- **C6 error-check macros.** Add `HIP_CHECK` to the closed set. `CHECK_HIP` / `hipCheck` are optional; no primary source here uses them. `M(e)` → `e` when `e` is a `hip*` call, and `(void)hipX(…)` → `hipX(…)`.
- **C7 status capture** applies to `hipError_t NAME = hipX(…);`. Never to `hipLaunchKernelGGL`, which is not an expression (h19).
- **The CUDA gate is a full compile; the HIP gate is not.** CUDA's D24 gate is `nvcc ... -c`, a full compile. The signed-off HIP gate is `-fsyntax-only`, so the deferred and backend gap in §1.1 is new to HIP. It is not inherited from CUDA.
- **`HIP_SYMBOL(x)` ≡ `x`.** That is literally the header definition.
- **Mask detector.** Accept `__activemask()`, `~0ull`, `~0ULL`, `0xffffffffffffffff[ull|ULL|ul|UL]?`, `UINT64_MAX`, `(unsigned long long)`-typed variables and `uint64_t`. Reject (hard error, matching the static_assert):
  - `0xffffffff[u|U]?`
  - `-1`
  - `~0u`
  - any `unsigned` / `int` / `uint32_t`-typed variable
- **`warpSize` default width (flips CUDA rule C13).** In CudaEngine, the default `__shfl*_sync` width is the literal `32` (C13). That is why `cuda_mas_09.a4`'s explicit `warpSize` is a policy reject ("warpSize treated as 32").
  - In HIP the header default is `int width = warpSize` (§1.4). So HipEngine must make the default width `warpSize`: `__shfl*(v, x)` ≡ `__shfl*(v, x, warpSize)`.
  - An explicit `32` is then *different*. On gfx942 it splits the 64-lane wave into two 32-lane segments.
  - A literal `64` equals `warpSize` *on gfx942 only*. The spec must pick a policy. Recommendation: accept `warpSize` and the default, and reject `32` and `64` as "hard-coded wave size".
- **Mask literal typing.** The engine already types integer literals per [lex.icon] with LP64 `long` (CPP-CUDA-SPEC numbers section). So the mask rule can be stated as "the mask expression's type has size 8". That is exactly the header's static_assert:
  - unsuffixed `0xffffffffffffffff` is `unsigned long` and passes;
  - `0xffffffff` is `unsigned int` and fails;
  - `-1` is `int` and fails.
- **Narrowing hard error.** With a 64-bit `__ballot`, `unsigned m = __ballot(p)` compiles (W2). If the engine wants this as a hard error, that is an engine policy, not the compiler's. The compiler hard-errors only on brace-init: `unsigned m{__ballot(p)}` gives `error: non-constant-expression cannot be narrowed from type 'unsigned long long' to 'unsigned int' in initializer list [-Wc++11-narrowing]` [CE h38]. Copy-init (`unsigned m = __ballot(p)`) becomes a gate error only with `-Werror=shorten-64-to-32` (§1.7, h13s).
- **`hipError_t` capture.** `hipError_t e = hipMalloc(...)` is valid. `hipError_t e = hipLaunchKernelGGL(...)` is a compile error (h19).

## 9. Sources (all primary)

**docs-10.0.0**

- https://rocm.docs.amd.com/projects/HIP/en/docs-10.0.0/how-to/hip_cpp_language_extensions.html (HIP 7.15.0)
- https://rocm.docs.amd.com/projects/HIP/en/docs-10.0.0/how-to/hip_porting_guide.html
- https://rocm.docs.amd.com/projects/HIP/en/docs-10.0.0/how-to/hip_runtime_api/error_handling.html
- https://rocm.docs.amd.com/projects/HIP/en/docs-10.0.0/hip-7-changes.html
- https://rocm.docs.amd.com/projects/HIPCC/en/docs-10.0.0/index.html and .../env.html
- https://rocm.docs.amd.com/en/docs-10.0.0/reference/gpu-specs.html
- https://rocm.docs.amd.com/en/docs-10.0.0/about/release-notes.html
- https://rocm.docs.amd.com/en/docs-10.0.0/release/changelog.html

**Earlier release notes (history)**

- https://rocm.docs.amd.com/en/docs-6.4.1/about/release-notes.html
- https://rocm.docs.amd.com/en/docs-7.0.0/about/release-notes.html

**Headers (tag `therock-10.0`)**

- https://github.com/ROCm/rocm-systems/tree/therock-10.0/projects/clr/hipamd/include/hip/amd_detail
  - `amd_warp_sync_functions.h`, `amd_warp_functions.h`, `amd_device_functions.h`, `amd_hip_runtime.h`, `amd_hip_atomic.h`
- https://github.com/ROCm/rocm-systems/blob/therock-10.0/projects/hip/include/hip/hip_runtime_api.h

**HIPIFY (tag `therock-10.0`)**

- https://github.com/ROCm/HIPIFY/blob/therock-10.0/bin/hipify-perl
- https://github.com/ROCm/HIPIFY/blob/therock-10.0/docs/how-to/hipify-perl.rst
- https://github.com/ROCm/HIPIFY/blob/therock-10.0/docs/how-to/hipify-clang.rst
- https://github.com/ROCm/HIPIFY/blob/therock-10.0/docs/reference/tables/CUDA_Runtime_API_functions_supported_by_HIP.md

**Compiler Explorer**

- `https://godbolt.org/api/compiler/hipclang-rocm-100000/compile`
- 50 snippets in total. Every one is self-contained public code intended for the bank, ctx or lessons, and nothing else was sent.
- Requests were spaced at least 2.5 s apart.
- Cache: a local cache (not committed). Raw results were kept locally.

## Appendix A. Compiler Explorer results (hipclang-rocm-100000 = ROCm 10.0.0 HIP-Clang)

Default flags: `-x hip --offload-arch=gfx942 -std=c++17 -fsyntax-only`. `code` is the compiler exit status. Diagnostics are the first error/warning lines with ANSI codes stripped; the CE path prefix `/opt/compiler-explorer/libs/rocm/10.0.0/include/hip/amd_detail/` is shortened to `amd_detail/`.

| Snippet | Flags (if not default) | code | First diagnostic(s) |
|---|---|---|---|
| h01_warpsize_runtime.hip |  | 0 | - |
| h02_warpsize_constexpr.hip |  | 1 | `<source>:3:17: error: constexpr variable 'W' must be initialized by a constant expression` |
| h03_warpsize_array_bound.hip |  | 1 | `<source>:3:28: error: array size is not a constant expression` |
| h04_warpsize_host.hip |  | 0 | - |
| h04b_warpsize_host_printf.hip |  | 0 | - |
| h04c_warpsize_host_printf_hostpass.hip | `-x hip --offload-arch=gfx942 -std=c++17 --cuda-host-only -S` | 1 | `<source>:3:34: error: reference to __device__ function 'operator int' in __host__ function` |
| h05_warpsize_auto_min.hip |  | 0 | - |
| h06_warpsize_host_query.hip |  | 0 | - |
| h07_macros_probe.hip |  | 0 | - |
| h08_amdgcn_wavefront_size_macro.hip |  | 0 | - |
| h08b_amdgcn_wavefront_size_defined.hip |  | 1 | `<source>:4:6: error: "__AMDGCN_WAVEFRONT_SIZE is not defined in the device pass"` |
| h08c_amdgcn_wavefront_size_dunder_defined.hip |  | 1 | `<source>:4:6: error: "__AMDGCN_WAVEFRONT_SIZE__ is not defined in the device pass"` |
| h09_mask64_ok.hip |  | 0 | - |
| h09s_mask64_ok_shorten.hip | `+ -Werror=shorten-64-to-32` | 0 | - |
| h10_mask32_literal_fail.hip |  | 1 | `amd_detail/amd_warp_sync_functions.h:307:62: error: static assertion failed due to requirement 'sizeof(unsigned int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| h10b_mask32_literal_fail_gfx1100.hip | `-x hip --offload-arch=gfx1100 -std=c++17 -fsyntax-only` | 1 | `amd_detail/amd_warp_sync_functions.h:307:62: error: static assertion failed due to requirement 'sizeof(unsigned int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| h11_mask_minus1_fail.hip |  | 1 | `amd_detail/amd_warp_sync_functions.h:205:62: error: static assertion failed due to requirement 'sizeof(int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.`<br>`amd_detail/amd_warp_sync_functions.h:188:62: error: static assertion failed due to requirement 'sizeof(int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| h12_mask_unsuffixed64.hip |  | 0 | - |
| h13_truncated_ballot_compiles.hip |  | 0 | - |
| h13s_truncated_ballot_compiles_shorten.hip | `+ -Werror=shorten-64-to-32` | 1 | `<source>:3:16: error: implicit conversion loses integer precision: 'unsigned long long' to 'unsigned int' [-Werror,-Wshorten-64-to-32]`<br>`<source>:4:26: error: implicit conversion loses integer precision: 'unsigned long long' to 'unsigned int' [-Werror,-Wshorten-64-to-32]` |
| h14_truncated_mask_then_sync_fail.hip |  | 1 | `amd_detail/amd_warp_sync_functions.h:197:62: error: static assertion failed due to requirement 'sizeof(unsigned int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.`<br>`amd_detail/amd_warp_sync_functions.h:188:62: error: static assertion failed due to requirement 'sizeof(unsigned int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| h15_syncwarp.hip |  | 0 | - |
| h16_syncwarp32_fail.hip |  | 1 | `amd_detail/amd_warp_sync_functions.h:177:62: error: static assertion failed due to requirement 'sizeof(unsigned int) == 8': The mask must be a 64-bit integer. Implicitly promoting a smaller integer is almost always an error.` |
| h17_lanemask_aggregated_atomic.hip |  | 0 | - |
| h17s_lanemask_aggregated_atomic_shorten.hip | `+ -Werror=shorten-64-to-32` | 0 | - |
| h18_launch_ggl_and_chevron.hip |  | 0 | - |
| h19_launch_ggl_as_expression_fail.hip |  | 1 | `<source>:4:18: error: expected expression` |
| h20_launch_ggl_template_fail.hip |  | 1 | `<source>:4:3: error: expected '>'`<br>`<source>:4:3: error: type name requires a specifier or qualifier` |
| h21_launch_ggl_template_kernel_name.hip |  | 0 | - |
| h22_unchecked_hipmalloc_warn.hip |  | 0 | `<source>:3:3: warning: ignoring return value of type 'hipError_t' declared with 'nodiscard' attribute [-Wunused-value]`<br>`<source>:4:3: warning: ignoring return value of type 'hipError_t' declared with 'nodiscard' attribute [-Wunused-value]` |
| h23_unchecked_hipmalloc_werror.hip | `+ -Werror=unused-result` | 0 | `<source>:3:3: warning: ignoring return value of type 'hipError_t' declared with 'nodiscard' attribute [-Wunused-value]`<br>`<source>:4:3: warning: ignoring return value of type 'hipError_t' declared with 'nodiscard' attribute [-Wunused-value]` |
| h23b_unchecked_hipmalloc_werror_unused_value.hip | `+ -Werror=unused-value` | 1 | `<source>:3:3: error: ignoring return value of type 'hipError_t' declared with 'nodiscard' attribute [-Werror,-Wunused-value]`<br>`<source>:4:3: error: ignoring return value of type 'hipError_t' declared with 'nodiscard' attribute [-Werror,-Wunused-value]` |
| h24_hip_check_macro.hip |  | 0 | - |
| h24s_hip_check_macro_shorten.hip | `+ -Werror=shorten-64-to-32` | 0 | - |
| h25_symbol_constant.hip |  | 0 | - |
| h26_managed_prefetch.hip |  | 0 | - |
| h27_streams_events.hip |  | 0 | - |
| h28_pinned_host_and_typed_malloc.hip |  | 0 | - |
| h29_mallochost_deprecated.hip |  | 0 | `<source>:2:42: warning: 'hipMallocHost' is deprecated: use hipHostMalloc instead [-Wdeprecated-declarations]` |
| h30_atomics.hip |  | 0 | - |
| h31_lds_dynamic_and_static.hip |  | 0 | - |
| h32_lds_over_64k_syntax_only.hip |  | 0 | - |
| h32b_lds_over_64k_device_codegen.hip | `-x hip --offload-arch=gfx942 -std=c++17 --cuda-device-only -S` | 1 | `<source>:2:17: error: local memory (65540) exceeds limit (65536) in 'too_big(float*)'` |
| h33_cuda_leftover_fail.hip |  | 1 | `<source>:2:31: error: use of undeclared identifier 'cudaMalloc'` |
| h34_amdgcn_builtins.hip |  | 0 | - |
| h35_launch_bounds_and_cg.hip |  | 0 | - |
| h35s_launch_bounds_and_cg_shorten.hip | `+ -Werror=shorten-64-to-32` | 0 | - |
| h36_launch_ggl_missing_shmem_stream_fail.hip |  | 1 | `<source>:4:3: error: too few arguments provided to function-like macro invocation`<br>`<source>:4:3: error: use of undeclared identifier 'hipLaunchKernelGGLInternal'` |
| h37_launch_ggl_no_kernel_args.hip |  | 0 | - |
| h38_ballot_brace_narrowing_fail.hip |  | 1 | `<source>:3:14: error: non-constant-expression cannot be narrowed from type 'unsigned long long' to 'unsigned int' in initializer list [-Wc++11-narrowing]` |

## Appendix B. Snippet sources (all intended as public bank/ctx/lesson material)

### h01_warpsize_runtime.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void warp_sum(const float* in, float* out) {
  float v = in[blockIdx.x * blockDim.x + threadIdx.x];
  for (int off = warpSize / 2; off > 0; off >>= 1)
    v += __shfl_down(v, off);
  int lane = threadIdx.x % warpSize;
  if (lane == 0) out[(blockIdx.x * blockDim.x + threadIdx.x) / warpSize] = v;
}
```

### h02_warpsize_constexpr.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(float* out) {
  constexpr int W = warpSize;
  out[threadIdx.x] = W;
}
```

### h03_warpsize_array_bound.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(float* out) {
  __shared__ float partial[warpSize];
  partial[threadIdx.x % 32] = out[threadIdx.x];
  __syncthreads();
  out[threadIdx.x] = partial[0];
}
```

### h04_warpsize_host.hip
```cpp
#include <hip/hip_runtime.h>
int lanes_on_host() { return warpSize; }
```

### h04b_warpsize_host_printf.hip
```cpp
#include <hip/hip_runtime.h>
#include <cstdio>
int main() { std::printf("%d\n", (int)warpSize); return 0; }
```

### h04c_warpsize_host_printf_hostpass.hip
```cpp
#include <hip/hip_runtime.h>
#include <cstdio>
int main() { std::printf("%d\n", (int)warpSize); return 0; }
```

### h05_warpsize_auto_min.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(int* out) {
  auto w = warpSize;
  int a = w;
  int b = min(int(warpSize), 32);
  out[threadIdx.x] = a + b;
}
```

### h06_warpsize_host_query.hip
```cpp
#include <hip/hip_runtime.h>
#include <cstdio>
int main() {
  int dev = 0, w = 0;
  hipDeviceProp_t prop;
  if (hipGetDeviceProperties(&prop, dev) != hipSuccess) return 1;
  if (hipDeviceGetAttribute(&w, hipDeviceAttributeWarpSize, dev) != hipSuccess) return 1;
  std::printf("%s warpSize=%d attr=%d lds/block=%zu lds/CU=%zu\n", prop.gcnArchName,
              prop.warpSize, w, prop.sharedMemPerBlock, prop.maxSharedMemoryPerMultiProcessor);
  return 0;
}
```

### h07_macros_probe.hip
```cpp
#include <hip/hip_runtime.h>
#if !defined(__HIP_PLATFORM_AMD__)
#error "no __HIP_PLATFORM_AMD__"
#endif
#if defined(__HIP_DEVICE_COMPILE__) && __HIP_DEVICE_COMPILE__
#  if !defined(__GFX9__)
#    error "device pass without __GFX9__"
#  endif
#  if !defined(__gfx942__)
#    error "device pass without __gfx942__"
#  endif
#endif
__global__ void k(int* out) { out[0] = 1; }
```

### h08_amdgcn_wavefront_size_macro.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(int* out) {
#if defined(__HIP_DEVICE_COMPILE__) && __HIP_DEVICE_COMPILE__
#  if __AMDGCN_WAVEFRONT_SIZE == 64
  out[0] = 64;
#  else
  out[0] = 32;
#  endif
#endif
  out[1] = __builtin_amdgcn_wavefrontsize();
}
```

### h08b_amdgcn_wavefront_size_defined.hip
```cpp
#include <hip/hip_runtime.h>
#if defined(__HIP_DEVICE_COMPILE__) && __HIP_DEVICE_COMPILE__
#  ifndef __AMDGCN_WAVEFRONT_SIZE
#    error "__AMDGCN_WAVEFRONT_SIZE is not defined in the device pass"
#  elif __AMDGCN_WAVEFRONT_SIZE != 64
#    error "__AMDGCN_WAVEFRONT_SIZE is not 64 on gfx942"
#  endif
#endif
__global__ void k(int* out) { out[0] = 1; }
```

### h08c_amdgcn_wavefront_size_dunder_defined.hip
```cpp
#include <hip/hip_runtime.h>
#if defined(__HIP_DEVICE_COMPILE__) && __HIP_DEVICE_COMPILE__
#  ifndef __AMDGCN_WAVEFRONT_SIZE__
#    error "__AMDGCN_WAVEFRONT_SIZE__ is not defined in the device pass"
#  endif
#endif
__global__ void k(int* out) { out[0] = 1; }
```

### h09_mask64_ok.hip
```cpp
#include <hip/hip_runtime.h>
#include <cstdint>
__global__ void k(float* out) {
  float v = out[threadIdx.x];
  unsigned long long full = __activemask();
  v += __shfl_down_sync(full, v, 16);
  v += __shfl_down_sync(~0ull, v, 8);
  v += __shfl_xor_sync(UINT64_MAX, v, 4);
  v += __shfl_sync(uint64_t{0xffffffffffffffff}, v, 0);
  v += __shfl_up_sync(0xffffffffffffffffull, v, 1);
  out[threadIdx.x] = v;
}
```

### h09s_mask64_ok_shorten.hip
```cpp
#include <hip/hip_runtime.h>
#include <cstdint>
__global__ void k(float* out) {
  float v = out[threadIdx.x];
  unsigned long long full = __activemask();
  v += __shfl_down_sync(full, v, 16);
  v += __shfl_down_sync(~0ull, v, 8);
  v += __shfl_xor_sync(UINT64_MAX, v, 4);
  v += __shfl_sync(uint64_t{0xffffffffffffffff}, v, 0);
  v += __shfl_up_sync(0xffffffffffffffffull, v, 1);
  out[threadIdx.x] = v;
}
```

### h10_mask32_literal_fail.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(float* out) {
  float v = out[threadIdx.x];
  v += __shfl_xor_sync(0xffffffff, v, 1);
  out[threadIdx.x] = v;
}
```

### h10b_mask32_literal_fail_gfx1100.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(float* out) {
  float v = out[threadIdx.x];
  v += __shfl_xor_sync(0xffffffff, v, 1);
  out[threadIdx.x] = v;
}
```

### h11_mask_minus1_fail.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(int* out) {
  out[threadIdx.x] = __any_sync(-1, out[threadIdx.x] > 0);
}
```

### h12_mask_unsuffixed64.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(int* out) {
  unsigned long long b = __ballot_sync(0xffffffffffffffff, out[threadIdx.x] > 0);
  out[threadIdx.x] = (int)(b & 1ull);
}
```

### h13_truncated_ballot_compiles.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(const int* in, int* out) {
  unsigned m = __ballot(in[threadIdx.x] > 0);
  int bad_count = __popc(__ballot(in[threadIdx.x] > 0));
  int good_count = __popcll(__ballot(in[threadIdx.x] > 0));
  out[threadIdx.x] = (int)m + bad_count + good_count;
}
```

### h13s_truncated_ballot_compiles_shorten.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(const int* in, int* out) {
  unsigned m = __ballot(in[threadIdx.x] > 0);
  int bad_count = __popc(__ballot(in[threadIdx.x] > 0));
  int good_count = __popcll(__ballot(in[threadIdx.x] > 0));
  out[threadIdx.x] = (int)m + bad_count + good_count;
}
```

### h14_truncated_mask_then_sync_fail.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(int* out) {
  unsigned mask = __activemask();
  out[threadIdx.x] = __all_sync(mask, out[threadIdx.x] != 0);
}
```

### h15_syncwarp.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(int* out) {
  __syncwarp();
  __syncwarp(__activemask());
  out[threadIdx.x] = 1;
}
```

### h16_syncwarp32_fail.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(int* out) {
  out[threadIdx.x] = 1;
  __syncwarp(0xffffffffu);
}
```

### h17_lanemask_aggregated_atomic.hip
```cpp
#include <hip/hip_runtime.h>
__device__ int append_index(int* counter) {
  unsigned long long active = __activemask();
  int leader = __ffsll((long long)active) - 1;
  int rank = __popcll(active & __lanemask_lt());
  int base = 0;
  if (rank == 0) base = atomicAdd(counter, __popcll(active));
  base = __shfl(base, leader);
  return base + rank;
}
__global__ void compact(const int* in, int* out, int* counter, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n && in[i] > 0) out[append_index(counter)] = in[i];
}
```

### h17s_lanemask_aggregated_atomic_shorten.hip
```cpp
#include <hip/hip_runtime.h>
__device__ int append_index(int* counter) {
  unsigned long long active = __activemask();
  int leader = __ffsll((long long)active) - 1;
  int rank = __popcll(active & __lanemask_lt());
  int base = 0;
  if (rank == 0) base = atomicAdd(counter, __popcll(active));
  base = __shfl(base, leader);
  return base + rank;
}
__global__ void compact(const int* in, int* out, int* counter, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n && in[i] > 0) out[append_index(counter)] = in[i];
}
```

### h18_launch_ggl_and_chevron.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void vadd(const float* a, const float* b, float* c, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) c[i] = a[i] + b[i];
}
void launch(const float* a, const float* b, float* c, int n, hipStream_t s) {
  dim3 block(256), grid((n + 255) / 256);
  hipLaunchKernelGGL(vadd, grid, block, 0, s, a, b, c, n);
  vadd<<<grid, block, 0, s>>>(a, b, c, n);
}
```

### h19_launch_ggl_as_expression_fail.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(int* p) { p[0] = 1; }
hipError_t launch(int* p) {
  hipError_t e = hipLaunchKernelGGL(k, dim3(1), dim3(64), 0, 0, p);
  return e;
}
```

### h20_launch_ggl_template_fail.hip
```cpp
#include <hip/hip_runtime.h>
template <typename T, int N> __global__ void fill(T* p) { p[threadIdx.x] = T(N); }
void launch(float* p) {
  hipLaunchKernelGGL(fill<float, 4>, dim3(1), dim3(64), 0, 0, p);
}
```

### h21_launch_ggl_template_kernel_name.hip
```cpp
#include <hip/hip_runtime.h>
template <typename T, int N> __global__ void fill(T* p) { p[threadIdx.x] = T(N); }
void launch(float* p) {
  hipLaunchKernelGGL(HIP_KERNEL_NAME(fill<float, 4>), dim3(1), dim3(64), 0, 0, p);
}
```

### h22_unchecked_hipmalloc_warn.hip
```cpp
#include <hip/hip_runtime.h>
void alloc(float** p, size_t n) {
  hipMalloc(p, n * sizeof(float));
  hipGetLastError();
}
```

### h23_unchecked_hipmalloc_werror.hip
```cpp
#include <hip/hip_runtime.h>
void alloc(float** p, size_t n) {
  hipMalloc(p, n * sizeof(float));
  hipGetLastError();
}
```

### h23b_unchecked_hipmalloc_werror_unused_value.hip
```cpp
#include <hip/hip_runtime.h>
void alloc(float** p, size_t n) {
  hipMalloc(p, n * sizeof(float));
  hipGetLastError();
}
```

### h24_hip_check_macro.hip
```cpp
#include <hip/hip_runtime.h>
#include <cstdio>
#include <cstdlib>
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
__global__ void scale(float* x, float a, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) x[i] *= a;
}
int main() {
  const int n = 1 << 20;
  float* d = nullptr;
  HIP_CHECK(hipMalloc(&d, n * sizeof(float)));
  scale<<<(n + 255) / 256, 256>>>(d, 2.0f, n);
  HIP_CHECK(hipGetLastError());
  HIP_CHECK(hipDeviceSynchronize());
  (void)hipPeekAtLastError();
  HIP_CHECK(hipFree(d));
  return 0;
}
```

### h24s_hip_check_macro_shorten.hip
```cpp
#include <hip/hip_runtime.h>
#include <cstdio>
#include <cstdlib>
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
__global__ void scale(float* x, float a, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) x[i] *= a;
}
int main() {
  const int n = 1 << 20;
  float* d = nullptr;
  HIP_CHECK(hipMalloc(&d, n * sizeof(float)));
  scale<<<(n + 255) / 256, 256>>>(d, 2.0f, n);
  HIP_CHECK(hipGetLastError());
  HIP_CHECK(hipDeviceSynchronize());
  (void)hipPeekAtLastError();
  HIP_CHECK(hipFree(d));
  return 0;
}
```

### h25_symbol_constant.hip
```cpp
#include <hip/hip_runtime.h>
__constant__ float taps[9];
__device__ int hits;
__global__ void conv(const float* in, float* out, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i >= 4 && i < n - 4) {
    float acc = 0.0f;
    for (int t = 0; t < 9; ++t) acc += taps[t] * in[i + t - 4];
    out[i] = acc;
  }
}
hipError_t upload(const float* h_taps) {
  hipError_t e = hipMemcpyToSymbol(HIP_SYMBOL(taps), h_taps, 9 * sizeof(float));
  if (e != hipSuccess) return e;
  int zero = 0;
  return hipMemcpyToSymbol(hits, &zero, sizeof(int));
}
```

### h26_managed_prefetch.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void inc(int* x, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) x[i] += 1;
}
hipError_t run(int n) {
  int* x = nullptr;
  hipError_t e = hipMallocManaged(&x, n * sizeof(int));
  if (e != hipSuccess) return e;
  for (int i = 0; i < n; ++i) x[i] = i;
  e = hipMemPrefetchAsync(x, n * sizeof(int), 0, 0);
  if (e != hipSuccess) return e;
  inc<<<(n + 255) / 256, 256>>>(x, n);
  e = hipDeviceSynchronize();
  (void)hipFree(x);
  return e;
}
```

### h27_streams_events.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void touch(float* p, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) p[i] = 1.0f;
}
hipError_t timed(float* d, const float* h_src, int n, float* ms) {
  hipStream_t s;
  hipEvent_t t0, t1;
  hipError_t e;
  if ((e = hipStreamCreateWithFlags(&s, hipStreamNonBlocking)) != hipSuccess) return e;
  if ((e = hipEventCreate(&t0)) != hipSuccess) return e;
  if ((e = hipEventCreate(&t1)) != hipSuccess) return e;
  if ((e = hipEventRecord(t0, s)) != hipSuccess) return e;
  if ((e = hipMemcpyAsync(d, h_src, n * sizeof(float), hipMemcpyHostToDevice, s)) != hipSuccess) return e;
  hipLaunchKernelGGL(touch, dim3((n + 255) / 256), dim3(256), 0, s, d, n);
  if ((e = hipEventRecord(t1, s)) != hipSuccess) return e;
  if ((e = hipEventSynchronize(t1)) != hipSuccess) return e;
  if ((e = hipEventElapsedTime(ms, t0, t1)) != hipSuccess) return e;
  (void)hipEventDestroy(t0);
  (void)hipEventDestroy(t1);
  return hipStreamDestroy(s);
}
```

### h28_pinned_host_and_typed_malloc.hip
```cpp
#include <hip/hip_runtime.h>
hipError_t pinned(int n) {
  float* h = nullptr;
  float* d = nullptr;
  hipError_t e = hipHostMalloc(&h, n * sizeof(float), hipHostMallocDefault);
  if (e != hipSuccess) return e;
  e = hipMalloc(&d, n * sizeof(float));
  if (e != hipSuccess) return e;
  e = hipMemcpy(d, h, n * sizeof(float), hipMemcpyHostToDevice);
  (void)hipFree(d);
  (void)hipHostFree(h);
  return e;
}
```

### h29_mallochost_deprecated.hip
```cpp
#include <hip/hip_runtime.h>
hipError_t old_pinned(void** p) { return hipMallocHost(p, 1024); }
```

### h30_atomics.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void stats(const float* x, float* sum, double* dsum, float* mx,
                      unsigned long long* cnt, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) {
    atomicAdd(sum, x[i]);
    atomicAdd(dsum, (double)x[i]);
    atomicMax(mx, x[i]);
    atomicAdd(cnt, 1ull);
    atomicAdd_system(sum, 0.0f);
  }
}
```

### h31_lds_dynamic_and_static.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void tile_sum(const float* in, float* out, int n) {
  extern __shared__ float dyn[];
  __shared__ float fixed[256];
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  dyn[threadIdx.x] = i < n ? in[i] : 0.0f;
  fixed[threadIdx.x] = dyn[threadIdx.x];
  __syncthreads();
  for (int s = blockDim.x / 2; s > 0; s >>= 1) {
    if (threadIdx.x < s) fixed[threadIdx.x] += fixed[threadIdx.x + s];
    __syncthreads();
  }
  if (threadIdx.x == 0) out[blockIdx.x] = fixed[0];
}
void launch(const float* in, float* out, int n) {
  hipLaunchKernelGGL(tile_sum, dim3((n + 255) / 256), dim3(256), 256 * sizeof(float), 0, in, out, n);
}
```

### h32_lds_over_64k_syntax_only.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void too_big(float* out) {
  __shared__ float lds[16384 + 1];
  lds[threadIdx.x] = out[threadIdx.x];
  __syncthreads();
  out[threadIdx.x] = lds[16384 - threadIdx.x];
}
```

### h32b_lds_over_64k_device_codegen.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void too_big(float* out) {
  __shared__ float lds[16384 + 1];
  lds[threadIdx.x] = out[threadIdx.x];
  __syncthreads();
  out[threadIdx.x] = lds[16384 - threadIdx.x];
}
```

### h33_cuda_leftover_fail.hip
```cpp
#include <hip/hip_runtime.h>
void alloc(float** p) { (void)cudaMalloc((void**)p, 64); }
```

### h34_amdgcn_builtins.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(int* out) {
  int lane = __lane_id();
  int first = __builtin_amdgcn_readfirstlane(out[threadIdx.x]);
  int wave = __builtin_amdgcn_wavefrontsize();
  unsigned long long b = __builtin_amdgcn_ballot_w64(lane & 1);
  out[threadIdx.x] = first + wave + (int)(b >> 32) + __popcll(b);
}
```

### h35_launch_bounds_and_cg.hip
```cpp
#include <hip/hip_runtime.h>
#include <hip/hip_cooperative_groups.h>
namespace cg = cooperative_groups;
__global__ void __launch_bounds__(256) red(const float* in, float* out) {
  cg::thread_block block = cg::this_thread_block();
  cg::thread_block_tile<64> wave = cg::tiled_partition<64>(block);
  float v = in[block.group_index().x * 256 + block.thread_rank()];
  for (int off = wave.size() / 2; off > 0; off >>= 1) v += wave.shfl_down(v, off);
  block.sync();
  if (wave.thread_rank() == 0) atomicAdd(out, v);
}
```

### h35s_launch_bounds_and_cg_shorten.hip
```cpp
#include <hip/hip_runtime.h>
#include <hip/hip_cooperative_groups.h>
namespace cg = cooperative_groups;
__global__ void __launch_bounds__(256) red(const float* in, float* out) {
  cg::thread_block block = cg::this_thread_block();
  cg::thread_block_tile<64> wave = cg::tiled_partition<64>(block);
  float v = in[block.group_index().x * 256 + block.thread_rank()];
  for (int off = wave.size() / 2; off > 0; off >>= 1) v += wave.shfl_down(v, off);
  block.sync();
  if (wave.thread_rank() == 0) atomicAdd(out, v);
}
```

### h36_launch_ggl_missing_shmem_stream_fail.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(int* p) { p[threadIdx.x] = 1; }
void launch(int* p) {
  hipLaunchKernelGGL(k, dim3(1), dim3(64), p);
}
```

### h37_launch_ggl_no_kernel_args.hip
```cpp
#include <hip/hip_runtime.h>
__device__ int flag;
__global__ void ping() { flag = 1; }
void launch() {
  hipLaunchKernelGGL(ping, dim3(1), dim3(64), 0, 0);
  ping<<<1, 64>>>();
}
```

### h38_ballot_brace_narrowing_fail.hip
```cpp
#include <hip/hip_runtime.h>
__global__ void k(const int* in, int* out) {
  unsigned m{__ballot(in[threadIdx.x] > 0)};
  out[threadIdx.x] = (int)m;
}
```

