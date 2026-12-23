# JAVASCRIPT · TIER 5 CONCEPTS (MASTER)

  <<dim>>The last tier. Functions that pause, objects that watch over
  themselves, functions that wrap functions, and a small search engine.<</dim>>

  Nothing here is harder than what you did before. It is the same tools,
  put together in new ways.

# GENERATORS

  A normal function returns once and is done. A <<bold>>generator<</bold>> hands out one
  value, pauses, and goes on when the next value is asked for. It has a
  star after function, and it uses <<bold>>yield<</bold>> instead of return:

      <<amber>>function*<</amber>> <<teal>>countdown<</teal>>(n) {
          <<amber>>while<</amber>> (n > <<blue>>0<</blue>>) {
              <<amber>>yield<</amber>> n
              n--
          }
      }
      <<amber>>Array<</amber>>.<<purple>>from<</purple>>(<<teal>>countdown<</teal>>(<<blue>>3<</blue>>))     <<dim>>// [3, 2, 1]<</dim>>

      function*    a function that can pause
      yield n      hand out n, then wait here
      while        a loop with only the question: go on while it is true
      n--          take 1 away from n

  <<bold>>Array.from<</bold>> asks for one value after the other and collects them in an
  array. [...countdown(3)] does the same. A for...of loop takes them one
  at a time.

  yield also works inside a for loop with a counter. The loop then
  stands still at each yield. The end comes when the function has no
  more lines to run. When it never reaches a yield, you get an empty
  array.

  When a task says "from 2 (inclusive) to 5 (exclusive)", the 2 itself
  belongs to it and the 5 does not: 2, 3, 4.

  The gain: only one value exists at a time. A generator can walk
  through a file that is far too big to keep in memory.

# PROXY

  First two things about plain objects. Reading a property that is not
  there gives <<bold>>undefined<</bold>>, the value for "there is nothing here". And <<bold>>in<</bold>>
  asks whether an object has a key, its own or one that every object gets,
  such as toString:

      <<amber>>const<</amber>> car = { make: <<green>>'NSX'<</green>> }
      car.colour             <<dim>>// undefined<</dim>>
      <<green>>'make'<</green>> <<amber>>in<</amber>> car          <<dim>>// true<</dim>>
      <<green>>'colour'<</green>> <<amber>>in<</amber>> car        <<dim>>// false<</dim>>

  An object may also have no properties yet. Such an empty object is
  written {}, two curly brackets with nothing between them.

  A <<bold>>Proxy<</bold>> is a doorkeeper in front of an object. Whoever reads or writes
  a property has to pass the door. new Proxy takes two things: the
  object behind the door, and an object with the doorkeeper's orders:

      <<amber>>const<</amber>> no_typos = obj => <<amber>>new<</amber>> <<amber>>Proxy<</amber>>(obj, {
          <<teal>>get<</teal>>(target, prop) {
              <<amber>>if<</amber>> (!(prop <<amber>>in<</amber>> target)) <<amber>>throw<</amber>> <<amber>>new<</amber>> <<amber>>Error<</amber>>(<<green>>`no field ${prop}`<</green>>)
              <<amber>>return<</amber>> target[prop]
          }
      })
      <<amber>>const<</amber>> strict_car = <<teal>>no_typos<</teal>>({ make: <<green>>'NSX'<</green>> })
      strict_car.make        <<dim>>// 'NSX'<</dim>>
      strict_car.colour      <<dim>>// error: no field colour<</dim>>

      get            runs each time a property is read
      target         the object behind the door
      prop           the key that was asked for, as text
      target[prop]   read the property whose name is in prop
      !( ... )       turns true into false, and false into true

  What get returns is what the reader sees. Such a function is called a
  <<bold>>trap<</bold>>. There are more of them, such as <<bold>>set<</bold>> for writing. An operation
  without a trap goes straight to the object, as if nobody stood there.

