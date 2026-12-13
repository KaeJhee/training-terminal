# SQL · TIER 5 CONCEPTS (MASTER)

  <<dim>>Last tier. The patterns here are how analysts and DEs actually compose<</dim>>
  <<dim>>hard queries: name your steps, reuse them, recurse when the data has<</dim>>
  <<dim>>structure.<</dim>>

# COMMON TABLE EXPRESSIONS

  A CTE is a named subquery you write at the top with <<amber>>WITH<</amber>>. The body
  references the name like a real table. Two reasons to prefer them over
  nested subqueries: they read top-down, and you can chain them.

      <<amber>>WITH<</amber>> owned <<amber>>AS<</amber>> (
          <<amber>>SELECT<</amber>> customer_id, <<amber>>COUNT<</amber>>(*) <<amber>>AS<</amber>> cars
          <<amber>>FROM<</amber>> vehicles <<amber>>GROUP BY<</amber>> customer_id
      ),
      avg_owned <<amber>>AS<</amber>> (
          <<amber>>SELECT<</amber>> <<amber>>AVG<</amber>>(cars) <<amber>>AS<</amber>> avg_cars <<amber>>FROM<</amber>> owned
      )
      <<amber>>SELECT<</amber>> owned.customer_id, owned.cars, avg_owned.avg_cars
      <<amber>>FROM<</amber>> owned, avg_owned;

  <<dim>>Same answer as a nested subquery, but each step has a name and a single<</dim>>
  <<dim>>responsibility. Treat each CTE like a Python function.<</dim>>

# RECURSIVE CTEs

  <<purple>>WITH RECURSIVE<</purple>> lets a CTE reference itself, with a base case and a
  recursive case joined by <<amber>>UNION ALL<</amber>>. The classic uses are generating
  number sequences and walking parent-child hierarchies.

      <<purple>>WITH RECURSIVE<</purple>> evens(n) <<amber>>AS<</amber>> (
          <<amber>>SELECT<</amber>> <<blue>>2<</blue>>
          <<amber>>UNION ALL<</amber>>
          <<amber>>SELECT<</amber>> n + <<blue>>2<</blue>> <<amber>>FROM<</amber>> evens <<amber>>WHERE<</amber>> n < <<blue>>10<</blue>>
      )
      <<amber>>SELECT<</amber>> n <<amber>>FROM<</amber>> evens;

  <<red>>Always include a stop condition<</red>> in the <<amber>>WHERE<</amber>> clause of the
  recursive arm or the database will spin until you cancel it.

# SELF-JOINS

  A table joined to itself, aliased twice. Use it to compare rows against
  other rows in the same table: pairs with the same key, transitive
  relationships, "find duplicates."

      <<amber>>FROM<</amber>> customers a <<amber>>JOIN<</amber>> customers b
      <<amber>>ON<</amber>> substr(a.phone, <<blue>>1<</blue>>, <<blue>>3<</blue>>) = substr(b.phone, <<blue>>1<</blue>>, <<blue>>3<</blue>>) <<amber>>AND<</amber>> a.id < b.id

  <<dim>>Customers who share an area code. The a.id < b.id constraint dedupes<</dim>>
  <<dim>>pairs (a,b) and (b,a) and drops self-pairs, so you don't get every match<</dim>>
  <<dim>>twice.<</dim>>

# CORRELATED SUBQUERIES

  A subquery that references the outer query's row. Logically, it runs once
  per outer row. Use sparingly because the cost is per-row.

      <<amber>>SELECT<</amber>> id, name,
             (<<amber>>SELECT<</amber>> <<amber>>COUNT<</amber>>(*) <<amber>>FROM<</amber>> work_orders <<amber>>WHERE<</amber>> mechanic_id = mechanics.id) <<amber>>AS<</amber>> jobs
      <<amber>>FROM<</amber>> mechanics;

  Often equivalent to a <<amber>>LEFT JOIN<</amber>> + <<amber>>GROUP BY<</amber>>. The join form
  is usually faster on real data.

