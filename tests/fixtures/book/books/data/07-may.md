## Read the list {#may.count}

This small project has two steps, and you build both alone. Each step has named checks. They look at what your program gives, never at how you wrote it.

The list of the coats is a file. Somebody typed it, so read it with care. This is how one line falls apart into its fields:

```python body id=one-line
line = "044;Mo ;blue"
ticket, name, note = line.split(";")
print(ticket, len(name.strip()))
```

```output
044 2
```

```widget cell id=count-coats
lang: python
title: Count the coats
task: Read coats.csv. Print each ticket and the number of letters of its name, without the blanks at both ends. Then print how many coats there are.
code:
  import csv
  with open("coats.csv", encoding="utf-8",
            newline="") as f:
      rows = list(csv.reader(f, delimiter=";"))
  print(len(rows), "coats")
key:
  import csv
  with open("coats.csv", encoding="utf-8-sig",
            newline="") as f:
      rows = list(csv.DictReader(f, delimiter=";"))
  for row in rows:
      name = row["name"].strip()
      print(row["ticket"], len(name))
  print(len(rows), "coats")
expect:
  007 3
  012 8
  031 3
  3 coats
check: Each coat has its line, and the number comes last
  rows: 4
check: Blanks are no letters
  row: 007 3
  row: 031 3
  known: The blank behind Ida was counted too. It is part of the text until you take it away.
    shows: 007 4
    from:
      import csv
      with open("coats.csv", encoding="utf-8-sig", newline="") as f:
          rows = list(csv.DictReader(f, delimiter=";"))
      for row in rows:
          print(row["ticket"], len(row["name"]))
      print(len(rows), "coats")
  ask: Which sign stands behind Ida in the file?
  example: load.blanks/not-the-same
check: The number of coats is right
  row: 3 coats
  known: The first line holds the names of the columns. It is no coat, and it was counted as one.
    shows: 4 coats
    from:
      with open("coats.csv", encoding="utf-8-sig") as f:
          print(len(f.readlines()), "coats")
known: The hidden mark still stands in front of the first name, so there is no column of the name ticket.
  shows: KeyError: 'ticket'*
  from:
    import csv
    with open("coats.csv", encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f, delimiter=";"):
            print(row["ticket"])
ask: What does each line of the file stand for, also the first?
idea: A file is read line by line. Take away what nobody sees before you count.
see: load.blanks
example: may.count/one-line
accept:
  print("007 3")
  print("012 8")
  print("031 3")
  print("3 coats")
reject:
  print("007 3")
  print("012 9")
  print("031 3")
  print("3 coats")
reject:
  print("007 3")
  print("012 8")
  print("look:")
  print("031 3")
  print("3 coats")
reject: print("x" * 3)
reject: print(undefined_name)
```

A text for your own assistant:

```text copy
You are a coach. Ask first:
  which check failed, and why?

Never write the answer & "no" code.
```

You can now read a list that somebody else typed, and count it.

```checkpoint
choose: What does the first line of the file hold?
  (x) The names of the columns | Yes. It is no coat.
  ( ) The first coat | The first coat is one line below.
choose: The count is right. What do you still not know?
  (x) Whether the values are right | Yes. A count says how many, and no more.
  ( ) How many coats there are | That is the one thing you know.
```

## A table that guards itself {#may.table}

The table raw_coats holds the lines of the file as they came. Your own table takes only clean ones, and it refuses a second coat on the same ticket. A rule in a table looks like this:

```sql body id=one-rule
CREATE TABLE hooks (hook INTEGER PRIMARY KEY);
INSERT INTO hooks VALUES (1), (2);
INSERT OR IGNORE INTO hooks VALUES (2);
SELECT COUNT(*) AS hooks FROM hooks;
```

```output
hooks
-----
2
```

```widget cell id=build-pegs
lang: sql
title: Build the table pegs
task: Make a table pegs with ticket and name. Fill it from raw_coats, without the blanks at both ends of a name. No ticket may stand there twice.
code:
  CREATE TABLE pegs (
    ticket TEXT, name TEXT);
key:
  CREATE TABLE pegs (
    ticket TEXT PRIMARY KEY, name TEXT);
  INSERT INTO pegs
  SELECT ticket, trim(name)
  FROM raw_coats;
check: Every coat is there
  run: SELECT ticket FROM pegs ORDER BY ticket;
  gives:
    007
    012
    031
  known: The table is there, and nobody has filled it yet.
    lacks: *
    from: CREATE TABLE pegs (ticket TEXT PRIMARY KEY, name TEXT);
check: No name ends in a blank
  run: SELECT DISTINCT name || '!' FROM pegs WHERE ticket <> '012' ORDER BY 1;
  gives: Ida!
  known: The name of ticket 007 went in as it was, with its blank.
    shows: Ida !
    from: CREATE TABLE pegs (ticket TEXT PRIMARY KEY, name TEXT); INSERT INTO pegs SELECT ticket, name FROM raw_coats;
  ask: What does a text keep at its end when nobody takes it away?
  see: load.blanks
  example: load.blanks/not-in-sql
check: A second coat on ticket 007 is refused
  run:
    INSERT OR IGNORE INTO pegs (ticket, name) VALUES ('007', 'Bo');
    SELECT ticket, trim(name) FROM pegs WHERE ticket = '007' ORDER BY 2;
  gives: 007 | Ida
  known: Nothing in your table says that a ticket is there only once, so Bo got in beside Ida.
    shows: 007 | Bo
    shows: 007 | Ida
    from: CREATE TABLE pegs (ticket TEXT, name TEXT); INSERT INTO pegs SELECT ticket, trim(name) FROM raw_coats;
known: The table pegs is filled before it is made.
  shows: *no such table: pegs*
  from: INSERT INTO pegs SELECT ticket, trim(name) FROM raw_coats;
known: The query starts itself again and again, and nothing in it says when to stop.
  shows: no end*
  from: WITH RECURSIVE a(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM a) SELECT COUNT(*) FROM a;
ask: What must be true of a ticket, so that it names one coat?
idea: First make the table with its rule, then fill it with a SELECT.
see: tables.tickets
example: may.table/one-rule
reject: CREATE TABLE pegs (ticket TEXT PRIMARY KEY, name TEXT); INSERT INTO pegs SELECT ticket, trim(name) FROM raw_coats WHERE line < 4;
reject: CREATE TABLE coats (ticket TEXT PRIMARY KEY, name TEXT);
reject: CREATE TABLE pegs (ticket TEXT PRIMARY KEY, name TEXT); INSERT INTO pegs VALUES ('007', 'Ida'), ('012', 'Mo'), ('031', 'Ida');
needs: These rows were typed by hand. The task is to take them from raw_coats, so that tomorrow's file works too.
  raw_coats
```

You can now build a table that refuses what it must not hold.

```checkpoint
choose: Why does the table have a rule, when the file has no double today?
  (x) Tomorrow it may have one | Yes. The rule stays awake when you do not.
  ( ) The rule sorts the coats | It only says what may go in.
choose: What does trim take away?
  (x) The blanks at both ends | Yes, and nothing in between.
  ( ) Every blank | The ones between two words stay.
```
