# HIP · TIER 2 CONCEPTS (AMATEUR)

  <<dim>>Read this once. These questions write whole kernels and the host calls
  around them, and meet the first thing a rename cannot fix: masks that
  are 64 bits wide.<</dim>>

# KERNELS PORT UNCHANGED

  A kernel that never mentions warps needs no edit. One that does needs
  every 32 replaced by <<amber>>warpSize<</amber>>, the number of lanes in a wavefront: 64
  on gfx942, 32 on RDNA. Dividing the thread index by it gives the wave,
  and the remainder gives the lane.

    <<dim>>// CUDA<</dim>>
    <<amber>>__global__<</amber>> <<teal>>void<</teal>> tag(<<teal>>int<</teal>>* wv, <<teal>>int<</teal>>* ln)
    {
        <<teal>>int<</teal>> k = blockIdx.x * blockDim.x
              + threadIdx.x;
        wv[k] = threadIdx.x / <<blue>>32<</blue>>;
        ln[k] = threadIdx.x % <<blue>>32<</blue>>;
    }

    <<dim>>// HIP<</dim>>
    <<amber>>__global__<</amber>> <<teal>>void<</teal>> tag(<<teal>>int<</teal>>* wv, <<teal>>int<</teal>>* ln)
    {
        <<teal>>int<</teal>> k = blockIdx.x * blockDim.x
              + threadIdx.x;
        wv[k] = threadIdx.x / warpSize;
        ln[k] = threadIdx.x % warpSize;
    }

  How many waves does a block have? Divide its thread count by the wave
  size and round up, because a last wave that is only partly full still
  counts. A block of 100 threads has 2 waves on gfx942 and 4 on RDNA.

# LANE MASKS ARE 64 BITS

  A <<bold>>lane mask<</bold>> is an integer used as a row of switches, one bit per
  lane: bit 0 for lane 0, bit 1 for lane 1, and so on. The GPU has
  functions that build one for you.

  The first is the <<bold>>ballot<</bold>>. Each lane answers a yes-or-no question,
  and every lane gets back the same mask of the lanes that said yes. In
  an 8-lane picture:

    <<dim>>// CUDA and HIP<</dim>>
    lane      7 6 5 4 3 2 1 0
    v < 0     n n y n n y y n
    mask bit  0 0 1 0 0 1 1 0

  The number of 1 bits in a mask is its <<bold>>population count<</bold>>: here 3
  lanes said yes. CUDA packs 32 answers into an unsigned int. A gfx942
  wave has 64 lanes, so in HIP every lane mask is an
  <<teal>>unsigned long long<</teal>>, on wave32 GPUs too.

    <<dim>>// CUDA<</dim>>
    <<teal>>unsigned<</teal>> neg =
        <<purple>>__ballot_sync<</purple>>(<<blue>>0xffffffff<</blue>>, v < <<blue>>0<</blue>>);
    <<teal>>int<</teal>> n_neg = <<purple>>__popc<</purple>>(neg);

    <<dim>>// HIP<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> neg =
        <<purple>>__ballot<</purple>>(v < <<blue>>0<</blue>>);
    <<teal>>int<</teal>> n_neg = <<purple>>__popcll<</purple>>(neg);

  Two edits matter. The type grew from 32 to 64 bits, and <<purple>>__popc<</purple>>, which
  counts 32 bits, became <<purple>>__popcll<</purple>>, which counts 64. Keep the old type or
  the old count and the code still compiles, but lanes 32 to 63 vanish
  from the answer.

  <<blue>>0x<</blue>> starts a hexadecimal number. Each f in it is four 1 bits, so
  <<blue>>0xffffffff<</blue>> is 32 ones: all 32 lanes of a warp.

  The first argument of the CUDA call names the lanes that take part.
  HIP also has the shorter form above, with no mask argument.

  When lanes of a wave disagree at an <<amber>>if<</amber>>, the hardware runs one side
  with the other lanes switched off. A lane that is running is
  <<bold>>active<</bold>>. <<purple>>__activemask<</purple>> returns the mask of the active lanes.

    <<dim>>// CUDA: inside the branch<</dim>>
    <<teal>>unsigned<</teal>> on = <<purple>>__activemask<</purple>>();
    <<teal>>int<</teal>> here = <<purple>>__popc<</purple>>(on);

    <<dim>>// HIP<</dim>>
    <<amber>>if<</amber>> (v < <<blue>>0<</blue>>) {
        <<teal>>int<</teal>> here =
            <<purple>>__popcll<</purple>>(<<purple>>__activemask<</purple>>());
        cost[k] = here;
    }

  Inside that branch, here is the number of lanes that took it.

