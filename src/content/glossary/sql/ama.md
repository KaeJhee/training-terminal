id: and-condition
term: AND, OR and NOT
also: AND, OR, NOT, two tests, brackets in a test, logic order
section: ama.and-or
def: AND keeps a row when both tests say yes, OR when at least one does. NOT turns a yes and a no round. AND is worked out before OR, unless round brackets say otherwise.
example:
  SELECT id FROM vehicles
  WHERE (make = 'Mazda'
         OR make = 'Honda')
    AND year > 1995;
see: where, in-list

id: between
term: BETWEEN
also: range with both ends
section: ama.ranges
def: Keeps the values from a lower end to a higher one, and both ends belong to it. The AND in the middle is a part of it. With the ends the wrong way round, nothing is found.
example:
  SELECT thing FROM finds
  WHERE worth BETWEEN 10 AND 50;
see: comparison, and-condition, in-list

id: in-list
term: IN
also: list of values
section: ama.ranges
def: Keeps a value that stands in a list. The list has round brackets, and commas between its values. It is short for several tests with = and OR between them.
example:
  SELECT name FROM stations
  WHERE platforms IN (1, 4);
see: and-condition, equals, between

id: iso-date
term: date as text
also: dates, year month day, YYYY-MM-DD
section: ama.ranges
def: A day written as 2026-03-05: year, month, day, with every digit. As a text it sorts and compares in the right order of time. SQLite has no type of its own for dates.
example:
  SELECT id FROM finds
  WHERE found_on < '2026-03-04';
see: string-literal, between, column-type

id: like-pattern
term: LIKE
also: NOT LIKE, pattern, patterns, percent sign, underscore, wildcard
section: ama.patterns
def: Compares a text with a pattern. In the pattern, % stands for any piece of text, also none, and _ for exactly one character. NOT LIKE keeps the texts that do not fit.
example:
  SELECT name FROM clerks
  WHERE name LIKE '% Oakes';
see: case-folding, equals, string-literal

id: case-folding
term: big and small letters in a search
also: case folding, ignoring capitals
section: ama.patterns
def: In SQLite, = sees the difference between A and a, and LIKE does not, for the letters a to z. Other databases differ. LOWER() on the column works everywhere: it makes small letters first.
example:
  SELECT id FROM finds
  WHERE LOWER(thing) = 'umbrella';
see: like-pattern, scalar-function

id: null
term: NULL
also: IS NULL, IS NOT NULL
section: ama.null
def: The sign for a value that is not there. It is not 0, and not an empty text. A test such as = never says yes to it. Ask with IS NULL instead.
example:
  SELECT id FROM vehicles
  WHERE customer_id IS NULL;
see: where, equals, unknown-value

id: unknown-value
term: unknown
also: unknown value, neither yes nor no, third answer
section: ama.null
def: What a test such as = says when a value in it is NULL: neither yes nor no. WHERE keeps only a clear yes, so the row is left out. NOT in front does not change that.
example:
  SELECT thing FROM finds
  WHERE NOT worth > 30;
see: null, where, truth-value

id: scalar-function
term: function
also: functions, UPPER, LOWER, LENGTH
section: ama.functions
def: A tool with a name and round brackets. You put a value in, and get another one back. UPPER, LOWER and LENGTH work on each row alone: five rows go in, and five come out.
example:
  SELECT LOWER(name), LENGTH(name)
  FROM clerks;
see: aggregate, round, concatenation

id: concatenation
term: joining texts
also: ||, two bars
section: ama.functions
def: The sign || puts two texts together, with nothing between them. If you want a space there, join one in as well. If one piece is NULL, the whole text is NULL.
example:
  SELECT name || ' (clerk)'
  FROM clerks;
see: string-literal, null, scalar-function

id: round
term: ROUND
also: rounding, digits after the point
section: ama.functions
def: Rounds a number to as many digits after the point as you say. SQLite adds no zeros for show: 2.5 with two digits stays 2.5.
example:
  SELECT id, ROUND(worth / 7.0, 1)
  FROM finds;
see: scalar-function, integer-division, aggregate

id: aggregate
term: aggregate
also: aggregates, aggregate function, SUM, AVG, MIN, MAX, average
section: ama.aggregates
def: A function that presses many rows into one value: SUM, AVG, MIN, MAX and COUNT. It leaves NULL out, but COUNT(*) counts every row. With no value at all, it gives NULL, and only COUNT gives 0.
example:
  SELECT MIN(found_on), MAX(worth)
  FROM finds;
see: count-star, null, scalar-function

id: limit
term: LIMIT
also: OFFSET, top few, first rows
section: ama.limit
def: Cuts the answer off after so many rows. It comes last, after the sorting. Without ORDER BY nobody promises which rows you get. OFFSET skips some rows first.
example:
  SELECT claimant FROM claims
  ORDER BY claimed_on, id
  LIMIT 2;
see: order-by, row-order

id: case-when
term: CASE
also: WHEN, ELSE, CASE WHEN
section: ama.case
def: Picks a value for each row. The tests after WHEN are asked in order, and the first yes counts. ELSE takes the rest, and END closes it. Without ELSE the rest gets NULL.
example:
  SELECT id, CASE WHEN fee > 2
    THEN 'dear' ELSE 'fair' END
  FROM claims;
see: truth-value, null, column-alias

id: truth-value
term: truth value
also: truth values, yes or no as a number
section: ama.case
def: What a test gives when you look at it as a value. SQLite writes 1 for yes and 0 for no, PostgreSQL true and false. With NULL in it, a test such as > gives NULL.
example:
  SELECT name, platforms > 1
  FROM stations;
see: where, case-when, unknown-value
