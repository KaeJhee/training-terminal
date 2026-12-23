# RUST · TIER 4 CONCEPTS (EXPERIENCED)

  <<dim>>This tier is about types of your own, the promises they make, and
  functions that work for many types.<</dim>>

# STRUCTS

  A <<bold>>struct<</bold>> is a type that you design. It puts several values under one
  name, and each one has a label. A label with its value is called a
  <<bold>>field<</bold>>.

      <<amber>>struct<</amber>> <<teal>>Job<</teal>> { hours: <<teal>>f64<</teal>>, done: <<teal>>bool<</teal>> }
      <<amber>>let<</amber>> job = <<teal>>Job<</teal>> { hours: <<blue>>2.5<</blue>>, done: <<amber>>false<</amber>> };
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, job.hours); <<dim>>// 2.5<</dim>>

  The first line designs the type: its name, then each field with its
  type. The second line makes one value of that type and fills the fields.
  A dot reads a field. There are no round brackets behind it, because a
  field is a value and not a function.

  A struct may also have no fields at all: <<amber>>struct Lamp;<</amber>>. Its name alone is
  then the value.

# METHODS: THE IMPL BLOCK

  Functions that belong to your type stand in an <<amber>>impl<</amber>> block. You call them
  with the dot, like <<amber>>len<</amber>> and <<amber>>push<</amber>>.

      <<amber>>struct<</amber>> <<teal>>Tank<</teal>> { litres: <<teal>>f64<</teal>> }
      <<amber>>impl<</amber>> <<teal>>Tank<</teal>> {
          <<amber>>fn<</amber>> <<teal>>is_low<</teal>>(&<<amber>>self<</amber>>) -> <<teal>>bool<</teal>> {
              <<amber>>self<</amber>>.litres < <<blue>>5.0<</blue>>
          }
          <<amber>>fn<</amber>> <<teal>>drain<</teal>>(&<<amber>>mut<</amber>> <<amber>>self<</amber>>, out: <<teal>>f64<</teal>>) {
              <<amber>>self<</amber>>.litres -= out;
          }
      }
      <<amber>>let<</amber>> <<amber>>mut<</amber>> tank = <<teal>>Tank<</teal>> { litres: <<blue>>9.0<</blue>> };
      tank.<<purple>>drain<</purple>>(<<blue>>6.0<</blue>>);
      <<amber>>let<</amber>> low = tank.<<purple>>is_low<</purple>>();   <<dim>>// true<</dim>>

  <<amber>>self<</amber>> is the value in front of the dot. In <<amber>>tank.is_low()<</amber>> it is <<amber>>tank<</amber>>, so
  <<amber>>self.litres<</amber>> is the field of that tank. You never pass it yourself: <<amber>>drain<</amber>>
  is called with one value, the one for <<amber>>out<</amber>>.

  The signs before <<amber>>self<</amber>> are the loans you know. <<amber>>&self<</amber>> borrows the value to
  read it. <<amber>>&mut self<</amber>> borrows it to change it, and only then may the method
  put something new into a field.

  <<amber>>self.litres -= out<</amber>> is short for <<amber>>self.litres = self.litres - out<</amber>>. In the
  same way, <<amber>>+=<</amber>> adds to what is in the box.

# TRAITS

  A <<bold>>trait<</bold>> is a list of methods that a type promises to have, like a job
  description. It says what the type can do.

      <<amber>>trait<</amber>> <<teal>>Describe<</teal>> {
          <<amber>>fn<</amber>> <<teal>>label<</teal>>(&<<amber>>self<</amber>>) -> <<teal>>String<</teal>>;
          <<amber>>fn<</amber>> <<teal>>kind<</teal>>(&<<amber>>self<</amber>>) -> &<<teal>>str<</teal>> { <<green>>"part"<</green>> }
      }

  <<amber>>label<</amber>> ends with a semicolon and has no curly brackets. It is a <<bold>>required<</bold>>
  method: every type has to write it. <<amber>>kind<</amber>> has a body, and that is a
  <<bold>>default<</bold>>. A type gets it for free, and it may write its own version
  instead.

  <<amber>>impl Describe for Bolt<</amber>> keeps the promise for one type. Read it as: here
  is how a Bolt does it. Programmers say: Bolt <<bold>>implements<</bold>> Describe.

      <<amber>>struct<</amber>> <<teal>>Bolt<</teal>> { size: <<teal>>i32<</teal>> }
      <<amber>>impl<</amber>> <<teal>>Describe<</teal>> <<amber>>for<</amber>> <<teal>>Bolt<</teal>> {
          <<amber>>fn<</amber>> <<teal>>label<</teal>>(&<<amber>>self<</amber>>) -> <<teal>>String<</teal>> {
              <<green>>"bolt"<</green>>.<<purple>>to_string<</purple>>()
          }
      }
      <<amber>>let<</amber>> bolt = <<teal>>Bolt<</teal>> { size: <<blue>>8<</blue>> };
      <<purple>>println!<</purple>>(<<green>>"{} is a {}"<</green>>, bolt.<<purple>>label<</purple>>(), bolt.<<purple>>kind<</purple>>());  <<dim>>// bolt is a part<</dim>>

  The first line of the method has to be the same as in the trait. Only
  the semicolon turns into a body.

