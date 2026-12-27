## A shelf in order {#intro.lists}

Three things lie on the shelf behind the counter: a hat, a bag and a scarf, from left to right. You could tie a tag to each of them. It is quicker to tie one tag to the whole shelf.

```python body id=whole-shelf
shelf = ['hat', 'bag', 'scarf']
print(shelf)
```

```output
['hat', 'bag', 'scarf']
```

The square brackets make a [[list]]: values in a row, with a comma between them. The order stays as you wrote it. When Python prints a whole list, it shows the brackets and the quote marks too, so you can see what kind of things are in it.

A list can hold numbers as well, or nothing at all: `[]` is an empty list. Mind the commas. If one is missing between two texts, Python does not complain. It sticks them together, and `'hat' 'bag'` turns into one odd thing called `'hatbag'`.

### One place on the shelf

To get at one thing, write the name and then the number of its place in square brackets. That number is called an [[index]]. The first place has the number 0.

Why not 1? Think of the number as steps from the left end. For the first thing, you take no steps at all. It feels odd for a week or so. After that, you start counting stairs that way.

```python body id=swap-the-bag
shelf = ['hat', 'bag', 'scarf']
print(shelf[0])
print(shelf[-1])
shelf[1] = 'cloak'
print(shelf)
```

```output
hat
scarf
['hat', 'cloak', 'scarf']
```

A minus counts from the other end: `shelf[-1]` is the last thing, and `shelf[-2]` the one before it. So you can reach the last thing without knowing how long the shelf is.

A place on the left of the equals sign gets something new. The other places stay as they are.

```widget scene id=shelf follows=swap-the-bag
title: Read two places, change one
step: Three things in a row. The small numbers are their places.
  line: 1
  row shelf 'hat' 'bag' 'scarf'
step: Place 0 is the first one.
  line: 2
  row shelf 'hat'!read 'bag' 'scarf'
  screen hat
step: Place -1 is the last one. It is the same place as number 2.
  line: 3
  row shelf 'hat' 'bag' 'scarf'!read
  screen scarf
step: Line 4 has put a cloak at place 1. The bag has gone home.
  line: 5
  row shelf 'hat' 'cloak'!write 'scarf'
  screen ['hat', 'cloak', 'scarf']
```

```widget predict id=place-one
prompt: What does this print?
code:
  shelf = ['hat', 'bag', 'scarf']
  print(shelf[1])
option: bag (x)
  why: Yes. One step from the left end.
option: hat
  why: That is place 0.
option: ['bag']
  why: You get the thing itself, without brackets.
```

### Past the end

A place that is not there is a slip you will make, probably this week.

```widget spot id=no-such-place
title: One place too many
prompt: Which line makes Python stop?
code:
  shelf = ['cap', 'fan', 'boot']
  print(shelf[0])
  print(shelf[2])
  print(shelf[3])
answer: 4
why: Three things have the places 0, 1 and 2. Place 3 gives an IndexError.
```

The message is `list index out of range`. That is Python for "the shelf ends here". Changing a place that is not there ends in the same kind of error. To make a list longer, there is another way, and it comes in chapter 3.

```widget cell id=last-find
title: Three finds
task: Make a list named finds with 'glove', 'boot' and 'hat', in this order. Then print only the last thing, by its place.
code: finds =
key:
  finds = ['glove', 'boot', 'hat']
  print(finds[-1])
expect: hat
coach: print\s*\(\s*finds\s*\) => That prints the whole list. Add the place, in square brackets.
coach: finds\s*\[\s*3\s*\] => Three things have the places 0, 1 and 2.
coach: finds\s*\[\s*0\s*\] => That is the first one.
coach: finds\s*\[\s*1\s*\] => That is the middle one. Counting starts at 0.
coach: finds\s*\(|print\s*\(\s*finds\s*\{ => To pick a place, use square brackets.
coach: finds\s*=\s*\{ => A list has square brackets.
coach: ['"]\s+['"] => A comma goes between two things.
coach: [\[,]\s*(glove|boot|hat)\b => Each thing is a text and needs quote marks.
coach: ^\s*finds\s*=\s*(\n|print|$) => The list is still missing behind the equals sign.
coach: ^\s*finds\s*=[^\n]*\]\s*$ => The list is there. Now print one place of it.
miss: Line 1 makes the list. Line 2 prints the name with a place behind it.
hint: From the right end, the last place is -1.
```

You can now keep values in order, read any one of them, and swap it for another. Making a list is <<qid:py_intro_02>>.

```checkpoint
choose: What is the number of the first place in a list?
  (x) 0 | Yes. No steps from the left end.
  ( ) 1 | That is the second one.
  ( ) -1 | That is the last one.
predict: What does this print?
  code:
    bags = ['red', 'blue', 'grey']
    bags[0] = 'black'
    print(bags)
  (x) ['black', 'blue', 'grey'] | Yes. Place 0 has changed, and the rest stayed.
  ( ) ['black', 'red', 'blue', 'grey'] | Nothing moves over. Black takes the place of red.
  ( ) black | The last line prints the whole list.
spot: Which line stops with an `IndexError`?
  code:
    hooks = ['coat', 'cape']
    print(hooks[-1])
    print(hooks[0])
    print(hooks[2])
  answer: 4
  why: Two things have the places 0 and 1.
  why 2: From the right end, -1 is the last one. It exists.
```

