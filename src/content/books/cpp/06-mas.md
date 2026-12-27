## Work done before the program runs {#mas.constexpr}

On Friday evening the baker works out how many boxes the wedding needs, and writes the number on his hand. On Saturday nobody does sums. He looks at his hand.

The compiler can work ahead like that. Put [[constexpr]] in front of a function, and it can run while your program is being built:

```cpp item id=bun-boxes
constexpr int boxes(int buns) {
    return (buns + 3) / 4;
}
```

```cpp body id=wedding uses=bun-boxes
constexpr int need = boxes(50);
std::array<int, need> labels{};
std::cout << labels.size();
```

```output
13
```

Fifty buns, four to a box, thirteen boxes, and a label for each. The length of a `std::array` has to be known before the program runs. Here a function works it out, and still it is in time.

The time when the compiler does its work is called compile time. Code that it can work out by then, down to a value, is a [[constant-expression|constant expression]]. `4 * 60` is one, and so is `boxes(50)`.

```widget scene id=early
title: Friday's work, Saturday's number
step: You want this answer early, so the compiler takes the call.
  expr constexpr int need = {boxes(50)};
  tile compiler "at work" new
step: It does the sum. 50 + 3 is 53, and 53 / 4 is 13.
  expr constexpr int need = {(50 + 3) / 4};
  tile compiler "at work"
step: Now the answer stands where the call was.
  expr constexpr int need = {13};
  tile compiler "done"
  tile program "ready to run" new
step: The program runs. The 13 is there already.
  tile program "running"
  box need int 13
```

### An order and a permission

In front of a box, `constexpr` is an order. The value must be ready at compile time, or there is no program.

In front of a function, it is a permission. The function can run early, and where C++ insists on a constant, it does. Elsewhere the compiler may choose. And with a value that only turns up at run time, the function runs then, like any other.

What about `const`? It says: do not write in this box. `constexpr` says more: the value is known at compile time.

And "known" is meant strictly:

```cpp body id=too-late uses=bun-boxes error="the value of 'buns' is not usable"
int buns = 50;
constexpr int need = boxes(buns);
```

You can see the 50. But `buns` is an ordinary box, and those can change. Write `constexpr int buns = 50;`, and all is well.

### Rounding up

Why the `+ 3`? With whole numbers, 50 / 4 is 12, and two buns would have to travel on somebody's lap. So add one less than a box holds, and then divide. This is [[ceiling-division|ceiling division]], a division that rounds up. When the buns fit exactly, nothing changes, because 3 more never fill another box. It works for counts, so from 0 upwards.

```widget predict id=early-and-late
title: One call early, one call late
prompt: What does this print?
given:
  constexpr int boxes(int buns) {
      return (buns + 3) / 4;
  }
code:
  constexpr int a = boxes(12);
  int late = 13;
  std::cout << a << ' '
            << boxes(late);
option: 4 4
  why: 12 buns fill three boxes exactly.
option: 3 4 (x)
  why: Yes. 13 needs one more box, and that call needs no constant.
option: 3, and then an error
  why: The last call may wait until the program runs.
```

```widget cell id=by-the-dozen
title: Eggs by the dozen
task: Write a constexpr function named eggs. It takes an int named dozens, and its one line returns how many eggs that is. A dozen is 12.
ctx: item
start: constexpr
key:
  constexpr int eggs(int dozens) {
      return dozens * 12;
  }
accept: constexpr int eggs(int dozens) { return 12 * dozens; }
accept: int constexpr eggs(int dozens) { return dozens * 12; }
accept: int constexpr eggs(int dozens) { return 12 * dozens; }
accept: constexpr int eggs(const int dozens) { return dozens * 12; }
accept: constexpr int eggs(const int dozens) { return 12 * dozens; }
accept: constexpr int eggs(int dozens) { return (dozens * 12); }
accept: constexpr int eggs(int dozens) { return (12 * dozens); }
accept: constexpr int eggs(int dozens) { return {dozens * 12}; }
accept: constexpr auto eggs(int dozens) { return dozens * 12; }
accept: constexpr auto eggs(int dozens) { return 12 * dozens; }
accept: constexpr int eggs(int dozens) noexcept { return dozens * 12; }
accept: constexpr int eggs(const int& dozens) { return dozens * 12; }
needs: constexpr
reject: int eggs(int dozens) { return dozens * 12; } => missing `constexpr`
reject: const int eggs(int dozens) { return dozens * 12; } => missing `constexpr`
reject: constexpr eggs(int dozens) { return dozens * 12; } => structure mismatch
reject: constexpr int eggs(int dozens) { return dozens * 13; } => structure mismatch
reject: constexpr int eggs(int dozens) { return dozens + 12; } => structure mismatch
reject: constexpr int eggs(int dozens) { return dozens / 12; } => structure mismatch
reject: constexpr int eggs(int dozens) { return dozens * 12 } => missing `;`
reject: constexpr int eggs(int dozens) { std::cout << dozens * 12; } => no `return`
reject: constexpr int eggs = dozens * 12; => structure mismatch
reject: constexpr void eggs(int dozens) { return dozens * 12; } => structure mismatch
reject: constexpr int eggs(int dozens) return dozens * 12; => structure mismatch
coach: ^(?![\s\S]*\bconstexpr\b)\s*const\b => const is the weaker word. Here it takes constexpr.
coach: ^(?![\s\S]*\bconstexpr\b) => One word is missing in front: constexpr.
coach: \b13\b => That is a baker's dozen. This one has 12.
coach: ^\s*constexpr\s+eggs => The type of what comes back is missing.
coach: \bvoid\s+eggs => A number comes back, so not void.
coach: \bcout\b => Hand the number back, and print nothing.
coach: \b(double|float)\b => Eggs come whole: int.
coach: ^(?![\s\S]*\bdozen\s*[={(])[\s\S]*(\(|return|\*)\s*(const\s+)?(int\s+)?dozen\b => Letter for letter: dozens.
coach: ^(?![\s\S]*(dozens\s*\*|\*\s*dozens))[\s\S]*(dozens|12)\s*[+/] => Multiply: each dozen has 12.
coach: ^[^{]*\)\s*return\b => The body stands in braces.
coach: \{\s*(dozens\s*\*\s*12|12\s*\*\s*dozens)\s*;?\s*\} => The word return is missing.
coach: (12|dozens)\s*\}\s*$ => The return line needs its own ;
miss: Fill this in: constexpr type name(type name) { return the sum; }
hint: Look at boxes.
says: Three dozen are 36, and the compiler can do the counting.
```

You can now let the compiler do a sum early, and round a division up. <<qid:cpp_mas_01>> wants both at once.

