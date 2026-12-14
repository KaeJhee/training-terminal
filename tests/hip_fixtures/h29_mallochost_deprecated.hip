#include <hip/hip_runtime.h>
hipError_t old_pinned(void** p) { return hipMallocHost(p, 1024); }
