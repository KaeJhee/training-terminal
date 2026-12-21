# HIP · TIER 3 CONCEPTS (INTERMEDIATE)

  <<dim>>Read this once. These questions are about what a block and a wave can
  share, and about the parts of a port that a renaming script leaves to
  you.<</dim>>

# LDS: 64 KIB, FIXED SIZES

  In CUDA a block gets 48 KiB of shared memory by default. On gfx942 a
  <<bold>>workgroup<</bold>>, AMD's word for a block, may use all 64 KiB of LDS in its
  compute unit: 65536 bytes. Divide by the size of the element to get the
  count. For double, 8 bytes each, that is 8192 elements.

    <<dim>>// CUDA and HIP: 8 KiB<</dim>>
    <<amber>>__shared__<</amber>> <<teal>>int<</teal>> seen[<<blue>>2048<</blue>>];

  The size in the brackets must be a <<bold>>constant expression<</bold>>, a value the
  compiler knows. <<amber>>warpSize<</amber>> is read while the kernel runs, so it cannot
  be there.

    <<dim>>// CUDA: one slot per warp,<</dim>>
    <<dim>>// for a block of 128 threads<</dim>>
    <<amber>>__shared__<</amber>> <<teal>>float<</teal>> low[<<blue>>128<</blue>> / <<blue>>32<</blue>>];

    <<dim>>// HIP: enough for every wave size<</dim>>
    <<amber>>__shared__<</amber>> <<teal>>float<</teal>> low[<<blue>>4<</blue>>];

  How many slots does a per-wave array need? The narrowest wave gives the
  most waves, so size it for 32 lanes: 128 threads make 4 waves on RDNA
  and 2 on gfx942. Four slots are right on both; two would overflow on
  RDNA.

  The compiler checks the 64 KiB limit only when it generates code for a
  kernel that uses the array. A syntax check will not tell you.

# SHUFFLES

  Each thread's variables live in its own <<bold>>registers<</bold>>, which no other
  thread can see. A <<bold>>shuffle<</bold>> is the exception: it lets a lane read the
  register of another lane in the same wave, with no memory at all.

  A shuffle down by d gives each lane the value from d lanes above. Start
  with half the wave, add what you read, halve the distance and repeat.
  In a picture with 8 lanes that each hold 1:

    <<dim>>// CUDA and HIP<</dim>>
    lane      0 1 2 3 4 5 6 7
    start     1 1 1 1 1 1 1 1
    down 4    2 2 2 2 . . . .
    down 2    4 4 . . . . . .
    down 1    8 . . . . . . .

  Three steps for 8 lanes, and lane 0 has the total. The dots are lanes
  whose value no longer matters. CUDA starts at 16, half of 32.

    <<dim>>// CUDA: the first of five steps<</dim>>
    cost += <<purple>>__shfl_down_sync<</purple>>(
        <<blue>>0xffffffff<</blue>>, cost, <<blue>>16<</blue>>);
    <<dim>>// the same again with 8, 4, 2, 1<</dim>>

    <<dim>>// HIP: all the steps in a loop<</dim>>
    <<amber>>for<</amber>> (<<teal>>int<</teal>> d = warpSize / <<blue>>2<</blue>>; d > <<blue>>0<</blue>>;
         d /= <<blue>>2<</blue>>)
        cost += <<purple>>__shfl_down<</purple>>(cost, d);

  Start at 16 on a wave64 and only half the wave is added up. HIP keeps
  shuffles without a mask, which CUDA removed for its newer GPUs, and
  they are the shorter way to write this.

  There is a third argument, the <<bold>>width<</bold>>, that cuts the wave into
  smaller groups. Its default is <<amber>>warpSize<</amber>>, the whole wave. In CUDA the
  default is 32. Leave it out.

  <<purple>>__shfl<</purple>>(v, n) reads from one fixed lane n, so every lane gets the same
  value: a <<bold>>broadcast<</bold>>.

    <<dim>>// HIP: lane 0 of the upper half<</dim>>
    <<teal>>float<</teal>> mid = <<purple>>__shfl<</purple>>(v, warpSize / <<blue>>2<</blue>>);

# MOVING A VALUE AND ITS OWNER

  Often you want to know which lane had the best value, not only what it
  was. Carry both: shuffle the value, shuffle the index by the same
  distance, then decide once and take both or neither.

    <<dim>>// HIP: one step of an argmax<</dim>>
    <<teal>>int<</teal>> far_len = <<purple>>__shfl_down<</purple>>(len, d);
    <<teal>>int<</teal>> far_id  = <<purple>>__shfl_down<</purple>>(id, d);
    <<amber>>if<</amber>> (far_len > len) {
        len = far_len;
        id  = far_id;
    }

  <<bold>>Argmax<</bold>> means the position of the largest value, and argmin the
  position of the smallest. The two shuffles come before the <<amber>>if<</amber>>,
  because every lane has to take part in them.

