## Who can see which box {#int.scope}

The kitchen writes one menu for the whole house, and today it says eggs. Mrs Pettigrew in room 7 has hung up a menu of her own, on the inside of her door. It says cake. What is for dinner?

```js body id=two-menus
const door = 7
const menu = 'eggs'
if (door === 7) {
  const menu = 'cake'
  console.log(menu)
}
console.log(menu)
```

```output
cake
eggs
```

Curly brackets are the walls of a room. A box that is made between them is known in there, and nowhere else. This is called [[block-scope|block scope]]. The brackets of an `if` do it, and so do those of a loop and of a function.

You can look out of a room, but not in. Inside the brackets, the program first looks for a name in the room itself. If it finds nothing, it looks outside. So `door` can be used in there too.

Here it does find something, a second box called `menu`. For a while the inner one hides the outer one, and this is called [[shadowing]]. The outer box has not changed. It was out of sight. The parameter of a function can hide an outer box in the same way.

```widget scene id=rooms-with-doors follows=two-menus
title: Look here first, then outside
step: Two boxes for the whole house.
  line: 2
  object house outside door=7 menu=eggs new
step: The brackets open a room, and it gets its own menu.
  line: 4
  object house outside door=7 menu=eggs
  object if inside menu=cake new
step: Who asks for the menu in here finds cake first, and stops looking.
  line: 5
  object house outside door=7 menu=eggs
  object if inside menu=cake read
step: The room is closed, and its box is gone. The house still has eggs.
  line: 7
  object house outside door=7 menu=eggs read
```

```widget spot id=lost-sign
title: Lost outside
prompt: This program stops with an error. At which line?
code:
  const rooms = [4, 7]
  for (const r of rooms) {
    const sign = 'Room ' + r
  }
  console.log(sign)
answer: 5
why: sign was made inside the brackets. Out here nobody knows it.
why 3: Here the box is made, and that works. Who asks for it?
```

### An old word with loose habits

In old code you will find `var` in place of `let`. Such a box does not care about the brackets of an `if` or a loop. It is known in the whole function around it.

```widget predict id=var-gets-out
title: Through the wall
prompt: What does this print?
code:
  const floor = 1
  if (floor === 1) {
    var key = 'spare'
  }
  console.log(key)
option: spare (x)
  why: Yes. With var, the box is known outside the if.
option: undefined
  why: It would be, if the if had not run.
option: Nothing, only an error
  why: With const or let, yes. This is var.
```

[[var-keyword|var]] still works, because pages from 1996 still work. In new code you do not need it.

And what if you give a value to a name that nobody has made, `mneu = 'soup'`? In old-style code JavaScript quietly makes a box for the whole page, a [[global-variable|global variable]]. In [[class|classes]], and in modules (files that share their parts with other files), the program stops with a `ReferenceError`. That is the better deal, and it comes with chapter 5. Until then, look twice at a name on the left of `=`. Nobody tells you about a typo there.

You can now say where a name is known, and which of two boxes is meant.

```checkpoint
predict: What does this print?
  code:
    let menu = 'eggs'
    if (menu === 'eggs') {
      menu = 'kippers'
    }
    console.log(menu)
  answer: kippers
  wrong: eggs => There is no let in front of the second one. So no new box is made.
  why: Without let or const there is one box only, and it gets a new value.
choose: In old-style code, what does `mneu = 'soup'` do if there is no such box?
  (x) It makes one for the whole page | Yes, and says nothing about it.
  ( ) It changes menu | JavaScript does not guess what you meant.
  ( ) Nothing at all | It does something, and does it quietly.
choose: Which word do you leave out of new code?
  ( ) `let` | That one is for boxes that change.
  ( ) `const` | It is the best first choice.
  (x) `var` | Yes. Its boxes get out of an if.
```

## The porter who remembers {#int.closures}

There is a small fridge in every room, with bottles in it. Whenever a guest takes one, Igor knows how many are left. He writes nothing down, and he tells nobody else. He remembers, and he has been doing it for longer than anybody can say.

An ordinary function cannot do that. When it is done, its boxes are cleared away, and the next call starts afresh. But look at this one:

```js body id=minibar
function minibar(bottles) {
  return () => {
    if (bottles > 0) {
      bottles -= 1
    }
    return bottles
  }
}
const bar_7 = minibar(2)
console.log(bar_7())
console.log(bar_7())
console.log(bar_7())
```

```output
1
0
0
```

This is a function inside a function. `minibar` does not take any bottles itself. It returns a function that does, and that function goes into the box `bar_7`. So `bar_7()` is a call of the inner one. The call `minibar(2)` is over after the first moment. Its box `bottles` ought to be gone.

It is not, because somebody still needs it. A function keeps hold of the boxes around the place where it was written. A function together with these boxes is called a [[closure]].

```widget scene id=night-safe
title: What stays behind
step: We call minibar(2). Its parameter is a box with 2 in it.
  frame minibar bottles=2 new
step: It returns a function, and that one holds on to the box.
  frame minibar bottles=2 read
  object bar_7 function bottles=2 new
step: The call of minibar is over. The box stays with bar_7.
  object bar_7 function bottles=2
step: bar_7() takes a bottle and returns 1.
  object bar_7 function bottles=1 write
  screen 1
step: Another call of minibar makes another function, with a box of its own.
  object bar_7 function bottles=1
  object bar_4 function bottles=6 new
step: Room 4 takes one. Room 7 does not notice.
  object bar_7 function bottles=1
  object bar_4 function bottles=5 write
  screen 5
```

It holds the box itself, and not a note of what was in it at the time. So if one call takes a bottle out, the next call finds one bottle less.

Each call of `minibar` makes a new function with a new box. Something that turns out new ones like this is called a [[factory-function|factory function]].

```widget predict id=two-bars
title: Two thirsty rooms
prompt: What does this print?
given:
  function minibar(bottles) {
    return () => {
      if (bottles > 0) {
        bottles -= 1
      }
      return bottles
    }
  }
code:
  const bar_4 = minibar(5)
  const bar_9 = minibar(5)
  bar_4()
  bar_4()
  console.log(bar_4(), bar_9())
option: 2 4 (x)
  why: Yes. Three from one fridge, and one from the other.
option: 2 1
  why: The two rooms have a fridge each.
option: 4 4
  why: Room 4 has had two already.
```

There is another side to it. Nobody outside can get at `bottles`. There is no name that leads there, and `bar_7.bottles` is `undefined`. The only way is to call `bar_7`, and it does only what you wrote into it. Such a box is called [[private-state|private]]. It is as good as the hotel safe, and there you do not get endless tries either.

```widget cell id=three-tries
title: Three tries
task: Each call should use up one try, and return how many are left.
code:
  function safe(tries) {
    return () => {
      return tries
    }
  }
  const dial = safe(3)
  console.log(dial(), dial())
expect: 2 1
key:
  function safe(tries) {
    return () => {
      tries -= 1
      return tries
    }
  }
  const dial = safe(3)
  console.log(dial(), dial())
accept: function safe(tries) { return () => { tries = tries - 1; return tries } } const dial = safe(3); console.log(dial(), dial())
accept: function safe(tries) { return () => --tries } const dial = safe(3); console.log(dial(), dial())
reject: function safe(tries) { tries -= 1; return () => { return tries } } const dial = safe(3); console.log(dial(), dial())
reject: function safe(tries) { return () => { return tries - 1 } } const dial = safe(3); console.log(dial(), dial())
reject: function safe(tries) { return () => { let n = tries; n -= 1; return n } } const dial = safe(3); console.log(dial(), dial())
reject: function safe(tries) { return () => { return tries; tries -= 1 } } const dial = safe(3); console.log(dial(), dial())
reject: function safe(tries) { return () => { const tries = 3; tries -= 1; return tries } } const dial = safe(3); console.log(dial(), dial())
reject: function safe(tries) { return () => { tries += 1; return tries } } const dial = safe(3); console.log(dial(), dial())
coach: =\s*tries\s*--|(let|const|var)\s+(\w+)\s*=\s*tries\b[\s\S]*\btries\s*(-=|--|=)[\s\S]*return\s+\2\b => That returns the old value. Take the 1 away first.
coach: return tries\s*;?\s*tries => After return nothing more happens.
coach: return tries\s*-- => That returns the old value. Take the 1 away first.
coach: return tries\s*- => That works out one less, and stores it nowhere.
coach: (let|const|var)\s+\w+\s*=\s*(tries|3\b) => That is a new box at every call. Change tries.
coach: tries\s*\+ => The tries should go down.
coach: \{\s*(--\s*)?tries\s*(-=|=|--|;|\n)[^}]*return\s*\(\) => That happens once. It belongs in the inner function.
miss: Take 1 away from tries before you return it.
hint: One new line, above return tries.
```

