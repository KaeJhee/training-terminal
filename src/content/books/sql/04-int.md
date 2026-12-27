## Tables that point at each other {#int.keys}

You know the small number at the end of a sentence in a serious book. It says: go to the foot of the page, there is more. Tables do the same.

```sql body id=gnome-station
SELECT thing, station_id
FROM finds
WHERE id = 9;
```

```output
thing        | station_id
-------------+-----------
garden gnome | 2
```

The gnome comes from station 2. That is not a great help if you want to send a postcard. But the 2 is a signpost. It leads to a row in another table, the one in `stations` with the `id` 2.

```widget scene id=signpost
title: Follow the number
step: The gnome has a 2 where you hoped for a name.
  table finds thing station_id
    "garden gnome" 2 read
    "false teeth" 4
step: Take the 2 over to the stations, and go down the id column.
  table finds thing station_id
    "garden gnome" 2 read
    "false teeth" 4
  table stations id name
    1 Mirrow
    2 "Pell Bridge"
    4 "Crab End"
step: There it is. The gnome comes from Pell Bridge.
  table finds thing station_id
    "garden gnome" 2 read
    "false teeth" 4
  table stations id name
    1 Mirrow
    2 "Pell Bridge" read
    4 "Crab End"
step: The teeth follow their own number. They come from Crab End.
  table finds thing station_id
    "garden gnome" 2
    "false teeth" 4 read
  table stations id name
    1 Mirrow
    2 "Pell Bridge"
    4 "Crab End" read
```

### Two kinds of key

The `id` of a table is its [[primary-key|primary key]]. No two rows share it, so it always means one row and no other. Names cannot promise that. There may be a second Mr Finch one day, and heaven help the umbrellas.

A column that holds a key from another table is a [[foreign-key|foreign key]]. `station_id` in `finds` is one, and `clerk_id` in `claims` is another. The key may even be from the same table: `boss_id` in `clerks` leads to another clerk. Many rows may hold the same number: five finds point at station 1.

Why not write the name on every find? Because one day Pell Bridge gets a new name. Now Odile changes one row in one table. With names everywhere she would have to change every find from there, and she would miss one.

One thing a foreign key does not do here: SQLite does not check it, unless you switch that on. A find could point at station 77. PostgreSQL would refuse.

### Whose id?

Both tables have an `id`. To say which one you mean, put the table in front, with a dot: `finds.id`, `stations.id`. That is a [[qualified-name|full name]] for a column. With one table you can leave it out, as we did above. With two you will soon be glad of it.

```widget cell id=station-four
title: Where the teeth were found
task: The false teeth have a 4 in station_id. Show the name of that station.
code:
  SELECT name FROM stations
  WHERE platforms = 4;
key:
  SELECT name FROM stations
  WHERE id = 4;
accept: SELECT stations.name FROM stations WHERE stations.id = 4;
reject: SELECT * FROM stations WHERE id = 4;
reject: SELECT id FROM stations WHERE id = 4;
expect: Crab End
coach: platforms\s*= => That is how many platforms it has, not which station it is.
coach: station_id => That is its name in finds. Among the stations it is called id.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(name|Name|NAME)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Only the name, please.
miss: Which column says which station it is?
```

You can now follow a number from one table into another.

```checkpoint
choose: Why is the station not written out on every find?
  ( ) To save ink | A number is shorter, but that is not the point.
  (x) A new name is then changed in one place | Yes. Many copies would soon disagree.
  ( ) Text is not allowed in that table | It holds plenty of text, such as thing.
choose: What does a primary key promise?
  (x) No two rows share it | Yes. So it means one row.
  ( ) The rows are sorted by it | Only ORDER BY promises an order.
  ( ) Every number is used | A row can go, and its number with it.
predict: The parrot has a 1 in station_id. Station 1 is Mirrow, station 2 is Pell Bridge. What comes back?
  code:
    SELECT name FROM stations
    WHERE stations.id = 1;
  answer: Mirrow
  why: The 1 on the parrot leads to that row.
```

## Two tables side by side {#int.join}

Bram has two lists, the finds and the claims. He wants to know who came for what. So he runs a finger down each of them, and wherever the numbers match, he copies both lines next to each other. It takes him an afternoon. You can do it in one query. Only his own claims count, and Bram is clerk 2. The first two lines glue the name and the thing together, as on the label of the gnome.

```sql body id=who-wants-what
SELECT claims.claimant || ': '
       || finds.thing AS label
FROM finds
JOIN claims
  ON claims.find_id = finds.id
WHERE claims.clerk_id = 2;
```

```output
label
--------------------------
Mr Finch: umbrella
Mr Finch: parrot
Reverend Dole: false teeth
```

[[join|JOIN]] names the second table. `ON` says which rows belong together, here a claim and the find whose number it holds. Each pair becomes one long row, with the columns of both tables. After that, `WHERE` and `SELECT` work as before, only on longer rows.

