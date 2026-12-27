// A block of threads on the CPU, for tests/book_gate.py: g++ runs the kernels of the CUDA and HIP books with it,
// because no machine here has a GPU (docs/v5/BOOK-CPP.md 9.2). The GPU compiler has accepted the same lines before.
//
// The threads of a block take turns: one runs until it reaches __syncthreads() or its end, then the next one.
// So each is a stack of its own and no thread of the system: Compiler Explorer gives only a few of those, and a
// warp needs 32 or 64.
// With GPU_BACKWARDS the last thread and the last block go first, so an output that depends on the order differs
// between the runs, and the gate refuses it. With GPU_ALONE no thread sees what another one wrote since the last
// barrier, and no block sees another block (atomics aside): `t[0] = t[0] + 1` from 8 threads then gives 1, not 8.
// GPU_TOGETHER is 1 for code with a barrier, a shuffle or a vote.
// Refused with a sentence: the CPU in the memory of the card, a pointer to the CPU's memory in a kernel, managed
// memory before the GPU is waited for, a barrier or a warp call that only some threads reach, two threads that
// write different values to one place, an index outside a tray (-fsanitize=address). An asynchronous copy arrives
// at the next wait. Shared memory holds rubbish at the start of each block.
// API(x) puts `cuda` or `hip` in front of a name; WARP_SIZE is 32 or 64.
#pragma once
#include <algorithm>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <functional>
#include <iostream>
#include <map>
#include <sanitizer/asan_interface.h>
#include <sanitizer/common_interface_defs.h>
#include <sys/mman.h>
#include <type_traits>
#include <ucontext.h>
#include <vector>

#define __global__
#define __device__
#define __host__
#define __forceinline__ inline
#define __shared__ static __attribute__((section("gpu_shared"), used))
extern char __start_gpu_shared[] __attribute__((weak)), __stop_gpu_shared[] __attribute__((weak));
#define __constant__ static

struct dim3 {
  unsigned x, y, z;
  dim3(unsigned x = 1, unsigned y = 1, unsigned z = 1) : x(x), y(y), z(z) {}
};
static dim3 blockIdx, blockDim, gridDim;
static dim3 threadIdx;
static constexpr int warpSize = WARP_SIZE;

