# C++ · TIER 4 CONCEPTS (EXPERIENCED)

  This tier has four topics. You write code once for many types. You
  make things that outlive their block, and you decide who cleans them
  up. You hand over a long row without copying it. And you keep two
  parts of a program out of each other's way. Read the section that your
  question needs.

# TEMPLATES

  Say you need the same function for <<teal>>int<</teal>>, for <<teal>>float<</teal>> and for <<teal>>double<</teal>>. You
  could write it three times. Or you write it once, and leave the type
  open. That is a <<bold>>template<</bold>>.

      <<amber>>template<</amber>> <typename T>
      <<teal>>T<</teal>> <<purple>>triple<</purple>>(<<amber>>const<</amber>> <<teal>>T<</teal>>& x) {
          <<amber>>return<</amber>> x + x + x;
      }
      <<teal>>std::cout<</teal>> << triple(<<blue>>4<</blue>>);       <<dim>>// 12<</dim>>
      <<teal>>std::cout<</teal>> << triple(<<blue>>0.5f<</blue>>);    <<dim>>// 1.5<</dim>>

  The first line says: T stands for a type that comes later. T is called
  the <<bold>>type parameter<</bold>>. Below that line you use T wherever a type can
  stand.

  The call fills in T. The compiler looks at the 4 and takes <<teal>>int<</teal>>. For
  0.5f it takes <<teal>>float<</teal>>. <<amber>>const T&<</amber>> reads the value without a copy, as
  <<teal>>const std::string&<</teal>> does.

# A STRUCT WITH AN OPEN TYPE

  A struct can be a template too. Then a member can be of the open type.
  A task may call it a class template, also when it is a struct.

      <<amber>>template<</amber>> <typename T>
      <<amber>>struct<</amber>> <<teal>>Slot<</teal>> {
          <<teal>>T<</teal>> value = <<teal>>T<</teal>>{};
          <<teal>>bool<</teal>> <<purple>>is_empty<</purple>>() <<amber>>const<</amber>> { <<amber>>return<</amber>> value == <<teal>>T<</teal>>{}; }
      };
      <<teal>>Slot<</teal>><int> s;
      <<teal>>std::cout<</teal>> << s.value;         <<dim>>// 0<</dim>>

  Here you write the type yourself, between < and >: <<amber>>Slot<int><</amber>>.

  <<amber>>T{}<</amber>> is the zero of the type T. That is 0 for <<teal>>int<</teal>> and 0.0f for <<teal>>float<</teal>>. A
  template should not write 0.0f, because its type may be another one.
  So it writes <<amber>>T{}<</amber>>.

  The open type may also stand in a type inside, as in <<teal>>std::vector<T><</teal>>.

# AN OPEN NUMBER

  <<teal>>std::array<int, 3><</teal>> is a row of three <<teal>>int<</teal>>. Its length is a part of the
  type, so it can never grow. The rest works as in a vector: the index,
  <<amber>>size()<</amber>>, <<amber>>begin()<</amber>> and <<amber>>end()<</amber>>.

  Two arrays of a different length have two different types. For a
  function that takes any length, leave the number open. Its type is
  <<teal>>std::size_t<</teal>>, the type for sizes.

      <<amber>>template<</amber>> <std::size_t N>
      <<teal>>int<</teal>> <<purple>>last_of<</purple>>(<<amber>>const<</amber>> <<teal>>std::array<int, N><</teal>>& row) {
          <<amber>>return<</amber>> row[N - <<blue>>1<</blue>>];
      }
      <<teal>>std::array<int, 3><</teal>> bays = {<<blue>>4<</blue>>, <<blue>>6<</blue>>, <<blue>>9<</blue>>};
      <<teal>>std::cout<</teal>> << last_of(bays);   <<dim>>// 9<</dim>>

  T was an open type, and N is an open number. The call fills in N too.

