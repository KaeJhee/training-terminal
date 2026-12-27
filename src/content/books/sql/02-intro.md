## Choosing your columns {#intro.columns}

Captain Moss has lost a glove. It was red, or blue, or he had it from a friend. He wants to hear what was found at Fennel Road and in which colour, and nothing else. So far you could give him one column, or all six.

```sql body id=two-facts
SELECT thing, colour FROM finds
WHERE station_id = 3;
```

```output
thing       | colour
------------+-------
umbrella    | green
right glove | red
Umbrella    | red
```

After `SELECT` stands a [[column-list|list of columns]], with a comma between the names. There is no comma after the last one. A comma promises another name, and `FROM` is not a name.

You may list two columns or five. You decide which one stands on the left, too. The answer follows your list, whatever the order in the table.

Why not take the star, and let him pick? You could. But a real table may have forty columns, and he would be at the counter until Tuesday. A list also tells the next reader of your query what you were after.

```widget predict id=platforms-first
title: Left and right
prompt: Which columns come back, from left to right?
code:
  SELECT platforms, name
  FROM stations;
asks: columns
option: name, platforms
  why: That is how the table keeps them. Your list goes by its own order.
option: platforms, name (x)
  why: Yes, exactly as you listed them.
option: id, name, platforms
  why: Nobody asked for the id.
```

### The comma that was not there

A comma too many gets you an error message. You know how to read one. A comma too few is worse, because SQL may not say a word.

```widget spot id=missing-comma
title: Where did the colour go?
prompt: This should show the garden gnome and its colour. The colour does not come. Which line is to blame?
code:
  SELECT thing
    colour
  FROM finds
  WHERE id = 9;
answer: 1
why 2: Close. The comma goes at the end of line 1.
why: The comma after thing is missing. SQL now takes colour for another name of the column thing.
because: wrong result
fixed: SELECT thing,
output: garden gnome | red
```

What did SQL see there? Two words side by side, with nothing between them. It took the second one for a nickname of the first. You can do that on purpose, and later in this chapter you will. Until then, look at your commas: there is one fewer than there are columns.

```widget cell id=odile-claims
title: Who came to Odile?
task: Odile is clerk 1. For each claim she took, show who came and on which day. In the table claims, the columns are claimant and claimed_on.
code:
  SELECT claimant
  FROM claims
  WHERE clerk_id = 1;
key:
  SELECT claimant, claimed_on
  FROM claims
  WHERE clerk_id = 1;
reject: SELECT claimed_on, claimant FROM claims WHERE clerk_id = 1;
reject: SELECT claimant claimed_on FROM claims WHERE clerk_id = 1;
reject: SELECT claimant, claimed_on FROM claims;
expect:
  Ada Lund | 2026-03-03
  Captain Moss | 2026-03-05
  Captain Moss | 2026-03-08
coach: \* => List the two columns you need.
coach: claimed_on\s*,\s*claimant => Both are there. Now who came first, then the day.
coach: claimant\s+claimed_on => A comma is missing between the two names.
coach: ^(?![\s\S]*(clerk_id\s*=+\s*'?1\b|\b1'?\s*=+\s*clerk_id)) => The test has gone, or it asks for something else. Odile is number 1 in clerk_id.
coach: claimed\s+on\b => The name of that column has an underscore: claimed_on.
coach: ^(?![\s\S]*claimed_on) => The day is missing.
miss: Exactly two names after SELECT, with a comma between them.
```

You can now choose your columns, and the order they stand in. <<qid:sql_intro_03>> asks for a list with a single name on it.

```checkpoint
predict: What comes back?
  code:
    SELECT colour, thing FROM finds
    WHERE id = 9;
  (x) red \| garden gnome | Yes. Your list says colour first.
  ( ) garden gnome \| red | Read the list from the left.
spot: One comma is too many. Which line has it?
  code:
    SELECT name, platforms,
    FROM stations
    WHERE id = 2;
  answer: 1
  why: No comma after the last name.
  because: stops elsewhere
  fixed: SELECT name, platforms
choose: What decides the order of the columns in the answer?
  ( ) The order in the table | Only the star goes by that.
  (x) The list after SELECT | Yes, from left to right.
```

## Putting rows in order {#intro.sorting}

On Saturdays there is a queue at the counter. Odile has a look for people who push in, and they do it only once. The rows of an answer have nobody like her.