You can now write a function with a memory. <<qid:js_int_02>> wants one that counts.

```checkpoint
predict: This box is made in the function itself. What does it print?
  code:
    const dial = () => {
      let tries = 3
      tries -= 1
      return tries
    }
    dial()
    console.log(dial())
  answer: 2
  wrong: 1 => To remember, the box would have to be made outside dial.
  why: Every call makes a new box with 3 in it.
choose: What does the inner function keep?
  ( ) A copy of the value | Then every bottle would be the first one.
  ( ) Everything it has ever returned | It keeps no such list.
  (x) The box itself | Yes. Changes stay in it.
choose: You call `minibar` for four rooms. How many boxes `bottles` are there?
  ( ) One | That would be one fridge for all of them.
  (x) Four | Yes. Every call makes a new one.
```

## Drawers without a fixed label {#int.objects}

A guest comes down for a drink and says: "Put it on my bill." Mabel has a box with the thing he has asked for. How does she find the drawer, if she learns its label only now?

```js body id=on-the-bill
const bill = { tea: 4, cake: 6 }
const item = 'cake'
console.log(bill[item])
console.log(bill.item)
```

```output
6
undefined
```

You know the dot. It takes the word behind it exactly as it stands, and there is no drawer labelled `item`. Square brackets first look into the box `item`. There they find `'cake'`, and that is the drawer they open. So you can choose the drawer while the program is running. This is a [[bracket-property|label in brackets]].

```widget scene id=label-in-a-box follows=on-the-bill
title: The dot and the bracket
step: An object with two drawers, and a box with a text.
  line: 2
  object bill object tea=4 cake=6
  box item string cake new
step: Square brackets look into the box first.
  line: 3
  object bill object tea=4 cake=6
  box item string cake read
  expr bill[{item}]
step: So they open the drawer cake.
  line: 3
  object bill object tea=4 cake=6 read
  box item string cake
  screen 6
step: The dot looks for a drawer labelled item. There is none.
  line: 4
  object bill object tea=4 cake=6 read
  box item string cake
  expr bill.{item}
  screen undefined
```

You can also [[property-assignment|put something in]]. `bill[item] = 7` gives the drawer a new value, and `bill[item] += 1` adds to the old one. If there is no such drawer yet, `=` makes it. With `+=` on a new one you get `NaN`, because `undefined` plus 1 is no number.

```widget spot id=wrong-drawer
title: A free cup of tea?
prompt: This should print 4, but it prints undefined. Which line is to blame?
code:
  const bill = { tea: 4, cake: 6 }
  const item = 'tea'
  const price = bill.item
  console.log(price)
answer: 3
why: The dot looks for a drawer called item. bill[item] looks into the box.
because: wrong result
output: 4
fixed: const price = bill[item]
```

### All the drawers

At the end of the week, Mabel wants to go through the whole bill. A `for...of` loop goes along an array, and an object is none. Three tools make one:

```js body id=three-lists
const bill = { tea: 4, cake: 6 }
const a = Object.keys(bill)
const b = Object.values(bill)
const c = Object.entries(bill)
console.log(a[1])
console.log(b[1])
console.log(c[1][0], c[1][1])
```

```output
cake
6
cake 6
```

[[object-iteration|Object.keys]] gives you the labels and `Object.values` what is in the drawers. `Object.entries` gives both, as an array of pairs. Each pair is a small array: first the label, then the value. You know how to unpack one of those.

The drawers come in the order in which they were made. Only labels that are whole numbers go first, from small to large.

```widget cell id=read-the-bill
title: Read it out, please
task: Print every drink with its price, one to a line. Unpack the pair in the loop.
code:
  const bar = { tea: 4, gin: 7 }
  const rows = Object.entries(bar)
  for (const row of rows) {
    console.log(row)
  }
expect:
  tea 4
  gin 7
key:
  const bar = { tea: 4, gin: 7 }
  const rows = Object.entries(bar)
  for (const [what, n] of rows) {
    console.log(what, n)
  }
accept: const bar = { tea: 4, gin: 7 }; for (const [what, n] of Object.entries(bar)) { console.log(`${what} ${n}`) }
accept: const bar = { tea: 4, gin: 7 }; for (const what of Object.keys(bar)) { console.log(what, bar[what]) }
accept: const bar = { tea: 4, gin: 7 }; for (const row of Object.entries(bar)) { console.log(row[0], row[1]) }
reject: const bar = { tea: 4, gin: 7 }; for (const { what, n } of Object.entries(bar)) { console.log(what, n) }
reject: const bar = { tea: 4, gin: 7 }; for (const [n, what] of Object.entries(bar)) { console.log(what, n) }
reject: const bar = { tea: 4, gin: 7 }; for (const row of Object.values(bar)) { console.log(row) }
reject: const bar = { tea: 4, gin: 7 }; for (const [what, n] of bar) { console.log(what, n) }
reject: const bar = { tea: 4, gin: 7 }; for (const what of Object.keys(bar)) { console.log(what, bar.what) }
coach: const\s*\{\s*\w+\s*,\s*\w+\s*\}\s*of => A pair is an array. Use square brackets.
coach: of\s+bar\b => An object is no array. Go along Object.entries(bar).
coach: bar\.(what|item|row|key|name)\b => The label is in a box, so use square brackets.
coach: of\s+Object\.values => Those are the prices alone.
coach: log\(\s*row\s*\) => That is the whole pair. Unpack it.
miss: Each line has the drink first, then a space, then the price.
hint: for (const [what, n] of rows)
```

You can now work with drawers whose labels you do not know beforehand. <<qid:js_int_07>> adds some up.

```checkpoint
predict: What does this print?
  code:
    const bill = { tea: 4 }
    bill.gin = 7
    bill.tea = 5
    const labels = Object.keys(bill)
    console.log(labels.length)
  answer: 2
  wrong: 3 => tea was there already, so it only got a new value.
  why: There are two drawers, tea and gin.
choose: What do you get from `Object.entries(bill)`?
  (x) An array of pairs | Yes. Each one is a label and a value.
  ( ) An object with the drawers in order | You want an array for your loop.
  ( ) One long text | A loop could do little with that.
predict: What does this print?
  code:
    const bill = { tea: 4, cake: 6 }
    const item = 'tea'
    bill[item] += 2
    console.log(bill.tea)
  answer: 6
  wrong: 4 => += stores the new value in the drawer.
  why: The bracket finds tea, and 2 is added to it.
```

## Posting an object {#int.json}

Mabel wants to tell the plumber about room 7. She cannot push a filing cabinet through a letter box. But she can describe it in a letter, and the plumber can build the same cabinet at his end.

Programs do that too. What one program sends to another, or writes into a file, is often plain text. When you look at the weather on your phone, the numbers have most likely come as a letter of this kind. The usual way to write an object as a text is called [[json|JSON]].

```js body id=to-the-plumber
const note = {
  room: 7, tap: 'drips'
}
const text = JSON.stringify(note)
console.log(text)
const copy = JSON.parse(text)
console.log(copy.tap)
console.log(copy === note)
```

```output
{"room":7,"tap":"drips"}
drips
false
```

`JSON.stringify` writes the letter, and `JSON.parse` builds an object from it. The last line says `false`, although both have the same drawers. There are two cabinets now, and `===` asks whether it is one and the same. Paint one of them green, and the other keeps its colour.

```widget scene id=letter
title: There, by post
step: Mabel has an object.
  object note object room=7 tap=drips new
step: stringify describes it. The result is a text.
  object note object room=7 tap=drips read
  tile letter "{room:7, tap:drips}" new
step: The letter can travel. The object stays at home.
  object note object room=7 tap=drips
  tile letter "{room:7, tap:drips}" moved
step: parse builds another object, like the first.
  object note object room=7 tap=drips
  tile letter "{room:7, tap:drips}" read
  object copy object room=7 tap=drips new
```

The picture leaves out the quote marks. In the letter they matter: around every label and every text, and always double ones. If something is wrong there, you get a `SyntaxError`:

```js body id=bad-letter error="SyntaxError"
console.log('Reading')
JSON.parse('{ room: 7 }')
```

```output
Reading
```

Until now this error meant that nothing had run. This one is about the letter. Your own program was in order, and it was running. So do not look for a missing bracket in your code. Look at what came in with the post.

### What the post does not take