`INNER JOIN` is the same thing in full. Which of the two tables you name first makes no difference to the pairs.

Do not leave out the `ON`. SQLite would then put every find beside every claim. That makes 96 pairs, and nearly all of them are nonsense.

```widget scene id=pairing
title: One row for each pair
step: ON compares find_id with id.
  table finds id thing
    2 tuba
    5 parrot
    9 "garden gnome"
  table claims find_id claimant
    2 "Ada Lund"
    5 "Mr Finch"
    5 "Captain Moss"
step: The tuba has one claim: one pair.
  table finds id thing
    2 tuba read
    5 parrot
    9 "garden gnome"
  table claims find_id claimant
    2 "Ada Lund" read
    5 "Mr Finch"
    5 "Captain Moss"
step: The parrot has two: two pairs.
  table finds id thing
    2 tuba
    5 parrot read
    9 "garden gnome"
  table claims find_id claimant
    2 "Ada Lund"
    5 "Mr Finch" read
    5 "Captain Moss" read
step: No claim on the gnome: no row.
  table finds id thing
    2 tuba
    5 parrot
    9 "garden gnome" gone
  table claims find_id claimant
    2 "Ada Lund"
    5 "Mr Finch"
    5 "Captain Moss"
step: Three pairs, three rows.
  table pairs thing claimant
    tuba "Ada Lund" new
    parrot "Mr Finch" new
    parrot "Captain Moss" new
```

### The parrot comes twice

Mr Finch and Captain Moss both say that the parrot is theirs. The parrot has not said. So its one row in `finds` has two partners in `claims`, and it stands in the answer twice. This is called [[join|fan-out]]. It is right, because there are two pairs. But remember it when you count. If you count the rows of such a `JOIN`, you count claims, and not things. A sum has the same trouble: it adds the worth of a find once for each of its claims.

The other way round, a row without a partner is not in the answer at all. Half of the finds never show up in such a `JOIN`, because nobody has asked for them.

```widget predict id=claims-and-finds
title: Everybody and their find
prompt: There are 8 claims. The one of Mrs Quince has NULL in find_id. The others hold the number of a find. How many rows come back?
code:
  SELECT claims.claimant FROM claims
  JOIN finds
    ON finds.id = claims.find_id;
asks: rows
answer: 7
wrong: 8 => NULL equals nothing, so one claim has no partner.
wrong: 12 => Finds without a claim are left out.
why: Seven claims have a partner, one pair each.
```

### The wrong pair

Both tables have an `id`, and it is tempting to put those two together. SQL will do it without a word, and the answer looks fine. But claim 6 has nothing to do with find 6. They only share a number, like two people in room 6 of two hotels. So look for the foreign key first, and pair it with the `id` that it points at.

```widget spot id=id-with-id
title: Whose teeth?
prompt: The teeth are find 7, and Reverend Dole claimed them. This says it was Mrs Quince. Which line is to blame?
code:
  SELECT claims.claimant
  FROM claims JOIN finds
    ON claims.id = finds.id
  WHERE finds.id = 7;
answer: 3
why: Claim 7 meets find 7, by pure chance. The number to follow is in find_id.
because: wrong result
fixed: ON claims.find_id = finds.id
output: Reverend Dole
```

```widget cell id=quiet-stations
title: Lost at a small station
task: Which things were found at stations with only 1 platform? Show the thing of each.
code:
  SELECT finds.thing FROM finds
  JOIN stations
    ON stations.id = finds.id
  WHERE stations.platforms = 1;
key:
  SELECT finds.thing FROM finds
  JOIN stations
   ON stations.id = finds.station_id
  WHERE stations.platforms = 1;
reject: SELECT finds.thing FROM finds JOIN stations ON stations.id = finds.station_id;
reject: SELECT finds.thing FROM finds JOIN stations ON stations.id = finds.id WHERE stations.platforms = 1;
expect: false teeth
coach: finds\.id\s*=|=\s*finds\.id\b => finds.id numbers the finds, not the stations.
coach: ^(?![\s\S]*(platforms|[Ww][Hh][Ee][Rr][Ee])) => Those are the finds of all stations.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(thing|Thing|THING)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Only the thing, please.
miss: Check two things: the columns behind ON, and the test for 1 platform.
```

You can now lay two tables side by side. <<qid:sql_int_01>> asks for it.

```checkpoint
choose: What does `ON` say?
  (x) Which rows belong together | Yes. It tests a pair.
  ( ) Which columns are shown | That is the job of SELECT.
  ( ) Which table comes first | FROM and JOIN say that.
predict: Two claims hold the number 5 in find_id. How many rows come back?
  code:
    SELECT claims.claimant FROM finds
    JOIN claims
      ON claims.find_id = finds.id
    WHERE finds.id = 5;
  asks: rows
  answer: 2
  why: One find, two partners, two rows.
choose: What does a plain `JOIN` do with a find that nobody claimed?
  ( ) It shows it with an empty place | Another join does that. Wait and see.
  (x) It leaves it out | Yes. No pair, no row.
```

