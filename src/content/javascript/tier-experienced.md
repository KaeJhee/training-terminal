# JAVASCRIPT · TIER 4 CONCEPTS (EXPERIENCED)

  <<dim>>Classes plus the ML primitives that combine the array tools from
  earlier tiers into real model components. Where Intermediate teaches the
  pieces, Experienced teaches the assembly.<</dim>>

# CLASSES

  A class defines a type. The constructor runs at instantiation. <<bold>>this<</bold>>
  is the current instance, passed implicitly when you call a method on an
  object.

      <<amber>>class<</amber>> <<teal>>Bay<</teal>> {
          <<teal>>constructor<</teal>>(number, car) {
              this.number = number
              this.car = car
          }
          <<teal>>is_free<</teal>>() {
              <<amber>>return<</amber>> this.car === <<amber>>null<</amber>>
          }
      }

  Construct with <<bold>>new Bay(3, null)<</bold>>. Methods are declared
  without <<amber>>function<</amber>> inside the class body, and <<bold>>new<</bold>> is
  required: calling <<bold>>Bay(3, null)<</bold>> without it throws a TypeError.

# INHERITANCE

  <<amber>>class<</amber>> Child extends Parent inherits Parent's methods. Use
  <<amber>>super<</amber>> in the constructor to pass arguments up. <<amber>>super.method()<</amber>>
  inside an overridden method calls the parent's version.

      <<amber>>class<</amber>> <<teal>>Truck<</teal>> <<amber>>extends<</amber>> <<teal>>Vehicle<</teal>> {
          <<teal>>constructor<</teal>>(make, year, payload_kg) {
              <<amber>>super<</amber>>(make, year)
              this.payload_kg = payload_kg
          }
          <<teal>>can_haul<</teal>>(kg) { <<amber>>return<</amber>> kg <= this.payload_kg }
      }

  <<bold>>super(...)<</bold>> must run before the constructor touches <<bold>>this<</bold>>;
  reading <<bold>>this<</bold>> first throws a ReferenceError.

  <<dim>>Inheritance is one of three ways to share behavior. Composition
  (objects that contain other objects) and duck-typing (any object with
  the right shape works) are the others. Use inheritance when the
  relationship is genuinely "is-a."<</dim>>

# GETTERS AND SETTERS

  <<purple>>get<</purple>> and <<purple>>set<</purple>> inside a class declare property
  accessors. Callers read and write <<bold>>obj.name<</bold>> without parens; the
  class controls what happens.

      <<amber>>class<</amber>> <<teal>>Distance<</teal>> {
          <<teal>>constructor<</teal>>(km) { this.km = km }
          <<purple>>get<</purple>> <<teal>>miles<</teal>>() { <<amber>>return<</amber>> this.km / <<blue>>1.609344<</blue>> }
          <<purple>>set<</purple>> <<teal>>miles<</teal>>(v) { this.km = v * <<blue>>1.609344<</blue>> }
      }

  Useful for derived properties (computed from internals), validation on
  write, or backwards compatibility when refactoring a stored value into
  a computed one.

# PROMISE CHAINING

  Before async/await there was <<bold>>.then()<</bold>>. Both forms exist; await
  is sugar over then for sequential code, but raw chaining is still useful
  when transforming a Promise into another Promise without awaiting.

      <<amber>>const<</amber>> label = load_rating().<<purple>>then<</purple>>(x => x / <<blue>>10<</blue>>).<<purple>>then<</purple>>(x => <<green>>`${x} / 10`<</green>>)
      <<amber>>const<</amber>> text = <<amber>>await<</amber>> label

  Each <<bold>>.then<</bold>> returns a new Promise resolving to the callback's
  return value. If a callback returns a Promise, the chain waits for it
  before the next step. Chaining is how you transform a value
  pipeline-style.

# FETCH IDIOMS

  Real fetch(url) calls do two awaits: one for the response object, one
  for the body. Forgetting the second is the most-common production fetch
  bug. The trainer's sandbox removes the real fetch, so <<qid:js_exp_04>> hands
  you a fake_fetch with the same shape (ok, status and json()):

      <<amber>>const<</amber>> resp = <<amber>>await<</amber>> fake_fetch(url)
      <<amber>>if<</amber>> (!resp.ok) <<amber>>throw<</amber>> <<amber>>new<</amber>> Error(<<green>>`HTTP ${resp.status}`<</green>>)
      <<amber>>const<</amber>> body = <<amber>>await<</amber>> resp.json()

  Check <<bold>>resp.ok<</bold>> before calling <<bold>>.json()<</bold>>: fetch only
  rejects on network failures, not on 404 or 500. Wrap the whole thing in
  try/catch to handle network errors and JSON parse errors.

# ML PRIMITIVES — VECTOR ARITHMETIC

  At this tier the ML content gets denser. You're building model components.

  <<bold>>Element-wise operations<</bold>> pair a[i] with b[i] and return a new
  array. The map callback's second argument is the index, which is how
  you reach into the other vector. Vector add (residual connections, bias
  addition) is this shape with + instead of -:

      <<amber>>function<</amber>> <<teal>>vec_sub<</teal>>(a, b) { <<amber>>return<</amber>> a.<<purple>>map<</purple>>((x, i) => x - b[i]) }

  <<bold>>Vector mean<</bold>> is sum / length. The base operation behind mean
  pooling, where multiple embeddings get averaged into one representation.

  <<bold>>Stable softmax<</bold>> is the version of softmax you actually use in
  practice. Subtract max(xs) before exponentiating — same answer, doesn't
  overflow.

      <<amber>>const<</amber>> shift = <<amber>>Math<</amber>>.max(...xs)
      <<amber>>const<</amber>> exps = xs.<<purple>>map<</purple>>(x => <<amber>>Math<</amber>>.exp(x - shift))

