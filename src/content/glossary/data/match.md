id: reconciliation
term: reconciliation
also: reconcile
section: match.keys
lang: sql
def: To compare two systems that should agree, until every difference has a reason. The aim is not that all of it matches. The aim is that nothing stays unexplained.
example:
  SELECT COUNT(*) FROM desk;
  SELECT COUNT(*) FROM store;
see: join-key, reason-code

id: join-key
term: join key
section: match.keys
lang: sql
def: The column, or the columns, that say which rows of two tables belong together. Test it on both sides first: is it ever empty, and does it stand there twice?
example:
  SELECT s.scan, d.band
  FROM store s
  JOIN desk d ON d.ref = s.ref;
see: fan-out, primary-key

id: fan-out
term: fan-out
section: match.fanout
lang: sql
def: A join makes one row for each pair. So a row with several partners comes several times, and a sum over it grows. To avoid it, bring the other side down to one row for each key first.
example:
  SELECT d.ref, d.cents, s.scan
  FROM desk d
  JOIN store s ON s.ref = d.ref
  WHERE d.ref = 'H105';
see: join-key

id: anti-join
term: anti-join
section: match.missing
lang: sql
def: A query for the rows that have no partner in another table. `NOT EXISTS` does it. So does a `LEFT JOIN` that keeps the rows where the key of the other table is NULL.
example:
  SELECT ref, day FROM store_april a
  WHERE NOT EXISTS (
    SELECT 1 FROM desk d
    WHERE d.ref = a.ref);
see: full-join

id: match-window
term: match window
section: match.nokey
lang: sql
def: How many days may lie between two records that belong together. A wider window finds more pairs, and more wrong ones. It is no window function: that is another thing with a similar name.
example:
  SELECT abs(julianday('2026-05-01')
    - julianday('2026-04-29')) <= 1;
see: tolerance, matching-pass

id: tolerance
term: tolerance
section: match.nokey
lang: sql
def: How far two numbers may be apart and still count as the same, such as 5 cents. Write it down before you look at the pairs.
example:
  SELECT abs(4550 - 4548) <= 5;
see: match-window

id: matching-pass
term: matching pass
section: match.nokey
lang: sql
def: One round of matching with one rule. The strictest rule goes first. What it matches leaves, and the next round sees only the rest.
example:
  SELECT scan, ref, how
  FROM found;
see: match-window, ambiguous-match

id: one-to-one
term: one to one
section: match.pairs
lang: sql
def: Each record on the left has at most one partner on the right, and the other way round. Two trips for one hire are not one to one.
example:
  SELECT COUNT(ref),
    COUNT(DISTINCT ref)
  FROM store;
see: ambiguous-match, fan-out

id: ambiguous-match
term: ambiguous match
section: match.pairs
lang: sql
def: More than one partner fits, and the data does not say which one is true. A program writes down all of them, and a person decides.
example:
  SELECT ref, out
  FROM desk
  WHERE pieces = 3;
see: one-to-one, near-double

id: full-join
term: FULL JOIN
also: FULL OUTER JOIN
section: match.reasons
lang: sql
def: Keeps every row of both tables. A row without a partner stays, and the columns of the other table are NULL.
example:
  SELECT d.ref, a.scan
  FROM desk d
  FULL JOIN store_april a
    ON a.ref = d.ref;
see: anti-join

id: reason-code
term: reason code
section: match.reasons
lang: sql
def: A short text from a fixed list that says why a record matches or does not. Every record gets one. The list has no reason called "other", or everything ends up there.
example:
  SELECT DISTINCT reason
  FROM explained;
see: reconciliation, cut-off

id: cut-off
term: cut-off
section: match.reasons
lang: sql
def: The border between two periods, such as the end of a month. A record near it may stand in the file of the next period, so look there before you call it missing.
example:
  SELECT ref, day
  FROM store_april
  WHERE day = '2026-04-01';
see: reason-code, match-window
