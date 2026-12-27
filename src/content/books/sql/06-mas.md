## Steps with a name {#mas.cte}

Your queries have brackets in brackets by now. You peel them from the inside out, like an onion, and sometimes with the same result.

There is a kinder way to write them. Give the inner step a name, and put it in front:

```sql body id=busy-stations
WITH busy AS (
  SELECT station_id, COUNT(*) AS n
  FROM finds
  GROUP BY station_id
  HAVING COUNT(*) >= 3)
SELECT st.name
FROM busy
JOIN stations st
  ON st.id = busy.station_id;
```

```output
Mirrow
Pell Bridge
Fennel Road
```

Now you can read from top to bottom. First comes a step called `busy`: the stations with three finds or more. Then comes the question, and it uses `busy` as if it were one more table of the office.

Such a named step is a [[cte|common table expression]]. Everybody says CTE, for reasons that you will understand once you have said the long name twice.

```widget anatomy id=with-pieces
code:
  WITH dear AS (
    SELECT thing FROM finds
    WHERE worth > 30)
  SELECT * FROM dear;
piece: WITH | the start | Here come steps with names.
piece: dear AS ( | the name | You choose it.
piece: SELECT thing FROM finds | the step | A whole query.
piece: WHERE worth > 30) | its end | The bracket closes.
piece: SELECT * FROM dear; | the question | It comes last, and may use the steps above.
```

```widget scene id=named-steps
title: Two steps, one answer
step: First the step busy. Crab End has one find, so it is out.
  table busy station_id n
    1 5 new
    2 3 new
    3 3 new
step: Then the question. Each row of busy looks for its station.
  table stations id name
    1 Mirrow read
    2 "Pell Bridge" read
    3 "Fennel Road" read
    4 "Crab End"
step: The three names are the answer. busy is gone again.
  table result name
    Mirrow new
    "Pell Bridge" new
    "Fennel Road" new
```

The name lives as long as this one statement. In the next one, nobody knows `busy`. So you can use good plain names, and you never have to tidy up after yourself.

### One step after another

You can have several steps. Write `WITH` once, and a comma between them. A later step may read an earlier one, and that is where it gets good. You can take a hard question apart and give each part a name that says what it is.

```widget spot id=second-with
title: One word too many
prompt: SQLite says: near "top": syntax error. Which line is the mistake in?
code:
  WITH piles AS (
    SELECT COUNT(*) AS n
    FROM finds GROUP BY colour),
  WITH top AS (
    SELECT MAX(n) AS most
    FROM piles)
  SELECT most FROM top;
answer: 4
why: WITH stands once, at the very start.
fixed: top AS (
```

Is it faster than brackets? Do not count on it. The database may work a step out once, or fold it into the rest. A CTE is there for the person who reads it.

```widget cell id=above-the-mean
title: More than most
task: Of the stations that sent finds, which sent more than the average? Show station_id and n. Finish the question.
code:
  WITH piles AS (
    SELECT station_id,
      COUNT(*) AS n
    FROM finds
    GROUP BY station_id),
  mean AS (
    SELECT AVG(n) AS m FROM piles)
  SELECT station_id, n
  FROM piles;
key:
  WITH piles AS (
    SELECT station_id,
      COUNT(*) AS n
    FROM finds
    GROUP BY station_id),
  mean AS (
    SELECT AVG(n) AS m FROM piles)
  SELECT station_id, n
  FROM piles
  WHERE n > (SELECT m FROM mean);
accept: WITH piles AS (SELECT station_id, COUNT(*) AS n FROM finds GROUP BY station_id), mean AS (SELECT AVG(n) AS m FROM piles) SELECT station_id, n FROM piles, mean WHERE n > m;
reject: WITH piles AS (SELECT station_id, COUNT(*) AS n FROM finds GROUP BY station_id), mean AS (SELECT AVG(n) AS m FROM piles) SELECT station_id, n FROM piles WHERE n >= (SELECT m FROM mean);
expect: 1 | 5
coach: [Ll][Ee][Ff][Tt] => Tolling Halt sent nothing, so it does not count here.
coach: \bn\s*>=|<=\s*(piles\.)?n\b => More, so without the equals sign.
coach: ^(?![\s\S]*[<>!]) => Compare n with the average.
coach: \bn\s*<(?!>) => Those have fewer. Turn the sign round.
miss: Show station_id, then n. The n should be above the m from mean.
hint: (SELECT m FROM mean) is one value.
```

You can now build a query out of steps, and read it from top to bottom. <<qid:sql_mas_01>> wants one.

```checkpoint
choose: How long does a named step live?
  (x) For this one statement | Yes. The next one starts without it.
  ( ) Until you close the page | It is gone much sooner.
fill: Which word starts a named step?
  code:
    [[1]] small AS (
      SELECT name FROM stations
      WHERE platforms = 1)
    SELECT * FROM small;
  blank: WITH or with | the word
  wrong: SELECT => That comes inside the brackets.
  why: WITH comes first, then the name.
choose: Is it always faster than a subquery?
  ( ) Yes | Nobody promises that.
  (x) No, it is there for the reader | Yes. And you are the first of them.
```

## Everybody meets everybody {#mas.cross-join}

Once a year, each clerk has to see each of the small stations. Head office wants a list of all the trips. So this time there is nothing to match. Everybody goes everywhere.

```sql body id=all-trips
SELECT st.name AS stop,
       k.name AS clerk
FROM stations st
CROSS JOIN clerks k
WHERE st.platforms = 1;
```

```output
stop         | clerk
-------------+-----------
Crab End     | Odile Plum
Crab End     | Bram Tully
Crab End     | Ines Varga
Crab End     | Wilf Oakes
Tolling Halt | Odile Plum
Tolling Halt | Bram Tully
Tolling Halt | Ines Varga
Tolling Halt | Wilf Oakes
```

A [[cross-join|CROSS JOIN]] puts every row of one table beside every row of the other. There is no `ON`, because no pair is turned away. You may also see it written with a comma, `FROM stations, clerks`. That means the same.

```widget scene id=handshakes
title: Two stations, three clerks
step: Nothing in these two lists belongs together. Odile stays at home for once.
  table stations name
    "Crab End"
    "Tolling Halt"
  table clerks name
    "Bram Tully"
    "Ines Varga"
    "Wilf Oakes"
step: Crab End meets all three.
  table trips stop clerk
    "Crab End" "Bram Tully" new
    "Crab End" "Ines Varga" new
    "Crab End" "Wilf Oakes" new
step: Then Tolling Halt does. Two times three are six.
  table trips stop clerk
    "Crab End" "Bram Tully"
    "Crab End" "Ines Varga"
    "Crab End" "Wilf Oakes"
    "Tolling Halt" "Bram Tully" new
    "Tolling Halt" "Ines Varga" new
    "Tolling Halt" "Wilf Oakes" new
```

The numbers multiply, so be careful with large tables. A thousand rows and a thousand rows make a million.

One side may also be a single row, such as a step that holds one average. Then nothing grows. That row stands beside each of the others, where you can compare with it.

### By accident

Most cross joins in this world happen by mistake. Somebody forgets the `ON`, as you read in <<sec:sql:int.join>>. PostgreSQL refuses a plain [[join]] without one. SQLite shrugs, and pairs everything.

```widget spot id=lost-on
title: Four clerks for one claim
prompt: Which clerk took claim 2? This names all four. Which line is to blame?
code:
  SELECT k.name
  FROM claims c
  JOIN clerks k
  WHERE c.id = 2;
answer: 3
why 4: This keeps claim 2, as it should. Look higher.
why: Nothing says which clerk belongs to the claim.
because: wrong result
fixed: JOIN clerks k ON k.id = c.clerk_id
output: Odile Plum
```

