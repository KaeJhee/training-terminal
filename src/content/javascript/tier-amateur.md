# JAVASCRIPT · TIER 2 CONCEPTS (AMATEUR)

  <<dim>>In tier 1 you stored values. Now the computer works with them.<</dim>>

  This page is long, so do not read it in one go. For questions 1 to 3,
  read FUNCTIONS FROM ZERO, ASKING QUESTIONS, SHORT FUNCTIONS and ARRAY
  METHODS. After that, read the section that your question needs.

  Leave LOOPS until question 10. A loop repeats the same lines again and
  again, and the array methods do that work for you.

# FUNCTIONS FROM ZERO

  A <<bold>>function<</bold>> is a recipe with a name. You write it down once. Then you
  can use it as often as you like, each time with other ingredients.

      <<amber>>function<</amber>> <<teal>>add_fee<</teal>>(price) {
          <<amber>>return<</amber>> price + <<blue>>5<</blue>>
      }

      <<amber>>function<</amber>>  here comes a recipe
      <<teal>>add_fee<</teal>>   its name
      (price)   what goes in
      { }       hold the steps
      <<amber>>return<</amber>>    hands this value back

  Writing a recipe cooks nothing. To run it, write its name, and put a
  value in the round brackets. That is called a <<bold>>call<</bold>>:

      <<teal>>add_fee<</teal>>(<<blue>>20<</blue>>)      <<dim>>// 25<</dim>>
      <<teal>>add_fee<</teal>>(<<blue>>100<</blue>>)     <<dim>>// 105<</dim>>

  Follow the first call. 20 goes into the box price. The function works
  out 20 + 5 and hands back 25. The call now stands for that 25, so you
  can keep it in a box:

      <<amber>>const<</amber>> bill = <<teal>>add_fee<</teal>>(<<blue>>20<</blue>>)
      console.<<amber>>log<</amber>>(bill)     <<dim>>// 25<</dim>>

  The name in the brackets, price, is a <<bold>>parameter<</bold>>: a box that each call
  fills anew. The value you hand in, 20, is an <<bold>>argument<</bold>>. For two
  parameters, put a comma between them. The first value goes to the
  first name, the second value to the second name:

      <<amber>>function<</amber>> <<teal>>floor_area<</teal>>(width, depth) {
          <<amber>>return<</amber>> width * depth
      }
      <<teal>>floor_area<</teal>>(<<blue>>3<</blue>>, <<blue>>4<</blue>>)      <<dim>>// 12<</dim>>

  Two mistakes that beginners often make:

  - No <<bold>>return<</bold>>, nothing comes out. The call then gives undefined.
    console.log only shows a value on the screen, it hands nothing back.
  - <<bold>>return<</bold>> also ends the function. Lines after it do not run.

  A task may say: "floor_area(3, 4) should return 12". That is one call
  and its result, so that you can check yourself. You write only the
  function, with exactly the name from the task.

