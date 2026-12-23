# SQL · TIER 2 CONCEPTS (AMATEUR)

  <<dim>>Your tests get better in this tier: two tests at once, more than and less<</dim>>
  <<dim>>than, ranges, lists, and searching inside text.<</dim>>

  With these you can answer what a shop manager asks all day. What does a job
  cost on average? Who gave us no phone number? Which cars are from the 1990s?

# TWO TESTS AT ONCE

  <<amber>>AND<</amber>> between two tests keeps a row only when both are true. <<amber>>OR<</amber>> keeps a row
  when at least one of them is true.

      <<amber>>WHERE<</amber>> make = <<green>>'Toyota'<</green>>
        <<amber>>AND<</amber>> year = <<blue>>1998<</blue>>
      <<dim>>-- one car passes both<</dim>>

      <<amber>>WHERE<</amber>> make = <<green>>'Mazda'<</green>>
         <<amber>>OR<</amber>> make = <<green>>'Honda'<</green>>
      <<dim>>-- two cars pass one<</dim>>

  Write a whole test on each side: a column, a sign and a value. With
  make = <<green>>'Mazda'<</green>> <<amber>>OR<</amber>> <<green>>'Honda'<</green>> you would only get the Mazda, because 'Honda'
  alone asks nothing.

# MORE THAN, LESS THAN

  Four more signs compare a column with a value. When an = follows the sign,
  the border itself counts too:

      total_cost > <<blue>>1500<</blue>>   more than <<blue>>1500<</blue>>
      total_cost >= <<blue>>1500<</blue>>  <<blue>>1500<</blue>> or more
      total_cost < <<blue>>1500<</blue>>   less than <<blue>>1500<</blue>>
      total_cost <= <<blue>>1500<</blue>>  <<blue>>1500<</blue>> or less

  Job 10 costs exactly 1500. It passes >= 1500 and <= 1500, and not the
  other two. So "2 or more" is >= 2, and "over 5000" is > 5000.

# RANGES AND LISTS

  <<amber>>BETWEEN<</amber>> keeps everything from one value to another. Both ends count.

      <<amber>>WHERE<</amber>> year <<amber>>BETWEEN<</amber>> <<blue>>2000<</blue>> <<amber>>AND<</amber>> <<blue>>2009<</blue>>

  That is short for year >= <<blue>>2000<</blue>> <<amber>>AND<</amber>> year <= <<blue>>2009<</blue>>. The <<amber>>AND<</amber>> in the middle
  belongs to <<amber>>BETWEEN<</amber>>. A further test needs an <<amber>>AND<</amber>> of its own.

  <<amber>>IN<</amber>> keeps a value that stands in your list. The list has brackets around it
  and a comma between the values. Each text has its own quote marks.

      <<amber>>WHERE<</amber>> specialty
         <<amber>>IN<</amber>> (<<green>>'Brakes'<</green>>, <<green>>'Electrical'<</green>>)

  That is short for specialty = <<green>>'Brakes'<</green>> <<amber>>OR<</amber>> specialty = <<green>>'Electrical'<</green>>.

# SEARCHING IN TEXT

  = compares the whole text. <<amber>>LIKE<</amber>> compares it with a pattern. In a pattern,
  % stands for any piece of text: letters, digits, spaces, or nothing at all.
  The sign _ stands for exactly one character.

      <<amber>>WHERE<</amber>> model <<amber>>LIKE<</amber>> <<green>>'S%'<</green>>

  Such a pattern can ask for many things:

      <<green>>'S%'<</green>>    starts with S
      <<green>>'%RS'<</green>>   ends with RS
      <<green>>'%GT%'<</green>>  has GT somewhere in it
      <<green>>'_a%'<</green>>   a is the second letter

  <<amber>>NOT LIKE<</amber>> is the opposite. It keeps the rows that do not fit the pattern.

  For the letters A to Z, <<amber>>LIKE<</amber>> does not care about capitals, so <<green>>'s%'<</green>> and <<green>>'S%'<</green>> find the
  same rows. = does see the difference. In some other databases <<amber>>LIKE<</amber>> does
  too. People there write <<amber>>LOWER<</amber>>(model), which gives the text in small letters,
  and a pattern in small letters. You may, but here you do not need it.

# NULL: NOTHING IS KNOWN

  Riley Evans gave no phone number, so that field is empty. SQL shows an empty
  field as <<amber>>NULL<</amber>>. It is not a text and not a zero. It means: we do not know.

  Is an unknown number equal to another one? Nobody can say. So a test with
  = NULL is never true and finds nothing. There are two tests of their own:

      <<amber>>WHERE<</amber>> vehicle_id <<amber>>IS NULL<</amber>>
      <<dim>>-- the field is empty<</dim>>

      <<amber>>WHERE<</amber>> vehicle_id <<amber>>IS NOT NULL<</amber>>
      <<dim>>-- something stands in it<</dim>>

  <<amber>>LIKE<</amber>> and <<amber>>NOT LIKE<</amber>> are never true for an empty field either. So
  phone <<amber>>NOT LIKE<</amber>> <<green>>'210%'<</green>> leaves out Riley Evans.

# ONE NUMBER FROM MANY ROWS

  <<amber>>COUNT<</amber>>(*) turns many rows into one number. Four more words do that with a
  column. Its name goes in the brackets:

      <<amber>>SUM<</amber>>(total_cost)  the total
      <<amber>>AVG<</amber>>(total_cost)  the average
      <<amber>>MIN<</amber>>(total_cost)  the smallest value
      <<amber>>MAX<</amber>>(total_cost)  the largest value

  The total is all values added up. The average is the total, shared out
  equally: 10 and 20 have the average 15.

  Words like these are called <<bold>>aggregates<</bold>>. The four above skip empty fields,
  while <<amber>>COUNT<</amber>>(*) counts every row. You can ask for several, with a comma
  between them:

      <<amber>>SELECT<</amber>> <<amber>>MIN<</amber>>(year), <<amber>>AVG<</amber>>(year)
      <<amber>>FROM<</amber>> vehicles;

      MIN(year) | AVG(year)
      ----------+-------------------
      1985      | 2002.1818181818182

