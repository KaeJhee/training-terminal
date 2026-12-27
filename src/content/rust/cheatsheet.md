# RUST CHEATSHEET

  <<dim>>A working reference for the whole language. Skim it once, come back when stuck.<</dim>>

# VARIABLES AND TYPES

  <<amber>>let<</amber>> binds an immutable name; <<amber>>let mut<</amber>> makes it
  reassignable. Rust infers most types, or you annotate with <<amber>>:<</amber>> <<teal>>Type<</teal>>.

      <<amber>>let<</amber>> rate: <<teal>>f64<</teal>> = <<blue>>0.05<</blue>>;
      <<amber>>let<</amber>> <<amber>>mut<</amber>> count = <<blue>>0<</blue>>;          <<dim>>i32 by default<</dim>>
      <<amber>>let<</amber>> open = <<amber>>true<</amber>>;            <<dim>>bool<</dim>>

  <<red>>Booleans are lowercase<</red>> true/false. Numeric literals can carry a type
  suffix (<<blue>>0u8<</blue>>, <<blue>>1.0f64<</blue>>). Statements end with <<amber>>;<</amber>>; the last
  expression in a block has none, because it is the block's value.

# OWNERSHIP AND BORROWING

  Each value has one owner. Assigning or passing it <<bold>>moves<</bold>> ownership;
  the old name is then invalid — unless the type is <<teal>>Copy<</teal>> (integers, bool, f64).

      <<amber>>let<</amber>> a = <<teal>>String<</teal>>::from(<<green>>"hi"<</green>>);
      <<amber>>let<</amber>> b = a;
          a  --X         <<dim>>moved out; using a is now a compile error<</dim>>
          b  -->  "hi"   <<dim>>b owns the heap data<</dim>>

  <<bold>>Borrow<</bold>> instead of moving with <<amber>>&<</amber>>. A shared borrow <<amber>>&T<</amber>> allows
  many readers; an exclusive borrow <<amber>>&mut T<</amber>> allows exactly one writer.

          &T      shared      many readers,  no writer
          &mut T  exclusive   one writer,    nothing else at once

  <<red>>A &mut borrow cannot coexist with any other borrow.<</red>> That rule, checked
  at compile time, is what makes Rust memory-safe without a garbage collector.

# COLLECTIONS

  <<teal>>Vec<T><</teal>> is a growable array; <<teal>>String<</teal>> is an owned, growable string;
  <<teal>>&str<</teal>> is a borrowed string slice. Tuples group fixed-size values.

      <<amber>>let<</amber>> xs: <<teal>>Vec<i32><</teal>> = <<purple>>vec!<</purple>>[<<blue>>1<</blue>>, <<blue>>2<</blue>>, <<blue>>3<</blue>>];
      <<amber>>let<</amber>> name: <<teal>>String<</teal>> = <<teal>>String<</teal>>::from(<<green>>"ada"<</green>>);
      <<amber>>let<</amber>> pair = (<<blue>>3<</blue>>, <<blue>>5<</blue>>);          <<dim>>(i32, i32)<</dim>>

  A function that only reads a sequence usually takes a slice <<amber>>&[T]<</amber>>;
  a <<amber>>&Vec<T><</amber>> (or an array) coerces to it.

      <<amber>>fn<</amber>> <<teal>>peek<</teal>>(xs: &[<<teal>>i32<</teal>>]) -> <<teal>>usize<</teal>> { xs.<<purple>>len<</purple>>() }

# CONTROL FLOW

  <<amber>>if<</amber>> takes no parentheses; braces are always required. <<amber>>match<</amber>> is an
  expression and must be exhaustive — <<amber>>_<</amber>> is the catch-all arm.

      <<amber>>if<</amber>> cost > <<blue>>1000<</blue>> { <<green>>"high"<</green>> } <<amber>>else<</amber>> { <<green>>"low"<</green>> }
      <<amber>>match<</amber>> n { <<blue>>1<</blue>> => <<green>>"one"<</green>>, _ => <<green>>"many"<</green>> }

# MACROS

  A trailing <<amber>>!<</amber>> marks a <<bold>>macro<</bold>>, not a function. <<purple>>println!<</purple>> prints a
  line — <<amber>>{}<</amber>> is a placeholder filled by the args that follow; <<purple>>format!<</purple>>
  builds a <<teal>>String<</teal>> the same way; <<purple>>vec!<</purple>> constructs a <<teal>>Vec<</teal>>.

      <<purple>>println!<</purple>>(<<green>>"open: {}"<</green>>, count);
      <<amber>>let<</amber>> msg = <<purple>>format!<</purple>>(<<green>>"{} bays"<</green>>, n);

