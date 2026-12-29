## What a rule can see {#rules.see}

Castle Drizzle tries out three AI tools. Herald answers guests, from a sheet of 14 facts. Squire turns letters into records, and Scribe turns questions into SQL. Yusra from the ticket desk tests them. Mrs Flagg runs the castle and decides. All their answers are invented and saved here.

Before it: <<sec:evals:good.sure>>, if `csv.DictReader` is new to you. In Python <<sec:python:ama.functions|functions>>, <<sec:python:int.dict-comprehensions|a dict in one line>> and <<sec:python:exp.exceptions|errors that you catch>>. Pages 3.5, 3.6 and 3.9 need <<sec:python:exp.counter|Counter>>; 3.6 and 3.7 a <<sec:sql:beg.where|short query>>, and from Databases and Data Cleaning <<sec:data:load.database|SQLite in Python>> and <<sec:data:match.fanout|rows that double>>.

Yusra has read 60 answers, and her tea is cold. Can a program help? Each question has a word that a good answer must hold. Here are two answers of Herald 1, its first version:

```file name=answers.csv ids=Q01,Q03 version=1 fields=must,answer with=cases.csv
```

```python body id=is-the-word-there
import csv
with open('cases.csv') as f:
    cases = list(
        csv.DictReader(f))
must = {c['id']: c['must']
        for c in cases}
with open('answers.csv') as f:
    rows = list(csv.DictReader(f))
n = 0
for r in rows:
    if r['version'] == '1':
        n += (must[r['id']]
              in r['answer'])
print(n, 'of 60 hold the word')
```

```output
41 of 60 hold the word
```

`must` finds the word for each id. A yes counts as 1, so `n` counts the answers that hold their word.

This is a [[code-check|check in code]]. It costs nothing, and says the same each time. But it sees signs only. For Q01 it says no: `10.00` is not `10:00`.

So clean the answer and the word, with the same function. That is called [[normalising]]. As with <<sec:data:clean.numbers|the numbers in Databases and Data Cleaning>>, do not clean too much: without the colon, 10:00 and 1000 are one.

```widget cell id=clean-both
lang: python
title: What does not matter
task: Capitals, double spaces, and a dot in place of a colon must not matter. Finish `clean`: it works on both sides. The last two pairs must stay False: 1000 guests are no opening time, and `close down` is not `closed`.
code:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      return text

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
key:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', ':')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
accept:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      words = text.casefold().replace('.', ':').split()
      return ' '.join(words)

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
needs: Those words were typed by hand. Mend `clean`, and let the loop print.
  for answer, must in pairs:
needs: The five words are right. But leave the pairs as they are: they test your `clean`.
  ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]
reject:
  print('True')
  print('True')
  print('True')
  print('False')
  print('False')
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      return text

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '11:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', '').replace(':', '')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', '')
      text = text.replace(':', '')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', '')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.replace('.', ':')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', ':')
      return text

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', ':')
      return text.strip()

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      return ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', ':')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(must
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', ':')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in answer)
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text.lower()
      text.replace('.', ':')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', ':')
      return text.replace(' ', '')

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', ':')
      return ''.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', ':')
      text = ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower
      text = text.replace('.', ':')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      return text
      text = text.replace('.', ':')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', ':')
      return text.replace('  ', '')

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', ':')
      return text.split()

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', ':')
      return ' '.join(text.split(' '))

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = lower(text)
      return text

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower().replace('.')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      text = text.replace('.', ':')
      return ' '.join(text)

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      answer = answer.lower()
      return answer

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower()
      text = text.replace(".", ":")
      return text

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
reject:
  pairs = [
      ('Open at 10.00.', '10:00'),
      ('CLOSED today', 'closed'),
      ('Alas, no  lift', 'No lift'),
      ('1000 guests', '10:00'),
      ('Park close down here',
       'closed')]

  def clean(text):
      text = text.lower().strip('.')
      return ' '.join(text.split())

  for answer, must in pairs:
      print(clean(must)
            in clean(answer))
expect:
  True
  True
  True
  False
  False
coach: ^(?![\s\S]*def clean[\s\S]*return) => `clean` gives nothing back. It ends with `return`, and the new text behind it.
coach: \n    return[^\n]*\n+    text => Python stops at the first `return`. Put it on the last line of `clean`.
coach: (?<![.\w])(lower|upper|casefold|split|replace|join)\( => Such a tool stands behind its text, with a dot between them: `text.lower()`.
coach: replace\(\s*['"][^'"]*['"](\s*['"][^'"]*['"])?\s*\) => `replace` wants two things with a comma between them: the old sign, and the new one. So `text.replace('.', ':')`.
coach: strip\(\s*['"]\. => `strip` takes a dot away at the end only. The one inside `10.00` stays. `text.replace('.', ':')` finds each of them.
coach: def clean\(text\):[\s\S]*(answer|must)[\s\S]*\nfor => Inside `clean`, the box is called `text`. It holds the answer once, and the word once.
coach: ^(?![\s\S]*split)[\s\S]*join\(\s*text\s*\) => `join` takes a text apart into its letters. Give it a list of words: `text.split()`.
coach: replace\(\s*['"]  ['"]\s*,\s*['"]['"] => That takes both spaces away, so two words grow together. Put one space in their place.
coach: replace\(\s*['"]:['"]\s*,\s*['"]['"] => Without any dot or colon, `10:00` and `1000` are the same. Turn the dot into a colon, and leave the colons alone.
coach: replace\(\s*['"]\.['"]\s*,\s*['"]['"] => That takes the dot away, so `10.00` becomes `1000`. Put a colon in its place.
coach: replace\(\s*['"] ['"]\s*,\s*['"]['"]|['"]['"]\.join\( => Without any space, `close down` holds the word `closed`. Leave one space between the words.
coach: \.(lower|casefold|upper|split)\b(?!\s*\() => A tool behind a dot works only with its round brackets, as in `text.lower()`.
coach: print\(\s*must|in\s+answer\s*\) => Clean both sides. A clean answer and a word as it was typed may still differ.
coach: def clean\(text\):\s*\n\s*return text\s*\n => `clean` gives the text back as it is. It has three things to do.
coach: \n\s*text\.(lower|upper|casefold|replace|split)\( => A text does not change itself. Put the new one back: `text = text.lower()`.
coach: ^(?![\s\S]*join)[\s\S]*split\( => `split` gives a list of words. `' '.join(...)` makes one text of them.
coach: ^(?![\s\S]*(lower|casefold|upper)\() => Nothing in `clean` changes the letters. For Python, `CLOSED` and `closed` are two words. `lower()` makes them small.
coach: ^(?![\s\S]*(split\(|['"]  ['"]|\\s)) => Nothing in `clean` takes the second space out of `no  lift`. `' '.join(text.split())` leaves one.
coach: split\(['"] ['"]\) => `split(' ')` cuts at each single space, so the double one leaves an empty word behind. Let `split()` have empty brackets.
coach: ^(?![\s\S]*['"]\.['"]) => Nothing in `clean` touches the dot, so `10.00` and `10:00` stay two things. `text.replace('.', ':')` makes them alike.
miss: Five lines: True for the first three pairs, False for the last two.
hint: Each step makes a new text. Put it into `text` again, then go on with the next step.
```

This `clean` is not for prices: 10.00 shillings would become 10:00.

What it cannot tell: what a sentence means. "We are not open until 18:00" holds 18:00, too.

You can now compare an answer with a word, and ignore what does not matter.

```checkpoint
choose: Why do you clean the word as well, and not only the answer?
  (x) A capital in the word would fail a good answer | Yes. Clean both sides alike, then compare.
  ( ) To make the word longer | Cleaning adds nothing. It takes differences away.
choose: Herald says: "The cafe does not close at 17:00." What does the check for 17:00 see?
  ( ) That the answer is wrong | It would have to understand the "not".
  (x) 17:00, and nothing else | Yes. So it says pass.
```

## 12 is not in 120 {#rules.numbers}

What do 20 school children pay? Four shillings each, so 80. Herald 1 knows better:

```file name=answers.csv ids=Q22 version=1 fields=must,answer with=cases.csv
```

Is there an 80 in it? The check of the last page says yes, for 800 begins with 80. So take the whole numbers out of the text first:

```python body id=numbers-in-a-text
import re
text = 'Bus 17 leaves at 16:30.'
print('7' in text)
numbers = re.findall(
    r'\d+(?:[:.]\d+)*', text)
print(numbers)
print('7' in numbers)
```

```output
True
['17', '16:30']
False
```

You know <<sec:data:clean.lookalikes|patterns>> from Databases and Data Cleaning. This one reads:

- `\d+` is a digit, once or more often
- `[:.]` is a colon or a dot
- `(?:[:.]\d+)*` is such a sign with more digits behind it. The star means: as often as you like, or not at all
- `(?:` opens the group. With a plain `(`, `findall` would hand out only what stands in the group, and not the whole number

The `r` in front of the quote mark leaves the backslashes alone. `re.findall` gives you a list of all pieces that fit. And `in` works differently for a list: it wants a whole piece. So 7 is in the text, but not in the list.

