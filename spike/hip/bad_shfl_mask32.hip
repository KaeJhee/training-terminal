// Known-bad: 32-bit mask to __shfl_down_sync. Must FAIL to compile.
#include <hip/hip_runtime.h>

__global__ void reduce_bad(float* out) {
  float v = out[threadIdx.x];
  v += __shfl_down_sync(0xffffffff, v, 16);
  out[threadIdx.x] = v;
}
