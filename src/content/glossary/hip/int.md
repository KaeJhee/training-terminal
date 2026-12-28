id: lds-budget
term: LDS budget
also: 64 KiB, KiB, workgroup
section: int.lds-budget
def: How much LDS one block may use. On `gfx942` that is 64 KiB, and a KiB is 1,024 bytes. AMD's papers call a block a workgroup.
example:
  size_t budget = 64 * 1024;
  size_t ints =
      budget / sizeof(int);
see: lds, constant-size

id: constant-size
term: fixed array size
also: fixed number, constant size
section: int.lds-budget
def: The number in the brackets of a `__shared__` row has to be known while the compiler builds the program. What comes with the launch is too late for it.
kind: item
example:
  __global__ void fixed() {
    __shared__ int few[2 * 32];
    few[threadIdx.x] = 0;
  }
see: lds-budget, lds-sum

id: narrowest-wave
term: smallest waves
also: narrowest wave
section: int.lds-budget
def: For a row with one place per wave, count with waves of 32. Then the row is long enough on every GPU that HIP runs on today.
example:
  // for a block with ten of them
  int places = 320 / 32;   // 10
see: wave-count, warp-size

id: lane-shuffle
term: shuffle
also: shuffles
section: int.shuffles
def: A call with which a lane reads a value from another lane of the same wave. It needs no memory in between. All lanes have to come to the call.
kind: item
example:
  __device__ int step_up(int v) {
    // how much more has the next lane?
    return __shfl_down(v, 1) - v;
  }
see: shuffle-down, lane-broadcast

id: shuffle-down
term: __shfl_down
also: shuffle down
section: int.shuffles
def: Gives each lane the value of the lane that many places further on. A lane near the end, which has nobody there, gets its own value.
kind: item
example:
  __device__ int three_on(int v) {
    return __shfl_down(v, 3);
  }
see: lane-shuffle, shuffle-width

id: shuffle-width
term: shuffle width
also: width
section: int.shuffles
def: The last value of a shuffle. It cuts the wave into groups of that size, and no value leaves its group. Without it, the group is the whole wave.
kind: item
example:
  __device__ int in_eights(int v) {
    return __shfl_down(v, 1, 8);
  }
see: shuffle-down, lane-shuffle

id: lane-broadcast
term: broadcast (__shfl)
also: __shfl, broadcast
section: int.shuffles
def: One lane tells everybody. `__shfl` gets a value and the number of a lane, and each lane receives the value of that one.
kind: item
example:
  __device__ int tell_all(int v) {
    return __shfl(v, 0);
  }
see: lane-shuffle, one-per-wave

id: shuffle-reduction
term: reduction
also: reductions, reduce
section: int.reduction
def: Turning many values into one, such as a sum. In a wave it goes by halving: each round adds a value from half as far away. For 64 lanes, that is six rounds.
kind: item
example:
  __device__ int last_round(int v) {
    return v + __shfl_down(v, 1);
  }
see: shuffle-down, shuffle-xor

id: arg-best
term: best value and its place
also: argmax, argmin
section: int.reduction
def: A reduction that carries two things: the best value so far, and where it came from. When the value changes, the place changes with it.
given:
  int best = 0, where = 0;
  int other = 3, its_place = 7;
example:
  if (other > best) {
    best = other;
    where = its_place;
  }
see: shuffle-reduction

id: counting-barrier
term: __syncthreads_count
also: counting barrier
section: int.votes
def: A barrier that counts. All threads of the block wait for each other, and then each of them learns how many said yes.
kind: item
example:
  __device__ int how_many(int wet) {
    return __syncthreads_count(
        wet > 0);
  }
see: barrier, any-vote

id: any-vote
term: __any_sync
also: __all_sync, __any, __all
section: int.votes
def: Asks the lanes of a wave whether one of them says yes. The answer is 0 or not 0, and all lanes get it. `__all_sync` asks whether all of them do.
kind: item
example:
  __device__ int nobody(int wet) {
    return __any_sync(
        __activemask(), wet) == 0;
  }
