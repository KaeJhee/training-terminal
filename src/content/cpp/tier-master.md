# C++ · TIER 5 CONCEPTS (MASTER)

  This tier has two topics. The compiler can do work before your program
  runs. And the place of your data in memory decides how fast a program
  is. Read the section that your question needs.

# WORK FOR THE COMPILER

  A function with <<amber>>constexpr<</amber>> in front can run while the compiler reads
  your program. That time is called compile time. The result is then
  ready before the program starts. With values that are only known
  later, the function runs as usual.

      <<amber>>constexpr<</amber>> <<teal>>int<</teal>> <<purple>>half_of<</purple>>(<<teal>>int<</teal>> n) { <<amber>>return<</amber>> n / <<blue>>2<</blue>>; }
      <<teal>>int<</teal>> row[half_of(<<blue>>8<</blue>>)] = {};
      <<teal>>std::cout<</teal>> << <<teal>>std::size<</teal>>(row);  <<dim>>// 4<</dim>>

  The length of a built-in array has to be known at compile time. That
  is why <<amber>>half_of<</amber>> needs the word.

# ROUNDING UP

  7 cars go into rows of 3. How many rows do you need? 7 / 3 gives 2,
  and one car stays outside. You need 3 rows. So the division has to
  round up. That is called ceiling division.

      <<amber>>constexpr<</amber>> <<teal>>int<</teal>> <<purple>>rows_for<</purple>>(<<teal>>int<</teal>> cars) {
          <<amber>>return<</amber>> (cars + <<blue>>3<</blue>> - <<blue>>1<</blue>>) / <<blue>>3<</blue>>;
      }
      <<teal>>std::cout<</teal>> << rows_for(<<blue>>7<</blue>>) << <<green>>' '<</green>> << rows_for(<<blue>>6<</blue>>);
      <<dim>>// 3 2<</dim>>

  The trick: add one less than the divisor, then divide. 7 + 2 is 9, and
  9 / 3 is 3. When it fits exactly, nothing changes: 6 + 2 is 8, and 8 /
  3 is 2.

# CHECKS AT COMPILE TIME

  Memory is counted in <<bold>>bytes<</bold>>. A byte is 8 bits, and a bit is a 0 or a 1.
  <<amber>>sizeof<</amber>> gives the size of a type in bytes. A <<teal>>float<</teal>> has 4 bytes, so it
  has 32 bits.

  <<amber>>static_assert<</amber>> lets the compiler check something. If the answer is no,
  there is no program, and you see your message.

      <<amber>>static_assert<</amber>>(<<amber>>sizeof<</amber>>(<<teal>>char<</teal>>) == <<blue>>1<</blue>>, <<green>>"a char must be one byte"<</green>>);
      <<amber>>static_assert<</amber>>(<<amber>>sizeof<</amber>>(<<teal>>double<</teal>>) == <<blue>>4<</blue>>, <<green>>"half"<</green>>); <<dim>>// refused<</dim>>

  First comes the question, then a comma and the message in double
  quotes.

# CHOOSING CODE BY TYPE

  A template sometimes needs other code for one of its types.
  <<amber>>if constexpr<</amber>> lets the compiler choose. It keeps one branch, the lines
  for yes or the lines for no. The other branch is thrown away.

      <<amber>>template<</amber>> <typename T>
      <<teal>>int<</teal>> <<purple>>digits<</purple>>() {
          <<amber>>if<</amber>> <<amber>>constexpr<</amber>> (<<teal>>std::is_same_v<T, double><</teal>>) {
              <<amber>>return<</amber>> <<blue>>15<</blue>>;
          } <<amber>>else<</amber>> {
              <<amber>>return<</amber>> <<blue>>6<</blue>>;
          }
      }
      <<teal>>std::cout<</teal>> << digits<double>();  <<dim>>// 15<</dim>>
      <<teal>>std::cout<</teal>> << digits<float>();   <<dim>>// 6<</dim>>

  <<teal>>std::is_same_v<T, double><</teal>> is a question about types: is T the type
  <<teal>>double<</teal>>? Such a question is called a <<bold>>type trait<</bold>>. Its answer is <<amber>>true<</amber>> or
  <<amber>>false<</amber>>.

  Nothing goes into digits. So the compiler cannot find T by itself, and
  the call says it: <<amber>>digits<double>()<</amber>>.

  In front of the <<amber>>else<</amber>> lines the word is <<amber>>else<</amber>> alone, without constexpr.

