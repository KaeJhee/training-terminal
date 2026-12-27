## Passing notes along the bench {#mas.shuffles}

Ida weighs a parcel. Then she would like to know what her neighbour's parcel weighs. She could put all the numbers in the tub and wait at the barrier. But they sit on the same bench. So the neighbour writes the number on a note and passes it along. This kind of note leads nowhere. It has the number itself on it.

In CUDA this is a [[lane-shuffle|shuffle]]. A lane reads a variable of another lane, straight out of its pocket. It needs no tub and no barrier. It only works inside one warp, because notes do not fly from bench to bench.

```cuda item id=four-further-on
__device__ int four_further(
    int grams) {
  return __shfl_down_sync(
      0xffffffff, grams, 4);
}
```

Read the long name as "[[shuffle-down|shuffle down]]". The numbers travel down the bench, towards lane 0. Here they travel 4 places. So lane 0 gets the number of lane 4, lane 1 that of lane 5, and so on, all in one move. Behind the name stand three things: who takes part, which variable, and how far away.

```widget scene id=notes
title: One place down
step: A small model with 4 lanes and 4 parcels.
  row grams 5 2 9 4
step: Four switches, all on. Everybody takes part.
  row grams 5 2 9 4
  row switches on on on on
step: Distance 1. Each number goes one place down.
  row grams 5!read 2!read 9!read 4!read
  row next 2!new 9!new 4!new _
step: Nobody sits behind the last lane. It gets its own number back.
  row grams 5 2 9 4!read
  row next 2 9 4 4!new
step: The parcels stay. Only copies went round.
  row grams 5 2 9 4
  row next 2 9 4 4
```

### Who takes part

The first value is the [[mask-argument|mask]]. `0xffffffff` is 32 switches, all on: every lane takes part. The 0x in front says that a number in shorthand follows. Each f stands for four switches that are on, and there are eight of them. You will hardly ever write another mask.

A lane that is switched on has to make the call as well. So do not hide a shuffle behind an `if` that only some lanes get through.

### The end of the bench

With distance 1, lane 31 looks for a lane 32, and there is none. It gets its own number back. There is no message, and no zero either. Keep that in mind when you add things up.

And fill your benches. If a team has only 20 threads, 12 places on its bench are empty. What a lane reads from an empty place is anybody's guess.

```widget predict id=what-lane-2-gets
title: What does lane 2 get?
prompt: These are the parcels of four lanes. The distance is 1, and we follow lane 2.
code:
  int grams[4] = {6, 3, 8, 1};
  int me = 2;
  std::cout << grams[me + 1];
option: 3
  why: That one sits in lane 1. The numbers travel down.
option: 8
  why: That is its own parcel.
option: 1 (x)
  why: Yes. Lane 2 gets the number of lane 3.
```

```widget cell id=ask-the-next
title: Ask the next one
task: Every lane has an int called grams. Make an int called next: the grams of the lane one place further on. All 32 lanes take part.
ctx: fn __device__ void _q(int grams)
start: int next =
key:
  int next = __shfl_down_sync(
      0xffffffff, grams, 1);
accept: int next = __shfl_down_sync(0xFFFFFFFF, grams, 1);
accept: int next = __shfl_down_sync(0xffffffffu, grams, 1);
accept: int next = __shfl_down_sync(-1, grams, 1);
accept: int next = __shfl_down_sync(~0, grams, 1);
accept: int next = __shfl_down_sync(0xffffffff, grams, 1u);
accept: auto next = __shfl_down_sync(0xffffffff, grams, 1);
accept: int next; next = __shfl_down_sync(0xffffffff, grams, 1);
reject: int next = __shfl_up_sync(0xffffffff, grams, 1); => structure mismatch
reject: int next = __shfl_down(grams, 1); => structure mismatch
reject: int next = __shfl_down_sync(grams, 1); => structure mismatch
reject: int next = __shfl_down_sync(0xffffffff, 1, grams); => structure mismatch
reject: int next = __shfl_down_sync(0xffffffff, grams, 4); => structure mismatch
reject: int next = __shfl_down_sync(0xffff, grams, 1); => structure mismatch
reject: int next = __shfl_down_sync(0xffffffff, grams, 1) => missing `;`
reject: int next = grams[1]; => structure mismatch
coach: __shfl_up => That one asks the lane in front.
coach: __shfl_down\s*\( => The name ends in _sync now.
coach: sync\s*\(\s*grams => First the mask.
coach: ,\s*1\s*,\s*grams => First the variable, then the distance.
coach: sync\s*\(\s*0x([fF]{1,7}|[fF]{9,})\s*, => The mask has eight letters f.
coach: grams\s*,\s*4\s*\) => That asks four places away. You want one.
coach: grams\s*\[ => grams is one number, not a row.
coach: \)\s*$ => One mark is missing at the very end.
miss: Fill this in: int next = __shfl_down_sync(mask, variable, distance);
hint: four_further asks four places away.
says: The note is on its way.
```

You can now let the lanes of a bench talk. The next section turns that into a very quick sum.

```checkpoint
choose: Who can pass notes to whom?
  ( ) Any two threads of the launch | Notes stay on the bench.
  ( ) Any two threads of a block | A big block has several benches.
  (x) The lanes of one warp | Yes. For all others there is the tub.
choose: What does `0xffffffff` say?
  (x) All 32 lanes take part | Yes. 32 switches, all on.
  ( ) The notes go as far as they can | That would be the last value.
  ( ) Something went wrong | It only looks like it.
choose: The distance is 1. What does lane 31 get?
  ( ) A zero | Nobody writes one.
  (x) Its own number | Yes. There is no lane 32.
  ( ) The number of lane 0 | The bench is not a ring.
```

## Thirty-two numbers, five passes {#mas.warp-sum}

A bench holds 32 numbers, and you want their sum. Lane 0 could ask the others, one after the other. That takes 31 steps, while everybody else looks at the ceiling. The tub would work too, but then the numbers have to go in and out again.

It is quicker to fold the bench in the middle. The upper 16 lanes pass their numbers down, and the lower 16 add them to their own. Now 16 numbers hold everything. Fold again, and it is 8. After five folds, one number is left:

```cuda item id=bench-sum
__device__ int bench_sum(
    int grams) {
  int d = 16;
  while (d > 0) {
    int note = __shfl_down_sync(
        0xffffffff, grams, d);
    grams = grams + note;
    d /= 2;
  }
  return grams;
}
```

