# CUDA · TIER 3 CONCEPTS (INTERMEDIATE)

  So far every thread worked alone. In this tier the threads of a block
  work together. They share a small memory, and they wait for each
  other.

# MEMORY FOR ONE BLOCK

  The rows that you know are stored in <<bold>>global memory<</bold>>. It is big, and
  every thread can reach it, but it is slow. Each block can also have a
  small, fast memory right beside its threads. It is called
  <<bold>>shared memory<</bold>>. You get it with <<amber>>__shared__<</amber>> in front of a row, inside
  the kernel:

      <<amber>>__shared__<</amber>> <<teal>>int<</teal>> score[<<blue>>64<</blue>>];

  This is a row of 64 ints. Every block gets one copy of it. The threads
  of the block all use that same copy, and no other block sees it. When
  the block is done, the copy is gone. Without the word <<amber>>__shared__<</amber>>, each
  thread would get a row of its own.

  A shared row cannot get start values in this line. The threads have to
  fill it. And there is not much of it: normally a block may use up to
  48 KB. One KB is 1024 bytes, so that is room for 12288 floats.

# WAITING FOR THE BLOCK

  The threads of a block do not all go at the same speed. Say every
  thread writes one element of score, and then reads the element of a
  neighbour. The neighbour may not have written it yet.

  <<purple>>__syncthreads<</purple>>() solves that. A thread that reaches this line waits
  until all threads of its block are there. Such a line is called a
  <<bold>>barrier<</bold>>.

      score[threadIdx.x] = hits[k];
      <<purple>>__syncthreads<</purple>>();
      <<teal>>int<</teal>> first = score[<<blue>>0<</blue>>];

  Here k is the thread's global index. First write, then wait, then read.
  Without the barrier, first may be read before thread 0 has written it.

  All threads of the block must reach the same barrier. So never put it
  inside an <<amber>>if<</amber>> that only some of them enter. The others never come, and
  the program can hang.

# CONSTANT MEMORY

  Some small rows are only read, and every thread needs them. For those
  there is <<bold>>constant memory<</bold>>. It is fast when many threads read the same
  element. You declare it with <<amber>>__constant__<</amber>>, outside any function:

      <<amber>>__constant__<</amber>> <<teal>>int<</teal>> shift[<<blue>>4<</blue>>];

  A place outside any function is called <<bold>>file scope<</bold>>. Kernels only read
  shift and never write to it. The host fills it:

      <<purple>>cudaMemcpyToSymbol<</purple>>(
          shift, h_shift,
          <<blue>>4<</blue>> * <<amber>>sizeof<</amber>>(<<teal>>int<</teal>>));

  The order is as in <<purple>>cudaMemcpy<</purple>>: where to, where from, how many bytes.
  No direction is needed. Symbol means a name in the GPU part of the
  program. Write the plain name, with no & and no quote marks.

# TABLES WITH TWO BRACKETS

  A built-in array can also be a table. It has two pairs of brackets:
  first the rows, then the columns.

      <<amber>>__shared__<</amber>> <<teal>>int<</teal>> seat[<<blue>>2<</blue>>][<<blue>>5<</blue>>];

  This table has 2 rows with 5 ints in each. You read it in the same
  order: <<amber>>seat[1][4]<</amber>> is row 1, column 4. That is the last one, because
  both count from 0.

# MULTIPLYING TWO MATRICES

  <<bold>>Matmul<</bold>> is short for matrix multiplication. One element of the result
  comes from one row of A and one column of B. Multiply the first with
  the first, the second with the second, and so on. Then add it all up.

      row of A       1   2   3
      column of B    4   5   6

      1*4 + 2*5 + 3*6 = 32

  As code, for row r of table P and column c of table Q:

      <<teal>>float<</teal>> total = <<blue>>0.0f<</blue>>;
      <<amber>>for<</amber>> (<<teal>>int<</teal>> j = <<blue>>0<</blue>>; j < <<blue>>3<</blue>>; ++j)
          total += P[r][j] * Q[j][c];

  j walks along the row in P and down the column in Q. So it stands in
  the second brackets of P, and in the first brackets of Q.

