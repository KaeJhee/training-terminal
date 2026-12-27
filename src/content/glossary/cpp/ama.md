id: vector
term: std::vector
also: vectors, element type, elements, brace or parenthesis
section: ama.vectors
def: A row of boxes under one name. All its elements have the same type, the element type, and the row can grow. Braces list the elements; parentheses say how many, and which value each gets.
example:
  std::vector<int> cups = {5, 2};
  std::vector<int> mugs(5, 2);
  int last = mugs[4];   // 2
see: index, push-back, built-in-array

id: index
term: index
also: indices, subscript, out of range
section: ama.vectors
def: The number in square brackets that picks one element. It counts from 0, so a row of three has the indices 0, 1 and 2. An index outside the row is out of range, and `[]` does not check that.
example:
  std::vector<int> rolls = {12, 9};
  int first = rolls[0];   // 12
see: vector, undefined-behaviour, off-by-one

id: push-back
term: push_back
section: ama.growing
def: Adds one element at the end of a vector. The vector makes room by itself.
example:
  std::vector<int> ages = {34};
  ages.push_back(8);
  int newest = ages[1];   // 8
see: vector, dot-operator, reallocation

id: dot-operator
term: dot (.)
also: dot operator, member access
section: ama.growing
def: The sign between a thing and something that belongs to it. `ages.size()` asks ages for its size.
example:
  std::vector<int> ages = {34, 8};
  std::size_t guests = ages.size();   // 2
see: container-size, push-back, data-member

id: container-size
term: container size
also: size()
section: ama.growing
def: How many elements a vector holds. You ask with `.size()`, and the answer is a `std::size_t`. It needs its parentheses, although nothing goes in.
example:
  std::vector<int> jars(3, 0);
  std::size_t count = jars.size();   // 3
see: size-t, vector, dot-operator

id: size-t
term: std::size_t
also: size type
section: ama.growing
def: The type C++ uses for sizes and counts. It holds whole numbers and never goes below 0. So 0 minus 1 wraps round to its largest number.
example:
  std::vector<int> plates;
  std::size_t none = plates.size();   // 0
see: container-size, int, off-by-one

id: reallocation
term: reallocation
also: reallocate
section: ama.growing
def: What a vector does when it is full and must grow. It takes a longer piece of memory and carries its elements over. A [[reference]] or a [[pointer]] to an old place is then useless.
example:
  std::vector<int> bags = {1, 2};
  bags.push_back(3);   // may take a longer shelf
see: push-back, reference, pointer

id: std-string
term: std::string
also: concatenation, substring, substr
section: ama.strings
def: A type for text of any length, which you can change. `+` joins two of them, which is called concatenation. `substr` copies out a part.
example:
  std::string cake = "plum";
  std::string part = cake.substr(0, 2);   // pl
  std::string sign = cake + " cake";   // plum cake
see: string-literal, string-find, char

id: string-find
term: find and npos
also: string find, npos, std::string::npos
section: ama.strings
def: `find` looks for a character or a text in a string, and gives the index of the first match. If there is none, you get `std::string::npos`, which means "nowhere".
example:
  std::string slip = "tea@7";
  std::size_t spot = slip.find('@');   // 3
  bool none = slip.find('#') == std::string::npos;   // true
see: std-string, index, size-t

id: reference
term: reference
also: &, pass by reference, dangling reference
section: ama.references
def: A second name for a box that already exists. Writing through it changes the original. It is tied to its box when it is made. One that outlives its box is a dangling reference. A function can return one: the caller gets the box itself.
example:
  int buns = 8;
  int& same = buns;
  same = 5;
  int now = buns;   // 5
see: const-reference, pointer, copy

id: const-reference
term: const reference
also: const &, reference to const
section: ama.references
def: A second name through which you can read, but not write. A function takes a long text or a long row this way, because nothing is copied.
kind: item
example:
  void shout(const std::string& text) {
      std::cout << text << "!\n";
  }
see: reference, const, pass-by-value

id: range-for
term: range-based for
also: range for, for each, loop copy
section: ama.range-for
def: A loop that visits every element of a row, from the first to the last, without a counter. The loop's name is a copy of the element, unless an `&` makes it the element itself.
example:
  std::vector<int> trays = {12, 9};
  for (int& t : trays) { t += 1; }
  int first = trays[0];   // 13
