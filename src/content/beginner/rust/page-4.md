# READING A TASK

  From here on you get tasks in words. A
  few words come back again and again.

      <<bold>>bind<</bold>>      make a new box: <<amber>>let<</amber>>
      <<bold>>named<</bold>>     use exactly this name
      <<bold>>to 3<</bold>>      the value that goes in
      <<bold>>mutable<</bold>>   it can change: <<amber>>let mut<</amber>>
      <<bold>>print<</bold>>     show it: <<purple>>println!<</purple>>

  Read this task and find the pieces:

  Bind a variable named mirror_count to
  3.

      <<amber>>let<</amber>> mirror_count = <<blue>>3<</blue>>;

  The task never mentions the semicolon.
  It trusts you to add it.

  A box holds one kind of thing. That
  kind is called its <<bold>>type<</bold>>. Rust sees the
  3 and works out the type by itself. But
  a task may ask you to write it down:

  Bind lamp_count, of type i32, to 7.

      <<amber>>let<</amber>> lamp_count: <<teal>>i32<</teal>> = <<blue>>7<</blue>>;

      lamp_count   the name
      :            here comes the type
      <<teal>>i32<</teal>>          a whole number

  The name comes first, then a colon,
  then the type. The i in i32 is short
  for integer, a whole number: 0, 7, 250
  or -3. The 32 says how much room the
  number gets.
