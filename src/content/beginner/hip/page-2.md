# A ROW OF NUMBERS

  Four cars stand in a row. A program
  keeps their temperatures in a row too,
  side by side. Each number has a place:

      <<dim>>place<</dim>>          <<blue>>0<</blue>>   <<blue>>1<</blue>>   <<blue>>2<</blue>>   <<blue>>3<</blue>>
      <<dim>>temperature<</dim>>   17  26  23  28

  The first place is number 0, not 1. So
  the fourth number stands at place 3.

  How does a kernel find the row? It gets
  a <<bold>>pointer<</bold>>. That is a value that says
  where the row starts:

      <<teal>>float<</teal>>*   points to a row of floats
      heat     the name of the pointer
      heat[<<blue>>1<</blue>>]  the number at place 1: 26

  A <<bold>>float<</bold>> is a number that can have a
  decimal point, like 36.6. And the * is
  not "times" here. Right after a type,
  it makes a pointer.

  This kernel takes a pointer. It changes
  the first number of the row:

      <<amber>>__global__<</amber>> <<teal>>void<</teal>> ice(<<teal>>float<</teal>>* heat) {
          heat[<<blue>>0<</blue>>] = <<blue>>4.5f<</blue>>;
      }

  The f says that 4.5 is a float. A
  kernel gives nothing back, so it leaves
  what it worked out in a row.
