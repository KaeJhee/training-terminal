# HIP · TIER 1 CONCEPTS (INTRODUCTORY)

  <<dim>>Read this once. The first ten questions move small pieces of CUDA to
  HIP: names, error checks, launches, and the group of threads AMD calls
  a wavefront.<</dim>>

  <<bold>>HIP<</bold>> is AMD's C++ for GPUs. It was designed so CUDA code can move to
  it with small edits: grids, blocks, threads and kernels mean the same
  thing and keep their names. <<bold>>ROCm<</bold>> is AMD's software platform: the
  compiler, the HIP runtime library and the tools around them.

  Moving code from one platform to another is called <<bold>>porting<</bold>>. This
  whole track is taught that way: first the CUDA line, then the HIP one.

# SAME KERNEL, NEW HEADER

  Two things change in every file: the header you include and the
  command that builds it.

    <<dim>>// CUDA<</dim>>
    <<amber>>#include<</amber>> <cuda_runtime.h>
    <<dim>>// nvcc -arch=sm_80 app.cu<</dim>>

    <<dim>>// HIP<</dim>>
    <<amber>>#include<</amber>> <hip/hip_runtime.h>
    <<dim>>// amdclang++ -x hip<</dim>>
    <<dim>>//   --offload-arch=gfx942 app.hip<</dim>>

  amdclang++ is ROCm's compiler. <<bold>>gfx942<</bold>> names the GPU to build for,
  the way sm_80 does for NVIDIA: it is the MI300 series, the target of
  this track. The kernel itself does not change at all.

    <<dim>>// CUDA and HIP<</dim>>
    <<amber>>__global__<</amber>> <<teal>>void<</teal>> halve(<<teal>>float<</teal>>* v,
                          <<teal>>int<</teal>> count) {
        <<teal>>int<</teal>> k = blockIdx.x * blockDim.x
              + threadIdx.x;
        <<amber>>if<</amber>> (k < count) v[k] *= <<blue>>0.5f<</blue>>;
    }

  <<amber>>__global__<</amber>>, <<amber>>__device__<</amber>>, <<amber>>__host__<</amber>> and the index variables all
  carry over, including the pair <<amber>>__host__ __device__<</amber>> for a function
  both sides may call.

# THE RUNTIME API: SWAP THE PREFIX

  The <<bold>>runtime API<</bold>> is the set of host functions that allocate, copy
  and wait. For most of them the port is a <<bold>>prefix swap<</bold>>: <<amber>>cuda<</amber>>
  becomes <<amber>>hip<</amber>>, and the arguments stay as they were.

    <<dim>>// CUDA<</dim>>
    <<purple>>cudaMemcpy<</purple>>(d_ids, h_ids, bytes,
        cudaMemcpyHostToDevice);
    <<purple>>cudaFree<</purple>>(d_ids);

    <<dim>>// HIP<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMemcpy<</purple>>(d_ids, h_ids,
        bytes, hipMemcpyHostToDevice));
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipFree<</purple>>(d_ids));

  <<purple>>HIP_CHECK<</purple>> tests the result of a call; it is explained below.

  Two groups of names need more care. Some swaps exist but are
  <<bold>>deprecated<</bold>>: they still compile, and new code should not use them.

    <<dim>>// CUDA name, then the HIP name<</dim>>
    cudaMallocHost
      hipHostMalloc
      <<dim>>(not hipMallocHost)<</dim>>
    cudaErrorMemoryAllocation
      hipErrorOutOfMemory
      <<dim>>(not hipErrorMemoryAllocation)<</dim>>

  Others were renamed, so the swap does not exist at all.

    <<dim>>// CUDA name, then the HIP name<</dim>>
    cudaDeviceProp
      hipDeviceProp_t
    cudaDevAttrPciBusId
      hipDeviceAttributePciBusId

  Type <<purple>>cheatsheet<</purple>> for the full porting table.

