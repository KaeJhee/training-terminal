# JAVASCRIPT · TIER 1 CONCEPTS (INTRODUCTORY)

  <<dim>>You know the box, the text in quotes and console.log. In this tier you
  meet arrays and objects. They let one box hold many values.<</dim>>

  Read one section, then try the questions about it. You can come back
  here at any time: type <<bold>>concepts<</bold>>. A note after <<bold>>//<</bold>> shows what a line
  gives. To see it on your own screen, put it in console.log( ).

# MAKING A BOX

  A short reminder. Each line makes a box and puts a value in it:

      <<amber>>const<</amber>> shop_city = <<green>>'Osaka'<</green>>
      <<amber>>let<</amber>> bays_free = <<blue>>3<</blue>>
      <<amber>>const<</amber>> hourly_rate = <<blue>>82.5<</blue>>

  <<bold>>const<</bold>> makes a box whose value stays the same. <<bold>>let<</bold>> makes one whose
  value may change later. When both would do, take const.

  A name of two words has an underscore here: shop_city. Most JavaScript
  code writes shopCity. Both work. Use the name that the task gives.

  Text needs quote marks, single or double. A number has none. A decimal
  number is written with a point: 82.5.

  In old code you will also see <<bold>>var<</bold>>. It makes a box too. New code uses
  const and let.

# YES OR NO: TRUE AND FALSE

  Is the shop open? Is the car ready? Some facts are a yes or a no.
  JavaScript has two values for that. They are called <<bold>>booleans<</bold>>.

      <<amber>>const<</amber>> takes_cards = <<amber>>true<</amber>>
      <<amber>>const<</amber>> needs_parts = <<amber>>false<</amber>>

  <<bold>>true<</bold>> means yes and <<bold>>false<</bold>> means no. Write them in small letters, with
  no quote marks. <<bold>>True<</bold>> with a capital stops the program with an error.
  'true' in quotes is a piece of text, four letters long.

# DOING SUMS

  You know +, - and *. The slash <<bold>>/<</bold>> divides:

      <<amber>>const<</amber>> half = <<blue>>9<</blue>> / <<blue>>2<</blue>>           <<dim>>// 4.5<</dim>>
      <<amber>>const<</amber>> plain = <<blue>>2<</blue>> + <<blue>>3<</blue>> * <<blue>>4<</blue>>      <<dim>>// 14<</dim>>
      <<amber>>const<</amber>> grouped = (<<blue>>2<</blue>> + <<blue>>3<</blue>>) * <<blue>>4<</blue>>  <<dim>>// 20<</dim>>

  The signs * and / are worked out first, then + and -. That is why
  the second line gives 14. Round brackets change the order: what
  stands inside them is worked out before the rest.

# JOINING TEXT

  A + between two texts glues them together:

      <<amber>>const<</amber>> city = <<green>>'Osaka'<</green>>
      <<green>>'Near '<</green>> + city    <<dim>>// 'Near Osaka'<</dim>>
      <<green>>'Near'<</green>> + city     <<dim>>// 'NearOsaka'<</dim>>
      <<green>>'Bay '<</green>> + <<blue>>3<</blue>>        <<dim>>// 'Bay 3'<</dim>>

  Look at the second line. No space was typed before the quote mark, so
  there is no space in the result. + never adds one for you.

# AN ARRAY IS A ROW OF VALUES

  A garage has many tools. Ten boxes with ten names would be hard work.
  An <<bold>>array<</bold>> is a row of values under one name:

      <<amber>>const<</amber>> kit = [<<green>>'jack'<</green>>, <<green>>'lamp'<</green>>, <<green>>'saw'<</green>>]

  Square brackets hold the row. A comma stands between two values. The
  values keep the order in which you wrote them. Each value in the row
  is called an <<bold>>element<</bold>>. Text elements need their quote marks as always.

  Every element has a number, its place in the row. That number is
  called the <<bold>>index<</bold>>, and it starts at 0:

      element  'jack'  'lamp'  'saw'
      index       0       1      2

  When you talk about more than one index, you say indices.

  To read one element, write the name of the array. Then put the index
  in square brackets:

      kit[<<blue>>1<</blue>>]    <<dim>>// 'lamp'<</dim>>
      kit[<<blue>>2<</blue>>]    <<dim>>// 'saw'<</dim>>

  So the first element has index 0. The last index is always one less
  than the number of elements.

# HOW MANY ELEMENTS: LENGTH

  An array knows how many elements it holds:

      <<amber>>const<</amber>> lifts = [<<green>>'L1'<</green>>, <<green>>'L2'<</green>>, <<green>>'L3'<</green>>]
      lifts.length    <<dim>>// 3<</dim>>

  The dot means: this belongs to lifts. <<bold>>length<</bold>> is a fact that the array
  carries with it, like the number of pages of a book. You only read it,
  so no round brackets come after it.

  console.log is different. It does something, so it needs ( ).

