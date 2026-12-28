## The bench of thirty-two {#exp.warps}

You have met the benches. A team sits down in groups of 32, and CUDA calls such a bench a [[warp]]. In the last chapter it mattered who went to which door. Now it matters who does what at the same moment.

The place of a thread on its bench is its [[lane]]. Lanes run from 0 to 31, and on the next bench they start at 0 again. You find yours as you found the column of a slot: with `%`. The number of the bench comes from `/`, as the row did.

```widget predict id=thread-45
title: Find the lane
prompt: A thread stands at place 45 of its team. What does this print?
code:
  int place = 45;
  std::cout << place % 32;
option: 1
  why: That is its bench, 45 / 32.
option: 45
  why: Lanes stop at 31.
option: 13 (x)
  why: Yes. One full bench is in front, and 45 - 32 is 13.
```

Benches are cut from each team, not from the whole shift. A team of 40 fills one bench, and the other eight sit on a second one. Nobody there has lane 31.

### Two roads

The people on one bench like to move together. Usually all 32 do the same line of the card at the same moment. An `if` can split them:

```cuda item id=wrap-up
__global__ void wrap_up(
    const int* glass,
    int* paper) {
  int k = threadIdx.x;
  if (glass[k] == 1) {
    paper[k] = 9;
  } else {
    paper[k] = 1;
  }
}
```

A parcel with glass in it gets nine sheets of paper. All others get one. The card is the same for everybody, but now two groups are at different lines of it.

```widget scene id=two-roads
title: One bench, two roads
step: A small model with 8 lanes. All look for glass.
  grid bench 1x8 groups=8 as=warp on=0-7
step: Lanes 2 and 5 have some. That makes two roads.
  grid bench 1x8 groups=8 as=warp on=2,5
step: The first road. Two lanes wrap, and six wait.
  grid bench 1x8 groups=8 as=warp on=2,5
  lane with_glass "9 sheets"
  lane the_others "" wait
step: The second road, the other way round.
  grid bench 1x8 groups=8 as=warp on=0,1,3,4,6,7
  lane with_glass "" wait
  lane the_others "1 sheet"
step: Behind the if, all go on.
  grid bench 1x8 groups=8 as=warp on=0-7
step: Next bench, no glass. One road, and nobody waits.
  grid bench 1x8 groups=8 as=warp on=0-7
  lane everybody "1 sheet"
```

This is called [[divergence]]. The numbers come out right. But the bench has to walk both roads, one after the other, and that takes longer. Which road comes first, nobody promises.

So is every `if` slow? No. It costs extra only when lanes of the same bench take different roads. Two different benches need not agree. And a short road is a short wait.

One warning. That a bench moves in step is a habit, not a promise. Its threads may drift apart. So count on the order of your own lines, and on barriers. Do not count on your neighbour.

```widget cell id=end-of-the-bench
title: The end of the bench
task: In one statement, make a bool called last. It is true when this thread has lane 31, the last place on its bench.
ctx: fn __global__ void _q()
start: bool last =
key:
  bool last =
      threadIdx.x % 32 == 31;
accept: bool last = (threadIdx.x % 32) == 31;
accept: bool last = 31 == threadIdx.x % 32;
accept: bool last = threadIdx.x % warpSize == 31;
accept: bool last = threadIdx.x % warpSize == warpSize - 1;
accept: bool last = threadIdx.x % 32 == 32 - 1;
accept: bool last = (threadIdx.x & 31) == 31;
accept: bool last = (threadIdx.x + 1) % 32 == 0;
accept: bool last = threadIdx.x % 32 > 30;
accept: bool last = threadIdx.x % 32 >= 31;
accept: auto last = threadIdx.x % 32 == 31;
accept: bool last = threadIdx.x % 32u == 31u;
accept: bool last = threadIdx.x % 32 == 31 ? true : false;
accept: bool last = threadIdx.x % 32 + 1 == 32;
reject: bool last = threadIdx.x == 31; => structure mismatch
reject: bool last = threadIdx.x / 32 == 31; => structure mismatch
reject: bool last = threadIdx.x % 32 = 31; => structure mismatch
reject: bool last = threadIdx.x % 32 == 32; => structure mismatch
reject: bool last = threadIdx.x % 32 == 31 => missing `;`
reject: int last = threadIdx.x % 32 == 31; => structure mismatch
coach: \b31\s*=(?!=)|32\s*=(?!=) => Ask with ==
coach: ^[^%]*/\s*(32|warpSize)\s*== => That gives the bench. Use %.
coach: %\s*(3[12]|warpSize)\s*\)?\s*==\s*32 => The last lane is 31.
coach: ^\s*int\s+last => The task wants a bool.
coach: threadIdx\s*(%|/|=|$) => threadIdx is a bundle. Pick x.
coach: =\s*threadIdx\s*\.\s*x\s*==\s*31 => That finds the end of the first bench only.
coach: 31\s*$ => One mark is missing at the very end.
miss: From left to right: bool last = the lane == 31;
hint: The lane is what % 32 leaves over.
says: Somebody has to sit there.
```

You can now find a bench and a lane, and say what an `if` can cost. <<qid:cuda_exp_01>> asks for both numbers.

