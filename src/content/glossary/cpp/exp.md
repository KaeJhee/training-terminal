id: template
term: template
also: templates, function template, type parameter, typename
section: exp.templates
def: A recipe with a blank for the type. The blank, here `T`, is its type parameter. The compiler fills it in and writes the real function when you use it. The type must be able to do what the recipe asks.
kind: item
example:
  template <typename T>
  T triple(T v) { return v + v + v; }
see: argument-deduction, instantiation, class-template

id: argument-deduction
term: argument deduction
also: template argument deduction, type deduction for templates
section: exp.templates
def: The compiler works out the blanks of a template from the values in the call. Values that fill the same blank must agree on its type, or you say the type yourself.
example:
  int most = std::max(3, 8);   // 8
  double told = std::max<double>(3, 4.5);   // 4.5
see: template, auto, instantiation

id: instantiation
term: instantiation
also: instantiate, template instantiation
section: exp.templates
def: A real function or type, made from a template by filling in its blanks. The compiler makes one for each type you use, before the program runs.
example:
  std::vector<int> ages;         // one
  std::vector<double> weights;   // another
see: template, class-template, compiler

id: class-template
term: class template
also: class templates, struct template
section: exp.class-templates
def: A type with a blank in it, to be filled between `<` and `>`. `std::vector` is one, and `std::vector<int>` is the type you get from it.
kind: item
example:
  template <typename T>
  struct Crate { T inside = T{}; };
  Crate<int> tins;
see: template, vector, value-initialisation

id: value-initialisation
term: value initialisation
also: value initialization, value-initialized, T{}
section: exp.class-templates
def: Empty braces behind a type make a value from nothing. That is 0 for a number, `false` for a `bool`, an empty text for a string. A type of your own gets its defaults. In a template you write it as `T{}`.
example:
  int none = int{};   // 0
  bool open = bool{};   // false
see: initialisation, class-template, list-initialisation

id: std-array
term: std::array
section: exp.class-templates
def: A row whose length is fixed and part of its type. It knows its own size, but it can never grow. It comes from the header `<array>`.
example:
  std::array<int, 3> box{5, 6, 7};
  int last = box[2];   // 7
  std::size_t places = box.size();   // 3
see: vector, built-in-array, non-type-parameter

id: non-type-parameter
term: non-type parameter
also: non-type template parameter, value parameter
section: exp.class-templates
def: A blank in a template that is filled with a value, mostly a number, and not with a type. The value must be known before the program runs.
kind: item
example:
  template <std::size_t N>
  void fill(std::array<int, N>& row) {
      for (int& x : row) { x = 1; }
  }
see: std-array, template, size-t

id: inner-product
term: std::inner_product
also: dot product
section: exp.class-templates
def: Multiplies two rows pair by pair and adds the results to a start value. The start value also decides the type of the total. The second row must be at least as long as the first.
example:
  std::vector<int> many{2, 3}, cost{9, 4};
  int bill = std::inner_product(
      many.begin(), many.end(),
      cost.begin(), 0);
see: accumulate, iterator, running-total

id: stack
term: stack
also: stack memory
section: exp.heap
def: The memory for the boxes of the functions that are running. A box in there is gone at the closing brace of its block. You never tidy it up yourself.
example:
  {
      int rolls = 12;   // on the stack
  }                     // gone
see: heap, call-stack, block-scope

id: heap
term: heap
also: free store, heap memory
section: exp.heap
def: The memory for things that must outlive a block. A thing stays there until it is deleted, by hand or by its owner.
example:
  auto kept =
      std::make_unique<int>(24);
  int seen = *kept;   // 24
see: stack, new-delete, unique-ptr

id: new-delete
term: new and delete
also: new-delete, double delete
section: exp.heap
def: `new` makes a thing on the heap and gives you its address. `delete` destroys it and hands the place back. Do that exactly once. A double delete, the same thing twice, is undefined behaviour.
example:
  int* p = new int(24);
  int seen = *p;   // 24
  delete p;
see: heap, memory-leak, unique-ptr

