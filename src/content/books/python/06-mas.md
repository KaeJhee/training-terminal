## A suitcase in a suitcase {#mas.recursion}

Mr Bellows hands in a suitcase before his holiday. How heavy is what is in it? Pip opens it. There is a coat of 2 kilos in it, and another suitcase. Pip opens that one. "This may take a while," says Mr Bellows.

As a list, it looks like this: `[2, [1, 3]]`. A loop meets a number first, and then a list. For the list it would need a second loop, and for a suitcase in that one a third. Nobody knows how many.

But Pip already knows how to weigh a suitcase. The small one is weighed in the same way as the big one:

```python item id=weigh
def weigh(case):
    kg = 0
    for x in case:
        if isinstance(x, list):
            kg += weigh(x)
        else:
            kg += x
    return kg
```

```python body id=two-cases uses=weigh
print(weigh([2, [1, 3]]))
```

```output
6
```

`isinstance(x, list)` asks whether `x` is a list. If so, `weigh` calls `weigh`. A function that calls itself is called [[recursion|recursive]].

That sounds like a snake with its own tail in its mouth. It is not, because each call gets a basket of its own. The big suitcase waits with its `kg`, while the small one counts in another `kg`.

You will meet this shape again. A folder on your computer holds files, and more folders. A message on the internet has replies, and those have replies.

```widget scene id=unpack follows=two-cases
title: Two calls, two baskets
step: The big suitcase is opened. First comes a 2.
  expr weigh([{2}, [1, 3]])
  frame "big weigh" kg=2 new
step: Next comes a list. The big one waits, and a new call begins.
  expr weigh([2, {[1, 3]}])
  frame "big weigh" kg=2 wait
  frame "small weigh" kg=0 new
step: In the small one there are only numbers.
  expr weigh({[1, 3]})
  frame "big weigh" kg=2 wait
  frame "small weigh" kg=4 write
step: The small call hands back its 4, and is over.
  expr kg += {4}
  frame "big weigh" kg=2 read
  frame "small weigh" gone
step: The big one adds it, and goes on where it stopped.
  expr kg += {4}
  frame "big weigh" kg=6 write
step: Nothing is left in it. 6 goes to print.
  expr print({6})
  screen 6
```

### When does it stop?

A suitcase with only things in it needs no further call. That is the [[base-case|base case]]: the one with an answer straight away. Each call must come nearer to it. Here each call gets a smaller suitcase, so one day the last one is open.

Python does not wait for ever. If too many calls are waiting for each other, it stops with a `RecursionError`.

How do you read such a function? Do not follow it all the way down. You will only get lost among the coats. Ask two things. Does it get the small case right? And if the call inside is right, is the whole then right, too? Two times yes is enough, as long as each call has less to do.

```widget spot id=stairs-without-end
title: Stairs without end
prompt: This should add up 3, 2 and 1. Which line forgets to stop?
code:
  def add_up(n):
      return n + add_up(n - 1)
  print(add_up(3))
answer: 2
why: After 1 come 0 and -1, and no end. Python says: maximum recursion depth exceeded.
fixed: return 0 if n == 0 else n + add_up(n - 1)
```

```widget predict id=hats-in-hats
title: Hats in boxes
prompt: What does this print?
code:
  def hats(box):
      n = 0
      for x in box:
          if x == 'hat':
              n += 1
          else:
              n += hats(x)
      return n
  print(hats(['hat', [], ['hat']]))
option: 1
  why: That is the outer box alone.
option: 2 (x)
  why: Yes. One in the outer box, and one in the last.
option: 3
  why: The outer box holds three things. One is a hat.
```

```widget cell id=how-many-things
title: How many things?
task: Now count the things, however deep they lie. A list itself does not count. Finish things.
code:
  def things(case):
      n = 0
      for x in case:
          n += 1
      return n

  trunk = ['fan', ['cap',
           ['hat', 'bag', 'boot']]]
  print(things(trunk))
key:
  def things(case):
      n = 0
      for x in case:
          if isinstance(x, list):
              n += things(x)
          else:
              n += 1
      return n

  trunk = ['fan', ['cap',
           ['hat', 'bag', 'boot']]]
  print(things(trunk))
expect: 5
coach: ^(?![\s\S]*(isinstance|type\s*\()) => Ask with isinstance whether x is a list.
coach: isinstance\s*\(\s*list => First x, then list.
coach: isinstance\s*\(\s*x\s*,\s*['"] => list is a tool here, without quote marks.
coach: isinstance\s*\(\s*case => Ask about x, not about the whole case.
coach: \n[ \t]+[^\n]*things\s*\(\s*case\s*\) => That opens the same case for ever. Hand over x.
coach: \bn\s*=\s*things\s*\( => That forgets what was counted so far. Use +=.
coach: \n\s+things\s*\(\s*x\s*\) => The answer gets lost. Add it to n.
coach: n\s*\+=\s*len\s*\( => len does not look into the lists inside.
miss: If x is a list, add things(x). If not, add 1.
hint: It has the shape of weigh.
```

You can now let a function open suitcases inside suitcases. <<qid:py_mas_02>> is about calls that wait for each other.

```checkpoint
choose: What is the base case?
  (x) The case that needs no further call | Yes. There the waiting ends.
  ( ) The first call | That one waits the longest.
  ( ) The largest suitcase | That one needs the most calls.
predict: What does this print?
  code:
    def weigh(case):
        kg = 0
        for x in case:
            if isinstance(x, list):
                kg += weigh(x)
            else:
                kg += x
        return kg
    print(weigh([1, [2], [2]]))
  answer: 5
  wrong: 1 => The lists inside are opened too.
  why: 1, and 2 from each inner list.
spot: Which line makes the call that never ends?
  code:
    def empty(case):
        if case == []:
            return 'empty'
        return empty(case)
    print(empty(['hat']))
  answer: 4
  why: It hands over the same case, and never gets to `[]`.
```

