id: cast
term: CAST
also: type conversion
section: clean.numbers
lang: sql
def: Turns a value into another type, such as a text into a number. In SQLite it never fails: it takes the digits in front and gives 0 if there are none. So test the text first.
example:
  SELECT CAST('12 horns' AS INTEGER),
    CAST('horns' AS INTEGER);
see: glob, repair-or-guess

id: glob
term: GLOB
section: clean.numbers
lang: sql
def: A word of SQLite that compares a text with a pattern. Small and capital letters are different for it. A star is a gap of any size, and `[0-9]` is one digit. With `[^0-9]` it is one sign that is no digit.
example:
  SELECT 'P07' GLOB 'P[0-9][0-9]',
    'P7' GLOB 'P[0-9][0-9]';
see: cast, pattern

id: repair-or-guess
term: repair or guess
section: clean.numbers
lang: sql
def: A repair follows a rule that you could read aloud, and it gives the same result every time. Anything else is a guess. Leave a guess to a person, and keep the old value.
example:
  SELECT replace('2,500', ',', '');
see: fixed-length, blank-list

id: fixed-length
term: fixed length
section: clean.ids
lang: sql
def: Every number of this kind has the same count of digits, always. Only then may you put lost zeros back. Test first that the text is not too long already.
example:
  SELECT substr('000' || '42', -3)
  WHERE length('42') <= 3;
see: repair-or-guess, scientific-notation

id: scientific-notation
term: scientific notation
also: E notation
section: clean.ids
lang: python
def: A short form for long numbers: a few digits, and how many places the point moves. A spreadsheet that saves an ID in this form has lost the other digits for good.
example:
  print(f'{99012345678:.2E}')
see: fixed-length

id: look-alike
term: look-alike
section: clean.lookalikes
lang: python
def: A sign that looks right and is another one. Examples are the letter O in place of a zero, and a space that nobody sees. For the computer the two texts are different.
example:
  print(ascii('P01\u00a0'))
  print('PO1' == 'P01')
see: normalisation, pattern

id: normalisation
term: Unicode normalisation
also: NFKC
section: clean.lookalikes
lang: python
def: Brings equal signs into one form. The form NFKC also turns special signs into plain ones, for example an extra wide digit into a normal one. That can change a meaning: a small raised 2 becomes a normal 2. A letter O stays a letter.
example:
  import unicodedata
  wide = '\uff17'
  print(unicodedata.normalize('NFKC', wide))
see: look-alike, pattern

id: pattern
term: pattern
also: regular expression, re.fullmatch
section: clean.lookalikes
lang: python
def: A description of what a text may look like. In Python, `re.fullmatch` tests whether the whole text fits, from the first sign to the last.
example:
  import re
  fits = re.fullmatch('P[0-9]{2}', 'P07')
  print(fits is not None)
see: look-alike, glob

id: date-form
term: date form
also: strptime
section: clean.dates
lang: python
def: The order and the marks in which a date is written, such as day, month, year with slashes. Decide on one form for a whole file, with proof, and never line by line.
example:
  from datetime import datetime
  day = datetime.strptime('24.12.2026', '%d.%m.%Y')
  print(day.date())
see: impossible-day, moment-and-day

id: impossible-day
term: impossible day
section: clean.dates
lang: sql
def: A date that is in no calendar, such as 31 April. Python stops with an error. SQLite rolls a day 29, 30 or 31 on into the next month and gives NULL for a day 32, so compare what it read with what was written.
example:
  SELECT date('2026-04-31'),
    date('2026-04-31') IS '2026-04-31';
see: date-form

id: utc
term: UTC
section: clean.moments
lang: sql
def: The clock that the whole world shares. It has no summer time. A Z at the end of a time says that the time is in UTC.
example:
  SELECT time('2026-06-01T12:00Z',
    '+2 hours');
see: offset, moment-and-day

id: offset
term: offset
also: UTC offset
section: clean.moments
lang: sql
def: How far a clock is ahead of UTC or behind it, in hours and sometimes minutes too. It is no time zone: the zone of a place has another offset in summer than in winter, if the clocks change there.
example:
  SELECT datetime('2026-01-15T06:30Z',
    '+1 hour');
see: utc, moment-and-day

id: moment-and-day
term: moment and day
section: clean.moments
lang: sql
def: A moment is the same for everybody, and a calendar day depends on the place. Move a moment to the local clock first, and take the day after that.
example:
  SELECT date('2026-01-31T23:45Z',
    '+1 hour');
see: utc, offset

id: blank-list
term: blank list
section: clean.blanks
lang: sql
def: The texts that mean "nothing" in one column, such as an empty text or `n/a`. Each of them becomes NULL. Every column has a list of its own.
example:
  SELECT CASE WHEN 'n/a'
    NOT IN ('', 'n/a')
    THEN 'n/a' END;
see: repair-or-guess

id: exact-copy
term: exact copy
section: clean.doubles
lang: sql
def: A row that agrees with another in every column, except for its place in the file. One of them may go, unless both can be true.
example:
  SELECT ref, scan, COUNT(*)
  FROM raw_store
  GROUP BY ref, scan, left_at, pieces;
see: version, near-double

id: version
term: version
section: clean.versions
lang: sql
def: One of several rows with the same key and different values, for example an old and a new address. A rule chooses the one to keep, mostly the newest.
example:
  SELECT id, MAX(changed)
  FROM raw_cards
  GROUP BY id;
see: exact-copy, near-double

id: near-double
term: near double
section: clean.versions
lang: sql
def: Two rows that are nearly the same and may mean the same thing, such as Zoe and Zoë. A program can propose the pair, and a person decides.
example:
  SELECT 'Zoe' = 'Zoë';
see: exact-copy, version

id: create-table-as
term: CREATE TABLE ... AS
section: clean.layers
lang: sql
def: Makes a new table out of the answer to a query. It copies the names of the columns and the rows, but not the rules and keys of the old table.
example:
  CREATE TABLE big_hires AS
  SELECT * FROM desk
  WHERE pieces >= 5;
see: exact-copy
