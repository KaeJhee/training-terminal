## Two tests at once {#ama.and-or}

Order a sandwich with ham or cheese and pickles. Do the pickles come with the ham too? You will see when it arrives. SQL has a rule for this, and we get to it in a minute.

So far, each query had one test. Often you need two:

```sql body id=two-tests
SELECT thing, worth FROM finds
WHERE colour = 'red'
  AND worth > 8;
```

```output
thing        | worth
-------------+------
garden gnome | 15
Umbrella     | 9
```

[[and-condition|AND]] between two tests keeps a row only if both say yes. The two red gloves fail the second test, so they are out.

[[or-condition|OR]] is more generous. One yes is enough, and two are fine as well. It is not the "or" of a strict aunt, who offers cake or biscuits and means one of them.

There is also `NOT`. In front of a test, it turns a yes into a no, and a no into a yes. `NOT colour = 'red'` says the same as `colour <> 'red'`, with more letters. So people keep it for bigger jobs, such as a whole pair of tests in brackets.

### Half a test

"Is it red or blue?" Everybody understands that. SQL needs it spelt out: is the colour red, or is the colour blue? Each side has to be a whole test, with a column, a sign and a value. SQLite does not even complain about half a one. PostgreSQL does.

```widget spot id=half-a-test
title: Where are the blue ones?
prompt: This should find red and blue things. Only red ones come. Which line is to blame?
code:
  SELECT thing FROM finds
  WHERE colour = 'red'
     OR 'blue';
answer: 3
why: 'blue' alone asks nothing. SQLite counts it as a no.
because: wrong result
fixed: OR colour = 'blue';
output:
  left glove
  right glove
  garden gnome
  left glove
  Umbrella
```

### Who gets the pickles?

If `AND` and `OR` stand in one query, `AND` goes first, wherever it stands. That is the [[logic-order|order]] between them. You know the like from school: times goes before plus. And as in school, round brackets overrule it. In the sandwich shop, that rule gives you ham without pickles, or cheese with them.

Somebody wants a thing that is black or red, and worth more than 8 crowns:

```sql body id=with-brackets
SELECT thing, colour, worth
FROM finds
WHERE (colour = 'black'
       OR colour = 'red')
  AND worth > 8;
```

```output
thing        | colour | worth
-------------+--------+------
garden gnome | red    | 15
Umbrella     | red    | 9
```

```widget scene id=two-gates
title: With brackets, and without
step: Four finds. The wish: black or red, and worth more than 8.
  table finds thing colour worth
    umbrella black 6
    "left glove" red 2
    "garden gnome" red 15
    tuba gold 240
step: No brackets: AND goes first. Red, and more than 8. That is the gnome.
  tile now "colour = 'red' AND worth > 8" new
  table finds thing colour worth
    umbrella black 6
    "left glove" red 2
    "garden gnome" red 15 read
    tuba gold 240
step: Then OR lets in everything black, at any price. A cheap umbrella slips through.
  tile now "OR colour = 'black'" new
  table finds thing colour worth
    umbrella black 6 read
    "left glove" red 2
    "garden gnome" red 15 read
    tuba gold 240
step: With brackets, OR goes first. Three are black or red.
  tile now "colour = 'black' OR colour = 'red'" new
  table finds thing colour worth
    umbrella black 6 read
    "left glove" red 2 read
    "garden gnome" red 15 read
    tuba gold 240
step: Then AND asks for their worth. The gnome is left, as we wished.
  tile now "AND worth > 8" new
  table finds thing colour worth
    umbrella black 6
    "left glove" red 2
    "garden gnome" red 15 read
    tuba gold 240
```

```widget predict id=no-brackets
title: The brackets are gone
prompt: Two finds are black, worth 6 each. Four are red, worth 2, 2, 15 and 9. How many rows come back?
code:
  SELECT thing FROM finds
  WHERE colour = 'black'
     OR colour = 'red'
    AND worth > 8;
asks: rows
answer: 4
wrong: 2 => That is with brackets. Here, black gets in at any price.
wrong: 6 => A red one still has to be worth more than 8.
why: Both black ones, and two of the red ones.
```

So when both words are there, write the brackets. Even where SQL does not need them, the next reader does.

```widget cell id=green-umbrella
title: A green one, if you please
task: Captain Moss has lost a green umbrella. Show the id and the station_id of every such find.
code:
  SELECT id, station_id FROM finds
  WHERE thing = 'umbrella';
key:
  SELECT id, station_id FROM finds
  WHERE thing = 'umbrella'
    AND colour = 'green';
accept: SELECT id, station_id FROM finds WHERE colour = 'green' AND thing = 'umbrella';
reject: SELECT id, station_id FROM finds WHERE thing = 'umbrella' OR colour = 'green';
reject: SELECT id, station_id FROM finds WHERE colour = 'green';
reject: SELECT * FROM finds WHERE thing = 'umbrella' AND colour = 'green';
expect: 4 | 3
coach: \b[Oo][Rr]\b => OR is happy with one yes. You need two.
coach: ^\s*\w+\s+(?!id\s*,\s*station_id\s) => Show two columns: id, then station_id.
coach: \bcolor\b => The column is spelled with a u: colour.
coach: ^(?![\s\S]*\bcolour\b) => Where is the test for the colour?
coach: ^(?![\s\S]*\bthing\b) => Every green thing? One has feathers.
miss: Two whole tests, with AND between them.
```