```checkpoint
predict: A thread stands at place 70 of its team. On which bench does it sit?
  code:
    int place = 70;
    std::cout << place / 32;
  answer: 2
  why: Benches 0 and 1 hold the places 0 to 63.
choose: When does an `if` cost extra?
  ( ) Every time | Not if the whole bench agrees.
  (x) When one bench takes both roads | Yes. Then the roads come one after the other.
  ( ) When two benches take different roads | They need not agree.
choose: What may your result rest on?
  (x) Barriers, and the order of my own lines | Yes. These are promises.
  ( ) That lanes stay in step | That is only a habit.
  ( ) That lane 0 comes first | Nobody promises that.
```

## One trolley, eight letters {#exp.coalescing}

The wall of slots is at the far end of the hall. We said that a sorter walks there for each letter. That was only half the story. A trolley does the trip, and it always brings a whole stretch of neighbouring slots.

That wall is global memory, and such a trip is a [[memory-transaction|memory transaction]]. It brings 32, 64 or 128 bytes. We count in trips of 32 bytes here, which is room for eight `int`s. The stretches have fixed borders. In a row from `cudaMalloc`, slots 0 to 7 are the first stretch, and 8 to 15 the next. You want slot 3? Then slots 0 to 7 come along, invited or not.

So it pays to ask who else on the bench can use them. Here are two ways to walk over a sheet that is stored row after row:

```cuda body id=two-walks
int w = 8;
int y = blockIdx.x;
int along = y * w + threadIdx.x;
int down = threadIdx.x * w + y;
```

In both sums, `y` is the same for the whole team. Only `threadIdx.x` differs from lane to lane. With `along`, my neighbour's slot is next to mine. With `down`, it is one full row away.

```widget scene id=trolley
title: Count the trips
step: A sheet, 8 wide. One row of it is one trip of 32 bytes.
  grid sheet 4x8 seen=0-7
  box trips int 0
step: Along: four neighbours on a bench want slots 0 to 3.
  grid sheet 4x8 on=0-3
  box trips int 0
step: One trip brings all four, and four more to spare.
  grid sheet 4x8 on=0-3 seen=4-7
  box trips int 1 new
step: Down: now they want slots 0, 8, 16 and 24.
  grid sheet 4x8 on=0,8,16,24
  box trips int 0
step: The first trip brings one useful letter, and seven tourists.
  grid sheet 4x8 on=0 seen=1-7
  box trips int 1 new
step: Four letters, four trips. Most of the load was for nobody.
  grid sheet 4x8 on=0,8,16,24 seen=1-7,9-15,17-23,25-31
  box trips int 4 write
```

When neighbours share their trips like that, the reads are [[coalescing|coalesced]]. Say "ko-a-lest". It means grown together.

The other walk is not wrong. It brings the same numbers, and nothing crashes. But a bench can only go on when the letters of all its lanes are there. A real bench has 32 lanes. Along the row, it needs four trips for its `int`s. Down a column, it can need 32.

```widget predict id=eight-neighbours
title: Eight neighbours
prompt: Eight neighbouring ints start at a border. How many trips of 32 bytes is that?
code:
  int bytes = 8 * sizeof(int);
  std::cout << bytes / 32;
option: 8
  why: One for each letter? The trolley would laugh.
option: 1 (x)
  why: Yes. 8 times 4 bytes is one full load.
option: 32
  why: Those are the bytes in one load.
```

### What to do about it

Let `threadIdx.x` walk along the row. That is all. The kernel `ink` in chapter 2 did it already, and nobody made a fuss.

Does your job have to go down the columns? Then think about storing the sheet the other way round, column after column. A thread that works on a whole row by itself is a trap too. Then its neighbours are in other rows, and every lane sends for its own trolley.

You can now look at a sum for a slot and see the trolley behind it. <<qid:cuda_exp_02>> asks for one that shares its trips.

```checkpoint
choose: The two sums from above once more. Which one needs fewer trips?
  (x) `along` | Yes. Neighbours on the bench read neighbouring slots.
  ( ) `down` | There, the next lane is a whole row away.
  ( ) Both need the same | They read as many letters, but not as many loads.
predict: One bench reads 32 neighbouring floats, from a border on. How many trips of 32 bytes?
  code:
    int bytes = 32 * sizeof(float);
    std::cout << bytes / 32;
  answer: 4
  why: 32 floats are 128 bytes.
choose: A kernel walks down the columns. What does that cost?
  ( ) Wrong numbers | They are the same.
  ( ) A crash, sooner or later | Every slot is a good one.
  (x) More trips to memory | Yes. It is only slower.
```

## Several in one grab {#exp.vectors}

A sorter has two hands. So why take one letter, and then its neighbour, when both lie side by side?

CUDA has types that hold a small bundle. An `int2` is two `int`s, called x and y. A `float4` is four `float`s: x, y, z and w. You know the idea, because `blockIdx` is a bundle too. A thread can read such a bundle in one go, and that is a [[vector-load|vector load]].

But the mail lies there as a row of plain `int`s. So you ask the compiler to look at it with other eyes:

```cuda item id=add-pairs
__global__ void add_pairs(
    const int* mail, int* sums) {
  int k = threadIdx.x;
  int2 two = reinterpret_cast<
      const int2*>(mail)[k];
  sums[k] = two.x + two.y;
}
```

The long word is [[reinterpret-cast|reinterpret_cast]]. Say it slowly, and only once. It takes a note to one type and hands you a note to another type. The letters on the wall are not touched. Not one byte moves. You have only put on different glasses.

```widget anatomy id=other-glasses
given: const int* mail = nullptr;
code:
  int2 duo = reinterpret_cast<
      const int2*>(mail)[7];
piece: int2 duo = | the bundle | It gets two ints.
piece: reinterpret_cast< | the glasses | See it as another type.
piece: const int2*> | the new type | A note to pairs, for reading only.
piece: (mail) | the old note | It leads to the same place.
piece: [7]; | which one | It counts pairs now.
```

With these glasses on, the number in square brackets counts pairs. Pair 0 is slots 0 and 1. Pair 1 is slots 2 and 3. For the first slot of a pair, multiply its number by 2. So pair 7 starts at slot 14.

A thread gets both numbers with one read, and not with two. That can save time, when there is a lot to read.

```widget scene id=pairs
title: The same bytes, twice
step: Four ints on the wall.
  row mail 4 0 2 9
step: Through the other glasses: two pairs.
  row mail 4 0 2 9
  row pairs "4 0" "2 9"
step: A thread reads pair 1. That is one grab.
  row mail 4 0 2!read 9!read
  row pairs "4 0" "2 9!read"
step: The first of the two is called x, and the second y.
  row mail 4 0 2 9
  object two int2 x=2 y=9 new
```

### Two things to check

A bundle cannot start anywhere. For an `int2`, the address has to be a multiple of 8 bytes, and for a `float4` a multiple of 16. The start of a row from `cudaMalloc` always fits. A note to slot 1 does not, and then nobody promises you anything.

And think of the end. Five `int`s are two pairs and a half. Whoever asks for pair 2 has one hand in the dog's basket.

```widget cell id=two-by-two
title: Two by two
task: const int* mail is given. With reinterpret_cast, see it as a row of int2. Put pair number 4 in a new int2 called pair, in one statement.
ctx: fn __global__ void _q(const int* mail)
start: int2 pair =
key:
  int2 pair = reinterpret_cast<
      const int2*>(mail)[4];
accept: auto pair = reinterpret_cast<const int2*>(mail)[4];
accept: int2 pair = (reinterpret_cast<const int2*>(mail))[4];
accept: int2 pair = *(reinterpret_cast<const int2*>(mail) + 4);
accept: int2 pair = reinterpret_cast<int2 const*>(mail)[4];
accept: int2 pair = *reinterpret_cast<const int2*>(mail + 8);
accept: int2 pair = *reinterpret_cast<const int2*>(&mail[8]);
accept: int2 pair = reinterpret_cast<const int2*>(mail + 8)[0];
accept: int2 pair(reinterpret_cast<const int2*>(mail)[4]);
accept: int2 pair{reinterpret_cast<const int2*>(mail)[4]};
reject: int2 pair = reinterpret_cast<int2*>(mail)[4]; => structure mismatch
reject: int2 pair = reinterpret_cast<const int*>(mail)[4]; => structure mismatch
reject: int2 pair = reinterpret_cast<const int2*>(mail[4]); => structure mismatch
reject: int2 pair = reinterpret_cast<const int2*>(mail)[8]; => structure mismatch
reject: int2 pair = static_cast<const int2*>(mail)[4]; => structure mismatch
reject: int2 pair = reinterpret_cast<const int2*>(mail)[4] => missing `;`
reject: int2 pair = mail[4]; => structure mismatch
coach: static_cast => That one refuses to change glasses. You want reinterpret_cast.
coach: \(\s*(const\s+)?int2\s*(const\s*)?\*\s*\) => Short, but the task wants the long word.
coach: ^(?![\s\S]*reinterpret_cast) => The long word is missing: reinterpret_cast
coach: <\s*int2\s*\* => mail is for reading only. Keep the const.
coach: <\s*(const\s+)?int2\s*> => A note to int2 has a star: int2*
coach: <\s*const\s+int\s*\* => You want pairs: int2
coach: \(\s*mail\s*\[\s*4\s*\]\s*\) => First the glasses, then [4].
coach: \[\s*8\s*\] => It counts pairs now, so 4.
coach: \]\s*$ => One mark is missing at the very end.
miss: From left to right: int2 pair = reinterpret_cast<new type>(mail)[4];
hint: In add_pairs, the number is k.
says: Slots 8 and 9, in one grab.
```

You can now read a row in bundles. <<qid:cuda_exp_10>> does it with four at a time.

```checkpoint
predict: You read a row in groups of 4. At which slot does group 3 start?
  code:
    int group = 3;
    std::cout << group * 4;
  answer: 12
  why: Groups 0, 1 and 2 hold the slots 0 to 11.
choose: What does the cast change?
  ( ) The bytes in memory | They stay as they are.
  (x) How the bytes are read | Yes. The same bytes, with other glasses.
  ( ) The length of the row | Nothing is added, nothing is cut off.
choose: What must be true of the address?
  ( ) It must be even | That is not enough.
  ( ) It must be on the host | A thread could not read it there.
  (x) It must fit the bundle | Yes. For an int2, a multiple of 8 bytes.
```

