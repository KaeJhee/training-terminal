# JAVASCRIPT · TIER 4 CONCEPTS (EXPERIENCED)

  <<dim>>Plans for your own objects, more about Promises, and the parts of a
  small neural network.<</dim>>

  The first half of this tier is about classes and Promises. The second
  half goes on with vectors. Every formula there has a small example
  that you can check by hand.

# CLASSES

  In tier 1 you wrote each object by hand. When you need many of one
  kind, write a plan for them once. That plan is a <<bold>>class<</bold>>:

      <<amber>>class<</amber>> <<teal>>Bay<</teal>> {
          <<teal>>constructor<</teal>>(number, car) {
              this.number = number
              this.car = car
          }
          <<teal>>is_free<</teal>>() {
              <<amber>>return<</amber>> this.car === <<amber>>null<</amber>>
          }
      }

      <<amber>>const<</amber>> bay = <<amber>>new<</amber>> <<teal>>Bay<</teal>>(<<blue>>3<</blue>>, <<amber>>null<</amber>>)
      bay.number         <<dim>>// 3<</dim>>
      bay.<<purple>>is_free<</purple>>()      <<dim>>// true<</dim>>

      class Bay        a plan with the name Bay
      constructor      runs once, when an object is made
      this             the object that is being worked on
      this.number =    store a value in it, as a property
      is_free()        a method: a function that belongs to each object
      new Bay(...)     make an object from the plan

  Follow the line with <<bold>>new<</bold>>. JavaScript makes an empty object. The
  <<bold>>constructor<</bold>> runs, and this stands for that new object. 3 and null come
  in as number and car, and are stored in it. Then the object is ready.

  A <<bold>>method<</bold>> is written without the word function. When you call
  bay.is_free(), this is the object before the dot, so bay. Always write
  this. in front of a property. A bare car would look for a box named
  car.

  A question gives true or false, so you can return it as it is. You do
  not need an if. When you forget new, the program stops with an error.

# INHERITANCE

  Sometimes a new class is an old one with something added. <<bold>>extends<</bold>>
  takes over everything the old class has:

      <<amber>>class<</amber>> <<teal>>Vehicle<</teal>> {
          <<teal>>constructor<</teal>>(make, year) {
              this.make = make
              this.year = year
          }
          <<teal>>label<</teal>>() { <<amber>>return<</amber>> <<green>>`${this.make} (${this.year})`<</green>> }
      }

      <<amber>>class<</amber>> <<teal>>Truck<</teal>> <<amber>>extends<</amber>> <<teal>>Vehicle<</teal>> {
          <<teal>>constructor<</teal>>(make, year, payload_kg) {
              <<amber>>super<</amber>>(make, year)
              this.payload_kg = payload_kg
          }
          <<teal>>can_haul<</teal>>(kg) { <<amber>>return<</amber>> kg <= this.payload_kg }
      }

      <<amber>>const<</amber>> truck = <<amber>>new<</amber>> <<teal>>Truck<</teal>>(<<green>>'Isuzu'<</green>>, <<blue>>2004<</blue>>, <<blue>>900<</blue>>)
      truck.<<purple>>label<</purple>>()          <<dim>>// 'Isuzu (2004)'<</dim>>
      truck.<<purple>>can_haul<</purple>>(<<blue>>700<</blue>>)    <<dim>>// true<</dim>>

  Vehicle is the <<bold>>parent<</bold>>, Truck the <<bold>>child<</bold>>. <<bold>>super(...)<</bold>> runs the parent's
  constructor, which stores make and year. After that the child stores
  what is its own. The order matters: before super has run there is no
  this, and using it stops the program with an error.

  Truck never wrote label(). It got it from Vehicle.

