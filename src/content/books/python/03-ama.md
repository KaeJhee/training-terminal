## Once for every hat {#ama.for}

The audience has gone home. Three things have not. Each of them needs a sign on the board, and three lines of `print` would do it. After a school outing you would need three hundred, and nobody would be in bed before two.

```python body id=three-signs
shelf = ['hat', 'bag', 'scarf']
for thing in shelf:
    print('Lost: ' + thing)
print('That is all')
```

```output
Lost: hat
Lost: bag
Lost: scarf
That is all
```

This is a [[for-loop|for loop]]. Read it aloud: "For each thing in shelf, print Lost and the thing." The name `thing` is a tag that moves along the list. In the first round it is tied to `'hat'`, then to `'bag'`, then to `'scarf'`. You choose the name, and Python does the moving. After the loop, the tag still hangs on the last thing.

The colon and the four spaces work as they do with `if`. The lines that stand four spaces in are called the block. The block runs in every round. The last line is back at the edge, so it runs once, when the loop is done. If the list is empty, the block does not run at all.

```widget anatomy id=loop-line
given: shelf = ['hat']
code:
  for thing in shelf:
      print('Lost: ' + thing)
piece: for | the word | A loop starts here.
piece: thing | the name | In each round it gets another value.
piece: in | the small word | Behind it stands where the values come from.
piece: shelf | the list | One round for each thing in it.
piece: : | the colon | Below comes the block.
piece: print('Lost: ' + thing) | the block | Runs once in every round.
```

### Add up on the way

A loop can also carry something along. How heavy is the whole shelf? Start at 0, and add one weight in each round. That is a [[running-total|running total]].

```python body id=weigh-them
weights = [4, 7, 2]
kilos = 0
for w in weights:
    kilos += w
print('Together:', kilos)
```

```output
Together: 13
```

With a comma between two values, `print` shows them side by side, with a gap. That needs no glue and no `str`.

```widget scene id=loop-trace follows=weigh-them
title: The tag walks, the sum grows
step: Before the loop, kilos is tied to 0.
  line: 2
  row weights 4 7 2
  tile kilos 0 new
step: Round one. The tag w is tied to the 4, so kilos moves on to 4.
  line: 4
  row weights 4!read 7 2
  label w -> weights[0] new
  tile kilos 4 write
step: Round two. Python has moved w to the 7. Now it is 11.
  line: 4
  row weights 4 7!read 2
  label w -> weights[1]
  tile kilos 11 write
step: Round three brings the 2. That makes 13.
  line: 4
  row weights 4 7 2!read
  label w -> weights[2]
  tile kilos 13 write
step: Nothing is left in the list. The loop is over, and the last line runs.
  line: 5
  row weights 4 7 2
  label w -> weights[2]
  tile kilos 13 read
```

Mind where the 0 stands. It goes above the loop. In the block, every round would start again from nothing.

### Rounds by number

Sometimes there is no list, only a number of rounds. [[range]] hands out the numbers. `range(4)` gives 0, 1, 2 and 3. That makes four rounds, counted like the places on a shelf. With two numbers in the brackets, you choose the start as well. (`range` is no list. It only knows where to start and where to stop, and that is enough for a loop.)

```widget predict id=two-to-five
title: Hooks for the second row
prompt: What does this print?
code:
  for hook in range(2, 5):
      print(hook)
option: 2 ⏎ 3 ⏎ 4 ⏎ 5
  why: The second number only says where to stop.
option: 2 ⏎ 3 ⏎ 4 (x)
  why: Yes. It starts at 2 and stops before 5.
option: 2 ⏎ 5
  why: It hands out every whole number on the way.
```

So for the hooks 1 to 5, you write `range(1, 6)`. Sooner or later everybody has a round too many or too few. The slip even has a name: [[off-by-one|off by one]].

A loop goes through other things too: a text letter by letter, a dict key by key. Whatever a loop can go through is called [[iterable]].

```widget cell id=tonights-board
title: Tonight's board
task: Print Lost: and the thing, for each thing on the shelf. Let a loop do it.
code: shelf = ['fan', 'boot', 'cap']
key:
  shelf = ['fan', 'boot', 'cap']
  for thing in shelf:
      print('Lost:', thing)
expect:
  Lost: fan
  Lost: boot
  Lost: cap
coach: (^|\n)\s*for\b[^\n:]*(\n|$) => The for line ends with a colon.
coach: (^|\n)for\b[^\n]*:\s*\n(print|Print) => The print line belongs to the loop. Move it four spaces in.
coach: \bfor\s+shelf\s+in\b => A new name goes first, and shelf goes behind in.
coach: print\s*\([^\n]*\bshelf\s*\) => That shows the whole list at once. Print the name from the for line.
coach: ['"]Lost:['"]\s*\+ => The gap behind the colon is missing. A plus sign brings none.
coach: ['"]Lost:\s+['"]\s*, => The comma brings a gap of its own. Now there are two.
coach: ['"]\s*(thing|t|find|shelf)\s*['"] => In quote marks, a name is only a word.
coach: ['"]lost => Lost has a capital L.
miss: Below the for line, four spaces in, print Lost: and the new name.
```

You can now do a job for every thing in a list, and add up on the way. <<qid:py_am_01>> asks for such a loop.

```checkpoint
predict: What does this print?
  code:
    for owner in ['Olive', 'Hugo']:
        print(owner + '?')
  ( ) Olive? Hugo? | Each `print` starts on a line of its own.
  ( ) owner? ⏎ owner? | Without quote marks, Python follows the tag.
  (x) Olive? ⏎ Hugo? | Yes. Two values, two rounds, two lines.
choose: How many rounds does a loop over `range(4)` make?
  ( ) 3 | It stops before 4, but it starts at 0.
  (x) 4 | Yes. 0, 1, 2 and 3.
  ( ) 5 | The 4 itself has no round.
predict: The 0 stands inside the loop. What does this print?
  code:
    fees = [2, 5, 3]
    for fee in fees:
        owed = 0
        owed += fee
    print(owed)
  answer: 3
  wrong: 10 => It would be, with the 0 above the loop.
  wrong: 0 => After the last 0, one fee is still added.
  why: Every round starts again at 0. Only the last fee is left.
```

## What the dot does {#ama.methods}

The bell over the door rings, and somebody brings in a hat. The shelf is empty, so there is no place 0 yet where it could go. But a list can grow, if you ask it to.

```python body id=growing-shelf
shelf = []
shelf.append('hat')
shelf.append('cane')
print(shelf)
```

```output
['hat', 'cane']
```

The first line makes an [[empty-list|empty list]], a shelf that is there but has nothing on it. Then [[list-append|append]] puts one thing at its end, and after that another one. Nothing on the shelf has to move over for that. Its cousin `insert` wants a place first: `shelf.insert(0, 'cap')` puts a cap at the front, and everything else moves over by one.

