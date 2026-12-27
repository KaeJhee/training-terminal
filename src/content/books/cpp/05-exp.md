## One recipe, many types {#exp.templates}

A cookie cutter does not care about the dough. Gingerbread, marzipan, the last of the pizza: press, and you get a star. The shape is fixed, and the dough is up to you.

Your functions are not like that yet. One that doubles an `int` is no use for a text, so you would write it again for each type. C++ has a cutter for this. It is called a [[template]].

```cpp item id=twice
template <typename T>
T twice(const T& x) {
    return x + x;
}
```

```cpp body id=three-doughs uses=twice
std::string yum = "yum";
std::cout << twice(4) << '\n';
std::cout << twice(1.25) << '\n';
std::cout << twice(yum) << '\n';
```

```output
8
2.5
yumyum
```

One recipe, three kinds of dough. Even the text came out well, because `+` joins two strings. The `T` is a blank where a type will go. Such a blank is called a [[type-parameter|type parameter]]. The first line announces it. In the function below that line, `T` can stand wherever a type can stand. You may also meet `class T` in the first line. It means the same.

Why `const T&`? You do not know what will come. It may be an `int`, or a text as long as this book. A const reference suits both, because it copies nothing.

```widget anatomy id=cutter
title: The head of a template
code:
  template <typename T>
  T twice(const T& x)
because: fragment
piece: template | the announcement | A recipe with a blank follows.
piece: <typename T> | the blank | T stands for a type.
piece: T | what comes back | The same type that goes in.
piece: twice | the name | You call it as usual.
piece: (const T& x) | what goes in | One value of that type, for reading only.
```

### Who fills in the blank?

You never said what `T` is. The compiler looked at the 4, saw an `int`, and filled that in. This is called [[argument-deduction|argument deduction]]. You can also say it yourself, between `<` and `>`, as in `twice<double>(4)`.

Then the compiler writes the real function, with `int` in place of every `T`. Such a finished function is an [[instantiation]]. All this happens before the program runs. A template that nobody calls bakes nothing.

```widget scene id=stamp
title: Two calls, two cookies
step: So far there is only a cutter, and nothing on the plate.
  tile template "T twice(const T& x)" new
step: A call with an int. The compiler fills it in and writes a function.
  expr {twice(4)}
  tile template "T twice(const T& x)" read
  tile "for int" "int twice(const int& x)" new
step: A double. There is no function for that yet, so it writes another.
  expr {twice(1.25)}
  tile template "T twice(const T& x)" read
  tile "for int" "int twice(const int& x)"
  tile "for double" "double twice(const double& x)" new
step: Another int. That one is there.
  expr {twice(9)}
  tile template "T twice(const T& x)"
  tile "for int" "int twice(const int& x)" read
  tile "for double" "double twice(const double& x)"
```

```widget predict id=two-halves
title: Which type goes in?
prompt: What does this print?
given:
  template <typename T>
  T half(const T& x) {
      return x / 2;
  }
code:
  std::cout << half(7) << ' ';
  std::cout << half(7.0);
option: 3.5 3.5
  why: The first T is an int, so there the half is lost.
option: 3 3.5 (x)
  why: Yes. 7 makes T an int, and 7.0 makes it a double.
option: 3 3
  why: 7.0 is a double, so that one keeps the .5.
```

### When the dough does not fit

Much of the standard library is made of templates. That is why one `std::sort` can sort numbers and texts alike. It also solves an old riddle. Remember `std::max(3, 4.5)`, which the compiler refused? `std::max` has one blank, and both values want to fill it. The 3 says `int`, the 4.5 says `double`. One blank cannot be both. Fill it in yourself, as in `std::max<double>(3, 4.5)`, and all is well.

The other slip is a type that cannot do what the recipe asks:

```cpp body id=no-plus uses=twice error="no match for 'operator+'"
struct Spoon { int cm = 14; };
Spoon s;
twice(s);
```

Nobody has taught a `Spoon` what `+` means. The message points into the template, which looks innocent. With g++, search for the words "required from here". On a Mac, where `g++` is usually another compiler called Clang, they are "requested here". Beside them stands the line of yours that started it all.

```widget cell id=three-times
title: Three of everything
task: Write a template named triple with one type parameter, T. It takes one value named x, and its one line returns x + x + x.
ctx: item
start: template <
key:
  template <typename T>
  T triple(const T& x) {
      return x + x + x;
  }
accept: template <class T> T triple(const T& x) { return x + x + x; }
accept: template <typename T> T triple(T x) { return x + x + x; }
accept: template <class T> T triple(T x) { return x + x + x; }
accept: template <typename T> T triple(const T x) { return x + x + x; }
accept: template <typename T> T triple(const T& x) { return x + (x + x); }
accept: template <typename T> T triple(const T& x) { return (x + x + x); }
accept: template <typename T> auto triple(const T& x) { return x + x + x; }
accept: template <typename T> T triple(const T& x) { T all = x + x + x; return all; }
accept: template <typename T> T triple(T x) { T all = x + x + x; return all; }
accept: template <typename T> T triple(const T& x) { T all = x; all += x; all += x; return all; }
accept: template <typename T> T triple(T x) { T all = x; all += x; all += x; return all; }
accept: template <typename T> T triple(const T& x) { T all = x + x; return all + x; }
accept: template <typename T> T triple(T x) { T all = x + x; return all + x; }
accept: template <typename T> T triple(const T& x) { T all = x + x; return x + all; }
accept: template <typename T> T triple(T x) { T all = x + x; return x + all; }
free: all
reject: int triple(const int& x) { return x + x + x; } => structure mismatch
reject: T triple(const T& x) { return x + x + x; } => structure mismatch
reject: template <typename T> T triple(const T& x) { return 3 * x; } => structure mismatch
reject: template <typename T> T triple(const T& x) { return x + x; } => structure mismatch
reject: template <typename T> T triple(const T& x) { T all = x + x; return all + all; } => structure mismatch
reject: template <typename T> T triple(const T& x) { return x + x + x } => missing `;`
reject: template <typename T> int triple(const T& x) { return x + x + x; } => structure mismatch
reject: template <typename T>; T triple(const T& x) { return x + x + x; } => structure mismatch
reject: template <T> T triple(const T& x) { return x + x + x; } => structure mismatch
reject: template <typename T> T triple(const T& x) { std::cout << x + x + x; } => no `return`
coach: ^\s*(?!template)\w => Announce the blank first: template <typename T>
coach: template\s*(<\s*>|<\s*T\b|[^<\s]) => Between < and > goes typename T.
coach: >\s*; => No ; behind the first line.
coach: (3\s*\*\s*x|x\s*\*\s*3) => A text has a + but no star. Stay with +.
coach: >\s*(int|double|void|float|std::string)\s+triple => What comes back is a T as well.
coach: <\s*(typename|class)\s+(?!T\b)\w|\(\s*(const\s+T|T\s+const|T)\s*&?\s*(?!x\b)\w+\s*\)\s*\{ => Use the names T and x.
coach: return\s*\{ => With a short, braces are refused.
coach: \bT\s+(?!triple\b)\w+\s*\( => Call it triple.
coach: \(\s*(const\s+)?(int|double|float|std::string)\b => Any type should fit in there, so write T.
coach: \{\s*std::cout => Do not print it. Return it.
coach: \{[^}]*$ => The { has no partner yet.
coach: \bx\s*\}\s*$ => The statement in the braces needs its own ; at the end.
miss: Fill this in: template <typename T>, then type name(value) { return the sum; }
hint: Look at twice.
says: Works for numbers, and for yumyumyum.
```

You can now write one function for many types. That is what <<qid:cpp_exp_01>> asks for.

