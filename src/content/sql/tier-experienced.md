# SQL · TIER 4 CONCEPTS (EXPERIENCED)

  <<dim>>Two ideas carry this tier. A window function gives each row a place among<</dim>>
  <<dim>>the others. A subquery puts one query inside another.<</dim>>

# WINDOW FUNCTIONS

  <<amber>>GROUP BY<</amber>> turns each pile into one line, and the single rows are gone. A
  <<bold>>window function<</bold>> keeps every row. It adds a new column, and to fill it in,
  it may look at the other rows too.

      <<amber>>SELECT<</amber>> model, year,
             <<purple>>RANK<</purple>>() <<amber>>OVER<</amber>> (<<amber>>ORDER BY<</amber>> year <<amber>>DESC<</amber>>) <<amber>>AS<</amber>> place
      <<amber>>FROM<</amber>> vehicles;

      model        | year | place
      -------------+------+------
      GT-R R35     | 2020 | 1
      911 GT3 RS   | 2019 | 2
      458 Speciale | 2014 | 3
      ...

  Take the new line apart:

      <<purple>>RANK<</purple>>()                what to work out: a place (nothing goes in here)
      <<amber>>OVER<</amber>> ( ... )          this is a window; how it works stands inside
      <<amber>>ORDER BY<</amber>> year <<amber>>DESC<</amber>>    who comes first: the highest year
      <<amber>>AS<</amber>> place              the name of the new column

  The <<amber>>ORDER BY<</amber>> in the brackets decides who gets number 1. It does not promise
  to sort the answer. For that, add another <<amber>>ORDER BY<</amber>> at the end of the query.

# RANK, DENSE_RANK, ROW_NUMBER

  The three differ when two rows are equal, which is called a tie. Say four
  jobs cost 40, 30, 30 and 20, and the highest comes first:

      cost | <<purple>>RANK<</purple>> | <<purple>>DENSE_RANK<</purple>> | <<purple>>ROW_NUMBER<</purple>>
      <<dim>>-----+------+------------+-----------<</dim>>
      <<blue>>40<</blue>>   | <<blue>>1<</blue>>    | <<blue>>1<</blue>>          | <<blue>>1<</blue>>
      <<blue>>30<</blue>>   | <<blue>>2<</blue>>    | <<blue>>2<</blue>>          | <<blue>>2<</blue>>
      <<blue>>30<</blue>>   | <<blue>>2<</blue>>    | <<blue>>2<</blue>>          | <<blue>>3<</blue>>
      <<blue>>20<</blue>>   | <<blue>>4<</blue>>    | <<blue>>3<</blue>>          | <<blue>>4<</blue>>

  <<purple>>RANK<</purple>>() gives equal rows the same number and then leaves a gap: no one is
  third. <<purple>>DENSE_RANK<</purple>>() gives them the same number and leaves no gap.
  <<purple>>ROW_NUMBER<</purple>>() counts on, one number for each row. Which of the equal rows
  comes first is then left to chance.

# PARTITION BY

  <<amber>>PARTITION BY<</amber>> in the brackets makes a separate window for each group, so the
  counting starts again at 1 in each one. No row is lost.

      <<amber>>SELECT<</amber>> make, model,
             <<purple>>ROW_NUMBER<</purple>>() <<amber>>OVER<</amber>> (<<amber>>PARTITION BY<</amber>> make <<amber>>ORDER BY<</amber>> year) <<amber>>AS<</amber>> nr
      <<amber>>FROM<</amber>> vehicles;

      make       | model            | nr
      -----------+------------------+---
      Ferrari    | 458 Speciale     | 1
      Honda      | NSX              | 1
      Mazda      | RX-7 FD3S        | 1
      Mitsubishi | Lancer Evo VI    | 1
      Nissan     | Skyline R33 GT-R | 1
      ...

  In a task, "within each" and "for each ... separately" point to it. When both
  are there, <<amber>>PARTITION BY<</amber>> stands before <<amber>>ORDER BY<</amber>>.

# RANKING GROUPS

  A window can also rank the lines that <<amber>>GROUP BY<</amber>> has made. The groups are
  counted or added up first, the window comes after that. So the <<amber>>ORDER BY<</amber>> in
  the brackets may hold an aggregate such as <<amber>>COUNT<</amber>>(*):

      <<amber>>SELECT<</amber>> customer_id, <<amber>>COUNT<</amber>>(*) <<amber>>AS<</amber>> cars,
             <<purple>>RANK<</purple>>() <<amber>>OVER<</amber>> (<<amber>>ORDER BY COUNT<</amber>>(*) <<amber>>DESC<</amber>>) <<amber>>AS<</amber>> place
      <<amber>>FROM<</amber>> vehicles
      <<amber>>GROUP BY<</amber>> customer_id
      <<amber>>ORDER BY<</amber>> place, customer_id;

      customer_id | cars | place
      ------------+------+------
      1           | 2    | 1
      2           | 2    | 1
      3           | 2    | 1
      4           | 1    | 4
      5           | 1    | 4
      ...

  Write the aggregate itself in there. The alias cars is not known yet inside
  the brackets.