## Tools that answer {#intro.calls}

How many things are on the shelf? With three, you can see it. With three hundred, you would rather let somebody else count. Python has a tool for that, and it is called [[length|len]], short for length.

```python body id=count-them
shelf = ['hat', 'bag', 'scarf']
on_shelf = len(shelf)
print(on_shelf)
```

```output
3
```

Behind the cloakroom is a sewing room, with a hatch in the wall. You pass a torn coat through, and a mended coat comes back. How it is done in there is none of your business. Python's tools work like that hatch.

To use a tool is to [[function-call|call]] it. You write its name, and round brackets behind it. What you hand over goes inside the brackets. It is called the [[argument]]. What comes back is the [[return-value|return value]], or in plain words: the answer.

```widget anatomy id=ask-len
given: shelf = ['hat', 'bag', 'scarf']
code: on_shelf = len(shelf)
piece: on_shelf | the name | It gets tied to the answer.
piece: = | the equals sign | The right side goes first.
piece: len | the tool | It counts.
piece: ( | the opening bracket | This makes it a call.
piece: shelf | the argument | What the tool gets to work with.
piece: ) | the closing bracket | That was all.
```

```widget scene id=ask-and-answer follows=count-them
title: A question goes in, an answer comes back
step: The right side goes first: a call.
  line: 2
  expr on_shelf = {len(shelf)}
  row shelf 'hat' 'bag' 'scarf'
step: The tool gets the list and counts.
  line: 2
  row shelf 'hat'!read 'bag'!read 'scarf'!read
  tile len "counts to 3" new
step: The answer stands where the call stood.
  line: 2
  expr on_shelf = {3}
  row shelf 'hat' 'bag' 'scarf'
step: A tag is tied to the 3, and the last line shows it.
  line: 3
  row "the answer" 3
  label on_shelf -> "the answer" new
  screen 3
```

You have made calls since the first page. `print` is a tool, and so is `type`. But they differ in one thing that trips up many beginners. `print` does its job on the screen, and what it hands back is of no use. `len` works in silence. It hands you the answer and says no more. If you do not keep that answer or print it, it is gone.

You can also put one call inside another: `print(len(shelf))`. Python does the inner one first, and hands its answer to the outer one. Two hatches, one behind the other. Read such a line from the inside out, like an onion.

### It counts texts, too

Hand `len` a text, and it counts every letter, mark and gap in it. That is useful when a label has room for twenty of them and no more.

```widget predict id=len-of-text
prompt: What does this print?
code: print(len('top hat'))
option: 2
  why: That is the number of words.
option: 6
  why: The gap counts as well.
option: 7 (x)
  why: Yes. Six letters and one gap.
```

### When a task says "given"

Many questions begin with a line such as "Given a list shelf". It means that somebody has made the list already. It is there when your code starts, so you do not type it again. [[task-words|Given]] is one more of those words that tasks are fond of.

```widget cell id=who-has-paid
title: Who has paid?
task: Given the list fees, with one number for each guest. Tie the name guests to its length. The last line then shows it.
code:
  fees = [2, 5, 2, 9, 4]
  guests =
  print(guests)
key:
  fees = [2, 5, 2, 9, 4]
  guests = len(fees)
  print(guests)
expect: 5
coach: =[ \t]*print => print shows a value, but hands nothing back to keep.
coach: fees\s*\.\s*(len|length|size|count) => In Python, len stands in front, with the list in brackets.
coach: \b(length|count|size|Len|LEN|sum)\s*\( => The tool is called len.
coach: \blen\s*\[|\blen\s*fees => Round brackets go around fees.
coach: \blen\s*\(\s*['"] => In quote marks, fees is a text of four letters.
coach: print\s*\(\s*['"]\s*guests => In quote marks, guests is only a word.
coach: \blen\s*\(\s*fees\s*\)\s*$ => The answer is there, but the print line is gone.
coach: guests\s*=\s*(\n|$) => The call is still missing behind the equals sign.
miss: Behind the equals sign goes the call: the tool, and fees in round brackets.
hint: The first example of this section has such a line.
```

You can now call a tool, hand it something, and keep its answer. That is all <<qid:py_intro_08>> asks for.

```checkpoint
choose: A line has only `len(shelf)` in it. What does it show on the screen?
  (x) Nothing | Yes. The answer comes back, and nobody keeps it.
  ( ) The length | Nobody prints it.
  ( ) An error message | The line is allowed.
predict: What does this print?
  code:
    fees = [2, 2, 5, 9]
    print(len(fees))
  answer: 4
  wrong: 3 => There are two twos, and each of them counts.
  wrong: 18 => That is the sum. `len` only counts.
  why: There are four things in the list.
choose: A task begins with "Given a list shelf". What do you type for that part?
  (x) Nothing, it is there already | Yes. Your code starts after it.
  ( ) shelf = [] | That would empty the shelf.
  ( ) given shelf | That word is for people.
```