# WINDOWS WITH AGGREGATE FUNCTIONS

  Aggregates inside <<amber>>OVER<</amber>> become running calculations. With
  <<amber>>ORDER BY<</amber>> inside the window, the default frame is
  <<bold>>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW<</bold>>: every row up to this
  one <<bold>>plus any later rows that tie with it<</bold>> on the ORDER BY value (its peers).
  That's the cumulative pattern.

      <<amber>>SELECT<</amber>> id, make, year,
             <<amber>>COUNT<</amber>>(*) <<amber>>OVER<</amber>> (<<amber>>ORDER BY<</amber>> make) <<amber>>AS<</amber>> cars_so_far
      <<amber>>FROM<</amber>> vehicles;

  The three Nissans tie on make, so all three show the same cars_so_far, which
  counts all of them at once. Ordering by a unique column (like id) means no
  peers, so the total grows one row at a time. To force row-by-row even with
  ties, spell the frame out: <<amber>>OVER<</amber>> (<<amber>>ORDER BY<</amber>> make <<amber>>ROWS BETWEEN
  UNBOUNDED PRECEDING AND CURRENT ROW<</amber>>).

  Empty <<amber>>OVER<</amber>> () is the whole table. That gives you "this row's share
  of the total" in one expression: x * 100.0 / <<amber>>SUM<</amber>>(x) <<amber>>OVER<</amber>> ().

# THE PIVOT TRICK

  <<amber>>SUM<</amber>>(<<amber>>CASE WHEN<</amber>> cond <<amber>>THEN<</amber>> <<blue>>1<</blue>> <<amber>>ELSE<</amber>>
  <<blue>>0<</blue>> <<amber>>END<</amber>>) counts conditional matches per group. Stack one per
  category and you've pivoted long-format rows into wide-format columns
  without a true PIVOT operator.

  <<amber>>COUNT<</amber>>(*) <<amber>>FILTER<</amber>> (<<amber>>WHERE<</amber>> cond) gives the same counts and reads more
  plainly (see the Intermediate concepts). The CASE form also runs on
  databases that lack FILTER.

# NTILE

  <<purple>>NTILE<</purple>>(<<blue>>4<</blue>>) <<amber>>OVER<</amber>> (...) splits ordered rows into N
  roughly-equal buckets. Quartiles, deciles, percentile bins. ML uses the same
  trick to discretize continuous features for tree models or to define
  evaluation cohorts.

# JSON IN SQLITE

  SQLite keeps JSON as ordinary text and ships functions to read and build it.
  <<amber>>json_group_array<</amber>>(x) is an aggregate: it collects one value per
  row of the group into a JSON array.

      <<amber>>SELECT<</amber>> make, <<amber>>json_group_array<</amber>>(model) <<amber>>AS<</amber>> models
      <<amber>>FROM<</amber>> vehicles
      <<amber>>GROUP BY<</amber>> make;

  To read a value out, give a path. <<bold>>-><</bold>> returns JSON, so a string keeps
  its quotes. <<bold>>->><</bold>> and <<amber>>json_extract<</amber>> return a plain SQL value you
  can compare or do arithmetic with.

      <<amber>>SELECT<</amber>> <<green>>'{"trims": ["base", "Type R"]}'<</green>> -> <<green>>'$.trims[1]'<</green>>  <<amber>>AS<</amber>> as_json,
             <<green>>'{"trims": ["base", "Type R"]}'<</green>> ->> <<green>>'$.trims[1]'<</green>> <<amber>>AS<</amber>> as_text,
             <<amber>>json_extract<</amber>>(<<green>>'{"hp": 276}'<</green>>, <<green>>'$.hp'<</green>>) + <<blue>>1<</blue>>   <<amber>>AS<</amber>> hp_plus;

  <<dim>>Result: "Type R" (with quotes), Type R, 277. json_group_array does not<</dim>>
  <<dim>>promise an element order. When order matters, put ORDER BY inside the<</dim>>
  <<dim>>call: json_group_array(model ORDER BY year).<</dim>>

