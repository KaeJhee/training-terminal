# RUST · TIER 2 CONCEPTS (AMATEUR)

  <<dim>>This tier is about rows that grow, text you own, and values that may be
  missing or go wrong.<</dim>>

  You can build a full row with <<purple>>vec!<</purple>>. Now you start with an empty one and
  fill it. Then you meet two types that say honestly: there may be nothing
  here, or something may have failed.

  Some tasks speak of a <<bold>>model<</bold>>. That is a program that has learned from
  examples, and it answers with numbers. The learning is called <<bold>>training<</bold>>.

# GROWING A VEC

  <<amber>>Vec::new()<</amber>> makes an empty row. The <<amber>>::<</amber>> says that <<amber>>new<</amber>> is a function that
  belongs to the type <<teal>>Vec<</teal>>. There is no row yet, so you ask the type itself
  to make one.

      <<amber>>let<</amber>> <<amber>>mut<</amber>> queue: <<teal>>Vec<i32><</teal>> = <<teal>>Vec<</teal>>::new();
      queue.<<purple>>push<</purple>>(<<blue>>7<</blue>>);
      queue.<<purple>>push<</purple>>(<<blue>>12<</blue>>);
      <<dim>>// queue is [7, 12]<</dim>>

  <<amber>>queue.push(7)<</amber>> has a dot instead. The dot calls a function that belongs
  to the value in front of it. Here <<amber>>push<</amber>> works on <<amber>>queue<</amber>>, and 7 is what
  goes in. Such a function is called a <<bold>>method<</bold>>.

  <<amber>>push<</amber>> adds one value at the end. That changes the row, so the box needs
  <<amber>>mut<</amber>>. When a <<amber>>push<</amber>> follows, Rust can work out the type of the row from it.
  Then you may leave <<amber>>: Vec<i32><</amber>> out. <<qid:rs_ama_01>> takes both.

# HOW MANY VALUES: LEN

  <<amber>>len<</amber>> is a method too. It tells how many values there are. Nothing goes
  in, but the round brackets stay.

      <<amber>>let<</amber>> queue = <<purple>>vec!<</purple>>[<<blue>>7<</blue>>, <<blue>>12<</blue>>];
      <<amber>>let<</amber>> waiting = queue.<<purple>>len<</purple>>(); <<dim>>// 2<</dim>>

  The answer has the type <<teal>>usize<</teal>>. That is the type for counts and
  positions: a whole number that is never below 0.

# TEXT YOU OWN: STRING

  There are two kinds of text in Rust. A text in quote marks is part of
  the program itself. You can read it, but it never changes. Its type is
  <<amber>>&str<</amber>>, also called a <<bold>>string slice<</bold>>.

  A <<teal>>String<</teal>> is text of your own. It lives in your box, and it can grow. You
  own it. When the program is done with the box, the text goes with it.

      <<amber>>let<</amber>> <<amber>>mut<</amber>> note: <<teal>>String<</teal>> = <<teal>>String<</teal>>::from(<<green>>"tyres"<</green>>);
      note.<<purple>>push_str<</purple>>(<<green>>" ok"<</green>>);
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, note);  <<dim>>// tyres ok<</dim>>

  <<amber>>String::from<</amber>> makes a <<teal>>String<</teal>> out of a text in quote marks. Look at the <<amber>>::<</amber>>
  again: <<amber>>from<</amber>> belongs to the type. <<amber>>push_str<</amber>> adds a text at the end, as
  <<amber>>push<</amber>> adds a value to a row. A method on the text in quote marks makes a
  <<teal>>String<</teal>> too:

      <<amber>>let<</amber>> label = <<green>>"tyres"<</green>>.<<purple>>to_string<</purple>>();
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, label);  <<dim>>// tyres<</dim>>

# A FIRST LOOK AT &

  The <<amber>>&<</amber>> in front of a type means <<bold>>borrowed<</bold>>. You may read the value, but
  somebody else keeps it.

      &Vec<f64>    a borrowed Vec of f64
      &str         borrowed text

  You use a borrowed row like your own: the dot works the same way. A
  borrowed value is also called a <<bold>>reference<</bold>>. Intermediate has the full
  story.

