// Seed 5: checks hipError_t from hipMalloc / hipMemcpy.
#include <hip/hip_runtime.h>
#include <cstdio>
#include <cstdlib>

#define HIP_CHECK(expr)                                                   \
  do {                                                                    \
    hipError_t err_ = (expr);                                             \
    if (err_ != hipSuccess) {                                             \
      std::fprintf(stderr, "%s failed: %s\n", #expr,                     \
                   hipGetErrorString(err_));                              \
      std::exit(1);                                                       \
    }                                                                     \
  } while (0)

__global__ void scale(float* p, float s, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) p[i] *= s;
}

int main() {
  const int n = 1024;
  float host[n] = {};
  float* dev = nullptr;
  HIP_CHECK(hipMalloc(&dev, n * sizeof(float)));
  HIP_CHECK(hipMemcpy(dev, host, n * sizeof(float), hipMemcpyHostToDevice));
  hipLaunchKernelGGL(scale, dim3(n / 256), dim3(256), 0, 0, dev, 2.0f, n);
  HIP_CHECK(hipGetLastError());
  HIP_CHECK(hipMemcpy(host, dev, n * sizeof(float), hipMemcpyDeviceToHost));
  HIP_CHECK(hipFree(dev));
  return 0;
}
