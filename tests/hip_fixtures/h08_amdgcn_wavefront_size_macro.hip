#include <hip/hip_runtime.h>
__global__ void k(int* out) {
#if defined(__HIP_DEVICE_COMPILE__) && __HIP_DEVICE_COMPILE__
#  if __AMDGCN_WAVEFRONT_SIZE == 64
  out[0] = 64;
#  else
  out[0] = 32;
#  endif
#endif
  out[1] = __builtin_amdgcn_wavefrontsize();
}
