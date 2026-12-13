# JAVASCRIPT · TIER 5 CONCEPTS (MASTER)

  <<dim>>Last tier. The ideas here aren't more difficult; they're the
  patterns that production JS uses to express ML pipelines compactly.
  Generators stream data lazily. Proxy intercepts property access. Typed
  arrays let you work directly with the same memory layout your numerical
  libraries use.<</dim>>

# GENERATORS

  <<amber>>function*<</amber>> declares a generator. <<amber>>yield<</amber>> produces a
  value and pauses. The next call resumes where it left off. State
  persists across yields without you wiring it up.

      <<amber>>function*<</amber>> <<teal>>countdown<</teal>>(n) {
          <<amber>>while<</amber>> (n > <<blue>>0<</blue>>) <<amber>>yield<</amber>> n--
      }

  <<bold>>Array.from(countdown(3))<</bold>> gives <<bold>>[3, 2, 1]<</bold>>. Inside a
  <<amber>>for...of<</amber>> loop the generator yields one value per iteration
  with no intermediate array.

  <<dim>>This is how the iterator protocol works. for...of, spread, and
  Array.from all consume the same protocol, and a generator is just the
  easiest way to write one. The same machinery powers data loaders that
  stream batches without materializing the full dataset.<</dim>>

  Iterator helpers <<dim>>(2025+ browsers)<</dim>> chain lazily on any iterator,
  so an infinite generator is fine as long as something stops it:

      <<amber>>function*<</amber>> <<teal>>naturals<</teal>>() { <<amber>>let<</amber>> n = <<blue>>0<</blue>>; <<amber>>while<</amber>> (<<amber>>true<</amber>>) <<amber>>yield<</amber>> n++ }
      <<teal>>naturals<</teal>>().<<purple>>filter<</purple>>(n => n % <<blue>>2<</blue>>).<<purple>>map<</purple>>(n => n * n).<<purple>>take<</purple>>(<<blue>>3<</blue>>).<<purple>>toArray<</purple>>()
      <<dim>>[1, 9, 25]<</dim>>

  The helpers exist on every built-in iterator, not only generators:
  <<bold>>map.entries()<</bold>>, <<bold>>set.values()<</bold>>, <<bold>>arr.values()<</bold>>. For a
  Map that skips the Array.from step:

      <<amber>>const<</amber>> stock = <<amber>>new<</amber>> Map([[<<green>>'pads'<</green>>, <<blue>>4<</blue>>], [<<green>>'rotors'<</green>>, <<blue>>0<</blue>>], [<<green>>'belts'<</green>>, <<blue>>9<</blue>>]])
      stock.<<purple>>entries<</purple>>()
          .<<purple>>filter<</purple>>(([, n]) => n > <<blue>>0<</blue>>)
          .<<purple>>map<</purple>>(([k]) => k)
          .<<purple>>toArray<</purple>>()                  <<dim>>['pads', 'belts']<</dim>>

  An iterator is used up as it is read, so a second pass finds nothing:

      <<amber>>const<</amber>> tens = [<<blue>>1<</blue>>, <<blue>>2<</blue>>, <<blue>>3<</blue>>].<<purple>>values<</purple>>().<<purple>>map<</purple>>(n => n * <<blue>>10<</blue>>)
      tens.<<purple>>toArray<</purple>>()    <<dim>>[10, 20, 30]<</dim>>
      tens.<<purple>>toArray<</purple>>()    <<dim>>[] (already consumed)<</dim>>

  Also available: <<bold>>drop(n)<</bold>>, <<bold>>flatMap<</bold>>, <<bold>>reduce<</bold>>,
  <<bold>>some<</bold>>, <<bold>>every<</bold>>, <<bold>>find<</bold>>, <<bold>>forEach<</bold>>.
  <<bold>>Iterator.from(obj)<</bold>> adds them to any object with a next() method.

