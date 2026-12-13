# PYTHON · TIER 2 CONCEPTS (AMATEUR)

  <<dim>>Loops, functions, and the iterables story. Once these click, you can write
  any procedural script.<</dim>>

# FOR LOOPS

  <<amber>>for<</amber>> iterates over an iterable. Lists, strings, dicts, ranges, files,
  anything that implements iteration.

      <<amber>>for<</amber>> bay <<amber>>in<</amber>> [<<green>>'Bay 1'<</green>>, <<green>>'Bay 2'<</green>>]:
          <<amber>>print<</amber>>(bay, <<green>>'is free'<</green>>)

  The variable <<bold>>bay<</bold>> takes each value in turn. The loop body runs once per
  item. No counter to manage by hand. If you need an index, use
  <<amber>>enumerate<</amber>>() at Experienced tier.

# WHILE LOOPS

  <<amber>>while<</amber>> runs as long as the condition is truthy. You manage the
  termination yourself. Common pattern: maintain a counter and stop at a
  threshold.

      countdown, i = [], <<blue>>3<</blue>>
      <<amber>>while<</amber>> i > <<blue>>0<</blue>>:
          countdown.append(i)
          i -= <<blue>>1<</blue>>
      <<dim>># countdown is now [3, 2, 1]<</dim>>

  <<red>>Forgetting to update the counter is the easiest way to hang Python.<</red>>
  Use <<amber>>for<</amber>> when the iteration count is known up front.

# FUNCTIONS

  <<amber>>def<</amber>> declares a reusable block. The signature names the parameters.
  <<amber>>return<</amber>> sends a value back; without it the function returns None.

      <<amber>>def<</amber>> <<teal>>area<</teal>>(width, height):
          <<amber>>return<</amber>> width * height

  Parameters are positional by default but can be passed by name:
  <<bold>>area(height=2, width=5)<</bold>>. Type annotations such as
  <<bold>>def area(width: float, height: float) -> float<</bold>> are optional and Python
  does not enforce them at runtime. You'll meet them on dataclass fields at
  Master tier; the cheatsheet has the full syntax.

# TUPLES AND UNPACKING

  Tuples are immutable, ordered sequences. Parentheses are optional. The
  killer feature is multi-assignment: a tuple on the right binds to a tuple
  of names on the left.

      model, hp = <<green>>'Supra'<</green>>, <<blue>>320<</blue>>
      a, b = b, a            <<dim>># swap without a temp<</dim>>

  Functions can return tuples to give back multiple values, and the caller
  unpacks the result.

# WORKHORSE BUILT-INS

  <<amber>>sum<</amber>>(iterable) totals numbers. <<amber>>sorted<</amber>>(iterable) returns a
  new sorted list. <<amber>>sorted<</amber>>([..], reverse=<<amber>>True<</amber>>) sorts high to
  low. <<amber>>zip<</amber>>(a, b) pairs two iterables element-wise.

      <<amber>>list<</amber>>(<<amber>>zip<</amber>>([<<blue>>1<</blue>>, <<blue>>2<</blue>>], [<<green>>'a'<</green>>, <<green>>'b'<</green>>]))   <<dim>># [(1, 'a'), (2, 'b')]<</dim>>

  <<amber>>zip<</amber>> stops at the shortest input and drops the rest without a word.
  Pass <<bold>>strict=True<</bold>> (Python 3.10+) when the lengths must match: a
  mismatch then raises <<red>>ValueError<</red>> instead of losing data.

      <<amber>>list<</amber>>(<<amber>>zip<</amber>>([<<green>>'oil'<</green>>, <<green>>'air'<</green>>, <<green>>'cabin'<</green>>], [<<blue>>12<</blue>>, <<blue>>30<</blue>>]))   <<dim>># [('oil', 12), ('air', 30)]<</dim>>
      <<amber>>list<</amber>>(<<amber>>zip<</amber>>(<<green>>'abc'<</green>>, [<<blue>>1<</blue>>, <<blue>>2<</blue>>], strict=<<amber>>True<</amber>>))   <<dim>># ValueError: argument 2 is shorter<</dim>>

  Strings have <<bold>>.split<</bold>>(sep) and <<bold>>.count<</bold>>(sub). Lists have
  <<bold>>.append<</bold>>, <<bold>>.count<</bold>>, <<bold>>.sort<</bold>> (in place).

  <<bold>>.removeprefix<</bold>>(p) and <<bold>>.removesuffix<</bold>>(s) (Python 3.9+) cut
  an exact piece off one end, if it is there. Don't use <<bold>>.strip<</bold>> for
  this: it removes any of the listed characters, not the whole string.

      <<green>>'INV-2041'<</green>>.removeprefix(<<green>>'INV-'<</green>>)      <<dim>># '2041'<</dim>>
      <<green>>'report.txt'<</green>>.removesuffix(<<green>>'.txt'<</green>>)   <<dim>># 'report'<</dim>>
      <<green>>'report.txt'<</green>>.rstrip(<<green>>'.txt'<</green>>)         <<dim>># 'repor'  (t, x, . all stripped)<</dim>>