## Never work it out twice {#mas.memo}

"What do three days cost?" Mrs Thimble works it out, and says 11. The next guest has three days, too. Does she work it out again? She does not. She writes each answer in a notebook, and looks there first.

```python item id=fee-notes
notes = {}

def fee(days):
    if days in notes:
        return notes[days]
    print('working')
    notes[days] = 2 * days + 5
    return notes[days]
```

```python body id=ask-twice uses=fee-notes
print(f'Hugo: {fee(3)}')
print(f'Ravi: {fee(3)}')
```

```output
working
Hugo: 11
Ravi: 11
```

The second time, nobody works. To keep answers like this is called [[memoisation]], from "memo", a note. There is no r in it, though many people put one in. (Do not worry. They mean the same.) A dict is good for this: the question is the key, and the answer is its value.

```widget scene id=notebook follows=ask-twice
title: First the notebook, then the head
step: The notebook is open, and empty.
  tile notes "{}" new
step: Hugo has 3 days. The 3 is not there, so there is work to do.
  line: 1
  tile notes "{}" read
  frame fee days=3 new
  screen working
step: The answer goes into the notebook, and then back to print.
  line: 1
  tile notes "{3: 11}" write
  frame fee days=3
  screen Hugo: 11
step: Ravi has 3 days, too. This time the 3 is there.
  line: 2
  tile notes "{3: 11}" read
  frame fee days=3 new
step: So the answer comes straight from the notebook.
  line: 2
  tile notes "{3: 11}"
  screen Ravi: 11
```

### Where the notebook lies

`notes` is made at the left edge, outside every function. That is [[module-level|module level]], and what is made there usually stays until the program ends. The names inside a function are gone when the call is over. A notebook that is thrown away each evening is no help.

Inside `fee`, nobody ties the tag `notes` anew. The function only looks into the dict, and writes on a page of it. So it uses the one outside.

```widget spot id=new-notebook
title: A fresh notebook
prompt: This prints working twice. Which line is to blame?
code:
  notes = {}
  def fee(days):
      book = {}
      if days in book:
          return book[days]
      print('working')
      book[days] = 2 * days + 5
      return book[days]
  print(fee(3))
  print(fee(3))
answer: 3
because: wrong result
why: Each call opens an empty notebook, and nobody looks at the one outside.
fixed: book = notes
output:
  working
  11
  11
```

The notebook has one condition. The same question must always have the same answer. For the fee of three days, that holds. For "What time is it?" it does not.

```widget predict id=how-often-working
title: Four questions
prompt: Here `worked` counts how often there was work to do. What does this print?
code:
  notes, worked = {}, []
  def fee(days):
      if days not in notes:
          worked.append(days)
          notes[days] = 2 * days + 5
      return notes[days]
  for days in [2, 5, 2, 2]:
      fee(days)
  print(len(worked))
answer: 2
wrong: 4 => The last two questions are old ones.
wrong: 1 => 2 and 5 are different questions.
why: Only the first 2 and the 5 are new.
```

### Where it pays

For a small sum, all this is more trouble than it is worth. It pays where the same question comes back thousands of times. Recursion is good at that.

The stairs to the balcony have 30 steps, and Pip takes 1 or 3 at a time. In how many ways can Pip go up? The last move was a 1 or a 3. So it is the ways to 29, plus the ways to 27. Both of them ask for the ways to 26, and neither knows of the other. Without a notebook, that makes 116,849 calls for one staircase. With one, each step is worked out once.

```widget cell id=to-the-balcony
title: To the balcony
task: This is right, but ways is called 116,849 times. Let it look in known first, and keep its answers there. The last two lines check that.
code:
  known = {}
  asked = []
  def ways(n):
      asked.append(n)
      if n < 3:
          return 1
      return ways(n-1) + ways(n-3)

  print(ways(30))
  print(len(known) > 20)
  print(len(asked) < 100)
key:
  known = {}
  asked = []
  def ways(n):
      asked.append(n)
      if n < 3:
          return 1
      if n not in known:
          known[n] = (ways(n-1)
                      + ways(n-3))
      return known[n]

  print(ways(30))
  print(len(known) > 20)
  print(len(asked) < 100)
expect:
  58425
  True
  True
coach: @ => This time, write in known yourself.
coach: \n[ \t]+known\s*=\s*(\{\s*\}|dict\s*\() => That makes a new notebook in each call.
coach: known\s*\.\s*append => known is a dict: known[n] = ...
coach: known\s*\[\s*n\s*\]\s*== => One = to write it down.
coach: ^(?![\s\S]*known\s*\[) => Nobody has written in known yet.
coach: ^(?![\s\S]*\bin\s+known|[\s\S]*known\.get) => First ask whether n is in known.
coach: return\s+known\s*(\n|$) => That hands back the whole notebook. Which page?
coach: if\s+n\s+in\s+known\s*:\s*\n\s*known => The other way round: if n is not in known.
miss: If n is not in known, work it out and keep it. Then return known[n].
hint: Look, work, keep. That is what fee does.
```

You can now give a function a memory: look, work, keep. <<qid:py_mas_06>> wants one, and so does <<qid:py_mas_10>>.

