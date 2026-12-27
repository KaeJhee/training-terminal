# SQL · TIER 5 CONCEPTS (MASTER)

  <<dim>>The last tier. You name your steps, join a table to itself, add up as you<</dim>>
  <<dim>>go, and let a query build its own rows.<</dim>>

# WITH: A STEP WITH A NAME

  A subquery inside a subquery is hard to read. <<amber>>WITH<</amber>> lets you write the inner
  query first and give it a name. From then on you use the name like a table.
  Such a named step is called a <<bold>>common table expression<</bold>>, in short a <<bold>>CTE<</bold>>.

      <<amber>>WITH<</amber>> per_make <<amber>>AS<</amber>> (
          <<amber>>SELECT<</amber>> make, <<amber>>COUNT<</amber>>(*) <<amber>>AS<</amber>> cars
          <<amber>>FROM<</amber>> vehicles
          <<amber>>GROUP BY<</amber>> make
      )
      <<amber>>SELECT<</amber>> make, cars <<amber>>FROM<</amber>> per_make
      <<amber>>WHERE<</amber>> cars > <<blue>>1<</blue>>;

      make   | cars
      -------+-----
      Nissan | 3
      Toyota | 2

      <<amber>>WITH<</amber>>            a named step follows
      per_make <<amber>>AS<</amber>>     its name, which you choose
      ( ... )         the query that fills it
      <<amber>>SELECT<</amber>> ...      the real query, which reads from it

  Give each counted or added-up column a name with <<amber>>AS<</amber>>. The query below asks for
  it by that name. The step exists only in this one query.

# A STEP IN A JOIN

  You can join a step to a table, with <<amber>>JOIN<</amber>> and <<amber>>ON<</amber>> as usual. This step finds the
  newest year among the cars of each owner. The table customers brings the name:

      <<amber>>WITH<</amber>> per_owner <<amber>>AS<</amber>> (
          <<amber>>SELECT<</amber>> customer_id, <<amber>>MAX<</amber>>(year) <<amber>>AS<</amber>> newest
          <<amber>>FROM<</amber>> vehicles
          <<amber>>GROUP BY<</amber>> customer_id
      )
      <<amber>>SELECT<</amber>> customers.name, per_owner.newest
      <<amber>>FROM<</amber>> customers
      <<amber>>JOIN<</amber>> per_owner <<amber>>ON<</amber>> per_owner.customer_id = customers.id
      <<amber>>WHERE<</amber>> per_owner.newest > <<blue>>2010<</blue>>;

      name              | newest
      ------------------+-------
      Kristopher Gallow | 2020
      Alice Chen        | 2019
      Marcus Okafor     | 2014

  The step has a column customer_id, so <<amber>>ON<</amber>> can use it. The dot works as with
  any table: per_owner.newest is the column newest of the step.

# TWO STEPS, SIDE BY SIDE

  A query can have several steps. <<amber>>WITH<</amber>> stands only once, and a comma goes
  between the steps. The second step may read from the first.

      <<amber>>WITH<</amber>> owned <<amber>>AS<</amber>> (
          <<amber>>SELECT<</amber>> customer_id, <<amber>>COUNT<</amber>>(*) <<amber>>AS<</amber>> cars
          <<amber>>FROM<</amber>> vehicles
          <<amber>>GROUP BY<</amber>> customer_id
      ),
      average <<amber>>AS<</amber>> (
          <<amber>>SELECT AVG<</amber>>(cars) <<amber>>AS<</amber>> avg_cars <<amber>>FROM<</amber>> owned
      )
      <<amber>>SELECT<</amber>> owned.customer_id, owned.cars, average.avg_cars
      <<amber>>FROM<</amber>> owned, average;

      customer_id | cars | avg_cars
      ------------+------+---------
      1           | 2    | 1.375
      2           | 2    | 1.375
      3           | 2    | 1.375
      ...

  Look at the last line. Two tables after <<amber>>FROM<</amber>>, with only a comma between them,
  put every row of the first next to every row of the second. The step average
  has a single row, so its one value stands next to each customer.

  A step and a column may have the same name. Then the dot helps: <<bold>>x.x<</bold>> is the
  column x of the step x.

