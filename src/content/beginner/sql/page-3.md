# KEEPING SOME ROWS

  So far, every row came back. To keep
  only some of them, add a test with the
  keyword <<amber>>WHERE<</amber>>. It comes after the
  table:

      <<amber>>SELECT<</amber>> name <<amber>>FROM<</amber>> tools
      <<amber>>WHERE<</amber>> price = <<blue>>8<</blue>>;

  The computer goes through the table row
  by row and asks: is the price 8?

      name   | price | stays?
      -------+-------+-------
      Jack   | <<blue>>20<</blue>>    | no
      Wrench | <<blue>>8<</blue>>     | yes
      Lamp   | <<blue>>20<</blue>>    | no

  Only the row with a yes stays, so the
  answer is Wrench.

  The = sign asks: are these two equal?
  Write the column on the left and the
  value you look for on the right.

  A number stands there as it is. Text
  needs a single quote mark on each side:

      <<amber>>SELECT<</amber>> price <<amber>>FROM<</amber>> tools
      <<amber>>WHERE<</amber>> name = <<green>>'Lamp'<</green>>;

  The quote marks show where the text
  starts and stops. In between, every
  letter counts, capitals too. A search
  for 'lamp' finds nothing here.
