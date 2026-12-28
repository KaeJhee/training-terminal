## What a table is {#beg.tables}

A train pulls into Mirrow. Everybody gets off, and a tuba stays behind.

How anyone forgets a tuba is not our business. Writing it down is. Odile Plum runs the lost property office, and she does not accept "it is somewhere". So each find goes on her list: what it is, its colour, what it may be worth.

Such a list, drawn as a grid with a name, is called a [[table]]. This one is `finds`. Here are its first four lines, and three of its columns.

```widget scene id=one-find
title: Looking up the tuba
step: Four things that were left on trains. The names at the top say what stands below them.
  table finds thing colour worth
    umbrella black 6
    tuba gold 240
    "left glove" red 2
    umbrella green 9
step: Go from left to right, and you read all about one thing. This is a row.
  table finds thing colour worth
    umbrella black 6
    tuba gold 240 read
    "left glove" red 2
    umbrella green 9
step: Cover the rest with your hand and go down. One kind of fact, four times. This is a column.
  table finds colour
    black
    gold
    red
    green
step: Now both together: the row of the tuba, and the column colour. They meet at gold.
  table finds thing colour
    tuba gold read
```

A [[row]] holds all the facts about one thing. A [[column]] holds one kind of fact, and its name stands at the top. To look something up, you need both.

### Ask a real one

The office keeps its tables in a computer. This line of SQL asks for the whole table of stations. You need not understand it yet. The next two pages take it apart.

```sql body id=all-stations
SELECT * FROM stations;
```

```output
id | name         | platforms
---+--------------+----------
1  | Mirrow       | 4
2  | Pell Bridge  | 2
3  | Fennel Road  | 2
4  | Crab End     | 1
5  | Tolling Halt | 1
```

The line of names is not a row. So this table has five rows, one for each station.

The first column, `id`, is a number that belongs to one row alone. The finds have an `id` too, and there it is a great help. Two black umbrellas came in from Mirrow this week, and you cannot tell them apart. The `id` can.

Now you. Press Run, and the database answers.

```widget cell id=first-run
title: Your first run
code: SELECT * FROM stations;
```

You can now find one fact in a table, and get a whole table on the screen.

```checkpoint
choose: What does one row of `finds` tell you?
  (x) All about one thing that was found | Yes. One thing, one row.
  ( ) The colours of all things | That is a column. It goes down, not across.
  ( ) The names of the columns | They stand above the first row.
choose: Look at the table of stations. How many platforms does Pell Bridge have?
  ( ) 4 | That is the row above, Mirrow.
  (x) 2 | Yes. The row of Pell Bridge meets the column platforms there.
  ( ) 5 | That is the number of rows.
choose: Does the line of names at the top count as a row?
  ( ) Yes | It names the columns. No station is called name.
  (x) No | Right. The rows start below it.
```

## Asking a question {#beg.asking}

In the lost property office, you do not walk along the shelves yourself. You fill in a slip and push it across the counter. The slip says what you want to see.

A [[query]] is such a slip. Here is a short one:

```sql body id=things
SELECT thing FROM finds;
```

```output
umbrella
tuba
left glove
umbrella
parrot
right glove
false teeth
umbrella
garden gnome
left glove
suitcase
Umbrella
```

Yes, a parrot. It is doing well, and it has opinions.

The answer is a small table again. This one has a single column and twelve rows, because twelve things came in.

Read the query aloud: "Show me the thing, from finds." Then tap its pieces.

```widget anatomy id=slip
code: SELECT thing FROM finds;
piece: SELECT | the wish | Show me what comes next.
piece: thing | the column | Its name, as it stands at the top of the table.
piece: FROM | the place | Look in the table that comes next.
piece: finds | the table | The list of all things that came in.
piece: ; | the semicolon | The end of the query.
```

[[select|SELECT]] and [[from|FROM]] are [[keywords]], words that belong to SQL itself. People write them in capitals, so that they stand out. SQL does not mind: `select thing from finds;` brings the same answer. The other two words are Odile's. She chose them when she made the table, so spell them her way.

The [[semicolon]] ends a query, as a full stop ends a sentence.

### What the slip does not say

