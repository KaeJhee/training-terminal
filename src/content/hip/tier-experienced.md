# HIP · TIER 4 CONCEPTS (EXPERIENCED)

  <<dim>>Read this once. These questions time work, keep streams out of each
  other's way, and build lane masks by hand, where a 32-bit habit costs
  half a wave.<</dim>>

# TIMING WITH EVENTS

  A launch returns before the kernel runs, so a CPU clock around it
  measures almost nothing. An <<bold>>event<</bold>> is a marker you put into a
  stream; when the GPU reaches it, it writes down the time. Two markers
  around a piece of work, on the same stream, time that work.

    <<dim>>// CUDA<</dim>>
    <<teal>>cudaEvent_t<</teal>> go, stop;
    <<purple>>cudaEventCreate<</purple>>(&go);
    <<purple>>cudaEventCreate<</purple>>(&stop);
    <<purple>>cudaEventRecord<</purple>>(go, side);
    <<purple>>cudaMemcpyAsync<</purple>>(d_v, h_v, bytes,
        cudaMemcpyHostToDevice, side);
    <<purple>>cudaEventRecord<</purple>>(stop, side);

    <<dim>>// HIP: the same, timing a copy<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventRecord<</purple>>(go, side));
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipMemcpyAsync<</purple>>(d_v, h_v,
        bytes, hipMemcpyHostToDevice,
        side));
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventRecord<</purple>>(stop,
                             side));

  To read the result, wait until the second marker has been reached and
  then ask for the distance. It is in milliseconds.

    <<dim>>// HIP<</dim>>
    <<teal>>float<</teal>> ms = <<blue>>0.0f<</blue>>;
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventSynchronize<</purple>>(stop));
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventElapsedTime<</purple>>(&ms,
        go, stop));

  All the event calls are prefix swaps. If the timed work is a macro
  launch, remember that its fifth slot must name the same stream.

# LOOKING AT AN ERROR WITHOUT TAKING IT

  The runtime keeps the last error of each host thread in one place.
  <<purple>>hipGetLastError<</purple>> returns it and resets the place to <<amber>>hipSuccess<</amber>>. That
  is right for the code that handles the error, and wrong for code that
  only wants to look, because a later handler will find nothing.
  <<purple>>hipPeekAtLastError<</purple>> returns the same value and leaves it there.

    <<dim>>// CUDA<</dim>>
    <<amber>>if<</amber>> (<<purple>>cudaPeekAtLastError<</purple>>()
        != cudaSuccess)
        ++failures;

    <<dim>>// HIP: a log line that only looks<</dim>>
    std::<<purple>>printf<</purple>>(<<green>>"status: %s\n"<</green>>,
        <<purple>>hipGetErrorName<</purple>>(
            <<purple>>hipPeekAtLastError<</purple>>()));

  Rule of thumb: libraries and logging peek, the owner of the launch
  gets.

# BUILDING LANE MASKS

  A lane's own bit is a 1 shifted left by its lane number. The type of
  the 1 decides whether that works. <<blue>>1<</blue>> and <<blue>>1u<</blue>> are 32 bits wide, and
  shifting a 32-bit value by 32 or more is <<bold>>undefined<</bold>>: C++ gives no
  meaning to the result. On gfx942 lanes go up to 63, so the 1 must be a
  64-bit <<blue>>1ull<</blue>>.

    <<dim>>// CUDA: the last lane's bit<</dim>>
    <<teal>>unsigned<</teal>> top = <<blue>>1u<</blue>> << <<blue>>31<</blue>>;

    <<dim>>// HIP: the last lane's bit<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> top =
        <<blue>>1ull<</blue>> << (warpSize - <<blue>>1<</blue>>);

  <<blue>>1ul<</blue>> looks like a fix and is one on Linux only: on Windows it has 4
  bytes. <<amber>>uint64_t{1}<</amber>> is fine everywhere.

  Often HIP has the mask ready. <<purple>>__lanemask_lt<</purple>> returns the bits of the
  active lanes below yours, <<purple>>__lanemask_gt<</purple>> the active lanes above, and
  <<purple>>__lanemask_eq<</purple>> only your own bit. Do not count on them in CUDA, where code builds the lower
  bits by hand, as <<blue>>(1u << lane) - 1<</blue>>.

    <<dim>>// HIP: lane 3 of 8<</dim>>
    lane          7 6 5 4 3 2 1 0
    __lanemask_lt 0 0 0 0 0 1 1 1
    __lanemask_eq 0 0 0 0 1 0 0 0
    __lanemask_gt 1 1 1 1 0 0 0 0