```checkpoint
choose: Where must the notebook be made?
  ( ) At the top of the function | Then each call starts with an empty one.
  ( ) At the end of the function | No call gets past the last `return`.
  (x) Outside the function | Yes. There it outlives the call.
predict: What does this print?
  code:
    notes = {'hat': 1}
    def kilos(thing):
        if thing in notes:
            return notes[thing]
        notes[thing] = 5
        return notes[thing]
    print(kilos('hat'))
  answer: 1
  wrong: 5 => First it looks in the notebook.
  why: The hat is in the notebook already.
choose: What does the second call with the same value skip?
  (x) The work | Yes. It only looks the answer up.
  ( ) The function | The call takes place, but it is short.
  ( ) The answer | You still get one.
```

## One at a time, please {#mas.generators}

A function with `return` is like somebody who does the whole job, and then brings everything at once. Sometimes that is too much. If you need the first three numbers of a million, why wait for the rest? There are functions that hand out one thing, and then wait until somebody asks for the next. They say `yield` where others say `return`. Mrs Thimble has one for the morning:

```python item id=morning
def morning():
    print('unlock')
    yield 'broom'
    print('sweep')
    yield 'tickets'
```

```python body id=ask-for-next uses=morning
job = morning()
print('ready')
print(next(job))
print(next(job))
```

```output
ready
unlock
broom
sweep
tickets
```

Look at the first two lines of the output. The call came before `ready`, and yet it did not unlock anything. A call of such a function runs none of its lines. It gives you a [[generator]], and that one waits.

[[next-value|next]] asks it for one value. Then it runs as far as the next `yield`, hands out what stands there, and stops on the spot. It forgets nothing. When it is asked again, it goes on from there.

```widget scene id=hand-out follows=ask-for-next
title: Asked, and not before
step: The call makes a generator. None of its lines has run.
  line: 1
  tile job "waits at the start" new
step: The program goes on without it.
  line: 2
  tile job "waits at the start"
  screen ready
step: next asks. Now it runs as far as the first yield.
  line: 3
  tile job "running"
  screen unlock
step: It hands out the broom, and stops there.
  line: 3
  tile job "waits at yield 'broom'"
  screen broom
step: Asked again, it goes on from there.
  line: 4
  tile job "running"
  screen sweep
step: It hands out the tickets, and waits once more.
  line: 4
  tile job "waits at yield 'tickets'"
  screen tickets
```

You will seldom write `next` yourself. A `for` loop does the asking, and it notices when nothing is left. (Your own `next` would stop with a `StopIteration` then.)

```widget predict id=made-or-first
title: Who speaks first?
prompt: What does this print?
code:
  def hats():
      print('first')
      yield 'cap'
  row = hats()
  print('made')
  for hat in row:
      print(hat)
option: made ⏎ first ⏎ cap (x)
  why: Yes. Nothing in hats runs before the loop asks.
option: first ⏎ made ⏎ cap
  why: With return, yes. This one has a yield in it.
option: made ⏎ cap
  why: The loop runs every line of hats, the print too.
```

### Then it is empty

You know this from `zip`. It hands them out one by one, and then it is empty.

```widget predict id=twice-the-list
title: Two helpings
prompt: What does this print?
code:
  def hats():
      yield 'cap'
      yield 'hood'
  row = hats()
  print(list(row))
  print(list(row))
option: ['cap', 'hood'] ⏎ ['cap', 'hood']
  why: The first list took everything. For more, call hats again.
option: ['cap', 'hood'] ⏎ [] (x)
  why: Yes. Nothing is left, and nobody complains.
option: ['cap'] ⏎ ['hood']
  why: list goes on asking until nothing is left.
```

You have met a generator before, in round brackets, inside `sum`. `(k + 1 for k in range(3))` is one, too. It waits in the same way, and then hands out 1, 2 and 3.

### It need not have an end

A list of a million numbers has to keep them all. A generator keeps only its place. So it may even go on for ever, if you like.

Pip would like a rise. It need not be much: 1 coin on the first evening, and on each evening after that twice as much. Mrs Thimble says that this sounds modest, and works it out.

```python body id=a-small-rise
def wages():
    coins_now = 1
    while True:
        yield coins_now
        coins_now *= 2

evenings = 0
for pay in wages():
    evenings += 1
    if pay > 1000:
        break
print(f'Evening {evenings}: {pay}')
```

```output
Evening 11: 1024
```

The `while True` never ends by itself. That does no harm, because it runs only when somebody asks, and the loop stops asking. The sign `*=` is to times what `+=` is to plus. (Pip got a cake.)

```widget cell id=even-shelves
title: The shelves are numbered by twos
task: This builds the whole list first. Turn it into a generator that hands out one number at a time.
code:
  def even(how_many):
      nrs = []
      for k in range(how_many):
          nrs.append(2 * k)
      return nrs

  shelf = even(3)
  print(next(shelf))
  print(list(shelf))
key:
  def even(how_many):
      for k in range(how_many):
          yield 2 * k

  shelf = even(3)
  print(next(shelf))
  print(list(shelf))
expect:
  0
  [2, 4]
coach: ^(?![\s\S]*yield)[\s\S]*return\s+nrs\b => even hands back a whole list. next wants something that yields.
coach: ^(?![\s\S]*(yield|for[^\n:]*\)[ \t]*(\n|$))) => Somewhere in there it should say yield.
coach: yield\s+nrs\s*(\n|$)|yield\s*\[ => That hands out a list. One number at a time.
coach: yield\s+k\s*(\n|$) => By twos: 2 * k.
coach: yield\s*(\n|$) => What should it hand out?
coach: yield\s+nrs\.append => append hands back None. Yield the number itself.
coach: \n[ ]{4}yield => The yield belongs to the loop. Move it further in.
coach: yield[^\n]*\n[ ]{8}return => return ends it after the first number.
miss: In the loop, yield 2 * k. The list and the return can go.
hint: Only a def, a for and a yield are left.
```