In many languages you would write down every step: go to the first line, look at it, go to the next. Nothing like that stands in a query. You say what you want to see. How to get it is the business of the people behind the counter. They may start at either end, or keep a list of their own. That is the idea of SQL, and a restful one it is.

They do need the whole slip, though. Leave a word out, and it comes back to you:

```widget spot id=lost-word
title: A word is missing
prompt: Something has gone from this query. Where?
code:
  SELECT thing
  finds;
answer: 2
why: Nothing says where to look. The word FROM belongs in front of the table.
why 1: This line is whole. It says which column you want.
because: stops elsewhere
fixed: FROM finds;
```

Now fill in a slip of your own.

```widget cell id=station-names
title: Names for the timetable
task: Show the names of all stations. The column is called name, and the table is stations.
code: SELECT thing FROM finds;
key: SELECT name FROM stations;
accept: select name from stations
reject: SELECT * FROM stations;
reject: SELECT name FROM clerks;
expect:
  Mirrow
  Pell Bridge
  Fennel Road
  Crab End
  Tolling Halt
coach: \bthing\b => Those are the finds. This time it is about stations.
coach: \* => That brings every column. One is enough here: name.
coach: \bclerks\b => Those people work here. The stations have a table of their own.
coach: ['"]name['"] => Leave the quote marks out. Then name is a column.
coach: \b(id|platforms)\b => That is another column of the table. The task asks for name.
miss: After SELECT comes the column, after FROM the table.
hint: Two words change. The keywords stay.
```

You can now read a query aloud, and ask a table for one of its columns.

```checkpoint
choose: What does a query tell the computer?
  (x) What you want to see | Yes. The computer works out how to get it.
  ( ) On which shelf to begin | You never say that.
  ( ) How to go through the rows, step by step | That part is not your job.
fill: Which word goes between the column and the table?
  code: SELECT name [[1]] clerks;
  blank: FROM or from | the word
  wrong: IN => A good guess, but SQL says FROM.
  why: FROM says where to look.
choose: Does `select thing from finds;` work too?
  (x) Yes | Right. The capitals are for people.
  ( ) No, keywords need capitals | They look neat, but SQL reads both.
```

## Everything, please {#beg.star}

Some days you want the lot. Writing down the name of every column is a chore, so there is a sign that stands for all of them.

```sql body id=all-clerks
SELECT * FROM clerks;
```

```output
id | name       | boss_id
---+------------+--------
1  | Odile Plum | NULL
2  | Bram Tully | 1
3  | Ines Varga | 1
4  | Wilf Oakes | 2
```

The [[star]] means every column, in the order in which the table keeps them.

These are the people behind the counter. Bram and Ines work for clerk 1, which is Odile. Wilf is new, and he works for Bram. Nobody stands above Odile, so there is no number to write. This page writes [[null|NULL]] where no value is there. The whole story comes in <<sec:sql:ama.null>>.

### What is in the cupboard?

You can only ask for a table if you know its name. The plan of a database, with its tables and their columns, is called a [[schema]]. This is the one of the office.

```widget scene id=four-tables
title: The four tables of the office
step: Each station has a number, a name and its platforms.
  tile stations "id, name, platforms" new
step: The clerks, and the number of the boss of each.
  tile stations "id, name, platforms"
  tile clerks "id, name, boss_id" new
step: The finds. station_id is the number of the station, found_on the day.
  tile stations "id, name, platforms"
  tile clerks "id, name, boss_id"
  tile finds "id, thing, colour, station_id, found_on, worth" new
step: The claims: who came for which find, when, to which clerk, and the fee.
  tile stations "id, name, platforms"
  tile clerks "id, name, boss_id"
  tile finds "id, thing, colour, station_id, found_on, worth"
  tile claims "id, find_id, claimant, claimed_on, clerk_id, fee" new
```

```widget predict id=which-columns
title: How wide is the answer?
prompt: Which columns does this query show?
code: SELECT * FROM finds;
asks: columns
option: thing
  why: The star asks for more than one.
option: thing, colour, worth
  why: The table has more than three.
option: id, thing, colour, station_id, found_on, worth (x)
  why: Yes, all six, as the table keeps them.
```

The star is made for looking around. So look around. Put `stations` or `finds` in the place of `claims`, and press Run again.

