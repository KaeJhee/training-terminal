#include <hip/hip_runtime.h>
__device__ int flag;
__global__ void ping() { flag = 1; }
void launch() {
  hipLaunchKernelGGL(ping, dim3(1), dim3(64), 0, 0);
  ping<<<1, 64>>>();
}
