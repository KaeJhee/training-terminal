## Test first, then convert {#clean.numbers}

Winnie hires out instruments, and she wants to add up the fees of March. Her system is the Desk. Her father Cuthbert has the Store, a scanner that beeps when a case leaves. Their files lie here as they came, all text, in tables that begin with `raw_`. The column `line`, the place in the file, is ours.

From the SQL book you need chapter 3, from <<sec:sql:ama.and-or|AND and OR>> on. Then <<sec:sql:int.groups|GROUP BY>>, <<sec:sql:int.having|HAVING>>, <<sec:sql:exp.exists|EXISTS>>, <<sec:sql:exp.union|UNION ALL>>, <<sec:sql:exp.windows|OVER>>, <<sec:sql:exp.ranking|ROW_NUMBER>>, <<sec:sql:exp.partitions|PARTITION BY>> and <<sec:sql:mas.cte|WITH>>. The Python pages need chapter 2 here.

`CAST` makes a number of a text. In SQLite, the database of this book, it never complains, and that is the trouble.

```sql body id=cast-traps
SELECT
  CAST('1,240.00' AS INTEGER)
    AS a,
  CAST('' AS INTEGER) AS b,
  CAST('n/a' AS INTEGER) AS c;
```

```output
a | b | c
--+---+--
1 | 0 | 0
```

[[cast|CAST]] reads from the left and stops at the first sign that does not fit. So the comma makes 1 of `1,240.00`. An empty text is 0, and so is `n/a`, a fee that nobody knows.

### First the test

Convert only what is all digits. In May, somebody typed a word:

```sql body id=only-digits
SELECT ref, pieces,
  CASE WHEN pieces <> ''
    AND pieces NOT GLOB '*[^0-9]*'
    THEN CAST(pieces AS INTEGER)
  END AS n
FROM raw_desk_may
WHERE line >= 9;
```

```output
ref   | pieces | n
------+--------+-----
H307  | 5      | 5
H308  | two    | NULL
H309  | 1      | 1
H310  | 2      | 2
H311  | 1      | 1
```

[[glob|GLOB]] compares a text with a pattern, as <<sec:sql:ama.patterns|LIKE>> does. For it, a star is any gap, and square brackets are one sign out of a list.

```widget anatomy id=no-other-sign
lang: sql
title: A test for digits
code: NOT GLOB '*[^0-9]*'
because: fragment
piece: NOT GLOB | does not look like | It turns the answer round.
piece: '* | a gap | Anything may stand in front.
piece: [^0-9] | one sign | Because of the ^, one that is no digit.
piece: *' | a gap | Anything may follow.
```

A <<sec:sql:ama.case|CASE>> without `ELSE` gives NULL to every text that fails. Keep the old text beside it, so that a person can look.

```widget predict id=p-minus-five
lang: sql
title: Three texts, one test
prompt: Three texts take the test: `-5`, an empty one, and `12`. 1 means that a text passes, 0 that it fails. Type the three results, with a `|` between them.
code:
  SELECT
    '-5' NOT GLOB '*[^0-9]*' AS a,
    '' NOT GLOB '*[^0-9]*' AS b,
    '12' NOT GLOB '*[^0-9]*' AS c;
answer: 0 | 1 | 1
accept: 0|1|1
wrong: 0 1 1 => Those are the results. Put a | between them.
wrong: 0|0|1 => Look for a wrong sign in the empty text. There is none.
wrong: 1|0|1 => A minus is no digit.
wrong: 1|1|1 => A minus is no digit.
miss: Look for a sign that is no digit, in one text after the other.
why: The minus is no digit. An empty text has no wrong sign in it, so it passes. That is why the query above also asks for `<> ''`.
```

### Then the repair

The Desk puts a comma between the thousands, always. So `replace` may take it out:

```sql body id=comma-out
SELECT ref, fee,
  replace(fee, ',', '') AS plain
FROM raw_desk_may
WHERE line IN (4, 5);
```

```output
ref  | fee      | plain
-----+----------+--------
H303 | 25.00    | 25.00
H304 | 1,100.00 | 1100.00
```

That is a [[repair-or-guess|repair]]: you could read the rule aloud to Winnie. Anything else is a guess.

An amount ends in a point and two digits. For `GLOB`, that is `'*[0-9].[0-9][0-9]'`. But the star lets `ca. 45.00` pass, so test the front, too. `substr(fee, 1, length(fee) - 3)` is the fee without its last three signs.

Then take out the point, and you have <<sec:data:tables.types|cents>>.

```widget cell id=fee-to-cents
lang: sql
title: The fees of March
task: A late line comes in first. Turn the fees of the lines 4, 6, 10 and 15 of raw_desk into cents. A fee that is no amount becomes NULL. Show ref and cents, the highest first.
code:
  INSERT INTO raw_desk VALUES
    (15, 'H117', '0012',
     '30/03/2026', '31/03/2026',
     '1', 'ca. 45.00');
  SELECT ref,
    CAST(fee AS INTEGER) * 100
      AS cents
  FROM raw_desk
  WHERE line IN (4, 6, 10, 15)
  ORDER BY cents DESC, ref;
key:
  INSERT INTO raw_desk VALUES
    (15, 'H117', '0012',
     '30/03/2026', '31/03/2026',
     '1', 'ca. 45.00');
  WITH plain AS (
    SELECT line, ref,
      replace(fee, ',', '') AS fee
    FROM raw_desk)
  SELECT ref,
    CASE WHEN fee
        GLOB '*[0-9].[0-9][0-9]'
      AND substr(fee, 1,
        length(fee) - 3)
        NOT GLOB '*[^0-9]*'
      THEN CAST(replace(fee, '.', '')
        AS INTEGER)
    END AS cents
  FROM plain
  WHERE line IN (4, 6, 10, 15)
  ORDER BY cents DESC, ref;
accept: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN fee GLOB '[0-9]*' THEN CAST(ROUND(CAST(replace(fee, ',', '') AS REAL) * 100) AS INTEGER) END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
accept: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN fee <> '' AND replace(replace(fee, ',', ''), '.', '') NOT GLOB '*[^0-9]*' THEN CAST(replace(replace(fee, ',', ''), '.', '') AS INTEGER) END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CAST(replace(replace(fee, ',', ''), '.', '') AS INTEGER) AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN fee GLOB '[0-9]*' THEN CAST(replace(fee, ',', '') AS INTEGER) * 100 END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN fee <> 'n/a' THEN CAST(replace(fee, '.', '') AS INTEGER) END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN fee GLOB '*[0-9].[0-9][0-9]' AND replace(fee, '.', '') NOT GLOB '*[^0-9]*' THEN CAST(replace(fee, '.', '') AS INTEGER) END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN fee <> '' AND fee NOT GLOB '*[^0-9]*' THEN CAST(fee AS INTEGER) * 100 END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN replace(replace(fee, ',', ''), '.', '') NOT GLOB '*[^0-9]*' THEN CAST(replace(replace(fee, ',', ''), '.', '') AS INTEGER) * 100 END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN replace(replace(fee, ',', ''), '.', '') NOT GLOB '*[^0-9]*' THEN replace(replace(fee, ',', ''), '.', '') END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN fee GLOB '*[0-9].[0-9][0-9]' THEN CAST(replace(replace(fee, ',', ''), '.', '') AS INTEGER) END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN fee <> 'n/a' THEN CAST(replace(replace(fee, ',', ''), '.', '') AS INTEGER) END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reject: SELECT 'H103', 124000 UNION ALL SELECT 'H105', 8250 UNION ALL SELECT 'H108', NULL UNION ALL SELECT 'H117', NULL;
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'n/a'); SELECT ref, CASE WHEN fee <> 'n/a' THEN CAST(replace(replace(fee, ',', ''), '.', '') AS INTEGER) END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
needs: The cents are right. Now let the query work them out from raw_desk.
  FROM raw_desk
needs: The cents are right. But the late line has to come in as it was, with the fee ca. 45.00: it is there to test your rule.
  'ca. 45.00'
expect:
  H103 | 124000
  H105 | 8250
  H108 | NULL
  H117 | NULL
coach: ^(?![\s\S]*'\.'\s*,)(?![\s\S]*[Ss][Uu][Bb][Ss][Tt][Rr])[\s\S]*\[\^0-9\] => Every fee is NULL now, because the point is no digit either. Test what stands in front of it.
coach: ^(?=[\s\S]*'\.'\s*,)[\s\S]*\)\s*\*\s*100 => Leave the times 100 out. Without its point, 82.50 is 8250 already. With it, CAST loses the 50 cents.
coach: ^(?![\s\S]*[Rr][Ee][Aa][Ll])[\s\S]*\)\s*\*\s*100 => CAST stops at the point, so 82.50 has lost its 50 cents.
coach: ^(?![\s\S]*[Cc][Aa][Ss][Tt])[\s\S]*'\.'\s*, => Your cents are still a text, so 124000 stands below 8250. CAST makes a number of them.
coach: ^(?=[\s\S]*[Cc][Aa][Ss][Tt]\s*\()(?![\s\S]*\b([Cc][Aa][Ss][Ee]|[Nn][Uu][Ll][Ll][Ii][Ff]|[Ii][Ii][Ff]|[Gg][Ll][Oo][Bb]|[Ll][Ii][Kk][Ee])\b) => H108 is free of charge now. n/a means that nobody knows, and 0 means that it cost nothing.
coach: ^(?![\s\S]*','\s*,)[\s\S]*\[\^ => H103 has a fee, and your test turns it away: the comma is no digit. Take it out before you test.
coach: ^(?![\s\S]*','\s*,)[\s\S]*'\.'\s*, => H103 costs one cent now. CAST stops at the comma of 1,240.00, so take the comma out first.
coach: ^(?![\s\S]*\[\^)[\s\S]*('\*\[0-9\]\.|'n/a') => H117 is free of charge now. Your test lets ca. 45.00 pass, so look at the front as well.
miss: Check the comma of H103, the 50 cents of H105, the n/a of H108 and the ca. of H117.
hint: Step one takes the comma out. Step two tests what is left, and converts it.
```

You can now turn a text into a number, and only when it is one.

### In Snowflake

[[snowflake|Snowflake]] stops when a `CAST` cannot work. `TRY_CAST` gives NULL instead. For a fee, take the comma out first: `TRY_TO_NUMBER(REPLACE(x, ',', ''), 10, 2)`. That keeps two digits behind the point. Without the 2, 98.77 becomes 99.

```checkpoint
choose: What does `CAST('n/a' AS INTEGER)` give in SQLite?
  ( ) NULL | That would be honest. But you only get it with a test of your own.
  (x) 0 | Yes, and that is a lie. Nobody said that it was free.
  ( ) An error | SQLite does not complain here.
choose: A text fails your test. What goes into the column of numbers?
  (x) NULL, and the old text stays beside it | Yes. Then somebody can look.
  ( ) 0 | That is a number, and it counts in every sum.
  ( ) The digits that you can find | That is a guess.
```

## The lost zeros {#clean.ids}

An ID is text, you know that from <<sec:data:tables.types>>. A spreadsheet does not. Somebody opened the card index in one, and it wanted to help. It took `0044` for a number and wrote 44. Now the Zoë Arklow Trio has a card that belongs to nobody.

May you put the zeros back? Only if you know how long the number was. Winnie prints the card numbers herself, and they have four digits, always. This [[fixed-length|fixed length]] allows the repair.

The trick is to hang four zeros in front and keep the last four signs. `substr(x, -4)` does that: with a minus, it counts from the end.

```sql body id=four-digits
WITH seen(id) AS (VALUES
  ('0031'), ('12'), ('10044'),
  ('n/a'), (''))
SELECT id,
  substr('0000' || id, -4)
    AS blind,
  CASE WHEN id <> ''
    AND id NOT GLOB '*[^0-9]*'
    AND length(id) <= 4
    THEN substr('0000' || id, -4)
  END AS careful
FROM seen;
```

```output
id    | blind | careful
------+-------+--------
0031  | 0031  | 0031
12    | 0012  | 0012
10044 | 0044  | NULL
n/a   | 0n/a  | NULL
      | 0000  | NULL
```

