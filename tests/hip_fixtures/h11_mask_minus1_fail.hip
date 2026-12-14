#include <hip/hip_runtime.h>
__global__ void k(int* out) {
  out[threadIdx.x] = __any_sync(-1, out[threadIdx.x] > 0);
}
