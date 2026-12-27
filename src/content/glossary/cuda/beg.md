id: cpu-gpu
term: CPU and GPU
also: CPU, GPU, graphics card, processor
section: beg.why-gpu
def: The two chips that a CUDA program uses. The CPU has a few very fast workers. The GPU has thousands of slower ones, so it is better at a job that splits into many small pieces.
kind: item
example:
  // one worker does all the cars, one by one
  void on_the_cpu(int* cars, int n) {}
  // each worker takes a car of its own
  __global__ void on_the_gpu(int* cars) {}
see: thread, host-device

id: thread
term: thread
also: threads, worker, workers
section: beg.why-gpu
def: One worker on the GPU. It does the whole job once, from start to end, and thousands of threads can do that at the same time.
given:
  __global__ void wash(int* cars) {}
  int* cars = nullptr;
example:
  // a hundred threads run wash
  wash<<<1, 100>>>(cars);
see: kernel, block, same-code

id: same-code
term: same job for all
also: job card, data-parallel, one kernel for many threads
section: beg.why-gpu
def: Every thread of a launch runs the same code. What differs is the piece of the data that it works on. That suits a job in which no piece has to wait for another.
kind: item
example:
  __global__ void brighten(int* dots) {
    // one block, and a dot for each thread
    dots[threadIdx.x] += 10;
  }
see: thread, thread-index, kernel

id: data-row
term: row of numbers
also: row, array, places, square brackets, [], float, floats
section: beg.rows
def: Many numbers side by side, each with a numbered place. The first place is number 0. Square brackets after the name pick one place.
given:
  float* oil = nullptr;
example:
  oil[0] = 2.5f;   // the first place
  oil[1] = 4.0f;   // the second place
see: pointer

id: pointer
term: pointer
also: float*, int*, star, *, address
section: beg.pointers
def: A value that says where something is. In CUDA it mostly says where a row of numbers starts. The `*` stands right after the type of the numbers.
kind: item
example:
  // wheels says where a row of ints starts
  __global__ void spin(int* wheels) {}
see: data-row, kernel

id: kernel
term: kernel
also: kernels, GPU function
section: beg.kernel
def: A function that the GPU runs in many threads at once. It is marked with `__global__` and gives nothing back, so it leaves its results in a row.
kind: item
example:
  __global__ void clear_first(int* bays) {
    bays[0] = 0;
  }
see: global, launch-read, thread

id: global
term: __global__
also: global, void
section: beg.kernel
def: The word in front of a kernel. It has two underscores on each side. After it comes `void`, because a kernel gives nothing back.
kind: item
example:
  __global__ void idle() {}
see: kernel, task-words

id: block
term: block
also: blocks, thread block, team
section: beg.blocks
def: A team of threads. All blocks of one launch have the same size, and that size is the second number of the launch.
given:
  __global__ void wax(int* cars) {}
  int* cars = nullptr;
example:
  // two teams, 64 threads in each
  wax<<<2, 64>>>(cars);
see: grid, block-size, block-index

id: grid
term: grid
also: grids, all blocks
section: beg.blocks
def: All the blocks of one launch together. Blocks times threads in each block makes all the threads.
given:
  __global__ void vac(int* seats) {}
  int* seats = nullptr;
example:
  int threads = 5 * 32;
  vac<<<5, 32>>>(seats);
see: block, launch-read

id: host-device
term: host and device
also: host, device
section: beg.two-sides
def: The two sides of a CUDA program. The host is the CPU, where your normal program runs. The device is the GPU, where the threads run.
given:
  __global__ void buff(int* doors) {}
  int* doors = nullptr;
example:
  // this line runs on the host,
  // and buff runs on the device
  buff<<<4, 64>>>(doors);
see: cpu-gpu, launch-read

