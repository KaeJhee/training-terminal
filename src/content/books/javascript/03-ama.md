## Doing it again {#ama.loops}

Every morning at seven, Igor wakes the house. He knocks once at room 1, twice at room 2 and three times at room 3. That way everybody can hear who is meant. How often has he knocked by then? Adding that up is dull work, and the hotel has twelve rooms. Give it to a program:

```js body id=wake-up
let tally = 0
for (let i = 1; i <= 3; i++) {
  tally += i
}
console.log(tally)
```

```output
6
```

A [[for-loop|for loop]] repeats the lines between its curly brackets. One time through is called a round. In the round brackets stand three small parts:

- `let i = 1` makes the [[loop-counter|loop counter]], a box that counts the rounds. This happens once.
- `i <= 3` is the question. It is asked before every round, and the first no ends the loop.
- `i++` is the step. It is done after every round.

The parts have a `;` between them, and here you cannot leave it out. The name `i` is an old habit. It is short for index, and any other name would do.

```widget scene id=wake-up-round follows=wake-up
title: Three rounds with Igor
step: Nobody has knocked yet, so the tally starts at 0.
  line: 1
  box tally number 0 new
step: The counter starts at 1. Is 1 at most 3? Yes, so a round begins.
  line: 2
  box tally number 0
  box i number 1 new
step: The line in the brackets runs. One knock goes into the tally.
  line: 3
  box tally number 1 write
  box i number 1 read
step: The step makes the counter 2. Then comes the question again, and again it is a yes.
  line: 2
  box tally number 1
  box i number 2 write
step: Rounds two and three add 2 and 3. Then the step makes the counter 4, and the answer is no.
  line: 2
  box tally number 6 write
  box i number 4 write
step: The loop is over. Its counter is gone, and the tally is still there.
  line: 5
  box tally number 6 read
  screen 6
```

A box like `tally`, which collects one value after the other, is called an [[accumulator]]. Make it above the loop. Inside the curly brackets, every round would get a new one and start from 0.

### Along an array

Give `i` the job of an index, and the loop walks along an array. It starts at 0, because the rooms do. It goes on while `i` is below the length:

```js body id=every-bell
const bells = ['desk', 'door']
const all = bells.length
for (let i = 0; i < all; i++) {
  console.log(bells[i])
}
```

```output
desk
door
```

In the first round `bells[i]` is `bells[0]`, and in the second it is `bells[1]`.

Write `<=` there, and you ask for one room too many. That mistake has a name, [[off-by-one|off by one]], because everybody makes it. When a loop gives a strange answer, look at its first and its last round.

One `console.log` can show two values. Put a comma between them, and they stand on one line.

```widget predict id=less-or-most
title: How many rounds?
prompt: What does this print?
code:
  let a = 0
  for (let i = 0; i < 3; i++) {
    a++
  }
  let b = 0
  for (let i = 0; i <= 3; i++) {
    b++
  }
  console.log(a, b)
option: 3 3
  why: The second loop also takes a round with i at 3.
option: 3 4 (x)
  why: Yes. 0, 1, 2 are three rounds. With 3 they are four.
option: 2 3
  why: Do not forget the round with i at 0.
```

```widget cell id=all-the-stairs
title: A day without the lift
task: How many stairs is it from the cellar to the attic? Add up all of them in the loop.
code:
  const stairs = [14, 16, 11]
  const all = stairs.length
  let tally = 0
  for (let i = 0; i < all; i++) {
    // your line goes here
  }
  console.log(tally)
expect: 41
key:
  const stairs = [14, 16, 11]
  const all = stairs.length
  let tally = 0
  for (let i = 0; i < all; i++) {
    tally += stairs[i]
  }
  console.log(tally)
accept: const stairs = [14, 16, 11]; let tally = 0; for (let i = 0; i < stairs.length; i++) { tally = tally + stairs[i] } console.log(tally)
accept: const stairs = [14, 16, 11]; let tally = 0; let i = 0; while (i < 3) { tally += stairs[i]; i++ } console.log(tally)
reject: const stairs = [14, 16, 11]; let tally = 0; for (let i = 0; i < 3; i++) { tally += i } console.log(tally)
reject: const stairs = [14, 16, 11]; let tally = 0; for (let i = 0; i < 3; i++) { tally = stairs[i] } console.log(tally)
reject: const stairs = [14, 16, 11]; let tally = 0; for (let i = 0; i <= 3; i++) { tally += stairs[i] } console.log(tally)
reject: const stairs = [14, 16, 11]; let tally = 0; for (let i = 1; i < 3; i++) { tally += stairs[i] } console.log(tally)
reject: const stairs = [14, 16, 11]; let tally = 0; for (let i = 0; i < 3; i++) { tally += stairs } console.log(tally)
coach: ^(?![\s\S]*(^|\n)[^\n/]*tally\s*(\+=|=\s*(tally|stairs))) => In the loop, something has to go into tally, with +=
coach: i\s*<=\s*(3|all|stairs) => With <= you walk one too far.
coach: let\s+i\s*=\s*1 => The first element has index 0.
coach: tally\s*(\+=|=\s*tally\s*\+)\s*i\b => That adds the index. You want the stairs at that index.
coach: stairs\s*\( => The index stands in square brackets.
coach: tally\s*(\+=|=\s*tally\s*\+)\s*stairs\s*(;|\n|\}) => That is the whole array. Take one element: stairs[i]
coach: tally\s*=\s*stairs\[ => = throws the old tally away. Add to it.
miss: Each round adds stairs[i] to tally.
hint: Igor's loop adds i. Here you add an element.
```

Does it work? Then be naughty. Take out `i++`, but leave the `;` in front of it, and press Run. Now `i` stays 0 for ever, and so the answer stays yes. This is an [[endless-loop|endless loop]]. After three seconds the page stops it. No harm done.

### Until something changes

Sometimes you do not know the number of rounds. Nine guests want to go up, and the lift takes four. How often does it have to go? A [[while-loop|while loop]] has a question and nothing else:

```js body id=lift-trips
let waiting = 9
let trips = 0
while (waiting > 0) {
  waiting -= 4
  trips++
}
console.log(trips)
```

```output
3
```

Nine, five, one, and then minus three, so the last trip has room for suitcases. A line between the curly brackets has to change the answer some day. Otherwise the guests go up for ever.

```widget spot id=stuck-lift
title: Going up, and up, and up
prompt: This program never ends. Which line is to blame?
code:
  let waiting = 9
  let trips = 0
  while (waiting > 0) {
    waiting - 4
    trips++
  }
  console.log(trips)
answer: 4
why: It works out 5, and stores it nowhere. waiting stays 9.
why 3: A good question. But which line should change the answer?
because: endless
fixed: waiting -= 4
```

You can now repeat a few lines as often as you like, and stop in time.

```checkpoint
predict: What does this print?
  code:
    let last = 0
    for (let i = 2; i < 6; i++) {
      last = i
    }
    console.log(last)
  answer: 5
  wrong: 6 => With i at 6 the answer is no, so that round never runs.
  why: The rounds have i at 2, 3, 4 and 5.
choose: When does a for loop ask its question?
  (x) Before every round | Yes. The first no ends the loop.
  ( ) Once, at the start | Then nothing could end it.
  ( ) After the last round | How would it know that it was the last?
spot: The stairs add up to 41, but this prints 11. Which line is to blame?
  code:
    const stairs = [14, 16, 11]
    let tally = 0
    for (let i = 0; i < 3; i++) {
      tally = stairs[i]
    }
    console.log(tally)
  answer: 4
  why: = puts a new value in the box, and the old tally is gone. To add, write +=.
  because: wrong result
  output: 41
  fixed: tally += stairs[i]
```

