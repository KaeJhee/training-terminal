# SQL · TIER 3 CONCEPTS (INTERMEDIATE)

  <<dim>>Two big moves in this tier. You put two tables side by side, and you sort<</dim>>
  <<dim>>rows into groups and get one line for each group.<</dim>>

# HOW TABLES POINT AT EACH OTHER

  The garage keeps customers in one table and their cars in another. How does
  it know whose car is whose? Look at one row of each:

      customers              vehicles
      id | name              id | customer_id | model
      <<dim>>---+-----------        ---+-------------+----------<</dim>>
      <<blue>>2<</blue>>  | Alice Chen        <<blue>>3<</blue>>  | <<blue>>2<</blue>>           | Supra MK4

  Every row has a number of its own, its <<bold>>id<</bold>>. The car also has a customer_id.
  It holds the id of the owner. Here it says 2, and customer 2 is Alice Chen.
  A column that holds the id of a row in another table is called a
  <<bold>>foreign key<</bold>>. The garage has three of them:

      vehicles.customer_id       points to  customers.id
      work_orders.vehicle_id     points to  vehicles.id
      work_orders.mechanic_id    points to  mechanics.id

  Read the dot like this: <<bold>>vehicles.customer_id<</bold>> is the column customer_id of
  the table vehicles. You need the table's name in front as soon as two tables
  in one query have a column of the same name. Both have an id, for example.

# JOIN

  <<amber>>JOIN<</amber>> puts the rows of two tables side by side. After <<amber>>ON<</amber>> you say which
  rows belong together: those where the foreign key and the id are equal.

      <<amber>>SELECT<</amber>> vehicles.model, work_orders.status
      <<amber>>FROM<</amber>> vehicles
      <<amber>>JOIN<</amber>> work_orders <<amber>>ON<</amber>> vehicles.id = work_orders.vehicle_id;

      model            | status
      -----------------+----------
      Skyline R33 GT-R | Open
      GT-R R35         | Completed
      Supra MK4        | Completed
      ...

  SQL pairs each car with each of its jobs. A car with two jobs stands there
  twice. A row that finds no partner is left out.

# JOINING THREE TABLES

  A query can have more than one <<amber>>JOIN<</amber>>. Each one adds one more table to what
  you have so far, with an <<amber>>ON<</amber>> of its own.

      <<amber>>SELECT<</amber>> mechanics.name, vehicles.model
      <<amber>>FROM<</amber>> work_orders
      <<amber>>JOIN<</amber>> mechanics <<amber>>ON<</amber>> work_orders.mechanic_id = mechanics.id
      <<amber>>JOIN<</amber>> vehicles  <<amber>>ON<</amber>> work_orders.vehicle_id = vehicles.id;

      name       | model
      -----------+-----------------
      Dave Kim   | Skyline R33 GT-R
      Grace Park | GT-R R35
      Dave Kim   | Supra MK4
      ...

  Follow the arrows in the list above. A mechanic and a car do not point at
  each other. The job points at both, so the way goes through work_orders.

  Long names get tiring. You may write a short name after the name of a table
  and use it in the rest of the query. It is called a <<bold>>table alias<</bold>>:

      <<amber>>SELECT<</amber>> w.id, v.model
      <<amber>>FROM<</amber>> work_orders w
      <<amber>>JOIN<</amber>> vehicles v <<amber>>ON<</amber>> w.vehicle_id = v.id;

      id | model
      ---+-----------------
      1  | Skyline R33 GT-R
      2  | GT-R R35
      ...

# GROUP BY

  <<amber>>GROUP BY<</amber>> sorts the rows into piles, one pile for each different value. Then
  it gives you one line for each pile. A word like <<amber>>COUNT<</amber>>(*) or <<amber>>SUM<</amber>>(...) now
  works on one pile at a time.

      <<amber>>SELECT<</amber>> make, <<amber>>COUNT<</amber>>(*) <<amber>>FROM<</amber>> vehicles
      <<amber>>GROUP BY<</amber>> make;

      make       | COUNT(*)
      -----------+---------
      Ferrari    | 1
      Honda      | 1
      Mazda      | 1
      Mitsubishi | 1
      ...

  In a task, look for the words "for each", "per" and "grouped by". What comes
  after them goes into <<amber>>GROUP BY<</amber>>.

  Only two kinds of columns make sense after <<amber>>SELECT<</amber>> now: the one you group
  by, and aggregates such as <<amber>>COUNT<</amber>>(*). The model of a pile with three
  different cars has no single answer.

  One more case is safe. When you group by customers.id, you may also show
  customers.name, because one id has only one name. Grouping by the id is the
  careful way: two customers could have the same name.

  You can join first and group afterwards. The <<amber>>GROUP BY<</amber>> line comes after the
  joins, and the piles are then made of joined rows.

