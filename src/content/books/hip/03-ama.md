## Sixty-four switches {#ama.bits}

Bernard wants to know which fans on a bench have brought a drum. Tim could write a list of names. He takes a board with switches instead, one for each place. On for a drum, off for none.

A computer can keep such a board in one whole number. Inside, that number is a row of [[bit|bits]], and each bit is 0 or 1. The first bit is worth 1, the next one 2, then 4, then 8. Each is worth twice the one before. The number is the sum of all bits that are on.

```hip body id=two-drums
unsigned long long mask =
    1ull + 4ull;
std::cout << mask;
```

```output
5
```

1 is the bit of lane 0, and 4 is the bit of lane 2. So this 5 says: lanes 0 and 2, and nobody else. No other set of switches adds up to 5.

A number that is read in this way is a [[lane-mask|lane mask]]. Bit n belongs to lane n.

```widget scene id=switches
title: Two drums on one bench
step: Eight lanes here, 64 on our GPU. All switches are off.
  grid lanes 1x8 groups=8 as=wavefront
  tile mask 0
step: Lane 0 has a drum. Its bit is worth 1.
  grid lanes 1x8 groups=8 as=wavefront on=0
  tile mask 1 new
step: Lane 2 has one too. Its bit is worth 4.
  grid lanes 1x8 groups=8 as=wavefront on=0,2
  tile mask 5 new
  expr 1 + {4}
step: At the far end of a real wave is lane 63. Its bit alone is worth a number with 19 digits.
  tile "lane 63" "bit 63" new
```

Now you are at the switches:

```widget cell id=flip-them
title: 1 is on, 0 is off
code:
  int lane_0 = {{lane_0:int 0..1=1}};
  int lane_1 = {{lane_1:int 0..1=0}};
  int lane_2 = {{lane_2:int 0..1=1}};
  std::cout << lane_0 * 1
             + lane_1 * 2
             + lane_2 * 4;
output: {{lane_0 + 2 * lane_1 + 4 * lane_2}}
```

### Wide enough

A wave can have 64 lanes, so a mask needs 64 bits. The type for that is [[mask-width|unsigned long long]]. `unsigned` means never below zero, and `ull` behind a number gives it this type. HIP uses it for every lane mask. Where waves have 32 lanes, the upper half stays unused.

An `unsigned int` has only 32 bits here. Put a mask in one, and half of the bench is gone. The compiler lets it pass, unless you ask for one more warning, `-Wshorten-64-to-32`.

```widget spot id=half-a-bench
title: Half a bench goes missing
prompt: You have asked for that warning. Which line gets it?
code:
  unsigned long long mask = 5;
  unsigned int kept = mask;
  std::cout << kept;
answer: 2
why: Only 32 bits fit. Lanes 32 to 63 are lost.
because: warning
fixed: unsigned long long kept = mask;
```

You can now read a lane mask, and give it a box that is wide enough.

```checkpoint
predict: The mask with only lanes 0 and 1 on. What does this print?
  code:
    std::cout << 1ull + 2ull;
  answer: 3
  why: Lane 0 brings 1, and lane 1 brings 2.
  miss: Add what the two bits are worth.
choose: A GPU has waves of 32. How many bits has a lane mask in HIP there?
  ( ) 32 | One would think so. But HIP has one type for all GPUs.
  (x) 64 | Yes. The upper half stays unused.
  ( ) 8 | That was our picture.
choose: Which lane does the bit worth 8 belong to?
  ( ) Lane 8 | The bits are worth 1, 2, 4, 8. Count them from 0.
  ( ) Lane 4 | Count from 0: 1, 2, 4, 8.
  (x) Lane 3 | Yes. 1, 2, 4 and 8 are lanes 0, 1, 2 and 3.
```

## Hands up {#ama.votes}

"Who has cold hands?" asks Bernard. Along the bench, hands go up. Mrs Okonkwo does not walk from fan to fan. She looks once, and counts the hands.

A wave can do that with one call, [[ballot|__ballot]]:

```hip item id=cold-hands
__global__ void warm_up(
    const int* cold, int* cups) {
  int place = threadIdx.x;
  unsigned long long mask =
      __ballot(cold[place] > 0);
  cups[place] = __popcll(mask);
}
```

Each lane hands in its own yes or no. Every lane gets the same answer back: a mask, in which bit n is 1 if lane n said yes. A ballot asks one wave. The next wave holds its own.

Then [[population-count|__popcll]] counts the bits that are on. `pop` is for population, and `ll` is for long long, so it looks at 64 bits. There is a `__popc` without `ll`. It looks at 32.

```widget scene id=hands
title: Who has cold hands?
step: The question goes to eight lanes. A full wave here has 64.
  grid lanes 1x8 groups=8 as=wavefront
step: Lanes 1, 4 and 6 say yes.
  grid lanes 1x8 groups=8 as=wavefront on=1,4,6
step: Every lane gets the same mask: 2 and 16 and 64.
  grid lanes 1x8 groups=8 as=wavefront on=1,4,6
  tile mask 82 new
step: __popcll counts the bits. Three cups of tea.
  tile mask 82
  tile cups 3 new
```