# FUNCTIONS AND CLOSURES

  <<amber>>fn<</amber>> declares a function; the final expression (no <<amber>>;<</amber>>) is the
  return value. Closures use <<amber>>|args|<</amber>> and capture their environment.

      <<amber>>fn<</amber>> <<teal>>triple<</teal>>(x: <<teal>>i32<</teal>>) -> <<teal>>i32<</teal>> { x * <<blue>>3<</blue>> }
      <<amber>>let<</amber>> add = |a: <<teal>>i32<</teal>>, b: <<teal>>i32<</teal>>| a + b;
      <<amber>>move<</amber>> || weights      <<dim>>move: the closure owns weights; needed when it outlives this scope<</dim>>

# ITERATORS

  <<purple>>.iter()<</purple>> yields <<amber>>&T<</amber>> references. Chain <<purple>>.map<</purple>>, <<purple>>.filter<</purple>>,
  <<purple>>.fold<</purple>>, <<purple>>.zip<</purple>>, <<purple>>.enumerate<</purple>>; finish with <<purple>>.sum<</purple>>,
  <<purple>>.count<</purple>>, <<purple>>.collect<</purple>>, or <<purple>>.max_by<</purple>>.

      <<amber>>let<</amber>> l1: <<teal>>f64<</teal>> = xs.<<purple>>iter<</purple>>().<<purple>>map<</purple>>(|&x| x.<<purple>>abs<</purple>>()).<<purple>>sum<</purple>>();

  <<dim>><<purple>>.map<</purple>> hands its closure <<amber>>&T<</amber>>: <<amber>>|&x|<</amber>> destructures it, <<amber>>|x| *x<</amber>> derefs it
  (and <<amber>>x * x<</amber>> works on <<amber>>&f64<</amber>> directly). <<purple>>.filter<</purple>> hands its closure a
  reference to the item, <<amber>>&&T<</amber>>: write <<amber>>|&&x|<</amber>>, <<amber>>|&x| *x<</amber>> or <<amber>>|x| **x<</amber>>.<</dim>>
  See <<qid:rs_int_05>>.

  <<teal>>f64<</teal>> has no total order (NaN), so compare floats with <<purple>>total_cmp<</purple>>, or
  <<purple>>partial_cmp<</purple>>(..).<<purple>>unwrap<</purple>>() if a NaN should panic.

      <<amber>>let<</amber>> top = xs.<<purple>>iter<</purple>>().<<purple>>copied<</purple>>().<<purple>>max_by<</purple>>(|a, b| a.<<purple>>total_cmp<</purple>>(b));

# OPTION AND RESULT

  <<teal>>Option<T><</teal>> is <<amber>>Some(v)<</amber>> or <<amber>>None<</amber>>; <<teal>>Result<T, E><</teal>> is
  <<amber>>Ok(v)<</amber>> or <<amber>>Err(e)<</amber>>. The <<amber>>?<</amber>> operator returns Err to your
  caller; <<red>>.unwrap() instead crashes the program on Err<</red>>.

      <<amber>>let<</amber>> v: <<teal>>f64<</teal>> = s.<<purple>>parse<</purple>>()?;       <<dim>>returns Err early<</dim>>
      x.<<purple>>unwrap_or<</purple>>(<<blue>>0.0<</blue>>)                <<dim>>value, or a default<</dim>>
      <<amber>>let<</amber>> <<amber>>Some<</amber>>(v) = x <<amber>>else<</amber>> { <<amber>>return<</amber>>; };  <<dim>>let-else: bind, or leave the scope<</dim>>
      <<amber>>if let<</amber>> <<amber>>Some<</amber>>(v) = x && v > <<blue>>0.0<</blue>> { <<dim>>..<</dim>> }  <<dim>>let chain: 1.88+, edition 2024<</dim>>

# TRAITS AND GENERICS

  A <<amber>>trait<</amber>> defines shared behavior; <<amber>>impl<</amber>> ... <<amber>>for<</amber>> implements it
  for a type. Generics use <<amber>><T><</amber>> with bounds like <<amber>>T: Copy + PartialOrd<</amber>>.

      <<amber>>trait<</amber>> <<teal>>Activation<</teal>> { <<amber>>fn<</amber>> <<teal>>apply<</teal>>(&self, x: <<teal>>f64<</teal>>) -> <<teal>>f64<</teal>>; }
      <<amber>>impl<</amber>> <<teal>>Activation<</teal>> <<amber>>for<</amber>> <<teal>>Tanh<</teal>> { <<dim>>...<</dim>> }

  <<amber>>impl<</amber>> <<teal>>Trait<</teal>> stands for "some type implementing Trait". Stable allows it
  as an argument type, a return type, and (1.75+) a trait method's return
  type; not as a <<amber>>let<</amber>> or associated type.

      <<amber>>fn<</amber>> <<teal>>evens<</teal>>(n: <<teal>>u32<</teal>>) -> <<amber>>impl<</amber>> <<teal>>Iterator<Item = u32><</teal>> { (<<blue>>0<</blue>>..n).<<purple>>filter<</purple>>(|k| k % <<blue>>2<</blue>> == <<blue>>0<</blue>>) }