```checkpoint
choose: When does the compiler write the real function?
  ( ) As soon as it reads the template | It has no type yet.
  (x) When a call needs it | Yes. The call says which type goes in.
  ( ) While the program runs | By then the compiler has long gone home.
choose: What is T in the call `twice(2.5f)`?
  ( ) int | The value has something behind the point.
  (x) float | Yes. The f says so.
  ( ) double | Look at the last letter of the number.
spot: A Fork has no + of its own. Which line does the compiler refuse?
  given:
    template <typename T>
    T twice(const T& x) {
        return x + x;
    }
    struct Fork { int teeth = 4; };
  code:
    Fork f;
    std::cout << twice(0.5);
    std::cout << twice(f.teeth);
    twice(f);
  answer: 4
  why: Here T is Fork, and x + x means nothing to a Fork.
  why 3: The number of teeth is an int.
```

## Containers for any type {#exp.class-templates}

You have used such a cutter for two chapters without knowing it. In `std::vector<int>`, the `int` fills a blank. So a type can have a blank too, and then it is a [[class-template|class template]]. People say so even when it starts with `struct`:

```cpp item id=jar
template <typename T>
struct Jar {
    T inside = T{};
    int refills = 0;
};
```

```cpp body id=two-jars uses=jar
Jar<int> coins;
Jar<std::string> note;
note.inside = "back at 2";
std::cout << coins.inside << ' '
          << note.inside;
```

```output
0 back at 2
```

Here you say yourself what goes in the blank, between `<` and `>`. The two jars have two different types, as different as ham and jam.

### Nothing, in any type

What does an empty jar hold? The template cannot say `0`, because its `T` may be a text. So it says `T{}`, a `T` made from empty braces. For an `int` that is 0, for a `double` 0.0, for a `bool` it is `false`, and for a string an empty text. A type of your own gets its defaults, so `Order{}` from the last chapter asks for 2 buns. The name for this is [[value-initialisation|value initialisation]]. It makes a fine start for adding things up.

```widget predict id=start-empty
prompt: What does this print?
given:
  template <typename T>
  T all(const std::vector<T>& v) {
      T so_far = T{};
      for (const T& x : v) {
          so_far += x;
      }
      return so_far;
  }
code:
  std::vector<double> kg(2, 1.5);
  std::cout << all(kg);
option: 2
  why: That is what a total of type int would make of it. Is T an int here?
option: 3 (x)
  why: Yes. T is double, so the total starts at 0.0 and keeps the halves.
option: 0
  why: T{} is only the start. The loop adds to it.
```

### Multiply in pairs

A first value is useful right away. Say there is a bill to work out: two cakes at 9 coins, three buns at 2, one tart at 4. You multiply in pairs and add it all up. [[inner-product|std::inner_product]] from `<numeric>` does both:

```cpp body id=party-bill
std::vector<int> many = {2, 3, 1};
std::vector<int> cost = {9, 2, 4};
std::cout << std::inner_product(
    many.begin(), many.end(),
    cost.begin(), 0);
```

```output
28
```

```widget scene id=pairs
title: Two rows, one bill
step: Both markers stand at the front. The total starts at 0.
  row many 2 3 1
  row cost 9 2 4
  tile total 0 new
step: 2 times 9 is 18.
  row many 2!read 3 1
  row cost 9!read 2 4
  tile total "0 + 18 = 18" write
step: 3 times 2 is 6. That makes 24.
  row many 2 3!read 1
  row cost 9 2!read 4
  tile total "18 + 6 = 24" write
step: 1 times 4 is 4. The first row is at its end, so the bill is done.
  row many 2 3 1!read
  row cost 9 2 4!read
  tile total "24 + 4 = 28" write
```

`std::inner_product` never asks where the second row ends, so make sure that it is long enough. The last value, here the 0, is the start of the total, and the total takes its type.

### A length in the type

An egg box for six holds six eggs. You may ask it nicely, but there will be no seventh. [[std-array|std::array]] is a row like that. You say its length once, and it never grows. Its header is `<array>`. The length stands between `<` and `>`, so it is a part of the type.

```cpp body id=wrong-box error="no match for 'operator='"
std::array<int, 2> small{5, 6};
std::array<int, 3> big{5, 6, 7};
small = big;
```

```widget scene id=fit follows=wrong-box
title: Two egg boxes, two types
step: A box for two. The 2 belongs to its type.
  line: 1
  expr std::array<int, {2}>
  row small 5 6
step: A box for three. To C++ that is another type, not a longer one of the same kind.
  line: 2
  expr std::array<int, {3}>
  row small 5 6
  row big 5 6 7
step: So this is refused, before a single egg can break.
  line: 3
  expr {small = big};
  row small 5 6
  row big 5 6 7
```

What if a function should take a box of any length? Then the blank is a number. It is called a [[non-type-parameter|non-type parameter]], which is a grim name for a number.

```cpp item id=any-box
template <std::size_t N>
void show(
    const std::array<int, N>& b) {
    std::cout << N << " eggs";
}
```

```cpp body id=show-a-box uses=any-box
std::array<int, 3> box{5, 6, 7};
show(box);
```

```output
3 eggs
```

The compiler reads `N` off the box you hand over. Because the length is part of the type, it must be known before the program runs. If you only learn it later, take a vector.

You can now read a type with a blank in it, and fill a row whose length is fixed. Try <<qid:cpp_exp_07>> and <<qid:cpp_exp_09>>.

```checkpoint
choose: What is `int{}`?
  (x) 0 | Yes. The zero of its type.
  ( ) Any number at all | That is an int box without a first value. These braces give it one.
  ( ) Nothing, it is an error | It is good C++. The braces are empty on purpose.
choose: Are `std::array<int, 3>` and `std::array<int, 4>` the same type?
  ( ) Yes, both hold ints | The elements match. The length counts too.
  (x) No | Right. The length is a part of the type.
  ( ) Only when they hold the same numbers | A type does not depend on what is inside.
predict: What does this print?
  code:
    std::vector<int> a = {5, 1};
    std::vector<int> b = {2, 10};
    std::cout << std::inner_product(
        a.begin(), a.end(),
        b.begin(), 0);
  answer: 20
  why: 5 times 2 is 10, and 1 times 10 is 10 more.
```

## Shelves you must hand back {#exp.heap}

So far, the tidying up took care of itself. A function ends, its tray leaves the pile, and the boxes on it are gone. The memory for this pile is called the [[stack]]. It is quick and neat, and it has one rule: at the closing brace, everything goes.

Sometimes a thing has to stay longer. Then you rent a place in the big storage hall across the road, the [[heap]]. It is yours until you hand it back.

```cpp body id=rent-one
int* p = new int(24);
std::cout << *p;
delete p;
```

```output
24
```

`new` finds a place, puts 24 in it, and hands you the address. You keep that in a pointer, like a card with a shelf number. `delete` gives the place back. [[new-delete|new and delete]] come in pairs. The pointer `p` itself is an ordinary box on the stack. Only the 24 lives across the road.

You have used this hall for a while. A `std::vector` normally keeps its elements there, and its destructor hands the shelf back for you. That is why you never saw a `delete`.

### Losing the card

What if you forget the `delete`?

```cpp danger id=lost-card
{
    int* p = new int(24);
    std::cout << *p;
}
std::cout << " closed";
```

```widget scene id=leak follows=lost-card
title: A shelf that nobody can find
step: new rents a place and puts 24 there. The address goes into p.
  line: 2
  stack p -> A new
  heap A int value=24 new
step: The star follows the address to the 24.
  line: 3
  stack p -> A read
  heap A int value=24 read
step: The brace closes, and p is gone. That was the only card with the address on it.
  line: 4
  stack p gone
  heap A int value=24
step: The 24 is still there, but there is no way left to hand it back.
  line: 5
  heap A int value=24
step: Say this runs for every customer. By noon the hall looks like this.
  heap A int value=24
  heap B int value=24 new
  heap C int value=24 new
```

This is a [[memory-leak|memory leak]]. Usually there is no message and no crash. The program only takes more and more memory. When it ends, common systems take everything back. But a till may run for months.

