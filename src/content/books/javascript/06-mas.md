## One egg at a time {#mas.generators}

The hotel owns an egg cooker with room for one egg. You press the button, and out comes an egg. Then the machine waits, for a minute or for a week, until somebody presses again. It does not cook ahead. That would only make cold eggs.

An ordinary function hands back one value, and is done. There is another kind, which hands out one value and waits until you want the next. It is called a [[generator]]:

```js body id=cooker-code
function* cook() {
  yield 'soft'
  yield 'hard'
}
const cooker = cook()
console.log(cooker.next().value)
console.log(cooker.next().value)
```

```output
soft
hard
```

Two things are new. The star behind `function` says that this is a generator. And [[yield]] hands out a value and stops there, with everything still in place.

Calling `cook()` cooks nothing. You get the machine, and not one line of the body has run. The button is `next()`. It lets the body run up to the next `yield`. What comes out is a small object with two drawers: `value`, and `done`, which says whether the work is over.

```widget scene id=egg-cooker follows=cooker-code
title: Press, and wait
step: The call only builds the machine. The body has not begun.
  line: 5
  tile cook "not begun" new
step: The first next() starts it.
  line: 6
  tile cook "runs to soft"
step: At the first yield, out comes soft. The body sleeps right there.
  line: 6
  tile cook "asleep at soft"
  screen soft
step: The second next() wakes it. It goes on where it stood.
  line: 7
  tile cook "runs to hard"
step: Out comes hard, and it sleeps again.
  line: 7
  tile cook "asleep at hard"
  screen hard
step: One more next() would find no yield. Then done is true.
  line: 7
  tile cook "done"
  screen hard
```

### Let a loop press the button

Something that hands out values through `next()` is an [[iterator]]. A generator gives you one that `for...of` can use. The loop presses for you until `done` is true. So do the three dots: `[...cook()]` gives you `["soft","hard"]`.

An empty machine stays empty. If you want the eggs once more, call `cook()` again for a new machine.

```widget predict id=second-helping
title: Second helping
prompt: What does this print?
code:
  function* cook() {
    yield 1
    yield 2
  }
  const cooker = cook()
  console.log([...cooker])
  console.log([...cooker])
option: [1,2] ⏎ [1,2]
  why: The second line asks the same machine.
option: [1,2] ⏎ [] (x)
  why: Yes. It has nothing left to give.
```

A generator works only when it is asked. Programmers call that lazy, and mean it as praise. So its body may even go on for ever. This one never runs out of rooms. It is the loop outside that has had enough, and `break` is the word for leaving it. Without the `break`, the page would have to stop the program for you.

```widget cell id=dream-again
title: That dream again
task: Mabel still dreams of a third floor. Print its first four rooms: 301, 302, 303 and 304.
code:
  function* rooms() {
    let n = 1
    while (true) {
      yield n
      n += 1
    }
  }
  for (const n of rooms()) {
    if (n > 2) {
      break
    }
    console.log(n)
  }
expect:
  301
  302
  303
  304
key:
  function* rooms() {
    let n = 301
    while (true) {
      yield n
      n += 1
    }
  }
  for (const n of rooms()) {
    if (n > 304) {
      break
    }
    console.log(n)
  }
accept: function* rooms() { let n = 301; while (true) { yield n; n += 1 } } for (const n of rooms()) { console.log(n); if (n === 304) { break } }
accept: function* rooms() { let n = 1; while (true) { yield n; n += 1 } } for (const n of rooms()) { if (n > 4) { break } console.log(300 + n) }
reject: function* rooms() { let n = 301; while (true) { yield n; n += 1 } } for (const n of rooms()) { if (n > 2) { break } console.log(n) }
reject: function* rooms() { let n = 301; while (true) { yield n; n += 1 } } for (const n of rooms()) { if (n >= 304) { break } console.log(n) }
coach: 301[\s\S]*n\s*>\s*2\b => 301 is above 2 at once. Move the end too.
coach: >=\s*304 => That leaves before 304.
miss: Two numbers have to change: the first room and the end.
hint: The last room to print is 304.
```

```widget spot id=no-star
title: One sign short
prompt: JavaScript cannot read this program. Which line lacks something?
code:
  function cook() {
    yield 1
    yield 2
  }
answer: 1
why: Without the star it is an ordinary function, and yield 1 makes no sense there.
because: stops elsewhere
fixed: function* cook() {
```

You can now write a function that hands out values one by one, and waits in between. Try <<qid:js_mas_01>>.

```checkpoint
choose: `cook` is a generator. What does the call `cook()` run?
  ( ) All of its body | It waits to be asked.
  ( ) The body up to the first yield | That is the first next().
  (x) Nothing of its body | Yes. You get the machine.
predict: What does this print?
  code:
    function* cook() {
      yield 'soft'
    }
    const cooker = cook()
    cooker.next()
    console.log(cooker.next().value)
  answer: undefined
  wrong: soft => That came out at the first next().
  why: There is only one egg. After that, value is undefined.
choose: Why may a generator have a loop without end?
  (x) It works only when somebody asks | Yes. In between, it sleeps.
  ( ) JavaScript stops it after a while | It has no such limit.
  ( ) It is very quick | There is no end to the values.
```

## The doorman {#mas.proxy}

For one summer the Grand Pigeon had a doorman. Guests put their questions to him, and he looked inside. He was too proud to say undefined. "We have no pool, sir. We have the sea."

First you need the question he asks himself. `in` tells you whether an object has a drawer with this label:

```js body id=ask-in
const hotel = { rooms: 12 }
console.log('rooms' in hotel)
console.log('pool' in hotel)
```

```output
true
false
```

The label is a text, so it takes quote marks. The [[in-operator|in operator]] has one surprise. `'toString' in {}` is true, although the object looks empty. Every ordinary object comes with a few methods that it inherits. If you want to leave those out, ask with `Object.hasOwn(hotel, 'pool')`.

