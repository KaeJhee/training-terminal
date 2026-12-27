id: lane-shuffle
term: shuffle
also: warp shuffle, __shfl_down_sync, __shfl_sync, __shfl_xor_sync
section: mas.shuffles
def: A lane reads a variable of another lane in the same warp. `__shfl_down_sync` takes a distance, `__shfl_sync` the number of one lane, and `__shfl_xor_sync` swaps with a partner. All lanes that take part have to make the call.
kind: item
example:
  __device__ int third(int v) {
    return __shfl_sync(
        0xffffffff, v, 3);
  }
see: lane, mask-argument, shuffle-reduction

id: mask-argument
term: mask
also: 0xffffffff, member mask
section: mas.shuffles
def: The first value of a shuffle. It is a row of 32 switches, and says which lanes take part. With `0xffffffff`, all of them are on.
example:
  unsigned int all = 0xffffffff;
see: lane-shuffle, lane

id: shuffle-reduction
term: warp reduction
also: reduction, folding, warp sum
section: mas.warp-sum
def: Makes one number out of the 32 of a warp. The distance is 16, 8, 4, 2 and 1. After that, lane 0 has the result.
example:
  int folds = 0;
  for (int d = 16; d > 0; d /= 2) {
    ++folds;
  }
see: lane-shuffle, tree-reduction

id: atomic
term: atomic
also: atomicAdd, atomicMax, atomic operation
section: mas.atomics
def: Reads, changes and writes a number in one go. No other thread gets in between. The order of the threads stays open.
kind: item
example:
  __global__ void tick(int* bags) {
    atomicAdd(&bags[1], 5);
  }
see: lost-update, one-per-block

id: lost-update
term: lost update
also: race, race condition, lost click
section: mas.atomics
def: Two threads read the same old number, and both write their result. One of the two changes is gone. No message tells you.
kind: item
example:
  __global__ void leaky(int* bags) {
    // some counts may get lost
    bags[0] += 1;
  }
see: atomic

id: one-per-block
term: one atomic per block
also: add up first
section: mas.atomics
def: The block works out its own part first. Then one of its threads goes to the counter, and fewer threads have to queue.
given: int* tally = nullptr;
example:
  int bags = 6;
  if (threadIdx.x == 0) {
    atomicAdd(tally, bags);
  }
see: atomic, tree-reduction

id: tree-reduction
term: tree reduction
also: block sum, reduction in shared memory
section: mas.block-sum
def: Makes one number out of a whole block, in shared memory. Half of the threads add in the other half, then a quarter, and so on. A barrier ends each pass.
example:
  int half_way = blockDim.x / 2;
  int far = threadIdx.x + half_way;
see: shuffle-reduction, shared-memory, barrier

id: half-precision
term: half precision
also: __half, __float2half, __half2float
section: mas.half
def: A decimal number in 2 bytes. It keeps about three digits, and its largest number is 65504. Store in half, and add up in float.
example:
  __half small = __float2half(0.5f);
  float back = __half2float(small);
see: byte

id: tensor-core
term: tensor core
also: tensor cores, tile machine
section: mas.tensor-cores
def: A part of newer NVIDIA GPUs that multiplies small matrix tiles, and adds. A whole warp works with it together.
kind: item
example:
  #include <mma.h>
  using namespace nvcuda;
see: wmma-fragment, mma-sync

id: wmma-fragment
term: WMMA fragment
also: fragment, wmma::fragment, accumulator, fill_fragment
section: mas.tensor-cores
def: A tile that lies spread over a whole warp. Its type names the part, three sizes, the type of the elements and, for the two inputs, the order. The accumulator collects the result, and `fill_fragment` fills it.
example:
  wmma::fragment<wmma::matrix_b,
      16, 16, 16, half,
      wmma::col_major> second;
see: tensor-core, angle-brackets, mma-sync

id: angle-brackets
term: angle brackets
also: template arguments, < and >
section: mas.tensor-cores
def: Between `<` and `>` stand types and sizes. They choose what kind of thing you get. Other sizes make another type.
given: const int* mail = nullptr;
example:
  auto b = reinterpret_cast<
      const int4*>(mail);
see: wmma-fragment, reinterpret-cast

id: mma-sync
term: mma_sync
also: wmma::mma_sync, load_matrix_sync, store_matrix_sync
section: mas.mma
def: Multiplies two tiles and adds a third. The first name is where the result goes. `load_matrix_sync` and `store_matrix_sync` carry a tile from memory and back. All lanes of the warp have to make these calls.
given: wmma::fragment<wmma::matrix_a, 16, 16, 16, __half, wmma::col_major> l; wmma::fragment<wmma::matrix_b, 16, 16, 16, __half, wmma::row_major> r; wmma::fragment<wmma::accumulator, 16, 16, 16, half> old, fresh;
example:
  // fresh = l times r, plus old
  wmma::mma_sync(fresh, l, r, old);
see: wmma-fragment, tensor-core

id: flop
term: FLOP
also: FLOPs, floating-point operation
section: mas.counting
def: One addition or one multiplication of decimal numbers. Count them to see how much a kernel has to work out.
example:
  int rows = 40;
  int flops_per_bill = rows * 2;   // 80
see: work-per-byte, integer-overflow

id: integer-overflow
term: integer overflow
also: overflow, int too big
section: mas.counting
def: A sum of ints goes beyond the largest `int`, a little over 2.1 billion. Then C++ promises nothing. Start such a sum with a decimal number.
example:
  int n = 50000;
  double safe = 1.0 * n * n;
see: flop, byte

id: work-per-byte
term: work per byte
also: arithmetic intensity, compute-bound, memory-bound
section: mas.counting
def: The FLOPs of a kernel, divided by the bytes it moves. If there is little work for each byte, memory sets the pace.
example:
  double flops_done = 800.0;
  double moved = 1600.0;
  double per = flops_done / moved;
see: flop, coalescing

id: profiling
term: profiling
also: profiler, Nsight Systems, Nsight Compute
section: mas.counting
def: Looking where the time goes, with a tool. Nsight Systems shows the whole program, Nsight Compute one kernel. Then you change the slowest part.
example:
  // measure, change, measure again
  cudaDeviceSynchronize();
see: event, work-per-byte