## The register {#intro.dicts}

A list answers the question "what is at place 2?" Nobody comes to the counter with that question. They ask "what colour was it?" and "whose is it?" So Mrs Thimble keeps a register. It has a card for each thing, and in front of each answer stands a label.

```python body id=first-card
card = {'thing': 'hat', 'hook': 7}
print(card['thing'])
print(card['hook'])
```

```output
hat
7
```

This is a [[dict]], short for dictionary. It has curly braces, and it holds pairs. On the left of each colon stands the key. That is the label you look for. On the right stands the value that belongs to it.

To read a value, write the name, and then the key in square brackets. That looks like a list, and the brackets are the same ones. But a list wants to know how many steps, and a dict wants to know which label. So `card[0]` does not get you the first pair. Python looks for a key 0, and there is none.

The keys here are texts, so they wear quote marks. A key opens no doors. It only finds things. Numbers can be keys as well, but a word tells the reader more.

```widget anatomy id=two-pairs
code:
  card = {'thing': 'hat',
          'hook': 7}
piece: card = | the name | As always.
piece: { | the opening brace | Curly, and not square.
piece: 'thing' | a key | What you look things up by.
piece: : | the colon | Stands between key and value.
piece: 'hat' | its value | What you get for that key.
piece: , | the comma | Another pair follows.
piece: 'hook': 7 | the second pair | This value is a number.
piece: } | the closing brace | End of the card.
```

A card with many pairs gets too long for one line. Then you may give each pair a line of its own. Python reads on until the curly brace closes, and it does not mind a comma after the last pair.

```python body id=long-card
card = {
    'thing': 'umbrella',
    'colour': 'black',
    'owner': 'Ravi',
}
print(card['colour'])
```

```output
black
```

### Change a pair, add a pair

Both use the same kind of line. If the key is on the card already, its value is replaced. If not, the pair is added at the end. Each key is on a card only once, so there is never a doubt about which value you mean.

```python body id=change-the-card
card = {'thing': 'hat', 'hook': 7}
card['hook'] = 9
card['owner'] = 'Olive'
print(card['owner'])
```

```output
Olive
```

```widget scene id=register follows=change-the-card
title: One card, two changes
step: Two pairs to start with.
  line: 1
  tile thing 'hat' new
  tile hook 7 new
step: The key hook is there. Its value 7 is replaced.
  line: 2
  tile thing 'hat'
  tile hook 9 write
step: There is no key owner yet, so a pair is added.
  line: 3
  tile thing 'hat'
  tile hook 9
  tile owner 'Olive' new
step: Python looks for owner, and finds its value.
  line: 4
  tile thing 'hat'
  tile hook 9
  tile owner 'Olive' read
  screen Olive
```

```widget predict id=how-many-pairs
title: Count the pairs
prompt: `len` counts the pairs. What does this print?
code:
  card = {'size': 58, 'hook': 3}
  card['size'] = 60
  print(len(card))
option: 2 (x)
  why: Yes. The key was there, so only its value changed.
option: 3
  why: The key was there already, so nothing was added.
option: 4
  why: Key and value count as one pair.
```

### A key that is not there

```widget spot id=capital-colour
title: So close
prompt: Which line makes Python stop?
code:
  card = {'colour': 'green'}
  print(card['colour'])
  print(card['Colour'])
answer: 3
why: Capitals count in keys, too. Python says KeyError.
```

Python does not hand you the nearest match. If the [[missing-key|key is not there]], it stops and names the key it looked for. Writing to a new key is fine. Reading one is not. So if a KeyError meets you, look at the spelling first, and then ask who should have written that pair.

```widget cell id=who-owns-it
title: Whose fan is it?
task: It is Hugo's. Add the key 'owner' with the value 'Hugo' to the card, below line 1.
code:
  card = {'thing': 'fan'}
  print(card)
key:
  card = {'thing': 'fan'}
  card['owner'] = 'Hugo'
  print(card)
expect: {'thing': 'fan', 'owner': 'Hugo'}
coach: print\s*\(\s*card\s*\)[\s\S]*card\s*\[ => That comes after the print. Move it up.
coach: card\s*\.\s*owner => The key goes in square brackets.
coach: card\s*\( => Square brackets, not round ones.
coach: card\s*\{ => Square brackets reach into a card, not curly braces.
coach: card\s*\[\s*owner => The key is a text and needs quote marks.
coach: card\s*\[[^\]]*\]\s*: => Here, an equals sign takes the place of the colon.
coach: card\s*\[[^\]]*\]\s*== => Two signs ask a question. One stores the value.
coach: \]\s*=\s*Hugo => Hugo is a text and needs quote marks.
coach: Owner|hugo|OWNER|HUGO => Capitals count: 'owner' and 'Hugo'.
coach: \n\s*card\s*=\s*\{ => That makes a new card.
coach: card\s*\[\s*['"]\s*Hugo => The other way round: 'owner' is the key.
miss: Name, key in square brackets, equals sign, value.
hint: Look at the line that brought in Olive.
```

