id: wave-aggregation
term: wave aggregation
also: one atomic for a wave, warp aggregation
section: mas.aggregation
def: One lane does a single atomic for all lanes of its wave. It passes the old number on, and each lane adds its rank to get a place of its own.
kind: item
example:
  __device__ int fetch(
      int* next_cup, int cups) {
    return atomicAdd(
        next_cup, cups); }
see: lane-rank, leader-lane

id: wave-scan
term: scan
also: running total, running totals, inclusive scan
section: mas.scan
def: Gives every lane the sum of all lanes up to its own. For 3, 1 and 4 it is 3, 4 and 8. A wave needs only a few rounds for it.
example:
  int metres[3] = {3, 1, 4};
  int ends[3] = {3, 4, 8};
see: shuffle-up, reduce-call

id: shuffle-up
term: __shfl_up
also: shuffle up
section: mas.scan
def: Gives me the value of the lane some places below mine. The numbers move up. A lane with nobody there gets its own value back.
kind: item
example:
  __device__ int below(int v) {
    return __shfl_up(v, 1);
  }
see: wave-scan

id: reduce-call
term: __reduce_add_sync
also: __reduce_max_sync, __reduce_min_sync
section: mas.calls
def: Adds up one number from each lane in the mask, and gives all of them the sum. It works on one wave. `max` and `min` find the largest and the smallest.
kind: item
example:
  __device__ int all_day(int v) {
    return __reduce_add_sync(
        __activemask(), v);
  }
see: match-lanes, wave-scan

id: match-lanes
term: __match_any_sync
also: lanes with my value
section: mas.calls
def: Compares one value across the wave. Each lane gets a mask of the lanes that hold the same value as it does. Its own bit is always set.
kind: item
example:
  __device__ int friends(int c) {
    auto m = __match_any_sync(
        __activemask(), c);
    return __popcll(m); }
see: reduce-call

id: template-kernel
term: HIP_KERNEL_NAME
also: template kernel, wrapper
section: mas.templates
def: Holds a kernel name with a comma together, so that the launch macro does not cut it in two. It changes nothing about the kernel.
given:
  template <typename T, int Rows>
  __global__ void dim_it(T* p) {}
  float* d = nullptr;
example:
  hipLaunchKernelGGL(
      HIP_KERNEL_NAME(
      dim_it<float, 4>),
      9, 64, 0, 0, d);
see: template, launch-macro

id: template
term: template
also: templates, typename, blanks
section: mas.templates
def: A recipe with blanks for types or numbers. You fill them in between `<` and `>`, and the compiler builds the real function.
kind: item
example:
  template <typename T>
  __device__ T twice(T v) {
    return v + v;
  }
see: template-kernel

id: cooperative-group
term: cooperative group
also: cooperative groups, cg::, this_thread_block
section: mas.tiles
def: An object that stands for some threads that work together: a block, or a part of it. You ask it for places, votes and shuffles. The names come from `hip/hip_cooperative_groups.h`.
kind: item
example:
  __device__ int stand_size() {
    return cooperative_groups::
      this_thread_block().size();
  }
see: thread-tile, block

id: thread-tile
term: tile
also: tiles, tiled_partition, thread_block_tile, tile size, element type
section: mas.tiles
def: A part of a block with a fixed number of threads. That number stands between `<` and `>`. It is a power of two, up to 64.
kind: item
example:
  namespace cg = cooperative_groups;
  using four =
      cg::thread_block_tile<4>;
see: cooperative-group, thread-rank

id: thread-rank
term: thread_rank()
also: thread_rank, place in the tile
section: mas.tile-votes
def: My number in a group, counted from 0. In a tile of 16 it goes from 0 to 15.
kind: item
example:
  template <typename Tile>
  __device__ int place(Tile t) {
    return t.thread_rank();
  }
see: thread-tile, tile-ballot

id: tile-ballot
term: ballot of a tile
also: vote of a tile
section: mas.tile-votes
def: Asks every thread of a tile one question. Place k in the answer belongs to the thread with number k in the tile. In HIP the answer has 64 bits.
kind: item
example:
  template <typename Tile>
  __device__ int yes(Tile t, int v)
  { return __popcll(t.ballot(v));
  }
see: thread-rank, lower-bits

id: lower-bits
term: all lower bits
also: (1ull << r) - 1, lower bits
section: mas.tile-votes
def: Move a one by r places and take 1 away. Then the places 0 to r - 1 are 1, and all others are 0. That is the mask of everybody below r.
example:
  int r = 5;
  unsigned long long lower =
      (1ull << r) - 1;
see: lane-bit, shift-width

id: lds-launch-limit
term: too much LDS
also: LDS limit, 65536 bytes
section: mas.lds-launch
def: A block may use 65536 bytes of LDS on `gfx942`. Ask for more at the launch, and the kernel does not run. `hipGetLastError` then says `hipErrorInvalidValue`.
example:
  size_t two_squares =
      2 * 32 * 32 * sizeof(float);
  bool fits = two_squares <= 65536;
see: last-error, byte

id: hand-port
term: hand port
also: porting by hand, five questions
section: mas.hand-port
def: The part of a port that hipify leaves to you. That is masks, their types, the calls that count them, every 32 that means the wave, and votes in an `if`.
kind: item
example:
  __device__ int my_lane() {
    return threadIdx.x % warpSize;
  }
see: vote-before-branch, warp-size

id: vote-before-branch
term: vote before the if
also: ballot in an if
section: mas.hand-port
def: A vote asks only the lanes that get to it. Behind an `if` some may be missing. So vote first, and let one lane act on the answer afterwards.
kind: item
example:
  __device__ void ask(int yes) {
    auto m = __ballot(yes);
    if (threadIdx.x == 0) { m = 0; }
  }
see: hand-port, leader-lane

id: memory-fence
term: fence
also: fences, __threadfence, __threadfence_system, memory fence
section: mas.fences
def: Puts my own writes in order for those who look on. What I wrote before it is there before what I write after it. It does not wait for other threads.
kind: item
example:
  __device__ void put(int* h) {
    *h = 1;
    __threadfence_system();
  }
see: system-scope, publish-flag

id: system-scope
term: _system
also: system scope, atomicAdd_system, atomicExch_system
section: mas.fences
def: The end of a name that counts for the host too. Without it, a fence or an atomic is only for the threads of this GPU.
kind: item
example:
  __device__ void one(int* h_n) {
    atomicAdd_system(h_n, 1);
  }
see: memory-fence, publish-flag

id: publish-flag
term: ready flag
also: flag, publishing with a flag
section: mas.fences
def: A number that says that the results are there. Raise it last. Every thread writes and calls the fence, the block meets, then one thread changes the number.
kind: item
example:
  __device__ void up(int* h_ready) {
    __threadfence_system();
    atomicExch_system(h_ready, 1);
  }
see: memory-fence, system-scope