`WITH seen(id) AS (VALUES ...)` is a small table that you type in yourself. Its one column is called `id`.

Look at the column `blind`. It pads whatever comes. But `10044` has lost its first digit, and now it is the card of the trio. The empty text has become 0000, a band that nobody has met.

So test first, as in <<sec:data:clean.numbers>>. Is there something? Is it all digits? Has it no more than four signs? Then pad.

In the task, <<sec:sql:exp.union|UNION ALL>> hangs three typed rows below the cards. The last line says `IS NOT`. That is a `<>` that can also compare with NULL.

```widget cell id=pad-the-cards
lang: sql
title: Three cards typed in a hurry
task: Winnie's card numbers have four digits, always. Three cards were typed in today, on the lines 11 to 13. Repair the ids by the rule. An id that the rule cannot mend becomes NULL. Show line, old id and new id, only where the two differ.
code:
  WITH typed AS (
    SELECT line, id FROM raw_cards
    UNION ALL
    VALUES (11, '10044'),
      (12, ''), (13, '58')),
  fixed AS (
    SELECT line, id,
      substr('0000' || id, -4)
        AS new_id
    FROM typed)
  SELECT line, id, new_id
  FROM fixed
  WHERE new_id IS NOT id;
key:
  WITH typed AS (
    SELECT line, id FROM raw_cards
    UNION ALL
    VALUES (11, '10044'),
      (12, ''), (13, '58')),
  fixed AS (
    SELECT line, id,
      CASE WHEN id <> ''
        AND id NOT GLOB '*[^0-9]*'
        AND length(id) <= 4
        THEN substr('0000' || id, -4)
      END AS new_id
    FROM typed)
  SELECT line, id, new_id
  FROM fixed
  WHERE new_id IS NOT id;
accept: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CASE WHEN id GLOB '[0-9][0-9][0-9][0-9]' THEN id WHEN id GLOB '[0-9][0-9]' THEN '00' || id END AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id IS NOT id;
reject: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CASE WHEN id <> '' THEN substr('0000' || id, -4) END AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id IS NOT id;
reject: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CASE WHEN length(id) <= 4 THEN substr('0000' || id, -4) END AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id IS NOT id;
reject: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CAST(id AS INTEGER) AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id IS NOT id;
reject: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CASE WHEN length(id) = 2 THEN substr('0000' || id, -4) END AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id IS NOT id;
reject: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id END AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id IS NOT id;
reject: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CASE WHEN id <> '' AND length(id) <= 4 THEN substr('0000' || id, -4) END AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id <> id;
reject: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id IS NOT id;
reject: SELECT 8, '44', '0044' UNION ALL SELECT 11, '10044', NULL UNION ALL SELECT 12, '', NULL UNION ALL SELECT 13, '58', '0058';
reject: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CASE WHEN id = '44' THEN '0044' WHEN line < 11 THEN id END AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id IS NOT id;
needs: The ids are right. Now let the query mend them, starting from raw_cards.
  FROM raw_cards
expect:
  8 | 44 | 0044
  11 | 10044 | NULL
  12 |  | NULL
  13 | 58 | 0058
coach: (=|[Ww][Hh][Ee][Nn])\s*'44'|\bline\s*[=<>] => That mends one card by name. But 58 is too short as well: pad every id that the rule can mend.
coach: \bid\s*(<>|!=)\s*new_id|new_id\s*(<>|!=)\s*id => The lines 11 and 12 are gone, because <> with a NULL never says yes. Write IS NOT again.
coach: [Cc][Aa][Ss][Tt]\s*\(\s*id => A number cannot hold zeros in front. Work with the text.
coach: [Ee][Ll][Ss][Ee]\s+id\b => ELSE id keeps what the rule cannot mend. 10044 and the empty one must become NULL.
coach: [Ll][Ee][Nn][Gg][Tt][Hh]\s*\(\s*id\s*\)\s*(=\s*2|<\s*4|<=\s*3)|^(?![\s\S]*[Ll][Ee][Nn][Gg][Tt][Hh])[\s\S]*'\[0-9\]\[0-9\]'\s*[Tt][Hh][Ee][Nn] => 0007 was a good id, and now it is NULL. An id that has its four digits must pass your test, too.
coach: ^(?![\s\S]*[Ll][Ee][Nn][Gg][Tt][Hh])[\s\S]*(<>|!=)\s*'' => The empty one is right now. 10044 has lost its first digit and become 0044, and that is another band. Test the length before you cut.
coach: ^(?![\s\S]*(<>|!=)\s*'')[\s\S]*[Ll][Ee][Nn][Gg][Tt][Hh]\s*\(\s*id\s*\)\s*<= => The long one is right now. But the empty text has become 0000, a band that nobody knows.
miss: Look at the lines 11 and 12. Does the rule say how to mend them?
hint: Three questions come before the padding. The text above asks them.
```

### When there is no rule

```widget spot id=s-lockers
lang: sql
title: Whose locker?
prompt: The lockers at the station have three or four digits. 712 and 0712 are two lockers, and this query counts one. Which line needs a repair?
code:
  WITH lockers(id) AS (VALUES
    ('712'), ('0712'))
  SELECT COUNT(DISTINCT
    substr('0000' || id, -4)
  ) AS n
  FROM lockers;
answer: 4
fixed: id
because: wrong result
output:
  2
why: With two lengths, 712 may be whole already. Leave such numbers as they are.
```

### When the digits are gone

A spreadsheet can do worse. It may save a long number in a short form. Here `printf` writes that form:

```sql body id=gone-for-good
SELECT
  printf('%.5E', 555010100001)
    AS a,
  printf('%.5E', 555010199999)
    AS b;
```

```output
a           | b
------------+------------
5.55010E+11 | 5.55010E+11
```

This is [[scientific-notation|scientific notation]]: 5.5501, multiplied by ten eleven times. Two different numbers look the same now. The other digits are gone, and no query brings them back. So ask for a new file, with the numbers as text.

You can now put lost zeros back when a rule allows it, and leave them alone when none does.

### In Snowflake

`LPAD(id, 4, '0')` puts the zeros in front for you. But it also cuts a longer text down to four signs. So test the length first there too.

```checkpoint
choose: The numbers of a club have 3 to 5 digits. May you pad 712?
  ( ) Yes, to four digits | Why four? It may have had five.
  ( ) Yes, to five digits | It may have been short from the start.
  (x) No | Right. It may be whole already.
choose: What makes the repair safe for Winnie's cards?
  (x) The numbers always have four digits | Yes. That is a rule, and Winnie keeps it.
  ( ) Most of them have four digits | Most is no rule. The others would be guessed.
  ( ) 44 looks too short | It looks so to us. Only the rule knows.
```

## What the eye does not see {#clean.lookalikes}

Cuthbert looks for H102. It is there, he can see it. His program says that it is not. Who is right? Ask Python to show every sign, also the shy ones.

```python body id=four-strangers
import unicodedata
ref = 'H102'
for odd in ('H102\u00a0',
            'H10\uff12',
            'H102\u200b',
            'H1O2'):
    nice = unicodedata.normalize(
        'NFKC', odd).strip()
    print(ascii(odd), nice == ref)
```

```output
'H102\xa0' True
'H10\uff12' True
'H102\u200b' False
'H1O2' False
```

`ascii` writes a sign that is not plain English as a code. So you see four [[look-alike|look-alikes]] of H102. The first ends in a no-break space, which looks like a space and is another sign. In the second, the 2 is an extra wide one. The third ends in a space without any width. The fourth has the letter O in place of the zero.

<<sec:python:ama.strings|strip>> cuts the spaces off, also the no-break one. The wide 2 needs [[normalisation]]: `normalize` with `'NFKC'` turns special signs into plain ones. The other two stay strangers. An O is a perfectly good letter, only not here.

```widget scene id=five-cells
title: One sign too many
step: This is what you see. Four signs.
  row "on the screen" H 1 0 2
step: This is what Python compares. The fifth sign is a space.
  row "on the screen" H 1 0 2
  row "in the file" H 1 0 2 space!read
step: strip takes it away. Now the two are equal.
  row "on the screen" H 1 0 2
  row "in the file" H 1 0 2
```

### Say what is allowed

Nobody has a list of all strangers. So say what a good ref looks like. It is an H and three digits, always. Python's module `re` tests a text against such a [[pattern]]:

- `[0-9]` is one digit, and `{3}` behind it means three of them
- `re.fullmatch('H[0-9]{3}', ref)` wants the whole text to fit. If it does not, you get None, and that counts as False

May you turn the O into a 0? Behind the H only digits can stand. So yes, there it is a rule. The first sign is `ref[:1]`, and the piece behind it is `ref[1:]`. But `H1031` has one digit too many, and nobody can say which. Leave it to a person.

Now put that into a <<sec:python:ama.functions|function>>.

```widget cell id=mend-the-ref
lang: python
title: A ref, or None
task: Finish clean_ref. Cut the spaces, use capitals, and read an O among the digits as 0. If the result is not an H and three digits, return None.
code:
  import re

  def clean_ref(text):
      ref = text.strip()
      return ref

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
key:
  import re

  def clean_ref(text):
      ref = text.strip().upper()
      ref = ref[:1] + ref[1:].replace('O', '0')
      if re.fullmatch('H[0-9]{3}', ref):
          return ref
      return None

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
accept:
  import re

  def clean_ref(text):
      ref = text.strip().upper()
      ref = ref[:1] + ref[1:].replace('O', '0')
      if re.fullmatch('H[0-9]{3}', ref):
          return ref
      return None

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(f'{ascii(text)} {ascii(clean_ref(text))}')
reject:
  import re

  def clean_ref(text):
      ref = text.strip().upper()
      ref = ref[:1] + ref[1:].replace('O', '0')
      if re.match('H[0-9]{3}', ref):
          return ref
      return None

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
reject:
  import re

  def clean_ref(text):
      ref = text.strip().upper()
      if re.fullmatch('H[0-9]{3}', ref):
          return ref
      return None

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
reject:
  import re

  def clean_ref(text):
      ref = text.strip().upper().replace('O', '0')
      return ref[:4]

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
reject:
  import re

  def clean_ref(text):
      ref = text.strip().upper()
      ref = ref[:1] + ref[1:].replace('O', '0')
      if re.fullmatch('H[0-9]{3}', ref):
          return ref
      return 'None'

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
reject:
  import re

  def clean_ref(text):
      ref = text.strip().upper()
      ref = ref[0] + ref[1:].replace('O', '0')
      if re.fullmatch('H[0-9]{3}', ref):
          return ref
      return None

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
reject:
  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  answers = ["'H102'", "'H106'", "'H103'", None, None, None, "'H102'",
               "'H110'"]
  for text, answer in zip(texts, answers):
      print(ascii(text),
            answer)
reject:
  import re

  def clean_ref(text):
      ref = text.strip().upper()
      ref = ref[:1] + ref[1:].replace('O', '0')
      if re.fullmatch('H[0-9]{3}' ref):
          return ref
      return None

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
reject:
  import re

  def clean_ref(text):
      ref = text.strip().upper()
      ref = ref.replace('H1O3', 'H103')
      if re.fullmatch('H[0-9]{3}', ref):
          return ref
      return None

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
reject:
  def clean_ref(text):
      return text

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  answers = ["'H102'", "'H106'", "'H103'", None, None, None, "'H102'", "'H110'"]
  for text, answer in zip(texts, answers):
      print(ascii(text), answer)
needs: The output is right. Now let clean_ref make it: put the loop at the end back as it was.
  def clean_ref(
needs: The output is right. Now let clean_ref make it: put the loop at the end back as it was.
  in texts
expect:
  'H102' 'H102'
  'h106 ' 'H106'
  'H1O3' 'H103'
  '' None
  'H1031' None
  'Horn' None
  'H102\xa0' 'H102'
  'H11O' 'H110'
coach: ['"]H1O3['"]\s*(,|:)\s*['"]H103|=\s*['"]H1O3 => That mends one ref by name. But H11O has an O among its digits, too: make every one of them a 0.
coach: [Rr][Ee][Tt][Uu][Rr][Nn]\s+['"]None['"] => In quotes, None is a text of four letters. Without them it is the real nothing.
coach: ^(?![\s\S]*\bif\s+(not|len|text|ref\s*(:|==|!=)))[\s\S]*\b(ref|text)\[0\] => The empty text has no first sign, so ref[0] stops there. ref[:1] takes one sign if there is one.
coach: re\.match\s*\(\s*r?['"][^'"$]*['"] => match looks at the start only, so H1031 slips through. fullmatch wants the whole text to fit.
coach: \[\s*0?\s*:\s*4\s*\] => Cutting H1031 to four signs makes it H103, and that is another hire. That is a guess.
coach: ^(?![\s\S]*(replace|translate|sub\s*\())[\s\S]*fullmatch => H1O3 is lost. Among the digits, an O can only be a 0.
coach: ^(?![\s\S]*(upper|IGNORECASE))[\s\S]*fullmatch => h106 is lost. Make capitals of it before you test.
syntax: match\s*\(\s*r?['"][^'"]*['"]\s+\w => A comma is missing between the pattern and the text.
miss: Follow one text at a time. What is left of it, and does all of it fit the pattern?
hint: First tidy the text, then mend what stands behind the first sign. Test at the very end.
```