You can now hand things out one by one. That is the whole of <<qid:py_mas_03>>.

```checkpoint
choose: `row = hats()`, and `hats` has a `yield` in it. When does its first line run?
  ( ) At once | For ordinary functions, yes.
  ( ) When the program ends | Nobody would hear it then.
  (x) When somebody asks for a value | Yes. Until then it waits.
predict: What does this print?
  code:
    def twos():
        nr = 2
        while True:
            yield nr
            nr += 2
    row = twos()
    next(row)
    print(next(row))
  answer: 4
  wrong: 2 => The line above has taken that one.
  why: The first `next` takes the 2, the second the 4.
choose: You call `list` on the same generator a second time. What do you get?
  ( ) The same values | They have been handed out.
  (x) An empty list | Yes. More values take a new call.
  ( ) An error | Python does not complain.
```

## Forms that fill themselves in {#mas.small-classes}

In chapter 5 you wrote `self.thing = thing`, and then `self.kg = kg`. With nine fields you write that nine times. It is always the same line. So Python will write it for you, if you ask.

```python item id=form-again
from dataclasses import dataclass

@dataclass
class Find:
    thing: str
    kg: int
    owner: str = '?'
```

```python body id=self-filling uses=form-again
hat = Find('hat', 1)
print(hat)
hat.owner = 'Olive'
print(hat.owner)
```

```output
Find(thing='hat', kg=1, owner='?')
Olive
```

`@dataclass` is a label, as in <<sec:python:exp.properties>>. This time it stands on a whole class. A [[dataclass]] gets its `__init__` as a present, and a `__repr__` too. With `==`, two of them are the same if all their fields are. How a label can do all that comes in <<sec:python:mas.decorators>>.

```widget anatomy id=label-on-a-class
title: Only the fields
because: fragment
code:
  @dataclass
  class Ticket:
      nr: int
      row: str = 'A'
piece: @dataclass | the label | Write the usual parts for me.
piece: class Ticket: | the head | As before.
piece: nr: | a field | Its name, and a colon.
piece: int | the note | What should stand here.
piece: row: str | one more | Another field, with a text.
piece: = 'A' | the default | Used if nobody says a row.
```

The word behind the colon is an [[annotation]]. It is a note for people and for their tools. Here Python uses it to see that this is a field. Without the note, `owner = '?'` would be no field, and nobody would tell you. Python does not check what you put in. You can write such notes in a `def` line, too, and you will see them there in other people's programs.

Fields with a default come last, for the same reason as in a `def`: Python must know who gets what.

```widget predict id=seven-in-words
title: Seven, in words
prompt: What does this print?
code:
  from dataclasses import dataclass
  @dataclass
  class Ticket:
      nr: int
  print(Ticket('seven'))
option: Ticket(nr='seven') (x)
  why: Yes. The note says int, and nobody has looked.
option: A TypeError
  why: Python does not compare the value with the note.
option: Ticket(nr=7)
  why: Python leaves the word as it is.
```

A list as a default is refused, as in `things: list = []`. All forms would share that one list. `field(default_factory=list)` gives each form its own. (`field` comes from the same module.)

### Smaller still

Sometimes a tuple would do, if only its places had names. That is a [[namedtuple]].

```python body id=hook-seven
from collections import namedtuple

Hook = namedtuple('Hook', 'row nr')
here = Hook('A', 7)
print(here.nr)
print(here)
```

```output
7
Hook(row='A', nr=7)
```

The first text is the name of the new kind. The second one lists the places, with a gap between them. You can read it with a dot, or with `here[1]`, or take it apart like any tuple. And like any tuple, it cannot be changed.

```widget spot id=screwed-tight
title: Screwed tight
prompt: Which line makes Python stop?
code:
  from collections import namedtuple
  Hook = namedtuple('Hook', 'row nr')
  here = Hook('A', 7)
  here.nr = 8
  print(here)
answer: 4
why: A namedtuple stays as it is. Python says: can't set attribute.
```

So which one? If the fields will change, take a dataclass. (With `@dataclass(frozen=True)`, it refuses changes too.) For a small fact that stays as it is, a namedtuple is enough.

```widget cell id=a-real-ticket
title: A ticket without the typing
task: Make Ticket a dataclass with two fields: nr, an int, and thing, a str.
code:
  from dataclasses import dataclass

  class Ticket:
      # two fields go here

  print(Ticket(7, 'hat'))
key:
  from dataclasses import dataclass

  @dataclass
  class Ticket:
      nr: int
      thing: str

  print(Ticket(7, 'hat'))
expect: Ticket(nr=7, thing='hat')
coach: ^(?![\s\S]*@) => The label is missing above class.
coach: @\s*(DataClass|Dataclass|dataClass|data_class)\b => Small letters, one word: @dataclass
coach: @dataclass[ \t]*:|@dataclass[ \t]+class => The label stands alone on its line.
coach: thing\s*:[^\n]*\n\s*nr\s*: => First nr, then thing. The order counts.
coach: \n\s+(nr|thing)\s*= => A colon and a kind go behind the name: nr: int
coach: \n\s+(nr|thing)\s*(\n|$) => A field needs a colon and a kind.
coach: ^(?![\s\S]*\bnr\b)|^(?![\s\S]*\bthing\b) => The two fields are nr and thing.
miss: The label, the class line, and two fields with their kinds.
hint: Look at Find, without the last field.
```

You can now make small classes without writing the same line nine times. Try <<qid:py_mas_08>> and <<qid:py_mas_09>>.