# THE TOP FEW

  <<amber>>LIMIT<</amber>> keeps only the first rows of the answer. Sort first, so that the
  rows you want stand at the top:

      <<amber>>SELECT<</amber>> model, year <<amber>>FROM<</amber>> vehicles
      <<amber>>ORDER BY<</amber>> year <<amber>>DESC<</amber>>
      <<amber>>LIMIT<</amber>> <<blue>>2<</blue>>;

      model      | year
      -----------+-----
      GT-R R35   | 2020
      911 GT3 RS | 2019

  The highest values come first with <<amber>>DESC<</amber>>, and <<amber>>LIMIT<</amber>> is the last line. Turn
  the sort around, and you get the two oldest cars.

# CASE: A VALUE THAT DEPENDS ON A TEST

  Sometimes the answer needs a column that no table has, such as a label.
  <<amber>>CASE<</amber>> makes one. It looks at each row and picks a value:

      <<amber>>CASE<</amber>>   a choice starts here
      <<amber>>WHEN<</amber>>   the test
      <<amber>>THEN<</amber>>   the value if it is true
      <<amber>>ELSE<</amber>>   the value for all other rows
      <<amber>>END<</amber>>    the choice is complete
      <<amber>>AS<</amber>>     the name of the new column

  It stands after <<amber>>SELECT<</amber>>, like any other column. So it needs a comma before
  it when another column comes first.

      <<amber>>SELECT<</amber>> model,
             <<amber>>CASE<</amber>> <<amber>>WHEN<</amber>> year < <<blue>>2000<</blue>>
                  <<amber>>THEN<</amber>> <<green>>'classic'<</green>>
                  <<amber>>ELSE<</amber>> <<green>>'modern'<</green>>
             <<amber>>END<</amber>> <<amber>>AS<</amber>> era
      <<amber>>FROM<</amber>> vehicles;

      model            | era
      -----------------+--------
      Skyline R33 GT-R | classic
      GT-R R35         | modern
      Supra MK4        | classic
      ...

  The name after <<amber>>AS<</amber>> is called an <<bold>>alias<</bold>>. You choose it, or the task gives
  it. Without one, the whole <<amber>>CASE<</amber>> would stand at the top of the column.

  A test can also stand there without a <<amber>>CASE<</amber>>. The answer to a test is a value
  too: SQL writes 1 for yes and 0 for no here. <<dim>>(Some other databases, such as
  PostgreSQL, have the values true and false for it.)<</dim>>

      <<amber>>SELECT<</amber>> id,
             total_cost >= <<blue>>1500<</blue>> <<amber>>AS<</amber>> big
      <<amber>>FROM<</amber>> work_orders;

      id | big
      ---+----
      1  | 1
      2  | 0
      3  | 1
      ...

  NEXT TIER: joins. They bring together facts that live in two tables.

---

# EXAMPLE 1

  The most expensive job that is still open: a test, a sort and a limit.

      <<amber>>SELECT<</amber>> id, total_cost
      <<amber>>FROM<</amber>> work_orders
      <<amber>>WHERE<</amber>> status = <<green>>'Open'<</green>>
      <<amber>>ORDER BY<</amber>> total_cost <<amber>>DESC<</amber>>
      <<amber>>LIMIT<</amber>> <<blue>>1<</blue>>;

      id | total_cost
      ---+-----------
      4  | 4500

  <<dim>>WHERE, ORDER BY, LIMIT: they always stand in this order.<</dim>>

# EXAMPLE 2

  Three labels instead of two. SQL reads the tests from the top. The first one
  that is true gives the value, and the rest are skipped.

      <<amber>>SELECT<</amber>> id,
             <<amber>>CASE<</amber>>
                 <<amber>>WHEN<</amber>> total_cost < <<blue>>1000<</blue>> <<amber>>THEN<</amber>> <<green>>'Small'<</green>>
                 <<amber>>WHEN<</amber>> total_cost < <<blue>>3000<</blue>> <<amber>>THEN<</amber>> <<green>>'Mid'<</green>>
                 <<amber>>ELSE<</amber>> <<green>>'Large'<</green>>
             <<amber>>END AS<</amber>> size
      <<amber>>FROM<</amber>> work_orders;

      id | size
      ---+------
      1  | Large
      2  | Small
      3  | Mid
      ...

  <<dim>>Job 2 costs 850. It passes both tests, but the first one decides: Small.<</dim>>

# EXAMPLE 3

  How many cars does the garage know of each make? With what you know now, you
  count one make at a time:

      <<amber>>SELECT COUNT<</amber>>(*) <<amber>>FROM<</amber>> vehicles <<amber>>WHERE<</amber>> make = <<green>>'Toyota'<</green>>;
      <<amber>>SELECT COUNT<</amber>>(*) <<amber>>FROM<</amber>> vehicles <<amber>>WHERE<</amber>> make = <<green>>'Honda'<</green>>;

  <<dim>>The answers are 2 and 1. There are eight makes, so that would take eight<</dim>>
  <<dim>>queries. In the next tier, GROUP BY gives all of them in one answer. See<</dim>>
  <<qid:sql_int_03>><<dim>>.<</dim>>
