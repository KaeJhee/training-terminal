## Is the key a key? {#match.keys}

Winnie Wimpernel hires out musical instruments. Her system is the Desk. Her father Cuthbert has the Store, a scanner that beeps when a case leaves. The two have never agreed on a month.

To compare two systems until every difference has a reason is called [[reconciliation]]. The tables for March:

- `desk`: 10 hires. `ref` is the number of the hire, `band` the customer, `out` and `back` the planned days, `pieces` the number of things. The fee is in `cents`: 100 make a florin.
- `aside`: 2 more, with a fault. (The Desk sent 13 lines. One was a copy.)
- `store`: one row is one trip of the van. `scan` is its number, `day` the day it left.

From the SQL book you need <<sec:sql:ama.case|CASE>>, <<sec:sql:int.having|HAVING>>, <<sec:sql:int.join|JOIN>>, <<sec:sql:int.left-join|LEFT JOIN>>, <<sec:sql:exp.exists|EXISTS>>, <<sec:sql:exp.coalesce|COALESCE>>, <<sec:sql:exp.union|UNION ALL>>, <<sec:sql:exp.windows|OVER>>, <<sec:sql:exp.partitions|PARTITION BY>> and <<sec:sql:mas.cte|WITH>>. Chapters 1 to 3 can wait.

You will join `desk` and `store` on `ref`, the [[join-key|join key]]. In `desk` it is the <<sec:data:tables.keys|primary key>>, so it names one row. In `store`, nobody promised that:

```sql body id=twice-in-store
SELECT ref, COUNT(*) AS trips
FROM store
GROUP BY ref
HAVING COUNT(*) > 1;
```

```output
ref  | trips
-----+------
H105 | 2
```

H105 left in two trips. That is no mistake, but every join will feel it.

```widget scene id=how-many-partners
title: How many partners?
step: H106 looks for its ref in the store, and finds one trip.
  table desk ref pieces
    H105 5
    H106 1 read
  table store scan ref
    505 H105
    506 H105
    507 H106 read
    509 NULL
step: H105 finds two. A join makes a row for each.
  table desk ref pieces
    H105 5 read
    H106 1
  table store scan ref
    505 H105 read
    506 H105 read
    507 H106
    509 NULL
step: Scan 509 has no ref. It finds nobody.
  table desk ref pieces
    H105 5
    H106 1
  table store scan ref
    505 H105
    506 H105
    507 H106
    509 NULL read
```

### Test both sides

`COUNT(DISTINCT ref)` counts each ref once, and steps over NULL. In SQLite, `ref IS NULL` is 1 or 0, so `SUM` can count the gaps. `COUNT(*) - COUNT(ref)` works elsewhere too.

A row without a ref finds no partner, because `NULL = NULL` is not a yes. An empty text does: it is equal to every other empty text. So <<sec:data:clean.blanks|turn blanks into NULL>> first.

Some tasks add late rows. They are there for one Run only.

```widget cell id=is-it-a-key
lang: sql
title: Can you trust the ref?
task: A late scan comes in first. Then test the column ref of the store in one line: how many rows, how many different refs, and how many rows without a ref?
code:
  INSERT INTO store VALUES
    (513, NULL, '2026-03-30', 1);
  SELECT COUNT(*), COUNT(ref)
  FROM store;
key:
  INSERT INTO store VALUES
    (513, NULL, '2026-03-30', 1);
  SELECT COUNT(*),
    COUNT(DISTINCT ref),
    SUM(ref IS NULL)
  FROM store;
accept: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), COUNT(*) - COUNT(ref) FROM store;
accept: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), COUNT(*) FILTER (WHERE ref IS NULL) FROM store;
accept: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), SUM(CASE WHEN ref IS NULL THEN 1 ELSE 0 END) FROM store;
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(ref), COUNT(*) - COUNT(ref) FROM store;
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), COUNT(*) - COUNT(DISTINCT ref) FROM store;
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), SUM(ref = NULL) FROM store;
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref) FROM store;
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), COUNT(ref IS NULL) FROM store;
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), SUM(ref IS NULL) FROM store WHERE ref IS NULL;
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(DISTINCT ref), COUNT(*), SUM(ref IS NULL) FROM store;
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), COUNT(ref) - COUNT(DISTINCT ref) FROM store;
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), SUM(ref IS NOT NULL) FROM store;
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*), COUNT(DISTINCT ref), SUM(ref = '') FROM store;
reject: INSERT INTO store VALUES (513, NULL, '2026-03-30', 1); SELECT COUNT(*) FROM store; SELECT COUNT(DISTINCT ref) FROM store; SELECT SUM(ref IS NULL) FROM store;
reject: SELECT 13, 10, 2;
needs: The numbers are right. Now let the query count them in store.
  FROM store
expect:
  13 | 10 | 2
coach: [Ff][Rr][Oo][Mm]\s+store\s*;[\s\S]*[Ff][Rr][Oo][Mm]\s+store => One line, so put all three behind one SELECT, with commas between them.
coach: [Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll] => The last number counts the rows that do have a ref. You want the others.
coach: =\s*'' => The ref is NULL there, and that is no empty text. Ask with IS NULL.
coach: [Ff][Rr][Oo][Mm]\s+store\s+[Ww][Hh][Ee][Rr][Ee] => WHERE drops all other rows before anything is counted. Put the test behind SELECT.
coach: [=>]\s*[Nn][Uu][Ll][Ll] => Nothing is ever equal to NULL, so there is nothing to add up. Ask with IS.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*[(]?\s*ref\s+[Ii][Ss] => That test gives a 1 or a 0, and COUNT counts both. SUM adds up the ones.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*\*\s*\)\s*-\s*[Cc][Oo][Uu][Nn][Tt]\s*\(\s*[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt] => The last number mixes two things: a row without a ref, and a ref that comes twice.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*ref\s*\)\s*-\s*[Cc][Oo][Uu][Nn][Tt]\s*\(\s*[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt] => The last number shows how often a ref is repeated. You want the rows that have none.
coach: [Ss][Ee][Ll][Ee][Cc][Tt]\s+[Cc][Oo][Uu][Nn][Tt]\s*\(\s*\*\s*\)\s*,\s*[Cc][Oo][Uu][Nn][Tt]\s*\(\s*[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt]\s+ref\s*\)\s*[Ff][Rr][Oo][Mm] => Two of three. The rows without a ref are still missing.
coach: ^(?![\s\S]*[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt])[\s\S]*[Cc][Oo][Uu][Nn][Tt]\s*\(\s*ref\s*\) => COUNT(ref) counts H105 twice. You want each ref once.
miss: Three numbers, in this order: all rows, each ref once, the rows without a ref.
hint: COUNT(DISTINCT pieces) would count how many different sizes of load there are.
```

You can now test a join key before you trust it.

### In Snowflake

A standard table does not enforce its primary key there, so test both sides.

```checkpoint
choose: You join desk and store to add up the fees. In which table must each ref stand only once?
  ( ) In desk | It does, and that is not enough. H105 has one row there and still counts twice.
  (x) In store | Yes. A second trip would count the fee again.
choose: A trip has NULL as its ref. Which hire does `s.ref = d.ref` find for it?
  ( ) A hire whose ref is NULL too | NULL is not equal to NULL.
  (x) None | Yes. It needs another road, and it gets one on a later page.
```

## The sum that grew {#match.fanout}

How much money do the hires on the desk bring in, if their ref stands in the store? Winnie joins the two tables, adds up the fees, and is pleased. Then she does it again on paper.

```sql body id=sum-that-grew
SELECT SUM(d.cents) AS after_join
FROM desk d
JOIN store s ON s.ref = d.ref;
SELECT SUM(cents) AS truth
FROM desk
WHERE ref IN (
  SELECT ref FROM store);
```

```output
161700
153450
```

The join says 161700 cents, or 1617.00 florins. The paper says 1534.50, and the paper is right. (The two hires in `aside` are not in this sum.) The difference is 82.50 florins, exactly the fee of H105. The join makes two rows of that hire, one for each trip, and the fee stands in both. This is called [[fan-out|fan-out]].

SQL gives you no error and no warning, only a sum that is too good. With a year of trips, nobody would find the mistake by looking.

A count suffers in the same way. Seven refs of the desk stand in the store, and `COUNT(*)` behind this join says 8.

The second query is safe. `IN` only asks whether there is a trip, so each hire counts once.

```widget scene id=two-fees
title: One hire, two fees
step: One hire on the desk, two trips in the store.
  table desk ref cents
    H105 8250
  table store scan ref pieces
    505 H105 3
    506 H105 2
step: The join makes a row for each pair. The fee is copied.
  table joined ref cents scan
    H105 8250 505 new
    H105 8250 506 new
step: So first make one row for each ref.
  table trips ref sent
    H105 5 new
step: Now there is one pair, and one fee.
  table trips ref sent
    H105 5
  table joined ref cents sent
    H105 8250 5 new
```

```widget predict id=p-two-by-three
lang: sql
title: Two rows meet three
prompt: The key 1 stands twice on the left and three times on the right. How many rows does the join make?
code:
  WITH a(k) AS (VALUES (1), (1)),
  b(k) AS (VALUES (1), (1), (1))
  SELECT COUNT(*)
  FROM a JOIN b ON b.k = a.k;
answer: 6
also: 6 rows => Yes, six rows.
also: six rows => Yes, six rows.
wrong: 5 => A join does not add, it pairs.
wrong: 3 => Each of the three meets both on the left.
wrong: 2 => Each of the two meets all three.
wrong: 1 => One key, but a row for each pair.
why: Each of the 2 rows finds 3 partners. 2 times 3 is 6.
```

### One row for each ref

Bring the side with many rows down to one row for each ref, before you join. `GROUP BY ref` does that, and `SUM(pieces)` keeps what all the trips carried together. A step with `WITH` holds the result. Then each hire meets one row at most, and nothing can multiply.

The order matters. If you join first and add up later, the fee has already been copied, and the sum is too high again. In the column `cents` alone, nobody can tell a copied fee from a true one.

`SUM(DISTINCT cents)` looks like a short cure, and it is none. Two hires may cost the same, and then `DISTINCT` throws one of the two fees away.