The distance `d` is 16, then 8, 4, 2 and 1. Half of 1 is 0 for whole numbers, and there the loop ends. `d /= 2` cuts it in half each time. Making one number out of many is called a reduction, so this is a [[shuffle-reduction|warp reduction]].

```widget scene id=folding
title: Two folds for four lanes
step: A small model again. Four lanes, four numbers.
  row grams 5 2 9 4
  box d int 2
step: Distance 2. Lane 0 adds the 9 of lane 2. Lane 1 adds a 4.
  row grams 14!write 6!write 9!read 4!read
  box d int 2
step: Lanes 2 and 3 have added something too, but nobody needs it.
  row grams 14 6 _ _
  box d int 1 write
step: Distance 1. Lane 0 adds the 6 of lane 1.
  row grams 20!write 6!read _ _
  box d int 1
step: Lane 0 has the whole sum.
  row grams 20 _ _ _
```

All lanes run the same lines, even the upper ones. What they add up is of no use to anybody. Only the number in lane 0 is the sum. That is why the thread at place 0 does the talking below.

To try it, every thread hands in its own place in the team. Lane 0 writes the result to the wall.

```cuda item id=add-places uses=bench-sum
__global__ void add_places(
    int* out) {
  int mine = threadIdx.x;
  int all = bench_sum(mine);
  if (threadIdx.x == 0) {
    out[0] = all;
  }
}
```

```cuda body id=try-the-bench uses=bench-sum,add-places
int* out;
cudaMallocManaged(
    &out, sizeof(int));
add_places<<<1, 32>>>(out);
cudaDeviceSynchronize();
std::cout << out[0];
cudaFree(out);
```

```output
496
```

An ordinary processor worked that out, as always in this book. You can check it on paper: 0 and 31 make 31, 1 and 30 make 31, and there are 16 such pairs.

```widget predict id=count-the-folds
title: Count the folds
prompt: How often does the loop go round for a bench of 32? What does this print?
code:
  int folds = 0;
  for (int d = 16; d > 0; d /= 2) {
    ++folds;
  }
  std::cout << folds;
option: 16
  why: That is only the first distance.
option: 5 (x)
  why: Yes: 16, 8, 4, 2 and 1.
option: 4
  why: The distance 1 counts as well.
```

```widget spot id=one-fold-too-many
title: Thirty-two ones
prompt: All 32 lanes hold a 1, but this prints 64. Which line is to blame?
given:
  __global__ void ones(int* out);
  int main() {
    int* out;
    cudaMallocManaged(
      &out, sizeof(int));
    ones<<<1, 32>>>(out);
    cudaDeviceSynchronize();
    std::cout << out[0];
    cudaFree(out);
  }
code:
  __global__ void ones(int* out) {
    int g = 1;
    int d = 32;
    while (d > 0) {
      int note = __shfl_down_sync(
          0xffffffff, g, d);
      g = g + note;
      d /= 2;
    }
    if (threadIdx.x == 0) {
      out[0] = g;
    }
  }
answer: 3
because: wrong result
fixed: int d = 16;
output: 32
why: Nobody sits 32 places away. So each lane adds its own 1 again.
```

You can now add up a bench in five steps. <<qid:cuda_mas_01>> asks for the loop.

```checkpoint
predict: Eight lanes hold a 1 each. What does lane 0 have after two folds?
  code:
    int grams = 1;
    for (int k = 0; k < 2; ++k) {
      grams += grams;
    }
    std::cout << grams;
  answer: 4
  why: After one fold it is 2, and the partner has a 2 as well.
choose: Where is the sum at the end?
  (x) In lane 0 | Yes. The others hold leftovers.
  ( ) In every lane | That takes another shuffle. It comes next.
  ( ) In the last lane | The numbers travel down, not up.
choose: Why fold, and not ask one lane after the other?
  ( ) It makes the sum more exact | For whole numbers it is the same.
  (x) 5 steps are fewer than 31 | Yes. In each step, many lanes add at once.
  ( ) The tub is too small | No tub is used.
```

## Everyone knows the answer {#mas.everyone}

Lane 0 has the sum. And the other 31? They have leftovers. Often all of them need the result, for example to work out what share of it is theirs.

### Tell them

The first way is to say it aloud. This call lets everybody read the same lane:

```cuda item id=listen-to-two
__device__ int listen(int grams) {
  return __shfl_sync(
      0xffffffff, grams, 2);
}
```

The last value of [[lane-broadcast|this shuffle]] is not a distance. It is the number of a lane. Here all 32 lanes get what lane 2 has, and lane 2 gets it too.

### Or let them swap

There is a second way, and nobody has to say anything at the end. Think of the folding again. The upper half passed its numbers down and got nothing in return. What if both halves swap, and both add?

```cuda item id=sum-for-all
__device__ int sum_for_all(
    int grams) {
  int d = 16;
  while (d > 0) {
    int note = __shfl_xor_sync(
        0xffffffff, grams, d);
    grams = grams + note;
    d /= 2;
  }
  return grams;
}
```

Only one word has changed. This is the [[shuffle-xor|shuffle that swaps]]. The letters xor belong to a trick with bits, and you do not need it here. Read them as "swap".

Who swaps with whom? Take a group of 8 lanes, and distance 4. The lower half swaps with the upper half, so lane 1 has lane 5 as its partner, and lane 5 has lane 1. Then come groups of 4, with distance 2. In the end, neighbours swap. Keep to the distances 1, 2, 4, 8 and 16, and the groups come out even.

```widget scene id=partners
title: Everybody gives, everybody gets
step: Four lanes once more.
  row grams 5 2 9 4
step: Distance 2. Lanes 0 and 2 swap. Both have 14 now.
  row grams 14!write 2 14!write 4
step: In the same move, lanes 1 and 3 swap. Both have 6.
  row grams 14 6!write 14 6!write
step: Distance 1. Neighbours swap, and 14 and 6 make 20.
  row grams 20!write 20!write 20!write 20!write
step: The same sum in every lane.
  row grams 20 20 20 20
```

Which way is better? If one lane knows something, let it speak. If all lanes add up anyway, let them swap. Folding takes five steps, and telling everybody is a sixth. Swapping is done after five, and there is no messenger to wait for.