The [[dot-operator|dot]] is how you speak to a value. First comes whom you mean, then the dot, then what you want: "Shelf! One hat, at your end." A tool behind a dot is called a method. It belongs to the kind of value in front of it. Lists have `append`. Numbers do not. Where would you hang a hat on a 7?

### Some look, some change

Lists have more methods. [[list-count|count]] says how often a value is in the list.

```widget predict id=count-the-hats
prompt: What does this print?
code:
  left = ['hat', 'Hat', 'hat']
  print(left.count('hat'))
option: 1
  why: It goes on, and finds one more.
option: 2 (x)
  why: Yes. With its capital letter, 'Hat' is another text.
option: 3
  why: Capitals count, here too.
```

`count` only looks, and hands you a number. `append` is of the other sort. It changes the list itself, or [[in-place|in place]], as programmers say. The shelf is longer afterwards, and that was all you wanted. So the call hands back nothing but `None`. That is on purpose: nobody should take it for a new list.

```widget scene id=append follows=growing-shelf
title: The shelf grows, the call says nothing
step: A new list with nothing in it. It has no places.
  line: 1
  tile shelf "nothing yet" new
step: The shelf gets a hat, and with it a place 0.
  line: 2
  row shelf 'hat'!new
step: The cane goes behind the hat.
  line: 3
  row shelf 'hat' 'cane'!new
step: The call itself hands back None. Nobody keeps it, and that is fine.
  line: 3
  row shelf 'hat' 'cane'
  tile "handed back" None new
step: The list has changed, so the last line shows both things.
  line: 4
  row shelf 'hat' 'cane'
  screen ['hat', 'cane']
```

It is not fine if you do keep it:

```widget spot id=shelf-is-gone
title: Where did the shelf go?
prompt: This prints None. Which line is to blame?
code:
  shelf = ['coat']
  shelf = shelf.append('hat')
  print(shelf)
answer: 2
why: The hat is on the shelf. But then the name shelf is tied to None.
because: wrong result
fixed: shelf.append('hat')
output: ['coat', 'hat']
```

So write no name and no equals sign in front of `append`, not even out of habit. The same goes for `remove`, which takes a value out of the list, the first one that fits. One more piece of advice: do not take things out while a loop walks along that list. The loop may step over the next one.

```widget cell id=cup-and-wig
title: A cup and a wig
task: Put 'cup' on the empty shelf, and then 'wig'. Print the shelf.
code: shelf = []
key:
  shelf = []
  shelf.append('cup')
  shelf.append('wig')
  print(shelf)
expect: ['cup', 'wig']
coach: =\s*shelf\s*\.\s*append => append hands back None, so tie no name to it.
coach: print\s*\(\s*shelf\s*\.\s*append => That prints None. Print shelf on a line of its own.
coach: append\s*\([^)\n]*\)\s*\.\s*append => The first append hands back None. Start a new line with shelf.
coach: append\s*[\[{] => Round brackets go around the thing.
coach: append\s*\(\s*(cup|wig)\b => The thing is a text. It needs quote marks.
coach: append\s*\([^)\n]*, => append takes one thing at a time.
coach: (^|\n)\s*append\b => Say whom you mean: shelf, then a dot.
coach: shelf\s*\.\s*(add|push|put)\b => The method you want is append.
coach: ^\s*shelf\s*=\s*\[\s*\]\s*\n\s*shelf\s*\[\s*\d\s*\]\s*= => An empty shelf has no places. append makes one.
coach: wig[\s\S]*cup => The cup goes first.
coach: ['"]cup['"]\s*\)\s*\n\s*shelf\s*\.\s*append\s*\(\s*['"]wig['"]\s*\)\s*$ => Both are on the shelf. Now print it.
miss: Two lines with append, and one that prints the shelf.
```

You can now make a list grow, and you know which methods change it. Counting is <<qid:py_am_08>>.

```checkpoint
predict: What does this print?
  code:
    bags = ['red']
    bags.append('blue')
    bags.append('red')
    print(len(bags))
  answer: 3
  wrong: 2 => A list may hold the same value twice.
  why: One bag to begin with, and two more behind it.
choose: What does `shelf.append('fan')` hand back?
  (x) None | Yes. It changes the list itself.
  ( ) The longer list | The list is longer, but nobody hands it to you.
  ( ) 'fan' | The fan is on the shelf now.
spot: This program stops in its last line. But which line threw the list away?
  code:
    finds = ['cap']
    finds.append('sock')
    finds = finds.append('ring')
    print(len(finds))
  answer: 3
  why: The name finds was tied to None there, and None has no length.
  why 4: That is where Python stops. The slip came earlier.
  because: stops elsewhere
  fixed: finds.append('ring')
```

## Until the curtain goes up {#ama.while}

Mr Bellows, who runs the stage, comes out with bad news. He is not a quiet man. The curtain is late, by three minutes at least. So he counts them down for everybody. He has no list to go through. He goes on for as long as there are minutes left.

```python body id=late-again
minutes = 3
while minutes > 0:
    print(minutes)
    minutes -= 1
print('Curtain up')
```

```output
3
2
1
Curtain up
```

A [[while-loop|while loop]] asks its question first, like an `if`. On a yes it runs its block, goes back up, and asks again. At the first no it is over, and Python goes on below. It asks only there, at the top. If the answer changes in the middle of the block, the rest of the block still runs.

In a `for` loop, Python moves the tag. Here you see to it yourself. `minutes` is the [[loop-counter|counter]] of this loop, and the last line of the block changes it. Without that line, Mr Bellows would stand there and say "three" until the theatre is torn down.

```widget scene id=rounds follows=late-again
title: Ask, do, ask again
step: Three minutes to go.
  line: 1
  tile minutes 3 new
step: Is 3 above 0? Yes, so the block runs.
  line: 2
  tile minutes 3 read
  fork "minutes > 0?" yes
step: It shows the 3 and takes one away. Then Python goes back up.
  line: 4
  tile minutes 2 write
  screen 3
step: 2 is above 0. The block shows it, and takes one away.
  line: 4
  tile minutes 1 write
  screen 2
step: 1 is above 0 too. The same once more.
  line: 4
  tile minutes 0 write
  screen 1
step: Is 0 above 0? No. The loop is over.
  line: 2
  tile minutes 0 read
  fork "minutes > 0?" no
step: Python goes on below the block.
  line: 5
  tile minutes 0
  screen Curtain up
```

```widget predict id=by-twos
title: Down by twos
prompt: What does this print?
code:
  bags = 5
  while bags > 0:
      print(bags)
      bags -= 2
option: 5 ⏎ 3 ⏎ 1 (x)
  why: Yes. After the 1 comes -1, and that is not above 0.
option: 5 ⏎ 3 ⏎ 1 ⏎ -1
  why: Before that round, Python asks. The answer is no.
option: 5 ⏎ 3
  why: 1 is above 0, so it gets a round as well.
```

