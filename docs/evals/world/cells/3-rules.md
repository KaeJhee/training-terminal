# rules.see What a rule can see (240)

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
reply: Those words were typed by hand. Mend `clean`, and let the loop print.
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
reply: `clean` gives the text back as it is. It has three things to do.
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
reply: The five words are right. But leave the pairs as they are: they test your `clean`.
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
reply: Without any dot or colon, `10:00` and `1000` are the same. Turn the dot into a colon, and leave the colons alone.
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
reply: That takes the dot away, so `10.00` becomes `1000`. Put a colon in its place.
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
reply: Nothing in `clean` changes the letters. For Python, `CLOSED` and `closed` are two words. `lower()` makes them small.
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
reply: Nothing in `clean` takes the second space out of `no  lift`. `' '.join(text.split())` leaves one.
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
reply: Nothing in `clean` takes the second space out of `no  lift`. `' '.join(text.split())` leaves one.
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
reply: Nothing in `clean` touches the dot, so `10.00` and `10:00` stay two things. `text.replace('.', ':')` makes them alike.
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
reply: Clean both sides. A clean answer and a word as it was typed may still differ.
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
reply: Clean both sides. A clean answer and a word as it was typed may still differ.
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
reply: A text does not change itself. Put the new one back: `text = text.lower()`.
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
reply: Without any space, `close down` holds the word `closed`. Leave one space between the words.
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
reply: Without any space, `close down` holds the word `closed`. Leave one space between the words.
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
reply: `clean` gives nothing back. It ends with `return`, and the new text behind it.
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
reply: A tool behind a dot works only with its round brackets, as in `text.lower()`.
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
reply: Python stops at the first `return`. Put it on the last line of `clean`.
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
reply: That takes both spaces away, so two words grow together. Put one space in their place.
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
reply: `split` gives a list of words. `' '.join(...)` makes one text of them.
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
reply: `split(' ')` cuts at each single space, so the double one leaves an empty word behind. Let `split()` have empty brackets.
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
reply: Such a tool stands behind its text, with a dot between them: `text.lower()`.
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
reply: `replace` wants two things with a comma between them: the old sign, and the new one. So `text.replace('.', ':')`.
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
reply: `join` takes a text apart into its letters. Give it a list of words: `text.split()`.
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
reply: Inside `clean`, the box is called `text`. It holds the answer once, and the word once.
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
reply: Nothing in `clean` takes the second space out of `no  lift`. `' '.join(text.split())` leaves one.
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
reply: `strip` takes a dot away at the end only. The one inside `10.00` stays. `text.replace('.', ':')` finds each of them.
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