# GENERICS AND BOUNDS

  Some functions do the same job for every type. Then you write a
  placeholder instead of the type. It stands in angle brackets behind the
  name of the function, and by custom it is a capital letter.

      <<amber>>fn<</amber>> <<teal>>second<</teal>><<amber>><T><</amber>>(pair: (<<teal>>T<</teal>>, <<teal>>T<</teal>>)) -> <<teal>>T<</teal>> {
          pair.<<blue>>1<</blue>>
      }
      <<amber>>let<</amber>> n = second((<<blue>>4<</blue>>, <<blue>>9<</blue>>));      <<dim>>// 9<</dim>>
      <<amber>>let<</amber>> s = second((<<green>>"a"<</green>>, <<green>>"b"<</green>>));  <<dim>>// "b"<</dim>>

  The caller chooses what <<teal>>T<</teal>> is: a whole number the first time, a text the
  second time. Such a function is called <<bold>>generic<</bold>>. <<amber>>(T, T)<</amber>> is the type of a
  tuple with two values of type <<teal>>T<</teal>>.

  With a bare <<teal>>T<</teal>> you can only pass the value on. If the function has to do
  more with it, <<teal>>T<</teal>> must promise that it can. Such a promise is called a
  <<bold>>bound<</bold>>. It stands behind a colon, and it names a trait.

      T: Copy        copied, not moved
      T: PartialOrd  < and > work

  <<amber>>T: Copy + PartialOrd<</amber>> makes both promises.

      <<amber>>fn<</amber>> <<teal>>three<</teal>><<amber>><T: Copy><</amber>>(x: <<teal>>T<</teal>>) -> (<<teal>>T<</teal>>, <<teal>>T<</teal>>, <<teal>>T<</teal>>) {
          (x, x, x)
      }
      <<amber>>fn<</amber>> <<teal>>fits<</teal>><<amber>><T: PartialOrd><</amber>>(part: <<teal>>T<</teal>>, gap: <<teal>>T<</teal>>) -> <<teal>>bool<</teal>> {
          part < gap
      }
      <<amber>>let<</amber>> t = three(<<blue>>7<</blue>>);          <<dim>>// (7, 7, 7)<</dim>>
      <<amber>>let<</amber>> ok = fits(<<blue>>2.5<</blue>>, <<blue>>3.0<</blue>>);   <<dim>>// true<</dim>>

  Without <<teal>>Copy<</teal>> the first <<amber>>x<</amber>> would move the value away, and nothing would be
  left for the second. Numbers, <<teal>>bool<</teal>> and <<amber>>&str<</amber>> are <<teal>>Copy<</teal>>. <<teal>>String<</teal>> and <<teal>>Vec<</teal>> are
  not. In other code a bound may stand at the end of the line, after the
  word <<amber>>where<</amber>>. It means the same.

# LIFETIMES

  A struct may hold a borrowed value. Then the struct must not live longer
  than the value it borrows, and Rust wants that in writing.

      <<amber>>struct<</amber>> <<teal>>Shelf<'a><</teal>> { parts: &<<amber>>'a<</amber>> <<teal>>Vec<i32><</teal>> }

  <<amber>>'a<</amber>> is a <<bold>>lifetime<</bold>>: a name for how long the loan lasts. It starts with a
  single quote mark. It stands twice here: in angle brackets behind the
  name of the struct, and right behind the <<amber>>&<</amber>> of the field. That ties the
  two together. A <<teal>>Shelf<</teal>> can be used only as long as the row is there.

  A text works the same way. The type <<amber>>&str<</amber>> is an <<amber>>&<</amber>> and the word <<teal>>str<</teal>>,
  and the lifetime goes between the two.