You can now find what the eye misses, and test an ID against its pattern.

```checkpoint
choose: Why may an O behind the H become a 0?
  lang: python
  (x) Only a digit can stand there | Yes. The pattern of a ref allows nothing else.
  ( ) The two look alike | So they do. But in a name, the O would be right.
  ( ) Python does not know the letter O | It knows it well. The two are different signs.
choose: The ref in the file is `H1031`. What does a good program do?
  lang: python
  ( ) It cuts it to `H103` | That is another hire, and a guess.
  (x) It returns None | Yes. Then a person can look.
  ( ) It drops the line | Then nobody will ever look.
```

## The third of April, or the fourth of March {#clean.dates}

A hire goes out on 03/04/2026. Winnie reads the third of April. A cousin from overseas reads the fourth of March, and turns up with an empty van. Python reads whatever you tell it to:

```python body id=two-readings
from datetime import datetime
text = '03/04/2026'
for form in ('%d/%m/%Y',
             '%m/%d/%Y'):
    day = datetime.strptime(
        text, form)
    print(day.date())
```

```output
2026-04-03
2026-03-04
```

`strptime` reads a day by a [[date-form|date form]]: `%d` is the day, `%m` the month, `%Y` the year. Both forms work here, and one of them is wrong. This text alone cannot tell you which.

### Look for proof

```widget predict id=p-over-twelve
lang: sql
title: Which row gives it away?
prompt: The query looks for a first number above 12. Which ref comes back?
code:
  WITH some(ref, out) AS (VALUES
    ('H105', '10/03/2026'),
    ('H107', '17/03/2026'),
    ('H101', '02/03/2026'))
  SELECT ref FROM some
  WHERE CAST(substr(out, 1, 2)
    AS INTEGER) > 12;
answer: H107
wrong: H105 => 10 can be a day, and October too.
wrong: H101 => 2 can be a day, and February too.
why: There is no month 17. So this row has the day first.
```

One row proves it for the whole file, if one system wrote the whole file. The Desk did. So decide once: here the day comes first. Do not let a program try one form and then the other, line by line. It would mix them without a word.

If a day is not in the calendar, `strptime` stops with a ValueError. You know how to <<sec:python:exp.exceptions|catch>> one.

```widget cell id=desk-days
lang: python
title: Days that never were
task: The Desk writes the day first. Read the column `out` in desk.csv. Print the ref and the text of each day that does not exist, and then the number of good ones.
code:
  import csv
  from datetime import datetime
  good = 0
  with open('desk.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(f):
          day = datetime.strptime(
              r['out'], '%d/%m/%Y')
          good += 1
  print(good, 'good')
key:
  import csv
  from datetime import datetime
  good = 0
  with open('desk.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(f):
          try:
              day = datetime.strptime(
                  r['out'], '%d/%m/%Y')
              good += 1
          except ValueError:
              print(r['ref'], r['out'])
  print(good, 'good')
reject:
  import csv
  from datetime import datetime
  good = 0
  with open('desk.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(f):
          try:
              day = datetime.strptime(
                  r['out'], '%m/%d/%Y')
              good += 1
          except ValueError:
              print(r['ref'], r['out'])
  print(good, 'good')
reject:
  import csv
  from datetime import datetime
  good = 0
  with open('desk.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(f):
          try:
              day = datetime.strptime(
                  r['out'], '%d/%m/%Y')
          except ValueError:
              print(r['ref'], r['out'])
          good += 1
  print(good, 'good')
reject:
  import csv
  from datetime import datetime
  good = 0
  with open('desk.csv',
            encoding='utf-8',
            newline='') as f:
      try:
          for r in csv.DictReader(f):
              day = datetime.strptime(
                  r['out'], '%d/%m/%Y')
              good += 1
      except ValueError:
          print(r['ref'], r['out'])
  print(good, 'good')
reject:
  print('H109 31/02/2026')
  print('12 good')
needs: The lines are right. Now let the program find them in desk.csv.
  'desk.csv'
expect:
  H109 31/02/2026
  12 good
coach: ^(?![\s\S]*\btry\b) => One day is not in the calendar, and the program stops there. Say what should happen then.
coach: %m/%d => Month first, six days fail. Six of the other seven are wrong now, and say nothing.
coach: \btry:\s*(with|for|f\s*=)\b => The loop ends at the bad day, so the hires behind it are never read. Put the try inside the loop.
coach: except(?![\s\S]*\belse\b)[^\n]*\n[\s\S]*good\s*(\+=|=\s*good) => The bad day is counted as good too. Move the counting into the try.
miss: One line for each bad day, with ref and text. Then the number of good ones.
hint: Which line can stop? It goes into the try, and the counting with it.
```

### SQLite rolls on

No Python? Go on from here. SQLite does not stop at a day that never was. It rolls a day 29, 30 or 31 on into the next month. A day 32 or a month 13 gives NULL. No error comes either way.

```sql body id=sqlite-rolls
WITH iso AS (
  SELECT ref,
    substr(out, 7) || '-' ||
    substr(out, 4, 2) || '-' ||
    substr(out, 1, 2) AS day
  FROM raw_desk)
SELECT ref, day,
  date(day) AS read_as,
  date(day) IS day AS same
FROM iso
WHERE ref IN ('H109', 'H110');
```

```output
ref  | day        | read_as    | same
-----+------------+------------+-----
H109 | 2026-02-31 | 2026-03-03 | 0
H110 | 2026-03-24 | 2026-03-24 | 1
```

`substr(out, 4, 2)` takes two signs, from the fourth on. The pieces go together in the order that <<sec:data:tables.types|sorts by time>>. Then `date` reads 31 February as 3 March. So an [[impossible-day|impossible day]] turns into a wrong one. Compare the two: `date(day) IS day` says 0 if anything has moved, and for a day 32 as well. A NULL passes, because `IS` finds NULL and NULL equal. An empty text does not: here it becomes `--`. So <<sec:data:clean.blanks|make it NULL>> first.

You can now decide the form of a date for a whole file, and catch a day that does not exist.

### In Snowflake

Write `TRY_TO_DATE(x, 'DD/MM/YYYY')`. It gives NULL for a text that it cannot read. Always give the form. Without it, and with the usual settings, a date with slashes is read month first.

```checkpoint
choose: A file has one line, with `03/04/2026`. Which day is it?
  ( ) The third of April | It may be. What proves it?
  (x) Nobody can tell from this | Yes. Ask whoever wrote it.
  ( ) The fourth of March | It may be. What proves it?
choose: May a program try the day first, and then the month first?
  lang: python
  (x) No, it would mix the two | Yes. And nobody would hear of it.
  ( ) Yes, one of them will fit | Often both fit. Then the first one wins, right or wrong.
choose: What does `date('2026-02-31')` give in SQLite?
  ( ) An error | It has no such error.
  ( ) The last day of February | It does not stop there. It goes on counting.
  (x) A day in March | Yes, 3 March.
```

## The van that left tomorrow {#clean.moments}

The hire of H104 begins on 6 March. The scanner says that its case left on the 5th. "The scanner is never wrong", says Cuthbert. Lorcan drove the van, and he remembers it well: it was past midnight. All of them are right.

```sql body id=late-van
SELECT substr(left_at, 12)
    AS left_at,
  date(left_at) AS utc_day,
  date(left_at, '+1 hour')
    AS our_day
FROM raw_store
WHERE scan = '504';
```

```output
left_at | utc_day    | our_day
--------+------------+-----------
23:20Z  | 2026-03-05 | 2026-03-06
```

The scanner wrote `2026-03-05T23:20Z`, and `substr` shows the time alone. The `Z` stands for [[utc|UTC]], the one clock that the whole world shares. In winter our own clock is one hour ahead of it. That hour is the [[offset]]. You know `date` from <<sec:data:clean.dates>>. With `'+1 hour'` it moves the time first, and then it takes the day. 23:20 and an hour is 00:20, and that is tomorrow.

```widget scene id=two-clocks
title: One van, two clocks
step: Lorcan shuts the doors. Both clocks show the same day.
  lane UTC "5 March, 22:40"
  lane here "5 March, 23:40"
step: The church strikes twelve. Here a new day begins.
  lane UTC "5 March, 23:00"
  lane here "6 March, 00:00" new
step: The scanner beeps, and the van leaves. One moment, two days.
  lane UTC "5 March, 23:20" read
  lane here "6 March, 00:20" read
```

So [[moment-and-day|a moment and a day]] are two things. The moment is the same for everybody. The day depends on where you stand. Keep the moment in UTC, as it came, and put your own day beside it.

### Not all year

Our clocks go forward on 29 March, one day after the last scan in the March file. So one hour is right for that whole file. In May it is two. An offset is how far a clock is from UTC, in hours and sometimes minutes too. A time zone is more: it is the rule of a place, and it knows which offset holds on which day.

```widget cell id=may-nights
lang: sql
title: Night trips in May
task: In May our clock is two hours ahead of UTC. A late scan comes in first. Show the scans in raw_store_may whose own day is not the UTC day: scan, UTC day, our day.
code:
  INSERT INTO raw_store_may VALUES
    (14, '613', '',
     '2026-05-29T22:30Z', '1');
  SELECT scan,
    date(left_at) AS utc_day,
    date(left_at, '+1 hour')
      AS our_day
  FROM raw_store_may;
key:
  INSERT INTO raw_store_may VALUES
    (14, '613', '',
     '2026-05-29T22:30Z', '1');
  SELECT scan,
    date(left_at) AS utc_day,
    date(left_at, '+2 hours')
      AS our_day
  FROM raw_store_may
  WHERE date(left_at)
    <> date(left_at, '+2 hours');
reject: INSERT INTO raw_store_may VALUES (14, '613', '', '2026-05-29T22:30Z', '1'); SELECT scan, date(left_at), date(left_at, '+1 hour') FROM raw_store_may WHERE date(left_at) <> date(left_at, '+1 hour');
reject: INSERT INTO raw_store_may VALUES (14, '613', '', '2026-05-29T22:30Z', '1'); SELECT scan, date(left_at), date(left_at, '-2 hours') FROM raw_store_may WHERE date(left_at) <> date(left_at, '-2 hours');
reject: INSERT INTO raw_store_may VALUES (14, '613', '', '2026-05-29T22:30Z', '1'); SELECT scan, date(left_at), date(left_at, '+2h') FROM raw_store_may WHERE date(left_at) <> date(left_at, '+2h');
reject: INSERT INTO raw_store_may VALUES (14, '613', '', '2026-05-29T22:30Z', '1'); SELECT scan, date(left_at), date(left_at, '+2 hours') FROM raw_store_may WHERE scan = '602';
reject: SELECT '602', '2026-05-04', '2026-05-05' UNION ALL SELECT '613', '2026-05-29', '2026-05-30';
needs: The rows are right. Now let the query find them in raw_store_may.
  FROM raw_store_may
expect:
  602 | 2026-05-04 | 2026-05-05
  613 | 2026-05-29 | 2026-05-30
coach: '\s*([+-]\d:?\d*|[+-]?\d+\s*[Hh][Rr]?[Ss]?)\s*' => SQLite does not know that shift, and gives NULL. Write the word out, as in +1 hour.
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee]) => Those are all the scans. Keep only the ones with two different days.
coach: scan\s*(=|[Ii][Nn]\s*\()\s*'?6 => That names the scan by hand, and the late one is missing. Compare the two days.
coach: [Ww][Hh][Ee][Rr][Ee][\s\S]*\+0?1 hour => Nothing at all? One hour is for winter. In May it is two.
coach: -\s*0?2 hour => Our clock is ahead of UTC, so the hours are added.
miss: The scan, the UTC day, our day. The last two must differ.
hint: You need our day twice: once to show it, once to compare it.
```