# RANKS AND LEADERS

  Two questions come up again and again when only some lanes are active.

  <<bold>>Which of us am I?<</bold>> Your <<bold>>rank<</bold>> is how many chosen lanes sit below
  you: keep only the lower bits of the mask, with a bitwise and, then
  count them. Ranks run 0, 1, 2 with no gaps even when the lanes have
  gaps, which makes them good output positions.

    <<dim>>// CUDA and HIP: chosen lanes 6 4 1<</dim>>
    lane 1   0 chosen below   rank 0
    lane 4   1 chosen below   rank 1
    lane 6   2 chosen below   rank 2

  <<bold>>Who speaks for us?<</bold>> The usual <<bold>>leader<</bold>> is the lowest chosen lane.
  <<purple>>__ffsll<</purple>>, find first set, returns the position of the lowest 1 bit
  counting from 1, and 0 when there is none. Subtract 1 to get a lane
  number.

    <<dim>>// CUDA<</dim>>
    <<teal>>unsigned<</teal>> odd =
        <<purple>>__ballot_sync<</purple>>(<<blue>>0xffffffff<</blue>>, k & <<blue>>1<</blue>>);
    <<teal>>int<</teal>> second =
        <<purple>>__ffs<</purple>>(odd & (odd - <<blue>>1<</blue>>)) - <<blue>>1<</blue>>;

    <<dim>>// HIP<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> odd =
        <<purple>>__ballot<</purple>>(k & <<blue>>1<</blue>>);
    <<teal>>int<</teal>> second =
        <<purple>>__ffsll<</purple>>(odd & (odd - <<blue>>1<</blue>>)) - <<blue>>1<</blue>>;

  This finds the second chosen lane: m & (m - 1) clears the lowest 1 bit,
  so the next one becomes the lowest. <<purple>>__ffs<</purple>> reads 32 bits, so in HIP
  use the ll form, as with <<purple>>__popcll<</purple>>.

# STREAMS THAT DO NOT WAIT

  The default stream, number 0, is also called the <<bold>>null stream<</bold>>. An
  ordinary stream and the null stream wait for each other, so one launch
  that names no stream can stall all the others. A <<bold>>non-blocking<</bold>> stream
  opts out of that.

    <<dim>>// CUDA<</dim>>
    <<teal>>cudaStream_t<</teal>> io;
    <<purple>>cudaStreamCreateWithFlags<</purple>>(&io,
        cudaStreamNonBlocking);

  The port is a prefix swap, on the function and on the flag. Work inside
  one stream still runs in order; only the wait on stream 0 is gone, so
  if you need it, ask for it.

    <<dim>>// HIP: wait for a marker elsewhere<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipStreamWaitEvent<</purple>>(io,
                              stop, <<blue>>0<</blue>>));

  This holds back io, not the host, until the event is reached. The last
  argument is a flag word that is always 0.

# PITCHED IMAGES

  GPUs read rows fastest when each row starts at an aligned address. A
  <<bold>>pitched<</bold>> allocation pads every row to such a boundary and tells you
  the padded length, the <<bold>>pitch<</bold>>, in bytes.

    <<dim>>// CUDA<</dim>>
    <<teal>>size_t<</teal>> step = <<blue>>0<</blue>>;
    <<purple>>cudaMallocPitch<</purple>>(&d_z, &step,
        cols * <<amber>>sizeof<</amber>>(<<teal>>short<</teal>>), rows);

  You pass the row width in bytes and the number of rows, and you get
  back the pointer and the pitch. To reach row r, move by r pitches, in
  bytes, and only then use the element type.

    <<dim>>// CUDA and HIP<</dim>>
    <<amber>>__device__<</amber>> <<teal>>short<</teal>> at(<<amber>>const<</amber>> <<teal>>char<</teal>>* base,
        <<teal>>size_t<</teal>> step, <<teal>>int<</teal>> r, <<teal>>int<</teal>> c) {
        <<amber>>const<</amber>> <<teal>>char<</teal>>* row = base
                        + r * step;
        <<amber>>return<</amber>> ((<<amber>>const<</amber>> <<teal>>short<</teal>>*)row)[c];
    }

  Using the width where the pitch belongs works in tests with small, lucky
  sizes and shears the image in all the others. The function is
  <<purple>>hipMallocPitch<</purple>> in HIP, and <<purple>>hipMemcpy2D<</purple>> copies such images.

# BUTTERFLIES

  A shuffle down leaves the answer in lane 0 only. An xor shuffle lets
  two lanes trade places instead: lane L reads lane L ^ d, and that lane
  reads L. The operator ^ is exclusive or: it flips the bits of L that are
  set in d, so 5 ^ 4 is 1 and 1 ^ 4 is 5. After the last distance every lane has the answer. The
  crossing lines give the pattern its name, the <<bold>>butterfly<</bold>>.

    <<dim>>// CUDA and HIP: 4 lanes, one sum<</dim>>
    lane     0   1   2   3
    start    a   b   c   d
    d = 2    ac  bd  ac  bd
    d = 1    all all all all

  One loop can carry several results at once. Here each lane ends with
  the wave's total and the number of lanes that put something in.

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

  This is the maskless form. The _sync form works too, with a 64-bit mask
  as its first argument. Any operator that can combine in any order fits:
  a |= b is a = a | b and keeps every bit set in either, and a &= b is
  a = a & b and keeps the bits set in both.

  That is 6 rounds for 64 lanes and 5 for 32. If a yes or no is all you
  need, a ballot does it in one instruction.