# AN ITERATOR OF YOUR OWN

  <<teal>>Iterator<</teal>> is a trait that Rust brings along. Any type that keeps its
  promise can hand out values one by one, like <<amber>>.iter()<</amber>> does. It asks for
  two things. <<amber>>type Item<</amber>> names the type of the values, and <<amber>>next<</amber>> hands out
  the next one.

      <<amber>>struct<</amber>> <<teal>>Doubling<</teal>> { at: <<teal>>i32<</teal>> }
      <<amber>>impl<</amber>> <<teal>>Iterator<</teal>> <<amber>>for<</amber>> <<teal>>Doubling<</teal>> {
          <<amber>>type<</amber>> <<teal>>Item<</teal>> = <<teal>>i32<</teal>>;
          <<amber>>fn<</amber>> <<teal>>next<</teal>>(&<<amber>>mut<</amber>> <<amber>>self<</amber>>) -> <<teal>>Option<i32><</teal>> {
              <<amber>>if<</amber>> <<amber>>self<</amber>>.at < <<blue>>50<</blue>> {
                  <<amber>>let<</amber>> now = <<amber>>self<</amber>>.at;
                  <<amber>>self<</amber>>.at *= <<blue>>2<</blue>>;
                  <<amber>>Some<</amber>>(now)
              } <<amber>>else<</amber>> {
                  <<amber>>None<</amber>>
              }
          }
      }
      <<amber>>let<</amber>> all: <<teal>>Vec<i32><</teal>> = <<teal>>Doubling<</teal>> { at: <<blue>>10<</blue>> }.<<purple>>collect<</purple>>();  <<dim>>// [10, 20, 40]<</dim>>

  <<amber>>next<</amber>> runs again each time somebody wants a value. <<amber>>Some<</amber>> hands one out,
  and <<amber>>None<</amber>> says that there are no more. <<amber>>*=<</amber>> multiplies what is in the box,
  just as <<amber>>+=<</amber>> adds to it.

  Look at the order of the three lines after the question. First keep the
  value, then move on, then hand out what you kept. In other code you may
  see <<teal>>Option<Self::Item><</teal>>. That is the same type, named through <<amber>>type Item<</amber>>.

# RETURNING RESULTS

  <<amber>>parse<</amber>> is a method that tries to read a number out of a text. That can
  fail, so it answers with a <<teal>>Result<</teal>>. It has to know which kind of number
  to look for. Put the type in the call, as with <<amber>>sum<</amber>>, or write it after
  the name.

      <<amber>>let<</amber>> good = <<green>>"42"<</green>>.<<purple>>parse<</purple>>::<<amber>><i32><</amber>>();  <<dim>>// Ok(42)<</dim>>

  The sign <<amber>>?<</amber>> behind a <<teal>>Result<</teal>> opens it. When it is <<amber>>Ok<</amber>>, you get the value
  and the function goes on. When it is <<amber>>Err<</amber>>, the function stops there and
  returns that <<amber>>Err<</amber>> to its caller. So the function has to return a
  <<teal>>Result<</teal>> itself. <<amber>>?<</amber>> opens an <<teal>>Option<</teal>> too, in a function that returns
  an <<teal>>Option<</teal>>: then <<amber>>None<</amber>> goes back to the caller.

      <<amber>>fn<</amber>> <<teal>>next_bay<</teal>>(text: &<<teal>>str<</teal>>) -> <<teal>>Result<i32, std::num::ParseIntError><</teal>> {
          <<amber>>let<</amber>> n: <<teal>>i32<</teal>> = text.<<purple>>parse<</purple>>()?;
          <<amber>>Ok<</amber>>(n + <<blue>>1<</blue>>)
      }
      <<amber>>let<</amber>> bay = next_bay(<<green>>"4"<</green>>);   <<dim>>// Ok(5)<</dim>>
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, next_bay(<<green>>"four"<</green>>).<<purple>>is_err<</purple>>());  <<dim>>// true<</dim>>

  <<amber>>std::num::ParseIntError<</amber>> is the full name of the error for whole numbers.
  <<amber>>std<</amber>> is the library that comes with Rust, and <<amber>>num<</amber>> is its part for
  numbers. For an <<teal>>f64<</teal>> the error is called <<teal>>ParseFloatError<</teal>>.

  There is also <<amber>>.unwrap()<</amber>>. It takes the value out without asking. If there
  is none, the whole program stops. Rust calls that a <<bold>>panic<</bold>>, so use it
  only when you are sure.

  NEXT TIER: work that waits, values with several owners, and the edge
  where Rust meets other languages.