## Three tables, short names {#int.three-tables}

Odile has been on her feet all week. Which things did people ask her for? The name Odile Plum is in `clerks`, the thing is in `finds`, and `claims` knows both numbers. So we need all three.

```sql body id=asked-odile
SELECT f.thing
FROM claims c
JOIN finds f ON f.id = c.find_id
JOIN clerks k ON k.id = c.clerk_id
WHERE k.name = 'Odile Plum';
```

```output
tuba
parrot
umbrella
```

A second `JOIN` takes the long rows of the first one and makes them longer still. You can [[join-chain|go on like that]], from table to table, as long as there is a number to follow.

Build such a query one `JOIN` at a time. Run it with two tables, look at the rows, and then add the third. If something goes wrong, you know which line did it.

### Short names

At home, your full name is only used when you are in trouble. The rest of the time a short one will do. Tables get one as well: `claims c` means that this query calls it `c`. That is a [[table-alias|table alias]]. You can write `claims AS c` too.

You choose the letter. The clerks got a `k`, because `c` was taken. A word works too, if you like your queries chatty. The short name lives for one query, and the table itself never hears of it.

```widget anatomy id=short-names
title: Where the short name is made
code: JOIN finds f ON f.id = c.find_id
because: fragment
piece: JOIN finds | the next table | Its full name, once.
piece: f | its short name | Made here, used everywhere.
piece: ON | the test | What makes two rows a pair?
piece: f.id = | one column | With its table in front.
piece: c.find_id | the other column | The c was made after FROM.
```

Isn't it odd that `SELECT f.thing` stands above the line where `f` is made? You know why it works. `FROM` is worked out first.

```widget scene id=chain
title: From claim to find, from claim to clerk
step: One claim. It holds two numbers.
  table claims claimant find_id clerk_id
    "Ada Lund" 2 1 read
step: The first JOIN follows find_id. Now the row knows the thing.
  table claims claimant find_id clerk_id
    "Ada Lund" 2 1
  table finds id thing
    2 tuba read
step: The second JOIN follows clerk_id, and adds the clerk.
  table claims claimant find_id clerk_id
    "Ada Lund" 2 1
  table finds id thing
    2 tuba
  table clerks id name
    1 "Odile Plum" read
step: One long row out of three tables.
  table joined claimant thing name
    "Ada Lund" tuba "Odile Plum" new
```

Once a table has a short name, the full one is gone for this query. SQLite even says that there is no such column, although you can see it in the table with your own eyes.

```widget spot id=full-name
title: No such column?
prompt: SQLite says there is no column claims.claimant. Which line needs a repair?
code:
  SELECT claims.claimant
  FROM claims c
  WHERE c.clerk_id = 1;
answer: 1
why: The table is called c here, so its column is c.claimant.
fixed: SELECT c.claimant
```

```widget cell id=claimed-from-mirrow
title: Somebody wants it back
task: Which things from Mirrow were claimed? Show the thing, once for each claim.
code:
  SELECT f.thing FROM claims c
  JOIN finds f ON f.id = c.find_id
  JOIN stations s
    ON s.id = f.station_id;
key:
  SELECT f.thing FROM claims c
  JOIN finds f ON f.id = c.find_id
  JOIN stations s
    ON s.id = f.station_id
  WHERE s.name = 'Mirrow';
reject: SELECT f.thing FROM claims c JOIN finds f ON f.id = c.find_id JOIN stations s ON s.id = f.station_id;
reject: SELECT DISTINCT f.thing FROM claims c JOIN finds f ON f.id = c.find_id JOIN stations s ON s.id = f.station_id WHERE s.name = 'Mirrow';
expect:
  umbrella
  parrot
  parrot
  umbrella
coach: [Dd][Ii][Ss][Tt] => Once for each claim, please.
coach: ^(?=[\s\S]*find_id)(?![\s\S]*([Ww][Hh][Ee][Rr][Ee]|[Aa][Nn][Dd])) => Those are the claimed things of all stations.
coach: [\s(]([Ss]\w*\.)?name\s*(=+|[Ii][Nn]\s*\(|[Ll][Ii][Kk][Ee])\s*'(?!Mirrow') => Letter for letter: Mirrow.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(thing|Thing|THING)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Only the thing, please.
miss: Keep the chain as it was, and add one test, on s.name.
```

You can now walk from table to table. <<qid:sql_int_09>> needs three of them.

```checkpoint
choose: How many `JOIN`s put three tables side by side?
  ( ) One | One JOIN adds one table.
  (x) Two | Yes. FROM names the first.
  ( ) Three | FROM needs no JOIN.
fill: The query calls stations s. What goes in front of the dot?
  code:
    SELECT [[1]].name
    FROM stations s;
  blank: s | short name
  wrong: stations => That name is gone for this query.
  why: The short name takes over.
choose: Where is a short name made?
  ( ) After `SELECT` | There it is only used.
  (x) Behind the name of the table | Yes, after FROM or JOIN.
```

