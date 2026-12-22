# CUDA · TIER 5 CONCEPTS (MASTER)

  The last tier shows the building blocks of fast kernels. Many threads
  work out one number together, and a special part of the GPU multiplies
  matrices.

# LANES THAT TALK: SHUFFLES

  The lanes of a warp can read each other's variables. No shared memory
  is needed for that. Such a read is called a <<bold>>shuffle<</bold>>. There are three:

      __shfl_down_sync(mask, v, d)
        v of the lane d places up: with
        d = 8, lane 3 reads lane 11
      __shfl_xor_sync(mask, v, d)
        v of a partner d places away,
        and the partner reads yours
      __shfl_sync(mask, v, n)
        v of lane n, for every lane

  v is the variable. Every lane has its own value in it.

  The <<bold>>mask<</bold>> names the lanes that take part. You nearly always write
  <<amber>>0xffffffff<</amber>>. That is a number written in base 16, and it stands
  for 32 ones, a one for each lane. So all 32 lanes take part, and all
  of them must reach the call.

  A lane that gets no value from another lane, because there is none so
  far up, gets its own value back.

# ADDING UP A WARP

  With shuffles a warp adds up 32 values in 5 steps. Here is the idea
  with 4 lanes and the values 5, 2, 7 and 1. In each step a lane adds
  the value of the lane d places up:

      lane          0    1    2    3
      start         5    2    7    1
      d = 2        12    3
      d = 1        15

  Lane 0 takes 7 from lane 2, and that makes 12. Lane 1 takes 1 from
  lane 3, and that makes 3. Then lane 0 takes 3 from lane 1. Now lane 0
  has the total, 15. The other lanes hold numbers that mean nothing.

  For 32 lanes, d is 16, then 8, 4, 2 and 1. A loop can halve it:
  <<amber>>d /= 2<</amber>>. After 1 comes 0, because 1 / 2 between whole numbers is 0. So
  the loop runs while d > 0. This one only counts its rounds:

      <<teal>>int<</teal>> rounds = <<blue>>0<</blue>>;
      <<amber>>for<</amber>> (<<teal>>int<</teal>> d = <<blue>>16<</blue>>; d > <<blue>>0<</blue>>; d /= <<blue>>2<</blue>>)
          ++rounds;       <<dim>>// 5 at the end<</dim>>

  The same loop finds the largest value, if you keep the larger one with
  <<purple>>fmaxf<</purple>> in each step.

# THE SAME ANSWER ON EVERY LANE

  Sometimes every lane needs the result, not only lane 0. There are two
  ways.

  One: when lane 0 has it, hand it to all. <<purple>>__shfl_sync<</purple>> with lane 0 as
  the last value gives every lane the v of lane 0. You put it back into
  the same variable with <<amber>>=<</amber>>.

  Two: use <<purple>>__shfl_xor_sync<</purple>> in the loop. The lanes then trade in pairs.
  With d = 16, lane 0 trades with lane 16, lane 1 with lane 17, and so
  on. Both partners get the value of the other. So after d = 1 all 32
  lanes have the same result. This pattern is called a <<bold>>butterfly<</bold>>.

# MANY THREADS, ONE NUMBER: ATOMICS

  Say all threads add to one counter in global memory. To add, a thread
  reads the old value, adds, and writes the new one. Two threads can
  read the same old value. Then one of the two additions is lost. This
  is called a <<bold>>race<</bold>>.

  <<purple>>atomicAdd<</purple>> does all three steps in one go, and no other thread gets in
  between:

      <<purple>>atomicAdd<</purple>>(&seen[<<blue>>2<</blue>>], <<blue>>1<</blue>>);

  It takes the address of the number, and what to add. A pointer is an
  address already, so it needs no &. <<purple>>atomicMax<</purple>> works the same way and
  keeps the larger value.

  Threads that change the same number have to queue for it. So let a
  block work out its own part first. Then only one thread of the block
  does the atomic, for example the one whose <<amber>>threadIdx.x<</amber>> is 0.