# WRITING DATA: RETURNING AND UPSERT

  <<amber>>RETURNING<</amber>> on an <<amber>>INSERT<</amber>>, <<amber>>UPDATE<</amber>> or <<amber>>DELETE<</amber>> hands back the
  rows it touched, so you see what changed without a second query.

      <<amber>>DELETE FROM<</amber>> work_orders
      <<amber>>WHERE<</amber>> status = <<green>>'Open'<</green>> <<amber>>AND<</amber>> total_cost < <<blue>>2000<</blue>>
      <<amber>>RETURNING<</amber>> id, vehicle_id, total_cost;

  An upsert inserts a row, or updates the existing one when the insert would
  break a <<amber>>UNIQUE<</amber>> or <<amber>>PRIMARY KEY<</amber>> constraint. Inside <<amber>>DO UPDATE<</amber>>,
  a bare column is the stored row and <<bold>>excluded<</bold>>.col is the value you tried
  to insert.

      <<amber>>CREATE TABLE<</amber>> make_counts (make <<teal>>TEXT<</teal>> <<amber>>PRIMARY KEY<</amber>>, n <<teal>>INTEGER<</teal>> <<amber>>NOT NULL<</amber>>);
      <<amber>>INSERT INTO<</amber>> make_counts <<amber>>SELECT<</amber>> make, <<amber>>COUNT<</amber>>(*) <<amber>>FROM<</amber>> vehicles <<amber>>GROUP BY<</amber>> make;
      <<amber>>INSERT INTO<</amber>> make_counts (make, n) <<amber>>VALUES<</amber>> (<<green>>'Nissan'<</green>>, <<blue>>1<</blue>>), (<<green>>'Lotus'<</green>>, <<blue>>1<</blue>>)
      <<amber>>ON CONFLICT<</amber>>(make) <<amber>>DO UPDATE SET<</amber>> n = n + excluded.n
      <<amber>>RETURNING<</amber>> make, n;

  <<dim>>Nissan already existed, so it goes from 3 to 4. Lotus is new and is inserted<</dim>>
  <<dim>>with 1. Run the whole block at once: every query here starts from a fresh<</dim>>
  <<dim>>copy of the shop database, so the table only exists for that run.<</dim>>

# STRICT TABLES AND GENERATED COLUMNS

  By default SQLite stores whatever you give it: <<green>>'cheap'<</green>> goes into a REAL
  column as text. <<amber>>STRICT<</amber>> at the end of <<amber>>CREATE TABLE<</amber>> makes that an
  error. A generated column is computed from other columns of the same row,
  so it can't drift out of sync with them.

      <<amber>>CREATE TABLE<</amber>> parts (
          sku   <<teal>>TEXT<</teal>> <<amber>>PRIMARY KEY<</amber>>,
          price <<teal>>REAL<</teal>> <<amber>>NOT NULL<</amber>>,
          qty   <<teal>>INTEGER<</teal>> <<amber>>NOT NULL<</amber>>,
          value <<teal>>REAL<</teal>> <<amber>>GENERATED ALWAYS AS<</amber>> (price * qty) <<amber>>VIRTUAL<</amber>>
      ) <<amber>>STRICT<</amber>>;
      <<amber>>INSERT INTO<</amber>> parts (sku, price, qty) <<amber>>VALUES<</amber>> (<<green>>'BRK-PAD'<</green>>, <<blue>>45.5<</blue>>, <<blue>>4<</blue>>), (<<green>>'OIL-5W30'<</green>>, <<blue>>8.25<</blue>>, <<blue>>12<</blue>>);
      <<amber>>SELECT<</amber>> sku, value <<amber>>FROM<</amber>> parts;

  Add <<amber>>INSERT INTO<</amber>> parts (sku, price, qty) <<amber>>VALUES<</amber>> (<<green>>'WIPER'<</green>>, <<green>>'cheap'<</green>>, <<blue>>1<</blue>>)
  and SQLite stops with <<red>>cannot store TEXT value in REAL column parts.price<</red>>.
  Writing to value directly is refused too. <<amber>>VIRTUAL<</amber>> computes the value
  when read; <<amber>>STORED<</amber>> computes it on write and keeps it on disk.

  NEXT TIER: there isn't one in SQL terms. You've got the working vocabulary
  for analytics queries. The next axis is performance: indexes, query plans,
  partitioning at the storage layer. That's a different track.

---

# EXAMPLE 1

  CTE used as a step in a multi-stage calculation. Each name describes one
  thing and the final query reads like a recipe.

      <<amber>>WITH<</amber>> per_status <<amber>>AS<</amber>> (
          <<amber>>SELECT<</amber>> status, <<amber>>SUM<</amber>>(total_cost) <<amber>>AS<</amber>> total
          <<amber>>FROM<</amber>> work_orders <<amber>>GROUP BY<</amber>> status
      ),
      grand <<amber>>AS<</amber>> (
          <<amber>>SELECT<</amber>> <<amber>>SUM<</amber>>(total) <<amber>>AS<</amber>> grand_total <<amber>>FROM<</amber>> per_status
      )
      <<amber>>SELECT<</amber>> status, total, total * <<blue>>100.0<</blue>> / grand_total <<amber>>AS<</amber>> pct
      <<amber>>FROM<</amber>> per_status, grand;

  <<dim>>Two CTEs, one final select. The second CTE depends on the first. This<</dim>>
  <<dim>>is the pattern any analyst query of moderate complexity ends up using.<</dim>>

