# CUDA · TIER 2 CONCEPTS (AMATEUR)

  In this tier you write whole kernels, and the lines on the host that
  feed them. The questions work on rows of floats, as many programs on a
  GPU do.

# THE SPARE THREADS

  The number of blocks is rounded up. So there are often more threads
  than elements. 1000 elements with blocks of 256 need 4 blocks, and
  that is 1024 threads. The last 24 have no element. Without a check
  they read and write behind the end of the row. That memory is not
  theirs. The results can be wrong, or the program fails.

  So every thread first asks: is my index inside the row?

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> fade(<<teal>>float<</teal>>* lamp,
                           <<teal>>int<</teal>> count) {
          <<teal>>int<</teal>> k = blockIdx.x * blockDim.x
                + threadIdx.x;
          <<amber>>if<</amber>> (k < count)
              lamp[k] = <<blue>>0.0f<</blue>>;
      }

  It must be < and not <=. The indices of 1000 elements go from 0 to
  999.

  There is a second way: the spare threads leave early.

      <<amber>>if<</amber>> (k >= count) <<amber>>return<</amber>>;
      lamp[k] = <<blue>>0.0f<</blue>>;

  <<amber>>return;<</amber>> ends the work of this one thread. No value stands behind it,
  because a kernel gives nothing back. Only threads with an element
  reach the next line.

# ROWS THAT ARE ONLY READ

  A kernel can take several rows, each with its own pointer. Put <<amber>>const<</amber>>
  in front of a row that the kernel only reads:

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> copy_row(
          <<amber>>const<</amber>> <<teal>>float<</teal>>* from, <<teal>>float<</teal>>* to,
          <<teal>>int<</teal>> count) {}

  Now the compiler refuses any line that writes into from. When a task
  shows <<amber>>const<</amber>> in front of a pointer, your answer needs it too.

# MEMORY OF ITS OWN

  The GPU has its own memory. A kernel cannot read a row that is stored
  in the memory of the host. So a program does five things:

      1  make room on the device
      2  copy the data in
      3  launch the kernel
      4  copy the result back
      5  give the room back

  You often see names such as <<amber>>d_gas<</amber>> and <<amber>>h_gas<</amber>>. The d is short for device
  and the h for host. They are normal names, and they help you to keep
  the two sides apart.

# COUNTING IN BYTES

  Memory is measured in <<bold>>bytes<</bold>>. A float takes 4 bytes, and so does an
  int. A double takes 8. An <<teal>>unsigned int<</teal>> is an int that is never
  negative, and it takes 4 as well. You need not remember that, because
  <<amber>>sizeof<</amber>> tells you: <<amber>>sizeof(float)<</amber>> is 4.

  All calls that work on memory want a size in bytes. That is the number
  of elements times the size of one:

      200 * sizeof(float)    800 bytes

  Write <<amber>>sizeof(float)<</amber>> and not 4. Then everybody can see what is counted.

# MAKING ROOM: CUDAMALLOC

      <<teal>>float<</teal>>* d_gas;
      <<purple>>cudaMalloc<</purple>>(&d_gas,
                 <<blue>>200<</blue>> * <<amber>>sizeof<</amber>>(<<teal>>float<</teal>>));

  The first line makes a pointer. It points to nothing useful yet. Then
  <<purple>>cudaMalloc<</purple>> finds room for 200 floats on the device. It has to write
  the place of that room into your pointer. For that it needs the
  address of d_gas itself, so you write <<amber>>&d_gas<</amber>>. You know this & from C++
  pointers.

  So the pointer does not come back from the call. What comes back is a
  status. You can keep it, as you did with <<purple>>cudaDeviceSynchronize<</purple>>:

      <<teal>>cudaError_t<</teal>> state = <<purple>>cudaMalloc<</purple>>(
          &d_gas, <<blue>>200<</blue>> * <<amber>>sizeof<</amber>>(<<teal>>float<</teal>>));

  At the end, <<purple>>cudaFree<</purple>>(d_gas) gives the room back.