```checkpoint
choose: Can you change a field of a dataclass object?
  (x) Yes, unless it was made frozen | Yes. A namedtuple always says no.
  ( ) No, never | That is a namedtuple.
  ( ) Only one with a default | A default is for the start. Later, all fields are alike.
choose: The note says `kg: int`, and you hand over a text. What does Python do?
  ( ) It stops | Nobody checks the note.
  ( ) It makes a number of it | It leaves the value alone.
  (x) It takes the text | Yes. The note is for people and tools.
predict: What does this print?
  code:
    from dataclasses import dataclass
    @dataclass
    class Bag:
        colour: str
        kg: int = 4
    print(Bag('red').kg)
  answer: 4
  why: Nobody said the kilos, so the default counts.
```

## A function with a pocket {#mas.closures}

A function can be made inside another one, and handed back like any other value. What is that good for? Such a function takes something along.

```python item id=shouter
def shouter(end):
    def shout(text):
        return text.upper() + end
    return shout
```

```python body id=two-shouters uses=shouter
bellows = shouter('!')
olive = shouter('?')
print(bellows('my trombone'))
print(olive('my hat'))
```

```output
MY TROMBONE!
MY HAT?
```

Look at the last line of `shouter`. There are no brackets behind `shout`. So it hands back the function, and does not call it. `bellows` and `olive` are two functions now, from one pattern. One adds an exclamation mark, and the other a question mark.

But `shouter('!')` is over before anybody shouts. Its basket should be empty, and `end` gone with it. Yet `shout` still needs that name. So it keeps it, as if in a pocket. A function with such a pocket is called a [[closure]]. Each call of `shouter` sews a new one.

The pocket holds the name itself, and not a copy of its value. If the value changes, the function sees the new one at its next call.

### Changing what is in the pocket

At the counter stands a ticket machine. It has to remember its last number. So the inner function wants to change something in the pocket, and not only read it.

```python item id=ticket-roll
def ticket_roll(nr):
    def tear():
        nonlocal nr
        nr += 1
        return f'Ticket {nr}'
    return tear
```

```python body id=two-tickets uses=ticket-roll
tear = ticket_roll(40)
print(tear())
print(tear())
```

```output
Ticket 41
Ticket 42
```

Inside a function, `nr += 1` ties a tag, and a tag tied there belongs to that function alone. [[nonlocal]] says: "No, I mean the one from the function around me." It stands on a line of its own, before the name is used.

```widget scene id=pocket follows=two-tickets
title: What stays in the pocket
step: The outer function is called with 40.
  line: 1
  frame ticket_roll nr=40 new
step: It hands back tear and is over. But nr stays, in a pocket.
  line: 1
  frame ticket_roll gone
  object tear function nr=40 new
step: tear is called. It finds nr in its pocket, and adds 1.
  line: 2
  object tear function nr=41 write
  screen Ticket 41
step: The call is over, and the 41 is still there.
  line: 2
  object tear function nr=41
step: The next call goes on from 41.
  line: 3
  object tear function nr=42 write
  screen Ticket 42
```

```widget spot id=no-nonlocal
title: One word is missing
prompt: Python stops while tear runs. In which line?
code:
  def ticket_roll(nr):
      def tear():
          nr += 1
          return nr
      return tear
  tear = ticket_roll(40)
  print(tear())
answer: 3
why: Without nonlocal, nr belongs to tear alone, and has no value yet: cannot access local variable 'nr'.
```

If you only read the name, you need no `nonlocal`. The same goes for `things.append('hat')`. That changes the list, and ties no tag.

Could a class do all this? It could, with a field `nr` and one method. If there is more to remember, or more to do, take the class. For one number and one job, a pocket is enough.

```widget predict id=two-machines
title: Two machines
prompt: What does this print?
code:
  def ticket_roll(nr):
      def tear():
          nonlocal nr
          nr += 1
          return nr
      return tear
  left = ticket_roll(0)
  right = ticket_roll(0)
  left()
  left()
  print(right())
option: 1 (x)
  why: Yes. Each machine has a pocket of its own.
option: 3
  why: That would be one machine with two names.
option: 2
  why: That is where the left machine stands.
```

```widget cell id=steps-of-ten
title: In steps of ten
task: Trunks get round numbers. Finish press: each call adds 10 to nr and returns it.
code:
  def machine(nr):
      def press():
          return nr
      return press

  press = machine(100)
  print(press())
  print(press())
key:
  def machine(nr):
      def press():
          nonlocal nr
          nr += 10
          return nr
      return press

  press = machine(100)
  print(press())
  print(press())
expect:
  110
  120
coach: ^(?![\s\S]*nr\s*(\+=|=\s*nr))[\s\S]*return\s+nr\s*\+\s*10 => That adds, but keeps nothing. Change nr itself.
coach: \bglobal\b => nr belongs to the function around it: nonlocal.
coach: nonlocal[ \t]+nr[ \t]*(=|\+) => nonlocal takes only the name.
coach: nr\s*(\+=|=\s*nr)[\s\S]*nonlocal => nonlocal comes before the line that uses nr.
coach: ^(?![\s\S]*nonlocal)[\s\S]*nr\s*(\+=|=\s*nr) => Without nonlocal, nr belongs to press alone.
coach: return\s+nr\s*\n\s+nr\s*(\+=|=) => After return, press is over. Add first.
coach: nr\s*\+=\s*1\s*(\n|$) => In steps of 10.
miss: Three lines in press: nonlocal, add 10, return.
hint: It has the shape of tear.
```

You can now give a function something to remember. <<qid:py_mas_07>> asks for one that does.