# A QUERY INSIDE A QUERY

  A <<amber>>SELECT<</amber>> in brackets, inside another <<amber>>SELECT<</amber>>, is a <<bold>>subquery<</bold>>. SQL works
  out the inner one first and uses its answer in the outer one.

  <<bold>>One value.<</bold>> A subquery that gives one row with one column can stand where
  a value can stand: after = or >, in a <<amber>>WHERE<</amber>> and in a <<amber>>HAVING<</amber>>.

      <<amber>>SELECT<</amber>> model <<amber>>FROM<</amber>> vehicles
      <<amber>>WHERE<</amber>> year = (<<amber>>SELECT MAX<</amber>>(year) <<amber>>FROM<</amber>> vehicles);

      model
      --------
      GT-R R35

  The inner query gives 2020. The outer one then looks for that year. If two
  cars were from 2020, both would be in the answer. With <<amber>>ORDER BY<</amber>> and <<amber>>LIMIT<</amber>> <<blue>>1<</blue>>
  you would lose one of them.

  <<bold>>A whole table.<</bold>> A subquery can also stand after <<amber>>FROM<</amber>>. Its answer is then
  the table that you ask. That is how you take an aggregate of an aggregate,
  because <<amber>>MAX<</amber>>(<<amber>>COUNT<</amber>>(*)) is an error:

      <<amber>>SELECT MAX<</amber>>(cars) <<amber>>FROM<</amber>>
        (<<amber>>SELECT COUNT<</amber>>(*) <<amber>>AS<</amber>> cars <<amber>>FROM<</amber>> vehicles <<amber>>GROUP BY<</amber>> make);

      MAX(cars)
      ---------
      3

  Read it from the inside out. First the cars are counted for each make. Then
  the highest of these counts is taken. The alias cars is needed here: it is
  the name that the outer query asks for. <<dim>>(MySQL, and PostgreSQL before version
  16, want a name for the inner table too: AS counts behind the last bracket.)<</dim>>

  You can combine the two. A query like this last one gives one value, so it
  can stand after a = in brackets of its own.

# EXISTS

  <<amber>>EXISTS<</amber>> puts a yes-or-no question: does the subquery find any row at all?

  The subquery may look at the row that the outer query is working on. SQL
  then asks it anew for each outer row. It is called a <<bold>>correlated subquery<</bold>>.

      <<amber>>SELECT<</amber>> name <<amber>>FROM<</amber>> mechanics
      <<amber>>WHERE EXISTS<</amber>> (
          <<amber>>SELECT<</amber>> <<blue>>1<</blue>> <<amber>>FROM<</amber>> work_orders
          <<amber>>WHERE<</amber>> work_orders.mechanic_id = mechanics.id
            <<amber>>AND<</amber>> work_orders.status = <<green>>'In Progress'<</green>>
      );

      name
      --------------
      Frank Castillo
      Hiro Nakamura

  For each mechanic the inner query looks for a job that is his or hers and in
  progress. mechanics.id is the id of the mechanic whose turn it is. What
  stands after the inner <<amber>>SELECT<</amber>> does not matter, so people write a 1.

  <<amber>>EXISTS<</amber>> is a test like any other. It can stand after <<amber>>WHERE<</amber>>, or after
  <<amber>>WHEN<</amber>> in a <<amber>>CASE<</amber>>.

# COUNTING WITH CASE

  A <<amber>>WHERE<</amber>> can count only some rows, but then a group with no such row is
  missing from the answer. To see it with a 0, let every row in and give it a 1
  or a 0. The sum of these is the count.

      <<amber>>SELECT<</amber>> make,
             <<amber>>SUM<</amber>>(<<amber>>CASE WHEN<</amber>> year < <<blue>>2000<</blue>> <<amber>>THEN<</amber>> <<blue>>1<</blue>> <<amber>>ELSE<</amber>> <<blue>>0<</blue>> <<amber>>END<</amber>>) <<amber>>AS<</amber>> old_cars
      <<amber>>FROM<</amber>> vehicles
      <<amber>>GROUP BY<</amber>> make;

      make       | old_cars
      -----------+---------
      Ferrari    | 0
      Honda      | 1
      Mazda      | 1
      Mitsubishi | 1
      ...

  The Ferrari is from 2014, so it adds 0, and Ferrari still has its line.

