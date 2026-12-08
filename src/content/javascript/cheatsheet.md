# JAVASCRIPT CHEATSHEET

  <<dim>>A working reference for the whole language. Skim it once, come back when stuck.<</dim>>

# VARIABLES AND TYPES

  Three declaration keywords. <<amber>>const<</amber>> for values that won't be
  reassigned, <<amber>>let<</amber>> for ones that will, <<amber>>var<</amber>> for legacy code
  you're maintaining.

      <<amber>>const<</amber>> garage = <<green>>'Terminal Auto'<</green>>
      <<amber>>let<</amber>> count = <<blue>>42<</blue>>
      <<amber>>const<</amber>> active = <<amber>>true<</amber>>

  <<red>>Booleans are lowercase<</red>>: <<amber>>true<</amber>> / <<amber>>false<</amber>>, not True/False.
  <<amber>>null<</amber>> is "no value"; <<amber>>undefined<</amber>> is "not yet set." They're
  different types and the distinction matters.

# COLLECTIONS

  Arrays are ordered, mutable, zero-indexed. Objects are key-value maps.

      <<amber>>const<</amber>> cars = [<<green>>'Skyline'<</green>>, <<green>>'Supra'<</green>>]
      <<amber>>const<</amber>> car = { make: <<green>>'Nissan'<</green>>, year: <<blue>>1996<</blue>> }

  <<bold>>arr[i]<</bold>> indexes. <<bold>>arr.length<</bold>> is the count — a property,
  <<red>>no parentheses<</red>>. <<bold>>obj.key<</bold>> reads dot notation. <<bold>>obj[k]<</bold>>
  reads via a computed key. <<dim>>See <<qid:js_intro_07>>.<</dim>>

