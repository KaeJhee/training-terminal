# CUDA · TIER 1 CONCEPTS (INTRODUCTORY)

  Read this once. To see it again, type <<bold>>concepts<</bold>>. For more code, type
  <<bold>>examples<</bold>>, and then <<bold>>next<</bold>> for each further one.

  No GPU runs in this page. Your answer is compared with the right one,
  piece by piece. So use the names from the task and keep its order.
  Write only the lines that it asks for, with no help variable of your
  own. Extra spaces and new lines do not matter.

  You know the two sides already. The CPU is the <<bold>>host<</bold>>, and the GPU is the
  <<bold>>device<</bold>>. A <<bold>>kernel<</bold>> is the job card that every <<bold>>thread<</bold>> gets. In this tier
  you write such cards, and you start them from the host.

# WRITING A KERNEL

  A kernel is a C++ function with <<amber>>__global__<</amber>> in front. That word marks a
  kernel. A kernel is always <<teal>>void<</teal>>: it gives nothing back. It leaves its
  results in a row of numbers. So it takes a pointer, which says where
  that row starts.

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> fade(<<teal>>float<</teal>>* lamp,
                           <<teal>>int<</teal>> count) {}

  <<amber>>float* lamp<</amber>> is where a row of floats starts. <<amber>>int count<</amber>> is a whole
  number. Here it tells how long the row is. The braces hold the body,
  and this one is still empty.

# FINDING YOUR PLACE

  All threads run the same lines. Four small bundles tell each thread
  who it is. You know the first three, and <<amber>>gridDim.x<</amber>> is new.

      blockIdx.x    number of my block
      threadIdx.x   my place in my block
      blockDim.x    threads in each block
      gridDim.x     blocks in the grid

  One value in a row is called an <<bold>>element<</bold>>. The number of its place is
  its <<bold>>index<</bold>>, and it counts from 0. To find yours, skip the blocks before
  your own. Then add your place in your block.

      <<teal>>int<</teal>> spot = blockIdx.x * blockDim.x
               + threadIdx.x;

  Say each block has 256 threads. You are at place 3 of block 2. Then
  your index is 2 * 256 + 3, which is 515. It counts over the whole
  grid, so it is called the <<bold>>global index<</bold>>. Every thread gets a different
  one.

# THE LAUNCH

  One line on the host starts a kernel. The number of blocks comes
  first, then the threads in each block. Variables may stand there too:

      <<teal>>int<</teal>> teams = <<blue>>40<</blue>>;
      <<teal>>int<</teal>> size = <<blue>>256<</blue>>;
      fade<<<teams, size>>>(lamp, <<blue>>10240<</blue>>);

  This starts 40 blocks of 256 threads. That makes 10240 threads. In the
  round brackets stands what the kernel takes, in the kernel's own
  order.

# HELPERS FOR THE GPU

  A normal function belongs to the host. A kernel cannot call it. When
  GPU code needs a helper, put <<amber>>__device__<</amber>> in front:

      <<amber>>__device__<</amber>> <<teal>>float<</teal>> dimmer(<<teal>>float<</teal>> v) {
          <<amber>>return<</amber>> v * <<blue>>0.5f<</blue>>;
      }

  This is no kernel, so you do not launch it. GPU code calls it by its
  name: <<amber>>dimmer(lamp[0])<</amber>>. And it may give a value back. Only a kernel
  must be <<teal>>void<</teal>>.

      word         runs on   used with
      __global__   device    a launch
      __device__   device    a call
      no word      host      a call

# ONE FUNCTION FOR BOTH SIDES

  Some helpers are useful on the host and on the device. Then both words
  stand in front. The compiler builds the function twice, once for each
  side.

      <<amber>>__host__<</amber>> <<amber>>__device__<</amber>>
      <<teal>>float<</teal>> smaller(<<teal>>float<</teal>> a, <<teal>>float<</teal>> b) {
          <<amber>>return<</amber>> a < b ? a : b;
      }

  The body is plain C++. Read it as: is a less than b? Then give a, else
  give b.

# HOW MANY BLOCKS

  You choose how many threads a block has. 128 and 256 are common, and
  1024 is the most. The number of blocks follows from the data. Every
  element needs a thread.

  Say there are 1000 elements, and a block has 256 threads. In C++ 1000
  / 256 gives 3, because the rest is thrown away. But 3 blocks have only
  768 threads. You need 4 blocks, so you must round up.

  There is a trick for that. First add 255, one less than 256. Then
  divide:

      1000 / 256           3  too few
      (1000 + 255) / 256   4  right
      (1024 + 255) / 256   4  right too

  If even one element is left over, the 255 lift the sum to the next
  full block. If nothing is left over, 255 is just too little for that.

  With names it is <<amber>>(a + b - 1) / b<</amber>>. It divides a by b and rounds up.
  This is called <<bold>>ceiling division<</bold>>. The brackets make C++ add before it
  divides.

      <<teal>>int<</teal>> boxes = (parts + per_box - <<blue>>1<</blue>>)
                  / per_box;

# WAITING FOR THE GPU

  A launch does not wait. The host starts the kernel and goes on with
  its next line at once. The GPU is still at work then. The word for
  this is <<bold>>asynchronous<</bold>>.

  <<purple>>cudaDeviceSynchronize<</purple>>() makes the host wait until the GPU has finished
  all its work. It also gives something back: a status, which says
  whether all went well. The type of a status is <<teal>>cudaError_t<</teal>>. You keep
  it in a variable, as you would keep an int:

      fade<<<40, 256>>>(lamp, <<blue>>10240<</blue>>);
      <<teal>>cudaError_t<</teal>> state =
          <<purple>>cudaDeviceSynchronize<</purple>>();

  If something went wrong while fade was running, state knows it now.
  The Amateur tier shows how to read it.

