# C++ CHEATSHEET

  <<dim>>A working reference for C++17, the whole language at a glance. Skim it
  once, come back when stuck.<</dim>>

# TYPES AND LITERALS

  Every variable has one type, fixed at compile time. <<teal>>int<</teal>> is at least 32
  bits on any machine you will meet. A decimal literal is a <<teal>>double<</teal>> unless
  a suffix says otherwise: <<blue>>2.5f<</blue>> is a <<teal>>float<</teal>>, <<blue>>10u<</blue>> is unsigned, <<blue>>7L<</blue>> is long.
  <<amber>>auto<</amber>> takes the type from the initialiser.

      <<teal>>int<</teal>> seats = <<blue>>12<</blue>>;
      <<teal>>float<</teal>> gain = <<blue>>0.5f<</blue>>;      <<dim>>// no f: a double, narrowed to float<</dim>>
      <<amber>>auto<</amber>> label = <<green>>"north"<</green>>;   <<dim>>// const char*, not std::string<</dim>>

  <<amber>>const<</amber>> makes a name read-only after initialisation. <<amber>>constexpr<</amber>> also
  demands a value the compiler can compute, so it can size arrays and feed
  templates.

      <<amber>>const<</amber>> <<teal>>double<</teal>> fee = <<blue>>1.75<</blue>>;
      <<amber>>constexpr<</amber>> <<teal>>int<</teal>> slots = <<blue>>4<</blue>> * <<blue>>8<</blue>>;

# INPUT AND OUTPUT

  <<teal>>std::cout<</teal>> takes a chain of << operands, from the <iostream> header. <<green>>'\n'<</green>> ends the
  line; <<teal>>std::endl<</teal>> ends it and also <<bold>>flushes<</bold>>, which is slower in a loop.

      <<teal>>std::cout<</teal>> << <<green>>"seats: "<</green>> << seats << <<green>>'\n'<</green>>;

# CONTROL FLOW

      <<amber>>if<</amber>> (seats > <<blue>>10<</blue>>) { ... } <<amber>>else<</amber>> { ... }
      <<amber>>for<</amber>> (<<teal>>int<</teal>> i = <<blue>>0<</blue>>; i < seats; ++i) { ... }
      <<amber>>while<</amber>> (left > <<blue>>0<</blue>>) { --left; }
      <<teal>>int<</teal>> band = seats > <<blue>>10<</blue>> ? <<blue>>2<</blue>> : <<blue>>1<</blue>>;

# FUNCTIONS AND REFERENCES

  The return type comes first; <<teal>>void<</teal>> returns nothing. A plain parameter is
  a copy. <<amber>>T&<</amber>> aliases the caller's variable; <<amber>>const T&<</amber>> reads it without copying.

      <<teal>>int<</teal>> <<purple>>area<</purple>>(<<teal>>int<</teal>> w, <<teal>>int<</teal>> h) { <<amber>>return<</amber>> w * h; }
      <<teal>>void<</teal>> <<purple>>reset<</purple>>(<<teal>>int<</teal>>& v) { v = <<blue>>0<</blue>>; }
      <<teal>>double<</teal>> <<purple>>mean<</purple>>(<<amber>>const<</amber>> <<teal>>std::vector<double><</teal>>& xs);

# CONTAINERS AND STRINGS

      <<teal>>std::vector<int><</teal>> v{<<blue>>4<</blue>>, <<blue>>8<</blue>>};     <<dim>>// two elements: 4 and 8<</dim>>
      <<teal>>std::vector<int><</teal>> z(<<blue>>4<</blue>>, <<blue>>8<</blue>>);     <<dim>>// four elements, each 8<</dim>>
      v.<<purple>>push_back<</purple>>(<<blue>>15<</blue>>);              <<dim>>// v.size() is a std::size_t<</dim>>
      <<teal>>std::array<int, 3><</teal>> fixed{};   <<dim>>// size is part of the type<</dim>>
      <<teal>>std::string<</teal>> s = <<green>>"ab"<</green>>;
      s += <<green>>"c"<</green>>;                     <<dim>>// s.find('z') is std::string::npos<</dim>>

  Range-for walks a container: by value copies, <<amber>>auto&<</amber>> edits in place,
  <<amber>>const auto&<</amber>> reads without copying.

      <<amber>>for<</amber>> (<<amber>>const<</amber>> <<amber>>auto<</amber>>& x : v) { ... }