namespace on_cpu {
// The trays on the card: where each starts, its size, and whether the CPU may use it too (Managed).
struct Tray { size_t size; bool both; };
static std::map<const char*, Tray> trays;
inline const Tray* tray_of(const void* p) {
  auto it = trays.upper_bound(static_cast<const char*>(p));
  if (it == trays.begin()) return nullptr;
  --it;
  return static_cast<const char*>(p) < it->first + std::max<size_t>(it->second.size, 1) ? &it->second : nullptr;
}
inline void refuse(const char* why) {
  std::cout.flush();
  std::fprintf(stderr, "%s\n", why);
  std::_Exit(1);
}
// While one of these lives, the card's memory is open. `busy`: a kernel was started and nobody waited for it yet.
static bool busy;
struct Open {
  Open() { for (auto& t : trays) __asan_unpoison_memory_region(t.first, t.second.size); }
  ~Open() { for (auto& t : trays) if (busy || !t.second.both) __asan_poison_memory_region(t.first, t.second.size); }
};
// Copies that were started and have not arrived yet. One to the CPU holds its bytes already.
struct Late { void* to; const void* from; size_t n; bool to_card; std::vector<char> held; };
static std::vector<Late> late;
inline void arrive(bool all) {
  Open open;
  std::vector<Late> stay;
  for (Late& c : late) {
    if (c.to_card) std::memcpy(c.to, c.from, c.n);
    else if (all) std::memcpy(c.to, c.held.data(), c.n);
    else stay.push_back(std::move(c));
  }
  late = std::move(stay);
  if (all) busy = false;
}

// GPU_ALONE: the bytes of the card and of the shared memory as they were at the last barrier (`now`) and at the
// start of the kernel (`old`), and what the threads and the blocks wrote since then.
struct Part { char* at; size_t size; std::vector<char> now, old; };
struct Write { char* at; char byte; };
static std::vector<Part> parts;
static std::vector<Write> by_threads, by_blocks;
inline void part(char* at, size_t size) { parts.push_back({at, size, std::vector<char>(at, at + size), std::vector<char>(at, at + size)}); }
// What stands there and not in `base` goes to `out`, and the place gets its old bytes back.
inline void take(std::vector<char> Part::*base, std::vector<Write>& out) {
  for (Part& p : parts) {
    std::vector<char>& was = p.*base;
    if (!std::memcmp(p.at, was.data(), p.size)) continue;
    for (size_t k = 0; k < p.size; ++k) if (p.at[k] != was[k]) out.push_back({p.at + k, p.at[k]});
    std::memcpy(p.at, was.data(), p.size);
  }
}
inline void give(std::vector<Write>& from) {
  std::map<char*, char> seen;
  for (Write& w : from) {
    auto [it, fresh] = seen.insert({w.at, w.byte});
    if (!fresh && it->second != w.byte) refuse("two threads write different values to the same place, and nothing says which one stays");
    *w.at = w.byte;
  }
  from.clear();
  for (Part& p : parts) p.now.assign(p.at, p.at + p.size);
}
// An atomic change is seen by everybody at once.
template <class T, class F> T atomic(T* p, F change) {
  T was = *p, is = change(was);
  *p = is;
  for (Part& x : parts) {
    size_t at = reinterpret_cast<char*>(p) - x.at;
    if (at >= x.size) continue;
    bool same = !std::memcmp(&x.old[at], &x.now[at], sizeof(T));
    std::memcpy(&x.now[at], &is, sizeof(T));
    if (same) std::memcpy(&x.old[at], &is, sizeof(T));
  }
  return was;
}
template <class T> void look_at(const T& arg) {
  if constexpr (std::is_pointer_v<T>) {
    if constexpr (!std::is_function_v<std::remove_pointer_t<T>>)
      if (arg && !tray_of(arg)) refuse("the kernel gets a pointer to the memory of the CPU; a GPU cannot use it");
  }
}
template <class... T> void look(T... args) { (look_at(args), ...); }

struct Crew {
  std::vector<bool> done;
  std::vector<int> at;        // the line where each thread waits: of a barrier, or below 0 of a warp call
  int n, turn;
  explicit Crew(int n) : done(n), at(n), n(n), turn(seat_of(0)) {}
#ifdef GPU_BACKWARDS
  int seat_of(int k) const { return n - 1 - k; }
#else
  int seat_of(int k) const { return k; }
#endif
  int next(int k) const { while (k < n && done[seat_of(k)]) ++k; return k; }
  void pass(int me) {
    take(&Part::now, by_threads);
    int k = next(seat_of(me) + 1);
    if (k == n) {
      meet();
      k = next(0);
    }
    turn = k == n ? -1 : seat_of(k);
  }
  // All threads stand still: they must stand at the same line.
  void meet() {
    give(by_threads);
    for (int t = 0; t < n; ++t) {
      if (done[t]) continue;
      int from = at[t] > 0 ? 0 : t / warpSize * warpSize, to = at[t] > 0 ? n : std::min(n, from + warpSize);
      for (int k = from; k < to; ++k) if (done[k] || at[k] != at[t]) refuse(at[t] > 0
        ? "not every thread of the block reaches this __syncthreads(); on a GPU the others may wait forever"
        : "only some lanes reach this call (shuffle, vote or reduction); what the others hand in is not theirs");
    }
  }
};
static Crew* crew;
static int me;
static long long slot[1024];

inline void seat(int t) {
  me = t;
  threadIdx = dim3(t % blockDim.x, t / blockDim.x % blockDim.y, t / blockDim.x / blockDim.y);
}

// Where a thread of the block, or run_block, stopped, and its stack. `fake` belongs to -fsanitize=address, which
// wants to know when the stack changes.
struct Stop { ucontext_t at; void* fake = nullptr; const void* low = nullptr; size_t size = 0; };
static std::vector<Stop> stops;
static Stop start;
static const std::function<void()>* card;      // the kernel of this block
inline Stop& stop_of(int t) { return t < 0 ? start : stops[t]; }
// `from` stops here and `to` goes on (-1: run_block). Comes back when it is the turn of `from`; never if it is done.
__attribute__((noinline)) void change(int from, int to, bool done = false) {
  if (from == to) return;
  volatile bool back = false;
  getcontext(&stop_of(from).at);
  if (!back) {
    back = true;
    __sanitizer_start_switch_fiber(done ? nullptr : &stop_of(from).fake, stop_of(to).low, stop_of(to).size);
    setcontext(&stop_of(to).at);
  }
  __sanitizer_finish_switch_fiber(stop_of(from).fake, nullptr, nullptr);
  if (from >= 0) seat(from);
}
static void begin() {
  const void* low;
  size_t size;
  __sanitizer_finish_switch_fiber(nullptr, &low, &size);
  if (!start.low) start.low = low, start.size = size;
  int t = crew->turn;
  seat(t);
  (*card)();
  crew->done[t] = true;
  crew->pass(t);
  change(t, crew->turn, true);
}

// Every thread comes here before one of them goes on. `line` is where the kernel calls.
inline void sync(int line) {
  int t = me;
  crew->at[t] = line;
  crew->pass(t);
  change(t, crew->turn);
}

inline void run_block(int n, const std::function<void()>& kernel) {
  if (__start_gpu_shared) std::memset(__start_gpu_shared, 0xCD, __stop_gpu_shared - __start_gpu_shared);
  for (Part& p : parts) p.now.assign(p.at, p.at + p.size);
  Crew now(n);
#if !GPU_TOGETHER      // no thread waits for another one: a loop does the same, and fast
  for (int k = 0; k < n; ++k) {
    seat(now.seat_of(k));
    kernel();
    take(&Part::now, by_threads);
  }
  give(by_threads);
  return;
#endif
  crew = &now;
  card = &kernel;
  const size_t room = 1 << 18;
  if (stops.size() < size_t(n)) stops.resize(n);
  for (int t = 0; t < n; ++t) {
    Stop& s = stops[t];
    if (!s.low) {
      s.low = mmap(nullptr, room, PROT_READ | PROT_WRITE, MAP_PRIVATE | MAP_ANONYMOUS | MAP_NORESERVE, -1, 0);
      s.size = room;
      if (s.low == MAP_FAILED) refuse("no memory for the stacks of the threads");
    }
    __asan_unpoison_memory_region(s.low, room);
    s.fake = nullptr;
    getcontext(&s.at);
    s.at.uc_stack.ss_sp = const_cast<void*>(s.low);
    s.at.uc_stack.ss_size = room;
    s.at.uc_link = nullptr;
    makecontext(&s.at, begin, 0);
  }
  change(-1, now.turn);
}

// What each lane of the warp hands in, and what `read` makes of it.
template <class T, class F> auto lanes(int line, T mine, F read) {
  static_assert(sizeof(T) <= sizeof(slot[0]), "a shuffle moves 4 or 8 bytes");
  std::memcpy(&slot[me], &mine, sizeof(T));
  sync(-line);
  auto got = read([](int lane) {
    int at = me / warpSize * warpSize + lane;
    T v;
    std::memcpy(&v, &slot[at], sizeof(T));
    return v;
  });
  sync(-line);
  return got;
}
inline int width() { return std::min(warpSize, crew->n - me / warpSize * warpSize); }
inline void whole(unsigned long long mask) {
  for (int k = 0; k < width(); ++k) if (!(mask >> k & 1)) refuse("the mask leaves out lanes that make this call");
}
// The sum, the smallest, ... of what all lanes hand in, or all threads of the block for a barrier that counts.
template <class T, class F> T fold(int line, T v, F join) {
  return lanes(line, v, [&](auto at) { T all = at(0); for (int k = 1; k < width(); ++k) all = join(all, at(k)); return all; });
}
template <class F> int gather(int line, int v, F join) {
  slot[me] = v;
  sync(line);
  long long all = slot[0];
  for (int k = 1; k < crew->n; ++k) all = join(all, slot[k]);
  sync(line);
  return int(all);
}

// What stands behind the two sizes in <<<...>>> (shared memory, a stream) changes nothing here.
template <class F, class... More> void launch(F kernel, dim3 grid, dim3 block, More...) {
  arrive(false);
  busy = true;
  Open open;
  gridDim = grid;
  blockDim = block;
  int blocks = grid.x * grid.y * grid.z, size = block.x * block.y * block.z;
  if (size > 1024) refuse("a block has at most 1024 threads");
  parts.clear();
#ifdef GPU_ALONE
  size_t bytes = 0;
  for (auto& t : trays) part(const_cast<char*>(t.first), t.second.size), bytes += t.second.size;
  if (double(bytes) * blocks * size > 4e9) refuse("too many threads and bytes to look for races: make the example smaller");
  if (__start_gpu_shared) part(__start_gpu_shared, __stop_gpu_shared - __start_gpu_shared);
#endif
  for (int k = 0; k < blocks; ++k) {
#ifdef GPU_BACKWARDS
    int b = blocks - 1 - k;
#else
    int b = k;
#endif
    blockIdx = dim3(b % grid.x, b / grid.x % grid.y, b / grid.x / grid.y);
    run_block(size, kernel);
    if (!parts.empty() && parts.back().at == __start_gpu_shared) parts.back().now.assign(parts.back().at, parts.back().at + parts.back().size), parts.back().old = parts.back().now;
    take(&Part::old, by_blocks);
  }
  give(by_blocks);
  parts.clear();
}
}  // namespace on_cpu

