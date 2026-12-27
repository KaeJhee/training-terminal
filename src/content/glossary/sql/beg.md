id: table
term: table
also: tables, database, grid
section: beg.tables
def: A grid of facts with a name. Each row is one thing and each column is one kind of fact about it. The garage has four tables, and together they are its database.
example:
  oils
  brand | litres
  ------+-------
  Slick | 40
see: row, column, schema

id: row
term: row
also: rows, record, records
section: beg.tables
def: One line of a table, from left to right. It holds all the facts about one thing, for example one car. The line of names at the top does not count as a row.
example:
  SELECT * FROM work_orders
  WHERE id = 8;
see: column, table, where

id: column
term: column
also: columns, field, column name
section: beg.tables
def: One kind of fact, from top to bottom. Its name stands at the top. You write that name after SELECT to see the column, or in a test after WHERE.
example:
  SELECT id FROM vehicles;
see: row, select, schema

id: query
term: query
also: queries, question, answer, result, declarative
section: beg.asking
def: A question to a table. You say what you want to see, not how to find it. The answer is a small table too, with the columns you asked for and the rows that fit.
example:
  SELECT specialty FROM mechanics
  WHERE name = 'Emily Ross';
see: select, from, where

id: select
term: SELECT
also: choose columns
section: beg.asking
def: The keyword that starts a query. After it comes what you want to see: the name of a column, or a [[star]] for all of them.
example:
  SELECT total_cost FROM work_orders;
see: from, star, column

id: from
term: FROM
also: which table
section: beg.asking
def: The keyword that says where to look. After it comes the name of the table. In a query it stands after SELECT and the column.
example:
  SELECT make FROM vehicles;
see: select, table, clause-order

id: star
term: star
also: *, asterisk, all columns, every column
section: beg.star
def: The sign * after SELECT. It stands for every column of the table, so you need not write their names. It says nothing about rows.
example:
  SELECT * FROM vehicles;
see: select, column, task-words

id: keywords
term: keyword
also: capitals, capital letters, small letters, upper case
section: beg.asking
def: A word that SQL knows, such as SELECT, FROM or WHERE. Every letter has to be there. Capitals are a habit, and small letters work too.
example:
  select year from vehicles;
see: select, from, where

id: clause-order
term: order of a query
also: clause, clauses, word order, order of keywords, order of work @ intro.counting, evaluation order @ intro.counting
section: beg.clause-order
def: A clause is a keyword with what belongs to it. You write SELECT first, then FROM, then WHERE. The database works in another order: first FROM, then WHERE, and only then SELECT.
example:
  SELECT name
  FROM mechanics
  WHERE specialty = 'Suspension';
see: select, from, where

id: semicolon
term: semicolon
also: ;, end of a query
section: beg.asking
def: The mark ; at the end of a query, a dot above a comma. It says that the query is complete. After the last query it may be left out here, but it is a good habit.
example:
  SELECT vehicle_id
  FROM work_orders;
see: query, clause-order

id: schema
term: schema
also: list of tables, column names, table names
section: beg.star
def: The plan of a database: its tables and the columns of each one. Type the word schema in the terminal of this site, and you see the plan of the garage. It is a command there, not a query.
example:
  schema
see: table, column

id: where
term: WHERE
also: test, tests, filter, condition
section: beg.where
def: The keyword that starts a test. The computer asks it for every row. A row with a yes stays in the answer, and a row with a no is left out.
example:
  SELECT year FROM vehicles
  WHERE make = 'Honda';
see: equals, row, clause-order

id: equals
term: equals sign
also: =, equal, is equal to
section: beg.where
def: The sign = in a test. It asks if two values are the same. The column stands on its left and the value you look for on its right.
example:
  SELECT phone FROM customers
  WHERE id = 4;
see: where, string-literal, number

id: string-literal
term: text in quotes
also: text, quotes, quote marks, quotation marks, single quotes, string
section: beg.values
def: A value made of letters, with one single quote mark on each side. Between the marks every letter counts, capitals too. Programmers call a piece of text a string.
example:
  SELECT id FROM customers
  WHERE name = 'Pat Zhao';
see: equals, number

id: number
term: number
also: numbers, digit, digits, whole number
section: beg.values
def: A value that you write with digits and without quote marks. Quote marks are for text.
example:
  SELECT make FROM vehicles
  WHERE year = 2014;
see: string-literal, equals

id: task-words
term: task words
also: find, return, show, only
section: beg.tasks
def: Words that come back in every task. Select, find and return all ask for a query. All columns means the star, and a part such as "whose status is Open" becomes the test.
example:
  SELECT vehicle_id FROM work_orders
  WHERE status = 'In Progress';
see: star, where, from

id: column-type
term: type of a column
also: column type, data type, types, integer, strict
section: beg.values
def: The kind of value a column was made for, such as TEXT or INTEGER, a whole number. SQLite takes it as a wish and can store other values there too, unless the table is STRICT. Most other databases refuse them.
example:
  plates
  code TEXT | wheels INTEGER
  ----------+---------------
  A7        | 4
see: column, number, string-literal

id: sql-comment
term: comment
also: comments, two dashes, --
section: beg.clause-order
def: A note for people. It starts with two dashes, and SQL skips the rest of that line. Use it to say why you ask.
example:
  -- for the letter to Mazda
  SELECT year FROM vehicles
  WHERE make = 'Mazda';
see: clause-order, query

id: error-message
term: error message
also: error messages, syntax error, syntax, token
section: beg.errors
def: What the database says when it cannot answer a query. It names the word it does not know, or the word where it lost the thread. The mistake is there, or before it. Syntax is the grammar of a language.
error: no such column: modell
example:
  -- stops: no such column
  SELECT modell FROM vehicles;
see: empty-answer, schema

id: empty-answer
term: empty answer
also: no rows, zero rows
section: beg.errors
def: An answer without rows. It is no error: the query was good, and no row passed the test. If you expected some, look at the value. A capital letter is often the reason.
example:
  SELECT id FROM vehicles
  WHERE make = 'honda';
see: where, error-message, string-literal