A letter has room for texts, numbers, `true`, `false`, `null`, arrays and objects. [[json-limits|Other things get lost]], and nobody tells you. In an object, drawers with a function or with `undefined` are left out. `NaN` turns into `null`, and a date arrives as a text.

```widget predict id=no-tip
title: An empty drawer
prompt: What does this print?
code:
  const note = {
    room: 7, tip: undefined
  }
  console.log(JSON.stringify(note))
option: {"room":7,"tip":undefined}
  why: JSON has no word undefined.
option: {"room":7,"tip":null}
  why: Not here. An object leaves the drawer out.
option: {"room":7} (x)
  why: Yes. The drawer tip is left out.
```

```widget cell id=stay-longer
title: Two more nights
task: Mr Bell stays until Friday. Set nights to 5, and send the letter on.
code:
  const letter = '{"nights":3}'
  const stay = JSON.parse(letter)
  // your line goes here
  const out = JSON.stringify(stay)
  console.log(out)
expect: {"nights":5}
key:
  const letter = '{"nights":3}'
  const stay = JSON.parse(letter)
  stay.nights = 5
  const out = JSON.stringify(stay)
  console.log(out)
accept: const letter = '{"nights":3}'; const stay = JSON.parse(letter); stay.nights += 2; console.log(JSON.stringify(stay))
accept: const letter = '{"nights":3}'; const stay = JSON.parse(letter); stay['nights'] = 5; console.log(JSON.stringify(stay))
reject: const letter = '{"nights":3}'; const stay = JSON.parse(letter); letter.nights = 5; console.log(JSON.stringify(stay))
reject: const letter = '{"nights":3}'; const stay = JSON.parse(letter); stay.nights = 5; console.log(stay.nights)
reject: const letter = '{"nights":3}'; const stay = JSON.parse(letter); stay.nights = '5'; console.log(JSON.stringify(stay))
reject: const letter = '{"nights":3}'; const stay = JSON.parse(letter); stay = 5; console.log(JSON.stringify(stay))
reject: const letter = '{"nights":3}'; const stay = JSON.parse(letter); stay.Nights = 5; console.log(JSON.stringify(stay))
reject: const letter = "{'nights':3}"; const stay = JSON.parse(letter); stay.nights = 5; console.log(JSON.stringify(stay))
coach: letter\.\w+\s*= => The letter is a text, without drawers. Change stay.
coach: =\s*["']5 => 5 is a number, so no quote marks.
coach: stay\s*=\s*\d => Say which drawer: stay.nights
coach: (^|[\n;])\s*nights\s*[-+]?= => Say whose nights: stay.nights
coach: stay\.(?!nights\b)\w+ => The drawer is called nights.
coach: \{\s*' => In a letter, labels take double quotes.
miss: Change stay.nights, then print the text of stay.
hint: You put a value in with a dot and =
```

You can now send an object anywhere a text can go. <<qid:js_int_03>> wants there and back.

```checkpoint
spot: This stops with a SyntaxError. In which line is the mistake?
  code:
    const letter = "{'room': 7}"
    const note = JSON.parse(letter)
    console.log(note.room)
  answer: 1
  why: In a letter the labels take double quotes: '{"room": 7}'
  why 2: Here it is noticed. But parse only reads what it is given.
  because: stops elsewhere
  fixed: const letter = '{"room": 7}'
choose: A date goes into a letter. What comes out of `JSON.parse`?
  ( ) A date | JSON has no way to write one.
  (x) A text | Yes. You have to make a date of it again yourself.
  ( ) Nothing, it is left out | Dates do travel, but not as dates.
choose: Which of these has no place in a letter?
  ( ) `null` | That is one of the words JSON knows.
  ( ) `[1, 2]` | Arrays travel well.
  (x) `() => 'Ding'` | Yes. A letter tells what is there, and does nothing.
```

## Numbers with a sense of humour {#int.numbers}

Ask any child what 0.1 and 0.2 make. Then ask JavaScript:

```js body id=small-change
console.log(0.1 + 0.2)
console.log(0.1 + 0.2 === 0.3)
```

```output
0.30000000000000004
false
```

This is not a fault of JavaScript. Python and C++ do the same, and so does nearly every machine. Think of the lift. It stops at certain points only, and never in between. Numbers are stored like that, as [[floating-point|floating-point numbers]]. There are very many stops, but 0.1 is not one of them. So the computer takes the nearest.

```widget scene id=nearest-stop
title: The nearest stop
step: You ask for 0.1. The lift has a stop a little below it, and one a little above.
  box below number 0.09999999999999999 new
  box above number 0.10000000000000001 new
step: The upper one is nearer, so you get off there. The mistake is tiny.
  box below number 0.09999999999999999
  box above number 0.10000000000000001 read
step: 0.2 is a little off as well. Add the two, and the mistakes add up.
  box sum number 0.30000000000000004 new
step: 0.3 has a nearest stop too, and it is another one. So the two are not equal.
  box sum number 0.30000000000000004 read
  box wanted number 0.3 new
  fork "the same stop?" no
```

Whole numbers do stop exactly, up to about nine thousand million million. So count money in cents, and it comes out right. And do not ask with `===` whether two sums with a point in them are equal. Ask whether they are close.

### The tool box

[[math-functions|Math]] is an object full of useful functions:

```js body id=tool-box
console.log(Math.round(6.7))
console.log(Math.floor(6.7))
console.log(Math.max(4, 9, 2))
console.log(Math.sqrt(49))
console.log(2 ** 3)
```

```output
7
6
9
7
8
```

`round` goes to the nearest whole number, `floor` goes down and `ceil` goes up. `max` and `min` choose from what you hand them, and `Math.max(...noise)` goes through a whole array. `Math.abs` takes a minus away, and `Math.sqrt` finds the square root. And `2 ** 3` is 2 [[exponent-operator|to the power of]] 3, so three twos multiplied.

```widget cell id=whole-cents
title: Whole cents
task: Theo's sums say 12.346 and 3.124. Round both to whole cents, so that they print 12.35 and 3.12.
code:
  const soup = 12.346
  const tea = 3.124
  console.log(Math.round(soup))
  console.log(Math.round(tea))
expect:
  12.35
  3.12
key:
  const soup = 12.346
  const tea = 3.124
  const a = Math.round(soup * 100)
  const b = Math.round(tea * 100)
  console.log(a / 100)
  console.log(b / 100)
accept: const soup = 12.346; const tea = 3.124; console.log(Math.round(soup * 100) / 100); console.log(Math.round(tea * 100) / 100)
accept: const soup = 12.346; const tea = 3.124; console.log(Number(soup.toFixed(2))); console.log(Number(tea.toFixed(2)))
reject: const soup = 12.346; const tea = 3.124; console.log(Math.ceil(soup * 100) / 100); console.log(Math.ceil(tea * 100) / 100)
reject: const soup = 12.346; const tea = 3.124; console.log(Math.floor(soup * 100) / 100); console.log(Math.floor(tea * 100) / 100)
reject: const soup = 12.346; const tea = 3.124; console.log(Math.round(soup * 100)); console.log(Math.round(tea * 100))
reject: const soup = 12.346; const tea = 3.124; console.log(Math.round(soup / 100) * 100); console.log(Math.round(tea / 100) * 100)
reject: const soup = 12.346; const tea = 3.124; console.log(Math.round(soup, 2)); console.log(Math.round(tea, 2))
reject: const soup = 12.346; const tea = 3.124; console.log(round(soup * 100) / 100); console.log(round(tea * 100) / 100)
reject: const soup = 12.346; const tea = 3.124; console.log(Math.round(soup) * 100 / 100); console.log(Math.round(tea) * 100 / 100)
coach: \bmath\. => Math takes a capital letter.
coach: (^|[^.])\bround\( => round lives in Math: Math.round
coach: round\([^)]*,\s*2 => round takes one number only.
coach: floor => floor always goes down. You want the nearest one: round.
coach: ceil => ceil always goes up. You want the nearest one: round.
coach: round\([^)]*\*\s*100\s*/ => Round first, and divide after it.
coach: round\([^)]*/\s*100 => First make cents: times 100.
coach: round\(\s*(soup|tea)\s*\) => That leaves no cents at all. Times 100 comes first.
coach: round\(\s*((soup|tea)\s*\*\s*100|100\s*\*\s*(soup|tea))\s*\)(?![\s\S]*/) => Those are cents. Now go back, with / 100
miss: Times 100, round, and then divided by 100.
hint: 12.346 coins are 1234.6 cents.
```

### Not a number

