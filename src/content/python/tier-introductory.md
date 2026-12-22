# PYTHON · TIER 1 CONCEPTS (INTRODUCTORY)

  <<dim>>You know how to put a value in a box and how to print it. This tier
  brings new kinds of values, and lets your program choose. You need not
  learn the page by heart: read the section that your question needs. To
  see this page again, type<</dim>> <<bold>>concepts<</bold>><<dim>>.<</dim>>

# TEXT AND NUMBERS

  A variable is a box with a name on it. <<bold>>=<</bold>> puts the value on the right into
  the box on the left.

      shop_name = <<green>>'Ghost Garage'<</green>>
      bay_count = <<blue>>4<</blue>>

  Programmers have a word for each kind of value. A piece of text is a
  <<bold>>string<</bold>>. It stands between two quote marks, ' or ", the same one on both
  sides. A whole number is an <<bold>>integer<</bold>>, or int for short. It has no quote
  marks.

# WHEN SOMETHING IS GIVEN

  Many tasks start like this:

      Given tire_price = 90, store the
      price of 4 tires in set_price.

  Given means that the line has already run. The box is there, so use its
  name and do not type that line again. "Already defined" means the same.

      set_price = tire_price * <<blue>>4<</blue>>

  Why not type 360? After your answer, the check often runs it once more
  with another value in the box. <<bold>>tire_price * 4<</bold>> is still right then.

# TRUE, FALSE AND NONE

  Some boxes hold the answer to a yes/no question. Python has two values for
  that, <<amber>>True<</amber>> and <<amber>>False<</amber>>. They are called <<bold>>booleans<</bold>>.

      has_lift = <<amber>>True<</amber>>
      is_full = <<amber>>False<</amber>>

  Each starts with a capital letter and has no quote marks. With quote marks
  it would be text. A third word, <<amber>>None<</amber>>, is neither of the
  two. It means "no value here".

# ROWS AND LABELLED VALUES

  A <<bold>>list<</bold>> is a row of values under one name. The values keep their order.
  Square brackets go around the row, with a comma between two values.

      bays = [<<green>>'Bay 1'<</green>>, <<green>>'Bay 2'<</green>>, <<green>>'Bay 3'<</green>>]

  Each value has a position. Python counts positions from 0, so the first
  one is number 0.

      <<amber>>print<</amber>>(bays[<<blue>>0<</blue>>])            <<dim>># Bay 1<</dim>>
      <<amber>>print<</amber>>(bays[<<blue>>2<</blue>>])            <<dim>># Bay 3<</dim>>

  A <<bold>>dict<</bold>> holds labelled values, like a form with a word in front of each
  line. The label is called the <<bold>>key<</bold>>. Curly braces go around the dict. Each
  pair is a key, a colon and a value. A comma stands between two pairs.

      part = {<<green>>'sku'<</green>>: <<green>>'B7'<</green>>, <<green>>'price'<</green>>: <<blue>>89.5<</blue>>}

  You look a value up by its key, in square brackets:

      <<amber>>print<</amber>>(part[<<green>>'price'<</green>>])      <<dim>># 89.5<</dim>>

  A key that is text needs its quote marks in both places.

# WHAT A CALL GIVES BACK

  Python has tools that are ready to use. You know <<amber>>print<</amber>>. Another one is
  <<amber>>len<</amber>>. It counts the values in a list. That number is called the <<bold>>length<</bold>> of
  the list. Write the name, then round brackets, and between them the thing
  that it should work on. That is a <<bold>>call<</bold>>.

  Many calls give a value back. Programmers say: the call <<bold>>returns<</bold>> it. Put
  it in a box to keep it.

      bays = [<<green>>'Bay 1'<</green>>, <<green>>'Bay 2'<</green>>, <<green>>'Bay 3'<</green>>]
      bay_total = <<amber>>len<</amber>>(bays)
      <<amber>>print<</amber>>(bay_total)          <<dim>># 3<</dim>>

# JOINING TEXT

  Between two strings, <<bold>>+<</bold>> joins them into one. The long word for this is
  concatenating.

      sign = <<green>>'Bay'<</green>> + <<green>>'7'<</green>>
      <<amber>>print<</amber>>(sign)               <<dim>># Bay7<</dim>>

  Python adds no space. If you want one, type it between the quote marks:

      sign = <<green>>'Bay '<</green>> + <<green>>'7'<</green>>
      <<amber>>print<</amber>>(sign)               <<dim>># Bay 7<</dim>>

  Both sides must be text. <<bold>>'Bay ' + 7<</bold>> stops with an error, because 7 without
  quote marks is a number.

  Between quote marks, <<bold>>#<</bold>> is part of the text. It starts no comment there:
  <<bold>>'Bay #' + '7'<</bold>> gives <<bold>>'Bay #7'<</bold>>.

# CONVERSIONS

  <<green>>'42000'<</green>> looks like a number, but it is text. Python will not turn it into
  a number by itself. You ask for it with a call:

      miles = <<amber>>int<</amber>>(<<green>>'42000'<</green>>)      <<dim>># 42000<</dim>>
      price = <<amber>>float<</amber>>(<<green>>'15.50'<</green>>)    <<dim>># 15.5<</dim>>
      label = <<amber>>str<</amber>>(<<blue>>42<</blue>>)           <<dim>># '42'<</dim>>

  <<amber>>int<</amber>> gives a whole number. <<amber>>float<</amber>> gives a number with a decimal point, and
  such a number is called a <<bold>>float<</bold>>. <<amber>>str<</amber>> gives a string.

  <<bold>>int('hello')<</bold>> cannot work: hello is not a number. Python stops and shows
  a <<red>>ValueError<</red>>. Every kind of error has a name like this one.

