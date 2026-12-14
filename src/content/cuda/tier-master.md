# CUDA · TIER 5 CONCEPTS (MASTER)

  <<dim>>Read this once. The last questions are the building blocks of fast
  ML kernels: reductions, atomics and Tensor Cores.<</dim>>

# WARP SHUFFLES

  A shuffle reads another lane's register directly, with no shared memory.
  <<purple>>__shfl_down_sync<</purple>>(mask, v, d) returns v from lane + d; after steps 16, 8,
  4, 2, 1 lane 0 holds the warp's result. <<purple>>__shfl_xor_sync<</purple>>(mask, v, m) reads
  lane ^ m, a butterfly that leaves the result on every lane.
  <<purple>>__shfl_sync<</purple>>(mask, v, src) broadcasts lane src. The mask, usually
  0xffffffff, names the lanes taking part; each of them must make the call.
  See <<qid:cuda_mas_01>>.

# ATOMICS AND REDUCTIONS

  <<purple>>atomicAdd<</purple>>, <<purple>>atomicMax<</purple>> and friends update one address without a race, but
  updates to one address serialize. Reduce inside the block first, then
  issue one atomic per block.

  A shared-memory tree reduction halves the active threads each step. The
  <<purple>>__syncthreads<</purple>>() goes after each step and <<bold>>outside<</bold>> the if, so every thread
  of the block reaches it.

# TENSOR CORES AND WMMA

  Tensor Cores multiply small matrix tiles in one warp-wide operation. The
  WMMA API (<mma.h>, namespace nvcuda::wmma) describes 16 x 16 x 16 tiles
  as <<bold>>fragments<</bold>>: matrix_a and matrix_b take half elements and a layout,
  the accumulator takes float (or half) and no layout. The steps are
  <<purple>>load_matrix_sync<</purple>>, <<purple>>mma_sync<</purple>>(d, a, b, c) for d = a * b + c, then
  <<purple>>store_matrix_sync<</purple>>. All 32 lanes call each one together.

  <<teal>>__half<</teal>> (<cuda_fp16.h>) is a 2-byte float. Half inputs halve the bytes moved;
  float accumulation keeps long sums accurate.

# ROOFLINE AND PROFILING

  Arithmetic intensity is FLOPs per byte moved. Below the GPU's ridge
  point, peak FLOP/s over peak bandwidth (about 10 for FP32 on an
  A100-class card), a kernel is memory-bound and only fewer bytes help.
  Elementwise kernels sit far below the ridge; large matmuls sit far
  above. Nsight Systems shows the timeline and Nsight Compute dissects one
  kernel; measure before tuning.

---

# EXAMPLE 1

  Warp max with shuffle-down.

      <<amber>>for<</amber>> (<<teal>>int<</teal>> off = <<blue>>16<</blue>>; off > <<blue>>0<</blue>>; off /= <<blue>>2<</blue>>)
          best = <<purple>>fmaxf<</purple>>(best, <<purple>>__shfl_down_sync<</purple>>(<<blue>>0xffffffff<</blue>>, best, off));

  <<dim>>Only lane 0 is guaranteed the true maximum.<</dim>>

# EXAMPLE 2

  One atomic per block: publish the block's peak.

      <<amber>>if<</amber>> (threadIdx.x == <<blue>>0<</blue>>) <<purple>>atomicMax<</purple>>(peak, block_peak);

  <<dim>>atomicMax has int and unsigned overloads, not float.<</dim>>

# EXAMPLE 3

  Shared max-reduction; blockDim.x a power of two.

      <<amber>>for<</amber>> (<<teal>>unsigned int<</teal>> step = blockDim.x / <<blue>>2<</blue>>; step > <<blue>>0<</blue>>; step /= <<blue>>2<</blue>>) {
          <<amber>>if<</amber>> (threadIdx.x < step)
              smax[threadIdx.x] = <<purple>>fmaxf<</purple>>(smax[threadIdx.x], smax[threadIdx.x + step]);
          <<purple>>__syncthreads<</purple>>();
      }

# EXAMPLE 4

  A weight fragment for input B, stored column-major.

      wmma::fragment<wmma::matrix_b, 16, 16, 16, half, wmma::col_major> w_frag;
      wmma::<<purple>>load_matrix_sync<</purple>>(w_frag, w_tile, <<blue>>16<</blue>>);

  <<dim>>16 is the leading dimension: the stride, in elements, from one
  column to the next.<</dim>>

# EXAMPLE 5

  A half-precision accumulator.

      wmma::fragment<wmma::accumulator, 16, 16, 16, half> acc_h;

  <<dim>>Cheaper, but loses precision over long sums.<</dim>>

# EXAMPLE 6

  Write the product into a separate fragment, then store it.

      wmma::<<purple>>mma_sync<</purple>>(next_acc, x_frag, w_frag, prev_acc);
      wmma::<<purple>>store_matrix_sync<</purple>>(out_tile, next_acc, <<blue>>16<</blue>>, wmma::mem_row_major);

  <<dim>>prev_acc is left unchanged.<</dim>>

# EXAMPLE 7

  Bytes moved by a float vector add of n elements.

      <<teal>>double<</teal>> bytes = <<blue>>3.0<</blue>> * n * <<amber>>sizeof<</amber>>(<<teal>>float<</teal>>);   <<dim>>read 2, write 1<</dim>>
      <<teal>>double<</teal>> intensity = n / bytes;             <<dim>>1/12 FLOP per byte<</dim>>

# EXAMPLE 8

  Back from half to float.

      <<teal>>float<</teal>> back = <<purple>>__half2float<</purple>>(w16[j]);

# EXAMPLE 9

  Broadcast lane 31, the last lane of a scan, to the whole warp.

      tail = <<purple>>__shfl_sync<</purple>>(<<blue>>0xffffffff<</blue>>, tail, <<blue>>31<</blue>>);

# EXAMPLE 10

  Warp sum with xor: every lane gets the total.

      <<amber>>for<</amber>> (<<teal>>int<</teal>> off = <<blue>>16<</blue>>; off > <<blue>>0<</blue>>; off /= <<blue>>2<</blue>>)
          total += <<purple>>__shfl_xor_sync<</purple>>(<<blue>>0xffffffff<</blue>>, total, off);

  <<dim>>This closes the track. Where next: cuBLAS and cuDNN for production
  matmuls and convolutions, CUTLASS to build your own Tensor Core kernels
  from templates, and Nsight to measure what you write.<</dim>>
