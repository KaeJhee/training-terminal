#include <hip/hip_runtime.h>
#include <cstdio>
int main() {
  int dev = 0, w = 0;
  hipDeviceProp_t prop;
  if (hipGetDeviceProperties(&prop, dev) != hipSuccess) return 1;
  if (hipDeviceGetAttribute(&w, hipDeviceAttributeWarpSize, dev) != hipSuccess) return 1;
  std::printf("%s warpSize=%d attr=%d lds/block=%zu lds/CU=%zu\n", prop.gcnArchName,
              prop.warpSize, w, prop.sharedMemPerBlock, prop.maxSharedMemoryPerMultiProcessor);
  return 0;
}
