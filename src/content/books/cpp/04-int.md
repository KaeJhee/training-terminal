## Your own kind of box {#int.structs}

An order says who it is for, and how many buns. You could keep that in two loose boxes. With the next order there are four. By Saturday Otto has Nora's buns, and Nora has a word with the baker.

What belongs together should stay together. So make a type of your own:

```cpp item id=order-slip
struct Order {
    std::string who;
    int buns = 2;
};
```

```cpp body id=two-orders uses=order-slip
Order first;
first.who = "Nora";
Order second{"Otto", 6};
std::cout << second.who << ' '
          << second.buns;
```

```output
Otto 6
```

A [[struct]] is a type that keeps several values together. Think of the pad of order slips beside the till. Every slip has the same printed lines. But the pad is not an order. You have to tear off a slip and fill it in. That slip is an [[object]]. Here there are two of them, `first` and `second`.

Write the struct above `main`, like a function. It makes no box yet. It only tells the compiler what an Order looks like.

The values inside are the [[data-member|data members]], or members for short. The dot reaches them: `first.who` is the who of first. It is a box like any other, so you can read it and store something new in it. Or copy the whole slip at once: `Order third = second;` copies every member.

```widget anatomy id=slip-pieces
title: The printed pad
code:
  struct Order {
      std::string who;
      int buns = 2;
  };
piece: struct | a new type | What is in it comes next.
piece: Order | its name | Yours to choose. Many people start it with a capital.
piece: { | the start | The members stand between the braces.
piece: std::string who; | a member | A type, a name and a semicolon.
piece: int buns = 2; | a member with a default | The 2 is printed on every slip.
piece: }; | the end | With a semicolon.
```

### The first values

`first` never said how many buns it wants, so it got 2. That is what the [[default-member-initialiser|default member initialiser]] does. A `std::string` starts out empty all by itself. An `int` does not. Without the `= 2`, the buns of `first` would be a box with no value, and you know how that ends. So give every number a default.

The other way is a list in braces. It fills the members in order, from top to bottom, and it is called [[aggregate-initialisation|aggregate initialisation]]. You may stop early. Members that get nothing from the list keep their default.

The usual mistake sits at the very end. Behind the last brace of a function there is no semicolon. Behind the last brace of a struct there is one.

```widget scene id=box-of-boxes follows=two-orders
title: Two slips from one pad
step: One object with two boxes in it. The text is empty, and the 2 is the default.
  line: 1
  object first Order who="" buns=2 new
step: The dot picks one box. The other one stays as it was.
  line: 2
  object first Order who="Nora" buns=2 write
step: second gets its values from the braces, in order. It shares nothing with first.
  line: 3
  object first Order who="Nora" buns=2
  object second Order who="Otto" buns=6 new
```

```widget predict id=half-a-list
title: A short list
prompt: What does this print?
given:
  struct Cake {
      int candles = 8;
      int cherries = 3;
  };
code:
  Cake big{20};
  std::cout << big.candles << ' '
            << big.cherries;
option: 20 0
  why: The list does not mention cherries. What is printed on the pad?
option: 20 3 (x)
  why: Yes. The list fills the first member, and the second keeps its default.
option: 8 3
  why: The 20 in the braces goes to the first member.
```

```widget cell id=plain-bun
title: A type for a bun
task: Make a struct named Bun. It has one int member named grams, and its default is 60.
ctx: item
start: struct Bun {
key:
  struct Bun {
      int grams = 60;
  };
accept: struct Bun { int grams{60}; };
accept: struct Bun { int grams = {60}; };
accept: struct Bun { public: int grams = 60; };
accept: struct Bun { public: int grams{60}; };
accept: class Bun { public: int grams = 60; };
accept: class Bun { public: int grams{60}; };
reject: struct Bun { int grams = 60; } => missing `;`
reject: struct Bun { int grams = 60 }; => missing `;`
reject: struct Bun { int grams; }; => structure mismatch
reject: struct bun { int grams = 60; }; => structure mismatch
reject: struct Bun = { int grams = 60; }; => structure mismatch
reject: int Bun = 60; => structure mismatch
coach: ^\s*(struct|class)\s+bun\b => Capitals count: Bun.
coach: \b(double|float)\b => The grams are whole here: int.
coach: ^\s*(struct|class)\s+Bun\s*(=|\() => Behind the name come the braces, and nothing before them.
coach: grams\s*(=\s*60|=?\s*\{\s*60\s*\})?\s*\} => The line inside needs its own ;
coach: grams\s*;[\s\S]*\bBun\s*\(\s*\)[^;]*\b60\b => That can work too. Here, write the default right behind the member.
coach: grams\s*; => That bun has no default yet.
coach: \}\s*$ => One ; is missing, at the very end.
miss: Fill this in: struct Name { type member = value; };
hint: Look at the pad. Yours has one line.
says: Sixty grams, unless an order says otherwise.
```

You can now group values into a type, and give each one a sensible start. That is <<qid:cpp_int_01>>.

```checkpoint
predict: What does this print?
  given:
    struct Tea {
        int cups = 1;
        int sugar = 2;
    };
  code:
    Tea strong{4};
    std::cout << strong.sugar;
  answer: 2
  why: The 4 goes to cups, and sugar keeps its default.
fill: The compiler complains about this struct. What is missing?
  code:
    struct Plate {
        int rolls = 0;
    }[[1]]
  blank: ; | one sign
  wrong: : => Nearly. This one ends in a semicolon.
  why: A struct ends in a brace and a semicolon.
choose: `Cake c;` has a member called candles. How do you reach it?
  ( ) Cake.candles | That is the pad. You want the slip.
  (x) c.candles | Yes. First the object, then the dot, then the member.
  ( ) candles.c | The other way round.
```

## Functions that belong to a type {#int.member-functions}

Two cooks, two baskets of eggs. Ask each of them how many are left. It is the same question both times, and yet you get two answers, because each cook looks in a different basket.

A struct can hold functions as well as values. Such a function is called a [[member-function|member function]].

```cpp item id=egg-basket
struct Basket {
    int eggs = 12;
    void use(int n) { eggs -= n; }
    bool is_empty() const {
        return eggs == 0;
    }
};
```

```cpp body id=two-baskets uses=egg-basket
Basket mine;
Basket yours{3};
yours.use(3);
mine.use(2);
std::cout << mine.eggs << ' '
          << yours.eggs;
```

```output
10 0
```

You have called such functions for a whole chapter. `size()`, `push_back` and `find` all stand behind a dot. They came with C++. Now you write your own.

What is that good for? The eggs, and everything one can do with them, now live in one place. And the calls read almost like sentences. `if (mine.is_empty())` needs no explaining, and nobody has to remember how a basket counts.

### Whose eggs?

Inside `use`, the name `eggs` has no dot. So whose eggs are they? Those of the object in front of the dot in the call. In `yours.use(3)` they are the eggs of `yours`. That object goes in with every call, although it does not stand between the parentheses. It is called the [[implicit-object|implicit object]].

```widget scene id=who-is-asking follows=two-baskets
title: One function, two baskets
step: Two objects of the same type. Each has eggs of its own.
  line: 2
  object mine Basket eggs=12 new
  object yours Basket eggs=3 new
step: yours stands in front of the dot. So eggs means the eggs of yours.
  line: 3
  object mine Basket eggs=12
  object yours Basket eggs=0 write
step: The same function, but now mine is asked.
  line: 4
  object mine Basket eggs=10 write
  object yours Basket eggs=0
step: One function, and two answers.
  line: 5
  object mine Basket eggs=10 read
  object yours Basket eggs=0 read
  screen 10 0
```

### A promise at the end

Look at `is_empty` once more. Behind its parentheses stands `const`. It is a promise: this function does not change the object. So it is a [[const-member-function|const member function]], and the compiler holds it to its word:

```cpp item id=broken-promise error="in read-only object"
struct Jug {
    int cups = 4;
    void pour() const { --cups; }
};
```

