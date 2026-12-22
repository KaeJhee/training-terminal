# C++ · TIER 3 CONCEPTS (INTERMEDIATE)

  In this tier you make types of your own. You decide what they hold,
  what they can do, and what + or << means for them. Read the section
  that your question needs.

  Some tasks show only the inside of a type. "For the inside of the
  struct, define ..." means: the struct is there already. Write only the
  function that goes into it.

# STRUCT: YOUR OWN TYPE

  A <<amber>>struct<</amber>> is a type of your own. It keeps several values together under
  one name. Think of an empty form with a line for each value.

      <<amber>>struct<</amber>> <<teal>>Tank<</teal>> {
          <<teal>>float<</teal>> litres = <<blue>>40.0f<</blue>>;
          <<teal>>int<</teal>> bay = <<blue>>1<</blue>>;
      };

  The values inside are called <<bold>>members<</bold>>. Each one has a type and a name.
  The value behind the <<amber>>=<</amber>> is its <<bold>>default<</bold>>: the member gets it when nobody
  says otherwise. A task may call this a default member initializer.
  Without the <<amber>>=<</amber>>, as in <<amber>>int bay;<</amber>>, a member has no default. Note the
  semicolon behind the last <<amber>>}<</amber>>.

  The struct is only the form. Now fill in two of them. One filled form
  is called an <<bold>>object<</bold>>.

      <<teal>>Tank<</teal>> first;
      <<teal>>Tank<</teal>> second{<<blue>>25.5f<</blue>>, <<blue>>3<</blue>>};
      <<teal>>std::cout<</teal>> << first.litres;    <<dim>>// 40<</dim>>
      <<teal>>std::cout<</teal>> << second.bay;      <<dim>>// 3<</dim>>

  With no values, the members keep their defaults. Curly brackets fill
  the members in order, from top to bottom. The dot reaches a member of
  the object in front of it.

  Members of the same type may share a line: <<amber>>float x, y;<</amber>>.

# FUNCTIONS INSIDE A STRUCT

  A struct can also hold functions. Such a function is called a
  <<bold>>member function<</bold>>. It uses the members by their names, with no dot.

      <<amber>>struct<</amber>> <<teal>>Tank<</teal>> {
          <<teal>>float<</teal>> litres = <<blue>>40.0f<</blue>>;
          <<teal>>float<</teal>> <<purple>>price<</purple>>(<<teal>>float<</teal>> per_litre) <<amber>>const<</amber>> {
              <<amber>>return<</amber>> litres * per_litre;
          }
      };
      <<teal>>Tank<</teal>> t;
      <<teal>>std::cout<</teal>> << t.<<purple>>price<</purple>>(<<blue>>2.0f<</blue>>);   <<dim>>// 80<</dim>>

  In <<amber>>t.price(2.0f)<</amber>>, litres means the litres of t. For another tank it
  would be the litres of that one.

  The <<amber>>const<</amber>> behind the round brackets is a promise: this function
  changes nothing in the object. Write it on every member function that
  only reads. An object that is <<amber>>const<</amber>> lets you call only functions with
  that promise.

# CLASS

  A <<amber>>class<</amber>> makes a type too. The difference to a <<amber>>struct<</amber>> is who may use
  the members. In a struct everybody may. In a class nobody outside may,
  until you say so.

      <<amber>>class<</amber>> <<teal>>Safe<</teal>> {
      <<amber>>public<</amber>>:
          <<teal>>int<</teal>> <<purple>>money<</purple>>() <<amber>>const<</amber>> { <<amber>>return<</amber>> coins; }
      <<amber>>private<</amber>>:
          <<teal>>int<</teal>> coins = <<blue>>100<</blue>>;
      };
      <<teal>>Safe<</teal>> s;
      <<teal>>std::cout<</teal>> << s.<<purple>>money<</purple>>();       <<dim>>// 100<</dim>>
      <<teal>>int<</teal>> c = s.coins;    <<dim>>// refused: private<</dim>>

  <<amber>>public:<</amber>> opens the members below it for everybody. <<amber>>private:<</amber>> keeps the
  members below it for the functions of the class itself. A colon stands
  behind each of the two words. A part of a class that begins so is
  called its public or its private section.

