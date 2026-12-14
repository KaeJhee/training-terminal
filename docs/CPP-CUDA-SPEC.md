# Ghost Training Terminal v4.3.0: C++ track + CUDA specialization (build spec)

Status: lead-engineer spec, ready to execute. It supersedes the v4.1 "C++ track + CUDA specialization" prompt in `PROMPTS.md` (L1015-1158), which is renumbered to v4.3. It resolves the INVENTORY, GRADER and CURRICULUM reports and every point in the CRITIQUE. Three implementers execute it in order:

1. **Phase A:** engine and plumbing.
2. **Phase B:** content.
3. **Phase C:** tests and CI.

Each phase ends at a checkpoint (section 9). Nothing in this file depends on the scratchpad. Everything an implementer needs, including the compile contexts and the reject reasons, is inline.

**Evidence levels used below**
- **Compiled:** the snippet was compiled during design. All 100 canonicals and every surviving accept compiled on Compiler Explorer:
  - C++: g132 (gcc 13.2) and clang 18.1, `-std=c++17 -pedantic-errors -mavx2 -mfma`.
  - CUDA: nvcc 11.8. The rejects were compiled one per TU, C++ on g132 and CUDA on nvcc 12.0.1.
- **Not yet on the CI pins:** nothing has been compiled on g133 or nvcc 12.9. Every item marked `"new": true` in the bank has not been compiled at all. Phase C re-derives the whole compile-status column on the pinned compilers (checkpoint C2).
- **Prototype:** the expression canonicaliser was prototyped only in part, and the critique found that prototype's printer is not injective. This spec re-specifies it (section 2.5). Treat it as a design to implement, not a finished one.

---

## 1. Decisions

Every contradiction between the three reports, and every deviation from PROMPTS v4.1, is settled here. Later sections follow these rows.

| # | Decision | One-line rationale |
|---|---|---|
| D1 | Track ids `cpp` and `cuda` are **appended** to `TRACKS`, giving `['python','sql','javascript','rust','cpp','cuda']`. Display labels are `C++` and `CUDA`, short labels `C++` and `CU`. `start c++` and `start cu` work as aliases. | Appending keeps the share-code bit positions and the active-track byte for the first 200 questions. Ids must be ASCII-safe for the prompt (`cpp> `). |
| D2 | Display order: SQL, Python, JavaScript, Rust, C++, CUDA. `TRACKS_SQL_FIRST` stays a derived list, extended with `cpp` and `cuda`. | One display order across start rows, rail, ticker and palette. |
| D3 | **CUDA gets 10 questions per tier** (PROMPTS said 6-8). | `GATE_SIZE` is one global constant used at 32 sites; a 6-8 tier could never promote. |
| D4 | **Engine architecture:** standalone `class CppEngine` plus `class CudaEngine extends CppEngine`, placed after `RustEngine` and before `TerminalApp`. **RustEngine is not refactored.** No PatternCore, no shared base class. | Extracting a base breaks the `class RustEngine {` text anchors in `rust_engine_parity.py` and `answer_leak.mjs`, and the `new Function` scope. Rust's helpers hard-code Rust token rules anyway (CRITIQUE §2). |
| D5 | The only RustEngine change: delete the `expected: <key>` line from `_grammarLite`, in the JS and in `qa_harness.py` `grammar_lite`, in the same commit. | It prints 44 of the 50 Rust keys in full on the first miss. That makes a reveal moot and undercuts the hint ladder. |
| D6 | **No Python port and no parity test** for C++/CUDA. The qa cases run in Node against the classes extracted from the template. | The real safety nets are qa, the corpus, the compile gate and answer_leak. A port only catches porting slips. |
| D7 | **No alternatives *library* for C++/CUDA.** Graded equivalence comes from (a) the global tolerance rules in §2.6 and (b) a per-question `structure_alts` array of whole alternate keys, each compile-gated. Question blocks are pure JSON with no identifiers. | Substring rewrite libraries widen grading on every question that uses them. Whole alternates widen one question only. Pure JSON removes the `answer_leak.mjs loadQuestions` ReferenceError the critique found. |
| D8 | `qa.accept` is test data only. Every accept in the bank is reachable by a §2.6 rule or listed in `structure_alts`. Accepts that were neither, or that contradicted the prompt, were **dropped** (list in §6.2). | CRITIQUE §4: about 40% of accepts were unreachable. PROMPTS: "nudge toward ONE idiomatic formulation". |
| D9 | qid prefixes `cpp_` and `cuda_`; tier stems `intro / ama / int / exp / mas`, as in Rust. | `cuda_` reads unambiguously. `_ama_` matches the other pattern track (py/sql/js use `_am_`, which is noted, not changed). |
| D10 | TAG_VOCAB is CURRICULUM's (§5). **No `grader_tags` for cpp/cuda.** Detectors are always on and ordered. | Rust needed tags because its detectors were heuristic. C++/CUDA detectors compare against the key, so they cannot misfire across questions. |
| D11 | `std::` is optional only where it compiles. A bare `cout`/`vector`/etc. needs a covering `using namespace std;` or `using std::X;` in the snippet or `ctx.prelude`. Without one it is rejected with "`cout` needs `std::` (or `using namespace std;`)". | PROMPTS' "with or without `using namespace std;`" is satisfied. Accepting code that does not compile is not. |
| D12 | `constexpr` on a learner variable satisfies a key's `const`, for any type. A key `constexpr` is never satisfied by `const`. `inline`, `__forceinline__`, function `constexpr`, namespace-scope `static`, `[[nodiscard]]`, `[[maybe_unused]]` and `__restrict__` are always droppable. Relevance is enforced by `grading.required`, checked on the raw text. | Replaces both "integral only" (too strict for cpp_intro_02) and per-question `optional_specifiers` (more data, same effect). |
| D13 | Initialisation styles: scalars and pointers are free across `= e`, `(e)`, `{e}` and `= {e}`. Class types follow a per-declaration `grading.init` class (`copy`, `direct`, `list`) in the question. CTAD forms are not accepted. | The critique's FR cases (lock_guard, dim3, unique_ptr, string) are each one data entry. The gate generates and compiles every form the class admits. |
| D14 | `auto` versus explicit type: the key's declarations carry `decl_types {name: {type, deduce}}`. A learner's explicit type must match `type`. A learner's placeholder (`auto`, `const auto&`, `auto&`, `auto&&`) is resolved from `deduce` and must equal `type`. Range-for variables are declarations too. | One exact rule replaces the RANGE_FOR_ELEM library. That library would have turned the by-value copy reject (cpp_ama_04 r1) into a false accept. |
| D15 | **CUDA gating:** `trackUnlocked(state,'cuda')` = the C++ current tier is `experienced` or later (`getCurrentTier` is cumulative), **or** any CUDA item is already complete (sticky). Nothing is stored. | It is the only rule that keeps imported progress and the review of cleared CUDA items reachable. Codes prove nothing anyway. |
| D16 | Totals always count all 300 questions. Locked CUDA shows as locked; it never leaves the denominator. | One denominator for the chip, KPI, share line, `full_clear` and "of 30 tiers". |
| D17 | Capstone: new seen key `all:full` (six tracks) and new achievement `full_clear` ("All 300"). `all:closed` is kept as the legacy four-track key: still accepted, no longer written. `all_clear` keeps its id, relabelled "Original four". New seen key `cuda:unlocked` and achievement `cuda_unlocked` ("Specialist"). `daily_all` counts **open** tracks. | Devices that already cleared four tracks must still get the six-track ceremony, and existing badge holders stay accurate. |
| D18 | **Share code stays GT1.** Encoding now uses N = 300 (64 base64url characters after `GT1-`). Decode picks a bank table by body length **before** the length check: 47 → LEGACY_4 (the first 200 ids, tag recomputed), 64 → CURRENT. A legacy import replaces the four tracks it covers and keeps this device's cpp/cuda completions. | GT1 is self-describing, so no GT2 is needed. Without this every v4.2 code is refused. |
| D19 | No `STATE_VERSION` bump and no new storage keys. `_defaultState.completed` is built from TRACKS. `_normalize` gives old saves empty cpp/cuda maps and carries unknown track keys through (forward compatibility). | `_normalize` already rebuilds from TRACKS, so this is pure data growth. |
| D20 | **Reveal:** the command word is `reveal`. It works on all pattern tracks (rust, cpp, cuda) and unlocks after **3 graded incorrect submits on this question in this visit** (session-only `_missPos`). It prints the canonical key plus a short why. It records `LearnLog.hint(qid, 3)` and `PromoLog.hint`, with **no new storage field** (no `x` flag). It is disabled in `sprint`. The optional question field is `reveal_why`; the fallback is `hints[1]`. | PROMPTS asked for a reveal after 3 misses; making it CUDA-only is arbitrary when Rust feedback is the same quality. Existing hint semantics already exclude the item from no-hint achievements and queue review. An `x` flag would add validation surface on two keys, and a stale v4.2 page reading them is a risk. |
| D21 | The question's compile context `ctx` lives in the question data. The page needs it for types (params, struct members, prelude), and the gate uses the same ctx. | One source. Rust's CTX table in the test file does not give the page types. |
| D22 | Test files: `tests/lib/template_extract.mjs`, `tests/pattern_qa.mjs`, `tests/cpp_variants.mjs`, `tests/cpp_compile_gate.py --track cpp\|cuda`. | One name per role (CRITIQUE §5.9). |
| D23 | CUDA in CI: NVIDIA's apt repo, `cuda-nvcc-12-9 cuda-cudart-dev-12-9 cuda-cccl-12-9`, pinned 12.9, compile with `-arch=sm_80`. Local runs use `--godbolt` (Compiler Explorer, nvcc129u1 and a g13.3 id). Godbolt is never called from CI. | This is the real compiler. Ubuntu's `nvidia-cuda-toolkit` is CUDA 12.0 at 1.4 GB and predates GCC 13. A stub-header clang proves only "consistent with my stub". |
| D24 | Gate flags. C++: `-std=c++17 -fsyntax-only -pedantic-errors -Wall -Werror=return-type -mavx2 -mfma -fdiagnostics-color=never`. CUDA: `nvcc -std=c++17 -arch=sm_80 -c -x cu -o /dev/null`. The 5 rejects that only compile without `-Werror=return-type` lose `intentional` (already applied in the bank). | A missing `return` must not be "intentional but compiles". `-mavx2` is needed for cpp_mas_08. |
| D25 | Answers are C++17 only. C++20 appears only as text in cpp_mas_03's prompt and in rejects. No per-question `-std=c++20`. | PROMPTS: C++17 baseline, concepts as "future direction". |
| D26 | CUDA baseline: Ampere (`sm_80`) and the CUDA 12 runtime API. WMMA is in scope; Hopper and Blackwell (wgmma, TMA, clusters) are not. The README says so. | PROMPTS non-goal: content ages fast. |
| D27 | `free_names` is supported by CppEngine (same semantics as Rust) but **empty for all 100 questions**: every prompt fixes every name. cpp_mas_08's optional `vsum` statement is a `structure_alts` entry. | `_freeNameRegex` only renames identifiers that already appear in the key; it cannot add a statement (CRITIQUE §2). |
| D28 | build.py tag parser: (a) **the legacy `[tag]` render branch is removed** (`--migrate-tags` stays). `warn_legacy_tag_usage` scans **prose lines only**, so `[red]x[/]` in prose is still a build error, and any `[word]` in a code line is literal text. (b) `<<name>>` / `<</name>>` get the lookarounds `(?<!<)` and `(?!>)`, and **inside code lines** an unknown name is literal text instead of a build error (prose lines still error on unknown names). `answer_leak.mjs stripTags` mirrors both. | Code lines carry `<<amber>>` colouring, so they cannot skip the parser. Legacy tags are already build errors, so nothing valid is lost. This fixes `sdata[tid]`, `[row]`, `[dim]`, `[scale]`, `[this]`, `[[nodiscard]]`, `a<<b>>c` and `k<<<n>>>` without losing typo detection in prose. |
| D29 | The scratch preview and `scratch` command are gated on `TRACK_META[t].scratch`, which is false for rust, cpp and cuda. One message: "graded by pattern match; no compiler in the page". | The current else-branch would run C++ in the JS worker. |
| D30 | Version bump sites: six. Footer, mobile banner, desktop banner, README badge, CHANGELOG, **`sw.js` CACHE**. CLAUDE.md is corrected from "five". | sw.js was missing from the list. |

**Amendments made at release (v4.3.0 review).** The review found answers that the rules above accept but that do not compile. These rules replace the parts of D12, D14, P2, P8 and P9 they contradict:

- **D14 / P12, placeholders.** An answer's placeholder deduces from its own initialiser whenever `_typeOf` knows the initialiser's type; `deduce` is used only when it does not (and always for the keys). `auto ms = 0;` is an `int`, so it no longer matches a `float` key. A placeholder variable needs exactly one initialiser: `auto x;`, `auto x{};`, `auto x(a, b);` are rejected ("cannot deduce"), and `auto x = {a};` is a `std::initializer_list`. A placeholder on a non-static data member is rejected. The Run preview follows the same rule, so it never prints the key's type for an answer whose initialiser says otherwise.
- **D12 / P8, function `constexpr`.** An answer's function `constexpr` is dropped only when C++17 could evaluate the body: no call other than `std::max` / `std::min`, no stream, `new`, `delete`, `throw` or kernel launch, no `static` or uninitialised local, not virtual, not a destructor. Otherwise it stays and mismatches. Keys still always drop it.
- **D12, `inline`.** `inline` stays droppable on functions and namespace-scope variables. On a declaration inside a function body it is rejected.
- **Class definitions.** `const`, `volatile` or `inline` on a class or enum definition that declares no variable is rejected (it was ignored).
- **P2.** `std::` is never stripped in front of a keyword or builtin type word: `std::int`, `std::auto` are rejected with "`int` is a keyword, not a name in namespace `std`".
- **P9.** A learner-added top-level `const` is dropped only on a declaration that has an initialiser.
- **Cost bounds.** Template argument lists nest at most `MAX_TPL_NEST` (8) deep; deeper input is "too deeply nested to grade" (each level was parsed twice, so the cost doubled per level). The detector-22 quote guard grades only the pieces inside the part of the quote that is shown, so a pasted program costs a few dozen nested grades, not one per pair of statements.

---

## 2. Engine architecture

### 2.1 Classes, placement, extraction contract

```
class RustEngine { … }                 // unchanged except D5
class CppEngine { static grade(code, q) … }      // self-contained
CppEngine.PASSES = [ … ];              // assigned after the class, like JsEngine.BOOT_SOURCE
CppEngine.STD_NAMES = [ … ];
class CudaEngine extends CppEngine { … }
CudaEngine.PASSES = CppEngine.PASSES.concat([ … ]);
class TerminalApp { … }
```

**Contract (tests depend on it):**
- Both classes are self-contained. They may reference only `truncate` (injected grade helper) and their own statics, through `this`, never by class name. That way `CudaEngine` overrides dispatch. Use `const E = this;` inside statics.
- Each opens with the literal text `  class CppEngine {` or `  class CudaEngine extends CppEngine {`, and its constants are assigned in a contiguous block right after its closing brace, ending with `/* END_CPP_ENGINE */` or `/* END_CUDA_ENGINE */`. `tests/lib/template_extract.mjs` slices from the class line to the END marker.
- Verdict shape: `{ ok: boolean, detail?: string }`, as RustEngine. `preview(code, q)` returns `{ stdout: '(no execution: C++ is graded by pattern match)\n' + canonicalText }`. The CUDA text names CUDA.
- `canonicalForm(code, q)` is exported (static) for tests and for the gate's equivalence-class checks.

`TerminalApp` holds `this.engines = {python, sql, javascript, rust, cpp, cuda}` and keeps the `this.py/sql/js/rust` aliases. Every engine ternary goes through `this._engineFor(track)`, which returns `this.engines[TRACK_META[track].engine]` and **throws** on an unknown track. The ternaries are at `_gradeInput` ~L13002, `_engineFor` ~L13260, `cmdStart` ~L14110 and `runPreview` ~L14305; the scratch preview is ~L13673. Line numbers are approximate; search for `: this.rust`. RustEngine starts at ~L10795.

### 2.2 Question shape in the template

The cpp and cuda blocks sit between `/* CPP_QUESTIONS_BEGIN */ … /* CPP_QUESTIONS_END */` and `/* CUDA_QUESTIONS_BEGIN */ … /* CUDA_QUESTIONS_END */`. They are written in the quoted-key JSON style, with **no identifiers** (no library references). A `/* QUESTIONS_END */` marker goes immediately before the closing `};` of `QUESTIONS`.

```json
{ "id":"cuda_ama_01", "tags":["kernels","thread-indexing"],
  "hints":["nudge","concept","near-miss"],
  "prompt":"…",
  "ctx":{"kind":"item"},
  "assertion":{
    "type":"pattern",
    "structure":"<canonical from the bank>",
    "structure_alts":[],
    "required":[], "forbidden":[],
    "decl_types":{"i":{"type":"int","deduce":"unsigned int prvalue"}},
    "init":{}, "counts":{}, "free_names":[]
  },
  "gate_flags":[],
  "reveal_why":"optional 1-3 sentences",
  "qa":{"accept":[…], "reject":[{"input":"…","expect_msg":"…","intentional":"…"}]} }
```

| Field | Meaning |
|---|---|
| `ctx.kind` | `fn`: the snippet is the body of `ctx.sig { ctx.pre; <answer> }`. `item`: file scope. `member`: `ctx.head <answer> ctx.tail`. Optional `ctx.prelude` holds file-scope declarations before the wrapper. |
| `decl_types` | Required for **every declaration in `structure`** (variables, range-for variables, parameters of functions the key defines). `type` is the declared type, spelled canonically (`std::` stripped, `size_t`, `const T&`). `deduce` is the type and value category of the initialiser (`"float lvalue"`, `"std::size_t prvalue"`, `"const std::string lvalue"`, `"std::vector<float> xvalue"`); omit it when there is no initialiser. The harness lints presence; the gate verifies both with `static_assert`s (§8.3). |
| `init` | The class from `grading.init` in the bank. |
| `required` / `counts` | From `grading` in the bank. |
| `structure_alts` | From `grading.structure_alts`. |
| `gate_flags` | From `grading.gate_flags`. |
| `expect_msg` | Written in Phase A after the message catalogue (§2.8) exists. It must be a substring of the detail the engine produces. |
| `intentional` | Equals the bank's `why` for every reject with `"compiles": true`. |

The legacy single `hint` field is omitted for cpp/cuda. Before relying on that, grep for direct `q.hint` reads; any found must go through `hintLadder(q)`.

### 2.3 grade(code, q)

```
1  if q.assertion.type !== 'pattern' → {ok:false, detail:'C++ requires a pattern assertion.'}
2  if code.trim() === '' → handled upstream (blank submit never counts)
3  toks = lex(code)            // lexer errors → {ok:false, detail:'unbalanced …' / 'unterminated string'}
4  raw  = emit(toks)           // the "normalized text": single spaces only between word chars
5  forbidden: any normalize(f) ⊂ raw → 'uses `f`' (+ forbid_reason)
6  required:  each normalize(r) ⊂ raw (raw text only; never the canonical print) → else 'missing `r`'
7  counts:    occurrences of each token sequence in the token stream must equal the count → 'expected exactly N `__syncthreads()`'
8  bare-std check (D11) → '`cout` needs `std::` (or `using namespace std;`)'
9  learner = canonicalize(parse(toks), ctx, q)          // §2.5-§2.7
   keys    = [structure, ...structure_alts].map(s => canonicalize(parse(lex(s)), ctx, q))   // cached per qid
10 if keys.includes(learner.text) and declTypesOk(learner, q) → {ok:true}
11 else detail = firstDetector(learner, keys[0], q) ?? mismatchDetail(learner, keys)   // §2.8
```

- The type check in step 10 (`declTypesOk`) uses the learner's declarations against `decl_types` (D14). A type failure returns its own message from §2.8, ahead of the structural detectors.
- Determinism: `grade` is a pure function of `(code, q)`; caches are keyed by qid.
- **Feedback never contains `structure`, any `structure_alts` entry or any qa accept** (§4.1).

### 2.4 Lexer (C++ profile; CUDA adds launch tokens)

Tokens are `{t, v}` with t ∈ `id num str chr punct pp`.
- **Comments:** `//` and `/* */` are removed.
- **Preprocessor:** each `#…` line is one `pp` token (line continuations joined). All `pp` tokens are then dropped by pass P1; `#include` and `#define` of the error-check macros never affect grading.
- **Strings:** prefixes `u8`, `u`, `U`, `L`; escapes are processed to code points; raw strings `R"d( … )d"` keep their inner text exactly. Adjacent string literals concatenate.
- **Char literals:** `'a'`, `'\n'`, `'\x41'`, `'\''`. A multi-character literal such as `'ab'` becomes a `chr` token with `multi: true` (type `int`) and is never treated as text.
- **Numbers:** digit separators are removed (`1'000` → `1000`). Integer literals carry `{value: BigInt, type}`. The type follows [lex.icon] with 32-bit `int` and LP64 `long`: decimal without a suffix is int → long → long long; hex/octal is int → unsigned → long → unsigned long; then the suffixes u/l/ul/ll/ull. Float literals carry `{value: number, type: 'float'|'double'|'long double'}`, where an `f` suffix rounds the value to float32 (`Math.fround`). **Two literals are equal iff value and type are equal**, so `0xffffffff ≡ 0xFFFFFFFF ≡ 0xffffffffu`, `0.0f ≡ 0.f ≡ 0e0f`, `4 ≢ 4u` and `0 ≢ 0.0f`.
- **Punctuators:** maximal munch, except that `>>` is split into two `>` while a template argument list is open (a `<` opened after a template-name or a known template keyword). `> >` and `>>` lex the same.
- **CUDA profile:** `<<<` and `>>>` are single launch tokens. `<<<` is recognised only when it directly follows an identifier, `>` or `)`. `>>>` is recognised only while a launch is open, so `std::vector<std::vector<std::vector<int>>> v` stays a template.

### 2.5 Parse and canonical printing

A small recursive-descent parser handles statement lists, declarations, function and class definitions, templates, lambdas, range-for, `if`/`for`/`while`, `return` and launch statements. A Pratt expression parser with C++ precedence handles expressions. Anything the parser does not understand becomes an opaque **token run**, compared token by token: no reordering inside, and never an exception.

**Canonical text is a fully parenthesised prefix printing of the tree**, so two different trees can never print the same text. This is the fix for the critique's `(a + b) * c` ≡ `a + b * c` false accept. Examples:
- `int i = blockIdx.x * blockDim.x + threadIdx.x;` → `(decl int i (+ (* blockDim.x blockIdx.x) threadIdx.x))`
- `(row * n + t) * 16 + tx` → `(+ (* 16 (+ t (* n row))) tx)`, which differs from `(+ (* 16 t) (* n row) tx)`.

The printing is internal. Learners never see it.

**Expression types** come from:
- `ctx.sig` parameters;
- `ctx.pre` declarations;
- struct and class members declared in `ctx.prelude` / `ctx.head` and in the snippet itself (including `float x, y;`);
- the key's and the learner's own declarations;
- CUDA builtins: `threadIdx/blockIdx/blockDim/gridDim.{x,y,z}` are `unsigned int`, `warpSize` is `int`;
- literal types; `sizeof` is `size_t`;
- the return-type table `FUNC_TYPES`:
  - `static_cast<T>` / `reinterpret_cast<T>` → T;
  - `.size()` / `.find()` → size_t;
  - `std::accumulate` and `std::inner_product` → type of the init argument;
  - `std::count` → ptrdiff_t;
  - `std::move(x)` → type of x;
  - `make_unique<T>` → `unique_ptr<T>`, `make_shared<T>` → `shared_ptr<T>`;
  - `cuda*` runtime calls → `cudaError_t`;
  - `fmaxf` / `fminf` → float;
  - `__shfl*_sync(m, v, …)` → type of v;
  - `__float2half` → `__half`;
  - `_mm256_*_ps` → `__m256`.

Unknown means **no reordering**. A missing type therefore causes a false reject, never a false accept. That is the safe direction, and the harness lints every free identifier in a key that has no type source.

**Expression rules (exact):**
1. **Linear form for integer `+`/`-`.** A maximal chain of `+`, binary `-` and unary `-` whose operands are all integer types of one width class is flattened into signed terms. The width classes are: ≤32-bit after promotion (int, unsigned, char, short, CUDA builtins, int literals), or 64-bit (size_t, long, ptrdiff_t). Integer-literal terms are folded into one constant (dropped if 0), and terms are sorted by printed form. Exact for modular same-width arithmetic. Mixed widths are never flattened, because the promotion point changes the value. So `(n + 256 - 1)` ≡ `(n + 255)` ≡ `(255 + n)`, and `n - 1 + t` ≡ `n + t - 1`.
2. **Integer `*` chains** of one width class: flatten, fold the literal factors into one constant, sort. `16 * 16` → `256`.
3. **Two-operand commutation for any arithmetic types**, including mixed and floating point: the operands of a single `+`, `*`, `==`, `!=`, `&`, `|` or `^` node are sorted. Commutation of two operands is exact under IEEE and under the usual arithmetic conversions. **Floating-point chains are never re-associated:** `2.0 * n * n * n` is `((2.0*n)*n)*n` and stays different from `n * n * n * 2.0`.
4. **Comparisons:** `a > b` → `b < a`, and `a >= b` → `b <= a`.
5. **`&&` / `||`:** flatten, and sort the operands only if every operand is pure (no call, subscript, deref, assignment or increment). `i < n && x[i] > 0` is never reordered.
6. **Class, template-dependent (`T`) or unknown types are never reordered.** For example, std::string `+` and the cpp_exp_01 generic `a + b` stay as written.
7. Redundant parentheses vanish (tree printing), and `return (x);` → `return x;`.
8. **Commutative calls:** sort the two arguments of `fmaxf`, `fminf`, `fmax`, `fmin`, `_mm256_add_ps` and `_mm256_mul_ps`. `std::max` and `std::min` are not commutative calls: they return the first argument on ties, which changes the result for NaN and ±0.
9. **Compound assignment:** `x op= e` ≡ `x = x op (e)` when `x` is a pure lvalue (an identifier, a member access, or a subscript with a pure index), for `op` in `+ - * / % & | ^ << >>`. The expanded right-hand side is then canonicalised by rules 1-3, so `x[i] = s * x[i]` ≡ `x[i] *= s`.
10. **Increment** (integer x only): as an expression statement or a for-increment, `++x`, `x++`, `x += 1` and `x = x + 1` are all the same. Inside a larger expression (`a[i++]`) they are never touched.

### 2.6 Tolerance rules (C++ profile), in pass order (table order, except P19, which runs before P13)

| Id | Rule | Exactness note / guard |
|---|---|---|
| P1 | Drop `pp` tokens, `using namespace std;`, `using std::X;` and `using namespace nvcuda;` statements. | D11's coverage check runs on the raw tokens before this pass. |
| P2 | Strip `std::` from every qualified name. Strip `nvcuda::` when `using namespace nvcuda;` is in the snippet or `ctx.prelude`. | Both sides are printed unqualified, so `std::size_t` ≡ `size_t`. Coverage is enforced by D11. |
| P3 | Type spelling: `unsigned` → `unsigned int`, `signed` → `int`, `long int` → `long`, `half` → `__half`. Decl-specifiers are sorted into a fixed order with the type name last. Order: storage, `inline`, `constexpr`, `const`, `volatile`, `mutable`, `virtual`, `explicit`, sign and size, then the CUDA qualifiers in profile C. | `const int` ≡ `int const`; `unsigned long` ≡ `long unsigned`. `__launch_bounds__(…)` is **not** a decl-specifier: it stays where it is written. |
| P4 | East/west const: `T const&` → `const T&` and `T const*` → `const T*`, applied only when the `const` comes before the first `*` or `&`. | `T* const` is never moved. A pointer to const and a const pointer stay distinct. |
| P5 | Type traits: `std::X_v<A…>` ≡ `std::X<A…>::value`, and `std::X_t<A…>` ≡ `typename std::X<A…>::type` (with or without `typename`). | Exact by definition in the standard. |
| P6 | Template heads: `class` ≡ `typename` for type parameters. `struct`/`class`: `class X { public: …` ≡ `struct X { …`; an implicit-private `class X { …` → `struct X { private: …`; a redundant leading `public:` in a struct is dropped. Base lists: `class D : public B` ≡ `struct D : B`. | The struct/class pass must not touch `template <class`. |
| P7 | Trailing return types: `auto f(P) -> T` ≡ `T f(P)` for functions. **Lambdas are not covered.** | Exact. |
| P8 | Optional specifiers (D12) are dropped. The one-directional `constexpr` variable rule is applied. | `noexcept`, `override`, `virtual`, `final`, `explicit` and static members are never dropped. |
| P9 | **Learner-added top-level `const`:** on a local variable, or on a by-value parameter of a function the snippet defines, the `const` is dropped when the key's matching declaration has none **and** the name is never written afterwards. A write is: the left-hand side of `=` or a compound operator, an operand of `++`/`--`, an operand of unary `&`, or a bare argument to a call whose parameter type is unknown. | One-directional: if the key has `const`, the learner must too. |
| P10 | **Multi-declarator split:** `T a = 1, *b, c[2];` → one declaration per declarator. Only the decl-specifiers are distributed; `*`, `&` and `[]` stay with their declarator. | Exact. |
| P11 | **Init forms (D13).** Single initialiser on arithmetic, pointer or enum types (including `cudaError_t`, `cudaStream_t`, `cudaEvent_t`): `= e` ≡ `(e)` ≡ `{e}` ≡ `= {e}` → canonical `= e`. Class-type declarations use `init[name]` (classes below). Also applied to member default initialisers and to mem-initialisers of scalar members. **Never:** `auto x = {e}` (an initializer_list), `T x()` (a function), or any multi-argument form without an `init` class. | The gate compiles every generated form (§8.3). |
| P12 | `auto` and placeholders against `decl_types` (D14). Placeholder resolution from `deduce = "D cat"`: `auto` → decay(D); `const auto` → const decay(D); `auto&` → D& (const kept); `const auto&` → const remove_cvref(D)&; `auto&&` → D& for lvalue, otherwise remove_cvref(D). The resolved type must equal `type` after P2-P4 spelling. After the check, both sides print the key's declared type. | Example message: "`auto` makes `s` a `const char*`, not `std::string`". |
| P13 | Braces on single-statement bodies: braces are added to `if`, `else`, `for`, `while` and `if constexpr` bodies. Statements are never merged or split. | Rust's `_dropUnitSemis` is not used. |
| P14 | Expression rules 1-10 (§2.5). | Type-gated. |
| P15 | ostream chains rooted at an expression of type `std::ostream&` (`cout`, `cerr`, `clog`, or a parameter or variable declared `std::ostream&`): a single-character `chr` operand becomes a one-character string; adjacent string-literal operands merge; a final `std::endl` becomes `"\n"`. | `std::endl`'s flush is not graded, and the lesson says so. A multi-character `chr` (`'ab'`) never merges. |
| P16 | `int main(void)` → `int main()`. A trailing `return 0;` / `return EXIT_SUCCESS;` is dropped **only** at the end of a global `main`. | Rust's `_dropReturn` is not used. |
| P17 | Trailing commas are dropped in braced init lists and enum bodies only. In calls and parameter lists they are kept, so they mismatch. | Fixes the Rust normalize false accept. |
| P18 | `free_names` renaming on the printed text (Rust semantics). All lists are empty in v4.3. | |
| P19 | **Guard / early return:** `if (c) return; REST` → `if (!c) { REST }` when the guard is in a `void` function or kernel body, REST runs to the end of that body, and `c` is a single integer comparison. Negation: `>=`↔`<`, `>`↔`<=`, `==`↔`!=`. Key and learner are both normalised to the wrapped form. | Exact for integer comparisons only. Runs in both profiles (it is in `CppEngine.PASSES`, so CUDA inherits it). |

