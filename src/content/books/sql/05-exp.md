## A query inside a query {#exp.subqueries}

Odile wants a list of everything that is worth more than the average find. You could pass two slips across the counter. The first asks for the average. You read the answer, and copy the number onto the second.

But numbers get old. If somebody hands in another tuba at lunch, the number on your second slip is wrong, and nobody will tell you. So put the first question inside the second:

```sql body id=above-average
SELECT thing, worth FROM finds
WHERE worth > (SELECT AVG(worth)
               FROM finds);
```

```output
thing       | worth
------------+------
tuba        | 240
false teeth | 35
suitcase    | 40
```

The query in the round brackets is a [[subquery]], a query inside another one. This one is answered first. Its answer takes its place, and then the outer query goes on as if you had typed the number yourself.

```widget scene id=inner-first
title: From the inside out
step: The outer query cannot begin yet. It does not know what to compare with.
  expr worth > {(SELECT AVG(worth) ...)}
step: So the brackets go first. Eleven worths make one average. The parrot has none.
  expr worth > {33.36}
step: An ordinary test now. Try other numbers.
  table finds thing worth
    tuba 240
    umbrella 9
    "false teeth" 35
    where worth > 33.36
```

Read such a query from the inside out. First say what the brackets become, then read the rest.

A subquery that gives a single value is called a scalar subquery. It can stand nearly anywhere a value can stand: after `=`, after `>`, in a sum.

### One value, please

The two queries need not look into the same table. The next one gets its numbers from the stations, and shows things from the finds. After `=`, there is room for one value. What if the inner query brings two?

```widget spot id=two-stations
title: Half of the answer is missing
prompt: Two stations have two platforms. This shows the finds of only one of them. Which line is to blame?
code:
  SELECT thing FROM finds
  WHERE station_id = (
    SELECT id FROM stations
    WHERE platforms = 2);
answer: 2
why: The brackets bring two numbers, and = takes one.
because: wrong result
fixed: WHERE station_id IN (
output:
  tuba
  umbrella
  right glove
  garden gnome
  suitcase
  Umbrella
```

SQLite takes the first number and drops the rest, without a word. PostgreSQL stops with an error, which is kinder. When there may be several values, write `IN`, as you did in <<sec:sql:ama.ranges>>. There you typed the list yourself. A query can fetch it for you.

```widget cell id=below-average
title: The small fry
task: Show the thing of every find that is worth less than the average find.
code:
  SELECT thing FROM finds
  WHERE worth < AVG(worth);
key:
  SELECT thing FROM finds
  WHERE worth < (
    SELECT AVG(worth) FROM finds);
accept: SELECT thing FROM finds WHERE (SELECT AVG(worth) FROM finds) > worth;
reject: SELECT thing FROM finds WHERE worth > (SELECT AVG(worth) FROM finds);
reject: SELECT thing, worth FROM finds WHERE worth < (SELECT AVG(worth) FROM finds);
expect:
  umbrella
  left glove
  umbrella
  right glove
  umbrella
  garden gnome
  left glove
  Umbrella
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(thing|Thing|THING)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Only the thing, please.
coach: [Dd][Ii][Ss][Tt] => Each umbrella is a find of its own. Show them all.
coach: ([Cc][Oo][Aa][Ll]|[Ii][Ff][Nn][Uu])[^()]*\([^()]*\)\s*<(?!>)|[Ii][Ss]\s+[Nn][Uu][Ll][Ll] => That lets the parrot in, and nobody knows its worth.
coach: worth\s*>|\)\s*<=?\s*worth => Those are the dear ones. Turn the sign round.
miss: worth < and then, in brackets, a whole query for the average.
hint: SQLite takes no AVG in a test on single rows. Put a query of its own in the brackets.
```

You can now let one query fetch a value for another.

```checkpoint
choose: Which query is answered first here, the inner or the outer one?
  (x) The inner one | Yes. The other one needs its answer.
  ( ) The outer one | It cannot test anything yet.
predict: Nothing is worth more than the tuba. What comes back?
  code:
    SELECT thing FROM finds
    WHERE worth = (
      SELECT MAX(worth) FROM finds);
  answer: tuba
  wrong: 240 => That is what the brackets become. The query shows the thing.
  why: The brackets become 240, and one find is worth that.
choose: How many values should the brackets bring after `=`?
  (x) One | Yes. For more of them there is IN.
  ( ) As many as you like | SQLite would take only the first.
```

## Asking the answer {#exp.derived-tables}

Head office has written back. "How many finds came in at your busiest station?" They do not ask which station it is. They only want the number.

You can count the finds of each station, with one pile for each. You can also take the highest of many numbers. So why not both at once?

```sql body id=both-at-once error="misuse of aggregate function COUNT()"
SELECT MAX(COUNT(*)) FROM finds
GROUP BY station_id;
```

SQLite sends it back. `GROUP BY` makes the piles, and `COUNT` gives one number for each. `MAX` would have to go through those numbers afterwards. That is a second round, and here there is only one.

But what is the answer of a query? It is a small table, as you have known since the first chapter. And you can ask a table anything:

```sql body id=busiest
SELECT MAX(n) AS busiest
FROM (
  SELECT COUNT(*) AS n
  FROM finds
  GROUP BY station_id) AS piles;
```

```output
busiest
-------
5
```

A subquery after `FROM` is called a [[derived-table|derived table]]. You will not find it on any shelf. It is worked out for this query, and afterwards it is gone.

```widget scene id=answer-as-table
title: An answer becomes a table
step: The inner query makes its piles. One number for each.
  table answer n
    5
    3
    3
    1
step: AS piles gives this answer a name.
  expr FROM ( ... ) AS {piles}
  table piles n
    5
    3
    3
    1
step: The outer query looks for the highest n.
  expr SELECT {MAX(n)}
  table piles n
    5 read
    3
    3
    1
step: One number is left. Head office is happy.
  table result busiest
    5 new
```