```widget cell id=one-row-first
lang: sql
title: Booked and sent
task: A late hire comes in first, and it left in two trips. For H105, H106 and H120, show the ref, the booked pieces and the pieces that left. One row for each hire.
code:
  INSERT INTO desk VALUES
    ('H120', '0007', '2026-03-30',
     NULL, 2, 1000);
  INSERT INTO store VALUES
    (513, 'H120', '2026-03-30', 1),
    (514, 'H120', '2026-03-30', 1);
  SELECT d.ref, d.pieces, s.pieces
  FROM desk d
  JOIN store s ON s.ref = d.ref
  WHERE d.ref IN
    ('H105', 'H106', 'H120');
key:
  INSERT INTO desk VALUES
    ('H120', '0007', '2026-03-30',
     NULL, 2, 1000);
  INSERT INTO store VALUES
    (513, 'H120', '2026-03-30', 1),
    (514, 'H120', '2026-03-30', 1);
  WITH trips AS (
    SELECT ref,
      SUM(pieces) AS sent
    FROM store
    GROUP BY ref)
  SELECT d.ref, d.pieces, t.sent
  FROM desk d
  JOIN trips t ON t.ref = d.ref
  WHERE d.ref IN
    ('H105', 'H106', 'H120');
accept: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); SELECT d.ref, d.pieces, SUM(s.pieces) FROM desk d JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120') GROUP BY d.ref, d.pieces;
accept: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); SELECT d.ref, d.pieces, (SELECT SUM(s.pieces) FROM store s WHERE s.ref = d.ref) FROM desk d WHERE d.ref IN ('H105', 'H106', 'H120');
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); SELECT d.ref, SUM(d.pieces), SUM(s.pieces) FROM desk d JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120') GROUP BY d.ref;
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); WITH trips AS ( SELECT ref, MAX(pieces) AS sent FROM store GROUP BY ref) SELECT d.ref, d.pieces, t.sent FROM desk d JOIN trips t ON t.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120');
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); WITH trips AS ( SELECT ref, SUM(DISTINCT pieces) AS sent FROM store GROUP BY ref) SELECT d.ref, d.pieces, t.sent FROM desk d JOIN trips t ON t.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120');
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); WITH trips AS ( SELECT ref, COUNT(*) AS sent FROM store GROUP BY ref) SELECT d.ref, d.pieces, t.sent FROM desk d JOIN trips t ON t.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120');
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); SELECT d.ref, d.pieces, s.pieces FROM desk d JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120') GROUP BY d.ref;
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); SELECT DISTINCT d.ref, d.pieces, s.pieces FROM desk d JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120');
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); SELECT d.ref, d.pieces, s.pieces FROM desk d JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120');
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); SELECT d.ref, d.pieces, SUM(s.pieces) FROM desk d JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120');
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); SELECT d.ref, d.pieces, SUM(pieces) FROM desk d JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120') GROUP BY d.ref;
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); WITH trips AS ( SELECT ref, SUM(pieces) FROM store GROUP BY ref) SELECT d.ref, d.pieces, t.pieces FROM desk d JOIN trips t ON t.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120');
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); WITH trips AS ( SELECT ref, SUM(pieces) AS sent FROM store GROUP BY ref, scan) SELECT d.ref, d.pieces, t.sent FROM desk d JOIN trips t ON t.ref = d.ref WHERE d.ref IN ('H105', 'H106', 'H120');
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-30', NULL, 2, 1000); INSERT INTO store VALUES (513, 'H120', '2026-03-30', 1), (514, 'H120', '2026-03-30', 1); WITH trips AS ( SELECT ref, SUM(pieces) AS sent FROM store GROUP BY ref) SELECT d.ref, d.pieces, t.sent FROM desk d JOIN trips t ON t.ref = d.ref ;
reject: SELECT 'H105', 5, 5 UNION ALL SELECT 'H106', 1, 2 UNION ALL SELECT 'H120', 2, 2;
needs: The rows are right. Now let the query add up the pieces in store.
  pieces
expect:
  H105 | 5 | 5
  H106 | 1 | 2
  H120 | 2 | 2
coach: ^(?=[\s\S]*[Jj][Oo][Ii][Nn]\s+store)[\s\S]*([Ss][Uu][Mm]\s*\(\s*pieces|[Ss][Ee][Ll][Ee][Cc][Tt]\s+(d\.)?ref\s*,\s*pieces) => Both tables have a column pieces. Say which one you mean: d.pieces or s.pieces.
coach: ^(?=[\s\S]*[Ss][Uu][Mm]\s*\(\s*pieces\s*\)\s*([Ff][Rr][Oo][Mm]|,|[Aa][Ss]\s+(?!pieces)))[\s\S]*\bt\.pieces => Give the sum in the step trips a name, such as sent. Then ask for that name: t.sent.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]\s+((\w+\.)?ref\s*,\s*)?(\w+\.)?scan => Now each scan is a group of its own, so H105 still has two rows. Group by the ref alone.
coach: [Ss][Uu][Mm]\s*\(\s*([Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt]\s+)?d\.pieces => The booked pieces count once for each trip now. That is the fan-out again, so do not add them up.
coach: [Ss][Uu][Mm]\s*\(\s*[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt] => H120 sent one piece on each trip. DISTINCT takes the second 1 for a double, and a piece is gone.
coach: [Mm][Aa][Xx]\s*\(\s*(\w+\.)?pieces => One row each, good. But H105 left in two trips, so add its pieces up.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*(\*|(\w+\.)?(ref|scan|pieces))\s*\)(?![\s\S]*[Ss][Uu][Mm]) => That counts the trips. Winnie asks for the pieces.
coach: [Ss][Ee][Ll][Ee][Cc][Tt]\s+[Dd][Ii][Ss][Tt][Ii][Nn][Cc][Tt]\s+d\.ref => DISTINCT only joins rows that are equal, and the two trips of H105 are not. Add the pieces up for each ref.
coach: ^(?=[\s\S]*[Ss][Uu][Mm])(?=[\s\S]*[Jj][Oo][Ii][Nn])(?![\s\S]*([Gg][Rr][Oo][Uu][Pp]|[Ww][Hh][Ee][Rr][Ee]\s+(\w+\.)?ref\s*=)) => Without GROUP BY, SUM makes one row of everything.
coach: ^(?=[\s\S]*[Jj][Oo][Ii][Nn]\s+store)(?![\s\S]*([Gg][Rr][Oo][Uu][Pp]|[Ss][Uu][Mm]|[Ss][Ee][Ll][Ee][Cc][Tt][\s\S]*[Ss][Ee][Ll][Ee][Cc][Tt])) => H105 and H120 still have a row for each trip. Make one row for each ref first.
coach: ^(?=[\s\S]*[Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy])(?![\s\S]*([Ss][Uu][Mm]|[Mm][Ii][Nn]|[Mm][Aa][Xx]|[Tt][Oo][Tt][Aa][Ll])) => One row each, but SQLite took the pieces of one trip and dropped the other. Add them up.
coach: ^(?![\s\S]*H106) => The task asks for three hires only: H105, H106 and H120.
miss: One row for each hire: ref, booked pieces, and all pieces that left.
hint: Two steps. The first looks at the store alone.
```

You can now join two tables without counting money twice.

```checkpoint
choose: Why is `SUM(DISTINCT cents)` no cure?
  (x) Two hires may cost the same | Yes. Then one fee is lost.
  ( ) `DISTINCT` does not work in `SUM` | It does. It adds each number once.
choose: 2 rows on the left and 3 on the right have the same ref. How many does the join make?
  ( ) 5 | It does not add, it pairs.
  (x) 6 | Yes, each with each.
choose: What is the safe way?
  ( ) Join first, then throw out what is too much | How will you know it?
  (x) One row for each key, then join | Yes. Nothing can multiply.
```

## Only on one side {#match.missing}

Now for the leftovers. Which trips have no hire on the desk?

```sql body id=no-booking
SELECT s.scan, s.ref, s.day
FROM store s
WHERE NOT EXISTS (
  SELECT 1 FROM desk d
  WHERE d.ref = s.ref);
```

```output
scan | ref  | day
-----+------+-----------
509  | NULL | 2026-03-19
510  | H110 | 2026-03-24
511  | H150 | 2026-03-25
512  | H109 | 2026-03-28
```

Each trip asks the desk for a hire with its ref, and `NOT EXISTS` keeps the trips that find none. A search for rows without a partner is called an [[anti-join|anti-join]].

Four trips, and three stories. Scan 509 has no ref at all. H110 and H109 were booked, but they wait in `aside`. And H150 is in neither table: Winnie knows nothing of it. So this is a list of questions, not of mistakes.

### Both directions

The list starts from the trips. A hire that never left has no trip, so it cannot be on it. Ask once more, the other way round: which hires found no trip? Together, the two lists hold everything that has no partner.

```widget scene id=both-ways
title: Two questions, two lists
step: Each trip looks for its hire. H150 finds none.
  table store scan ref
    508 H107
    511 H150 read
  table desk ref out
    H107 "2026-03-17"
    H111 "2026-03-26"
step: Each hire looks for its trip. H111 finds none.
  table store scan ref
    508 H107
    511 H150
  table desk ref out
    H107 "2026-03-17"
    H111 "2026-03-26" read
step: Neither list shows you both.
  tile "trips without a hire" H150
  tile "hires without a trip" H111
```

### The list with a hole

`NOT IN` is shorter, and people like it. But its list here holds the NULL of scan 509. Is H111 not in the list? SQL cannot say, for the missing ref might be H111. So no hire gets a yes, and the answer is empty.

A NULL in front of `NOT IN` does harm too. Ask the trips this way, and scan 509 is missing from the answer. So `NOT IN` is fine only without a NULL on either side. `NOT EXISTS` works either way.

```widget cell id=no-trip
lang: sql
title: Hires that nobody saw leave
task: Now the other way round: which hires of the desk have no trip in the store? Show ref and out. The last line counts the hires, the trips, and the trips without a ref. Leave it there, and leave the tables as they are.
code:
  SELECT ref, out
  FROM desk
  WHERE ref NOT IN (
    SELECT ref FROM store);
  SELECT * FROM both_sides;
key:
  SELECT d.ref, d.out
  FROM desk d
  WHERE NOT EXISTS (
    SELECT 1 FROM store s
    WHERE s.ref = d.ref);
  SELECT * FROM both_sides;
accept: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.scan IS NULL; SELECT * FROM both_sides;
accept: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.ref IS NULL; SELECT * FROM both_sides;
accept: SELECT ref, out FROM desk WHERE ref NOT IN (SELECT ref FROM store WHERE ref IS NOT NULL); SELECT * FROM both_sides;
reject: SELECT ref, out FROM desk WHERE ref NOT IN (SELECT ref FROM store); SELECT * FROM both_sides;
reject: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.ref <> d.ref; SELECT * FROM both_sides;
reject: SELECT d.ref, d.out FROM desk d JOIN store s ON s.ref = d.ref WHERE s.scan IS NULL; SELECT * FROM both_sides;
reject: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.scan = NULL; SELECT * FROM both_sides;
reject: SELECT s.ref, s.day FROM store s WHERE NOT EXISTS (SELECT 1 FROM desk d WHERE d.ref = s.ref); SELECT * FROM both_sides;
reject: SELECT d.ref, d.out FROM desk d WHERE EXISTS ( SELECT 1 FROM store s WHERE s.ref = d.ref); SELECT * FROM both_sides;
reject: SELECT ref, out FROM desk WHERE ref IN (SELECT ref FROM store); SELECT * FROM both_sides;
reject: SELECT ref, out FROM desk WHERE NOT EXISTS (SELECT 1 FROM store WHERE ref = ref); SELECT * FROM both_sides;
reject: SELECT d.ref, d.out FROM desk d WHERE NOT EXISTS (SELECT 1 FROM store s); SELECT * FROM both_sides;
reject: SELECT d.ref FROM desk d WHERE NOT EXISTS ( SELECT 1 FROM store s WHERE s.ref = d.ref); SELECT * FROM both_sides;
reject: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref; SELECT * FROM both_sides;
reject: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref AND s.ref IS NULL; SELECT * FROM both_sides;
reject: SELECT * FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.ref IS NULL; SELECT * FROM both_sides;
reject: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IS NULL; SELECT * FROM both_sides;
reject: SELECT d.ref, d.out FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE s.ref IS NOT NULL; SELECT * FROM both_sides;
reject: SELECT d.ref, d.day FROM desk d WHERE NOT EXISTS ( SELECT 1 FROM store s WHERE s.ref = d.ref); SELECT * FROM both_sides;
reject: SELECT ref, out FROM desk WHERE ref IN ('H108', 'H111', 'H112'); SELECT * FROM both_sides;
reject: DELETE FROM store WHERE ref IS NULL; SELECT ref, out FROM desk WHERE ref NOT IN (SELECT ref FROM store); SELECT * FROM both_sides;
reject: UPDATE store SET ref = '' WHERE ref IS NULL; SELECT ref, out FROM desk WHERE ref NOT IN (SELECT ref FROM store); SELECT * FROM both_sides;
reject: SELECT d.ref, d.out FROM desk d WHERE NOT EXISTS (SELECT 1 FROM store s WHERE s.ref = d.ref);
needs: The hires are right. Now let the query find them: each hire has to look for its trip in store.
  store
expect:
  H108 | 2026-03-19
  H111 | 2026-03-26
  H112 | 2026-03-31
  10 | 12 | 1
coach: ^(?![\s\S]*[Bb][Oo][Tt][Hh]_[Ss][Ii][Dd][Ee][Ss]) => The last line belongs to the task, so put it back: SELECT * FROM both_sides.
coach: \b([Dd][Ee][Ll][Ee][Tt][Ee]|[Uu][Pp][Dd][Aa][Tt][Ee])\b => A trip without a ref is a trip all the same. Leave the tables as they are, and change the question.
coach: ^(?![\s\S]*[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll])[\s\S]*[Nn][Oo][Tt]\s+[Ii][Nn]\s*\(\s*[Ss][Ee][Ll][Ee][Cc][Tt] => Not one? Scan 509 has no ref, and one NULL in the list silences NOT IN.
coach: [=>]\s*[Nn][Uu][Ll][Ll] => Nothing is ever equal to NULL. Ask with IS.
coach: (<>|!=) => A hire without a trip has NULL there, and NULL is not unequal to anything either.
coach: ^(?=[\s\S]*[Jj][Oo][Ii][Nn])(?![\s\S]*([Ll][Ee][Ff][Tt]|[Rr][Ii][Gg][Hh][Tt]|[Ff][Uu][Ll][Ll])) => A plain JOIN has already dropped the hires without a trip.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s((?![Ff][Rr][Oo][Mm])[^;(])*[Ff][Rr][Oo][Mm]\s+store\b => Those are the trips without a hire, as in the example. Start from the desk this time.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt][^(]*\bday\b[^(]*[Ff][Rr][Oo][Mm]\s+desk => desk has no day. There, the planned day is called out.
coach: d\.ref\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll] => A hire always has its ref. The NULL is on the other side, in the columns of store.
coach: ^(?=[\s\S]*[Ll][Ee][Ff][Tt])[\s\S]*[Ii][Ss]\s+[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll] => Those are the hires that do have a trip. The task wants the others.
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee])[\s\S]*[Ll][Ee][Ff][Tt][\s\S]*[Ii][Ss]\s+[Nn][Uu][Ll][Ll] => Behind ON, the test for NULL drops no hire. Put it behind WHERE.
coach: ^(?![\s\S]*[Ww][Hh][Ee][Rr][Ee])[\s\S]*[Ll][Ee][Ff][Tt][\s\S]*ref\s*=\s*\w+\.ref => The LEFT JOIN is a good start: a hire without a trip has NULL beside it. Now keep only those rows.
coach: ^(?![\s\S]*[Nn][Oo][Tt]\s+[Ee][Xx][Ii][Ss][Tt][Ss])[\s\S]*[Ee][Xx][Ii][Ss][Tt][Ss] => Those are the hires that do have a trip. The task wants the others.
coach: ^(?![\s\S]*[Nn][Oo][Tt])[\s\S]*\bref\s+[Ii][Nn]\s*\(\s*[Ss][Ee][Ll][Ee][Cc][Tt] => Those are the hires that do have a trip. The task wants the others.
coach: [Ww][Hh][Ee][Rr][Ee]\s+ref\s*=\s*ref\b => Here ref = ref compares each trip with itself. Give the tables short names, d and s.
coach: [Ee][Xx][Ii][Ss][Tt][Ss]\s*\((?![\s\S]*=) => That asks whether there is any trip at all. Ask for a trip with the ref of this hire.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+(\w\.)?\* => The task asks for two columns only: ref and out.
miss: Each hire looks for a trip with its ref. Show ref and out of the hires that find none.
hint: In the example, each trip looked for a hire. Give the two tables each other's part.
```

