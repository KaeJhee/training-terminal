# RUST · TIER 3 CONCEPTS (INTERMEDIATE)

  <<dim>>The heart of Rust: who owns a value, who may borrow it, and how to work
  on a whole row without writing each step.<</dim>>

# WHO OWNS A VALUE

  Every value has one <<bold>>owner<</bold>>: the box it lives in. Put the value into
  another box or give it to a function, and it <<bold>>moves<</bold>>. The first box is
  empty from then on, and the compiler does not let you read it.

      <<amber>>let<</amber>> parts = <<purple>>vec!<</purple>>[<<blue>>3<</blue>>, <<blue>>8<</blue>>];
      <<amber>>let<</amber>> shelf = parts;         <<dim>>// shelf is [3, 8]<</dim>>

  After these lines <<amber>>shelf<</amber>> owns the row, and using <<amber>>parts<</amber>> is an error.
  Numbers, <<amber>>true<</amber>> and <<amber>>false<</amber>> are the exception. They are small, so Rust
  copies them, and both boxes stay full.

# OWNERSHIP AND BORROWING

  Often a function only has to look at a value. Then you <<bold>>lend<</bold>> it. Write <<amber>>&<</amber>>
  before the type of the parameter, and <<amber>>&<</amber>> before the name in the call.

      <<amber>>fn<</amber>> <<teal>>is_busy<</teal>>(queue: &<<teal>>Vec<i32><</teal>>) -> <<teal>>bool<</teal>> {
          queue.<<purple>>len<</purple>>() > <<blue>>5<</blue>>
      }
      <<amber>>let<</amber>> queue = <<purple>>vec!<</purple>>[<<blue>>4<</blue>>, <<blue>>9<</blue>>];
      <<amber>>let<</amber>> busy = is_busy(&queue);  <<dim>>// false<</dim>>
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, queue[<<blue>>0<</blue>>]);    <<dim>>// 4<</dim>>

  <<amber>>&Vec<i32><</amber>> is a loan to read. The function sees the row, and the row
  stays yours. That is why the last line still works.

  A function that has to change the row needs <<amber>>&mut<</amber>>, a loan to write. Say
  so in both places, and make the box with <<amber>>mut<</amber>>.

      <<amber>>fn<</amber>> <<teal>>start_over<</teal>>(queue: &<<amber>>mut<</amber>> <<teal>>Vec<i32><</teal>>) {
          queue.<<purple>>clear<</purple>>();
      }
      <<amber>>let<</amber>> <<amber>>mut<</amber>> queue = <<purple>>vec!<</purple>>[<<blue>>4<</blue>>, <<blue>>9<</blue>>];
      start_over(&<<amber>>mut<</amber>> queue);    <<dim>>// queue is []<</dim>>

  There is no <<amber>>-><</amber>> here, so nothing comes back. The change itself is the
  result. Inside the function, methods such as <<amber>>clear<</amber>> and <<amber>>push<</amber>> work on the
  borrowed row with the usual dot.

  One rule holds for all loans. A value may be lent to many readers, or to
  one writer, but never to both at the same time. So nobody can change a
  value while somebody else reads it. The compiler checks that before the
  program runs.

  You will also meet <<amber>>&[i32]<</amber>>, called a slice: a loan of values that lie in
  a row. A function with that type takes a <<amber>>&Vec<i32><</amber>> too, and <<qid:rs_int_01>>
  accepts either. Rust programmers prefer the slice, because it takes an array
  or a part of a row as well.

# CLOSURES

  A <<bold>>closure<</bold>> is a small function without a name of its own. What goes in
  stands between two bars. What comes out stands behind them. You can keep
  it in a box and call it like any function.

      <<amber>>let<</amber>> add_two = |n| n + <<blue>>2<</blue>>;
      <<amber>>let<</amber>> six = add_two(<<blue>>4<</blue>>);      <<dim>>// 6<</dim>>

  A closure may use the boxes around it. That is called <<bold>>capturing<</bold>>.

      <<amber>>let<</amber>> fee = <<blue>>5<</blue>>;
      <<amber>>let<</amber>> with_fee = |n| n + fee;
      <<amber>>let<</amber>> bill = with_fee(<<blue>>10<</blue>>);   <<dim>>// 15<</dim>>

  Most closures only borrow what they capture. Write <<amber>>move<</amber>> in front,
  and the closure takes it over and owns it. You need that when the
  closure lives longer than the boxes around it. With nothing going in,
  the bars stand together: <<amber>>||<</amber>>.

      <<amber>>let<</amber>> tags = <<purple>>vec!<</purple>>[<<green>>"a"<</green>>, <<green>>"b"<</green>>];
      <<amber>>let<</amber>> count_tags = <<amber>>move<</amber>> || tags.<<purple>>len<</purple>>();
      <<amber>>let<</amber>> n = count_tags();      <<dim>>// 2<</dim>>

  A closure may also just do something, such as print. The <<purple>>println!<</purple>> stands
  behind the bars, and one semicolon ends the <<amber>>let<</amber>> line.

      <<amber>>let<</amber>> ring = || <<purple>>println!<</purple>>(<<green>>"ding"<</green>>);
      ring();  <<dim>>// ding<</dim>>