# A TEMPLATE FOR SOME TYPES ONLY

  A template normally takes every type. You can close it for types that
  make no sense. Then the compiler acts as if the function did not exist
  for them. <<teal>>std::enable_if_t<</teal>> does that.

      <<amber>>template<</amber>> <typename <<teal>>T<</teal>>,
                <<teal>>std::enable_if_t<std::is_integral_v<T>, int><</teal>> = 0>
      <<teal>>T<</teal>> <<purple>>next_bay<</purple>>(<<teal>>T<</teal>> bay) { <<amber>>return<</amber>> bay + <<blue>>1<</blue>>; }
      <<teal>>std::cout<</teal>> << next_bay(<<blue>>4<</blue>>);       <<dim>>// 5<</dim>>
      <<teal>>double<</teal>> d = next_bay(<<blue>>4.5<</blue>>);       <<dim>>// refused<</dim>>

  Take the second line apart.

      std::is_integral_v<T>   the question: is T a type for
                              whole numbers?
      std::enable_if_t<
          question, int>      yes: this is the type int
                              no: there is no such type
      = 0                     a value, so nobody has to
                              write one

  So for yes the template has a second open number, of the type <<teal>>int<</teal>>. It
  needs no name, because nobody uses it. For no, that line makes no
  sense. The compiler does not call it an error. It puts the template
  aside and looks for another function. C++ people call this rule
  <<bold>>SFINAE<</bold>>, "substitution failure is not an error".

  <<teal>>std::is_floating_point_v<T><</teal>> asks another question: is T a type for
  numbers with a point, such as <<teal>>float<</teal>> or <<teal>>double<</teal>>?

  C++20 has a shorter way to say all this, called concepts. This track
  uses C++17, so stay with <<teal>>std::enable_if_t<</teal>>.

# WHERE DATA STARTS

  The <<bold>>processor<</bold>> is the part of the computer that calculates. Some of its
  instructions want data that starts at a round address, for example at
  a multiple of 32. The rule for a type is called its <<bold>>alignment<</bold>>. <<amber>>alignas<</amber>>
  asks for a stricter one.

      <<amber>>struct<</amber>> <<amber>>alignas<</amber>>(<<blue>>16<</blue>>) <<teal>>Quad<</teal>> { <<teal>>float<</teal>> q[<<blue>>4<</blue>>]; };
      <<teal>>std::cout<</teal>> << alignof(<<teal>>Quad<</teal>>) << <<green>>' '<</green>> << <<amber>>sizeof<</amber>>(<<teal>>Quad<</teal>>);
      <<dim>>// 16 16<</dim>>

  <<amber>>alignas(16)<</amber>> stands between the word <<amber>>struct<</amber>> and the name. Every Quad
  now starts at a multiple of 16. <<amber>>alignof<</amber>> shows the rule of a type. The
  member is a built-in array of four floats, 4 * 4 bytes.

# A TABLE WITH MORE THAN TWO SIDES

  A table with any number of sides is called a <<bold>>tensor<</bold>>. Each side is
  called a <<bold>>dimension<</bold>>. A colour picture has three. It has three tables,
  for red, green and blue. They are called <<bold>>channels<</bold>>. Each table has H
  rows (H for height) and W columns (W for width).

  In memory a tensor is one row of numbers. The order of the dimensions
  says what comes after what. <<bold>>CHW<</bold>> means the whole first channel, then
  the whole second one. Inside a channel, row after row. <<bold>>HWC<</bold>> means the
  first pixel, so one dot of the picture, with all its channels. Then
  comes the next pixel.

  Where is one element? You know the rule for two dimensions: r * cols +
  c. For more dimensions you repeat it. Start with the first index.
  Then, for each next dimension, multiply by its size and add its index.

      <<teal>>int<</teal>> one = (<<blue>>1<</blue>> * <<blue>>3<</blue>> + <<blue>>2<</blue>>) * <<blue>>4<</blue>> + <<blue>>3<</blue>>;   <<dim>>// 23<</dim>>

  That is the element with the indices 1, 2 and 3 in a table of the size
  2 x 3 x 4. It is the last of 24 elements, so its index is 23. The size
  of the first dimension, 2, is not needed. This way of writing is
  called <<bold>>Horner form<</bold>>, and the index is also called the flat offset.

  The result often goes into a <<teal>>std::size_t<</teal>>, the type for sizes. That box
  does not make the sum itself bigger. When all the names are <<teal>>int<</teal>>, C++
  works in <<teal>>int<</teal>>, and an <<teal>>int<</teal>> ends near 2.1 billion. For a bigger table the
  indices and sizes must be <<teal>>std::size_t<</teal>> themselves. The tables in the
  tasks are small, so <<teal>>int<</teal>> is fine there, and you need no cast.

