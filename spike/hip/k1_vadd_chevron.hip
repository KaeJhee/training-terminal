// Seed 1: vector add launched with <<<grid, block>>>.
#include <hip/hip_runtime.h>

__global__ void vadd(const float* a, const float* b, float* c, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) c[i] = a[i] + b[i];
}

void launch(const float* a, const float* b, float* c, int n) {
  dim3 block(256);
  dim3 grid((n + block.x - 1) / block.x);
  vadd<<<grid, block>>>(a, b, c, n);
}
