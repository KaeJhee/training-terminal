# HIP · TIER 5 CONCEPTS (MASTER)

  <<dim>>Read this once. The last questions put the pieces together: a wave
  that acts as one, launches of template kernels, and finishing a port
  that a script began.<</dim>>

# ONE ATOMIC FOR A WHOLE WAVE

  Many kernels append to a shared list: each lane with a result reserves
  a slot by adding 1 to a counter. The slot is the old value the atomic
  returns.

    <<dim>>// CUDA: one atomic per lane<</dim>>
    <<teal>>int<</teal>> slot = <<purple>>atomicAdd<</purple>>(tail, <<blue>>1<</blue>>);

  Atomics on one address run one after another, so 64 lanes queue up for
  one counter. <<bold>>Wave aggregation<</bold>> replaces them with a single atomic.
  One lane, the leader, reserves room for everybody, then tells the
  others where the room starts.

    <<dim>>// CUDA and HIP: the plan<</dim>>
    1. n     = how many lanes append
    2. rank  = lanes below me that do
    3. leader adds n, gets the start
    4. leader broadcasts the start
    5. my slot = start + rank

  In HIP the counting uses the 64-bit forms and the broadcast is a
  maskless <<purple>>__shfl<</purple>>.

    <<dim>>// HIP: steps 3 to 5<</dim>>
    <<teal>>int<</teal>> start = <<blue>>0<</blue>>;
    <<amber>>if<</amber>> (lane == first)
        start = <<purple>>atomicAdd<</purple>>(tail, n);
    start = <<purple>>__shfl<</purple>>(start, first);
    list[start + rank] = item;

  first is the leader's lane number. The broadcast is outside the <<amber>>if<</amber>>:
  the leader sends, and every other lane has to be there to receive.

# TEMPLATE KERNELS AND THE MACRO

  A <<bold>>macro<</bold>> splits its arguments at commas before the compiler looks at
  the code. Only round brackets protect a comma; angle brackets do not. So
  a template kernel with two template arguments falls apart inside
  <<purple>>hipLaunchKernelGGL<</purple>>. <<amber>>HIP_KERNEL_NAME<</amber>>(...) puts the pieces back
  together.

    <<dim>>// CUDA<</dim>>
    tint<short, 3><<<g, 128>>>(d_z);

    <<dim>>// HIP<</dim>>
    <<purple>>hipLaunchKernelGGL<</purple>>(
        HIP_KERNEL_NAME(tint<short, 3>),
        <<teal>>dim3<</teal>>(g), <<teal>>dim3<</teal>>(<<blue>>128<</blue>>), <<blue>>0<</blue>>, <<blue>>0<</blue>>, d_z);

  This is also what the hipify script writes when you ask it for the
  macro form. With chevrons the wrapper is not needed.

# COOPERATIVE GROUPS

  <<bold>>Cooperative groups<</bold>> are objects that stand for a set of threads that
  work together. Instead of computing a lane number and picking an
  intrinsic, you ask the group. The API is in the header
  hip/hip_cooperative_groups.h and the namespace cooperative_groups,
  usually shortened to cg. CUDA has the same API in cooperative_groups.h.

  You start with the block and cut it into <<bold>>tiles<</bold>>, groups of a fixed
  number of threads.

    <<dim>>// CUDA and HIP<</dim>>
    <<amber>>auto<</amber>> block = cg::this_thread_block();
    <<amber>>auto<</amber>> quad =
        cg::tiled_partition<4>(block);
    <<teal>>int<</teal>> r = quad.<<purple>>thread_rank<</purple>>();
    <<teal>>float<</teal>> first = quad.<<purple>>shfl<</purple>>(v, <<blue>>0<</blue>>);
    quad.<<purple>>sync<</purple>>();

  <<purple>>thread_rank<</purple>> is a position inside the tile, <<purple>>shfl<</purple>> a broadcast inside
  it, and <<purple>>sync<</purple>> a barrier for the tile only. The named type of a tile of
  N threads is <<teal>>cg::thread_block_tile<</teal>>, with N in angle brackets.

  The size is a template argument, so it must be a constant and cannot be
  <<amber>>warpSize<</amber>>. A tile of 64 threads is exactly one wavefront on gfx942 and
  two on RDNA. Tiles are the one place in this track where an answer
  writes the wave size as a number, and the question names the GPU.

  A tile can also vote. Its <<purple>>ballot<</purple>> returns 64 bits in HIP, with bit k
  for the thread of rank k in the tile.

    <<dim>>// HIP<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> low =
        quad.<<purple>>ballot<</purple>>(v < floor_v);
    <<teal>>int<</teal>> n_low = <<purple>>__popcll<</purple>>(low);

  To count the voters below you in a tile, keep only the bits under your
  own rank. A 1 shifted left by r, minus 1, is a mask with exactly the
  bits 0 to r - 1. The 1 has to be 64 bits, because a rank can reach 63.