# CONSTRUCTORS

  A <<bold>>constructor<</bold>> is a function that builds an object. It has the name of
  the class. No type stands in front of it, not even <<teal>>void<</teal>>.

      <<amber>>class<</amber>> <<teal>>Meter<</teal>> {
      <<amber>>public<</amber>>:
          <<teal>>Meter<</teal>>(<<teal>>int<</teal>> km) : km_(km) {}
          <<teal>>int<</teal>> <<purple>>read<</purple>>() <<amber>>const<</amber>> { <<amber>>return<</amber>> km_; }
      <<amber>>private<</amber>>:
          <<teal>>int<</teal>> km_;
      };
      <<teal>>Meter<</teal>> m(<<blue>>120<</blue>>);
      <<teal>>std::cout<</teal>> << m.<<purple>>read<</purple>>();        <<dim>>// 120<</dim>>

      Meter(int km)   the name, and what goes in
      : km_(km)       the member km_ starts as km
      { }             the body: nothing more to do

  The part behind the colon is the <<bold>>member initializer list<</bold>>. It says
  which first value each member gets. The curly brackets behind it hold
  the steps, and they are called the body. Here the body is empty, but
  it has to be there.

  C++ also lets you write <<amber>>km_ = km;<</amber>> in the body. Then the member is made
  first and filled later. The tasks here want the list.

  The <<amber>>_<</amber>> at the end of a name has no effect. Many programmers mark
  private members with it.

  You may meet the word <<amber>>explicit<</amber>> in front of a constructor. It stops the
  compiler from turning an <<teal>>int<</teal>> into a Meter unasked.

# DESTRUCTORS

  An object lives until the <<amber>>}<</amber>> of the block that it was made in. Then C++
  calls its <<bold>>destructor<</bold>>, all by itself. Its name is a wave, <<amber>>~<</amber>>, and the
  name of the type. Nothing goes in, and no type stands in front.

      <<amber>>struct<</amber>> <<teal>>Door<</teal>> {
          ~<<teal>>Door<</teal>>() { <<teal>>std::cout<</teal>> << <<green>>"shut\n"<</green>>; }
      };
      {
          <<teal>>Door<</teal>> d;
          <<teal>>std::cout<</teal>> << <<green>>"inside\n"<</green>>;
      }
      <<dim>>// inside<</dim>>
      <<dim>>// shut<</dim>>

  Nobody calls it in this code, and it still runs. That makes it the
  right place for cleaning up. You cannot forget it.

# A TABLE IN ONE ROW

  The memory of a computer is one long row. A table with rows and
  columns is put there one row after the other. This order is called
  <<bold>>row-major<</bold>>.

      2 rows, 3 columns     index in memory

        a b c                 0 1 2
        d e f                 3 4 5

  Where is the element in row r and column c? Go past r full rows, and
  then c steps further. A full row has as many elements as there are
  columns. So the index is <<amber>>r * cols + c<</amber>>.

  Take f, in row 1 and column 2: 1 * 3 + 2 is 5. All counting starts at
  0.

  A function can give back a reference. Then the caller gets the element
  itself, not a copy, and may change it.

      <<amber>>struct<</amber>> <<teal>>Shelf<</teal>> {
          <<teal>>std::vector<int><</teal>> slots = {<<blue>>0<</blue>>, <<blue>>0<</blue>>};
          <<teal>>int<</teal>>& <<purple>>slot<</purple>>(<<teal>>int<</teal>> i) { <<amber>>return<</amber>> slots[i]; }
      };
      <<teal>>Shelf<</teal>> shelf;
      shelf.<<purple>>slot<</purple>>(<<blue>>1<</blue>>) = <<blue>>8<</blue>>;
      <<dim>>// shelf.slots is 0, 8<</dim>>

  The <<amber>>&<</amber>> stands behind the type that comes out. With a plain <<teal>>int<</teal>> you
  would get a copy, and the compiler would refuse the line with the 8.

