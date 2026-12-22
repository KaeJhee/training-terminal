## One owner: std::unique_ptr {#exp.unique-ptr}

The bakery has a store cupboard with one key. Whoever holds the key looks after the cupboard, and empties it before going home. There is only one key, so nobody has to ask whose job it is.

Holding that key is called [[ownership]]. In the last section nobody was sure who should `delete` the object. It was missed, or done twice. [[unique-ptr|std::unique_ptr]] is the key: a small object that owns one thing on the heap and deletes it when the owner itself goes away.

Here is something to own. It tells us when it is destroyed.

```cpp item id=oven-timer
struct OvenTimer {
    explicit OvenTimer(int m) : minutes(m) {}
    ~OvenTimer() {
        std::cout << "timer gone after " << minutes << '\n';
    }
    int minutes;
};
```

And here is one owner, inside a pair of braces:

```cpp body id=one-owner uses=oven-timer
{
    auto timer = std::make_unique<OvenTimer>(25);
    std::cout << "baking for " << timer->minutes << '\n';
}
std::cout << "kitchen closed\n";
```

```output
baking for 25
timer gone after 25
kitchen closed
```

There is no `delete` anywhere, yet the timer is gone before the last line. `timer` is an ordinary local variable, so its destructor runs at the closing brace. That destructor deletes the `OvenTimer`. It is the clean-up you met with destructors, now looking after the heap.

```widget scene id=one-key follows=one-owner
title: One key, one cupboard
step: make_unique builds an OvenTimer on the heap. timer, on the stack, points at it and owns it.
  line: 2
  stack timer -> A new
  heap A OvenTimer minutes=25 new
step: The arrow follows the pointer to the object and reads minutes.
  line: 3
  stack timer -> A
  heap A OvenTimer minutes=25 read
  screen baking for 25
step: The brace closes. timer is destroyed, and it deletes what it owns.
  line: 4
  stack timer gone
  heap A OvenTimer minutes=25 gone
  screen timer gone after 25
step: Nothing is left on the heap.
  line: 5
  screen kitchen closed
```

```widget anatomy id=make-line uses=oven-timer
code: auto timer = std::make_unique<OvenTimer>(25);
piece: auto | the type, worked out for you | Here it is std::unique_ptr<OvenTimer>. The right side already says so.
piece: timer = | the owner | A variable on the stack. It gets what the right side makes.
piece: std::make_unique | the maker | Builds the object on the heap and gives you its only owner.
piece: <OvenTimer> | what to build | The type of the object.
piece: (25); | how to build it | These values go to OvenTimer's constructor.
```

To reach the object, use `timer->minutes` for a member, or `*timer` for the whole thing, as with a plain pointer.

### You cannot copy a key

Suppose two owners held the same object. Both would delete it, and deleting twice is undefined behaviour. So C++ refuses the copy before your program ever runs:

```cpp body error="use of deleted function" id=no-copy uses=oven-timer
auto timer = std::make_unique<OvenTimer>(25);
auto second = timer;
```

"Deleted function" sounds odd. It means the authors of `unique_ptr` switched copying off on purpose.

### Handing the key over

You can still give the key away. You say so out loud, with [[std-move|std::move]]:

```cpp item id=look-or-take uses=oven-timer
void show(const OvenTimer& t) {
    std::cout << "showing " << t.minutes << '\n';
}
void recycle(std::unique_ptr<OvenTimer> t) {
    std::cout << "taking " << t->minutes << '\n';
}
```

```cpp body id=hand-over uses=oven-timer,look-or-take
auto timer = std::make_unique<OvenTimer>(10);
show(*timer);
recycle(std::move(timer));
if (timer == nullptr) { std::cout << "hands empty\n"; }
```

```output
showing 10
taking 10
timer gone after 10
hands empty
```

Look at the two functions. `show` takes a `const` reference, so it only looks. `recycle` takes a `unique_ptr` by value, so it becomes the owner, and the timer dies when it is done. You can read who owns what from the first line of each function.

`std::move` does not move anything by itself. It says "you may take this". The new owner does the taking. After that, `timer` holds `nullptr`, so do not follow it until you give it something new.

### Do you need one?

Often you do not. `OvenTimer timer(25);` is shorter, and it cleans up too. Reach for `unique_ptr` when an object must stay after its braces close and returning it will not do, or when it is too big for the stack. It costs almost nothing: on common compilers it is the same size as a plain pointer.

### Your turn

```widget cell id=own-a-mixer
task: Make a variable mixer that owns a new Mixer built from 3, using std::make_unique.
ctx: fn void _q()
given:
  struct Mixer {
    explicit Mixer(int s) : speed(s) {}
    int speed;
  };
start: auto mixer =
key: auto mixer = std::make_unique<Mixer>(3);
accept: std::unique_ptr<Mixer> mixer = std::make_unique<Mixer>(3);
reject: Mixer* mixer = new Mixer(3); => raw `new`
hint: The type to build goes in angle brackets, and the 3 goes in the round ones.
```

You can now give a heap object one owner, look at it without taking it, and hand it over. Try <<qid:cpp_exp_02>>, then <<qid:cpp_exp_08>>.

```checkpoint
choose: When is the object behind a unique_ptr deleted?
  ( ) When you call delete | You never write delete here. Doing it yourself would delete twice.
  (x) When its owner is destroyed | Yes. The owner's destructor does it, on every way out.
  ( ) When the program ends | It happens much sooner, at the owner's closing brace.
spot: Which line does not compile?
  given:
    struct Mixer {
      explicit Mixer(int s) : speed(s) {}
      int speed;
    };
  code:
    auto big = std::make_unique<Mixer>(9);
    auto spare = big;
    auto last = std::move(big);
  answer: 2
  why: Line 2 asks for a copy. Line 3 hands the key over, which is allowed.
choose: You write a function that only reads a Mixer. What should it take?
  ( ) std::unique_ptr<Mixer> | That would take the key away from the caller.
  (x) const Mixer& | Yes. It looks, and leaves the owner alone.
  ( ) Mixer* that it deletes | Then two places would delete the same object.
```
