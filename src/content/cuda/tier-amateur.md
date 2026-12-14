# CUDA · TIER 2 CONCEPTS (AMATEUR)

  <<dim>>Read this once. These questions write complete elementwise kernels
  and the host calls that feed them.<</dim>>

# THE BOUNDS CHECK

  The grid is rounded up to whole blocks, so the last block usually has
  spare threads. Without a check they read and write past the end of the
  array. Either wrap the work in <<amber>>if<</amber>> (gid < count) or leave early:

      <<amber>>if<</amber>> (gid >= count) <<amber>>return<</amber>>;   <<dim>>spare threads stop here<</dim>>

# THE HOST SIDE

  Device memory is separate from host memory, so a kernel cannot read a
  host array. Every simple CUDA program has the same five steps.

      <<teal>>size_t<</teal>> bytes = count * <<amber>>sizeof<</amber>>(<<teal>>float<</teal>>);
      <<teal>>float<</teal>>* d_in = <<amber>>nullptr<</amber>>;
      <<purple>>cudaMalloc<</purple>>(&d_in, bytes);                                <<dim>>1 allocate<</dim>>
      <<purple>>cudaMemcpy<</purple>>(d_in, h_in, bytes, cudaMemcpyHostToDevice);   <<dim>>2 copy in<</dim>>
      square_all<<<(count + 255) / 256, 256>>>(d_in, count);   <<dim>>3 launch<</dim>>
      <<purple>>cudaMemcpy<</purple>>(h_in, d_in, bytes, cudaMemcpyDeviceToHost);   <<dim>>4 copy back<</dim>>
      <<purple>>cudaFree<</purple>>(d_in);                                          <<dim>>5 free<</dim>>

  <<purple>>cudaMalloc<</purple>> returns a status, so it hands back the pointer through
  its address: pass <<amber>>&<</amber>>d_in. Sizes are always <<bold>>bytes<</bold>>: elements times
  <<amber>>sizeof<</amber>>. <<purple>>cudaMemcpy<</purple>> takes destination first, then source, then the
  direction, and it waits for earlier kernels before copying.

  <<purple>>cudaMemset<</purple>> fills bytes, not elements, so 0 is the only value that
  is safe for any type. <<purple>>cudaMallocManaged<</purple>> gives <<bold>>unified memory<</bold>>: one
  pointer valid on both sides, with pages migrated on demand.
  Synchronize before the host reads what a kernel wrote.

# CHECKING ERRORS

  Runtime calls return <<teal>>cudaError_t<</teal>>; <<amber>>cudaSuccess<</amber>> means no error. A launch
  returns nothing, so ask <<purple>>cudaGetLastError<</purple>>() right after it.
  See <<qid:cuda_ama_05>>.

      <<teal>>cudaError_t<</teal>> st = <<purple>>cudaGetLastError<</purple>>();
      <<amber>>if<</amber>> (st != cudaSuccess) printf(<<green>>"launch: %s\n"<</green>>, <<purple>>cudaGetErrorString<</purple>>(st));

# ELEMENTWISE ML KERNELS

  Activations are one thread per value. ReLU keeps the larger of the value
  and 0.0f, and <<purple>>fmaxf<</purple>> / <<purple>>fminf<</purple>> are the float versions of max and min. In a
  row-major matrix with cols columns, flat index i sits in row i / cols
  and column i % cols. A bias has one entry per column, so it is
  broadcast with % cols.

  NEXT TIER: <<bold>>shared memory<</bold>> and barriers, so the threads of a block
  can cooperate on a tile instead of each reading global memory alone.

---

# EXAMPLE 1

  Integer subtraction, guarded.

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> vec_sub(<<amber>>const<</amber>> <<teal>>int<</teal>>* p, <<amber>>const<</amber>> <<teal>>int<</teal>>* q, <<teal>>int<</teal>>* diff, <<teal>>int<</teal>> count) {
          <<teal>>int<</teal>> k = blockIdx.x * blockDim.x + threadIdx.x;
          <<amber>>if<</amber>> (k < count) diff[k] = p[k] - q[k];
      }

  <<dim>>const on the inputs documents that the kernel only reads them.<</dim>>

# EXAMPLE 2

  Allocate count ints on the device.

      <<teal>>int<</teal>>* d_ids = <<amber>>nullptr<</amber>>;
      <<purple>>cudaMalloc<</purple>>(&d_ids, count * <<amber>>sizeof<</amber>>(<<teal>>int<</teal>>));

  <<dim>>Pass &d_ids, not d_ids: cudaMalloc writes the device address into it.<</dim>>

# EXAMPLE 3

  Upload the ids, run a kernel on them, download the result.

      <<purple>>cudaMemcpy<</purple>>(d_ids, h_ids, count * <<amber>>sizeof<</amber>>(<<teal>>int<</teal>>), cudaMemcpyHostToDevice);
      remap<<<(count + 127) / 128, 128>>>(d_ids, count);
      <<purple>>cudaMemcpy<</purple>>(h_ids, d_ids, count * <<amber>>sizeof<</amber>>(<<teal>>int<</teal>>), cudaMemcpyDeviceToHost);

  <<dim>>The second copy waits for remap to finish, so no explicit sync.<</dim>>

# EXAMPLE 4

  ReLU6 clamps activations to the range 0 to 6.

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> relu6(<<teal>>float<</teal>>* act, <<teal>>int<</teal>> count) {
          <<teal>>int<</teal>> k = blockIdx.x * blockDim.x + threadIdx.x;
          <<amber>>if<</amber>> (k < count) act[k] = <<purple>>fminf<</purple>>(<<purple>>fmaxf<</purple>>(act[k], <<blue>>0.0f<</blue>>), <<blue>>6.0f<</blue>>);
      }

# EXAMPLE 5

  Scale each row of a matrix by its own gain: / cols picks the row.

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> scale_rows(<<teal>>float<</teal>>* m, <<amber>>const<</amber>> <<teal>>float<</teal>>* gain, <<teal>>int<</teal>> count, <<teal>>int<</teal>> cols) {
          <<teal>>int<</teal>> k = blockIdx.x * blockDim.x + threadIdx.x;
          <<amber>>if<</amber>> (k >= count) <<amber>>return<</amber>>;
          m[k] *= gain[k / cols];
      }

  <<dim>>Preview of Intermediate tier: every thread of a row reads the same
  gain[k / cols] from global memory. Neighbouring threads re-read the same
  data; shared memory lets a block load it once.<</dim>>
