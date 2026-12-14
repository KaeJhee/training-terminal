#include <hip/hip_runtime.h>
#include <hip/hip_cooperative_groups.h>
namespace cg = cooperative_groups;
__global__ void __launch_bounds__(256) red(const float* in, float* out) {
  cg::thread_block block = cg::this_thread_block();
  cg::thread_block_tile<64> wave = cg::tiled_partition<64>(block);
  float v = in[block.group_index().x * 256 + block.thread_rank()];
  for (int off = wave.size() / 2; off > 0; off >>= 1) v += wave.shfl_down(v, off);
  block.sync();
  if (wave.thread_rank() == 0) atomicAdd(out, v);
}