### He answers for the hotel

A [[proxy]] is a doorman in front of an object. You build him with two things: the object behind him, and an object with his rules.

```js body id=doorman-code
const hotel = { rooms: 12 }
const doorman = new Proxy(hotel, {
  get(inside, key) {
    if (key in inside) {
      return inside[key]
    }
    return `We have no ${key}`
  }
})
console.log(doorman.rooms)
console.log(doorman.pool)
```

```output
12
We have no pool
```

The rule called `get` is written like a method in a class. It is for reading, and JavaScript runs it each time somebody reads a drawer through the doorman. It hands over the object behind him, and the label as a text. What the rule returns is the answer. Such a rule is called a [[proxy-trap|trap]], because it catches the question on its way.

```widget scene id=doorman
title: Two questions at the door
step: He stands in front, and hotel is behind him.
  tile doorman "one rule: get" new
  object hotel object rooms=12
step: Somebody asks for rooms. The question stops at the doorman.
  expr doorman.{rooms}
  tile doorman "rooms?" read
  object hotel object rooms=12
step: He looks inside, and hands out what he finds.
  tile doorman "found it"
  object hotel object rooms=12 read
  screen 12
step: Now somebody asks for a pool.
  expr doorman.{pool}
  tile doorman "pool?" read
  object hotel object rooms=12
step: No such drawer. So he answers himself.
  tile doorman "his own words"
  object hotel object rooms=12
  screen We have no pool
```

There are rules for other things too: `set` for storing, `has` for `in`, and more. For whatever he has no rule, he steps aside. Then it goes straight through to the object.

```widget predict id=through-the-door
title: A doorman without rules
prompt: What does this print?
code:
  const hotel = { rooms: 12 }
  const doorman =
    new Proxy(hotel, {})
  doorman.rooms = 13
  console.log(hotel.rooms)
option: 12
  why: Has he a hotel of his own?
option: 13 (x)
  why: Yes. He has no rule for storing, so the 13 goes through to the hotel.
option: undefined
  why: The drawer is there. But what is in it now?
```

What is it good for? A default answer, a note of who asked for what, or a check before something is stored. But a proxy is no copy, and it is no safe either. The hotel has a back door. Whoever has `hotel` itself walks past the doorman.

```widget cell id=guest-book
title: Who is in room 9?
task: Teach desk a better answer. For a guest who is not in the book, it says 'no such guest'.
code:
  const book = { Bell: 9 }
  const desk = new Proxy(book, {
    get(inside, guest) {
      return inside[guest]
    }
  })
  console.log(desk.Bell)
  console.log(desk.Smith)
expect:
  9
  no such guest
key:
  const book = { Bell: 9 }
  const desk = new Proxy(book, {
    get(inside, guest) {
      if (guest in inside) {
        return inside[guest]
      }
      return 'no such guest'
    }
  })
  console.log(desk.Bell)
  console.log(desk.Smith)
accept: const book = { Reed: 4, Bell: 9 }; const desk = new Proxy(book, { get(inside, guest) { return inside[guest] || 'no such guest' } }); console.log(desk.Bell); console.log(desk.Smith)
reject: const book = { Reed: 4, Bell: 9 }; const desk = new Proxy(book, { get(inside, guest) { return 'no such guest' } }); console.log(desk.Bell); console.log(desk.Smith)
reject: const book = { Reed: 4, Bell: 9 }; const desk = new Proxy(book, { get(inside, guest) { if ('guest' in inside) { return inside[guest] } return 'no such guest' } }); console.log(desk.Bell); console.log(desk.Smith)
reject: const book = { Reed: 4, Bell: 9 }; const desk = new Proxy(book, { get(inside, guest) { if (guest in desk) { return inside.guest } return 'no such guest' } }); console.log(desk.Bell); console.log(desk.Smith)
coach: ["']guest["']\s+in => In quote marks it asks for a drawer called guest.
coach: inside\.guest => The label is in a box, so: inside[guest]
coach: ^(?![\s\S]*no such guest) => The words are: no such guest
miss: First ask whether guest is in inside. Then there are two answers.
hint: Look at the rule of the doorman.
```

You can now put a doorman in front of an object, and let him answer. <<qid:js_mas_02>> wants another answer from him.

```checkpoint
choose: A doorman has only a rule for `get`. Somebody stores a value through him. What happens?
  ( ) An error | He has nothing against it.
  ( ) He keeps the value for himself | He has no drawers of his own.
  (x) It goes through to the object | Yes. Without a rule he steps aside.
choose: What is behind a proxy?
  (x) The object itself | Yes. Whoever has it can go around the doorman.
  ( ) A copy of the object | Then a change through him would not reach it.
  ( ) A locked copy | Neither a copy nor locked.
predict: What does this print?
  code:
    const room = {}
    console.log('toString' in room)
  answer: true
  wrong: false => But what comes with every ordinary object?
  why: toString is inherited, and in looks there too.
```

## The egg carton {#mas.typed-arrays}

An ordinary array is a patient thing. It takes texts next to numbers, and it grows when you push. An egg carton is stricter. It has twelve places, they are all the same size, and an umbrella does not fit.

JavaScript has such cartons for numbers. They are called [[typed-array|typed arrays]]. This one is a favourite in machine learning:

```js body id=carton-code
const carton =
  new Float32Array(12)
carton[0] = 0.5
carton[1] = 0.1
console.log(carton[11])
console.log(carton[1])
```

```output
0
0.10000000149011612
```

A new carton is full of zeros. Its length is fixed, and there is no `push`. If you write past the end, nothing is stored, and you hear no complaint.