# OPTION: MAYBE A VALUE

  Sometimes there is no value to give. An empty row has no first value.
  For that Rust has the type <<teal>>Option<</teal>>. Think of an envelope: there is
  something in it, or it is empty.

      <<amber>>let<</amber>> found: <<teal>>Option<i32><</teal>> = <<amber>>Some<</amber>>(<<blue>>10<</blue>>);
      <<amber>>let<</amber>> lost: <<teal>>Option<i32><</teal>> = <<amber>>None<</amber>>;

  Read <<teal>>Option<i32><</teal>> as "maybe an i32". <<amber>>Some(10)<</amber>> is an envelope with 10 in
  it, and <<amber>>None<</amber>> is an empty one. You cannot calculate with the envelope.
  You have to open it first, and there are three ways.

  <<bold>>One: with a spare value.<</bold>> <<amber>>unwrap_or<</amber>> gives you what is inside, or the
  value in the brackets when there is nothing.

      <<amber>>let<</amber>> a = found.<<purple>>unwrap_or<</purple>>(<<blue>>0<</blue>>);  <<dim>>// 10<</dim>>
      <<amber>>let<</amber>> b = lost.<<purple>>unwrap_or<</purple>>(<<blue>>0<</blue>>);   <<dim>>// 0<</dim>>

  <<bold>>Two: with if let.<</bold>> Take this when only the full envelope matters. Read it
  as: if there is something in <<amber>>found<</amber>>, call it <<amber>>n<</amber>> and run these lines. For
  <<amber>>None<</amber>> nothing happens. There is a single <<amber>>=<</amber>> here, as in a <<amber>>let<</amber>> line.

      <<amber>>if<</amber>> <<amber>>let<</amber>> <<amber>>Some<</amber>>(n) = found {
          <<purple>>println!<</purple>>(<<green>>"bay {}"<</green>>, n);
          <<dim>>// bay 10<</dim>>
      }

  <<bold>>Three: with match.<</bold>> Take this when both cases count.

      <<amber>>let<</amber>> state = <<amber>>match<</amber>> lost {
          <<amber>>Some<</amber>>(_) => <<green>>"here"<</green>>,
          <<amber>>None<</amber>> => <<green>>"gone"<</green>>,
      };
      <<purple>>println!<</purple>>(<<green>>"{}"<</green>>, state);     <<dim>>// gone<</dim>>

  The <<amber>>_<</amber>> in <<amber>>Some(_)<</amber>> says: there is a value, but I do not need it. Write
  <<amber>>Some(n)<</amber>> when you do. The two arms cover every case, so no <<amber>>_<</amber>> arm is
  needed at the end.

  Some methods answer with an <<teal>>Option<</teal>>. <<amber>>first<</amber>> is one of them: a row may be
  empty.

      <<amber>>let<</amber>> bays = <<purple>>vec!<</purple>>[<<blue>>9<</blue>>, <<blue>>10<</blue>>];
      <<amber>>let<</amber>> top = bays.<<purple>>first<</purple>>();  <<dim>>// Some(9)<</dim>>

  The row keeps its 9, and first only lends it to you. So the type here is
  <<teal>>Option<&i32><</teal>>, with an &. You may leave the type out.

# RESULT: MAYBE A FAILURE

  A <<teal>>Result<</teal>> is an envelope that can also say what went wrong. It is <<amber>>Ok<</amber>> with
  a value, or <<amber>>Err<</amber>> with a reason.

  <<teal>>Result<i32, String><</teal>> names two types. The first belongs to <<amber>>Ok<</amber>>, the second
  to <<amber>>Err<</amber>>. Read it as: an i32, or a String that says why not.

      <<amber>>fn<</amber>> <<teal>>order<</teal>>(parts: <<teal>>i32<</teal>>) -> <<teal>>Result<i32, String><</teal>> {
          <<amber>>if<</amber>> parts > <<blue>>50<</blue>> {
              <<amber>>Err<</amber>>(<<teal>>String<</teal>>::from(<<green>>"full"<</green>>))
          } <<amber>>else<</amber>> {
              <<amber>>Ok<</amber>>(parts)
          }
      }
      <<amber>>let<</amber>> yes = order(<<blue>>8<</blue>>);  <<dim>>// Ok(8)<</dim>>
      <<amber>>let<</amber>> no = order(<<blue>>80<</blue>>);  <<dim>>// Err("full")<</dim>>

  The <<amber>>if<</amber>> stands last in the function and has no semicolon, so the value it
  gives is what comes back. It has to be wrapped in <<amber>>Ok<</amber>> or <<amber>>Err<</amber>>, because
  the type after <<amber>>-><</amber>> says so. You open a <<teal>>Result<</teal>> like an <<teal>>Option<</teal>>, for example
  with <<amber>>match<</amber>>.

  NEXT TIER: lending a value to a function with <<amber>>&<</amber>>, and working on a whole
  row in one line.