id: memory-leak
term: memory leak
also: memory leaks
section: exp.heap
def: A thing on the heap that nobody can reach any more, so nobody can delete it. The program runs on, and takes more and more memory.
kind: danger
example:
  int* p = new int(1);
  p = new int(2);   // the 1 is lost
  delete p;
see: new-delete, heap, ownership

id: ownership
term: ownership
section: exp.unique-ptr
def: Who has to clean up a thing. The owner destroys it when it goes itself. Everybody else may look, but never deletes.
kind: item
example:
  // reads, but does not own
  int peek(const int* p) { return *p; }
  // becomes the owner
  void keep(std::unique_ptr<int> p) {}
see: unique-ptr, shared-ptr, raii

id: unique-ptr
term: std::unique_ptr
also: unique pointer, smart pointer, std::make_unique, move-only
section: exp.unique-ptr
def: The only owner of a thing on the heap, from the header `<memory>`. It works like a pointer, and deletes the thing when it goes. `std::make_unique` makes both. It is move-only: you can hand it on, but not copy it.
example:
  auto a = std::make_unique<int>(5);
  auto b = std::move(a);
  int seen = *b;   // 5
see: ownership, std-move, shared-ptr

id: arrow-operator
term: arrow (->)
also: arrow operator
section: exp.unique-ptr
def: Reaches a member through a pointer. `p->size()` is short for `(*p).size()`.
example:
  std::string name = "Nora";
  std::string* p = &name;
  std::size_t letters = p->size();   // 4
see: dot-operator, pointer, unique-ptr

id: std-move
term: std::move
section: exp.unique-ptr
def: Permission to take a value's insides instead of copying them. It moves nothing by itself. The header is `<utility>`. Afterwards, give the old variable a new value or let it go. An emptied `std::unique_ptr` is sure to hold `nullptr`.
example:
  std::string label = "rye";
  std::string kept = std::move(label);
see: move-semantics, moved-from, unique-ptr

id: rvalue
term: lvalue and rvalue
also: lvalue, rvalue, lvalues, rvalues
section: exp.move
def: Roughly, two kinds of value. An lvalue has a name or a lasting place, so C++ copies from it. An rvalue is on its way, or marked with `std::move`, so its insides may be taken.
example:
  std::string rye = "rye";
  std::string a = rye;         // lvalue
  std::string b = rye + "!";   // rvalue
see: std-move, move-semantics, temporary

id: move-semantics
term: move semantics
also: move and copy
section: exp.move
def: Handing over the insides of a value instead of copying them. The new owner takes, say, a whole row from the heap, and no element is touched.
example:
  std::vector<int> rack = {4, 7, 9};
  auto next = std::move(rack);
  std::size_t got = next.size();   // 3
see: std-move, move-constructor, copy

id: moved-from
term: moved-from
also: moved-from object, moved-from value
section: exp.move
def: What a value is called after its insides were taken. For library types it is still valid, but do not count on what it holds. Give it a new value, or let it go.
example:
  std::string a = "rye";
  std::string b = std::move(a);
  a = "spelt";   // safe to read again
see: std-move, move-semantics, unique-ptr

id: exception
term: exception
also: exceptions, try and catch, runtime_error
section: exp.errors
def: An alarm that a function throws when it cannot go on. The program leaves one function after another until a `catch` fits. `try` marks the part that is watched. `std::runtime_error` comes from the header `<stdexcept>`.
example:
  try {
      throw std::runtime_error("smoke");
  }
  catch (const std::exception& e) {}
see: stack-unwinding, noexcept, run-time

id: stack-unwinding
term: stack unwinding
also: unwinding
section: exp.errors
def: What happens between a `throw` and its `catch`. The functions in between are left one by one, and the destructors of their boxes run.
example:
  try {
      std::vector<int> row(9);
      throw std::runtime_error("stop");
  } catch (const std::exception& e) {}
see: exception, destructor, raii

id: noexcept
term: noexcept
also: move if noexcept, move_if_noexcept
section: exp.errors
def: A promise that no exception leaves a function. If one tries, the program is ended. A growing vector moves its elements when their type promises this. Otherwise it copies them if it can: move if noexcept.
kind: item
example:
  int half(int n) noexcept {
      return n / 2;
  }
see: exception, move-constructor, reallocation

