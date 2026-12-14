#include <hip/hip_runtime.h>
__device__ int append_index(int* counter) {
  unsigned long long active = __activemask();
  int leader = __ffsll((long long)active) - 1;
  int rank = __popcll(active & __lanemask_lt());
  int base = 0;
  if (rank == 0) base = atomicAdd(counter, __popcll(active));
  base = __shfl(base, leader);
  return base + rank;
}
__global__ void compact(const int* in, int* out, int* counter, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n && in[i] > 0) out[append_index(counter)] = in[i];
}