# OPERATORS FOR YOUR OWN TYPES

  C++ knows what 2 + 3 is. It does not know what a minus between two
  sizes means, until you tell it. You write a function with the name
  <<amber>>operator<</amber>> and the sign behind it.

      <<amber>>struct<</amber>> <<teal>>Size<</teal>> { <<teal>>int<</teal>> w, h; };
      <<teal>>Size<</teal>> <<amber>>operator<</amber>>-(<<amber>>const<</amber>> <<teal>>Size<</teal>>& a, <<amber>>const<</amber>> <<teal>>Size<</teal>>& b) {
          <<amber>>return<</amber>> {a.w - b.w, a.h - b.h};
      }
      <<teal>>Size<</teal>> rest = <<teal>>Size<</teal>>{<<blue>>5<</blue>>, <<blue>>4<</blue>>} - <<teal>>Size<</teal>>{<<blue>>2<</blue>>, <<blue>>1<</blue>>};
      <<teal>>std::cout<</teal>> << rest.w << <<green>>' '<</green>> << rest.h;
      <<dim>>// 3 3<</dim>>

  What stands on the left of the sign goes in as a, and what stands on
  the right as b. <<amber>>const Size&<</amber>> reads the two without a copy. The type in
  front says that a new Size comes out.

  <<amber>>return {..., ...};<</amber>> builds that Size from a list of its members, in
  order. C++ knows the type already, because it stands in front of the
  function.

  This function stands outside of the struct. So it is called a
  <<bold>>non-member<</bold>> function.

# PRINTING YOUR OWN TYPES

  <<teal>>std::cout<</teal>> cannot print a Size until you tell it how. The sign is <<,
  so the function is called operator<<.

      <<amber>>struct<</amber>> <<teal>>Size<</teal>> { <<teal>>int<</teal>> w, h; };
      <<teal>>std::ostream<</teal>>& <<amber>>operator<</amber>><<(<<teal>>std::ostream<</teal>>& out, <<amber>>const<</amber>> <<teal>>Size<</teal>>& s) {
          <<amber>>return<</amber>> out << s.w << <<green>>'x'<</green>> << s.h;
      }
      <<teal>>std::cout<</teal>> << <<teal>>Size<</teal>>{<<blue>>3<</blue>>, <<blue>>4<</blue>>} << <<green>>'\n'<</green>>;
      <<dim>>// 3x4<</dim>>

  <<teal>>std::ostream<</teal>> is the type of <<teal>>std::cout<</teal>>. The screen is one place where
  output can go, and a file is another. Such a place is called a <<bold>>stream<</bold>>.

  The stream stands on the left of the sign, so it goes in first. It
  goes in by reference, and the same stream comes out again. That is why
  another << can follow.

# THE OBJECT ITSELF

  <<amber>>x += 2<</amber>> changes x. You can give your own type such a sign. This
  function stands inside the struct, because it changes the object. So
  only the right side of the sign goes in.

      <<amber>>struct<</amber>> <<teal>>Size<</teal>> {
          <<teal>>int<</teal>> w, h;
          <<teal>>Size<</teal>>& <<amber>>operator<</amber>>+=(<<teal>>int<</teal>> n) {
              w += n;
              h += n;
              <<amber>>return<</amber>> *<<amber>>this<</amber>>;
          }
      };
      <<teal>>Size<</teal>> s{<<blue>>3<</blue>>, <<blue>>4<</blue>>};
      s += <<blue>>2<</blue>>;
      <<teal>>std::cout<</teal>> << s.w << <<green>>' '<</green>> << s.h;
      <<dim>>// 5 6<</dim>>

  <<amber>>this<</amber>> is a pointer to the object that the function works on. The star
  goes to it. So <<amber>>*this<</amber>> is the object itself. <<amber>>Size&<</amber>> as the type in front
  hands it back without a copy.

  Behind the word <<amber>>operator<</amber>> you write the whole sign: <<amber>>operator+=<</amber>>,
  <<amber>>operator-=<</amber>> and so on.