`Number('kippers')` gives [[nan|NaN]], and you have met it before. It says that a sum has no answer. It spreads, too: `NaN + 1` is `NaN` again. And it is the one value that is not equal to itself. So ask with `Number.isNaN(x)`.

`1 / 0` is no error either. It gives [[infinity|Infinity]].

Now the list from chapter 2 is complete. These count as a no in an `if`: `false`, 0, `''`, `undefined`, `null` and `NaN`. (There are two rare kinds of zero as well.) Everything else you will meet counts as a yes.

You can now round, count and compare without a nasty surprise.

```checkpoint
choose: How do you ask whether `x` is `NaN`?
  ( ) `x === NaN` | That is always false. It is not even equal to itself.
  (x) `Number.isNaN(x)` | Yes. It was made for this.
  ( ) `x === 'NaN'` | That asks for a text.
predict: What does this print?
  code:
    const share = 1 / 0
    console.log(`Each gets ${share}`)
  answer: Each gets Infinity
  wrong: Each gets NaN => That is the answer to 0 / 0.
  wrong: Each gets 0 => The other way round it would be: 0 / 1.
  why: JavaScript answers with Infinity, and the program goes on.
predict: What does this print?
  code:
    console.log(2 ** 5)
  answer: 32
  wrong: 10 => That is 2 times 5.
  wrong: 25 => That is 5 to the power of 2.
  why: Five twos, multiplied: 2, 4, 8, 16, 32.
```

## A guest in three numbers {#int.vectors}

Theo wants to know what his guests are like. He does not ask them about their childhood. He asks for marks from 0 to 5, for porridge, for eggs and for kippers. Mr Bell gives 5, 1 and 2. That is all Theo needs to know about Mr Bell.

Such a row of numbers is called a [[vector]]. In JavaScript it is an ordinary array. What each number means depends on its place, so the first one is porridge for everybody. A room can be a vector too, with its floor, its beds and its price. So can a picture, with one number for every dot.

Do two guests have the same taste? Multiply their marks for porridge, then for eggs, then for kippers, and add it all up:

```js body id=two-tastes
const bell = [5, 1, 2]
const reed = [4, 0, 3]
const a = bell[0] * reed[0]
const b = bell[1] * reed[1]
const c = bell[2] * reed[2]
console.log(a + b + c)
```

```output
26
```

This number is called the [[dot-product|dot product]]. If both like a dish, their two high marks make a large product. If one of them gives 0, nothing is added, however much the other one loves it.

```widget scene id=pair-by-pair
title: Pair by pair
step: Two guests, and three marks each.
  row bell 5 1 2
  row reed 4 0 3
  box so_far number 0 new
step: Porridge: 5 times 4. They both like it.
  row bell 5!read 1 2
  row reed 4!read 0 3
  box so_far number 20 write
step: Eggs: 1 times 0. That adds nothing.
  row bell 5 1!read 2
  row reed 4 0!read 3
  box so_far number 20
step: Kippers: 2 times 3. Added up, that makes 26.
  row bell 5 1 2!read
  row reed 4 0 3!read
  box so_far number 26 write
```

```widget predict id=bell-and-pettigrew
title: And room 7?
prompt: Mrs Pettigrew loves eggs. What does this print?
code:
  const bell = [5, 1, 2]
  const mrs_p = [0, 5, 1]
  const a = bell[0] * mrs_p[0]
  const b = bell[1] * mrs_p[1]
  const c = bell[2] * mrs_p[2]
  console.log(a + b + c)
option: 7 (x)
  why: Yes. 0, 5 and 2.
option: 48
  why: That is 8 times 6. Go pair by pair.
option: 14
  why: That is all the marks added up.
```

With 26 and 7, Theo knows whom to put beside Mr Bell. Programs that suggest films or songs can work with rows like this, only much longer ones. Both rows need the same length, because every number needs a partner.

The same sum turns up in quite ordinary places:

```widget cell id=how-much
title: The bill, please
task: 2 teas at 4, 1 cake at 9 and 3 gins at 2. Go along both arrays, and add up what it costs.
code:
  const how_many = [2, 1, 3]
  const price = [4, 9, 2]
  let tally = 0
  for (let i = 0; i < 3; i++) {
    tally += how_many[i]
  }
  console.log(tally)
expect: 23
key:
  const how_many = [2, 1, 3]
  const price = [4, 9, 2]
  let tally = 0
  for (let i = 0; i < 3; i++) {
    tally += how_many[i] * price[i]
  }
  console.log(tally)
accept: const how_many = [2, 1, 3]; const price = [4, 9, 2]; const each = price.map((p, i) => p * how_many[i]); console.log(each[0] + each[1] + each[2])
accept: const how_many = [2, 1, 3]; const price = [4, 9, 2]; let tally = 0; for (let i = 0; i < 3; i++) { tally = tally + price[i] * how_many[i] } console.log(tally)
reject: const how_many = [2, 1, 3]; const price = [4, 9, 2]; let tally = 0; for (let i = 0; i < 3; i++) { tally += how_many[i] + price[i] } console.log(tally)
reject: const how_many = [2, 1, 3]; const price = [4, 9, 2]; let tally = 0; for (let i = 0; i < 3; i++) { tally += how_many * price } console.log(tally)
reject: const how_many = [2, 1, 3]; const price = [4, 9, 2]; let tally = 0; for (let i = 0; i < 3; i++) { tally += price[i] } console.log(tally)
reject: const how_many = [2, 1, 3]; const price = [4, 9, 2]; let tally = 0; for (let i = 0; i < 3; i++) { tally = how_many[i] * price[i] } console.log(tally)
reject: const how_many = [2, 1, 3]; const price = [4, 9, 2]; let tally = 0; for (let i = 0; i <= 3; i++) { tally += how_many[i] * price[i] } console.log(tally)
coach: i\s*<=\s*3 => One round too many. There is no index 3.
coach: how_many\s*\*|\*\s*(price|how_many)\s*(\n|\}|;) => Take the elements at i.
coach: (how_many|price)\[i\]\s*\+\s*(price|how_many) => 2 teas at 4 cost 8. That is times, not plus.
coach: tally\s*=\s*(how_many|price)\[i\]\s*\*\s*(price|how_many)\[i\]\s*(\n|\}|;) => = throws the old tally away.
miss: Each round adds a number of things times its price.
hint: The price is at the same index.
```

You can now turn a guest into a row, and compare two rows. <<qid:js_int_08>> is ready for you.

```checkpoint
predict: What does this print?
  code:
    const bell = [2, 0]
    const reed = [0, 5]
    const a = bell[0] * reed[0]
    const b = bell[1] * reed[1]
    console.log(a + b)
  answer: 0
  wrong: 7 => Multiply in pairs first. Each pair has a 0 in it.
  why: Where one has a number, the other has 0.
choose: Which two rows have a dot product?
  ( ) `[1, 2]` and `[3, 4, 5]` | The 5 has nobody to dance with.
  (x) `[1, 2, 3]` and `[0, 0, 1]` | Yes. They are equally long.
choose: The dot product of two rows is large. Why?
  (x) They agree, or their numbers are large | Yes. Next comes a way to tell these apart.
  ( ) They have many zeros | A zero adds nothing.
```

## Near and alike {#int.distance}

How far is it to the bar? Mabel looks at the floor plan. "Three steps along the corridor, and four to the left," she says. So Mr Bell walks seven steps. The pigeon on the roof does not care about corridors, and flies straight there:

```js body id=pigeon
console.log(Math.hypot(3, 4))
```

```output
5
```

`Math.hypot` takes the steps in each direction and gives the straight line. It squares them, adds them up and takes the square root: 9 and 16 are 25, and the root is 5.

A vector is such a walk, so many steps this way and so many that way. The length of the straight line is its [[magnitude]]. This works with three numbers too, or with three hundred, even if nobody can draw it.

```widget scene id=two-arrows
title: On foot, and as the pigeon flies
step: You start at the bottom on the left.
  grid plan 5x4 at=4,0
step: Three to the right, four up. On foot that is 7.
  grid plan 5x4 at=0,3 seen=16-19,15,11,7
  meter on_foot 7/10
step: The straight line is 5.
  grid plan 5x4 at=0,3
  meter flying 5/10
step: Twice as far each way is [6, 8]. Same direction, length 10.
  meter flying 5/10
  meter twice 10/10
```

### How far apart?

For the way between two points, first work out how many steps lie between them in each direction. Then take the straight line. As the pigeon flies, in other words, and this is called the [[euclidean-distance|Euclidean distance]].

