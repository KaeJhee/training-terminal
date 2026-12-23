id: constexpr
term: constexpr
also: compile-time constant, constant expression, compile time
section: mas.constexpr
def: A mark for a value that must be known at compile time, or for a function that can run then. Compile time is while the compiler works. The function works at run time too. A constant expression is code the compiler can work out.
kind: item
example:
  constexpr int to_seconds(int m) { return m * 60; }
  constexpr int oven_time = to_seconds(2);   // 120
  int shelf[oven_time];
see: static-assert, run-time, const

id: byte
term: byte
also: bytes
section: mas.static-assert
def: The unit in which memory is counted. On practically every computer it is 8 bits, and a bit is a 0 or a 1.
example:
  // a char takes one byte, everywhere
  std::size_t one = sizeof(char);   // 1
see: sizeof, address, char

id: sizeof
term: sizeof
section: mas.static-assert
def: Tells how many bytes a type or a value takes. For a vector that is only the small box itself, and not its elements on the heap.
example:
  // on common machines
  std::size_t wide = sizeof(double);   // 8
  std::size_t half = sizeof(int);   // 4
see: byte, padding, container-size

id: static-assert
term: static_assert
also: static assertion
section: mas.static-assert
def: A check at compile time. If the answer is no, no program is built, and the compiler shows your text. The question must be one that the compiler can answer.
example:
  static_assert(sizeof(int) >= 2,
      "an int must hold 10000");
see: constexpr, sizeof, compile-error

id: type-trait
term: type trait
also: type traits, std::is_same_v, std::is_integral_v
section: mas.type-traits
def: A question about a type, answered at compile time. `std::is_same_v` asks whether two types are the same one, and `std::is_integral_v` whether a type is for whole numbers. The header is `<type_traits>`.
example:
  bool same = std::is_same_v<int, char>;   // false
  bool whole = std::is_integral_v<int>;   // true
see: if-constexpr, enable-if, template

id: if-constexpr
term: if constexpr
also: constexpr if, discarded branch
section: mas.type-traits
def: An `if` that the compiler decides. In a template it keeps one branch for each type. The other one is the discarded branch, and it may hold code that makes no sense for that type.
kind: item
example:
  template <typename T> void pay(T x) {
      if constexpr (std::is_same_v<T, int>) std::cout << x;
      else std::cout << "no coins";
  }
see: type-trait, constexpr, if-else

id: substitution-failure
term: SFINAE
also: substitution failure
section: mas.sfinae
def: Short for "substitution failure is not an error". When the head of a template cannot be written for a type, C++ leaves that template out and looks at the other functions of the same name.
kind: item
example:
  template <typename T, std::enable_if_t<
    std::is_integral_v<T>, int> = 0> T more(T n) { return n; }
  double more(double x) { return x + 0.5; }
  double kg = more(2.0f);   // 2.5
see: enable-if, overloading, concepts

id: enable-if
term: std::enable_if_t
also: std::enable_if
section: mas.sfinae
def: Takes a question and a type. For a yes it is that type, and for a no there is no such type. In the head of a template it closes the function to some types.
kind: item
example:
  template <typename T,
      std::enable_if_t<std::is_integral_v<T>, int> = 0>
  T one_less(T n) { return n - 1; }
  int few = one_less(6);   // 5
see: substitution-failure, type-trait, template

id: concepts
term: concepts (C++20)
also: concept, concepts
section: mas.sfinae
def: The way of C++20 to say which types a template takes, in plainer words. This book stays with C++17 and `std::enable_if_t`, which says the same.
kind: item
example:
  // C++17 says it like this
  template <typename T,
      std::enable_if_t<std::is_integral_v<T>, int> = 0>
  T half(T n) { return n / 2; }
see: enable-if, substitution-failure

id: alignment
term: alignment
also: alignof
section: mas.alignment
def: The rule about where a type may start in memory: only at multiples of a certain number of bytes. `alignof` tells you that number. For an `int` it is usually 4.
example:
  // on common machines
  std::size_t mark = alignof(double);   // 8
see: padding, alignas, byte

id: padding
term: padding
also: padding bytes
section: mas.alignment
def: Bytes in an object that hold nothing. They push the next member to a place where it may start, or fill up the end.
given: struct Tag { char row = 'a'; int no = 4; };
example:
  // the gap is behind row
  std::size_t all = sizeof(Tag);   // 8
see: alignment, sizeof, data-member