```widget spot id=quick-exit
title: In a hurry
prompt: On one of its ways out, this function forgets something. In which line?
code:
  int weigh(bool rush) {
      int* scales = new int(3);
      if (rush) {
          return 0;
      }
      int kg = *scales;
      delete scales;
      return kg;
  }
answer: 4
why: This return leaves before line 7, so the place is never handed back.
why 8: By now line 7 has done its work.
because: danger
fixed: delete scales; return 0;
```

Leaks like to hide on the way out that you use least.

### Tidying up twice

You can also overdo it. After `delete p`, the pointer is still there. It is a card for a place in the hall that you have given back. Somebody else's things may stand there now. Follow the card, and that is undefined behaviour. Calling `delete` on it again is, too. That slip has a name, [[double-delete|double delete]]. It often starts with a copy of a pointer, because then two people hold a card for one place.

```widget predict id=rented
title: Count the shelves
prompt: Each new Shelf adds 1 to rented, and each delete takes 1 away. What does this print?
given:
  int rented = 0;
  struct Shelf {
      Shelf() { ++rented; }
      ~Shelf() { --rented; }
  };
code:
  Shelf* a = new Shelf;
  Shelf* b = new Shelf;
  Shelf* c = b;
  delete a;
  std::cout << rented;
  delete c;
option: 2
  why: The third line has no new in it, so it rents nothing. It copies a card.
option: 1 (x)
  why: Yes. Two were rented, and one is back. The last line hands back the other one, through its second card.
option: 0
  why: The last delete comes after the printing.
```

One `new`, one `delete`, on every way out. That is a lot to ask of someone who also has to watch the oven. So people have stopped doing it by hand, and the next section shows how.

You can now say when a thing needs the heap, and what goes wrong with bare `new`. In <<qid:cpp_exp_02>> you put something there, and never write `delete`.

```checkpoint
choose: The only pointer to a heap object goes out of scope. What happens to the object?
  ( ) It goes too | Only the pointer goes. It is a box of its own.
  (x) It stays, and nobody can reach it | Yes. That is a leak.
  ( ) C++ notices and tidies up | Bare new has no such service.
spot: Two places are rented, and one is never handed back. Which line loses it?
  code:
    int* p = new int(1);
    p = new int(2);
    std::cout << *p;
    delete p;
  answer: 2
  why: The new address goes over the old one. The way to the 1 is lost.
  why 4: This hands back the place that p leads to now, the one with the 2.
  because: danger
  fixed: *p = 2;
choose: What happens when you `delete` the same object twice?
  ( ) The second one does nothing | C++ makes no such promise.
  ( ) You always get an error message | You may. You may also get nothing, and trouble much later.
  (x) It is undefined behaviour | Yes. Anything may follow.
```

## One owner: std::unique_ptr {#exp.unique-ptr}

There is a wedding cake in the fridge, and the fridge has one key. Whoever holds the key looks after the cake, and clears the fridge before going home. With only one key, it is always clear whose job it is.

Holding that key is called [[ownership]]. In the last section it was not clear who should `delete` a thing, so it was forgotten, or done twice. [[unique-ptr|std::unique_ptr]], from the header `<memory>`, is the key. It is a small object that owns one thing on the heap. When the owner goes away, it deletes what it owns.

Here is something to own. It tells us when it is destroyed.

```cpp item id=cake
struct Cake {
    int slices;
    explicit Cake(int n)
        : slices(n) {}
    ~Cake() {
        std::cout << "all gone\n";
    }
};
```

And here is one owner, inside a pair of braces:

```cpp body id=one-owner uses=cake
{
    auto cake =
        std::make_unique<Cake>(8);
    std::cout << cake->slices
              << " slices\n";
}
std::cout << "kitchen closed\n";
```

```output
8 slices
all gone
kitchen closed
```

There is no `delete` anywhere, and yet the cake is gone before the last line. `cake` is an ordinary box on the stack, so its destructor runs at the closing brace. That destructor deletes the `Cake`. It is the clean-up you know from your own types, and now it looks after the heap.

```widget scene id=one-key follows=one-owner
title: One key, one cake
step: make_unique builds a Cake on the heap. cake, on the stack, points at it and owns it.
  line: 3
  stack cake -> A new
  heap A Cake slices=8 new
step: The arrow follows the pointer and reads slices.
  line: 4
  stack cake -> A
  heap A Cake slices=8 read
  screen 8 slices
step: The brace closes. The owner is destroyed, and it deletes what it owns.
  line: 6
  stack cake gone
  heap A Cake slices=8 gone
  screen all gone
step: Nothing is left on the heap, and you did not have to remember a thing.
  line: 7
  tile heap "empty"
  screen kitchen closed
```

```widget anatomy id=make-line uses=cake
code:
  auto cake =
      std::make_unique<Cake>(8);
piece: auto | the type, worked out for you | Here it is std::unique_ptr<Cake>.
piece: cake = | the owner | A box on the stack. It gets what the right side makes.
piece: std::make_unique | the maker | Builds the object on the heap, and hands you its owner.
piece: <Cake> | what to build | The type of the object.
piece: (8); | how to build it | These values go to the constructor of Cake.
```

The maker is [[make-unique|std::make_unique]], from the same header. The type goes between `<` and `>`, and the parentheses hold what the constructor wants. To reach a member, write an [[arrow-operator|arrow]]: `cake->slices` is short for `(*cake).slices`. Plain pointers know the arrow too, and so does `this`.

### You cannot copy a key

Suppose two owners had the same object. Both would delete it. So C++ refuses the copy before your program ever runs:

```cpp body error="use of deleted function" id=no-copy uses=cake
auto cake =
    std::make_unique<Cake>(8);
auto second = cake;
```

"Deleted function" sounds alarming. It only means that the authors of `unique_ptr` switched copying off, on purpose.

### Handing the key over

You can still give the key away. You say so out loud, with [[std-move|std::move]] from `<utility>`. A thing that you can hand over but not copy is called [[move-only|move-only]].

```cpp item id=look-or-eat uses=cake
void look(const Cake& c) {
    std::cout << "looks good\n";
}
void eat(
    std::unique_ptr<Cake> c) {
    std::cout << "yum\n";
}
```

```cpp body id=hand-over uses=cake,look-or-eat
auto cake =
    std::make_unique<Cake>(8);
look(*cake);
eat(std::move(cake));
if (cake == nullptr) {
    std::cout << "no cake left\n";
}
```

```output
looks good
yum
all gone
no cake left
```

You cannot eat your cake and have it. C++ takes that proverb seriously. `look` takes a `const` reference, so it only looks. `eat` takes a `unique_ptr` by value, so it becomes the owner, and the cake goes when `eat` is done. The first line of each function tells you who owns what.

`std::move` does not carry anything by itself. It says "you may take this", and the new owner does the taking. After that, `cake` holds `nullptr`. Do not follow it until you give it something new.

```widget predict id=who-has-it
title: Who has it now?
prompt: What does this print?
code:
  auto a =
      std::make_unique<int>(5);
  auto b = std::move(a);
  if (a == nullptr) {
      std::cout << "a is empty, ";
  }
  std::cout << "b has " << *b;
option: a is empty, b has 5 (x)
  why: Yes. The key went to b, and a was left with nullptr.
option: b has 5
  why: The answer in line 4 is yes, so one more line runs.
option: a is empty, b has 0
  why: The 5 has not moved an inch. Only its owner has changed.
```

### Do you need one?

Often you do not. `Cake cake(8);` is shorter, and it cleans up too. Take a `unique_ptr` when the cake must stay after the braces close, and handing it back with `return` is not enough. Or take one when the cake is too big for the stack. On common compilers it is no larger than a plain pointer.