**`init` classes (P11)** for class-type declarations:
- `copy`: everything `direct` admits (`(args)` ≡ `{args}` for any argument count, `= T(args)` ≡ `(args)`, `= T{args}` ≡ `{args}`), plus, for one initialiser, `= e` ≡ `(e)` ≡ `{e}` ≡ `= {e}`.
- `direct`: `(args)` ≡ `{args}`, and `= T(args)` ≡ `(args)`.
- `list`: `{args}` ≡ `= {args}` ≡ `({args})`.

The bank assigns these classes:

| Question | Declaration | Class |
|---|---|---|
| cpp_ama_01 | bays | list |
| cpp_ama_03 | full | copy |
| cpp_exp_02 | layer | copy |
| cpp_exp_03 | owned | copy |
| cpp_exp_05 | table | copy |
| cpp_exp_06 | lock | direct |
| cuda_intro_07 | block | copy |
| cuda_intro_10 | grid | copy |

Every other class-type declaration is exact.

### 2.7 CUDA profile additions (CudaEngine.PASSES, appended after P14)

| Id | Rule |
|---|---|
| C1 | Execution-space and memory qualifiers join the P3 sort, after the other specifiers: `__global__`, `__device__`, `__host__`, `__shared__`, `__constant__`, `__managed__`, `__forceinline__`. `__forceinline__` is also dropped by P8. So `void __global__ k` ≡ `__global__ void k`, `__device__ __host__` ≡ `__host__ __device__`, and `static __constant__` ≡ `__constant__` (namespace-scope static is dropped). |
| C2 | Launch config: trailing default arguments are dropped: `<<<G,B,0>>>`, `<<<G,B,0,0>>>` and `<<<G,B,0,nullptr>>>` → `<<<G,B>>>`. A zero followed by a non-default stream stays (`<<<G,B,0,s>>>`). In launch-config position only, `dim3(e)`, `dim3(e,1)` and `dim3(e,1,1)` → `e`. |
| C3 | dim3 constructor arguments: trailing `1`s are dropped (`dim3(16,16,1)` ≡ `dim3(16,16)`), in declarations (with the `init` class) and in expressions. |
| C4 | `cudaMalloc`, `cudaMallocManaged`, `cudaMallocHost`, `cudaHostAlloc` and `cudaMallocPitch`: a cast on the first argument is dropped (`(void**)&p`, `reinterpret_cast<void**>(&p)` → `&p`). The size argument follows expression rule 3, so `n * sizeof(float)` ≡ `sizeof(float) * n`. |
| C5 | `sizeof(*p)` / `sizeof *p` → `sizeof(T)` when p's type `T*` is known. |
| C6 | **Error-check macros** (closed set: `CUDA_CHECK`, `CHECK_CUDA`, `cudaCheck`, `checkCudaErrors`, `gpuErrchk`, `CUDA_SAFE_CALL`): `M(e)` → `e` when e is a `cuda*` call. `(void)cudaX(…)` → `cudaX(…)`. |
| C7 | **Status capture (one-directional):** `cudaError_t NAME = cudaX(…);` or `auto NAME = cudaX(…);` → `cudaX(…);` when the key's statement at that position has no capture **and** NAME is not used later in the snippet. If the key captures (cuda_ama_02, cuda_intro_06, cuda_ama_05), the learner must too. |
| C8 | (No CUDA-only pass: the guard / early-return rule is P19 in the C++ profile, which CudaEngine inherits. The CUDA questions cuda_ama_01, 07 and 10 depend on it.) |
| C9 | `atomicAdd(&p[0], v)` ≡ `atomicAdd(p, v)`. The same rule applies to `atomicMax`, `atomicMin` and `atomicSub`. |
| C10 | Array bounds in `__shared__` / `__constant__` declarations are folded by expression rule 2 (`16 * 16` → `256`, `32 + 1` → `33`). `extern __shared__ T a[];` stays distinct from every sized form. |
| C11 | `__syncthreads()` is never moved, deduplicated or made optional. `counts` pins how many there are. |

Not equivalent anywhere (each has its own detector message):
- `nullptr` vs `NULL`/`0`;
- `printf` vs `cout`;
- raw `new`/`delete` vs `make_unique`/`make_shared`;
- C-style casts vs named casts;
- `i <= n - 1` vs `i < n`;
- `(n - 1) / B + 1` vs ceil-div (it differs at n = 0);
- `cudaMemcpyDefault` vs an explicit kind;
- `__shfl_down` vs `__shfl_down_sync`;
- `/= 2` vs `>>= 1` (only through `structure_alts`; it is exact only for unsigned or non-negative values);
- `warpSize` vs `32`, and `& 31` vs `% 32` (only through `structure_alts`).

### 2.8 Message catalogue (detectors run in this order; the first that fires wins)