### The last day of the month

```widget predict id=p-last-day
lang: sql
title: Is that still March?
prompt: A case left on 31 March, in the morning. 1 means yes. What comes back?
code:
  SELECT '2026-03-31T10:05Z'
    BETWEEN '2026-03-01'
    AND '2026-03-31'
      AS is_in_march;
answer: 0
wrong: 1 => These are texts. Which is longer, the day alone or the day with a time?
why: The day with a time behind it sorts after the day alone. So it lies past the end.
```

With times, `BETWEEN` loses the last day. Ask for `>= '2026-03-01'` and `< '2026-04-01'`, and all of March is in, by the UTC clock. For our own March, turn each moment into our day first.

You can now turn a moment into the day that it was here.

### In Snowflake

`CONVERT_TIMEZONE('UTC', zone, t)::DATE` does both steps. You name the time zone by a place, such as `'Europe/Paris'`, and it knows about summer time. Here `t` is a timestamp without a zone, in UTC. If it carries a zone, leave out `'UTC'`.

```checkpoint
choose: A trip leaves at 23:20 UTC, and our clock is one hour ahead. Which day do we write?
  ( ) The day that UTC shows | At our door it was past midnight.
  (x) The next day | Yes. Here it was 00:20.
choose: Why does the March file need one hour, and the May file two?
  ( ) The scanner is slower in May | The scanner has kept to UTC all year.
  (x) In May we have summer time | Yes. UTC has no summer.
```

## Nothing has many names {#clean.blanks}

How do you write down nothing? In the card index somebody wrote `n/a`, somebody else drew a dash, and somebody left the place empty. All three meant that there is no phone number. For SQL they are three texts.

You could put in a 0. Here is what that does:

```sql body id=what-is-nothing
WITH fees(n) AS (
  VALUES (10), (NULL),
    (NULL), (20))
SELECT AVG(n) AS known,
  AVG(COALESCE(n, 0))
    AS with_zeros
FROM fees;
```

```output
known | with_zeros
------+-----------
15    | 7.5
```

Two of the four fees are not known. The average of the others is 15. With <<sec:sql:exp.coalesce|COALESCE>> the empty places became 0, and now the average is 7.5. Two fees that nobody knows count as free, and they pull the average down.

So turn every name for nothing into <<sec:sql:ama.null|NULL>>, and leave it there. Write the names down first, in a [[blank-list|blank list]]. Make one list for each column. A dash is nothing in `phone`, but it may mean something elsewhere. `NA` looks like nothing too, and it is the country code of Namibia.

```widget scene id=three-names
title: The list at work
step: Four cards. Only one of them has a phone.
  table phones id phone
    "0007" "555-0101"
    "0031" "n/a"
    "44" ""
    "0103" "-"
step: The list for this column has three entries. Each of them becomes NULL.
  table phones id phone
    "0007" "555-0101"
    "0031" NULL write
    "44" NULL write
    "0103" NULL write
```

### Two kinds of nothing

H107 has no day back. The instruments are still out, so there is no such day yet. H108 has no fee, because nobody wrote it down. The first does not apply, the second is not known. Both become NULL. If the difference matters, keep the reason in a column of its own.

`COUNT(phone)` leaves out NULL. But it counts every text, also a dash. A <<sec:sql:mas.cte|step>> of its own can tidy the column first, or a `CASE` inside the brackets.

```widget cell id=who-has-a-phone
lang: sql
title: Whom can Winnie call?
task: Count the cards in raw_cards, and those with a real phone. Three texts stand for nothing here: an empty one, n/a and a dash.
code:
  SELECT COUNT(*), COUNT(phone)
  FROM raw_cards;
key:
  SELECT COUNT(*),
    COUNT(CASE WHEN phone
      NOT IN ('', 'n/a', '-')
      THEN phone END)
  FROM raw_cards;
accept: SELECT COUNT(*), COUNT(NULLIF(NULLIF(NULLIF(phone, ''), 'n/a'), '-')) FROM raw_cards;
reject: SELECT COUNT(*), COUNT(NULLIF(phone, '')) FROM raw_cards;
reject: SELECT COUNT(*), COUNT(phone) FROM raw_cards WHERE phone NOT IN ('', 'n/a', '-');
reject: SELECT 9, 5;
needs: Both numbers are right. Now let the query count them in raw_cards.
  FROM raw_cards
expect:
  9 | 5
coach: [Ww][Hh][Ee][Rr][Ee] => The WHERE drops the cards too. Keep all cards, and count two ways.
coach: ^(?![\s\S]*('n/a'|'-'))[\s\S]*'' => The empty one is gone. n/a and the dash still count as phones.
miss: COUNT takes every text for a phone. Three texts have to become NULL first.
hint: A CASE without an ELSE gives NULL.
```

You can now give nothing one name, column by column, and keep zero apart from it.

### In Snowflake

When Snowflake loads a CSV file, a field with nothing at all between two commas becomes NULL, unless you say otherwise. The setting is `EMPTY_FIELD_AS_NULL`. Here it came in as an empty text.

```checkpoint
choose: Is one blank list enough for all columns?
  ( ) Yes, nothing is nothing | A dash in another column may have a meaning.
  (x) No, each column needs its own | Yes. Decide it column by column, and write it down.
choose: May the fee `n/a` become 0?
  ( ) Yes, then the sum works | SUM leaves NULL out by itself.
  (x) No, 0 says that it was free | Yes. And nobody has said that.
```

## The same row twice {#clean.doubles}

The Desk exported H105 twice. Nobody admits it. The goat was seen near the keyboard.

```sql body id=same-twice
SELECT ref,
  MIN(line) AS first_line,
  COUNT(*) AS n
FROM raw_desk
GROUP BY ref, band, out, back,
  pieces, fee
HAVING COUNT(*) > 1;
```

```output
ref  | first_line | n
-----+------------+--
H105 | 6          | 2
```

<<sec:sql:int.groups|GROUP BY>> makes a pile of all rows that agree in every column named. <<sec:sql:int.having|HAVING>> keeps the piles with more than one row. The column `line` is not in the list, because each line has a number of its own. What is left is an [[exact-copy|exact copy]]: two rows that say the same thing from end to end.

`MIN(line)` tells you which one came first. The two are equal, so either may go. We always keep the first, so that every run does the same. `SELECT DISTINCT` without the column `line` does it in one stroke, but then nobody can tell which line went.

Do this after the repairs of the last pages, not before. For SQLite, `H105` and `h105 ` are two different refs, so a space can hide a copy. Some other databases do not look at capitals. And write down which line went, and why.

### Not every double is a copy

Now look at the Store. The scanner has H105 twice, in the scans 505 and 506.

```widget predict id=p-two-trips
lang: sql
title: Two scans of H105
prompt: The query counts the trips and the different refs. Type both numbers, with a `|` between them.
code:
  SELECT COUNT(*) AS trips,
    COUNT(DISTINCT ref) AS refs
  FROM raw_store
  WHERE ref = 'H105';
answer: 2 | 1
accept: 2|1
wrong: 2 1 => Those are the numbers. Put a | between them.
wrong: 1|1 => `COUNT(*)` counts rows, and there are two.
wrong: 2|2 => Both rows say H105.
why: Two trips, and both have the same ref.
```

Winnie booked five pieces. One scan says 3 and the other says 2, so the van went twice. Throw one row away, and a part of the hire is missing. So before you remove a double, ask one question. Can both rows be true? If they can, they are two facts that look alike.

A <<sec:sql:int.join|JOIN>> doubles a row that finds two partners. `DISTINCT` would only hide that.

```widget cell id=true-copies
lang: sql
title: Copy, or another card?
task: Three new cards come in first. Which cards stand in raw_cards twice now, the same in every column but the line? Show the id and how often.
code:
  INSERT INTO raw_cards
    (line, id, name, phone, changed)
  VALUES
    (11, '0007',
     'Dapplewick School',
     '555-0101', '2026-03-01'),
    (12, '0058',
     'Pike, Perch and Sons',
     '555-0115', '2025-12-08'),
    (13, '0031',
     'Little Thunder Brass',
     'n/a', '2026-01-30');
  SELECT id, COUNT(*)
  FROM raw_cards
  GROUP BY id;
key:
  INSERT INTO raw_cards
    (line, id, name, phone, changed)
  VALUES
    (11, '0007',
     'Dapplewick School',
     '555-0101', '2026-03-01'),
    (12, '0058',
     'Pike, Perch and Sons',
     '555-0115', '2025-12-08'),
    (13, '0031',
     'Little Thunder Brass',
     'n/a', '2026-01-30');
  SELECT id, COUNT(*)
  FROM raw_cards
  GROUP BY id, name, phone, changed
  HAVING COUNT(*) > 1;
reject: INSERT INTO raw_cards (line, id, name, phone, changed) VALUES (11, '0007', 'Dapplewick School', '555-0101', '2026-03-01'), (12, '0058', 'Pike, Perch and Sons', '555-0115', '2025-12-08'), (13, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); SELECT id, COUNT(*) FROM raw_cards GROUP BY id HAVING COUNT(*) > 1;
reject: INSERT INTO raw_cards (line, id, name, phone, changed) VALUES (11, '0007', 'Dapplewick School', '555-0101', '2026-03-01'), (12, '0058', 'Pike, Perch and Sons', '555-0115', '2025-12-08'), (13, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); SELECT id, COUNT(*) FROM raw_cards GROUP BY id, name, phone HAVING COUNT(*) > 1;
reject: INSERT INTO raw_cards (line, id, name, phone, changed) VALUES (11, '0007', 'Dapplewick School', '555-0101', '2026-03-01'), (12, '0058', 'Pike, Perch and Sons', '555-0115', '2025-12-08'), (13, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); SELECT id, COUNT(*) FROM raw_cards GROUP BY line, id, name, phone, changed HAVING COUNT(*) > 1;
reject: INSERT INTO raw_cards (line, id, name, phone, changed) VALUES (11, '0007', 'Dapplewick School', '555-0101', '2026-03-01'), (12, '0058', 'Pike, Perch and Sons', '555-0115', '2025-12-08'), (13, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); SELECT id, COUNT(*) FROM raw_cards GROUP BY id, changed HAVING COUNT(*) > 1;
reject: INSERT INTO raw_cards (line, id, name, phone, changed) VALUES (11, '0007', 'Dapplewick School', '555-0101', '2026-03-01'), (12, '0058', 'Pike, Perch and Sons', '555-0115', '2025-12-08'), (13, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); SELECT id, COUNT(*) FROM raw_cards WHERE id = '0103';
reject: INSERT INTO raw_cards (line, id, name, phone, changed) VALUES (11, '0007', 'Dapplewick School', '555-0101', '2026-03-01'), (12, '0058', 'Pike, Perch and Sons', '555-0115', '2025-12-08'), (13, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); SELECT * FROM raw_cards;
reject: SELECT '0031', 2 UNION ALL SELECT '0103', 2;
reject: INSERT INTO raw_cards (line, id, name, phone, changed) VALUES (13, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); SELECT id, COUNT(*) FROM raw_cards GROUP BY id, changed HAVING COUNT(*) > 1;
needs: Both cards are right. Now let the query find them in raw_cards.
  FROM raw_cards
needs: Both cards are right. But the three new ones have to come in as they were: two of them are there to test your rule.
  (11, '0007',
   'Dapplewick School',
   '555-0101', '2026-03-01'),
  (12, '0058',
   'Pike, Perch and Sons',
   '555-0115', '2025-12-08'),
  (13, '0031',
expect:
  0031 | 2
  0103 | 2
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy][^;]*\bline\b => Every line has a number of its own, so with line no two rows are equal.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]\s+(id|1)\s*([Hh]|;|$) => 0012 has two cards with different phones. Those are two versions, not copies.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy](?![\s\S]*changed) => The two cards of the school are from different days, so they are no copies. Compare the column changed as well.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy](?![\s\S]*phone) => The two cards of 0058 have different phones, so they are no copies. Compare the column phone as well.
coach: [Ww][Hh][Ee][Rr][Ee]\s+(id|line|name)\s*(=|[Ii][Nn]) => That asks for one band by its number. Make piles of all cards, and let the query find the copies.
coach: ^(?![\s\S]*[Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]) => Those are all the cards. Put equal ones into one pile first, with GROUP BY.
coach: ^(?![\s\S]*[Hh][Aa][Vv][Ii][Nn][Gg]) => Those are all the piles. Keep those with more than one row.
miss: Two rows should be left, each with an id and a number.
hint: Which columns say something about the card? All of them must agree.
```

