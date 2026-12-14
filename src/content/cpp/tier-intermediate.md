# C++ · TIER 3 CONCEPTS (INTERMEDIATE)

  <<dim>>This tier is about your own types: what they hold, how they are built
  and destroyed, and how operators work on them.<</dim>>

# STRUCT AND CLASS

  <<amber>>struct<</amber>> and <<amber>>class<</amber>> declare the same thing. The one difference is the
  default access, for members and for base classes: <<amber>>public<</amber>> in a <<amber>>struct<</amber>>,
  <<amber>>private<</amber>> in a <<amber>>class<</amber>>.
  A default member initialiser gives a field
  its value when no constructor sets it.

      <<amber>>struct<</amber>> <<teal>>Range<</teal>> { <<teal>>int<</teal>> lo = <<blue>>0<</blue>>; <<teal>>int<</teal>> hi = <<blue>>10<</blue>>; };

# CONSTRUCTORS AND DESTRUCTORS

  A constructor has the class's name and no return type. The <<bold>>member
  initialiser list<</bold>> after the colon builds each member directly; assigning
  in the body would build it first and overwrite it after. Members are
  built in declaration order, whatever order the list uses.
  See <<qid:cpp_int_02>>.

  Mark a one-argument constructor <<amber>>explicit<</amber>> so an <<teal>>int<</teal>> cannot quietly
  convert into your type. The destructor <<amber>>~Name()<</amber>> runs automatically when
  the object goes out of scope, which is the hook RAII hangs on in the next
  tier.

# CONST MEMBER FUNCTIONS

  A trailing <<amber>>const<</amber>> promises the function does not modify the object. Only
  const member functions can be called through a <<amber>>const<</amber>> reference, so mark
  every getter.

# OPERATOR OVERLOADING

  An operator is a function named <<purple>>operator+<</purple>>, <<purple>>operator==<</purple>> and so on. A
  <<bold>>non-member<</bold>> binary operator treats both sides the same and takes them as
  <<amber>>const T&<</amber>>. Compound operators such as <<purple>>operator-=<</purple>> are members that change
  <<amber>>*this<</amber>> and return it by reference, so calls chain like the built-ins.
  The stream operator operator<< is a non-member that takes and returns
  <<teal>>std::ostream&<</teal>>, so it works with cout, files and string streams alike.

# LAMBDAS

  A lambda with empty brackets <<amber>>[]<</amber>> captures nothing: it is a small,
  nameless function you can store in an <<amber>>auto<</amber>> variable or hand to an algorithm.

  NEXT TIER: templates (one definition for many types), smart pointers,
  move semantics and locks.

---

# EXAMPLE 1

  A plain-data struct and aggregate initialisation.

      <<amber>>struct<</amber>> <<teal>>Size<</teal>> { <<teal>>int<</teal>> w, h; };
      <<teal>>Size<</teal>> panel{<<blue>>3<</blue>>, <<blue>>4<</blue>>};
      <<teal>>int<</teal>> cells = panel.w * panel.h;   <<dim>>// 12<</dim>>

  <<dim>>No constructor needed: braces fill the members in declaration order.<</dim>>

# EXAMPLE 2

  A class whose constructor uses the member initialiser list.

      <<amber>>class<</amber>> <<teal>>Timer<</teal>> {
      <<amber>>public<</amber>>:
          <<amber>>explicit<</amber>> <<purple>>Timer<</purple>>(<<teal>>int<</teal>> limit) : limit_(limit), elapsed_(<<blue>>0<</blue>>) {}
          <<teal>>int<</teal>> <<purple>>remaining<</purple>>() <<amber>>const<</amber>> { <<amber>>return<</amber>> limit_ - elapsed_; }
      <<amber>>private<</amber>>:
          <<teal>>int<</teal>> limit_;
          <<teal>>int<</teal>> elapsed_;
      };

  <<dim>>remaining() is const, so a const Timer& can still call it.<</dim>>

# EXAMPLE 3

  A destructor runs at the closing brace of the scope that owns the object.

      <<amber>>struct<</amber>> <<teal>>Timer<</teal>> {
          ~<<purple>>Timer<</purple>>() { <<teal>>std::cout<</teal>> << <<green>>"stopped\n"<</green>>; }
      };
      {
          <<teal>>Timer<</teal>> t;
      }   <<dim>>// prints stopped here<</dim>>

  <<dim>>You never call a destructor yourself; leaving the scope is the call.<</dim>>

# EXAMPLE 4

  A non-member <<purple>>operator-<</purple>> for a 2-D grid position.

      <<amber>>struct<</amber>> <<teal>>Cell<</teal>> { <<teal>>int<</teal>> row, col; };
      <<teal>>Cell<</teal>> <<purple>>operator-<</purple>>(<<amber>>const<</amber>> <<teal>>Cell<</teal>>& p, <<amber>>const<</amber>> <<teal>>Cell<</teal>>& q) {
          <<amber>>return<</amber>> {p.row - q.row, p.col - q.col};
      }

  <<dim>>The braced return builds a Cell from its two members, in order.<</dim>>

# EXAMPLE 5

  Teach streams to print a <<teal>>Size<</teal>> as 3x4.

      <<teal>>std::ostream<</teal>>& operator<<(<<teal>>std::ostream<</teal>>& out, <<amber>>const<</amber>> <<teal>>Size<</teal>>& s) {
          out << s.w << <<green>>'x'<</green>> << s.h;
          <<amber>>return<</amber>> out;
      }

  <<dim>>Returning the stream is what lets cout << panel << '\n' keep
  chaining.<</dim>>

# EXAMPLE 6

  A compound operator on a gradient-like struct returns <<amber>>*this<</amber>>.

      <<amber>>struct<</amber>> <<teal>>Momentum<</teal>> {
          <<teal>>std::vector<float><</teal>> v;
          <<teal>>Momentum<</teal>>& <<purple>>operator+=<</purple>>(<<amber>>const<</amber>> <<teal>>Momentum<</teal>>& o) {
              <<amber>>for<</amber>> (<<teal>>std::size_t<</teal>> i = <<blue>>0<</blue>>; i < v.<<purple>>size<</purple>>(); ++i) v[i] += o.v[i];
              <<amber>>return<</amber>> *<<amber>>this<</amber>>;
          }
      };

  <<dim>>An index loop here, because two vectors are walked in step.<</dim>>

# EXAMPLE 7

  A capture-free lambda that clips a value at 1.

      <<amber>>auto<</amber>> clip = [](<<teal>>float<</teal>> x) { <<amber>>return<</amber>> x > <<blue>>1.0f<</blue>> ? <<blue>>1.0f<</blue>> : x; };
      <<teal>>float<</teal>> y = clip(<<blue>>3.2f<</blue>>);   <<dim>>// 1.0f<</dim>>

  <<dim>>The return type is deduced from the return statement: float here.<</dim>>

# EXAMPLE 8

  A preview of Experienced tier: what if <<teal>>Size<</teal>> should hold doubles too?

      <<amber>>struct<</amber>> <<teal>>SizeF<</teal>> { <<teal>>double<</teal>> w, h; };   <<dim>>// a copy of Size, one type changed<</dim>>

  <<dim>>Copying per type does not scale. Next tier writes it once as a
  template.<</dim>>
