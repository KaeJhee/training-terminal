## A new list in one line {#int.comprehensions}

Two coins for each kilo, that is the price for a case that stays overnight. Pip has the weights in a list, and needs a list of the fees. You know how to do that:

```python body id=long-way
kilos = [4, 23, 7]
fees = []
for k in kilos:
    fees.append(k * 2)
print(fees)
```

```output
[8, 46, 14]
```

Start with an empty list, walk along the old one, append. You will write these three lines so often that Python has a short form for them.

```python body id=short-way
kilos = [4, 23, 7]
fees = [k * 2 for k in kilos]
print(fees)
```

```output
[8, 46, 14]
```

This is a [[list-comprehension|list comprehension]]. A big name for a small thing: it is a list that says how it gets filled. Watch the pieces find their new places.

```widget scene id=folding
title: Three lines fold into one
step: The long way has three pieces that matter.
  tile "an empty list" "fees = []" new
  tile "the loop" "for k in kilos:" new
  tile "what goes in" "k * 2" new
step: The square brackets stay. They still make the list.
  expr fees = {[ ]}
  tile "the loop" "for k in kilos:"
  tile "what goes in" "k * 2"
step: What goes in moves to the front.
  expr fees = [{k * 2} ]
  tile "the loop" "for k in kilos:"
step: The loop comes behind it. It loses its colon on the way.
  expr fees = [k * 2 {for k in kilos}]
step: Nobody has to say append. The brackets collect what comes along.
  expr {fees = [k * 2 for k in kilos]}
```

Read it from the word `for`: "For each k in kilos, take k times 2." The part in front is any expression you like. It is worked out once in every round. The name `k` belongs to this one line, and afterwards it is gone. The old list stays as it is.

The whole thing is a value, like any list. You can tie a name to it, print it, or hand it to `sum`.

### Only some of them

Put an `if` at the end, and only the values with a yes get in. That is a [[comprehension-filter|filter]]. Here Pip leaves out what is too heavy to carry. No `else` belongs here. A value gets in, or it does not.

```widget anatomy id=with-filter
given: kilos = [4, 23, 7]
code:
  fees = [k * 2 for k in kilos
          if k <= 20]
piece: fees = | the name | It gets tied to the new list.
piece: [ | the opening bracket | A list is coming.
piece: k * 2 | what goes in | Worked out after a yes.
piece: for k in kilos | the loop | Brings the values, one by one.
piece: if k <= 20 | the filter | On a no, this value is left out.
piece: ] | the closing bracket | The list is full.
```

Inside brackets a line may go on below, so a long one can be broken where it suits you. The usual places are in front of the `for` and in front of the `if`.

If you want the values as they are, the front part is only the name: `[k for k in kilos if k <= 20]`.

```widget predict id=small-fees
title: Filter first
prompt: What does this print?
code:
  fees = [2, 9, 4]
  print([f + 1 for f in fees
         if f < 5])
option: [3, 10, 5]
  why: The 9 gets a no, so it never comes to the plus.
option: [2, 4]
  why: But the front part adds 1.
option: [3, 5] (x)
  why: Yes. The 9 is left out, and the others get one more.
```

One piece of advice: if you have to read such a line three times, write the loop. It does the same work, and there are no prizes for long lines.

```widget cell id=wrong-scales
title: The scales were wrong
task: The scales showed one kilo too little, every time. Print a list with one kilo more for each value. Use a comprehension.
code: kilos = [4, 23, 7]
key:
  kilos = [4, 23, 7]
  print([k + 1 for k in kilos])
expect: [5, 24, 8]
coach: kilos\s*\+\s*1 => kilos is the whole list. Add 1 to each value.
coach: \[\s*for\b => What goes in stands in front of the for.
coach: \[\s*\w+\s+for => That copies the list. What should happen to each value?
coach: print\s*\(\s*\w+\s*\+\s*1\s+for => The square brackets are missing. They make the list.
miss: Print a list in square brackets: what goes in, then the loop.
```

You can now build a list in one line, and leave out what you do not want. <<qid:py_int_01>> asks for both.

```checkpoint
predict: What does this print?
  code:
    days = [1, 8, 3]
    print([d for d in days if d > 2])
  answer: [8, 3]
  accept: [8,3]
  wrong: 8, 3 => Nearly. A list is shown with its square brackets.
  wrong: [3, 8] => Nobody has sorted them. The old order stays.
  wrong: [1, 8, 3] => 1 is not above 2.
  why: Only the 1 is left out.
choose: For each value, which part comes first?
  (x) The filter at the end | Yes. Only after a yes is the front part worked out.
  ( ) The front part | It stands first, but it has to wait.
  ( ) Both at once | One of them decides whether the value stays.
spot: One line stands in the wrong order, and Python refuses it. Which one?
  code:
    bags = [3, 1, 4]
    few = [b for b in bags if b < 4]
    big = [b if b > 2 for b in bags]
    print(big)
  answer: 3
  why: A filter stands behind the loop.
  fixed: big = [b for b in bags if b > 2]
```

## A new dict in one line {#int.dict-comprehensions}

Every hook gets a little sign, and the painter wants to know how long each word is. He does not want a list of numbers. He wants to look up a word and find its length. That is a job for a dict.

```python body id=word-lengths
things = ['hat', 'coat', 'scarf']
size = {t: len(t) for t in things}
print(size)
```

```output
{'hat': 3, 'coat': 4, 'scarf': 5}
```

This is a [[dict-comprehension|dict comprehension]]. It has the shape you know, with two changes. Curly braces stand around it, and in front stands a pair: key, colon, value. A filter at the end works here too, and the braces collect what comes along.

```widget anatomy id=pair-in-front
given: things = ['hat', 'coat', 'scarf']
code: {t: len(t) for t in things}
piece: { | the opening brace | With a pair behind it: a dict is coming.
piece: t | the key | The word itself.
piece: : | the colon | Between key and value.
piece: len(t) | the value | Worked out for each word.
piece: for t in things | the loop | It brings the words, one by one.
piece: } | the closing brace | No more pairs.
```

A key can be there only once. So if two rounds make the same key, the later one wins.

