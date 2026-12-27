## The floor plan {#exp.classes}

The lift has worked for nine days in a row. Mabel is so encouraged that she orders a second one. Soon two lifts will stand side by side. Both do the same things, and each is on a floor of its own.

You could write two objects by hand, with everything in them twice. Or you draw a plan once, and build from it as often as you like. Such a plan is a [[class]]:

```js item id=lift-plan
class Lift {
  constructor(floor) {
    this.floor = floor
  }
  up() {
    this.floor += 1
  }
}
```

A plan carries nobody upstairs. To get a real lift, you build one, with [[new-keyword|new]]:

```js body id=two-lifts-code uses=lift-plan
const left = new Lift(0)
const right = new Lift(2)
left.up()
console.log(left.floor)
console.log(right.floor)
```

```output
1
2
```

Each of the two is an [[instance]] of the class. That is a grand word for "one of those". Each has its own drawers. When the left one goes up, the right one stays where it is.

```widget anatomy id=plan-pieces
title: Reading the plan
code:
  class Lift {
    constructor(floor) {
      this.floor = floor
    }
    up() {
      this.floor += 1
    }
  }
piece: class Lift { | the plan | Its name starts with a capital.
piece: constructor(floor) { | the building work | Done once for each new lift.
piece: this.floor = floor | a drawer | Filled with what was handed in.
piece: } | a curly bracket | The lift is built.
piece: up() { | a method | Something every lift can do.
piece: this.floor += 1 | its work | One floor higher.
piece: } | a curly bracket | End of the method.
piece: } | the last one | End of the plan.
```

What happens at `new Lift(2)`? JavaScript makes a new object and runs the [[constructor]] on it. The 2 goes into the parameter, as in any function. The constructor fills the drawers, and you get the finished lift. You have seen `new` in front of `Promise` and `Error`. Those are classes too, and their plans come with JavaScript.

By custom, the name of a class has a capital. It tells everybody that `new` belongs in front. If you forget `new` in front of a class of your own, you get a TypeError. `typeof` will not warn you. It calls a class a `function`.

### Which lift is "this"?

The plan is drawn before there is any lift, so it cannot name one. It says [[this]] instead. That works like "my room". Two guests say the same words and mean two rooms.

In the call `left.up()`, `this` is what stands in front of the dot: `left`. In the constructor it is the lift that is being built. Leave the word out, and `floor += 1` looks for a box called floor. There is none.

A function that belongs to an object, like `up`, is a [[method]]. In a class you write it without the word `function`, and with no comma between two of them.

```widget scene id=two-lifts follows=two-lifts-code
title: One plan, two lifts
step: A new object. The constructor puts 0 in its drawer.
  line: 1
  object left Lift floor=0 new
step: The same plan again, and another object.
  line: 2
  object left Lift floor=0
  object right Lift floor=2 new
step: Now a call. In front of the dot stands left, so this means left.
  line: 3
  object left Lift floor=0 read
  object right Lift floor=2
  label this -> left new
step: The method changes the drawer of this lift.
  line: 3
  object left Lift floor=1 write
  object right Lift floor=2
  label this -> left
step: The left lift is on floor 1.
  line: 4
  object left Lift floor=1 read
  object right Lift floor=2
  screen 1
step: The right one never heard of it.
  line: 5
  object left Lift floor=1
  object right Lift floor=2 read
  screen 2
```

```widget cell id=minibar
title: The minibar, as a class
task: Give Minibar a method take() that takes one bottle away. Call it once on bar. The screen should show 3.
code:
  class Minibar {
    constructor(bottles) {
      this.bottles = bottles
    }
  }
  const bar = new Minibar(4)
  console.log(bar.bottles)
expect: 3
key:
  class Minibar {
    constructor(bottles) {
      this.bottles = bottles
    }
    take() {
      this.bottles -= 1
    }
  }
  const bar = new Minibar(4)
  bar.take()
  console.log(bar.bottles)
accept: class Minibar { constructor(bottles) { this.bottles = bottles } take() { this.bottles-- } } const bar = new Minibar(4); bar.take(); console.log(bar.bottles)
reject: class Minibar { constructor(bottles) { this.bottles = bottles } take() { bottles -= 1 } } const bar = new Minibar(4); bar.take(); console.log(bar.bottles)
reject: class Minibar { constructor(bottles) { this.bottles = bottles } take() { this.bottles -= 1 } } const bar = new Minibar(4); console.log(bar.bottles)
reject: class Minibar { constructor(bottles) { this.bottles = bottles } take() { this.bottles -= 1 } } const bar = new Minibar(4); bar.take; console.log(bar.bottles)
coach: function\s+take => In a class, a method has no function in front.
coach: (^|[^.\w])take\(\)\s*[;\n]\s*console => Say whose bottle: bar.take()
coach: bar\.take(?!\s*\() => Without brackets nothing is called.
coach: [{;\n]\s*bottles\s*(-|=) => Whose bottles? Put this. in front.
coach: ^(?![\s\S]*bar\.take) => Nobody takes a bottle yet: bar.take()
miss: The method stands below the constructor, and the call above the last line.
hint: Look at up() in the class Lift.
```

### A method on its own

`left.up` without brackets is the function itself. You may put it in a box and call it later. But then nothing stands in front of a dot any more, and [[lost-this|this is lost]].

```widget spot id=bare-method
title: The button does nothing good
prompt: The program stops inside up(). Which line here is to blame?
given:
  class Lift {
    constructor(floor) {
      this.floor = floor
    }
    up() {
      this.floor += 1
    }
  }
code:
  const left = new Lift(0)
  const press = left.up
  press()
answer: 2
why: Only the function goes into the box, and not its lift. An arrow keeps the two together.
because: stops elsewhere
fixed: const press = () => left.up()
```

And here is the difference that chapter 3 promised you. An arrow function has no `this` of its own. It uses the one from around the place where it was written.

You can now describe a kind of object once, and build as many as you need. Try <<qid:js_exp_01>>.

```checkpoint
choose: What is `this` in the call `right.up()`?
  ( ) The class Lift | That is the plan. The call is about one lift.
  (x) The lift called right | Yes. It stands in front of the dot.
  ( ) The lift that was built last | It has nothing to do with the order.
predict: What does this print?
  code:
    class Lift {}
    console.log(typeof Lift)
  answer: function
  wrong: object => You would get that for new Lift().
  wrong: class => A good guess, but typeof has no such word.
  why: For typeof, a class is a function that you call with new.
spot: Which line has the mistake?
  code:
    class Key {}
    const front = new Key()
    const back = Key()
  answer: 3
  fixed: const back = new Key()
  why: A class cannot be called without new. That is a TypeError.
```