## Finding the loudest room {#ama.best}

Somebody on the first floor snores. Mabel walks along the corridor with a small machine that measures noise. Which room is it?

She cannot listen at all the doors at once. So she carries a note with one number on it, the loudest so far. At every door she compares. Is it louder here? Then she crosses out the old number and writes down the new one. She never has to go back, and at the end of the corridor the note is right.

```js body id=loudest
const noise = [31, 58, 44, 72]
let top = noise[0]
for (const n of noise) {
  if (n > top) {
    top = n
  }
}
console.log(top)
```

```output
72
```

This is another kind of loop. [[for-of|for...of]] goes along an array and gives you one value after the other. There is no counter, no question and no step, so nothing can be off by one. Every round has a new box `n`, and that is why `const` will do. The price is that it does not tell you where you are. If you need the place, take a loop with a counter.

```widget predict id=values-or-places
title: What do you get?
prompt: What does this print?
code:
  const rooms = [4, 9]
  for (const r of rooms) {
    console.log(r)
  }
option: 4 ⏎ 9 (x)
  why: Yes. You get the values themselves.
option: 0 ⏎ 1
  why: Those are the indexes. This loop does not count.
option: [4,9] ⏎ [4,9]
  why: Each round gets one element, not the whole array.
```

### What goes on the note first?

Not 0. For noise that would work. But on a frosty morning every thermometer in the house may be below zero. Then 0 wins, and nobody has measured a 0. Start with the first element. That one is real.

```widget spot id=frosty
title: A cold morning
prompt: The warmest room has -2, but this prints 0. Which line is to blame?
code:
  const cold = [-7, -2, -5]
  let top = 0
  for (const c of cold) {
    if (c > top) {
      top = c
    }
  }
  console.log(top)
answer: 2
why: No reading is above 0, so the 0 stays on the note.
because: wrong result
output: -2
fixed: let top = cold[0]
```

### And which door is it?

72, very well. But where should Igor knock, with all the politeness he can find at three in the morning? Mabel needs a second number on her note, the index. When the loudest changes, she changes both. The index of the largest value is called [[argmax]]. A program that recognises animals often ends like this: a score for cat, a score for dog, and argmax says which one it is.

```widget scene id=best-so-far
title: A note with two numbers
step: The first door goes on the note: 31, at index 0.
  row noise 31!read 58 44 72
  box top number 31 new
  box at number 0 new
step: 58 is louder than 31. Both numbers change.
  row noise 31 58!read 44 72
  box top number 58 write
  box at number 1 write
step: 44 is not louder. The note stays.
  row noise 31 58 44!read 72
  box top number 58
  box at number 1
step: 72 is louder. Both change again.
  row noise 31 58 44 72!read
  box top number 72 write
  box at number 3 write
step: No more doors. It is the room at index 3.
  row noise 31 58 44 72
  box top number 72
  box at number 3 read
```

And if two rooms are equally loud? With `>` the first one stays on the note, because the second one is not louder.

```widget cell id=quietest
title: A good night's sleep
task: Mrs Pettigrew asks for the quietest room. Find the lowest number, and print it.
code:
  const noise = [58, 31, 29, 72]
  let low = noise[0]
  for (const n of noise) {
    // compare here
  }
  console.log(low)
expect: 29
key:
  const noise = [58, 31, 29, 72]
  let low = noise[0]
  for (const n of noise) {
    if (n < low) {
      low = n
    }
  }
  console.log(low)
accept: const noise = [58, 31, 29, 72]; let low = noise[0]; for (const n of noise) { low = n < low ? n : low } console.log(low)
accept: const noise = [58, 31, 29, 72]; let low = noise[0]; for (let i = 1; i < noise.length; i++) { if (noise[i] < low) { low = noise[i] } } console.log(low)
reject: const noise = [58, 31, 29, 72]; let low = noise[0]; for (const n of noise) { if (n > low) { low = n } } console.log(low)
reject: const noise = [58, 31, 29, 72]; let low = 0; for (const n of noise) { if (n < low) { low = n } } console.log(low)
reject: const noise = [58, 31, 29, 72]; let low = noise[0]; for (const n of noise) { low = n } console.log(low)
reject: const noise = [58, 31, 29, 72]; let low = noise[0]; for (const n of noise) { if (n < low) { n = low } } console.log(low)
reject: const noise = [58, 31, 29, 72]; let low = noise[0]; for (const n of noise) { if (noise < low) { low = noise } } console.log(low)
coach: low\s*=\s*0 => Nothing here is below 0. Start with the first element.
coach: (let|const)\s+low\s*=\s*n\s*[;\n}] => That makes a second box.
coach: const\s+low => low has to change, so make it with let.
coach: \(\s*(n\s*>|low\s*<) => That looks for the loudest.
coach: \bn\s*=\s*low => The other way round: the new number goes into low.
coach: \(\s*noise\s*<|low\s*=\s*noise\s*[;\n}] => noise is the whole array. One value is called n.
miss: If n is below low, put n into low.
hint: Turn one sign round in the loop above.
```

You can now walk along an array and keep the best. <<qid:js_am_10>> wants the index.

```checkpoint
choose: The array is `[12, 40, 25, 8]`. What is its argmax?
  ( ) 40 | That is the largest value. Where does it stand?
  (x) 1 | Yes. The 40 stands at index 1.
  ( ) 2 | The count begins at 0.
choose: Two rooms are equally loud, and you compare with `>`. Which one stays on the note?
  (x) The first one | Yes. The second is not louder.
  ( ) The second one | It would, with >=
choose: What is a safe start for the best so far?
  ( ) 0 | Not when everything is below zero.
  ( ) A very large number | Then nothing is larger, and it stays for ever.
  (x) The first element | Yes. It is one of the values that count.
```

## Short functions with an arrow {#ama.arrows}

Theo, the cook, does not waste words. Mabel says: "Would you be so kind as to pass me the salt?" Theo says: "Salt." Both get it. For functions JavaScript also has a short form:

```js body id=half-cup
const half = cups => cups / 2
console.log(half(6))
```

```output
3
```

This is an [[arrow-function|arrow function]]. The arrow is made of `=` and `>`, with nothing between them. In front of it stands the parameter, and behind it the value that comes back. Cups go in, and half of them come out. There is no `return` here, and yet something is returned. That is called an [[implicit-return|implicit return]].

### Four ways to say the same

```js body id=four-ways
function up_a(n) {
  return n + 1
}
const up_b = function (n) {
  return n + 1
}
const up_c = (n) => {
  return n + 1
}
const up_d = n => n + 1
console.log(up_a(2), up_d(2))
```

```output
3 3
```

```widget scene id=shrinking follows=four-ways
title: A function gets shorter
step: The form you know. The name is part of the function.
  line: 1
  expr {function} up_a(n)
step: The function stands behind an equals sign. The name now belongs to the box.
  line: 4
  expr const up_b {=} function (n)
step: The word function is gone. An arrow stands behind the parameter.
  line: 7
  expr const up_c = (n) {=>}
step: There is only one value to return. So the curly brackets go, and return goes with them.
  line: 10
  expr const up_d = n => {n + 1}
```