# TYPED ARRAYS

  A normal array can hold anything. A <<bold>>typed array<</bold>> holds numbers of one
  fixed size only, packed closely. Graphics cards and machine learning
  libraries want their numbers like that. <<bold>>Float32Array<</bold>> holds decimal
  numbers of 32 bits each:

      <<amber>>const<</amber>> vec = <<amber>>new<</amber>> <<amber>>Float32Array<</amber>>([<<blue>>3<</blue>>, <<blue>>0.1<</blue>>])
      vec[<<blue>>0<</blue>>]              <<dim>>// 3<</dim>>
      vec[<<blue>>1<</blue>>]              <<dim>>// 0.10000000149011612<</dim>>
      vec.length          <<dim>>// 2<</dim>>

  You hand it a normal array and get a typed copy. 0.1 comes back a
  little different, because 32 bits hold only about seven digits. A
  normal number has 64 bits. That is also why such a question accepts
  tiny differences.

  A typed array has map and reduce too, and its map gives a typed array
  again. Array.from(vec) makes a normal array of it.

# FUNCTIONS AS VALUES

  A function is a value like a number or a text. You can put it in a
  box, hand it over, and return it. So you can wrap one function in
  another. This wrapper lets a function run at most once:

      <<amber>>function<</amber>> <<teal>>once<</teal>>(fn) {
          <<amber>>let<</amber>> called = <<amber>>false<</amber>>
          <<amber>>let<</amber>> result
          <<amber>>return<</amber>> x => {
              <<amber>>if<</amber>> (!called) {
                  result = <<teal>>fn<</teal>>(x)
                  called = <<amber>>true<</amber>>
              }
              <<amber>>return<</amber>> result
          }
      }

      <<amber>>const<</amber>> first_only = <<teal>>once<</teal>>(x => x * <<blue>>10<</blue>>)
      <<teal>>first_only<</teal>>(<<blue>>4<</blue>>)      <<dim>>// 40<</dim>>
      <<teal>>first_only<</teal>>(<<blue>>7<</blue>>)      <<dim>>// 40    fn did not run again<</dim>>

  fn is the function that you hand in. <<bold>>fn(x)<</bold>> runs it. <<bold>>let result<</bold>> makes a
  box with nothing in it yet. The inner function is a closure: it keeps
  called and result between the calls.

  <<bold>>Memoisation<</bold>> goes one step further. It keeps one result for each
  argument, so that the same work is never done twice. For that you need
  a place to look things up. A <<bold>>Map<</bold>> stores values under keys:

      <<amber>>const<</amber>> seats = <<amber>>new<</amber>> <<amber>>Map<</amber>>()
      seats.<<purple>>set<</purple>>(<<green>>'NSX'<</green>>, <<blue>>2<</blue>>)
      seats.<<purple>>has<</purple>>(<<green>>'NSX'<</green>>)       <<dim>>// true<</dim>>
      seats.<<purple>>get<</purple>>(<<green>>'NSX'<</green>>)       <<dim>>// 2<</dim>>
      seats.<<purple>>has<</purple>>(<<green>>'Supra'<</green>>)     <<dim>>// false<</dim>>

      set(key, value)    store a value under a key
      has(key)           is there something under this key?
      get(key)           give me the value

  <<bold>>Map<</bold>> with a capital is this lookup table. <<bold>>map<</bold>> in small letters is the
  array method. They have nothing to do with each other.

# WHEN ONE NAME HIDES ANOTHER

  A parameter is a new box. If it has the same name as a box outside,
  you see only the new one inside the function. That is called
  <<bold>>shadowing<</bold>>:

      <<amber>>function<</amber>> <<teal>>add_later<</teal>>(base, n) {
          <<amber>>return<</amber>> <<amber>>Promise<</amber>>.<<purple>>resolve<</purple>>().<<purple>>then<</purple>>(<<amber>>function<</amber>> (base) {
              <<amber>>return<</amber>> base + n
          })
      }
      <<amber>>await<</amber>> <<teal>>add_later<</teal>>(<<blue>>10<</blue>>, <<blue>>1<</blue>>)       <<dim>>// NaN<</dim>>

  Here then gets a function without a name. That is allowed when you
  hand it over at once.

  Why NaN? <<bold>>Promise.resolve()<</bold>> with empty brackets is a Promise that is
  ready at once, and its value is undefined. then hands that value to
  the callback, into the inner base. undefined + 1 makes no sense, so
  NaN.

  The cure: a callback with no parameter of its own. Then base means the
  one outside:

      <<amber>>function<</amber>> <<teal>>add_soon<</teal>>(base, n) {
          <<amber>>return<</amber>> <<amber>>Promise<</amber>>.<<purple>>resolve<</purple>>().<<purple>>then<</purple>>(() => base + n)
      }
      <<amber>>await<</amber>> <<teal>>add_soon<</teal>>(<<blue>>10<</blue>>, <<blue>>1<</blue>>)        <<dim>>// 11<</dim>>