You can now look a value up by its key, change it, and add a new pair. A small card of your own is <<qid:py_intro_06>>.

```checkpoint
predict: What does this print?
  code:
    fees = {'hat': 2, 'coat': 5}
    fees['hat'] = 3
    print(fees['hat'])
  answer: 3
  wrong: 2 => That was before line 2.
  wrong: 5 => That is for the coat.
  why: Line 2 replaced the value of 'hat'.
choose: You read a key that is not on the card. What happens?
  ( ) You get an empty text | Python makes nothing up.
  ( ) The key is added | Reading adds nothing.
  (x) Python stops with a KeyError | Yes, and it names the key.
fill: Which sign ties the key to its value?
  code:
    hat = {'size'[[1]] 58}
    print(hat['size'])
  output: 58
  blank: : | the sign
  wrong: = => That is for names, outside the brackets.
  wrong: , => That goes between two pairs.
  why: A colon stands between key and value.
```

## Gluing text {#intro.text}

Every thing on the shelf needs a label. Mrs Thimble could write "green coat" by hand. But the colour and the thing are on the card already, as two texts. And by Saturday, there are forty labels to write. A plus sign glues two texts together.

```python body id=green-coat
colour = 'green'
thing = 'coat'
print(colour + thing)
print(colour + ' ' + thing)
```

```output
greencoat
green coat
```

This gluing is called [[concatenation]]. Python adds nothing of its own, not even a gap. If you want one, bring one. `' '` is a text that holds a single space, and it is glued in like any other piece.

How does Python know whether `+` means adding or gluing? It looks at both sides. Two numbers are added, two texts are glued.

```widget scene id=glue
title: Two texts become one
step: Two texts and a plus sign.
  expr {'green' + 'coat'}
step: One new text, without a gap.
  expr {'greencoat'}
step: Now the gap is a text of its own.
  expr 'green' + {' '} + 'coat'
step: Three pieces, one label, and people can read it.
  expr {'green coat'}
```

The old texts stay as they are. You get a new one, and it is gone unless you print it or give it a name. To make a text longer, `+=` works here too: `label += '!'` glues an exclamation mark to the end. And a star repeats a text: `'ha' * 3` is `'hahaha'`. You will not need that often, but `'-' * 20` draws a fine line under a label.

```widget predict id=hook-seven
prompt: What does this print?
code: print('Hook' + '7')
option: Hook 7
  why: There is no space in either text.
option: Hook7 (x)
  why: Yes. Glue adds no gap.
option: 11
  why: Both are texts, so nothing is added up.
```

### Glue sticks only to text

```widget spot id=text-plus-number
title: A label for hook 7
prompt: Which line makes Python stop?
code:
  hook = 7
  print('Hook')
  print('Hook ' + hook)
answer: 3
why: `hook` is a number, and a text sticks only to a text. Python says TypeError.
```

You have seen that message before: `can only concatenate str`. Python will not make a text out of the 7 behind your back. You have to say that you want it, and the next section shows how.

### Two lines from one text

```python body id=two-lines
print('Coats: left\nHats: right')
```

```output
Coats: left
Hats: right
```

Remember the sign with a job of its own? A backslash can change the meaning of the letter behind it. `\n` is a [[newline]]: here the text goes on in the next line. You type two signs, and the text gets one. For `len`, too, it is one. If you need a real backslash, type it twice.

```widget cell id=red-scarf
title: A label for the scarf
task: Glue colour, a gap and thing together, and tie the name label to the result. Line 4 should show red scarf.
code:
  colour = 'red'
  thing = 'scarf'
  label =
  print(label)
key:
  colour = 'red'
  thing = 'scarf'
  label = colour + ' ' + thing
  print(label)
expect: red scarf
coach: \+\s*(''|"")\s*\+ => Those quote marks are empty. They need one space.
coach: ['"]\s*(colour|thing|label)\s*['"] => In quote marks, a name is only a word.
coach: label\s*=\s*colour\s*\+\s*thing\s*(\n|$) => The gap is missing.
coach: label\s*=\s*[^\n]*, => No comma here. Use a plus sign.
coach: label\s*=\s*colour[ \t]+(thing|['"])|label\s*=[^\n]*['"][ \t]+thing => A plus sign goes between each two pieces.
coach: label\s*=\s*(\n|$) => Line 3 is not finished yet.
coach: \+\s*(\n|$) => The last plus sign has nothing to glue on.
coach: ['"] {2,}['"] => One space is enough between the quote marks.
coach: \+\s*['"][^'"\s]+['"]\s*\+ => Between the two words goes a space, and nothing else.
coach: label\s*=\s*thing => The colour goes first.
miss: Three pieces, with a plus sign between each two.
hint: The gap is a text with one space in it.
```

You can now build one text out of several, with the gaps where you want them. Try it in <<qid:py_intro_07>>.