## Rows in piles {#int.groups}

Washing day. One heap on the floor becomes a white pile, a dark pile, and the red sock on its own. Now you can say something about each pile.

"What is the dearest find?" gives one number. "What is the dearest find of each station?" gives one for each pile:

```sql body id=dearest-each
SELECT station_id, MAX(worth)
FROM finds
GROUP BY station_id;
```

```output
station_id | MAX(worth)
-----------+-----------
1          | 6
2          | 240
3          | 9
4          | 35
```

[[group-by|GROUP BY]] puts rows with the same value into one pile. Then the aggregate works on each pile alone, and each pile gives one row. Twelve finds, four piles, four rows. Tolling Halt has no find, so it has no pile.

More than one aggregate may look at the same pile. `COUNT(*)`, `SUM(worth)` and `MAX(worth)` can stand side by side, and each gives its number for each pile. If there is a `WHERE`, it goes first, and only the rows that pass are sorted into piles.

```widget scene id=piles
title: Four finds, two piles
step: Four finds, from two stations.
  table finds thing station_id worth
    tuba 2 240
    "left glove" 1 3
    suitcase 2 40
    umbrella 1 6
step: Everything from station 1 goes on one pile.
  table finds thing station_id worth
    tuba 2 240
    "left glove" 1 3 read
    suitcase 2 40
    umbrella 1 6 read
step: Everything from station 2 goes on another.
  table finds thing station_id worth
    tuba 2 240 read
    "left glove" 1 3
    suitcase 2 40 read
    umbrella 1 6
step: SUM(worth) presses each pile into one number. Two piles, two rows.
  table sums station_id SUM(worth)
    1 9 new
    2 280 new
```

The answer often comes back sorted by pile. Nobody promises that. If you want an order, ask for it.

```widget predict id=colour-piles
title: How many colours?
prompt: The finds are black, gold, red, green, white and blue. The suitcase has NULL as its colour. How many rows come back?
code:
  SELECT colour, COUNT(*) FROM finds
  GROUP BY colour;
asks: rows
answer: 7
wrong: 6 => And where does the suitcase go?
wrong: 12 => That is one for each find. Here it is one for each pile.
why: Six colours, and one pile for the empty places.
```

### What may stand beside the pile

In the row for a pile, the station is clear, because the whole pile shares it. The biggest worth is clear too. But what is the `thing` of a pile with a tuba, a gnome and a suitcase in it?

```widget spot id=thing-of-a-pile
title: Which thing?
prompt: Beside each count stands one thing that nobody chose. Which line is to blame?
code:
  SELECT station_id,
         thing,
         COUNT(*)
  FROM finds
  GROUP BY station_id;
answer: 2
why 5: One pile for each station is what we want. Look at what stands beside the count.
why: A pile holds many things. SQLite takes one from any of its rows. PostgreSQL refuses the query.
because: wrong result
fixed: MIN(thing),
output:
  1 | left glove | 5
  2 | garden gnome | 3
  3 | Umbrella | 3
  4 | false teeth | 1
```

Such a column is called a [[group-by|bare column]]. There are two honest ways out: put it into an aggregate, or group by it as well. `GROUP BY station_id, colour` makes one pile for each pair. SQLite knows one exception: beside a single `MAX` or `MIN`, the bare column comes from the row that holds that value. PostgreSQL refuses this too.

### Piles with names

Nobody outside the office knows who station 2 is. So put the tables side by side first, and make the piles from the long rows. `JOIN` comes before `GROUP BY`, and then you can group by the name of the station:

```sql body id=named-piles
SELECT s.name, MAX(f.worth) AS top
FROM stations s
JOIN finds f
  ON f.station_id = s.id
GROUP BY s.id, s.name;
```

```output
name        | top
------------+----
Mirrow      | 6
Pell Bridge | 240
Fennel Road | 9
Crab End    | 35
```

Why the id as well? Two stations of the same name would land in one pile. With the id in the list they stay apart.

```widget cell id=how-often
title: Our best customers
task: How often did each person come? Show the claimant, and the number of their claims.
code:
  SELECT claimant, COUNT(*)
  FROM claims;
key:
  SELECT claimant, COUNT(*)
  FROM claims
  GROUP BY claimant;
accept: SELECT claimant, COUNT(id) FROM claims GROUP BY claimant;
reject: SELECT claimant, COUNT(*) FROM claims GROUP BY id;
reject: SELECT claimant, COUNT(fee) FROM claims GROUP BY claimant;
expect:
  Ada Lund | 1
  Captain Moss | 2
  Mr Finch | 3
  Mrs Quince | 1
  Reverend Dole | 1
coach: ^(?![\s\S]*([Gg][Rr][Oo][Uu][Pp]|[Oo][Vv][Ee][Rr])) => Without piles, the whole table is one pile.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\([^)]*(fee|find_id) => That skips the claims where this column is empty.
coach: \)\s*,\s*claimant => Both are there. The claimant comes first.
coach: ^(?![\s\S]*[Cc][Oo][Uu][Nn][Tt]\s*\() => The number of claims is missing.
miss: One pile for each claimant. Show the claimant, then the number of claims.
```