# AN OBJECT HOLDS LABELLED VALUES

  An array is good for a row of things of one kind. But a customer has a
  number, a name and a phone. What means what? An <<bold>>object<</bold>> gives each
  value a label, like the lines on a job card:

      <<amber>>const<</amber>> card = { id: <<blue>>1<</blue>>, name: <<green>>'Ana'<</green>> }

      { }      hold the whole object
      id       the label, called the <<bold>>key<</bold>>
      :        between key and value
      1        the value for that key
      ,        stands between two pairs

  A key with its value is called a <<bold>>property<</bold>>. This object has two
  properties, id and name. A key that is one plain word needs
  no quote marks. Text values do.

  To read one property, write the object, a dot and the key:

      card.name    <<dim>>// 'Ana'<</dim>>
      card.id      <<dim>>// 1<</dim>>

  Did you mistype the key? Then you get <<bold>>undefined<</bold>>, not an error. That is
  the value for "there is nothing here":

      card.nmae    <<dim>>// undefined<</dim>>

# OUTPUT

  <<bold>>console.log<</bold>> shows a value on the screen and then ends the line:

      console.<<amber>>log<</amber>>(<<green>>'Bay 3 is free'<</green>>)
      <<dim>>// Bay 3 is free<</dim>>
      console.<<amber>>log<</amber>>(<<green>>'Bays free:'<</green>>, <<blue>>3<</blue>>)
      <<dim>>// Bays free: 3<</dim>>

  With a comma you can show several values on one line. They get one
  space between them. Capitals and spaces must be right: a task that
  asks for 'Bay 3' does not accept 'bay 3'.

# TEXT WITH GAPS: TEMPLATE LITERALS

  Joining long texts with + gets messy. There is a neater way. Write the
  text between two backticks, and leave a gap for each value:

      <<amber>>const<</amber>> town = <<green>>'Osaka'<</green>>
      <<amber>>const<</amber>> sign = <<green>>`Open in ${town}`<</green>>
      console.<<amber>>log<</amber>>(sign)
      <<dim>>// Open in Osaka<</dim>>

      `        a backtick, at each end
      Open in  text, kept with its spaces
      ${ }     a gap
      town     the box that fills the gap

  The backtick is a small slanted mark. On many keyboards it is the key
  to the left of the 1. It is not a quote mark: 'Open in ${town}' in
  quotes shows the letters ${town}, because only backticks fill gaps.

  Three words to know. A value that is typed into the code, such as 7 or
  'Osaka', is called a <<bold>>literal<</bold>>. A text in backticks is a
  <<bold>>template literal<</bold>>. Filling its gaps is called <<bold>>interpolation<</bold>>.

  <<dim>>Next tier: you write your own functions, ask questions such as "is it
  more than 5?", and let the computer walk through an array for you.<</dim>>

---

# EXAMPLE 1

  Four boxes with four kinds of value, shown on one line.

      <<amber>>const<</amber>> shop = <<green>>'Terminal Auto'<</green>>
      <<amber>>const<</amber>> jobs_waiting = <<blue>>5<</blue>>
      <<amber>>const<</amber>> avg_ticket = <<blue>>412.50<</blue>>
      <<amber>>const<</amber>> has_lift = <<amber>>true<</amber>>
      console.<<amber>>log<</amber>>(shop, jobs_waiting, avg_ticket, has_lift)
      <<dim>>// Terminal Auto 5 412.5 true<</dim>>

  <<dim>>The computer drops the last 0 of 412.50. It is the same number.<</dim>>

# EXAMPLE 2

  One object, and two ways to use what is in it.

      <<amber>>const<</amber>> van = { make: <<green>>'Toyota'<</green>>, seats: <<blue>>8<</blue>>, booked: <<amber>>false<</amber>> }
      console.<<amber>>log<</amber>>(van.make)              <<dim>>// Toyota<</dim>>
      console.<<amber>>log<</amber>>(van.seats + <<blue>>1<</blue>>)         <<dim>>// 9<</dim>>
      console.<<amber>>log<</amber>>(<<green>>`Seats: ${van.seats}`<</green>>)    <<dim>>// Seats: 8<</dim>>

  <<dim>>van.seats stands for the 8 wherever you write it: on its own, in a sum
  or in a gap.<</dim>>

# EXAMPLE 3

  An array can hold objects, one job card after the other.

      <<amber>>const<</amber>> jobs = [
          { car: <<green>>'NSX'<</green>>, hours: <<blue>>4<</blue>> },
          { car: <<green>>'Supra'<</green>>, hours: <<blue>>2<</blue>> },
      ]
      console.<<amber>>log<</amber>>(jobs.length)        <<dim>>// 2<</dim>>
      console.<<amber>>log<</amber>>(jobs[<<blue>>1<</blue>>].car)        <<dim>>// Supra<</dim>>

  <<dim>>Read jobs[1].car from left to right. jobs is the array, [1] picks the
  second card, and .car reads one line on that card. The comma after the
  last card is allowed. In the next tier you will go through such a list
  without naming each index: see <</dim>><<qid:js_am_09>><<dim>>.<</dim>>
