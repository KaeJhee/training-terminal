id: hip-name
term: HIP and ROCm
also: HIP, ROCm, toolbox
section: beg.hip
def: HIP is AMD's C++ for GPUs: the C++ you know plus a few new words. ROCm is the toolbox around it, with the compiler and everything else a program needs.
kind: item
example:
  // HIP code: C++ with one new word
  __global__ void say_hello() {}
see: kernel, cpu-gpu

id: cpu-gpu
term: CPU and GPU
also: CPU, GPU, graphics card, processor, chip
section: beg.why-gpu
def: The two chips that a [[hip-name|HIP]] program uses. The CPU has a few very fast workers. The GPU has thousands of slower ones, and together they finish a big pile of small jobs much sooner.
kind: item
example:
  // for the CPU: one worker
  void turn_one(int* cards) {}
  // for the GPU: many workers at once
  __global__ void turn_all(int* cards) {}
see: thread, host-device

id: thread
term: thread
also: threads, worker, workers
section: beg.why-gpu
def: One worker of the GPU. It runs the [[kernel]] once, from start to end. Thousands of threads can do that at the same time.
given:
  __global__ void wave_flag(int* poles) {}
  int* poles = nullptr;
example:
  // a small crew of threads
  wave_flag<<<1, 70>>>(poles);
see: kernel, block, wave

id: same-code
term: one kernel for all threads
also: same job, same code, data-parallel, own piece
section: beg.kernel
def: All threads of a [[launch-read|launch]] run the same function. Only the piece of the data is different: each thread works on its own.
kind: item
example:
  __global__ void warm(int* scarves) {
    // one line, another scarf for each
    scarves[threadIdx.x] += 2;
  }
see: thread, thread-index, kernel

id: kernel
term: kernel
also: kernels, GPU function
section: beg.kernel
def: A function that the GPU runs in many threads at once. It starts with `__global__ void`. It gives nothing back, so it leaves its results in a row.
kind: item
example:
  __global__ void first_song(int* songs) {
    songs[0] = 1;
  }
see: global, launch-read, same-code

id: global
term: __global__
also: global, void, underscores
section: beg.kernel
def: The word that makes a function a kernel. It has two underscores on each side. The word `void` comes right after it, because a kernel gives nothing back.
kind: item
example:
  __global__ void wait_here() {}
see: kernel, task-words

id: data-row
term: row of numbers
also: row, array, place, places, square brackets, [], float, floats
section: beg.rows
def: Numbers that stand side by side, each at a numbered place. The first place is number 0. Square brackets pick one place. A float is a number that can have a decimal point.
given:
  float* rain = nullptr;
example:
  rain[0] = 0.5f;   // the first place
  rain[3] = 7.0f;   // the fourth place
see: pointer

id: pointer
term: pointer
also: float*, int*, star, *, points to
section: beg.pointers
def: A value that says where something is. A [[kernel]] mostly gets one that says where a row of numbers starts. The `*` right after the type makes it a pointer.
kind: item
example:
  // metres points to a row of ints
  __global__ void walk(int* metres) {}
see: data-row, kernel

id: block
term: block
also: blocks, thread block, team
section: beg.blocks
def: A team of threads. You choose its size in the [[launch-read|launch]], with the second number. All blocks of one [[launch-read|launch]] have the same size.
given:
  __global__ void sing(int* drums) {}
  int* drums = nullptr;
example:
  // four teams, 192 threads in each
  sing<<<4, 192>>>(drums);
see: grid, wave, block-size

id: grid
term: grid
also: grids, all blocks
section: beg.blocks
def: All the blocks of one [[launch-read|launch]] together. Blocks times threads in each block is the number of threads in the grid.
given:
  __global__ void mow(int* grass) {}
  int* grass = nullptr;
example:
  int threads = 3 * 256;
  mow<<<3, 256>>>(grass);
see: block, grid-size, launch-read