## A second chute {#exp.streams}

From the office to the hall runs a chute. Whatever Mrs Quill puts in at the top comes out at the bottom, in the same order. Until now, every launch of this book went down that one chute.

In CUDA it is called a [[stream]]: a queue of work for the GPU. Copies can stand in it as well as launches, and the GPU takes them one after the other. It is orders that slide down, not letters. So an order to carry something up goes down the chute as well. And there may be more than one such queue. Our second chute gets the kernel `postmark` from chapter 3. Here is only its head.

```cuda item id=postmark
__global__ void postmark(
    int* mail, int count) {
  // adds 1 to its own slot
}
```

```cuda body id=own-chute uses=postmark
int* mail;
int bytes = 256 * sizeof(int);
cudaMalloc(&mail, bytes);
cudaMemset(mail, 0, bytes);

cudaStream_t inbound;
cudaStreamCreate(&inbound);
postmark<<<4, 64, 0, inbound>>>(
    mail, 256);
cudaStreamSynchronize(inbound);
cudaStreamDestroy(inbound);
cudaFree(mail);
```

`cudaStream_t` is the type. `cudaStreamCreate` builds a stream and writes it into your box, so it wants the `&`, as `cudaMalloc` does. Then the launch names its chute. `cudaStreamSynchronize` waits for the work in this one chute, and no other. When you need the stream no more, give it back.

```widget anatomy id=four-numbers uses=postmark
given:
  int* mail = nullptr;
  cudaStream_t inbound = nullptr;
code:
  postmark<<<4, 64, 0, inbound>>>(
      mail, 256);
piece: postmark<<< | the kernel | As always.
piece: 4, 64, | the sizes | Teams, then places.
piece: 0, | the tub to order | No bytes, but the place cannot stay empty.
piece: inbound>>>( | the stream | The fourth place is for the chute.
piece: mail, 256); | what they get | Nothing new here.
```

### Order inside, none between

What is the good of two chutes? The work in one need not wait for the work in the other. A bag for tonight can overtake a bag for next week.

```widget scene id=chutes
title: Two chutes, one possible night
step: Two jobs in each: clear, then stamp.
  lane inbound "clear, stamp" wait
  lane returns "clear, stamp" wait
step: Both begin. They may, if the hall has room for both.
  lane inbound "clears"
  lane returns "clears"
step: One is quicker.
  lane inbound "stamps"
  lane returns "clears"
step: The other follows.
  lane inbound "done"
  lane returns "stamps"
step: Tomorrow it may be the other way round.
  lane inbound "clears"
  lane returns "stamps"
step: But in one chute, stamping always comes after clearing.
  lane inbound "clear, then stamp"
  lane returns "clear, then stamp"
```

So the order inside a stream is a promise. Between two streams there is none, unless you ask for it. They may run side by side, or in turns when the hall is full. That is a gift when the jobs have nothing to do with each other. If one needs what the other makes, it is a trap.

```widget spot id=wrong-chute
title: The wrong chute
prompt: Ink needs a dry slot. Which line cannot be sure of one?
given:
  __global__ void dry(int* mail) {}
  __global__ void ink(int* mail) {}
  int* mail = nullptr;
  cudaStream_t inbound = nullptr;
  cudaStream_t returns = nullptr;
code:
  dry<<<4, 8, 0, inbound>>>(mail);
  ink<<<4, 8, 0, returns>>>(mail);
answer: 2
because: danger
fixed: ink<<<4, 8, 0, inbound>>>(mail);
why: Nothing makes one chute wait for the other.
```

### The chute without a name

And a launch with only two numbers? It goes into a stream too, the [[stream-zero|default stream]]. Your copies and launches in chapter 3 came in the right order for that reason. They all stood in one queue. As a rule, that one and your own streams wait for each other. That is why the wiping in our first program is over before `inbound` starts to stamp. So if two jobs should overlap, give each a chute of its own.

```widget cell id=wait-for-one
title: Wait for the returns
task: Make the host wait until all the work in the stream returns is done, but not for other streams.
ctx: fn void _q(cudaStream_t returns)
start: cuda
key: cudaStreamSynchronize(returns);
reject: cudaDeviceSynchronize(); => structure mismatch
reject: cudaStreamSynchronize(&returns); => structure mismatch
reject: cudaStreamSynchronize(); => structure mismatch
reject: cudaStreamSynchronize(returns) => missing `;`
reject: cudaStreamDestroy(returns); => structure mismatch
coach: cudaDeviceSynchronize => That waits for every chute.
coach: __syncthreads => That is for threads.
coach: \binbound\b => That is the other chute.
coach: Destroy => That gives the stream back.
coach: Synchronise => CUDA spells it with a z.
coach: & => No & here.
coach: \(\s*\) => Which stream?
coach: \)\s*$ => One mark is missing at the very end.
miss: Fill this in: cudaStreamSynchronize(which one);
hint: Look at the wait for inbound.
says: The other chutes rattle on.
```