You can now find what stands on one side only, from both sides.

### In Snowflake

`a IS NOT DISTINCT FROM b` compares two values and treats two NULLs as equal, as `IS` does here. It is no cure for a missing ref: two empty places are not the same hire.

```checkpoint
choose: Why does `NOT IN` find nothing here?
  ( ) Every hire has a trip | Three of them have none.
  (x) There is a NULL in its list | Yes. One gap, and no row gets a clear yes.
choose: You have the trips without a hire. Is that enough?
  (x) No, the hires without a trip are still missing | Yes. Always ask in both directions.
  ( ) Yes, it is the same list | It starts from the trips, so it can only show trips.
choose: "80 percent match," says a report. Is the work done?
  ( ) Yes, that is a good number | Good for whom? The rest may be the dearest hires.
  (x) No. Which 20 percent do not, and why? | Yes. That is the interesting part.
```

## A trip without a name {#match.nokey}

Scan 509 left on 19 March with 6 pieces, and it has no ref. "The scanner is never wrong," says Cuthbert. True, it only forgot to say for whom. Look at the hires around that day:

```sql body id=who-is-509
SELECT ref, out, pieces
FROM desk
WHERE out BETWEEN '2026-03-18'
  AND '2026-03-20';
```

```output
ref  | out        | pieces
-----+------------+-------
H108 | 2026-03-19 | 6
```

Only one, on the same day, with the same 6 pieces. And no other trip carries the ref H108. That is good evidence, and still no proof.

### Limits first

Write down your limits before you look. How many days may lie between the two? That is the [[match-window|window]]. Here it is one day, since Lorcan drives the van at night, and midnight comes quickly. How far may the numbers be apart? That is the [[tolerance]]. Here it is 0, so the pieces must be the same.

`julianday` turns a day into a number, so that you can subtract. `abs` drops the minus, so that a day too early counts like a day too late. If you make the window wider, you find more pairs, and also more wrong ones.

### The strict rule goes first

A [[matching-pass|pass]] is one round of matching with one rule. The first pass asks for the same ref. Its matches are the surest, so they leave the game. The second pass sees only what is left, on both sides. So a hire that has its trip cannot get a second one by chance.

```widget scene id=two-passes
title: Two rounds
step: First pass: the same ref. H107 finds scan 508.
  table desk ref pieces
    H107 2 read
    H108 6
  table store scan ref pieces
    508 H107 2 read
    509 NULL 6
step: Both of them are done, and they leave.
  table desk ref pieces
    H107 2 gone
    H108 6
  table store scan ref pieces
    508 H107 2 gone
    509 NULL 6
step: Second pass: day and pieces. Only these two are left, and they fit.
  table desk ref out pieces
    H108 "2026-03-19" 6 read
  table store scan day pieces
    509 "2026-03-19" 6 read
step: Write down the match, and how it was found.
  table found scan ref how
    509 H108 "day and pieces" new
```

The table `found` keeps such rows, and you can join it like any other. It has scan 509, H108, and `day and pieces` in the column `how`. If somebody doubts the match later, they know where to look.

```widget cell id=second-pass
lang: sql
title: Who sent them?
task: Late paper comes in first: five hires and three trips. Then find the hire behind each trip without a ref. Only hires without a trip may take part. The pieces are the same, and the days are at most one apart. Show scan and ref.
code:
  INSERT INTO desk VALUES
    ('H117', '0103', '2026-03-28',
     NULL, 4, 6000),
    ('H118', '0012', '2026-03-09',
     NULL, 6, 9000),
    ('H119', '0058', '2026-03-20',
     NULL, 6, 9000),
    ('H120', '0007', '2026-03-25',
     NULL, 4, 6000),
    ('H134', '0044', '2026-03-26',
     NULL, 4, 6000);
  INSERT INTO store VALUES
    (513, 'H119', '2026-03-20', 6),
    (514, NULL, '2026-03-26', 4),
    (515, 'H134', '2026-03-26', 4);
  SELECT s.scan, d.ref
  FROM store s
  JOIN desk d
    ON abs(julianday(d.out)
      - julianday(s.day)) <= 14
  WHERE s.ref IS NULL;
key:
  INSERT INTO desk VALUES
    ('H117', '0103', '2026-03-28',
     NULL, 4, 6000),
    ('H118', '0012', '2026-03-09',
     NULL, 6, 9000),
    ('H119', '0058', '2026-03-20',
     NULL, 6, 9000),
    ('H120', '0007', '2026-03-25',
     NULL, 4, 6000),
    ('H134', '0044', '2026-03-26',
     NULL, 4, 6000);
  INSERT INTO store VALUES
    (513, 'H119', '2026-03-20', 6),
    (514, NULL, '2026-03-26', 4),
    (515, 'H134', '2026-03-26', 4);
  SELECT s.scan, d.ref
  FROM store s
  JOIN desk d
    ON d.pieces = s.pieces
    AND abs(julianday(d.out)
      - julianday(s.day)) <= 1
  WHERE s.ref IS NULL
    AND NOT EXISTS (
      SELECT 1 FROM store x
      WHERE x.ref = d.ref);
accept: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND d.ref NOT IN (SELECT ref FROM store WHERE ref IS NOT NULL);
accept: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND julianday(d.out) - julianday(s.day) BETWEEN -1 AND 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON abs(julianday(d.out) - julianday(s.day)) <= 14 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 14 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND julianday(d.out) - julianday(s.day) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND julianday(s.day) - julianday(d.out) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND d.out = s.day WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL ;
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND d.ref NOT IN (SELECT ref FROM store);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND d.out - s.day <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE d.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = s.ref);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 2 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.day) - julianday(s.day)) <= 1 WHERE s.ref IS NULL ;
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 AND WHERE s.ref IS NULL ;
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON pieces = pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL ;
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT * FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND NOT EXISTS ( SELECT 1 FROM store x WHERE x.ref = d.ref);
reject: SELECT 509, 'H108' UNION ALL SELECT 514, 'H120';
reject: INSERT INTO desk VALUES ('H120', '0007', '2026-03-25', NULL, 4, 6000); INSERT INTO store VALUES (514, NULL, '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL;
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND d.ref <> 'H119';
reject: INSERT INTO desk VALUES ('H117', '0103', '2026-03-28', NULL, 4, 6000), ('H118', '0012', '2026-03-09', NULL, 6, 9000), ('H119', '0058', '2026-03-20', NULL, 6, 9000), ('H120', '0007', '2026-03-25', NULL, 4, 6000), ('H134', '0044', '2026-03-26', NULL, 4, 6000); INSERT INTO store VALUES (513, 'H119', '2026-03-20', 6), (514, NULL, '2026-03-26', 4), (515, 'H134', '2026-03-26', 4); SELECT s.scan, d.ref FROM store s JOIN desk d ON d.pieces = s.pieces AND abs(julianday(d.out) - julianday(s.day)) <= 1 WHERE s.ref IS NULL AND d.ref NOT IN ('H119');
needs: Both pairs are right. Now let the query find them in desk and store.
  pieces
needs: Both pairs are right. But all the late paper has to come in as it was: it is there to test your limits.
  ('H117', '0103', '2026-03-28',
   NULL, 4, 6000),
  ('H118', '0012', '2026-03-09',
   NULL, 6, 9000),
  ('H119', '0058', '2026-03-20',
   NULL, 6, 9000),
  ('H120', '0007', '2026-03-25',
   NULL, 4, 6000),
  ('H134', '0044', '2026-03-26',
   NULL, 4, 6000);
  INSERT INTO store VALUES
  (513, 'H119', '2026-03-20', 6),
  (514, NULL, '2026-03-26', 4),
  (515, 'H134', '2026-03-26', 4)
expect:
  509 | H108
  514 | H120
coach: \bd\.day\b|\bs\.out\b => In desk the day is called out, in store it is called day. So say d.out and s.day.
syntax: [Aa][Nn][Dd]\s+[Ww][Hh][Ee][Rr][Ee]|[Aa][Nn][Dd]\s*;?\s*$|[Ww][Hh][Ee][Rr][Ee][^()]*\s[Ww][Hh][Ee][Rr][Ee] => A query has one WHERE, and an AND must stand between two tests.
coach: [^.\w]pieces\s*=|=\s*pieces\b|[^.\w]ref\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]|[Ss][Ee][Ll][Ee][Cc][Tt]\s+(s\.)?scan\s*,\s*ref\b => Both tables have the columns ref and pieces. Say which one you mean, as in s.ref and d.pieces.
coach: ^(?![\s\S]*[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll])[\s\S]*[Nn][Oo][Tt]\s+[Ii][Nn]\s*\(\s*[Ss][Ee][Ll][Ee][Cc][Tt] => No hire at all? The list behind NOT IN holds a NULL again. See 4.3, Only on one side.
coach: ^(?![\s\S]*pieces\s*(=|-|[Ii][Ss]))[\s\S]*<=?\s*1\d => Two weeks is a wide window, so many hires fit. One day is the limit, and the pieces must be the same.
coach: [Ww][Hh][Ee][Rr][Ee]\s+d\.ref\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll] => A hire always has its ref. The gap is in the store, so ask for s.ref.
coach: \bout\s*-\s*(\w+\.)?day\b|\bday\s*-\s*(\w+\.)?out\b => The days are texts, and a minus between texts takes only the year in front. julianday makes a number of the whole day.
coach: ^(?![\s\S]*pieces\s*(=|-|[Ii][Ss])) => H111 was due out on the very day of scan 514. But it was booked with 2 pieces, and 4 left. Compare the pieces too.
coach: ^(?![\s\S]*([Jj]ulianday|JULIANDAY|[Dd][Aa][Tt][Ee]\s*\(|\bout\s*(=|[Bb][Ee][Tt][Ww][Ee][Ee][Nn])|\bday\s*(=|[Bb][Ee][Tt][Ww][Ee][Ee][Nn]))) => H118 has 6 pieces like scan 509, and it was booked ten days before. Compare the days as well.
coach: <=?\s*1\d => H118 has 6 pieces like scan 509, but it was booked ten days before. The limit is one day.
coach: \bout\s*=\s*(\w+\.)?day\b|\bday\s*=\s*(\w+\.)?out\b|<\s*1\b|<=\s*0 => Scan 514 finds nobody. Its hire was booked for the day before, and one day apart is allowed.
coach: <=\s*[2-9]|<\s*[3-9] => H117 has 4 pieces like scan 514, but it was booked for two days later. The limit is one day.
coach: ^(?![\s\S]*([Aa][Bb][Ss]|[Bb][Ee][Tt][Ww][Ee][Ee][Nn]|>=))[\s\S]*<=\s*1\b => Too far on one side gives a number below zero, and that is less than 1 as well. Use abs to drop the minus.
coach: ^(?![\s\S]*\bs\.ref\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]) => Scan 513 has a ref already, H119. Only trips without a ref are still looking.
coach: d\.ref\s*(<>|!=|[Ii][Ss]\s+[Nn][Oo][Tt]|[Nn][Oo][Tt]\s+[Ii][Nn]\s*\()\s*' => H134 has its trip as well, scan 515. Do not name the hires: let the query ask the store which ones have a trip.
coach: ^(?![\s\S]*([Nn][Oo][Tt]\s+[Ee][Xx][Ii][Ss][Tt][Ss]|[Nn][Oo][Tt]\s+[Ii][Nn]|[Ll][Ee][Ff][Tt]|[Ee][Xx][Cc][Ee][Pp][Tt])) => H119 fits scan 509 by day and pieces, but its trip is known: scan 513. Leave out the hires that have a trip.
coach: [Ee][Xx][Ii][Ss][Tt][Ss]\s*\([^)]*(=\s*s\.ref\s*\)|x\.ref\s*=\s*s\.ref|s\.ref\s*=\s*x\.ref) => H119 fits scan 509 by day and pieces, but its trip is known: scan 513. Leave out the hires that have a trip.
coach: [Ss][Ee][Ll][Ee][Cc][Tt]\s+\*\s+[Ff][Rr][Oo][Mm]\s+store => The task asks for two columns only: scan and ref.
miss: Four limits: no ref on the trip, no trip for the hire, the same pieces, at most one day.
hint: Whether a hire has a trip is a question for NOT EXISTS, with a second name for store.
```