id: host-device
term: host and device
also: host, device
section: beg.launch
def: The two sides of a HIP program. The host is the CPU, where your normal program runs. The device is the GPU, where the kernels run.
given:
  __global__ void clap(int* hands) {}
  int* hands = nullptr;
example:
  // the host runs this line,
  // the device runs clap
  clap<<<2, 128>>>(hands);
see: cpu-gpu, launch-read

id: launch-read
term: launch
also: launch line, <<<, >>>, start a kernel, triple chevrons
section: beg.launch
def: The line on the host that starts a kernel on the device. Between `<<<` and `>>>` stand two numbers: first the blocks, then the threads in each block.
given:
  __global__ void wash(int* shirts, int n) {}
  int* shirts = nullptr;
  int n = 640;
example:
  // blocks first, then threads
  wash<<<5, 128>>>(shirts, n);
see: block, grid, host-device

id: wave
term: wave
also: waves, wavefront, move in step
section: beg.waves
def: A group of threads inside a block that move in step. The GPU makes the waves, you do not choose their size. The GPU of this track makes waves of 64 threads. Many other AMD GPUs have waves of 32.
example:
  // a block of 448 threads on gfx942
  int waves_here = 448 / 64;
see: block, thread

id: block-index
term: blockIdx
also: blockIdx.x, block number, block index
section: beg.who-am-i
def: Tells a thread which block it is in. `blockIdx.x` counts from 0, so the first block is block 0.
example:
  int team_no = blockIdx.x;
see: thread-index, component, global-index

id: thread-index
term: threadIdx
also: threadIdx.x, thread index, place in the block
section: beg.who-am-i
def: Tells a thread its place in its own block. `threadIdx.x` counts from 0, and every block starts again at 0.
example:
  int my_place = threadIdx.x;
see: block-index, component, global-index

id: block-size
term: blockDim
also: blockDim.x, block size, threads per block
section: beg.who-am-i
def: Tells a thread how big a block is. `blockDim.x` is the number of threads in each block, the second number of the launch.
example:
  int places = blockDim.x;
see: block, grid-size

id: grid-size
term: gridDim
also: gridDim.x, grid size, number of blocks
section: beg.who-am-i
def: Tells a thread how many blocks the grid has. `gridDim.x` is the first number of the launch. It counts blocks, not threads.
example:
  int teams = gridDim.x;
see: grid, block-size

id: component
term: the dot in blockIdx.x
also: component, .x, dot, bundle
section: beg.who-am-i
def: The dot picks one number out of a small bundle. `blockIdx` is a bundle, and `blockIdx.x` is the number called x in it. A single row of data needs only x.
example:
  int block_no = blockIdx.x;
  int block_len = blockDim.x;
see: block-index, thread-index

id: global-index
term: own place in the whole row
also: global index, index, whole row
section: beg.own-place
def: The one place in the row that belongs to a thread. Skip all threads of the blocks before yours, then add your place in your own block.
example:
  int skip = blockIdx.x * blockDim.x;
  int mine = skip + threadIdx.x;
see: block-index, block-size, thread-index

id: task-words
term: task words
also: declare, takes, empty body, named
section: beg.kernel
def: Words that come back in tasks. Declare: write the kernel itself. Takes: what stands between the ( ). Empty body: nothing between { and }. [[launch-read|Launch]]: start the kernel from the [[host-device|host]].
kind: item
example:
  // named zip, takes int* coats,
  // with an empty body
  __global__ void zip(int* coats) {}
see: kernel, launch-read

id: gfx-target
term: gfx942
also: gfx target, MI300X, MI300A, MI325X
section: beg.hip
def: The compiler's name for one kind of GPU. gfx942 stands for the MI300A, MI300X and MI325X. The compiler builds for the kinds that you name.
example:
  // built for gfx942,
  // this kernel runs on an MI300X
see: hip-name, wave

id: compute-unit
term: compute unit
also: compute units, CU
section: beg.waves
def: A part of the GPU that works through the waves of a block. The MI300X has 304 of them, so many blocks run at the same time.
example:
  // one compute unit works on a block
  // until all its waves are done
see: wave, block