### Round and round

If the answer never turns into a no, you have an [[endless-loop|endless loop]]. The computer comes to no harm. This page stops such a loop after five seconds. When Python runs on your own computer, hold down the Ctrl key and press C.

```widget spot id=never-ends
title: Pip is still busy
prompt: This program never ends. Which line is to blame?
code:
  bags = 3
  while bags > 0:
      bags += 1
  print('All gone')
answer: 3
why: The bags get more and more, so the answer is always yes.
because: endless
fixed: bags -= 1
output: All gone
```

### The way out

You can also leave a loop from the middle of its block. [[break]] ends it at once, and Python goes on below. Some loops rely on that. The question in `while True:` always gets a yes, so there has to be another way out.

```widget cell id=two-are-left
title: Leave two of them
task: Pip fetches bags until none is left. Make the loop stop as soon as two are left.
code:
  bags = 5
  while True:
      bags -= 1
      if bags == 0:
          break
  print(bags)
key:
  bags = 5
  while True:
      bags -= 1
      if bags == 2:
          break
  print(bags)
expect: 2
coach: if\b[^\n:=!<>]*=[^=<>\n]*: => One = ties a tag. A question needs two.
coach: if\s+bags\s*(==|<=)\s*0\b => This still waits until nothing is left.
coach: if\s+bags\s*((==|<=)\s*1\b|<\s*2\b) => That stops when one is left.
coach: if\s+bags\s*>=?\s*\d => That gets a yes in the first round.
miss: The number in the if line says when to stop.
```

When it works, change the question to `if bags == 9:` and run it again. The bags start at 5 and go down, so they never get there. After five seconds, the page steps in.

Which loop do you take? If you have a list, or know the number of rounds, take `for`. It cannot forget its counter, because it has none. Take `while` if you only know when to stop. Most loops you will see are of the first kind.

You can now repeat something until a question gets a no. In <<qid:py_am_04>>, such a loop fills a list.

```checkpoint
predict: What does this print?
  code:
    hooks = 1
    while hooks < 4:
        print(hooks)
        hooks += 1
  ( ) 1 ⏎ 2 ⏎ 3 ⏎ 4 | When hooks is 4, the question gets a no.
  ( ) 1 ⏎ 2 | 3 is below 4, so there is one more round.
  (x) 1 ⏎ 2 ⏎ 3 | Yes. A 4 is not below 4, so the loop is over.
choose: Where does the counter have to change?
  ( ) Above the loop | That happens once, before the first question.
  (x) Inside the block | Yes, so that the next question is a new one.
  ( ) Below the loop | An endless loop never gets there.
choose: You have a list, and want to print each thing in it. Which loop fits better?
  (x) for | Yes. It knows by itself when the list ends.
  ( ) while | It can be done, but then you keep the counter yourself.
  ( ) Neither | Both can do it. One of them does more of the work.
```

## Two tags, one suitcase {#ama.sharing}

Pip is new, and Pip is careful. A suitcase comes in, and Pip ties a tag to it. Ten minutes later Pip ties on a second tag, to be safe. The register now says two suitcases. There is still only one.

Python can do the same to a list.

```python body id=second-tag
shelf = ['hat', 'coat']
spare = shelf
spare.append('scarf')
print(shelf)
```

```output
['hat', 'coat', 'scarf']
```

Nobody touched `shelf`, and yet a scarf is on it. The second line made no new list. It tied a second name to the list that was there. A second name for the same thing is called an [[alias]].

```widget scene id=one-suitcase follows=second-tag
title: One list, two tags
step: One list, and one tag on it.
  line: 1
  row "the list" 'hat' 'coat'
  label shelf -> "the list" new
step: The second line makes no list. It ties another tag to the same one.
  line: 2
  row "the list" 'hat' 'coat'
  label shelf -> "the list"
  label spare -> "the list" new
step: A scarf goes in. Python finds the list by the tag spare.
  line: 3
  row "the list" 'hat' 'coat' 'scarf'!new
  label shelf -> "the list"
  label spare -> "the list" read
step: Now look by the other tag. It is the same list, so the scarf is there too.
  line: 4
  row "the list" 'hat' 'coat' 'scarf'
  label shelf -> "the list" read
  label spare -> "the list"
  screen ['hat', 'coat', 'scarf']
```

If you pictured two boxes, this comes as a shock. With two tags it is what you would expect. So keep the tags.

### Why numbers never did this

You could always give a number two names, and nothing odd happened. Try it.

```widget predict id=two-numbers
title: The same with a number
prompt: What does this print?
code:
  bags = 3
  more = bags
  more += 1
  print(bags, more)
option: 4 4
  why: That is how a list behaves. Can a 3 turn into a 4?
option: 3 3
  why: The third line did something. It gave `more` a new number.
option: 3 4 (x)
  why: Yes. The tag `more` moves on to a 4. The tag `bags` stays where it was.
```

A number never changes. When you add 1, you get another number, and the tag moves over to it. Texts are like that too. A list is different, because it can change while its tags stay on. Even `spare += ['fan']` changes the one list that is there. The word for that is [[mutable]]. Dicts are mutable as well.

### A second suitcase

Sometimes you do want two lists. Then ask for one: `list(...)` makes a new list with the same things in it. That is a [[list-copy|copy of a list]].

```python body id=real-copy
shelf = ['hat', 'coat']
spare = list(shelf)
spare.append('scarf')
print(shelf)
print(spare)
```

```output
['hat', 'coat']
['hat', 'coat', 'scarf']
```

The copy goes one layer deep. If a list lies inside your list, the old list and the new one both lead to it.

```widget cell id=backup
title: A backup that is no backup
task: Pip wants to remember the shelf as it was this morning. Change line 2, so that the program prints ['hat'].
code:
  shelf = ['hat']
  morning = shelf
  shelf.append('coat')
  print(morning)
key:
  shelf = ['hat']
  morning = list(shelf)
  shelf.append('coat')
  print(morning)
expect: ['hat']
coach: morning\s*=\s*shelf\s*(\n|$) => That ties a second tag to the one list.
coach: morning\s*=\s*\[\s*shelf\s*\] => That is a new list, with the old one lying inside it.
coach: list\s*\[ => Round brackets go around shelf.
coach: list\s*\(\s*['"]\s*shelf => In quote marks, shelf is a text of five letters.
miss: Line 2 should make a second list with the same things in it.
hint: Look at the program above this one.
```

### One thing, or two that look alike?