```widget predict id=everyone-everywhere
prompt: Five stations, four clerks. How many rows come back?
code:
  SELECT st.name, k.name
  FROM stations st
  CROSS JOIN clerks k;
asks: rows
answer: 20
wrong: 9 => They do not stand under each other. They pair up.
why: Five times four.
```

You can now pair everything with everything, and tell when you did not mean to. <<qid:sql_mas_02>> has a use for a table of one row.

```checkpoint
predict: Three stations have two platforms or more. There are four clerks. How many rows come back?
  code:
    SELECT st.id, k.id
    FROM stations st, clerks k
    WHERE st.platforms >= 2;
  asks: rows
  answer: 12
  wrong: 7 => That adds. Pairs multiply.
  why: Three times four. The comma pairs them all.
choose: One side is a single row with a total. What do you get?
  (x) That total beside every other row | Yes. Times one changes nothing.
  ( ) One row | The other side keeps all of its rows.
choose: What does SQLite do with a `JOIN` that has no `ON`?
  ( ) It looks for columns of the same name | It does not guess.
  (x) It pairs everything | Yes, without a word.
```

## One table, twice {#mas.self-join}

Remember Ines, with the red coat and the cold hands? A red left glove came in from Mirrow. A day later, a red right glove came in from Fennel Road. Could they be a pair?

Both stand in the same table. To set a row beside another row, you need the table twice. So write it twice, and give each copy a short name for its role:

```sql body id=a-pair
SELECT l.id AS left_id,
  r.id AS right_id, l.colour
FROM finds l
JOIN finds r
  ON l.colour = r.colour
WHERE l.thing = 'left glove'
  AND r.thing = 'right glove';
```

```output
left_id | right_id | colour
--------+----------+-------
3       | 6        | red
```

This is a [[self-join]]. Nothing is copied on the shelf. You read one table in two roles, like an actor who plays both the duke and his butler. Here `l` plays the left gloves, and `r` plays the right ones. The short names are not a nicety now. Without them, nobody could tell which `colour` you mean.

```widget scene id=two-copies
title: One table in two roles
step: Three gloves, all in one table.
  table finds id thing colour
    3 "left glove" red
    6 "right glove" red
    10 "left glove" blue
step: l takes the left ones, r the right one.
  table l id colour
    3 red
    10 blue
  table r id colour
    6 red
step: Glove 3 meets glove 6. Red and red: a pair.
  table l id colour
    3 red read
    10 blue
  table r id colour
    6 red read
step: Glove 10 meets glove 6. Blue and red: no.
  table l id colour
    3 red
    10 blue read
  table r id colour
    6 red read
step: One pair is left.
  table result left_id right_id colour
    3 6 red new
```

### Meeting yourself

What if both roles are open to the same rows? Say you want finds of the same kind, two at a time.

```widget predict id=mirror
title: Two left gloves
prompt: There are two left gloves, 3 and 10. How many rows come back?
code:
  SELECT l.id, r.id
  FROM finds l
  JOIN finds r
    ON l.thing = r.thing
  WHERE l.thing = 'left glove';
asks: rows
answer: 4
wrong: 1 => And the other way round?
wrong: 2 => And each glove meets itself.
why: 3 with 3, 3 with 10, 10 with 3, 10 with 10.
```

A glove is the same kind as itself, so it finds itself. And 3 with 10 comes again as 10 with 3. One more test cures both: `AND l.id < r.id`. Then a row never meets itself, and each pair comes once.

The boss of a clerk is a clerk too, and stands in the same table. So you can ask for both at once: one copy for the person, one for the boss.

```widget cell id=odiles-people
title: Who works for Odile?
task: Show the names of the clerks whose boss is Odile Plum. Use her name: nobody should have to look up her number.
code:
  SELECT k.name FROM clerks k
  JOIN clerks b
    ON b.id = k.boss_id;
key:
  SELECT k.name FROM clerks k
  JOIN clerks b
    ON b.id = k.boss_id
  WHERE b.name = 'Odile Plum';
reject: SELECT b.name FROM clerks k JOIN clerks b ON b.id = k.boss_id WHERE k.name = 'Odile Plum';
reject: SELECT b.name FROM clerks k JOIN clerks b ON b.id = k.boss_id;
expect:
  Bram Tully
  Ines Varga
coach: [Tt]\s+b\.name => That shows the boss. Show k.
coach: k\.name\s*= => In b stand the bosses. Test that one.
coach: name\s*(=+|[Ii][Nn]\s*\(|[Ll][Ii][Kk][Ee])\s*'(?!Odile Plum') => Letter for letter: Odile Plum.
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee]) => Wilf works for Bram. Test the name of the boss.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(name|Name|NAME)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Only the name, please.
miss: k is the clerk, b is the boss. Show one, test the other.
```

You can now set rows of one table side by side. <<qid:sql_mas_03>> asks for pairs.

```checkpoint
choose: Why does a self-join need short names?
  ( ) To save typing | Here it will not work without.
  (x) Each column is there twice | Yes. The name says whose you mean.
choose: What does `l.id < r.id` prevent?
  (x) A row with itself, and each pair twice | Yes, both at once.
  ( ) Rows from two stations | It looks at the ids only.
predict: Wilf has the boss_id 2, and Bram has the boss_id 1. What comes back?
  code:
    SELECT b.name FROM clerks k
    JOIN clerks b
      ON b.id = k.boss_id
    WHERE k.name = 'Wilf Oakes';
  answer: Bram Tully
  wrong: Odile Plum => She is the boss of his boss.
  why: Clerk 2 is Bram Tully.
```

## A small question for each row {#mas.row-subqueries}

A chart hangs on Odile's wall: all five stations, and when each of them last found something. Nobody ever loses anything at Tolling Halt. She still wants to see it on the chart, in writing.

```sql body id=wall-chart
SELECT st.name,
  (SELECT MAX(f.found_on)
   FROM finds f
   WHERE f.station_id = st.id
  ) AS latest
FROM stations st;
```

```output
name         | latest
-------------+-----------
Mirrow       | 2026-03-07
Pell Bridge  | 2026-03-07
Fennel Road  | 2026-03-08
Crab End     | 2026-03-05
Tolling Halt | NULL
```

Here a [[subquery]] stands after `SELECT`, in the place of a column. It uses `st.id`, which belongs to the outer query. So think of it as asked once for each station. It goes to the finds, fetches one value, and comes back. In <<sec:sql:exp.exists>> you met this back and forth, but there it only said yes or no.

```widget scene id=errand
title: An errand for each station
step: Two stations wait for an answer.
  table stations id name
    4 "Crab End"
    5 "Tolling Halt"
  table finds station_id found_on
    3 2026-03-04
    4 2026-03-05
    1 2026-03-06
step: Crab End sends somebody with a 4. One find has it.
  table stations id name
    4 "Crab End" read
    5 "Tolling Halt"
  table finds station_id found_on
    3 2026-03-04
    4 2026-03-05 read
    1 2026-03-06
step: Tolling Halt sends a 5. No find has it.
  table stations id name
    4 "Crab End"
    5 "Tolling Halt" read
  table finds station_id found_on
    3 2026-03-04
    4 2026-03-05
    1 2026-03-06
step: Empty hands are a NULL.
  table result name latest
    "Crab End" 2026-03-05 new
    "Tolling Halt" NULL new
```

Look at the last line of the answer. No station is lost, because nothing was joined. A plain [[join]] would have dropped Tolling Halt. That is the charm of this form: the outer rows are safe, whatever the errand finds. Would you rather see a 0 or a word than a gap? Then wrap the whole errand in `COALESCE`, as in <<sec:sql:exp.coalesce>>.