```widget cell id=look-around
title: Open any cupboard
code: SELECT * FROM claims;
```

When you know which column you need, name it. The answer is shorter then, and easier on the eyes.

You can now see a whole table, and you know what the four tables hold.

```checkpoint
choose: What does the star stand for?
  (x) Every column | Yes. You need not write their names.
  ( ) Every table | One table at a time. Its name stands after FROM.
  ( ) The most important column | SQL has no favourites.
predict: The stations are Mirrow, Pell Bridge, Fennel Road, Crab End and Tolling Halt. How many rows come back?
  code: SELECT * FROM stations;
  asks: rows
  answer: 5
  why: One row for each station.
fill: Which sign brings every column?
  code: SELECT [[1]] FROM clerks;
  blank: * | the sign
  wrong: all => Good English, but SQL wants the star.
  wrong: id, name, boss_id => Right, but the sign is shorter.
  why: The star stands for all three columns.
```

## Keeping some rows {#beg.where}

A lady calls from Fennel Road. Something of hers stayed on the bench there, and she does not want to hear about tubas. So far, every query has read out the whole list. This one does not:

```sql body id=fennel-road
SELECT thing FROM finds
WHERE station_id = 3;
```

```output
umbrella
right glove
Umbrella
```

In the table of stations, Fennel Road is number 3. The finds carry that number in their column `station_id`.

Read it aloud again: "Show me the thing, from finds, where the station is number 3."

[[where|WHERE]] starts a test. The database puts it to every row: is your `station_id` 3? If the answer is yes, the row stays. If it is no, the row is left out.

The [[equals|equals sign]] does the asking. It wants to know whether two values are the same. The column goes on its left, and the value you are looking for on its right.

```widget scene id=sieve
title: One test, row by row
step: Four of the finds. Each one carries the number of its station.
  table finds thing station_id
    tuba 2
    umbrella 3
    "right glove" 3
    "false teeth" 4
step: Whatever is not from station 3 has to go. Try another number below the table.
  table finds
    where station_id = 3
step: Back to station 3. You asked for the column thing, so that is what you see.
  table result thing
    umbrella new
    "right glove" new
```

Notice that the test uses one column, and the answer shows another. That is fine. You can test any column of the table, whether you show it or not.

```widget predict id=crab-end
prompt: Crab End is station 4. The tuba carries a 2, the parrot a 1, the false teeth a 4. What comes back?
code:
  SELECT thing FROM finds
  WHERE station_id = 4;
option: parrot
  why: The parrot carries a 1.
option: false teeth (x)
  why: Yes. Somebody will have soup tonight.
option: tuba
  why: The tuba carries a 2.
```

### Left out is not thrown out

People sometimes worry that the other rows are gone now. They are not. A query like this one only looks. The tuba is still on its shelf, and it takes up most of it. Ask without the test, and there it is again.

There is one mistake that nearly everybody makes here. When you add a test to a query, the semicolon has to move. It belongs at the very end, behind the test. If it stays behind `finds`, the query is over before the test begins, and SQL has no idea what to do with the rest.

```widget cell id=pell-bridge
title: Pell Bridge calls too
task: Show the thing of every find from Pell Bridge. That is station 2.
code:
  SELECT thing FROM finds
  WHERE
key:
  SELECT thing FROM finds
  WHERE station_id = 2;
accept: select thing from finds where 2 = station_id
reject: SELECT thing FROM finds WHERE station_id = 3;
reject: SELECT * FROM finds WHERE station_id = 2;
reject: SELECT thing FROM finds WHERE id = 2;
expect:
  tuba
  garden gnome
  suitcase
coach: \bstations\b => The things are in finds, not in stations.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(thing|Thing|THING)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Show only the column thing, please.
coach: [^_]\bid\s*=|=\s*id\b => id is the number of the find itself. The station has its own column.
coach: station_id\s*=\s*'?([013-9]|2\d) => The right column. Now the number of Pell Bridge.
miss: WHERE, then the column station_id, the equals sign and the number.
hint: Look at the query for Fennel Road. One number is different.
```

You can now keep the rows you want, with one test.

