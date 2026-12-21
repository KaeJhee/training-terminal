# READING A TASK

  From here on you get tasks in words. A
  few words come back again and again.

      <<bold>>select<</bold>>, <<bold>>find<</bold>>, <<bold>>return<</bold>>
          write a query
      <<bold>>all columns<</bold>>
          the star: *
      <<bold>>only the<</bold>> ... <<bold>>column<</bold>>
          that one name after SELECT
      <<bold>>from the<</bold>> ... <<bold>>table<</bold>>
          the name after FROM

  Look for three things: the table, the
  columns and the test.

  Find all tools on shelf B. Show all
  columns.

      tools         the table
      all columns   the star
      on shelf B    the test

      <<amber>>SELECT<</amber>> * <<amber>>FROM<</amber>> tools
      <<amber>>WHERE<</amber>> shelf = <<green>>'B'<</green>>;

  Some tasks have no test:

  Select only the shelf column from the
  tools table.

      <<amber>>SELECT<</amber>> shelf <<amber>>FROM<</amber>> tools;

  Here "only" is about columns. Nothing
  is said about rows, so all of them
  come back.