# CALCULATING WITH COLUMNS

  SQL calculates with + and -, with * for times and / for divided by. A column
  can stand on either side.

      <<amber>>SELECT<</amber>> <<blue>>7<</blue>> / <<blue>>2<</blue>>, <<blue>>7.0<</blue>> / <<blue>>2<</blue>>, <<blue>>7<</blue>> * <<blue>>100.0<</blue>> / <<blue>>28<</blue>>;

      7 / 2 | 7.0 / 2 | 7 * 100.0 / 28
      ------+---------+---------------
      3     | 3.5     | 25

  Between two whole numbers, / throws away what comes after the point. One
  number with a point, such as 7.0 or 100.0, is enough to keep it. The last one is
  how you get a percentage: the part, times 100.0, divided by the whole.
  <<dim>>(Some databases, such as MySQL, keep what comes after the point.)<</dim>>

# ONE TABLE TWICE

  To compare the rows of a table with each other, join it to itself. This is a
  <<bold>>self-join<</bold>>. The two copies need different names, so each one gets a table
  alias, the short name after the table's name:

      <<amber>>FROM<</amber>> vehicles a <<amber>>JOIN<</amber>> vehicles b

  From here on, a.id is the id in the first copy and b.id the id in the second.

      <<amber>>SELECT<</amber>> a.model <<amber>>AS<</amber>> car_a, b.model <<amber>>AS<</amber>> car_b
      <<amber>>FROM<</amber>> vehicles a
      <<amber>>JOIN<</amber>> vehicles b <<amber>>ON<</amber>> a.customer_id = b.customer_id <<amber>>AND<</amber>> a.id < b.id;

      car_a            | car_b
      -----------------+-------------
      Skyline R33 GT-R | GT-R R35
      Supra MK4        | 911 GT3 RS
      NSX              | 458 Speciale

  These are the cars that share an owner. Without <<bold>>a.id < b.id<</bold>>, each car would
  also be paired with itself, and each pair would come twice, once in each
  order. With it, a pair counts only when the smaller id comes first.

# A SUBQUERY FOR EACH ROW

  <<amber>>EXISTS<</amber>> showed you a subquery that looks at the current outer row. Such a
  correlated subquery can also give a value. Put it in brackets after <<amber>>SELECT<</amber>>,
  and it fills a column of its own:

      <<amber>>SELECT<</amber>> model,
             (<<amber>>SELECT COUNT<</amber>>(*) <<amber>>FROM<</amber>> work_orders
              <<amber>>WHERE<</amber>> vehicle_id = vehicles.id) <<amber>>AS<</amber>> jobs
      <<amber>>FROM<</amber>> vehicles;

      model            | jobs
      -----------------+-----
      Skyline R33 GT-R | 2
      GT-R R35         | 1
      Supra MK4        | 2
      ...

  vehicles.id is the id of the car whose turn it is. For each car, SQL counts the
  jobs that point at it. The subquery must give one value. When it finds no job,
  that value is 0, so you need no <<amber>>LEFT JOIN<</amber>> here.

# RUNNING TOTALS

  Aggregates work as window functions too. With an <<amber>>ORDER BY<</amber>> in the brackets,
  each row gets the count, or the sum, of all rows up to and including itself.
  Rows with the same value in that column come in together, so order by one
  without repeats, such as id.

      <<amber>>SELECT<</amber>> id, make,
             <<amber>>COUNT<</amber>>(*) <<amber>>OVER<</amber>> (<<amber>>ORDER BY<</amber>> id) <<amber>>AS<</amber>> cars_so_far
      <<amber>>FROM<</amber>> vehicles;

      id | make   | cars_so_far
      ---+--------+------------
      1  | Nissan | 1
      2  | Nissan | 2
      3  | Toyota | 3
      ...

  With <<amber>>SUM<</amber>>(x) in place of <<amber>>COUNT<</amber>>(*), the values of x add up row by row. That is
  called a running total.

  Rows that are equal in the <<amber>>ORDER BY<</amber>> column are taken together. With
  <<amber>>ORDER BY<</amber>> make, all three Nissans would show the same number. An id is
  different in every row, so there the total grows one row at a time.