```widget spot id=short-count
prompt: One line loses the upper half of a bench. Which one?
code:
  int late = threadIdx.x % 5;
  unsigned long long mask =
    __ballot(late > 2);
  int count = __popc(mask);
answer: 4
why: __popc counts 32 bits, and this mask has 64. The compiler tells you only if you ask for the warning from the last section.
because: warning
fixed: int count = __popcll(mask);
```

### When only some may answer

What if a question stands inside an `if`?

```hip item id=odd-places
__global__ void odd_places(
    int* cups) {
  int place = threadIdx.x;
  if (place % 2 == 1) {
    unsigned long long mask =
        __ballot(true);
    cups[place] = __popcll(mask);
  }
}
```

The lanes of a wave do the same line together. Here some want to go in and some do not. That is called [[wave-divergence|divergence]]. The wave goes through the lines all the same, and the lanes that said no sit them out. They do nothing, and it saves no time. Only if no lane goes in can the wave skip the lines.

Lanes that take part are [[active-lanes|active lanes]]. A ballot asks only them. A lane that sits out counts as no, whatever it would have said. So in a wave of eight, each odd lane counts four hands here, and not eight. `__activemask()` gives you the mask of the active lanes.

```widget scene id=sit-out
title: Only odd places
step: All eight lanes come to the if.
  grid lanes 1x8 groups=8 as=wavefront on=0-7
step: Four go in. The others sit it out, and count as no.
  grid lanes 1x8 groups=8 as=wavefront on=1,3,5,7
  tile mask 170 new
step: Behind the if, all of them go on together.
  grid lanes 1x8 groups=8 as=wavefront on=0-7
```

You can now let a wave vote, and say who is asked. Two questions want that: <<qid:hip_ama_02>> and <<qid:hip_ama_03>>.

```checkpoint
choose: Whom does `__ballot` ask?
  ( ) All threads of the block | One wave at a time. The next one holds its own.
  (x) The active lanes of one wave | Yes. Nobody else.
  ( ) All lanes, also those that sit out | Those cannot say yes.
choose: Only lanes 1 and 3 go into an `if`. In there, all say yes to a ballot. Which mask do they get?
  (x) 10 | Yes. 2 for lane 1 and 8 for lane 3.
  ( ) 2 | That is the number of hands. The mask says whose they are.
  ( ) 255 | That would be eight hands.
fill: Count the hands in a HIP mask.
  code:
    int yes =
        [[1]](__ballot(true));
  blank: __popcll | the call
  wrong: __popc => That one looks at 32 bits. This mask has 64.
  wrong: popcll => It starts with two underscores.
  why: ll for long long: it looks at all 64 bits.
```

## The running order {#ama.streams}

For the big day there is a running order: clear the grass, start the drums, bring the results to the office. Bernard hands the list in and goes for tea. He does not stand beside the drummers until they are done.

That is a stream. You know the default one. Now you make your own:

```hip item id=drum-roll
__global__ void drum_roll(
    int* d_loud) {
  d_loud[threadIdx.x] += 5;
}
```

```hip body id=in-line uses=drum-roll
size_t bytes = 64 * sizeof(int);
int* d_loud = nullptr;
HIP_CHECK(
    hipMalloc(&d_loud, bytes));
hipStream_t drums;
HIP_CHECK(
    hipStreamCreate(&drums));
HIP_CHECK(hipMemsetAsync(
    d_loud, 0, bytes, drums));
hipLaunchKernelGGL(drum_roll,
    dim3(1), dim3(64), 0, drums,
    d_loud);
HIP_CHECK(hipGetLastError());
HIP_CHECK(
    hipStreamSynchronize(drums));
```

A name that ends in [[async-call|Async]] means: put it in the queue, and come back at once. The stream stands last in such a call. In the launch, it stands in the fifth place. What waits in one stream runs in order. So the kernel finds the zeros. Work in two streams may run at the same time, so one can copy while the other counts.

[[stream-sync|hipStreamSynchronize]] holds the host until this one stream is empty. Other streams do not matter to it.

The clean-up at the end, with `hipFree` and `hipStreamDestroy`, is left out.

```widget scene id=running-order
title: Three jobs, one queue
step: The host queues the two jobs from above, and a copy behind them. It does not wait.
  lane host "queues three jobs"
  lane drums "clear, drum_roll, copy" new
step: The stream takes the first one. The host is elsewhere.
  lane host "fetches tea"
  lane drums "clears the row" new
step: The kernel starts when the row is clear.
  lane host "still at the tea hut"
  lane drums "runs drum_roll" new
step: Now the host needs the numbers, so it waits for the last job.
  lane host "hipStreamSynchronize" wait
  lane drums "copies" new
```

### Zeros only, please

[[device-memset|hipMemset]] writes the same byte into every byte of a row. With 0, you get zeros. With 1, each int gets four bytes that are 1, and that makes 16843009. So use it for 0. `hipMemsetAsync` does the same in a stream.

