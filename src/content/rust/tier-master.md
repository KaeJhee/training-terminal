# RUST · TIER 5 CONCEPTS (MASTER)

  <<dim>>The last tier: work that waits, values behind a pointer, values with
  several owners, and the edge where Rust meets other languages. It ends
  with the small calculations that every model is built from.<</dim>>

# ASYNC AND AWAIT

  Some work is mostly waiting, for a file or for an answer from the
  network. An <<amber>>async fn<</amber>> is a function that can wait without holding up the
  rest of the program.

      <<amber>>async<</amber>> <<amber>>fn<</amber>> <<teal>>read_temp<</teal>>() -> <<teal>>i32<</teal>> {
          <<blue>>21<</blue>>
      }

  You write it like any function, with <<amber>>async<</amber>> in front. But calling it does
  not run it. The call gives you a <<bold>>future<</bold>>: a value that will be there
  later. <<amber>>.await<</amber>> runs the future and gives you the value.

      <<amber>>async<</amber>> <<amber>>fn<</amber>> <<teal>>report<</teal>>() {
          <<amber>>let<</amber>> t = read_temp().<<amber>>await<</amber>>;
          <<purple>>println!<</purple>>(<<green>>"{} degrees"<</green>>, t);  <<dim>>// 21 degrees<</dim>>
      }

  <<amber>>.await<</amber>> stands behind the call, with a dot and with no round brackets. It
  works only inside an <<amber>>async<</amber>> function or block. Without <<amber>>.await<</amber>> you hold
  the future and not the number.

# HEAP AND BOX

  A program keeps its values in two places. Most boxes lie in the function
  that made them. The <<bold>>heap<</bold>> is a large store beside it. A value there can
  be of any size, and your box only holds its address. The values of a <<teal>>Vec<</teal>>
  and of a <<teal>>String<</teal>> lie there too.

  <<amber>>Box::new<</amber>> puts one value on the heap. The <<teal>>Box<</teal>> owns it, and clears it away
  in the end. Do not mix it up with the everyday boxes of <<amber>>let<</amber>>: this one is
  a type, with a capital B.

      <<amber>>let<</amber>> weight: <<teal>>Box<f64><</teal>> = <<teal>>Box<</teal>>::new(<<blue>>3.5<</blue>>);
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, weight);    <<dim>>// 3.5<</dim>>

# ANY TYPE WITH THIS TRAIT: DYN

  Why go through a <<teal>>Box<</teal>>? Say two structs both have the trait <<teal>>Sound<</teal>>. They
  are still two types, and a box or a <<teal>>Vec<</teal>> holds only one type. An address
  always has the same size, whatever lies behind it. So Rust offers a type
  that says: something with this trait.

      <<amber>>trait<</amber>> <<teal>>Sound<</teal>> { <<amber>>fn<</amber>> <<teal>>play<</teal>>(&<<amber>>self<</amber>>) -> <<teal>>String<</teal>>; }
      <<amber>>struct<</amber>> <<teal>>Bell<</teal>> { rings: <<teal>>i32<</teal>> }
      <<amber>>impl<</amber>> <<teal>>Sound<</teal>> <<amber>>for<</amber>> <<teal>>Bell<</teal>> {
          <<amber>>fn<</amber>> <<teal>>play<</teal>>(&<<amber>>self<</amber>>) -> <<teal>>String<</teal>> { <<purple>>format!<</purple>>(<<green>>"{} rings"<</green>>, <<amber>>self<</amber>>.rings) }
      }
      <<amber>>let<</amber>> alarm: <<teal>>Box<dyn Sound><</teal>> = <<teal>>Box<</teal>>::new(<<teal>>Bell<</teal>> { rings: <<blue>>3<</blue>> });
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, alarm.<<purple>>play<</purple>>());  <<dim>>// 3 rings<</dim>>

  Read <<teal>>Box<dyn Sound><</teal>> as: a Box with something in it that has the trait
  Sound. This is a <<bold>>trait object<</bold>>. <<amber>>dyn<</amber>> is short for dynamic: which <<amber>>play<</amber>> runs
  is found out while the program runs. Write the type after the name, or
  you get a plain <<teal>>Box<Bell><</teal>>. <<purple>>format!<</purple>> works like <<purple>>println!<</purple>>, but gives you
  the text as a <<teal>>String<</teal>>.