# ONE NUMBER ABOUT ALL ROWS

  Leave the brackets after <<amber>>OVER<</amber>> empty, and the window is the whole table. Every
  row then sees the same grand total, average or maximum, and no row is lost.

      <<amber>>SELECT<</amber>> model, year,
             <<amber>>MAX<</amber>>(year) <<amber>>OVER<</amber>> () - year <<amber>>AS<</amber>> years_behind
      <<amber>>FROM<</amber>> vehicles;

      model            | year | years_behind
      -----------------+------+-------------
      Skyline R33 GT-R | 1996 | 24
      GT-R R35         | 2020 | 0
      Supra MK4        | 1998 | 22
      ...

  <<amber>>MAX<</amber>>(year) <<amber>>OVER<</amber>> () is 2020 on every row. You can calculate with it as with
  any other value.

# NTILE

  <<purple>>NTILE<</purple>>(n) cuts the sorted rows into n groups of about the same size. The
  <<amber>>ORDER BY<</amber>> in the brackets does the sorting. Each row gets the number of its
  group.

      <<amber>>SELECT<</amber>> model, <<purple>>NTILE<</purple>>(<<blue>>3<</blue>>) <<amber>>OVER<</amber>> (<<amber>>ORDER BY<</amber>> year) <<amber>>AS<</amber>> third
      <<amber>>FROM<</amber>> vehicles;

      model            | third
      -----------------+------
      AE86 Trueno      | 1
      RX-7 FD3S        | 1
      NSX              | 1
      Skyline R33 GT-R | 1
      Supra MK4        | 2
      Lancer Evo VI    | 2
      Silvia S15       | 2
      Impreza STI      | 2
      458 Speciale     | 3
      911 GT3 RS       | 3
      GT-R R35         | 3

  Eleven cars do not split evenly into three. The first groups get one more: 4,
  4 and 3. Group 1 holds the oldest cars, because the oldest come first.

# ROWS INTO COLUMNS

  <<amber>>GROUP BY<</amber>> puts each group on a line of its own. Sometimes you want them next
  to each other, in one line. You know the piece for that: <<amber>>SUM<</amber>>(<<amber>>CASE<</amber>> ...) counts
  the rows that pass a test. Write one for each column, and leave out <<amber>>GROUP BY<</amber>>.

      <<amber>>SELECT SUM<</amber>>(<<amber>>CASE WHEN<</amber>> specialty = <<green>>'Engines'<</green>> <<amber>>THEN<</amber>> <<blue>>1<</blue>> <<amber>>ELSE<</amber>> <<blue>>0<</blue>> <<amber>>END<</amber>>) <<amber>>AS<</amber>> engines,
             <<amber>>SUM<</amber>>(<<amber>>CASE WHEN<</amber>> specialty = <<green>>'Brakes'<</green>> <<amber>>THEN<</amber>> <<blue>>1<</blue>> <<amber>>ELSE<</amber>> <<blue>>0<</blue>> <<amber>>END<</amber>>) <<amber>>AS<</amber>> brakes
      <<amber>>FROM<</amber>> mechanics;

      engines | brakes
      --------+-------
      2       | 1

  Turning rows into columns like this is called a <<bold>>pivot<</bold>>.