| # | Detector | Fires when | Detail text |
|---|---|---|---|
| 1 | lex | unterminated literal or unbalanced bracket | `unbalanced \`{\`` / `unterminated string` |
| 2 | semicolon | a statement in the key ends with `;` and the learner's matching statement does not | ``missing `;` `` |
| 3 | bare std | D11 | `` `cout` needs `std::` (or `using namespace std;`) `` |
| 4 | multi-char | a `chr` with `multi` in an output chain | `multi-character char literal: text goes in double quotes` |
| 5 | stream dir | `cout >>` / `cin <<` | `` `>>` reads from a stream; output uses `<<` `` |
| 6 | assign-in-cond | `=` at the top level of an if/while condition | `` `=` assigns; compare with `==` `` |
| 7 | decl type | P12 mismatch | `` type of `x` should be `T` `` / `` `auto` makes `x` a `D`, not `T` `` |
| 8 | const | the key has top-level const and the learner lacks it | `` `x` should be `const` `` |
| 9 | const member fn | the key's member function is `const` and the learner's is not | `` member function `f` should be `const` `` |
| 10 | ref param | the key parameter is `const T&` or `T&` and the learner's is by value or non-const | `` parameter `a` should be `const T&` `` |
| 11 | missing return | the key has `return` in a non-void function and the learner has none | `no \`return\`: a non-void function must return a value` |
| 12 | raw new | `new` is present and the key has none | `raw \`new\`: use \`std::make_unique\` / \`std::make_shared\`` |
| 13 | C cast | a C cast where the key uses a named cast | `C-style cast: use \`static_cast\`` (or the key's cast keyword) |
| 14 | kernel return (CUDA) | `__global__` with a non-void return | `a kernel must return void` |
| 15 | launch arity (CUDA) | fewer than 2 config arguments | `a launch needs at least <<<grid, block>>>` |
| 16 | bounds (CUDA) | the key has an `if` comparing the index with n, and the learner has no comparison involving n | `no bounds check: threads past n write out of range` |
| 17 | blockIdx (CUDA) | the key's index uses blockIdx and the learner's does not | `every block computes the same indices` |
| 18 | memcpy order (CUDA) | the first two arguments are swapped relative to the key | `copying to the device puts the device pointer first` (H2D) / `copying to the host puts the host pointer first` (D2H) |
| 19 | bytes (CUDA) | the key's size argument contains `sizeof` and the learner's does not | `size is in bytes: multiply by sizeof(float)` |
| 20 | sync placement (CUDA) | `__syncthreads()` inside a branch whose condition reads threadIdx or a variable derived from it | `__syncthreads() must be reached by every thread in the block` |
| 21 | counts | a `counts` mismatch | ``expected exactly N `__syncthreads()` `` |
| 22 | fallback | anything else | ``structure mismatch: first difference near `…` `` |

For the fallback: align the learner's canonical token stream with the closest key, find the first diverging node, and quote up to 40 characters of **the learner's own raw text** covering that node's source span. Never quote the key.

### 2.9 RustEngine change (D5)

`_grammarLite` (~L12127) and `qa_harness.py` `grammar_lite` (~L1579): replace

```
'structure mismatch\n   your:     ' + … + '\n   expected: ' + truncate(assertion.structure, 80)
```

with

```
'structure mismatch: first difference near `' + <learner span> + '`'
```

The span is computed the same way in both. The simplest exact choice: the shortest prefix of the learner's normalised text that is not a prefix of the canonical key, extended to the next token boundary and truncated to 40 characters. Use the same function in Python and JS. `rust_engine_parity.py` compares detail strings, so a divergence fails loudly. The 17 Rust rejects whose `expect_msg` is "structure mismatch" still match.

---

## 3. Plumbing change list (file → change)

Line numbers are approximate. Search the quoted text.

### 3.1 `src/index.template.html`

**Constants and metadata**
- `TRACKS` (~L1810) → `['python','sql','javascript','rust','cpp','cuda']`, appended only. `TRACKS_SQL_FIRST` → `['sql','python','javascript','rust','cpp','cuda']`, renamed to `TRACKS_DISPLAY` with a `TRACKS_SQL_FIRST` alias kept.
- New `TRACK_META`, with fields `{label, short, engine, scratch, kind}`, plus `requires:{track:'cpp', tier:'intermediate'}` on cuda:

  | Track | label | short | engine | scratch | kind |
  |---|---|---|---|---|---|
  | python | Python | PY | python | true | peer |
  | sql | SQL | SQL | sql | true | peer |
  | javascript | JavaScript | JS | javascript | true | peer |
  | rust | Rust | RS | rust | false | peer |
  | cpp | C++ | C++ | cpp | false | peer |
  | cuda | CUDA | CU | cuda | false | specialization |

- New helpers:
  - `TRACK_ALIASES = {'c++':'cpp', 'cu':'cuda', 'js':'javascript', 'py':'python', 'rs':'rust'}`;
  - `resolveTrack(s)`;
  - `trackLabel(t)`;
  - `trackShort(t)`;
  - `trackUnlocked(state, t)` (D15);
  - `trackLockText(state, t)`, which returns e.g. `"CUDA unlocks after C++ Intermediate (you are on C++ Amateur, 4/10)"`. It reads `getCurrentTier(state,'cpp')` and the count in that tier. Wording when cpp is on intermediate: `"… (C++ Intermediate 7/10)"`.
- Replace the ~49 `track.toUpperCase()` / `t.toUpperCase()` display sites with `trackLabel` or `trackShort`. The prompt stays `cpp> ` / `cuda> `.
- `TAG_VOCAB` (~L1954): add `cpp` and `cuda` (§5).

**Questions**
- `QUESTIONS`: append the `cpp:` and `cuda:` blocks after the Rust END marker, inside their own markers (§2.2), then `/* QUESTIONS_END */` before `};`.
- qids must stay globally unique (`qIndex` is one Map).
- **Rename or reorder none of the existing 200 ids.** LEGACY_4 share-code decode depends on this.

**ShareCode** (~L5571)
- `bank()` is unchanged in form (TRACKS × TIER_ORDER × pool), so N = 300.
- Add a `BANKS` table: `{47: legacy4(), 64: current()}`. `legacy4()` is the same construction restricted to `['python','sql','javascript','rust']`, with its tag recomputed from those 200 ids.
- In decode, look up the bank by body length **before** the existing length check. Unknown length → the existing "wrong length" error.
- A legacy decode returns `{completed: {four tracks}, active, legacy: true}`.
- `bytes[1]` (active track) must be ≤ the table's track count.
- Update the comments ("48 bytes, 64 characters for 300 questions") and the user message ("about 68 characters").
- A v4.3 code pasted into v4.2 fails on length; that cannot be fixed and is acceptable.

**GameState** (~L5726-5914)
- `_defaultState.completed` is built from TRACKS.
- `_normalize` keeps unknown track keys whose value is a plain object of `qid → true`, carried unchanged (forward compatibility).
- Fix the "javascript and rust are kept" comment.
- `importCode` with a `legacy` result replaces the four tracks and the active track, keeps cpp/cuda, empties activity, and prints: "Imported a v4.2 code: SQL, Python, JavaScript and Rust replaced; C++ and CUDA progress on this device kept."
- Totals iterate TRACKS (D16).

**Promotion records**
- `PROMO_SHORT` → derived from `TRACK_META.short`. `padEnd(4)` sites (cmdSprintBoard ~L13470, _dailyBlock ~L13525) become `padEnd(5)`.
- `PROMO_SEEN_RE` (~L5997) is built from TRACKS: `^(${TRACKS.join('|')}):(${TIER_ORDER.join('|')})$|^all:closed$|^all:full$|^cuda:unlocked$`.
  - `reconcile()` adds `all:full` when all six are closed and `cuda:unlocked` when `trackUnlocked(state,'cuda')`. It no longer adds `all:closed`.
  - The regex change ships in the same release that first writes the new keys. Since `mark()` filters through the regex, v4.3 can never write a key it rejects.
- PromoLog / PromoText:
  - compute "N of N tracks" and "of 30 tiers" (`TRACKS.length * TIER_ORDER.length`);
  - "All six tracks closed";
  - plates use `trackLabel` (wide row ~71 of 76 cells) or `trackShort` (narrow).
- **Unlock row:** when `track === 'cpp'` and the crossing reaches `experienced`, the record gets an `unlock` row, `CUDA SPECIALIZATION UNLOCKED · \`start cuda\``, with priority over `most` and `lede2` under the row caps. It is appended to the sr text, so there is one `#sr-live` message.
- `_promote` (~L13797):
  - kind `all` = six tracks closed, gated on seen `all:full`, not `all:closed`;
  - on the cpp→experienced crossing: `PromoSeen.mark('cuda:unlocked')`, `logActivity('unlock','CUDA UNLOCKED')`, then re-render the rails, map and palette.
  - Fix the "first time all four are closed" comment.
  - The activity log says "ALL TRACKS MASTERED".

**Achievements** (~L6478)
- `all_clear`: keeps its id; label "Original four"; desc "Clear every SQL, Python, JavaScript and Rust question"; derive: those four closed.
- New:
  - `full_clear`: label `'All ' + totalAuthored`; derive `totalCompleted >= totalAuthored`.
  - `cuda_unlocked`: label "Specialist"; derive `trackUnlocked(s,'cuda')`.
  - `cpp_closed` and `cuda_closed`: label "C++ closed" / "CUDA closed".
- `daily_all`: desc "every open track". The check is `dailyCount >= openTrackCountThatDay`, passed in `ctx.practice` by `_dailyCredit`.
- All new derives are O(tracks); `reconcile` grants them silently at boot and after import.

**Practice pools**
- `unlockedPool` (~L6553) returns `[]` when `!trackUnlocked`.
- `DailyLog.pick` returns `null` for a locked track and never stores a pick for it.
- `_dailyBlock` row for locked cuda: `LOCKED · C++ Intermediate n/10`.
- Bare `daily` skips locked tracks. "Open:" lists and counts use open tracks. Text: "every open drill" instead of "All four …".
- The heat glyph level is `Math.ceil(n / open * 4)`.

**Learning**
- `LearnLog` cap comment "200" → 300. `due()` is unchanged; it covers cleared items only, and the sticky rule keeps them reachable.

**Entry points.** Every path into a track goes through `cmdStart`, which is the **single gate**:
- When `!trackUnlocked(state, track)`, print `CUDA is a specialization. ${trackLockText}. Type \`start cpp\`.` and change no state.
- review, sprint, daily and the `[data-track]` button delegation all funnel through it.
- `cmdGoto` previews a locked cuda question with "Locked: CUDA opens after C++ Intermediate" and does not enter it.
- Boot resume: if the saved track is cuda and locked, say so and suggest `start cpp`.

**Scratch** (D29)
- `cmdScratch` / `_scratchRun` / `cmdScratchHelp` / the palette (~L8968, ~L9061) gate on `TRACK_META[t].scratch`.
- One message for rust, cpp and cuda. Keep the Rust wording engine_regress L1776 matches, or update that test in the same change.

**Commands and help**
- `_tryMetaCommand` (~L12825): resolve aliases, and add `reveal` (§4). `cmdHelp`, `cmdInTrackHelp`, `cmdStatus`, `cmdTopics`, `cmdSprint`, `cmdRank` and `cmdReset` take usage strings and loops from TRACK_META.
- Help adds: "cuda: specialization, unlocks after C++ Intermediate", "scratch: SQL, Python, JavaScript (Rust, C++ and CUDA are pattern-graded; no compiler in the page)", and `reveal`.
- `cmdReset` loops over TRACKS with `trackShort`.
- `cmdShare` follows the list.

**Boot**
- Overlay rows add `C++ / CUDA GRADER` (reads `app.engines.cpp.ready`, always true).
- Footer engines: `python · sql · js · pattern (rust, c++, cuda)`.
- Banners: v4.3.0, and the "still work" list is built from TRACK_META.
- `<head>` meta, og and twitter descriptions: "six tracks (SQL, Python, JavaScript, Rust, C++ and a CUDA specialization), 300 graded questions". No hardware claims.

**`window.__ghost`** exports `CppEngine`, `CudaEngine`, `TRACKS`, `TRACK_META`, `trackUnlocked` and `ShareCode`.

**UI layout**

- **Start rows** (q-card ~L1514, `#start-bar` ~L1565, empty state ~L10049): one helper `renderStartRow(container)` builds the row from `TRACKS_DISPLAY`.
  - Locked cuda: `aria-disabled="true"`, `title=trackLockText`. The click still goes to `cmdStart`.
  - At ≤600px, use short labels (`SQL PY JS RS C++ CUDA`), `min-width: 40px` and `flex-wrap: wrap`, replacing the `.action-bar > .start-row { flex-wrap: nowrap }` rule.
- **Watchlist / left rail** (`renderLeftRail` ~L9972):
  - The active track keeps its full five-tier block. Every other track is one ~18px row: label, five state pips and `INT 4/10`.
  - **Every row keeps a `.track-block[data-track=…] .progress-bar-fill` element**, because GhostFX `onGraded` (~L7976) animates it.
  - Locked cuda row: dimmed, `CUDA LOCKED · C++ INT 7/10`.
  - A row click runs `start <t>`.
- **Mission map** (`MAP_TRACKS`/`MAP_LABEL` ~L8454, CSS `.mmap*` ~L1030):
  - Two stacked bands of 3 tracks × 5 tiers × 10 rows. Band 1 is the current first three in their current order; band 2 is rust, cpp, cuda.
  - CSS `grid-template-columns: repeat(var(--map-cols), …)`, replacing the hard-coded `repeat(4)`.
  - Headers come from `trackShort`.
  - `_mapCells` is 20 rows × 15 columns, so ArrowDown from band 1 row 10 moves to band 2 row 1. Home/End are per row; Ctrl+Home/End go to the grid corners.
  - aria-label: computed, "Mission map: 300 questions in two bands".
  - Every cuda cell is `locked` while CUDA is locked, with the band caption "CUDA unlocks after C++ Intermediate (7/10)".
  - `#mmap-total` initial text is empty until `renderMap`.
- **Practice panel:** the daily grid is `repeat(3)` (two rows of three). The locked CU button is aria-disabled, labelled `CU LOCKED`. Heat titles read "n of <open>". The sprint-best list has six rows.
- **Topics:** buttons are generated from `TRACKS_DISPLAY` (six at ~32px, 11px mono). CU stays selectable.
- **Ticker** (`renderTicker` ~L10107): one item per track (`C++ INT 4/10 · 14/50`; locked: `CUDA LOCKED · C++ INT 7/10`) plus the 5 activity items. Guard `(QUESTIONS[t] && QUESTIONS[t][ti]) || []`.
- **Palette:** `start/sprint/daily cuda` stay listed while locked, with the lock text as their description. Scratch entries for the pattern tracks read "Not available: graded by pattern match". `reveal` is listed in-track when unlocked.
- **Promo stamp:** "N of N tracks". Plates use `trackShort`. Optional small `CUDA UNLOCKED` plate.

### 3.2 `build.py`

- `TRACKS` (L79) gets `cpp` and `cuda` appended. The template compare (L1175) and the TAG_VOCAB compare (L841) follow.
- `QID_TRACK_PREFIX` (L810) adds `'cpp_':'cpp', 'cuda_':'cuda'`.
- The `warn_question_tags_and_hints` end becomes `QUESTIONS_END` (fallback: the last `*_QUESTIONS_END`) instead of `RUST_QS_END` (L853).
- New markers `CPP_QS_BEGIN/END` and `CUDA_QS_BEGIN/END`. No CPP/CUDA grader-tag sets (D10).
- New lint `warn_pattern_question_shape`, for cpp/cuda:
  - `ctx` present with a valid kind;
  - `assertion.type == 'pattern'`;
  - `structure` and `structure_alts` are strings;
  - `decl_types` is present (an object; it may be empty);
  - no identifiers in the block (`json.loads` of the block must succeed).
- Tag parser (D28):
  - Remove the legacy branch from `render_inline` (`RE_OPEN_TAG_LEGACY` stays only for `--migrate-tags` and the prose-only lint).
  - `RE_OPEN_TAG_V310` → `(?<!<)<<([a-z]+)>>(?!>)`, and the closer similarly.
  - In code lines, an unknown name is literal text; in prose it stays an error.
  - `warn_legacy_tag_usage` skips 4-space code lines.
  - Fix the comment claiming no track produces `<<`.
- New `--check` lint for cpp/cuda content code blocks: a `<<<` launch written without a comma (`<<<n>>>`), and unspaced `a<<b>>c`. Both are warnings.
- Content: `src/content/cpp/` and `src/content/cuda/` with `cheatsheet.md` and `tier-introductory.md` … `tier-master.md`. The per-track word-count prints loop over TRACKS. Fix the `extract_valid_qids` docstring.
- **Probe cases to add as a build self-test** (`python3 build.py --selftest-tags`). Each code line must render without error, with literal text preserved:
  - `sdata[tid] += sdata[tid + s];`
  - `float v = buf[dim];`
  - `auto f = [scale](float x) { return x * scale; };`
  - `[[nodiscard]] int f();`
  - `int s = a<<b>>c;`
  - `fill<<<blocks, threads>>>(out, n);`
  - `k<<<n>>>(x);`
  - `[warp 0] [warp 1]`

  `x[red] = 0;` and `y[dim] = 1;` in a code line also render literally. A prose line `[red]warning[/]` must still be a build error (legacy tag).

### 3.3 Other files

- `sw.js`: bump `CACHE` to `ghost-training-v4.3.0`. Nothing else changes.
- `theme-boot.js`, workers and `grade-helpers.js`: no change.
- `README.md`:
  - six tracks and 300 questions;
  - CUDA described as a specialization;
  - table rows: C++ (pattern match, C++17) and CUDA (pattern match, Ampere-era sm_80 baseline, no GPU execution);
  - scratch is SQL/Python/JS only;
  - commands, CI and the tree;
  - badge.
- `CLAUDE.md`:
  - current state v4.3;
  - Commands (new tests);
  - Build pipeline (six content dirs, markers, D28);
  - content model (cpp/cuda fields: `ctx`, `decl_types`, `init`, `structure_alts`, `counts`, `reveal_why`; no grader_tags);
  - Execution engines (CppEngine/CudaEngine);
  - Persistence (TRACK gating rule, seen keys `cuda:unlocked`/`all:full` with reset cleared and import reconcile, legacy share decode, bitset of 300);
  - reveal in "Commands";
  - six version sites.
- `PROMPTS.md`: renumber the v4.1 section to v4.3 and append a handoff note listing the deviations: D3, D4, D6, D7, D10, D15, D20.
- `CHANGELOG.md`: v4.3.0 entry with md5s for six bundles.
- Assets: regenerate `og.png`, `docs/screenshots/first-screen.png` and `mobile.png` after the UI lands.

### 3.4 Persistence, migration, downgrade

- `ghostTerminal.state` v4: no migration step (D19).
- No new `ghost.*` keys. Reset and import rules for the new seen keys:

  | Seen key | reset | import |
  |---|---|---|
  | `cuda:unlocked` | cleared | `reconcile` |
  | `all:full` | cleared | `reconcile` |

- `ghost.learn.v1`, `ghost.promo.log.v1`, `ghost.sprint.v1` and `ghost.daily.v1` follow TRACKS and qIndex automatically.
- **Downgrade note** (goes in CHANGELOG). A stale v4.2 page, from the offline SW copy or a tab left open across the deploy:
  - drops cpp/cuda completions and their entries in learn, promo.log, daily and sprint when it saves;
  - its `PromoSeen.list()` returns `[]` when it sees `all:full` or `cuda:unlocked`, so it silently re-marks its own tiers and rewrites the list without cpp/cuda keys.
  - Risk is low because the HTML is network-first. It cannot be fixed retroactively.

---

## 4. Canonical-reveal design

### 4.1 Prerequisite: feedback never prints a key
- §2.9 (Rust) and §2.8 detector 22 (C++/CUDA).
- New harness guarantee, the **feedback-leak check** (pattern_qa for cpp/cuda; a new mode in `qa_harness.py` for Rust): for every qa reject, corpus case and fuzz input, the detail must not contain the whitespace-stripped structure, any structure_alt or any accept.

### 4.2 Unlock
- `this._missPos`: a session `Map`, keyed like `_hintPos` (`(review ? 'r:' : '') + qid`). It is incremented on each **graded incorrect** submit (blank submits never count) and cleared where `_hintPos` is cleared (exit, reset, each review round). It is never persisted.
- Available when the track's engine is `rust`, `cpp` or `cuda`, the count is ≥ 3, and the mode is not `sprint`.
- After the 3rd miss the incorrect path prints one dim line: ``Stuck? `reveal` shows a canonical answer (counts as a full hint).``
- `hint` past rung 3 says "That was the last hint." and, when unlocked, adds ``` `reveal` shows a canonical answer.```
- Before unlock, `reveal` answers: ``reveal unlocks after 3 tries on this question (1 of 3 so far). Try `hint`.`` It changes nothing.
- In sprint: `reveal is off during a sprint; \`skip\` moves on.`

### 4.3 Output (terminal only, via `writeWrapped`; never innerHTML; one `announce()`)

```
CANONICAL ANSWER
  <assertion.structure, printed verbatim, multi-line preserved>
WHY
  <q.reveal_why ?? hintLadder(q)[1]>
Type it yourself: submitting still counts, and this item comes back for review.
```

The input buffer is not auto-filled. A REVEAL button appears beside HINT only when unlocked.

### 4.4 Records
- Reveal calls `LearnLog.hint(qid, 3)` (the maximum h) and `PromoLog.hint(track, tier, qid)`. Existing semantics then give:
  - exclusion from no-hint achievements;
  - item state "hint";
  - "with hint" in the promotion record;
  - a spaced-review queue entry when the item is cleared (h ≥ 2).
- A clear after reveal still counts toward the tier gate.
- In review, `r.h` becomes 3, so the round cannot pass and the item is requeued, with no new code.
- In daily, it counts as a hint.
- No new field and no new storage (D20).

### 4.5 Command plumbing
- `reveal` is an exact-word in-track meta-command via `_tryMetaCommand`. It appears in in-track help, the Ctrl+K palette (in-track, when available) and Tab completion. It is added to the engine_regress "no answer key is a meta-command" list.

### 4.6 Leak guarantees (answer_leak.mjs)
- (a) `reveal_why` text and its backtick spans are graded against every question of the track, like hints, and must pass none.
- (b) Each question's `structure` (the revealed text) must pass its own question and **no other** question in the track.
- (c) Lessons and hints are graded by the extracted CppEngine and CudaEngine. CUDA lesson blocks are also graded against C++ questions.

---

## 5. TAG_VOCAB (JSON, goes in the template's `TAG_VOCAB`)

```json
"cpp":  ["variables-types", "io", "control-flow", "functions", "containers", "strings", "references", "algorithms", "lambdas", "classes", "operators", "raii", "templates", "smart-pointers", "move-semantics", "compile-time", "memory-layout", "performance"],
"cuda": ["kernels", "thread-indexing", "launch-config", "memory-management", "error-handling", "memory-spaces", "synchronization", "tiling", "coalescing", "warps", "streams-events", "atomics-reductions", "tensor-cores", "performance"]
```

Every tag is used by at least 2 questions, and every question has 1-3 tags. `gen.py` validated this on the bank below.

---

## 6. Question bank

### 6.1 Field mapping (bank → template)

| Bank field | Template field |
|---|---|
| `id`, `tags`, `prompt`, `hints` | same |
| `tier` | the array the question sits in (`introductory` … `master`) |
| `canonical` | `assertion.structure` |
| `accept` | `qa.accept` (prepend `canonical` too, as Rust does) |
| `grading.structure_alts` | `assertion.structure_alts` (also included in `qa.accept`) |
| `grading.required` / `counts` / `init` | `assertion.required` / `counts` / `init` |
| `grading.gate_flags` | top-level `gate_flags` |
| `reject[].input` | `qa.reject[].input` |
| `reject[].why` | `qa.reject[].intentional` when `compiles` is true. Otherwise it is documentation; the implementer writes `expect_msg` from §2.8. |
| `reject[].compiles` | **Measured**: g132 for C++ (adjusted for `-Werror=return-type`), nvcc 12.0.1 for CUDA. Re-derived in Phase C. Items with `"new": true` were not compiled; their `compiles` value is the author's prediction. |
| `ctx` | `ctx` (§2.2) |
| `decl_types` | **Authored in Phase A**: one entry per declaration in `canonical` (§2.2). The gate verifies them. |

### 6.2 Changes relative to the CURRICULUM draft (all applied in the JSON)

**Dropped accepts** (unreachable by the rules and not worth an alternate, or contradicting the prompt):
- cpp_ama_01 CTAD `std::vector bays{…}`
- cpp_ama_02 `insert(end, 7)`
- cpp_ama_08 `std::begin(losses)`
- cpp_ama_09 `one_hot(num_classes)` and `.at(label)` (the prompt fixes the (count, value) constructor and the index)
- cpp_ama_10 `find(",")`
- cpp_int_05 `.at()`
- cpp_int_07 the two-statement body (the prompt says one return statement)
- cpp_exp_06 CTAD `std::lock_guard lock(m)`
- cpp_exp_08 `insert`
- cpp_exp_10 `[=]` (the prompt fixes `[lr]`; now an intentional reject)
- cpp_mas_02 `4u`
- cpp_mas_05 `std::array` member
- cpp_mas_07 `auto … = std::vector<float>()`
- cpp_mas_10 `cbegin` and `static_cast` wrapper
- cuda_int_02 `*(in + i)`
- cuda_ama_08 `max`
- cuda_exp_04 `0u`
- cuda_exp_07 both omitted-default forms (the prompt spells `0, 0`)
- cuda_exp_09 `= 0`
- cuda_exp_10 C-style cast (now an intentional reject; the prompt now says reinterpret_cast, consistent with cpp_intro_09 r3)
- cuda_mas_01 `warpSize / 2`
- cuda_mas_07 the double-cast form
- cuda_mas_09 the width argument `, 32`
- cuda_mas_10 `max`

**Kept as `structure_alts`:** 30 whole alternates (20 C++, 10 CUDA), listed per question under `grading.structure_alts`. Examples: `>>= 1` halving, `& 31`/`>> 5`, `warpSize`, `emplace_back`, `explicit`, `-> float` lambdas, `T()`, `cbegin`, distributed CHW, the `vsum` statement, `if (err)`, `s{}`/`= nullptr` streams, `ms{}`.
- `std::max(x, 0.0f)` (cpp_int_09) is an alternate, not a rule: `std::max` is not commutative for NaN, and the question accepts that.

**Every other accept is reached by a named rule:**
- P9: `const` locals and params;
- P11/P12: init and auto;
- P13: braces;
- expression rules 1-10: reorders, compound assignment, `++`;
- P15: endl, `'('`/`"("`;
- P7: trailing return;
- P5: traits;
- P6: class/typename, struct/class;
- P19 and C2-C7 for CUDA.

`pattern_qa.mjs` fails any accept that no rule or alternate reaches. In that case the fix is the engine, not a new alternate, unless the accept is genuinely outside the rules.

**Added rejects** (false accepts found by the critique or the new rules; `"new": true`, compile status predicted):
- cpp_ama_03 reversed concatenation (class types never reorder)
- cpp_mas_01 and cuda_intro_05 `n + tile - 1 / tile` (precedence; proves tree printing)
- cuda_int_06 `(row * n + t) * 16 + tx` (the critique's regrouping false accept)
- cpp_exp_10 `[=]`
- cuda_exp_10 C cast

The existing cuda_mas_07 r2 (`n * n * n * 2.0`) and cpp_mas_06 r2 are now rejected by rule (float chains are never re-associated; tree printing), not by sort luck.

**Prompt change:** cuda_exp_10 now names `reinterpret_cast`.

**`intentional` adjustments:** cpp_intro_05 r1, cpp_intro_06 r1, cpp_int_03 r3, cpp_int_08 r3 and cpp_int_10 r2 have `"compiles": false` under `-Werror=return-type` (D24).

**Bank counts:**

| Track | Questions | Extra accepts | structure_alts | Rejects | Compiling rejects |
|---|---|---|---|---|---|
| C++ | 50 | 167 | 20 | 153 | 90 |
| CUDA | 50 | 147 | 10 | 153 | 105 |

**`ctx` notes:**
- cpp_mas_08 adds `-mavx2` (`gate_flags`).
- cuda_mas_04 to 06 have `using namespace nvcuda;` in `ctx.prelude`.
- The gate's standard header prelude (§8.3) supplies every header.

**Hints:** every hint is authored to the house rules: nudge ≤120, concept ≤220, near-miss ≤260, the near-miss on different names or data, and no passing answer. Lengths, rung-3 spans (whitespace-stripped) and canonical-in-hint were checked mechanically against every canonical, accept and alternate in the track. `answer_leak.mjs` is the final judge, because it grades the spans with the real engine.

### 6.3 The bank (one question per line)

```json
{
 "cpp": [
  {"id": "cpp_intro_01", "tier": "introductory", "tags": ["variables-types"], "prompt": "Declare an int variable named bay_count and initialize it to 4.", "canonical": "int bay_count = 4;", "accept": ["int bay_count{4};", "int bay_count = {4};", "int bay_count(4);", "auto bay_count = 4;"], "reject": [{"input": "bay_count = 4;", "why": "no type: not a declaration", "compiles": false}, {"input": "int bay_count = 4", "why": "missing ;", "compiles": false}, {"input": "double bay_count = 4;", "why": "wrong type; the prompt asks for int", "compiles": true}], "hints": ["A declaration needs a type before the name and a semicolon at the end.", "C++ declares with type name = value;. int holds whole numbers, and the type is fixed at compile time, so it comes first. See the Introductory concepts.", "`int lift_count = 2;` declares a different counter with a different start. Use the prompt's name and value."], "ctx": {"kind": "fn", "sig": "void _q()"}},
  {"id": "cpp_intro_02", "tier": "introductory", "tags": ["variables-types"], "prompt": "Declare a double named tax_rate equal to 0.08 that the rest of the program cannot change.", "canonical": "const double tax_rate = 0.08;", "accept": ["double const tax_rate = 0.08;", "const double tax_rate{0.08};", "constexpr double tax_rate = 0.08;", "const auto tax_rate = 0.08;"], "reject": [{"input": "double tax_rate = 0.08;", "why": "not const: can be reassigned", "compiles": true}, {"input": "const float tax_rate = 0.08f;", "why": "float, not double", "compiles": true}, {"input": "const tax_rate = 0.08;", "why": "no type (implicit int is not C++)", "compiles": false}], "hints": ["Something must stop later code from assigning to tax_rate. Which qualifier does that?", "const in front of a type makes the variable read-only after initialisation, so it must be initialised where it is declared. A literal with a decimal point is a double.", "`const int max_bays = 6;` is a read-only int. You need a read-only double with the prompt's name and value."], "ctx": {"kind": "fn", "sig": "void _q()"}, "grading": {"required": ["const"]}},
  {"id": "cpp_intro_03", "tier": "introductory", "tags": ["io"], "prompt": "Print Shop open followed by a newline using std::cout.", "canonical": "std::cout << \"Shop open\\n\";", "accept": ["std::cout << \"Shop open\" << '\\n';", "std::cout << \"Shop open\" << std::endl;", "std::cout << \"Shop open\" << \"\\n\";", "std::cout<<\"Shop open\\n\";"], "reject": [{"input": "std::cout << 'Shop open\\n';", "why": "single quotes make a multi-character char literal, not a string", "compiles": true}, {"input": "std::cout >> \"Shop open\\n\";", "why": ">> is extraction (input)", "compiles": false}, {"input": "std::cout << \"Shop open\";", "why": "no newline", "compiles": true}], "hints": ["std::cout takes text through the insertion operator. Which way do the angle brackets point?", "<< pushes a value into an output stream. Text goes in double quotes, and \\n inside it ends the line. Single quotes hold exactly one character.", "`std::cout << \"Bay closed\\n\";` prints a different message. Print the prompt's text instead."], "ctx": {"kind": "fn", "sig": "void _q()"}},
  {"id": "cpp_intro_04", "tier": "introductory", "tags": ["io"], "prompt": "Given int bay, print Bay , then the value of bay, then a newline, in one std::cout statement (for bay = 3 the output is Bay 3).", "canonical": "std::cout << \"Bay \" << bay << '\\n';", "accept": ["std::cout << \"Bay \" << bay << \"\\n\";", "std::cout << \"Bay \" << bay << std::endl;", "std::cout<<\"Bay \"<<bay<<'\\n';"], "reject": [{"input": "std::cout << \"Bay \" + bay << '\\n';", "why": "+ on a string literal and an int is pointer arithmetic, not concatenation", "compiles": true}, {"input": "std::cout << \"Bay\" << bay << '\\n';", "why": "no space: prints Bay3", "compiles": true}, {"input": "std::cout << \"Bay \" << bay;", "why": "no newline", "compiles": true}], "hints": ["Chain three pieces with <<: some text, the variable, then a newline. Watch the space inside the quotes.", "Each << sends one value and numbers are formatted for you. + between a string literal and an int is pointer arithmetic, not joining, so chain the pieces instead.", "`std::cout << \"Lift \" << lift << '\\n';` prints Lift 2 when lift is 2. Your label and variable come from the prompt."], "ctx": {"kind": "fn", "sig": "void _q(int bay)"}},
  {"id": "cpp_intro_05", "tier": "introductory", "tags": ["functions"], "prompt": "Define a function named square that takes an int x and returns x * x.", "canonical": "int square(int x) { return x * x; }", "accept": ["int square(int x) {\n    return x * x;\n}", "int square(const int x) { return x * x; }", "auto square(int x) -> int { return x * x; }", "int square(int x){return x*x;}"], "reject": [{"input": "int square(int x) { x * x; }", "why": "no return statement: undefined behaviour", "compiles": false}, {"input": "square(int x) { return x * x; }", "why": "no return type", "compiles": false}, {"input": "int square(int x) { return x ^ 2; }", "why": "^ is bitwise XOR, not a power", "compiles": true}], "hints": ["A function needs a return type, a parameter list and a return statement.", "int name(int p) { return expr; }: the type before the name is what comes back. Falling off the end of a non-void function is undefined behaviour, and ^ is XOR, not a power.", "`int cube(int v) { return v * v * v; }` returns v cubed. Yours squares a parameter named x."], "ctx": {"kind": "item"}},
  {"id": "cpp_intro_06", "tier": "introductory", "tags": ["functions", "io"], "prompt": "Define a function named print_total that takes an int total, prints Total: , the value and a newline with std::cout, and returns nothing.", "canonical": "void print_total(int total) { std::cout << \"Total: \" << total << '\\n'; }", "accept": ["void print_total(int total) { std::cout << \"Total: \" << total << \"\\n\"; }", "void print_total(int total) { std::cout << \"Total: \" << total << std::endl; }", "void print_total(int total) {\n    std::cout << \"Total: \" << total << '\\n';\n}"], "reject": [{"input": "int print_total(int total) { std::cout << \"Total: \" << total << '\\n'; }", "why": "declares an int result it never returns", "compiles": false}, {"input": "void print_total(total) { std::cout << \"Total: \" << total << '\\n'; }", "why": "parameter has no type", "compiles": false}, {"input": "void print_total(int total) { return std::cout << \"Total: \" << total << '\\n'; }", "why": "returns a value from a void function", "compiles": false}], "hints": ["A function that only prints gives nothing back. Which return type says that?", "void means no return value. The body can still print with std::cout, and no return statement is needed.", "`void print_bay(int bay) { std::cout << \"Bay: \" << bay << '\\n'; }` prints a bay number. Use the prompt's function name, parameter and label."], "ctx": {"kind": "item"}},
  {"id": "cpp_intro_07", "tier": "introductory", "tags": ["variables-types", "control-flow"], "prompt": "Given int stock, declare a bool named in_stock that is true when stock is greater than 0.", "canonical": "bool in_stock = stock > 0;", "accept": ["bool in_stock = (stock > 0);", "bool in_stock{stock > 0};", "const bool in_stock = stock > 0;", "auto in_stock = stock > 0;"], "reject": [{"input": "bool in_stock = stock >= 0;", "why": "true for 0 too", "compiles": true}, {"input": "bool in_stock = stock > 0", "why": "missing ;", "compiles": false}, {"input": "bool in_stock = if (stock > 0);", "why": "if is a statement, not an expression", "compiles": false}], "hints": ["A comparison already produces true or false. Store it directly.", "Relational operators return bool, so bool b = x > y; needs no if. > excludes the boundary value; >= includes it.", "`bool sold_out = stock == 0;` is true only at zero. Yours is true for any positive stock."], "ctx": {"kind": "fn", "sig": "void _q(int stock)"}},
  {"id": "cpp_intro_08", "tier": "introductory", "tags": ["control-flow"], "prompt": "Given int n and int total (already 0), add every integer from 0 up to n - 1 to total with a classic for loop over int i.", "canonical": "for (int i = 0; i < n; ++i) { total += i; }", "accept": ["for (int i = 0; i < n; i++) { total += i; }", "for (int i = 0; i < n; ++i) total += i;", "for (int i = 0; i < n; ++i) {\n    total = total + i;\n}", "for(int i=0;i<n;++i){total+=i;}"], "reject": [{"input": "for (int i = 0; i <= n; ++i) total += i;", "why": "off by one: also adds n", "compiles": true}, {"input": "for (i = 0; i < n; ++i) total += i;", "why": "i is never declared", "compiles": false}, {"input": "for (int i = 0, i < n, ++i) total += i;", "why": "for clauses are separated by ;", "compiles": false}], "hints": ["A classic for loop has three parts separated by semicolons: start, condition, step.", "for (int i = 0; i < n; ++i) visits 0 to n - 1. Declaring the counter in the header scopes it to the loop. <= n would go one step too far.", "`for (int k = 1; k <= m; ++k) sum += k;` adds 1 to m into sum. Yours starts at 0, stops before n and uses i and total."], "ctx": {"kind": "fn", "sig": "void _q(int n, int total)"}},
  {"id": "cpp_intro_09", "tier": "introductory", "tags": ["variables-types"], "prompt": "Given int done and int total, declare a double named ratio equal to done divided by total as real (not integer) division: apply static_cast<double> to done.", "canonical": "double ratio = static_cast<double>(done) / total;", "accept": ["auto ratio = static_cast<double>(done) / total;", "double ratio{static_cast<double>(done) / total};", "const double ratio = static_cast<double>(done) / total;", "double ratio = static_cast<double>(done) / static_cast<double>(total);"], "reject": [{"input": "double ratio = done / total;", "why": "integer division happens before the conversion", "compiles": true}, {"input": "double ratio = static_cast<double>(done / total);", "why": "casts after the integer division", "compiles": true}, {"input": "double ratio = (double)done / total;", "why": "C-style cast; the prompt asks for static_cast", "compiles": true}], "hints": ["int divided by int truncates. Convert one operand before the division happens.", "If either operand is a double the division is real. static_cast<double>(x) converts explicitly; casting the result of an int division is too late, the fraction is already gone.", "`double avg = static_cast<double>(sum) / count;` divides as doubles. Use the prompt's names and cast the numerator."], "ctx": {"kind": "fn", "sig": "void _q(int done, int total)"}, "grading": {"structure_alts": ["double ratio = static_cast<double>(done) / static_cast<double>(total);"], "required": ["static_cast<double>"]}},
  {"id": "cpp_intro_10", "tier": "introductory", "tags": ["functions", "control-flow"], "prompt": "Define a function named max_of that takes two ints a and b and returns the larger one, using the conditional operator ?: (not std::max).", "canonical": "int max_of(int a, int b) { return a > b ? a : b; }", "accept": ["int max_of(int a, int b) { return (a > b) ? a : b; }", "int max_of(int a, int b) { return a >= b ? a : b; }", "int max_of(int a, int b) {\n    return a > b ? a : b;\n}", "int max_of(const int a, const int b) { return a > b ? a : b; }"], "reject": [{"input": "int max_of(int a, int b) { return a > b ? b : a; }", "why": "returns the smaller value", "compiles": true}, {"input": "int max_of(int a, int b) { return std::max(a, b); }", "why": "the prompt asks for ?:", "compiles": true}, {"input": "int max_of(int a, b) { return a > b ? a : b; }", "why": "every parameter needs its own type", "compiles": false}], "hints": ["The conditional operator picks one of two values: condition ? if_true : if_false.", "c ? a : b is an expression, so it can be returned directly. The first result is chosen when the condition holds, so the order of the two results matters.", "`int min_of(int a, int b) { return a < b ? a : b; }` returns the smaller value. You want the larger one, under the prompt's name."], "ctx": {"kind": "item"}, "grading": {"structure_alts": ["int max_of(int a, int b) { return a >= b ? a : b; }"]}},
  {"id": "cpp_ama_01", "tier": "amateur", "tags": ["containers"], "prompt": "Declare a std::vector<int> named bays holding 1, 2 and 3, using an initializer list.", "canonical": "std::vector<int> bays = {1, 2, 3};", "accept": ["std::vector<int> bays{1, 2, 3};", "std::vector<int> bays({1, 2, 3});", "std::vector<int> bays = { 1, 2, 3 };"], "reject": [{"input": "std::vector<int> bays(1, 2, 3);", "why": "parentheses call a constructor; there is no (int, int, int) one", "compiles": false}, {"input": "int bays[] = {1, 2, 3};", "why": "a C array, not a std::vector", "compiles": true}, {"input": "std::vector<int> bays = [1, 2, 3];", "why": "[ ] is not a list literal in C++", "compiles": false}], "hints": ["std::vector names its element type in angle brackets. A braced list gives the starting elements.", "std::vector<int> v = {...}; uses the initializer-list constructor. Parentheses mean something else: (3, 0) is three zeros, not the values 3 and 0.", "`std::vector<int> lanes = {4, 5};` starts with two lanes. Yours has three values and the prompt's name."], "ctx": {"kind": "fn", "sig": "void _q()"}, "grading": {"init": {"bays": "list"}}},
  {"id": "cpp_ama_02", "tier": "amateur", "tags": ["containers"], "prompt": "Given std::vector<int>& queue, append the value 7 to its end.", "canonical": "queue.push_back(7);", "accept": ["queue.emplace_back(7);", "queue.push_back( 7 );"], "reject": [{"input": "queue.push(7);", "why": "std::vector has no push", "compiles": false}, {"input": "queue.append(7);", "why": "std::vector has no append", "compiles": false}, {"input": "queue.insert(queue.begin(), 7);", "why": "inserts at the front", "compiles": true}], "hints": ["Vectors grow at the back. Which member function appends one element?", "push_back(v) adds v after the last element and grows the storage when needed. std::vector has no push or append member.", "`ids.push_back(42);` appends 42 to ids. Append the prompt's value to queue."], "ctx": {"kind": "fn", "sig": "void _q(std::vector<int>& queue)"}, "grading": {"structure_alts": ["queue.emplace_back(7);"]}},
  {"id": "cpp_ama_03", "tier": "amateur", "tags": ["strings"], "prompt": "Given std::string first and std::string last, declare a std::string named full holding first, one space, then last.", "canonical": "std::string full = first + \" \" + last;", "accept": ["auto full = first + \" \" + last;", "std::string full = first + ' ' + last;", "std::string full{first + \" \" + last};", "const std::string full = first + \" \" + last;"], "reject": [{"input": "std::string full = first + last;", "why": "no space between the parts", "compiles": true}, {"input": "std::string full = first, \" \", last;", "why": "commas do not concatenate", "compiles": false}, {"input": "const char* full = first + \" \" + last;", "why": "the sum is a std::string, not a char pointer", "compiles": false}, {"input": "std::string full = last + \" \" + first;", "why": "concatenation order is output order: prints last first", "compiles": true, "new": true}], "hints": ["std::string supports +. Remember the space between the two parts.", "Adding a std::string and a literal gives a new std::string, left to right. Two bare literals cannot be added, so keep a std::string on the left of the first +.", "`std::string label = make + \"-\" + model;` joins two strings with a dash. You want first, a space, then last, stored in full."], "ctx": {"kind": "fn", "sig": "void _q(std::string first, std::string last)"}, "grading": {"structure_alts": ["std::string full = first + ' ' + last;"], "init": {"full": "copy"}}},
  {"id": "cpp_ama_04", "tier": "amateur", "tags": ["containers", "references", "control-flow"], "prompt": "Given const std::vector<std::string>& names, print each name followed by '\\n' using a range-based for loop over const auto& name.", "canonical": "for (const auto& name : names) { std::cout << name << '\\n'; }", "accept": ["for (const std::string& name : names) { std::cout << name << '\\n'; }", "for (auto const& name : names) std::cout << name << '\\n';", "for (const auto& name : names) { std::cout << name << \"\\n\"; }", "for (const auto& name : names) {\n    std::cout << name << '\\n';\n}"], "reject": [{"input": "for (auto name : names) std::cout << name << '\\n';", "why": "copies every string", "compiles": true}, {"input": "for (const auto& name in names) std::cout << name << '\\n';", "why": "C++ uses : , not in", "compiles": false}, {"input": "for (std::size_t i = 0; i < names.size(); ++i) std::cout << names[i] << '\\n';", "why": "index loop; the prompt asks for a range-based for", "compiles": true}], "hints": ["Loop over the vector itself, not over indexes, and avoid copying each string.", "for (const auto& x : v) binds each element by const reference: no copy and no modification. Plain auto copies every string.", "`for (const auto& id : ids) std::cout << id << ' ';` prints ids on one line. Yours prints each name on its own line."], "ctx": {"kind": "fn", "sig": "void _q(const std::vector<std::string>& names)"}},
  {"id": "cpp_ama_05", "tier": "amateur", "tags": ["references", "containers"], "prompt": "Given std::vector<float>& weights, halve every weight in place: multiply each by 0.5f in a range-based for loop over auto& w.", "canonical": "for (auto& w : weights) { w *= 0.5f; }", "accept": ["for (float& w : weights) w *= 0.5f;", "for (auto& w : weights) { w = w * 0.5f; }", "for (auto &w : weights) w *= 0.5f;", "for (auto& w : weights) {\n    w *= 0.5f;\n}"], "reject": [{"input": "for (auto w : weights) w *= 0.5f;", "why": "w is a copy; the vector is unchanged", "compiles": true}, {"input": "for (auto& w : weights) w * 0.5f;", "why": "computes a value and throws it away", "compiles": true}, {"input": "weights *= 0.5f;", "why": "std::vector has no *= operator", "compiles": false}], "hints": ["To change elements inside a range-for, the loop variable must refer to them, not copy them.", "auto& binds each element by reference, so writes reach the vector. With plain auto you modify a copy and the vector is unchanged.", "`for (auto& b : biases) b += 0.1f;` shifts every bias in place. Yours scales weights by 0.5f."], "ctx": {"kind": "fn", "sig": "void _q(std::vector<float>& weights)"}},
  {"id": "cpp_ama_06", "tier": "amateur", "tags": ["references", "functions"], "prompt": "Define a function named increment that takes an int by reference (int& count), adds 1 to it, and returns nothing.", "canonical": "void increment(int& count) { ++count; }", "accept": ["void increment(int& count) { count++; }", "void increment(int& count) { count += 1; }", "void increment(int &count) { ++count; }", "void increment(int& count) {\n    ++count;\n}"], "reject": [{"input": "void increment(int count) { ++count; }", "why": "by value: the caller's int is unchanged", "compiles": true}, {"input": "void increment(int* count) { ++count; }", "why": "moves the pointer, not the int", "compiles": true}, {"input": "void increment(int& count) { count + 1; }", "why": "computes and discards", "compiles": true}], "hints": ["The caller's int must change. How does a parameter refer to the caller's variable?", "A reference parameter (int& p) is another name for the argument, so ++p changes it. Passed by value, the function only gets a copy.", "`void reset(int& count) { count = 0; }` sets the caller's int to zero. Yours adds one, under the prompt's function name."], "ctx": {"kind": "item"}},
  {"id": "cpp_ama_07", "tier": "amateur", "tags": ["containers", "variables-types"], "prompt": "Given const std::vector<double>& losses, declare n holding its element count. The count's type is std::size_t; declaring n with auto is fine.", "canonical": "std::size_t n = losses.size();", "accept": ["auto n = losses.size();", "size_t n = losses.size();", "const auto n = losses.size();", "const std::size_t n = losses.size();"], "reject": [{"input": "auto n = losses.length();", "why": "std::vector has no length()", "compiles": false}, {"input": "auto n = sizeof(losses);", "why": "size of the vector object in bytes, not its element count", "compiles": true}, {"input": "int n = losses.size();", "why": "narrows std::size_t to int", "compiles": true}], "hints": ["Containers report their element count through a member function. What type does it return?", "size() returns std::size_t, an unsigned type. sizeof gives the bytes of the vector object, not its element count, and int narrows the result.", "`std::size_t rows = grid.size();` counts the rows of grid. Count the elements of losses, under the prompt's name."], "ctx": {"kind": "fn", "sig": "void _q(const std::vector<double>& losses)"}},
  {"id": "cpp_ama_08", "tier": "amateur", "tags": ["algorithms", "containers"], "prompt": "Given const std::vector<float>& losses, declare a float named total holding the epoch's summed loss: std::accumulate over the whole vector, starting from 0.0f.", "canonical": "float total = std::accumulate(losses.begin(), losses.end(), 0.0f);", "accept": ["auto total = std::accumulate(losses.begin(), losses.end(), 0.0f);", "float total = std::accumulate(losses.cbegin(), losses.cend(), 0.0f);", "float total = std::accumulate(losses.begin(), losses.end(), 0.f);"], "reject": [{"input": "float total = std::accumulate(losses.begin(), losses.end(), 0);", "why": "an int start value makes an int accumulator: every partial sum is truncated", "compiles": true}, {"input": "float total = std::accumulate(losses, 0.0f);", "why": "accumulate takes an iterator range", "compiles": false}, {"input": "float total = std::sum(losses.begin(), losses.end());", "why": "there is no std::sum", "compiles": false}], "hints": ["std::accumulate takes a range and a starting value. The start's type decides the sum's type.", "std::accumulate(first, last, init) adds into a value of init's type, so 0 makes an int sum that truncates every float. It lives in <numeric>.", "`int hits = std::accumulate(counts.begin(), counts.end(), 0);` sums ints. You sum floats into total, so the start must be a float."], "ctx": {"kind": "fn", "sig": "void _q(const std::vector<float>& losses)"}, "grading": {"structure_alts": ["float total = std::accumulate(losses.cbegin(), losses.cend(), 0.0f);"]}},
  {"id": "cpp_ama_09", "tier": "amateur", "tags": ["containers"], "prompt": "One-hot encoding: given int label and int num_classes, declare a std::vector<float> named one_hot holding num_classes zeros (the (count, value) constructor with 0.0f), then set element label to 1.0f.", "canonical": "std::vector<float> one_hot(num_classes, 0.0f);\none_hot[label] = 1.0f;", "accept": ["std::vector<float> one_hot(num_classes, 0.f);\none_hot[label] = 1.f;", "std::vector<float> one_hot(num_classes, 0.0f); one_hot[label] = 1.0f;"], "reject": [{"input": "std::vector<float> one_hot{num_classes, 0.0f};\none_hot[label] = 1.0f;", "why": "braces pick the initializer_list constructor (and narrow int to float)", "compiles": false}, {"input": "std::vector<float> one_hot(num_classes, 0.0f);\none_hot.push_back(1.0f);", "why": "appends an extra element instead of setting index label", "compiles": true}, {"input": "std::vector<float> one_hot(label, 1.0f);", "why": "label ones, not a one-hot vector", "compiles": true}], "hints": ["Build the vector from a count and a fill value, then write one element by index.", "std::vector<float> v(n, x) holds n copies of x. Braces would make a two-element list instead. v[k] = y overwrites element k.", "`std::vector<int> votes(5, 0); votes[2] = 1;` marks slot 2 of five. Yours uses num_classes floats and the label index."], "ctx": {"kind": "fn", "sig": "void _q(int label, int num_classes)"}},
  {"id": "cpp_ama_10", "tier": "amateur", "tags": ["strings"], "prompt": "Given const std::string& line (one CSV row), declare comma holding the position of the first ',' using the string's find member function.", "canonical": "auto comma = line.find(',');", "accept": ["std::size_t comma = line.find(',');", "size_t comma = line.find(',');", "const auto comma = line.find(',');"], "reject": [{"input": "auto comma = line.index(',');", "why": "std::string has no index()", "compiles": false}, {"input": "auto comma = std::find(line.begin(), line.end(), ',');", "why": "an iterator, not a position", "compiles": true}, {"input": "int comma = line.find(',');", "why": "npos does not fit in int", "compiles": true}], "hints": ["std::string has a member function that searches for a character and returns its index.", "s.find(c) returns the position of the first c, or std::string::npos when there is none. The result is a std::size_t, so int is the wrong type.", "`auto dot = name.find('.');` finds the first dot in name. Yours searches line for a comma."], "ctx": {"kind": "fn", "sig": "void _q(const std::string& line)"}},
  {"id": "cpp_int_01", "tier": "intermediate", "tags": ["classes"], "prompt": "Define a struct named Point with two float members x and y, each given 0.0f by a default member initializer.", "canonical": "struct Point {\n    float x = 0.0f;\n    float y = 0.0f;\n};", "accept": ["struct Point { float x = 0.0f; float y = 0.0f; };", "struct Point { float x{0.0f}; float y{0.0f}; };", "struct Point { float x = 0.0f, y = 0.0f; };", "struct Point { float x = 0.f; float y = 0.f; };"], "reject": [{"input": "struct Point { float x = 0.0f; float y = 0.0f; }", "why": "a class definition ends with ;", "compiles": false}, {"input": "class Point { float x = 0.0f; float y = 0.0f; };", "why": "class members are private by default", "compiles": true}, {"input": "struct Point { float x, y; };", "why": "members are left uninitialized", "compiles": true}], "hints": ["Members can carry a default value right where they are declared.", "A default member initializer (float x = 0.0f;) applies whenever a constructor does not set the member. struct members are public by default; class members are private.", "`struct Size { int w = 0; int h = 0; };` defaults two ints. Yours is Point, with float members x and y."], "ctx": {"kind": "item"}},
  {"id": "cpp_int_02", "tier": "intermediate", "tags": ["classes"], "prompt": "Define class Counter. Its public section has a constructor Counter(int start) that initializes count_ from start in the member initializer list (empty body); its private section declares int count_.", "canonical": "class Counter {\npublic:\n    Counter(int start) : count_(start) {}\nprivate:\n    int count_;\n};", "accept": ["class Counter {\npublic:\n    Counter(int start) : count_{start} {}\nprivate:\n    int count_;\n};", "class Counter {\npublic:\n    explicit Counter(int start) : count_(start) {}\nprivate:\n    int count_;\n};", "class Counter { public: Counter(int start) : count_(start) {} private: int count_; };"], "reject": [{"input": "class Counter {\npublic:\n    Counter(int start) { count_ = start; }\nprivate:\n    int count_;\n};", "why": "assigns in the body instead of initializing in the member initializer list", "compiles": true}, {"input": "class Counter {\npublic:\n    Counter(int start) : count_ = start {}\nprivate:\n    int count_;\n};", "why": "initializer-list syntax is count_(start)", "compiles": false}, {"input": "class Counter { Counter(int start) : count_(start) {} int count_; };", "why": "the constructor is private", "compiles": true}], "hints": ["Initialise the member before the constructor body runs, after a colon.", "A member initializer list (: m(arg)) constructs the member directly; assigning in the body default-constructs it first. Put the constructor under public: so others can call it.", "`class Timer { public: Timer(int s) : secs_(s) {} private: int secs_; };` stores secs_. Yours is Counter, with start and count_."], "ctx": {"kind": "item"}, "grading": {"structure_alts": ["class Counter {\npublic:\n    explicit Counter(int start) : count_(start) {}\nprivate:\n    int count_;\n};"]}},
  {"id": "cpp_int_03", "tier": "intermediate", "tags": ["classes"], "prompt": "Inside struct Tensor1D, which has a member std::vector<float> data, define a const member function named size that returns data.size() as std::size_t.", "canonical": "std::size_t size() const { return data.size(); }", "accept": ["size_t size() const { return data.size(); }", "auto size() const { return data.size(); }", "std::size_t size() const {\n    return data.size();\n}", "auto size() const -> std::size_t { return data.size(); }"], "reject": [{"input": "std::size_t size() { return data.size(); }", "why": "not const: cannot be called on a const Tensor1D", "compiles": true}, {"input": "std::size_t size() const { return data.length(); }", "why": "std::vector has no length()", "compiles": false}, {"input": "std::size_t size() const { data.size(); }", "why": "no return statement", "compiles": false}], "hints": ["A member function that does not modify the object should promise that in its signature.", "const after the parameter list lets the function run on const objects. std::vector reports its length with size(), not length().", "`bool empty() const { return data.empty(); }` is a const query on data. Yours returns the element count as std::size_t."], "ctx": {"kind": "member", "head": "struct Tensor1D { std::vector<float> data;", "tail": "};"}, "grading": {"structure_alts": ["auto size() const { return data.size(); }"]}},
  {"id": "cpp_int_04", "tier": "intermediate", "tags": ["operators"], "prompt": "Given struct Vec2 { float x, y; };, define a non-member operator+ taking const Vec2& a and const Vec2& b that returns their component-wise sum as a braced list: return {..., ...};", "canonical": "Vec2 operator+(const Vec2& a, const Vec2& b) { return {a.x + b.x, a.y + b.y}; }", "accept": ["Vec2 operator+(const Vec2& a, const Vec2& b) { return Vec2{a.x + b.x, a.y + b.y}; }", "Vec2 operator+(Vec2 const& a, Vec2 const& b) { return {a.x + b.x, a.y + b.y}; }", "Vec2 operator+(const Vec2& a, const Vec2& b) {\n    return {a.x + b.x, a.y + b.y};\n}", "Vec2 operator+(const Vec2& a, const Vec2& b) { return {b.x + a.x, b.y + a.y}; }"], "reject": [{"input": "Vec2 operator+(Vec2& a, Vec2& b) { return {a.x + b.x, a.y + b.y}; }", "why": "non-const references: cannot add temporaries or const values", "compiles": true}, {"input": "Vec2 operator+(const Vec2& a, const Vec2& b) { return {a.x + b.y, a.y + b.x}; }", "why": "mixes components", "compiles": true}, {"input": "operator+(const Vec2& a, const Vec2& b) { return {a.x + b.x, a.y + b.y}; }", "why": "no return type", "compiles": false}], "hints": ["Take both operands by const reference and build the result in the return statement.", "A non-member T operator+(const T& a, const T& b) makes a + b work. const& avoids copies and accepts temporaries; return {...}; builds the return type from a braced list.", "`Vec2 operator-(const Vec2& a, const Vec2& b) { return {a.x - b.x, a.y - b.y}; }` subtracts. Yours adds component by component."], "ctx": {"kind": "item", "prelude": "struct Vec2 { float x, y; };"}, "grading": {"structure_alts": ["Vec2 operator+(const Vec2& a, const Vec2& b) { return Vec2{a.x + b.x, a.y + b.y}; }"]}},
  {"id": "cpp_int_05", "tier": "intermediate", "tags": ["classes", "references"], "prompt": "Struct Matrix has int rows, int cols and std::vector<float> data stored row-major. Inside it, define a member function at(int r, int c) that returns a float& to the element at row r, column c.", "canonical": "float& at(int r, int c) { return data[r * cols + c]; }", "accept": ["float& at(int r, int c) { return data[c + r * cols]; }", "float& at(int r, int c) { return data[cols * r + c]; }", "float& at(int r, int c) {\n    return data[r * cols + c];\n}"], "reject": [{"input": "float& at(int r, int c) { return data[r * rows + c]; }", "why": "row stride is cols, not rows", "compiles": true}, {"input": "float at(int r, int c) { return data[r * cols + c]; }", "why": "returns a copy, so m.at(r, c) = v cannot write", "compiles": true}, {"input": "float& at(int r, int c) { return data[r][c]; }", "why": "data is one flat vector", "compiles": false}], "hints": ["Row-major means each row is cols elements long. Return a reference so callers can write.", "In row-major storage a row's elements are adjacent, so the row index is scaled by the row length. Returning float& lets m.at(r, c) = v change the stored value; a plain float is a copy.", "`float& at_cm(int r, int c) { return data[c * rows + r]; }` is the column-major layout. Yours stores rows contiguously."], "ctx": {"kind": "member", "head": "struct Matrix { int rows; int cols; std::vector<float> data;", "tail": "};"}},
  {"id": "cpp_int_06", "tier": "intermediate", "tags": ["classes", "raii"], "prompt": "Define a struct named Logger whose destructor prints closed and a newline with std::cout.", "canonical": "struct Logger {\n    ~Logger() { std::cout << \"closed\\n\"; }\n};", "accept": ["struct Logger { ~Logger() { std::cout << \"closed\\n\"; } };", "struct Logger {\n    ~Logger() { std::cout << \"closed\" << '\\n'; }\n};", "struct Logger {\n    ~Logger() { std::cout << \"closed\" << std::endl; }\n};"], "reject": [{"input": "struct Logger { ~Logger { std::cout << \"closed\\n\"; } };", "why": "a destructor still needs ()", "compiles": false}, {"input": "struct Logger { void ~Logger() { std::cout << \"closed\\n\"; } };", "why": "destructors have no return type", "compiles": false}, {"input": "struct Logger { Logger() { std::cout << \"closed\\n\"; } };", "why": "that is a constructor", "compiles": true}], "hints": ["The destructor is named after the class with a tilde and takes no arguments.", "~T() runs automatically when an object goes out of scope. It has no return type, not even void. RAII is built on this hook.", "`struct Timer { ~Timer() { std::cout << \"stopped\\n\"; } };` prints when a Timer dies. Yours is Logger and prints closed."], "ctx": {"kind": "item"}},
  {"id": "cpp_int_07", "tier": "intermediate", "tags": ["operators", "io"], "prompt": "Given struct Vec2 { float x, y; };, define operator<< that writes v as (x, y), for example (1, 2), to std::ostream& os and returns os, in one return statement.", "canonical": "std::ostream& operator<<(std::ostream& os, const Vec2& v) { return os << '(' << v.x << \", \" << v.y << ')'; }", "accept": ["std::ostream& operator<<(std::ostream& os, const Vec2& v) { return os << \"(\" << v.x << \", \" << v.y << \")\"; }", "std::ostream& operator<<(std::ostream& os, Vec2 const& v) { return os << '(' << v.x << \", \" << v.y << ')'; }", "std::ostream& operator<<(std::ostream& os, const Vec2& v) {\n    return os << '(' << v.x << \", \" << v.y << ')';\n}"], "reject": [{"input": "void operator<<(std::ostream& os, const Vec2& v) { os << '(' << v.x << \", \" << v.y << ')'; }", "why": "returns nothing, so std::cout << v << '\\n' cannot chain", "compiles": true}, {"input": "std::ostream operator<<(std::ostream os, const Vec2& v) { return os << '(' << v.x << \", \" << v.y << ')'; }", "why": "streams cannot be copied", "compiles": false}, {"input": "std::ostream& operator<<(const Vec2& v, std::ostream& os) { return os << '(' << v.x << \", \" << v.y << ')'; }", "why": "operands reversed: std::cout << v does not find it", "compiles": true}], "hints": ["Take the stream by reference, write into it, and return the same stream so calls chain.", "std::ostream& operator<<(std::ostream& os, const T& v) lets std::cout << v << '\\n' work. The stream comes first and is returned by reference.", "`std::ostream& operator<<(std::ostream& os, const Size& s) { return os << s.w << 'x' << s.h; }` prints 3x4. Yours prints a Vec2 as (x, y)."], "ctx": {"kind": "item", "prelude": "struct Vec2 { float x, y; };"}},
  {"id": "cpp_int_08", "tier": "intermediate", "tags": ["operators", "references"], "prompt": "Struct Grad has a member std::vector<float> data. Inside it, define operator*=(float s) that scales every element by s (a learning-rate factor) with a range-for over auto& x, then returns *this as Grad&.", "canonical": "Grad& operator*=(float s) { for (auto& x : data) x *= s; return *this; }", "accept": ["Grad& operator*=(float s) {\n    for (auto& x : data) x *= s;\n    return *this;\n}", "Grad& operator*=(float s) { for (float& x : data) x *= s; return *this; }", "Grad& operator*=(float s) { for (auto& x : data) { x *= s; } return *this; }", "Grad& operator*=(float s) { for (auto& x : data) x = x * s; return *this; }"], "reject": [{"input": "Grad operator*=(float s) { for (auto& x : data) x *= s; return *this; }", "why": "returns a copy instead of a reference", "compiles": true}, {"input": "Grad& operator*=(float s) { for (auto x : data) x *= s; return *this; }", "why": "scales copies; data is unchanged", "compiles": true}, {"input": "Grad& operator*=(float s) { for (auto& x : data) x *= s; }", "why": "no return: undefined behaviour", "compiles": false}], "hints": ["Compound assignment changes this object and returns it by reference.", "Compound operators return T& to *this, so they chain like the built-in ones. Iterate with auto& so the writes reach data.", "`Grad& operator+=(float b) { for (auto& x : data) x += b; return *this; }` shifts every element. Yours scales them by s."], "ctx": {"kind": "member", "head": "struct Grad { std::vector<float> data;", "tail": "};"}},
  {"id": "cpp_int_09", "tier": "intermediate", "tags": ["lambdas", "algorithms"], "prompt": "Declare a lambda named relu that takes a float x and returns std::max(0.0f, x).", "canonical": "auto relu = [](float x) { return std::max(0.0f, x); };", "accept": ["auto relu = [](float x) { return std::max(x, 0.0f); };", "auto relu = [](float x) -> float { return std::max(0.0f, x); };", "const auto relu = [](float x) { return std::max(0.0f, x); };", "auto relu = [](float x) { return std::max(0.f, x); };"], "reject": [{"input": "auto relu = [](float x) { return std::max(0, x); };", "why": "std::max(int, float): T cannot be deduced", "compiles": false}, {"input": "auto relu = [](float x) { return std::max(0.0, x); };", "why": "std::max(double, float): T cannot be deduced", "compiles": false}, {"input": "auto relu = [](float x) { std::max(0.0f, x); };", "why": "no return: the lambda returns void", "compiles": true}], "hints": ["A lambda is [captures](params) { body }. This one needs no captures.", "auto f = [](float x) { return ...; }; stores a lambda with a deduced return type. std::max needs both arguments of the same type, so pair 0.0f with a float.", "`auto clip = [](float x) { return std::min(1.0f, x); };` caps at 1. Yours floors at 0 with std::max."], "ctx": {"kind": "fn", "sig": "void _q()"}, "grading": {"structure_alts": ["auto relu = [](float x) { return std::max(x, 0.0f); };", "auto relu = [](float x) -> float { return std::max(0.0f, x); };"]}},
  {"id": "cpp_int_10", "tier": "intermediate", "tags": ["classes"], "prompt": "Define a struct named Neuron with float members weight and bias and a const member function forward(float x) that returns weight * x + bias.", "canonical": "struct Neuron {\n    float weight;\n    float bias;\n    float forward(float x) const { return weight * x + bias; }\n};", "accept": ["struct Neuron {\n    float weight, bias;\n    float forward(float x) const { return weight * x + bias; }\n};", "struct Neuron {\n    float weight;\n    float bias;\n    float forward(float x) const { return x * weight + bias; }\n};", "struct Neuron {\n    float weight;\n    float bias;\n    float forward(float x) const { return bias + weight * x; }\n};", "struct Neuron { float weight; float bias; float forward(float x) const { return weight * x + bias; } };"], "reject": [{"input": "struct Neuron {\n    float weight;\n    float bias;\n    float forward(float x) { return weight * x + bias; }\n};", "why": "forward is not const", "compiles": true}, {"input": "struct Neuron {\n    float weight;\n    float bias;\n    float forward(float x) const { weight * x + bias; }\n};", "why": "no return statement", "compiles": false}, {"input": "struct Neuron {\n    float weight;\n    float bias;\n    float forward(float x) const { return weight * (x + bias); }\n};", "why": "adds bias before scaling", "compiles": true}], "hints": ["Two data members and one const member function that computes from them.", "Member functions read data members by name. Mark forward const because it does not change the neuron. Multiplication binds tighter than addition.", "`struct Scaler { float k; float apply(float x) const { return k * x; } };` only scales. Yours also adds a bias, and is Neuron with forward."], "ctx": {"kind": "item"}},
  {"id": "cpp_exp_01", "tier": "experienced", "tags": ["templates"], "prompt": "Define a function template add with type parameter T that takes const T& a and const T& b and returns a + b as T.", "canonical": "template <typename T>\nT add(const T& a, const T& b) { return a + b; }", "accept": ["template <class T>\nT add(const T& a, const T& b) { return a + b; }", "template<typename T> T add(T const& a, T const& b) { return a + b; }", "template <typename T>\nT add(const T& a, const T& b) {\n    return a + b;\n}"], "reject": [{"input": "T add(const T& a, const T& b) { return a + b; }", "why": "T is undeclared without the template header", "compiles": false}, {"input": "auto add(auto a, auto b) { return a + b; }", "why": "auto parameters are C++20 (abbreviated templates)", "compiles": false}, {"input": "template <typename T>\nT add(T& a, T& b) { return a + b; }", "why": "non-const references: add(1, 2) does not compile", "compiles": true}], "hints": ["Write the template header first, then use T as the type everywhere.", "template <typename T> introduces a type parameter. Taking const T& lets add(1, 2) bind temporaries; non-const references cannot.", "`template <typename T> T twice(const T& v) { return v + v; }` doubles one value. Yours adds two parameters, a and b."], "ctx": {"kind": "item"}},
  {"id": "cpp_exp_02", "tier": "experienced", "tags": ["smart-pointers", "raii"], "prompt": "Given struct Layer {};, declare layer as a std::unique_ptr<Layer> owning a new default-constructed Layer, created with std::make_unique.", "canonical": "auto layer = std::make_unique<Layer>();", "accept": ["std::unique_ptr<Layer> layer = std::make_unique<Layer>();", "std::unique_ptr<Layer> layer{std::make_unique<Layer>()};", "std::unique_ptr<Layer> layer(std::make_unique<Layer>());"], "reject": [{"input": "std::unique_ptr<Layer> layer(new Layer);", "why": "raw new; the prompt asks for std::make_unique", "compiles": true}, {"input": "Layer* layer = new Layer;", "why": "raw owning pointer: leaks unless deleted", "compiles": true}, {"input": "std::unique_ptr<Layer> layer = new Layer;", "why": "the pointer constructor is explicit", "compiles": false}], "hints": ["Smart-pointer factories avoid writing new. Which one creates a single owner?", "std::make_unique<T>(args) allocates a T and returns a std::unique_ptr<T>, which deletes it at the end of its scope. No raw new is needed.", "`auto head = std::make_unique<Head>(8);` owns a Head built from 8. Yours owns a default-constructed Layer named layer."], "ctx": {"kind": "fn", "sig": "void _q()", "prelude": "struct Layer {};"}, "grading": {"required": ["make_unique"], "init": {"layer": "copy"}}},
  {"id": "cpp_exp_03", "tier": "experienced", "tags": ["move-semantics"], "prompt": "Given a local std::vector<float> batch you no longer need, declare std::vector<float> owned that takes over batch's buffer by moving instead of copying.", "canonical": "std::vector<float> owned = std::move(batch);", "accept": ["auto owned = std::move(batch);", "std::vector<float> owned(std::move(batch));", "std::vector<float> owned{std::move(batch)};"], "reject": [{"input": "std::vector<float> owned = batch;", "why": "copies every element", "compiles": true}, {"input": "std::vector<float>& owned = batch;", "why": "an alias, not a new owner", "compiles": true}, {"input": "std::vector<float>&& owned = std::move(batch);", "why": "only binds a reference; nothing is moved", "compiles": true}], "hints": ["Copying duplicates the buffer. How do you tell the compiler batch's storage can be taken?", "std::move(x) casts x to an rvalue, so the move constructor takes its buffer and leaves x valid but unspecified. A reference only aliases; it owns nothing.", "`std::string label = std::move(name);` takes over name's characters. Yours takes over a std::vector<float> called batch."], "ctx": {"kind": "fn", "sig": "void _q(std::vector<float> batch)"}, "grading": {"init": {"owned": "copy"}}},
  {"id": "cpp_exp_04", "tier": "experienced", "tags": ["move-semantics", "classes"], "prompt": "Struct Buffer has a member std::vector<float> data (a tensor's storage). Inside it, define a move constructor marked noexcept that moves other.data into data in the member initializer list, with an empty body.", "canonical": "Buffer(Buffer&& other) noexcept : data(std::move(other.data)) {}", "accept": ["Buffer(Buffer&& other) noexcept : data{std::move(other.data)} {}", "Buffer(Buffer &&other) noexcept : data(std::move(other.data)) { }", "Buffer(Buffer&& other) noexcept\n    : data(std::move(other.data)) {}"], "reject": [{"input": "Buffer(Buffer&& other) : data(std::move(other.data)) {}", "why": "the prompt asks for noexcept; without it std::vector<Buffer> cannot rely on a nothrow move when it grows (move_if_noexcept)", "compiles": true}, {"input": "Buffer(Buffer&& other) noexcept : data(other.data) {}", "why": "other.data is an lvalue here: this copies", "compiles": true}, {"input": "Buffer(const Buffer&& other) noexcept : data(std::move(other.data)) {}", "why": "moving from const selects the copy constructor", "compiles": true}], "hints": ["A move constructor takes T&&. Containers only use it while growing if it promises not to throw.", "Inside the constructor other is an lvalue, so move its members explicitly. noexcept lets std::vector move elements on reallocation instead of copying them.", "`Pool(Pool&& o) noexcept : slots(std::move(o.slots)) {}` moves a Pool's slots. Yours is Buffer, and it moves data."], "ctx": {"kind": "member", "head": "struct Buffer { std::vector<float> data;", "tail": "};"}, "grading": {"structure_alts": ["Buffer(Buffer&& other) noexcept : data{std::move(other.data)} {}"], "required": ["noexcept"]}},
  {"id": "cpp_exp_05", "tier": "experienced", "tags": ["smart-pointers"], "prompt": "Given struct Embedding with a constructor Embedding(int vocab, int dim), and ints vocab and dim, declare table as a std::shared_ptr<Embedding> built with std::make_shared, passing vocab and dim.", "canonical": "auto table = std::make_shared<Embedding>(vocab, dim);", "accept": ["std::shared_ptr<Embedding> table = std::make_shared<Embedding>(vocab, dim);", "std::shared_ptr<Embedding> table{std::make_shared<Embedding>(vocab, dim)};", "const auto table = std::make_shared<Embedding>(vocab, dim);"], "reject": [{"input": "std::shared_ptr<Embedding> table(new Embedding(vocab, dim));", "why": "raw new: two allocations; the prompt asks for std::make_shared", "compiles": true}, {"input": "auto table = std::make_unique<Embedding>(vocab, dim);", "why": "a unique_ptr, not shared ownership", "compiles": true}, {"input": "auto table = std::make_shared(Embedding(vocab, dim));", "why": "make_shared needs its type argument", "compiles": false}], "hints": ["Shared ownership has its own factory, which forwards constructor arguments.", "std::make_shared<T>(args...) allocates the object and its control block together and returns a std::shared_ptr<T>. Copies of it share ownership.", "`auto cache = std::make_shared<Cache>(64);` shares a Cache of 64 slots. Yours builds an Embedding from vocab and dim."], "ctx": {"kind": "fn", "sig": "void _q(int vocab, int dim)", "prelude": "struct Embedding { Embedding(int vocab, int dim) {} };"}, "grading": {"required": ["make_shared"], "init": {"table": "copy"}}},
  {"id": "cpp_exp_06", "tier": "experienced", "tags": ["raii"], "prompt": "Given std::mutex& m and int& counter, lock m for the rest of the scope with a std::lock_guard<std::mutex> named lock, then increment counter.", "canonical": "std::lock_guard<std::mutex> lock(m);\n++counter;", "accept": ["std::lock_guard<std::mutex> lock{m};\n++counter;", "std::lock_guard<std::mutex> lock(m);\ncounter++;", "std::lock_guard<std::mutex> lock(m);\ncounter += 1;"], "reject": [{"input": "m.lock();\n++counter;\nm.unlock();", "why": "manual locking: an exception leaves m locked", "compiles": true}, {"input": "std::lock_guard<std::mutex>{m};\n++counter;", "why": "an unnamed temporary unlocks at the end of its own statement", "compiles": true}, {"input": "std::lock_guard<std::mutex> lock = m;\n++counter;", "why": "the constructor is explicit", "compiles": false}], "hints": ["Let an object own the lock, so it is released on every path out of the scope.", "std::lock_guard<std::mutex> locks in its constructor and unlocks in its destructor (RAII). Name it: an unnamed temporary unlocks at the end of its own statement.", "`std::lock_guard<std::mutex> guard(log_mtx); lines.push_back(msg);` protects a push. Yours locks m with a guard named lock, then increments counter."], "ctx": {"kind": "fn", "sig": "void _q(std::mutex& m, int& counter)"}, "grading": {"init": {"lock": "direct"}}},
  {"id": "cpp_exp_07", "tier": "experienced", "tags": ["templates", "algorithms"], "prompt": "Define a class template Tensor<T> as a struct with a member std::vector<T> data and a const member function sum() that returns std::accumulate over data starting from T{}.", "canonical": "template <typename T>\nstruct Tensor {\n    std::vector<T> data;\n    T sum() const { return std::accumulate(data.begin(), data.end(), T{}); }\n};", "accept": ["template <class T>\nstruct Tensor {\n    std::vector<T> data;\n    T sum() const { return std::accumulate(data.begin(), data.end(), T{}); }\n};", "template <typename T>\nstruct Tensor {\n    std::vector<T> data;\n    T sum() const { return std::accumulate(data.begin(), data.end(), T()); }\n};", "template <typename T>\nstruct Tensor {\n    std::vector<T> data;\n    T sum() const { return std::accumulate(data.cbegin(), data.cend(), T{}); }\n};", "template <typename T>\nclass Tensor {\npublic:\n    std::vector<T> data;\n    T sum() const { return std::accumulate(data.begin(), data.end(), T{}); }\n};"], "reject": [{"input": "template <typename T>\nstruct Tensor {\n    std::vector<T> data;\n    T sum() const { return std::accumulate(data.begin(), data.end(), 0); }\n};", "why": "an int start value accumulates in int: Tensor<float> truncates", "compiles": true}, {"input": "struct Tensor {\n    std::vector<T> data;\n    T sum() const { return std::accumulate(data.begin(), data.end(), T{}); }\n};", "why": "no template header: T is undeclared", "compiles": false}, {"input": "template <typename T>\nstruct Tensor {\n    std::vector<T> data;\n    T sum() { return std::accumulate(data.begin(), data.end(), T{}); }\n};", "why": "sum is not const", "compiles": true}], "hints": ["Make the struct a template and start the sum from a value-initialised T.", "template <typename T> struct S { ... }; parameterises a whole type. T{} is zero for arithmetic T, so std::accumulate sums in T instead of int.", "`template <typename T> struct Box { T value; T get() const { return value; } };` wraps one T. Yours holds a std::vector<T> named data and sums it."], "ctx": {"kind": "item"}, "grading": {"structure_alts": ["template <typename T>\nstruct Tensor {\n    std::vector<T> data;\n    T sum() const { return std::accumulate(data.begin(), data.end(), T()); }\n};", "template <typename T>\nstruct Tensor {\n    std::vector<T> data;\n    T sum() const { return std::accumulate(data.cbegin(), data.cend(), T{}); }\n};"]}},
  {"id": "cpp_exp_08", "tier": "experienced", "tags": ["smart-pointers", "move-semantics"], "prompt": "Given std::vector<std::unique_ptr<Layer>>& layers and a std::unique_ptr<Layer> layer, append layer to layers by moving it in.", "canonical": "layers.push_back(std::move(layer));", "accept": ["layers.emplace_back(std::move(layer));", "layers.push_back( std::move(layer) );"], "reject": [{"input": "layers.push_back(layer);", "why": "unique_ptr cannot be copied", "compiles": false}, {"input": "layers.push_back(layer.get());", "why": "a raw pointer does not convert to unique_ptr", "compiles": false}, {"input": "layers.push_back(std::make_unique<Layer>(*layer));", "why": "copies the Layer instead of transferring ownership", "compiles": true}], "hints": ["A unique_ptr cannot be copied into the vector. It has to be handed over.", "unique_ptr is move-only, so push_back(p) tries to copy and fails to compile. std::move(p) transfers ownership and leaves p empty.", "`heads.push_back(std::move(head));` hands head to heads. Use the prompt's vector and pointer."], "ctx": {"kind": "fn", "sig": "void _q(std::vector<std::unique_ptr<Layer>>& layers, std::unique_ptr<Layer> layer)", "prelude": "struct Layer {};"}, "grading": {"structure_alts": ["layers.emplace_back(std::move(layer));"]}},
  {"id": "cpp_exp_09", "tier": "experienced", "tags": ["templates", "algorithms"], "prompt": "Define template <std::size_t N> float dot(const std::array<float, N>& a, const std::array<float, N>& b) whose body returns std::inner_product(a.begin(), a.end(), b.begin(), 0.0f).", "canonical": "template <std::size_t N>\nfloat dot(const std::array<float, N>& a, const std::array<float, N>& b) {\n    return std::inner_product(a.begin(), a.end(), b.begin(), 0.0f);\n}", "accept": ["template <size_t N>\nfloat dot(const std::array<float, N>& a, const std::array<float, N>& b) {\n    return std::inner_product(a.begin(), a.end(), b.begin(), 0.0f);\n}", "template <std::size_t N>\nfloat dot(const std::array<float, N>& a, const std::array<float, N>& b) { return std::inner_product(a.begin(), a.end(), b.begin(), 0.f); }", "template <std::size_t N>\nfloat dot(const std::array<float, N>& a, const std::array<float, N>& b) {\n    return std::inner_product(a.cbegin(), a.cend(), b.cbegin(), 0.0f);\n}"], "reject": [{"input": "template <std::size_t N>\nfloat dot(const std::array<float, N>& a, const std::array<float, N>& b) {\n    return std::inner_product(a.begin(), a.end(), b.begin(), 0);\n}", "why": "an int start value truncates every partial sum", "compiles": true}, {"input": "float dot(const std::array<float, N>& a, const std::array<float, N>& b) {\n    return std::inner_product(a.begin(), a.end(), b.begin(), 0.0f);\n}", "why": "N is undeclared without the template header", "compiles": false}, {"input": "template <typename N>\nfloat dot(const std::array<float, N>& a, const std::array<float, N>& b) {\n    return std::inner_product(a.begin(), a.end(), b.begin(), 0.0f);\n}", "why": "std::array's size is a value, not a type", "compiles": false}], "hints": ["The array size is a template parameter of type std::size_t, not a type.", "template <std::size_t N> is a non-type parameter, so std::array<float, N> fits any length. std::inner_product(a0, a1, b0, init) multiplies pairs and sums them from init.", "`template <std::size_t N> float total(const std::array<float, N>& a) { return std::accumulate(a.begin(), a.end(), 0.0f); }` sums one array. Yours is a dot product."], "ctx": {"kind": "item"}, "grading": {"structure_alts": ["template <std::size_t N>\nfloat dot(const std::array<float, N>& a, const std::array<float, N>& b) {\n    return std::inner_product(a.cbegin(), a.cend(), b.cbegin(), 0.0f);\n}"]}},
  {"id": "cpp_exp_10", "tier": "experienced", "tags": ["lambdas", "algorithms"], "prompt": "SGD step: given std::vector<float>& weights, const std::vector<float>& grads and float lr, use std::transform over weights and grads, writing back into weights, with a lambda [lr](float w, float g) that returns w - lr * g.", "canonical": "std::transform(weights.begin(), weights.end(), grads.begin(), weights.begin(), [lr](float w, float g) { return w - lr * g; });", "accept": ["std::transform(weights.begin(), weights.end(), grads.begin(), weights.begin(), [lr](float w, float g) -> float { return w - lr * g; });", "std::transform(weights.begin(), weights.end(), grads.begin(), weights.begin(), [lr](float w, float g) { return w - g * lr; });", "std::transform(weights.begin(), weights.end(), grads.begin(), weights.begin(),\n               [lr](float w, float g) { return w - lr * g; });"], "reject": [{"input": "std::transform(weights.begin(), weights.end(), grads.begin(), weights.begin(), [](float w, float g) { return w - lr * g; });", "why": "lr is not captured", "compiles": false}, {"input": "std::transform(weights.begin(), weights.end(), grads.begin(), weights.begin(), [lr](float w, float g) { return w + lr * g; });", "why": "gradient ascent: the sign is wrong", "compiles": true}, {"input": "std::transform(weights.begin(), weights.end(), grads.begin(), [lr](float w, float g) { return w - lr * g; });", "why": "no output iterator", "compiles": false}, {"input": "std::transform(weights.begin(), weights.end(), grads.begin(), weights.begin(), [=](float w, float g) { return w - lr * g; });", "why": "the prompt asks for an explicit [lr] capture", "compiles": true, "new": true}], "hints": ["The binary form of std::transform takes two input ranges and an output iterator.", "std::transform(a0, a1, b0, out, f) writes f(a[i], b[i]) to out; writing to the first range's begin() updates it in place. A lambda that uses lr must capture it.", "`std::transform(xs.begin(), xs.end(), ys.begin(), xs.begin(), [k](float x, float y) { return x + k * y; });` adds k * y to xs. Yours does an SGD step."], "ctx": {"kind": "fn", "sig": "void _q(std::vector<float>& weights, const std::vector<float>& grads, float lr)"}, "grading": {"structure_alts": ["std::transform(weights.begin(), weights.end(), grads.begin(), weights.begin(), [lr](float w, float g) -> float { return w - lr * g; });"]}},
  {"id": "cpp_mas_01", "tier": "master", "tags": ["compile-time"], "prompt": "Define a constexpr function tile_count(int n, int tile) that returns how many tiles of size tile cover n elements, by ceiling division: (n + tile - 1) / tile.", "canonical": "constexpr int tile_count(int n, int tile) { return (n + tile - 1) / tile; }", "accept": ["constexpr int tile_count(int n, int tile) {\n    return (n + tile - 1) / tile;\n}", "constexpr int tile_count(int n, int tile) { return (tile + n - 1) / tile; }", "constexpr int tile_count(int n, int tile) { return (n - 1 + tile) / tile; }", "constexpr auto tile_count(int n, int tile) -> int { return (n + tile - 1) / tile; }"], "reject": [{"input": "constexpr int tile_count(int n, int tile) { return n / tile; }", "why": "floor division drops the last partial tile", "compiles": true}, {"input": "int tile_count(int n, int tile) { return (n + tile - 1) / tile; }", "why": "not constexpr: unusable in a static_assert or array bound", "compiles": true}, {"input": "const int tile_count(int n, int tile) { return (n + tile - 1) / tile; }", "why": "const on a return value is not constexpr", "compiles": true}, {"input": "constexpr int tile_count(int n, int tile) { return n + tile - 1 / tile; }", "why": "precedence: only 1 is divided by tile", "compiles": true, "new": true}], "hints": ["The function must be usable at compile time, and it must round up, not down.", "constexpr functions can run during compilation, for array bounds or static_assert. Integer division truncates, so ceiling division adds divisor - 1 before dividing.", "`constexpr int halves(int n) { return (n + 1) / 2; }` rounds n / 2 up. Apply the same trick to division by tile, under the prompt's name."], "ctx": {"kind": "item"}, "grading": {"required": ["constexpr"]}},
  {"id": "cpp_mas_02", "tier": "master", "tags": ["compile-time"], "prompt": "Write a static_assert that sizeof(float) is 4, with the message float must be 32-bit.", "canonical": "static_assert(sizeof(float) == 4, \"float must be 32-bit\");", "accept": ["static_assert(4 == sizeof(float), \"float must be 32-bit\");", "static_assert( sizeof(float) == 4, \"float must be 32-bit\" );"], "reject": [{"input": "assert(sizeof(float) == 4);", "why": "a runtime check, not a compile-time one", "compiles": true}, {"input": "static_assert(sizeof(float) = 4, \"float must be 32-bit\");", "why": "= is assignment", "compiles": false}, {"input": "static_assert(sizeof(float) == 32, \"float must be 32-bit\");", "why": "sizeof counts bytes, not bits: this assertion fails", "compiles": false}], "hints": ["The check must happen at compile time, and it takes a message.", "static_assert(condition, \"message\") fails the build when the condition is false; assert() only runs at runtime. sizeof counts bytes, not bits.", "`static_assert(sizeof(int) >= 4, \"int too small\");` checks int. Yours checks that float is exactly 4 bytes, with the prompt's message."], "ctx": {"kind": "fn", "sig": "void _q()"}, "grading": {"required": ["static_assert"]}},
  {"id": "cpp_mas_03", "tier": "master", "tags": ["templates", "compile-time"], "prompt": "SFINAE: define template <typename T, std::enable_if_t<std::is_floating_point_v<T>, int> = 0> T scale(T x, T s) returning x * s, so scale only exists for float and double activations. (C++20 concepts would write requires std::floating_point<T>; this track stays on C++17.)", "canonical": "template <typename T, std::enable_if_t<std::is_floating_point_v<T>, int> = 0>\nT scale(T x, T s) { return x * s; }", "accept": ["template <class T, std::enable_if_t<std::is_floating_point_v<T>, int> = 0>\nT scale(T x, T s) { return x * s; }", "template <typename T, std::enable_if_t<std::is_floating_point<T>::value, int> = 0>\nT scale(T x, T s) { return x * s; }", "template <typename T, typename std::enable_if<std::is_floating_point<T>::value, int>::type = 0>\nT scale(T x, T s) { return x * s; }", "template <typename T, std::enable_if_t<std::is_floating_point_v<T>, int> = 0>\nT scale(T x, T s) { return s * x; }"], "reject": [{"input": "template <typename T> requires std::is_floating_point_v<T>\nT scale(T x, T s) { return x * s; }", "why": "requires-clauses are C++20", "compiles": false}, {"input": "template <typename T, std::enable_if<std::is_floating_point_v<T>, int> = 0>\nT scale(T x, T s) { return x * s; }", "why": "enable_if without _t is a class type, not int", "compiles": false}, {"input": "template <typename T>\nT scale(T x, T s) {\n    static_assert(std::is_floating_point_v<T>, \"float only\");\n    return x * s;\n}", "why": "a hard error inside the body, not SFINAE: overload resolution cannot skip it", "compiles": true}], "hints": ["Add a second template parameter that only exists when T is a floating-point type.", "std::enable_if_t<cond, int> = 0 is a valid parameter only when cond holds; otherwise substitution fails and the overload disappears. std::is_floating_point_v<T> is the test.", "`template <typename T, std::enable_if_t<std::is_integral_v<T>, int> = 0> T half(T x) { return x / 2; }` exists only for integers. Yours is scale, for floats."], "ctx": {"kind": "item"}, "grading": {"structure_alts": ["template <typename T, std::enable_if_t<std::is_floating_point_v<T>, int> = 0>\nT scale(T x, T s) { return s * x; }"]}},
  {"id": "cpp_mas_04", "tier": "master", "tags": ["templates", "compile-time"], "prompt": "Define template <typename T> T epsilon() that uses if constexpr (std::is_same_v<T, float>) to return 1e-6f for float and otherwise 1e-12 (the eps a layer norm adds before dividing).", "canonical": "template <typename T>\nT epsilon() {\n    if constexpr (std::is_same_v<T, float>) return 1e-6f;\n    else return 1e-12;\n}", "accept": ["template <typename T>\nT epsilon() {\n    if constexpr (std::is_same_v<T, float>) {\n        return 1e-6f;\n    } else {\n        return 1e-12;\n    }\n}", "template <class T>\nT epsilon() {\n    if constexpr (std::is_same_v<T, float>) return 1e-6f;\n    else return 1e-12;\n}", "template <typename T>\nT epsilon() {\n    if constexpr (std::is_same<T, float>::value) return 1e-6f;\n    else return 1e-12;\n}"], "reject": [{"input": "template <typename T>\nT epsilon() {\n    if (std::is_same_v<T, float>) return 1e-6f;\n    else return 1e-12;\n}", "why": "a runtime if: both branches are compiled for every T", "compiles": true}, {"input": "template <typename T>\nT epsilon() {\n    constexpr if (std::is_same_v<T, float>) return 1e-6f;\n    else return 1e-12;\n}", "why": "the spelling is if constexpr", "compiles": false}, {"input": "template <typename T>\nT epsilon() {\n    if constexpr (T == float) return 1e-6f;\n    else return 1e-12;\n}", "why": "types cannot be compared with ==", "compiles": false}], "hints": ["The branch must be chosen at compile time, so only one return statement is checked for each T.", "if constexpr (cond) discards the false branch once T is known; a runtime if compiles both. std::is_same_v<T, float> tests the type.", "`template <typename T> int bits() { if constexpr (std::is_same_v<T, double>) return 64; else return 32; }` picks by type. Yours returns epsilons, float first."], "ctx": {"kind": "item"}, "grading": {"required": ["if constexpr"]}},
  {"id": "cpp_mas_05", "tier": "master", "tags": ["memory-layout"], "prompt": "Define a struct named Lane8, aligned to 32 bytes with alignas(32), holding float v[8]: eight activations, one AVX register.", "canonical": "struct alignas(32) Lane8 { float v[8]; };", "accept": ["struct alignas(32) Lane8 {\n    float v[8];\n};", "struct alignas(32) Lane8 {\n    float v[8] ;\n};"], "reject": [{"input": "alignas(32) struct Lane8 { float v[8]; };", "why": "alignas in front of struct is ignored (only a warning): the type is not aligned", "compiles": true}, {"input": "struct Lane8 { float v[8]; } alignas(32);", "why": "alignas goes between struct and the name", "compiles": true}, {"input": "struct alignas(8) Lane8 { float v[8]; };", "why": "8-byte alignment; an AVX register is 32 bytes", "compiles": true}], "hints": ["Alignment is requested on the class head, between struct and the name.", "struct alignas(N) S { ... }; makes every S start on an N-byte boundary. Written before struct, alignas is ignored. An AVX register holds eight floats, 32 bytes.", "`struct alignas(16) Quad { float v[4]; };` fits one SSE register. Yours holds eight floats aligned for AVX."], "ctx": {"kind": "item"}},
  {"id": "cpp_mas_06", "tier": "master", "tags": ["memory-layout"], "prompt": "A C x H x W tensor is stored contiguously in row-major (CHW) order. Given ints C, H, W and indices c, h, w, declare std::size_t idx as the element's flat offset in Horner form: start from c, scale by the next dimension, add the next index, and repeat.", "canonical": "std::size_t idx = (c * H + h) * W + w;", "accept": ["size_t idx = (c * H + h) * W + w;", "std::size_t idx = c * H * W + h * W + w;", "std::size_t idx = w + W * (h + H * c);", "const std::size_t idx = (c * H + h) * W + w;"], "reject": [{"input": "std::size_t idx = (c * W + w) * H + h;", "why": "treats the layout as CWH", "compiles": true}, {"input": "std::size_t idx = c * H + h * W + w;", "why": "c is scaled by H only, not by H * W", "compiles": true}, {"input": "std::size_t idx = c * h * w;", "why": "multiplies indices instead of strides", "compiles": true}], "hints": ["Start from c, multiply by the next dimension, add the next index, and repeat.", "In row-major order each index is scaled by the product of all later dimensions. Horner form folds that into one running value: multiply by a dimension, then add the next index.", "`std::size_t off = r * cols + k;` is the 2-D version. Extend it to three indices for the CHW tensor, named idx."], "ctx": {"kind": "fn", "sig": "void _q(int C, int H, int W, int c, int h, int w)"}, "grading": {"structure_alts": ["std::size_t idx = c * H * W + h * W + w;"]}},
  {"id": "cpp_mas_07", "tier": "master", "tags": ["performance", "containers"], "prompt": "Given std::size_t n, declare an empty std::vector<float> named activations, then reserve capacity for n elements so the push_back loop that follows never reallocates.", "canonical": "std::vector<float> activations;\nactivations.reserve(n);", "accept": ["std::vector<float> activations{};\nactivations.reserve(n);", "std::vector<float> activations; activations.reserve(n);"], "reject": [{"input": "std::vector<float> activations(n);", "why": "n zeros already: the push_backs land after them", "compiles": true}, {"input": "std::vector<float> activations;\nactivations.resize(n);", "why": "resize adds n elements; reserve only allocates", "compiles": true}, {"input": "std::vector<float> activations.reserve(n);", "why": "a declaration cannot call a member", "compiles": false}], "hints": ["Allocate capacity without adding any elements.", "reserve(n) allocates room for n elements and leaves size() at 0, so later push_backs do not reallocate. resize(n) and the (n) constructor add n elements.", "`std::vector<int> ids; ids.reserve(64);` prepares 64 slots. Yours names the vector activations and reserves n floats."], "ctx": {"kind": "fn", "sig": "void _q(std::size_t n)"}, "grading": {"structure_alts": ["std::vector<float> activations{};\nactivations.reserve(n);"]}},
  {"id": "cpp_mas_08", "tier": "master", "tags": ["performance", "memory-layout"], "prompt": "Add 8 floats with AVX: given const float* a, const float* b and float* out, load a into __m256 va and b into __m256 vb with _mm256_loadu_ps, then store _mm256_add_ps(va, vb) to out with _mm256_storeu_ps.", "canonical": "__m256 va = _mm256_loadu_ps(a);\n__m256 vb = _mm256_loadu_ps(b);\n_mm256_storeu_ps(out, _mm256_add_ps(va, vb));", "accept": ["const __m256 va = _mm256_loadu_ps(a);\nconst __m256 vb = _mm256_loadu_ps(b);\n_mm256_storeu_ps(out, _mm256_add_ps(va, vb));", "auto va = _mm256_loadu_ps(a);\nauto vb = _mm256_loadu_ps(b);\n_mm256_storeu_ps(out, _mm256_add_ps(va, vb));", "__m256 va = _mm256_loadu_ps(a);\n__m256 vb = _mm256_loadu_ps(b);\n_mm256_storeu_ps(out, _mm256_add_ps(vb, va));", "__m256 va = _mm256_loadu_ps(a);\n__m256 vb = _mm256_loadu_ps(b);\n__m256 vsum = _mm256_add_ps(va, vb);\n_mm256_storeu_ps(out, vsum);"], "reject": [{"input": "__m256 va = _mm256_load_ps(a);\n__m256 vb = _mm256_load_ps(b);\n_mm256_storeu_ps(out, _mm256_add_ps(va, vb));", "why": "aligned loads fault unless a and b are 32-byte aligned", "compiles": true}, {"input": "__m256 va = _mm256_loadu_ps(a);\n__m256 vb = _mm256_loadu_ps(b);\n_mm256_storeu_ps(out, _mm_add_ps(va, vb));", "why": "_mm_add_ps is the 128-bit SSE add", "compiles": false}, {"input": "__m256 va = _mm256_loadu_ps(a);\n__m256 vb = _mm256_loadu_ps(b);\n_mm256_storeu_ps(out, va + vb);", "why": "operator+ on __m256 is a GCC/Clang extension (not MSVC); the prompt asks for _mm256_add_ps", "compiles": true}], "hints": ["Load both arrays into __m256 registers, add them with the AVX intrinsic, then store.", "_mm256_loadu_ps reads 8 floats from any address; _mm256_load_ps needs 32-byte alignment. _mm256_add_ps adds lane by lane and _mm256_storeu_ps writes 8 floats.", "`__m256 vx = _mm256_loadu_ps(x); _mm256_storeu_ps(y, _mm256_mul_ps(vx, vx));` squares 8 floats. Yours adds a and b into out."], "ctx": {"kind": "fn", "sig": "void _q(const float* a, const float* b, float* out)"}, "grading": {"structure_alts": ["__m256 va = _mm256_loadu_ps(a);\n__m256 vb = _mm256_loadu_ps(b);\n__m256 vsum = _mm256_add_ps(va, vb);\n_mm256_storeu_ps(out, vsum);"], "gate_flags": ["-mavx2"]}},
  {"id": "cpp_mas_09", "tier": "master", "tags": ["performance", "memory-layout"], "prompt": "n x n matmul, all row-major: given float* C, const float* A, const float* B and int n, write the triple loop in i, k, j order (innermost j walks memory contiguously) with int loop variables, accumulating C[i * n + j] += A[i * n + k] * B[k * n + j].", "canonical": "for (int i = 0; i < n; ++i)\n    for (int k = 0; k < n; ++k)\n        for (int j = 0; j < n; ++j)\n            C[i * n + j] += A[i * n + k] * B[k * n + j];", "accept": ["for (int i = 0; i < n; ++i) {\n    for (int k = 0; k < n; ++k) {\n        for (int j = 0; j < n; ++j) {\n            C[i * n + j] += A[i * n + k] * B[k * n + j];\n        }\n    }\n}", "for (int i = 0; i < n; i++)\n    for (int k = 0; k < n; k++)\n        for (int j = 0; j < n; j++)\n            C[i * n + j] += A[i * n + k] * B[k * n + j];", "for (int i = 0; i < n; ++i)\n    for (int k = 0; k < n; ++k)\n        for (int j = 0; j < n; ++j)\n            C[i * n + j] += B[k * n + j] * A[i * n + k];"], "reject": [{"input": "for (int i = 0; i < n; ++i)\n    for (int j = 0; j < n; ++j)\n        for (int k = 0; k < n; ++k)\n            C[i * n + j] += A[i * n + k] * B[k * n + j];", "why": "i-j-k order: the innermost loop strides B by n", "compiles": true}, {"input": "for (int i = 0; i < n; ++i)\n    for (int k = 0; k < n; ++k)\n        for (int j = 0; j < n; ++j)\n            C[i * n + j] = A[i * n + k] * B[k * n + j];", "why": "= overwrites instead of accumulating", "compiles": true}, {"input": "for (int i = 0; i < n; ++i)\n    for (int k = 0; k < n; ++k)\n        for (int j = 0; j < n; ++j)\n            C[i][j] += A[i][k] * B[k][j];", "why": "the matrices are flat pointers", "compiles": false}], "hints": ["Put k in the middle loop so the innermost j walks B and C row by row.", "In row-major storage consecutive j are adjacent in memory. With j innermost, B and C stream contiguously; with k innermost, every step of B jumps n floats.", "`for (int i = 0; i < n; ++i) for (int j = 0; j < n; ++j) y[i] += M[i * n + j] * x[j];` is a matrix-vector product. Yours is the full matmul in i, k, j order."], "ctx": {"kind": "fn", "sig": "void _q(float* C, const float* A, const float* B, int n)"}},
  {"id": "cpp_mas_10", "tier": "master", "tags": ["strings", "performance"], "prompt": "Define count_tokens taking a std::string_view text (no copy of the caller's string) and returning std::size_t: the number of spaces in text plus 1, counted with std::count.", "canonical": "std::size_t count_tokens(std::string_view text) { return std::count(text.begin(), text.end(), ' ') + 1; }", "accept": ["size_t count_tokens(std::string_view text) { return std::count(text.begin(), text.end(), ' ') + 1; }", "std::size_t count_tokens(std::string_view text) {\n    return std::count(text.begin(), text.end(), ' ') + 1;\n}"], "reject": [{"input": "std::size_t count_tokens(std::string text) { return std::count(text.begin(), text.end(), ' ') + 1; }", "why": "by-value std::string copies the text", "compiles": true}, {"input": "std::size_t count_tokens(std::string_view text) { return std::count(text, ' ') + 1; }", "why": "std::count takes an iterator range", "compiles": false}, {"input": "std::size_t count_tokens(std::string_view text) { return std::count(text.begin(), text.end(), \" \") + 1; }", "why": "compares chars with a string literal", "compiles": false}], "hints": ["Take a non-owning view of the text and count one character with an algorithm.", "std::string_view is a pointer and a length, so passing it copies no characters. std::count(first, last, value) counts matches; compare with a char ' ', not a string.", "`std::size_t count_commas(std::string_view s) { return std::count(s.begin(), s.end(), ','); }` counts commas. Yours counts spaces and adds 1."], "ctx": {"kind": "item"}, "grading": {"required": ["string_view"]}}
 ],
 "cuda": [
  {"id": "cuda_intro_01", "tier": "introductory", "tags": ["kernels"], "prompt": "Declare a kernel named fill that takes float* out and int n, with an empty body.", "canonical": "__global__ void fill(float* out, int n) {}", "accept": ["__global__ void fill(float *out, int n) { }", "__global__\nvoid fill(float* out, int n) {}", "void __global__ fill(float* out, int n) {}"], "reject": [{"input": "__device__ void fill(float* out, int n) {}", "why": "a __device__ function cannot be launched from the host", "compiles": true}, {"input": "__global__ float fill(float* out, int n) {}", "why": "a kernel must return void", "compiles": false}, {"input": "void fill(float* out, int n) {}", "why": "an ordinary host function", "compiles": true}], "hints": ["Kernels need a qualifier that makes them launchable from the host, and they return void.", "__global__ marks a kernel: it runs on the GPU and is launched from host code. __device__ helpers run on the GPU but cannot be launched. A kernel returns void.", "`__global__ void zero(int* buf, int len) {}` declares an empty kernel over ints. Yours is fill, over floats."], "ctx": {"kind": "item"}},
  {"id": "cuda_intro_02", "tier": "introductory", "tags": ["thread-indexing"], "prompt": "Inside a kernel, declare int i as this thread's global index in a 1-D grid: block index times block size plus thread index.", "canonical": "int i = blockIdx.x * blockDim.x + threadIdx.x;", "accept": ["int i = threadIdx.x + blockIdx.x * blockDim.x;", "int i = blockDim.x * blockIdx.x + threadIdx.x;", "const int i = blockIdx.x * blockDim.x + threadIdx.x;", "int i = (blockIdx.x * blockDim.x) + threadIdx.x;"], "reject": [{"input": "int i = blockIdx.x + threadIdx.x;", "why": "block index is not scaled by the block size", "compiles": true}, {"input": "int i = blockIdx.x * gridDim.x + threadIdx.x;", "why": "gridDim is the number of blocks, not threads per block", "compiles": true}, {"input": "int i = threadIdx;", "why": "threadIdx is a uint3; use .x", "compiles": false}], "hints": ["Each block holds blockDim.x threads. Skip the blocks before this one, then add the thread's position.", "blockIdx.x is the block number, blockDim.x the threads per block and threadIdx.x the position inside the block. gridDim.x counts blocks, not threads.", "`int row = blockIdx.y * blockDim.y + threadIdx.y;` is the same formula on the y axis. Yours is the 1-D x index, named i."], "ctx": {"kind": "fn", "sig": "__global__ void _q(float* out, int n)"}},
  {"id": "cuda_intro_03", "tier": "introductory", "tags": ["launch-config", "kernels"], "prompt": "Launch kernel fill with blocks blocks of threads threads each, passing out and n.", "canonical": "fill<<<blocks, threads>>>(out, n);", "accept": ["fill<<< blocks, threads >>>(out, n);", "fill<<<dim3(blocks), dim3(threads)>>>(out, n);", "fill <<<blocks, threads>>> (out, n);"], "reject": [{"input": "fill<<<threads, blocks>>>(out, n);", "why": "grid size comes first, then block size", "compiles": true}, {"input": "fill(out, n);", "why": "a kernel call needs a <<<grid, block>>> configuration", "compiles": false}, {"input": "fill<<blocks, threads>>(out, n);", "why": "the launch brackets are triple", "compiles": false}], "hints": ["The launch configuration sits between triple angle brackets: grid first, then block.", "kernel<<<grid, block>>>(args) starts grid times block threads. The first value is how many blocks, the second how many threads per block.", "`zero<<<groups, width>>>(buf, len);` launches zero. Launch fill with blocks and threads, passing out and n."], "ctx": {"kind": "fn", "sig": "void _q(float* out, int n, int blocks, int threads)", "prelude": "__global__ void fill(float* out, int n) {}"}},
  {"id": "cuda_intro_04", "tier": "introductory", "tags": ["kernels"], "prompt": "Define a __device__ function named square that takes float x and returns x * x.", "canonical": "__device__ float square(float x) { return x * x; }", "accept": ["__device__ float square(float x) {\n    return x * x;\n}", "__device__ inline float square(float x) { return x * x; }", "__device__ __forceinline__ float square(float x) { return x * x; }"], "reject": [{"input": "__global__ float square(float x) { return x * x; }", "why": "kernels return void and are launched, not called", "compiles": false}, {"input": "float square(float x) { return x * x; }", "why": "host-only: kernels cannot call it", "compiles": true}, {"input": "__device__ float square(float x) { return x ^ 2; }", "why": "^ is XOR and needs integer operands", "compiles": false}], "hints": ["A GPU-side helper that kernels call needs a qualifier, but it is not a kernel.", "__device__ functions run on the GPU and are called from kernels or other device functions. They may return values; only __global__ must return void.", "`__device__ float twice(float v) { return v + v; }` doubles a value on the device. Yours squares x."], "ctx": {"kind": "item"}},
  {"id": "cuda_intro_05", "tier": "introductory", "tags": ["launch-config"], "prompt": "Given int n elements and int threads per block, declare int blocks as the smallest block count that covers all n, with integer ceiling division.", "canonical": "int blocks = (n + threads - 1) / threads;", "accept": ["const int blocks = (n + threads - 1) / threads;", "auto blocks = (n + threads - 1) / threads;", "int blocks = (n - 1 + threads) / threads;", "int blocks{(n + threads - 1) / threads};"], "reject": [{"input": "int blocks = n / threads;", "why": "drops the tail when n is not a multiple of threads", "compiles": true}, {"input": "int blocks = ceil(n / threads);", "why": "n / threads is already integer division: ceil sees a whole number", "compiles": true}, {"input": "int blocks = n / threads + 1;", "why": "one block too many when n divides evenly", "compiles": true}, {"input": "int blocks = n + threads - 1 / threads;", "why": "precedence: only 1 is divided by threads", "compiles": true, "new": true}], "hints": ["Integer division rounds down. Add enough before dividing so a partial block still counts.", "Ceiling division in integers adds divisor - 1 to the dividend first. n / threads drops the tail, and n / threads + 1 adds a spare block when n divides evenly.", "`int pages = (lines + 49) / 50;` rounds up for 50 lines a page. Yours divides n by threads, a variable."], "ctx": {"kind": "fn", "sig": "void _q(int n, int threads)"}},
  {"id": "cuda_intro_06", "tier": "introductory", "tags": ["synchronization", "error-handling"], "prompt": "Launch fill<<<blocks, threads>>>(out, n), then wait for the GPU to finish with cudaDeviceSynchronize, keeping its return value in cudaError_t err (kernel faults surface there).", "canonical": "fill<<<blocks, threads>>>(out, n);\ncudaError_t err = cudaDeviceSynchronize();", "accept": ["fill<<<blocks, threads>>>(out, n);\nauto err = cudaDeviceSynchronize();", "fill<<<blocks, threads>>>(out, n);\nconst cudaError_t err = cudaDeviceSynchronize();", "fill<<<blocks, threads>>>(out, n);\ncudaError_t err{cudaDeviceSynchronize()};"], "reject": [{"input": "fill<<<blocks, threads>>>(out, n);\n__syncthreads();", "why": "__syncthreads is a device-side barrier inside a block", "compiles": false}, {"input": "fill<<<blocks, threads>>>(out, n);\ncudaError_t err = cudaGetLastError();", "why": "reports launch errors but does not wait for the kernel", "compiles": true}, {"input": "cudaError_t err = cudaDeviceSynchronize();\nfill<<<blocks, threads>>>(out, n);", "why": "waits before the launch, not after", "compiles": true}], "hints": ["Kernel launches are asynchronous. Which runtime call blocks the host until the GPU is done?", "cudaDeviceSynchronize() waits for all earlier GPU work and returns any error from it, including faults inside the kernel. __syncthreads() is a barrier inside a block, not a host call.", "`zero<<<groups, width>>>(buf, len); cudaError_t status = cudaDeviceSynchronize();` waits for zero. Yours launches fill and keeps the result in err."], "ctx": {"kind": "fn", "sig": "void _q(float* out, int n, int blocks, int threads)", "prelude": "__global__ void fill(float* out, int n) {}"}},
  {"id": "cuda_intro_07", "tier": "introductory", "tags": ["launch-config"], "prompt": "Declare a dim3 named block describing a 16 x 16 thread block (one thread per pixel of a 16 x 16 image tile).", "canonical": "dim3 block(16, 16);", "accept": ["dim3 block{16, 16};", "dim3 block(16, 16, 1);", "dim3 block = dim3(16, 16);"], "reject": [{"input": "dim3 block(16 * 16);", "why": "256 x 1 x 1: a flat block, not 16 x 16", "compiles": true}, {"input": "dim3 block = 256;", "why": "converts to 256 x 1 x 1", "compiles": true}, {"input": "dim3 block[16][16];", "why": "an array of dim3 values", "compiles": true}], "hints": ["dim3 takes up to three sizes: x, y, z. Unspecified ones are 1.", "dim3 b(x, y) describes an x by y by 1 block. A single number makes a flat block: dim3(256) is 256 by 1 by 1, not 16 by 16.", "`dim3 tile(8, 8);` is an 8 x 8 block. Yours is 16 x 16 and named block."], "ctx": {"kind": "fn", "sig": "void _q()"}, "grading": {"init": {"block": "copy"}}},
  {"id": "cuda_intro_08", "tier": "introductory", "tags": ["thread-indexing"], "prompt": "In a 2-D kernel over a matrix, declare int row from the y components (blockIdx.y, blockDim.y, threadIdx.y), then int col from the x components.", "canonical": "int row = blockIdx.y * blockDim.y + threadIdx.y;\nint col = blockIdx.x * blockDim.x + threadIdx.x;", "accept": ["int row = threadIdx.y + blockIdx.y * blockDim.y;\nint col = threadIdx.x + blockIdx.x * blockDim.x;", "const int row = blockIdx.y * blockDim.y + threadIdx.y;\nconst int col = blockIdx.x * blockDim.x + threadIdx.x;", "int row = blockDim.y * blockIdx.y + threadIdx.y;\nint col = blockDim.x * blockIdx.x + threadIdx.x;"], "reject": [{"input": "int row = blockIdx.x * blockDim.x + threadIdx.x;\nint col = blockIdx.y * blockDim.y + threadIdx.y;", "why": "row and col swapped: x is the column", "compiles": true}, {"input": "int row = blockIdx.y * blockDim.x + threadIdx.y;\nint col = blockIdx.x * blockDim.x + threadIdx.x;", "why": "row scales by blockDim.x", "compiles": true}, {"input": "int row = threadIdx.y;\nint col = threadIdx.x;", "why": "block-local only: every block computes the same cells", "compiles": true}], "hints": ["y components give the row, x components give the column. Same formula, two axes.", "Each axis has its own block index, block size and thread index. Never mix .x and .y in one formula; that is the classic 2-D indexing bug.", "`int z = blockIdx.z * blockDim.z + threadIdx.z;` indexes depth. Yours declares row from y, then col from x."], "ctx": {"kind": "fn", "sig": "__global__ void _q(float* img, int w, int h)"}},
  {"id": "cuda_intro_09", "tier": "introductory", "tags": ["kernels"], "prompt": "Define relu so it can be called from both host and device code: it takes float x and returns x > 0.0f ? x : 0.0f.", "canonical": "__host__ __device__ float relu(float x) { return x > 0.0f ? x : 0.0f; }", "accept": ["__device__ __host__ float relu(float x) { return x > 0.0f ? x : 0.0f; }", "__host__ __device__ float relu(float x) { return (x > 0.0f) ? x : 0.0f; }", "__host__ __device__ float relu(float x) {\n    return x > 0.0f ? x : 0.0f;\n}", "__host__ __device__ float relu(float x) { return x > 0.f ? x : 0.f; }"], "reject": [{"input": "__device__ float relu(float x) { return x > 0.0f ? x : 0.0f; }", "why": "device-only: host code cannot call it", "compiles": true}, {"input": "__global__ float relu(float x) { return x > 0.0f ? x : 0.0f; }", "why": "kernels return void", "compiles": false}, {"input": "__host__ float relu(float x) { return x > 0.0f ? x : 0.0f; }", "why": "host-only", "compiles": true}], "hints": ["One function, two kinds of caller: CPU code and GPU code. Combine qualifiers.", "__host__ __device__ compiles a function for both sides, so host code and kernels can call it. __device__ alone is GPU-only, and __global__ is for kernels.", "`__host__ __device__ float clamp01(float v) { return v < 0.0f ? 0.0f : (v > 1.0f ? 1.0f : v); }` works on both sides. Yours is relu, with one comparison."], "ctx": {"kind": "item"}},
  {"id": "cuda_intro_10", "tier": "introductory", "tags": ["launch-config", "thread-indexing"], "prompt": "Given int w, int h and dim3 block (16 x 16), declare dim3 grid covering a w x h image (x from w and block.x, y from h and block.y, each by ceiling division), then launch conv2d<<<grid, block>>>(img, w, h).", "canonical": "dim3 grid((w + block.x - 1) / block.x, (h + block.y - 1) / block.y);\nconv2d<<<grid, block>>>(img, w, h);", "accept": ["dim3 grid{(w + block.x - 1) / block.x, (h + block.y - 1) / block.y};\nconv2d<<<grid, block>>>(img, w, h);", "dim3 grid((w - 1 + block.x) / block.x, (h - 1 + block.y) / block.y);\nconv2d<<<grid, block>>>(img, w, h);", "dim3 grid((w + block.x - 1) / block.x,\n          (h + block.y - 1) / block.y);\nconv2d<<< grid, block >>>(img, w, h);"], "reject": [{"input": "dim3 grid((h + block.y - 1) / block.y, (w + block.x - 1) / block.x);\nconv2d<<<grid, block>>>(img, w, h);", "why": "x and y swapped: wrong for non-square images", "compiles": true}, {"input": "dim3 grid(w / block.x, h / block.y);\nconv2d<<<grid, block>>>(img, w, h);", "why": "floor division misses the edge pixels", "compiles": true}, {"input": "dim3 grid((w + block.x - 1) / block.x, (h + block.y - 1) / block.y);\nconv2d<<<block, grid>>>(img, w, h);", "why": "grid and block swapped in the launch", "compiles": true}], "hints": ["Ceiling-divide each image dimension by the matching block dimension, then launch grid before block.", "dim3 grid(gx, gy) holds the block count per axis: x from the width, y from the height. The launch takes grid first, then block.", "`dim3 g((n + b.x - 1) / b.x); scan<<<g, b>>>(v, n);` covers a 1-D array. Yours covers w and h, then launches conv2d."], "ctx": {"kind": "fn", "sig": "void _q(float* img, int w, int h, dim3 block)", "prelude": "__global__ void conv2d(float* img, int w, int h) {}"}, "grading": {"init": {"grid": "copy"}}},
  {"id": "cuda_ama_01", "tier": "amateur", "tags": ["kernels", "thread-indexing"], "prompt": "Define kernel vec_add(const float* a, const float* b, float* c, int n): declare int i as the global index, and if i < n set c[i] = a[i] + b[i].", "canonical": "__global__ void vec_add(const float* a, const float* b, float* c, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i < n) c[i] = a[i] + b[i];\n}", "accept": ["__global__ void vec_add(const float* a, const float* b, float* c, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i < n) {\n        c[i] = a[i] + b[i];\n    }\n}", "__global__ void vec_add(const float *a, const float *b, float *c, int n) {\n    int i = threadIdx.x + blockIdx.x * blockDim.x;\n    if (i < n) c[i] = a[i] + b[i];\n}", "__global__ void vec_add(const float* a, const float* b, float* c, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i < n) c[i] = b[i] + a[i];\n}", "__global__ void vec_add(const float* a, const float* b, float* c, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i >= n) return;\n    c[i] = a[i] + b[i];\n}"], "reject": [{"input": "__global__ void vec_add(const float* a, const float* b, float* c, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    c[i] = a[i] + b[i];\n}", "why": "no bounds check: the last block writes past n", "compiles": true}, {"input": "__global__ void vec_add(const float* a, const float* b, float* c, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i <= n) c[i] = a[i] + b[i];\n}", "why": "i == n is out of bounds", "compiles": true}, {"input": "__global__ void vec_add(const float* a, const float* b, float* c, int n) {\n    int i = threadIdx.x;\n    if (i < n) c[i] = a[i] + b[i];\n}", "why": "block-local index: every block writes the first blockDim.x elements", "compiles": true}], "hints": ["Compute the global index, then guard it before touching memory.", "Grids round up to whole blocks, so the last block has threads past n. if (i < n) keeps them out of range; i <= n lets one extra thread through.", "`__global__ void vec_sub(const float* a, const float* b, float* c, int n)` would set c[i] = a[i] - b[i] behind the same guard. Yours adds."], "ctx": {"kind": "item"}},
  {"id": "cuda_ama_02", "tier": "amateur", "tags": ["memory-management", "error-handling"], "prompt": "Given float* d_x (declared) and int n, allocate room for n floats on the device with cudaMalloc, keeping the returned status in cudaError_t err.", "canonical": "cudaError_t err = cudaMalloc(&d_x, n * sizeof(float));", "accept": ["cudaError_t err = cudaMalloc((void**)&d_x, n * sizeof(float));", "cudaError_t err = cudaMalloc(&d_x, sizeof(float) * n);", "auto err = cudaMalloc(&d_x, n * sizeof(float));", "cudaError_t err = cudaMalloc(reinterpret_cast<void**>(&d_x), n * sizeof(float));"], "reject": [{"input": "cudaError_t err = cudaMalloc(d_x, n * sizeof(float));", "why": "cudaMalloc needs the address of the pointer", "compiles": false}, {"input": "cudaError_t err = cudaMalloc(&d_x, n);", "why": "n bytes, not n floats", "compiles": true}, {"input": "float* d_y = cudaMalloc(n * sizeof(float));", "why": "cudaMalloc returns a status, not a pointer", "compiles": false}], "hints": ["cudaMalloc writes the new device address into your pointer, so pass the pointer's address.", "cudaMalloc(&p, bytes) allocates bytes on the device and stores the address in p. The size is in bytes, so multiply the count by sizeof(float). It returns a cudaError_t.", "`cudaError_t st = cudaMalloc(&d_idx, m * sizeof(int));` allocates m ints. Yours allocates n floats into d_x and keeps err."], "ctx": {"kind": "fn", "sig": "void _q(int n)", "pre": "float* d_x;"}},
  {"id": "cuda_ama_03", "tier": "amateur", "tags": ["memory-management"], "prompt": "Copy the input batch, n floats, from host pointer h_x to device pointer d_x with cudaMemcpy.", "canonical": "cudaMemcpy(d_x, h_x, n * sizeof(float), cudaMemcpyHostToDevice);", "accept": ["cudaMemcpy(d_x, h_x, sizeof(float) * n, cudaMemcpyHostToDevice);", "cudaMemcpy( d_x, h_x, n * sizeof(float), cudaMemcpyHostToDevice );", "cudaError_t err = cudaMemcpy(d_x, h_x, n * sizeof(float), cudaMemcpyHostToDevice);"], "reject": [{"input": "cudaMemcpy(h_x, d_x, n * sizeof(float), cudaMemcpyHostToDevice);", "why": "destination comes first (and h_x is const)", "compiles": false}, {"input": "cudaMemcpy(d_x, h_x, n * sizeof(float), cudaMemcpyDeviceToHost);", "why": "wrong direction", "compiles": true}, {"input": "cudaMemcpy(d_x, h_x, n, cudaMemcpyHostToDevice);", "why": "n bytes, not n floats", "compiles": true}], "hints": ["cudaMemcpy takes the destination first, then the source, the bytes and a direction.", "cudaMemcpy(dst, src, bytes, kind) follows memcpy's argument order. Uploading input uses cudaMemcpyHostToDevice, and the size is in bytes.", "`cudaMemcpy(d_ids, h_ids, m * sizeof(int), cudaMemcpyHostToDevice);` uploads ints. Yours uploads n floats from h_x to d_x."], "ctx": {"kind": "fn", "sig": "void _q(float* d_x, const float* h_x, int n)"}},
  {"id": "cuda_ama_04", "tier": "amateur", "tags": ["memory-management"], "prompt": "Copy the model's n predictions back from device pointer d_out to host pointer h_out with cudaMemcpy.", "canonical": "cudaMemcpy(h_out, d_out, n * sizeof(float), cudaMemcpyDeviceToHost);", "accept": ["cudaMemcpy(h_out, d_out, sizeof(float) * n, cudaMemcpyDeviceToHost);", "cudaError_t err = cudaMemcpy(h_out, d_out, n * sizeof(float), cudaMemcpyDeviceToHost);", "cudaMemcpy(h_out, d_out, n * sizeof(*h_out), cudaMemcpyDeviceToHost);"], "reject": [{"input": "cudaMemcpy(h_out, d_out, n * sizeof(float), cudaMemcpyHostToDevice);", "why": "wrong direction", "compiles": true}, {"input": "cudaMemcpy(d_out, h_out, n * sizeof(float), cudaMemcpyDeviceToHost);", "why": "destination comes first (and d_out is const)", "compiles": false}, {"input": "memcpy(h_out, d_out, n * sizeof(float));", "why": "host memcpy cannot read device memory", "compiles": true}], "hints": ["Same call as an upload, but now the host pointer is the destination.", "Downloading results uses cudaMemcpyDeviceToHost with the host buffer first. Plain memcpy cannot read device memory.", "`cudaMemcpy(h_ids, d_ids, m * sizeof(int), cudaMemcpyDeviceToHost);` downloads ints. Yours copies n floats from d_out to h_out."], "ctx": {"kind": "fn", "sig": "void _q(float* h_out, const float* d_out, int n)"}},
  {"id": "cuda_ama_05", "tier": "amateur", "tags": ["error-handling"], "prompt": "Right after a launch, store cudaGetLastError() in cudaError_t err and, if err is not cudaSuccess, print cudaGetErrorString(err) and a newline to std::cerr.", "canonical": "cudaError_t err = cudaGetLastError();\nif (err != cudaSuccess) std::cerr << cudaGetErrorString(err) << '\\n';", "accept": ["auto err = cudaGetLastError();\nif (err != cudaSuccess) std::cerr << cudaGetErrorString(err) << '\\n';", "cudaError_t err = cudaGetLastError();\nif (err != cudaSuccess) {\n    std::cerr << cudaGetErrorString(err) << '\\n';\n}", "cudaError_t err = cudaGetLastError();\nif (err != cudaSuccess) std::cerr << cudaGetErrorString(err) << std::endl;", "cudaError_t err = cudaGetLastError();\nif (err) std::cerr << cudaGetErrorString(err) << '\\n';"], "reject": [{"input": "cudaError_t err = cudaGetLastError();\nif (err != cudaSuccess) std::cerr << err << '\\n';", "why": "prints the enum's number, not its message", "compiles": true}, {"input": "cudaError_t err = cudaGetLastError();\nif (err == cudaSuccess) std::cerr << cudaGetErrorString(err) << '\\n';", "why": "prints only on success", "compiles": true}, {"input": "cudaError_t err = cudaGetLastError;\nif (err != cudaSuccess) std::cerr << cudaGetErrorString(err) << '\\n';", "why": "names the function without calling it", "compiles": false}], "hints": ["Launch errors are reported by a runtime call made after the launch. Turn the code into text before printing.", "cudaGetLastError() returns the error from the most recent launch. cudaGetErrorString(err) gives readable text; printing err itself shows only a number.", "`cudaError_t st = cudaDeviceSynchronize(); if (st != cudaSuccess) std::cerr << \"sync failed\\n\";` checks a sync. Yours checks the launch and prints the error string."], "ctx": {"kind": "fn", "sig": "void _q(float* out, int n, int blocks, int threads)", "pre": "fill<<<blocks, threads>>>(out, n);", "prelude": "__global__ void fill(float* out, int n) {}"}, "grading": {"structure_alts": ["cudaError_t err = cudaGetLastError();\nif (err) std::cerr << cudaGetErrorString(err) << '\\n';"]}},
  {"id": "cuda_ama_06", "tier": "amateur", "tags": ["memory-management"], "prompt": "Zero the gradient buffer d_grad (n floats, on the device) with cudaMemset.", "canonical": "cudaMemset(d_grad, 0, n * sizeof(float));", "accept": ["cudaMemset(d_grad, 0, sizeof(float) * n);", "cudaMemset(d_grad, 0, n * sizeof(*d_grad));", "cudaError_t err = cudaMemset(d_grad, 0, n * sizeof(float));"], "reject": [{"input": "cudaMemset(d_grad, 0, n);", "why": "n bytes: only a quarter of the floats", "compiles": true}, {"input": "memset(d_grad, 0, n * sizeof(float));", "why": "host memset on a device pointer", "compiles": true}, {"input": "cudaMemset(d_grad, n * sizeof(float));", "why": "the byte value argument is missing", "compiles": false}], "hints": ["There is a device counterpart of memset. Its size is in bytes too.", "cudaMemset(ptr, value, bytes) sets every byte of a device buffer. All-zero bytes make 0.0f floats, so value 0 works. Host memset cannot touch device memory.", "`cudaMemset(d_mask, 0, m * sizeof(int));` clears m ints. Yours clears n floats in d_grad."], "ctx": {"kind": "fn", "sig": "void _q(float* d_grad, int n)"}},
  {"id": "cuda_ama_07", "tier": "amateur", "tags": ["kernels", "thread-indexing"], "prompt": "Define kernel scale(float* x, float s, int n) that scales activations in place: declare int i as the global index, return early if i >= n, then multiply x[i] by s.", "canonical": "__global__ void scale(float* x, float s, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i >= n) return;\n    x[i] *= s;\n}", "accept": ["__global__ void scale(float* x, float s, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i >= n) return;\n    x[i] = x[i] * s;\n}", "__global__ void scale(float *x, float s, int n) {\n    int i = threadIdx.x + blockIdx.x * blockDim.x;\n    if (i >= n) return;\n    x[i] *= s;\n}", "__global__ void scale(float* x, float s, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i >= n) { return; }\n    x[i] = s * x[i];\n}"], "reject": [{"input": "__global__ void scale(float* x, float s, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i > n) return;\n    x[i] *= s;\n}", "why": "lets i == n through", "compiles": true}, {"input": "__global__ void scale(float* x, float s, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i < n) return;\n    x[i] *= s;\n}", "why": "inverted guard: in-range threads quit", "compiles": true}, {"input": "__global__ void scale(float* x, float s, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    x[i] *= s;\n}", "why": "no bounds check", "compiles": true}], "hints": ["Leave the kernel immediately when the thread has no element, then do the work.", "An early return is the mirror image of wrapping the work in if (i < n). Test with >=: i == n is already out of range.", "`if (i >= n) return; y[i] += a;` shifts y by a after the same guard. Yours multiplies x[i] by s inside the kernel scale."], "ctx": {"kind": "item"}},
  {"id": "cuda_ama_08", "tier": "amateur", "tags": ["kernels"], "prompt": "Define kernel relu(float* x, int n) that applies ReLU in place: declare int i as the global index and, if i < n, set x[i] = fmaxf(x[i], 0.0f).", "canonical": "__global__ void relu(float* x, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i < n) x[i] = fmaxf(x[i], 0.0f);\n}", "accept": ["__global__ void relu(float* x, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i < n) x[i] = fmaxf(0.0f, x[i]);\n}", "__global__ void relu(float* x, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i < n) {\n        x[i] = fmaxf(x[i], 0.0f);\n    }\n}", "__global__ void relu(float *x, int n) {\n    int i = threadIdx.x + blockIdx.x * blockDim.x;\n    if (i < n) x[i] = fmaxf(x[i], 0.f);\n}"], "reject": [{"input": "__global__ void relu(float* x, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    x[i] = fmaxf(x[i], 0.0f);\n}", "why": "no bounds check", "compiles": true}, {"input": "__global__ void relu(float* x, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i < n) x = fmaxf(x, 0.0f);\n}", "why": "x is the pointer, not the element", "compiles": false}, {"input": "__global__ void relu(float* x, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i < n) x[i] = fminf(x[i], 0.0f);\n}", "why": "fminf keeps the negatives", "compiles": true}], "hints": ["Guard the index, then replace each element with the larger of itself and zero.", "fmaxf(a, b) is the float maximum in device code. ReLU keeps positives and turns negatives into 0; fminf would do the opposite.", "`if (i < n) x[i] = fminf(x[i], 6.0f);` caps values at 6, the top half of ReLU6. Yours floors at 0 with fmaxf."], "ctx": {"kind": "item"}},
  {"id": "cuda_ama_09", "tier": "amateur", "tags": ["memory-management"], "prompt": "Given float* data (declared) and int n, allocate n floats of unified (managed) memory, reachable from host and device, with cudaMallocManaged.", "canonical": "cudaMallocManaged(&data, n * sizeof(float));", "accept": ["cudaMallocManaged((void**)&data, n * sizeof(float));", "cudaMallocManaged(&data, sizeof(float) * n);", "cudaError_t err = cudaMallocManaged(&data, n * sizeof(float));"], "reject": [{"input": "cudaMalloc(&data, n * sizeof(float));", "why": "device-only memory: the host cannot touch it", "compiles": true}, {"input": "data = (float*)malloc(n * sizeof(float));", "why": "host-only memory", "compiles": true}, {"input": "cudaMallocManaged(data, n * sizeof(float));", "why": "needs the address of the pointer", "compiles": false}], "hints": ["Unified memory has its own allocator, called the same way as cudaMalloc.", "cudaMallocManaged(&p, bytes) returns one pointer valid on host and device; the driver migrates pages on demand. cudaMalloc memory is device-only.", "`cudaMallocManaged(&counts, m * sizeof(int));` makes m managed ints. Yours allocates n floats into data."], "ctx": {"kind": "fn", "sig": "void _q(int n)", "pre": "float* data;"}},
  {"id": "cuda_ama_10", "tier": "amateur", "tags": ["kernels", "thread-indexing"], "prompt": "Define kernel add_bias(float* out, const float* bias, int n, int cols): out holds n values of a row-major matrix with cols columns. Declare int i as the global index and, if i < n, add bias[i % cols] to out[i].", "canonical": "__global__ void add_bias(float* out, const float* bias, int n, int cols) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i < n) out[i] += bias[i % cols];\n}", "accept": ["__global__ void add_bias(float* out, const float* bias, int n, int cols) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i < n) out[i] = out[i] + bias[i % cols];\n}", "__global__ void add_bias(float* out, const float* bias, int n, int cols) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i < n) {\n        out[i] += bias[i % cols];\n    }\n}", "__global__ void add_bias(float* out, const float* bias, int n, int cols) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i >= n) return;\n    out[i] += bias[i % cols];\n}"], "reject": [{"input": "__global__ void add_bias(float* out, const float* bias, int n, int cols) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i < n) out[i] += bias[i / cols];\n}", "why": "i / cols is the row; bias is per column", "compiles": true}, {"input": "__global__ void add_bias(float* out, const float* bias, int n, int cols) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i < n) out[i] += bias[i];\n}", "why": "bias has only cols entries", "compiles": true}, {"input": "__global__ void add_bias(float* out, const float* bias, int n, int cols) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    out[i] += bias[i % cols];\n}", "why": "no bounds check", "compiles": true}], "hints": ["In a row-major matrix, the column of flat index i is its remainder by cols.", "i / cols is the row and i % cols the column. A bias is per column, so index it by the column, and keep the i < n guard.", "`if (i < n) out[i] *= scale[i / cols];` scales each row by its own factor. Yours adds a per-column bias."], "ctx": {"kind": "item"}},
  {"id": "cuda_int_01", "tier": "intermediate", "tags": ["memory-spaces", "tiling"], "prompt": "Inside a kernel, declare a shared-memory array named tile of 256 floats, shared by every thread of the block.", "canonical": "__shared__ float tile[256];", "accept": ["__shared__ float tile[ 256 ];", "__shared__ float tile[16 * 16];", "__shared__  float  tile[256];"], "reject": [{"input": "__shared__ float tile[256] = {0};", "why": "__shared__ variables cannot have initializers", "compiles": false}, {"input": "float tile[256];", "why": "a per-thread local array, not shared", "compiles": true}, {"input": "__shared__ std::vector<float> tile(256);", "why": "no dynamic containers in shared memory", "compiles": false}], "hints": ["One qualifier puts an array in on-chip memory shared by the whole block.", "__shared__ variables exist once per block and every thread in it sees them. They cannot have initialisers. Without the qualifier the array belongs to each thread.", "`__shared__ int hist[64];` gives each block 64 shared counters. Yours holds 256 floats named tile."], "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* in)"}},
  {"id": "cuda_int_02", "tier": "intermediate", "tags": ["memory-spaces", "synchronization"], "prompt": "Given __shared__ float tile[256], int i (global index) and const float* in, copy in[i] into tile[threadIdx.x], then place a block-wide barrier so no thread reads the tile before every thread has written its slot.", "canonical": "tile[threadIdx.x] = in[i];\n__syncthreads();", "accept": ["tile[threadIdx.x] = in[i]; __syncthreads();", "tile[threadIdx.x] = in[i];\n__syncthreads ();"], "reject": [{"input": "tile[threadIdx.x] = in[i];", "why": "no barrier: neighbours may read before the write lands", "compiles": true}, {"input": "tile[threadIdx.x] = in[i];\n__syncwarp();", "why": "syncs one warp, not the block", "compiles": true}, {"input": "__syncthreads();\ntile[threadIdx.x] = in[i];", "why": "barrier before the write", "compiles": true}], "hints": ["Write your slot first, then make every thread wait before anyone reads.", "__syncthreads() is a block-wide barrier: no thread passes until all arrive, so writes before it are visible after it. __syncwarp() covers only 32 threads.", "`buf[threadIdx.x] = src[g]; __syncthreads();` stages src into buf. Yours copies in[i] into tile."], "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* in)", "pre": "__shared__ float tile[256];\nint i = blockIdx.x * blockDim.x + threadIdx.x;"}, "grading": {"counts": {"__syncthreads()": 1}}},
  {"id": "cuda_int_03", "tier": "intermediate", "tags": ["memory-spaces"], "prompt": "At file scope, declare a __constant__ array named conv_w of 9 floats: the weights of a 3 x 3 convolution filter, read by every thread.", "canonical": "__constant__ float conv_w[9];", "accept": ["__constant__ float conv_w[3 * 3];", "__constant__ float conv_w[ 9 ];", "static __constant__ float conv_w[9];"], "reject": [{"input": "const float conv_w[9];", "why": "a const host array (and needs an initializer)", "compiles": false}, {"input": "__constant__ float conv_w[];", "why": "constant memory needs a size", "compiles": false}, {"input": "__device__ float conv_w[9];", "why": "global memory, not the constant cache", "compiles": true}], "hints": ["Small read-only data that every thread reads goes in a special file-scope memory space.", "__constant__ arrays live in cached device constant memory, broadcast when a warp reads one address. Declare them at file scope with a fixed size.", "`__constant__ int offsets[4];` holds four read-only ints. Yours holds 9 floats named conv_w."], "ctx": {"kind": "item"}},
  {"id": "cuda_int_04", "tier": "intermediate", "tags": ["memory-management", "memory-spaces"], "prompt": "Upload the 9 filter weights from host array const float* h_w into the __constant__ array conv_w with cudaMemcpyToSymbol.", "canonical": "cudaMemcpyToSymbol(conv_w, h_w, 9 * sizeof(float));", "accept": ["cudaMemcpyToSymbol(conv_w, h_w, sizeof(float) * 9);", "cudaMemcpyToSymbol(conv_w, h_w, sizeof(conv_w));", "cudaError_t err = cudaMemcpyToSymbol(conv_w, h_w, 9 * sizeof(float));"], "reject": [{"input": "cudaMemcpy(conv_w, h_w, 9 * sizeof(float), cudaMemcpyHostToDevice);", "why": "conv_w in host code is not a device address", "compiles": true}, {"input": "cudaMemcpyToSymbol(conv_w, h_w, 9);", "why": "9 bytes, not 9 floats", "compiles": true}, {"input": "cudaMemcpyToSymbol(h_w, conv_w, 9 * sizeof(float));", "why": "symbol first, then the host source", "compiles": true}], "hints": ["Constant memory is filled from the host with a symbol-aware copy, not plain cudaMemcpy.", "cudaMemcpyToSymbol(symbol, src, bytes) copies host data into a __constant__ or __device__ variable. The symbol comes first and the size is in bytes.", "`cudaMemcpyToSymbol(offsets, h_off, 4 * sizeof(int));` uploads four ints. Yours uploads 9 floats from h_w into conv_w."], "ctx": {"kind": "fn", "sig": "void _q(const float* h_w)", "prelude": "__constant__ float conv_w[9];"}, "grading": {"structure_alts": ["cudaMemcpyToSymbol(conv_w, h_w, sizeof(conv_w));"]}},
  {"id": "cuda_int_05", "tier": "intermediate", "tags": ["tiling"], "prompt": "Tiled matmul, inner step: given __shared__ float As[16][16] and Bs[16][16], int tx, ty and float sum, loop int k from 0 while k < 16, adding As[ty][k] * Bs[k][tx] to sum.", "canonical": "for (int k = 0; k < 16; ++k) sum += As[ty][k] * Bs[k][tx];", "accept": ["for (int k = 0; k < 16; k++) sum += As[ty][k] * Bs[k][tx];", "for (int k = 0; k < 16; ++k) {\n    sum += As[ty][k] * Bs[k][tx];\n}", "for (int k = 0; k < 16; ++k) sum += Bs[k][tx] * As[ty][k];"], "reject": [{"input": "for (int k = 0; k < 16; ++k) sum += As[ty][k] * Bs[tx][k];", "why": "reads a row of Bs, not a column", "compiles": true}, {"input": "for (int k = 0; k <= 16; ++k) sum += As[ty][k] * Bs[k][tx];", "why": "k == 16 is out of bounds", "compiles": true}, {"input": "for (int k = 0; k < 16; ++k) sum = As[ty][k] * Bs[k][tx];", "why": "overwrites instead of accumulating", "compiles": true}], "hints": ["Walk k across the tile: a row of As times a column of Bs.", "Each output element is the dot product of a row of A's tile and a column of B's tile. The shared index k is the column of As and the row of Bs. Accumulate with +=.", "`for (int k = 0; k < 8; ++k) acc += P[ty][k] * Q[k][tx];` uses 8 x 8 tiles named P and Q. Yours uses 16 x 16 tiles As and Bs, into sum."], "ctx": {"kind": "fn", "sig": "__global__ void _q()", "pre": "__shared__ float As[16][16];\n__shared__ float Bs[16][16];\nint tx = threadIdx.x, ty = threadIdx.y;\nfloat sum = 0.0f;"}},
  {"id": "cuda_int_06", "tier": "intermediate", "tags": ["tiling", "coalescing"], "prompt": "Load tile t of an n x n row-major matmul: As[ty][tx] gets A at (row, t * 16 + tx) and Bs[ty][tx] gets B at (t * 16 + ty, col). Write the two assignments, As first.", "canonical": "As[ty][tx] = A[row * n + t * 16 + tx];\nBs[ty][tx] = B[(t * 16 + ty) * n + col];", "accept": ["As[ty][tx] = A[row * n + (t * 16 + tx)];\nBs[ty][tx] = B[(t * 16 + ty) * n + col];", "As[ty][tx] = A[t * 16 + tx + row * n];\nBs[ty][tx] = B[col + (t * 16 + ty) * n];", "As[ty][tx] = A[row * n + t * 16 + tx]; Bs[ty][tx] = B[(t * 16 + ty) * n + col];"], "reject": [{"input": "As[ty][tx] = A[row * n + t * 16 + tx];\nBs[ty][tx] = B[(t * 16 + tx) * n + col];", "why": "B's row must follow ty, not tx", "compiles": true}, {"input": "As[tx][ty] = A[row * n + t * 16 + tx];\nBs[ty][tx] = B[(t * 16 + ty) * n + col];", "why": "stores A's tile transposed", "compiles": true}, {"input": "As[ty][tx] = A[row][t * 16 + tx];\nBs[ty][tx] = B[t * 16 + ty][col];", "why": "A and B are flat pointers", "compiles": false}, {"input": "As[ty][tx] = A[(row * n + t) * 16 + tx];\nBs[ty][tx] = B[(t * 16 + ty) * n + col];", "why": "regroups: (row * n + t) * 16 is not row * n + t * 16", "compiles": true, "new": true}], "hints": ["A's tile slides along the row; B's tile slides down the column. t picks which tile.", "Tile t covers columns t * 16 to t * 16 + 15 of A and the same rows of B. Each thread loads one element of each, so consecutive tx touch consecutive addresses.", "`Ts[ty][tx] = M[r * w + t * 8 + tx];` loads an 8-wide tile from M. Yours loads both As and Bs with 16-wide tiles."], "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* A, const float* B, int n, int t)", "pre": "__shared__ float As[16][16];\n__shared__ float Bs[16][16];\nint tx = threadIdx.x, ty = threadIdx.y;\nint row = blockIdx.y * 16 + ty;\nint col = blockIdx.x * 16 + tx;"}},
  {"id": "cuda_int_07", "tier": "intermediate", "tags": ["memory-spaces"], "prompt": "Inside a kernel, declare a dynamically sized shared-memory float array named buf whose byte size is set by the launch.", "canonical": "extern __shared__ float buf[];", "accept": ["extern __shared__ float buf[ ];", "extern  __shared__  float buf[];", "extern __shared__ float buf [];"], "reject": [{"input": "__shared__ float buf[];", "why": "an unsized shared array must be extern", "compiles": false}, {"input": "extern __shared__ float* buf;", "why": "a pointer variable, not the dynamic shared array", "compiles": true}, {"input": "extern float buf[];", "why": "not shared memory", "compiles": true}], "hints": ["Dynamic shared memory has no size in the declaration. It is declared extern.", "extern __shared__ T name[]; declares an unsized shared array whose bytes come from the launch's third value. There is one such buffer per kernel; carve it up yourself.", "`extern __shared__ int scratch[];` gives a dynamically sized int buffer. Yours holds floats and is named buf."], "ctx": {"kind": "fn", "sig": "__global__ void _q()"}},
  {"id": "cuda_int_08", "tier": "intermediate", "tags": ["launch-config", "memory-spaces"], "prompt": "Launch softmax with one block per row (rows blocks of threads threads) and threads * sizeof(float) bytes of dynamic shared memory, passing x and cols.", "canonical": "softmax<<<rows, threads, threads * sizeof(float)>>>(x, cols);", "accept": ["softmax<<<rows, threads, sizeof(float) * threads>>>(x, cols);", "softmax<<< rows, threads, threads * sizeof(float) >>>(x, cols);", "softmax<<<dim3(rows), dim3(threads), threads * sizeof(float)>>>(x, cols);"], "reject": [{"input": "softmax<<<rows, threads>>>(x, cols);", "why": "no dynamic shared memory: buf has 0 bytes", "compiles": true}, {"input": "softmax<<<rows, threads, threads>>>(x, cols);", "why": "the third argument is bytes, not floats", "compiles": true}, {"input": "softmax<<<threads, rows, threads * sizeof(float)>>>(x, cols);", "why": "grid and block swapped", "compiles": true}], "hints": ["The dynamic shared-memory size is the third value of the launch configuration, in bytes.", "kernel<<<grid, block, bytes>>> reserves bytes of extern __shared__ memory per block. One float per thread needs threads times sizeof(float) bytes.", "`scan<<<groups, width, width * sizeof(int)>>>(v, n);` reserves one int per thread. Yours launches softmax with rows blocks of threads floats."], "ctx": {"kind": "fn", "sig": "void _q(float* x, int rows, int cols, int threads)", "prelude": "__global__ void softmax(float* x, int cols) {}"}},
  {"id": "cuda_int_09", "tier": "intermediate", "tags": ["memory-spaces", "performance"], "prompt": "For a 32 x 32 matrix transpose, declare a shared tile of floats named tile with 32 rows and 33 columns: the extra column keeps column reads free of bank conflicts.", "canonical": "__shared__ float tile[32][33];", "accept": ["__shared__ float tile[32][32 + 1];", "__shared__ float tile[32][ 33 ];", "__shared__  float tile[32][33];"], "reject": [{"input": "__shared__ float tile[32][32];", "why": "no padding: a column read hits one bank 32 times", "compiles": true}, {"input": "__shared__ float tile[33][32];", "why": "pads rows; the row stride is still 32", "compiles": true}, {"input": "__shared__ float tile[32 * 33];", "why": "flat array; the prompt asks for 32 rows and 33 columns", "compiles": true}], "hints": ["Add one column of padding so a column read does not hit the same bank 32 times.", "Shared memory has 32 four-byte banks. With 32 columns, every element of a column sits in one bank; a row length of 33 spreads a column over all 32 banks.", "`__shared__ float t8[8][9];` is the same padding trick for an 8 x 8 tile. Yours pads a 32 x 32 tile named tile."], "ctx": {"kind": "fn", "sig": "__global__ void _q()"}},
  {"id": "cuda_int_10", "tier": "intermediate", "tags": ["thread-indexing", "performance"], "prompt": "Grid-stride loop: given float* x, float s and int n, start int i at the thread's global index and step it by the grid's total thread count (blockDim.x * gridDim.x) while i < n, scaling each x[i] by s.", "canonical": "for (int i = blockIdx.x * blockDim.x + threadIdx.x; i < n; i += blockDim.x * gridDim.x) x[i] *= s;", "accept": ["for (int i = blockIdx.x * blockDim.x + threadIdx.x; i < n; i += blockDim.x * gridDim.x) {\n    x[i] *= s;\n}", "for (int i = blockIdx.x * blockDim.x + threadIdx.x; i < n; i += gridDim.x * blockDim.x) x[i] *= s;", "for (int i = threadIdx.x + blockIdx.x * blockDim.x; i < n; i += blockDim.x * gridDim.x) x[i] = x[i] * s;"], "reject": [{"input": "for (int i = blockIdx.x * blockDim.x + threadIdx.x; i < n; i += blockDim.x) x[i] *= s;", "why": "steps by one block: blocks overlap and scale elements twice", "compiles": true}, {"input": "for (int i = blockIdx.x * blockDim.x + threadIdx.x; i < n; i += gridDim.x) x[i] *= s;", "why": "steps by the block count", "compiles": true}, {"input": "for (int i = blockIdx.x * blockDim.x + threadIdx.x; i < n; i++) x[i] *= s;", "why": "every thread walks to the end", "compiles": true}], "hints": ["Start at the global index, then jump by the whole grid's thread count each step.", "A grid-stride loop lets any grid cover any n: each thread handles i, i + stride, i + 2 * stride and so on, where the stride is every thread in the grid. Stepping by blockDim.x alone overlaps blocks.", "`for (int r = blockIdx.y * blockDim.y + threadIdx.y; r < rows; r += blockDim.y * gridDim.y) v[r] = 0.0f;` strides on y. Yours strides on x and scales x[i] by s."], "ctx": {"kind": "fn", "sig": "__global__ void _q(float* x, float s, int n)"}},
  {"id": "cuda_exp_01", "tier": "experienced", "tags": ["warps", "thread-indexing"], "prompt": "Declare int lane, this thread's position within its warp, as threadIdx.x % 32, then int warp, which warp of the block it is in, as threadIdx.x / 32.", "canonical": "int lane = threadIdx.x % 32;\nint warp = threadIdx.x / 32;", "accept": ["int lane = threadIdx.x & 31;\nint warp = threadIdx.x >> 5;", "int lane = threadIdx.x % warpSize;\nint warp = threadIdx.x / warpSize;", "const int lane = threadIdx.x % 32;\nconst int warp = threadIdx.x / 32;"], "reject": [{"input": "int lane = threadIdx.x / 32;\nint warp = threadIdx.x % 32;", "why": "lane and warp swapped", "compiles": true}, {"input": "int lane = threadIdx.x % 16;\nint warp = threadIdx.x / 16;", "why": "a warp is 32 threads", "compiles": true}, {"input": "int lane = threadIdx % 32;\nint warp = threadIdx / 32;", "why": "threadIdx is a uint3; use .x", "compiles": false}], "hints": ["A warp is 32 threads. The remainder gives the position inside it; the quotient gives which warp.", "threadIdx.x % 32 is the lane, 0 to 31, and threadIdx.x / 32 the warp's index within the block. The built-in warpSize is 32 on every current GPU.", "`int quad = threadIdx.x % 4; int group = threadIdx.x / 4;` splits a block into groups of 4. Yours splits it into warps of 32."], "ctx": {"kind": "fn", "sig": "__global__ void _q()"}, "grading": {"structure_alts": ["int lane = threadIdx.x & 31;\nint warp = threadIdx.x >> 5;", "int lane = threadIdx.x % warpSize;\nint warp = threadIdx.x / warpSize;"]}},
  {"id": "cuda_exp_02", "tier": "experienced", "tags": ["coalescing"], "prompt": "Threads of a warp have consecutive col values. Declare int idx, the offset of (row, col) in a row-major rows x cols matrix, so the warp's loads in[idx] are coalesced.", "canonical": "int idx = row * cols + col;", "accept": ["int idx = col + row * cols;", "int idx = cols * row + col;", "const int idx = row * cols + col;"], "reject": [{"input": "int idx = col * rows + row;", "why": "column-major: neighbouring threads are rows apart", "compiles": true}, {"input": "int idx = row * rows + col;", "why": "row stride is cols", "compiles": true}, {"input": "int idx = row + col;", "why": "not a 2-D offset", "compiles": true}], "hints": ["Neighbouring threads have neighbouring col, so col should be the fastest-changing part of the offset.", "A warp's loads coalesce when consecutive threads read consecutive addresses. In row-major storage the column is the unit-stride index and the row is scaled by the row length.", "`int start = plane * (rows * cols) + row * cols;` is where a row begins in a 3-D array. Yours is the element offset of (row, col)."], "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* in, int rows, int cols)", "pre": "int row = blockIdx.y;\nint col = blockIdx.x * blockDim.x + threadIdx.x;"}},
  {"id": "cuda_exp_03", "tier": "experienced", "tags": ["streams-events"], "prompt": "Declare a cudaStream_t named s and create it with cudaStreamCreate.", "canonical": "cudaStream_t s;\ncudaStreamCreate(&s);", "accept": ["cudaStream_t s{};\ncudaStreamCreate(&s);", "cudaStream_t s = nullptr;\ncudaStreamCreate(&s);", "cudaStream_t s; cudaStreamCreate(&s);"], "reject": [{"input": "cudaStream_t s;\ncudaStreamCreate(s);", "why": "needs the address of the handle", "compiles": false}, {"input": "cudaStream_t s = cudaStreamCreate();", "why": "returns a status; the handle comes back through the pointer", "compiles": false}, {"input": "cudaStream_t s = 0;", "why": "the legacy default stream, not a new one", "compiles": true}], "hints": ["Declare the handle, then let the runtime fill it by passing its address.", "cudaStream_t is an opaque handle. cudaStreamCreate(&s) creates a new stream and writes it into s. Stream 0 is the legacy default stream, not a new one.", "`cudaEvent_t done; cudaEventCreate(&done);` creates an event the same way. Yours creates a stream named s."], "ctx": {"kind": "fn", "sig": "void _q()"}, "grading": {"structure_alts": ["cudaStream_t s{};\ncudaStreamCreate(&s);", "cudaStream_t s = nullptr;\ncudaStreamCreate(&s);"]}},
  {"id": "cuda_exp_04", "tier": "experienced", "tags": ["streams-events", "launch-config"], "prompt": "Launch relu on stream s, with no dynamic shared memory, using blocks blocks of threads threads and passing x and n.", "canonical": "relu<<<blocks, threads, 0, s>>>(x, n);", "accept": ["relu<<< blocks, threads, 0, s >>>(x, n);", "relu<<<dim3(blocks), dim3(threads), 0, s>>>(x, n);"], "reject": [{"input": "relu<<<blocks, threads, s>>>(x, n);", "why": "the third slot is shared-memory bytes", "compiles": false}, {"input": "relu<<<blocks, threads>>>(x, n);", "why": "runs on the default stream", "compiles": true}, {"input": "relu<<<blocks, threads, s, 0>>>(x, n);", "why": "stream is the fourth slot", "compiles": false}], "hints": ["A launch takes up to four configuration values: grid, block, shared bytes, stream.", "kernel<<<grid, block, bytes, stream>>> queues the launch on that stream. To name a stream you must also give the shared-memory bytes, here 0.", "`scale<<<groups, width, 0, copy_stream>>>(v, n);` queues scale on copy_stream. Yours queues relu on s."], "ctx": {"kind": "fn", "sig": "void _q(float* x, int n, int blocks, int threads, cudaStream_t s)", "prelude": "__global__ void relu(float* x, int n) {}"}},
  {"id": "cuda_exp_05", "tier": "experienced", "tags": ["streams-events", "memory-management"], "prompt": "Copy the next batch, n floats from pinned host buffer h_batch to d_batch, asynchronously on stream s so it overlaps the current kernel.", "canonical": "cudaMemcpyAsync(d_batch, h_batch, n * sizeof(float), cudaMemcpyHostToDevice, s);", "accept": ["cudaMemcpyAsync(d_batch, h_batch, sizeof(float) * n, cudaMemcpyHostToDevice, s);", "cudaMemcpyAsync( d_batch, h_batch, n * sizeof(float), cudaMemcpyHostToDevice, s );", "cudaError_t err = cudaMemcpyAsync(d_batch, h_batch, n * sizeof(float), cudaMemcpyHostToDevice, s);"], "reject": [{"input": "cudaMemcpyAsync(d_batch, h_batch, n * sizeof(float), cudaMemcpyHostToDevice);", "why": "no stream: goes on the default stream", "compiles": true}, {"input": "cudaMemcpy(d_batch, h_batch, n * sizeof(float), cudaMemcpyHostToDevice, s);", "why": "cudaMemcpy takes no stream", "compiles": false}, {"input": "cudaMemcpyAsync(d_batch, h_batch, n * sizeof(float), cudaMemcpyDeviceToHost, s);", "why": "wrong direction", "compiles": true}], "hints": ["The async copy takes the same arguments as cudaMemcpy, plus a stream at the end.", "cudaMemcpyAsync(dst, src, bytes, kind, stream) returns at once and runs in stream order, overlapping work in other streams. It only overlaps when the host buffer is pinned.", "`cudaMemcpyAsync(h_out, d_out, m * sizeof(float), cudaMemcpyDeviceToHost, s2);` downloads on s2. Yours uploads the next batch on s."], "ctx": {"kind": "fn", "sig": "void _q(float* d_batch, const float* h_batch, int n, cudaStream_t s)"}},
  {"id": "cuda_exp_06", "tier": "experienced", "tags": ["memory-management", "performance"], "prompt": "Given float* h_batch (declared) and int n, allocate n floats of page-locked (pinned) host memory into h_batch with cudaMallocHost, so async copies from it can overlap compute.", "canonical": "cudaMallocHost(&h_batch, n * sizeof(float));", "accept": ["cudaMallocHost((void**)&h_batch, n * sizeof(float));", "cudaMallocHost(&h_batch, sizeof(float) * n);", "cudaError_t err = cudaMallocHost(&h_batch, n * sizeof(float));"], "reject": [{"input": "h_batch = (float*)malloc(n * sizeof(float));", "why": "pageable memory: async copies fall back to synchronous staging", "compiles": true}, {"input": "cudaMalloc(&h_batch, n * sizeof(float));", "why": "device memory, not pinned host memory", "compiles": true}, {"input": "cudaMallocHost(h_batch, n * sizeof(float));", "why": "needs the address of the pointer", "compiles": false}], "hints": ["Pinned host memory comes from a CUDA allocator, not malloc.", "cudaMallocHost(&p, bytes) allocates page-locked host memory the GPU can copy from directly, which async copies need to overlap. Free it with cudaFreeHost.", "`cudaMallocHost(&h_ids, m * sizeof(int));` pins m ints. Yours pins n floats in h_batch."], "ctx": {"kind": "fn", "sig": "void _q(int n)", "pre": "float* h_batch;"}},
  {"id": "cuda_exp_07", "tier": "experienced", "tags": ["launch-config", "performance"], "prompt": "Given int min_grid and int block, let the occupancy API choose relu's block size: call cudaOccupancyMaxPotentialBlockSize with &min_grid, &block, relu, 0 bytes of dynamic shared memory and no block-size limit (0).", "canonical": "cudaOccupancyMaxPotentialBlockSize(&min_grid, &block, relu, 0, 0);", "accept": ["cudaError_t err = cudaOccupancyMaxPotentialBlockSize(&min_grid, &block, relu, 0, 0);"], "reject": [{"input": "cudaOccupancyMaxPotentialBlockSize(min_grid, block, relu, 0, 0);", "why": "outputs are written through pointers", "compiles": false}, {"input": "cudaOccupancyMaxPotentialBlockSize(&block, &min_grid, relu, 0, 0);", "why": "min grid size comes first", "compiles": true}, {"input": "cudaOccupancyMaxPotentialBlockSize(&min_grid, &block, relu(), 0, 0);", "why": "pass the kernel itself; it is not called", "compiles": false}], "hints": ["The occupancy helper writes two results through pointers: the minimum grid size, then the block size.", "cudaOccupancyMaxPotentialBlockSize(&minGrid, &blockSize, kernel, smemBytes, blockLimit) suggests the block size with the best occupancy. Pass the kernel by name; do not call it.", "`cudaOccupancyMaxPotentialBlockSize(&g, &b, scale, 1024, 0);` sizes scale with 1 KB of shared memory. Yours sizes relu with 0 bytes into min_grid and block."], "ctx": {"kind": "fn", "sig": "void _q()", "pre": "int min_grid = 0, block = 0;", "prelude": "__global__ void relu(float* x, int n) {}"}},
  {"id": "cuda_exp_08", "tier": "experienced", "tags": ["launch-config", "performance"], "prompt": "Declare a kernel layer_norm taking float* x and int n, with an empty body, that promises at most 256 threads per block with __launch_bounds__(256) placed between void and the name.", "canonical": "__global__ void __launch_bounds__(256) layer_norm(float* x, int n) {}", "accept": ["__global__ void __launch_bounds__(256)\nlayer_norm(float* x, int n) {}", "__global__ void __launch_bounds__(256) layer_norm(float *x, int n) { }", "__global__ void __launch_bounds__(256) layer_norm(float* x, int n)\n{\n}"], "reject": [{"input": "__global__ void layer_norm(float* x, int n) {}", "why": "no launch bound", "compiles": true}, {"input": "__global__ void layer_norm(float* x, int n) __launch_bounds__(256) {}", "why": "the bound goes before the name", "compiles": false}, {"input": "__global__ void __launch_bounds__(256, 1024) layer_norm(float* x, int n) {}", "why": "the second argument is min blocks per SM, not a thread count", "compiles": true}], "hints": ["The bound is a qualifier on the kernel itself, written between void and the name.", "__launch_bounds__(maxThreads) promises the kernel never runs with more threads per block, so the compiler can budget registers. A second argument would be minimum blocks per SM.", "`__global__ void __launch_bounds__(128) softmax_row(float* x, int cols) {}` caps at 128 threads. Yours is layer_norm, capped at 256."], "ctx": {"kind": "item"}},
  {"id": "cuda_exp_09", "tier": "experienced", "tags": ["streams-events", "performance"], "prompt": "Time the forward pass: events start and stop were recorded around it and stop has been synchronized. Declare float ms = 0.0f, then fill it with cudaEventElapsedTime.", "canonical": "float ms = 0.0f;\ncudaEventElapsedTime(&ms, start, stop);", "accept": ["float ms = 0.f;\ncudaEventElapsedTime(&ms, start, stop);", "float ms{};\ncudaEventElapsedTime(&ms, start, stop);"], "reject": [{"input": "float ms = 0.0f;\ncudaEventElapsedTime(&ms, stop, start);", "why": "start comes before stop: this is negative", "compiles": true}, {"input": "float ms = 0.0f;\ncudaEventElapsedTime(ms, start, stop);", "why": "writes through a float*", "compiles": false}, {"input": "float ms = cudaEventElapsedTime(start, stop);", "why": "returns a status; ms comes back through the pointer", "compiles": false}], "hints": ["The elapsed-time call writes milliseconds through a pointer and takes start before stop.", "cudaEventElapsedTime(&ms, start, stop) stores the time between two recorded events. Both must be recorded and stop synchronized; swapping them gives a negative time.", "`float t_ms = 0.0f; cudaEventElapsedTime(&t_ms, t0, t1);` times t0 to t1. Yours declares ms and times start to stop."], "ctx": {"kind": "fn", "sig": "void _q(cudaEvent_t start, cudaEvent_t stop)"}, "grading": {"structure_alts": ["float ms{};\ncudaEventElapsedTime(&ms, start, stop);"]}},
  {"id": "cuda_exp_10", "tier": "experienced", "tags": ["coalescing", "performance"], "prompt": "Vectorized load: given const float* x and int i, use reinterpret_cast to view x as const float4* and load its element i into float4 v (four floats in one 16-byte transaction).", "canonical": "float4 v = reinterpret_cast<const float4*>(x)[i];", "accept": ["const float4 v = reinterpret_cast<const float4*>(x)[i];", "auto v = reinterpret_cast<const float4*>(x)[i];"], "reject": [{"input": "float4 v = x[i];", "why": "a float does not convert to float4", "compiles": false}, {"input": "float4 v = reinterpret_cast<float4*>(x)[i];", "why": "reinterpret_cast cannot drop const", "compiles": false}, {"input": "float4 v = reinterpret_cast<const float4*>(x)[i * 4];", "why": "the index already counts float4s", "compiles": true}, {"input": "float4 v = ((const float4*)x)[i];", "why": "the prompt asks for reinterpret_cast", "compiles": true, "new": true}], "hints": ["View the float array as an array of float4 and index it once.", "reinterpret_cast<const float4*>(p)[k] loads 16 bytes in one instruction: floats 4k to 4k + 3. The index already counts float4s, so do not multiply it by 4. Keep the const.", "`int2 pair = reinterpret_cast<const int2*>(ids)[j];` loads two ints at once. Yours loads a float4 from x at i."], "ctx": {"kind": "fn", "sig": "__global__ void _q(const float* x, int i)"}, "grading": {"required": ["reinterpret_cast"]}},
  {"id": "cuda_mas_01", "tier": "master", "tags": ["warps", "atomics-reductions"], "prompt": "Warp-sum a partial loss float val: loop int offset from 16, halving while offset > 0, adding __shfl_down_sync(0xffffffff, val, offset) to val. Lane 0 ends with the warp's total.", "canonical": "for (int offset = 16; offset > 0; offset /= 2) val += __shfl_down_sync(0xffffffff, val, offset);", "accept": ["for (int offset = 16; offset > 0; offset >>= 1) val += __shfl_down_sync(0xffffffff, val, offset);", "for (int offset = 16; offset > 0; offset /= 2) {\n    val += __shfl_down_sync(0xffffffff, val, offset);\n}", "for (int offset = 16; offset > 0; offset /= 2) val += __shfl_down_sync(0xFFFFFFFF, val, offset);"], "reject": [{"input": "for (int offset = 16; offset > 0; offset /= 2) val += __shfl_down(val, offset);", "why": "the mask-less shuffles were removed for sm_70 and later", "compiles": false}, {"input": "for (int offset = 16; offset > 0; offset /= 2) val += __shfl_up_sync(0xffffffff, val, offset);", "why": "shuffling up leaves the total in lane 31", "compiles": true}, {"input": "for (int offset = 16; offset > 0; offset /= 2) val = __shfl_down_sync(0xffffffff, val, offset);", "why": "overwrites instead of adding", "compiles": true}], "hints": ["Halve the shuffle distance each step and add the value held by the lane that far away.", "__shfl_down_sync(mask, v, d) returns v from lane + d. Adding it at d = 16, 8, 4, 2, 1 folds 32 values into lane 0. The full mask 0xffffffff means every lane takes part.", "`for (int d = 16; d > 0; d /= 2) best = fmaxf(best, __shfl_down_sync(0xffffffff, best, d));` leaves a max in lane 0. Yours sums val, stepping offset."], "ctx": {"kind": "fn", "sig": "__device__ void _q(float val)"}, "grading": {"structure_alts": ["for (int offset = 16; offset > 0; offset >>= 1) val += __shfl_down_sync(0xffffffff, val, offset);"]}},
  {"id": "cuda_mas_02", "tier": "master", "tags": ["atomics-reductions"], "prompt": "Thread 0 of each block adds the block's count of positive values, int block_count, to the global counter int* total with atomicAdd.", "canonical": "if (threadIdx.x == 0) atomicAdd(total, block_count);", "accept": ["if (threadIdx.x == 0) { atomicAdd(total, block_count); }", "if (threadIdx.x == 0) {\n    atomicAdd(total, block_count);\n}", "if (0 == threadIdx.x) atomicAdd(total, block_count);"], "reject": [{"input": "if (threadIdx.x == 0) *total += block_count;", "why": "a plain read-modify-write races with other blocks", "compiles": true}, {"input": "atomicAdd(total, block_count);", "why": "every thread adds the block's count", "compiles": true}, {"input": "if (threadIdx.x == 0) atomicAdd(*total, block_count);", "why": "atomicAdd takes the address", "compiles": false}], "hints": ["Many blocks update one counter. The update must be atomic, and only one thread per block should do it.", "atomicAdd(addr, v) is a read-modify-write that no other thread can interleave. Guarding it with threadIdx.x == 0 makes one add per block instead of one per thread.", "`if (threadIdx.x == 0) atomicMax(best, block_max);` keeps the largest block value. Yours adds block_count into total."], "ctx": {"kind": "fn", "sig": "__global__ void _q(int* total, int block_count)"}},
  {"id": "cuda_mas_03", "tier": "master", "tags": ["atomics-reductions", "synchronization"], "prompt": "Block-sum the partial losses in extern __shared__ float sdata[]: loop unsigned int s from blockDim.x / 2, halving while s > 0. Threads with threadIdx.x < s add sdata[threadIdx.x + s] into sdata[threadIdx.x]; then every thread hits __syncthreads() before the next step.", "canonical": "for (unsigned int s = blockDim.x / 2; s > 0; s /= 2) {\n    if (threadIdx.x < s) sdata[threadIdx.x] += sdata[threadIdx.x + s];\n    __syncthreads();\n}", "accept": ["for (unsigned int s = blockDim.x / 2; s > 0; s >>= 1) {\n    if (threadIdx.x < s) sdata[threadIdx.x] += sdata[threadIdx.x + s];\n    __syncthreads();\n}", "for (unsigned int s = blockDim.x / 2; s > 0; s /= 2) {\n    if (threadIdx.x < s) {\n        sdata[threadIdx.x] += sdata[threadIdx.x + s];\n    }\n    __syncthreads();\n}", "for (unsigned s = blockDim.x / 2; s > 0; s /= 2) {\n    if (threadIdx.x < s) sdata[threadIdx.x] += sdata[threadIdx.x + s];\n    __syncthreads();\n}"], "reject": [{"input": "for (unsigned int s = blockDim.x / 2; s > 0; s /= 2) {\n    if (threadIdx.x < s) {\n        sdata[threadIdx.x] += sdata[threadIdx.x + s];\n        __syncthreads();\n    }\n}", "why": "barrier inside a divergent branch: undefined behaviour, often a hang", "compiles": true}, {"input": "for (unsigned int s = blockDim.x / 2; s > 0; s /= 2) {\n    if (threadIdx.x < s) sdata[threadIdx.x] += sdata[threadIdx.x + s];\n}", "why": "no barrier: reads race with the previous step's writes", "compiles": true}, {"input": "for (unsigned int s = blockDim.x / 2; s > 0; s /= 2) {\n    sdata[threadIdx.x] += sdata[threadIdx.x + s];\n    __syncthreads();\n}", "why": "upper threads read past the active half", "compiles": true}], "hints": ["Halve the active threads each step, and put the barrier where every thread reaches it.", "Each step, the lower half adds in the upper half's values. __syncthreads() goes outside the if: a barrier that only some threads reach is undefined and can hang.", "`for (unsigned int s = blockDim.x / 2; s > 0; s /= 2) { if (threadIdx.x < s) smax[threadIdx.x] = fmaxf(smax[threadIdx.x], smax[threadIdx.x + s]); __syncthreads(); }` reduces to a max. Yours sums sdata."], "ctx": {"kind": "fn", "sig": "__global__ void _q()", "pre": "extern __shared__ float sdata[];"}, "grading": {"structure_alts": ["for (unsigned int s = blockDim.x / 2; s > 0; s >>= 1) {\n    if (threadIdx.x < s) sdata[threadIdx.x] += sdata[threadIdx.x + s];\n    __syncthreads();\n}"], "counts": {"__syncthreads()": 1}}},
  {"id": "cuda_mas_04", "tier": "master", "tags": ["tensor-cores"], "prompt": "Declare a WMMA fragment named a_frag for Tensor Core input A: matrix_a, 16 x 16 x 16, half elements, row_major. (nvcuda::wmma is available as wmma.)", "canonical": "wmma::fragment<wmma::matrix_a, 16, 16, 16, half, wmma::row_major> a_frag;", "accept": ["nvcuda::wmma::fragment<nvcuda::wmma::matrix_a, 16, 16, 16, half, nvcuda::wmma::row_major> a_frag;", "wmma::fragment<wmma::matrix_a, 16, 16, 16, __half, wmma::row_major> a_frag;", "wmma::fragment< wmma::matrix_a, 16, 16, 16, half, wmma::row_major > a_frag;"], "reject": [{"input": "wmma::fragment<wmma::matrix_a, 16, 16, 16, float, wmma::row_major> a_frag;", "why": "no float matrix_a fragment at 16 x 16 x 16", "compiles": false}, {"input": "wmma::fragment<wmma::matrix_a, 16, 16, 16, half> a_frag;", "why": "matrix_a fragments need a layout", "compiles": false}, {"input": "wmma::fragment<wmma::matrix_b, 16, 16, 16, half, wmma::row_major> a_frag;", "why": "a matrix_b fragment", "compiles": true}], "hints": ["A WMMA fragment's template arguments are: use, M, N, K, element type, layout.", "A matrix_a fragment holds a warp's share of the 16 x 16 A tile. Tensor Core inputs here are half, and the layout says how the tile is stored in memory.", "`wmma::fragment<wmma::matrix_b, 16, 16, 16, half, wmma::col_major> b_frag;` is the B operand, column-major. Yours is the A operand, row-major, named a_frag."], "ctx": {"kind": "fn", "sig": "__global__ void _q()", "prelude": "using namespace nvcuda;"}},
  {"id": "cuda_mas_05", "tier": "master", "tags": ["tensor-cores"], "prompt": "Declare the float accumulator fragment c_frag (accumulator, 16 x 16 x 16, float, no layout) and zero it with wmma::fill_fragment.", "canonical": "wmma::fragment<wmma::accumulator, 16, 16, 16, float> c_frag;\nwmma::fill_fragment(c_frag, 0.0f);", "accept": ["wmma::fragment<wmma::accumulator, 16, 16, 16, float> c_frag;\nwmma::fill_fragment(c_frag, 0.f);", "nvcuda::wmma::fragment<nvcuda::wmma::accumulator, 16, 16, 16, float> c_frag;\nnvcuda::wmma::fill_fragment(c_frag, 0.0f);", "wmma::fragment<wmma::accumulator, 16, 16, 16, float> c_frag; wmma::fill_fragment(c_frag, 0.0f);"], "reject": [{"input": "wmma::fragment<wmma::accumulator, 16, 16, 16, float> c_frag;\nc_frag = 0.0f;", "why": "fragments are filled with fill_fragment", "compiles": false}, {"input": "wmma::fragment<wmma::accumulator, 16, 16, 16, float> c_frag;\nwmma::fill_fragment(c_frag);", "why": "fill_fragment needs the value", "compiles": false}, {"input": "wmma::fragment<wmma::accumulator, 16, 16, 16, float> c_frag;", "why": "never zeroed: mma_sync accumulates into garbage", "compiles": true}], "hints": ["Accumulator fragments take no layout argument, and they start uninitialised.", "An accumulator fragment holds the C tile, here in float. wmma::fill_fragment(frag, v) sets every element; without it mma_sync adds into garbage.", "`wmma::fragment<wmma::accumulator, 16, 16, 16, half> h_acc;` declares a half accumulator. Yours is float, named c_frag, and zeroed with wmma::fill_fragment."], "ctx": {"kind": "fn", "sig": "__global__ void _q()", "prelude": "using namespace nvcuda;"}},
  {"id": "cuda_mas_06", "tier": "master", "tags": ["tensor-cores"], "prompt": "Given WMMA fragments a_frag (matrix_a), b_frag (matrix_b) and c_frag (accumulator), run one Tensor Core multiply-accumulate c_frag = a_frag x b_frag + c_frag with wmma::mma_sync.", "canonical": "wmma::mma_sync(c_frag, a_frag, b_frag, c_frag);", "accept": ["nvcuda::wmma::mma_sync(c_frag, a_frag, b_frag, c_frag);", "wmma::mma_sync( c_frag, a_frag, b_frag, c_frag );"], "reject": [{"input": "wmma::mma_sync(c_frag, b_frag, a_frag, c_frag);", "why": "A and B swapped: the fragment types do not match", "compiles": false}, {"input": "c_frag = a_frag * b_frag + c_frag;", "why": "fragments have no arithmetic operators", "compiles": false}, {"input": "wmma::mma_sync(a_frag, b_frag, c_frag);", "why": "the destination comes first, and C is passed twice", "compiles": false}], "hints": ["mma_sync takes the destination first, then A, B, and the accumulator to add.", "wmma::mma_sync(d, a, b, c) computes d = a x b + c on the warp's 16 x 16 tiles. Passing the same fragment as d and c accumulates in place; swapping a and b multiplies in the wrong order.", "`wmma::mma_sync(out_frag, a_frag, b_frag, zero_frag);` writes a x b + 0 into a separate fragment. Yours accumulates into c_frag."], "ctx": {"kind": "fn", "sig": "__global__ void _q()", "pre": "wmma::fragment<wmma::matrix_a, 16, 16, 16, half, wmma::row_major> a_frag;\nwmma::fragment<wmma::matrix_b, 16, 16, 16, half, wmma::col_major> b_frag;\nwmma::fragment<wmma::accumulator, 16, 16, 16, float> c_frag;", "prelude": "using namespace nvcuda;"}},
  {"id": "cuda_mas_07", "tier": "master", "tags": ["performance"], "prompt": "Profiling intuition: an n x n x n matmul does one multiply and one add per inner step. Given int n, declare double flops as 2 * n^3, computed in double from the first operation (start with the literal 2.0) so it cannot overflow int.", "canonical": "double flops = 2.0 * n * n * n;", "accept": ["auto flops = 2.0 * n * n * n;", "const double flops = 2.0 * n * n * n;"], "reject": [{"input": "double flops = 2 * n * n * n;", "why": "int arithmetic: overflows from n = 1024", "compiles": true}, {"input": "double flops = n * n * n * 2.0;", "why": "n * n * n is still computed in int first", "compiles": true}, {"input": "double flops = 2.0 * n * n;", "why": "that is n^2", "compiles": true}], "hints": ["Start the product with a double literal so no step is done in int.", "Multiplication runs left to right, so 2.0 * n converts n to double before the next step. An int product first overflows: n * n * n passes INT_MAX once n is above 1290.", "`double bytes = 4.0 * n * n;` counts the bytes of an n x n float matrix in double. Yours counts 2 * n^3 FLOPs."], "ctx": {"kind": "fn", "sig": "void _q(int n)"}},
  {"id": "cuda_mas_08", "tier": "master", "tags": ["tensor-cores"], "prompt": "Given float x, convert it to a half-precision value named h with __float2half.", "canonical": "__half h = __float2half(x);", "accept": ["half h = __float2half(x);", "auto h = __float2half(x);", "const __half h = __float2half(x);"], "reject": [{"input": "float h = __float2half(x);", "why": "converts straight back to float", "compiles": true}, {"input": "__half h = __float2half_rz(x);", "why": "rounds toward zero; __float2half rounds to nearest", "compiles": true}, {"input": "__half h = float2half(x);", "why": "the intrinsic is __float2half", "compiles": false}], "hints": ["There is a conversion intrinsic from float to half precision that rounds to nearest.", "__half is CUDA's 16-bit float, and half is an alias for it. __float2half(x) rounds to nearest even; the _rz variant rounds toward zero. Both come from <cuda_fp16.h>.", "`float back = __half2float(h_in);` converts the other way. Yours converts x into a __half named h."], "ctx": {"kind": "fn", "sig": "__global__ void _q(float x)"}},
  {"id": "cuda_mas_09", "tier": "master", "tags": ["warps"], "prompt": "Softmax needs the row max on every lane: given float max_val, broadcast lane 0's max_val to the whole warp with __shfl_sync and the full mask 0xffffffff, assigning the result back to max_val.", "canonical": "max_val = __shfl_sync(0xffffffff, max_val, 0);", "accept": ["max_val = __shfl_sync(0xFFFFFFFF, max_val, 0);", "max_val = __shfl_sync(0xffffffffu, max_val, 0);"], "reject": [{"input": "max_val = __shfl_sync(max_val, 0);", "why": "the mask is required", "compiles": false}, {"input": "max_val = __shfl_down_sync(0xffffffff, max_val, 0);", "why": "a 0 offset returns each lane's own value", "compiles": true}, {"input": "max_val = __shfl_sync(0xffffffff, max_val, threadIdx.x);", "why": "every lane reads itself", "compiles": true}], "hints": ["__shfl_sync reads a value from one source lane. Which lane holds the max?", "__shfl_sync(mask, v, src) gives every lane src's copy of v, so src = 0 broadcasts lane 0. The _down variant takes a relative offset instead of a lane number.", "`total = __shfl_sync(0xffffffff, total, 31);` broadcasts lane 31's total. Yours broadcasts lane 0's max_val."], "ctx": {"kind": "fn", "sig": "__device__ void _q(float max_val)"}},
  {"id": "cuda_mas_10", "tier": "master", "tags": ["warps", "atomics-reductions"], "prompt": "Butterfly max for softmax: given float m, loop int offset from 16, halving while offset > 0, setting m = fmaxf(m, __shfl_xor_sync(0xffffffff, m, offset)). Every lane ends with the warp max.", "canonical": "for (int offset = 16; offset > 0; offset /= 2) m = fmaxf(m, __shfl_xor_sync(0xffffffff, m, offset));", "accept": ["for (int offset = 16; offset > 0; offset >>= 1) m = fmaxf(m, __shfl_xor_sync(0xffffffff, m, offset));", "for (int offset = 16; offset > 0; offset /= 2) {\n    m = fmaxf(m, __shfl_xor_sync(0xffffffff, m, offset));\n}", "for (int offset = 16; offset > 0; offset /= 2) m = fmaxf(__shfl_xor_sync(0xffffffff, m, offset), m);"], "reject": [{"input": "for (int offset = 16; offset > 0; offset /= 2) m += __shfl_xor_sync(0xffffffff, m, offset);", "why": "a sum, not a max", "compiles": true}, {"input": "for (int offset = 16; offset > 0; offset /= 2) m = fmaxf(m, __shfl_xor_sync(m, offset));", "why": "the mask is required", "compiles": false}, {"input": "for (int offset = 16; offset > 0; offset /= 2) m = fmaxf(m, __shfl_down_sync(0xffffffff, m, offset));", "why": "shfl_down leaves the max only in lane 0", "compiles": true}], "hints": ["XOR shuffles pair lanes symmetrically, so every lane ends with the result, not just lane 0.", "__shfl_xor_sync(mask, v, d) exchanges v with lane ^ d. Taking fmaxf at d = 16, 8, 4, 2, 1 leaves the warp max in every lane; shfl_down leaves it only in lane 0.", "`for (int d = 16; d > 0; d /= 2) s += __shfl_xor_sync(0xffffffff, s, d);` gives every lane the warp sum. Yours keeps the max in m."], "ctx": {"kind": "fn", "sig": "__device__ void _q(float m)"}, "grading": {"structure_alts": ["for (int offset = 16; offset > 0; offset >>= 1) m = fmaxf(m, __shfl_xor_sync(0xffffffff, m, offset));"]}}
 ]
}
```

---

## 7. Lesson outlines (Phase B)

The house rules apply throughout:
- concepts above `---`, then `# EXAMPLE N`;
- 4-space code lines, at most ~15 lines per block;
- the last example of each tier previews the next tier;
- **examples never reproduce a graded answer**: use the names and data below, and `answer_leak.mjs` must stay green;
- write launches as `<<<blocks, threads>>>` with a comma, space shifts, prefer `auto` over visible nested `>>`, and avoid `[red]`-style tokens.

