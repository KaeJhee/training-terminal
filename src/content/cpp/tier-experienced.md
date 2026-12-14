# C++ · TIER 4 CONCEPTS (EXPERIENCED)

  <<dim>>This tier is about writing code once for many types, and about who
  owns a resource and when it is released.<</dim>>

# TEMPLATES

  A template is a recipe the compiler fills in per type. <<amber>>template <typename T><</amber>>
  introduces a type parameter; <<amber>>class<</amber>> means exactly the same there. Function
  templates usually deduce <<teal>>T<</teal>> from the arguments; class templates take it
  in angle brackets. A <<bold>>non-type<</bold>> parameter is a compile-time value, such as
  the <<blue>>3<</blue>> in <<teal>>std::array<int, 3><</teal>>.

      <<amber>>template<</amber>> <std::size_t N>
      <<teal>>std::size_t<</teal>> <<purple>>slots<</purple>>(<<amber>>const<</amber>> <<teal>>std::array<int, N><</teal>>&) { <<amber>>return<</amber>> N; }

# SMART POINTERS

  <<teal>>std::unique_ptr<T><</teal>> is the only owner of a heap object and deletes it in its
  destructor. It cannot be copied, only moved. <<teal>>std::shared_ptr<T><</teal>> keeps a
  count of owners and deletes the object when the last one goes. Create
  them with <<purple>>std::make_unique<</purple>> and <<purple>>std::make_shared<</purple>>, never a bare <<amber>>new<</amber>>:
  make_shared also puts the count and the object in one allocation.

# MOVE SEMANTICS

  <<amber>>T&&<</amber>> is an <<bold>>rvalue reference<</bold>>: it binds to a value about to disappear. A
  move constructor takes one and steals its buffers instead of copying
  them. <<teal>>std::move<</teal>> moves nothing by itself; it is a cast that says "you may
  steal from this". <<red>>A moved-from object is valid but unspecified<</red>>:
  assign to it or destroy it, but do not read it.

  Mark move constructors <<amber>>noexcept<</amber>>. When a vector grows it relocates its
  elements with std::move_if_noexcept, which copies instead if the move
  might throw.

# RAII LOCKS

  <<teal>>std::lock_guard<</teal>> locks a mutex in its constructor and unlocks in its
  destructor, so every exit path unlocks, exceptions included. <<red>>It must
  have a name.<</red>> An unnamed temporary is destroyed at the end of its own
  statement and unlocks immediately.
  See <<qid:cpp_exp_06>>.

# ALGORITHMS WITH CAPTURES

  <<teal>>std::transform<</teal>> applies a function to a range and writes the results
  through an output iterator, which may be the input's own begin(). A
  lambda passes outside values in through its capture list: <<amber>>[b]<</amber>> copies <<amber>>b<</amber>>,
  <<amber>>[&b]<</amber>> refers to it.

  NEXT TIER: work moves to compile time. <<amber>>constexpr<</amber>>, <<amber>>static_assert<</amber>>, <<amber>>if
  constexpr<</amber>>, memory layout and the cache.

---

# EXAMPLE 1

  A function template that works for any type with a <<amber>>+<</amber>>.

      <<amber>>template<</amber>> <typename T>
      T <<purple>>twice<</purple>>(<<amber>>const<</amber>> T& v) { <<amber>>return<</amber>> v + v; }
      <<amber>>auto<</amber>> n = twice(<<blue>>21<</blue>>);                  <<dim>>// int 42<</dim>>
      <<amber>>auto<</amber>> s = twice(<<teal>>std::string<</teal>>(<<green>>"ab"<</green>>));   <<dim>>// "abab"<</dim>>

  <<dim>>T is deduced from each call. The const T& avoids copying a big T.<</dim>>

# EXAMPLE 2

  One owner for a heap object, built with <<purple>>std::make_unique<</purple>>.

      <<amber>>struct<</amber>> <<teal>>Head<</teal>> { <<amber>>explicit<</amber>> <<purple>>Head<</purple>>(<<teal>>int<</teal>> n) : units(n) {} <<teal>>int<</teal>> units; };
      <<amber>>auto<</amber>> head = <<teal>>std::make_unique<Head><</teal>>(<<blue>>8<</blue>>);
      <<teal>>int<</teal>> u = head->units;   <<dim>>// 8<</dim>>

  <<dim>>When head leaves scope the Head is deleted; no delete to forget.<</dim>>

# EXAMPLE 3

  Hand a string's buffer to a new owner instead of copying it.

      <<teal>>std::string<</teal>> note = <<green>>"calibration run 7"<</green>>;
      <<teal>>std::string<</teal>> kept = <<teal>>std::move<</teal>>(note);
      note = <<green>>"fresh"<</green>>;   <<dim>>// fine: assign before reading<</dim>>

  <<dim>>After the move, note's contents are unspecified until reassigned.<</dim>>

# EXAMPLE 4

  A move constructor for a <<teal>>Pool<</teal>> of slots.

      <<amber>>struct<</amber>> <<teal>>Pool<</teal>> {
          <<teal>>std::vector<int><</teal>> slots;
          <<purple>>Pool<</purple>>(<<teal>>Pool<</teal>>&& src) <<amber>>noexcept<</amber>> : slots(<<teal>>std::move<</teal>>(src.slots)) {}
      };

  <<dim>>Inside the constructor src has a name, so it is an lvalue again:
  without std::move the vector would be copied.<</dim>>

# EXAMPLE 5

  Guard a shared log with a named <<teal>>std::lock_guard<</teal>>.

      <<teal>>std::mutex<</teal>> log_mu;
      <<teal>>std::vector<std::string><</teal>> log_lines;
      <<teal>>void<</teal>> <<purple>>record<</purple>>(<<amber>>const<</amber>> <<teal>>std::string<</teal>>& text) {
          <<teal>>std::lock_guard<std::mutex><</teal>> hold(log_mu);
          log_lines.<<purple>>push_back<</purple>>(text);
      }   <<dim>>// unlocks here<</dim>>

  <<dim>>Two threads calling record can no longer interleave inside push_back.<</dim>>

# EXAMPLE 6

  Add a bias to every activation in place, capturing <<amber>>b<</amber>> by value.

      <<teal>>std::vector<float><</teal>> xs{<<blue>>0.5f<</blue>>, <<blue>>-1.0f<</blue>>};
      <<teal>>float<</teal>> b = <<blue>>0.25f<</blue>>;
      <<teal>>std::transform<</teal>>(xs.<<purple>>begin<</purple>>(), xs.<<purple>>end<</purple>>(), xs.<<purple>>begin<</purple>>(),
                     [b](<<teal>>float<</teal>> x) { <<amber>>return<</amber>> x + b; });   <<dim>>// 0.75, -0.75<</dim>>

  <<dim>>Without [b] the lambda cannot see b, and the code does not compile.<</dim>>

# EXAMPLE 7

  A preview of Master tier: a <<amber>>constexpr<</amber>> size feeding an array template.

      <<amber>>constexpr<</amber>> <<teal>>std::size_t<</teal>> kWidth = <<blue>>4<</blue>>;
      <<teal>>std::array<float, kWidth><</teal>> row{};   <<dim>>// four zeros<</dim>>

  <<dim>>The size is a template argument, so the compiler must know it. Next
  tier moves whole functions to compile time.<</dim>>