You can now join two tests, and say which pair belongs together.

```checkpoint
choose: `AND` and `OR` stand in one query, without brackets. Which is worked out first?
  (x) AND | Yes, wherever it stands.
  ( ) OR | Only if brackets help it.
  ( ) The one on the left | The place does not matter.
predict: The four red finds came from the stations 1, 3, 2 and 3. How many rows come back?
  code:
    SELECT thing FROM finds
    WHERE colour = 'red'
      AND station_id = 3;
  asks: rows
  answer: 2
  why: Both tests say yes for two of them.
spot: This should show the finds of stations 4 and 5. It shows everything. Which line is to blame?
  code:
    SELECT thing FROM finds
    WHERE station_id = 4
       OR 5;
  answer: 3
  why: A bare 5 is no test. SQLite counts any number but 0 as a yes.
  because: wrong result
  fixed: OR station_id = 5;
  output: false teeth
```

## From here to there, and lists {#ama.ranges}

Reverend Dole cannot say when he lost his teeth. On the 4th, perhaps, or on the 5th. He only noticed when somebody offered him a toffee.

"From here to there" is a range. `AND` could do it, with two tests on the same column. There is a shorter way:

```sql body id=middle-shelf
SELECT thing, worth FROM finds
WHERE worth BETWEEN 6 AND 15;
```

```output
thing        | worth
-------------+------
umbrella     | 6
umbrella     | 9
umbrella     | 6
garden gnome | 15
Umbrella     | 9
```

[[between|BETWEEN]] keeps what lies in the range, and both ends belong to it. So this is short for `worth >= 6 AND worth <= 15`. The `AND` in the middle is a part of `BETWEEN`. Another test needs an `AND` of its own.

```widget scene id=fence
title: The fence and its two posts
step: The fence goes from 6 to 15.
  table finds thing worth
    "left glove" 3
    umbrella 6
    umbrella 9
    "garden gnome" 15
    suitcase 40
step: The low end. 3 is outside. The 6 stands on the post, and that counts as inside.
  table finds thing worth
    "left glove" 3 gone
    umbrella 6 read
    umbrella 9
    "garden gnome" 15
    suitcase 40
step: The high end. 15 is in, and 40 is out.
  table finds thing worth
    umbrella 6
    umbrella 9
    "garden gnome" 15 read
    suitcase 40 gone
```

The lower end goes first. If you turn them round, you get an empty answer and no message. Nobody complains, and that is the trouble.

```widget predict id=wrong-way-round
title: The other way round
prompt: Many finds are worth 2, 3, 6 or 9 crowns. How many rows come back?
code:
  SELECT thing FROM finds
  WHERE worth BETWEEN 9 AND 2;
asks: rows
answer: 0
why: No number is at least 9 and at most 2.
```

### Why it works for days

The days in our tables are text. SQL compares two texts from the left, one character at a time, and the first difference decides. Numbers written as text go wrong that way: `'10'` comes before `'9'`. In `2026-03-05` the year stands first, then the month, then the day, each with all its digits. So the earlier day is always the smaller text as well. That is why a [[iso-date|date in this form]] works with `BETWEEN`, with `>` and in `ORDER BY`.

Write the day first, and it breaks. Then `05-03-2026` comes behind `04-12-2026`, although March is over long before December.

```widget cell id=after-the-sixth
title: Fresh from the train
task: Show the thing of every find that came in after 6 March 2026.
code:
  SELECT thing FROM finds
  WHERE found_on = '2026-03-06';
key:
  SELECT thing FROM finds
  WHERE found_on > '2026-03-06';
accept: SELECT thing FROM finds WHERE found_on >= '2026-03-07';
reject: SELECT thing FROM finds WHERE found_on >= '2026-03-06';
reject: SELECT thing FROM finds WHERE found_on > 2026-03-06;
expect:
  left glove
  suitcase
  Umbrella
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(thing|Thing|THING)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Only the thing, please.
coach: [Nn][Oo][Tt]\s => Leave NOT out. One comparison will do.
coach: (>|<|=)\s*2026 => Without quote marks this is a sum.
coach: (<>|!=)\s*('2026-03-06'|found_on) => That keeps the earlier days too.
coach: [Bb][Ee][Tt][Ww][Ee][Ee][Nn]\s+'2026-03-06' => BETWEEN keeps both ends, so the 6th itself is in.
coach: found_on\s*<(?!>)|'\s*>=?\s*found_on => That looks back in time.
coach: >=\s*'2026-03-06'|'2026-03-06'\s*<= => That lets the 6th itself in.
coach: =\s*'2026-03-06' => That is the 6th itself.
miss: Test found_on with > and a day like '2026-03-06'.
```

### Any of these

A list is not a range. For that there is [[in-list|IN]]:

```sql body id=two-stations
SELECT name FROM stations
WHERE id IN (2, 5);
```

```output
Pell Bridge
Tolling Halt
```

`IN` keeps a value that stands in the list. The list takes round brackets, and commas between its values. It is short for a chain of `OR`s, and it is much harder to get wrong. `NOT IN` keeps the values that are not in the list.

