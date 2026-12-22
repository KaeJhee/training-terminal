# PYTHON · TIER 3 CONCEPTS (INTERMEDIATE)

  <<dim>>Until now you told Python each step. In this tier you say what the result
  looks like, and Python does the steps. Read the section that your question
  needs.<</dim>>

# LIST COMPREHENSIONS

  You know this loop: start with an empty list, go through the values, append
  one thing per round. A <<bold>>list comprehension<</bold>> does the same work in one line.

      bills = [<<blue>>40<</blue>>, <<blue>>25<</blue>>, <<blue>>60<</blue>>]
      <<amber>>print<</amber>>([b + <<blue>>5<</blue>> <<amber>>for<</amber>> b <<amber>>in<</amber>> bills])         <<dim>># [45, 30, 65]<</dim>>

      b + <<blue>>5<</blue>>             what goes into the new list
      <<amber>>for<</amber>> b <<amber>>in<</amber>> bills    where b comes from, one value per round

  Read it from the <<amber>>for<</amber>>: for each b in bills, put in b + 5.

  An <<amber>>if<</amber>> at the end keeps only some of the values:

      <<amber>>print<</amber>>([b <<amber>>for<</amber>> b <<amber>>in<</amber>> bills <<amber>>if<</amber>> b < <<blue>>50<</blue>>])   <<dim>># [40, 25]<</dim>>

  The question comes first. A value that gets the answer <<amber>>False<</amber>> is left out.
  The part in front is plain <<bold>>b<</bold>> here, so the values go in unchanged.

# DICT COMPREHENSIONS

  This is the same shape for a dict. Use curly braces, and write a key, a
  colon and a value in front of the <<amber>>for<</amber>>.

      names = [<<green>>'Ana'<</green>>, <<green>>'Boris'<</green>>]
      <<amber>>print<</amber>>({n: <<amber>>len<</amber>>(n) <<amber>>for<</amber>> n <<amber>>in<</amber>> names})     <<dim>># {'Ana': 3, 'Boris': 5}<</dim>>

  In place of a list you can go through a <<amber>>range<</amber>>. Remember that it stops
  before its second number. To count from 1 up to and including 10, write
  <<bold>>range(1, 11)<</bold>>.

  Two stars mean "to the power of". <<bold>>5**2<</bold>> is 5 * 5, so 25: the <<bold>>square<</bold>> of 5.
  <<bold>>2**3<</bold>> is 2 * 2 * 2, so 8.

# DEFAULT ARGUMENTS

  A parameter can have a value to fall back on, its <<bold>>default<</bold>>. Write it with
  <<bold>>=<</bold>> in the first line of the function. The caller may then leave that
  argument out.

      <<amber>>def<</amber>> <<teal>>with_discount<</teal>>(amount, pct=<<blue>>0.10<</blue>>):
          <<amber>>return<</amber>> amount * (<<blue>>1<</blue>> - pct)

      <<amber>>print<</amber>>(with_discount(<<blue>>200<</blue>>))             <<dim>># 180.0<</dim>>
      <<amber>>print<</amber>>(with_discount(<<blue>>200<</blue>>, <<blue>>0.5<</blue>>))        <<dim>># 100.0<</dim>>

  In the first call <<bold>>pct<</bold>> is 0.10. In the second call 0.5 takes its place.
  Parameters with a default come last.

  What stands in brackets is worked out first. Without them Python
  multiplies before it adds or takes away: <<bold>>200 * 1 - 0.10<</bold>> is 199.9.