```checkpoint
predict: What does this print?
  code: print('rain' + 'coat')
  answer: raincoat
  wrong: rain coat => Python does not add a gap.
  why: Glue adds nothing.
fill: Which text puts a space between the two words?
  code: print('top' + [[1]] + 'hat')
  output: top hat
  blank: ' ' or " " | the text with the gap
  wrong: '' => That text is empty.
  why: A space is a sign like any other.
choose: What does `\n` do inside a text?
  ( ) It prints the letter n | The backslash changes that.
  ( ) It ends the text | That is the job of the closing quote mark.
  (x) It starts a new line | Yes. Two signs in your code, one in the text.
```

## Text that looks like a number {#intro.conversions}

Olive fills in a form. Behind "days" she writes a 3. What reaches the program is `'3'`, a text. It is nearly always so. What people type arrives as text, digits or not. If you want to do sums with it, it has to change first.

```python body id=from-the-form
days = '3'
print(int(days) + 1)
print('Hook ' + str(7))
```

```output
4
Hook 7
```

You know `int`, `float` and `str` as the short names of three kinds. They are tools as well. Hand `int` a text full of digits, and you get the whole number. `str` goes the other way, and makes a text out of a number. Now it can be glued to another text. This is called [[type-conversion|conversion]].

The old value does not change. `days` is still a text afterwards. To keep the number, tie a name to it. It may even be the same name: `days = int(days)`.

Not everything made of digits wants to be a number. A phone number may start with a 0, and `int('0815')` gives 815. Nobody will answer. If you never do sums with it, leave it a text.

```widget scene id=three-doors
title: Three doors
step: The text '42' goes through int. A whole number comes out.
  expr int({'42'})
  tile "comes out" 42 new
step: The number 42 goes through str. A text comes out.
  expr str({42})
  tile "comes out" '42' new
step: This text has a point. Its door is float.
  expr float({'2.5'})
  tile "comes out" 2.5 new
step: No digits, no number. Python stops with a ValueError.
  expr int({'seven'})
  tile "comes out" nothing
```

### Cut off, not rounded

`int` takes a number with a point as well. What stands behind the point is lost. For fees that is a pity, and for umbrellas it is right: nobody hands in half of one.

```widget predict id=nearly-eight
title: Nearly eight
prompt: What does this print?
code: print(int(7.9))
option: 7 (x)
  why: Yes. What is behind the point is cut off.
option: 8
  why: That would be rounding. `int` does not round.
option: 7.0
  why: A whole number has no point.
```

But a text with a point, such as `'7.9'`, is turned away by `int`. From a text, it wants digits and no more. (A minus in front is fine, and so are spaces around them.) Use `float` for such a text.

```widget spot id=two-bags
title: Read by a person, read by int
prompt: Which line makes Python stop?
code:
  coats = int('12')
  bags = int('2 bags')
  print(coats)
answer: 2
why: You see a 2. `int` sees letters, and says ValueError.
```

```widget cell id=two-evenings
title: Add up two evenings
task: Two numbers came in as text, and line 3 prints 127. Change line 3, so that it prints their sum, 19.
code:
  monday = '12'
  tuesday = '7'
  print(monday + tuesday)
key:
  monday = '12'
  tuesday = '7'
  print(int(monday) + int(tuesday))
expect: 19
coach: \bint\s*\(\s*monday\s*\+\s*tuesday => That glues first. Turn each one into a number.
coach: ['"]\s*(monday|tuesday)\s*['"] => No quote marks around a name.
coach: float\s*\( => float brings a point along. You want whole numbers.
coach: str\s*\( => They are texts already.
coach: \bint\s*\(\s*monday\s*\)\s*\+\s*tuesday|monday\s*\+\s*int\s*\( => One of the two is still a text.
coach: \bint\s*(monday|tuesday)|\bint\s*\[ => Round brackets go around the name.
coach: Int\b|INT\b => Small letters: int.
coach: \n\s*int\s*\([^\n]*\n => This line does not keep the number.
coach: print\s*\(\s*monday\s*\+\s*tuesday\s*\)\s*$ => Line 3 still glues two texts.
miss: Each of the two names needs its own int, with round brackets.
hint: The first number is int(monday).
```

You can now turn a text into a number and back, and you know when that cannot work. <<qid:py_intro_09>> wants one such step.

```checkpoint
predict: What does this print?
  code: print(int('3') + int('4'))
  answer: 7
  wrong: 34 => That is what gluing gives. Here `int` came first.
  why: Both are numbers before they are added.
choose: What is `int(9.99)`?
  ( ) 10 | `int` does not round.
  (x) 9 | Yes. The rest is cut off.
  ( ) 9.99 | `int` hands back a whole number.
choose: And `int('9.99')`?
  ( ) 9 | For the number, yes. This is a text with a point in it.
  ( ) 9.99 | `int` never gives you a point.
  (x) A ValueError | Yes. That text is no whole number.
```

## Sharing out {#intro.division}

