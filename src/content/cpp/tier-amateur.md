# C++ · TIER 2 CONCEPTS (AMATEUR)

  <<dim>>This tier is about containers that grow, strings, references, and the
  first algorithm from the standard library.<</dim>>

  Introductory worked with single values. Now you hold many of them in a
  <<teal>>std::vector<</teal>>, build text with <<teal>>std::string<</teal>>, and pass references so a
  function can work on the caller's data instead of a copy.

# STD::VECTOR

  A <<teal>>std::vector<T><</teal>> is a growable array of <<teal>>T<</teal>> from <vector>. <<red>>Braces and
  parentheses mean different things<</red>> when the element type is a number:
  braces list the elements, parentheses give a count and a fill value.

      <<teal>>std::vector<int><</teal>> a{<<blue>>3<</blue>>, <<blue>>9<</blue>>};   <<dim>>// two elements: 3, 9<</dim>>
      <<teal>>std::vector<int><</teal>> b(<<blue>>3<</blue>>, <<blue>>9<</blue>>);   <<dim>>// three elements: 9, 9, 9<</dim>>
      a.<<purple>>push_back<</purple>>(<<blue>>12<</blue>>);            <<dim>>// append: 3, 9, 12<</dim>>

  <<purple>>size()<</purple>> returns a <<teal>>std::size_t<</teal>>, an unsigned type, so compilers warn when
  you compare it with an <<teal>>int<</teal>>. <<amber>>a[i]<</amber>> reads element <<amber>>i<</amber>> with no bounds check.

# STD::STRING

  <<teal>>std::string<</teal>> owns its text. <<amber>>+<</amber>> joins strings (and a string with a
  literal or a char). <<purple>>find<</purple>> returns the position of the first match, or the
  special value <<teal>>std::string::npos<</teal>> when there is none, so test for it before
  using the result.

      <<teal>>std::string<</teal>> tag = <<green>>"bay"<</green>>;
      <<amber>>auto<</amber>> pos = tag.<<purple>>find<</purple>>(<<green>>'y'<</green>>);   <<dim>>// 2<</dim>>

# RANGE-FOR AND REFERENCES

  A range-for visits every element. What the loop variable <<bold>>is<</bold>> matters:

      <<amber>>for<</amber>> (<<teal>>int<</teal>> x : a)           <<dim>>// a copy of each element<</dim>>
      <<amber>>for<</amber>> (<<amber>>auto<</amber>>& x : a)         <<dim>>// the element itself: writes stick<</dim>>
      <<amber>>for<</amber>> (<<amber>>const<</amber>> <<amber>>auto<</amber>>& x : a)   <<dim>>// the element, read-only, no copy<</dim>>

  A copy of an <<teal>>int<</teal>> is free; a copy of a long <<teal>>std::string<</teal>> is not. Reach for
  <<amber>>const auto&<</amber>> when you only read. The same <<amber>>&<</amber>> works on parameters: <<amber>>T&<</amber>>
  lets a function change the caller's variable, <<amber>>const T&<</amber>> avoids the copy.

# STD::ACCUMULATE

  <<teal>>std::accumulate<</teal>> from <numeric> folds a range into one value, starting
  from the value you pass last. <<red>>That starting value sets the type<</red>> of
  the running total: start from <<blue>>0<</blue>> and a sum of doubles is truncated to an
  int at every step.
  See <<qid:cpp_ama_08>>.

  NEXT TIER: your own types. <<amber>>struct<</amber>> and <<amber>>class<</amber>> group fields, add
  constructors and member functions, and overload operators.

---

# EXAMPLE 1

  A vector of lap times, listed with braces.

      <<teal>>std::vector<int><</teal>> lap_times{<<blue>>62<</blue>>, <<blue>>58<</blue>>, <<blue>>60<</blue>>};
      lap_times.<<purple>>push_back<</purple>>(<<blue>>57<</blue>>);
      <<teal>>std::cout<</teal>> << lap_times.<<purple>>size<</purple>>() << <<green>>'\n'<</green>>;   <<dim>>// 4<</dim>>

  <<dim>>With parentheses, lap_times(62, 58) would be 62 copies of 58.<</dim>>

# EXAMPLE 2

  Join a make and a model with a space between.

      <<teal>>std::string<</teal>> make = <<green>>"Volvo"<</green>>;
      <<teal>>std::string<</teal>> model = <<green>>"V70"<</green>>;
      <<teal>>std::string<</teal>> car = make + <<green>>" "<</green>> + model;   <<dim>>// "Volvo V70"<</dim>>

  <<dim>>"Volvo" + " " alone would not compile: two string literals are
  pointers, not strings. One std::string on the left makes every + a join.<</dim>>

# EXAMPLE 3

  Double every price in place. The <<amber>>&<</amber>> is what makes the write stick.

      <<teal>>std::vector<double><</teal>> prices{<<blue>>9.5<</blue>>, <<blue>>4.0<</blue>>};
      <<amber>>for<</amber>> (<<amber>>auto<</amber>>& p : prices) {
          p *= <<blue>>2<</blue>>;
      }   <<dim>>// 19.0, 8.0<</dim>>

  <<dim>>Drop the & and each p is a copy: the loop doubles copies and the
  vector is unchanged.<</dim>>

# EXAMPLE 4

  A function that swaps two of the caller's ints through references.

      <<teal>>void<</teal>> <<purple>>swap_ends<</purple>>(<<teal>>int<</teal>>& first, <<teal>>int<</teal>>& last) {
          <<teal>>int<</teal>> held = first;
          first = last;
          last = held;
      }

  <<dim>>With plain int parameters it would swap two copies. The library
  version is std::swap.<</dim>>

# EXAMPLE 5

  Sum int scores with <<teal>>std::accumulate<</teal>>, starting from the int <<blue>>0<</blue>>.

      <<teal>>std::vector<int><</teal>> scores{<<blue>>7<</blue>>, <<blue>>9<</blue>>, <<blue>>4<</blue>>};
      <<teal>>int<</teal>> points = <<teal>>std::accumulate<</teal>>(scores.<<purple>>begin<</purple>>(), scores.<<purple>>end<</purple>>(), <<blue>>0<</blue>>);   <<dim>>// 20<</dim>>

  <<dim>>For ints, 0 is right. For doubles it is a bug: pass 0.0 so the
  running total is a double too.<</dim>>

# EXAMPLE 6

  Split a "key:value" entry at the colon.

      <<teal>>std::string<</teal>> entry = <<green>>"bay:3"<</green>>;
      <<amber>>auto<</amber>> colon = entry.<<purple>>find<</purple>>(<<green>>':'<</green>>);
      <<amber>>if<</amber>> (colon != <<teal>>std::string::npos<</teal>>) {
          <<teal>>std::string<</teal>> key = entry.<<purple>>substr<</purple>>(<<blue>>0<</blue>>, colon);   <<dim>>// "bay"<</dim>>
      }

  <<dim>>substr takes a start and a length, so the colon's position is also
  the key's length.<</dim>>

# EXAMPLE 7

  A preview of Intermediate tier: a struct that holds a name and a vector.

      <<amber>>struct<</amber>> <<teal>>Garage<</teal>> {
          <<teal>>std::string<</teal>> name;
          <<teal>>std::vector<int><</teal>> lifts;
      };
      <<teal>>Garage<</teal>> g{<<green>>"Northside"<</green>>, {<<blue>>2<</blue>>, <<blue>>3<</blue>>}};

  <<dim>>Next tier adds constructors, const member functions and operators.<</dim>>