The second way is called a [[function-expression|function expression]]. All four do the same work here. The first one you may call even above its own lines. The other three lie in a box, so the box has to be made first. One more difference waits in <<sec:javascript:exp.classes|chapter 5>>.

One plain parameter needs no round brackets. Two do, `(a, b) => a + b`, and so does none at all: `() => 'Ding'`.

### Handing a function over

[[function-value|A function is a value]], like 12 or `'Bell'`. It fits in a box, and you can hand it to another function:

```js body id=ring-twice
function twice(job) {
  job()
  job()
}
twice(() => console.log('Ding'))
```

```output
Ding
Ding
```

`twice` gets the function itself, and calls it when it likes. If your function has a name, say `ring`, then hand over `ring` without brackets. With `ring()` you would call it yourself, on the spot, and hand over only what comes back. All this looks like a game now, but the next three sections live on it.

### Mind the curly ones

As soon as you write curly brackets, you are back in the long form, and need a `return`.

```widget predict id=curly-arrow
title: Short, but not that short
prompt: What does this print?
code:
  const up = n => { n + 1 }
  console.log(up(1))
option: 2
  why: It was worked out. But was it handed back?
option: Nothing, only an error
  why: It is good JavaScript, and not very useful.
option: undefined (x)
  why: Yes. Curly brackets, and no return.
```

An object has curly brackets too, and JavaScript would take them for the long form. So put round ones around it: `n => ({ room: n })`.

```widget cell id=with-tip
title: Keep the change
task: with_tip should give back the bill plus 2. Change the arrow function.
code:
  const with_tip = bill => bill
  console.log(with_tip(11))
expect: 13
key:
  const with_tip = bill => bill + 2
  console.log(with_tip(11))
accept: const with_tip = (bill) => { return bill + 2 }; console.log(with_tip(11))
accept: const with_tip = bill => 2 + bill; console.log(with_tip(11))
reject: const with_tip = bill => { bill + 2 }; console.log(with_tip(11))
reject: const with_tip = bill => bill * 2; console.log(with_tip(11))
reject: const with_tip = bill => bill + '2'; console.log(with_tip(11))
reject: const with_tip = bill => return bill + 2; console.log(with_tip(11))
reject: const with_tip = bill = > bill + 2; console.log(with_tip(11))
reject: const with_tip = bill => bill + 2; console.log(with_tip)
coach: =\s+>|-> => The arrow is => with no space inside.
coach: =>\s*return => return needs curly brackets around it. Or leave both out.
coach: =>\s*\{(?![^}]*return) => With curly brackets you need return.
coach: ["']2 => The 2 takes no quote marks.
coach: \*\s*2|2\s*\* => A tip of 2, not twice the price.
coach: log\(\s*with_tip\s*\) => Without brackets nothing is called.
miss: Behind the arrow stands what comes back: the bill plus 2.
hint: Only the part behind the arrow changes.
```

You can now write a small function in one line, and hand it around.

```checkpoint
predict: What does this print?
  code:
    const greet = () => 'Morning'
    const ask = job => job()
    console.log(ask(greet))
  answer: Morning
  wrong: undefined => There are no curly brackets, so the text comes back by itself.
  why: ask gets the function greet, calls it, and returns what comes back.
choose: Which one gives back an object?
  ( ) `n => { beds: n }` | JavaScript takes these brackets for the long form.
  ( ) `n => [beds: n]` | Square brackets make an array, and an array has no labels.
  (x) `n => ({ beds: n })` | Yes. The round brackets make the difference.
fill: Which sign is missing?
  code:
    const half = n [[1]] n / 2
    console.log(half(8))
  output: 4
  blank: => | the arrow
  wrong: -> => Other languages do it like that. Here the line is a double one.
  wrong: = => That is half an arrow.
  why: The arrow stands between what goes in and what comes out.
```

## One for every room {#ama.map}

Whoever stays for a month gets a brass plate on the door, with a name on it. The engraver charges by the letter. So Mabel goes down the list of guests and writes a number beside each name. Mrs Pettigrew is the most expensive one, and proud of it.

```js body id=name-plates
const guests = [
  'Bell', 'Reed', 'Pettigrew'
]
const letters = guests.map(
  g => g.length)
console.log(letters[0])
console.log(letters[2])
```

```output
4
9
```

A loop could do this. It would need an empty array, a counter, and a line that fills the next place. But every array has a method that takes all this off your hands, and it is called [[array-map|map]]. It goes along the array and hands each element to your function. What comes back goes into a new array, in the same order. So there is one result for every element. The old array stays as it was.

You are left with the interesting part, which is what happens to one element. And you may return whatever you like. Here texts went in, and numbers came out.

```widget scene id=map
title: One number for each name
step: Three names. An array for the answers is there too, still empty.
  row guests Bell Reed Pettigrew
  row letters _ _ _
step: map hands Bell to your function. The function gives back 4.
  row guests Bell!read Reed Pettigrew
  row letters 4!new _ _
step: Then it is Reed's turn.
  row guests Bell Reed!read Pettigrew
  row letters 4 4!new _
step: And now the long one.
  row guests Bell Reed Pettigrew!read
  row letters 4 4 9!new
step: Two arrays of the same length, and the first has not changed.
  row guests Bell Reed Pettigrew
  row letters 4 4 9!read
  screen 9
```

### Do not call us

A function that you hand over, so that somebody else calls it, is a [[callback]]. It is the old line: do not call us, we will call you. You write `g => g.length`, and never call it yourself. `map` does that, once for each element. The name `g` is yours to choose.

`map` also hands over the index, as a [[callback-index|second argument]]. Take it if you need it. If you do not, leave it out, as we did with the names, and nobody will complain.

```widget predict id=value-and-place
title: Two things come in
prompt: What does this print?
code:
  const keys = [10, 20, 30]
  const tags = keys.map(
    (k, i) => k + i)
  console.log(tags[2])
option: 30
  why: That is k alone. What is i for the last one?
option: 32 (x)
  why: Yes. The last element is 30, and its index is 2.
option: 33
  why: The index begins at 0.
```

```widget cell id=with-breakfast
title: Breakfast included
task: Breakfast adds 9 to every price. Make the new prices with map, and print them.
code:
  const prices = [45, 60, 80]
  console.log(prices)
expect: [54,69,89]
key:
  const prices = [45, 60, 80]
  console.log(prices.map(p => p + 9))
accept: const prices = [45, 60, 80]; const dearer = prices.map(function (p) { return p + 9 }); console.log(dearer)
accept: const prices = [45, 60, 80]; const dearer = prices.map((p) => { return p + 9 }); console.log(dearer)
reject: const prices = [45, 60, 80]; console.log(prices.map(p => { p + 9 }))
reject: const prices = [45, 60, 80]; console.log(prices + 9)
reject: const prices = [45, 60, 80]; prices.map(p => p + 9); console.log(prices)
reject: const prices = [45, 60, 80]; console.log(prices.map(p + 9))
reject: const prices = [45, 60, 80]; console.log(prices.map(p => prices + 9))
reject: const prices = [45, 60, 80]; console.log(prices.map((p, i) => p + i))
coach: =>\s*\{(?![^}]*return) => With curly brackets you need return.
coach: prices\s*\+\s*9 => That adds 9 to the whole array. Do it for one price p.
coach: map\(\s*\w+\s*\+ => map wants a function: p => p + 9
coach: Map\b => map takes a small letter.
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: (^|\n|;)\s*prices\.map\([\s\S]*log\(\s*prices\s*\) => The new prices were made, and nobody kept them.
coach: ^(?![\s\S]*\bmap\b) => Call map on prices.
miss: Hand map a function that adds 9 to one price.
hint: What happens to one price? Write that behind an arrow.
```

