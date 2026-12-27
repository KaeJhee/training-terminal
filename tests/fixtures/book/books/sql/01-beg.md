## What a table is {#beg.tables}

A garage writes its cars in a list. Each line is one car.

Such a list is a [[table]]. Ask for all of a small one like this:

```sql body id=names
SELECT id, name
FROM mechanics
WHERE id < 4;
```

```output
id | name
---+---------------
1  | Dave Kim
2  | Emily Ross
3  | Frank Castillo
```

The words above the line are the names of the columns.

```widget anatomy id=ask
code: SELECT name FROM mechanics;
piece: SELECT name | the columns | What you want to see.
piece: FROM mechanics | the table | Where it stands.
piece: ; | the semicolon | The end of the question.
```

A name that is not there stops everything:

```sql body id=no-such error="no such table: planes"
SELECT * FROM planes;
```

```widget cell id=own-question
title: Ask for something else
task: Show the names of all mechanics who repair brakes.
code:
  SELECT name FROM mechanics
  WHERE specialty = 'Engines';
key: SELECT name FROM mechanics WHERE specialty = 'Brakes';
expect: Grace Park
hint: Change the word between the quote marks. It starts with a capital letter.
```

You can now read a table and ask for some of its columns.

```checkpoint
choose: What is one line of a table?
  (x) One thing, such as one car | Yes. And each column is a fact about it.
  ( ) One kind of fact | That is a column.
fill: Fill the gap to get the names.
  code: SELECT [[1]] FROM mechanics;
  blank: name | the column
  why: The word behind SELECT says which column you want.
```

## Keeping some rows {#beg.filters}

You want the new cars only, so you hold a ruler against the list.

A [[filter]] looks at each row and keeps it or drops it:

```sql body id=newer
SELECT make, year FROM vehicles
WHERE id <= 4 AND year > 1996;
```

```output
Nissan | 2020
Toyota | 1998
```

```widget scene id=keep follows=newer
title: WHERE keeps some rows
step: Four cars stand in the list.
  line: 1
  table vehicles make year
    Nissan 1996
    Nissan 2020
    Toyota 1998
    Honda 1995
step: The test looks at the year of each row. Rows that fail it leave.
  line: 2
  table vehicles
    where year > 1996
step: What is left is the answer.
  line: 2
  table result make year
    Nissan 2020 new
    Toyota 1998 new
```

Two lists can be read side by side:

```widget scene id=side-by-side
title: Two lists, one answer
step: Car 4 belongs to customer 3. The number stands in both lists.
  table vehicles id customer_id make
    4 3 Honda read
    5 4 Mazda
  table customers id name
    3 "Marcus Okafor" read
    4 "Yuki Tanaka"
step: So the two rows make one new row.
  table vehicles
  table customers
  table result make name
    Honda "Marcus Okafor" new
```

You can write a list of your own, and take rows out of it:

```sql item id=shelf
CREATE TABLE shelf (
  jam TEXT,
  jars INTEGER
);
INSERT INTO shelf VALUES
  ('plum', 4),
  ('fig', NULL);
```

```sql body id=count-shelf uses=shelf
SELECT jam, jars FROM shelf;
```

```output
plum | 4
fig | NULL
```

Never forget the test when you delete:

```sql danger id=all-gone uses=shelf
DELETE FROM shelf;
```

```widget predict id=how-many
title: How many rows?
prompt: Which rows come back?
code:
  SELECT id FROM vehicles
  WHERE id > 1 AND id < 4;
option: 2 3 (x)
  why: Yes. Both tests must hold.
option: 1 2 3 4
  why: The signs have no line under them, so 1 and 4 stay out.
```

```widget spot id=order
prompt: Which line has the mistake?
code:
  SELECT name
  WHERE id > 5
  FROM mechanics;
answer: 3
why: FROM stands before WHERE.
```

The book brings a small table of its own, called jars:

```sql body id=price-tags
SELECT printf('%02d', id) AS id,
  price, '007' AS code
FROM jars WHERE id < 3;
```

```output
id | price | code
---+-------+-----
01 | 3.50  | 007
02 | 4.00  | 007
```

```widget cell id=plum-jars
title: Find the plum jam
task: Show the numbers of all jars with plum jam.
code:
  SELECT id FROM jars
  WHERE jam = 'fig';
key: SELECT id FROM jars WHERE jam = 'plum';
accept: SELECT id FROM jars WHERE jam LIKE 'plum' ORDER BY id DESC;
reject: SELECT jam FROM jars WHERE jam = 'plum';
expect:
  1
  3
coach: ^\s*SELECT\s+jam => That shows the jam. The task asks for the numbers.
miss: Look at the word between the quote marks.
```

```widget predict id=how-many-come
prompt: How many rows come back?
code: SELECT jam FROM jars;
asks: rows
answer: 3
why: There is no WHERE, so every row comes.
```

You can now keep the rows that you want.

```checkpoint
choose: What happens to a row that fails the test?
  ( ) It is deleted from the table | The table stays as it is.
  (x) It is left out of the answer | Yes. You only do not see it.
predict: Which number comes back?
  code: SELECT 7 / 2.0;
  answer: 3.5
  why: 2.0 has a point, so the answer may have one too.
```
