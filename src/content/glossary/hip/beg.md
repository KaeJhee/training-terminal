id: hip-name
term: HIP and ROCm
also: HIP, ROCm, AMD, toolbox
section: hip_beg_r1
def: HIP is AMD's C++ for GPUs: the C++ you know plus a few new words. ROCm is the toolbox around it, with the compiler and everything else a program needs.
kind: item
example:
  // HIP code: C++ with one new word
  __global__ void say_hello() {}
see: kernel, cpu-gpu

id: cpu-gpu
term: CPU and GPU
also: CPU, GPU, graphics card, processor, chip
section: hip_beg_r1
def: The two chips that a HIP program uses. The CPU has a few very fast workers. The GPU has thousands of slower ones, and together they finish a big pile of small jobs much sooner.
kind: item
example:
  // for the CPU: one worker, one car
  void check_one(int* tires) {}
  // for the GPU: many workers at once
  __global__ void check_all(int* tires) {}
see: thread, host-device

id: thread
term: thread
also: threads, worker, workers
section: hip_beg_r1
def: One worker of the GPU. It runs the kernel once, from start to end. Thousands of threads can do that at the same time.
given:
  __global__ void vote(int* box) {}
  int* box = nullptr;
example:
  // a small crew of threads runs vote
  vote<<<1, 70>>>(box);
see: kernel, block, wave

id: same-code
term: one kernel for all threads
also: same job, same code, data-parallel, own piece
section: hip_beg_r1
def: All threads of a launch run the same function. Only the piece of the data is different: each thread works on its own.
kind: item
example:
  __global__ void raise(int* wages) {
    // one line, another wage for each thread
    wages[threadIdx.x] += 2;
  }
see: thread, thread-index, kernel

id: kernel
term: kernel
also: kernels, GPU function
section: hip_beg_r1
def: A function that the GPU runs in many threads at once. It starts with `__global__ void`. It gives nothing back, so it leaves its results in a row.
kind: item
example:
  __global__ void open_first(int* gates) {
    gates[0] = 1;
  }
see: global, launch-read, same-code

id: global
term: __global__
also: global, void, underscores
section: hip_beg_r1
def: The word that makes a function a kernel. It has two underscores on each side. The word `void` comes right after it, because a kernel gives nothing back.
kind: item
example:
  __global__ void wait_here() {}
see: kernel, task-words

id: data-row
term: row of numbers
also: row, array, place, places, square brackets, [], float, floats
section: hip_beg_r2
def: Numbers that stand side by side, each at a numbered place. The first place is number 0. Square brackets pick one place. A float is a number that can have a decimal point.
given:
  float* rain = nullptr;
example:
  rain[0] = 0.5f;   // the first place
  rain[3] = 7.0f;   // the fourth place
see: pointer

id: pointer
term: pointer
also: float*, int*, star, *, points to, address
section: hip_beg_r2
def: A value that says where something is. A kernel mostly gets one that says where a row of numbers starts. The `*` right after the type makes it a pointer.
kind: item
example:
  // miles points to a row of ints
  __global__ void drive(int* miles) {}
see: data-row, kernel

id: block
term: block
also: blocks, thread block, team
section: hip_beg_r3
def: A team of threads. You choose its size in the launch, with the second number. All blocks of one launch have the same size.
given:
  __global__ void paint(int* walls) {}
  int* walls = nullptr;
example:
  // four teams, 192 threads in each
  paint<<<4, 192>>>(walls);
see: grid, wave, block-size

id: grid
term: grid
also: grids, all blocks
section: hip_beg_r3
def: All the blocks of one launch together. Blocks times threads in each block is the number of threads in the grid.
given:
  __global__ void mow(int* lawns) {}
  int* lawns = nullptr;
example:
  int threads = 3 * 256;
  mow<<<3, 256>>>(lawns);
see: block, grid-size, launch-read

id: host-device
term: host and device
also: host, device
section: hip_beg_r3
def: The two sides of a HIP program. The host is the CPU, where your normal program runs. The device is the GPU, where the kernels run.
given:
  __global__ void bake(int* loaves) {}
  int* loaves = nullptr;
example:
  // the host runs this line,
  // the device runs bake
  bake<<<2, 128>>>(loaves);
see: cpu-gpu, launch-read

id: launch-read
term: launch
also: launch line, <<<, >>>, start a kernel, triple chevrons
section: hip_beg_r3
def: The line on the host that starts a kernel on the device. Between `<<<` and `>>>` stand two numbers: first the blocks, then the threads in each block.
given:
  __global__ void iron(int* shirts, int n) {}
  int* shirts = nullptr;
  int n = 640;
example:
  // name<<<blocks, threads>>>(what it gets);
  iron<<<5, 128>>>(shirts, n);
see: block, grid, host-device

id: wave
term: wave
also: waves, wavefront, move in step, 64 threads
section: hip_beg_r3
def: A group of threads inside a block that move in step. The GPU makes the waves, you do not choose their size. On the GPU of this track a wave has 64 threads. Some other AMD GPUs have waves of 32.
example:
  // on the GPU of this track:
  int wave_size = 64;
  int waves_here = blockDim.x / wave_size;
see: block, thread

id: block-index
term: blockIdx
also: blockIdx.x, block number, block index
section: hip_beg_r4
def: Tells a thread which block it is in. `blockIdx.x` counts from 0, so the first block is block 0.
example:
  int team_no = blockIdx.x;
see: thread-index, component, global-index

id: thread-index
term: threadIdx
also: threadIdx.x, thread index, place in the block
section: hip_beg_r4
def: Tells a thread its place in its own block. `threadIdx.x` counts from 0, and every block starts again at 0.
example:
  int seat_no = threadIdx.x;
see: block-index, component, global-index

id: block-size
term: blockDim
also: blockDim.x, block size, threads per block
section: hip_beg_r4
def: Tells a thread how big a block is. `blockDim.x` is the number of threads in each block, the second number of the launch.
example:
  int seats = blockDim.x;
see: block, grid-size

id: grid-size
term: gridDim
also: gridDim.x, grid size, number of blocks
section: hip_beg_r4
def: Tells a thread how many blocks the grid has. `gridDim.x` is the first number of the launch. It counts blocks, not threads.
example:
  int teams = gridDim.x;
see: grid, block-size

id: component
term: the dot in blockIdx.x
also: component, .x, dot, bundle
section: hip_beg_r4
def: The dot picks one number out of a small bundle. `blockIdx` is a bundle, and `blockIdx.x` is the number called x in it. A single row of data needs only x.
example:
  int block_no = blockIdx.x;
  int block_len = blockDim.x;
see: block-index, thread-index

id: global-index
term: own place in the whole row
also: global index, index, whole row
section: hip_beg_r4
def: The one place in the row that belongs to a thread. Skip all threads of the blocks before yours, then add your place in your own block.
example:
  int before_me = blockIdx.x * blockDim.x;
  int my_spot = before_me + threadIdx.x;
see: block-index, block-size, thread-index

id: task-words
term: task words
also: declare, takes, empty body, named
section: hip_beg_r4
def: Words that come back in tasks. Declare: write the kernel itself. Takes: what stands between the ( ). Empty body: nothing between { and }. Launch: start the kernel from the host.
kind: item
example:
  // a kernel named zip that takes int* bags,
  // with an empty body
  __global__ void zip(int* bags) {}
see: kernel, launch-read
