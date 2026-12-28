# HIP · TIER 5 CONCEPTS (MASTER)

  The last questions put the pieces together. A wave acts as one, a
  kernel gets types and numbers filled in, and you finish a port that a
  script began.

  Read this once. To see it again, type <<purple>>concepts<</purple>>.

# ONE ATOMIC FOR A WHOLE WAVE

  Many kernels write into one shared list. Each lane with a result
  first gets a place in the list: it adds 1 to a counter with an
  atomic. The old value that comes back is its place.

    <<dim>>// CUDA: one atomic per lane<</dim>>
    <<teal>>int<</teal>> slot = <<purple>>atomicAdd<</purple>>(tail, <<blue>>1<</blue>>);

  <<amber>>tail<</amber>> is a pointer to the counter. It holds an address already, so
  there is no <<amber>>&<</amber>>. In a text, <<amber>>*tail<</amber>> means the number that <<amber>>tail<</amber>> points to.

  Atomics on one counter run one after the other, so 64 lanes stand in
  line. It is quicker when one lane, the leader, asks for all of them.
  It adds the number of lanes that want a place. The old value says
  where the places start. Say the counter is at 20, and lanes 1, 4 and
  6 want a place:

    the leader, lane 1, adds 3
    the counter goes from 20 to 23
    the places start at 20
    lane 1  rank 0  place 20
    lane 4  rank 1  place 21
    lane 6  rank 2  place 22

  Only the leader knows the 20. So it has to tell the others, with a
  broadcast.

    <<dim>>// HIP: n lanes want a place<</dim>>
    <<teal>>int<</teal>> start = <<blue>>0<</blue>>;
    <<amber>>if<</amber>> (lane == first)
        start = <<purple>>atomicAdd<</purple>>(tail, n);
    start = <<purple>>__shfl<</purple>>(start, first);
    list[start + rank] = item;

  <<amber>>first<</amber>> is the lane of the leader. Its rank is 0, so you could ask for
  that instead. The broadcast stands behind the <<amber>>if<</amber>>, not inside it. All
  lanes have to be there to hear the number.

  For a plain count like this one, AMD's compiler often does the trick
  by itself. Learn it for the cases that the compiler does not see.

# TEMPLATE KERNELS AND THE MACRO

  A <<bold>>template<</bold>> is a recipe with gaps. You fill the gaps between < and >
  when you use it. This kernel has a gap for a type and one for a
  number:

    <<dim>>// CUDA and HIP<</dim>>
    <<amber>>template<</amber>> <typename T, <<teal>>int<</teal>> N>
    <<amber>>__global__<</amber>> <<teal>>void<</teal>> tint(T* px) {
        px[threadIdx.x] += N;
    }

  T is the gap for the type, and N is the gap for the number.
  tint<short, 3> is that kernel with short for T and 3 for N.
  A <<teal>>short<</teal>> is a small whole number of 2 bytes.

  A macro cuts what stands in its brackets into pieces at each comma.
  Round brackets protect a comma, but < and > do not. So the macro
  would cut tint<short, 3> in two. <<purple>>HIP_KERNEL_NAME(...)<</purple>> keeps it
  together.

    <<dim>>// CUDA<</dim>>
    tint<short, 3><<<g, 128>>>(d_z);

    <<dim>>// HIP<</dim>>
    <<purple>>hipLaunchKernelGGL<</purple>>(
        <<purple>>HIP_KERNEL_NAME<</purple>>(tint<short, 3>),
        <<teal>>dim3<</teal>>(g), <<teal>>dim3<</teal>>(<<blue>>128<</blue>>), <<blue>>0<</blue>>, <<blue>>0<</blue>>, d_z);

# COOPERATIVE GROUPS: TILES

  A <<bold>>cooperative group<</bold>> is an object that stands for some threads that
  work together. You do not work out lane numbers. You ask the group.

  All its names start with <<amber>>cg::<</amber>>. That is a family name for names, like
  <<amber>>std::<</amber>>.

  First you ask for the block, and then you cut it into <<bold>>tiles<</bold>>. A tile
  is a group with a fixed number of threads. That number stands between
  < and >.

    <<dim>>// CUDA and HIP<</dim>>
    <<amber>>auto<</amber>> quad = cg::tiled_partition<4>(
        cg::this_thread_block());

  <<amber>>auto<</amber>> leaves it to the compiler to find the type. You can also write
  the type yourself. For a tile of 4 threads it is
  cg::thread_block_tile<4>.

  The number must be known when the compiler builds the kernel, so
  <<amber>>warpSize<</amber>> cannot stand there. On gfx942 a tile of 64 threads is
  exactly one wave. That is why some tasks here do write 64, and then
  they name the GPU.

