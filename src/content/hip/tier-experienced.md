# HIP · TIER 4 CONCEPTS (EXPERIENCED)

  Read this once. To see it again, type <<purple>>concepts<</purple>>.

  Now you measure time, keep streams out of each other's way, and build
  lane masks by hand. That is where an old habit of 32 bits costs you
  half a wave.

# TIMING WITH EVENTS

  A launch returns before the kernel runs. So a clock on the host sees
  almost nothing. An <<bold>>event<</bold>> is a marker that you put into a stream. When
  the GPU reaches the marker, it writes down the time. The type is
  <<teal>>hipEvent_t<</teal>>.

  Put one marker before the work and one behind it, all in the same
  stream. Then you know how long the work took.
  <<purple>>hipEventRecord(event, stream)<</purple>> puts a marker in. Here two markers time
  a copy:

    <<dim>>// CUDA<</dim>>
    <<purple>>cudaEventRecord<</purple>>(go, side);
    <<purple>>cudaMemcpyAsync<</purple>>(d_v, h_v, bytes,
        cudaMemcpyHostToDevice, side);
    <<purple>>cudaEventRecord<</purple>>(stop, side);

    <<dim>>// HIP<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventRecord<</purple>>(go, side));
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMemcpyAsync<</purple>>(d_v, h_v,
        bytes, hipMemcpyHostToDevice,
        side));
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventRecord<</purple>>(stop,
                             side));

  A launch between two markers works the same way. With the macro, the
  stream stands in place 5.

  To read the time, wait for the second marker, and then ask for the
  distance. You get it in milliseconds.

    <<dim>>// HIP<</dim>>
    <<teal>>float<</teal>> ms = <<blue>>0.0f<</blue>>;
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventSynchronize<</purple>>(stop));
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventElapsedTime<</purple>>(&ms,
        go, stop));

# LOOKING AT AN ERROR WITHOUT TAKING IT

  The runtime keeps the last error in one place. <<purple>>hipGetLastError()<</purple>>
  returns it and sets the place back to <<amber>>hipSuccess<</amber>>. That is right for
  the code that deals with the error.

  Other code only wants to look, for example to write a line into a
  log. If it took the error away, a later check would find nothing. So
  it uses <<purple>>hipPeekAtLastError()<</purple>>. That returns the same status and leaves
  it where it is.

    <<dim>>// CUDA<</dim>>
    <<amber>>if<</amber>> (<<purple>>cudaPeekAtLastError<</purple>>()
        != <<amber>>cudaSuccess<</amber>>)
        ++failures;

    <<dim>>// HIP<</dim>>
    std::printf(<<green>>"status: %s\n"<</green>>,
        <<purple>>hipGetErrorName<</purple>>(
            <<purple>>hipPeekAtLastError<</purple>>()));

# THE BIT OF ONE LANE

  a << n moves all bits of a to the left by n places. This is called a
  <<bold>>shift<</bold>>. The number 1 has a single 1 bit, at the right end. So 1
  shifted by the number of a lane is the mask with only that lane:

    1         0 0 0 0 0 0 0 1
    1 << 3    0 0 0 0 1 0 0 0

  The type of the 1 decides how much room there is. A plain 1 is an <<teal>>int<</teal>>
  with 32 bits. When you shift it by 32 or more, C++ does not promise
  any result. On gfx942 the last lane is 63. So take a 1 with 64 bits,
  <<amber>>1ull<</amber>>.

    <<dim>>// CUDA: the bit of the last lane<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>int<</teal>> top = <<blue>>1u<</blue>> << <<blue>>31<</blue>>;

    <<dim>>// HIP: the bit of the last lane<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> top =
        <<blue>>1ull<</blue>> << (warpSize - <<blue>>1<</blue>>);

  The box on the left has 64 bits too, but that alone does not help.
  The shift is done before the result goes into the box. Do not write
  1ul either. On Windows that has only 32 bits.

# READY-MADE MASKS

  HIP has the masks that you need most often. <<purple>>__lanemask_lt()<</purple>> holds the
  active lanes below mine, and lt is short for less than.
  <<purple>>__lanemask_gt()<</purple>> holds the active lanes above mine. <<purple>>__lanemask_eq()<</purple>>
  holds only my own lane. This is what lane 3 gets when all lanes are
  active:

    <<dim>>// HIP: lane 3 of 8<</dim>>
    lane           7 6 5 4 3 2 1 0
    __lanemask_lt  0 0 0 0 0 1 1 1
    __lanemask_eq  0 0 0 0 1 0 0 0
    __lanemask_gt  1 1 1 1 0 0 0 0