# MULTIPLY IN PAIRS

  <<teal>>std::inner_product<</teal>> goes through two rows at once. It multiplies the
  elements in pairs and adds up the results.

      <<teal>>std::vector<int><</teal>> parts = {<<blue>>2<</blue>>, <<blue>>3<</blue>>};
      <<teal>>std::vector<int><</teal>> price = {<<blue>>10<</blue>>, <<blue>>5<</blue>>};
      <<teal>>int<</teal>> bill = <<teal>>std::inner_product<</teal>>(parts.<<purple>>begin<</purple>>(), parts.<<purple>>end<</purple>>(),
                                    price.<<purple>>begin<</purple>>(), <<blue>>0<</blue>>);
      <<dim>>// bill is 35<</dim>>

  That is 2 * 10 + 3 * 5. Four things go in: begin and end of the first
  row, begin of the second one, and the first value of the total. The
  second row needs no end, because it is as long as the first. The
  result is also called the dot product.

# SMART POINTERS

  A box that you make in a block is gone at the <<amber>>}<</amber>>. Sometimes a thing has
  to live longer. Then it goes to the <<bold>>heap<</bold>>. That is a part of the memory
  where a thing stays until somebody hands the place back.

  Who hands it back? The owner. A <<teal>>std::unique_ptr<</teal>> is a pointer that owns
  what it points at. When the pointer goes, the thing goes too.

      <<amber>>struct<</amber>> <<teal>>Lamp<</teal>> { <<teal>>int<</teal>> watts = <<blue>>40<</blue>>; };
      <<amber>>auto<</amber>> lamp = <<teal>>std::make_unique<Lamp><</teal>>();
      <<teal>>std::cout<</teal>> << lamp->watts;     <<dim>>// 40<</dim>>

  <<amber>>std::make_unique<Lamp>()<</amber>> makes a Lamp on the heap and gives you its
  owner. The type stands between < and >. The round brackets take what
  the constructor needs. Empty brackets mean: use the defaults. A task
  may call that default-constructed.

  The box here has the type <<teal>>std::unique_ptr<Lamp><</teal>>. You may write that,
  or <<amber>>auto<</amber>>. A pointer reaches a member with <<amber>>-><</amber>> where an object has a dot.

  There is always exactly one owner. A <<teal>>std::shared_ptr<</teal>> is for several
  owners. It counts them, and the last one hands the place back.

      <<amber>>struct<</amber>> Rack {
          <<teal>>int<</teal>> rows, cols;
          Rack(<<teal>>int<</teal>> r, <<teal>>int<</teal>> c) : rows(r), cols(c) {}
      };
      <<amber>>auto<</amber>> rack = <<teal>>std::make_shared<Rack><</teal>>(<<blue>>2<</blue>>, <<blue>>5<</blue>>);
      <<amber>>auto<</amber>> other = rack;
      <<teal>>std::cout<</teal>> << rack.<<purple>>use_count<</purple>>();   <<dim>>// 2<</dim>>

  <<teal>>std::make_shared<Rack><</teal>>(2, 5) makes a Rack on the heap and gives you
  its first owner. 2 and 5 go to the constructor, in order. After the
  copy there are two owners of one Rack.

