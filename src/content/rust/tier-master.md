# RUST · TIER 5 CONCEPTS (MASTER)

  <<dim>>The systems tier: futures you await, pointers you share, escape hatches
  you reach for deliberately — and the primitives that build a model.<</dim>>

  Everything so far ran start to finish on one thread, with the borrow
  checker watching. Master adds the tools real systems need: <<amber>>async<</amber>> for
  work that waits, smart pointers for shared ownership, and <<amber>>unsafe<</amber>> for the
  rare moment you step outside the checker's guarantees on purpose.

# ASYNC AND AWAIT

  <<amber>>async fn<</amber>> returns a <<bold>>future<</bold>> — a value that does nothing until driven.
  You drive it with <<amber>>.await<</amber>>, which is <<red>>postfix<</red>> in Rust: <<amber>>expr.await<</amber>>,
  not <<amber>>await expr<</amber>> as in Python or JavaScript.

      <<amber>>async fn<</amber>> <<teal>>warm<</teal>>() -> <<teal>>i32<</teal>> { <<blue>>1<</blue>> }
      <<amber>>let<</amber>> ready = warm().<<purple>>await<</purple>>;

  Since Rust 1.75 a trait can declare <<amber>>async fn<</amber>> directly, and since 1.85
  closures can be async too (<<amber>>async ||<</amber>>).

      <<amber>>trait<</amber>> <<teal>>Loader<</teal>> { <<amber>>async fn<</amber>> <<teal>>load<</teal>>(&self) -> <<teal>>Vec<f64><</teal>>; }

# SMART POINTERS

  <<teal>>Box<T><</teal>> owns one value on the heap and powers <<amber>>dyn<</amber>> trait objects
  (<<teal>>Box<dyn Layer><</teal>>). <<teal>>Rc<T><</teal>> gives several owners a shared,
  reference-counted value on one thread; <<teal>>Arc<T><</teal>> is the atomic version
  that is safe to share across threads.

      <<amber>>let<</amber>> owned = <<teal>>Box<</teal>>::new(<<blue>>3.0<</blue>>);          <<dim>>one heap value<</dim>>
      <<amber>>let<</amber>> shared = <<teal>>Rc<</teal>>::new(<<blue>>5<</blue>>);            <<dim>>clone bumps a refcount<</dim>>
      <<amber>>let<</amber>> across = <<teal>>Arc<</teal>>::new(<<blue>>5<</blue>>);           <<dim>>same, thread-safe<</dim>>

  <<purple>>Rc::clone<</purple>>(&x) makes another handle to the same data — cheap, no deep
  copy. Reach for <<teal>>Arc<</teal>> only when the data crosses threads; it costs a
  little more.

# TEMPORARIES IN EDITION 2024

  <<teal>>RefCell<T><</teal>>, often paired with <<teal>>Rc<</teal>>, moves the borrow rules to run
  time: <<purple>>.borrow()<</purple>> and <<purple>>.borrow_mut()<</purple>> hand out guards, and a
  conflicting borrow panics instead of failing to compile. That makes it
  visible when a temporary guard is dropped.

  Edition 2024 drops a temporary made in an <<amber>>if let<</amber>> condition before
  the <<amber>>else<</amber>> branch runs. In edition 2021 the guard below lived to the end
  of the whole <<amber>>if let<</amber>>, so the <<purple>>borrow_mut<</purple>> panicked with "RefCell
  already borrowed".

      <<amber>>let<</amber>> log: <<teal>>RefCell<Vec<i32>><</teal>> = <<teal>>RefCell<</teal>>::new(<<teal>>Vec<</teal>>::new());
      <<amber>>if let<</amber>> <<amber>>Some<</amber>>(n) = log.<<purple>>borrow<</purple>>().<<purple>>first<</purple>>() {
          <<purple>>println!<</purple>>(<<green>>"first: {n}"<</green>>);
      } <<amber>>else<</amber>> {
          log.<<purple>>borrow_mut<</purple>>().<<purple>>push<</purple>>(<<blue>>1<</blue>>);      <<dim>>2024: runs. 2021: panics<</dim>>
      }

  A block's final expression changed the same way: its temporaries now drop
  before the block's local variables, so a function may end with
  <<amber>>name.borrow().len()<</amber>> where <<amber>>name<</amber>> is a local <<teal>>RefCell<</teal>>. Edition 2021
  rejected that with E0597.