id: rvalue-reference
term: rvalue reference
also: rvalue references, T&&
section: exp.move-constructor
def: A reference that only accepts a value you may take from. You write `&&` behind the type. Inside the function it has a name, so you need `std::move` again.
kind: item
example:
  void take(std::string&& text) {
      std::string mine = std::move(text);
  }
see: rvalue, move-constructor, reference

id: move-constructor
term: move constructor
also: move constructors
section: exp.move-constructor
def: The constructor that builds an object by taking the parts of an old one. It should be `noexcept`, so that a growing vector uses it.
kind: item
example:
  struct Bag {
      std::string tag;
      Bag(Bag&& b) noexcept : tag(std::move(b.tag)) {}
  };
see: rvalue-reference, noexcept, rule-of-zero

id: rule-of-zero
term: rule of zero
section: exp.move-constructor
def: If every member looks after itself, write no destructor and nothing for copying or moving. The compiler puts it all together for you.
kind: item
example:
  struct Order {
      std::string who;
      std::vector<int> cakes;
  };
see: move-constructor, destructor, raii

id: shared-ptr
term: std::shared_ptr
also: shared pointer, std::make_shared
section: exp.shared-ptr
def: A pointer that can share its object with other owners. The last one that goes deletes it. `std::make_shared` builds an object together with its first owner. The header is `<memory>`.
example:
  auto ann = std::make_shared<int>(7);
  auto ben = ann;   // a second owner
  int seen = *ben;   // 7
see: reference-count, unique-ptr, weak-ptr

id: reference-count
term: reference count
also: reference counting, use_count
section: exp.shared-ptr
def: How many owners a shared object has. A new owner adds 1, and one that goes takes 1 away. At 0 the object is destroyed.
example:
  auto ann = std::make_shared<int>(7);
  auto ben = ann;
  long owners = ann.use_count();   // 2
see: shared-ptr, weak-ptr

id: weak-ptr
term: std::weak_ptr
also: weak pointer
section: exp.shared-ptr
def: A pointer that knows a shared object without counting as an owner. `lock()` gives you a `std::shared_ptr`, which is empty if the object is gone.
example:
  auto ann = std::make_shared<int>(7);
  std::weak_ptr<int> hint = ann;
  long owners = ann.use_count();   // 1
see: shared-ptr, reference-count

id: thread
term: thread
also: threads, std::thread
section: exp.threads
def: A part of the program that works at the same time as the rest. `std::thread` starts one with a function. `join()` waits until it is done.
example:
  int eggs = 0;
  std::thread t([&eggs]() { eggs = 6; });
  t.join();
  int now = eggs;   // 6
see: data-race, mutex

id: data-race
term: data race
also: race
section: exp.threads
def: Two threads use one variable at the same time, at least one writes, and nothing makes them take turns. The result is undefined behaviour. A mutex makes them take turns.
kind: item
example:
  void arrive(std::mutex& door, int& guests) {
    std::lock_guard<std::mutex> hold(door);
    guests += 1;
  }
see: mutex, lock-guard, thread

id: mutex
term: std::mutex
also: mutexes, critical section
section: exp.threads
def: A lock that only one thread can hold at a time. The others wait. What runs while it is held is the critical section.
kind: item
example:
  std::mutex spoon;
  void stir() {
      std::lock_guard<std::mutex> turn(spoon);
  }
see: lock-guard, data-race, thread

id: lock-guard
term: std::lock_guard
section: exp.threads
def: Locks a mutex when it is made, and opens it again at the closing brace of its block. That happens on every way out. Give it a name, or it opens at once.
kind: item
example:
  std::mutex spoon;
  void stir() {
      std::lock_guard<std::mutex> turn(spoon);
  }
see: mutex, raii, destructor

id: transform
term: std::transform
section: exp.transform
def: Calls a function for every element of a row and writes the answers to a place you name. It can also take pairs from two rows. There must be room for them already.
example:
  std::vector<int> cm = {4, 9};
  std::transform(cm.begin(), cm.end(),
      cm.begin(), [](int x) { return x / 2; });
  int first = cm[0];   // 2
see: lambda, capture-list, standard-algorithm
