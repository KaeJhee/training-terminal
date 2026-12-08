# JAVASCRIPT · TIER 3 CONCEPTS (INTERMEDIATE)

  <<dim>>Closures, asynchronous code, and the first explicit-ML primitives.
  Each idea is small individually; together they're how real JS gets
  written.<</dim>>

# ARROW FUNCTIONS AND CLOSURES

  Arrow functions are JS's anonymous-function syntax, optimized for use
  as callbacks. The classic non-trivial use is closing over an enclosing
  scope's variable.

      <<amber>>function<</amber>> <<teal>>make_ticketer<</teal>>(prefix) {
          <<amber>>let<</amber>> last = <<blue>>100<</blue>>
          <<amber>>return<</amber>> () => <<green>>`${prefix}-${last += 10}`<</green>>
      }

      <<amber>>const<</amber>> next_ticket = <<teal>>make_ticketer<</teal>>(<<green>>'JOB'<</green>>)
      next_ticket()    <<dim>>'JOB-110'<</dim>>
      next_ticket()    <<dim>>'JOB-120'<</dim>>

  Each call to make_ticketer creates a fresh last (and prefix) in a fresh
  scope. The returned arrow function keeps a private reference to them.
  This is how state lives inside functional-looking code.

  <<dim>>Closures are the prerequisite for understanding why generators work
  (Master tier), why React's useState returns what it does, and why
  decorators wrap state — they're the most leveraged single concept in
  modern JS. See <</dim>><<qid:js_int_02>><<dim>>.<</dim>>

# ASYNC/AWAIT

  A <<amber>>Promise<</amber>> represents a future value. <<amber>>async<</amber>> declares
  a function that returns a Promise. <<amber>>await<</amber>> unwraps one inside an
  async function — the function pauses, the resolved value is returned.

      <<amber>>const<</amber>> job = <<amber>>await<</amber>> load_job(<<blue>>42<</blue>>)

  A Promise starts its work when it is created, not when you await it.
  <<bold>>Promise.all([p1, p2, p3])<</bold>> waits for all of them at once and
  resolves to an array of their values in the same order. Start every
  independent call first, then wait on the group:

      <<amber>>const<</amber>> [a, b, c] = <<amber>>await<</amber>> Promise.<<purple>>all<</purple>>([fa(), fb(), fc()])

  Awaiting independent calls one-by-one makes the total time the sum of
  each wait instead of the longest one. Promise.all rejects as soon as any
  input rejects; <<bold>>Promise.allSettled<</bold>> waits for every outcome
  instead.

# ERROR HANDLING

  <<amber>>try<</amber>> / <<amber>>catch<</amber>> catches synchronous throws AND awaited
  Promise rejections: a rejected Promise throws at the <<amber>>await<</amber>>,
  inside the async function, so the surrounding catch sees it. This is
  the single biggest reason async code goes wrong: a Promise that rejects
  with nobody awaiting it surfaces as an unhandled-rejection warning, not
  a normal stack trace.

      <<amber>>try<</amber>> {
          <<amber>>const<</amber>> data = <<amber>>await<</amber>> fetch_user(id)
      } <<amber>>catch<</amber>> (e) {
          console.error(<<green>>'failed:'<</green>>, e.message)
      }

  Inside async/await, treat every external call as if it could reject.
  <<dim>>See <<qid:js_int_09>>.<</dim>>

# JSON

  <<amber>>JSON.parse<</amber>>(str) converts a JSON string to a value.
  <<amber>>JSON.stringify<</amber>>(v) converts back. The two roundtrip cleanly for
  plain data — strings, numbers, booleans, null, arrays, objects.

      <<amber>>const<</amber>> settings = JSON.<<purple>>parse<</purple>>(<<green>>'{"theme":"dark","retries":2}'<</green>>)
      settings.retries = <<blue>>5<</blue>>
      JSON.<<purple>>stringify<</purple>>(settings)          <<dim>>'{"theme":"dark","retries":5}'<</dim>>
      JSON.<<purple>>stringify<</purple>>(settings, <<amber>>null<</amber>>, <<blue>>2<</blue>>)   <<dim>>same data, indented over lines<</dim>>

  Without the third argument the output is compact, with no spaces. Not
  everything survives the trip: NaN and Infinity become null, undefined
  and functions are dropped from objects (and become null inside arrays).
  <<dim>>Parsing fails on malformed input by throwing — wrap in try/catch
  if input might be invalid. See <<qid:js_int_03>>.<</dim>>

# OBJECT ITERATION

  <<amber>>Object.values<</amber>>(obj) gives you the array of values.
  <<amber>>Object.keys<</amber>>(obj) gives the keys. <<amber>>Object.entries<</amber>>(obj)
  gives [key, value] pairs.

      <<amber>>const<</amber>> total = <<amber>>Object<</amber>>.values(status_counts).<<purple>>reduce<</purple>>((a,b)=>a+b, <<blue>>0<</blue>>)

  The reverse direction, an array into an object of groups, is
  <<amber>>Object.groupBy<</amber>> <<dim>>(2024+ browsers; older ones need a reduce)<</dim>>:

      <<amber>>const<</amber>> by_status = <<amber>>Object<</amber>>.<<purple>>groupBy<</purple>>(jobs, j => j.status)
      <<dim>>{ open: [job1, job3], done: [job2] }<</dim>>