# F-STRING BASICS

  <<green>>f'...'<</green>> interpolates expressions. Curly braces hold the value.

      <<green>>f'Bay {number} is free'<</green>>

  At Intermediate tier you'll learn formatting specifiers like
  <<bold>>:.2f<</bold>> and <<bold>>:,<</bold>>.

  NEXT TIER: list and dict comprehensions, lambdas, <<amber>>map<</amber>> and
  <<amber>>filter<</amber>>, default arguments. The shift is from "loop and append" to
  "describe the result."

---

# EXAMPLE 1

  Iterate a list and accumulate. Vanilla for-loop pattern.

      total_cost = <<blue>>0<</blue>>
      <<amber>>for<</amber>> order <<amber>>in<</amber>> [<<blue>>100<</blue>>, <<blue>>250<</blue>>, <<blue>>75<</blue>>, <<blue>>300<</blue>>]:
          total_cost += order
      <<amber>>print<</amber>>(total_cost)

  <<dim>>This is what <</dim>><<amber>>sum<</amber>>()<<dim>> does internally. The built-in is
  shorter and faster. Reach for it whenever you see "loop, accumulate, return
  the total."<</dim>>

# EXAMPLE 2

  Define a function with a default argument. Defaults are evaluated once at
  definition time.

      <<amber>>def<</amber>> <<teal>>markup<</teal>>(base, rate=<<blue>>0.20<</blue>>):
          <<amber>>return<</amber>> base * (<<blue>>1<</blue>> + rate)

      <<amber>>print<</amber>>(<<teal>>markup<</teal>>(<<blue>>100<</blue>>))         <<dim>># 120.0 (rate defaulted)<</dim>>
      <<amber>>print<</amber>>(<<teal>>markup<</teal>>(<<blue>>100<</blue>>, <<blue>>0.40<</blue>>))   <<dim>># 140.0 (rate explicit)<</dim>>

  <<dim>>A subtle gotcha: never use mutable default values like an empty list or
  empty dict. They share state across calls. Use None and assign inside the body.<</dim>>

# EXAMPLE 3

  Build a list with a loop, previewing list comprehensions. Right now:

      with_tax = []
      <<amber>>for<</amber>> price <<amber>>in<</amber>> [<<blue>>100<</blue>>, <<blue>>250<</blue>>, <<blue>>40<</blue>>]:
          with_tax.append(price * <<blue>>1.08<</blue>>)

  <<dim>>At the next tier the same logic compresses to one line:<</dim>>

      with_tax = [price * <<blue>>1.08<</blue>> <<amber>>for<</amber>> price <<amber>>in<</amber>> [<<blue>>100<</blue>>, <<blue>>250<</blue>>, <<blue>>40<</blue>>]]

  <<dim>>Same loop, same result, but the shape of the code matches the shape of
  the data: one input per output. See <</dim>><<qid:py_int_01>><<dim>>.<</dim>>