Each errand brings back one value, so list one column in the brackets. If several rows fit, SQLite takes the first and PostgreSQL stops. An aggregate such as `MAX` keeps you safe. Without a `GROUP BY` it gives one row, and never two.

```widget predict id=worth-of-nothing
title: Nothing, added up
prompt: Station 5 has no finds. What comes back?
code:
  SELECT
        (SELECT SUM(f.worth)
         FROM finds f
         WHERE f.station_id = st.id)
  FROM stations st
  WHERE st.id = 5;
answer: NULL
wrong: 0 => COUNT would say 0. A SUM of no rows is NULL.
why: There was nothing to add.
```

```widget cell id=fees-each
title: Who took how much?
task: Show the name of each clerk, and the sum of the fees of that clerk's claims. Leave gaps as they are.
code:
  SELECT k.name,
    (SELECT SUM(c.fee)
     FROM claims c) AS fees
  FROM clerks k;
key:
  SELECT k.name,
    (SELECT SUM(c.fee)
     FROM claims c
     WHERE c.clerk_id = k.id
    ) AS fees
  FROM clerks k;
accept: SELECT k.name, SUM(c.fee) FROM clerks k LEFT JOIN claims c ON c.clerk_id = k.id GROUP BY k.id;
reject: SELECT k.name, SUM(c.fee) FROM clerks k JOIN claims c ON c.clerk_id = k.id GROUP BY k.id HAVING SUM(c.fee) > 0;
reject: SELECT SUM(c.fee) AS total, k.name FROM clerks k LEFT JOIN claims c ON c.clerk_id = k.id GROUP BY k.id;
reject: SELECT k.name, (SELECT SUM(c.fee) FROM claims c WHERE c.id = k.id) FROM clerks k;
expect:
  Odile Plum | 21
  Bram Tully | 4
  Ines Varga | 1
  Wilf Oakes | NULL
coach: ^(?![\s\S]*([Ss][Uu][Mm]|[Tt][Oo][Tt][Aa][Ll])\s*\() => The fees are missing.
coach: c\.id\s*=|=\s*c\.id\b => That numbers the claim, not the clerk.
coach: ^(?![\s\S]*clerk_id) => Everybody took all of it? Tie claims to clerks.
coach: [Cc][Oo][Aa][Ll]|[Ii][Ff][Nn][Uu]|[Tt][Oo][Tt][Aa][Ll]\s*\( => Leave Wilf's gap empty.
coach: ^(?=[\s\S]*[Jj][Oo][Ii][Nn])(?![\s\S]*[Gg][Rr][Oo][Uu][Pp]) => With a join, group by clerk.
coach: ^(?![\s\S]*\(\s*[Ss][Ee][Ll])[\s\S]*([Ww][Hh][Ee][Rr][Ee]|[Hh][Aa][Vv])[\s\S]*[Ff][Ee][Ee]\)?\s*([<>]|[Ii][Ss]\s+[Nn][Oo][Tt]) => That test has lost Wilf.
miss: First the name, then the sum over that clerk's own claims.
```

You can now fetch a value for each row, and keep every row of the outer table. Try <<qid:sql_mas_06>>.

```checkpoint
choose: A subquery uses a column of the outer row. How often is it asked?
  ( ) Once, and all rows share it | Then all would show the same.
  (x) Once for each outer row | Yes, an errand each.
choose: What does an errand give that finds no row?
  (x) NULL | Yes. The row stays, with a gap.
  ( ) An error | Empty hands are no crime.
choose: Why is no station lost?
  (x) Nothing was joined | Yes. A plain join would drop it.
  ( ) Every station has a find | One has none.
```

## Adding up as you go {#mas.running}

On the counter stands a tin box for the fees. Odile starts the week with 5 crowns in it, for change. After each fee, she wants to know how much is in there by now. Not the fee of the day, and not the sum of the week. The sum so far.

```sql body id=tin-box
SELECT claimed_on, fee,
  5 + SUM(fee) OVER
    (ORDER BY claimed_on, id)
    AS box
FROM claims;
```

```output
claimed_on | fee  | box
-----------+------+----
2026-03-03 | 20   | 25
2026-03-04 | 1    | 26
2026-03-05 | NULL | 26
2026-03-05 | NULL | 26
2026-03-06 | 3    | 29
2026-03-07 | 1    | 30
2026-03-08 | NULL | 30
2026-03-08 | 1    | 31
```

You know all the parts of this. A [[window-function|window]] with an order sees the rows up to its own, and `SUM` adds what it sees. On the first line it sees one fee, and on the last all of them. The name for it is a [[running-total|running total]]. Your bank statement has one, down the right-hand side.

```widget scene id=cash-box
title: The box fills up
step: Ada Lund pays 20 for a tuba. With the change, that is 25.
  table week day fee box
    3 20 25 write
    4 1 "?"
    5 NULL "?"
    6 3 "?"
step: Mr Finch pays 1, on top of the 25.
  table week day fee box
    3 20 25
    4 1 26 write
    5 NULL "?"
    6 3 "?"
step: No fee yet for the parrot. The box stays.
  table week day fee box
    3 20 25
    4 1 26
    5 NULL 26 write
    6 3 "?"
step: Reverend Dole pays 3.
  table week day fee box
    3 20 25
    4 1 26
    5 NULL 26
    6 3 29 write
```

### Equal days

Why is the `id` in there? Two claims came in on 5 March, and the day alone cannot say which goes first. Leave the second column out, and see what two finds of one day do.

```widget predict id=same-day
title: Two on a day
prompt: Finds 1 and 2 came in on one day, 3 and 4 on the next. What comes back?
code:
  SELECT COUNT(*) OVER
    (ORDER BY found_on)
  FROM finds
  WHERE id <= 4
  ORDER BY id;
option: 1 2 3 4
  why: It would, if all days were different.
option: 2 2 4 4 (x)
  why: Yes. Equal rows see each other, so both of the first day say 2.
option: 4 4 4 4
  why: The order inside cuts off what comes later.
```

With an order and nothing more, a row sees everything before it and its equals too. That can be right: "how much by the end of this day". If you want to go one by one, settle the ties with a second column, as above.

You can also say how much of the window counts, the [[window-frame|frame]]. Behind the order you write `ROWS UNBOUNDED PRECEDING`. In plain words: from the first row down to this one, and no further:

```sql body id=one-by-one
SELECT id, COUNT(*) OVER (
  ORDER BY found_on
  ROWS UNBOUNDED PRECEDING) AS n
FROM finds
WHERE id <= 4;
```

```output
id | n
---+--
1  | 1
2  | 2
3  | 3
4  | 4
```

The two finds of a day no longer share a number. Which of them goes first is still open, so keep the second column.

```widget cell id=take-a-number
title: Take a number
task: Show each claimant, and how many claims there were by then, one by one. Order by day, then id.
code:
  SELECT claimant, COUNT(*) OVER
    (ORDER BY claimed_on) AS num
  FROM claims;
key:
  SELECT claimant, COUNT(*) OVER
    (ORDER BY claimed_on, id) AS num
  FROM claims;
accept: SELECT claimant, COUNT(*) OVER (ORDER BY claimed_on, id ROWS UNBOUNDED PRECEDING) AS num FROM claims;
reject: SELECT claimant, COUNT(*) OVER () AS num FROM claims;
reject: SELECT claimant, COUNT(*) OVER (ORDER BY id) AS num FROM claims;
expect:
  Ada Lund | 1
  Mr Finch | 2
  Mr Finch | 3
  Captain Moss | 4
  Reverend Dole | 5
  Mr Finch | 6
  Mrs Quince | 7
  Captain Moss | 8
coach: [Bb][Yy]\s+id => The day comes first. The id only settles ties.
coach: [Oo][Vv][Ee][Rr]\s*\(\s*\) => With empty brackets, each row sees them all. Give it an order.
coach: [Bb][Yy]\s+claimed_on\s*\) => Some claims share a day, and so a number.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?!(\w+\.)?claimant\s*,\s*([Cc][Oo]|[Ss][Uu]|[Rr][Oo])) => Show the claimant, then the number, and nothing else.
miss: The claimant, then the count. Order by the day, then the id.
```