see: ballot, mask-argument

id: mask-argument
term: _sync and its mask
also: _sync
section: int.votes
def: Calls that end in `_sync` get a mask first. It says which lanes take part. For those that are here, it is `__activemask()`.
kind: item
example:
  __device__ int near(int v) {
    return __shfl_down_sync(
        __activemask(), v, 1);
  }
see: active-lanes, full-mask

id: shuffle-xor
term: __shfl_xor_sync
also: __shfl_xor, trade with a partner
section: int.trades
def: Two lanes swap their values. The last value says how far apart the partners are: 1, 2, 4 and so on. After all rounds of a sum, every lane has it.
kind: item
example:
  __device__ int from_partner(int v) {
    return __shfl_xor_sync(
        __activemask(), v, 4);
  }
see: shuffle-reduction, mask-argument

id: hipify-tool
term: hipify
also: hipify-perl, hipify-clang
section: int.hipify
def: Tools by AMD that turn CUDA code into HIP code. `hipify-perl` swaps names by pattern. Numbers that count on 32 lanes stay as they are, and you look for them yourself.
example:
  // in the terminal:
  // hipify-perl old.cu > new.hip
see: prefix-swap, hex-ones

id: hex-ones
term: 0xffffffff
also: 0x, hexadecimal, hex
section: int.hipify
def: A number written in another way, with `0x` in front. Each f stands for four bits that are on, so eight of them make 32 ones.
example:
  // one f, and four bits are on
  int four_ones = 0xf;   // 15
see: bit, full-mask

id: full-mask
term: ~0ull
also: full mask, ~
section: int.hipify
def: A mask with all 64 bits on. `0ull` is a zero with 64 bits, and `~` turns each of them around. You use it when all lanes of a full wave take part.
example:
  unsigned long long everyone =
      ~0ull;
see: mask-argument, mask-width

id: renamed-error
term: hipErrorOutOfMemory
also: hipErrorMemoryAllocation, out of memory
section: int.renamed
def: The status that says there was no room left. CUDA has another name for it, and the plain swap of that one is an old name in HIP.
given:
  int* d_songs = nullptr;
example:
  hipError_t news =
      hipMalloc(&d_songs, 64);
  bool full =
      news == hipErrorOutOfMemory;
see: hip-error, deprecated-name

id: deprecated-name
term: deprecated
also: old name, hipMallocHost
section: int.renamed
def: An old name that still works, but that new code should not use. It may be gone one day. The compiler warns about some of them, not about all.
given:
  int* h_songs = nullptr;
example:
  // the new name
  HIP_CHECK(hipHostMalloc(
      &h_songs, 64,
      hipHostMallocDefault));
see: renamed-error, pinned-alloc

id: device-properties
term: hipDeviceProp_t
also: hipGetDeviceProperties, device properties
section: int.properties
def: A struct with the facts about one GPU, such as its name and the width of its waves. `hipGetDeviceProperties` fills it in.
example:
  hipDeviceProp_t sheet;
  HIP_CHECK(
      hipGetDeviceProperties(
          &sheet, 0));
see: struct, arch-name

id: struct
term: struct
also: structs, field, fields
section: int.properties
def: A type that you put together from others. Its parts are called fields, and a dot picks one of them out.
kind: item
example:
  struct Bus { int seats = 50; };
  int room(Bus bus) {
    return bus.seats;
  }
see: device-properties

id: arch-name
term: gcnArchName
also: gfx name
section: int.properties
def: The field with the name that the compiler has for a GPU. On an MI300X it starts with `gfx942`, and more signs may follow.
given:
  hipDeviceProp_t sheet{};
example:
  std::cout << sheet.gcnArchName;
see: gfx-target, device-properties

id: printf
term: std::printf
also: printf, %d, %s
section: int.properties
def: Prints with a pattern. Each `%` in the pattern is a place for one of the values behind it: `%d` for a whole number, `%s` for a text.
example:
  std::printf("%d fans\n", 12);
see: arch-name