```checkpoint
predict: What does this print?
  code:
    def roll(nr):
        def tear():
            nonlocal nr
            nr += 1
            return nr
        return tear
    tear = roll(5)
    tear()
    tear()
    print(tear())
  answer: 8
  wrong: 6 => That is what the first call gives.
  why: 5, and then three calls with 1 each.
choose: When do you need `nonlocal`?
  ( ) For every name from the function around | Reading works without it.
  (x) When you tie such a name anew | Yes, with = or +=.
  ( ) For every name inside a function | The function's own names need nothing.
choose: The outer function changes the name after it has made the inner one. What does the inner one see?
  ( ) The old value | The pocket holds no copy.
  ( ) None | The name still has a value.
  (x) The new value | Yes. It looks when it is called.
```

## However many come {#mas.star-arguments}

On a wet evening, one guest hands in a hat. The next one hands in a coat and two boots, and all of it is wet. `print` can deal with that. It takes one thing, or five, or none. Can your functions do that, too? They can. A star in front of a parameter collects all that comes.

```python item id=show
def show(*things, **notes):
    print(f'{len(things)} things')
    print(things)
    print(notes)
```

```python body id=hand-in uses=show
show('coat', 'boot', 'boot',
     wet=True)
```

```output
3 things
('coat', 'boot', 'boot')
{'wet': True}
```

These are [[star-arguments|star arguments]]. Values without a name land in a tuple. Values with a name, such as `wet=True`, land in a dict, and for them there are two stars. The stars do the work. The names are yours, but in many programs you will read `*args` and `**kwargs`.

Inside the function, `things` is a tuple like any other. You can loop over it, or ask for its `len`. If nobody comes, it is empty, and that is no error at all. It is Monday.

Ordinary parameters may stand in front. With `def pack(case, *things):`, the first value goes to `case`, and the star gets the rest. A `def` can have one of each kind of star. Two of a kind would quarrel over the same values.

```widget anatomy id=the-stars
because: fragment
code: def show(*things, **notes):
piece: def show( | the head | As always.
piece: *things, | one star | A tuple of the values without a name.
piece: **notes): | two stars | A dict of the values with a name.
```

```widget predict id=nobody-came
title: Nobody came
prompt: What does this print?
code:
  def show(*things):
      print(things)
  show('hat')
  show()
option: ('hat',) ⏎ () (x)
  why: Yes. A tuple with one thing, and one with none.
option: hat ⏎ None
  why: things is a tuple, however many come.
option: ('hat',), and then an error
  why: No value at all is fine.
```

### The other way round

In a call, a star does the opposite. It takes a list apart, and hands over each thing as a value of its own. Two stars do the same with a dict. Its keys then become the names. So stars before a parameter collect, and stars in a call hand out.

```widget predict id=take-it-apart
title: With a star and without
prompt: What does this print?
code:
  def how_many(*things):
      return len(things)
  bags = ['red', 'blue']
  print(how_many(bags))
  print(how_many(*bags))
option: 1 ⏎ 2 (x)
  why: Yes. First one list, and then the two bags in it.
option: 2 ⏎ 2
  why: Without the star, the list is one thing.
option: 2 ⏎ 1
  why: The star takes the list apart.
```

```widget cell id=any-number-of-kilos
title: Onto the scales
task: Write a function weigh_all that takes any number of weights and returns their sum.
code:
  # your function goes here

  print(weigh_all(2, 5, 1))
  print(weigh_all())
key:
  def weigh_all(*kilos):
      return sum(kilos)

  print(weigh_all(2, 5, 1))
  print(weigh_all())
expect:
  8
  0
coach: ^(?![\s\S]*\b(def|lambda)\b) => Your function is still missing.
coach: def\s+weigh_all\s*\(\s*\w => A star goes in front of the parameter.
coach: def\s+weigh_all\s*\(\s*\*\* => One star is enough. These have no names.
coach: def\s+weigh_all[^\n:]*(\n|$) => A colon goes at the end of the def line.
coach: \n[ \t]+print\s*\( => Do not print it. Return it.
coach: sum\s*\(\s*\* => sum takes the tuple without a star.
coach: \n[ \t]+sum\s*\( => The word return is missing.
miss: One starred parameter, and its sum.
hint: sum adds up tuples as well as lists.
```

You can now write a function that takes whatever comes. The next section needs that.

```checkpoint
choose: What is `things` in `def show(*things):`?
  ( ) A list | Close. It cannot be changed.
  ( ) A dict | That takes two stars.
  (x) A tuple | Yes, even if only one thing comes.
predict: What does this print?
  code:
    def f(*things):
        print(len(things))
    f('hat', 'bag', 'fan')
  answer: 3
  why: Three values came, so there are three in the tuple.
choose: Where does `place=3` go in `show('hat', place=3)`, with `*things` and `**notes`?
  ( ) Into `things` | It has a name, so no.
  (x) Into `notes` | Yes, as `{'place': 3}`.
  ( ) Nowhere, Python stops | It would, without `**notes`.
```

## Gift wrapping {#mas.decorators}

You have used three labels so far: `@property`, `@staticmethod` and `@dataclass`. Here is what stands behind such a label.

Mrs Thimble finds the notices too short. She does not want to rewrite them all. She wants a "please" on each, as you put paper around a gift. What is inside stays as it is.

```python body id=the-long-way
def polite(func):
    def wrapped(thing):
        text = func(thing)
        return text + ', please'
    return wrapped

def ask(thing):
    return f'Your {thing}'

ask = polite(ask)
print(ask('ticket'))
```

```output
Your ticket, please
```