```widget predict id=same-key
title: Two words, one key
prompt: What does this print?
code:
  things = ['hat', 'fan']
  print({len(t): t for t in things})
option: {3: 'hat', 3: 'fan'}
  why: A dict has each key only once.
option: {3: 'fan'} (x)
  why: Yes. Three letters each, and the later one wins.
option: {3: 'hat'}
  why: Writing to a key that is there replaces its value.
```

### Walk through the pairs

A loop over a dict gives you the keys. If you want the values too, ask for [[dict-items|.items()]]. It hands out both, as a pair, and the loop takes the pair apart.

```python body id=who-hangs-where
hooks = {'Olive': 3, 'Hugo': 7}
for owner, hook in hooks.items():
    print(f'{hook}: {owner}')
```

```output
3: Olive
7: Hugo
```

You may change values during such a loop, with `hooks[owner] = 5`. Do not add keys on the way, or take any out, or Python stops with a RuntimeError.

### Two stars

Pip knows a secret. Every evening, everybody who knows it tells one more person. So the number doubles: 2, 4, 8. Doubled three times is `2 ** 3`. Two stars mean [[power|to the power of]], a number times itself so many times.

```widget predict id=two-to-the-three
prompt: What does this print?
code: print(2 ** 3)
option: 6
  why: One star would do that: 2 times 3.
option: 8 (x)
  why: Yes. 2 times 2 times 2.
option: 9
  why: That is 3 times 3, the other way round.
```

With `range`, that gives the whole story: `{n: 2 ** n for n in range(8)}`. After a week, 128 people know. In Little Wending, that is everybody. Pip would like it to be noted that nobody was told twice.

```widget cell id=turn-it-round
title: Whose hook is it?
task: This dict finds the hook by its owner. Make one that finds the owner by the hook, and print it.
code: hooks = {'Maud': 4, 'Ravi': 9}
key:
  hooks = {'Maud': 4, 'Ravi': 9}
  owners = {h: o for o, h
            in hooks.items()}
  print(owners)
expect: {4: 'Maud', 9: 'Ravi'}
coach: \bin\s+hooks\s*\} => hooks alone hands out keys, and no values. You want .items()
coach: \bitems\s*[}:] => items is a tool, so it needs its round brackets.
coach: \{\s*(\w+)\s*:\s*(\w+)\s+for\s+\1\s*,\s*\2\b => That is the old dict again. Swap the two in front.
coach: \{\s*\w+\s*,\s*\w+\s+for => Between key and value goes a colon.
coach: \{\s*\w+\s*:\s*\w+\s+for\s+\w+\s+in => A pair needs two names behind for, with a comma.
miss: Print a dict in curly braces: hook, colon, owner, and the loop over the pairs.
```

You can now build a dict in one line, and walk through its pairs. <<qid:py_int_02>> takes its keys from a `range`.

```checkpoint
predict: What does this print?
  code: print({n: n + 1 for n in [4, 6]})
  answer: {4: 5, 6: 7}
  accept: {4:5, 6:7}
  accept: {4:5,6:7}
  accept: {4: 5,6: 7}
  why: The number is the key.
fill: Which sign is missing between the key and its value?
  code: print({b[[1]] b * 2 for b in [3]})
  output: {3: 6}
  blank: : | the sign
  wrong: , => A comma goes between two pairs.
  wrong: = => That is for names.
  why: A colon, as in every dict.
choose: What does `.items()` hand out?
  ( ) The keys | You get those without it.
  ( ) The values | They do not come alone.
  (x) Pairs of key and value | Yes. Two names in the loop take each pair apart.
```

## One dict for each find {#int.records}

Mrs Thimble does not write on the shelf. She fills in a card for each find: what it is, whose it is, how many days it has been here. One card is a dict. A stack of cards is a list, and so you get a [[list-of-dicts|list of dicts]].

```python body id=stack-of-cards
finds = [
    {'thing': 'hat',
     'owner': 'Maud', 'days': 3},
    {'thing': 'cane',
     'owner': None, 'days': 10},
]
print(len(finds))
print(finds[1]['days'])
```

```output
2
10
```

Read `finds[1]['days']` from left to right. `finds[1]` picks a card from the stack. Then `['days']` reads one line on that card. First the place, then the key.

A plain loop works too: `for card in finds:` gives you one card in each round. And a new card goes on the stack with `append`, like anything else.

A great deal of data comes in this shape: many cards, all with the same keys. If one card lacks a key, reading it there ends in a KeyError. So Mrs Thimble writes `None` behind owner, and does not leave the line out.

### One line from every card

How many days have these things been here, all together? That takes one number from each card, and `sum` does the rest.

```python body id=all-the-days
finds = [
    {'thing': 'hat', 'days': 3},
    {'thing': 'cane', 'days': 10},
]
days = sum(card['days']
           for card in finds)
print(days)
```

```output
13
```

```widget scene id=cards follows=all-the-days
title: Card by card
step: sum starts at 0, and asks for a number.
  line: 5
  tile "card 0" "hat, 3 days"
  tile "card 1" "cane, 10 days"
  tile "so far" 0 new
step: The first card is read. Only its days are wanted.
  line: 5
  tile "card 0" "hat, 3 days" read
  tile "card 1" "cane, 10 days"
  tile "so far" 3 write
step: Then the second one. No list of numbers was made on the way.
  line: 6
  tile "card 0" "hat, 3 days"
  tile "card 1" "cane, 10 days" read
  tile "so far" 13 write
step: No more cards, so sum hands back 13.
  line: 7
  tile "card 0" "hat, 3 days"
  tile "card 1" "cane, 10 days"
  tile days 13
```

Look closely: there are no square brackets around the loop. This is a [[generator-expression|generator expression]]. With square brackets, Python would first write all the numbers into a list, and `sum` would read them from there. Without them, `sum` gets each number as it comes. The answer is the same, and nobody has to carry a list. An `if` can stand at the end here as well. `max` and `min` take such a thing too: `max(card['days'] for card in finds)` finds the longest wait.

```widget predict id=two-cards
title: Two cards
prompt: What does this print?
code:
  finds = [
      {'thing': 'cup', 'kilos': 1},
      {'thing': 'case', 'kilos': 9},
  ]
  print(sum(f['kilos'] + 1
            for f in finds))
option: 10
  why: Each card brings one kilo more.
option: 11
  why: The 1 is added for each card, not once at the end.
option: 12 (x)
  why: Yes. 2 from the cup and 10 from the case.
```