# SHOWING A WHOLE ROW

  The hole <<amber>>{}<</amber>> cannot show a whole <<teal>>Vec<</teal>>, but <<amber>>{:?}<</amber>> can. It is called the
  <<bold>>debug format<</bold>>, and it is made for looking inside while you work.

      <<purple>>println!<</purple>>(<<green>>"{:?}"<</green>>, <<purple>>vec!<</purple>>[<<blue>>4<</blue>>, <<blue>>9<</blue>>]);  <<dim>>// [4, 9]<</dim>>

# ITERATORS

  <<amber>>.iter()<</amber>> walks along a row and hands out one value after the other. That
  is an <<bold>>iterator<</bold>>. Behind it you chain steps with dots, and the last step
  brings the result: <<amber>>sum<</amber>> adds up, <<amber>>count<</amber>> counts, and <<amber>>collect<</amber>> puts the
  values into a new row.

      <<amber>>let<</amber>> bills = <<purple>>vec!<</purple>>[<<blue>>4.0<</blue>>, <<blue>>6.5<</blue>>];
      <<amber>>let<</amber>> paid: <<teal>>f64<</teal>> = bills.<<purple>>iter<</purple>>().<<purple>>sum<</purple>>();  <<dim>>// 10.5<</dim>>
      <<amber>>let<</amber>> n = bills.<<purple>>iter<</purple>>().<<purple>>count<</purple>>();        <<dim>>// 2<</dim>>

  <<amber>>sum<</amber>> and <<amber>>collect<</amber>> can make more than one type, so you have to say which.
  The usual place is after the name, as in <<amber>>paid: f64<</amber>>. You can also put it
  in the call: <<amber>>.sum::<f64>()<</amber>>. <<amber>>count<</amber>> always gives a <<teal>>usize<</teal>>.

# MAP: CHANGE EVERY VALUE

  <<amber>>.map<</amber>> runs a closure once for each value and passes on what comes out.

      <<amber>>let<</amber>> bays = <<purple>>vec!<</purple>>[<<blue>>1<</blue>>, <<blue>>2<</blue>>, <<blue>>3<</blue>>];
      <<amber>>let<</amber>> signs: <<teal>>Vec<i32><</teal>> = bays.<<purple>>iter<</purple>>().<<purple>>map<</purple>>(|b| b + <<blue>>10<</blue>>).<<purple>>collect<</purple>>();
      <<purple>>println!<</purple>>(<<green>>"{:?}"<</green>>, signs);   <<dim>>// [11, 12, 13]<</dim>>

      b    b + 10
      1    11
      2    12
      3    13

  The old row stays as it is. Without a last step such as <<amber>>collect<</amber>>
  nothing happens at all, because the steps wait until somebody asks for
  the result.

# THE & INSIDE A CLOSURE

  <<amber>>.iter()<</amber>> lends you the values, so the closure of <<amber>>map<</amber>> gets a reference
  such as <<amber>>&1<</amber>>. Adding and multiplying work with a reference as they do with
  the value. Sometimes you want the plain value, and there are two ways to
  get it:

      |&b| b + 10   takes the & off
      |b| *b + 10   reads behind the &

  In the first line, the <<amber>>&<</amber>> in the bars takes the other one away. In the
  second, the <<amber>>*<</amber>> reads the value behind the <<amber>>&<</amber>>. Reading through a <<amber>>&<</amber>> with <<amber>>*<</amber>>
  is called <<bold>>dereferencing<</bold>>.

# FILTER: KEEP SOME VALUES

  <<amber>>.filter<</amber>> runs a closure that answers <<amber>>true<</amber>> or <<amber>>false<</amber>>. It keeps the value
  when the answer is <<amber>>true<</amber>>.

      <<amber>>let<</amber>> hours = <<purple>>vec!<</purple>>[<<blue>>4<</blue>>, <<blue>>6<</blue>>, <<blue>>2<</blue>>];
      <<amber>>let<</amber>> long = hours.<<purple>>iter<</purple>>().<<purple>>filter<</purple>>(|&&h| h >= <<blue>>4<</blue>>).<<purple>>count<</purple>>();  <<dim>>// 2<</dim>>

  There are two <<amber>>&<</amber>> here. <<amber>>.iter()<</amber>> has lent the value, and <<amber>>filter<</amber>> only lends
  it once more. The 4 is a plain number, and Rust compares it only with a
  plain number. So both <<amber>>&<</amber>> have to go. Take them off in the bars, or read
  through them with two stars:

      |&&h| h >= 4
      |h| **h >= 4

  With only one of them gone, the line does not compile. <<qid:rs_int_05>> and
  <<qid:rs_int_09>> practise this.