# EXPLICIT-ML PRIMITIVES

  This tier introduces the first ML algorithms you'll implement directly:

  <<bold>>Softmax<</bold>> turns a vector of arbitrary scores into a probability
  distribution. Each output is exp(x_i) / sum_of_all_exp_values. Outputs
  are positive and sum to 1.

  <<bold>>Cosine similarity<</bold>> measures the angle between two vectors,
  ignoring their magnitudes. dot(a,b) / (|a| · |b|). Identical direction
  gives 1, orthogonal gives 0.

  <<bold>>Dot product<</bold>> is the sum of element-wise products. Building block
  for cosine similarity, matrix multiply, and any vector-vector
  computation in ML.

  <<bold>>Euclidean distance<</bold>> is sqrt(sum of squared differences). The
  geometric distance between two vectors.

  <<dim>>All four are array iterations with one or two accumulators. The
  algebraic content is light; the JS idioms are the actual lesson.<</dim>>

  NEXT TIER: classes, inheritance, getters and setters, fetch idioms,
  promise chaining, and ML primitives heavier in flavor — vector
  arithmetic, mean pooling, cross-entropy loss, a tiny feedforward pass.

---

# EXAMPLE 1

  A closure that maintains private state. The inner function "remembers"
  the variable from its enclosing scope across calls.

      <<amber>>function<</amber>> <<teal>>make_logger<</teal>>(prefix) {
          <<amber>>let<</amber>> count = <<blue>>0<</blue>>
          <<amber>>return<</amber>> (msg) => {
              count += <<blue>>1<</blue>>
              console.log(<<green>>`[${prefix} ${count}] ${msg}`<</green>>)
          }
      }

      <<amber>>const<</amber>> log = <<teal>>make_logger<</teal>>(<<green>>'INFO'<</green>>)
      log(<<green>>'started'<</green>>)     <<dim>>[INFO 1] started<</dim>>
      log(<<green>>'connected'<</green>>)   <<dim>>[INFO 2] connected<</dim>>

  <<dim>>The count and prefix variables only live inside log. Two separate
  calls to make_logger produce two independent counters with independent
  prefixes. This is how event handlers, retry wrappers, and rate limiters
  are built in real code.<</dim>>

# EXAMPLE 2

  Async work with try/catch and Promise.all. The pattern: do as much in
  parallel as possible, catch errors at the boundary.

      <<amber>>async<</amber>> <<amber>>function<</amber>> <<teal>>load_dashboard<</teal>>(customer_id) {
          <<amber>>try<</amber>> {
              <<amber>>const<</amber>> [customer, vehicles, orders] = <<amber>>await<</amber>> Promise.<<purple>>all<</purple>>([
                  fetch_customer(customer_id),
                  fetch_vehicles(customer_id),
                  fetch_orders(customer_id),
              ])
              <<amber>>return<</amber>> { customer, vehicles, orders }
          } <<amber>>catch<</amber>> (e) {
              console.error(<<green>>'dashboard load failed:'<</green>>, e.message)
              <<amber>>return<</amber>> <<amber>>null<</amber>>
          }
      }

  <<dim>>Three independent fetches run in parallel — total latency is the
  slowest one, not the sum. Any rejection lands in the catch, which
  returns null so the caller has a single shape to handle. This is the
  template for nearly every "load page data" function in a SPA.<</dim>>

# EXAMPLE 3

  The softmax formula for a single class: the probability the model gives
  class i is exp(xs[i]) divided by the sum of every exp.

      <<amber>>function<</amber>> <<teal>>class_prob<</teal>>(xs, i) {
          <<amber>>let<</amber>> sum = <<blue>>0<</blue>>
          <<amber>>for<</amber>> (<<amber>>const<</amber>> x <<amber>>of<</amber>> xs) sum += <<amber>>Math<</amber>>.exp(x)
          <<amber>>return<</amber>> <<amber>>Math<</amber>>.exp(xs[i]) / sum
      }

      <<teal>>class_prob<</teal>>([<<blue>>1<</blue>>, <<blue>>2<</blue>>, <<blue>>3<</blue>>], <<blue>>2<</blue>>)    <<dim>>0.665<</dim>>

  <<dim>>Softmax (<</dim>><<qid:js_int_01>><<dim>>) is this for every index at once:
  compute the sum one time, then map. At Experienced tier you'll write the
  numerically-stable version that subtracts max(xs) before exponentiating —
  same answer mathematically, but it doesn't overflow. The naive form
  gives NaN once inputs pass about 709, where Math.exp returns Infinity.
  See <</dim>><<qid:js_exp_08>><<dim>>.<</dim>>