# COPYING IN AND BACK

  <<purple>>cudaMemcpy<</purple>> copies a row from one memory to the other. It takes four
  things: where to, where from, how many bytes, and the direction.

      <<purple>>cudaMemcpy<</purple>>(d_gas, h_gas,
                 <<blue>>200<</blue>> * <<amber>>sizeof<</amber>>(<<teal>>float<</teal>>),
                 cudaMemcpyHostToDevice);

  The goal comes first, as it does in <<amber>>a = b<</amber>>. The last name says it in
  words: host to device. For the way back there is
  <<amber>>cudaMemcpyDeviceToHost<</amber>>. Then the host row is the goal, so it stands
  first.

  The copy waits until the kernels before it are done. So you need no
  <<purple>>cudaDeviceSynchronize<</purple>>() before you copy a result back.

# FILLING WITH ZEROS

  <<purple>>cudaMemset<</purple>> sets a whole row on the device to zero:

      <<purple>>cudaMemset<</purple>>(d_gas, <<blue>>0<</blue>>,
                 <<blue>>200<</blue>> * <<amber>>sizeof<</amber>>(<<teal>>float<</teal>>));

  It takes the pointer, a value and the number of bytes. The value goes
  into every byte, not into every float. When all bytes of a float are
  0, the float is 0 as well. So 0 is the value to use here, and it is a
  whole number. With a 1 you would not get rows of 1.0.

# ONE POINTER FOR BOTH SIDES

  <<purple>>cudaMallocManaged<</purple>> is called just like <<purple>>cudaMalloc<</purple>>: first the address of
  your pointer, then the bytes. But host and device can both use the
  memory that you get. The system moves the data to the side that needs
  it, so there is nothing to copy. This is called <<bold>>unified memory<</bold>>, or
  managed memory.

  One rule stays. Before the host reads what a kernel wrote, it calls
  <<purple>>cudaDeviceSynchronize<</purple>>(). At the end, <<purple>>cudaFree<</purple>> gives this
  room back too.

# DID IT WORK: ERRORS

  <<purple>>cudaMalloc<</purple>>, <<purple>>cudaMemcpy<</purple>> and the others give back a status of the type
  <<teal>>cudaError_t<</teal>>. The value <<amber>>cudaSuccess<</amber>> means: no error. So you ask with <<amber>>!=<</amber>>
  whether something went wrong.

      <<teal>>cudaError_t<</teal>> state =
          <<purple>>cudaFree<</purple>>(d_gas);
      <<amber>>if<</amber>> (state != cudaSuccess)
          std::cerr << <<green>>"not freed\n"<</green>>;

  <<amber>>std::cerr<</amber>> shows text just like <<amber>>std::cout<</amber>>. It is the place for error
  messages.

  A launch gives nothing back, so you cannot keep its status. Instead
  you call <<purple>>cudaGetLastError<</purple>>() right after it. It gives back a
  <<teal>>cudaError_t<</teal>> like the others. That tells you whether the launch was
  refused, for example because its blocks were too big.

  A status is only a number inside. <<purple>>cudaGetErrorString<</purple>>(state) turns it
  into a text that you can read.

# CHANGING A ROW IN PLACE

  A kernel can read an element and put the new value into the same
  place. The old value is gone then. This is called working <<bold>>in place<</bold>>.

      <<amber>>if<</amber>> (k < count) lamp[k] *= <<blue>>0.5f<</blue>>;

  Two functions help you to choose between floats. <<purple>>fmaxf<</purple>> gives the
  larger of two values, and <<purple>>fminf<</purple>> gives the smaller one.

      fmaxf(21.0f, 35.0f)   35
      fmaxf(-4.0f, 0.0f)     0
      fminf(21.0f, 35.0f)   21

  Look at the second line. The larger of a value and 0 is never
  negative. That is all that <<bold>>relu<</bold>> does: it keeps positive numbers and
  turns negative ones into 0. You will meet it often in GPU code.