It is still raining. Seventeen umbrellas stand in puddles, and one umbrella stand holds five. How many stands does Pip fill, and how many umbrellas are left over? The slash you know says 3.4 stands, and nobody can fill 0.4 of a stand. For a question like this, Python has two other signs.

```python body id=full-stands
umbrellas = 17
print(umbrellas // 5)
print(umbrellas % 5)
```

```output
3
2
```

Two slashes share out into whole groups. This is [[floor-division|floor division]]. Here it answers "how many stands are full?" It does not round up, not even when only one umbrella is missing: `19 // 5` is 3 as well.

The `%` gives the [[remainder]]: what is left when no more full group can be made. It has nothing to do with percent. Somebody needed a sign, and this one was free. If the sharing works out evenly, the remainder is 0. For whole numbers, it is always smaller than the group.

The two belong together, and you can check one with the other. Three stands of 5 make 15, and the 2 from the puddle make 17 again.

```widget scene id=stands
title: 17 umbrellas, 5 to a stand
step: Pip fills one stand. 12 umbrellas still wait.
  tile "stand 1" 5 new
  tile "in a puddle" 12
step: A second one. Now 7 wait.
  tile "stand 1" 5
  tile "stand 2" 5 new
  tile "in a puddle" 7
step: A third one. So 17 // 5 is 3.
  tile "stand 1" 5
  tile "stand 2" 5
  tile "stand 3" 5 new
  tile "in a puddle" 2
step: Two do not fill a stand. So 17 % 5 is 2.
  tile "stand 1" 5
  tile "stand 2" 5
  tile "stand 3" 5
  tile "in a puddle" 2
```

```widget predict id=fourteen-by-four
title: Fourteen scarves, four to a basket
prompt: What does this print?
code:
  print(14 // 4)
  print(14 % 4)
option: 3 ⏎ 2 (x)
  why: Yes. Three full, two over.
option: 3.5 ⏎ 2
  why: One slash would say 3.5.
option: 4 ⏎ 2
  why: The fourth basket is not full.
```

### Odd or even

The remainder is good for more than umbrellas. Put things in pairs. If nothing is left over, the number was even. If one is left, it was odd. So `n % 2 == 0` asks: "Is n even?" In a cloakroom, that is the question for boots, and the answer is not always the one you hoped for.

```widget cell id=how-long
title: How long is the play?
task: The play lasts 130 minutes. Tie hours to the full hours, and rest to the minutes left over. Let Python work both out.
code:
  minutes = 130
  hours = 0
  rest = 0
  print(hours)
  print(rest)
key:
  minutes = 130
  hours = minutes // 60
  rest = minutes % 60
  print(hours)
  print(rest)
expect:
  2
  10
coach: hours\s*=\s*minutes\s*/\s*60 => One slash brings a point along. Use two.
coach: (//|%)\s*100 => An hour has 60 minutes.
coach: 60\s*(//|%)\s*minutes => The minutes come first.
coach: hours\s*=[^\n]*%[\s\S]*rest\s*=[^\n]*// => The two signs have swapped places.
coach: hours\s*=[^\n]*% => That is the rest. Full hours need //.
coach: rest\s*=[^\n]*// => Those are the full hours again. The rest needs %.
coach: hours\s*=\s*0\s*\n => hours is still 0.
coach: rest\s*=\s*0\s*\n => hours is done. Now rest.
miss: Two slashes count full hours. % gives the rest.
hint: The umbrella stand again. This one holds 60.
```

You can now share out into whole groups, and say what is left. In the Intermediate tier, <<qid:py_int_05>> uses that to pick out even numbers.

```checkpoint
predict: What does this print?
  code: print(23 % 6)
  answer: 5
  wrong: 3 => That is 23 // 6, the full groups.
  why: Three groups make 18, and 5 are left.
choose: Which question gets a yes only for even numbers?
  ( ) n / 2 == 0 | That is a yes for 0 alone.
  (x) n % 2 == 0 | Yes. No rest after making pairs.
  ( ) n // 2 == 2 | That is a yes for 4 and 5.
choose: What do `8 / 2` and `8 // 2` give?
  ( ) Both give 4 | One of them brings a point.
  (x) 4.0 and 4 | Yes. Same size, two kinds of number.
  ( ) 4 and 4.0 | The other way round.
```

## True and False {#intro.truth}

So far, a question was gone as soon as it was answered. But an answer is a value too, like a number or a text. You can tie a tag to it, and use it later. Then you ask once, and need not ask again on every page.

```python body id=keep-the-answer
kilos = 12
heavy = kilos > 20
print(heavy)
```

```output
False
```

Python has two words for the answers: `True` and `False`, each with a capital letter and without quote marks. They are called [[bool|bools]], after George Boole. He worked out how to do sums with yes and no, long before anybody had a computer to try it on.

```widget scene id=answer-kept follows=keep-the-answer
title: An answer you can keep
step: The right side goes first. Is 12 above 20?
  line: 2
  expr heavy = {kilos > 20}
  row "a number" 12
  label kilos -> "a number" read
