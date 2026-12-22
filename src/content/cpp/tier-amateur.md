# C++ · TIER 2 CONCEPTS (AMATEUR)

  So far a box held one value. Now you meet whole rows of values, and
  text of your own. Then a function learns to work on your own box. Read
  the section that your question needs.

  Some tasks speak of a <<bold>>model<</bold>>. That is a program that has learned from
  examples. The learning is called <<bold>>training<</bold>>. What it has learned is kept
  in numbers, the <<bold>>weights<</bold>>. A <<bold>>loss<</bold>> is a number that says how wrong the
  model was. Smaller is better.

# A ROW OF VALUES: STD::VECTOR

  A <<teal>>std::vector<</teal>> is one box with a whole row of values in it. The values
  are called its <<bold>>elements<</bold>>. All of them have the same type, and that type
  stands between < and >. Read <<teal>>std::vector<int><</teal>> as "a vector of int".

      <<teal>>std::vector<int><</teal>> lifts = {<<blue>>4<</blue>>, <<blue>>9<</blue>>};
      <<dim>>// lifts is 4, 9<</dim>>

  The curly brackets list the elements, with a comma between them. Such
  a list is called an initializer list. You may leave out the <<amber>>=<</amber>> in front
  of it. With no list at all, as in <<amber>>std::vector<int> jobs;<</amber>>, the row
  starts empty.

  To reach one element, write its position in square brackets. The
  position is called the <<bold>>index<</bold>>, and several of them are indices. They
  count from 0, so the first element has index 0.

      <<teal>>std::cout<</teal>> << lifts[<<blue>>0<</blue>>];    <<dim>>// 4<</dim>>
      lifts[<<blue>>1<</blue>>] = <<blue>>7<</blue>>;
      <<dim>>// lifts is 4, 7<</dim>>

  C++ does not check the index. Here <<amber>>lifts[2]<</amber>> is past the end, and
  nobody warns you. The program may then do anything.

  Round brackets mean something else. First comes how many elements you
  want, then the value that each of them gets.

      <<teal>>std::vector<int><</teal>> tanks(<<blue>>3<</blue>>, <<blue>>9<</blue>>);
      <<dim>>// tanks is 9, 9, 9<</dim>>
      <<teal>>std::vector<float><</teal>> temps(<<blue>>2<</blue>>, <<blue>>1.5f<</blue>>);
      <<dim>>// temps is 1.5, 1.5<</dim>>

  So {3, 9} is a row of two elements, and (3, 9) is a row of three. The
  number of elements may also stand in a box: <<amber>>temps(count, 1.5f)<</amber>>.

  The <<amber>>std::<</amber>> in front says: this name belongs to the family std, the
  standard toolbox. Such a family of names is called a <<bold>>namespace<</bold>>.

# THE DOT

  A vector comes with functions of its own. You reach them with a dot.
  The dot means: this function belongs to the value in front of it.

      <<teal>>std::vector<int><</teal>> jobs = {<<blue>>3<</blue>>, <<blue>>8<</blue>>};
      jobs.<<purple>>push_back<</purple>>(<<blue>>5<</blue>>);
      <<dim>>// jobs is 3, 8, 5<</dim>>

  <<purple>>push_back<</purple>> adds one element at the end. The value goes into the round
  brackets. The row grows by itself.

  <<purple>>size<</purple>> tells how many elements there are. Nothing goes in, but the round
  brackets stay.

      <<teal>>std::size_t<</teal>> waiting = jobs.<<purple>>size<</purple>>();
      <<dim>>// waiting is 3<</dim>>

  The answer has the type <<teal>>std::size_t<</teal>>. That is the type for sizes, a
  whole number that is never below 0. It is not the same type as <<teal>>int<</teal>>.