# GETTERS AND SETTERS

  Sometimes a property should be worked out, not stored. A <<bold>>getter<</bold>> is a
  method that is read like a property. A <<bold>>setter<</bold>> runs when somebody puts
  a value into that property:

      <<amber>>class<</amber>> <<teal>>Distance<</teal>> {
          <<teal>>constructor<</teal>>(km) { this.km = km }
          <<purple>>get<</purple>> <<teal>>miles<</teal>>() { <<amber>>return<</amber>> this.km / <<blue>>1.609344<</blue>> }
          <<purple>>set<</purple>> <<teal>>miles<</teal>>(v) { this.km = v * <<blue>>1.609344<</blue>> }
      }

      <<amber>>const<</amber>> trip = <<amber>>new<</amber>> <<teal>>Distance<</teal>>(<<blue>>0<</blue>>)
      trip.miles = <<blue>>10<</blue>>       <<dim>>// runs set miles, and v is 10<</dim>>
      trip.km               <<dim>>// 16.09344<</dim>>
      trip.miles            <<dim>>// 10    runs get miles<</dim>>

  Only km is stored. miles is worked out each time. <<bold>>get<</bold>> and <<bold>>set<</bold>> share
  one name, and the caller writes no round brackets. A setter has one
  parameter, the new value. It returns nothing.

# PROMISE CHAINING

  await is one way to get at the value of a Promise. The other way is
  <<bold>>then<</bold>>. You hand it a callback, and it runs when the value is there:

      <<amber>>const<</amber>> load_minutes = () => <<amber>>Promise<</amber>>.<<purple>>resolve<</purple>>(<<blue>>90<</blue>>)
      <<amber>>const<</amber>> label = <<teal>>load_minutes<</teal>>()
          .<<purple>>then<</purple>>(m => m / <<blue>>60<</blue>>)
          .<<purple>>then<</purple>>(h => <<green>>`${h} hours`<</green>>)
      <<amber>>await<</amber>> label       <<dim>>// '1.5 hours'<</dim>>

  The value 90 goes into the first callback. What comes out, 1.5, goes
  into the next one. Each then gives you a <<bold>>new Promise<</bold>>, for the value
  that its callback returns. That is why you can write one after the
  other.

  label is a Promise too, not the text. You can hand it on without
  waiting, and somebody else awaits it later.

# FETCH: TWO WAITS

  <<bold>>fetch(url)<</bold>> is the browser's way to ask a server for data. The answer
  comes in two steps. First you get a <<bold>>response<</bold>>, like an envelope that
  has arrived. The data inside is called the <<bold>>body<</bold>>. The method <<bold>>json()<</bold>>
  opens the envelope and turns the JSON text into an object. That takes
  time as well, so it gives a Promise of its own:

      <<amber>>const<</amber>> load_order = <<amber>>async<</amber>> () => ({
          ok: <<amber>>true<</amber>>,
          json: <<amber>>async<</amber>> () => ({ number: <<blue>>512<</blue>> }),
      })
      <<amber>>const<</amber>> resp = <<amber>>await<</amber>> <<teal>>load_order<</teal>>()
      <<amber>>const<</amber>> body = <<amber>>await<</amber>> resp.<<purple>>json<</purple>>()
      body.number      <<dim>>// 512<</dim>>

  load_order gives an object, so its { } stands in round brackets.
  Without them the arrow function would take it for a block of steps.

  Each step needs an await. The second one is easy to forget. Then body
  is a Promise, and body.number is undefined.

  This trainer has no internet, so load_order plays the server here. In
  the question fake_fetch does it.

  With a real fetch, ask <<bold>>resp.ok<</bold>> first. It is false when the server says
  "no such page". fetch itself rejects only when the page gets no answer
  that it may read, for example without a network.