So far they came in the order of their `id`, or so it looked. That was habit and not a promise. SQL promises no [[row-order|order of rows]] unless you ask for one. Tomorrow, or in another database, they may arrive in another way.

So ask:

```sql body id=dearest-first
SELECT thing, worth FROM finds
WHERE station_id = 2
ORDER BY worth DESC;
```

```output
thing        | worth
-------------+------
tuba         | 240
suitcase     | 40
garden gnome | 15
```

[[order-by|ORDER BY]] sorts the answer by a column. It stands behind the test. Nothing moves on the shelves. Only your answer is in order.

`DESC` is short for descending, which means going down: from high to low. Without it the answer goes up, from low to high. You may write `ASC` for that, short for ascending. Few people bother.

You can sort text as well. It goes from A to Z, with one catch. SQLite puts all capitals in front of all small letters, so a Z comes before an a. With names of stations you will not notice, because each begins with a capital. A date sorts well too, if the year stands in front, as in ours.

```widget predict id=which-way
title: Up or down?
prompt: The three finds of Fennel Road are worth 9, 2 and 9 crowns. In which order do the numbers come?
code:
  SELECT worth FROM finds
  WHERE station_id = 3
  ORDER BY worth;
option: 9 2 9
  why: This query sorts.
option: 2 9 9 (x)
  why: Yes. No DESC, so it goes up.
option: 9 9 2
  why: That goes down. It needs a DESC.
```

### When two are equal

Two finds came in on the same day. Which one goes first, if you sort by the day? Nobody can say. SQL may put them either way round, and tomorrow the other way. This is called a tie. If it matters to you, name a second column. It decides wherever the first one cannot.

```widget scene id=queue
title: Four finds get in line
step: No order yet. The rows stand as they happen to come.
  table finds thing found_on worth
    umbrella 2026-03-06 6
    "garden gnome" 2026-03-06 15
    "left glove" 2026-03-07 3
    suitcase 2026-03-07 40
step: By worth, going down. All four differ, so each has its place.
  expr ORDER BY {worth DESC}
  table finds thing found_on worth
    suitcase 2026-03-07 40
    "garden gnome" 2026-03-06 15
    umbrella 2026-03-06 6
    "left glove" 2026-03-07 3
step: By day, the latest first. Two share the 7th, two the 6th. Within a pair, nothing is promised.
  expr ORDER BY {found_on DESC}
  table finds thing found_on worth
    "left glove" 2026-03-07 3
    suitcase 2026-03-07 40
    umbrella 2026-03-06 6
    "garden gnome" 2026-03-06 15
step: A second column settles it. Within each day, the dearer one goes first.
  expr ORDER BY found_on DESC, {worth DESC}
  table finds thing found_on worth
    suitcase 2026-03-07 40
    "left glove" 2026-03-07 3
    "garden gnome" 2026-03-06 15
    umbrella 2026-03-06 6
```

Each column has its own direction. A `DESC` counts only for the name in front of it. With `worth DESC, thing`, the worth goes down and the thing goes up.

```widget cell id=biggest-first
title: The big ones first
task: Show the names of all stations, those with the most platforms first. Stations with the same number of platforms go by name, from A to Z.
code:
  SELECT name FROM stations
  ORDER BY name;
key:
  SELECT name FROM stations
  ORDER BY platforms DESC, name;
accept: SELECT name FROM stations ORDER BY platforms DESC, name ASC;
reject: SELECT name FROM stations ORDER BY platforms DESC;
reject: SELECT name FROM stations ORDER BY platforms, name;
reject: SELECT name FROM stations ORDER BY platforms DESC, name DESC;
expect:
  Mirrow
  Fennel Road
  Pell Bridge
  Crab End
  Tolling Halt
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(name|Name|NAME)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Show only the name. You can sort by a column that you do not show.
coach: [Bb][Yy]\s+name => Platforms first. The name only settles a tie.
coach: platforms\s+[Dd][Ee][Ss][Cc]\s*;?\s*$ => Pell Bridge and Fennel Road are equal here. Say who goes first.
coach: [Bb][Yy]\s+[Dd][Ee][Ss][Cc]\b => DESC stands behind the column that it turns round.
coach: platforms\s*(,|;|$|[Aa][Ss][Cc]) => That starts with the small ones. One word turns it round.
coach: name\s+[Dd][Ee][Ss][Cc] => The names should go from A to Z.
miss: ORDER BY, the platforms going down, a comma, the name.
```