# TEXT: STD::STRING

  A text in quote marks never changes. A <<teal>>std::string<</teal>> is text of your
  own. It lives in your box, and you can join it with other text.

      <<teal>>std::string<</teal>> car = <<green>>"Volvo"<</green>>;
      <<teal>>std::string<</teal>> id = <<green>>"V70"<</green>>;
      <<teal>>std::string<</teal>> tag = car + <<green>>"/"<</green>> + id;
      <<dim>>// tag is Volvo/V70<</dim>>

  <<amber>>+<</amber>> joins two texts and puts nothing between them. If you want a space,
  add one: " ". One side of a <<amber>>+<</amber>> has to be a <<teal>>std::string<</teal>>. Two texts in
  quote marks do not join.

      <<teal>>std::string<</teal>> no = <<green>>"V"<</green>> + <<green>>"70"<</green>>; <<dim>>// refused<</dim>>

  A string has functions too. <<purple>>find<</purple>> looks for a character and gives the
  index of the first one. It counts from 0.

      <<teal>>std::string<</teal>> plate = <<green>>"AB-12"<</green>>;
      <<teal>>std::size_t<</teal>> dash = plate.<<purple>>find<</purple>>(<<green>>'-'<</green>>);
      <<dim>>// dash is 2<</dim>>

  When the character is not there, you get the special value
  <<amber>>std::string::npos<</amber>>. It means: not found.

  A row can hold texts too. Its type is <<teal>>std::vector<std::string><</teal>>, a
  vector of <<teal>>std::string<</teal>>.

# A SECOND NAME FOR A BOX

  An <<amber>>&<</amber>> behind a type makes a <<bold>>reference<</bold>>. That is a second name for a box
  that exists already.

      <<teal>>int<</teal>> fuel = <<blue>>20<</blue>>;
      <<teal>>int<</teal>>& tank = fuel;
      tank = <<blue>>35<</blue>>;
      <<dim>>// fuel is 35<</dim>>

  There is one box here, and it has two names. When a task gives you
  <<amber>>std::vector<int>& tools<</amber>>, use tools like any other vector.

  References are made for functions. A function gets a copy of what you
  hand over. With an <<amber>>&<</amber>> it gets your own box, and it can change it. A
  task calls that "by reference".

      <<teal>>void<</teal>> <<purple>>refill<</purple>>(<<teal>>int<</teal>>& level) {
          level = <<blue>>50<</blue>>;
      }
      refill(fuel);
      <<dim>>// fuel is 50<</dim>>

  Put <<amber>>const<</amber>> in front, and the function may read your box but not change
  it.

      <<teal>>void<</teal>> <<purple>>show<</purple>>(<<amber>>const<</amber>> <<teal>>std::string<</teal>>& s) {
          <<teal>>std::cout<</teal>> << s << <<green>>'\n'<</green>>;
      }
      show(<<green>>"open"<</green>>);
      <<dim>>// open<</dim>>

  Why not take a copy? Because copying a long text or a long row takes
  time. <<amber>>const<</amber>> with <<amber>>&<</amber>> reads the original.

# LOOPS OVER A ROW

  A second kind of <<amber>>for<</amber>> loop goes through a row by itself, from the first
  element to the last. It is called a <<bold>>range-based for loop<</bold>>.

      <<teal>>std::vector<int><</teal>> kms = {<<blue>>12<</blue>>, <<blue>>7<</blue>>};
      <<amber>>for<</amber>> (<<teal>>int<</teal>> km : kms) {
          <<teal>>std::cout<</teal>> << km << <<green>>'\n'<</green>>;
      }
      <<dim>>// 12<</dim>>
      <<dim>>// 7<</dim>>

  Read the colon as "in". In each round, km holds the next element. The
  name is yours to choose, but a task may ask for a certain one.

  Here km is a copy. If you change it, the row stays as it was. With an
  <<amber>>&<</amber>>, km is a second name for the element itself.

      <<amber>>for<</amber>> (<<teal>>int<</teal>>& km : kms) {
          km *= <<blue>>2<</blue>>;
      }
      <<dim>>// kms is 24, 14<</dim>>

  Instead of a type you may write <<amber>>auto<</amber>>. Then the compiler finds the type
  by itself. In a loop it looks at the elements. In front of a name it
  looks at the first value.

      <<amber>>auto<</amber>> rounds = kms.<<purple>>size<</purple>>();
      <<dim>>// rounds is 2<</dim>>

      auto km         a copy
      auto& km        the element itself
      const auto& km  itself, read only

  For numbers a copy is fine. For long texts, take the last form: it
  copies nothing.