# STREAMS

  Most of the calls below take a stream. A <<bold>>stream<</bold>> is a queue of GPU
  work: things in one stream run in order, and different streams may
  overlap. The type is <<teal>>cudaStream_t<</teal>> in CUDA and <<teal>>hipStream_t<</teal>> in HIP.
  Functions whose name ends in Async put work in the queue and return at
  once, so the host can go on.

    <<dim>>// CUDA<</dim>>
    <<teal>>cudaStream_t<</teal>> side;
    <<purple>>cudaStreamCreate<</purple>>(&side);
    <<purple>>cudaMemsetAsync<</purple>>(d_sum, <<blue>>0<</blue>>, bytes,
                    side);

    <<dim>>// HIP<</dim>>
    <<teal>>hipStream_t<</teal>> side;
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipStreamCreate<</purple>>(&side));
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMemsetAsync<</purple>>(d_sum, <<blue>>0<</blue>>,
                          bytes, side));

  The stream comes last, and the size is in <<bold>>bytes<</bold>>: the number of
  elements times the size of one.

# MANAGED MEMORY AND PREFETCH

  <<bold>>Managed memory<</bold>> is one pointer that works on the host and on the
  device; the runtime can move its pages to the side that uses them.
  Moving a page at the moment of use makes the kernel wait, so a
  <<bold>>prefetch<</bold>> moves the pages ahead of time.

    <<dim>>// CUDA<</dim>>
    <<purple>>cudaMallocManaged<</purple>>(&u_map, bytes);
    <<purple>>cudaMemPrefetchAsync<</purple>>(u_map, bytes,
                         gpu, side);

  Both calls are prefix swaps. This one goes the other way: it brings
  the results back to the host.

    <<dim>>// HIP<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMemPrefetchAsync<</purple>>(u_map,
        bytes, hipCpuDeviceId, side));

  The third argument is the destination: a device number, or
  <<amber>>hipCpuDeviceId<</amber>> for host memory. See <<qid:hip_ama_04>>.

# LAUNCHING WITH LDS AND A STREAM

  AMD calls shared memory <<bold>>LDS<</bold>>, the local data share. It is still
  declared <<amber>>__shared__<</amber>>, one copy per block. Dynamic LDS, declared
  <<amber>>extern __shared__<</amber>> with no size, gets its size from the launch, in
  bytes.

    <<dim>>// CUDA<</dim>>
    rank_all<<<g, <<blue>>128<</blue>>,
        <<blue>>128<</blue>> * <<amber>>sizeof<</amber>>(<<teal>>double<</teal>>), side>>>
        (d_v, count);

    <<dim>>// HIP<</dim>>
    <<purple>>hipLaunchKernelGGL<</purple>>(rank_all,
        <<teal>>dim3<</teal>>(g), <<teal>>dim3<</teal>>(<<blue>>128<</blue>>),
        <<blue>>128<</blue>> * <<amber>>sizeof<</amber>>(<<teal>>double<</teal>>), side,
        d_v, count);

  Slot four of the macro is the byte count and slot five is the stream,
  in the same order as in the chevrons. A kernel that keeps several
  arrays in LDS needs the sum of their sizes.