# ASKING QUESTIONS

  These signs ask a question about two values. The answer is always true
  or false:

      <<blue>>7<</blue>> > <<blue>>5<</blue>>    <<dim>>// true    more than<</dim>>
      <<blue>>7<</blue>> < <<blue>>5<</blue>>    <<dim>>// false   less than<</dim>>
      <<blue>>5<</blue>> > <<blue>>5<</blue>>    <<dim>>// false   more than<</dim>>
      <<blue>>5<</blue>> >= <<blue>>5<</blue>>   <<dim>>// true    at least<</dim>>
      <<blue>>4<</blue>> <= <<blue>>3<</blue>>   <<dim>>// false   at most<</dim>>
      <<blue>>7<</blue>> === <<blue>>7<</blue>>  <<dim>>// true    the same<</dim>>
      <<blue>>7<</blue>> !== <<blue>>7<</blue>>  <<dim>>// false   not the same<</dim>>

  Look at the border. 5 > 5 is false, because 5 is not more than itself.
  5 >= 5 is true, because "at least 5" means 5 or more.

  One = puts a value into a box. Three === ask whether two values are
  the same. It works for text too, and a capital letter counts:

      <<amber>>const<</amber>> status = <<green>>'Open'<</green>>
      status === <<green>>'Open'<</green>>     <<dim>>// true<</dim>>
      status === <<green>>'open'<</green>>     <<dim>>// false<</dim>>

  For arrays and objects, === asks something else: are both sides the
  very same one? So [1, 2] === [1, 2] is false. These are two arrays.

  <<bold>>if<</bold>> uses the answer. When it is true, the lines in { } run. When it is
  false, they are skipped:

      <<amber>>function<</amber>> <<teal>>size_of<</teal>>(seats) {
          <<amber>>if<</amber>> (seats > <<blue>>5<</blue>>) {
              <<amber>>return<</amber>> <<green>>'van'<</green>>
          }
          <<amber>>return<</amber>> <<green>>'car'<</green>>
      }
      <<teal>>size_of<</teal>>(<<blue>>8<</blue>>)      <<dim>>// 'van'<</dim>>
      <<teal>>size_of<</teal>>(<<blue>>5<</blue>>)      <<dim>>// 'car'<</dim>>

  Add <<bold>>else<</bold>> for lines that run only when the answer is false. (When { } hold
  one single line, you may leave them out, as here.)

      <<amber>>const<</amber>> left = <<blue>>2<</blue>>
      <<amber>>if<</amber>> (left > <<blue>>0<</blue>>) console.<<amber>>log<</amber>>(<<green>>'Open'<</green>>)
      <<amber>>else<</amber>> console.<<amber>>log<</amber>>(<<green>>'Closed'<</green>>)
      <<dim>>// Open<</dim>>

  To choose between two values there is a short form, with ? and a
  colon:

      <<amber>>const<</amber>> seats = <<blue>>8<</blue>>
      seats > <<blue>>5<</blue>> ? <<green>>'van'<</green>> : <<green>>'car'<</green>>  <<dim>>// 'van'<</dim>>

      seats > <<blue>>5<</blue>>  the question
      ? <<green>>'van'<</green>>    the value when true
      : <<green>>'car'<</green>>    the value when false

  The whole line stands for one value. So it can go into a box, or stand
  behind return.

# LOOPS

  First two short forms for changing a number in a let box:

      <<amber>>let<</amber>> count = <<blue>>10<</blue>>
      count += <<blue>>5<</blue>>  <<dim>>// 15<</dim>>
      count++     <<dim>>// adds 1: now 16<</dim>>

  count += 5 does the same as count = count + 5. The signs -=, *= and /=
  work like +=.

  A <<bold>>loop<</bold>> runs the same lines again and again. This one adds up an array:

      <<amber>>const<</amber>> hours = [<<blue>>2<</blue>>, <<blue>>5<</blue>>, <<blue>>1<</blue>>]
      <<amber>>const<</amber>> n = hours.length      <<dim>>// 3<</dim>>
      <<amber>>let<</amber>> sum = <<blue>>0<</blue>>
      <<amber>>for<</amber>> (<<amber>>let<</amber>> i = <<blue>>0<</blue>>; i < n; i++) {
          sum += hours[i]
      }
      console.<<amber>>log<</amber>>(sum)       <<dim>>// 8<</dim>>

  The brackets after <<bold>>for<</bold>> hold three parts. A semicolon stands between
  two of them:

      <<amber>>let<</amber>> i = <<blue>>0<</blue>>         make a counter
      i < n             go on?
      i++               add 1 to it

  The first part runs once, at the start. The question is asked before
  each round. The last part runs after each round.

  The counter i is the index. Here is every round:

      round  i  hours[i]  sum after it
      1      0  2         2
      2      1  5         7
      3      2  1         8

  Then i is 3. The question 3 < 3 gives false, and the loop ends. Use <
  here, not <=: there is no element with index 3.

  A box like sum, which collects a result round by round, is called an
  <<bold>>accumulator<</bold>>. It can also remember the best value so far:

      <<amber>>const<</amber>> prices = [<<blue>>40<</blue>>, <<blue>>15<</blue>>, <<blue>>30<</blue>>]
      <<amber>>const<</amber>> end = prices.length
      <<amber>>let<</amber>> cheapest = prices[<<blue>>0<</blue>>]
      <<amber>>for<</amber>> (<<amber>>let<</amber>> i = <<blue>>1<</blue>>; i < end; i++) {
          <<amber>>if<</amber>> (prices[i] < cheapest) {
              cheapest = prices[i]
          }
      }
      console.<<amber>>log<</amber>>(cheapest)     <<dim>>// 15<</dim>>

  It starts with the first price. Each round asks: is this one lower? If
  so, it takes the place of the old one.

  When you do not need the index, this form is shorter. h is each
  element in turn:

      <<amber>>for<</amber>> (<<amber>>const<</amber>> h <<amber>>of<</amber>> hours) {
          console.<<amber>>log<</amber>>(h)
      }
      <<dim>>// 2<</dim>>
      <<dim>>// 5<</dim>>
      <<dim>>// 1<</dim>>