```widget cell id=blue-or-white
title: Blue or white
task: Show the thing of every find that is blue or white. Use IN.
code:
  SELECT thing FROM finds
  WHERE colour IN
key:
  SELECT thing FROM finds
  WHERE colour IN ('blue', 'white');
accept: SELECT thing FROM finds WHERE colour = 'blue' OR colour = 'white';
reject: SELECT thing FROM finds WHERE colour IN ('blue');
reject: SELECT thing FROM finds WHERE colour IN ('blue, white');
expect:
  false teeth
  left glove
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(thing|Thing|THING)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Only the thing, please.
coach: '\s*(Blue|White|BLUE|WHITE) => Small letters, as in the table.
coach: '\s*\w+\s*,\s*\w+\s*' => Each colour needs its own quote marks.
coach: [Nn][Oo][Tt]\s+(colour\s+)?[Ii][Nn]\b => That shows the other colours.
miss: Two texts in the brackets, with a comma between them.
```

You can now ask for a range, a day or a list. <<qid:sql_am_01>> wants a range, <<qid:sql_am_02>> a list.

```checkpoint
choose: Do the two ends belong to a `BETWEEN`?
  (x) Yes, both | Right. Both posts are inside.
  ( ) Only the lower one | The upper one counts too.
  ( ) No, neither | They do, both of them.
predict: Of the finds with an id above 3, one came in on the 3rd of March, two on the 4th and one on the 5th. How many rows come back?
  code:
    SELECT thing FROM finds
    WHERE id > 3
      AND found_on
        BETWEEN '2026-03-04'
            AND '2026-03-05';
  asks: rows
  answer: 3
  why: The two days are inside, the 3rd is not.
choose: Which way of writing a day sorts by time?
  ( ) `08.03.2026` | The day would decide before the month.
  ( ) `March 8, 2026` | April would come before March.
  (x) `2026-03-08` | Yes. The year comes first.
```

## Searching inside text {#ama.patterns}

The telephone rings. It is a very bad line. "Hello?" says a voice. "I have lost my crackle crackle glove." Left or right, nobody heard. With `=` you would be stuck now, because `=` wants the whole text, letter for letter.

```sql body id=bad-line
SELECT thing, colour FROM finds
WHERE thing LIKE '%glove';
```

```output
thing       | colour
------------+-------
left glove  | red
right glove | red
left glove  | blue
```

[[like-pattern|LIKE]] compares a text with a pattern. A pattern is a text with gaps in it. The sign `%` is a gap of any size. It stands for any piece of text, long or short, and also for nothing at all. So `'%glove'` means: whatever comes first, it ends in glove.

The other gap is `_`, the underscore. On most keyboards it is on the dash key, with Shift. It stands for exactly one character.

```widget anatomy id=one-gap-each
title: Who fits this pattern?
code: claimant LIKE 'M_s%'
because: fragment
piece: claimant LIKE | the test | Does this text fit the pattern?
piece: 'M | a letter | It begins with an M.
piece: _ | one character | Any one, but not none.
piece: s | another letter | It comes third. Mr Finch has a space in that place.
piece: %' | the rest | Anything, or nothing. Mrs Quince fits.
```

You choose where the gaps go. `'left%'` starts with left, `'%love%'` has love somewhere in it. That is how you find love in a lost property office.

The usual mistake is to write a pattern, and `=` in front of it. `thing = '%glove'` is a good query. It looks for a thing that is called %glove, percent sign and all, and there is none on the shelf.

```widget predict id=starts-with-m
title: M is for...
prompt: Mr Finch made three claims and Captain Moss two. Ada Lund, Reverend Dole and Mrs Quince made one each. How many rows come back?
code:
  SELECT claimant FROM claims
  WHERE claimant LIKE 'M%';
asks: rows
answer: 4
wrong: 6 => The captain has his M in the middle.
wrong: 3 => One more name starts with an M.
why: Mr Finch three times, and Mrs Quince.
```

### Big and small letters

Remember Wilf, and his Umbrella with a capital?

```sql body id=wilf-found
SELECT id, thing FROM finds
WHERE thing LIKE 'umbrella';
```

```output
id | thing
---+---------
1  | umbrella
4  | umbrella
8  | umbrella
12 | Umbrella
```

There it is. In SQLite, `LIKE` does not care whether a letter from a to z is big or small. PostgreSQL does care. If you want to be [[case-folding|safe in both]], turn the text into small letters first: `LOWER(thing) LIKE 'umbrella'`.

`NOT LIKE` is the opposite. It keeps the texts that do not fit.

```widget cell id=not-a-mister
title: M, but not a Mr
task: Show the claimant of every claim where the name starts with M, but not with Mr and a space.
code:
  SELECT claimant FROM claims
  WHERE claimant LIKE 'M%';
key:
  SELECT claimant FROM claims
  WHERE claimant LIKE 'M%'
    AND claimant NOT LIKE 'Mr %';
accept: SELECT claimant FROM claims WHERE claimant LIKE 'Mrs%';
reject: SELECT claimant FROM claims WHERE claimant LIKE 'M%' AND claimant NOT LIKE 'Mr%';
reject: SELECT claimant FROM claims WHERE claimant LIKE 'M%' OR claimant NOT LIKE 'Mr %';
expect: Mrs Quince
coach: \b[Oo][Rr]\b => OR is happy with one yes. Both tests have to hold here.
coach: 'Mr%' => Mrs starts with Mr too. The space makes the difference.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(claimant|Claimant|CLAIMANT)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Only the claimant, please.
miss: Two tests with AND: LIKE 'M%', and then NOT LIKE.
```