# MEAN, SPREAD AND LAYER NORMALISATION

  You know the mean. The <<bold>>variance<</bold>> says how far the numbers lie from it:

      numbers                   1    1    5    5     mean 3
      minus the mean           -2   -2    2    2
      squared                   4    4    4    4     mean 4

  So the variance is the mean of the squared distances, here 4. Its
  square root is the <<bold>>standard deviation<</bold>>, often called stddev, here 2.

  <<bold>>Layer normalisation<</bold>> brings a vector to a common scale. Take the mean
  away from each number, then divide by the standard deviation. The
  vector above becomes [-1, -1, 1, 1]. Its mean is now 0.

  You divide by the number of elements. Some books divide by one less.
  We do not.

# SORTING BY YOUR OWN RULE

  <<bold>>sort<</bold>> puts an array in order. Without a rule it compares numbers as if
  they were text. So give it a callback that compares two elements:

      <<amber>>const<</amber>> nums = [<<blue>>10<</blue>>, <<blue>>9<</blue>>, <<blue>>1<</blue>>]
      nums.<<purple>>sort<</purple>>()                    <<dim>>// [1, 10, 9]<</dim>>
      nums.<<purple>>sort<</purple>>((a, b) => a - b)     <<dim>>// [1, 9, 10]<</dim>>
      nums.<<purple>>sort<</purple>>((a, b) => b - a)     <<dim>>// [10, 9, 1]<</dim>>

  The callback gives a number. Below 0 means: a comes first. Above 0
  means: b comes first. So a - b sorts from small to large, and b - a
  from large to small, which is called <<bold>>descending<</bold>>.

  The elements can be arrays themselves. Then compare a part of them.
  Here each pair holds a price and a name:

      <<amber>>const<</amber>> offers = [[<<blue>>40<</blue>>, <<green>>'Kim'<</green>>], [<<blue>>25<</blue>>, <<green>>'Ben'<</green>>], [<<blue>>25<</blue>>, <<green>>'Ana'<</green>>]]
      offers.<<purple>>sort<</purple>>((a, b) => a[<<blue>>0<</blue>>] - b[<<blue>>0<</blue>>] || a[<<blue>>1<</blue>>].<<purple>>localeCompare<</purple>>(b[<<blue>>1<</blue>>]))
      offers        <<dim>>// [[25, 'Ana'], [25, 'Ben'], [40, 'Kim']]<</dim>>

  Ana and Ben have the same price, so a[0] - b[0] is 0. <<bold>>||<</bold>> means here:
  if the left side is 0, use the right side. So a tie is settled by the
  name. localeCompare compares two texts. For two numbers you would
  subtract.

  A sort moves the elements, and their old index is lost. If you still
  need it, make pairs first: map gives you the index as its second
  value.

  <<bold>>slice<</bold>> copies a part of an array. It takes the first index and the
  index before which it stops:

      offers.<<purple>>slice<</purple>>(<<blue>>0<</blue>>, <<blue>>2<</blue>>)       <<dim>>// [[25, 'Ana'], [25, 'Ben']]<</dim>>

  To keep only the names, map each pair to its part: pair => pair[1].

# HOW A MODEL SEARCHES

  A model does not see words. A text is cut into <<bold>>tokens<</bold>>, words or pieces
  of words, and each token has a number. That number is the index of a
  row in a big matrix. The row is the <<bold>>embedding<</bold>> of the token, a vector
  that stands for its meaning. Looking up a list of indices gives a list
  of rows, in the order of the list.

  <<bold>>Matrix times vector<</bold>> is the dot product of each row with one vector:

      row        x         dot product
      [1, 0]     [4, 5]    4
      [2, 3]     [4, 5]    23

  So the result is [4, 23], one number for each row. Each row must be as
  long as x. <<bold>>Dimensionality<</bold>> is the word for that length.

  <<bold>>Top-k<</bold>> means the k best: the indices of the k highest scores, the best
  one first. For the scores [3, 8, 5] and k = 2 that is [1, 2].

  Now put it together. You have a matrix of embeddings and the vector of
  a question, the <<bold>>query<</bold>>. Score each row with the cosine similarity to
  the query. Then take the top k. That is <<bold>>semantic search<</bold>>: it finds
  texts that mean something similar. It is the last question of this
  track.

  You may write a small helper function first and use it in your answer.
  The checker calls only the name from the task.