You can now keep a total that grows with each row, and say what equal days should do. Try <<qid:sql_mas_04>>.

```checkpoint
predict: By day, these three fees are 1, 3 and 1. What comes back?
  code:
    SELECT SUM(fee) OVER
      (ORDER BY claimed_on)
    FROM claims
    WHERE id IN (1, 5, 6)
    ORDER BY claimed_on;
  (x) 1 4 5 | Yes. Each row adds its own fee.
  ( ) 5 5 5 | That is what OVER () gives.
  ( ) 1 3 1 | Those are the fees themselves.
choose: What does `ROWS` change?
  ( ) It sorts the window | ORDER BY does that.
  (x) Equal rows no longer count together | Yes. Each row stops at itself.
choose: What stands in the last row of a running total?
  (x) The whole sum | Yes. It has seen every row.
  ( ) Its own value | It adds that to the others.
```

## Each row, its neighbours and the whole {#mas.whole-window}

Things get lost at Pell Bridge, and then for days nothing does. How much time lies between one find and the next? For that, a row has to look at its neighbour.

```sql body id=day-before
SELECT id, found_on,
  LAG(found_on) OVER
    (ORDER BY found_on, id)
    AS previous
FROM finds
WHERE station_id = 2;
```

```output
id | found_on   | previous
---+------------+-----------
2  | 2026-03-02 | NULL
9  | 2026-03-06 | 2026-03-02
11 | 2026-03-07 | 2026-03-06
```

[[lag-lead|LAG]] fetches a value from the row before. The order in the brackets says which row that is. On the first row there is nobody to look at, so you get NULL. The gnome came in four days after the tuba. `LEAD` looks the other way, at the row after.

```widget scene id=look-back
title: Over the shoulder
step: The tuba is first in line. It looks back, and nobody is there.
  table line id found_on previous
    2 2026-03-02 NULL write
    9 2026-03-06 "?"
    11 2026-03-07 "?"
step: The gnome looks back at the tuba.
  table line id found_on previous
    2 2026-03-02 NULL read
    9 2026-03-06 2026-03-02 write
    11 2026-03-07 "?"
step: The suitcase sees the gnome.
  table line id found_on previous
    2 2026-03-02 NULL
    9 2026-03-06 2026-03-02 read
    11 2026-03-07 2026-03-06 write
```

### Equal parts

Three clerks are to dust the finds, and each gets a part of the list. [[ntile|NTILE(3)]] cuts it into three groups, one after the other, and writes the number of the group beside each row. If they do not come out even, the first groups get one more. Somebody always does.

```widget predict id=dusting
title: Seven finds, three clerks
prompt: Which groups come back?
code:
  SELECT NTILE(3) OVER
    (ORDER BY id)
  FROM finds
  WHERE id <= 7
  ORDER BY id;
option: 1 2 3 1 2 3 1
  why: That is how cards are dealt. Here group 1 is filled first.
option: 1 1 1 2 2 3 3 (x)
  why: Yes. Three, two and two.
option: 1 1 2 2 3 3 3
  why: The extra one goes to the front.
```

The groups are about equal in size, not in value. Order by worth, and two finds of the same worth may still land in different ones. Do not hand out medals that way.

### Against the whole

What such a window gives you is a number, and you can go on calculating with it. `worth * 100 / SUM(worth) OVER ()` would be the share of each find, in percent, without the parts behind the point. The window sees the whole, and the row brings its own value. No join, no second query.

```widget cell id=the-others
title: What are the others worth?
task: Show each thing from station 3, its worth, and what the other finds there are worth together.
code:
  SELECT thing, worth,
    SUM(worth) OVER () AS others
  FROM finds
  WHERE station_id = 3;
key:
  SELECT thing, worth,
    SUM(worth) OVER () - worth
    AS others
  FROM finds
  WHERE station_id = 3;
reject: SELECT thing, worth, SUM(worth) OVER () AS others FROM finds WHERE station_id = 3;
reject: SELECT thing, worth, SUM(worth) - worth AS others FROM finds WHERE station_id = 3;
expect:
  umbrella | 9 | 11
  right glove | 2 | 18
  Umbrella | 9 | 11
coach: ^(?![\s\S]*station_id) => Keep station 3 only.
coach: ^(?![\s\S]*([Ss][Uu][Mm]|[Tt][Oo][Tt][Aa][Ll])\s*\() => The sum of the others is missing.
coach: ^(?=[\s\S]*[Ss][Uu][Mm]\s*\()(?![\s\S]*([Oo][Vv][Ee][Rr]|\(\s*[Ss][Ee][Ll]|[Gg][Rr][Oo][Uu][Pp])) => Without OVER, all rows are pressed into one.
coach: worth\s*-\s*[Ss][Uu][Mm] => The other way round: the whole, minus its own.
coach: ^(?![\s\S]*(-\s*(\w+\.)?worth|<>|!=)) => A find is not one of the others.
miss: Thing, worth, and the sum of station 3 minus its own worth.
```

You can now set a row beside its neighbour, put it into a group, or hold it against the whole. Try <<qid:sql_mas_05>> and <<qid:sql_mas_09>>.

```checkpoint
choose: What does `LAG` give on the first row?
  ( ) The value of the last row | The line is not a circle.
  (x) NULL | Yes. Nobody stands before it.
predict: Three stations have two platforms or more. Which groups come back?
  code:
    SELECT NTILE(2) OVER
      (ORDER BY id)
    FROM stations
    WHERE platforms >= 2
    ORDER BY id;
  (x) 1 1 2 | Yes. The first group gets the extra one.
  ( ) 1 2 2 | The extra one goes to the front.
  ( ) 1 2 1 | Group 1 is filled before group 2 begins.
choose: `NTILE` cannot cut evenly. Which groups get one more?
  (x) The first ones | Yes. First in line, first to work.
  ( ) The last ones | They get what is left.
```

## Rows into columns {#mas.pivot}

How many gloves and how many umbrellas does each station have? With both the station and the thing in `GROUP BY`, every pair gets its own line, and the list grows long. Odile wants it wide, because it has to fit on her wall: one line for each station, one column for each kind.

```sql body id=wide-list
SELECT station_id AS st,
  SUM(thing LIKE '%glove')
    AS gloves,
  SUM(thing LIKE 'umbrella')
    AS umbrellas
FROM finds
GROUP BY station_id;
```

```output
st | gloves | umbrellas
---+--------+----------
1  | 2      | 2
2  | 0      | 0
3  | 1      | 2
4  | 0      | 0
```

Turning rows into columns like this is called a [[pivot]]. You have the tool already: it is the ticket from <<sec:sql:exp.conditional-counting>>, once for each column.

This one is written shorter. In SQLite a test gives 1 or 0, as you saw in <<sec:sql:ama.case>>, so `SUM` can add up the tests themselves. PostgreSQL has a yes/no type and does not add those. There you write the `CASE` in full, or a [[filter-clause|FILTER]].