You can now put an answer in order, and settle a tie. Try <<qid:sql_intro_08>>.

```checkpoint
choose: In which order do rows come without `ORDER BY`?
  ( ) By their id | It often looks like that. Nobody promises it.
  (x) No order is promised | Yes. If it matters, say so.
choose: Which way does `DESC` go?
  (x) Down, from high to low | Yes. It is short for descending.
  ( ) Up, from low to high | That is what you get without it.
spot: SQLite stops at one of these lines. Which one?
  code:
    SELECT thing FROM finds
    ORDER BY worth
    WHERE station_id = 2;
  answer: 3
  why: The test comes too late. ORDER BY goes behind it.
  why 2: Too early, but SQLite only notices at the next line.
```

## More, less, and not the same {#intro.comparing}

Under the counter stands a small safe. A find goes in if it is worth 35 crowns or more. The equals sign is no help with that, unless you want to ask for each price in turn.

```sql body id=into-the-safe
SELECT thing, worth FROM finds
WHERE worth >= 35;
```

```output
thing       | worth
------------+------
tuba        | 240
false teeth | 35
suitcase    | 40
```

How the tuba got into the safe is a story for another day. It involves Bram, and some butter.

Signs like this one are called [[comparison|comparisons]]. You put them where the `=` was:

- `>` asks for more, and `<` asks for less.
- `>=` asks for at least that much, and `<=` for at most.
- `<>` asks whether two values are different.

The wide end of `>` is on the side of the larger value. In `>=` and `<=`, the equals sign comes second. Both signs belong together, so leave no space between them.

What is the difference between more than 9 and at least 9? The 9 itself. Watch it.

```widget scene id=edge
title: Who gets past the 9?
step: Four finds. One of them is worth 9 crowns.
  table finds thing worth
    umbrella 6
    umbrella 9
    "garden gnome" 15
    "false teeth" 35
step: More than 9. The second umbrella is worth 9, and 9 is not more than 9. It goes.
  table finds
    where worth > 9
step: At least 9. Now the 9 itself is good enough.
  table finds
    where worth >= 9
```

```widget predict id=more-than-two
prompt: The five stations have 4, 2, 2, 1 and 1 platforms. How many rows come back?
code:
  SELECT name FROM stations
  WHERE platforms > 2;
asks: rows
answer: 1
wrong: 3 => That would be at least 2, with an equals sign behind the >.
why: Only Mirrow has more than 2.
```

### Anything but

`<>` looks like two arrows that cannot stand each other, and that is a good way to remember it. You may also see `!=`, which means the same. SQLite and PostgreSQL take both.

These signs work on text too. `colour <> 'green'` leaves out the parrot, for example. One kind of row fails all of these tests, though, even this one: a row with [[null|NULL]] in that column. <<sec:sql:ama.null>> tells you why.

```widget cell id=all-but-mirrow
title: The inspector has seen Mirrow
task: Show the names of all stations except Mirrow.
code:
  SELECT name FROM stations
  WHERE name = 'Mirrow';
key:
  SELECT name FROM stations
  WHERE name <> 'Mirrow';
accept: SELECT name FROM stations WHERE name != 'Mirrow';
accept: SELECT name FROM stations WHERE id > 1;
reject: SELECT name FROM stations WHERE name <> 'mirrow';
reject: SELECT * FROM stations WHERE name <> 'Mirrow';
expect:
  Pell Bridge
  Fennel Road
  Crab End
  Tolling Halt
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(name|Name|NAME)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Only the names, please.
coach: '(?!Mirrow')\s*[Mm][^']*' => That is not how the table writes Mirrow. Copy the name letter for letter.
coach: [^<>!=]=\s*'Mirrow' => That keeps Mirrow, and sends all the others away.
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee]) => Mirrow is still on the list.
miss: Show the name, and test it: it should differ from 'Mirrow'.
hint: Two arrows, pointing away from each other.
```

You can now ask for more, for less, and for anything but.

