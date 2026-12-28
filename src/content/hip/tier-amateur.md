# HIP · TIER 2 CONCEPTS (AMATEUR)

  Now you write whole kernels and the host calls around them. You also
  meet another thing that a new prefix cannot repair: numbers that
  have to be 64 bits wide.

  Read this once. To see it again, type <<purple>>concepts<</purple>>.

# THE NUMBER OF MY WAVE

  A block is cut into waves of <<amber>>warpSize<</amber>> lanes, starting with thread 0.
  So the first <<amber>>warpSize<</amber>> threads are wave 0, the next ones wave 1, and
  so on. Divide, and you have the wave. Take the rest, and you have the
  lane. On gfx942 it looks like this:

    threadIdx.x   0  63  64 127 128
    wave          0   0   1   1   2
    lane          0  63   0  63   0

  CUDA code often writes the number 32 here. In HIP each such 32
  becomes <<amber>>warpSize<</amber>>.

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

  There is no check against the end of the rows here. That is fine when
  a task says that there is exactly one thread for each element. Then
  no thread is left over.

# HOW MANY WAVES A BLOCK HAS

  Divide the threads of the block by the size of a wave, and round up.
  The last wave may be only partly full, and it counts too.

    a block of 100 threads
    gfx942   64 + 36         2 waves
    RDNA     32 + 32 + 32 + 4    4 waves

  A whole division rounds down. You know the way out from counting
  blocks in CUDA: add one less than the divisor first. The divisor is
  the number you divide by.

# A MASK: ONE BIT FOR EACH LANE

  Inside the computer a whole number is a row of <<bold>>bits<</bold>>, and each bit is
  0 or 1. A <<bold>>lane mask<</bold>> uses such a row as switches, one bit for each
  lane. Bit 0 stands at the right end and belongs to lane 0. Here lanes
  1, 2 and 5 are switched on:

    lane       7 6 5 4 3 2 1 0
    mask bit   0 0 1 0 0 1 1 0

  A wave on gfx942 has 64 lanes, so its mask needs 64 bits. The type
  for that is <<teal>>unsigned long long<</teal>>. It is a whole number of 64 bits, and
  unsigned means that it is never below 0. HIP uses it for every lane
  mask, also on GPUs with waves of 32.

  CUDA code keeps a mask in an <<teal>>unsigned int<</teal>>. That has only 32 bits. In
  HIP it loses lanes 32 to 63, and nobody tells you.

# THE BALLOT: ASK THE WHOLE WAVE

  In a <<bold>>ballot<</bold>> each lane answers a yes-or-no question. Then every lane
  gets the same mask back, with a 1 for each lane that said yes.
  <<purple>>__ballot<</purple>> does this. Its name starts with two underscores. Here each
  lane holds a number v and is asked whether it is below 0:

    lane       7 6 5 4 3 2 1 0
    v < 0 ?    n n y n n y y n
    mask bit   0 0 1 0 0 1 1 0

  How many lanes said yes? Count the 1 bits. <<purple>>__popcll<</purple>> counts them in 64
  bits, and here it gives 3. This count is called the <<bold>>population count<</bold>>
  of the mask.

    <<dim>>// CUDA<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>int<</teal>> neg =
        <<purple>>__ballot_sync<</purple>>(<<blue>>0xffffffff<</blue>>, v < <<blue>>0<</blue>>);
    <<teal>>int<</teal>> n_neg = <<purple>>__popc<</purple>>(neg);

    <<dim>>// HIP<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> neg =
        <<purple>>__ballot<</purple>>(v < <<blue>>0<</blue>>);
    <<teal>>int<</teal>> n_neg = <<purple>>__popcll<</purple>>(neg);

  The CUDA call takes a mask first, and 0xffffffff is a way to write 32
  bits that are all 1. HIP has <<purple>>__ballot<</purple>>, which needs no such mask.

  <<purple>>__popc<</purple>> without the ll exists in HIP too, but it counts only 32 bits.
  For a lane mask always take <<purple>>__popcll<</purple>>.

