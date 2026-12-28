# HIP · TIER 1 CONCEPTS (INTRODUCTORY)

  Read this once. To see it again, type <<purple>>concepts<</purple>>.

  You can write a kernel in CUDA, launch it and move its data. HIP is
  AMD's C++ for GPUs. It was made so that CUDA code can move to it with
  small edits. Blocks, grids, threads and kernels mean the same thing,
  and they keep their names. <<bold>>ROCm<</bold>> is AMD's toolbox around HIP. It holds
  the compiler and the functions that your host code calls.

  Moving code from one kind of GPU to another is called <<bold>>porting<</bold>>. This
  track shows the CUDA line first, and then the HIP line.

  Write only the lines that the task asks for, with the names that it
  gives you. What is given or declared is there already, so do not
  declare it again. When you do have to declare a box, fill it in the
  same line. Write the size of a type with <<amber>>sizeof<</amber>>, as in <<amber>>sizeof(int)<</amber>>,
  and not as the number 4.

# SAME KERNEL, NEW HEADER

  The kernel itself does not change at all. This one is right in both
  languages:

    <<dim>>// CUDA and HIP<</dim>>
    <<amber>>__global__<</amber>> <<teal>>void<</teal>> halve(<<teal>>float<</teal>>* v,
                          <<teal>>int<</teal>> count) {
        <<teal>>int<</teal>> k = blockIdx.x * blockDim.x
              + threadIdx.x;
        <<amber>>if<</amber>> (k < count) v[k] *= <<blue>>0.5f<</blue>>;
    }

  One line at the top of the file changes. It brings in the header, a
  file with the names of all the ready-made functions.

    <<dim>>// CUDA<</dim>>
    <<amber>>#include<</amber>> <cuda_runtime.h>

    <<dim>>// HIP<</dim>>
    <<amber>>#include<</amber>> <hip/hip_runtime.h>

  The compiler also has to know for which GPU it builds. In this track
  that is always <<bold>>gfx942<</bold>>. This is the compiler's name for AMD's MI300
  series, big GPUs for data centres.

# THE RUNTIME API: SWAP THE PREFIX

  Host code talks to the GPU through ready-made functions, such as
  <<purple>>cudaMalloc<</purple>>. All of them together are called the <<bold>>runtime API<</bold>>. For most
  of them the port is a <<bold>>prefix swap<</bold>>. You write <<amber>>hip<</amber>> for <<amber>>cuda<</amber>>, and what
  stands in the round brackets stays as it was.

    <<dim>>// CUDA<</dim>>
    <<teal>>size_t<</teal>> bytes = count * sizeof(<<teal>>int<</teal>>);
    <<purple>>cudaMalloc<</purple>>(&d_ids, bytes);
    <<purple>>cudaFree<</purple>>(d_ids);

    <<dim>>// HIP<</dim>>
    <<teal>>size_t<</teal>> bytes = count * sizeof(<<teal>>int<</teal>>);
    <<purple>>hipMalloc<</purple>>(&d_ids, bytes);
    <<purple>>hipFree<</purple>>(d_ids);

  <<teal>>size_t<</teal>> is the type for sizes, the std::size_t of C++.

  These two HIP calls work, but something is still missing around them.
  The next section adds it.

  A few names change in another way. This lesson tells you where. The
  full table comes when you type <<purple>>cheatsheet<</purple>>.

# ERRORS: STATUS VALUES AND HIP_CHECK

  A runtime call tells you how it went. In CUDA the answer has the type
  <<teal>>cudaError_t<</teal>>. In HIP it is a <<teal>>hipError_t<</teal>>, and <<amber>>hipSuccess<</amber>> means that all
  went well. Such an answer is called a <<bold>>status<</bold>>.

  CUDA lets you forget the status. HIP does not like that: its compiler
  prints a warning when a status is thrown away. So this track puts
  <<purple>>HIP_CHECK<</purple>> around each call.

    <<dim>>// CUDA: nobody looks<</dim>>
    <<purple>>cudaMemset<</purple>>(d_ids, <<blue>>0<</blue>>, bytes);

    <<dim>>// HIP: checked<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMemset<</purple>>(d_ids, <<blue>>0<</blue>>,
                        bytes));

  Count the brackets. The last one closes <<purple>>HIP_CHECK<</purple>>, and the semicolon
  comes after it.

  <<purple>>HIP_CHECK<</purple>> runs the call once. If the status is an error, it prints
  the name of the error and stops the program. It is a <<bold>>macro<</bold>>, a named
  piece of text that the compiler pastes into your code before it
  compiles. HIP does not bring this one along. Every question has it
  ready for you.