```widget cell id=to-the-bar
title: From the lift to the bar
task: How far is it from the lift to the bar, for a pigeon? dx is right. Repair dy.
code:
  const lift = [1, 2]
  const bar = [7, 10]
  const dx = bar[0] - lift[0]
  const dy = 0
  console.log(Math.hypot(dx, dy))
expect: 10
key:
  const lift = [1, 2]
  const bar = [7, 10]
  const dx = bar[0] - lift[0]
  const dy = bar[1] - lift[1]
  console.log(Math.hypot(dx, dy))
accept: const lift = [1, 2]; const bar = [7, 10]; const dx = bar[0] - lift[0]; const dy = lift[1] - bar[1]; console.log(Math.hypot(dx, dy))
accept: const lift = [1, 2]; const bar = [7, 10]; const dx = bar[0] - lift[0]; const dy = bar[1] - lift[1]; console.log(Math.sqrt(dx ** 2 + dy ** 2))
reject: const lift = [1, 2]; const bar = [7, 10]; const dx = bar[0] - lift[0]; const dy = bar[1]; console.log(Math.hypot(dx, dy))
reject: const lift = [1, 2]; const bar = [7, 10]; const dx = bar[0] - lift[0]; const dy = bar[1] + lift[1]; console.log(Math.hypot(dx, dy))
reject: const lift = [1, 2]; const bar = [7, 10]; const dx = bar[0] - lift[0]; const dy = bar[0] - lift[0]; console.log(Math.hypot(dx, dy))
reject: const lift = [1, 2]; const bar = [7, 10]; const dx = bar[0] - lift[0]; const dy = bar[2] - lift[2]; console.log(Math.hypot(dx, dy))
reject: const lift = [1, 2]; const bar = [7, 10]; const dx = bar[0] - lift[0]; const dy = bar[1] - lift[1]; console.log(dx + dy)
reject: const lift = [1, 2]; const bar = [7, 10]; const dx = bar[0] - lift[0]; const dy = bar - lift; console.log(Math.hypot(dx, dy))
coach: log\(\s*dx\s*\+\s*dy => That is on foot. The pigeon wants Math.hypot.
coach: dy\s*=\s*\w+\s*-\s*\w+\s*(\n|;) => Those are whole arrays. Take one number from each.
coach: \[2\] => The second number has index 1.
coach: dy\s*=\s*\w+\[0\] => Index 0 is for dx.
coach: dy\s*=\s*\w+\[1\]\s*\+ => What lies between two points is a minus.
coach: dy\s*=\s*(bar|lift)\[1\]\s*(\n|;) => And where does the way begin?
miss: dy is made like dx, with index 1. Math.hypot does the rest.
hint: Look at dx.
```

### Same direction?

Distance has a weak point. One guest gives high marks to everything, and another is hard to please. They may like the same dishes, one twice as loudly as the other. In distance they are far apart. To see that they agree, ask for the direction only.

So take the dot product, and divide it by both lengths. What is left is an angle score, and its proper name is [[cosine-similarity|cosine similarity]]:

```widget predict id=twice-as-loud
title: One row, and its double
prompt: The rows are [3, 4] and [6, 8], with lengths 5 and 10. What does this print?
code:
  const both = 3 * 6 + 4 * 8
  const lengths = 5 * 10
  console.log(both / lengths)
option: 1 (x)
  why: Yes. 50 / 50. The direction is exactly the same.
option: 2
  why: Dividing by the lengths takes that away.
option: 5
  why: That is how far apart they are.
```

It goes from -1 to 1. With 1 both rows point the same way, with 0 they stand at a right angle, and with -1 they point in opposite ways. A row of zeros has no direction. Its length is 0, and dividing by that gives no score.

You can now measure both, near and alike. <<qid:js_int_10>> asks for the first, <<qid:js_int_05>> for the second.

```checkpoint
choose: Two guests like the same things, but one gives twice the marks. What do you get?
  ( ) Distance 0, angle score 1 | Their marks differ, so there is a distance.
  ( ) Distance 0, angle score 2 | The angle score stops at 1.
  (x) A distance above 0, angle score 1 | Yes. Far apart, and of one mind.
choose: Why does `[0, 0, 0]` have no angle score?
  (x) Its length is 0, and you would divide by it | Yes. You would get NaN.
  ( ) Its score is always 1 | With whom would it agree?
predict: What does this print?
  code:
    console.log(Math.hypot(6, 8))
  answer: 10
  wrong: 14 => That is the way on foot.
  wrong: 100 => Nearly. The square root is missing.
  why: 36 and 64 are 100, and the root of that is 10.
```

## From scores to shares {#int.softmax}

What will be eaten tomorrow? Theo has to go shopping. Six guests have voted for porridge, three for eggs and one for kippers. So he turns the votes into shares of the whole.

```widget cell id=plain-shares
title: Plain shares
task: Turn each number of votes into its share of all votes.
code:
  const votes = [6, 3, 1]
  const all = 10
  console.log(votes.map(v => v))
expect: [0.6,0.3,0.1]
key:
  const votes = [6, 3, 1]
  const all = 10
  console.log(votes.map(v => v / all))
accept: const votes = [6, 3, 1]; const shares = []; for (const v of votes) { shares.push(v / 10) } console.log(shares)
accept: const votes = [6, 3, 1]; let all = 0; for (const v of votes) { all += v } console.log(votes.map(v => v / all))
reject: const votes = [6, 3, 1]; const all = 10; console.log(votes.map(v => v * all))
reject: const votes = [6, 3, 1]; const all = 10; console.log(votes.map(v => all / v))
reject: const votes = [6, 3, 1]; const all = 10; console.log(votes / all)
reject: const votes = [6, 3, 1]; const all = 10; console.log(votes.map(v => v % all))
reject: const votes = [6, 3, 1]; const all = 10; console.log(votes.map(v => { v / all }))
reject: const votes = [6, 3, 1]; const all = 10; console.log(votes.map(v => v - all))
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: \*\s*0?\.1|0?\.1\s*\*|1\s*/\s*(all|10) => Good thinking, but 0.1 is a little off, as you have seen. Divide by all.
coach: votes\s*/ => That divides the whole array. Do it for one v.
coach: (all|10)\s*/\s*v => The other way round: a part of the whole.
coach: =>\s*\{(?![^}]*return) => With curly brackets you need return.
coach: v\s*[-*%]\s*(all|10) => A share is a part divided by the whole.
miss: 6 votes out of 10 are 0.6.
hint: v divided by all.
```

The shares are never below zero, and they add up to 1. A row like that is called a [[probability-distribution|probability distribution]].

But often there are no votes, only scores. A program that guesses what guests like gives porridge 2, eggs 1 and kippers 0. A score can also be -3. Then plain shares break down, because nobody can eat a share of less than nothing.

### First make them positive

We need something that makes any score positive, and leaves the order alone. `Math.exp` does that. It starts at 1, and multiplies by about 2.7 once for each step up. For each step down it divides. The result is large or tiny, but it stays above zero. (About 750 steps down it is too tiny to store, and you get 0. No breakfast is that unpopular.) This is the [[exponential]] function.

```widget predict id=zero-steps
title: No step at all
prompt: What does this print?
code:
  console.log(Math.exp(0))
option: 0
  why: No step up, and none down. Where does it start?
option: 1 (x)
  why: Yes. It starts at 1, and there is no step to take.
option: 2.7
  why: About that would be one step up.
```

So raise all three scores:

```js body id=raise-them
const scores_now = [2, 1, 0]
const raised = scores_now.map(
  s => Math.exp(s))
console.log(raised[0].toFixed(2))
console.log(raised[1].toFixed(2))
console.log(raised[2].toFixed(2))
```

```output
7.39
2.72
1.00
```

(`toFixed(2)` makes a text with two digits behind the point.) And now the shares, as before: each one divided by all of them together. These two steps, first `Math.exp` and then shares, are called [[softmax]].

```widget scene id=shares
title: From three scores to three shares
step: The scores for porridge, eggs and kippers.
  row score 2 1 0
step: Math.exp makes each of them positive.
  row score 2 1 0
  row raised 7.39!new 2.72!new 1!new
step: Together that is 11.11.
  row raised 7.39!read 2.72!read 1!read
  box all number 11.11 new
step: Each one divided by 11.11. Here are the shares in per cent.
  meter porridge 67/100
  meter eggs 24/100
  meter kippers 9/100
```

A dish that stands one step above another gets a share about 2.7 times as large, however high the two stand. So it does not matter if every score goes up by 10. The steps between them stay the same, and so do the shares.