You can now count, add and compare pile by pile. <<qid:sql_int_03>> is about one table, <<qid:sql_int_04>> about two.

```checkpoint
choose: How many rows does an answer with `GROUP BY` have?
  ( ) One for each row of the table | They have gone into piles.
  (x) One for each pile | Yes, however big the pile is.
  ( ) Always one | That is an aggregate without GROUP BY.
predict: The red finds are two gloves, a gnome and an Umbrella. What comes back?
  code:
    SELECT COUNT(*) FROM finds
    WHERE colour = 'red'
    GROUP BY colour;
  answer: 4
  why: WHERE keeps the red ones, and they make a single pile.
choose: You write `GROUP BY colour`. Which column may stand beside `COUNT(*)`?
  (x) `colour` | Yes. The whole pile shares it.
  ( ) `thing` | A pile may hold many things.
  ( ) `id` | Every row of the pile has a different one.
```

## Tests for whole piles {#int.having}

Odile would like a word with everybody who came more than once. "Once is bad luck", she says. "Twice is a hobby."

How often somebody came is not written in any row. It is only known when the piles are made. So the test has to wait until then:

```sql body id=regulars
SELECT claimant,
       COUNT(*) AS visits
FROM claims
GROUP BY claimant
HAVING COUNT(*) > 1;
```

```output
claimant     | visits
-------------+-------
Captain Moss | 2
Mr Finch     | 3
```

[[having|HAVING]] is a test for piles. It stands behind `GROUP BY`, and it keeps or drops a whole pile at a time. An aggregate may stand in it, because by then there is something to count.

`WHERE` cannot do that. It works before there are any piles, one row at a time.

The count has a name here, `visits`. SQLite would let you write `HAVING visits > 1` as well, but PostgreSQL would not. So write the count out, and it works in both.

```widget spot id=too-early
title: Too early
prompt: SQLite says: misuse of aggregate function COUNT(). Which line is to blame?
code:
  SELECT claimant
  FROM claims
  WHERE COUNT(*) > 1;
answer: 3
why: WHERE looks at one row, and there is no pile yet. This is a job for HAVING.
```

### Two sieves

A query can have both. `WHERE` is the first sieve and lets single rows through. Then come the piles, made of what is left. `HAVING` is the second sieve, for whole piles.

It is like fruit. First you throw out the bad cherries, one at a time. Then you put the rest in baskets, and send back every basket that is too light.

```widget scene id=two-sieves
title: First rows, then piles
step: Four claims. Who took more than one with a fee?
  table claims claimant clerk_id fee
    "Ada Lund" 1 20
    "Captain Moss" 1 NULL
    "Mr Finch" 3 1
    "Captain Moss" 1 1
step: WHERE fee IS NOT NULL drops a row.
  table claims claimant clerk_id fee
    "Ada Lund" 1 20
    "Captain Moss" 1 NULL gone
    "Mr Finch" 3 1
    "Captain Moss" 1 1
step: GROUP BY clerk_id makes two piles of the rest.
  table piles clerk_id COUNT(*)
    1 2 new
    3 1 new
step: HAVING COUNT(*) > 1 drops a pile.
  table piles clerk_id COUNT(*)
    1 2
    3 1 gone
```

Which sieve is yours? Ask what you are testing. "Red things" is about a row, so it goes in `WHERE`. "More than two of them" is about a pile, so it goes in `HAVING`.

```widget predict id=rich-stations
title: Where the money is
prompt: The sums of the stations 1 to 4 are 17, 295, 20 and 35. What comes back?
code:
  SELECT station_id FROM finds
  GROUP BY station_id
  HAVING SUM(worth) > 50;
answer: 2
wrong: 295 => That is the sum, not the station.
why: Only the pile of station 2 has more than 50.
```

```widget cell id=quiet-days
title: Quiet days
task: On which days did fewer than two finds come in? Show found_on and the number of finds.
code:
  SELECT found_on, COUNT(*)
  FROM finds
  GROUP BY found_on;
key:
  SELECT found_on, COUNT(*)
  FROM finds
  GROUP BY found_on
  HAVING COUNT(*) < 2;
accept: SELECT found_on, COUNT(*) FROM finds GROUP BY found_on HAVING COUNT(*) = 1;
reject: SELECT found_on, COUNT(*) FROM finds GROUP BY found_on HAVING COUNT(*) <= 2;
reject: SELECT found_on, COUNT(*) FROM finds GROUP BY found_on HAVING COUNT(*) > 2;
expect:
  2026-03-05 | 1
  2026-03-08 | 1
coach: ^(?![\s\S]*\(\s*[Ss][Ee][Ll])[\s\S]*[Ww][Hh][Ee][Rr][Ee] => WHERE tests rows. Here a pile is tested.
coach: ^(?![\s\S]*[Nn][Oo][Tt])[\s\S]*\)\s*(>\s*[1-9]|>=\s*[2-9]) => That finds the busy days.
coach: \)\s*(<=\s*2|<\s*3)\b => That lets the 2 in.
coach: ^(?![\s\S]*,) => Show the day and the number.
coach: ^(?![\s\S]*([Hh][Aa][Vv]|\(\s*[Ss][Ee][Ll])) => Nothing tests the piles yet.
coach: \)\s*(AS\s+\w+\s*)?,\s*found_on => The day comes first, then the number.
miss: Show the day and the count. Test the count behind GROUP BY.
```