---

# EXAMPLE 1

  A struct, a trait, and the block that joins them.

      <<amber>>trait<</amber>> <<teal>>Score<</teal>> {
          <<amber>>fn<</amber>> <<teal>>score<</teal>>(&<<amber>>self<</amber>>) -> <<teal>>f64<</teal>>;
      }
      <<amber>>struct<</amber>> <<teal>>Run<</teal>> { hits: <<teal>>f64<</teal>>, total: <<teal>>f64<</teal>> }
      <<amber>>impl<</amber>> <<teal>>Score<</teal>> <<amber>>for<</amber>> <<teal>>Run<</teal>> {
          <<amber>>fn<</amber>> <<teal>>score<</teal>>(&<<amber>>self<</amber>>) -> <<teal>>f64<</teal>> { <<amber>>self<</amber>>.hits / <<amber>>self<</amber>>.total }
      }
      <<amber>>let<</amber>> run = <<teal>>Run<</teal>> { hits: <<blue>>8.0<</blue>>, total: <<blue>>10.0<</blue>> };
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, run.<<purple>>score<</purple>>());              <<dim>>// 0.8<</dim>>

  <<dim>>score has a semicolon in the trait and a body in the impl block.<</dim>>

# EXAMPLE 2

  A bound with a value of its own: Add says that + works, and Output names
  what comes out.

      <<amber>>use<</amber>> std::ops::<<teal>>Add<</teal>>;
      <<amber>>fn<</amber>> <<teal>>combine<</teal>><<amber>><T: Add<Output = T>><</amber>>(a: <<teal>>T<</teal>>, b: <<teal>>T<</teal>>) -> <<teal>>T<</teal>> {
          a + b
      }
      <<purple>>println!<</purple>>(<<green>>"{} {}"<</green>>, combine(<<blue>>2<</blue>>, <<blue>>3<</blue>>), combine(<<blue>>0.5<</blue>>, <<blue>>0.25<</blue>>));  <<dim>>// 5 0.75<</dim>>

  <<dim>>One function, two types. use brings a name in, so that you need not
  write std::ops::Add each time.<</dim>>

# EXAMPLE 3

  A struct that borrows a row, with a method of its own.

      <<amber>>struct<</amber>> <<teal>>Window<'a><</teal>> { samples: &<<amber>>'a<</amber>> <<teal>>Vec<i32><</teal>> }
      <<amber>>impl<</amber>><<amber>><'a><</amber>> <<teal>>Window<'a><</teal>> {
          <<amber>>fn<</amber>> <<teal>>first<</teal>>(&<<amber>>self<</amber>>) -> <<teal>>i32<</teal>> { <<amber>>self<</amber>>.samples[<<blue>>0<</blue>>] }
      }
      <<amber>>let<</amber>> data = <<purple>>vec!<</purple>>[<<blue>>5<</blue>>, <<blue>>6<</blue>>];
      <<amber>>let<</amber>> w = <<teal>>Window<</teal>> { samples: &data };
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, w.<<purple>>first<</purple>>());                <<dim>>// 5<</dim>>

  <<dim>>The lifetime comes along in the impl line. Window owns nothing: data
  keeps the row.<</dim>>

# EXAMPLE 4

  A function can say "I return some iterator" without naming the type.

      <<amber>>fn<</amber>> <<teal>>doubled<</teal>>(xs: &<<teal>>Vec<i32><</teal>>) -> <<amber>>impl<</amber>> <<teal>>Iterator<Item = i32><</teal>> {
          xs.<<purple>>iter<</purple>>().<<purple>>map<</purple>>(|x| x * <<blue>>2<</blue>>)
      }
      <<amber>>let<</amber>> sum: <<teal>>i32<</teal>> = doubled(&<<purple>>vec!<</purple>>[<<blue>>1<</blue>>, <<blue>>2<</blue>>, <<blue>>3<</blue>>]).<<purple>>sum<</purple>>();  <<dim>>// 12<</dim>>

  <<dim>>The real type of such a chain is long. impl Iterator says all that the
  caller has to know. This short form needs edition 2024. No question asks
  for it.<</dim>>
