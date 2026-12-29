## One ticket, one coat {#tables.tickets}

A theatre keeps coats. Each guest gets a [[ticket]] with a number on it.

The cloakroom has a table with one row for each coat. The SQL book starts with such tables in <<sec:sql:beg.tables>>.

```sql item id=coats
CREATE TABLE coats (
  ticket TEXT PRIMARY KEY,
  colour TEXT
);
INSERT INTO coats VALUES
  ('007', 'red'),
  ('012', 'green');
```

```sql body id=all-coats uses=coats
SELECT ticket, colour
FROM coats
ORDER BY ticket;
```

```output
ticket | colour
-------+-------
007    | red
012    | green
```

The number is a text, so it keeps its zeros. Python loses them when you make a number of it:

```python item id=as-number
def as_number(ticket):
    return int(ticket)
```

```python body id=lost-zeros uses=as-number
for ticket in ["007", "012"]:
    print(as_number(ticket))
```

```output
7
12
```

```widget scene id=walk follows=lost-zeros
title: Where the zeros go
step: The first ticket is a text of three signs.
  line: 1
  box ticket str 007 new
step: As a number it is 7. The zeros mean nothing there.
  line: 2
  box ticket str 007 read
  screen 7
step: The second ticket loses one zero.
  line: 2
  box ticket str 012 read
  screen 12
```

```widget scene id=same-ticket
title: Two coats, one number
step: One coat hangs there, and another guest comes with the same number.
  table coats ticket colour
    "007" red
step: The table keeps the first coat and refuses the second.
  table coats
```

A second coat on ticket 007 stops the program:

```sql body id=twice uses=coats error="UNIQUE constraint failed"
INSERT INTO coats VALUES ('007', 'blue');
```

```widget anatomy id=key-line
lang: sql
code: ticket TEXT PRIMARY KEY
because: fragment
piece: ticket | the column | What it is called.
piece: TEXT | the type | A text keeps its zeros.
piece: PRIMARY KEY | the rule | No two rows may have the same one.
```

```widget anatomy id=number-line uses=as-number
lang: python
code: print(as_number("007"))
piece: print | the name | Shows something on the screen.
piece: (as_number("007")) | the brackets | What to show stands in here.
```

```widget predict id=how-many
lang: sql
prompt: How many rows come back?
code:
  SELECT ticket
  FROM (SELECT '007' AS ticket
        UNION SELECT '7');
asks: rows
answer: 2
why: As texts, 007 and 7 are different.
```

```widget predict id=as-numbers
lang: python
prompt: What does this print?
code: print(int("007") == int("7"))
answer: True
also: yes => Yes, they are the same. Python writes it as True.
wrong: False => As numbers they are the same.
why: Both are the number 7.
```

Now it is your turn, once in each language.

```widget cell id=hang-up
lang: sql
title: Hang up one more coat
task: Give the blue coat ticket 031, with its zero.
code:
  CREATE TABLE coats (
    ticket TEXT, colour TEXT);
  INSERT INTO coats VALUES
    (31, 'blue');
  SELECT ticket, colour FROM coats;
key:
  CREATE TABLE coats (
    ticket TEXT, colour TEXT);
  INSERT INTO coats VALUES
    ('031', 'blue');
  SELECT ticket, colour FROM coats;
reject: SELECT '031', 'blue';
reject: INSERT INTO coats VALUES ('031' 'blue');
needs: The coat has to hang in the table. Leave the last line as it is, so that it shows the table.
  SELECT ticket, colour FROM coats;
expect: 031 | blue
coach: \(\s*0?31\s*, => Without quote marks it is a number, and a number has no zero in front.
syntax: '\s*' => Between two values goes a comma.
miss: Look at the ticket. A text stands between quote marks.
hint: Only the value of the ticket changes.
```

```widget cell id=three-signs
lang: python
title: Give the zeros back
task: Show ticket 7 with three signs, as it is printed on the paper.
code:
  ticket = 7
  print(ticket)
key:
  ticket = 7
  print(str(ticket).zfill(3))
accept: print("007")
reject: print("07")
reject: print(str(7).zfill(3)
expect: 007
coach: zfill\(2\) => That makes two signs. The paper has three.
syntax: \([^)]*\)[^)]*\([^)]*\)$ => Two brackets open one after the other, and only one closes.
miss: Three signs, with zeros in front.
hint: A text has a tool that fills it with zeros from the left. It is called zfill.
```

```widget cell id=look-around
lang: python
code: print("007" + "012")
```

You can now keep a number that is a name, with all its zeros.

```checkpoint
choose: Why is a ticket number a text?
  (x) Nobody counts with it | Yes. It is a name made of digits.
  ( ) A text is shorter | The length does not matter here.
fill: Fill the gap so that the zeros stay.
  lang: python
  code: ticket = [[1]]
  blank: "007" or '007' | the ticket
  wrong: 007 => Python refuses a number that starts with zeros.
  why: Between quote marks it is a text.
predict: Which value comes back?
  lang: sql
  code: SELECT '007';
  answer: 007
  why: A text comes back as it is.
```