```checkpoint
predict: Find 5 is the parrot, and find 6 is the right glove. What comes back?
  code:
    SELECT thing FROM finds
    WHERE id = 5;
  answer: parrot
  wrong: 5 => That is its number. The query asks for the thing.
  why: Only one row has the id 5, so only one thing comes back.
choose: What happens to the rows that fail the test?
  ( ) They are deleted | Nothing in the table changes.
  (x) They stay in the table, and you do not see them | Yes. The next query can still find them.
  ( ) They move to the end of the answer | They are not in the answer.
fill: Which word goes in front of the test?
  code:
    SELECT name FROM stations
    [[1]] platforms = 4;
  blank: WHERE or where | the word
  wrong: IF => Many languages say that. SQL says WHERE.
  why: WHERE starts the test.
```

## Words and numbers {#beg.values}

On his first day, Wilf Oakes wrote down an umbrella as Umbrella. One capital letter. How much trouble can that be?

We will get to Wilf. First, somebody asks for everything red:

```sql body id=red-things
SELECT thing FROM finds
WHERE colour = 'red';
```

```output
left glove
right glove
garden gnome
Umbrella
```

A [[number]] stands in a query as it is: `WHERE worth = 9`. Text needs a single quote mark on each side: `'red'`. Programmers call that a [[string-literal|string]], as if the letters hung on a thread. The marks say where the text begins and ends. They are not part of it.

Why bother with them? Because a query is made of words too. The names of columns stand there bare. If a value stood there bare as well, SQL could not tell one from the other. In fact, it does not even try. A bare word is a name.

The database behind this page is called SQLite. Leave the marks out, and it goes looking for a column.

```widget spot id=bare-red
title: Red what?
prompt: SQLite says: "no such column: red". Which line does it mean?
code:
  SELECT thing
  FROM finds
  WHERE colour = red;
answer: 3
why: Without quote marks, red is a name. No column is called that.
fixed: WHERE colour = 'red';
```

Take the single marks, not the double ones. In SQL, double marks are for names. SQLite is often kind and lets them pass, but PostgreSQL, another well-known database, does not.

### Letter for letter

Between the marks, everything counts: capitals, spaces, a slip of the finger. The database does not ask whether you meant something else. It holds the two texts side by side, and one odd letter is enough for a no.

```widget predict id=wilf
title: The trouble with Wilf
prompt: Four umbrellas came in. Three were written down as umbrella, and Wilf's as Umbrella. How many rows come back?
code:
  SELECT id FROM finds
  WHERE thing = 'umbrella';
asks: rows
answer: 3
wrong: 4 => For = in SQLite, a small u and a capital U are two different letters.
why: Wilf's umbrella has a capital, so this test misses it.
```

Each column has a [[column-type|type]] as well. `colour` was made for text, and `worth` for whole numbers. In SQLite the type is more of a wish. Most other databases insist on it.

And a date? In these tables it is text: the year, then the month, then the day.

```widget cell id=fourth-of-march
title: The fourth of March
task: Show the thing of every find from 4 March 2026. The day stands in the column found_on, and this one is written 2026-03-04.
code:
  SELECT thing FROM finds
  WHERE colour = 'red';
key:
  SELECT thing FROM finds
  WHERE found_on = '2026-03-04';
reject: SELECT thing FROM finds WHERE found_on = 2026-03-04;
reject: SELECT thing FROM finds WHERE found_on = '2026-04-03';
expect:
  parrot
  right glove
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(thing|Thing|THING)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Only the column thing, please.
coach: =\s*2026\s*-\s*0?3 => Without quote marks this is a sum: 2026 minus 3 minus 4.
coach: '2026-0?4-0?3' => That is the third of April. The month comes before the day.
coach: '(2026-(3|03)-4|2026-3-04)' => Letter for letter: the 3 and the 4 each have a 0 in front.
coach: '\s+2026|04\s+' => There is a space between the quote marks. It counts.
coach: \bcolour\b => That tests the colour. The day has its own column.
miss: WHERE found_on = and then the day, between quote marks.
hint: A date is text, so it needs its quote marks.
```

You can now tell SQL whether you mean a word, a number or a column.