You can now match two records without a common number, within limits that you wrote down.

### In Snowflake

There is no `julianday`. `DATEDIFF(day, a, b)` gives the days from a to b, so b minus a. It counts calendar days, whatever the clock says.

```checkpoint
choose: Why does the strictest pass go first?
  (x) Its matches are the surest, and they leave fewer rivals | Yes. The next pass has less to choose from.
  ( ) It is the fastest | Perhaps, but that is not the point.
choose: A wider window finds more matches. Is that better?
  ( ) Yes, fewer records are left over | And how many of the new ones are true?
  (x) Not always, more of them are wrong | Yes. A match that is wrong is worse than a gap.
choose: Who takes part in the second pass?
  ( ) All hires and all trips | Then a hire could get a second van.
  (x) Only what has no partner yet, on both sides | Yes. The others are done.
```

## Two trips, two hires, four pairs {#match.pairs}

Scan 509 was lucky, because only one hire fitted. Now take two hires and two trips, all with 5 pieces and at most a day apart. The days are plain numbers here, in two tiny tables.

```sql body id=four-pairs
WITH hires(ref, day, n) AS (
  VALUES ('H1', 1, 5),
    ('H2', 2, 5)),
trips(scan, day, n) AS (
  VALUES (1, 1, 5), (2, 2, 5))
SELECT h.ref, t.scan
FROM hires h
JOIN trips t ON t.n = h.n
  AND abs(t.day - h.day) <= 1;
```

```output
ref | scan
----+-----
H1  | 1
H1  | 2
H2  | 1
H2  | 2
```

Two and two make four rows. But one trip cannot serve two hires. In this pass we want [[one-to-one|one to one]]: a trip belongs to one hire, and a hire gets one trip. There are two ways to do that.

```widget scene id=two-stories
title: Two stories, and both fit
step: Each hire fits both trips.
  table hires ref day n
    H1 1 5
    H2 2 5
  table trips scan day n
    1 1 5
    2 2 5
step: Perhaps each left on its own day.
  table story ref scan
    H1 1 new
    H2 2 new
step: Or H2 left a day early, and H1 a day late.
  table story ref scan
    H1 2 new
    H2 1 new
step: The limits allow both. The data cannot choose.
  tile "H1 with 1, H2 with 2"
  tile "H1 with 2, H2 with 1"
```

The first story looks nicer. But looking nice is no evidence, and the van is often late. Such a match is [[ambiguous-match|ambiguous]]: more than one answer fits.

A program could take the first pair, and the report would look tidy. Nobody would ever notice if it was wrong. So let the program stop here, write down all four pairs, and ask. Lorcan drove the van, and he may remember.

### Sure on both sides

How do you find the pairs that need no question? Count the partners, once for each side. `COUNT(*) OVER (PARTITION BY t.scan)` writes beside each pair how many hires fit its trip. For the hires, you need a count of the same kind. A pair is sure if both numbers are 1.

One side alone is not enough. A trip may have a single hire that fits, while that hire has two trips to choose from. Then you would give the same hire away twice.

Sure means that nothing else fits your limits. It does not mean proved. And a trip that no hire fits is not lost: it keeps its question, and goes into the report.

```widget cell id=ask-a-person
lang: sql
title: Take it, or ask?
task: The program may take a pair that is sure on both sides: one hire fits the trip, and one trip fits the hire. This version looks at one side only. Mend it. Show scan and ref.
code:
  WITH hires(ref, day, n) AS (
    VALUES ('H1', 1, 5),
      ('H2', 9, 3), ('H3', 20, 7),
      ('H4', 21, 7), ('H5', 40, 6),
      ('H6', 41, 6), ('H7', 50, 2),
      ('H8', 60, 4)),
  trips(scan, day, n) AS (
    VALUES (1, 1, 5), (2, 9, 3),
      (3, 10, 3), (4, 20, 7),
      (5, 30, 8), (6, 40, 6),
      (7, 41, 6), (8, 50, 2),
      (9, 60, 4), (10, 61, 4)),
  fits AS (
    SELECT t.scan, h.ref,
      COUNT(*) OVER (PARTITION BY
        t.scan) AS hires
    FROM trips t
    JOIN hires h ON h.n = t.n
      AND abs(h.day - t.day) <= 1)
  SELECT scan, ref
  FROM fits
  WHERE hires = 1;
key:
  WITH hires(ref, day, n) AS (
    VALUES ('H1', 1, 5),
      ('H2', 9, 3), ('H3', 20, 7),
      ('H4', 21, 7), ('H5', 40, 6),
      ('H6', 41, 6), ('H7', 50, 2),
      ('H8', 60, 4)),
  trips(scan, day, n) AS (
    VALUES (1, 1, 5), (2, 9, 3),
      (3, 10, 3), (4, 20, 7),
      (5, 30, 8), (6, 40, 6),
      (7, 41, 6), (8, 50, 2),
      (9, 60, 4), (10, 61, 4)),
  fits AS (
    SELECT t.scan, h.ref,
      COUNT(*) OVER (PARTITION BY
        t.scan) AS hires,
      COUNT(*) OVER (PARTITION BY
        h.ref) AS trips
    FROM trips t
    JOIN hires h ON h.n = t.n
      AND abs(h.day - t.day) <= 1)
  SELECT scan, ref
  FROM fits
  WHERE hires = 1 AND trips = 1;
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1;
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1;
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE trips = 1;
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 OR trips = 1;
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = trips;
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY t.scan) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 AND trips = 1;
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan, h.ref) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1;
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, ROW_NUMBER() OVER (PARTITION BY t.scan ORDER BY h.ref) AS hires, ROW_NUMBER() OVER (PARTITION BY h.ref ORDER BY t.scan) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 AND trips = 1;
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT ref, scan FROM fits WHERE hires = 1 AND trips = 1;
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY h.ref) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1;
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 AND trips = 1;
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY h.ref) AS hires, COUNT(*) OVER (PARTITION BY h.ref) AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 AND trips = 1;
reject: WITH hires(ref, day, n) AS ( VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS ( VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS ( SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires, COUNT(*) OVER () AS trips FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 AND trips = 1;
reject: SELECT 1, 'H1';
reject: SELECT 1, 'H1' UNION ALL SELECT 8, 'H7';
reject: WITH hires(ref, day, n) AS (VALUES ('H1', 1, 5), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2)), trips(scan, day, n) AS (VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS (SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1;
reject: WITH hires(ref, day, n) AS (VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS (VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS (SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 LIMIT 1;
reject: WITH hires(ref, day, n) AS (VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS (VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS (SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 AND ref = 'H1';
reject: WITH hires(ref, day, n) AS (VALUES ('H1', 1, 5), ('H2', 9, 3), ('H3', 20, 7), ('H4', 21, 7), ('H5', 40, 6), ('H6', 41, 6), ('H7', 50, 2), ('H8', 60, 4)), trips(scan, day, n) AS (VALUES (1, 1, 5), (2, 9, 3), (3, 10, 3), (4, 20, 7), (5, 30, 8), (6, 40, 6), (7, 41, 6), (8, 50, 2), (9, 60, 4), (10, 61, 4)), fits AS (SELECT t.scan, h.ref, COUNT(*) OVER (PARTITION BY t.scan) AS hires FROM trips t JOIN hires h ON h.n = t.n AND abs(h.day - t.day) <= 1) SELECT scan, ref FROM fits WHERE hires = 1 AND ref <> 'H2';
needs: The pairs are right. Now let the query find them among all hires and trips: put both lists back as they were.
  ('H1', 1, 5),
    ('H2', 9, 3), ('H3', 20, 7),
    ('H4', 21, 7), ('H5', 40, 6),
    ('H6', 41, 6), ('H7', 50, 2),
    ('H8', 60, 4)),
  trips(scan, day, n) AS (
    VALUES (1, 1, 5), (2, 9, 3),
    (3, 10, 3), (4, 20, 7),
    (5, 30, 8), (6, 40, 6),
    (7, 41, 6), (8, 50, 2),
    (9, 60, 4), (10, 61, 4))
expect:
  1 | H1
  8 | H7
coach: ^(?![\s\S]*[Hh][Ii][Rr][Ee][Ss]\s*\() => There is more than one sure pair. Let the query find them, among all hires and trips.
coach: \b[Ll][Ii][Mm][Ii][Tt]\b|\b(ref|scan)\s*(=|<>|!=|[Nn][Oo][Tt]\s+[Ii][Nn]\s*\(|[Ii][Nn]\s*\()\s*['\d] => Do not pick the pairs by hand: one is forgotten, or one is too many. Count for the trip and for the hire, and let both numbers decide.
coach: [Rr][Oo][Ww]_[Nn][Uu][Mm][Bb][Ee][Rr]|[Rr][Aa][Nn][Kk]\s*\( => A number 1 is only the first of several. Count the partners, do not number them.
coach: [Pp][Aa][Rr][Tt][Ii][Tt][Ii][Oo][Nn]\s+[Bb][Yy]\s+(\w+\.)?\w+\s*,\s*(\w+\.)?\w+ => With both columns, every pair is counted alone, so you always get a 1. Make two counts, one for each side.
coach: [Oo][Vv][Ee][Rr]\s*\(\s*\) => An empty OVER counts all pairs together. PARTITION BY says what to count for.
coach: ^(?![\s\S]*[Pp][Aa][Rr][Tt][Ii][Tt][Ii][Oo][Nn][\s\S]*[Pp][Aa][Rr][Tt][Ii][Tt][Ii][Oo][Nn])[\s\S]*[Pp][Aa][Rr][Tt][Ii][Tt][Ii][Oo][Nn]\s+[Bb][Yy]\s+(h\.)?ref => Now you count only the trips for each hire. But trip 4 has two hires to choose from. Keep the first count, and add this one.
coach: ^(?![\s\S]*[Pp][Aa][Rr][Tt][Ii][Tt][Ii][Oo][Nn][\s\S]*[Pp][Aa][Rr][Tt][Ii][Tt][Ii][Oo][Nn])[\s\S]*\btrips\s*= => There is no count called trips yet. Make it in the step fits, beside the first one.
coach: ^(?![\s\S]*[Pp][Aa][Rr][Tt][Ii][Tt][Ii][Oo][Nn]\s+[Bb][Yy]\s+(t\.)?scan)[\s\S]*[Pp][Aa][Rr][Tt][Ii][Tt][Ii][Oo][Nn][\s\S]*[Pp][Aa][Rr][Tt][Ii][Tt][Ii][Oo][Nn] => Both counts look at the hire now. One of them has to look at the trip.
coach: =\s*1\s+[Oo][Rr]\s => One sure side is not enough. Both conditions must hold.
coach: [Ww][Hh][Ee][Rr][Ee]\s+hires\s*=\s*[a-z] => Two and two are equal as well, and nobody is sure there. Both numbers must be 1.
coach: ^(?![\s\S]*[Pp][Aa][Rr][Tt][Ii][Tt][Ii][Oo][Nn]\s+[Bb][Yy]\s+(h\.)?ref)[\s\S]*[Pp][Aa][Rr][Tt][Ii][Tt][Ii][Oo][Nn][\s\S]*[Pp][Aa][Rr][Tt][Ii][Tt][Ii][Oo][Nn] => Both counts look at the trip now. One of them has to look at the hire.
coach: ^(?![\s\S]*[Pp][Aa][Rr][Tt][Ii][Tt][Ii][Oo][Nn]\s+[Bb][Yy]\s+(h\.)?ref) => H2 has been given away twice, to the trips 2 and 3. Count the trips for each hire too.
coach: [Ff][Rr][Oo][Mm]\s+fits\s+[Ww][Hh][Ee][Rr][Ee]\s+hires\s*=\s*1\s*;?\s*$ => The second count is there, but nobody asks for it. H2 still has two trips.
coach: [Ff][Rr][Oo][Mm]\s+fits\s+[Ww][Hh][Ee][Rr][Ee]\s+\w+\s*=\s*1\s*;?\s*$ => Trip 4 stands beside two hires now. Both sides must be sure.
miss: Two counts, one for the trip and one for the hire. Then show scan and ref where both are 1.
hint: Copy the first count, and let the copy look at the other side.
```