Two names matter here. The column of the inner query needs its `AS n`, so that the outer query can call it. The table gets a name as well, behind the closing bracket. SQLite can do without that one, but older versions of PostgreSQL insist on it.

```widget cell id=claims-each
title: Head office again
task: How many claims does a clerk take on average, and how many at most? Count them for each clerk first.
code:
  SELECT AVG(n) AS mean,
         MAX(n) AS most
  FROM (
    SELECT COUNT(*) AS n
    FROM claims) AS piles;
key:
  SELECT AVG(n) AS mean,
         MAX(n) AS most
  FROM (
    SELECT COUNT(*) AS n
    FROM claims
    GROUP BY clerk_id) AS piles;
reject: SELECT MAX(n), AVG(n) FROM (SELECT COUNT(*) AS n FROM claims GROUP BY clerk_id) AS piles;
reject: SELECT AVG(n), MAX(n) FROM (SELECT COUNT(*) AS n FROM claims GROUP BY claimant) AS piles;
expect: 2 | 3
coach: ^(?![\s\S]*[Gg][Rr][Oo][Uu][Pp]) => All claims lie in one pile. Make one for each clerk.
coach: [Bb][Yy]\s+(claimant|find_id|id|claimed_on|fee) => The number of the clerk is in clerk_id.
miss: Inside, one pile for each clerk. Outside, the AVG and then the MAX.
```

You can now ask a question about an answer. <<qid:sql_exp_03>> needs exactly that.

```checkpoint
choose: Where does a derived table stand?
  ( ) After SELECT | There you say what you want to see.
  (x) After FROM | Yes, in the place of a table.
predict: The four clerks took 3, 3, 1 and 1 claims. What comes back?
  code:
    SELECT MAX(n) FROM (
      SELECT COUNT(*) AS n
      FROM claims
      GROUP BY clerk_id) AS piles;
  answer: 3
  wrong: 8 => That is all of them together.
  wrong: 2 => That is the average.
  why: MAX takes the highest of the four counts.
choose: Why is `MAX(COUNT(*))` refused?
  ( ) MAX cannot read numbers | It likes numbers best.
  (x) The counts have to be there first | Yes. Count inside, compare outside.
```

## Is there any? {#exp.exists}

On Sunday Mrs Quince came to the counter. She had lost her patience, she said, and she wanted it back. Wilf wrote it down like any other claim. No find belongs to it, so its `find_id` is [[null|NULL]]. Remember Mrs Quince. She will be needed.

First, a plain wish. Which of the finds has anybody asked for?

```sql body id=asked-for
SELECT f.thing FROM finds f
WHERE EXISTS (
  SELECT 1 FROM claims c
  WHERE c.find_id = f.id);
```

```output
umbrella
tuba
umbrella
parrot
false teeth
umbrella
```

[[exists|EXISTS]] asks one thing of the subquery: did you find a row? What stands in that row does not matter. So people write `SELECT 1`, which means "anything will do".

Look at the last line. The inner query uses `f.id`, and `f` belongs to the outer one. So this time you cannot work out the brackets once and be done. Think of them as asked again for each find, with another number each time. That is a [[correlated-subquery|correlated subquery]].

```widget scene id=knock
title: Two finds knock on the door
step: Each find goes to the claims with its id: is anyone here for me?
  table finds id thing
    5 parrot
    9 "garden gnome"
  table claims id find_id
    3 5
    4 5
    6 7
step: The parrot is find 5. Claim 3 says yes.
  table finds id thing
    5 parrot read
    9 "garden gnome"
  table claims id find_id
    3 5 read
    4 5
    6 7
step: One yes is enough. The parrot stays, once, although two people want it.
  table finds id thing
    5 parrot read
    9 "garden gnome"
  table claims id find_id
    3 5
    4 5
    6 7
step: The gnome is find 9. Nobody has come for a gnome.
  table finds id thing
    5 parrot
    9 "garden gnome" read
  table claims id find_id
    3 5
    4 5
    6 7
step: So the gnome goes. With NOT EXISTS it would be the other way round.
  table finds id thing
    5 parrot
```

A [[join]] would show the parrot twice, once for each claim. `EXISTS` only says yes or no, so a find comes once or not at all.

With `NOT` in front, you get the six finds that nobody has asked for. You can also find such rows with a [[left-join|left join]], as in <<sec:sql:int.left-join>>. Take the one that reads better to you.

### The trap in NOT IN

There is a third way, and it looks the shortest: the `id` is not in the list of claimed ids. Now think of Mrs Quince.

```widget predict id=not-in
title: One NULL in the list
prompt: Six finds have no claim. One claim has a NULL as its find_id. How many rows come back?
code:
  SELECT thing FROM finds
  WHERE id NOT IN (
    SELECT find_id FROM claims);
asks: rows
answer: 0
wrong: 6 => That is what NOT EXISTS brings. Here a NULL stands in the list.
why: Is 9 in the list? Perhaps the NULL is a 9. So SQL never says yes.
```

`NOT IN` has to be sure that no value in the list is the same. A NULL might be anything, so the answer is "nobody knows", and such a row leaves. One lost patience, and all six finds are missing. `NOT EXISTS` only asks whether there is a row, so it does not fall for this. If a list may hold a NULL, use that one.

```widget cell id=big-fee
title: Who took the big fee?
task: Show the names of the clerks who once took a fee of more than 5 crowns.
code:
  SELECT k.name FROM clerks k
  WHERE EXISTS (
    SELECT 1 FROM claims c
    WHERE c.fee > 5);
key:
  SELECT k.name FROM clerks k
  WHERE EXISTS (
    SELECT 1 FROM claims c
    WHERE c.clerk_id = k.id
      AND c.fee > 5);
accept: SELECT name FROM clerks WHERE id IN (SELECT clerk_id FROM claims WHERE fee > 5);
reject: SELECT k.name FROM clerks k WHERE EXISTS (SELECT 1 FROM claims c WHERE c.id = k.id AND c.fee > 5);
expect: Odile Plum
coach: \b[Cc]\.clerk\b => The column of the claims is called clerk_id.
coach: ^(?![\s\S]*clerk_id) => It never asks whose claim it is.
coach: [Nn][Oo][Tt]\s+([Ee][Xx]|[Ii][Nn]\b) => Those are the others.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(name|Name|NAME)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Only the name, please.
miss: Two tests inside: the claim is of this clerk, and its fee is above 5.
hint: The clerk of a claim is c.clerk_id. The clerk outside is k.id.
```