---

# EXAMPLE 1

  Fill a row, count it, and read from it.

      <<amber>>let<</amber>> <<amber>>mut<</amber>> tickets = <<teal>>Vec<</teal>>::new();
      tickets.<<purple>>push<</purple>>(<<blue>>101<</blue>>);
      tickets.<<purple>>push<</purple>>(<<blue>>102<</blue>>);
      <<purple>>println!<</purple>>(<<green>>"{} open"<</green>>, tickets.<<purple>>len<</purple>>());       <<dim>>// 2 open<</dim>>
      <<purple>>println!<</purple>>(<<green>>"next: {}"<</green>>, tickets[<<blue>>0<</blue>>]);         <<dim>>// next: 101<</dim>>

  <<dim>>Without mut the push lines would not compile. len only reads, so it
  would work on a closed box as well.<</dim>>

# EXAMPLE 2

  A box of text that you own, and a borrowed look at it.

      <<amber>>let<</amber>> make = <<teal>>String<</teal>>::from(<<green>>"Nissan"<</green>>);
      <<amber>>let<</amber>> view: &<<teal>>str<</teal>> = &make;
      <<purple>>println!<</purple>>(<<green>>"{} and {}"<</green>>, make, view);        <<dim>>// Nissan and Nissan<</dim>>

  <<dim>>make owns the text, view only borrows it. The & in front of make says:
  borrow this.<</dim>>

# EXAMPLE 3

  One envelope, opened in two ways.

      <<amber>>let<</amber>> reading: <<teal>>Option<f64><</teal>> = <<amber>>None<</amber>>;
      <<amber>>let<</amber>> safe = reading.<<purple>>unwrap_or<</purple>>(<<blue>>1.5<</blue>>);        <<dim>>// 1.5<</dim>>
      <<amber>>let<</amber>> shown = <<amber>>match<</amber>> reading {
          <<amber>>Some<</amber>>(v) => v,
          <<amber>>None<</amber>> => <<blue>>0.0<</blue>>,
      };
      <<purple>>println!<</purple>>(<<green>>"{} {}"<</green>>, safe, shown);           <<dim>>// 1.5 0<</dim>>

  <<dim>>unwrap_or is the short way. match is longer, but each arm can do work of
  its own.<</dim>>

# EXAMPLE 4

  Two questions in one if. && means "and": both parts must hold.

      <<amber>>let<</amber>> ticket: <<teal>>Option<i32><</teal>> = <<amber>>Some<</amber>>(<<blue>>17<</blue>>);
      <<amber>>if<</amber>> <<amber>>let<</amber>> <<amber>>Some<</amber>>(id) = ticket && id > <<blue>>10<</blue>> {
          <<purple>>println!<</purple>>(<<green>>"late ticket {}"<</green>>, id);       <<dim>>// late ticket 17<</dim>>
      } <<amber>>else<</amber>> {
          <<purple>>println!<</purple>>(<<green>>"no ticket, or an early one"<</green>>);
      }

  <<dim>>This needs Rust 1.88 or later and edition 2024. In older code you will
  see an if inside the if let. No question asks for it.<</dim>>

# EXAMPLE 5

  Use a function that may fail.

      <<amber>>fn<</amber>> <<teal>>half<</teal>>(n: <<teal>>i32<</teal>>) -> <<teal>>Result<i32, String><</teal>> {
          <<amber>>if<</amber>> n < <<blue>>2<</blue>> { <<amber>>Err<</amber>>(<<teal>>String<</teal>>::from(<<green>>"too small"<</green>>)) } <<amber>>else<</amber>> { <<amber>>Ok<</amber>>(n / <<blue>>2<</blue>>) }
      }
      <<amber>>match<</amber>> half(<<blue>>9<</blue>>) {
          <<amber>>Ok<</amber>>(v) => <<purple>>println!<</purple>>(<<green>>"half: {}"<</green>>, v),     <<dim>>// half: 4<</dim>>
          <<amber>>Err<</amber>>(why) => <<purple>>println!<</purple>>(<<green>>"sorry, {}"<</green>>, why),
      }

  <<dim>>The sign / divides. Between whole numbers the part after the point is
  thrown away, so 9 / 2 is 4.<</dim>>