```checkpoint
choose: Which of these values needs quote marks?
  ( ) 40 | A number stands as it is.
  (x) Mirrow | Yes. It is text.
predict: Four finds are red. How many rows come back here?
  code:
    SELECT thing FROM finds
    WHERE colour = 'Red';
  asks: rows
  answer: 0
  wrong: 4 => Look at the first letter between the marks.
  why: The table says red, with a small r. Red is another text.
spot: One quote mark is missing. In which line?
  code:
    SELECT platforms
    FROM stations
    WHERE name = 'Mirrow;
  answer: 3
  why: The text opens and never closes.
  fixed: WHERE name = 'Mirrow';
```

## Everything in its place {#beg.clause-order}

Soup, main course, pudding. You may like it better the other way round, but the kitchen has its order. SQL has one too.

```sql body id=crab-question
-- what did Crab End find?
SELECT thing
FROM finds
WHERE station_id = 4;
```

```output
false teeth
```

```widget anatomy id=line-by-line
title: Line by line
code:
  -- what did Crab End find?
  SELECT thing
  FROM finds
  WHERE station_id = 4;
piece: -- what did Crab End find? | a note | For people. SQL skips it.
piece: SELECT thing | what to see | It comes first.
piece: FROM finds | where to look | It stands behind the columns.
piece: WHERE station_id = 4; | the test | It stands behind the table, if there is one.
```

A keyword and what belongs to it make a [[clause-order|clause]]. This query has three: `SELECT`, `FROM` and `WHERE`. That order is fixed. You may leave out the test, but you cannot swap the parts. A person would still understand you. SQL would not.

The lines are up to you. Between its words, SQL reads a line break as a space, so `SELECT`, `FROM` and `WHERE` could share one long line. Three short ones are kinder to your eyes. In this book, most clauses get a line of their own. When something is wrong, you will also find it sooner. The lines of a phone are short, and that is one more reason.

```widget predict id=too-early
title: Out of order
prompt: Two lines have changed places. What comes back?
code:
  SELECT thing
  WHERE station_id = 4
  FROM finds;
option: false teeth
  why: SQL reads the clauses in one order only.
option: An error (x)
  why: Yes. FROM belongs in front of WHERE. Swap the two.
option: Nothing, and no message
  why: SQL does say something, and it is not friendly.
```

### Notes for people

Two dashes start a [[sql-comment|comment]]. SQL skips the rest of that line, unless they stand between quote marks. So a note needs its line break. Write the query behind it on the same line, and SQL skips that too. A comment is a note for people. A good one says why you ask, not what the query says anyway. "For the gentleman without teeth" is a good one. "Shows the thing" is not. In three weeks you will have forgotten why you wanted to know, and the note will not.

```widget predict id=or-red
title: Mind the dashes
prompt: What comes back?
code:
  SELECT thing FROM finds
  WHERE colour = 'blue' -- or red
  ;
option: left glove (x)
  why: Yes. One thing is blue, and the rest of the line is a note.
option: left glove, and all the red things
  why: The dashes hide the words or red.
option: Nothing, it is an error
  why: A note may stand behind code too.
```

Now a small puzzle. Somebody has cut a slip in three, and Odile suspects the parrot.

```widget cell id=cut-up
title: A slip in three pieces
task: Put these lines in order. The query should show the name of the station with four platforms.
code:
  WHERE platforms = 4
  FROM stations
  SELECT name
key:
  SELECT name FROM stations
  WHERE platforms = 4;
reject: SELECT * FROM stations WHERE platforms = 4;
reject: SELECT name FROM stations;
expect: Mirrow
coach: , => There is one comma too many, in front of FROM.
coach: \* => The pieces were fine, not their order.
coach: ^(?![\s\S]*platforms\s*=\s*4) => The test is not the one from the pieces.
miss: What to see, where to look, the test.
hint: The line with the column goes to the top.
```

You can now build a query of three clauses, and leave a note beside it.

```checkpoint
choose: In which order do the clauses stand?
  ( ) FROM, SELECT, WHERE | What you want to see comes first.
  (x) SELECT, FROM, WHERE | Yes. See this, look there, keep these.
  ( ) Any order will do | SQL is strict about that.
choose: What does SQL do with a line that starts with two dashes?
  ( ) It stops there | It goes on with the next line.
  (x) It skips the line | Yes. It is a note for people.
```

## When SQL says no {#beg.errors}

