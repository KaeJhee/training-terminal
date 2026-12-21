# WHICH ONE IS MINE?

  All threads run the same kernel. So how
  does each one find its own place in the
  row? CUDA gives it three numbers:

      <<amber>>blockIdx<</amber>>.x    my block's number
      <<amber>>threadIdx<</amber>>.x   my place in my block
      <<amber>>blockDim<</amber>>.x    threads in each block

  Idx is short for index: which one. Dim
  is short for dimension: how big. Blocks
  and places are counted from 0.

  blockIdx is a small bundle of numbers.
  The dot picks one: blockIdx.x is the
  one called x. For a single row of data
  you only need x.

  To find your place in the row, skip all
  the blocks before yours. Then add your
  place in your own block:

      <<dim>>100 threads in each block<</dim>>
      <<dim>>I am in block 3, at place 7<</dim>>

      3 * 100 + 7   my place is 307

  Last, a few words that tasks use:

      <<bold>>declare<</bold>>     write the kernel itself
      <<bold>>launch<</bold>>      start it from the host
      <<bold>>takes<</bold>>       what stands in the ( )
      <<bold>>empty body<</bold>>  nothing between { }