# LAMBDAS

  A <<bold>>lambda<</bold>> is a small function without a name. You write it at the place
  where you need it. You can also keep it in a box.

      <<amber>>auto<</amber>> twice = [](<<teal>>float<</teal>> x) { <<amber>>return<</amber>> x + x; };
      <<teal>>std::cout<</teal>> << twice(<<blue>>1.5f<</blue>>);     <<dim>>// 3<</dim>>

      [ ]        nothing to take along
      (float x)  what goes in
      { }        the steps

  Only the compiler knows the type of a lambda. So the type of the box
  is <<amber>>auto<</amber>>. You do not have to say what comes out. The compiler finds
  that from the <<amber>>return<</amber>> too. The semicolon ends the statement that fills
  the box.

  You call it like any function. "A lambda named twice" means a box with
  that name.

  Two ready-made functions are useful here. <<amber>>std::max(a, b)<</amber>> gives the
  larger of two values, and <<amber>>std::min(a, b)<</amber>> the smaller one. Both values
  must have the same type. So compare a <<teal>>float<</teal>> with 0.0f, not with 0.

      <<teal>>float<</teal>> level = <<blue>>2.5f<</blue>>;
      <<teal>>std::cout<</teal>> << <<teal>>std::max<</teal>>(<<blue>>1.0f<</blue>>, level);  <<dim>>// 2.5<</dim>>
      <<teal>>float<</teal>> no = <<teal>>std::max<</teal>>(<<blue>>1<</blue>>, level); <<dim>>// refused<</dim>>

  NEXT TIER: one recipe for many types, things that live longer than
  their block, and two parts of a program at the same time.

---

# EXAMPLE 1

  A struct with two whole numbers, filled in order.

      <<amber>>struct<</amber>> <<teal>>Size<</teal>> { <<teal>>int<</teal>> w, h; };
      <<teal>>Size<</teal>> panel{<<blue>>3<</blue>>, <<blue>>4<</blue>>};
      <<teal>>int<</teal>> cells = panel.w * panel.h;   <<dim>>// 12<</dim>>

  <<dim>>No constructor is needed. The curly brackets fill the members from<</dim>>
  <<dim>>left to right.<</dim>>

# EXAMPLE 2

  A class that builds two members in its list.

      <<amber>>class<</amber>> Timer {
      <<amber>>public<</amber>>:
          <<amber>>explicit<</amber>> <<purple>>Timer<</purple>>(<<teal>>int<</teal>> limit) : limit_(limit), used_(<<blue>>0<</blue>>) {}
          <<teal>>int<</teal>> <<purple>>left<</purple>>() <<amber>>const<</amber>> { <<amber>>return<</amber>> limit_ - used_; }
      <<amber>>private<</amber>>:
          <<teal>>int<</teal>> limit_;
          <<teal>>int<</teal>> used_;
      };
      <<amber>>const<</amber>> Timer t(<<blue>>30<</blue>>);
      <<teal>>std::cout<</teal>> << t.<<purple>>left<</purple>>() << <<green>>'\n'<</green>>;
      <<dim>>// 30<</dim>>

  <<dim>>t is const. The call works because left() promises to change nothing.<</dim>>

# EXAMPLE 3

  Two objects in one block, and the order in which they go.

      <<amber>>struct<</amber>> <<teal>>Lamp<</teal>> {
          <<teal>>int<</teal>> bay;
          ~<<teal>>Lamp<</teal>>() { <<teal>>std::cout<</teal>> << <<green>>"lamp "<</green>> << bay << <<green>>" off\n"<</green>>; }
      };
      {
          <<teal>>Lamp<</teal>> first{<<blue>>1<</blue>>};
          <<teal>>Lamp<</teal>> second{<<blue>>2<</blue>>};
      }
      <<dim>>// lamp 2 off<</dim>>
      <<dim>>// lamp 1 off<</dim>>

  <<dim>>The one that was made last goes first.<</dim>>