You can now tell a sure match from one that needs a person.

```checkpoint
choose: Two hires fit one trip equally well. What does the program do?
  ( ) It takes the first one | Then nobody will know that there was a choice.
  (x) It writes both down, and a person decides | Yes. An open question is honest.
choose: No hire fits a trip. What now?
  (x) That is an answer too, so report it | Yes, with its reason.
  ( ) Make the window wider until one fits | Then you find a partner for anything.
choose: One hire fits a trip, but two trips fit that hire. Is the pair sure?
  ( ) Yes, the trip has no other choice | The other trip has none either.
  (x) No, both sides must have one partner | Yes. Otherwise one trip goes empty.
```

## One reason each {#match.reasons}

So who is right, the Desk or the Store? Every hire and every trip gets a [[reason-code|reason]]: a short text from a fixed list. One each, never two, and never none. The list has no reason called "other", because in time everything would end up there.

The query for it is long, and it has three parts:

- `trips` brings the store down to one row for each ref, so nothing can multiply. Scan 509 takes its ref from `found`, or else its name would be `scan 509`. `GLOB` <<sec:data:clean.numbers|looks for such a name>>.
- `booked` puts `desk` and `aside` into one list. The hires from `aside` get NULL as their day.
- Then [[full-join|FULL JOIN]] keeps all rows of both sides, and the `CASE` finds the reason.

`GROUP BY 1` and `ORDER BY 1` mean the first column.

```sql body id=one-reason-each
WITH trips AS (
  SELECT COALESCE(s.ref, f.ref,
      'scan ' || s.scan) AS ref,
    COUNT(*) AS n,
    MIN(s.day) AS day,
    SUM(s.pieces) AS pieces
  FROM store s
  LEFT JOIN found f
    ON f.scan = s.scan
  GROUP BY 1),
booked AS (
  SELECT ref, out, pieces, cents
  FROM desk
  UNION ALL
  SELECT ref, NULL, NULL, cents
  FROM aside)
SELECT
  COALESCE(b.ref, t.ref) AS ref,
  b.ref IS NOT NULL AS hires,
  COALESCE(t.n, 0) AS trips,
  b.cents,
  CASE
    WHEN t.ref GLOB 'scan *'
      THEN 'no ref'
    WHEN b.ref IS NULL
      THEN 'never booked'
    WHEN b.out IS NULL
      THEN 'put aside'
    WHEN t.ref IS NULL
      AND b.out > '2026-03-30'
      THEN 'look next month'
    WHEN t.ref IS NULL
      THEN 'never left'
    WHEN b.pieces <> t.pieces
      THEN 'pieces differ'
    WHEN abs(julianday(b.out)
      - julianday(t.day)) > 1
      THEN 'day differs'
    ELSE 'match'
  END AS reason
FROM booked b
FULL JOIN trips t
  ON t.ref = b.ref
ORDER BY 1;
```

```output
ref  | hires | trips | cents  | reason
-----+-------+-------+--------+----------------
H101 | 1     | 1     | 6400   | match
H102 | 1     | 1     | 3000   | match
H103 | 1     | 1     | 124000 | match
H104 | 1     | 1     | 4500   | match
H105 | 1     | 2     | 8250   | match
H106 | 1     | 1     | 2500   | pieces differ
H107 | 1     | 1     | 4800   | day differs
H108 | 1     | 1     | NULL   | match
H109 | 1     | 1     | 2000   | put aside
H110 | 1     | 1     | 2000   | put aside
H111 | 1     | 0     | 3600   | never left
H112 | 1     | 0     | 5400   | look next month
H150 | 0     | 1     | NULL   | never booked
```

Scroll down in the answer to see H112 and H150. On a phone, swipe it to the left to read the reasons.

```widget anatomy id=first-yes
lang: sql
title: The first yes wins
code:
  CASE
    WHEN b.ref IS NULL
      THEN 'never booked'
    WHEN b.out IS NULL
      THEN 'put aside'
    ELSE 'match'
  END
because: fragment
piece: CASE | start | The questions go from top to bottom.
piece: WHEN b.ref IS NULL | first question | Is there no hire for this trip?
piece: THEN 'never booked' | its answer | After a yes, nobody asks the rest.
piece: WHEN b.out IS NULL | second question | Asked only after a no.
piece: THEN 'put aside' | its answer | The hires from aside have no day here.
piece: ELSE 'match' | all others | No question said yes.
piece: END | end | It closes the list.
```

### The order is a decision

H150 has no booking, so all its columns from the desk are NULL. If you asked for `put aside` first, H150 would get that reason, for that test looks for a NULL too. So ask first what makes the other questions useless. A hire may also have two faults, such as other pieces and another day. Then the order decides which one you hear about. So write down why you chose yours.

### What it does not see

`ELSE` also takes a row whose question got no answer, because a value was NULL. Here `put aside` has caught those. Elsewhere, ask for the gap first. And `MIN(s.day)` keeps the first day only. If a second trip comes a week late, this query does not notice.

### The end of the month

H112 was due out on 31 March, and it has no trip. But we allow one day, and the day after stands in April's file. That border is called a [[cut-off|cut-off]]. `look next month` names a place to look. It is not an answer yet.

```widget cell id=order-of-reasons
lang: sql
title: Did H112 never leave?
task: Two late hires come in first, one of them with a trip. This version says that H112 never left. Mend the CASE: a hire without a trip that goes out after 30 March is look next month.
code:
  INSERT INTO desk VALUES
    ('H117', '0012', '2026-03-31',
     NULL, 1, 2500),
    ('H118', '0058', '2026-03-30',
     NULL, 2, 3000);
  INSERT INTO store VALUES
    (513, 'H117', '2026-03-31', 1);
  SELECT d.ref,
    CASE
      WHEN s.ref IS NULL
        THEN 'never left'
      WHEN d.out > '2026-03-30'
        THEN 'look next month'
      ELSE 'has a trip'
    END AS reason
  FROM desk d
  LEFT JOIN store s
    ON s.ref = d.ref
  WHERE d.ref IN ('H107', 'H111',
    'H112', 'H117', 'H118');
key:
  INSERT INTO desk VALUES
    ('H117', '0012', '2026-03-31',
     NULL, 1, 2500),
    ('H118', '0058', '2026-03-30',
     NULL, 2, 3000);
  INSERT INTO store VALUES
    (513, 'H117', '2026-03-31', 1);
  SELECT d.ref,
    CASE
      WHEN s.ref IS NULL
        AND d.out > '2026-03-30'
        THEN 'look next month'
      WHEN s.ref IS NULL
        THEN 'never left'
      ELSE 'has a trip'
    END AS reason
  FROM desk d
  LEFT JOIN store s
    ON s.ref = d.ref
  WHERE d.ref IN ('H107', 'H111',
    'H112', 'H117', 'H118');
accept: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL AND d.out = '2026-03-31' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
accept: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NOT NULL THEN 'has a trip' WHEN d.out > '2026-03-30' THEN 'look next month' ELSE 'never left' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL THEN 'never left' WHEN d.out > '2026-03-30' THEN 'look next month' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL THEN 'never left' WHEN s.ref IS NULL AND d.out > '2026-03-30' THEN 'look next month' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN d.out > '2026-03-30' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL THEN 'look next month' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL AND d.out > '2026-03-15' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL AND d.out >= '2026-03-30' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL AND d.out > '2026-03-31' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref = NULL AND d.out > '2026-03-30' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL AND d.out > 2026-03-30 THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL AND d.out > '2026-03-30' THEN 'look next month' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL AND d.out > '2026-03-30' THEN 'Look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN s.ref IS NULL OR d.out > '2026-03-30' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
reject: SELECT 'H107', 'has a trip' UNION ALL SELECT 'H111', 'never left' UNION ALL SELECT 'H112', 'look next month' UNION ALL SELECT 'H117', 'has a trip' UNION ALL SELECT 'H118', 'never left';
reject: INSERT INTO desk VALUES ('H117', '0012', '2026-03-31', NULL, 1, 2500), ('H118', '0058', '2026-03-30', NULL, 2, 3000); INSERT INTO store VALUES (513, 'H117', '2026-03-31', 1); SELECT d.ref, CASE WHEN d.ref = 'H112' THEN 'look next month' WHEN s.ref IS NULL THEN 'never left' ELSE 'has a trip' END AS reason FROM desk d LEFT JOIN store s ON s.ref = d.ref WHERE d.ref IN ('H107', 'H111', 'H112', 'H117', 'H118');
needs: The reasons are right. Now let the CASE find them by the day in the column out.
  out
expect:
  H107 | has a trip
  H111 | never left
  H112 | look next month
  H117 | has a trip
  H118 | never left
coach: [=>]\s*[Nn][Uu][Ll][Ll] => Nothing is ever equal to NULL. Ask with IS.
coach: [<>=]\s*2026\s*- => A day needs its quote marks. Without them, it is a number: 2026 minus 3 minus 30.
coach: ^(?![\s\S]*'look next month') => The reason must be written letter for letter, all in small letters: look next month.
coach: [Ww][Hh][Ee][Nn]\s+(s\.)?(ref|scan)\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]\s+[Tt][Hh][Ee][Nn]\s+'look => H111 was due on 26 March. It cannot hide behind the end of the month.
coach: ^(?![\s\S]*'never left')|^(?![\s\S]*'has a trip') => There are three answers: look next month, never left, has a trip. Each needs its place in the CASE, written letter for letter.
coach: [Nn][Uu][Ll][Ll]\s+[Tt][Hh][Ee][Nn]\s+'never left'[\s\S]*look next month => CASE stops at the first test that fits, and for H112 that is never left. The test with two conditions has to come first.
coach: ^(?![\s\S]*[Nn][Oo][Tt]\s+[Nn][Uu][Ll][Ll])[\s\S]*[Ww][Hh][Ee][Nn]\s+(d\.)?out\s*[<>=]+\s*'[\d-]+'\s+[Tt][Hh][Ee][Nn]\s+'look => H117 left on the 31st, and its scan is here. Only a hire without a trip has to be looked for.
coach: >\s*'2026-03-31' => H112 was due on the 31st, and that is not after the 31st. The task says: after the 30th.
coach: (>=\s*'2026-03-(29|30)'|>\s*'2026-03-2[6-9]'|>=\s*'2026-03-2[78]') => H118 was due on the 30th. A day late is the 31st, and that is still in March's file.
coach: >=?\s*'2026-03-[012] => H111 was due on 26 March. It cannot hide behind the end of the month.
miss: Two things must hold for look next month: no trip, and a day after 30 March.
hint: A test may ask two things, with AND between.
```

April's file has arrived, so go and look. The answer of the long query is stored in the table `explained`, one row for each ref, with its reason.

```widget cell id=close-april
lang: sql
title: Look next month
task: April's scans are in store_april, and a late one comes in first. Find the trips of all hires with the reason look next month. Show ref, day and pieces.
code:
  INSERT INTO store_april VALUES
    (524, 'H107', '2026-04-02', 1);
  SELECT ref, reason
  FROM explained
  WHERE reason =
    'look next month';
key:
  INSERT INTO store_april VALUES
    (524, 'H107', '2026-04-02', 1);
  SELECT e.ref, a.day, a.pieces
  FROM explained e
  JOIN store_april a
    ON a.ref = e.ref
  WHERE e.reason =
    'look next month';
accept: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT ref, day, pieces FROM store_april WHERE ref IN (SELECT ref FROM explained WHERE reason = 'look next month');
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT ref, day, pieces FROM store_april;
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT e.ref, a.day, a.pieces FROM explained e JOIN store_april a ON a.ref = e.ref ;
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT e.ref, a.day, a.pieces FROM explained e JOIN store_april a ON a.ref = e.ref WHERE e.reason = 'never left';
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT e.ref, a.day, a.pieces FROM explained e JOIN store a ON a.ref = e.ref WHERE e.reason = 'look next month';
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT e.ref, a.day FROM explained e JOIN store_april a ON a.ref = e.ref WHERE e.reason = 'look next month';
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT e.ref, a.day, a.pieces FROM explained e JOIN store_april a ON a.ref = e.ref WHERE e.reason = 'Look next month';
reject: INSERT INTO store_april VALUES (524, 'H107', '2026-04-02', 1); SELECT ref, day, pieces FROM store_april WHERE ref = 'H112';
reject: SELECT e.ref, a.day, a.pieces FROM explained e JOIN store_april a ON a.ref = e.ref WHERE e.reason <> 'match';
needs: The trip is right. Now let the query find its hire by the reason in explained.
  reason
needs: The trip is right. But the late scan has to come in as it was: it is there to test your query.
  (524, 'H107',
expect:
  H112 | 2026-04-01 | 3
coach: reason\s*(=|[Ii][Nn]\s*\()\s*'(?!look next month'|never left') => Take the reason look next month, and write it letter for letter, all in small letters.
coach: ^(?![\s\S]*look next month)[\s\S]*'never left' => H111 never left, and April's file does not know it either. So it stays open. Ask for the other reason.
coach: ([Jj][Oo][Ii][Nn]|[Ff][Rr][Oo][Mm])\s+store\b => store holds March, and H112 is not in it. April's file is store_april.
coach: ^(?![\s\S]*explained) => April has scans of other hires, too. Take only the hires that March still looks for.
coach: ^(?=[\s\S]*([Jj][Oo][Ii][Nn]|[Ii][Nn]\s*\())(?![\s\S]*(look next month|[Ll][Ii][Kk][Ee])) => H107 has its trip in March, and this one is a second. Take only the hires whose reason is look next month.
miss: The ref stands in both tables, so join on it. Then show ref, day and pieces.
hint: The reason stands in one table, the trip in the other.
```