There is `hipMemcpyAsync` too, with the stream at the end. To bring a row back to the host, it pays only if that row is pinned. With ordinary memory, a copy to the host is done when the call returns, so you do wait. In the task below, `h_loud` is pinned.

```widget cell id=copy-in-line
given:
  int* h_loud; int* d_loud;
  size_t bytes; hipStream_t drums;
task: Put a copy in the stream drums: from d_loud on the GPU to h_loud on the host. Check the call.
ctx: fn void _q(int* h_loud, int* d_loud, size_t bytes, hipStream_t drums)
start: HIP_CHECK(hipMemcpyAsync(
needs: HIP_CHECK
key:
  HIP_CHECK(hipMemcpyAsync(
      h_loud, d_loud, bytes,
      hipMemcpyDeviceToHost,
      drums));
accept: HIP_CHECK(hipMemcpyAsync(&h_loud[0], &d_loud[0], bytes, hipMemcpyDeviceToHost, drums));
accept: HIP_CHECK(hipMemcpyAsync(&h_loud[0], d_loud, bytes, hipMemcpyDeviceToHost, drums));
accept: HIP_CHECK(hipMemcpyAsync(h_loud, &d_loud[0], bytes, hipMemcpyDeviceToHost, drums));
accept: HIP_CHECK(hipMemcpyAsync(h_loud, d_loud, bytes, hipMemcpyDefault, drums));
accept: hipError_t news = hipMemcpyAsync(h_loud, d_loud, bytes, hipMemcpyDeviceToHost, drums); HIP_CHECK(news);
accept: HIP_CHECK(hipMemcpyAsync(&h_loud[0], &d_loud[0], bytes, hipMemcpyDefault, drums));
accept: HIP_CHECK(hipMemcpyAsync(&h_loud[0], d_loud, bytes, hipMemcpyDefault, drums));
accept: HIP_CHECK(hipMemcpyAsync(h_loud, &d_loud[0], bytes, hipMemcpyDefault, drums));
accept: hipError_t news = hipMemcpyAsync(h_loud, d_loud, bytes, hipMemcpyDefault, drums); HIP_CHECK(news);
accept: auto news = hipMemcpyAsync(h_loud, d_loud, bytes, hipMemcpyDeviceToHost, drums); HIP_CHECK(news);
accept: hipError_t news; news = hipMemcpyAsync(h_loud, d_loud, bytes, hipMemcpyDeviceToHost, drums); HIP_CHECK(news);
free: news
reject: HIP_CHECK(hipMemcpyAsync(d_loud, h_loud, bytes, hipMemcpyDeviceToHost, drums)); => host pointer first
reject: HIP_CHECK(hipMemcpyAsync(h_loud, d_loud, bytes, hipMemcpyHostToDevice, drums)); => structure mismatch
reject: HIP_CHECK(hipMemcpyAsync(h_loud, d_loud, bytes, hipMemcpyDeviceToHost)); => has 4 arguments
reject: HIP_CHECK(hipMemcpy(h_loud, d_loud, bytes, hipMemcpyDeviceToHost)); => structure mismatch
reject: hipMemcpyAsync(h_loud, d_loud, bytes, hipMemcpyDeviceToHost, drums); => missing `HIP_CHECK`
reject: HIP_CHECK(hipMemcpyAsync(h_loud, d_loud, bytes, hipMemcpyDeviceToHost, drums)) => missing `;`
coach: cuda => This is HIP: hip, not cuda.
coach: hipMemcpy\s*\( => That one waits. Which one does not?
coach: Async\s*\(\s*&?d_loud => Where to comes first.
coach: HostToDevice => That is the way there. We want the way back.
coach: ^(?![\s\S]*drums) => Which stream? It stands last.
coach: ^(?![\s\S]*HIP_CHECK) => HIP_CHECK( ) goes around it.
coach: [^;]\s*$ => One mark is missing at the very end.
miss: Where to, where from, bytes, direction, stream. Then ) twice.
```

The host must not look too early:

```widget spot id=too-early
prompt: Which line reads numbers that may not be there yet?
given:
  int* h_loud = nullptr;
  int* d_loud = nullptr;
  hipStream_t drums = nullptr;
code:
  HIP_CHECK(hipMemcpyAsync(
    h_loud, d_loud, 64,
    hipMemcpyDeviceToHost,
    drums));
  int one = h_loud[0];
  HIP_CHECK(
    hipStreamSynchronize(drums));
answer: 5
why: The copy is only in the queue. Wait first, then read.
because: danger
fixed: HIP_CHECK(hipStreamSynchronize(drums)); int one = h_loud[0];
```

You can now queue work and wait for it. <<qid:hip_ama_07>> asks for one job in a stream.