You can now test a whole pile. <<qid:sql_exp_02>> wants a test for piles. In <<qid:sql_int_10>>, look closely at what is tested: a row or a pile?

```checkpoint
choose: What does `HAVING` test?
  ( ) Each row | That is what WHERE does.
  (x) Each pile | Yes, once the piles are made.
  ( ) Each column | Columns are chosen by SELECT.
choose: Only finds worth more than 5 should be counted. Where does `worth > 5` go?
  (x) Into `WHERE` | Yes. It is about single finds.
  ( ) Into `HAVING` | A pile has no worth of its own.
predict: Mr Finch came three times, Captain Moss twice, the others once. What comes back?
  code:
    SELECT claimant FROM claims
    GROUP BY claimant
    HAVING COUNT(*) > 2;
  answer: Mr Finch
  why: Only his pile has more than two rows.
```

## Rows without a partner {#int.left-join}

There is a report to write: stations 3 to 5, and what was found there. In Tolling Halt nobody ever loses anything. A plain `JOIN` would leave it out, and the stationmaster would write a letter.

```sql body id=small-report
SELECT st.name, f.thing
FROM stations st
LEFT JOIN finds f
  ON f.station_id = st.id
WHERE st.id >= 3
ORDER BY st.id, f.id;
```

```output
name         | thing
-------------+------------
Fennel Road  | umbrella
Fennel Road  | right glove
Fennel Road  | Umbrella
Crab End     | false teeth
Tolling Halt | NULL
```

[[left-join|LEFT JOIN]] keeps every row of the left table, the one named first. If a row finds no partner, it stays, and the places of the right table are filled with NULL. It is like a dinner with an empty chair. The guest did not come, but the chair is there, and you can count it.

Left and right have nothing to do with the table on the screen. Left is the one you name first. There is a `RIGHT JOIN` for the other side, and a `FULL JOIN` for both. Most people name the important table first, and seldom need them.

For rows with a partner, nothing changes. Three partners still make three rows, as Fennel Road shows.

```widget scene id=empty-chair
title: The chair stays
step: stations is the left table, finds the right one.
  table stations id name
    4 "Crab End"
    5 "Tolling Halt"
  table finds station_id thing
    2 tuba
    4 "false teeth"
    2 suitcase
step: Crab End looks for a 4, and finds the teeth.
  table stations id name
    4 "Crab End" read
    5 "Tolling Halt"
  table finds station_id thing
    2 tuba
    4 "false teeth" read
    2 suitcase
step: Tolling Halt looks for a 5. There is none.
  table stations id name
    4 "Crab End"
    5 "Tolling Halt" read
  table finds station_id thing
    2 tuba
    4 "false teeth"
    2 suitcase
step: LEFT JOIN keeps the row all the same, with NULL on the right.
  table both name thing
    "Crab End" "false teeth"
    "Tolling Halt" NULL new
```

### Counting empty chairs

`COUNT(*)` counts rows, and the row of Tolling Halt is there. `COUNT` with a column in it [[count-star|counts the values]] of that column, and steps over NULL.

```widget predict id=star-or-column
title: How many finds in Tolling Halt?
prompt: Nothing was ever found at station 5. What comes back?
code:
  SELECT COUNT(*) || ' and '
         || COUNT(f.id)
  FROM stations st LEFT JOIN finds f
    ON f.station_id = st.id
  WHERE st.id = 5;
option: 0 and 0
  why: The row of the station is there, and a star counts it.
option: 1 and 0 (x)
  why: Yes. One row, and no find in it.
option: 1 and 1
  why: The place for f.id is empty.
```

So after a `LEFT JOIN`, count a column of the right table. Its `id` is the safest choice.

### Only the empty chairs

Which rows have no partner? Those where the right side is NULL. Ask for `f.id IS NULL`, and only they are left. Take the `id` for this, because a real find has one. A column like `worth` could be empty for a reason of its own. Think of the parrot.