```checkpoint
choose: Which sign asks for "at least 15"?
  ( ) `>` | That turns 15 itself away.
  (x) `>=` | Yes. 15 is good enough.
  ( ) `<=` | That asks for at most 15.
predict: The five stations have 4, 2, 2, 1 and 1 platforms. How many rows come back?
  code:
    SELECT name FROM stations
    WHERE platforms <= 2;
  asks: rows
  answer: 4
  wrong: 2 => The sign also lets the 2 itself through.
  why: All but Mirrow have at most 2.
choose: What does `<>` ask?
  ( ) Is it much smaller, or much larger? | How far apart they are does not matter.
  ( ) Are they the same? | That is what = asks.
  (x) Are they different? | Yes. Any difference will do.
```

## Each value once {#intro.distinct}

Who came to the counter this week? The table of claims will tell you: Mr Finch, Ada Lund, Mr Finch, Captain Moss, Mr Finch again. He loses umbrellas the way other people lose at cards. Eight claims make eight rows, and you want to hear each name once.

```sql body id=who-came
SELECT DISTINCT claimant
FROM claims;
```

```output
Mr Finch
Ada Lund
Captain Moss
Reverend Dole
Mrs Quince
```

Read it as "show me the different claimants". [[distinct|DISTINCT]] goes right behind `SELECT`. It looks at the rows of the answer, and shows each different row once. The table keeps all eight claims. Only your answer is shorter.

It promises no order. If you want the names from A to Z, add `ORDER BY claimant` at the end, as you did with the stations.

```widget predict id=colours-of-mirrow
title: Colours at station 1
prompt: The finds of station 1 are black, red, green, black and blue. How many rows come back?
code:
  SELECT DISTINCT colour
  FROM finds
  WHERE station_id = 1;
asks: rows
answer: 4
wrong: 5 => One colour comes twice.
wrong: 3 => The black stays, once.
why: Black, red, green and blue.
```

### It looks at the whole row

What if you list two columns? Many people think that `DISTINCT` belongs to the first of them. It does not. It compares whole rows of the answer.

```widget scene id=stamp-once
title: Same thing, same colour?
step: Four finds from Mirrow. The answer has two columns.
  table finds thing colour
    umbrella black
    "left glove" red
    umbrella black
    "left glove" blue
step: These two are equal in both columns.
  table finds thing colour
    umbrella black read
    "left glove" red
    umbrella black read
    "left glove" blue
step: So one of them is enough.
  table finds thing colour
    umbrella black
    "left glove" red
    "left glove" blue
step: The gloves differ in colour. As whole rows they are not equal, so both stay.
  table finds thing colour
    umbrella black
    "left glove" red read
    "left glove" blue read
```

That is also why you write the word once, in front of the whole list.

One piece of advice. When an answer shows something twice, do not reach for `DISTINCT` at once. Ask first why it is there twice. Those two black umbrellas from Mirrow are two umbrellas, not one that was written down twice.

```widget cell id=platform-numbers
title: Which sizes are there?
task: Show which numbers of platforms the stations have, each number once.
code: SELECT platforms FROM stations;
key:
  SELECT DISTINCT platforms
  FROM stations;
reject: SELECT DISTINCT name, platforms FROM stations;
reject: SELECT DISTINCT * FROM stations;
expect:
  4
  2
  1
coach: ^(?![\s\S]*[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt]) => Numbers come twice. A word is missing.
coach: [Cc][Tt]\s*, => There is no comma after DISTINCT.
coach: \*|,|name => Take platforms alone. Beside a name, all rows differ.
miss: DISTINCT and platforms.
```

You can now show each different value once. Try <<qid:sql_intro_07>>.

```checkpoint
choose: There are two columns after `DISTINCT`. What does it compare?
  ( ) The first column | It does not belong to one of them.
  (x) Both together, the whole row | Yes. All of it has to be the same.
predict: Mr Finch made three claims, with clerks 2, 2 and 3. How many rows come back?
  code:
    SELECT DISTINCT claimant, clerk_id
    FROM claims
    WHERE claimant = 'Mr Finch';
  asks: rows
  answer: 2
  wrong: 1 => The clerk was not always the same.
  wrong: 3 => Two of these rows are equal.
  why: Mr Finch with clerk 2, and with clerk 3.
spot: One word is too many. In which line?
  code:
    SELECT DISTINCT thing,
      DISTINCT colour
    FROM finds;
  answer: 2
  why: Once is enough. It counts for the whole list.
  fixed: colour
```

## How many? {#intro.counting}

Once a month, Odile writes to head office. Head office does not want to hear about the parrot. It wants a number.