```checkpoint
choose: A call that ends in `Async` has returned. What is certain?
  ( ) The work is done | It may not even have begun.
  (x) The work is in the queue | Yes. When it runs is another matter.
  ( ) The stream is empty | Your job has only joined it.
fill: Wait for this one stream.
  given: hipStream_t songs = nullptr;
  code:
    HIP_CHECK([[1]](songs));
  blank: hipStreamSynchronize | the call
  wrong: hipDeviceSynchronize => That waits for the whole GPU.
  why: It holds the host until this stream is empty.
choose: What does an int hold after `hipMemset` with the value 1?
  ( ) 1 | It fills bytes, and an int has four of them.
  ( ) 4 | Four bytes, yes. But each is worth more than the last.
  (x) A large number | Yes. Each of its four bytes is 1.
```

## One pointer for both sides {#ama.managed}

So far, each row had a twin: `h_loud` in the office, `d_loud` in the ground. Tim has mixed them up twice this week. It was only Tuesday.

There is memory that both sides may use, through one pointer. It is called [[managed-memory|managed memory]], and you have met it. The first program that printed something, in chapter 1, used it.

```hip item id=louder
__global__ void louder(
    int* roar) {
  roar[threadIdx.x] += 10;
}
```

```hip body id=one-pointer uses=louder
int* roar = nullptr;
HIP_CHECK(hipMallocManaged(
    &roar, 4 * sizeof(int)));
for (int k = 0; k < 4; ++k) {
  roar[k] = k;
}
louder<<<1, 4>>>(roar);
HIP_CHECK(hipDeviceSynchronize());
std::cout << roar[3];
HIP_CHECK(hipFree(roar));
```

```output
13
```

There is no copy in it. But the two sides must take turns: the host waits for the kernel before it touches the row.

### Where does the row live?

Memory is cut into pieces called [[page-migration|pages]]. On some computers, a page moves by itself to the side that uses it. On an MI300X that takes a driver that can do it, and the setting `HSA_XNACK=1`. Without that, the kernel often reads over the road between the two sides, and that is slow.

So say when to move. That takes such a driver too, but not the setting. It is called a [[page-prefetch|prefetch]]:

```hip item id=send-home
void send_home(int* roar,
    size_t bytes,
    hipStream_t drums) {
  HIP_CHECK(hipMemPrefetchAsync(
      roar, bytes,
      hipCpuDeviceId, drums));
}
```

It takes the pointer, the bytes, where to, and the stream. `hipCpuDeviceId` is the host. Write the number of a GPU there, and the row goes to that one.

```widget scene id=moving-pages
title: Move it before you need it
step: The host fills the row. It lies on the host's side.
  row "on the host" 0 1 2 3
  row "on the GPU" _ _ _ _
step: The prefetch sends it over, before anybody needs it.
  row "on the host" _ _ _ _
  row "on the GPU" 0!new 1!new 2!new 3!new
step: The kernel finds it there. No wait, no long road.
  row "on the host" _ _ _ _
  row "on the GPU" 10!write 11!write 12!write 13!write
```

```widget spot id=both-at-once
prompt: Two sides use the row at the same time. Which line does that?
given:
  __global__ void louder(
      int* roar) {}
  int* roar = nullptr;
code:
  louder<<<1, 4>>>(roar);
  roar[0] = 7;
  HIP_CHECK(
    hipDeviceSynchronize());
answer: 2
why: The kernel may still be running. Wait first.
because: danger
fixed: HIP_CHECK(hipDeviceSynchronize()); roar[0] = 7;
```

You can now share one row between both sides, and move it in time. That is <<qid:hip_ama_04>>.

```checkpoint
choose: What is `hipMemPrefetchAsync` for?
  ( ) It asks for new memory | The memory is there already.
  (x) It moves the data ahead of time | Yes. Then the kernel need not wait for it.
  ( ) It makes a second copy to work on | There is still one row, and one pointer.
choose: Who may use a managed pointer?
  ( ) Only the GPU | That is how we use the pointer from hipMalloc.
  (x) Both sides, one after the other | Yes. Taking turns is your job.
  ( ) Both sides, at any time | Then a kernel and the host could be in the same row.
fill: Managed room, with one pointer for both sides.
  given: int* songs = nullptr;
  code:
    HIP_CHECK(
        [[1]](&songs, 64));
  blank: hipMallocManaged | the call
  wrong: hipMalloc => That room is meant for the GPU.
  wrong: hipHostMalloc => Both sides can use that too. Here, ask for managed memory.
  wrong: hipManagedMalloc => The same words, in another order.
  why: One pointer, and both sides may follow it.
```

## A notice on every wall {#ama.symbols}

"On the whistle, shout twice." It hangs on every wall of the ground. All the fans can read it, and nobody in the ground writes on it. Changing the notice is a job for the office.

A kernel can have such a notice too. It stands at the top of the file, outside every function:

```hip item id=on-the-wall
__constant__ int shout;
__global__ void join_in(
    int* d_loud) {
  d_loud[threadIdx.x] = shout;
}
```

Here `__constant__` puts `shout` in a memory of the GPU that [[constant-memory|kernels only read]]. It stays there from one launch to the next. How does the office get a number in there? Writing `shout = 2;` on the host will not reach it. You send bytes:

```hip body id=hang-it-up uses=on-the-wall
int h_shout = 2;
size_t room = sizeof(h_shout);
HIP_CHECK(hipMemcpyToSymbol(
    HIP_SYMBOL(shout),
    &h_shout, room));
```

Where to, where from, how many bytes. The target is given by its name, without `&`. A name that is used to find a thing on the GPU is a [[symbol-name|symbol]]. `HIP_SYMBOL` is a macro, and on AMD it turns into the bare name. HIP code can also be built for NVIDIA GPUs, and it is there for that. So write it.

`&h_shout` is [[address-of|the address]] of the box on the host. The call wants to know where the number lies, so that it can fetch it.

```widget scene id=notice-board
title: The notice does not change by itself
step: The notice says 2, and so does the paper in the office.
  box h_shout int 2
  box shout "on the GPU" 2
step: The office changes its paper. The walls still say 2.
  box h_shout int 5 write
  box shout "on the GPU" 2
step: The call finds shout by its name, and sends the bytes.
  box h_shout int 5 read
  box shout "on the GPU" 5 write
step: Every thread that starts now reads 5.
  box h_shout int 5
  box shout "on the GPU" 5 read
```

And if a kernel writes on the notice? The compiler does not say a word:

```widget spot id=pen-in-hand
prompt: Which line must not be there?
code:
  __constant__ int shout;
  __global__ void too_keen(
      int* d_loud) {
    int mine = shout + 1;
    shout = mine;
  }
answer: 5
why: That memory is only for reading. The compiler lets the line pass.
because: danger
fixed: d_loud[0] = mine;
```

You can also hang up a whole row. The name of a row already says where it starts, so it needs no `&`:

```widget cell id=four-notices
given:
  __constant__ int shouts[4];
  int h_shouts[4] = {1, 2, 2, 3};
task: Send the whole row h_shouts to shouts, and check the call. Let sizeof work out the bytes.
ctx: fn void _q()
start: HIP_CHECK(hipMemcpyToSymbol(
needs: HIP_CHECK
key:
  HIP_CHECK(hipMemcpyToSymbol(
      HIP_SYMBOL(shouts),
      h_shouts,
      sizeof(h_shouts)));
accept: HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(shouts), h_shouts, 4 * sizeof(int)));
accept: HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(shouts), &h_shouts, sizeof(h_shouts)));
accept: HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(shouts), &h_shouts[0], sizeof(h_shouts)));
accept: HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(shouts), h_shouts, sizeof(shouts)));
accept: hipError_t news = hipMemcpyToSymbol(HIP_SYMBOL(shouts), h_shouts, sizeof(h_shouts)); HIP_CHECK(news);
accept: auto news = hipMemcpyToSymbol(HIP_SYMBOL(shouts), h_shouts, sizeof(h_shouts)); HIP_CHECK(news);
accept: hipError_t news; news = hipMemcpyToSymbol(HIP_SYMBOL(shouts), h_shouts, sizeof(h_shouts)); HIP_CHECK(news);
free: news
reject: HIP_CHECK(hipMemcpyToSymbol(h_shouts, HIP_SYMBOL(shouts), sizeof(h_shouts))); => structure mismatch
reject: HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(shouts), h_shouts, 4)); => structure mismatch
reject: HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(shouts), h_shouts, sizeof(int))); => structure mismatch
reject: HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(shouts), h_shouts)); => structure mismatch
reject: hipMemcpyToSymbol(HIP_SYMBOL(shouts), h_shouts, sizeof(h_shouts)); => missing `HIP_CHECK`
reject: HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(shouts), h_shouts, sizeof(h_shouts))) => missing `;`
coach: cuda => This is HIP: hip, not cuda.
coach: Symbol\s*\(\s*&?h_shouts => Where to comes first.
coach: ^(?![\s\S]*HIP_SYMBOL) => The target stands in HIP_SYMBOL( ).
coach: ^(?![\s\S]*HIP_CHECK) => HIP_CHECK( ) goes around it.
coach: sizeof\s*\(\s*int\s*\)\s*\) => That is room for one int. There are four.
coach: ^(?![\s\S]*sizeof) => How many bytes? Ask sizeof.
coach: [^;]\s*$ => One mark is missing at the very end.
miss: HIP_SYMBOL( ), where from, bytes. Then ) twice.
```

You can now change a value that every thread reads. Try <<qid:hip_ama_08>>.

```checkpoint
choose: On an AMD GPU, what does `HIP_SYMBOL(shout)` turn into?
  ( ) &shout | Nothing is added.
  (x) shout | Yes. The bare name.
  ( ) "shout" | No quotes. It stays a name.
choose: The host changes `h_shout`. When do the threads see the new number?
  ( ) At once | They cannot see that paper.
  ( ) At the next launch | Only if somebody sent it.
  (x) After it was copied to the symbol | Yes. Then the next kernel reads it.
fill: Every thread reads it, no thread writes it.
  code:
    [[1]] float loudest;
    __global__ void sing(float* d) {
      d[threadIdx.x] = loudest;
    }
  blank: __constant__ | the word in front
  wrong: const => Your promise to the compiler. We need the word for memory of the GPU.
  wrong: constant => Two underscores on each side.
  why: It puts the value in memory that kernels only read.
```

