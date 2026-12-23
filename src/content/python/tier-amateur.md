# PYTHON · TIER 2 CONCEPTS (AMATEUR)

  <<dim>>Loops repeat work. Functions give work a name. A handful of ready-made
  tools do the rest. Read the section that your question needs.<</dim>>

# FOR LOOPS

  A <<amber>>for<</amber>> loop takes the values of a list one at a time. It runs its block
  once for each value.

      <<amber>>for<</amber>> bay <<amber>>in<</amber>> [<<green>>'Bay 1'<</green>>, <<green>>'Bay 2'<</green>>]:
          <<amber>>print<</amber>>(bay, <<green>>'is free'<</green>>)

      <<dim>># Bay 1 is free<</dim>>
      <<dim>># Bay 2 is free<</dim>>

  <<bold>>bay<</bold>> is a box, and you choose its name. In the first round it holds
  <<green>>'Bay 1'<</green>>, in the second round <<green>>'Bay 2'<</green>>. The colon and the four spaces work
  as they do with <<amber>>if<</amber>>: the lines that start with four spaces are the block.

  A <<amber>>for<</amber>> loop can also go through a string, one character per round, or
  through a dict, one key per round. The word for all of these is <<bold>>iterable<</bold>>.

  <<amber>>range<</amber>> makes numbers to go through. <<bold>>range(1, 4)<</bold>> gives 1, 2 and 3: it starts
  at the first number and stops before the second. <<bold>>range(3)<</bold>> starts at 0 and
  gives 0, 1 and 2.

# FUNCTIONS

  A function is a recipe with a name. You write it once and use it as often
  as you like.

      <<amber>>def<</amber>> <<teal>>area<</teal>>(width, height):
          <<amber>>return<</amber>> width * height

      <<amber>>def<</amber>>            a function starts
      area           its name
      width, height  what goes in
      <<amber>>return<</amber>>         hands an answer back

  The names between the brackets are called <<bold>>parameters<</bold>>. They are boxes
  that are filled when somebody uses the function.

  Writing a recipe cooks nothing. The function runs when you <<bold>>call<</bold>> it:

      floor = area(<<blue>>2<</blue>>, <<blue>>5<</blue>>)
      <<amber>>print<</amber>>(floor)              <<dim>># 10<</dim>>

  In this call <<bold>>width<</bold>> is 2 and <<bold>>height<</bold>> is 5. The function works out 2 * 5 and
  returns 10, and <<bold>>floor<</bold>> keeps it. The values that you put in, 2 and 5, are
  called <<bold>>arguments<</bold>>.

  You can also write the name of a parameter in the call:
  <<bold>>area(height=5, width=2)<</bold>>. That is a <<bold>>keyword argument<</bold>>. The order does not
  matter then.

  <<amber>>return<</amber>> is not <<amber>>print<</amber>>. <<amber>>print<</amber>> shows a value to people. <<amber>>return<</amber>> hands it to
  the line that made the call. When a task says that it checks <<bold>>area(2, 5)<</bold>>,
  the checker makes that call and looks at what comes back. A function
  without <<amber>>return<</amber>> gives back <<amber>>None<</amber>>.

# TUPLES AND UNPACKING

  A <<bold>>tuple<</bold>> is a row of values that never changes. It looks like a list, with
  round brackets:

      spot = (<<green>>'Bay 2'<</green>>, <<blue>>14<</blue>>)

  You can take it apart in one line. Write a name for each value on the left
  of <<bold>>=<</bold>>, with commas between the names. This is called <<bold>>unpacking<</bold>>.

      bay, hour = spot
      <<amber>>print<</amber>>(bay)                <<dim>># Bay 2<</dim>>
      <<amber>>print<</amber>>(hour)               <<dim>># 14<</dim>>

  The first name gets the first value, the second name the second. There must
  be as many names as values.