# ASKING A TILE

  You ask with the dot, as you do with a struct.

    <<dim>>// CUDA and HIP<</dim>>
    <<teal>>int<</teal>> r = quad.thread_rank();
    <<teal>>float<</teal>> first = quad.shfl(v, <<blue>>0<</blue>>);
    quad.sync();

  <<amber>>thread_rank()<</amber>> is my place in the tile, counted from 0. <<amber>>shfl(v, 0)<</amber>>
  gives every thread the v of place 0. <<amber>>sync()<</amber>> waits for the threads of
  the tile.

  A tile can also vote. In HIP the ballot of a tile has 64 bits. Bit 0
  belongs to the thread at place 0, bit 1 to the thread at place 1.

    <<dim>>// HIP<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> low =
        quad.ballot(v < floor_v);
    <<teal>>int<</teal>> n_low = <<purple>>__popcll<</purple>>(low);

# THE BITS BELOW MY OWN

  How many threads below me said yes? This is the rank from the
  Experienced tier, but there is no ready-made mask for a tile. You
  build one. Shift a 1 to your own place r, and then take 1 away. Say r
  is 3:

    1 shifted by 3   0 0 0 0 1 0 0 0
    minus 1          0 0 0 0 0 1 1 1

  The result has a 1 for the places 0, 1 and 2. These are the places
  below 3. Put it together with the vote by <<amber>>&<</amber>>, and count.

  Take <<amber>>1ull<</amber>> for the 1, because r can be as large as 63. And write round
  brackets around the shift. Without them the 1 is taken away from r
  first. The sign - goes before <<amber>>&<</amber>>, so the whole mask needs no second
  pair. But a second pair makes the line easier to read.

# FINISHING WHAT HIPIFY STARTED

  Here every lane votes, and one lane in each warp keeps the largest
  count. atomicMax is the atomic for that: it keeps the larger of two
  numbers. hipify-perl changes nothing here, because all the names exist
  in HIP too.

    <<dim>>// CUDA<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>int<</teal>> late = <<purple>>__ballot_sync<</purple>>(
        <<blue>>0xffffffff<</blue>>, t > deadline);
    <<amber>>if<</amber>> ((threadIdx.x & <<blue>>31<</blue>>) == <<blue>>31<</blue>>)
        <<purple>>atomicMax<</purple>>(worst, <<purple>>__popc<</purple>>(late));

  <<amber>>threadIdx.x & 31<</amber>> is a quick way to write the rest after a division by
  32. Four things here are made for waves of 32:

    0xffffffff      a 64-bit mask
    unsigned int    unsigned long long
    __popc          __popcll
    & 31, == 31     warpSize

    <<dim>>// HIP<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> full = ~<<blue>>0ull<</blue>>;
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> late =
        <<purple>>__ballot_sync<</purple>>(full,
                      t > deadline);
    <<teal>>int<</teal>> lane = threadIdx.x % warpSize;
    <<teal>>int<</teal>> n_late = <<purple>>__popcll<</purple>>(late);
    <<amber>>if<</amber>> (lane == warpSize - <<blue>>1<</blue>>)
        <<purple>>atomicMax<</purple>>(worst, n_late);

  The compiler complains only about the first of the four. Repair just
  that one, and the code builds and counts at most 32 lanes.

  The vote stands before the <<amber>>if<</amber>>. Inside it only one lane is active, so
  a ballot there would hear only one answer.

# LANES WITH THE SAME VALUE

  <<purple>>__match_any_sync(mask, value)<</purple>> compares a value across the wave. Each
  lane gets the mask of all lanes whose value is the same as its own.
  My own lane is always in it.

    lane             5 4 3 2 1 0
    value            7 9 7 7 9 4
    lanes with 7 get 1 0 1 1 0 0
    lanes with 9 get 0 1 0 0 1 0
    the lane with 4  0 0 0 0 0 1

    <<dim>>// CUDA<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>int<</teal>> kin = <<purple>>__match_any_sync<</purple>>(
        <<blue>>0xffffffff<</blue>>, page);

    <<dim>>// HIP<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> kin =
        <<purple>>__match_any_sync<</purple>>(~<<blue>>0ull<</blue>>, page);
    <<teal>>int<</teal>> family = <<purple>>__popcll<</purple>>(kin);

  The mask follows the 64-bit rule: <<amber>>~0ull<</amber>> for the whole wave, or
  <<purple>>__activemask()<</purple>> when only the active lanes should count.