## The whiteboard of the block {#ama.lds}

Every stand has a whiteboard. Whoever sits there can write on it and read it. The next stand has its own. When a stand goes home, its board is gone too.

Threads of one block can share a few numbers in this way. The memory for it is small and very near. AMD calls it [[lds|LDS]], for local data share. In code the word is `__shared__`. CUDA people call it shared memory. Here each thread writes one number, and then thread 0 adds the first and the last:

```hip item id=both-ends
__global__ void both_ends(
    int* sums) {
  __shared__ int board[4];
  int place = threadIdx.x;
  board[place] =
      10 * blockIdx.x + place;
  __syncthreads();
  if (place == 0) {
    sums[blockIdx.x] =
        board[0] + board[3];
  }
}
```

```hip body id=two-boards uses=both-ends
int* sums = nullptr;
HIP_CHECK(hipMallocManaged(
    &sums, 2 * sizeof(int)));
both_ends<<<2, 4>>>(sums);
HIP_CHECK(hipDeviceSynchronize());
std::cout << sums[0] << ' '
          << sums[1];
HIP_CHECK(hipFree(sums));
```

```output
3 23
```

An ordinary box in a kernel belongs to one thread. A `__shared__` row belongs to the block. Two blocks ran here, so there were two boards, one for each. Nobody promises what is on a new one. Write before you read.

### Wait for the slow one

Nobody promises either that thread 3 has written before thread 0 reads. That is why `__syncthreads()` stands between the two. It is a [[barrier]]. A thread that gets there waits until all threads of its block are there.

```widget scene id=whiteboard
title: Block 0, and thread 3 is late
step: A new board. Nobody promises what is on it.
  row board ? ? ? ?
step: Threads 0, 1 and 2 have written. Thread 3 is still at it.
  row board 0!new 1!new 2!new ?
step: If thread 0 added now, it would read anything at all.
  row board 0!read 1 2 ?!read
step: So all of them wait at the barrier, until the last one has written.
  row board 0 1 2 3!new
step: Now it is safe.
  row board 0!read 1 2 3!read
  expr 0 + 3 is {3}
```

All threads of the block have to reach the barrier. Do not put it in an `if` that only some go into. Those would wait for the rest, perhaps for ever.

```widget spot id=no-barrier
title: Tim is in a hurry
prompt: A barrier is missing. In front of which line does it belong?
given: int* out = nullptr;
code:
  __shared__ int board[64];
  int place = threadIdx.x;
  board[place] = place;
  if (place == 0) {
    out[0] = board[63];
  }
answer: 4
why: All 64 threads have to come. Then thread 0 may read.
why 5: In there, only thread 0 would come. It would wait for the others for ever.
because: danger
fixed: __syncthreads(); if (place == 0) {
```

```widget cell id=room-for-drums
task: In a kernel, make room for 16 ints that the whole block shares. Name the row drums.
ctx: fn __global__ void _q()
key: __shared__ int drums[16];
accept: __shared__ int drums[4 * 4];
accept: static __shared__ int drums[16];
reject: int drums[16]; => structure mismatch
reject: __shared__ int drums; => structure mismatch
reject: __shared__ int drums(16); => structure mismatch
reject: __shared__ float drums[16]; => structure mismatch
reject: __shared__ int drums[16] => missing `;`
coach: (^|[^_])_?shared|shared_?(?!_) => Count the underscores: two on each side.
coach: ^(?![\s\S]*__shared__) => Without its word in front, each thread gets a row of its own.
coach: drums\s*\( => Square brackets for how many.
coach: sizeof => How many ints, not how many bytes.
coach: [^;]\s*$ => One mark is missing at the very end.
miss: The word, the type, the name, how many.
```

### A board made to order

Sometimes you know the size only at the launch. Then the kernel leaves the brackets empty, with `extern` in front, and the launch says how many bytes:

```hip item id=long-board
__global__ void long_board() {
  extern __shared__ int board[];
  board[threadIdx.x] = 1;
}
```

```hip body id=made-to-order uses=long-board
hipLaunchKernelGGL(long_board,
    dim3(8), dim3(64),
    64 * sizeof(int), 0);
```

There they are at last, the extra bytes. They are for each block, and there is one number for all. If a kernel keeps two rows on the board, ask for [[lds-sum|the sum of both]].

You can now let a block share numbers and wait for its slowest thread. <<qid:hip_ama_05>> orders such a board.