# rules.numbers 12 is not in 120 (240)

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
reply: Those lines were typed by hand. Mend `has`, and let the loop print.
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
reply: `in` finds the signs anywhere in a text, also the 7 of 17. First take the whole numbers out with `findall`.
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
reply: `\d+` cuts 16:30 into 16 and 30. A number may go on behind a colon or a dot, as in the pattern above.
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
reply: `\d+` cuts 16:30 into 16 and 30. A number may go on behind a colon or a dot, as in the pattern above.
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
reply: Cutting at spaces leaves the comma at the word, and `7,` is not `7`. Let `re.findall` take the numbers out.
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
reply: A space is no good border. A number may begin the text, or have a dot behind it.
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
reply: A space is no good border. A number may begin the text, or have a dot behind it.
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
reply: For `\b`, the colon of 16:30 is a border, too. So it cuts the time in two. Collect whole numbers with `findall`.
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
reply: You ask for no digit beside the number. But in 16:30 a colon stands beside the 30, and it is still one number.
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
reply: `match` looks at the start of the text only, and `fullmatch` wants the whole text. `findall` collects all numbers.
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
reply: That gives the whole list back. The question is whether `number` stands in it.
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
reply: A list is never equal to one text. Ask with `in` whether the number stands in the list.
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
reply: `findall` hands out texts, and `number` is a text as well. A whole number equals no text, so leave `int` out.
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
reply: Your pattern goes on behind a colon, and not behind a dot. But 3.50 is one number, too.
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
reply: Your pattern goes on behind a colon, and not behind a dot. But 3.50 is one number, too.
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
reply: A dot inside the square brackets takes the full stop at the end of a sentence, too: `3.50.` in place of `3.50`.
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
reply: With plain round brackets, `findall` hands out only what stands in them. `(?:` keeps the group together, and hands out the whole.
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
reply: `\d` is one digit only. A `+` behind it takes all digits that follow.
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
reply: Without the star at the end, a second part must be there. Then a plain 7 is no number.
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
reply: That finds the signs of `number` anywhere, also in the middle of 17. First collect all whole numbers.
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
reply: That takes numbers out of `number`. Take them out of `text`.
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
reply: Without its backslash, `d` is the letter d. A digit is `\d`.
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
reply: `search` stops at the first number of the text. `findall` collects all of them.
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
reply: That asks the wrong way round. The list stands behind the word `in`.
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
reply: Your list is made, and nobody asks it. Look for `number` in the list, and not in the text.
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
reply: `==` wants the whole text to be the number.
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
reply: The dot of 3.50 belongs to the number. Without it, one price becomes two numbers, or a larger one.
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
reply: The dot of 3.50 belongs to the number. Without it, one price becomes two numbers, or a larger one.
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
reply: `has` gives nothing back. It needs a `return`.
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
reply: A list is never equal to one text. Ask with `in` whether the number stands in the list.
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
reply: That gives the whole list back. The question is whether `number` stands in it.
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
reply: `findall` belongs to `re`. Write `re.findall(...)`.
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
reply: The two stand the wrong way round. The pattern comes first, then the text.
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
reply: `findall` wants two things: the pattern, and the text to look in.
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
reply: Inside `has`, no box is called `numbers` yet. Make the list there first, with `re.findall`.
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
reply: That gives how often the number stands there. The task wants True or False, and `in` gives that.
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
reply: That looks for the signs inside each piece again, so 17 still holds a 7. Ask the list itself: is `number` in it?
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
reply: This `return False` stands inside the loop, so it answers after the first number. It must wait until the loop is done.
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
reply: If the number is not there, nothing comes back. Put `return False` at the end of `has`.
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
reply: That looks at the first number only. Ask with `in` about the whole list.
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
reply: In quote marks, that is only a word. Take the box itself, without the marks.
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
reply: `\d+` cuts 16:30 into 16 and 30. A number may go on behind a colon or a dot, as in the pattern above.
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

# rules.shape The right shape (340)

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
reply: Those lines were typed by hand. Finish `shape`, and let the loops print.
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
reply: Nothing looks at the names yet. Go through `want`: is the name there, and is its value of that kind?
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
reply: For `isinstance`, True is also a whole number, so `true` people pass. Compare the type itself: `type(got[name]) != kind`.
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
reply: With `get`, a name that is not there looks like a value of another kind. Ask first whether the name is in `got`.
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
reply: You ask for the names, and not yet for the values. `"yes"` is a text, and `lunch` wants True or False.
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
reply: This `return 'ok'` stands inside the loop, so it answers after the first name. It must wait until the loop is done.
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
reply: This `return 'ok'` stands inside the loop, so it answers after the first name. It must wait until the loop is done.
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
reply: No value is equal to its kind: 26 is not `int`. Compare the type of the value: `type(got[name])`.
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
reply: `got[name]` stops with an error if the name is not there. So ask first whether `name` is in `got`.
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
reply: `got[name]` stops with an error if the name is not there. So ask first whether `name` is in `got`.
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
reply: That asks for one name only. A loop over `want` asks for all three.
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
reply: Two loops ask for all names first, and then for all kinds. One loop asks both things of `day`, then both of `people`.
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
reply: That is the wrong way round: it finds a fault where the name is there. You want `not in`.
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
reply: That is the wrong way round: it finds a fault where the kind is right. You want `!=`.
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
reply: In quote marks, `name` is only the word name. Take the box: `'no ' + name`.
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
reply: The answer must name the thing that is wrong, and not `lunch` each time.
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
reply: This loop goes through what came. A name that is missing never turns up there. Go through `want`.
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
reply: A loop over `want` alone hands out the names. `want.items()` hands out name and kind.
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
reply: A comma makes a pair of two things. A `+` makes one text of them.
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
reply: That looks through the whole text, and the word may stand in a value. Look among the names, in `got`.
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
reply: That is the kind of the name, always a text. Ask for the kind of its value, `got[name]`.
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
reply: `'kind'` in quote marks is a text. The kind itself stands in the box `kind`.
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
reply: The task wants a colon behind the name: `lunch: kind`.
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
reply: `print` shows the words, and the loops below never get them. Let `shape` give them back with `return`.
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
reply: `not` says yes to every value that counts as nothing, also to `false`. But `false` is a value. Ask whether the name is in `got`.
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
reply: `get` gives None for a name that is not there, and for a `null` that is. Ask whether the name is in `got`.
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
reply: `not` says yes to every value that counts as nothing, also to `false`. And without the name, `got[name]` stops with an error. Ask whether the name is in `got`.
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
reply: `want[name]` is a kind already. Compare the kind of the value with it: `type(got[name]) != want[name]`.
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
reply: A space is missing: the task wants `no lunch`, in two words.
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
reply: `not` says yes to every value that counts as nothing, also to `false`. But `false` is a good value. Ask for the kind alone.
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
reply: A space is missing: the task wants `no lunch`, in two words.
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