```sql body id=all-finds
SELECT COUNT(*) FROM finds;
```

```output
12
```

[[count-star|COUNT(*)]] counts rows. The round brackets, also called parentheses, belong to `COUNT`: what it should count stands inside them. The star there means whole rows, whatever is in them.

The answer is a table as before, but a tiny one. It has one row and one column. The twelve things themselves do not come along. You asked how many, not which.

This is good for more than letters to head office. Before you ask for all rows of a table you do not know, count them. It is nicer to hear "four million" than to watch them go by.

### First the test, then the count

How many stations have a single platform? Add a test:

```sql body id=single-platform
SELECT COUNT(*) FROM stations
WHERE platforms = 1;
```

```output
2
```

`COUNT` stands in the first line, and yet it works last here. That puzzles people. Think of a porter at a door, with a clicker in his hand. He clicks once for each guest. He cannot begin before it is clear who gets in.

```widget scene id=clicker
title: The porter with the clicker
step: FROM goes first. All five stations are there.
  table stations name platforms
    Mirrow 4
    "Pell Bridge" 2
    "Fennel Road" 2
    "Crab End" 1
    "Tolling Halt" 1
step: WHERE goes second. Only two stations pass the test.
  table stations name platforms
    Mirrow 4
    "Pell Bridge" 2
    "Fennel Road" 2
    "Crab End" 1 read
    "Tolling Halt" 1 read
step: Now COUNT gets to work. It clicks once for each row that is left.
  table stations name platforms
    "Crab End" 1 read
    "Tolling Halt" 1 read
  box clicker number 2 write
step: The clicker is the whole answer: one row with one number.
  table result COUNT(*)
    2 new
```

So the order on paper is not the [[clause-order|order of work]]. SQL thinks `FROM`, then `WHERE`, then `SELECT`. Behind the counter, the database may take a short cut, but the answer is the same as if it had gone that way. Keep this in mind, and many odd things in SQL stop being odd.

```widget predict id=count-pink
title: Pink again
prompt: Nothing pink was ever found. What comes back?
code:
  SELECT COUNT(*) FROM finds
  WHERE colour = 'pink';
option: 0 (x)
  why: Yes. One row, and it says 0.
option: Nothing. The answer has no rows
  why: A count has an answer even here.
option: 12
  why: The test comes first. No find gets past it.
```

```widget cell id=captain-moss
title: How often did the captain come?
task: How many claims did Captain Moss make? Show the number.
code: SELECT * FROM claims;
key:
  SELECT COUNT(*) FROM claims
  WHERE claimant = 'Captain Moss';
accept: SELECT COUNT(claimant) FROM claims WHERE claimant = 'Captain Moss';
reject: SELECT COUNT(*) FROM claims;
reject: SELECT * FROM claims WHERE claimant = 'Captain Moss';
reject: SELECT COUNT(*) FROM claims WHERE clerk_id = 1;
expect: 2
coach: [Cc][Oo][Uu][Nn][Tt]\s*\* => COUNT takes the star in round brackets.
coach: ^(?![\s\S]*[Cc][Oo][Uu][Nn][Tt]\s*\() => That does not count yet. The task asks how many.
coach: [Tt]\s*\(\s*(\w+\.)?[Ff][Ee][Ee] => One of his claims has no fee, so count the rows.
coach: claimant\s*(=+|[Ii][Nn]\s*\(|[Ll][Ii][Kk][Ee])\s*'(?!Captain Moss') => Copy the name letter for letter: Captain Moss.
coach: ^(?![\s\S]*claimant) => Which claims are the captain's? His name is in claimant.
coach: , => Only the number.
miss: Count the rows of claims in which claimant is 'Captain Moss'.
```

You can now count rows, and you know what happens before the counting. Two questions ask for that: <<qid:sql_intro_04>> without a test, and <<qid:sql_intro_10>> with one.

```checkpoint
predict: The five stations have 4, 2, 2, 1 and 1 platforms. What comes back?
  code:
    SELECT COUNT(*) FROM stations
    WHERE platforms = 2;
  answer: 2
  wrong: 4 => That adds the platforms up. COUNT counts rows.
  wrong: 5 => The test comes first.
  why: Two stations pass the test, Pell Bridge and Fennel Road.
choose: Which happens first, the test or the count?
  (x) The test | Yes. Only rows that pass are counted.
  ( ) The count, it stands first | It does on paper. The work goes another way.
choose: How many rows does the answer to such a count have?
  (x) One | Yes, with the number in it.
  ( ) As many as were counted | Those rows do not come along.
```

