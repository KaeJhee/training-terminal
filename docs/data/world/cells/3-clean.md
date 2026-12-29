# clean.numbers
Snowflake, for the expert (F2): CAST stops with an error; TRY_CAST gives NULL; TRY_TO_NUMBER(REPLACE(x, ',', ''), 10, 2): ten digits in all, two of them behind the point; without the 2 the value is rounded (98.77 gives 99). Without a format the comma has to go first: the page says that a text with a dollar sign and commas gives NULL, because it holds more than digits and a point. Read in the documentation, not run: functions/try_cast, functions/try_to_decimal. FACTS.md 7.
```sql body id=cast-traps
SELECT
  CAST('1,240.00' AS INTEGER)
    AS a,
  CAST('' AS INTEGER) AS b,
  CAST('n/a' AS INTEGER) AS c;
```
```output
a | b | c
--+---+--
1 | 0 | 0
```
```sql body id=only-digits
SELECT ref, pieces,
  CASE WHEN pieces <> ''
    AND pieces NOT GLOB '*[^0-9]*'
    THEN CAST(pieces AS INTEGER)
  END AS n
FROM raw_desk_may
WHERE line >= 9;
```
```output
ref   | pieces | n
------+--------+-----
H307  | 5      | 5
H308  | two    | NULL
H309  | 1      | 1
H310  | 2      | 2
H311  | 1      | 1
```
```sql body id=comma-out
SELECT ref, fee,
  replace(fee, ',', '') AS plain
FROM raw_desk_may
WHERE line IN (4, 5);
```
```output
ref  | fee      | plain
-----+----------+--------
H303 | 25.00    | 25.00
H304 | 1,100.00 | 1100.00
```
```cell sql id=fee-to-cents
task: A late line comes in first. Turn the fees of the lines 4, 6, 10 and 15 of raw_desk into cents. A fee that is no amount becomes NULL. Show ref and cents, the highest first.
code:
  INSERT INTO raw_desk VALUES
    (15, 'H117', '0012',
     '30/03/2026', '31/03/2026',
     '1', 'ca. 45.00');
  SELECT ref,
    CAST(fee AS INTEGER) * 100
      AS cents
  FROM raw_desk
  WHERE line IN (4, 6, 10, 15)
  ORDER BY cents DESC, ref;
key:
  INSERT INTO raw_desk VALUES
    (15, 'H117', '0012',
     '30/03/2026', '31/03/2026',
     '1', 'ca. 45.00');
  WITH plain AS (
    SELECT line, ref,
      replace(fee, ',', '') AS fee
    FROM raw_desk)
  SELECT ref,
    CASE WHEN fee
        GLOB '*[0-9].[0-9][0-9]'
      AND substr(fee, 1,
        length(fee) - 3)
        NOT GLOB '*[^0-9]*'
      THEN CAST(replace(fee, '.', '')
        AS INTEGER)
    END AS cents
  FROM plain
  WHERE line IN (4, 6, 10, 15)
  ORDER BY cents DESC, ref;
accept: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN fee GLOB '[0-9]*' THEN CAST(ROUND(CAST(replace(fee, ',', '') AS REAL) * 100) AS INTEGER) END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
accept: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN fee <> '' AND replace(replace(fee, ',', ''), '.', '') NOT GLOB '*[^0-9]*' THEN CAST(replace(replace(fee, ',', ''), '.', '') AS INTEGER) END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CAST(replace(replace(fee, ',', ''), '.', '') AS INTEGER) AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reply: H108 is free of charge now. n/a means that nobody knows, and 0 means that it cost nothing.
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN fee GLOB '[0-9]*' THEN CAST(replace(fee, ',', '') AS INTEGER) * 100 END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reply: CAST stops at the point, so 82.50 has lost its 50 cents.
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN fee <> 'n/a' THEN CAST(replace(fee, '.', '') AS INTEGER) END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reply: H103 costs one cent now. CAST stops at the comma of 1,240.00, so take the comma out first.
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN fee GLOB '*[0-9].[0-9][0-9]' AND replace(fee, '.', '') NOT GLOB '*[^0-9]*' THEN CAST(replace(fee, '.', '') AS INTEGER) END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reply: H103 has a fee, and your test turns it away: the comma is no digit. Take it out before you test.
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN fee <> '' AND fee NOT GLOB '*[^0-9]*' THEN CAST(fee AS INTEGER) * 100 END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reply: Every fee is NULL now, because the point is no digit either. Test what stands in front of it.
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN replace(replace(fee, ',', ''), '.', '') NOT GLOB '*[^0-9]*' THEN CAST(replace(replace(fee, ',', ''), '.', '') AS INTEGER) * 100 END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reply: Leave the times 100 out. Without its point, 82.50 is 8250 already. With it, CAST loses the 50 cents.
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN replace(replace(fee, ',', ''), '.', '') NOT GLOB '*[^0-9]*' THEN replace(replace(fee, ',', ''), '.', '') END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reply: Your cents are still a text, so 124000 stands below 8250. CAST makes a number of them.
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN fee GLOB '*[0-9].[0-9][0-9]' THEN CAST(replace(replace(fee, ',', ''), '.', '') AS INTEGER) END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reply: H117 is free of charge now. Your test lets ca. 45.00 pass, so look at the front as well.
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'ca. 45.00'); SELECT ref, CASE WHEN fee <> 'n/a' THEN CAST(replace(replace(fee, ',', ''), '.', '') AS INTEGER) END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reply: H117 is free of charge now. Your test lets ca. 45.00 pass, so look at the front as well.
reject: SELECT 'H103', 124000 UNION ALL SELECT 'H105', 8250 UNION ALL SELECT 'H108', NULL UNION ALL SELECT 'H117', NULL;
reply: The cents are right. Now let the query work them out from raw_desk.
reject: INSERT INTO raw_desk VALUES (15, 'H117', '0012', '30/03/2026', '31/03/2026', '1', 'n/a'); SELECT ref, CASE WHEN fee <> 'n/a' THEN CAST(replace(replace(fee, ',', ''), '.', '') AS INTEGER) END AS cents FROM raw_desk WHERE line IN (4, 6, 10, 15) ORDER BY cents DESC, ref;
reply: The cents are right. But the late line has to come in as it was, with the fee ca. 45.00: it is there to test your rule.
needs: The cents are right. Now let the query work them out from raw_desk.
  FROM raw_desk
needs: The cents are right. But the late line has to come in as it was, with the fee ca. 45.00: it is there to test your rule.
  'ca. 45.00'
expect:
  H103 | 124000
  H105 | 8250
  H108 | NULL
  H117 | NULL
```
```sql body id=p-minus-five
SELECT
  '-5' NOT GLOB '*[^0-9]*' AS a,
  '' NOT GLOB '*[^0-9]*' AS b,
  '12' NOT GLOB '*[^0-9]*' AS c;
```
```output
a | b | c
--+---+--
0 | 1 | 1
```
# clean.ids
Snowflake, for the expert (F2): LPAD(id, 4, '0') pads, and cuts a longer text down to 4 signs. Read in the documentation, not run: functions/lpad. FACTS.md 7.
```sql body id=four-digits
WITH seen(id) AS (VALUES
  ('0031'), ('12'), ('10044'),
  ('n/a'), (''))
SELECT id,
  substr('0000' || id, -4)
    AS blind,
  CASE WHEN id <> ''
    AND id NOT GLOB '*[^0-9]*'
    AND length(id) <= 4
    THEN substr('0000' || id, -4)
  END AS careful
FROM seen;
```
```output
id    | blind | careful
------+-------+--------
0031  | 0031  | 0031
12    | 0012  | 0012
10044 | 0044  | NULL
n/a   | 0n/a  | NULL
      | 0000  | NULL
```
```sql body id=gone-for-good
SELECT
  printf('%.5E', 555010100001)
    AS a,
  printf('%.5E', 555010199999)
    AS b;
```
```output
a           | b
------------+------------
5.55010E+11 | 5.55010E+11
```
```cell sql id=pad-the-cards
task: Winnie's card numbers have four digits, always. Three cards were typed in today, on the lines 11 to 13. Repair the ids by the rule. An id that the rule cannot mend becomes NULL. Show line, old id and new id, only where the two differ.
code:
  WITH typed AS (
    SELECT line, id FROM raw_cards
    UNION ALL
    VALUES (11, '10044'),
      (12, ''), (13, '58')),
  fixed AS (
    SELECT line, id,
      substr('0000' || id, -4)
        AS new_id
    FROM typed)
  SELECT line, id, new_id
  FROM fixed
  WHERE new_id IS NOT id;
key:
  WITH typed AS (
    SELECT line, id FROM raw_cards
    UNION ALL
    VALUES (11, '10044'),
      (12, ''), (13, '58')),
  fixed AS (
    SELECT line, id,
      CASE WHEN id <> ''
        AND id NOT GLOB '*[^0-9]*'
        AND length(id) <= 4
        THEN substr('0000' || id, -4)
      END AS new_id
    FROM typed)
  SELECT line, id, new_id
  FROM fixed
  WHERE new_id IS NOT id;
accept: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CASE WHEN id GLOB '[0-9][0-9][0-9][0-9]' THEN id WHEN id GLOB '[0-9][0-9]' THEN '00' || id END AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id IS NOT id;
reject: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CASE WHEN id <> '' THEN substr('0000' || id, -4) END AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id IS NOT id;
reply: The empty one is right now. 10044 has lost its first digit and become 0044, and that is another band. Test the length before you cut.
reject: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CASE WHEN length(id) <= 4 THEN substr('0000' || id, -4) END AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id IS NOT id;
reply: The long one is right now. But the empty text has become 0000, a band that nobody knows.
reject: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CAST(id AS INTEGER) AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id IS NOT id;
reply: A number cannot hold zeros in front. Work with the text.
reject: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CASE WHEN length(id) = 2 THEN substr('0000' || id, -4) END AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id IS NOT id;
reply: 0007 was a good id, and now it is NULL. An id that has its four digits must pass your test, too.
reject: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id END AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id IS NOT id;
reply: 0007 was a good id, and now it is NULL. An id that has its four digits must pass your test, too.
reject: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CASE WHEN id <> '' AND length(id) <= 4 THEN substr('0000' || id, -4) END AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id <> id;
reply: The lines 11 and 12 are gone, because <> with a NULL never says yes. Write IS NOT again.
reject: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id IS NOT id;
reply: ELSE id keeps what the rule cannot mend. 10044 and the empty one must become NULL.
reject: SELECT 8, '44', '0044' UNION ALL SELECT 11, '10044', NULL UNION ALL SELECT 12, '', NULL UNION ALL SELECT 13, '58', '0058';
reply: The ids are right. Now let the query mend them, starting from raw_cards.
reject: WITH typed AS (SELECT line, id FROM raw_cards UNION ALL VALUES (11, '10044'), (12, ''), (13, '58')), fixed AS (SELECT line, id, CASE WHEN id = '44' THEN '0044' WHEN line < 11 THEN id END AS new_id FROM typed) SELECT line, id, new_id FROM fixed WHERE new_id IS NOT id;
reply: That mends one card by name. But 58 is too short as well: pad every id that the rule can mend.
needs: The ids are right. Now let the query mend them, starting from raw_cards.
  FROM raw_cards
expect:
  8 | 44 | 0044
  11 | 10044 | NULL
  12 |  | NULL
  13 | 58 | 0058
```
```spot sql id=s-lockers
prompt: The lockers at the station have three or four digits. 712 and 0712 are two lockers, and this query counts one. Which line needs a repair?
code:
  WITH lockers(id) AS (VALUES
    ('712'), ('0712'))
  SELECT COUNT(DISTINCT
    substr('0000' || id, -4)
  ) AS n
  FROM lockers;
answer: 4
fixed: id
because: wrong result
output:
  2
```
# clean.lookalikes
```python body id=four-strangers
import unicodedata
ref = 'H102'
for odd in ('H102\u00a0',
            'H10\uff12',
            'H102\u200b',
            'H1O2'):
    nice = unicodedata.normalize(
        'NFKC', odd).strip()
    print(ascii(odd), nice == ref)
```
```output
'H102\xa0' True
'H10\uff12' True
'H102\u200b' False
'H1O2' False
```
```cell python id=mend-the-ref
task: Finish clean_ref. Cut the spaces, use capitals, and read an O among the digits as 0. If the result is not an H and three digits, return None.
code:
  import re

  def clean_ref(text):
      ref = text.strip()
      return ref

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
key:
  import re

  def clean_ref(text):
      ref = text.strip().upper()
      ref = ref[:1] + ref[1:].replace('O', '0')
      if re.fullmatch('H[0-9]{3}', ref):
          return ref
      return None

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
accept:
  import re

  def clean_ref(text):
      ref = text.strip().upper()
      ref = ref[:1] + ref[1:].replace('O', '0')
      if re.fullmatch('H[0-9]{3}', ref):
          return ref
      return None

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(f'{ascii(text)} {ascii(clean_ref(text))}')
reject:
  import re

  def clean_ref(text):
      ref = text.strip().upper()
      ref = ref[:1] + ref[1:].replace('O', '0')
      if re.match('H[0-9]{3}', ref):
          return ref
      return None

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
reply: match looks at the start only, so H1031 slips through. fullmatch wants the whole text to fit.
reject:
  import re

  def clean_ref(text):
      ref = text.strip().upper()
      if re.fullmatch('H[0-9]{3}', ref):
          return ref
      return None

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
reply: H1O3 is lost. Among the digits, an O can only be a 0.
reject:
  import re

  def clean_ref(text):
      ref = text.strip().upper().replace('O', '0')
      return ref[:4]

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
reply: Cutting H1031 to four signs makes it H103, and that is another hire. That is a guess.
reject:
  import re

  def clean_ref(text):
      ref = text.strip().upper()
      ref = ref[:1] + ref[1:].replace('O', '0')
      if re.fullmatch('H[0-9]{3}', ref):
          return ref
      return 'None'

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
reply: In quotes, None is a text of four letters. Without them it is the real nothing.
reject:
  import re

  def clean_ref(text):
      ref = text.strip().upper()
      ref = ref[0] + ref[1:].replace('O', '0')
      if re.fullmatch('H[0-9]{3}', ref):
          return ref
      return None

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
reply: The empty text has no first sign, so ref[0] stops there. ref[:1] takes one sign if there is one.
reject:
  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  answers = ["'H102'", "'H106'", "'H103'", None, None, None, "'H102'",
               "'H110'"]
  for text, answer in zip(texts, answers):
      print(ascii(text),
            answer)
reply: The output is right. Now let clean_ref make it: put the loop at the end back as it was.
reject:
  import re

  def clean_ref(text):
      ref = text.strip().upper()
      ref = ref[:1] + ref[1:].replace('O', '0')
      if re.fullmatch('H[0-9]{3}' ref):
          return ref
      return None

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
reply: A comma is missing between the pattern and the text.
reject:
  import re

  def clean_ref(text):
      ref = text.strip().upper()
      ref = ref.replace('H1O3', 'H103')
      if re.fullmatch('H[0-9]{3}', ref):
          return ref
      return None

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  for text in texts:
      print(ascii(text),
            ascii(clean_ref(text)))
reply: That mends one ref by name. But H11O has an O among its digits, too: make every one of them a 0.
reject:
  def clean_ref(text):
      return text

  texts = ['H102', 'h106 ', 'H1O3',
           '', 'H1031', 'Horn',
           'H102\u00a0', 'H11O']
  answers = ["'H102'", "'H106'", "'H103'", None, None, None, "'H102'", "'H110'"]
  for text, answer in zip(texts, answers):
      print(ascii(text), answer)
reply: The output is right. Now let clean_ref make it: put the loop at the end back as it was.
needs: The output is right. Now let clean_ref make it: put the loop at the end back as it was.
  def clean_ref(
needs: The output is right. Now let clean_ref make it: put the loop at the end back as it was.
  in texts
expect:
  'H102' 'H102'
  'h106 ' 'H106'
  'H1O3' 'H103'
  '' None
  'H1031' None
  'Horn' None
  'H102\xa0' 'H102'
  'H11O' 'H110'
```
# clean.dates
Snowflake, for the expert (F2): TRY_TO_DATE(x, 'DD/MM/YYYY') gives NULL for a text that it cannot read; without the format the session parameter DATE_INPUT_FORMAT decides, and its default AUTO reads slashes month first. Open: whether 31/02/2026 gives NULL, so the text does not claim it. Read in the documentation, not run: functions/try_to_date, date-time-input-output. FACTS.md 7.
```python body id=two-readings
from datetime import datetime
text = '03/04/2026'
for form in ('%d/%m/%Y',
             '%m/%d/%Y'):
    day = datetime.strptime(
        text, form)
    print(day.date())
```
```output
2026-04-03
2026-03-04
```
```cell python id=desk-days
task: The Desk writes the day first. Read the column `out` in desk.csv. Print the ref and the text of each day that does not exist, and then the number of good ones.
code:
  import csv
  from datetime import datetime
  good = 0
  with open('desk.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(f):
          day = datetime.strptime(
              r['out'], '%d/%m/%Y')
          good += 1
  print(good, 'good')
key:
  import csv
  from datetime import datetime
  good = 0
  with open('desk.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(f):
          try:
              day = datetime.strptime(
                  r['out'], '%d/%m/%Y')
              good += 1
          except ValueError:
              print(r['ref'], r['out'])
  print(good, 'good')
reject:
  import csv
  from datetime import datetime
  good = 0
  with open('desk.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(f):
          try:
              day = datetime.strptime(
                  r['out'], '%m/%d/%Y')
              good += 1
          except ValueError:
              print(r['ref'], r['out'])
  print(good, 'good')
reply: Month first, six days fail. Six of the other seven are wrong now, and say nothing.
reject:
  import csv
  from datetime import datetime
  good = 0
  with open('desk.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(f):
          try:
              day = datetime.strptime(
                  r['out'], '%d/%m/%Y')
          except ValueError:
              print(r['ref'], r['out'])
          good += 1
  print(good, 'good')
reply: The bad day is counted as good too. Move the counting into the try.
reject:
  import csv
  from datetime import datetime
  good = 0
  with open('desk.csv',
            encoding='utf-8',
            newline='') as f:
      try:
          for r in csv.DictReader(f):
              day = datetime.strptime(
                  r['out'], '%d/%m/%Y')
              good += 1
      except ValueError:
          print(r['ref'], r['out'])
  print(good, 'good')
reply: The loop ends at the bad day, so the hires behind it are never read. Put the try inside the loop.
reject:
  print('H109 31/02/2026')
  print('12 good')
reply: The lines are right. Now let the program find them in desk.csv.
needs: The lines are right. Now let the program find them in desk.csv.
  'desk.csv'
expect:
  H109 31/02/2026
  12 good
```
```sql body id=p-over-twelve
WITH some(ref, out) AS (VALUES
  ('H105', '10/03/2026'),
  ('H107', '17/03/2026'),
  ('H101', '02/03/2026'))
SELECT ref FROM some
WHERE CAST(substr(out, 1, 2)
  AS INTEGER) > 12;
```
```output
ref
----
H107
```
```sql body id=sqlite-rolls
WITH iso AS (
  SELECT ref,
    substr(out, 7) || '-' ||
    substr(out, 4, 2) || '-' ||
    substr(out, 1, 2) AS day
  FROM raw_desk)
SELECT ref, day,
  date(day) AS read_as,
  date(day) IS day AS same
FROM iso
WHERE ref IN ('H109', 'H110');
```
```output
ref  | day        | read_as    | same
-----+------------+------------+-----
H109 | 2026-02-31 | 2026-03-03 | 0
H110 | 2026-03-24 | 2026-03-24 | 1
```
# clean.moments
Snowflake, for the expert (F2): CONVERT_TIMEZONE('UTC', zone, t)::DATE gives the day of a zone, summer time included. The form with three arguments wants a timestamp without a zone (TIMESTAMP_NTZ); one that carries a zone goes with two, CONVERT_TIMEZONE(zone, t). Read in the documentation, not run: functions/convert_timezone. FACTS.md 7.
```sql body id=late-van
SELECT substr(left_at, 12)
    AS left_at,
  date(left_at) AS utc_day,
  date(left_at, '+1 hour')
    AS our_day
FROM raw_store
WHERE scan = '504';
```
```output
left_at | utc_day    | our_day
--------+------------+-----------
23:20Z  | 2026-03-05 | 2026-03-06
```
```cell sql id=may-nights
task: In May our clock is two hours ahead of UTC. A late scan comes in first. Show the scans in raw_store_may whose own day is not the UTC day: scan, UTC day, our day.
code:
  INSERT INTO raw_store_may VALUES
    (14, '613', '',
     '2026-05-29T22:30Z', '1');
  SELECT scan,
    date(left_at) AS utc_day,
    date(left_at, '+1 hour')
      AS our_day
  FROM raw_store_may;
key:
  INSERT INTO raw_store_may VALUES
    (14, '613', '',
     '2026-05-29T22:30Z', '1');
  SELECT scan,
    date(left_at) AS utc_day,
    date(left_at, '+2 hours')
      AS our_day
  FROM raw_store_may
  WHERE date(left_at)
    <> date(left_at, '+2 hours');
reject: INSERT INTO raw_store_may VALUES (14, '613', '', '2026-05-29T22:30Z', '1'); SELECT scan, date(left_at), date(left_at, '+1 hour') FROM raw_store_may WHERE date(left_at) <> date(left_at, '+1 hour');
reply: Nothing at all? One hour is for winter. In May it is two.
reject: INSERT INTO raw_store_may VALUES (14, '613', '', '2026-05-29T22:30Z', '1'); SELECT scan, date(left_at), date(left_at, '-2 hours') FROM raw_store_may WHERE date(left_at) <> date(left_at, '-2 hours');
reply: Our clock is ahead of UTC, so the hours are added.
reject: INSERT INTO raw_store_may VALUES (14, '613', '', '2026-05-29T22:30Z', '1'); SELECT scan, date(left_at), date(left_at, '+2h') FROM raw_store_may WHERE date(left_at) <> date(left_at, '+2h');
reply: SQLite does not know that shift, and gives NULL. Write the word out, as in +1 hour.
reject: INSERT INTO raw_store_may VALUES (14, '613', '', '2026-05-29T22:30Z', '1'); SELECT scan, date(left_at), date(left_at, '+2 hours') FROM raw_store_may WHERE scan = '602';
reply: That names the scan by hand, and the late one is missing. Compare the two days.
reject: SELECT '602', '2026-05-04', '2026-05-05' UNION ALL SELECT '613', '2026-05-29', '2026-05-30';
reply: The rows are right. Now let the query find them in raw_store_may.
needs: The rows are right. Now let the query find them in raw_store_may.
  FROM raw_store_may
expect:
  602 | 2026-05-04 | 2026-05-05
  613 | 2026-05-29 | 2026-05-30
```
```sql body id=p-last-day
SELECT '2026-03-31T10:05Z'
  BETWEEN '2026-03-01'
  AND '2026-03-31'
    AS is_in_march;
```
```output
is_in_march
-----------
0
```
# clean.blanks
Snowflake, for the expert (F2): COPY INTO turns an empty CSV field into NULL, unless EMPTY_FIELD_AS_NULL says otherwise. Read in the documentation, not run: sql/copy-into-table. FACTS.md 7.
```sql body id=what-is-nothing
WITH fees(n) AS (
  VALUES (10), (NULL),
    (NULL), (20))
SELECT AVG(n) AS known,
  AVG(COALESCE(n, 0))
    AS with_zeros
FROM fees;
```
```output
known | with_zeros
------+-----------
15    | 7.5
```
```cell sql id=who-has-a-phone
task: Count the cards in raw_cards, and those with a real phone. Three texts stand for nothing here: an empty one, n/a and a dash.
code:
  SELECT COUNT(*), COUNT(phone)
  FROM raw_cards;
key:
  SELECT COUNT(*),
    COUNT(CASE WHEN phone
      NOT IN ('', 'n/a', '-')
      THEN phone END)
  FROM raw_cards;
accept: SELECT COUNT(*), COUNT(NULLIF(NULLIF(NULLIF(phone, ''), 'n/a'), '-')) FROM raw_cards;
reject: SELECT COUNT(*), COUNT(NULLIF(phone, '')) FROM raw_cards;
reply: The empty one is gone. n/a and the dash still count as phones.
reject: SELECT COUNT(*), COUNT(phone) FROM raw_cards WHERE phone NOT IN ('', 'n/a', '-');
reply: The WHERE drops the cards too. Keep all cards, and count two ways.
reject: SELECT 9, 5;
reply: Both numbers are right. Now let the query count them in raw_cards.
needs: Both numbers are right. Now let the query count them in raw_cards.
  FROM raw_cards
expect:
  9 | 5
```
# clean.doubles
```sql body id=same-twice
SELECT ref,
  MIN(line) AS first_line,
  COUNT(*) AS n
FROM raw_desk
GROUP BY ref, band, out, back,
  pieces, fee
HAVING COUNT(*) > 1;
```
```output
ref  | first_line | n
-----+------------+--
H105 | 6          | 2
```
```cell sql id=true-copies
task: Three new cards come in first. Which cards stand in raw_cards twice now, the same in every column but the line? Show the id and how often.
code:
  INSERT INTO raw_cards
    (line, id, name, phone, changed)
  VALUES
    (11, '0007',
     'Dapplewick School',
     '555-0101', '2026-03-01'),
    (12, '0058',
     'Pike, Perch and Sons',
     '555-0115', '2025-12-08'),
    (13, '0031',
     'Little Thunder Brass',
     'n/a', '2026-01-30');
  SELECT id, COUNT(*)
  FROM raw_cards
  GROUP BY id;
key:
  INSERT INTO raw_cards
    (line, id, name, phone, changed)
  VALUES
    (11, '0007',
     'Dapplewick School',
     '555-0101', '2026-03-01'),
    (12, '0058',
     'Pike, Perch and Sons',
     '555-0115', '2025-12-08'),
    (13, '0031',
     'Little Thunder Brass',
     'n/a', '2026-01-30');
  SELECT id, COUNT(*)
  FROM raw_cards
  GROUP BY id, name, phone, changed
  HAVING COUNT(*) > 1;
reject: INSERT INTO raw_cards (line, id, name, phone, changed) VALUES (11, '0007', 'Dapplewick School', '555-0101', '2026-03-01'), (12, '0058', 'Pike, Perch and Sons', '555-0115', '2025-12-08'), (13, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); SELECT id, COUNT(*) FROM raw_cards GROUP BY id HAVING COUNT(*) > 1;
reply: 0012 has two cards with different phones. Those are two versions, not copies.
reject: INSERT INTO raw_cards (line, id, name, phone, changed) VALUES (11, '0007', 'Dapplewick School', '555-0101', '2026-03-01'), (12, '0058', 'Pike, Perch and Sons', '555-0115', '2025-12-08'), (13, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); SELECT id, COUNT(*) FROM raw_cards GROUP BY id, name, phone HAVING COUNT(*) > 1;
reply: The two cards of the school are from different days, so they are no copies. Compare the column changed as well.
reject: INSERT INTO raw_cards (line, id, name, phone, changed) VALUES (11, '0007', 'Dapplewick School', '555-0101', '2026-03-01'), (12, '0058', 'Pike, Perch and Sons', '555-0115', '2025-12-08'), (13, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); SELECT id, COUNT(*) FROM raw_cards GROUP BY line, id, name, phone, changed HAVING COUNT(*) > 1;
reply: Every line has a number of its own, so with line no two rows are equal.
reject: INSERT INTO raw_cards (line, id, name, phone, changed) VALUES (11, '0007', 'Dapplewick School', '555-0101', '2026-03-01'), (12, '0058', 'Pike, Perch and Sons', '555-0115', '2025-12-08'), (13, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); SELECT id, COUNT(*) FROM raw_cards GROUP BY id, changed HAVING COUNT(*) > 1;
reply: The two cards of 0058 have different phones, so they are no copies. Compare the column phone as well.
reject: INSERT INTO raw_cards (line, id, name, phone, changed) VALUES (11, '0007', 'Dapplewick School', '555-0101', '2026-03-01'), (12, '0058', 'Pike, Perch and Sons', '555-0115', '2025-12-08'), (13, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); SELECT id, COUNT(*) FROM raw_cards WHERE id = '0103';
reply: That asks for one band by its number. Make piles of all cards, and let the query find the copies.
reject: INSERT INTO raw_cards (line, id, name, phone, changed) VALUES (11, '0007', 'Dapplewick School', '555-0101', '2026-03-01'), (12, '0058', 'Pike, Perch and Sons', '555-0115', '2025-12-08'), (13, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); SELECT * FROM raw_cards;
reply: Those are all the cards. Put equal ones into one pile first, with GROUP BY.
reject: SELECT '0031', 2 UNION ALL SELECT '0103', 2;
reply: Both cards are right. Now let the query find them in raw_cards.
reject: INSERT INTO raw_cards (line, id, name, phone, changed) VALUES (13, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); SELECT id, COUNT(*) FROM raw_cards GROUP BY id, changed HAVING COUNT(*) > 1;
reply: Both cards are right. But the three new ones have to come in as they were: two of them are there to test your rule.
needs: Both cards are right. Now let the query find them in raw_cards.
  FROM raw_cards
needs: Both cards are right. But the three new ones have to come in as they were: two of them are there to test your rule.
  (11, '0007',
   'Dapplewick School',
   '555-0101', '2026-03-01'),
  (12, '0058',
   'Pike, Perch and Sons',
   '555-0115', '2025-12-08'),
  (13, '0031',
expect:
  0031 | 2
  0103 | 2
```
```sql body id=p-two-trips
SELECT COUNT(*) AS trips,
  COUNT(DISTINCT ref) AS refs
FROM raw_store
WHERE ref = 'H105';
```
```output
trips | refs
------+-----
2     | 1
```
# clean.versions
Snowflake, for the expert (F2): QUALIFY ROW_NUMBER() OVER (...) = 1 tests the number in the same query. Read in the documentation, not run: constructs/qualify. FACTS.md 7.
```sql body id=newest-first
SELECT line, id, phone, changed,
  ROW_NUMBER() OVER (
    PARTITION BY id
    ORDER BY changed DESC,
      line DESC
  ) AS n
FROM raw_cards
WHERE id IN ('0012', '0103');
```
```output
line | id   | phone    | changed    | n
-----+------+----------+------------+--
4    | 0012 | 555-0120 | 2026-02-19 | 1
3    | 0012 | 555-0102 | 2025-11-03 | 2
10   | 0103 | -        | 2026-02-25 | 1
9    | 0103 | -        | 2026-02-25 | 2
```
```cell sql id=one-card-each
task: A late card comes in first. Keep the newest card of each band, with its repaired id. If two are equally new, keep the later line. Show id and line, sorted by id.
code:
  INSERT INTO raw_cards VALUES
    (11, '58',
     'Pike, Perch and Sons',
     '555-0115', '2026-03-03');
  WITH numbered AS (
    SELECT line, id,
      ROW_NUMBER() OVER (
        PARTITION BY id
        ORDER BY changed) AS n
    FROM raw_cards)
  SELECT id, line
  FROM numbered
  WHERE n = 1
  ORDER BY id;
key:
  INSERT INTO raw_cards VALUES
    (11, '58',
     'Pike, Perch and Sons',
     '555-0115', '2026-03-03');
  WITH fixed AS (
    SELECT line, changed,
      CASE WHEN id GLOB '[0-9][0-9]'
        THEN '00' || id
        ELSE id END AS id
    FROM raw_cards),
  numbered AS (
    SELECT line, id,
      ROW_NUMBER() OVER (
        PARTITION BY id
        ORDER BY changed DESC,
          line DESC) AS n
    FROM fixed)
  SELECT id, line
  FROM numbered
  WHERE n = 1
  ORDER BY id;
reject: INSERT INTO raw_cards VALUES (11, '58', 'Pike, Perch and Sons', '555-0115', '2026-03-03'); WITH numbered AS (SELECT line, id, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM raw_cards) SELECT id, line FROM numbered WHERE n = 1 ORDER BY id;
reply: 44 and 0044 are one band. Repair the id first, then number the cards.
reject: INSERT INTO raw_cards VALUES (11, '58', 'Pike, Perch and Sons', '555-0115', '2026-03-03'); WITH fixed AS (SELECT line, changed, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS id FROM raw_cards), numbered AS (SELECT line, id, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed, line DESC) AS n FROM fixed) SELECT id, line FROM numbered WHERE n = 1 ORDER BY id;
reply: That keeps the oldest. Turn the days round with DESC.
reject: INSERT INTO raw_cards VALUES (11, '58', 'Pike, Perch and Sons', '555-0115', '2026-03-03'); WITH fixed AS (SELECT line, changed, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS id FROM raw_cards), numbered AS (SELECT line, id, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line) AS n FROM fixed) SELECT id, line FROM numbered WHERE n = 1 ORDER BY id;
reply: Nearly. The two cards of 0103 are equally new, and the task wants the later line.
reject: INSERT INTO raw_cards VALUES (11, '58', 'Pike, Perch and Sons', '555-0115', '2026-03-03'); WITH numbered AS (SELECT line, substr('0000' || id, -4) AS id, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM raw_cards) SELECT id, line FROM numbered WHERE n = 1 ORDER BY id;
reply: 0044 is there twice: you counted by the old id. Repair it one step earlier, then count.
reject: INSERT INTO raw_cards VALUES (11, '58', 'Pike, Perch and Sons', '555-0115', '2026-03-03'); WITH fixed AS (SELECT line, changed, CASE WHEN id = '44' THEN '0044' ELSE id END AS id FROM raw_cards), numbered AS (SELECT line, id, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM fixed) SELECT id, line FROM numbered WHERE n = 1 ORDER BY id;
reply: That mends 44 alone, by hand, and the late card says 58. Write the rule: two digits get two zeros.
reject: SELECT '0007', 2 UNION ALL SELECT '0012', 4 UNION ALL SELECT '0031', 5 UNION ALL SELECT '0044', 6 UNION ALL SELECT '0058', 11 UNION ALL SELECT '0103', 10;
reply: The cards are right. Now let the query choose them from raw_cards.
reject: INSERT INTO raw_cards VALUES (11, '0058', 'Pike, Perch and Sons', '555-0115', '2026-03-03'); WITH fixed AS (SELECT line, changed, CASE WHEN id = '44' THEN '0044' ELSE id END AS id FROM raw_cards), numbered AS (SELECT line, id, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM fixed) SELECT id, line FROM numbered WHERE n = 1 ORDER BY id;
reply: The cards are right. But the late one has to come in as it was, with the id 58: it is there to test your rule.
needs: The cards are right. Now let the query choose them from raw_cards.
  FROM raw_cards
needs: The cards are right. But the late one has to come in as it was, with the id 58: it is there to test your rule.
  (11, '58',
expect:
  0007 | 2
  0012 | 4
  0031 | 5
  0044 | 6
  0058 | 11
  0103 | 10
```
# clean.layers
```sql body id=staged-lines
CREATE TABLE staged AS
SELECT line,
  upper(trim(ref)) AS ref,
  CASE WHEN band GLOB '[0-9][0-9]'
    THEN '00' || band
    ELSE band END AS band,
  substr(out, 7) || '-' ||
    substr(out, 4, 2) || '-' ||
    substr(out, 1, 2) AS out
FROM raw_desk;
SELECT line, ref, band, out
FROM staged
WHERE line IN (5, 8, 11, 12);
```
```output
line | ref  | band | out
-----+------+------+-----------
5    | H104 | 0012 | 2026-03-06
8    | H106 | 0044 | 2026-03-12
11   | H109 | 0007 | 2026-02-31
12   | H110 | 0999 | 2026-03-24
```
```cell sql id=raw-to-clean
task: desk_staged holds the 13 lines of March, repaired, and a late line comes in first. A day that does not exist has its reason already. Give the reason no such band to each line whose band has no row in cards. A card has its number in the column id. The answer must be 10 clean hires, and then every other line with its reason.
code:
  INSERT INTO desk_staged VALUES
    (15, 'H118', '0090',
     '2026-03-31', NULL, 1, 1500);
  CREATE TABLE judged AS
  SELECT *, CASE
      WHEN date(out) IS NOT out
        THEN 'no such day'
    END AS reason
  FROM desk_staged;
  CREATE TABLE clean_desk AS
  SELECT MIN(line) AS line, ref,
    band, out, back, pieces, cents
  FROM judged
  WHERE reason IS NULL
  GROUP BY ref, band, out, back,
    pieces, cents;
  CREATE TABLE put_aside AS
  SELECT line, ref,
    COALESCE(reason, 'exact copy')
      AS reason
  FROM judged
  WHERE line NOT IN (
    SELECT line FROM clean_desk);
  SELECT COUNT(*) FROM clean_desk;
  SELECT line, ref, reason
  FROM put_aside;
key:
  INSERT INTO desk_staged VALUES
    (15, 'H118', '0090',
     '2026-03-31', NULL, 1, 1500);
  CREATE TABLE judged AS
  SELECT *, CASE
      WHEN date(out) IS NOT out
        THEN 'no such day'
      WHEN NOT EXISTS (
        SELECT 1 FROM cards c
        WHERE c.id = band)
        THEN 'no such band'
    END AS reason
  FROM desk_staged;
  CREATE TABLE clean_desk AS
  SELECT MIN(line) AS line, ref,
    band, out, back, pieces, cents
  FROM judged
  WHERE reason IS NULL
  GROUP BY ref, band, out, back,
    pieces, cents;
  CREATE TABLE put_aside AS
  SELECT line, ref,
    COALESCE(reason, 'exact copy')
      AS reason
  FROM judged
  WHERE line NOT IN (
    SELECT line FROM clean_desk);
  SELECT COUNT(*) FROM clean_desk;
  SELECT line, ref, reason
  FROM put_aside;
accept: INSERT INTO desk_staged VALUES (15, 'H118', '0090', '2026-03-31', NULL, 1, 1500); CREATE TABLE judged AS SELECT *, CASE WHEN date(out) IS NOT out THEN 'no such day' WHEN band NOT IN (SELECT id FROM cards) THEN 'no such band' END AS reason FROM desk_staged; CREATE TABLE clean_desk AS SELECT MIN(line) AS line, ref, band, out, back, pieces, cents FROM judged WHERE reason IS NULL GROUP BY ref, band, out, back, pieces, cents; CREATE TABLE put_aside AS SELECT line, ref, COALESCE(reason, 'exact copy') AS reason FROM judged WHERE line NOT IN ( SELECT line FROM clean_desk); SELECT COUNT(*) FROM clean_desk; SELECT line, ref, reason FROM put_aside;
reject: INSERT INTO desk_staged VALUES (15, 'H118', '0090', '2026-03-31', NULL, 1, 1500); CREATE TABLE judged AS SELECT *, CASE WHEN date(out) IS NOT out THEN 'no such day' END AS reason FROM desk_staged; CREATE TABLE clean_desk AS SELECT MIN(line) AS line, ref, band, out, back, pieces, cents FROM judged WHERE reason IS NULL AND ref <> 'H110' GROUP BY ref, band, out, back, pieces, cents; CREATE TABLE put_aside AS SELECT line, ref, COALESCE(reason, 'exact copy') AS reason FROM judged WHERE line NOT IN ( SELECT line FROM clean_desk); SELECT COUNT(*) FROM clean_desk; SELECT line, ref, reason FROM put_aside;
reply: H110 has no reason, so the report calls it a copy. Say in the CASE what is wrong with it.
reject: INSERT INTO desk_staged VALUES (15, 'H118', '0090', '2026-03-31', NULL, 1, 1500); CREATE TABLE judged AS SELECT *, CASE WHEN date(out) IS NOT out THEN 'no such day' WHEN NOT EXISTS ( SELECT 1 FROM cards c WHERE c.id = band) THEN 'no such band' END AS reason FROM desk_staged; CREATE TABLE clean_desk AS SELECT line, ref, band, out, back, pieces, cents FROM judged WHERE reason IS NULL ; CREATE TABLE put_aside AS SELECT line, ref, COALESCE(reason, 'exact copy') AS reason FROM judged WHERE line NOT IN ( SELECT line FROM clean_desk); SELECT COUNT(*) FROM clean_desk; SELECT line, ref, reason FROM put_aside;
reply: The bands are right. But 11 are clean, because H105 stands there twice. Keep the GROUP BY.
reject: INSERT INTO desk_staged VALUES (15, 'H118', '0090', '2026-03-31', NULL, 1, 1500); CREATE TABLE judged AS SELECT *, CASE WHEN date(out) IS NOT out THEN 'no such day' WHEN NOT EXISTS (SELECT 1 FROM cards WHERE band = band) THEN 'no such band' END AS reason FROM desk_staged; CREATE TABLE clean_desk AS SELECT MIN(line) AS line, ref, band, out, back, pieces, cents FROM judged WHERE reason IS NULL GROUP BY ref, band, out, back, pieces, cents; CREATE TABLE put_aside AS SELECT line, ref, COALESCE(reason, 'exact copy') AS reason FROM judged WHERE line NOT IN ( SELECT line FROM clean_desk); SELECT COUNT(*) FROM clean_desk; SELECT line, ref, reason FROM put_aside;
reply: cards has no column band, so SQLite compares the line with itself. The number of a card is its id.
reject: INSERT INTO desk_staged VALUES (15, 'H118', '0090', '2026-03-31', NULL, 1, 1500); CREATE TABLE judged AS SELECT *, CASE WHEN date(out) IS NOT out THEN 'no such day' WHEN band NOT IN (SELECT band FROM cards) THEN 'no such band' END AS reason FROM desk_staged; CREATE TABLE clean_desk AS SELECT MIN(line) AS line, ref, band, out, back, pieces, cents FROM judged WHERE reason IS NULL GROUP BY ref, band, out, back, pieces, cents; CREATE TABLE put_aside AS SELECT line, ref, COALESCE(reason, 'exact copy') AS reason FROM judged WHERE line NOT IN ( SELECT line FROM clean_desk); SELECT COUNT(*) FROM clean_desk; SELECT line, ref, reason FROM put_aside;
reply: cards has no column band, so SQLite compares the line with itself. The number of a card is its id.
reject: INSERT INTO desk_staged VALUES (15, 'H118', '0090', '2026-03-31', NULL, 1, 1500); CREATE TABLE judged AS SELECT *, CASE WHEN date(out) IS NOT out THEN 'no such day' WHEN ref = 'H110' THEN 'no such band' END AS reason FROM desk_staged; CREATE TABLE clean_desk AS SELECT MIN(line) AS line, ref, band, out, back, pieces, cents FROM judged WHERE reason IS NULL GROUP BY ref, band, out, back, pieces, cents; CREATE TABLE put_aside AS SELECT line, ref, COALESCE(reason, 'exact copy') AS reason FROM judged WHERE line NOT IN ( SELECT line FROM clean_desk); SELECT COUNT(*) FROM clean_desk; SELECT line, ref, reason FROM put_aside;
reply: That names one line by hand, and the late one slips through. Ask the table cards.
reject: INSERT INTO desk_staged VALUES (15, 'H118', '0090', '2026-03-31', NULL, 1, 1500); CREATE TABLE judged AS SELECT *, CASE WHEN date(out) IS NOT out THEN 'no such day' WHEN band = '0999' THEN 'no such band' END AS reason FROM desk_staged; CREATE TABLE clean_desk AS SELECT MIN(line) AS line, ref, band, out, back, pieces, cents FROM judged WHERE reason IS NULL GROUP BY ref, band, out, back, pieces, cents; CREATE TABLE put_aside AS SELECT line, ref, COALESCE(reason, 'exact copy') AS reason FROM judged WHERE line NOT IN ( SELECT line FROM clean_desk); SELECT COUNT(*) FROM clean_desk; SELECT line, ref, reason FROM put_aside;
reply: That names one line by hand, and the late one slips through. Ask the table cards.
reject: SELECT 10; SELECT 7, 'H105', 'exact copy' UNION ALL SELECT 11, 'H109', 'no such day' UNION ALL SELECT 12, 'H110', 'no such band' UNION ALL SELECT 15, 'H118', 'no such band';
reply: The report is right. Now let the program make it from desk_staged.
reject: INSERT INTO desk_staged VALUES (15, 'H118', '0090', '2026-03-31', NULL, 1, 1500); CREATE TABLE judged AS SELECT *, CASE WHEN date(out) IS NOT out THEN 'no such day' WHEN band IN ('0999', '0090') THEN 'no such band' END AS reason FROM desk_staged; CREATE TABLE clean_desk AS SELECT MIN(line) AS line, ref, band, out, back, pieces, cents FROM judged WHERE reason IS NULL GROUP BY ref, band, out, back, pieces, cents; CREATE TABLE put_aside AS SELECT line, ref, COALESCE(reason, 'exact copy') AS reason FROM judged WHERE line NOT IN (SELECT line FROM clean_desk); SELECT COUNT(*) FROM clean_desk; SELECT line, ref, reason FROM put_aside;
reply: The report is right, but only for these lines. Ask the table cards which bands there are, and it will be right next month, too.
needs: The report is right. Now let the program make it from desk_staged.
  FROM desk_staged
needs: The report is right, but only for these lines. Ask the table cards which bands there are, and it will be right next month, too.
  cards
expect:
  10
  7 | H105 | exact copy
  11 | H109 | no such day
  12 | H110 | no such band
  15 | H118 | no such band
```
# clean.workshop
```sql body id=nephews-lines
SELECT line, no, piano,
  start, price
FROM raw_ludlam
WHERE line >= 5;
```
```output
line | no | piano | start     | price
-----+----+-------+-----------+------
5    | 10 | P04   | 3/16/2026 | 38,00
6    | 10 | P04   | 3/18/2026 | 38,00
7    | 11 | P1    | 3/23/2026 | 45,50
8    | 12 | P05   |           | 41,00
9    | 13 | P06   | 3/32/2026 | 60,00
10   | 14 | P02   | 3/30/2026 | free
```
```cell sql id=ws3-tidy
task: Repair the texts of raw_ludlam. Two late lines come in first. A piano with one digit has lost a zero. Any other form stays as it is: nobody may guess. Customers lose the spaces around them. Show the lines where something changed: no, piano, customer, and the length of the customer.
code:
  INSERT INTO raw_ludlam VALUES
    (11, '15', 'P105', 'Edda Voss',
     '4/2/2026', '38,00'),
    (12, '16', 'P7', 'Rosa Tamm',
     '4/3/2026', '45,50');
  SELECT no, piano, customer,
    length(customer) AS signs
  FROM raw_ludlam;
key:
  INSERT INTO raw_ludlam VALUES
    (11, '15', 'P105', 'Edda Voss',
     '4/2/2026', '38,00'),
    (12, '16', 'P7', 'Rosa Tamm',
     '4/3/2026', '45,50');
  WITH fixed AS (
    SELECT *,
      CASE WHEN piano GLOB 'P[0-9]'
        THEN 'P0' || substr(piano, 2)
        ELSE piano END AS p,
      trim(customer) AS c
    FROM raw_ludlam)
  SELECT no, p, c, length(c)
  FROM fixed
  WHERE p <> piano OR c <> customer;
accept: INSERT INTO raw_ludlam VALUES (11, '15', 'P105', 'Edda Voss', '4/2/2026', '38,00'), (12, '16', 'P7', 'Rosa Tamm', '4/3/2026', '45,50'); SELECT no, CASE WHEN piano GLOB 'P[0-9]' THEN 'P0' || substr(piano, 2) ELSE piano END, trim(customer), length(trim(customer)) FROM raw_ludlam WHERE piano GLOB 'P[0-9]' OR customer <> trim(customer);
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P105', 'Edda Voss', '4/2/2026', '38,00'), (12, '16', 'P7', 'Rosa Tamm', '4/3/2026', '45,50'); WITH fixed AS (SELECT *, 'P' || substr('00' || substr(piano, 2), -2) AS p, trim(customer) AS c FROM raw_ludlam) SELECT no, p, c, length(c) FROM fixed WHERE p <> piano OR c <> customer;
reply: P105 has become P05, and that is another piano. Mend only what has one digit: see 3.2, The lost zeros.
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P105', 'Edda Voss', '4/2/2026', '38,00'), (12, '16', 'P7', 'Rosa Tamm', '4/3/2026', '45,50'); SELECT no, piano, trim(customer), length(trim(customer)) FROM raw_ludlam WHERE trim(customer) <> customer;
reply: The spaces are gone. Some pianos have lost a zero, too.
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P105', 'Edda Voss', '4/2/2026', '38,00'), (12, '16', 'P7', 'Rosa Tamm', '4/3/2026', '45,50'); WITH fixed AS (SELECT *, CASE WHEN piano GLOB 'P[0-9]' THEN 'P0' || substr(piano, 2) ELSE piano END AS p, trim(customer) AS c FROM raw_ludlam) SELECT no, p, c, length(c) FROM fixed WHERE p <> piano AND c <> customer;
reply: No line has both faults. Either one is enough.
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P105', 'Edda Voss', '4/2/2026', '38,00'), (12, '16', 'P7', 'Rosa Tamm', '4/3/2026', '45,50'); SELECT no, CASE WHEN piano GLOB 'P[0-9]' THEN 'P0' || substr(piano, 2) ELSE piano END, customer, length(customer) FROM raw_ludlam WHERE piano GLOB 'P[0-9]' OR customer <> trim(customer);
reply: Edda Voss has 9 signs, and you show 10. Trim the name where you show it, too.
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P105', 'Edda Voss', '4/2/2026', '38,00'), (12, '16', 'P7', 'Rosa Tamm', '4/3/2026', '45,50'); WITH fixed AS (SELECT *, CASE WHEN piano = 'P1' THEN 'P0' || substr(piano, 2) ELSE piano END AS p, trim(customer) AS c FROM raw_ludlam) SELECT no, p, c, length(c) FROM fixed WHERE p <> piano OR c <> customer;
reply: That mends P1 alone, and P7 has lost a zero, too. Write the rule for every piano with one digit.
reject: SELECT 10, 'P04', 'Edda Voss', 9 UNION ALL SELECT 10, 'P04', 'Edda Voss', 9 UNION ALL SELECT 11, 'P01', 'Dapplewick Baths', 16 UNION ALL SELECT 16, 'P07', 'Rosa Tamm', 9;
reply: The lines are right. Now let the query find them in raw_ludlam.
reject: INSERT INTO raw_ludlam VALUES (12, '16', 'P7', 'Rosa Tamm', '4/3/2026', '45,50'); WITH fixed AS (SELECT *, 'P' || substr('00' || substr(piano, 2), -2) AS p, trim(customer) AS c FROM raw_ludlam) SELECT no, p, c, length(c) FROM fixed WHERE p <> piano OR c <> customer;
reply: The lines are right. But both late lines have to come in as they were: P105 is there to test your rule.
needs: The lines are right. Now let the query find them in raw_ludlam.
  FROM raw_ludlam
needs: The lines are right. But both late lines have to come in as they were: P105 is there to test your rule.
  '15', 'P105', 'Edda Voss'
expect:
  10 | P04 | Edda Voss | 9
  10 | P04 | Edda Voss | 9
  11 | P01 | Dapplewick Baths | 16
  16 | P07 | Rosa Tamm | 9
```
```cell python id=ws3-days
task: The nephew writes the month first. Print each line of ludlam.csv as number and ISO day. Where there is no day, print no start. Where the day does not exist, print no such day.
code:
  import csv
  from datetime import datetime

  def day_of(text):
      form = '%d/%m/%Y'
      day = datetime.strptime(
          text, form)
      return day.date()

  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(
              f, delimiter=';'):
          print(r['no'],
                day_of(r['start']))
key:
  import csv
  from datetime import datetime

  def day_of(text):
      if text == '':
          return 'no start'
      form = '%m/%d/%Y'
      try:
          day = datetime.strptime(
              text, form)
          return day.date()
      except ValueError:
          return 'no such day'

  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(
              f, delimiter=';'):
          print(r['no'],
                day_of(r['start']))
reject:
  import csv
  from datetime import datetime

  def day_of(text):
      try:
          return datetime.strptime(text, '%m/%d/%Y').date()
      except ValueError:
          return 'no such day'

  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(
              f, delimiter=';'):
          print(r['no'],
                day_of(r['start']))
reply: Rental 12 has no day at all. That is another problem, and another person can solve it.
reject:
  import csv
  from datetime import datetime

  def day_of(text):
      if text == '':
          return 'no start'
      for form in ('%d/%m/%Y', '%m/%d/%Y'):
          try:
              return datetime.strptime(text, form).date()
          except ValueError:
              pass
      return 'no such day'

  with open('ludlam.csv',
            encoding='utf-8',
            newline='') as f:
      for r in csv.DictReader(
              f, delimiter=';'):
          print(r['no'],
                day_of(r['start']))
reply: Trying one form after the other mixes the two: 3/2 became 3 February. Decide once, for the whole file.
reject:
  import csv
  from datetime import datetime

  def day_of(text):
      if text == '':
          return 'no start'
      return datetime.strptime(text, '%m/%d/%Y').date()

  try:
      with open('ludlam.csv',
                encoding='utf-8',
                newline='') as f:
          for r in csv.DictReader(
                  f, delimiter=';'):
              print(r['no'],
                    day_of(r['start']))
  except ValueError:
      print('no such day')
reply: The loop ends at the bad day, and the lines behind it are never read. The try belongs into day_of.
reject:
  for line in ('7 2026-03-02',
               '8 2026-03-04',
               '9 2026-03-14',
               '10 2026-03-16',
               '10 2026-03-18',
               '11 2026-03-23',
               '12 no start',
               '13 no such day',
               '14 2026-03-30'):
      print(line)
reply: The answers are right. Now let the program work them out from ludlam.csv.
needs: The answers are right. Now let the program work them out from ludlam.csv.
  'ludlam.csv'
expect:
  7 2026-03-02
  8 2026-03-04
  9 2026-03-14
  10 2026-03-16
  10 2026-03-18
  11 2026-03-23
  12 no start
  13 no such day
  14 2026-03-30
```
```cell sql id=ws3-last-word
task: Number 15 comes in late, with a correction below. Keep the last line of each number. Show no, start and price in cents: 45,50 is 4550, and free is 0. Any other text is no price, so it becomes NULL. Sort by line.
code:
  INSERT INTO raw_ludlam VALUES
    (11, '15', 'P06', 'Rosa Tamm',
     '4/2/2026', '41,00'),
    (12, '15', 'P06', 'Rosa Tamm',
     '4/1/2026', 'n/a');
  SELECT no, start, price
  FROM raw_ludlam
  ORDER BY line;
key:
  INSERT INTO raw_ludlam VALUES
    (11, '15', 'P06', 'Rosa Tamm',
     '4/2/2026', '41,00'),
    (12, '15', 'P06', 'Rosa Tamm',
     '4/1/2026', 'n/a');
  WITH numbered AS (
    SELECT *, ROW_NUMBER() OVER (
      PARTITION BY no
      ORDER BY line DESC) AS n
    FROM raw_ludlam)
  SELECT no, start,
    CASE WHEN price = 'free' THEN 0
      WHEN price
        GLOB '*[0-9],[0-9][0-9]'
        AND substr(price, 1,
          length(price) - 3)
        NOT GLOB '*[^0-9]*'
        THEN CAST(replace(price, ',', '')
          AS INTEGER) END AS cents
  FROM numbered
  WHERE n = 1
  ORDER BY line;
accept: INSERT INTO raw_ludlam VALUES (11, '15', 'P06', 'Rosa Tamm', '4/2/2026', '41,00'), (12, '15', 'P06', 'Rosa Tamm', '4/1/2026', 'n/a'); SELECT no, start, CASE WHEN price = 'free' THEN 0 WHEN price GLOB '[0-9][0-9],[0-9][0-9]' THEN CAST(replace(price, ',', '') AS INTEGER) END FROM raw_ludlam r WHERE line = (SELECT MAX(line) FROM raw_ludlam x WHERE x.no = r.no) ORDER BY line;
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P06', 'Rosa Tamm', '4/2/2026', '41,00'), (12, '15', 'P06', 'Rosa Tamm', '4/1/2026', 'n/a'); WITH numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY no ORDER BY line DESC) AS n FROM raw_ludlam) SELECT no, start, CAST(replace(price, ',', '') AS INTEGER) AS cents FROM numbered WHERE n = 1 ORDER BY line;
reply: Rental 15 is free of charge now, and nobody said so. n/a means that the price is not known. Test first: see 3.1.
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P06', 'Rosa Tamm', '4/2/2026', '41,00'), (12, '15', 'P06', 'Rosa Tamm', '4/1/2026', 'n/a'); SELECT no, start, CASE WHEN price = 'free' THEN 0 WHEN price GLOB '[0-9][0-9],[0-9][0-9]' THEN CAST(replace(price, ',', '') AS INTEGER) END AS cents FROM raw_ludlam ORDER BY line;
reply: The prices are right. Rentals 10 and 15 are there twice.
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P06', 'Rosa Tamm', '4/2/2026', '41,00'), (12, '15', 'P06', 'Rosa Tamm', '4/1/2026', 'n/a'); WITH numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY no ORDER BY line DESC) AS n FROM raw_ludlam) SELECT no, start, CASE WHEN price = 'free' THEN 0 WHEN price GLOB '[0-9]*' THEN CAST(price AS INTEGER) * 100 END AS cents FROM numbered WHERE n = 1 ORDER BY line;
reply: CAST stops at the comma, so half a florin is lost here and there.
reject: INSERT INTO raw_ludlam VALUES (11, '15', 'P06', 'Rosa Tamm', '4/2/2026', '41,00'), (12, '15', 'P06', 'Rosa Tamm', '4/1/2026', 'n/a'); WITH numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY no ORDER BY start DESC) AS n FROM raw_ludlam) SELECT no, start, CASE WHEN price = 'free' THEN 0 WHEN price GLOB '[0-9][0-9],[0-9][0-9]' THEN CAST(replace(price, ',', '') AS INTEGER) END AS cents FROM numbered WHERE n = 1 ORDER BY line;
reply: You kept the newest day. But the correction of 15 has an earlier one, and here the later line counts.
reject: SELECT 7, '3/2/2026', 4550 UNION ALL SELECT 8, '3/4/2026', 3800 UNION ALL SELECT 9, '3/14/2026', 5200 UNION ALL SELECT 10, '3/18/2026', 3800 UNION ALL SELECT 11, '3/23/2026', 4550 UNION ALL SELECT 12, '', 4100 UNION ALL SELECT 13, '3/32/2026', 6000 UNION ALL SELECT 14, '3/30/2026', 0 UNION ALL SELECT 15, '4/1/2026', NULL;
reply: The prices are right. Now let the query work them out from raw_ludlam.
reject: INSERT INTO raw_ludlam VALUES (12, '15', 'P06', 'Rosa Tamm', '4/1/2026', 'n/a'); WITH numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY no ORDER BY start DESC) AS n FROM raw_ludlam) SELECT no, start, CASE WHEN price = 'free' THEN 0 WHEN price GLOB '[0-9][0-9],[0-9][0-9]' THEN CAST(replace(price, ',', '') AS INTEGER) END AS cents FROM numbered WHERE n = 1 ORDER BY line;
reply: The prices are right. But both late lines have to come in as they were: they are there to test your rule.
needs: The prices are right. Now let the query work them out from raw_ludlam.
  FROM raw_ludlam
needs: The prices are right. But both late lines have to come in as they were: they are there to test your rule.
  '4/2/2026', '41,00'),
  (12, '15', 'P06', 'Rosa Tamm',
   '4/1/2026', 'n/a')
expect:
  7 | 3/2/2026 | 4550
  8 | 3/4/2026 | 3800
  9 | 3/14/2026 | 5200
  10 | 3/18/2026 | 3800
  11 | 3/23/2026 | 4550
  12 |  | 4100
  13 | 3/32/2026 | 6000
  14 | 3/30/2026 | 0
  15 | 4/1/2026 | NULL
```
```cell sql id=ws3-journal
task: A late card comes in first. Show for each card in raw_cards its line and a decision: keep, older version or exact copy. An exact copy has the same id, name, phone and day as a later line. Sort by line.
code:
  INSERT INTO raw_cards VALUES
    (11, '0031',
     'Little Thunder Brass',
     'n/a', '2026-01-30');
  WITH fixed AS (
    SELECT line, name, phone,
      changed,
      CASE WHEN id GLOB '[0-9][0-9]'
        THEN '00' || id
        ELSE id END AS id
    FROM raw_cards),
  numbered AS (
    SELECT *,
      ROW_NUMBER() OVER (
        PARTITION BY id
        ORDER BY changed DESC,
          line DESC) AS n
    FROM fixed)
  SELECT line, n
  FROM numbered
  ORDER BY line;
key:
  INSERT INTO raw_cards VALUES
    (11, '0031',
     'Little Thunder Brass',
     'n/a', '2026-01-30');
  WITH fixed AS (
    SELECT line, name, phone,
      changed,
      CASE WHEN id GLOB '[0-9][0-9]'
        THEN '00' || id
        ELSE id END AS id
    FROM raw_cards),
  numbered AS (
    SELECT *,
      ROW_NUMBER() OVER (
        PARTITION BY id
        ORDER BY changed DESC,
          line DESC) AS n,
      ROW_NUMBER() OVER (
        PARTITION BY id, name,
          phone, changed
        ORDER BY line DESC) AS copy
    FROM fixed)
  SELECT line,
    CASE WHEN n = 1 THEN 'keep'
      WHEN copy > 1 THEN 'exact copy'
      ELSE 'older version' END
      AS decision
  FROM numbered
  ORDER BY line;
accept: INSERT INTO raw_cards VALUES (11, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); WITH fixed AS (SELECT line, name, phone, changed, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS id FROM raw_cards), numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM fixed) SELECT line, CASE WHEN n = 1 THEN 'keep' WHEN EXISTS (SELECT 1 FROM fixed f WHERE f.id = numbered.id AND f.name = numbered.name AND f.phone = numbered.phone AND f.changed = numbered.changed AND f.line > numbered.line) THEN 'exact copy' ELSE 'older version' END AS decision FROM numbered ORDER BY line;
reject: INSERT INTO raw_cards VALUES (11, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); WITH fixed AS (SELECT line, name, phone, changed, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS id FROM raw_cards), numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM fixed) SELECT line, CASE WHEN n = 1 THEN 'keep' ELSE 'exact copy' END AS decision FROM numbered ORDER BY line;
reply: Not every card that goes is a copy. 0012 had an older phone.
reject: INSERT INTO raw_cards VALUES (11, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); WITH fixed AS (SELECT line, name, phone, changed, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS id FROM raw_cards), numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM fixed) SELECT line, CASE WHEN n = 1 THEN 'keep' ELSE 'older version' END AS decision FROM numbered ORDER BY line;
reply: Two of these agree with a later line in all four columns. Such a card is an exact copy.
reject: INSERT INTO raw_cards VALUES (11, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); WITH fixed AS (SELECT line, name, phone, changed, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS id FROM raw_cards), numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n, ROW_NUMBER() OVER (PARTITION BY id, name, phone, changed ORDER BY line DESC) AS copy FROM fixed) SELECT line, CASE WHEN n = 1 THEN 'keep' WHEN n > 1 THEN 'older version' ELSE 'exact copy' END AS decision FROM numbered ORDER BY line;
reply: A copy has an n above 1 as well, and CASE takes the first test that fits. Ask for the copy first.
reject: INSERT INTO raw_cards VALUES (11, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); WITH fixed AS (SELECT line, name, phone, changed, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS id FROM raw_cards), numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM fixed) SELECT line, CASE WHEN n = 1 THEN 'keep' WHEN EXISTS (SELECT 1 FROM fixed f WHERE f.id = numbered.id AND f.name = numbered.name AND f.phone = numbered.phone AND f.changed = numbered.changed) THEN 'exact copy' ELSE 'older version' END AS decision FROM numbered ORDER BY line;
reply: Every card agrees with itself. A copy agrees with a later line, so compare the lines as well.
reject: INSERT INTO raw_cards VALUES (11, '0031', 'Little Thunder Brass', 'n/a', '2026-01-30'); WITH fixed AS (SELECT line, name, phone, changed, CASE WHEN id GLOB '[0-9][0-9]' THEN '00' || id ELSE id END AS id FROM raw_cards), numbered AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY id ORDER BY changed DESC, line DESC) AS n FROM fixed) SELECT line, CASE WHEN n = 1 THEN 'keep' WHEN line = 9 THEN 'exact copy' ELSE 'older version' END AS decision FROM numbered ORDER BY line;
reply: That names the line by hand, and the late card has made a second copy. Let the query find both.
reject: SELECT 2, 'keep' UNION ALL SELECT 3, 'older version' UNION ALL SELECT 4, 'keep' UNION ALL SELECT 5, 'exact copy' UNION ALL SELECT 6, 'keep' UNION ALL SELECT 7, 'keep' UNION ALL SELECT 8, 'older version' UNION ALL SELECT 9, 'exact copy' UNION ALL SELECT 10, 'keep' UNION ALL SELECT 11, 'keep';
reply: The journal is right. Now let the query write it from raw_cards.
needs: The journal is right. Now let the query write it from raw_cards.
  FROM raw_cards
expect:
  2 | keep
  3 | older version
  4 | keep
  5 | exact copy
  6 | keep
  7 | keep
  8 | older version
  9 | exact copy
  10 | keep
  11 | keep
```