`polite` makes a new function, and `wrapped` is its name in there. It has a pocket, and `func` is in it. When it is called, it calls the old function, and adds something.

Now look at the line before the last. `polite` takes the old function and hands back the new one, and the new one gets the old name. The old one is not gone. It sits in the pocket, and does its work there, the same as before.

### The short way

People do this so often that there is a short way to write it: `@polite`, on the line above the `def`. It means `ask = polite(ask)`, and no more. A function like `polite` is called a [[decorator]]. This one also says when it goes to work.

```python item id=polite
def polite(func):
    print('wrapping')
    def wrapped(thing):
        text = func(thing)
        return text + ', please'
    return wrapped
```

```python body id=polite-ask uses=polite
@polite
def ask(thing):
    return f'Your {thing}'

print(ask('ticket'))
```

```output
wrapping
Your ticket, please
```

You write the wrapping once, and it fits around many functions. People use it to count calls, to measure time, or to check something first.

```widget scene id=wrap follows=polite-ask
title: The same name, a new function
step: Python makes the function, as written.
  line: 2
  object old function says='Your' new
step: The label calls polite once, with that function.
  line: 1
  object old function says='Your' read
  frame polite func=old new
  screen wrapping
step: polite makes wrapped, with the old one in its pocket.
  line: 1
  object old function says='Your'
  object wrapped function func=old new
step: What comes back gets the name ask.
  line: 1
  object old function says='Your'
  object wrapped function func=old
  label ask -> wrapped new
step: From now on, each call goes through the wrapping.
  line: 5
  object old function says='Your' read
  object wrapped function func=old read
  label ask -> wrapped
  screen Your ticket, please
```

```widget predict id=when-is-it-wrapped
title: When is it wrapped?
prompt: What does this print?
code:
  def shiny(func):
      print('paper')
      def wrapped():
          print('ribbon')
          func()
      return wrapped
  @shiny
  def gift():
      print('hat')
  print('ready')
  gift()
option: paper ⏎ ready ⏎ ribbon ⏎ hat (x)
  why: Yes. It is wrapped once, at the def. The rest waits for a call.
option: ready ⏎ paper ⏎ ribbon ⏎ hat
  why: The label does its work at the def, not at the call.
option: ready ⏎ ribbon ⏎ hat
  why: The label calls shiny, and shiny prints paper.
```

```widget spot id=empty-box
title: The box is empty
prompt: This prints None in place of HAT. Which line forgets something?
code:
  def loud(func):
      def wrapped():
          func().upper()
      return wrapped
  @loud
  def find():
      return 'hat'
  print(find())
answer: 3
because: wrong result
why: The text is made, and then nobody hands it back.
fixed: return func().upper()
output: HAT
```

### A good wrapper

So far, `wrapped` takes one value. With both kinds of star from the last section, it lets every kind of call through, and hands it on as it came.

The other trouble is the name. Every function knows the name it was made with, and keeps it in `__name__`. For `ask`, that would now be `wrapped`. So there is [[wraps]], a decorator for wrappers. It copies the old name over.

```python body id=with-its-name
from functools import wraps

def polite(func):
    @wraps(func)
    def wrapped(*args, **kw):
        text = func(*args, **kw)
        return text + ', please'
    return wrapped

@polite
def ask(thing):
    return f'Your {thing}'

print(ask.__name__)
```

```output
ask
```

Some of the best ones are ready-made. `@cache` from `functools` keeps the answers of a function, as your notebook did. One line above `def`, and the stairs to the balcony are no trouble.

```widget cell id=with-a-shout
title: Mr Bellows wants more
task: Finish excited. It should add a ! to the text that func returns.
code:
  def excited(func):
      def wrapped():
          return func()
      return wrapped

  @excited
  def call():
      return 'Places'

  @excited
  def bow():
      return 'Curtain'

  print(call())
  print(bow())
key:
  def excited(func):
      def wrapped():
          return func() + '!'
      return wrapped

  @excited
  def call():
      return 'Places'

  @excited
  def bow():
      return 'Curtain'

  print(call())
  print(bow())
expect:
  Places!
  Curtain!
coach: return\s*['"](Places|Curtain)!['"] => Leave the texts as they are. The wrapper adds the sign.
coach: return\s+func\s*\+ => func is the function. Its text comes with brackets: func()
coach: func\s*\(\s*['"] => The sign goes behind the brackets, not into them.
coach: \+\s*! => The sign is a text and needs quote marks.
coach: return\s+wrapped\s*\( => Hand back wrapped itself, without calling it.
coach: return\s+wrapped\s*\+ => Add it inside wrapped, to the text.
coach: print\s*\(\s*(call|bow)\s*\(\s*\)\s*\+ => Do it in the wrapper. Then every call has it.
miss: One line changes: return func() + '!'
hint: Look at polite. It adds a text, too.
```

You can now read what stands behind an `@`, and write such a thing. <<qid:py_mas_04>> asks for one of your own.

```checkpoint
choose: `@polite` stands above `def ask(thing):`. What is that short for?
  ( ) `polite(ask)` | Nearly. But the answer must get the name `ask`.
  ( ) `ask = polite` | Then ask would be the wrapping tool itself.
  (x) `ask = polite(ask)` | Yes. The name now belongs to what came back.
predict: What does this print?
  code:
    def twice(func):
        def wrapped():
            return func() + func()
        return wrapped
    @twice
    def knock():
        return 'tock'
    print(knock())
  answer: tocktock
  why: The wrapper calls the old function two times.
choose: What does `@cache` from `functools` do?
  (x) It keeps the answers | Yes. The same question is not worked out twice.
  ( ) It works out all the answers in advance | It waits until somebody asks.
  ( ) It writes the answers to a file | They are gone when the program ends.
```