The message says that `cups` sits in a read-only object. For the length of this call, that is what the jug is.

Why bind yourself like that? Remember the const reference, `const Basket& b`, for looking without touching. Through it, C++ lets you call only functions that have made the promise. How else should it know that the basket is safe?

That is also where the usual slip shows up. The function only looks, but nobody wrote it down. The complaint comes later, in another place, and that makes it hard to find.

```widget spot id=no-promise
title: Trust me, I am a function
prompt: Which line does the compiler refuse?
code:
  struct Tart {
      int cuts = 8;
      int left() { return cuts; }
  };
  void show(const Tart& t) {
      std::cout << t.left();
  }
answer: 6
why: t is only for looking, and left has not promised anything. Put const behind its parentheses, in line 3.
why 3: The cause is here: no promise. But on its own, this line is good C++.
```

So make it a habit. If a member function only looks, put `const` behind its parentheses.

```widget cell id=flour-bag
title: How much flour is left?
task: Give this struct a member function named grams_left. Its one line returns bought minus used, and it promises not to change the bag.
ctx: item
start:
  struct FlourBag {
      int bought = 1000;
      int used = 250;
  
  };
key:
  struct FlourBag {
      int bought = 1000;
      int used = 250;
      int grams_left() const {
          return bought - used;
      }
  };
accept: struct FlourBag { int grams_left() const { return bought - used; } int bought = 1000; int used = 250; };
accept: struct FlourBag { int bought = 1000; int grams_left() const { return bought - used; } int used = 250; };
accept: struct FlourBag { int bought = 1000; int used = 250; auto grams_left() const { return bought - used; } };
accept: struct FlourBag { int bought = 1000; int used = 250; int grams_left() const { int left = bought - used; return left; } };
accept: struct FlourBag { int bought = 1000; int used = 250; int grams_left() const { return -used + bought; } };
accept: struct FlourBag { int bought = 1000; int used = 250; const int grams_left() const { return bought - used; } };
free: left
accept: struct FlourBag { int bought = 1000; int used = 250; int grams_left() const { return {bought - used}; } };
reject: struct FlourBag { int bought = 1000; int used = 250; int grams_left() { return bought - used; } }; => should be `const`
reject: struct FlourBag { int bought = 1000; int used = 250; const int grams_left() { return bought - used; } }; => should be `const`
reject: struct FlourBag { int bought = 1000; int used = 250; void grams_left() const { return bought - used; } }; => structure mismatch
reject: struct FlourBag { int bought = 1000; int used = 250; int grams_left() const { return used - bought; } }; => structure mismatch
reject: struct FlourBag { int bought = 1000; int used = 250; int grams_left() const { return 750; } }; => structure mismatch
reject: struct FlourBag { int bought = 1000; int used = 250; int grams_left() const { return bought - used } }; => missing `;`
reject: struct FlourBag { int bought = 1000; int used = 250; int grams_left() const { return bought - used; } } => missing `;`
reject: struct FlourBag { int bought = 1000; int used = 250; int grams_left() const { bought -= used; return bought; } }; => structure mismatch
coach: (^|\}\s*;)\s*(int|auto)\s+grams_left => It belongs inside the struct, before the last }
coach: (const\s+int|int\s+const)\s+grams_left\s*\([^)]*\)\s*\{ => That const is about the int. The promise goes behind the parentheses.
coach: \bvoid\s+grams_left => A number comes back, so not void.
coach: grams_left\s*\(\s*[^)\s] => Nothing goes in. The bag knows its own members.
coach: \)\s*\{\s*(return|int|std) => One word is missing behind the parentheses: the promise.
coach: \.\s*(bought|used) => In here, the members need no dot.
coach: used\s*-\s*bought => The other way round.
coach: \b750\b => True for this bag. Let it work that out.
coach: bought\s*-= => That changes the bag, and you promised not to.
coach: return[^;}]*\} => The return line needs its own ;
coach: \}\s*$ => One ; is missing, at the very end.
miss: In the empty line: type name() const { return the sum; }
hint: is_empty does nearly the same.
says: 750 grams. Enough for pancakes.
```

You can now teach a type to answer questions about itself. <<qid:cpp_int_03>> and <<qid:cpp_int_10>> both want such a function.

```checkpoint
choose: What does `const` behind the parentheses of a member function promise?
  ( ) The function always gives the same answer | Between two calls, the object may change.
  (x) The function does not change the object | Yes. It only looks.
  ( ) Nobody may change the object any more | The promise is about this one function.
spot: Which line does the compiler refuse?
  given:
    struct Tin {
        int n = 8;
        int left() const {
            return n;
        }
        int half() {
            return n / 2;
        }
    };
  code:
    const Tin gift{6};
    std::cout << gift.left();
    std::cout << gift.half();
  answer: 3
  why: gift is const, and half never promised anything. It only looks, but it does not say so.
predict: What does this print?
  given:
    struct Plate {
        int pies = 0;
        void put(int n) {
            pies += n;
        }
    };
  code:
    Plate a;
    Plate b{4};
    a.put(1);
    b.put(1);
    std::cout << a.pies << ' '
              << b.pies;
  answer: 1 5
  why: Each call changes the plate in front of its dot.
```

## Keeping the inside safe {#int.classes}

A tin has room for two cookies. In a struct like `Order`, everybody can get at the members, so anybody may write `tin.cookies = 4000;`. C++ does not mind. The lid will.

Some things should always be true for an object. Such a rule is an [[invariant]]. Ours is short: never more cookies than there is room for. A rule needs a guard, and that is what a [[class]] is for.

```cpp item id=small-tin
class Tin {
public:
    void put_one() {
        if (cookies_ < 2) {
            ++cookies_;
        }
    }
    int cookies() const {
        return cookies_;
    }
private:
    int cookies_ = 0;
};
```

```cpp body id=three-tries uses=small-tin
Tin gift;
gift.put_one();
gift.put_one();
gift.put_one();
std::cout << gift.cookies();
```

```output
2
```

Three tries, two cookies. The third one is yours.

The words `public:` and `private:` are the doors. This is [[access-control|access control]]. What stands below `public:` is for everybody. What stands below `private:` is only for the functions of the class itself. So nobody outside gets at `cookies_`. Everyone has to go through `put_one`, and that one knows the rule.

The `_` at the end means nothing to C++. It is a common way to mark a private member.

Did you notice that `put_one` uses `cookies_` before the line that makes it? Outside, that would be too early. Inside a class or a struct it is fine, because the compiler reads all the members first, and only then what stands in the braces of the functions.

And how does a class differ from a struct? Only in what holds until you say otherwise. A class starts out private, a struct public. As a rule of thumb, take a class when there is something to guard.

### Ready from the first moment

Every tin has room for two so far. The next customer wants a tin for four. So the number has to go in when the tin is made. That is a job for the [[constructor]], the function that has the name of the type. It runs when an object is made. It has no type in front, not even `void`.

```cpp item id=cookie-tin
class Tin {
public:
    explicit Tin(int room) :
        room_(std::max(room, 0)),
        cookies_(0) {}
    void put_one() {
        if (cookies_ < room_) {
            ++cookies_;
        }
    }
    int cookies() const {
        return cookies_;
    }
private:
    int room_;
    int cookies_;
};
```

```cpp body id=room-for-four uses=cookie-tin
Tin big(4);
big.put_one();
big.put_one();
big.put_one();
std::cout << big.cookies();
```

```output
3
```

Three tries again, and this time there is none left over for you.

Read the crowded line from the inside out. `room` is the number you hand over. `std::max(room, 0)` keeps it, unless it is below 0. What comes out goes into `room_`.

In `Tin big(4);` the 4 says how much room there is. `Tin big;` alone is now refused, because this class insists on a number. And `Tin odd(-4);` cannot break the rule either. That tin has room for nothing, and holds nothing.

