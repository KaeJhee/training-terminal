id: primary-key
term: primary key
also: primary keys
section: int.keys
def: The column that says which row is meant, in our tables always id. No two rows share it, so other tables can point at a row by its number.
example:
  SELECT name FROM clerks
  WHERE id = 3;
see: foreign-key, row, schema

id: foreign-key
term: foreign key
also: foreign keys
section: int.keys
def: A column that holds the key of a row, mostly in another table. Many rows may hold the same number. SQLite checks that the row exists only if you switch this on.
example:
  SELECT claimant, clerk_id
  FROM claims;
see: primary-key, join, null

id: qualified-name
term: full column name
also: qualified name, table name in front, ambiguous column name
section: int.keys
def: A column with its table in front and a dot between: finds.id. You need it when two tables in one query have a column of the same name.
example:
  SELECT stations.name FROM stations
  WHERE stations.id = 2;
see: table-alias, column, join

id: join
term: JOIN
also: INNER JOIN, ON, fan-out, row fan-out
section: int.join
def: Puts two tables side by side. ON says which rows belong together, and each pair gives one row. A row with two partners comes twice, and one without a partner is left out.
example:
  SELECT claims.id, clerks.name
  FROM claims JOIN clerks
    ON clerks.id = claims.clerk_id;
see: foreign-key, left-join, table-alias

id: join-chain
term: chain of joins
also: join chain, three tables
section: int.three-tables
def: One JOIN after another. Each takes the rows made so far and adds the columns of one more table. Three tables need two of them.
example:
  SELECT s.name FROM claims c
  JOIN finds f ON f.id = c.find_id
  JOIN stations s
    ON s.id = f.station_id;
see: join, table-alias, foreign-key

id: table-alias
term: table alias
also: table aliases, short name for a table
section: int.three-tables
def: A short name for a table, for one query. It stands behind the name of the table, with or without AS. Once it is there, the full name no longer works.
example:
  SELECT s.name
  FROM stations s
  WHERE s.platforms > 2;
see: qualified-name, column-alias, join

id: group-by
term: GROUP BY
also: bare column, bare columns, piles
section: int.groups
def: Puts rows with the same value into one pile, and gives one row for each pile. A column beside the aggregate should be one that you group by. Other columns come from any row of the pile, or are refused.
example:
  SELECT found_on, COUNT(*)
  FROM finds
  GROUP BY found_on;
see: aggregate, having, count-star

id: having
term: HAVING
section: int.having
def: Tests the piles that GROUP BY has made, and keeps the ones with a yes. An aggregate may stand in it. Tests on single rows belong in WHERE, which works earlier.
example:
  SELECT colour FROM finds
  GROUP BY colour
  HAVING COUNT(*) = 2;
see: group-by, where, aggregate

id: left-join
term: LEFT JOIN
also: RIGHT JOIN, FULL JOIN, rows without a partner, unmatched rows
section: int.left-join
def: Keeps every row of the left table. A row without a partner gets NULL in the columns of the right one. With IS NULL on the right key, only the rows without a partner are left.
example:
  SELECT k.name, c.fee
  FROM clerks k LEFT JOIN claims c
    ON c.clerk_id = k.id;
see: join, null, count-star
