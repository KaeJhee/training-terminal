# RUST · TIER 1 CONCEPTS (INTRODUCTORY)

  <<dim>>Read this once. To see it again, type<</dim>> <<bold>>concepts<</bold>><<dim>>.<</dim>>

  Write only the lines that the task asks for. In this track your answer
  is compared with the right one, word by word and sign by sign. Extra
  spaces and new lines do not matter, except inside quote marks. An extra
  line of code, such as a <<purple>>println!<</purple>> to look into your box, makes it not
  count.

  You know the box from the first pages. <<amber>>let<</amber>> makes it, <<amber>>mut<</amber>> keeps it open,
  and <<purple>>println!<</purple>> shows what is inside. In this tier you meet more kinds of
  values. Then your program learns to choose, and you write your first
  function.

# BINDING VALUES

  <<amber>>let<</amber>> fills a box, and then the box is closed. Write <<amber>>mut<</amber>> after <<amber>>let<</amber>> when a
  later line must change it.

      <<amber>>let<</amber>> <<amber>>mut<</amber>> tyres = <<blue>>4<</blue>>;
      tyres = <<blue>>5<</blue>>;  <<dim>>// fine, because of mut<</dim>>

  Write <<amber>>mut<</amber>> only when the task says mutable, or when a later line changes
  the box. Otherwise leave it out.

  A task may say that a box is <<bold>>given<</bold>>, or that it exists already. Then its
  line has been written for you. Use the name, and do not make the box
  again.

  Some questions have only two answers, yes or no. In Rust these are the
  values <<amber>>true<</amber>> and <<amber>>false<</amber>>. Write them in small letters, with no quote marks.
  Their type is called <<teal>>bool<</teal>>.

      <<amber>>let<</amber>> lights_on = <<amber>>false<</amber>>;
      <<amber>>let<</amber>> lift_free: <<teal>>bool<</teal>> = <<amber>>true<</amber>>;

# NUMBERS

  <<teal>>i32<</teal>> is the type of a whole number. A number with a decimal point, such
  as 95.5, has the type <<teal>>f64<</teal>>. The f comes from floating point, the name
  that programmers use for such numbers. The 64 says how much room the
  number gets.

      <<amber>>let<</amber>> hourly = <<blue>>95.5<</blue>>;         <<dim>>// 95.5<</dim>>
      <<amber>>let<</amber>> discount: <<teal>>f64<</teal>> = <<blue>>20.0<</blue>>;  <<dim>>// 20.0<</dim>>

  An <<teal>>f64<</teal>> always needs its point. So 20 is a whole number and 20.0 is an
  <<teal>>f64<</teal>>. Rust never turns one into the other behind your back.

# PRINTING

  <<purple>>println!<</purple>> shows a line on the screen. A Rust word that ends in <<amber>>!<</amber>> is
  called a <<bold>>macro<</bold>>. For now, read it as a ready-made command, and remember
  that the <<amber>>!<</amber>> belongs to its name. The hole <<amber>>{}<</amber>> takes a value. With no hole,
  the text is shown as it is.

      <<purple>>println!<</purple>>(<<green>>"tyres: {}"<</green>>, <<blue>>5<</blue>>);
      <<dim>>// tyres: 5<</dim>>
      <<purple>>println!<</purple>>(<<green>>"Back at nine"<</green>>);
      <<dim>>// Back at nine<</dim>>

# A ROW OF VALUES: VEC

  One box can hold a whole row of values. Rust calls such a row a <<teal>>Vec<</teal>>,
  short for vector. It rhymes with deck. All values in it have the same type.

      <<amber>>let<</amber>> hours = <<purple>>vec!<</purple>>[<<blue>>9<</blue>>, <<blue>>10<</blue>>, <<blue>>11<</blue>>];

  <<purple>>vec!<</purple>> builds the row. It takes square brackets, with a comma between the
  values. The type of this row is <<teal>>Vec<i32><</teal>>. Read that as "a Vec of i32".
  The angle brackets < and > hold the type of the values inside.

      <<amber>>let<</amber>> kms: <<teal>>Vec<f64><</teal>> = <<purple>>vec!<</purple>>[<<blue>>9.5<</blue>>, <<blue>>4.0<</blue>>];

  To read one value, write its position in square brackets. Positions
  count from 0, so the first value has position 0.

      <<amber>>let<</amber>> first = hours[<<blue>>0<</blue>>];      <<dim>>// 9<</dim>>
      <<amber>>let<</amber>> last = hours[<<blue>>2<</blue>>];       <<dim>>// 11<</dim>>