#define HERE int line = __builtin_LINE()      // the line of the kernel that calls
inline void __syncthreads(HERE) { on_cpu::sync(line); }
inline int __syncthreads_count(int yes, HERE) { return on_cpu::gather(line, yes != 0, [](long long a, long long b) { return a + b; }); }
inline int __syncthreads_and(int yes, HERE) { return on_cpu::gather(line, yes != 0, [](long long a, long long b) { return a & b; }); }
inline int __syncthreads_or(int yes, HERE) { return on_cpu::gather(line, yes != 0, [](long long a, long long b) { return a | b; }); }
inline void __threadfence() {}
inline void __threadfence_block() {}
inline void __threadfence_system() {}

template <class T> T __shfl_sync(unsigned long long mask, T v, int lane, HERE) {
  on_cpu::whole(mask);
  return on_cpu::lanes(line, v, [&](auto at) { return at(lane & (warpSize - 1)); });
}
template <class T> T __shfl_down_sync(unsigned long long mask, T v, int by, HERE) {
  int to = on_cpu::me % warpSize + by;
  on_cpu::whole(mask);
  return on_cpu::lanes(line, v, [&](auto at) { return to < on_cpu::width() ? at(to) : v; });
}
template <class T> T __shfl_up_sync(unsigned long long mask, T v, int by, HERE) {
  int to = on_cpu::me % warpSize - by;
  on_cpu::whole(mask);
  return on_cpu::lanes(line, v, [&](auto at) { return to >= 0 ? at(to) : v; });
}
template <class T> T __shfl_xor_sync(unsigned long long mask, T v, int by, HERE) {
  int to = on_cpu::me % warpSize ^ by;
  on_cpu::whole(mask);
  return on_cpu::lanes(line, v, [&](auto at) { return to < on_cpu::width() ? at(to) : v; });
}
template <class T> T __shfl(T v, int lane, HERE) { return __shfl_sync(~0ull, v, lane, line); }
template <class T> T __shfl_down(T v, int by, HERE) { return __shfl_down_sync(~0ull, v, by, line); }
template <class T> T __shfl_up(T v, int by, HERE) { return __shfl_up_sync(~0ull, v, by, line); }
template <class T> T __shfl_xor(T v, int by, HERE) { return __shfl_xor_sync(~0ull, v, by, line); }
#if WARP_SIZE == 64
using lane_mask = unsigned long long;
#else
using lane_mask = unsigned;
#endif
template <class T, class F> lane_mask which_lanes(int line, T v, F yes) {
  return on_cpu::lanes(line, v, [&](auto at) {
    lane_mask all = 0;
    for (int k = 0; k < on_cpu::width(); ++k) all |= lane_mask(yes(at(k))) << k;
    return all;
  });
}
inline lane_mask __ballot(int yes, HERE) { return which_lanes(line, yes, [](int v) { return v != 0; }); }
inline lane_mask __activemask(HERE) { return __ballot(1, line); }
inline lane_mask __ballot_sync(unsigned long long mask, int yes, HERE) { on_cpu::whole(mask); return __ballot(yes, line); }
inline int __any(int yes, HERE) { return __ballot(yes, line) != 0; }
inline int __all(int yes, HERE) { return __ballot(!yes, line) == 0; }
inline int __any_sync(unsigned long long mask, int yes, HERE) { on_cpu::whole(mask); return __any(yes, line); }
inline int __all_sync(unsigned long long mask, int yes, HERE) { on_cpu::whole(mask); return __all(yes, line); }
template <class T> lane_mask __match_any_sync(unsigned long long mask, T v, HERE) { on_cpu::whole(mask); return which_lanes(line, v, [&](T x) { return x == v; }); }
template <class T> T __reduce_add_sync(unsigned long long mask, T v, HERE) { on_cpu::whole(mask); return on_cpu::fold(line, v, [](T a, T b) { return T(a + b); }); }
template <class T> T __reduce_min_sync(unsigned long long mask, T v, HERE) { on_cpu::whole(mask); return on_cpu::fold(line, v, [](T a, T b) { return b < a ? b : a; }); }
template <class T> T __reduce_max_sync(unsigned long long mask, T v, HERE) { on_cpu::whole(mask); return on_cpu::fold(line, v, [](T a, T b) { return a < b ? b : a; }); }
template <class T> T __reduce_and_sync(unsigned long long mask, T v, HERE) { on_cpu::whole(mask); return on_cpu::fold(line, v, [](T a, T b) { return T(a & b); }); }
template <class T> T __reduce_or_sync(unsigned long long mask, T v, HERE) { on_cpu::whole(mask); return on_cpu::fold(line, v, [](T a, T b) { return T(a | b); }); }
template <class T> T __reduce_xor_sync(unsigned long long mask, T v, HERE) { on_cpu::whole(mask); return on_cpu::fold(line, v, [](T a, T b) { return T(a ^ b); }); }
#undef HERE
inline lane_mask __lanemask_eq() { return lane_mask(1) << on_cpu::me % warpSize; }
inline lane_mask __lanemask_lt() { return __lanemask_eq() - 1; }
inline lane_mask __lanemask_le() { return __lanemask_eq() | __lanemask_lt(); }
inline lane_mask __lanemask_ge() { return ~__lanemask_lt(); }
inline lane_mask __lanemask_gt() { return ~__lanemask_le(); }
inline int __popc(unsigned v) { return __builtin_popcount(v); }
inline int __popcll(unsigned long long v) { return __builtin_popcountll(v); }
inline int __ffs(int v) { return __builtin_ffs(v); }
inline int __ffsll(long long v) { return __builtin_ffsll(v); }