```widget anatomy id=make-a-tin
title: How a tin is made
because: fragment
code:
  explicit Tin(int room) :
      room_(std::max(room, 0)),
      cookies_(0) {}
piece: explicit | no surprises | More about this word below.
piece: Tin | the name | The same as that of the class.
piece: (int room) | what goes in | The 4 of big arrives here.
piece: : | the list begins | First values come next.
piece: room_(std::max(room, 0)), | the first member | Ask for less than nothing, and you get 0.
piece: cookies_(0) | the second member | A new tin is empty.
piece: {} | the body | For any other work. Here, there is none.
```

The part between the `:` and the body is the [[member-initialiser-list|member initialiser list]]. It fills the members before the body runs. They are built in the order in which the class declares them, whatever the order in the list. So write both in the same order, and nobody gets confused.

```widget scene id=build
title: Tin big(4), piece by piece
step: A place for the new tin. Its members have no values yet.
  expr {Tin big(4);}
  object big Tin room_=? cookies_=? new
step: The list starts with room_, which the class declares first.
  expr {room_(std::max(room, 0))},
  object big Tin room_=4 cookies_=? write
step: Then comes cookies_. Now every member has a value.
  expr {cookies_(0)}
  object big Tin room_=4 cookies_=0 write
step: Last comes the body. It is empty here, and the tin is ready.
  expr {Tin big(4);}
  object big Tin room_=4 cookies_=0
```

What is [[explicit]] for? Say a function wants a Tin, and by mistake you hand it a 5. Without that word, C++ would quietly build a tin for five cookies. With it, you get an error, and that is the better surprise.

```widget spot id=over-the-counter
title: Hands off
prompt: Which line does the compiler refuse?
code:
  class Drawer {
  public:
      int left() const { return n_; }
  private:
      int n_ = 6;
  };
  int main() {
      Drawer d;
      std::cout << d.left();
      std::cout << d.n_;
  }
answer: 10
why: n_ is private, and main stands outside.
why 3: This function belongs to the class, so it may. And inside a class, n_ may come later.
why 9: left is public.
```

```widget cell id=first-till
title: The till
task: Make a class named Till with two private int members, notes_ and coins_. Its public constructor takes two ints, notes and coins, in this order. An initialiser list puts them in the members.
ctx: item
start:
  class Till {
  public:
key:
  class Till {
  public:
      Till(int notes, int coins) :
          notes_(notes),
          coins_(coins) {}
  private:
      int notes_;
      int coins_;
  };
accept: class Till { public: explicit Till(int notes, int coins) : notes_(notes), coins_(coins) {} private: int notes_; int coins_; };
accept: class Till { public: Till(int notes, int coins) : notes_{notes}, coins_{coins} {} private: int notes_; int coins_; };
accept: class Till { public: explicit Till(int notes, int coins) : notes_{notes}, coins_{coins} {} private: int notes_; int coins_; };
accept: class Till { public: Till(int notes, int coins) : notes_(notes), coins_(coins) {} private: int notes_, coins_; };
accept: class Till { public: Till(int notes, int coins) : notes_{notes}, coins_{coins} {} private: int notes_, coins_; };
accept: class Till { public: Till(int notes, int coins) : notes_(notes), coins_(coins) {} private: int notes_ = 0; int coins_ = 0; };
accept: class Till { public: Till(int notes, int coins) : notes_{notes}, coins_{coins} {} private: int notes_ = 0; int coins_ = 0; };
accept: class Till { public: Till(int notes, int coins) : notes_(notes), coins_(coins) {} private: int notes_{0}; int coins_{0}; };
accept: class Till { public: explicit Till(int notes, int coins) : notes_(notes), coins_(coins) {} private: int notes_ = 0; int coins_ = 0; };
accept: class Till { public: explicit Till(int notes, int coins) : notes_{notes}, coins_{coins} {} private: int notes_ = 0; int coins_ = 0; };
accept: class Till { public: Till(int notes, int coins) : notes_{notes}, coins_{coins} {} private: int notes_{0}; int coins_{0}; };
accept: class Till { public: explicit Till(int notes, int coins) : notes_(notes), coins_(coins) {} private: int notes_{0}; int coins_{0}; };
accept: class Till { public: explicit Till(int notes, int coins) : notes_{notes}, coins_{coins} {} private: int notes_{0}; int coins_{0}; };
accept: class Till { int notes_; int coins_; public: Till(int notes, int coins) : notes_(notes), coins_(coins) {} };
accept: class Till { int notes_; int coins_; public: Till(int notes, int coins) : notes_{notes}, coins_{coins} {} };
accept: class Till { int notes_, coins_; public: Till(int notes, int coins) : notes_(notes), coins_(coins) {} };
accept: class Till { private: int notes_; int coins_; public: Till(int notes, int coins) : notes_(notes), coins_(coins) {} };
accept: class Till { private: int notes_; int coins_; public: Till(int notes, int coins) : notes_{notes}, coins_{coins} {} };
accept: class Till { private: int notes_, coins_; public: Till(int notes, int coins) : notes_(notes), coins_(coins) {} };
accept: class Till { int notes_; int coins_; public: explicit Till(int notes, int coins) : notes_(notes), coins_(coins) {} };
accept: class Till { int notes_; int coins_; public: explicit Till(int notes, int coins) : notes_{notes}, coins_{coins} {} };
accept: class Till { private: int notes_; int coins_; public: explicit Till(int notes, int coins) : notes_(notes), coins_(coins) {} };
accept: class Till { private: int notes_; int coins_; public: explicit Till(int notes, int coins) : notes_{notes}, coins_{coins} {} };
accept: class Till { public: Till(int notes, int coins) : notes_(notes), coins_(coins) {} private: int notes_{}; int coins_{}; };
accept: class Till { public: Till(int notes, int coins) : notes_{notes}, coins_{coins} {} private: int notes_{}; int coins_{}; };
accept: class Till { public: explicit Till(int notes, int coins) : notes_(notes), coins_(coins) {} private: int notes_{}; int coins_{}; };
accept: class Till { public: explicit Till(int notes, int coins) : notes_{notes}, coins_{coins} {} private: int notes_{}; int coins_{}; };
accept: class Till { int notes_{}; int coins_{}; public: Till(int notes, int coins) : notes_(notes), coins_(coins) {} };
accept: class Till { int notes_{}; int coins_{}; public: Till(int notes, int coins) : notes_{notes}, coins_{coins} {} };
accept: class Till { int notes_{}; int coins_{}; public: explicit Till(int notes, int coins) : notes_(notes), coins_(coins) {} };
accept: class Till { int notes_{}; int coins_{}; public: explicit Till(int notes, int coins) : notes_{notes}, coins_{coins} {} };
accept: class Till { int notes_ = 0; int coins_ = 0; public: Till(int notes, int coins) : notes_(notes), coins_(coins) {} };
accept: class Till { int notes_ = 0; int coins_ = 0; public: Till(int notes, int coins) : notes_{notes}, coins_{coins} {} };
accept: class Till { int notes_ = 0; int coins_ = 0; public: explicit Till(int notes, int coins) : notes_(notes), coins_(coins) {} };
accept: class Till { int notes_ = 0; int coins_ = 0; public: explicit Till(int notes, int coins) : notes_{notes}, coins_{coins} {} };
accept: class Till { int notes_{0}; int coins_{0}; public: Till(int notes, int coins) : notes_(notes), coins_(coins) {} };
accept: class Till { int notes_{0}; int coins_{0}; public: Till(int notes, int coins) : notes_{notes}, coins_{coins} {} };
accept: class Till { int notes_{0}; int coins_{0}; public: explicit Till(int notes, int coins) : notes_(notes), coins_(coins) {} };
accept: class Till { int notes_{0}; int coins_{0}; public: explicit Till(int notes, int coins) : notes_{notes}, coins_{coins} {} };
accept: class Till { public: Till(const int notes, const int coins) : notes_(notes), coins_(coins) {} private: int notes_; int coins_; };
reject: class Till { public: Till(int notes, int coins) { notes_ = notes; coins_ = coins; } private: int notes_; int coins_; }; => structure mismatch
reject: class Till { public: void Till(int notes, int coins) : notes_(notes), coins_(coins) {} private: int notes_; int coins_; }; => structure mismatch
reject: class Till { Till(int notes, int coins) : notes_(notes), coins_(coins) {} int notes_; int coins_; }; => structure mismatch
reject: class Till { public: Till(int notes, int coins) : notes_(notes), coins_(coins) {} int notes_; int coins_; }; => structure mismatch
reject: class Till { public: Till(int notes, int coins) : notes(notes_), coins(coins_) {} private: int notes_; int coins_; }; => structure mismatch
reject: class Till { public: Till(int notes, int coins) {} private: int notes_; int coins_; }; => structure mismatch
reject: class Till { public: Till(int notes, int coins) : notes_(notes), coins_(coins); private: int notes_; int coins_; }; => structure mismatch
reject: class Till { public: Till(int notes, int coins) : notes_(notes) coins_(coins) {} private: int notes_; int coins_; }; => structure mismatch
reject: class Till { public: Till(int notes, int coins) : notes_(coins), coins_(notes) {} private: int notes_; int coins_; }; => structure mismatch
reject: class Till { public: Till(int notes, int coins) : notes_(notes), coins_(coins) {} private: int notes_; int coins_; } => missing `;`
coach: \btill\b => Capitals count: Till.
coach: \b(void|int)\s+Till => A constructor has no type in front.
coach: \{\s*notes_\s*=\s*notes\s*; => Good C++, but this task wants the list, behind a colon.
coach: [:,]\s*(notes|coins)_\s*= => In the list, the value stands in parentheses.
coach: [:,]\s*(notes|coins)\s*[({] => The member goes first, and the new value in its parentheses.
coach: notes_\s*[({]\s*notes\s*[)}]\s*coins_ => A comma goes between the two.
coach: coins_\s*[({]\s*coins\s*[)}]\s*(;|\}|private|int) => Right behind the list comes the body: {}
coach: Till\s*\([^()]*\)\s*\{ => The list goes between the ) and the {
coach: \b(public|private)\s*[^:\s] => A colon goes behind public and private.
coach: ^\s*struct\b => The task asks for a class.
coach: notes_\s*[({]\s*notes\s*[)}]\s*,\s*coins_\s*[({]\s*coins\s*[)}][\s\S]*int\s+(notes|coins)_\s*[={(] => Leave out the start values here. The list brings the values.
coach: \}\s*$ => One ; is missing, at the very end.
miss: Below public: the constructor. Below private: the members.
hint: Look at the constructor of the tin.
says: Safe. Not even the baker can look in.
```

