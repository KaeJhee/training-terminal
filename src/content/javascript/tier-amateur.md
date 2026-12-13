# JAVASCRIPT · TIER 2 CONCEPTS (AMATEUR)

  <<dim>>Array methods, destructuring, and the first taste of ML framing.
  The shift this tier: from "loop and append" to "describe the result."<</dim>>

  At this tier the JS code starts to look like real-world JS. You stop
  writing for-loops with manual counters and start chaining array methods
  that read like English: filter these, then map those.

# ARRAY METHODS: MAP, FILTER, REDUCE

  Three methods cover most data transformations. They don't mutate the
  original array; they return a new value.

      <<amber>>const<</amber>> as_pct  = rates.<<purple>>map<</purple>>(r => r * <<blue>>100<</blue>>)
      <<amber>>const<</amber>> heavy   = weights.<<purple>>filter<</purple>>(w => w > <<blue>>1500<</blue>>)
      <<amber>>const<</amber>> longest = lengths.<<purple>>reduce<</purple>>((best, n) => <<amber>>Math<</amber>>.max(best, n), <<blue>>0<</blue>>)

  <<bold>>.map<</bold>> transforms each element. <<bold>>.filter<</bold>> keeps elements
  where the predicate returns true. <<bold>>.reduce<</bold>> folds the array down
  to a single value using a binary function and an initial accumulator.

  <<dim>>Always pass reduce's initial accumulator (the second argument).
  Without it the first element becomes the seed, and on an empty array
  reduce throws a TypeError ("Reduce of empty array with no initial
  value") instead of returning a value.<</dim>>

# CHAINING

  Array methods return arrays, so you can chain them. Filter narrows;
  map transforms. Together they replace most for-loops with branching
  logic.

      <<amber>>const<</amber>> late_plates = cars
          .<<purple>>filter<</purple>>(c => c.days_in_shop > <<blue>>7<</blue>>)
          .<<purple>>map<</purple>>(c => c.plate)

  <<dim>>Equivalent for-loop is six lines. The chained version is one
  expression and reads top-down. See <<qid:js_am_09>>.<</dim>>

# DESTRUCTURING

  Pull values out of arrays and objects with one statement.

      <<amber>>const<</amber>> [lat, lng] = coords              <<dim>>array form<</dim>>
      <<amber>>const<</amber>> { make, year } = car             <<dim>>object form<</dim>>
      <<amber>>const<</amber>> [first, ...rest] = queue         <<dim>>rest gathers the remainder<</dim>>

  Array destructuring matches by position; object destructuring matches by
  key name. Rename with <<bold>>{ make: brand }<</bold>>. Set defaults with
  <<bold>>{ year = 2000 }<</bold>>. This pattern shows up in function parameters
  constantly.

# DEFAULT ARGUMENTS

  Function parameters can have default values. Used when the caller
  omits the argument.

      <<amber>>function<</amber>> <<teal>>apply_discount<</teal>>(price, pct=<<blue>>0.10<</blue>>) {
          <<amber>>return<</amber>> price * (<<blue>>1<</blue>> - pct)
      }

  Defaults are evaluated each call, not once at definition time — different
  from Python's gotcha. Mutable defaults are safe in JS. A default applies
  when the argument is missing or <<amber>>undefined<</amber>>, not when it's
  <<amber>>null<</amber>>.

  <<dim>>For a fallback on a value rather than a parameter, use
  <</dim>><<bold>>??<</bold>><<dim>>: <</dim>><<bold>>rate ?? 0.08<</bold>><<dim>> keeps 0 and '' and only replaces
  null/undefined, where <</dim>><<bold>>rate || 0.08<</bold>><<dim>> would also replace 0.<</dim>>

# SPREAD OPERATOR

  <<bold>>...arr<</bold>> unpacks an array's elements into a context. Combine arrays:
  <<bold>>[...a, ...b]<</bold>>. Pass elements as separate arguments:
  <<bold>>Math.max(...nums)<</bold>>.

      <<amber>>const<</amber>> all = [...primary, ...backup]

# COPYING INSTEAD OF MUTATING

  map, filter and reduce leave the original alone, but <<bold>>.sort<</bold>>,
  <<bold>>.reverse<</bold>> and <<bold>>.splice<</bold>> change it in place. Each has a
  copying twin <<dim>>(2023+ browsers)<</dim>> that returns a new array instead,
  and <<bold>>.with(i, v)<</bold>> is the copying form of <<bold>>arr[i] = v<</bold>>:

      <<amber>>const<</amber>> bays = [<<green>>'B1'<</green>>, <<green>>'B2'<</green>>, <<green>>'B3'<</green>>]
      <<amber>>const<</amber>> last_first = bays.<<purple>>toReversed<</purple>>()          <<dim>>['B3', 'B2', 'B1']<</dim>>
      <<amber>>const<</amber>> swapped = bays.<<purple>>toSpliced<</purple>>(<<blue>>1<</blue>>, <<blue>>1<</blue>>, <<green>>'B9'<</green>>)    <<dim>>['B1', 'B9', 'B3']<</dim>>
      <<amber>>const<</amber>> renamed = bays.<<purple>>with<</purple>>(<<blue>>0<</blue>>, <<green>>'A1'<</green>>)            <<dim>>['A1', 'B2', 'B3']<</dim>>
      console.log(bays)                             <<dim>>["B1","B2","B3"], untouched<</dim>>

  <<bold>>toSpliced(start, count, ...items)<</bold>> takes the same arguments as
  splice, but returns the new array rather than the removed items. Why it
  matters: an array passed into a function is shared with the caller, so
  sorting it in place changes the caller's data too.

# SEARCHING FROM THE END

  <<bold>>.find<</bold>> and <<bold>>.findIndex<</bold>> return the first match.
  <<bold>>.findLast<</bold>> and <<bold>>.findLastIndex<</bold>> scan from the end and
  return the last one, which is usually the most recent entry in a log.

      <<amber>>const<</amber>> readings = [<<blue>>12<</blue>>, <<blue>>48<</blue>>, <<blue>>7<</blue>>, <<blue>>51<</blue>>, <<blue>>9<</blue>>]
      readings.<<purple>>findLast<</purple>>(r => r > <<blue>>40<</blue>>)         <<dim>>51<</dim>>
      readings.<<purple>>findLastIndex<</purple>>(r => r > <<blue>>40<</blue>>)    <<dim>>3<</dim>>
      readings.<<purple>>findLastIndex<</purple>>(r => r > <<blue>>99<</blue>>)    <<dim>>-1 (no match)<</dim>>

  No match gives <<amber>>undefined<</amber>> from findLast and -1 from
  findLastIndex, the same as their forward versions. Reversing a copy and
  calling find also works, but copies the whole array to read one item.

# LIGHT ML FRAMING

  At this tier you'll meet your first ML primitives, framed as JS tasks.
  <<bold>>One-hot encoding<</bold>> turns a class index into a vector with 1 at
  that index and 0 elsewhere — used to feed categorical data into models.
  <<bold>>Argmax<</bold>> returns the index of the largest value — used to pick
  the predicted class from a vector of model scores.

  <<dim>>No ML knowledge required to solve them. Both are pure array
  manipulation; the ML names are just the labels the field uses for these
  shapes.<</dim>>

  NEXT TIER: arrow functions in earnest, closures, async/await, JSON, and
  the first explicit-ML primitives — softmax and cosine similarity. Arrays
  give way to working with promises and shared state.

---

# EXAMPLE 1

  Chain filter and map. The shape is <<bold>>narrow then transform<</bold>>.

      <<amber>>const<</amber>> jobs = [
          { id: <<blue>>1<</blue>>, hours: <<blue>>2.5<</blue>>, done: <<amber>>true<</amber>> },
          { id: <<blue>>2<</blue>>, hours: <<blue>>6<</blue>>,   done: <<amber>>false<</amber>> },
          { id: <<blue>>3<</blue>>, hours: <<blue>>1<</blue>>,   done: <<amber>>true<</amber>> },
      ]
      <<amber>>const<</amber>> done_labels = jobs
          .<<purple>>filter<</purple>>(j => j.done)
          .<<purple>>map<</purple>>(j => <<green>>`#${j.id} (${j.hours}h)`<</green>>)
      console.log(done_labels)    <<dim>>["#1 (2.5h)","#3 (1h)"]<</dim>>

  <<dim>>Three lines replace a six-line for-loop. The intent is in the verbs:
  "filter to done, then map to a label." When you find yourself writing a
  for-loop with an if inside, reach for filter+map first.<</dim>>

# EXAMPLE 2

  Object destructuring in a function parameter. The function reads its
  inputs straight from a config object.

      <<amber>>function<</amber>> <<teal>>format_customer<</teal>>({ name, phone = <<green>>'N/A'<</green>> }) {
          <<amber>>return<</amber>> <<green>>`${name} — ${phone}`<</green>>
      }
      console.log(<<teal>>format_customer<</teal>>({ name: <<green>>'Kara'<</green>> }))
      <<dim>>'Kara — N/A'<</dim>>

  <<dim>>Three things in one signature: pull name and phone out of the arg,
  default phone to 'N/A' if missing, then build the output with a template
  literal. This is what a real-world API endpoint handler looks like.<</dim>>

# EXAMPLE 3

  Rank a copy and keep the original order. Lap times arrive in the order
  the laps were driven; a leaderboard wants them fastest first.

      <<amber>>const<</amber>> laps = [<<blue>>61.2<</blue>>, <<blue>>59.8<</blue>>, <<blue>>60.4<</blue>>]
      <<amber>>const<</amber>> board = laps.<<purple>>toSorted<</purple>>((a, b) => a - b)
      console.log(board)    <<dim>>[59.8,60.4,61.2]<</dim>>
      console.log(laps)     <<dim>>[61.2,59.8,60.4], lap order kept<</dim>>

      <<amber>>const<</amber>> oops = laps.<<purple>>sort<</purple>>((a, b) => a - b)
      console.log(oops === laps)    <<dim>>true: sort returned the same array<</dim>>
      console.log(laps)             <<dim>>[59.8,60.4,61.2], lap order lost<</dim>>

  <<dim>>sort returns the array it was called on, so assigning its result to a
  new name does not make a copy. The compare function matters for both
  methods: without it numbers are compared as strings.<</dim>>

# EXAMPLE 4

  One-hot encoding by label, previewing the next tier's softmax problem.
  Given the list of class names, mark the matching one with 1:

      <<amber>>const<</amber>> classes = [<<green>>'cat'<</green>>, <<green>>'dog'<</green>>, <<green>>'bird'<</green>>]
      <<amber>>const<</amber>> encode = (label) => classes.<<purple>>map<</purple>>(c => c === label ? <<blue>>1<</blue>> : <<blue>>0<</blue>>)
      <<teal>>encode<</teal>>(<<green>>'dog'<</green>>)    <<dim>>[0, 1, 0]<</dim>>

  <<dim>><<qid:js_am_05>> asks for the index-based version, where there is no array
  to map over yet: you build one of the right length first. At
  Intermediate tier you'll write softmax, which goes the OTHER
  direction: it takes a vector of scores and returns a vector of
  probabilities. one_hot is the "answer key" shape; softmax is the "model
  output" shape. Both are arrays of length N where N is the number of
  classes. See <</dim>><<qid:js_int_01>><<dim>>.<</dim>>