You can now ask for each row whether another table knows it. <<qid:sql_exp_10>> puts `EXISTS` to work.

```checkpoint
choose: What does `EXISTS` look at?
  (x) Whether there is a row | Yes. What stands in it does not matter.
  ( ) Whether the row holds a 1 | Something has to stand there, and 1 is short.
choose: What ties the inner query to the outer row?
  ( ) The brackets | Every subquery has those.
  (x) A test with a column of the outer table | Yes, such as c.find_id = f.id.
choose: Why did `NOT IN` find nothing?
  ( ) Every find has a claim | Six of them have none.
  (x) There was a NULL in its list | Yes. Then it is never sure.
```

## A spare for nothing {#exp.coalesce}

Odile prints the fees that Bram has taken. Where he took none, the paper shows a gap, and Odile cannot bear a gap. She wants to see a 0 there.

```sql body id=no-gaps
SELECT claimant,
       COALESCE(fee, 0) AS paid
FROM claims
WHERE clerk_id = 2;
```

```output
claimant      | paid
--------------+-----
Mr Finch      | 1
Mr Finch      | 0
Reverend Dole | 3
```

[[coalesce|COALESCE]] goes through its list from left to right, and gives you the first value that is not NULL. Say "co-a-less". The last one is your spare. You can list more than two. The table itself keeps its gap.

Take a spare of the same kind: a number for a number, a text for a text. SQLite would show you "ask Odile" among the fees. PostgreSQL refuses.

```widget predict id=lowest-fee
title: The lowest fee
prompt: Five claims brought in 1 crown or more, and three have a gap. What comes back?
code:
  SELECT MIN(COALESCE(fee, 0))
  FROM claims;
answer: 0
wrong: 1 => So it is without the spare, because MIN steps over a gap.
wrong: NULL => The spare has filled the gaps.
why: Each gap counts as a 0 here, and nothing is lower.
```

### Say what you mean

A 0 says something too. "The parrot is worth 0" is not the same as "nobody knows". It can also change an average, and then the place of the spare matters. `COALESCE(AVG(fee), 0)` is the average of the fees that were paid, 5.2, and it shows 0 if there are none at all. `AVG(COALESCE(fee, 0))` shares the money among all claims. That makes 3.25. Neither is wrong. They answer two questions.

```widget cell id=mirrow-prices
title: The price list of Mirrow
task: Show the thing and the worth of each find from station 1, with 0 where no worth is known.
code:
  SELECT thing, worth FROM finds
  WHERE station_id = 1;
key:
  SELECT thing, COALESCE(worth, 0)
  FROM finds
  WHERE station_id = 1;
reject: SELECT thing, COALESCE(worth, '0') FROM finds;
reject: SELECT thing, COALESCE(0, worth) FROM finds WHERE station_id = 1;
expect:
  umbrella | 6
  left glove | 2
  parrot | 0
  umbrella | 6
  left glove | 3
coach: \(\s*0\s*, => The 0 stands first and is not NULL, so it wins each time.
coach: ^(?![\s\S]*(station_id|name)) => That is every station. Keep Mirrow only.
coach: ^(?![\s\S]*(worth|\*)) => Show the worth too.
coach: ^(?![\s\S]*([Cc][Oo][Aa][Ll]|[Ii][Ff][Nn]|[Cc][Aa][Ss][Ee]|[Nn][Oo][Tt]\s)) => The parrot still has a gap.
miss: The thing, a comma, then COALESCE with the worth and its spare.
```

You can now show something else where nothing is known. Try <<qid:sql_exp_07>>.

```checkpoint
choose: What does `COALESCE(a, b)` give when `a` is 7?
  (x) 7 | Yes. Nobody needs the spare.
  ( ) Whatever b is | The spare is for a NULL.
predict: What comes back?
  code:
    SELECT COALESCE(NULL, NULL,
                    'shelf');
  answer: shelf
  why: The first two are NULL, so the third one is taken.
choose: Does `COALESCE` change the table?
  ( ) Yes, the gaps are filled | Only in your answer.
  (x) No | Right. It changes what you see.
```

## Counting with CASE {#exp.conditional-counting}

Ines wants one line for each station: how many finds there are, and how many of them are red. It is for the statistics, she says. She also has a red coat, and cold hands.

You could test for red in `WHERE`. But then all other finds are gone before anything is counted, and the first number is lost. So keep every row, and hand each one a ticket. On it stands a 1 if the find is red, and a 0 if it is not. Then add up the tickets.

```sql body id=red-tickets
SELECT station_id, COUNT(*) AS n,
  SUM(CASE WHEN colour = 'red'
      THEN 1 ELSE 0 END) AS red
FROM finds
GROUP BY station_id;
```

```output
station_id | n | red
-----------+---+----
1          | 5 | 1
2          | 3 | 1
3          | 3 | 2
4          | 1 | 0
```

The [[case-when|CASE]] writes the ticket, and `SUM` adds. This is a [[sum-case|sum over a CASE]]. It looks like adding, but it is a way of counting: the sum of the tickets is the number of finds that got a 1.

The good thing is that you can put several of them side by side, each with a test of its own. One counts the red ones, one the gloves, one the things over 30 crowns. A `WHERE` could never do that, because it works for all columns at once.