# FINISHING WHAT HIPIFY STARTED

  Here is a small CUDA pattern: every lane votes, and one lane per warp
  records how many said yes. hipify-perl changes nothing in it, because
  every name also exists in HIP.

    <<dim>>// CUDA<</dim>>
    <<teal>>unsigned<</teal>> late = <<purple>>__ballot_sync<</purple>>(
        <<blue>>0xffffffff<</blue>>, t > deadline);
    <<amber>>if<</amber>> ((threadIdx.x & <<blue>>31<</blue>>) == <<blue>>31<</blue>>)
        <<purple>>atomicMax<</purple>>(worst, <<purple>>__popc<</purple>>(late));

  Four things are wrong for a wave64:

    <<dim>>// CUDA habit, then its fix<</dim>>
    0xffffffff    a 64-bit mask
    unsigned      unsigned long long
    __popc        __popcll
    & 31 and 31   warpSize arithmetic

    <<dim>>// HIP<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> full = ~<<blue>>0ull<</blue>>;
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> late =
        <<purple>>__ballot_sync<</purple>>(full,
                      t > deadline);
    <<teal>>int<</teal>> lane = threadIdx.x % warpSize;
    <<teal>>int<</teal>> n_late = <<purple>>__popcll<</purple>>(late);
    <<amber>>if<</amber>> (lane == warpSize - <<blue>>1<</blue>>)
        <<purple>>atomicMax<</purple>>(worst, n_late);

  The compiler points at the first one only. Fix just that and the code
  builds, reports at most 32, and does it twice per wave.

  Note the order. The vote comes before the branch. Inside it a single
  lane is active, so a ballot there would hear a single answer.

# LANES THAT AGREE

  Suppose lanes hold keys and equal keys should share one atomic.
  <<purple>>__match_any_sync<</purple>> compares a value across the wave and gives each lane
  the mask of the lanes whose value equals its own.

    <<dim>>// CUDA and HIP: 6 lanes<</dim>>
    lane   5 4 3 2 1 0
    page   7 9 7 7 9 4
    lanes with 7 get  1 0 1 1 0 0
    lanes with 9 get  0 1 0 0 1 0
    the lane with 4   0 0 0 0 0 1

    <<dim>>// CUDA<</dim>>
    <<teal>>unsigned<</teal>> kin = <<purple>>__match_any_sync<</purple>>(
        <<blue>>0xffffffff<</blue>>, page);

    <<dim>>// HIP<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> kin =
        <<purple>>__match_any_sync<</purple>>(~<<blue>>0ull<</blue>>, page);
    <<teal>>int<</teal>> family = <<purple>>__popcll<</purple>>(kin);

  Each group can now pick its own leader, the lowest bit of its mask. As
  always the first argument is 8 bytes: the full mask, or the active
  lanes when some may be missing.

  For plain totals the <<purple>>__reduce_add_sync<</purple>> family does the whole shuffle
  loop in one call and gives every lane the result.

    <<dim>>// CUDA<</dim>>
    <<teal>>int<</teal>> longest = <<purple>>__reduce_max_sync<</purple>>(
        <<blue>>0xffffffff<</blue>>, len);

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> longest = <<purple>>__reduce_max_sync<</purple>>(
        ~<<blue>>0ull<</blue>>, len);

# WAVE SCANS

  A <<bold>>scan<</bold>>, or prefix sum, gives each position the total of everything
  up to it. <<bold>>Inclusive<</bold>> counts the position itself. The usual method on
  a wave doubles its reach every round: add the value from 1 lane below,
  then from 2, then from 4.

    <<dim>>// CUDA and HIP: 8 lanes of ones<</dim>>
    lane     0 1 2 3 4 5 6 7
    start    1 1 1 1 1 1 1 1
    d = 1    1 2 2 2 2 2 2 2
    d = 2    1 2 3 4 4 4 4 4
    d = 4    1 2 3 4 5 6 7 8

  A shuffle up by d reads from d lanes below. Lanes 0 to d - 1 have
  nobody there and get their own value back, so they must not add it.

    <<dim>>// CUDA: running maximum<</dim>>
    <<amber>>for<</amber>> (<<teal>>int<</teal>> d = <<blue>>1<</blue>>; d < <<blue>>32<</blue>>; d *= <<blue>>2<</blue>>) {
        <<teal>>int<</teal>> got = <<purple>>__shfl_up_sync<</purple>>(
            <<blue>>0xffffffff<</blue>>, top, d);
        <<amber>>if<</amber>> (lane >= d)
            top = <<purple>>max<</purple>>(top, got);
    }

    <<dim>>// HIP: running maximum<</dim>>
    <<amber>>for<</amber>> (<<teal>>int<</teal>> d = <<blue>>1<</blue>>; d < warpSize;
         d *= <<blue>>2<</blue>>) {
        <<teal>>int<</teal>> got = <<purple>>__shfl_up<</purple>>(top, d);
        <<amber>>if<</amber>> (lane >= d)
            top = <<purple>>max<</purple>>(top, got);
    }

  Shuffle first and test afterwards. A shuffle inside the <<amber>>if<</amber>> would
  leave out lanes that others want to read from.