using std::max;
using std::min;
template <class T> struct same_ { using type = T; };
template <class T> using same = typename same_<T>::type;      // atomicAdd(&f, 1) on a float: the 1 follows the pointer
template <class T> T atomicAdd(T* p, same<T> v) { return on_cpu::atomic(p, [&](T old) { return T(old + v); }); }
template <class T> T atomicSub(T* p, same<T> v) { return on_cpu::atomic(p, [&](T old) { return T(old - v); }); }
template <class T> T atomicMax(T* p, same<T> v) { return on_cpu::atomic(p, [&](T old) { return std::max(old, v); }); }
template <class T> T atomicMin(T* p, same<T> v) { return on_cpu::atomic(p, [&](T old) { return std::min(old, v); }); }
template <class T> T atomicExch(T* p, same<T> v) { return on_cpu::atomic(p, [&](T) { return v; }); }
template <class T> T atomicCAS(T* p, same<T> was, same<T> v) { return on_cpu::atomic(p, [&](T old) { return old == was ? v : old; }); }
template <class T> T atomicAnd(T* p, same<T> v) { return on_cpu::atomic(p, [&](T old) { return T(old & v); }); }
template <class T> T atomicOr(T* p, same<T> v) { return on_cpu::atomic(p, [&](T old) { return T(old | v); }); }
template <class T> T atomicXor(T* p, same<T> v) { return on_cpu::atomic(p, [&](T old) { return T(old ^ v); }); }
inline unsigned atomicInc(unsigned* p, unsigned most) { return on_cpu::atomic(p, [&](unsigned old) { return old >= most ? 0 : old + 1; }); }

