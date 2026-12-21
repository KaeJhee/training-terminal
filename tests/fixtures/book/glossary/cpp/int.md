id: constructor
term: constructor
also: constructors, ctor
section: int.classes
def: The function that runs when an object is made. It has the type's own name and no return type. Its job is to leave the object ready to use.
kind: item
example:
  struct Till {
      explicit Till(int coins) : coins(coins) {}
      int coins;
  };
see: member-initialiser-list, destructor, explicit

id: raii
term: RAII
also: resource acquisition is initialization, scope-bound clean-up
section: int.lifetime
def: Tie a resource to an object: the constructor takes it, the destructor gives it back. Clean-up then happens on every way out, even when an error is thrown. The letters matter less than the habit.
example:
  {
      std::vector<int> ages(100);   // memory taken
  }                                 // memory given back
see: destructor, unique-ptr, lock-guard