```checkpoint
predict: Four cakes fit in a van. What does this print?
  given:
    constexpr int vans(int cakes) {
        return (cakes + 3) / 4;
    }
  code:
    std::cout << vans(10);
  answer: 3
  why: 10 + 3 is 13, and 13 / 4 is 3. The last van is half empty.
choose: Can a `constexpr` function also run while the program runs?
  (x) Yes, with a value that is only known then | Yes. One function for both times.
  ( ) No, the compiler has used it up | It is a permission to run early, not a duty.
  ( ) Only without the word constexpr | The word does not get in the way.
spot: Which line does the compiler refuse?
  code:
    constexpr int a = 4;
    int b = 4;
    std::array<int, a> rye{};
    std::array<int, b> oat{};
  answer: 4
  why: b is an ordinary box, and it might change.
  why 3: a is constexpr, so its value is known early.
```

## Checks that cost nothing {#mas.static-assert}

The new baking tray is lovely. It is also two fingers wider than the oven. The baker finds out with forty buns on it.

Types have sizes too. Memory is counted in [[byte|bytes]], and [[sizeof]] says how many of them a type takes:

```cpp body id=three-sizes
std::cout << sizeof(char) << ' '
          << sizeof(int) << ' '
          << sizeof(double);
```

```output
1 4 8
```

On practically every computer a byte is 8 bits, and a bit is a 0 or a 1. A `char` always takes one byte. The other two numbers are the usual ones. C++ itself promises less: an `int` has at least 16 bits, and the rest depends on the machine and its compiler.

```widget scene id=ruler
title: Three types under the ruler
step: Eight bytes are the whole ruler. A char takes one, everywhere.
  meter char 1/8 new
step: An int usually takes four.
  meter char 1/8
  meter int 4/8 new
step: A double usually takes all eight.
  meter char 1/8
  meter int 4/8
  meter double 8/8 new
```

### Measure first

Say your program only works when an `int` has 4 bytes. Then do not hope for it. Let the compiler measure, with [[static-assert|static_assert]]. To assert is to claim something out loud.

```cpp body id=measured
static_assert(sizeof(int) == 4,
    "an int of 4 bytes, please");
std::cout << "it fits\n";
```

```output
it fits
```

First comes the question, then a comma, then the text you want to see when the answer is no. For a yes, nothing happens, and nothing of the check is left in the finished program. For a no, there is no program at all:

```cpp body id=wide-char error="a char is not that wide"
static_assert(sizeof(char) == 2,
    "a char is not that wide");
```

You may leave out the comma and the text. Then the compiler shows you what is wrong, but not why it matters. That is how relatives do it.

The check happens at compile time, so its question must be a constant expression. How many guests come today? The compiler cannot know that, and refuses the question itself. Ask it with an `if`, while the program runs.

One trap with `sizeof`. Ask it about a `std::vector`, and it measures only the small box itself, wherever that stands. It never looks at the shelf on the heap, so three loaves and three thousand give the same answer.

```widget predict id=two-checks
title: One of them says no
prompt: What do you get from this?
code:
  static_assert(sizeof(int) > 1,
      "wide");
  static_assert(sizeof(char) > 1,
      "narrow");
  std::cout << "ready";
option: ready
  why: For that, both have to be yes.
option: An error with the text wide
  why: An int usually has four bytes.
option: An error with the text narrow (x)
  why: Yes. 1 > 1 is false, so nothing is built.
```

```widget cell id=double-check
title: A double check
task: Write a static_assert that checks that the size of a double is 8. Its message is: eight bytes, please
ctx: fn void _q()
start: static_assert(
key:
  static_assert(
      sizeof(double) == 8,
      "eight bytes, please");
accept: static_assert(8 == sizeof(double), "eight bytes, please");
accept: static_assert((sizeof(double) == 8), "eight bytes, please");
reject: static_assert(sizeof(double) = 8, "eight bytes, please"); => `=` assigns
reject: static_assert(sizeof(double) == 8); => structure mismatch
reject: static_assert(double == 8, "eight bytes, please"); => structure mismatch
reject: static_assert(sizeof(double) == 64, "eight bytes, please"); => structure mismatch
reject: static_assert("eight bytes, please", sizeof(double) == 8); => structure mismatch
reject: static_assert(sizeof(double) == 8, eight bytes, please); => structure mismatch
reject: static_assert(sizeof(double) == 8, "eight bytes, please") => missing `;`
reject: static_assert(sizeof(double == 8), "eight bytes, please"); => structure mismatch
reject: assert(sizeof(double) == 8); => structure mismatch
reject: static_assert(sizeof(float) == 8, "eight bytes, please"); => structure mismatch
coach: static[\s-]*assert\b => One word, with an underscore: static_assert.
coach: ==\s*"\s*8\s*"|"\s*8\s*"\s*==|sizeof\s*\(\s*" => Only the message takes quotes.
coach: (^|[^_\w])assert\s*\( => That one checks at run time. Write static_assert.
coach: \)\s*=(?!=)|\b8\s*=(?!=) => One = stores. Ask with ==
coach: assert\s*\(\s*" => First the question, then the text.
coach: assert\s*\(\s*double\b|==\s*double\b => Measure the type with sizeof.
coach: sizeof\s*\(\s*double\s*== => Close the parentheses behind double.
coach: ==\s*64\b => That counts bits. sizeof counts bytes.
coach: assert\s*\(\s*sizeof\s*\(\s*(float|int|char)\b => The task asks about a double.
coach: ^[^"]*,\s*[Ee]ight => The message goes in quotes.
coach: assert\s*\([^",]*$ => A comma and the message are missing.
coach: sizeof\s*\(\s*double\s*\)\s*[!<>]= => It should be 8, so ask with ==
coach: ^[^",{]*" => A comma goes in front of the message.
coach: ,\s*"(?!eight bytes, please")[^"]*" => The message goes letter for letter.
coach: "\s*\)\s*$ => One mark is missing at the very end.
miss: Fill this in: static_assert(question, "text");
hint: Look at the first check.
says: Checked twice, if you count the title.
```

You can now stop the build when something you rely on is not so. <<qid:cpp_mas_02>> asks for one such check.

```checkpoint
choose: `sizeof(int)` gives 4. Four what?
  ( ) Digits | An int has room for more.
  ( ) Bits | Those are eight times as many.
  (x) Bytes | Yes. That is the unit of sizeof.
choose: When does `static_assert` check?
  (x) While the compiler does its work | Yes. The finished program knows nothing of it.
  ( ) When the program gets there | By then it is long decided.
  ( ) Each time a value changes | It checks once, and early.
spot: Which line does the compiler refuse?
  code:
    constexpr int trays = 6;
    int eggs = 40;
    static_assert(trays > 4, "few");
    static_assert(eggs > 4, "few");
  answer: 4
  why: eggs is an ordinary box, so its value is not known yet.
  why 3: trays is constexpr, so its value is known.
```

