# SQL · TIER 1 CONCEPTS (INTRODUCTORY)

  <<dim>>Read this once. The first ten questions cover the four verbs below.<</dim>>

  SQL is a language for asking questions of structured data. A relational
  database stores facts in tables, where each row is a record and each column
  is an attribute. Your job at this tier is to pull the right rows and the
  right columns.

# THE FOUR PRIMITIVES

  <<amber>>SELECT<</amber>> picks the columns you want. <<bold>>*<</bold>> grabs all of them.
  <<amber>>FROM<</amber>> names the table. <<amber>>WHERE<</amber>> filters which rows survive.
  <<amber>>ORDER BY<</amber>> sorts the result.

  Every query you write here starts with <<amber>>SELECT<</amber>> and names a table with
  <<amber>>FROM<</amber>>. (SQLite will run <<amber>>SELECT<</amber>> <<blue>>1<</blue>> + <<blue>>1<</blue>> with no FROM at all,
  which is handy as a calculator, but every graded question reads a table.) The
  order you write the clauses is fixed: SELECT, FROM, WHERE, ORDER BY. The order
  the database evaluates them is different (FROM first, SELECT last) but that
  only matters later.

# COMPARISONS AND TYPES

  Strings need single quotes. Numbers don't. There is no separate boolean type:
  a comparison evaluates to <<blue>>1<</blue>> (true) or <<blue>>0<</blue>> (false).

      <<amber>>WHERE<</amber>> model = <<green>>'NSX'<</green>>           <<dim>>-- string<</dim>>
      <<amber>>WHERE<</amber>> year = <<blue>>1998<</blue>>            <<dim>>-- integer<</dim>>
      <<amber>>WHERE<</amber>> total_cost = <<blue>>850.0<</blue>>     <<dim>>-- real (floating point)<</dim>>

  SQLite rarely raises an error on a type mismatch. Each column has a type
  affinity, so <<bold>>year = '1998'<</bold>> still matches: the string is converted to the
  INTEGER column's type before comparing. A value that can't convert simply
  doesn't match, so <<bold>>year = 'ninety-eight'<</bold>> silently returns zero rows. That
  silent empty result is the confusing failure mode to watch for.

# COUNTING AND DISTINCT

  <<amber>>COUNT<</amber>>(*) returns the number of rows that survived the filter. It is
  one row of output, regardless of how many rows came in. <<amber>>DISTINCT<</amber>>
  inside <<amber>>SELECT<</amber>> removes duplicate rows from the result.

  <<dim>>Why both exist: COUNT tells you how many, DISTINCT tells you which. Compare<</dim>>
  <<dim>><<qid:sql_intro_04>> (count) with <<qid:sql_intro_07>> (distinct).<</dim>>

  NEXT TIER: AND/OR combinations, BETWEEN, IN, LIKE wildcards, basic aggregates
  beyond COUNT, and conditional bucketing with CASE.

---

# EXAMPLE 1

  Pull every column from a table.

      <<amber>>SELECT<</amber>> * <<amber>>FROM<</amber>> mechanics;

  <<dim>>The <</dim>><<bold>>*<</bold>><<dim>> is shorthand for "all columns in declaration order."<</dim>>
  <<dim>>Useful for exploring; risky in production code because adding a column to the<</dim>>
  <<dim>>table silently changes the query's output shape.<</dim>>

# EXAMPLE 2

  Filter rows by a string match.

      <<amber>>SELECT<</amber>> name, phone
      <<amber>>FROM<</amber>> customers
      <<amber>>WHERE<</amber>> name = <<green>>'Riley Evans'<</green>>;

  <<dim>>= on strings is case-sensitive in SQLite: 'riley evans' would match nothing.<</dim>>
  <<dim>>At the next tier, LIKE gives you pattern matching, and in SQLite it ignores<</dim>>
  <<dim>>case for ASCII letters.<</dim>>

# EXAMPLE 3

  Sort by a column. This previews the next tier's tooling because real queries
  almost always combine WHERE with sorting and limiting.

      <<amber>>SELECT<</amber>> id, total_cost
      <<amber>>FROM<</amber>> work_orders
      <<amber>>WHERE<</amber>> status = <<green>>'Completed'<</green>>
      <<amber>>ORDER BY<</amber>> total_cost <<amber>>DESC<</amber>>;

  <<dim>>ORDER BY total_cost DESC sorts highest first. At Amateur tier you'll add<</dim>>
  <<dim>>LIMIT to grab just the top N. The two together are how you answer "what are<</dim>>
  <<dim>>the biggest jobs we've ever done." See <</dim>><<qid:sql_am_04>><<dim>>.<</dim>>