H112 left on 1 April with all its 3 pieces. In the report for March its reason stays, because it was true then.

You can now give every record one reason, and say why you ask in this order.

```checkpoint
choose: Why is "never booked" asked before "put aside"?
  (x) Without a booking, the other test sees only NULL | Yes. And then it says yes.
  ( ) It is the worst mistake | It is no mistake yet, only a question.
choose: H112 has no trip in March. A mistake, or the border of the month?
  ( ) A mistake | Has anybody looked in April's file?
  (x) The border, until April's file has been searched | Yes. After that you know more.
```

## It adds up {#match.report}

Did anything fall out on the way? Count twice, by two different roads. The table `explained` holds a row for each ref. Its columns `hires` and `trips` say how many of each the row stands for.

```sql body id=both-sides
SELECT SUM(hires) AS hires,
  SUM(trips) AS trips,
  SUM(cents) AS cents
FROM explained
UNION ALL
SELECT
  (SELECT COUNT(*) FROM desk) +
  (SELECT COUNT(*) FROM aside),
  (SELECT COUNT(*) FROM store),
  (SELECT SUM(cents) FROM desk) +
  (SELECT SUM(cents) FROM aside);
```

```output
hires | trips | cents
------+-------+-------
12    | 12    | 166450
12    | 12    | 166450
```

The first line adds up the explanations. The second one asks the tables themselves, with <<sec:sql:exp.subqueries|queries in brackets>>. Both say 12 hires, 12 trips and 1664.50 florins. If the lines differ, something is wrong: a record was lost, one was counted twice, or a number was changed. Look for it before you go on.

If they agree, that is a good sign and no proof. One record lost and one counted twice can cancel each other. So also ask which refs are missing in `explained`, and which stand there twice.

```widget scene id=two-short
title: Who forgot two hires?
step: 12 hires were booked, and each of them needs a reason.
  meter explained 0/12
step: Somebody joins the desk alone. The report looks fine, and there was no error.
  meter explained 10/12
step: Only the count tells: two hires have no reason. They wait in aside.
  meter explained 10/12
  tile "H109" new
  tile "H110" new
step: With desk and aside in one list, nobody is missing.
  meter explained 12/12
```

### Money beside each reason

Reasons say what to do. Money says what to do first.

The money of the hires in `aside` stays in the report. Without it, the month would look better than it was. And a fee that nobody knows is not 0. `SUM` steps over it without a word, so give it a column of its own. In SQLite, the test `hires = 1 AND cents IS NULL` is 1 or 0, and `SUM` can count that.

```widget cell id=by-reason
lang: sql
title: The report for Winnie
task: Make the report from the table explained. Show one line for each reason, with its hires, its trips and its cents, and then the number of its hires whose fee is not known. The most cents come first.
code:
  SELECT reason, COUNT(*)
  FROM explained
  GROUP BY reason;
key:
  SELECT reason, SUM(hires),
    SUM(trips),
    SUM(cents) AS cents,
    SUM(hires = 1
      AND cents IS NULL) AS open
  FROM explained
  GROUP BY reason
  ORDER BY cents DESC;
accept: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires) - COUNT(cents) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
accept: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(CASE WHEN hires = 1 AND cents IS NULL THEN 1 ELSE 0 END) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, COUNT(*), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, COUNT(hires), COUNT(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, SUM(hires), SUM(trips), COALESCE(SUM(cents), 0) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(cents IS NULL) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents = NULL) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents FROM explained GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, COUNT(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents), SUM(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained ORDER BY cents DESC;
reject: SELECT reason, hires, trips, cents FROM explained GROUP BY reason;
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason ;
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason ORDER BY cents;
reject: SELECT reason, SUM(trips), SUM(hires), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(cents IS NULL) AS open FROM explained WHERE hires = 1 GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained WHERE hires = 1 GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, COUNT(*) AS open FROM explained WHERE cents IS NULL GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents IS NULL) AS open FROM explained GROUP BY reason HAVING SUM(hires) > 0 ORDER BY cents DESC;
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, COUNT(*) - COUNT(cents) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, SUM(hires = 1 AND cents = 0) AS open FROM explained GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, SUM(hire), SUM(trips), SUM(cents) AS cents FROM explained GROUP BY reason ORDER BY cents DESC;
reject: SELECT reason, SUM(hires), SUM(trips), SUM(cents) AS cents, FROM explained GROUP BY reason ORDER BY cents DESC;
reject: SELECT 'match', 6, 7, 146150, 1 UNION ALL SELECT 'look next month', 1, 0, 5400, 0 UNION ALL SELECT 'day differs', 1, 1, 4800, 0 UNION ALL SELECT 'put aside', 2, 2, 4000, 0 UNION ALL SELECT 'never left', 1, 0, 3600, 0 UNION ALL SELECT 'pieces differ', 1, 1, 2500, 0 UNION ALL SELECT 'never booked', 0, 1, NULL, 0;
needs: The report is right. Now let the query make it from explained.
  explained
expect:
  match | 6 | 7 | 146150 | 1
  look next month | 1 | 0 | 5400 | 0
  day differs | 1 | 1 | 4800 | 0
  put aside | 2 | 2 | 4000 | 0
  never left | 1 | 0 | 3600 | 0
  pieces differ | 1 | 1 | 2500 | 0
  never booked | 0 | 1 | NULL | 0
coach: [=>]\s*[Nn][Uu][Ll][Ll] => Nothing is ever equal to NULL. Ask with IS.
coach: \(\s*(hire|trip|cent|fees?)\s*\) => The columns are called reason, hires, trips and cents.
syntax: ,\s*[Ff][Rr][Oo][Mm] => There is a comma too many in front of FROM.
coach: explained\s+[Ww][Hh][Ee][Rr][Ee]\s+hires => WHERE drops the line never booked, and its trip is lost. Put the test hires = 1 inside SUM instead.
coach: explained\s+[Ww][Hh][Ee][Rr][Ee] => WHERE drops rows before anything is added up. But every row belongs in this report.
coach: [Hh][Aa][Vv][Ii][Nn][Gg] => HAVING drops whole lines. But every reason belongs in this report, never booked too.
coach: cents\s*=\s*0 => A fee of 0 means free. A fee that nobody knows is NULL, so ask with IS NULL.
coach: ^\s*[Ss][Ee][Ll][Ee][Cc][Tt]\s+reason\s*,\s*[Cc][Oo][Uu][Nn][Tt]\s*\(\s*(\*|\w*reason|\w*ref)\s*\) => Under never booked stands a trip and no hire, and COUNT(*) counts it all the same. Add up the column hires.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*(hires|trips)\s*\) => COUNT counts every row, also one with a 0 in it. Add the numbers up.
coach: [Cc][Oo][Aa][Ll][Ee][Ss][Cc][Ee]|[Ii][Ff][Nn][Uu][Ll][Ll]|[Tt][Oo][Tt][Aa][Ll]\s*\( => H150 was never booked, so nobody knows its fee. 0 says that it is free. Leave the NULL.
coach: ^(?![\s\S]*[Ss][Uu][Mm]) => Under match there are 6 hires, and you see one of them. Add the numbers up with SUM.
coach: ^(?![\s\S]*[Gg][Rr][Oo][Uu][Pp]) => Without GROUP BY, everything lands in one line. You want a line for each reason.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*\*\s*\)\s*-\s*[Cc][Oo][Uu][Nn][Tt]\s*\(\s*cents => COUNT(*) also counts H150, a trip without a hire and so without a fee. Start from the number of hires.
coach: ([Ss][Uu][Mm]\s*\(\s*|[Ww][Hh][Ee][Rr][Ee]\s+|[Ww][Hh][Ee][Nn]\s+)cents\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]\s*(\)|[Tt][Hh][Ee][Nn]) => H150 is a trip and no hire, so it has no fee to look for. Ask for hires = 1 in the same test.
coach: [Cc][Oo][Uu][Nn][Tt]\s*\(\s*(hires|cents)\s*(=|[Ii][Ss]) => That test gives a 1 or a 0, and COUNT counts both. SUM adds up the ones.
coach: ^(?![\s\S]*(cents\s+[Ii][Ss]\s|[Cc][Oo][Uu][Nn][Tt]\s*\(\s*cents)) => Not all columns are there yet. The last one is the number of hires whose fee nobody knows.
coach: ^(?![\s\S]*[Aa][Ss]\s+cents)[\s\S]*[Oo][Rr][Dd][Ee][Rr]\s+[Bb][Yy]\s+cents => Here ORDER BY cents looks at the fee of one single row. Give the sum a name: AS cents.
coach: ^(?![\s\S]*[Oo][Rr][Dd][Ee][Rr]\s+[Bb][Yy][\s\S]*[Dd][Ee][Ss][Cc]) => Sort by the cents, and turn the order round, so that the most come first.
miss: Five columns, in this order: reason, hires, trips, cents, and the hires without a known fee.
hint: The columns hires and trips hold numbers already. For each reason, add them up.
```

So who is right? Mostly both. 6 of 12 hires match, with 1461.50 florins and one fee that nobody knows. Another 203.00 florins need a look. Winnie nods, and prints it twice. Fermata, their goat, is fond of reports.

You can now check that your report adds up, and say how much money hangs on each reason.

### In Snowflake

If you sort downwards, NULL comes first there, unless somebody has changed the setting `DEFAULT_NULL_ORDERING`. Here it comes last. Write `ORDER BY cents DESC NULLS LAST`, and both do the same.

```checkpoint
choose: Your reasons add up to 11 hires, and 12 were booked. What now?
  (x) One hire fell out, so look for it | Yes. It may be the one that matters.
  ( ) One of 12 is close enough | Tomorrow it is another one, and nobody knows which.
choose: Both sides say 1664.50 florins. Does that prove that each hire has the right reason?
  ( ) Yes, the totals agree | A wrong reason does not change the total.
  (x) No, the sum cannot see that | Yes. Two errors can even cancel each other, as 5.7 will show.
```

## The book and the movers {#match.workshop}

Old Mr Ludlam has rented out pianos all his life, and now the Wimpernels take over. His book is clean by now. `ludlam` holds 6 rentals, with `no`, `piano`, `customer`, `start` (the first day) and `cents`. 2 more wait in `ludlam_aside`, without a start. The movers, who carried the pianos, have sent a list of their own:

```sql body id=the-movers
SELECT job, no, day, piano
FROM movers;
```

```output
job | no   | day        | piano
----+------+------------+------
J1  | 7    | 2026-03-02 | P01
J2  | 8    | 2026-03-04 | P02
J3  | 8    | 2026-03-27 | P02
J4  | 9    | 2026-03-17 | P03
J5  | 11   | 2026-03-23 | P07
J6  | NULL | 2026-03-30 | P02
J7  | 21   | 2026-03-26 | P05
J8  | 19   | 2026-03-28 | P09
```

One row is one job. `no` is the number of the rental, as the movers wrote it down.

### Is the number a key?

You will join on `no`, so test it first, as in <<sec:data:match.keys>>. In `ludlam` it is the primary key. In `movers` nobody promised that, so it need not be. The first and last day show whether two vans came for one move, or whether a piano moved twice.

