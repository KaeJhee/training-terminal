id: data-check
term: data check
section: checks.query
lang: sql
def: A query that looks for the rows that break one rule. No rows means that nothing breaks this rule. It does not mean that the data is right.
example:
  SELECT ref, cents
  FROM monday
  WHERE cents < 1000;
see: check-report, is-not-true

id: is-not-true
term: IS NOT TRUE
section: checks.unknown
lang: sql
def: A test that asks for a clear yes. It finds the rows with a no, and those where a missing value gives no answer. SQLite and PostgreSQL know it, but not every database does. There, use a CASE with ELSE.
example:
  SELECT ref, cents
  FROM desk
  WHERE (cents >= 2500) IS NOT TRUE;
see: data-check, not-empty-check

id: not-empty-check
term: not-empty check
section: checks.unknown
lang: sql
def: The check that asks whether anything arrived at all. A check that looks for bad rows is content with an empty table, since no row is there to break a rule.
example:
  SELECT COUNT(*) = 0 AS is_empty
  FROM monday;
see: data-check, freshness

id: check-report
term: check report
section: checks.report
lang: sql
def: One small table for all checks, with a line for each rule: its name, and how many rows break it. A rule with a 0 stays in the report, so that you can see it was checked.
example:
  SELECT 'back >= out' AS rule,
    COUNT(*) AS bad
  FROM monday WHERE back < out;
see: data-check, gate

id: gate
term: gate
section: checks.stop
lang: python
def: A place where a load either passes all its checks or stops with an error. Nothing behind the gate sees the bad load.
example:
  bad = ['H122']
  if bad:
      raise ValueError(
        f'back >= out: {bad}')
error: ValueError: back >= out: ['H122']
see: data-check, quarantine

id: quarantine
term: quarantine
section: checks.aside
lang: sql
def: A table for rows that may not go on, each with the reason why. Nothing is thrown away. It needs an owner who empties it, and a limit at which the load stops.
example:
  CREATE TABLE put_aside AS
  SELECT ref, 'no such band' AS reason
  FROM monday
  WHERE band = '0999';
see: gate, reason-code

id: control-total
term: control total
section: checks.totals
lang: sql
def: A count or a sum that comes from the source and is kept beside the data, only to compare it. If the two differ, one of them is wrong: something was lost or changed on the way, or the total itself is not right.
example:
  SELECT SUM(cents) FROM monday;
  SELECT SUM(cents) FROM slip;
see: cancelling-errors, reconciliation

id: cancelling-errors
term: cancelling errors
section: checks.totals
lang: sql
def: Errors that hide each other in a total: one is 500 too high, another 500 too low. Compare smaller groups, and both the count and the sum.
example:
  SELECT out, COUNT(*), SUM(cents)
  FROM monday
  GROUP BY out;
see: control-total

id: freshness
term: freshness
section: checks.totals
lang: sql
def: How old the newest thing in the data is. That is not the time of the last load, for an old file can be loaded this morning. A day in the future makes old data look fresh, so check for that first.
example:
  SELECT MAX(day) AS newest
  FROM store;
see: not-empty-check, control-total
