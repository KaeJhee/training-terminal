id: kernel-parameter
term: kernel parameter
also: parameter, parameters, kernel argument, arguments
section: intro.first-kernel
def: What a kernel gets between its round brackets. Each thread has its own copy of it. A copied pointer still leads to the same row.
kind: item
example:
  __global__ void add_fee(
      int* coins, int fee) {
    coins[threadIdx.x] += fee;
  }
see: kernel, pointer, launch-read

id: grid-size
term: gridDim
also: gridDim.x, grid size, number of blocks
section: intro.first-kernel
def: Says how many blocks the grid has. `gridDim.x` is the same number for every thread of the launch.
example:
  int teams = gridDim.x;
  int all = teams * blockDim.x;
see: grid, block-size, block-index

id: no-order
term: no fixed order
also: order of threads, order of blocks, thread order
section: intro.first-kernel
def: CUDA does not promise which thread or which block runs first. A kernel should give the same result in every order.
kind: item
example:
  // fine in any order: own slot only
  __global__ void count_up(int* c) {
    c[threadIdx.x] += 1;
  }
see: thread, block, global-index

id: async-launch
term: asynchronous
also: async, asynchronous launch, does not wait
section: intro.launching
def: An asynchronous call starts some work and does not wait for its end. A launch works that way: the host goes on with its next line.
given:
  __global__ void sort_mail(int* mail) {}
  int* mail = nullptr;
example:
  sort_mail<<<4, 64>>>(mail);
  int tea = 1;   // the hall may still be busy
see: launch-read, device-sync

id: device-sync
term: cudaDeviceSynchronize
also: device synchronize, wait for the GPU, cudaDeviceSynchronize()
section: intro.launching
def: The host stops at this call until the GPU has finished all the work it was given. The call hands back a status.
given:
  __global__ void sort_mail(int* mail) {}
  int* mail = nullptr;
example:
  sort_mail<<<4, 64>>>(mail);
  cudaDeviceSynchronize();
see: async-launch, error-status

id: error-status
term: status
also: cudaError_t, cudaSuccess, error code, cudaGetErrorString
section: intro.launching
def: The value that most CUDA calls hand back to say how it went. Its type is `cudaError_t`. If it is `cudaSuccess`, no error was found. `cudaGetErrorString` puts it into words.
example:
  cudaError_t state =
      cudaDeviceSynchronize();
  bool fine = state == cudaSuccess;
see: device-sync, silent-failure

id: device-function
term: device function
also: device functions, helper, helpers, host and device function
section: intro.helpers
def: A function with `__device__` in front. GPU code calls it like an ordinary function. With `__host__` beside it, the compiler builds a version for the CPU too.
kind: item
example:
  __device__ int twice(int n) {
    return 2 * n;
  }
see: kernel, host-device

id: ceiling-division
term: ceiling division
also: round up, rounding up, ceil
section: intro.rounding-up
def: Dividing whole numbers and rounding up. Add one less than the number you divide by, then divide. So 10 letters and teams of 4 make 3 teams.
example:
  int teams = (10 + 3) / 4;   // 3
  int exact = (12 + 3) / 4;   // 3
see: grid-size, block-size

id: dim3
term: dim3
also: dimensions, 3D size
section: intro.sizes
def: A type that holds three sizes: x, y and z. What you leave out at the end is 1. It says how big a grid or a block is.
example:
  dim3 line(256);
  dim3 square(8, 8);
  int side = square.y;   // 8
see: grid, block, block-limit

id: block-limit
term: largest block
also: block limit, 1024 threads, maximum block size
section: intro.sizes
def: On the GPUs this book is about, a block has at most 1024 threads: x times y times z. The z alone may not go above 64.
example:
  dim3 full(32, 32);
  int all = full.x * full.y;   // 1024
see: dim3, block-size

id: two-dim-index
term: position in two directions
also: 2D index, blockIdx.y, threadIdx.y, blockDim.y
section: intro.two-ways
def: The column x and the row y that belong to a thread. You work out each one like a place in a row: once with the x numbers, and once with the y numbers.
example:
  int top = blockIdx.y * blockDim.y;
  int y = top + threadIdx.y;
see: global-index, component, row-after-row

id: row-after-row
term: row after row
also: row-major, y * w + x, width, slot / w, slot % w
section: intro.two-ways
def: The way a sheet lies in memory: all of row 0, then all of row 1, and so on. For row y and column x, skip y full rows and go x further. Back: `slot / w` is the row, `slot % w` the column.
example:
  int w = 8;
  int x = 5, y = 1;
  int slot = y * w + x;   // 13
see: two-dim-index, data-row