# WITH RECURSIVE

  A step can also read from itself. It starts with one row and makes the next
  row from the last one, again and again. You write <<purple>>WITH RECURSIVE<</purple>>, a first
  query, <<amber>>UNION ALL<</amber>>, and a second query that reads from the step:

      <<purple>>WITH RECURSIVE<</purple>> evens(n) <<amber>>AS<</amber>> (
          <<amber>>SELECT<</amber>> <<blue>>2<</blue>>
          <<amber>>UNION ALL<</amber>>
          <<amber>>SELECT<</amber>> n + <<blue>>2<</blue>> <<amber>>FROM<</amber>> evens <<amber>>WHERE<</amber>> n < <<blue>>8<</blue>>
      )
      <<amber>>SELECT<</amber>> n <<amber>>FROM<</amber>> evens;

      n
      -
      2
      4
      6
      8

  The name in the brackets, here n, names the column of the step.

      round | n so far | is n < <<blue>>8<</blue>>? | new row
      <<dim>>------+----------+-----------+--------<</dim>>
      start |          |           | <<blue>>2<</blue>>
      <<blue>>1<</blue>>     | <<blue>>2<</blue>>        | yes       | <<blue>>4<</blue>>
      <<blue>>2<</blue>>     | <<blue>>4<</blue>>        | yes       | <<blue>>6<</blue>>
      <<blue>>3<</blue>>     | <<blue>>6<</blue>>        | yes       | <<blue>>8<</blue>>
      <<blue>>4<</blue>>     | <<blue>>8<</blue>>        | no        | none, stop

  The test in the second query ends it. <<bold>>Never leave it out:<</bold>> without it the
  query makes new rows until something stops it. Look at the border too. The
  test is on the old value, so 6 passes and still makes an 8.

  <<dim>>You have now seen all that the ten Master questions need. The examples add<</dim>>
  <<dim>>some extras: JSON, changing rows, and strict tables. Type<</dim>> <<bold>>examples<</bold>><<dim>>, then<</dim>> <<bold>>next<</bold>><<dim>>.<</dim>>

  There is no next tier. You can now read and write the queries that people use
  to study data every day. After this comes speed: how a database finds rows
  fast. That is another subject.

---

# EXAMPLE 1

  Two steps and a percentage: how much of the income comes from each status?

      <<amber>>WITH<</amber>> per_status <<amber>>AS<</amber>> (
          <<amber>>SELECT<</amber>> status, <<amber>>SUM<</amber>>(total_cost) <<amber>>AS<</amber>> total
          <<amber>>FROM<</amber>> work_orders
          <<amber>>GROUP BY<</amber>> status
      ),
      grand <<amber>>AS<</amber>> (
          <<amber>>SELECT SUM<</amber>>(total) <<amber>>AS<</amber>> grand_total <<amber>>FROM<</amber>> per_status
      )
      <<amber>>SELECT<</amber>> status, <<amber>>ROUND<</amber>>(total * <<blue>>100.0<</blue>> / grand_total, <<blue>>1<</blue>>) <<amber>>AS<</amber>> pct
      <<amber>>FROM<</amber>> per_status, grand;

      status      | pct
      ------------+-----
      Completed   | 47.2
      In Progress | 19.2
      Open        | 33.5

  <<dim>>The second step reads from the first. Its single row stands next to each<</dim>>
  <<dim>>status, so every row can be divided by it.<</dim>>

# EXAMPLE 2

  Which mechanics have worked on the same car? A self-join of work_orders.

      <<amber>>SELECT<</amber>> a.vehicle_id, a.mechanic_id <<amber>>AS<</amber>> first, b.mechanic_id <<amber>>AS<</amber>> second
      <<amber>>FROM<</amber>> work_orders a
      <<amber>>JOIN<</amber>> work_orders b
        <<amber>>ON<</amber>> a.vehicle_id = b.vehicle_id <<amber>>AND<</amber>> a.id < b.id;

      vehicle_id | first | second
      -----------+-------+-------
      1          | 1     | 4
      3          | 1     | 2
      5          | 5     | 1
      6          | 1     | 6

  <<dim>>a and b are two copies of the same table. Each pair of jobs comes once.<</dim>>