# TILE BY TILE

  A big matrix is stored in global memory, behind a pointer. It stands
  there row after row. Two pairs of brackets do not work on a pointer to
  float. So use the C++ formula: with n columns, the element in row r
  and column c has the index r * n + c.

  A matmul reads every element many times, and that is slow. So a block
  first loads a small square of A and a small square of B into shared
  memory. Such a square is called a <<bold>>tile<</bold>>. A block works like this:

      for each pair of tiles:
          every thread loads one element
            of A and one element of B
          barrier
          every thread does its sums
          barrier

  Which element does a thread load? Say a tile is 4 x 4, and t is the
  number of the tile. For A the tiles stand side by side: the row stays,
  and the column moves on. For B they stand one below the other: the
  column stays, and the row moves on. tx and ty are the thread's place
  in the tile.

      A  row stays
         column t * 4 + tx
      B  row t * 4 + ty
         column stays

  In tile 2, a thread with tx = 3 loads column 2 * 4 + 3, which is 11.
  To get the index of an element, put its row and its column into the
  formula r * n + c.

  When the row is a sum, put round brackets around it. Take row 2 * 4 + 1
  and 100 columns: <<amber>>(2 * 4 + 1) * 100 + c<</amber>>. Without the brackets only the 1
  is multiplied by 100. The column is just added, so it needs none.

# A SIZE KNOWN ONLY AT THE LAUNCH

  Sometimes you do not know the size of a shared row when you write the
  kernel. Then leave the brackets empty, and put <<amber>>extern<</amber>> in front:

      <<amber>>extern<</amber>> <<amber>>__shared__<</amber>> <<teal>>int<</teal>> pile[];

  <<amber>>extern<</amber>> says that the size is set somewhere else, namely in the launch.
  It is the third value there, and it counts bytes:

      tidy<<<8, 64, 64 * sizeof(int)>>>(
          keys);

  Here each block gets room for 64 ints, one for each thread. This is
  called <<bold>>dynamic<</bold>> shared memory: the size is set while the program runs.

# ONE EXTRA COLUMN: BANK CONFLICTS

  Shared memory has 32 doors. They are called <<bold>>banks<</bold>>. Elements that stand
  side by side are behind different doors: element 0 behind door 0,
  element 1 behind door 1, and so on. After 32 elements it starts again
  at door 0. This is for elements of 4 bytes, such as floats.

  The hardware runs a block in groups of 32 threads. Such a group is
  called a <<bold>>warp<</bold>>. All threads of a warp read at once. If they want
  different elements behind the same door, they have to queue. That is a
  <<bold>>bank conflict<</bold>>. If they all want the same element, one read serves
  them all.

  It happens when they read down a column of a table with 32 columns.
  One row further is 32 elements further, so it is the same door again.
  The cure is one extra column that nobody uses. This picture has only 4
  doors, to keep it small. It shows the door of each element:

      4 columns       5 columns
      0 1 2 3         0 1 2 3 0
      0 1 2 3         1 2 3 0 1
      0 1 2 3         2 3 0 1 2

  On the left, the first column is all door 0. On the right it is door
  0, then 1, then 2. So a tile of 16 x 16 becomes a table with 16 rows and
  17 columns.

  Reading down columns is needed to <<bold>>transpose<</bold>> a matrix, which means to
  swap its rows and columns.