## From many to one {#mas.reduce}

Whose name is the longest on the list? You take the first one, and then go down the list. At each name you ask: "Is this one longer than the one I have?" At the end, there is one name in your hand.

You do the same with a long bill. You keep only the sum so far, and forget the numbers behind you. One answer goes along, and it is up to date at each step.

[[reduce]] does that. The name says it: many values are reduced to one. It takes a function with two parameters, and a list. The first parameter is the answer so far, and the second is the next value. It lives in `functools`, next to `wraps` and `cache`, so it has to be fetched.

```python item id=longer
from functools import reduce

def longer(best, new):
    if len(new) > len(best):
        return new
    return best
```

```python body id=longer-name uses=longer
bags = ['Ravi', 'Ingrid', 'Maud']
print(reduce(longer, bags))
```

```output
Ingrid
```

```widget scene id=fold follows=longer-name
title: One answer goes down the list
step: The first name is the first answer.
  line: 2
  row bags 'Ravi'!read 'Ingrid' 'Maud'
  tile best 'Ravi' new
step: longer gets Ravi and Ingrid, and hands back Ingrid.
  line: 2
  row bags 'Ravi' 'Ingrid'!read 'Maud'
  tile best 'Ingrid' write
step: Now it gets Ingrid and Maud. Ingrid stays.
  line: 2
  row bags 'Ravi' 'Ingrid' 'Maud'!read
  tile best 'Ingrid'
step: The list is at its end, and one name is left.
  line: 2
  row bags 'Ravi' 'Ingrid' 'Maud'
  tile best 'Ingrid' read
  screen Ingrid
```

You pass `longer` without brackets, since `reduce` does the calling. Three names take two calls.

For many jobs there is a ready-made tool. To add up, use `sum`. For the biggest, take `max`. `reduce` is for the rest, and a plain loop is often clearer. An empty list has no first value, so `reduce` stops there with an error. Hand over a start value behind the list, and it begins with that one. So `reduce(longer, [], '')` gives you the empty text back, and no error.

```widget predict id=last-one-stays
title: Which one stays?
prompt: What does this print?
code:
  from functools import reduce
  def f(a, b):
      return a - b
  print(reduce(f, [10, 3, 2]))
option: 5 (x)
  why: Yes. 10 less 3 is 7, and 7 less 2 is 5.
option: 9
  why: It begins at the front, not at the back.
option: 15
  why: f does not add.
```

```widget cell id=multiply-them
title: How many outfits?
task: Tomas has 3 hats, 2 coats and 4 scarves. Multiply the numbers to count his outfits.
code:
  from functools import reduce

  def times(so_far, n):
      return so_far

  print(reduce(times, [3, 2, 4]))
key:
  from functools import reduce

  def times(so_far, n):
      return so_far * n

  print(reduce(times, [3, 2, 4]))
expect: 24
coach: so_far\s*\+\s*n => That adds. You want times.
coach: so_far\s*x\s*n => In Python, times is a star.
coach: return\s+n\s*(\n|$) => That keeps only the new one.
coach: so_far\s*\*=\s*n(?![\s\S]*return\s+so_far\s*(\n|$)) => Then return so_far on a line of its own.
coach: so_far\s*\*\*\s*n => One star multiplies. Two are for powers.
miss: Return the answer so far, times the next number.
hint: One star is missing.
```

You can now boil a list down to one value. <<qid:py_mas_05>> asks for it.

```checkpoint
predict: What does this print?
  code:
    from functools import reduce
    def join(a, b):
        return b + a
    abc = ['x', 'y', 'z']
    print(reduce(join, abc))
  answer: zyx
  wrong: xyz => Look at the order behind `return`.
  why: First `yx`, and then the `z` goes in front.
choose: What is the first parameter of the function that `reduce` calls?
  (x) The answer so far | Yes. The next value comes second.
  ( ) The next value | That is the second one.
  ( ) The whole list | reduce hands over one value at a time.
choose: You want to add up a list. What do you take?
  ( ) `reduce` | It works. But there is something shorter.
  (x) `sum` | Yes. That is clear at a glance.
  ( ) `max` | That picks the largest one.
```

## Recap {#mas.recap}

The last page of the register.

- Open what is in it, in the same way, until nothing is left to open: <<sec:python:mas.recursion>>.
- Keep the answer outside the function: <<sec:python:mas.memo>>.
- `yield` hands out one thing, and waits: <<sec:python:mas.generators>>.
- Write the fields, and get the form for free: <<sec:python:mas.small-classes>>.
- An inner function keeps what it needs: <<sec:python:mas.closures>>.
- Stars collect, and stars take apart: <<sec:python:mas.star-arguments>>.
- A label can wrap a function in another one: <<sec:python:mas.decorators>>. One answer goes down the list: <<sec:python:mas.reduce>>.

The Master tier has ten questions, from <<qid:py_mas_01>> to <<qid:py_mas_10>>.

This was the last evening. The trombone has been collected. It belonged to Mr Bellows, who had asked after it for days, in capitals. Nobody had thought to look at the name on the case. Monty stays. His owner is still `None`, and he seems content with that.

There is more to learn, and this track needs none of it. `input()` asks people for text, and `open` reads files. Then come programs in several files, `with`, `match`, regular expressions, tools for testing, `async` and threads. A tool named `pip` fetches packages that other people wrote. Pip was very pleased about that.

You began with one line that printed a word. Now you can read a page of Python, and write one. Take your coat. The curtain goes up again tomorrow, and it will be late.
