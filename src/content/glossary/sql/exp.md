id: subquery
term: subquery
also: inner query, scalar subquery, subquery column @ mas.row-subqueries
section: exp.subqueries
def: A query in round brackets inside another query. If it gives one single value, a scalar subquery, it can stand where a value stands, also after SELECT. After IN it may give many.
example:
  SELECT id FROM work_orders
  WHERE total_cost = (
    SELECT MIN(total_cost)
    FROM work_orders);
see: derived-table, correlated-subquery

id: derived-table
term: derived table
also: subquery after FROM, inline view
section: exp.derived-tables
def: A subquery after FROM. Its answer is used like a table, for this one query. The columns it works out need a name, so that the outer query can call them.
example:
  SELECT MIN(age) FROM (
    SELECT 2026 - year AS age
    FROM vehicles) AS ages;
see: subquery, cte

id: exists
term: EXISTS
also: NOT EXISTS, NOT IN, not in null
section: exp.exists
def: Asks whether a subquery finds a row, whatever is in it. NOT EXISTS asks for none. NOT IN looks similar, but it never says yes when there is a [[null|NULL]] in its list.
example:
  SELECT m.name FROM mechanics m
  WHERE NOT EXISTS (
    SELECT 1 FROM work_orders w
    WHERE w.mechanic_id = m.id);
see: correlated-subquery, left-join, null

id: correlated-subquery
term: correlated subquery
also: correlated query
section: exp.exists
def: A subquery that uses a column of the outer query. So its answer can be another one for each outer row, as if it were asked again each time.
example:
  SELECT id FROM vehicles v
  WHERE EXISTS (
    SELECT 1 FROM work_orders w
    WHERE w.vehicle_id = v.id);
see: exists, subquery

id: coalesce
term: COALESCE
also: spare value, default for null
section: exp.coalesce
def: Goes through its values from left to right and gives the first that is not [[null|NULL]]. The table stays as it is. If all of them are NULL, so is the answer.
example:
  SELECT id,
    COALESCE(customer_id, 0)
  FROM vehicles;
see: null, case-when

id: sum-case
term: sum over a CASE
also: conditional counting, conditional sum
section: exp.conditional-counting
def: A way to count some of the rows in a pile. CASE makes a 1 of each row that passes and a 0 of the others, and SUM adds them up.
example:
  SELECT SUM(
    CASE WHEN year > 2010
    THEN 1 ELSE 0 END)
  FROM vehicles;
see: case-when, filter-clause, group-by

id: filter-clause
term: FILTER clause
also: FILTER (WHERE ...)
section: exp.conditional-counting
def: Stands behind an aggregate such as COUNT or SUM, with a test in brackets. Only the rows that pass go into this one number. SQLite and PostgreSQL know it, but not every database does.
example:
  SELECT COUNT(*) FILTER
    (WHERE year > 2010) AS newer
  FROM vehicles;
see: sum-case, aggregate

id: union
term: UNION
also: UNION ALL
section: exp.union
def: Puts two answers under each other as one list. UNION shows each different row once, UNION ALL keeps every row. Both halves need the same number of columns, matched by position.
example:
  SELECT year FROM vehicles
  WHERE id < 4
  UNION ALL
  SELECT id FROM customers;
see: distinct, except-intersect

id: except-intersect
term: EXCEPT and INTERSECT
also: EXCEPT, INTERSECT
section: exp.union
def: Two ways to compare answers. EXCEPT keeps the rows of the first that are not in the second. INTERSECT keeps the rows that are in both. Each different row comes once.
example:
  SELECT id FROM mechanics
  EXCEPT
  SELECT mechanic_id
  FROM work_orders;
see: union, exists

id: window-function
term: window function
also: OVER, empty window, window order, window over groups @ exp.ranking-groups
section: exp.windows
def: A function with OVER behind it. It looks at other rows, and every row stays. Empty brackets show it all rows. An ORDER BY inside says which ones come before.
example:
  SELECT id, total_cost,
    AVG(total_cost) OVER ()
  FROM work_orders;
see: rank, partition-by, aggregate

id: rank
term: RANK
also: DENSE_RANK, ROW_NUMBER
section: exp.ranking
def: Window functions that number rows. RANK gives equal rows the same place and skips the places after it: 1, 1, 3. DENSE_RANK skips none: 1, 1, 2. ROW_NUMBER gives each row its own: 1, 2, 3.
example:
  SELECT id, RANK() OVER
    (ORDER BY year)
  FROM vehicles;
see: window-function, partition-by, limit

id: partition-by
term: PARTITION BY
also: top per group
section: exp.partitions
def: Splits the rows of a window into groups, and each window sees its own group only. No row is folded away. Number the rows this way, keep the ones outside, and you have the top of each group.
example:
  SELECT id, COUNT(*) OVER
    (PARTITION BY mechanic_id)
  FROM work_orders;
see: window-function, rank, group-by