```widget cell id=ws4-keys
lang: sql
title: Twice on the list
task: A late job comes in first. Which numbers come more than once in movers? Show each, its number of jobs, first day and last day.
code:
  INSERT INTO movers VALUES
    ('J17', 9, '2026-03-30', 'P03');
  SELECT no, day
  FROM movers;
key:
  INSERT INTO movers VALUES
    ('J17', 9, '2026-03-30', 'P03');
  SELECT no, COUNT(*),
    MIN(day), MAX(day)
  FROM movers
  GROUP BY no
  HAVING COUNT(*) > 1;
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers GROUP BY no ;
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers WHERE COUNT(*) > 1 GROUP BY no;
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers GROUP BY no, day HAVING COUNT(*) > 1;
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*) FROM movers GROUP BY no HAVING COUNT(*) > 1;
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, day FROM movers WHERE no = 8;
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers GROUP BY no HAVING no > 1;
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers HAVING COUNT(*) > 1;
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers GROUP BY job HAVING COUNT(*) > 1;
reject: SELECT 8, 2, '2026-03-04', '2026-03-27' UNION ALL SELECT 9, 2, '2026-03-17', '2026-03-30';
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers WHERE no = 8;
reject: INSERT INTO movers VALUES ('J17', 9, '2026-03-30', 'P03'); SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers GROUP BY no HAVING COUNT(*) > 1 LIMIT 1;
reject: SELECT no, COUNT(*), MIN(day), MAX(day) FROM movers GROUP BY no HAVING COUNT(*) > 1;
needs: Both lines are right. Now let the query find them in movers.
  FROM movers
expect:
  8 | 2 | 2026-03-04 | 2026-03-27
  9 | 2 | 2026-03-17 | 2026-03-30
coach: \bno\s*(=|[Ii][Nn]\s*\()\s*\d|\b[Ll][Ii][Mm][Ii][Tt]\b => Number 9 comes twice, too. So name no number, and count the jobs of each.
coach: [Ww][Hh][Ee][Rr][Ee]\s+[Cc][Oo][Uu][Nn][Tt] => WHERE looks at single rows, before there are any groups. A test for a group stands in HAVING.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]\s+(\w+\s*,|\d\s*,) => Now each day is a group of its own, and none has two jobs. Group by the number alone.
coach: [Gg][Rr][Oo][Uu][Pp]\s+[Bb][Yy]\s+job => Each job stands there once. Group by the number, no.
coach: [Hh][Aa][Vv][Ii][Nn][Gg]\s+no\b => That tests the number itself. Test how many jobs it has.
coach: ^(?=[\s\S]*[Cc][Oo][Uu][Nn][Tt])(?![\s\S]*[Gg][Rr][Oo][Uu][Pp]) => Without GROUP BY, all jobs make one line. Make a group for each number.
coach: ^(?=[\s\S]*[Gg][Rr][Oo][Uu][Pp])(?![\s\S]*[Hh][Aa][Vv][Ii][Nn][Gg]) => Most numbers come once, and those are no trouble. Keep the groups with more than one job.
coach: ^(?=[\s\S]*[Hh][Aa][Vv][Ii][Nn][Gg])(?![\s\S]*([Mm][Ii][Nn]|[Mm][Aa][Xx])) => That is the number and its jobs. Add the first and the last day.
coach: ^(?![\s\S]*'J17') => The late job belongs to the task. Put the INSERT back, above your query.
miss: One group for each number, then a count, and the smallest and largest day.
hint: The first example of this chapter does this for the store.
```

### Jobs without a rental

Which jobs have a number that the book does not know? <<sec:data:match.missing>> has the tool. This time the NULL stands on the other side: J6 has no number. `NULL NOT IN (...)` gives no clear yes, so J6 would vanish.

Then look for a rental by another road, as in <<sec:data:match.nokey>>. The movers come when they can, so the window is 3 days here. A job for which nothing fits stays in the list. So take a `LEFT JOIN`, with all the limits behind `ON`. In `WHERE`, they would throw the empty rows out again.

```widget cell id=ws4-propose
lang: sql
title: Jobs that look for a home
task: Two late jobs and a rental come in first. Show each job without a partner in ludlam, and its number. Beside it, show the rental with the same piano that starts within 3 days, or NULL.
code:
  INSERT INTO ludlam VALUES
    (15, 'P04', 'Edda Voss',
     '2026-03-27', 3800);
  INSERT INTO movers VALUES
    ('J9', 22, '2026-03-10',
     'P03'),
    ('J10', NULL, '2026-03-24',
     'P04');
  SELECT m.job, m.no
  FROM movers m
  WHERE m.no NOT IN (
    SELECT no FROM ludlam);
key:
  INSERT INTO ludlam VALUES
    (15, 'P04', 'Edda Voss',
     '2026-03-27', 3800);
  INSERT INTO movers VALUES
    ('J9', 22, '2026-03-10',
     'P03'),
    ('J10', NULL, '2026-03-24',
     'P04');
  SELECT m.job, m.no, l.no AS maybe
  FROM movers m
  LEFT JOIN ludlam l
    ON l.piano = m.piano
    AND abs(julianday(l.start)
      - julianday(m.day)) <= 3
  WHERE NOT EXISTS (
    SELECT 1 FROM ludlam x
    WHERE x.no = m.no);
accept: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE (m.no IS NULL OR m.no NOT IN (SELECT no FROM ludlam));
accept: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam x ON x.no = m.no LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE x.no IS NULL;
accept: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND julianday(m.day) - julianday(l.start) BETWEEN -3 AND 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE m.no NOT IN (SELECT no FROM ludlam);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no) AND abs(julianday(l.start) - julianday(m.day)) <= 3;
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND julianday(l.start) - julianday(m.day) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 ;
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE l.no IS NULL;
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no FROM movers m WHERE NOT EXISTS (SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 1 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) < 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND l.start = m.day WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 4 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 14 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND julianday(m.day) - julianday(l.start) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(l.start - m.day) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.day) - julianday(m.day)) <= 3 WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 WHERE EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no FROM movers m WHERE m.no IS NULL;
reject: INSERT INTO ludlam VALUES (15, 'P04', 'Edda Voss', '2026-03-27', 3800); INSERT INTO movers VALUES ('J9', 22, '2026-03-10', 'P03'), ('J10', NULL, '2026-03-24', 'P04'); SELECT m.job, m.no, l.no AS maybe FROM movers m LEFT JOIN ludlam l ON l.piano = m.piano AND abs(julianday(l.start) - julianday(m.day)) <= 3 AND WHERE NOT EXISTS ( SELECT 1 FROM ludlam x WHERE x.no = m.no);
reject: SELECT 'J6', NULL, 14 UNION ALL SELECT 'J7', 21, NULL UNION ALL SELECT 'J8', 19, NULL UNION ALL SELECT 'J9', 22, NULL UNION ALL SELECT 'J10', NULL, 15;
needs: The jobs are right. Now let the query find them, and a rental by its piano and its start.
  start
expect:
  J6 | NULL | 14
  J7 | 21 | NULL
  J8 | 19 | NULL
  J9 | 22 | NULL
  J10 | NULL | 15
coach: \bl\.day\b|\bm\.start\b => In ludlam the day is called start, in movers it is called day. So say l.start and m.day.
syntax: [Aa][Nn][Dd]\s+[Ww][Hh][Ee][Rr][Ee]|[Aa][Nn][Dd]\s*;?\s*$|[Ww][Hh][Ee][Rr][Ee][^()]*\s[Ww][Hh][Ee][Rr][Ee] => A query has one WHERE, and an AND must stand between two tests.
coach: ^(?![\s\S]*([Nn][Uu][Ll][Ll]\s+[Oo][Rr]|[Oo][Rr]\s+(\w+\.)?no\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]))[\s\S]*\bno\s+[Nn][Oo][Tt]\s+[Ii][Nn] => J6 and J10 are missing. They have no number, so NOT IN gives no answer for them.
coach: ^(?![\s\S]*[Nn][Oo][Tt]\s+[Ee][Xx][Ii][Ss][Tt][Ss])[\s\S]*[Ee][Xx][Ii][Ss][Tt][Ss] => Those are the jobs whose number is in ludlam. The task wants the others.
coach: ^(?![\s\S]*([Jj][Oo][Ii][Nn]|[Ee][Xx][Ii][Ss][Tt][Ss]|[Nn][Oo][Tt]\s+[Ii][Nn]))[\s\S]*\bno\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll] => Those two have no number. But J7 has one, 21, and ludlam does not know it.
coach: ^(?![\s\S]*(piano\s*=|[Jj]ulianday))[\s\S]*([Nn][Oo][Tt]\s+[Ee][Xx][Ii][Ss][Tt][Ss]|\bno\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll]) => First come the jobs J6 to J10. Beside them belongs the last column: a rental by piano and day, or NULL.
coach: [Ww][Hh][Ee][Rr][Ee]\s+l\.\w+\s+[Ii][Ss]\s+[Nn][Uu][Ll][Ll] => That asks whether a piano fits. But J5 has a good number. Ask whether the number is in ludlam.
coach: ^(?![\s\S]*([Ee][Xx][Ii][Ss][Tt][Ss]|[Nn][Oo][Tt]\s+[Ii][Nn]|[Ii][Ss]\s+[Nn][Uu][Ll][Ll])) => This asks for all ten jobs. Keep only those whose number is not in ludlam.
coach: [Ww][Hh][Ee][Rr][Ee][\s\S]*[Jj]ulianday => Behind WHERE, the test for the days throws out the jobs without a rental. It belongs behind ON.
coach: ^(?=[\s\S]*[Jj][Oo][Ii][Nn])(?![\s\S]*[Ll][Ee][Ff][Tt]) => The jobs without a rental have dropped out. No partner is an answer too, so keep them.
coach: ^(?![\s\S]*piano\s*=) => J7 brought piano P05, and rental 11 is for P01. Compare the pianos too.
coach: \bstart\s*-\s*(\w+\.)?day\b|\bday\s*-\s*(\w+\.)?start\b => A minus between two texts takes only the year in front. julianday makes a number of the whole day.
coach: \bstart\s*=\s*(\w+\.)?day\b|\bday\s*=\s*(\w+\.)?start\b|<=\s*[0-2]\b|<\s*[1-3]\b => J10 came 3 days before rental 15 began, and 3 days are still allowed. This window is too narrow.
coach: ^(?![\s\S]*([Jj]ulianday|JULIANDAY))|<=?\s*\d\d|<=\s*[4-9]|<\s*[5-9] => J9 came four days before rental 9 began, and that is too far apart. The limit is 3 days.
coach: ^(?![\s\S]*([Aa][Bb][Ss]|[Bb][Ee][Tt][Ww][Ee][Ee][Nn])) => Too far on one side gives a number below zero, and that is less than 3 as well. Use abs to drop the minus.
miss: Five rows, for J6 to J10. Each shows the job, its number, and a rental or NULL.
hint: Find the jobs first. Then join ludlam once more, by piano and day.
```

### A number with its digits swapped

J7 is for rental 21, and there is none. People swap digits when they type, so 21 may be 12. Look in `raw_ludlam`, which holds every line of the file as it came, all as text. If the piano fits too, you have a good proposal. It is no repair, for no rule says that movers swap digits. So a person decides, as in <<sec:data:match.pairs>>.

```widget cell id=ws4-aside
lang: sql
title: 21 or 12?
task: Show no, piano and customer of the lines in raw_ludlam whose number is 21 with its two digits swapped.
code:
  SELECT no, piano, customer
  FROM raw_ludlam
  WHERE no = '21';
key:
  SELECT no, piano, customer
  FROM raw_ludlam
  WHERE substr(no, 2, 1)
    || substr(no, 1, 1) = '21';
accept: SELECT no, piano, customer FROM raw_ludlam WHERE no = '12';
reject: SELECT no, piano, customer FROM raw_ludlam WHERE no LIKE '%2%' OR no LIKE '%1%';
reject: SELECT no, piano, customer FROM ludlam WHERE no = 12;
reject: SELECT no, piano, customer FROM raw_ludlam WHERE substr(no, 1, 1) || substr(no, 2, 1) = '21';
reject: SELECT no, piano, customer FROM raw_ludlam WHERE no = '21';
reject: SELECT * FROM raw_ludlam WHERE no = '12';
reject: SELECT no, piano, customer FROM raw_ludlam WHERE substr(no, 2, 1) || substr(no, 1, 1) = 21;
reject: SELECT no, piano, customer FROM raw_ludlam WHERE substr(no, 2, 1) + substr(no, 1, 1) = '21';
reject: SELECT 12, 'P05', 'Tin Gate Choir';
needs: The line is right. Now let the query find it in raw_ludlam.
  raw_ludlam
expect:
  12 | P05 | Tin Gate Choir
coach: [Ll][Ii][Kk][Ee] => That is every number with a 1 or a 2 in it. You know both digits, and their places.
coach: [Ff][Rr][Oo][Mm]\s+ludlam => ludlam holds only the clean rentals, and ludlam_aside has no customer. Every line of the file stands in raw_ludlam.
coach: 1\s*,\s*1\s*\)\s*\|\|\s*[Ss][Uu][Bb][Ss][Tt][Rr]\w*\s*\(\s*no\s*,\s*2 => That puts the digits together as they were. Take the second one first.
coach: \)\s*\+\s*[Ss][Uu][Bb][Ss][Tt][Rr] => A plus adds the two digits up. To join them, write || between them.
coach: \)\s*=\s*21\b => A text that you put together is never equal to the number 21. Put quote marks around 21.
coach: ^(?![\s\S]*,\s*[Ff][Rr][Oo][Mm])[\s\S]*[Ww][Hh][Ee][Rr][Ee][\s\S]*(=\s*'?12\b|2\s*,\s*1\s*\)\s*\|\|) => The task asks for three columns only: no, piano and customer.
miss: There is no line with 21. Swap the digits, then compare.
hint: substr(no, 1, 1) is the first digit, and || joins two texts.
```

