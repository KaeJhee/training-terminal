id: reference
term: reference
also: &, pass by reference, dangling reference
section: ama.references
def: A second name for a box that already exists. Writing through it changes the original. It must be tied to a variable when it is made, and it must not outlive that variable.
example:
  int buns = 8;
  int& same = buns;
  same = 5;
  int now = buns;   // 5
see: const-reference, pointer, copy

id: pointer
term: pointer
also: pointers, raw pointer, T*, pointer indexing
section: ama.pointers
def: A box that holds the address of another box. `*p` follows it to the value. It may hold `nullptr`, which means "points at nothing" and must not be followed.
example:
  int buns = 8;
  int* p = &buns;
  *p = 9;
  int now = buns;   // 9
see: address, nullptr, unique-ptr