```widget cell id=nothing-found
title: Nothing to report
task: Show the name of every station where nothing was ever found.
code:
  SELECT st.name FROM stations st
  JOIN finds f
    ON f.station_id = st.id
  WHERE f.id IS NULL;
key:
  SELECT st.name FROM stations st
  LEFT JOIN finds f
    ON f.station_id = st.id
  WHERE f.id IS NULL;
accept: SELECT st.name FROM stations st LEFT JOIN finds f ON f.station_id = st.id WHERE f.station_id IS NULL;
reject: SELECT st.name FROM stations st LEFT JOIN finds f ON f.station_id = st.id;
reject: SELECT st.name FROM stations st LEFT JOIN finds f ON f.station_id = st.id WHERE f.id = NULL;
expect: Tolling Halt
coach: =\s*[Nn][Uu][Ll][Ll] => No row gets a yes from that. Ask with IS.
coach: ^(?=[\s\S]*[Jj][Oo][Ii][Nn])(?![\s\S]*([Ll][Ee][Ff][Tt]|[Rr][Ii][Gg][Hh][Tt]|[Ff][Uu][Ll][Ll])) => A plain JOIN has already dropped it.
coach: worth\s+[Ii][Ss]\s+[Nn][Uu] => That brings Mirrow too, because of the parrot. Ask for f.id.
coach: f\.id\s*=\s*st\.id|st\.id\s*=\s*f\.id => f.id numbers the finds. The station is in station_id.
coach: ^(?![\s\S]*([Ww][Hh][Ee][Rr][Ee]|[Hh][Aa][Vv]|[Ee][Xx][Cc])) => Those are all rows.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(name|Name|NAME)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Only the name, please.
miss: Keep every station, then ask where f.id is empty.
```

### A test in the wrong place

Now the stationmasters want to hear about red things only, and still see every station. Put that test behind `ON`, with an `AND`:

```sql body id=red-report
SELECT st.name, f.thing
FROM stations st
LEFT JOIN finds f
  ON f.station_id = st.id
 AND f.colour = 'red'
ORDER BY st.id, f.id;
```

```output
name         | thing
-------------+-------------
Mirrow       | left glove
Pell Bridge  | garden gnome
Fennel Road  | right glove
Fennel Road  | Umbrella
Crab End     | NULL
Tolling Halt | NULL
```

Behind `ON`, the test helps to choose the partners. In `WHERE` it comes later, when the pairs are made. `NULL = 'red'` is not a yes, so the empty chairs are carried out.

```widget spot id=chairs-carried-out
title: Where is Tolling Halt?
prompt: This should show every station, with its gold finds. Only Pell Bridge comes. Which line is to blame?
code:
  SELECT st.name, f.thing
  FROM stations st
  LEFT JOIN finds f
    ON f.station_id = st.id
  WHERE f.colour = 'gold';
answer: 5
why: An empty chair gives no yes here. Behind ON, the test only chooses partners.
because: wrong result
fixed: AND f.colour = 'gold';
output:
  Mirrow | NULL
  Pell Bridge | tuba
  Fennel Road | NULL
  Crab End | NULL
  Tolling Halt | NULL
```

You can now keep the rows without a partner, count them right, and find them. <<qid:sql_int_05>> and <<qid:sql_int_06>> are of this kind.

```checkpoint
choose: A row on the left finds no partner. What stands on its right side?
  ( ) 0 | A 0 would be a value.
  (x) NULL | Yes, in every column of the right table.
  ( ) Nothing, the row is gone | That is a plain JOIN.
choose: Crab End has one find. What do `COUNT(*)` and `COUNT(f.id)` say for it?
  (x) 1 and 1 | Yes. This row has a partner.
  ( ) 1 and 0 | That is Tolling Halt.
  ( ) 2 and 1 | A pair is one row.
spot: This should show every clerk, with the claims above 2 crowns. Two clerks are missing. Which line is to blame?
  code:
    SELECT k.name, c.claimant
    FROM clerks k
    LEFT JOIN claims c
      ON c.clerk_id = k.id
    WHERE c.fee > 2;
  answer: 5
  why: The test belongs behind ON.
  because: wrong result
  fixed: AND c.fee > 2;
  output:
    Odile Plum | Ada Lund
    Bram Tully | Reverend Dole
    Ines Varga | NULL
    Wilf Oakes | NULL
```

## Sorted piles, and who works when {#int.order-of-work}

Who was busy last week, and what did they take on average? The busiest clerk should be on top.

```sql body id=busiest-first
SELECT clerk_id,
       ROUND(AVG(fee), 1) AS mean
FROM claims
GROUP BY clerk_id
ORDER BY COUNT(*) DESC, clerk_id;
```

```output
clerk_id | mean
---------+-----
1        | 10.5
2        | 2
3        | 1
4        | NULL
```

`ORDER BY` can sort piles, too, and an [[order-by|aggregate may stand in it]]. It need not be one that you show. Odile and Bram both took three claims, so `clerk_id` settles the tie.

Mean is another word for average. Wilf took one claim, and nobody has written down a fee for it. With no value at all, his average is NULL.

### The whole line