You can now run work in a stream of its own. <<qid:cuda_exp_03>> makes one, and <<qid:cuda_exp_04>> launches into it.

```checkpoint
choose: Two launches go into the same stream. What is certain?
  (x) The first is done before the second begins | Yes. That is what a queue is for.
  ( ) They run at the same time | Not in one stream.
  ( ) Nothing at all | In one stream, the order holds.
choose: Two launches go into two streams of their own. Which one ends first?
  ( ) The one that was launched first | A head start is no promise.
  ( ) Both at the same moment | Quite a coincidence.
  (x) CUDA does not say | Yes. Unless you ask for an order, there is none.
choose: What does the 0 say in `<<<4, 64, 0, inbound>>>`?
  ( ) Start at thread 0 | Threads always count from 0.
  (x) No tub to order | Yes. It counts the bytes of dynamic shared memory.
  ( ) The number of the stream | That is the fourth place.
```

## Carry on while it slides {#exp.async-copies}

The first bag of mail is in the hall, and the sorters are busy with it. The way down is empty. Why not send the second bag now?

With `cudaMemcpy` that is hard. As a rule, the host stands beside it until the copy is made. There is a copy call with less patience. [[async-copy|cudaMemcpyAsync]] puts the copy into a stream, and the host may go on at once.

### Memory that stays put

First, the letters need a good place upstairs. Your computer likes to tidy up. It may move ordinary memory somewhere else, even to the disk, when it needs the room. A copy that runs by itself would then reach into an empty drawer.

So you ask for [[pinned-memory|pinned memory]]. The system has to leave it where it is. `cudaMallocHost` hands it out, and `cudaFreeHost` takes it back. You call it like `cudaMalloc`, but the row is upstairs, on the host.

```cuda body id=bring-it-up
int bytes = 256 * sizeof(int);
int* d_done;
int* h_done;
cudaMalloc(&d_done, bytes);
cudaMallocHost(&h_done, bytes);

cudaStream_t returns;
cudaStreamCreate(&returns);
cudaMemcpyAsync(
    h_done, d_done, bytes,
    cudaMemcpyDeviceToHost,
    returns);
cudaStreamSynchronize(returns);
cudaStreamDestroy(returns);
cudaFreeHost(h_done);
cudaFree(d_done);
```

The copy has the four parts you know: where to, where from, how many bytes, which way. The stream comes last. With ordinary memory the call still works, but the host may have to wait after all.

```widget scene id=overlap
title: Two bags of mail
step: With one chute, the first bag comes down.
  lane copies "bag 1"
  lane sorters "nothing yet" wait
  box turns int 1
step: The sorters stamp it.
  lane copies "nothing to do" wait
  lane sorters "bag 1"
  box turns int 2 write
step: Then the second bag, down and stamped. Four turns.
  lane copies "bag 2"
  lane sorters "bag 2"
  box turns int 4 write
step: The next night, each bag has its own chute.
  lane copies "bag 1"
  lane sorters "nothing yet" wait
  box turns int 1
step: While bag 1 is stamped, bag 2 is on its way.
  lane copies "bag 2"
  lane sorters "bag 1"
  box turns int 2 write
step: Bag 2 is there already. Three turns.
  lane copies "done"
  lane sorters "bag 2"
  box turns int 3 write
```

No sorter has moved any faster. Two things happened at the same time, that is all. On a night with a thousand bags, it is a lot. Inside each chute the order still holds, so no bag is stamped before it is there.

### Hands off

The host goes on, but the row is not free yet. The copy may still be reading it.

```widget spot id=still-sliding
title: Still on its way
prompt: Which line comes too soon?
given:
  int bytes = 10 * sizeof(int);
  int* h_next = nullptr;
  int* h_spare = nullptr;
  int* d_next = nullptr;
  cudaStream_t inbound = nullptr;
code:
  h_next[0] = 5;
  cudaMemcpyAsync(
      d_next, h_next, bytes,
      cudaMemcpyHostToDevice,
      inbound);
  h_next[0] = 6;
  cudaStreamSynchronize(inbound);
answer: 6
because: danger
fixed: h_spare[0] = 6;
why: The hall may get the 5 or the 6. Wait first, or use another row.
why 1: The copy has not begun yet.
```

So why not pin everything? Because pinned memory is taken from the rest of the computer, and pinning itself is slow. Pin the rows that travel often. Leave the others alone.