Targets (PROMPTS): C++ cheatsheet ~700 words, tiers ~3000 words in total. CUDA cheatsheet ~500 words, tiers ~2800 words in total.

### 7.1 `src/content/cpp/`

**`cheatsheet.md`.** A whole-language reference:
- types and literals (int/double/float suffixes, `auto`);
- `const`/`constexpr`;
- I/O (`std::cout <<`, `'\n'` vs `std::endl`, which flushes);
- control flow;
- functions and references;
- `std::vector`/`std::string`/`std::array`;
- range-for;
- lambdas;
- classes (struct vs class, constructors, init lists, `const` members);
- operators;
- RAII and smart pointers;
- move;
- templates;
- `<algorithm>`/`<numeric>`;
- compile flags (`-std=c++17 -Wall`);
- "what the grader accepts": spacing, brace style, east/west const, `std::` with or without a `using`, `++i`/`i++`, `'\n'`/`endl`.

**`tier-introductory.md`**
- Concepts: compiling vs interpreting; types and fixed size; declarations and initialisation (`=`, `{}`); `const`; `std::cout` chains; arithmetic and integer division; casts (`static_cast`); functions (return type, void, parameters by value); `if`, `?:`, `for`.
- Examples (different data than any question):
  1. `int lane_count = 6;` and a `const float fee`;
  2. printing a garage name with `<<`;
  3. `int cube(int)`;
  4. counting down with `for`;
  5. average with `static_cast<double>(sum) / count`;
  6. `min_of`-style ternary written as `clamp_low`.