step: The question turns into its answer.
  line: 2
  expr heavy = {False}
  row "a number" 12
  label kilos -> "a number"
step: Now a tag hangs on the answer.
  line: 3
  row "a number" 12
  label kilos -> "a number"
  row "an answer" False
  label heavy -> "an answer" new
  screen False
```

From then on, `if heavy:` is a complete question, because the answer is there already.

```python body id=use-the-answer
raining = True
if raining:
    print('Umbrellas up front')
```

```output
Umbrellas up front
```

A good name for such an answer sounds like one: `heavy`, `raining`, `curtain_up`. Then the `if` reads like plain English. You need not write `== True` behind it.

```widget predict id=three-and-three
prompt: What does this print?
code: print(3 > 3)
option: True
  why: Three is not above three.
option: 3 > 3
  why: Without quote marks, Python answers.
option: False (x)
  why: Yes. "At least" would be `>=`.
```

### Two questions in one

Pip takes a suitcase if it is light, and if there is a hand free. Two answers have to become one. Three words do that kind of work, and they are called [[logical-operators|logical operators]].

- `and` says True only if both answers are True.
- `or` says True if at least one of them is.
- `not` turns a single answer round. `not raining` is True on a dry day.

Mind the `or`. "Tea or coffee?" means that you pick one. Python's `or` is happy with both.

```widget predict id=and-or-or
title: The same two questions
prompt: What does this print?
code:
  kilos = 12
  bags = 4
  print(kilos > 20 and bags > 3)
  print(kilos > 20 or bags > 3)
option: False ⏎ True (x)
  why: Yes. One no is too many for `and`. One yes will do for `or`.
option: True ⏎ True
  why: The first answer is no, so `and` says False.
option: False ⏎ False
  why: The second answer is yes, and `or` needs only one.
```

"Is it between 5 and 20?" is two questions as well: `5 < kilos and kilos < 20`. Python lets you write that as at school: `5 < kilos < 20`. If you mix `and` with `or` in one line, put brackets around the part that belongs together. The next reader will thank you, and it may be you.

```widget spot id=small-true
title: One letter
prompt: Which line makes Python stop?
code:
  curtain_up = False
  print(curtain_up)
  raining = true
answer: 3
why: With a small letter, `true` is a name nobody has made.
fixed: raining = True
```

```widget cell id=is-it-heavy
title: Two suitcases
task: Is each suitcase above 20 kilos? Put a question behind each equals sign, and let Python answer.
code:
  red = 20
  blue = 23
  red_heavy =
  blue_heavy =
  print(red_heavy)
  print(blue_heavy)
key:
  red = 20
  blue = 23
  red_heavy = red > 20
  blue_heavy = blue > 20
  print(red_heavy)
  print(blue_heavy)
expect:
  False
  True