```widget cell id=down-the-chute
title: The next bag
task: Copy bytes many bytes from h_next on the host to d_next on the device, without waiting, in the stream inbound.
ctx: fn void _q(int* d_next, const int* h_next, int bytes, cudaStream_t inbound)
start: cudaMemcpyAsync(
key:
  cudaMemcpyAsync(
      d_next, h_next, bytes,
      cudaMemcpyHostToDevice,
      inbound);
accept: cudaMemcpyAsync(d_next, h_next, bytes, cudaMemcpyDefault, inbound);
accept: cudaMemcpyAsync(&d_next[0], &h_next[0], bytes, cudaMemcpyHostToDevice, inbound);
reject: cudaMemcpy(d_next, h_next, bytes, cudaMemcpyHostToDevice); => structure mismatch
reject: cudaMemcpyAsync(h_next, d_next, bytes, cudaMemcpyHostToDevice, inbound); => puts the device pointer first
reject: cudaMemcpyAsync(d_next, h_next, bytes, cudaMemcpyDeviceToHost, inbound); => structure mismatch
reject: cudaMemcpyAsync(d_next, h_next, bytes, cudaMemcpyHostToDevice); => has 4 arguments
reject: cudaMemcpyAsync(d_next, h_next, bytes, inbound, cudaMemcpyHostToDevice); => structure mismatch
reject: cudaMemcpyAsync(d_next, h_next, bytes, cudaMemcpyHostToDevice, &inbound); => structure mismatch
reject: cudaMemcpyAsync(d_next, h_next, bytes, cudaMemcpyHostToDevice, inbound) => missing `;`
coach: \bcudaMemcpy\s*\( => That one is too patient. The other name ends in Async.
coach: \(\s*h_next => Where to comes first.
coach: DeviceToHost => That way leads upstairs.
coach: bytes\s*,\s*inbound => The way first, the stream last.
coach: &\s*inbound => No & here.
coach: ^(?=[\s\S]*Async)(?![\s\S]*inbound) => And the stream?
coach: \)\s*$ => One mark is missing at the very end.
miss: Five parts: where to, where from, bytes, which way, stream.
hint: The program above goes the other way.
says: Bag 2 is on its way.
```

You can now copy while the GPU works. <<qid:cuda_exp_06>> asks for the pinned row, <<qid:cuda_exp_05>> for the copy.

```checkpoint
choose: What is pinned memory?
  ( ) Memory on the GPU | It belongs to the host.
  (x) Host memory that the system may not move | Yes. A copy will find it.
  ( ) Memory that nobody can change | You can, when no copy uses it.
choose: You started an async copy to the device. When may you change the row on the host?
  ( ) On the next line | The copy may not have begun.
  (x) After waiting for the stream | Yes. Then the copy is done.
  ( ) Never again | It stays your row.
choose: Why not pin all your memory?
  (x) The rest of the computer runs short | Yes. Pin only what travels.
  ( ) Copies from it may go wrong | They would still be right.
  ( ) Kernels cannot use the copy | They see no difference.
```

## How full is the hall? {#exp.occupancy}

I have kept something from you. The hall is not one big room. It is many small ones, side by side, and each team works in one room until it is done. Such a room is a [[multiprocessor|streaming multiprocessor]], or SM.

Several teams fit in one room, and that is good. When one bench has to wait for the trolley, another one can work. In a full room, you hardly notice the waiting.

How full is it? That is the [[occupancy]]: the benches that are there, compared with the most that could be. Many tools show it in percent.

```cuda body id=three-quarters
int there = 12;
int most = 16;
std::cout << 100 * there / most;
```

```output
75
```

### What runs out first

Mostly it is one of three things that runs out. There is floor space for the benches, and there is shared memory for the tubs. The third is pockets. You know them from chapter 4: a thread keeps its own variables there, as a rule. CUDA calls such a pocket a [[register]], and no place is faster. A card with many variables needs many pockets.

```widget scene id=rooms
title: One room fills up
step: An empty room. The numbers are made up.
  meter benches 0/12
  meter pockets 0/20
  meter tubs 0/10
step: One team takes 2 benches, 5 bundles of pockets and 1 tub.
  meter benches 2/12 new
  meter pockets 5/20 new
  meter tubs 1/10 new
step: Four teams are in, and the pockets are gone.
  meter benches 8/12 new
  meter pockets 20/20 new
  meter tubs 4/10 new
step: Team five waits outside, although there is room to sit.
  meter benches 8/12
  meter pockets 20/20
  meter tubs 4/10
  lane team_5 "" wait
step: Now a card that needs only 3 bundles for a team. Six teams fit.
  meter benches 12/12 new
  meter pockets 18/20 new
  meter tubs 6/10 new
```

So the first thing to run out decides, and the rest stays empty.

```widget predict id=smallest-limit
title: How many teams?
prompt: The floor has room for 12 teams, the pockets for 5, the tubs for 7. What does this print?
code:
  int fit = 12;
  if (fit > 5) { fit = 5; }
  if (fit > 7) { fit = 7; }
  std::cout << fit;
option: 24
  why: Every team needs all three things.
option: 5 (x)
  why: Yes. For a sixth team there are no pockets.
option: 12
  why: They could sit down, and then?
```

Is fuller always better? Only up to a point. Once some bench is always ready to work, one more team in the room makes nothing faster.

You can now say why a team has to wait outside, and what might let it in.