```widget cell id=one-mixer
title: Your own mixer
given:
  struct Mixer {
    explicit Mixer(int s)
      : speed(s) {}
    int speed;
  };
task: Make a variable mixer that owns a new Mixer built from 3. Use std::make_unique.
ctx: fn void _q()
start: auto mixer =
key: auto mixer = std::make_unique<Mixer>(3);
accept: std::unique_ptr<Mixer> mixer = std::make_unique<Mixer>(3);
accept: std::unique_ptr<Mixer> mixer(std::make_unique<Mixer>(3));
accept: std::unique_ptr<Mixer> mixer{std::make_unique<Mixer>(3)};
accept: std::unique_ptr<Mixer> mixer; mixer = std::make_unique<Mixer>(3);
accept: std::unique_ptr<Mixer> mixer = nullptr; mixer = std::make_unique<Mixer>(3);
accept: std::unique_ptr<Mixer> mixer{}; mixer = std::make_unique<Mixer>(3);
accept: std::unique_ptr<Mixer> mixer{nullptr}; mixer = std::make_unique<Mixer>(3);
accept: int s = 3; auto mixer = std::make_unique<Mixer>(s);
free: s
accept: const auto mixer = std::make_unique<Mixer>(3);
accept: auto mixer{std::make_unique<Mixer>(3)};
accept: auto mixer(std::make_unique<Mixer>(3));
reject: Mixer* mixer = new Mixer(3); => raw `new`
reject: auto mixer = new Mixer(3); => raw `new`
reject: Mixer mixer(3); => structure mismatch
reject: auto mixer = std::make_unique<Mixer>(); => structure mismatch
reject: auto mixer = std::make_unique(3); => structure mismatch
reject: auto mixer = make_unique<Mixer>(3); => needs `std::`
reject: auto mixer = std::make_unique<Mixer>(3) => missing `;`
reject: auto mixer = std::make_shared<Mixer>(3); => structure mismatch
reject: Mixer mixer = std::make_unique<Mixer>(3); => structure mismatch
coach: std::unique_ptr\s*<[^>]*>\s*\w*\s*[({]\s*new\b => That owner is fine, but the task asks for std::make_unique.
coach: auto\s*& => Leave out the &. The variable itself is the owner.
coach: \bnew\b => With a bare new, somebody has to remember the delete.
coach: make_shared => That maker is for several owners. This mixer has one.
coach: make_unique\s*\( => What should it build? The type goes between < and >.
coach: make_unique\s*<\s*Mixer\s*>\s*(\(\s*\)|\{) => This Mixer is built from a 3, in round brackets.
coach: ^\s*Mixer\s+mixer\s*= => The right side makes an owner, not a Mixer. Let auto find the type.
coach: ^\s*Mixer\s+mixer => That one is on the stack. It should live on the heap.
coach: ^\s*mixer\s*= => There is no such box yet. Let auto make it.
coach: (^|[^:\w])(make_unique|unique_ptr)\b => It lives in the toolbox: std::
coach: ^\s*(auto|std::unique_ptr\s*<\s*Mixer\s*>)\s+mixer\s*=\s*std::make_unique\s*<\s*Mixer\s*>\s*\(\s*3\s*\)\s*$ => One mark is missing at the very end.
miss: Fill this in: auto mixer = std::make_unique<type>(value);
hint: Look at the pieces of the cake line.
says: One mixer, one owner.
```

You can now give a heap object one owner, look at it without taking it, and hand it over. Try <<qid:cpp_exp_02>>, then <<qid:cpp_exp_08>>.

```checkpoint
choose: When is the object behind a unique_ptr deleted?
  ( ) When you call delete | You never write delete here.
  (x) When its owner is destroyed | Yes. The owner's destructor does it.
  ( ) When the program ends | It happens much sooner.
spot: Which line does not compile?
  given: struct Whisk { int wires = 9; };
  code:
    auto w = std::make_unique<Whisk>();
    auto spare = w;
    auto last = std::move(w);
  answer: 2
  why: Line 2 asks for a copy. Line 3 hands the key over.
choose: You write a function that only reads a Whisk. What should it take?
  ( ) std::unique_ptr<Whisk> | That would take the key away from the caller.
  (x) const Whisk& | Yes. It looks, and leaves the owner alone.
  ( ) Whisk* that it deletes | Then two places would delete the same object.
```

## Moving instead of copying {#exp.move}

Your cousin opens a second bakery and wants your folder with 400 recipes. You can copy it page by page, and bring sandwiches. Or you no longer need it. Then you hand over the folder, which takes a second, however thick it is.

A vector knows both ways:

```cpp body id=copy-or-hand
std::vector<int> rack = {4, 7, 9};
auto twin = rack;
auto next = std::move(rack);
std::cout << twin.size() << ' '
          << next.size();
```

```output
3 3
```

Both new racks have three elements, but they got them in very different ways.

```widget scene id=carry
title: Page by page, or the whole folder
step: rack is a small box on the stack. Its elements stand on a shelf on the heap.
  expr {std::vector<int> rack}
  stack rack -> A new
  heap A shelf holds=4,7,9 new
step: This is a copy. First, twin needs a shelf of its own.
  expr auto twin = {rack};
  stack rack -> A
  stack twin -> B new
  heap A shelf holds=4,7,9
  heap B shelf holds=nothing new
step: Then every element is copied, one after the other. Three are quick. Three million are not.
  expr auto twin = {rack};
  stack rack -> A
  stack twin -> B
  heap A shelf holds=4,7,9 read
  heap B shelf holds=4,7,9 write
step: next takes over the shelf of rack. No element is touched. Only the arrow is new.
  expr {std::move(rack)}
  stack rack ?
  stack twin -> B
  stack next -> A new
  heap A shelf holds=4,7,9
  heap B shelf holds=4,7,9
step: Two full racks, and one that gave everything away.
  stack rack ?
  stack twin -> B read
  stack next -> A read
  heap A shelf holds=4,7,9
  heap B shelf holds=4,7,9
```

Taking over the insides instead of copying them is called [[move-semantics|moving]]. It pays off for things that keep a lot on the heap, such as a vector or a long string. An `int` has no insides to hand over, so moving it is the same as copying it.

### Named, or on its way

How does C++ choose? It looks at the value it takes from. Roughly, there are two kinds.

- An [[lvalue]] has a name, or a place you can come back to, like `rack`. Somebody may still need it, so C++ copies.
- An [[rvalue]] is on its way, like the text you get when you join two strings with `+`. There is no way to ask for it again, so its insides may be taken.

The l and the r once stood for left and right of the `=`. Do not take that too seriously today.

So `std::move(rack)` moves nothing. It says: treat `rack` as if it were on its way. The new vector does the taking. Often you do not need it at all. When a function ends with `return row;`, and `row` is its own box, C++ spares you the copy anyway.

```widget predict id=new-owner
prompt: What does this print?
code:
  std::vector<int> cups(4, 1);
  auto mine = std::move(cups);
  mine.push_back(6);
  std::cout << mine.size();
option: 1
  why: mine did not start empty. It took over what cups had.
option: 4
  why: One more came in after the move.
option: 5 (x)
  why: Yes. Four taken over, and one more behind them.
```

### What is left behind

`rack` still exists. It is now a [[moved-from|moved-from]] vector: still a proper one, but do not count on what is in it. For the types of the library, two things are always fine. Give it a new value, or let it go.

Some types promise more. An emptied `unique_ptr` holds `nullptr`, and you may rely on that. For a string there is no such promise, and there the slip begins:

```widget spot id=late-look
title: One look too many
prompt: Somebody expects to read two pies twice. Which line may let them down?
code:
  std::string a = "two pies";
  std::string b = std::move(a);
  std::cout << b << ' ';
  std::cout << a;
answer: 4
why: The text was given away in line 2. C++ does not promise what a holds now.
why 2: This is a fine move. The trouble comes later.
why 3: b has the text, so this works.
because: wrong result
fixed: std::cout << b;
```

You can now tell a copy from a move, and you know what not to read afterwards. <<qid:cpp_exp_03>> asks for a single line of this.

