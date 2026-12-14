# C++ · TIER 5 CONCEPTS (MASTER)

  <<dim>>This tier is about work the compiler does for you, and about how data
  sits in memory.<</dim>>

# COMPILE TIME

  A <<amber>>constexpr<</amber>> function can run during compilation when its arguments are
  constants, and at run time otherwise. A <<amber>>constexpr<</amber>> variable must be
  computed during compilation. <<amber>>static_assert<</amber>> checks a condition at
  compile time and stops the build with your message if it fails.

# CHOOSING CODE BY TYPE

  <<bold>>SFINAE<</bold>> ("substitution failure is not an error") removes a template from
  overload resolution when its signature cannot be formed for a type.
  <<teal>>std::enable_if_t<</teal>> builds a signature that only forms when a trait is true, so
  the function simply does not exist for other types. C++20 concepts are
  the future direction: they state the same constraint as a readable
  <<amber>>requires<</amber>> clause. This track stays on C++17.

  <<amber>>if constexpr<</amber>> picks a branch at compile time and discards the other.

# MEMORY LAYOUT

  <<amber>>alignof(T)<</amber>> reports a type's alignment; <<amber>>alignas(n)<</amber>> raises it. A tensor is one flat buffer plus an
  order. <<bold>>CHW<</bold>> stores each channel as a whole plane; <<bold>>HWC<</bold>> stores all channels
  of one pixel together. The flat offset is always in <<bold>>Horner form<</bold>>: start
  with the outermost index, then for each next dimension multiply by its
  size and add its index. An index's <<bold>>stride<</bold>> is the product of the sizes
  inside it.
  See <<qid:cpp_mas_06>>.

  <<purple>>reserve(n)<</purple>> allocates capacity but adds no elements, so the next n
  <<purple>>push_back<</purple>> calls never reallocate. <<purple>>resize(n)<</purple>> creates n elements, so a later <<purple>>push_back<</purple>> lands
  after them.
  See <<qid:cpp_mas_07>>.

# SIMD AND THE CACHE

  An AVX register (<<teal>>__m256<</teal>>, from <immintrin.h>) holds eight floats and one
  instruction works on all of them. <<purple>>_mm256_loadu_ps<</purple>> loads from any address;
  <<purple>>_mm256_load_ps<</purple>> needs 32-byte alignment and faults without it.

  Memory moves in 64-byte cache lines. An innermost loop that walks
  contiguous memory uses every float of each line it fetches; one that
  strides across rows wastes most of each line.

  <<teal>>std::string_view<</teal>> is a pointer and a length into someone else's
  characters: a read-only parameter that never copies.

---

# EXAMPLE 1

  A <<amber>>constexpr<</amber>> function used where only a constant will do.

      <<amber>>constexpr<</amber>> <<teal>>int<</teal>> <<purple>>halves<</purple>>(<<teal>>int<</teal>> n) { <<amber>>return<</amber>> n / <<blue>>2<</blue>>; }
      <<teal>>int<</teal>> buf[halves(<<blue>>64<</blue>>)];   <<dim>>// 32 ints, sized at compile time<</dim>>

  <<dim>>An array bound must be a constant; a plain function would not do.<</dim>>

# EXAMPLE 2

  Stop the build on a platform the code was not written for.

      <<amber>>static_assert<</amber>>(<<amber>>sizeof<</amber>>(<<teal>>int<</teal>>) >= <<blue>>4<</blue>>, <<green>>"int must be at least 32 bits"<</green>>);

  <<dim>>No run-time cost: the check is gone from the compiled program.<</dim>>

# EXAMPLE 3

  An integral-only <<purple>>half<</purple>>, using <<teal>>std::enable_if_t<</teal>>.

      <<amber>>template<</amber>> <typename T, std::enable_if_t<std::is_integral_v<T>, int> = 0>
      T <<purple>>half<</purple>>(T v) { <<amber>>return<</amber>> v / <<blue>>2<</blue>>; }
      <<amber>>auto<</amber>> ok = half(<<blue>>9<</blue>>);   <<dim>>// 4<</dim>>
      <<dim>>// half(9.0) does not compile: no matching function<</dim>>

  <<dim>>In C++20 the template head would read template <std::integral T>.<</dim>>