### All in one report

What you found for J6 and J7 stands in `found_jobs`: the job, the number, and in `sure` a 1 or a 0. J6 surely belongs to rental 14. The 12 for J7 is only a proposal, so it has a 0. The first step of the query, `moves`, takes a found number only if it is sure.

The rest you know from <<sec:data:match.reasons>>: one row for each number, both lists of rentals in one, a `FULL JOIN`, and a `CASE`. Mind the order. Without a start day, no job can be judged, so `put aside` comes before the questions about jobs. At the end add up, as in <<sec:data:match.report>>.

```widget cell id=ws4-report
lang: sql
title: Every piano, one reason
task: Late papers come in first. Then give every rental and job a reason. Five are still missing, in this order: put aside (no start), never moved (no job), moved twice, other piano, day differs (more than 1 day apart). Show reason, rentals and jobs.
code:
  INSERT INTO ludlam VALUES
    (16, 'P04', 'Edda Voss',
     '2026-03-09', 3800),
    (17, 'P05', 'Rosa Tamm',
     '2026-03-11', 4100),
    (18, 'P06', 'Edda Voss',
     '2026-03-16', 5200);
  INSERT INTO movers VALUES
    ('J11', 11, '2026-03-19',
     'P07'),
    ('J12', 13, '2026-03-20',
     'P07'),
    ('J13', 13, '2026-03-21',
     'P07'),
    ('J14', 16, '2026-03-12',
     'P03'),
    ('J15', 17, '2026-03-12',
     'P05'),
    ('J16', 18, '2026-03-14',
     'P06');
  WITH moves AS (
    SELECT
      CASE WHEN f.sure
        THEN f.no
        ELSE m.no END AS no,
      COUNT(*) AS n,
      MIN(m.day) AS day,
      MIN(m.piano) AS piano,
      MIN(f.sure) AS sure
    FROM movers m
    LEFT JOIN found_jobs f
      ON f.job = m.job
    GROUP BY 1),
  booked AS (
    SELECT no, piano, start
    FROM ludlam
    UNION ALL
    SELECT no, piano, NULL
    FROM ludlam_aside),
  judged AS (
    SELECT
      b.no IS NOT NULL AS rentals,
      COALESCE(m.n, 0) AS drives,
      CASE
        WHEN b.no IS NULL
          AND m.sure = 0
          THEN 'number to check'
        WHEN b.no IS NULL
          THEN 'never booked'
        ELSE 'match'
      END AS reason
    FROM booked b
    FULL JOIN moves m
      ON m.no = b.no)
  SELECT reason,
    SUM(rentals), SUM(drives)
  FROM judged
  GROUP BY reason
  ORDER BY reason;
key:
  INSERT INTO ludlam VALUES
    (16, 'P04', 'Edda Voss',
     '2026-03-09', 3800),
    (17, 'P05', 'Rosa Tamm',
     '2026-03-11', 4100),
    (18, 'P06', 'Edda Voss',
     '2026-03-16', 5200);
  INSERT INTO movers VALUES
    ('J11', 11, '2026-03-19',
     'P07'),
    ('J12', 13, '2026-03-20',
     'P07'),
    ('J13', 13, '2026-03-21',
     'P07'),
    ('J14', 16, '2026-03-12',
     'P03'),
    ('J15', 17, '2026-03-12',
     'P05'),
    ('J16', 18, '2026-03-14',
     'P06');
  WITH moves AS (
    SELECT
      CASE WHEN f.sure
        THEN f.no
        ELSE m.no END AS no,
      COUNT(*) AS n,
      MIN(m.day) AS day,
      MIN(m.piano) AS piano,
      MIN(f.sure) AS sure
    FROM movers m
    LEFT JOIN found_jobs f
      ON f.job = m.job
    GROUP BY 1),
  booked AS (
    SELECT no, piano, start
    FROM ludlam
    UNION ALL
    SELECT no, piano, NULL
    FROM ludlam_aside),
  judged AS (
    SELECT
      b.no IS NOT NULL AS rentals,
      COALESCE(m.n, 0) AS drives,
      CASE
        WHEN b.no IS NULL
          AND m.sure = 0
          THEN 'number to check'
        WHEN b.no IS NULL
          THEN 'never booked'
        WHEN b.start IS NULL
          THEN 'put aside'
        WHEN m.no IS NULL
          THEN 'never moved'
        WHEN m.n > 1
          THEN 'moved twice'
        WHEN m.piano <> b.piano
          THEN 'other piano'
        WHEN abs(julianday(m.day)
          - julianday(b.start)) > 1
          THEN 'day differs'
        ELSE 'match'
      END AS reason
    FROM booked b
    FULL JOIN moves m
      ON m.no = b.no)
  SELECT reason,
    SUM(rentals), SUM(drives)
  FROM judged
  GROUP BY reason
  ORDER BY reason;
accept: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.n IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
accept: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' WHEN m.no IS NULL THEN 'never moved' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
accept: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN julianday(m.day) - julianday(b.start) NOT BETWEEN -1 AND 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN m.no IS NULL THEN 'never moved' WHEN b.start IS NULL THEN 'put aside' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b LEFT JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'fine' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start = NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.n > 1 THEN 'moved twice' WHEN m.no IS NULL THEN 'never moved' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' WHEN m.piano <> b.piano THEN 'other piano' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.piano <> b.piano THEN 'other piano' WHEN m.n > 1 THEN 'moved twice' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' WHEN m.piano <> b.piano THEN 'other piano' WHEN m.n > 1 THEN 'moved twice' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN m.n > 1 THEN 'moved twice' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) >= 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN b.start <> m.day THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 2 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 3 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN julianday(m.day) - julianday(b.start) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN julianday(b.start) - julianday(m.day) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(m.day - b.start) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.n = 0 THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start = '' THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN drives > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n >= 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 2 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.day)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.job IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'Put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano <> b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: INSERT INTO ludlam VALUES (16, 'P04', 'Edda Voss', '2026-03-09', 3800), (17, 'P05', 'Rosa Tamm', '2026-03-11', 4100), (18, 'P06', 'Edda Voss', '2026-03-16', 5200); INSERT INTO movers VALUES ('J11', 11, '2026-03-19', 'P07'), ('J12', 13, '2026-03-20', 'P07'), ('J13', 13, '2026-03-21', 'P07'), ('J14', 16, '2026-03-12', 'P03'), ('J15', 17, '2026-03-12', 'P05'), ('J16', 18, '2026-03-14', 'P06'); WITH moves AS ( SELECT CASE WHEN f.sure THEN f.no ELSE m.no END AS no, COUNT(*) AS n, MIN(m.day) AS day, MIN(m.piano) AS piano, MIN(f.sure) AS sure FROM movers m LEFT JOIN found_jobs f ON f.job = m.job GROUP BY 1), booked AS ( SELECT no, piano, start FROM ludlam UNION ALL SELECT no, piano, NULL FROM ludlam_aside), judged AS ( SELECT b.no IS NOT NULL AS rentals, COALESCE(m.n, 0) AS drives, CASE WHEN b.no IS NULL AND m.sure = 0 THEN 'number to check' WHEN b.no IS NULL THEN 'never booked' WHEN b.start IS NULL THEN 'put aside' WHEN m.no IS NULL THEN 'never moved' WHEN m.n > 1 THEN 'moved twice' WHEN m.piano = b.piano THEN 'other piano' WHEN abs(julianday(m.day) - julianday(b.start)) > 1 THEN 'day differs' ELSE 'match' END AS reason FROM booked b FULL JOIN moves m ON m.no = b.no) SELECT reason, SUM(rentals), SUM(drives) FROM judged GROUP BY reason ORDER BY reason;
reject: SELECT 'day differs', 2, 2 UNION ALL SELECT 'match', 3, 3 UNION ALL SELECT 'moved twice', 2, 4 UNION ALL SELECT 'never booked', 0, 1 UNION ALL SELECT 'never moved', 1, 0 UNION ALL SELECT 'number to check', 0, 1 UNION ALL SELECT 'other piano', 1, 1 UNION ALL SELECT 'put aside', 2, 2;
needs: The report is right. Now let the query make it: put its last lines back as they were.
  FROM judged
expect:
  day differs | 2 | 2
  match | 3 | 3
  moved twice | 2 | 4
  never booked | 0 | 1
  never moved | 1 | 0
  number to check | 0 | 1
  other piano | 1 | 1
  put aside | 2 | 2
coach: [=>]\s*[Nn][Uu][Ll][Ll] => Nothing is ever equal to NULL. Ask with IS.
coach: start\s*(=|[Ii][Ss])\s*'' => The start is NULL there, and that is no empty text. Ask with IS NULL.
coach: \bb\.day\b|\bm\.start\b => A rental has a start, and a job has a day. So say b.start and m.day.
coach: [Ww][Hh][Ee][Nn]\s+m\.job\b => The step moves keeps no job. Its columns are no, n, day, piano and sure.
coach: [Ww][Hh][Ee][Nn]\s+(drives|rentals)\b => The same SELECT makes rentals and drives, so the CASE cannot see them yet. Take m.n, the number of jobs.
coach: '(Put|Never|Moved|Other|Day|Match)\b => The reasons must be written letter for letter, all in small letters.
coach: ^(?![\s\S]*(put aside|never moved|moved twice|other piano|day differs)) => Five reasons are still missing. Begin with put aside: the rental has no start.
coach: ^(?![\s\S]*put aside)|(never moved|moved twice|other piano|day differs)[\s\S]*put aside => Rentals 12 and 13 have no start, so no job can be judged. Put aside comes first of the five.
coach: ^(?![\s\S]*never moved) => Rental 10 has no job at all. Ask for never moved, or it passes as a match.
coach: \bm\.n\s*(=|<=?)\s*[01]\b => Without a job, m.n is NULL and not 0. Only the column drives makes a 0 of it. Ask with IS NULL.
coach: ^(?![\s\S]*moved twice) => Rental 8 has two jobs, 23 days apart, and the first day hides the second one. Ask for moved twice.
coach: \bm\.n\s*(>=\s*1|>\s*0)\b => One job is as it should be. Moved twice means more than one.
coach: \bm\.n\s*(>\s*[2-9]|>=\s*[3-9]) => Rental 8 has two jobs, and two is already more than one.
coach: ^(?![\s\S]*other piano) => Rental 16 is for piano P04, and the movers brought P03. That needs a reason of its own: other piano.
coach: [Ww][Hh][Ee][Nn]\s+[bm]\.piano\s*(=|[Ii][Ss]\s+[bm]) => That gives other piano to the rentals where both pianos are the same. Turn the test round.
coach: ^(?![\s\S]*day differs) => Rental 9 was moved three days late. Ask for day differs, or it passes as a match.
coach: (other piano|day differs)[\s\S]*moved twice => Rental 11 has two jobs, another piano and another day. The task asks for moved twice before those two.
coach: day differs[\s\S]*other piano => Rental 16 has another piano and another day. The task puts other piano first.
coach: ^(?![\s\S]*[Ff][Uu][Ll][Ll]) => The jobs without a rental are missing. LEFT JOIN keeps one side only.
coach: \bday\s*-\s*b\.start\b|\bstart\s*-\s*m\.day\b => A minus between two texts takes only the year in front. julianday makes a number of the whole day.
coach: \bstart\s*(<>|!=)\s*(\w+\.)?day\b|\bday\s*(<>|!=)\s*(\w+\.)?start\b|\)\s*>=\s*1\b|\)\s*>\s*0\b => Rental 17 was moved one day late, and one day is allowed. Only more than 1 day is a difference.
coach: \)\s*>\s*[2-9]|\)\s*>=\s*[3-9] => Rental 18 was moved 2 days early, and that is more than 1 day.
coach: ^(?![\s\S]*([Aa][Bb][Ss]|[Bb][Ee][Tt][Ww][Ee][Ee][Nn])) => Too far on one side gives a number below zero, and that is never more than 1. Use abs to drop the minus.
miss: Check the words, the order and the limits. The days may be 1 apart, not more.
hint: b is the rental, m is the job, and m.n counts the jobs.
```

You can now compare two lists that nobody made for each other, and give every record its reason.

```checkpoint
choose: Rental 12 may well fit job J7. Why does J7 still say "number to check"?
  ( ) Nobody saw that 21 may be 12 | We did, and we proposed it.
  (x) Nobody has said yes to the 12 | Yes. A proposal is no match.
choose: Every rental and every job has a reason now. Is the work done?
  ( ) Yes, it adds up | Only 3 of the 11 rentals match.
  (x) No, now somebody has to ask | Yes. The report says about what.
```
