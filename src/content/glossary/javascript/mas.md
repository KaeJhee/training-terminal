id: generator
term: generator
also: generators, function*, lazy
section: mas.generators
def: A function with a star that hands out values one by one. The call runs nothing yet. Each next() lets it work up to the next yield. It works only when it is asked, which is called lazy.
example:
  function* two() { yield 1; yield 2 }
  console.log([...two()])   // [1, 2]
see: yield, iterator

id: yield
term: yield
section: mas.generators
def: A word inside a generator. It hands out one value and stops there. The next call of next() goes on from the same place, with all the boxes as they were.
example:
  function* cook() { yield 'soft' }
  console.log(cook().next().value)   // soft
see: generator, iterator

id: iterator
term: iterator
also: iterators, next()
section: mas.generators
def: An object that hands out values through next(). Each answer has two properties: value, and done, which says whether the work is over. for...of and the three dots do the asking for you.
example:
  const row = [7].values()
  console.log(row.next().value)   // 7
  console.log(row.next().done)   // true
see: generator, for-of, spread

id: proxy
term: proxy
also: proxies, proxy trap, proxy traps
section: mas.proxy
def: An object that stands in front of another one. You give it rules, called traps. The trap get runs when somebody reads a property, set when somebody stores one. Where there is no trap, the object behind it answers.
example:
  const p = new Proxy({}, {
    get: () => 'sorry'
  })
  console.log(p.pool)   // sorry
see: in-operator, object

id: in-operator
term: in operator
also: Object.hasOwn, has the key
section: mas.proxy
def: 'rooms' in hotel asks whether an object has a property with this name. Inherited ones count too, such as toString. Object.hasOwn(hotel, 'rooms') leaves those out.
example:
  const hotel = { rooms: 12 }
  console.log('rooms' in hotel)   // true
  console.log('pool' in hotel)   // false
see: property, proxy

id: typed-array
term: typed array
also: typed arrays, Float32Array, byte, bytes, 32 bits
section: mas.typed-arrays
def: An array of numbers with a fixed length and a fixed size for each. A new one is full of zeros and has no push. In a Float32Array each number gets 4 bytes, so 0.1 is rounded and comes out slightly different.
example:
  const carton = new Float32Array(3)
  console.log(carton[0])   // 0
  console.log(carton.byteLength)   // 12
see: array, floating-point

id: map-object
term: Map object
also: new Map, key board
section: mas.wrapping
def: An object that keeps values under keys. set stores, get fetches, has asks whether the key is there. The key may be any value, also a number or an object. It has nothing to do with the map of an array.
example:
  const board = new Map()
  board.set(7, 21)
  console.log(board.get(7))   // 21
see: memoisation, object

id: memoisation
term: memoisation
also: memoization, memoise, caching
section: mas.wrapping
def: Keeping the answers of a function, so that the same question is worked out only once. It suits functions that always give the same answer to the same question. A Map is a good place for the answers.
example:
  const board = new Map([[7, 21]])
  console.log(board.has(7))   // true
see: map-object, wrapper-function, closure

id: wrapper-function
term: wrapper
also: wrappers, wrapper function, decorator
section: mas.wrapping
def: A function that takes another function and gives back a new one. The new one does something extra, and calls the old one, which stays as it was.
example:
  const loud = f => n => `${f(n)}!`
  const shout = loud(n => n * 2)
  console.log(shout(4))   // 8!
see: closure, function-value, memoisation

id: compare-function
term: compare function
also: sorting, .sort, default sort, sort order
section: mas.sorting
def: The rule for sort. It gets two elements and gives a number: below zero, a goes first; above zero, b goes first. a - b puts small numbers first. Without a rule, sort compares as texts, so 10 comes before 9.
example:
  console.log([10, 9].sort())   // [10, 9]
  console.log([10, 9].sort((a, b) => a - b))   // [9, 10]
see: sort-in-place, top-k

id: sort-in-place
term: sorting in place
also: sorts in place
section: mas.sorting
def: sort moves the elements of the array itself and makes no copy. Every name for this array then sees the new order. To keep the old order, sort a copy made with the three dots.
example:
  const asked = [3, 1]
  const tidy = [...asked].sort()
  console.log(asked)   // [3, 1]
see: compare-function, mutable, spread

id: array-slice
term: slice
also: .slice
section: mas.sorting
def: slice(0, 3) gives a new array with the elements 0, 1 and 2. The second number is where it stops, and that element is not taken. The old array stays as it was.
example:
  const keys = [7, 4, 9]
  console.log(keys.slice(0, 2))   // [7, 4]
see: index, top-k

id: top-k
term: top k
also: top-k, first few
section: mas.sorting
def: The k largest values, or whatever counts as the best. Sort with the best in front, and take the first k with slice.
example:
  const marks = [3, 9, 5]
  marks.sort((a, b) => b - a)
  console.log(marks.slice(0, 2))   // [9, 5]
see: compare-function, array-slice, semantic-search

id: variance
term: variance
also: standard deviation, spread of numbers
section: mas.normalising
def: How widely numbers lie around their average. Take the gap of each to the average, square the gaps, and take the average of the squares. The square root of that is the standard deviation.
example:
  const v = (4 + 4 + 4 + 4) / 4
  console.log(Math.sqrt(v))   // 2
see: mean, layer-normalisation

id: layer-normalisation
term: layer normalisation
also: layer normalization, normalising
section: mas.normalising
def: Bringing a row to an average of 0 and a standard deviation of 1. Take the average away, and divide by the standard deviation. Real models add a tiny number to the variance, so that nobody divides by 0.
example:
  const gap = 9 - 7
  console.log(gap / 2)   // 1
see: variance, mean

id: embedding-lookup
term: embedding
also: embeddings, embedding lookup, token, tokens
section: mas.embeddings
def: A row of numbers that stands for a word or a piece of a word. Such a piece of text is called a token, and it has a number. The lookup uses that number as an index and fetches the row.
example:
  const shelf = [[4, 0], [1, 5]]
  console.log(shelf[1])   // [1, 5]
see: nested-array, semantic-search

id: matrix-vector
term: matrix times vector
also: matrix-vector product
section: mas.embeddings
def: Each row of a table meets the same row of numbers: multiply place by place, and add up. That gives one result for each row of the table.
example:
  const first = 1 * 3 + 0 * 4
  const second = 0 * 3 + 2 * 4
  console.log([first, second])   // [3, 8]
see: dot-product, linear-layer, nested-array

id: semantic-search
term: semantic search
section: mas.search
def: Searching by meaning and not by equal words. Texts become rows of numbers. Then each one gets a score for how near it is to the question, the scores are sorted, and the first few are the answer.
example:
  const gap = Math.hypot(5 - 4, 1 - 1)
  console.log(gap)   // 1
see: embedding-lookup, euclidean-distance, top-k