## A suite is a room, and more {#exp.inheritance}

Room 9 has been promoted. It has a bath, a view of the wall and a small chocolate on the pillow, and it is now called a suite. Everything else is as in any other room. Do you have to draw a whole new plan for that?

No. A class can build on another one, and say only what is different. This is [[inheritance]], and the word for it in the code is `extends`:

```js item id=room-plan
class Room {
  constructor(number) {
    this.number = number
  }
  describe() {
    return `Room ${this.number}`
  }
  beds() {
    return 2
  }
}
class Suite extends Room {
  describe() {
    return 'Suite with a bath'
  }
}
```

```js body id=grand-room uses=room-plan
const nine = new Suite(9)
console.log(nine.describe())
console.log(nine.beds())
console.log(nine.number)
```

```output
Suite with a bath
2
9
```

`Suite` says nothing about beds, and yet it knows the answer. JavaScript looks for a method in the class of the object first. If it is not there, it looks in the class behind `extends`, which is called the parent. The first find counts, so a child may have a version of its own.

`Suite` has no constructor either. So the one of `Room` does the building, and room 9 gets its number.

```widget scene id=looking-up
title: Who knows about beds?
step: Somebody asks for nine.beds(). nine is a Suite, so the search begins there.
  expr nine.{beds()}
  tile Suite "describe" read
  tile Room "describe, beds"
step: No beds here. The search goes on in the parent.
  expr nine.{beds()}
  tile Suite "describe"
  tile Room "describe, beds" read
step: Room has it. The answer is 2.
  expr nine.{beds()}
  tile Suite "describe"
  tile Room "describe, beds" read
  screen 2
step: And nine.describe()? That is found at once. Nobody asks Room.
  expr nine.{describe()}
  tile Suite "describe" read
  tile Room "describe, beds"
  screen Suite with a bath
```

### Asking the parent

Often you want what the parent does, and a little more. Then say [[super]]. `super.describe()` calls the `describe` of the parent. And `super(number)` in a constructor lets the parent do its part of the building.

If a child has a constructor of its own, `super(...)` has to come before the first `this`. The room must stand before you hang up the pictures.

```widget spot id=pictures-first
title: Too early
prompt: The program stops. Which line has the mistake?
given:
  class Room {
    constructor(number) {
      this.number = number
    }
  }
code:
  class Suite extends Room {
    constructor(number) {
      this.bath = true
      super(number)
    }
  }
  const nine = new Suite(9)
answer: 3
why: super(number) builds the room, and it comes too late here. That is a ReferenceError.
```

```widget cell id=and-a-bath
title: And a bath
task: Give Suite its own describe(). It takes what the room says, and joins ' and a bath' to it. That should work for any number of beds.
code:
  class Room {
    constructor(beds) {
      this.beds = beds
    }
    describe() {
      return `${this.beds} beds`
    }
  }
  class Suite extends Room {
  }
  const nine = new Suite(2)
  const ten = new Suite(3)
  console.log(nine.describe())
  console.log(ten.describe())
expect:
  2 beds and a bath
  3 beds and a bath
key:
  class Room {
    constructor(beds) {
      this.beds = beds
    }
    describe() {
      return `${this.beds} beds`
    }
  }
  class Suite extends Room {
    describe() {
      return super.describe() +
        ' and a bath'
    }
  }
  const nine = new Suite(2)
  const ten = new Suite(3)
  console.log(nine.describe())
  console.log(ten.describe())
accept: class Room { constructor(beds) { this.beds = beds } describe() { return `${this.beds} beds` } } class Suite extends Room { describe() { return `${super.describe()} and a bath` } } const nine = new Suite(2); const ten = new Suite(3); console.log(nine.describe()); console.log(ten.describe())
reject: class Room { constructor(beds) { this.beds = beds } describe() { return `${this.beds} beds` } } class Suite extends Room { describe() { return super.describe() + 'and a bath' } } const nine = new Suite(2); const ten = new Suite(3); console.log(nine.describe()); console.log(ten.describe())
reject: class Room { constructor(beds) { this.beds = beds } describe() { return `${this.beds} beds` } } class Suite extends Room { describe() { return this.describe() + ' and a bath' } } const nine = new Suite(2); const ten = new Suite(3); console.log(nine.describe()); console.log(ten.describe())
reject: class Room { constructor(beds) { this.beds = beds } describe() { return `${this.beds} beds` } } class Suite extends Room { describe() { return '2 beds and a bath' } } const nine = new Suite(2); const ten = new Suite(3); console.log(nine.describe()); console.log(ten.describe())
reject: class Room { constructor(beds) { this.beds = beds } describe() { return `${this.beds} beds` } } class Suite extends Room { describe() { return ' and a bath' } } const nine = new Suite(2); const ten = new Suite(3); console.log(nine.describe()); console.log(ten.describe())
coach: this\.describe => That calls itself, for ever. Ask the parent: super.
coach: super\.describe(?!\s*\() => A call needs its brackets: super.describe()
coach: \+\s*["'`]and => A space is missing in front of and.
coach: ^(?![\s\S]*super) => What the room says comes from super.describe()
miss: Return super.describe() with ' and a bath' behind it.
hint: The method stands between the curly brackets of Suite.
```

When is a parent the right idea? Say it out loud. "A suite is a room" makes sense. "A bath is a room" does not, at least not here. A room has a bath, so `bath` becomes a property. Is, or has: that is the whole test.

You can now build a plan on top of another one, and change only what differs. <<qid:js_exp_02>> asks for that.

```checkpoint
choose: A class says `extends Room` and has no constructor. What happens at `new`?
  ( ) An error | None is needed.
  ( ) The object stays empty | Somebody else fills the drawers.
  (x) The constructor of Room does the work | Yes. It is found in the parent.
predict: What does this print?
  code:
    class Room {
      sign() {
        return 'quiet'
      }
    }
    class Library extends Room {
      sign() {
        return 'very ' + super.sign()
      }
    }
    const books = new Library()
    console.log(books.sign())
  answer: very quiet
  wrong: quiet => The search begins with Library, and it has a sign of its own.
  why: super.sign() is quiet, and Library puts very in front.
choose: Every guest has a suitcase. How do you write that?
  ( ) `class Suitcase extends Guest` | Is a suitcase a guest?
  ( ) `class Guest extends Suitcase` | Is a guest a suitcase?
  (x) With a property, `guest.suitcase` | Yes. Has becomes a property, is becomes a class.