coach: _heavy\s*=\s*if => No if here, only the question.
coach: _heavy\s*=\s*['"] => In quote marks it is only a text.
coach: >=|=> => 20 is at least 20, but it is not above 20.
coach: _heavy\s*=\s*(red|blue)\s*<|_heavy\s*=\s*20\s*> => That sign asks for light suitcases.
coach: _heavy\s*=\s*(red|blue)\s*= => Above has another sign.
coach: _heavy\s*=\s*(red|blue)\s*(\n|$) => Where is the question?
coach: _heavy\s*=\s*(true|false)\b => Capital letter. And let Python find the answer.
coach: _heavy\s*=\s*(\n|$) => A question is missing.
miss: One question about red, and one about blue.
hint: Use the sign from the first program of this section.
```

You can now keep an answer, and join two questions. The shortest line about it is <<qid:py_intro_10>>.

```checkpoint
predict: What does this print?
  code: print(5 >= 5)
  answer: True
  wrong: False => That would be the answer for `>` alone.
  why: 5 is at least 5.
choose: What is the difference between `'True'` and `True`?
  ( ) There is none | They only look alike on the screen.
  ( ) The first one is truer | It is only longer.
  (x) The first is a text, the second an answer | Yes. The quote marks tell.
fill: It should print True only if both answers are True. Which word is missing?
  code:
    kilos = 12
    hands = 0
    print(kilos < 20 [[1]] hands > 0)
  output: False
  blank: and | the word
  wrong: or => With `or`, one yes is enough.
  wrong: & => Python wants the word here.
  why: One answer is False, so `and` says False.
```

## More than two roads {#intro.branches}

Some fees are not yes or no. The first day is free. For the rest of the week there is a small fee. After that, you talk to Mrs Thimble. That makes three roads, and `elif` opens the one in the middle.

```python body id=three-roads
days = 4
if days <= 1:
    print('No fee')
elif days <= 7:
    print('Small fee')
else:
    print('Ask Mrs Thimble')
```

```output
Small fee
```

`elif` is short for "else if". It is part of the same [[if-statement|if statement]], so it stands at the same edge as `if`. You may have as many as you like. Python asks from the top. The first yes wins, and the questions below it are not even asked. If every answer is no, the line below `else` runs. You may leave the `else` out, as before.

Two separate `if` lines are another matter. Each of them asks its own question, and both can get a yes. In a ladder, at most one road is taken.

```widget scene id=ladder follows=three-roads
title: Down the ladder
step: Is 4 at most 1? No, so Python asks the next question.
  line: 2
  fork "days <= 1?" no
step: Is 4 at most 7? Yes.
  line: 4
  fork "days <= 7?" yes
step: So this road is taken.
  line: 5
  screen Small fee
step: Python skips the rest. The else is for those without any yes.
  line: 6
  screen Small fee
```

So the order matters. If a value fits two questions, the upper one gets it.

```widget predict id=wrong-order
title: Two questions fit
prompt: What does this print?
code:
  kilos = 3
  if kilos < 20:
      print('medium')
  elif kilos < 5:
      print('small')
option: small
  why: That fits too, but Python never gets to it.
option: medium (x)
  why: Yes. The first yes wins.
option: medium ⏎ small
  why: Only one road is taken.
```

```widget spot id=red-or-blue
title: Everything is red or blue
prompt: The hat is green, and still this prints Shelf 1. Which line is to blame?
code:
  hat = 'green'
  if hat == 'red' or 'blue':
      print('Shelf 1')
  print('Next, please')
answer: 2
why: Python sees two questions. Is it red? No. And 'blue'? That counts as yes.
because: wrong result
fixed: if hat == 'red' or hat == 'blue':
output: Next, please
```

### What counts as nothing

A question need not have a sign in it. `if shelf:` asks: "Is anything on the shelf?" An empty list `[]` counts as no. So do `0`, an empty text `''` and an empty dict `{}`. Any other number, text, list or dict counts as yes. That is what went wrong with the green hat.

There is one more value for nothing. Monty the tortoise was handed in years ago. He has a low shelf, a lettuce leaf, and a card of his own. Behind "owner" stands [[none-value|None]]. It is Python's word for "there is no value here", and it counts as no. It is not a text, so it has no quote marks. And it is not 0 either: "no fee" and "nobody knows the fee" are two different things.

```python body id=montys-owner
owner = None
if owner:
    print('Please call the owner')
else:
    print('Monty stays with us')
```

```output
Monty stays with us
```

```widget cell id=three-sizes
title: Small, medium, large
task: Below 5 kilos, print small. From 5 on, but below 20, print medium. From 20 on, print large.
code:
  kilos = 20
key:
  kilos = 20
  if kilos < 5:
      print('small')
  elif kilos < 20:
      print('medium')
  else:
      print('large')
expect: large
coach: <=\s*20|20\s*>= => That lets the 20 into medium.
coach: else\s+if|elseif|elsif => One word: elif.
coach: else\s+kilos|else\s*[<>=(] => else asks nothing.
coach: (if|elif|else)\b[^\n:]*\n => One of the colons is missing.
coach: :\s*\n(print) => The print lines stand four spaces in.
coach: ^\s*kilos\s*=\s*20\s*$ => Now the ladder: if, elif, else.
coach: Large|LARGE => Small letters: large.
miss: Three roads: below 5, below 20, and the rest.
hint: It has the shape of the ladder about the days.
```

Then try the other edge. Put a 5 in line 1, and it should print medium.

You can now offer more than two roads, and you know what counts as nothing. For a second look at `if`, there is <<qid:py_intro_05>>.

```checkpoint
predict: What does this print?
  code:
    hats = 8
    if hats > 10:
        print('many')
    elif hats > 5:
        print('some')
    elif hats > 0:
        print('few')
  answer: some
  wrong: few => It fits as well, but it is not the first yes.
  wrong: many => 8 is not above 10.
  why: 8 is above 5, and that is the first yes from the top.
choose: `shelf` is a list. What does `if shelf:` ask?
  ( ) Has anybody made the name shelf? | Python would stop, not ask.
  ( ) Is it equal to True? | A list never is. But it can count as yes.
  (x) Is anything on it? | Yes. An empty one counts as no.
choose: The owner on Monty's card is `None`. What does that say?
  ( ) The owner is called None | That would be a text, in quote marks.
  (x) No owner is written down | Yes. There is no value here.
  ( ) The card is broken | None stands there on purpose.
```

## Recap {#intro.recap}

One chapter ago, Monty was half the name of a comedy show. Now he is a tortoise without an owner.

- A list keeps its order, and the first place is 0: <<sec:python:intro.lists>>.
- `len(shelf)` hands you an answer, so keep it or print it: <<sec:python:intro.calls>>.
- A dict finds a value by its key: <<sec:python:intro.dicts>>.
- `+` glues texts, and adds no gap: <<sec:python:intro.text>>.
- `int` makes a number, and `str` makes a text: <<sec:python:intro.conversions>>.
- `//` counts full groups, and `%` is what is left: <<sec:python:intro.division>>.
- `and` needs both, `or` needs one: <<sec:python:intro.truth>>.
- In a ladder, the first yes wins: <<sec:python:intro.branches>>.

The Introductory tier has more of each. Start with <<qid:py_intro_01>>.