# STEPPING OVER THE GRID

  Until now each thread had one element, so more data needed more
  blocks. There is another way. The grid keeps its size, and each thread
  does several elements. It starts at its own global index. From there
  it steps by the number of threads in the whole grid. A step like this
  is called a <<bold>>stride<</bold>>, and the loop is a <<bold>>grid-stride loop<</bold>>.

  With 4 threads in the grid and 10 elements:

      thread 0    0   4   8
      thread 1    1   5   9
      thread 2    2   6
      thread 3    3   7

  The number of threads in the whole grid is <<amber>>blockDim.x * gridDim.x<</amber>>:
  threads in a block, times blocks. Here is such a loop for the rows of
  an image, so it uses y:

      <<amber>>for<</amber>> (<<teal>>int<</teal>> y =
               blockIdx.y * blockDim.y
               + threadIdx.y;
           y < rows;
           y += blockDim.y * gridDim.y)
          row_sum[y] = <<blue>>0.0f<</blue>>;

  The test in the middle also stops the spare threads. So this kernel
  needs no other check.

  NEXT TIER: more about warps, and queues that let the GPU copy and
  calculate at the same time.

---

# EXAMPLE 1

  A block turns its piece of a row around. Each thread writes its
  element into shared memory and reads the one at the other end.

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> flip(<<amber>>const<</amber>> <<teal>>int<</teal>>* in,
                           <<teal>>int<</teal>>* out) {
          <<amber>>__shared__<</amber>> <<teal>>int<</teal>> hold[<<blue>>128<</blue>>];
          <<teal>>int<</teal>> k = blockIdx.x * blockDim.x
                + threadIdx.x;
          hold[threadIdx.x] = in[k];
          <<purple>>__syncthreads<</purple>>();
          <<teal>>int<</teal>> other = <<blue>>127<</blue>> - threadIdx.x;
          out[k] = hold[other];
      }

  <<dim>>It must be launched with 128 threads in each block. Without the
  barrier a thread may read a place that is not filled yet.<</dim>>

# EXAMPLE 2

  Four numbers in constant memory, filled by the host.

      <<amber>>__constant__<</amber>> <<teal>>int<</teal>> offsets[<<blue>>4<</blue>>];

      <<teal>>int<</teal>> h_set[<<blue>>4<</blue>>] = {<<blue>>0<</blue>>, <<blue>>1<</blue>>, <<blue>>3<</blue>>, <<blue>>7<</blue>>};
      <<purple>>cudaMemcpyToSymbol<</purple>>(
          offsets, h_set, <<amber>>sizeof<</amber>>(h_set));

  <<dim>>The first line stands outside any function, the others on the host.
  The sizeof of a built-in array is the size of the whole array: 16
  bytes here. If h_set were a pointer, sizeof(h_set) would be only the
  size of an address. Then write 4 * sizeof(int).<</dim>>

# EXAMPLE 3

  One element of an 8 x 8 matmul, from two tiles in shared memory.

      <<amber>>__shared__<</amber>> <<teal>>float<</teal>> P[<<blue>>8<</blue>>][<<blue>>8<</blue>>];
      <<amber>>__shared__<</amber>> <<teal>>float<</teal>> Q[<<blue>>8<</blue>>][<<blue>>8<</blue>>];
      <<teal>>float<</teal>> acc = <<blue>>0.0f<</blue>>;
      <<amber>>for<</amber>> (<<teal>>int<</teal>> j = <<blue>>0<</blue>>; j < <<blue>>8<</blue>>; ++j)
          acc += P[ty][j] * Q[j][tx];

  <<dim>>This multiplies row ty of P with column tx of Q. A real kernel fills
  both tiles first and then waits at a barrier.<</dim>>

# EXAMPLE 4

  Shared memory with a size from the launch. First the line inside the
  kernel, then the launch on the host.

      <<amber>>extern<</amber>> <<amber>>__shared__<</amber>> <<teal>>int<</teal>> scratch[];

      count_hits<<<20, size,
                   size * <<amber>>sizeof<</amber>>(<<teal>>int<</teal>>)>>>(
          d_keys, len);

# EXAMPLE 5

  A tile of 16 x 16 ints with one extra column, and a read down a column.

      <<amber>>__shared__<</amber>> <<teal>>int<</teal>> cell[<<blue>>16<</blue>>][<<blue>>17<</blue>>];
      <<teal>>int<</teal>> down = cell[tx][ty];

  <<dim>>tx is in the first brackets here. So threads that stand side by side
  read elements that stand one below the other.<</dim>>
