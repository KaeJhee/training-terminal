# PYTHON · TIER 3 CONCEPTS (INTERMEDIATE)

  <<dim>>The shift this tier: from imperative "do these steps" to declarative
  "describe the result." Comprehensions, lambdas, and the functional triad
  (map, filter, reduce-style) all serve that shift.<</dim>>

# LIST COMPREHENSIONS

  A comprehension is a one-line expression that builds a collection from an
  iterable. Three pieces: the output expression, the <<amber>>for<</amber>> clause,
  and an optional <<amber>>if<</amber>> filter.

      squared    = [x**<<blue>>2<</blue>> <<amber>>for<</amber>> x <<amber>>in<</amber>> nums]
      cheap      = [p <<amber>>for<</amber>> p <<amber>>in<</amber>> prices <<amber>>if<</amber>> p < <<blue>>200<</blue>>]
      labeled    = [(name, len(name)) <<amber>>for<</amber>> name <<amber>>in<</amber>> mechanics]

  <<dim>>Read it left-to-right: "for each x in nums, give me x squared." The
  filter, when present, runs before the output expression.<</dim>>

  When the filter and the output need the same computed value, bind it once
  with the walrus operator <<bold>>:=<</bold>> (Python 3.8+) inside the filter. The
  output expression can then reuse the name instead of computing it again.

      quotes = [<<blue>>120<</blue>>, <<blue>>80<</blue>>, <<blue>>300<</blue>>]
      big = [q <<amber>>for<</amber>> p <<amber>>in<</amber>> quotes <<amber>>if<</amber>> (q := p + <<blue>>25<</blue>>) > <<blue>>120<</blue>>]   <<dim>># [145, 325]<</dim>>

# DICT AND SET COMPREHENSIONS

  Same shape, different braces. Dict comprehensions need a key:value pair in
  the output expression.

      cubes   = {x: x**<<blue>>3<</blue>> <<amber>>for<</amber>> x <<amber>>in<</amber>> <<amber>>range<</amber>>(<<blue>>1<</blue>>, <<blue>>4<</blue>>)}   <<dim>># {1: 1, 2: 8, 3: 27}<</dim>>
      lower   = {tag.lower() <<amber>>for<</amber>> tag <<amber>>in<</amber>> tags}

# LAMBDAS

  An anonymous, single-expression function. Useful as an argument to
  higher-order functions like <<amber>>sorted<</amber>>, <<amber>>map<</amber>>, <<amber>>filter<</amber>>.
  No statements, just an expression.

      sorted(people, key=<<amber>>lambda<</amber>> p: p[<<green>>'name'<</green>>])

  <<dim>>If your lambda is more than one expression, write a real function with
  <</dim>><<amber>>def<</amber>><<dim>>. Readability matters more than brevity.<</dim>>

# MAP, FILTER, AND THE COMPREHENSION TRADEOFF

  <<amber>>map<</amber>>(fn, iter) applies fn to every element. <<amber>>filter<</amber>>(pred,
  iter) keeps elements where pred is truthy. Both return iterators, so you
  usually wrap them in <<amber>>list<</amber>>().

      <<amber>>list<</amber>>(<<amber>>map<</amber>>(<<amber>>lambda<</amber>> x: x + <<blue>>1<</blue>>, nums))
      <<amber>>list<</amber>>(<<amber>>filter<</amber>>(<<amber>>lambda<</amber>> x: x > <<blue>>2<</blue>>, nums))

  Most Pythonistas prefer comprehensions for these because the syntax is more
  direct: <<bold>>[x + 1 for x in nums]<</bold>> vs the map version. Both are correct.
  Comprehensions chain better and skip the <<amber>>list<</amber>>() wrapper.

# DEFAULT ARGUMENTS AND .get()

  Function defaults handle "usually this, sometimes that" without a wrapper.
  <<bold>>dict.get<</bold>>(key, default) does the same thing for dictionary lookups.

      <<amber>>def<</amber>> <<teal>>with_discount<</teal>>(amount, pct=<<blue>>0.10<</blue>>):
          <<amber>>return<</amber>> amount * (<<blue>>1<</blue>> - pct)

      d.get(<<green>>'missing'<</green>>, <<blue>>0<</blue>>)

  <<dim>>Both protect you from "this thing might not be present." Pick the form
  that fits the call site.<</dim>>

# SETS

  Unordered collections of unique elements. Useful when you need fast
  membership tests or set algebra. <<bold>>a & b<</bold>> is intersection, <<bold>>a |
  b<</bold>> is union, <<bold>>a - b<</bold>> is difference.

# MERGING DICTS

  Since Python 3.9, <<bold>>|<</bold>> merges two dicts into a new one and <<bold>>|=<</bold>>
  updates the left one in place. On a shared key the right side wins, so put
  defaults on the left and overrides on the right.

      defaults = {<<green>>'shift'<</green>>: <<green>>'day'<</green>>, <<green>>'lift'<</green>>: <<green>>'Bay 1'<</green>>}
      tonight  = defaults | {<<green>>'shift'<</green>>: <<green>>'night'<</green>>}
      <<dim>># {'shift': 'night', 'lift': 'Bay 1'}, defaults unchanged<</dim>>

  <<dim>>Older code writes {**a, **b} for the same result. Both build a new dict.<</dim>>

