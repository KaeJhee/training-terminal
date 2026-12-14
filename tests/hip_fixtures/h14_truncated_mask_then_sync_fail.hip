#include <hip/hip_runtime.h>
__global__ void k(int* out) {
  unsigned mask = __activemask();
  out[threadIdx.x] = __all_sync(mask, out[threadIdx.x] != 0);
}