Is your new array full of `undefined`, one for every element? Then look at your function first. Most of the time, somebody has written curly brackets and forgotten the `return`.

You can now turn an array into another one of the same length. <<qid:js_am_01>> is waiting.

```checkpoint
predict: What does this print?
  code:
    const beds = [2, 1, 3, 2, 2]
    const signs = beds.map(
      b => 'free')
    console.log(signs.length)
  answer: 5
  wrong: 1 => The answer is the same each time, but it is given for every element.
  why: Five elements go in, so five come out.
choose: Who calls the function that you give to map?
  (x) map does, once for each element | Yes. That is why it is a callback.
  ( ) You do, on the next line | You only hand it over.
  ( ) Nobody, map only stores it | Then nothing would come out.
fill: Fill the gap, so that every room gets its index.
  code:
    const rooms = ['blue', 'green']
    const places = rooms.map(
      (r, i) => [[1]])
    console.log(places[1])
  output: 1
  blank: i | the name
  wrong: r => That is the element itself, green.
  why: map hands over the element first, and then its index.
```

## Only the ones that fit {#ama.filter}

At the Grand Pigeon, the rooms with even numbers look out to sea. The others look at a wall. It is a nice wall. But if a guest asks for the sea, Mabel has to pick:

```js body id=sea-side
const rooms = [3, 4, 7, 8]
const sea = rooms.filter(
  r => r % 2 === 0)
console.log(sea.length)
console.log(sea[1])
```

```output
2
8
```

`r % 2` is what is left over when you divide by 2. For an even number that is 0.

[[array-filter|filter]] asks your function about each element. The answer is a yes or a no. Every element with a yes goes into a new array, unchanged. The others stay behind. If nobody passes, you get an empty array, `[]`, and no error.

Any function will do, as long as it answers yes or no. One comparison is often enough, and you know how to join two of them. Remember what goes through the sieve. It is the element itself, here the number of the room, and not the answer.

```widget scene id=sieve
title: Through the sieve
step: 3 is not even. It stays behind.
  row rooms 3!read 4 7 8
  fork "3 % 2 === 0?" no
step: 4 is even, so it goes into the new array.
  row rooms 3 4!read 7 8
  row sea 4!new
  fork "4 % 2 === 0?" yes
step: 7 stays behind as well, and 8 passes.
  row rooms 3 4 7!read 8!read
  row sea 4 8!new
step: Two rooms with a view.
  row rooms 3 4 7 8
  row sea 4 8
```

So the two are not hard to tell apart. With `map` you get as many as before, and they may look different. With `filter` they look the same, and there may be fewer.

The elements can be objects too. Then ask about one drawer:

```widget predict id=ask-a-drawer
title: Rooms with drawers
prompt: What does this print?
code:
  const rooms = [
    { no: 4, view: 'sea' },
    { no: 7, view: 'wall' },
    { no: 8, view: 'sea' }
  ]
  const nice = rooms.filter(
    r => r.view === 'sea')
  console.log(nice[1].no)
option: 7
  why: That one looks at the wall.
option: sea
  why: You ask for no, not for view.
option: 8 (x)
  why: Yes. Rooms 4 and 8 pass.
```

```widget cell id=shared-bath
title: Who shares the bath?
task: The rooms from 5 to 8 share a bath, 5 and 8 included. Print an array of those.
code:
  const rooms = [2, 5, 7, 8, 11]
  console.log(rooms)
expect: [5,7,8]
key:
  const rooms = [2, 5, 7, 8, 11]
  console.log(rooms.filter(
    r => r >= 5 && r <= 8))
accept: const rooms = [2, 5, 7, 8, 11]; const bath = rooms.filter(r => r > 4 && r < 9); console.log(bath)
accept: const rooms = [2, 5, 7, 8, 11]; console.log(rooms.filter(r => r >= 5).filter(r => r <= 8))
reject: const rooms = [2, 5, 7, 8, 11]; console.log(rooms.filter(r => r > 5 && r < 8))
reject: const rooms = [2, 5, 7, 8, 11]; console.log(rooms.filter(r => r >= 5 || r <= 8))
reject: const rooms = [2, 5, 7, 8, 11]; console.log(rooms.map(r => r >= 5 && r <= 8))
reject: const rooms = [2, 5, 7, 8, 11]; console.log(rooms.filter(r => r >= 5))
reject: const rooms = [2, 5, 7, 8, 11]; console.log(rooms.filter(r => 5 <= r <= 8))
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: \.map\( => map keeps them all. You want to pick.
coach: (^|\n|;)\s*rooms\.filter\([\s\S]*log\(\s*rooms\s*\) => The rooms were picked, and nobody kept them.
coach: \|\| => Every number passes one of the two. Use &&
coach: 5\s*<=?\s*r\s*<=?\s*8 => Ask twice, with && in between.
coach: r\s*>\s*5|r\s*<\s*8 => 5 and 8 belong to them too.
coach: =>\s*\{(?![^}]*return) => With curly brackets you need return.
miss: At least 5, and at most 8.
hint: Two questions, joined with &&
```

### One after the other

`filter` gives you an array, and every array has `map`. So the next dot can follow at once. This is [[method-chaining|method chaining]]. Mr Reed has gone home, and Igor says good night to the rest:

```js body id=good-night
const guests = [
  'Reed', 'Bell', 'Pettigrew'
]
const wishes = guests
  .filter(g => g !== 'Reed')
  .map(g => `Sleep well, ${g}`)
console.log(wishes[0])
```

```output
Sleep well, Bell
```

Read it from top to bottom. The first step does its work on the whole array, and the next one starts with what is left. Each step stands on a line of its own, with its dot in front. That is only a habit, but it reads like a recipe.

```widget cell id=cheap-and-fed
title: Two steps
task: Take only the prices below 70. Then add 9 to each. Use one chain.
code:
  const prices = [45, 65, 80]
  console.log(prices
    .map(p => p + 9))
expect: [54,74]
key:
  const prices = [45, 65, 80]
  console.log(prices
    .filter(p => p < 70)
    .map(p => p + 9))
accept: const prices = [45, 65, 80]; const cheap = prices.filter(p => p < 70); console.log(cheap.map(p => p + 9))
reject: const prices = [45, 65, 80]; console.log(prices.map(p => p + 9).filter(p => p < 70))
reject: const prices = [45, 65, 80]; console.log(prices.filter(p => p < 70))
reject: const prices = [45, 65, 80]; console.log(prices.filter(p < 70).map(p => p + 9))
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: map[\s\S]*\.\s*filter => Pick first, then add.
coach: filter\(\s*p\s*< => filter wants a function: p => p < 70
coach: ^(?![\s\S]*filter) => Put a filter in front of map.
coach: =>\s*\{(?![^}]*return) => With curly brackets you need return.
miss: First filter the prices below 70, then map them.
```

