# ONE FAST WORKER, OR THOUSANDS

  Your C++ programs so far ran on the
  <<bold>>CPU<</bold>>, the main chip of the computer. A
  CPU has a few workers, and each of them
  is very fast.

  A <<bold>>GPU<</bold>> is a second chip. It was first
  made to draw pictures. It has thousands
  of workers. Each one is slower, but
  together they finish a big pile of
  small jobs much sooner.

  One worker is called a <<bold>>thread<</bold>>. All the
  threads get the same job card. It is
  called a <<bold>>kernel<</bold>>: one function that
  every thread runs from start to end.
  They all work at the same time, and
  each one takes its own piece of the
  data.

      a thousand dusty cars, a thousand
      threads, one job card: wash a car

  That works well when no piece has to
  wait for another. When each step needs
  the answer of the step before, one fast
  worker is better.

  <<bold>>CUDA<</bold>> is the C++ you know plus a few new
  words, for GPUs made by NVIDIA. You do
  not need a GPU here: you read and write
  the code, and this page checks it.