Programs that guess the next word of a sentence end like this, with one share for each word or piece of a word. But do not read too much into it. A share of 0.67 says how strongly the program leans to porridge. Whether the program is right is another question.

You can now explain what softmax does. <<qid:js_int_01>> lets you build it.

```checkpoint
choose: What do the shares from a softmax add up to?
  (x) 1 | Yes. That is the whole.
  ( ) The sum of the scores | The scores can be anything. Shares are parts of one whole.
  ( ) 0 | Each of them is above zero.
choose: Every score goes up by 10. What do the shares do?
  (x) They stay as they are | Yes. Only the steps between the scores count.
  ( ) They grow | They still have to make one whole.
  ( ) They become equal | The first is still one step above the second.
predict: Two dishes have the same score, 3. What is the share of each?
  code:
    const up = Math.exp(3)
    console.log(up / (up + up))
  answer: 0.5
  wrong: 1 => There is another dish, and it wants its share.
  why: One part out of two equal parts, whatever the score.
```

## The breakfast slip {#int.promises}

You have ordered eggs. Theo does not come running with them, because eggs take time, and Theo takes a little more. But you do get something at once: a slip of paper. It is not the eggs. It says that there will be eggs.

In JavaScript such a slip is called a [[promise]]. You will get one in many places where an answer takes a while. We have no kitchen here, so this function plays the cook:

```js item id=after
function after(ms, dish) {
  return new Promise(done => {
    setTimeout(done, ms, dish)
  })
}
```

You need not write this one yourself, only use it. But here is how it works. [[timer|setTimeout]] is an alarm clock. After `ms` thousandths of a second it calls `done`, and hands it the dish. `new Promise` makes the empty slip, and `done` writes on it. (`new` is a word for chapter 5.)

```js body id=eggs-please uses=after
const slip = after(50, 'eggs')
console.log('Reading the paper')
const dish = await slip
console.log(dish)
```

```output
Reading the paper
eggs
```

`after` returns at once, and what you get is the slip. The next line can run while Theo is busy. Then comes [[await]]. It waits until the slip is filled in, and gives you what is on it.

```widget scene id=slip
title: From the order to the eggs
step: You order. Theo sets his clock.
  lane you "order eggs" new
  lane Theo "starts to cook" new
step: The slip comes back at once. There is nothing on it yet.
  lane you "take the slip"
  lane Theo "cooks"
  tile slip "waiting" new
step: You need not stand there. The program goes on to the next line.
  lane you "read the paper"
  lane Theo "cooks"
  tile slip "waiting"
step: Now you say await. From here on you wait.
  lane you "await slip" wait
  lane Theo "cooks"
  tile slip "waiting" read
step: The clock rings. Theo writes on the slip.
  lane you "await slip" wait
  lane Theo "done"
  tile slip "eggs" write
step: await hands you the eggs, and you go on.
  lane you "eggs!" new
  tile slip "eggs" read
```

```widget predict id=eat-the-paper
title: Without waiting
prompt: What does this print?
given:
  function after(ms, dish) {
    return new Promise(done => {
      setTimeout(done, ms, dish)
    })
  }
code:
  const slip = after(10, 'eggs')
  console.log(`I eat ${slip}`)
  await slip
option: I eat eggs
  why: Nobody has waited yet when this line runs.
option: I eat undefined
  why: There is something in the box. It is a promise.
option: I eat [object Promise] (x)
  why: Yes. That is the slip, and it tastes of paper.
```

This is the [[forgotten-await|forgotten await]], and everybody forgets it at times. If you find `[object Promise]` where a value should be, you know what to look for.

```widget cell id=wait-for-it
title: Eggs, not paper
task: Print the dish, and not the slip.
code:
  function after(ms, dish) {
    return new Promise(done => {
      setTimeout(done, ms, dish)
    })
  }
  const dish = after(20, 'eggs')
  console.log(`Here: ${dish}`)
expect: Here: eggs
key:
  function after(ms, dish) {
    return new Promise(done => {
      setTimeout(done, ms, dish)
    })
  }
  const dish = await after(20, 'eggs')
  console.log(`Here: ${dish}`)
accept: function after(ms, dish) { return new Promise(done => { setTimeout(done, ms, dish) }) } const dish = after(20, 'eggs'); console.log(`Here: ${await dish}`)
accept: function after(ms, dish) { return new Promise(done => { setTimeout(done, ms, dish) }) } const slip = after(20, 'eggs'); const dish = await slip; console.log('Here: ' + dish)
reject: function after(ms, dish) { return new Promise(done => { setTimeout(done, ms, dish) }) } const dish = after(20, 'eggs'); await dish; console.log(`Here: ${dish}`)
reject: function after(ms, dish) { return new Promise(done => { setTimeout(done, ms, dish) }) } const dish = await after; console.log(`Here: ${dish}`)
reject: function after(ms, dish) { return new Promise(done => { setTimeout(done, ms, dish) }) } const dish = after(0, 'eggs'); console.log(`Here: ${dish}`)
reject: function after(ms, dish) { return new Promise(done => { setTimeout(done, ms, dish) }) } const dish = after(await 20, 'eggs'); console.log(`Here: ${dish}`)
reject: function after(ms, dish) { return new Promise(done => { setTimeout(done, ms, dish) }) } const dish = Await after(20, 'eggs'); console.log(`Here: ${dish}`)
coach: Await => await takes a small letter.
coach: after\(\s*await => It goes in front of after.
coach: await\s+after\s*(;|\n|$) => Call after, with the time and the dish.
coach: (^|[\n;])\s*await\s+dish\s*(;|\n) => It waits, but the box still holds the slip. Keep what comes back.
coach: ^(?![\s\S]*await) => A slip needs a word that waits for it.
miss: Put await in front of the call, and start with Here:
hint: One word, in the line with const dish.
```

### Functions that wait

In a cell you may write `await` outside any function, as here, and in a [[top-level-await|module]] too. Inside a function you may do so only if the word `async` stands in front of it:

```js body id=async-order uses=after
async function order() {
  const dish =
    await after(9, 'tea')
  return dish + ' and toast'
}
const slip = order()
console.log('Meanwhile')
console.log(await slip)
```

```output
Meanwhile
tea and toast
```

An [[async-function|async function]] always gives you a promise. If it returns a text, you get a slip with that text on it. And it does not work in the background. It starts at once, like any function, and runs up to its first `await`. There it pauses, this one function, and the rest of the program goes on.

You can now order something, do other things, and wait for it at the right place. That is <<qid:js_int_04>>.

```checkpoint
choose: What does an async function give back?
  ( ) What stands behind return | Not directly. It is still under way.
  (x) A promise | Yes, even if it has nothing to wait for.
  ( ) undefined, until it is ready | You get something at once, and it is not nothing.
choose: What does `await` pause?
  (x) The function it stands in | Yes. Everything else goes on.
  ( ) The whole page | Then you could not even scroll.
  ( ) The cook | He is the one who works.
choose: `console.log('get up')` stands below a line with `await after(10, 'tea')`. When does it run?
  ( ) At once | The lines below an await have to wait.
  ( ) Before the tea is ordered | The lines above it come first.
  (x) When the tea is there | Yes. Then the function goes on where it stopped.
```

## One receptionist, many bells {#int.event-loop}

One guest rings, another telephones, and a third stands at the desk with a wet umbrella. Mabel has two hands and one head, and she does one thing at a time. She finishes what she is doing. Then she takes the next note from the tray.

JavaScript works like that. The cook from the last section comes along, too:

```js item id=bring-after
function after(ms, dish) {
  return new Promise(done => {
    setTimeout(done, ms, dish)
  })
}
```

Now guess the order before you look below:

```js body id=wet-umbrella uses=bring-after
console.log('first')
setTimeout(() => {
  console.log('second')
}, 0)
console.log('third')
await after(20)
```

```output
first
third
second
```

The alarm was set to 0, and still it came last. A timer never interrupts. When it rings, it only puts a note in the tray. Mabel reads the note when her hands are free. So the number is the shortest wait, and it can take longer. (On this page the program is over when its last line is done, and a timer that rings later prints nothing. So the last line waits. On a page of your own, the timer would ring all the same.)

What she is doing right now is the [[call-stack|call stack]]. It is a pile: a function calls another, that one goes on top, and the work goes on at the top. When the pile is empty, she reaches for the tray, which is called the [[task-queue|task queue]]. This coming and going, empty the pile, take a note, empty the pile, is the [[event-loop|event loop]].

