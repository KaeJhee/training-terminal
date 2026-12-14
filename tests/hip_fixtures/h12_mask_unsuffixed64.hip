#include <hip/hip_runtime.h>
__global__ void k(int* out) {
  unsigned long long b = __ballot_sync(0xffffffffffffffff, out[threadIdx.x] > 0);
  out[threadIdx.x] = (int)(b & 1ull);
}
