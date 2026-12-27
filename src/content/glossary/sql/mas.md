id: cte
term: common table expression
also: CTE, WITH clause, chained CTEs, named step
section: mas.cte
def: A step with a name in front of a query, written WITH name AS ( ... ). The query uses it like a table. Later steps follow after a comma and may read earlier ones. It lives for one statement.
example:
  WITH old AS (
    SELECT id FROM vehicles
    WHERE year < 1995)
  SELECT COUNT(*) FROM old;
see: derived-table, recursive-cte

id: cross-join
term: CROSS JOIN
also: cross product, every pair
section: mas.cross-join
def: Puts every row of one table beside every row of another. The numbers of rows multiply. A comma between two tables means the same. In SQLite, a JOIN without ON does it too.
example:
  SELECT c.id, m.id
  FROM customers c
  CROSS JOIN mechanics m;
see: join, self-join

id: self-join
term: self-join
also: self join, unique pairs
section: mas.self-join
def: A table joined to itself, under two short names, so that rows of one table stand side by side. The test a.id < b.id keeps each pair once, and no row beside itself.
example:
  SELECT a.id, b.id
  FROM vehicles a
  JOIN vehicles b
    ON a.year < b.year;
see: join, table-alias, hierarchy

id: running-total
term: running total
also: running sum, cumulative sum
section: mas.running
def: A sum that grows from row to row. A SUM with an ORDER BY inside OVER adds up the rows so far. The last row holds the whole sum.
example:
  SELECT id, SUM(id) OVER
    (ORDER BY id DESC)
  FROM mechanics;
see: window-function, window-frame

id: window-frame
term: window frame
also: ROWS UNBOUNDED PRECEDING
section: mas.running
def: How much of a window counts for a row. With an ORDER BY alone, that is all rows before it and its equals too. ROWS UNBOUNDED PRECEDING goes row by row: from the first down to this one.
example:
  SELECT COUNT(*) OVER (
    ORDER BY year
    ROWS UNBOUNDED PRECEDING)
  FROM vehicles;
see: running-total, window-function

id: lag-lead
term: LAG and LEAD
also: LAG, LEAD, row before, row after
section: mas.whole-window
def: Window functions that fetch a value from a neighbour. LAG looks at the row before, LEAD at the row after, in the order inside OVER. Where there is no such row, they give [[null|NULL]].
example:
  SELECT year, LAG(year) OVER
    (ORDER BY year, id)
  FROM vehicles;
see: window-function, running-total

id: ntile
term: NTILE
also: equal parts, quartile
section: mas.whole-window
def: A window function that cuts the rows into groups and gives each row the number of its group. The groups are about equal in size. The first ones get the extra rows.
example:
  SELECT id, NTILE(2) OVER
    (ORDER BY id DESC)
  FROM mechanics;
see: rank, window-function

id: pivot
term: pivot
also: rows into columns, cross table
section: mas.pivot
def: Turning values that stand under each other into columns side by side. You write one conditional sum for each column. A kind that you do not write is not shown.
example:
  SELECT SUM(year < 2000) AS old,
    SUM(year >= 2000) AS new
  FROM vehicles;
see: sum-case, group-by

id: recursive-cte
term: recursive CTE
also: WITH RECURSIVE, recursion, stop condition
section: mas.recursive
def: A named step that reads itself. It begins with a first row, then makes new rows from the last ones, again and again. It ends when no new row comes, so it needs a stop condition.
example:
  WITH RECURSIVE t(n) AS (
    SELECT 1 UNION ALL
    SELECT n + 4 FROM t WHERE n < 9)
  SELECT n FROM t;
see: cte, union, hierarchy

id: hierarchy
term: hierarchy
also: tree of rows, tree
section: mas.recursive
def: Rows that point at other rows of their own table, such as people and their bosses. A self-join goes one level. A recursive CTE follows all levels, however many there are.
example:
  WITH boss(who, above) AS (
    VALUES ('Bo', NULL), ('Al', 'Bo'))
  SELECT who FROM boss
  WHERE above = 'Bo';
