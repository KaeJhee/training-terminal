# A ROW OF NUMBERS

  A GPU works on many numbers at once.
  They stand in a row, like a shelf with
  numbered places. Counting starts at 0.

      <<dim>>place<</dim>>     <<blue>>0<</blue>>   <<blue>>1<</blue>>   <<blue>>2<</blue>>   <<blue>>3<</blue>>
      <<dim>>number<</dim>>   12  35   8  60

  A program has to know where the row
  starts. A <<bold>>pointer<</bold>> tells it:

      <<teal>>float<</teal>>*   where a row of floats
               starts
      gas      the name of the pointer
      gas[<<blue>>2<</blue>>]   the number at place 2: 8

  A <<bold>>float<</bold>> is a number that can have a
  decimal point, like 1.5. The * does not
  multiply here. Right after a type, it
  belongs to the type.

  Now a kernel, piece by piece:

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> rinse() {}

      <<amber>>__global__<</amber>>   this is a kernel
      <<teal>>void<</teal>>         it gives nothing back
      rinse        its name
      ()           what it takes: nothing
      {}           the body, still empty

  There are two underscores on each side
  of global. A kernel is always <<teal>>void<</teal>>: it
  gives nothing back, so it leaves its
  results in a row. A kernel that works
  on a row takes a pointer in its round
  brackets.