- The last example previews vectors: "a loop over a fixed list of three bays".

**`tier-amateur.md`**
- Concepts: `std::vector` (constructors `(n, v)` vs `{…}`); `push_back`; `size()` and `std::size_t`; `std::string` (`+`, `find`, `npos`); range-for by value / `auto&` / `const auto&`; reference parameters; `<numeric>` `std::accumulate` and why the init type matters.
- Examples:
  1. `std::vector<int> lap_times{…}`;
  2. joining make and model;
  3. doubling prices in place with `auto&`;
  4. `swap_ends(int&, int&)`;
  5. `std::accumulate` over `int` scores;
  6. `find(':')` in a "key:value" string.
- Preview: a struct holding a vector.

**`tier-intermediate.md`**
- Concepts: struct vs class; access; default member initialisers; constructors and member init lists; `explicit`; destructors and scope; `const` member functions; operator overloading (member vs non-member, `operator<<` returning `std::ostream&`, compound operators returning `*this`); lambdas without captures.
- Examples:
  1. `struct Size {int w, h;}`;
  2. `class Timer` with an init list;
  3. `~Timer` printing "stopped";
  4. `operator-` for a 2-D point;
  5. `operator<<` for `Size` as `3x4`;
  6. `operator+=` on a gradient-like struct;
  7. `auto clip = [](float x) { … }`.