# A LIST OF DICTS

  Data often comes as a list with one dict per row.

      jobs = [{<<green>>'car'<</green>>: <<green>>'Golf'<</green>>, <<green>>'hours'<</green>>: <<blue>>2<</blue>>}, {<<green>>'car'<</green>>: <<green>>'Civic'<</green>>, <<green>>'hours'<</green>>: <<blue>>5<</blue>>}]
      <<amber>>print<</amber>>(jobs[<<blue>>0<</blue>>][<<green>>'hours'<</green>>])               <<dim>># 2<</dim>>

  In a loop or a comprehension each round gives you one dict. Square
  brackets read a key from it.

      <<amber>>print<</amber>>([j[<<green>>'car'<</green>>] <<amber>>for<</amber>> j <<amber>>in<</amber>> jobs])       <<dim>># ['Golf', 'Civic']<</dim>>

# ADDING UP WITHOUT A LIST

  Between the brackets of <<amber>>sum<</amber>> you may leave out the square brackets of a
  comprehension. What is left is called a <<bold>>generator expression<</bold>>. It hands
  its values to <<amber>>sum<</amber>> one by one, and no list is made on the way.

      <<amber>>print<</amber>>(<<amber>>sum<</amber>>(b + <<blue>>5<</blue>> <<amber>>for<</amber>> b <<amber>>in<</amber>> bills))      <<dim>># 140<</dim>>

  An <<amber>>if<</amber>> at the end works here too: <<bold>>sum(b for b in bills if b < 50)<</bold>> is 65.

# LAMBDAS

  A <<bold>>lambda<</bold>> is a small function without a name, on one line.

      add_five = <<amber>>lambda<</amber>> price: price + <<blue>>5<</blue>>
      <<amber>>print<</amber>>(add_five(<<blue>>20<</blue>>))                   <<dim>># 25<</dim>>

      <<amber>>lambda<</amber>>        a small function starts here
      price         what goes in
      price + <<blue>>5<</blue>>     what comes back; there is no return

  Most lambdas never get a name. You write them right where another tool
  asks for a function, as in the next two sections.

# MAP AND FILTER

  <<amber>>map<</amber>> calls a function on every value. <<amber>>filter<</amber>> keeps the values for which
  the function gives back <<amber>>True<</amber>>. Both take the function first and the list
  second.

      ages = [<<blue>>12<</blue>>, <<blue>>30<</blue>>, <<blue>>17<</blue>>, <<blue>>45<</blue>>]
      <<amber>>print<</amber>>(<<amber>>list<</amber>>(<<amber>>map<</amber>>(<<amber>>lambda<</amber>> a: a + <<blue>>1<</blue>>, ages)))        <<dim>># [13, 31, 18, 46]<</dim>>
      <<amber>>print<</amber>>(<<amber>>list<</amber>>(<<amber>>filter<</amber>>(<<amber>>lambda<</amber>> a: a >= <<blue>>18<</blue>>, ages)))   <<dim>># [30, 45]<</dim>>

  Like <<amber>>zip<</amber>>, both hand out their values one by one. <<bold>>list(...)<</bold>> collects them
  into a list.

  For numbers there is one more sign. <<bold>>%<</bold>> gives the <<bold>>remainder<</bold>>: what is left
  over after dividing. <<bold>>7 % 2<</bold>> is 1, and <<bold>>8 % 2<</bold>> is 0. A number is <<bold>>even<</bold>> when
  nothing is left over after dividing by 2.

# SORTING BY ONE PART

  <<amber>>sorted<</amber>> puts numbers or strings in order by itself. It cannot say which of
  two dicts comes first. Give it <<bold>>key=<</bold>> and a function. <<amber>>sorted<</amber>> calls the
  function on every value, and compares what comes back.

      stock = [{<<green>>'sku'<</green>>: <<green>>'pad'<</green>>, <<green>>'price'<</green>>: <<blue>>30<</blue>>}, {<<green>>'sku'<</green>>: <<green>>'bolt'<</green>>, <<green>>'price'<</green>>: <<blue>>2<</blue>>}]
      in_order = <<amber>>sorted<</amber>>(stock, key=<<amber>>lambda<</amber>> s: s[<<green>>'price'<</green>>])
      <<amber>>print<</amber>>([s[<<green>>'sku'<</green>>] <<amber>>for<</amber>> s <<amber>>in<</amber>> in_order])   <<dim>># ['bolt', 'pad']<</dim>>

  The whole dicts are sorted, not only their prices. Lowest first is called
  <<bold>>ascending<</bold>>, highest first <<bold>>descending<</bold>>. <<bold>>reverse=True<</bold>> still turns the order
  around.