You can now tell a true copy from two facts that look alike.

```checkpoint
choose: Which columns must agree in an exact copy?
  ( ) The key | Two versions of one card have the same key.
  (x) All but the line number | Yes. The line is only the place in the file.
choose: A `JOIN` gives you too many rows. Does `DISTINCT` cure it?
  ( ) Yes, the doubles are gone | They are out of sight. Why did they come?
  (x) No, it hides the mistake | Yes. Look for the row that found two partners.
```

## Which one is right? {#clean.versions}

The Damp Squib Quartet has two cards. Both say 0012, and each has another phone number. One is from November, one from February. Which number does Winnie dial?

These are no copies. They are two [[version|versions]] of one card, and both were right once. You need one of them, chosen by a rule: the newest counts.

```sql body id=newest-first
SELECT line, id, phone, changed,
  ROW_NUMBER() OVER (
    PARTITION BY id
    ORDER BY changed DESC,
      line DESC
  ) AS n
FROM raw_cards
WHERE id IN ('0012', '0103');
```

```output
line | id   | phone    | changed    | n
-----+------+----------+------------+--
4    | 0012 | 555-0120 | 2026-02-19 | 1
3    | 0012 | 555-0102 | 2025-11-03 | 2
10   | 0103 | -        | 2026-02-25 | 1
9    | 0103 | -        | 2026-02-25 | 2
```

<<sec:sql:exp.ranking|ROW_NUMBER>> counts the cards, and <<sec:sql:exp.partitions|PARTITION BY>> starts again for each band. The newest day comes first, so the card to keep is always number 1.

Why does `line` stand in the order as well? The two cards of 0103 are from the same day. That is a tie. With the day alone, the database may put either of them first, and tomorrow the other one. No two rows have the same `line`, so it settles every tie. Here the later line wins, for it was written later. Always end such an order with a column like that.

Do not take the `MAX()` of each column. It could give you the phone of one card and the day of another.

```widget scene id=numbered-cards
title: One card for each band
step: Three cards of two bands. 0012 has two versions.
  table raw_cards line id changed
    3 "0012" "2025-11-03"
    4 "0012" "2026-02-19"
    7 "0058" "2025-12-08"
step: Each band gets its own count, and the newest card gets the 1.
  table numbered line id changed n
    3 "0012" "2025-11-03" 2
    4 "0012" "2026-02-19" 1
    7 "0058" "2025-12-08" 1
step: Keep every number 1. The older card stays in the raw table, and you can say why it is not here.
  table numbered line id changed n
    3 "0012" "2025-11-03" 2
    4 "0012" "2026-02-19" 1
    7 "0058" "2025-12-08" 1
    where n = 1
```

First repair, then choose. As long as one card says 44 and the other 0044, they are two bands for the database. <<sec:data:clean.ids>> has the repair.

```widget cell id=one-card-each
lang: sql
title: Six bands, six cards
task: A late card comes in first. Keep the newest card of each band, with its repaired id. If two are equally new, keep the later line. Show id and line, sorted by id.
code:
  INSERT INTO raw_cards VALUES
    (11, '58',
     'Pike, Perch and Sons',
     '555-0115', '2026-03-03');
  WITH numbered AS (
    SELECT line, id,
      ROW_NUMBER() OVER (
        PARTITION BY id
        ORDER BY changed) AS n
    FROM raw_cards)
  SELECT id, line
  FROM numbered
  WHERE n = 1
  ORDER BY id;
key:
  INSERT INTO raw_cards VALUES
    (11, '58',
     'Pike, Perch and Sons',
     '555-0115', '2026-03-03');
  WITH fixed AS (
    SELECT line, changed,
      CASE WHEN id GLOB '[0-9][0-9]'
        THEN '00' || id
        ELSE id END AS id
    FROM raw_cards),
  numbered AS (
    SELECT line, id,
      ROW_NUMBER() OVER (
        PARTITION BY id
        ORDER BY changed DESC,
          line DESC) AS n
    FROM fixed)
  SELECT id, line
  FROM numbered
  WHERE n = 1
  ORDER BY id;
reject: INSERT INTO raw_cards VALUES (11, '58', 'Pike, Perch and Sons', '555-0115', '2026-03-03'); WITH numbered AS (SELECT line, id, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM raw_cards) SELECT id, line FROM numbered WHERE n = 1 ORDER BY id;
reject: INSERT INTO raw_cards VALUES (11, '58', 'Pike, Perch and Sons', '555-0115', '2026-03-03'); WITH fixed AS (SELECT line, changed, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS id FROM raw_cards), numbered AS (SELECT line, id, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed, line DESC) AS n FROM fixed) SELECT id, line FROM numbered WHERE n = 1 ORDER BY id;
reject: INSERT INTO raw_cards VALUES (11, '58', 'Pike, Perch and Sons', '555-0115', '2026-03-03'); WITH fixed AS (SELECT line, changed, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS id FROM raw_cards), numbered AS (SELECT line, id, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line) AS n FROM fixed) SELECT id, line FROM numbered WHERE n = 1 ORDER BY id;
reject: INSERT INTO raw_cards VALUES (11, '58', 'Pike, Perch and Sons', '555-0115', '2026-03-03'); WITH numbered AS (SELECT line, substr('0000' || id, -4) AS id, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM raw_cards) SELECT id, line FROM numbered WHERE n = 1 ORDER BY id;
reject: INSERT INTO raw_cards VALUES (11, '58', 'Pike, Perch and Sons', '555-0115', '2026-03-03'); WITH fixed AS (SELECT line, changed, CASE WHEN id = '44' THEN '0044' ELSE id END AS id FROM raw_cards), numbered AS (SELECT line, id, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM fixed) SELECT id, line FROM numbered WHERE n = 1 ORDER BY id;
reject: SELECT '0007', 2 UNION ALL SELECT '0012', 4 UNION ALL SELECT '0031', 5 UNION ALL SELECT '0044', 6 UNION ALL SELECT '0058', 11 UNION ALL SELECT '0103', 10;
reject: INSERT INTO raw_cards VALUES (11, '0058', 'Pike, Perch and Sons', '555-0115', '2026-03-03'); WITH fixed AS (SELECT line, changed, CASE WHEN id = '44' THEN '0044' ELSE id END AS id FROM raw_cards), numbered AS (SELECT line, id, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM fixed) SELECT id, line FROM numbered WHERE n = 1 ORDER BY id;
needs: The cards are right. Now let the query choose them from raw_cards.
  FROM raw_cards
needs: The cards are right. But the late one has to come in as it was, with the id 58: it is there to test your rule.
  (11, '58',
expect:
  0007 | 2
  0012 | 4
  0031 | 5
  0044 | 6
  0058 | 11
  0103 | 10
coach: \bid\s*=\s*'44' => That mends 44 alone, by hand, and the late card says 58. Write the rule: two digits get two zeros.
coach: ^(?![\s\S]*('0|%0)) => 44 and 0044 are one band. Repair the id first, then number the cards.
coach: [Pp][Aa][Rr][Tt][Ii][Tt][Ii][Oo][Nn]\s+[Bb][Yy]\s+id\b[\s\S]*[Ff][Rr][Oo][Mm]\s+raw_cards => 0044 is there twice: you counted by the old id. Repair it one step earlier, then count.
coach: [Oo][Rr][Dd][Ee][Rr]\s+[Bb][Yy]\s+changed\s*([Aa][Ss][Cc]\s*)?[,)] => That keeps the oldest. Turn the days round with DESC.
coach: changed\s+[Dd][Ee][Ss][Cc]\s*,\s*line\s*([Aa][Ss][Cc]\s*)?\) => Nearly. The two cards of 0103 are equally new, and the task wants the later line.
coach: changed\s+[Dd][Ee][Ss][Cc]\s*\) => Two cards of 0103 are from the same day. Settle the tie.
miss: One row for each band: its repaired id, and the line of its newest card.
hint: It takes three steps: repair the ids, count within each band, keep number 1.
```

### When only the names are alike

Zoe and Zoë have one number after the repair, so the number decides. Without it you would have two names that are nearly the same, a [[near-double|near double]]. They may be one trio or two. A program may propose such a pair. A person decides.

You can now keep one row for each key, by a rule, and say what became of the others.

### In Snowflake

`QUALIFY ROW_NUMBER() OVER (...) = 1` tests the number in the same query. It saves you the extra step.

```checkpoint
choose: Why does `line` stand last in the order?
  ( ) To sort the answer | The order inside `OVER` only numbers the rows.
  (x) It settles the ties | Yes. No two rows have the same one.
choose: Why not take the `MAX()` of every column?
  (x) It can build a card that never existed | Yes. The name of one, the phone of another.
  ( ) `MAX()` does not work on text | It does. It takes the one that sorts last.
```

## From raw to clean {#clean.layers}

Winnie has no wish to do all these repairs by hand every month. She wants to press one button, and to know what became of each line.

So the repairs go in a row. The start is the <<sec:data:load.raw|raw table>>, which nobody ever changes. From it you make a second table, where every line is repaired:

```sql body id=staged-lines
CREATE TABLE staged AS
SELECT line,
  upper(trim(ref)) AS ref,
  CASE WHEN band GLOB '[0-9][0-9]'
    THEN '00' || band
    ELSE band END AS band,
  substr(out, 7) || '-' ||
    substr(out, 4, 2) || '-' ||
    substr(out, 1, 2) AS out
FROM raw_desk;
SELECT line, ref, band, out
FROM staged
WHERE line IN (5, 8, 11, 12);
```

```output
line | ref  | band | out
-----+------+------+-----------
5    | H104 | 0012 | 2026-03-06
8    | H106 | 0044 | 2026-03-12
11   | H109 | 0007 | 2026-02-31
12   | H110 | 0999 | 2026-03-24
```

[[create-table-as|CREATE TABLE ... AS]] makes a table out of the answer to a query. The gap behind `h106 ` is gone, and `12` has its zeros again. But H109 still goes out on 31 February, and no card has the number 0999. No rule can mend that.

### Repair first, then judge

A repair and a verdict are two steps. First mend every line as far as a rule goes. Only then judge what you see. Whoever judges too early turns a good line away because of a space.

```widget scene id=thirteen-lines
title: Where the 13 lines go
step: 13 lines arrive. They stay here as they came.
  tile raw "13 lines"
step: Every line is repaired. None is dropped yet.
  tile raw "13 lines"
  tile staged "13 lines" new
step: Now each line gets its verdict.
  tile raw "13 lines"
  tile staged "13 lines"
  tile clean "10 hires" new
  tile waiting "2, each with a reason" new
  tile copy "1, named too" new
```

The verdict is a `CASE` that gives the reason, and NULL if there is none. Without a reason, a line is clean. The test for the day is from <<sec:data:clean.dates>>. For the band, ask with <<sec:sql:exp.exists|NOT EXISTS>> whether a card is missing. In `cards`, the number of a band is the column `id`.