```checkpoint
choose: Who sees a row marked `__shared__`?
  ( ) All threads of the launch | Each block has its own.
  (x) The threads of one block | Yes. The next block has another board.
  ( ) Only the thread that wrote it | That is how an ordinary box behaves.
fill: All have to write before anybody reads.
  given: int* out = nullptr;
  code:
    __shared__ int board[8];
    int place = threadIdx.x;
    board[place] = 1;
    [[1]];
    out[place] = board[0];
  blank: __syncthreads() | the barrier
  wrong: __syncthreads => It is a call, so it needs its ( ).
  wrong: hipDeviceSynchronize() => That is how the host waits. A thread has another call.
  why: Every thread waits here until all have written.
predict: Two rows of 64 floats for each block. How many bytes do you order?
  code:
    std::cout
        << 2 * 64 * sizeof(float);
  answer: 512
  why: 128 floats, and four bytes for each.
  miss: Two rows, 64 in each, 4 bytes for each float.
```

## Benches in the stand {#ama.waves}

"Bench two, place three," says the ticket. In <<sec:hip:intro.lanes>> you found the place on the bench. Which bench is it?

It is the same division. `%` gives the rest, and that is your lane. `/` drops the rest, and that is the [[wave-number|number of your wave]] in the block:

```hip item id=find-bench
__global__ void find_bench(
    int* benches) {
  int place = threadIdx.x;
  int wave_no = place / warpSize;
  benches[place] = wave_no;
}
```

```widget scene id=bench-numbers
title: Thread 19 finds its bench
step: One block, three waves. Eight lanes in each here, 64 on our GPU.
  grid threads 3x8 groups=8 as=wavefront
step: Two full waves stand before thread 19. So it is in wave 2.
  grid threads 3x8 groups=8 as=wavefront at=2,3
  expr 19 / 8 is {2}
step: The rest is its lane.
  grid threads 3x8 groups=8 as=wavefront at=2,3
  expr 19 % 8 is {3}
step: The first lane of each wave steps forward. Its rest is 0.
  grid threads 3x8 groups=8 as=wavefront on=0,8,16
```

Back the other way it is times and plus. With waves of 64:

```widget cell id=who-sits-there
title: Which thread sits there?
code:
  int wave_no = {{wave_no:int 0..15=2}};
  int lane_no = {{lane_no:int 0..63=3}};
  std::cout << wave_no * 64
             + lane_no;
output: {{wave_no * 64 + lane_no}}
```

### How many benches?

A block of 100 threads fills one wave of 64, and 36 threads are left over. They get a wave of their own, with empty places in it. So [[wave-count|round up]], as you did for the blocks: add one less than you divide by, and then divide.

In a kernel, you divide by `warpSize`. Old code often has a 32 there. At the Bowl, that counts twice as many benches as there are, and half of the results land in the wrong place. The compiler has nothing to say about it.

### One speaks for all

Often a wave has one result, for example a count of hands. All 64 lanes know it. If all of them write it down, that is 63 too many. So [[one-per-wave|one lane writes]], and the number of the wave says where:

```hip item id=one-note
__global__ void one_note(
    const int* cold, int* cups) {
  int place = threadIdx.x;
  int wave_no = place / warpSize;
  int lane_no = place % warpSize;
  unsigned long long yes =
      __ballot(cold[place] > 0);
  if (lane_no == 0) {
    cups[wave_no] = __popcll(yes);
  }
}
```

The ballot stands in front of the `if`. Inside, only lane 0 would be asked. And this kernel is made for one block. A second one would write over the notes of the first.

```widget spot id=everybody-writes
title: Too many pens
prompt: Nobody can say what ends up in the row. Which line is to blame?
given: int* heads = nullptr;
code:
  int place = threadIdx.x;
  int wave_no =
    place / warpSize;
  heads[wave_no] = place;
answer: 4
why: 64 lanes write 64 different numbers to one spot. Nobody promises whose number stays.
because: danger
fixed: if (place % warpSize == 0) heads[wave_no] = place;
```

You can now find a wave, count the waves of a block, and let one lane write. Three questions want that: <<qid:hip_ama_01>>, <<qid:hip_ama_06>> and <<qid:hip_ama_10>>.

```checkpoint
predict: Waves of 64. In which wave is thread 130?
  code:
    std::cout << 130 / 64;
  answer: 2
  why: Waves 0 and 1 hold the threads up to 127.
  miss: How many full waves come before it?
predict: A block of 200 threads, waves of 64. How many waves?
  code:
    std::cout << (200 + 63) / 64;
  answer: 4
  why: Three full waves are 192. The last 8 threads get a wave of their own.
  miss: 263 divided by 64, without the rest.
choose: In which lane is `threadIdx.x % warpSize` equal to 0?
  (x) The first lane of each wave | Yes. One in every wave.
  ( ) Only thread 0 of the block | That one too. But the next wave has such a lane as well.
  ( ) The last lane of each wave | There, the rest is one less than warpSize.
```

## The turnstile {#ama.atomics}

Two gates, two stewards, and one sheet of paper for the count. It says 7. Both look at it. Two fans go in. Both write down 8.

One fan is now in the ground and not on the paper. Threads do that too. `d_count[0] += 1;` looks like one step, but it is three: read, add, write back.