id: alignas
term: alignas
section: mas.alignment
def: Asks for a stricter place in memory. For a whole struct, it stands between `struct` and the name. For one box, it stands in front of the type. The number is a power of two. It cannot ask for less than the type needs.
kind: item
example:
  struct alignas(64) Crate { int jars = 6; };
  std::size_t mark = alignof(Crate);   // 64
see: alignment, padding, intrinsic

id: tensor
term: tensor
also: tensors
section: mas.flat-index
def: A table with any number of directions. In memory it is one long row, and the order of the directions says what comes after what.
example:
  // crates, trays, buns
  std::vector<int> buns(2 * 3 * 4, 0);
  std::size_t places = buns.size();   // 24
see: row-major, horner-form, chw-hwc

id: horner-form
term: Horner form
also: Horner's method, flat offset
section: mas.flat-index
def: A way to turn many indices into one. Start with the first index. Then, for each next direction, multiply by its size and add its index.
example:
  int at = 1;
  at = at * 3 + 0;   // then the tray
  int bun = at * 4 + 2;   // 14
see: row-major, tensor, stride

id: stride
term: stride
also: strides
section: mas.flat-index
def: How far you move in memory when one index grows by 1. In row-major order the last index has stride 1, and the earlier ones make longer steps.
example:
  int width = 5;
  int next_col = 1;   // 1
  int next_row = width;   // 5
see: row-major, horner-form, cache

id: chw-hwc
term: CHW and HWC
also: CHW, HWC
section: mas.flat-index
def: Two orders for a colour picture. CHW keeps each colour together: all red, all green, all blue. HWC keeps the three colours of each dot together. C is for channels, H for height, W for width.
example:
  int H = 2, W = 3, C = 3;
  int blue = 2 * H * W;   // 12
  int second_dot = 1 * C;   // 3
see: tensor, horner-form, stride

id: capacity
term: capacity
also: capacity()
section: mas.capacity
def: How many elements fit in a vector before it has to take a longer shelf. It is never smaller than the size.
example:
  std::vector<int> cups(3, 0);
  bool enough = cups.capacity() >= 3;   // true
see: reserve, reallocation, container-size

id: reserve
term: reserve
also: resize
section: mas.capacity
def: Books room in a vector for at least so many elements, and adds none. `resize` is the other one: it changes how many elements there are, and gives the new ones a value.
example:
  std::vector<int> cups;
  cups.reserve(9);
  std::size_t now = cups.size();   // 0
see: capacity, push-back, container-size

id: string-view
term: std::string_view
also: non-owning view
section: mas.views
def: A pointer to the first letter of a text, and a length. It copies nothing and owns nothing, so it is a non-owning view. The text must stay as long as you use the view.
example:
  std::string_view all = "teacup";
  std::string_view end = all.substr(3, 3);   // cup
see: std-string, pointer, temporary

id: std-count
term: std::count
section: mas.views
def: Counts the elements between two markers that are equal to a value. In a text the elements are characters. The header is `<algorithm>`.
example:
  std::string s = "cocoa";
  long found = std::count(s.begin(), s.end(), 'c');   // 2
see: iterator, standard-algorithm, string-find

id: cache
term: cache
also: cache line, locality, loop order
section: mas.cache
def: Small, fast memory beside the processor. It takes in a whole cache line at a time, usually 64 bytes. Locality means using neighbours together. The loop order, which loop runs inside which, decides whether that happens.
given: std::vector<double> readings{1.5, 2.5};
example:
  double sum = 0.0;
  // neighbours, in order
  for (double x : readings) { sum += x; }
see: stride, simd, row-major

id: simd
term: SIMD
also: AVX, vector register, __m256
section: mas.simd
def: Single instruction, multiple data: one instruction works on several numbers. They sit side by side in a vector register. AVX is such a set of instructions, on processors from Intel and AMD. Its `__m256` holds eight floats.
example:
  float in[8] = {}, out[8];
  __m256 one = _mm256_set1_ps(1.0f);
  _mm256_storeu_ps(out,
      _mm256_sub_ps(_mm256_loadu_ps(in), one));
see: intrinsic, cache, alignas

id: intrinsic
term: intrinsic
also: intrinsics, unaligned load, loadu
section: mas.simd
def: A function that stands for an instruction of the processor. `_mm256_loadu_ps` is an unaligned load: it takes eight floats from any address. Without the `u`, the address must be a multiple of 32.
example:
  float in[9] = {};
  __m256 x = _mm256_loadu_ps(&in[1]);
see: simd, alignment, pointer