# VECTORS, ELEMENT BY ELEMENT

  <<bold>>Element-wise<</bold>> means: pair the numbers at the same index, a[i] with
  b[i], and get one result for each pair. The result is a new vector of
  the same length:

      <<amber>>const<</amber>> vec_sub = (a, b) => a.<<purple>>map<</purple>>((x, i) => x - b[i])
      <<teal>>vec_sub<</teal>>([<<blue>>9<</blue>>, <<blue>>5<</blue>>], [<<blue>>2<</blue>>, <<blue>>1<</blue>>])      <<dim>>// [7, 4]<</dim>>

  map walks through a. The index i finds the partner in b.

  The <<bold>>mean<</bold>> of a vector is its average: add all the numbers up and divide
  by how many there are. For [2, 4, 9] that is 15 / 3, so 5.

# SOFTMAX THAT DOES NOT BREAK

  Math.exp grows so fast that a large score gives a number JavaScript
  cannot hold. That is called <<bold>>overflow<</bold>>:

      <<amber>>Math<</amber>>.<<purple>>exp<</purple>>(<<blue>>1000<</blue>>)            <<dim>>// Infinity<</dim>>
      <<amber>>Infinity<</amber>> / <<amber>>Infinity<</amber>>       <<dim>>// NaN<</dim>>

  So a plain softmax of [1000, 1001] gives [NaN, NaN]. The way out: take
  the largest score away from each score first.

      scores               1000     1001
      minus the largest     -1        0
      Math.exp of each      0.37      1
      each one / sum        0.27      0.73

  Every number after exp is now 1 or less, so nothing overflows. The
  shares stay the same as without the step, because only the distance
  between the scores counts. This is called <<bold>>stable softmax<</bold>>.

# A MATRIX IS AN ARRAY OF ROWS

  An array can hold arrays. A table of numbers, a <<bold>>matrix<</bold>>, is written
  like that. Each inner array is one row:

      <<amber>>const<</amber>> M = [[<<blue>>1<</blue>>, <<blue>>2<</blue>>, <<blue>>3<</blue>>], [<<blue>>4<</blue>>, <<blue>>5<</blue>>, <<blue>>6<</blue>>]]
      M[<<blue>>1<</blue>>]           <<dim>>// [4, 5, 6]    the row with index 1<</dim>>
      M[<<blue>>1<</blue>>][<<blue>>0<</blue>>]        <<dim>>// 4            in that row, the element at index 0<</dim>>
      M.length       <<dim>>// 2            the number of rows<</dim>>

  When you call map on a matrix, your callback gets one whole row at a
  time. <<bold>>2D array<</bold>> is another name for the same thing.

# ONE LAYER OF A NEURAL NETWORK

  A neural network is built from layers. One layer takes a vector x and
  gives a new vector. It has a matrix W, the <<bold>>weights<</bold>>, and a vector b,
  the <<bold>>bias<</bold>>. For each row of W it does three small steps:

  - take the dot product of that row with x
  - add the bias at the same index
  - turn a negative result into 0

  What is left is one number of the output.

  The third step has a name, <<bold>>ReLU<</bold>>. It is Math.max(0, z): the larger of 0
  and z. For x = [1, 2]:

      row of W    bias    dot       + bias    ReLU
      [3, 1]        1      5           6        6
      [0, -4]       2     -8          -6        0

  So the output is [6, 0]: one number for each row of W.

# CROSS-ENTROPY LOSS

  A model gives chances, one for each class. The <<bold>>loss<</bold>> is one number that
  says how wrong it was. Only the chance of the <<bold>>true class<</bold>> counts, the
  class that was right. Cross-entropy is minus the natural log of it:

      -<<amber>>Math<</amber>>.<<purple>>log<</purple>>(<<blue>>0.9<</blue>>)      <<dim>>// about 0.105    sure, and right: small loss<</dim>>
      -<<amber>>Math<</amber>>.<<purple>>log<</purple>>(<<blue>>0.1<</blue>>)      <<dim>>// about 2.303    the right class got little<</dim>>

  Chances lie between 0 and 1, and the log of such a number is never
  above 0. The minus turns it around, so the loss is never below 0.

  <<dim>>Next tier: functions that pause, objects that watch over themselves,
  and a small search engine.<</dim>>