You can now pick from an array, and hand the result on. <<qid:js_am_02>> picks, and <<qid:js_am_09>> chains.

```checkpoint
predict: What does this print?
  code:
    const nights = [2, 9, 14, 1]
    const long = nights.filter(
      n => n > 100)
    console.log(long.length)
  answer: 0
  wrong: undefined => You always get an array.
  why: Nobody stays that long, so the new array is empty.
choose: `rooms.filter(…).map(…)`: what does map get to see?
  ( ) All the rooms | Some have gone by then.
  (x) Only the rooms that passed | Yes. The left step is done first.
spot: Two of the three stay longer than a week, but this prints 3. Which line is to blame?
  code:
    const nights = [2, 9, 14]
    const long = nights.map(
      n => n > 7)
    console.log(long.length)
  answer: 2
  why: map gives an answer for each element. To pick, take filter.
  because: wrong result
  output: 2
  fixed: const long = nights.filter(
```

## From many to one {#ama.reduce}

Theo walks along the breakfast tables with a big pot of tea. There are 12 cups in it. The first table takes 2, the second 3, the third 1. What is left in the pot?

You could write a loop with a tally that goes down. [[array-reduce|reduce]] is such a loop in one piece:

```js body id=tea-pot
const tables = [2, 3, 1]
const left = tables.reduce(
  (pot, cups) => pot - cups, 12)
console.log(left)
```

```output
6
```

`map` and `filter` give you an array. `reduce` gives you one value. It walks along the array and carries something with it, which is called the running value. Here that is the pot, and what is in it changes from table to table.

Your function gets two things: the running value, and the next element. What it returns is the running value for the next round. Behind the function, after a comma, stands the [[start-value|start value]]. Theo sets out with 12. (If you need the index, it comes third.)

In other people's code the running value is often called `acc`. That is short for accumulator, your old friend the tally.

```widget scene id=snowball follows=tea-pot
title: The pot goes from table to table
step: Theo starts with the start value.
  line: 3
  row tables 2 3 1
  box pot number 12 new
step: The first table takes 2. The function returns 10, the new pot.
  line: 3
  row tables 2!read 3 1
  box pot number 10 write
step: The second table takes 3. Now it is 7.
  line: 3
  row tables 2 3!read 1
  box pot number 7 write
step: The last one takes 1.
  line: 3
  row tables 2 3 1!read
  box pot number 6 write
step: No more tables. The last running value is the result.
  line: 4
  row tables 2 3 1
  box left number 6 new
```

The running value need not be a number:

```widget predict id=initials
title: Letter by letter
prompt: What does this print?
code:
  const names = ['B', 'R', 'P']
  const card = names.reduce(
    (text, n) => text + n + '.',
    '')
  console.log(card)
option: B.R.P. (x)
  why: Yes. It starts empty and grows: B., then B.R., then B.R.P.
option: BRP.
  why: Every round adds a point.
option: Only P.
  why: text still holds what came before.
```

### Always say where you start

You may leave the start value out. Then `reduce` takes the first element as the start. For our tea that is nonsense, because it would take the first table for the pot. For other work it goes well, until the day when the array is empty. Then there is no first element, and the program stops with a `TypeError`. So make it a habit to write one. For joining texts it is `''`, and for multiplying it is 1.

```widget spot id=no-tables
title: Everybody sleeps in
prompt: Today there are no tables at all, and the program stops. At which line?
code:
  const tables = []
  const pour = (pot, n) => pot - n
  const left = tables.reduce(pour)
  console.log(left)
answer: 3
why: An empty array and no start value. That is a TypeError.
fixed: const left = tables.reduce(pour, 12)
```

```widget cell id=longest-corridor
title: The longest corridor
task: Find the longest of the three. Of far and n, the function has to return the larger one.
code:
  const corridors = [18, 31, 24]
  const longer = (far, n) => far
  const longest =
    corridors.reduce(longer, 0)
  console.log(longest)
expect: 31
key:
  const corridors = [18, 31, 24]
  const longer = (far, n) =>
    n > far ? n : far
  const longest =
    corridors.reduce(longer, 0)
  console.log(longest)
accept: const corridors = [18, 31, 24]; const longer = (far, n) => { if (n > far) { return n } return far }; console.log(corridors.reduce(longer, 0))
accept: const corridors = [18, 31, 24]; const longer = (far, n) => Math.max(far, n); console.log(corridors.reduce(longer))
reject: const corridors = [18, 31, 24]; const longer = (far, n) => n; console.log(corridors.reduce(longer, 0))
reject: const corridors = [18, 31, 24]; const longer = (far, n) => n > far; console.log(corridors.reduce(longer, 0))
reject: const corridors = [18, 31, 24]; const longer = (far, n) => n > far ? far : n; console.log(corridors.reduce(longer, 0))
reject: const corridors = [18, 31, 24]; const longer = (far, n) => far + n; console.log(corridors.reduce(longer, 0))
coach: =>\s*\{(?![^}]*return) => With curly brackets you need return.
coach: (n\s*>=?\s*far|far\s*<=?\s*n)\s*\?\s*far|(n\s*<=?\s*far|far\s*>=?\s*n)\s*\?\s*n\b => The two values stand the wrong way round.
coach: =>\s*(n|far)\s*[<>]=?\s*(far|n)\s*(;|\n|$) => That is a yes or a no. Choose a value with ? and :
coach: =>\s*n\s*(;|\n|$) => That is the last one, long or not.
miss: Is n larger than far? Then n, else far.
hint: Use ? and : behind the arrow.
```

Is 0 a safe start here? Yes, because no corridor is shorter than that. On a frosty morning you would start with the first element, as before.

And if a `reduce` makes you frown, write a loop with a tally. Nobody will think less of you, and the tea gets poured either way.

You can now fold a whole array into one value. <<qid:js_am_03>> is the best known case.

```checkpoint
predict: What does this print?
  code:
    const bills = [10, 25]
    const rest = bills.reduce(
      (purse, n) => purse - n, 100)
    console.log(rest)
  answer: 65
  wrong: 35 => The purse starts at 100.
  why: 100, then 90, then 65.
choose: The array is empty, and there is no start value. What happens?
  ( ) You get 0 | How should JavaScript know that you are adding?
  ( ) You get undefined | It is not as quiet as that.
  (x) The program stops with an error | Yes. There is nothing to start with.
choose: What does your function have to return?
  (x) The new running value | Yes. The next round gets it.
  ( ) The next element | reduce finds that by itself.
  ( ) true or false | That is what filter wants.
```

## Opening the parcel {#ama.unpacking}

A parcel has come for the front desk, with a rope in it and a lamp. Mabel could take out one thing, put it away, come back, and take out the next. She does it in one go:

```js body id=tip-it-out
const parcel = ['rope', 'lamp']
const [first, second] = parcel
console.log(second)
```

```output
lamp
```

Square brackets on the left of the `=` take an array apart. This is called [[array-destructuring|array destructuring]]. The first name gets the first element, and the second name gets the second. The place decides.

The drawers of an object have no first and second. They have labels. So write curly brackets and the labels you want:

```js body id=by-label
const room = {
  beds: 2, view: 'sea'
}
const { view, beds } = room
console.log(beds, view)
```

```output
2 sea
```

That is [[object-destructuring|object destructuring]]. You get a box `view` and a box `beds`. The label decides, and the order does not matter. A label that is not there gives you `undefined`, as always.

```widget scene id=parcel
title: By place, or by label
step: An array. What counts is where a value stands.
  row parcel rope lamp
step: The first name takes index 0, and the second takes index 1.
  row parcel rope!read lamp!read
  box first string rope new
  box second string lamp new
step: An object. What counts is the label on the drawer.
  object room object beds=2 view=sea new
step: Each name opens the drawer with the same label. The object stays full.
  object room object beds=2 view=sea read
  box view string sea new
  box beds number 2 new
```

Here the picture of the parcel stops working. A real one is empty afterwards. An array or an object still has everything in it.

You do not want the first one? Leave its place empty, and keep the comma.

```widget predict id=skip-one
title: A lonely comma
prompt: What does this print?
code:
  const keys = ['attic', 'cellar']
  const [, second] = keys
  console.log(second)
option: attic
  why: The comma stands behind an empty place. That place belongs to attic.
option: cellar (x)
  why: Yes. The first place is skipped.
option: undefined
  why: There is a second key.
```

```widget cell id=lift-report
title: Two facts about the lift
task: Take works and floors out of lift in one line. Then print both with one console.log, works first.
code:
  const lift = {
    floors: 3, works: true
  }
  console.log(lift.works)
expect: true 3
key:
  const lift = {
    floors: 3, works: true
  }
  const { works, floors } = lift
  console.log(works, floors)
accept: const lift = { floors: 3, works: true }; const { floors, works } = lift; console.log(works, floors)
accept: const lift = { floors: 3, works: true }; const { floors, works } = lift; console.log(`${works} ${floors}`)
reject: const lift = { floors: 3, works: true }; const [works, floors] = lift; console.log(works, floors)
reject: const lift = { floors: 3, works: true }; const { a, b } = lift; console.log(a, b)
reject: const lift = { floors: 3, works: true }; const { works, floors } = lift; console.log(floors, works)
reject: const lift = { floors: 3, works: true }; const works, floors = lift; console.log(works, floors)
reject: const lift = { floors: 3, works: true }; { works, floors } = lift; console.log(works, floors)
coach: \[\s*\w+\s*,\s*\w+\s*\]\s*= => An object has no places. Use curly brackets.
coach: (const|let)\s+\w+\s*,\s*\w+\s*= => Put curly brackets around the two names.
coach: (^|[\n;])\s*\{\s*\w+\s*,\s*\w+\s*\}\s*= => These boxes are new, so const goes in front.
coach: log\(\s*(works|floors)\s*\)[\s\S]*log\( => One console.log shows both: put a comma between the names.
coach: log\(\s*floors => works goes first.
coach: \{\s*(?!works|floors)[a-z_]+\s*, => The names have to be the labels: works, floors.
miss: Curly brackets with both labels, then = lift
hint: Look at the line with view and beds.
```

### Changing places

Mr Bell has the window and Mr Reed has the door, and they would like to swap. With one box after the other, that goes wrong. The first new value takes the place of the old one, and then that one is lost. In square brackets both move at once:

```js body id=swap-seats
let window_seat = 'Bell'
let door_seat = 'Reed'
;[window_seat, door_seat] =
  [door_seat, window_seat]
console.log(window_seat)
```

```output
Reed
```

And there she is, Semicolon the cat, for once at the start of a line. JavaScript would read the `[` as part of the line above, as if you wanted an element of `'Reed'`. So put a `;` in front of a line that begins with `[`, `(` or a backtick. That was the "mostly" from chapter 1.

You can now take several values out in one line. Try <<qid:js_am_04>> and <<qid:js_am_08>>.

```checkpoint
fill: tins is an object. Which bracket is missing?
  code:
    const tins = { tea: 3, jam: 1 }
    const [[1]] jam } = tins
    console.log(jam)
  output: 1
  blank: { | the bracket
  wrong: [ => Those are for an array. Look at the other end, too.
  wrong: ( => Round ones take nothing apart.
  why: An object is taken apart by label, between curly brackets.
predict: What does this print?
  code:
    let left = 1
    let right = 2
    ;[left, right] = [right, left]
    console.log(left, right)
  answer: 2 1
  wrong: 1 2 => Look at the right side. The two have changed places there.
  wrong: 2 2 => That would happen with one box after the other.
  why: The right side is ready first. Then both boxes get a new value.
choose: `const { beds } = room` has run. What is different in `room`?
  ( ) It has no beds any more | Nothing is taken away.
  ( ) It is empty | A parcel would be. This is an object.
  (x) Nothing at all | Yes. You have a new box, and room is as before.
```

## When nobody says {#ama.defaults}

"Tea, please," say most guests, and not a word about sugar. Somebody has to decide. Theo does, and he takes two lumps:

```js body id=two-lumps
function tea(guest, sugar = 2) {
  return `${guest}: ${sugar}`
}
console.log(tea('Bell', 1))
console.log(tea('Reed'))
```

```output
Bell: 1
Reed: 2
```

`sugar = 2` in the round brackets is a [[default-parameter|default value]]. It steps in when a call says nothing about the sugar. If the call does say something, the default is not used. So one function serves both kinds of guest, and the calls stay short.

It need not be a plain number. A whole sum may stand there, and it is worked out at each call that needs it. Arguments fill the boxes from left to right. So put the parameters with a default at the end, where a call can leave them out.

### Nothing, and nothing on purpose

Mr Reed has left the line on his card blank. Mrs Pettigrew has written "NONE" on hers, and underlined it. That is not the same.

For the second kind JavaScript has the value [[null-value|null]]. It means: empty, on purpose. `undefined` means that nobody has said anything. The default steps in for `undefined` only. It leaves `null`, 0 and an empty text alone, because somebody has spoken. You will meet `null` again when a function has looked for something, and wants to say that there is none.

```widget scene id=nothing-said
title: Who decides about the sugar?
step: tea('Bell', 1). He has said it, so 1 it is.
  expr tea('Bell', {1})
  frame tea guest=Bell sugar=1 new
step: tea('Reed'). The second box would be undefined.
  expr tea({'Reed'})
  frame tea guest=Reed sugar=undefined new
step: Now the default steps in.
  expr sugar = {2}
  frame tea guest=Reed sugar=2 write
step: tea('Pettigrew', null). That is an answer, so the default stays out.
  expr tea('Pettigrew', {null})
  frame tea guest=Pettigrew sugar=null new
```

```widget predict id=said-or-not
title: Two strange orders
prompt: What does this print?
code:
  const tea = (sugar = 2) =>
    `${sugar} lumps`
  console.log(tea(undefined))
  console.log(tea(null))
option: 2 lumps ⏎ null lumps (x)
  why: Yes. The default steps in for undefined, and not for null.
option: undefined lumps ⏎ null lumps
  why: For undefined the default steps in.
option: 2 lumps ⏎ 2 lumps
  why: null is an answer.
```