# A TINY FEEDFORWARD PASS

  Linear layer + ReLU is the fundamental building block of neural networks.
  Given an input vector x, a weight matrix W, and a bias vector b:

      output[i] = max(0, dot(W[i], x) + b[i])

  That's a layer. Stacking two of these with a softmax at the end is a
  one-hidden-layer classifier. Real models do the same operation, just
  with bigger matrices and more layers.

  <<dim>>Implementing this from scratch — once — gives you the mental model
  for what numpy / torch / tensorflow do under the hood. After that you
  can read the framework code without it feeling like magic. See
  <</dim>><<qid:js_exp_09>><<dim>>.<</dim>>

# CROSS-ENTROPY LOSS

  Given a probability distribution and the index of the true class,
  cross-entropy is <<bold>>-log(probs[true_index])<</bold>>. When the model puts
  high probability on the right answer, loss is small. When it's confident
  in the wrong answer, loss is large.

  Pair this with softmax outputs and you have the loss function used to
  train almost every classification model.

  NEXT TIER: generators, Proxy, typed arrays, performance patterns, and
  the closing image of the track — embedding lookup with cosine similarity,
  the foundation of semantic search.

---

# EXAMPLE 1

  A class with a constructor, a method, and a property accessor. The
  canonical "domain object" shape in production code.

      <<amber>>class<</amber>> <<teal>>Order<</teal>> {
          <<teal>>constructor<</teal>>(cost, status) {
              this.cost = cost
              this.status = status
          }
          <<purple>>get<</purple>> <<teal>>tax<</teal>>() { <<amber>>return<</amber>> this.cost * <<blue>>0.08<</blue>> }
          <<teal>>is_open<</teal>>() { <<amber>>return<</amber>> this.status === <<green>>'Open'<</green>> }
      }

      <<amber>>const<</amber>> o = <<amber>>new<</amber>> <<teal>>Order<</teal>>(<<blue>>100<</blue>>, <<green>>'Open'<</green>>)
      console.log(o.tax)         <<dim>>8 (no parens, it's a getter)<</dim>>
      console.log(o.is_open())   <<dim>>true (parens, it's a method)<</dim>>

  <<dim>>Getters look like attributes from outside; methods look like
  functions. The choice depends on whether the operation feels like "what
  is this thing" (getter) or "do this thing" (method). Tax is data
  derived from cost, so it's a getter.<</dim>>

# EXAMPLE 2

  The max-shift trick on its own: log-sum-exp, the quantity that sits
  under softmax and under cross-entropy. Shifting by the max before
  exponentiating keeps every term at most exp(0) = 1, then the shift is
  added back outside the log.

      <<amber>>function<</amber>> <<teal>>log_sum_exp<</teal>>(xs) {
          <<amber>>const<</amber>> m = <<amber>>Math<</amber>>.max(...xs)
          <<amber>>let<</amber>> sum = <<blue>>0<</blue>>
          <<amber>>for<</amber>> (<<amber>>const<</amber>> x <<amber>>of<</amber>> xs) sum += <<amber>>Math<</amber>>.exp(x - m)
          <<amber>>return<</amber>> m + <<amber>>Math<</amber>>.log(sum)
      }

      <<teal>>log_sum_exp<</teal>>([<<blue>>1000<</blue>>, <<blue>>1001<</blue>>, <<blue>>1002<</blue>>])    <<dim>>1002.4076<</dim>>

  <<dim>>Without the shift, Math.exp(1000) overflows to Infinity and the
  result is Infinity. Softmax is the same trick: exp(x - m) for each
  element, divided by their sum. Writing that version is <</dim>><<qid:js_exp_08>><<dim>>.<</dim>>

# EXAMPLE 3

  Tiny feedforward pass — the closing example of Experienced and the
  shape that Master tier extends. One linear layer with a sigmoid
  activation, which squashes each output into (0, 1):

      <<amber>>function<</amber>> <<teal>>sigmoid_layer<</teal>>(x, W, b) {
          <<amber>>return<</amber>> W.<<purple>>map<</purple>>((row, i) => {
              <<amber>>const<</amber>> z = row.<<purple>>reduce<</purple>>((acc, w, j) => acc + w * x[j], <<blue>>0<</blue>>) + b[i]
              <<amber>>return<</amber>> <<blue>>1<</blue>> / (<<blue>>1<</blue>> + <<amber>>Math<</amber>>.exp(-z))
          })
      }

  <<dim>>Read it as: for each row of the weight matrix, dot it with x, add
  the bias, apply the activation. Swap the activation and you have a
  different layer; ReLU is max(0, z). That's the forward pass of one layer. At
  Master tier you'll batch this with matrix-vector multiply (matvec) and
  use the output to drive nearest-neighbor retrieval. See <</dim>><<qid:js_mas_09>><<dim>>.<</dim>>
