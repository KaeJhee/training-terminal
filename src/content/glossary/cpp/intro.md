id: list-initialisation
term: list initialisation
also: list initialization, brace initialisation, brace initialization, uniform initialization, narrowing conversion
section: intro.declarations
def: Giving a box its first value in braces, as in `int trays{3};`. It refuses a value that might not fit whole, such as 3.7 for an int. Squeezing it in anyway is called narrowing.
example:
  int trays{3};
  double flour_kg{1.5};
see: initialisation, const, type-conversion

id: const
term: const
also: constant, read-only
section: intro.declarations
def: A word that makes a box read-only: it keeps its first value. That value has to stand on the line that makes the box. Any line that tries to store another one is a compile error.
example:
  const int dozen = 12;
  int buns = 2 * dozen;   // 24
see: initialisation, assignment, constexpr

id: float
term: float
also: 2.5f
section: intro.declarations
def: A smaller type for numbers with a decimal point. It usually keeps about 7 digits, where a double keeps about 15. An f behind a number with a point makes it a float.
example:
  float salt = 2.5f;
  float pinch = 0.5f;
see: double, literal, type

id: integer-division
term: integer division
also: whole-number division, truncation, ceiling division @ mas.constexpr
section: intro.division
def: Dividing one whole number by another drops everything after the point, so 7 / 2 is 3. Turn one side into a double first to keep the decimals. Ceiling division rounds up instead: first add one less than the number you divide by.
example:
  int plates = 7 / 2;      // 3
  double each = 7.0 / 2;   // 3.5
see: remainder, static-cast

id: remainder
term: remainder (%)
also: %, modulo, modulus, what is left over
section: intro.division
def: What is left over after dividing whole numbers, written `%`. So `7 % 2` is 1. When `n % 2` is 0, n is even. The number behind the `%` must not be 0.
example:
  int buns = 14;
  int left_over = buns % 4;   // 2
see: integer-division, expression

id: type-conversion
term: type conversion
also: conversion, convert, implicit conversion
section: intro.division
def: Making a value of one type out of a value of another. C++ often does it by itself, as in `7.0 / 2`, where the 2 becomes 2.0. You can also ask for it with a static_cast.
example:
  int bags = 1.5;     // 1
  double kilos = 3;   // 3
see: static-cast, list-initialisation, integer-division

id: static-cast
term: static_cast
also: cast, casting, type cast
section: intro.division
def: Asks for a value as another type: `static_cast<double>(buns)`. The box called buns stays as it is. To keep the decimals of a division, cast one side before you divide.
example:
  int buns = 7;
  double each = static_cast<double>(buns) / 2;   // 3.5
see: type-conversion, integer-division, double

id: logical-operators
term: logical operators
also: logical operator, &&, ||, !, logical and, logical or, logical not
section: intro.logic
def: Three signs for joining and turning answers. `&&` is true when both sides are true, `||` when at least one is, and `!` turns true into false and false into true.
example:
  int degrees = 200;
  bool right = degrees > 180 && degrees < 220;   // true
  bool wrong = !right;   // false
see: comparison, bool, condition

id: conditional-operator
term: conditional operator (?:)
also: conditional operator, ?:, ternary operator
section: intro.branches
def: Picks one of two values: `question ? yes : no`. Only the part that is picked gets worked out. Use it to choose a value, and `if` to choose what to do.
example:
  int loaves = 3;
  int coins = loaves > 2 ? 10 : 12;   // 10
see: if-else, condition, expression

id: block-scope
term: scope
also: block scope, local variable
section: intro.branches
def: The part of the program where a name counts. A box that is made between two braces can be used from its own line to the closing brace. After that it is gone.
example:
  int cakes = 2;
  { int eggs = 6; cakes = eggs / 2; }
  // From here on, eggs is gone.
  int now = cakes;   // 3
see: braces, variable, for-loop

id: while-loop
term: while loop
also: loop, while (...)
section: intro.loops
def: Repeats the lines between its braces as long as its question is true. The question comes before every round, so there may be no round at all. Something inside must change the answer, or it never ends.
example:
  int rounds = 3;
  while (rounds > 0) { --rounds; }
  int now = rounds;   // 0