Two black umbrellas can look the same and still be two umbrellas. Python has a question for each case. `==` asks whether two things are equal. For lists, that means the same values in the same order. `is` asks whether two names lead to one and the same thing. That is called [[identity]].

```python body id=look-alikes
mine = ['umbrella']
yours = ['umbrella']
print(mine == yours)
print(mine is yours)
```

```output
True
False
```

You will nearly always want `==`. The usual place for `is` is the question `owner is None`, because there is only one `None`.

You can now say when a change shows up under another name, and make a real copy when it should not.

```checkpoint
predict: What does this print?
  code:
    found = ['boot', 'glove']
    todo = found
    todo.append('trombone')
    print(len(found))
  answer: 3
  wrong: 2 => `todo` is a second tag, and not a second list.
  why: There is one list with two names. The trombone is in it, whichever name you use.
choose: Which line makes a second list?
  ( ) `spare = shelf` | That ties a second tag to the first list.
  (x) `spare = list(shelf)` | Yes. The new list has the same things in it.
  ( ) `spare is shelf` | That is a question. It makes nothing.
choose: What does `a is b` ask?
  ( ) Are they equal? | That is the question of the two equals signs.
  (x) Do both names lead to the same thing? | Yes. Two tags, one suitcase.
  ( ) Is one of them missing? | It says nothing about that.
```

## A job with a name {#ama.functions}

You have passed things through the hatch and got answers back, in <<sec:python:intro.calls|Tools that answer>>. Now walk round to the other side. Today you work in the sewing room.

The play lasts two hours, and next week's lasts three. Everybody wants to know that in minutes. So write the sum once, and give it a name.

```python body id=in-minutes
def to_minutes(hours):
    return hours * 60

print(to_minutes(2))
```

```output
120
```

A [[function]] is a tool that you make yourself. `def`, short for define, starts it. The name in the brackets is its [[parameter]]. That is a tag with nothing on it yet. When somebody calls the function, the value from the call gets that tag. Then the block runs. `return` hands the answer back to the line that asked, and with that the job is done. That is why a line below the `return`, in the same block, never gets its turn.

Why go to the trouble? Because you write the sum in one place. If it changes, you mend it there, and every call gets the new one. And whoever reads `to_minutes(2)` knows what is meant, without doing the sum.

```widget anatomy id=def-lines
code:
  def to_minutes(hours):
      return hours * 60
piece: def | the word | A new function starts.
piece: to_minutes | the name | You call it by this.
piece: (hours) | the parameter | A tag for the value that comes in.
piece: : | the colon | Below stands the block.
piece: return | the way back | Hands over the answer.
piece: hours * 60 | the answer | Worked out first.
```

```widget scene id=call follows=in-minutes
title: Through the hatch and back
step: Python makes the function. The sum inside waits.
  line: 1
  tile to_minutes "ready" new
step: A call. Python has to know its answer before it can print.
  line: 4
  expr print({to_minutes(2)})
step: The 2 goes in, and gets the tag hours.
  line: 1
  frame to_minutes hours=2 new
step: The block runs, and works out 120. return hands it back.
  line: 2
  expr return {hours * 60}
  frame to_minutes hours=2
step: The answer stands where the call stood.
  line: 4
  expr print({120})
  screen 120
```

### Making is not calling

```widget predict id=nobody-rings
title: A bell that nobody rings
prompt: What does this print?
code:
  def ring():
      print('Ding')

  print('Good evening')
option: Good evening (x)
  why: Yes. Without a call, the block does not run.
option: Ding ⏎ Good evening
  why: Somebody made the bell. Who rings it?
option: Nothing at all
  why: The last line belongs to no function, so it runs.
```

`def` makes the tool, and that is all. The block runs when somebody calls, and again at each further call. As with every name, the `def` comes first, and the call later.

A function that needs nothing has empty brackets, like `ring`. One that needs two values has two names, with a comma between them:

```python body id=change-back
def change(paid, fee):
    return paid - fee

print(change(20, 11))
```

```output
9
```

The first value of the call goes to the first name, and the second to the second. Python has no idea what the words mean. Swap the two in the call, and it says -9 with a straight face.

### Return is not print

`print` shows a value to people. `return` hands it to the program. If the two swap places, the screen may look fine, and the program goes away with empty hands.

```widget spot id=empty-hands
title: The fee gets lost
prompt: The last line should show 6. It shows None. Which line is to blame?
code:
  def fee_for(days):
      print(days * 2)
  owed = fee_for(3)
  print(owed)
answer: 2
why: It shows the 6 and hands back nothing. So owed is tied to None.
because: wrong result
fixed: return days * 2
output: 6
```

A function without a `return` hands back [[missing-return|None]]. That is a value like any other, and it travels on. Often it turns up much later, in a place that has done nothing wrong. So if a None surprises you, look for a function that has kept its answer to itself.

```widget cell id=the-fee-again
title: The fee, once and for all
task: Two coins for each of the days, and five for the form. Let fee return that.
code:
  def fee(days):
      return 0

  print(fee(3))
  print(fee(10))
key:
  def fee(days):
      return days * 2 + 5

  print(fee(3))
  print(fee(10))
expect:
  11
  25
coach: return[ \t]*(\n|$) => Nothing stands behind return. Your sum goes there.
coach: (\n[ \t]+|return[ \t]+)print\s*\( => print shows it to people. return hands it back.
coach: return\s+['"] => In quote marks, your sum is only a text.
coach: return\s+0\b => The 0 is still there. Your sum goes in its place.
coach: return\s+11\b => That is right for 3 days, and for no others.
coach: return\s+(days\s*\*\s*2|2\s*\*\s*days)\s*(\n|$) => The days are right. The form is missing.
coach: \*\s*\([^)\n]*\+|\+[^(\n]*\)\s*\* => Take the brackets away. The 5 is added once.
miss: Behind return: the days times 2, plus 5.
```

You can now give a job a name, hand it a value, and get an answer back. That is <<qid:py_am_02>>.

```checkpoint
choose: When do the lines inside a function run?
  (x) When the function is called | Yes, and again at every call.
  ( ) When Python comes to the `def` | That line only makes the function.
  ( ) At the end of the program | Only if it is called there.
predict: What does this print?
  code:
    def boots(guests):
        return guests * 2

    print(boots(4) + 1)
  answer: 9
  wrong: 8 => The call gives 8. Then the line goes on.
  why: The answer 8 stands where the call stood. Then 1 is added.
choose: A function has no `return`. What does a call hand back?
  ( ) 0 | Nobody said anything about a number.
  ( ) What it printed last | The program cannot read the screen.
  (x) None | Yes. Nothing was handed back, so you get the word for nothing.
```

## What happens inside stays inside {#ama.frames}

Behind the hatch, every job gets a basket of its own. The tags that a function ties lie in that basket, its parameters too. When the function is done, the basket is emptied. The next job gets a fresh one.

