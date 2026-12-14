#include <hip/hip_runtime.h>
__global__ void k(const int* in, int* out) {
  unsigned m = __ballot(in[threadIdx.x] > 0);
  int bad_count = __popc(__ballot(in[threadIdx.x] > 0));
  int good_count = __popcll(__ballot(in[threadIdx.x] > 0));
  out[threadIdx.x] = (int)m + bad_count + good_count;
}