```widget predict id=partner-of-five
title: Find the partner
prompt: Lane 5 is in the upper half of its group of 8. The distance is 4. Who is its partner?
code:
  int me = 5;
  std::cout << me - 4;
option: 9
  why: That one sits in the next group.
option: 1 (x)
  why: Yes. And the partner of lane 1 is lane 5.
option: 4
  why: That is the distance.
```

```widget cell id=lane-five
title: Lane 5 speaks
task: Every lane has an int called grams. Make an int called told. In all 32 lanes it holds the grams of lane 5.
ctx: fn __device__ void _q(int grams)
start: int told =
key:
  int told = __shfl_sync(
      0xffffffff, grams, 5);
accept: int told = __shfl_sync(0xFFFFFFFF, grams, 5);
accept: int told = __shfl_sync(0xffffffffu, grams, 5);
accept: int told = __shfl_sync(-1, grams, 5);
accept: int told = __shfl_sync(~0, grams, 5);
accept: auto told = __shfl_sync(0xffffffff, grams, 5);
accept: int told; told = __shfl_sync(0xffffffff, grams, 5);
reject: int told = __shfl_down_sync(0xffffffff, grams, 5); => structure mismatch
reject: int told = __shfl_xor_sync(0xffffffff, grams, 5); => structure mismatch
reject: int told = __shfl_sync(0xffffffff, 5, grams); => structure mismatch
reject: int told = __shfl_sync(grams, 5); => structure mismatch
reject: int told = __shfl_sync(0xffffffff, grams, 5) => missing `;`
reject: int told = __shfl(grams, 5); => structure mismatch
coach: down|up => Here all ask lane 5.
coach: xor => Nobody swaps here.
coach: __shfl\s*\( => The name ends in _sync now.
coach: sync\s*\(\s*grams => First the mask.
coach: ,\s*5\s*,\s*grams => First the variable, then the lane.
coach: grams\s*,\s*(?!5\s*\))\d+\s*\) => Which lane speaks? It is number 5.
coach: \)\s*$ => One mark is missing at the very end.
miss: Fill this in: int told = __shfl_sync(mask, variable, lane);
hint: listen asks lane 2.
says: Everybody has heard it.
```

You can now give a whole bench the same answer. <<qid:cuda_mas_09>> tells everybody, and <<qid:cuda_mas_10>> lets them swap.

```checkpoint
predict: Groups of 2 lanes, distance 1. Lane 3 is the upper one. Who is its partner?
  code:
    int me = 3;
    std::cout << me - 1;
  answer: 2
  why: Lanes 2 and 3 are a group.
choose: One loop shuffles down, the other swaps. How do their sums differ at the end?
  ( ) The second sum is twice as big | Both add each number once.
  (x) One lane has it, or all of them | Yes. The sum itself is the same.
  ( ) The first is quicker | Both take five steps.
choose: Which call reads one chosen lane?
  (x) `__shfl_sync` | Yes. Its last value is the number of the lane.
  ( ) `__shfl_down_sync` | There, the last value is a distance.
  ( ) `__syncthreads` | That is the barrier.
```

## One counter on the wall {#mas.atomics}

On the wall by the door hangs a counter. Whoever finishes a bag adds one to it. A thousand sorters, one counter. What could go wrong?

In code, it looks harmless: `seen[0] += 1`. But that is not one step. It is three. Read the old number, add one, write the new number back. And between the first step and the last, somebody else may do the same.

```widget scene id=lost-click
title: Two bags, one click
step: The counter shows 7. Two sorters come.
  box counter int 7
  lane sorter_a "has a bag"
  lane sorter_b "has a bag"
step: Both read the 7.
  box counter int 7 read
  lane sorter_a "thinks: 8"
  lane sorter_b "thinks: 8"
step: One writes an 8.
  box counter int 8 write
  lane sorter_a done
  lane sorter_b "thinks: 8"
step: The other writes an 8 too. Two bags, one click.
  box counter int 8 write
  lane sorter_a done
  lane sorter_b done
step: Now with an atomic. One goes first.
  box counter int 8 write
  lane sorter_a "7, and 1 more"
  lane sorter_b "" wait
step: Now it is 9, as it should be.
  box counter int 9 write
  lane sorter_a done
  lane sorter_b "8, and 1 more"
```

That is a [[lost-update|lost update]]. No message tells you, and it does not happen every time. Those are the worst mistakes. You test your program on Monday, all is well, and on Friday three bags are missing.

An [[atomic]] does all three steps in one go, and nobody gets in between. The word comes from Greek, and means that it cannot be cut. Two teams of eight count themselves:

```cuda item id=count-us
__global__ void count_us(int* n) {
  atomicAdd(n, 1);
}
```

```cuda body id=count-heads uses=count-us
int* n;
cudaMallocManaged(
    &n, sizeof(int));
n[0] = 0;
count_us<<<2, 8>>>(n);
cudaDeviceSynchronize();
std::cout << n[0];
cudaFree(n);
```

```output
16
```

`atomicAdd` wants to know where the number is, and how much to add. A pointer says where. For one slot in the middle of a row, put an `&` in front, as in `&seen[6]`.

Every click counts now. Who clicks first is still open, so do not use the counter to put people in order.

```widget spot id=no-queue
title: Everybody at once
prompt: 256 threads count here. Which line may lose some of them?
code:
  __global__ void count_bags(
      int* seen, int* bags) {
    atomicAdd(&bags[0], 1);
    seen[0] += 1;
  }
answer: 4
because: danger
fixed: atomicAdd(&seen[0], 1);
why: Two threads may read the same old number.
why 3: That is an atomic.
```

### Send one person

A queue of a thousand at one counter takes its time. So let each team work out its own part first, in the tub or along the benches. Then [[one-per-block|one of them]] goes to the wall. Place 0 is a good choice. In the first team that is Ida, and she has a pencil anyway.

```cuda item id=heaviest
__device__ void report(
    int* record, int best_here) {
  if (threadIdx.x == 0) {
    atomicMax(record, best_here);
  }
}
```

A kernel calls this when the team knows its heaviest parcel, `best_here`. The note `record` leads to the wall. `atomicMax` keeps the larger of the two numbers. With 256 people in a team, that is one trip to the counter in place of 256.