```checkpoint
choose: What does `std::move(x)` do by itself?
  ( ) It moves x to another place | x stays where it is. Something else has to do the taking.
  ( ) It empties x | Only a new owner that takes something can do that.
  (x) It gives permission to take the insides of x | Yes. No more than that.
spot: One line reads a text that has been given away. Which one?
  code:
    std::string a = "rye";
    std::string b = std::move(a);
    a = "spelt";
    std::string c = std::move(b);
    std::cout << a;
    std::cout << b;
  answer: 6
  why: b was given away in line 4, and got nothing new.
  why 5: a was given away as well, but line 3 gave it a new value.
  because: wrong result
  fixed: std::cout << c;
choose: `row` is a moved-from vector. Which two things are safe?
  (x) Give it a new value, or let it go | Yes. Neither of them asks what is in there.
  ( ) Print row[0], or change it | Is there a row[0]? That was never promised.
  ( ) Use it as before, since it kept its elements | A new owner may have them now.
```

## When something goes wrong {#exp.errors}

Smoke in the kitchen! The helper does not finish the icing first. He drops everything, runs down the stairs, and stops at the first person who knows what to do. C++ can do the same.

```cpp item id=oven
struct Hat {
    ~Hat() {
        std::cout << "hat off\n";
    }
};
void bake(int degrees) {
    Hat hat;
    if (degrees > 300) {
        throw std::runtime_error(
            "smoke");
    }
    std::cout << "bread\n";
}
```

```cpp body id=smoke uses=oven
try {
    bake(400);
    std::cout << "next batch\n";
}
catch (const std::exception& e) {
    std::cout << e.what();
}
```

```output
hat off
smoke
```

`throw` raises the alarm. What it throws is an [[exception]], here a `std::runtime_error` with a short text. Its header is `<stdexcept>`. From then on, nothing goes as planned. The program leaves one function after another, until it comes to a `catch` that fits. A `std::runtime_error` is one kind of `std::exception`, so this one does. As a rule, the errors of the library belong to that family too. [[try-catch|try and catch]] belong together. Try this, and if something flies out, do that. `e.what()` hands you the text.

So there was no bread, and no next batch either. Below the `catch`, the program goes on as usual. If there is no `catch` for it, the program is ended, and C++ does not promise that anything is tidied up first.

### Clean-up on the way out

But look at the hat. A tray that leaves the pile in this way still destroys its boxes, so their destructors run. This is called [[stack-unwinding|stack unwinding]].

```widget scene id=unwind
title: Down the stairs, hat off
step: main tries bake. Its tray lands on top.
  expr {bake(400);}
  frame main
  frame bake degrees=400 new
step: bake puts on a hat, a box of its own.
  expr {Hat hat;}
  frame main
  frame bake degrees=400
  object hat Hat new
step: 400 is too much, so it throws. The rest of bake is skipped.
  expr {throw} std::runtime_error("smoke");
  frame main
  frame bake degrees=400 read
  object hat Hat
step: The tray of bake goes. On the way, the destructor of hat runs.
  frame main
  frame bake gone
  object hat Hat gone
  screen hat off
step: The catch in main fits. The next batch never got its turn.
  expr std::cout << {e.what()};
  frame main
  screen smoke
```

That is why people let an object do the clean-up. A `unique_ptr` deletes on this way out as well. A `delete` at the end of the function would be skipped, and so is this:

```widget spot id=lights-on
title: Who left the lights on?
prompt: Nobody switches the lights off tonight. Which line sends the program away too early?
given:
  void heat(int degrees) {
      if (degrees > 300) {
          throw std::exception();
      }
  }
code:
  try {
      std::cout << "lights on ";
      heat(400);
      std::cout << "lights off ";
  }
  catch (const std::exception& e)
  {
      std::cout << "smoke";
  }
answer: 3
why: heat throws, and line 4 is skipped. A destructor would have run all the same.
why 4: This line suffers. Who jumps over it?
because: wrong result
fixed: heat(200);
```

```widget predict id=which-lines
title: Cake for nobody
prompt: What does this print?
given:
  void share(int n) {
      if (n == 0) {
          throw std::exception();
      }
      std::cout << 12 / n << ' ';
  }
code:
  try {
      share(4);
      share(0);
      share(6);
  }
  catch (const std::exception& e)
  {
      std::cout << "stop";
  }
option: 3 stop 2
  why: After the catch, the program does not go back into the try.
option: 3 stop (x)
  why: Yes. The second call throws, and the third one is never made.
option: stop
  why: What was printed before the trouble stays printed.
```

### A promise not to throw

Some functions can promise that no exception will ever leave them. They say so with [[noexcept]], behind the parentheses: `void wipe_table() noexcept;`. C++ takes your word for it. If an exception tries to get out all the same, the program is ended on the spot. The next section shows who is so keen on this promise.

You can now follow an exception down the stairs, and you know why the hat still comes off. <<qid:cpp_exp_06>> leans on that kind of clean-up, and <<qid:cpp_exp_04>> on the promise.

```checkpoint
predict: Mind the destructor. What does this print?
  given:
    struct Tap {
        ~Tap() {
            std::cout << "shut ";
        }
    };
    void wash() {
        Tap tap;
        throw std::exception();
        std::cout << "clean ";
    }
  code:
    try {
        wash();
    }
    catch (const std::exception& e)
    {
        std::cout << "mop ";
    }
  answer: shut mop
  why: The tap is destroyed on the way out, and only then does the catch run.
choose: What does `noexcept` promise?
  (x) No exception leaves this function | Yes. If one tries, the program is ended.
  ( ) Nothing can go wrong in this function | A lot can. It only stays in there.
  ( ) The function is faster | It is a promise, not an engine.
choose: An exception leaves a function, and main catches it. When do the destructors of that function's boxes run?
  ( ) Never, the function was cut short | It was, and still its boxes are destroyed.
  (x) On the way out, before the catch does its work | Yes. First the clean-up, then the talk.
  ( ) When the program ends | It is much sooner.
```

## A type that moves {#exp.move-constructor}

The movers ring the bell. Most of your things they carry out as they are. For one cupboard they ask you how it comes apart. Types are like that. Most of them know how to move without your help. Now and then you write the instructions yourself, and more often you read them.

```cpp item id=crate
struct Crate {
    std::string tag;
    std::vector<int> jam;
    explicit Crate(
        const std::string& t)
        : tag(t) {}
    Crate(Crate&& old) noexcept :
        tag(std::move(old.tag)),
        jam(std::move(old.jam)) {}
};
```

```cpp body id=carry-crate uses=crate
Crate a("plum");
a.jam.push_back(9);
Crate b = std::move(a);
std::cout << b.tag << ' '
          << b.jam[0];
```

```output
plum 9
```

The first constructor takes a text and puts a copy of it in `tag`. You know that kind. The news is the last one. `b` is built by it, the [[move-constructor|move constructor]]. It makes a new crate and takes the parts of an old one. Tap its first line.

```widget anatomy id=move-head
title: The head of a move constructor
code: Crate(Crate&& old) noexcept :
because: fragment
piece: Crate( | the name | The name of the type, as for every constructor.
piece: Crate&& | what it accepts | A Crate that you may take from.
piece: old | its name in here | The crate that gives things away.
piece: ) noexcept | the promise | No exception will leave this constructor.
piece: : | the list | The members follow, each with its first value.
```

The two `&` behind the type make an [[rvalue-reference|rvalue reference]]. This one only takes a crate that is on its way, or one that you have marked with `std::move`.

### Say it again for each member

Inside, `old` has a name. A thing with a name is an lvalue, so its parts would be copied. That is why each member gets a `std::move` of its own. Leave one out, and that part is copied. For a text or a row, the program usually still works. It only gets slower, and hardly anybody will tell you. A `unique_ptr` would not even compile.

