#include <hip/hip_runtime.h>
#if !defined(__HIP_PLATFORM_AMD__)
#error "no __HIP_PLATFORM_AMD__"
#endif
#if defined(__HIP_DEVICE_COMPILE__) && __HIP_DEVICE_COMPILE__
#  if !defined(__GFX9__)
#    error "device pass without __GFX9__"
#  endif
#  if !defined(__gfx942__)
#    error "device pass without __gfx942__"
#  endif
#endif
__global__ void k(int* out) { out[0] = 1; }