# A MATRIX IN ONE ROW

  You know from C++ how a matrix is stored: row after row, in one long
  row of numbers. There you went from row and column to the index. A
  kernel often needs the way back, because each thread starts with an
  index.

  Here the matrix has 3 columns:

      index        0  1  2  3  4  5
      index / 3    0  0  0  1  1  1
      index % 3    0  1  2  0  1  2

  So <<amber>>k / cols<</amber>> is the row, and <<amber>>k % cols<</amber>> is the column.

  Here is a use for the column. A <<bold>>bias<</bold>> is a number that is added to every
  value of one column. The biases stand in a short list of their own,
  one for each column of the matrix. The right one for element k is
  <<amber>>bias[k % cols]<</amber>>.

  NEXT TIER: a small, fast memory that the threads of a block share, and
  how they wait for each other.

---

# EXAMPLE 1

  The host side of a whole program. h_gas holds count floats on the
  host.

      <<teal>>float<</teal>>* d_gas;
      <<purple>>cudaMalloc<</purple>>(&d_gas,
                 count * <<amber>>sizeof<</amber>>(<<teal>>float<</teal>>));
      <<purple>>cudaMemcpy<</purple>>(d_gas, h_gas,
                 count * <<amber>>sizeof<</amber>>(<<teal>>float<</teal>>),
                 cudaMemcpyHostToDevice);
      fade<<<(count + 255) / 256, 256>>>(
          d_gas, count);
      <<purple>>cudaMemcpy<</purple>>(h_gas, d_gas,
                 count * <<amber>>sizeof<</amber>>(<<teal>>float<</teal>>),
                 cudaMemcpyDeviceToHost);
      <<purple>>cudaFree<</purple>>(d_gas);

  <<dim>>Room, copy in, launch, copy back, free. The second copy waits for
  fade.<</dim>>

# EXAMPLE 2

  Three rows: two are only read, the third gets the result.

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> vec_sub(
          <<amber>>const<</amber>> <<teal>>int<</teal>>* p, <<amber>>const<</amber>> <<teal>>int<</teal>>* q,
          <<teal>>int<</teal>>* diff, <<teal>>int<</teal>> count) {
          <<teal>>int<</teal>> k = blockIdx.x * blockDim.x
                + threadIdx.x;
          <<amber>>if<</amber>> (k < count)
              diff[k] = p[k] - q[k];
      }

# EXAMPLE 3

  Room for ints, with a check.

      <<teal>>int<</teal>>* d_ids;
      <<teal>>cudaError_t<</teal>> state = <<purple>>cudaMalloc<</purple>>(
          &d_ids, count * <<amber>>sizeof<</amber>>(<<teal>>int<</teal>>));
      <<amber>>if<</amber>> (state != cudaSuccess)
          std::cerr << <<green>>"no room\n"<</green>>;

  <<dim>>Write &d_ids and not d_ids: cudaMalloc has to change the pointer.<</dim>>

# EXAMPLE 4

  Keep every value between 0 and 6.

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> relu6(<<teal>>float<</teal>>* v,
                            <<teal>>int<</teal>> count) {
          <<teal>>int<</teal>> k = blockIdx.x * blockDim.x
                + threadIdx.x;
          <<amber>>if<</amber>> (k >= count) <<amber>>return<</amber>>;
          v[k] = <<purple>>fmaxf<</purple>>(v[k], <<blue>>0.0f<</blue>>);
          v[k] = <<purple>>fminf<</purple>>(v[k], <<blue>>6.0f<</blue>>);
      }

  <<dim>>The first line lifts what is below 0. The second one cuts off what is
  above 6.<</dim>>

# EXAMPLE 5

  Each row of a matrix gets its own factor. k / cols picks the row.

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> scale_rows(
          <<teal>>float<</teal>>* m, <<amber>>const<</amber>> <<teal>>float<</teal>>* gain,
          <<teal>>int<</teal>> count, <<teal>>int<</teal>> cols) {
          <<teal>>int<</teal>> k = blockIdx.x * blockDim.x
                + threadIdx.x;
          <<amber>>if<</amber>> (k >= count) <<amber>>return<</amber>>;
          m[k] *= gain[k / cols];
      }

  <<dim>>All threads of one row read the same gain from the big, slow memory of
  the GPU. The Intermediate tier shows a faster place.<</dim>>