```widget spot id=slow-member
title: One part takes the slow way
prompt: This move constructor copies one member. In which line?
code:
  struct Basket {
      std::string owner;
      std::vector<int> eggs;
      Basket(Basket&& old) noexcept :
          owner(std::move(old.owner)),
          eggs(old.eggs) {}
  };
answer: 6
why: old.eggs has a name, so without std::move every egg is copied.
because: danger
fixed: eggs(std::move(old.eggs)) {}
```

### Why a vector asks for the promise

A full vector needs a longer shelf, and brings its elements along. Say there are six, and something throws after the third. If it was moving them, three are over there and three are here, and neither shelf is whole. Moving them back might throw as well. If it was copying them, the old shelf was never touched. The vector gives the new one back, and all is as before.

So a growing vector looks for `noexcept`. With the promise it moves its elements. Without it, it copies them, as long as they can be copied. This is known as [[move-if-noexcept|move if noexcept]].

```widget scene id=regrow
title: Two ways to a longer shelf
step: The shelf is full, and a longer one is ready. These crates promise noexcept.
  row old fig nut
  row longer _ _ _ _
step: So each one is moved. Do not count on what stays behind.
  row old ?!read ?!read
  row longer fig!new nut!new _ _
step: The same again, with crates that promise nothing.
  row old fig nut
  row longer _ _ _ _
step: The vector copies the first one. Say the next copy throws.
  row old fig!read nut
  row longer fig!new _ _ _
step: No harm done. The new shelf is thrown out, and the old one is as good as before.
  row old fig nut
```

### The best one is the one you do not write

Now the good news. Take the move constructor out of `Crate`, and it still moves, with the promise and all. `std::string` and `std::vector` know how, and the compiler puts the pieces together. This is the [[rule-of-zero|rule of zero]]. If every member looks after itself, write no destructor and nothing for copying or moving. Then you cannot forget a member either.

Once you write one of them, C++ may stop making the others. Our `Crate`, for example, can no longer be copied.

You can now read a move constructor, and you know why its promise matters. Write a small one in <<qid:cpp_exp_04>>.

```checkpoint
choose: In a move constructor, what does the parameter `Crate&& old` accept?
  ( ) Any Crate at all | One that is known by its name is turned away.
  (x) A Crate that it may take from | Yes. One on its way, or one marked with std::move.
  ( ) Two crates | The two & belong together, and they make one sign.
spot: Which member is copied, although it should be moved?
  code:
    struct Order {
        std::string who;
        std::string what;
        Order(Order&& old) noexcept :
            who(old.who),
            what(std::move(old.what)) {}
    };
  answer: 5
  why: old.who has a name, so it is copied. The other one says std::move.
  because: danger
  fixed: who(std::move(old.who)),
choose: When do you write no move constructor at all?
  (x) When every member looks after itself | Yes. The compiler puts the moving together for you.
  ( ) When the type has more than one member | The number does not matter.
  ( ) When speed is important | The one you get for free moves every member too.
```

## Several owners {#exp.shared-ptr}

The radio in the kitchen belongs to everybody. In the morning, nobody knows who will stay longest. So there is a rule: the last one to leave switches it off.

One owner is not enough here. [[shared-ptr|std::shared_ptr]], also from `<memory>`, allows several. They all own the same object, and it is deleted when the last of them goes.

```cpp item id=radio
struct Radio {
    int volume;
    explicit Radio(int v)
        : volume(v) {}
    ~Radio() {
        std::cout << "click";
    }
};
```

```cpp body id=last-out uses=radio
auto ann =
    std::make_shared<Radio>(5);
{
    auto ben = ann;
    std::cout << ben.use_count()
              << " owners\n";
}
std::cout << ann.use_count()
          << ' ';
```

```output
2 owners
1 click
```

[[make-shared|std::make_shared]] builds the radio on the heap and hands you its first owner. The 5 goes to the constructor, as with `make_unique`. The difference comes in `auto ben = ann;`. This copy is allowed. It does not make a second radio. It makes a second owner.

How do they know who is last? The owners keep a [[reference-count|reference count]]. Each new owner adds 1, and each one that goes takes 1 away. `use_count()` lets you look at it.

```widget scene id=count
title: Who switches off the radio?
step: One radio, one owner. The count is 1.
  expr auto ann = {std::make_shared<Radio>(5)};
  stack ann -> R new
  heap R Radio volume=5 new
  tile owners 1 new
step: ben is a copy of the pointer, and not of the radio. Two owners now.
  expr auto ben = {ann};
  stack ann -> R
  stack ben -> R new
  heap R Radio volume=5
  tile owners 2 write
step: The inner brace closes, and ben goes home. The radio plays on.
  stack ann -> R
  stack ben gone
  heap R Radio volume=5
  tile owners 1 write
  screen 2 owners
step: ann looks at the count. She is alone now.
  expr {ann.use_count()}
  stack ann -> R read
  heap R Radio volume=5
  tile owners 1 read
step: Now ann goes too. The count is 0, so the radio is deleted. Click.
  stack ann gone
  heap R Radio volume=5 gone
  tile owners 0 write
  screen 1 click
```

```widget predict id=three-hands
title: Pass it round
prompt: What does this print?
code:
  auto a =
      std::make_shared<int>(7);
  auto b = a;
  auto c = b;
  b = nullptr;
  std::cout << a.use_count();
option: 3
  why: There were three. Then b let go.
option: 2 (x)
  why: Yes. Only a and c are left. It does not matter that c was copied from b.
option: 7
  why: That is the value in there. use_count() counts the owners.
```

### Two who wait for each other

Two guests stand at a door. "After you." "No, after you." They are still there. Shared owners can do that as well. If two objects own each other, neither count gets to 0 by itself, and both stay. It is a leak with good manners.

```widget spot id=after-you
title: After you
prompt: From which line on do two guests keep each other here?
given:
  struct Guest {
      std::shared_ptr<Guest> pal;
  };
code:
  auto a = std::make_shared<Guest>();
  auto b = std::make_shared<Guest>();
  a->pal = b;
  b->pal = a;
answer: 4
why: a owns b, and now b owns a. When the two pointers go, each guest is still held by the other.
why 3: One way is fine. When a goes, it lets go of b.
because: danger
fixed: b->pal = nullptr;
```

The cure is a [[weak-ptr|std::weak_ptr]]. It knows the object, but does not count as an owner. Ask it with `lock()`, and you get a `shared_ptr`. If the object is gone by then, that one is empty.

```cpp body id=only-a-hint
auto ann =
    std::make_shared<int>(7);
std::weak_ptr<int> hint = ann;
std::cout << ann.use_count();
ann = nullptr;
if (hint.lock() == nullptr) {
    std::cout << " gone";
}
```

```output
1 gone
```

Still one owner, because `hint` does not count. So nobody is left waiting at the door.

### Which one first?

Start with `unique_ptr`. Then "Who cleans up?" has one clear answer, and there is no count to keep. Take `shared_ptr` only when you cannot say who will be last.

You can now share one object, and say when it goes away. <<qid:cpp_exp_05>> wants one with its first owner.

```checkpoint
predict: One copy, one goodbye. What does this print?
  code:
    auto tea =
        std::make_shared<int>(4);
    {
        auto cup = tea;
    }
    std::cout << tea.use_count();
  answer: 1
  why: The copy makes it 2. At the inner brace the copy goes, and it is 1 again.
choose: When is a shared object destroyed?
  ( ) When its first owner goes | The others would be left with nothing.
  (x) When its last owner goes | Yes. Then the count gets to 0.
  ( ) When every owner has called delete | None of them ever does.
choose: You need an object on the heap. Which pointer do you reach for first?
  (x) std::unique_ptr | Yes. One owner, and no counting.
  ( ) std::shared_ptr | Only when several owners must keep it alive.
  ( ) A plain pointer from new | Then you are back to remembering the delete.
```

## Two cooks, one bowl {#exp.threads}

The note on the bowl says 5 eggs. Ann reads it and drops in another one. Ben reads it at the same moment, and drops one in too. Ann writes 6. Ben writes 6. There are seven eggs in the bowl, and it will be an interesting cake.

