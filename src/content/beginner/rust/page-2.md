# A VARIABLE IS A LABELLED BOX

  Programs need to remember things: how
  many cars came in, how many are done.
  Each fact goes into a <<bold>>variable<</bold>>.

  Picture a box with a label on the front
  and room for one thing inside.

      <<amber>>let<</amber>> van_total = <<blue>>6<</blue>>;

      <<amber>>let<</amber>>         make a new box
      van_total   the label
      =           put in the box
      <<blue>>6<</blue>>           the thing inside
      ;           the end

  The label is also called the <<bold>>name<</bold>>. The
  thing inside is called the <<bold>>value<</bold>>. Rust
  people say <<bold>>bind<</bold>>: this line binds
  van_total to 6.

  In maths, = says two things are equal.
  Here it is an action: put the value on
  the right into the box on the left.

  You choose the name, with a few rules:

      letters, digits, _ (underscore)
      no spaces, no digit at the start
      van and Van are different boxes

  Once the box is filled, it is closed.
  A later line cannot put another value
  in: the compiler stops you. That way no
  number changes by accident. On the next
  page you meet a box that stays open.
