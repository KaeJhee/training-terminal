#include <hip/hip_runtime.h>
__global__ void k(int* p) { p[0] = 1; }
hipError_t launch(int* p) {
  hipError_t e = hipLaunchKernelGGL(k, dim3(1), dim3(64), 0, 0, p);
  return e;
}