# ROOM FOR MORE

  A vector keeps its elements in one piece of memory. When that is full
  and one more element comes, it looks for a bigger piece and brings
  everything over. That is called a reallocation, and it costs time.

  When you know how many will come, ask for the room before you start.

      <<teal>>std::vector<int><</teal>> jobs;
      jobs.<<purple>>reserve<</purple>>(<<blue>>100<</blue>>);
      <<teal>>std::cout<</teal>> << jobs.<<purple>>size<</purple>>();       <<dim>>// 0<</dim>>
      jobs.<<purple>>push_back<</purple>>(<<blue>>7<</blue>>);
      <<teal>>std::cout<</teal>> << jobs.<<purple>>size<</purple>>();       <<dim>>// 1<</dim>>

  <<amber>>reserve(100)<</amber>> makes room for 100 elements and adds none. The room is
  called the <<bold>>capacity<</bold>>. The size stays 0 until you add something.

  A vector that is made with <<amber>>jobs(100)<</amber>>, or changed with <<amber>>resize(100)<</amber>>, has
  100 elements at once, all of them 0. A <<purple>>push_back<</purple>> would then add
  element 101.

# LOOKING AT TEXT

  A function that only reads a text needs no copy of it.
  <<teal>>std::string_view<</teal>> is a pointer to the first character and a length. It
  looks at a text that belongs to somebody else.

      <<teal>>bool<</teal>> <<purple>>starts_with<</purple>>(<<teal>>std::string_view<</teal>> text, <<teal>>char<</teal>> c) {
          <<amber>>return<</amber>> text.<<purple>>size<</purple>>() > <<blue>>0<</blue>> && text[<<blue>>0<</blue>>] == c;
      }
      <<teal>>bool<</teal>> ok = starts_with(<<green>>"bay 4"<</green>>, <<green>>'b'<</green>>);   <<dim>>// true<</dim>>

  It is small, so hand it over as it is, without <<amber>>const<</amber>> and <<amber>>&<</amber>>. <<amber>>&&<</amber>> between
  two questions means: both must be true.

  <<teal>>std::count<</teal>> goes from begin to end and counts the elements that are the
  same as a value. For a text, that value is one character in single
  quotes.

      <<teal>>std::string<</teal>> plate = <<green>>"NN-404"<</green>>;
      <<amber>>auto<</amber>> fours = <<teal>>std::count<</teal>>(plate.<<purple>>begin<</purple>>(), plate.<<purple>>end<</purple>>(), <<green>>'4'<</green>>);
      <<dim>>// fours is 2<</dim>>

# EIGHT NUMBERS AT ONCE

  A processor has a few very fast places for numbers of its own, the
  <<bold>>registers<</bold>>. An AVX register holds eight floats side by side. One
  instruction then works on all eight. <<bold>>AVX<</bold>> is the name for this set of
  instructions. Working so is called <<bold>>SIMD<</bold>>: single instruction,
  multiple data.

  In C++ such a register is a box of the type <<teal>>__m256<</teal>>. The functions that
  work on it have long names. Each one stands for one instruction, and
  it is called an <<bold>>intrinsic<</bold>>.

      <<teal>>float<</teal>> in[<<blue>>8<</blue>>] = {<<blue>>1<</blue>>, <<blue>>2<</blue>>, <<blue>>3<</blue>>, <<blue>>4<</blue>>, <<blue>>5<</blue>>, <<blue>>6<</blue>>, <<blue>>7<</blue>>, <<blue>>8<</blue>>};
      <<teal>>float<</teal>> res[<<blue>>8<</blue>>];
      <<teal>>__m256<</teal>> xs = _mm256_loadu_ps(in);
      _mm256_storeu_ps(res, _mm256_mul_ps(xs, xs));
      <<dim>>// res is 1, 4, 9, 16, 25, 36, 49, 64<</dim>>

      _mm256_loadu_ps(from)     eight floats out of memory
      _mm256_mul_ps(x, y)       eight products
      _mm256_add_ps(x, y)       eight sums
      _mm256_storeu_ps(to, x)   eight floats into memory

  Both <<amber>>from<</amber>> and <<amber>>to<</amber>> are pointers to the first of eight floats. The names
  begin with two underscores in <<teal>>__m256<</teal>> and with one in the functions.
  When you store, the place comes first and the value second. The u in
  loadu and storeu says that any address will do. The forms without the
  u need an address that is a multiple of 32.