# PINNED HOST MEMORY

  Ordinary host memory is <<bold>>pageable<</bold>>: the operating system may move it
  at any time. <<bold>>Pinned<</bold>> memory is locked in place, so the GPU can copy
  to and from it directly. <<bold>>Mapped<</bold>> pinned memory also has an address
  the GPU can use, so a kernel can read it with no copy at all.

  CUDA allocates it with <<purple>>cudaHostAlloc<</purple>>, whose last argument is a flag
  for the kind of pinned memory. This flag, write-combined, makes a
  buffer the CPU only writes and the GPU reads.

    <<dim>>// CUDA<</dim>>
    <<teal>>int<</teal>>* h_in = <<amber>>nullptr<</amber>>;
    <<purple>>cudaHostAlloc<</purple>>(&h_in, bytes,
        cudaHostAllocWriteCombined);

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>>* h_in = <<amber>>nullptr<</amber>>;
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipHostMalloc<</purple>>(&h_in,
        bytes,
        hipHostMallocWriteCombined));

  In HIP the call is <<purple>>hipHostMalloc<</purple>> and its flags start with the same
  word, hipHostMalloc. The mapped flag ends in Mapped. Pinned memory goes
  back through <<purple>>hipHostFree<</purple>>, never through <<purple>>hipFree<</purple>>, which is for
  device memory.

# ERRORS: STATUS VALUES AND HIP_CHECK

  Almost every runtime call returns a <<teal>>hipError_t<</teal>>; <<amber>>hipSuccess<</amber>> means
  it worked. CUDA lets you ignore a status in silence. HIP does not: its
  error type is marked <<bold>>nodiscard<</bold>>, a C++17 mark that makes the
  compiler warn when a returned value is thrown away.

    <<dim>>// CUDA: ignored, no warning<</dim>>
    <<purple>>cudaMemset<</purple>>(d_ids, <<blue>>0<</blue>>, bytes);

    <<dim>>// HIP: checked<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMemset<</purple>>(d_ids, <<blue>>0<</blue>>,
                        bytes));

  <<purple>>HIP_CHECK<</purple>> is a <<bold>>macro<</bold>>, a named piece of text the compiler pastes
  in before it compiles. It runs the call once and, if the status is an
  error, prints the error name and exits. HIP does not ship one; this
  track uses the definition at the end of the cheatsheet, already in
  place for every question.

  Sometimes ignoring is right, for example in cleanup code that is
  already handling a failure. Then cast the call to <<teal>>void<</teal>>: the warning
  goes away, and the reader sees you meant it.

    <<dim>>// HIP: ignored on purpose<</dim>>
    (<<teal>>void<</teal>>)<<purple>>hipEventDestroy<</purple>>(ev);

# LAUNCHING A KERNEL

  CUDA's triple chevrons work in HIP unchanged.

    <<dim>>// CUDA and HIP<</dim>>
    halve<<<blocks, 128>>>(d_v, count);

  HIP also has a launch macro, and ported code is full of it. The name
  is <<purple>>hipLaunchKernelGGL<</purple>>. It takes five values before the arguments of
  the kernel:

    <<dim>>// CUDA slot        macro slot<</dim>>
    <<dim>>// the kernel       1<</dim>>
    <<dim>>// grid (blocks)    2<</dim>>
    <<dim>>// threads/block    3<</dim>>
    <<dim>>// shared bytes     4<</dim>>
    <<dim>>// stream           5<</dim>>

    <<dim>>// HIP<</dim>>
    <<purple>>hipLaunchKernelGGL<</purple>>(halve,
        <<teal>>dim3<</teal>>(blocks), <<teal>>dim3<</teal>>(<<blue>>128<</blue>>), <<blue>>0<</blue>>, <<blue>>0<</blue>>,
        d_v, count);

  Chevrons let you leave the last two out. The macro does not: write 0
  for no dynamic shared memory and 0 for the default stream (the queue
  that work goes to when you name none). The macro is a statement, so it
  returns nothing and cannot sit on the right of an equals sign.

# WAVEFRONTS

  The hardware does not run threads one by one. NVIDIA GPUs cut each
  block into <<bold>>warps<</bold>> of 32 neighbouring threads that run the same
  instruction together. A thread's place in its warp, 0 to 31, is its
  <<bold>>lane<</bold>>.

    <<dim>>// CUDA: thread 100 of a block<</dim>>
    <<teal>>int<</teal>> warp_no = threadIdx.x / <<blue>>32<</blue>>;
    <<dim>>// 100 / 32 = 3, lane 4<</dim>>

  AMD calls the same thing a <<bold>>wavefront<</bold>>, or wave, and its size depends
  on the GPU: 64 lanes on gfx942, 32 lanes on <<bold>>RDNA<</bold>>, AMD's gaming
  GPUs. Code that writes either number is right on one family only.
  Device code reads the size from <<amber>>warpSize<</amber>>.

    <<dim>>// HIP: thread 100 of a block<</dim>>
    <<teal>>int<</teal>> wave_no = threadIdx.x / warpSize;
    <<dim>>// gfx942: 1, and the lane is 36<</dim>>
    <<dim>>// RDNA:   3, and the lane is 4<</dim>>

  The lane is the remainder of the same division.

  <<amber>>warpSize<</amber>> is a <<bold>>run-time value<</bold>>: the compiler does not treat it as a
  constant, so it cannot be an array size, a template argument or the
  value of a constexpr variable. A plain int is fine.

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> last_lane = warpSize - <<blue>>1<</blue>>;

