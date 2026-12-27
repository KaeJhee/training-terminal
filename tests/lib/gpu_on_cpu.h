// A block of threads on the CPU, for tests/book_gate.py: g++ runs the kernels of the CUDA and HIP books with it,
// because no machine here has a GPU (docs/v5/BOOK-CPP.md 9.2). The GPU compiler has accepted the same lines before.
//
// The threads of a block take turns: one runs until it reaches __syncthreads() or its end, then the next one.
// With GPU_BACKWARDS the last thread and the last block go first, so an output that depends on the order differs
// between the two runs, and the gate refuses it. GPU_TOGETHER is 1 for code with a barrier, a shuffle or a vote.
// API(x) puts `cuda` or `hip` in front of a name; WARP_SIZE is 32 or 64.
#pragma once
#include <algorithm>
#include <condition_variable>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <functional>
#include <mutex>
#include <thread>
#include <vector>

#define __global__
#define __device__
#define __host__
#define __forceinline__ inline
#define __shared__ static
#define __constant__ static

struct dim3 {
  unsigned x, y, z;
  dim3(unsigned x = 1, unsigned y = 1, unsigned z = 1) : x(x), y(y), z(z) {}
};
static dim3 blockIdx, blockDim, gridDim;
static thread_local dim3 threadIdx;
static constexpr int warpSize = WARP_SIZE;

namespace on_cpu {
struct Crew {
  std::mutex m;
  std::condition_variable cv;
  std::vector<bool> done;
  int n, turn;
  explicit Crew(int n) : done(n), n(n), turn(first()) {}
#ifdef GPU_BACKWARDS
  int first() const { return n - 1; }
  int after(int t) const { return (t + n - 1) % n; }
#else
  int first() const { return 0; }
  int after(int t) const { return (t + 1) % n; }
#endif
  void wait(std::unique_lock<std::mutex>& hold, int me) { cv.wait(hold, [&] { return turn == me; }); }
  void pass(int me) {
    int t = after(me);
    while (done[t] && t != me) t = after(t);
    turn = t;
    cv.notify_all();
  }
};
static Crew* crew;
static thread_local int me;
static long long slot[1024];

// Every thread that still runs comes here before one of them goes on.
inline void sync() {
  std::unique_lock<std::mutex> hold(crew->m);
  crew->pass(me);
  crew->wait(hold, me);
}

inline void seat(int t) {
  me = t;
  threadIdx = dim3(t % blockDim.x, t / blockDim.x % blockDim.y, t / blockDim.x / blockDim.y);
}

inline void run_block(int n, const std::function<void()>& kernel) {
  Crew now(n);
#if !GPU_TOGETHER      // no thread waits for another one: a loop does the same, and fast
  for (int k = 0, t = now.first(); k < n; ++k, t = now.after(t)) {
    seat(t);
    kernel();
  }
  return;
#endif
  crew = &now;
  std::vector<std::thread> threads;
  for (int t = 0; t < n; ++t) threads.emplace_back([&, t] {
    seat(t);
    std::unique_lock<std::mutex> hold(now.m);
    now.wait(hold, t);
    hold.unlock();
    kernel();
    hold.lock();
    now.done[t] = true;
    now.pass(t);
  });
  for (std::thread& t : threads) t.join();
}

// What each lane of the warp hands in, and what `read` makes of it.
template <class T, class F> auto lanes(T mine, F read) {
  static_assert(sizeof(T) <= sizeof(slot[0]), "a shuffle moves 4 or 8 bytes");
  std::memcpy(&slot[me], &mine, sizeof(T));
  sync();
  auto got = read([](int lane) {
    int at = me / warpSize * warpSize + lane;
    T v;
    std::memcpy(&v, &slot[at], sizeof(T));
    return v;
  });
  sync();
  return got;
}
inline int width() { return std::min(warpSize, crew->n - me / warpSize * warpSize); }

// What stands behind the two sizes in <<<...>>> (shared memory, a stream) changes nothing here.
template <class F, class... More> void launch(F kernel, dim3 grid, dim3 block, More...) {
  gridDim = grid;
  blockDim = block;
  int blocks = grid.x * grid.y * grid.z;
  for (int k = 0; k < blocks; ++k) {
#ifdef GPU_BACKWARDS
    int b = blocks - 1 - k;
#else
    int b = k;
#endif
    blockIdx = dim3(b % grid.x, b / grid.x % grid.y, b / grid.x / grid.y);
    run_block(block.x * block.y * block.z, kernel);
  }
}
}  // namespace on_cpu

inline void __syncthreads() { on_cpu::sync(); }
inline void __threadfence() {}