# ADDING UP A BLOCK

  A block can add up a shared row in the same way as a warp. In each
  step the first half of the threads adds in the second half:

      start     5  2  7  1  4  6  3  8
      s = 4     9  8 10  9
      s = 2    19 17
      s = 1    36

  With s = 4, thread 0 adds element 0 + 4 to its own, thread 1 adds
  element 1 + 4, and so on. Only the threads with a place below s have
  work in this step. The others do nothing.

  After each step comes <<purple>>__syncthreads<</purple>>(), because the next step reads
  what this one wrote. The barrier must stand behind the <<amber>>if<</amber>> and not
  inside it. All threads have to reach it, also those with no work.

  s starts at half of <<amber>>blockDim.x<</amber>>. That number has the type <<teal>>unsigned int<</teal>>,
  a whole number that is never negative, so s gets this type too.

  This works when the number of threads in a block is 2, 4, 8 and so on,
  always doubled, such as 256. With 100 threads some elements would be
  left out, because half of an odd number is rounded down.

# SMALL FLOATS

  A <<teal>>__half<</teal>> is a float of only 2 bytes. It keeps fewer digits, but it
  takes half the room, so twice as many fit through the same pipe. The
  type also has a short name, <<teal>>half<</teal>>.

  A function turns a float into a half, and another one turns it back:

      <<teal>>__half<</teal>> small = <<purple>>__float2half<</purple>>(<<blue>>1.5f<</blue>>);
      <<teal>>float<</teal>> back = <<purple>>__half2float<</purple>>(small);

  Read the names with the 2 as "to": float to half, half to float. The
  type and the functions come from the header <<amber>><cuda_fp16.h><</amber>>.

# TENSOR CORES

  <<bold>>Tensor Cores<</bold>> are a part of the GPU that multiplies two small matrices
  in one go. A whole warp uses them together. In CUDA you reach them
  through a set of tools called WMMA. Their names begin with <<amber>>wmma::<</amber>>, as
  the names of the C++ library begin with <<amber>>std::<</amber>>. The header is <<amber>><mma.h><</amber>>.

  The matrices are tiles of 16 x 16. A tile must be put into a <<bold>>fragment<</bold>>
  first. That is a variable in which each lane of the warp holds a part
  of the tile. Its type is long, but every piece has a meaning:

      wmma::fragment<
          wmma::matrix_b, <<blue>>16<</blue>>, <<blue>>16<</blue>>, <<blue>>16<</blue>>,
          <<teal>>half<</teal>>, wmma::col_major> right;

      wmma::matrix_b   what it is for
      16, 16, 16       sizes of the tiles
      half             type of an element
      wmma::col_major  how it is stored
      right            its name

  There are three jobs. <<amber>>wmma::matrix_a<</amber>> is the left matrix and
  <<amber>>wmma::matrix_b<</amber>> the right one. <<amber>>wmma::accumulator<</amber>> is the tile that
  collects the result.

  For the first two you say how the tile is stored: <<amber>>wmma::row_major<</amber>> is
  row after row, <<amber>>wmma::col_major<</amber>> is column after column. The accumulator
  has no such last piece. Its elements are mostly float, because long
  sums need more digits.

      wmma::fragment<
          wmma::accumulator, <<blue>>16<</blue>>, <<blue>>16<</blue>>, <<blue>>16<</blue>>,
          half> sums;

  This one collects its sums in half.

# WORKING WITH FRAGMENTS

  A new fragment holds garbage. You fill it with one of these:

      wmma::load_matrix_sync
          reads a tile from memory
      wmma::fill_fragment(sums, 1.0f)
          puts one value in every element

  Then comes the matmul. <<amber>>wmma::mma_sync(d, a, b, c)<</amber>> works out d = a x b
  + c. The goal d comes first, then the two matrices, left before right,
  then the accumulator that is added.

      wmma::<<purple>>mma_sync<</purple>>(
          next, left, right, sums);

  Here the result goes to next, and sums stays as it was. You may also
  name the same fragment first and last. Then the product is added to
  what it holds already. At the end <<amber>>wmma::store_matrix_sync<</amber>> writes the
  result to memory.

# COUNTING THE WORK

  To judge the speed of a kernel you count its work. One multiplication
  or one addition of decimal numbers is a <<bold>>FLOP<</bold>>.

  Take the matmul of two n x n matrices. It has n * n results. For each
  one you multiply n times and add n times. Together that is 2 * n * n *
  n FLOPs.

  This number gets big. An <<teal>>int<</teal>> ends near 2.1 billion, and n = 1100 is
  already too much for it. The result is then a wrong number, and nobody
  warns you. This is called <<bold>>overflow<</bold>>. It does not help to put the result
  into a double, because the ints are multiplied first.

  So let the sum start with a double. C++ multiplies from left to right,
  and a double times an int is a double:

      <<teal>>int<</teal>> side = <<blue>>40000<</blue>>;
      <<teal>>double<</teal>> bytes = <<blue>>4.0<</blue>> * side * side;

  This counts the bytes of a matrix of floats, 40000 x 40000. All of it
  is worked out in double, so nothing overflows.

  This is the last tier. The examples end with a look at what you can
  measure and where to go next.

