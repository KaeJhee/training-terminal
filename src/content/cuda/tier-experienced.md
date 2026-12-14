# CUDA · TIER 4 CONCEPTS (EXPERIENCED)

  <<dim>>Read this once. These questions are about how fast the work runs:
  warps, memory access patterns, streams and timing.<</dim>>

# WARPS AND DIVERGENCE

  The hardware runs a block as <<bold>>warps<</bold>> of 32 consecutive threads. A
  thread's <<bold>>lane<</bold>> is its position in its warp, threadIdx.x % 32. When lanes of
  one warp take different sides of a branch, the warp runs both sides
  with the idle lanes masked off. Branching on the warp index keeps each
  warp uniform; branching on the lane can halve throughput.

# COALESCING

  A warp's 32 loads are merged into as few 32-byte memory sectors as
  possible. Consecutive lanes reading consecutive floats need four
  sectors; a column of a row-major matrix needs 32. Give consecutive
  threads consecutive columns, and keep the stride at 1.
  See <<qid:cuda_exp_02>>.

# STREAMS AND PINNED MEMORY

  A <<teal>>cudaStream_t<</teal>> is an in-order queue. Work in different streams may
  overlap, so a copy for the next batch can run under the current kernel.
  A launch names its stream in the fourth chevron slot; <<purple>>cudaMemcpyAsync<</purple>>
  takes it last. Async copies only overlap from <<bold>>pinned<</bold>> (page-locked)
  host memory: <<purple>>cudaMallocHost<</purple>>, freed with <<purple>>cudaFreeHost<</purple>>.

# OCCUPANCY AND LAUNCH BOUNDS

  Occupancy is resident warps per SM over the maximum (64 on sm_80).
  Registers, shared memory and block size all limit it.
  <<purple>>cudaOccupancyMaxPotentialBlockSize<</purple>> suggests a block size for a kernel.
  <<amber>>__launch_bounds__<</amber>>(N), between <<teal>>void<</teal>> and the name, promises at most N
  threads per block so the compiler can budget registers.

# EVENTS AND VECTOR LOADS

  A <<teal>>cudaEvent_t<</teal>> is a timestamp the GPU records in stream order;
  <<purple>>cudaEventElapsedTime<</purple>> gives milliseconds between two. A <<teal>>float4<</teal>> or <<teal>>int2<</teal>>
  load moves 16 or 8 bytes in one instruction; the address must be
  aligned to that size.

  NEXT TIER: lanes talking to each other directly. <<bold>>Warp shuffles<</bold>>,
  atomics, reductions and Tensor Cores.

---

# EXAMPLE 1

  Split a block into groups of 4, the way lanes split it into warps.

      <<teal>>int<</teal>> slot = threadIdx.x % <<blue>>4<</blue>>;   <<dim>>0..3 within the group<</dim>>
      <<teal>>int<</teal>> quad = threadIdx.x / <<blue>>4<</blue>>;   <<dim>>which group<</dim>>

# EXAMPLE 2

  The start of row y in slice z of a volume of rows-by-cols slices.

      <<teal>>int<</teal>> row_start = (z * rows + y) * cols;

  <<dim>>Element x is row_start + x; with x from threadIdx.x, loads coalesce.<</dim>>

# EXAMPLE 3

  Create an event.

      <<teal>>cudaEvent_t<</teal>> t0;
      <<purple>>cudaEventCreate<</purple>>(&t0);

# EXAMPLE 4

  Launch scale on a non-default stream.

      scale<<<nb, tpb, 0, copy_stream>>>(acts, <<blue>>0.5f<</blue>>, len);

  <<dim>>The 0 is the dynamic shared memory slot; it cannot be skipped.<</dim>>

# EXAMPLE 5

  Download asynchronously on s2, then wait for that stream only.

      <<purple>>cudaMemcpyAsync<</purple>>(h_probs, d_probs, len * <<amber>>sizeof<</amber>>(<<teal>>float<</teal>>), cudaMemcpyDeviceToHost, s2);
      <<purple>>cudaStreamSynchronize<</purple>>(s2);

# EXAMPLE 6

  Pinned host memory for ints.

      <<teal>>int<</teal>>* h_ids = <<amber>>nullptr<</amber>>;
      <<purple>>cudaMallocHost<</purple>>(&h_ids, len * <<amber>>sizeof<</amber>>(<<teal>>int<</teal>>));
      <<purple>>cudaFreeHost<</purple>>(h_ids);   <<dim>>not cudaFree<</dim>>

# EXAMPLE 7

  Size softmax_row's blocks when each block uses 1 KB of dynamic shared
  memory.

      <<teal>>int<</teal>> grid_min = <<blue>>0<</blue>>, block_size = <<blue>>0<</blue>>;
      <<purple>>cudaOccupancyMaxPotentialBlockSize<</purple>>(&grid_min, &block_size, softmax_row, <<blue>>1024<</blue>>, <<blue>>0<</blue>>);

  <<dim>>The last 0 means no upper limit on the block size.<</dim>>

# EXAMPLE 8

  Promise softmax_row at most 128 threads per block.

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> <<amber>>__launch_bounds__<</amber>>(<<blue>>128<</blue>>) softmax_row(<<amber>>const<</amber>> <<teal>>float<</teal>>* x, <<teal>>float<</teal>>* y, <<teal>>int<</teal>> cols) {
          <<teal>>int<</teal>> row = blockIdx.x;   <<dim>>one block per row<</dim>>
      }

  <<dim>>Launching it with more than 128 threads fails.<</dim>>

# EXAMPLE 9

  Time a kernel between events t0 and t1.

      <<purple>>cudaEventRecord<</purple>>(t0);
      softmax_row<<<rows, 128>>>(d_x, d_y, cols);
      <<purple>>cudaEventRecord<</purple>>(t1);
      <<purple>>cudaEventSynchronize<</purple>>(t1);
      <<teal>>float<</teal>> elapsed = <<blue>>0.0f<</blue>>;
      <<purple>>cudaEventElapsedTime<</purple>>(&elapsed, t0, t1);   <<dim>>milliseconds<</dim>>

# EXAMPLE 10

  Two ints in one 8-byte load.

      <<teal>>int2<</teal>> pair = reinterpret_cast<const int2*>(ids)[j];

  <<dim>>Preview of Master tier: one warp can sum 32 values without shared
  memory, by passing registers between lanes.<</dim>>