# FOLD: CARRY A VALUE ALONG

  <<amber>>.fold<</amber>> walks along the row and carries a running value with it. It takes
  two things: the value to start with, and a closure with two inputs. The
  first input is the running value, called the <<bold>>accumulator<</bold>>. The second is
  the next value of the row. What comes out is the new running value.

      <<amber>>let<</amber>> hours = <<purple>>vec!<</purple>>[<<blue>>4<</blue>>, <<blue>>6<</blue>>, <<blue>>2<</blue>>];
      <<amber>>let<</amber>> left: <<teal>>i32<</teal>> = hours.<<purple>>iter<</purple>>().<<purple>>fold<</purple>>(<<blue>>40<</blue>>, |rest, &h| rest - h);  <<dim>>// 28<</dim>>

      rest    h    rest - h
      40      4    36
      36      6    30
      30      2    28

  40 is the start. <<amber>>|rest, &h|<</amber>> has a comma between the two inputs, and one
  <<amber>>&<</amber>> for the lent value.

  NEXT TIER: types of your own, what they promise to do, and functions
  that work for many types.

---

# EXAMPLE 1

  One function that reads and one that changes. <<amber>>for<</amber>> takes the values of a
  row one by one.

      <<amber>>fn<</amber>> <<teal>>biggest<</teal>>(xs: &<<teal>>Vec<i32><</teal>>) -> <<teal>>i32<</teal>> {
          <<amber>>let<</amber>> <<amber>>mut<</amber>> best = xs[<<blue>>0<</blue>>];
          <<amber>>for<</amber>> &x <<amber>>in<</amber>> xs {
              <<amber>>if<</amber>> x > best { best = x; }
          }
          best
      }
      <<amber>>fn<</amber>> <<teal>>add_zero<</teal>>(xs: &<<amber>>mut<</amber>> <<teal>>Vec<i32><</teal>>) { xs.<<purple>>push<</purple>>(<<blue>>0<</blue>>); }
      <<amber>>let<</amber>> <<amber>>mut<</amber>> bays = <<purple>>vec!<</purple>>[<<blue>>3<</blue>>, <<blue>>8<</blue>>, <<blue>>5<</blue>>];
      <<amber>>let<</amber>> top = biggest(&bays);                 <<dim>>// 8<</dim>>
      add_zero(&<<amber>>mut<</amber>> bays);                      <<dim>>// bays is [3, 8, 5, 0]<</dim>>

  <<dim>>biggest only reads, so & is enough. add_zero changes the row, so it
  needs &mut.<</dim>>

# EXAMPLE 2

  Three steps in one chain: keep the big readings, scale them, collect.

      <<amber>>let<</amber>> readings = <<purple>>vec!<</purple>>[<<blue>>0.2<</blue>>, <<blue>>0.9<</blue>>, <<blue>>0.5<</blue>>];
      <<amber>>let<</amber>> strong: <<teal>>Vec<f64><</teal>> = readings.<<purple>>iter<</purple>>()
          .<<purple>>filter<</purple>>(|&&r| r > <<blue>>0.4<</blue>>)
          .<<purple>>map<</purple>>(|r| r * <<blue>>10.0<</blue>>)
          .<<purple>>collect<</purple>>();
      <<purple>>println!<</purple>>(<<green>>"{:?}"<</green>>, strong);                 <<dim>>// [9.0, 5.0]<</dim>>

  <<dim>>Read it from top to bottom, like stations in a workshop. {:?} shows the
  point of an f64, also when the part behind it is zero.<</dim>>

# EXAMPLE 3

  A closure that captures a limit.

      <<amber>>let<</amber>> readings = <<purple>>vec!<</purple>>[<<blue>>0.2<</blue>>, <<blue>>0.9<</blue>>, <<blue>>0.5<</blue>>];
      <<amber>>let<</amber>> limit = <<blue>>0.5<</blue>>;
      <<amber>>let<</amber>> low = readings.<<purple>>iter<</purple>>().<<purple>>filter<</purple>>(|&&r| r < limit).<<purple>>count<</purple>>();  <<dim>>// 1<</dim>>

  <<dim>>limit is only borrowed, and that is enough: the closure is used right
  here.<</dim>>

# EXAMPLE 4

  Fold can do more than add. Here it finds the longest wait.

      <<amber>>let<</amber>> waits = <<purple>>vec!<</purple>>[<<blue>>12<</blue>>, <<blue>>45<</blue>>, <<blue>>30<</blue>>];
      <<amber>>let<</amber>> longest = waits.<<purple>>iter<</purple>>().<<purple>>fold<</purple>>(<<blue>>0<</blue>>, |top, &w| <<amber>>if<</amber>> w > top { w } <<amber>>else<</amber>> { top });
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, longest);                  <<dim>>// 45<</dim>>

  <<dim>>The running value stays the same until a bigger one comes along.<</dim>>
