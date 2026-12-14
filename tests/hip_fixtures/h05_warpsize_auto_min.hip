#include <hip/hip_runtime.h>
__global__ void k(int* out) {
  auto w = warpSize;
  int a = w;
  int b = min(int(warpSize), 32);
  out[threadIdx.x] = a + b;
}
