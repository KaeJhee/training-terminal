id: template
term: template
also: templates, function template, type parameter, typename
section: exp.templates
def: A recipe with a blank for the type. The compiler fills the blank and writes the real function when you use it. It must make sense for the type you give it.
kind: item
example:
  template <typename T>
  T triple(T v) { return v + v + v; }
see: argument-deduction, instantiation, class-template

id: std-move
term: std::move
also: move
section: exp.unique-ptr
def: Permission to take a value's insides instead of copying them. It moves nothing by itself. Afterwards, only give the old variable a new value or let it go.
example:
  std::string label = "rye";
  std::string kept = std::move(label);
see: move-semantics, moved-from, unique-ptr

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
