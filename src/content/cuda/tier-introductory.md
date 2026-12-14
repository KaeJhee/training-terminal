# CUDA · TIER 1 CONCEPTS (INTRODUCTORY)

  <<dim>>Read this once. The first ten questions cover kernels, launches, and
  how each thread finds the element it owns.<</dim>>

  CUDA is C++ with extensions for NVIDIA GPUs. The CPU, the <<bold>>host<</bold>>,
  launches a <<bold>>kernel<</bold>>; the GPU, the <<bold>>device<</bold>>, runs that one function in
  thousands of threads at once, each on a different element.

# EXECUTION SPACES

  <<amber>>__global__<</amber>> marks a kernel: it runs on the device, is launched from the
  host, and must return <<teal>>void<</teal>>. A <<amber>>__device__<</amber>> function runs on the device and
  is called from device code. <<amber>>__host__<</amber>> is the default; <<amber>>__host__ __device__<</amber>>
  compiles one body for both sides.

# THE LAUNCH

  Triple chevrons carry the configuration, blocks first and then threads
  per block; arguments follow in parentheses. A launch is <<bold>>asynchronous<</bold>>:
  control returns to the host at once. <<purple>>cudaDeviceSynchronize<</purple>>() waits for
  all launched work and returns any error a kernel hit while running.

# FINDING YOUR ELEMENT

  <<amber>>threadIdx<</amber>> is a thread's position in its block, <<amber>>blockIdx<</amber>> the block's
  position in the grid, <<amber>>blockDim<</amber>> the threads per block and <<amber>>gridDim<</amber>> the
  blocks per grid. Each has <<amber>>.x<</amber>>, <<amber>>.y<</amber>> and <<amber>>.z<</amber>>.

      <<teal>>int<</teal>> gid = blockIdx.x * blockDim.x + threadIdx.x;

  The block index is scaled because each earlier block already covers
  <<amber>>blockDim.x<</amber>> elements. 2-D work uses the formula twice: <<amber>>.x<</amber>> for columns,
  <<amber>>.y<</amber>> for rows. <<teal>>dim3<</teal>> holds up to three sizes; a component you omit is 1.

# HOW MANY BLOCKS

  Block size is your choice: a multiple of 32, often 128 or 256, at most
  1024. The block count follows from the data, rounded <<bold>>up<</bold>>. Integer
  division rounds down, so add one less than the divisor first.
  See <<qid:cuda_intro_05>>.

      (a + b - 1) / b   <<dim>>ceil(a / b) for positive ints<</dim>>

  NEXT TIER: the <<bold>>bounds check<</bold>>, and the host side of a real kernel:
  allocate, copy in, launch, copy out, free.

---

# EXAMPLE 1

  A kernel that zeroes the element each thread owns.

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> zero(<<teal>>int<</teal>>* data, <<teal>>int<</teal>> n) {
          data[blockIdx.x * blockDim.x + threadIdx.x] = <<blue>>0<</blue>>;
      }

  <<dim>>It trusts the grid to be exactly n threads. Example 7 asks what
  happens when it is not.<</dim>>

# EXAMPLE 2

  The y-axis index picks the row, the x-axis index the column.

      <<teal>>int<</teal>> y = blockIdx.y * blockDim.y + threadIdx.y;
      <<teal>>int<</teal>> x = blockIdx.x * blockDim.x + threadIdx.x;
      <<teal>>int<</teal>> px = y * img_w + x;   <<dim>>row-major offset<</dim>>

# EXAMPLE 3

  Launch zero with 40 blocks of 256 threads.

      <<teal>>int<</teal>> groups = <<blue>>40<</blue>>, width = <<blue>>256<</blue>>;
      zero<<<groups, width>>>(d_data, groups * width);

  <<dim>>Blocks first, then threads per block: 10240 threads.<</dim>>

# EXAMPLE 4

  A <<amber>>__device__<</amber>> helper, called from a kernel like any function.

      <<amber>>__device__<</amber>> <<teal>>float<</teal>> twice(<<teal>>float<</teal>> v) { <<amber>>return<</amber>> v + v; }
      <<amber>>__global__<</amber>> <<teal>>void<</teal>> grow(<<teal>>float<</teal>>* w) { w[threadIdx.x] = twice(w[threadIdx.x]); }

  <<dim>>The host cannot call twice: it is compiled for the device only.<</dim>>

# EXAMPLE 5

  Ceil-div away from the GPU: 1000 pages, 256 pages per book.

      <<teal>>int<</teal>> books = (pages + per_book - <<blue>>1<</blue>>) / per_book;   <<dim>>4, not 3<</dim>>

# EXAMPLE 6

  An 8 x 8 block, and a grid that covers a cols x rows image.

      <<teal>>dim3<</teal>> tile(<<blue>>8<</blue>>, <<blue>>8<</blue>>);   <<dim>>tile.z is 1<</dim>>
      <<teal>>dim3<</teal>> cover((cols + <<blue>>7<</blue>>) / <<blue>>8<</blue>>, (rows + <<blue>>7<</blue>>) / <<blue>>8<</blue>>);
      blur<<<cover, tile>>>(d_img, cols, rows);

# EXAMPLE 7

  A volume adds a depth axis the same way.

      <<teal>>int<</teal>> z = blockIdx.z * blockDim.z + threadIdx.z;

  <<dim>>Preview of Amateur tier: n = 1000 with 256-thread blocks launches
  1024 threads. What do the last 24 write, and where? Next tier stops
  them.<</dim>>
