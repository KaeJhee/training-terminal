# CUDA · TIER 3 CONCEPTS (INTERMEDIATE)

  <<dim>>Read this once. These questions are about memory a block shares,
  and the barriers that make sharing safe.<</dim>>

# SHARED MEMORY AND BARRIERS

  <<amber>>__shared__<</amber>> memory is on-chip and far faster than global memory. One copy
  exists per block, visible to that block's threads only, for the life of
  the block. The usual default limit is 48 KB per block.

  <<purple>>__syncthreads<</purple>>() is a block-wide barrier: no thread passes it until
  every thread of the block has arrived. Put one between "every thread
  writes its slot" and "any thread reads another's slot". Every thread
  must reach the same barrier, so never put one inside a branch that only
  some threads take.

# CONSTANT MEMORY

  <<amber>>__constant__<</amber>> declares a read-only array at file scope (64 KB in total),
  cached and fastest when a whole warp reads the same address. The host
  fills it with <<purple>>cudaMemcpyToSymbol<</purple>>(symbol, src, bytes).

# TILED MATMUL

  A naive matmul reads every input element from global memory n times. A
  tiled kernel loads one tile of each input into shared memory, then every
  thread reuses it.

      <<amber>>for<</amber>> each tile pair t:
          each thread loads one element of each tile
          <<purple>>__syncthreads<</purple>>()   <<dim>>tiles complete before anyone reads<</dim>>
          each thread adds a row-times-column partial sum
          <<purple>>__syncthreads<</purple>>()   <<dim>>everyone done before the next load<</dim>>

# DYNAMIC SHARED MEMORY

  When the size is only known at launch, declare an unsized <<amber>>extern __shared__<</amber>>
  array and pass the byte count as the third launch argument.

# BANK CONFLICTS

  Shared memory has 32 banks, each 4 bytes wide; consecutive words fall in
  consecutive banks. When threads of a warp hit different addresses in the
  same bank, the accesses serialize. Reading down a column of a 32-wide
  tile does exactly that. One padding column shifts each row by one bank.
  See <<qid:cuda_int_09>>.

# GRID-STRIDE LOOPS

  Instead of one thread per element, each thread starts at its global
  index and steps by the total thread count. A fixed-size grid then
  handles any n.

  NEXT TIER: the hardware below the block. Threads run in <<bold>>warps<</bold>> of 32,
  and warps decide divergence, coalescing and occupancy.

---

# EXAMPLE 1

  A 64-bin histogram of byte values: count in shared memory, merge once.

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> histo64(<<amber>>const<</amber>> <<teal>>unsigned char<</teal>>* src, <<teal>>int<</teal>> count, <<teal>>int<</teal>>* out) {
          <<amber>>__shared__<</amber>> <<teal>>int<</teal>> bins[<<blue>>64<</blue>>];
          <<amber>>if<</amber>> (threadIdx.x < <<blue>>64<</blue>>) bins[threadIdx.x] = <<blue>>0<</blue>>;
          <<purple>>__syncthreads<</purple>>();
          <<teal>>int<</teal>> k = blockIdx.x * blockDim.x + threadIdx.x;
          <<amber>>if<</amber>> (k < count) <<purple>>atomicAdd<</purple>>(&bins[src[k] / <<blue>>4<</blue>>], <<blue>>1<</blue>>);
          <<purple>>__syncthreads<</purple>>();
          <<amber>>if<</amber>> (threadIdx.x < <<blue>>64<</blue>>) <<purple>>atomicAdd<</purple>>(&out[threadIdx.x], bins[threadIdx.x]);
      }

  <<dim>>Assumes at least 64 threads per block. The first barrier finishes
  the zeroing; the second finishes the counting.<</dim>>

# EXAMPLE 2

  Stage a block's inputs, then read a neighbour's slot.

      <<amber>>__shared__<</amber>> <<teal>>float<</teal>> stage[<<blue>>128<</blue>>];
      stage[threadIdx.x] = src[gid];
      <<purple>>__syncthreads<</purple>>();
      <<teal>>float<</teal>> next = stage[(threadIdx.x + <<blue>>1<</blue>>) % <<blue>>128<</blue>>];

  <<dim>>Without the barrier, next may be read before its owner wrote it.<</dim>>

# EXAMPLE 3

  Four lookup offsets in constant memory.

      <<amber>>__constant__<</amber>> <<teal>>int<</teal>> offsets[<<blue>>4<</blue>>];
      <<teal>>int<</teal>> h_offsets[<<blue>>4<</blue>>] = {<<blue>>0<</blue>>, <<blue>>1<</blue>>, <<blue>>3<</blue>>, <<blue>>7<</blue>>};
      <<purple>>cudaMemcpyToSymbol<</purple>>(offsets, h_offsets, <<amber>>sizeof<</amber>>(h_offsets));

# EXAMPLE 4

  The inner product step of an 8 x 8 tile pair, P and Q.

      <<amber>>__shared__<</amber>> <<teal>>float<</teal>> P[<<blue>>8<</blue>>][<<blue>>8<</blue>>], Q[<<blue>>8<</blue>>][<<blue>>8<</blue>>];
      <<teal>>float<</teal>> acc = <<blue>>0.0f<</blue>>;
      <<amber>>for<</amber>> (<<teal>>int<</teal>> j = <<blue>>0<</blue>>; j < <<blue>>8<</blue>>; ++j)
          acc += P[ty][j] * Q[j][tx];

  <<dim>>Row ty of P times column tx of Q: 8 multiply-adds, all from shared memory.<</dim>>

# EXAMPLE 5

  Dynamic shared memory: declared unsized, sized by the launch.

      <<amber>>extern<</amber>> <<amber>>__shared__<</amber>> <<teal>>int<</teal>> scratch[];   <<dim>>inside the kernel<</dim>>
      count_hits<<<grid_n, block_n, block_n * sizeof(int)>>>(d_keys, len);

# EXAMPLE 6

  An 8 x 8 int tile padded to 9 columns.

      <<amber>>__shared__<</amber>> <<teal>>int<</teal>> cell[<<blue>>8<</blue>>][<<blue>>9<</blue>>];
      <<teal>>int<</teal>> down = cell[tx][ty];   <<dim>>column read<</dim>>

  <<dim>>With 8 columns, a column's words are 8 apart and hit only 4 banks.
  With 9, eight rows land in eight different banks.<</dim>>

# EXAMPLE 7

  A grid-stride loop on the y axis, zeroing one sum per row.

      <<amber>>for<</amber>> (<<teal>>int<</teal>> y = blockIdx.y * blockDim.y + threadIdx.y; y < rows;
           y += blockDim.y * gridDim.y)
          row_sum[y] = <<blue>>0.0f<</blue>>;

  <<dim>>Preview of Experienced tier: the hardware schedules these threads in
  groups of 32 called warps, and the warp is what really executes.<</dim>>