You can now search for a piece of a text. <<qid:sql_am_03>>, <<qid:sql_am_06>> and <<qid:sql_am_08>> are about that.

```checkpoint
choose: What does `%` stand for in a pattern?
  ( ) One character | That is the underscore, `_`.
  (x) Any piece of text, also none | Yes, a gap of any size.
  ( ) A part of a hundred | Not between these quote marks.
choose: Which one finds Wilf's Umbrella in SQLite?
  ( ) `thing = 'umbrella'` | For `=`, U and u are different.
  (x) `thing LIKE 'umbrella'` | Yes. LIKE does not mind the capital.
predict: The stations are Mirrow, Pell Bridge, Fennel Road, Crab End and Tolling Halt. How many rows come back?
  code:
    SELECT name FROM stations
    WHERE name LIKE '%ll%';
  asks: rows
  answer: 2
  why: Pell Bridge and Tolling Halt.
```

## The empty place {#ama.null}

What is a parrot worth? This one knows eleven words, and nine of them are rude. Nobody at the office dares to guess. So the place for it was left empty.

```sql body id=no-price
SELECT thing FROM finds
WHERE worth IS NULL;
```

```output
parrot
```

[[null|NULL]] is the sign for a value that is not there. It is not 0, because 0 would mean that the parrot is worth nothing. It is not an empty text either. It says: this place is empty.

It does not say why. Perhaps nobody knows, as with the price of the parrot. Or perhaps there is none. Odile has no boss, so her `boss_id` is empty as well.

### The third answer

Is the parrot worth more than 30 crowns? You cannot say yes. You cannot say no either. The honest answer is "I do not know", and that is what SQL answers. A test on an empty place comes out as [[unknown-value|unknown]].

`WHERE` lets a row through only with a clear yes. "I do not know" is not a yes.

```widget scene id=three-answers
title: Is it worth more than 30?
step: The tuba: a clear yes, so the row stays.
  fork "worth > 30?" yes
  table finds thing worth
    tuba 240 read
    "left glove" 2
    parrot NULL
step: The glove: a clear no, so the row leaves.
  fork "worth > 30?" no
  table finds thing worth
    tuba 240
    "left glove" 2 gone
    parrot NULL
step: The parrot: neither yes nor no. Nobody can tell.
  fork "worth > 30?" open
  table finds thing worth
    tuba 240
    parrot NULL read
step: Without a yes, the parrot leaves as well.
  fork "worth > 30?" open
  table finds thing worth
    tuba 240
    parrot NULL gone
```

Turn the test round, to `worth <= 30`, and the parrot is missing again. The same goes for `=`, for `LIKE`, and even for `<>`. Is an unknown colour different from red? It might be red. And `NOT` does not help. The opposite of "I do not know" is still "I do not know". So the two halves of a table can add up to less than the whole.

```widget predict id=all-but-red
title: Anything but red
prompt: Four of the twelve finds are red. The suitcase has no colour in the table. How many rows come back?
code:
  SELECT thing FROM finds
  WHERE colour <> 'red';
asks: rows
answer: 7
wrong: 8 => Is the colour of the suitcase different from red? Nobody knows.
why: Twelve, less four red ones, less the suitcase.
```

### Asking for it

So how do you find an empty place? With a test that is made for it: `IS NULL`. Its partner `IS NOT NULL` keeps the rows that do have a value. Both always answer yes or no.

```widget spot id=equals-null
title: Where is the parrot?
prompt: This should find the parrot. No row comes back. Which line is to blame?
code:
  SELECT thing
  FROM finds
  WHERE worth = NULL;
answer: 3
why: Is something unknown equal to something unknown? Nobody knows, so no row gets a yes.
because: wrong result
fixed: WHERE worth IS NULL;
output: parrot
```

```widget cell id=no-fee
title: Who has not paid?
task: Show the claimant of every claim that has no fee written down.
code:
  SELECT claimant FROM claims
  WHERE fee = 0;
key:
  SELECT claimant FROM claims
  WHERE fee IS NULL;
reject: SELECT claimant FROM claims WHERE fee = NULL;
reject: SELECT claimant FROM claims WHERE fee IS NOT NULL;
expect:
  Mr Finch
  Captain Moss
  Mrs Quince
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(claimant|Claimant|CLAIMANT)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Only the claimant, please.
coach: '\s*([Nn][Uu][Ll][Ll])?\s*' => That is a text, and the empty place is not.
coach: (=|<>)\s*[Nn][Uu][Ll][Ll] => This sign never gets a yes from NULL.
coach: [Ii][Ss]\s+[Nn][Oo][Tt] => Those are the ones with a fee.
coach: =\s*0 => A 0 would be written down. These places are empty.
miss: Ask whether fee is empty.
```

You can now find an empty place, and you know why it hides from the other tests. <<qid:sql_am_07>> looks for one.