# A KEY THAT MAY BE MISSING

  Square brackets stop with a <<red>>KeyError<</red>> when the dict does not have the key.
  The method <<bold>>.get<</bold>> does not stop. It takes the key and a default. It returns
  the value of the key, or the default when the key is not there.

      part = {<<green>>'sku'<</green>>: <<green>>'BRK-01'<</green>>, <<green>>'qty'<</green>>: <<blue>>4<</blue>>}
      <<amber>>print<</amber>>(part.get(<<green>>'qty'<</green>>, <<blue>>0<</blue>>))             <<dim>># 4<</dim>>
      <<amber>>print<</amber>>(part.get(<<green>>'bin'<</green>>, <<green>>'none'<</green>>))        <<dim>># none<</dim>>

# SETS

  A <<bold>>set<</bold>> holds each value only once, in no order that you can count on. It
  has curly braces like a dict, but no colons.

      monday = {<<green>>'Ana'<</green>>, <<green>>'Bo'<</green>>, <<green>>'Kim'<</green>>}
      tuesday = {<<green>>'Bo'<</green>>, <<green>>'Kim'<</green>>, <<green>>'Lee'<</green>>}

      monday & tuesday    who is in both: the intersection
      monday | tuesday    who is in at least one: the union
      monday - tuesday    who is only in monday: the difference

  <<amber>>sorted<</amber>> takes a set too, and returns a list in order:

      <<amber>>print<</amber>>(<<amber>>sorted<</amber>>(monday | tuesday))       <<dim>># ['Ana', 'Bo', 'Kim', 'Lee']<</dim>>

# F-STRING FORMATTING

  Inside the braces, a colon after the value says how to show it. <<bold>>:.2f<</bold>> means
  two digits after the point.

      liters = <<blue>>3.456<</blue>>
      <<amber>>print<</amber>>(<<green>>f'{liters:.2f} L in the can'<</green>>)   <<dim>># 3.46 L in the can<</dim>>
      <<amber>>print<</amber>>(<<green>>f'{12:.2f}'<</green>>)                    <<dim>># 12.00<</dim>>
      <<amber>>print<</amber>>(<<green>>f'{1234567:,}'<</green>>)                 <<dim>># 1,234,567<</dim>>

  A sign outside the braces, such as $, is shown as you typed it.

# COPYING A DICT WITH ONE MORE KEY

  Two stars in front of a dict pour all its pairs into a new one. Add your
  own pair after them.

      job = {<<green>>'car'<</green>>: <<green>>'Golf'<</green>>, <<green>>'hours'<</green>>: <<blue>>2<</blue>>}
      <<amber>>print<</amber>>({**job, <<green>>'bay'<</green>>: <<blue>>3<</blue>>})
      <<dim>># {'car': 'Golf', 'hours': 2, 'bay': 3}<</dim>>

  <<bold>>job<</bold>> itself does not change. If a key comes twice, the last one wins.
  Since Python 3.9 you can also write <<bold>>job | {'bay': 3}<</bold>>.

