#include <hip/hip_runtime.h>
__global__ void k(int* out) {
  int lane = __lane_id();
  int first = __builtin_amdgcn_readfirstlane(out[threadIdx.x]);
  int wave = __builtin_amdgcn_wavefrontsize();
  unsigned long long b = __builtin_amdgcn_ballot_w64(lane & 1);
  out[threadIdx.x] = first + wave + (int)(b >> 32) + __popcll(b);
}