```checkpoint
choose: What does NULL say?
  (x) There is no value here | Yes. Unknown, forgotten, or there is none.
  ( ) The value is 0 | 0 is a value like any other.
  ( ) The text is empty | An empty text is still a text.
choose: How do you ask for an empty place?
  ( ) `= NULL` | No row ever gets a yes from that.
  (x) `IS NULL` | Yes. It is the test made for it.
  ( ) `= ''` | That looks for an empty text.
predict: Of the four clerks, only Odile has no boss. How many rows come back?
  code:
    SELECT name FROM clerks
    WHERE boss_id = NULL;
  asks: rows
  answer: 0
  wrong: 1 => IS NULL would find her. This does not.
  why: No row gets a yes.
```

## Small tools for one value {#ama.functions}

Every station gets a new sign. The painter wants the names in capitals, and he charges by the letter.

```sql body id=sign-painter
SELECT UPPER(name) AS sign,
       LENGTH(name) AS letters
FROM stations;
```

```output
sign         | letters
-------------+--------
MIRROW       | 6
PELL BRIDGE  | 11
FENNEL ROAD  | 11
CRAB END     | 8
TOLLING HALT | 12
```

He charges for the space as well, you see.

`UPPER` and `LENGTH` are [[scalar-function|functions]]. A function is a small tool with a name. You put a value in its round brackets, and it gives you another one back. `UPPER` turns small letters into capitals, and `LOWER` does the opposite. `LENGTH` counts the characters of a text.

These work on one row at a time. Five names go in, and five come out. In the table, nothing changes. You can also use a function in a test, or behind `ORDER BY`. `ORDER BY LENGTH(name)` puts the short names first.

```widget scene id=row-by-row
title: One in, one out
step: The first name goes in.
  expr UPPER({name})
  table stations name
    Mirrow read
    "Crab End"
  table result sign
    MIRROW new
step: The next row gets a turn of its own.
  expr UPPER({name})
  table stations name
    Mirrow
    "Crab End" read
  table result sign
    MIRROW
    "CRAB END" new
step: Two in, two out. The table has kept its small letters.
  expr {UPPER(name)}
  table stations name
    Mirrow
    "Crab End"
  table result sign
    MIRROW
    "CRAB END"
```

One warning for travellers: in SQLite, `UPPER` and `LOWER` only know the letters a to z. An é stays as it is.

### Joining texts

Two upright bars, `||`, are the sign that [[concatenation|joins two texts]]. The bar is often on the backslash key. On a phone, look among the signs. It adds nothing of its own, not even a space. So hang one in between, in quote marks:

```sql body id=station-label
SELECT 'Platform 1, ' || name
FROM stations
WHERE platforms = 1;
```

```output
Platform 1, Crab End
Platform 1, Tolling Halt
```

```widget predict id=nameless-colour
title: The suitcase gets a label
prompt: Find 11 is the suitcase. Its colour is NULL. What comes back?
code:
  SELECT colour || ' ' || thing
  FROM finds
  WHERE id = 11;
option: suitcase
  why: That would be nice.
option: NULL (x)
  why: Yes. One piece is unknown, so the whole text is.
option: NULL suitcase
  why: NULL is not a word.
```

An unknown colour, a space and a suitcase make an unknown text. It is the same with sums. Half of an unknown worth is unknown.

```widget cell id=gnome-label
title: A label for the gnome
task: Find 9 needs a label. Make one text from its colour, a space and its thing.
code:
  SELECT colour, thing FROM finds
  WHERE id = 9;
key:
  SELECT colour || ' ' || thing
  FROM finds
  WHERE id = 9;
reject: SELECT colour || thing FROM finds WHERE id = 9;
reject: SELECT colour, thing FROM finds WHERE id = 9;
reject: SELECT colour + ' ' + thing FROM finds WHERE id = 9;
expect: red garden gnome
coach: '\s*colour => In quote marks, colour is only a word.
coach: \+ => In SQLite, plus is for numbers. Two bars join texts.
coach: colour\s*\|\|\s*thing => They stick together. Hang a space between them.
coach: [Tt]\s+colour\s*, => Those are two columns. The label is one text.
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee]) => That labels everything. We need find 9.
miss: colour, two bars, a space in quote marks, two bars, thing.
```

### A number with fewer digits

[[round|ROUND]] takes two values: a number, and how many digits you want to keep after the point. `ROUND(33.36, 1)` gives 33.4. It rounds the number, but it does not dress it up for a bill. In SQLite, 2.5 with two digits stays 2.5.

You can now put a value through a tool, join texts, and round a number.

```checkpoint
choose: Five names go into `LENGTH(name)`. How many rows come out?
  ( ) One | It does not add them up. Each row is on its own.
  (x) Five | Yes. One in, one out.
predict: The gnome is worth 15 crowns. What comes back?
  code:
    SELECT ROUND(worth / 2.0, 2)
    FROM finds WHERE id = 9;
  answer: 7.5
  wrong: 7.50 => SQLite leaves the zero out.
  wrong: 8 => The 2 keeps up to two digits after the point.
  why: 15 / 2.0 is 7.5, and there is nothing to round.
fill: Which sign joins two texts?
  code:
    SELECT 'Dear ' [[1]] claimant
    FROM claims;
  blank: \|\| | the sign
  wrong: + => That adds numbers.
  why: Two upright bars.
```

## One number from many rows {#ama.aggregates}

