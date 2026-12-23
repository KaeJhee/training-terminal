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
      scores.<<purple>>toReversed<</purple>>()                  <<dim>>reversed copy<</dim>>
      scores.<<purple>>toSpliced<</purple>>(<<blue>>1<</blue>>, <<blue>>2<</blue>>)               <<dim>>copy without items 1 and 2<</dim>>

  From the end <<dim>>(2022+ browsers)<</dim>>, and nothing is copied or changed:

      scores.<<purple>>at<</purple>>(-<<blue>>1<</blue>>)                        <<dim>>last element<</dim>>
      scores.<<purple>>findLast<</purple>>(s => s > <<blue>>50<</blue>>)         <<dim>>last match; findLastIndex gives its index<</dim>>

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
  and false. <<bold>>structuredClone<</bold>> copies data only: a function inside
  stops it with an error, and an object of a class comes back as a plain one.

# NEWER BUILT-INS

  These are standard now but missing from older browsers, so check
  support before relying on them in production. The trainer's grader
  runs in your own browser.

      <<amber>>const<</amber>> { promise, resolve, reject } = Promise.<<purple>>withResolvers<</purple>>()   <<dim>>2024+<</dim>>
      <<amber>>new<</amber>> Set([<<blue>>1<</blue>>, <<blue>>2<</blue>>]).<<purple>>union<</purple>>(<<amber>>new<</amber>> Set([<<blue>>2<</blue>>, <<blue>>3<</blue>>]))                     <<dim>>2024+, also intersection / difference<</dim>>
      Promise.<<purple>>try<</purple>>(() => parse(text))                             <<dim>>2025+, sync throws become rejections<</dim>>
      <<amber>>Map<</amber>>.<<purple>>groupBy<</purple>>(cars, c => c.year > <<blue>>2000<</blue>>)                      <<dim>>2024+, Map keyed true / false<</dim>>
      <<amber>>await<</amber>> Array.<<purple>>fromAsync<</purple>>(async_gen())                         <<dim>>2024+, collects an async iterable<</dim>>

  <<bold>>Object.groupBy<</bold>> / <<bold>>Map.groupBy<</bold>> and the Set methods need a
  2024+ browser, <<bold>>toSorted<</bold>> / <<bold>>toReversed<</bold>> /
  <<bold>>toSpliced<</bold>> / <<bold>>with<</bold>> and the regex <<bold>>v<</bold>> flag 2023+,
  iterator helpers 2025+. <<bold>>?.<</bold>>, <<bold>>??<</bold>>, <<bold>>.at()<</bold>>,
  <<bold>>findLast<</bold>> and <<bold>>structuredClone<</bold>> are safe in anything
  from 2022 on.

# REGULAR EXPRESSIONS

  A literal <<bold>>/pattern/flags<</bold>> builds a RegExp. <<bold>>g<</bold>> finds every
  match, <<bold>>i<</bold>> ignores case. <<bold>>(?<name>...)<</bold>> labels a group.

      <<amber>>const<</amber>> plate = /^(?<area>[A-Z]{2})-(?<num>\d{3})$/
      plate.<<purple>>test<</purple>>(<<green>>'OS-512'<</green>>)                <<dim>>true<</dim>>
      <<green>>'OS-512'<</green>>.<<purple>>match<</purple>>(plate).groups.num    <<dim>>'512'<</dim>>
      <<green>>'a1b22c333'<</green>>.<<purple>>match<</purple>>(/\d+/g)           <<dim>>['1', '22', '333']<</dim>>

  The <<bold>>v<</bold>> flag <<dim>>(2023+)<</dim>> is a stricter <<bold>>u<</bold>>. Inside a class,
  <<bold>>--<</bold>> subtracts and <<bold>>&&<</bold>> intersects, and <<bold>>\p{...}<</bold>> can
  match emoji that span several code points.

      <<amber>>const<</amber>> no_lower = /^[\p{L}--[a-z]]+$/v    <<dim>>any letter except ASCII a-z<</dim>>
      no_lower.<<purple>>test<</purple>>(<<green>>'ÉCOLE'<</green>>)                   <<dim>>true<</dim>>
      no_lower.<<purple>>test<</purple>>(<<green>>'École'<</green>>)                   <<dim>>false, c o l e are a-z<</dim>>
      <<amber>>const<</amber>> one_emoji = /^\p{RGI_Emoji}$/v
      one_emoji.<<purple>>test<</purple>>(<<green>>'\u{1F44D}\u{1F3FD}'<</green>>)     <<dim>>true: thumbs up + skin tone<</dim>>

  A line that starts with <<bold>>/<</bold>> continues the previous one as a
  division, the same ASI trap as <<bold>>(<</bold>> and <<bold>>[<</bold>>. Bind the
  regex to a name first, as above.

# TAG REFERENCE

  <<amber>>amber<</amber>> keywords. <<teal>>teal<</teal>> callables/types. <<green>>green<</green>>
  strings. <<blue>>blue<</blue>> numerics. <<purple>>purple<</purple>> methods/decorators.
  <<red>>red<</red>> warnings. <<dim>>dim<</dim>> asides. <<bold>>bold<</bold>> emphasis.