# SYMBOLS

  A variable declared at file scope with <<amber>>__constant__<</amber>> or <<amber>>__device__<</amber>>
  lives on the GPU. Host code cannot assign to it; it copies bytes into
  it by name. The name is called a <<bold>>symbol<</bold>>.

    <<dim>>// CUDA<</dim>>
    <<amber>>__constant__<</amber>> <<teal>>int<</teal>> limits[<<blue>>4<</blue>>];
    <<purple>>cudaMemcpyToSymbol<</purple>>(limits, h_limits,
                       <<amber>>sizeof<</amber>>(h_limits));

    <<dim>>// HIP<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMemcpyToSymbol<</purple>>(
        HIP_SYMBOL(limits), h_limits,
        <<amber>>sizeof<</amber>>(h_limits)));

  <<amber>>HIP_SYMBOL<</amber>>(x) is only x. <<bold>>hipify<</bold>>, AMD's script that renames CUDA code to
  HIP, writes it so the same source also builds for NVIDIA. Give it the variable itself: no ampersand and no
  quotes. The source is an ordinary host pointer.

# ATOMICS

  Two threads that add to one address at the same moment can lose an
  addition. An <<bold>>atomic<</bold>> does the read, the change and the write as one
  step that nothing can interrupt. <<purple>>atomicAdd<</purple>> adds, and returns the value
  that was there before.

  CUDA also has names ending in _block, a cheaper promise that only
  covers threads of one block. HIP does not have them.

    <<dim>>// CUDA<</dim>>
    <<amber>>__shared__<</amber>> <<teal>>int<</teal>> tally[<<blue>>10<</blue>>];
    <<purple>>atomicAdd_block<</purple>>(&tally[k], weight);

    <<dim>>// HIP<</dim>>
    <<amber>>__shared__<</amber>> <<teal>>int<</teal>> tally[<<blue>>10<</blue>>];
    <<purple>>atomicAdd<</purple>>(&tally[k], weight);

  Nothing is lost: only one block can see its LDS, so an atomic on it
  already stays inside the block.

# ONE RESULT PER WAVE

  A thread's local variables are its own: no other wave can read them.
  When each wave has computed one number, one lane of it writes the number into an LDS
  array with a slot per wave, and after a barrier any thread can combine
  the slots.

    <<dim>>// CUDA: the last lane has the result<</dim>>
    <<amber>>if<</amber>> (threadIdx.x % <<blue>>32<</blue>> == <<blue>>31<</blue>>)
        high[threadIdx.x / <<blue>>32<</blue>>] = m;
    <<purple>>__syncthreads<</purple>>();

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> wave_no = threadIdx.x / warpSize;
    <<teal>>int<</teal>> lane_no = threadIdx.x % warpSize;
    <<amber>>if<</amber>> (lane_no == warpSize - <<blue>>1<</blue>>)
        high[wave_no] = m;
    <<purple>>__syncthreads<</purple>>();

  On a wave64 GPU the CUDA version writes from lanes 31 and 63 of each
  wave. Lane 31 does not hold the result, and the slot numbers are wrong
  too. It compiles, and it is quietly incorrect. When the result ends up
  in the first lane instead, the lane to test for is 0.

  NEXT TIER: how one lane reads another lane's value (<<bold>>shuffles<</bold>>), the
  64 KiB LDS budget, and what the hipify script leaves for you.

  Type <<purple>>examples<</purple>> for seven worked examples. The last one ends with
  the list of this tier's questions.

---

# EXAMPLE 1

  A kernel with no warps in it: the port is a copy.

    <<dim>>// CUDA and HIP<</dim>>
    <<amber>>__global__<</amber>> <<teal>>void<</teal>> mix(<<amber>>const<</amber>> <<teal>>float<</teal>>* a,
        <<amber>>const<</amber>> <<teal>>float<</teal>>* b, <<teal>>float<</teal>>* out,
        <<teal>>float<</teal>> t, <<teal>>int<</teal>> count) {
        <<teal>>int<</teal>> k = blockIdx.x * blockDim.x
              + threadIdx.x;
        <<amber>>if<</amber>> (k >= count) <<amber>>return<</amber>>;
        <<teal>>float<</teal>> gap = b[k] - a[k];
        out[k] = a[k] + t * gap;
    }

  <<dim>>The bounds check, the index and the arithmetic are all plain CUDA.<</dim>>