```widget cell id=click
title: Two bags in bin 3
task: int* bins leads to a row of counters that all threads use. With one call, add 2 to the counter with the number 3, so that nothing gets lost.
ctx: fn __global__ void _q(int* bins)
start: atomicAdd(
key: atomicAdd(&bins[3], 2);
accept: atomicAdd(bins + 3, 2);
accept: atomicAdd(3 + bins, 2);
accept: int old = atomicAdd(&bins[3], 2);
reject: bins[3] += 2; => structure mismatch
reject: atomicAdd(bins[3], 2); => structure mismatch
reject: atomicAdd(bins, 2); => structure mismatch
reject: atomicAdd(&bins[2], 3); => structure mismatch
reject: atomicAdd(&bins[3], 2) => missing `;`
reject: atomicAdd(&bins, 2); => structure mismatch
coach: ^\s*(int\b.*=\s*)?bins => Use the atomic.
coach: \(\s*bins\s*\[ => It wants to know where. Put & in front.
coach: \(\s*&?\s*bins\s*, => Which counter? The number goes in square brackets.
coach: \[\s*2\s*\]\s*,\s*3 => The other way round: counter 3, and 2 more.
coach: \)\s*$ => One mark is missing at the very end.
miss: Fill this in: atomicAdd(&row[number], how many);
hint: It is &seen[6] with other names.
says: Both bags are counted.
```

You can now count with thousands of hands. <<qid:cuda_mas_02>> sends one person for each block.

```checkpoint
choose: Many threads do `seen[0] += 1`. What can go wrong?
  (x) Some counts get lost | Yes. Two threads read the same old number.
  ( ) The compiler refuses it | It says nothing.
  ( ) The number gets too large | It gets too small, if anything.
choose: What does an atomic promise?
  ( ) That lane 0 goes first | The order stays open.
  ( ) That it is fast | At one counter, there is a queue.
  (x) That no count gets lost | Yes. No more, and no less.
choose: Why does only one thread of each block go to the counter?
  ( ) The others are not allowed to | They are allowed.
  (x) Fewer threads queue at one place | Yes. The team has added up its part before.
  ( ) An atomic works only at place 0 | It works for any thread.
```

## A whole team in ten passes {#mas.block-sum}

Folding works for a bench. A team may have 256 people, and notes do not leave the bench. But there is the tub, and everybody in the team can reach it. So put the numbers in the tub, and fold that:

```cuda item id=team-sum
__global__ void team_sum(
    int* mail) {
  __shared__ int tub[8];
  int place = threadIdx.x;
  tub[place] = mail[place];
  __syncthreads();

  int half_way = blockDim.x / 2;
  while (half_way > 0) {
    if (place < half_way) {
      int far = place + half_way;
      tub[place] += tub[far];
    }
    __syncthreads();
    half_way /= 2;
  }
  if (place == 0) {
    mail[0] = tub[0];
  }
}
```

This one is for a team of eight. First, everybody puts one number in the tub. Then the lower half of the team reaches over to the upper half, and adds what lies there. The upper half has the round off. Next time, `half_way` is only half as big, and more people have a rest. The [[tree-reduction|tree reduction]] has its name from the drawing: many twigs, fewer branches, one trunk.

```widget scene id=halves
title: Three passes for eight places
step: The tub is full. Place 0 has put in a 1, place 1 a 2, and so on up to 8.
  grid tub 1x8 on=0-7
step: Half way is 4. Places 0 to 3 add what lies 4 further on.
  grid tub 1x8 on=0-3 seen=4-7
  lane place_0 "1 + 5 = 6"
  lane place_1 "2 + 6 = 8"
  lane place_2 "3 + 7 = 10"
  lane place_3 "4 + 8 = 12"
step: Everybody waits, even those who had nothing to do.
  grid tub 1x8 on=0-7
  lane everybody "__syncthreads" wait
step: Half way is 2.
  grid tub 1x8 on=0,1 seen=2,3
  lane place_0 "6 + 10 = 16"
  lane place_1 "8 + 12 = 20"
step: Wait again. Half way is 1, and place 0 works alone.
  grid tub 1x8 on=0 seen=1
  lane place_0 "16 + 20 = 36"
step: Place 0 has the sum. It takes it to the wall.
  grid tub 1x8 on=0
  box sum int 36 new
```

Here is that very night. The numbers are 1 to 8, and an ordinary processor did the work:

```cuda body id=try-the-team uses=team-sum
int* mail;
int bytes = 8 * sizeof(int);
cudaMallocManaged(&mail, bytes);
for (int k = 0; k < 8; ++k) {
  mail[k] = k + 1;
}
team_sum<<<1, 8>>>(mail);
cudaDeviceSynchronize();
std::cout << mail[0];
cudaFree(mail);
```

```output
36
```

How long does it take? Twice as many people need only one pass more. A team of 256 needs 8, and one of 1024 is done in ten. That is the largest team there is.

The halving has to come out even, so the team must have 2, 4, 8, 16 and so on places. With 100, some numbers would be left out. And in a task you may read `unsigned int` for the half. That is the type of `blockDim.x`.

### Where the barrier stands

Each pass reads what the last one wrote. So everybody has to wait between two passes, even the people who are resting.

```widget spot id=some-of-us
title: Waiting for the others
prompt: h is the half way mark. Which line may keep the team waiting forever?
given:
  __shared__ int tub[8];
  int place = threadIdx.x;
  int h = 4;
code:
  while (h > 0) {
    if (place < h) {
      tub[place] += tub[place + h];
    }
    if (place < h) __syncthreads();
    h /= 2;
  }
answer: 5
because: danger
fixed: __syncthreads();
why: The upper half never gets to this barrier.
why 3: Nobody writes there in this pass.
```

```widget predict id=passes-for-256
title: Count the passes
prompt: A team of 256. What does this print?
code:
  int passes = 0;
  int h = 256 / 2;
  while (h > 0) {
    ++passes;
    h /= 2;
  }
  std::cout << passes;
option: 128
  why: That is the half way mark of the first pass.
option: 7
  why: The pass with h at 1 counts too.
option: 8 (x)
  why: Yes. 128, 64, 32, 16, 8, 4, 2, 1.
```

You can now add up a whole team without leaving the tub. <<qid:cuda_mas_03>> asks for the loop.

```checkpoint
predict: How many passes does a team of 64 need?
  code:
    int passes = 0;
    for (int h = 32; h > 0; h /= 2) {
      ++passes;
    }
    std::cout << passes;
  answer: 6
  why: 32, 16, 8, 4, 2 and 1.
choose: Where does the sum end up?
  (x) At place 0 of the tub | Yes. Every pass folds towards it.
  ( ) At the last place | The numbers go the other way.
  ( ) In every place | The others hold leftovers.
choose: Why does every pass end in a barrier?
  ( ) So that the next team can begin | A barrier knows only its own team.
  ( ) To empty the tub | It stays full.
  (x) The next pass reads what this one wrote | Yes. So it has to be there.
```