# LIFETIMES

  A lifetime <<amber>>'a<</amber>> ties a borrow's validity to a scope. A struct holding a
  reference must name one, so the borrow can't outlive the data it points to.

      <<amber>>struct<</amber>> <<teal>>Note<'a><</teal>> { body: &<<amber>>'a<</amber>> <<teal>>str<</teal>> }
          owner --> "..."   <<dim>>the string the slice points into<</dim>>
          Note<'a> borrows it; Note must not outlive owner

# SMART POINTERS

  <<teal>>Box<T><</teal>> heap-allocates one value (and enables <<amber>>dyn<</amber>> trait objects).
  <<teal>>Rc<T><</teal>> is single-threaded shared ownership; <<teal>>Arc<T><</teal>> is its atomic,
  thread-safe twin.

      <<amber>>let<</amber>> unit: <<teal>>Box<dyn Activation><</teal>> = <<teal>>Box<</teal>>::new(<<teal>>Tanh<</teal>>);
      <<amber>>let<</amber>> shared = <<teal>>Rc<</teal>>::new(table);    <<teal>>Rc<</teal>>::clone(&shared);

# ASYNC AND UNSAFE

  <<amber>>async fn<</amber>> returns a future; drive it with a <<red>>postfix<</red>> <<amber>>.await<</amber>>
  (<<red>>not<</red>> a prefix as in Python/JS); since Rust 1.75 a trait can declare an
  <<amber>>async fn<</amber>> too. <<amber>>unsafe<</amber>> blocks permit raw-pointer deref and FFI;
  <<amber>>extern "C"<</amber>> exposes the C ABI. Edition 2024 spells the unsafe parts out:
  <<amber>>#[unsafe(no_mangle)]<</amber>> on an exported function, <<amber>>unsafe extern "C" { .. }<</amber>>
  for imported ones.

      <<amber>>let<</amber>> w = load_checkpoint().<<purple>>await<</purple>>;
      <<amber>>unsafe<</amber>> { *p }                <<dim>>deref a raw pointer<</dim>>

# EDITION 2024

  <<dim>>Rust 1.85 shipped edition 2024 (edition = "2024" in Cargo.toml). What
  changes for code you write:<</dim>>

  <<bold>>Let chains<</bold>> (1.88+): <<amber>>if let<</amber>> patterns and conditions joined with <<amber>>&&<</amber>>.

  <<bold>>if let temporaries<</bold>> drop before the <<amber>>else<</amber>> branch, and a block's final
  expression drops its temporaries before the block's locals. A <<teal>>RefCell<</teal>>
  guard or lock in the condition is released earlier than in 2021.

  <<bold>>Returned impl Trait<</bold>> captures every generic parameter in scope, lifetimes
  included; the old <<amber>>+ '_<</amber>> is not needed. Narrow it with <<amber>>+ use<'a><</amber>>, or
  <<amber>>+ use<><</amber>> for nothing (1.82+), so the caller's borrow ends at the call:

      <<amber>>fn<</amber>> <<teal>>ids<</teal>>(xs: &[<<teal>>u16<</teal>>]) -> <<amber>>impl<</amber>> <<teal>>Iterator<Item = usize><</teal>> + <<amber>>use<><</amber>> { <<blue>>0<</blue>>..xs.<<purple>>len<</purple>>() }


  <<bold>>Never type fallback<</bold>> is <<amber>>!<</amber>>, not <<amber>>()<</amber>>. Current compilers apply this in
  edition 2021 too. If <<amber>>f()?;<</amber>> stops compiling, name the type: <<amber>>f::<()>()?;<</amber>>

  Unsafe attributes and extern blocks: see ASYNC AND UNSAFE above.

  <<bold>>gen<</bold>> is a reserved keyword; write <<amber>>r#gen<</amber>> to use it as a name. gen
  blocks themselves are not stable.

# TAG REFERENCE

  <<amber>>amber<</amber>> keywords. <<teal>>teal<</teal>> types/callables. <<green>>green<</green>>
  strings. <<blue>>blue<</blue>> numerics. <<purple>>purple<</purple>> methods.
  <<red>>red<</red>> warnings. <<dim>>dim<</dim>> asides. <<bold>>bold<</bold>> emphasis.
