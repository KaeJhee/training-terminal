# HIP · TIER 3 CONCEPTS (INTERMEDIATE)

  Read this once. To see it again, type <<purple>>concepts<</purple>>.

  This tier is about what a block and a wave can share, and about the
  parts of a port that a renaming script leaves to you.

# HOW MUCH LDS A BLOCK HAS

  <<bold>>1 KiB<</bold>> is 1024 bytes. AMD's word for a block is <<bold>>workgroup<</bold>>. On gfx942 a
  workgroup may use 64 KiB of LDS. That is 64 * 1024 = 65536 bytes.

  How many elements is that? Divide by the bytes of one element. A
  double has 8 bytes, so 65536 / 8 = 8192 doubles fill it.

    <<dim>>// CUDA and HIP: 8 KiB<</dim>>
    <<amber>>__shared__<</amber>> <<teal>>int<</teal>> seen[<<blue>>2048<</blue>>];

  The number in the square brackets must be known when the compiler
  builds the kernel. You may also work it out there from plain numbers,
  such as 8 * 256. <<amber>>warpSize<</amber>> is read only when the kernel runs, so it
  cannot stand there.

# A PLACE FOR EACH WAVE

  How long must a row be that has one place for each wave? The size has
  to be a fixed number, but the number of waves depends on the GPU.
  Small waves give more waves. So count with the smallest wave, which
  has 32 lanes. For a block of 128 threads:

    waves of 32   128 / 32 = 4 waves
    waves of 64   128 / 64 = 2 waves

    <<dim>>// CUDA: always waves of 32<</dim>>
    <<amber>>__shared__<</amber>> <<teal>>float<</teal>> low[<<blue>>128<</blue>> / <<blue>>32<</blue>>];

    <<dim>>// HIP: enough for every wave size<</dim>>
    <<amber>>__shared__<</amber>> <<teal>>float<</teal>> low[<<blue>>4<</blue>>];

  Four places are right on both kinds of GPU. With two, an RDNA GPU
  would write past the end.

# SHUFFLES

  The boxes that a kernel makes belong to one thread. A <<bold>>shuffle<</bold>> is the
  exception: a lane reads the box of another lane in its own wave.

  <<purple>>__shfl_down(v, d)<</purple>> gives each lane the v of the lane that is d places
  higher. So lane 0 gets the v of lane d. With a wave of 8 lanes and d
  = 1:

    lane           0  1  2  3 ... 7
    v              5  8  2  9 ... 4
    shuffled       8  2  9  . ... 4

  The last lane has nobody above it, so it gets its own value back.

  HIP has these shuffles without a mask, and new CUDA code does not. A
  third value in the brackets, the <<bold>>width<</bold>>, would cut the wave into
  smaller groups. Leave it out: then it is the whole wave.

# ADDING UP A WAVE

  With shuffles a wave can add up its values in a few rounds. Start
  with half the wave as the distance. Each lane adds what it reads.
  Then halve the distance and do it again. Here 8 lanes hold 1 each:

    lane      0 1 2 3 4 5 6 7
    start     1 1 1 1 1 1 1 1
    down 4    2 2 2 2 . . . .
    down 2    4 4 . . . . . .
    down 1    8 . . . . . . .

  At the end lane 0 has the sum of all. The dots are lanes whose value
  no longer matters. This is called a <<bold>>reduction<</bold>>: many values become
  one. It needs a full wave with every lane running. A lane that is
  missing or switched off has no value to give.

    <<dim>>// CUDA: the first of five rounds<</dim>>
    cost += <<purple>>__shfl_down_sync<</purple>>(
        <<blue>>0xffffffff<</blue>>, cost, <<blue>>16<</blue>>);
    <<dim>>// the same with 8, 4, 2 and 1<</dim>>

    <<dim>>// HIP: all rounds in a loop<</dim>>
    <<amber>>for<</amber>> (<<teal>>int<</teal>> d = warpSize / <<blue>>2<</blue>>; d > <<blue>>0<</blue>>;
         d /= <<blue>>2<</blue>>)
        cost += <<purple>>__shfl_down<</purple>>(cost, d);

  <<amber>>d /= 2<</amber>> halves d. After 1 comes 0, because 1 / 2 is 0 between whole
  numbers, and the loop stops. Start at 16 on gfx942, and only the
  first 32 lanes are added up.