```checkpoint
choose: What does occupancy compare?
  ( ) The time a kernel takes with a better one | It knows no time.
  (x) The warps that are there with the most that could be | Yes. In one room, that is.
  ( ) The bytes in use with all the bytes | It counts warps.
predict: The floor has room for 8 teams, the pockets for 6 and the tubs for 10. How many teams fit?
  code:
    int fit = 8;
    if (fit > 6) { fit = 6; }
    if (fit > 10) { fit = 10; }
    std::cout << fit;
  answer: 6
  why: The pockets run out first.
choose: What does more occupancy buy you?
  ( ) More speed, every time | Not when somebody is always ready to work.
  (x) Speed up to a point, then nothing | Yes. So measure.
  ( ) Fewer bytes to carry | Every letter still has to come.
```

## Asking for a size, and promising one {#exp.block-bounds}

How big should a team be? You could count pockets all night. Or you ask CUDA.

```cuda item id=postmark-again
__global__ void postmark(
    int* mail, int count) {
  // adds 1 to its own slot
}
```

```cuda body id=ask-for-a-size uses=postmark-again
int teams = 0;
int places = 0;
cudaOccupancyMaxPotentialBlockSize
    (&teams, &places,
     postmark, 0, 128);
```

This name is so long that it brought its own coat. [[block-size-helper|The call]] writes two answers into your boxes: the fewest teams that fill the GPU, and the size of a team. The kernel stands there by name only, because nobody starts it. The 0 is for a tub to order. The 128 is the largest team you would allow, and a 0 there means that you set no limit.

What you get is a suggestion. This size can keep the rooms as full as possible. It need not be the fastest, so measure.

### A promise

It also works the other way round. You promise the compiler how big a team will ever be. That is a [[launch-bounds|launch bound]]:

```cuda item id=small-teams
__global__
void __launch_bounds__(64)
stamp_all(int* mail) {
  int skip =
      blockIdx.x * blockDim.x;
  mail[skip + threadIdx.x] = 7;
}
```

Never more than 64 threads in a block. Now the compiler knows how many pockets each may have. Smaller teams are fine. A launch with a bigger one fails, and you know how quietly a launch fails.

```widget spot id=broken-promise
title: A broken promise
prompt: Which launch does not start?
given:
  __global__
  void __launch_bounds__(64)
  stamp_all(int* mail) {}
  int* mail = nullptr;
code:
  stamp_all<<<9, 32>>>(mail);
  stamp_all<<<90, 64>>>(mail);
  stamp_all<<<9, 96>>>(mail);
answer: 3
because: danger
fixed: stamp_all<<<9, 64>>>(mail);
why: 96 is more than 64.
why 2: The number of teams is free.
```

```widget cell id=small-tables
title: Your word on it
task: Write a kernel called tidy. It gets nothing, and its body is empty. Promise at most 128 threads in a block.
ctx: item
start: __global__
key:
  __global__
  void __launch_bounds__(128)
  tidy() {}
accept: __global__ __launch_bounds__(128) void tidy() {}
accept: __global__ void __launch_bounds__(128) tidy(void) {}
reject: __global__ void tidy() {} => structure mismatch
reject: __global__ void tidy() __launch_bounds__(128) {} => structure mismatch
reject: __global__ void __launch_bounds__(64) tidy() {} => structure mismatch
coach: ^(?![\s\S]*__launch_bounds__) => The promise is missing.
coach: tidy\s*\(\s*\)\s*__l => It goes in front of the name.
miss: From left to right: mark, void, promise, name, ( ) and { }.
hint: Take the head of stamp_all.
says: A small team, on your word.
```

You can now ask for a size, and promise one. <<qid:cuda_exp_07>> asks, <<qid:cuda_exp_08>> promises.

```checkpoint
choose: What does the long call suggest?
  (x) A size that can fill the rooms | Yes. Whether it is fast, only a clock can tell.
  ( ) The fastest size | It measures nothing.
  ( ) The only size allowed | Others work too.
choose: What does `__launch_bounds__(128)` promise?
  ( ) Exactly 128 threads in a block | Fewer are fine.
  (x) Never more than 128 in a block | Yes. A smaller team keeps the promise too.
  ( ) At most 128 blocks | Blocks are not counted here.
fill: This kernel promises at most 32 threads in a block. Which word is missing?
  code:
    __global__
    void [[1]](32)
    dust() {}
  blank: __launch_bounds__ | the promise
  why: It stands between void and the name.
```

## The stopwatch on the wall {#exp.timing}

Mr Penhaligon is the inspector. He owns a stopwatch and very few words. First you measure, he says. Then you may have an opinion.

So how long does a kernel take? You could look at the clock upstairs, on the host. But a launch returns at once. If you do not wait for the hall, that clock tells you how long it takes to ring a bell. If you do wait, the way down and up is counted too.

So let the GPU write down the time by itself. The right place for a stopwatch is where the work is. An [[event]] is a mark that you put in the queue, between the jobs. When the GPU gets to it, it notes the time.

```cuda item id=postmark-timed
__global__ void postmark(
    int* mail, int count) {
  // adds 1 to its own slot
}
```

```cuda body id=stopwatch uses=postmark-timed
int* mail;
int bytes = 256 * sizeof(int);
cudaMalloc(&mail, bytes);
cudaMemset(mail, 0, bytes);
cudaEvent_t bell;
cudaEvent_t tea;
cudaEventCreate(&bell);
cudaEventCreate(&tea);

cudaEventRecord(bell);
postmark<<<4, 64>>>(mail, 256);
cudaEventRecord(tea);
cudaEventSynchronize(tea);

float took[3];
cudaEventElapsedTime(
    &took[0], bell, tea);
cudaEventDestroy(bell);
cudaEventDestroy(tea);
cudaFree(mail);
```