```widget scene id=ones-and-zeros
title: Tickets for Fennel Road
step: One pile, three finds.
  table finds thing colour
    umbrella green
    "right glove" red
    Umbrella red
step: CASE writes the tickets.
  table tickets colour ticket
    green 0 new
    red 1 new
    red 1 new
step: SUM adds them up. A 0 adds nothing.
  expr {0 + 1 + 1}
  table tickets colour ticket
    green 0
    red 1
    red 1
step: One line for the whole pile: three finds, two of them red.
  table result station_id n red
    3 3 2 new
```

### The same, said shorter

There is a clause for this, [[filter-clause|FILTER]]. `COUNT(*) FILTER (WHERE colour = 'red')` counts only the rows that pass, and all other columns still see the whole pile. SQLite and PostgreSQL know it. Not every database does, so you will meet both forms.

```widget cell id=no-fee
title: Clerk 3 has disappeared
task: Show the number of each clerk, and how many of their claims brought in no fee. A clerk without such a claim gets a 0.
code:
  SELECT clerk_id, COUNT(*) AS free
  FROM claims
  WHERE fee IS NULL
  GROUP BY clerk_id;
key:
  SELECT clerk_id, COUNT(*)
    FILTER (WHERE fee IS NULL)
    AS free
  FROM claims
  GROUP BY clerk_id;
accept: SELECT clerk_id, SUM(CASE WHEN fee IS NULL THEN 1 ELSE 0 END) AS free FROM claims GROUP BY clerk_id;
reject: SELECT clerk_id, COUNT(*) AS free FROM claims GROUP BY clerk_id;
reject: SELECT clerk_id, SUM(CASE WHEN fee IS NULL THEN 1 END) AS free FROM claims GROUP BY clerk_id;
expect:
  1 | 1
  2 | 1
  3 | 0
  4 | 1
coach: claims\s+(\w+\s+)?[Ww][Hh][Ee][Rr][Ee]\s+(\w+\.)?fee\s+[Ii][Ss]\s+[Nn][Uu] => WHERE drops the claim of clerk 3 before the count.
coach: [Ff][Ee][Ee]\s*=\s*[Nn][Uu][Ll][Ll] => A test with = never says yes to NULL. Write IS NULL.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*[Cc][Aa][Ss][Ee][\s\S]*[Ee][Ll][Ss][Ee] => COUNT counts the 0 too. Take SUM.
coach: ^(?![\s\S]*[Ee][Ll][Ss][Ee])[\s\S]*[Mm]\s*\(\s*[Cc][Aa][Ss][Ee] => Clerk 3 has only NULL to add up. Say ELSE 0.
miss: Two columns: clerk_id, and a count with FILTER or a SUM over a CASE.
```

You can now count several things in one go. <<qid:sql_exp_09>> asks for two counts side by side.

```checkpoint
choose: What is the `ELSE 0` for?
  (x) A row that does not count adds nothing | Yes. And a pile without a hit shows a 0.
  ( ) It throws the other rows out | They stay, with a 0.
predict: The three claims of clerk 1 brought in 20 crowns, NULL and 1 crown. What comes back?
  code:
    SELECT SUM(CASE WHEN fee > 0
               THEN 1 ELSE 0 END)
    FROM claims
    WHERE clerk_id = 1;
  answer: 2
  wrong: 21 => That adds the fees. Add the tickets.
  wrong: 3 => NULL > 0 is not a yes, so that one gets a 0.
  why: Two claims have a fee above 0.
choose: Why not test for red in `WHERE`?
  ( ) WHERE cannot test text | It can, and often does.
  (x) The other counts would lose rows too | Yes. WHERE works for the whole query.
```

## Two answers, one list {#exp.union}

Ines sews a label on every find, in the colour of the find. She needs thread for Mirrow and for Fennel Road. That is two answers, but she would like one list.

```sql body id=thread
SELECT colour FROM finds
WHERE station_id = 1
UNION
SELECT colour FROM finds
WHERE station_id = 3;
```

```output
black
blue
green
red
```

[[union|UNION]] puts two answers under each other and drops the repeats. Red comes up three times there, but one spool is enough. `UNION ALL` drops nothing. It hands you every row of both, and red comes three times.

The semicolon stands at the very end. The two halves are one query.

```widget scene id=stack-of-answers
title: Crab End and Fennel Road
step: Two queries, two answers.
  table first colour
    white
  table second colour
    green
    red
    red
step: UNION ALL stacks them. That makes four rows.
  table both colour
    white
    green
    red
    red
step: UNION looks for rows that are the same.
  table both colour
    white
    green
    red read
    red read
step: So one of them goes.
  table both colour
    white
    green
    red
```

The list above came out sorted. That was luck. If the order matters, write `ORDER BY` at the very end. It sorts the whole list.

```widget predict id=all-of-them
prompt: Mirrow has five finds and Fennel Road three, in four colours. How many rows come back?
code:
  SELECT colour FROM finds
  WHERE station_id = 1
  UNION ALL
  SELECT colour FROM finds
  WHERE station_id = 3;
asks: rows
answer: 8
wrong: 4 => That is UNION. With ALL, the repeats stay.
why: Five and three.
```

### The halves have to fit

Both halves need the same number of columns, because a table has no ragged edge. The columns are matched by position, not by name. Swap `thing` and `colour` in one half, and nobody complains. You get a list where "gold" stands under "umbrella", and you will wonder what a gold looks like.

```widget spot id=ragged
title: A ragged edge
prompt: SQLite counts the columns, and says no. Which line do you mend, to see ids and names?
code:
  SELECT id, name FROM clerks
  UNION ALL
  SELECT name FROM stations;
answer: 3
why: The upper half has two columns, this one has one.
fixed: SELECT id, name FROM stations;
```

Two relatives stand in the same place. [[except-intersect|EXCEPT]] keeps the rows of the first answer that are not in the second. `INTERSECT` keeps those that are in both. For Ines, `EXCEPT` gives black and blue, the thread that only Mirrow needs.