Such names are called [[local-name|local names]]. They live in one call, and nowhere else.

```widget predict id=inside-outside
title: Two tags with the same word on them
prompt: What does this print?
code:
  def pack(bags):
      bags += 1
      return bags

  bags = 4
  pack(bags)
  print(bags)
option: 4 (x)
  why: Yes. The 5 came back from the call, and nobody kept it.
option: 5
  why: That was the bags in the basket. Yours never moved.
option: 9
  why: The two are never added up.
```

There are two tags called `bags`. One lies in the basket of `pack`, and one is yours. If you want the 5, keep the answer: `bags = pack(bags)`. This is good news. You can call a function without knowing which names it uses inside, and nothing of yours gets lost.

### One basket on another

A function may call another function. Then the first job waits, and a second basket is put on top of its own. That pile is the [[call-stack|call stack]].

```python body id=bill-and-form
def with_form(coins):
    return coins + 5

def bill(days):
    coins = days * 2
    return with_form(coins)

print(bill(3))
```

```output
11
```

```widget scene id=frames follows=bill-and-form
title: The upper basket goes first
step: The call bill(3) gets a basket, with one tag in it.
  line: 4
  frame bill days=3 new
step: The next line ties a second tag.
  line: 5
  frame bill days=3 coins=6 write
step: A second basket goes on top. Its coins is a tag of its own.
  line: 1
  frame bill days=3 coins=6 wait
  frame with_form coins=6 new
step: with_form hands back 11, and its basket is emptied. Now bill goes on.
  line: 6
  frame bill days=3 coins=6
step: bill hands the 11 on. All the baskets are empty again.
  line: 8
  screen 11
```

If a program stops deep inside, the traceback shows you this pile, call by call. The last one is where it stopped.

Can a function see out? Yes. It can read a name of the program around it, as long as it ties none of that name itself. But it is better to hand a value in through the brackets. Then the `def` line tells you what the function needs.

### Your list comes in as it is

```widget predict id=a-broom
title: One thing more
prompt: What does this print?
code:
  def tidy(things):
      things.append('broom')

  shelf = ['hat']
  tidy(shelf)
  print(shelf)
option: ['hat']
  why: That would be so if tidy had got a copy.
option: None
  why: tidy hands back None, but the last line asks for shelf.
option: ['hat', 'broom'] (x)
  why: Yes. There is only one list, and tidy put a broom on it.
```

Did the inside not stay inside? The tag `things` did. But it hung on your own list. A call makes no copy. It [[passing-objects|ties one more tag]] to the thing that you hand over. So the function can change your list, as in <<sec:python:ama.sharing|Two tags, one suitcase>>. If you do not want that, hand over a copy: `tidy(list(shelf))`.

```widget spot id=empty-basket
title: The basket is empty
prompt: Which line makes Python stop?
code:
  def weigh(kilos):
      heavy = kilos > 20
      return heavy
  weigh(25)
  print(heavy)
answer: 5
why: The tag heavy lay in the basket of weigh. After the call, it is gone.
fixed: print(weigh(25))
```

You can now say which names a function can see, and when it changes something of yours. In <<qid:py_am_02>>, there are two parameters in the basket.

```checkpoint
predict: What does this print?
  code:
    def next_hook(hook):
        hook = hook + 1

    hook = 7
    next_hook(hook)
    print(hook)
  answer: 7
  wrong: 8 => That was the name in the basket.
  why: The function moved its own tag. Yours stayed on the 7.
choose: A function appends to its parameter, and the list of the caller gets longer. Why?
  ( ) The function hands the list back | It need not. The list has changed already.
  (x) Both names lead to the same list | Yes. A call ties a tag. It makes no copy.
  ( ) Lists have no local names | The parameter is a local name. The list is not.
spot: Which line stops with a `NameError`?
  code:
    def pay(days):
        owed = days * 2
        return owed
    pay(2)
    print(owed)
  answer: 5
  why: `owed` was a local name of `pay`.
  why 4: This one is fine. The 4 comes back, and nobody looks at it.
  fixed: print(pay(2))
```

## The claim ticket {#ama.tuples}

Hand in a coat, and you get a ticket with the colour and the place on it. A ticket is no shelf. Nobody adds to it, and nobody rubs anything out.

```python body id=green-twelve
ticket = ('green', 12)
colour, place = ticket
print(colour)
print(place)
```

```output
green
12
```

The first line makes a [[tuple]]: a few values that stay together. You can read a place, as with a list, so `ticket[0]` is `'green'`. But you cannot put something else there, and a tuple has no `append`. (If a list stands in one, that list can still grow.)

The second line takes it apart. That is called [[unpacking]]. Each name on the left gets one value, in order.

```widget anatomy id=take-apart
given: ticket = ('green', 12)
code: colour, place = ticket
piece: colour | the first name | Gets the first value.
piece: , | the comma | More than one name follows.
piece: place | the second name | Gets the second value.
piece: = | the equals sign | The right side first, as always.
piece: ticket | the tuple | It stays whole. You can use it again.
```

With plain names like these, there have to be as many as there are values, or Python stops.

```widget spot id=one-too-many
title: It does not add up
prompt: Which line makes Python stop?
code:
  ticket = ('red', 4, 'Olive')
  print(ticket[2])
  colour, place = ticket
  print(colour)
answer: 3
why: Three values, and two names. Python says "too many values to unpack".
fixed: colour, place, who = ticket
```

### The comma does it

What makes a tuple is the comma. The round brackets hold it together, and you need them where another comma would get in the way: `shelf.append(('hat', 3))`. So `(5)` is the number 5, and `5,` is a tuple with one value. A stray comma at the end of a line can keep you busy for a whole evening.

The comma also gives you a neat trick. Python packs the right side first, and takes it apart on the left.

```widget predict id=swap-them
title: Changing places
prompt: What does this print?
code:
  left, right = 'hat', 'coat'
  left, right = right, left
  print(left)
option: hat
  why: It was, until line 2.
option: ('coat', 'hat')
  why: Two names, so the pair is taken apart.
option: coat (x)
  why: Yes. They have changed places in one line.
```

A function can hand back two answers in the same way: `return hours, rest`.

When do you take which? A list is for any number of things of one sort, like the shelf. A tuple is for a few values that each have their own job, like the ticket.