# ADDING UP A ROW

  <<teal>>std::accumulate<</teal>> is a loop that somebody has written for you. It adds
  up a row.

      <<teal>>std::vector<int><</teal>> hours = {<<blue>>3<</blue>>, <<blue>>4<</blue>>, <<blue>>2<</blue>>};
      <<teal>>int<</teal>> week = <<teal>>std::accumulate<</teal>>(
          hours.<<purple>>begin<</purple>>(), hours.<<purple>>end<</purple>>(), <<blue>>0<</blue>>);
      <<dim>>// week is 9<</dim>>

  Three things go in: where to begin, where to end, and the first value
  of the total.

  <<amber>>begin()<</amber>> marks the first element. <<amber>>end()<</amber>> marks the place behind the last
  one. So the last element still counts, and <<amber>>end()<</amber>> itself is no element.
  Such a mark is called an <<bold>>iterator<</bold>>. The piece between two marks is
  called a range.

  The first value also sets the type of the total. 0 is an <<teal>>int<</teal>>. For a
  row of <<teal>>float<</teal>>, start from 0.0f. If you start from 0, the part after the
  point is thrown away at every step.

# BUILT-IN ARRAYS

  C++ also has an older kind of row. It needs no <<amber>>std::<</amber>>, because it is
  part of the language itself.

      <<teal>>int<</teal>> gears[<<blue>>3<</blue>>] = {<<blue>>5<</blue>>, <<blue>>6<</blue>>, <<blue>>7<</blue>>};
      <<teal>>float<</teal>> temps[<<blue>>4<</blue>>];

  The number of elements stands in square brackets behind the name.
  <<amber>>float temps[4]<</amber>> is a row of four floats. The four have no first value
  yet, so fill them before you read them.

  You read and change an element with its index, as in a vector. But
  this row cannot grow, and it has no functions behind a dot.

      <<teal>>std::cout<</teal>> << gears[<<blue>>0<</blue>>];    <<dim>>// 5<</dim>>

# POINTERS

  Every box has a place in the memory of the computer. The number of
  that place is called its <<bold>>address<</bold>>. An <<amber>>&<</amber>> in front of a name gives the
  address.

  A <<bold>>pointer<</bold>> is a box that holds an address. Think of a card with a shelf
  number on it. The card is not the thing. It tells you where the thing
  is.

      <<teal>>int<</teal>> fuel = <<blue>>20<</blue>>;
      <<teal>>int<</teal>>* p = &fuel;

  <<amber>>int*<</amber>> is the type: a pointer to an <<teal>>int<</teal>>. A star in front of the pointer
  means: go to that place.

      <<teal>>std::cout<</teal>> << *p;          <<dim>>// 20<</dim>>
      *p = <<blue>>35<</blue>>;
      <<dim>>// fuel is 35<</dim>>

  Both signs have two jobs. It depends on where they stand.

      int& r   behind a type: a reference
      &fuel    before a name: its address
      int* p   behind a type: a pointer
      *p       before it: go to the place

  A pointer can also hold the place of the first element of a row. The
  name of a built-in array gives you that place. Then <<amber>>p[i]<</amber>> is the
  element with index i, as if p were the row itself.

      <<teal>>int<</teal>> gears[<<blue>>3<</blue>>] = {<<blue>>5<</blue>>, <<blue>>6<</blue>>, <<blue>>7<</blue>>};
      <<teal>>int<</teal>>* g = gears;
      <<teal>>std::cout<</teal>> << g[<<blue>>2<</blue>>];        <<dim>>// 7<</dim>>
      <<teal>>std::cout<</teal>> << *(g + <<blue>>2<</blue>>);    <<dim>>// 7<</dim>>

  <<amber>>g + 2<</amber>> is the place two elements further on. So <<amber>>*(g + 2)<</amber>> and <<amber>>g[2]<</amber>> are
  the same element.

  A pointer does not know how long the row is. That is why a function
  that takes a pointer takes the length too. A <<amber>>const float*<</amber>> lets you
  read the floats, but not change them. A pointer that points nowhere
  has the value <<amber>>nullptr<</amber>>. Never follow that one.

  NEXT TIER: types of your own. A <<amber>>struct<</amber>> or a <<amber>>class<</amber>> keeps values
  together, with functions that work on them.

---

# EXAMPLE 1

  A row of lap times, one more, and how many there are.

      <<teal>>std::vector<int><</teal>> lap_times{<<blue>>62<</blue>>, <<blue>>58<</blue>>, <<blue>>60<</blue>>};
      lap_times.<<purple>>push_back<</purple>>(<<blue>>57<</blue>>);
      <<teal>>std::cout<</teal>> << lap_times.<<purple>>size<</purple>>() << <<green>>'\n'<</green>>;
      <<dim>>// 4<</dim>>

  <<dim>>With round brackets, lap_times(62, 58) would be 62 times the value 58.<</dim>>

