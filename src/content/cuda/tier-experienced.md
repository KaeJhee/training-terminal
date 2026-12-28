# CUDA · TIER 4 CONCEPTS (EXPERIENCED)

  Your kernels give right results by now. This tier is about speed: how
  the threads really run, how they read memory, and how the GPU copies
  and calculates at the same time.

# WARPS AND LANES

  The GPU never runs one thread alone. You have met the <<bold>>warp<</bold>>, a group of
  32 threads of one block. Threads 0 to 31 are warp 0, threads 32 to 63
  are warp 1. The place of a thread in its warp is its <<bold>>lane<</bold>>, from 0 to
  31.

  You find both as you found the row and the column of an index. Here it
  is with groups of 4:

      thread       0  1  2  3  4  5  6  7
      thread / 4   0  0  0  0  1  1  1  1
      thread % 4   0  1  2  3  0  1  2  3

  The division gives the group, and the remainder gives the place in it.
  For warps the number is 32.

  The threads of a warp usually go in step: the GPU carries out one
  instruction at a time for all of them. An <<amber>>if<</amber>> can send some of them one way and
  the rest another way. Then the warp goes both ways, one after the
  other, and some threads wait each time. This is called <<bold>>divergence<</bold>>,
  and it costs time.

# READING SIDE BY SIDE

  A warp reads 32 elements at once. The GPU fetches them from global
  memory in pieces of 32, 64 or 128 bytes. We count in pieces of 32
  here, which is 8 floats. When the 32 floats stand side by side, 4
  pieces are enough. When they are far apart, it needs up to 32 pieces,
  and that is much slower. Reads that share few pieces are called
  <<bold>>coalesced<</bold>>.

  So threads that stand side by side should read elements that stand
  side by side. In a matrix that is stored row after row, those are the
  elements of one row: same row, next column. That is why the column
  should follow <<amber>>threadIdx.x<</amber>>. The index itself is the C++ formula that
  you know: skip the full rows before yours, then add the column.

# QUEUES FOR THE GPU: STREAMS

  A <<bold>>stream<</bold>> is a queue of work for the GPU. The work in one stream is
  done in order, one thing after the other. Work in two different
  streams may run at the same time. So one stream can copy new data
  while a kernel runs in another.

  The type is <<teal>>cudaStream_t<</teal>>. A variable of this type is empty at first.
  <<purple>>cudaStreamCreate<</purple>> makes the stream and writes it into your variable. So
  it needs the address, with &, just as <<purple>>cudaMalloc<</purple>> needs the address of
  a pointer. Its status is the only thing that comes back.

  To launch a kernel in a stream, name the stream as the fourth value.
  The third value is still the size of the shared memory in bytes. You
  cannot leave it out, so write 0 when the kernel needs none:

      wax<<<8, 64, 0, work>>>(car, <<blue>>512<</blue>>);

  This launches wax in the stream named work.

# COPIES THAT DO NOT WAIT

  As a rule, <<purple>>cudaMemcpy<</purple>> keeps the host waiting until the copy is
  done. <<purple>>cudaMemcpyAsync<</purple>> puts the copy into a stream, and the host
  goes on at once. It takes the four things you know: where to, where from, bytes
  and direction. The stream is the fifth and comes last.

  There is one condition. Such a copy runs beside a kernel only if the
  row on the host is <<bold>>pinned<</bold>>. That is memory which the system promises
  not to move. It is also called page-locked. You get it from
  <<purple>>cudaMallocHost<</purple>>, which is called like <<purple>>cudaMalloc<</purple>>: first the address of
  your pointer, then the bytes.

      <<teal>>int<</teal>>* h_ids;
      <<purple>>cudaMallocHost<</purple>>(&h_ids,
                     <<blue>>300<</blue>> * <<amber>>sizeof<</amber>>(<<teal>>int<</teal>>));

  This makes room on the host, not on the device. <<purple>>cudaFreeHost<</purple>>(h_ids)
  gives it back.

# HOW FULL IS THE GPU: OCCUPANCY

  A GPU is built from many small processors, called SMs. Each SM holds
  many warps ready. When one warp waits for memory, the SM goes on with
  another. <<bold>>Occupancy<</bold>> tells how many warps it holds, compared with the
  most that it can hold. If each thread needs a lot of memory for its
  variables, fewer warps fit.

  You can ask which block size would fill an SM best:

      <<teal>>int<</teal>> fewest = <<blue>>0<</blue>>;
      <<teal>>int<</teal>> best = <<blue>>0<</blue>>;
      <<purple>>cudaOccupancyMaxPotentialBlockSize<</purple>>(
          &fewest, &best, wax, <<blue>>1024<</blue>>, <<blue>>0<</blue>>);

  The call takes five things, in this order:

      &fewest  gets the smallest grid
      &best    gets the block size
      wax      the kernel, only its name
      1024     dynamic shared memory of a
               block, in bytes
      0        a limit for the threads in
               a block, 0 means none

  The first two are addresses, because the call writes into them. The
  kernel stands there without round brackets, because you do not start
  it.

  You can also make a promise to the compiler. <<amber>>__launch_bounds__(64)<</amber>>
  says that a block of this kernel never has more than 64 threads. The
  compiler can then use the memory for variables better. The promise
  stands between <<teal>>void<</teal>> and the name:

      <<amber>>__global__<</amber>> <<teal>>void<</teal>>
      <<amber>>__launch_bounds__<</amber>>(<<blue>>64<</blue>>)
      wax(<<teal>>int<</teal>>* car, <<teal>>int<</teal>> count) {
          <<teal>>int<</teal>> k = blockIdx.x * blockDim.x
                + threadIdx.x;
          <<amber>>if<</amber>> (k < count) car[k] = <<blue>>1<</blue>>;
      }

  A launch of wax with more threads in a block fails.

