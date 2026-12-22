# C++ · TIER 1 CONCEPTS (INTRODUCTORY)

  You know the box with a name on it, and how to print what is inside.
  This tier brings new kinds of boxes. Then your program learns to
  choose, to repeat, and to use a recipe that has a name.

  Read the section that your question needs. To see this page again,
  type <<bold>>concepts<</bold>>. To see more code, type <<bold>>examples<</bold>>, and then <<bold>>next<</bold>> for the
  one after it.

  Your answer is compared with the right one, piece by piece. Extra
  spaces and new lines do not matter, except inside quote marks. Write
  only the lines that the task asks for, and use its names. An extra
  line makes the answer not count. That can be a line that prints your
  box, or a helper box that the task does not mention.

  Often a page shows two ways to write the same thing. Both count,
  unless the task asks for one of them.

  A task may say that something is <<bold>>given<</bold>>, such as "int bay is given".
  Then its line has been written for you. Use the name, and do not make
  the box again.

# NUMBERS WITH A POINT

  An <<teal>>int<</teal>> box holds whole numbers only. A number with a decimal point
  needs a box of the type <<teal>>double<</teal>>.

      <<teal>>double<</teal>> km = <<blue>>12.5<</blue>>;         <<dim>>// 12.5<</dim>>

  A value that you write straight into the code, such as 4 or 12.5, is
  called a <<bold>>literal<</bold>>. A literal with a point in it is a <<teal>>double<</teal>>.

  There is a second type for such numbers, <<teal>>float<</teal>>. It takes half the room
  and keeps fewer digits. Its literals have the letter f behind them.

      <<teal>>float<</teal>> fee = <<blue>>2.5f<</blue>>;         <<dim>>// 2.5<</dim>>

  So 2.5 is a <<teal>>double<</teal>> and 2.5f is a <<teal>>float<</teal>>. Zero as a <<teal>>float<</teal>> is 0.0f.

  Very small numbers have a short form. Read the 1 in 1e-3 as 1.0. In
  1e-3 the point of the 1 moves 3 places to the left. That gives 0.001.

      <<teal>>double<</teal>> gap = <<blue>>1e-3<</blue>>;        <<dim>>// 0.001<</dim>>
      <<teal>>float<</teal>> dust = <<blue>>2e-4f<</blue>>;       <<dim>>// 0.0002<</dim>>

# YES OR NO

  Some boxes hold only the answer to a question: yes or no. Their type
  is <<teal>>bool<</teal>>. The two values are <<amber>>true<</amber>> and <<amber>>false<</amber>>, in small letters and with
  no quote marks.

      <<teal>>bool<</teal>> lights_on = <<amber>>true<</amber>>;    <<dim>>// true<</dim>>

# VALUES THAT NEVER CHANGE

  Put <<amber>>const<</amber>> in front of the type, and the box is closed for good. It
  keeps its first value.

      <<amber>>const<</amber>> <<teal>>double<</teal>> vat = <<blue>>0.21<</blue>>;
      vat = <<blue>>0.19<</blue>>;  <<dim>>// refused: const<</dim>>

  Nothing can go in later. So the first value has to stand on the line
  that makes the box.

# PRINTING SEVERAL THINGS

  A statement is one instruction, up to its semicolon. One statement can
  print many things. Put << in front of each of them.

      <<teal>>int<</teal>> km = <<blue>>40<</blue>>;
      <<teal>>std::cout<</teal>> << <<green>>"km: "<</green>> << km << <<green>>'\n'<</green>>;
      <<dim>>// km: 40<</dim>>

  The pieces appear from left to right, with nothing between them. A
  space shows only when it stands inside the quote marks. That is why
  "km: " ends with one.

  The last piece ends the line. It is a backslash and an n, and it is
  called a newline. It may also stand inside a text.

      <<teal>>std::cout<</teal>> << <<green>>"Back at nine\n"<</green>>;
      <<dim>>// Back at nine<</dim>>

  Use << between a text and a number, never <<amber>>+<</amber>>. The sign <<amber>>+<</amber>> does not join
  them.

  "In one statement" means: one <<teal>>std::cout<</teal>>, and one semicolon at the very
  end.

# TWO KINDS OF QUOTES

  Double quotes hold a text of any length. Single quotes hold exactly
  one character: one letter, one digit or one sign. The type of a single
  character is <<teal>>char<</teal>>.

      <<teal>>char<</teal>> bay = <<green>>'B'<</green>>;           <<dim>>// B<</dim>>

      "x"    a text of one character
      'x'    one character, a char
      '\n'   one character, the newline

  You type two signs for the newline, but C++ counts them as one
  character. So both '\n' and "\n" work. A whole word in single quotes
  does not.