# TWO OR THREE SIZES: DIM3

  So far a block was one row of threads. For an image a square is
  handier, say 8 threads wide and 8 threads high. The type <<teal>>dim3<</teal>> holds
  such sizes. It is a bundle of three whole numbers, called x, y and z.

      <<teal>>dim3<</teal>> tile(<<blue>>8<</blue>>, <<blue>>8<</blue>>);

  This makes a variable named tile. The sizes stand in round brackets
  right behind its name, x first. A size that you leave out is 1, so z
  is 1 here. The block has 8 * 8 threads, which is 64. The dot reads one
  size: <<amber>>tile.x<</amber>> is 8.

  A single number makes a flat row. <<amber>>dim3 line(64)<</amber>> is 64 wide and 1 high.

  A launch takes a dim3 in place of a number. You can also write one
  straight into the launch:

      blur<<<dim3(4, 2), tile>>>(img);

  That grid is 4 blocks wide and 2 blocks high.

# ROWS AND COLUMNS

  An image is a table of small dots, called <<bold>>pixels<</bold>>. A table of numbers
  is called a <<bold>>matrix<</bold>>. Both have rows and columns. The letter x counts
  the columns, from left to right. The letter y counts the rows, from
  top to bottom.

              x 0   x 1   x 2
      y 0      .     .     .
      y 1      .     .     A

  A stands in row 1 and column 2. To find its place, a thread uses the
  formula twice. The .x parts give the column, and the .y parts give the
  row.

      <<teal>>int<</teal>> px = blockIdx.x * blockDim.x
             + threadIdx.x;
      <<teal>>int<</teal>> py = blockIdx.y * blockDim.y
             + threadIdx.y;

  Never mix .x and .y in one formula.

# COVERING AN IMAGE

  A grid for an image needs enough blocks in both directions. So you
  round up twice. Here the image is 100 pixels wide and 60 high, with
  blocks of 8 x 8:

      wide   (100 + 7) / 8   13 blocks
      high   (60 + 7) / 8     8 blocks

  When the block size is in a dim3, take it from there:

      <<teal>>int<</teal>> nx = (cols + tile.x - <<blue>>1<</blue>>)
               / tile.x;

  The other direction works the same way, with the rows and <<amber>>tile.y<</amber>>. Both
  numbers go into one dim3, x first. In the launch, this grid comes
  first and the block second.

  NEXT TIER: the threads that are left over, and the memory of the GPU:
  make room, copy in, launch, copy back.

---

# EXAMPLE 1

  A kernel in which every thread sets its own element to 0.

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> clear(<<teal>>int<</teal>>* data) {
          <<teal>>int<</teal>> k = blockIdx.x * blockDim.x
                + threadIdx.x;
          data[k] = <<blue>>0<</blue>>;
      }

  <<dim>>It trusts that there are as many threads as elements. Example 7 asks
  what happens when there are more.<</dim>>

# EXAMPLE 2

  A pixel of an image that is stored in one row. The rows of the image
  stand one after the other.

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> darken(<<teal>>float<</teal>>* img,
                             <<teal>>int<</teal>> w) {
          <<teal>>int<</teal>> x = blockIdx.x * blockDim.x
                + threadIdx.x;
          <<teal>>int<</teal>> y = blockIdx.y * blockDim.y
                + threadIdx.y;
          img[y * w + x] = <<blue>>0.0f<</blue>>;
      }

  <<dim>>y full rows stand before this one, and each has w pixels. The kernel
  trusts that the blocks fit the image exactly.<</dim>>

# EXAMPLE 3

  The host side of example 1: 5120 elements, so 20 blocks of 256.

      <<teal>>int<</teal>> width = <<blue>>256<</blue>>;
      <<teal>>int<</teal>> groups = <<blue>>5120<</blue>> / width;
      clear<<<groups, width>>>(d_data);

  <<dim>>5120 / 256 is exactly 20, so nothing is left over.<</dim>>

# EXAMPLE 4

  A helper, and a kernel that calls it.

      <<amber>>__device__<</amber>> <<teal>>float<</teal>> twice(<<teal>>float<</teal>> v) {
          <<amber>>return<</amber>> v + v;
      }
      <<amber>>__global__<</amber>> <<teal>>void<</teal>> louder(<<teal>>float<</teal>>* w) {
          <<teal>>int<</teal>> k = blockIdx.x * blockDim.x
                + threadIdx.x;
          w[k] = twice(w[k]);
      }

  <<dim>>The host cannot call twice. It is built for the device only.<</dim>>

# EXAMPLE 5

  Rounding up, away from the GPU: 1000 pages, 300 in each book.

      <<teal>>int<</teal>> pages = <<blue>>1000<</blue>>;
      <<teal>>int<</teal>> per_book = <<blue>>300<</blue>>;
      <<teal>>int<</teal>> books = (pages + per_book - <<blue>>1<</blue>>)
                  / per_book;   <<dim>>// 4<</dim>>

# EXAMPLE 6

  One dim3 for the grid, one for the block.

      <<teal>>dim3<</teal>> tile(<<blue>>32<</blue>>, <<blue>>4<</blue>>);
      <<teal>>dim3<</teal>> cover(<<blue>>10<</blue>>, <<blue>>50<</blue>>);
      blur<<<cover, tile>>>(d_img);

  <<dim>>This covers an image of 320 x 200 pixels: 10 * 32 and 50 * 4.<</dim>>

# EXAMPLE 7

  What does this launch do with 1000 elements?

      clear<<<4, 256>>>(d_data);

  <<dim>>It starts 1024 threads. The last 24 write behind the end of the row.
  The Amateur tier stops them.<</dim>>