# CLOSURES IN A BOX

  Each closure has a type of its own, and nobody can write that type down.
  But closures have a trait in common, <<teal>>Fn<</teal>>. <<amber>>Fn(i32) -> bool<</amber>> reads: takes an
  i32 and returns a bool. With <<amber>>dyn<</amber>> and a <<teal>>Box<</teal>> you can store one.

      <<amber>>let<</amber>> check: <<teal>>Box<dyn Fn(i32) -> bool><</teal>> = <<teal>>Box<</teal>>::new(|n| n > <<blue>>0<</blue>>);
      <<amber>>let<</amber>> ok = check(<<blue>>5<</blue>>);         <<dim>>// true<</dim>>

  A row of such closures is a <<teal>>Vec<</teal>> again. Its angle brackets hold the whole
  type <<teal>>Box<dyn Fn(i32) -> bool><</teal>>, and each value in the row gets a <<amber>>Box::new<</amber>>
  of its own.

# SEVERAL OWNERS: RC AND ARC

  A value has one owner, but sometimes several parts of a program need to
  keep the same one. <<teal>>Rc<</teal>> makes that possible. It counts its owners, and the
  value is cleared away when the last one is gone. The name is short for
  reference counted.

      <<amber>>use<</amber>> std::rc::<<teal>>Rc<</teal>>;
      <<amber>>let<</amber>> names = <<teal>>Rc<</teal>>::new(<<purple>>vec!<</purple>>[<<green>>"Ana"<</green>>, <<green>>"Bo"<</green>>]);
      <<amber>>let<</amber>> also = <<teal>>Rc<</teal>>::clone(&names);
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, also.<<purple>>len<</purple>>());               <<dim>>// 2<</dim>>
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, <<teal>>Rc<</teal>>::strong_count(&names)); <<dim>>// 2<</dim>>

  <<amber>>Rc::clone<</amber>> makes a second handle to the same row. Nothing is copied, only
  the count goes up. The first line, <<amber>>use<</amber>>, lets you write the short name <<teal>>Rc<</teal>>
  for <<amber>>std::rc::Rc<</amber>>.

  A <<bold>>thread<</bold>> is one line of work in a program. A program can have several,
  and they run at the same time. Two threads could change the count of an
  <<teal>>Rc<</teal>> at the same moment, so Rust does not let an <<teal>>Rc<</teal>> leave its thread. <<teal>>Arc<</teal>>
  is the version for that case. The A stands for atomic: a step that
  nothing can interrupt.

      <<amber>>use<</amber>> std::sync::<<teal>>Arc<</teal>>;
      <<amber>>let<</amber>> limits = <<teal>>Arc<</teal>>::new(<<purple>>vec!<</purple>>[<<blue>>10<</blue>>, <<blue>>20<</blue>>]);
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, limits[<<blue>>1<</blue>>]);  <<dim>>// 20<</dim>>

# RAW POINTERS AND UNSAFE

  A reference like <<amber>>&x<</amber>> is checked: the compiler makes sure that the value
  is still there. A <<bold>>raw pointer<</bold>> is only the address, and nobody checks it.
  <<amber>>*const f64<</amber>> is the type of one that you may read an <<teal>>f64<</teal>> through.

      <<amber>>let<</amber>> temp = <<blue>>36.5<</blue>>;
      <<amber>>let<</amber>> at = &temp <<amber>>as<</amber>> *<<amber>>const<</amber>> <<teal>>f64<</teal>>;
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, <<amber>>unsafe<</amber>> { *at });  <<dim>>// 36.5<</dim>>

  <<amber>>as<</amber>> turns a value into another type, here a reference into a raw pointer.
  That is still safe. The risky step is <<amber>>*at<</amber>>, which reads the value behind
  the address. The compiler cannot know if the address is good. So it
  wants that step in an <<amber>>unsafe<</amber>> block. With it you say: I have checked this
  myself.

  An <<amber>>unsafe<</amber>> block gives back its last value, like the curly brackets of an
  <<amber>>if<</amber>>.

