#include <hip/hip_runtime.h>
__global__ void inc(int* x, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) x[i] += 1;
}
hipError_t run(int n) {
  int* x = nullptr;
  hipError_t e = hipMallocManaged(&x, n * sizeof(int));
  if (e != hipSuccess) return e;
  for (int i = 0; i < n; ++i) x[i] = i;
  e = hipMemPrefetchAsync(x, n * sizeof(int), 0, 0);
  if (e != hipSuccess) return e;
  inc<<<(n + 255) / 256, 256>>>(x, n);
  e = hipDeviceSynchronize();
  (void)hipFree(x);
  return e;
}