# rules.refuse Too silent, too loud (240)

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
reply: Those numbers were typed by hand. Count them in the rows.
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
reply: All refusals land in the first number. Ask for the kind: `r['kind'] == 'unknown'`.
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
reply: That is a mark that Yusra or a judge gave. New answers have none, and version 5 has none either. Ask for the kind of the question.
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
reply: That is a mark that Yusra or a judge gave. New answers have none, and version 5 has none either. Ask for the kind of the question.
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
reply: 12 minus `right` counts the questions where it should have refused, and did not. The second number is about all other kinds.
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
reply: Only one of the two other kinds counts here. There are `plain` and `tricky` ones, and an `else` takes both.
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
reply: Only one of the two other kinds counts here. There are `plain` and `tricky` ones, and an `else` takes both.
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
reply: Nothing is ever added to `wrong`. It counts the refusals for all other kinds.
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
reply: This `else` belongs to the outer `if`, so it takes every answer that is no refusal. Put it under the inner one.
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
reply: The two numbers have changed places. A refusal is right if the kind is `unknown`.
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
reply: Every refusal is added to `wrong`, also a right one. It belongs behind an `else`.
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
reply: One `=` puts a value into a box. To compare, write `==`.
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
reply: That is a subtraction, and it counts no refusal. Add 1 to `wrong` for each refusal of another kind.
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
reply: The word `unknown` stands in the column `kind`, and not in the answer.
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
reply: The three kinds are written `plain`, `tricky` and `unknown`.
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
reply: `or` wants a whole question on each side. A word alone counts as yes.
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
reply: The outer `if` lets only one kind in now. Let all refusals in, and ask for the kind inside.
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
reply: Leave version 5 in. It is there to test your program.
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
reply: Every refusal still lands in `right`, also a wrong one. Ask for the kind before you add.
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
reply: Leave the test for the version in, or each line counts the answers of all versions.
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
reply: The file has no column of that name. The kind of the question stands in `r['kind']`.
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
reply: No box is called `kind`. The kind stands in the row: `r['kind']`.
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
reply: The kind is a text, so it needs quote marks: `'unknown'`.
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
reply: The name of a column stands in square brackets and in quote marks: `r['kind']`.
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
reply: The file has no column of that name. The kind of the question stands in `r['kind']`.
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