Sunday evening. Bram tips the cash box out on the table and starts to count. Nobody asks what Mr Finch paid, or what Ada Lund paid. The question is: what did we take?

```sql body id=cash-box
SELECT SUM(fee), MAX(fee)
FROM claims;
```

```output
SUM(fee) | MAX(fee)
---------+---------
26       | 20
```

`SUM` and `MAX` are functions too, but of another kind. They take a whole column and press it into a single value. Such a function is called an [[aggregate]]. Eight claims go in, and one row comes out. There are five that you will use all the time:

- `SUM` adds everything up.
- `AVG` is the average: the sum, shared out equally.
- `MIN` finds the lowest value, and `MAX` the highest.
- `COUNT` you know already.

`MIN` and `MAX` also work on text. So `MAX(found_on)` is the latest day.

A test in `WHERE` goes first, as with `COUNT(*)`. Only the rows that pass are pressed.

### They step over the empty places

Three claims have no fee yet. An aggregate over `fee` does not trip over them. It leaves them out. Only `COUNT(*)` takes them along, because it counts rows and not values. For a sum, leaving them out makes no difference. For an average it does, because the sum is shared by the values that are there, and not by the rows.

```widget scene id=press
title: Three claims, two fees
step: Odile took these claims. One has no fee.
  table claims claimant fee
    "Ada Lund" 20
    "Captain Moss" NULL
    "Captain Moss" 1
step: SUM adds 20 and 1. It steps over the empty place.
  table claims claimant fee
    "Ada Lund" 20 read
    "Captain Moss" NULL
    "Captain Moss" 1 read
  box SUM(fee) crowns 21 new
step: AVG shares the 21 by 2, because there are two fees. Not by 3.
  table claims claimant fee
    "Ada Lund" 20 read
    "Captain Moss" NULL
    "Captain Moss" 1 read
  box AVG(fee) crowns 10.5 new
```

```widget predict id=average-fee
title: The average fee
prompt: All eight claims. The fees 1, 20, 1, 3 and 1 make 26. Three places are empty. What comes back?
code: SELECT AVG(fee) FROM claims;
option: 3.25
  why: That shares by 8 rows. Only five have a fee.
option: 5.2 (x)
  why: Yes. 26 shared by 5.
option: NULL
  why: A sum with a plus would give that. An aggregate leaves NULL out.
```

What if there is nothing to add up at all? Then `SUM` does not say 0. It says NULL. The same goes for the average, the lowest and the highest. Only `COUNT` says 0.

```widget predict id=pink-sum
title: All the pink things together
prompt: Nothing pink was ever found. What comes back?
code:
  SELECT SUM(worth) FROM finds
  WHERE colour = 'pink';
option: 0
  why: COUNT would say that.
option: NULL (x)
  why: Yes. One row, with an empty place in it.
option: Nothing. The answer has no rows
  why: There is a row even here.
```

### A tool around a tool

An average often has a long tail of digits. Put `ROUND` around it. The inner brackets are worked out first:

```sql body id=rounded-average
SELECT ROUND(AVG(worth), 1),
       MAX(worth)
FROM finds;
```

```output
33.4 | 240
```

Eight of the twelve finds are worth less than that. Blame the tuba. Averages are like that.

```widget cell id=mirrow-shelf
title: What is on the shelf from Mirrow?
task: What are the finds from station 1 worth together? Show one number.
code:
  SELECT worth FROM finds
  WHERE station_id = 1;
key:
  SELECT SUM(worth) FROM finds
  WHERE station_id = 1;
reject: SELECT SUM(worth) FROM finds;
reject: SELECT COUNT(worth) FROM finds WHERE station_id = 1;
reject: SELECT MAX(worth) FROM finds WHERE station_id = 1;
expect: 17
coach: [Cc][Oo][Uu][Nn][Tt]\s*\( => That says how many, not how much.
coach: \b[Ss][Uu][Mm]\s+worth => SUM takes the column in round brackets.
coach: ^(?![\s\S]*(SUM|sum|Sum)\s*\() => Which tool adds up?
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee]) => That is the sum of all finds.
coach: [Ww][Hh][Ee][Rr][Ee]\s+id\b => id is the number of the find.
coach: , => Show one number only.
miss: SUM around worth, and the test for station 1.
```

You can now press a column into one number. <<qid:sql_am_05>> and <<qid:sql_am_09>> ask for that. <<qid:sql_int_02>> and <<qid:sql_int_08>> belong to the next tier, and you have all you need for them.

```checkpoint
predict: The dearest find is the tuba, worth 240. What comes back?
  code: SELECT MAX(worth) FROM finds;
  answer: 240
  wrong: tuba => MAX gives the value, not the thing.
  why: The highest value in the column.
choose: What does `AVG` do with an empty place?
  ( ) It counts it as 0 | Then the average would sink.
  (x) It leaves it out, also when it divides | Yes. It shares by the values that are there.
  ( ) It gives up and says NULL | Only if there is no value at all.
choose: How many rows does `SELECT MIN(worth) FROM finds;` give?
  (x) One | Yes, with one number in it.
  ( ) Twelve | They go in, and one comes out.
```

## The top few {#ama.limit}

The Mirrow Gazette prints the latest finds. There is room for three, between the weather and a very large pumpkin.