# WAVES IN A 2-D BLOCK

  A block can have rows and columns of threads. The hardware numbers its
  threads row by row first, and cuts that single line into waves. The
  number in the line is the <<bold>>flattened<</bold>> thread index.

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> flat = threadIdx.y * blockDim.x
             + threadIdx.x;
    <<teal>>int<</teal>> wave_no = flat / warpSize;

  In a block 16 threads wide, the thread at x = 3, y = 5 has flat index
  5 * 16 + 3 = 83. On gfx942 that is wave 1, lane 19. See
  <<qid:hip_intro_04>>.

# ASKING FROM THE HOST

  <<amber>>warpSize<</amber>> exists only in device code. Host code asks the runtime for
  a <<bold>>device attribute<</bold>>, one fact about one GPU, by name.

    <<dim>>// CUDA<</dim>>
    <<teal>>int<</teal>> bus = <<blue>>0<</blue>>;
    <<purple>>cudaDeviceGetAttribute<</purple>>(&bus,
        cudaDevAttrPciBusId, <<blue>>0<</blue>>);

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> bus = <<blue>>0<</blue>>;
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipDeviceGetAttribute<</purple>>(&bus,
        hipDeviceAttributePciBusId, <<blue>>0<</blue>>));

  This one is the GPU's PCI bus number, which tells identical cards
  apart; the last argument is the device to ask. The attribute that holds
  the wave size ends in WarpSize.

# LAUNCH ERRORS

  A launch returns nothing, so there are two separate questions. Did it
  start? <<purple>>hipGetLastError<</purple>> returns the last error and resets it to
  <<amber>>hipSuccess<</amber>>. Did it run cleanly? A launch does not wait, so an error
  inside the kernel is reported by the next call that does wait, such as
  <<purple>>hipDeviceSynchronize<</purple>>.

    <<dim>>// CUDA<</dim>>
    halve<<<g, 128>>>(d_v, count);
    <<teal>>cudaError_t<</teal>> bad = <<purple>>cudaGetLastError<</purple>>();

    <<dim>>// HIP<</dim>>
    halve<<<g, 128>>>(d_v, count);
    <<teal>>hipError_t<</teal>> bad = <<purple>>hipGetLastError<</purple>>();
    <<amber>>if<</amber>> (bad != hipSuccess)
        std::<<purple>>puts<</purple>>(<<purple>>hipGetErrorName<</purple>>(bad));

  Always in that order: launch, ask for the last error, then wait.

  NEXT TIER: whole kernels, the 64-bit <<bold>>lane masks<</bold>> that HIP uses for
  waves, and memory both sides can see.

  Type <<purple>>examples<</purple>> for seven worked examples. The last one ends with
  the list of this tier's questions.

---

# EXAMPLE 1

  A complete round trip, in CUDA and then in HIP.

    <<dim>>// CUDA<</dim>>
    <<teal>>int<</teal>>* d_ids = <<amber>>nullptr<</amber>>;
    <<purple>>cudaMalloc<</purple>>(&d_ids, bytes);
    <<purple>>cudaMemcpy<</purple>>(d_ids, h_ids, bytes,
        cudaMemcpyHostToDevice);
    renumber<<<g, 128>>>(d_ids, count);
    <<purple>>cudaMemcpy<</purple>>(h_ids, d_ids, bytes,
        cudaMemcpyDeviceToHost);
    <<purple>>cudaFree<</purple>>(d_ids);

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>>* d_ids = <<amber>>nullptr<</amber>>;
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMalloc<</purple>>(&d_ids, bytes));
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMemcpy<</purple>>(d_ids, h_ids,
        bytes, hipMemcpyHostToDevice));
    renumber<<<g, 128>>>(d_ids, count);
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMemcpy<</purple>>(h_ids, d_ids,
        bytes, hipMemcpyDeviceToHost));
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipFree<</purple>>(d_ids));

  <<dim>>Seven lines, one prefix, and a check around every call that returns a
  status. The launch line did not change.<</dim>>