```widget cell id=unclaimed
title: Nobody has asked for these
task: Show the id of every find that is in no claim.
code:
  SELECT id FROM finds
  UNION
  SELECT find_id FROM claims;
key:
  SELECT id FROM finds
  EXCEPT
  SELECT find_id FROM claims;
reject: SELECT id FROM finds INTERSECT SELECT find_id FROM claims;
reject: SELECT find_id FROM claims EXCEPT SELECT id FROM finds;
expect:
  3
  6
  9
  10
  11
  12
coach: [Uu][Nn][Ii][Oo][Nn] => That adds the claimed ones. Take them away.
coach: claims\s+[Ee][Xx][Cc][Ee][Pp][Tt] => The other way round: from all finds, take the claimed ones away.
coach: [Ii][Nn][Tt][Ee][Rr] => Those have been claimed. You want the others.
miss: The ids of finds, then EXCEPT, then the find_id of claims.
```

This time Mrs Quince does no harm. Her NULL is taken away from a list that holds no NULL.

You can now stack two answers, or take one away from the other. Next stop: <<qid:sql_exp_08>>.

```checkpoint
choose: Which one keeps the repeats?
  ( ) UNION | It shows each different row once.
  (x) UNION ALL | Yes, all of them.
choose: What do both halves need?
  ( ) The same table | They may ask different ones.
  (x) The same number of columns | Yes. First goes with first, second with second.
  ( ) The same names | Only the position counts.
choose: Does `UNION` sort the list?
  ( ) Yes, from A to Z | It may look so. That is luck.
  (x) No order is promised | Right. Ask for one at the end.
```

## A column that looks around {#exp.windows}

`GROUP BY` has a price. It makes one row of a pile, and you no longer see the tuba that lies in it. What if you want both: the tuba, and beside it how many finds the station has?

```sql body id=beside-each
SELECT thing, worth,
  COUNT(*) OVER () AS here
FROM finds
WHERE station_id = 2;
```

```output
thing        | worth | here
-------------+-------+-----
tuba         | 240   | 3
garden gnome | 15    | 3
suitcase     | 40    | 3
```

Every row is still there. `OVER` turns the count into a [[window-function|window function]]. Think of a window beside each row. The row looks out at the others, writes down a number, and stays where it is.

What it can see is up to you. You say it in the brackets behind `OVER`. Empty brackets mean: all rows of this answer. The test in `WHERE` has done its work by then, so there are three of them, and not twelve.

`SUM`, `AVG`, `MIN` and `MAX` can look out of a window too. Without `OVER`, they press the rows into one. With it, they leave them alone.

### Only what came before

Put an `ORDER BY` in the brackets, and the view gets narrower. Now each row sees the rows before it, and itself. This is the cheapest find so far, day by day:

```sql body id=cheapest-so-far
SELECT thing, worth,
  MIN(worth) OVER
    (ORDER BY found_on, id)
    AS low
FROM finds
WHERE station_id = 2;
```

```output
thing        | worth | low
-------------+-------+----
tuba         | 240   | 240
garden gnome | 15    | 15
suitcase     | 40    | 15
```

```widget scene id=glance-up
title: What each row can see
step: Three finds, by day. Nobody has looked yet.
  table view thing worth low
    tuba 240 "?"
    "garden gnome" 15 "?"
    suitcase 40 "?"
step: The tuba came first. It sees only itself, so 240 is the cheapest so far.
  table view thing worth low
    tuba 240 240 write
    "garden gnome" 15 "?"
    suitcase 40 "?"
step: The gnome sees the tuba and itself.
  table view thing worth low
    tuba 240 240 read
    "garden gnome" 15 15 write
    suitcase 40 "?"
step: The suitcase sees all three. The gnome is still the cheapest.
  table view thing worth low
    tuba 240 240 read
    "garden gnome" 15 15 read
    suitcase 40 15 write
```

This `ORDER BY` is for the window. It says what counts as before. It does not promise you an order of the answer. For that you still write another one, at the end of the query.

The `id` is there because two finds can share a day. What happens to equals without it, you will see in <<sec:sql:mas.running>>.

```widget predict id=rows-stay
prompt: Two stations have one platform. How many rows come back?
code:
  SELECT name, COUNT(*) OVER ()
  FROM stations
  WHERE platforms = 1;
asks: rows
answer: 2
wrong: 1 => That would be COUNT(*) alone. With OVER, every row stays.
wrong: 5 => WHERE goes first.
why: Both stay, and each has a 2 beside its name.
```

### Not in WHERE

In the order of work, windows come late: after `WHERE`, after the piles, after `HAVING`. So a window function may stand behind `SELECT` or in the last `ORDER BY`. In a test it comes too early.

```widget spot id=too-soon
title: Too soon
prompt: SQLite says: misuse of window function COUNT(). Where is it?
code:
  SELECT thing FROM finds
  WHERE COUNT(*) OVER () > 3;
answer: 2
why: WHERE is still choosing the rows. There is nothing to look at yet.
```

```widget cell id=pell-bargain
title: The bargain of Pell Bridge
task: Show the thing and worth of each find from station 2, and in a third column the lowest worth there.
code:
  SELECT thing, worth, MIN(worth)
  FROM finds
  WHERE station_id = 2;
key:
  SELECT thing, worth,
    MIN(worth) OVER () AS lowest
  FROM finds
  WHERE station_id = 2;
reject: SELECT thing, worth, MIN(worth) OVER () FROM finds;
reject: SELECT thing, worth, MIN(worth) OVER (ORDER BY found_on, id) FROM finds WHERE station_id = 2;
reject: SELECT thing, worth, (SELECT MIN(worth) FROM finds) FROM finds WHERE station_id = 2;
expect:
  tuba | 240 | 15
  garden gnome | 15 | 15
  suitcase | 40 | 15
coach: [Mm][Aa][Xx]\s*\( => That is the highest worth. The task asks for the lowest.
coach: ^(?=[\s\S]*[Mm][Ii][Nn]\s*\()(?![\s\S]*([Oo][Vv][Ee][Rr]|\(\s*[Ss][Ee][Ll]|[Gg][Rr][Oo][Uu][Pp])) => MIN alone makes one row of them all. Open a window.
coach: \(\s*[Oo][Rr][Dd][Ee][Rr] => With an order inside, a row does not see all the others.
coach: ^(?![\s\S]*station_id) => Now it looks at all stations.
coach: \(\s*[Ss][Ee][Ll][^()]*\([^()]*\)\s*[Ff][Rr][Oo][Mm]\s+finds\s*\) => The inner query looks at every station.
miss: Three columns: thing, worth, and the MIN with OVER ().
```

