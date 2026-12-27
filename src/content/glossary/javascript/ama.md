id: for-loop
term: for loop
also: for loops, loop counter, counting loop
section: ama.loops
def: Repeats a few lines, and counts while it does so. In the brackets stand the loop counter, a question and a step, with ; between them. The question is asked before every round.
example:
  for (let i = 0; i < 3; i++) {
    console.log(i)
  }
see: while-loop, for-of, off-by-one

id: accumulator
term: accumulator
also: accumulators, running total
section: ama.loops
def: A box that collects one value after the other in a loop. You make it above the loop. Inside, every round would start with a new one.
example:
  let tally = 0
  for (const n of [2, 3]) tally += n
  console.log(tally)   // 5
see: for-loop, array-reduce

id: while-loop
term: while loop
also: while loops, endless loop, endless loops, infinite loop
section: ama.loops
def: Repeats its lines as long as the answer to its question is yes. Something in the loop has to change the answer some day. If not, you have an endless loop.
example:
  let n = 9
  while (n > 0) n -= 4
  console.log(n)   // -3
see: for-loop, condition

id: off-by-one
term: off by one
also: off-by-one error, off-by-one errors
section: ama.loops
def: The mistake of taking one round too many or too few. In an array it often comes from <= where < was needed, because the last index is the length minus 1.
example:
  const bells = ['desk', 'door']
  console.log(bells[2])   // undefined
see: for-loop, index

id: argmax
term: argmax
also: arg max, index of the largest
section: ama.best
def: The index of the largest value, and not the value itself. A program that scores several answers uses it to pick the best one.
example:
  const noise = [12, 40, 25]
  const at = 1
  console.log(noise[at])   // 40
see: index, for-loop, softmax

id: for-of
term: for...of
also: for of, for-of loop
section: ama.best
def: A loop that gives you one value after the other, without a counter. It works for arrays and texts, and for a few other things. It does not tell you the index.
example:
  for (const n of [4, 9]) {
    console.log(n)
  }
see: for-loop, array

id: arrow-function
term: arrow function
also: arrow functions, implicit return, lambda, fat arrow
section: ama.arrows
def: A short way to write a function: the parameters, =>, and what comes back. Without curly brackets the value is returned by itself. With them you need return.
example:
  const half = n => n / 2
  console.log(half(6))   // 3
see: function, function-value, return-value

id: function-value
term: function as a value
also: function value, function values, function expression, function expressions
section: ama.arrows
def: A function can lie in a box, or be handed to another function, like a number or a text. Write its name without brackets. With brackets you call it.
example:
  const ring = () => 'Ding'
  const same = ring
  console.log(same())   // Ding
see: arrow-function, callback

id: array-map
term: map
also: array map, callback index
section: ama.map
def: A method that calls your function once for each element, and puts the answers into a new array. The new array is as long as the old one, which does not change. The function also gets the index.
example:
  const a = [1, 2].map(n => n * 10)
  console.log(a[1])   // 20
see: callback, array-filter, array-reduce

id: callback
term: callback
also: callbacks, callback function
section: ama.map
def: A function that you hand over, so that somebody else calls it. The function you give to map is one, and so is the function that a page calls when you press a button.
example:
  const up = n => n + 1
  const a = [2, 9].map(up)
  console.log(a[1])   // 10
see: function-value, array-map, timer

id: array-filter
term: filter
also: array filter, filter method
section: ama.filter
def: A method that asks your function about each element, and puts those with a yes into a new array. The elements themselves do not change. If nobody passes, you get an empty array.
example:
  const even = [3, 4, 8].filter(
    n => n % 2 === 0)
  console.log(even.length)   // 2
see: array-map, callback, method-chaining

id: method-chaining
term: method chaining
also: chaining, chain of methods, chained
section: ama.filter
def: Calling a method on the result of the one before it, with dot after dot. The steps are done from left to right, or from top to bottom.
example:
  const a = [2, 9]
    .filter(n => n > 7)
    .map(n => n * 45)
  console.log(a[0])   // 405
see: method, array-filter, array-map

id: array-reduce
term: reduce
also: array reduce, start value, running value
section: ama.reduce
def: A method that folds an array into one value. Your function gets the running value and the next element, and returns the new running value. The start value stands behind the function. Without one, an empty array is an error.
example:
  const left = [2, 3].reduce(
    (pot, n) => pot - n, 12)
  console.log(left)   // 7
see: accumulator, array-map, callback

id: array-destructuring
term: array destructuring
also: unpacking an array, destructuring
section: ama.unpacking
def: Takes values out of an array by their place, with square brackets on the left of the equals sign. An empty place with a comma skips one.
example:
  const [, b] = ['attic', 'gate']
  console.log(b)   // gate
see: object-destructuring, array, index

id: object-destructuring
term: object destructuring
also: unpacking an object
section: ama.unpacking
def: Takes values out of an object by their label, with curly brackets on the left of the equals sign. The order does not matter, and the object stays as it is.
example:
  const lift = { floors: 3 }
  const { floors } = lift
  console.log(floors)   // 3
see: array-destructuring, property, object

id: default-parameter
term: default parameter
also: default parameters, default value, default values
section: ama.defaults
def: A value that steps in when a call gives none for this parameter, or gives undefined. It is worked out at each call that needs it. null and 0 are kept.
example:
  const tea = (sugar = 2) => sugar
  console.log(tea())    // 2
  console.log(tea(0))   // 0
see: parameter, undefined, null-value

id: null-value
term: null
also: nullish, null value
section: ama.defaults
def: A value that means empty, on purpose. undefined says that nobody has said anything. The two together are called nullish.
example:
  console.log(null === undefined)   // false
  console.log(typeof null)          // object
see: undefined, default-parameter, truthy

id: spread
term: spread
also: spread syntax, shallow copy, shallow copies, three dots, rest parameter, rest parameters
section: ama.spread
def: Three dots that hand out the elements of an array one by one. [...a] is a shallow copy: a new array, but objects in it are shared. In a list of parameters the dots collect instead, and are called rest.
example:
  const a = [1, 2]
  const b = [0, ...a]
  console.log(b.length)   // 3
see: mutable, array-push, array

id: mutable
term: mutable
also: shared reference, shared references, immutable
section: ama.spread
def: Can change after it was made. Arrays and objects are mutable, texts and numbers are not. A box holds the way to an array, so two boxes can lead to the same one. That is a shared reference.
example:
  const a = [1]
  const b = a
  b.push(2)
  console.log(a.length)   // 2
see: spread, const, array-push

id: array-push
term: push
also: array push
section: ama.spread
def: A method that adds an element at the end of an array. It changes the array itself, and gives back the new length. It works with const too, because the box still leads to the same array.
example:
  const guests = ['Bell']
  console.log(guests.push('Reed'))   // 2
see: array, mutable, spread

id: array-from-length
term: Array.from
also: array from a length
section: ama.building
def: Builds a new array. With { length: 6 } and a function, it calls the function for each of the 6 places and stores what comes back. The index is the second argument.
example:
  const a = Array.from(
    { length: 3 }, (_, i) => i * 10)
  console.log(a[2])   // 20
see: array-map, one-hot, callback

id: one-hot
term: one-hot
also: one-hot row, one-hot vector
section: ama.building
def: A row of zeros with a single 1 in it. The place of the 1 says which one is meant. Programs that learn use it to write a choice in numbers.
example:
  const ringing = [0, 0, 1, 0, 0]
  console.log(ringing[2])   // 1
see: array-from-length, index, vector
