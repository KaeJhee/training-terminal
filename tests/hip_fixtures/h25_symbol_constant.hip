#include <hip/hip_runtime.h>
__constant__ float taps[9];
__device__ int hits;
__global__ void conv(const float* in, float* out, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i >= 4 && i < n - 4) {
    float acc = 0.0f;
    for (int t = 0; t < 9; ++t) acc += taps[t] * in[i + t - 4];
    out[i] = acc;
  }
}
hipError_t upload(const float* h_taps) {
  hipError_t e = hipMemcpyToSymbol(HIP_SYMBOL(taps), h_taps, 9 * sizeof(float));
  if (e != hipSuccess) return e;
  int zero = 0;
  return hipMemcpyToSymbol(hits, &zero, sizeof(int));
}
