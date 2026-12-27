## A corridor of rooms {#intro.arrays}

Three guests came down for breakfast. You could make three boxes, one for each name. With twelve guests that would be twelve boxes, and a lot of typing before the first egg. And how would you ask for the next one? Boxes do not stand in any order.

An [[array]] is a corridor of rooms. The whole corridor has one name, and there is one value in each room. The rooms stand side by side, in the order in which you wrote them.

```js body id=breakfast
const corridor = [
  'Pettigrew', 'Bell', 'Reed'
]
console.log(corridor[1])
```

```output
Bell
```

```widget anatomy id=three-names
title: Three names in one array
code: ['Pettigrew', 'Bell', 'Reed']
piece: [ | a square bracket | The corridor begins.
piece: 'Pettigrew' | the first value | It may be a text, a number, or anything else a box can hold.
piece: , | a comma | Between two values.
piece: 'Bell' | the second value | The order stays as you wrote it.
piece: , | another comma | You need one between each two.
piece: 'Reed' | the last value | No comma has to follow it.
piece: ] | the other bracket | The corridor ends.
```

A value in an array is called an [[element]]. An array may stand on one line or on several. JavaScript reads on until the square bracket closes.

To take one out, write the name of the array and a number in square brackets, as in `corridor[1]`.

### Start at 0

You asked for 1 and got Bell, who is the second. Is that a mistake? No, it is Britain. There you walk in from the street on the ground floor, and the first floor is one flight up. The Grand Pigeon numbers its floors like that, from 0.

Arrays do the same. The number in the square brackets is the [[index]]. It tells you the number of rooms to walk past. For the first one you pass none, so its index is 0. For the second you pass one. You will get used to it sooner than you think, and then you may catch yourself counting stairs from 0.

```widget scene id=ground-floor follows=breakfast
title: Which door is number 1?
step: One name, three rooms. Under the corridor stands the index of each.
  line: 1
  row corridor Pettigrew Bell Reed
step: Line 4 asks for index 1. Start at the door, where the index is 0.
  line: 4
  row corridor Pettigrew Bell Reed
  expr corridor[{1}]
step: Walk past one room, and you stand before Bell.
  line: 4
  row corridor Pettigrew Bell!read Reed
  expr corridor[{1}]
step: The value goes to the screen. Bell also stays in the corridor.
  line: 4
  row corridor Pettigrew Bell Reed
  screen Bell
```

You can print a whole array too, with `console.log(corridor)`. This page shows it with its brackets and commas, and no spaces between the values. Other places space it out a little. It is the same array.

```widget cell id=first-guest
title: First come, first served
task: Print the first guest of corridor.
code:
  const corridor = [
    'Pettigrew', 'Bell', 'Reed'
  ]
  console.log(corridor[2])
expect: Pettigrew
key:
  const corridor = [
    'Pettigrew', 'Bell', 'Reed'
  ]
  console.log(corridor[0])
accept: const corridor = ['Pettigrew', 'Bell', 'Reed']; const first = corridor[0]; console.log(first)
accept: const corridor = ['Pettigrew', 'Bell', 'Reed']; console.log(corridor[1 - 1])
reject: const corridor = ['Pettigrew', 'Bell', 'Reed']; console.log(corridor[1])
reject: const corridor = ['Pettigrew', 'Bell', 'Reed']; console.log(corridor)
reject: const corridor = ['Pettigrew', 'Bell', 'Reed']; console.log(corridor(0))
reject: const corridor = ['Pettigrew', 'Bell', 'Reed']; console.log('corridor[0]')
coach: log\(\s*["'] => In quote marks, that is only a text.
coach: corridor\s*[({.]\s*\d|corridor\s+\d => The index stands in square brackets.
coach: corridor\[\s*["']?[A-Za-z]\w+ => Ask with the index, and not with a word.
coach: corridor\[0\][\s\S]*corridor\[ => Only the first guest is asked for.
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: corridor\[1\] => 1 is the second room. Where does the count begin?
coach: log\(\s*corridor\s*\) => That is everybody. Put an index in square brackets behind the name.
coach: corridor\[2\] => That is still Reed, the last one.
miss: Write corridor, then the index of the first room in square brackets.
hint: The count begins at 0.
```

You can now keep a row of values under one name, and take out the one you want. Questions five and six of the Introductory tier are about that: <<qid:js_intro_05>> and <<qid:js_intro_06>>.

```checkpoint
predict: What does this print?
  code:
    const keys = [
      'attic', 'cellar',
      'pantry', 'gate'
    ]
    console.log(keys[2])
  answer: pantry
  wrong: cellar => That is index 1. The count begins at 0.
  why: Index 2 means: walk past two of them. The third is the pantry.
choose: Which index has the first element of an array?
  (x) 0 | Yes. You walk past nobody to get there.
  ( ) 1 | That is the room next to it.
  ( ) It depends on the array | The first one has the same index in every array.
spot: The last line should print cellar, but it stops with an error. Which line has the mistake?
  code:
    const keys = [
      'attic', 'cellar'
    ]
    console.log(keys(1))
  answer: 4
  fixed: console.log(keys[1])
  why: The index stands in square brackets, not in round ones.
```

