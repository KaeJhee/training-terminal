# PYTHON CHEATSHEET

  <<dim>>A working reference for the whole language. Skim it once, come back when stuck.<</dim>>

# VARIABLES AND TYPES

  No declaration keyword. Bind a name with <<amber>>=<</amber>>. Python infers the type
  from the value.

      garage = <<green>>'Terminal Auto'<</green>>
      count  = <<blue>>42<</blue>>
      rate   = <<blue>>0.075<</blue>>
      active = <<amber>>True<</amber>>

  Strings, ints, floats, bools, <<amber>>None<</amber>>. Convert between them with
  <<amber>>int<</amber>>(), <<amber>>float<</amber>>(), <<amber>>str<</amber>>(), <<amber>>bool<</amber>>().
  <<dim>>Conversions can fail at runtime. See <<qid:py_intro_09>>.<</dim>>

# COLLECTIONS

  Four built-ins handle most needs. Pick by access pattern.

      cars   = [<<green>>'Skyline'<</green>>, <<green>>'Supra'<</green>>]            <<dim>># list:  ordered, mutable<</dim>>
      coords = (<<blue>>3<</blue>>, <<blue>>4<</blue>>)                            <<dim>># tuple: ordered, immutable<</dim>>
      tags   = {<<green>>'jdm'<</green>>, <<green>>'turbo'<</green>>}                <<dim>># set:   unordered, unique<</dim>>
      car    = {<<green>>'make'<</green>>: <<green>>'Nissan'<</green>>, <<green>>'year'<</green>>: <<blue>>1996<</blue>>}     <<dim>># dict:  key -> value<</dim>>

  Lists and tuples: index with <<bold>>obj[i]<</bold>>, slice with <<bold>>obj[a:b]<</bold>>. A dict takes a
  key: <<bold>>car['make']<</bold>>. A set has no positions. Length with
  <<amber>>len<</amber>>(obj). Membership with <<amber>>in<</amber>>.

# CONTROL FLOW

  <<amber>>if<</amber>> / <<amber>>elif<</amber>> / <<amber>>else<</amber>> for branching. <<amber>>for<</amber>> /
  <<amber>>while<</amber>> for loops. Indentation is syntactic. Four spaces is the
  standard.

      <<amber>>for<</amber>> item <<amber>>in<</amber>> cars:
          <<amber>>print<</amber>>(item)

      <<amber>>if<</amber>> count > <<blue>>0<</blue>>:
          <<amber>>print<</amber>>(<<green>>'positive'<</green>>)
      <<amber>>elif<</amber>> count == <<blue>>0<</blue>>:
          <<amber>>print<</amber>>(<<green>>'zero'<</green>>)
      <<amber>>else<</amber>>:
          <<amber>>print<</amber>>(<<green>>'negative'<</green>>)

  <<amber>>match<</amber>> (Python 3.10+) compares one value against several patterns. The
  first case that fits wins; <<bold>>_<</bold>> matches anything.

      <<amber>>match<</amber>> status:
          <<amber>>case<</amber>> <<green>>'Open'<</green>> | <<green>>'In Progress'<</green>>:
              <<amber>>print<</amber>>(<<green>>'active'<</green>>)
          <<amber>>case<</amber>> <<green>>'Completed'<</green>>:
              <<amber>>print<</amber>>(<<green>>'done'<</green>>)
          <<amber>>case<</amber>> _:
              <<amber>>print<</amber>>(<<green>>'unknown'<</green>>)

  The walrus operator <<bold>>:=<</bold>> (Python 3.8+) assigns inside an expression, which saves a
  line when you test a value and then use it.

      <<amber>>if<</amber>> (n := <<amber>>len<</amber>>(cars)) > <<blue>>1<</blue>>:
          <<amber>>print<</amber>>(<<green>>f'{n} cars'<</green>>)

# FUNCTIONS

  <<amber>>def<</amber>> declares one. Default arguments go after required ones.
  Never use [] or {} as a default: all calls would share the same one.
  <<amber>>return<</amber>> sends a value back; without it, the function returns
  <<amber>>None<</amber>>.

      <<amber>>def<</amber>> <<teal>>with_tip<</teal>>(bill, pct=<<blue>>0.18<</blue>>):
          <<amber>>return<</amber>> bill * (<<blue>>1<</blue>> + pct)

  Type hints document what a function expects and returns. Python does not
  check them at runtime; editors and tools like mypy do. <<bold>>X | None<</bold>>
  (Python 3.10+) means "an X, or None".

      <<amber>>def<</amber>> <<teal>>find_bay<</teal>>(bays: <<teal>>list<</teal>>[<<teal>>str<</teal>>], name: <<teal>>str<</teal>>) -> <<teal>>int<</teal>> | <<amber>>None<</amber>>:
          <<amber>>return<</amber>> bays.index(name) <<amber>>if<</amber>> name <<amber>>in<</amber>> bays <<amber>>else<</amber>> <<amber>>None<</amber>>

  Lambdas are one-line anonymous functions. Useful as arguments to
  <<amber>>sorted<</amber>>, <<amber>>map<</amber>>, <<amber>>filter<</amber>>.

      by_name = <<amber>>sorted<</amber>>(people, key=<<amber>>lambda<</amber>> p: p[<<green>>'name'<</green>>])

# COMPREHENSIONS

  Build a list, dict, or set from an iterable in one expression. Equivalent
  to a for-loop with append, but tighter and faster.

      squares  = [x**<<blue>>2<</blue>> <<amber>>for<</amber>> x <<amber>>in<</amber>> <<amber>>range<</amber>>(<<blue>>5<</blue>>)]
      lookup   = {k: <<amber>>len<</amber>>(k) <<amber>>for<</amber>> k <<amber>>in<</amber>> words}
      uniques  = {x.lower() <<amber>>for<</amber>> x <<amber>>in<</amber>> tags}

  <<dim>>Comprehensions replace the loop-and-append pattern. See <<qid:py_int_01>>.<</dim>>