- Preview: "what if Size should hold doubles too?" (templates).

**`tier-experienced.md`**
- Concepts: function and class templates; `typename`/`class`; non-type template parameters; `std::unique_ptr`/`make_unique`; `std::shared_ptr`/`make_shared` and ownership; move semantics (`std::move`, rvalue references, move constructors, `noexcept` and `move_if_noexcept`); RAII locks (`std::lock_guard`, why it must be named); `std::transform` with capturing lambdas.
- Examples:
  1. `template <typename T> T twice(const T&)`;
  2. `auto head = std::make_unique<Head>(8)`;
  3. moving a `std::string`;
  4. a `Pool` move constructor;
  5. `std::lock_guard` around a log push;
  6. `std::transform` adding a bias with `[b]`.
- Preview: `constexpr` sizes for an array template.

**`tier-master.md`**
- Concepts: `constexpr` functions and variables; `static_assert`; SFINAE with `enable_if_t` (with C++20 concepts shown only as prose, as "future direction"); `if constexpr`; alignment (`alignas`, `alignof`); tensor layouts (CHW vs HWC, strides, Horner form); `reserve` vs `resize`; SIMD intrinsics (`__m256`, loadu vs load); loop order and caches; `std::string_view`.
- Examples:
  1. `constexpr int halves(int)`;
  2. `static_assert(sizeof(int) >= 4, …)`;
  3. an integral-only `half` via `enable_if`;
  4. `if constexpr` choosing bit widths;
  5. `struct alignas(16) Quad`;
  6. HWC offset;
  7. `_mm256_mul_ps` squaring;
  8. a matrix-vector loop;
  9. `count_commas(std::string_view)`.