## How many, and one too far {#intro.length}

The man who built the lift had one button to spare. So there is a button 3, in a house with floors 0, 1 and 2. Press it on a day when the lift works, and the doors open onto bare bricks.

An array can tell you [[array-length|how long it is]]. Write a dot and `length` behind its name.

```js body id=floors
const floors = [
  'desk', 'rooms', 'attic'
]
console.log(floors.length)
console.log(floors[2])
console.log(floors[3])
```

```output
3
attic
undefined
```

There are 3 elements, and the last index is 2. Count along with your finger: 0, 1, 2. Because the count begins at 0, the last index is one less than the length.

What about index 3? No such room. JavaScript does not complain. It gives you [[undefined]], its value for "there is nothing here". Reading [[out-of-range|one too far]] is quiet, so you may not notice it at once. If the word undefined turns up on your screen, check your index first. It is a clue and not an insult. The program does not stop here, and carries on with the bricks in its hands.

```widget scene id=one-too-far follows=floors
title: The button that leads nowhere
step: Three elements. Their indexes are 0, 1 and 2.
  line: 1
  row floors desk rooms attic
step: length counts the elements. There are 3.
  line: 4
  row floors desk rooms attic
  screen 3
step: Index 2 is the last room. That is 3 - 1.
  line: 5
  row floors desk rooms attic!read
  screen attic
step: Nobody ever built a room 3. You get undefined, and the program goes on.
  line: 6
  row floors desk rooms attic
  screen undefined
```

To reach the [[last-element|last element]] of an array, let JavaScript do the sum: `floors[floors.length - 1]`. It works out what is in the square brackets first, and uses the result as the index. That still works when somebody adds a floor.

```widget predict id=length-as-index
prompt: What does this print?
code:
  const floors = [
    'desk', 'rooms', 'attic'
  ]
  console.log(floors[floors.length])
option: attic
  why: That is index 2. The length is 3.
option: undefined (x)
  why: Yes. The length is one more than the last index.
option: 3
  why: The 3 is used here as an index. What is in that room?
```

