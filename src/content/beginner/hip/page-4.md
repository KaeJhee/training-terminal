# WHICH ONE IS MINE?

  All threads run the same kernel. To
  find its own piece of the row, each one
  asks for its numbers:

      <<amber>>blockIdx<</amber>>.x   which block I am in
      <<amber>>threadIdx<</amber>>.x  my place in that block
      <<amber>>blockDim<</amber>>.x   threads in each block
      <<amber>>gridDim<</amber>>.x    blocks in the grid

  Idx is short for index: which one. It
  counts from 0. Dim is short for
  dimension: how many.

  blockIdx is a small bundle of numbers.
  The dot picks one of them, the one
  called x. A single row needs only x.

  Now find your place in the whole row.
  Say you are in block 2, at place 30,
  and each block has 192 threads:

      blocks before mine: 0 and 1
      skip them:   2 * 192 = 384
      then add my place:  384 + 30 = 414

  The same as code, for every thread:

      <<teal>>int<</teal>> skip = <<amber>>blockIdx<</amber>>.x * <<amber>>blockDim<</amber>>.x;
      <<teal>>int<</teal>> mine = skip + <<amber>>threadIdx<</amber>>.x;

  Four words that tasks use:

      <<bold>>declare<</bold>>     write the kernel itself
      <<bold>>launch<</bold>>      start it from the host
      <<bold>>takes<</bold>>       what stands in the ( )
      <<bold>>empty body<</bold>>  nothing between { }