```widget scene id=turn-the-table
title: From long to wide
step: The long way. Each line has one station, one kind, one count.
  table long st kind n
    1 glove 2
    1 umbrella 2
    3 glove 1
    3 umbrella 2
step: Station 1 needs both of its lines. The kinds become columns.
  table long st kind n
    1 glove 2 read
    1 umbrella 2 read
    3 glove 1
    3 umbrella 2
  table wide st gloves umbrellas
    1 2 2 new
step: Station 3 does the same. Four lines have become two.
  table wide st gloves umbrellas
    1 2 2
    3 1 2 new
```

The columns are yours to write, one by one. SQL will not add another because somebody hands in a hat. Hats are not in this list, and nothing tells you so. That is the price of a pivot.

```widget cell id=red-and-green
title: Two colours, one line
task: Count the red finds and the green finds of the whole office. Show one line with two columns, red first.
code:
  SELECT colour, COUNT(*) AS n
  FROM finds
  WHERE colour IN ('red', 'green')
  GROUP BY colour;
key:
  SELECT
    SUM(CASE WHEN colour = 'red'
        THEN 1 ELSE 0 END) AS red,
    SUM(CASE WHEN colour = 'green'
        THEN 1 ELSE 0 END) AS green
  FROM finds;
accept: SELECT SUM(colour = 'red') AS red, SUM(colour = 'green') AS green FROM finds;
accept: SELECT COUNT(*) FILTER (WHERE colour = 'red') AS red, COUNT(*) FILTER (WHERE colour = 'green') AS green FROM finds;
reject: SELECT SUM(colour = 'green') AS green, SUM(colour = 'red') AS red FROM finds;
expect: 4 | 2
coach: [Gg][Rr][Oo][Uu][Pp] => With piles you get a line for each colour. This wants one line.
coach: ^(?![\s\S]*\b[Ii][Nn]\s*\()[\s\S]*'green'[\s\S]*'red' => Red comes first.
miss: Two sums with a comma between them, one for each colour.
```

You can now turn a long list on its side, so that it reads like a chart. Try <<qid:sql_mas_08>>.

```checkpoint
choose: What decides how many columns a pivot has?
  (x) You do, by writing each one | Yes. One sum for each column.
  ( ) The number of kinds in the table | SQL does not look for them.
choose: Somebody hands in a hat. What does this pivot show?
  ( ) A new column for hats | Nobody has written one.
  (x) Nothing about it | Yes. What you did not write is not shown.
predict: The stations have 4, 2, 2, 1 and 1 platforms. What comes back?
  code:
    SELECT SUM(platforms > 1)
    FROM stations;
  answer: 3
  wrong: 8 => That adds the platforms. This adds the tests.
  why: Three tests give 1, and two give 0.
```

## A query that feeds itself {#mas.recursive}

Odile checks every third shelf, from number 10 down. Which shelves are those? No table can tell you. But each number follows from the one before it: take 3 away, until there are none left.

```sql body id=every-third
WITH RECURSIVE down(n) AS (
  SELECT 10
  UNION ALL
  SELECT n - 3 FROM down
  WHERE n > 1)
SELECT n FROM down;
```

```output
10
7
4
1
```

`down` is a [[cte|named step]] that reads itself. `(n)` gives its column a name. This is a [[recursive-cte|recursive CTE]]. Tap its parts.

```widget anatomy id=four-parts
code:
  WITH RECURSIVE down(n) AS (
    SELECT 10
    UNION ALL
    SELECT n - 3 FROM down
    WHERE n > 1)
  SELECT n FROM down;
piece: WITH RECURSIVE down(n) AS ( | the name | This step may read itself.
piece: SELECT 10 | the start | The first row. It comes once.
piece: UNION ALL | the stack | New rows go under the old ones.
piece: SELECT n - 3 FROM down | the step | Makes a new row from the last one.
piece: WHERE n > 1) | the brake | No row passes, no new row.
piece: SELECT n FROM down; | the question | It sees all rows that were made.
```

It sounds like a snake eating its tail, but it is tamer than that. SQL does the step again and again. Each time, `down` holds only what came last. When a step brings no new row, it is over.

```widget scene id=countdown
title: One step at a time
step: The start gives a 10.
  table down n
    10 new
step: The step looks at the 10. 10 > 1, so here comes 7.
  table down n
    10 read
    7 new
step: Then it looks at the 7, and only at the 7.
  table down n
    10
    7 read
    4 new
step: And at the 4.
  table down n
    10
    7
    4 read
    1 new
step: 1 > 1 is not true. No new row, so it ends.
  table down n
    10
    7
    4
    1 read
```

The `WHERE` in the step is the brake. Without it, the numbers go down for ever. Try it: take out `WHERE n > 1`, but leave the bracket behind it, and press Run. The page stops a query after 4 seconds, so nothing can happen to you.

```widget cell id=no-brake
title: Take the brake out
code:
  WITH RECURSIVE down(n) AS (
    SELECT 10
    UNION ALL
    SELECT n - 3 FROM down
    WHERE n > 1)
  SELECT n FROM down;
```

### Who is whose boss?

The real use is rows that point at rows of their own table. Bosses have bosses. That is a [[hierarchy]], a tree of people. A [[self-join]] climbs one step of it. This climbs down all of them:

```sql body id=whole-tree
WITH RECURSIVE
tree(id, name, depth) AS (
  SELECT id, name, 0 FROM clerks
  WHERE boss_id IS NULL
  UNION ALL
  SELECT k.id, k.name, depth + 1
  FROM clerks k
  JOIN tree
    ON k.boss_id = tree.id)
SELECT name, depth FROM tree;
```

```output
name       | depth
-----------+------
Odile Plum | 0
Bram Tully | 1
Ines Varga | 1
Wilf Oakes | 2
```

`depth` counts the steps down from Odile. She gets a 0, and each step adds 1.

It starts with the one who has no boss. Each step finds the people who work for those found last. Nobody works for Wilf, so there it ends, and you need no other brake.

You can now let a query go on from its own rows, and make sure that it stops. <<qid:sql_mas_07>> counts in another way.

```checkpoint
choose: Which part gives the first row?
  (x) The query before `UNION ALL` | Yes. It is asked once.
  ( ) The step | It needs a row to start from.
predict: Now each number is doubled. What comes back?
  code:
    WITH RECURSIVE t(n) AS (
      SELECT 2
      UNION ALL
      SELECT n * 2 FROM t
      WHERE n < 20)
    SELECT n FROM t;
  ( ) 2 4 8 16 | 16 is less than 20, so it gets one more step.
  (x) 2 4 8 16 32 | Yes. The test looks at the 16, not at what comes out.
  ( ) 2 4 8 16 20 | It doubles. It does not aim for 20.
choose: There is no brake, and each step finds a row. What happens?
  ( ) SQL notices, and stops | It has no way to know.
  (x) It does not end by itself | Yes. Somebody has to stop it, here the page.
```

## A shelf of your own {#mas.creating}

For five chapters you have looked, and touched nothing. That ends here. Bram has cleared a shelf for things that nobody comes for. He wants a list of what is on it, so he needs a table.

```sql body id=new-shelf
CREATE TABLE shelf (
  thing TEXT NOT NULL,
  days INTEGER);
INSERT INTO shelf VALUES
  ('gnome', 20), ('sock', 40);
SELECT thing FROM shelf
WHERE days > 30;
```

```output
sock
```

Three statements, each with its semicolon. [[create-table|CREATE TABLE]] makes an empty table. You give its name, and in brackets the columns with their types. The two words after `TEXT` say that a thing has to be there. The days may be missing.

