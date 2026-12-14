#include <hip/hip_runtime.h>
void alloc(float** p) { (void)cudaMalloc((void**)p, 64); }