# SHORT FUNCTIONS: THE ARROW

  Small functions can be written in a shorter way, with an arrow:

      <<amber>>const<</amber>> cut = price => price - <<blue>>10<</blue>>
      <<teal>>cut<</teal>>(<<blue>>50<</blue>>)       <<dim>>// 40<</dim>>

      price       what goes in
      =>          read it as "gives"
      price - <<blue>>10<</blue>>  what comes out

  Read it aloud: "take price, give price - 10". You write no return here.
  It does the same as function cut(price) { return price - 10 }.

  With two parameters, or with none, round brackets are needed:

      <<amber>>const<</amber>> pay = (job, tip) => job + tip
      <<amber>>const<</amber>> greet = () => <<green>>'Hello'<</green>>
      pay(<<blue>>80<</blue>>, <<blue>>40<</blue>>)     <<dim>>// 120<</dim>>
      greet()         <<dim>>// 'Hello'<</dim>>

  An arrow function may have several lines. Then it needs { }, and
  return is back. (Steps on one line need a semicolon between them.)

      <<amber>>const<</amber>> rush_price = price => {
          <<amber>>const<</amber>> extra = price * <<blue>>0.5<</blue>>
          <<amber>>return<</amber>> price + extra
      }
      <<teal>>rush_price<</teal>>(<<blue>>10<</blue>>)      <<dim>>// 15<</dim>>

