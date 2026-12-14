#include <hip/hip_runtime.h>
__global__ void k(const int* in, int* out) {
  unsigned m{__ballot(in[threadIdx.x] > 0)};
  out[threadIdx.x] = (int)m;
}
