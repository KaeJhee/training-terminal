# JAVASCRIPT · TIER 3 CONCEPTS (INTERMEDIATE)

  <<dim>>Functions that remember, values that arrive later, and the first
  formulas from machine learning.<</dim>>

  You know functions, loops and the array methods. This tier puts them
  to work. The formulas look harder than they are. Each one is a sum
  over an array, and each has a small example with numbers here.

# MATH FUNCTIONS

  <<bold>>Math<</bold>> is a box of ready-made functions for numbers:

      <<amber>>Math<</amber>>.<<purple>>sqrt<</purple>>(<<blue>>9<</blue>>)        <<dim>>// 3    the square root: 3 * 3 is 9<</dim>>
      <<amber>>Math<</amber>>.<<purple>>abs<</purple>>(-<<blue>>4<</blue>>)        <<dim>>// 4    the size of a number, without the minus<</dim>>
      <<amber>>Math<</amber>>.<<purple>>max<</purple>>(<<blue>>4<</blue>>, <<blue>>9<</blue>>, <<blue>>2<</blue>>)   <<dim>>// 9    the largest<</dim>>
      <<amber>>Math<</amber>>.<<purple>>exp<</purple>>(<<blue>>0<</blue>>)         <<dim>>// 1    e to the power 0<</dim>>
      <<amber>>Math<</amber>>.<<purple>>exp<</purple>>(<<blue>>1<</blue>>)         <<dim>>// about 2.718<</dim>>
      <<amber>>Math<</amber>>.<<purple>>log<</purple>>(<<blue>>1<</blue>>)         <<dim>>// 0    the natural log, the way back from exp<</dim>>

  <<bold>>Math.exp(x)<</bold>> raises the number e, about 2.718, to the power x. All you
  need to know: the result is never below 0, and it grows fast.
  <<bold>>Math.log<</bold>> undoes it.

  For the largest value of an array, lay the elements out with three
  dots:

      <<amber>>const<</amber>> temps = [<<blue>>18<</blue>>, <<blue>>25<</blue>>, <<blue>>21<</blue>>]
      <<amber>>Math<</amber>>.<<purple>>max<</purple>>(...temps)      <<dim>>// 25<</dim>>

  Two stars are "to the power of". x ** 2 is x * x, the <<bold>>square<</bold>> of x:

      <<blue>>5<</blue>> ** <<blue>>2<</blue>>       <<dim>>// 25<</dim>>

# VECTORS

  A <<bold>>vector<</bold>> is an array of numbers. That is all. These four words come
  back in many questions.

  <<bold>>Dot product.<</bold>> Take two vectors of the same length. Multiply the numbers
  that stand at the same index, then add up the results:

      a             [1, 2]
      b             [3, 5]
      same index    1 * 3 = 3    and    2 * 5 = 10
      dot(a, b)     3 + 10 = 13

  <<bold>>Magnitude<</bold>> is the length of a vector, often written |a|. Square each
  number, add the squares, take the square root. For [3, 4] that is
  Math.sqrt(9 + 16), so 5. Take care with the word length. a.length
  counts the numbers in a, and that is 2 here. The magnitude is 5. "Two
  vectors of the same length" means: they hold equally many numbers.

  <<bold>>Euclidean distance<</bold>> is how far two vectors lie apart, in a straight
  line. It is the magnitude of their differences. From [1, 1] to [4, 5]
  the differences are 3 and 4, so the distance is 5.

  <<bold>>Cosine similarity<</bold>> says how much two vectors point the same way. It is
  the dot product divided by both magnitudes:

      dot(a, b) / (|a| * |b|)

  The same direction gives 1. A right angle gives 0. The brackets
  matter: you divide by the whole product. For [3, 4] and [4, 3] it is
  24 / (5 * 5), so 0.96.

  To walk through two vectors at once, use one index for both. In a loop
  that is a[i] and b[i]. In map or reduce, take the index that comes
  along:

      <<amber>>const<</amber>> planned = [<<blue>>2<</blue>>, <<blue>>4<</blue>>, <<blue>>3<</blue>>]
      <<amber>>const<</amber>> real = [<<blue>>3<</blue>>, <<blue>>4<</blue>>, <<blue>>5<</blue>>]
      planned.<<purple>>map<</purple>>((p, i) => real[i] - p)     <<dim>>// [1, 0, 2]<</dim>>
      planned.<<purple>>reduce<</purple>>((acc, p, i) => acc + real[i] - p, <<blue>>0<</blue>>)     <<dim>>// 3<</dim>>

  Here p is planned[i], and real[i] is its partner. In reduce the index
  is the third name, after acc and the element.