# ARRAY METHODS: MAP, FILTER, REDUCE

  An array can walk through its own elements for you. You hand it a
  small function, and it runs that function once for each element. A
  function that you hand over like this is called a <<bold>>callback<</bold>>.

  <<bold>>map<</bold>> makes a new array of the same length. Each element of it is the
  changed copy of an old one:

      <<amber>>const<</amber>> rates = [<<blue>>0.1<</blue>>, <<blue>>0.25<</blue>>]
      <<amber>>const<</amber>> pct = rates.<<purple>>map<</purple>>(r => r * <<blue>>100<</blue>>)
      console.<<amber>>log<</amber>>(pct)     <<dim>>// [10,25]<</dim>>

      round  r goes in  r * 100 comes out
      1      0.1        10
      2      0.25       25

  You choose the name r. It stands for one element at a time. map
  collects what comes out. The array rates stays as it was. (The app
  prints an array without spaces, and texts in it with double quotes.)

  <<bold>>filter<</bold>> keeps some elements and drops the rest. Its callback asks a
  question. An element stays when the answer is true:

      <<amber>>const<</amber>> kg = [<<blue>>800<</blue>>, <<blue>>1600<</blue>>, <<blue>>2100<</blue>>]
      <<amber>>const<</amber>> big = kg.<<purple>>filter<</purple>>(w => w > <<blue>>900<</blue>>)
      console.<<amber>>log<</amber>>(big)     <<dim>>// [1600,2100]<</dim>>

  <<bold>>reduce<</bold>> turns the whole array into one value. It needs two things: a
  callback, and after a comma the value to start with. A long
  instruction like this one may run over several lines:

      <<amber>>const<</amber>> sides = [<<blue>>2<</blue>>, <<blue>>3<</blue>>, <<blue>>4<</blue>>]
      <<amber>>const<</amber>> volume = sides.<<purple>>reduce<</purple>>(
          (acc, s) => acc * s,
          <<blue>>1<</blue>>
      )
      console.<<amber>>log<</amber>>(volume)     <<dim>>// 24<</dim>>

      round  acc  s  acc * s comes out
      1      1    2  2
      2      2    3  6
      3      6    4  24

  acc is short for accumulator, the result so far. What comes out of one
  round goes back in as acc. The 1 at the end is the first acc. For
  adding up you would start with 0. Always write the start value:
  without it, reduce stops with an error when the array is empty.

  <<bold>>The index comes along.<</bold>> map and filter also hand the index to your
  callback, as a second value. Take it if you need it:

      <<amber>>const<</amber>> queue = [<<green>>'Kim'<</green>>, <<green>>'Ana'<</green>>]
      <<amber>>const<</amber>> list = queue.<<purple>>map<</purple>>(
          (name, i) => <<green>>`${i}: ${name}`<</green>>
      )
      console.<<amber>>log<</amber>>(list)
      <<dim>>// ["0: Kim","1: Ana"]<</dim>>

  Two more names stand in some tasks. arr.forEach(...) also runs your
  function once for each element, but it gives you no new array.
  a.concat(b) joins two arrays into a new one. When a task says "not" in
  front of such a name, do the work without it.

# CHAINING

  map and filter give you an array. So you can write the next method
  right after the first one:

      <<amber>>const<</amber>> cars = [
          { plate: <<green>>'OS-1'<</green>>, days: <<blue>>9<</blue>> },
          { plate: <<green>>'KB-7'<</green>>, days: <<blue>>2<</blue>> },
      ]
      <<amber>>const<</amber>> late_plates = cars
          .<<purple>>filter<</purple>>(c => c.days > <<blue>>7<</blue>>)
          .<<purple>>map<</purple>>(c => c.plate)
      late_plates      <<dim>>// ['OS-1']<</dim>>

  Here c is one whole object, and c.plate reads one property of it.
  First the late cars stay. Then each of them becomes its plate.

# AN ARRAY OF A GIVEN LENGTH

  Sometimes there is no array yet, only a length. <<bold>>Array.from<</bold>> builds one:

      <<amber>>const<</amber>> tens = <<amber>>Array<</amber>>.<<purple>>from<</purple>>(
          { length: <<blue>>4<</blue>> },
          (_, i) => i * <<blue>>10<</blue>>
      )
      console.<<amber>>log<</amber>>(tens)  <<dim>>// [0,10,20,30]<</dim>>

      { length: <<blue>>4<</blue>> }  how many elements
      (_, i) => ...  gives each value

  The length can also come from a box. With a box named size you write
  { length: size }. The word before the colon is the key, and it is always
  length. After the colon stands the name of your box, whatever it is.

  The function runs once for each place, and what comes out is the value
  that stands there.

  As in map, it gets two values: the element and its index, i. There are
  no elements yet, so you need only i. By habit, _ is the name for a
  value that you do not use.