Of equal lines, the clean table takes the first, with `GROUP BY` and `MIN(line)` as in <<sec:data:clean.doubles>>. Every line that is not in it goes into `put_aside`. If such a line has no reason, it was a copy, and <<sec:sql:exp.coalesce|COALESCE>> writes that down.

```widget cell id=raw-to-clean
lang: sql
title: The verdict on March
task: desk_staged holds the 13 lines of March, repaired, and a late line comes in first. A day that does not exist has its reason already. Give the reason no such band to each line whose band has no row in cards. A card has its number in the column id. The answer must be 10 clean hires, and then every other line with its reason.
code:
  INSERT INTO desk_staged VALUES
    (15, 'H118', '0090',
     '2026-03-31', NULL, 1, 1500);
  CREATE TABLE judged AS
  SELECT *, CASE
      WHEN date(out) IS NOT out
        THEN 'no such day'
    END AS reason
  FROM desk_staged;
  CREATE TABLE clean_desk AS
  SELECT MIN(line) AS line, ref,
    band, out, back, pieces, cents
  FROM judged
  WHERE reason IS NULL
  GROUP BY ref, band, out, back,
    pieces, cents;
  CREATE TABLE put_aside AS
  SELECT line, ref,
    COALESCE(reason, 'exact copy')
      AS reason
  FROM judged
  WHERE line NOT IN (
    SELECT line FROM clean_desk);
  SELECT COUNT(*) FROM clean_desk;
  SELECT line, ref, reason
  FROM put_aside;
key:
  INSERT INTO desk_staged VALUES
    (15, 'H118', '0090',
     '2026-03-31', NULL, 1, 1500);
  CREATE TABLE judged AS
  SELECT *, CASE
      WHEN date(out) IS NOT out
        THEN 'no such day'
      WHEN NOT EXISTS (
        SELECT 1 FROM cards c
        WHERE c.id = band)
        THEN 'no such band'
    END AS reason
  FROM desk_staged;
  CREATE TABLE clean_desk AS
  SELECT MIN(line) AS line, ref,
    band, out, back, pieces, cents
  FROM judged
  WHERE reason IS NULL
  GROUP BY ref, band, out, back,
    pieces, cents;
  CREATE TABLE put_aside AS
  SELECT line, ref,
    COALESCE(reason, 'exact copy')
      AS reason
  FROM judged
  WHERE line NOT IN (
    SELECT line FROM clean_desk);
  SELECT COUNT(*) FROM clean_desk;
  SELECT line, ref, reason
  FROM put_aside;
accept: INSERT INTO desk_staged VALUES (15, 'H118', '0090', '2026-03-31', NULL, 1, 1500); CREATE TABLE judged AS SELECT *, CASE WHEN date(out) IS NOT out THEN 'no such day' WHEN band NOT IN (SELECT id FROM cards) THEN 'no such band' END AS reason FROM desk_staged; CREATE TABLE clean_desk AS SELECT MIN(line) AS line, ref, band, out, back, pieces, cents FROM judged WHERE reason IS NULL GROUP BY ref, band, out, back, pieces, cents; CREATE TABLE put_aside AS SELECT line, ref, COALESCE(reason, 'exact copy') AS reason FROM judged WHERE line NOT IN ( SELECT line FROM clean_desk); SELECT COUNT(*) FROM clean_desk; SELECT line, ref, reason FROM put_aside;
reject: INSERT INTO desk_staged VALUES (15, 'H118', '0090', '2026-03-31', NULL, 1, 1500); CREATE TABLE judged AS SELECT *, CASE WHEN date(out) IS NOT out THEN 'no such day' END AS reason FROM desk_staged; CREATE TABLE clean_desk AS SELECT MIN(line) AS line, ref, band, out, back, pieces, cents FROM judged WHERE reason IS NULL AND ref <> 'H110' GROUP BY ref, band, out, back, pieces, cents; CREATE TABLE put_aside AS SELECT line, ref, COALESCE(reason, 'exact copy') AS reason FROM judged WHERE line NOT IN ( SELECT line FROM clean_desk); SELECT COUNT(*) FROM clean_desk; SELECT line, ref, reason FROM put_aside;
reject: INSERT INTO desk_staged VALUES (15, 'H118', '0090', '2026-03-31', NULL, 1, 1500); CREATE TABLE judged AS SELECT *, CASE WHEN date(out) IS NOT out THEN 'no such day' WHEN NOT EXISTS ( SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' END AS reason FROM desk_staged; CREATE TABLE clean_desk AS SELECT line, ref, band, out, back, pieces, cents FROM judged WHERE reason IS NULL ; CREATE TABLE put_aside AS SELECT line, ref, COALESCE(reason, 'exact copy') AS reason FROM judged WHERE line NOT IN ( SELECT line FROM clean_desk); SELECT COUNT(*) FROM clean_desk; SELECT line, ref, reason FROM put_aside;
reject: INSERT INTO desk_staged VALUES (15, 'H118', '0090', '2026-03-31', NULL, 1, 1500); CREATE TABLE judged AS SELECT *, CASE WHEN date(out) IS NOT out THEN 'no such day' WHEN NOT EXISTS (SELECT 1 FROM cards WHERE band = band) THEN 'no such band' END AS reason FROM desk_staged; CREATE TABLE clean_desk AS SELECT MIN(line) AS line, ref, band, out, back, pieces, cents FROM judged WHERE reason IS NULL GROUP BY ref, band, out, back, pieces, cents; CREATE TABLE put_aside AS SELECT line, ref, COALESCE(reason, 'exact copy') AS reason FROM judged WHERE line NOT IN ( SELECT line FROM clean_desk); SELECT COUNT(*) FROM clean_desk; SELECT line, ref, reason FROM put_aside;
reject: INSERT INTO desk_staged VALUES (15, 'H118', '0090', '2026-03-31', NULL, 1, 1500); CREATE TABLE judged AS SELECT *, CASE WHEN date(out) IS NOT out THEN 'no such day' WHEN band NOT IN (SELECT band FROM cards) THEN 'no such band' END AS reason FROM desk_staged; CREATE TABLE clean_desk AS SELECT MIN(line) AS line, ref, band, out, back, pieces, cents FROM judged WHERE reason IS NULL GROUP BY ref, band, out, back, pieces, cents; CREATE TABLE put_aside AS SELECT line, ref, COALESCE(reason, 'exact copy') AS reason FROM judged WHERE line NOT IN ( SELECT line FROM clean_desk); SELECT COUNT(*) FROM clean_desk; SELECT line, ref, reason FROM put_aside;
reject: INSERT INTO desk_staged VALUES (15, 'H118', '0090', '2026-03-31', NULL, 1, 1500); CREATE TABLE judged AS SELECT *, CASE WHEN date(out) IS NOT out THEN 'no such day' WHEN ref = 'H110' THEN 'no such band' END AS reason FROM desk_staged; CREATE TABLE clean_desk AS SELECT MIN(line) AS line, ref, band, out, back, pieces, cents FROM judged WHERE reason IS NULL GROUP BY ref, band, out, back, pieces, cents; CREATE TABLE put_aside AS SELECT line, ref, COALESCE(reason, 'exact copy') AS reason FROM judged WHERE line NOT IN ( SELECT line FROM clean_desk); SELECT COUNT(*) FROM clean_desk; SELECT line, ref, reason FROM put_aside;
reject: INSERT INTO desk_staged VALUES (15, 'H118', '0090', '2026-03-31', NULL, 1, 1500); CREATE TABLE judged AS SELECT *, CASE WHEN date(out) IS NOT out THEN 'no such day' WHEN band = '0999' THEN 'no such band' END AS reason FROM desk_staged; CREATE TABLE clean_desk AS SELECT MIN(line) AS line, ref, band, out, back, pieces, cents FROM judged WHERE reason IS NULL GROUP BY ref, band, out, back, pieces, cents; CREATE TABLE put_aside AS SELECT line, ref, COALESCE(reason, 'exact copy') AS reason FROM judged WHERE line NOT IN ( SELECT line FROM clean_desk); SELECT COUNT(*) FROM clean_desk; SELECT line, ref, reason FROM put_aside;
reject: SELECT 10; SELECT 7, 'H105', 'exact copy' UNION ALL SELECT 11, 'H109', 'no such day' UNION ALL SELECT 12, 'H110', 'no such band' UNION ALL SELECT 15, 'H118', 'no such band';
reject: INSERT INTO desk_staged VALUES (15, 'H118', '0090', '2026-03-31', NULL, 1, 1500); CREATE TABLE judged AS SELECT *, CASE WHEN date(out) IS NOT out THEN 'no such day' WHEN band IN ('0999', '0090') THEN 'no such band' END AS reason FROM desk_staged; CREATE TABLE clean_desk AS SELECT MIN(line) AS line, ref, band, out, back, pieces, cents FROM judged WHERE reason IS NULL GROUP BY ref, band, out, back, pieces, cents; CREATE TABLE put_aside AS SELECT line, ref, COALESCE(reason, 'exact copy') AS reason FROM judged WHERE line NOT IN (SELECT line FROM clean_desk); SELECT COUNT(*) FROM clean_desk; SELECT line, ref, reason FROM put_aside;
needs: The report is right. Now let the program make it from desk_staged.
  FROM desk_staged
needs: The report is right, but only for these lines. Ask the table cards which bands there are, and it will be right next month, too.
  cards
expect:
  10
  7 | H105 | exact copy
  11 | H109 | no such day
  12 | H110 | no such band
  15 | H118 | no such band
coach: (<>|!=)\s*'H110' => H110 has no reason, so the report calls it a copy. Say in the CASE what is wrong with it.
coach: \b(ref|band|line)\s*(=|[Ii][Nn]\s*\()\s*'?[H0-9] => That names one line by hand, and the late one slips through. Ask the table cards.
coach: \w\.band\s*=|=\s*c(ards)?\.band\b => cards has no column band. The number of a card stands in its column id.
coach: \bband\s*=\s*(\w+\.)?band\b|[Ss][Ee][Ll][Ee][Cc][Tt]\s+(\w+\.)?band\s+[Ff][Rr][Oo][Mm] => cards has no column band, so SQLite compares the line with itself. The number of a card is its id.
coach: [Ww][Hh][Ee][Nn]\s+[Ee][Xx][Ii][Ss][Tt][Ss] => That finds the bands that do have a card. Turn the question round.
coach: ^(?=[\s\S]*no such band)(?![\s\S]*[Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]) => The bands are right. But 11 are clean, because H105 stands there twice. Keep the GROUP BY.
miss: Do H110 and H118 still count as clean? Then the CASE needs a second test.
hint: Only the CASE has to change.
hint: A band is known if some card has its number as id. You want the others.
```

Count at the end, without the late line. 13 lines came in. 10 are clean, 2 wait, and 1 was a copy. That makes 13, so nothing has fallen off the van.

You can now join your repairs into one run, and say what became of every line.

```checkpoint
choose: 13 lines came in, 10 are clean, 2 wait. What about the last one?
  ( ) It does not matter | Next time it may be a real hire.
  (x) It was a copy, and the report says so | Yes. Name it, or somebody will look for it.
choose: Next week Winnie gives you a new rule. What do you do?
  ( ) Mend the raw table | Never. It proves what arrived.
  (x) Add the rule, and run again from raw | Yes. Nobody has painted over raw.
```

## Mr Ludlam, tidied {#clean.workshop}

The Wimpernels take over old Mr Ludlam's pianos. His nephew has typed the notebook into a file, and he typed fast.

```sql body id=nephews-lines
SELECT line, no, piano,
  start, price
FROM raw_ludlam
WHERE line >= 5;
```

```output
line | no | piano | start     | price
-----+----+-------+-----------+------
5    | 10 | P04   | 3/16/2026 | 38,00
6    | 10 | P04   | 3/18/2026 | 38,00
7    | 11 | P1    | 3/23/2026 | 45,50
8    | 12 | P05   |           | 41,00
9    | 13 | P06   | 3/32/2026 | 60,00
10   | 14 | P02   | 3/30/2026 | free
```

There are four small tasks, and hardly a new idea. Follow a link only if you are stuck.

### The texts