# MY RANK

  Say only lanes 1, 4 and 6 are in a mask. They want to write their
  results side by side, with no holes. So each one asks: how many of us
  stand below me? That number is my <<bold>>rank<</bold>>, and it starts at 0.

  First cut the mask down to the lanes below mine. The sign <<amber>>&<</amber>> between
  two numbers does that. It keeps each bit that is 1 in both of them.
  This is lane 4:

    lane         7 6 5 4 3 2 1 0
    the mask     0 1 0 1 0 0 1 0
    below me     0 0 0 0 1 1 1 1
    both, with & 0 0 0 0 0 0 1 0

  Then count the 1 bits that are left, with <<purple>>__popcll<</purple>>. Lane 4 finds one,
  so its rank is 1. Lane 1 has rank 0, and lane 6 has rank 2.

# THE LEADER: THE LOWEST LANE

  Often one lane has to speak for all. The usual <<bold>>leader<</bold>> is the lowest
  lane in the mask. <<purple>>__ffsll(mask)<</purple>> finds it. The letters stand for find
  first set. It gives the place of the lowest 1 bit.

  Mind how it counts. Its places start at 1, and 0 means that there is
  no 1 bit at all. Lanes start at 0. For the mask of lanes 1, 4 and 6
  it gives 2, and the leader is lane 1.

    <<dim>>// CUDA looks at 32 bits<</dim>>
    <<teal>>int<</teal>> place = <<purple>>__ffs<</purple>>(mask32);

    <<dim>>// HIP looks at 64 bits<</dim>>
    <<teal>>int<</teal>> place = <<purple>>__ffsll<</purple>>(mask);

# STREAMS THAT DO NOT WAIT

  The default stream, number 0, is also called the <<bold>>null stream<</bold>>. An
  ordinary stream and the null stream wait for each other. So one
  launch that names no stream can hold up all the others.

  A <<bold>>non-blocking<</bold>> stream does not wait for the null stream. You ask for
  it with a flag when you create the stream:

    <<dim>>// CUDA<</dim>>
    <<teal>>cudaStream_t<</teal>> io;
    <<purple>>cudaStreamCreateWithFlags<</purple>>(&io,
        cudaStreamNonBlocking);

  In HIP the call and the flag both get the new prefix. The call fills
  your variable, so it takes the address.

  The work inside one stream still runs in order.

# PITCHED IMAGES

  A GPU reads an image fastest when the address of each row can be
  divided by a certain number of bytes. So a <<bold>>pitched<</bold>> image makes every
  row a bit longer than you asked for. The new length in bytes is the
  <<bold>>pitch<</bold>>. The runtime chooses it and tells you.

    <<dim>>// CUDA: rows of short, 2 bytes each<</dim>>
    <<teal>>size_t<</teal>> step = <<blue>>0<</blue>>;
    <<purple>>cudaMallocPitch<</purple>>(&d_z, &step,
        cols * sizeof(<<teal>>short<</teal>>), rows);

  There are four things in the brackets. The call fills the first two,
  so they need <<amber>>&<</amber>>: your pointer and the pitch. Then you say what you
  want: the length of a row in bytes, and how many rows. In HIP the
  call is <<purple>>hipMallocPitch<</purple>>.

  To find row r, go r times the pitch from the start, counted in bytes.

# A BALLOT WITH A MASK

  <<purple>>__ballot_sync(mask, question)<</purple>> is the ballot that takes a mask first.
  Only lanes in the mask count. It returns 64 bits, like <<purple>>__ballot<</purple>>.

    <<dim>>// CUDA: every lane of the warp<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>int<</teal>> even = <<purple>>__ballot_sync<</purple>>(
        <<blue>>0xffffffff<</blue>>, (k & <<blue>>1<</blue>>) == <<blue>>0<</blue>>);

    <<dim>>// HIP: only the active lanes<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> even =
        <<purple>>__ballot_sync<</purple>>(<<purple>>__activemask<</purple>>(),
                      (k & <<blue>>1<</blue>>) == <<blue>>0<</blue>>);

  For the full wave the mask is <<amber>>~0ull<</amber>>, as you know from Intermediate.
  In the question here <<amber>>k & 1<</amber>> keeps the last bit of k. An even number
  has a 0 there.