Your slip comes back across the counter, with something written on it. Do not take it to heart. Even Odile gets one back now and then, although she denies it.

```sql body id=no-table error="no such table: stashuns"
SELECT name FROM stashuns;
```

That is an [[error-message|error message]]. It says what SQLite could not make sense of. Here it is a name: there is no table called stashuns. When it says "no such table" or "no such column", check the spelling of that name first. Then ask whether that column is in this table at all. A thing has a colour, but a station has none.

Another common one sounds stranger: `near "finds": syntax error`. Syntax is the grammar of a language. SQLite was reading along, and at the word finds it lost the thread. The mistake is at that word, or somewhere before it. And `incomplete input` means that the query stops in the middle. Write the rest.

So read the message before you look at your query. Most people do it the other way round, and stare at the wrong line.

You are the clerk now. Two slips, two messages.

```widget spot id=near-finds
title: Slip 1
prompt: SQLite says: near "finds": syntax error. Which line has the mistake?
code:
  SELECT thing
  FORM finds;
answer: 2
why: FORM should be FROM. Your eye repairs it without telling you.
fixed: FROM finds;
```

```widget spot id=no-end
title: Slip 2
prompt: SQLite says: unrecognized token: "'gold;". Which line has the mistake?
code:
  SELECT thing
  FROM finds
  WHERE colour = 'gold;
answer: 3
why: The text never closes. A token is one piece of a query, and this piece has no end.
fixed: WHERE colour = 'gold';
```

### No rows, and no message

Now something that looks like an error, and is none:

```sql body id=pink
SELECT thing FROM finds
WHERE colour = 'pink';
```

Nothing comes back, and nobody complains. This is an [[empty-answer|empty answer]]. The query was good. No row passed the test, because nobody has lost anything pink so far. If you did expect rows, look at the value. A capital letter or a space may be the culprit.

```widget cell id=repair
title: Repair this one
task: Which station has four platforms? Press Run, read the message, and mend the query.
code:
  SELECT nme FROM stations
  WHERE platforms = 4;
key:
  SELECT name FROM stations
  WHERE platforms = 4;
reject: SELECT id FROM stations WHERE platforms = 4;
expect: Mirrow
coach: \bid\b|\* => The task asks which station, so show its name.
coach: ^(?![\s\S]*platforms\s*=\s*4) => The test is not the one from the task.
coach: , => Show only the name.
miss: It runs. Now read the task again, word by word.
hint: The message names one word. A letter is missing there.
```

You can now read a message, find the word it means, and tell an error from an empty answer.

```checkpoint
choose: SQLite says `no such column: colr`. What do you check?
  (x) How the name is spelt | Yes. The column is called colour.
  ( ) Whether the row was deleted | It is about a column, not a row.
  ( ) Whether the computer is broken | It works. It cannot find that name.
choose: A message says `near "stations"`. Where do you look?
  ( ) Only behind that word | SQLite had not read that far.
  (x) At that word, and before it | Yes. That is where it lost the thread.
choose: No rows, and no message. What does that mean?
  ( ) The query has a mistake in its grammar | Then you would get a message.
  ( ) The table is empty | Perhaps, but it need not be.
  (x) No row passed the test | Yes. That is an answer too.
```

## Reading a task {#beg.tasks}

Nobody comes to the counter and speaks SQL. They say: "I want to know all about the stations with one platform." Turning such a wish into a query is a craft of its own. It gets much lighter if you do not try to write the whole thing at once. Ask three questions, one after the other. Which table? Which columns? Which rows?

```widget scene id=task-to-query
title: From a wish to a query
step: "Show all columns of the stations with one platform." Which table? The stations.
  tile FROM "stations" new
step: Which columns? "All columns" is the star.
  tile SELECT "*" new
  tile FROM "stations"
step: Which rows? "With one platform" is the test.
  tile SELECT "*"
  tile FROM "stations"
  tile WHERE "platforms = 1" new
step: Read it from the top. The query is finished.
  tile SELECT "*"
  tile FROM "stations"
  tile WHERE "platforms = 1"
```

```sql body id=one-platform
SELECT * FROM stations
WHERE platforms = 1;
```