# LDS BUDGETS FOR TILES

  Kernels that work on tiles keep copies of them in LDS, and the launch
  must ask for all of them in bytes. Add it up before you choose the
  tile: three tiles of 48 x 48 floats are 3 * 48 * 48 * 4 = 27648 bytes,
  well under gfx942's 65536.

    <<dim>>// CUDA<</dim>>
    <<teal>>size_t<</teal>> lds = <<blue>>3<</blue>> * <<blue>>48<</blue>> * <<blue>>48<</blue>>
               * <<amber>>sizeof<</amber>>(<<teal>>float<</teal>>);
    relax3d<<<
        <<teal>>dim3<</teal>>(gx, gy), <<teal>>dim3<</teal>>(<<blue>>24<</blue>>, <<blue>>8<</blue>>),
        lds, side>>>(d_u, nx);

    <<dim>>// HIP<</dim>>
    <<teal>>size_t<</teal>> lds = <<blue>>3<</blue>> * <<blue>>48<</blue>> * <<blue>>48<</blue>>
               * <<amber>>sizeof<</amber>>(<<teal>>float<</teal>>);
    <<purple>>hipLaunchKernelGGL<</purple>>(relax3d,
        <<teal>>dim3<</teal>>(gx, gy), <<teal>>dim3<</teal>>(<<blue>>24<</blue>>, <<blue>>8<</blue>>),
        lds, side, d_u, nx);

  Ask for more than a workgroup may have and the launch fails with
  <<amber>>hipErrorInvalidValue<</amber>>; the kernel never runs. The field
  <<amber>>maxSharedMemoryPerMultiProcessor<</amber>> of <<teal>>hipDeviceProp_t<</teal>>, which only HIP
  has, holds the size of a compute unit's LDS.

# TELLING THE HOST YOU ARE DONE

  A host that polls a flag in mapped pinned memory reads it while the
  kernel is still running. For that to be safe the data must be visible
  before the flag. GPUs may finish writes out of order, so you need a
  <<bold>>fence<</bold>>: a point that a thread's earlier writes cannot be delayed
  past.

    <<dim>>// CUDA and HIP: who sees them?<</dim>>
    __threadfence_block()    my block
    __threadfence()          this GPU
    __threadfence_system()   host too

  Atomics have the same <<bold>>scopes<</bold>>. A plain atomic is for this GPU; the
  names that end in _system also work with the host and other GPUs.

    <<dim>>// CUDA and HIP: for other blocks<</dim>>
    <<amber>>if<</amber>> (threadIdx.x == <<blue>>0<</blue>>) {
        row_sum[blockIdx.x] = s;
        <<purple>>__threadfence<</purple>>();
        <<purple>>atomicAdd<</purple>>(rows_ready, <<blue>>1<</blue>>);
    }

  With many writers one fence is not enough, because a fence covers only
  the writes of the thread that calls it. The pattern for a block has
  three steps: every writer calls the fence, the block meets at a
  barrier, and then one lane publishes the flag. For a host reader, each
  scope must be the system one. See <<qid:hip_mas_10>>.

# NAMES YOU WILL MEET IN OLD CODE

  Older HIP code chose its path with the macro
  <<amber>>__AMDGCN_WAVEFRONT_SIZE<</amber>>. It was deprecated in ROCm 6.4 and is gone
  since 7.2. The trap is silent: a preprocessor test reads an unknown
  name as 0, so the wave32 path is taken on a wave64 GPU without a
  message. Read <<amber>>warpSize<</amber>> instead.

  When a file really must differ per GPU, test the architecture macros
  <<amber>>__gfx942__<</amber>> or <<amber>>__GFX9__<</amber>>, defined while building device code for
  those targets. You may also see <<purple>>__builtin_amdgcn_wavefrontsize<</purple>>, the
  compiler function <<amber>>warpSize<</amber>> itself is built on.

  Last, <<amber>>__launch_bounds__<</amber>>. The first number means the same as in CUDA,
  the most threads a block will have. The second does not: CUDA counts
  blocks per SM, HIP counts waves per execution unit, one of the parts of
  a compute unit. Port the first and measure before you set the second.

  Type <<purple>>examples<</purple>> for seven worked examples. The last one ends with
  the list of this tier's questions.

---

