# USING THE BOX

  To use what is in a box, write its name
  without quote marks.

      <<teal>>int<</teal>> key_total = <<blue>>4<</blue>>;
      <<teal>>std::cout<</teal>> << key_total;   <<dim>>// 4<</dim>>

  With quote marks it is only text, and
  you would see the word key_total
  instead.

  See the // above? It starts a <<bold>>comment<</bold>>,
  a note for people. The computer skips
  everything after it on that line. Here,
  comments show you the result.

  You can put a new value in the same
  box:

      key_total = <<blue>>9<</blue>>;

  No int this time, because the box
  exists already. There is room for one
  thing, so 9 goes in and the old 4 is
  gone.

  The right side is always worked out
  first:

      key_total = key_total + <<blue>>1<</blue>>;

  Read the box (9), add 1, put the answer
  (10) back in. + adds, - takes away and
  * multiplies.