# THE BEST VALUE AND ITS PLACE

  Often you want to know not only the best value, but also where it
  stood. Then each lane has two boxes, the value and its place. Shuffle
  both by the same distance. Then decide once, and take both or none.

    <<dim>>// HIP: one round, largest value<</dim>>
    <<teal>>int<</teal>> far_len = <<purple>>__shfl_down<</purple>>(len, d);
    <<teal>>int<</teal>> far_id  = <<purple>>__shfl_down<</purple>>(id, d);
    <<amber>>if<</amber>> (far_len > len) {
        len = far_len;
        id  = far_id;
    }

  The place of the largest value is called the <<bold>>argmax<</bold>>, and the place of
  the smallest the <<bold>>argmin<</bold>>. Both shuffles stand before the <<amber>>if<</amber>>, because
  every lane has to take part in them.

# ONE LANE TELLS ALL

  <<purple>>__shfl(v, n)<</purple>> reads from lane n, whoever asks. So every lane gets the
  same value, the one of lane n. This is a <<bold>>broadcast<</bold>>. Store the result,
  or it is lost.

    <<dim>>// HIP: lane 0 of the upper half<</dim>>
    <<teal>>float<</teal>> mid = <<purple>>__shfl<</purple>>(v, warpSize / <<blue>>2<</blue>>);

# COUNTING IN THE WHOLE BLOCK

  A ballot sees one wave. To ask all threads of the block, use a
  barrier that also counts. <<purple>>__syncthreads_count(question)<</purple>> waits like
  <<purple>>__syncthreads()<</purple>>. Then it tells every thread how many threads said
  yes.

  It has two sisters with the same names in CUDA. One asks whether all
  said yes, the other whether any did:

    <<dim>>// CUDA and HIP<</dim>>
    <<teal>>int<</teal>> settled =
        <<purple>>__syncthreads_and<</purple>>(step < tol);
    <<teal>>int<</teal>> moving =
        <<purple>>__syncthreads_or<</purple>>(step >= tol);

  Their answer is not 0 for yes, and 0 for no.

# THE 64-BIT MASK RULE

  Shuffles, ballots and votes also come with a name that ends in <<bold>>_sync<</bold>>.
  Such a call takes a mask first: the lanes that take part. In HIP this
  mask must be 64 bits wide on every GPU. A narrower one does not
  compile.

  Two masks have the right width:

    ~0ull            the whole wave
    __activemask()   the lanes that run

  0ull is a 0 with 64 bits: ull is short for unsigned long long. The
  sign ~ turns every bit around, so all 64 become 1. CUDA's 0xffffffff
  looks full too, but it has only 32 bits.

  Two votes work this way. <<purple>>__all_sync(mask, question)<</purple>>: did all of these
  lanes say yes? <<purple>>__any_sync(mask, question)<</purple>>: did at least one? The
  answer is an <<teal>>int<</teal>>, and it is not 0 for yes.

    <<dim>>// CUDA: all 32 lanes<</dim>>
    <<teal>>int<</teal>> same = <<purple>>__all_sync<</purple>>(<<blue>>0xffffffff<</blue>>,
                          key == ref);

    <<dim>>// HIP: all lanes<</dim>>
    <<teal>>int<</teal>> same = <<purple>>__all_sync<</purple>>(~<<blue>>0ull<</blue>>,
                          key == ref);

  Take ~0ull only when every lane of a full wave reaches the call. Take
  <<purple>>__activemask()<</purple>> when some lanes may be missing or switched off, for
  example inside an <<amber>>if<</amber>>. A lane that does not run cannot say yes. So
  there <<amber>>__all_sync(~0ull, ...)<</amber>> answers no, whatever the others say.

  One more shuffle has a _sync name: <<purple>>__shfl_xor_sync(mask, v, d)<</purple>>. It
  lets two lanes trade their values. The Experienced tier shows how.
  Its mask follows the same rule.