```widget cell id=mauds-ticket
title: Maud's ticket
task: Unpack the ticket into owner and thing, in one line. Then print owner, and below it thing.
code: ticket = ('Maud', 'cape')
key:
  ticket = ('Maud', 'cape')
  owner, thing = ticket
  print(owner)
  print(thing)
expect:
  Maud
  cape
coach: thing\s*,\s*owner\s*\)?\s*= => The first name gets the first value, and that is Maud.
coach: ticket\s*=\s*[(]?\s*owner => The other way round: the names go on the left.
coach: print\s*\(\s*['"]\s*(owner|thing) => In quote marks, a name is only a word.
coach: owner\s*,\s*thing\s*\)?\s*=\s*ticket\s*$ => It is unpacked. Now print both names.
coach: print\s*\(\s*(owner\s*,\s*thing|ticket)\s*\) => Print each part on a line of its own.
coach: print\s*\(\s*thing[\s\S]*print\s*\(\s*owner => Print the owner first.
miss: Line 2 has two names on the left. Then come two prints.
```

You can now keep values together for good, and take them apart in one line. Try <<qid:py_am_03>>.

```checkpoint
predict: What does this print?
  code:
    row, seat = ('C', 14)
    print(seat)
  answer: 14
  wrong: C => That is what the first name gets.
  why: The second name gets the second value.
choose: What makes `5,` a tuple?
  ( ) The round brackets | It has none.
  (x) The comma | Yes. Brackets alone change nothing: `(5)` is 5.
  ( ) The number | Any value could stand there.
spot: Which line stops the program?
  code:
    ticket = ('blue', 9)
    print(ticket[1])
    ticket[1] = 10
    print(ticket)
  answer: 3
  why: Reading a place is fine. A tuple takes nothing new into it.
  fixed: ticket = ('blue', 10)
```

## Filling in the blanks {#ama.fstrings}

Mrs Thimble has a drawer full of forms with blanks in them. She fills in the blanks and leaves the rest alone. With glue, a sign like "hat on shelf 3" takes two plus signs and a `str`. With a form, it takes one letter and a few braces:

```python body id=form-with-blanks
thing = 'hat'
place = 3
print(f'{thing} on shelf {place}')
```

```output
hat on shelf 3
```

Put an `f` in front of the first quote mark, and you have an [[f-string]]. Each pair of curly braces is a blank. Python works out what stands in it, and puts the value there. The rest of the text stays as you typed it. The 3 is a number, and you did not have to turn it into a text.

The blanks are filled in once, when Python comes to that line. If you tie `thing` to something else afterwards, the finished text stays as it is. Mrs Thimble's forms are in ink, too. The `f` stands for formatted, by the way.

```widget anatomy id=form-pieces
given:
  thing = 'hat'
  place = 3
code: f'{thing} on shelf {place}'
piece: f | the letter | There are blanks to fill in.
piece: ' | the quote mark | The text starts.
piece: {thing} | a blank | Here goes a value.
piece: on shelf | plain text | Stays as you typed it.
piece: {place} | another blank | A number is fine.
piece: ' | the quote mark | The text ends.
```

```widget predict id=no-f
title: The f is missing
prompt: What does this print?
code:
  thing = 'hat'
  print('{thing} found')
option: hat found
  why: It would, with an f in front of the quote mark.
option: {thing} found (x)
  why: Yes. Without the f, it is a text like any other.
option: An error
  why: A text may have curly braces in it.
```

A blank can hold more than a name. A sum works, `{place + 1}`, and so does a call, `{len(thing)}`. If you need quote marks inside the braces, use the other kind around the text: `f"{card['thing']}"`. And if a curly brace should stand in the text itself, type it twice.

```widget cell id=rain-again
title: It must have rained
task: Print 3 umbrellas for Olive. Let an f-string fill in both names.
code:
  n = 3
  who = 'Olive'
  print('umbrellas for')
key:
  n = 3
  who = 'Olive'
  print(f'{n} umbrellas for {who}')
expect: 3 umbrellas for Olive
coach: ['"]\s*f\s*\{ => The f goes in front of the quote mark, not behind it.
coach: \(\s*['"][^\n]*\{ => The f is missing in front of the quote mark.
coach: \(\s*[fF]['"][^{\n]*$ => A name goes in curly braces: {who}.
miss: An f in front, each name in braces, and the rest letter by letter.
```

You can now build a text out of names, numbers and plain text. In <<qid:py_am_05>>, a function hands one back.

```checkpoint
predict: What does this print?
  code:
    guests = 4
    print(f'{guests * 2} boots')
  answer: 8 boots
  wrong: 4 * 2 boots => Python works out what stands in the braces.
  why: The 8 goes into the blank.
fill: What is missing, so that the value of `hook` is shown?
  code:
    hook = 5
    print([[1]]'Hook {hook}')
  output: Hook 5
  blank: f or F | the letter
  wrong: str => One letter is enough.
  why: The f says that there are blanks to fill in.
choose: What happens to a number in curly braces?
  (x) Python shows it as text | Yes, without any help from you.
  ( ) You need `str` first | With glue, yes. Not here.
  ( ) Nothing, it stays out | Every blank gets filled.
```

## Cutting and tidying text {#ama.strings}

A slip of paper comes up from the stage. Mr Bellows writes the way he talks, all in one breath: `hat;coat;scarf`. For Python that is one text. You want three.

```python body id=one-breath
slip = 'hat;coat;scarf'
things = slip.split(';')
print(things)
print(' and '.join(things))
```

```output
['hat', 'coat', 'scarf']
hat and coat and scarf
```

[[string-split|split]] cuts a text at a sign that you name, and hands you a list. The sign itself is gone, and nobody misses it. The pieces are always texts, also when they look like numbers. With nothing in the brackets, it cuts at the gaps between words, however wide they are.

[[string-join|join]] goes the other way. It reads backwards at first: the glue stands in front of the dot, and the list of pieces goes in the brackets. All the pieces have to be texts. With a number among them, Python stops with a TypeError.

### A piece of the middle

You can also take out a part by its places. Hidden in the word stage is a tag.

```python body id=tag-in-stage
word = 'stage'
print(word[1:4])
```

```output
tag
```

```widget scene id=between-the-letters follows=tag-in-stage
title: From 1, up to 4
step: Every letter has a place, counted from 0. A gap would have one too.
  line: 1
  row word s!new t!new a!new g!new e!new
step: The first number says where to start. Place 1 is the t.
  line: 2
  row word s t!read a g e
step: The second number says where to stop. Place 4 is the e, and it stays out.
  line: 2
  row word s t a g e!read
step: What lies between is copied out. The old word is still whole.
  line: 2
  row word s t!read a!read g!read e
  screen tag
```

This is a [[slice]]. It stops before its second number, like `range`. Leave a number out, and it means the edge: `word[:2]` is `'st'`, and `word[2:]` is `'age'`. Slices work on lists as well.

```widget predict id=american-programme
title: Nine letters, cut short
prompt: What does this print?
code: print('programme'[0:7])
option: program (x)
  why: Yes. Seven letters, from place 0 to place 6.
option: programm
  why: That is one letter too many. Place 7 stays out.
option: rogramm
  why: The first letter has the number 0.
```