# ADDING UP IN ONE CALL

  A sum over the wave does not need a loop. One call does it, and every
  lane gets the result. The names are <<purple>>__reduce_add_sync<</purple>> for the sum,
  <<purple>>__reduce_max_sync<</purple>> for the largest and <<purple>>__reduce_min_sync<</purple>> for the
  smallest. The mask comes first, then the value.

    <<dim>>// CUDA<</dim>>
    <<teal>>int<</teal>> longest = <<purple>>__reduce_max_sync<</purple>>(
        <<blue>>0xffffffff<</blue>>, len);

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> longest = <<purple>>__reduce_max_sync<</purple>>(
        ~<<blue>>0ull<</blue>>, len);

# RUNNING TOTALS: THE WAVE SCAN

  A <<bold>>scan<</bold>> gives each lane the total of all lanes up to its own. It is
  <<bold>>inclusive<</bold>> when my own value counts too. Three lanes with 5, 1 and 2
  get 5, 6 and 8.

  A wave does this in a few rounds. Each lane adds the value from 1
  lane below, then from 2 below, then from 4, and so on. Here 8 lanes
  hold 1 each:

    lane      0 1 2 3 4 5 6 7
    start     1 1 1 1 1 1 1 1
    d = 1     1 2 2 2 2 2 2 2
    d = 2     1 2 3 4 4 4 4 4
    d = 4     1 2 3 4 5 6 7 8

  <<purple>>__shfl_up(v, d)<</purple>> reads from the lane that is d places lower. Lanes 0
  to d - 1 have nobody there. They get their own value back, so they
  must not add it. The others have a number of at least d, and they do
  add.

    <<dim>>// CUDA: the largest so far<</dim>>
    <<amber>>for<</amber>> (<<teal>>int<</teal>> d = <<blue>>1<</blue>>; d < <<blue>>32<</blue>>; d *= <<blue>>2<</blue>>) {
        <<teal>>int<</teal>> got = <<purple>>__shfl_up_sync<</purple>>(
            <<blue>>0xffffffff<</blue>>, top, d);
        <<amber>>if<</amber>> (lane >= d)
            top = <<purple>>max<</purple>>(top, got);
    }

    <<dim>>// HIP: the largest so far<</dim>>
    <<amber>>for<</amber>> (<<teal>>int<</teal>> d = <<blue>>1<</blue>>; d < warpSize;
         d *= <<blue>>2<</blue>>) {
        <<teal>>int<</teal>> got = <<purple>>__shfl_up<</purple>>(top, d);
        <<amber>>if<</amber>> (lane >= d)
            top = <<purple>>max<</purple>>(top, got);
    }

  First shuffle, then ask. In the <<amber>>if<</amber>> a shuffle would leave out lanes
  that others want to read from.

# LDS BUDGETS FOR TILES

  The word tile has a second meaning: a small square piece of a large
  matrix. Kernels copy such pieces into LDS. The launch has to ask for
  all of them together, in bytes. Three squares of 48 x 48 floats need
  3 * 48 * 48 * 4 = 27648 bytes. gfx942 has 65536, so they fit.

    <<dim>>// CUDA<</dim>>
    <<teal>>size_t<</teal>> lds = <<blue>>3<</blue>> * <<blue>>48<</blue>> * <<blue>>48<</blue>>
               * sizeof(<<teal>>float<</teal>>);
    relax3d<<<
        <<teal>>dim3<</teal>>(gx, gy), <<teal>>dim3<</teal>>(<<blue>>24<</blue>>, <<blue>>8<</blue>>),
        lds, side>>>(d_u, nx);

    <<dim>>// HIP<</dim>>
    <<teal>>size_t<</teal>> lds = <<blue>>3<</blue>> * <<blue>>48<</blue>> * <<blue>>48<</blue>>
               * sizeof(<<teal>>float<</teal>>);
    <<purple>>hipLaunchKernelGGL<</purple>>(relax3d,
        <<teal>>dim3<</teal>>(gx, gy), <<teal>>dim3<</teal>>(<<blue>>24<</blue>>, <<blue>>8<</blue>>),
        lds, side, d_u, nx);

  Ask for more than a workgroup may have, and the launch fails. The
  kernel never runs.