# EXAMPLE 4

  <<amber>>if constexpr<</amber>> chooses a bit width per type, at compile time.

      <<amber>>template<</amber>> <typename T>
      <<teal>>int<</teal>> <<purple>>bits_of<</purple>>() {
          <<amber>>if constexpr<</amber>> (<<amber>>sizeof<</amber>>(T) == <<blue>>8<</blue>>) <<amber>>return<</amber>> <<blue>>64<</blue>>;
          <<amber>>else<</amber>> <<amber>>return<</amber>> <<blue>>32<</blue>>;
      }

  <<dim>>bits_of<double>() is 64; bits_of<int>() is 32.<</dim>>

# EXAMPLE 5

  A four-float struct aligned for 128-bit loads.

      <<amber>>struct<</amber>> <<amber>>alignas<</amber>>(<<blue>>16<</blue>>) <<teal>>Quad<</teal>> { <<teal>>float<</teal>> q[<<blue>>4<</blue>>]; };
      <<amber>>static_assert<</amber>>(<<amber>>alignof<</amber>>(<<teal>>Quad<</teal>>) == <<blue>>16<</blue>>);

  <<dim>>alignas goes between struct and the name.<</dim>>

# EXAMPLE 6

  The flat offset of pixel (h, w), channel c, in an HWC image.

      <<teal>>std::size_t<</teal>> off = (h * W + w) * C + c;

  <<dim>>Horner form, outermost index first: h, then w, then c. The channel
  is innermost, so a pixel's channels are neighbours in memory.<</dim>>

# EXAMPLE 7

  Square eight floats with one AVX multiply.

      <<teal>>__m256<</teal>> xs = <<purple>>_mm256_loadu_ps<</purple>>(src);
      <<purple>>_mm256_storeu_ps<</purple>>(dst, <<purple>>_mm256_mul_ps<</purple>>(xs, xs));

  <<dim>>Compile with -mavx2, or the intrinsics are not available.<</dim>>

# EXAMPLE 8

  A matrix-vector product, y = M x, with M row-major.

      <<amber>>for<</amber>> (<<teal>>int<</teal>> r = <<blue>>0<</blue>>; r < rows; ++r) {
          <<teal>>float<</teal>> acc = <<blue>>0.0f<</blue>>;
          <<amber>>for<</amber>> (<<teal>>int<</teal>> c = <<blue>>0<</blue>>; c < cols; ++c) acc += M[r * cols + c] * x[c];
          y[r] = acc;
      }

  <<dim>>The inner loop walks one row of M contiguously; acc stays in a register.<</dim>>

# EXAMPLE 9

  Count commas without copying the caller's text.

      <<teal>>std::size_t<</teal>> <<purple>>count_commas<</purple>>(<<teal>>std::string_view<</teal>> s) {
          <<amber>>return<</amber>> <<teal>>std::count<</teal>>(s.<<purple>>begin<</purple>>(), s.<<purple>>end<</purple>>(), <<green>>','<</green>>);
      }

  <<dim>>A std::string or a literal converts to a string_view for free.<</dim>>

# EXAMPLE 10

  A preview of the CUDA specialization: the same loop-order insight, but
  with thousands of threads.

      <<amber>>for<</amber>> (<<teal>>int<</teal>> r = <<blue>>0<</blue>>; r < rows; ++r) {   <<dim>>// every r is independent<</dim>>
          y[r] = <<purple>>row_dot<</purple>>(M + r * cols, x, cols);
      }

  <<dim>>No iteration reads another's result, so on a GPU each r becomes its
  own thread, and which thread touches which address decides the speed.
  The CUDA specialization unlocked when you cleared C++ Intermediate; it
  starts here.<</dim>>