## Half the room {#mas.half}

Nobody weighs a letter to seven digits. A `float` keeps about that many, and takes 4 bytes for it. For a lot of work, that is more than you need.

A number with [[half-precision|half precision]] takes 2 bytes. Its type is `__half`, and `half` for short. Twice as many fit in the same memory, and twice as many on every trolley.

```cuda body id=down-and-back
__half tiny = __float2half(2.5f);
float again = __half2float(tiny);
```

Read the 2 in the names as "to": float to half, half to float. In a program of your own, the header `<cuda_fp16.h>` brings the type and both functions.

```widget scene id=two-in-one
title: The room of one float
step: One float fills 4 bytes.
  meter float 4/4
step: A half fills 2 of them.
  meter half 2/4
step: So there is room for a second one.
  meter two_halves 4/4 new
```

### What you give up

You give up digits. A half keeps about three. From 2048 to 4096, it can hold only every second whole number, so 2049 turns into 2048.

You also give up range. The largest half is 65504. Much above that, all it can say is: infinitely many. That happens faster than you think, for example in a long sum.

So store in halves, and add up in `float`. That is a common way to work. Where small mistakes do no harm, as in pictures or in the numbers of a neural network, half is often enough.

```widget predict id=thousand-halves
title: A thousand of them
prompt: How many bytes do 1000 halves take?
code:
  int each = 2;
  std::cout << 1000 * each;
option: 2000 (x)
  why: Yes. As floats, they would take 4000.
option: 500
  why: Half precision, not half a byte.
option: 4000
  why: That is what floats would take.
```

```widget cell id=back-to-full
title: Back to full size
task: A __half called tiny is given. Make a float called grams from it, with the function for that.
ctx: fn __global__ void _q(__half tiny)
start: float grams =
key: float grams = __half2float(tiny);
accept: auto grams = __half2float(tiny);
accept: float grams = (float)__half2float(tiny);
accept: float grams; grams = __half2float(tiny);
reject: float grams = __float2half(tiny); => structure mismatch
reject: float grams = tiny; => structure mismatch
reject: float grams = tiny * 2; => structure mismatch
reject: float grams = __half2float(tiny) => missing `;`
coach: __float2half => That one goes the other way.
coach: __halftofloat|__half_2_float|__half2Float => Letter for letter: __half2float
coach: tiny\s*\*|\*\s*tiny => It is the same number, only in another type.
coach: =\s*(\(float\)\s*)?tiny\s*;?\s*$ => Name the function here.
coach: \)\s*$ => One mark is missing at the very end.
miss: Fill this in: float grams = function(tiny);
hint: Its name begins where you are: half.
says: All four bytes are back. The lost digits are not.
```

You can now store numbers in half the room, and say what it costs. <<qid:cuda_mas_08>> asks for one such number.

```checkpoint
choose: What do you give up with `__half`?
  (x) Digits and range | Yes. About three digits, and no number above 65504.
  ( ) The minus sign | It is still there.
  ( ) The digits behind the point | 2.5 fits very well.
choose: Which function makes a half from a float?
  ( ) `__half2float` | That one goes back.
  (x) `__float2half` | Yes. Float to half.
  ( ) `sizeof` | That counts bytes.
choose: You store 2049 in a `__half`. What do you get back?
  (x) 2048 | Yes. From 2048 to 4096, only every second whole number fits.
  ( ) 2049 | That one falls between two halves.
  ( ) 65504 | That is the largest half.
```

## The machine that does tiles {#mas.tensor-cores}

Most newer halls have a machine with a glass lid in every room. It does one job. You put in two tiles of numbers, and it multiplies them as matrices. You know that job from chapter 4: orders times prices, row by column.

This machine is called a [[tensor-core|tensor core]]. For this one job it is far quicker than sorters with pencils. A whole bench feeds it together. Neural networks are full of such sums, and that is why it was built.

In CUDA you reach it through a set of tools called WMMA, from the header `<mma.h>`. Their names begin with `nvcuda::wmma::`. The line `using namespace nvcuda;` at the top of a file saves you the first part, and we leave it out here as well.

### A tile on many knees

Before the machine takes a tile, the tile lies on a bench. No lane holds all of it. Each has some of the numbers on its knees, and the bench as a whole has them all. Such a variable is a [[wmma-fragment|WMMA fragment]].

```widget anatomy id=right-tile
code:
  wmma::fragment<wmma::matrix_b,
    16, 16, 16, half,
    wmma::col_major> right;
piece: wmma::fragment< | what it is | A tile, spread over a bench.
piece: wmma::matrix_b, | its part | The right one of two. matrix_a is the left one.
piece: 16, 16, 16, | three sizes | Rows and columns of the result, and the length of each bill.
piece: half, | the elements | The type of each number.
piece: wmma::col_major> | the order | Column after column. The other choice is row_major.
piece: right; | the name | At last.
```

That is the longest type in this book. The [[angle-brackets|angle brackets]] make it so long. Between `<` and `>` stand types and sizes, and together they choose what kind of thing you get. Other sizes make another type.

### The tile that collects

A third tile collects the result. Its part is called [[accumulator-fragment|accumulator]]:

```cuda body id=collecting-tile
wmma::fragment<wmma::accumulator,
    16, 16, 16, half> sums;
```

It names no order at the end. It only gets one when it is written to memory. And like a new tub, it holds nothing that you can count on. `wmma::fill_fragment(sums, 0.0f)` puts the same value in every place, here a zero.

Why fill it? Because the machine does not only multiply. It adds the product to what is there.

```widget scene id=machine
title: Follow one number
step: One place of the collecting tile. It holds a 1.
  box sums_here float 1
step: For this place, row (1, 2) meets column (3, 4).
  box sums_here float 1
  expr 1 * 3 + 2 * 4 = {11}
step: The machine adds the 11 to the 1.
  box sums_here float 12 write
step: The same happens in all 256 places.
  box sums_here float 12
  lane machine "16 x 16 places"
```

```widget spot id=which-knees
title: Whose knees?
prompt: Which line does the compiler refuse?
given:
  wmma::fragment<wmma::accumulator,
    16, 16, 16, float> sums;
code:
  wmma::fill_fragment(sums, 2.0f);
  sums[5] = 0.0f;
answer: 2
why: A fragment is no row, so it has no slot 5.
```