```widget cell id=three-knocks
title: Knock, knock
task: If nobody gives a number, Igor knocks 3 times. Give knocks a default value.
code:
  function wake(knocks) {
    return `Knock ${knocks} times`
  }
  console.log(wake())
  console.log(wake(1))
expect:
  Knock 3 times
  Knock 1 times
key:
  function wake(knocks = 3) {
    return `Knock ${knocks} times`
  }
  console.log(wake())
  console.log(wake(1))
accept: const wake = (knocks = 3) => `Knock ${knocks} times`; console.log(wake()); console.log(wake(1))
accept: function wake(knocks) { const n = knocks === undefined ? 3 : knocks; return `Knock ${n} times` } console.log(wake()); console.log(wake(1))
reject: function wake(knocks) { knocks = 3; return `Knock ${knocks} times` } console.log(wake()); console.log(wake(1))
reject: function wake(knocks) { return `Knock 3 times` } console.log(wake()); console.log(wake(1))
reject: function wake(knocks: 3) { return `Knock ${knocks} times` } console.log(wake()); console.log(wake(1))
reject: function wake(knocks) { return `Knock ${knocks} times` } console.log(wake(3)); console.log(wake(3))
reject: function wake(3) { return `Knock ${knocks} times` } console.log(wake()); console.log(wake(1))
coach: ^(?=[\s\S]*=\s*3)[\s\S]*knocks\s*(={2,3}|[!<>]=*)\s*1\b => That is better English than the task asks for. Here it wants: Knock 1 times
coach: \{\s*knocks\s*=\s*3 => Now it is always 3.
coach: \(\s*knocks\s*(===?|:)\s*3 => A single = gives the default.
coach: \(\s*3\s*\)\s*\{ => The name stays: knocks = 3
coach: wake\(\s*3\s*\) => Leave the calls alone.
coach: Knock 3 => Then the 1 is ignored.
coach: ["']3 => The 3 takes no quote marks.
miss: The default goes into the round brackets, behind knocks.
hint: Look at the sugar.
```

Once is enough for a deep sleeper, but "1 times" is not English. You know how to repair that: `? :`. The page will then say Not yet, because the task is written in bad English. You know better.

You can now write functions that can cope with silence. <<qid:js_am_07>> needs one.

```checkpoint
predict: What does this print?
  code:
    const tea = (sugar = 2) => sugar
    console.log(tea(0))
  answer: 0
  wrong: 2 => 0 is an answer, too.
  why: The default steps in for undefined only.
choose: When is a default value worked out?
  ( ) Once, when the page loads | It does not wait in a drawer.
  ( ) At each call, needed or not | Not when the caller gives a value.
  (x) At each call that needs it | Yes, new every time.
choose: What is the difference between `null` and `undefined`?
  (x) null is empty on purpose, undefined means nobody said | Yes. NONE on the card, and a line left blank.
  ( ) There is none | Ask with ===, and you get false.
```

## Two boxes, one corridor {#ama.spread}

Igor needs the list of guests for the night. "Take this one," says Mabel, and turns the sheet a little so that he can see it too. Now two people have one list between them, and both have a pencil.

```js body id=one-list
const tonight = ['Bell']
const igors = tonight
igors.push('Reed')
console.log(tonight.length)
```

```output
2
```

[[array-push|push]] adds an element at the end of an array. Igor adds Mr Reed to his list, and Mabel's list has grown as well. How?

A whole corridor does not fit in a box. The box only holds the way to it. `const igors = tonight` copies the way, and not the corridor. Now two boxes lead to the same place. This is a [[shared-reference|shared reference]]. The same happens when you hand an array to a function.

And what about `const`? It guards the box, so `tonight` will always lead to this corridor. In the corridor, people may come and go. Values that can change like that are called [[mutable]]. Arrays and objects are. Numbers and texts are not. Nobody can push anything into a 7.

### A list of his own

Three dots hand out the elements of an array, one by one. This is called [[spread]]. Put them in square brackets, and you have a new array:

```js body id=own-list
const tonight = ['Bell']
const igors = tonight
igors.push('Reed')
const fresh = [...tonight]
fresh.push('Pettigrew')
console.log(tonight.length)
```

```output
2
```

```widget scene id=two-names
title: Who writes on which list?
step: One corridor. The box tonight leads to it.
  label tonight -> list_1 new
  row list_1 Bell
step: Only the way is copied. Two boxes, one corridor.
  label tonight -> list_1
  label igors -> list_1 new
  row list_1 Bell
step: Igor pushes. Whoever looks through tonight finds Reed as well.
  label tonight -> list_1
  label igors -> list_1
  row list_1 Bell Reed!new
step: Square brackets make a new corridor. The three dots fill it.
  label tonight -> list_1
  label igors -> list_1
  row list_1 Bell!read Reed!read
  label fresh -> list_2 new
  row list_2 Bell!new Reed!new
step: From here on, fresh goes its own way.
  label tonight -> list_1
  label igors -> list_1
  row list_1 Bell Reed
  label fresh -> list_2
  row list_2 Bell Reed Pettigrew!new
  screen 2
```

You can spread several arrays into the same square brackets, and put single values beside them.

```widget cell id=whole-menu
title: Three courses
task: Make one array out of starters, the text 'fish' and puddings, in this order. Print it.
code:
  const starters = ['soup']
  const puddings = ['pie', 'figs']
  console.log(starters)
expect: ["soup","fish","pie","figs"]
key:
  const starters = ['soup']
  const puddings = ['pie', 'figs']
  console.log([...starters,
    'fish', ...puddings])
accept: const starters = ['soup']; const puddings = ['pie', 'figs']; const menu = [...starters, 'fish']; menu.push(...puddings); console.log(menu)
accept: const starters = ['soup']; const puddings = ['pie', 'figs']; starters.push('fish'); console.log([...starters, ...puddings])
reject: const starters = ['soup']; const puddings = ['pie', 'figs']; console.log([starters, 'fish', puddings])
reject: const starters = ['soup']; const puddings = ['pie', 'figs']; console.log(starters + 'fish' + puddings)
reject: const starters = ['soup']; const puddings = ['pie', 'figs']; console.log(...starters, 'fish', ...puddings)
reject: const starters = ['soup']; const puddings = ['pie', 'figs']; console.log([...starters, fish, ...puddings])
reject: const starters = ['soup']; const puddings = ['pie', 'figs']; console.log([...starters, ...puddings, 'fish'])
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: starters\s*\+ => + makes a text out of it all.
coach: ,\s*fish\s*, => fish is a text, so it needs quote marks.
coach: log\(\s*(\.\.\.|starters\s*,) => They need square brackets around them.
coach: (^|[;\n])\s*starters\.concat\([\s\S]*log\(\s*starters\s*\) => concat makes a new array, and nobody kept it.
coach: [\[,]\s*(starters|puddings)\b|push\(\s*puddings\b => That puts an array into the array. The three dots are missing.
coach: puddings\s*,\s*["']fish => The fish comes before the pudding.
coach: (const|let|var)\s+\w+\s*=\s*\[\s*\.\.\.[\s\S]*log\(\s*starters\s*\) => That is the first course alone. Print the new array.
coach: ^(?![\s\S]*(\.\.\.|starters\s*(\.|\[)))[\s\S]*log\(\s*starters\s*\) => That is the first course alone. Open new square brackets, and put all three in.
coach: ^(?![\s\S]*[Ff]ish) => And the fish?
miss: In square brackets: starters, the fish, puddings. The arrays take three dots.
hint: ...starters is the first part.
```

