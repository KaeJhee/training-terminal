# USING THE BOX

  To use what is in a box, write its name
  without quote marks.

      <<amber>>let<</amber>> key_total = <<blue>>4<</blue>>
      console.<<amber>>log<</amber>>(key_total)  <<dim>>// 4<</dim>>

  With quote marks it is only text, and
  you would see the word key_total.

  See the // above? It starts a
  <<bold>>comment<</bold>>, a note for people. JavaScript
  skips the rest of that line. Here,
  comments show you the result.

  You can put a new value in a let box:

      key_total = <<blue>>9<</blue>>

  No let this time: the box is there
  already. The 9 goes in and the old 4 is
  gone. A const box takes no new value:
  the program would stop at that line.

  The right side is always worked out
  first:

      key_total = key_total + <<blue>>1<</blue>>

  Read the box (9), add 1, put the answer
  (10) back in. + adds, - takes away and
  * multiplies.

  9 is a number, but <<green>>'9'<</green>> is text. With
  text, + does not add. It joins the two:

      console.<<amber>>log<</amber>>(<<green>>'9'<</green>> + <<blue>>1<</blue>>)  <<dim>>// 91<</dim>>
