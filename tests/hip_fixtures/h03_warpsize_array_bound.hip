#include <hip/hip_runtime.h>
__global__ void k(float* out) {
  __shared__ float partial[warpSize];
  partial[threadIdx.x % 32] = out[threadIdx.x];
  __syncthreads();
  out[threadIdx.x] = partial[0];
}