## Asking about a type {#mas.type-traits}

Buns are counted, and flour is weighed. The same person sells both. She looks at what lies on the counter, and then she knows what to do.

This function sells both, and looks first:

```cpp item id=counter
template <typename T>
void tell(const T& amount) {
    std::cout << amount;
    if constexpr (
        std::is_same_v<T, int>) {
        std::cout << " buns\n";
    } else {
        std::cout << " kilos\n";
    }
}
```

```cpp body id=two-sales uses=counter
tell(6);
tell(2.5);
```

```output
6 buns
2.5 kilos
```

`std::is_same_v<T, int>` is a question: is `T` the very same type as `int`? A question about a type is called a [[type-trait|type trait]]. Here the answer is `true` or `false`, and it is known at compile time. The header is `<type_traits>`, and there are dozens of such questions in it. `std::is_integral_v<T>` asks whether `T` is a type for whole numbers. There, `bool` and `char` count as well.

### One branch stays, one goes

With [[if-constexpr|if constexpr]], the compiler makes the choice, and it makes it for each `T` anew. It keeps the branch that fits. The other one is the [[discarded-branch|discarded branch]], and it is thrown out like eggshells. Only the first line says `constexpr`. The `else` stands alone.

```widget scene id=cut
title: Two calls, two cuts
step: The template has both branches. Which one is needed depends on T.
  tile buns "if T is int" new
  tile kilos "else" new
step: tell(6) makes T an int. The answer is yes, and the else falls away.
  expr {tell(6)};
  tile buns "if T is int" read
  tile kilos "else" gone
step: tell(2.5) makes T a double. The compiler starts again with both.
  expr {tell(2.5)};
  tile buns "if T is int" read
  tile kilos "else"
step: The answer is no. This time the other branch goes.
  expr {tell(2.5)};
  tile buns "if T is int" gone
  tile kilos "else" read
```

### Why not a plain if?

In `tell` a plain `if` would do. Both branches make sense for both types. Often one of them does not. A text can tell you its `size()`. Ask a 7 for its size, and the compiler puts its foot down. With a plain `if`, both branches are built for every `T`, also the one that will never run.

```widget spot id=both-stay
title: Ask a number for its size
prompt: Which line does the compiler refuse?
code:
  template <typename T>
  void show(const T& x) {
      if (
        std::is_same_v<T, int>) {
          std::cout << x;
      } else {
          std::cout << x.size();
      }
  }
  int main() {
      show(7);
  }
answer: 7
why: A plain if keeps both branches, so this one has to compile too. And an int has no size().
why 3: The cause is here. With if constexpr, line 7 would be dropped for an int.
why 11: A fine call. It only brings the trouble to light.
```

A discarded branch may hold what makes no sense for this `T`. That is the whole point of `if constexpr`. It has two limits. It works like this inside a template only, where the branch depends on `T`. Elsewhere, both branches have to compile. And even a discarded branch has to look like C++, with all its braces and semicolons.

```widget predict id=which-word
title: Two answers from one template
prompt: Nothing goes in, so the call says what T is. What does this print?
given:
  template <typename T>
  std::string kind() {
      if constexpr (
          std::is_integral_v<T>) {
          return "count";
      } else {
          return "weigh";
      }
  }
code:
  std::cout << kind<double>()
            << ' '
            << kind<char>();
option: count weigh
  why: Is double a type for whole numbers?
option: weigh count (x)
  why: Yes. For this question, a char is a small whole number.
option: weigh weigh
  why: A fair guess for char. But look again at who counts as whole.
```

You can now let a template do one thing for one type and something else for the rest. <<qid:cpp_mas_04>> asks for that.

```checkpoint
choose: What does `std::is_same_v<T, int>` give you?
  ( ) The type int, or nothing | It is a question, so an answer comes back.
  (x) true or false | Yes. And it is known at compile time.
  ( ) A copy of T, turned into an int | It changes nothing. It only asks.
predict: What does this print?
  given:
    template <typename T>
    void price(const T& x) {
        if constexpr (
            std::is_integral_v<T>) {
            std::cout << "each ";
        } else {
            std::cout << "by kg ";
        }
    }
  code:
    price(1.5);
    price(3);
  answer: by kg each
  why: 1.5 is a double, so its call keeps the else. 3 is an int.
choose: When does `if constexpr` choose its branch?
  (x) At compile time, once for each type | Yes. The program holds only what was kept.
  ( ) At run time, on every call | That is the plain if.
  ( ) At run time, on the first call | By then the other branch is long gone.
```

## Functions that step aside {#mas.sfinae}

There is a note in the shop window: "Helper wanted. Must own a bicycle." If you have none, nobody shouts at you. You read the note and walk on.

A template can hang up such a note. Then a wrong type is turned away at the door, or another function takes the call. Here are two functions called `pack`. The first one only wants whole numbers.

```cpp item id=two-packers
template <typename T,
    std::enable_if_t<
        std::is_integral_v<T>,
        int> = 0>
void pack(T n) {
    std::cout << n << " bagged, ";
}
void pack(double kg) {
    std::cout << kg << "kg boxed";
}
```

```cpp body id=who-packs uses=two-packers
pack(3);
pack(2.5f);
```

```output
3 bagged, 2.5kg boxed
```

### Who gets the call?

When several functions share a name, C++ lines them up for each call. Those that cannot take the values are out. Of the others, the best fit gets the call. This is [[overload-resolution|overload resolution]].

The 3 is an `int`. The template takes it as it is. The other function would first have to turn it into a `double`, so it fits less well. Then why does the template not get the `2.5f` too? It has a blank for any type, so it would take a `float` as it is. The note stops it.

### Reading the note

```widget anatomy id=the-note
title: The head of a choosy template
because: fragment
code:
  template <typename T,
      std::enable_if_t<
          std::is_integral_v<T>,
          int> = 0>
piece: template <typename T, | the usual start | T is filled in from the call. One more blank follows.
piece: std::enable_if_t< | the note | It takes a question and a type.
piece: std::is_integral_v<T>, | the question | Is T a type for whole numbers?
piece: int> | the type | You get it for a yes only.
piece: = 0> | a value | It fills the second blank, so that no caller has to.
```

[[enable-if|std::enable_if_t]] lives in `<type_traits>` too. Watch what becomes of the second blank. For the 3, `T` is `int`, and the answer is yes. The note turns into the type behind the comma, so the blank reads `int = 0`. That is a number, and it is never used.