```widget spot id=ask-the-stack
title: Ask the card, not the stack
prompt: Which line makes Python stop?
code:
  finds = [{'thing': 'fan'}]
  print(len(finds))
  print(finds[0])
  print(finds['thing'])
answer: 4
why: finds is a list, and a list wants a place. The card itself knows its key.
fixed: print(finds[0]['thing'])
```

```widget cell id=shelf-two
title: How much does shelf 2 carry?
task: Add up the kilos of the cards from shelf 2, and print the sum.
code:
  finds = [
      {'shelf': 2, 'kilos': 4},
      {'shelf': 1, 'kilos': 9},
      {'shelf': 2, 'kilos': 3},
  ]
key:
  finds = [
      {'shelf': 2, 'kilos': 4},
      {'shelf': 1, 'kilos': 9},
      {'shelf': 2, 'kilos': 3},
  ]
  carried = 0
  for f in finds:
      if f['shelf'] == 2:
          carried += f['kilos']
  print(carried)
expect: 7
coach: \bfinds\s*\[\s*['"] => finds is the stack. Ask one card for that key.
coach: ==\s*['"]2['"] => On the cards, the 2 is a number. No quote marks.
coach: \[\s*(kilos|shelf)\s*\] => The key is a text. It needs quote marks.
coach: ^(?![\s\S]*\bif\b) => Not every card is from shelf 2. That takes an if.
miss: Go through the cards, and add up the kilos where the shelf is 2. Print the sum at the end.
hint: Take a loop with a running total, or sum.
```

You can now read one line from a stack of cards, or from every card. That is what <<qid:py_int_04>> is about, and later <<qid:py_exp_02>>.

```checkpoint
predict: What does this print?
  code:
    finds = [
        {'thing': 'boot', 'days': 2},
        {'thing': 'ring', 'days': 5},
    ]
    print(finds[0]['thing'])
  answer: boot
  wrong: ring => That one is at place 1.
  why: Place 0 is the first card.
choose: You leave out the square brackets inside `sum(...)`. What changes?
  ( ) The answer | It stays the same.
  ( ) Only the first card counts | All of them do.
  (x) No list is made on the way | Yes. sum gets each number as it comes.
spot: Which line asks the stack instead of a card?
  code:
    finds = [{'days': 4}]
    print(finds[0]['days'])
    print(finds['days'])
  answer: 3
  why: A list wants a number in the brackets. First pick a card, then read its key.
```

## What you may leave out {#int.defaults}

Nine signs out of ten say Lost. Only now and then one says Found. It would be a waste to write the usual word every time. So the function may know it already.

```python body id=usual-word
def sign(thing, word='Lost'):
    return f'{word}: {thing}'

print(sign('hat'))
print(sign('fan', 'Found'))
```

```output
Lost: hat
Found: fan
```

The second parameter has a value to fall back on. That is a [[default-argument|default]]. Leave the value out of the call, and Python takes the default. Hand one over, and yours counts. You can also say which one you mean: `sign('fan', word='Found')`.

The name in front helps the reader, and with several defaults it lets you pick one and leave the others alone.

The parameters with a default come last. Otherwise Python could not tell which value you left out.

```widget spot id=wrong-end
title: At the wrong end
prompt: Python refuses this program. Which line has the slip?
code:
  def sign(word='Lost', thing):
      return f'{word}: {thing}'
  print(sign('hat'))
answer: 1
why: A parameter without a default may not stand behind one with a default.
fixed: def sign(thing, word='Lost'):
```

### Never a list

A number or a text makes a good default. A list does not. This function should put a thing on a shelf, and on a new one if you hand it none.

```widget predict id=second-call
title: Two calls, two shelves?
prompt: What does this print?
code:
  def put(thing, shelf=[]):
      shelf.append(thing)
      return shelf

  print(put('hat'))
  print(put('fan'))
option: ['hat'] ⏎ ['fan']
  why: But who makes the second shelf?
option: ['hat'] ⏎ ['hat', 'fan'] (x)
  why: Yes. Both calls got the same list.
option: ['hat', 'fan'] ⏎ ['hat', 'fan']
  why: The first line comes before the fan.
```

The empty brackets in the first line do not mean "a new list for each call". Python works out a default once, when it runs the `def`. From then on, all calls [[mutable-default|share that one list]].

```widget scene id=one-list-for-all
title: One list for all
step: Python runs the def, and makes the default list, once.
  row "the default" _
  tile put "ready" new
step: The first call hands over no shelf. So its tag is tied to the default.
  row "the default" _
  label shelf -> "the default" new
step: The hat goes on that list. The call ends, and the list stays.
  row "the default" 'hat'!new
step: The second call gets the same list, hat and all.
  row "the default" 'hat'
  label shelf -> "the default" new
step: So the fan lands beside the hat.
  row "the default" 'hat' 'fan'!new
  label shelf -> "the default"
```

It is two tags and one suitcase again, only that nobody can see the second tag. The cure is to fall back on `None`, and to make the list inside. The block runs anew in every call, and so each call gets a list of its own.

```python body id=own-shelf
def put(thing, shelf=None):
    if shelf is None:
        shelf = []
    shelf.append(thing)
    return shelf

print(put('hat'))
print(put('fan'))
```

```output
['hat']
['fan']
```

The same goes for a dict. If it can change, it is no good as a default. This is one of the best known traps in Python, so whoever falls into it is in good company.

```widget cell id=usual-price
title: The usual price
task: Two coins a day is the usual price. Let fee fall back on 2 for per_day, so that both calls work.
code:
  def fee(days, per_day):
      return days * per_day

  print(fee(3))
  print(fee(3, 4))
key:
  def fee(days, per_day=2):
      return days * per_day

  print(fee(3))
  print(fee(3, 4))
expect:
  6
  12
coach: \n\s+per_day\s*=\s*2 => That belongs in the first line, behind the name.
coach: def\s+fee\s*\(\s*per_day\s*=[^)]*, => The one with a default comes last.
coach: def\s+fee\s*\(\s*days\s*,\s*per_day\s*\)[\s\S]*fee\s*\(\s*3\s*\) => The first call hands over one value. Give per_day something to fall back on.
coach: def\s+fee\s*\(\s*days\s*\) => The second call hands over two values.
miss: Only the first line changes: name, equals sign, usual price.
```