# EXAMPLE 2

  Is the wave unanimous? Compare the ballot with the active lanes.

    <<dim>>// HIP<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> done =
        <<purple>>__ballot<</purple>>(err < tol);
    <<teal>>bool<</teal>> all_done =
        done == <<purple>>__activemask<</purple>>();

  <<dim>>Both sides are 64 bits, so the comparison covers every lane of a
  wave64 and of a wave32.<</dim>>

# EXAMPLE 3

  Read one bit of a mask: did lane 5 vote yes?

    <<dim>>// CUDA and HIP<</dim>>
    mask            ...0010 0110
    shifted right 5 ...0000 0001
    last bit        1, so yes

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> five = (neg >> <<blue>>5<</blue>>) & <<blue>>1<</blue>>;

# EXAMPLE 4

  Clear a buffer, launch on the same stream, then wait for the stream.

    <<dim>>// HIP<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMemsetAsync<</purple>>(d_hits, <<blue>>0<</blue>>,
        bytes, st));
    <<purple>>hipLaunchKernelGGL<</purple>>(count_hits,
        <<teal>>dim3<</teal>>(g), <<teal>>dim3<</teal>>(<<blue>>256<</blue>>), <<blue>>0<</blue>>, st,
        d_keys, d_hits, count);
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipStreamSynchronize<</purple>>(st));

  <<dim>>Same stream, so the clear always finishes before the kernel starts.<</dim>>

# EXAMPLE 5

  Read a device symbol back to the host.

    <<dim>>// CUDA<</dim>>
    <<purple>>cudaMemcpyFromSymbol<</purple>>(&h_seen, seen,
                         <<amber>>sizeof<</amber>>(<<teal>>int<</teal>>));

    <<dim>>// HIP<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMemcpyFromSymbol<</purple>>(
        &h_seen, HIP_SYMBOL(seen),
        <<amber>>sizeof<</amber>>(<<teal>>int<</teal>>)));

  <<dim>>The destination comes first in both directions.<</dim>>

# EXAMPLE 6

  Combine the per-wave slots after the barrier. This block has 128
  threads.

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> waves = blockDim.x / warpSize;
    <<amber>>if<</amber>> (threadIdx.x == <<blue>>0<</blue>>) {
        <<teal>>float<</teal>> top = high[<<blue>>0<</blue>>];
        <<amber>>for<</amber>> (<<teal>>int<</teal>> w = <<blue>>1<</blue>>; w < waves; ++w)
            top = <<purple>>fmaxf<</purple>>(top, high[w]);
        out[blockIdx.x] = top;
    }

  <<dim>>128 divides evenly by both wave sizes, so plain division is enough
  here. For any block size, round up.<</dim>>

# EXAMPLE 7

  An atomic maximum on LDS, then one on global memory.

    <<dim>>// HIP<</dim>>
    <<purple>>atomicMax<</purple>>(&best[bucket], score);
    <<purple>>__syncthreads<</purple>>();
    <<amber>>if<</amber>> (threadIdx.x < <<blue>>10<</blue>>)
        <<purple>>atomicMax<</purple>>(&all_best[threadIdx.x],
                  best[threadIdx.x]);

  <<dim>>The first kind stays inside the block. The second is seen by every
  block. Preview of Intermediate tier: with a shuffle a whole wave can
  agree on its maximum without touching LDS at all.<</dim>>

# QUESTIONS IN THIS TIER

    <<qid:hip_ama_01>>  <<dim>>number the waves<</dim>>
    <<qid:hip_ama_02>>  <<dim>>the active lanes<</dim>>
    <<qid:hip_ama_03>>  <<dim>>count a ballot<</dim>>
    <<qid:hip_ama_04>>  <<dim>>managed, then prefetch<</dim>>
    <<qid:hip_ama_05>>  <<dim>>launch with LDS<</dim>>
    <<qid:hip_ama_06>>  <<dim>>waves in a block<</dim>>
    <<qid:hip_ama_07>>  <<dim>>clear on a stream<</dim>>
    <<qid:hip_ama_08>>  <<dim>>set a constant<</dim>>
    <<qid:hip_ama_09>>  <<dim>>an atomic on LDS<</dim>>
    <<qid:hip_ama_10>>  <<dim>>one slot per wave<</dim>>