You can now build a type that starts out right and stays right. <<qid:cpp_int_02>> asks for one.

```checkpoint
choose: How do `struct` and `class` differ?
  ( ) A struct cannot have functions | You wrote some in the last section.
  (x) In who may use the members, until you say otherwise | Yes. That is all.
  ( ) A class is faster | Both work alike.
choose: When does the member initialiser list run?
  (x) Before the body of the constructor | Yes. The body finds the members ready.
  ( ) After the body | Then the body would find members without a value.
  ( ) Only when you call it | It runs with the constructor.
spot: Which line does the compiler refuse?
  given:
    class Bell {
    public:
        void ring() { ++n_; }
        int count() const {
            return n_;
        }
    private:
        int n_ = 0;
    };
  code:
    Bell b;
    b.ring();
    b.n_ = 7;
    std::cout << b.count();
  answer: 3
  why: n_ is private. From outside, only ring changes it.
```

## Clean-up you cannot forget {#int.lifetime}

Who turns off the light in the cellar? Everybody could do it, somebody should, and nobody did. C++ has a better plan. The lamp does it.

```cpp item id=lamp
struct Lamp {
    std::string place;
    ~Lamp() {
        std::cout << place
                  << " off\n";
    }
};
```

```cpp body id=last-one-out uses=lamp
{
    Lamp a{"hall"};
    Lamp b{"cellar"};
    std::cout << "baking\n";
}
std::cout << "home\n";
```

```output
baking
cellar off
hall off
home
```

Nobody told the lamps to go off. The braces here belong to no `if` and no loop. That is allowed. They make a small room of their own. A variable that is made between two braces lives until the closing one. That is its [[object-lifetime|lifetime]]. When it ends, C++ calls the [[destructor]]. Its name is a `~` and the name of the type. Nothing goes in, and no type stands in front.

It is the same in a function, in one round of a loop, and in `main` itself. (You cannot find the `~` on your keyboard? Copy it from here. Many people do.)

Look at the order, too. The hall was first to come and last to go. The [[destruction-order|order of destruction]] is the order of building, turned round. It is like a pile of plates, where the last one you put on is the first one you take off. There is a good reason for it. A later object may lean on an earlier one, so the earlier one has to stay longer.

```widget scene id=scope follows=last-one-out
title: Last in, first out
step: Two lamps are made, first the hall, then the cellar.
  line: 3
  object a Lamp place="hall" new
  object b Lamp place="cellar" new
step: Work goes on. Nobody has to think about the lamps.
  line: 4
  object a Lamp place="hall"
  object b Lamp place="cellar"
  screen baking
step: The closing brace. b was made last, so it goes first.
  line: 5
  object a Lamp place="hall"
  object b Lamp place="cellar" gone
  screen cellar off
step: Still the same brace. Now it is the turn of a.
  line: 5
  object a Lamp place="hall" gone
  screen hall off
step: Both are gone, and the program goes on below the brace.
  line: 6
  screen home
```

### Borrow and give back

Programs borrow things: memory, a file, a line to another computer. What you borrow, you have to give back. On a quiet day you remember. Then one day the function ends early, at a `return` in the middle, and the line that gives it back is never reached.

So tie the borrowed thing to an object. The constructor takes it, and the destructor gives it back. Whichever way you leave the braces, the destructor runs. This is called [[raii|RAII]], short for "resource acquisition is initialisation". It may be the worst name in C++, and it is one of its best ideas. You have used it since chapter 3. A `std::vector` takes the memory it needs, and gives it back at its brace.

The usual slip is to help. You do not have to call a destructor. C++ does that at the brace, and a second time would be one too many.

```widget predict id=two-bells
title: Closing time
prompt: What does this print?
given:
  struct Bell {
      int no = 0;
      ~Bell() {
          std::cout << no << ' ';
      }
  };
code:
  Bell one{1};
  {
      Bell two{2};
  }
  std::cout << 3 << ' ';
option: 3 2 1
  why: The inner brace closes before the 3.
option: 2 1 3
  why: one lives until the last brace of the program.
option: 2 3 1 (x)
  why: Yes. The bell two ends at the inner brace, and one at the end of main.
```