# TALKING TO OTHER LANGUAGES: FFI

  A Rust function can be called from C, from C++ or from Python.
  That is called FFI, short for foreign function interface.

      <<amber>>#[unsafe(no_mangle)]<</amber>>
      <<amber>>pub<</amber>> <<amber>>extern<</amber>> <<green>>"C"<</green>> <<amber>>fn<</amber>> <<teal>>to_km<</teal>>(miles: <<teal>>f64<</teal>>) -> <<teal>>f64<</teal>> {
          miles * <<blue>>1.609<</blue>>
      }
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, to_km(<<blue>>10.0<</blue>>));  <<dim>>// 16.09<</dim>>

      pub                   usable from outside
      extern "C"            called as in C
      #[unsafe(no_mangle)]  its name stays

  Nearly every language knows how to call a C function, so <<amber>>extern "C"<</amber>>
  opens the door to all of them. The compiler normally changes the names
  of functions, and <<amber>>no_mangle<</amber>> stops that. Another program can then find
  the name. The word <<amber>>unsafe<</amber>> is there because nobody checks that the name
  is used only once. Older code writes <<amber>>#[no_mangle]<</amber>>.

# PAIRS: ZIP AND ENUMERATE

  <<amber>>.zip<</amber>> walks along two rows in step, and hands out one pair after the
  other: the two first values, then the two second ones. The closure
  behind it takes each pair apart. Give each half a name, in round
  brackets between the bars.

      <<amber>>let<</amber>> new = <<purple>>vec!<</purple>>[<<blue>>5.0<</blue>>, <<blue>>9.0<</blue>>];
      <<amber>>let<</amber>> old = <<purple>>vec!<</purple>>[<<blue>>4.0<</blue>>, <<blue>>6.5<</blue>>];
      <<amber>>let<</amber>> grown: <<teal>>Vec<f64><</teal>> = new.<<purple>>iter<</purple>>().<<purple>>zip<</purple>>(old.<<purple>>iter<</purple>>())
          .<<purple>>map<</purple>>(|(n, o)| n - o)
          .<<purple>>collect<</purple>>();
      <<purple>>println!<</purple>>(<<green>>"{:?}"<</green>>, grown);   <<dim>>// [1.0, 2.5]<</dim>>

  <<amber>>.enumerate()<</amber>> makes pairs as well. The first half is the position,
  counted from 0, and the second is the value. Write <<amber>>_<</amber>> for a half that you
  do not need. The <<amber>>for<</amber>> line here runs its lines once for each pair.

      <<amber>>let<</amber>> names = <<purple>>vec!<</purple>>[<<green>>"Ana"<</green>>, <<green>>"Bo"<</green>>];
      <<amber>>for<</amber>> (i, name) <<amber>>in<</amber>> names.<<purple>>iter<</purple>>().<<purple>>enumerate<</purple>>() {
          <<purple>>println!<</purple>>(<<green>>"{} {}"<</green>>, i, name);
          <<dim>>// 0 Ana<</dim>>
          <<dim>>// 1 Bo<</dim>>
      }

# THE LARGEST VALUE: MAX_BY

  <<amber>>.max_by<</amber>> finds the largest value of a row. You say how to compare: it
  takes a closure with two inputs, and the closure answers which of the
  two is larger.

      <<amber>>let<</amber>> temps: <<teal>>Vec<f64><</teal>> = <<purple>>vec!<</purple>>[<<blue>>18.5<</blue>>, <<blue>>21.0<</blue>>, <<blue>>19.5<</blue>>];
      <<amber>>let<</amber>> top = temps.<<purple>>iter<</purple>>().<<purple>>max_by<</purple>>(|a, b| a.<<purple>>total_cmp<</purple>>(b));  <<dim>>// Some(21.0)<</dim>>

  The answer is an <<teal>>Option<</teal>>, because a row may be empty. <<amber>>a<</amber>> and <<amber>>b<</amber>> are two
  values of the row. If the row hands out pairs, they are two pairs, and
  <<amber>>a.1<</amber>> and <<amber>>b.1<</amber>> are their second halves.

  <<amber>>total_cmp<</amber>> compares two <<teal>>f64<</teal>>, and it wants to be sure of that. So the type
  of <<amber>>temps<</amber>> is written down here. There is also <<amber>>partial_cmp<</amber>>. It answers
  with an <<teal>>Option<</teal>>, because an <<teal>>f64<</teal>> can hold NaN, "not a number", and NaN is
  neither larger nor smaller than anything. So <<amber>>partial_cmp<</amber>> needs <<amber>>.unwrap()<</amber>>
  behind it, which stops the program when there is a NaN in the row.
  <<amber>>total_cmp<</amber>> always has an answer. But it can put a NaN above every number,
  and then the NaN comes out as the largest.

  An <<teal>>Option<</teal>> has a <<amber>>map<</amber>> too. It changes the value inside <<amber>>Some<</amber>> and leaves
  <<amber>>None<</amber>> as it is.

      <<amber>>let<</amber>> bay = <<amber>>Some<</amber>>(<<blue>>4<</blue>>);
      <<amber>>let<</amber>> next = bay.<<purple>>map<</purple>>(|n| n + <<blue>>1<</blue>>);  <<dim>>// Some(5)<</dim>>

  The last two questions put these pieces together. They are the
  calculations that a model repeats millions of times.