You can now give a parameter something to fall back on, and you know why it should not be a list. <<qid:py_int_03>> wants one default.

```checkpoint
predict: What does this print?
  code:
    def wait(minutes=5):
        return minutes + 1

    print(wait(), wait(9))
  ( ) 6 6 | The second call hands over a 9.
  (x) 6 10 | Yes. First the default, then the 9.
  ( ) 5 9 | The function adds 1 to both.
choose: When does Python work out a default?
  ( ) At each call | Then two calls could not share a list.
  ( ) When the program ends | That is too late.
  (x) Once, when it runs the def | Yes. All calls share that value.
choose: A function needs a new, empty list if none is handed over. What is the safe default?
  (x) None | Yes. Then make the list in the block.
  ( ) [] | All calls would share it.
  ( ) list | That is the tool, not a list.
```

## Small functions without a name {#int.lambdas}

A slip on each case says heavy or light. That is one word out of two, and for so little, four lines with `if` and `else` are a lot. There is a form that fits behind an equals sign.

```python body id=heavy-or-light
kilos = 23
slip = ('heavy' if kilos > 20
        else 'light')
print(slip)
```

```output
heavy
```

Read it as it stands: "heavy if kilos is above 20, else light." This is a [[conditional-expression|conditional expression]]. The question stands in the middle, and one of the two values comes out. The `else` cannot be left out, since some value has to come out. It fits wherever a value fits: behind an equals sign, in the brackets of a call, or behind `return`. For more than two values, a ladder of `if` and `elif` is kinder to the reader.

### A function is a thing, too

Leave the heavy cases for a moment. They come back at the end.

`def` ties a name to a function, as `=` ties a name to a number. So you can hand a function over like any other thing, and that is very useful. Write its name [[function-as-value|without brackets]].

```python body id=hand-it-over
def shout(text):
    return text.upper() + '!'

def announce(how, text):
    print(how(text))

announce(shout, 'curtain up')
```

```output
CURTAIN UP!
```

`shout` alone is the function. `shout('hello')` is its answer. Inside `announce`, the function has the name `how`, and it is called there. Hand over another one, and the news sounds different.

### Too small for a name

Some functions are used once, in one place. For those there is [[lambda]]. It makes a function in the middle of a line, with no `def` and no name.

```widget anatomy id=lambda-pieces
code: lambda kilos: kilos * 2
piece: lambda | the word | A small function starts here.
piece: kilos | the parameter | As in the brackets of a def.
piece: : | the colon | Behind it stands the answer.
piece: kilos * 2 | the answer | One expression. It is handed back without the word return.
```

```widget predict id=whisper
title: Another way to announce
prompt: What does this print?
code:
  def announce(how, text):
      print(how(text))

  announce(lambda t: t + '...',
           'Shh')
option: Shh
  why: The small function adds three dots.
option: t...
  why: t is a parameter. In this call, it is tied to 'Shh'.
option: Shh... (x)
  why: Yes. Here, how is the function without a name.
```

A lambda is no faster than a `def`, and no slower. It holds a single expression, so there is no room for a second step, or for `return`. Below, some get a name, so that you can try them. In a real program, take `def` for that.

```widget spot id=one-word-too-many
title: One word too many
prompt: Which line does Python refuse?
code:
  ask = lambda t: t + '?'
  loud = lambda t: return t.upper()
  print(ask('Where'))
answer: 2
why: What stands behind the colon is handed back by itself.
fixed: loud = lambda t: t.upper()
```

```widget cell id=say-it
title: Both together
task: Let the lambda answer 'heavy' above 20 kilos, and 'light' for the rest.
code:
  say = lambda kilos: 'light'
  print(say(25))
  print(say(20))
key:
  say = lambda kilos: (
      'heavy' if kilos > 20
      else 'light')
  print(say(25))
  print(say(20))
expect:
  heavy
  light
coach: \breturn\b => No return in a lambda. The answer is handed back by itself.
coach: >=\s*20|20\s*<= => 20 kilos should still be light.
coach: :\s*[(]?\s*['"]light['"]\s+if\s+kilos\s*> => Those two have changed places.
coach: ['"]heavy['"]\s+if\s+kilos\s*< => Is that the question for heavy?
coach: lambda[^:\n]*:\s*[(]?\s*if\b => First the value, then the if.
coach: \bif\b[^\n:]*20\s*: => No colon behind the question here.
coach: ^(?![\s\S]*\belse\b) => And if the answer is no? The else is missing.
coach: (else|:)\s*[(]?\s*(heavy|light)\b => heavy and light are texts. They need quote marks.
miss: Behind the colon: 'heavy', if and the question, else 'light'.
hint: Behind the colon comes the line about the slip: one word, if, the question, else, the other word.
hint: Round brackets around all of that let you break the line.
```

You can now write a function where you need it, and hand it over. That is worth most with the tools of the next two sections, and in <<qid:py_int_06>>.

```checkpoint
choose: `fee` is a function. What is `fee`, without brackets?
  ( ) Its answer | For that you have to call it.
  (x) The function itself | Yes. You can hand it over like a list or a number.
  ( ) A slip in the writing | Python allows it.
predict: What does this print?
  code:
    more = lambda n: n + 3
    print(more(4))
  answer: 7
  why: n is tied to 4, and 4 + 3 is handed back.
choose: kilos is 20. What comes out of `'heavy' if kilos > 20 else 'light'`?
  ( ) 'heavy' | 20 is not above 20.
  ( ) False | That is the answer to the question. But one of the two texts comes out.
  (x) 'light' | Yes. The question gets a no.
```

## Every one, or only some {#int.map-filter}

Now you have small functions to hand over. Here are two tools that ask for one. The first does something to every value. The second only lets some of them pass.

The forms are back, and the days on them are texts, as always. Each one has to go through `int`.

```python body id=through-int
typed = ['3', '10', '5']
days = map(int, typed)
print(sum(days))
```

```output
18
```

[[map]] takes a function and a list, in this order. It calls the function for each value, and hands out the answers. Mind that `int` has no brackets here. You hand over the tool, and `map` does the calling. If you wrote `int()`, Python would call it on the spot. That gives a 0, and `map` cannot call a 0.

