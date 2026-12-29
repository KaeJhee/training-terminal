## Blanks at both ends {#load.blanks}

The list of the coats comes from a file that somebody typed. Some names have a [[blank]] too many, and nobody sees it.

```python body id=not-the-same
print("Ida" == "Ida ")
print("Ida" == "Ida ".strip())
```

```output
False
True
```

A database compares every sign too:

```sql body id=not-in-sql
SELECT 'Ida' = 'Ida ' AS same,
  'Ida' = TRIM('Ida ') AS trimmed;
```

```output
same | trimmed
-----+--------
0    | 1
```

```widget spot id=too-early
lang: python
prompt: This should show Ida! without a gap. Which line has the mistake?
code:
  name = "Ida "
  name.strip()
  print(name + "!")
answer: 2
because: wrong result
output: Ida!
why: strip gives a new text back, and nobody keeps it here.
fixed: name = name.strip()
```

```widget spot id=wrong-side
lang: sql
prompt: Which line has the mistake?
code:
  SELECT 'Ida'
  WHERE 'Ida ' = TRIM('Ida ';
answer: 2
why: One bracket never closes.
fixed: WHERE 'Ida' = TRIM('Ida ');
```

This is how the file begins:

```file name=coats.csv rows=1-3 marks
```

A long answer is shown as text:

```file name=answers.csv ids=Q2,Q1 version=2,1 fields=question,answer with=cases.csv
```

```widget cell id=hidden-mark
lang: python
title: Read the first name
task: Print the first line of the file without its hidden mark.
code:
  with open("coats.csv", encoding="utf-8") as f:
      print(ascii(f.readline().strip()))
key:
  with open("coats.csv", encoding="utf-8-sig") as f:
      print(ascii(f.readline().strip()))
accept:
  with open("coats.csv", "rb") as f:
      text = f.read()[3:].decode("utf-8")

  print(ascii(text.splitlines()[0]))
reject:
  with open("coats.csv", encoding="utf-8") as f:
      print(f.readline().strip()[2:])
reject: print("ticket")
expect: 'ticket;name;note'
coach: \[2:\] => The mark is one sign long, not two.
miss: The mark is still there, or more than the mark is gone.
hint: One name for the encoding ends in sig.
```

```widget cell id=trim-names
lang: sql
title: The same in the table
task: Show each ticket with its name and an exclamation mark. No blank may stand between them.
code:
  SELECT ticket, name FROM raw_coats
  WHERE name LIKE 'Ida%'
  ORDER BY line;
key:
  SELECT ticket, TRIM(name) || '!' FROM raw_coats
  WHERE name LIKE 'Ida%'
  ORDER BY line;
reject:
  SELECT ticket, name || '!'
  FROM raw_coats
  WHERE name LIKE 'Ida%'
  ORDER BY line;
expect:
  007 | Ida!
  031 | Ida!
coach: TRIM\(ticket\) => That is the ticket. The name has the blank.
miss: Look between the name and the exclamation mark.
```

You can now take away what nobody sees before you compare two names.

```checkpoint
spot: Which line has the mistake?
  lang: python
  code:
    name = " Ida"
    print(nam.strip())
  answer: 2
  fixed: print(name.strip())
  why: The name is name, with an e.
choose: What does strip take away?
  ( ) All blanks | The ones between two words stay.
  (x) The blanks at both ends | Yes, and nothing in between.
```