[[insert|INSERT INTO]] adds rows. Each pair of brackets is one row, and what you list goes in the order of the columns. Or name the columns, and nobody needs to remember the order: `INSERT INTO shelf (thing) VALUES ('hat')`. The days, which you left out, are then NULL.

```widget scene id=empty-shelf
title: A shelf fills up
step: A new table has columns, and not a single row.
  table shelf thing days
step: The first row goes in.
  table shelf thing days
    gnome 20 new
step: And the second: one sock, forty days.
  table shelf thing days
    gnome 20
    sock 40 new
```

```widget spot id=half-a-row
title: Half a row
prompt: SQLite says: table shelf has 2 columns but 1 values were supplied. Which line has too few values?
code:
  CREATE TABLE shelf (
    thing TEXT, days INTEGER);
  INSERT INTO shelf VALUES
    ('sock');
answer: 4
why: The days are missing.
fixed: ('sock', 40);
```

On this page your table lasts for one Run. The next one starts from fresh tables, so make the shelf and ask it in the same go. In a real database it stays until somebody removes it, long after everyone has forgotten what it was for.

```widget cell id=third-thing
title: A hat arrives
task: Put a hat on the shelf, 12 days old. Then show only the three names, from A to Z.
code:
  CREATE TABLE shelf (
    thing TEXT NOT NULL,
    days INTEGER);
  INSERT INTO shelf VALUES
    ('gnome', 20), ('sock', 40);
  SELECT thing FROM shelf;
key:
  CREATE TABLE shelf (
    thing TEXT NOT NULL,
    days INTEGER);
  INSERT INTO shelf VALUES
    ('gnome', 20), ('sock', 40),
    ('hat', 12);
  SELECT thing FROM shelf
  ORDER BY thing;
reject: CREATE TABLE shelf (thing TEXT NOT NULL, days INTEGER); INSERT INTO shelf VALUES ('gnome', 20), ('sock', 40); SELECT thing FROM shelf ORDER BY thing;
expect:
  gnome
  hat
  sock
coach: ^(?![\s\S]*'hat') => There is no 'hat' in the INSERT yet.
coach: ^(?![\s\S]*[Oo][Rr][Dd][Ee][Rr]) => Nothing sorts the names yet.
coach: [Bb][Yy]\s+(?!(shelf\.)?(thing|THING|1)\b) => Sort by the column thing.
coach: [Bb][Yy]\s+\S+\s+[Dd][Ee][Ss][Cc] => Leave out the DESC.
coach: [Ss][Ee][Ll][Ee][Cc][Tt]\s+(\*|days|\w+\s*,) => Show only the name.
miss: Three rows go in. Then show the names, in order.
```

You can now make a table with a few rules of its own, and fill it with rows.

```checkpoint
choose: What does a new table hold?
  ( ) One empty row | Not even that.
  (x) No rows | Yes. Only the columns are there.
choose: `INSERT INTO shelf VALUES ('hat', 12)`. Why does 12 go into `days`?
  ( ) SQL sees that it is a number | It goes by position.
  (x) It comes second, and so does days | Yes. Second value, second column.
choose: You press Run again on this page. Is your table still there?
  (x) No | Right. Each Run starts from fresh tables.
  ( ) Yes | In a real database, yes.
```

## Changing what is stored {#mas.changing}

At last somebody has turned the light on in the back room. The suitcase is brown.

```sql body id=brown-suitcase
UPDATE finds SET colour = 'brown'
WHERE thing = 'suitcase';
SELECT thing, colour FROM finds
WHERE id = 11;
```

```output
suitcase | brown
```

[[update|UPDATE]] changes rows that are already there. `SET` says which column gets which value. `WHERE` says in which rows. It is the `WHERE` you know, and it works the same way. The empty place is filled now, and the NULL is gone.

[[delete|DELETE FROM]] removes rows: `DELETE FROM finds WHERE id = 7;`. It takes whole rows, so there is nothing to list before `FROM`.

Now think of what happens without a `WHERE`.

```widget spot id=all-of-them
title: A bad morning
prompt: The gnome turns out to be worth 5 crowns. Behind which line is something missing?
code:
  UPDATE finds
  SET worth = 5;
answer: 2
why: No test, so all finds are worth 5 now, tuba included.
because: danger
fixed: SET worth = 5 WHERE id = 9;
```

SQL does not ask whether you are sure. `DELETE FROM finds;` empties the table. The table is still there, and very tidy. The claims now point at finds that are gone, and SQLite says nothing about that either. PostgreSQL would refuse. So make this a habit: write a `SELECT` with your `WHERE` first, look at the rows, and only then change the first line.

Here you may delete everything, so go on and try it. The next Run brings it all back. Do not count on that anywhere else.

```widget cell id=pair-goes-home
title: The gloves go home
task: The two red gloves belong to Ines. Remove them from finds. Then count what is left, and add up its worth. This version removes a little too much.
code:
  DELETE FROM finds;
  SELECT COUNT(*), SUM(worth)
  FROM finds;
key:
  DELETE FROM finds
  WHERE thing LIKE '%glove'
    AND colour = 'red';
  SELECT COUNT(*), SUM(worth)
  FROM finds;
accept: DELETE FROM finds WHERE id IN (3, 6); SELECT COUNT(*), SUM(worth) FROM finds;
reject: DELETE FROM finds WHERE colour = 'red'; SELECT COUNT(*), SUM(worth) FROM finds;
reject: DELETE FROM finds WHERE thing LIKE '%glove'; SELECT COUNT(*), SUM(worth) FROM finds;
reject: DELETE FROM finds WHERE thing = 'left glove'; SELECT COUNT(*), SUM(worth) FROM finds;
expect: 10 | 363
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee]) => Not even the tuba is left. Say which rows.
coach: =\s*('\w+ glove'\s+[Aa][Nn][Dd]\s+thing|\d+\s+[Aa][Nn][Dd]\s+id)\s*= => No find is both at once. That needs an OR.
coach: ^(?![\s\S]*(glove|\bid\b|worth\s*=)) => The gnome is red too, and so is an umbrella.
coach: ^(?![\s\S]*([Rr]ed|\bid\b|worth\s*=)) => One of the gloves is blue. It is not hers.
coach: ^(?![\s\S]*[Ss][Uu][Mm]) => Add up the worth that is left, too.
miss: Two tests in the DELETE: a glove, and red. Then show the count, and the sum of the worth.
```

### A way back

[[transaction|BEGIN]] opens a transaction. From then on, your changes are only pencil. `COMMIT` goes over them in ink. `ROLLBACK` rubs them out, back to `BEGIN`.

```widget scene id=three-changes
title: Pencil and rubber
step: BEGIN. Two of the finds, as they are.
  table office thing worth
    tuba 240
    "garden gnome" 15
step: An UPDATE without a test. Oh dear.
  table office thing worth
    tuba 5 write
    "garden gnome" 5 write
step: ROLLBACK. Nothing has happened.
  table office thing worth
    tuba 240 read
    "garden gnome" 15 read
```

It helps in another way too. Say you move a find from one table to another: delete here, insert there. If the lamp goes out in between, the find is gone. In a transaction, such changes count together or not at all.

```widget predict id=rubbed-out
prompt: Nothing is worth more than the tuba, 240 crowns. What comes back?
code:
  BEGIN;
  UPDATE finds SET worth = 1;
  ROLLBACK;
  SELECT MAX(worth) FROM finds;
answer: 240
wrong: 1 => It was, for a moment.
why: ROLLBACK took the change back.
```

You can now change rows, remove them, and keep a way back.