# PROXY

  <<amber>>Proxy<</amber>> wraps an object and intercepts operations on it. The
  handler defines <<bold>>get<</bold>>, <<bold>>set<</bold>>, <<bold>>has<</bold>>, and other
  traps. Anything you don't define falls through to the target.

      <<amber>>const<</amber>> no_typos = (obj) => <<amber>>new<</amber>> Proxy(obj, {
          <<teal>>get<</teal>>(target, p) {
              <<amber>>if<</amber>> (!(p <<amber>>in<</amber>> target)) <<amber>>throw<</amber>> <<amber>>new<</amber>> Error(<<green>>`no field ${String(p)}`<</green>>)
              <<amber>>return<</amber>> target[p]
          }
      })

  Reading a missing field now throws instead of quietly returning
  undefined. Use cases: validation on write, computed defaults on read,
  observability hooks. ORMs, state-management libraries, and reactive
  frameworks all use Proxy underneath.

# TYPED ARRAYS

  <<amber>>Int8Array<</amber>>, <<amber>>Float32Array<</amber>>, <<amber>>Float64Array<</amber>>, and
  friends are arrays with fixed numeric layouts. Same memory representation
  numerical libraries use under the hood.

      <<amber>>const<</amber>> vec = <<amber>>new<</amber>> Float32Array([<<blue>>3<</blue>>, <<blue>>0.1<</blue>>])
      vec[<<blue>>0<</blue>>]    <<dim>>3, an ordinary JS Number<</dim>>
      vec[<<blue>>1<</blue>>]    <<dim>>0.10000000149011612, rounded to 32-bit on write<</dim>>

  Reads give back a normal Number (a 64-bit double); the 32-bit format
  is only how the values are stored, so precision is lost on write.
  Writes are also coerced: an out-of-range value in an Int8Array wraps
  around. Convert to a regular array with <<bold>>Array.from(typed)<</bold>>.
  Construct from a regular array by passing it to the constructor.
  Float32Array is what you'd use to interop with WASM models or shape
  memory the way a GPU expects.

# CLOSURES + FUNCTIONS AS VALUES

  Functions are first-class. You pass them, return them, store them in
  arrays, decorate them. The simplest wrapper runs a function at most
  once and replays the first result:

      <<amber>>function<</amber>> <<teal>>once<</teal>>(fn) {
          <<amber>>let<</amber>> called = <<amber>>false<</amber>>, result
          <<amber>>return<</amber>> (...args) => {
              <<amber>>if<</amber>> (!called) { result = fn(...args); called = <<amber>>true<</amber>> }
              <<amber>>return<</amber>> result
          }
      }

  Memoization is the same idea with one remembered result per argument,
  kept in a <<amber>>Map<</amber>> keyed by that argument. The shape also underlies
  retry wrappers, rate limiters, and async throttling. Reach for "wrap a
  function in a function" when you want to add behavior without modifying
  the original.

# ARROW VS FUNCTION CALLBACKS

  A regular <<amber>>function<</amber>> callback brings its own parameters and its
  own <<bold>>this<</bold>>. An arrow function brings neither: it reads both from
  the scope it was written in. Two classic bugs come from that difference.

  <<bold>>Shadowing.<</bold>> A callback parameter with the same name as an
  outer variable hides the outer one:

      <<amber>>function<</amber>> <<teal>>add_later<</teal>>(base, n) {
          <<amber>>return<</amber>> Promise.resolve().<<purple>>then<</purple>>(<<amber>>function<</amber>> (base) { <<amber>>return<</amber>> base + n })
      }
      <<amber>>await<</amber>> <<teal>>add_later<</teal>>(<<blue>>10<</blue>>, <<blue>>1<</blue>>)    <<dim>>NaN<</dim>>

  <<red>>Promise.resolve() with no argument resolves to undefined<</red>>, and
  that undefined arrives as the callback's own base, so undefined + 1 is
  NaN. Drop the parameter, <<bold>>.then(() => base + n)<</bold>>, and the arrow
  reads the outer base through the closure. <<dim>>See <<qid:js_mas_07>>.<</dim>>

  <<bold>>this.<</bold>> Inside a regular function, this is set by whoever
  calls it, and .then calls its callback with no this (undefined in a
  class body, which is always strict mode). An arrow written inside a
  method keeps the method's this, which is the instance:

      <<amber>>class<</amber>> <<teal>>Meter<</teal>> {
          <<teal>>constructor<</teal>>() { this.total = <<blue>>0<</blue>> }
          <<teal>>add_soon<</teal>>(x) { <<amber>>return<</amber>> Promise.resolve().<<purple>>then<</purple>>(() => this.total += x) }
      }