## A column that is not there {#intro.calculating}

Whoever hands in a lost thing gets half its worth as a thank-you. That is a rule of the railway. No table has a column for it. None is needed, because SQL can work it out:

```sql body id=thank-you
SELECT thing, worth / 2 AS half
FROM finds
WHERE station_id = 2;
```

```output
thing        | half
-------------+-----
tuba         | 120
garden gnome | 7
suitcase     | 20
```

The sum is done afresh for each row. You have four [[arithmetic-operator|signs for sums]]: `+`, `-`, `*` for times, and `/` for divided by. Yes, the star again. Between two values it means times. Round brackets go first, as in school.

[[column-alias|AS]] gives the new column a name, its alias. Without one, SQLite writes the sum itself at the top, and that is no beauty. The name lives in this answer only. In the table, nothing has changed.

Choose a name that no column has yet, and nobody gets confused. You can sort by it too: `ORDER BY half`. In a test, write the sum again. `WHERE` does its work before `SELECT`, so the new name does not exist at that point. SQLite looks the other way, but PostgreSQL will not have it.

Here is a price for you to play with. What nobody claims is sold in the spring, for its worth plus 2 crowns for the dusting. Change the 2, or try another sign.

```widget cell id=spring-sale
title: The spring sale
code:
  SELECT thing, worth + 2 AS price
  FROM finds
  WHERE station_id = 3;
```

### The lost half

Look at the garden gnome once more. It is worth 15 crowns, and half of that is seven and a half. The answer says 7.

```widget scene id=machine
title: Fifteen divided by two
step: Two whole numbers go in.
  expr {15 / 2}
step: A whole number comes out. The half is dropped, not rounded.
  expr 15 {/} 2
  tile answer "7" new
step: Give one of them a point. SQL now counts with parts too, and the half stays.
  expr 15 / {2.0}
  tile answer "7.5" new
```

This is [[integer-division|integer division]]. SQLite does it, and so does PostgreSQL. Some other databases keep the half. If you need it, do not leave it to luck: divide by `2.0`.

```widget spot id=short-changed
title: Short-changed
prompt: The finder of the gnome should get 7.5 crowns, and gets 7. Which line is to blame?
code:
  SELECT thing,
    worth / 2 AS half
  FROM finds
  WHERE id = 9;
answer: 2
why: Both numbers are whole, so the half is dropped.
because: wrong result
fixed: worth / 2.0 AS half
output: garden gnome | 7.5
```

You can now work out a new column, name it, and keep its half.

```checkpoint
predict: The false teeth are worth 35 crowns. What comes back?
  code:
    SELECT worth / 2 FROM finds
    WHERE thing = 'false teeth';
  answer: 17
  wrong: 17.5 => Two whole numbers. What happens to the half?
  wrong: 18 => SQL does not round here. It drops.
  why: 35 and 2 are both whole numbers, so the half is dropped.
choose: What does `AS half` change?
  ( ) The name of the column in the table | The table never hears of it.
  (x) The name at the top of the answer | Yes, and nothing else.
  ( ) The worth of the things | They are worth what they were.
choose: You need the part after the point. What do you write?
  ( ) `worth / 2` | Both are whole numbers, so it is dropped.
  (x) `worth / 2.0` | Yes. One number with a point is enough.
  ( ) `worth / 2 AS 2.0` | AS gives names. It does no sums.
```

## Recap {#intro.recap}

One chapter ago, an alias was something for spies.

- List your columns, with a comma between the names: <<sec:sql:intro.columns>>.
- No order without `ORDER BY`, and `DESC` goes down: <<sec:sql:intro.sorting>>.
- `>=` lets the value itself through, `>` does not: <<sec:sql:intro.comparing>>.
- `DISTINCT` shows each different row once: <<sec:sql:intro.distinct>>.
- In <<sec:sql:intro.counting>> you saw it: first the test, then `COUNT(*)`.
- Two whole numbers lose their half: <<sec:sql:intro.calculating>>.

You have seen all that the Introductory tier needs. Its ten questions begin with <<qid:sql_intro_01>>.