You can now show a number for all rows, and keep every row.

```checkpoint
choose: What do the empty brackets in `OVER ()` mean?
  ( ) It sees nothing | It is the widest view there is.
  (x) It sees all rows of the answer | Yes, those that WHERE has left.
choose: What is an `ORDER BY` inside `OVER` for?
  (x) It says which rows count as before | Yes. Each row looks back along that order.
  ( ) It sorts the answer | That is the one at the end.
choose: Where may a window function stand?
  ( ) After WHERE | The rows are still being chosen there.
  (x) After SELECT | Yes, or in the ORDER BY at the end.
```

## First, second, second, fourth {#exp.ranking}

It is a slow afternoon. Bram and Ines hold a contest: which find is worth the least? Two gloves share the first place, with 2 crowns each. Another glove is worth 3. Is it second or third?

SQL has a function for either opinion.

```sql body id=least-of-all
SELECT thing, worth,
  RANK() OVER
    (ORDER BY worth) AS place,
  DENSE_RANK() OVER
    (ORDER BY worth) AS step
FROM finds
WHERE station_id IN (1, 3)
  AND worth IS NOT NULL
ORDER BY worth, id;
```

```output
thing       | worth | place | step
------------+-------+-------+-----
left glove  | 2     | 1     | 1
right glove | 2     | 1     | 1
left glove  | 3     | 3     | 2
umbrella    | 6     | 4     | 3
umbrella    | 6     | 4     | 3
umbrella    | 9     | 6     | 4
Umbrella    | 9     | 6     | 4
```

[[rank|RANK]] counts as they do in sport. After two firsts comes a third, and nobody is second. `DENSE_RANK` leaves no gap: after two firsts comes a second.

They are [[window-function|window functions]], so they need an `OVER`. The order inside says who is first. Here the cheapest is. With `DESC`, it would be the dearest. Nothing goes in the brackets behind the name, because a rank needs no value. It only needs to know who stands in front.

A third one does not care about ties at all. `ROW_NUMBER` counts 1, 2, 3, and gives each row a number of its own.

```widget scene id=podium
title: Three ways to number a tie
step: Four finds, by worth. The two in front are equal.
  table line thing worth
    "left glove" 2 read
    "right glove" 2 read
    "left glove" 3
    umbrella 6
step: ROW_NUMBER counts on. One of the two goes first, and nobody says which.
  table line thing worth row
    "left glove" 2 1
    "right glove" 2 2
    "left glove" 3 3
    umbrella 6 4
step: RANK lets them share the 1. The next is 3.
  table line thing worth rank
    "left glove" 2 1 read
    "right glove" 2 1 read
    "left glove" 3 3
    umbrella 6 4
step: DENSE_RANK goes on with 2.
  table line thing worth dense
    "left glove" 2 1 read
    "right glove" 2 1 read
    "left glove" 3 2
    umbrella 6 3
```

If you want `ROW_NUMBER` to give the same numbers tomorrow, settle the ties yourself, with a second column in the order. You know that from <<sec:sql:intro.sorting>>.

Do you want the best three? `LIMIT 3` cuts after three rows, even in the middle of a tie. If you keep every rank up to 3, nobody who shares a place is left out. How to test a rank comes in the next section.

```widget cell id=dearest-place
title: The other contest
task: Now the dearest wins. Show each thing from station 3 with its place. Equals share a place, and the next one is skipped.
code:
  SELECT thing, ROW_NUMBER() OVER
    (ORDER BY worth) AS place
  FROM finds
  WHERE station_id = 3;
key:
  SELECT thing, RANK() OVER
    (ORDER BY worth DESC) AS place
  FROM finds
  WHERE station_id = 3;
reject: SELECT thing, DENSE_RANK() OVER (ORDER BY worth DESC) FROM finds WHERE station_id = 3;
reject: SELECT thing, RANK() OVER (ORDER BY worth) FROM finds WHERE station_id = 3;
expect:
  umbrella | 1
  Umbrella | 1
  right glove | 3
coach: ^(?![\s\S]*(station_id|name)) => That is every station. Keep station 3.
coach: [Rr][Oo][Ww]_ => Nobody shares a place there. Take the one from sport.
coach: [Dd][Ee][Nn][Ss][Ee] => No gap there. The glove should come third.
coach: ^(?=[\s\S]*[Bb][Yy]\s+(\w+\.)?worth)(?![\s\S]*[Dd][Ee][Ss][Cc]) => The cheapest is first now. Turn the order round.
miss: Thing first, then RANK, with the worth going down.
```

You can now give each row a place, and you know what happens to equals. Try <<qid:sql_exp_04>>.

```checkpoint
choose: Which one leaves a gap after a tie?
  (x) RANK | Yes. The taken places are skipped.
  ( ) DENSE_RANK | Dense means that nothing is left out.
choose: Which one gives two equal rows different numbers?
  ( ) RANK | They share a place there.
  (x) ROW_NUMBER | Yes. It goes on counting.
predict: The stations have 4, 2, 2, 1 and 1 platforms. Which places come back?
  code:
    SELECT RANK() OVER
      (ORDER BY platforms DESC)
    FROM stations
    ORDER BY platforms DESC;
  ( ) 1 2 3 4 5 | That is ROW_NUMBER. Here equals share.
  ( ) 1 2 2 3 3 | That is DENSE_RANK. RANK leaves a gap.
  (x) 1 2 2 4 4 | Yes. Three stations are ahead of the last two.
```