```

## A drawer that does sums {#exp.accessors}

A bill has two numbers on it: the nights and the coins. If you keep both in drawers, one of them is wrong sooner or later. Somebody changes the nights and forgets the coins. Better keep the nights only, and work out the coins whenever anybody looks.

```js body id=bill-code
class Bill {
  constructor(nights) {
    this.nights = nights
  }
  get coins() {
    return this.nights * 45
  }
}
const bill = new Bill(2)
console.log(bill.coins)
bill.nights = 3
console.log(bill.coins)
```

```output
90
135
```

The word `get` in front turns a method into a getter. From outside it looks like a drawer, so you read it without brackets: `bill.coins`. Inside there is no number at all. JavaScript runs the function each time somebody reads.

```widget scene id=worked-out
title: Nothing in the drawer
step: The bill keeps one number: the nights.
  object bill Bill nights=2
step: Somebody reads bill.coins. That runs the function behind get.
  object bill Bill nights=2 read
  expr return {this.nights * 45}
step: The 90 is handed over. It is stored nowhere.
  object bill Bill nights=2
  screen 90
step: Now there are 3 nights. The next reader gets a new sum.
  object bill Bill nights=3 write
  expr return {this.nights * 45}
  screen 135
```

### A drawer with a guard

The partner of `get` is `set`. It runs when somebody stores a value, so it can look at the value first. The Grand Pigeon has a cellar, but nobody is meant to go there:

```js item id=guarded-lift
class Lift {
  constructor() {
    this.now = 0
  }
  get floor() {
    return this.now
  }
  set floor(n) {
    if (n >= 0) {
      this.now = n
    }
  }
}
```

A getter or a setter is also called an [[accessor]]. Note the drawer `now`. The setter needs another name for the value itself. If it stored in `this.floor`, it would call itself, over and over, until JavaScript gives up.

```widget predict id=no-cellar
title: Floor minus one
prompt: What does this print?
given:
  class Lift {
    constructor() {
      this.now = 0
    }
    get floor() {
      return this.now
    }
    set floor(n) {
      if (n >= 0) {
        this.now = n
      }
    }
  }
code:
  const lift = new Lift()
  lift.floor = 2
  lift.floor = -1
  console.log(lift.floor)
option: -1
  why: Is -1 at least 0?
option: 0
  why: The 2 was fine.
option: 2 (x)
  why: Yes. The -1 was left at the door.
```

What if there is a getter and no setter, as in `Bill`? In a class or a module, storing a value there is an error. In old-style code, such as the cells of this page, nothing happens, and nobody tells you.

```widget cell id=in-weeks
title: Nineteen years, in weeks
task: Give Stay a getter weeks: the nights divided by 7. The last line then prints 3.
code:
  class Stay {
    constructor(nights) {
      this.nights = nights
    }
  }
  const visit = new Stay(14)
  visit.nights = 21
  console.log(visit.weeks)
expect: 3
key:
  class Stay {
    constructor(nights) {
      this.nights = nights
    }
    get weeks() {
      return this.nights / 7
    }
  }
  const visit = new Stay(14)
  visit.nights = 21
  console.log(visit.weeks)