```checkpoint
choose: What does `DELETE FROM finds;` remove?
  ( ) The table | It stays, with its columns.
  (x) Every row | Yes. There is no test to save any.
choose: What do you do before a `DELETE`?
  (x) Run a SELECT with the same WHERE | Yes. Look at the rows first.
  ( ) Leave the WHERE for later | That is how offices end up empty.
choose: What does `ROLLBACK` do?
  (x) It takes back all changes since BEGIN | Yes. Everything since BEGIN is rubbed out.
  ( ) It takes back only the last change | It goes back to BEGIN.
```

## Rules at the door {#mas.upsert}

A new halt opens on the line, Low Marsh. Wilf writes it down. He is in a hurry.

```sql body id=low-marsh error="NOT NULL constraint failed: stations.platforms"
INSERT INTO stations (id, name)
VALUES (6, 'Low Marsh');
```

How many platforms? The table has a rule about that, and the row is turned away. Such a rule is a [[constraint]]. `NOT NULL` wants a value. `UNIQUE` wants a value that no other row has. A `PRIMARY KEY` is unique too, and says which row is which. You write the rules once, when you make the table, and then it checks every new or changed row by itself. It is a guard who never goes home.

### Add it, or change it

Bram counts gloves. The first glove needs a new row. The second needs that row changed. Must he look first, each time?

```sql body id=glove-tally
CREATE TABLE tally (
  thing TEXT PRIMARY KEY,
  n INTEGER NOT NULL);
INSERT INTO tally
VALUES ('glove', 1);
INSERT INTO tally
VALUES ('glove', 1)
ON CONFLICT (thing)
DO UPDATE SET
  n = tally.n + excluded.n
RETURNING thing, n;
```

```output
glove | 2
```

The second `INSERT` would be refused, because `glove` is there already. `ON CONFLICT (thing)` says what to do then: update the old row. The row that was turned away is called `excluded`, so `excluded.n` is its 1, and `tally.n` is the old number. Insert or update, in one go: people call it an [[upsert]].

[[returning|RETURNING]] at the end shows the rows that were touched. You save yourself a `SELECT`.

Wilf is moving up. From today he works for Odile. Tap the pieces.

```widget anatomy id=upsert-pieces
title: Wilf has a new boss
code:
  INSERT INTO clerks
  VALUES (4, 'Wilf Oakes', 1)
  ON CONFLICT (id)
  DO UPDATE SET
    boss_id = excluded.boss_id
  RETURNING name, boss_id;
piece: INSERT INTO clerks | the try | Add a row to the clerks.
piece: VALUES (4, 'Wilf Oakes', 1) | the new row | Clerk 4, and his boss is number 1.
piece: ON CONFLICT (id) | the clash | There is a clerk 4 already. What now?
piece: DO UPDATE SET | the way out | Keep the old row, and change it.
piece: boss_id = excluded.boss_id | the change | The old row takes the boss from the row that was turned away.
piece: RETURNING name, boss_id; | the look | Show the row as it is now.
```

In the brackets after `ON CONFLICT` goes a column that has a `UNIQUE` or `PRIMARY KEY` rule. SQLite took this clause over from PostgreSQL. Other databases have other words for it.

```widget cell id=nine-platforms
title: Mirrow grows
task: Station 1 is Mirrow, with 9 platforms. Add it, or change the platforms if station 1 is there already. Show its id, name and platforms.
code:
  INSERT INTO stations
  VALUES (1, 'Mirrow', 9)
  RETURNING id, name, platforms;
key:
  INSERT INTO stations
  VALUES (1, 'Mirrow', 9)
  ON CONFLICT (id)
  DO UPDATE SET
    platforms = excluded.platforms
  RETURNING id, name, platforms;
accept: INSERT INTO stations VALUES (1, 'Mirrow', 9) ON CONFLICT (id) DO UPDATE SET platforms = 9 RETURNING id, name, platforms;
accept: INSERT INTO stations VALUES (1, 'Mirrow', 9) ON CONFLICT (id) DO UPDATE SET platforms = 9; SELECT * FROM stations WHERE id = 1;
reject: INSERT INTO stations VALUES (1, 'Mirrow', 9) ON CONFLICT (id) DO NOTHING; SELECT * FROM stations WHERE id = 1;
reject: INSERT INTO stations VALUES (1, 'Mirrow', 9) ON CONFLICT (id) DO UPDATE SET platforms = platforms + excluded.platforms RETURNING id, name, platforms;
reject: INSERT INTO stations VALUES (6, 'Mirrow', 9) RETURNING id, name, platforms;
expect: 1 | Mirrow | 9
coach: \(\s*([02-9]|1\d)\s*, => That makes a second Mirrow. This station is number 1.
coach: [Nn][Oo][Tt][Hh][Ii][Nn][Gg] => Then Mirrow keeps its 4. Update it.
coach: platforms\s*\+ => It has 9 now, not 9 more.
miss: ON CONFLICT (id) DO UPDATE SET, then show id, name and platforms.
hint: The number is what clashes, so id goes in the brackets. The names have no UNIQUE rule, so they cannot clash.
```

You can now let a table guard itself, and add or change a row in one go.

```checkpoint
choose: Who checks a `NOT NULL` rule?
  ( ) The person who types | People are in a hurry.
  (x) The table, on every new or changed row | Yes. No row gets past it.
predict: The tally says 2 gloves. Bram brings 5 more. What comes back?
  code:
    CREATE TABLE tally (
      thing TEXT PRIMARY KEY,
      n INTEGER);
    INSERT INTO tally
    VALUES ('glove', 2);
    INSERT INTO tally
    VALUES ('glove', 5)
    ON CONFLICT (thing)
    DO UPDATE SET
      n = tally.n + excluded.n
    RETURNING n;
  answer: 7
  wrong: 5 => That is excluded.n. It is added to the old n.
  why: The old n is 2, and excluded.n is 5.
choose: What does `RETURNING` show?
  (x) The rows that were touched | Yes, as they are now.
  ( ) The whole table | Only the ones that this statement added or changed.
```

## Labels inside one box {#mas.json}

A paper label hangs on the tuba. It says which find this is, and on which day it came in. Programs hand each other such labels all day long, and they have agreed on how to write them:

```sql body id=tuba-label
SELECT JSON_OBJECT(
  'find', id, 'day', found_on)
  AS label
FROM finds
WHERE id = 2;
```

```output
label
-----------------------------
{"find":2,"day":"2026-03-02"}
```

This way of writing is called [[json-value|JSON]]. Say it like the name Jason. Curly brackets hold names with their values. Square brackets hold a list. Text and names stand in double quotes, for once.

To SQLite, it is a text like any other. The functions that start with `JSON_` know how to build one and how to read one. PostgreSQL has such functions too, mostly under other names, and a type of its own for the result.

`JSON_GROUP_ARRAY` is an [[aggregate]]. It puts the values of a whole pile into one list:

```sql body id=finch-list
SELECT claimant,
  JSON_GROUP_ARRAY(id) AS list
FROM claims
WHERE claimant = 'Mr Finch'
GROUP BY claimant;
```

```output
claimant | list
---------+--------
Mr Finch | [1,3,5]
```

```widget scene id=box-in-a-box
title: Three rows go into one box
step: Mr Finch has three claims, so three rows.
  table claims id claimant
    1 "Mr Finch"
    3 "Mr Finch"
    5 "Mr Finch"
step: The list opens, and they go in one by one.
  table claims id claimant
    1 "Mr Finch" read
    3 "Mr Finch" read
    5 "Mr Finch"
  tile list "[1,3" write
step: The list closes. Three rows are one value now.
  tile list "[1,3,5]" new
```

### Reading a label

