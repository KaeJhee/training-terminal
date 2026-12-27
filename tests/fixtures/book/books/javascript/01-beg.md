## Putting words on the screen {#beg.printing}

A shop puts a sign in its window. A program puts its sign on the screen.

To [[log]] something is to show it. Python has another word for it: <<sec:python:beg.printing|the same page in Python>>.

```js body id=sign
console.log("Open");
console.log(2 + 3);
```

```output
Open
5
```

If a line cannot work, JavaScript stops there:

```js body id=too-late error="ReferenceError: tray is not defined"
console.log("before");
console.log(tray);
```

```output
before
```

```widget anatomy id=sign-line
code: console.log("Open");
piece: console.log | the name | Says what to do: show it.
piece: ("Open") | the brackets | What to show stands in here.
piece: ; | the semicolon | The end of the line.
```

```widget cell id=own-sign
title: Write your own sign
task: Show the word Closed.
code: console.log("Open");
key: console.log("Closed");
expect: Closed
hint: Change the word between the quote marks.
```

You can now put words and sums on the screen.

```checkpoint
predict: What does this print?
  code: console.log("2" + 3);
  answer: 23
  wrong: 5 => The quote marks make 2 a text, and 3 is hung behind it.
  why: A text and a number make one longer text.
fill: Fill the gap so that the screen shows 9.
  code: console.[[1]](4 + 5);
  output: 9
  blank: log | the name
  why: log shows what stands in the brackets.
```

## What a name is {#beg.variables}

A jar has a label, so you know what is inside.

A [[variable]] is a name for a value:

```js body id=jars
let jars = 4;
jars = jars + 1;
console.log(jars);
```

```output
5
```

```widget scene id=jars-walk follows=jars
title: One name, two values
step: The name jars gets the value 4.
  line: 1
  box jars number 4 new
step: JavaScript works out 4 + 1 first. Then jars gets the answer.
  line: 2
  box jars number 5 write
step: The last line shows it.
  line: 3
  box jars number 5 read
  screen 5
```

```js item id=label
function label(jam) {
  return "jar of " + jam;
}
```

```js body id=use-label uses=label
console.log(label("plum"));
setTimeout(() => {
  console.log("later");
}, 0);
console.log("first");
```

```output
jar of plum
first
later
```

Do not run a loop that never ends:

```js danger id=endless
while (true) {}
```

```widget predict id=order
title: Which one wins?
prompt: What does this print?
code:
  let pans = 1;
  pans = 7;
  console.log(pans);
option: 1
  why: That was the first value. It is gone.
option: 7 (x)
  why: Yes. The last value stays.
```

```widget spot id=fixed-name
prompt: Which line has the mistake?
code:
  const pans = 3;
  pans = 4;
  console.log(pans);
answer: 2
why: const says that the name keeps its first value.
fixed: console.log(pans + 1);
```

You can now give a value a name and use it again.

```checkpoint
choose: What is a name for?
  ( ) To make the program faster | It does not change the speed.
  (x) To find a value again | Yes. The name leads to the value.
spot: Which line has the mistake?
  code:
    let pots = 2;
    console.log(pot);
  answer: 2
  fixed: console.log(pots);
  why: The name is pots, with an s.
```