```widget scene id=front-desk follows=wet-umbrella
title: The desk, the clock and the tray
step: The program is on the desk. It prints first.
  line: 1
  lane desk "the program" new
  lane clock "nothing"
  lane tray "empty"
  screen first
step: It sets a timer. That is done at once, and the program goes on.
  line: 2
  lane desk "the program"
  lane clock "set to 0" new
  lane tray "empty"
step: The clock rings, and a note goes into the tray. Nobody has time for it.
  line: 5
  lane desk "the program"
  lane clock "rings"
  lane tray "print second" new
step: The program prints third. The note is still waiting.
  line: 5
  lane desk "the program"
  lane clock "nothing"
  lane tray "print second" wait
  screen third
step: The program has to wait now, so the desk is free.
  line: 6
  lane desk "empty"
  lane clock "set to 20" new
  lane tray "print second" wait
step: Mabel takes the note, and does what it says.
  line: 3
  lane desk "print second" new
  lane clock "set to 20"
  lane tray "empty"
  screen second
step: The clock rings again. The program goes on, and there it ends.
  line: 6
  lane desk "the program" new
  lane clock "nothing"
  lane tray "empty"
```

### If somebody will not stop talking

A guest tells Mabel about his holiday. All of it. As long as he talks, the notes pile up and nobody is served. A long loop does the same to your program. No timer runs, no button answers, and the page looks dead. This is called [[blocking]]. An `await` is different, because it steps aside and lets others have the desk.

Your programs here run in a room of their own, next to the page. That is why the page lives on when you are stuck in a loop, and can stop you after three seconds.

```widget cell id=wake-up-calls
title: Two wake-up calls
task: Mr Bell wants to be woken before Mr Reed. Change the two times, and nothing else.
code:
  function after(ms, dish) {
    return new Promise(done => {
      setTimeout(done, ms, dish)
    })
  }
  setTimeout(() => {
    console.log('Bell')
  }, 40)
  setTimeout(() => {
    console.log('Reed')
  }, 20)
  await after(80)
expect:
  Bell
  Reed
key:
  function after(ms, dish) {
    return new Promise(done => {
      setTimeout(done, ms, dish)
    })
  }
  setTimeout(() => {
    console.log('Bell')
  }, 20)
  setTimeout(() => {
    console.log('Reed')
  }, 40)
  await after(80)
accept: setTimeout(() => { console.log('Bell') }, 0); setTimeout(() => { console.log('Reed') }, 20); await new Promise(done => setTimeout(done, 60))
accept: setTimeout(() => { console.log('Bell') }, 20); setTimeout(() => { console.log('Reed') }, 20); await new Promise(done => setTimeout(done, 60))
reject: setTimeout(() => { console.log('Bell') }, 60); setTimeout(() => { console.log('Reed') }, 20); await new Promise(done => setTimeout(done, 90))
reject: setTimeout(() => { console.log('Bell') }, '20'; setTimeout(() => { console.log('Reed') }, 40)
reject: setTimeout(() => { console.log('Reed') }, 0); setTimeout(() => { console.log('Bell') }, 30); await new Promise(done => setTimeout(done, 60))
reject: setTimeout(() => { console.log('Bell') }, 20); await new Promise(done => setTimeout(done, 60))
coach: ^(?![\s\S]*Reed) => And who wakes Mr Reed?
coach: ^(?![\s\S]*Bell) => And who wakes Mr Bell?
miss: The smaller number rings first. Keep both below 80.
hint: Bell needs a smaller number than Reed.
```

You can now say what runs first, and why a timer may be late.

```checkpoint
choose: You set a timer to 0. When does its function run?
  ( ) At once, in the middle of the program | A timer never interrupts.
  (x) After the running code has let go of the desk | Yes. That is the earliest moment.
  ( ) Before the first line | It has not been set by then.
choose: A loop works for two seconds. What do the timers do meanwhile?
  ( ) They run between two rounds | The desk is not free between two rounds.
  ( ) They are lost | They come late, but they come.
  (x) They wait until it is over | Yes. Their notes lie in the tray.
choose: One timer is set to 20 and prints tea. Right after it, one is set to 10 and prints toast. What do you see first?
  ( ) tea | It was set first, but it rings later.
  (x) toast | Yes. The shorter wait is over first.
  ( ) Both at the same time | The desk takes one thing at a time.
```

## All the breakfasts at once {#int.together}

Theo can fry eggs while the kettle boils. He need not stand and watch the water. It would be silly to order tea, wait for it, and only then order the eggs. So order everything, and then wait for all of it.

Here he is again, and he has two things to do:

```js item id=cook-again
function after(ms, dish) {
  return new Promise(done => {
    setTimeout(done, ms, dish)
  })
}
```

```js body id=one-tray uses=cook-again
const slips = [
  after(30, 'toast'),
  after(10, 'tea')
]
const tray =
  await Promise.all(slips)
console.log(tray[0], tray[1])
```

```output
toast tea
```

Both calls of `after` return at once, so both clocks are running by the time the array is ready. [[promise-all|Promise.all]] takes the array of slips and makes one slip out of it. That one is filled in when the last of them is. On it is an array with all the answers.

It does not start anything. The two calls have done that. All it does is wait.

Look at the order. The tea was ready first, and still it comes second. The answers stand in the order of the slips. So you know what is what, whoever was quicker.

```widget scene id=three-slips
title: Three orders, one tray
step: Three orders go out, one right after the other.
  lane toast "30 to go" new
  lane tea "10 to go" new
  lane eggs "20 to go" new
  row tray _ _ _
step: The tea is ready first. It goes to the second place.
  lane toast "20 to go"
  lane tea "ready" new
  lane eggs "10 to go"
  row tray _ tea!new _
step: Then the eggs.
  lane toast "10 to go"
  lane tea "ready"
  lane eggs "ready" new
  row tray _ tea eggs!new
step: Now the toast. The tray is full.
  lane toast "ready" new
  lane tea "ready"
  lane eggs "ready"
  row tray toast!new tea eggs
step: It took 30, as long as the slowest. One after the other would be 60.
  meter together 30/60
  row tray toast tea eggs
```

Things that are under way at the same time are called [[concurrency|concurrent]]. The waiting overlaps, and that is where the time is saved. Your own lines still take turns at the desk.

```widget predict id=who-is-first
title: The quick kettle
prompt: What does this print?
given:
  function after(ms, dish) {
    return new Promise(done => {
      setTimeout(done, ms, dish)
    })
  }
code:
  const [a, b] = await Promise.all(
    [after(40, 'eggs'),
      after(10, 'tea')])
  console.log(a)
option: eggs (x)
  why: Yes. The eggs were ordered first, so they stand first.
option: tea
  why: Ready first, but ordered second.
option: undefined
  why: Both answers are there.
```

```widget cell id=toast-and-tea
title: On one tray
task: Wait for both, and print them as one array.
code:
  function after(ms, dish) {
    return new Promise(done => {
      setTimeout(done, ms, dish)
    })
  }
  const a = after(30, 'toast')
  const b = after(20, 'tea')
  const both = [a, b]
  console.log(both)
expect: ["toast","tea"]
key:
  function after(ms, dish) {
    return new Promise(done => {
      setTimeout(done, ms, dish)
    })
  }
  const a = after(30, 'toast')
  const b = after(20, 'tea')
  const both =
    await Promise.all([a, b])
  console.log(both)
accept: function after(ms, dish) { return new Promise(done => { setTimeout(done, ms, dish) }) } console.log(await Promise.all([after(30, 'toast'), after(20, 'tea')]))
accept: function after(ms, dish) { return new Promise(done => { setTimeout(done, ms, dish) }) } const a = after(30, 'toast'); const b = after(20, 'tea'); console.log([await a, await b])
reject: function after(ms, dish) { return new Promise(done => { setTimeout(done, ms, dish) }) } const a = after(30, 'toast'); const b = after(20, 'tea'); const both = Promise.all([a, b]); console.log(both)
reject: function after(ms, dish) { return new Promise(done => { setTimeout(done, ms, dish) }) } const a = after(30, 'toast'); const b = after(20, 'tea'); const both = await [a, b]; console.log(both)
reject: function after(ms, dish) { return new Promise(done => { setTimeout(done, ms, dish) }) } const a = after(30, 'toast'); const b = after(20, 'tea'); const both = await Promise.all(a, b); console.log(both)
reject: function after(ms, dish) { return new Promise(done => { setTimeout(done, ms, dish) }) } const a = after(30, 'toast'); const b = after(20, 'tea'); const both = await Promise.all([b, a]); console.log(both)
reject: function after(ms, dish) { return new Promise(done => { setTimeout(done, ms, dish) }) } const a = after(30, 'toast'); const b = after(20, 'tea'); const both = await promise.all([a, b]); console.log(both)
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: \bpromise\.all|Promise\.All => It is written Promise.all
coach: all\(\s*a\s*, => It wants one array: [a, b]
coach: \[\s*b\s*,\s*a\s*\] => The toast comes first.
coach: await\s+\[ => An array is no slip.
coach: ^(?![\s\S]*await) => Something has to wait.
miss: await Promise.all([a, b]) gives you the array to print.
hint: Promise.all([a, b]) is one slip for both.
```