# MOVE SEMANTICS

  A vector keeps its elements in a piece of memory of its own, its
  <<bold>>buffer<</bold>>. Copying the vector copies all of that. When you do not need
  the old vector any more, let the new one take over the buffer. That is
  called moving.

      <<teal>>std::vector<int><</teal>> old_shelf = {<<blue>>4<</blue>>, <<blue>>7<</blue>>, <<blue>>9<</blue>>};
      <<teal>>std::vector<int><</teal>> new_shelf = <<teal>>std::move<</teal>>(old_shelf);
      <<dim>>// new_shelf is 4, 7, 9<</dim>>

  <<amber>>std::move(x)<</amber>> says: you may take what is in x. It stands on the right
  of the <<amber>>=<</amber>>, where the value comes from. Do not read old_shelf after
  that. You may only give it a new value.

  A <<teal>>std::unique_ptr<</teal>> cannot be copied, because then there would be two
  owners. But it can be moved. The new box is the owner then, and the
  old pointer is empty. That also works for a row of owners.

      <<amber>>struct<</amber>> <<teal>>Lamp<</teal>> { <<teal>>int<</teal>> watts = <<blue>>40<</blue>>; };
      <<teal>>std::vector<std::unique_ptr<Lamp>><</teal>> hall;
      <<amber>>auto<</amber>> spare = <<teal>>std::make_unique<Lamp><</teal>>();
      hall.<<purple>>push_back<</purple>>(<<teal>>std::move<</teal>>(spare));
      <<teal>>std::cout<</teal>> << hall.<<purple>>size<</purple>>();     <<dim>>// 1<</dim>>
      hall.<<purple>>push_back<</purple>>(spare);        <<dim>>// refused: no copy<</dim>>

  Read the long type from the outside in: a vector of <<teal>>std::unique_ptr<</teal>>,
  and each of them owns a Lamp.

# MOVE CONSTRUCTORS

  You can say yourself how your type is moved. A <<bold>>move constructor<</bold>> builds
  a new object and takes the parts of an old one.

      <<amber>>struct<</amber>> <<teal>>Crate<</teal>> {
          <<teal>>std::vector<int><</teal>> bolts;
          <<teal>>Crate<</teal>>() {}
          <<teal>>Crate<</teal>>(<<teal>>Crate<</teal>>&& from) <<amber>>noexcept<</amber>> : bolts(<<teal>>std::move<</teal>>(from.bolts)) {}
      };
      <<teal>>Crate<</teal>> a;
      a.bolts.<<purple>>push_back<</purple>>(<<blue>>5<</blue>>);
      <<teal>>Crate<</teal>> b = <<teal>>std::move<</teal>>(a);
      <<dim>>// b.bolts is 5<</dim>>

      Crate&& from   an object that may be emptied
      noexcept       a promise, see below
      : bolts(...)   the member takes over the old one
      { }            nothing more to do

  For a struct like Crate the compiler writes this one by itself, as long
  as you write no copy, move or destructor of your own. Here you write it
  to see how it works. Once you do, a Crate can be moved but not copied.

  Two <<amber>>&<</amber>> behind the type mean: this object may be emptied. Inside the
  constructor, from has a name again. So you say <<teal>>std::move<</teal>> once more,
  for the member.

  A function can <<bold>>throw<</bold>>. That means it stops in the middle and reports an
  error. <<amber>>noexcept<</amber>> promises that this never happens here. A growing
  vector has to bring its elements to a bigger place. It moves them only
  if it has that promise. Otherwise it copies them, to be safe, as long
  as they can be copied. The word stands behind the round brackets and
  in front of the colon.

# RAII LOCKS

  A <<bold>>thread<</bold>> is a part of a program that runs at the same time as the
  others. Say two threads run ++n on the same box, and it holds 5. Both
  read 5, both add 1, and both write 6. One round got lost.

  A <<teal>>std::mutex<</teal>> prevents that. Think of the one key to a room. A thread
  takes the key, does its work and hands the key back. Everybody else
  waits. Taking the key is called to lock.

  You could forget to hand it back. So you let an object do it, a
  <<teal>>std::lock_guard<</teal>>.

      <<teal>>void<</teal>> <<purple>>wash<</purple>>(<<teal>>std::mutex<</teal>>& key, <<teal>>int<</teal>>& washed) {
          <<teal>>std::lock_guard<std::mutex><</teal>> hold(key);
          washed += <<blue>>1<</blue>>;
      }
      <<teal>>std::mutex<</teal>> key;
      <<teal>>int<</teal>> washed = <<blue>>0<</blue>>;
      wash(key, washed);
      <<dim>>// washed is 1<</dim>>

  The constructor of hold takes the key. Its destructor hands the key
  back at the <<amber>>}<</amber>>. So the key is held for the rest of the block, however
  the block ends. A task may say "for the rest of the scope".

  Give the object a name. Without one it is gone at the end of its own
  line, and so is the lock.

  A constructor that takes something and a destructor that gives it
  back: this idea is used everywhere in C++. Its name is <<bold>>RAII<</bold>>.