# SOFTMAX

  A model gives each class a score. <<bold>>Softmax<</bold>> turns the scores into shares
  that add up to 1, so that you can read them as chances. That is called
  a <<bold>>probability distribution<</bold>>.

  First see it with plain numbers. How do you turn hours into shares?
  Add them all up, then divide each one by that sum:

      <<amber>>const<</amber>> spent = [<<blue>>2<</blue>>, <<blue>>3<</blue>>, <<blue>>5<</blue>>]
      <<amber>>const<</amber>> all = spent.<<purple>>reduce<</purple>>((acc, h) => acc + h, <<blue>>0<</blue>>)
      <<amber>>const<</amber>> shares = spent.<<purple>>map<</purple>>(h => h / all)
      shares       <<dim>>// [0.2, 0.3, 0.5]<</dim>>

  Softmax does the same, but with Math.exp(x) in place of x. Then a
  score below 0 works too, because exp never gives a minus:

      the scores           0       1
      Math.exp of each     1       2.72
      their sum            3.72
      each one / sum       0.27    0.73

# CLOSURES: FUNCTIONS THAT REMEMBER

  A function can build another function and return it. The inner
  function keeps the boxes of the function that made it:

      <<amber>>function<</amber>> <<teal>>make_ticketer<</teal>>(prefix) {
          <<amber>>let<</amber>> last = <<blue>>100<</blue>>
          <<amber>>return<</amber>> () => {
              last += <<blue>>10<</blue>>
              <<amber>>return<</amber>> <<green>>`${prefix}-${last}`<</green>>
          }
      }

      <<amber>>const<</amber>> next_job = <<teal>>make_ticketer<</teal>>(<<green>>'JOB'<</green>>)
      <<teal>>next_job<</teal>>()       <<dim>>// 'JOB-110'<</dim>>
      <<teal>>next_job<</teal>>()       <<dim>>// 'JOB-120'<</dim>>

  make_ticketer ran once and is finished. But the arrow function still
  uses last and prefix, so the two boxes stay. Nobody else can reach
  them. A function together with the boxes it keeps is called a <<bold>>closure<</bold>>.

  A second call to make_ticketer makes new boxes:

      <<amber>>const<</amber>> next_bill = <<teal>>make_ticketer<</teal>>(<<green>>'BILL'<</green>>)
      <<teal>>next_bill<</teal>>()      <<dim>>// 'BILL-110'<</dim>>
      <<teal>>next_job<</teal>>()       <<dim>>// 'JOB-130'<</dim>>

  The two do not share anything. Look at the brackets:
  make_ticketer('JOB') hands back a function, and next_job() runs it.

# JSON

  <<bold>>JSON<</bold>> is a way to write data as text, so that it can be saved or sent.
  It looks like an object in quotes. <<bold>>JSON.parse<</bold>> reads such a text and
  gives you the object. <<bold>>JSON.stringify<</bold>> goes the other way:

      <<amber>>const<</amber>> text = <<green>>'{"theme":"dark","retries":2}'<</green>>
      <<amber>>const<</amber>> settings = <<amber>>JSON<</amber>>.<<purple>>parse<</purple>>(text)
      settings.retries          <<dim>>// 2<</dim>>
      settings.retries = <<blue>>5<</blue>>
      <<amber>>JSON<</amber>>.<<purple>>stringify<</purple>>(settings)      <<dim>>// '{"theme":"dark","retries":5}'<</dim>>

  The line with one = changes a property: the 5 goes in and the old 2 is
  gone. That works although const made the box. The box still holds the
  same object, only the object has changed. += works on a property too.

  stringify writes no spaces. If you want a layout with lines, hand it
  two more arguments: JSON.stringify(settings, null, 2).

  A text that is not good JSON makes parse stop with an error.

