#include <hip/hip_runtime.h>
hipError_t pinned(int n) {
  float* h = nullptr;
  float* d = nullptr;
  hipError_t e = hipHostMalloc(&h, n * sizeof(float), hipHostMallocDefault);
  if (e != hipSuccess) return e;
  e = hipMalloc(&d, n * sizeof(float));
  if (e != hipSuccess) return e;
  e = hipMemcpy(d, h, n * sizeof(float), hipMemcpyHostToDevice);
  (void)hipFree(d);
  (void)hipHostFree(h);
  return e;
}
