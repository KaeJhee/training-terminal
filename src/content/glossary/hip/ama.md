id: bit
term: bit
also: bits, binary
section: ama.bits
def: A single switch, on or off. All numbers are made of them: an `unsigned int` has 32. From the right, the bits are worth 1, 2, 4, 8 and so on, and bits that are on add up.
example:
  // the first and the third bit
  int two_bits = 1 + 4;   // 5
see: lane-mask, byte

id: lane-mask
term: lane mask
also: lane masks, mask, masks
section: ama.bits
def: A number that is read as a list of switches, one for each lane. Bit 3 is on when lane 3 is in the list.
example:
  // lanes 0 and 3
  unsigned long long mask = 1 + 8;
see: bit, mask-width, ballot

id: mask-width
term: unsigned long long
also: 64-bit mask, 64 bits
section: ama.bits
def: A type for whole numbers from zero up, with 64 bits. HIP keeps its lane masks in it, on all GPUs. An `unsigned int` has room for 32 lanes only.
example:
  unsigned long long nobody = 0;
see: lane-mask, full-mask

id: active-lanes
term: active lanes
also: active, __activemask
section: ama.votes
def: The lanes that take part in the line that is running. The others sit it out. `__activemask()` gives you their mask.
kind: item
example:
  __device__
  unsigned long long who_is_in() {
    return __activemask();
  }
see: wave-divergence, lane-mask

id: wave-divergence
term: divergence
also: diverge, diverges
section: ama.votes
def: What happens when the lanes of a wave want different things at an `if`. The wave goes through both ways, one after the other, and each time the wrong lanes sit out.
kind: item
example:
  __device__ int split(int fan) {
    if (fan < 8) { return 10; }
    return 20;
  }
see: active-lanes, wave

id: ballot
term: __ballot
also: ballot, __ballot_sync
section: ama.votes
def: Each active lane hands in yes or no. All of them get the same mask back, with a bit for each yes. Lanes that sit out count as no.
kind: item
example:
  __device__
  unsigned long long hands(int cold) {
    return __ballot(cold > 0);
  }
see: lane-mask, population-count, any-vote

id: population-count
term: __popcll
also: popcll, __popc, population count
section: ama.votes
def: Counts how many bits of a 64-bit number are on. With a mask, that is the number of lanes in it. `__popc` looks at 32 bits only.
kind: item
example:
  __device__ int people(
      unsigned long long mask) {
    return __popcll(mask);
  }
see: ballot, bit

id: async-call
term: ...Async
also: async, asynchronous
section: ama.streams
def: A name with this ending puts the job in a stream and usually comes back at once. The job may still be waiting in the queue then.
given:
  int* d_loud = nullptr;
  hipStream_t drums = nullptr;
example:
  HIP_CHECK(hipMemsetAsync(
      d_loud, 0, 64, drums));
see: stream, stream-sync

id: stream-sync
term: hipStreamSynchronize
also: stream sync
section: ama.streams
def: Holds the host until everything in this one stream is done. Other streams may go on.
given:
  hipStream_t drums = nullptr;
example:
  HIP_CHECK(
      hipStreamSynchronize(drums));
see: device-sync, stream

id: device-memset
term: hipMemset
also: memset, hipMemsetAsync
section: ama.streams
def: Writes one byte into every byte of a row on the GPU. You use it for zeros. An int filled with the byte 1 does not hold 1, but 16843009.
given:
  int* d_loud = nullptr;
example:
  HIP_CHECK(
      hipMemset(d_loud, 0, 64));
see: byte, async-call

id: managed-memory
term: managed memory
also: hipMallocManaged, managed, unified memory
section: ama.managed
def: Memory with one pointer for both sides, the host and the GPU. They take turns: the host waits for the kernel before it touches the row.
example:
  int* roar = nullptr;
  HIP_CHECK(hipMallocManaged(
      &roar, 4 * sizeof(int)));
see: page-prefetch, device-sync

id: page-prefetch
term: prefetch
also: hipMemPrefetchAsync, hipCpuDeviceId
section: ama.managed
def: Moves managed memory to one side before that side needs it, if the driver can move pages. In this order: pointer, bytes, where to, stream.
given:
  int* roar = nullptr;
  hipStream_t drums = nullptr;
