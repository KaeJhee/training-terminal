id: lane
term: lane
also: lanes, place on the bench
section: exp.warps
def: The place of a thread in its warp, from 0 to 31. In a block with one row of threads, it is what `% 32` leaves of `threadIdx.x`.
example:
  int place = 77;
  int seat = place % 32;   // 13
see: warp, divergence, thread-index

id: divergence
term: divergence
also: diverge, warp divergence, two roads
section: exp.warps
def: Lanes of one warp take different roads at an `if`. The warp then goes down the roads one after the other, and that takes longer.
example:
  if (threadIdx.x % 32 == 0) {
    // one lane works, 31 wait
  }
see: warp, lane

id: coalescing
term: coalescing
also: coalesced, coalesced read, memory transaction
section: exp.coalescing
def: Threads of one warp read neighbouring slots, and so share a few trips to memory. Such a trip, a memory transaction, brings 32, 64 or 128 bytes. It changes the speed, not the result.
kind: item
example:
  __global__ void wax(int* mail) {
    // neighbours, next to each other
    mail[threadIdx.x] += 1;
  }
see: row-after-row, warp, memory-kinds

id: vector-load
term: vector load
also: int2, float4, vector type
section: exp.vectors
def: Reading several numbers at once, as one bundle. An `int2` holds two ints called x and y. A `float4` holds four floats: x, y, z and w.
example:
  int2 pair = make_int2(3, 9);
  int right = pair.y;   // 9
see: reinterpret-cast, component

id: reinterpret-cast
term: reinterpret_cast
also: cast, other glasses
section: exp.vectors
def: Lets you look at the same bytes as another type. Nothing in memory changes. The address has to fit the new type.
given: const int* mail = nullptr;
example:
  auto pairs = reinterpret_cast<
      const int2*>(mail);
see: vector-load, pointer

id: stream
term: stream
also: streams, cudaStream_t, chute
section: exp.streams
def: A queue of work for the GPU. Inside one stream, everything runs in the order you put it in. Between two streams there is no order, unless you ask for one. A launch names its stream last.
example:
  cudaStream_t night;
  cudaStreamCreate(&night);
  cudaStreamSynchronize(night);
see: stream-zero, async-copy, device-sync

id: stream-zero
term: default stream
also: stream 0, null stream
section: exp.streams
def: The stream of every launch that names none. As a rule, it and the streams you make wait for each other.
given: int* mail = nullptr; int bytes = 64;
example:
  // no stream named: the default
  cudaMemset(mail, 0, bytes);
see: stream

id: async-copy
term: cudaMemcpyAsync
also: asynchronous copy, async copy
section: exp.async-copies
def: Puts a copy into a stream, so the host can go on. With pinned host memory it need not wait. Leave the row alone until the stream is done.
given: int *d_a, *h_a; int bytes = 64; cudaStream_t s;
example:
  cudaMemcpyAsync(h_a, d_a, bytes,
      cudaMemcpyDeviceToHost, s);
see: pinned-memory, stream, device-copy

id: pinned-memory
term: pinned memory
also: page-locked memory, cudaMallocHost, cudaFreeHost
section: exp.async-copies
def: Memory on the host that the system may not move. A copy can then run without the host. Pin only what travels often.
example:
  float* h_big;
  int bytes = 900 * sizeof(float);
  cudaMallocHost(&h_big, bytes);
  cudaFreeHost(h_big);
see: async-copy

id: multiprocessor
term: streaming multiprocessor
also: SM, multiprocessor
section: exp.occupancy
def: The part of a GPU that runs whole blocks. A GPU has many of them. Each block stays in one until it is done.
example:
  // many SMs share the blocks
  int blocks_in_all = gridDim.x;
see: occupancy, block

id: register
term: register
also: registers
section: exp.occupancy
def: The fastest place a thread has. Its own variables live there, as a rule. Many variables need many registers, and then fewer warps fit.
kind: item
example:
  __global__ void warm(int* mail) {
    // k is a variable of one thread
    int k = threadIdx.x;
  }
see: occupancy, memory-kinds

id: occupancy
term: occupancy
also: how full an SM is, suggested block size
section: exp.occupancy
def: The warps in a multiprocessor, compared with the most it can hold. `cudaOccupancyMaxPotentialBlockSize` suggests a block size that can fill it. Fuller is not always faster, so measure.
example:
  int there = 4, most = 16;
  int full = 100 * there / most;   // 25
see: multiprocessor, register, launch-bounds

id: launch-bounds
term: __launch_bounds__
also: launch bound, launch bounds
section: exp.block-bounds
def: A promise to the compiler: never more than so many threads in a block. A launch with more of them fails.
kind: item
example:
  __global__
  void __launch_bounds__(512)
  polish(int* mail) {}
see: block-size, occupancy, silent-failure

id: event
term: event
also: cudaEvent_t, cudaEventRecord, cudaEventElapsedTime, stopwatch
section: exp.timing
def: A mark in a stream. The GPU notes the time when it gets there. Two events tell you how many milliseconds lie between them.
example:
  cudaEvent_t lap;
  cudaEventCreate(&lap);
  cudaEventRecord(lap);
see: stream, device-sync
