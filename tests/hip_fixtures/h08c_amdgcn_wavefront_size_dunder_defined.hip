#include <hip/hip_runtime.h>
#if defined(__HIP_DEVICE_COMPILE__) && __HIP_DEVICE_COMPILE__
#  ifndef __AMDGCN_WAVEFRONT_SIZE__
#    error "__AMDGCN_WAVEFRONT_SIZE__ is not defined in the device pass"
#  endif
#endif
__global__ void k(int* out) { out[0] = 1; }