see: self-join, recursive-cte, foreign-key

id: create-table
term: CREATE TABLE
also: make a table, new table
section: mas.creating
def: Makes a new, empty table. You give its name, and in brackets its columns, each with a type. Rules such as NOT NULL go behind the type.
example:
  CREATE TABLE parts (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL);
see: table, column-type, constraint

id: insert
term: INSERT INTO
also: INSERT, add a row
section: mas.creating
def: Adds rows to a table. Each pair of brackets after VALUES is one row. The values go in the order of the columns, or in the order that you name behind the table.
example:
  INSERT INTO mechanics
  VALUES (7, 'Jo Marsh', 'Tyres');
see: create-table, upsert

id: update
term: UPDATE
also: UPDATE SET, change a row
section: mas.changing
def: Changes values in rows that are already there. SET names the column and its new value, WHERE says in which rows. Without a WHERE, every row is changed.
example:
  UPDATE work_orders
  SET status = 'Completed'
  WHERE id = 8;
see: delete, where, transaction

id: delete
term: DELETE FROM
also: DELETE, remove a row
section: mas.changing
def: Removes the rows that pass its WHERE, and every row if there is none. The table itself stays. Run a SELECT with the same WHERE first, and look at what would go.
example:
  DELETE FROM work_orders
  WHERE id = 15;
see: update, where, transaction

id: transaction
term: transaction
also: COMMIT, ROLLBACK, BEGIN and COMMIT
section: mas.changing
def: Several changes that count together or not at all. BEGIN opens it, COMMIT makes the changes final, ROLLBACK takes back everything since BEGIN.
example:
  BEGIN;
  DELETE FROM work_orders;
  ROLLBACK;
see: update, delete

id: constraint
term: constraint
also: UNIQUE, NOT NULL constraint
section: mas.upsert
def: A rule that a table checks for every row. NOT NULL wants a value, UNIQUE wants one that no other row has. A row that breaks a rule is refused.
example:
  CREATE TABLE bays (
    nr INTEGER UNIQUE,
    size TEXT NOT NULL);
see: primary-key, create-table, upsert

id: upsert
term: upsert
also: ON CONFLICT, insert or update, excluded
section: mas.upsert
def: One statement that adds a row, or changes the old one when it is there already. ON CONFLICT names the column that clashes. The row that was turned away is called excluded.
example:
  INSERT INTO mechanics
  VALUES (6, 'Isa', 'Brakes')
  ON CONFLICT (id) DO UPDATE
  SET specialty = excluded.specialty;
see: insert, update, constraint

id: returning
term: RETURNING
also: show changed rows
section: mas.upsert
def: Stands at the end of an INSERT, UPDATE or DELETE, and shows the rows that it touched. SQLite and PostgreSQL know it.
example:
  DELETE FROM work_orders
  WHERE id = 15
  RETURNING status;
see: insert, update, delete

id: json-value
term: JSON
also: JSON_OBJECT, JSON_GROUP_ARRAY, JSON text
section: mas.json
def: A way to write names with their values, and lists, as one text. JSON_OBJECT builds one, JSON_GROUP_ARRAY makes a list of a pile. The arrow ->> reads a value, -> a piece of JSON.
example:
  SELECT JSON_OBJECT(
    'make', make, 'year', year)
  FROM vehicles WHERE id = 1;
see: string-literal, aggregate

id: index
term: index
also: CREATE INDEX, query plan, EXPLAIN QUERY PLAN, SCAN
section: mas.indexes
def: A sorted list of values beside a table. It leads to rows without reading them all. The query plan says SEARCH when it is used, and SCAN when every row is looked at. It costs room and work.
example:
  CREATE INDEX by_status
    ON work_orders (status);
see: where, primary-key