If you have the numbers already, hand over an array: `new Float32Array([3, 5])`. Mind the brackets. `new Float32Array(3)` has three places, and `new Float32Array([3])` has one place with a 3 in it.

### What the small size costs

Memory is counted in bytes, and a byte is 8 bits. A number in JavaScript normally takes 8 bytes. In a `Float32Array` it gets 4. That makes 32 bits, hence the name. A picture or a language model has millions of numbers, and half the room is a good offer.

The price is a little precision. You know the lift that stops only at certain points. With 4 bytes there are fewer stops, so a number is moved to the nearest one. 0.5 has a stop of its own. 0.1 does not, and comes out a little different. This is [[float32-rounding|rounding to 32 bits]].

```widget scene id=carton follows=carton-code
title: 0.1 goes into the carton
step: Twelve places of 4 bytes, so 48 bytes. Here are the first three.
  line: 2
  row carton 0 0 0
step: 0.5 fits exactly.
  line: 3
  row carton 0.5!write 0 0
step: 0.1 is moved to the nearest stop, a tiny bit higher.
  line: 4
  row carton 0.5 0.1+!write 0
step: Out comes what was stored, not what you typed.
  line: 6
  row carton 0.5 0.1+!read 0
  screen 0.10000000149011612
```

`Math.fround(n)` shows what a number would become in there.

```widget predict id=which-fits
title: Which one fits?
prompt: What does this print?
code:
  const half = Math.fround(0.5)
  const tenth = Math.fround(0.1)
  console.log(half === 0.5)
  console.log(tenth === 0.1)
option: true ⏎ true
  why: 0.1 has no stop of its own.
option: true ⏎ false (x)
  why: Yes. A half fits exactly, and a tenth does not.
```

Is it faster too? Sometimes. What you can count on is the size.

```widget cell id=half-steps
title: Half steps
task: Fill the carton with 0, 0.5, 1, 1.5, 2 and 2.5. The last two lines then print 2.5 and the size in bytes.
code:
  const carton =
    new Float32Array(6)
  for (let i = 0; i < 6; i++) {
    carton[i] = i
  }
  console.log(carton[5])
  console.log(carton.length)
expect:
  2.5
  24
key:
  const carton =
    new Float32Array(6)
  for (let i = 0; i < 6; i++) {
    carton[i] = i / 2
  }
  console.log(carton[5])
  console.log(carton.byteLength)
accept: const carton = new Float32Array(6); for (let i = 0; i < 6; i++) { carton[i] = i * 0.5 } console.log(carton[5]); console.log(carton.length * 4)
reject: const carton = new Float32Array(6); for (let i = 0; i < 6; i++) { carton[i] = i / 2 } console.log(carton[5]); console.log(carton.length)
reject: const carton = new Float32Array(6); for (let i = 0; i < 6; i++) { carton[i] = i + 0.5 } console.log(carton[5]); console.log(carton.length * 4)
reject: const carton = new Float32Array(6); for (let i = 0; i < 6; i++) { carton[i] = i / 2 } console.log(carton[5]); console.log(carton.length * 8)
coach: \+\s*0?\.5 => Place 0 should hold 0. Take half of i.
coach: ^(?![\s\S]*\]\s*[*/]=)[\s\S]*=\s*i\s*[;\n}] => i goes in whole steps. Take half.
coach: log\(\s*carton\.length\s*\) => That counts places. Each has 4 bytes.
miss: Half of i in the loop, and 4 bytes for each place below.
hint: carton.byteLength also knows the size.
```

You can now store many numbers in a small space, and say what that costs. <<qid:js_mas_03>> wants such a carton back.

```checkpoint
choose: What is in a new `Float32Array(12)`?
  ( ) Nothing, so undefined | That is the way of an ordinary array.
  ( ) One number, 12 | That would be with square brackets inside.
  (x) Twelve zeros | Yes. All places are there from the start.
choose: How do you add a thirteenth place to it?
  (x) You cannot | Yes. Make a larger one, and copy the numbers.
  ( ) With `push` | There is no push here.
  ( ) By writing to `carton[12]` | That is past the end. It is ignored.
choose: How many bytes do 1000 places of a `Float32Array` take?
  ( ) 1000 | One place has more than one byte.
  (x) 4000 | Yes. 4 for each.
  ( ) 8000 | That is the size of an ordinary number.
```

## Asking Igor twice {#mas.wrapping}

How many stairs is it to room 7? Igor does not know, so he goes and counts. It takes him a while. Ask him again tomorrow, and he says 21 without getting up. Bottles he keeps in his head. For stairs he has left himself a note.

### The key board

It hangs on the key board behind the desk. You know its lamps, and today we need its hooks. Under each room number hangs what belongs to it. In JavaScript that is a [[map-object|Map]]. It has nothing to do with the `map` of an array.

```js body id=board-code
const board = new Map()
board.set(7, 21)
console.log(board.has(7))
console.log(board.get(7))
console.log(board.get(9))
```

```output
true
21
undefined
```

`set` hangs something up, `has` asks whether anything is there, and `get` hands it to you. Why not take an object? The label of a drawer is a text. The key of a Map may be any value, also a number or an object. But two objects are two keys, even when they look alike.

### Igor remembers

Now the porter himself. `count` is the slow way, and `stairs_to` looks at the board first:

```js item id=igor
const board = new Map()
function count(room) {
  console.log('Counting...')
  return room * 3
}
function stairs_to(room) {
  if (!board.has(room)) {
    board.set(room, count(room))
  }
  return board.get(room)
}
```

```js body id=ask-twice uses=igor
console.log(stairs_to(7))
console.log(stairs_to(7))
```

```output
Counting...
21
21
```

He counted once and answered twice. The caller does not notice, apart from the wait. To keep answers like this is called [[memoisation]], from the word memo. It suits functions that give the same answer to the same question, every time. "What time is it?" is no such question.

