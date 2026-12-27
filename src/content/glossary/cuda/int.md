id: shared-memory
term: shared memory
also: __shared__, shared row
section: int.shared
def: Fast memory that all threads of one block can use. Each block has its own. It is small, it holds rubbish at the start, and it is gone when the block is done.
kind: item
example:
  __global__ void meet() {
    __shared__ int tub[64];
    tub[threadIdx.x] = 1;
  }
see: barrier, memory-kinds, dynamic-shared

id: memory-kinds
term: kinds of memory
also: global memory, memory spaces, local variables, thread's own variables, pocket
section: int.shared
def: A thread's own variables are its alone. Shared memory belongs to one block. Global memory can be used by all threads, and it is large and slower. There is a fourth kind, which kernels only read.
kind: item
example:
  __global__ void put(int* mail) {
    int mine = threadIdx.x;
    mail[mine] = mine;
  }
see: shared-memory, device-memory, constant-memory

id: barrier
term: barrier
also: __syncthreads, __syncthreads(), sync threads
section: int.barrier
def: `__syncthreads()` holds each thread until all threads of its block have arrived. After that, everybody can read what the others wrote before it. All threads of the block have to come to it.
kind: item
example:
  __global__ void hand_round(int* tub) {
    tub[threadIdx.x] = 1;
    __syncthreads();
  }
see: shared-memory, block, no-order

id: constant-memory
term: constant memory
also: __constant__, file scope, 64 KB
section: int.constant
def: A small place, 64 KB, that all threads can read. The host fills it. The row stands outside every function, which is called file scope. Reading is quickest when all threads read the same place.
kind: item
example:
  __constant__ int fees[4];
see: symbol-copy, memory-kinds

id: symbol-copy
term: cudaMemcpyToSymbol
also: symbol, copy to constant memory
section: int.constant
def: Fills a `__constant__` row from the host. In the brackets stand: the plain name of the row, where the data comes from, and how many bytes.
given: __constant__ int fees[2]; int h_fees[2] = {1, 4};
example:
  cudaMemcpyToSymbol(fees,
      h_fees, sizeof(h_fees));
see: constant-memory, byte, device-copy

id: two-dim-array
term: table with two indices
also: two-dimensional array, 2D array, [r][c], sheet[2][3]
section: int.matmul
def: A row of rows. `sheet[2][3]` is row 2, column 3. C++ knows how wide the table is, so it works out the slot for you.
example:
  int sheet[2][3] = {{1, 2, 3},
                     {4, 5, 6}};
  int last = sheet[1][2];   // 6
see: row-after-row, matmul

id: matmul
term: matrix product
also: matmul, matrix multiplication, matrix, row times column
section: int.matmul
def: A matrix is a sheet of numbers. Each number of the product belongs to one row of the first and one column of the second: multiply pair by pair, and add it all up.
example:
  // row (2, 1), column (3, 4)
  int bill = 2 * 3 + 1 * 4;   // 10
see: two-dim-array, tiled-matmul

id: tiled-matmul
term: tiled matrix product
also: tiled matmul, tiling, matrix tile
section: int.tiles
def: A matrix product, worked out in small squares. A block fetches one tile of each matrix into shared memory. It waits, multiplies, waits, and goes to the next tile. That saves reads from global memory.
given: int t = 2, px = 3;
example:
  int across = t * 8 + px;   // 19
see: matmul, shared-memory, barrier

id: dynamic-shared
term: dynamic shared memory
also: extern __shared__, extern, third launch number
section: int.dynamic
def: Shared memory whose size is set by the launch. The third number says how many bytes each block gets. All rows of this kind in a kernel start at the same address.
kind: item
example:
  __global__ void tally(int* mail) {
    extern __shared__ int tub[];
    tub[threadIdx.x] = 1;
  }
see: shared-memory, launch-read, byte

id: warp
term: warp
also: warps, 32 threads
section: int.banks
def: A group of 32 threads of one block, on NVIDIA GPUs. The hardware cuts each block into warps, in the order of the threads.
example:
  int warps = 128 / 32;   // 4
see: block, lane, bank-conflict

id: bank-conflict
term: bank conflict
also: bank, banks, padding, spare column
section: int.banks
def: Shared memory has 32 banks, like doors. If threads of a warp want different slots behind the same one, they need extra rounds. The result stays right. A spare column in a table often helps.
kind: item
example:
  __global__ void turn() {
    __shared__ int sheet[32][33];
    sheet[threadIdx.x][0] = 1;
  }
see: warp, shared-memory, two-dim-array

id: grid-stride
term: grid-stride loop
also: stride, blockDim.x * gridDim.x
section: int.strides
def: Each thread starts at its own number, and then goes on by the number of all threads in the grid. So a grid of any size can do a row of any length.
given: int mail[9] = {}, count = 9; int k = 1, step = 4;
example:
  while (k < count) {
    mail[k] += 1;
    k += step;
  }
see: global-index, grid-size, bounds-check