`cudaEventCreate` makes a mark, and `cudaEventRecord` puts it in the queue. So `bell` is noted before the work, and `tea` after it. Then the host waits for `tea`. Only now does it ask how far apart they are. The answer is a `float`, in milliseconds. A thousand of those are one second. At the end, `cudaEventDestroy` takes the marks back.

```widget scene id=stopwatch-scene
title: Two ways to take the time
step: The bell rings. Upstairs somebody starts a clock.
  lane office "starts a clock"
  lane hall "passes bell"
step: The launch is back, and the clock stops. It timed the bell.
  lane office "stops the clock"
  lane hall "has begun"
step: The hall works, and no clock is running upstairs.
  lane office "believes it is done"
  lane hall "stamps"
step: Behind the work comes the second mark.
  lane office "waits for tea" wait
  lane hall "passes tea"
step: From bell to tea, that is the work.
  lane office "asks for the time"
  lane hall "done"
```

```widget spot id=asked-too-early
title: An impatient inspector
prompt: The host should wait for both events. Event a is done. Which line is wrong?
given:
  float t = 0;
  cudaEvent_t a = nullptr;
  cudaEvent_t b = nullptr;
code:
  cudaEventRecord(b);
  cudaEventSynchronize(a);
  cudaEventElapsedTime(&t, a, b);
answer: 2
because: danger
fixed: cudaEventSynchronize(b);
why: The hall may not have passed b yet.
why 3: Fine, once b has its time.
```

### Once is not enough

`took` has three slots, because one run proves little. Times differ from run to run. The first is often slower, since a lot is being set up for the first time. So measure several times, and look at all of them.

How long does this kernel take? This book cannot tell you. It depends on your GPU, and we have none here. Mr Penhaligon would call that a proper answer.

```widget cell id=stop-the-watch
title: Stop the watch
task: The work is launched. Put the event done in the queue behind it. Then make the host wait for that event.
ctx: fn void _q(cudaEvent_t done)
start: cudaEvent
key:
  cudaEventRecord(done);
  cudaEventSynchronize(done);
reject: cudaEventSynchronize(done); cudaEventRecord(done); => structure mismatch
reject: cudaEventRecord(&done); cudaEventSynchronize(&done); => structure mismatch
reject: cudaEventRecord(done); => structure mismatch
reject: cudaEventRecord(done); cudaDeviceSynchronize(); => structure mismatch
reject: cudaEventCreate(&done); cudaEventSynchronize(done); => structure mismatch
reject: cudaEventRecord(done); cudaEventSynchronize(done) => missing `;`
coach: ^\s*cudaEventSynchronize => First the mark, then the wait.
coach: cudaEventCreate => The event is made already.
coach: & => No & here.
coach: cudaDeviceSynchronize => Wait for done only.
coach: Synchronise => CUDA spells it with a z.
coach: ^(?=[\s\S]*Record)(?![\s\S]*Synchronize) => And now the wait.
coach: \)\s*$ => One mark is missing at the very end.
miss: Two lines: cudaEventRecord(...); and cudaEventSynchronize(...);
hint: In the program above, the event is called tea.
says: Mr Penhaligon nods. That is a lot, for him.
```

You can now time a kernel where it runs. <<qid:cuda_exp_09>> asks how far apart two events are.

```checkpoint
choose: A host clock runs while a launch is made. Nobody waits. What does it measure?
  ( ) The time of the kernel | It may not have begun.
  (x) Little more than the launch itself | Yes. The host does not wait.
  ( ) Nothing | It runs. It times the wrong thing.
choose: `cudaEventElapsedTime` gives you 5. Five what?
  ( ) Seconds | That would be a long night.
  (x) Milliseconds | Yes. Thousandths of a second.
  ( ) Threads | It is a clock.
choose: Why take the time more than once?
  ( ) The first time is always wrong | The number is right. The run was slow, perhaps.
  ( ) CUDA adds the runs up | Each time stands alone.
  (x) No two runs are quite the same | Yes. One number proves little.
```

## Recap {#exp.recap}

Mr Penhaligon has closed his notebook. He found one mistake, in his own sandwich.

- `% 32` gives the lane, and `/ 32` the bench: <<sec:cuda:exp.warps|The bench of thirty-two>>.
- Neighbours on a bench should read neighbouring slots: <<sec:cuda:exp.coalescing|One trolley, eight letters>>.
- An `int2` is two `int`s in one read: <<sec:cuda:exp.vectors|Several in one grab>>.
- A stream keeps its own order, and no other: <<sec:cuda:exp.streams|A second chute>>.
- Pin a row, and its copy can run beside the work: <<sec:cuda:exp.async-copies|Carry on while it slides>>.
- Two events time the work: <<sec:cuda:exp.timing|The stopwatch on the wall>>.

The Experienced tier has ten questions. Start with <<qid:cuda_exp_01>>.
