id: table
term: table
also: tables, database, grid
section: sql_beg_r1
def: A grid of facts with a name. Every row is one thing and every column is one kind of fact about it. The garage has four tables, and together they are its database.
example:
  oils
  brand | litres
  ------+-------
  Slick | 40
see: row, column, schema

id: row
term: row
also: rows, record, records
section: sql_beg_r1
def: One line of a table, from left to right. It holds all the facts about one thing, for example one car. The line with the column names does not count as a row.
example:
  SELECT * FROM work_orders
  WHERE id = 8;
see: column, table, where

id: column
term: column
also: columns, field, column name
section: sql_beg_r1
def: One kind of fact, from top to bottom. Its name stands at the top. You write that name after SELECT to see the column, or in a test after WHERE.
example:
  SELECT id FROM vehicles;
see: row, select, schema

id: query
term: query
also: queries, question, answer, result
section: sql_beg_r2
def: A question to a table. The answer is a small table too, with the columns you asked for and the rows that fit.
example:
  SELECT specialty FROM mechanics
  WHERE name = 'Emily Ross';
see: select, from, where

id: select
term: SELECT
also: choose columns
section: sql_beg_r2
def: The keyword that starts a query. After it comes what you want to see: the name of a column, or a star for all of them.
example:
  SELECT total_cost FROM work_orders;
see: from, star, column

id: from
term: FROM
also: which table
section: sql_beg_r2
def: The keyword that says where to look. After it comes the name of the table. It always stands after SELECT and the column.
example:
  SELECT make FROM vehicles;
see: select, table, clause-order

id: star
term: star
also: *, asterisk, all columns, every column
section: sql_beg_r2
def: The sign * after SELECT. It stands for every column of the table, so you need not write their names. It says nothing about rows.
example:
  SELECT * FROM vehicles;
see: select, column, task-words

id: keywords
term: keyword
also: capitals, capital letters, small letters, upper case
section: sql_beg_r2
def: A word that SQL knows, such as SELECT, FROM or WHERE. Every letter has to be there. Capitals are a habit, and small letters work too.
example:
  select year from vehicles;
see: select, from, where

id: clause-order
term: order of a query
also: clause, clauses, word order, order of keywords
section: sql_beg_r2
def: The keywords always come in the same order. First SELECT with the columns, then FROM with the table, and last WHERE with the test. A query without a test stops after the table.
example:
  SELECT name
  FROM mechanics
  WHERE specialty = 'Suspension';
see: select, from, where

id: semicolon
term: semicolon
also: ;, end of a query
section: sql_beg_r2
def: The mark ; at the end of a query, a dot above a comma. It says that the query is complete. After the last query it may be left out here, but it is a good habit.
example:
  SELECT vehicle_id
  FROM work_orders;
see: query, clause-order

id: schema
term: schema
also: list of tables, column names, table names
section: sql_beg_r2
def: The plan of a database: its tables and the columns of each one. Type the word schema in this terminal to see it. It is a command of the terminal and not a query.
example:
  schema
see: table, column

id: where
term: WHERE
also: test, tests, filter, condition
section: sql_beg_r3
def: The keyword that starts a test. The computer asks it for every row. A row with a yes stays in the answer, and a row with a no is left out.
example:
  SELECT model FROM vehicles
  WHERE make = 'Honda';
see: equals, row, clause-order

id: equals
term: equals sign
also: =, equal, is equal to
section: sql_beg_r3
def: The sign = in a test. It asks if two values are the same. The column stands on its left and the value you look for on its right.
example:
  SELECT name FROM customers
  WHERE id = 4;
see: where, string-literal, number

id: string-literal
term: text in quotes
also: text, quotes, quote marks, quotation marks, single quotes, string
section: sql_beg_r3
def: A value made of letters, with one single quote mark on each side. Between the marks every letter counts, capitals too. Programmers call a piece of text a string.
example:
  SELECT id FROM customers
  WHERE name = 'Pat Zhao';
see: equals, number

id: number
term: number
also: numbers, digit, digits, whole number
section: sql_beg_r3
def: A value that you write with digits and without quote marks. Quote marks are for text.
example:
  SELECT model FROM vehicles
  WHERE year = 2014;
see: string-literal, equals

id: task-words
term: task words
also: find, return, show, only
section: sql_beg_r4
def: Words that come back in every task. Select, find and return all ask for a query. All columns means the star, and a part such as "whose status is Open" becomes the test.
example:
  SELECT vehicle_id FROM work_orders
  WHERE status = 'In Progress';
see: star, where, from