# THE ORDER OF LOOPS

  The processor does not fetch single numbers. On most machines it
  fetches 64 bytes at a time, a <<bold>>cache line<</bold>>. That is 16 floats that lie
  side by side. A loop that walks along memory uses all 16. A loop that
  jumps from row to row uses one and fetches again.

  So with loops inside loops, look at the innermost one. Its counter
  should be the one that is added at the end of the index, without a
  multiplication.

      <<teal>>float<</teal>> m[<<blue>>6<</blue>>] = {<<blue>>1<</blue>>, <<blue>>2<</blue>>, <<blue>>3<</blue>>, <<blue>>4<</blue>>, <<blue>>5<</blue>>, <<blue>>6<</blue>>};
      <<teal>>float<</teal>> sum[<<blue>>3<</blue>>] = {<<blue>>0<</blue>>, <<blue>>0<</blue>>, <<blue>>0<</blue>>};
      <<teal>>int<</teal>> cols = <<blue>>3<</blue>>;
      <<amber>>for<</amber>> (<<teal>>int<</teal>> r = <<blue>>0<</blue>>; r < <<blue>>2<</blue>>; ++r) {
          <<amber>>for<</amber>> (<<teal>>int<</teal>> c = <<blue>>0<</blue>>; c < cols; ++c) {
              sum[c] += m[r * cols + c];
          }
      }
      <<dim>>// sum is 5, 7, 9<</dim>>

  For every r, the inner loop runs through all values of c. m is a table
  of 2 rows and 3 columns, row after row in memory. When c grows by 1,
  <<amber>>m[r * cols + c]<</amber>> moves one float further. When r grows by 1, it jumps
  over a full row.

  With three loops it works in the same way. A task that says "in i, k,
  j order" wants the loop of i outside, the loop of k in it, and the
  loop of j innermost.

  You have reached the last tier of this track.

---

# EXAMPLE 1

  A constexpr function where only a constant will do.

      <<amber>>constexpr<</amber>> <<teal>>int<</teal>> <<purple>>halves<</purple>>(<<teal>>int<</teal>> n) { <<amber>>return<</amber>> n / <<blue>>2<</blue>>; }
      <<amber>>static_assert<</amber>>(halves(<<blue>>64<</blue>>) == <<blue>>32<</blue>>, <<green>>"halves is wrong"<</green>>);
      <<teal>>std::array<</teal>><int, halves(<<blue>>8<</blue>>)> buf{};
      <<teal>>std::cout<</teal>> << buf.<<purple>>size<</purple>>() << <<green>>'\n'<</green>>;
      <<dim>>// 4<</dim>>

  <<dim>>The compiler has run halves twice before the program starts.<</dim>>

# EXAMPLE 2

  Stop the build on a machine that the code was not written for.

      <<amber>>static_assert<</amber>>(<<amber>>sizeof<</amber>>(<<teal>>int<</teal>>) >= <<blue>>4<</blue>>, <<green>>"int must have at least 32 bits"<</green>>);

  <<dim>>The finished program holds nothing of this check. It costs no time.<</dim>>

# EXAMPLE 3

  Two templates with the same name, one for each kind of number.

      <<amber>>template<</amber>> <typename <<teal>>T<</teal>>, <<teal>>std::enable_if_t<std::is_integral_v<T>, int><</teal>> = 0>
      <<teal>>T<</teal>> <<purple>>half<</purple>>(<<teal>>T<</teal>> v) { <<amber>>return<</amber>> v / <<blue>>2<</blue>>; }
      <<amber>>template<</amber>> <typename <<teal>>T<</teal>>, <<teal>>std::enable_if_t<</teal>><!<<teal>>std::is_integral_v<T><</teal>>, int> = 0>
      <<teal>>T<</teal>> <<purple>>half<</purple>>(<<teal>>T<</teal>> v) { <<amber>>return<</amber>> v * <<teal>>T<</teal>>{<<blue>>0.5<</blue>>}; }
      <<teal>>int<</teal>> a = half(<<blue>>9<</blue>>);          <<dim>>// 4<</dim>>
      <<teal>>double<</teal>> b = half(<<blue>>9.0<</blue>>);     <<dim>>// 4.5<</dim>>

  <<dim>>The ! turns a yes into a no. For each type exactly one of the two<</dim>>
  <<dim>>exists.<</dim>>