```widget scene id=key-board
title: The second question is cheap
step: Somebody asks for room 7. The board is empty.
  expr {stairs_to(7)}
  tile board "empty" read
step: So the slow function has to go.
  expr {count(7)}
  tile board "empty"
  tile count "on the stairs" new
  screen Counting...
step: It comes back, and the 21 goes on the board.
  tile board "7 => 21" write
  tile count "back again"
step: From there it is handed over.
  tile board "7 => 21" read
  tile count "resting"
  screen 21
step: The same question again. Now the board knows.
  expr {stairs_to(7)}
  tile board "7 => 21" read
  tile count "resting"
step: 21, at once. Nobody has climbed any stairs.
  tile board "7 => 21"
  tile count "resting"
  screen 21
```

```widget predict id=how-often
title: Five questions
prompt: What does this print?
given:
  const board = new Map()
  let walks = 0
  function count(room) {
    walks += 1
    return room * 3
  }
  function stairs_to(room) {
    if (!board.has(room)) {
      board.set(room, count(room))
    }
    return board.get(room)
  }
code:
  stairs_to(7)
  stairs_to(4)
  stairs_to(7)
  stairs_to(4)
  stairs_to(9)
  console.log(walks)
option: 1
  why: The board knows one room then, not all.
option: 3 (x)
  why: Yes. Once each for 7, 4 and 9.
option: 5
  why: That would be without the board.
```

Ask with `has`, and not with the value itself. To the bar it is 0 stairs, and 0 counts as false:

```widget spot id=to-the-bar
title: Zero stairs
prompt: The answer is on the board. Why does this walk all the same?
code:
  const board = new Map()
  board.set('bar', 0)
  if (board.get('bar')) {
    console.log('I know that')
  } else {
    console.log('I will count')
  }
answer: 3
why: get gives 0, and 0 counts as false. has asks whether anything is there.
because: wrong result
output: I know that
fixed: if (board.has('bar')) {
```

### A coat for any function

You can put something around a function without touching it. Hand it to another function, and get a new one back:

```js body id=with-bell
function belled(work) {
  return n => {
    console.log('Ding')
    return work(n)
  }
}
const twice = belled(n => n * 2)
console.log(twice(4))
```

```output
Ding
8
```

`belled` is a [[wrapper-function|wrapper]], a function that puts a coat around another one. Whoever calls `twice` still gets the right number, and hears a bell as well. The new function rings and then calls the old one, which it still holds on to. That is the closure of <<sec:javascript:int.closures|the porter who remembers>>.

```widget cell id=numbered
title: Number the calls
task: Let the coat count. The screen should show 'Call 1' and then 'Call 2'.
code:
  function counted(work) {
    return n => {
      console.log('Call')
      return work(n)
    }
  }
  const twice =
    counted(n => n * 2)
  twice(4)
  twice(5)
expect:
  Call 1
  Call 2
key:
  function counted(work) {
    let calls = 0
    return n => {
      calls += 1
      console.log(`Call ${calls}`)
      return work(n)
    }
  }
  const twice =
    counted(n => n * 2)
  twice(4)
  twice(5)
accept: let calls = 0; function counted(work) { return n => { calls++; console.log('Call ' + calls); return work(n) } } const twice = counted(n => n * 2); twice(4); twice(5)
reject: function counted(work) { return n => { let calls = 0; calls += 1; console.log(`Call ${calls}`); return work(n) } } const twice = counted(n => n * 2); twice(4); twice(5)
reject: function counted(work) { return n => { console.log(`Call ${n}`); return work(n) } } const twice = counted(n => n * 2); twice(4); twice(5)
coach: =>\s*\{\s*let => That box is made anew at each call.
coach: ["']Call \$\{ => A hole needs backticks at the ends.
coach: \$\{n\}|\+\s*n\b => n is what was handed in.
miss: A let box above the return, and one more at each call.
hint: The box has to be outside the inner function.
```

You can now let a function remember, and wrap one function in another. <<qid:js_mas_04>> wants both at once.

```checkpoint
predict: What does this print?
  code:
    const board = new Map()
    board.set(4, 12)
    console.log(board.get(12))
  answer: undefined
  wrong: 4 => A Map goes from the key to the value, not back.
  why: 12 hangs there as a value. Nothing has the key 12.
choose: `{ room: 7 }` is a key in a Map. You ask with another object, `{ room: 7 }`. What do you get?
  (x) undefined | Yes. For a Map they are two keys.
  ( ) What was stored | They only look alike.
  ( ) An error | get does not complain.
choose: Which function may remember its answers?
  ( ) One that gives you the time | Old answers are wrong here.
  ( ) One that throws dice | You would get one number for ever.
  (x) One that turns nights into coins | Yes. Same question, same answer.
```

## Putting things in order {#mas.sorting}

Igor has put the bills in order: 1, 10, 11, 12, 2, 3. He looked at the first sign on each, and 1 comes before 2. In a telephone book that would be quite right. JavaScript does the same:

```js body id=like-a-phone-book
console.log([10, 9, 1].sort())
```

```output
[1,10,9]
```

Without a rule, `sort` compares the values as texts. For plain names in small letters that will do. For numbers you have to bring a rule of your own.

```js body id=own-rule
const bills = [10, 9, 1]
bills.sort((a, b) => a - b)
console.log(bills)
```

```output
[1,9,10]
```

The rule is called a [[compare-function|compare function]]. It gets two elements and gives back a number. Below zero means: a goes first. Above zero means: b goes first. Zero means that they are level, and they keep the order they had.

So `a - b` puts the small ones first, and `b - a` the large ones. You need not learn that by heart. Try it with 1 and 9.