see: for-loop, condition, off-by-one

id: for-loop
term: for loop
also: loop counter, counter
section: intro.loops
def: A loop with a start, a question and a step in its first line. The question comes before every round, the step after it. The loop counter belongs to the loop and is gone afterwards.
example:
  for (int k = 1; k <= 3; ++k) {
      std::cout << k << ' ';
  }
see: while-loop, off-by-one, running-total

id: off-by-one
term: off-by-one mistake
also: off by one, off-by-one error, fencepost error
section: intro.loops
def: One round too many or one too few, often because of `<=` instead of `<`. Walk through the first round and the last one by hand to find it.
example:
  int rounds = 0;
  for (int k = 0; k <= 4; ++k) { ++rounds; }
  int made = rounds;   // 5
see: for-loop, comparison, while-loop

id: running-total
term: running total
also: accumulator
section: intro.loops
def: A box that gets a bit more in every round of a loop. It is made in front of the loop, so that it is not made anew each time. For a sum it starts at 0.
example:
  int buns = 0;
  for (int k = 3; k > 0; --k) { buns += k; }
  int tower = buns;   // 6
see: for-loop, assignment, accumulate

id: function
term: function
also: functions
section: intro.functions
def: A recipe with a name. It takes values, does some work and can hand one value back. You write it once and call it as often as you like.
kind: item
example:
  int perimeter(int w, int h) { return 2 * (w + h); }
  int fence = perimeter(3, 4);   // 14
see: parameter, return-value, void

id: parameter
term: parameter
also: parameters, argument, arguments
section: intro.functions
def: A box in the parentheses of a function that takes in a value. The value that you hand over in the call is the argument. Arguments go to the parameters by their place.
kind: item
example:
  // eggs is the parameter
  int omelettes(int eggs) { return eggs / 3; }
  // twelve is the argument
  int made = omelettes(12);   // 4
see: function, pass-by-value, function-call

id: return-value
term: return value
also: returned value, return statement
section: intro.functions
def: The value that a function hands back. `return` sends it and ends the function. Its type stands in front of the function's name. Braces behind `return` build it from a list. A function that promises one and forgets it has undefined behaviour, except `main`.
kind: item
example:
  int slices(int cakes) { return 8 * cakes; }
  int plates = slices(2);   // 16
see: function, void, function-call

id: function-call
term: function call
also: call a function, calling a function, caller
section: intro.functions
def: The name of a function with values in parentheses. The function runs, and then the program goes on where it left off. The call stands for the value that comes back.
kind: item
example:
  int coins(int buns) { return 2 * buns; }
  int bill = coins(3) + 1;   // 7
see: function, parameter, call-stack

id: pass-by-value
term: pass by value
also: by value, call by value
section: intro.functions
def: The usual way to hand a value to a function: the function gets a copy. Whatever it does with the copy, your own box stays as it was.
kind: item
example:
  int bite(int buns) { --buns; return buns; }
  int before = 5;
  int after = bite(before);   // 4
see: copy, parameter, reference

id: copy
term: copy
also: copies, copying
section: intro.functions
def: A second value like the first, in a box of its own. When one of the two changes, the other stays as it was.
example:
  int monday = 8;
  int tuesday = monday;
  tuesday += 4;
  int still = monday;   // 8
see: pass-by-value, assignment, reference

id: void
term: void
also: returns nothing, void function
section: intro.void
def: The word in front of a function that hands nothing back. It does something, such as printing a line. It needs no return.
kind: item
example:
  void ring_bell() {
      std::cout << "Ding!\n";
  }
see: function, return-value, call-stack

id: call-stack
term: call stack
also: stack frame, call frame
section: intro.void
def: The pile of calls that have started and are not done. The function on top is at work, and those below wait. Each call has its own boxes, and they go when it is done.
kind: item
example:
  void ring_bell() { std::cout << "Ding!\n"; }
  void serve() { ring_bell(); }
see: function-call, block-scope, stack