# WHAT HIPIFY LEAVES FOR YOU

  <<bold>>hipify-perl<</bold>> is AMD's script that ports CUDA files. It looks for names
  and replaces them. It does not understand the code. So three things
  come out as they went in:

    1. masks like 0xffffffff
    2. masks kept in an unsigned int,
       and __popc
    3. 32, 31 and 16 as wave sizes

  The first does not compile. The other two do, and they give the right
  answer for half a wave. So search the file for these numbers
  yourself.

# DEVICE PROPERTIES

  One call can tell you everything about a GPU. It fills a struct, and
  each fact is a member of it. First declare the struct, then hand over
  its address and the number of the GPU.

    <<dim>>// CUDA<</dim>>
    <<teal>>cudaDeviceProp<</teal>> info;
    <<purple>>cudaGetDeviceProperties<</purple>>(&info, <<blue>>0<</blue>>);

  The call is a prefix swap. The name of the struct is not: in HIP it
  ends in _t, <<teal>>hipDeviceProp_t<</teal>>. Most members keep their names. One is
  new: <<amber>>gcnArchName<</amber>> is the compiler's name for the GPU, with a few
  extras behind it, such as gfx942:sramecc+:xnack-.

# PRINTING WITH PRINTF

  <<amber>>std::printf<</amber>> is an older way to print than <<amber>>std::cout<</amber>>. It takes a
  pattern in quotes, and then the values. A % in the pattern is a gap
  for a value:

    %s   a gap for a text
    %d   a gap for a whole number
    \n   a new line, as always

    <<dim>>// HIP: d is a filled struct<</dim>>
    std::printf(<<green>>"%s has %d units\n"<</green>>,
        d.name, d.multiProcessorCount);

  The first gap gets the first value, the second gap the second. This
  prints the name of the GPU and, on gfx942, how many compute units it
  has, the parts that run the blocks. You read a member with the dot.

# ERROR CODES WITH NEW NAMES

  A status can be compared with one special error, to react to just
  that one. Some of the names are no plain prefix swap. Two that
  you meet often:

    <<dim>>// CUDA name, then the HIP name<</dim>>
    cudaErrorMemoryAllocation
      hipErrorOutOfMemory
    cudaErrorInvalidResourceHandle
      hipErrorInvalidHandle

  The first means that there is not enough memory. The second means
  that you used something that is not there: a bad event handle gives
  <<amber>>hipErrorInvalidHandle<</amber>>.

  The plain swaps, like hipErrorMemoryAllocation, still exist, but they
  are <<bold>>deprecated<</bold>>. That means: they still compile, and new code should
  not use them.

    <<dim>>// CUDA: an event is a marker<</dim>>
    <<amber>>if<</amber>> (<<purple>>cudaEventQuery<</purple>>(ev) ==
        cudaErrorInvalidResourceHandle)
        std::puts(<<green>>"no such event"<</green>>);

    <<dim>>// HIP<</dim>>
    <<amber>>if<</amber>> (<<purple>>hipEventQuery<</purple>>(ev) ==
        hipErrorInvalidHandle)
        std::puts(<<green>>"no such event"<</green>>);

  Here the status goes straight into the question. You can also keep it
  in a box of the type <<teal>>hipError_t<</teal>> first and ask afterwards. Then there
  is no <<purple>>HIP_CHECK<</purple>>, because it would stop the program.

  NEXT TIER: measuring time, streams that do not wait for each other,
  and masks that you build yourself.

  Type <<purple>>examples<</purple>> for seven worked examples. The last one ends with the
  list of this tier's questions.

---

# EXAMPLE 1

  Add up the LDS of a kernel before you write it.

    <<dim>>// CUDA and HIP<</dim>>
    <<amber>>__shared__<</amber>> <<teal>>float<</teal>> block_in[<<blue>>4096<</blue>>];
    <<amber>>__shared__<</amber>> <<teal>>float<</teal>> block_out[<<blue>>4096<</blue>>];
    <<amber>>__shared__<</amber>> <<teal>>int<</teal>> order[<<blue>>4096<</blue>>];

  Each row has 4096 elements of 4 bytes, so 16 KiB. Together that is 48
  KiB, and it fits into 64. The compiler notices a row that is too big
  only when it really builds the kernel, not when it only reads the
  code.

