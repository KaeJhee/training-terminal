id: byte
term: byte
also: bytes, sizeof, size_t, size in bytes
section: intro.bytes
def: The smallest piece of memory with an address of its own. `sizeof` tells how many bytes a type takes: 4 for a float. `size_t` is a whole number type for such sizes.
example:
  int fans = 500;
  size_t room = fans * sizeof(int);
see: pointer, out-address

id: prefix-swap
term: prefix swap
also: cuda to hip, prefix
section: intro.memory
def: To port most CUDA calls, you write `hip` where `cuda` stood. The rest of the line stays. A few names do not follow the rule.
given:
  int* d_songs = nullptr;
example:
  // CUDA: cudaFree(d_songs)
  HIP_CHECK(hipFree(d_songs));
see: hip-name, pinned-alloc

id: out-address
term: hipMalloc
also: device memory, d_, nullptr, &
section: intro.memory
def: Asks for memory on the GPU, the device memory. You hand over the address of your pointer, with `&`, and the number of bytes. The call writes into the pointer where the room starts.
example:
  int* d_songs = nullptr;
  HIP_CHECK(hipMalloc(&d_songs, 48));
see: byte, device-free, hip-error

id: hip-check
term: HIP_CHECK
also: small check
section: intro.errors
def: A [[macro]] that makes a call, reads its status, and stops the program when something went wrong. It does not come with HIP. Each project writes its own.
example:
  HIP_CHECK(hipSetDevice(0));
see: hip-error, macro

id: hip-error
term: hipError_t
also: status, hipSuccess, nodiscard
section: intro.errors
def: The type of the report that most HIP calls return. `hipSuccess` says that all went well. The compiler warns when nobody reads the report.
given:
  int gpus = 0;
example:
  hipError_t news =
      hipGetDeviceCount(&gpus);
  bool fine = news == hipSuccess;
see: hip-check, cast-to-void

id: device-free
term: hipFree
also: give back
section: intro.errors
def: Gives back the room that `hipMalloc` got. It takes the pointer itself, without `&`. Memory of the host goes back another way.
given:
  int* d_songs = nullptr;
example:
  HIP_CHECK(hipFree(d_songs));
see: out-address, pinned-free

id: macro
term: macro
also: macros, #define
section: intro.errors
def: A piece of text with a name. The compiler puts the text in wherever the name stands, before it does anything else.
kind: item
example:
  #define BENCHES 40
  int more_benches() {
    return BENCHES + 1;
  }
see: hip-check, launch-macro

id: cast-to-void
term: (void) in front of a call
also: (void), throw the status away
section: intro.errors
def: Says that you know about the status and do not want it. The call is still made, and the compiler gives no warning.
example:
  int gpus = 0;
  (void)hipGetDeviceCount(&gpus);
see: hip-error, hip-check

id: device-copy
term: hipMemcpy
also: hipMemcpyHostToDevice, hipMemcpyDeviceToHost
section: intro.copying
def: Copies bytes between the host and the GPU. In this order: where to, where from, how many bytes, and the direction. On the way back, it waits until the bytes have arrived.
given:
  int* d_songs = nullptr;
  int* h_songs = nullptr;
example:
  HIP_CHECK(hipMemcpy(
      d_songs, h_songs, 48,
      hipMemcpyHostToDevice));
see: out-address, host-device, byte

id: device-function
term: helper for the GPU
also: helper, helpers, device function
section: intro.helpers
def: `__device__` marks a function that code on the GPU can call, and `__host__` marks one for the CPU. With both words, the compiler builds it for both sides.
kind: item
example:
  __host__ __device__
  int both_ends(int benches) {
    return 2 * benches;
  }
see: global, host-device

id: round-up
term: rounding up
also: round up, rounded up, ceiling division
section: intro.last-stand
def: Dividing so that a rest counts as one more. Add one less than the divisor first, then divide. That gives enough blocks for all the numbers.
example:
  int fans = 700;
  int buses = (fans + 49) / 50;
see: block, bounds-check

id: bounds-check
term: bounds check
also: my_card < n
section: intro.last-stand
def: The `if` in a kernel that lets a thread write only when its place is inside the row. The last block often has threads to spare.
given:
  int n = 700;
  int mine = 0;
  int* songs = nullptr;
example:
  if (mine < n) {
    songs[mine] = 0;
  }
see: round-up, global-index

id: launch-macro
term: hipLaunchKernelGGL
also: launch macro, long form
section: intro.launching
def: The long way to launch. In this order: the kernel, the blocks, the threads in each block, extra bytes, the stream, and then what the kernel gets.
given:
  __global__ void hum(int* songs) {}
  int* songs = nullptr;
example:
  hipLaunchKernelGGL(hum,
      dim3(2), dim3(128), 0, 0,
      songs);