#define PAIRS(t) struct t##2 { t x, y; }; struct t##3 { t x, y, z; }; struct t##4 { t x, y, z, w; }; \
  inline t##2 make_##t##2(t x, t y) { return {x, y}; } inline t##3 make_##t##3(t x, t y, t z) { return {x, y, z}; } \
  inline t##4 make_##t##4(t x, t y, t z, t w) { return {x, y, z, w}; }
PAIRS(int) PAIRS(float) PAIRS(double)
#undef PAIRS

enum API(Error_t) { API(Success) = 0, API(ErrorInvalidValue) = 1 };
enum API(MemcpyKind) { API(MemcpyHostToHost), API(MemcpyHostToDevice), API(MemcpyDeviceToHost), API(MemcpyDeviceToDevice), API(MemcpyDefault) };
using API(Stream_t) = int*;
using API(Event_t) = int*;
constexpr unsigned API(StreamNonBlocking) = 1, API(EventDefault) = 0;
inline API(Error_t) API(DeviceSynchronize)() { on_cpu::arrive(true); return API(Success); }
// Fresh memory of the card holds anything but the zeros that a beginner hopes for.
template <class T> API(Error_t) API(Malloc)(T** p, size_t n) {
  char* got = static_cast<char*>(std::malloc(n));
  std::memset(got, 0xCD, n);
  on_cpu::trays[got] = {n, false};
  { on_cpu::Open closed; }
  *p = reinterpret_cast<T*>(got);
  return API(Success);
}
template <class T> API(Error_t) API(MallocManaged)(T** p, size_t n, unsigned = 0) {
  API(Malloc)(p, n);
  on_cpu::trays[reinterpret_cast<char*>(*p)].both = true;
  { on_cpu::Open closed; }
  return API(Success);
}
// Memory of the CPU that stays in its place: for copies that run beside the program.
template <class T> API(Error_t) API(HostMalloc)(T** p, size_t n, unsigned = 0) {
  *p = static_cast<T*>(std::memset(std::malloc(n), 0xCD, n));
  return API(Success);
}
template <class T> API(Error_t) API(MallocHost)(T** p, size_t n, unsigned = 0) { return API(HostMalloc)(p, n); }
template <class T> API(Error_t) API(HostAlloc)(T** p, size_t n, unsigned) { return API(HostMalloc)(p, n); }
inline API(Error_t) API(HostFree)(void* p) { std::free(p); return API(Success); }
inline API(Error_t) API(FreeHost)(void* p) { std::free(p); return API(Success); }
inline API(Error_t) API(Free)(void* p) {
  if (!p) return API(Success);
  auto it = on_cpu::trays.find(static_cast<char*>(p));
  if (it == on_cpu::trays.end()) on_cpu::refuse("the pointer to free is not one that the card gave out");
  on_cpu::arrive(false);
  __asan_unpoison_memory_region(p, it->second.size);
  on_cpu::trays.erase(it);
  std::free(p);
  return API(Success);
}
inline bool API(CopyToCard)(void* to, const void* from, API(MemcpyKind) kind) {
  const on_cpu::Tray *a = on_cpu::tray_of(to), *b = on_cpu::tray_of(from);
  bool to_card = kind == API(MemcpyHostToDevice) || kind == API(MemcpyDeviceToDevice);
  bool from_card = kind == API(MemcpyDeviceToHost) || kind == API(MemcpyDeviceToDevice);
  if (kind != API(MemcpyDefault) && ((!(a && a->both) && to_card != !!a) || (!(b && b->both) && from_card != !!b)))
    on_cpu::refuse("the direction of the copy does not fit its two pointers");
  return a;
}
inline API(Error_t) API(Memcpy)(void* to, const void* from, size_t n, API(MemcpyKind) kind) {
  API(CopyToCard)(to, from, kind);
  on_cpu::arrive(true);
  on_cpu::Open open;
  std::memcpy(to, from, n);
  return API(Success);
}
inline API(Error_t) API(MemcpyAsync)(void* to, const void* from, size_t n, API(MemcpyKind) kind, API(Stream_t) = nullptr) {
  bool to_card = API(CopyToCard)(to, from, kind);
  on_cpu::arrive(false);
  on_cpu::Open open;
  on_cpu::late.push_back({to, from, n, to_card, {}});
  if (!to_card) on_cpu::late.back().held.assign(static_cast<const char*>(from), static_cast<const char*>(from) + n);
  return API(Success);
}
inline API(Error_t) API(Memset)(void* p, int v, size_t n) { on_cpu::arrive(false); on_cpu::Open open; std::memset(p, v, n); return API(Success); }
// A `__constant__` value is written by its name.
template <class T> API(Error_t) API(MemcpyToSymbol)(T& name, const void* from, size_t n, size_t at = 0, API(MemcpyKind) = API(MemcpyHostToDevice)) {
  std::memcpy(reinterpret_cast<char*>(&name) + at, from, n);
  return API(Success);
}
template <class T> API(Error_t) API(MemcpyFromSymbol)(void* to, const T& name, size_t n, size_t at = 0, API(MemcpyKind) = API(MemcpyDeviceToHost)) {
  std::memcpy(to, reinterpret_cast<const char*>(&name) + at, n);
  return API(Success);
}
inline API(Error_t) API(StreamCreate)(API(Stream_t)* s) { *s = new int(0); return API(Success); }
inline API(Error_t) API(StreamSynchronize)(API(Stream_t)) { return API(DeviceSynchronize)(); }
inline API(Error_t) API(StreamDestroy)(API(Stream_t) s) { delete s; return API(Success); }
inline API(Error_t) API(EventCreate)(API(Event_t)* e) { *e = new int(0); return API(Success); }
inline API(Error_t) API(EventRecord)(API(Event_t), API(Stream_t) = nullptr) { return API(Success); }
inline API(Error_t) API(EventSynchronize)(API(Event_t)) { return API(DeviceSynchronize)(); }
inline API(Error_t) API(EventDestroy)(API(Event_t) e) { delete e; return API(Success); }
inline API(Error_t) API(StreamWaitEvent)(API(Stream_t), API(Event_t), unsigned = 0) { return API(Success); }
inline API(Error_t) API(GetLastError)() { return API(Success); }
inline API(Error_t) API(PeekAtLastError)() { return API(Success); }
inline const char* API(GetErrorString)(API(Error_t) e) { return e == API(Success) ? "no error" : "invalid argument"; }
inline const char* API(GetErrorName)(API(Error_t) e) { return e == API(Success) ? "success" : "invalid value"; }
// The other way to start a kernel, in HIP: a macro there too.
#define HIP_KERNEL_NAME(...) __VA_ARGS__
#define HIP_SYMBOL(x) x
template <class F, class... T> void hipLaunchKernelGGL(F kernel, dim3 grid, dim3 block, unsigned, API(Stream_t), T... args) {
  on_cpu::look(args...);
  on_cpu::launch([&] { kernel(args...); }, grid, block);
}