# LEFT JOIN AND ZEROS

  Riley Evans has no car. A plain <<amber>>JOIN<</amber>> leaves out rows without a partner, so
  Riley would be missing. <<amber>>LEFT JOIN<</amber>> keeps every row of the left table, the one
  after <<amber>>FROM<</amber>>. Where no partner is found, the columns of the other table are
  filled with <<amber>>NULL<</amber>>.

      <<amber>>SELECT<</amber>> customers.name, vehicles.model
      <<amber>>FROM<</amber>> customers
      <<amber>>LEFT JOIN<</amber>> vehicles <<amber>>ON<</amber>> vehicles.customer_id = customers.id
      <<amber>>WHERE<</amber>> customers.id >= <<blue>>8<</blue>>;

      name        | model
      ------------+------------
      Tom Bianchi | AE86 Trueno
      Riley Evans | NULL
      Pat Zhao    | NULL

  This matters when you count. Riley has one line here, with an empty model:

      <<amber>>COUNT<</amber>>(*)                 counts lines, so Riley gets <<blue>>1<</blue>>
      <<amber>>COUNT<</amber>>(vehicles.model)    skips <<amber>>NULL<</amber>>, so Riley gets <<blue>>0<</blue>>

  So a join that must be able to count 0 needs two things: <<amber>>LEFT JOIN<</amber>>, and
  <<amber>>COUNT<</amber>> with a column of the joined table in its brackets. Take its id. An id
  is never empty in a real row, so no row is missed.

# WHERE OR HAVING

  Both keep some things and drop others. They work at different moments.
  <<amber>>WHERE<</amber>> looks at single rows, before the piles are made. <<amber>>HAVING<</amber>> looks at
  whole piles, after they are counted or added up.

      <<amber>>WHERE<</amber>> status = <<green>>'Open'<</green>>      <<dim>>-- keeps only open jobs, then groups<</dim>>
      <<amber>>HAVING COUNT<</amber>>(*) >= <<blue>>3<</blue>>       <<dim>>-- groups first, keeps piles of 3 or more<</dim>>

  <<amber>>WHERE<</amber>> stands before <<amber>>GROUP BY<</amber>>, <<amber>>HAVING<</amber>> stands after it. This one asks for
  makes with more than one car:

      <<amber>>SELECT<</amber>> make, <<amber>>COUNT<</amber>>(*) <<amber>>FROM<</amber>> vehicles
      <<amber>>GROUP BY<</amber>> make
      <<amber>>HAVING COUNT<</amber>>(*) > <<blue>>1<</blue>>;

      make   | COUNT(*)
      -------+---------
      Nissan | 3
      Toyota | 2

  <<amber>>COUNT<</amber>>(*) in a <<amber>>WHERE<</amber>> is an error, since nothing is counted yet. A test on a
  single row, such as status, belongs in <<amber>>WHERE<</amber>>. In <<amber>>HAVING<</amber>>, SQLite would
  look at one row of the pile and judge the whole pile by it. The query runs,
  and the numbers are wrong.

# ROUNDING AND SORTING RESULTS

  <<amber>>ROUND<</amber>>(x, n) keeps n digits after the point. x can be a whole aggregate, with
  its own brackets inside:

      <<amber>>SELECT ROUND<</amber>>(<<amber>>AVG<</amber>>(year), <<blue>>1<</blue>>) <<amber>>FROM<</amber>> vehicles;

      ROUND(AVG(year), 1)
      -------------------
      2002.2

  Without <<amber>>ROUND<</amber>> this answer has many more digits after the point.

  You can also sort by something you have worked out. Write it again after
  <<amber>>ORDER BY<</amber>>, or use its alias:

      <<amber>>SELECT<</amber>> mechanic_id, <<amber>>MAX<</amber>>(total_cost) <<amber>>AS<</amber>> top_job
      <<amber>>FROM<</amber>> work_orders
      <<amber>>GROUP BY<</amber>> mechanic_id
      <<amber>>ORDER BY<</amber>> top_job <<amber>>DESC<</amber>>;

      mechanic_id | top_job
      ------------+--------
      3           | 5200
      2           | 3400
      1           | 3200
      ...

  <<amber>>ORDER BY MAX<</amber>>(total_cost) <<amber>>DESC<</amber>> sorts in the same way. The whole order is now:
  <<amber>>SELECT<</amber>>, <<amber>>FROM<</amber>>, <<amber>>JOIN<</amber>>, <<amber>>WHERE<</amber>>, <<amber>>GROUP BY<</amber>>, <<amber>>HAVING<</amber>>, <<amber>>ORDER BY<</amber>>, <<amber>>LIMIT<</amber>>.