### The old text stays

Texts have methods for tidying up. `.upper()` makes capitals, `.lower()` small letters, and `.strip()` takes the gaps off both ends. All these [[string-methods|text methods]] have one thing in common. They hand you a new text and leave the old one as it is, because a text never changes. The word for that is [[immutable]].

Why tidy up at all? People type a gap behind a word, and nobody can see it. But `'hat ' == 'hat'` is False, and then Python cannot find the hat. A `.strip()` helps, and `.lower()` settles the quarrel about capitals. You can do both in one go: `word.strip().lower()`.

```widget spot id=speak-up
title: Mr Bellows cannot be heard
prompt: It should print NO EXIT, and it prints no exit. Which line is to blame?
code:
  sign = 'no exit'
  sign.upper()
  print(sign)
answer: 2
why: The capitals are handed back, and nobody keeps them.
because: wrong result
fixed: sign = sign.upper()
output: NO EXIT
```

```widget cell id=next-slip
title: The next slip
task: Cut the slip at each slash. Join the pieces again with ', ' and print the line.
code: slip = 'wig/cane/cape'
key:
  slip = 'wig/cane/cape'
  things = slip.split('/')
  print(', '.join(things))
expect: wig, cane, cape
coach: split\s*\(\s*\) => Empty brackets cut at gaps. Name the slash.
coach: split\s*\(\s*/ => The slash is a text. It needs quote marks.
coach: split\s*\(\s*['"][;,\\ ]['"] => That sign is not in the slip. It has a /
coach: \.\s*join\s*\(\s*['"]\W => The glue goes in front of the dot.
coach: join\s*\(\s*['"]\w => In quote marks, a name is only a text.
coach: ['"],['"]\s*\.\s*join => A gap goes behind the comma.
coach: join\s*\(\s*slip\s*\) => slip is still one text. Join the pieces.
coach: print\s*\(\s*(things|slip\s*\.\s*split\s*\([^)]*\))\s*\) => That shows the list. Join the pieces first.
miss: Split with '/', join with ', ' and print.
```

You can now cut a text into pieces, take a part of it, and put pieces together. <<qid:py_am_09>> has another sign to cut at.

```checkpoint
predict: What does this print?
  code: print('umbrella'[0:3])
  answer: umb
  wrong: umbr => Place 3 stays out.
  why: Places 0, 1 and 2.
choose: What do you get from `'7,8'.split(',')`?
  ( ) [7, 8] | `split` cuts, and does nothing else. No numbers come out.
  ( ) 78 | It hands you a list.
  (x) ['7', '8'] | Yes. The pieces of a text are texts.
choose: After `sign.upper()` alone on a line, what has happened to `sign`?
  ( ) It is in capitals | The capitals are in another text, and nobody has kept it.
  (x) Nothing | Yes. A text never changes.
  ( ) It is gone | The name still hangs on the old text.
```

## Adding up and sorting {#ama.totals}

Pip has kept a running total all evening. Now Mrs Thimble mentions that there is a tool for that. She had thought Pip was doing it for fun.

```python body id=weigh-the-lot
kilos = [12, 4, 30, 7]
print(sum(kilos))
print(max(kilos))
print(sorted(kilos))
```

```output
53
30
[4, 7, 12, 30]
```

[[sum]] adds up the numbers of a list. [[min-max|min and max]] find the smallest and the largest. These two can do without a list as well. Hand them the values one by one: `max(3, 8)` is 8. [[sorted]] gives you a new list in order, smallest first. None of them changes yours.

What about an empty list? It adds up to 0, which is fair enough. But it has no largest value, so `max` stops with a ValueError. Ask `if kilos:` first, when you are not sure.

```widget predict id=old-order
title: And the old list?
prompt: What does this print?
code:
  kilos = [9, 2, 5]
  in_order = sorted(kilos)
  print(kilos)
option: [2, 5, 9]
  why: That is in_order. The last line asks for kilos.
option: None
  why: `kilos` is still tied to the old list.
option: [9, 2, 5] (x)
  why: Yes. The old list keeps its order.
```

### Largest first

```widget anatomy id=heavy-first
given: kilos = [12, 4]
code: sorted(kilos, reverse=True)
piece: sorted | the tool | Makes a new list.
piece: ( | the opening bracket | A call.
piece: kilos | the list | What to put in order.
piece: , | the comma | One more thing to say.
piece: reverse= | the name of the wish | The tool knows this word.
piece: True | yes | Largest first, please.
piece: ) | the closing bracket | That was all.
```

`reverse=True` turns the [[reverse-sort|order round]]. An argument with its name in front is a [[keyword-argument|keyword argument]]. It is like a tick on a form. The name says which box you mean, so nobody has to guess what a lonely `True` is about. Many tools have a few of these.

### Its near relation

Lists also have a method `.sort()`. It sorts the list itself, in place. And you remember what such methods hand back.

```widget spot id=sorted-away
title: In perfect order, and gone
prompt: This prints None. Which line is to blame?
code:
  kilos = [8, 3, 5]
  in_order = kilos.sort()
  print(in_order)
answer: 2
why: `sort` puts kilos in order and hands back None. `sorted` hands back a list.
because: wrong result
fixed: in_order = sorted(kilos)
output: [3, 5, 8]
```

Texts are sorted letter by letter, and the capitals A to Z come before all small letters. So `'Zebra'` stands in front of `'apple'`, and the text `'10'` in front of `'9'`. If you want numbers in order, turn them into numbers first. A list with both kinds in it stops `sorted` with a TypeError.

One warning: do not give a value the name `sum`, `max` or `list`. Python lets you. But then the name hangs on your value, and the tool can no longer be called by it.

```widget cell id=three-lightest
title: Three for Pip
task: Pip takes the three lightest cases. Print their weights as a list, lightest first.
code: kilos = [12, 4, 30, 7, 9]
key:
  kilos = [12, 4, 30, 7, 9]
  in_order = sorted(kilos)
  print(in_order[:3])
expect: [4, 7, 9]
coach: (=|\()\s*kilos\s*\.\s*sort\b => sort hands back None. Take sorted(kilos).
coach: reverse\s*=\s*True => That puts the heaviest first.
coach: kilos\s*\[\s*0?\s*:\s*3\s*\] => Those are the first three as they came in. Sort first, then cut.
coach: \[\s*0?\s*:\s*[24]\s*\] => Count again: a slice stops before its second number.
coach: \[\s*1\s*:\s*\d\s*\] => That leaves out the lightest one. Places start at 0.
coach: sorted\s*\(\s*kilos\s*\)\s*\)?\s*$ => Those are all five, in order. Cut off the first three, and print them.
miss: Sort first. Then take a slice of the new list.
hint: The first three of a list are [:3].
```