[[filter]] also takes a function and a list. But this function answers a question, and only the values with a yes get through. What comes out are the values themselves, not the answers.

```python body id=pip-can-carry
kilos = [4, 23, 7]
light = filter(lambda k: k <= 20,
               kilos)
print(list(light))
```

```output
[4, 7]
```

```widget scene id=belt follows=pip-can-carry
title: Past the gate, one by one
step: filter waits until somebody asks for a value.
  line: 2
  row kilos 4 23 7
  tile filter "waits" new
step: list(...) asks for one. Is 4 at most 20? Yes, it gets through.
  line: 4
  row kilos 4!read 23 7
  row out 4!new
step: 23 gets a no, so the gate stays shut.
  line: 4
  row kilos 4 23!read 7
  row out 4
step: 7 gets a yes.
  line: 4
  row kilos 4 23 7!read
  row out 4 7!new
step: No more values. The old list is still whole.
  line: 4
  row kilos 4 23 7
  row out 4 7
```

### They wait, like zip

Neither of them gives you a list. A `map` or a `filter` hands them out one by one, and then it is empty. You know that from <<sec:python:ama.zip|Two lists, one zipper>>, and so is the cure: put `list(...)` around it if you want to keep the values.

```widget predict id=what-is-it
title: What is it?
prompt: `__name__` shows only the word for the kind. What does this print?
code:
  longer = map(len, ['hat', 'coat'])
  print(type(longer).__name__)
option: list
  why: It would be, with list(...) around the map.
option: int
  why: The answers in it are numbers. But what holds them?
option: map (x)
  why: Yes. It has not even called len yet.
```

```widget predict id=long-stays
title: The question and the value
prompt: What does this print?
code:
  days = [3, 10, 8]
  old = filter(lambda d: d > 7,
               days)
  print(list(old))
option: [False, True, True]
  why: Those are the answers. A filter hands out the values.
option: [10, 8] (x)
  why: Yes. The two that got a yes, in their old order.
option: [3]
  why: A yes means "let it through".
```

A comprehension can do both jobs: `[int(t) for t in typed]`, or `[k for k in kilos if k <= 20]`. Many people find that clearer, and so may you. As a rule of thumb: if the function has a name already, like `int`, `map` is short and good. If you would have to write a lambda, look at the comprehension first. But you will meet `map` and `filter` in the programs of others, so you should be able to read them.

```widget cell id=long-words
title: Room for long words
task: Keep the things with more than four letters. Use filter, and print a list.
code:
  things = ['hat', 'cloak',
            'cane', 'scarf']
key:
  things = ['hat', 'cloak',
            'cane', 'scarf']
  print(list(filter(
      lambda t: len(t) > 4,
      things)))
expect: ['cloak', 'scarf']
coach: >=\s*4\b|>\s*3\b => The cane has four letters, not more.
coach: \bmap\s*\( => map hands out an answer for every thing.
coach: filter\s*\(\s*things => The function comes first, and the list second.
coach: lambda\s+(\w+)\s*:\s*\1\s*> => That compares the word. Compare its len.
coach: (print|=)\s*[(]?\s*filter\s*\( => A filter is no list. Put list(...) around it.
miss: filter takes a question, more than four letters, and the list. Around it goes list(...).
```

You can now send a whole list past one small function. <<qid:py_int_05>> wants `filter`, and <<qid:py_int_06>> wants `map`.

```checkpoint
predict: What does this print?
  code:
    bags = ['red', 'blue']
    print(list(map(len, bags)))
  answer: [3, 4]
  accept: [3,4]
  wrong: 7 => `map` gives an answer for each one. It adds nothing up.
  why: One answer for each word, in the same order.
choose: Which of the two can hand out fewer values than the list has?
  ( ) map | One answer for each value.
  (x) filter | Yes. A no means that the value stays out.
  ( ) Both | One of them has an answer for every value.
choose: Which line gives the same as `list(filter(lambda b: b > 2, bags))`?
  ( ) [b > 2 for b in bags] | That collects the answers, True and False.
  ( ) [b if bags > 2] | That has no loop in it.
  (x) [b for b in bags if b > 2] | Yes. The question goes to the end.
```

## Sorting by one part {#int.sort-key}

`sorted` puts words in the order of their letters. But the drawer in the cloakroom is narrow, so Mrs Thimble wants the short words in front. `sorted` can do that. It only has to know what to compare.

```python body id=short-ones-first
things = ['scarf', 'hat', 'cape']
print(sorted(things))
print(sorted(things, key=len))
```

```output
['cape', 'hat', 'scarf']
['hat', 'cape', 'scarf']
```

Behind `key=` goes a function, without brackets. `sorted` calls it once for each thing, and compares the answers. Here it compares 5, 3 and 4, and not a single letter. Such a function is called a [[sort-key|sort key]]. It has nothing to do with the keys of a dict. Programmers have used this word a little too often.

The method `.sort()` takes a `key=` as well, and so do `min` and `max`. `max(things, key=len)` is the longest word.

### A stack of cards

Which of two dicts is the smaller one? Python cannot say, so `sorted(finds)` stops with a TypeError. (With a single card there is nothing to compare, and it goes through.) Tell it which line of the card counts.

```python body id=by-days
def days_of(card):
    return card['days']

finds = [
    {'thing': 'hat', 'days': 3},
    {'thing': 'cane', 'days': 10},
    {'thing': 'cup', 'days': 1},
]
cards = sorted(finds, key=days_of)
for f in cards:
    print(f['thing'], f['days'])
```

```output
cup 1
hat 3
cane 10
```

The function reads one card, and hands back the number that counts. `sorted` never looks at anything else. So you can sort the same cards by whatever you like.

```widget scene id=key-tags
title: A number for each card
step: Three cards, as they came in.
  row cards hat cane cup
step: days_of is called for each card, and every card gets a number.
  row cards hat cane cup
  row numbers 3!new 10!new 1!new
step: The numbers are put in order, and the cards go along.
  row cards cup hat cane
  row numbers 1 3 10
step: The numbers have done their work. You get the cards.
  row cards cup hat cane
```

For a function as small as `days_of`, many people write a lambda in its place: `key=lambda f: f['days']`. Read it as: "for a card f, take its days." And `reverse=True` works here as well, behind another comma.

