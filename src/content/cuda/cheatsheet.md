# CUDA CHEATSHEET

  <<dim>>A working reference for the whole specialization. Baseline: Ampere-era
  (sm_80), CUDA 12 runtime API; no Hopper/Blackwell features. No GPU runs
  in this page: answers are graded on their structure.<</dim>>

# GRID, BLOCKS, THREADS

  A launch creates a <<bold>>grid<</bold>> of blocks; each block is a group of threads.

      gridDim.x = 3 blocks
      blockDim.x = 4 threads per block

            blk 0   blk 1   blk 2
          +-------+-------+-------+
      thr |0 1 2 3|0 1 2 3|0 1 2 3|
          +-------+-------+-------+
      gid    0..3    4..7   8..11

      blk: blockIdx.x  thr: threadIdx.x
      blk 1, thr 2: gid = 1 * 4 + 2 = 6

# EXECUTION SPACES

      __global__            device  launched from host  kernel, returns void
      __device__            device  device code         helper
      __host__              host    host code           the default
      __host__ __device__   both    both                one body, two builds

# LAUNCH AND INDEXING

  grid and block are ints or <<teal>>dim3<</teal>> (omitted components are 1). The
  optional third and fourth slots are dynamic shared bytes and a stream.

      k<<<grid, block>>>(args);
      k<<<grid, block, smem_bytes, stream>>>(args);
      <<teal>>int<</teal>> gid = blockIdx.x * blockDim.x + threadIdx.x;   <<dim>>1-D<</dim>>
      <<teal>>int<</teal>> r = blockIdx.y * blockDim.y + threadIdx.y;     <<dim>>2-D: y is the row<</dim>>
      <<teal>>int<</teal>> step = blockDim.x * gridDim.x;                 <<dim>>grid-stride step<</dim>>
      <<teal>>int<</teal>> nblk = (len + tpb - <<blue>>1<</blue>>) / tpb;                  <<dim>>ceil-div<</dim>>

  At most 1024 threads per block; warps are 32 threads.

# MEMORY SPACES

      global     cudaMalloc      every thread, plus host copies   large, slowest
      shared     __shared__      one block                        on-chip, 48 KB default
      constant   __constant__    every thread, read-only          64 KB, cached
      registers  local vars      one thread                       fastest

# RUNTIME API

  Sizes are bytes. Copies take destination, source, bytes, direction.

      <<purple>>cudaMalloc<</purple>>(&d_buf, bytes);
      <<purple>>cudaMemcpy<</purple>>(d_buf, h_buf, bytes, cudaMemcpyHostToDevice);
      <<purple>>cudaMemset<</purple>>(d_buf, <<blue>>0<</blue>>, bytes);        <<dim>>byte value<</dim>>
      <<purple>>cudaMemcpy<</purple>>(h_buf, d_buf, bytes, cudaMemcpyDeviceToHost);
      <<purple>>cudaFree<</purple>>(d_buf);
      <<purple>>cudaMallocManaged<</purple>>(&u_buf, bytes);   <<dim>>one pointer, both sides<</dim>>
      <<purple>>cudaMallocHost<</purple>>(&p_buf, bytes);      <<dim>>pinned; cudaFreeHost<</dim>>

# COOPERATION INSIDE A BLOCK AND A WARP

  Shared memory is visible to one block; a barrier makes writes visible
  before reads. A warp is 32 consecutive threads; shuffles pass registers
  between its lanes.

      <<amber>>__shared__<</amber>> <<teal>>float<</teal>> sbuf[<<blue>>256<</blue>>];                <<dim>>static size, per block<</dim>>
      <<amber>>extern<</amber>> <<amber>>__shared__<</amber>> <<teal>>float<</teal>> dyn[];             <<dim>>size from the third launch slot<</dim>>
      <<purple>>__syncthreads<</purple>>();                           <<dim>>every thread of the block must reach it<</dim>>
      <<purple>>atomicAdd<</purple>>(&hits[bin], <<blue>>1<</blue>>);                  <<dim>>race-free read-modify-write<</dim>>
      v += <<purple>>__shfl_down_sync<</purple>>(<<blue>>0xffffffff<</blue>>, v, d);   <<dim>>v from lane + d<</dim>>

# STREAMS AND EVENTS

  A stream is an in-order queue; separate streams may overlap. Async
  copies want pinned host memory; with ordinary memory the host may
  have to wait. Events time work in stream order.

      <<teal>>cudaStream_t<</teal>> st;
      <<purple>>cudaStreamCreate<</purple>>(&st);
      <<purple>>cudaMemcpyAsync<</purple>>(d_buf, p_buf, bytes, cudaMemcpyHostToDevice, st);
      <<purple>>cudaEventRecord<</purple>>(ev_a, st);
      k<<<grid, block, 0, st>>>(args);
      <<purple>>cudaEventRecord<</purple>>(ev_b, st);
      <<purple>>cudaEventSynchronize<</purple>>(ev_b);
      <<purple>>cudaEventElapsedTime<</purple>>(&taken_ms, ev_a, ev_b);   <<dim>>milliseconds<</dim>>

# ERROR CHECKING

  Runtime calls return <<teal>>cudaError_t<</teal>>. A launch returns nothing:
  <<purple>>cudaGetLastError<</purple>> reports a bad launch, and faults inside the kernel
  surface at the next synchronizing call. Wrap calls in one macro.
  See <<qid:cuda_ama_05>>.

      #define CUDA_CHECK(call) do {                                   \
          cudaError_t rc_ = (call);                                   \
          if (rc_ != cudaSuccess) {                                   \
              fprintf(stderr, "%s:%d %s\n", __FILE__, __LINE__,       \
                      cudaGetErrorString(rc_));                       \
              exit(1);                                                \
          }                                                           \
      } while (0)
      CUDA_CHECK(cudaGetLastError());        <<dim>>after a launch<</dim>>
      CUDA_CHECK(cudaDeviceSynchronize());   <<dim>>execution faults<</dim>>