```widget scene id=lost-fan
title: Two fans go in, one is counted
step: The sheet says 7. Both threads read it.
  lane "thread 0" "reads 7" read
  lane "thread 1" "reads 7" read
  box d_count[0] int 7
step: Both work out 8. Both write 8. One fan is lost.
  lane "thread 0" "writes 8" write
  lane "thread 1" "writes 8" write
  box d_count[0] int 8 write
step: Once more, with a turnstile. It takes one at a time.
  lane "thread 0" "goes through" new
  lane "thread 1" "has to wait" wait
  box d_count[0] int 8 write
step: Then the next one. Nobody is lost.
  lane "thread 0" "done"
  lane "thread 1" "goes through" new
  box d_count[0] int 9 write
```

The turnstile is called an [[atomic]]. It does all three steps in one go, and nobody gets in between:

```hip item id=turnstile
__global__ void turnstile(
    int* d_count) {
  atomicAdd(&d_count[0], 1);
}
```

```hip body id=count-heads uses=turnstile
int* d_count = nullptr;
HIP_CHECK(hipMallocManaged(
    &d_count, sizeof(int)));
d_count[0] = 0;
turnstile<<<2, 8>>>(d_count);
HIP_CHECK(hipDeviceSynchronize());
std::cout << *d_count;
HIP_CHECK(hipFree(d_count));
```

```output
16
```

`atomicAdd` gets the address of the box and the number to add. It gives back what the box held before. Sixteen threads went through, and in which order, nobody promises. For a count, that does not matter. With floats, the last digits of a sum can differ from one run to the next.

A turnstile has a price, too. If everybody wants the same box, everybody queues. Chapter 6 has a way to send one for the whole bench.

`*d_count` is new. With `*` in front of a pointer, you go where it points. So `*d_count` is the same box as `d_count[0]`.

Coming from CUDA: `atomicAdd_block` does not exist here. The plain `atomicAdd` works on the board of a block too.

```widget cell id=whole-busload
title: A whole busload
given: int* d_count; int heads;
task: heads people go in at once. Add heads to d_count[0], so that nobody is lost.
ctx: fn __global__ void _q(int* d_count, int heads)
key: atomicAdd(&d_count[0], heads);
accept: atomicAdd(d_count, heads);
accept: atomicAdd(&*d_count, heads);
accept: int before = atomicAdd(&d_count[0], heads);
accept: int before = atomicAdd(d_count, heads);
accept: auto before = atomicAdd(&d_count[0], heads);
accept: auto before = atomicAdd(d_count, heads);
free: before
reject: d_count[0] += heads; => structure mismatch
reject: atomicAdd(d_count[0], heads); => structure mismatch
reject: atomicAdd(&d_count[0], 1); => structure mismatch
reject: atomicAdd(heads, &d_count[0]); => structure mismatch
reject: atomicAdd_block(&d_count[0], heads); => structure mismatch
reject: atomicAdd(&d_count[0], heads) => missing `;`
coach: \bfor\b => No loop needed. One call adds all of them.
coach: _block => HIP has no such name. Leave the ending out.
coach: \+=|=\s*(\*|d_count\[0\]\s*\+) => That is three steps, and somebody gets lost.
coach: \(\s*heads => The address first, then the number.
coach: \(\s*(d_count\[|\*) => It wants the address of the box: &
coach: &\s*d_count\s*, => d_count is an address already. No & then.
coach: atomicadd => A capital A in the middle: atomicAdd
coach: [^;]\s*$ => One mark is missing at the very end.
miss: The call, the address of the box, the number to add.
```

You can now count from thousands of threads at once. <<qid:hip_ama_09>> does it on the board of a block.

```checkpoint
choose: What does an atomic give back?
  (x) What the box held before | Yes, the old value.
  ( ) What the box holds now | Add your number to it, and you have that.
  ( ) Nothing | It does. You may ignore it.
choose: What does HIP offer in place of `atomicAdd_block`?
  ( ) hipAtomicAdd_block | There is no such name.
  (x) The plain atomicAdd | Yes. It works on the board of a block as well.
  ( ) A barrier and += | The threads would still add at the same moment.
predict: The box holds 10. Three times, 2 is added. What does this print?
  code:
    int count = 10;
    int* d_count = &count;
    for (int k = 0; k < 3; ++k) {
      *d_count += 2;
    }
    std::cout << *d_count;
  answer: 16
  why: 10, and three times 2.
```

## Recap {#ama.recap}

One chapter ago, 5 was only a number. Now it is two drums on a bench.

- Bit n of a lane mask belongs to lane n: <<sec:hip:ama.bits>>.
- A ballot asks the active lanes of one wave: <<sec:hip:ama.votes>>.
- Work in one stream runs in order: <<sec:hip:ama.streams>>.
- Managed memory: one pointer, and both sides take turns: <<sec:hip:ama.managed>>.
- The host finds a GPU variable by its name: <<sec:hip:ama.symbols>>.
- Write on the board, wait, then read: <<sec:hip:ama.lds>>.
- Divide by `warpSize` for the wave, take the rest for the lane: <<sec:hip:ama.waves>>.
- An atomic loses nobody: <<sec:hip:ama.atomics>>.

The ten questions of the Amateur tier start here: <<qid:hip_ama_01>>.