# THE COUNTING BARRIER

  A ballot sees one wave. To ask a whole block, use a barrier that also
  counts: <<purple>>__syncthreads_count<</purple>>(p) waits like <<purple>>__syncthreads<</purple>>, and then
  tells every thread how many threads passed a true p. Two relatives
  answer "all of them?" and "any of them?". CUDA has all three with the
  same names.

    <<dim>>// CUDA and HIP<</dim>>
    <<teal>>int<</teal>> settled =
        <<purple>>__syncthreads_and<</purple>>(step < tol);
    <<teal>>int<</teal>> moving =
        <<purple>>__syncthreads_or<</purple>>(step >= tol);

# THE 64-BIT MASK RULE

  The shuffles and votes whose names end in _sync take a mask first: the
  lanes that take part. In HIP that mask must be 8 bytes wide, on every
  GPU. The header tests it with a <<bold>>static_assert<</bold>>, a check the compiler
  makes while it builds, so a narrow mask stops the build.

    <<dim>>// CUDA: all 32 lanes<</dim>>
    <<teal>>int<</teal>> same = <<purple>>__all_sync<</purple>>(<<blue>>0xffffffff<</blue>>,
                          key == ref);

    <<dim>>// HIP: all 64 lanes<</dim>>
    <<teal>>int<</teal>> same = <<purple>>__all_sync<</purple>>(~<<blue>>0ull<</blue>>,
                          key == ref);

  <<blue>>~0ull<</blue>> takes a 64-bit zero and flips every bit, so all 64 are 1.
  <<blue>>0xffffffff<</blue>> and <<blue>>-1<</blue>> look full but are 32-bit values, and both fail to
  compile. The other good mask is <<purple>>__activemask<</purple>>(), which is 64 bits
  already and names the lanes that are running now. Use it inside a
  branch, where the full mask would name lanes that never arrive.

# WHAT HIPIFY LEAVES FOR YOU

  <<bold>>hipify-perl<</bold>> is the ROCm script that ports CUDA source by search and
  replace. It renames calls and types and swaps the header. It does not
  understand the code, so three things come through unchanged:

    <<dim>>// CUDA habits it does not fix<</dim>>
    1. 0xffffffff masks
    2. unsigned masks and __popc
    3. 32, 31 and 16 as wave sizes

  The first stops the build. The other two compile, and give the right
  answer for half of a wave64. So after hipify, search the file for those
  numbers yourself. Launches keep their chevrons unless you ask the
  script for the macro form.

# DEVICE PROPERTIES

  To describe a whole GPU, fill one struct instead of asking for one
  attribute at a time.

    <<dim>>// CUDA<</dim>>
    <<teal>>cudaDeviceProp<</teal>> info;
    <<purple>>cudaGetDeviceProperties<</purple>>(&info, <<blue>>0<</blue>>);

    <<dim>>// HIP: reading a filled struct<</dim>>
    <<teal>>void<</teal>> show(<<amber>>const<</amber>> <<teal>>hipDeviceProp_t<</teal>>& d) {
        std::<<purple>>printf<</purple>>(<<green>>"%s, %d CUs\n"<</green>>,
            d.name,
            d.multiProcessorCount);
    }

  The call is a prefix swap; the struct is not. It gains a _t:
  <<teal>>hipDeviceProp_t<</teal>>. Most fields keep their CUDA names. <<amber>>gcnArchName<</amber>> is
  new: the target name with its feature flags, such as
  gfx942:sramecc+:xnack-. Ports use it to tell GPU families apart.

# ERROR CODES WITH NEW NAMES

  Comparing a status with one particular error is where a rename can go
  subtly stale. Two common codes have a new name in HIP: out of memory is
  <<amber>>hipErrorOutOfMemory<</amber>>, and a bad event handle is
  <<amber>>hipErrorInvalidHandle<</amber>>. The old-style swaps compile as deprecated
  aliases, so the compiler will not remind you. A bad stream handle gives
  no code at all: since ROCm 7.0 it is not checked, and the call crashes.

    <<dim>>// CUDA<</dim>>
    <<amber>>if<</amber>> (<<purple>>cudaEventQuery<</purple>>(ev) ==
        cudaErrorInvalidResourceHandle)
        std::<<purple>>puts<</purple>>(<<green>>"dead event"<</green>>);

    <<dim>>// HIP<</dim>>
    <<amber>>if<</amber>> (<<purple>>hipEventQuery<</purple>>(ev) ==
        hipErrorInvalidHandle)
        std::<<purple>>puts<</purple>>(<<green>>"dead event"<</green>>);

  See <<qid:hip_int_10>>.

  NEXT TIER: timing with events, streams that do not wait for each other,
  and masks you build yourself.

  Type <<purple>>examples<</purple>> for seven worked examples. The last one ends with
  the list of this tier's questions.