## A fresh start for each group {#exp.partitions}

On Monday Odile opens a new page in the book for each station, and on each page the lines start at 1. What happens on the page of Mirrow is no business of Pell Bridge. A window can work page by page too:

```sql body id=two-pages
SELECT station_id AS st, thing,
  ROW_NUMBER() OVER (
    PARTITION BY station_id
    ORDER BY found_on DESC
  ) AS num
FROM finds
WHERE station_id IN (2, 3)
ORDER BY st, num;
```

```output
st | thing        | num
---+--------------+----
2  | suitcase     | 1
2  | garden gnome | 2
2  | tuba         | 3
3  | Umbrella     | 1
3  | right glove  | 2
3  | umbrella     | 3
```

[[partition-by|PARTITION BY]] splits the rows into groups, the pages, and each row looks at its own group only. For station 3 the count begins at 1 again. In the brackets, `PARTITION BY` comes first and the order after it. Leave the first one out, and all the stations have to share a single page.

It sounds like `GROUP BY`, but look at the answer. No pile has been pressed into one row. All six finds are still there.

It works for the other [[window-function|window functions]] too. `COUNT(*) OVER (PARTITION BY station_id)` writes beside each find how many its own station has.

```widget predict id=neighbours
title: How many at home?
prompt: Station 3 has three finds, station 4 has one. What comes back?
code:
  SELECT COUNT(*) OVER
    (PARTITION BY station_id)
  FROM finds
  WHERE station_id IN (3, 4)
  ORDER BY station_id;
option: 3 1
  why: That is GROUP BY. Here every find stays.
option: 4 4 4 4
  why: Each sees only its own page.
option: 3 3 3 1 (x)
  why: Yes. Four finds, and each sees its own station.
```

### The latest of each

Now a wish that comes up everywhere: show me the latest find of each station. In the answer above, that is number 1 on each page. So keep every row with a 1. Your first idea may be this:

```widget spot id=not-yet
title: The number is not there yet
prompt: SQLite says: misuse of aliased window function num. Which line does it mean?
code:
  SELECT thing,
    ROW_NUMBER() OVER (
      PARTITION BY station_id
      ORDER BY found_on DESC, id
    ) AS num
  FROM finds
  WHERE num = 1;
answer: 7
why: When WHERE does its work, nobody has a number yet.
```

The numbers have to be there first. So make them inside, and test them outside. The tool for that is a [[derived-table|derived table]]. Count inside, keep outside:

```sql body id=latest-each
SELECT station_id, thing
FROM (
  SELECT station_id, thing,
    ROW_NUMBER() OVER (
      PARTITION BY station_id
      ORDER BY found_on DESC
    ) AS num
  FROM finds) AS latest
WHERE num = 1;
```

```output
station_id | thing
-----------+------------
1          | left glove
2          | suitcase
3          | Umbrella
4          | false teeth
```

Write `num = 2`, and you get the second of each. Write `num <= 3`, and you get the latest three. People call this the top of each group, and they ask for it all the time.

```widget scene id=pages
title: Two pages, two winners
step: Six finds of two stations.
  table finds station_id thing
    2 tuba
    3 umbrella
    3 "right glove"
    2 "garden gnome"
    2 suitcase
    3 Umbrella
step: Each station gets a page. On it, the latest find is number 1.
  table latest station_id thing num
    2 suitcase 1 new
    2 "garden gnome" 2
    2 tuba 3
    3 Umbrella 1 new
    3 "right glove" 2
    3 umbrella 3
step: The outer query keeps only those.
  table latest station_id thing num
    2 suitcase 1
    3 Umbrella 1
```

```widget cell id=second-each
title: Number two
task: Show the second find of each station: station_id, then the thing. Some have none.
code:
  SELECT station_id, thing
  FROM (
    SELECT station_id, thing,
      ROW_NUMBER() OVER (
        ORDER BY found_on
      ) AS num
    FROM finds) AS seconds
  WHERE num = 2;
key:
  SELECT station_id, thing
  FROM (
    SELECT station_id, thing,
      ROW_NUMBER() OVER (
        PARTITION BY station_id
        ORDER BY found_on
      ) AS num
    FROM finds) AS seconds
  WHERE num = 2;
reject: SELECT station_id, thing FROM (SELECT station_id, thing, ROW_NUMBER() OVER (PARTITION BY station_id ORDER BY found_on DESC) AS num FROM finds) AS seconds WHERE num = 2;
reject: SELECT station_id, thing FROM finds GROUP BY station_id;
expect:
  1 | left glove
  2 | garden gnome
  3 | right glove
coach: ^(?=[\s\S]*[Oo][Vv][Ee][Rr])(?![\s\S]*[Pp][Aa][Rr][Tt]) => That is one count for all stations. Give each a page.
coach: [Dd][Ee][Ss][Cc] => That counts from the latest one.
coach: num\s*(<|=\s*1) => Keep number 2 only.
coach: [Gg][Rr][Oo][Uu][Pp] => A pile will not do. Number the rows.
miss: Number 2 of each station: station_id, then thing.
```

You can now number rows group by group, and keep the top of each. <<qid:sql_exp_06>> wants the numbers.

```checkpoint
choose: How does `PARTITION BY` differ from `GROUP BY`?
  (x) Every row stays | Yes. The groups are only for the window.
  ( ) It sorts the answer | Only an ORDER BY at the end does.
predict: Stations 1 to 3 have 4, 2 and 2 platforms. What comes back?
  code:
    SELECT ROW_NUMBER() OVER (
      PARTITION BY platforms
      ORDER BY id)
    FROM stations
    WHERE id <= 3
    ORDER BY id;
  ( ) 1 2 3 | That is one count for all.
  (x) 1 1 2 | Yes. The 4 has a page to itself.
choose: You want only the first of each group. Where do you test the number?
  ( ) In the same query | The number does not exist in its WHERE yet.
  (x) In an outer query | Yes. The numbers are there by then.
```

