#include <hip/hip_runtime.h>
#include <cstdint>
__global__ void k(float* out) {
  float v = out[threadIdx.x];
  unsigned long long full = __activemask();
  v += __shfl_down_sync(full, v, 16);
  v += __shfl_down_sync(~0ull, v, 8);
  v += __shfl_xor_sync(UINT64_MAX, v, 4);
  v += __shfl_sync(uint64_t{0xffffffffffffffff}, v, 0);
  v += __shfl_up_sync(0xffffffffffffffffull, v, 1);
  out[threadIdx.x] = v;
}