# BUTTERFLIES

  A shuffle down leaves the sum in lane 0 only. With <<purple>>__shfl_xor<</purple>> every
  lane gets it. In this shuffle two lanes trade their values. With a
  distance of 4 the pairs are 0 and 4, 1 and 5, 2 and 6, 3 and 7.

  The partner of a lane is <<amber>>lane ^ d<</amber>>. The sign ^ is called exclusive or.
  It turns around the bits of the lane number that are 1 in d. 1 ^ 4 is
  5, and 5 ^ 4 is 1 again.

  Trade, add, halve the distance, and do it again. Here 4 lanes start
  with 5, 1, 2 and 4:

    lane         0   1   2   3
    start        5   1   2   4
    after d = 2  7   5   7   5
    after d = 1  12  12  12  12

  The lines between the partners cross, and that looks like a
  butterfly. One loop can carry two results. Here <<amber>>tot<</amber>> adds up values,
  and <<amber>>cnt<</amber>> counts.

    <<dim>>// CUDA<</dim>>
    <<amber>>for<</amber>> (<<teal>>int<</teal>> d = <<blue>>16<</blue>>; d > <<blue>>0<</blue>>; d /= <<blue>>2<</blue>>) {
        tot += <<purple>>__shfl_xor_sync<</purple>>(
            <<blue>>0xffffffff<</blue>>, tot, d);
        cnt += <<purple>>__shfl_xor_sync<</purple>>(
            <<blue>>0xffffffff<</blue>>, cnt, d);
    }

    <<dim>>// HIP<</dim>>
    <<amber>>for<</amber>> (<<teal>>int<</teal>> d = warpSize / <<blue>>2<</blue>>; d > <<blue>>0<</blue>>;
         d /= <<blue>>2<</blue>>) {
        tot += <<purple>>__shfl_xor<</purple>>(tot, d);
        cnt += <<purple>>__shfl_xor<</purple>>(cnt, d);
    }

  The _sync form gives the same in HIP. It takes the mask <<amber>>~0ull<</amber>> first.

# COMBINING BITS: OR AND AND

  A butterfly can do more than add. It can also combine bits. <<bold>>Or<</bold>>, the
  sign |, keeps each bit that is 1 in at least one of two numbers. <<bold>>And<</bold>>,
  the sign &, keeps each bit that is 1 in both.

    a        0 1 1 0
    b        0 0 1 1
    a or b   0 1 1 1
    a and b  0 0 1 0

  You know <<amber>>a += b<</amber>>. In the same way <<amber>>a |= b<</amber>> means a = a | b, and <<amber>>a &= b<</amber>>
  means a = a & b.

# WAVE ARITHMETIC ON THE HOST

  Host code sometimes needs to know how many waves a job has. It cannot
  read <<amber>>warpSize<</amber>>. That name lives in code for the GPU, and on the host
  it does not compile. But the struct <<teal>>hipDeviceProp_t<</teal>> has a member with
  the same name. You read it with the dot.

    <<dim>>// CUDA: 32 is always right<</dim>>
    <<teal>>int<</teal>> odd_lanes = tpb % <<blue>>32<</blue>>;

    <<dim>>// HIP: info is a filled struct<</dim>>
    <<teal>>int<</teal>> odd_lanes = tpb % info.warpSize;

  To turn threads into waves, round up, as you do in a kernel. Add one
  less than the size of a wave first, and then divide.

  NEXT TIER: all these pieces together. One atomic for a whole wave,
  running totals, and a port that hipify got half right.

  Type <<purple>>examples<</purple>> for seven worked examples. The last one ends with the
  list of this tier's questions.

---

# EXAMPLE 1

  Make two events, use them, give them back.

    <<dim>>// HIP<</dim>>
    <<teal>>hipEvent_t<</teal>> go, stop;
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventCreate<</purple>>(&go));
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventCreate<</purple>>(&stop));
    <<dim>>// marker, work, marker, read<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventDestroy<</purple>>(go));
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventDestroy<</purple>>(stop));

  Read the time before you destroy the events.