```widget cell id=shut-the-door
title: The door shuts itself
task: Make a struct named Door with an int member named floor that starts at 0. When a Door goes, it prints the word shut, a space and its floor, all in one statement.
ctx: item
start: struct Door {
key:
  struct Door {
      int floor = 0;
      ~Door() {
          std::cout << "shut "
                    << floor;
      }
  };
accept: struct Door { int floor{0}; ~Door() { std::cout << "shut " << floor; } };
accept: struct Door { int floor = 0; ~Door() { std::cout << "shut " << floor << '\n'; } };
accept: struct Door { int floor = 0; ~Door() { std::cout << "shut " << floor << "\n"; } };
accept: struct Door { int floor{0}; ~Door() { std::cout << "shut " << floor << '\n'; } };
accept: struct Door { int floor{}; ~Door() { std::cout << "shut " << floor; } };
accept: struct Door { int floor = 0; ~Door() { std::cout << "shut" << ' ' << floor; } };
accept: struct Door { int floor = 0; ~Door() { std::cout << "shut" << ' ' << floor << '\n'; } };
accept: struct Door { ~Door() { std::cout << "shut " << floor; } int floor = 0; };
accept: struct Door { ~Door() { std::cout << "shut " << floor << '\n'; } int floor = 0; };
reject: struct Door { int floor = 0; Door() { std::cout << "shut " << floor; } }; => structure mismatch
reject: struct Door { int floor = 0; void ~Door() { std::cout << "shut " << floor; } }; => structure mismatch
reject: struct Door { int floor = 0; ~Door(int floor) { std::cout << "shut " << floor; } }; => structure mismatch
reject: struct Door { int floor = 0; ~Door() { std::cout << "shut " << floor; } } => missing `;`
reject: struct Door { int floor = 0; ~Door() { std::cout << "shut " << floor } }; => missing `;`
reject: struct Door { int floor = 0; ~Door() { std::cout << "shut floor"; } }; => structure mismatch
reject: struct Door { int floor = 0; ~Lamp() { std::cout << "shut " << floor; } }; => structure mismatch
coach: ^\s*(struct|class)\s+Door\s*\{[^{}]*(\{[^{}]*\}|)[^{}]*\}\s*;\s*~ => The destructor belongs inside the struct.
coach: -\s*Door => That is a minus. The ~ has a wave in it.
coach: "Shut => Small letters: shut.
coach: (^|[^:\w])cout\b => Put std:: in front of cout.
coach: \b(void|int)\s*~ => No type goes in front of the ~.
coach: ~\s*Door\s*\(\s*[^)\s] => Nothing goes in between the parentheses.
coach: ~\s*(?!Door)\w => Behind the ~ comes the name of this type: Door.
coach: ^[^~]*\bDoor\s*\(\s*\) => Without the ~ this is a constructor.
coach: ^[^"]*("[^"]*"[^"]*|)("[^"]*"[^"]*|)"[^"]*\bfloor\b[^"]*" => In quotes, floor is only a word.
coach: "shut"\s*<<\s*floor => The space is missing.
coach: <<\s*(floor|"\\n"|'\\n')\s*\} => The print line needs its own ;
coach: \}\s*$ => One ; is missing, at the very end.
coach: int\s+floor\s*(;|(=|\{)\s*-?\s*[1-9]) => Let floor start at 0 here.
miss: First the member. Then ~Door() with its print line in braces.
hint: The lamp does nearly the same.
says: No more draughts.
```

You can now say when an object goes, and let it tidy up after itself. <<qid:cpp_int_06>> is the place to try that.

```checkpoint
predict: What does this print?
  given:
    struct Pan {
        char id = '?';
        ~Pan() {
            std::cout << id << ' ';
        }
    };
  code:
    Pan first{'a'};
    Pan second{'b'};
    std::cout << "c ";
  answer: c b a
  why: At the end, the last one goes first.
choose: Who calls the destructor of a variable?
  ( ) You do, on its last line | You need not. It happens by itself.
  (x) C++ does, at the closing brace | Yes. Whichever way the program gets there.
  ( ) Nobody, unless memory runs out | It does not wait for that.
fill: This one should run when a Fan goes. Which sign is missing?
  code:
    struct Fan {
        [[1]]Fan() {
            std::cout << "still";
        }
    };
  blank: ~ | one sign
  wrong: ! => That one means not.
  wrong: - => Close, but it has to be wavy.
  why: Without the ~ it would be the constructor.
```

## A table in one row {#int.grids}

A muffin tin has three rows of four cups. You see a table. The computer sees nothing of the kind. Its memory is one long shelf, so the rows go there one behind the other.

This is called [[row-major|row-major order]]: first all of row 0, then all of row 1, and so on. Where on the shelf is row 1, column 2? Count what you walk past. That is one full row of four, and then two more cups. 1 * 4 + 2 makes 6.

So the index is the row times the width, plus the column. The width says how many cups stand in one row.

```cpp item id=muffin-tin
struct MuffinTin {
    std::vector<int> cups;
    int width = 4;

    MuffinTin() : cups(12, 0) {}
    int& cup(int row, int col) {
        int past = row * width;
        return cups[past + col];
    }
};
```

```cpp body id=berries uses=muffin-tin
MuffinTin tin;
tin.cup(1, 2) = 9;
std::cout << tin.cups[6];
```

```output
9
```

Nine blueberries go into row 1, column 2, and they turn up at index 6. The constructor here takes nothing. It fills `cups` with twelve zeros.

```widget scene id=unroll
title: From the table to the shelf
step: Twelve cups in three rows. Each number is a place on the shelf.
  grid tin 3x4 at=1,2
  expr {row 1, column 2}
step: On the shelf, row 0 comes first. It takes the places 0 to 3.
  grid tin 3x4 at=1,2 on=0-3
  grid shelf 1x12 on=0-3
  expr {row 0}
step: Then comes row 1, and behind it row 2.
  grid tin 3x4 at=1,2 on=4-7
  grid shelf 1x12 on=4-7 seen=0-3
  expr {row 1}
step: To get to row 1, walk past one full row. That is four cups.
  grid tin 3x4 at=1,2 on=0-3
  grid shelf 1x12 on=0-3 at=0,4
  expr {1 * 4} + 2
step: Two more, for the column. Here it is, at 6.
  grid tin 3x4 at=1,2
  grid shelf 1x12 at=0,6 seen=0-5
  expr 1 * 4 {+ 2}
```

Mind the edge. Ask for row 0, column 5, and you get index 5. That is a cup of row 1. The sum does not know that a row has ended, and nobody warns you.

```widget predict id=eggs-in-a-box
title: A box for six eggs
prompt: Two rows of three. What does this print?
code:
  int width = 3;
  int row = 1;
  int col = 2;
  std::cout << row * width + col;
option: 5 (x)
  why: Yes. One full row of three, and two more. It is the last egg in the box.
option: 6
  why: The box holds six eggs, so the last index is lower.
option: 4
  why: That is one egg too early. How far is column 2 from column 0?
```

### Handing back the box itself

Look at `tin.cup(1, 2) = 9;` again. It stores a number in what a function has handed back. That works because of the `&` in `int& cup`. The function [[return-reference|returns a reference]], so the caller gets the cup itself, and not a copy of what is in it.

In chapter 3 a returned reference was a trap, because its box was gone. This box belongs to the tin. The function ends, and the tin is still there.

Leave out the `&`, and you get a copy. For reading, that is fine.

```widget spot id=copy-of-a-bun
title: One of them gives a copy
prompt: Which line does the compiler refuse?
given:
  struct Tray {
      std::vector<int> buns{2, 5};
      int look(int i) {
          return buns[i];
      }
      int& bun(int i) {
          return buns[i];
      }
  };
code:
  Tray t;
  std::cout << t.look(0);
  t.bun(0) = 7;
  t.look(1) = 7;
answer: 4
why: look has no & behind its int, so it hands back a copy. C++ will not store a 7 in a plain number that is about to vanish.
why 2: Reading a copy is fine.
why 3: bun hands back the box itself.
```

You can now find any cell of a table that lives in one row, and hand it back so that others can write in it. <<qid:cpp_int_05>> puts both together. Much later, <<qid:cpp_mas_06>> does it with more than two directions.

```checkpoint
predict: A table has 3 rows of 4. Which index has row 2, column 1?
  code:
    int width = 4;
    std::cout << 2 * width + 1;
  answer: 9
  why: Two full rows of four, and one more.
choose: A table of double has a function `cell(row, col)`. Why would it return `double&` and not `double`?
  ( ) So that the numbers are more exact | The & does not touch the number.
  (x) So that the caller can store in the cell | Yes. The caller gets the box itself.
  ( ) So that a wrong index gives an error | Nobody checks the index here.
spot: The tart is in row 1, column 3 of a table with 4 columns. This prints 13 instead of 7. Which line is to blame?
  code:
    int width = 4;
    int row = 1;
    int col = 3;
    std::cout << col * width + row;
  answer: 4
  why: Row and column are swapped. The width belongs beside the row.
  because: wrong result
  fixed: std::cout << row * width + col;
```