# ASKING QUESTIONS

  A comparison sign asks a question about two values. The answer is always
  <<amber>>True<</amber>> or <<amber>>False<</amber>>.

      sign  asks        True    False
      >     more than?  4 > 3   3 > 3
      <     less than?  2 < 3   3 < 3
      >=    at least?   3 >= 3  2 >= 3
      <=    at most?    3 <= 3  4 <= 3
      ==    the same?   3 == 3  3 == 4
      !=    different?  3 != 4  3 != 3

  Take care at the border. Is 3 more than 3? No, so <<bold>>3 > 3<</bold>> is <<amber>>False<</amber>>. Is 3
  at least 3? Yes, so <<bold>>3 >= 3<</bold>> is <<amber>>True<</amber>>.

  One <<bold>>=<</bold>> and two are different signs. <<bold>>=<</bold>> puts a value in a box. <<bold>>==<</bold>> asks
  whether two values are the same. It works for text too, and there a
  capital letter counts: <<bold>>'Red' == 'red'<</bold>> is <<amber>>False<</amber>>.

  The answer is a value like any other, so it can go in a box:

      is_long = <<blue>>120<</blue>> > <<blue>>100<</blue>>
      <<amber>>print<</amber>>(is_long)            <<dim>># True<</dim>>

# CHOOSING WITH if

  <<amber>>if<</amber>> asks a question. It runs the lines below it only when the answer is
  <<amber>>True<</amber>>.

      miles = <<blue>>120000<</blue>>
      <<amber>>if<</amber>> miles > <<blue>>100000<</blue>>:
          <<amber>>print<</amber>>(<<green>>'Service due'<</green>>)

  This shows Service due. The pieces:

      <<amber>>if<</amber>>              the choice starts
      miles > <<blue>>100000<</blue>>  the question
      :               ends the first line
      <<amber>>print<</amber>>(...)      a line that may run

  The last line starts with four spaces. They say that the line belongs to
  the <<amber>>if<</amber>>. Lines that belong together like this are called a <<bold>>block<</bold>>. The
  colon and the spaces are part of the code: without them Python stops.

  When the answer is <<amber>>False<</amber>>, Python skips the block, and nothing is shown.
  Do you want something to happen then too? Add <<bold>>else:<</bold>> below the block, right
  under the <<amber>>if<</amber>>, and give it a block of its own:

      <<amber>>if<</amber>> miles > <<blue>>100000<</blue>>:
          <<amber>>print<</amber>>(<<green>>'Service due'<</green>>)
      <<amber>>else<</amber>>:
          <<amber>>print<</amber>>(<<green>>'All good'<</green>>)

  Exactly one of the two blocks runs. They are also called branches.

# PRINTING MORE THAN ONE VALUE

  <<amber>>print<</amber>> can show several values. Put commas between them, and it shows them
  on one line with a space in between.

      <<amber>>print<</amber>>(<<green>>'Bay'<</green>>, <<blue>>3<</blue>>, <<green>>'is free'<</green>>)
      <<dim>># Bay 3 is free<</dim>>

  NEXT TIER: loops, which repeat work, and functions, which give work a
  name. You will also meet the tools that add up, sort and count a list.

---

# EXAMPLE 1

  Three kinds of values in three boxes, then one line that shows them.

      shop = <<green>>'Night Shift Auto'<</green>>
      open_jobs = <<blue>>7<</blue>>
      avg_ticket = <<blue>>412.5<</blue>>
      <<amber>>print<</amber>>(shop, open_jobs, avg_ticket)

  <<dim>>It shows Night Shift Auto 7 412.5. You never say which kind of value a
  box holds. Python sees it from the value.<</dim>>

# EXAMPLE 2

  Build a small dict, then read one value out by its key.

      car = {<<green>>'make'<</green>>: <<green>>'Nissan'<</green>>, <<green>>'model'<</green>>: <<green>>'Skyline GT-R'<</green>>, <<green>>'year'<</green>>: <<blue>>1996<</blue>>}
      <<amber>>print<</amber>>(car[<<green>>'make'<</green>>])        <<dim>># Nissan<</dim>>

  <<dim>>A key that is not in the dict stops the program with a KeyError. At
  Intermediate you will meet a safe way to ask: see <</dim>><<qid:py_int_08>><<dim>>.<</dim>>

# EXAMPLE 3

  Two branches. Exactly one of them runs.

      miles = <<blue>>80000<</blue>>
      <<amber>>if<</amber>> miles > <<blue>>100000<</blue>>:
          <<amber>>print<</amber>>(<<green>>'Service due'<</green>>)
      <<amber>>else<</amber>>:
          <<amber>>print<</amber>>(<<green>>'All good'<</green>>)

  <<dim>>It shows All good. At Amateur, a <</dim>><<amber>>for<</amber>><<dim>> loop asks such a question for every
  value in a list. The shape of the <</dim>><<amber>>if<</amber>><<dim>> stays the same. See <</dim>><<qid:py_am_01>><<dim>>.<</dim>>