# A SMALL GROUP: TUPLE

  A <<bold>>tuple<</bold>> holds a few values that belong together, in round brackets. It
  always keeps the same size. Its values may have different types.

      <<amber>>let<</amber>> shift = (<<blue>>9<</blue>>, <<blue>>17<</blue>>);
      <<amber>>let<</amber>> bay = (<<green>>"lift"<</green>>, <<blue>>2<</blue>>, <<amber>>true<</amber>>);

  Read a value with a dot and its position. Here too the first one is 0.

      <<amber>>let<</amber>> start = shift.<<blue>>0<</blue>>;       <<dim>>// 9<</dim>>
      <<amber>>let<</amber>> end = shift.<<blue>>1<</blue>>;         <<dim>>// 17<</dim>>

# THE TYPE OF A TEXT

  A text in quote marks has a type as well. It is written <<amber>>&str<</amber>>.

      <<amber>>let<</amber>> town: &<<teal>>str<</teal>> = <<green>>"Oslo"<</green>>;

  Treat <<amber>>&str<</amber>> as one word for now. The <<amber>>&<</amber>> has a meaning of its own, and the
  Amateur tier explains it.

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
  <<amber>>3 >= 3<</amber>> is true, because at least 3 includes 3. The sign <<amber>>==<</amber>> is
  doubled, because a single <<amber>>=<</amber>> already means: put this in the box.

  The answer can go into a box:

      <<amber>>let<</amber>> cars = <<blue>>9<</blue>>;
      <<amber>>let<</amber>> busy = cars > <<blue>>8<</blue>>;       <<dim>>// true<</dim>>

  Both sides must have the same type. Compare an <<teal>>f64<</teal>> with 8.0, not with 8.

# CHOOSING WITH IF AND ELSE

  <<amber>>if<</amber>> asks a question. Its lines between <<amber>>{<</amber>> and <<amber>>}<</amber>> run only when the answer
  is true. The lines of <<amber>>else<</amber>> run in every other case.

      <<amber>>let<</amber>> cars = <<blue>>9<</blue>>;
      <<amber>>if<</amber>> cars >= <<blue>>8<</blue>> {
          <<purple>>println!<</purple>>(<<green>>"Long day"<</green>>);
          <<dim>>// Long day<</dim>>
      } <<amber>>else<</amber>> {
          <<purple>>println!<</purple>>(<<green>>"Short day"<</green>>);
      }

  Write the question without round brackets around it. The curly brackets
  are always needed, also around a single line.

  An <<amber>>if<</amber>> can also hand back a value and fill a box. Then the value stands
  alone in its curly brackets, with no semicolon behind it. The semicolon
  after the last <<amber>>}<</amber>> ends the <<amber>>let<</amber>> line.

      <<amber>>let<</amber>> size = <<amber>>if<</amber>> cars > <<blue>>20<</blue>> {
          <<green>>"big"<</green>>
      } <<amber>>else<</amber>> {
          <<green>>"small"<</green>>
      };
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, size);      <<dim>>// small<</dim>>

# CHOOSING WITH MATCH

  <<amber>>if<</amber>> chooses between two ways. <<amber>>match<</amber>> chooses between many. It takes a
  value, goes down a list of cases and stops at the first one that fits.

      <<amber>>let<</amber>> free = <<blue>>3<</blue>>;
      <<amber>>let<</amber>> sign = <<amber>>match<</amber>> free {
          <<blue>>0<</blue>> => <<green>>"full"<</green>>,
          <<blue>>3<</blue>> => <<green>>"empty"<</green>>,
          _ => <<green>>"some room"<</green>>,
      };
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, sign);      <<dim>>// empty<</dim>>

  Each line of the list is called an <<bold>>arm<</bold>>. The case stands on the left of
  <<amber>>=><</amber>>, and the value that comes out stands on the right. Read <<amber>>=><</amber>> as
  "gives". A comma ends the arm.

  The sign <<amber>>_<</amber>> fits everything that no arm above it took. A match must have
  an answer for every value there is. Rust calls that <<bold>>exhaustive<</bold>>. A whole
  number can be anything, so the last arm here has to be <<amber>>_<</amber>>. The semicolon
  after the last <<amber>>}<</amber>> ends the <<amber>>let<</amber>> line.