Early on you met three parts of a query and the order they work in. Since then you have met the others, too. Here is the whole line, like in a factory. Each one does its bit and hands the work to the next, and nobody can use what has not been made yet.

```widget scene id=assembly-line
title: Who hands what to whom
step: FROM and JOIN lay out the rows.
  tile one "FROM, JOIN" new
step: WHERE drops single rows.
  tile one "FROM, JOIN"
  tile two "WHERE" new
step: GROUP BY makes piles of the rest.
  tile one "FROM, JOIN"
  tile two "WHERE"
  tile three "GROUP BY" new
step: HAVING drops whole piles.
  tile one "FROM, JOIN"
  tile two "WHERE"
  tile three "GROUP BY"
  tile four "HAVING" new
step: SELECT works out the columns.
  tile one "FROM, JOIN"
  tile two "WHERE"
  tile three "GROUP BY"
  tile four "HAVING"
  tile five "SELECT" new
step: ORDER BY sorts, and LIMIT cuts.
  tile one "FROM, JOIN"
  tile two "WHERE"
  tile three "GROUP BY"
  tile four "HAVING"
  tile five "SELECT"
  tile six "ORDER BY, LIMIT" new
```

You still write `SELECT` first. It only works fifth.

This explains a lot of small rules at once. `WHERE` cannot count, because the piles come after it. `ORDER BY` knows the names that `SELECT` gave, because it comes later. And `LIMIT` cuts a finished, sorted answer.

SQLite may do the work in another way if that is quicker. But the answer is always as if it had gone down this line.

```widget predict id=richest-first
title: The richest pile
prompt: The sums for the stations 1 to 4 are 17, 295, 20 and 35. What comes back?
code:
  SELECT station_id FROM finds
  GROUP BY station_id
  ORDER BY SUM(worth) DESC
  LIMIT 1;
answer: 2
wrong: 295 => That is what it sorts by.
wrong: 1 => DESC puts the highest sum on top.
why: The highest sum first, and then cut after one.
```

```widget cell id=average-worth-each
title: What a find is worth
task: Show each station_id and the average worth, rounded to one digit after the point. The highest station_id first.
code:
  SELECT station_id, AVG(worth)
  FROM finds
  GROUP BY station_id;
key:
  SELECT station_id,
         ROUND(AVG(worth), 1)
  FROM finds
  GROUP BY station_id
  ORDER BY station_id DESC;
reject: SELECT station_id, ROUND(AVG(worth), 1) FROM finds GROUP BY station_id;
reject: SELECT station_id, AVG(worth) FROM finds GROUP BY station_id ORDER BY station_id DESC;
expect:
  4 | 35
  3 | 6.7
  2 | 98.3
  1 | 4.3
coach: ^(?![\s\S]*[Oo][Rr][Dd][Ee][Rr]) => Nothing is said about the order yet.
coach: ^(?![\s\S]*[Dd][Ee][Ss][Cc]) => The highest should come first.
coach: \)\s*(AS\s+\w+\s*)?,\s*station_id => Both are there. The station_id comes first, then the average.
coach: [Rr][Oo][Uu][Nn][Dd]\s*\([^,]*\)\s*\) => ROUND takes a second value: how many digits to keep.
miss: Two columns: station_id, and ROUND around AVG(worth). ORDER BY stands at the end.
```

You can now sort piles, and say which part works when. <<qid:sql_int_07>> sorts them, <<qid:sql_mas_10>> cuts them off as well.

```checkpoint
choose: Where does `ORDER BY SUM(worth)` stand?
  ( ) In front of `GROUP BY` | There are no piles yet.
  (x) Behind `GROUP BY` | Yes, and behind HAVING if there is one.
predict: The sums are the same: 17, 295, 20 and 35. What comes back?
  code:
    SELECT station_id FROM finds
    GROUP BY station_id
    ORDER BY SUM(worth) LIMIT 1;
  answer: 1
  why: Without DESC, the lowest sum comes first.
choose: Which of these works first?
  (x) `HAVING` | Yes. Dropped piles are not sorted.
  ( ) `ORDER BY` | It sorts what HAVING has left.
  ( ) `SELECT` | It comes after HAVING too.
```

## Recap {#int.recap}

One chapter ago, a foreign key was something you found in an old coat.

- A foreign key holds the `id` of a row in another table: <<sec:sql:int.keys>>.
- `JOIN` with `ON` gives one row for each pair: <<sec:sql:int.join>>.
- Each `JOIN` adds a table, and a short name saves ink: <<sec:sql:int.three-tables>>.
- `GROUP BY` makes piles, and each gives one row: <<sec:sql:int.groups>>.
- `WHERE` tests rows, `HAVING` tests piles: <<sec:sql:int.having>>.
- `LEFT JOIN` keeps a row without a partner, with NULL beside it: <<sec:sql:int.left-join>>.
- `ORDER BY` comes near the end, and can sort piles: <<sec:sql:int.order-of-work>>.

The Intermediate tier starts here: <<qid:sql_int_01>>.