# EXAMPLE 3

  A named step with two windows on top: the income of each status, its place,
  and how far it is from the average.

      <<amber>>WITH<</amber>> income <<amber>>AS<</amber>> (
          <<amber>>SELECT<</amber>> status, <<amber>>SUM<</amber>>(total_cost) <<amber>>AS<</amber>> total
          <<amber>>FROM<</amber>> work_orders
          <<amber>>GROUP BY<</amber>> status
      )
      <<amber>>SELECT<</amber>> status, total,
             <<purple>>RANK<</purple>>() <<amber>>OVER<</amber>> (<<amber>>ORDER BY<</amber>> total <<amber>>DESC<</amber>>) <<amber>>AS<</amber>> place,
             <<amber>>ROUND<</amber>>(total - <<amber>>AVG<</amber>>(total) <<amber>>OVER<</amber>> (), <<blue>>1<</blue>>) <<amber>>AS<</amber>> from_average
      <<amber>>FROM<</amber>> income;

      status      | total | place | from_average
      ------------+-------+-------+-------------
      Completed   | 15700 | 1     | 4616.7
      Open        | 11150 | 2     | 66.7
      In Progress | 6400  | 3     | -4683.3

  <<dim>>If you can read this query line by line, you can read most queries that<</dim>>
  <<dim>>people write at work.<</dim>>

# EXAMPLE 4

  An extra: JSON, a way to write lists and labelled values as text. SQLite can
  build it and read it. <<amber>>json_group_array<</amber>>(x) is an aggregate that puts the values
  of a group into one list:

      <<amber>>SELECT<</amber>> make, <<amber>>json_group_array<</amber>>(model) <<amber>>AS<</amber>> models
      <<amber>>FROM<</amber>> vehicles
      <<amber>>GROUP BY<</amber>> make;

      make    | models
      --------+-----------------
      Ferrari | ["458 Speciale"]
      Honda   | ["NSX"]
      Mazda   | ["RX-7 FD3S"]
      ...

  To read a value, give its path. $ is the whole text, .trims a label, and [1]
  the second place, because places are counted from 0. <<bold>>-><</bold>> gives JSON back, so
  a text keeps its quote marks. <<bold>>->><</bold>> and <<amber>>json_extract<</amber>> give a plain value.

      <<amber>>SELECT<</amber>> <<green>>'{"trims": ["base", "Type R"]}'<</green>> ->  <<green>>'$.trims[1]'<</green>> <<amber>>AS<</amber>> as_json,
             <<green>>'{"trims": ["base", "Type R"]}'<</green>> ->> <<green>>'$.trims[1]'<</green>> <<amber>>AS<</amber>> as_text,
             <<amber>>json_extract<</amber>>(<<green>>'{"hp": 276}'<</green>>, <<green>>'$.hp'<</green>>) + <<blue>>1<</blue>> <<amber>>AS<</amber>> hp_plus;

      as_json  | as_text | hp_plus
      ---------+---------+--------
      "Type R" | Type R  | 277

# EXAMPLE 5

  An extra: one JSON list of jobs for each mechanic, straight from a join.

      <<amber>>SELECT<</amber>> m.name,
             <<amber>>json_group_array<</amber>>(
                 <<amber>>json_object<</amber>>(<<green>>'id'<</green>>, w.id, <<green>>'cost'<</green>>, w.total_cost)
             ) <<amber>>AS<</amber>> jobs
      <<amber>>FROM<</amber>> mechanics m
      <<amber>>JOIN<</amber>> work_orders w <<amber>>ON<</amber>> w.mechanic_id = m.id
      <<amber>>WHERE<</amber>> w.status = <<green>>'In Progress'<</green>>
      <<amber>>GROUP BY<</amber>> m.id;

      name           | jobs
      ---------------+--------------------------
      Frank Castillo | [{"id":11,"cost":5200.0}]
      Hiro Nakamura  | [{"id":5,"cost":1200.0}]

  <<dim>>json_object makes labelled values out of one row. json_group_array collects<</dim>>
  <<dim>>them for the group.<</dim>>

# EXAMPLE 6

  An extra: change rows and see the result at once.

      <<amber>>UPDATE<</amber>> work_orders
      <<amber>>SET<</amber>> total_cost = <<amber>>ROUND<</amber>>(total_cost * <<blue>>1.08<</blue>>, <<blue>>2<</blue>>)
      <<amber>>WHERE<</amber>> status = <<green>>'In Progress'<</green>>
      <<amber>>RETURNING<</amber>> id, total_cost <<amber>>AS<</amber>> with_markup;

      id | with_markup
      ---+------------
      5  | 1296
      11 | 5616

  <<dim>>RETURNING shows the values after the change, not before.<</dim>>

