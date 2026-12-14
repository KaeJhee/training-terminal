// Seed 3: wavefront reduction with __shfl_down_sync and a 64-bit mask.
#include <hip/hip_runtime.h>

__device__ float wave_sum(float v) {
  const unsigned long long mask = 0xffffffffffffffffull;
  for (int off = warpSize / 2; off > 0; off >>= 1)
    v += __shfl_down_sync(mask, v, off);
  return v;
}

__global__ void reduce(const float* in, float* out, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  float v = i < n ? in[i] : 0.0f;
  v = wave_sum(v);
  if ((threadIdx.x % warpSize) == 0) atomicAdd(out, v);
}