# LAMBDAS

  A lambda is an unnamed function object. The <<amber>>[]<</amber>> lists what it captures.

      <<amber>>auto<</amber>> triple = [](<<teal>>int<</teal>> x) { <<amber>>return<</amber>> <<blue>>3<</blue>> * x; };
      <<amber>>auto<</amber>> shift = [k](<<teal>>int<</teal>> x) { <<amber>>return<</amber>> x + k; };   <<dim>>// k by value<</dim>>

# CLASSES AND OPERATORS

  <<amber>>struct<</amber>> members and base classes are public by default, <<amber>>class<</amber>> ones
  private, so <<amber>>class<</amber>> D : B inherits privately. Default access is the only
  difference.

      <<amber>>class<</amber>> <<teal>>Clock<</teal>> {
      <<amber>>public<</amber>>:
          <<amber>>explicit<</amber>> <<purple>>Clock<</purple>>(<<teal>>int<</teal>> t) : ticks_(t) {}
          <<teal>>int<</teal>> <<purple>>ticks<</purple>>() <<amber>>const<</amber>> { <<amber>>return<</amber>> ticks_; }   <<dim>>// const: no writes<</dim>>
      <<amber>>private<</amber>>:
          <<teal>>int<</teal>> ticks_;
      };
      <<teal>>Clock<</teal>> <<purple>>operator+<</purple>>(<<teal>>Clock<</teal>> a, <<teal>>int<</teal>> d) { <<amber>>return<</amber>> <<teal>>Clock<</teal>>(a.ticks() + d); }

# RAII, OWNERSHIP AND MOVE

  A destructor runs when its object leaves scope, so resources are tied to
  scopes. Smart pointers and locks are built on that. See <<qid:cpp_exp_06>>.

      <<amber>>auto<</amber>> p = <<teal>>std::make_unique<Clock><</teal>>(<<blue>>0<</blue>>);    <<dim>>// sole owner<</dim>>
      <<amber>>auto<</amber>> q = <<teal>>std::make_shared<Clock><</teal>>(<<blue>>0<</blue>>);    <<dim>>// freed with the last copy<</dim>>
      <<teal>>std::lock_guard<std::mutex><</teal>> hold(mu);   <<dim>>// unlocks at scope end<</dim>>
      <<teal>>std::string<</teal>> b = <<teal>>std::move<</teal>>(a);           <<dim>>// steals a's buffer<</dim>>

# TEMPLATES AND ALGORITHMS

      <<amber>>template<</amber>> <typename T>
      T <<purple>>larger<</purple>>(T a, T b) { <<amber>>return<</amber>> a < b ? b : a; }
      <<teal>>std::sort<</teal>>(v.begin(), v.end());                      <<dim>>// <algorithm><</dim>>
      <<teal>>int<</teal>> sum = <<teal>>std::accumulate<</teal>>(v.begin(), v.end(), <<blue>>0<</blue>>);   <<dim>>// <numeric><</dim>>

# COMPILING

      g++ -std=c++17 -Wall -Wextra -O2 main.cpp -o main

# WHAT THE GRADER ACCEPTS

  Answers are matched against a canonical form, not run. Free: spacing, line
  breaks, brace placement, optional braces on one-statement bodies, <<amber>>const
  int<</amber>> vs <<amber>>int const<</amber>>, <<amber>>++i<</amber>> vs <<amber>>i++<</amber>> as a statement, and <<green>>'\n'<</green>>, <<green>>"\n"<</green>> or
  <<teal>>std::endl<</teal>> at the end of a chain (the flush is not graded). A scalar can be
  initialised with <<amber>>= 4<</amber>>, <<amber>>(4)<</amber>> or <<amber>>{4}<</amber>>. <<amber>>auto<</amber>> passes when it deduces the type
  the prompt asks for. <<amber>>constexpr<</amber>> satisfies <<amber>>const<</amber>>, not the reverse.

  <<red>>Dropping std:: needs a using.<</red>> A bare cout passes only with <<amber>>using
  namespace std;<</amber>> or <<amber>>using std::cout;<</amber>> in your answer, because without one it
  does not compile. Class template argument deduction (a vector with no
  element type) is not accepted. A trailing return type is accepted on a
  function. A lambda deduces its return type, so leave <<amber>>-> T<</amber>> off; a few
  questions also accept it when T is exactly the type the body returns.