# COALESCE

  <<amber>>COALESCE<</amber>>(a, b) gives the first of its values that is not <<amber>>NULL<</amber>>. So b is the
  spare that steps in when a is empty:

      <<amber>>SELECT COALESCE<</amber>>(<<green>>'first'<</green>>, <<green>>'spare'<</green>>) <<amber>>AS<</amber>> x, <<amber>>COALESCE<</amber>>(<<amber>>NULL<</amber>>, <<green>>'spare'<</green>>) <<amber>>AS<</amber>> y;

      x     | y
      ------+------
      first | spare

  In a real query, a is a column that may be empty. Each row then shows its own
  value, or the spare one.

# UNION

  <<amber>>UNION<</amber>> puts two answers under each other. Both must have the same number of
  columns. The names of the columns come from the first <<amber>>SELECT<</amber>>.

      <<amber>>SELECT<</amber>> make <<amber>>AS<</amber>> word <<amber>>FROM<</amber>> vehicles <<amber>>WHERE<</amber>> year > <<blue>>2015<</blue>>
      <<amber>>UNION<</amber>>
      <<amber>>SELECT<</amber>> specialty <<amber>>FROM<</amber>> mechanics <<amber>>WHERE<</amber>> id < <<blue>>4<</blue>>;

      word
      ------------
      Engines
      Nissan
      Porsche
      Transmission

  Two mechanics out of these three know engines, but Engines stands there once.
  <<amber>>UNION<</amber>> leaves out repeats. <<amber>>UNION ALL<</amber>> keeps them.

# LAG AND LEAD

  <<dim>>An extra. No question needs it.<</dim>>

  <<purple>>LAG<</purple>>(x) is the value of x in the row before, in the order of the window.
  <<purple>>LEAD<</purple>>(x) is the value in the row after. The first row has no row before it,
  so it gets <<amber>>NULL<</amber>>.

      <<amber>>SELECT<</amber>> id, total_cost,
             total_cost - <<purple>>LAG<</purple>>(total_cost) <<amber>>OVER<</amber>> (<<amber>>ORDER BY<</amber>> id) <<amber>>AS<</amber>> change
      <<amber>>FROM<</amber>> work_orders;

      id | total_cost | change
      ---+------------+-------
      1  | 3200       | NULL
      2  | 850        | -2350
      3  | 2100       | 1250
      ...

  NEXT TIER: steps with a name, a table joined to itself, running totals, and
  queries that build their own rows.

---

# EXAMPLE 1

  The place of each car within its make, the newest one first.

      <<amber>>SELECT<</amber>> make, year,
             <<purple>>RANK<</purple>>() <<amber>>OVER<</amber>> (
                 <<amber>>PARTITION BY<</amber>> make
                 <<amber>>ORDER BY<</amber>> year <<amber>>DESC<</amber>>
             ) <<amber>>AS<</amber>> newest
      <<amber>>FROM<</amber>> vehicles;

      make       | year | newest
      -----------+------+-------
      Ferrari    | 2014 | 1
      Honda      | 1995 | 1
      Mazda      | 1993 | 1
      Mitsubishi | 1999 | 1
      Nissan     | 2020 | 1
      Nissan     | 2000 | 2
      ...

  <<dim>>Every make has its own number 1.<</dim>>

# EXAMPLE 2

  Jobs that cost more than the average job. The subquery works out the average.

      <<amber>>SELECT<</amber>> id, total_cost
      <<amber>>FROM<</amber>> work_orders
      <<amber>>WHERE<</amber>> total_cost > (<<amber>>SELECT AVG<</amber>>(total_cost) <<amber>>FROM<</amber>> work_orders)
      <<amber>>ORDER BY<</amber>> total_cost;

      id | total_cost
      ---+-----------
      14 | 2400
      6  | 2800
      1  | 3200
      ...

  <<dim>>A plain WHERE total_cost > AVG(total_cost) is an error: a WHERE looks at<</dim>>
  <<dim>>one row and knows no average.<</dim>>

# EXAMPLE 3

  A subquery after FROM. The inner query adds up, the outer one keeps the big
  totals.

      <<amber>>SELECT<</amber>> status, revenue
      <<amber>>FROM<</amber>> (
          <<amber>>SELECT<</amber>> status, <<amber>>SUM<</amber>>(total_cost) <<amber>>AS<</amber>> revenue
          <<amber>>FROM<</amber>> work_orders
          <<amber>>GROUP BY<</amber>> status
      )
      <<amber>>WHERE<</amber>> revenue > <<blue>>10000<</blue>>;

      status    | revenue
      ----------+--------
      Completed | 15700
      Open      | 11150

  <<dim>>In the next tier you give the inner query a name and write it first. Then<</dim>>
  <<dim>>the query reads from top to bottom. See<</dim>> <<qid:sql_mas_02>><<dim>>.<</dim>>