see: auto, for-loop, reference

id: auto
term: auto
also: type deduction
section: ama.range-for
def: Asks the compiler to work out the type from the first value. The box then has that one type for good.
example:
  auto lamps = 4;         // an int
  auto flour_kg = 2.5;    // a double
  auto& same = lamps;     // a reference
see: type, range-for, initialisation

id: iterator
term: iterator
also: iterators, begin(), end(), half-open range
section: ama.algorithms
def: A marker that stands at a place in a row. `begin()` marks the first element, `end()` the place behind the last one. An algorithm works from the first marker up to the second, without that one. Such a stretch is a half-open range.
example:
  std::vector<int> bids = {30, 10, 20};
  std::sort(bids.begin(), bids.end());
  int lowest = bids[0];   // 10
see: standard-algorithm, range-for, pointer

id: accumulate
term: std::accumulate
section: ama.algorithms
def: Walks along a row and adds everything to a start value. The type of that start value is the type of the total, so begin with 0.0 for decimals.
example:
  std::vector<double> kg = {0.4, 0.7};
  double all = std::accumulate(
      kg.begin(), kg.end(), 0.0);
see: running-total, iterator, header

id: standard-algorithm
term: standard algorithm
also: standard algorithms, algorithm, std::sort
section: ama.algorithms
def: A finished loop from the standard library, for sorting, finding, adding up and much more. You tell it where to start and where to stop.
example:
  std::vector<int> bids = {30, 10, 20};
  std::sort(bids.begin(), bids.end());
see: iterator, accumulate, std-max

id: std-max
term: std::max
also: std::min
section: ama.algorithms
def: Hands back the larger of two values. Hand it two of the same type. `std::min` gives the smaller one in the same way.
example:
  int most = std::max(3, 8);   // 8
  double longest = std::max(3.0, 4.5);   // 4.5
see: conditional-operator, standard-algorithm, type-conversion

id: address
term: address (&x)
also: address of, memory address, addresses
section: ama.pointers
def: The number of the place in memory where a box stands. Where a value is expected, an `&` in front of a name gives it.
example:
  int buns = 8;
  int* p = &buns;   // p holds the address of buns
see: pointer, dereference, reference

id: pointer
term: pointer
also: pointers, raw pointer, T*, pointer indexing
section: ama.pointers
def: A box that holds the address of another box. `*p` follows it to the value. It may hold `nullptr`, which means "points at nothing" and must not be followed. `p[1]` is one element further on.
example:
  int buns = 8;
  int* p = &buns;
  *p = 9;
  int now = buns;   // 9
see: address, nullptr, unique-ptr

id: dereference
term: dereference (*p)
also: dereference, dereferencing, *p
section: ama.pointers
def: To follow a pointer to the box it points at. `*p` is that box: you can read it, and store a value in it.
example:
  int eggs = 6;
  int* p = &eggs;
  int seen = *p;   // 6
see: pointer, nullptr, address

id: nullptr
term: nullptr
also: null pointer, null
section: ama.pointers
def: The value of a pointer that points at nothing. Following it is undefined behaviour, so ask first.
example:
  int* p = nullptr;
  if (p != nullptr) { std::cout << *p; }
see: pointer, dereference, undefined-behaviour

id: built-in-array
term: built-in array
also: built-in arrays, C array, raw array
section: ama.pointers
def: The older kind of row, part of the language itself. Its length is fixed, and it has no functions behind a dot.
example:
  int tins[3] = {5, 6, 7};
  int* p = tins;
  int third = p[2];   // 7
see: vector, pointer, index

id: header
term: header
also: headers, header file
section: ama.headers
def: A file named in an #include line. It tells the compiler which tools exist and how they are used. `<vector>` brings `std::vector`, and `<numeric>` brings `std::accumulate`.
kind: item
example:
  #include <numeric>
  #include <vector>
see: include, namespace, compiler

id: namespace
term: namespace
also: namespaces, using declaration, using namespace
section: ama.headers
def: A family name for a group of names, so that they do not clash with others. `std` is the family of the standard library. The using declaration `using std::cout;` lets you say cout alone.
example:
  using std::cout;
  cout << "Hello\n";
see: std-prefix, header, cout
