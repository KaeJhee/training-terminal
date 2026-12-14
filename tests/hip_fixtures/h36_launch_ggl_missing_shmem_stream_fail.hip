#include <hip/hip_runtime.h>
__global__ void k(int* p) { p[threadIdx.x] = 1; }
void launch(int* p) {
  hipLaunchKernelGGL(k, dim3(1), dim3(64), p);
}