# FUNCTIONS FROM ZERO

  A function is a recipe with a name. You write it once and use it as
  often as you like. Something goes in, the recipe works, and something
  comes out.

      <<teal>>int<</teal>> <<purple>>add_fee<</purple>>(<<teal>>int<</teal>> price) {
          <<amber>>return<</amber>> price + <<blue>>5<</blue>>;
      }

      int          type that comes out
      add_fee      its name
      (int price)  goes in: type and name
      { }          hold the steps
      return       hands back the answer

  What goes in is called a <<bold>>parameter<</bold>>. Inside the recipe it works like a
  box that is filled already. What comes out is called the <<bold>>return value<</bold>>.
  The recipe ends at <<amber>>return<</amber>>.

  A task says "takes" for what goes in and "returns" for what comes out.
  To "define" a function means to write its recipe.

  Now use it. Write the name, and put a value in round brackets.

      <<teal>>int<</teal>> total = add_fee(<<blue>>40<</blue>>);  <<dim>>// 45<</dim>>

  That is a <<bold>>call<</bold>>. The value that you hand over, here 40, is called the
  <<bold>>argument<</bold>>. It goes into price, and 45 comes back. When a task says
  define, write only the recipe and no call.

  The function gets a copy of the value. If it changes price, your own
  box stays as it was.

  Two parameters have a comma between them, and each has its own type.

      <<teal>>int<</teal>> <<purple>>area<</purple>>(<<teal>>int<</teal>> length, <<teal>>int<</teal>> width) {
          <<amber>>return<</amber>> length * width;
      }
      <<teal>>int<</teal>> hall = area(<<blue>>6<</blue>>, <<blue>>4<</blue>>);    <<dim>>// 24<</dim>>

# FUNCTIONS THAT GIVE NOTHING BACK

  Some functions only do something, such as printing a line. Then the
  type in front is <<teal>>void<</teal>>, and no <<amber>>return<</amber>> is needed.

      <<teal>>void<</teal>> <<purple>>greet<</purple>>(<<teal>>int<</teal>> bay) {
          <<teal>>std::cout<</teal>> << <<green>>"Go to bay "<</green>>;
          <<teal>>std::cout<</teal>> << bay << <<green>>'\n'<</green>>;
      }
      greet(<<blue>>3<</blue>>);
      <<dim>>// Go to bay 3<</dim>>

  A task calls this "returns nothing".

# ASKING QUESTIONS

  A comparison puts a sign between two values and asks a question. The
  answer is <<amber>>true<</amber>> or <<amber>>false<</amber>>.

      sign  asks        true    false
      >     more than?  5 > 3   3 > 3
      <     less than?  3 < 5   3 < 3
      >=    at least?   3 >= 3  2 >= 3
      <=    at most?    3 <= 3  4 <= 3
      ==    the same?   3 == 3  3 == 4
      !=    different?  3 != 4  3 != 3

  Look at the edge. <<amber>>3 > 3<</amber>> is false, because 3 is not more than itself.
  <<amber>>3 >= 3<</amber>> is true, because at least 3 includes 3. The sign <<amber>>==<</amber>> is doubled,
  because a single <<amber>>=<</amber>> already means: put this in the box.

  The answer is a value, so it can go straight into a <<teal>>bool<</teal>> box.

      <<teal>>int<</teal>> cars = <<blue>>9<</blue>>;
      <<teal>>bool<</teal>> busy = cars > <<blue>>8<</blue>>;     <<dim>>// true<</dim>>

# CHOOSING WITH IF

  <<amber>>if<</amber>> asks a question in round brackets. Its lines between <<amber>>{<</amber>> and <<amber>>}<</amber>> run
  only when the answer is true. The lines of <<amber>>else<</amber>> run in every other
  case.

      <<teal>>int<</teal>> cars = <<blue>>9<</blue>>;
      <<amber>>if<</amber>> (cars > <<blue>>8<</blue>>) {
          <<teal>>std::cout<</teal>> << <<green>>"Long day\n"<</green>>;
      } <<amber>>else<</amber>> {
          <<teal>>std::cout<</teal>> << <<green>>"Short day\n"<</green>>;
      }
      <<dim>>// Long day<</dim>>

  You may leave out <<amber>>else<</amber>> and its lines. Then nothing happens when the
  answer is false. When only one statement stands between <<amber>>{<</amber>> and <<amber>>}<</amber>>, you
  may leave out the two brackets as well. That is also true for the
  loops below.

