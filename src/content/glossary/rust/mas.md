id: stack
term: stack
also: the stack, on the stack
section: mas.box
def: The part of memory for the variables of the functions that run right now. Each call gets its own piece on top, and gives it back at the end. The compiler has to know how much room each one needs.
example:
  let cups = 6;    // on the stack
  let jam = Box::new(6);
  // jam: the address on the stack,
  // the 6 on the heap
see: heap, box, let

id: heap
term: heap
also: the heap, on the heap
section: mas.box
def: The part of memory for values that may be of any size and may outlive the function that made them. The row of a Vec and the letters of a String lie there. The owner gives the room back.
example:
  let eggs = vec![3, 5, 8];
  println!("{}", eggs.len());   // 3
see: stack, box, vec

id: box
term: Box
also: Box<T>, Box::new, boxed value
section: mas.box
def: With a capital B: a type that keeps one value on the heap. The box in this book's pictures is a variable. A Box owns its value, and both go together.
example:
  let jam = Box::new(4);
  println!("{}", *jam + 1);   // 5
see: heap, trait-object, rc

id: trait-object
term: trait object (dyn)
also: trait objects, dyn, dyn Trait
section: mas.trait-objects
def: A value of which only a trait is known, written dyn and then the trait. It lies behind a Box or a loan. Which method runs is looked up while the program runs. So one row can hold different types.
kind: item
example:
  trait Hot {}
  struct Tray {
      cups: Vec<Box<dyn Hot>>,
  }
see: trait, box, monomorphisation

id: fn-trait
term: the Fn trait
also: Fn trait, dyn Fn
section: mas.trait-objects
def: The trait of what can be called and leaves its surroundings as they are. The brackets say what goes in, and the arrow what comes out. FnMut may change them, and FnOnce promises no more than one call.
example:
  let twice: Box<dyn Fn(i32) -> i32>
      = Box::new(|n| n * 2);
  println!("{}", twice(4));   // 8
see: closure, trait-object, trait

id: use-declaration
term: use declaration
also: use line, use std
section: mas.rc
def: A line that names a path once, so that afterwards its last part is enough. With braces it takes several names from one place.
example:
  use std::cmp::max;
  println!("{}", max(3, 8));   // 8
see: path, crate

id: rc
term: Rc
also: Rc::new, Rc::clone, strong_count, reference count, reference counting, Rc cycle, Weak
section: mas.rc
def: Lets one value have several owners. Next to it stands a reference count, the number of those owners. At zero the value goes. In an Rc cycle, two own each other, so neither count gets to zero. That is a leak.
example:
  use std::rc::Rc;
  let a = Rc::new(5);
  let b = Rc::clone(&a);
  let n = Rc::strong_count(&a);   // 2
see: arc, box, ownership

id: thread
term: thread
also: threads, thread::spawn, .join()
section: mas.threads
def: A line of work that runs beside the others in the same program. thread::spawn starts one. With join you wait until it is done, and get what it answers.
example:
  use std::thread;
  let t = thread::spawn(|| 6 * 2);
  let eggs = t.join().unwrap();
  println!("{}", eggs);   // 12
see: arc, mutex, move-closure

id: arc
term: Arc
also: Arc::new, Arc::clone, atomic reference count
section: mas.threads
def: Like an Rc, but its count is safe with several threads. That does not make the value safe to change. For that, put a Mutex inside.
example:
  use std::sync::Arc;
  let a = Arc::new(5);
  let b = Arc::clone(&a);
  println!("{}", *a + *b);   // 10
see: rc, mutex, thread

id: send-sync
term: Send and Sync
also: Send, Sync
section: mas.threads
def: Two traits without methods. A type with Send may go to another thread. A type with Sync may be looked at from several threads at once. The compiler gives them to most types by itself, but not to Rc.
example:
  use std::rc::Rc;
  let cup = Rc::new(1);
  std::thread::spawn(move || *cup);
error: E0277 `Rc<i32>` cannot be sent between threads safely
see: thread, arc, trait

id: mutex
term: Mutex
also: lock, .lock(), mutex guard
section: mas.threads
def: A value behind a lock. lock waits for its turn and gives a guard, through which you read and change the value. The lock opens when the guard is dropped, usually at the closing brace.
example:
  use std::sync::Mutex;
  let jam = Mutex::new(3);
  *jam.lock().unwrap() += 1;
  println!("{:?}", jam.lock().unwrap()); // 4
see: arc, thread, drop

id: async-function
term: async fn
also: async, async function, async functions
section: mas.async
def: A function that can step aside while it waits. A call runs none of its lines. It only makes a future.
kind: item
example:
  async fn boil() -> i32 {
      100
  }
see: future, await, async-runtime

