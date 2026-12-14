#include <hip/hip_runtime.h>
__global__ void vadd(const float* a, const float* b, float* c, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) c[i] = a[i] + b[i];
}
void launch(const float* a, const float* b, float* c, int n, hipStream_t s) {
  dim3 block(256), grid((n + 255) / 256);
  hipLaunchKernelGGL(vadd, grid, block, 0, s, a, b, c, n);
  vadd<<<grid, block, 0, s>>>(a, b, c, n);
}