---

# EXAMPLE 1

  Calling an async function twice, one after the other.

      <<amber>>async<</amber>> <<amber>>fn<</amber>> <<teal>>fetch_batch<</teal>>(n: <<teal>>i32<</teal>>) -> <<teal>>i32<</teal>> { n * <<blue>>32<</blue>> }
      <<amber>>async<</amber>> <<amber>>fn<</amber>> <<teal>>load_two<</teal>>() {
          <<amber>>let<</amber>> first = fetch_batch(<<blue>>1<</blue>>).<<amber>>await<</amber>>;
          <<amber>>let<</amber>> second = fetch_batch(<<blue>>2<</blue>>).<<amber>>await<</amber>>;
          <<purple>>println!<</purple>>(<<green>>"{} rows"<</green>>, first + second);  <<dim>>// 96 rows<</dim>>
      }

  <<dim>>Each await gives the finished number. The second call starts when the
  first one is done.<</dim>>

# EXAMPLE 2

  Two owners, and what the count says when one of them goes.

      <<amber>>use<</amber>> std::rc::<<teal>>Rc<</teal>>;
      <<amber>>let<</amber>> cache = <<teal>>Rc<</teal>>::new(<<purple>>vec!<</purple>>[<<blue>>1<</blue>>, <<blue>>2<</blue>>, <<blue>>3<</blue>>]);
      <<amber>>let<</amber>> alias = <<teal>>Rc<</teal>>::clone(&cache);
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, <<teal>>Rc<</teal>>::strong_count(&cache)); <<dim>>// 2<</dim>>
      drop(alias);
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, <<teal>>Rc<</teal>>::strong_count(&cache)); <<dim>>// 1<</dim>>

  <<dim>>drop clears a box before its time. cache still owns the row, so the row
  stays.<</dim>>

# EXAMPLE 3

  A closure that a function hands out in a Box.

      <<amber>>fn<</amber>> <<teal>>above<</teal>>(limit: <<teal>>f64<</teal>>) -> <<teal>>Box<dyn Fn(f64) -> bool><</teal>> {
          <<teal>>Box<</teal>>::new(<<amber>>move<</amber>> |x| x > limit)
      }
      <<amber>>let<</amber>> hot = above(<<blue>>90.0<</blue>>);
      <<purple>>println!<</purple>>(<<green>>"{} {}"<</green>>, hot(<<blue>>95.0<</blue>>), hot(<<blue>>20.0<</blue>>));  <<dim>>// true false<</dim>>

  <<dim>>The closure outlives the function that made it. So it must own limit,
  and move sees to that.<</dim>>

# EXAMPLE 4

  The average of a row of f64.

      <<amber>>let<</amber>> acts = <<purple>>vec!<</purple>>[<<blue>>0.5<</blue>>, <<blue>>1.5<</blue>>, -<<blue>>0.5<</blue>>];
      <<amber>>let<</amber>> mean = acts.<<purple>>iter<</purple>>().<<purple>>sum<</purple>>::<<amber>><f64><</amber>>() / acts.<<purple>>len<</purple>>() <<amber>>as<</amber>> <<teal>>f64<</teal>>;
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, mean);                     <<dim>>// 0.5<</dim>>

  <<dim>>len gives a usize. as f64 turns it into a decimal number, so that the
  division works. This is real numeric code, written in safe Rust.<</dim>>