# rules.words Counting shared words (270)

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
reply: Those lines were typed by hand. Finish `share`, and let the loop print.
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
reply: The third answer says `the` four times, and the sheet only twice. A word may count only as often as both have it.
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
reply: `|` keeps the larger count of each word, so it also counts what stands on one side only. `&` keeps the smaller one.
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
reply: `-` keeps what the other side lacks. `&` keeps what both have.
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
reply: This divides by the words of the answer. You want the share of the sheet, so divide by its number of words.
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
reply: That is a number of words. For a share, divide by the number of words of the sheet.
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
reply: That counts each word once. But the sheet says `the` twice, and the first answer does, too.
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
reply: That counts each word once. But the sheet says `the` twice, and the first answer does, too.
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
reply: The second answer says `the` once, and this loop meets it twice in the sheet. Take the smaller of the two counts.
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
reply: A `Counter` of a text counts letters. Make words first, with `split()`.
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
reply: The sum of a `Counter` would add up its words. The numbers stand in `.values()`.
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
reply: The task wants two places behind the point: `round(..., 2)`.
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
reply: `&` works on two `Counter`s. Make one of each list of words.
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
reply: `a & b` is a `Counter` still. Add up its numbers: `sum((a & b).values())`.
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
reply: `and` takes one of the two as a whole. `&` goes through them word by word.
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
reply: `+` adds the two counts up. `&` keeps the smaller one.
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
reply: That takes the count of one side only. Take the smaller of the two: `min(a[word], b[word])`.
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
reply: `max` takes the larger of two numbers. Take the smaller one, and add them all up: `sum((a & b).values())`.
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
reply: The share stands on its head: the shared words go in front of the `/`.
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
reply: `len` of a text counts its letters. Count its words: `len(sheet.split())`.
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
reply: `len(a)` counts each different word once. The sheet has six words, and `the` is two of them.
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
reply: `//` drops all that stands behind the point. A share needs `/`.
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
reply: `share` gives nothing back. It needs a `return`.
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
reply: The task wants a share from 0 to 1, and no percent. Leave the 100 out.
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
reply: That compares the texts place by place. Here only the words count, wherever they stand.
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
reply: Three lines: the share, then the answer. The last two shares are the same.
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
reply: Python writes `Counter` with a capital letter.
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

# rules.result Same words, same result (280)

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
reply: Those seven words were typed by hand. Finish `same`, and let the program print.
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
reply: Nothing asks for `ordered` yet. If it is True, the lists themselves must be equal, with their order.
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
reply: A set holds each row once, so it does not see that Ann came twice. A `Counter` keeps the number.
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
reply: To sort, Python must say which of two rows comes first. Between `None` and a text it cannot. A `Counter` counts, and sorts nothing.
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
reply: Nothing asks for `ordered` yet. If it is True, the lists themselves must be equal, with their order.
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
reply: Two lists can have the same length and hold other rows. Compare two `Counter`s.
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
reply: Set and length together still miss a case: Ann twice and Bo once, against Ann once and Bo twice.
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
reply: The two ways have changed places. If `ordered` is True, compare the lists. If not, compare the bags.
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
reply: The two ways have changed places. If `ordered` is True, compare the lists. If not, compare the bags.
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
reply: Each row of the one may stand in the other, and Ann may still come twice in one of them. A `Counter` keeps the number.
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
reply: `same` gives nothing back. It needs a `return` in both cases.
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
reply: One `=` puts a value into a box. To compare, write `==`.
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
reply: A `Counter` takes one thing to count. Make one of `want` and one of `got`, and compare the two.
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
reply: If `ordered` is False, nothing comes back. That case needs a `return`, too.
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
reply: `in` asks whether the whole of `want` is a single row of `got`. Compare two `Counter`s.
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
reply: Without an order, that calls any two results the same. Compare two `Counter`s.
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
reply: On one side stands a `Counter`, on the other a list. Make a `Counter` of both.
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
reply: Three rows have six orders, and that looks at two of them. A `Counter` knows no order at all.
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
reply: That lets one side have more rows than the other. They must be equal: `==`.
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
reply: That lets one side have more rows than the other. They must be equal: `==`.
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
reply: `&` gives what the two have in common, and no yes or no. Ask with `==`.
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
reply: `ordered` is True or False itself, and no text. Write `if ordered:`.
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
reply: The rows alone are not enough, and neither are the numbers alone. Compare the two `Counter`s as a whole.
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
reply: Your second `return` still compares the lists, with their order. Without an order, compare two `Counter`s.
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
reply: The same length, and each row found: that still misses a case. Think of Ann twice and Bo once, against Ann once and Bo twice.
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
reply: One comparison stands there without its `return`. In that case nothing comes back, and Python shows that as `None`.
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
reply: There are two cases, and only one of them has a `return`. Each needs its own.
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
reply: If the order is wrong, the part behind `or` still gets its turn, and says yes. Write `if ordered:`, with a `return` of its own.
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
reply: Python writes `Counter` with a capital letter.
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