# WAITING FOR A VALUE: PROMISES

  Some answers need time, for example when they come over the internet.
  A function for this gives you a <<bold>>Promise<</bold>> at once. A Promise stands for
  a value that comes later, like a ticket at the parts counter.

  <<bold>>await<</bold>> waits for the ticket to be called and gives you the value:

      <<amber>>function<</amber>> <<teal>>load_hours<</teal>>() {
          <<amber>>return<</amber>> <<amber>>Promise<</amber>>.<<purple>>resolve<</purple>>(<<blue>>8<</blue>>)
      }
      <<amber>>const<</amber>> ticket = <<teal>>load_hours<</teal>>()
      <<amber>>const<</amber>> day = <<amber>>await<</amber>> <<teal>>load_hours<</teal>>()
      console.<<amber>>log<</amber>>(day)       <<dim>>// 8<</dim>>

  ticket holds a Promise, not the 8. day holds the 8. Without await you
  would calculate with the ticket. <<bold>>Promise.resolve(8)<</bold>> makes a Promise
  that has its value ready. In a question the function is given, and you
  do not have to read how it works inside.

  Programmers say: the Promise <<bold>>resolves<</bold>> to 8. When something goes wrong
  there is no value. Then the Promise <<bold>>rejects<</bold>>.

  await is allowed in this trainer's answers, and inside a function that
  is marked <<bold>>async<</bold>>:

      <<amber>>async<</amber>> <<amber>>function<</amber>> <<teal>>week_hours<</teal>>() {
          <<amber>>const<</amber>> hours = <<amber>>await<</amber>> <<teal>>load_hours<</teal>>()
          <<amber>>return<</amber>> hours * <<blue>>5<</blue>>
      }
      <<amber>>await<</amber>> <<teal>>week_hours<</teal>>()       <<dim>>// 40<</dim>>

  An async function always gives a Promise, so its caller awaits it too.

# WAITING FOR SEVERAL: PROMISE.ALL

  The work starts when you call the function, not when you await it. So
  start everything first and wait once. <<bold>>Promise.all<</bold>> takes an array of
  Promises. It gives you an array of their values, in the same order:

      <<amber>>const<</amber>> load_name = <<amber>>async<</amber>> () => <<green>>'Kim'<</green>>
      <<amber>>const<</amber>> load_bay = <<amber>>async<</amber>> () => <<blue>>3<</blue>>
      <<amber>>const<</amber>> [who, bay] = <<amber>>await<</amber>> <<amber>>Promise<</amber>>.<<purple>>all<</purple>>([<<teal>>load_name<</teal>>(), <<teal>>load_bay<</teal>>()])
      console.<<amber>>log<</amber>>(who, bay)       <<dim>>// Kim 3<</dim>>

  All requests run <<bold>>at the same time<</bold>>. If you await them one after
  another, the next one starts only when the one before is done. Three
  waits of a second then take three seconds instead of one.

  When one of them rejects, the whole Promise.all rejects.