# METHODS: WHAT THE DOT DOES

  Some functions belong to a value. You write the value, a dot and then the
  call. A function like that is called a <<bold>>method<</bold>>.

      jobs = [<<green>>'oil'<</green>>, <<green>>'tires'<</green>>]
      jobs.append(<<green>>'brakes'<</green>>)
      <<amber>>print<</amber>>(jobs)
      <<dim>># ['oil', 'tires', 'brakes']<</dim>>

  Read <<bold>>jobs.append('brakes')<</bold>> as: jobs, put 'brakes' at your end. <<bold>>.append<</bold>>
  changes the list itself. It has no answer to give back, so do not put
  <<bold>>jobs =<</bold>> in front of it.

  After <<bold>>other = jobs<</bold>> there is still only one list, with two names. What you
  append to one shows up under the other too. <<bold>>list(jobs)<</bold>> makes a real copy.

  A list may start with nothing in it. <<bold>>[]<</bold>> is an <<bold>>empty list<</bold>>, ready to be
  filled:

      done = []
      done.append(<<green>>'oil'<</green>>)
      <<amber>>print<</amber>>(done)               <<dim>># ['oil']<</dim>>

# WHILE LOOPS

  <<amber>>while<</amber>> asks a question before every round. As long as the answer is <<amber>>True<</amber>>,
  it runs its block again. Most of the time a number does the counting. You
  set it before the loop and change it inside the block.

      countdown = []
      i = <<blue>>3<</blue>>
      <<amber>>while<</amber>> i > <<blue>>0<</blue>>:
          countdown.append(i)
          i -= <<blue>>1<</blue>>
      <<amber>>print<</amber>>(countdown)    <<dim>># [3, 2, 1]<</dim>>

  <<bold>>i -= 1<</bold>> is short for <<bold>>i = i - 1<</bold>>: take 1 away from what is in the box.
  <<bold>>i += 1<</bold>> adds 1 to it. Other numbers work too.

      round  i  i > 0  countdown after
      1      3  True   [3]
      2      2  True   [3, 2]
      3      1  True   [3, 2, 1]
             0  False  the loop stops

  Look at the border. 0 is not in the list, because <<bold>>0 > 0<</bold>> is <<amber>>False<</amber>>. With
  <<bold>>i >= 0<</bold>> it would be in.

  <<red>>If you forget to change the number, the loop never ends.<</red>> When you
  already have a list to go through, use <<amber>>for<</amber>>.

# F-STRINGS

  An <<bold>>f-string<</bold>> is a string with gaps that Python fills in. Put an f in front
  of the first quote mark. Write a name between curly braces, and its value
  takes that place.

      number = <<blue>>3<</blue>>
      sign = <<green>>f'Bay {number} is free'<</green>>
      <<amber>>print<</amber>>(sign)    <<dim>># Bay 3 is free<</dim>>

  Everything outside the braces stays as you typed it, spaces too. The value
  may be a number: here you need no <<amber>>str<</amber>>. An f-string can stand wherever a
  string can, also after <<amber>>return<</amber>>.

# ADDING UP AND SORTING

  <<amber>>sum<</amber>> adds up the numbers of a list and returns the total. <<amber>>sorted<</amber>> returns a
  new list in order, lowest first. The old list stays as it is.

      bills = [<<blue>>40<</blue>>, <<blue>>25<</blue>>, <<blue>>60<</blue>>]
      <<amber>>print<</amber>>(<<amber>>sum<</amber>>(bills))    <<dim>># 125<</dim>>
      <<amber>>print<</amber>>(<<amber>>sorted<</amber>>(bills))
      <<dim>># [25, 40, 60]<</dim>>

  For highest first, give <<amber>>sorted<</amber>> a second argument, <<bold>>reverse=True<</bold>>. It is a
  keyword argument that works like a switch, and <<amber>>True<</amber>> means on:
  <<bold>>sorted(bills, reverse=True)<</bold>> returns [60, 40, 25].

  Both return their answer, so put a name and <<bold>>=<</bold>> in front to keep it.

# COUNTING AND CUTTING

  Here are two more methods. <<bold>>.count<</bold>> belongs to a list. It returns how many
  of its values are the same as the one in the brackets.

      grades = [<<green>>'B'<</green>>, <<green>>'A'<</green>>, <<green>>'B'<</green>>, <<green>>'b'<</green>>]
      <<amber>>print<</amber>>(grades.count(<<green>>'B'<</green>>))  <<dim>># 2<</dim>>

  The small b is another string, so it does not count.

  <<bold>>.split<</bold>> belongs to a string. It cuts the text at each place where it finds
  the string in the brackets. It returns the pieces as a list.

      time = <<green>>'10:45:00'<</green>>
      <<amber>>print<</amber>>(time.split(<<green>>':'<</green>>))
      <<dim>># ['10', '45', '00']<</dim>>

  The colons are gone, and the pieces are still strings.