```widget spot id=called-too-early
title: Called too early
prompt: Which line makes Python stop?
code:
  left = ['fan', 'glove', 'cap']
  print(sorted(left))
  print(sorted(left, key=len(left)))
answer: 3
why: `len` is called at once and gives a 3. `sorted` cannot call a 3.
fixed: print(sorted(left, key=len))
```

### A draw

What if two things get the same number? Then they keep the order they had. This is called a [[stable-sort|stable sort]], and you can count on it. Sort by the owner first and by the days second, and the cards with the same number of days are still in order of their owners.

```widget predict id=same-length
title: Two words of three letters
prompt: What does this print?
code:
  things = ['coat', 'hat', 'fan']
  print(sorted(things, key=len))
option: ['hat', 'fan', 'coat'] (x)
  why: Yes. The hat stood in front of the fan.
option: ['fan', 'hat', 'coat']
  why: Only the length counts here, and not the letters.
option: [3, 3, 4]
  why: You get the words, not the numbers.
```

```widget cell id=lightest-find
title: Lightest first
task: Print the things in the order of their weight, lightest first. Change one line, and use kilos_of.
code:
  finds = [
      {'thing': 'case', 'kilos': 9},
      {'thing': 'hat', 'kilos': 1},
      {'thing': 'boot', 'kilos': 2},
  ]
  def kilos_of(card):
      return card['kilos']

  for f in finds:
      print(f['thing'])
key:
  finds = [
      {'thing': 'case', 'kilos': 9},
      {'thing': 'hat', 'kilos': 1},
      {'thing': 'boot', 'kilos': 2},
  ]
  def kilos_of(card):
      return card['kilos']

  for f in sorted(finds,
                  key=kilos_of):
      print(f['thing'])
expect:
  hat
  boot
  case
coach: key\s*=\s*kilos_of\s*\( => No brackets behind kilos_of. sorted does the calling.
coach: sorted\s*\(\s*finds\s*,\s*(kilos_of|lambda) => key= is missing in front of the function.
coach: sorted\s*\(\s*finds\s*\) => Which card is the smaller one? Python cannot say. Add a key=
coach: reverse\s*=\s*True => That puts the heaviest first.
miss: Only the for line changes: sorted(...), with the list and a key.
```

You can now sort anything, by whatever part you like. In <<qid:py_int_07>> it is a list of people.

```checkpoint
predict: What does this print?
  code:
    finds = ['ring', 'fan']
    print(sorted(finds, key=len))
  answer: ['fan', 'ring']
  accept: ['fan','ring']
  accept: ["fan", "ring"]
  accept: ["fan","ring"]
  wrong: [fan, ring] => Nearly. In a list, Python shows the quote marks, too.
  wrong: ['ring', 'fan'] => The smaller number goes first.
  wrong: [3, 4] => You get the words, not the numbers.
  why: 3 comes before 4.
choose: You sort cards with `key=days_of`. What comes out?
  ( ) A list of numbers | They are only used for comparing.
  ( ) The first card | `sorted` always hands back a list.
  (x) A list of cards | Yes, in the order of their numbers.
choose: Two cards get the same number. In which order do they come out?
  (x) In their old order | Yes. That is what stable means.
  ( ) Nobody can say | Python makes a promise here.
  ( ) By their next key | It compares only what your function hands back.
```

## Asking politely {#int.dict-tools}

"Has anybody handed in a trombone?" No gentleman has asked that yet. If one does, square brackets are a rude way to look it up. On a missing key, they stop the whole program, and the gentleman gets no answer at all.

There are two better ways. You can ask first, with `in`:

```python body id=ask-first
places = {'hat': 3, 'cane': 1}
print('hat' in places)
print('wig' in places)
```

```output
True
False
```

This is a question about [[membership]]. With a dict, `in` looks at the keys. With a list, it looks at the values, and with a text, at the parts: `'tag' in 'stage'` is True. For the opposite, write `not in`. You have seen `in` behind `for`, too. There it hands out, and here it asks.

Or you use [[dict-get|.get]]. It takes the key, and a second value to fall back on. If the key is there, you get its value. If not, you get the second one.

```python body id=with-a-fallback
places = {'hat': 3, 'cane': 1}
print(places.get('hat', 0))
print(places.get('wig', 0))
```

```output
3
0
```

Without a second value, `.get` gives you `None` for a missing key. It never stops because of one.

Which one do you take? If the key ought to be there, take square brackets. Then a slip is noticed at once. If it may be missing, and that is fine, take `.get`.

```widget scene id=three-ways
title: Three ways to ask for a wig
step: There is no wig in the register.
  tile hat 3
  tile cane 1
step: in only asks. The answer is False.
  expr {'wig' in places}
  tile hat 3
  tile cane 1
  tile "you get" False new
step: .get falls back on the second value.
  expr {places.get('wig', 0)}
  tile hat 3
  tile cane 1
  tile "you get" 0 new
step: Square brackets insist. Python stops with a KeyError.
  expr {places['wig']}
  tile hat 3
  tile cane 1
```

```widget predict id=no-trace
title: Does asking leave a trace?
prompt: What does this print?
code:
  places = {'hat': 3}
  places.get('wig', 0)
  print(len(places))
option: 1 (x)
  why: Yes. `.get` only looks. It adds nothing.
option: 2
  why: To add a pair, you need an equals sign.
option: 0
  why: The dict still has its hat.
```

### A copy with one line more

Pip wants to try something out on a card, without touching the real one. Two stars in curly braces spread out the pairs of an old dict in a new one. Behind them you can write more pairs.

```python body id=one-line-more
card = {'thing': 'hat', 'days': 3}
new = {**card, 'owner': 'Olive'}
print(len(card), len(new))
```

```output
2 3
```

That is a [[dict-merge|merged dict]]. The old one stays as it is. Like a copied list, the new dict goes one layer deep: a list on the card is shared. (Between two numbers, two stars still mean a power. From Python 3.9 on, `card | {'owner': 'Olive'}` does the same.)

