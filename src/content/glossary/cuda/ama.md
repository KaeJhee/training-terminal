id: bounds-check
term: bounds check
also: bounds, range check, if (mine < count)
section: ama.bounds
def: The question that a thread asks before it touches a row: is my slot below the count? Threads for which there is no data then leave the row alone.
given: int mail[3] = {4, 1, 8}, mine = 2, count = 3;
example:
  if (mine < count) {
    mail[mine] = 0;
  }
see: global-index, early-return, data-row

id: early-return
term: early return
also: return in a kernel, leave early
section: ama.bounds
def: `return;` in the middle of a kernel. It ends the work of this one thread, and the others carry on. A kernel hands nothing back, so no value stands behind it.
kind: item
example:
  __global__ void leave(int* mail) {
    if (threadIdx.x > 0) return;
    mail[0] = 1;
  }
see: bounds-check, kernel, barrier

id: byte
term: byte
also: bytes, sizeof, size in bytes, number of bytes
section: ama.bytes
def: The unit that memory is measured in. `sizeof(int)` is the number of bytes in one `int`, on common machines 4. Many CUDA calls want the size of a row in bytes: how many, times the size of one.
example:
  int bytes = 100 * sizeof(int);
see: device-alloc, device-copy

id: unsigned-int
term: unsigned int
also: unsigned
section: ama.bytes
def: A type for whole numbers from 0 up. It cannot hold a negative number: one less than 0 becomes a huge number. `threadIdx.x` has this type.
example:
  unsigned int letters = 40;
see: byte, thread-index

id: device-memory
term: device memory
also: GPU memory, memory of the GPU, VRAM
section: ama.device-memory
def: The memory that belongs to the device. As a rule, kernels work with rows that are here. The program asks for room, and copies the data over.
given: int* d_mail; int bytes = 400;
example:
  cudaMalloc(&d_mail, bytes);
see: device-alloc, device-copy, host-device

id: device-alloc
term: cudaMalloc
also: allocate, allocation, &d_mail, out-parameter, address of the pointer
section: ama.device-memory
def: Asks for room on the device, so many bytes. It writes the address into your pointer, so it wants the place of that pointer: `&d_mail`. The new room holds nothing you can count on.
example:
  int* d_mail;
  int bytes = 100 * sizeof(int);
  cudaMalloc(&d_mail, bytes);
see: device-memory, cuda-free, byte

id: cuda-free
term: cudaFree
also: free memory, give memory back
section: ama.device-memory
def: Gives back memory that came from `cudaMalloc` or `cudaMallocManaged`. After that, the old pointer must not be followed any more.
given: int* d_mail; cudaMalloc(&d_mail, 100 * sizeof(int));
example:
  cudaFree(d_mail);
see: device-alloc, unified-memory

id: device-copy
term: cudaMemcpy
also: memcpy, cudaMemcpyHostToDevice, cudaMemcpyDeviceToHost, copy to the device, copy to the host
section: ama.copying
def: Copies bytes between host and device. In the brackets stand: where to, where from, how many bytes, which way.
given: int h_mail[2] = {4, 1}; int* d_mail; int bytes = 8; cudaMalloc(&d_mail, bytes);
example:
  cudaMemcpy(d_mail, h_mail,
      bytes, cudaMemcpyHostToDevice);
see: device-memory, byte, five-steps

id: device-memset
term: cudaMemset
also: memset, set to zero
section: ama.copying
def: Sets each byte of a stretch of device memory to one value. With 0, every number in it becomes 0. With 1, an `int` does not become 1.
given: int* d_mail; int bytes = 400; cudaMalloc(&d_mail, bytes);
example:
  cudaMemset(d_mail, 0, bytes);
see: device-memory, byte

id: launch-error
term: cudaGetLastError
also: last error, launch error, check after a launch
section: ama.errors
def: Hands over the last error that CUDA has noted down, and clears it. Called right after a launch, it tells whether the kernel could start.
example:
  cudaError_t state =
      cudaGetLastError();
  bool fine = state == cudaSuccess;
see: error-status, launch-read, cerr

id: cerr
term: std::cerr
also: cerr, error output
section: ama.errors
def: Prints like `std::cout`, but it is meant for error messages. They still show on the screen when the results go into a file.
example:
  std::cerr << "no room\n";
see: launch-error, error-status

id: five-steps
term: the five steps
also: h_, d_, cuda_runtime.h, structure of a CUDA program
section: ama.whole-program
def: What nearly every CUDA program does: ask for room, copy down, launch, copy up, give back. Many people write `h_` for host rows and `d_` for device rows. The header is `cuda_runtime.h`.
kind: item
example:
  #include <cuda_runtime.h>
see: device-alloc, device-copy, cuda-free

id: unified-memory
term: unified memory
also: managed memory, cudaMallocManaged, managed
section: ama.unified
def: Memory with one pointer for both sides. You write no copies, because CUDA moves the data when it is needed. After a launch, the host still has to wait before it looks.
example:
  int* mail;
  int bytes = 100 * sizeof(int);
  cudaMallocManaged(&mail, bytes);
see: device-alloc, device-sync, cuda-free

id: in-place
term: in place
also: in-place, overwrite
section: ama.in-place
def: Working in place means that the results go into the same slots that the numbers came from. It saves memory, and the old numbers are gone.
kind: item
example:
  __global__ void twice(int* mail) {
    mail[threadIdx.x] *= 2;
  }
see: float-max, global-index

id: float-max
term: fmaxf
also: fminf, ReLU, relu, larger of two, smaller of two
section: ama.in-place
def: `fmaxf` hands back the larger of two `float`s, and `fminf` the smaller. With 0 as the second number, `fmaxf` is ReLU: negative numbers become 0.
example:
  float a = fmaxf(-3.0f, 0.0f); // 0
  float b = fminf(-3.0f, 0.0f); // -3
see: in-place

id: column-bias
term: bias
also: bias per column, one number for each column
section: ama.columns
def: A number that is added to everything in one column. A short row holds one for each column, and `slot % width` picks the right one.
example:
  int bias[4] = {0, 2, 5, 9};
  int slot = 6;
  int extra = bias[slot % 4];   // 5
see: row-after-row