# TELLING THE HOST THAT YOU ARE DONE

  The host can watch a counter in mapped pinned memory while a kernel
  still runs. When the counter changes, the host reads the results. So
  the results must be there before the counter changes.

  A GPU does not promise that by itself. Writes may arrive in another
  order. A <<bold>>fence<</bold>> helps: what a thread wrote before the fence arrives
  before what it writes after it. There are three fences, one for each
  group that is watching:

    __threadfence_block()   my block
    __threadfence()         this GPU
    __threadfence_system()  the host too

  Atomics know this difference as well. Plain <<purple>>atomicAdd<</purple>> is made for the
  threads of this GPU. <<purple>>atomicAdd_system<</purple>> also works together with the
  host.

  A fence counts only for the thread that calls it. When a whole block
  has written results, it takes three steps:

    1. every thread calls the fence
    2. the block meets at a barrier
    3. one thread changes the counter

    <<dim>>// CUDA and HIP: for other blocks<</dim>>
    <<amber>>if<</amber>> (threadIdx.x == <<blue>>0<</blue>>) {
        row_sum[blockIdx.x] = s;
        <<purple>>__threadfence<</purple>>();
        <<purple>>atomicAdd<</purple>>(rows_ready, <<blue>>1<</blue>>);
    }

  In this example one thread did all the writing, so it needs no
  barrier. <<amber>>rows_ready<</amber>> is a pointer to the counter. The amount has the
  type of the counter: 1 for an <<teal>>int<</teal>>, and 1u for an <<teal>>unsigned int<</teal>>.

  This was the last lesson of the track.

  Type <<purple>>examples<</purple>> for seven worked examples. The last one ends with the
  list of this tier's questions.

---

# EXAMPLE 1

  One place for each lane is not always enough. Here each lane wants
  room for <<amber>>len<</amber>> bytes, and <<amber>>sum<</amber>> is what the whole wave needs.

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> at = <<blue>>0<</blue>>;
    <<amber>>if<</amber>> (lane == <<blue>>0<</blue>>)
        at = <<purple>>atomicAdd<</purple>>(heap_top, sum);
    at = <<purple>>__shfl<</purple>>(at, <<blue>>0<</blue>>);

  Now each lane also needs the lengths of the lanes below it. That is a
  scan.

# EXAMPLE 2

  From a scan to those places: take your own value away again.

    len        3 1 4 2
    scan       3 4 8 10
    minus len  0 3 4 8

    <<dim>>// HIP: run is the scan of len<</dim>>
    <<teal>>int<</teal>> my_place = at + run - len;

  A scan without your own value is called exclusive.

# EXAMPLE 3

  One atomic for each group of lanes with the same value. The sign !
  means not.

    <<dim>>// HIP<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> kin =
        <<purple>>__match_any_sync<</purple>>(~<<blue>>0ull<</blue>>, page);
    <<teal>>bool<</teal>> chief =
        !(kin & <<purple>>__lanemask_lt<</purple>>());
    <<amber>>if<</amber>> (chief)
        <<purple>>atomicAdd<</purple>>(&uses[page],
                  <<purple>>__popcll<</purple>>(kin));

  A lane is the chief when no lane of its group stands below it.

# EXAMPLE 4

  The average of 8 threads with a tile. The loop is a butterfly.

    <<dim>>// HIP<</dim>>
    <<amber>>auto<</amber>> oct = cg::tiled_partition<8>(
        cg::this_thread_block());
    <<teal>>float<</teal>> s = v;
    <<amber>>for<</amber>> (<<teal>>int<</teal>> d = <<blue>>4<</blue>>; d > <<blue>>0<</blue>>; d /= <<blue>>2<</blue>>)
        s += oct.shfl_xor(s, d);
    s /= oct.size();

  It works on waves of 64 and of 32, because 8 fits into both.

# EXAMPLE 5

  The host watches a counter. <<amber>>h_done<</amber>> points to mapped pinned memory.

    <<dim>>// CUDA and HIP<</dim>>
    <<amber>>volatile<</amber>> <<teal>>unsigned<</teal>> <<teal>>int<</teal>>* seen = h_done;
    <<amber>>while<</amber>> (*seen < blocks) {
        <<dim>>// free to do other work<</dim>>
    }

  volatile makes the CPU read the memory again each time.

# EXAMPLE 6

  Names from older HIP code. <<amber>>__AMDGCN_WAVEFRONT_SIZE<</amber>> was a macro with
  the size of a wave. It is gone since ROCm 7.2, and a test like #if
  reads an unknown name as 0. So old code picks the wrong branch
  without a message. Read <<amber>>warpSize<</amber>> instead.

  <<purple>>__launch_bounds__(a, b)<</purple>> tells the compiler what launches to expect.
  The first number means the same as in CUDA: the most threads in a
  block. The second one does not, so do not copy it.

# EXAMPLE 7

  What to look for in a file that comes out of hipify:

    0xffffffff
    masks in an unsigned int
    __popc and __ffs
    1 or 1u that is shifted by a lane
    32, 31 and 16
    atomics that end in _block
    warpSize in host code

  Where to go next: rocBLAS and MIOpen have fast ready-made kernels,
  rocPRIM has scans and sums, and rocprofv3 measures your
  own.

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