# rules.rows Rows that catch a mistake (260)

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
reply: Leave the pairs and the end of the program as they are. Only `tours` gets new rows.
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
reply: No row has `None` as its guide yet. The second pair differs only for a tour without a guide.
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
reply: Leave the pairs and the end of the program as they are. Only `tours` gets new rows.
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
reply: Leave the pairs and the end of the program as they are. Only `tours` gets new rows.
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
reply: No row has `None` as its guide yet. The second pair differs only for a tour without a guide.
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
reply: No row has a number of guests on which the third pair differs. It must be more than 30, and not more than 40.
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
reply: No row has a number of guests on which the third pair differs. It must be more than 30, and not more than 40.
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
reply: No row has a number of guests on which the first pair differs. Look at the limit itself.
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
reply: `None` stands in the wrong place. The guide is the third value of a row.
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
reply: `None` stands in the wrong place. The guide is the third value of a row.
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
reply: Each row needs three values: id, guests, guide.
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
reply: Between two rows stands a comma.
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
reply: `append` takes one row, in round brackets of its own: `tours.append((5, 12, 2))`.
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
reply: In quote marks, that is a text of four letters. In Python, nothing at all is `None`.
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
reply: An empty text is still a text. In Python, nothing at all is `None`.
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
reply: Python does not know the word `NULL`. It says `None`, and the database makes `NULL` of it.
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
reply: A number in quote marks is a text here. Leave the marks out.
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
reply: Each row needs three values: id, guests, guide.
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
reply: Python writes `None` with a capital letter in front, and small ones behind it.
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
reply: `append` takes one row, and not a list of rows. Write the rows into `tours` itself.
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
reply: The second `tours =` throws the first list away. Put all rows into one list.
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

# rules.test Test the check (250)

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
reply: Those ids were typed by hand. Let the program compare the check with Yusra.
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
reply: The first list takes all that the check passes. Only the bad ones belong in it.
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
reply: The two lists have changed places. To let through means: the check says yes, and Yusra says no.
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
reply: That collects all that differ, in both directions. Tell the two kinds apart.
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
reply: Those are bad, and the check refuses them: that is right. You want the good ones that it refuses.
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
reply: An `else` takes all the rest, also the answers where the two agree. The second list needs a test of its own.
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
reply: The second list takes all that the check refuses, also the bad ones. Only the good ones belong in it.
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
reply: Those are good, and the check passes them, so the two agree. You want the ones that Yusra fails.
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
reply: Nothing is ever put into `strict`. It wants the good answers that the check refuses.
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
reply: The first list takes all that the check passes. Only the bad ones belong in it.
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
reply: `good` and `check` are True or False already. Compare neither of them with a word.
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
reply: The first list takes all bad answers, also those that the check refuses. Only the ones that get through belong in it.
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
reply: The second list takes all good answers, also those that the check passes. Only the refused ones belong in it.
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
reply: On those the two agree. The second list wants the good ones that the check refuses.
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
reply: The same ids go into both lists. The second list needs an `if` of its own.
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
reply: `fault` says why Yusra failed an answer. For this task her mark alone decides, and it stands in `good`.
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
reply: That puts the whole row into the list. The id alone is `r['id']`.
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
reply: That keeps one id only, the last. `append` puts each of them into the list.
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
reply: The ids belong into the two lists. The last two lines print them.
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
reply: `or` is content with one of the two. Both must be true, so write `and`.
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
reply: Leave the test for version 1 in. The other versions have their own answers.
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
reply: This task wants the first check of 3.1, without any cleaning. With the `clean` of that page, Q01 gets through as well.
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
reply: This task wants the first check of 3.1, without any cleaning. With the `clean` of that page, Q01 gets through as well.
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
reply: This file has no such column. Yusra's mark stands in `r['person']`, and the program has it in `good` already. The verdict of the check stands in `check`.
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
reply: No box is called `bad`. The program has `good`, so say `not good`.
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
reply: No box is called `id`: that is a tool of Python. The id of the answer stands in `r['id']`.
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
reply: This task wants the first check of 3.1, without any cleaning. With the `clean` of that page, Q01 gets through as well.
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
reply: `good` holds the bad answers now. Leave that line as it was, and say `not good` where you need them.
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
reply: Every value of a file is a text, also the version. So it is `'1'`, with quote marks.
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