```widget predict id=last-one-wins
title: The same key twice
prompt: What does this print?
code:
  card = {'thing': 'hat', 'hook': 3}
  print({**card, 'hook': 9})
option: {'thing': 'hat', 'hook': 3, 'hook': 9}
  why: A key can be there only once.
option: {'thing': 'hat', 'hook': 9} (x)
  why: Yes. The last value wins.
option: {'thing': 'hat', 'hook': 3}
  why: The new pair comes later, so it counts.
```

```widget cell id=the-trombone
title: In case the gentleman comes
task: This program stops at the trombone. If a thing is not in the register, it should print not here.
code:
  places = {'hat': 3, 'cane': 1}
  asked = ['cane', 'trombone']
  for thing in asked:
      print(places[thing])
key:
  places = {'hat': 3, 'cane': 1}
  asked = ['cane', 'trombone']
  for thing in asked:
      print(places.get(
          thing, 'not here'))
expect:
  1
  not here
coach: get\s*\(\s*thing\s*\) => Alone, that gives None. Hand over a second value.
coach: get\s*\(\s*['"]not => The key comes first.
coach: ,\s*not\s+here => not here is a text. It needs quote marks.
miss: Use .get with two values: the key, and what to print without it.
```

You can now ask for a key without stopping the program, and copy a dict with a change. <<qid:py_int_08>> asks politely, and <<qid:py_mas_01>> will want a copy.

```checkpoint
predict: What does this print?
  code:
    fees = {'hat': 2}
    print(fees.get('fan', 5))
  answer: 5
  wrong: 2 => That belongs to 'hat'.
  wrong: None => It would, without the second value.
  why: There is no 'fan'.
choose: The key is missing. Does `.get` add it?
  ( ) Yes, with the second value | You get that value, and the dict stays as it was.
  ( ) Yes, with None | Nothing is written.
  (x) No | Right. It only looks.
choose: In `{**card, 'days': 0}`, the key 'days' comes twice. Which value counts?
  ( ) The one from card | It is replaced.
  (x) The 0 | Yes. The last one wins.
  ( ) Python stops | This is allowed.
```

## Who was here on both days {#int.sets}

Some people come to the same play twice, and forget something both times. Mrs Thimble would like to know who. She has a list for Friday and one for Saturday, and some names stand there more than once.

A [[set]] keeps each value once. You write it in curly braces, without colons.

```widget predict id=each-once
title: Two hats
prompt: What does this print?
code: print(len({'hat', 'hat', 'coat'}))
option: 3
  why: Three were written down. How many different ones?
option: 2 (x)
  why: Yes. The second hat changes nothing.
option: 1
  why: The coat is in it, too.
```

You can also make one from a list, with `set(...)`. All repeats are gone at once. `.add` puts one more value in, and does nothing if it is there already. Asking with `in` works as well, and it is quick, even with a million names.

A set has no places, and no order that you can count on. So there is no `[0]`. Print the same set of texts tomorrow, and they may come out in another order. So put `sorted(...)` around it. That gives you a list in order.

### Compare two groups

```python body id=both-days
friday = {'Olive', 'Hugo', 'Maud'}
saturday = {'Hugo', 'Ravi'}
print(sorted(friday & saturday))
print(sorted(friday | saturday))
print(sorted(friday - saturday))
```

```output
['Hugo']
['Hugo', 'Maud', 'Olive', 'Ravi']
['Maud', 'Olive']
```

`&` gives what is in both sets. That is the [[set-intersection|intersection]]. The other two signs are [[set-operations|as short]]. `|` gives what is in one or the other or both. `-` gives what is only in the first. Mind the order there: `saturday - friday` is another question, and the answer is Ravi. None of the three changes the old sets.

```widget scene id=two-circles follows=both-days
title: Two groups, three questions
step: Two sets. Hugo is in both.
  line: 2
  tile "only Friday" "Olive, Maud" new
  tile both Hugo new
  tile "only Saturday" Ravi new
step: The & takes the middle.
  line: 3
  tile "only Friday" "Olive, Maud"
  tile both Hugo read
  tile "only Saturday" Ravi
  screen ['Hugo']
step: The | takes all of them. Hugo still comes only once.
  line: 4
  tile "only Friday" "Olive, Maud" read
  tile both Hugo read
  tile "only Saturday" Ravi read
  screen ['Hugo', 'Maud', 'Olive', 'Ravi']
step: The minus takes Friday, without anybody who was there on Saturday.
  line: 5
  tile "only Friday" "Olive, Maud" read
  tile both Hugo
  tile "only Saturday" Ravi
  screen ['Maud', 'Olive']
```

### Two traps

Empty curly braces were taken already, by the dict. So `{}` is an empty dict. An empty set is written `set()`.

```widget spot id=not-a-set
title: It looks like a set
prompt: Python stops in line 2. But which line has the slip?
code:
  seen = {}
  seen.add('Olive')
  print(len(seen))
answer: 1
why: {} is an empty dict, and a dict has no method add.
why 2: That is where it stops. But the slip was made before.
because: stops elsewhere
fixed: seen = set()
output: 1
```

And a list may not go into a set, because it can change. Numbers and texts are fine, and so are tuples of them. The word for what may go in is [[hashable]], and it is the same for the keys of a dict.

```python body id=list-in-a-set error="TypeError: cannot use 'list' as a set element (unhashable type: 'list')"
pair = ['left boot', 'right boot']
seen = {pair}
```

```widget cell id=both-evenings
title: Back again
task: Print a sorted list of everybody who was here on both evenings.
code:
  fri = ['Hugo', 'Ravi', 'Maud',
         'Olive', 'Hugo']
  sat = ['Olive', 'Maud',
         'Ingrid', 'Hugo']
key:
  fri = ['Hugo', 'Ravi', 'Maud',
         'Olive', 'Hugo']
  sat = ['Olive', 'Maud',
         'Ingrid', 'Hugo']
  print(sorted(
      set(fri) & set(sat)))
expect: ['Hugo', 'Maud', 'Olive']
coach: (^|[^\w(])(fri\s*&|print\s*\(\s*fri\s*&)|sorted\s*\(\s*fri\s*& => These are lists. Make a set of each one first.
coach: ^(?![\s\S]*(\bset\s*\(|\{)) => Make a set of each list first.
coach: \)\s*and\b|\band\s+set => and joins two answers. For two sets, the sign is &
coach: \)\s*\| => That gives everybody who was here at all.
coach: set\s*\(\s*fri\s*,\s*sat => One set for each list, with & between them.
coach: ^(?![\s\S]*\bsorted\b) => A set keeps no order. Put sorted(...) around it.
miss: Make two sets, join them with &, sort the result, and print it.
```