example:
  HIP_CHECK(hipMemPrefetchAsync(
      roar, 64, hipCpuDeviceId,
      drums));
see: managed-memory, page-migration

id: page-migration
term: page migration (XNACK)
also: pages, HSA_XNACK, XNACK
section: ama.managed
def: Memory is cut into pages, and a page can move by itself to the side that uses it. On an MI300X, that takes a driver that can do it, and the setting `HSA_XNACK=1`.
example:
  // what is the setting now?
  const char* xnack =
      std::getenv("HSA_XNACK");
see: managed-memory, page-prefetch

id: symbol-name
term: symbol
also: symbols, HIP_SYMBOL, hipMemcpyToSymbol
section: ama.symbols
def: A variable of the GPU that the host reaches by its name. In calls such as `hipMemcpyToSymbol`, you write it as `HIP_SYMBOL(name)`.
kind: item
example:
  __constant__ int echo;
  hipError_t send(int* h) {
    return hipMemcpyToSymbol(
        HIP_SYMBOL(echo), h, 4); }
see: constant-memory, address-of

id: constant-memory
term: __constant__
also: constant memory
section: ama.symbols
def: Memory of the GPU for values that every thread reads and no kernel writes. The host fills it before the launch.
kind: item
example:
  __constant__ int echo;
  __device__ int with_echo(int n) {
    return n + echo;
  }
see: symbol-name, global

id: address-of
term: &x and *p
also: dereference, *p
section: ama.symbols
def: `&x` is the address of x, the place where it lies. `*p` goes the other way: it is what lies at the address p.
example:
  int cups = 3;
  int* where = &cups;
  *where += 1;
see: pointer, out-address

id: lds
term: LDS
also: local data share, shared memory, __shared__
section: ama.lds
def: A small, fast memory inside the GPU that all threads of one block share. `__shared__` puts a variable there. Nobody promises what is in it at the start, and it is gone when the block is done.
kind: item
example:
  __global__ void note() {
    __shared__ int board[64];
    board[threadIdx.x] = 1;
  }
see: barrier, lds-budget, block

id: lds-sum
term: LDS bytes at launch
also: extern __shared__
section: ama.lds
def: The fourth value of a launch orders room in LDS for each block. In the kernel, it is a row declared with `extern __shared__` and empty brackets.
kind: item
example:
  extern __shared__ int slate[];
  __global__ void chalk() {
    slate[threadIdx.x] = 1; }
see: lds, launch-macro

id: barrier
term: __syncthreads()
also: barrier, barriers
section: ama.lds
def: Every thread of the block waits here until all of them have come. What they wrote on the board before, the others can read behind it.
kind: item
example:
  __global__ void meet() {
    // write on the board, then
    __syncthreads();
  }
see: lds, counting-barrier

id: wave-number
term: wave number
also: number of the wave
section: ama.waves
def: Which wave of its block a thread sits in. Divide its number in the block by `warpSize`.
kind: item
example:
  __device__ int which_bench() {
    return threadIdx.x / warpSize;
  }
see: lane, wave-count

id: wave-count
term: waves per block
also: number of waves
section: ama.waves
def: How many waves a block makes. If the last one is not full, it still counts, so you round up.
example:
  // a block of a hundred threads
  int benches = (100 + 63) / 64;   // 2
see: round-up, wave-number

id: one-per-wave
term: one lane per wave
also: lane 0 only
section: ama.waves
def: A habit: all lanes know the result, but only one of them stores it. The `if` asks for lane 0.
kind: item
example:
  __device__ bool writes_it() {
    return threadIdx.x % warpSize
           == 0;
  }
see: lane, wave-number

id: atomic
term: atomicAdd
also: atomic, atomics
section: ama.atomics
def: Adds to one box in a single step that nobody can get in between. So many threads may add to the same box, and no count is lost. It returns what was in the box before.
kind: item
example:
  __device__ void one_more(
      int* d_gate) {
    atomicAdd(d_gate, 1);
  }
see: address-of, lds