## Teaching + to your type {#int.operators}

A coffee costs 180 cents, and you pay with 500. In plain numbers that is `500 - 180`. But suppose an amount has a type of its own, so that nobody ever adds cents to muffins. Then C++ shrugs at your minus. It has no idea what a minus means there. So tell it:

```cpp item id=money-minus
struct Money {
    int cents = 0;
};

Money operator-(const Money& a,
                const Money& b) {
    return {a.cents - b.cents};
}
```

```cpp body id=change uses=money-minus
Money paid{500};
Money coffee{180};
Money back = paid - coffee;
std::cout << back.cents;
```

```output
320
```

`operator-` is a function with an odd name: the word `operator`, and a sign. C++ reads `paid - coffee` as `operator-(paid, coffee)`. What stands on the left goes in as `a`, and what stands on the right as `b`. Writing such a function is called [[operator-overloading|operator overloading]].

```widget anatomy id=minus-line
title: The first line of a minus
because: fragment
code:
  Money operator-(
          const Money& a,
          const Money& b)
piece: Money | what comes out | An amount again.
piece: operator-( | the name | The word operator, and the sign.
piece: const Money& a, | the left side | For reading, without a copy.
piece: const Money& b) | the right side | The same again.
```

[[overloading|Overloading]] by itself means that several functions share one name. C++ looks at the types of what you hand over, and takes the one that fits. So the old minus for numbers is still there.

```widget predict id=which-minus
title: Two kinds of minus
prompt: Here the minus for Money says tick. What does this print?
given:
  struct Money {
      int cents = 0;
  };
  Money operator-(
          const Money& a,
          const Money& b) {
      std::cout << "tick ";
      return {a.cents - b.cents};
  }
code:
  Money a{90};
  Money b{20};
  std::cout << 9 - 4 << ' ';
  Money c = a - b;
option: tick 5 tick
  why: 9 and 4 are ints, so they take the old minus.
option: 5
  why: The last line calls the function for Money.
option: 5 tick (x)
  why: Yes. First the old minus, then the new one.
```

### What comes back

The [[braced-return|braces behind return]] build the answer. C++ knows from the first word of the function that a Money comes out. So the list fills its members, as in `Money paid{500};`.

The result of `paid - coffee` is an object without a name, a [[temporary]]. As a rule it is gone when its statement ends. Do you need it longer? Then put it in a box, as `back` does.

### Beside the struct, not inside

This minus stands outside the struct. It is a [[non-member-function|non-member function]]. A minus has two sides, and neither is the boss. Out here, both go in the same way.

A plus is no different. Write `operator+`, and add the cents instead. Each sign you want takes a function of its own.

Two limits. You cannot invent new signs, and at least one side has to be a type that somebody made. The minus between two ints is not for sale. And please keep the meaning. C++ would let your `+` take things away. Your colleagues would not.

```widget cell id=three-coffees
title: Three coffees, please
given:
  struct Money {
      int cents = 0;
  };
task: Write operator* for a Money m on the left and an int n on the right. Its one line returns the new Money, and m stays as it was.
ctx: item
start: Money operator
key:
  Money operator*(
          const Money& m, int n) {
      return {m.cents * n};
  }
accept: Money operator*(const Money& m, int n) { return {n * m.cents}; }
accept: Money operator*(const Money& m, int n) { return Money{m.cents * n}; }
accept: Money operator*(const Money& m, int n) { return Money{n * m.cents}; }
accept: Money operator*(const Money& m, const int n) { return {m.cents * n}; }
accept: Money operator*(Money m, int n) { return {m.cents * n}; }
accept: Money operator*(Money m, int n) { m.cents *= n; return m; }
accept: Money operator*(const Money& m, int n) { Money r; r.cents = m.cents * n; return r; }
accept: Money operator*(const Money& m, int n) { Money r{m.cents * n}; return r; }
accept: Money operator*(const Money& m, int n) { Money r = {m.cents * n}; return r; }
accept: Money operator*(const Money& m, int n) { Money r = m; r.cents *= n; return r; }
free: r
accept: Money operator*(const Money& m, const int& n) { return {m.cents * n}; }
reject: Money operator*(const Money& m, int n) { return {m * n}; } => structure mismatch
reject: Money operator*(const Money& m, int n) { return m.cents * n; } => structure mismatch
reject: int operator*(const Money& m, int n) { return m.cents * n; } => structure mismatch
reject: Money operator*(const Money& m, const Money& n) { return {m.cents * n.cents}; } => structure mismatch
reject: Money operator*(int n, const Money& m) { return {m.cents * n}; } => structure mismatch
reject: Money operator*(const Money& m, int n) { return {m.cents * n} } => missing `;`
reject: Money operator*(const Money& m, int n) { return {m.cents + n}; } => structure mismatch
reject: Money operator+(const Money& m, int n) { return {m.cents * n}; } => structure mismatch
reject: Money operator*(const Money& m, int n) { m.cents *= n; return m; } => structure mismatch
coach: ^\s*int\b => What comes out is a Money.
coach: operator\s*[-+/] => The sign behind operator is the star: *
coach: \(\s*(const\s+)?int\b => The Money stands on the left, so it goes in first.
coach: ,\s*(const\s+)?Money\b => The right side is an int.
coach: \bm\s*\*|\*\s*m\b(?!\s*\.) => m is a whole Money. Multiply its cents.
coach: const\s+Money\s*&\s*m\b[^{]*\{\s*m\.cents\s*\*?= => m is only for reading. Build a new Money.
coach: return\s+(m\.cents\s*\*\s*n|n\s*\*\s*m\.cents)\s*; => That is an int. Braces round it make a Money.
coach: \}\s*\}\s*$ => The return line needs its own ;
miss: Fill this in: Money operator*(left, right) { return { cents }; }
hint: Look at the minus. Only the right side has another type.
says: Three times 180 is 540.
```

You can now give a sign a meaning for your own type. <<qid:cpp_int_04>> does that with a `+`.

```checkpoint
choose: `a` and `b` are Money. Which function does `a - b` call?
  ( ) minus | A fair name, but not the one.
  (x) operator- | Yes. The word, and the sign.
  ( ) Money | That would build an amount, not take one away.
fill: Both sides should go in for reading only, without a copy.
  given:
    struct Money { int cents = 0; };
  code:
    bool operator<(
      [[1]] Money[[2]] a,
      const Money& b) {
        return a.cents < b.cents;
    }
  blank: const | the word
  blank: & | the sign
  wrong 2: * => That would make it a pointer.
  why: const promises not to write, and the & saves the copy.
choose: Why does this operator stand outside the struct?
  ( ) Functions inside a struct cannot read members | They can. You wrote some.
  (x) Both sides are treated alike there | Yes. Left and right both go in as parameters.
  ( ) Signs are forbidden inside a struct | They are allowed. One comes soon.
```

## Printing your own type {#int.streams}

Money can be taken away now, as everybody knows. Can it be printed?

```cpp body id=no-arrows error="no match for 'operator<<'"
struct Money { int cents = 0; };
Money tea{150};
std::cout << tea;
```

It cannot. The full message is very long, because the compiler lists everything that it can print. Your Money is not on the list. But `<<` is a sign, and you know how to teach those.

```cpp item id=money-out
struct Money { int cents = 0; };

std::ostream& operator<<(
        std::ostream& out,
        const Money& m) {
    out << m.cents << " cents";
    return out;
}
```

```cpp body id=price-tag uses=money-out
Money tea{150};
std::cout << "Tea: " << tea
          << '\n';
```

```output
Tea: 150 cents
```

A thing that takes your output is called a stream, and its type is [[ostream|std::ostream]]. The o stands for out. `std::cout` is one of them, and a file can be one too.