For the `2.5f` the answer is no, and the note turns into nothing. A blank with no type in front of the `= 0` is not C++. So the head of the template cannot be written for this `T`. That is a [[substitution-failure|substitution failure]], and C++ does not call it an error. The function steps out of the line, and the others stay. People say SFINAE, short for "substitution failure is not an error". Say "sfee-nay". It sounds like a Greek island, and some days you will wish it were one.

```widget scene id=line-up
title: Two candidates, two calls
step: Two functions called pack are in the line.
  expr {pack(3)};
  tile whole "pack(T), whole only" new
  tile double "pack(double)" new
step: T is int, so the note says yes. This one takes the 3 as it is, and gets the call.
  expr {pack(3)};
  tile whole "pack(T), whole only" read
  tile double "pack(double)"
step: The next call. Now T would be float. Is that a type for whole numbers?
  expr {pack(2.5f)};
  tile whole "pack(T), whole only" read
  tile double "pack(double)"
step: No. The head cannot be written, so the template steps out. No error, no shouting.
  expr {pack(2.5f)};
  tile whole "pack(T), whole only" gone
  tile double "pack(double)"
step: One is left. It turns the float into a double, and that fits. All this is settled before the program runs.
  expr {pack(2.5f)};
  tile double "pack(double)" read
```

This forgiveness has limits. Only the head counts, so a mistake in the body is still an error. And if nobody is left in the line, that is an error as well:

```widget predict id=nobody-left
title: Alone in the line
prompt: This time there is no second function. What do you get?
given:
  template <typename T,
      std::enable_if_t<
          std::is_integral_v<T>,
          int> = 0>
  T one_more(T n) {
      return n + 1;
  }
code:
  std::cout << one_more(9.0);
option: 10
  why: For the int 9 it would. But 9.0 has a point.
option: Nothing at all
  why: Stepping aside is quiet. An empty line is not.
option: An error, because no function fits (x)
  why: Yes. T would be double, so the only candidate steps out. g++ says: no matching function.
```

C++20, the next edition of the language, says all this in plainer words, with [[concepts]]. This book and its exercises stay with C++17. But if you meet a concept one day, you will know what it is for.

You can now read a template that chooses its types. In <<qid:cpp_mas_03>> you hang up a note of your own.

```checkpoint
choose: For some type, the head of a template cannot be written. What does C++ do?
  ( ) It stops with an error | Only if no other function can take the call.
  (x) It leaves the template out, and looks at the others | Yes. That is SFINAE.
  ( ) It picks another type that fits | T comes from the call. C++ does not shop around.
choose: The head fits, so the template gets the call. But its body has a mistake for this type. What now?
  ( ) It steps aside after all | Only a head that cannot be written does that.
  (x) You get an error | Yes. Only the head counts when C++ chooses.
  ( ) The next function takes over | The choice is made, and it stays.
spot: Whole numbers should go in a bag, but this prints box. Which line is to blame?
  code:
    template <typename T,
        std::enable_if_t<
            !std::is_integral_v<T>,
            int> = 0>
    void put(T n) {
        std::cout << "bag";
    }
    void put(double kg) {
        std::cout << "box";
    }
    int main() { put(3); }
  answer: 3
  why: The ! turns the question round. Now the first put wants everything but whole numbers.
  because: wrong result
  fixed: std::is_integral_v<T>,
```

## Where data may sit {#mas.alignment}

One and four make five. Usually.

```cpp item id=slip
struct Slip {
    char shelf = 'B';
    int buns = 6;
};
```

```cpp body id=eight uses=slip
std::cout << sizeof(Slip);
```

```output
8
```

One byte for the `char`, four for the `int`. Who ate the other three?

Nobody. Think of a storeroom with marks painted on the shelf. A big crate may only stand at a mark, so that the trolley fits under it. A jar may stand anywhere. In memory, the marks are numbers. Every byte has one, and a type may only start at certain of them. This rule is its [[alignment]]. On common machines an `int` starts at a multiple of 4, and a `double` at a multiple of 8. `alignof(int)` tells you.

The reason is the processor, the part of the computer that does the sums. It reads data best from such places, and some processors refuse to read it from anywhere else.

```widget scene id=shelf-marks
title: Eight bytes for a Slip
step: Each line here is four bytes long. So the marks for an int are at 0 and 4.
  grid slip 2x4
  tile shelf "waits" new
  tile buns "waits" new
step: The char comes first. It may stand anywhere, so it takes byte 0.
  grid slip 2x4 on=0
  tile shelf "byte 0" write
  tile buns "waits"
step: Now the int. Byte 1 is free, but it is no mark. Neither are 2 and 3.
  grid slip 2x4 seen=0 on=1-3
  tile shelf "byte 0"
  tile buns "waits"
  tile gap "bytes 1 to 3" new
step: At 4 there is a mark. The int takes 4 to 7, and the gap stays empty.
  grid slip 2x4 seen=0 on=4-7
  tile shelf "byte 0"
  tile buns "bytes 4 to 7" write
  tile gap "bytes 1 to 3"
```

The gap is called [[padding]]: bytes that belong to the object and hold nothing. There can be some at the end too. In a row of slips, the next one has to start at a mark as well. That is why the size of a type is always a multiple of its alignment.

Members like these stay in the order you wrote them. So the order can cost you something:

```widget predict id=three-fields
title: Pack it badly
prompt: What does this print on a common machine?
given:
  struct Label {
      char shelf;
      int grams;
      char oven;
  };
code:
  std::cout << sizeof(Label);
option: 6
  why: That is what the members need. Where may grams start?
option: 8
  why: Up to the end of grams, it is. One more char follows.
option: 12 (x)
  why: Yes. Three bytes of gap in front of grams, and three behind oven.
```

Put `grams` first, and the two small ones share the space behind it. Then it is 8. For one label that hardly matters. For ten million labels, that saves forty million bytes.

### Asking for a better place

Some tools want more than the type asks for. You will meet one later in this chapter. For them there is [[alignas]]:

```cpp item id=sheet
struct alignas(16) Sheet {
    int cups[2] = {4, 4};
};
```

```cpp body id=sixteen uses=sheet
std::cout << alignof(Sheet) << ' '
          << sizeof(Sheet);
```

```output
16 16
```

Every `Sheet` now starts at a multiple of 16. Two ints need 8 bytes, and the rest is padding. The number has to be a power of two, such as 8, 16 or 32. You can ask for more than the type needs, but not for less.

Mind the place of the word. In front of `struct`, it looks every bit as good:

```widget spot id=too-early
title: One word too early
prompt: g++ builds this, but it ignores a wish and warns you. Which line?
code:
  alignas(16) struct Tray {
      int buns[2] = {3, 3};
  };
  Tray t;
answer: 1
why: The wish has to stand between struct and the name. Out here, g++ drops it, and Clang does not even build it.
because: warning
fixed: struct alignas(16) Tray {
```

You can now say where the missing bytes are, and ask for a better place. <<qid:cpp_mas_05>> wants exactly that.

```checkpoint
predict: What does this print on a common machine?
  given:
    struct Jar {
        int grams;
        char lid;
    };
  code:
    std::cout << sizeof(Jar);
  answer: 8
  why: 4 and 1, and three bytes at the end. The next Jar in a row must start at a mark too.
choose: A whole struct should start at a multiple of 16. Where does `alignas(16)` go?
  ( ) In front of struct | There, g++ ignores it, and Clang refuses it.
  (x) Between struct and the name | Yes. It belongs to the type.
  ( ) Behind the closing brace | By then the type is finished.
choose: What is padding?
  (x) Bytes that hold nothing | Yes. They push the next thing to its mark.
  ( ) Room for more elements later | A struct has no later. Its size is fixed.
  ( ) A copy, for safety | C++ keeps none.
```

## Three numbers, one position {#mas.flat-index}

The café has ordered three crates. Each holds two trays, and on each tray lie five buns. Then the baker misses his ring. "Crate 2, tray 1, bun 3," he says after some thought. He counts from 0, like you.

You can find a cell in a table with rows and columns. This one has three directions. A table is called a [[tensor]] when you do not want to say how many it has. In memory it is still one long row: crate after crate, in each crate tray after tray, and on each tray bun after bun.

```cpp body id=which-bun
int at = 2;        // the crate
at = at * 2 + 1;   // the tray
at = at * 5 + 3;   // the bun
std::cout << at;
```

```output
28
```

Read it as a walk past everything that stands in front. Two crates of two trays make four trays, and one more tray makes five. Five trays of five buns make 25 buns, and three more bring you to the ring.

Look at the last two steps. They have the same shape: times the next size, plus the next index. This is [[horner-form|Horner form]], named after an English schoolmaster. Others had the idea centuries before him. Four directions? One more step like these. On a single line, what you have so far goes in parentheses: `(2 * 2 + 1) * 5 + 3`.

And the number of crates? It is not in there. You need it to know where to stop, and not to find a bun.

```widget scene id=fold-index
title: The way to the ring
step: Thirty buns. Each line is a tray, and two lines make a crate. The ring is in the lit bun.
  grid buns 6x5 at=5,3
step: Start with the crate. Two whole crates stand in front of yours.
  expr {2}
  grid buns 6x5 on=0-19
step: Count them in trays. Two in each crate makes four.
  expr {2 * 2} + 1
  grid buns 6x5 on=0-19
step: One more tray in your own crate. Five full trays to walk past.
  expr 2 * 2 {+ 1}
  grid buns 6x5 on=20-24 seen=0-19
step: Now count in buns. Five on each tray makes 25.
  expr {5 * 5} + 3
  grid buns 6x5 on=0-24
step: Three more on your own tray, and here it is.
  expr 5 * 5 {+ 3}
  grid buns 6x5 at=5,3 seen=0-27
```

```widget predict id=another-order
title: The next order
prompt: Two crates, three trays in each, four buns on a tray. Where is bun 2 on tray 0 of crate 1?
code:
  int at = 1;
  at = at * 3 + 0;
  at = at * 4 + 2;
  std::cout << at;
option: 6
  why: One crate is more than one tray. How many trays stand in front?
option: 14 (x)
  why: Yes. Three trays of four buns, and two more.
option: 23
  why: That is the very last bun of the order.
```

### How far is one step?

The next bun is one place further. The next tray is 5 places further, and the next crate 2 * 5, so 10. Such a distance is called a [[stride]]. In this order the last index has stride 1, so its neighbours touch. Remember that. In three sections it will save you a lot of stairs.

### The same picture, twice

A colour picture is a tensor too. It has a height H, a width W and three channels C: how red, how green and how blue each dot is. Which direction comes first? Two orders are common, and they are named by their letters. With [[chw-hwc|CHW]], all the red comes first, then all the green, then all the blue. With HWC, each dot keeps its three colours together. In CHW the channel is your crate, the row is your tray, and the column is your bun.

```widget scene id=planes
title: Two dots, six numbers
step: A tiny picture: one row with two dots. Each dot has a red, a green and a blue number.
  row left r1 g1 b1
  row right r2 g2 b2
step: CHW goes colour by colour. First the red of both dots, then the green, then the blue.
  row left r1!read g1 b1
  row right r2!read g2 b2
  tile CHW "r1 r2 g1 g2 b1 b2" new
step: HWC goes dot by dot. The same six numbers, in another order.
  row left r1!read g1!read b1!read
  row right r2 g2 b2
  tile HWC "r1 g1 b1 r2 g2 b2" new
```

Neither is the right one. But take one for the other, and you get no warning. The program runs, and paints you something for a museum of modern art.

You can now find any place in a tensor, however many directions it has. That is <<qid:cpp_mas_06>>.

```checkpoint
predict: A block has 2 by 3 by 4 numbers. This finds the place of 1, 2, 3. What does it print?
  code:
    int at = 1;
    at = at * 3 + 2;
    at = at * 4 + 3;
    std::cout << at;
  answer: 23
  why: 1 * 3 + 2 is 5, and 5 * 4 + 3 is 23. That is the last of 24 places.
choose: A tensor lies in row-major order. Which element is the next one in memory?
  ( ) The one with the first index plus 1 | That is the longest step of all.
  (x) The one with the last index plus 1 | Yes. It has stride 1.
  ( ) None, they are spread out | They stand side by side, in one row.
spot: Two crates, three trays in each, four buns on a tray. This prints 9 instead of 13. Which line is to blame?
  code:
    int crate = 1;
    int tray = 0;
    int bun = 1;
    int at = crate * 2 + tray;
    at = at * 4 + bun;
    std::cout << at;
  answer: 4
  why: This counts trays, so it needs the trays in a crate, 3. The 2 is the number of crates.
  why 5: Four buns on a tray. That is right.
  because: wrong result
  fixed: int at = crate * 3 + tray;
```

## Room before you need it {#mas.capacity}

The baker books a hall for fifty guests. He opens the door to have a look, and it is empty. A booking is not a party.

Now think of a vector. When its shelf is full, it takes a longer one and carries everything over. How many elements fit before that happens is its [[capacity]]. And [[reserve]] books places ahead:

```cpp body id=booked
std::vector<int> cups;
cups.reserve(50);
cups.push_back(7);
std::cout << cups.size() << '\n';
if (cups.capacity() >= 50) {
    std::cout << "booked";
}
```

```output
1
booked
```

One element, and room for at least fifty. You may get a little more than you asked for, so do not count on the exact number. Until the fifty places are filled, no `push_back` has to carry anything. That saves work. It also keeps pointers and references to the elements good, because they stay where they are.

```widget scene id=room
title: Five cups, with and without a booking
step: One cup each. ahead has booked four places. In this picture, a full vector doubles. Others grow in other steps.
  meter plain 1/1 new
  meter ahead 1/4 new
step: The second cup. plain is full, so it carries one cup to a longer shelf.
  meter plain 2/2 write
  meter ahead 2/4
step: The third cup. plain is full again. Now it carries two.
  meter plain 3/4 write
  meter ahead 3/4
step: The fourth cup. There is room in both.
  meter plain 4/4
  meter ahead 4/4
step: The fifth. Now both have to move. A booking is no limit, and too small a one does no harm.
  meter plain 5/8 write
  meter ahead 5/8 write
```

How much a full vector grows is up to the library. All of them grow in big steps, so that the carrying does not eat up the day. So call `reserve` once, before the loop, when you know how many will come or have a good guess. Do not call it again for each single guest. That can spoil those big steps.

### Booked is not seated

`reserve` does not touch the size. In an empty vector, `cups[0]` is undefined behaviour, even with fifty places booked. There is a chair, but nobody sits on it.

[[resize]] is the other one. It does change the size. `resize(50)` on an empty vector of ints seats fifty elements at once, all of them 0. The two names look alike, and here is what happens when you take the wrong one:

```widget spot id=double-booked
title: Three guests, six chairs
prompt: Somebody wants three elements, but this prints 6. Which line is to blame?
code:
  std::vector<int> v;
  v.resize(3);
  for (int k = 0; k < 3; ++k) {
      v.push_back(7);
  }
  std::cout << v.size();
answer: 2
why: resize puts three zeros in, and the loop adds three more. It should say reserve.
why 4: push_back does what it always does. But who was there before?
because: wrong result
fixed: v.reserve(3);
```

```widget predict id=small-booking
title: More guests than booked
prompt: What does this print?
code:
  std::vector<int> pies;
  pies.reserve(2);
  for (int k = 0; k < 3; ++k) {
      pies.push_back(k);
  }
  std::cout << pies.size();
option: 2
  why: That was the booking. How many came?
option: 3 (x)
  why: Yes. The vector grew when it had to. Only the elements count.
option: 5
  why: reserve adds no elements, so there is nothing to add the three to.
```

You can now give a vector room before it needs it. That is all <<qid:cpp_mas_07>> wants.

```checkpoint
predict: What does this print?
  code:
    std::vector<int> v;
    v.reserve(100);
    std::cout << v.size();
  answer: 0
  why: A hundred places, and all of them empty.
choose: `resize(5)` on an empty vector. What do you have then?
  (x) Five elements | Yes. For int, five zeros.
  ( ) No elements, and room for five | That would be reserve(5).
  ( ) Five elements with no value | resize gives new elements a value. For an int that is 0.
spot: Four bags are wanted, but this prints 8. Which line is to blame?
  code:
    std::vector<int> bags(4);
    for (int k = 0; k < 4; ++k) {
        bags.push_back(k);
    }
    std::cout << bags.size();
  answer: 1
  why: The 4 in parentheses makes four elements at once. The loop adds four more.
  why 3: This adds one bag each time, as it should.
  because: wrong result
  fixed: std::vector<int> bags;
```

## Looking without copying {#mas.views}

You may stand at the shop window as long as you like. You need not buy the cake, and nobody bakes a second one for you to look at.

[[string-view|std::string_view]], from the header `<string_view>`, is such a window onto a text. It holds no letters of its own, only a pointer to the first one and a length.

```cpp item id=shop-sign
void sign(std::string_view s) {
    std::cout << s << ' '
              << s.size() << ' ';
}
```

```cpp body id=two-signs uses=shop-sign
std::string cake = "plum cake";
sign(cake);
sign("tea");
```

```output
plum cake 9 tea 3
```

Why not `const std::string&`, as before? For `cake` that would be as good. But `"tea"` is a literal and not a `std::string`. So C++ would build a string for it first, and copy the letters. A view takes both as they are. It is so small that you hand it over by value, without an `&`.

Because it looks at things that belong to somebody else, it is called a [[non-owning-view|non-owning view]]. You can move the window along, and the text does not notice. `substr` of a view gives you another view, and copies no letters:

```cpp body id=two-windows
std::string shop = "peach";
std::string_view all = shop;
auto view = all.substr(0, 3);
std::cout << view << ' ';
view = all.substr(1, 4);
std::cout << view;
```

```output
pea each
```

```widget scene id=window
title: The window moves, the text stays
step: view looks at the first three letters. It holds a pointer to the p, and the length 3.
  expr view = {all.substr(0, 3)};
  row shop p!read e!read a!read c h
  label view -> shop[0] new
step: The window moves on, and grows by one. Not one letter was copied.
  expr view = {all.substr(1, 4)};
  row shop p e!read a!read c!read h!read
  label view -> shop[1]
step: Now suppose that shop goes away, and the window stays.
  row shop _ _ _ _ _
  label view -> shop[1]
step: view still holds its pointer and its 4. But there is nothing left to look at.
  row shop _ ?!read ?!read ?!read ?!read
  label view -> shop[1]
```

### When the shop moves out

A window does not keep the shop alive. When the text is gone, the view looks into an empty room, and reading it is undefined behaviour. That it only reads does not make it safe. The usual slip is a view of a text that is on its way:

```widget spot id=empty-window
title: Too quick for a window
prompt: One of these views looks at a text that is gone. Which line makes it?
code:
  std::string top = "plum";
  std::string_view a = top;
  std::string_view b = top + "s";
  std::cout << a;
  std::cout << b;
answer: 3
why: top + "s" is a temporary. It is gone at the end of this line, and b still looks at it.
why 2: top is still there at the end, so this window is safe.
why 5: Here the trouble shows. Where did it begin?
because: danger
fixed: std::string b = top + "s";
```

As a parameter, a view is fine, because the text of the caller lasts as long as the call. Think twice before you store one or return one. A text in quotes is always safe to look at. It stays until the program ends.

### Counting

A view has a `begin()` and an `end()`, like a vector. So the algorithms that only look work on it too. `std::sort` does not, because it would move letters that belong to somebody else. One is still missing in your collection. [[std-count|std::count]], from `<algorithm>`, counts the elements that are equal to a value:

```cpp body id=five-stars
std::vector<int> v = {5, 3, 5};
std::cout << std::count(
    v.begin(), v.end(), 5);
```

```output
2
```

In a text, the elements are characters. So the value goes in single quotes.

```widget predict id=banana-bread
title: Count the a
prompt: What does this print?
code:
  std::string_view s =
      "banana bread";
  std::cout << std::count(
      s.begin(), s.end(), 'a');
option: 3
  why: Those are in the banana. Read on.
option: 4 (x)
  why: Yes. Three in the banana, and one in the bread.
option: 12
  why: That is the length, space and all.
```

You can now read a text without a copy, and count in it. <<qid:cpp_mas_10>> puts the two together.

```checkpoint
choose: What does a `std::string_view` hold?
  ( ) A copy of the letters | Then it would be a std::string.
  (x) A pointer and a length | Yes. That is all, so it is cheap to hand over.
  ( ) The text, until the view goes | It owns nothing, and keeps nothing alive.
spot: The caller gets a view of a text that is gone. Which line hands it out?
  code:
    std::string_view hours() {
        std::string s = "8 to 6";
        return s;
    }
  answer: 3
  why: s goes at the closing brace, and the view stays behind. A text in quotes stays. Or let the function return a std::string.
  why 2: An ordinary text, and a fine one. How long does it live?
  because: danger
  fixed: return "8 to 6";
predict: What does this print?
  code:
    std::string_view s = "pepper";
    std::cout << std::count(
        s.begin(), s.end(), 'p');
  answer: 3
  why: One at the start, and two in the middle.
```

## Why loop order matters {#mas.cache}

The flour is down in the cellar. Nobody runs down for one spoonful, comes up, and runs down again for the next. You carry up a whole bag, and then you dip into it.

For the processor, memory is the cellar: a long way off. So it has a [[cache]] close by, which is small and fast. And as a rule it does not fetch a single number. It brings up a whole [[cache-line|cache line]], on most machines 64 bytes. A `float` usually has 4 bytes, so that is 16 of them, side by side.

Now it matters where the next number lies. Here is a table with 4 rows of 16, added up twice:

```cpp body id=two-walks
std::vector<float> m(64, 0.5f);
float along = 0.0f;
for (int r = 0; r < 4; ++r) {
    for (int c = 0; c < 16; ++c) {
        along += m[r * 16 + c];
    }
}
float down = 0.0f;
for (int c = 0; c < 16; ++c) {
    for (int r = 0; r < 4; ++r) {
        down += m[r * 16 + c];
    }
}
std::cout << along << ' ' << down;
```

```output
32 32
```

The same numbers, the same sum. Only two lines have changed places. The first pair of loops walks along the rows, the second one down the columns. Watch what that does to your legs. The toy cache in this picture holds one line only.

```widget scene id=lines
title: Trips to the cellar
step: 64 floats, and each row is one cache line. The toy cache is still empty.
  grid m 4x16
  tile trips 0 new
step: Along the row. For the first float, the whole line comes up. One trip.
  grid m 4x16 at=0,0 on=0-15
  tile trips 1 write
step: The next 15 are up here already. No trip at all.
  grid m 4x16 at=0,15 on=0-15
  tile trips 1
step: Each row costs one trip. The whole table costs four.
  grid m 4x16 at=3,15 on=48-63 seen=0-47
  tile trips 4 write
step: Now we start again, down a column. One float from row 0, the next from row 1. Two floats, two trips.
  grid m 4x16 at=1,0 on=16-31 seen=0
  tile trips 2 write
step: It goes on like that. Each float needs a line that is not up here. That makes 64 trips.
  grid m 4x16 at=3,15 on=48-63 seen=0-47
  tile trips 64 write
```

Four trips against 64. But those are the numbers of the toy. A real cache holds many lines. This little table fits in it whole, and you would notice nothing. With a table of many millions of numbers, you may well notice. How much? That depends on the machine, so do not guess. Measure.

### Neighbours first

What you use together should lie together, and you should use it in that order. This is called [[locality]].

For loops inside loops, it gives you a rule of thumb for the [[loop-order|loop order]]. Look at the index, `r * 16 + c`. The counter at the end, `c`, is not multiplied by anything. It has stride 1, so its neighbours touch. That one belongs in the innermost loop. With three loops it is the same.

You will get no complaint if you choose the other order. The answer is right, after all. It only takes its time. (With one statement inside, a loop needs no braces. Here is one without.)

```widget spot id=zigzag
title: Right, but with sore feet
prompt: This adds up a table of 8 by 8. The sum is right, but the innermost loop jumps 8 floats each time. Which line makes it jump?
given:
  std::vector<float> m(64, 0.5f);
code:
  float all = 0.0f;
  for (int a = 0; a < 8; ++a)
      for (int b = 0; b < 8; ++b)
          all += m[b * 8 + a];
answer: 4
why: b runs in the innermost loop, and here it is multiplied by 8. Let it stand alone at the end.
why 3: This loop only counts. What does line 4 do with the b?
because: danger
fixed: all += m[a * 8 + b];
```

You can now put loops in an order that saves trips. <<qid:cpp_mas_09>> does it with three of them.

```checkpoint
choose: A big table lies in memory row after row. Which walk fetches fewer cache lines?
  (x) Along the rows | Yes. Each line is used up before the next one comes.
  ( ) Down the columns | In a wide table, each step lands in another line.
  ( ) Both the same | The sum is the same. The trips are not.
choose: How many floats of 4 bytes fit in a line of 64 bytes?
  ( ) 4 | That is the size of one float.
  (x) 16 | Yes. 64 / 4.
  ( ) 64 | That would be one byte each.
choose: The index is `row * width + col`. Which counter belongs in the innermost loop?
  ( ) row, because it stands first | One step of row jumps over a whole width.
  (x) col, because its neighbours touch | Yes. It has stride 1.
  ( ) Either, C++ sorts that out | Compilers sometimes do. Do not count on it.
```

## Eight at a time {#mas.simd}

An egg slicer has ten wires. You press once, and the whole egg is in slices.

Many processors have a slicer for numbers. You press once, and all eight are done. This is called [[simd|SIMD]], for "single instruction, multiple data".

Read this section as you would watch a cooking show. The book has done the running. Further down it says who can cook along.

```cpp body id=double-up flags=avx2
float in[8] = {1, 2, 3, 4,
               5, 6, 7, 8};
float out[8] = {};
__m256 x = _mm256_loadu_ps(in);
__m256 two = _mm256_set1_ps(2.0f);
__m256 y = _mm256_mul_ps(x, two);
_mm256_storeu_ps(out, y);
std::cout << out[0] << ' '
          << out[7];
```