# LAUNCHING WITH THE MACRO

  The launch with <<< and >>> works in HIP as it is. These signs are
  called <<bold>>chevrons<</bold>>.

    <<dim>>// CUDA and HIP<</dim>>
    halve<<<blocks, 128>>>(d_v, count);

  HIP has a second way, and ported code is full of it. It is a macro
  with the name <<purple>>hipLaunchKernelGGL<</purple>>. It wants one thing that you have
  not met yet. A <<bold>>stream<</bold>> is a queue of work for the GPU, and each launch
  joins one. It has nothing to do with the streams of std::cout.

  First the macro takes five values, always in this order:

    1  the kernel
    2  the grid: how many blocks
    3  the block: how many threads in it
    4  extra shared memory, in bytes
    5  the stream

  After these five come the values for the kernel itself, as many as it
  takes. Here is the launch from above once more:

    <<dim>>// HIP<</dim>>
    <<purple>>hipLaunchKernelGGL<</purple>>(halve,
        <<teal>>dim3<</teal>>(blocks), <<teal>>dim3<</teal>>(<<blue>>128<</blue>>), <<blue>>0<</blue>>, <<blue>>0<</blue>>,
        d_v, count);

  Place 2 and place 3 are sizes, so a <<teal>>dim3<</teal>> stands there. <<teal>>dim3(128)<</teal>> is a
  size with one number.

  Place 4 is for shared memory whose size is known only at the launch,
  as in CUDA. 0 means that there is none.

  Place 5 names the stream. 0 is the <<bold>>default stream<</bold>>, the queue that is
  used when nobody names one.

  With chevrons you may leave the last two out. The macro always needs
  all five places, so write 0 for each one that you do not use.

# PINNED HOST MEMORY

  The computer may move ordinary host memory to another place at any
  time. The address in your program stays the same, so you never
  notice. But the GPU would look in the old place. <<bold>>Pinned<</bold>> memory is
  locked in place. So the GPU can copy to it and from it directly.

  On AMD, pinned memory is also <<bold>>mapped<</bold>>. That means: it has an address
  that the GPU can use, and a kernel reads it with no copy at all.

  CUDA gives you pinned memory with <<purple>>cudaHostAlloc<</purple>>. In HIP the call is
  <<purple>>hipHostMalloc<</purple>>, so here you change more than the prefix. It takes the
  address of your pointer, the size in bytes, and a <<bold>>flag<</bold>>. A flag is a
  ready-made value that says which kind you want.

    <<dim>>// CUDA<</dim>>
    <<teal>>int<</teal>>* h_in = <<amber>>nullptr<</amber>>;
    <<purple>>cudaHostAlloc<</purple>>(&h_in, bytes,
        cudaHostAllocWriteCombined);

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>>* h_in = <<amber>>nullptr<</amber>>;
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipHostMalloc<</purple>>(&h_in, bytes,
        hipHostMallocWriteCombined));

  Write-combined is meant for memory that the CPU only writes. The name
  of each flag starts with the name of the call, and the kind stands at
  the end.

  Give pinned memory back with <<purple>>hipHostFree<</purple>>. <<purple>>hipFree<</purple>> does not take
  pinned memory.

# WAVEFRONTS

  The GPU does not run the threads of a block one by one. It cuts the
  block into groups of neighbours, and a group goes through the kernel
  together.

  On an NVIDIA GPU such a group is a <<bold>>warp<</bold>>. It always has 32 threads,
  and they usually go in step. AMD calls it a <<bold>>wavefront<</bold>>, or wave for
  short. All threads of a wave run the same line at the same moment.

  A thread's place in its group is its <<bold>>lane<</bold>>. The first lane is lane 0.

  How many lanes a wave has depends on the GPU. RDNA is AMD's family of
  GPUs for gaming PCs:

    gfx942                64 lanes
    RDNA                  32 lanes

  So never write 64 or 32 in a kernel. That is right on one of them and
  wrong on the other. HIP has a name for the number: <<amber>>warpSize<</amber>>. (The
  word is still warp, as in CUDA.)

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> wave_no = threadIdx.x / warpSize;

  This is the number of my wave in the block. The rest of the same
  division is my lane. In C++ the sign for the rest is <<amber>>%<</amber>>. Take thread
  100:

    on gfx942  100 / 64 = 1   rest 36
    on RDNA    100 / 32 = 3   rest 4

  The compiler does not treat <<amber>>warpSize<</amber>> as a fixed number. It is read
  when the kernel runs. So it cannot be the size in the square brackets
  of a row. An ordinary <<teal>>int<</teal>> can hold what you work out with it:

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> last_lane = warpSize - <<blue>>1<</blue>>;