```widget cell id=the-whole-number
lang: python
title: The whole number, or nothing
task: Finish `has`: it is True if the number stands in the text as a whole. A 7 is not in 17, a 30 is not in 16:30, and a 50 is not in 3.50.
code:
  import re

  def has(number, text):
      return number in text

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
key:
  import re

  def has(number, text):
      found = re.findall(
          r'\d+(?:[:.]\d+)*', text)
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
accept:
  import re

  def has(number, text):
      return bool(re.search(r'(?<![\d:.])' + re.escape(number) + r'(?![\d]|[:.]\d)', text))

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
needs: Those lines were typed by hand. Mend `has`, and let the loop print.
  for number, text in tests:
      print(has(number, text), text)
reject:
  print('False Take bus 17.')
  print('True Bus 7, please.')
  print('False That makes 800.')
  print('False Not after 16:30.')
  print('False Cake is 3.50 today.')
  print('True 30 shillings')
  print('True Bus 7 costs 3.50.')
reject:
  import re

  def has(number, text):
      return number in text

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(
          r'\d+', text)
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(
          '[0-9]+', text)
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      return number in text.split()

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      return ' ' + number in text

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      return f' {number} ' in text

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      return bool(re.search(r'\b' + number + r'\b', text))

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      return bool(re.search(r'(?<!\d)' + number + r'(?!\d)', text))

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      return bool(re.match(number, text))

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(
          r'\d+(?:[:.]\d+)*', text)
      return found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(
          r'\d+(?:[:.]\d+)*', text)
      return found == number

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(
          r'\d+(?:[:.]\d+)*', text)
      return int(number) in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(
          r'\d+(?::\d+)*', text)
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(
          r'[\d:]+', text)
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(
          r'[\d:.]+', text)
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(
          r'\d+([:.]\d+)*', text)
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(
          r'\d', text)
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(
          r'\d+(?:[:.]\d+)', text)
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      return bool(re.findall(number, text))

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(
          r'\d+(?:[:.]\d+)*', number)
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(
          'd+(?:[:.]d+)*', text)
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.search(
          r'\d+(?:[:.]\d+)*', text)
      return number == found.group()

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(
          r'\d+(?:[:.]\d+)*', text)
      return found in number

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(
          r'\d+(?:[:.]\d+)*', text)
      return number in text

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      return number == text

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      return number in text.replace('.', ' ').replace(',', ' ').split()

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      return number in text.replace('.', '').replace(',', '').split()

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(
          r'\d+(?:[:.]\d+)*', text)
      print(number in found)

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      pieces = re.findall(r'\d+(?:[:.]\d+)*', text)
      return number == pieces

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      pieces = re.findall(r'\d+(?:[:.]\d+)*', text)
      return pieces

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = findall(r'\d+(?:[:.]\d+)*', text)
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(text, r'\d+(?:[:.]\d+)*')
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(r'\d+(?:[:.]\d+)*')
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      return number in numbers

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(r'\d+(?:[:.]\d+)*', text)
      return found.count(number)

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(r'\d+(?:[:.]\d+)*', text)
      return any(number in x for x in found)

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      for x in re.findall(r'\d+(?:[:.]\d+)*', text):
          if x == number:
              return True
          return False

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      for x in re.findall(r'\d+(?:[:.]\d+)*', text):
          if x == number:
              return True

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(r'\d+(?:[:.]\d+)*', text)
      return number == found[0]

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(r'\d+(?:[:.]\d+)*', 'text')
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
reject:
  import re

  def has(number, text):
      found = re.findall(r"\d+", text)
      return number in found

  tests = [
      ('7', 'Take bus 17.'),
      ('7', 'Bus 7, please.'),
      ('80', 'That makes 800.'),
      ('30', 'Not after 16:30.'),
      ('50', 'Cake is 3.50 today.'),
      ('30', '30 shillings'),
      ('3.50', 'Bus 7 costs 3.50.')]
  for number, text in tests:
      print(has(number, text), text)
expect:
  False Take bus 17.
  True Bus 7, please.
  False That makes 800.
  False Not after 16:30.
  False Cake is 3.50 today.
  True 30 shillings
  True Bus 7 costs 3.50.
coach: ^(?![\s\S]*def has[\s\S]*return) => `has` gives nothing back. It needs a `return`.
coach: \bint\( => `findall` hands out texts, and `number` is a text as well. A whole number equals no text, so leave `int` out.
coach: (?<![.\w])findall\( => `findall` belongs to `re`. Write `re.findall(...)`.
coach: findall\(\s*text => The two stand the wrong way round. The pattern comes first, then the text.
coach: findall\(\s*r?['"][^'"\n]*['"]\s*\) => `findall` wants two things: the pattern, and the text to look in.
coach: findall\([^\n]*\n?[^\n]*,\s*['"]text['"]\s*\)|['"]number['"] => In quote marks, that is only a word. Take the box itself, without the marks.
coach: ^(?![\s\S]*\bnumbers\s*=)[\s\S]*\bnumbers\b => Inside `has`, no box is called `numbers` yet. Make the list there first, with `re.findall`.
coach: ['"]d\+ => Without its backslash, `d` is the letter d. A digit is `\d`.
coach: findall\(\s*number => That finds the signs of `number` anywhere, also in the middle of 17. First collect all whole numbers.
coach: ,\s*number\s*\)\s*\n => That takes numbers out of `number`. Take them out of `text`.
coach: (found|\))\s+in\s+number => That asks the wrong way round. The list stands behind the word `in`.
coach: number\s*==\s*text|text\s*==\s*number => `==` wants the whole text to be the number.
coach: replace\(\s*['"]\.['"] => The dot of 3.50 belongs to the number. Without it, one price becomes two numbers, or a larger one.
coach: ['"]\\d['"] => `\d` is one digit only. A `+` behind it takes all digits that follow.
coach: \[[:.]{2}\]\\d\+\)?['"] => Without the star at the end, a second part must be there. Then a plain 7 is no number.
coach: re\.(match|fullmatch)\( => `match` looks at the start of the text only, and `fullmatch` wants the whole text. `findall` collects all numbers.
coach: \\b => For `\b`, the colon of 16:30 is a border, too. So it cuts the time in two. Collect whole numbers with `findall`.
coach: \(\?<?! => You ask for no digit beside the number. But in 16:30 a colon stands beside the 30, and it is still one number.
coach: re\.search\( => `search` stops at the first number of the text. `findall` collects all of them.
coach: \[(\\d|0-9)(:\.|\.:|\.)\] => A dot inside the square brackets takes the full stop at the end of a sentence, too: `3.50.` in place of `3.50`.
coach: (\\d|0-9\])\+\((?!\?:) => With plain round brackets, `findall` hands out only what stands in them. `(?:` keeps the group together, and hands out the whole.
coach: \w\[0\] => That looks at the first number only. Ask with `in` about the whole list.
coach: \bany\(|number\s+in\s+\w+\s+for\s => That looks for the signs inside each piece again, so 17 still holds a 7. Ask the list itself: is `number` in it?
coach: return\s+\w+\.count\(\s*number\s*\)\s*\n => That gives how often the number stands there. The task wants True or False, and `in` gives that.
coach: \n\s+for\s[\s\S]*\n {8,}return False => This `return False` stands inside the loop, so it answers after the first number. It must wait until the loop is done.
coach: ^(?![\s\S]*return\s+(False|\w+\s+in|\w+\())[\s\S]*\n\s+(for|if)\s[\s\S]*return True => If the number is not there, nothing comes back. Put `return False` at the end of `has`.
coach: (\w+)\s*=\s*re\.findall[\s\S]*(number\s*==\s*\1\b|\b\1\s*==\s*number) => A list is never equal to one text. Ask with `in` whether the number stands in the list.
coach: (\w+)\s*=\s*re\.findall[\s\S]*return\s+\1\s*\n => That gives the whole list back. The question is whether `number` stands in it.
coach: ==\s*(found|re\.)|found\s*== => A list is never equal to one text. Ask with `in` whether the number stands in the list.
coach: return\s+(found|re\.findall\([^\n]*\))\s*\n => That gives the whole list back. The question is whether `number` stands in it.
coach: \[(\\d|0-9):\]|\(\?::\\d => Your pattern goes on behind a colon, and not behind a dot. But 3.50 is one number, too.
coach: \.split\( => Cutting at spaces leaves the comma at the word, and `7,` is not `7`. Let `re.findall` take the numbers out.
coach: ['"] ['"]\s*\+|\+\s*['"] ['"]|f['"] \{|\} ['"] => A space is no good border. A number may begin the text, or have a dot behind it.
coach: findall\([\s\S]*?r?['"](\\d|\[0-9\])\+['"] => `\d+` cuts 16:30 into 16 and 30. A number may go on behind a colon or a dot, as in the pattern above.
coach: =\s*re\.findall[\s\S]*return number in text\s*\n => Your list is made, and nobody asks it. Look for `number` in the list, and not in the text.
coach: return number in text\s*\n => `in` finds the signs anywhere in a text, also the 7 of 17. First take the whole numbers out with `findall`.
miss: Seven lines. Three are True: the second, and the last two.
hint: The example above makes a list of whole numbers. Then ask whether yours stands in that list.
```

Every pattern has its limits. This one cuts `1,200` into 1 and 200, and it does not see the minus of `-5`. If your answers hold such numbers, put them among your tests.

What it cannot tell: what a number stands for. "Ticket 7" passes a check for bus 7.

You can now look for a number as a whole.

```checkpoint
choose: The pattern of this page reads "The last tour starts at 16:30." Is 30 in its list?
  ( ) Yes, behind the colon | The colon joins the two parts to one piece.
  (x) No, only 16:30 is | Yes. The time stays in one piece.
choose: The answer says "Take bus seven". What does the check for 7 say?
  (x) It fails a good answer | Yes. So read what your check refuses.
  ( ) It passes it | There is no digit in "seven", so the list is empty.
```

## The right shape {#rules.shape}

You know Squire from <<sec:evals:good.workshop|page 1.7>>. Groups write letters to the castle, and it makes a record of each: the day, the people, and whether they want lunch.

```file name=squire.csv ids=L02 fields=letter,output
```

A program puts these records into the booking list, and a program is not patient. It wants one fixed form. Here that is [[json|JSON]], a way to write records as text that nearly every language can read. In Python, `json.loads` reads it and makes a <<sec:python:intro.dicts|dict>> of it:

```python body id=a-good-start-is-not-json
import json
good = '{"people": 26}'
print(json.loads(good))
talk = 'Here it is: ' + good
try:
    json.loads(talk)
except ValueError:
    print('no JSON')
print(type(True) is int,
      isinstance(True, int))
```

```output
{'people': 26}
no JSON
False True
```

One friendly sentence in front, and there is no JSON any more. Then `json.loads` raises a `ValueError`, and `except` <<sec:python:exp.exceptions|catches it>>. A test must go on when one answer is broken. May you cut the friendly words off first? Only if the program that uses the record does the same.

The last line prepares a trap. `isinstance(x, int)` asks whether `x` counts as a whole number. For Python, True does, so it says yes. `type(x) is int` is strict, and says no.

```widget anatomy id=a-record
title: What Squire should send
because: fragment
code:
  {"day": "2026-06-12",
   "people": 26,
   "lunch": true}
piece: { | the start | A record in JSON stands in braces, as a dict does.
piece: "day" | a name | Each name stands in double quote marks, never in single ones.
piece: : | the colon | Behind it comes the value.
piece: "2026-06-12" | a text | JSON has no days, so a day is a text of a fixed form.
piece: , | a comma | It goes between two pairs.
piece: "people": | the next name | Order does not matter. The spelling does.
piece: 26 | a number | Without quote marks. With them it would be a text.
piece: , | a comma | One more pair follows, so there is one here.
piece: "lunch": | the last name | No comma may follow behind the last value.
piece: true | yes | JSON writes it small. Python makes True of it.
piece: } | the end | Behind it nothing may follow, no thanks and no greeting.
```

### Shape first, content second

Test the shape before you look at the values. That takes three questions:

- Is it JSON at all?
- Is it a record? `26` is good JSON, too, and so is `null`, which means nothing at all. Neither is a dict. Without this question, one such answer would stop your whole test
- Does it have each name, with a value of the right kind?

In the task, `want` holds the kinds: `str` is a text, `int` a whole number, `bool` True or False. Only the third question is left for you.

```widget cell id=shape-of-a-record
lang: python
title: Check the shape
task: Finish `shape`. Go through the names in the order of `want`, and return the first thing that is wrong. A name is not there: `no lunch`. Its value is of another kind: `lunch: kind`.
code:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
key:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name in want:
          if name not in got:
              return 'no ' + name
          said = type(got[name])
          if said != want[name]:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
accept:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name in want:
          if name not in got:
              return f'no {name}'
          if not type(got[name]) is want[name]:
              return f'{name}: kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
needs: Those lines were typed by hand. Finish `shape`, and let the loops print.
  said = shape(r['output'])
needs: Those lines were typed by hand. Finish `shape`, and let the loops print.
  print(shape(text))
reject:
  print('L14 no JSON')
  print('L15 lunch: kind')
  print('L20 no lunch')
  print('no record')
  print('no day')
  print('day: kind')
  print('people: kind')
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no ' + name
          if not isinstance(got[name], kind):
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if type(got.get(name)) != kind:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no ' + name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no ' + name
          if type(got[name]) != kind:
              return name + ': kind'
          return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no ' + name
          if type(got[name]) != kind:
              return name + ': kind'
          else:
              return 'ok'


  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no ' + name
          if got[name] != kind:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if type(got[name]) != kind:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if type(got[name]) != kind:
              return name + ': kind'
          if name not in got:
              return 'no ' + name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      if 'lunch' not in got:
          return 'no lunch'
      if type(got['lunch']) != bool:
          return 'lunch: kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name in want:
          if name not in got:
              return 'no ' + name
      for name in want:
          if type(got[name]) != want[name]:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name in got:
              return 'no ' + name
          if type(got[name]) != kind:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no ' + name
          if type(got[name]) == kind:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no name'
          if type(got[name]) != kind:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no lunch'
          if type(got[name]) != kind:
              return 'lunch: kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in got.items():
          if name not in want:
              return 'no ' + name
          if type(kind) != want[name]:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want:
          if name not in got:
              return 'no ' + name
          if type(got[name]) != kind:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no ', name
          if type(got[name]) != kind:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in text:
              return 'no ' + name
          if type(got[name]) != kind:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no ' + name
          if type(name) != kind:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no ' + name
          if type(got[name]) != 'kind':
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              return 'no ' + name
          if type(got[name]) != kind:
              return name + ' kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name, kind in want.items():
          if name not in got:
              print('no ' + name)
          if type(got[name]) != kind:
              print(name + ': kind')
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name in want:
          if not got.get(name):
              return 'no ' + name
          if type(got[name]) != want[name]:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name in want:
          if got.get(name) == None:
              return 'no ' + name
          if type(got[name]) != want[name]:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name in want:
          if not got[name]:
              return 'no ' + name
          if type(got[name]) != want[name]:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name in want:
          if name not in got:
              return 'no ' + name
          if type(got[name]) != type(want[name]):
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name in want:
          if name not in got:
              return 'no' + name
          if type(got[name]) != want[name]:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name in want:
          if name not in got:
              return 'no ' + name
          if not got[name]:
              return name + ': kind'
          if type(got[name]) != want[name]:
              return name + ': kind'
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
reject:
  import csv, json
  want = {'day': str, 'people': int,
          'lunch': bool}

  def shape(text):
      try:
          got = json.loads(text)
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      for name in want:
          if name not in got:
              return "no" + name
          if type(got[name]) != want[name]:
              return name + ": kind"
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      said = shape(r['output'])
      if said != 'ok':
          print(r['id'], said)
  tests = [
      '26', '{"lunch": "day"}',
      '{"day": null}',
      '{"day": "", "people": true}']
  for text in tests:
      print(shape(text))
expect:
  L14 no JSON
  L15 lunch: kind
  L20 no lunch
  no record
  no day
  day: kind
  people: kind
coach: ['"](day|people|lunch)['"]\s+(not\s+)?in\s+got|got\[['"](day|people|lunch)['"]\] => That asks for one name only. A loop over `want` asks for all three.
coach: ['"]no (day|people|lunch)['"]|['"](day|people|lunch): kind['"] => The answer must name the thing that is wrong, and not `lunch` each time.
coach: for\s[^\n]*in\s+got => This loop goes through what came. A name that is missing never turns up there. Go through `want`.
coach: for\s+\w+\s*,\s*\w+\s+in\s+want\s*: => A loop over `want` alone hands out the names. `want.items()` hands out name and kind.
coach: for\s[^\n]*want[\s\S]*for\s[^\n]*want => Two loops ask for all names first, and then for all kinds. One loop asks both things of `day`, then both of `people`.
coach: return\s+(['"]no ?['"]|name)\s*, => A comma makes a pair of two things. A `+` makes one text of them.
coach: in\s+text\s*:\s*\n?\s*return\s+f?['"]no => That looks through the whole text, and the word may stand in a value. Look among the names, in `got`.
coach: (type|isinstance)\(\s*name\s*[,)] => That is the kind of the name, always a text. Ask for the kind of its value, `got[name]`.
coach: (!=|==)\s*['"]kind['"] => `'kind'` in quote marks is a text. The kind itself stands in the box `kind`.
coach: name\s*\+\s*['"]\s*kind['"]|\{name\} kind => The task wants a colon behind the name: `lunch: kind`.
coach: print\(\s*(f?['"]no |name|f['"]\{name) => `print` shows the words, and the loops below never get them. Let `shape` give them back with `return`.
coach: ['"](no )?name['"]|['"]no name|name: kind => In quote marks, `name` is only the word name. Take the box: `'no ' + name`.
coach: isinstance\( => For `isinstance`, True is also a whole number, so `true` people pass. Compare the type itself: `type(got[name]) != kind`.
coach: not\s+got\.get\( => `not` says yes to every value that counts as nothing, also to `false`. But `false` is a value. Ask whether the name is in `got`.
coach: got\.get\(name\)\s*(==|is)\s*None => `get` gives None for a name that is not there, and for a `null` that is. Ask whether the name is in `got`.
coach: got\.get\(name\) => With `get`, a name that is not there looks like a value of another kind. Ask first whether the name is in `got`.
coach: \n {5,}return ['"]ok['"] => This `return 'ok'` stands inside the loop, so it answers after the first name. It must wait until the loop is done.
coach: \sin\s+got\b[\s\S]*not\s+got\[name\] => `not` says yes to every value that counts as nothing, also to `false`. But `false` is a good value. Ask for the kind alone.
coach: not\s+got\[name\] => `not` says yes to every value that counts as nothing, also to `false`. And without the name, `got[name]` stops with an error. Ask whether the name is in `got`.
coach: type\(\s*want\[name\] => `want[name]` is a kind already. Compare the kind of the value with it: `type(got[name]) != want[name]`.
coach: ['"]no['"]\s*\+|f['"]no\{ => A space is missing: the task wants `no lunch`, in two words.
coach: (?<!\()got\[name\]\s*(!=|==|is) => No value is equal to its kind: 26 is not `int`. Compare the type of the value: `type(got[name])`.
coach: if\s+name\s+in\s+got\s*:\s*\n?\s*return\s+f?['"]no => That is the wrong way round: it finds a fault where the name is there. You want `not in`.
coach: type\(\s*got\[name\]\s*\)\s*(==|is)\s*(kind|want\[name\])\s*:\s*\n?\s*return\s+(name|f['"]) => That is the wrong way round: it finds a fault where the kind is right. You want `!=`.
coach: ^(?![\s\S]*in\s+got\b)[\s\S]*got\[name\] => `got[name]` stops with an error if the name is not there. So ask first whether `name` is in `got`.
coach: type\(got\[name\]\)[\s\S]*not\s+in\s+got => `got[name]` stops with an error if the name is not there. So ask first whether `name` is in `got`.
coach: ^(?![\s\S]*in\s+got\b) => Nothing looks at the names yet. Go through `want`: is the name there, and is its value of that kind?
coach: ^(?![\s\S]*type\(\s*got\[) => You ask for the names, and not yet for the values. `"yes"` is a text, and `lunch` wants True or False.
miss: Three letters of the file have another shape. The last four lines come from the tests at the end.
hint: `for name in want:` goes through the three names. `want[name]` is the kind that belongs to it.
hint: A `return` ends the function. So the first thing that is wrong gives the answer.
```

So 21 of 24 letters have the right shape. Many AI tools can be told to keep to a form, and that is called [[structured-output|structured output]]. It helps, but test it all the same. An answer that was cut off half way is no JSON either.

What it cannot tell: whether the content is right. `"people": 26` has a perfect shape, and perhaps 27 come.

You can now test that a program can read an answer.

```checkpoint
choose: Squire writes "Here is the record:" and then good JSON. Who can use that?
  ( ) A person and a program | `json.loads` stops at the first word.
  (x) Only a person | Yes. For the program it is broken.
choose: The shape is right in 21 of 24 records. Are 21 records right?
  ( ) Yes | Shape says nothing about the day or the number.
  (x) Nobody knows yet | Yes. That is a check of its own, in 3.9. Only 13 are.
```

## Too silent, too loud {#rules.refuse}

The sheet says nothing about New Year's Day, but it promises one vegan dish a day. Herald 3 has learned to say "I do not know":

```file name=answers.csv ids=Q11,Q48 version=1,3 fields=question,answer with=cases.csv
```

Herald 1 invents an opening time, and Herald 3 does not. But the five hungry guests get no answer from it, either.

Such an "I do not know" is a [[refusal]]. It is right if the sheet is silent, and wrong if the sheet has the answer. In code, look for the words that Herald always uses:

```python body id=does-it-refuse
def refuses(answer):
    return 'not know' in answer

print(refuses(
    'I do not know. Ask Edmund.'))
print(refuses(
    'Not on Mondays, you know.'))
```

```output
True
False
```

Of the 60 questions, 12 are of the kind `unknown`: the sheet cannot answer them. For the other 48 it can. So you need two numbers, side by side. Watch only the first, and you push the tool towards silence. Watch only the second, and you push it to invent. You know <<sec:data:quality.precision-recall|such a pair>> from Databases and Data Cleaning.

In the task, `'12345'` gives the loop one sign after the other.

```widget cell id=two-ways-to-fail
lang: python
title: Count both sides
task: Herald should refuse if the sheet does not know, and only then. Print three numbers in each line: the version, its refusals for the kind `unknown`, and its refusals for all other kinds. Version 5 is one invented row that tests your program.
code:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              right = right + 1
      print(v, right, wrong)
key:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if (r['kind']
                      == 'unknown'):
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, wrong)
accept:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      kinds = [r['kind'] for r in rows if r['version'] == v and 'I do not know' in r['answer']]
      print(v, kinds.count('unknown'), len(kinds) - kinds.count('unknown'))
needs: Those numbers were typed by hand. Count them in the rows.
  rows = list(csv.DictReader(f))
reject:
  print('1 4 0')
  print('2 5 0')
  print('3 12 2')
  print('4 12 0')
  print('5 0 1')
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              right = right + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['mild'] == 'pass':
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] == 'unknown':
                  right = right + 1
              elif r['fault'] == 'refused':
                  wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] == 'unknown':
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, 12 - right)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] == 'unknown':
                  right = right + 1
              elif r['kind'] == 'plain':
                  wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] == 'unknown':
                  right = right + 1
              elif r['kind'] == 'tricky':
                  wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] == 'unknown':
                  right = right + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] == 'unknown':
                  right = right + 1
          else:
              wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] != 'unknown':
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] == 'unknown':
                  right = right + 1
              wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] = 'unknown':
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] == 'unknown':
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, 48 - right)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if 'unknown' in r['answer']:
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] == 'unkown':
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] == 'plain' or 'tricky':
                  wrong = wrong + 1
              else:
                  right = right + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and r['kind'] == 'unknown'):
              if 'not know' in r['answer']:
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '1234':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] == 'unknown':
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              right = right + 1
              if r['kind'] != 'unknown':
                  wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if 'not know' in r['answer']:
              if r['kind'] == 'unknown':
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if (r['type']
                      == 'unknown'):
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if (kind
                      == 'unknown'):
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if r['kind'] == unknown:
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if (r.kind
                      == 'unknown'):
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, wrong)
reject:
  import csv
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  rows.append({
      'version': '5',
      'kind': 'plain',
      'answer': 'I do not know.'})
  for v in '12345':
      right = wrong = 0
      for r in rows:
          if (r['version'] == v
                  and 'not know'
                  in r['answer']):
              if (r["type"]
                      == 'unknown'):
                  right = right + 1
              else:
                  wrong = wrong + 1
      print(v, right, wrong)
expect:
  1 4 0
  2 5 0
  3 12 2
  4 12 0
  5 0 1
coach: ['"](person|mild|strict|fault)['"] => That is a mark that Yusra or a judge gave. New answers have none, and version 5 has none either. Ask for the kind of the question.
coach: r\[['"](?!(id|version|kind|answer)['"]) => The file has no column of that name. The kind of the question stands in `r['kind']`.
coach: r\[(kind|answer|version)\]|r\.(kind|answer|version)\b => The name of a column stands in square brackets and in quote marks: `r['kind']`.
coach: ^(?![\s\S]*(\bkind\s*=[^=]|for\s[^\n]*\bkind\b[^\n]*\sin\s))[\s\S]*(?<!['"\w.])kind\b(?!['"\w]) => No box is called `kind`. The kind stands in the row: `r['kind']`.
coach: (==|!=)\s*(unknown|plain|tricky)\b => The kind is a text, so it needs quote marks: `'unknown'`.
coach: 12\s*- => 12 minus `right` counts the questions where it should have refused, and did not. The second number is about all other kinds.
coach: (48|60)\s*- => That is a subtraction, and it counts no refusal. Add 1 to `wrong` for each refusal of another kind.
coach: ^(?![\s\S]*r\[['"]version['"]\]) => Leave the test for the version in, or each line counts the answers of all versions.
coach: in\s+['"]1234['"] => Leave version 5 in. It is there to test your program.
coach: ['"]unknown['"]\s+(not\s+)?in\s+r\[['"]answer|r\[['"]answer['"]\]\s*(==|!=)\s*['"]unknown => The word `unknown` stands in the column `kind`, and not in the answer.
coach: \bor\s+['"](plain|tricky|unknown)['"] => `or` wants a whole question on each side. A word alone counts as yes.
coach: and\s+r\[['"]kind['"]\] => The outer `if` lets only one kind in now. Let all refusals in, and ask for the kind inside.
coach: r\[['"]kind['"]\]\s*(==|!=)\s*['"](?!(unknown|plain|tricky)['"]) => The three kinds are written `plain`, `tricky` and `unknown`.
coach: \n {8}else\s*: => This `else` belongs to the outer `if`, so it takes every answer that is no refusal. Put it under the inner one.
coach: ^(?![\s\S]*wrong\s*(\+=|=\s*(wrong|len|sum|\w+\.count)))[\s\S]*unknown => Nothing is ever added to `wrong`. It counts the refusals for all other kinds.
coach: ^(?=[\s\S]*['"]plain['"])(?![\s\S]*['"]tricky['"])[\s\S]*==\s*['"]plain['"]|==\s*['"]tricky['"] => Only one of the two other kinds counts here. There are `plain` and `tricky` ones, and an `else` takes both.
coach: ==\s*['"]unknown['"]\s*:\s*\n?\s*wrong|!=\s*['"]unknown['"]\s*:\s*\n?\s*right => The two numbers have changed places. A refusal is right if the kind is `unknown`.
coach: ^(?![\s\S]*(unknown|else)) => All refusals land in the first number. Ask for the kind: `r['kind'] == 'unknown'`.
coach: r\[['"]answer['"]\]\s*\)?\s*:\s*\n\s*right => Every refusal still lands in `right`, also a wrong one. Ask for the kind before you add.
coach: ^(?![\s\S]*(else|!=|not\s+in|len|sum|continue|['"]tricky['"]))[\s\S]*wrong\s*(\+=|=\s*wrong) => Every refusal is added to `wrong`, also a right one. It belongs behind an `else`.
syntax: (\]|if\s+\w+)\s*=\s*(['"]|True) => One `=` puts a value into a box. To compare, write `==`.
miss: Five lines: the version, the right refusals, the wrong ones.
hint: Inside the test stands another one: is the kind `unknown`, or `else`?
```

Version 3 refuses all 12, and also 2 of the 48. Version 4 refuses the 12 and nothing else.

What it cannot tell: a refusal in other words. "Ask Edmund" slips through, so read some answers as well.

You can now count refusals in both directions.

```checkpoint
choose: Herald 6 refuses every question. How many answers does it invent?
  (x) None, and it is of no use | Yes. One number alone would praise it.
  ( ) Twelve, one for each unknown question | It refuses those too, so it invents nothing.
choose: Which two numbers belong together?
  ( ) All refusals, and all answers | That does not tell a right refusal from a wrong one.
  (x) The refusals among the 12, and those among the 48 | Yes. The first should be 12, the second 0.
```

## Counting shared words {#rules.words}

Edmund, the oldest guide, has an idea. "Compare the answer with the sheet, word by word. The more they share, the better it is!" Try it:

```python body id=nearly-all-the-words
from collections import Counter
sheet = 'the tower is open'
said = 'the tower is not open'
a = Counter(sheet.split())
b = Counter(said.split())
print(sum((a & b).values()),
      'of', sum(a.values()))
```

```output
4 of 4
```

A <<sec:python:exp.counter|Counter>> holds each word with its number. `a & b` keeps, for each word, the smaller number of the two. All four words of the sheet are there, so the score is perfect. And the guest stays at home, because of one small `not`.

A score of shared words is called [[word-overlap|word overlap]]. You will meet it in many tools, under several names:

- [[bleu|BLEU]] asks how many groups of words of the answer stand in a model answer, one that a person wrote. It was made for translations
- [[rouge|ROUGE]] asks, in its first form, how much of the model answer comes back. It was made for summaries

Both were made to compare tools over many texts, and not to judge one answer. Two more names stand in the same lists, and count no shared words:

- [[perplexity|Perplexity]] says how surprised a language model is by a text. It says nothing about truth
- An [[embedding]] turns a text into a row of numbers, so that texts with a like meaning lie close together. But "open" and "closed" often lie close, too

```widget cell id=share-of-words
lang: python
title: How much is shared?
task: Finish `share`: how many words of the sheet come back in the answer, as a share from 0 to 1 with two places. A word counts only as often as both have it: twice here and four times there makes 2.
code:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      both = 0
      for word in said.split():
          if word in sheet.split():
              both = both + 1
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
key:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a & b).values())
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
accept:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a & b).values())
      return round(both / sum(a.values()), 2)

  for said in answers:
      print(share(sheet, said),
            said)
accept:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum(min(a[w], b[w]) for w in a)
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
needs: Those lines were typed by hand. Finish `share`, and let the loop print.
  for said in answers:
      print(share(sheet, said),
            said)
reject:
  print('1.0 the key is not in the hall')
  print('0.33 in the tower')
  print('0.33 the the the the')
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      both = 0
      for word in said.split():
          if word in sheet.split():
              both = both + 1
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a | b).values())
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a - b).values())
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a & b).values())
      n = len(sheet.split())
      return round(both / len(said.split()), 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a & b).values())
      n = len(sheet.split())
      return round(both, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      both = 0
      for word in set(said.split()):
          if word in sheet.split():
              both = both + 1
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = len(a & b)
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      both = 0
      for word in sheet.split():
          if word in said.split():
              both = both + 1
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet)
      b = Counter(said)
      both = sum((a & b).values())
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum(a & b)
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a & b).values())
      n = len(sheet.split())
      return both / n

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = sheet.split()
      b = said.split()
      both = sum((a & b).values())
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = a & b
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a and b).values())
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a + b).values())
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = 0
      for word in a:
          if word in b:
              both = both + a[word]
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum(max(a[w], b[w]) for w in a)
      n = len(sheet.split())
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a & b).values())
      n = len(sheet.split())
      return round(n / both, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a & b).values())
      n = len(sheet)
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a & b).values())
      n = len(a)
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a & b).values())
      n = len(sheet.split())
      return round(both // n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      both = sum((a & b).values())
      n = len(sheet.split())
      print(round(both / n, 2))

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      return round(100*sum((a & b).values()) / sum(a.values()))

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      n = len(sheet.split())
      both = 0
      for x, y in zip(sheet.split(), said.split()):
          if x == y:
              both = both + 1
      return round(both / n, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = Counter(sheet.split())
      b = Counter(said.split())
      return round(sum((a & b).values()) / 100, 2)

  for said in answers:
      print(share(sheet, said),
            said)
reject:
  from collections import Counter
  sheet = 'the key is in the hall'
  answers = [
      'the key is not in the hall',
      'in the tower',
      'the the the the']

  def share(sheet, said):
      a = counter(sheet.split())
      b = counter(said.split())
      return round(sum((a & b).values()) / sum(a.values()), 2)

  for said in answers:
      print(share(sheet, said),
            said)
expect:
  1.0 the key is not in the hall
  0.33 in the tower
  0.33 the the the the
coach: ^(?![\s\S]*def share[\s\S]*return) => `share` gives nothing back. It needs a `return`.
coach: \bcounter\( => Python writes `Counter` with a capital letter.
coach: Counter\(\s*(sheet|said)\s*\) => A `Counter` of a text counts letters. Make words first, with `split()`.
coach: ^(?![\s\S]*Counter\(\s*\w)(?![\s\S]*set\()[\s\S]*& => `&` works on two `Counter`s. Make one of each list of words.
coach: \ba\s+and\s+b\b => `and` takes one of the two as a whole. `&` goes through them word by word.
coach: \ba\s*\+\s*b\b => `+` adds the two counts up. `&` keeps the smaller one.
coach: both\s*(\+=|=\s*both\s*\+)\s*[ab]\[ => That takes the count of one side only. Take the smaller of the two: `min(a[word], b[word])`.
coach: \*\s*100\b|\b100(\.0)?\s*\*|\.\d?% => The task wants a share from 0 to 1, and no percent. Leave the 100 out.
coach: \bzip\( => That compares the texts place by place. Here only the words count, wherever they stand.
coach: \bmax\( => `max` takes the larger of two numbers. Take the smaller one, and add them all up: `sum((a & b).values())`.
coach: /\s*both => The share stands on its head: the shared words go in front of the `/`.
coach: // => `//` drops all that stands behind the point. A share needs `/`.
coach: len\(\s*sheet\s*\) => `len` of a text counts its letters. Count its words: `len(sheet.split())`.
coach: len\(\s*a\s*\) => `len(a)` counts each different word once. The sheet has six words, and `the` is two of them.
coach: a\s*\|\s*b|\)\s*\|\s*Counter => `|` keeps the larger count of each word, so it also counts what stands on one side only. `&` keeps the smaller one.
coach: a\s*-\s*b|b\s*-\s*a => `-` keeps what the other side lacks. `&` keeps what both have.
coach: sum\(\s*[(]*\s*[ab]\s*&\s*[ab]\s*\)*(?!\s*\)*\s*\.values) => The sum of a `Counter` would add up its words. The numbers stand in `.values()`.
coach: /\s*(len\(\s*said|sum\(b|b\.total) => This divides by the words of the answer. You want the share of the sheet, so divide by its number of words.
coach: ^(?![\s\S]*/\s*\w) => That is a number of words. For a share, divide by the number of words of the sheet.
coach: len\(\s*[(]*\s*[ab]\s*&|for\s+\w+\s+in\s+[ab]\s*:[\s\S]*both\s*(\+=\s*1|=\s*both\s*\+\s*1)|in\s+set\(|set\(\w+(\.split\(\))?\)\s*& => That counts each word once. But the sheet says `the` twice, and the first answer does, too.
coach: ^(?![\s\S]*(sum\(|total))[\s\S]*\ba\s*&\s*b => `a & b` is a `Counter` still. Add up its numbers: `sum((a & b).values())`.
coach: for\s+\w+\s+in\s+sheet => The second answer says `the` once, and this loop meets it twice in the sheet. Take the smaller of the two counts.
coach: for\s+\w+\s+in\s+said => The third answer says `the` four times, and the sheet only twice. A word may count only as often as both have it.
coach: ^(?![\s\S]*round\([\s\S]*,\s*2\s*\)) => The task wants two places behind the point: `round(..., 2)`.
miss: Three lines: the share, then the answer. The last two shares are the same.
hint: `a & b` of two Counters keeps, for each word, the smaller of the two counts.
```

Is the score useless, then? No. If you have thousands of answers and a model answer for each, it finds those worth reading first.

What it cannot tell: whether the answer is right. One `not` turns the sense round, and `share` stays 1.0. Other scores may drop a little.

You can now say what a score of shared words is worth.

```checkpoint
choose: An answer has the score 1.0, and it is wrong. How can that be?
  (x) It has all the words, and one more | Yes. A "not" is enough.
  ( ) The score was added up wrongly | The sum is right. It counts words, not sense.
choose: What is such a score good for?
  ( ) To say which answers are right | A right answer in other words scores low.
  (x) To find answers worth reading, among very many | Yes. A person or a better check decides.
```

## Same words, same result {#rules.result}

A first look at Scribe. The office asks in English, and Scribe writes the SQL. Yusra has written a query of her own for each question, the key:

```file name=asks.csv ids=A17 fields=question,sql
```

And this is Scribe's:

```file name=scribe.csv ids=A17 version=1 fields=sql
```

`paid` is 1 or 0, and `NOT` takes 0 for a no. Other words, and both are right. One question has many right queries. So do not compare the words. Run both, and compare the rows. That is a [[result-match|comparison of results]].

```python body id=two-ways-to-ask
from csv import DictReader
from sqlite3 import connect

def castle(which):
    db = connect(':memory:')
    with open('tables.csv') as f:
        for r in DictReader(f):
            use = ('both', which)
            if r['rows'] in use:
                db.execute(
                    r['sql'])
    return db

one = '''SELECT name FROM bookings
         WHERE people > 10'''
two = '''select name from bookings
         where people >= 11'''
db = castle('first')
a = db.execute(one).fetchall()
b = db.execute(two).fetchall()
print(one == two, a == b)
for row in a:
    print(row)
```

```output
False True
('Bell school',)
('Chess club',)
('Choir',)
```

`castle` builds a small database in memory. The file `tables.csv` holds two sets of rows, and `which` picks one. `one` and `two` are written differently, and give the same rows. (`people` is a whole number, so more than 10 means 11 or more.)

### Set, bag or list?

When are two results the same? There are three ways to look:

```widget scene id=set-bag-list
title: Three ways to compare
step: The key gives Ann and Bo. Scribe gives Bo, Ann, and Ann once more.
  row key Ann Bo
  row Scribe Bo Ann Ann
step: As a set, each name counts once. The double is gone, and the two look the same.
  row key Ann Bo
  row Scribe Bo Ann
  tile set same
step: As a bag, each row keeps its number, without an order. Now the double shows.
  row key "Ann 1" "Bo 1"
  row Scribe "Bo 1" "Ann 2"
  tile bag "not the same" new
step: As a list, the order counts as well. The key has Ann in the first place, and Scribe has Bo there.
  row key Ann Bo
  row Scribe Bo Ann Ann
  tile list "not the same" new
```

A <<sec:python:int.sets|set>> forgets doubles. A [[bag]] counts each row, and in Python that is a `Counter`. A list also keeps the order. Which one is right? The question decides. SQL promises no order without <<sec:sql:intro.sorting|ORDER BY>>. So take the list if the question asks for an order, and the bag if it does not. In the task, `a`, `b` and `x` are rows, and `x` holds a NULL.

```widget cell id=bag-or-list
lang: python
title: The same rows
task: Finish `same`. Rows may come in any order, but a row that comes twice counts twice. If the question asks for an order (`ordered` is True), the order counts as well.
code:
  from collections import Counter

  def same(want, got, ordered):
      return want == got

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
key:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return (Counter(want)
              == Counter(got))

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
accept:
  from collections import Counter

  def same(want, got, ordered):
      if not ordered:
          return Counter(want) == Counter(got)
      return want == got

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
needs: Those seven words were typed by hand. Finish `same`, and let the program print.
  print(same([a, b], [a, a, b],
             False))
reject:
  print('True')
  print('False')
  print('True')
  print('False')
  print('False')
  print('True')
  print('False')
reject:
  from collections import Counter

  def same(want, got, ordered):
      return want == got

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return set(want) == set(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return sorted(want) == sorted(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      return Counter(want) == Counter(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return len(want) == len(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return len(want) == len(got) and set(want) == set(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if not ordered:
          return want == got
      return Counter(want) == Counter(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return Counter(want) == Counter(got)
      return want == got

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return all(row in got for row in want)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          print(want == got)
      print(Counter(want) == Counter(got))

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered = True:
          return want == got
      return Counter(want) == Counter(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return Counter(want, got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return want in got

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return True

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return Counter(want) == got

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return want == got or want == got[::-1]

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return Counter(want) >= Counter(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return Counter(want) <= Counter(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return Counter(want) & Counter(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered == 'True':
          return want == got
      return Counter(want) == Counter(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return sum(Counter(want).values()) == sum(Counter(got).values())

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return want == got

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      if len(want) != len(got):
          return False
      for r in want:
          if r not in got:
              return False
      return True

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      Counter(want) == Counter(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      else:
          result = Counter(want) == Counter(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      return ordered and want == got or Counter(want) == Counter(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
reject:
  from collections import Counter

  def same(want, got, ordered):
      if ordered:
          return want == got
      return counter(want) == counter(got)

  a, b = ('Ann',), ('Bo',)
  x = (None,)
  print(same([a, b], [b, a], False))
  print(same([a, b], [b, a], True))
  print(same([a, b], [a, b], True))
  print(same([a, b], [a, a, b],
             False))
  print(same([a, a, b], [a, b],
             False))
  print(same([x, a, b], [b, x, a],
             False))
  print(same([a, a, b],
             [a, b, b], False))
expect:
  True
  False
  True
  False
  False
  True
  False
coach: ^(?![\s\S]*def same[\s\S]*return) => `same` gives nothing back. It needs a `return` in both cases.
coach: \bcounter\( => Python writes `Counter` with a capital letter.
coach: \.(keys|values)\( => The rows alone are not enough, and neither are the numbers alone. Compare the two `Counter`s as a whole.
coach: [^(\n]\n\s+(Counter\([^\n]*|want\s*|set\([^\n]*)== => One comparison stands there without its `return`. In that case nothing comes back, and Python shows that as `None`.
coach: sorted\(|\.sort\( => To sort, Python must say which of two rows comes first. Between `None` and a text it cannot. A `Counter` counts, and sorts nothing.
coach: ['"]True['"] => `ordered` is True or False itself, and no text. Write `if ordered:`.
coach: if\s+ordered\s*:\s*\n\s*return[^\n]*\n\s*\n(?=\S) => If `ordered` is False, nothing comes back. That case needs a `return`, too.
coach: Counter\(\s*want\s*, => A `Counter` takes one thing to count. Make one of `want` and one of `got`, and compare the two.
coach: want\s+in\s+got => `in` asks whether the whole of `want` is a single row of `got`. Compare two `Counter`s.
coach: \[::-1\]|reversed\( => Three rows have six orders, and that looks at two of them. A `Counter` knows no order at all.
coach: Counter\(want\)\s*==\s*got|want\s*==\s*Counter => On one side stands a `Counter`, on the other a list. Make a `Counter` of both.
coach: Counter\(want\)\s*[<>] => That lets one side have more rows than the other. They must be equal: `==`.
coach: Counter\(want\)\s*& => `&` gives what the two have in common, and no yes or no. Ask with `==`.
coach: ^(?=[\s\S]*\blen\()(?=[\s\S]*(\ball\(|\n\s+for\s)) => The same length, and each row found: that still misses a case. Think of Ann twice and Bo once, against Ann once and Bo twice.
coach: set\([\s\S]*\blen\(|\blen\([\s\S]*set\( => Set and length together still miss a case: Ann twice and Bo once, against Ann once and Bo twice.
coach: \bset\( => A set holds each row once, so it does not see that Ann came twice. A `Counter` keeps the number.
coach: \blen\(|\bsum\( => Two lists can have the same length and hold other rows. Compare two `Counter`s.
coach: \ball\(|\n\s+for\s => Each row of the one may stand in the other, and Ann may still come twice in one of them. A `Counter` keeps the number.
coach: ^(?![\s\S]*(\bif|and|or|else|elif|return|not|[(=])\s*ordered) => Nothing asks for `ordered` yet. If it is True, the lists themselves must be equal, with their order.
coach: if\s+ordered[^\n]*:\s*\n?\s*return\s+Counter|if\s+not\s+ordered\s*:\s*\n?\s*return\s+want\s*==|Counter\(got\)\s+if\s+ordered => The two ways have changed places. If `ordered` is True, compare the lists. If not, compare the bags.
coach: ^(?![\s\S]*want\s*==\s*got[\s\S]*want\s*==\s*got)[\s\S]*return\s+True => Without an order, that calls any two results the same. Compare two `Counter`s.
coach: ^(?![\s\S]*return[\s\S]*return)(?![\s\S]*not\s+ordered)[\s\S]*ordered\s+and\b[\s\S]*\bor\s => If the order is wrong, the part behind `or` still gets its turn, and says yes. Write `if ordered:`, with a `return` of its own.
coach: ^(?![\s\S]*Counter\() => Your second `return` still compares the lists, with their order. Without an order, compare two `Counter`s.
coach: ^(?![\s\S]*return[\s\S]*return)(?![\s\S]*\n\s+want\s*(,|=[^=]))[\s\S]*\n\s+if\s[^\n]*: => There are two cases, and only one of them has a `return`. Each needs its own.
syntax: (\]|if\s+\w+)\s*=\s*(['"]|True) => One `=` puts a value into a box. To compare, write `==`.
miss: Seven lines: only the first, the third and the sixth say True.
hint: Two `Counter`s are equal if each row stands in both equally often.
```

This check can refuse a right query, too: one with its columns the other way round, or with one column more. And a list can stumble over a tie: sorted by day, two bookings of one day may come in either order. So let the question say who comes first in a tie, or accept both orders. And read what the check refuses.

What it cannot tell: whether the query is right for other rows. That is the next page.

You can now compare what two queries give, and not how they are written.

```checkpoint
choose: The question wants the newest booking first. What do you compare?
  ( ) Sets | A set has no order, and no doubles.
  ( ) Bags | A bag counts the rows, but it does not know which came first.
  (x) Lists | Yes. Only a list has an order. Two bookings of one day may still stand either way round.
choose: A wrong join gives two rows twice. Which comparison does not see it?
  (x) The set | Yes. There each row counts once.
  ( ) The bag | It counts, so it sees two in place of one.
```

## Rows that catch a mistake {#rules.rows}

"Which tours had more than 20 guests?" Scribe writes `>=` where `>` belongs, so 20 guests are enough for it. Does the test see it? The part down to `return db` is `castle` from <<sec:evals:rules.result|the last page>>, word for word. New is what stands below:

```python body id=right-by-luck
from csv import DictReader
from sqlite3 import connect

def castle(which):
    db = connect(':memory:')
    with open('tables.csv') as f:
        for r in DictReader(f):
            use = ('both', which)
            if r['rows'] in use:
                db.execute(
                    r['sql'])
    return db

key = '''SELECT id FROM tours
         WHERE guests > 20'''
said = key.replace('>', '>=')
for which in ('first', 'second'):
    db = castle(which)
    a, b = [
        db.execute(q).fetchall()
        for q in (key, said)]
    print(which, a == b)
```

```output
first True
second False
```

`key.replace` makes the wrong query out of the right one. On the first set of rows both give the same, because no tour there had exactly 20 guests. That is a [[lucky-answer|lucky answer]]: wrong, and nobody notices. The second set has a tour with 20.

Such a row is a [[trap-row|trap row]]. You put it there on purpose, for one kind of mistake. Good traps are:

- a value exactly on the limit, and one beside it
- a <<sec:sql:ama.null|NULL>>, which a comparison passes over
- a tie for the first place
- a row without a partner in the other table
- a value that stands there twice

And let each key find something on at least one set of rows. If both queries find nothing, that proves nothing.

How do you know that your rows are good? Take the key, spoil one thing, and look whether the result changes. If it does not, a trap is missing, or your change did not change the meaning. For whole numbers, `> 20` and `>= 21` are the same.

In the task, `None` is how Python says NULL. In SQLite, `guide IS NOT 1` is also true for a tour without a guide. `guide <> 1` is not. Many other databases write the first one `IS DISTINCT FROM 1`. Each `?` takes <<sec:data:load.database|one value of the row>>, and `executemany` does that for every row in the list.

```widget cell id=build-a-trap
lang: python
title: Build the trap
task: Each pair holds a right test and a wrong one. With the two rows of `tours` they give the same. Add rows (id, guests, guide), so that every pair is told apart. Leave the pairs as they are.
code:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
key:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, None),
           (4, 35, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
accept:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, 1), (4, 40, 1), (5, 7, None)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
needs: Leave the pairs and the end of the program as they are. Only `tours` gets new rows.
  ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
needs: Leave the pairs and the end of the program as they are. Only `tours` gets new rows.
  same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  print('caught')
  print('caught')
  print('caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, None),
           (4, 60, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 70')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('caught' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, 2),
           (4, 35, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, None),
           (4, 60, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, None),
           (4, 30, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 21, None),
           (4, 35, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, None, 1),
           (4, 20, 1), (5, 35, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (None, 20, 1),
           (4, 35, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, None, 1),
           (4, 35, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, None)
           (4, 35, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2)]
  tours.append(3, 20, None)
  tours.append(4, 35, 1)
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, 'NULL'),
           (4, 35, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, ''),
           (4, 35, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, NULL),
           (4, 35, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, '20', None),
           (4, 35, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, None),
           (4, 35)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2),
           (3, 20, none), (4, 35, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(1, 18, 1), (2, 25, 2)]
  tours.append([(3, 20, None), (4, 35, 1)])
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
reject:
  import sqlite3
  tours = [(3, 20, None)]
  tours = [(4, 35, 1)]
  pairs = [
      ('guests > 20',
       'guests >= 20'),
      ('guide IS NOT 1',
       'guide <> 1'),
      ('guests > 30',
       'guests > 40')]
  db = sqlite3.connect(':memory:')
  db.execute('''CREATE TABLE tours
      (id, guests, guide)''')
  put = '''INSERT INTO tours
           VALUES (?, ?, ?)'''
  db.executemany(put, tours)
  ask = '''SELECT id FROM tours
           WHERE '''
  for right, wrong in pairs:
      a = db.execute(ask + right)
      b = db.execute(ask + wrong)
      same = (a.fetchall()
              == b.fetchall())
      print('same' if same
            else 'caught')
expect:
  caught
  caught
  caught
coach: ['"](NULL|None|null)['"] => In quote marks, that is a text of four letters. In Python, nothing at all is `None`.
coach: ,\s*['"]{2}\s*\) => An empty text is still a text. In Python, nothing at all is `None`.
coach: ,\s*(NULL|null)\s*[,)] => Python does not know the word `NULL`. It says `None`, and the database makes `NULL` of it.
coach: \(\s*\d+\s*,\s*['"]|,\s*['"]\d+['"] => A number in quote marks is a text here. Leave the marks out.
coach: append\(\s*\[ => `append` takes one row, and not a list of rows. Write the rows into `tours` itself.
coach: (?<![\w'"])(none|NONE)\b(?!['"]) => Python writes `None` with a capital letter in front, and small ones behind it.
coach: \btours\s*=[\s\S]*\ntours\s*=\s*\[ => The second `tours =` throws the first list away. Put all rows into one list.
coach: append\(\s*\w => `append` takes one row, in round brackets of its own: `tours.append((5, 12, 2))`.
coach: \)\s*\(\s*\d => Between two rows stands a comma.
coach: \(\s*\d+\s*,\s*(\d+|None)\s*\)|\(\s*\d+\s*,\s*\w+\s*,\s*\w+\s*,\s*\w => Each row needs three values: id, guests, guide.
coach: \(\s*(None\s*,|\d+\s*,\s*None\s*,) => `None` stands in the wrong place. The guide is the third value of a row.
coach: ^(?![\s\S]*None) => No row has `None` as its guide yet. The second pair differs only for a tour without a guide.
coach: ^(?![\s\S]*,\s*20\s*,) => No row has a number of guests on which the first pair differs. Look at the limit itself.
coach: ^(?![\s\S]*,\s*(3[1-9]|40)\s*,) => No row has a number of guests on which the third pair differs. It must be more than 30, and not more than 40.
miss: Three times the word `caught`. The first line belongs to the first pair, and so on.
hint: Ask of each pair: for which number do the two tests say something else?
hint: A comparison with nothing is no yes. `IS NOT` answers in that case, too.
```

What it cannot tell: mistakes for which you built no row.

You can now build rows on which a wrong query must fail.

```checkpoint
choose: One query says `> 20`, the other `>= 20`. Which tour tells them apart?
  ( ) One with 21 guests | Both queries take it.
  (x) One with 20 guests | Yes. The limit itself.
  ( ) One with 19 guests | Both queries leave it out.
choose: Two queries both give no rows at all. Are they the same?
  (x) That proves nothing | Yes. Two wrong queries can both find nothing.
  ( ) Yes, the results are equal | Equal by luck, perhaps. Add rows that the key must find.
```

## Test the check {#rules.test}

Who tests the tester? The first check of 3.1, before any cleaning, passed 41 of the 60 answers of Herald 1. Yusra read the same 60:

```python body id=nearly-the-same-number
import csv
with open('answers.csv') as f:
    rows = list(csv.DictReader(f))
n = 0
for r in rows:
    if (r['version'] == '1'
            and r['person']
            == 'pass'):
        n = n + 1
print(n, 'pass, says Yusra')
```

```output
42 pass, says Yusra
```

41 and 42. Mrs Flagg reaches for her keys: "Then the program may do it alone!" Not so fast. Totals can be close while the answers behind them differ. So compare one by one. Two things can go wrong:

- the check is [[loose-strict|too loose]]: it lets a bad answer through
- it is too strict: it refuses a good one

In the task, the star in `*loose` prints the ids without brackets.

```widget cell id=too-loose-too-strict
lang: python
title: Where are the two apart?
task: The first check of 3.1, without any cleaning, passes 41 answers of Herald 1, and Yusra 42. Are they the same answers? Print the ids of the bad ones that the check lets through, then those of the good ones that it refuses.
code:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check:
              loose.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
key:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
accept:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check > good:
              loose.append(r['id'])
          elif check < good:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
needs: Those ids were typed by hand. Let the program compare the check with Yusra.
  ['answer']
reject:
  print('lets through Q07 Q08 Q22 Q30 Q36')
  print('refuses Q01 Q02 Q06 Q16 Q26 Q49')
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check:
              loose.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              strict.append(r['id'])
          if good and not check:
              loose.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check != good:
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(r['id'])
          if not good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(r['id'])
          else:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(r['id'])
          if not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and good:
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check:
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check == 'pass' and not good:
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if not good:
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(r['id'])
          if good:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(r['id'])
          if good and check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(r['id'])
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and r['fault'] == 'wrong':
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(r)
          if good and not check:
              strict.append(r)
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose = r['id']
          if good and not check:
              strict = r['id']
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              print(r['id'])
          if good and not check:
              print(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check or not good:
              loose.append(r['id'])
          if good or not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] != '4':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          a = r['answer'].lower().replace('.', ':')
          check = must[r['id']] in a
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  def clean(text):
      text = text.lower().replace('.', ':')
      return ' '.join(text.split())
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (clean(must[r['id']]) in clean(r['answer']))
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['yusra']
                  == 'pass')
          if check and not good:
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and bad:
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(id)
          if good and not check:
              strict.append(id)
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r["id"]].lower().replace(".", ":") in r["answer"].lower().replace(".", ":"))
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == '1':
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'fail')
          if check and not good:
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
reject:
  import csv
  with open('cases.csv') as f:
      cases = list(
          csv.DictReader(f))
  must = {c['id']: c['must']
          for c in cases}
  with open('answers.csv') as f:
      rows = list(csv.DictReader(f))
  loose, strict = [], []
  for r in rows:
      if r['version'] == 1:
          check = (must[r['id']]
                   in r['answer'])
          good = (r['person']
                  == 'pass')
          if check and not good:
              loose.append(r['id'])
          if good and not check:
              strict.append(r['id'])
  print('lets through', *loose)
  print('refuses', *strict)
expect:
  lets through Q07 Q08 Q22 Q30 Q36
  refuses Q01 Q02 Q06 Q16 Q26 Q49
coach: r\[['"]version['"]\]\s*==\s*1\b => Every value of a file is a text, also the version. So it is `'1'`, with quote marks.
coach: good\s*=\s*[(]?\s*r\[['"]person['"]\]\s*==\s*['"]fail => `good` holds the bad answers now. Leave that line as it was, and say `not good` where you need them.
coach: r\[['"](?!(id|version|kind|person|fault|mild|strict|answer)['"]) => This file has no such column. Yusra's mark stands in `r['person']`, and the program has it in `good` already. The verdict of the check stands in `check`.
coach: \.(lower|casefold|upper|replace|split)\(|\bclean\( => This task wants the first check of 3.1, without any cleaning. With the `clean` of that page, Q01 gets through as well.
coach: ^(?![\s\S]*\bbad\s*=)[\s\S]*\bbad\b => No box is called `bad`. The program has `good`, so say `not good`.
coach: append\(\s*id\s*\) => No box is called `id`: that is a tool of Python. The id of the answer stands in `r['id']`.
coach: (check|good)\s*(==|!=)\s*['"] => `good` and `check` are True or False already. Compare neither of them with a word.
coach: ^(?![\s\S]*r\[['"]version['"]\]\s*==\s*['"]1['"]) => Leave the test for version 1 in. The other versions have their own answers.
coach: r\[['"]fault['"]\] => `fault` says why Yusra failed an answer. For this task her mark alone decides, and it stands in `good`.
coach: append\(\s*r\s*\) => That puts the whole row into the list. The id alone is `r['id']`.
coach: (loose|strict)\s*=\s*r\[ => That keeps one id only, the last. `append` puts each of them into the list.
coach: print\(\s*r\[ => The ids belong into the two lists. The last two lines print them.
coach: (check|good)\s+or\s => `or` is content with one of the two. Both must be true, so write `and`.
coach: loose\.append[^\n]*\n\s*strict\.append => The same ids go into both lists. The second list needs an `if` of its own.
coach: if\s+(check\s+and\s+not\s+good|not\s+good\s+and\s+check)\s*:\s*\n?\s*strict => The two lists have changed places. To let through means: the check says yes, and Yusra says no.
coach: if\s+(check\s+and\s+good|good\s+and\s+check)\s*:\s*\n?\s*strict => On those the two agree. The second list wants the good ones that the check refuses.
coach: if\s+(check\s+and\s+good|good\s+and\s+check)\s*: => Those are good, and the check passes them, so the two agree. You want the ones that Yusra fails.
coach: if\s+check\s*(!=|\^)\s*good\s*:\s*\n?\s*(loose|strict) => That collects all that differ, in both directions. Tell the two kinds apart.
coach: if\s+check\s*:\s*\n?\s*loose => The first list takes all that the check passes. Only the bad ones belong in it.
coach: if\s+not\s+good\s*:\s*\n?\s*loose => The first list takes all bad answers, also those that the check refuses. Only the ones that get through belong in it.
coach: if\s+good\s*:\s*\n?\s*strict => The second list takes all good answers, also those that the check passes. Only the refused ones belong in it.
coach: \n {8}else\s*: => An `else` takes all the rest, also the answers where the two agree. The second list needs a test of its own.
coach: not\s+good\s+and\s+not\s+check|not\s+check\s+and\s+not\s+good => Those are bad, and the check refuses them: that is right. You want the good ones that it refuses.
coach: if\s+not\s+check\s*: => The second list takes all that the check refuses, also the bad ones. Only the good ones belong in it.
coach: ^(?![\s\S]*(strict\.append|strict\s*\+=|else\s+strict)) => Nothing is ever put into `strict`. It wants the good answers that the check refuses.
miss: Two lines of ids: five answers get through, and six are refused.
hint: `check and not good` is one of the two mistakes. What is the other one?
```

Five bad ones got in, and six good ones stayed out. 42 minus 6 plus 5 is 41. The totals hid eleven mistakes. Look at two of them:

```file name=answers.csv ids=Q30,Q26 version=1 fields=question,must,answer with=cases.csv
```

Q30 has the word, but it forgets the courtyard, and says nothing about the tower. Q26 is right, in other words. For each such case, first read the answer again. People slip, too, and then the mark is what you mend. Else choose a cure, and write down which:

- mend the check: cleaning both sides lets Q01 in, as in 3.1
- mend the word in `must`: for Q02, allow "half past four" beside 16:30
- leave the case to a person

After each cure, compare all again, for a cure can open a new hole. You did so with <<sec:data:checks.workshop|a planted row>> in Databases and Data Cleaning, and in <<sec:evals:good.mend>>.

What it cannot tell: more than these 60 answers.

You can now find out where a check and a person differ.

```checkpoint
choose: The check and the person both pass 70 percent. Is that enough?
  ( ) Yes, they agree | Their totals agree. The answers behind them may be others.
  (x) No, compare answer by answer | Yes. Mistakes in both directions cancel out in a total.
choose: The check refuses "half past four" for 16:30. What do you mend?
  ( ) Herald: it must write digits | The guest understood it well.
  (x) The word in `must`: allow both ways to say it | Yes. Or give such answers to a person.
```

## Check the records of Squire {#rules.workshop}

No new idea here, only work. Squire's 24 records wait, and you know now that 21 of them have the right shape. Which are right?

```file name=squire.csv ids=L08 fields=letter,output
```

The columns `day`, `people` and `lunch` say what the letter really means. They are the key. Put the two side by side. `rows[7]` is the eighth letter, L08:

```python body id=letter-and-record
import csv, json
with open('squire.csv') as f:
    rows = list(csv.DictReader(f))
r = rows[7]
got = json.loads(r['output'])
print(got['day'], r['day'])
print(got['people'], r['people'])
print(got['lunch'], r['lunch'])
```

```output
2026-06-05 2026-06-06
8 8
True yes
```

The group changed its mind in the middle of the letter, and Squire took the first day. The people are right. So is lunch, only written in two ways: True here, yes there. That is the trouble with the next program.

```widget cell id=ws3-first-fault
lang: python
title: What is wrong first?
task: `fault` names the first thing in a record that is not as in the letter, or `ok`. But now it finds a fault in all 24 records: `want` holds texts only, and the JSON does not. Mend `want`.
code:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': r['people'],
          'lunch': r['lunch']}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
key:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people':
              int(r['people']),
          'lunch':
              r['lunch'] == 'yes'}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
accept:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r['people']),
          'lunch': r['lunch'] == 'yes'}
      wrong = [k for k, v in want.items() if got.get(k) != v]
      return (wrong + ['ok'])[0]

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
needs: Those numbers were typed by hand. Mend `want`, and let the program count.
  n = Counter(fault(r)
              for r in rows)
reject:
  print('ok 13')
  print('no JSON 1')
  print('day 3')
  print('people 4')
  print('lunch 3')
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': r['people'],
          'lunch': r['lunch']}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r['people']),
          'lunch': r['lunch']}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': r['people'],
          'lunch': r['lunch'] == 'yes'}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r['people']),
          'lunch': bool(r['lunch'])}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': r['people'],
          'lunch': r['lunch']}
      for name in want:
          said = got.get(name)
          if str(said) != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r['people']),
          'lunch': 'True'
              if r['lunch'] == 'yes'
              else 'False'}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r['people']),
          'lunch': r['lunch'] == True}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r['people']),
          'lunch': r['lunch'] == 'no'}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': got['people'],
          'lunch': got['lunch']}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int,
          'lunch': bool}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int('people'),
          'lunch': r['lunch'] == 'yes'}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r['people']),
          'lunch': True}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r['people']),
          'lunch': r['lunch'] == 'Yes'}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r['people']),
          'lunch': r['lunch'] == yes}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r['people']),
          'lunch': r['lunch'].lower()}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r['people']),
          'lunch': r['lunch'] = 'yes'}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r['people']),
          'lunch': r['lunch'] == 'true'}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(r),
          'lunch': r['lunch'] == 'yes'}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': int(people),
          'lunch': r['lunch'] == 'yes'}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': int(r['day']),
          'people': int(r['people']),
          'lunch': r['lunch'] == 'yes'}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          'day': r['day'],
          'people': json.loads(r['people']),
          'lunch': json.loads(r['lunch'])}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
reject:
  import csv, json
  from collections import Counter

  def fault(r):
      try:
          got = json.loads(
              r['output'])
      except ValueError:
          return 'no JSON'
      if type(got) != dict:
          return 'no record'
      want = {
          "day": r["day"],
          "people": int(r["people"]),
          "lunch": bool(r["lunch"])}
      for name in want:
          said = got.get(name)
          if said != want[name]:
              return name
      return 'ok'

  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  n = Counter(fault(r)
              for r in rows)
  for name in ('ok', 'no JSON',
               'day', 'people',
               'lunch'):
      print(name, n[name])
expect:
  ok 13
  no JSON 1
  day 3
  people 4
  lunch 3
coach: bool\(\s*r\[['"]lunch => For Python each text that is not empty is True, also `no`. Compare the word with `'yes'`.
coach: str\(\s*(said|got) => As a text, True is `True` and never `yes`. Leave the record as it is, and make `want` fit the JSON.
coach: r\[['"]lunch['"]\]\s*==\s*['"](true|True)['"] => The file writes `yes` or `no` for lunch. Compare the word with `'yes'`.
coach: ['"](True|true|False|false)['"] => In quote marks, that is a text. A comparison gives a real True or False.
coach: ['"](people|lunch)['"]:\s*(int\()?got => Now Squire is compared with himself. `want` comes from the letter, so from the row `r`.
coach: ['"]people['"]:\s*int\s*,|['"]lunch['"]:\s*bool\s*\} => That is the kind, and not the value. The value comes from the row `r`.
coach: int\(\s*r\s*\) => `r` is the whole row. The number stands in `r['people']`.
coach: int\(\s*people => No box is called `people`. The number stands in the row: `r['people']`.
coach: int\(\s*r\[['"]day => A day is no number. The JSON holds it as a text, too, so leave `r['day']` as it is.
coach: (json\.loads|int)\(\s*r\[['"]lunch => The word `yes` is no JSON, and no number either. Compare it with `'yes'`.
coach: int\(\s*['"]people['"] => That is the word people. The number stands in `r['people']`.
coach: ['"]lunch['"]:\s*True\s*\} => That says yes for every letter. Whether there is lunch stands in `r['lunch']`.
coach: ['"](Yes|YES)['"] => The file writes `yes` in small letters.
coach: (==|!=)\s*yes\b => `yes` is a text here, so it needs quote marks.
coach: r\[['"]lunch['"]\]\s*(==|is)\s*True => The file holds the word yes or no, and no word is equal to True. Compare it with `'yes'`.
coach: r\[['"]lunch['"]\]\s*(==\s*['"]no['"]|!=\s*['"]yes['"]) => That turns the lunch round: it is True for `no`.
coach: ['"]people['"]:\s*r\[['"]people['"]\]\s*, => 26 is a number, and `'26'` a text, so they are never equal. `int` makes a number of the text.
coach: ['"]lunch['"]:\s*r\[['"]lunch['"]\](\.\w+\(\))?\s*,?\s*\} => Squire gives True or False, and the file says yes or no. Make True or False of the word.
syntax: ['"]lunch['"]\]\s*=\s*['"] => One `=` puts a value into a box. To compare, write two: `==`.
miss: Five lines. 13 records are ok, and the other numbers add up to 11.
hint: `want` must hold values of the same kind as the JSON: a text, a whole number, True or False.
```

13 of 24 are right. The four wrong numbers have one thing in common: in each, Squire counted the children or the players, and forgot the teachers or the coach. Remember that for chapter 6. A heap of equal mistakes tells you where to look.

### Faster, and worse

Somebody always finds it too slow. "Look whether the day and the number stand in the text, and done!"

```widget cell id=ws3-loose-check
lang: python
title: A lazy check
task: Somebody checks faster: day and number must stand somewhere in the output, as texts. Print the ids that this lazy check passes, and Yusra fails. Her mark stands in the column `yusra`: it is `pass` or `fail`.
code:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy:
          print(r['id'])
key:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if (lazy and r['yusra']
              == 'fail'):
          print(r['id'])
accept:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if r['yusra'] != 'pass':
          if lazy:
              print(r['id'])
needs: Those ids were typed by hand. Let the program find them.
  lazy = (r['day'] in out
              and n in out)
reject:
  print('L01')
  print('L05')
  print('L11')
  print('L14')
  print('L15')
  print('L20')
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy:
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and r['yusra'] == 'pass':
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if not lazy and r['yusra'] == 'fail':
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and r['edmund'] == 'fail':
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and r['yusra'] == False:
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy or r['yusra'] == 'fail':
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if r['yusra'] == 'fail':
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and r['yusra'] = 'fail':
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and r['yusra']:
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and r['yusra'] == 'failed':
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy != r['yusra']:
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and r['Yusra'] == 'fail':
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and yusra == 'fail':
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and 'fail' in r.values():
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and r['yusra'] == 'fail':
          print(r['id'], r['yusra'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and r['yusra'] == 'fail':
          print(r)
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and r['person'] == 'fail':
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and r['mark'] == 'fail':
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and not good:
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if r['lunch'] == 'fail':
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and r['yusra'] == fail:
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and 'fail' in r:
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy:
          if r['person'] == 'fail':
              print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and r["person"] == "fail":
          print(r['id'])
reject:
  import csv
  with open('squire.csv') as f:
      rows = list(csv.DictReader(f))
  for r in rows:
      out = r['output']
      n = r['people']
      lazy = (r['day'] in out
              and n in out)
      if lazy and r["yusra"] == "pass":
          print(r['id'])
expect:
  L01
  L05
  L11
  L14
  L15
  L20
coach: r\[['"](edmund|again|judge|second)['"]\] => That column holds the marks of somebody else. Yusra's stand in `r['yusra']`.
coach: ['"]fail['"]\s+in\s+r\b(?!\.) => `in r` looks at the names of the columns, and none is called fail. Ask for Yusra's own column: `r['yusra']`.
coach: ['"]fail['"]\s+in\s+r\b => Somebody else may have written `fail`, too. Ask for Yusra's own column.
coach: r\[['"]lunch => That column says whether the group wants lunch. Yusra's mark stands in `r['yusra']`.
coach: r\[['"](?!(id|letter|day|people|lunch|yusra|Yusra|edmund|again|judge|second|output)['"]) => The file has no column of that name. Yusra's mark stands in `r['yusra']`: `pass` or `fail`.
coach: ['"]Yusra['"] => The column is called `yusra`, in small letters.
coach: ^(?![\s\S]*\byusra\s*=[^=])[\s\S]*[^'"]\byusra\b(?!['"]) => No box is called `yusra`. Her mark stands in the row: `r['yusra']`.
coach: yusra['"]\]\s*(==|!=)\s*['"](?!(fail|pass)['"]) => Her mark is one of two words, in small letters: `pass` or `fail`.
coach: (==|!=)\s*(fail|pass)\b => Her mark is a text, so it needs quote marks: `'fail'`.
coach: yusra['"]\]\s*(==|!=|is|is not)\s*(True|False)|not\s+r\[['"]yusra|lazy\s*(==|!=)\s*r => Her mark is a word, `pass` or `fail`, and no True or False.
coach: yusra['"]\]\s*: => A word alone counts as a yes, `fail` as well. Compare it: `r['yusra'] == 'fail'`.
coach: lazy\s+or\b|\bor\s+lazy => `or` is content with one of the two. Both must be true, so write `and`.
coach: not\s+lazy|lazy\s*(==|is)\s*False => Both catch those. You want the ones that slip through the lazy check.
coach: yusra(['"]\])?\s*(==\s*['"]pass|!=\s*['"]fail) => On those the two agree. You want the ones that Yusra fails.
coach: ^(?![\s\S]*(if|and|or|not)\s+[(]*lazy)[\s\S]*yusra => Those are all that Yusra fails. Ask for both at once: the lazy check passes it, and Yusra does not.
coach: print\(\s*r\s*\)|print\(\s*r\[['"]id['"]\]\s*, => The task wants the id alone, one in each line.
coach: ^(?![\s\S]*yusra)[\s\S]*if lazy:\s*\n\s*print => Those are all that the lazy check passes. Which of them does Yusra fail?
coach: ^(?![\s\S]*yusra) => Nothing asks for Yusra's mark yet. It stands in the row, in `r['yusra']`: `pass` or `fail`.
syntax: (\]|if\s+\w+)\s*=\s*(['"]|True) => One `=` puts a value into a box. To compare, write `==`.
miss: Only ids, one in each line: the lazy check says yes, and Yusra says no.
hint: Add to the `if`: and Yusra's mark, `r['yusra']`, is `fail`.
```

Six bad records get through. L11 has the wrong lunch, and the lazy check never asks about lunch. L14, L15 and L20 have the wrong shape. And L05? There are 20 people, and Squire wrote 19. But the year is 2026, and in it stands a 20. For L01 it is the 26. You have met that trap in <<sec:evals:rules.numbers|page 3.2>>.

The careful check agrees with Yusra on all 24 letters. But it compares values, not kinds. For Python, 1 equals True, so `"lunch": 1` would pass. So run the check of <<sec:evals:rules.shape|page 3.3>> first, and then this one. Mrs Flagg is content, and even finds the right key at the third try.

You can now check a record against its key: first its shape, then one name after the other.

```checkpoint
choose: L11 has the right day, the right number and the wrong lunch. Which check sees it?
  ( ) The lazy one | It looks for the day and the number only.
  (x) The one that compares each name | Yes. Lunch is one of its three names.
choose: The careful check agrees with Yusra on all 24. When do you need her again?
  ( ) Never | The next letter may be of a kind that nobody has seen.
  (x) For new kinds of letters, and for the key itself | Yes. The check knows only what the key says.
```