# EXAMPLE 4

  if constexpr with another question.

      <<amber>>template<</amber>> <typename T>
      <<teal>>int<</teal>> <<purple>>bits_of<</purple>>() {
          <<amber>>if<</amber>> <<amber>>constexpr<</amber>> (<<amber>>sizeof<</amber>>(<<teal>>T<</teal>>) == <<blue>>8<</blue>>) <<amber>>return<</amber>> <<blue>>64<</blue>>;
          <<amber>>else<</amber>> <<amber>>return<</amber>> <<blue>>32<</blue>>;
      }
      <<teal>>std::cout<</teal>> << bits_of<double>() << <<green>>' '<</green>> << bits_of<int>() << <<green>>'\n'<</green>>;
      <<dim>>// 64 32<</dim>>

  <<dim>>sizeof(T) is known at compile time, so it may stand here.<</dim>>

# EXAMPLE 5

  The same picture in the other order, HWC: the channel is the last
  index.

      <<teal>>int<</teal>> H = <<blue>>2<</blue>>, W = <<blue>>3<</blue>>, C = <<blue>>3<</blue>>;
      <<teal>>int<</teal>> h = <<blue>>1<</blue>>, w = <<blue>>0<</blue>>, c = <<blue>>2<</blue>>;
      <<teal>>std::size_t<</teal>> off = (h * W + w) * C + c;   <<dim>>// 11<</dim>>

  <<dim>>Start with the first index of the order: h, then w, then c. The<</dim>>
  <<dim>>colours of one pixel lie side by side.<</dim>>

# EXAMPLE 6

  A table times a row of numbers. Each line of the table gives one sum.

      <<teal>>float<</teal>> table[<<blue>>4<</blue>>] = {<<blue>>1<</blue>>, <<blue>>2<</blue>>, <<blue>>3<</blue>>, <<blue>>4<</blue>>};
      <<teal>>float<</teal>> x[<<blue>>2<</blue>>] = {<<blue>>10<</blue>>, <<blue>>1<</blue>>};
      <<teal>>float<</teal>> y[<<blue>>2<</blue>>];
      <<teal>>int<</teal>> cols = <<blue>>2<</blue>>;
      <<amber>>for<</amber>> (<<teal>>int<</teal>> r = <<blue>>0<</blue>>; r < <<blue>>2<</blue>>; ++r) {
          <<teal>>float<</teal>> acc = <<blue>>0.0f<</blue>>;
          <<amber>>for<</amber>> (<<teal>>int<</teal>> c = <<blue>>0<</blue>>; c < cols; ++c) {
              acc += table[r * cols + c] * x[c];
          }
          y[r] = acc;
      }
      <<dim>>// y is 12, 34<</dim>>

  <<dim>>The inner loop walks along one row of the table. acc is a box of its<</dim>>
  <<dim>>own, so the sum need not go to memory in each round.<</dim>>

# EXAMPLE 7

  Count commas without a copy of the text.

      <<teal>>std::size_t<</teal>> <<purple>>count_commas<</purple>>(<<teal>>std::string_view<</teal>> s) {
          <<amber>>return<</amber>> <<teal>>std::count<</teal>>(s.<<purple>>begin<</purple>>(), s.<<purple>>end<</purple>>(), <<green>>','<</green>>);
      }
      <<teal>>std::cout<</teal>> << count_commas(<<green>>"oil, tyres, wax"<</green>>) << <<green>>'\n'<</green>>;
      <<dim>>// 2<</dim>>

  <<dim>>A std::string and a text in quote marks both fit into a<</dim>>
  <<dim>>std::string_view.<</dim>>

# EXAMPLE 8

  A look at the CUDA track: a loop in which no round needs another one.

      <<teal>>float<</teal>> in[<<blue>>4<</blue>>] = {<<blue>>1<</blue>>, <<blue>>2<</blue>>, <<blue>>3<</blue>>, <<blue>>4<</blue>>};
      <<teal>>float<</teal>> out[<<blue>>4<</blue>>];
      <<amber>>for<</amber>> (<<teal>>int<</teal>> i = <<blue>>0<</blue>>; i < <<blue>>4<</blue>>; ++i) {
          out[i] = in[i] * in[i];
      }
      <<dim>>// out is 1, 4, 9, 16<</dim>>

  <<dim>>On a graphics card each round can be a thread of its own, and<</dim>>
  <<dim>>thousands of them run at the same time. The CUDA track opened when you<</dim>>
  <<dim>>cleared C++ Intermediate.<</dim>>