# F-STRING FORMATTING

  Specifiers go after a colon inside the brace. <<bold>>:.2f<</bold>> is two-decimal
  float. <<bold>>:,<</bold>> is thousand separators. They compose: <<bold>>:,.2f<</bold>>.

      <<green>>f'Total: ${total:.2f}'<</green>>    <<dim>># Total: $89.50<</dim>>
      <<green>>f'Count: {n:,}'<</green>>            <<dim>># Count: 1,234,567<</dim>>

  Python 3.12 loosened the rules inside the braces. You can reuse the outer
  quote character and write a backslash; before 3.12 both were a
  <<red>>SyntaxError<</red>>, so older code switches quote styles instead.

      car = {<<green>>'model'<</green>>: <<green>>'Miata'<</green>>}
      <<green>>f'Model: {car['model']}'<</green>>           <<dim>># Model: Miata<</dim>>
      <<green>>f'{'\n'.join(['oil', 'belt'])}'<</green>>     <<dim>># one item per line<</dim>>

  <<dim>>ML aside: comprehensions and lambdas are how you transform features in
  preprocessing pipelines without reaching for pandas or numpy. The "describe
  the result" mindset translates directly to vectorized operations.<</dim>>

  NEXT TIER: classes, exception handling, and the standard-library data
  structures (Counter, defaultdict). Once you can model entities and handle
  error paths, you can build real applications.

---

# EXAMPLE 1

  Comprehension with a filter. The shape is <<bold>>[output for item in iter
  if predicate]<</bold>>.

      orders = [{<<green>>'cost'<</green>>: <<blue>>100<</blue>>, <<green>>'status'<</green>>: <<green>>'Open'<</green>>},
                {<<green>>'cost'<</green>>: <<blue>>250<</blue>>, <<green>>'status'<</green>>: <<green>>'Closed'<</green>>},
                {<<green>>'cost'<</green>>: <<blue>>75<</blue>>,  <<green>>'status'<</green>>: <<green>>'Open'<</green>>}]
      open_costs = [o[<<green>>'cost'<</green>>] <<amber>>for<</amber>> o <<amber>>in<</amber>> orders <<amber>>if<</amber>> o[<<green>>'status'<</green>>] == <<green>>'Open'<</green>>]
      <<amber>>print<</amber>>(<<amber>>sum<</amber>>(open_costs))    <<dim>># 175<</dim>>

  <<dim>>Replace the for-loop-with-append-and-condition pattern with this. Same
  result, half the lines, easier to read once you've internalized the shape.<</dim>>

# EXAMPLE 2

  Sort by a derived key with a lambda. Without a key, sorted compares whole
  elements. With one, sorted compares whatever the key returns.

      people = [{<<green>>'name'<</green>>: <<green>>'Dave'<</green>>, <<green>>'age'<</green>>: <<blue>>30<</blue>>},
                {<<green>>'name'<</green>>: <<green>>'Emily'<</green>>, <<green>>'age'<</green>>: <<blue>>22<</blue>>}]
      youngest_first = <<amber>>sorted<</amber>>(people, key=<<amber>>lambda<</amber>> p: p[<<green>>'age'<</green>>])

  <<dim>>Add reverse=True to flip the order. Return a tuple from the key for<</dim>>
  <<dim>>tiebreakers. This sorts by team ascending, then by score descending:<</dim>>

      <<amber>>sorted<</amber>>(players, key=<<amber>>lambda<</amber>> p: (p[<<green>>'team'<</green>>], -p[<<green>>'score'<</green>>]))

# EXAMPLE 3

  Class-shaped data, previewing OOP at the next tier. Right now you model an
  entity as a dict and act on it with functions:

      <<amber>>def<</amber>> <<teal>>is_open<</teal>>(order):
          <<amber>>return<</amber>> order[<<green>>'status'<</green>>] == <<green>>'Open'<</green>>

      orders = [{<<green>>'cost'<</green>>: <<blue>>100<</blue>>, <<green>>'status'<</green>>: <<green>>'Open'<</green>>},
                {<<green>>'cost'<</green>>: <<blue>>40<</blue>>, <<green>>'status'<</green>>: <<green>>'Closed'<</green>>}]
      open_jobs = [o <<amber>>for<</amber>> o <<amber>>in<</amber>> orders <<amber>>if<</amber>> <<teal>>is_open<</teal>>(o)]

  <<dim>>At Experienced tier the function moves onto the entity itself:<</dim>>

      <<amber>>class<</amber>> <<teal>>Job<</teal>>:
          <<amber>>def<</amber>> <<teal>>__init__<</teal>>(self, cost, status): ...
          <<amber>>def<</amber>> <<teal>>is_open<</teal>>(self): <<amber>>return<</amber>> self.status == <<green>>'Open'<</green>>

  <<dim>>Same logic, different attachment point. See <</dim>><<qid:py_exp_01>><<dim>>.<</dim>>