# WHICH LANES ARE RUNNING

  At an <<amber>>if<</amber>> some lanes of a wave may say yes and others no. The GPU then
  runs the lines for the yes lanes, while the others are switched off.
  A lane that is running now is <<bold>>active<</bold>>. <<purple>>__activemask()<</purple>> gives you the
  mask of the active lanes. It takes nothing, and the round brackets
  stay.

    <<dim>>// CUDA: inside the if<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>int<</teal>> on = <<purple>>__activemask<</purple>>();
    <<teal>>int<</teal>> here = <<purple>>__popc<</purple>>(on);

    <<dim>>// HIP: inside the if<</dim>>
    <<amber>>if<</amber>> (v < <<blue>>0<</blue>>) {
        <<teal>>int<</teal>> here =
            <<purple>>__popcll<</purple>>(<<purple>>__activemask<</purple>>());
        cost[k] = here;
    }

  The box <<amber>>here<</amber>> now has the number of lanes that said yes at the <<amber>>if<</amber>>. A
  lane mask that you keep in a box needs the 64-bit type in HIP, and
  this one does too.

# A STREAM OF YOUR OWN

  A stream is a queue of work for the GPU. Work in one stream runs in
  the order in which you put it there. Work in two streams may run at
  the same time. The type is <<teal>>hipStream_t<</teal>>.

  A call whose name ends in <<bold>>Async<</bold>> only puts its work into a queue and
  returns at once. The stream comes last in its brackets.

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

  Read the last call as: fill what <<amber>>d_sum<</amber>> points to with 0, for so many
  bytes, on the stream <<amber>>side<</amber>>. The bytes are the number of elements times
  the size of one, with the type of the elements in <<amber>>sizeof<</amber>>.

# MANAGED MEMORY, MOVED IN TIME

  <<purple>>hipMallocManaged<</purple>> is CUDA's <<purple>>cudaMallocManaged<</purple>> with the new prefix. You
  get one pointer that works on the host and on the GPU. <<purple>>hipFree<</purple>> gives
  the memory back.

  The memory is cut into pieces called <<bold>>pages<</bold>>. On some computers a page
  moves by itself to the side that uses it, and the kernel waits for it.
  On others it stays in the memory of the host, and the kernel reads it
  from far away. Both are slow. So move the pages before the launch.
  That is a <<bold>>prefetch<</bold>>.

    <<dim>>// CUDA<</dim>>
    <<purple>>cudaMallocManaged<</purple>>(&u_map, bytes);
    <<purple>>cudaMemPrefetchAsync<</purple>>(u_map, bytes,
                         gpu, side);

  The first call fills your pointer, so it takes <<amber>>&u_map<</amber>>. The second one
  only uses it. It takes four things: the pointer, the size in bytes,
  where to, and the stream. A GPU is named by its number.

    <<dim>>// HIP: the same memory<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMallocManaged<</purple>>(&u_map,
                               bytes));
    <<dim>>// the other way: back to the host<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMemPrefetchAsync<</purple>>(u_map,
        bytes, hipCpuDeviceId, side));

  <<purple>>hipCpuDeviceId<</purple>> stands for the host. With the number of a GPU the
  pages go there.

# LAUNCHING WITH LDS AND A STREAM

  AMD's name for shared memory is <<bold>>LDS<</bold>>, the local data share. In the
  code it is still <<amber>>__shared__<</amber>>, one copy for each block.

  When a kernel declares <<amber>>extern __shared__<</amber>> without a size, the launch
  gives the size, in bytes. In the macro this is place 4, and the
  stream is place 5.

    <<dim>>// CUDA<</dim>>
    rank_all<<<g, <<blue>>128<</blue>>,
        <<blue>>128<</blue>> * sizeof(<<teal>>double<</teal>>), side>>>
        (d_v, count);

    <<dim>>// HIP<</dim>>
    <<purple>>hipLaunchKernelGGL<</purple>>(rank_all,
        <<teal>>dim3<</teal>>(g), <<teal>>dim3<</teal>>(<<blue>>128<</blue>>),
        <<blue>>128<</blue>> * sizeof(<<teal>>double<</teal>>), side,
        d_v, count);

  That is room for one row of 128 doubles. A kernel that keeps several
  rows in LDS needs the sum of their sizes.

