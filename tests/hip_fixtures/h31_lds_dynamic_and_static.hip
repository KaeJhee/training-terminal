#include <hip/hip_runtime.h>
__global__ void tile_sum(const float* in, float* out, int n) {
  extern __shared__ float dyn[];
  __shared__ float fixed[256];
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  dyn[threadIdx.x] = i < n ? in[i] : 0.0f;
  fixed[threadIdx.x] = dyn[threadIdx.x];
  __syncthreads();
  for (int s = blockDim.x / 2; s > 0; s >>= 1) {
    if (threadIdx.x < s) fixed[threadIdx.x] += fixed[threadIdx.x + s];
    __syncthreads();
  }
  if (threadIdx.x == 0) out[blockIdx.x] = fixed[0];
}
void launch(const float* in, float* out, int n) {
  hipLaunchKernelGGL(tile_sum, dim3((n + 255) / 256), dim3(256), 256 * sizeof(float), 0, in, out, n);
}
