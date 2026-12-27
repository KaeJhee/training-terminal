id: table
term: table
also: tables
section: beg.tables
def: A list with a name. Every row is one thing, and every column is one kind of fact.
example: SELECT * FROM mechanics;
see: filter

id: filter
term: filter
also: filters
section: beg.filters
def: A test that each row must pass to be in the answer.
example:
  SELECT name FROM mechanics
  WHERE specialty = 'Brakes';
see: table