---

# EXAMPLE 1

  An LDS budget, added up before writing the kernel.

    <<dim>>// CUDA and HIP<</dim>>
    <<teal>>float<</teal>> block_in[<<blue>>4096<</blue>>];   <<dim>>// 16 KiB<</dim>>
    <<teal>>float<</teal>> block_out[<<blue>>4096<</blue>>];  <<dim>>// 16 KiB<</dim>>
    <<teal>>int<</teal>>   order[<<blue>>4096<</blue>>];      <<dim>>// 16 KiB<</dim>>

  <<dim>>48 KiB in total. It fits gfx942's 64 KiB. On NVIDIA it is exactly the
  default limit.<</dim>>

# EXAMPLE 2

  Wave maximum on every lane: reduce to lane 0, then broadcast.

    <<dim>>// HIP<</dim>>
    <<amber>>for<</amber>> (<<teal>>int<</teal>> d = warpSize / <<blue>>2<</blue>>; d > <<blue>>0<</blue>>;
         d /= <<blue>>2<</blue>>)
        peak = <<purple>>fmaxf<</purple>>(peak,
                  <<purple>>__shfl_down<</purple>>(peak, d));
    peak = <<purple>>__shfl<</purple>>(peak, <<blue>>0<</blue>>);

  <<dim>>Without the last line only lane 0 has the answer.<</dim>>

# EXAMPLE 3

  Read the neighbour above. The last lane has none.

    <<dim>>// HIP<</dim>>
    <<teal>>float<</teal>> next = <<purple>>__shfl_down<</purple>>(v, <<blue>>1<</blue>>);
    <<teal>>bool<</teal>> last =
        threadIdx.x % warpSize
        == warpSize - <<blue>>1<</blue>>;
    <<teal>>float<</teal>> gap = last ? <<blue>>0.0f<</blue>> : next - v;

  <<dim>>When the source lane is outside the wave, a shuffle gives you your own
  value back. The test makes that case explicit.<</dim>>

# EXAMPLE 4

  A partial wave. A block of 100 threads leaves 36 lanes in the second
  wave on gfx942.

    <<dim>>// HIP<</dim>>
    <<amber>>if<</amber>> (<<purple>>__any_sync<</purple>>(<<purple>>__activemask<</purple>>(),
                   w == <<blue>>0<</blue>>))
        skip = true;

  <<dim>>The mask names exactly the lanes that exist, so nothing waits for a
  lane that never comes.<</dim>>

# EXAMPLE 5

  Leave a loop when the whole block agrees.

    <<dim>>// CUDA and HIP<</dim>>
    <<teal>>int<</teal>> busy = <<blue>>1<</blue>>;
    <<amber>>while<</amber>> (busy) {
        relax(cells, threadIdx.x);
        busy = <<purple>>__syncthreads_or<</purple>>(
            cells[threadIdx.x].moved);
    }

  <<dim>>Every thread gets the same answer, so all of them leave in the same
  round.<</dim>>

# EXAMPLE 6

  One CUDA line, what hipify-perl gives back, and the finished port.

    <<dim>>// CUDA, and unchanged by hipify-perl<</dim>>
    best = <<purple>>max<</purple>>(best, <<purple>>__shfl_xor_sync<</purple>>(
        <<blue>>0xffffffff<</blue>>, best, <<blue>>1<</blue>>));

    <<dim>>// HIP<</dim>>
    best = <<purple>>max<</purple>>(best, <<purple>>__shfl_xor_sync<</purple>>(
        ~<<blue>>0ull<</blue>>, best, <<blue>>1<</blue>>));

  <<dim>>An xor shuffle by 1 swaps neighbouring lanes: 0 with 1, 2 with 3. The
  name exists in HIP, so the script has nothing to rename. The mask is
  your job.<</dim>>

# EXAMPLE 7

  Choose a buffer size from the device's own numbers.

    <<dim>>// HIP: info is a filled struct<</dim>>
    <<teal>>size_t<</teal>> share =
        info.totalGlobalMem / <<blue>>4<</blue>>;
    <<amber>>if<</amber>> (want > share) want = share;

  <<dim>>Preview of Experienced tier: the same struct tells host code how many
  lanes a wave has.<</dim>>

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