# ML PRIMITIVES — RETRIEVAL

  This tier closes with the operations behind semantic search and
  retrieval-augmented generation:

  <<bold>>Embedding lookup<</bold>> selects rows from an embedding matrix by index.
  This is what a model's first layer does for token IDs.

  <<bold>>Layer normalization<</bold>> standardizes a vector to mean 0, variance 1.
  Used in transformers between every attention block.

  <<bold>>Top-k retrieval<</bold>> returns the k highest-scoring indices. Used to
  pick the most-similar embeddings to a query.

  <<bold>>Matrix-vector multiply (matvec)<</bold>> is the core operation of a
  linear layer's forward pass — for each row of the matrix, dot it with
  the input vector.

  <<dim>>Combined: take a query, embed it, compute cosine similarity against
  every row of an embedding matrix, return the top-k indices. That's
  semantic search in 10 lines of JS. The capstone of this track.<</dim>>

  NEXT TIER: there isn't one. You've got the working vocabulary for ML
  primitives in JS. The next axes are libraries (numpy/torch in Python,
  ONNX in JS) and frameworks. The language itself doesn't get harder than
  what's here.

---

# EXAMPLE 1

  A generator that streams transformed data without materializing the
  intermediate array. Constant memory regardless of input size.

      <<amber>>function*<</amber>> <<teal>>as_floats<</teal>>(rows) {
          <<amber>>for<</amber>> (<<amber>>const<</amber>> row <<amber>>of<</amber>> rows) {
              <<amber>>yield<</amber>> row.<<purple>>map<</purple>>(x => <<amber>>Number<</amber>>(x))
          }
      }

      <<amber>>const<</amber>> csv_rows = [[<<green>>'12.50'<</green>>, <<green>>'2'<</green>>], [<<green>>'8'<</green>>, <<green>>'3'<</green>>]]
      <<amber>>for<</amber>> (<<amber>>const<</amber>> [cost, qty] <<amber>>of<</amber>> <<teal>>as_floats<</teal>>(csv_rows)) {
          console.log(cost * qty)    <<dim>>25, then 24<</dim>>
      }

  <<dim>>Two iterators chained. Here csv_rows is a small array; in a real
  loader it would be another generator reading a file, and the rows would
  be read lazily. as_floats
  yields each parsed row on demand; the for-of loop consumes them one at
  a time. This is the same pattern behind PyTorch's DataLoader and
  TensorFlow's tf.data.Dataset, just with batching and shuffling layered
  on.<</dim>>

# EXAMPLE 2

  A Proxy that adds default values for missing keys. Same shape underlies
  reactive frameworks where reads trigger dependency tracking.

      <<amber>>function<</amber>> <<teal>>with_default<</teal>>(fallback) {
          <<amber>>return<</amber>> <<amber>>new<</amber>> Proxy({}, {
              <<teal>>get<</teal>>(target, p) {
                  <<amber>>return<</amber>> p <<amber>>in<</amber>> target ? target[p] : fallback
              }
          })
      }

      <<amber>>const<</amber>> counts = <<teal>>with_default<</teal>>(<<blue>>0<</blue>>)
      counts.apple += <<blue>>1<</blue>>    <<dim>>reads 0 (default), writes 1<</dim>>
      counts.apple += <<blue>>1<</blue>>    <<dim>>reads 1, writes 2<</dim>>
      console.log(counts.banana)   <<dim>>0 (still default — never written)<</dim>>

  <<dim>>Same pattern is how Vue's reactive() and MobX's observable() work.
  The trap intercepts every property read, so the framework can record
  which components depend on which fields and re-render when those fields
  change.<</dim>>