id: future
term: future
also: Future, futures
section: mas.async
def: A value that stands for work still to come. It does nothing by itself. It runs when it is awaited, or when a runtime is given it.
kind: item
example:
  async fn boil() -> i32 { 100 }
  async fn tea() {
      let later = boil();
      later.await; }
see: async-function, await, async-runtime

id: await
term: .await
also: await
section: mas.async
def: Written behind a future: go on here only when the answer is there. Meanwhile others may run. It may stand only in async code.
kind: item
example:
  async fn boil() -> i32 { 100 }
  async fn tea() -> i32 {
      boil().await - 20 }
see: future, async-function

id: async-runtime
term: async runtime
also: async runtimes, executor
section: mas.async
def: The part of a program that runs futures, and turns to another one when one has to wait. The standard library has none. You take one from a crate, such as Tokio.
kind: item
example:
  // With the crate tokio it reads:
  // #[tokio::main]
  // async fn main() { tea().await; }
see: future, crate

id: crate
term: crate
also: crates
section: mas.async
def: A piece of Rust code that is compiled as one: a program, or a library that others can use. A tool called cargo fetches the ones you name. The standard library, std, is a crate too.
example:
  // std is a crate. Its path begins
  // with its name.
  let most = std::cmp::max(3, 8);   // 8
see: path, use-declaration

id: raw-pointer
term: raw pointer
also: raw pointers, *const, *mut, *const T
section: mas.raw-pointers
def: An address without a promise. It may lead to something that is gone, or nowhere. Making one from a loan is safe. Reading behind it needs unsafe.
example:
  let egg = 6;
  let p = &egg as *const i32;
  println!("{}", p.is_null()); // false
see: unsafe-block, reference

id: unsafe-block
term: unsafe
also: unsafe block, unsafe blocks, undefined behaviour
section: mas.raw-pointers
def: Braces in which you may do a few things that the compiler cannot check. It turns no check off. You give your word that all is well. If that is wrong, anything may happen.
example:
  let eggs = [3, 5];
  let p = eggs.as_ptr();
  let n = unsafe { *p.add(1) };   // 5
see: raw-pointer, ffi

id: ffi
term: FFI
also: foreign function interface
section: mas.ffi
def: Short for foreign function interface: how programs in different languages call each other. Most of them agree on the way of the language C.
kind: item
example:
  pub extern "C" fn cups(ml: i32)
      -> i32 {
      ml / 250
  }
see: extern-c, unsafe-block

id: visibility
term: pub
also: visibility, public
section: mas.ffi
def: Short for public: code outside this module may use the thing. A module is a named part of a program. Without pub, a function is for its own module and what lies inside it.
example:
  mod tea {
      pub fn cups() -> i32 { 4 }
  }
  let n = tea::cups();   // 4
see: extern-c, path

id: extern-c
term: extern "C"
also: extern C, extern, no_mangle, #[unsafe(no_mangle)], name mangling
section: mas.ffi
def: The function is called in the way of the language C. The note no_mangle is another thing: it keeps the plain name, which the compiler would replace by a longer one. For a call from outside you mostly want both.
kind: item
example:
  #[unsafe(no_mangle)]
  pub extern "C" fn tea() -> i32 {
      4
  }
see: ffi, visibility

id: iter-zip
term: zip
also: .zip(), dot product, dot products
section: mas.pairs
def: Walks two rows in step, and gives a tuple of two each time. It stops with the shorter row. Multiply each pair and add it all up, and you have the dot product.
example:
  let (a, b) = ([2, 3], [10, 20]);
  let c = a.iter().zip(b.iter());
  println!("{:?}", c.last());
  // Some((3, 20))
see: enumerate, iterator, destructuring

id: enumerate
term: enumerate
also: .enumerate()
section: mas.pairs
def: Gives each value of a row together with its place, as a tuple. The place comes first, and counts from 0.
example:
  let pans = ["big", "small"];
  let e = pans.iter().enumerate();
  println!("{:?}", e.last());
  // Some((1, "small"))
see: iter-zip, index, destructuring

id: max-by
term: max_by
also: .max_by(), largest value
section: mas.largest
def: Finds the largest value, with a closure that says how two of them compare. Of two equal ones it takes the later. The answer is an Option, because the row may be empty.
example:
  let hot: [f64; 2] = [60.5, 90.5];
  let top = hot.iter()
      .max_by(|a, b| a.total_cmp(b));
  println!("{:?}", top); // Some(90.5)
see: float-ordering, option, closure

id: float-ordering
term: ordering of f64
also: total_cmp, partial_cmp, NaN, Ord
section: mas.largest
def: One value of f64, NaN, is "not a number", and compares with nothing. So partial_cmp gives an Option, None for a NaN. total_cmp knows a place for every value, and puts a NaN at one of the ends.
example:
  let odd = 0.0 / 0.0;
  println!("{}", odd == odd);   // false
see: max-by, partial-ord, f64