# WHEN SOMETHING GOES WRONG

  An error normally stops the program. With <<bold>>try<</bold>> and <<bold>>catch<</bold>> you say what
  to do instead:

      <<amber>>const<</amber>> load_rate = <<amber>>async<</amber>> () => { <<amber>>throw<</amber>> <<amber>>new<</amber>> <<amber>>Error<</amber>>(<<green>>'no network'<</green>>) }

      <<amber>>async<</amber>> <<amber>>function<</amber>> <<teal>>rate_or_zero<</teal>>() {
          <<amber>>try<</amber>> {
              <<amber>>const<</amber>> rate = <<amber>>await<</amber>> <<teal>>load_rate<</teal>>()
              <<amber>>return<</amber>> rate
          } <<amber>>catch<</amber>> (e) {
              <<amber>>return<</amber>> <<blue>>0<</blue>>
          }
      }
      <<amber>>await<</amber>> <<teal>>rate_or_zero<</teal>>()       <<dim>>// 0<</dim>>

  The lines in try run as usual. When one of them fails, JavaScript
  jumps to catch at once. The rest of try is skipped. A rejected Promise
  counts as a failure too, but only at the line with its await. e holds
  the error, and e.message its text. <<bold>>throw<</bold>> makes an error on purpose.

  <<bold>>null<</bold>> is a good answer for "it did not work, there is no value". A 0
  could be a real rate.

  Not every bad result is an error. A sum that makes no sense gives <<bold>>NaN<</bold>>,
  "not a number", and the program goes on:

      <<blue>>0<</blue>> / <<blue>>0<</blue>>                  <<dim>>// NaN<</dim>>
      <<amber>>NaN<</amber>> + <<blue>>1<</blue>>                <<dim>>// NaN<</dim>>
      <<amber>>NaN<</amber>> === <<amber>>NaN<</amber>>            <<dim>>// false<</dim>>
      <<amber>>Number<</amber>>.<<purple>>isNaN<</purple>>(<<blue>>0<</blue>> / <<blue>>0<</blue>>)    <<dim>>// true<</dim>>

  NaN is not even the same as itself, so === cannot find it. Ask with
  <<bold>>Number.isNaN(x)<</bold>>. To ask the question for a whole array, use <<bold>>some<</bold>>. It
  is true when at least one element passes:

      <<amber>>const<</amber>> readings = [<<blue>>12<</blue>>, -<<blue>>3<</blue>>, <<blue>>40<</blue>>]
      readings.<<purple>>some<</purple>>(r => r < <<blue>>0<</blue>>)       <<dim>>// true<</dim>>

# OBJECT ITERATION

  map and reduce need an array. These two make one from an object:

      <<amber>>const<</amber>> stock = { pads: <<blue>>4<</blue>>, belts: <<blue>>9<</blue>> }
      <<amber>>Object<</amber>>.<<purple>>values<</purple>>(stock)       <<dim>>// [4, 9]<</dim>>
      <<amber>>Object<</amber>>.<<purple>>entries<</purple>>(stock)      <<dim>>// [['pads', 4], ['belts', 9]]<</dim>>

  <<bold>>Object.values<</bold>> gives only the values. <<bold>>Object.entries<</bold>> gives a pair [key,
  value] for each property. <<bold>>Object.keys<</bold>> gives only the keys.

  The key itself can also be in a box. Then use square brackets instead
  of the dot:

      <<amber>>const<</amber>> part = <<green>>'belts'<</green>>
      stock[part]       <<dim>>// 9     the property whose name is in part<</dim>>
      stock.part        <<dim>>// undefined     looks for a key called "part"<</dim>>

# GOOD TO KNOW

  No question asks for these, but you will meet them. Object.groupBy
  needs a browser from 2024 or later:

      <<amber>>const<</amber>> jobs = [{ id: <<blue>>1<</blue>>, open: <<amber>>true<</amber>> }, { id: <<blue>>2<</blue>>, open: <<amber>>false<</amber>> }]
      <<amber>>const<</amber>> groups = <<amber>>Object<</amber>>.<<purple>>groupBy<</purple>>(jobs, j => j.open ? <<green>>'open'<</green>> : <<green>>'done'<</green>>)
      groups.open.length          <<dim>>// 1     an object of groups<</dim>>

      <<amber>>const<</amber>> copy = <<teal>>structuredClone<</teal>>(jobs)
      copy[<<blue>>0<</blue>>].id = <<blue>>99<</blue>>
      jobs[<<blue>>0<</blue>>].id                  <<dim>>// 1     a full copy, the first stays<</dim>>

  <<bold>>Set<</bold>> holds each value only once. <<bold>>new Set([3, 3, 5]).size<</bold>> is 2. The
  <<bold>>cheatsheet<</bold>> has more of these newer helpers.

  <<dim>>Next tier: classes, more about Promises, and the parts that a small
  neural network is made of.<</dim>>