### Only the top layer

One warning. The spread makes a [[shallow-copy|shallow copy]], which means one level deep. If the elements are objects, you get two corridors with the same cabinets in them. Put a new value in a drawer of one, and the other shows it too:

```js body id=same-cabinet
const rooms = [{ beds: 2 }]
const copy = [...rooms]
copy[0].beds = 3
console.log(rooms[0].beds)
```

```output
3
```

For a list of numbers or texts, one level is all there is, and the dots are enough.

You can now tell a copy from a second name. <<qid:js_am_06>> joins two arrays.

```checkpoint
predict: What does this print?
  code:
    const keys = ['attic']
    const spare = keys
    spare.push('gate')
    console.log(keys.length)
  answer: 2
  wrong: 1 => keys and spare lead to the same array.
  why: There is one array with two names.
choose: `bells` was made with `const`. What does it protect?
  (x) The box, so it always leads to this array | Yes. The array can change.
  ( ) The array, so nothing can be added | push works, as you saw.
  ( ) Nothing | Try to give bells a new value, and the program stops.
spot: Sunday has a cake, and the weekday menu should still have 2 dishes. This prints 3. Which line is to blame?
  code:
    const menu = ['eggs', 'toast']
    const sunday = menu
    sunday.push('cake')
    console.log(menu.length)
  answer: 2
  why: Here = makes a second name for the same array, and not a copy.
  why 3: The push is right. But whose array is it?
  because: wrong result
  output: 2
  fixed: const sunday = [...menu]
```

## Building a list from nothing {#ama.building}

You remember that the lift has a button too many. Mabel has begun to dream about it. A third floor, with six rooms! And with numbers like 301, as they have in the big hotels. She will need arrays for that, and has nothing to put in them yet.

[[array-from-length|Array.from]] builds an array of a given length:

```js body id=six-rooms
const beds = Array.from(
  { length: 6 }, () => 2)
console.log(beds.length)
console.log(beds[5])
```

```output
6
2
```

You hand it two things. The first is an object with a single drawer, `length`. It says how many places there will be. The second is a function. `Array.from` calls it once for each place, and stores what comes back.

So far every place gets the same. If each one should get its own value, let your function take the index. It comes second, as it does in `map`. The first argument is the element. Nothing is there yet, so that one is `undefined`.

```widget predict id=four-tens
title: Built by rule
prompt: What does this print?
code:
  const steps = Array.from(
    { length: 4 },
    (_, i) => i * 10)
  console.log(steps[3])
option: 40
  why: The fourth one has index 3.
option: undefined
  why: The array has 4 places, and 3 is the last index.
option: 30 (x)
  why: Yes. The array is 0, 10, 20, 30.
```

`_` is a name like any other. People use it to say: something comes in here, and I am not going to use it.

```widget cell id=third-floor
title: Six doors in a dream
task: Number the rooms of the third floor, from 301 to 306. Change the function.
code:
  const doors = Array.from(
    { length: 6 }, (_, i) => i)
  console.log(doors)
expect: [301,302,303,304,305,306]
key:
  const doors = Array.from(
    { length: 6 }, (_, i) => 301 + i)
  console.log(doors)
accept: const doors = Array.from({ length: 6 }, (_, i) => i + 1 + 300); console.log(doors)
accept: const doors = []; for (let i = 301; i <= 306; i++) { doors.push(i) } console.log(doors)
reject: const doors = Array.from({ length: 6 }, (_, i) => 300 + i); console.log(doors)
reject: const doors = Array.from({ length: 6 }, (_, i) => 301); console.log(doors)
reject: const doors = Array.from({ length: 6 }, (_, i) => _ + 301); console.log(doors)
reject: const doors = Array.from({ length: 306 }, (_, i) => 301 + i); console.log(doors)
reject: const doors = Array.from({ length: 6 }, i => 301 + i); console.log(doors)
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: length:\s*(?!6\b)\d => There are 6 rooms. Leave the length.
coach: =>\s*\{(?![^}]*return) => With curly brackets you need return.
coach: \(\s*i\s*(,\s*_\s*)?\)\s*=>|,\s*i\s*=> => The index comes second: (_, i)
coach: =>\s*_|\+\s*_ => _ holds undefined. The index is i.
coach: =>\s*30\d\s*\) => Now every door has the same number. Use i as well.
coach: 300 => The first i is 0. That gives a room 300.
coach: ["'`]30 => A number, without quote marks.
miss: The first index is 0, and there you want 301.
hint: 301 plus something.
```

### One lamp

Behind the desk hangs the key board, with a row of hooks and a lamp above each. When a guest rings, one lamp lights up. The others stay dark. Here are the first five:

```widget scene id=one-lamp
title: Who is ringing?
step: Five lamps, from 0 to 4. All is quiet.
  grid board 1x5
step: Somebody rings. Lamp 2 lights up.
  grid board 1x5 on=2
step: In numbers: 1 for the lamp that is lit, 0 for the others.
  grid board 1x5 on=2
  row lamps 0 0 1!new 0 0
step: Another guest, another row. There is still a single 1 in it.
  grid board 1x5 on=4
  row lamps 0 0 0 0 1!new
```

Such a row is called [[one-hot]]: one is hot, the others are cold. Programs that learn like it, because it says "number 2 out of 5" in a form you can calculate with. You have everything you need to build one yourself. At each place, ask whether its index is the one that rings.

You can now build an array out of a length and a rule. <<qid:js_am_05>> wants the lamps.

```checkpoint
predict: What does this print?
  code:
    const row = Array.from(
      { length: 3 }, () => 'quiet')
    console.log(row[2])
  answer: quiet
  wrong: undefined => Three places, so index 2 is there.
  why: This function takes no notice of the index. Every place gets the same text.
choose: How many ones are there in a one-hot row of 12?
  (x) One | Yes. One lamp, and eleven dark ones.
  ( ) Twelve | Then everybody would be ringing.
choose: What does the `_` say in `(_, i) => i`?
  ( ) That a value is missing here | A value does come in, even if it is undefined.
  (x) I am not going to use this one | Yes. It is a name, and a polite sign to the reader.
  ( ) That the function starts later | It has nothing to do with time.
```

## Recap {#ama.recap}

Twelve rooms no longer mean twelve lines.

- A loop asks before every round: <<sec:javascript:ama.loops|Doing it again>>.
- The best so far starts with the first element: <<sec:javascript:ama.best|Finding the loudest room>>.
- Curly brackets need a `return`: <<sec:javascript:ama.arrows|Short functions with an arrow>>.
- `map` changes each one, `filter` picks: <<sec:javascript:ama.map|One for every room>>, <<sec:javascript:ama.filter|Only the ones that fit>>.
- `reduce` needs a start value: <<sec:javascript:ama.reduce|From many to one>>.
- Arrays unpack by place, objects by label: <<sec:javascript:ama.unpacking|Opening the parcel>>.
- A default steps in for `undefined`: <<sec:javascript:ama.defaults|When nobody says>>.
- `=` copies the way, `[...a]` the elements: <<sec:javascript:ama.spread|Two boxes, one corridor>>. `Array.from` builds: <<sec:javascript:ama.building|Building a list from nothing>>.

Now try <<qid:js_am_01>>, <<qid:js_am_04>> and <<qid:js_am_06>>.