accept: class Stay { constructor(nights) { this.nights = nights } get weeks() { const n = this.nights; return n / 7 } } const visit = new Stay(14); visit.nights = 21; console.log(visit.weeks)
reject: class Stay { constructor(nights) { this.nights = nights } weeks() { return this.nights / 7 } } const visit = new Stay(14); visit.nights = 21; console.log(visit.weeks)
reject: class Stay { constructor(nights) { this.nights = nights } get weeks() { return nights / 7 } } const visit = new Stay(14); visit.nights = 21; console.log(visit.weeks)
reject: class Stay { constructor(nights) { this.nights = nights } get weeks() { this.nights / 7 } } const visit = new Stay(14); visit.nights = 21; console.log(visit.weeks)
reject: class Stay { constructor(nights) { this.nights = nights; this.weeks = nights / 7 } } const visit = new Stay(14); visit.nights = 21; console.log(visit.weeks)
coach: weeks\(\)[\s\S]*visit\.weeks\(\) => Read a getter without brackets.
coach: this\.weeks\s*= => That is stored once. A getter follows the nights.
coach: ^(?![\s\S]*\bget\b)[\s\S]*\bweeks\(\)\s*\{ => Put the word get in front of weeks().
coach: ^(?![\s\S]*\bget\b) => Write get weeks() below the constructor.
coach: (return|[{\n])\s*nights\s*/ => Whose nights? this.nights
coach: ^(?![\s\S]*return[\s\S]*visit) => Hand the result back with return.
miss: Below the constructor: get weeks() and a return.
hint: Look at get coins() in the class Bill.
```

The nights change after the visit is made. A getter notices, and a stored number does not.

You can now offer a value that is always up to date, and turn a bad one away. Try <<qid:js_exp_05>>.

```checkpoint
choose: `coins` is a getter. How do you read it?
  (x) `bill.coins` | Yes. Like a drawer.
  ( ) `bill.coins()` | That tries to call a number. A TypeError.
  ( ) `get bill.coins` | get stands only in the class.
predict: What does this print?
  code:
    class Shelf {
      constructor() {
        this.now = 5
      }
      get cups() {
        return this.now
      }
      set cups(n) {
        if (n <= 12) {
          this.now = n
        }
      }
    }
    const shelf = new Shelf()
    shelf.cups = 40
    console.log(shelf.cups)
  answer: 5
  wrong: 40 => What does the setter ask first?
  why: 40 is not at most 12, so the 5 stays.
choose: A class has a getter `coins` and no setter. In a module, you write `bill.coins = 9`. What happens?
  ( ) The getter gives 9 from now on | Nothing was stored.
  (x) An error | Yes. Old-style code would say nothing at all.
  ( ) JavaScript makes a setter | You have to write it yourself.
```

## One slip after another {#exp.then}

You know the breakfast slip. The kitchen hands you a promise, and `await` waits until it is ready. There is an older way, and you will see it in much code. You write on the slip what should happen next, and give it back.

```js body id=relay-code
const slip = Promise.resolve(2)
const eggs = slip.then(n => n * 3)
const text = eggs.then(
  n => `${n} eggs, please`)
console.log(await text)
```

```output
6 eggs, please
```

[[resolved-promise|Promise.resolve(2)]] makes a slip that is ready from the start, with a 2 on it. That is handy for trying things out. With `then` you say: when it is ready, do this with the value. Your callback gets the 2.

Now the important part. `then` gives you a new slip. On it will stand what your callback returned. So you can hang the next `then` on that one, and so on. You did the same with `filter` and `map`. Here it is called a [[then-chaining|promise chain]]. People mostly write it in one go, with a line that starts with `.then` for each step. If a callback returns a promise, the next step waits for that one first.

```widget scene id=relay follows=relay-code
title: Three slips
step: The first slip is ready at once. It holds a 2.
  line: 1
  tile slip "holds 2" new
step: then makes a second slip at once. Nothing is on it yet.
  line: 2
  tile slip "holds 2"
  tile eggs "waiting" new
step: The third slip will wait for the second.
  line: 3
  tile slip "holds 2"
  tile eggs "waiting"
  tile text "waiting" new
step: The line with await waits. Now the first callback runs: 2 * 3 is 6.
  line: 5
  tile slip "holds 2" read
  tile eggs "holds 6" write
  tile text "waiting"
step: That sets off the second callback. It makes a text.
  line: 5
  tile slip "holds 2"
  tile eggs "holds 6" read
  tile text "6 eggs, please" write
step: The last slip is ready, and the wait is over.
  line: 5
  tile slip "holds 2"
  tile eggs "holds 6"
  tile text "6 eggs, please" read
  screen 6 eggs, please
```

A callback must return something, or the next slip gets `undefined`. With curly brackets, that is soon forgotten.

```widget spot id=no-return
title: How many coins?
prompt: This prints undefined coins. Which line is to blame?
code:
  const bill = Promise.resolve(3)
    .then(n => { n * 45 })
    .then(c => `${c} coins`)
  console.log(await bill)
answer: 2
why: Curly brackets, and no return. The sum is worked out and handed to nobody.
because: wrong result
output: 135 coins
fixed: .then(n => n * 45)
```

### When does it run?

Never at once, not even on a slip that is ready. The callback goes on a short list of small jobs. When the running code is finished, JavaScript does all of these first. Only then does it take the next note from Mabel's tray, such as a timer. A small job like that is called a [[microtask]]. Below, `after` is the cook from <<sec:javascript:int.promises|the breakfast slip>>.

```widget predict id=four-lines
title: Who is first?
prompt: What does this print?
given:
  function after(ms, dish) {
    return new Promise(done => {
      setTimeout(done, ms, dish)
    })
  }
code:
  const tea = after(0, 'tea')
    .then(d => console.log(d))
  console.log('one')
  const job = Promise.resolve()
    .then(() => console.log('two'))
  console.log('three')
  await tea
option: tea ⏎ one ⏎ two ⏎ three
  why: That is the order on the page. But callbacks and timers wait.
option: one ⏎ three ⏎ tea ⏎ two
  why: The small jobs go before the next timer.
option: one ⏎ three ⏎ two ⏎ tea (x)
  why: Yes. First the running code, then the small jobs, then the timer.
```

### A slip with nothing on it

`Promise.resolve()` with empty brackets is an empty slip. So its callback is handed `undefined`, like a waiter who carries in an empty tray. Watch what that does when a parameter has the same name as a box outside:

```js body id=hidden-room
const room = 7
const slip = Promise.resolve()
  .then(room => `Room ${room}`)
console.log(await slip)
```

```output
Room undefined
```

The parameter hides the box. Leave the brackets empty, `() =>`, and the callback sees the 7.

### One catch for all

If a step fails, all the following `then` steps are skipped, down to the next [[promise-catch|catch]]. That one gets the error. What it returns goes on the next slip.

```js body id=pan-fire
const order = Promise.resolve()
  .then(() => {
    throw new Error('pan on fire')
  })
  .then(() => 'Eggs, sir')
  .catch(
    e => `Sorry, ${e.message}`)
console.log(await order)
```

```output
Sorry, pan on fire
```

```widget cell id=room-is-free
title: Two steps to a sentence
task: Add a second then to note. Out of the number it makes the text 'Room 8 is free'.
code:
  const note = Promise.resolve(7)
    .then(n => n + 1)
  console.log(await note)
expect: Room 8 is free
key:
  const note = Promise.resolve(7)
    .then(n => n + 1)
    .then(n => `Room ${n} is free`)
  console.log(await note)
accept: const note = Promise.resolve(7).then(n => n + 1).then(n => 'Room ' + n + ' is free'); console.log(await note)
accept: const note = Promise.resolve(7).then(n => n + 1).then(n => { return `Room ${n} is free` }); console.log(await note)
reject: const note = Promise.resolve(7).then(n => n + 1).then(n => { `Room ${n} is free` }); console.log(await note)
reject: const note = Promise.resolve(7).then(n => n + 1).then(n => 'Room ${n} is free'); console.log(await note)
reject: const note = Promise.resolve(7).then(n => n + 1).then(n => `Room ${n} is free`); console.log(note)
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: =>\s*\{?\s*console\.log => log prints, and hands nothing on. Let the callback give back the sentence.
coach: ["'][^"'`\n]*\$\{ => A hole needs backticks at the ends.
coach: =>\s*\{(?![\s\S]*return) => With curly brackets you need return.
coach: log\(\s*note => That prints the slip. await waits for the text.
miss: Below the first then: .then(n => ...) with the sentence.
hint: A template with one hole.
```

You can now line up steps behind a promise, with one catch under them all. <<qid:js_exp_03>> wants two steps. And <<qid:js_mas_07>> can wait until you like, but you know its trap already.

```checkpoint
predict: What does this print?
  code:
    const n = Promise.resolve(2)
      .then(x => x * 5)
      .then(x => x - 1)
      .then(x => x * 2)
    console.log(await n)
  answer: 18
  miss: Write what is on each slip, one after the other.
  why: 2, then 10, then 9, then 18.
choose: The second of five steps throws an error. There is one `catch`, at the end. Which steps are skipped?
  ( ) None, the error waits | The value they need is not there.
  (x) The three between the error and the catch | Yes. Then the catch gets the error.
  ( ) All five | The first one had run by then.
choose: When does the callback of a `then` run?
  ( ) At once, if the promise is ready | Not even then.
  (x) After the running code | Yes, and before the next timer.
  ( ) When you print the promise | Printing sets nothing off.
```

## Asking another machine {#exp.fetch}

Is there a free room at the hotel across the bay? Mabel writes to them. First an envelope comes back, with a stamp on it that says how things went. The letter is inside, and it has to be opened.

A browser asks another machine with `fetch('/rooms')`. `'/rooms'` is the address. Asking works in the same two steps, and each of them takes time. So you wait twice.

This page keeps your code away from the network, so we have to pretend. `ask` below behaves like `fetch`, but it asks nobody. Its answer is always the same, and always good news. You can skip the first six lines. The last four are the point. (An arrow function can be `async` too.)

```js item id=pretend
const paper = { rooms: 3 }
const ask = async address => ({
  ok: true,
  status: 200,
  json: async () => paper
})
```

```js body id=two-waits-code uses=pretend
const reply = await ask('/rooms')
console.log(reply.status)
const letter = await reply.json()
console.log(letter.rooms)
```

```output
200
3
```

The first `await` gives you the envelope, called the response. The second one gives you [[fetch-body|what is inside]]. `json()` reads the letter to its end, and makes a value of the text, as `JSON.parse` does. Here that is an object.

```widget scene id=two-waits follows=two-waits-code
title: Envelope first, letter second
step: The question goes out. The program waits for an envelope.
  line: 1
  tile reply "waiting" new
step: It is here. The number is on the outside. The letter is still closed.
  line: 2
  tile reply "status 200" read
  screen 200
step: json() opens it. That takes time too.
  line: 3
  tile reply "status 200" read
  tile letter "waiting" new
step: Now letter holds an object.
  line: 3
  tile reply "status 200"
  object letter object rooms=3 new
step: And you can open its drawers.
  line: 4
  tile reply "status 200"
  object letter object rooms=3 read
  screen 3
```

Forget the second `await`, and you hold a promise in your hands. A promise has no drawer called rooms.

```widget spot id=closed-letter
title: Still closed
prompt: This prints undefined. Which line is to blame?
given:
  const paper = { rooms: 3 }
  const ask = async () => ({
    json: async () => paper
  })
code:
  const reply = await ask('/rooms')
  const letter = reply.json()
  console.log(letter.rooms)
answer: 2
why: json() gives a promise. Without await, that promise goes into the box.
because: wrong result
output: 3
fixed: const letter = await reply.json()
```

### When the answer is no

The number on the envelope is the [[http-status|status]]. From 200 to 299 all is well, and then `ok` is true. 404 means that there is no such page. That is an answer too, so `fetch` does not fail. It fails when it gets no answer, for example without a connection.

```widget predict id=no-pool
title: No pool there
prompt: What does this print?
given:
  const ask = async () => ({
    ok: false,
    status: 404
  })
code:
  const reply = await ask('/pool')
  console.log(reply.ok)
  console.log('Still here')
option: Nothing, only an error
  why: An answer came. It says no, and that is an answer.
option: false
  why: And the line below it? Nothing has stopped the program.
option: false ⏎ Still here (x)
  why: Yes. You have to look at ok yourself.
```

So ask before you open: `if (!reply.ok)`. In the curly brackets you may throw an error of your own, and a `catch` can deal with it. Then both kinds of trouble end up in the same place: the answer that says no, and the answer that never came.

```widget cell id=view-letter
title: What is the view like?
task: Open the letter, and print only its property view.
code:
  const paper = { view: 'wall' }
  const ask = async () => ({
    ok: true,
    json: async () => paper
  })
  const reply = await ask('/view')
  console.log(reply.ok)
expect: wall
key:
  const paper = { view: 'wall' }
  const ask = async () => ({
    ok: true,
    json: async () => paper
  })
  const reply = await ask('/view')
  if (reply.ok) {
    const letter = await reply.json()
    console.log(letter.view)
  }
accept: const paper = { view: 'wall' }; const ask = async () => ({ ok: true, json: async () => paper }); const reply = await ask('/view'); const { view } = await reply.json(); console.log(view)
reject: const paper = { view: 'wall' }; const ask = async () => ({ ok: true, json: async () => paper }); const reply = await ask('/view'); const letter = reply.json(); console.log(letter.view)
reject: const paper = { view: 'wall' }; const ask = async () => ({ ok: true, json: async () => paper }); const reply = await ask('/view'); console.log(reply.view)
reject: const paper = { view: 'wall' }; const ask = async () => ({ ok: true, json: async () => paper }); const reply = await ask('/view'); const letter = await reply.json; console.log(letter.view)
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: reply\.view => The view stands in the letter, not on the envelope.
coach: json(?!\s*\()(?!\s*:) => json needs its brackets.
coach: ^(?![\s\S]*reply\.json) => The letter comes from reply.json()
coach: ^(?![\s\S]*await\s+reply\.json) => reply.json() needs an await too.
miss: Two steps: await reply.json(), then print its view.
```

You can now ask in two waits, and notice an answer that says no. <<qid:js_exp_04>> is waiting.

```checkpoint
choose: An answer comes with the number 204. What is `ok`?
  (x) true | Yes. From 200 to 299 all is well.
  ( ) false | It is not only 200 that is good news.
  ( ) undefined | It is always true or false.
choose: What makes `fetch` itself fail?
  ( ) A page that does not exist | Then you get an answer, with 404 on it.
  ( ) A very long letter | That only takes longer.
  (x) No connection at all | Yes. Then there is no envelope.
choose: `const letter = reply.json()` has no `await`. What is in `letter`?
  ( ) The object with the rooms | Nobody has waited for it yet.
  ( ) undefined | Something is in the box. But you cannot read it yet.
  (x) A promise | Yes. And a promise has no drawer called rooms.
```

## Row by row {#exp.element-wise}

Igor and Mabel have filled in the breakfast card as well: porridge, eggs, kippers, each from 0 to 5. Igor wrote 4, 5, 0. Mabel wrote 1, 5, 3. Where do they disagree?

You compare porridge with porridge and eggs with eggs. Never porridge with eggs. Working on two rows like this, place by place, is called [[element-wise]]. `map` can do it. It walks along one row and hands you the index as well. With the index you find the partner in the other row.

```js body id=zip-code
const igor = [4, 5, 0]
const mabel = [1, 5, 3]
const gap = igor.map(
  (n, i) => n - mabel[i])
console.log(gap)
```

```output
[3,0,-3]
```

```widget scene id=zip
title: Like a zip
step: Two rows. map walks along the first one.
  row igor 4 5 0
  row mabel 1 5 3
step: Porridge meets porridge. 4 - 1 is 3.
  row igor 4!read 5 0
  row mabel 1!read 5 3
  row gap 3!new _ _
step: Eggs meet eggs. Here they agree.
  row igor 4 5!read 0
  row mabel 1 5!read 3
  row gap 3 0!new _
step: Kippers meet kippers, and the third row is full.
  row igor 4 5 0!read
  row mabel 1 5 3!read
  row gap 3 0 -3!new
```

Do not write `igor + mabel`. With arrays, `+` makes two texts and joins them. You get `4,5,01,5,3`, which is no use to anybody.

And if one row is longer? Walk along the longer one, and the missing partners are `undefined`. A sum with `undefined` gives `NaN`. Walk along the shorter one, and the rest is left out without a word. So check the lengths first, if you are not sure of them.

```widget cell id=the-kinder-mark
title: The kinder mark
task: Print a row with the larger of the two marks at each place.
code:
  const igor = [4, 5, 0]
  const mabel = [1, 5, 3]
  console.log(igor)
expect: [4,5,3]
key:
  const igor = [4, 5, 0]
  const mabel = [1, 5, 3]
  console.log(igor.map((n, i) =>
    Math.max(n, mabel[i])))
accept: const igor = [4, 5, 0]; const mabel = [1, 5, 3]; console.log(igor.map((n, i) => n > mabel[i] ? n : mabel[i]))
accept: const igor = [4, 5, 0]; const mabel = [1, 5, 3]; const row = []; for (let i = 0; i < igor.length; i++) { row.push(Math.max(igor[i], mabel[i])) } console.log(row)
reject: const igor = [4, 5, 0]; const mabel = [1, 5, 3]; console.log(igor.map((n, i) => Math.max(n, mabel)))
reject: const igor = [4, 5, 0]; const mabel = [1, 5, 3]; console.log(Math.max(...igor, ...mabel))
reject: const igor = [4, 5, 0]; const mabel = [1, 5, 3]; console.log(igor.map((n, i) => Math.min(n, mabel[i])))
coach: =>\s*\{(?![\s\S]*return) => With curly brackets you need return.
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: Math\.min => min takes the smaller one.
coach: max\(\s*\.\.\. => That is one number for both rows.
coach: max\(\s*igor\s*, => Those are whole rows. Walk along with map.
coach: max\([^)]*\bmabel\b(?!\s*\[) => Take one out of mabel: mabel[i]
miss: map with n and i, and Math.max inside.
hint: Math.max(4, 1) is 4.
```

### One number for a whole row

How much does Igor like breakfast, all in all? Add up his marks, and divide by how many there are. That is the average. Programmers like to call it the [[mean]], which says nothing about its manners. First the tally:

```js item id=igor-tally
const igor = [4, 5, 0]
let tally = 0
for (const n of igor) {
  tally += n
}
```

```js body id=igor-average uses=igor-tally
console.log(tally)
console.log(tally / igor.length)
```

```output
9
3
```

The order matters. Divide when everything has been added, and not before:

```widget spot id=too-soon
title: A generous average
prompt: The average of 4, 5 and 0 is 3. This prints 9. Which line is to blame?
code:
  const n = 3
  const average = 4 + 5 + 0 / n
  console.log(average)
answer: 2
why: The slash goes first, so only the 0 is divided.
because: wrong result
output: 3
fixed: const average = (4 + 5 + 0) / n
```

You can now work on two rows place by place, and boil one row down to its average. Try <<qid:js_exp_06>> and <<qid:js_exp_07>>.

```checkpoint
predict: What does this print?
  code:
    const marks = [2, 3, 4]
    const tally = 2 + 3 + 4
    console.log(tally / marks.length)
  answer: 3
  wrong: 9 => That is the tally. Now share it out.
  why: 9 divided by 3 places is 3.
choose: What is the average of an empty row, worked out like this?
  ( ) 0 | The tally is 0. And what is it divided by?
  (x) NaN | Yes. 0 divided by 0. Ask for the length first.
  ( ) undefined | To JavaScript, NaN is a number. undefined is not.
choose: `long` has 3 numbers and `short` has 2. What does `long.map((n, i) => n + short[i])` give?
  ( ) Two numbers | map gives one result for each element of long.
  ( ) An error | It is quieter than that.
  (x) Three, the last one NaN | Yes. It has no partner.
```

## Shares without an explosion {#exp.stable-softmax}

Softmax turns scores into shares. It raises each score with `Math.exp`, and divides by the sum of all. That works well for scores like 3 or 5. Now a machine hands you 800 and 799.

```js body id=too-big
console.log(Math.exp(800))
console.log(Infinity / Infinity)
```

```output
Infinity
NaN
```

`Math.exp` multiplies by about 2.7 for each step up. After 800 steps the result has more than 300 digits. No JavaScript number goes that far, so you get `Infinity`. This is called [[overflow]], as with a bath. The sum is `Infinity` too, and then you divide one by the other. The result is no share at all.

### Turn everybody down

Remember what shares depend on. Add 10 to every score, and they stay the same. Take the same number away from each, and they stay the same as well. Only the gaps between the scores count.

So take the largest score away from all of them first. The loudest is then 0, and the others are below it:

```js body id=quiet
console.log(Math.exp(800 - 800))
console.log(Math.exp(799 - 800))
```

```output
1
0.36787944117144233
```

Nothing can run over now. `Math.exp(0)` is 1, and below zero it is less than 1. The rest goes on as before. This is the [[stable-softmax|stable softmax]], and it is how real libraries do it.

```widget scene id=too-loud
title: Loud scores, then quiet ones
step: Two loud scores.
  row scores 800 799
step: Math.exp raises them. Both run over.
  row scores 800 799
  row raised Infinity!new Infinity!new
step: Infinity divided by Infinity is NaN. No shares today.
  row scores 800 799
  row raised Infinity!read Infinity!read
  row shares NaN!new NaN!new
step: Again. First the largest goes off both. The gap is still 1.
  row scores 0!write -1!write
step: These can be raised. The shares are rounded here.
  row scores 0 -1
  row raised 1!new 0.37!new
  row shares 0.73!new 0.27!new
```

You find the largest score of a row with `Math.max(...loud)`. The three dots hand over the elements one by one. Forget them, and you get `NaN`.

```widget cell id=turn-down
title: Turn it down
task: Take the largest score away from each score, and print the new row.
code:
  const loud = [703, 710, 708]
  const loudest =
    Math.max(...loud)
  console.log(loudest)
expect: [-7,0,-2]
key:
  const loud = [703, 710, 708]
  const loudest =
    Math.max(...loud)
  const calm = loud
    .map(n => n - loudest)
  console.log(calm)
accept: const loud = [703, 710, 708]; console.log(loud.map(n => n - 710))
accept: const loud = [703, 710, 708]; const loudest = Math.max(...loud); const calm = []; for (const n of loud) { calm.push(n - loudest) } console.log(calm)
reject: const loud = [703, 710, 708]; const loudest = Math.max(...loud); console.log(loud.map(n => loudest - n))
reject: const loud = [703, 710, 708]; const loudest = Math.max(...loud); console.log(loud - loudest)
reject: const loud = [703, 710, 708]; const loudest = Math.max(...loud); console.log(loud.map(n => { n - loudest }))
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: loudest\s*-\s*\w => The other way round: the score first.
coach: loud\s*-\s*loudest => Not the whole row at once: map.
coach: =>\s*\{(?![\s\S]*return) => With curly brackets you need return.
miss: loud.map(...) with one minus in it.
hint: The loudest one has to become 0.
```

```widget predict id=forever
title: Even louder
prompt: What does this print?
code: console.log(`${Math.exp(1000)}`)
option: Nothing, only an error
  why: It goes on, with an odd value.
option: Infinity (x)
  why: Yes. Too large to store.
option: NaN
  why: That comes when you divide two of these.
```

You can now say why loud scores break the plain recipe, and turn them down first. <<qid:js_exp_08>> wants the whole recipe.

```checkpoint
choose: Which number do you take away from all the scores?
  ( ) The smallest one | Then the largest may still be far too large.
  (x) The largest one | Yes. It becomes 0, and nothing is above it.
  ( ) The average | The largest may still be far above it.
choose: What does that do to the shares?
  (x) Nothing | Yes. The gaps are as before.
  ( ) They get smaller | They still add up to 1.
  ( ) The largest one becomes 0 | Its score does. Its share is still the largest.
predict: What does this print?
  code:
    const loud = [802, 800]
    const calm = loud
      .map(n => n - 802)
    console.log(calm)
  answer: [0,-2]
  accept: [0, -2]
  miss: One number for each score, in square brackets.
  why: 802 - 802 is 0, and 800 - 802 is -2.
```

## A committee of opinions {#exp.layer}

A guest has filled in the card: porridge 4, eggs 5, kippers 0. Will he get up early? Will he complain? Mabel, Igor and Theo each have a view. They look at the same three numbers, and each counts them differently. That committee is a piece of a neural network, and you can work it out on paper.

### Rows inside a row

First you need a place for all those numbers. The elements of an array may be arrays themselves. This is a [[nested-array|nested array]], and you can read it like a table:

```js body id=two-floors
const plan = [
  [1, 0, -1],
  [0, 2, 1]
]
console.log(plan[1])
console.log(plan[1][2])
```

```output
[0,2,1]
1
```

The first pair of brackets picks the row, and the second one the place in that row. Both count from 0. It is like floor and door.

### One opinion

Igor likes people who eat eggs, and does not trust kippers. His numbers are 0, 2 and -1. They are called weights. He multiplies each mark by its weight and adds everything up. That is the dot product you know. Then he adds one more number of his own, his mood of the day. It is called the bias.

```js body id=igor-says
const tally =
  4 * 0 + 5 * 2 + 0 * -1
const bias = -3
console.log(tally + bias)
```

```output
7
```

The last step is a rule called [[relu]]: whatever is below zero becomes 0. In code that is `Math.max(0, n)`. The cat attended the meeting too. Her opinion was below zero, so it counts as 0.

A row of weights and a bias for each member, all applied to the same input: that is a [[linear-layer|linear layer]]. With relu behind it, you have one layer of a neural network. Put a few of them one behind the other, and the answers of one are the input of the next.

```widget scene id=committee
title: Two members, one guest
step: The guest is the input. Each member has a row of weights, and a bias.
  row guest 4 5 0
  row weights 0 2 -1
  tile bias -3
step: Igor: 4 * 0 and 5 * 2 and 0 * -1. Together that is 10.
  row guest 4!read 5!read 0!read
  row weights 0!read 2!read -1!read
  expr {0 + 10 + 0}
step: He adds his bias. 7 is above zero, so relu leaves it alone.
  row weights 0 2 -1
  expr {10 + -3}
  row answers 7!new _
step: Next row, next member. Mabel has weights and a bias of her own.
  row weights -2!write 1!write 1!write
  tile bias 1 new
  row answers 7 _
step: -8 and 5 and 0 make -3. With the bias, -2.
  row guest 4!read 5!read 0!read
  row weights -2!read 1!read 1!read
  expr {-3 + 1}
step: Below zero, so relu makes it 0. Two members, two answers.
  row weights -2 1 1
  expr {Math.max(0, -2)}
  row answers 7 0!new
```

Who chooses the weights? At first nobody. A model starts with random ones, and its opinions are rubbish. Training then changes the weights and the biases in many small steps, so that the answers get better.

```widget predict id=floor-and-door
title: Floor and door
prompt: What does this print?
code:
  const plan = [
    [5, 6],
    [7, 8]
  ]
  console.log(plan[1][0])
option: 5
  why: That is row 0. Which row has the index 1?
option: 6
  why: That is plan[0][1]. The row comes first.
option: 7 (x)
  why: Yes. Row 1, and there place 0.
```

```widget cell id=theo-says
title: What does Theo think?
task: Work out the opinion of Theo: each mark times its weight, all added up, and then his bias. Print it.
code:
  const guest = [4, 5, 0]
  const weights = [2, -1, 3]
  const bias = 1
  console.log(guest)
expect: 4
key:
  const guest = [4, 5, 0]
  const weights = [2, -1, 3]
  const bias = 1
  let tally = bias
  for (let i = 0; i < 3; i++) {
    tally += guest[i] * weights[i]
  }
  console.log(tally)
accept: const guest = [4, 5, 0]; const weights = [2, -1, 3]; const bias = 1; console.log(guest[0] * weights[0] + guest[1] * weights[1] + guest[2] * weights[2] + bias)
reject: const guest = [4, 5, 0]; const weights = [2, -1, 3]; const bias = 1; let tally = 0; for (let i = 0; i < 3; i++) { tally += guest[i] * weights[i] } console.log(tally)
reject: const guest = [4, 5, 0]; const weights = [2, -1, 3]; const bias = 1; let tally = 0; for (let i = 0; i < 3; i++) { tally += guest[i] * weights[i] + bias } console.log(tally)
reject: const guest = [4, 5, 0]; const weights = [2, -1, 3]; const bias = 1; console.log(guest * weights + bias)
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: guest\s*\*\s*weights => Two whole rows cannot be multiplied. Go place by place.
coach: weights\[i\]\s*\+\s*bias => The bias is added once, not in every round.
coach: guest\[\s*\w+\s*\]\s*(\*=|=[^=])[\s\S]*log\(\s*guest\s*\) => Those are the products. Add them up, and then his bias.
coach: log\(\s*guest\s*\) => That prints the marks of the guest. First multiply each mark by its weight.
coach: ^(?![\s\S]*bias[\s\S]*bias) => And his bias?
miss: Three products, added up, plus one bias.
hint: 4 times 2 is the first one.
```

You can now read a table, and work out one layer by hand. In <<qid:js_exp_09>> you let the computer do it.

```checkpoint
predict: What does this print?
  code:
    const tally = 3 * 2 - 10
    console.log(Math.max(0, tally))
  answer: 0
  wrong: -4 => And then comes relu.
  why: 6 - 10 is -4. That is below zero, so it becomes 0.
choose: A layer has 4 rows of weights. How many answers does it give?
  (x) 4 | Yes. One for each row.
  ( ) As many as the input has numbers | The input may be longer or shorter.
  ( ) 1 | Each member gives an answer.
choose: What does training change?
  ( ) The input | That is what the guest wrote.
  ( ) relu | The rule stays as it is.
  (x) The weights and the biases | Yes. All the learning is in those numbers.
```

## How surprised were you? {#exp.loss}

Theo says he is 90 per cent sure that room 7 will order eggs. She orders eggs. A small nod is enough. But what if he had given eggs 1 per cent? Then somebody should have a word with him. A machine that learns needs this word as a number: small after a good guess, and large after a confident wrong one.

### The way back

`Math.exp(3)` takes three steps up, and each step multiplies by about 2.7. `Math.log` is the way back. It asks: how many steps up was that? This is the [[logarithm]].

```js body id=way-back
const high = Math.exp(3)
console.log(Math.log(high))
console.log(Math.log(1))
console.log(Math.log(0.5))
```

```output
3
0
-0.6931471805599453
```

1 is where you start, so that takes no steps. For a number between 0 and 1 you have to go down, and the result is below zero.

### The penalty

Now take the share that the guess gave to what really happened. It lies between 0 and 1. Take its logarithm and put a minus in front, so that the penalty is not below zero.

Only this one share counts. It does not matter how Theo spread the rest over porridge and kippers. In machine learning this penalty is called [[cross-entropy|cross-entropy loss]]. Loss is what you want little of.

```widget scene id=surprise
title: The smaller the share, the larger the shock
step: Three guesses. Each is the share given to what then happened.
  row shares 0.9 0.5 0.1
  row penalty _ _ _
step: 0.9 was nearly sure, and right. The penalty is small.
  row shares 0.9!read 0.5 0.1
  row penalty 0.11!new _ _
step: 0.5 was half and half. That costs more.
  row shares 0.9 0.5!read 0.1
  row penalty 0.11 0.69!new _
step: 0.1 means: I did not expect that. It costs over twenty times the first.
  row shares 0.9 0.5 0.1!read
  row penalty 0.11 0.69 2.30!new
```

And a share of 0? "That will never happen", and then it happens. The logarithm of 0 is minus Infinity, so the penalty is `Infinity`. Never say never.

For people, two places behind the point are enough. You know `toFixed(2)`, which makes a text with exactly two. It also hides an oddity: `-Math.log(1)` alone is `-0`, a zero with a minus sign.

```widget predict id=quite-sure
title: Completely sure, and right
prompt: What does this print?
code:
  const penalty = -Math.log(1)
  console.log(penalty.toFixed(2))
option: 1.00
  why: That is the share.
option: 0.00 (x)
  why: Yes. No surprise, no penalty.
option: Infinity
  why: That is for a share of 0.
```

```widget cell id=three-guesses
title: Three penalties
task: Print the penalty for each of the three shares, with two places behind the point.
code:
  const shares = [0.9, 0.5, 0.1]
  for (const s of shares) {
    console.log(s.toFixed(2))
  }
expect:
  0.11
  0.69
  2.30
key:
  const shares = [0.9, 0.5, 0.1]
  for (const s of shares) {
    const penalty = -Math.log(s)
    console.log(penalty.toFixed(2))
  }
accept: const shares = [0.9, 0.5, 0.1]; for (const s of shares) { console.log((-Math.log(s)).toFixed(2)) }
accept: const shares = [0.9, 0.5, 0.1]; for (const s of shares) { console.log((0 - Math.log(s)).toFixed(2)) }
reject: const shares = [0.9, 0.5, 0.1]; for (const s of shares) { console.log(Math.log(s).toFixed(2)) }
reject: const shares = [0.9, 0.5, 0.1]; for (const s of shares) { console.log(-Math.log(s)) }
reject: const shares = [0.9, 0.5, 0.1]; for (const s of shares) { console.log(-Math.log(s).toFixed(2)) }
coach: ^(?![\s\S]*console) => Nobody prints it yet.
coach: Math\.exp => exp goes up. The way back is Math.log.
coach: ^(?![\s\S]*Math\.log) => It begins with Math.log(s).
coach: -\s*(Math\.log\([^)]*\)|\w+)\.toFixed => toFixed comes last, after the minus. Put the penalty into a box first, minus and all.
coach: ^(?![\s\S]*(-|abs|1\s*/)) => The minus in front is missing.
coach: ^(?![\s\S]*toFixed) => Two places: toFixed(2)
miss: Minus the logarithm of s, then toFixed(2).
hint: Put the penalty into a box first.
```

You can now punish a confident wrong guess more than a careful one. <<qid:js_exp_10>> asks for that in one line.

```checkpoint
choose: A guess gives porridge 0.2, eggs 0.7 and kippers 0.1. The guest takes porridge. Which share counts?
  (x) 0.2 | Yes. The one for what really happened.
  ( ) 0.7, the largest | That was only the favourite.
  ( ) All three together | They always add up to 1.
choose: The guess gave 0 to what then happened. What is the penalty?
  ( ) 0 | That is for a perfect guess.
  ( ) 1 | It can be much more than that.
  (x) Infinity | Yes. No number of steps down leads to 0.
choose: Two guessers have a penalty of 0.3 and of 1.2. Who did better?
  (x) The one with 0.3 | Yes. Less is better.
  ( ) The one with 1.2 | It is a penalty, not a prize.
  ( ) You cannot tell | You can. Both measure the same thing.
```

## Recap {#exp.recap}

The second lift is in. Both work. Mabel asks you not to mention it.

- `new` builds, and `this` is the object: <<sec:javascript:exp.classes|The floor plan>>.
- `extends` takes over the rest: <<sec:javascript:exp.inheritance|A suite is a room, and more>>.
- A getter works it out each time: <<sec:javascript:exp.accessors|A drawer that does sums>>.
- `then` gives a new promise: <<sec:javascript:exp.then|One slip after another>>.
- A 404 is an answer: <<sec:javascript:exp.fetch|Asking another machine>>.
- `map` hands you the index: <<sec:javascript:exp.element-wise|Row by row>>.
- The largest score goes first: <<sec:javascript:exp.stable-softmax|Shares without an explosion>>.
- Weights, bias, relu: <<sec:javascript:exp.layer|A committee of opinions>>. Then the penalty: <<sec:javascript:exp.loss|How surprised were you?>>.

Ten questions wait in the Experienced tier, from <<qid:js_exp_01>> on.