One piano is called `P1`, and one name has a space behind it that <<sec:data:clean.lookalikes|nobody sees>>. The pianos have a P and two digits, always, because Mr Ludlam painted the numbers on them. So `P1` has lost a zero, and <<sec:data:clean.ids>> says when you may put it back. A piano `P105` has a digit too many. Nobody can say which, so it stays. In SQL, `trim` cuts the normal spaces at both ends. A no-break space looks the same, but it is another sign, `char(160)`. It stays, unless you name it: `trim(customer, ' ' || char(160))`. `length` shows whether the space is gone.

```widget cell id=ws3-tidy
lang: sql
title: One zero, two spaces
task: Repair the texts of raw_ludlam. Two late lines come in first. A piano with one digit has lost a zero. Any other form stays as it is: nobody may guess. Customers lose the spaces around them. Show the lines where something changed: no, piano, customer, and the length of the customer.
code:
  INSERT INTO raw_ludlam VALUES
    (11, '15', 'P105', 'Edda Voss',
     '4/2/2026', '38,00'),
    (12, '16', 'P7', 'Rosa Tamm',
     '4/3/2026', '45,50');
  SELECT no, piano, customer,
    length(customer) AS signs
  FROM raw_ludlam;
key:
  INSERT INTO raw_ludlam VALUES
    (11, '15', 'P105', 'Edda Voss',
     '4/2/2026', '38,00'),
    (12, '16', 'P7', 'Rosa Tamm',
     '4/3/2026', '45,50');
  WITH fixed AS (
    SELECT *,
      CASE WHEN piano GLOB 'P[0-9]'
        THEN 'P0' || substr(piano, 2)
        ELSE piano END AS p,
      trim(customer) AS c
    FROM raw_ludlam)
  SELECT no, p, c, length(c)
  FROM fixed
  WHERE p <> piano OR c <> customer;
accept: INSERT INTO raw_ludlam VALUES (11, '15', 'P105', 'Edda Voss', '4/2/2026', '38,00'), (12, '16', 'P7', 'Rosa Tamm', '4/3/2026', '45,50'); SELECT no, CASE WHEN piano GLOB 'P[0-9]' THEN 'P0' || substr(piano, 2) ELSE piano END, trim(customer), length(trim(customer)) FROM raw_ludlam WHERE piano GLOB 'P[0-9]' OR customer <> trim(customer);
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P105', 'Edda Voss', '4/2/2026', '38,00'), (12, '16', 'P7', 'Rosa Tamm', '4/3/2026', '45,50'); WITH fixed AS (SELECT *, 'P' || substr('00' || substr(piano, 2), -2) AS p, trim(customer) AS c FROM raw_ludlam) SELECT no, p, c, length(c) FROM fixed WHERE p <> piano OR c <> customer;
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P105', 'Edda Voss', '4/2/2026', '38,00'), (12, '16', 'P7', 'Rosa Tamm', '4/3/2026', '45,50'); SELECT no, piano, trim(customer), length(trim(customer)) FROM raw_ludlam WHERE trim(customer) <> customer;
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P105', 'Edda Voss', '4/2/2026', '38,00'), (12, '16', 'P7', 'Rosa Tamm', '4/3/2026', '45,50'); WITH fixed AS (SELECT *, CASE WHEN piano GLOB 'P[0-9]' THEN 'P0' || substr(piano, 2) ELSE piano END AS p, trim(customer) AS c FROM raw_ludlam) SELECT no, p, c, length(c) FROM fixed WHERE p <> piano AND c <> customer;
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P105', 'Edda Voss', '4/2/2026', '38,00'), (12, '16', 'P7', 'Rosa Tamm', '4/3/2026', '45,50'); SELECT no, CASE WHEN piano GLOB 'P[0-9]' THEN 'P0' || substr(piano, 2) ELSE piano END, customer, length(customer) FROM raw_ludlam WHERE piano GLOB 'P[0-9]' OR customer <> trim(customer);
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P105', 'Edda Voss', '4/2/2026', '38,00'), (12, '16', 'P7', 'Rosa Tamm', '4/3/2026', '45,50'); WITH fixed AS (SELECT *, CASE WHEN piano = 'P1' THEN 'P0' || substr(piano, 2) ELSE piano END AS p, trim(customer) AS c FROM raw_ludlam) SELECT no, p, c, length(c) FROM fixed WHERE p <> piano OR c <> customer;
reject: SELECT 10, 'P04', 'Edda Voss', 9 UNION ALL SELECT 10, 'P04', 'Edda Voss', 9 UNION ALL SELECT 11, 'P01', 'Dapplewick Baths', 16 UNION ALL SELECT 16, 'P07', 'Rosa Tamm', 9;
reject: INSERT INTO raw_ludlam VALUES (12, '16', 'P7', 'Rosa Tamm', '4/3/2026', '45,50'); WITH fixed AS (SELECT *, 'P' || substr('00' || substr(piano, 2), -2) AS p, trim(customer) AS c FROM raw_ludlam) SELECT no, p, c, length(c) FROM fixed WHERE p <> piano OR c <> customer;
needs: The lines are right. Now let the query find them in raw_ludlam.
  FROM raw_ludlam
needs: The lines are right. But both late lines have to come in as they were: P105 is there to test your rule.
  '15', 'P105', 'Edda Voss'
expect:
  10 | P04 | Edda Voss | 9
  10 | P04 | Edda Voss | 9
  11 | P01 | Dapplewick Baths | 16
  16 | P07 | Rosa Tamm | 9
coach: piano\s*(=|[Ii][Nn]\s*\()\s*'P\d'|[Ww][Hh][Ee][Nn]\s+'P\d' => That mends P1 alone, and P7 has lost a zero, too. Write the rule for every piano with one digit.
coach: ^(?![\s\S]*(\[0-9\]|=\s*2|_'))[\s\S]*'0+'\s*\|\| => P105 has become P05, and that is another piano. Mend only what has one digit: see 3.2, The lost zeros.
coach: <>\s*piano\s+[Aa][Nn][Dd]\b => No line has both faults. Either one is enough.
coach: ^(?=[\s\S]*[Tt][Rr][Ii][Mm])(?![\s\S]*'P?0) => The spaces are gone. Some pianos have lost a zero, too.
coach: ^(?=[\s\S]*[Tt][Rr][Ii][Mm])(?![\s\S]*[Tt][Rr][Ii][Mm][\s\S]*[Ff][Rr][Oo][Mm]) => Edda Voss has 9 signs, and you show 10. Trim the name where you show it, too.
miss: Two repairs, and four lines that changed. Edda Voss has 9 signs.
hint: Mend in one step. Compare in the next.
```

### The days

The nephew writes the month first, and `3/16/2026` proves it. One person typed the file, so that holds for all of it. Two lines need more care: one has no day at all, and one has a day that never was. Mr Ludlam may remember the first, and only the nephew can explain the second. <<sec:data:clean.dates>> has the tools. The numbers may stand without a zero, `strptime` takes them.

```widget cell id=ws3-days
lang: python
title: Nine lines, nine answers
task: The nephew writes the month first. Print each line of ludlam.csv as number and ISO day. Where there is no day, print no start. Where the day does not exist, print no such day.
code:
  import csv
  from datetime import datetime

  def day_of(text):
      form = '%d/%m/%Y'
      day = datetime.strptime(
          text, form)
      return day.date()

  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(
              f, delimiter=';'):
          print(r['no'],
                day_of(r['start']))
key:
  import csv
  from datetime import datetime

  def day_of(text):
      if text == '':
          return 'no start'
      form = '%m/%d/%Y'
      try:
          day = datetime.strptime(
              text, form)
          return day.date()
      except ValueError:
          return 'no such day'

  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(
              f, delimiter=';'):
          print(r['no'],
                day_of(r['start']))
reject:
  import csv
  from datetime import datetime

  def day_of(text):
      try:
          return datetime.strptime(text, '%m/%d/%Y').date()
      except ValueError:
          return 'no such day'

  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(
              f, delimiter=';'):
          print(r['no'],
                day_of(r['start']))
reject:
  import csv
  from datetime import datetime

  def day_of(text):
      if text == '':
          return 'no start'
      for form in ('%d/%m/%Y', '%m/%d/%Y'):
          try:
              return datetime.strptime(text, form).date()
          except ValueError:
              pass
      return 'no such day'

  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(
              f, delimiter=';'):
          print(r['no'],
                day_of(r['start']))
reject:
  import csv
  from datetime import datetime

  def day_of(text):
      if text == '':
          return 'no start'
      return datetime.strptime(text, '%m/%d/%Y').date()

  try:
      with open('ludlam.csv',
                encoding='utf-8',
                newline='') as f:
          for r in csv.DictReader(
                  f, delimiter=';'):
              print(r['no'],
                    day_of(r['start']))
  except ValueError:
      print('no such day')
reject:
  for line in ('7 2026-03-02',
               '8 2026-03-04',
               '9 2026-03-14',
               '10 2026-03-16',
               '10 2026-03-18',
               '11 2026-03-23',
               '12 no start',
               '13 no such day',
               '14 2026-03-30'):
      print(line)
needs: The answers are right. Now let the program work them out from ludlam.csv.
  'ludlam.csv'
expect:
  7 2026-03-02
  8 2026-03-04
  9 2026-03-14
  10 2026-03-16
  10 2026-03-18
  11 2026-03-23
  12 no start
  13 no such day
  14 2026-03-30
coach: ^(?![\s\S]*\btry\b) => One text does not fit the form, and the program stops. Is it the form, or the text?
coach: %d/%m[\s\S]*%m/%d => Trying one form after the other mixes the two: 3/2 became 3 February. Decide once, for the whole file.
coach: %d/%m => There is no month 14. Look at the form again.
coach: \btry:\s*(with|for|f\s*=)\b => The loop ends at the bad day, and the lines behind it are never read. The try belongs into day_of.
coach: ^(?![\s\S]*no start) => Rental 12 has no day at all. That is another problem, and another person can solve it.
miss: Each line has a number and a day, or a note.
hint: Ask for the empty text first.
```

### The last word

Number 10 stands there twice, with two days. These are versions, as in <<sec:data:clean.versions>>, and here the rule is another one. When Mr Ludlam got a line wrong, he wrote it again below. So the later line counts, whatever its day.

In the prices the comma stands before the cents. `free` is a price: it was a gift to an old friend, 0 florins. `n/a` is none, because nobody knows it. <<sec:data:clean.numbers>> shows how to test before you convert, and <<sec:data:clean.blanks>> why the two are not the same.