---

# EXAMPLE 1

  A generator that turns rows of text into rows of numbers, one at a
  time.

      <<amber>>function*<</amber>> <<teal>>as_numbers<</teal>>(rows) {
          <<amber>>for<</amber>> (<<amber>>const<</amber>> row <<amber>>of<</amber>> rows) {
              <<amber>>yield<</amber>> row.<<purple>>map<</purple>>(x => <<amber>>Number<</amber>>(x))
          }
      }
      <<amber>>const<</amber>> file_rows = [[<<green>>'12.50'<</green>>, <<green>>'2'<</green>>], [<<green>>'8'<</green>>, <<green>>'3'<</green>>]]
      <<amber>>for<</amber>> (<<amber>>const<</amber>> [cost, amount] <<amber>>of<</amber>> <<teal>>as_numbers<</teal>>(file_rows)) {
          console.<<amber>>log<</amber>>(cost * amount)
      }
      <<dim>>// 25<</dim>>
      <<dim>>// 24<</dim>>

  <<dim>>Number('12.50') turns a text into a number. The loop asks for a row,
  works with it, and only then asks for the next one.<</dim>>

# EXAMPLE 2

  A Proxy that counts how often somebody reads from an object.

      <<amber>>let<</amber>> reads = <<blue>>0<</blue>>
      <<amber>>const<</amber>> watched = <<amber>>new<</amber>> <<amber>>Proxy<</amber>>({ hours: <<blue>>6<</blue>> }, {
          <<teal>>get<</teal>>(target, prop) {
              reads += <<blue>>1<</blue>>
              <<amber>>return<</amber>> target[prop]
          }
      })
      watched.hours          <<dim>>// 6<</dim>>
      watched.hours          <<dim>>// 6<</dim>>
      watched.days = <<blue>>2<</blue>>       <<dim>>// no trap for writing, so it is simply stored<</dim>>
      watched.days           <<dim>>// 2<</dim>>
      console.<<amber>>log<</amber>>(reads)     <<dim>>// 3<</dim>>

  <<dim>>Some web frameworks, such as Vue, work like this. They notice which
  data a part of the page reads, and redraw that part when the data
  changes.<</dim>>

# EXAMPLE 3

  Which row lies nearest to a point? A loop remembers the best index.

      <<amber>>const<</amber>> gap = (a, b) => <<amber>>Math<</amber>>.<<purple>>hypot<</purple>>(...a.<<purple>>map<</purple>>((x, i) => x - b[i]))

      <<amber>>function<</amber>> <<teal>>closest_row<</teal>>(rows, point) {
          <<amber>>let<</amber>> best = <<blue>>0<</blue>>
          <<amber>>for<</amber>> (<<amber>>let<</amber>> i = <<blue>>1<</blue>>; i < rows.length; i++) {
              <<amber>>if<</amber>> (<<teal>>gap<</teal>>(rows[i], point) < <<teal>>gap<</teal>>(rows[best], point)) best = i
          }
          <<amber>>return<</amber>> best
      }
      <<teal>>closest_row<</teal>>([[<<blue>>0<</blue>>, <<blue>>9<</blue>>], [<<blue>>3<</blue>>, <<blue>>4<</blue>>], [<<blue>>8<</blue>>, <<blue>>8<</blue>>]], [<<blue>>4<</blue>>, <<blue>>4<</blue>>])       <<dim>>// 1<</dim>>

  <<dim>>Math.hypot is the root of the sum of the squares, so gap is the
  Euclidean distance. gap is a helper: closest_row uses it, and the
  caller never sees it. <</dim>><<qid:js_mas_10>><<dim>> goes further. It ranks by cosine
  similarity, and it wants the best k rows, not only one.

  That was the JavaScript track, from the first const to a search
  engine. Take your time with the last question. You have every piece of
  it.<</dim>>