You can now drop repeats, and say what two groups have in common. <<qid:py_int_09>> wants the ones in both.

```checkpoint
predict: What does this print?
  code:
    a = {5, 2, 9}
    b = {9, 5, 7}
    print(sorted(a & b))
  answer: [5, 9]
  accept: [5,9]
  wrong: {5, 9} => Nearly. sorted hands back a list, with square brackets.
  wrong: [2, 5, 7, 9] => That is everything from both, with the sign |
  why: Only 5 and 9 are in both sets.
choose: How do you make an empty set?
  ( ) {} | That is an empty dict.
  ( ) [] | That is an empty list.
  (x) set() | Yes. The curly braces were taken.
choose: Why is there a `sorted(...)` around a set when it is printed?
  (x) A set has no order you can count on | Yes. sorted makes a list, and that has one.
  ( ) A set cannot be printed | It can, in some order.
  ( ) It removes the repeats | The set has done that already.
```

## Showing numbers nicely {#int.formatting}

The new scales are very exact. They say 12.349 kilos, and nobody wants to read that on a tag. So show less of it.

```python body id=two-decimals
kilos = 12.349
print(f'{kilos:.2f} kg')
print(kilos)
```

```output
12.35 kg
12.349
```

In the braces of an f-string, a colon may follow the value. What stands behind it is a [[format-spec|format]]. It says how the value should look. This one asks for two digits behind the point.

```widget anatomy id=format-pieces
given: kilos = 12.349
code: f'{kilos:.2f} kg'
piece: f' | the start | A text with blanks to fill in.
piece: {kilos | the value | What to show.
piece: : | the colon | Now comes how.
piece: .2 | how many | Two digits behind the point.
piece: f | the letter | A number with a point.
piece: } | the closing brace | End of the blank.
piece: kg' | plain text | Stays as it is.
```

The last digit is rounded for show, and always two digits appear. So `f'{3:.2f}'` is the text `'3.00'`. The number itself stays as it was. The last line of the program above proves it. A comma behind the colon makes a long number easier to read: `f'{1250000:,}'` gives `1,250,000`.

### Point one plus point two

```widget predict id=not-quite
title: A sum for a child
prompt: What does this print?
code: print(0.1 + 0.2 == 0.3)
option: True
  why: On paper, yes. Python uses another kind of paper.
option: False (x)
  why: Yes, and it is no mistake in Python.
option: 0.3
  why: The two equals signs ask a question.
```

Try to write a third as a decimal: 0.333, and it never ends. A computer counts with zeros and ones, and for it, a tenth is such a number. So it keeps the nearest one it has. That is a [[float-rounding|rounding error]], far behind the point. Other languages do the same.

```python body id=a-hair-too-much
print(0.1 + 0.2)
```

```output
0.30000000000000004
```

So do not ask two decimals whether they are equal. Ask whether they are close enough. And count money in whole coins, or whole cents. That is why the fees in the cloakroom are whole numbers. Mrs Thimble does not take half a coin.

### A new number

[[round]] gives you a new, rounded number. `round(12.349, 1)` is 12.3. With one value alone, you get a whole number. But mind the middle:

```widget predict id=on-the-fence
title: Exactly in the middle
prompt: What does this print?
code: print(round(2.5))
option: 3
  why: Many people learn that at school. Python has another custom.
option: 2 (x)
  why: Yes. On a tie, it goes to the even neighbour.
option: 2.0
  why: Without a second value, you get a whole number.
```

If a number is exactly in the middle, `round` takes the even neighbour: 2.5 goes to 2, and 3.5 goes to 4. Over many numbers, that is fairer than always going up.

```widget cell id=on-the-tag
title: For the tag
task: Show the weight with one digit behind the point, so that the tag says 12.3 kg.
code:
  kilos = 12.349
  print(f'{kilos} kg')
key:
  kilos = 12.349
  print(f'{kilos:.1f} kg')
expect: 12.3 kg
coach: :\s*\.2f => Those are two digits behind the point.
coach: :\s*(1f|1\.f) => The point goes in front of the 1.
coach: \(\s*['"][^\n]*\{ => The f in front is missing.
coach: :\s*\.1\s*\} => One letter is missing behind the 1.
miss: In the braces: the name, a colon, and how it should look. Behind them comes kg, with a gap.
```

You can now decide how a number looks, without changing the number. That is all <<qid:py_int_10>> needs.

```checkpoint
predict: What does this print?
  code: print(f'{7:.2f}')
  answer: 7.00
  wrong: 7 => The format asks for two digits behind the point.
  why: Two digits, even if both are 0.
choose: What does `:.2f` change?
  (x) Only the text that is shown | Yes. It is about looks.
  ( ) The number | It stays exactly as it was.
  ( ) Both | The number keeps all its digits.
choose: What is a good way to keep an amount of money?
  (x) As whole cents, 250 | Yes. Whole numbers are exact.
  ( ) As a float, 2.5 | Sums can be a hair off.
  ( ) As a text, '2.50' | You cannot do sums with it.
```

## Recap {#int.recap}

This was the chapter of short lines. Remember that you may still write long ones.

- `[k * 2 for k in kilos]` builds a list, and an `if` at the end picks: <<sec:python:int.comprehensions>>.
- `.items()` hands out key and value: <<sec:python:int.dict-comprehensions>>.
- `finds[0]['thing']` is first the card, then the key: <<sec:python:int.records>>.
- A default is made once, so never a list: <<sec:python:int.defaults>>.
- A function without brackets is a thing you can hand over: <<sec:python:int.lambdas>>.
- `key=` says what to compare: <<sec:python:int.sort-key>>.
- `.get` never stops for a missing key: <<sec:python:int.dict-tools>>.
- `&` finds what two sets share: <<sec:python:int.sets>>.

`filter` hands out the values, and `map` the answers: <<sec:python:int.map-filter>>. `:.2f` changes what you see, and not the number: <<sec:python:int.formatting>>.

The Intermediate tier starts with <<qid:py_int_01>>.