## Ranking the piles {#exp.ranking-groups}

Ada Lund says that she was here before everybody else. Mr Finch says that he was. It is that sort of afternoon. Mr Finch came three times, but only his first visit counts. So you need one row for each person, with their first day, and then a place.

```sql body id=first-visit
SELECT claimant,
  RANK() OVER
    (ORDER BY MIN(claimed_on))
    AS seat
FROM claims
GROUP BY claimant
ORDER BY seat;
```

```output
claimant      | seat
--------------+-----
Ada Lund      | 1
Mr Finch      | 2
Captain Moss  | 3
Reverend Dole | 4
Mrs Quince    | 5
```

Ada was right. Try not to mention it to Mr Finch.

This is a [[window-function|window]] over piles. `GROUP BY` works before the window does. So when `RANK` looks out, it no longer sees eight claims. It sees five piles, and each has its `MIN(claimed_on)` ready.

With windows, the order of work is now: `FROM`, `WHERE`, `GROUP BY`, `HAVING`. Then come the windows, with the rest of `SELECT`. Last come `ORDER BY` and `LIMIT`.

```widget scene id=piles-then-places
title: First the piles, then the places
step: Four of the claims.
  table claims claimant claimed_on
    "Mr Finch" 2026-03-04
    "Ada Lund" 2026-03-03
    "Mr Finch" 2026-03-05
    "Reverend Dole" 2026-03-06
step: One row for each person, with the first day.
  table piles claimant first_day
    "Mr Finch" 2026-03-04 new
    "Ada Lund" 2026-03-03 new
    "Reverend Dole" 2026-03-06 new
step: RANK looks at these three rows.
  table piles claimant first_day seat
    "Ada Lund" 2026-03-03 1
    "Mr Finch" 2026-03-04 2
    "Reverend Dole" 2026-03-06 3
```

Remember `MAX(COUNT(*))` from <<sec:sql:exp.derived-tables>>? SQL refused it, because both wanted to work at the same moment. A window comes one step later, so it may read what an aggregate has left on the table.

Anything that a pile can tell you may stand in that `ORDER BY`: a count, a sum, an average. Write it out in full, as here. A name that you gave with `AS` in the same list is not known inside `OVER`.

```widget cell id=last-seen
title: Who worked last?
task: Show the number of each clerk, and a place by the day of their latest claim, the most recent first. The same day shares a place, with a gap behind it.
code:
  SELECT clerk_id, RANK() OVER
    (ORDER BY claimed_on) AS place
  FROM claims
  GROUP BY clerk_id;
key:
  SELECT clerk_id, RANK() OVER
    (ORDER BY MAX(claimed_on) DESC)
    AS place
  FROM claims
  GROUP BY clerk_id;
reject: SELECT clerk_id, RANK() OVER (ORDER BY MIN(claimed_on)) AS place FROM claims GROUP BY clerk_id;
reject: SELECT clerk_id, DENSE_RANK() OVER (ORDER BY MAX(claimed_on) DESC) AS place FROM claims GROUP BY clerk_id;
expect:
  1 | 1
  4 | 1
  3 | 3
  2 | 4
coach: [Mm][Ii][Nn]\s*\( => MIN is the first day of a pile. You want the latest.
coach: ^(?![\s\S]*[Mm][Aa][Xx]\s*\() => A pile can have several days. Say which one counts.
coach: ^(?![\s\S]*[Dd][Ee][Ss][Cc]) => The most recent day should come first.
coach: [Dd][Ee][Nn][Ss][Ee]|[Rr][Oo][Ww]_ => RANK shares a place and leaves a gap.
miss: The clerk first. Then RANK, by the MAX of the day, going down.
```

You can now give places to whole piles. Two questions want that: <<qid:sql_exp_01>> and <<qid:sql_exp_05>>.

```checkpoint
choose: Which works first, `GROUP BY` or the window?
  (x) GROUP BY | Yes. The window looks at finished piles.
  ( ) The window | It comes later.
choose: What is one row, once the window gets to work here?
  ( ) One claim | Those lie in the piles.
  (x) One pile | Yes. Here that is one person.
predict: The four clerks took 3, 3, 1 and 1 claims. What comes back?
  code:
    SELECT RANK() OVER
      (ORDER BY COUNT(*) DESC)
    FROM claims
    GROUP BY clerk_id
    ORDER BY COUNT(*) DESC;
  ( ) 1 1 2 2 | That would be DENSE_RANK.
  (x) 1 1 3 3 | Yes. Two are ahead, so the next place is 3.
  ( ) 1 2 3 4 | Equals share a place with RANK.
```

## Recap {#exp.recap}

One chapter ago, a window was something to lean out of.

- The query in the brackets goes first: <<sec:sql:exp.subqueries>>.
- An answer can stand after `FROM`: <<sec:sql:exp.derived-tables>>.
- In <<sec:sql:exp.exists>> a NULL trips up `NOT IN`, and `NOT EXISTS` is safe.
- `COALESCE` gives the first value that is there: <<sec:sql:exp.coalesce>>.
- A 1 or a 0 for each row, and a sum: <<sec:sql:exp.conditional-counting>>.
- `UNION` drops repeats, `UNION ALL` keeps them: <<sec:sql:exp.union>>.
- With `OVER`, every row stays: <<sec:sql:exp.windows>>, <<sec:sql:exp.ranking>>.
- `PARTITION BY` starts again for each group: <<sec:sql:exp.partitions>>. Piles get places too: <<sec:sql:exp.ranking-groups>>.

The ten questions of the Experienced tier begin with <<qid:sql_exp_01>>.