# CONTROL FLOW

  <<amber>>if<</amber>> / <<amber>>else if<</amber>> / <<amber>>else<</amber>>. <<amber>>for<</amber>> / <<amber>>while<</amber>>
  / <<amber>>for...of<</amber>>. Curly braces group a multi-statement body.
  <<amber>>===<</amber>> is strict equality (no type coercion); use it.
  <<amber>>==<</amber>> coerces and produces surprises.

  Semicolons end statements, but automatic semicolon insertion (ASI)
  fills in most of them, which is why the code here leaves them out.
  <<red>>The catch<</red>>: a line that starts with <<bold>>(<</bold>>, <<bold>>[<</bold>> or a
  backtick continues the previous line. Either write semicolons, or
  start such a line with one.

      <<amber>>for<</amber>> (<<amber>>const<</amber>> item <<amber>>of<</amber>> cars) {
          console.log(item)
      }

# FUNCTIONS

  Two declaration styles. <<amber>>function<</amber>> for hoisted top-level definitions.
  Arrow functions for callbacks and anywhere lexical <<bold>>this<</bold>> matters.

      <<amber>>function<</amber>> <<teal>>price_with_fee<</teal>>(amount, fee=<<blue>>5<</blue>>) {
          <<amber>>return<</amber>> amount + fee
      }
      <<amber>>const<</amber>> triple = x => x * <<blue>>3<</blue>>

  Default parameters go after <<amber>>=<</amber>> in the signature and apply when
  the argument is missing or undefined. Arrow functions inherit
  <<bold>>this<</bold>> from their enclosing scope; regular functions don't.

# ARRAY METHODS

  <<bold>>.map<</bold>>, <<bold>>.filter<</bold>>, <<bold>>.reduce<</bold>> are the workhorses. They
  return new arrays (or values) without mutating the original. Chain them.

      <<amber>>const<</amber>> open_ids = orders
          .<<purple>>filter<</purple>>(o => o.status === <<green>>'Open'<</green>>)
          .<<purple>>map<</purple>>(o => o.id)

  <<dim>>Filter narrows; map transforms. See <<qid:js_am_09>>.<</dim>>

  <<red>>.sort, .reverse and .splice mutate in place.<</red>> Their copying
  versions <<dim>>(2023+ browsers)<</dim>> leave the original alone:

      <<amber>>const<</amber>> ranked = scores.<<purple>>toSorted<</purple>>((a, b) => b - a)
      <<amber>>const<</amber>> fixed  = scores.<<purple>>with<</purple>>(<<blue>>0<</blue>>, <<blue>>99<</blue>>)    <<dim>>copy with index 0 replaced<</dim>>
      scores.<<purple>>at<</purple>>(-<<blue>>1<</blue>>)                     <<dim>>last element<</dim>>

  Without a compare function, sort compares as strings: [10, 9, 1].sort()
  gives [1, 10, 9].

# DESTRUCTURING

  Pull values out of arrays and objects with one statement.

      <<amber>>const<</amber>> [first, second] = [<<blue>>3<</blue>>, <<blue>>4<</blue>>]          <<dim>>array form<</dim>>
      <<amber>>const<</amber>> { make, year } = car              <<dim>>object form<</dim>>

  Rename with <<bold>>{ make: brand }<</bold>>. Set defaults with
  <<bold>>{ year = 2000 }<</bold>>. Combines with function parameters.

# TEMPLATE LITERALS

  Backticks (not quotes) for interpolation. Multi-line strings work.

      <<green>>`Welcome to ${shop_name}, you have ${count} jobs open.`<</green>>

# CLASSES

  <<amber>>class<</amber>> declares a type. <<bold>>constructor<</bold>> runs at construction.
  <<bold>>this<</bold>> is the instance. <<amber>>extends<</amber>> for inheritance; <<amber>>super<</amber>>
  calls the parent.

      <<amber>>class<</amber>> <<teal>>Invoice<</teal>> {
          <<teal>>constructor<</teal>>(number, total, paid) {
              this.number = number
              this.total = total
              this.paid = paid
          }
          <<teal>>balance<</teal>>() { <<amber>>return<</amber>> this.total - this.paid }
      }

  <<purple>>get<</purple>> and <<purple>>set<</purple>> declare property accessors that look like
  attributes from the outside. Useful for derived properties.

# ASYNC

  <<amber>>Promise<</amber>> represents a future value. <<amber>>async<</amber>> declares a
  function that returns a Promise. <<amber>>await<</amber>> unwraps one inside an
  async function. The work starts when each Promise is created;
  <<amber>>Promise.all<</amber>> waits for all of them together and rejects as soon
  as any one rejects (<<amber>>Promise.allSettled<</amber>> waits for every outcome).

      <<amber>>const<</amber>> [x, y] = <<amber>>await<</amber>> Promise.<<purple>>all<</purple>>([fetch_a(), fetch_b()])

  Wrap <<amber>>await<</amber>> in <<amber>>try<</amber>>/<<amber>>catch<</amber>> for rejection handling.
  A rejected Promise throws at the <<amber>>await<</amber>>, inside the async
  function, so the surrounding catch sees it; code before the await has
  already run.

# JSON

  <<amber>>JSON.parse<</amber>>(str) converts a JSON string to a value.
  <<amber>>JSON.stringify<</amber>>(v) converts back, compact unless you pass an
  indent: <<bold>>JSON.stringify(v, null, 2)<</bold>>. The two roundtrip cleanly for
  strings, finite numbers, booleans, null, arrays and plain objects.
  Everything else changes on the way out:

      JSON.<<purple>>stringify<</purple>>({ a: undefined, b: NaN })     <<dim>>'{"b":null}'<</dim>>
      JSON.<<purple>>stringify<</purple>>([undefined, Infinity])     <<dim>>'[null,null]'<</dim>>

  Object properties holding undefined or a function are dropped; in
  arrays they become null. NaN and ±Infinity become null. Dates become
  ISO strings and stay strings when parsed back. BigInt throws.

# GENERATORS AND ITERATION

  <<amber>>function*<</amber>> declares a generator. <<amber>>yield<</amber>> produces a value
  and pauses. Lazy by default — only computes what's consumed.

      <<amber>>function*<</amber>> <<teal>>countdown<</teal>>(n) {
          <<amber>>while<</amber>> (n > <<blue>>0<</blue>>) <<amber>>yield<</amber>> n--
      }

  <<bold>>[...gen()]<</bold>> or <<bold>>Array.from(gen())<</bold>> materializes the sequence.
  Iterator helpers <<dim>>(2025+ browsers)<</dim>> chain lazily without building
  arrays: <<bold>>gen().filter(f).map(g).take(5).toArray()<</bold>>.

# MODERN PATTERNS

  Spread <<bold>>...arr<</bold>> unpacks arrays; rest <<bold>>...args<</bold>> gathers them.
  <<amber>>Map<</amber>> and <<amber>>Set<</amber>> are real collections beyond plain objects.
  <<amber>>Object.entries<</amber>> / <<amber>>Object.values<</amber>> iterate object data.
  <<amber>>Optional chaining<</amber>> <<bold>>obj?.x?.y<</bold>> safely reads through nulls.

      <<amber>>const<</amber>> city  = order?.customer?.address?.city      <<dim>>undefined, not a TypeError<</dim>>
      <<amber>>const<</amber>> limit = settings.limit ?? <<blue>>10<</blue>>              <<dim>>keeps 0; || would not<</dim>>
      <<amber>>const<</amber>> copy  = <<purple>>structuredClone<</purple>>(nested)            <<dim>>deep copy, Maps and Dates too<</dim>>
      <<amber>>const<</amber>> by_make = <<amber>>Object<</amber>>.<<purple>>groupBy<</purple>>(cars, c => c.make)  <<dim>>{ Nissan: [...], Toyota: [...] }<</dim>>

  <<bold>>??<</bold>> replaces only null and undefined; <<bold>>||<</bold>> also replaces 0, ''
  and false. <<bold>>structuredClone<</bold>> copies data, not functions or class
  prototypes.

# NEWER BUILT-INS

  These are standard now but missing from older browsers, so check
  support before relying on them in production. The trainer's grader
  runs in your own browser.

      <<amber>>const<</amber>> { promise, resolve, reject } = Promise.<<purple>>withResolvers<</purple>>()   <<dim>>2024+<</dim>>
      <<amber>>new<</amber>> Set([<<blue>>1<</blue>>, <<blue>>2<</blue>>]).<<purple>>union<</purple>>(<<amber>>new<</amber>> Set([<<blue>>2<</blue>>, <<blue>>3<</blue>>]))                     <<dim>>2024+, also intersection / difference<</dim>>
      Promise.<<purple>>try<</purple>>(() => parse(text))                             <<dim>>2025+, sync throws become rejections<</dim>>

  <<bold>>Object.groupBy<</bold>> needs a 2024+ browser, <<bold>>toSorted<</bold>> /
  <<bold>>with<</bold>> 2023+, iterator helpers 2025+. <<bold>>?.<</bold>>, <<bold>>??<</bold>>,
  <<bold>>.at()<</bold>> and <<bold>>structuredClone<</bold>> are safe in anything from
  2022 on.

# TAG REFERENCE

  <<amber>>amber<</amber>> keywords. <<teal>>teal<</teal>> callables/types. <<green>>green<</green>>
  strings. <<blue>>blue<</blue>> numerics. <<purple>>purple<</purple>> methods/decorators.
  <<red>>red<</red>> warnings. <<dim>>dim<</dim>> asides. <<bold>>bold<</bold>> emphasis.