---

# EXAMPLE 1

  The largest value of a warp, in lane 0.

      <<amber>>for<</amber>> (<<teal>>int<</teal>> d = <<blue>>16<</blue>>; d > <<blue>>0<</blue>>; d /= <<blue>>2<</blue>>)
          best = <<purple>>fmaxf<</purple>>(best,
                       <<purple>>__shfl_down_sync<</purple>>(
                           <<blue>>0xffffffff<</blue>>,
                           best, d));

# EXAMPLE 2

  The sum of a warp, on every lane.

      <<amber>>for<</amber>> (<<teal>>int<</teal>> d = <<blue>>16<</blue>>; d > <<blue>>0<</blue>>; d /= <<blue>>2<</blue>>)
          all += <<purple>>__shfl_xor_sync<</purple>>(
              <<blue>>0xffffffff<</blue>>, all, d);

  <<dim>>All 32 lanes get exactly the same total.<</dim>>

# EXAMPLE 3

  Hand the value of lane 31 to the whole warp.

      tail = <<purple>>__shfl_sync<</purple>>(<<blue>>0xffffffff<</blue>>,
                         tail, <<blue>>31<</blue>>);

# EXAMPLE 4

  Keep the largest result of all blocks, with one atomic for each block.

      <<amber>>if<</amber>> (threadIdx.x == <<blue>>0<</blue>>)
          <<purple>>atomicMax<</purple>>(peak, block_peak);

  <<dim>>peak is an int* and block_peak an int. atomicMax takes whole numbers,
  not floats.<</dim>>

# EXAMPLE 5

  The largest element of a shared row.

      <<teal>>unsigned<</teal>> <<teal>>int<</teal>> me = threadIdx.x;
      <<teal>>unsigned<</teal>> <<teal>>int<</teal>> h = blockDim.x / <<blue>>2<</blue>>;
      <<amber>>for<</amber>> (; h > <<blue>>0<</blue>>; h /= <<blue>>2<</blue>>) {
          <<amber>>if<</amber>> (me < h)
              top[me] = <<purple>>fmaxf<</purple>>(
                  top[me], top[me + h]);
          <<purple>>__syncthreads<</purple>>();
      }

  <<dim>>The first part of this for is empty, because h has its start value
  already. The number of threads in a block must be a power of 2, such
  as 256. Otherwise some elements are left out.<</dim>>

# EXAMPLE 6

  Load the right tile, multiply, and store the result.

      wmma::<<purple>>load_matrix_sync<</purple>>(
          right, b_tile, <<blue>>16<</blue>>);
      wmma::<<purple>>mma_sync<</purple>>(
          next, left, right, sums);
      wmma::<<purple>>store_matrix_sync<</purple>>(
          out_tile, next, <<blue>>16<</blue>>,
          wmma::mem_row_major);

  <<dim>>The 16 says how far it is from the start of one column or row to the
  next one in memory.<</dim>>

# EXAMPLE 7

  How much work is there for each byte? Two rows of n floats are added
  into a third.

      <<teal>>int<</teal>> n = <<blue>>1000<</blue>>;
      <<teal>>double<</teal>> bytes = <<blue>>3.0<</blue>> * n
                   * <<amber>>sizeof<</amber>>(<<teal>>float<</teal>>);
      <<teal>>double<</teal>> work = n / bytes;

  <<dim>>bytes is 12000: two rows are read, one is written. So there is only
  1/12 FLOP for each byte. Such a kernel waits for memory most of the
  time. A big matmul has far more work for each byte, so there the
  arithmetic sets the pace.<</dim>>

# EXAMPLE 8

  Where to go next.

  <<dim>>Nsight Systems and Nsight Compute are NVIDIA's tools that show where
  the time goes: measure before you change anything. cuBLAS and cuDNN
  are libraries with ready-made fast kernels for matmuls and image
  filters.<</dim>>