```widget scene id=which-first
title: Two at a time
step: The rule is a - b. JavaScript picks two and asks. Which two is its own business.
  row bills 10 9 1
step: Above zero, so the second one goes first.
  row bills 9!write 10!write 1
  expr {10 - 9}
step: Above zero again. The 1 moves forward.
  row bills 9 1!write 10!write
  expr {10 - 1}
step: And once more.
  row bills 1!write 9!write 10
  expr {9 - 1}
step: Below zero. These two are right as they stand, and so is the row.
  row bills 1!read 9!read 10
  expr {1 - 9}
```

The answer has to be a number. A rule like `a > b` says only true or false, and that is not enough to tell "after" from "before".

```widget spot id=yes-or-no
title: A rule that says yes or no
prompt: In some browsers this row stays as it was. Which line is to blame?
code:
  const bills = [10, 9, 1]
  bills.sort((a, b) => a > b)
  console.log(bills)
answer: 2
why: true counts as 1 and false as 0, so never below zero.
because: wrong result
output: [1,9,10]
fixed: bills.sort((a, b) => a - b)
```

When we tried this, Firefox put the row in order, and Chrome left it alone. So a test in one browser proves little.

### It moves the furniture

`sort` does not hand you a tidy copy. It moves the elements of the array itself. This is called [[sort-in-place|sorting in place]].

```widget predict id=old-name
title: Two names again
prompt: What does this print?
code:
  const asked = [3, 1, 2]
  const tidy = asked.sort(
    (a, b) => a - b)
  console.log(asked)
option: [3,1,2]
  why: That would be so if sort made a copy.
option: [1,2,3] (x)
  why: Yes. Both names lead to the same corridor.
```

If somebody needs the old order, sort a copy: `[...asked].sort(...)`.

### The first few

Often you want only the best three. `slice(0, 3)` gives you a new array with the elements 0, 1 and 2. The second number is where it stops, and that element is not taken. This time the old array stays as it was. The word is [[array-slice|slice]], as with a cake. Sort first and then slice, and you have the [[top-k|top k]]. The k stands for how many you want.

```widget cell id=longest-stay
title: Who stays longest?
task: Sort the guests, the longest stay first.
code:
  const guests = [
    { who: 'Reed', stay: 3 },
    { who: 'Mrs P', stay: 6940 },
    { who: 'Bell', stay: 12 }
  ]
  guests.sort()
  for (const g of guests) {
    console.log(g.who)
  }
expect:
  Mrs P
  Bell
  Reed
key:
  const guests = [
    { who: 'Reed', stay: 3 },
    { who: 'Mrs P', stay: 6940 },
    { who: 'Bell', stay: 12 }
  ]
  guests.sort(
    (a, b) => b.stay - a.stay)
  for (const g of guests) {
    console.log(g.who)
  }
accept: const guests = [{ who: 'Reed', stay: 3 }, { who: 'Mrs P', stay: 6940 }, { who: 'Bell', stay: 12 }]; guests.sort((x, y) => y.stay - x.stay); for (const g of guests) { console.log(g.who) }
accept: const guests = [{ who: 'Reed', stay: 3 }, { who: 'Mrs P', stay: 6940 }, { who: 'Bell', stay: 12 }]; guests.sort((a, b) => a.stay > b.stay ? -1 : 1); for (const g of guests) { console.log(g.who) }
reject: const guests = [{ who: 'Reed', stay: 3 }, { who: 'Mrs P', stay: 6940 }, { who: 'Bell', stay: 12 }]; guests.sort((a, b) => a.stay - b.stay); for (const g of guests) { console.log(g.who) }
reject: const guests = [{ who: 'Reed', stay: 3 }, { who: 'Mrs P', stay: 6940 }, { who: 'Bell', stay: 12 }]; guests.sort((a, b) => b - a); for (const g of guests) { console.log(g.who) }
reject: const guests = [{ who: 'Reed', stay: 3 }, { who: 'Mrs P', stay: 6940 }, { who: 'Bell', stay: 12 }]; guests.sort((a, b) => b.stay > a.stay); for (const g of guests) { console.log(g.who) }
coach: =>\s*\{(?![\s\S]*return) => With curly brackets you need return.
coach: =\s*\[\s*\.\.\.guests\s*\][\s\S]*of\s+guests\b => You sorted a copy, and the loop walks along guests.
coach: sort\(\s*\) => sort needs a rule: (a, b) => ...
coach: a\.stay\s*-\s*b\.stay => That puts the shortest stay first.
coach: \bb\s*-\s*a\b(?!\s*\.) => a and b are whole guests. Take their stay.
coach: stay\s*[<>]=?\s*\w+\.stay(?!\s*\?) => That says yes or no. Use a minus.
miss: A rule with a and b, and a minus between their stays.
```

You can now sort by a rule of your own, and take the first few. <<qid:js_mas_08>> asks for more: it wants to know where they stood.

```checkpoint
choose: Which rule puts the largest number first?
  ( ) `a - b` | Try it with 1 and 9.
  (x) `b - a` | Yes. 9 - 1 is above zero, so b goes first.
  ( ) `a > b` | That is a yes or a no, and no number.
predict: What does this print?
  code:
    const keys = [7, 4, 9, 2, 5]
    console.log(keys.slice(1, 3))
  answer: [4,9]
  accept: [4, 9]
  wrong: [4,9,2] => The second number is where it stops.
  why: Index 1 and index 2.
choose: You need a sorted row, and also the old order. What do you do?
  ( ) `const tidy = asked.sort(...)` | Then both names lead to the sorted one.
  ( ) Nothing, the old order is kept | sort moves the only row there is.
  (x) `const tidy = [...asked].sort(...)` | Yes. Only the copy is sorted.
```

## The hard marker and the soft marker {#mas.normalising}