# ALGORITHMS WITH CAPTURES

  A lambda does not see the boxes around it. Name a box in the square
  brackets, and the lambda takes a copy along. That is called a <<bold>>capture<</bold>>.

      <<teal>>int<</teal>> fee = <<blue>>5<</blue>>;
      <<amber>>auto<</amber>> with_fee = [fee](<<teal>>int<</teal>> price) { <<amber>>return<</amber>> price + fee; };
      <<teal>>std::cout<</teal>> << with_fee(<<blue>>10<</blue>>);    <<dim>>// 15<</dim>>

  <<teal>>std::transform<</teal>> runs such a function on every element of a row and
  writes down the results. It can also take two rows at once. Then the
  function gets one element of each.

      <<teal>>std::vector<int><</teal>> count = {<<blue>>2<</blue>>, <<blue>>3<</blue>>};
      <<teal>>std::vector<int><</teal>> price = {<<blue>>10<</blue>>, <<blue>>20<</blue>>};
      <<teal>>std::vector<int><</teal>> cost = {<<blue>>0<</blue>>, <<blue>>0<</blue>>};
      <<teal>>std::transform<</teal>>(count.<<purple>>begin<</purple>>(), count.<<purple>>end<</purple>>(),
                     price.<<purple>>begin<</purple>>(), cost.<<purple>>begin<</purple>>(),
                     [fee](<<teal>>int<</teal>> n, <<teal>>int<</teal>> p) { <<amber>>return<</amber>> n * p + fee; });
      <<dim>>// cost is 25, 65<</dim>>

      count.<<purple>>begin<</purple>>(), count.<<purple>>end<</purple>>()  the first row
      price.<<purple>>begin<</purple>>()               the second row
      cost.<<purple>>begin<</purple>>()                where the results go
      [fee](<<teal>>int<</teal>> n, <<teal>>int<</teal>> p) ...     n from the first row,
                                  p from the second

  The results may go back into the first row. Then its <<amber>>begin()<</amber>> stands
  there a second time. The place for the results must exist already:
  transform adds no elements.

  NEXT TIER: work that is done before the program runs, and how data
  lies in memory.

---

# EXAMPLE 1

  A template for any type that has a >.

      <<amber>>template<</amber>> <typename T>
      <<teal>>T<</teal>> <<purple>>larger_of<</purple>>(<<amber>>const<</amber>> <<teal>>T<</teal>>& a, <<amber>>const<</amber>> <<teal>>T<</teal>>& b) {
          <<amber>>return<</amber>> a > b ? a : b;
      }
      <<teal>>int<</teal>> n = larger_of(<<blue>>3<</blue>>, <<blue>>8<</blue>>);                                         <<dim>>// 8<</dim>>
      <<teal>>std::string<</teal>> s = larger_of(<<teal>>std::string<</teal>>(<<green>>"ab"<</green>>), <<teal>>std::string<</teal>>(<<green>>"b"<</green>>));  <<dim>>// b<</dim>>

  <<dim>>T comes from each call. For strings, > compares letter by letter.<</dim>>

# EXAMPLE 2

  One owner, and a value for the constructor.

      <<amber>>struct<</amber>> Head {
          <<teal>>int<</teal>> units;
          <<amber>>explicit<</amber>> <<purple>>Head<</purple>>(<<teal>>int<</teal>> n) : units(n) {}
      };
      <<amber>>auto<</amber>> head = <<teal>>std::make_unique<Head><</teal>>(<<blue>>8<</blue>>);
      <<teal>>std::cout<</teal>> << head->units << <<green>>'\n'<</green>>;
      <<dim>>// 8<</dim>>

  <<dim>>At the end of the block the Head is gone too. There is nothing to<</dim>>
  <<dim>>clean up by hand.<</dim>>

