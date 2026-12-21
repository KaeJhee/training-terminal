# HIP CHEATSHEET

  <<dim>>Porting table from CUDA to HIP. Target: ROCm 10.0, gfx942 (the MI300
  series). No GPU runs in this page: answers are graded on their
  structure. Write the statements the prompt names; a variable that only
  names part of one is usually fine too.<</dim>>

  In the CUDA -> HIP blocks the plain line is CUDA and the <<teal>>→<</teal>> line under
  it is HIP. A name missing here is usually a <<bold>>prefix swap<</bold>>: change
  <<amber>>cuda<</amber>> to <<amber>>hip<</amber>> and keep the arguments.

# THE SAME THING, TWO NAMES

  AMD documents use their own words for the same ideas.

    <<dim>>// CUDA word     AMD word<</dim>>
    warp             wavefront
    shared memory    LDS (see below)
    block            workgroup
    thread           work-item
    SM               CU

  A wavefront is a wave for short, and CU is a compute unit. LDS stands
  for local data share. It is still declared <<amber>>__shared__<</amber>>.

# BUILD

    <<dim>>// CUDA -> HIP<</dim>>
    #include <cuda_runtime.h>
    <<teal>>→<</teal>> #include <hip/hip_runtime.h>
    nvcc -arch=sm_80
    <<teal>>→<</teal>> amdclang++ -x hip \
        --offload-arch=gfx942

  One header covers the runtime calls and the device built-ins. <<purple>>hipcc<</purple>>
  is a wrapper that calls amdclang++ for you. gfx942 is wave64: its
  wavefronts have 64 lanes.

# ERRORS

    <<dim>>// CUDA -> HIP<</dim>>
    cudaError_t
    <<teal>>→<</teal>> hipError_t
    cudaSuccess
    <<teal>>→<</teal>> hipSuccess
    cudaGetErrorString(e)
    <<teal>>→<</teal>> hipGetErrorString(e)
    cudaErrorMemoryAllocation
    <<teal>>→<</teal>> hipErrorOutOfMemory
    cudaErrorInvalidResourceHandle
    <<teal>>→<</teal>> hipErrorInvalidHandle
    CUDA_CHECK(e)
    <<teal>>→<</teal>> HIP_CHECK(e)

  <<teal>>hipError_t<</teal>> is marked nodiscard: a call whose result you do not use
  draws a compiler warning. The prefix swaps <<amber>>hipErrorMemoryAllocation<</amber>>
  and <<amber>>hipErrorInvalidResourceHandle<</amber>> compile, with the same values, but
  they are <<bold>>deprecated<</bold>>: kept for old code, not for new code. The
  compiler does not warn about these two. Worse, when it meets one of
  the two CUDA names, its "did you mean" hint offers the deprecated one.

# DEVICE MEMORY

    <<dim>>// CUDA -> HIP: prefix swaps<</dim>>
    cudaMalloc, cudaFree
    <<teal>>→<</teal>> hipMalloc, hipFree
    cudaMemcpy
    <<teal>>→<</teal>> hipMemcpy
    cudaMemset, cudaMemsetAsync
    <<teal>>→<</teal>> hipMemset, hipMemsetAsync
    cudaMallocManaged
    <<teal>>→<</teal>> hipMallocManaged
    cudaMemPrefetchAsync
    <<teal>>→<</teal>> hipMemPrefetchAsync

    <<dim>>// CUDA -> HIP: a device symbol<</dim>>
    cudaMemcpyToSymbol(sym, p, n)
    <<teal>>→<</teal>> hipMemcpyToSymbol(
        HIP_SYMBOL(sym), p, n)

  <<amber>>HIP_SYMBOL<</amber>>(x) is just x. AMD's porting tool writes it so the same
  source also builds for NVIDIA.

# PINNED HOST MEMORY

    <<dim>>// CUDA -> HIP<</dim>>
    cudaMallocHost(p, n)
    <<teal>>→<</teal>> hipHostMalloc(p, n)
    cudaHostAlloc(p, n,
        cudaHostAllocMapped)
    <<teal>>→<</teal>> hipHostMalloc(p, n,
        hipHostMallocMapped)
    <<teal>>→<</teal>> hipHostAlloc(p, n,
        hipHostAllocMapped)
    cudaFreeHost(p)
    <<teal>>→<</teal>> hipHostFree(p)

  The swap <<purple>>hipMallocHost<</purple>> is deprecated: the compiler says to use
  <<purple>>hipHostMalloc<</purple>>. <<purple>>hipHostAlloc<</purple>> and <<purple>>hipFreeHost<</purple>> are swaps that are
  still current, and the two mapped flags have the same value. On AMD,
  pinned memory is mapped into every GPU's address space even without
  the flag.