# EXAMPLE 3

  An async generator yields values that each need an await, such as
  batches read from a file. <<amber>>Array.fromAsync<</amber>> <<dim>>(2024+)<</dim>>
  collects them into an array; plain Array.from cannot read them.

      <<amber>>async<</amber>> <<amber>>function*<</amber>> <<teal>>read_batches<</teal>>(rows, size) {
          <<amber>>for<</amber>> (<<amber>>let<</amber>> i = <<blue>>0<</blue>>; i < rows.length; i += size) {
              <<amber>>await<</amber>> <<amber>>null<</amber>>    <<dim>>stand-in for a disk or network read<</dim>>
              <<amber>>yield<</amber>> rows.<<purple>>slice<</purple>>(i, i + size)
          }
      }

      <<amber>>const<</amber>> loaded = <<amber>>await<</amber>> Array.<<purple>>fromAsync<</purple>>(<<teal>>read_batches<</teal>>([<<blue>>4<</blue>>, <<blue>>8<</blue>>, <<blue>>15<</blue>>, <<blue>>16<</blue>>, <<blue>>23<</blue>>], <<blue>>2<</blue>>))
      console.log(loaded)    <<dim>>[[4,8],[15,16],[23]]<</dim>>
      console.log(Array.<<purple>>from<</purple>>(<<teal>>read_batches<</teal>>([<<blue>>4<</blue>>, <<blue>>8<</blue>>], <<blue>>1<</blue>>)))    <<dim>>[], not iterable without await<</dim>>

  <<dim>>Array.fromAsync waits for each value before asking the generator for
  the next one, so the reads happen one after another. Promise.all is the
  tool when the work can run at the same time. When the batches are
  too big to hold at once, consume them one at a time instead with
  <</dim>><<bold>>for await (const batch of read_batches(rows, 2))<</bold>><<dim>>, which keeps
  only the current batch in memory.<</dim>>

# EXAMPLE 4

  The capstone — nearest-embedding lookup, the way retrieval systems
  store it. Every row is scaled to length 1 once, when the index is
  built. For unit vectors, cosine similarity is just the dot product:

      <<amber>>const<</amber>> unit = v => { <<amber>>const<</amber>> m = <<amber>>Math<</amber>>.<<purple>>hypot<</purple>>(...v); <<amber>>return<</amber>> v.<<purple>>map<</purple>>(x => x / m) }
      <<amber>>const<</amber>> index = embeddings.<<purple>>map<</purple>>(unit)    <<dim>>once, at build time<</dim>>

  At query time, normalize the query the same way, score every row,
  rank (ties go to the lower index), and keep the top k:

      <<amber>>function<</amber>> <<teal>>search<</teal>>(index, query, k) {
          <<amber>>const<</amber>> q = <<teal>>unit<</teal>>(query)
          <<amber>>return<</amber>> index
              .<<purple>>map<</purple>>((row, i) => [row.<<purple>>reduce<</purple>>((s, x, j) => s + x * q[j], <<blue>>0<</blue>>), i])
              .<<purple>>sort<</purple>>((a, b) => b[<<blue>>0<</blue>>] - a[<<blue>>0<</blue>>] || a[<<blue>>1<</blue>>] - b[<<blue>>1<</blue>>])
              .<<purple>>slice<</purple>>(<<blue>>0<</blue>>, k)
              .<<purple>>map<</purple>>(pair => pair[<<blue>>1<</blue>>])
      }

  <<dim>>This is the core operation behind semantic search and RAG. Encode
  a query into a vector, score it against every row of a precomputed
  embedding matrix, return the top-k matching indices. Real systems use
  ANN indexes (FAISS, HNSW) for scale, but the algorithmic shape is
  exactly this. If you can read this, you can read the source of nearly
  any retrieval system. The capstone question, <</dim>><<qid:js_mas_10>><<dim>>,
  takes raw rows instead of a prebuilt index, so the cosine has to happen
  inside the search.

  That's the JavaScript track. From your first <</dim>><<amber>>const<</amber>><<dim>> in
  Tier 1 to a working semantic-search loop in Tier 5. The vocabulary fits
  on a page; the patterns take longer to internalize.<</dim>>
