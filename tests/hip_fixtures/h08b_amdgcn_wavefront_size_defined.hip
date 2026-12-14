#include <hip/hip_runtime.h>
#if defined(__HIP_DEVICE_COMPILE__) && __HIP_DEVICE_COMPILE__
#  ifndef __AMDGCN_WAVEFRONT_SIZE
#    error "__AMDGCN_WAVEFRONT_SIZE is not defined in the device pass"
#  elif __AMDGCN_WAVEFRONT_SIZE != 64
#    error "__AMDGCN_WAVEFRONT_SIZE is not 64 on gfx942"
#  endif
#endif
__global__ void k(int* out) { out[0] = 1; }
