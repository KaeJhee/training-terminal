#include <hip/hip_runtime.h>
__global__ void k(int* out) {
  __syncwarp();
  __syncwarp(__activemask());
  out[threadIdx.x] = 1;
}
