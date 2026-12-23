# SQL CHEATSHEET

  <<dim>>A working reference for the whole language. Skim it once, come back when stuck.<</dim>>

# SELECT AND PROJECTION

  <<amber>>SELECT<</amber>> picks columns out of a table. <<bold>>*<</bold>> grabs every column;
  naming columns is better practice because the answer keeps its shape when
  somebody adds a column.

      <<amber>>SELECT<</amber>> name, phone <<amber>>FROM<</amber>> customers;
      <<amber>>SELECT<</amber>> <<amber>>DISTINCT<</amber>> specialty <<amber>>FROM<</amber>> mechanics;

  <<dim>>Aliases rename a column or expression in the result. See <<qid:sql_am_10>>.<</dim>>

      <<amber>>SELECT<</amber>> total_cost <<amber>>AS<</amber>> cost_usd <<amber>>FROM<</amber>> work_orders;

# WHERE: FILTERING ROWS

  Predicates filter rows before any aggregation or grouping happens. Combine
  with <<amber>>AND<</amber>> / <<amber>>OR<</amber>>. Strings go in single quotes.

      <<amber>>WHERE<</amber>> make = <<green>>'Toyota'<</green>> <<amber>>AND<</amber>> year <<amber>>BETWEEN<</amber>> <<blue>>1980<</blue>> <<amber>>AND<</amber>> <<blue>>1989<</blue>>
      <<amber>>WHERE<</amber>> specialty <<amber>>IN<</amber>> (<<green>>'Brakes'<</green>>, <<green>>'Electrical'<</green>>)
      <<amber>>WHERE<</amber>> model <<amber>>LIKE<</amber>> <<green>>'%GT%'<</green>>      <<dim>>-- ignores ASCII case in SQLite<</dim>>

  <<red>>NULL is not equal to anything<</red>>, not even itself. Use <<amber>>IS NULL<</amber>>
  and <<amber>>IS NOT NULL<</amber>>, never <<amber>>= NULL<</amber>>.

# AGGREGATION

  Aggregates collapse many rows into one. Bare aggregates over the whole table
  produce one row. With <<amber>>GROUP BY<</amber>> you get one row per group.

      <<amber>>SELECT<</amber>> <<amber>>COUNT<</amber>>(*), <<amber>>AVG<</amber>>(total_cost), <<amber>>SUM<</amber>>(total_cost) <<amber>>FROM<</amber>> work_orders;
      <<amber>>SELECT<</amber>> mechanic_id, <<amber>>AVG<</amber>>(total_cost) <<amber>>FROM<</amber>> work_orders <<amber>>GROUP BY<</amber>> mechanic_id;

  <<amber>>HAVING<</amber>> filters groups after aggregation. <<amber>>WHERE<</amber>> filters rows
  before. A column in HAVING that you did not group by is a bug: SQLite
  reads it from one arbitrary row of the group.

      <<amber>>GROUP BY<</amber>> customer_id <<amber>>HAVING<</amber>> <<amber>>COUNT<</amber>>(*) >= <<blue>>2<</blue>>

  <<amber>>FILTER<</amber>> (<<amber>>WHERE<</amber>> ...) restricts one aggregate without touching the others.
  It does the same job as the SUM(CASE ...) pivot trick, more readably.

      <<amber>>SELECT<</amber>> <<amber>>COUNT<</amber>>(*) <<amber>>FILTER<</amber>> (<<amber>>WHERE<</amber>> year < <<blue>>2000<</blue>>) <<amber>>AS<</amber>> classics,
             <<amber>>COUNT<</amber>>(*) <<amber>>FILTER<</amber>> (<<amber>>WHERE<</amber>> year >= <<blue>>2000<</blue>>) <<amber>>AS<</amber>> modern
      <<amber>>FROM<</amber>> vehicles;

# JOINS

  A join walks two tables side by side, matching rows on a shared key. Inner
  join keeps only matched rows. <<amber>>LEFT JOIN<</amber>> keeps every row from the left
  table even when the right has no match.

      <<amber>>SELECT<</amber>> v.model, w.total_cost
      <<amber>>FROM<</amber>> vehicles v
      <<amber>>JOIN<</amber>> work_orders w <<amber>>ON<</amber>> w.vehicle_id = v.id;

  <<dim>>Three tables chain the same way. See <<qid:sql_int_09>>.<</dim>>

# CASE EXPRESSIONS

  <<amber>>CASE<</amber>> is SQL's if/else. Use it to bucket continuous values, or to count
  conditional matches inside an aggregate (the pivot trick).

      <<amber>>CASE<</amber>> <<amber>>WHEN<</amber>> year < <<blue>>2000<</blue>> <<amber>>THEN<</amber>> <<green>>'classic'<</green>> <<amber>>ELSE<</amber>> <<green>>'modern'<</green>> <<amber>>END<</amber>>

