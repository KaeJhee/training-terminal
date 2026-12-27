id: struct
term: struct
also: structs, structure, aggregate initialisation, aggregate initialization, aggregate
section: int.structs
def: A type of your own that keeps several values together. A list in braces fills the members in order, from the top: that is aggregate initialisation. Its last brace needs a semicolon.
kind: item
example:
  struct Order { std::string who; int buns = 2; };
  Order lunch{"Otto", 6};
  int count = lunch.buns;   // 6
see: data-member, object, class

id: data-member
term: data member
also: data members, member variable, members
section: int.structs
def: A value inside a type of your own. It has a type and a name, and every object has one of its own. A dot reaches it.
example:
  struct Tea { int cups = 1; };
  Tea mine;
  mine.cups = 3;
  int seen = mine.cups;   // 3
see: struct, dot-operator, access-control

id: default-member-initialiser
term: default member initialiser
also: default member initializer, default member value
section: int.structs
def: The value that a member gets when nobody gives it another one. You write it behind the name, inside the struct.
kind: item
example:
  struct Bun { int grams = 70; };
  Bun plain;
  int weight = plain.grams;   // 70
see: data-member, initialisation, member-initialiser-list

id: object
term: object
also: objects, instance
section: int.structs
def: One thing made from a type, with values of its own. The type is the pad of slips, and an object is one slip filled in.
example:
  struct Cake { int candles = 8; };
  Cake small;
  Cake big{40};
  int fire = big.candles;   // 40
see: struct, data-member, object-lifetime

id: member-function
term: member function
also: member functions, method, methods, implicit object
section: int.member-functions
def: A function that belongs to a type. You call it with a dot. The object in front of the dot is the implicit object: inside the function, a member's name means the member of that object.
kind: item
example:
  struct Jug {
      int cups = 4;
      int half() const { return cups / 2; }
  };
see: const-member-function, dot-operator, this-pointer

id: const-member-function
term: const member function
also: const member functions, const method
section: int.member-functions
def: A member function that promises not to change its object. The word `const` stands behind the parentheses. Through a [[const-reference]] you can call only functions with that promise.
kind: item
example:
  struct Tart {
      int slices = 8;
      bool any() const { return slices > 0; }
  };
see: member-function, const, const-reference

id: class
term: class
also: classes
section: int.classes
def: A type of your own whose members start out private. In everything else it is like a struct. Take one when there is something to guard.
kind: item
example:
  class Bell {
  public:
      void ring() { std::cout << "Ding!\n"; }
  };
see: struct, access-control, invariant

id: access-control
term: access control
also: public, private, public and private
section: int.classes
def: Who may use a member. Below `public:` everybody may, below `private:` only the functions of the class itself. A struct starts out public, and a class private.
kind: item
example:
  class Drawer {
  public:  int spoons() const { return n_; }
  private: int n_ = 6; };
see: class, struct, invariant

id: constructor
term: constructor
also: constructors, ctor
section: int.classes
def: The function that runs when an object is made. It has the type's own name and no return type. Its job is to leave the object ready to use.
kind: item
example:
  struct Till {
      explicit Till(int n) : coins(n) {}
      int coins;
  };
see: member-initialiser-list, destructor, explicit

id: member-initialiser-list
term: member initialiser list
also: member initializer list, initialiser list, initializer list
section: int.classes
def: The part of a constructor between the colon and the body. It gives the members their first values. They are built in the order in which the class declares them, not in the order of the list.
kind: item
example:
  struct Tray { int buns; int free;
      explicit Tray(int b) : buns(b), free(12 - b) {}
  };
see: constructor, default-member-initialiser, explicit

id: explicit
term: explicit
also: explicit constructor
section: int.classes
def: A word in front of a constructor. It stops C++ from building the object unasked, when a plain value turns up where the object is wanted.
kind: item
example:
  struct Crate {
      explicit Crate(int n) : jars(n) {}
      int jars;
  };
see: constructor, type-conversion

id: invariant
term: invariant
also: invariants, class invariant
section: int.classes
def: A rule that should always be true for an object, such as "never more cookies than room". The constructor sets it up, and private members help to keep it.
kind: item
example:
  class Dial {
  public:  void up() { if (n_ < 10) { ++n_; } }
  private: int n_ = 0; };
see: class, access-control, constructor