see: launch-read, dim3, stream

id: dim3
term: dim3
also: extra bytes
section: intro.launching
def: A size with up to three numbers: x, y and z. What you leave out is 1. A block of `dim3(8, 4)` has 32 threads.
example:
  dim3 stand(8, 4);
  int in_a_row = stand.x;
see: launch-macro, block

id: stream
term: stream
also: streams, default stream
section: intro.launching
def: A queue of work for the GPU. What you put in one stream runs in that order. Work goes to the default stream when you name none, and in the long form that is 0.
given:
  __global__ void hum() {}
example:
  // the default stream, by name
  hum<<<2, 128, 0, 0>>>();
see: launch-macro, launch-read

id: last-error
term: hipGetLastError
also: hipGetLastError()
section: intro.waiting
def: Returns the last error that HIP noted, and wipes the note. Behind a launch, it says whether the launch was accepted. It does not say how the kernel went.
given:
  __global__ void hum() {}
example:
  hum<<<2, 128>>>();
  HIP_CHECK(hipGetLastError());
see: launch-check-order, hip-error

id: launch-check-order
term: launch, ask, wait
also: order of checks
section: intro.waiting
def: The order for a careful launch. First the launch, then `hipGetLastError`, then wait. You wait only when the host needs the result.
given:
  __global__ void hum() {}
example:
  hum<<<2, 128>>>();
  HIP_CHECK(hipGetLastError());
  // now wait, if you need the result
see: last-error, device-sync

id: device-sync
term: hipDeviceSynchronize
also: hipDeviceSynchronize()
section: intro.waiting
def: Holds the host until the GPU has done all its work, and returns a status. Without it, the host goes on while the kernel may still be running.
example:
  HIP_CHECK(hipDeviceSynchronize());
see: launch-check-order, last-error

id: pinned-memory
term: pinned memory
also: pinned
section: intro.pinned
def: Memory of the host that stays where it is. The GPU can fetch from it directly, so copies are faster. The rest of the computer has less memory left for that.
example:
  int* h_songs = nullptr;
  HIP_CHECK(hipHostMalloc(
      &h_songs, 48,
      hipHostMallocDefault));
see: pinned-alloc, pinned-free, mapped-memory

id: mapped-memory
term: mapped memory
also: mapped
section: intro.pinned
def: Pinned memory of the host that also has an address for the GPU. A kernel can use it with no copy, over the road between the two. On AMD, all memory from `hipHostMalloc` is like that, and `hipHostMallocMapped` says it out loud.
example:
  // the kind to ask for
  unsigned int kind =
      hipHostMallocMapped;
see: pinned-memory

id: pinned-alloc
term: hipHostMalloc
also: hipHostMallocDefault
section: intro.pinned
def: Asks for pinned memory on the host. It gets the address of your pointer, the number of bytes, and the kind.
example:
  int* h_songs = nullptr;
  HIP_CHECK(hipHostMalloc(
      &h_songs, 48,
      hipHostMallocDefault));
see: pinned-memory, pinned-free

id: pinned-free
term: hipHostFree
also: hipFreeHost
section: intro.pinned
def: Gives back what `hipHostMalloc` got. `hipFree` is the wrong call for that, and you may not hear about it.
given:
  int* h_songs = nullptr;
example:
  HIP_CHECK(hipHostFree(h_songs));
see: pinned-alloc, device-free

id: lane
term: lane
also: lanes
section: intro.lanes
def: A thread's place in its wave, counted from 0. It is the rest when you divide the place in the block by the size of a wave.
given:
  int* out = nullptr;
example:
  int place = threadIdx.x;
  out[place] = place % warpSize;
see: wave, warp-size, thread-index

id: warp-size
term: warpSize
also: wave size
section: intro.lanes
def: The number of lanes in a wave: 64 on gfx942, 32 on many other AMD GPUs. It is known when the program runs, and only code for the GPU can use it.
example:
  int next = threadIdx.x + warpSize;
see: lane, device-attribute

id: flat-thread-index
term: flat index
also: flattened, threadIdx.y
section: intro.lanes
def: A thread's place in a block that has rows and columns, when all the rows are laid in one line. Skip the full rows before yours, then add your place in the row.
example:
  int skip =
      threadIdx.y * blockDim.x;
  int in_line = skip + threadIdx.x;
see: thread-index, lane

id: device-attribute
term: hipDeviceGetAttribute
also: attribute, attributes
section: intro.lanes
def: How the host asks for one fact about a GPU. It gets the address of a box, the name of the fact, and the number of the GPU.
example:
  int speed = 0;
  HIP_CHECK(hipDeviceGetAttribute(
    &speed,
    hipDeviceAttributeClockRate, 0));
see: warp-size, host-device