# TIMING THE GPU: EVENTS

  The host cannot simply look at its clock, because a launch does not
  wait. So the GPU notes the time itself. An <<bold>>event<</bold>> is such a time mark.
  Its type is <<teal>>cudaEvent_t<</teal>>.

      <<teal>>cudaEvent_t<</teal>> t0;
      <<purple>>cudaEventCreate<</purple>>(&t0);
      <<purple>>cudaEventRecord<</purple>>(t0);

  The second line makes the event. The third puts it into the queue of
  work, and the GPU notes the time when it gets there. You record one
  event before the kernel and one after it, say t1. Then
  <<purple>>cudaEventSynchronize<</purple>>(t1) makes the host wait for the second one.

  Now you can ask for the time between the two:

      <<teal>>float<</teal>> took = <<blue>>0.0f<</blue>>;
      <<purple>>cudaEventElapsedTime<</purple>>(
          &took, t0, t1);

  First comes the address of a float, then the first event, then the
  second. The call writes the time into your float, in thousandths of a
  second (milliseconds).

# SEVERAL NUMBERS IN ONE READ

  CUDA has small bundles of numbers. A <<teal>>float4<</teal>> is four floats, called x,
  y, z and w. An <<teal>>int2<</teal>> is two ints, x and y. The GPU reads a whole bundle
  in one go, and that is faster than reading its numbers one by one.

  But your data is a plain row of floats or ints. To read it in bundles,
  you tell the compiler to look at the same memory in another way.
  <<amber>>reinterpret_cast<</amber>> does that. It changes no number, only the type of the
  pointer. Here ids is a <<amber>>const int*<</amber>>:

      <<teal>>int2<</teal>> pair =
          <<amber>>reinterpret_cast<</amber>><const <<teal>>int2<</teal>>*>(
              ids)[<<blue>>3<</blue>>];

      <const int2*>  as a row of int2
      (ids)          this is the pointer
      [3]            take bundle 3

  The index counts bundles, not ints. So bundle 3 holds ids[6] and
  ids[7]. Keep the <<amber>>const<</amber>>: a row that is only read stays so, and without
  it the compiler refuses the line.

  The address must fit the size of the bundle. For a float4 it must be a
  multiple of 16. The start of a row from <<purple>>cudaMalloc<</purple>> always is.

  NEXT TIER: lanes that read from each other, many threads that add to
  one number, and the part of the GPU that multiplies matrices.

---

# EXAMPLE 1

  Is this the first thread of its warp?

      <<teal>>int<</teal>> spot = threadIdx.x % warpSize;
      <<teal>>int<</teal>> which = threadIdx.x / warpSize;
      <<teal>>bool<</teal>> first = spot == <<blue>>0<</blue>>;

  <<dim>>warpSize is a name that CUDA gives you in GPU code. It is 32.<</dim>>

# EXAMPLE 2

  The start of row y in slice z of a stack of images, stored one image
  after the other.

      <<teal>>int<</teal>> start = (z * rows + y) * cols;

  <<dim>>Add x to get one pixel. When x follows threadIdx.x, the reads stand
  side by side.<</dim>>

# EXAMPLE 3

  Two streams: one works on this batch, the other brings in the next. A
  batch is one portion of the data.

      <<teal>>cudaStream_t<</teal>> work, load;
      <<purple>>cudaStreamCreate<</purple>>(&work);
      <<purple>>cudaStreamCreate<</purple>>(&load);
      wax<<<8, 64, 0, work>>>(now, <<blue>>512<</blue>>);
      <<purple>>cudaMemcpyAsync<</purple>>(
          d_next, h_next,
          <<blue>>512<</blue>> * <<amber>>sizeof<</amber>>(<<teal>>int<</teal>>),
          cudaMemcpyHostToDevice, load);
      <<purple>>cudaStreamSynchronize<</purple>>(work);
      <<purple>>cudaStreamSynchronize<</purple>>(load);

  <<dim>>cudaStreamSynchronize waits for one stream only. h_next must be
  pinned.<</dim>>

# EXAMPLE 4

  Copy a result back without waiting, then wait for that stream.

      <<purple>>cudaMemcpyAsync<</purple>>(
          h_ids, d_ids,
          len * <<amber>>sizeof<</amber>>(<<teal>>int<</teal>>),
          cudaMemcpyDeviceToHost, load);
      <<purple>>cudaStreamSynchronize<</purple>>(load);

# EXAMPLE 5

  Time a kernel from start to end.

      <<teal>>cudaEvent_t<</teal>> t0, t1;
      <<purple>>cudaEventCreate<</purple>>(&t0);
      <<purple>>cudaEventCreate<</purple>>(&t1);
      <<purple>>cudaEventRecord<</purple>>(t0);
      wax<<<8, 64>>>(car, <<blue>>512<</blue>>);
      <<purple>>cudaEventRecord<</purple>>(t1);
      <<purple>>cudaEventSynchronize<</purple>>(t1);
      <<teal>>float<</teal>> took = <<blue>>0.0f<</blue>>;
      <<purple>>cudaEventElapsedTime<</purple>>(
          &took, t0, t1);

# EXAMPLE 6

  An if that costs nothing extra, because a whole warp goes the same
  way.

      <<amber>>if<</amber>> (threadIdx.x / <<blue>>32<</blue>> == <<blue>>0<</blue>>)
          data[threadIdx.x] = <<blue>>0<</blue>>;

  <<dim>>Warp 0 goes in, all other warps go past. With threadIdx.x % 32 each
  warp would be split.<</dim>>