# EXAMPLE 3

  Hand over a text, then use the old box again.

      <<teal>>std::string<</teal>> note = <<green>>"calibration run 7"<</green>>;
      <<teal>>std::string<</teal>> kept = <<teal>>std::move<</teal>>(note);
      note = <<green>>"fresh"<</green>>;
      <<teal>>std::cout<</teal>> << kept << <<green>>", "<</green>> << note << <<green>>'\n'<</green>>;
      <<dim>>// calibration run 7, fresh<</dim>>

  <<dim>>Between the move and the new value, nobody should read note.<</dim>>

# EXAMPLE 4

  A log that several threads may write to.

      <<amber>>struct<</amber>> Log {
          <<teal>>std::mutex<</teal>> key;
          <<teal>>std::vector<std::string><</teal>> lines;
          <<teal>>void<</teal>> <<purple>>add<</purple>>(<<amber>>const<</amber>> <<teal>>std::string<</teal>>& text) {
              <<teal>>std::lock_guard<std::mutex><</teal>> hold(key);
              lines.<<purple>>push_back<</purple>>(text);
          }
      };
      Log log;
      log.<<purple>>add<</purple>>(<<green>>"bay 3 done"<</green>>);
      <<teal>>std::cout<</teal>> << log.lines.<<purple>>size<</purple>>() << <<green>>'\n'<</green>>;
      <<dim>>// 1<</dim>>

  <<dim>>The mutex lives beside the data that it protects.<</dim>>

# EXAMPLE 5

  std::transform with one row: add something to every element, in place.

      <<teal>>std::vector<float><</teal>> xs{<<blue>>0.5f<</blue>>, -<<blue>>1.0f<</blue>>};
      <<teal>>float<</teal>> b = <<blue>>0.25f<</blue>>;
      <<teal>>std::transform<</teal>>(xs.<<purple>>begin<</purple>>(), xs.<<purple>>end<</purple>>(), xs.<<purple>>begin<</purple>>(),
                     [b](<<teal>>float<</teal>> x) { <<amber>>return<</amber>> x + b; });
      <<dim>>// xs is 0.75, -0.75<</dim>>

  <<dim>>Without the b in the brackets the compiler refuses the lambda.<</dim>>

# EXAMPLE 6

  A capture with an & works on the box itself.

      <<teal>>std::vector<int><</teal>> kms{<<blue>>12<</blue>>, <<blue>>7<</blue>>, <<blue>>30<</blue>>};
      <<teal>>int<</teal>> total = <<blue>>0<</blue>>;
      <<teal>>std::for_each<</teal>>(kms.<<purple>>begin<</purple>>(), kms.<<purple>>end<</purple>>(), [&total](<<teal>>int<</teal>> km) { total += km; });
      <<dim>>// total is 49<</dim>>

  <<dim>>With [total] the lambda would hold a copy, and it may not change its<</dim>>
  <<dim>>copy, unless you write mutable behind the round brackets.<</dim>>

# EXAMPLE 7

  A look at the next tier: a size that the compiler has to know.

      <<amber>>constexpr<</amber>> <<teal>>std::size_t<</teal>> lanes = <<blue>>4<</blue>>;
      <<teal>>std::array<int, lanes><</teal>> row{};
      <<teal>>std::cout<</teal>> << row.<<purple>>size<</purple>>() << <<green>>'\n'<</green>>;
      <<dim>>// 4<</dim>>

  <<dim>>The length of a std::array is part of its type. So it cannot come from<</dim>>
  <<dim>>a box that is filled later.<</dim>>
