#include <hip/hip_runtime.h>
#include <cstdio>
#include <cstdlib>
#define HIP_CHECK(expr)                                                     \
  do {                                                                      \
    hipError_t hip_check_err_ = (expr);                                     \
    if (hip_check_err_ != hipSuccess) {                                     \
      std::fprintf(stderr, "HIP error %s (%s) at %s:%d\n",                  \
                   hipGetErrorString(hip_check_err_),                       \
                   hipGetErrorName(hip_check_err_), __FILE__, __LINE__);    \
      std::exit(EXIT_FAILURE);                                              \
    }                                                                       \
  } while (0)
__global__ void scale(float* x, float a, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) x[i] *= a;
}
int main() {
  const int n = 1 << 20;
  float* d = nullptr;
  HIP_CHECK(hipMalloc(&d, n * sizeof(float)));
  scale<<<(n + 255) / 256, 256>>>(d, 2.0f, n);
  HIP_CHECK(hipGetLastError());
  HIP_CHECK(hipDeviceSynchronize());
  (void)hipPeekAtLastError();
  HIP_CHECK(hipFree(d));
  return 0;
}
