## Many small helpers {#beg.kernels}

One cook cuts one hundred carrots. Or one hundred cooks cut one carrot each.

A [[kernel]] is a function that many helpers run at once. What is not new here stands in <<sec:cuda:beg.kernels|the same page in the CUDA book>>.

```hip item id=stamp
__global__ void stamp(int* tray) {
  int seat = threadIdx.x;
  tray[seat] = seat * 5;
}
```

```hip body id=start uses=stamp
int* tray = nullptr;
int size = 4 * sizeof(int);
HIP_CHECK(hipMalloc(&tray, size));
stamp<<<1, 4>>>(tray);
int here[4];
HIP_CHECK(
  hipMemcpy(here, tray, size,
    hipMemcpyDeviceToHost));
for (int v : here) {
  std::cout << v << ' ';
}
HIP_CHECK(hipFree(tray));
```

```output
0 5 10 15
```

```widget scene id=seats follows=start
title: Four helpers, four seats
step: One block has four threads. Each has its own number.
  line: 4
  grid threads 1x4 on=0-3
  row tray _ _ _ _
step: Each one writes in its own place, all at once.
  line: 4
  grid threads 1x4 on=0-3
  row tray 0!new 5!new 10!new 15!new
```

```widget anatomy id=launch-line uses=stamp
given: int* tray = nullptr;
code: stamp<<<1, 4>>>(tray);
piece: stamp | the name | The function that the helpers run.
piece: <<<1, 4>>> | the numbers | One block of four threads.
piece: (tray); | the brackets | What every thread gets.
```

```widget cell id=own-number
title: Which helper am I?
task: Make an int named chair that holds the number of the thread in its block.
ctx: fn __global__ void k(int* tray)
start: int
key: int chair = threadIdx.x;
reject: int chair = 0; => structure mismatch
coach: ^\s*chair\s*= => Start the line with its type.
miss: Type, name, equals sign, value and semicolon.
says: Every thread gets another number.
```

You can now start one function many times.

```checkpoint
predict: How many threads run?
  given:
    __global__ void tick(int* n) {
      atomicAdd(n, 1);
    }
  code:
    int* n = nullptr;
    HIP_CHECK(
      hipMallocManaged(&n, 4));
    *n = 0;
    tick<<<2, 3>>>(n);
    HIP_CHECK(hipDeviceSynchronize());
    std::cout << *n;
    HIP_CHECK(hipFree(n));
  answer: 6
  why: Two blocks of three threads are six threads.
fill: Fill the gap so that the kernel starts.
  given: __global__ void bell() {}
  code: bell[[1]]();
  blank: <<<1, 1>>> | the numbers of blocks and threads
  why: The three signs on each side say how many.
```

## Blocks and seats {#beg.blocks}

A school has rooms, and each room has a chair number 1. So the chair alone does not say who you are.

A block is a group of threads. Inside each block the numbers start again. The card moves 64 of them in step, and such a group is a [[wavefront]].

```widget scene id=rooms
title: The same seat in each block
step: Two blocks of eight threads. The numbers start again in the second block.
  grid threads 2x8 groups=8 as=block ids=local on=3,11
step: Four threads next to each other can also be drawn as a group of their own.
  grid threads 2x8 groups=4 as=wavefront on=0-7 seen=0-3
```

```hip item id=both
__global__ void rooms(int* tray) {
  int room = blockIdx.x;
  int seat = threadIdx.x;
  tray[room * 4 + seat] = room;
}
```

```hip item id=wrong-back error="must have"
__global__ int rooms() {
  return 1;
}
```

```hip danger id=no-check
int* tray = nullptr;
HIP_CHECK(hipMalloc(&tray, 4));
```

```widget cell id=change-both
title: Change both numbers
code:
  int groups = {{b:int 1..9=2}};
  int seats = {{s:int 1..64=8}};
  std::cout << groups * seats;
output: {{b * s}}
```

```widget predict id=last
title: The number of rooms
prompt: What does thread 0 of the last block write?
given:
  __global__ void last(int* tray) {
    if (threadIdx.x == 0) {
      tray[blockIdx.x] = blockIdx.x;
    }
  }
code:
  int* tray = nullptr;
  int bytes = 3 * sizeof(int);
  HIP_CHECK(
    hipMalloc(&tray, bytes));
  last<<<3, 8>>>(tray);
  int n[3];
  HIP_CHECK(
    hipMemcpy(n, tray, bytes,
      hipMemcpyDeviceToHost));
  std::cout << n[2];
  HIP_CHECK(hipFree(tray));
option: 3
  why: There are three blocks, but counting starts at 0.
option: 2 (x)
  why: Yes. The blocks are 0, 1 and 2.
```

```widget spot id=wrong-mark
prompt: Which line has the mistake?
code:
  __global__ void ring() {}
  _global_ void bell() {}
answer: 2
why: The mark has two lines on each side.
fixed: __global__ void bell() {}
```

You can now tell a block from a seat.

```checkpoint
choose: Two threads both have seat 0. How?
  (x) They are in two blocks | Yes. The numbers start again in each block.
  ( ) One of them is a mistake | Every block has a seat 0.
spot: Which line has the mistake?
  given: __global__ void bell() {}
  code:
    int groups = 2;
    bell<<<groups, 4>>();
  answer: 2
  fixed: bell<<<groups, 4>>>();
  why: Three signs open it, so three signs close it.
```
