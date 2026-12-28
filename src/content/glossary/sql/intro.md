id: column-list
term: list of columns
also: column list, several columns
section: intro.columns
def: The names after SELECT, with a comma between them. The answer shows them in that order, from left to right. There is no comma after the last name.
example:
  SELECT model, year
  FROM vehicles;
see: select, column, star

id: row-order
term: order of rows
also: row order, unsorted
section: intro.sorting
def: Without ORDER BY, no order is promised. It often looks as if the rows came by their id, and one day they do not. If the order matters, ask for it.
example:
  SELECT name FROM mechanics
  ORDER BY id;
see: order-by, row

id: order-by
term: ORDER BY
also: sorting, ascending, ASC, descending, DESC, tie, sort tie, order by aggregate @ int.order-of-work
section: intro.sorting
def: The clause that sorts the answer. It goes up, or ascending (ASC), from low to high. DESC, descending, goes down. A second column settles a tie. It can also sort [[group-by|piles]] by an [[aggregate]].
example:
  SELECT model, year FROM vehicles
  ORDER BY year DESC, model;
see: row-order, clause-order

id: comparison
term: comparison
also: less than, not equal, <, >, <=, >=, <>, !=
section: intro.comparing
def: A test with a sign between two values. < means less and > means more. With an equals sign behind them, <= and >= also let the value itself through. <> asks if two values are different.
example:
  SELECT id, year FROM vehicles
  WHERE year < 1996;
see: where, equals

id: distinct
term: DISTINCT
also: unique values, duplicates, each value once
section: intro.distinct
def: Shows each different row of the answer once. It stands right behind SELECT and counts for the whole list of columns, not only for the first one.
example:
  SELECT DISTINCT specialty
  FROM mechanics;
see: select, column-list, row

id: count-star
term: COUNT(*)
also: counting rows, count column @ int.left-join
section: intro.counting
def: Counts rows. The answer is one row with one number, and that number may be 0. WHERE does its work first, so only the rows that pass are counted. With a column in the brackets, COUNT counts its values and steps over [[null|NULL]].
example:
  SELECT COUNT(*) FROM customers
  WHERE id > 7;
see: where, clause-order, row

id: arithmetic-operator
term: signs for sums
also: arithmetic operator, plus, divided by
section: intro.calculating
def: + and - as in school, * for times, / for divided by. SQL does the sum for each row. Dividing by 0 gives [[null|NULL]] in SQLite, and an error in PostgreSQL.
example:
  SELECT id, total_cost + 50
  FROM work_orders;
see: integer-division, column-alias

id: integer-division
term: integer division
also: whole division, lost half
section: intro.calculating
def: Dividing one whole number by another gives a whole number, in SQLite and in PostgreSQL. What comes after the point is dropped, not rounded. Write one of them with a point, such as 2.0, to keep it.
example:
  SELECT year / 100 AS hundreds
  FROM vehicles;
see: arithmetic-operator, number

id: column-alias
term: alias
also: column alias, AS name
section: intro.calculating
def: A name of its own for a column of the answer. You write it behind the word AS. The table keeps its old name. You can use the alias after ORDER BY.
example:
  SELECT model, year + 25 AS classic
  FROM vehicles;
see: column, select, order-by