Four puddings, two judges, and up to 10 marks for each pudding. Mrs Pettigrew gives 0, 2, 2, 0. Mr Bell gives 5, 9, 9, 5. Do they disagree?

Not at all. Both like the second and the third pudding better than the others. Only their habits differ. In nineteen years no pudding has got more than 4 out of her, and he is a kind man. So take the habits out.

### Step 1: the average goes

Mr Bell gives 7 on average. Take that away from each mark:

```js body id=his-gaps
const bell = [5, 9, 9, 5]
const gaps = bell.map(n => n - 7)
console.log(gaps)
```

```output
[-2,2,2,-2]
```

These are his gaps. Their average is 0.

### Step 2: how wide?

His gaps are twice as wide as hers. Adding them up gives 0 every time. So square them first, and the minus signs are gone. The average of the squares is the [[variance]]. Its square root is the [[standard-deviation|standard deviation]], or spread for short. The three dots have nothing to do with it.

```js body id=his-spread
const tally = 4 + 4 + 4 + 4
const average = tally / 4
console.log(Math.sqrt(average))
```

```output
2
```

Many spreadsheets divide by one less, here 3, and show a little more.

### Step 3: divide

Divide each gap by the spread, and you get -1, 1, 1, -1. Do the same with Mrs Pettigrew, and you get the same row.

```widget scene id=two-markers
title: Two habits, one opinion
step: The same four puddings, two rows of marks.
  row hers 0 2 2 0
  row his 5 9 9 5
step: Her average is 1. Take it away.
  row hers -1!write 1!write 1!write -1!write
  row his 5 9 9 5
step: His average is 7. That goes too.
  row hers -1 1 1 -1
  row his -2!write 2!write 2!write -2!write
step: Both have an average of 0 now. But his gaps are wider.
  row hers -1!read 1!read 1!read -1!read
  row his -2!read 2!read 2!read -2!read
step: Her spread is 1. Dividing by 1 changes nothing.
  row hers -1 1 1 -1
  row his -2 2 2 -2
step: His spread is 2. Divide by it, and the two rows are the same.
  row hers -1 1 1 -1
  row his -1!write 1!write 1!write -1!write
```

```widget predict id=after-the-shift
title: After the shift
prompt: The average of these marks is 6. What does this print?
code:
  const marks = [1, 7, 7, 9]
  let tally = 0
  for (const n of marks) {
    tally += n - 6
  }
  console.log(tally)
option: 24
  why: That is the sum without the - 6.
option: 6
  why: The 6 is taken away each time.
option: 0 (x)
  why: Yes. Above and below cancel out.
```

In a neural network this is called [[layer-normalisation|layer normalisation]]. Each row is brought to an average of 0 and a spread of 1, so that no row is much louder than the others. If all its numbers are the same, the spread is 0, and you cannot divide by that. So real models add a tiny number to the variance first. Afterwards they often stretch and shift the row, with numbers they have learned.

```widget cell id=her-spread
title: The spread of four gaps
task: Print the spread of these four gaps: square them, take the average, then the square root.
code:
  const gaps = [-5, 1, 1, 3]
  let tally = 0
  for (const g of gaps) {
    tally += g
  }
  console.log(tally)
expect: 3
key:
  const gaps = [-5, 1, 1, 3]
  let tally = 0
  for (const g of gaps) {
    tally += g ** 2
  }
  const average = tally / 4
  console.log(Math.sqrt(average))
accept: const gaps = [-5, 1, 1, 3]; let tally = 0; for (const g of gaps) { tally += g * g } console.log((tally / gaps.length) ** 0.5)
reject: const gaps = [-5, 1, 1, 3]; let tally = 0; for (const g of gaps) { tally += g ** 2 } console.log(tally / 4)
reject: const gaps = [-5, 1, 1, 3]; let tally = 0; for (const g of gaps) { tally += g ** 2 } console.log(Math.sqrt(tally))
reject: const gaps = [-5, 1, 1, 3]; let tally = 0; for (const g of gaps) { tally += Math.sqrt(g ** 2) } console.log(tally / 4)
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: ^(?![\s\S]*(\*\*|g\s*\*\s*g|pow\()) => Square each gap first: g ** 2
coach: ^(?![\s\S]*/) => Divide by 4 before you take the root.
coach: ^(?![\s\S]*(sqrt|0?\.5)) => The square root is missing.
miss: Square, average, root. In this order.
```

You can now put rows with different habits on the same scale. <<qid:js_mas_06>> wants all three steps.

```checkpoint
choose: Four marks are all 8. What is their spread?
  (x) 0 | Yes. Nothing is above or below the average.
  ( ) 8 | That is the average.
  ( ) 1 | There is no gap at all here.
choose: Why do real models add a tiny number before they divide?
  ( ) To make the row louder | It is far too small for that.
  ( ) To round the numbers | It rounds nothing.
  (x) The spread may be 0 | Yes. Dividing by it would ruin the row.
choose: What do these steps not change?
  ( ) The average | It is 0 afterwards.
  ( ) The spread | It is 1 afterwards, or nearly.
  (x) Which pudding did best | Yes. The order of the marks stays.
```

## Words as rows of numbers {#mas.embeddings}

Next to the key board is a wall of pigeon-holes. In this hotel nobody finds that funny any more. A computer that reads sentences has such a wall too. It cannot do sums with the word eggs. So every word gets a number, and behind that number lies a row of numbers that can be worked with.

```js item id=holes
const words = {
  tea: 0, eggs: 1, toast: 2
}
const shelf = [
  [4, 0],
  [1, 5],
  [3, 2]
]
```

```js body id=look-up uses=holes
console.log(words.eggs)
console.log(shelf[1])
console.log(shelf[words.toast])
```

```output
1
[1,5]
[3,2]
```

First the word list tells you the number. Then you fetch the row at that index. The row is called an embedding, and fetching it an [[embedding-lookup|embedding lookup]]. The name is longer than the job.

