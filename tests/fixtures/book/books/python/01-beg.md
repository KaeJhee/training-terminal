## Putting words on the screen {#beg.printing}

A shop puts a sign in its window. A program puts its sign on the screen.

To show something, you [[print]] it. The C++ book does the same in <<sec:cpp:beg.printing>>.

```python body id=sign
print("Open")
print(2 + 3)
```

```output
Open
5
```

Python reads the first line, does it, and goes to the next one. If a line cannot work, Python stops there:

```python body id=too-late error="NameError: name 'tray' is not defined"
print("before")
print(tray)
print("after")
```

```output
before
```

You see the first word. Then comes a message, and nothing after it.

```widget anatomy id=sign-line
code: print("Open")
piece: print | the name | Says what to do: show it.
piece: ("Open") | the brackets | What to show stands in here.
```

```widget cell id=own-sign
title: Write your own sign
task: Show the word Closed.
code: print("Open")
key: print("Closed")
accept: print('Closed')
reject: print("closed")
coach: closed => Closed starts with a capital C.
miss: Change the word between the quote marks.
expect: Closed
hint: Change the word between the quote marks.
```

You can now put words and sums on the screen.

```checkpoint
predict: What does this print?
  code: print("2 + 3")
  answer: 2 + 3
  wrong: 5 => The quote marks keep the text as it is.
  why: Between quote marks, Python copies the letters.
fill: Fill the gap so that the screen shows 9.
  code: [[1]](4 + 5)
  output: 9
  blank: print | the name
  why: print shows what stands in the brackets.
```

## What a name is {#beg.variables}

A jar has a label, so you know what is inside.

A [[variable]] is a name for a value:

```python body id=jars
jars = 4
jars = jars + 1
print(jars)
```

```output
5
```

```widget scene id=jars-walk follows=jars
title: One name, two values
step: The name jars gets the value 4.
  line: 1
  box jars int 4 new
step: Python works out 4 + 1 first. Then jars gets the answer.
  line: 2
  box jars int 5 write
step: The last line shows it.
  line: 3
  box jars int 5 read
  screen 5
```

A small tool of your own can use names too:

```python item id=label
def label(jam):
    return "jar of " + jam
```

```python body id=use-label uses=label
print(label("plum"))
```

```output
jar of plum
```

Do not run a loop that never ends:

```python danger id=endless
while True:
    pass
```

```widget predict id=order
title: Which one wins?
prompt: What does this print?
code:
  pans = 1
  pans = 7
  print(pans)
option: 1
  why: That was the first value. It is gone.
option: 7 (x)
  why: Yes. The last value stays.
option: 1 7
  why: A name holds one value at a time.
```

```widget spot id=quotes
prompt: Which line has the mistake?
code:
  pans = 3
  print("pans)
  print(pans + 1)
answer: 2
why: The text has no second quote mark.
fixed: print("pans")
```

```widget spot id=wrong-sum
prompt: This should show 6. Which line has the mistake?
code:
  pans = "3"
  print(pans * 2)
answer: 1
because: wrong result
output: 6
why: Between quote marks, 3 is a text and not a number. Times 2 writes it twice, side by side.
fixed: pans = 3
```

You can now give a value a name and use it again.

```checkpoint
choose: What is a name for?
  ( ) To make the program faster | It does not change the speed.
  (x) To find a value again | Yes. The name leads to the value.
spot: Which line has the mistake?
  code:
    pots = 2
    print(pot)
  answer: 2
  fixed: print(pots)
  why: The name is pots, with an s.
```