# EXAMPLE 1

  The numbers of a wave-aggregated append, 8 lanes, lanes 1, 4 and 6
  with an item, the counter at 20.

    <<dim>>// CUDA and HIP<</dim>>
    n = 3, leader = lane 1
    counter   20 becomes 23
    start     20 for every lane
    lane 1    rank 0, slot 20
    lane 4    rank 1, slot 21
    lane 6    rank 2, slot 22

  <<dim>>One atomic instead of three. On a full wave64 it is one instead of
  64.<</dim>>

# EXAMPLE 2

  Aggregate a sum of unequal sizes: each lane reserves len bytes.

    <<dim>>// HIP: sum is the wave's total len<</dim>>
    <<teal>>int<</teal>> at = <<blue>>0<</blue>>;
    <<amber>>if<</amber>> (lane == <<blue>>0<</blue>>)
        at = <<purple>>atomicAdd<</purple>>(heap_top, sum);
    at = <<purple>>__shfl<</purple>>(at, <<blue>>0<</blue>>);

  <<dim>>Each lane now needs the sizes of the lanes below it, and that is a
  scan.<</dim>>

# EXAMPLE 3

  From an inclusive scan to those offsets: take your own value out again.

    <<dim>>// CUDA and HIP<</dim>>
    len        3 1 4 2
    inclusive  3 4 8 10
    minus len  0 3 4 8

    <<dim>>// HIP: run is the inclusive scan<</dim>>
    <<teal>>int<</teal>> my_off = at + run - len;

  <<dim>>The result is called an exclusive scan.<</dim>>

# EXAMPLE 4

  One atomic for each group of equal keys.

    <<dim>>// HIP<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> kin =
        <<purple>>__match_any_sync<</purple>>(~<<blue>>0ull<</blue>>, page);
    <<teal>>bool<</teal>> chief =
        !(kin & <<purple>>__lanemask_lt<</purple>>());
    <<amber>>if<</amber>> (chief)
        <<purple>>atomicAdd<</purple>>(&uses[page],
                  <<purple>>__popcll<</purple>>(kin));

  <<dim>>A lane is the chief when no lane of its group sits below it.<</dim>>

# EXAMPLE 5

  A tile average with cooperative groups.

    <<dim>>// HIP<</dim>>
    <<amber>>auto<</amber>> oct = cg::tiled_partition<8>(
        cg::this_thread_block());
    <<teal>>float<</teal>> s = v;
    <<amber>>for<</amber>> (<<teal>>int<</teal>> d = <<blue>>4<</blue>>; d > <<blue>>0<</blue>>; d /= <<blue>>2<</blue>>)
        s += oct.<<purple>>shfl_xor<</purple>>(s, d);
    s /= oct.size();

  <<dim>>The loop is a butterfly inside 8 threads. The same source works on
  wave64 and wave32, because 8 divides both.<</dim>>

# EXAMPLE 6

  The host side of a polled counter. h_done is mapped pinned memory.

    <<dim>>// CUDA and HIP<</dim>>
    <<amber>>volatile<</amber>> <<teal>>unsigned<</teal>> <<teal>>int<</teal>>* seen = h_done;
    <<amber>>while<</amber>> (*seen < blocks) {
        <<dim>>// free to do other work<</dim>>
    }

  <<dim>>volatile makes the CPU read the memory again on every pass. When the
  loop ends, the data behind the counter is ready, if every writer used
  its fence.<</dim>>

# EXAMPLE 7

  A checklist for a file that came out of hipify.

    <<dim>>// CUDA habits to search for<</dim>>
    0xffffffff      1u and int shifts
    unsigned masks  __popc and __ffs
    32, 31, 16      _block atomics
    48 KiB budgets  host warpSize

  <<dim>>This closes the track. Where next: rocBLAS and MIOpen for production
  linear algebra and deep learning on AMD GPUs, rocPRIM for tuned scans
  and reductions, and rocprof to measure what you write.<</dim>>

# QUESTIONS IN THIS TIER

    <<qid:hip_mas_01>>  <<dim>>one atomic per wave<</dim>>
    <<qid:hip_mas_02>>  <<dim>>launch a template<</dim>>
    <<qid:hip_mas_03>>  <<dim>>one wave as a tile<</dim>>
    <<qid:hip_mas_04>>  <<dim>>slots by tile vote<</dim>>
    <<qid:hip_mas_05>>  <<dim>>finish a hand port<</dim>>
    <<qid:hip_mas_06>>  <<dim>>lanes with my bucket<</dim>>
    <<qid:hip_mas_07>>  <<dim>>sum in one call<</dim>>
    <<qid:hip_mas_08>>  <<dim>>inclusive wave scan<</dim>>
    <<qid:hip_mas_09>>  <<dim>>LDS for two tiles<</dim>>
    <<qid:hip_mas_10>>  <<dim>>publish to the host<</dim>>