# SETTING A GPU VARIABLE FROM THE HOST

  A variable at the top of the file with <<amber>>__constant__<</amber>> lives on the GPU.
  Host code cannot just write = 4 to it. It copies bytes into it, and
  it finds the variable by its name. Such a name is called a <<bold>>symbol<</bold>>.

    <<dim>>// CUDA<</dim>>
    <<amber>>__constant__<</amber>> <<teal>>int<</teal>> limits[<<blue>>4<</blue>>];
    <<purple>>cudaMemcpyToSymbol<</purple>>(limits, h_limits,
                       sizeof(h_limits));

    <<dim>>// HIP<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMemcpyToSymbol<</purple>>(
        <<purple>>HIP_SYMBOL<</purple>>(limits), h_limits,
        sizeof(h_limits)));

  First where to, then where from, then how many bytes.

  Where to is the bare name, with no <<amber>>&<</amber>>. In HIP it stands inside
  <<purple>>HIP_SYMBOL(...)<</purple>>. That macro gives back just what you put in, so on an
  AMD GPU it changes nothing. HIP code can also be built for NVIDIA
  GPUs, and the macro is there for that. So always write it. AMD's
  script <<bold>>hipify<</bold>>, which renames CUDA code to HIP, writes it too.

  Where from is an address on the host. <<amber>>h_limits<</amber>> is a row, and the name
  of a row is an address already. An ordinary box is not. Write <<amber>>&<</amber>> in
  front of its name to get its address, as you do in <<amber>>&d_ids<</amber>>.

# ATOMICS

  Adding to a box is three steps: read it, add, write it back. Two
  threads may do that at the same moment, and then one addition is
  lost:

    the box holds 5
    thread A reads 5, thread B reads 5
    A writes 6, B writes 6
    two were added, but it holds 6

  An <<bold>>atomic<</bold>> does the three steps as one, and no other thread can come
  in between. <<purple>>atomicAdd<</purple>> takes the address of the box and the number to
  add. It also gives back the old value, which you may ignore.

    <<dim>>// CUDA<</dim>>
    <<amber>>__shared__<</amber>> <<teal>>int<</teal>> tally[<<blue>>10<</blue>>];
    <<purple>>atomicAdd_block<</purple>>(&tally[k], weight);

    <<dim>>// HIP<</dim>>
    <<amber>>__shared__<</amber>> <<teal>>int<</teal>> tally[<<blue>>10<</blue>>];
    <<purple>>atomicAdd<</purple>>(&tally[k], weight);

  <<amber>>tally[k]<</amber>> is one box in the row, and <<amber>>&tally[k]<</amber>> is the address of that
  box. When the box is an <<teal>>unsigned int<</teal>>, you may also write the number
  as 1u. The u says that it is unsigned.

  Nobody promises what is in a row in LDS at the start. So before the
  first atomic the threads set every box to 0, and the block meets at
  a barrier.

  The ending _block is a cheaper kind in CUDA that counts only for the
  threads of one block. HIP has no such names, and you lose nothing.
  Only one block can see its LDS, so a plain atomic there stays in the
  block anyway.