# ZIP: TWO LISTS SIDE BY SIDE

  <<amber>>zip<</amber>> joins two lists like the two sides of a zipper: first with first,
  second with second. Each pair is a tuple.

      hours = [<<blue>>9<</blue>>, <<blue>>10<</blue>>]
      cars = [<<green>>'Civic'<</green>>, <<green>>'Golf'<</green>>]
      pairs = <<amber>>list<</amber>>(zip(hours, cars))
      <<amber>>print<</amber>>(pairs)
      <<dim>># [(9, 'Civic'), (10, 'Golf')]<</dim>>

  <<amber>>zip<</amber>> alone only hands out the pairs, one by one. <<bold>>list(...)<</bold>> around it
  collects them and makes a list of them.

  If one list is longer, <<amber>>zip<</amber>> stops at the end of the shorter one and says
  nothing.

# EXTRA

  <<dim>>No question needs this section. Come back to it when you want more.<</dim>>

  <<bold>>zip(a, b, strict=True)<</bold>> stops with a <<red>>ValueError<</red>> when the lists differ in
  length (Python 3.10 and later).

  <<bold>>.removeprefix<</bold>> and <<bold>>.removesuffix<</bold>> cut one exact piece off an end (Python 3.9
  and later). <<bold>>.rstrip<</bold>> is no good for that. It takes single characters away
  from the right end, here each . and t and x that it finds there.

      <<amber>>print<</amber>>(<<green>>'INV-7'<</green>>.removeprefix(<<green>>'INV-'<</green>>))
      <<dim>># 7<</dim>>
      file = <<green>>'report.txt'<</green>>
      <<amber>>print<</amber>>(file.removesuffix(<<green>>'.txt'<</green>>))
      <<dim>># report<</dim>>
      <<amber>>print<</amber>>(file.rstrip(<<green>>'.txt'<</green>>))
      <<dim>># repor<</dim>>

  NEXT TIER: lists and dicts built in one line, small functions without a
  name, and arguments that you may leave out.

---

# EXAMPLE 1

  Add up a list by hand. The total starts at 0 and grows in every round.

      total_cost = <<blue>>0<</blue>>
      <<amber>>for<</amber>> order <<amber>>in<</amber>> [<<blue>>100<</blue>>, <<blue>>250<</blue>>, <<blue>>75<</blue>>, <<blue>>300<</blue>>]:
          total_cost += order
      <<amber>>print<</amber>>(total_cost)         <<dim>># 725<</dim>>

  <<dim>>This is what <</dim>><<amber>>sum<</amber>><<dim>> does inside. Use the ready-made tool when there is one.<</dim>>

# EXAMPLE 2

  A function with a loop in it. The caller gets one string back.

      <<amber>>def<</amber>> <<teal>>initials<</teal>>(names):
          letters = <<green>>''<</green>>
          <<amber>>for<</amber>> name <<amber>>in<</amber>> names:
              letters += name[<<blue>>0<</blue>>]
          <<amber>>return<</amber>> letters

      <<amber>>print<</amber>>(initials([<<green>>'Ana'<</green>>, <<green>>'Bo'<</green>>, <<green>>'Kim'<</green>>]))      <<dim>># ABK<</dim>>

  <<dim>>A string has positions too, so name[0] is its first character. += joins
  the character to the text that is there already. The return stands to the
  left of the block, so it runs once, after the last round.<</dim>>

# EXAMPLE 3

  Build a new list with a loop:

      with_tax = []
      <<amber>>for<</amber>> price <<amber>>in<</amber>> [<<blue>>100<</blue>>, <<blue>>250<</blue>>, <<blue>>40<</blue>>]:
          with_tax.append(price * <<blue>>1.08<</blue>>)
      <<amber>>print<</amber>>(with_tax)           <<dim>># [108.0, 270.0, 43.2]<</dim>>

  <<dim>>At the next tier the same work fits on one line:<</dim>>

      with_tax = [price * <<blue>>1.08<</blue>> <<amber>>for<</amber>> price <<amber>>in<</amber>> [<<blue>>100<</blue>>, <<blue>>250<</blue>>, <<blue>>40<</blue>>]]

  <<dim>>It is the same loop with the same result. See <</dim>><<qid:py_int_01>><<dim>>.<</dim>>