You can now add up, sort, and pick the largest without a loop of your own. <<qid:py_am_06>> adds up, and <<qid:py_am_07>> sorts.

```checkpoint
predict: What does this print?
  code: print(sorted([3, 1, 2]))
  answer: [1, 2, 3]
  accept: [1,2,3]
  wrong: 1, 2, 3 => Nearly. A list is shown with its square brackets.
  wrong: [3, 2, 1] => That needs `reverse=True`.
  why: Smallest first, in a new list.
choose: How do `sorted(x)` and `x.sort()` differ?
  ( ) They do the same | Look at what they hand back.
  (x) The first makes a new list, the second changes x | Yes. And what the second one hands back is None.
  ( ) The second one is for texts | Both take texts and numbers.
choose: Which comes first in `sorted(['apple', 'Zebra'])`?
  ( ) 'apple' | On paper, yes. Python puts capitals first.
  (x) 'Zebra' | Yes. The capital Z decides.
  ( ) Neither, Python stops | Both are texts, so it can compare them.
```

## Two lists, one zipper {#ama.zip}

Two sheets of paper lie on the counter. One says who was here, the other says what they left behind. The first name goes with the first thing, and the second with the second. A zipper closes like that, tooth by tooth.

```python body id=who-left-what
who = ['Hugo', 'Maud']
what = ['fan', 'boot']
for name, thing in zip(who, what):
    print(f'{name}: {thing}')
```

```output
Hugo: fan
Maud: boot
```

[[zip]] takes one value from each list and makes a tuple of them. Then it does the same with the next two. The `for` line takes each pair apart, so you get two names in every round. You could do this with places and a `range`. But then you would have to count, and you know by now what happens when people count. It also works with three lists. Then every round brings you three values.

If one list is longer, `zip` stops with the shorter one. It does not say a word about what is left over, and that can hide a mistake. If you would rather hear about it, write `strict=True` behind the lists (from Python 3.10 on).

```widget scene id=zipper
title: Tooth by tooth
step: Two lists. The lower one has a thing too many.
  row who 'Hugo' 'Maud'
  row what 'fan' 'boot' 'cup'
step: The first two go together.
  row who 'Hugo'!read 'Maud'
  row what 'fan'!read 'boot' 'cup'
  tile "pair 1" "('Hugo', 'fan')" new
step: Then the next two.
  row who 'Hugo' 'Maud'!read
  row what 'fan' 'boot'!read 'cup'
  tile "pair 2" "('Maud', 'boot')" new
step: There is no third name. So zip stops.
  row who 'Hugo' 'Maud'
  row what 'fan' 'boot' 'cup'!wait
```

```widget predict id=three-and-two
title: Three and two
prompt: `list` collects the pairs. How many are there?
code:
  hooks = [1, 2, 3]
  coats = ['red', 'blue']
  both = list(zip(hooks, coats))
  print(len(both))
option: 2 (x)
  why: Yes. The third hook has no coat, so it is left out.
option: 3
  why: The third hook finds no partner.
option: 5
  why: The values are paired up, not put in one row.
```

### Only once

`zip` gives you no list. It gives you something that waits at the counter with the pairs. It hands them out one by one, and then it is empty. Tools like that are called [[lazy-iterator|lazy]]. They do nothing until somebody asks. That saves work, and it saves room when there are a million pairs. The price is that you can walk through them once, and not again. A list lets you come back as often as you like.

If you want to keep the pairs, collect them with [[list-call|list(...)]], as in the program with three hooks and two coats.

```widget predict id=second-helping
title: A second helping
prompt: What does this print?
code:
  both = zip([1, 2], ['a', 'b'])
  print(len(list(both)))
  print(len(list(both)))
option: 2 ⏎ 2
  why: The first list took all there was.
option: 0 ⏎ 0
  why: The first one comes in time.
option: 2 ⏎ 0 (x)
  why: Yes. The second list finds nothing left.
```

```widget cell id=whose-is-whose
title: Whose is whose?
task: Print a line for each pair, with the thing first: hat for Olive, then cane for Ravi. Use zip.
code:
  owners = ['Olive', 'Ravi']
  things = ['hat', 'cane']
key:
  owners = ['Olive', 'Ravi']
  things = ['hat', 'cane']
  for o, t in zip(owners, things):
      print(f'{t} for {o}')
expect:
  hat for Olive
  cane for Ravi
coach: (^|\n)\s*for\b[^\n:]*(\n|$) => The for line ends with a colon.
coach: (^|\n)for\b[^\n]*:\s*\nprint => The print line belongs to the loop. Move it four spaces in.
coach: \bin\s+owners\s*,\s*things => Put zip( ) around the two lists.
coach: \bfor\s+\w+\s+in\s+zip => Each round brings a pair. Give it two names.
coach: print\s*\(\s*['"][^\n]*\{ => The f is missing.
miss: Two names in the for line, zip with both lists, then the thing, for, the owner.
```

You can now walk through two lists side by side. In <<qid:py_am_10>>, you keep the pairs.

```checkpoint
predict: What does this print?
  code:
    a = [1, 2, 3, 4]
    b = ['x', 'y']
    print(len(list(zip(a, b))))
  answer: 2
  wrong: 4 => The shorter list decides.
  why: After two pairs, the second list is at its end.
choose: What does `list(...)` do around a `zip`?
  (x) It collects the pairs | Yes, and then you can keep them.
  ( ) It makes both lists equally long | They stay as they are.
  ( ) It sorts the pairs | They keep the order of the lists.
choose: You put `list(...)` around the same `zip` a second time. What do you get?
  (x) An empty list | Yes. It hands them out once.
  ( ) The same pairs | They are gone.
  ( ) An error | Python does not complain.
```

## Recap {#ama.recap}

One chapter ago, you typed every line yourself. Now three lines do the work of three hundred.

- `for thing in shelf:` does its block once for each value: <<sec:python:ama.for>>.
- `append` changes the list and hands back `None`: <<sec:python:ama.methods>>.
- A `while` loop needs something that changes: <<sec:python:ama.while>>.
- `spare = shelf` ties a second tag, `list(shelf)` makes a second list: <<sec:python:ama.sharing>>.
- `return` hands the answer back: <<sec:python:ama.functions>>.
- Names inside a function are gone after the call: <<sec:python:ama.frames>>.
- The comma makes a tuple: <<sec:python:ama.tuples>>.
- `f'{thing}'` fills in the blank: <<sec:python:ama.fstrings>>.

`split` cuts, `join` glues, and a text never changes: <<sec:python:ama.strings>>. `sorted` makes a new list, `.sort()` changes yours: <<sec:python:ama.totals>>. `zip` stops with the shorter list: <<sec:python:ama.zip>>.

The Amateur tier starts with <<qid:py_am_01>>.