# EXTRA

  <<dim>>No question needs this section. Come back to it when you want more.<</dim>>

  Curly braces without a colon build a set: <<bold>>{n[0] for n in names}<</bold>>.

  <<bold>>:=<</bold>> gives a value a name in the middle of a line (Python 3.8 and later). The
  question and the result can then share it:

      quotes = [<<blue>>120<</blue>>, <<blue>>80<</blue>>, <<blue>>300<</blue>>]
      big = [q <<amber>>for<</amber>> p <<amber>>in<</amber>> quotes <<amber>>if<</amber>> (q := p + <<blue>>25<</blue>>) > <<blue>>120<</blue>>]
      <<amber>>print<</amber>>(big)                            <<dim>># [145, 325]<</dim>>

  Since Python 3.12 you can use the same quote marks again inside the braces
  of an f-string. Before that it was a <<red>>SyntaxError<</red>>.

      car = {<<green>>'model'<</green>>: <<green>>'Miata'<</green>>}
      <<amber>>print<</amber>>(<<green>>f'Model: {car['<</green>>model<<green>>']}'<</green>>)       <<dim>># Model: Miata<</dim>>

  <<dim>>For machine learning: comprehensions and lambdas are how you prepare
  data before it goes into a model.<</dim>>

  NEXT TIER: classes, which keep facts and functions together, a way to
  catch errors, and more tools for counting.

---

# EXAMPLE 1

  Keep some rows and read one key from each. The question uses another key
  than the result.

      tires = [{<<green>>'id'<</green>>: <<green>>'FL'<</green>>, <<green>>'depth'<</green>>: <<blue>>2<</blue>>}, {<<green>>'id'<</green>>: <<green>>'FR'<</green>>, <<green>>'depth'<</green>>: <<blue>>6<</blue>>},
               {<<green>>'id'<</green>>: <<green>>'RL'<</green>>, <<green>>'depth'<</green>>: <<blue>>1<</blue>>}]
      worn = [t[<<green>>'id'<</green>>] <<amber>>for<</amber>> t <<amber>>in<</amber>> tires <<amber>>if<</amber>> t[<<green>>'depth'<</green>>] < <<blue>>3<</blue>>]
      <<amber>>print<</amber>>(worn)                           <<dim>># ['FL', 'RL']<</dim>>

  <<dim>>The loop with an empty list and an append takes four lines for this.<</dim>>

# EXAMPLE 2

  Sort by two things. The lambda returns a tuple: first the team, then the
  score with a minus sign, so that a high score comes first.

      players = [{<<green>>'name'<</green>>: <<green>>'Bo'<</green>>, <<green>>'team'<</green>>: <<green>>'B'<</green>>, <<green>>'score'<</green>>: <<blue>>7<</blue>>},
                 {<<green>>'name'<</green>>: <<green>>'Ana'<</green>>, <<green>>'team'<</green>>: <<green>>'A'<</green>>, <<green>>'score'<</green>>: <<blue>>4<</blue>>},
                 {<<green>>'name'<</green>>: <<green>>'Kim'<</green>>, <<green>>'team'<</green>>: <<green>>'A'<</green>>, <<green>>'score'<</green>>: <<blue>>9<</blue>>}]
      ranked = <<amber>>sorted<</amber>>(players, key=<<amber>>lambda<</amber>> p: (p[<<green>>'team'<</green>>], -p[<<green>>'score'<</green>>]))
      <<amber>>print<</amber>>([p[<<green>>'name'<</green>>] <<amber>>for<</amber>> p <<amber>>in<</amber>> ranked])    <<dim>># ['Kim', 'Ana', 'Bo']<</dim>>

  <<dim>>Python compares the first part of the tuples. Only when it is the same
  does it look at the second part.<</dim>>

# EXAMPLE 3

  Facts in a dict, and a function that works on them:

      <<amber>>def<</amber>> <<teal>>is_late<</teal>>(job):
          <<amber>>return<</amber>> job[<<green>>'days'<</green>>] > <<blue>>3<</blue>>

      job = {<<green>>'car'<</green>>: <<green>>'Golf'<</green>>, <<green>>'days'<</green>>: <<blue>>5<</blue>>}
      <<amber>>print<</amber>>(is_late(job))                   <<dim>># True<</dim>>

  <<dim>>At the next tier the facts and the function move into one place, a
  class. See <</dim>><<qid:py_exp_01>><<dim>>.<</dim>>
