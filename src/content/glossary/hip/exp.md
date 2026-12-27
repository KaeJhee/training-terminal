id: null-stream
term: stream 0
also: null stream
section: exp.null-stream
def: The stream that is always there. It waits for the work in your ordinary streams, and they wait for it. A launch that names no stream goes here.
given:
  __global__ void cheer() {}
example:
  cheer<<<4, 64>>>();
  cheer<<<4, 64, 0, 0>>>();
see: non-blocking-stream, stream

id: non-blocking-stream
term: non-blocking stream
also: hipStreamNonBlocking, hipStreamCreateWithFlags
section: exp.null-stream
def: A stream that does not wait for [[null-stream|stream 0]], and stream 0 does not wait for it. The work inside it still runs in order.
example:
  hipStream_t songs;
  HIP_CHECK(
      hipStreamCreateWithFlags(
      &songs, hipStreamNonBlocking));
see: null-stream, stream

id: event
term: event
also: events, hipEvent_t, hipEventCreate, hipEventRecord, marker
section: exp.events
def: A marker that you put into a stream. When the stream gets to it, HIP writes down the time. You can also wait for it.
example:
  hipEvent_t go;
  HIP_CHECK(hipEventCreate(&go));
  HIP_CHECK(hipEventRecord(go, 0));
see: event-timing, stream

id: event-timing
term: timing with events
also: hipEventElapsedTime, hipEventSynchronize, milliseconds
section: exp.events
def: One event before the kernel and one behind it, both in its stream. Wait for the second. Then `hipEventElapsedTime` gives the time between them, in milliseconds.
given:
  hipEvent_t go, done;
example:
  float took = 0;
  HIP_CHECK(hipEventElapsedTime(
      &took, go, done));
see: event

id: peek-error
term: hipPeekAtLastError
also: peek
section: exp.peek
def: Returns the last error and leaves it there, so that others can still find it. `hipGetLastError` returns it and wipes it.
example:
  bool trouble =
      hipPeekAtLastError()
      != hipSuccess;
see: last-error, hip-error

id: lane-bit
term: shift
also: <<, left shift, bit of a lane
section: exp.shifts
def: Between two whole numbers, `<<` moves the bits of the first one to higher places. `1ull << 3` moves a one by three places. That is the bit of lane 3, and it is worth 8.
example:
  unsigned long long hat =
      1ull << 3;
see: shift-width, bitwise-or

id: shift-width
term: 1ull
also: ull, unsigned long long
section: exp.shifts
def: A one with 64 places. A plain `1` has 32 here, so it has no room for lanes 32 to 63. Moving it too far is undefined.
example:
  int lane_no = 40;
  auto hat = 1ull << lane_no;
see: lane-bit

id: bitwise-and
term: & between numbers
also: bitwise and, &=
section: exp.and-or
def: Keeps the bits that are 1 in both numbers. With two masks, that is the lanes that are on both lists. In front of a name, `&` means the address.
example:
  int both = 12 & 10;
see: bitwise-or, lane-bit

id: bitwise-or
term: | between numbers
also: bitwise or, |, |=
section: exp.and-or
def: Keeps the bits that are 1 in at least one of two numbers. With two masks, that is every lane that is on one of the lists, or on both.
example:
  int either = 12 | 10;
see: bitwise-and, lane-bit

id: lower-lanes
term: __lanemask_lt()
also: lanes below me, __lanemask_lt
section: exp.ranks
def: Gives each lane a mask of the active lanes below its own. Lane 0 gets 0, because nobody is below it.
kind: item
example:
  __global__ void below(int* n) {
    n[threadIdx.x] = __popcll(
        __lanemask_lt());
  }
see: lane-rank, bitwise-and

id: lane-rank
term: rank
also: ranks, how many before me
section: exp.ranks
def: The number of chosen lanes below mine. The lowest chosen lane has rank 0, the next one 1, and so on, with no gaps.
kind: item
example:
  __device__ int before_me(
      unsigned long long m) {
    return __popcll(
        m & __lanemask_lt()); }
see: lower-lanes, wave-aggregation

id: leader-lane
term: leader
also: leader lane, lowest lane
section: exp.leader
def: One lane that does something for all lanes of a mask. Often it is the lowest one, because every lane can work out which that is.
kind: item
example:
  __device__ bool i_go() {
    return !(__lanemask_lt()
        & __activemask());
  }
see: find-first-set, wave-aggregation

id: find-first-set
term: __ffsll
also: find first set, lowest bit
section: exp.leader
def: Finds the lowest bit that is 1. It counts places from 1, so take 1 away to get the lane. For a mask with no bit set it gives 0.
kind: item
example:
  __device__ int lowest(
      unsigned long long wish) {
    return __ffsll(wish) - 1;
  }
see: leader-lane

id: host-wave-size
term: wave size on the host
also: sheet.warpSize, waves of a launch
section: exp.host-waves
def: The host reads it from the properties of the GPU. For the waves of a launch, round up the threads of one block, then multiply by the blocks.
example:
  hipDeviceProp_t sheet;
  HIP_CHECK(hipGetDeviceProperties(
      &sheet, 0));
  int lanes = sheet.warpSize;
see: warp-size, round-up

id: pitched-memory
term: pitch
also: pitched memory, hipMallocPitch
section: exp.pitch
def: The way from the start of one row of a picture to the start of the next, in bytes. It can be longer than the row. `hipMallocPitch` chooses it and tells you.
example:
  float* d_wall; size_t pitch;
  HIP_CHECK(hipMallocPitch(
      &d_wall, &pitch, 400, 50));
see: byte, out-address