```widget scene id=pigeon-holes
title: Three words, three rows
step: A sentence of three words.
  row sentence eggs toast eggs
step: The word list has a number for each.
  row sentence eggs toast eggs
  row numbers 1!new 2!new 1!new
step: Number 1 fetches the row in hole 1.
  row numbers 1!read 2 1
  tile first "[1,5]" new
step: Number 2 fetches the row in hole 2.
  row numbers 1 2!read 1
  tile first "[1,5]"
  tile second "[3,2]" new
step: Number 1 again, and the same row again.
  row numbers 1 2 1!read
  tile first "[1,5]"
  tile second "[3,2]"
  tile third "[1,5]" new
```

Where do the numbers in the holes come from? From training. A model reads a mountain of text and moves the numbers bit by bit. Words that are used alike end up with rows that are near each other.

Real models cut text into [[token|tokens]]. A token may be a word, but often it is only a piece of one. There are many thousands of them, and each row has hundreds of numbers or more.

```widget predict id=no-jam
title: A word we do not have
prompt: What does this print?
given:
  const words = { tea: 0, eggs: 1 }
  const shelf = [[4, 0], [1, 5]]
code: console.log(shelf[words.jam])
option: [4,0]
  why: Why should jam be tea? That is another breakfast.
option: undefined (x)
  why: Yes. There is no number for jam, so there is no row for it.
option: Nothing, only an error
  why: Two quiet questions, and neither stops the program.
```

```widget cell id=three-rows
title: Fetch three rows
task: Print the row of numbers for each word in order, one row to a line.
code:
  const words = {
    tea: 0, eggs: 1, ham: 2
  }
  const shelf = [
    [4, 0], [1, 5], [3, 2]
  ]
  const order =
    ['ham', 'tea', 'ham']
  for (const w of order) {
    console.log(words[w])
  }
expect:
  [3,2]
  [4,0]
  [3,2]
key:
  const words = {
    tea: 0, eggs: 1, ham: 2
  }
  const shelf = [
    [4, 0], [1, 5], [3, 2]
  ]
  const order =
    ['ham', 'tea', 'ham']
  for (const w of order) {
    console.log(shelf[words[w]])
  }
accept: const words = { tea: 0, eggs: 1, ham: 2 }; const shelf = [[4, 0], [1, 5], [3, 2]]; const order = ['ham', 'tea', 'ham']; for (const w of order) { const n = words[w]; console.log(shelf[n]) }
reject: const words = { tea: 0, eggs: 1, ham: 2 }; const shelf = [[4, 0], [1, 5], [3, 2]]; const order = ['ham', 'tea', 'ham']; for (const w of order) { console.log(shelf[w]) }
reject: const words = { tea: 0, eggs: 1, ham: 2 }; const shelf = [[4, 0], [1, 5], [3, 2]]; const order = ['ham', 'tea', 'ham']; for (const w of order) { console.log(words[shelf[w]]) }
reject: const words = { tea: 0, eggs: 1, ham: 2 }; const shelf = [[4, 0], [1, 5], [3, 2]]; const order = ['ham', 'tea', 'ham']; for (const w of order) { console.log(shelf[words.w]) }
coach: shelf\[\s*words\[\s*w\s*\]\s*\](?!\s*\[) => Right rows. Print them alone, one to a line.
coach: words\.w\b => w holds the word, so: words[w]
coach: shelf\[\s*w\s*\] => shelf wants a number. The word list has it.
coach: words\[\s*shelf => The other way round: first the number, then the row.
miss: The number is there. Use it as an index of shelf.
hint: Put words[w] between shelf[ and ].
```

### A row through a table

A table of numbers is called a matrix. Send a row through it: each row of the table meets your row, place by place, and the products are added up. That is one dot product, and one number, for each row of the table. This is [[matrix-vector|matrix times vector]]. You have seen it before: it is the committee, without the moods and without relu.

```js body id=through-the-table
const table = [
  [1, 0], [0, 2], [1, 1]
]
const row = [3, 4]
const [a, b] = row
console.log(a * 1 + b * 0)
console.log(a * 0 + b * 2)
console.log(a * 1 + b * 1)
```

```output
3
8
7
```

Three rows in the table, so three numbers come out. And your row must be as long as each row of the table, or somebody has no partner.

You can now fetch rows by number, and send one through a table. Two questions wait: <<qid:js_mas_05>> and <<qid:js_mas_09>>.

```checkpoint
choose: The same word stands twice in a sentence. What does the lookup give?
  (x) The same row twice | Yes. Same number, same hole.
  ( ) Two different rows | Both times it is the same number.
  ( ) One row | You get one for each word.
choose: A table has 5 rows with 3 numbers each. How long must the row be that you send through it?
  (x) 3 | Yes. As long as each row of the table.
  ( ) 5 | That is how many numbers come out.
  ( ) 15 | Those are all the numbers in the table.
choose: Who puts the numbers into the holes?
  ( ) Somebody types them in | There are far too many.
  ( ) They are the letters of the word | The letters play no part.
  (x) Training | Yes. Bit by bit, out of a lot of text.
```

## Guests like you {#mas.search}

A new guest has filled in the breakfast card, and wants to know who would be good company. Mabel looks for old guests with the same taste. You know three of them, in rooms 4, 7 and 9. You know every step of this already. Now they stand in one row.

```js item id=old-guests
const guests = [
  { room: 1, taste: [5, 1, 1] },
  { room: 4, taste: [4, 0, 3] },
  { room: 5, taste: [1, 0, 5] },
  { room: 7, taste: [0, 5, 1] },
  { room: 9, taste: [5, 1, 2] }
]
```