---

# EXAMPLE 1

  A class with a constructor, a getter and a method.

      <<amber>>class<</amber>> <<teal>>Order<</teal>> {
          <<teal>>constructor<</teal>>(cost, paid) {
              this.cost = cost
              this.paid = paid
          }
          <<purple>>get<</purple>> <<teal>>tax<</teal>>() { <<amber>>return<</amber>> this.cost * <<blue>>0.08<</blue>> }
          <<teal>>still_open<</teal>>() { <<amber>>return<</amber>> this.paid < this.cost }
      }
      <<amber>>const<</amber>> order = <<amber>>new<</amber>> <<teal>>Order<</teal>>(<<blue>>100<</blue>>, <<blue>>40<</blue>>)
      console.<<amber>>log<</amber>>(order.tax)             <<dim>>// 8<</dim>>
      console.<<amber>>log<</amber>>(order.<<purple>>still_open<</purple>>())    <<dim>>// true<</dim>>

  <<dim>>tax is read like a property, so no brackets. still_open() is a call,
  so it needs them. Many people use a getter for "what is it" and a
  method for "do it" or "find out".<</dim>>

# EXAMPLE 2

  The shift that keeps exp small, in another formula. log_sum_exp is the
  log of the sum of all the exps.

      <<amber>>function<</amber>> <<teal>>log_sum_exp<</teal>>(xs) {
          <<amber>>const<</amber>> m = <<amber>>Math<</amber>>.<<purple>>max<</purple>>(...xs)
          <<amber>>let<</amber>> sum = <<blue>>0<</blue>>
          <<amber>>for<</amber>> (<<amber>>const<</amber>> x <<amber>>of<</amber>> xs) sum += <<amber>>Math<</amber>>.<<purple>>exp<</purple>>(x - m)
          <<amber>>return<</amber>> m + <<amber>>Math<</amber>>.<<purple>>log<</purple>>(sum)
      }
      <<teal>>log_sum_exp<</teal>>([<<blue>>1000<</blue>>, <<blue>>1001<</blue>>, <<blue>>1002<</blue>>])      <<dim>>// about 1002.4076<</dim>>

  <<dim>>Every x - m is 0 or less. At the end m is added back. Without the
  shift the result would be Infinity. In <</dim>><<qid:js_exp_08>><<dim>> you divide instead,
  so there is nothing to add back.<</dim>>

# EXAMPLE 3

  A layer with another last step. Here <<bold>>sigmoid<</bold>> squeezes each number into
  the range from 0 to 1.

      <<amber>>const<</amber>> sigmoid = z => <<blue>>1<</blue>> / (<<blue>>1<</blue>> + <<amber>>Math<</amber>>.<<purple>>exp<</purple>>(-z))
      <<amber>>function<</amber>> <<teal>>sigmoid_layer<</teal>>(x, W, b) {
          <<amber>>return<</amber>> W.<<purple>>map<</purple>>((row, i) => {
              <<amber>>const<</amber>> dot = row.<<purple>>reduce<</purple>>((acc, w, j) => acc + w * x[j], <<blue>>0<</blue>>)
              <<amber>>return<</amber>> <<teal>>sigmoid<</teal>>(dot + b[i])
          })
      }
      <<teal>>sigmoid_layer<</teal>>([<<blue>>1<</blue>>, <<blue>>2<</blue>>], [[<<blue>>2<</blue>>, -<<blue>>1<</blue>>], [<<blue>>0<</blue>>, <<blue>>3<</blue>>]], [<<blue>>0<</blue>>, -<<blue>>6<</blue>>])      <<dim>>// [0.5, 0.5]<</dim>>

  <<dim>>Two indices are at work. i counts the rows and picks the bias. j
  counts inside one row and picks the partner in x.<</dim>>