id: launch-read
term: launch
also: launch line, <<<, >>>, start a kernel, triple chevrons
section: beg.launch
def: The line on the host that starts a kernel on the device. Between `<<<` and `>>>` stand two numbers: how many blocks, and how many threads in each block, in this order.
given:
  __global__ void dry(int* cars, int n) {}
  int* cars = nullptr;
  int n = 960;
example:
  // name<<<blocks, threads>>>(what it gets);
  dry<<<10, 96>>>(cars, n);
see: block, grid, host-device

id: block-index
term: blockIdx
also: blockIdx.x, block number, block index
section: beg.who-am-i
def: Says which block a thread is in. `blockIdx.x` counts from 0, so the first block has the number 0.
example:
  int my_block = blockIdx.x;
see: thread-index, component, global-index

id: thread-index
term: threadIdx
also: threadIdx.x, thread index, place in the block
section: beg.who-am-i
def: Says where a thread stands in its own block. `threadIdx.x` counts from 0 and starts again in every block.
example:
  int my_place = threadIdx.x;
see: block-index, global-index, component

id: block-size
term: blockDim
also: blockDim.x, block size, threads per block
section: beg.who-am-i
def: Says how big a block is. `blockDim.x` is the count of threads in one block, and it is the same for every thread.
example:
  int team_size = blockDim.x;
see: block, block-index

id: component
term: the dot in blockIdx.x
also: component, .x, dot, bundle
section: beg.who-am-i
def: The dot picks one number out of a small bundle of numbers. `blockIdx.x` is the one called x in the bundle `blockIdx`. For a single row of data, x is all you need.
example:
  int block_no = blockIdx.x;
  int place_no = threadIdx.x;
see: block-index, thread-index

id: global-index
term: own place in the whole row
also: global index, index
section: beg.own-place
def: The one place in the row that belongs to a thread. Skip all threads of the blocks before yours, then add your own place in the block.
example:
  int skip = blockIdx.x * blockDim.x;
  int mine = skip + threadIdx.x;
see: block-index, block-size, thread-index

id: task-words
term: task words
also: declare, takes, empty body, named
section: beg.own-place
def: Words that come back in tasks. Declare: write the kernel itself. Takes: what stands between the ( ). Empty body: nothing between { and }. Launch: start the kernel from the host.
kind: item
example:
  // a kernel named hum that takes int* fans,
  // with an empty body
  __global__ void hum(int* fans) {}
see: kernel, launch-read

id: cuda
term: CUDA
also: CUDA C++, koo-da
section: beg.why-gpu
def: The C++ you know, with extra words and functions for the GPUs of NVIDIA. The words mark the parts that run on the GPU, and the functions start and manage that work.
kind: item
example:
  // __global__ is one of the extra words
  __global__ void greet() {}
see: cpu-gpu, kernel, nvcc

id: const-pointer
term: pointer that only looks
also: const int*, const float*, read-only pointer, pointer to const
section: beg.pointers
def: A pointer with `const` in front of its type. You can read a row through it, but you cannot change the row through it.
kind: item
example:
  int first_of(const int* mail) {
    return mail[0];
  }
see: pointer, data-row

id: nvcc
term: nvcc
also: CUDA compiler, NVIDIA compiler, .cu, CUDA Toolkit
section: beg.errors
def: NVIDIA's compiler for CUDA files. It translates the part for the GPU, and gives the part for the host to the ordinary C++ compiler of your computer.
kind: item
example:
  // in hall.cu, for: nvcc hall.cu -o hall
  __global__ void sweep() {}
  int main() {}
see: cuda, host-device, silent-failure

id: silent-failure
term: silent mistake
also: silent failure, silent error, no error message
section: beg.errors
def: A mistake that no message tells you about. The program compiles, and may even seem to work, but the result can be wrong.
given:
  __global__ void sort_mail(int* mail) {}
  int* mail = nullptr;
example:
  // she wanted six teams of forty
  sort_mail<<<40, 6>>>(mail);
see: nvcc, launch-read