# EXAMPLE 2

  Write results side by side. A lane that has one writes it at the
  place of its rank.

    lane    0 1  2 3 4  5 6  7
    has     . v1 . . v4 . v6 .
    rank      0      1    2
    output  v1 v4 v6

# EXAMPLE 3

  The second lane of a mask. Taking 1 away from a number clears its
  lowest 1 bit and sets the bits below it. So m & (m - 1) is m without
  its lowest lane.

    <<dim>>// HIP<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> odd =
        <<purple>>__ballot<</purple>>(k & <<blue>>1<</blue>>);
    <<teal>>int<</teal>> second =
        <<purple>>__ffsll<</purple>>(odd & (odd - <<blue>>1<</blue>>)) - <<blue>>1<</blue>>;

# EXAMPLE 4

  Two ballots in one. Or puts the masks together, so a lane that said
  yes twice still counts once.

    <<dim>>// HIP<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> a_hits =
        <<purple>>__ballot_sync<</purple>>(~<<blue>>0ull<</blue>>, key == lo);
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> b_hits =
        <<purple>>__ballot<</purple>>(key == hi);
    <<teal>>int<</teal>> both = <<purple>>__popcll<</purple>>(a_hits | b_hits);

# EXAMPLE 5

  The smallest and the largest value of a wave in one butterfly.

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> lo = v;
    <<teal>>int<</teal>> hi = v;
    <<amber>>for<</amber>> (<<teal>>int<</teal>> d = warpSize / <<blue>>2<</blue>>; d > <<blue>>0<</blue>>;
         d /= <<blue>>2<</blue>>) {
        lo = <<purple>>min<</purple>>(lo, <<purple>>__shfl_xor_sync<</purple>>(
            ~<<blue>>0ull<</blue>>, lo, d));
        hi = <<purple>>max<</purple>>(hi, <<purple>>__shfl_xor_sync<</purple>>(
            ~<<blue>>0ull<</blue>>, hi, d));
    }
    <<teal>>int<</teal>> range = hi - lo;

# EXAMPLE 6

  Two streams, and one that has to wait for the other.

    <<dim>>// HIP<</dim>>
    fade<<<g, <<blue>>128<</blue>>, <<blue>>0<</blue>>, a_st>>>(d_a, n);
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventRecord<</purple>>(at, a_st));
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipStreamWaitEvent<</purple>>(b_st,
                                 at, <<blue>>0<</blue>>));
    join<<<g, <<blue>>128<</blue>>, <<blue>>0<</blue>>, b_st>>>(d_a, d_b,
                              n);

  join starts only when fade is done. The host does not wait at all.
  The 0 in <<purple>>hipStreamWaitEvent<</purple>> is a flag that is always 0.

# EXAMPLE 7

  Find one place in a pitched image. A char is 1 byte, so a char
  pointer counts in bytes.

    <<dim>>// CUDA and HIP<</dim>>
    <<amber>>__device__<</amber>> <<teal>>short<</teal>> at(<<amber>>const<</amber>> <<teal>>char<</teal>>* base,
        <<teal>>size_t<</teal>> step, <<teal>>int<</teal>> r, <<teal>>int<</teal>> c) {
        <<amber>>const<</amber>> <<teal>>char<</teal>>* row = base
                        + r * step;
        <<amber>>return<</amber>> ((<<amber>>const<</amber>> <<teal>>short<</teal>>*)row)[c];
    }

  Take the length of a row where the pitch belongs, and the image comes
  out crooked.

# QUESTIONS IN THIS TIER

    <<qid:hip_exp_01>>  <<dim>>time a launch<</dim>>
    <<qid:hip_exp_02>>  <<dim>>look, do not clear<</dim>>
    <<qid:hip_exp_03>>  <<dim>>this lane's bit<</dim>>
    <<qid:hip_exp_04>>  <<dim>>rank below me<</dim>>
    <<qid:hip_exp_05>>  <<dim>>lowest active lane<</dim>>
    <<qid:hip_exp_06>>  <<dim>>a non-blocking stream<</dim>>
    <<qid:hip_exp_07>>  <<dim>>a pitched image<</dim>>
    <<qid:hip_exp_08>>  <<dim>>a full-wave ballot<</dim>>
    <<qid:hip_exp_09>>  <<dim>>butterfly, two results<</dim>>
    <<qid:hip_exp_10>>  <<dim>>waves on the host<</dim>>
