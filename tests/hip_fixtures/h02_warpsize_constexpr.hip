#include <hip/hip_runtime.h>
__global__ void k(float* out) {
  constexpr int W = warpSize;
  out[threadIdx.x] = W;
}