# EXAMPLE 2

  Self-join to find pairs sharing an attribute. Useful when you want to
  enumerate co-occurrences.

      <<amber>>SELECT<</amber>> a.model <<amber>>AS<</amber>> car_a, b.model <<amber>>AS<</amber>> car_b, a.make
      <<amber>>FROM<</amber>> vehicles a
      <<amber>>JOIN<</amber>> vehicles b
        <<amber>>ON<</amber>> a.make = b.make
       <<amber>>AND<</amber>> a.id < b.id;

  <<dim>>Two rows of the same table aliased a and b. The id < id rule keeps each<</dim>>
  <<dim>>unordered pair listed once. Drop the constraint and you get every pair<</dim>>
  <<dim>>twice plus self-pairs.<</dim>>

# EXAMPLE 3

  Build a nested JSON report straight from a join. <<amber>>json_object<</amber>> turns
  each row into an object; <<amber>>json_group_array<</amber>> gathers the objects per
  mechanic.

      <<amber>>SELECT<</amber>> m.name,
             <<amber>>json_group_array<</amber>>(
                 <<amber>>json_object<</amber>>(<<green>>'id'<</green>>, w.id, <<green>>'cost'<</green>>, w.total_cost)
                 <<amber>>ORDER BY<</amber>> w.id
             ) <<amber>>AS<</amber>> jobs
      <<amber>>FROM<</amber>> mechanics m
      <<amber>>JOIN<</amber>> work_orders w <<amber>>ON<</amber>> w.mechanic_id = m.id
      <<amber>>WHERE<</amber>> w.status = <<green>>'Completed'<</green>>
      <<amber>>GROUP BY<</amber>> m.id;

  <<dim>>One row per mechanic, each carrying an array like<</dim>>
  <<dim>>[{"id":7,"cost":3400.0}]. An API can return this column as-is, so the<</dim>>
  <<dim>>application code does no regrouping.<</dim>>

# EXAMPLE 4

  Change rows and see the result in the same statement. <<amber>>RETURNING<</amber>> shows
  the values after the update, not before.

      <<amber>>UPDATE<</amber>> work_orders
      <<amber>>SET<</amber>> total_cost = <<amber>>ROUND<</amber>>(total_cost * <<blue>>1.08<</blue>>, <<blue>>2<</blue>>)
      <<amber>>WHERE<</amber>> status = <<green>>'In Progress'<</green>>
      <<amber>>RETURNING<</amber>> id, total_cost <<amber>>AS<</amber>> with_markup;

  <<dim>>Two rows come back: 1296 and 5616. Without RETURNING you would run the<</dim>>
  <<dim>>UPDATE, then a SELECT with the same WHERE, and hope nothing changed between<</dim>>
  <<dim>>the two.<</dim>>

# EXAMPLE 5

  Tying it all together: a CTE plus a window function. Computes per-mechanic
  revenue and ranks against the global mean. This is roughly what a model
  evaluation cohort report looks like in production: bucket, rank, normalize.

      <<amber>>WITH<</amber>> rev <<amber>>AS<</amber>> (
          <<amber>>SELECT<</amber>> mechanic_id, <<amber>>SUM<</amber>>(total_cost) <<amber>>AS<</amber>> revenue
          <<amber>>FROM<</amber>> work_orders <<amber>>GROUP BY<</amber>> mechanic_id
      )
      <<amber>>SELECT<</amber>> mechanic_id, revenue,
             <<purple>>RANK<</purple>>() <<amber>>OVER<</amber>> (<<amber>>ORDER BY<</amber>> revenue <<amber>>DESC<</amber>>) <<amber>>AS<</amber>> rnk,
             revenue - <<amber>>AVG<</amber>>(revenue) <<amber>>OVER<</amber>> () <<amber>>AS<</amber>> dev_from_mean,
             <<purple>>NTILE<</purple>>(<<blue>>4<</blue>>) <<amber>>OVER<</amber>> (<<amber>>ORDER BY<</amber>> revenue <<amber>>DESC<</amber>>) <<amber>>AS<</amber>> quartile
      <<amber>>FROM<</amber>> rev;

  <<dim>>Three windows, one CTE, one query. Rank, deviation from mean, and<</dim>>
  <<dim>>quartile bucket all computed in a single pass. If you can read this, you<</dim>>
  <<dim>>can read most analyst SQL in the wild.<</dim>>

