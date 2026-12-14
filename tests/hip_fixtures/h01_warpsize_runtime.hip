#include <hip/hip_runtime.h>
__global__ void warp_sum(const float* in, float* out) {
  float v = in[blockIdx.x * blockDim.x + threadIdx.x];
  for (int off = warpSize / 2; off > 0; off >>= 1)
    v += __shfl_down(v, off);
  int lane = threadIdx.x % warpSize;
  if (lane == 0) out[(blockIdx.x * blockDim.x + threadIdx.x) / warpSize] = v;
}