To get something out, use an arrow and the name. `->>` gives you the value itself. `->` gives you a piece of JSON, and there a text keeps its quotes.

```widget predict id=two-arrows
title: Short arrow, long arrow
prompt: What comes back?
code:
  WITH tag AS (
    SELECT '{"thing":"tuba"}'
      AS label)
  SELECT label -> 'thing',
         label ->> 'thing'
  FROM tag;
option: tuba | tuba
  why: One of the two keeps the quotes.
option: "tuba" | tuba (x)
  why: Yes. The short arrow gives JSON, the long one the value.
option: tuba | "tuba"
  why: The long arrow gives the bare value.
```

```widget cell id=write-a-label
title: Write the label
task: Make a label for find 9 with JSON_OBJECT: the name thing with its thing, then the name worth with its worth.
code:
  SELECT thing, worth
  FROM finds
  WHERE id = 9;
key:
  SELECT JSON_OBJECT(
    'thing', thing, 'worth', worth)
  FROM finds
  WHERE id = 9;
reject: SELECT JSON_OBJECT('worth', worth, 'thing', thing) FROM finds WHERE id = 9;
reject: SELECT JSON_OBJECT('thing', 'thing', 'worth', 'worth') FROM finds WHERE id = 9;
expect: {"thing":"garden gnome","worth":15}
coach: ^(?![\s\S]*[Jj][Ss][Oo][Nn]_) => The label is one text. Put both columns into JSON_OBJECT( ).
coach: '\s*,\s*'(thing|worth)'\s*[,)] => The names take quote marks, the columns do not.
miss: One JSON_OBJECT: a name in quote marks, a comma, the column.
```

Do not put everything in boxes, though. If you often look for one of the parts, sort by it or join on it, give it a column. A label is for handing over, not for finding things.

You can now build a label, collect a list, and read a value from it.

```checkpoint
choose: How does SQLite usually keep JSON?
  (x) As text | Yes. Functions and arrows know how to read it.
  ( ) As a small table | It looks like one text in one place.
choose: You ask a label with `->>` for a name that is not on it. What comes back?
  ( ) An error | Nobody complains.
  (x) NULL | Yes. There is no value.
choose: You often look for a colour. Where should it stand?
  ( ) In a label, with the rest | You would open every box.
  (x) In a column of its own | Yes. There you can sort by it.
```

## How the answer is found {#mas.indexes}

All through this book, the clerks have fetched things. Now you may come behind the counter and see how.

Put `EXPLAIN QUERY PLAN` in front of a query. SQLite then does not answer it. It tells you what it would do:

```sql body id=the-long-walk
EXPLAIN QUERY PLAN
SELECT thing FROM finds
WHERE station_id = 4;
```

```output
2 | 0 | 216 | SCAN finds
```

This is the [[index|query plan]]. Only the last part matters to us. `SCAN` means: walk along the whole shelf, and look at every find. For twelve finds that takes no time at all. For twelve million it takes a while.

An [[index]] is a list on the side, like the one at the back of a book. It is sorted by one column, and each entry says where the row is.

```widget cell id=the-short-walk
title: The same question, with an index
code:
  CREATE INDEX by_station
    ON finds (station_id);
  EXPLAIN QUERY PLAN
  SELECT thing FROM finds
  WHERE station_id = 4;
```

Press Run. Where the plan said `SCAN`, it now says `SEARCH`, and names the index. `SEARCH` means: look it up. The query is the same, and it finds the same rows. Only the way there is shorter.

```widget scene id=card-index
title: Walking, or looking it up
step: Which find is from station 4? Without an index, look at every row.
  table finds id station_id
    5 1 read
    6 3 read
    7 4 read
    8 1 read
    9 2 read
step: The index holds the same numbers, sorted by station.
  table by_station station_id id
    1 5
    1 8
    2 9
    3 6
    4 7
step: In a sorted list you find the 4 quickly. It points to find 7.
  table by_station station_id id
    1 5
    1 8
    2 9
    3 6
    4 7 read
step: So SQLite goes to that row, and leaves the others alone.
  table finds id station_id
    7 4 read
```

### What it costs

An index takes room, and it has to be kept up. Each new find is written down twice now. So make one for a column that you search again and again. The `id` needs none. SQLite finds a row by its primary key straight away.

An index can also lie there unused.

```widget spot id=around-the-column
title: The index that nobody uses
prompt: There is an index on thing, and the plan still says SCAN. Which line is to blame?
code:
  CREATE INDEX by_thing
    ON finds (thing);
  EXPLAIN QUERY PLAN
  SELECT worth FROM finds
  WHERE UPPER(thing) = 'TUBA';
answer: 5
why 2: The index is fine. Look for the line that does not use it.
why: The list is sorted by thing, not by what UPPER makes of it. Our tuba is written small, so the plain test finds it too.
because: wrong result
fixed: WHERE thing = 'tuba';
output: 3 | 0 | 62 | SEARCH finds USING INDEX by_thing (thing=?)
```

Do not guess why a query is slow. Ask for the plan. In PostgreSQL the word is `EXPLAIN` alone, and its plans say more.

You can now see how SQLite finds its rows, and give it a shorter way.

```checkpoint
choose: Which word in the plan says that every row is looked at?
  (x) SCAN | Yes. The whole shelf, from end to end.
  ( ) SEARCH | That one goes to the right place.
choose: Does an index change the answer?
  ( ) Yes, it leaves rows out | It holds an entry for each of them.
  (x) No, only the way there | Yes. The same rows. If you asked for no order, they may stand in another one.
choose: What does an index cost?
  ( ) Nothing, so make one for each column | Each has to be kept up.
  (x) Room, and work on every change | Yes. It pays when you search often.
```

## Recap {#mas.recap}

One chapter ago, an index was a finger.

- `WITH` names a step: <<sec:sql:mas.cte>>. A step that reads itself needs a brake: <<sec:sql:mas.recursive>>.
- A cross join pairs everybody with everybody: <<sec:sql:mas.cross-join>>. A self-join reads one table twice: <<sec:sql:mas.self-join>>.
- A subquery after `SELECT` runs one errand for each row: <<sec:sql:mas.row-subqueries>>.
- An order inside `OVER` adds up as it goes: <<sec:sql:mas.running>>. `LAG` looks back, `NTILE` cuts into groups: <<sec:sql:mas.whole-window>>.
- One sum for each column makes a pivot: <<sec:sql:mas.pivot>>.
- `CREATE TABLE` makes a table, `INSERT INTO` fills it: <<sec:sql:mas.creating>>.
- `SELECT` first, then `DELETE`: <<sec:sql:mas.changing>>. `ON CONFLICT` adds a row or changes it: <<sec:sql:mas.upsert>>.
- JSON puts several values into one text: <<sec:sql:mas.json>>. The plan says `SCAN` or `SEARCH`: <<sec:sql:mas.indexes>>.

The Master questions go from <<qid:sql_mas_01>> to <<qid:sql_mas_10>>.

This was the last page. You came in by the front door, and now you know the way behind the counter.

There is more: how to divide facts among tables, who may read what, how a program talks to a database. You will meet it when you need it, and you know enough to follow.

At home you can use the same database for free. SQLite comes from sqlite.org, for Windows, Mac and Linux. A Mac has it already: open Terminal and type `sqlite3 office.db`. For Windows and Linux, fetch the sqlite-tools there, unpack them, and open a terminal in that folder. On Windows, type `.\sqlite3 office.db`, and on Linux `./sqlite3 office.db`. What you make there stays in that file.

The office opens again tomorrow. Somebody is sure to lose something. And the parrot still will not say whose it is.