# FUNCTIONS FROM ZERO

  A function is a recipe with a name. You write it once and use it as
  often as you like. Something goes in, the recipe works, and something
  comes out.

      <<amber>>fn<</amber>> <<teal>>with_tip<</teal>>(bill: <<teal>>i32<</teal>>) -> <<teal>>i32<</teal>> {
          bill + <<blue>>5<</blue>>
      }

      fn         a recipe starts here
      with_tip   its name
      bill: i32  goes in: name and type
      -> i32     the type that comes out
      { }        hold the steps
      bill + 5   the answer

  What goes in is called a <<bold>>parameter<</bold>>. Inside the recipe it works like a
  box that is filled already. What comes out is called the <<bold>>return value<</bold>>,
  and <<amber>>-><</amber>> stands before its type. A task says "takes" for what goes in and
  "returns" for what comes out. To "define" a function means to write its
  recipe.

  Now use it. Write the name, and put a value in round brackets:

      <<amber>>let<</amber>> total = with_tip(<<blue>>40<</blue>>);  <<dim>>// 45<</dim>>

  That is a <<bold>>call<</bold>>. 40 goes in as <<amber>>bill<</amber>>, and 45 comes back. When a task
  says define, write only the recipe and no call.

  The last line of the recipe is the answer, so it has no semicolon. With
  a semicolon the answer is thrown away, and the compiler complains.

  Two parameters get a comma between them. No parameter leaves the round
  brackets empty. A function without <<amber>>-><</amber>> gives no value back. It only runs
  its steps, for example to print a line.

      <<amber>>fn<</amber>> <<teal>>greet<</teal>>() {
          <<purple>>println!<</purple>>(<<green>>"Welcome in"<</green>>);
      }
      greet();  <<dim>>// Welcome in<</dim>>

  NEXT TIER: rows that grow, text of your own, and values that may be
  missing.

---

# EXAMPLE 1

  A few boxes of different types, and what they show.

      <<amber>>let<</amber>> shop = <<green>>"Terminal Auto"<</green>>;
      <<amber>>let<</amber>> bays = <<blue>>4<</blue>>;
      <<amber>>let<</amber>> hourly: <<teal>>f64<</teal>> = <<blue>>95.0<</blue>>;
      <<purple>>println!<</purple>>(<<green>>"{} has {} bays"<</green>>, shop, bays);  <<dim>>// Terminal Auto has 4 bays<</dim>>
      <<purple>>println!<</purple>>(<<green>>"one hour: {}"<</green>>, hourly);        <<dim>>// one hour: 95<</dim>>

  <<dim>>Two holes are filled in order. The last line shows 95 and not 95.0. {}
  leaves out a decimal part of zero. The value is still an f64.<</dim>>

# EXAMPLE 2

  A row and a tuple, side by side.

      <<amber>>let<</amber>> hours = <<purple>>vec!<</purple>>[<<blue>>9<</blue>>, <<blue>>10<</blue>>, <<blue>>11<</blue>>];
      <<amber>>let<</amber>> shift = (<<blue>>9<</blue>>, <<blue>>17<</blue>>);
      <<purple>>println!<</purple>>(<<green>>"opens at {}"<</green>>, hours[<<blue>>0<</blue>>]);       <<dim>>// opens at 9<</dim>>
      <<purple>>println!<</purple>>(<<green>>"closes at {}"<</green>>, shift.<<blue>>1<</blue>>);       <<dim>>// closes at 17<</dim>>

  <<dim>>A row is read with square brackets, a tuple with a dot. Both count from
  0.<</dim>>

# EXAMPLE 3

  A function that asks a question, and an if that uses its answer.

      <<amber>>fn<</amber>> <<teal>>is_late<</teal>>(hour: <<teal>>i32<</teal>>) -> <<teal>>bool<</teal>> {
          hour > <<blue>>17<</blue>>
      }
      <<amber>>let<</amber>> note = <<amber>>if<</amber>> is_late(<<blue>>18<</blue>>) { <<green>>"closed"<</green>> } <<amber>>else<</amber>> { <<green>>"open"<</green>> };
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, note);                    <<dim>>// closed<</dim>>

  <<dim>>18 goes in as hour. 18 > 17 is true, so the first value fills the box.<</dim>>

# EXAMPLE 4

  A function with two parameters, and a match on what it returns.

      <<amber>>fn<</amber>> <<teal>>parts_left<</teal>>(stock: <<teal>>i32<</teal>>, used: <<teal>>i32<</teal>>) -> <<teal>>i32<</teal>> {
          stock - used
      }
      <<amber>>let<</amber>> advice = <<amber>>match<</amber>> parts_left(<<blue>>6<</blue>>, <<blue>>6<</blue>>) {
          <<blue>>0<</blue>> => <<green>>"order now"<</green>>,
          <<blue>>1<</blue>> => <<green>>"last one"<</green>>,
          _ => <<green>>"all good"<</green>>,
      };
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, advice);                  <<dim>>// order now<</dim>>

  <<dim>>6 - 6 is 0, so the first arm fits and match stops there.<</dim>>