# UNSAFE AND FFI

  Most Rust is checked at compile time. An <<amber>>unsafe<</amber>> block is where you tell
  the compiler "I have verified this myself" — dereferencing a raw pointer,
  or calling across an <<amber>>extern "C"<</amber>> boundary.

      <<amber>>let<</amber>> p = &x <<amber>>as<</amber>> *<<amber>>const<</amber>> <<teal>>i32<</teal>>;     <<dim>>making a raw pointer is safe<</dim>>
      <<amber>>let<</amber>> v = <<amber>>unsafe<</amber>> { *p };           <<dim>>dereferencing it is not<</dim>>

  <<amber>>extern "C"<</amber>> gives a function the C ABI so other languages can call it —
  the bridge to GPUs and existing numeric libraries. To export it under its
  own name, add <<amber>>#[unsafe(no_mangle)]<</amber>>; Edition 2024 requires the <<amber>>unsafe(..)<</amber>>
  wrapper (older editions wrote <<amber>>#[no_mangle]<</amber>>). Imports go in an
  <<amber>>unsafe extern "C"<</amber>> block, and calling them needs <<amber>>unsafe<</amber>>.

      <<amber>>#[unsafe(no_mangle)]<</amber>>
      <<amber>>pub extern "C" fn<</amber>> <<teal>>gain<</teal>>(x: <<teal>>f64<</teal>>) -> <<teal>>f64<</teal>> { x * <<blue>>2.0<</blue>> }
      <<amber>>unsafe extern "C"<</amber>> { <<amber>>fn<</amber>> <<teal>>abs<</teal>>(x: <<teal>>i32<</teal>>) -> <<teal>>i32<</teal>>; }
      <<amber>>let<</amber>> a = <<amber>>unsafe<</amber>> { abs(<<blue>>-3<</blue>>) };

  <<qid:rs_mas_07>> practices the export. For argmax (<<qid:rs_mas_09>>), compare
  floats with <<purple>>partial_cmp<</purple>>(..).<<purple>>unwrap<</purple>>(), which panics on NaN, or with
  <<purple>>total_cmp<</purple>>, which orders every f64 and never panics.

  THE CAPSTONE: the final question composes iterators and closures into a
  <<bold>>dot product<</bold>> — the inner loop of every matrix multiply and dense layer.
  Everything in this track has been building toward writing real numeric
  code in safe Rust.

---

# EXAMPLE 1

  An async function returns a future; await drives it to a value.

      <<amber>>async fn<</amber>> <<teal>>fetch_batch<</teal>>() -> <<teal>>i32<</teal>> { <<blue>>32<</blue>> }
      <<amber>>let<</amber>> size = fetch_batch().<<purple>>await<</purple>>;   <<dim>>postfix .await, not a prefix<</dim>>

  <<dim>>Calling fetch_batch() alone does no work — it hands back a future.
  .await is what runs it. The postfix position is the Rust-specific habit.<</dim>>

# EXAMPLE 2

  Share one allocation through several handles with Rc, then reach for Arc
  when the data must cross threads.

      <<amber>>let<</amber>> cache = <<teal>>Rc<</teal>>::new(<<purple>>vec!<</purple>>[<<blue>>1<</blue>>, <<blue>>2<</blue>>, <<blue>>3<</blue>>]);
      <<amber>>let<</amber>> alias = <<teal>>Rc<</teal>>::clone(&cache);     <<dim>>second handle, same data<</dim>>
      <<amber>>let<</amber>> pool = <<teal>>Arc<</teal>>::new(<<purple>>vec!<</purple>>[<<blue>>1<</blue>>, <<blue>>2<</blue>>, <<blue>>3<</blue>>]);  <<dim>>thread-safe variant<</dim>>

  <<dim>>cache and alias point at the same vector; dropping one just lowers the
  count. The data frees when the last handle goes away.<</dim>>

# EXAMPLE 3

  A boxed closure stores behavior on the heap behind the Fn trait — here, a
  single activation function.

      <<amber>>let<</amber>> relu: <<teal>>Box<dyn Fn(f64) -> f64><</teal>> =
          <<teal>>Box<</teal>>::new(|x| <<amber>>if<</amber>> x > <<blue>>0.0<</blue>> { x } <<amber>>else<</amber>> { <<blue>>0.0<</blue>> });
      <<amber>>let<</amber>> y = relu(<<blue>>-2.0<</blue>>);              <<dim>>0.0<</dim>>

  <<dim>>The closure has an anonymous type, so storing it needs the Box behind
  the Fn trait. Call it like any function once boxed.<</dim>>

# EXAMPLE 4

  Closing the track: compose iterators into a numeric primitive — here the
  mean activation of a layer's outputs.

      <<amber>>let<</amber>> acts = <<purple>>vec!<</purple>>[<<blue>>0.5<</blue>>, <<blue>>1.5<</blue>>, <<blue>>-0.5<</blue>>];
      <<amber>>let<</amber>> mean = acts.<<purple>>iter<</purple>>().<<purple>>sum<</purple>>::<f64>() / acts.<<purple>>len<</purple>>() <<amber>>as<</amber>> <<teal>>f64<</teal>>;

  <<dim>>This is where the track has been heading: real numeric code, written
  in safe Rust. The capstone question builds the dot product the same way;
  the planned C++ and CUDA tracks pick up where Rust leaves off.<</dim>>