# WAVES IN A 2-D BLOCK

  A block can have rows and columns of threads. The GPU then puts all
  of them in one long line, row after row, and cuts the waves out of
  that line. The place in the line is called the <<bold>>flattened<</bold>> thread
  index.

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> flat = threadIdx.y * blockDim.x
             + threadIdx.x;
    <<teal>>int<</teal>> wave_no = flat / warpSize;

  <<amber>>threadIdx.y<</amber>> full rows stand before mine, and each row has <<amber>>blockDim.x<</amber>>
  threads. Then come <<amber>>threadIdx.x<</amber>> more steps.

  Say a block is 16 threads wide, and a thread has x = 3 and y = 5. Its
  place in the line is 5 * 16 + 3 = 83. On gfx942 that is wave 1, lane
  19.

  Be careful when you do it all in one line. <<amber>>/<</amber>> and <<amber>>%<</amber>> are worked out
  before <<amber>>+<</amber>>. So a sum that comes first needs round brackets around it:
  (6 + 5) % 4 is 3, and 6 + 5 % 4 is 7.

# THROWING A STATUS AWAY ON PURPOSE

  Sometimes you do not want the check. A program that is stopping
  anyway gives its memory back, and it does not matter whether that
  works. Then write <<amber>>(void)<</amber>> in front of the call:

    <<dim>>// HIP: st is a stream<</dim>>
    (<<teal>>void<</teal>>)<<purple>>hipStreamDestroy<</purple>>(st);

  A type in round brackets in front of a value turns the value into
  that type. This is called a <<bold>>cast<</bold>>. <<teal>>void<</teal>> means nothing, so the status
  becomes nothing. The compiler gives no warning, and a reader sees
  that you meant it.

# LAUNCH ERRORS

  A launch gives no status back, with chevrons or with the macro. So
  you ask twice after it.

  First, did the kernel start? <<purple>>hipGetLastError()<</purple>> returns the last
  error, and sets it back to <<amber>>hipSuccess<</amber>>.

  Second, did it run well? A launch does not wait, so an error inside
  the kernel shows up later, if at all. <<purple>>hipDeviceSynchronize()<</purple>>
  waits until all work on the GPU is done, and may return such an
  error.

    <<dim>>// CUDA<</dim>>
    halve<<<g, 128>>>(d_v, count);
    <<teal>>cudaError_t<</teal>> bad = <<purple>>cudaGetLastError<</purple>>();

    <<dim>>// HIP<</dim>>
    halve<<<g, 128>>>(d_v, count);
    <<teal>>hipError_t<</teal>> bad = <<purple>>hipGetLastError<</purple>>();

  Always keep this order: launch, ask for the last error, wait. Both
  calls return a status, so <<purple>>HIP_CHECK<</purple>> fits around them too.

# ASKING FROM THE HOST

  <<amber>>warpSize<</amber>> exists only in code that runs on the GPU. Host code has to
  ask. One fact about one GPU is a <<bold>>device attribute<</bold>>, and each has a
  name.

    <<dim>>// CUDA<</dim>>
    <<teal>>int<</teal>> khz = <<blue>>0<</blue>>;
    <<purple>>cudaDeviceGetAttribute<</purple>>(&khz,
        cudaDevAttrClockRate, <<blue>>0<</blue>>);

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> khz = <<blue>>0<</blue>>;
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipDeviceGetAttribute<</purple>>(&khz,
        hipDeviceAttributeClockRate, <<blue>>0<</blue>>));

  This asks how fast the clock of the GPU runs, in thousands of ticks a
  second. The call takes three things: the address of the box for the
  answer, the name of the fact, and the number of the GPU. GPUs count
  from 0.

  Look at the names. <<purple>>cudaDevAttr<</purple>> becomes <<amber>>hipDeviceAttribute<</amber>>, and the
  end stays. For the size of a wave the end is WarpSize.