# TAKING VALUES OUT: DESTRUCTURING

  Often you want several values out of an array or object, each in a box
  of its own. One line can do that:

      <<amber>>const<</amber>> coords = [<<blue>>35<</blue>>, <<blue>>139<</blue>>]
      <<amber>>const<</amber>> [lat, lng] = coords
      console.<<amber>>log<</amber>>(lat, lng)  <<dim>>// 35 139<</dim>>

      <<amber>>const<</amber>> truck = {
          make: <<green>>'Isuzu'<</green>>,
          year: <<blue>>2004<</blue>>,
          doors: <<blue>>2<</blue>>
      }
      <<amber>>const<</amber>> { make, year } = truck
      console.<<amber>>log<</amber>>(make, year)
      <<dim>>// Isuzu 2004<</dim>>

  With square brackets the place counts: the first name gets the first
  element. You choose the names. With curly brackets the name counts: it
  must be a key of the object, and the order does not matter.

  This is called <<bold>>destructuring<</bold>>. It works for parameters too. EXAMPLE 3
  shows that: type <<bold>>examples<</bold>>, then <<bold>>next<</bold>> until you are there.

  One trap: never start a line with [ or (. Without a semicolon,
  JavaScript joins such a line to the one above it. With const or let in
  front, as here, nothing goes wrong.

# DEFAULT ARGUMENTS

  A parameter can have a value for the case that the call leaves it out:

      <<amber>>function<</amber>> <<teal>>sale<</teal>>(price, pct = <<blue>>10<</blue>>) {
          <<amber>>const<</amber>> off = price * pct / <<blue>>100<</blue>>
          <<amber>>return<</amber>> price - off
      }
      <<teal>>sale<</teal>>(<<blue>>200<</blue>>)      <<dim>>// 180   pct is 10<</dim>>
      <<teal>>sale<</teal>>(<<blue>>200<</blue>>, <<blue>>50<</blue>>)  <<dim>>// 100   pct is 50<</dim>>

  The = 10 stands inside the round brackets, right after the name. It is
  used when the argument is missing or undefined.

  <<bold>>null<</bold>> is not missing. It is a value of its own, for "nothing here", and
  a person puts it there on purpose. So null does not call up the
  default.

# SPREAD OPERATOR

  Three dots in front of an array lay its elements out one by one:

      <<amber>>const<</amber>> morning = [<<green>>'Ana'<</green>>, <<green>>'Ben'<</green>>]
      <<amber>>const<</amber>> crew = [...morning, <<green>>'Cleo'<</green>>]
      console.<<amber>>log<</amber>>(crew)
      <<dim>>// ["Ana","Ben","Cleo"]<</dim>>
      <<amber>>const<</amber>> nested = [morning, <<green>>'Cleo'<</green>>]
      console.<<amber>>log<</amber>>(nested)
      <<dim>>// [["Ana","Ben"],"Cleo"]<</dim>>

  With the dots, Ana and Ben are elements of the new row. Without them
  the whole array sits inside as one element. The dots also work in a
  call:

      <<amber>>Math<</amber>>.<<purple>>max<</purple>>(...[<<blue>>4<</blue>>, <<blue>>9<</blue>>, <<blue>>2<</blue>>])  <<dim>>// 9<</dim>>

  That is the same as Math.max(4, 9, 2). Math.max gives the largest of
  the numbers you hand it, and Math.min the smallest.

# CHANGING IN PLACE

  const keeps the box, not what an array or object holds. You can still
  change that. Programmers say: arrays and objects are <<bold>>mutable<</bold>>.

      <<amber>>const<</amber>> bays = [<<green>>'B1'<</green>>, <<green>>'B2'<</green>>]
      bays[<<blue>>0<</blue>>] = <<green>>'A1'<</green>>
      bays.<<purple>>push<</purple>>(<<green>>'B3'<</green>>)
      console.<<amber>>log<</amber>>(bays)
      <<dim>>// ["A1","B2","B3"]<</dim>>

  <<bold>>push<</bold>> adds an element at the end. So it changes the array itself.
  <<bold>>sort<</bold>>, which puts texts in order, and <<bold>>reverse<</bold>>, which turns the array
  around, do that too. map and filter leave it alone and give you a new one.

# NAMES FROM MACHINE LEARNING

  Some questions use names from machine learning. You need no maths for
  them, only arrays. A <<bold>>model<</bold>> is a program that has learned from examples.

  A <<bold>>class<</bold>> is one of the groups that a model can choose from, such as cat
  or dog. The model gives each class a <<bold>>score<</bold>>, a number that says how
  well it fits.

  <<bold>>One-hot encoding<</bold>> writes one class as a row of zeros with a single 1.
  The 1 stands at the index of that class. For index 1 of 3: [0, 1, 0].

  <<bold>>Argmax<</bold>> is the index of the largest value, so not the value itself. For
  [2, 9, 4] it is 1, because the 9 has index 1.

  <<dim>>Next tier: functions that remember, values that arrive later, and the
  first formulas from machine learning.<</dim>>

---

# EXAMPLE 1

  filter, then map, on a list of jobs.

      <<amber>>const<</amber>> jobs = [
          { id: <<blue>>1<</blue>>, hours: <<blue>>2.5<</blue>>, done: <<amber>>true<</amber>> },
          { id: <<blue>>2<</blue>>, hours: <<blue>>6<</blue>>, done: <<amber>>false<</amber>> },
          { id: <<blue>>3<</blue>>, hours: <<blue>>1<</blue>>, done: <<amber>>true<</amber>> },
      ]
      <<amber>>const<</amber>> done_labels = jobs
          .<<purple>>filter<</purple>>(j => j.done)
          .<<purple>>map<</purple>>(j => <<green>>`#${j.id} (${j.hours}h)`<</green>>)
      console.<<amber>>log<</amber>>(done_labels)     <<dim>>// ["#1 (2.5h)","#3 (1h)"]<</dim>>

  <<dim>>j.done is true or false already, so it can be the whole question.<</dim>>

# EXAMPLE 2

  A function with a loop and a question. It counts the jobs that are
  longer than a limit.

      <<amber>>function<</amber>> <<teal>>count_long<</teal>>(all_hours, limit) {
          <<amber>>let<</amber>> count = <<blue>>0<</blue>>
          <<amber>>for<</amber>> (<<amber>>let<</amber>> i = <<blue>>0<</blue>>; i < all_hours.length; i++) {
              <<amber>>if<</amber>> (all_hours[i] > limit) count++
          }
          <<amber>>return<</amber>> count
      }
      console.<<amber>>log<</amber>>(<<teal>>count_long<</teal>>([<<blue>>1<</blue>>, <<blue>>4<</blue>>, <<blue>>6<</blue>>, <<blue>>2<</blue>>], <<blue>>3<</blue>>))      <<dim>>// 2<</dim>>

  <<dim>>count starts at 0. It goes up only in the rounds where the answer is
  true. return stands after the loop, so it waits for the last round.<</dim>>

# EXAMPLE 3

  Destructuring in a parameter. The function gets one object and takes
  out the two properties it needs. phone has a default.

      <<amber>>function<</amber>> <<teal>>format_customer<</teal>>({ name, phone = <<green>>'N/A'<</green>> }) {
          <<amber>>return<</amber>> <<green>>`${name}, phone ${phone}`<</green>>
      }
      console.<<amber>>log<</amber>>(<<teal>>format_customer<</teal>>({ name: <<green>>'Kara'<</green>> }))     <<dim>>// Kara, phone N/A<</dim>>

  <<dim>>The object has no phone, so the default steps in.<</dim>>

# EXAMPLE 4

  One-hot encoding by name. The class that matches gets the 1.

      <<amber>>const<</amber>> classes = [<<green>>'cat'<</green>>, <<green>>'dog'<</green>>, <<green>>'bird'<</green>>]
      <<amber>>const<</amber>> encode = label => classes.<<purple>>map<</purple>>(c => c === label ? <<blue>>1<</blue>> : <<blue>>0<</blue>>)
      <<teal>>encode<</teal>>(<<green>>'dog'<</green>>)       <<dim>>// [0, 1, 0]<</dim>>

  <<dim>><</dim>><<qid:js_am_05>><<dim>> asks for another version: you get an index and a length, and
  there is no array yet to walk through.<</dim>>