The [[stream-operator|stream operator]] has two sides, like every `<<`. On the left stands the stream. It goes in by reference, because there is only one screen, and C++ refuses to copy a stream. On the right stands the thing to print. That one is only for reading.

Why not put this function inside Money? Because a member function belongs to what stands on the left, and on the left there is a stream. That type is not yours, so you cannot add anything to it. Outside, there is room for everybody.

Inside the function, write to `out` and not to `std::cout`. On the screen you would not notice the slip. In a file, the price would be missing.

### Pass the stream along

And why does it end in `return out;`? Think of people in a line who pass buckets to a fire. If one of them keeps the bucket, everybody behind stands there with empty hands.

```widget scene id=chain follows=price-tag
title: The stream goes from hand to hand
step: C++ starts on the left. std::cout gets its first text.
  line: 2
  expr {std::cout << "Tea: "} << tea
step: What comes back is std::cout. So the next << has a stream on its left.
  line: 2
  expr {std::cout} << tea
step: Now your function runs. It prints tea, and returns the stream.
  line: 2
  expr {std::cout << tea} << '\n';
step: That is why the last << still has somewhere to write.
  line: 3
  expr {std::cout << '\n'};
  screen Tea: 150 cents
```

```widget spot id=kept-the-bucket
title: Somebody kept the bucket
prompt: The compiler warns about this function. At which line does it notice?
given:
  struct Cup { int no = 0; };
code:
  std::ostream& operator<<(
          std::ostream& out,
          const Cup& c) {
      out << "cup " << c.no;
  }
answer: 5
why: The function promises a stream, and gets to its last brace without a return. That is undefined behaviour.
why 4: Writing to out is right.
because: warning
fixed: return out; }
```

```widget predict id=two-pies
title: Two at once
prompt: What does this print?
given:
  struct Pie { int cuts = 8; };
  std::ostream& operator<<(
          std::ostream& out,
          const Pie& p) {
      out << '[' << p.cuts << ']';
      return out;
  }
code:
  Pie plum{3};
  Pie apple;
  std::cout << plum << apple;
option: [3] [8]
  why: Nobody has printed a space.
option: [3][8] (x)
  why: Yes. First plum, then apple with its default.
option: [3]
  why: The function returns the stream, so apple gets its turn.
```

Notice that the function prints no `'\n'`. Whether the line ends there is for the caller to say.

You can now print your own type like any number. <<qid:cpp_int_07>> asks for such an operator.

```checkpoint
choose: Why does `operator<<` return the stream?
  ( ) So that the text appears faster | The speed is the same.
  (x) So that another << can follow | Yes. It needs a stream on its left.
  ( ) So that the object can be used again | The object was only read. It is still there.
fill: What is the type of the first parameter?
  given:
    struct Jam { int jars = 2; };
  code:
    std::ostream& operator<<(
            [[1]] out,
            const Jam& j) {
        return out << j.jars;
    }
  blank: std::ostream& or std::ostream & | the type
  wrong: std::ostream => A stream cannot be copied. One sign is missing.
  wrong: std::cout => That is one stream, not the type of all of them.
  why: The stream goes in by reference, and the same one comes out.
predict: What does this print?
  given:
    struct Loaf { int kg = 1; };
    std::ostream& operator<<(
            std::ostream& out,
            const Loaf& x) {
        return out << x.kg << "kg";
    }
  code:
    Loaf rye{2};
    std::cout << "rye " << rye;
    std::cout << '!';
  answer: rye 2kg!
  why: The text, then what your function prints, then the last sign.
```

## Changing yourself, then handing yourself back {#int.compound}

Point at your own nose. Everybody in the room can do that, and every finger points at another nose. Objects can do it too. The word for it is `this`.

```cpp item id=purse
struct Purse {
    int coins = 0;
    Purse& operator+=(int n) {
        coins += n;
        return *this;
    }
};
```

```cpp body id=five-more uses=purse
Purse p{10};
p += 5;
std::cout << p.coins;
```

```output
15
```

A minus makes something new. A `+=` changes what stands on its left. So we write this operator as a member function, and the left side is the object it is called on. Only the right side goes in between the parentheses.

Inside a member function, [[this-pointer|this]] is a pointer to that object. You know how to follow a pointer: with a star. So `*this` is the object itself.

In fact it was there all along. When you write `coins += n;`, C++ reads it as `(*this).coins += n;`. You may write the long form too, but few people do.

```widget scene id=self follows=five-more
title: A finger on your own nose
step: A purse with ten coins in it.
  line: 1
  object p Purse coins=10 new
step: The operator is called on p. So inside, this points at p.
  line: 2
  object p Purse coins=10
  label this -> p new
  expr {p += 5;}
step: coins means the coins of p. Five more go in.
  line: 2
  object p Purse coins=15 write
  label this -> p
  expr {coins += n;}
step: The star follows the pointer, so p itself is handed back.
  line: 2
  object p Purse coins=15 read
  label this -> p
  expr return {*this};
```

### Why hand it back?

The line `p += 5;` does not use what comes back. But numbers can do a little more. With an `int` you may write `(a += 2) += 3`, and people expect the same from your type. Here [[return-self|returning the object itself]] pays off. The second `+=` needs something on its left.

The `&` behind the first `Purse` matters. With it, the purse itself comes back. Without it you get a copy, and the second gift goes into that copy. The compiler has nothing against it. You find out when you count your coins.

```widget predict id=twice
title: Two gifts in one line
prompt: Purse is the one from above. What does this print?
given:
  struct Purse {
      int coins = 0;
      Purse& operator+=(int n) {
          coins += n;
          return *this;
      }
  };
code:
  Purse a{1};
  (a += 2) += 3;
  std::cout << a.coins;
option: 3
  why: The first += hands a back. What does the second do?
option: 6 (x)
  why: Yes. Both of them work on the same purse: 1, then 3, then 6.
option: 4
  why: The 2 stays in the purse. Both gifts count.
```

An operator can be perfect, and still change the wrong purse. You have met the reason before, in a loop.

```widget spot id=generous-loop
title: A gift that never arrives
prompt: Every purse should get a coin, but this prints 0. Which line is to blame?
given:
  struct Purse {
      int coins = 0;
      Purse& operator+=(int n) {
          coins += n;
          return *this;
      }
  };
code:
  std::vector<Purse> all(3);
  for (auto p : all) {
      p += 1;
  }
  std::cout << all[0].coins;
answer: 2
why: There is no & behind auto, so each p is a copy. The coin goes away with it.
why 3: This line does its job. But which purse is p?
because: wrong result
fixed: for (auto& p : all) {
```

You can now write an operator that changes its object and hands it back. <<qid:cpp_int_08>> wants one, with a loop inside.

```checkpoint
choose: Inside a member function, what is `*this`?
  ( ) A copy of the object | No copy is made. The star goes to the object that is there.
  ( ) The address of the object | That is this, without the star.
  (x) The object itself | Yes. The word this points at it, and the star follows.
predict: What does this print?
  given:
    struct Jar {
        int plums = 0;
        Jar& operator-=(int n) {
            plums -= n;
            return *this;
        }
    };
  code:
    Jar j{9};
    (j -= 1) -= 4;
    std::cout << j.plums;
  answer: 4
  why: Each -= hands the same jar on: 9, then 8, then 4.
spot: `(b += 1) += 1` leaves only one candle in the box b. Which line is to blame?
  code:
    struct Box {
        int candles = 0;
        Box operator+=(int n) {
            candles += n;
            return *this;
        }
    };
    int main() {
        Box b;
        (b += 1) += 1;
        std::cout << b.candles;
    }
  answer: 3
  why: Without the &, a copy comes back. The second candle goes into the copy.
  why 5: This hands back the object itself. What the caller gets depends on the return type.
  because: wrong result
  fixed: Box& operator+=(int n) {
```

## Small functions without a name {#int.lambdas}

Some jobs come up once. You need an egg cracked. You would not hire somebody, print a badge and clear a locker for that. You say "crack this, please" on the spot. For such jobs C++ has the [[lambda]]:

```cpp body id=halves
auto half = [](double kg) {
    return kg / 2;
};
std::cout << half(1.5);
```

```output
0.75
```

A lambda is a small function that you write in the middle of your code. It has parameters and a body, but no name. Here we keep it in a box called `half`, and then we call it like any other function.

```widget anatomy id=half-pieces
title: A function in a box
code:
  auto half = [](double kg) {
      return kg / 2;
  };
piece: auto | the type | Only the compiler knows the type of a lambda.
piece: half = | the box | The lambda goes in here.
piece: [] | the capture list | More about it below.
piece: (double kg) | what goes in | As for any function.
piece: { | the start | The body begins.
piece: return kg / 2; | the work | Half the weight goes back.
piece: } | the end | The lambda is complete.
piece: ; | the semicolon | The statement ends too.
```

You never wrote what type comes back. The compiler works it out from the `return`. That is a [[deduced-return-type|deduced return type]].

The square brackets are the [[capture-list|capture list]]. Empty, they mean that the lambda takes nothing along. As a rule it cannot use the other boxes of the function it stands in, only what you hand it. How to pack something is a story for the next chapter.

Notice the last `;`. You are filling a box here, and that is a statement like any other. It is the one people forget.

### A function as a value

A lambda is a [[function-as-value|function that you can handle like a value]]. It fits in a box, and you can hand it to another function. That is where lambdas shine. `std::sort` puts the smallest first, unless you bring a rule of your own. In the call below, the third argument is a whole lambda, and it never gets a name:

```widget predict id=biggest-first
title: A rule of your own
prompt: The lambda says whether a goes before b. What does this print?
code:
  std::vector<int> pies{4, 9, 6};
  std::sort(
      pies.begin(), pies.end(),
      [](int a, int b) {
          return a > b;
      });
  std::cout << pies[0] << ' '
            << pies[2];
option: 4 9
  why: That is the usual order. Here the larger one goes first.
option: 9 4 (x)
  why: Yes. The row is now 9 6 4.
option: 4 6
  why: That is the row before the sort.
```

An ordinary function would do as well. The lambda saves you the walk, because the rule stands right where it is used.

Write `>` there and not `>=`. For two equal pies, the answer has to be no, or the sort may go wrong in any way it likes.

### Two of a kind

Inside a lambda you will often want `std::max`, and with it comes a slip you know. Hand it an `int` and a `float`, and the compiler gives up. It will not choose between them.

```widget spot id=mixed-pair
title: One of these pairs does not match
prompt: Which line does the compiler refuse?
code:
  float kg = 1.5f;
  std::cout << std::max(2, 3);
  std::cout << std::max(1.0f, kg);
  std::cout << std::max(0, kg);
answer: 4
why: 0 is an int, and kg is a float. Write 0.0f.
why 3: 1.0f is a float, and so is kg.
```

```widget cell id=to-grams
title: From kilos to grams
task: Make a lambda named to_grams. It takes a double named kg, and its one line returns the same weight in grams.
ctx: fn void _q()
start: auto to_grams =
key:
  auto to_grams = [](double kg) {
      return kg * 1000;
  };
accept: auto to_grams = [](double kg) { return 1000 * kg; };
accept: auto to_grams = [](double kg) { return kg * 1000.0; };
accept: auto to_grams = [](double kg) { return 1000.0 * kg; };
accept: auto to_grams = [](double kg) { return kg * 1e3; };
accept: auto to_grams = [](double kg) { return kg * 10 * 100; };
accept: auto to_grams = [](double kg) -> double { return kg * 1000; };
accept: auto to_grams = [](double kg) -> double { return 1000 * kg; };
accept: auto to_grams = [](double kg) -> double { return kg * 1000.0; };
accept: auto to_grams = [](const double kg) { return kg * 1000; };
accept: auto to_grams = [](const double& kg) { return kg * 1000; };
accept: auto to_grams = [=](double kg) { return kg * 1000; };
accept: auto to_grams = [&](double kg) { return kg * 1000; };
accept: auto to_grams = [](double kg) { return (kg * 1000); };
accept: auto to_grams = [](double kg) { double g = kg * 1000; return g; };
free: g
accept: auto to_grams = [](double kg) { kg *= 1000; return kg; };
accept: auto to_grams{[](double kg) { return kg * 1000; }};
accept: const auto to_grams = [](double kg) { return kg * 1000; };
reject: auto to_grams = [](double kg) { return kg * 1000; } => missing `;`
reject: auto to_grams = [](double kg) { return kg * 1000 }; => missing `;`
reject: auto to_grams = [](double kg) { return kg / 1000; }; => structure mismatch
reject: auto to_grams = [](int kg) { return kg * 1000; }; => structure mismatch
reject: auto to_grams = [kg]() { return kg * 1000; }; => structure mismatch
reject: auto to_grams = (double kg) { return kg * 1000; }; => structure mismatch
reject: double to_grams = [](double kg) { return kg * 1000; }; => structure mismatch
reject: double to_grams(double kg) { return kg * 1000; } => structure mismatch
reject: auto to_grams = [](double kg) { kg * 1000; }; => no `return`
coach: ^\s*(double|int|float)\b => Start with auto.
coach: \[\s*[^\]&=\s] => Leave the square brackets empty.
coach: =\s*\( => The square brackets come first, even empty.
coach: \(\s*(int|float)\b => The task says double.
coach: kg\s*/ => A kilo has 1000 grams.
coach: \bcout\b => It hands the grams back, and prints nothing.
coach: \{\s*(kg\s*\*|1000) => That works out the grams, and keeps them. return is missing.
coach: 1000(\.0)?\s*\}|kg\s*\} => The return line needs its own ;
coach: \}\s*$ => The statement needs a ; at the end.
miss: Behind the = come the square brackets, (type name), { return the grams; } and a last ;
hint: Take half, and change the sum.
says: 2.5 goes in, and 2500 comes out.
```

You can now write a small function on the spot, keep it in a box, and hand it over. <<qid:cpp_int_09>> asks for one with `std::max` in it.

```checkpoint
choose: What does the empty `[]` in front of a lambda say?
  ( ) It has no parameters | Those stand in the round ones.
  (x) It takes nothing from outside | Yes. It has only what you hand it.
  ( ) It gives back an empty row | There is no vector here.
predict: What does this print?
  code:
    auto with_tip = [](int coins) {
        return coins + 2;
    };
    std::cout << with_tip(5) << ' '
              << with_tip(1);
  answer: 7 3
  why: Each call puts its own number in coins.
spot: Which line does the compiler refuse?
  code:
    double kg = 2.5;
    std::cout << std::max(kg, 3.0);
    std::cout << std::max(kg, 2);
    std::cout << std::max(3, 2);
  answer: 3
  why: kg is a double and 2 is an int. Write 2.0, and they match.
```

## Recap {#int.recap}

One chapter ago, a class was a room full of children.

- A struct keeps values together: <<sec:cpp:int.structs|Your own kind of box>>.
- `const` behind the parentheses means "I only look": <<sec:cpp:int.member-functions|Functions that belong to a type>>.
- A constructor builds, and `private` guards: <<sec:cpp:int.classes|Keeping the inside safe>>.
- Last built, first to go: <<sec:cpp:int.lifetime|Clean-up you cannot forget>>.
- Row times width, plus column: <<sec:cpp:int.grids|A table in one row>>.
- A sign is a function too: <<sec:cpp:int.operators|Teaching + to your type>>. For `<<`, return the stream: <<sec:cpp:int.streams|Printing your own type>>.
- `*this` is the object itself: <<sec:cpp:int.compound|Changing yourself>>.
- A lambda is a function without a name: <<sec:cpp:int.lambdas|Small functions without a name>>.

Try these next. The Intermediate tier has ten questions, from <<qid:cpp_int_01>> to <<qid:cpp_int_10>>.