```widget cell id=ws3-last-word
lang: sql
title: What did it cost?
task: Number 15 comes in late, with a correction below. Keep the last line of each number. Show no, start and price in cents: 45,50 is 4550, and free is 0. Any other text is no price, so it becomes NULL. Sort by line.
code:
  INSERT INTO raw_ludlam VALUES
    (11, '15', 'P06', 'Rosa Tamm',
     '4/2/2026', '41,00'),
    (12, '15', 'P06', 'Rosa Tamm',
     '4/1/2026', 'n/a');
  SELECT no, start, price
  FROM raw_ludlam
  ORDER BY line;
key:
  INSERT INTO raw_ludlam VALUES
    (11, '15', 'P06', 'Rosa Tamm',
     '4/2/2026', '41,00'),
    (12, '15', 'P06', 'Rosa Tamm',
     '4/1/2026', 'n/a');
  WITH numbered AS (
    SELECT *, ROW_NUMBER() OVER (
      PARTITION BY no
      ORDER BY line DESC) AS n
    FROM raw_ludlam)
  SELECT no, start,
    CASE WHEN price = 'free' THEN 0
      WHEN price
        GLOB '*[0-9],[0-9][0-9]'
        AND substr(price, 1,
          length(price) - 3)
        NOT GLOB '*[^0-9]*'
        THEN CAST(replace(price, ',', '')
          AS INTEGER) END AS cents
  FROM numbered
  WHERE n = 1
  ORDER BY line;
accept: INSERT INTO raw_ludlam VALUES (11, '15', 'P06', 'Rosa Tamm', '4/2/2026', '41,00'), (12, '15', 'P06', 'Rosa Tamm', '4/1/2026', 'n/a'); SELECT no, start, CASE WHEN price = 'free' THEN 0 WHEN price GLOB '[0-9][0-9],[0-9][0-9]' THEN CAST(replace(price, ',', '') AS INTEGER) END FROM raw_ludlam r WHERE line = (SELECT MAX(line) FROM raw_ludlam x WHERE x.no = r.no) ORDER BY line;
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P06', 'Rosa Tamm', '4/2/2026', '41,00'), (12, '15', 'P06', 'Rosa Tamm', '4/1/2026', 'n/a'); WITH numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY no ORDER BY line DESC) AS n FROM raw_ludlam) SELECT no, start, CAST(replace(price, ',', '') AS INTEGER) AS cents FROM numbered WHERE n = 1 ORDER BY line;
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P06', 'Rosa Tamm', '4/2/2026', '41,00'), (12, '15', 'P06', 'Rosa Tamm', '4/1/2026', 'n/a'); SELECT no, start, CASE WHEN price = 'free' THEN 0 WHEN price GLOB '[0-9][0-9],[0-9][0-9]' THEN CAST(replace(price, ',', '') AS INTEGER) END AS cents FROM raw_ludlam ORDER BY line;
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P06', 'Rosa Tamm', '4/2/2026', '41,00'), (12, '15', 'P06', 'Rosa Tamm', '4/1/2026', 'n/a'); WITH numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY no ORDER BY line DESC) AS n FROM raw_ludlam) SELECT no, start, CASE WHEN price = 'free' THEN 0 WHEN price GLOB '[0-9]*' THEN CAST(price AS INTEGER) * 100 END AS cents FROM numbered WHERE n = 1 ORDER BY line;
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P06', 'Rosa Tamm', '4/2/2026', '41,00'), (12, '15', 'P06', 'Rosa Tamm', '4/1/2026', 'n/a'); WITH numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY no ORDER BY start DESC) AS n FROM raw_ludlam) SELECT no, start, CASE WHEN price = 'free' THEN 0 WHEN price GLOB '[0-9][0-9],[0-9][0-9]' THEN CAST(replace(price, ',', '') AS INTEGER) END AS cents FROM numbered WHERE n = 1 ORDER BY line;
reject: SELECT 7, '3/2/2026', 4550 UNION ALL SELECT 8, '3/4/2026', 3800 UNION ALL SELECT 9, '3/14/2026', 5200 UNION ALL SELECT 10, '3/18/2026', 3800 UNION ALL SELECT 11, '3/23/2026', 4550 UNION ALL SELECT 12, '', 4100 UNION ALL SELECT 13, '3/32/2026', 6000 UNION ALL SELECT 14, '3/30/2026', 0 UNION ALL SELECT 15, '4/1/2026', NULL;
reject: INSERT INTO raw_ludlam VALUES (12, '15', 'P06', 'Rosa Tamm', '4/1/2026', 'n/a'); WITH numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY no ORDER BY start DESC) AS n FROM raw_ludlam) SELECT no, start, CASE WHEN price = 'free' THEN 0 WHEN price GLOB '[0-9][0-9],[0-9][0-9]' THEN CAST(replace(price, ',', '') AS INTEGER) END AS cents FROM numbered WHERE n = 1 ORDER BY line;
needs: The prices are right. Now let the query work them out from raw_ludlam.
  FROM raw_ludlam
needs: The prices are right. But both late lines have to come in as they were: they are there to test your rule.
  '4/2/2026', '41,00'),
  (12, '15', 'P06', 'Rosa Tamm',
   '4/1/2026', 'n/a')
expect:
  7 | 3/2/2026 | 4550
  8 | 3/4/2026 | 3800
  9 | 3/14/2026 | 5200
  10 | 3/18/2026 | 3800
  11 | 3/23/2026 | 4550
  12 |  | 4100
  13 | 3/32/2026 | 6000
  14 | 3/30/2026 | 0
  15 | 4/1/2026 | NULL
coach: ([Oo][Rr][Dd][Ee][Rr]\s+[Bb][Yy]|[Mm][Aa][Xx]\s*\()\s*start => You kept the newest day. But the correction of 15 has an earlier one, and here the later line counts.
coach: [Cc][Aa][Ss][Tt]\s*\(\s*price\s+[Aa][Ss] => CAST stops at the comma, so half a florin is lost here and there.
coach: ^(?=[\s\S]*[Cc][Aa][Ss][Tt])(?![\s\S]*([Gg][Ll][Oo][Bb]|[Ll][Ii][Kk][Ee]|price\s*(=|<>|!=)\s*'n/a')) => Rental 15 is free of charge now, and nobody said so. n/a means that the price is not known. Test first: see 3.1.
coach: ^(?![\s\S]*(ROW_NUMBER|row_number|[Mm][Aa][Xx]\s*\(|[Ee][Xx][Ii][Ss][Tt][Ss]))[\s\S]*[Gg][Ll][Oo][Bb] => The prices are right. Rentals 10 and 15 are there twice.
coach: [Oo][Rr][Dd][Ee][Rr]\s+[Bb][Yy]\s+line\s*([Aa][Ss][Cc]\s*)?\) => That keeps the first line of number 10. The last one counts.
miss: Look at the numbers 10, 14 and 15.
hint: Choose the lines in one step. Then do the price.
```

### The journal

Back to Winnie's cards. Three of the nine did not make it into the clean table, and she asks why. Write her a journal, with one decision for each card. Line 9 is not the newest of its band, and it is a copy as well. Say copy then. A copy tells you nothing, but an older version was true once.

So you need two counts. One runs within each band, as in <<sec:data:clean.versions>>. The other runs within equal cards, so all four columns stand behind `PARTITION BY`. <<sec:data:clean.doubles>> says why it must be all of them.

```widget cell id=ws3-journal
lang: sql
title: What became of each card
task: A late card comes in first. Show for each card in raw_cards its line and a decision: keep, older version or exact copy. An exact copy has the same id, name, phone and day as a later line. Sort by line.
code:
  INSERT INTO raw_cards VALUES
    (11, '0031',
     'Little Thunder Brass',
     'n/a', '2026-01-30');
  WITH fixed AS (
    SELECT line, name, phone,
      changed,
      CASE WHEN id GLOB '[0-9][0-9]'
        THEN '00' || id
        ELSE id END AS id
    FROM raw_cards),
  numbered AS (
    SELECT *,
      ROW_NUMBER() OVER (
        PARTITION BY id
        ORDER BY changed DESC,
          line DESC) AS n
    FROM fixed)
  SELECT line, n
  FROM numbered
  ORDER BY line;
key:
  INSERT INTO raw_cards VALUES
    (11, '0031',
     'Little Thunder Brass',
     'n/a', '2026-01-30');
  WITH fixed AS (
    SELECT line, name, phone,
      changed,
      CASE WHEN id GLOB '[0-9][0-9]'
        THEN '00' || id
        ELSE id END AS id
    FROM raw_cards),
  numbered AS (
    SELECT *,
      ROW_NUMBER() OVER (
        PARTITION BY id
        ORDER BY changed DESC,
          line DESC) AS n,
      ROW_NUMBER() OVER (
        PARTITION BY id, name,
          phone, changed
        ORDER BY line DESC) AS copy
    FROM fixed)
  SELECT line,
    CASE WHEN n = 1 THEN 'keep'
      WHEN copy > 1 THEN 'exact copy'
      ELSE 'older version' END
      AS decision
  FROM numbered
  ORDER BY line;
accept: INSERT INTO raw_cards VALUES (11, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); WITH fixed AS (SELECT line, name, phone, changed, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS id FROM raw_cards), numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM fixed) SELECT line, CASE WHEN n = 1 THEN 'keep' WHEN EXISTS (SELECT 1 FROM fixed f WHERE f.id = numbered.id AND f.name = numbered.name AND f.phone = numbered.phone AND f.changed = numbered.changed AND f.line > numbered.line) THEN 'exact copy' ELSE 'older version' END AS decision FROM numbered ORDER BY line;
reject: INSERT INTO raw_cards VALUES (11, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); WITH fixed AS (SELECT line, name, phone, changed, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS id FROM raw_cards), numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM fixed) SELECT line, CASE WHEN n = 1 THEN 'keep' ELSE 'exact copy' END AS decision FROM numbered ORDER BY line;
reject: INSERT INTO raw_cards VALUES (11, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); WITH fixed AS (SELECT line, name, phone, changed, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS id FROM raw_cards), numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM fixed) SELECT line, CASE WHEN n = 1 THEN 'keep' ELSE 'older version' END AS decision FROM numbered ORDER BY line;
reject: INSERT INTO raw_cards VALUES (11, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); WITH fixed AS (SELECT line, name, phone, changed, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS id FROM raw_cards), numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n, ROW_NUMBER() OVER (PARTITION BY id, name, phone, changed ORDER BY line DESC) AS copy FROM fixed) SELECT line, CASE WHEN n = 1 THEN 'keep' WHEN n > 1 THEN 'older version' ELSE 'exact copy' END AS decision FROM numbered ORDER BY line;
reject: INSERT INTO raw_cards VALUES (11, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); WITH fixed AS (SELECT line, name, phone, changed, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS id FROM raw_cards), numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM fixed) SELECT line, CASE WHEN n = 1 THEN 'keep' WHEN EXISTS (SELECT 1 FROM fixed f WHERE f.id = numbered.id AND f.name = numbered.name AND f.phone = numbered.phone AND f.changed = numbered.changed) THEN 'exact copy' ELSE 'older version' END AS decision FROM numbered ORDER BY line;
reject: INSERT INTO raw_cards VALUES (11, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); WITH fixed AS (SELECT line, name, phone, changed, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS id FROM raw_cards), numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM fixed) SELECT line, CASE WHEN n = 1 THEN 'keep' WHEN line = 9 THEN 'exact copy' ELSE 'older version' END AS decision FROM numbered ORDER BY line;
reject: SELECT 2, 'keep' UNION ALL SELECT 3, 'older version' UNION ALL SELECT 4, 'keep' UNION ALL SELECT 5, 'exact copy' UNION ALL SELECT 6, 'keep' UNION ALL SELECT 7, 'keep' UNION ALL SELECT 8, 'older version' UNION ALL SELECT 9, 'exact copy' UNION ALL SELECT 10, 'keep' UNION ALL SELECT 11, 'keep';
needs: The journal is right. Now let the query write it from raw_cards.
  FROM raw_cards
expect:
  2 | keep
  3 | older version
  4 | keep
  5 | exact copy
  6 | keep
  7 | keep
  8 | older version
  9 | exact copy
  10 | keep
  11 | keep
coach: \bline\s*(=|[Ii][Nn]\s*\()\s*\d => That names the line by hand, and the late card has made a second copy. Let the query find both.
coach: ^(?=[\s\S]*exact copy)(?![\s\S]*older version) => Not every card that goes is a copy. 0012 had an older phone.
coach: ^(?=[\s\S]*older version)(?![\s\S]*exact copy) => Two of these agree with a later line in all four columns. Such a card is an exact copy.
coach: \bn\s*(>=?|<>|!=|=)\s*[12]\s+[Tt][Hh][Ee][Nn]\s+'older version' => A copy has an n above 1 as well, and CASE takes the first test that fits. Ask for the copy first.
coach: ^(?=[\s\S]*[Ee][Xx][Ii][Ss][Tt][Ss])(?![\s\S]*line\s*[<>]=?\s*\w) => Every card agrees with itself. A copy agrees with a later line, so compare the lines as well.
miss: Four cards go. 3 and 8 are older versions. 5 and 9 are the same as a later line.
hint: Count twice, once within a band and once within equal cards.
```

You can now take a file that somebody typed in a hurry, and hand on a clean one with a reason for every change.

```checkpoint
choose: Which day is `3/2/2026` in the file of the nephew?
  (x) 2 March | Yes. 3/16 proves that the month comes first.
  ( ) 3 February | That is how the Desk writes.
choose: What do `free` and `n/a` become?
  ( ) Both 0 | Nobody has said that the second is free.
  ( ) Both NULL | The first is a price: nothing.
  (x) 0 and NULL | Yes. A price, and a gap.
```