# EXAMPLE 2

  Join a make and a model with a dash.

      <<teal>>std::string<</teal>> make = <<green>>"Volvo"<</green>>;
      <<teal>>std::string<</teal>> model = <<green>>"V70"<</green>>;
      <<teal>>std::string<</teal>> car = make + <<green>>"-"<</green>> + model;   <<dim>>// Volvo-V70<</dim>>

  <<dim>>+ works from left to right. make + "-" is a std::string already, so<</dim>>
  <<dim>>the next + joins too.<</dim>>

# EXAMPLE 3

  Double every price in place.

      <<teal>>std::vector<double><</teal>> prices{<<blue>>9.5<</blue>>, <<blue>>4.0<</blue>>};
      <<amber>>for<</amber>> (<<amber>>auto<</amber>>& p : prices) {
          p *= <<blue>>2<</blue>>;
      }
      <<dim>>// prices is 19, 8<</dim>>

  <<dim>>Without the & each p is a copy. Then the loop doubles the copies, and<</dim>>
  <<dim>>the row stays as it was.<</dim>>

# EXAMPLE 4

  A function that swaps two of your boxes.

      <<teal>>void<</teal>> <<purple>>swap_ends<</purple>>(<<teal>>int<</teal>>& first, <<teal>>int<</teal>>& last) {
          <<teal>>int<</teal>> held = first;
          first = last;
          last = held;
      }
      <<teal>>int<</teal>> left = <<blue>>1<</blue>>;
      <<teal>>int<</teal>> right = <<blue>>9<</blue>>;
      swap_ends(left, right);
      <<dim>>// left is 9<</dim>>

  <<dim>>held keeps the old value of first while last moves over. The toolbox<</dim>>
  <<dim>>has this function too: std::swap.<</dim>>

# EXAMPLE 5

  Why the first value of std::accumulate matters.

      <<teal>>std::vector<double><</teal>> fees{<<blue>>1.5<</blue>>, <<blue>>2.5<</blue>>};
      <<teal>>double<</teal>> good = <<teal>>std::accumulate<</teal>>(fees.<<purple>>begin<</purple>>(), fees.<<purple>>end<</purple>>(), <<blue>>0.0<</blue>>);  <<dim>>// 4<</dim>>
      <<teal>>double<</teal>> bad = <<teal>>std::accumulate<</teal>>(fees.<<purple>>begin<</purple>>(), fees.<<purple>>end<</purple>>(), <<blue>>0<</blue>>);     <<dim>>// 3<</dim>>

  <<dim>>From 0, the total is an int: 0 + 1.5 becomes 1, and 1 + 2.5 becomes 3.<</dim>>

# EXAMPLE 6

  Cut a text at the colon.

      <<teal>>std::string<</teal>> entry = <<green>>"bay:3"<</green>>;
      <<amber>>auto<</amber>> colon = entry.<<purple>>find<</purple>>(<<green>>':'<</green>>);           <<dim>>// 3<</dim>>
      <<teal>>std::string<</teal>> key = entry.<<purple>>substr<</purple>>(<<blue>>0<</blue>>, colon);
      <<teal>>std::cout<</teal>> << key << <<green>>'\n'<</green>>;
      <<dim>>// bay<</dim>>

  <<dim>>substr takes a start and a length. The colon has index 3, and there<</dim>>
  <<dim>>are 3 characters in front of it.<</dim>>

# EXAMPLE 7

  A look at the next tier: one name for several values.

      <<amber>>struct<</amber>> Garage {
          <<teal>>std::string<</teal>> name;
          <<teal>>std::vector<int><</teal>> lifts;
      };
      Garage g{<<green>>"Northside"<</green>>, {<<blue>>2<</blue>>, <<blue>>3<</blue>>}};
      <<teal>>std::cout<</teal>> << g.name << <<green>>' '<</green>> << g.lifts.<<purple>>size<</purple>>() << <<green>>'\n'<</green>>;
      <<dim>>// Northside 2<</dim>>

  <<dim>>The dot reaches the values inside. The Intermediate tier explains it<</dim>>
  <<dim>>piece by piece.<</dim>>