```output
id | name         | platforms
---+--------------+----------
4  | Crab End     | 1
5  | Tolling Halt | 1
```

A few [[task-words|task words]] come back again and again:

- "Show", "find", "return" and "select" all ask for a query.
- "All columns" means the star. "Only the name" means that one column.
- What follows "whose", "with" or "from" is often the test.

Watch the word "only". In "only the name" it speaks of columns, and says nothing about rows. If a task names no test, do not invent one. Then every row comes back, and that is what was asked.

If a value stands in quote marks in the task, copy it letter for letter. If it does not, it may still be text, like the green further down. When you are done, read your query aloud, and then the task. They should say the same thing.

Two people are waiting at the counter.

```widget cell id=two-platforms
title: The first one is an engineer
task: Find all stations with two platforms. Show all columns.
code: SELECT
key:
  SELECT * FROM stations
  WHERE platforms = 2;
reject: SELECT name FROM stations WHERE platforms = 2;
reject: SELECT * FROM stations WHERE id = 2;
reject: SELECT * FROM stations;
expect:
  2 | Pell Bridge | 2
  3 | Fennel Road | 2
coach: ^(?![\s\S]*\*) => All columns: that is the star.
coach: \bid\s*= => That is the number of a station. Test its platforms.
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee]) => That is every station. The test is missing.
miss: Table, columns, rows. Take them one at a time.
hint: The query above asks for one platform.
```

```widget cell id=green-things
title: The second one likes green
task: Find everything green in the finds. Show only the thing.
code: SELECT
key:
  SELECT thing FROM finds
  WHERE colour = 'green';
reject: SELECT * FROM finds WHERE colour = 'green';
reject: SELECT thing FROM finds WHERE colour = 'Green';
expect:
  umbrella
  parrot
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(?![^,]*\b(thing|Thing|THING)\b[^,(]*\s[Ff][Rr][Oo][Mm]\b) => Only the thing, please.
coach: '(G\w*|\s+green\s*|green\s+)' => Letter for letter: 'green'.
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee]) => That is everything. Which word of the task is the test?
miss: Table, column, test. Take them one at a time.
hint: Green is text, in the column colour.
```

### The garage next door

You can now turn a task into a query, one phrase at a time. The questions of this track use other tables: a garage with customers, vehicles, mechanics and work orders. The slip stays the same. Five questions of the Introductory tier are within your reach: <<qid:sql_intro_01>>, <<qid:sql_intro_02>>, <<qid:sql_intro_05>>, <<qid:sql_intro_06>> and <<qid:sql_intro_09>>.

```checkpoint
choose: What do you write for "show all columns"?
  (x) `*` | Yes, the star.
  ( ) `all` | SQL has a sign for that.
choose: "Find the clerks whose boss has the number 1." Which part becomes the test?
  ( ) Find | That word only asks for a query.
  ( ) the clerks | That is the table.
  (x) whose boss has the number 1 | Yes. In SQL: boss_id = 1.
fill: The task: how many platforms does Mirrow have? Fill in the value.
  code:
    SELECT platforms FROM stations
    WHERE name = [[1]];
  blank: 'Mirrow' | the value
  wrong: Mirrow => It is text. What goes around it?
  wrong: 'mirrow' => The table has a capital M.
  wrong: "Mirrow" => Single marks, please. Double ones are for names.
  why: Text stands between quote marks, letter for letter.
```

## Recap {#beg.recap}

One chapter ago, a table was something to put your tea on.

- A row is one thing, a column is one kind of fact: <<sec:sql:beg.tables>>.
- `SELECT` says what to see, `FROM` says where to look: <<sec:sql:beg.asking>>.
- The star is every column: <<sec:sql:beg.star>>.
- `WHERE` keeps the rows that pass the test: <<sec:sql:beg.where>>.
- Text takes quote marks, and every letter counts: <<sec:sql:beg.values>>.
- The order is `SELECT`, `FROM`, `WHERE`: <<sec:sql:beg.clause-order>>.
- The mistake is at the word in the message, or before it: <<sec:sql:beg.errors>>.
- Table, columns, rows: <<sec:sql:beg.tasks>>.

The Absolute Beginner tier has ten short exercises and an exam. Start with <<qid:sql_beg_01>>.