# CHOOSING IN ONE LINE

  Often you only want one of two values. There is a short form for that,
  with the signs ? and :.

      question ? yes value : no value

      <<teal>>int<</teal>> cars = <<blue>>9<</blue>>;
      <<teal>>int<</teal>> fee = cars > <<blue>>8<</blue>> ? <<blue>>20<</blue>> : <<blue>>25<</blue>>;
      <<dim>>// fee is 20<</dim>>

  Are there more than 8 cars? If yes, take 20. If no, take 25. The value
  for yes always comes first.

  The two signs together, <<amber>>?:<</amber>>, are called the <<bold>>conditional operator<</bold>>. An
  operator is a sign that works on values, as <<amber>>+<</amber>> and > do. The whole
  piece gives one value. So it can stand wherever a value can stand,
  also behind <<amber>>return<</amber>>.

# LOOPS FROM ZERO

  Two short signs first. They change what is in a box.

      <<teal>>int<</teal>> used = <<blue>>4<</blue>>;
      ++used;
      <<dim>>// used is 5<</dim>>
      used += <<blue>>3<</blue>>;
      <<dim>>// used is 8<</dim>>

  <<amber>>++<</amber>> adds 1. <<amber>>+=<</amber>> adds the value on its right. So <<amber>>used += 3<</amber>> does the same
  as <<amber>>used = used + 3<</amber>>. There are also <<amber>>-=<</amber>>, <<amber>>*=<</amber>> and <<amber>>/=<</amber>>, and <<amber>>--<</amber>> takes 1 away.

  A loop repeats its lines. This one is the classic <<amber>>for<</amber>> loop.

      <<amber>>for<</amber>> (<<teal>>int<</teal>> i = <<blue>>0<</blue>>; i < <<blue>>4<</blue>>; ++i) {
          <<teal>>std::cout<</teal>> << i << <<green>>' '<</green>>;
      }
      <<dim>>// 0 1 2 3<</dim>>

  The round brackets hold three parts, with semicolons between them.

      int i = 0  the start: a new counter
      i < 4      the question: go on?
      ++i        the step after a round

  The question comes before each round. As soon as the answer is false,
  the loop is over.

  To add up numbers, make a box for the total in front of the loop. Then
  add something to it in each round.

      <<teal>>int<</teal>> sum = <<blue>>0<</blue>>;
      <<amber>>for<</amber>> (<<teal>>int<</teal>> k = <<blue>>1<</blue>>; k < <<blue>>4<</blue>>; ++k) {
          sum += k;
      }
      <<dim>>// sum is 6<</dim>>

      round  k  k < 4?  sum after it
      1      1  true    1
      2      2  true    3
      3      3  true    6
      -      4  false   the loop is over

  Watch the edge. k < 4 stops before 4, so 4 is not added. With k <= 4
  there would be one round more. "From 0 up to 9" means: start at 0 and
  go on while the counter is < 10.

  The part between <<amber>>{<</amber>> and <<amber>>}<</amber>> is called a block. A box that is made in a
  block is gone after the <<amber>>}<</amber>>. The counter of a <<amber>>for<</amber>> loop belongs to its
  loop too. The place where a name counts is called its <<bold>>scope<</bold>>.

# DIVIDING

  <<amber>>/<</amber>> divides. Between two whole numbers the answer is a whole number
  again. The part after the point is thrown away.

      <<teal>>int<</teal>> half = <<blue>>7<</blue>> / <<blue>>2<</blue>>;         <<dim>>// 3<</dim>>
      <<teal>>int<</teal>> left_over = <<blue>>7<</blue>> % <<blue>>2<</blue>>;    <<dim>>// 1<</dim>>
      <<teal>>double<</teal>> real = <<blue>>7.0<</blue>> / <<blue>>2<</blue>>;    <<dim>>// 3.5<</dim>>

  <<amber>>%<</amber>> gives what is left over. It is called the remainder, or <<bold>>modulo<</bold>>.

  One <<teal>>double<</teal>> on either side is enough to keep the part after the point.
  When your boxes are <<teal>>int<</teal>>, turn one into a <<teal>>double<</teal>> first. That is the job
  of <<amber>>static_cast<double><</amber>>.

      <<teal>>int<</teal>> km = <<blue>>7<</blue>>;
      <<teal>>int<</teal>> cans = <<blue>>2<</blue>>;
      <<teal>>double<</teal>> each =
          <<amber>>static_cast<</amber>><double>(km) / cans;
      <<dim>>// each is 3.5<</dim>>

  The new type stands between < and >, and the value in round brackets.
  Do it before you divide. In static_cast<double>(km / cans) it comes
  too late. The answer is 3 by then, and the .5 is gone.

  <<amber>>*<</amber>>, <<amber>>/<</amber>> and <<amber>>%<</amber>> go first, then <<amber>>+<</amber>> and <<amber>>-<</amber>>. Round brackets go before all of
  them.

      <<teal>>int<</teal>> a = <<blue>>2<</blue>> + <<blue>>3<</blue>> * <<blue>>4<</blue>>;        <<dim>>// 14<</dim>>
      <<teal>>int<</teal>> b = (<<blue>>2<</blue>> + <<blue>>3<</blue>>) * <<blue>>4<</blue>>;      <<dim>>// 20<</dim>>

  NEXT TIER: rows of values, text of your own, and functions that change
  your own box.