And if one of the orders fails? Then the big slip fails at once, and you do not get the other answers from it. The others run on all the same, because nobody has told Theo to stop. What you can do about a failure comes next.

You can now start many things and wait for them once. <<qid:js_int_06>> does it with three.

```checkpoint
choose: Three waits of 2 seconds are started together. How long does the whole take?
  (x) About 2 seconds | Yes. They all wait at the same time.
  ( ) About 6 seconds | That is one after the other.
  ( ) Less than 1 second | The slowest one decides.
choose: One of three orders fails. What becomes of the other two?
  (x) They run on, but Promise.all has failed | Yes. Their answers do not reach you this way.
  ( ) You get two answers | It is all or nothing here.
spot: Two dishes, but this prints undefined. Which line is to blame?
  given:
    function after(ms, dish) {
      return new Promise(done => {
        setTimeout(done, ms, dish)
      })
    }
  code:
    const two = [
      after(30, 'toast'),
      after(10, 'tea')
    ]
    const got = Promise.all(two)
    await got
    console.log(got.length)
  answer: 5
  why: got holds the slip, and a slip has no length. The await has to stand here.
  why 6: It does wait, and keeps nothing.
  because: wrong result
  output: 2
  fixed: const got = await Promise.all(two)
```

## Catching what falls {#int.errors}

About once a week Theo burns the toast. That is no reason to close the hotel. Somebody says "burnt", Mabel hears it, the smell goes out of the window, and breakfast goes on. A program can be as calm as that.

```js body id=burnt
function toast(minutes) {
  if (minutes > 4) {
    throw new Error('burnt')
  }
  return 'toast'
}
try {
  console.log(toast(2))
  console.log(toast(9))
  console.log('Enjoy it')
} catch (error) {
  console.log(error.message)
}
console.log('Next, please')
```

```output
toast
burnt
Next, please
```

[[throw]] stops the work on the spot. It throws something, and that is usually an [[error-object|error]]: a small object with a `message` that says what went wrong. You make it with `new Error(...)`.

If nobody catches it, the program stops, as you know from chapter 1. Until now that was always the end. [[try-catch|try and catch]] are a net. The lines in `try` are tried. As soon as one of them throws, the rest of the block is skipped, and `catch` gets the error. If nothing goes wrong, `catch` is skipped. After it, the program goes on in either case. If you do not need the error, leave its name out and write `catch {`.

```widget scene id=falling-tray
title: How far does the tray fall?
step: Two minutes are fine. The first line prints.
  tile try "toast(2)" new
  screen toast
step: Nine are not. The function throws, and ends there.
  tile try "toast(9)"
  frame toast minutes=9 new
  tile error "burnt" new
step: The error falls out of it. The next line is skipped.
  tile try "skips the rest"
  tile error "burnt" moved
step: catch gets it, and prints its message.
  tile catch "wakes up" new
  tile error "burnt" read
  screen burnt
step: And then things go on as usual.
  screen Next, please
```

Where should you put a net? Where you know what to do about a fall: say sorry, take another value, or ask again. An empty `catch` is worse than none. The mistake is still there, and now nobody hears about it.

```widget cell id=bad-handwriting
title: Bad handwriting
task: This note is no JSON, so the program stops. Catch the error, and print: Theo cannot read this
code:
  const note = 'two eggs, please'
  const order = JSON.parse(note)
  console.log(order)
expect: Theo cannot read this
key:
  const note = 'two eggs, please'
  try {
    const order = JSON.parse(note)
    console.log(order)
  } catch (error) {
    console.log('Theo cannot read this')
  }
accept: const note = 'two eggs, please'; try { console.log(JSON.parse(note)) } catch { console.log('Theo cannot read this') }
accept: const note = 'two eggs, please'; let order; try { order = JSON.parse(note) } catch (e) { order = 'Theo cannot read this' } console.log(order)
reject: const note = 'two eggs, please'; const order = JSON.parse(note); try { console.log(order) } catch (error) { console.log('Theo cannot read this') }
reject: const note = 'two eggs, please'; try { const order = JSON.parse(note); console.log(order) } catch (error) { console.log(error.message) }
reject: const note = 'two eggs, please'; try { const order = JSON.parse(note); console.log(order) }
reject: const note = 'two eggs, please'; try { const order = JSON.parse(note); console.log(order) } catch (error) { }
reject: const note = 'two eggs, please'; try { const order = JSON.parse(note); console.log(order) } catch (error) { console.log('theo cannot read this') }
reject: const note = 'two eggs, please'; try { console.log('Theo cannot read this'); JSON.parse(note) } catch (error) { console.log(error) }
coach: JSON\.parse[\s\S]*\btry\b => The fall comes before the net. Put JSON.parse inside try.
coach: ^(?![\s\S]*\btry\b) => Put the lines with order inside try { }
coach: ^(?![\s\S]*\bcatch\b) => And who catches it?
coach: log\(\s*\w+(\.message)?\s*\)\s*;?\s*\}\s*$ => Print the sentence from the task.
miss: The sentence is printed in catch: Theo cannot read this
hint: try { ... } catch (error) { ... }
```

### A slip that says no

A promise can fail too. Then the slip comes back with an error on it, and this is called a [[rejection]]. `await` reads the slip and throws that error right there. So `try` and `catch` work as before, as long as there is an `await` between them. Without one, the slip lies on the table, and nobody reads what is on it. Some places then stop the program, and a web page carries on without a word on the screen.

```widget spot id=nobody-waits
title: The net has a hole
prompt: This cook always fails, but the error gets past the net. Which line has the hole?
given:
  async function cook() {
    throw new Error('burnt')
  }
code:
  try {
    cook()
  } catch {
    console.log('No toast today')
  }
answer: 2
why: Without await nobody reads the slip in here.
why 3: The net is good. The name may be left out.
fixed: await cook()
```

You can now let a step fail without losing the rest. <<qid:js_int_09>> needs a net.

```checkpoint
predict: What does this print?
  code:
    let said = 'a'
    try {
      said += 'b'
      throw new Error('oh')
      said += 'c'
    } catch {
      said += 'd'
    }
    console.log(said)
  answer: abd
  wrong: abcd => The rest of try is skipped after a throw.
  wrong: ab => It is caught, and the lines in catch run.
  why: Up to the throw, then catch, then on.
choose: What does `catch (error)` receive?
  ( ) The line in which it happened | The line alone would not help much.
  (x) What was thrown, mostly an error with a message | Yes. You read it with error.message.
choose: An order fails, and nobody waits for it inside `try`. What does `catch` catch?
  ( ) The error, as always | It would need an await for that.
  (x) Nothing | Yes. It is on the slip, and nobody in there reads it.
```

## Recap {#int.recap}

Your programs can now remember, wait, and fall without breaking anything.

- The inner of two boxes hides the outer one, and a closure keeps the box itself: <<sec:javascript:int.scope|Who can see which box>>, <<sec:javascript:int.closures|The porter who remembers>>.
- `bill[item]` looks into the box first, and JSON is a text: <<sec:javascript:int.objects|Drawers without a fixed label>>, <<sec:javascript:int.json|Posting an object>>.
- 0.1 is a little off, and `NaN` is not equal to itself: <<sec:javascript:int.numbers|Numbers with a sense of humour>>.
- Multiply pair by pair, or fly straight there: <<sec:javascript:int.vectors|A guest in three numbers>>, <<sec:javascript:int.distance|Near and alike>>.
- Softmax makes shares out of scores: <<sec:javascript:int.softmax|From scores to shares>>.
- A promise is a slip, and `await` gets you the eggs: <<sec:javascript:int.promises|The breakfast slip>>. `Promise.all` waits for the whole tray: <<sec:javascript:int.together|All the breakfasts at once>>.
- A timer waits for a free desk: <<sec:javascript:int.event-loop|One receptionist, many bells>>.
- `catch` hears a promise only with `await`: <<sec:javascript:int.errors|Catching what falls>>.

Now try <<qid:js_int_02>>, <<qid:js_int_04>> and <<qid:js_int_09>>.