# CLASSES

  <<amber>>class<</amber>> declares a type. <<bold>>__init__<</bold>> is the constructor.
  <<bold>>self<</bold>> is the instance.

      <<amber>>class<</amber>> <<teal>>Bay<</teal>>:
          <<amber>>def<</amber>> <<teal>>__init__<</teal>>(self, number, occupied=<<amber>>False<</amber>>):
              self.number, self.occupied = number, occupied
          <<amber>>def<</amber>> <<teal>>is_free<</teal>>(self):
              <<amber>>return<</amber>> <<amber>>not<</amber>> self.occupied

  Decorators on methods: <<purple>>@property<</purple>> makes it look like an attribute,
  <<purple>>@staticmethod<</purple>> removes the implicit self.

# ERRORS

  <<amber>>try<</amber>> / <<amber>>except<</amber>> catches exceptions. Catch the specific class.
  Bare <<amber>>except<</amber>> is a code smell.

      <<amber>>try<</amber>>:
          result = a / b
      <<amber>>except<</amber>> <<red>>ZeroDivisionError<</red>>:
          result = <<amber>>None<</amber>>

  <<amber>>with<</amber>> runs setup and guaranteed cleanup around a block (a context
  manager). Files close themselves even if the block raises.

      <<amber>>with<</amber>> <<amber>>open<</amber>>(<<green>>'notes.txt'<</green>>, <<green>>'w'<</green>>) <<amber>>as<</amber>> f:
          f.write(<<green>>'bay 2 lift serviced'<</green>>)

# IMPORTS AND STDLIB

  <<amber>>from<</amber>> module <<amber>>import<</amber>> thing. <<bold>>collections<</bold>> gives you
  <<amber>>Counter<</amber>>, <<amber>>defaultdict<</amber>>, <<amber>>namedtuple<</amber>>.
  <<bold>>functools<</bold>> gives you <<amber>>reduce<</amber>>, <<purple>>@cache<</purple>>, <<purple>>@lru_cache<</purple>>,
  <<purple>>@wraps<</purple>>.
  <<bold>>dataclasses<</bold>> gives you <<purple>>@dataclass<</purple>> for boilerplate-free
  record types.

# F-STRINGS

  Format with values inline. <<bold>>:.2f<</bold>> formats a float to two decimals.
  <<bold>>,<</bold>> adds thousand separators. A trailing <<bold>>=<</bold>> prints the expression
  and its value, which is handy for debugging.

      <<green>>f'Total: ${total:.2f}'<</green>>
      <<green>>f'Count: {count:,}'<</green>>
      <<green>>f'{count=}'<</green>>                 <<dim>># "count=42"<</dim>>

# NEWER PYTHON, BY VERSION

  The terminal runs Python 3.14 (Pyodide), so everything below works here.
  Code that must run on an older Python can't use a feature newer than it.

      a | b,  a |= b               <<dim>># 3.9   merge dicts, right side wins<</dim>>
      s.removeprefix(p)            <<dim>># 3.9   also s.removesuffix(x)<</dim>>
      <<amber>>match<</amber>> x: <<amber>>case<</amber>> ...            <<dim>># 3.10  structural pattern matching<</dim>>
      <<amber>>zip<</amber>>(a, b, strict=<<amber>>True<</amber>>)       <<dim>># 3.10  ValueError on unequal lengths<</dim>>
      itertools.pairwise(xs)       <<dim>># 3.10  (x0, x1), (x1, x2), ...<</dim>>
      <<amber>>except*<</amber>> <<red>>ValueError<</red>>:          <<dim>># 3.11  handle part of an ExceptionGroup<</dim>>
      itertools.batched(xs, n)     <<dim>># 3.12  tuples of n, last may be short<</dim>>
      <<amber>>def<</amber>> <<teal>>f<</teal>>[T](x: T) -> T: ...     <<dim>># 3.12  type parameters (PEP 695)<</dim>>
      <<amber>>type<</amber>> <<teal>>Row<</teal>> = <<teal>>dict<</teal>>[<<teal>>str<</teal>>, <<teal>>int<</teal>>]    <<dim>># 3.12  type alias statement<</dim>>
      <<green>>f'{d['k']}'<</green>>                  <<dim>># 3.12  same quotes allowed inside braces<</dim>>
      batched(xs, n, strict=<<amber>>True<</amber>>)  <<dim>># 3.13  ValueError if the last batch is short<</dim>>
      <<amber>>except<</amber>> <<red>>KeyError<</red>>, <<red>>TypeError<</red>>:  <<dim>># 3.14  parentheses optional when no "as"<</dim>>
      <<green>>t'Hi {name}'<</green>>                 <<dim>># 3.14  template string: a Template, not a str<</dim>>

  <<dim>>Tier lessons: zip strict and removeprefix at Amateur, dict merge and
  3.12 f-strings at Intermediate, match and except* at Experienced, pairwise,
  batched and generics at Master.<</dim>>

# TAG REFERENCE

  <<amber>>amber<</amber>> keywords/builtins. <<teal>>teal<</teal>> callables/types. <<green>>green<</green>>
  strings. <<blue>>blue<</blue>> numerics. <<purple>>purple<</purple>> decorators. <<red>>red<</red>>
  warnings/exceptions. <<dim>>dim<</dim>> asides. <<bold>>bold<</bold>> emphasis.
