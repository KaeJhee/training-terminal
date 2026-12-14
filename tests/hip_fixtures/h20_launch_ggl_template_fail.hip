#include <hip/hip_runtime.h>
template <typename T, int N> __global__ void fill(T* p) { p[threadIdx.x] = T(N); }
void launch(float* p) {
  hipLaunchKernelGGL(fill<float, 4>, dim3(1), dim3(64), 0, 0, p);
}
