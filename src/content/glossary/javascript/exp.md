id: class
term: class
also: classes, instance, instances
section: exp.classes
def: A plan for objects of one kind. It says which properties they get and what they can do. new builds an object from it. Each such object is an instance of the class, with properties of its own.
example:
  class Bell {}
  const b = new Bell()
  console.log(b instanceof Bell)   // true
see: constructor, this, inheritance

id: constructor
term: constructor
also: constructors, new keyword, new object
section: exp.classes
def: The part of a class that runs once for each new object and fills its properties. new Lift(2) makes the object and hands the 2 to the constructor. A class called without new is a TypeError.
example:
  class Lift {
    constructor(floor) { this.floor = floor }
  }
  console.log(new Lift(2).floor)   // 2
see: class, this

id: this
term: this
also: lost this
section: exp.classes
def: The object that a method works on. In left.up() it is left, the thing in front of the dot. If you take the method out and call it alone, nothing stands there, and this is lost.
example:
  const bar = {
    left: 4, count() { return this.left }
  }
  console.log(bar.count())   // 4
see: method, class

id: method
term: method
section: exp.classes
def: A function that belongs to an object. You call it with a dot. In a class it stands without the word function, and all the objects of the class can use it.
example:
  class Bell {
    ring() { return 'Ding' }
  }
  console.log(new Bell().ring())   // Ding
see: method-call, this

id: inheritance
term: inheritance
also: extends, inherit, inherits, parent class, prototype
section: exp.inheritance
def: One class builds on another with extends. It gets the methods of the parent, and may replace some or add new ones. JavaScript looks in the class of the object first, and then in the parent.
example:
  class Room { beds() { return 2 } }
  class Suite extends Room {}
  console.log(new Suite().beds())   // 2
see: super, class

id: super
term: super
section: exp.inheritance
def: The word for the parent class. super(...) in a constructor runs the parent's constructor, and has to come before the first this. super.describe() calls the parent's version of a method.
example:
  class Room { bed() { return 'one' } }
  class Hut extends Room { bed() { return super.bed() } }
  console.log(new Hut().bed())   // one
see: inheritance, constructor

id: accessor
term: accessor
also: accessors, getter, getters, setter, setters
section: exp.accessors
def: A method that looks like a property from outside. A getter, marked get, runs when somebody reads it. A setter, marked set, runs when somebody stores a value, and may check that value first.
example:
  const bill = {
    nights: 2, get coins() { return this.nights * 45 }
  }
  console.log(bill.coins)   // 90
see: method, property

id: then-chaining
term: .then
also: chaining, .catch, promise chain
section: exp.then
def: slip.then(f) runs f when the promise is ready, and gives a new promise for what f returns. So you can hang one then on the next. If a step fails, the following then steps are skipped, down to the next catch.
example:
  const n = Promise.resolve(2)
    .then(x => x * 5)
  console.log(await n)   // 10
see: promise, resolved-promise, microtask

id: resolved-promise
term: Promise.resolve
also: resolved promise
section: exp.then
def: Promise.resolve(2) makes a promise that is ready from the start and holds 2. With empty brackets it holds undefined. Even so, a then on it runs only after the code that is running now.
example:
  const slip = Promise.resolve(7)
  console.log(await slip)   // 7
see: promise, then-chaining

id: microtask
term: microtask
also: microtasks, small job
section: exp.then
def: A small job on a short list, for example the callback of a then. JavaScript does these jobs when the running code is finished, and before the next timer.
example:
  const job = Promise.resolve()
    .then(() => console.log('second'))
  console.log('first')   // first
see: event-loop, then-chaining

id: fetch-body
term: fetch
also: response body, http status, 404
section: exp.fetch
def: fetch asks another machine and gives a promise. First comes the response, with its status: 200 to 299 is good, 404 means no such page. Then you wait once more, for its content, as with json(). A 404 does not make fetch fail.
example:
  const reply = { ok: false, status: 404 }
  console.log(reply.ok)   // false
see: await, json, promise

id: element-wise
term: element-wise
also: elementwise, place by place
section: exp.element-wise
def: Working on two rows of the same length by pairing equal places: first with first, second with second. map helps, because it hands you the index too.
example:
  const a = [4, 5]
  const b = [1, 5]
  console.log(a.map((n, i) => n - b[i]))   // [3, 0]
see: array-map, vector

id: mean
term: mean
also: average, averages
section: exp.element-wise
def: The average: add everything up, and then divide by how many there are. For an empty array that is 0 / 0, which gives NaN.
example:
  const marks = [4, 5, 0]
  const tally = 4 + 5 + 0
  console.log(tally / marks.length)   // 3
see: accumulator, variance

id: stable-softmax
term: stable softmax
section: exp.stable-softmax
def: Softmax with one step in front: the largest score is taken away from all of them. The shares stay the same, because only the gaps count. And Math.exp never gets a number above 0, so nothing overflows.
example:
  console.log(Math.exp(800))   // Infinity
  console.log(Math.exp(800 - 800))   // 1
see: softmax, overflow, exponential

id: overflow
term: overflow
also: too large to store
section: exp.stable-softmax
def: A result that is larger than a number can hold. JavaScript does not stop. It gives you Infinity, and Infinity divided by Infinity is NaN.
example:
  console.log(10 ** 400)   // Infinity
see: stable-softmax, nan

id: nested-array
term: nested array
also: nested arrays, matrix, array of arrays
section: exp.layer
def: An array whose elements are arrays. You can read it as a table, also called a matrix. The first index picks the row, the second the place in that row.
example:
  const plan = [[1, 0], [5, 7]]
  console.log(plan[1])   // [5, 7]
  console.log(plan[1][0])   // 5
see: array, index, linear-layer

id: linear-layer
term: linear layer
also: weights, bias, neural network
section: exp.layer
def: A piece of a neural network. Each row of weights meets the same input: multiply place by place, add up, add a bias. Often relu follows, which turns results below 0 into 0. That gives one number per row.
example:
  const score = 4 * 2 + 5 * 1 - 3
  console.log(Math.max(0, score))   // 10
see: dot-product, relu, matrix-vector

id: relu
term: relu
also: ReLU
section: exp.layer
def: A small rule after a layer: below zero becomes 0, and everything else stays as it is. In code it is Math.max(0, n).
example:
  console.log(Math.max(0, -4))   // 0
  console.log(Math.max(0, 6))   // 6
see: linear-layer, math-functions

id: cross-entropy
term: cross-entropy
also: cross entropy, loss, penalty
section: exp.loss
def: A penalty for a guess: minus Math.log of the share that was given to what then happened. A share of 1 costs nothing. The smaller the share, the larger the penalty.
example:
  const p = -Math.log(0.1)
  console.log(p.toFixed(2))   // 2.30
see: logarithm, probability-distribution

id: logarithm
term: logarithm
also: logarithms, Math.log
section: exp.loss
def: The way back from Math.exp. Math.log(n) says how many steps of Math.exp lead to n. For 1 that is 0. Between 0 and 1 it is below zero, and for 0 it is -Infinity.
example:
  console.log(Math.log(1))   // 0
  console.log(Math.log(0))   // -Infinity
see: exponential, cross-entropy
