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