template <class T> T __shfl_sync(unsigned long long, T v, int lane) { return on_cpu::lanes(v, [&](auto at) { return at(lane & (warpSize - 1)); }); }
template <class T> T __shfl_down_sync(unsigned long long, T v, int by) {
  int to = on_cpu::me % warpSize + by;
  return on_cpu::lanes(v, [&](auto at) { return to < on_cpu::width() ? at(to) : v; });
}
template <class T> T __shfl_up_sync(unsigned long long, T v, int by) {
  int to = on_cpu::me % warpSize - by;
  return on_cpu::lanes(v, [&](auto at) { return to >= 0 ? at(to) : v; });
}
template <class T> T __shfl_xor_sync(unsigned long long, T v, int by) {
  int to = on_cpu::me % warpSize ^ by;
  return on_cpu::lanes(v, [&](auto at) { return to < on_cpu::width() ? at(to) : v; });
}
template <class T> T __shfl(T v, int lane) { return __shfl_sync(~0ull, v, lane); }
template <class T> T __shfl_down(T v, int by) { return __shfl_down_sync(~0ull, v, by); }
template <class T> T __shfl_up(T v, int by) { return __shfl_up_sync(~0ull, v, by); }
template <class T> T __shfl_xor(T v, int by) { return __shfl_xor_sync(~0ull, v, by); }
#if WARP_SIZE == 64
using lane_mask = unsigned long long;
#else
using lane_mask = unsigned;
#endif
inline lane_mask __ballot(int yes) {
  return on_cpu::lanes(yes, [](auto at) {
    lane_mask all = 0;
    for (int k = 0; k < on_cpu::width(); ++k) all |= lane_mask(at(k) != 0) << k;
    return all;
  });
}
inline lane_mask __ballot_sync(unsigned long long, int yes) { return __ballot(yes); }
inline int __any_sync(unsigned long long, int yes) { return __ballot(yes) != 0; }
inline int __all_sync(unsigned long long, int yes) { return on_cpu::lanes(yes, [](auto at) { int all = 1; for (int k = 0; k < on_cpu::width(); ++k) all &= at(k) != 0; return all; }); }
inline int __popc(unsigned v) { return __builtin_popcount(v); }
inline int __popcll(unsigned long long v) { return __builtin_popcountll(v); }
inline int __ffs(int v) { return __builtin_ffs(v); }
inline int __ffsll(long long v) { return __builtin_ffsll(v); }

using std::max;
using std::min;
template <class T> struct same_ { using type = T; };
template <class T> using same = typename same_<T>::type;      // atomicAdd(&f, 1) on a float: the 1 follows the pointer
template <class T> T atomicAdd(T* p, same<T> v) { T old = *p; *p = old + v; return old; }
template <class T> T atomicSub(T* p, same<T> v) { T old = *p; *p = old - v; return old; }
template <class T> T atomicMax(T* p, same<T> v) { T old = *p; *p = std::max(old, v); return old; }
template <class T> T atomicMin(T* p, same<T> v) { T old = *p; *p = std::min(old, v); return old; }
template <class T> T atomicExch(T* p, same<T> v) { T old = *p; *p = v; return old; }
template <class T> T atomicCAS(T* p, same<T> was, same<T> v) { T old = *p; if (old == was) *p = v; return old; }
inline unsigned atomicInc(unsigned* p, unsigned most) { unsigned old = *p; *p = old >= most ? 0 : old + 1; return old; }

enum API(Error_t) { API(Success) = 0, API(ErrorInvalidValue) = 1 };
enum API(MemcpyKind) { API(MemcpyHostToHost), API(MemcpyHostToDevice), API(MemcpyDeviceToHost), API(MemcpyDeviceToDevice), API(MemcpyDefault) };
using API(Stream_t) = int*;
using API(Event_t) = int*;
constexpr unsigned API(StreamNonBlocking) = 1, API(EventDefault) = 0;
// Fresh memory of the card holds anything but the zeros that a beginner hopes for.
template <class T> API(Error_t) API(Malloc)(T** p, size_t n) { *p = static_cast<T*>(std::malloc(n + 1)); std::memset(static_cast<void*>(*p), 0xCD, n); return API(Success); }
template <class T> API(Error_t) API(MallocManaged)(T** p, size_t n, unsigned = 0) { return API(Malloc)(p, n); }
inline API(Error_t) API(Free)(void* p) { std::free(p); return API(Success); }
inline API(Error_t) API(Memcpy)(void* to, const void* from, size_t n, API(MemcpyKind)) { std::memcpy(to, from, n); return API(Success); }
inline API(Error_t) API(MemcpyAsync)(void* to, const void* from, size_t n, API(MemcpyKind) k, API(Stream_t) = nullptr) { return API(Memcpy)(to, from, n, k); }
inline API(Error_t) API(Memset)(void* p, int v, size_t n) { std::memset(p, v, n); return API(Success); }
inline API(Error_t) API(DeviceSynchronize)() { return API(Success); }
inline API(Error_t) API(StreamCreate)(API(Stream_t)* s) { *s = new int(0); return API(Success); }
inline API(Error_t) API(StreamSynchronize)(API(Stream_t)) { return API(Success); }
inline API(Error_t) API(StreamDestroy)(API(Stream_t) s) { delete s; return API(Success); }
inline API(Error_t) API(EventCreate)(API(Event_t)* e) { *e = new int(0); return API(Success); }
inline API(Error_t) API(EventRecord)(API(Event_t), API(Stream_t) = nullptr) { return API(Success); }
inline API(Error_t) API(EventSynchronize)(API(Event_t)) { return API(Success); }
inline API(Error_t) API(EventDestroy)(API(Event_t) e) { delete e; return API(Success); }
inline API(Error_t) API(StreamWaitEvent)(API(Stream_t), API(Event_t), unsigned = 0) { return API(Success); }
inline API(Error_t) API(GetLastError)() { return API(Success); }
inline const char* API(GetErrorString)(API(Error_t) e) { return e == API(Success) ? "no error" : "invalid argument"; }
inline const char* API(GetErrorName)(API(Error_t) e) { return e == API(Success) ? "success" : "invalid value"; }