# WAVE ARITHMETIC ON THE HOST

  Host code often sizes blocks in waves. It cannot read <<amber>>warpSize<</amber>>, which
  lives in device code: host code that names it does not compile. The
  filled <<teal>>hipDeviceProp_t<</teal>> has a field of the same name.

    <<dim>>// CUDA: 32 is always right<</dim>>
    <<teal>>int<</teal>> odd_lanes = tpb % <<blue>>32<</blue>>;

    <<dim>>// HIP: info is a filled struct<</dim>>
    <<teal>>int<</teal>> odd_lanes = tpb % info.warpSize;
    <<amber>>if<</amber>> (odd_lanes)
        std::<<purple>>puts<</purple>>(<<green>>"last wave not full"<</green>>);

  When you turn threads into waves, round up as you do for blocks. See
  <<qid:hip_exp_10>>.

  NEXT TIER: these pieces together. One atomic for a whole wave, scans,
  cooperative groups, and a full port of code that hipify got half right.

  Type <<purple>>examples<</purple>> for seven worked examples. The last one ends with
  the list of this tier's questions.

---

# EXAMPLE 1

  Create two events, use them, give them back.

    <<dim>>// HIP<</dim>>
    <<teal>>hipEvent_t<</teal>> go, stop;
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventCreate<</purple>>(&go));
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventCreate<</purple>>(&stop));
    <<dim>>// record, work, record, read<</dim>>
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventDestroy<</purple>>(go));
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventDestroy<</purple>>(stop));

  <<dim>>Read the time before you destroy the events.<</dim>>

# EXAMPLE 2

  Pack values with ranks. A lane with something to keep writes it at its
  rank, so the output has no holes.

    <<dim>>// CUDA and HIP<</dim>>
    lane    0 1 2 3 4 5 6 7
    keep    . k . . k . k .
    rank      0     1   2
    output  v1 v4 v6

  <<dim>>Three lanes kept a value, and the first three output slots are full.
  Master tier finishes the job for many waves at once.<</dim>>

# EXAMPLE 3

  Test one lane of a mask, chosen at run time.

    <<dim>>// HIP<</dim>>
    <<teal>>bool<</teal>> voted = (odd >> pick) & <<blue>>1ull<</blue>>;

  <<dim>>Shifting the mask right avoids building a 1 to shift left. The mask is
  already 64 bits.<</dim>>

# EXAMPLE 4

  The same vote with the two mask forms.

    <<dim>>// HIP<</dim>>
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> a_hits =
        <<purple>>__ballot_sync<</purple>>(~<<blue>>0ull<</blue>>, key == lo);
    <<teal>>unsigned<</teal>> <<teal>>long<</teal>> <<teal>>long<</teal>> b_hits =
        <<purple>>__ballot<</purple>>(key == hi);
    <<teal>>int<</teal>> both = <<purple>>__popcll<</purple>>(a_hits | b_hits);

  <<dim>>With every lane of the wave active the two calls mean the same. Or
  joins the two masks, so a lane that said yes to either counts once.<</dim>>

# EXAMPLE 5

  Range of a wave: smallest and largest in one butterfly.

    <<dim>>// HIP<</dim>>
    <<teal>>int<</teal>> lo = v, hi = v;
    <<amber>>for<</amber>> (<<teal>>int<</teal>> d = warpSize / <<blue>>2<</blue>>; d > <<blue>>0<</blue>>;
         d >>= <<blue>>1<</blue>>) {
        lo = <<purple>>min<</purple>>(lo, <<purple>>__shfl_xor_sync<</purple>>(
            ~<<blue>>0ull<</blue>>, lo, d));
        hi = <<purple>>max<</purple>>(hi, <<purple>>__shfl_xor_sync<</purple>>(
            ~<<blue>>0ull<</blue>>, hi, d));
    }
    <<teal>>int<</teal>> range = hi - lo;

  <<dim>>The two shuffles of a round are independent, so the loop stays short.<</dim>>

# EXAMPLE 6

  Two streams, one dependency.

    <<dim>>// HIP<</dim>>
    fade<<<g, <<blue>>128<</blue>>, <<blue>>0<</blue>>, a_st>>>(d_a, n);
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipEventRecord<</purple>>(at, a_st));
    <<purple>>HIP_CHECK<</purple>>(<<purple>>hipStreamWaitEvent<</purple>>(b_st,
                                 at, <<blue>>0<</blue>>));
    join<<<g, <<blue>>128<</blue>>, <<blue>>0<</blue>>, b_st>>>(d_a, d_b,
                              n);

  <<dim>>join starts only after fade is done. The host never waited.<</dim>>

# EXAMPLE 7

  Make a block size a whole number of waves, on the host.

    <<dim>>// HIP: info is a filled struct<</dim>>
    <<teal>>int<</teal>> tpb = asked;
    tpb -= tpb % info.warpSize;
    <<amber>>if<</amber>> (tpb == <<blue>>0<</blue>>) tpb = info.warpSize;

  <<dim>>Rounding down keeps the block within its limit. Preview of Master tier:
  with whole waves, one lane can do the shared work for all of them.<</dim>>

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
