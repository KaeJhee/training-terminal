/**
 * Learner-style corpus for the C++ / CUDA pattern graders (spec 8.2 corpus).
 * pattern_qa.mjs runs every case against the template's engine:
 *   expect_ok true   an idiomatic alternative a learner would type; it must pass
 *   expect_ok false  a wrong answer, or the edge where a tolerance rule stops
 *                    (`reason` names the rule); `msg` must be inside the detail
 * CUDA cases (qid cuda_*) join in Phase B.
 */
export const CASES = [
  // ---- cpp_intro_01: int bay_count = 4;
  { qid: 'cpp_intro_01', src: 'int bay_count{4};', expect_ok: true, reason: 'P11: scalar braces, no narrowing' },
  { qid: 'cpp_intro_01', src: 'int bay_count(4);', expect_ok: true, reason: 'P11: scalar parentheses' },
  { qid: 'cpp_intro_01', src: 'const int bay_count = 4;', expect_ok: true, reason: 'P9: added const on a name that is never written' },
  { qid: 'cpp_intro_01', src: 'int bay_count{4.0};', expect_ok: false, reason: 'P11 narrowing guard: double into int braces is ill-formed' },
  { qid: 'cpp_intro_01', src: 'long bay_count = 4;', expect_ok: false, msg: 'type of `bay_count` should be `int`', reason: 'D14 declared type' },
  { qid: 'cpp_intro_01', src: 'int int bay_count = 4;', expect_ok: false, reason: 'P3 respells only well-formed builtin types' },
  // ---- cpp_intro_02: const double tax_rate = 0.08;
  { qid: 'cpp_intro_02', src: 'constexpr double tax_rate = 0.08;', expect_ok: true, reason: 'P8: constexpr satisfies a const key' },
  { qid: 'cpp_intro_02', src: 'double const tax_rate = 0.08;', expect_ok: true, reason: 'P4: east const' },
  { qid: 'cpp_intro_02', src: 'const double tax_rate{0.08};', expect_ok: true, reason: 'P11: scalar braces' },
  { qid: 'cpp_intro_02', src: 'const double tax_rate = 0.08f;', expect_ok: false, reason: '0.08f is a different value' },
  { qid: 'cpp_intro_02', src: 'const int tax_rate = 0.08;', expect_ok: false, msg: 'type of `tax_rate` should be `const double`', reason: 'D14 declared type' },
  { qid: 'cpp_intro_02', src: 'const const double tax_rate = 0.08;', expect_ok: false, reason: 'duplicate const is ill-formed; P3 keeps duplicates' },
  // ---- cpp_intro_03: std::cout << "Shop open\n";
  { qid: 'cpp_intro_03', src: 'std::cout << "Shop open" << \'\\n\';', expect_ok: true, reason: 'P15: char to string, adjacent strings merge' },
  { qid: 'cpp_intro_03', src: 'std::cout << "Shop open" << std::endl;', expect_ok: true, reason: 'P15: final endl' },
  { qid: 'cpp_intro_03', src: 'using namespace std;\ncout << "Shop open\\n";', expect_ok: true, reason: 'D11 covered by using namespace std' },
  { qid: 'cpp_intro_03', src: 'cout << "Shop open\\n";', expect_ok: false, msg: '`cout` needs `std::`', reason: 'D11 bare std name' },
  { qid: 'cpp_intro_03', src: 'std::std::cout << "Shop open\\n";', expect_ok: false, reason: 'P2 strips one std:: only' },
  { qid: 'cpp_intro_03', src: 'std::cout << "shop open\\n";', expect_ok: false, reason: 'text differs' },
  // ---- cpp_intro_04
  { qid: 'cpp_intro_04', src: 'std::cout << "Bay " << bay << "\\n";', expect_ok: true, reason: 'P15' },
  { qid: 'cpp_intro_04', src: 'std::cout << "Bay " << bay << std::endl;', expect_ok: true, reason: 'P15: final endl' },
  { qid: 'cpp_intro_04', src: 'std::cout << bay << "Bay " << \'\\n\';', expect_ok: false, reason: 'output order is significant' },
  // ---- cpp_intro_05
  { qid: 'cpp_intro_05', src: 'int square(int x) { return (x * x); }', expect_ok: true, reason: 'rule 7: return (x)' },
  { qid: 'cpp_intro_05', src: 'auto square(int x) -> int { return x * x; }', expect_ok: true, reason: 'P7: trailing return type' },
  { qid: 'cpp_intro_05', src: 'inline int square(int x) { return x * x; }', expect_ok: true, reason: 'P8: inline' },
  { qid: 'cpp_intro_05', src: 'int square(int x) { return x * 2; }', expect_ok: false, reason: 'doubles instead of squaring' },
  { qid: 'cpp_intro_05', src: 'int square(int x) { return x + x; }', expect_ok: false, reason: 'adds instead of multiplying' },
  // ---- cpp_intro_06
  { qid: 'cpp_intro_06', src: 'void print_total(const int total) { std::cout << "Total: " << total << \'\\n\'; }', expect_ok: true, reason: 'P9: const by-value parameter never written' },
  { qid: 'cpp_intro_06', src: 'void print_total(int total) { std::cout << "Total: " << total; }', expect_ok: false, reason: 'no newline' },
  // ---- cpp_intro_07
  { qid: 'cpp_intro_07', src: 'bool in_stock = 0 < stock;', expect_ok: true, reason: 'rule 4: a > b is b < a' },
  { qid: 'cpp_intro_07', src: 'bool in_stock{stock > 0};', expect_ok: true, reason: 'P11: scalar braces (bool from bool)' },
  { qid: 'cpp_intro_07', src: 'bool in_stock = (stock > 0);', expect_ok: true, reason: 'rule 7: redundant parentheses' },
  { qid: 'cpp_intro_07', src: 'bool in_stock = stock > 1;', expect_ok: false, reason: 'false for 1' },
  { qid: 'cpp_intro_07', src: 'bool in_stock = stock;', expect_ok: false, reason: 'true for negative stock' },
  // ---- cpp_intro_08
  { qid: 'cpp_intro_08', src: 'for (int i = 0; i < n; i++) total += i;', expect_ok: true, reason: 'rule 10 and P13' },
  { qid: 'cpp_intro_08', src: 'for (int i = 0; n > i; ++i) { total = total + i; }', expect_ok: true, reason: 'rules 4, 9 and 1' },
  { qid: 'cpp_intro_08', src: 'for (int i = 0; i < n; i += 1) { total += i; }', expect_ok: true, reason: 'rule 9 then 10: i += 1 is ++i' },
  { qid: 'cpp_intro_08', src: 'for (int i = 0; i < n; ++i) total -= i;', expect_ok: false, reason: 'subtracts' },
  { qid: 'cpp_intro_08', src: 'for (int i = 0; i < n; ++i); total += i;', expect_ok: false, reason: 'empty loop body; i is out of scope' },
  // ---- cpp_intro_09
  { qid: 'cpp_intro_09', src: 'double ratio{static_cast<double>(done) / total};', expect_ok: true, reason: 'P11: no narrowing (double from double)' },
  { qid: 'cpp_intro_09', src: 'float ratio = static_cast<double>(done) / total;', expect_ok: false, msg: 'type of `ratio` should be `double`', reason: 'D14' },
  { qid: 'cpp_intro_09', src: 'double ratio = static_cast<int>(done) / total;', expect_ok: false, msg: 'missing `static_cast<double>`', reason: 'required runs first' },
  // ---- cpp_intro_10
  { qid: 'cpp_intro_10', src: 'int max_of(int a, int b) { return (a > b) ? a : b; }', expect_ok: true, reason: 'rule 7' },
  { qid: 'cpp_intro_10', src: 'int max_of(int a, int b) { return b < a ? a : b; }', expect_ok: true, reason: 'rule 4' },
  { qid: 'cpp_intro_10', src: 'int max_of(const int a, const int b) { return a > b ? a : b; }', expect_ok: true, reason: 'P9: const by-value parameters' },
  { qid: 'cpp_intro_10', src: 'int max_of(int a, int b) { return a < b ? a : b; }', expect_ok: false, reason: 'returns the smaller value' },
  // ---- cpp_ama_01
  { qid: 'cpp_ama_01', src: 'std::vector<int> bays{1, 2, 3};', expect_ok: true, reason: 'P11 list class' },
  { qid: 'cpp_ama_01', src: 'std::vector<int> bays({1, 2, 3});', expect_ok: true, reason: 'P11 list class: one braced argument' },
  { qid: 'cpp_ama_01', src: 'using namespace std;\nvector<int> bays = {1, 2, 3};', expect_ok: true, reason: 'D11 covered' },
  { qid: 'cpp_ama_01', src: 'using std::vector;\nvector<int> bays = {1, 2, 3};', expect_ok: true, reason: 'D11: using-declaration' },
  { qid: 'cpp_ama_01', src: 'vector<int> bays = {1, 2, 3};', expect_ok: false, msg: '`vector` needs `std::`', reason: 'D11' },
  { qid: 'cpp_ama_01', src: 'std::vector<int> bays = {3, 2, 1};', expect_ok: false, reason: 'element order' },
  // ---- cpp_ama_02
  { qid: 'cpp_ama_02', src: 'queue.push_back(7) ;', expect_ok: true, reason: 'spacing' },
  { qid: 'cpp_ama_02', src: 'queue.push_front(7);', expect_ok: false, reason: 'std::vector has no push_front' },
  // ---- cpp_ama_03
  { qid: 'cpp_ama_03', src: 'auto full = first + " " + last;', expect_ok: true, reason: 'D14: auto deduces std::string' },
  { qid: 'cpp_ama_03', src: 'std::string full(first + " " + last);', expect_ok: true, reason: 'P11 copy class' },
  { qid: 'cpp_ama_03', src: 'std::string full{first + " " + last};', expect_ok: true, reason: 'P11 copy class' },
  { qid: 'cpp_ama_03', src: 'std::string full = first + (" " + last);', expect_ok: false, reason: 'rule 6: class-type + is never re-associated (a false reject by design)' },
  { qid: 'cpp_ama_03', src: 'std::string full = " " + first + last;', expect_ok: false, reason: 'space in front' },
  // ---- cpp_ama_04
  { qid: 'cpp_ama_04', src: 'for (const std::string& name : names) std::cout << name << "\\n";', expect_ok: true, reason: 'D14 explicit type; P13; P15' },
  { qid: 'cpp_ama_04', src: 'for (auto const& name : names) { std::cout << name << \'\\n\'; }', expect_ok: true, reason: 'P4' },
  { qid: 'cpp_ama_04', src: 'for (auto& name : names) { std::cout << name << \'\\n\'; }', expect_ok: true, reason: 'D14: auto& on a const lvalue is const std::string&' },
  { qid: 'cpp_ama_04', src: 'for (std::string name : names) std::cout << name << \'\\n\';', expect_ok: false, msg: 'type of `name` should be `const std::string&`', reason: 'D14: copies' },
  // ---- cpp_ama_05
  { qid: 'cpp_ama_05', src: 'for (auto& w : weights) { w = w * 0.5f; }', expect_ok: true, reason: 'rule 9' },
  { qid: 'cpp_ama_05', src: 'for (auto& w : weights) w = 0.5f * w;', expect_ok: true, reason: 'rule 9 and rule 3 (float two-operand commutation)' },
  { qid: 'cpp_ama_05', src: 'for (auto&& w : weights) w *= 0.5f;', expect_ok: true, reason: 'D14: auto&& on an lvalue is float&' },
  { qid: 'cpp_ama_05', src: 'for (auto& w : weights) w *= 0.5;', expect_ok: false, reason: 'double literal' },
  { qid: 'cpp_ama_05', src: 'for (const auto& w : weights) w *= 0.5f;', expect_ok: false, msg: '`const auto&` makes `w` a `const float&`, not `float&`', reason: 'D14' },
  // ---- cpp_ama_06
  { qid: 'cpp_ama_06', src: 'void increment(int& count) { count++; }', expect_ok: true, reason: 'rule 10' },
  { qid: 'cpp_ama_06', src: 'void increment(int& count) { count += 1; }', expect_ok: true, reason: 'rules 9, 10' },
  { qid: 'cpp_ama_06', src: 'void increment(int &count) { count = count + 1; }', expect_ok: true, reason: 'rules 1, 10' },
  { qid: 'cpp_ama_06', src: 'void increment(int& count) { count += 2; }', expect_ok: false, reason: 'adds 2' },
  { qid: 'cpp_ama_06', src: 'void increment(const int& count) { ++count; }', expect_ok: false, msg: 'parameter `count` should be `int&`', reason: 'detector 10' },
  // ---- cpp_ama_07
  { qid: 'cpp_ama_07', src: 'std::size_t n{losses.size()};', expect_ok: true, reason: 'P11 no narrowing' },
  { qid: 'cpp_ama_07', src: 'size_t n = losses.size();', expect_ok: true, reason: 'size_t without std::' },
  { qid: 'cpp_ama_07', src: 'unsigned n = losses.size();', expect_ok: false, msg: 'type of `n` should be `std::size_t`', reason: 'D14' },
  { qid: 'cpp_ama_07', src: 'long n = losses.size();', expect_ok: false, msg: 'type of `n` should be `std::size_t`', reason: 'D14: long is signed' },
  // ---- cpp_ama_08
  { qid: 'cpp_ama_08', src: 'auto total = std::accumulate(losses.begin(), losses.end(), 0.0f);', expect_ok: true, reason: 'D14' },
  { qid: 'cpp_ama_08', src: 'float total = std::accumulate(losses.begin(), losses.end(), 0.0);', expect_ok: false, reason: 'double accumulator' },
  // ---- cpp_ama_09
  { qid: 'cpp_ama_09', src: 'std::vector<float> one_hot(num_classes, 0.f);\none_hot[label] = 1.f;', expect_ok: true, reason: 'literal spelling' },
  { qid: 'cpp_ama_09', src: 'std::vector<float> one_hot(num_classes, 0.0f);\none_hot[label] = 1;', expect_ok: false, reason: 'int literal (a false reject by design: no literal conversion rule)' },
  // ---- cpp_ama_10
  { qid: 'cpp_ama_10', src: 'std::size_t comma = line.find(\',\');', expect_ok: true, reason: 'D14 explicit type' },
  { qid: 'cpp_ama_10', src: 'const auto comma = line.find(\',\');', expect_ok: true, reason: 'P9' },
  { qid: 'cpp_ama_10', src: 'unsigned comma = line.find(\',\');', expect_ok: false, msg: 'type of `comma` should be `std::size_t`', reason: 'D14' },
  // ---- cpp_int_01
  { qid: 'cpp_int_01', src: 'struct Point { float x{0.0f}; float y{0.0f}; };', expect_ok: true, reason: 'P11: member braces, no narrowing' },
  { qid: 'cpp_int_01', src: 'struct Point {\npublic:\n    float x = 0.0f;\n    float y = 0.0f;\n};', expect_ok: true, reason: 'P6' },
  { qid: 'cpp_int_01', src: 'class Point {\npublic:\n    float x = 0.0f;\n    float y = 0.0f;\n};', expect_ok: true, reason: 'P6: class with public' },
  { qid: 'cpp_int_01', src: 'struct Point { float x(0.0f); float y(0.0f); };', expect_ok: false, reason: 'P11: a member default initialiser is never (e) (ill-formed)' },
  { qid: 'cpp_int_01', src: 'struct Point {\n    float x(0.0f);\n    float y = 0.0f;\n};', expect_ok: false, reason: 'P11 member (e) guard (gate finding)' },
  { qid: 'cpp_int_01', src: 'struct Point {\n    float x = 0.0f;\n    float y(0.0f);\n};', expect_ok: false, reason: 'P11 member (e) guard (gate finding)' },
  { qid: 'cpp_int_01', src: 'struct Point { float x = 0; float y = 0; };', expect_ok: false, reason: 'int literal (false reject by design)' },
  // ---- cpp_int_02
  { qid: 'cpp_int_02', src: 'class Counter {\npublic:\n    Counter(int start) : count_{start} {}\nprivate:\n    int count_;\n};', expect_ok: true, reason: 'P11: member initialiser braces' },
  { qid: 'cpp_int_02', src: 'struct Counter {\n    Counter(int start) : count_(start) {}\nprivate:\n    int count_;\n};', expect_ok: true, reason: 'P6: struct defaults to public' },
  { qid: 'cpp_int_02', src: 'class Counter {\npublic:\n    Counter(long start) : count_(start) {}\nprivate:\n    int count_;\n};', expect_ok: false, msg: 'type of `start` should be `int`', reason: 'D14' },
  // ---- cpp_int_03
  { qid: 'cpp_int_03', src: 'size_t size() const { return data.size(); }', expect_ok: true, reason: 'P2' },
  { qid: 'cpp_int_03', src: '[[nodiscard]] std::size_t size() const { return data.size(); }', expect_ok: true, reason: 'P8' },
  // ---- cpp_int_04
  { qid: 'cpp_int_04', src: 'Vec2 operator+(const Vec2& a, const Vec2& b) { return {b.x + a.x, b.y + a.y}; }', expect_ok: true, reason: 'rule 3 on float members' },
  { qid: 'cpp_int_04', src: 'Vec2 operator+(Vec2 const& a, Vec2 const& b) { return {a.x + b.x, a.y + b.y}; }', expect_ok: true, reason: 'P4' },
  { qid: 'cpp_int_04', src: 'Vec2 operator+(Vec2 a, Vec2 b) { return {a.x + b.x, a.y + b.y}; }', expect_ok: false, msg: 'parameter `a` should be `const Vec2&`', reason: 'detector 10' },
  // ---- cpp_int_05
  { qid: 'cpp_int_05', src: 'float& at(int r, int c) { return data[c + r * cols]; }', expect_ok: true, reason: 'rules 1, 2' },
  { qid: 'cpp_int_05', src: 'float& at(int r, int c) { return data[cols * r + c]; }', expect_ok: true, reason: 'rule 2' },
  { qid: 'cpp_int_05', src: 'float& at(int r, int c) { return data.at(r * cols + c); }', expect_ok: false, reason: 'at() instead of [] (false reject by design)' },
  // ---- cpp_int_06
  { qid: 'cpp_int_06', src: 'struct Logger {\n    ~Logger() { std::cout << "closed" << \'\\n\'; }\n};', expect_ok: true, reason: 'P15' },
  { qid: 'cpp_int_06', src: 'struct Logger { ~Logger() { std::cout << "closed" << std::endl; } };', expect_ok: true, reason: 'P15: final endl' },
  { qid: 'cpp_int_06', src: 'struct Logger { ~Logger() { std::cout << "closed"; } };', expect_ok: false, reason: 'no newline' },
  // ---- cpp_int_07
  { qid: 'cpp_int_07', src: 'std::ostream& operator<<(std::ostream& os, const Vec2& v) { return os << "(" << v.x << ", " << v.y << ")"; }', expect_ok: true, reason: 'P15: chars as strings' },
  { qid: 'cpp_int_07', src: 'std::ostream& operator<<(std::ostream& os, Vec2 v) { return os << \'(\' << v.x << ", " << v.y << \')\'; }', expect_ok: false, msg: 'parameter `v` should be `const Vec2&`', reason: 'detector 10' },
  // ---- cpp_int_08
  { qid: 'cpp_int_08', src: 'Grad& operator*=(float s) { for (auto& x : data) { x = x * s; } return *this; }', expect_ok: true, reason: 'rule 9, P13' },
  { qid: 'cpp_int_08', src: 'Grad& operator*=(float s) { for (auto& x : data) x *= s; return this; }', expect_ok: false, reason: 'returns the pointer' },
  // ---- cpp_int_09
  { qid: 'cpp_int_09', src: 'const auto relu = [](float x) { return std::max(0.0f, x); };', expect_ok: true, reason: 'P9' },
  { qid: 'cpp_int_09', src: 'auto relu = [](float x) { return std::max(0.f, x); };', expect_ok: true, reason: 'literal spelling' },
  { qid: 'cpp_int_09', src: 'auto relu = [](float x) { return std::min(0.0f, x); };', expect_ok: false, reason: 'min' },
  { qid: 'cpp_int_09', src: 'auto relu = [](double x) { return std::max(0.0, x); };', expect_ok: false, msg: 'type of `x` should be `float`', reason: 'D14 lambda parameter' },
  // ---- cpp_int_10
  { qid: 'cpp_int_10', src: 'struct Neuron {\n    float weight;\n    float bias;\n    float forward(float x) const { return x * weight + bias; }\n};', expect_ok: true, reason: 'rule 3' },
  { qid: 'cpp_int_10', src: 'struct Neuron {\n    float weight;\n    float bias;\n    float forward(float x) const { return bias + weight * x; }\n};', expect_ok: true, reason: 'rule 3' },
  // ---- cpp_exp_01
  { qid: 'cpp_exp_01', src: 'template <class T>\nT add(const T& a, const T& b) { return a + b; }', expect_ok: true, reason: 'P6: class == typename' },
  { qid: 'cpp_exp_01', src: 'template <typename T>\nT add(T const& a, T const& b) { return a + b; }', expect_ok: true, reason: 'P4' },
  { qid: 'cpp_exp_01', src: 'template <typename T>\nT add(const T& a, const T& b) { return b + a; }', expect_ok: false, reason: 'rule 6: a dependent type never commutes (false reject by design)' },
  { qid: 'cpp_exp_01', src: 'template <typename T>\nT add(T a, T b) { return a + b; }', expect_ok: false, msg: 'parameter `a` should be `const T&`', reason: 'detector 10' },
  // ---- cpp_exp_02
  { qid: 'cpp_exp_02', src: 'auto layer(std::make_unique<Layer>());', expect_ok: true, reason: 'P11 placeholder with one argument' },
  { qid: 'cpp_exp_02', src: 'auto layer = std::make_shared<Layer>();', expect_ok: false, msg: 'missing `make_unique`', reason: 'required' },
  // ---- cpp_exp_03
  { qid: 'cpp_exp_03', src: 'std::vector<float> owned(std::move(batch));', expect_ok: true, reason: 'P11 copy class' },
  { qid: 'cpp_exp_03', src: 'std::vector<float> owned{std::move(batch)};', expect_ok: true, reason: 'P11 copy class' },
  { qid: 'cpp_exp_03', src: 'const std::vector<float> owned = std::move(batch);', expect_ok: true, reason: 'P9: never written' },
  { qid: 'cpp_exp_03', src: 'auto&& owned = std::move(batch);', expect_ok: false, msg: '`auto&&` makes `owned` a `std::vector<float>&&`', reason: 'D14: auto&& on an xvalue is a reference (nothing is moved)' },
  // ---- cpp_exp_04
  { qid: 'cpp_exp_04', src: 'Buffer(Buffer&& other) noexcept : data(std::move(data)) {}', expect_ok: false, reason: 'moves its own member' },
  // ---- cpp_exp_05
  { qid: 'cpp_exp_05', src: 'std::shared_ptr<Embedding> table(std::make_shared<Embedding>(vocab, dim));', expect_ok: true, reason: 'P11 copy class' },
  { qid: 'cpp_exp_05', src: 'auto table = std::make_shared<Embedding>(dim, vocab);', expect_ok: false, reason: 'argument order' },
  // ---- cpp_exp_06
  { qid: 'cpp_exp_06', src: 'std::lock_guard<std::mutex> lock{m};\n++counter;', expect_ok: true, reason: 'P11 direct class' },
  { qid: 'cpp_exp_06', src: 'std::lock_guard<std::mutex> lock(m);\ncounter++;', expect_ok: true, reason: 'rule 10' },
  { qid: 'cpp_exp_06', src: 'std::lock_guard<std::mutex> lock(m);\n--counter;', expect_ok: false, reason: 'decrements' },
  { qid: 'cpp_exp_06', src: 'std::unique_lock<std::mutex> lock(m);\n++counter;', expect_ok: false, msg: 'type of `lock` should be `std::lock_guard<std::mutex>`', reason: 'D14' },
  // ---- cpp_exp_07
  { qid: 'cpp_exp_07', src: 'template <class T>\nstruct Tensor {\n    std::vector<T> data;\n    T sum() const { return std::accumulate(data.begin(), data.end(), T{}); }\n};', expect_ok: true, reason: 'P6' },
  // ---- cpp_exp_08
  { qid: 'cpp_exp_08', src: 'layers.push_back(std::move(layers.back()));', expect_ok: false, reason: 'moves the wrong pointer' },
  // ---- cpp_exp_09
  { qid: 'cpp_exp_09', src: 'template <size_t N>\nfloat dot(const std::array<float, N>& a, const std::array<float, N>& b) {\n    return std::inner_product(a.begin(), a.end(), b.begin(), 0.0f);\n}', expect_ok: true, reason: 'P2 (size_t)' },
  { qid: 'cpp_exp_09', src: 'template <int N>\nfloat dot(const std::array<float, N>& a, const std::array<float, N>& b) {\n    return std::inner_product(a.begin(), a.end(), b.begin(), 0.0f);\n}', expect_ok: false, reason: 'std::array takes a std::size_t' },
  // ---- cpp_exp_10
  { qid: 'cpp_exp_10', src: 'std::transform(weights.begin(), weights.end(), grads.begin(), weights.begin(), [&lr](float w, float g) { return w - lr * g; });', expect_ok: false, reason: 'capture by reference; the prompt asks for [lr]' },
  // ---- cpp_mas_01
  { qid: 'cpp_mas_01', src: 'constexpr int tile_count(int n, int tile) { return (n - 1 + tile) / tile; }', expect_ok: true, reason: 'rule 1' },
  { qid: 'cpp_mas_01', src: 'constexpr int tile_count(int n, int tile) { return (tile + n - 1) / tile; }', expect_ok: true, reason: 'rule 1' },
  { qid: 'cpp_mas_01', src: 'constexpr int tile_count(int n, int tile) { return (n + tile) / tile - 1; }', expect_ok: false, reason: 'different value' },
  // ---- cpp_mas_02
  { qid: 'cpp_mas_02', src: 'static_assert(4 == sizeof(float), "float must be 32-bit");', expect_ok: true, reason: 'rule 3: == commutes' },
  { qid: 'cpp_mas_02', src: 'static_assert(sizeof(double) == 4, "float must be 32-bit");', expect_ok: false, reason: 'checks double' },
  // ---- cpp_mas_03
  { qid: 'cpp_mas_03', src: 'template <class T, std::enable_if_t<std::is_floating_point<T>::value, int> = 0>\nT scale(T x, T s) { return x * s; }', expect_ok: true, reason: 'P5, P6' },
  { qid: 'cpp_mas_03', src: 'template <typename T, typename std::enable_if<std::is_floating_point_v<T>, int>::type = 0>\nT scale(T x, T s) { return x * s; }', expect_ok: true, reason: 'P5: ::type is _t' },
  // ---- cpp_mas_04
  { qid: 'cpp_mas_04', src: 'template <typename T>\nT epsilon() {\n    if constexpr (std::is_same<T, float>::value) return 1e-6f;\n    else return 1e-12;\n}', expect_ok: true, reason: 'P5' },
  { qid: 'cpp_mas_04', src: 'template <typename T>\nT epsilon() {\n    if constexpr (std::is_same_v<T, float>) { return 1e-6f; } else { return 1e-12; }\n}', expect_ok: true, reason: 'P13' },
  { qid: 'cpp_mas_04', src: 'template <typename T>\nT epsilon() {\n    if constexpr (std::is_same_v<T, float>) return 1e-6;\n    else return 1e-12;\n}', expect_ok: false, reason: 'double literal in the float branch' },
  // ---- cpp_mas_05
  { qid: 'cpp_mas_05', src: 'struct alignas(32) Lane8 {\n    float v[8];\n};', expect_ok: true, reason: 'layout' },
  { qid: 'cpp_mas_05', src: 'struct alignas(32) Lane8 { float v[4]; };', expect_ok: false, msg: 'type of `v` should be `float[8]`', reason: 'D14 array type' },
  { qid: 'cpp_mas_05', src: 'struct alignas(16) Lane8 { float v[8]; };', expect_ok: false, reason: '16 bytes' },
  // ---- cpp_mas_06
  { qid: 'cpp_mas_06', src: 'std::size_t idx = w + W * (h + H * c);', expect_ok: true, reason: 'rules 1, 2' },
  { qid: 'cpp_mas_06', src: 'size_t idx = ((c * H) + h) * W + w;', expect_ok: true, reason: 'rule 7' },
  { qid: 'cpp_mas_06', src: 'std::size_t idx{(c * H + h) * W + w};', expect_ok: false, reason: 'P11 narrowing guard: int into std::size_t braces is ill-formed' },
  { qid: 'cpp_mas_06', src: 'std::size_t idx = {(c * H + h) * W + w};', expect_ok: false, reason: 'P11 narrowing guard (gate finding): = {int expression} into std::size_t' },
  { qid: 'cpp_mas_06', src: 'std::size_t idx{c * H * W + h * W + w};', expect_ok: false, reason: 'P11 narrowing guard (gate finding), alternate key' },
  { qid: 'cpp_mas_06', src: 'std::size_t idx = (c * H + h) * W + w + 1;', expect_ok: false, reason: 'off by one' },
  { qid: 'cpp_mas_06', src: 'int idx = (c * H + h) * W + w;', expect_ok: false, msg: 'type of `idx` should be `std::size_t`', reason: 'D14' },
  // ---- cpp_mas_07
  { qid: 'cpp_mas_07', src: 'std::vector<float> activations;\nactivations.reserve(2 * n);', expect_ok: false, reason: 'reserves twice as much' },
  // ---- cpp_mas_08
  { qid: 'cpp_mas_08', src: '__m256 va = _mm256_loadu_ps(a);\n__m256 vb = _mm256_loadu_ps(b);\n_mm256_storeu_ps(out, _mm256_sub_ps(va, vb));', expect_ok: false, reason: 'subtracts' },
  { qid: 'cpp_mas_08', src: '__m256 va = _mm256_loadu_ps(a);\n__m256 vb = _mm256_loadu_ps(b);\n_mm256_storeu_ps(out, _mm256_sub_ps(vb, va));', expect_ok: false, reason: 'rule 8 does not cover _mm256_sub_ps' },
  // ---- cpp_mas_09
  { qid: 'cpp_mas_09', src: 'for (int i = 0; i < n; i++) {\n  for (int k = 0; k < n; k++) {\n    for (int j = 0; j < n; j++) {\n      C[i*n + j] += A[i*n + k] * B[k*n + j];\n    }\n  }\n}', expect_ok: true, reason: 'rule 10, P13' },
  { qid: 'cpp_mas_09', src: 'for (int i = 0; i < n; ++i)\n    for (int k = 0; k < n; ++k)\n        for (int j = 0; j < n; ++j)\n            C[j + i * n] = C[j + i * n] + A[i * n + k] * B[k * n + j];', expect_ok: true, reason: 'rules 9, 1, 3' },
  { qid: 'cpp_mas_09', src: 'for (int i = 0; i < n; ++i)\n    for (int k = 0; k < n; ++k)\n        for (int j = 0; j < n; ++j)\n            C[i * n + j] += A[k * n + i] * B[k * n + j];', expect_ok: false, reason: 'A is read transposed' },
  // ---- cpp_mas_10
  { qid: 'cpp_mas_10', src: 'std::size_t count_tokens(std::string_view text) { return 1 + std::count(text.begin(), text.end(), \' \'); }', expect_ok: true, reason: 'rule 1 (64-bit chain with a literal)' },
  { qid: 'cpp_mas_10', src: 'std::size_t count_tokens(std::string_view text) { return std::count(text.begin(), text.end(), \' \'); }', expect_ok: false, reason: 'counts spaces, not tokens' },
  { qid: 'cpp_mas_10', src: 'std::size_t count_tokens(const std::string& text) { return std::count(text.begin(), text.end(), \' \') + 1; }', expect_ok: false, msg: 'missing `string_view`', reason: 'required' },
  // ---- regressions for the v4.3 red-team fixes
  { qid: 'cpp_intro_03', src: 'cout << "Shop open\\n"; using namespace std;', expect_ok: false, msg: '`cout` needs `std::`', reason: 'D11: a using covers only the names after it' },
  { qid: 'cpp_intro_03', src: '{ using namespace std; } cout << "Shop open\\n";', expect_ok: false, msg: '`cout` needs `std::`', reason: 'D11: a block\'s using ends with the block' },
  { qid: 'cpp_intro_03', src: 'cout << "Shop open\\n"; using std::cout;', expect_ok: false, msg: '`cout` needs `std::`', reason: 'D11: a using-declaration covers only later names' },
  { qid: 'cpp_exp_04', src: 'Buffer(Buffer&& other) noexcept : data(move(other.data)) { using namespace std; }', expect_ok: false, msg: '`move` needs `std::`', reason: 'D11: a using in the body does not cover the member initializer' },
  { qid: 'cpp_exp_04', src: 'Buffer(Buffer&& other) noexcept(false) : data(std::move(other.data)) {}', expect_ok: false, reason: 'only noexcept(true) is noexcept' },
  { qid: 'cpp_intro_03', src: 'std::cout << u8"Shop open\\n";', expect_ok: true, reason: 'lexer: an ASCII u8 string is a plain string in C++17' },
  { qid: 'cpp_intro_03', src: 'std::cout << L"Shop open\\n";', expect_ok: false, reason: 'a wide string is another type' },
  { qid: 'cpp_intro_03', src: 'std::cout << u"Shop open\\n";', expect_ok: false, reason: 'a UTF-16 string is another type' },
  { qid: 'cpp_ama_06', src: 'void increment(int& count) { ++count; return; }', expect_ok: true, reason: 'P19: a trailing return; of a void body' },
  { qid: 'cpp_ama_06', src: 'void increment(int& count) { return; ++count; }', expect_ok: false, reason: 'an early return; skips the increment' },
  { qid: 'cpp_intro_01', src: 'int bay_count = 4;;', expect_ok: true, reason: 'P1: empty statement' },
  { qid: 'cpp_ama_08', src: 'float total = std::accumulate(losses.cbegin(), losses.end(), 0.0f);', expect_ok: true, reason: 'rule: cbegin on a const& receiver is begin' },
  { qid: 'cpp_int_03', src: 'std::size_t size() const { return this->data.size(); }', expect_ok: true, reason: 'rule: this->m is m for an unshadowed member' },
  { qid: 'cpp_int_03', src: 'std::size_t size() const { return (*this).data.size(); }', expect_ok: false, reason: '(*this).m is not rewritten' },
  { qid: 'cpp_mas_05', src: 'struct alignas(0x20) Lane8 { float v[8]; };', expect_ok: true, reason: '2.4: integer literals compare by value and type' },
  { qid: 'cpp_mas_05', src: 'struct alignas(0x10) Lane8 { float v[8]; };', expect_ok: false, reason: '16-byte alignment' },
  { qid: 'cpp_mas_06', src: 'std::size_t idx{(c * H + h) * W + w};', expect_ok: false, msg: 'narrows `int` to `std::size_t`', reason: 'P11: narrowing braces keep their form (does not compile)' },
  { qid: 'cpp_ama_07', src: 'decltype(losses.size()) n = losses.size();', expect_ok: true, reason: 'D14: decltype of a value-returning call' },
  { qid: 'cpp_ama_10', src: 'std::string::size_type comma = line.find(\',\');', expect_ok: true, reason: 'D14: string::size_type is std::size_t' },
  { qid: 'cpp_mas_10', src: 'std::size_t count_tokens(const std::string_view text) { return std::count(text.begin(), text.end(), \' \') + 1; }', expect_ok: true, reason: 'P9: string_view member reads are not writes' },
];