```sql body id=gazette
SELECT thing, found_on FROM finds
ORDER BY found_on DESC, id DESC
LIMIT 3;
```

```output
thing      | found_on
-----------+-----------
Umbrella   | 2026-03-08
suitcase   | 2026-03-07
left glove | 2026-03-07
```

[[limit|LIMIT]] cuts the answer off after so many rows. It stands at the very end, behind `ORDER BY`. That is also the order of the work: sort first, cut after.

```widget scene id=scissors
title: Sort first, cut after
step: Four finds, as they happen to come.
  table finds thing worth
    tuba 240
    "false teeth" 35
    "garden gnome" 15
    suitcase 40
step: ORDER BY worth DESC puts the dearest on top.
  table finds thing worth
    tuba 240
    suitcase 40
    "false teeth" 35
    "garden gnome" 15
step: Then LIMIT 2 takes the scissors.
  table finds thing worth
    tuba 240
    suitcase 40
    "false teeth" 35 gone
    "garden gnome" 15 gone
```

So the two belong together. `LIMIT` without `ORDER BY` gives you some three rows, and nobody promises which ones. A tie has the same trouble, because the scissors may cut right through it. Two finds came in on the 7th, so we named a second column to settle their order.

### The next few

`OFFSET` skips rows before the cutting begins. `LIMIT 3 OFFSET 3` skips three and shows the next three, like page two of a list.

```widget cell id=third-and-fourth
title: Gold and silver are gone
task: Show the thing of the third and the fourth dearest find.
code:
  SELECT thing FROM finds
  ORDER BY worth DESC
  LIMIT 2;
key:
  SELECT thing FROM finds
  ORDER BY worth DESC
  LIMIT 2 OFFSET 2;
accept: SELECT thing FROM finds ORDER BY worth DESC LIMIT 2, 2;
reject: SELECT thing FROM finds ORDER BY worth LIMIT 2 OFFSET 2;
reject: SELECT thing FROM finds ORDER BY worth DESC LIMIT 4;
expect:
  false teeth
  garden gnome
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(thing|Thing|THING)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Only the thing, please.
coach: ^(?![\s\S]*[Dd][Ee][Ss][Cc]) => Dearest first needs a DESC.
coach: ^(?![\s\S]*([Oo][Ff][Ff]|\d\s*,)) => Those start at the top. Skip the first two.
miss: Sort by worth, going down. Then two rows, after skipping two.
```

### Where NULL stands in the queue

```widget predict id=cheapest
title: The cheapest thing of all
prompt: Two gloves are worth 2 crowns, and the parrot has no worth. What comes back?
code:
  SELECT thing FROM finds
  ORDER BY worth
  LIMIT 1;
option: left glove
  why: Somebody pushes in here.
option: parrot (x)
  why: Yes. In SQLite, NULL goes in front of every number.
```

SQLite counts NULL as smaller than everything else, so it comes first when you sort upwards. PostgreSQL counts it as larger, and puts it last. If you do not want to rely on that, say it: `ORDER BY worth NULLS LAST` works in both. Or keep the empty places out with `WHERE worth IS NOT NULL`.

You can now show the top few of an answer, or the few after those. That is <<qid:sql_am_04>>.

```checkpoint
choose: Which comes first, the sorting or the cutting?
  (x) The sorting | Yes. Then the top is worth cutting off.
  ( ) The cutting | Then nobody would know what is on top.
choose: What does `LIMIT 3` give without `ORDER BY`?
  ( ) The three oldest rows | It may look so today.
  (x) Three rows, and nobody promises which | Yes. Say how to sort, and it is settled.
spot: SQLite stops at one of these lines. Which one?
  code:
    SELECT thing FROM finds
    LIMIT 2
    ORDER BY worth DESC;
  answer: 3
  why: ORDER BY comes too late. LIMIT goes to the very end.
  why 2: Too early, but SQLite only notices at the next line.
```

## A label that depends {#ama.case}

Odile has written a rule for new finds and pinned it to the wall. No price yet? Ask Odile. Worth 35 or more? Into the safe. Everything else goes on the shelf. Wilf can read it. Can SQL?

```sql body id=where-to-put-it
SELECT thing,
  CASE
    WHEN worth IS NULL
      THEN 'ask Odile'
    WHEN worth >= 35 THEN 'safe'
    ELSE 'shelf'
  END AS place
FROM finds
WHERE station_id < 3;
```

```output
thing        | place
-------------+----------
umbrella     | shelf
tuba         | safe
left glove   | shelf
parrot       | ask Odile
umbrella     | shelf
garden gnome | shelf
left glove   | shelf
suitcase     | safe
```

[[case-when|CASE]] picks a value for each row. It is a row of doors. On each `WHEN` stands a test, and behind its `THEN` waits a value. The row goes along the doors, and the first yes counts. If no test says yes, it gets what stands behind `ELSE`. `END` closes the whole thing, and you need it, like the second bracket of a pair.

A `CASE` can stand where a column can. Give it a name with `AS`, or SQLite writes the whole of it at the top.

