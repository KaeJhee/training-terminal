# A CREW OF THOUSANDS

  Been through CUDA? You know most of
  this. Type <<teal>>start hip beginner exam<</teal>>.

  Your C++ programs so far ran on the
  <<bold>>CPU<</bold>>, the main chip of the computer. It
  has a few very fast workers. A <<bold>>GPU<</bold>> is
  another chip. It has thousands of
  slower workers, and together they
  finish a big pile of small jobs much
  sooner.

  One worker is called a <<bold>>thread<</bold>>. All the
  threads get the same job, a <<bold>>kernel<</bold>>.
  That is one function, and every thread
  runs it from start to end. They work at
  the same time, each on its own piece:

      5000 parked cars, 5000 threads,
      one kernel: read how hot a car is

  <<bold>>HIP<</bold>> is AMD's C++ for GPUs. <<bold>>ROCm<</bold>> is the
  toolbox around it, with the compiler.
  You need no GPU here: you write the
  code, and this page checks it.

  Here is a very small kernel:

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> nap() {}

      <<amber>>__global__<</amber>>  this is a kernel
      <<teal>>void<</teal>>        it gives nothing back
      nap         its name
      ()          what it takes: nothing
      {}          the body, still empty

  Mind the first word: it has two
  underscores on each side.