- Preview of CUDA: "the same ikj insight, but with thousands of threads" (mention that the CUDA specialization unlocks after Intermediate).

### 7.2 `src/content/cuda/`

**`cheatsheet.md`.** Includes:
- the **ASCII thread/block diagram** (grid → blocks → threads, `blockIdx`, `blockDim`, `threadIdx`; labels as `blk 0` / `thr 0`, not `[warp]`);
- the execution-space qualifiers table;
- launch syntax `<<<grid, block, bytes, stream>>>`;
- the indexing formulas;
- ceil-div;
- memory spaces (global/shared/constant/registers);
- the runtime API (`cudaMalloc`/`Memcpy`/`Memset`/`Free`/`MallocManaged`/`MallocHost`);
- error checking (`cudaGetLastError`, `cudaDeviceSynchronize`, a `CUDA_CHECK` macro shown once);
- the baseline note: "Ampere-era (sm_80), CUDA 12; no Hopper/Blackwell features; no GPU runs in this page".

**`tier-introductory.md`**
- Concepts: host vs device; `__global__`/`__device__`/`__host__`; the launch; 1-D and 2-D indexing; ceil-div; `dim3`; asynchrony and `cudaDeviceSynchronize`.
- Examples:
  1. `__global__ void zero(int*, int)`;
  2. the y-axis index;
  3. `zero<<<groups, width>>>`;
  4. `__device__ float twice`;
  5. pages-per-book ceil-div;
  6. `dim3 tile(8, 8)`;
  7. a depth (z) index.
