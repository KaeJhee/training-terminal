# SQL · TIER 1 CONCEPTS (INTRODUCTORY)

  <<dim>>Read this page once. The first ten questions need nothing more. To see<</dim>>
  <<dim>>it again, type<</dim>> <<bold>>concepts<</bold>><<dim>>.<</dim>>

  The page starts with a short look back at the parts of a query. Then come
  four new moves: several columns, sorting, counting, and showing each value
  once.

# THE PARTS OF A QUERY

  A table is a grid of facts. Each row holds everything about one thing, such
  as one car. Each column holds one kind of fact, such as the year. The garage
  has four tables, and one row of work_orders is one job. Type <<bold>>schema<</bold>> at any
  time to see their names and columns.

  A query has up to four parts. They always stand in this order:

      <<amber>>SELECT<</amber>>     which columns to show
      <<amber>>FROM<</amber>>       which table to look in
      <<amber>>WHERE<</amber>>      which rows to keep
      <<amber>>ORDER BY<</amber>>   how to sort the answer

  Every question here needs <<amber>>SELECT<</amber>> and <<amber>>FROM<</amber>>. The other two come in when
  the task asks for them. Send one query at a time.

# SEVERAL COLUMNS

  To show every column, write a star. To show one column, write its name. To
  show more than one, put a comma between the names. There is no comma after
  the last name.

      <<amber>>SELECT<</amber>> model, year <<amber>>FROM<</amber>> vehicles;

      model            | year
      -----------------+-----
      Skyline R33 GT-R | 1996
      GT-R R35         | 2020
      Supra MK4        | 1998
      ...

  The columns come out in the order you wrote them. (The three dots stand for
  the rows that this page leaves out.)

  A column name stands without quote marks. <<amber>>SELECT<</amber>> <<green>>'model'<</green>> is a trap: it
  gives no error, and shows the word model on every row.

# TESTS IN WHERE

  <<amber>>WHERE<</amber>> puts a question to each row and keeps the rows where the answer is
  yes. The = sign asks: are these two equal?

      <<amber>>WHERE<</amber>> model = <<green>>'NSX'<</green>>    <<dim>>-- text<</dim>>
      <<amber>>WHERE<</amber>> year = <<blue>>1998<</blue>>      <<dim>>-- a number<</dim>>

  Text needs a single quote mark on each side. A number stands as it is.
  <<dim>>(Two dashes start a note for people. SQL skips the rest of that line.)<</dim>>

  Text has to match letter by letter, capitals too, so <<green>>'nsx'<</green>> finds
  nothing here. <<dim>>(Some databases, such as MySQL, do not look at capitals.)<</dim>>
  You get no error then, only an empty answer: no row passed the test. When an
  answer is empty, check the spelling first.

# SORTING

  Without a sort, the rows may come back in any order. <<amber>>ORDER BY<</amber>> sorts the
  answer by a column. It is the last part of the query.

      <<amber>>SELECT<</amber>> year, model <<amber>>FROM<</amber>> vehicles
      <<amber>>ORDER BY<</amber>> year <<amber>>ASC<</amber>>;

      year | model
      -----+------------
      1985 | AE86 Trueno
      1993 | RX-7 FD3S
      1995 | NSX
      ...

  <<amber>>ASC<</amber>> is short for ascending, which means going up: A to Z, or small to
  large. SQL also sorts this way when you write nothing after the column.

  <<amber>>DESC<</amber>> is short for descending, which means going down: Z to A, or large to
  small. With <<amber>>ORDER BY<</amber>> year <<amber>>DESC<</amber>> the car from 2020 comes first.

# COUNTING ROWS

  Sometimes you want to know how many rows there are, not to see them.
  <<amber>>COUNT<</amber>>(*) gives that number. Here the star does not mean columns. It means:
  count every row. The answer is one row with one number.

      <<amber>>SELECT COUNT<</amber>>(*) <<amber>>FROM<</amber>> customers;

      COUNT(*)
      --------
      10

  Add a <<amber>>WHERE<</amber>>, and SQL does two steps. First it keeps the rows that pass the
  test. Then it counts those rows.

      <<amber>>SELECT COUNT<</amber>>(*) <<amber>>FROM<</amber>> mechanics
      <<amber>>WHERE<</amber>> specialty = <<green>>'Brakes'<</green>>;

      COUNT(*)
      --------
      1

  The garage has six mechanics, and one of them passed the test.

# EACH VALUE ONCE

  Fifteen jobs stand in work_orders, and each one has a status. Ask for the
  column status, and you get fifteen lines with many repeats. <<amber>>DISTINCT<</amber>> shows
  each different value only once:

      <<amber>>SELECT DISTINCT<</amber>> status
      <<amber>>FROM<</amber>> work_orders;

      status
      -----------
      Open
      Completed
      In Progress

  <<amber>>DISTINCT<</amber>> stands right after <<amber>>SELECT<</amber>>, before the column.

  <<dim>>COUNT tells you how many, DISTINCT tells you which ones. Compare<</dim>>
  <<qid:sql_intro_04>> <<dim>>(how many) with<</dim>> <<qid:sql_intro_07>> <<dim>>(which ones).<</dim>>

  NEXT TIER: two tests in one query, ranges, searching inside text, averages,
  and labels that depend on a test.

---

# EXAMPLE 1

  Two columns, and only some of the rows.

      <<amber>>SELECT<</amber>> name, phone
      <<amber>>FROM<</amber>> customers
      <<amber>>WHERE<</amber>> name = <<green>>'Riley Evans'<</green>>;

      name        | phone
      ------------+------
      Riley Evans | NULL

  <<dim>>NULL means that nobody has written down a phone number. The next tier shows<</dim>>
  <<dim>>how to search for such gaps.<</dim>>

# EXAMPLE 2

  How many jobs belong to mechanic 4? The number 4 needs no quote marks.

      <<amber>>SELECT COUNT<</amber>>(*)
      <<amber>>FROM<</amber>> work_orders
      <<amber>>WHERE<</amber>> mechanic_id = <<blue>>4<</blue>>;

      COUNT(*)
      --------
      3

  <<dim>>The answer is one row, however many jobs there are.<</dim>>

# EXAMPLE 3

  All four parts in one query: the finished jobs, the highest bill first.

      <<amber>>SELECT<</amber>> id, total_cost
      <<amber>>FROM<</amber>> work_orders
      <<amber>>WHERE<</amber>> status = <<green>>'Completed'<</green>>
      <<amber>>ORDER BY<</amber>> total_cost <<amber>>DESC<</amber>>;

      id | total_cost
      ---+-----------
      7  | 3400
      6  | 2800
      14 | 2400
      ...

  <<dim>>In the next tier you add LIMIT, which keeps only the first few rows. Then<</dim>>
  <<dim>>you can ask for "the three biggest jobs". See<</dim>> <<qid:sql_am_04>><<dim>>.<</dim>>
