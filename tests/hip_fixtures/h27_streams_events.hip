#include <hip/hip_runtime.h>
__global__ void touch(float* p, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) p[i] = 1.0f;
}
hipError_t timed(float* d, const float* h_src, int n, float* ms) {
  hipStream_t s;
  hipEvent_t t0, t1;
  hipError_t e;
  if ((e = hipStreamCreateWithFlags(&s, hipStreamNonBlocking)) != hipSuccess) return e;
  if ((e = hipEventCreate(&t0)) != hipSuccess) return e;
  if ((e = hipEventCreate(&t1)) != hipSuccess) return e;
  if ((e = hipEventRecord(t0, s)) != hipSuccess) return e;
  if ((e = hipMemcpyAsync(d, h_src, n * sizeof(float), hipMemcpyHostToDevice, s)) != hipSuccess) return e;
  hipLaunchKernelGGL(touch, dim3((n + 255) / 256), dim3(256), 0, s, d, n);
  if ((e = hipEventRecord(t1, s)) != hipSuccess) return e;
  if ((e = hipEventSynchronize(t1)) != hipSuccess) return e;
  if ((e = hipEventElapsedTime(ms, t0, t1)) != hipSuccess) return e;
  (void)hipEventDestroy(t0);
  (void)hipEventDestroy(t1);
  return hipStreamDestroy(s);
}