# EXAMPLE 7

  An extra: delete rows and see which ones went. <<amber>>DELETE<</amber>>, <<amber>>UPDATE<</amber>> and <<amber>>INSERT<</amber>>
  change a table, and <<amber>>RETURNING<</amber>> shows the rows they have touched.

      <<amber>>DELETE FROM<</amber>> work_orders
      <<amber>>WHERE<</amber>> status = <<green>>'Open'<</green>> <<amber>>AND<</amber>> total_cost < <<blue>>2000<</blue>>
      <<amber>>RETURNING<</amber>> id, vehicle_id, total_cost;

      id | vehicle_id | total_cost
      ---+------------+-----------
      8  | 8          | 1650
      13 | 3          | 1800

# EXAMPLE 8

  An extra: the <<bold>>upsert<</bold>>. It adds a row, or changes the row that is already
  there. Below, make is the <<amber>>PRIMARY KEY<</amber>>: no two rows may have the same one.
  <<amber>>ON CONFLICT<</amber>> says what to do when that would happen. excluded.n is the value
  you tried to add.

      <<amber>>CREATE TABLE<</amber>> make_counts (make <<teal>>TEXT<</teal>> <<amber>>PRIMARY KEY<</amber>>, n <<teal>>INTEGER<</teal>> <<amber>>NOT NULL<</amber>>);
      <<amber>>INSERT INTO<</amber>> make_counts <<amber>>SELECT<</amber>> make, <<amber>>COUNT<</amber>>(*) <<amber>>FROM<</amber>> vehicles <<amber>>GROUP BY<</amber>> make;
      <<amber>>INSERT INTO<</amber>> make_counts (make, n) <<amber>>VALUES<</amber>> (<<green>>'Nissan'<</green>>, <<blue>>1<</blue>>), (<<green>>'Lotus'<</green>>, <<blue>>1<</blue>>)
      <<amber>>ON CONFLICT<</amber>>(make) <<amber>>DO UPDATE SET<</amber>> n = n + excluded.n
      <<amber>>RETURNING<</amber>> make, n;

  Nissan was there with 3 and now has 4. Lotus is new and has 1. Run the whole
  block at once in <<bold>>scratch sql<</bold>>: every run starts with a fresh copy of the
  garage, so you cannot break anything.

# EXAMPLE 9

  An extra: strict tables. SQLite stores what you give it, even the text
  'cheap' in a column for prices. <<amber>>STRICT<</amber>> at the end of <<amber>>CREATE TABLE<</amber>> makes that
  an error. A <<bold>>generated column<</bold>> is worked out from other columns of its row, so
  it always fits them.

      <<amber>>CREATE TABLE<</amber>> parts (
          sku   <<teal>>TEXT<</teal>> <<amber>>PRIMARY KEY<</amber>>,
          price <<teal>>REAL<</teal>> <<amber>>NOT NULL<</amber>>,
          qty   <<teal>>INTEGER<</teal>> <<amber>>NOT NULL<</amber>>,
          value <<teal>>REAL<</teal>> <<amber>>GENERATED ALWAYS AS<</amber>> (price * qty) <<amber>>VIRTUAL<</amber>>
      ) <<amber>>STRICT<</amber>>;
      <<amber>>INSERT INTO<</amber>> parts (sku, price, qty)
      <<amber>>VALUES<</amber>> (<<green>>'BRK-PAD'<</green>>, <<blue>>45.5<</blue>>, <<blue>>4<</blue>>), (<<green>>'OIL-5W30'<</green>>, <<blue>>8.25<</blue>>, <<blue>>12<</blue>>);
      <<amber>>SELECT<</amber>> sku, value <<amber>>FROM<</amber>> parts;

  The values are 182 and 99. Try to add a part with the price 'cheap', and
  SQLite stops with <<red>>cannot store TEXT value in REAL column parts.price<</red>>.