# A FILTER FOR ONE AGGREGATE

  <<dim>>An extra. No question needs it, but it is handy.<</dim>>

  A <<amber>>WHERE<</amber>> drops rows for every column of the answer. <<amber>>FILTER<</amber>> drops them for
  one aggregate only, and leaves the others alone:

      <<amber>>SELECT<</amber>> mechanic_id,
             <<amber>>COUNT<</amber>>(*) <<amber>>AS<</amber>> jobs,
             <<amber>>COUNT<</amber>>(*) <<amber>>FILTER<</amber>> (<<amber>>WHERE<</amber>> status = <<green>>'Open'<</green>>) <<amber>>AS<</amber>> open_jobs
      <<amber>>FROM<</amber>> work_orders
      <<amber>>GROUP BY<</amber>> mechanic_id;

      mechanic_id | jobs | open_jobs
      ------------+------+----------
      1           | 5    | 1
      2           | 2    | 1
      3           | 2    | 1
      4           | 3    | 0
      ...

  NEXT TIER: window functions. They count and rank like <<amber>>GROUP BY<</amber>>, but every
  row stays in the answer.

---

# EXAMPLE 1

  The average year of the cars of each make, with one digit after the point.

      <<amber>>SELECT<</amber>> make, <<amber>>ROUND<</amber>>(<<amber>>AVG<</amber>>(year), <<blue>>1<</blue>>) <<amber>>AS<</amber>> avg_year
      <<amber>>FROM<</amber>> vehicles
      <<amber>>GROUP BY<</amber>> make
      <<amber>>ORDER BY<</amber>> avg_year <<amber>>DESC<</amber>>;

      make    | avg_year
      --------+---------
      Porsche | 2019
      Ferrari | 2014
      Nissan  | 2005.3
      Subaru  | 2005
      ...

  <<dim>>ROUND keeps the answer readable, and AS gives the new column a short name.<</dim>>

# EXAMPLE 2

  Finished jobs for each mechanic, zeros included. The test on the status is part
  of <<amber>>ON<</amber>>: it says which jobs may be a partner at all.

      <<amber>>SELECT<</amber>> mechanics.name, <<amber>>COUNT<</amber>>(work_orders.id) <<amber>>AS<</amber>> finished
      <<amber>>FROM<</amber>> mechanics
      <<amber>>LEFT JOIN<</amber>> work_orders <<amber>>ON<</amber>> work_orders.mechanic_id = mechanics.id
                           <<amber>>AND<</amber>> work_orders.status = <<green>>'Completed'<</green>>
      <<amber>>GROUP BY<</amber>> mechanics.id;

      name           | finished
      ---------------+---------
      Dave Kim       | 4
      Emily Ross     | 1
      Frank Castillo | 0
      Grace Park     | 3
      Hiro Nakamura  | 0
      Isabella Cruz  | 1

  <<dim>>In a WHERE, the same test would drop the lines that LEFT JOIN has filled<</dim>>
  <<dim>>with NULL, and the two zeros would be gone.<</dim>>

# EXAMPLE 3

  What each make brings in, but only for makes with two jobs or more. Most of
  this tier is in here.

      <<amber>>SELECT<</amber>> vehicles.make, <<amber>>SUM<</amber>>(work_orders.total_cost) <<amber>>AS<</amber>> income
      <<amber>>FROM<</amber>> vehicles
      <<amber>>JOIN<</amber>> work_orders <<amber>>ON<</amber>> work_orders.vehicle_id = vehicles.id
      <<amber>>GROUP BY<</amber>> vehicles.make
      <<amber>>HAVING COUNT<</amber>>(work_orders.id) >= <<blue>>2<</blue>>
      <<amber>>ORDER BY<</amber>> income <<amber>>DESC<</amber>>;

      make       | income
      -----------+-------
      Nissan     | 6350
      Toyota     | 4800
      Mitsubishi | 3900
      ...

  <<dim>>In the next tier you add a column with the place of each make: 1, 2, 3.<</dim>>
  <<dim>>GROUP BY cannot do that alone. A window function can.<</dim>>
