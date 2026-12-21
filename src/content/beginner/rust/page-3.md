# BOXES THAT CHANGE

  Some facts change while a program runs.
  For those you ask for a box that stays
  open. Write <<bold>>mut<</bold>> after let:

      <<amber>>let<</amber>> <<amber>>mut<</amber>> key_total = <<blue>>4<</blue>>;

  mut is short for <<bold>>mutable<</bold>>: it can
  change. Now a later line can put in a
  new value:

      key_total = <<blue>>9<</blue>>;

  No let this time, because the box
  exists already. There is room for one
  thing, so 9 goes in and the old 4 is
  gone.

  The right side is always worked out
  first:

      key_total = key_total + <<blue>>1<</blue>>;

  Read the box (9), add 1, put the answer
  (10) back in. + adds, - takes away and
  * multiplies.

  To show what is in a box, leave a hole
  in the text. The hole is written {}.

      <<purple>>println!<</purple>>(<<green>>"keys: {}"<</green>>, key_total);
      <<dim>>// keys: 10<</dim>>

  After the text comes a comma, then the
  name with no quote marks. The value
  drops into the hole.

  The last line starts with //. That is a
  <<bold>>comment<</bold>>, a note for people. The
  computer skips it. Here it tells you
  what the screen shows.