```widget scene id=three-doors
title: The first yes counts
step: The left glove has a price. The first door stays shut.
  tile find "left glove, 2"
  fork "worth IS NULL?" no
step: Is 2 at least 35? No. Shut as well.
  tile find "left glove, 2"
  fork "worth IS NULL?" no
  fork "worth >= 35?" no
step: No door is left, so ELSE takes it.
  tile find "left glove, 2"
  tile place "shelf" new
  fork "worth IS NULL?" no
  fork "worth >= 35?" no
step: The parrot has no price. The first door says yes, and nobody asks at the next.
  tile find "parrot, NULL"
  tile place "ask Odile" new
  fork "worth IS NULL?" yes
  fork "worth >= 35?" open
```

### The order of the doors

Because the first yes counts, the order matters. A wide door at the front swallows everybody, and the narrow ones behind it stand there for show. So put the narrow door first.

```widget predict id=low-door-first
title: Two doors, wrong way round
prompt: The tuba is worth 240. Where does it go?
code:
  SELECT CASE
      WHEN worth > 5 THEN 'shelf'
      WHEN worth >= 35 THEN 'safe'
    END AS place
  FROM finds
  WHERE thing = 'tuba';
option: safe
  why: It never gets as far as that door.
option: shelf (x)
  why: Yes. 240 is more than 5, and the first yes counts.
option: Both, shelf and safe
  why: One row gets one value.
```

This one has no `ELSE`. That is allowed. A glove worth 2 would find no open door, and get NULL. Nobody warns you, so write an `ELSE` unless you want the empty place.

```widget cell id=busy-or-quiet
title: Busy or quiet?
task: Show the name of each station and a label: busy for 2 platforms or more, otherwise quiet.
code:
  SELECT name,
    CASE WHEN platforms > 2
         THEN 'busy'
         ELSE 'quiet' END AS mood
  FROM stations;
key:
  SELECT name,
    CASE WHEN platforms >= 2
         THEN 'busy'
         ELSE 'quiet' END AS mood
  FROM stations;
accept: SELECT name, CASE WHEN platforms = 1 THEN 'quiet' ELSE 'busy' END FROM stations;
reject: SELECT name, CASE WHEN platforms >= 2 THEN 'busy' END FROM stations;
reject: SELECT name, CASE WHEN platforms >= 2 THEN 'quiet' ELSE 'busy' END FROM stations;
expect:
  Mirrow | busy
  Pell Bridge | busy
  Fennel Road | busy
  Crab End | quiet
  Tolling Halt | quiet
coach: =[>] => Write >= here: first >, then =.
coach: >\s*2\b => That leaves out the 2 itself.
coach: ^(?=[\s\S]*[Cc][Aa][Ss][Ee])(?![\s\S]*[Ee][Ll][Ss][Ee]) => Without ELSE, the others get NULL.
coach: '(Busy|Quiet|BUSY|QUIET) => Letter for letter: busy, quiet.
coach: ,\s*(stations\.)?name\b => The name goes first, then the label.
miss: Two columns: the name, and a CASE. Its door asks for 2 or more, and ELSE takes the rest.
```

### A test is a value too

You can put a test after `SELECT`, all alone:

```sql body id=test-as-column
SELECT thing, worth > 30
FROM finds
WHERE station_id = 2;
```

```output
thing        | worth > 30
-------------+-----------
tuba         | 1
garden gnome | 0
suitcase     | 1
```

SQLite writes 1 for a yes and 0 for a no. That is its [[truth-value|truth value]]. PostgreSQL says true and false. For an empty place, you get NULL in both.

You can now give each row a label of its own. The last question of the Amateur tier wants one: <<qid:sql_am_10>>.

```checkpoint
choose: A row fits two `WHEN`s. Which one counts?
  (x) The first | Yes. After that, nobody asks any more.
  ( ) The last | The row never gets there.
  ( ) Both | One row gets one value.
choose: No `WHEN` says yes, and there is no `ELSE`. What do you get?
  ( ) An error | No, it is good SQL.
  ( ) No row | CASE drops no rows. WHERE does.
  (x) NULL | Yes. An empty place.
spot: SQLite stops at the last line. But which line lacks a word?
  code:
    SELECT name,
      CASE WHEN platforms > 1
        THEN 'busy' ELSE 'quiet'
    FROM stations;
  answer: 3
  why: The word END is missing. It closes the CASE.
  why 4: SQLite stops here, at FROM. The CASE on the line above is still open.
  because: stops elsewhere
  fixed: THEN 'busy' ELSE 'quiet' END
```

## Recap {#ama.recap}

One chapter ago, a function was a party with speeches.

- `AND` wants two yeses, `OR` is happy with one, and `AND` goes first: <<sec:sql:ama.and-or>>.
- `BETWEEN` keeps both ends, `IN` keeps what is in the list: <<sec:sql:ama.ranges>>.
- In a pattern, `%` is any text and `_` one character: <<sec:sql:ama.patterns>>.
- NULL fails the usual tests, so ask with `IS NULL`: <<sec:sql:ama.null>>.
- `||` joins two texts, `ROUND` rounds to the digits you ask for: <<sec:sql:ama.functions>>.
- An aggregate presses many rows into one. All but `COUNT(*)` leave NULL out: <<sec:sql:ama.aggregates>>.
- Sort first, then cut with `LIMIT`: <<sec:sql:ama.limit>>.
- In a `CASE`, the first yes counts: <<sec:sql:ama.case>>.

The Amateur tier needs no more than this. Start with <<qid:sql_am_01>>.