```output
2 16
```

A processor works on what is in its registers, a few places of its own. A [[vector-register|vector register]] is a wide one. `__m256` is a box for 256 bits, so for eight floats side by side, 32 bits each. The set of instructions for it is called AVX.

A function such as `_mm256_mul_ps` is an [[intrinsic]]. It stands for an instruction of the processor, mostly for a single one. Such functions come from `<immintrin.h>`, and they belong to the compiler, not to C++ itself. Load, work, store: nearly all such code has this shape.

```widget scene id=lanes
title: One press, eight answers
step: Eight floats lie in memory.
  tile in "1 2 3 4 5 6 7 8" new
step: Load. All eight go into the register x at once.
  tile in "1 2 3 4 5 6 7 8" read
  tile x "1 2 3 4 5 6 7 8" new
step: The box called two holds eight copies of the 2.
  tile in "1 2 3 4 5 6 7 8"
  tile x "1 2 3 4 5 6 7 8"
  tile two "2 2 2 2 2 2 2 2" new
step: One instruction. Each number in x meets the one at its place in two. All eight answers come together.
  tile x "1 2 3 4 5 6 7 8" read
  tile two "2 2 2 2 2 2 2 2" read
  tile y "2 4 6 8 10 12 14 16" new
step: Store. The eight answers go back to memory.
  tile y "2 4 6 8 10 12 14 16" read
  tile out "2 4 6 8 10 12 14 16" write
```

```widget anatomy id=load-line
title: An ugly name, taken apart
given: float in[8] = {};
code: __m256 x = _mm256_loadu_ps(in);
piece: __m256 | the type | A register for eight floats. Two underscores in front.
piece: x = | the name | As for any box.
piece: _mm256 | the family | Tools for 256 bits. One underscore this time.
piece: _loadu | the job | Load, from any address. The u is explained below.
piece: _ps | the kind of number | Several floats, packed side by side.
piece: (in) | from where | A pointer to the first of the eight.
piece: ; | the semicolon | An old friend, among all that.
```

### What the u is for

The u in `loadu` and `storeu` means unaligned. An [[unaligned-load|unaligned load]] takes eight floats from any address. Without the u, the address must be a multiple of 32. Otherwise the program will often stop on the spot. So use the forms with the u, unless you have made sure of the place, as `alignas(32) float in[8];` does.

```widget spot id=off-the-mark
title: Off the mark
prompt: Which line may stop the program?
code:
  float in[9] = {};
  float* p = &in[1];
  __m256 a = _mm256_loadu_ps(p);
  __m256 b = _mm256_load_ps(p);
answer: 4
why: There is no u in it, so it wants a multiple of 32. Nothing promises that for p.
why 2: Pointing at the second float is fine. The question is who reads from there.
why 3: The u is there, so any address will do.
because: danger
fixed: __m256 b = _mm256_loadu_ps(p);
```

### Who can cook along?

AVX belongs to processors from Intel and AMD, and most of theirs from the last ten years have it. A newer Mac and a phone have other chips, with a SIMD of their own. There, this program is not even built. You did nothing wrong, and neither did they.

On the right processor, g++ and Clang want one more switch, `-mavx`. Leave it out, and g++ refuses:

```cpp body id=no-switch error="target specific option mismatch"
float in[8] = {};
__m256 x = _mm256_loadu_ps(in);
```

Only use the switch when you know that your processor has AVX. Its maker's web page tells you. Without AVX, the program stops on the spot. On Windows, with some versions of g++, even good code may stop. If in doubt, watch.

Now the best part. With the switch `-O3`, compilers often turn a plain loop into such code on their own. So write the plain loop first. You have known how since chapter 2. Then measure.

You can now read a load, a sum and a store, and say what each of them does. <<qid:cpp_mas_08>> has the same three steps, and the page checks your answer without running it.

```checkpoint
choose: How many floats are in a `__m256`?
  ( ) 4 | That many fit in half of it.
  (x) 8 | Yes. 8 times 32 bits are 256.
  ( ) 256 | Those are the bits.
choose: What does the u in `loadu` allow?
  (x) Any address | Yes. Without it, only multiples of 32.
  ( ) Any number of floats | It is always eight.
  ( ) Any type | The ps at the end says floats.
predict: sub takes the second away from the first. What does this print?
  code:
    float in[8] = {9, 8, 7, 6,
                   5, 4, 3, 2};
    float out[8] = {};
    __m256 x = _mm256_loadu_ps(in);
    __m256 d = _mm256_set1_ps(2.0f);
    _mm256_storeu_ps(out,
        _mm256_sub_ps(x, d));
    std::cout << out[0] << ' '
              << out[7];
  answer: 7 0
  why: 2 goes off each of the eight. 9 - 2 is 7, and 2 - 2 is 0.
```

## Recap {#mas.recap}

You are at the top. Enjoy the view.

- `constexpr` lets a sum be done early: <<sec:cpp:mas.constexpr|Work done before the program runs>>.
- `static_assert` stops the build on a no: <<sec:cpp:mas.static-assert|Checks that cost nothing>>.
- `if constexpr` keeps one branch: <<sec:cpp:mas.type-traits|Asking about a type>>. `std::enable_if_t` can send a function out of the line: <<sec:cpp:mas.sfinae|Functions that step aside>>.
- Members start at their marks, and padding fills the gaps: <<sec:cpp:mas.alignment|Where data may sit>>.
- Times the next size, plus the next index: <<sec:cpp:mas.flat-index|Three numbers, one position>>.
- `reserve` books room, and seats nobody: <<sec:cpp:mas.capacity|Room before you need it>>. A view owns nothing: <<sec:cpp:mas.views|Looking without copying>>.
- The last index likes the innermost loop: <<sec:cpp:mas.cache|Why loop order matters>>.
- One instruction, eight floats: <<sec:cpp:mas.simd|Eight at a time>>.

Try these next. The Master tier has ten questions, from <<qid:cpp_mas_01>> to <<qid:cpp_mas_10>>.

This was the last page. In chapter 1 you could read only the middle of a line about a shop. Now you can read and write the C++ that the exercises ask for.

There is more. `std::cin` reads what somebody types. Then come files, inheritance and virtual functions, your own iterators, `std::variant`, coroutines, modules and build systems. The exercises need none of it, and you know enough to learn it. But first write something of your own: a till, a tip jar, a list of guests. <<sec:cpp:ama.headers>> shows how to build it at home.

Come back when you like. The ovens stay warm.