```widget cell id=a-clean-start
title: Ones to begin with
given:
  wmma::fragment<wmma::accumulator,
    16, 16, 16, half> sums;
task: Put 1.0f in every place of sums.
ctx: fn __device__ void _q(wmma::fragment<wmma::accumulator, 16, 16, 16, half>& sums)
start: wmma::
key: wmma::fill_fragment(sums, 1.0f);
accept: wmma::fill_fragment(sums, 1.0);
accept: wmma::fill_fragment(sums, 1);
accept: wmma::fill_fragment(sums, __float2half(1.0f));
accept: wmma::fill_fragment(sums, half(1.0f));
accept: wmma::fill_fragment(sums, (half)1.0f);
accept: nvcuda::wmma::fill_fragment(sums, 1.0f);
reject: wmma::fill_fragment(1.0f, sums); => structure mismatch
reject: wmma::fill_fragment(sums, 0.0f); => structure mismatch
reject: wmma::fill_fragment(sums, 1.0f) => missing `;`
reject: sums = 1.0f; => structure mismatch
coach: fragment\s*\(\s*1 => First the tile, then the value.
coach: 0\.0 => The task wants ones.
coach: ^\s*sums.*= => No = here. One call fills it.
coach: \)\s*$ => One mark is missing at the very end.
miss: Fill this in: wmma::fill_fragment(tile, value);
hint: The call for zeros stands above.
says: 256 ones, on 32 pairs of knees.
```

You can now read the longest type in CUDA, and get the third tile ready. <<qid:cuda_mas_04>> asks for a left tile, <<qid:cuda_mas_05>> for one that collects.

```checkpoint
choose: What does the first word between the angle brackets say?
  ( ) How big the tile is | Those are the three numbers.
  (x) Which part the tile plays | Yes. Left, right, or the one that collects.
  ( ) Which lane holds it | The whole bench does.
choose: Which fragment collects the result?
  (x) `wmma::accumulator` | Yes. The products are added up there.
  ( ) `wmma::matrix_a` | That is the left one.
  ( ) `wmma::matrix_b` | That is the right one.
choose: Which thread holds element 5 of a fragment?
  ( ) Lane 5 | It may, or it may not.
  ( ) Lane 0 | It has only some of them, like all others.
  (x) CUDA does not say | Yes. So fill, load and store the tile as a whole.
```

## Load, multiply, store {#mas.mma}

Three tiles are ready to be used, and the machine hums. Four steps are left. Fill the tile that collects. Load the other two. Let the machine multiply and add. Then store the result in memory.

```cuda item id=one-tile
__global__ void one_tile(
    const __half* a_tile,
    const __half* b_tile,
    __half* out_tile) {
  wmma::fragment<wmma::matrix_a,
      16, 16, 16, __half,
      wmma::col_major> left;
  wmma::fragment<wmma::matrix_b,
      16, 16, 16, __half,
      wmma::row_major> right;
  wmma::fragment<
      wmma::accumulator,
      16, 16, 16, __half>
      sums, next;
  wmma::fill_fragment(sums, 0.0f);

  wmma::load_matrix_sync(
      left, a_tile, 16);
  wmma::load_matrix_sync(
      right, b_tile, 16);
  wmma::mma_sync(
      next, left, right, sums);
  wmma::store_matrix_sync(
      out_tile, next, 16,
      wmma::mem_row_major);
}
```

Do not let the length scare you. Half of it is types. Read the calls below the empty line, and you have the story: load, load, multiply, store. (The types come from the last section, and `sums, next` makes two boxes in one line.)

[[mma-sync|mma_sync]] gets four tiles. The first one is where the result goes. Then come the left and the right one. The last one is added to the product. In short: `next` is `left` times `right`, plus `sums`.

[[tile-load-store|Load and store]] carry a tile between memory and the knees of the bench. Memory is one long row, so both want to know two things. Which way does the tile lie there? And how far is it from one line of it to the next?

Take the right tile. It is `row_major`, so it lies row after row. The 16 says that the next row starts 16 elements further on. If the tile is cut from a big sheet, that is the width of the sheet, not of the tile. The machine is fussy about it. For halves that width has to be a multiple of 8, and a tile has to start at an address that is a multiple of 32 bytes.

The left tile is `col_major`, only to show you the other way. There the 16 leads from one column to the next. Which of the two you write depends on how your numbers lie, and on nothing else.

```widget scene id=four-steps
title: Four steps for one tile
step: Fill: sums gets zeros.
  tile left "?"
  tile right "?"
  tile sums "zeros" new
  tile next "?"
step: Load: two tiles come from memory.
  tile left "a tile" new
  tile right "a tile" new
  tile sums "zeros"
  tile next "?"
step: Multiply and add. The result goes in next.
  tile left "a tile" read
  tile right "a tile" read
  tile sums "zeros" read
  tile next "the result" new
step: Store: next goes to memory.
  tile left "a tile"
  tile right "a tile"
  tile sums "zeros"
  tile next "the result" read
step: One tile is done. The next one can come.
  tile out_tile "the result"
```

The calls that load, multiply and store end in `_sync`, and that is a word to the whole bench. Every lane has to make them. So no `if` around them that lets only some lanes through.

This kernel does one tile. A big matrix is cut into many, and each bench gets its own. The products that belong to the same place are added up, one after the other. For that, you hand in the last result where `sums` stands here.

```widget spot id=wrong-tile
title: The wrong tile
prompt: The product should land in out_tile. Which line is wrong?
given:
  __half* out_tile = nullptr;
  wmma::fragment<wmma::matrix_a,
    16, 16, 16, __half,
    wmma::col_major> left;
  wmma::fragment<wmma::matrix_b,
    16, 16, 16, __half,
    wmma::row_major> right;
  wmma::fragment<wmma::accumulator,
    16, 16, 16, __half> sums, next;
code:
  wmma::mma_sync(
    next, left, right, sums);
  wmma::store_matrix_sync(
    out_tile, sums, 16,
    wmma::mem_row_major);
answer: 4
because: danger
fixed: out_tile, next, 16,
why: The product is in next.
```