id: object-lifetime
term: object lifetime
also: lifetime, lifetimes
section: int.lifetime
def: The time from the making of an object to its end. For a variable, it ends at the closing brace of the block that it was made in.
example:
  {
      std::string note = "Back at two";
      std::cout << note;
  }   // note is gone
see: destructor, block-scope, raii

id: destructor
term: destructor
also: destructors, dtor, destruction order, order of destruction
section: int.lifetime
def: The function that runs when an object goes away. Its name is `~` and the name of the type. In one block, the order of destruction is turned round: the last one built is destroyed first.
kind: item
example:
  struct Lamp {
      ~Lamp() { std::cout << "off\n"; }
  };
see: constructor, object-lifetime, raii

id: raii
term: RAII
also: resource acquisition is initialization, resource acquisition is initialisation, scope-bound clean-up
section: int.lifetime
def: Tie a resource to an object: the constructor takes it, the destructor gives it back. Clean-up then happens on every way out, even when an error is thrown and caught further up. The letters matter less than the habit.
example:
  {
      std::vector<int> ages(100);   // memory taken
  }                                 // memory given back
see: destructor, unique-ptr, lock-guard

id: row-major
term: row-major order
also: row major, row-major
section: int.grids
def: A way to keep a table in one long row: all of row 0, then all of row 1. The index is the row times the width, plus the column. The width is the number of columns.
example:
  int width = 5;
  int spot = 2 * width + 3;   // 13
see: index, vector, stride

id: overloading
term: overloading
also: overload, overloads, function overloading, overload resolution @ mas.sfinae
section: int.operators
def: Several functions share one name, and differ in their parameters. The compiler looks at the types you hand over, and takes the one that fits best. That choice is called overload resolution.
kind: item
example:
  void pack(int buns) { std::cout << "bag"; }
  void pack(double kg) { std::cout << "box"; }
see: function, operator-overloading, parameter

id: operator-overloading
term: operator overloading
also: operator function, overloaded operator, non-member function, free function
section: int.operators
def: Giving a sign a meaning for your own type, with a function called `operator` and the sign. It can stand in the type or, as a non-member function, beside it.
kind: item
example:
  struct Weight { int grams = 0; };
  bool operator<(Weight a, Weight b) {
      return a.grams < b.grams;
  }
see: overloading, ostream, member-function

id: temporary
term: temporary
also: temporaries, temporary object
section: int.operators
def: An object without a name, made in the middle of a statement. As a rule it is gone when the statement ends. Keep it by putting it in a box.
example:
  std::string who = "Nora";
  std::size_t n = (who + "!").size();   // 5
see: object, object-lifetime, expression

id: ostream
term: std::ostream
also: output stream, stream operator, operator<<
section: int.streams
def: The type of a place that takes output, such as `std::cout` or a file. The stream operator `<<` puts a value in and hands the stream back, so that the next `<<` can follow.
kind: item
example:
  struct Cup { int no = 1; };
  std::ostream& operator<<(std::ostream& out,
          const Cup& c) { return out << c.no; }
see: cout, insertion-operator, operator-overloading

id: this-pointer
term: this
also: this pointer, *this, return *this
section: int.compound
def: Inside a member function, a pointer to the object that the function was called on. So `*this` is the object itself. With `return *this;` an operator hands that object back, so that another call can follow.
kind: item
example:
  struct Jar {
      int plums = 9;
      Jar& eat() { --plums; return *this; }
  };
see: pointer, member-function, reference

id: lambda
term: lambda
also: lambdas, lambda expression, closure, function as value, deduced return type
section: int.lambdas
def: A small function without a name. You can handle it like a value: keep it in a box or hand it over. Its return type is deduced, which means that the compiler works it out.
example:
  auto dozens = [](int n) { return 12 * n; };
  int eggs = dozens(3);   // 36
see: capture-list, function, auto

id: capture-list
term: capture list
also: captures, capture, capture by value @ exp.transform, capture by reference @ exp.transform
section: int.lambdas
def: The square brackets in front of a lambda. They name what it takes along from outside. A plain name packs a copy: capture by value. An `&` in front of it packs the box itself: capture by reference. Empty brackets pack nothing.
example:
  int tip = 2;
  auto pay = [tip](int coins) { return coins + tip; };
  int all = pay(5);   // 7
see: lambda, pass-by-value, reference