---

# EXAMPLE 1

  A counter and a fixed fee. The fee never changes, so it is <<amber>>const<</amber>>.

      <<teal>>int<</teal>> lane_count = <<blue>>6<</blue>>;
      <<amber>>const<</amber>> <<teal>>float<</teal>> fee = <<blue>>2.5f<</blue>>;
      <<teal>>std::cout<</teal>> << lane_count << <<green>>" lanes, fee "<</green>> << fee << <<green>>'\n'<</green>>;
      <<dim>>// 6 lanes, fee 2.5<</dim>>

  <<dim>>The f makes 2.5f a float. A 0 at the end is not printed: 2.50f shows<</dim>>
  <<dim>>2.5.<</dim>>

# EXAMPLE 2

  A second way to give a box its first value: curly brackets.

      <<teal>>int<</teal>> lifts{<<blue>>4<</blue>>};             <<dim>>// 4<</dim>>
      <<teal>>int<</teal>> rounded{<<blue>>3.7<</blue>>};         <<dim>>// refused: 3.7 does not fit in an int<</dim>>

  <<dim>>With = the box would quietly keep 3. Curly brackets refuse a value<</dim>>
  <<dim>>that would lose something. That is called narrowing.<</dim>>

# EXAMPLE 3

  A function that takes a number and returns its cube.

      <<teal>>int<</teal>> <<purple>>cube<</purple>>(<<teal>>int<</teal>> n) {
          <<amber>>return<</amber>> n * n * n;
      }
      <<teal>>std::cout<</teal>> << cube(<<blue>>3<</blue>>) << <<green>>'\n'<</green>>;
      <<dim>>// 27<</dim>>

  <<dim>>The type in front says what comes back. A call can stand anywhere a<</dim>>
  <<dim>>value can stand, also behind <<.<</dim>>

# EXAMPLE 4

  Count down from 3.

      <<amber>>for<</amber>> (<<teal>>int<</teal>> t = <<blue>>3<</blue>>; t > <<blue>>0<</blue>>; --t) {
          <<teal>>std::cout<</teal>> << t << <<green>>'\n'<</green>>;
      }
      <<dim>>// 3<</dim>>
      <<dim>>// 2<</dim>>
      <<dim>>// 1<</dim>>

  <<dim>>The question comes before each round, so t = 0 is never printed.<</dim>>

# EXAMPLE 5

  An average needs the part after the point.

      <<teal>>int<</teal>> sum = <<blue>>17<</blue>>;
      <<teal>>int<</teal>> count = <<blue>>4<</blue>>;
      <<teal>>double<</teal>> avg = <<amber>>static_cast<</amber>><double>(sum) / count;   <<dim>>// 4.25<</dim>>
      <<teal>>double<</teal>> late = <<amber>>static_cast<</amber>><double>(sum / count);  <<dim>>// 4<</dim>>

  <<dim>>The second line is too late: 17 / 4 has thrown away the .25 already.<</dim>>

# EXAMPLE 6

  The conditional operator as the whole work of a function: never go
  below a floor.

      <<teal>>int<</teal>> <<purple>>clamp_low<</purple>>(<<teal>>int<</teal>> v, <<teal>>int<</teal>> lo) {
          <<amber>>return<</amber>> v < lo ? lo : v;
      }
      <<teal>>int<</teal>> low = clamp_low(-<<blue>>2<</blue>>, <<blue>>0<</blue>>);   <<dim>>// 0<</dim>>
      <<teal>>int<</teal>> high = clamp_low(<<blue>>5<</blue>>, <<blue>>0<</blue>>);   <<dim>>// 5<</dim>>

  <<dim>>Is v below the floor? Then the floor comes back, otherwise v itself.<</dim>>