A [[thread]] is a second cook. It works at the same time as the rest of your program. `std::thread` starts one, and you hand it the function to run. `join()` waits until it is done. The headers are `<thread>` and `<mutex>`, and you will see in a minute what the second one is for.

```cpp danger id=no-turns
int eggs = 5;

void cook() {
    eggs += 1;
}

int main() {
    std::thread ann(cook);
    std::thread ben(cook);
    ann.join();
    ben.join();
    std::cout << eggs;
}
```

Leave out `ann.join()`, and the whole program is ended when `ann` goes out of scope. So wait for your cooks.

The box `eggs` stands outside every function, so both of them can reach it. You hope for 7. But `eggs += 1` looks like one step and is really three: read, add, write. Here is one way for it to go wrong.

```widget scene id=lost-update
title: Two eggs, one of them lost
step: Both cooks want to add an egg.
  box eggs int 5
  lane ann "comes in" new
  lane ben "comes in" new
step: Ann reads the note.
  box eggs int 5 read
  lane ann "reads 5"
  lane ben "stirs"
step: Ben reads it too, before Ann has written anything.
  box eggs int 5 read
  lane ann "5 + 1 is 6"
  lane ben "reads 5"
step: Ann writes her 6.
  box eggs int 6 write
  lane ann "writes 6"
  lane ben "5 + 1 is 6"
step: Ben writes a 6 as well, right over the other one.
  box eggs int 6 write
  lane ann "done"
  lane ben "writes 6"
step: Two eggs went in, and the note went up by one.
  box eggs int 6
  lane ann "done"
  lane ben "done"
```

This is a [[data-race|data race]]. Two threads use the same box at the same time, at least one of them writes, and nothing makes them take turns. That is undefined behaviour, so a wrong number is not even the worst of it. C++ promises nothing, and the program may still look fine on the day you test it.

### One spoon

Put one wooden spoon beside the bowl. You may only touch the note while you hold it. If somebody else has it, you wait. That spoon is a [[mutex]], short for mutual exclusion: my turn means not yours. Picking it up is called locking, and putting it back unlocking. [[lock-guard|std::lock_guard]] picks it up in its constructor, and its destructor puts it back. You know this habit: the clean-up belongs to an object.

```cpp item id=one-spoon
std::mutex spoon;
int eggs = 5;

void cook() {
    std::lock_guard<std::mutex>
        turn(spoon);
    eggs += 1;
}
```

```cpp body threads id=take-turns uses=one-spoon
std::thread ann(cook);
std::thread ben(cook);
ann.join();
ben.join();
std::cout << eggs;
```

```output
7
```

Seven, every time. The stretch that only one thread may be in is the [[critical-section|critical section]]. Here it goes from the line with `turn` to the closing brace. Keep it short, because somebody may be waiting. If a function has more to do, give the locked part its own pair of braces. And everybody has to use the same spoon, also a cook who only wants to read. After both joins, `main` may read `eggs` without it.

```widget scene id=locked
title: The second one waits
step: Ann picks up the spoon.
  box eggs int 5
  lane ann "has the spoon" new
  lane ben "comes in" new
step: Ben wants it too. He has to wait.
  box eggs int 5 read
  lane ann "reads 5"
  lane ben "waits" wait
step: Ann writes 6. Her brace closes, and the spoon is back.
  box eggs int 6 write
  lane ann "gives it back"
  lane ben "waits" wait
step: Now it is Ben's turn. He reads the 6, and writes a 7.
  box eggs int 7 write
  lane ann "done"
  lane ben "has the spoon"
```

### A lock without a name

`std::lock_guard` is a class template, and the compiler can fill in this blank. So `std::lock_guard turn(spoon);` means the same. But do not leave out the name. A guard without a name is a temporary, and as a rule that is gone when its statement ends.

```widget spot id=nameless
title: Too short a turn
prompt: The cook picks up the spoon, and still the note is not safe. Which line is to blame?
given:
  std::mutex spoon;
  int eggs = 5;
code:
  void cook() {
      std::lock_guard{spoon};
      eggs += 1;
  }
answer: 2
why: The spoon is back before the egg goes in.
why 3: This line wants a safe place. Who should have made it safe?
because: danger
fixed: std::lock_guard turn{spoon};
```

```widget cell id=order-rail
title: One order at a time
given:
  std::mutex rail;
  std::vector<int> orders;
  int number = 12;
task: Two waiters hang up orders. Lock rail with a std::lock_guard named turn. Then put number at the end of orders.
ctx: fn void _q()
start: std::lock_guard
key:
  std::lock_guard<std::mutex> turn(rail);
  orders.push_back(number);
accept: std::lock_guard<std::mutex> turn{rail}; orders.push_back(number);
accept: std::lock_guard turn(rail); orders.push_back(number);
accept: std::lock_guard turn{rail}; orders.push_back(number);
accept: std::lock_guard<std::mutex> turn(rail); orders.emplace_back(number);
accept: std::lock_guard<std::mutex> turn{rail}; orders.emplace_back(number);
accept: std::lock_guard turn(rail); orders.emplace_back(number);
accept: const std::lock_guard<std::mutex> turn(rail); orders.push_back(number);
accept: auto turn = std::lock_guard(rail); orders.push_back(number);
accept: auto turn = std::lock_guard<std::mutex>(rail); orders.push_back(number);
accept: auto turn = std::lock_guard{rail}; orders.push_back(number);
accept: auto turn = std::lock_guard<std::mutex>{rail}; orders.push_back(number);
accept: std::lock_guard<std::mutex> turn(rail); orders.push_back({number});
accept: std::lock_guard turn(rail); orders.push_back({number});
accept: std::lock_guard<std::mutex> turn(rail); orders.insert(orders.end(), number);
accept: { std::lock_guard<std::mutex> turn(rail); orders.push_back(number); }
accept: { std::lock_guard turn(rail); orders.push_back(number); }
reject: orders.push_back(number); => structure mismatch
reject: orders.push_back(number); std::lock_guard<std::mutex> turn(rail); => structure mismatch
reject: std::lock_guard<std::mutex>{rail}; orders.push_back(number); => structure mismatch
reject: std::lock_guard<std::mutex> turn; orders.push_back(number); => structure mismatch
reject: std::lock_guard<std::mutex> turn(orders); orders.push_back(number); => structure mismatch
reject: { std::lock_guard<std::mutex> turn(rail); } orders.push_back(number); => structure mismatch
reject: { auto turn = std::lock_guard(rail); } orders.push_back(number); => structure mismatch
reject: rail.lock(); orders.push_back(number); rail.unlock(); => structure mismatch
reject: std::lock_guard<std::mutex> turn(rail); orders.push_back(number) => missing `;`
reject: std::lock_guard<std::mutex> turn(rail) orders.push_back(number); => structure mismatch
coach: (^|;|^\s*\{)\s*std::lock_guard\s*(<\s*std::mutex\s*>)?\s*[({] => It needs a name of its own. Call it turn.
coach: rail\s*\.\s*lock => Then you have to remember unlock. Let a std::lock_guard do it.
coach: push_back[\s\S]*lock_guard => First the lock, then the work.
coach: scoped_lock => That one works too, but the task asks for std::lock_guard.
coach: lock_guard\s*(<[^>]*>)?\s+(?!turn\b)\w => Call it turn.
coach: auto\s+(?!turn\b)\w+\s*[={(] => Call it turn.
coach: turn\s*(;|[({]\s*(?!rail\b|std\b))|lock_guard\s*(<[^>]*>)?\s*[({]\s*(?!rail\b) => Which mutex should it take?
coach: rail\s*[)}]\s*;\s*\} => That brace gives the lock back too early.
coach: rail\s*[)}]\s*orders => The first line needs its own ;
coach: ^\s*orders => Nobody holds the rail yet. Lock first.
coach: (^|[^:\w])(lock_guard|mutex)\b => Put std:: in front of it.
coach: (push|emplace)_back\s*\(\s*12\s*\) => That hangs up order 12 every time. Use number.
coach: push_back\s*\(\s*number\s*\)\s*$ => One mark is missing at the very end.
miss: First the lock with its name, and rail in parentheses. Then push_back.
hint: Look at the two lines with turn in cook.
says: Every order hangs on the rail.
```