# ONE HELPER FOR BOTH SIDES

  <<amber>>__host__<</amber>> and <<amber>>__device__<</amber>> keep their names. A function with both words
  in front is built twice, once for the CPU and once for the GPU. So
  host code and kernels can call it.

    <<dim>>// CUDA and HIP<</dim>>
    <<amber>>__host__<</amber>> <<amber>>__device__<</amber>>
    <<teal>>int<</teal>> left_over(<<teal>>int<</teal>> have, <<teal>>int<</teal>> group) {
        <<amber>>return<</amber>> have % group;
    }

  NEXT TIER: whole kernels, a stream of your own, and masks with one
  bit for each lane.

  Type <<purple>>examples<</purple>> for seven worked examples. The last one ends with the
  list of this tier's questions.

---

# EXAMPLE 1

  There and back again, in CUDA and then in HIP.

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

  One new prefix, and a check around every call that returns a status.
  The launch line did not change.

# EXAMPLE 2

  The same launch with chevrons and with the macro. The grid has two
  sizes.

    <<dim>>// CUDA and HIP<</dim>>
    blur<<<
        <<teal>>dim3<</teal>>(gx, gy), <<teal>>dim3<</teal>>(<<blue>>16<</blue>>, <<blue>>16<</blue>>)>>>
        (d_img, cols, rows);

    <<dim>>// HIP<</dim>>
    <<purple>>hipLaunchKernelGGL<</purple>>(blur,
        <<teal>>dim3<</teal>>(gx, gy), <<teal>>dim3<</teal>>(<<blue>>16<</blue>>, <<blue>>16<</blue>>),
        <<blue>>0<</blue>>, <<blue>>0<</blue>>, d_img, cols, rows);

  Leave out the 0, 0, and the macro takes <<amber>>d_img<</amber>> for the size of the
  shared memory and <<amber>>cols<</amber>> for the stream. That does not compile.

# EXAMPLE 3

  Wave numbers by hand: thread 200 of a block with 256 threads.

    gfx942  200 / 64 = 3   rest 8
            256 / 64 = 4 waves
    RDNA    200 / 32 = 6   rest 8
            256 / 32 = 8 waves

  It is lane 8 both times, but of another wave.

# EXAMPLE 4

  A CUDA name that somebody forgot in a HIP file.

    <<dim>>// CUDA<</dim>>
    <<purple>>cudaMalloc<</purple>>(&d_ids, bytes);

  The compiler stops and says: use of undeclared identifier
  'cudaMalloc'. So a forgotten name is loud. A forgotten 32 is not: the
  code compiles and gives wrong numbers. Look for those yourself.

# EXAMPLE 5

  Pinned memory that every GPU of the computer may use. The flag for
  that ends in Portable.

    <<dim>>// CUDA<</dim>>
    <<purple>>cudaHostAlloc<</purple>>(&h_log, len,
        cudaHostAllocPortable);

    <<dim>>// HIP<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipHostMalloc<</purple>>(&h_log, len,
        hipHostMallocPortable));

# EXAMPLE 6

  A helper for both sides that rounds a count up to a whole number of
  groups.

    <<dim>>// CUDA and HIP<</dim>>
    <<amber>>__host__<</amber>> <<amber>>__device__<</amber>>
    <<teal>>int<</teal>> fill_up(<<teal>>int<</teal>> have, <<teal>>int<</teal>> group) {
        <<teal>>int<</teal>> rest = have % group;
        <<amber>>return<</amber>> rest ? have + group - rest
                    : have;
    }

  fill_up(10, 4) is 12, and fill_up(12, 4) is 12 too.

# EXAMPLE 7

  Launch on a stream of your own, look at the error, then wait for that
  stream only.

    <<dim>>// HIP<</dim>>
    fade<<<g, <<blue>>256<</blue>>, <<blue>>0<</blue>>, st>>>(d_px, count);
    <<teal>>hipError_t<</teal>> code = <<purple>>hipGetLastError<</purple>>();
    <<amber>>if<</amber>> (code != <<amber>>hipSuccess<</amber>>) <<amber>>return<</amber>> code;
    <<amber>>return<</amber>> <<purple>>hipStreamSynchronize<</purple>>(st);

  These lines stand in a function that returns a <<teal>>hipError_t<</teal>>. It hands
  the status to whoever called it, so it needs no <<purple>>HIP_CHECK<</purple>>.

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