```js body id=like-you uses=old-guests
const you = [4, 1, 1]
const list = guests.map(g => ({
  room: g.room,
  gap: Math.hypot(
    g.taste[0] - you[0],
    g.taste[1] - you[1],
    g.taste[2] - you[2])
}))
list.sort((a, b) => a.gap - b.gap)
const near = list.slice(0, 2)
for (const g of near) {
  console.log(`Room ${g.room}`)
}
```

```output
Room 1
Room 9
```

Read it from the top. `map` gives every old guest a score, here the distance to you. `sort` puts the smallest distance first, because near is good. `slice` takes the first two. The loop prints the answer.

Look at what goes into `list`. Each score travels together with its room. Sort bare scores, and you would know that somebody is close, but not who.

```widget scene id=guests-like-you
title: Who is near?
step: The new guest has marked porridge 4, eggs 1 and kippers 1.
  row you 4 1 1
step: Each old guest gets a score: the distance to you. The numbers are rounded here.
  row rooms 1 4 5 7 9
  row gaps 1!new 2.2!new 5.1!new 5.7!new 1.4!new
step: Now sort. Each room moves together with its score.
  row rooms 1!read 9!read 4!read 5!read 7!read
  row gaps 1!write 1.4!write 2.2!write 5.1!write 5.7!write
step: The smallest distance stands first. That is the guest in room 1.
  row rooms 1!read 9 4 5 7
  row gaps 1!read 1.4 2.2 5.1 5.7
step: slice takes the first two.
  row rooms 1!new 9!new
  row gaps 1 1.4
step: The loop prints Room 1, and then Room 9.
  row rooms 1 9
  screen Room 9
```

Now you are the guest. Put your own marks into `you`, from 0 to 5, and run it. Then type the taste of room 7, number by number. Who comes first?

```widget cell id=your-taste
title: Who is like you?
code:
  const you = [4, 1, 1]
  const guests = [
    { room: 1, taste: [5, 1, 1] },
    { room: 4, taste: [4, 0, 3] },
    { room: 5, taste: [1, 0, 5] },
    { room: 7, taste: [0, 5, 1] },
    { room: 9, taste: [5, 1, 2] }
  ]
  const list = guests.map(g => ({
    room: g.room,
    gap: Math.hypot(
      g.taste[0] - you[0],
      g.taste[1] - you[1],
      g.taste[2] - you[2])
  }))
  list.sort(
    (a, b) => a.gap - b.gap)
  const near = list.slice(0, 2)
  for (const g of near) {
    console.log(`Room ${g.room}`)
  }
```

### From breakfast to meaning

Swap the breakfast cards for embeddings, and you have a [[semantic-search|semantic search]]. Each text becomes a row of numbers, and texts that mean something similar have rows close to each other. Then a question about a wet floor finds the note about the leaking tap, though they share no word.

Such a search often uses the angle score in place of the distance. Then the largest score is the best one, so the sorting turns round. And one guest needs care. A row of zeros has no direction. Its length is 0, and you cannot divide by that. Skip that guest. With distance it works, and it tells you little. He has said nothing yet.

```widget predict id=twins
title: Exactly your taste
prompt: What does this print?
code:
  const reed = [4, 0, 3]
  const you = [4, 0, 3]
  const gap = Math.hypot(
    reed[0] - you[0],
    reed[1] - you[1],
    reed[2] - you[2])
  console.log(gap)
option: 1
  why: With the angle score it would be 1. This is a distance.
option: 0 (x)
  why: Yes. No distance at all, so Mr Reed would stand first.
option: NaN
  why: Three times 0 under a root is no trouble.
```

You can now build a small search out of four old ideas. <<qid:js_mas_10>> is the last question of this track, and it wants the angle score.

```checkpoint
choose: In which order does the search work?
  (x) Score, sort, take the first few | Yes. Then answer.
  ( ) Sort, score, take the first few | Sort by what? There are no scores yet.
  ( ) Take the first few, score, sort | The best one may not be among them.
choose: Why does each score travel with its room?
  ( ) sort needs an object | It sorts bare numbers as well.
  ( ) It makes the search faster | It does not.
  (x) A bare score does not say whose it is | Yes. After sorting, its old place is gone.
choose: You use the angle score, and one guest has marked nothing, only zeros. What do you do?
  (x) Skip that guest | Yes. The length of the row is 0, and you cannot divide by it.
  ( ) Give 1, the best score | We know nothing about this guest.
  ( ) Nothing special | 0 / 0 is NaN, and that spoils the sorting.
```

## Recap {#mas.recap}

You are on the top floor. The lift got you here, which is worth a line in the guest book.

- `yield` hands out one value and waits: <<sec:javascript:mas.generators|One egg at a time>>.
- A proxy answers for an object: <<sec:javascript:mas.proxy|The doorman>>.
- A typed array is small and fixed: <<sec:javascript:mas.typed-arrays|The egg carton>>.
- A Map can keep answers: <<sec:javascript:mas.wrapping|Asking Igor twice>>.
- `sort` moves the array itself: <<sec:javascript:mas.sorting|Putting things in order>>.
- Minus the average, divided by the spread: <<sec:javascript:mas.normalising|The hard marker and the soft marker>>.
- A number fetches a row: <<sec:javascript:mas.embeddings|Words as rows of numbers>>.
- Score, sort, slice: <<sec:javascript:mas.search|Guests like you>>.

The Master tier has ten questions, from <<qid:js_mas_01>> to <<qid:js_mas_10>>.

This was the last page. On the first one, a program was a list for Igor, and the cups did not survive. Now you can read and write the JavaScript this track asks for.

There is more. You could change a web page and answer a click. Then come modules, dates, patterns for searching text, and TypeScript. You know enough to start on any of them.

Leave your key with Mabel, or keep it. Breakfast is from seven, as ever. And look who sits at the end of the last line `;`