# EXAMPLE 4

  A sign that asks a question about two objects.

      <<amber>>struct<</amber>> <<teal>>Cell<</teal>> { <<teal>>int<</teal>> row, col; };
      <<teal>>bool<</teal>> <<amber>>operator<</amber>>==(<<amber>>const<</amber>> <<teal>>Cell<</teal>>& p, <<amber>>const<</amber>> <<teal>>Cell<</teal>>& q) {
          <<amber>>return<</amber>> p.row == q.row && p.col == q.col;
      }
      <<teal>>bool<</teal>> same = <<teal>>Cell<</teal>>{<<blue>>1<</blue>>, <<blue>>2<</blue>>} == <<teal>>Cell<</teal>>{<<blue>>1<</blue>>, <<blue>>2<</blue>>};   <<dim>>// true<</dim>>

  <<dim>>&& means "and": both questions have to be answered with yes.<</dim>>

# EXAMPLE 5

  A 2 x 3 table in one row, read by row and column.

      <<teal>>std::vector<int><</teal>> stock{<<blue>>4<</blue>>, <<blue>>0<</blue>>, <<blue>>7<</blue>>, <<blue>>1<</blue>>, <<blue>>9<</blue>>, <<blue>>2<</blue>>};
      <<teal>>int<</teal>> cols = <<blue>>3<</blue>>;
      <<amber>>for<</amber>> (<<teal>>int<</teal>> r = <<blue>>0<</blue>>; r < <<blue>>2<</blue>>; ++r) {
          <<amber>>for<</amber>> (<<teal>>int<</teal>> c = <<blue>>0<</blue>>; c < cols; ++c) {
              <<teal>>std::cout<</teal>> << stock[r * cols + c] << <<green>>' '<</green>>;
          }
          <<teal>>std::cout<</teal>> << <<green>>'\n'<</green>>;
      }
      <<dim>>// 4 0 7<</dim>>
      <<dim>>// 1 9 2<</dim>>

  <<dim>>A loop inside a loop: for each r, the inner loop runs through all<</dim>>
  <<dim>>columns.<</dim>>

# EXAMPLE 6

  Add the numbers of one row to another, element by element.

      <<amber>>struct<</amber>> Tally {
          <<teal>>std::vector<int><</teal>> n;
          Tally& <<amber>>operator<</amber>>+=(<<amber>>const<</amber>> Tally& o) {
              <<amber>>for<</amber>> (<<teal>>std::size_t<</teal>> i = <<blue>>0<</blue>>; i < n.<<purple>>size<</purple>>(); ++i) {
                  n[i] += o.n[i];
              }
              <<amber>>return<</amber>> *<<amber>>this<</amber>>;
          }
      };
      Tally week{{<<blue>>3<</blue>>, <<blue>>1<</blue>>}};
      week += Tally{{<<blue>>2<</blue>>, <<blue>>2<</blue>>}};
      <<dim>>// week.n is 5, 3<</dim>>

  <<dim>>A loop with an index, because it walks through two rows at the same<</dim>>
  <<dim>>time.<</dim>>

# EXAMPLE 7

  Hand a lambda to a ready-made loop. std::count_if counts the elements
  for which the answer is true.

      <<teal>>std::vector<int><</teal>> kms{<<blue>>120<</blue>>, <<blue>>40<</blue>>, <<blue>>310<</blue>>};
      <<amber>>auto<</amber>> is_far = [](<<teal>>int<</teal>> km) { <<amber>>return<</amber>> km > <<blue>>100<</blue>>; };
      <<amber>>auto<</amber>> far_trips = <<teal>>std::count_if<</teal>>(kms.<<purple>>begin<</purple>>(), kms.<<purple>>end<</purple>>(), is_far);  <<dim>>// 2<</dim>>

  <<dim>>The lambda is called once for each element.<</dim>>

# EXAMPLE 8

  A look at the next tier: a second struct, only because one type is
  different.

      <<amber>>struct<</amber>> <<teal>>Slot<</teal>> { <<teal>>int<</teal>> value; };
      <<amber>>struct<</amber>> SlotF { <<teal>>float<</teal>> value; };
      SlotF s{<<blue>>2.5f<</blue>>};
      <<teal>>std::cout<</teal>> << s.value << <<green>>'\n'<</green>>;
      <<dim>>// 2.5<</dim>>

  <<dim>>That does not scale to ten types. The next tier writes such a struct<</dim>>
  <<dim>>once, as a template.<</dim>>
