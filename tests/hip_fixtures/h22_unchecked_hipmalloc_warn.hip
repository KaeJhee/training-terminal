#include <hip/hip_runtime.h>
void alloc(float** p, size_t n) {
  hipMalloc(p, n * sizeof(float));
  hipGetLastError();
}