```widget cell id=write-it-down
title: Write it down
given:
  wmma::fragment<wmma::accumulator,
    16, 16, 16, float> sums;
task: Store sums in the memory that float* out_tile leads to. The rows there are 16 elements apart, and they lie row after row.
ctx: fn __device__ void _q(float* out_tile, wmma::fragment<wmma::accumulator, 16, 16, 16, float>& sums)
start: wmma::store_matrix_sync(
key:
  wmma::store_matrix_sync(
      out_tile, sums, 16,
      wmma::mem_row_major);
accept: nvcuda::wmma::store_matrix_sync(out_tile, sums, 16, nvcuda::wmma::mem_row_major);
accept: nvcuda::wmma::store_matrix_sync(out_tile, sums, 16, wmma::mem_row_major);
accept: wmma::store_matrix_sync(&out_tile[0], sums, 16, wmma::mem_row_major);
reject: wmma::store_matrix_sync(sums, out_tile, 16, wmma::mem_row_major); => structure mismatch
reject: wmma::store_matrix_sync(out_tile, sums, 16, wmma::row_major); => structure mismatch
reject: wmma::store_matrix_sync(out_tile, sums, 16); => structure mismatch
reject: wmma::load_matrix_sync(sums, out_tile, 16); => structure mismatch
reject: wmma::store_matrix_sync(out_tile, sums, wmma::mem_row_major); => structure mismatch
reject: wmma::store_matrix_sync(out_tile, sums, 16, wmma::mem_row_major) => missing `;`
coach: load_matrix => That way leads from memory to the bench.
coach: \(\s*sums => Where to comes first.
coach: ^\s*out_tile => A whole tile needs the call.
coach: wmma::row_major => For memory: wmma::mem_row_major.
coach: col_major => The task says row after row.
coach: ,\s*mem_ => wmma:: goes in front of it, too.
coach: ^(?=[\s\S]*store)(?![\s\S]*\b16) => How far apart are the rows?
coach: ^(?![\s\S]*mem_row_major) => And the order: wmma::mem_row_major
coach: \)\s*$ => One mark is missing at the very end.
miss: Four parts: where to, which tile, how far apart, which order.
hint: one_tile stores next.
says: 256 numbers, written down in one go.
```

You can now send a tile through the machine. <<qid:cuda_mas_06>> asks for the step in the middle.

```checkpoint
choose: What does `mma_sync` add to the product?
  ( ) Nothing, it only multiplies | It always adds a tile.
  (x) The tile you hand it last | Yes. Zeros leave the bare product.
  ( ) The left tile once more | That one is multiplied.
choose: Who has to call it?
  ( ) Place 0 of the team | One pair of knees is not enough.
  (x) All lanes of the warp | Yes, every one of them.
  ( ) The host | The machine is in the hall.
choose: You load a `row_major` tile. What does the last number say?
  ( ) How many rows the tile has | That stands in its type.
  ( ) How many bytes to load | It counts elements, not bytes.
  (x) How far it is from row to row in memory | Yes. In elements, from start to start.
```

## Is it the sums or the trolley? {#mas.counting}

A kernel is slow. Somebody says: "It has too much to calculate." Somebody else says: "No, it waits for the trolley." Mr Penhaligon says nothing. He counts. Both of them may be right, on different nights, and the cure is not the same.

### Count the sums

One multiplication or one addition of decimal numbers is a [[flop|FLOP]], short for floating-point operation. This loop works out a bill:

```cuda item id=one-bill
__device__ float one_bill(
    const float* price,
    const float* count, int n) {
  float bill = 0;
  for (int k = 0; k < n; ++k) {
    bill += price[k] * count[k];
  }
  return bill;
}
```

```widget predict id=bill-flops
title: Five rounds
prompt: The loop goes round 5 times. How many FLOPs is that?
code:
  int rounds = 5;
  std::cout << rounds * (1 + 1);
option: 5
  why: The += adds as well.
option: 7
  why: Each round does both sums.
option: 10 (x)
  why: Yes. Two in each round.
```

### Count them in the right box

These numbers get big. The largest `int` is a little over 2.1 billion. Take two square matrices with n rows each. Their product has n times n results, and each is a bill with n lines. With n at 1100, those are 1.3 billion lines, and twice as many FLOPs. That is too much for an `int`.

If a sum goes beyond the largest `int`, we speak of [[integer-overflow|integer overflow]]. Then C++ promises nothing, and as a rule nobody warns you.

A `double` as the box on the left does not help. C++ works out the right side first, and `int` times `int` stays an `int`. So let such a sum start with a decimal number:

```cuda body id=weigh-a-sheet
int n = 60000;
double kilos = 0.5 * n * n;
```

`0.5 * n` is a `double`, and from there on everything is.

```widget spot id=too-many-parcels
title: A mountain of parcels
prompt: A cube of parcels, 1000 each way. Each weighs 5 grams. Which line goes wrong?
code:
  int n = 1000;
  double side = 0.3 * n;
  double grams = 5 * n * n * n;
answer: 3
because: danger
fixed: double grams = 5.0 * n * n * n;
why: 5 billion, and all of it is worked out as int.
why 2: 0.3 is a decimal number.
```