# ONE RESULT PER WAVE

  The boxes that a kernel makes belong to one thread. No other wave can
  read them. Say a wave has worked out one number together, such as a
  sum, and one of its lanes holds it. The next tier shows how a wave
  does that. Then that lane writes it into a row in LDS, with one place
  for each wave.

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

  The question in the <<amber>>if<</amber>> picks one lane in each wave. The number of the
  wave picks the place. Here it is the last lane. When the first lane
  holds the result, ask for lane 0.

  The CUDA version still compiles in HIP, but it is wrong, and
  nobody tells you. On gfx942 lane 31 is in the middle of the wave.

  NEXT TIER: how a lane reads the value of another lane, how much LDS
  there is, and what the hipify script leaves for you.

  Type <<purple>>examples<</purple>> for seven worked examples. The last one ends with the
  list of this tier's questions.

---

# EXAMPLE 1

  A kernel without a word about waves. The port is a copy.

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

# EXAMPLE 2

  Did every lane say yes? Compare the ballot with the active lanes.

    <<dim>>// HIP<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> done =
        <<purple>>__ballot<</purple>>(err < tol);
    <<teal>>bool<</teal>> all_done =
        done == <<purple>>__activemask<</purple>>();

  Both sides are 64 bits wide, so every lane is compared.

# EXAMPLE 3

  Read one bit of a mask: did lane 5 say yes? The sign >> moves all
  bits to the right. After 5 steps the bit of lane 5 stands at the
  right end, and & 1 keeps only that one.

    mask            ...0010 0110
    5 to the right  ...0000 0001
    last bit        1, so yes

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> five = (neg >> <<blue>>5<</blue>>) & <<blue>>1<</blue>>;

# EXAMPLE 4

  Clear a row, launch on the same stream, then wait for that stream.

    <<dim>>// HIP<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMemsetAsync<</purple>>(d_hits, <<blue>>0<</blue>>,
        bytes, st));
    <<purple>>hipLaunchKernelGGL<</purple>>(count_hits,
        <<teal>>dim3<</teal>>(g), <<teal>>dim3<</teal>>(<<blue>>256<</blue>>), <<blue>>0<</blue>>, st,
        d_keys, d_hits, count);
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipStreamSynchronize<</purple>>(st));

  Both jobs are in one stream, so the row is empty before the kernel
  starts.

# EXAMPLE 5

  Copy a GPU variable back to the host. Now the host box comes first,
  because the first place is always where to.

    <<dim>>// CUDA<</dim>>
    <<purple>>cudaMemcpyFromSymbol<</purple>>(&h_seen, seen,
                         sizeof(<<teal>>int<</teal>>));

    <<dim>>// HIP<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMemcpyFromSymbol<</purple>>(
        &h_seen, <<purple>>HIP_SYMBOL<</purple>>(seen),
        sizeof(<<teal>>int<</teal>>)));

# EXAMPLE 6

  After the barrier one thread puts the results of all waves together.
  This block has 128 threads.

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> waves = blockDim.x / warpSize;
    <<amber>>if<</amber>> (threadIdx.x == <<blue>>0<</blue>>) {
        <<teal>>float<</teal>> top = high[<<blue>>0<</blue>>];
        <<amber>>for<</amber>> (<<teal>>int<</teal>> w = <<blue>>1<</blue>>; w < waves; ++w)
            top = <<purple>>fmaxf<</purple>>(top, high[w]);
        out[blockIdx.x] = top;
    }

  128 can be divided by 64 and by 32 with nothing left, so there is no
  need to round up here.

# EXAMPLE 7

  The largest value with an atomic: first in LDS, then in global
  memory.

    <<dim>>// HIP<</dim>>
    <<purple>>atomicMax<</purple>>(&best[bucket], score);
    <<purple>>__syncthreads<</purple>>();
    <<amber>>if<</amber>> (threadIdx.x < <<blue>>10<</blue>>)
        <<purple>>atomicMax<</purple>>(&all_best[threadIdx.x],
                  best[threadIdx.x]);

  Only this block sees <<amber>>best<</amber>>. All blocks see <<amber>>all_best<</amber>>. Both rows need
  their start values before the first atomic.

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