# rules.workshop Check the records of Squire (280)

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
reply: Those numbers were typed by hand. Mend `want`, and let the program count.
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
reply: 26 is a number, and `'26'` a text, so they are never equal. `int` makes a number of the text.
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
reply: Squire gives True or False, and the file says yes or no. Make True or False of the word.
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
reply: 26 is a number, and `'26'` a text, so they are never equal. `int` makes a number of the text.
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
reply: For Python each text that is not empty is True, also `no`. Compare the word with `'yes'`.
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
reply: As a text, True is `True` and never `yes`. Leave the record as it is, and make `want` fit the JSON.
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
reply: In quote marks, that is a text. A comparison gives a real True or False.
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
reply: The file holds the word yes or no, and no word is equal to True. Compare it with `'yes'`.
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
reply: That turns the lunch round: it is True for `no`.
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
reply: Now Squire is compared with himself. `want` comes from the letter, so from the row `r`.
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
reply: That is the kind, and not the value. The value comes from the row `r`.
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
reply: That is the word people. The number stands in `r['people']`.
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
reply: That says yes for every letter. Whether there is lunch stands in `r['lunch']`.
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
reply: The file writes `yes` in small letters.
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
reply: `yes` is a text here, so it needs quote marks.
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
reply: Squire gives True or False, and the file says yes or no. Make True or False of the word.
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
reply: One `=` puts a value into a box. To compare, write two: `==`.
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
reply: The file writes `yes` or `no` for lunch. Compare the word with `'yes'`.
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
reply: `r` is the whole row. The number stands in `r['people']`.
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
reply: No box is called `people`. The number stands in the row: `r['people']`.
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
reply: A day is no number. The JSON holds it as a text, too, so leave `r['day']` as it is.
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
reply: The word `yes` is no JSON, and no number either. Compare it with `'yes'`.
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
reply: For Python each text that is not empty is True, also `no`. Compare the word with `'yes'`.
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
reply: Those ids were typed by hand. Let the program find them.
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
reply: Those are all that the lazy check passes. Which of them does Yusra fail?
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
reply: On those the two agree. You want the ones that Yusra fails.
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
reply: Both catch those. You want the ones that slip through the lazy check.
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
reply: That column holds the marks of somebody else. Yusra's stand in `r['yusra']`.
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
reply: Her mark is a word, `pass` or `fail`, and no True or False.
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
reply: `or` is content with one of the two. Both must be true, so write `and`.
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
reply: Those are all that Yusra fails. Ask for both at once: the lazy check passes it, and Yusra does not.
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
reply: One `=` puts a value into a box. To compare, write `==`.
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
reply: A word alone counts as a yes, `fail` as well. Compare it: `r['yusra'] == 'fail'`.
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
reply: Her mark is one of two words, in small letters: `pass` or `fail`.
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
reply: Her mark is a word, `pass` or `fail`, and no True or False.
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
reply: The column is called `yusra`, in small letters.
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
reply: No box is called `yusra`. Her mark stands in the row: `r['yusra']`.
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
reply: Somebody else may have written `fail`, too. Ask for Yusra's own column.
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
reply: The task wants the id alone, one in each line.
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
reply: The task wants the id alone, one in each line.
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
reply: The file has no column of that name. Yusra's mark stands in `r['yusra']`: `pass` or `fail`.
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
reply: The file has no column of that name. Yusra's mark stands in `r['yusra']`: `pass` or `fail`.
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
reply: Nothing asks for Yusra's mark yet. It stands in the row, in `r['yusra']`: `pass` or `fail`.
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
reply: That column says whether the group wants lunch. Yusra's mark stands in `r['yusra']`.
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
reply: Her mark is a text, so it needs quote marks: `'fail'`.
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
reply: `in r` looks at the names of the columns, and none is called fail. Ask for Yusra's own column: `r['yusra']`.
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
reply: The file has no column of that name. Yusra's mark stands in `r['yusra']`: `pass` or `fail`.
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
reply: The file has no column of that name. Yusra's mark stands in `r['yusra']`: `pass` or `fail`.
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
reply: On those the two agree. You want the ones that Yusra fails.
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