# DEVICE QUERIES

    <<dim>>// CUDA -> HIP: renamed<</dim>>
    cudaDeviceProp
    <<teal>>→<</teal>> hipDeviceProp_t
    cudaDevAttrWarpSize
    <<teal>>→<</teal>> hipDeviceAttributeWarpSize

  The whole attribute family is renamed the same way: DevAttr becomes
  DeviceAttribute. <<teal>>hipDeviceProp_t<</teal>> adds a field CUDA does not have,
  <<amber>>gcnArchName<</amber>>, the GPU's target name.

# LAUNCH

    <<dim>>// CUDA -> HIP<</dim>>
    k<<<g, b, shm, st>>>(args)
    <<teal>>→<</teal>> k<<<g, b, shm, st>>>(args)
    <<teal>>→<</teal>> hipLaunchKernelGGL(k, g, b,
        shm, st, args)

  Both HIP forms are the same launch. The macro needs all five values
  before the kernel's own arguments: write 0 for no shared memory and 0
  for the default stream. A template kernel with a comma in its
  arguments goes inside <<amber>>HIP_KERNEL_NAME<</amber>>(...).

# WAVE SIZE

    <<dim>>// CUDA -> HIP<</dim>>
    threadIdx.x % 32
    <<teal>>→<</teal>> threadIdx.x % warpSize
    for (int d = 16; ...)
    <<teal>>→<</teal>> for (int d = warpSize / 2; ...)
    constexpr int W = 32;
    <<teal>>→<</teal>> no constant: read warpSize

  <<amber>>warpSize<</amber>> is 64 on gfx942 and 32 on RDNA, AMD's gaming GPUs. Since
  ROCm 7.0 it is a run-time value, not a constexpr, and it exists only
  in device code.

# LANE MASKS

    <<dim>>// CUDA -> HIP<</dim>>
    __shfl_down_sync(0xffffffff,
        v, d)
    <<teal>>→<</teal>> __shfl_down_sync(~0ull, v, d)
    <<teal>>→<</teal>> __shfl_down(v, d)
    unsigned m =
        __ballot_sync(mask32, p);
    <<teal>>→<</teal>> unsigned long long m =
        __ballot_sync(mask64, p);
    __popc(m), __ffs(m)
    <<teal>>→<</teal>> __popcll(m), __ffsll(m)
    1u << lane
    <<teal>>→<</teal>> 1ull << lane
    <<teal>>→<</teal>> uint64_t{1} << lane

  Every HIP lane mask is 64 bits, on wave32 GPUs too. A 32-bit mask
  argument does not compile. A 32-bit variable or <<purple>>__popc<</purple>> does compile,
  and silently loses lanes 32 to 63. <<blue>>1ul<</blue>> is not a fix: it is 4 bytes
  on Windows.

  The _sync functions are on by default since ROCm 7.0. Code built with
  -DHIP_DISABLE_WARP_SYNC_BUILTINS loses all of them. <<bold>>hipify-perl<</bold>>,
  the script that renames CUDA code to HIP, keeps the _sync names and
  their 32-bit masks, so you fix the masks by hand.

# ATOMICS, LDS, LAUNCH BOUNDS

    <<dim>>// CUDA -> HIP<</dim>>
    atomicAdd_block(p, v)
    <<teal>>→<</teal>> atomicAdd(p, v)
    48 KiB static __shared__ default
    <<teal>>→<</teal>> 64 KiB of LDS on gfx942
    __launch_bounds__(T,
        minBlocksPerSM)
    <<teal>>→<</teal>> __launch_bounds__(T,
        minWavesPerEU)

  HIP has no _block atomics; the _system ones exist. The compiler
  checks the LDS limit only when it generates code. The second launch
  bound counts waves per execution unit, not blocks, so never copy the
  CUDA number across.

# HIP_CHECK

  HIP does not ship this macro. Questions that ask for <<purple>>HIP_CHECK<</purple>> mean
  this one: it runs the call once and, on an error, prints it and exits.
  It needs the headers cstdio and cstdlib. See <<qid:hip_intro_01>>.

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

  WMMA, tensor-core and rocWMMA code is not part of this track.
