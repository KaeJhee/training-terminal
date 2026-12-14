#include <hip/hip_runtime.h>
__global__ void stats(const float* x, float* sum, double* dsum, float* mx,
                      unsigned long long* cnt, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) {
    atomicAdd(sum, x[i]);
    atomicAdd(dsum, (double)x[i]);
    atomicMax(mx, x[i]);
    atomicAdd(cnt, 1ull);
    atomicAdd_system(sum, 0.0f);
  }
}