```widget cell id=last-bell
title: The last bell
task: Print the last bell of bells. Use its length, so that it also works with more bells.
code:
  const bells = [
    'desk', 'door', 'kitchen'
  ]
  console.log(bells.length)
expect: kitchen
key:
  const bells = [
    'desk', 'door', 'kitchen'
  ]
  console.log(bells[bells.length - 1])
accept: const bells = ['desk', 'door', 'kitchen']; const last = bells.length - 1; console.log(bells[last])
accept: const bells = ['desk', 'door', 'kitchen']; console.log(bells[-1 + bells.length])
reject: const bells = ['desk', 'door', 'kitchen']; console.log(bells[bells.length])
reject: const bells = ['desk', 'door', 'kitchen']; console.log(bells.length - 1)
reject: const bells = ['desk', 'door', 'kitchen']; console.log(bells[-1])
reject: const bells = ['desk', 'door', 'kitchen']; console.log(bells[length - 1])
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: bells\[\s*\d+\s*\] => That is a fixed number. Work it out from bells.length.
coach: ["']kitchen["']\s*,\s*["'`]|bells\.push\( => You have added a bell. Is the last one on the screen? Then your line is right. This task wants kitchen.
coach: log\(\s*["'] => In quote marks, that is only a text.
coach: lenght|Length|LENGTH => Check how you spelt length.
coach: length\s*\( => length takes no round brackets.
coach: bells\s*\( => The index stands in square brackets.
coach: \[\s*length => Whose length? Write bells.length.
coach: bells\[\s*bells\.length\s*\] => One too far. Take 1 away.
coach: bells\[\s*-\s*1\s*\] => There is no room before the first.
coach: log\(\s*bells\.length\s*(-\s*1\s*)?\) => Use that number as an index.
miss: In square brackets stands the length minus 1.
hint: The last index is bells.length - 1
```

Now add a fourth bell at the end, and run it again. The page still waits for kitchen. So if your line is right, it says Not yet, and you see the new bell. If you see kitchen, your index is a fixed number. Work it out from the length.

You can now count an array and reach its end, and you know what `undefined` wants to tell you. Try <<qid:js_intro_07>>.

```checkpoint
predict: What does this print?
  code:
    const bells = [
      'desk', 'door',
      'kitchen', 'attic'
    ]
    console.log(bells.length)
  answer: 4
  wrong: 3 => That is the last index. The length counts them all.
  why: Four elements, so the length is 4.
choose: An array has 8 elements. What is its last index?
  ( ) 8 | One too far. The count begins at 0.
  (x) 7 | Yes. 8 minus 1.
  ( ) 9 | Two too far.
choose: What happens when you read one element too far?
  (x) You get undefined | Yes, and no error.
  ( ) You get the last element again | It does not turn round.
  ( ) The program stops | No, it goes on.
```

## One thing with labelled drawers {#intro.objects}

Two facts about the lift are worth writing down. Does it work today? And how many floors does it serve? An array could hold both: `[false, 3]`. But who will know in a week what the false was about?

An [[object]] keeps facts that belong together, and each fact has a label. Think of a small cabinet with drawers. Each drawer has a label on the front, and one value inside.

```js body id=lift-card
const lift = {
  works: false,
  floors: 3
}
console.log(lift.floors)
```

```output
3
```

```widget anatomy id=lift-pieces
code:
  const lift = {
    works: false,
    floors: 3
  }
piece: const lift = | the box | It holds the whole cabinet.
piece: { | a curly bracket | The object begins.
piece: works | the key | The label on the first drawer.
piece: : | a colon | Between a label and what is in the drawer.
piece: false | its value | What is in the drawer.
piece: , | a comma | Between one drawer and the next.
piece: floors: 3 | the second property | Again a key, a colon and a value.
piece: } | the other bracket | The object ends.
```

One drawer, label and content together, is a [[property]]. Its label is the [[key]]. To open a drawer, write the name of the object, a dot and the key: `lift.floors`. This is called [[dot-notation|dot notation]]. Read it as "the floors of lift". You have met this dot before, in `console.log`.

A key needs no quote marks, as long as it follows the rules for names. The values follow the rules you know: a text takes quote marks, a number takes none.

So when do you take an array, and when an object? Take an array for many things of one kind, such as guests. Take an object for several facts about one thing, such as a guest.

```widget scene id=drawers follows=lift-card
title: Opening one drawer
step: One object with two properties. Each has its label.
  line: 1
  object lift object works=false floors=3
step: The dot opens the drawer with the label floors. The other one stays shut.
  line: 5
  object lift object works=false floors=3
  expr lift.{floors}
step: The 3 goes to the screen. It is still in the drawer, too.
  line: 5
  object lift object works=false floors=3
  screen 3
```

### Changing a drawer, and adding one

With `=` you put a new value in a drawer: `lift.works = true`. If the object has no such drawer yet, it gets one: `lift.age = 60`.

That works with a `const` box too, which may surprise you. `const` means that the box `lift` keeps this cabinet and takes no other. What is in the drawers may change. Mabel may tidy the cabinet as often as she likes, as long as nobody carries it out.

You can print a whole object as well. This page then puts quote marks around the keys, and other places may not. It is the same cabinet, seen through another window.

```widget predict id=wrong-label
title: One letter
prompt: What does this print?
code:
  const lift = { floors: 3 }
  console.log(lift.flors)
option: 3
  why: The label is floors, with two o's. JavaScript does not guess.
option: Nothing, only an error
  why: That is what a misspelt box gives you. A misspelt drawer is quiet.
option: undefined (x)
  why: Yes. There is no drawer with this label, and no error either.
```

```widget cell id=add-a-drawer
title: Which room was it?
task: Give guest a third property: room, with the value 7. Then print it.
code:
  const guest = {
    surname: 'Pettigrew',
    years: 19
  }
  console.log(guest.years)
expect: 7
key:
  const guest = {
    surname: 'Pettigrew',
    years: 19,
    room: 7
  }
  console.log(guest.room)
accept: const guest = { surname: 'Pettigrew', years: 19 }; guest.room = 7; console.log(guest.room)
accept: const guest = { surname: 'Pettigrew', years: 19, room: 7 }; console.log(guest['room'])
reject: const guest = { surname: 'Pettigrew', years: 19 }; console.log(guest.room)
reject: const guest = { surname: 'Pettigrew', years: 19, room: 7 }; console.log(guest)
reject: const guest = { surname: 'Pettigrew', years: 19, room: 7 }; console.log(room)
reject: const guest = { surname: 'Pettigrew', years: 19 room: 7 }; console.log(guest.room)
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: 19\s+room => A comma is missing behind 19.
coach: ,\s*room\s*= => Inside the curly brackets, a colon stands between key and value.
coach: == => To store a value, write one =.
coach: \}\s*;?\s*room\s*[:=] => Say whose room it is: guest.room = 7
coach: log\(\s*guest\.room\s*\)[\s\S]*guest\.room\s*= => The drawer is filled too late.
coach: ^(?![\s\S]*room["']?\]?\s*[:=]) => No drawer is called room yet. Add it below years, or with guest.room =
coach: log\(\s*["'] => In quote marks, that is only a text.
coach: log\(\s*room\s*\) => Say whose room it is: guest.room
coach: log\(\s*guest\s*\) => That is the whole cabinet. Open one drawer.
coach: log\(\s*guest\.(years|surname) => The room is in there. Print only that drawer.
miss: Put 7 in a drawer called room, and print guest.room.
hint: Behind 19 comes a comma, and on the next line room: 7
```

### Drawers inside drawers

A drawer can hold any value, also an array or [[nested-data|another object]]. Then you use one dot after the other, from the outside in.

```js body id=two-dots
const hotel = {
  rooms: 12,
  owner: {
    first: 'Mabel',
    pet: 'cat'
  }
}
console.log(hotel.owner.first)
```

```output
Mabel
```

`hotel.owner` is the inner object, and `.first` opens a drawer in there.

You can now keep what belongs together in one place, and ask for it by its label. Two questions of the Introductory tier are waiting: <<qid:js_intro_08>> and <<qid:js_intro_09>>.

```checkpoint
fill: Which sign stands between a key and its value?
  code:
    const room = {
      beds[[1]] 2
    }
    console.log(room.beds)
  output: 2
  blank: : | the sign
  wrong: = => That is for boxes. In an object there is another sign.
  why: A colon stands between the label and what is in the drawer.
predict: What does this print?
  code:
    const hotel = {
      owner: { pet: 'Semicolon' },
      pet: 'none'
    }
    console.log(hotel.owner.pet)
  answer: Semicolon
  wrong: none => That is hotel.pet. Here you open owner first.
  why: Open owner, and in there open pet. That is the cat.
spot: JavaScript cannot read this program. After which line is a comma missing?
  code:
    const room = {
      beds: 2
      view: 'sea'
    }
  answer: 2
  fixed: beds: 2,
  why: Between two properties stands a comma. Lines alone do not separate them.
```

## What text can do {#intro.text}

Igor writes the signs for the hall, and he writes them small. Mrs Pettigrew would like them larger. She has said so in capitals.

You know that `+` joins text. The word for it is [[concatenation]]. It adds no spaces of its own, so put them in the quote marks: `'Room ' + 7`.

A text can also do things itself. Write a dot behind it, then the name of what you want, then round brackets. That is a [[method-call|method call]].

```js body id=louder
const sign = 'quiet please'
console.log(sign.toUpperCase())
console.log(sign)
```

```output
QUIET PLEASE
quiet please
```

`toUpperCase` gives you the text in capitals. `toLowerCase` does the opposite, and `trim` takes away spaces at both ends. These are [[string-methods|string methods]]. Each of them hands you a new text, and the old one stays as it was. A text never changes. If you want to keep the new one, put it in a box.

```widget scene id=text-stays follows=louder
title: Two signs out of one
step: The box holds a text in small letters.
  line: 1
  box sign string "quiet please" new
step: toUpperCase reads it and hands you a new text, in capitals.
  line: 2
  box sign string "quiet please" read
  screen QUIET PLEASE
step: The box still holds the old one.
  line: 3
  box sign string "quiet please" read
  screen quiet please
```

How long is a text? Ask as you ask an array: `'Bell'.length` is 4. Here there are no brackets, because [[string-length|the length]] is a property. Spaces count too, and many an emoji counts as two.

### Numbers and text

What a guest types into a form reaches your program as a text, even when it looks like a number. `Number('12')` makes a number of it, and `String(12)` goes the other way. This is [[type-conversion|type conversion]]. Not every text will do. `Number('soap')` gives you `NaN`, short for "not a number", and so does `Number('12 beds')`. There is more about this odd fellow in <<sec:javascript:int.numbers|a later chapter>>.

```widget predict id=plus-in-a-row
title: Plus, plus
prompt: What does this print?
code: console.log('room ' + 1 + 2)
option: room 3
  why: JavaScript goes from left to right. When does it meet the 2?
option: room 1 2
  why: Joining adds no space.
option: room 12 (x)
  why: Yes. 'room ' + 1 is a text already, so the 2 is joined on as well.
```

```widget cell id=shout
title: Louder, please
task: Print the text in notice in capitals, with an exclamation mark at the end.
code:
  const notice = 'mind the step'
  console.log(notice)
expect: MIND THE STEP!
key:
  const notice = 'mind the step'
  console.log(notice.toUpperCase() + '!')
accept: const notice = 'mind the step'; const loud = notice.toUpperCase(); console.log(loud + '!')
accept: const notice = 'mind the step'; console.log((notice + '!').toUpperCase())
reject: const notice = 'mind the step'; console.log(notice.toUpperCase())
reject: const notice = 'mind the step'; console.log(notice.toUpperCase + '!')
reject: const notice = 'mind the step'; console.log(notice + '!')
reject: const notice = 'mind the step'; console.log(notice.toUpperCase(), '!')
reject: const notice = 'mind the step'; console.log(notice.toUppercase() + '!')
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: ["']notice => In quote marks, notice is only a word.
coach: ["']!["']\.to => That turns only the ! into capitals.
coach: toUpperCase\(\s*notice => The text goes in front of the dot: notice.toUpperCase()
coach: ^(?![\s\S]*toUpperCase) => The capitals come from notice.toUpperCase()
coach: toUpperCase(?!\s*\() => A method needs its round brackets: toUpperCase()
coach: \(\)\s*["'!]|\+\s*! => The ! takes quote marks, and a plus in front of them.
coach: \(\)\s*, => A comma puts a space in between. Use a plus.
coach: ["'] +!|! +["'] => There is a space too many next to the !.
coach: (^|[;\n])\s*notice\.toUpperCase\(\)\s*[;\n] => The capitals were made, and nobody kept them.
coach: ^(?![\s\S]*!) => And the exclamation mark? Join it on with a plus.
miss: Take notice.toUpperCase() and join '!' on with a plus.
hint: First the capitals, then + '!'
```

### A quote mark inside

The apostrophe in Igor's is the same sign as a single quote mark. So `'Igor's desk'` ends too early. Use double quotes outside: `"Igor's desk"`. Or put a backslash in front of it: `'Igor\'s desk'`. That is called an [[escape]]. The backslash tells JavaScript that this quote mark is a part of the text and not its end.

You can now join, measure and change text, and get a number out of it.

```checkpoint
predict: What does this print?
  code: console.log('Reed'.length)
  answer: 4
  wrong: 3 => That would be the index of the last letter.
  why: Four letters. The quote marks are not counted.
choose: `sign` holds a text. What does `sign.toUpperCase()` do to it?
  (x) Nothing, it gives you a new text | Yes. Put the new one in a box if you need it.
  ( ) It turns its letters into capitals | The new text has capitals. And the old one?
  ( ) It empties the box | Reading a box does not empty it.
choose: What does `Number('12') + 1` give?
  ( ) 121 | It would, without Number.
  (x) 13 | Yes. The text has become a number, so + adds.
  ( ) NaN | '12' does look like a number, so it works.
```

## Text with holes in it {#intro.templates}

Mabel has a stack of printed cards for the hall. Each says "____ in ____". She fills in the guest and the room, and nobody has to write the whole card again.

JavaScript has such cards too. They are called [[template-literal|template literals]], or templates for short. The text stands there as a whole, and each blank is a hole for a value.

```js body id=welcome-card
const guest = 'Mr Reed'
const room = 4
console.log(`${guest} in ${room}`)
```

```output
Mr Reed in 4
```

```widget anatomy id=one-hole
code: const sign = `Room ${room} now`
given: const room = 4
piece: const sign = | the box | A template is a text.
piece: ` | a backtick | The template begins.
piece: Room | plain text | Printed as it is.
piece: ${ | the hole opens | Two signs.
piece: room | what goes in | JavaScript looks in the box.
piece: } | the hole closes | Plain text again.
piece: now | more text | With its space.
piece: ` | a backtick | The template ends.
```

The sign at both ends is a backtick. On many keyboards it is left of the 1, and on a Mac it may be beside the left Shift key. On some it sits to the right, near Backspace. There you press Shift with it, and then the space bar. On an iPhone, hold down the single quote mark, and it appears among the choices. On Android, look on the second page of signs. No luck? Copy one from the cell below.

Putting a value into the text like this is called [[interpolation]]. You could do the same with plus signs:

`guest + ' in ' + room`

But then the spaces hide between the quote marks, and one is soon forgotten. In a template you see the sentence as it will be. For two short pieces, a plus is fine. From three pieces on, a template is kinder to your eyes.

In quote marks there are no holes. JavaScript then prints the dollar sign and the brackets as they stand.

What stands in the hole is an expression. So a sum will do as well: `${rooms * 2}`. So will a drawer, `${guest.years}`, or an element, `${bells[0]}`. JavaScript works it out first, and turns the result into text.

```widget predict id=backtick-or-quote
title: Look at the ends
prompt: What does this print?
code:
  const beds = 2
  console.log(`${beds} beds`)
  console.log('${beds} beds')
option: 2 beds ⏎ 2 beds
  why: The second one has other ends.
option: Nothing, only an error
  why: Both lines are good JavaScript.
option: 2 beds ⏎ ${beds} beds (x)
  why: Yes. Only backticks make holes.
```

```widget cell id=room-card
title: Fill in the card
task: Print 'Room 7 has 2 beds'. Take both numbers out of their boxes.
code:
  const room = 7
  const beds = 2
  console.log(`Room ${room}`)
expect: Room 7 has 2 beds
key:
  const room = 7
  const beds = 2
  console.log(`Room ${room} has ${beds} beds`)
accept: const room = 7; const beds = 2; const card = `Room ${room} has ${beds} beds`; console.log(card)
accept: const room = 7; const beds = 2; console.log('Room ' + room + ' has ' + beds + ' beds')
reject: const room = 7; const beds = 2; console.log('Room ${room} has ${beds} beds')
reject: const room = 7; const beds = 2; console.log(`Room {room} has {beds} beds`)
reject: const room = 7; const beds = 2; console.log(`Room room has beds beds`)
reject: const room = 7; const beds = 2; console.log(`Room ${room} has ${beds} beds.`)
reject: const room = 7; const beds = 2; console.log(`Room ${room}has ${beds} beds`)
reject: const room = 7; const beds = 2; console.log(`Room ${room} has ${bed} beds`)
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: beds\s*=\s*3\b => A third bed! Does the sentence say 3? Then your holes work. The task is about 2 beds.
coach: ´ => That is an accent, not a backtick.
coach: log\(\s*Room => The first backtick is missing.
coach: ["'][^"'`\n]*\$\{ => Those are quote marks. A template needs backticks.
coach: (^|[^$])\{\s*(room|beds)\s*\} => A hole begins with a dollar sign: ${
coach: \$[(]?(room|beds) => Curly brackets make the hole: ${ }
coach: \{\s*beds\s*\} has => The two holes have changed places.
coach: ^(?![\s\S]*has) => The sentence goes on: has, and more.
coach: ["'`]room\b => Room has a capital in the task.
coach: beds\. *` => No full stop is asked for.
coach: \}[A-Za-z]|[A-Za-z]\$\{ => A space is missing next to a hole.
miss: Compare your sentence with the task, sign by sign: Room 7 has 2 beds.
hint: You have the first half already.
```

Now put a third bed in the room, and run it again. Does your sentence know? (The page still waits for 2.)

You can now write a sentence with values in it, the way it will look. <<qid:js_intro_10>> asks for one.

```checkpoint
choose: How does a hole in a template begin?
  (x) `${` | Yes. A dollar sign and a curly bracket.
  ( ) `{` | On its own, this bracket is printed as it stands.
  ( ) `$(` | Nearly. Look at the bracket.
predict: What does this print?
  code: console.log(`${3 * 4} rooms`)
  answer: 12 rooms
  wrong: 3 * 4 rooms => What stands in the hole is worked out first.
  why: The hole takes the result of the sum.
choose: The screen shows `Floor ${floor}`, with the dollar sign. What went wrong?
  ( ) The box floor is empty | Then you would see Floor undefined.
  ( ) A hole takes texts only | It takes any expression.
  (x) The text has quote marks at its ends | Yes. Only backticks make holes.
```

## Better questions {#intro.logic}

"May I use the lift?" That depends on two things. It has to work today, and you and your trunk must not be too heavy. You could put one `if` inside another. But one question can also ask both at once.

```js body id=may-i
const works = true
const kilos = 90
if (works && kilos <= 80) {
  console.log('Hop in')
} else {
  console.log('Stairs, sorry')
}
```

```output
Stairs, sorry
```

These are the [[logical-operators|logical operators]]:

- `&&` means and. Both sides have to be true.
- `||` means or. One of them is enough, and both are fine.
- `!` means not. It turns true into false, and false into true. Read `!works` as "not working".

JavaScript asks the left side first. With `false && …` or `true || …` the answer is known by then, and it [[short-circuit|does not look at the right side]].

In a long question, round brackets show what belongs together: `(sunny && warm) || brave`. JavaScript takes the `&&` first here anyway, but not every reader knows that.

```widget predict id=and-or
prompt: One is true and one is false. What does this print?
code:
  const sunny = true
  const warm = false
  console.log(sunny && warm)
  console.log(sunny || warm)
option: true ⏎ true
  why: && is strict. It wants both.
option: false ⏎ true (x)
  why: Yes. One no spoils an &&, and one yes is enough for ||.
option: false ⏎ false
  why: || is content with one, and sunny is true.
```

### More than two roads

Between `if` and `else` there is room for more questions, each with [[else-if|else if]] in front. JavaScript goes down the list and stops at the first yes. The other roads are skipped, even if they would say yes too. So put the narrow question before the wide one: ask for more than 9 before you ask for more than 2.

```js body id=which-room
const nights = 5
if (nights > 9) {
  console.log('Sea view')
} else if (nights > 2) {
  console.log('Wall view')
} else {
  console.log('Folding bed')
}
```

```output
Wall view
```

```widget scene id=three-doors follows=which-room
title: The first yes wins
step: Mr Bell stays 5 nights. The first question waits for him.
  line: 1
  fork "nights > 9?" open
step: Are 5 nights more than 9? No. On to the next question.
  line: 2
  fork "5 > 9?" no
step: Are they more than 2? Yes. This road is taken.
  line: 4
  fork "5 > 2?" yes
step: His line runs. Nobody comes to the else below it.
  line: 5
  fork "5 > 2?" yes
  screen Wall view
```

### A question that gives a value

Sometimes you want one of two values, not one of two roads. For that there is the [[conditional-operator|conditional operator]], made of `?` and `:`. Read `sunny ? 'garden' : 'lounge'` as "Sunny? Then garden, else lounge." In front stands the question. Behind `?` stands the value for yes, and behind `:` the value for no.

It fits where a value fits: behind an `=`, in the brackets of `console.log`, or in the hole of a template.

```widget cell id=open-or-shut
title: The sign on the bar
task: The bar opens at 18. Print 'open' at 18 or later, else 'shut': first for early, then for late. Use ? and : for both.
code:
  const early = 17
  const late = 18
  console.log(early)
  console.log(late)
expect:
  shut
  open
key:
  const early = 17
  const late = 18
  console.log(early >= 18 ? 'open' : 'shut')
  console.log(late >= 18 ? 'open' : 'shut')
accept: const early = 17; const late = 18; console.log(early < 18 ? 'shut' : 'open'); console.log(late < 18 ? 'shut' : 'open')
accept: const early = 17; const late = 18; console.log(early > 17 ? 'open' : 'shut'); console.log(late > 17 ? 'open' : 'shut')
reject: const early = 17; const late = 18; console.log(early > 18 ? 'open' : 'shut'); console.log(late > 18 ? 'open' : 'shut')
reject: const early = 17; const late = 18; console.log(early <= 18 ? 'shut' : 'open'); console.log(late <= 18 ? 'shut' : 'open')
reject: const early = 17; const late = 18; console.log(early >= 18 ? 'shut' : 'open'); console.log(late >= 18 ? 'shut' : 'open')
reject: const early = 17; const late = 18; console.log(early >= 18); console.log(late >= 18)
reject: const early = 17; const late = 18; console.log(early >= 18 ? open : shut); console.log(late >= 18 ? open : shut)
reject: const early = 17; const late = 18; console.log('early >= 18 ? open : shut'); console.log('late >= 18 ? open : shut')
reject: const early = 17; const late = 18; console.log(early >= 18 : 'open' ? 'shut'); console.log(late >= 18 : 'open' ? 'shut')
coach: early\s*=\s*(?!17\b)\d|late\s*=\s*(?!18\b)\d => Leave both hours alone.
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: log\(\s*["']\s*(early|late) => In quote marks, that is only a text.
coach: => => At least is written >=
coach: 18\s*: => The question mark comes first.
coach: \?\s*(open|shut)\b => open and shut are texts here, so they need quote marks.
coach: >\s*18|18\s*<(?!=) => At least is written >=
coach: <=\s*18 => Both hours are at most 18, so both get a yes.
coach: >=\s*18\s*\?\s*["']shut["']\s*:|<\s*18\s*\?\s*["']open => The two words stand the wrong way round.
coach: >=\s*17 => Then the bar opens an hour early.
coach: (early|late)\s*>=\s*18\s*\) => That prints true or false. Which word belongs to which?
coach: ["'](Open|Shut|OPEN|SHUT|closed) => The two words are open and shut, in small letters.
coach: log\(\s*(early|late)\s*\) => That prints the hour itself. Ask about it first.
coach: ^(?![\s\S]*log[\s\S]*log) => One line for each hour.
coach: ^(?![\s\S]*late[\s\S]*late)(?=[\s\S]*early[\s\S]*early)|log\([^\n;]*late[^\n;]*[;\n]\s*console\.log\([^\n;]*early => First early, then late.
miss: First the question, then ? and one word, then : and the other.
hint: early >= 18 is the first question.
```

Why two hours? They stand on either side of the edge. A sign that is slightly wrong gives itself away there, and one hour alone would have let it pass.

### What counts as yes

An `if` wants true or false. Give it something else, and JavaScript takes it as one of the two. `0`, the empty text `''` and `undefined` count as false. Most other values count as true, and are called [[truthy]]. That is why `if (guests)` can mean "if there are any guests", as long as guests is a number. The full list of the false ones is short, and comes in <<sec:javascript:int.numbers|a later chapter>>.

```widget predict id=zero-or-text
title: Two zeros
prompt: What does this print?
code:
  if (0) {
    console.log('number')
  }
  if ('0') {
    console.log('text')
  }
option: text (x)
  why: Yes. The number 0 counts as false. The text has a sign in it, so it is not empty.
option: number ⏎ text
  why: The number 0 counts as false.
option: Nothing
  why: The number stays quiet. But is '0' an empty text?
```

You can now join questions, line them up, and choose a value in one line.

```checkpoint
choose: Which row holds only values that count as false?
  ( ) `0`, `'0'`, `false` | '0' is a text with a sign in it. It counts as true.
  ( ) `''`, `[]`, `0` | Even an empty array counts as true.
  (x) `0`, `''`, `undefined` | Yes. All three count as false.
predict: What does this print?
  code:
    const age = 70
    if (age > 12) {
      console.log('adult')
    } else if (age > 65) {
      console.log('senior')
    }
  answer: adult
  wrong: senior => That would be true too. But who is asked first?
  why: The first yes wins. To find seniors, ask for them first.
fill: Which sign stands between the two values?
  code:
    const wet = true
    console.log(wet ? 'in' [[1]] 'out')
  output: in
  blank: : | the sign
  wrong: else => That word goes with if. Here one sign does the job.
  why: The question mark comes behind the question, and the colon between the values.
```

## Teaching the hotel a trick {#intro.functions}

Forty times a day somebody asks Mabel what a stay costs. The question is the same each time, and only the number of nights is new. She has worked it out so often that she could do it asleep, and on Mondays she does.

Let us teach the hotel to do it. A [[function]] is a piece of program with a name. You write it once, and use it as often as you like. If the price goes up, there is one line to change. The rules for the name are the same as for a box.

```js body id=nights-cost
function nights_cost(nights) {
  return nights * 45
}
console.log(nights_cost(3))
console.log(nights_cost(10))
```

```output
135
450
```

```widget anatomy id=function-pieces
code:
  function nights_cost(nights) {
    return nights * 45
  }
piece: function | the keyword | A trick follows.
piece: nights_cost | the name | You choose it.
piece: (nights) | the parameter | A box for what is handed in.
piece: { | a curly bracket | The work begins.
piece: return | the way out | Hands back one value.
piece: nights * 45 | the value | Worked out first.
piece: } | the other bracket | The work ends.
```

Lines 1 to 3 only teach the trick. Nothing is printed, and nothing is worked out yet. That happens when you [[function-call|call]] the function, with its name and round brackets: `nights_cost(3)`.

The box between the brackets is the [[parameter]]. The value you hand over is the [[argument]]. Here the 3 goes into the box `nights`. With every call you get a fresh box, so the second guest does not pay for the first. A function may have more than one parameter, with commas between them, or none at all. The round brackets stay even then.

What [[return-value|return]] hands back takes the place of the call. So `nights_cost(3)` is an expression, and its value is 135. You can print it, put it in a box, or go on with it. `nights_cost(3) + 6` adds a bath, for example.

```widget scene id=there-and-back
title: There and back again
step: JavaScript comes to the call. First it has to know what nights_cost(3) is.
  expr console.log({nights_cost(3)})
step: It goes to the function. The 3 lands in a new box called nights.
  expr console.log({nights_cost(3)})
  frame nights_cost nights=3
step: The sum is worked out there. 3 * 45 is 135.
  expr return {nights * 45}
  frame nights_cost nights=3
step: return takes 135 back. The box has done its work, and it is gone.
  expr console.log({135})
step: Now the line can finish its own job.
  expr console.log({135})
  screen 135
```

`return` also ends the function. Lines below it do not run, however good they are. Put what still has to happen above it. And start the value on the same line as `return`, or `undefined` comes back.

Is one line worth a function? If you need it in three places, yes. And its name tells the reader what the sum is for. `nights * 45` keeps that to itself.

### Printing is not returning

These two are often mixed up. `console.log` shows a value to you. `return` gives it back to the program, which can go on working with it. Shouting the price through the hall is one thing. Handing over the bill is another. A function [[missing-return|without return]] hands back `undefined`.

```widget predict id=shown-or-given
title: Shown or given?
prompt: What does this print?
code:
  function ring() {
    console.log('Ding')
  }
  const answer = ring()
  console.log(answer)
option: Ding ⏎ undefined (x)
  why: Yes. It printed a word, and handed back nothing.
option: Ding ⏎ Ding
  why: The word went to the screen. Nobody handed it back.
option: Ding
  why: The last line prints as well. What is in the box?
```

And `ring` without brackets? That is the function itself, not its result. Nothing rings.

```widget cell id=beds-for
title: Two beds in every room
task: Write a function beds_for that takes rooms and returns two beds for each. The last line then prints 24.
code:
  function beds_for(rooms) {
    return rooms
  }
  console.log(beds_for(12))
expect: 24
key:
  function beds_for(rooms) {
    return rooms * 2
  }
  console.log(beds_for(12))
accept: function beds_for(rooms) { return rooms + rooms }; console.log(beds_for(12))
accept: function beds_for(rooms) { const beds = 2 * rooms; return beds }; console.log(beds_for(12))
reject: function beds_for(rooms) { rooms * 2 }; console.log(beds_for(12))
reject: function beds_for(rooms) { console.log(rooms * 2) }; console.log(beds_for(12))
reject: function beds_for(rooms) { return rooms + 2 }; console.log(beds_for(12))
reject: function beds_for(rooms) { return rooms * 2 }; console.log(beds_for)
reject: function beds_for(rooms) { return 'rooms * 2' }; console.log(beds_for(12))
coach: Return => return takes a small letter.
coach: function beds_for\(\s*\) => What comes in needs a box: rooms.
coach: rooms\s*[x×X]\s*2|2\s*[x×X]\s*rooms => Times is a star: *
coach: \*\* => One star is enough.
coach: return\s*[;\n] => The value has to start on the same line as return.
coach: return\s+rooms\s*[;\n][\s\S]*return => The first return ends the function.
coach: log\(\s*beds_for\s*\) => Without brackets nothing is called.
coach: log\(\s*beds_for\(\s*\) => Hand over a number: beds_for(12)
coach: return\s*["']|log\(\s*["'] => In quote marks it is only a text.
coach: return\s+rooms\s*\+\s*2\b => Two for each room, so times 2 and not plus 2.
coach: \{[^}]*console\.log[^}]*\} => Hand the number back with return.
coach: ^(?![\s\S]*console) => The last line has to print what comes back.
coach: ^(?![\s\S]*\breturn\b) => The function works it out, and tells nobody.
miss: Behind return, work out two beds for each room.
hint: Only the line with return needs a change.
```

You can now teach JavaScript a trick of your own, hand it a value, and use what comes back.

```checkpoint
predict: What does this print?
  code:
    function count_keys(rooms) {
      rooms * 2
    }
    console.log(count_keys(12))
  answer: undefined
  wrong: 24 => It was worked out. But was it handed back?
  why: There is no return, so you get undefined.
choose: What is the difference between `ring` and `ring()`?
  (x) The first is the function, the second calls it | Yes. The brackets make it run.
  ( ) None, the brackets are for show | The brackets do the work.
  ( ) The first is for texts, the second for numbers | Brackets have nothing to do with types.
predict: What does this print?
  code:
    function wake(guest) {
      return 'Morning, ' + guest
      console.log('Get up!')
    }
    console.log(wake('Reed'))
  answer: Morning, Reed
  wrong: Get up! => That line stands below return.
  why: return ends the function, so the line below it never runs.
```

## Recap {#intro.recap}

You came with a few boxes. Now you have a corridor, a cabinet and a trick.

- An array counts from 0: <<sec:javascript:intro.arrays|A corridor of rooms>>.
- The last index is the length minus 1: <<sec:javascript:intro.length|How many, and one too far>>.
- An object has labelled drawers: <<sec:javascript:intro.objects|One thing with labelled drawers>>.
- Methods give you a new text: <<sec:javascript:intro.text|What text can do>>.
- Backticks make holes: <<sec:javascript:intro.templates|Text with holes in it>>.
- The first yes wins: <<sec:javascript:intro.logic|Better questions>>.
- `return` hands a value back: <<sec:javascript:intro.functions|Teaching the hotel a trick>>.

The Introductory tier has ten questions. Start with <<qid:js_intro_01>>.
