# C++ · TIER 1 CONCEPTS (INTRODUCTORY)

  <<dim>>Read this once. The first ten questions cover declaring values,
  printing them, small functions, and one loop.<</dim>>

  C++ is <<bold>>compiled<</bold>>: a compiler turns the whole program into machine code
  before anything runs, and refuses a program whose types do not line up.
  That is why every name carries a type.

# DECLARATIONS AND TYPES

  A declaration is <<amber>>type name = value;<</amber>>. Each type has a fixed size:
  <<teal>>int<</teal>> is a whole number (32 bits in practice), <<teal>>double<</teal>> a 64-bit decimal,
  <<teal>>float<</teal>> a 32-bit one, <<teal>>bool<</teal>> is <<amber>>true<</amber>> or <<amber>>false<</amber>>. Braces also initialise, and
  they refuse to lose information silently.

      <<teal>>int<</teal>> doors = <<blue>>2<</blue>>;
      <<teal>>double<</teal>> km{<<blue>>12.5<</blue>>};
      <<teal>>int<</teal>> rounded{<<blue>>3.7<</blue>>};   <<dim>>// error: braces refuse narrowing<</dim>>

  <<amber>>const<</amber>> in front of the type makes the value read-only, enforced by the
  compiler.

# PRINTING

  <<teal>>std::cout<</teal>> is the standard output stream. Each << hands it one more value,
  left to right. <<green>>'\n'<</green>> ends the line.

      <<teal>>std::cout<</teal>> << <<green>>"doors: "<</green>> << doors << <<green>>'\n'<</green>>;

# ARITHMETIC AND CASTS

  <<red>>Integer division truncates.<</red>> <<blue>>7<</blue>> / <<blue>>2<</blue>> is <<blue>>3<</blue>>, and <<blue>>7<</blue>> % <<blue>>2<</blue>> is the remainder <<blue>>1<</blue>>.
  When either operand is a <<teal>>double<</teal>>, the division is real. <<amber>>static_cast<</amber>>
  converts one operand explicitly, so the intent is visible in the code.
  See <<qid:cpp_intro_09>>.

      <<teal>>double<</teal>> half = <<amber>>static_cast<</amber>><double>(<<blue>>7<</blue>>) / <<blue>>2<</blue>>;   <<dim>>// 3.5<</dim>>

# FUNCTIONS

  The return type comes first, then the name and typed parameters. A
  function that returns nothing is <<teal>>void<</teal>>. Parameters arrive <<bold>>by value<</bold>>: the
  function gets a copy, so changing it does not touch the caller's variable.

      <<teal>>int<</teal>> <<purple>>doubled<</purple>>(<<teal>>int<</teal>> n) { <<amber>>return<</amber>> n + n; }

# DECISIONS AND LOOPS

  <<amber>>if<</amber>> needs parentheses around its condition. The conditional operator
  <<amber>>c ? a : b<</amber>> is an expression, so it can sit inside a return or an
  initialiser. The classic <<amber>>for<</amber>> has three parts: start, keep-going test,
  step.

      <<amber>>for<</amber>> (<<teal>>int<</teal>> k = <<blue>>0<</blue>>; k < <<blue>>3<</blue>>; ++k) { <<teal>>std::cout<</teal>> << k; }   <<dim>>// 012<</dim>>

  NEXT TIER: <<teal>>std::vector<</teal>> and <<teal>>std::string<</teal>>, range-for, and references, so a
  function can change the caller's variable instead of a copy.

---

# EXAMPLE 1

  Declare a counter and a fixed fee. The fee never changes, so mark it.

      <<teal>>int<</teal>> lane_count = <<blue>>6<</blue>>;
      <<amber>>const<</amber>> <<teal>>float<</teal>> fee = <<blue>>2.5f<</blue>>;   <<dim>>// f suffix: a float literal<</dim>>

  <<dim>>Without the f, 2.5 is a double narrowed into a float.<</dim>>

# EXAMPLE 2

  Print a garage name and a count in one chain.

      <<teal>>std::cout<</teal>> << <<green>>"Garage: Northside, lifts "<</green>> << <<blue>>4<</blue>> << <<green>>'\n'<</green>>;

  <<dim>>cout picks the right formatting for each operand's type.<</dim>>

# EXAMPLE 3

  A function that takes an int and returns its cube.

      <<teal>>int<</teal>> <<purple>>cube<</purple>>(<<teal>>int<</teal>> n) {
          <<amber>>return<</amber>> n * n * n;
      }

  <<dim>>Return type, name, parameter list, body. cube(3) is 27.<</dim>>

# EXAMPLE 4

  Count down from 3 with a classic for loop.

      <<amber>>for<</amber>> (<<teal>>int<</teal>> t = <<blue>>3<</blue>>; t > <<blue>>0<</blue>>; --t) {
          <<teal>>std::cout<</teal>> << t << <<green>>'\n'<</green>>;
      }

  <<dim>>Prints 3, 2, 1. The test runs before each pass, so t = 0 never
  prints.<</dim>>

# EXAMPLE 5

  An average needs real division, so convert before dividing.

      <<teal>>int<</teal>> sum = <<blue>>17<</blue>>;
      <<teal>>int<</teal>> count = <<blue>>4<</blue>>;
      <<teal>>double<</teal>> avg = <<amber>>static_cast<</amber>><double>(sum) / count;   <<dim>>// 4.25<</dim>>

  <<dim>>Cast after the division and you get 4.0: the int division already
  threw away the .25.<</dim>>

# EXAMPLE 6

  The conditional operator as a whole function body: never go below a floor.

      <<teal>>int<</teal>> <<purple>>clamp_low<</purple>>(<<teal>>int<</teal>> v, <<teal>>int<</teal>> lo) { <<amber>>return<</amber>> v < lo ? lo : v; }

  <<dim>>clamp_low(-2, 0) is 0 and clamp_low(5, 0) is 5.<</dim>>

# EXAMPLE 7

  A preview of Amateur tier: a loop over a fixed list of three bays.

      <<teal>>int<</teal>> loads[] = {<<blue>>2<</blue>>, <<blue>>5<</blue>>, <<blue>>1<</blue>>};
      <<amber>>for<</amber>> (<<teal>>int<</teal>> load : loads) {
          <<teal>>std::cout<</teal>> << load << <<green>>'\n'<</green>>;
      }

  <<dim>>A built-in array cannot grow. Next tier swaps it for std::vector,
  which can, and which knows its own size.<</dim>>