```widget cell id=big-table
title: A very big sheet
task: A sheet has n rows and n columns of doubles, 8 bytes each. In one statement, make a double called bytes: the size of the sheet. With n at 100000, nothing may overflow.
ctx: fn void _q(int n)
start: double bytes =
key: double bytes = 8.0 * n * n;
accept: double bytes = n * 8.0 * n;
accept: double bytes = 8.0 * (double)n * n;
accept: double bytes = (double)n * n * 8;
accept: double bytes = (double)n * n * sizeof(double);
accept: double bytes = static_cast<double>(n) * n * 8;
accept: double bytes = static_cast<double>(n) * n * sizeof(double);
accept: double bytes = sizeof(double) * n * n;
accept: double bytes = sizeof(double) * (double)n * n;
accept: double bytes = 8.0 * static_cast<double>(n) * n;
accept: double bytes = 8 * (long long)n * n;
accept: double bytes = (long long)n * n * sizeof(double);
accept: double bytes = 8.0 * n * (double)n;
accept: double bytes = 8 * n * (double)n;
accept: double bytes = 1.0 * n * n * 8;
accept: double bytes = 1.0 * n * n * sizeof(double);
accept: auto bytes = 8.0 * n * n;
accept: double bytes = 8.0 * (double)n * (double)n;
accept: double bytes = (double)n * (double)n * 8;
accept: double bytes = (double)n * (double)n * 8.0;
accept: double bytes = double(n) * n * 8;
accept: double bytes = double(n) * double(n) * 8;
accept: double bytes = 8.0 * n * double(n);
accept: double bytes = 8 * double(n) * n;
accept: double bytes = (double)8 * n * n;
accept: double bytes = 8LL * n * n;
accept: double bytes = 8ll * n * n;
accept: double bytes = (long long)n * n * 8;
accept: double bytes = (long long)8 * n * n;
accept: double bytes = (size_t)8 * n * n;
accept: double bytes = 8 * 1.0 * n * n;
accept: double bytes = static_cast<double>(n) * static_cast<double>(n) * 8;
accept: double bytes = static_cast<double>(n) * static_cast<double>(n) * 8.0;
accept: double bytes = 8.0f * (double)n * n;
accept: double bytes = 8.0f * (double)n * (double)n;
accept: double bytes = 8.0f * double(n) * n;
accept: double bytes = 8.0f * static_cast<double>(n) * n;
accept: double bytes = (double)n * n * 8.0f;
accept: double bytes = (double)n * 8.0f * n;
accept: double bytes = 8.0f * double(n) * double(n);
accept: double bytes = 8.0f * static_cast<double>(n) * static_cast<double>(n);
accept: double bytes = (double)n * (double)n * 8.0f;
accept: double bytes = double(n) * n * 8.0f;
accept: double bytes = static_cast<double>(n) * n * 8.0f;
accept: double bytes = 1.0 * n * n * 8.0f;
accept: double bytes = 8.0f * 1.0 * n * n;
accept: double bytes = (double)8.0f * n * n;
accept: double bytes = (double)n * n * (float)8;
accept: double bytes = 8.0 * double(n) * double(n);
accept: double bytes = 8.0 * static_cast<double>(n) * static_cast<double>(n);
reject: double bytes = 8 * n * n; => structure mismatch
reject: double bytes = 8.0f * n * n; => structure mismatch
reject: double bytes = (float)n * n * 8; => structure mismatch
reject: double bytes = n * n * 8.0; => structure mismatch
reject: double bytes = n * n * sizeof(double); => structure mismatch
reject: int bytes = 8.0 * n * n; => structure mismatch
reject: double bytes = 8.0 * n; => structure mismatch
reject: double bytes = 8.0 * n * n => missing `;`
reject: double bytes = 4.0 * n * n; => structure mismatch
reject: double bytes = 8.0 * (n * n); => structure mismatch
reject: double bytes = n * 8 * n; => structure mismatch
reject: double bytes = (double)(8 * n * n); => structure mismatch
coach: ^\s*(int|float)\b => The task wants a double.
coach: 8,0 => C++ wants a point: 8.0
coach: (=|\()\s*(8\s*\*\s*n|n\s*\*\s*8)\s*\*\s*n\b => All of it is int here. Start with 8.0.
coach: (=|\()\s*n\s*\*\s*n\b => n * n comes first here, and that is an int.
coach: \d\.?\d*[fF]\b|\(\s*float\s*\)|<\s*float\s*>|\bfloat\s*\( => A float keeps only about seven digits, too few for some sheets. Use a double.
coach: \b4(\.0)?\b => A double has 8 bytes.
coach: =\s*8\.0\s*\*\s*n\s*;?\s*$ => That is one row only.
coach: [n0-9)]\s*$ => One mark is missing at the very end.
miss: Like this: double bytes = 8.0 * rows * columns;
hint: It is built like kilos.
says: With 100000, that is 80 billion bytes.
```

### Compare the two

Now count the bytes that have to come from memory as well, and compare. That is the [[work-per-byte|work per byte]]. Is there much to calculate for each byte? Then the benches set the pace. Is there little? Then everybody waits for the trolley.

```widget scene id=two-limits
title: Who sets the pace?
step: Two rows are added. Much to carry, little to calculate.
  meter trolley 10/10
  meter benches 2/10
step: Now each letter needs half the bytes. The trolley is as full as before, but it feeds twice as much work.
  meter trolley 10/10
  meter benches 4/10 new
step: Two big matrices. Little to carry, much to calculate.
  meter trolley 2/10
  meter benches 10/10
step: Here the machine for tiles helps.
  meter trolley 2/10
  meter benches 10/10 new
```

### Measure first

Counting tells you what to expect. A tool tells you what happens. Looking where the time goes is called [[profiling]], and the tool is a profiler. NVIDIA has two free tools for it: Nsight Systems shows the whole evening, and Nsight Compute one single kernel. Then work on the slowest part, and only on that. A quick kernel made twice as quick is still a quick kernel.

You can now say what holds a kernel up, and prove it with numbers. <<qid:cuda_mas_07>> counts the work of a whole matrix product.

```checkpoint
choose: A sum of `int`s goes above the largest `int`. What does C++ promise?
  ( ) It carries on in a double | The type stays.
  (x) Nothing | Yes. It is undefined behaviour.
  ( ) It stops at the largest int | Nobody stops it there.
choose: Your program is slow. What do you do first?
  (x) Measure where the time goes | Yes. Mr Penhaligon is proud of you.
  ( ) Rewrite the longest kernel | Long code need not be slow code.
  ( ) Buy a bigger GPU | You may wait for its trolley, too.
choose: A kernel waits for memory most of the time. What helps?
  ( ) Quicker sorters | They are idle already.
  ( ) Fewer FLOPs | It does not wait for them.
  (x) Fewer bytes to move | Yes. The trolley sets the pace.
```

## Recap, and what this book left out {#mas.recap}

The windows are turning grey.

- Lanes of one warp can read each other: <<sec:cuda:mas.shuffles|Passing notes along the bench>>.
- An atomic loses no count: <<sec:cuda:mas.atomics|One counter on the wall>>.
- A `__half` takes 2 bytes: <<sec:cuda:mas.half|Half the room>>.
- Tensor cores multiply tiles, and add: <<sec:cuda:mas.mma|Load, multiply, store>>.
- Measure, then change something: <<sec:cuda:mas.counting|Is it the sums or the trolley?>>

The Master tier has ten questions, from <<qid:cuda_mas_01>> on.

Not here: several GPUs, textures and surfaces, Thrust and CUB, cooperative groups, MIG, graphs, linking device code, and older GPUs. You can look them up now.

What comes next is a real GPU. This book never touched one, so yours will surprise you. Start small, check for errors, measure.

Mrs Quill switches off her lamp. In the very last slot lies a letter, and it is for Barnaby. The dog slept through everything. Good night. You were good company.
