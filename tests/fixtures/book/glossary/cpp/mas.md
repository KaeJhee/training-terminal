id: constexpr
term: constexpr
also: compile-time constant, constant expression
section: mas.constexpr
def: Marks a value worked out before the program runs, or a function the compiler can run that early. Such a function also works at run time.
kind: item
example:
  constexpr int to_seconds(int m) { return m * 60; }
  constexpr int oven_time = to_seconds(2);   // 120
  int shelf[oven_time];
see: static-assert, run-time

id: cache
term: cache
also: cache line @ mas.cache, locality, loop order
section: mas.cache
def: Small, fast memory beside the processor. It fetches a whole line, usually 64 bytes, at a time. Loops that use neighbours in order get most values for free.
given: std::vector<double> readings{1.5, 2.5};
example:
  double sum = 0.0;
  // neighbours, in order
  for (double x : readings) { sum += x; }
see: capacity, simd, stride
