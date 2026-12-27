id: block-scope
term: block scope
also: scope, scopes, global variable, global variables
section: int.scope
def: A box made with let or const is known between the curly brackets around it, and nowhere else. A global variable is known in the whole program.
example:
  if (true) {
    const sign = 'open'
    console.log(sign)   // open
  }
see: shadowing, var-keyword, const

id: shadowing
term: shadowing
also: shadowed, shadows
section: int.scope
def: An inner box hides an outer one of the same name. The outer box does not change, and you see it again behind the closing bracket.
example:
  const menu = 'eggs'
  if (true) { const menu = 'cake' }
  console.log(menu)   // eggs
see: block-scope, variable

id: var-keyword
term: var
also: var keyword
section: int.scope
def: The old word for making a box. It is known in the whole function around it, and the brackets of an if or a loop do not hold it. Use let and const in new code.
example:
  if (true) { var key = 'spare' }
  console.log(key)   // spare
see: block-scope, let, const

id: closure
term: closure
also: closures, private state, enclosed box
section: int.closures
def: A function together with the boxes around the place where it was written. It keeps the boxes themselves, so changes last from call to call. Nobody else can reach them, which makes them private state.
example:
  const safe = n => () => n -= 1
  const dial = safe(3)
  dial()
  console.log(dial())   // 1
see: factory-function, block-scope, function-value

id: factory-function
term: factory function
also: factory functions, factory
section: int.closures
def: A function that makes something new at every call, such as an object or another function. Each one has boxes of its own.
example:
  const add = n => x => x + n
  const add_9 = add(9)
  console.log(add_9(45))   // 54
see: closure, function-value

id: bracket-property
term: label in brackets
also: bracket notation, computed property, property assignment
section: int.objects
def: bill[item] looks into the box item and opens the drawer with that label. bill.item opens a drawer called item. With = behind it, both put a value in.
example:
  const bill = { cake: 6 }
  const item = 'cake'
  console.log(bill[item])   // 6
see: property, object, object-iteration

id: object-iteration
term: Object.keys, values and entries
also: Object.keys, Object.values, Object.entries, object iteration
section: int.objects
def: Three ways to turn an object into an array. Object.keys gives the labels, Object.values gives the values, and Object.entries gives pairs of both.
example:
  const bill = { tea: 4, cake: 6 }
  console.log(Object.keys(bill).length)   // 2
see: for-of, array-destructuring, property

id: json
term: JSON
also: JSON.stringify, JSON.parse, JSON text
section: int.json
def: A way to write a value as text, so that it can travel or be stored. JSON.stringify writes it, and JSON.parse builds a new value from it. Functions and undefined are lost.
example:
  const text = JSON.stringify([1, 2])
  console.log(text)          // [1,2]
  console.log(typeof text)   // string
see: object, string-literal, syntax-error

id: math-functions
term: Math tools
also: Math object, Math.round, Math.floor, Math.max, Math.min, Math.sqrt, Math.abs
section: int.numbers
def: An object with useful functions for numbers. round goes to the nearest whole number, floor down and ceil up. max and min choose, and sqrt finds the square root.
example:
  console.log(Math.round(6.7))   // 7
  console.log(Math.max(4, 9))    // 9
see: exponent-operator, exponential, magnitude

id: exponent-operator
term: to the power of
also: exponent operator, exponentiation
section: int.numbers
def: Two stars multiply a number by itself. 2 ** 5 is five twos multiplied. With 0.5 behind the stars you get the square root.
example:
  console.log(2 ** 5)      // 32
  console.log(49 ** 0.5)   // 7
see: math-functions, exponential

id: nan
term: NaN
also: Number.isNaN, Infinity
section: int.numbers
def: The answer to a sum that has none, such as 0 / 0. It is not equal to anything, not even to itself, so ask with Number.isNaN. 1 / 0 is not NaN. It gives Infinity.
example:
  console.log(NaN === NaN)          // false
  console.log(Number.isNaN(0 / 0))  // true
see: number, truthy, floating-point

id: floating-point
term: floating-point number
also: floating-point numbers, floating point, rounding error
section: int.numbers
def: The way in which JavaScript stores its ordinary numbers. Whole numbers are exact up to about nine thousand million million. Many others, like 0.1, are stored as the nearest number that fits.
example:
  console.log(0.1 + 0.2 === 0.3)   // false
see: number, math-functions

id: vector
term: vector
also: vectors
section: int.vectors
def: A row of numbers that belong together. The place says what each number means. In JavaScript it is an array of numbers, and you can think of it as a walk with a length and a direction.
example:
  const bell = [5, 1, 2]
  console.log(bell[0])   // 5
see: dot-product, magnitude, array

id: dot-product
term: dot product
also: dot products
section: int.vectors
def: Multiply two rows pair by pair, and add up the results. Both rows need the same length. It is large when the rows agree, or when their numbers are large.
example:
  const bell = [5, 1]
  const a = bell[0] * 4
  const b = bell[1] * 3
  console.log(a + b)   // 23
see: vector, cosine-similarity, magnitude

id: magnitude
term: magnitude
also: length of a vector, vector length
section: int.distance
def: How long a vector is, in a straight line. Square every number, add the squares up, and take the square root. A row of zeros has the length 0.
example:
  console.log(Math.hypot(3, 4))   // 5
see: vector, euclidean-distance, cosine-similarity

