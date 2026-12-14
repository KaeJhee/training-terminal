#include <hip/hip_runtime.h>
__global__ void k(int* out) {
  out[threadIdx.x] = 1;
  __syncwarp(0xffffffffu);
}