# EXAMPLE 2

  The largest value of a wave, on every lane: first a reduction into
  lane 0, then a broadcast.

    <<dim>>// HIP<</dim>>
    <<amber>>for<</amber>> (<<teal>>int<</teal>> d = warpSize / <<blue>>2<</blue>>; d > <<blue>>0<</blue>>;
         d /= <<blue>>2<</blue>>)
        peak = <<purple>>fmaxf<</purple>>(peak,
                  <<purple>>__shfl_down<</purple>>(peak, d));
    peak = <<purple>>__shfl<</purple>>(peak, <<blue>>0<</blue>>);

  Without the last line only lane 0 has the answer.

# EXAMPLE 3

  The step from my value to the one of my neighbour. The last lane has
  none.

    <<dim>>// HIP<</dim>>
    <<teal>>float<</teal>> next = <<purple>>__shfl_down<</purple>>(v, <<blue>>1<</blue>>);
    <<teal>>bool<</teal>> last =
        threadIdx.x % warpSize
        == warpSize - <<blue>>1<</blue>>;
    <<teal>>float<</teal>> gap = last ? <<blue>>0.0f<</blue>> : next - v;

# EXAMPLE 4

  A wave that is not full. In a block of 100 threads the second wave on
  gfx942 has only 36 lanes.

    <<dim>>// HIP<</dim>>
    <<amber>>if<</amber>> (<<purple>>__any_sync<</purple>>(<<purple>>__activemask<</purple>>(),
                   w == <<blue>>0<</blue>>))
        skip = <<amber>>true<</amber>>;

  The mask names exactly the lanes that are there.

# EXAMPLE 5

  Leave a loop when the whole block agrees. while repeats its lines as
  long as the answer is yes, and any number but 0 counts as yes.

    <<dim>>// CUDA and HIP<</dim>>
    <<teal>>int<</teal>> busy = <<blue>>1<</blue>>;
    <<amber>>while<</amber>> (busy) {
        relax(cells, threadIdx.x);
        busy = <<purple>>__syncthreads_or<</purple>>(
            cells[threadIdx.x].moved);
    }

  All threads get the same answer, so all leave in the same round.

# EXAMPLE 6

  One CUDA line, and the finished port. hipify-perl changes nothing in
  it, because the name exists in HIP too.

    <<dim>>// CUDA<</dim>>
    best = <<purple>>max<</purple>>(best, <<purple>>__shfl_xor_sync<</purple>>(
        <<blue>>0xffffffff<</blue>>, best, <<blue>>1<</blue>>));

    <<dim>>// HIP<</dim>>
    best = <<purple>>max<</purple>>(best, <<purple>>__shfl_xor_sync<</purple>>(
        ~<<blue>>0ull<</blue>>, best, <<blue>>1<</blue>>));

  With 1, neighbours trade: lane 0 with lane 1, lane 2 with lane 3.

# EXAMPLE 7

  Choose the size of a row from the GPU's own numbers.

    <<dim>>// HIP: info is a filled struct<</dim>>
    <<teal>>size_t<</teal>> share =
        info.totalGlobalMem / <<blue>>4<</blue>>;
    <<amber>>if<</amber>> (want > share) want = share;

# QUESTIONS IN THIS TIER

    <<qid:hip_int_01>>  <<dim>>fill the LDS budget<</dim>>
    <<qid:hip_int_02>>  <<dim>>slots for any wave<</dim>>
    <<qid:hip_int_03>>  <<dim>>wave argmin<</dim>>
    <<qid:hip_int_04>>  <<dim>>count over a block<</dim>>
    <<qid:hip_int_05>>  <<dim>>any bad lane?<</dim>>
    <<qid:hip_int_06>>  <<dim>>fix a hipified mask<</dim>>
    <<qid:hip_int_07>>  <<dim>>read the properties<</dim>>
    <<qid:hip_int_08>>  <<dim>>print the GPU target<</dim>>
    <<qid:hip_int_09>>  <<dim>>broadcast the last lane<</dim>>
    <<qid:hip_int_10>>  <<dim>>handle out of memory<</dim>>