---

# EXAMPLE 1

  A closure that keeps a count. Each logger has its own.

      <<amber>>function<</amber>> <<teal>>make_logger<</teal>>(prefix) {
          <<amber>>let<</amber>> count = <<blue>>0<</blue>>
          <<amber>>return<</amber>> msg => {
              count += <<blue>>1<</blue>>
              console.<<amber>>log<</amber>>(<<green>>`[${prefix} ${count}] ${msg}`<</green>>)
          }
      }
      <<amber>>const<</amber>> log = <<teal>>make_logger<</teal>>(<<green>>'INFO'<</green>>)
      <<teal>>log<</teal>>(<<green>>'started'<</green>>)
      <<dim>>// [INFO 1] started<</dim>>
      <<teal>>log<</teal>>(<<green>>'connected'<</green>>)
      <<dim>>// [INFO 2] connected<</dim>>

  <<dim>>The inner function takes an argument, msg, and also uses the boxes of
  make_logger. It shows a text and returns nothing.<</dim>>

# EXAMPLE 2

  Two requests at once, with a plan for the case that one fails.

      <<amber>>const<</amber>> load_car = <<amber>>async<</amber>> id => ({ id, plate: <<green>>'OS-1'<</green>> })
      <<amber>>const<</amber>> load_bill = <<amber>>async<</amber>> id => {
          <<amber>>if<</amber>> (id > <<blue>>100<</blue>>) <<amber>>throw<</amber>> <<amber>>new<</amber>> <<amber>>Error<</amber>>(<<green>>'unknown car'<</green>>)
          <<amber>>return<</amber>> <<blue>>250<</blue>>
      }

      <<amber>>async<</amber>> <<amber>>function<</amber>> <<teal>>load_page<</teal>>(id) {
          <<amber>>try<</amber>> {
              <<amber>>const<</amber>> both = [<<teal>>load_car<</teal>>(id), <<teal>>load_bill<</teal>>(id)]
              <<amber>>const<</amber>> [car, bill] = <<amber>>await<</amber>> <<amber>>Promise<</amber>>.<<purple>>all<</purple>>(both)
              <<amber>>return<</amber>> <<green>>`${car.plate}: ${bill}`<</green>>
          } <<amber>>catch<</amber>> (e) {
              <<amber>>return<</amber>> e.message
          }
      }
      <<amber>>await<</amber>> <<teal>>load_page<</teal>>(<<blue>>7<</blue>>)         <<dim>>// 'OS-1: 250'<</dim>>
      <<amber>>await<</amber>> <<teal>>load_page<</teal>>(<<blue>>101<</blue>>)       <<dim>>// 'unknown car'<</dim>>

  <<dim>>An arrow function that returns an object needs round brackets around
  it. Otherwise its { would start a block of steps.<</dim>>

# EXAMPLE 3

  The softmax of one single class: its exp, divided by the sum of all.

      <<amber>>function<</amber>> <<teal>>class_prob<</teal>>(xs, i) {
          <<amber>>let<</amber>> sum = <<blue>>0<</blue>>
          <<amber>>for<</amber>> (<<amber>>const<</amber>> x <<amber>>of<</amber>> xs) sum += <<amber>>Math<</amber>>.<<purple>>exp<</purple>>(x)
          <<amber>>return<</amber>> <<amber>>Math<</amber>>.<<purple>>exp<</purple>>(xs[i]) / sum
      }
      <<teal>>class_prob<</teal>>([<<blue>>1<</blue>>, <<blue>>2<</blue>>, <<blue>>3<</blue>>], <<blue>>2<</blue>>)       <<dim>>// about 0.665<</dim>>

  <<dim>><</dim>><<qid:js_int_01>><<dim>> asks for all classes at once: work out the sum one time,
  then use map. In the next tier you make it safe for large scores.
  Math.exp(1000) is too big for a number and gives Infinity.<</dim>>