# EXAMPLE 2

  The same launch, written with chevrons and with the macro. The grid is
  two-dimensional.

    <<dim>>// CUDA and HIP<</dim>>
    blur<<<
        <<teal>>dim3<</teal>>(gx, gy), <<teal>>dim3<</teal>>(<<blue>>16<</blue>>, <<blue>>16<</blue>>)>>>
        (d_img, cols, rows);

    <<dim>>// HIP<</dim>>
    <<purple>>hipLaunchKernelGGL<</purple>>(blur,
        <<teal>>dim3<</teal>>(gx, gy), <<teal>>dim3<</teal>>(<<blue>>16<</blue>>, <<blue>>16<</blue>>),
        <<blue>>0<</blue>>, <<blue>>0<</blue>>, d_img, cols, rows);

  <<dim>>Leave out the 0, 0 and the macro takes d_img as the shared-memory size
  and cols as the stream, so the line does not compile.<</dim>>

# EXAMPLE 3

  Wave numbers by hand: thread 200 of a 256-thread block.

    <<dim>>// CUDA word: warp<</dim>>
    200 / 32 = 6, remainder 8
    <<dim>>// gfx942, 64 lanes per wave<</dim>>
    200 / 64 = 3, remainder 8
    <<dim>>// waves in the whole block<</dim>>
    256 / 32 = 8  and  256 / 64 = 4

  <<dim>>Same thread, another wave. That is why HIP code divides by warpSize
  and never by a number.<</dim>>

# EXAMPLE 4

  What a forgotten rename looks like.

    <<dim>>// CUDA line left in a .hip file<</dim>>
    <<purple>>cudaMalloc<</purple>>(&d_ids, bytes);

  <<dim>>The compiler answers: use of undeclared identifier 'cudaMalloc'. CUDA
  leftovers fail loudly; the wave-size mistakes do not, so look for
  those yourself.<</dim>>

# EXAMPLE 5

  A pinned buffer that every GPU in the machine may use, not only the
  one that was current when it was allocated.

    <<dim>>// CUDA<</dim>>
    <<purple>>cudaHostAlloc<</purple>>(&h_log, len,
        cudaHostAllocPortable);

    <<dim>>// HIP<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipHostMalloc<</purple>>(&h_log, len,
        hipHostMallocPortable));

  <<dim>>The size is in bytes, as in every allocation call.<</dim>>

# EXAMPLE 6

  A helper both sides can call: round a count up to a whole number of
  groups.

    <<dim>>// CUDA and HIP<</dim>>
    <<amber>>__host__<</amber>> <<amber>>__device__<</amber>>
    <<teal>>int<</teal>> fill_up(<<teal>>int<</teal>> have, <<teal>>int<</teal>> group) {
        <<teal>>int<</teal>> rest = have % group;
        <<amber>>return<</amber>> rest ? have + group - rest
                    : have;
    }

  <<dim>>Host code can size buffers with it and a kernel can use the same
  source.<</dim>>

# EXAMPLE 7

  Launch, check, wait for one stream.

    <<dim>>// HIP<</dim>>
    fade<<<g, <<blue>>256<</blue>>, <<blue>>0<</blue>>, st>>>(d_px, count);
    <<teal>>hipError_t<</teal>> code = <<purple>>hipGetLastError<</purple>>();
    <<amber>>if<</amber>> (code != hipSuccess) <<amber>>return<</amber>> code;
    <<amber>>return<</amber>> <<purple>>hipStreamSynchronize<</purple>>(st);

  <<dim>>A function that hands the status to its caller needs no HIP_CHECK: the
  value is used, so there is no warning. Preview of Amateur tier: streams,
  and what the waves inside those blocks can tell each other.<</dim>>

# QUESTIONS IN THIS TIER

    <<qid:hip_intro_01>>  <<dim>>allocate with a check<</dim>>
    <<qid:hip_intro_02>>  <<dim>>the launch macro<</dim>>
    <<qid:hip_intro_03>>  <<dim>>mapped pinned memory<</dim>>
    <<qid:hip_intro_04>>  <<dim>>lane in a 2-D block<</dim>>
    <<qid:hip_intro_05>>  <<dim>>discard on purpose<</dim>>
    <<qid:hip_intro_06>>  <<dim>>check, then wait<</dim>>
    <<qid:hip_intro_07>>  <<dim>>half a wave<</dim>>
    <<qid:hip_intro_08>>  <<dim>>wave size on the host<</dim>>
    <<qid:hip_intro_09>>  <<dim>>a shared helper<</dim>>
    <<qid:hip_intro_10>>  <<dim>>free pinned memory<</dim>>