At home, put `-pthread` into the build command when a program has threads. Not every g++ needs it, but it does no harm.

You can now spot a data race, and lock the shared part properly. That is <<qid:cpp_exp_06>>.

```checkpoint
choose: What is a data race?
  ( ) Two threads that run at the same time | That alone is fine.
  (x) Two threads use one box without turns, and one writes | Yes. And then C++ promises nothing.
  ( ) Two threads that only read the same box | Reading together does no harm.
spot: Two helpers count guests. Which line does not really lock the door?
  given:
    std::mutex door;
    int guests = 0;
  code:
    void one() {
        std::lock_guard a(door);
        ++guests;
    }
    void two() {
        std::lock_guard{door};
        ++guests;
    }
  answer: 6
  why: This lock has no name, so the door is open again before the ++.
  why 2: This one is called a, and it lives until the closing brace.
  because: danger
  fixed: std::lock_guard b(door);
choose: A `std::lock_guard` is made inside a function. When does it open the lock again?
  (x) At the closing brace of its block | Yes. Its destructor does it.
  ( ) When you call unlock | It has no such function.
  ( ) After the next statement | It holds on for the whole rest of the block.
```

## Lambdas that remember {#exp.transform}

A lambda is like a helper in a room without windows. As a rule, it cannot see the boxes in the function around it. What it needs, you put in its lunch bag, and the bag is the pair of square brackets.

```cpp body id=lunch-bag
int bag = 1;
auto with_bag = [bag](int price) {
    return price + bag;
};
bag = 50;
std::cout << with_bag(9);
```

```output
10
```

`[bag]` packs a copy of `bag`, and that is a [[capture-by-value|capture by value]]. The copy is made where the lambda is made. So the 50 comes too late.

With an `&`, the lambda gets no copy but the box itself. `[&bag]` is a [[capture-by-reference|capture by reference]]. In these brackets, the `&` does not ask for an address. It makes a second name, as it does behind a type. Then the call above would give 59. Use it when the lambda should see later changes, or make some itself. But the box must still be there when the lambda runs.

```widget predict id=two-bags
title: A copy, and the real thing
prompt: What does this print?
code:
  int n = 1;
  auto keep = [n]() { return n; };
  auto see = [&n]() { return n; };
  n = 8;
  std::cout << keep() << ' ';
  std::cout << see();
option: 1 8 (x)
  why: Yes. One carries its old copy, the other looks at the box.
option: 8 8
  why: The first one has no &. It packed its n before the 8 came.
option: 1 1
  why: The second one has an &, so it looks at the box itself.
```

Forget to pack a thing, and the compiler asks for it:

```cpp body id=not-packed error="is not captured"
int bag = 1;
auto pay = [](int price) {
    return price + bag;
};
```

### Two rows in, one row out

Now give such a helper a whole row to work on. [[transform|std::transform]] calls it for every element and writes down each answer. It lives in `<algorithm>`, beside `std::sort`. It can also walk along two rows at once. Then the helper gets one element of each. Here are three customers, with their buns and their cakes:

```cpp body id=three-bills
std::vector<int> buns = {2, 1, 3};
std::vector<int> cake = {1, 0, 2};
std::vector<int> bill = {0, 0, 0};
int bag = 1;
auto pay = [bag](int b, int c) {
    return 2 * b + 9 * c + bag;
};
std::transform(
    buns.begin(), buns.end(),
    cake.begin(), bill.begin(),
    pay);
for (int x : bill) {
    std::cout << x << ' ';
}
```

```output
14 3 25
```

Read the markers in order. First, from where to where in the first row. Then the start of the second row, and the place for the answers. The last thing is the helper. Many people write the whole lambda in that place.

```widget scene id=zip
title: Two rows go in, one comes out
step: Three rows, side by side. The answers have their places already.
  row buns 2 1 3
  row cake 1 0 2
  row bill 0 0 0
step: The first pair is 2 and 1. The helper makes 4 + 9 + 1 of it.
  row buns 2!read 1 3
  row cake 1!read 0 2
  row bill 14!write 0 0
step: The second pair gives 2 + 0 + 1. Somebody is on a diet.
  row buns 2 1!read 3
  row cake 1 0!read 2
  row bill 14 3!write 0
step: The third pair gives 6 + 18 + 1. Somebody is not.
  row buns 2 1 3!read
  row cake 1 0 2!read
  row bill 14 3 25!write
step: The first row is at its end, and all three bills are written.
  row buns 2 1 3
  row cake 1 0 2
  row bill 14 3 25
```

The answers may also go back into the first row. Then its own `begin()` stands in that place, and each answer replaces the element it came from.

`std::transform` adds no elements. So the row for the answers has to be long enough from the start, and so does the second row. An empty row for the answers is a classic slip, and it is undefined behaviour.

```widget spot id=empty-bag
title: Nothing in the bag
prompt: Which line does the compiler refuse?
code:
  int tip = 2;
  auto a = [tip](int x) {
      return x + tip; };
  auto b = [](int x) {
      return x + tip; };
answer: 5
why: The brackets in line 4 are empty, so this lambda has never heard of tip.
why 3: Here tip is packed.
fixed: return x; };
```

You can now pack a value into a lambda, and let it work through one row or two. That is all you need for <<qid:cpp_exp_10>>.

```checkpoint
predict: What does this print?
  code:
    int oven = 180;
    auto show = [oven]() {
        std::cout << oven << ' ';
    };
    oven = 220;
    show();
    std::cout << oven;
  answer: 180 220
  why: The lambda has carried its copy since it was made. The box outside holds the 220.
fill: This lambda adds the box called fee. Pack that one box, by its name.
  code:
    int fee = 3;
    auto pay = [[[1]]](int x) {
        return x + fee;
    };
  blank: fee or &fee | the name
  wrong: x => x comes in through the parentheses with every call.
  wrong: = => That works too. Here, pack the one box, by its name.
  wrong: & => That works too. Here, pack the one box, by its name.
  wrong: 3 => Not the number. Pack the box, by its name.
  why: As a rule, what the lambda uses from the function around it has to be packed.
choose: You hand `std::transform` the `begin()` of the first row as the place for the answers. Where do they go?
  ( ) Into a new row | It makes no rows. It writes where you point.
  (x) Back into the first row | Yes. Each answer replaces its element.
  ( ) Behind the last element | It never makes a row longer.
```

## Recap {#exp.recap}

That was a steep climb. Sit down and have a bun.

- A template is a cutter: <<sec:cpp:exp.templates|One recipe, many types>>. Types can have blanks too: <<sec:cpp:exp.class-templates|Containers for any type>>.
- Every `new` wants its `delete`: <<sec:cpp:exp.heap|Shelves you must hand back>>.
- One key means one owner: <<sec:cpp:exp.unique-ptr|std::unique_ptr>>.
- `std::move` only gives permission: <<sec:cpp:exp.move|Moving instead of copying>>.
- Destructors run on the way out: <<sec:cpp:exp.errors|When something goes wrong>>.
- Members that look after themselves save you the work: <<sec:cpp:exp.move-constructor|A type that moves>>.
- The last one switches off the radio: <<sec:cpp:exp.shared-ptr|Several owners>>.
- A lock needs a name: <<sec:cpp:exp.threads|Two cooks, one bowl>>. A lambda needs a packed bag: <<sec:cpp:exp.transform|Lambdas that remember>>.

Try these next. The Experienced tier has ten questions, from <<qid:cpp_exp_01>> to <<qid:cpp_exp_10>>.