id: euclidean-distance
term: Euclidean distance
also: Euclid, straight-line distance
section: int.distance
def: The straight way between two points, as the pigeon flies. Take the difference in each direction, and then the length of that row.
example:
  const dx = 7 - 1
  const dy = 10 - 2
  console.log(Math.hypot(dx, dy))   // 10
see: magnitude, vector, cosine-similarity

id: cosine-similarity
term: cosine similarity
also: angle score, angle scores
section: int.distance
def: Says whether two rows point the same way, however long they are. It is the dot product divided by both lengths. 1 means the same direction, 0 a right angle, and -1 the opposite.
example:
  const both = 3 * 6 + 4 * 8
  console.log(both / (5 * 10))   // 1
see: dot-product, magnitude, euclidean-distance

id: softmax
term: softmax
section: int.softmax
def: Turns any row of scores into shares that are above zero and add up to 1. First Math.exp makes each score positive. Then each one is divided by all of them together.
example:
  const up = Math.exp(3)
  console.log(up / (up + up))   // 0.5
see: exponential, probability-distribution, argmax

id: probability-distribution
term: probability distribution
also: probability distributions
section: int.softmax
def: A row of shares, none below zero, that add up to 1. Each says how likely one of several answers is. Whether the shares deserve trust is another question.
example:
  const votes = [6, 3, 1]
  console.log(votes[0] / 10)   // 0.6
see: softmax, vector

id: exponential
term: exponential
also: Math.exp, exponential function
section: int.softmax
def: Math.exp starts at 1 and multiplies by about 2.7 once for each step up. For steps down it divides. The result is always above zero, unless it is too tiny to be stored.
example:
  console.log(Math.exp(0))   // 1
  console.log(Math.exp(1).toFixed(2))   // 2.72
see: softmax, exponent-operator, math-functions

id: promise
term: promise
also: promises
section: int.promises
def: An object that stands for an answer which is not there yet, like a slip for ordered eggs. Later it holds the answer, or an error. await gets you what is in it.
example:
  const slip = Promise.resolve('eggs')
  console.log(await slip)   // eggs
see: await, async-function, rejection

id: await
term: await
also: top-level await, forgotten await, awaiting
section: int.promises
def: Waits for a promise and gives you what is in it. Only the function in which it stands is paused. It works in async functions and at the top level of a module. Forget it, and you hold the promise itself.
example:
  const slip = Promise.resolve('eggs')
  console.log(`${slip}`)   // [object Promise]
see: promise, async-function, event-loop

id: async-function
term: async function
also: async functions, async
section: int.promises
def: A function in which you may use await. It always returns a promise. It starts at once, like any other function, and runs up to its first await.
example:
  const order = async () => 'tea'
  console.log(await order())   // tea
see: await, promise, function

id: timer
term: timer
also: timers, setTimeout
section: int.promises
def: setTimeout calls your function later, after a number of thousandths of a second. The number is the shortest wait. If the program is busy, it takes longer.
example:
  setTimeout(() => {
    console.log('Ding')
  }, 20)
see: callback, event-loop, promise

id: call-stack
term: call stack
also: blocking, blocked
section: int.event-loop
def: The pile of function calls that are under way. The one on top is running. Nothing else gets its turn until the pile is empty. Work that keeps it full for long is called blocking.
example:
  const b = () => 'top'
  const a = () => b()
  console.log(a())   // top
see: event-loop, function

id: event-loop
term: event loop
also: task queue
section: int.event-loop
def: The way JavaScript takes turns. It finishes the running code, and then takes the next piece of work. Timers and clicks put theirs in the task queue.
example:
  setTimeout(() => {
    console.log('later')
  }, 0)
  console.log('first')
see: call-stack, timer, await

id: promise-all
term: Promise.all
section: int.together
def: Makes one promise out of an array of promises. It holds all the answers, in the order in which you asked. If one fails, it fails at once, while the others run on.
example:
  const a = Promise.resolve('tea')
  const got = await Promise.all([a])
  console.log(got[0])   // tea
see: promise, await, concurrency

id: concurrency
term: concurrency
also: concurrent, concurrently
section: int.together
def: Several things are under way at once. In JavaScript the waiting overlaps, while your lines still take turns. Three waits of 2 seconds then take about 2 seconds.
example:
  const a = Promise.resolve(1)
  const b = Promise.resolve(2)
  console.log(await a + await b)   // 3
see: promise-all, event-loop

id: try-catch
term: try and catch
also: try and catch block, catch block
section: int.errors
def: A net for errors. The lines in try are run, and if one of them throws, the rest is skipped and catch gets the error. Then the program goes on below.
example:
  try { JSON.parse('two eggs') }
  catch { console.log('What?') }   // What?
see: throw, rejection, error-message

id: throw
term: throw
also: throws, thrown, error object, error objects
section: int.errors
def: Stops the work on the spot and throws an error to whoever catches it. The error is usually made with new Error, and has a message. Uncaught, it stops the program.
example:
  try { throw new Error('burnt') }
  catch (e) {
    console.log(e.message)   // burnt
  }
see: try-catch, rejection, error-message

id: rejection
term: rejection
also: rejections, rejected
section: int.errors
def: A promise that has failed. It holds an error in place of an answer, and await throws that error. Without await, the try around it does not notice.
example:
  const slip = Promise.reject('no')
  try { await slip }
  catch (e) { console.log(e) }   // no
see: promise, try-catch, await
