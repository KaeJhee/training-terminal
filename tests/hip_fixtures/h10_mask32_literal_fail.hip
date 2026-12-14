#include <hip/hip_runtime.h>
__global__ void k(float* out) {
  float v = out[threadIdx.x];
  v += __shfl_xor_sync(0xffffffff, v, 1);
  out[threadIdx.x] = v;
}