# WINDOW FUNCTIONS

  Window functions compute a value per row using a frame of related rows.
  Unlike <<amber>>GROUP BY<</amber>>, the original rows are preserved.

      <<purple>>RANK<</purple>>() <<amber>>OVER<</amber>> (<<amber>>ORDER BY<</amber>> revenue <<amber>>DESC<</amber>>)
      <<purple>>ROW_NUMBER<</purple>>() <<amber>>OVER<</amber>> (<<amber>>PARTITION BY<</amber>> status <<amber>>ORDER BY<</amber>> total_cost <<amber>>DESC<</amber>>)
      <<purple>>SUM<</purple>>(total_cost) <<amber>>OVER<</amber>> (<<amber>>ORDER BY<</amber>> id) <<amber>>AS<</amber>> running_total
      <<purple>>LAG<</purple>>(total_cost) <<amber>>OVER<</amber>> (<<amber>>ORDER BY<</amber>> id)   <<dim>>-- previous row's value; LEAD reads the next<</dim>>

  With ORDER BY, the default frame is RANGE ... CURRENT ROW, which includes
  rows that tie with the current one. Write <<amber>>ROWS BETWEEN UNBOUNDED PRECEDING
  AND CURRENT ROW<</amber>> when you want strictly one row at a time.

# CTEs AND SUBQUERIES

  A common table expression is a named query you can reuse downstream. Easier
  to read than nested subqueries when the logic has steps.

      <<amber>>WITH<</amber>> rev <<amber>>AS<</amber>> (
          <<amber>>SELECT<</amber>> mechanic_id, <<amber>>SUM<</amber>>(total_cost) <<amber>>AS<</amber>> revenue
          <<amber>>FROM<</amber>> work_orders <<amber>>GROUP BY<</amber>> mechanic_id
      )
      <<amber>>SELECT<</amber>> * <<amber>>FROM<</amber>> rev <<amber>>WHERE<</amber>> revenue > <<blue>>9000<</blue>>;

  <<purple>>WITH RECURSIVE<</purple>> generates sequences or walks hierarchies. The base
  case unions to itself with a guard.

# QUALITY-OF-LIFE

  <<amber>>COALESCE<</amber>>(col, <<green>>'fallback'<</green>>) replaces NULLs. <<amber>>ROUND<</amber>>(x, <<blue>>2<</blue>>)
  trims float noise. <<amber>>LOWER<</amber>>/<<amber>>UPPER<</amber>> normalize case for <<bold>>=<</bold>> comparisons;
  SQLite's LIKE already ignores ASCII case, though other databases' LIKE may
  not. <<amber>>ORDER BY<</amber>> x <<amber>>DESC<</amber>> <<amber>>LIMIT<</amber>> <<blue>>N<</blue>> is the usual top-N
  pattern; SQL Server writes SELECT TOP (N) instead.

# WRITING DATA

  <<amber>>RETURNING<</amber>> hands back the rows an INSERT, UPDATE or DELETE touched, so you
  don't need a second SELECT. An <<bold>>UPSERT<</bold>> (<<amber>>ON CONFLICT<</amber>> ... <<amber>>DO UPDATE<</amber>>)
  updates the existing row instead of failing on a duplicate key.

      <<amber>>UPDATE<</amber>> work_orders <<amber>>SET<</amber>> status = <<green>>'Completed'<</green>>
      <<amber>>WHERE<</amber>> id = <<blue>>1<</blue>> <<amber>>RETURNING<</amber>> id, status;

      <<amber>>INSERT INTO<</amber>> mechanics (id, name, specialty)
      <<amber>>VALUES<</amber>> (<<blue>>4<</blue>>, <<green>>'Grace Park'<</green>>, <<green>>'Brakes and ABS'<</green>>)
      <<amber>>ON CONFLICT<</amber>>(id) <<amber>>DO UPDATE SET<</amber>> specialty = excluded.specialty;

  <<amber>>CREATE TABLE<</amber>> ... <<amber>>STRICT<</amber>> makes the types binding. <<green>>'42'<</green>> in an
  INTEGER column still becomes 42, but <<green>>'abc'<</green>> is an error. A normal table
  stores <<green>>'abc'<</green>> as text and says nothing. Every write here runs on a fresh
  copy of the database, so you can experiment freely.

  A generated column is computed from other columns of its row and can't be
  written directly. <<amber>>VIRTUAL<</amber>> computes on read, <<amber>>STORED<</amber>> on write.

      line_total <<teal>>REAL<</teal>> <<amber>>GENERATED ALWAYS AS<</amber>> (price * qty) <<amber>>STORED<</amber>>

# JSON

  SQLite stores JSON as text and reads it with <<bold>>-><</bold>> (returns JSON) and
  <<bold>>->><</bold>> (returns a plain SQL value).

      <<amber>>SELECT<</amber>> <<green>>'{"make": "Nissan", "hp": 276}'<</green>> ->> <<green>>'$.hp'<</green>>;

  <<amber>>json_extract<</amber>>(doc, path) is the function form of <<bold>>->><</bold>>.
  <<amber>>json_group_array<</amber>>(x) and <<amber>>json_group_object<</amber>>(k, v) are aggregates that
  build JSON from the rows of each group. See the Master examples.

      <<amber>>SELECT<</amber>> <<amber>>json_extract<</amber>>(<<green>>'{"parts": [12, 40]}'<</green>>, <<green>>'$.parts[1]'<</green>>);
      <<amber>>SELECT<</amber>> specialty, <<amber>>json_group_array<</amber>>(name) <<amber>>FROM<</amber>> mechanics <<amber>>GROUP BY<</amber>> specialty;

# TAG REFERENCE

  <<amber>>amber<</amber>> keywords. <<teal>>teal<</teal>> types. <<green>>green<</green>> strings.
  <<blue>>blue<</blue>> numerics. <<purple>>purple<</purple>> window/CTE syntax. <<red>>red<</red>>
  warnings. <<dim>>dim<</dim>> asides. <<bold>>bold<</bold>> emphasis.