- Preview: "but what happens to threads past n?"

**`tier-amateur.md`**
- Concepts: bounds checks and early return; the vector-add anatomy (alloc, copy, launch, copy back, free); `cudaMalloc` taking `&p`; byte sizes; directions; `cudaMemset`; unified memory; error-checking patterns; elementwise ML kernels (ReLU, bias broadcast by `% cols`).
- Examples:
  1. `vec_sub`;
  2. allocate ints with `cudaMalloc`;
  3. upload and download ints;
  4. a ReLU6 cap with `fminf`;
  5. a per-row scale with `/ cols`.
- Preview: "neighbouring threads re-read the same data" (shared memory).

**`tier-intermediate.md`**
- Concepts: `__shared__`; barriers; `__constant__` with `cudaMemcpyToSymbol`; tiled matmul (load, sync, inner product, sync); dynamic shared memory; bank conflicts and padding; grid-stride loops.
- Examples:
  1. a 64-bin shared histogram;
  2. staging with `__syncthreads`;
  3. `__constant__ int offsets[4]`;
  4. an 8×8 tile inner loop with P/Q;
  5. `extern __shared__ int scratch[]` and its launch;
  6. an 8×9 padded tile;
  7. a y-axis grid-stride zeroing.
- Preview: warps.

**`tier-experienced.md`**
- Concepts: warps and lanes; divergence; coalescing (row-major, unit stride); streams and async copies; pinned memory; occupancy and `cudaOccupancyMaxPotentialBlockSize`; `__launch_bounds__`; events for timing; vector loads (`float4`, `int2`).
- Examples:
  1. groups of 4 via `% 4`;
  2. a 3-D row start;
  3. creating an event;
  4. launching `scale` on `copy_stream`;
  5. an async download on `s2`;
  6. pinning ints;
  7. sizing with 1 KB smem;
  8. `__launch_bounds__(128)` on softmax_row;
  9. timing t0→t1;
  10. an `int2` load.
- Preview: "one warp can sum 32 values without shared memory".

**`tier-master.md`**
- Concepts: warp shuffles (`down`, `xor`, broadcast) and masks; atomics; shared-memory tree reductions and where the barrier goes; Tensor Cores and WMMA (fragments, `load_matrix_sync`, `mma_sync`, `store_matrix_sync`, half inputs, float accumulate); half precision; FLOP counting and roofline intuition; profiling intuition (Nsight Systems/Compute named, not taught).
- Examples:
  1. a shuffle-down max;
  2. `atomicMax` per block;
  3. a shared max-reduction;
  4. a `matrix_b` col-major fragment;
  5. a half accumulator declaration;
  6. `mma_sync` into a separate fragment;
  7. bytes-moved counting;
  8. `__half2float`;
  9. a lane-31 broadcast;
  10. an xor-sum.
- The last example closes the track and gives a "where to go next" pointer (cuBLAS/cuDNN, CUTLASS), with no Hopper specifics.

---

## 8. Test infrastructure

### 8.1 `tests/lib/template_extract.mjs` (new)

It factors `extractClass` / `extractConstObject` out of `answer_leak.mjs` and exports:
- `extractClassBlock(tpl, 'CppEngine', '/* END_CPP_ENGINE */')`;
- `loadPatternEngines(tpl)`, which returns `{CppEngine, CudaEngine}` built with `new Function('truncate', src)`. `truncate` comes from `src/grade-helpers.js`.
- `loadTrackQuestions(tpl, 'cpp')`: `JSON.parse` of the block between `CPP_QUESTIONS_BEGIN/END` (pure JSON by D7).

`answer_leak.mjs` and `pattern_qa.mjs` both import it. `answer_leak.mjs loadQuestions` keeps working, because the cpp/cuda blocks hold no identifiers.

### 8.2 `tests/pattern_qa.mjs --track cpp,cuda [--dump FILE] [--verbose]` (new; no Python port, no parity)

- **qa:** every `structure`, structure_alt and accept → ok. Every reject → not ok, with `expect_msg` ⊂ detail. Same table format as `qa_harness.py`.
- **Data lint:**
  - `decl_types` for every key declaration;
  - every free identifier in a key has a type source (§2.5);
  - `counts` tokens appear in the key;
  - `init` names exist;
  - compiling rejects have `intentional`;
  - non-compiling rejects do not;
  - every structure_alt is in `qa.accept`;
  - every question has `ctx`.
- **Rule reachability:** for each accept, report which rule set or alternate made it pass (`--verbose`). Fail if an accept passes only because of a structure_alt it is not listed in.
- **Idempotence:** `canonicalForm(canonicalForm-printed source)` is stable. Determinism: two runs give identical output.
- **Variations:** extra spaces, newlines, Allman braces and a trailing `// comment` must not change any verdict.
- **Seeded fuzzer:** 2,000 mutations (token delete, swap, duplicate) of keys and accepts: no throw, deterministic, and **no mutation of a key that changes its tree may pass**. That is checked by comparing against the canonical of the mutated tree. It is the injectivity regression for §2.5.
- **Feedback-leak check (§4.1).**
- **Reveal check:** each structure passes only its own question within the track.
- **Cross-question check:** no key passes another question.
- **Corpus:** runs `tests/cpp_variants.mjs`, which exports `[{qid, src, expect_ok, msg?, reason}]`. It is seeded in Phase A with ≥ 60 learner-style answers across both tracks (idiomatic alternatives a learner would type), as the v4.0.6 Rust corpus was.
- `--dump FILE` writes `{track: [{id, ctx, structure, structure_alts, accept, reject, decl_types, init, gate_flags}]}` for the compile gate.

### 8.3 `tests/cpp_compile_gate.py --track cpp|cuda [--godbolt] [--cache DIR] [-v]` (new)

**Input:** `node tests/pattern_qa.mjs --dump`, so there is one extractor.

**TU assembly**
- Header prelude. C++: `<iostream> <vector> <string> <string_view> <array> <memory> <utility> <algorithm> <numeric> <type_traits> <cmath> <cstddef> <cstdio> <mutex> <immintrin.h>`. CUDA: the same plus `<cuda_runtime.h> <cuda_fp16.h> <mma.h>`.
- Each snippet goes in `namespace q_<id>_<k> { <ctx.prelude> <wrap(ctx, src)> <type asserts> }` behind `#line 1 "<id>.<k>"`.
  - Wrap rules: `fn` → `ctx.sig { ctx.pre \n src \n }`; `item` → `src`; `member` → `ctx.head src ctx.tail`.
- Accepts are batched (~100 per TU). Rejects go one per TU.
- After a failing batch, drop the attributed snippet and retry (the `rust_compile_gate` loop).
- Balance pre-check uses a masked-literal bracket count.

**Generated equivalence forms** (the gate verifies the rules, not just the data). For every key declaration with an initialiser, the gate compiles:
- (a) the declaration with `auto`, plus `static_assert(std::is_same_v<decltype(name), TYPE>)` after it, which verifies `type`;
- (b) `static_assert(std::is_same_v<decltype((INIT)), DEDUCE_AS_TYPE>)`, which verifies `deduce`;
- (c) every init form the declaration's P11 class admits, each with the decltype assert.

`item` and `member` declarations assert at namespace or class scope where legal and skip otherwise.

**Flags (D24)**
- g++: `-std=c++17 -fsyntax-only -pedantic-errors -Wall -Werror=return-type -mavx2 -mfma -fdiagnostics-color=never` plus `gate_flags`.
- nvcc: `-std=c++17 -arch=sm_80 -c -x cu -o /dev/null`.

**Attribution**
- g++: `^(\S+)\.(\d+):\d+:\d+: error` (by `#line` name).
- nvcc: `^(\S+)\.(\d+)\((\d+)\): error` and `^(\S+)\.(\d+):\d+:\d+: error`.

**Rules**
- Every accept and alternate must compile.
- A reject that compiles needs `intentional`; a reject with `intentional` that fails is reported (the stale-intentional check).
- Prints `g++ --version` / `nvcc --version` first.

**`--godbolt` backend** (local only, this Windows machine)
- `POST https://godbolt.org/api/compiler/<id>/compile` with `{source, options:{userArguments, compilerOptions:{skipAsm:true, executorRequest:false}, filters:{execute:false}}, lang}`.
- Ids: a gcc 13.3 id (resolve via `GET /api/compilers/c++?fields=id,name,semver`, expected `g133`) and `nvcc129u1`.
- Requests spaced ≥ 1 s, batched, and cached in `--cache` keyed by sha256(id + flags + source). `.gate-cache/` is gitignored.
- **Only the project's public snippets are sent. Never in CI.**
- Optional `--second-opinion` uses `cuclang2010-1291` (clang + CUDA 12.9 headers) to catch clang-stricter errors.

**Estimates:** C++ ~500 snippets in < 1 min on a runner. CUDA: nvcc cold 1.7-4.9 s per TU, ~1-2 min.

### 8.4 `tests/answer_leak.mjs` additions

- Tracks cpp and cuda, with aliases `cpp|c++` and `cu|cuda`, added to the default list.
- `makePatternGrader('CppEngine'|'CudaEngine')` via template_extract. The sanity self-test uses `qa.accept`.
- Lesson code blocks from `src/content/{cpp,cuda}`, hint spans and whole hints, and `reveal_why` (§4.6a) must pass no question in the track. CUDA blocks are also graded against cpp.
- Reveal cross-check (§4.6b).
- `stripTags` mirrors D28.

### 8.5 `tests/engine_regress.mjs` additions and fixes

**Fixes**
- L518 completed literal.
- L676 `keys` built from `window.__ghost.TRACKS` (it otherwise throws on cpp).
- L1636 daily pick count = open tracks (5 while CUDA is locked).
- L1698-1710 bare-daily order continues to cpp, not locked cuda.
- L1765-1802 scratch wording.
- L2268 map neighbours across bands.
- L2364 topics cut-off with six buttons.
- L2484 and L2529 TR arrays.
- L2506 code length 68.
- L2604 summary string `… · RS 1 · C++ 0 · CU 0`.
- L2727 and L2733 "of 300".

**New checks**
1. `start cuda`, `sprint cuda`, `daily cuda` and a cuda `[data-track]` click are refused while locked, with the lock text, and change no state.
2. `start c++` works.
3. Map cuda cells are `locked`.
4. Clearing C++ Intermediate shows the unlock row, marks `cuda:unlocked` and logs one `#sr-live` message.
5. Sticky unlock: importing JSON with one cuda completion and no cpp progress unlocks CUDA, and review reaches that item.
6. A legacy 47-character GT1 code (a fixture generated by v4.2's encoder, committed in the test) imports, replaces the four tracks and keeps cpp/cuda.
7. A 64-character code round-trips.
8. On a device holding `all:closed`, closing all six shows the FULL CLEARANCE ceremony and `all:full`.
9. Two-band map keyboard navigation.
10. At 375px: no start-bar overflow and no topic label cut off.
11. `reveal`:
    - refused before 3 misses;
    - after 3 misses, prints the structure and sets LearnLog h = 3;
    - refused in sprint;
    - present in the answer-key meta-word check.
12. Engine identity: the cpp question is graded by CppEngine and cuda by CudaEngine (assert via `__ghost`).
13. `STATE_VERSION` is still 4.
14. `scratch cpp` prints the pattern-track message.

### 8.6 Other tests
- `tests/answer_keys.mjs`: run cpp/cuda qa in-page via `window.__ghost.CppEngine` / `CudaEngine`. The migration test expects cpp and cuda keys.
- `tests/qa_harness.py` / `rust_engine_parity.py`: unchanged except D5 and the feedback-leak mode for Rust.

### 8.7 CI (`.github/workflows/ci.yml`, additions)

```yaml
# job `test`: move setup-node before the harness steps, then:
      - name: C++/CUDA grader (qa, corpus, fuzz, feedback leak)
        run: node tests/pattern_qa.mjs --track cpp,cuda
# rename "Rust grader" -> "Rust grader (pattern)"; answer-leak step unchanged (now covers six tracks)

  cpp:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.12' }
      - uses: actions/setup-node@v4
        with: { node-version: '22' }
      - run: g++ --version
      - name: C++ compile gate (g++, C++17)
        run: python3 tests/cpp_compile_gate.py --track cpp -v

  cuda:
    runs-on: ubuntu-24.04
    env: { CUDA_PKG: '12-9', CUDA_HOME: /usr/local/cuda-12.9 }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.12' }
      - uses: actions/setup-node@v4
        with: { node-version: '22' }
      - name: nvcc from NVIDIA apt repo (compiler + headers only)
        run: |
          wget -q https://developer.download.nvidia.com/compute/cuda/repos/ubuntu2404/x86_64/cuda-keyring_1.1-1_all.deb
          sudo dpkg -i cuda-keyring_1.1-1_all.deb
          sudo apt-get update -q
          sudo apt-get install -y --no-install-recommends \
            cuda-nvcc-$CUDA_PKG cuda-cudart-dev-$CUDA_PKG cuda-cccl-$CUDA_PKG
          echo "$CUDA_HOME/bin" >> "$GITHUB_PATH"
      - name: Check headers the bank needs
        run: |
          nvcc --version
          for h in cuda_runtime.h cuda_fp16.h mma.h; do test -f "$CUDA_HOME/include/$h" || { echo "missing $h"; exit 1; }; done
      - name: CUDA compile gate (nvcc 12.9, sm_80)
        run: python3 tests/cpp_compile_gate.py --track cuda -v
```

The jobs run in parallel with `test`. Estimates: cpp ~1-2 min; cuda ~3-4 min (install ~1.5 min, an estimate from ~84 MB of packages). If `mma.h` turns out not to be in `cuda-cudart-dev`, add the package that `apt-file` or the NVIDIA Packages index names for it. That is checkpoint C1.

Add to CLAUDE.md Commands:

```
node tests/pattern_qa.mjs --track cpp,cuda
python3 tests/cpp_compile_gate.py --track cpp [--godbolt]
python3 tests/cpp_compile_gate.py --track cuda [--godbolt]
```

---

## 9. Build order and checkpoints

Each checkpoint needs **real tool output pasted into the handoff note** (CLAUDE.md "Verification discipline").

### Phase A: engine and plumbing (implementer 1)

| Step | Work | Checkpoint (must pass before the next step) |
|---|---|---|
| A1 | build.py: TRACKS, `QID_TRACK_PREFIX`, `QUESTIONS_END`, cpp/cuda markers, D28 tag parser + `--selftest-tags`, word-count loop, shape lint. Create `src/content/{cpp,cuda}/` with **stub** files (one concept line each, no code). Template: TRACKS, TRACK_META, helpers, TAG_VOCAB, empty `cpp:{…:[]}`/`cuda:{…}` blocks. | `build.py --check` clean; `--selftest-tags` passes all §3.2 probes; **the four existing per-track bundle md5s are unchanged** (the parser change must not alter existing rendering). |
| A2 | D5 Rust feedback fix (JS + Python), plus the Rust feedback-leak mode. | `qa_harness.py` 239/162 (or the current counts), `rust_variants.py`, `rust_engine_parity.py` all green; the leak mode reports 0. |
| A3 | `CppEngine` / `CudaEngine` (§2), `template_extract.mjs`, `pattern_qa.mjs`, `cpp_variants.mjs`. Load the bank into the template (§6.1), authoring `decl_types` and `expect_msg`. | `pattern_qa.mjs --track cpp,cuda`: 100% of accepts, alternates and rejects; data lint; fuzz injectivity; feedback leak = 0; cross-question = 0. |
| A4 | Plumbing §3.1: engines map, gating, totals, achievements, promo, share code, daily/sprint, UI layout, scratch, help, boot. | Existing `engine_regress.mjs` and `answer_keys.mjs` green after the §8.5 fixes; new checks 1-10 and 12-14 green; manual screenshots at 1440px and 375px attached. |
| A5 | Reveal (§4). | engine_regress check 11 green; `answer_leak.mjs` reveal cross-check green for rust/cpp/cuda. |

### Phase B: content (implementer 2)

| Step | Work | Checkpoint |
|---|---|---|
| B1 | C++ cheatsheet + 5 tier files (§7.1). | `build.py --check` clean; `answer_leak.mjs --track cpp` 0 leaks; word counts printed and within ±15% of target. |
| B2 | CUDA cheatsheet (with the ASCII diagram) + 5 tier files (§7.2). | Same for cuda; CUDA blocks are also checked against cpp. |
| B3 | Optional `reveal_why` for questions whose `hints[1]` reads badly as a "why". | `answer_leak` (§4.6a) green. |

### Phase C: tests, CI, release (implementer 3)

| Step | Work | Checkpoint |
|---|---|---|
| C1 | `cpp_compile_gate.py` + `--godbolt`; CI jobs (§8.7). | A CI run with the cpp and cuda jobs green; headers check green. |
| C2 | **Re-derive the compile-status column on the pinned compilers** (g++ from the runner / g133 on godbolt; nvcc 12.9). Flip any `compiles` / `intentional` that differs, including the six `"new": true` rejects; drop any accept that no longer compiles. | The gate is green, with a diff of the changed rows attached. |
| C3 | engine_regress full run; answer_keys; README, CLAUDE.md, PROMPTS, CHANGELOG; the six version sites; og.png and screenshots. | `build.py` md5s recorded in CHANGELOG; the CI workflow is green end to end. |

**Ship split (PROMPTS risk note).** If Phase A3 stalls on CUDA, ship C++ alone as v4.3.0 with the `cuda` track id absent from TRACKS, and CUDA in v4.3.1. That works because TRACKS is append-only and the legacy decode table keys on length (add a 56-character `LEGACY_5` entry in that case, for 250 questions).

---

## 10. Risks

1. **Canonicaliser correctness is the critical path.** It is designed, not prototyped beyond expressions; the earlier prototype's printer was not injective. Mitigations: fully parenthesised tree printing; type-gated reordering in which unknown types never reorder (false rejects only); the fuzz injectivity check; the critique's false accepts kept as permanent rejects; the corpus. Budget 2-3 sessions for A3.
2. **Accept coverage under exact rules.** Some kept accepts may still miss a rule edge (e.g. P9's "never written" analysis, or mem-initialisers). The fix order is: engine bug → rule refinement → drop the accept. A new structure_alt is the last resort. pattern_qa's reachability report keeps this honest.
3. **Compiler drift.** The bank was compiled on g132, clang 18, nvcc 11.8 and nvcc 12.0, not on the CI pins. C2 re-derives everything. `-Werror=return-type` has already moved 5 rows.
4. **nvcc and clang disagree** (`<<<1>>>` compiles on nvcc 12.9). The grader enforces launch arity itself (detector 15). The gate proves only "nvcc accepts".
5. **The NVIDIA apt repo** is a third-party (signed) source with package names that change across majors. Pinned 12-9. The header check fails fast. The local `--godbolt` run is the fallback.
6. **Compiler Explorer** is a free service with rate limits and outages, and its cache hits (74-136 ms) hide real cost. Local only, spaced, cached, public snippets only.
7. **Share-code legacy decode** relies on the first 200 ids never changing. The engine_regress fixture (check 6) pins it.
8. **Stale v4.2 pages** drop cpp/cuda data and reset PromoSeen lists (§3.4). This is documented, and its blast radius is small (network-first HTML).
9. **Feedback change for Rust learners:** messages lose the `expected:` line. Hints, the first-difference pointer and reveal replace it. It must land in JS and Python in one commit.
10. **Reveal as a shortcut.** Mitigations: the 3-miss unlock; h = 3 recording; review requeue; off in sprint; no auto-fill; cross-question reveal check.
11. **Page weight.** Two engines (~1.5-2k lines) and 100 questions with qa add ~150-250 KB to an 864 KB index.html. Watch mobile first load. A per-track content bundle is a later option, not v4.3.
12. **Tag-parser change** could alter the rendering of existing content. A1's md5-unchanged checkpoint guards it.
13. **Lesson leaks:** C++ lessons sit close to graded keys (cout, vectors). Authors use the §7 names; `answer_leak` gates every block.
14. **Mobile layout with six tracks** (start bar, daily grid, map bands, topics). It is covered by the 375px engine_regress checks; the screenshots are regenerated.
15. **Scope.** 100 questions, 12 content files and 2 engines. Plan for 6-10 sessions; the ship split in §9 is the pressure valve.
