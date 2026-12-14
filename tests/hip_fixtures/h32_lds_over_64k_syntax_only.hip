#include <hip/hip_runtime.h>
__global__ void too_big(float* out) {
  __shared__ float lds[16384 + 1];
  lds[threadIdx.x] = out[threadIdx.x];
  __syncthreads();
  out[threadIdx.x] = lds[16384 - threadIdx.x];
}
