## How big is the whiteboard? {#int.lds-budget}

Tim has filled the whiteboard of his stand, and now he writes on the wall. How much fits on a board?

On `gfx942`, one block may use up to 64 KiB of LDS. A KiB is 1,024 bytes, so that is 65,536 bytes. This is your [[lds-budget|LDS budget]]. Divide it by the bytes of one number, and you know what fits. (AMD's papers call a block a workgroup.)

```hip item id=quarter-board
__global__ void quarter() {
  __shared__ float board[4096];
  board[threadIdx.x] = 1;
}
```

That row takes 4096 times 4 bytes, which is 16 KiB.

```widget scene id=sixty-four-k
title: Rows of 4096 floats
step: One row takes 16 KiB.
  meter "LDS in KiB" 16/64
step: Two rows take half of the budget.
  meter "LDS in KiB" 32/64
step: Four rows, and the board is full. A fifth one does not fit.
  meter "LDS in KiB" 64/64
  tile "row five" "16 KiB too many" new
```

You know `double` from the C++ book: like a `float`, with more digits. It takes 8 bytes. How many of those fill the board? Try to get to 65536.

```widget cell id=doubles
title: Doubles on the board
code:
  int n = {{n:int 1..9999=1000}};
  std::cout
      << n * sizeof(double);
output: {{n * 8}}
```

### A fixed size

The compiler lays out the board while it builds the kernel. So it wants a [[constant-size|fixed number]] in the brackets, or a sum of fixed numbers. What the kernel gets at the launch is not fixed, and neither is `warpSize`.

```widget spot id=size-too-late
prompt: Which line does the compiler refuse?
code:
  __global__ void tally(int n) {
    __shared__ int few[64];
    __shared__ int many[n];
    few[0] = n;
  }
answer: 3
why: n is known at the launch, and the compiler wants it now.
```

If a fixed row is too big, the compiler stops when it builds the code for the GPU. A row of 80 KiB gets "local memory (81920) exceeds limit (65536)". If you order too much at the launch, the launch fails.

### One place for each wave

Say each wave writes one result on the board. How long must that row be? The number of waves depends on the GPU, but the size has to be fixed. So count for [[narrowest-wave|the smallest waves]], those of 32. A block of 320 threads has 5 waves here, and 10 at the Shed. So give the row 10 places. Five stay empty here, and nobody writes on the wall.

You can now work out what fits on the board. <<qid:hip_int_01>> and <<qid:hip_int_02>> ask for two such rows.

```checkpoint
predict: How many doubles fit into 64 KiB?
  code:
    std::cout << 64 * 1024
               / sizeof(double);
  answer: 8192
  why: 65536 bytes, and 8 for each double.
  miss: 64 times 1024, divided by 8.
choose: A block has 128 threads. The row needs a place for each wave, on GPUs with waves of 64 and of 32. How many places?
  ( ) 2 | That is enough for waves of 64. With waves of 32, somebody writes past the end.
  (x) 4 | Yes. That is the count for the smaller waves.
  ( ) 128 | One for each thread. It works, and most of it stays empty.
choose: Why does the compiler refuse `[blockDim.x / warpSize]` as the size of such a row?
  (x) It does not know the number while it builds | Yes. The size has to be fixed by then.
  ( ) A division is not allowed there | With two plain numbers, it is fine.
  ( ) The row would be too big | It would be tiny.
```

## Your neighbour's card {#int.shuffles}

"Psst. What have you got?" On a bench, that is no trouble. You look at the card of the fan two places on.

The boxes of a kernel belong to one thread, and nobody else can look in. A [[lane-shuffle|shuffle]] is the exception. It lets a lane read a box of another lane in the same wave, and no board is needed.

```hip item id=two-along
__global__ void look_along(
    const int* cards, int* gaps) {
  int place = threadIdx.x;
  int card = cards[place];
  int other =
      __shfl_down(card, 2);
  gaps[place] = other - card;
}
```

`shfl` is short for shuffle. [[shuffle-down|__shfl_down]] gets a value and a distance. Each lane receives the value of the lane that many places further on. The values move down, to smaller lane numbers.

Who sits near the end has nobody two places on. Such a lane gets its own value back. So it is no error, and it is no zero either.

```widget scene id=pass-it-down
title: Two places on
step: Four lanes here, 64 on our GPU. Each holds a card.
  row card 5 8 2 9
step: Lane 0 reads from lane 2, and lane 1 from lane 3.
  row card 5 8 2!read 9!read
  row other 2!new 9!new ? ?
step: Lanes 2 and 3 have nobody two places on. They get their own.
  row card 5 8 2!read 9!read
  row other 2 9 2!new 9!new
step: And __shfl(card, 3) gives everybody the card of lane 3.
  row card 5 8 2 9!read
  row all 9!new 9!new 9!new 9!new
```

That last one is a [[lane-broadcast|broadcast]]. `__shfl` gets a value and the number of a lane, and the whole wave hears that lane. Nothing happens to your own box. Store what comes back, or it is lost.

### Where a shuffle ends

A shuffle stays inside its wave. Behind lane 63 the next bench begins, and a shuffle cannot see it. You can also make the groups smaller, with a third number, the [[shuffle-width|width]]. With `__shfl_down(card, 1, 8)`, every eight lanes are a group of their own, and lane 7 keeps its card. Leave the width out, and the group is the whole wave.

All lanes have to come to the call. A lane that sits out has nothing to hand over, and nobody promises what you read from it. So keep a shuffle out of an `if`.

```widget spot id=said-and-lost
prompt: All lanes should get the number of lane 0. One line does nothing. Which one?
given: int* out = nullptr;
code:
  int place = threadIdx.x;
  int first = 10 * place;
  __shfl(first, 0);
  out[place] = first;
answer: 3
why: The number comes back, and nobody stores it.
because: danger
fixed: first = __shfl(first, 0);
```

```widget cell id=next-card
task: Each lane has an int card. In one line, make an int next_card with the card of the next lane.
given: int card;
ctx: fn __global__ void _q(int card)
key:
  int next_card =
      __shfl_down(card, 1);
accept: int next_card = __shfl_down(card, 1, warpSize);
accept: int next_card = __shfl_down_sync(__activemask(), card, 1);
accept: int next_card = __shfl_down_sync(~0ull, card, 1);
accept: int next_card; next_card = __shfl_down(card, 1);
accept: auto next_card = __shfl_down(card, 1);
reject: int next_card = __shfl_up(card, 1); => structure mismatch
reject: int next_card = __shfl(card, 1); => structure mismatch
reject: int next_card = __shfl_down(card); => structure mismatch
reject: int next_card = __shfl_down(1, card); => structure mismatch
reject: int next_card = __shfl_down(card, 1) => missing `;`
coach: ^(?![\s\S]*\bnext_card\b) => Letter for letter: next_card
coach: _up => Up brings the card of the lane before you.
coach: __shfl\s*\([^,]*,\s*1\s*\) => That reads lane 1, whoever asks.
coach: (^|[^_])_?shfl => Two underscores in front: __shfl
coach: \(\s*1 => First the value, then the distance.
coach: ^\s*next_card => Its type comes first.
coach: ^\s*(unsigned|long|float|double)\b => Make it an int.
coach: [^;]\s*$ => One mark is missing at the very end.
miss: The call that reads further on: the value, then how far.
```

You can now read a value from another lane, and send one to all. That is <<qid:hip_int_09>>.

```checkpoint
predict: These are the cards of lanes 0 to 7. They all call `__shfl_down(card, 3, 8)`. What does lane 6 get?
  code:
    int cards[8] = {10, 11, 12, 13,
                    14, 15, 16, 17};
    int from = 6 + 3;
    if (from > 7) { from = 6; }
    std::cout << cards[from];
  answer: 16
  why: The 8 makes these eight a group. Nobody in it sits three places on from lane 6, so it gets its own card back.
  miss: Does the group of eight go that far?
choose: What does `__shfl(v, 0)` give to each lane?
  ( ) Its own value | Only lane 0 gets its own.
  (x) The value of lane 0 | Yes. All of them read the same lane.
  ( ) Zero | The 0 is the number of a lane.
choose: Whose values can a shuffle reach?
  (x) Those of its own wave | Yes. There it ends.
  ( ) Those of the whole block | For that, the block has its board.
  ( ) Those of the next wave, too | The last lanes get their own value back.
```

## Sixty-four numbers, six steps {#int.reduction}

How loud is the whole bench? One fan could walk along it and add up 64 numbers, one after the other. But everybody can add at the same time. Then six steps are enough.

It works by halving. The lower half of the bench adds the numbers of the upper half to its own. Now half of the lanes hold everything. Do it again with half the distance, and again, until one lane holds the lot:

```hip item id=bench-sum
__device__ float bench_sum(
    float roar) {
  for (int far = warpSize / 2;
       far > 0; far /= 2) {
    roar +=
        __shfl_down(roar, far);
  }
  return roar;
}
```

`far` is the distance: 32, 16, 8, 4, 2, 1. After 1 comes 0, since whole numbers drop the rest, and the loop ends. That makes six rounds for 64 lanes.

```widget scene id=halving
title: Eight lanes, three rounds
step: Eight lanes with a number each. All together, that is 36.
  lane "lanes 0 to 3" "1 2 3 4"
  lane "lanes 4 to 7" "5 6 7 8"
step: Distance 4. Lane 0 adds the 5 of lane 4, lane 1 adds the 6 of lane 5, and so on.
  lane "lanes 0 to 3" "6 8 10 12" new
  lane "lanes 4 to 7" "not needed now"
step: Distance 2. Lane 0 makes 6 + 10, and lane 1 makes 8 + 12.
  lane "lanes 0 and 1" "16 20" new
  lane "lanes 2 to 7" "not needed now"
step: Distance 1. Lane 0 makes 16 + 20. That is the sum of all eight.
  lane "lane 0" 36 new
  lane "lanes 1 to 7" "not needed now"
```

Many values become one. That is called a [[shuffle-reduction|reduction]]. In the end only lane 0 has the right sum. The other lanes hold something, but nothing you want.

It needs a full wave in which every lane takes part. In a half-empty one, some would read from a lane that is not there. So give the block a size that is a full number of waves.

### The loudest, and where

"Who is the loudest?" That takes two answers: how loud, and which place. So each lane carries two boxes. In every round it shuffles both, by the same distance. If the other one is louder, it takes both, [[arg-best|the value and its place]]. Take only one, and you praise the wrong fan:

```widget spot id=wrong-fan
title: The wrong fan gets the cup
prompt: One round of the search. Which line forgets something?
given:
  float roar = 0;
  int place = 0;
code:
  float r = __shfl_down(roar, 8);
  int p = __shfl_down(place, 8);
  if (r > roar) {
    roar = r;
  }
answer: 4
why: The new roar came from place p. So place has to change with it.
because: danger
fixed: roar = r; place = p;
```

Both shuffles stand in front of the `if`. You know why: inside, not every lane would come.

You can now add up a wave, and find its best value together with its place. <<qid:hip_int_03>> asks for such a search.

```checkpoint
predict: Waves of 64. What is the first distance?
  code:
    std::cout << 64 / 2;
  answer: 32
  why: The lower half reads from the upper half.
  miss: Half a wave.
choose: Which lane has the whole sum in the end?
  (x) Lane 0 | Yes. The values move down, to lane 0.
  ( ) The last lane | Nobody sends anything up there.
  ( ) All of them | Only lane 0. The others have not heard it yet.
spot: On `gfx942`, this adds up only half of the wave. Which line is to blame?
  given: float roar = 0;
  code:
    int far = 16;
    while (far > 0) {
      roar +=
        __shfl_down(roar, far);
      far /= 2;
    }
  answer: 1
  why: That is half a bench at the Shed. Say warpSize / 2, and it fits everywhere.
  because: danger
  fixed: int far = warpSize / 2;
```

## Asking the bench and the stand {#int.votes}

It has begun to rain, as it does in Ditchwater. "Is anybody wet?" asks Mrs Okonkwo. She does not want names, and no mask either. One hand is enough.

That is `__any_sync`, [[any-vote|a vote with one answer]]:

```hip item id=ask-around
__global__ void ask(int* wet) {
  int before =
      blockIdx.x * blockDim.x;
  int my_card =
      before + threadIdx.x;
  int yes = __any_sync(
      __activemask(),
      my_card == 14);
  if (threadIdx.x == 0) {
    wet[blockIdx.x] = yes != 0;
  }
}
```

```hip body id=two-answers uses=ask-around
int* wet = nullptr;
HIP_CHECK(hipMallocManaged(
    &wet, 2 * sizeof(int)));
ask<<<2, 8>>>(wet);
HIP_CHECK(hipDeviceSynchronize());
std::cout << wet[0] << ' '
          << wet[1];
HIP_CHECK(hipFree(wet));
```

```output
0 1
```

Only the fan with card 14 is wet, and that one sits in block 1. Every lane of that wave hears yes. In block 0, nobody does.

Yes is any number but 0. It need not be 1, and it does not count the hands. So the program compares it with 0. The answer to a comparison goes into an int as 1 for true and 0 for false, and that is what we print. Thread 0 of each block writes it down.

The sister of this call, `__all_sync`, asks whether all say yes. One no, and the answer is 0.

### Who takes part?

A name that ends in `_sync` wants [[mask-argument|a mask first]]. It names the lanes that take part. `__activemask()` says: those that are here. That fits when a wave is not full, as in our blocks of 8, or when some lanes sit out. Shuffles and ballots have a `_sync` form too, with the same mask in front.

### The whole stand

A vote ends where the wave ends. For the block there is a barrier that counts, `__syncthreads_count`. It waits like `__syncthreads()`, and then tells every thread [[counting-barrier|how many threads said yes]]. It is a barrier, so all threads of the block have to come.

```widget scene id=two-questions
title: One block, two questions
step: A block with two waves. Eight lanes in each here. Threads 9, 12 and 14 are wet.
  grid threads 2x8 groups=8 as=wavefront on=9,12,14
step: __any_sync asks each wave. Wave 0 hears no, and wave 1 hears yes.
  grid threads 2x8 groups=8 as=wavefront on=9,12,14
  tile "wave 0" "0" new
  tile "wave 1" "not 0" new
step: __syncthreads_count asks the block. All 16 threads wait for the last one.
  grid threads 2x8 groups=8 as=wavefront on=9,12,14
  tile "both waves" "at the barrier" wait
step: Then all 16 hear the same number.
  grid threads 2x8 groups=8 as=wavefront on=9,12,14
  tile "both waves" 3 new
```

```widget cell id=all-dry
task: Each lane has an int drops. In one line, make an int all_dry with the call that asks for all: do all active lanes have 0 drops?
given: int drops;
ctx: fn __global__ void _q(int drops)
start: int all_dry =
key:
  int all_dry = __all_sync(
      __activemask(), drops == 0);
accept: int all_dry = __all(drops == 0);
accept: int all_dry = !__any_sync(__activemask(), drops != 0);
accept: int all_dry = __all_sync(__activemask(), drops == 0) != 0;
accept: int all_dry = !__any(drops != 0);
accept: int all_dry = !__any(drops);
accept: int all_dry = __any(drops != 0) == 0;
accept: int all_dry = __any(drops) == 0;
accept: int all_dry = __any_sync(__activemask(), drops != 0) == 0;
accept: int all_dry; all_dry = __all_sync(__activemask(), drops == 0);
accept: int all_dry; all_dry = __all(drops == 0);
accept: auto all_dry = __all_sync(__activemask(), drops == 0);
accept: auto all_dry = __all(drops == 0);
reject: int all_dry = __any_sync(__activemask(), drops == 0); => structure mismatch
reject: int all_dry = !__any(drops == 0); => structure mismatch
reject: int all_dry = __any(drops != 0); => structure mismatch
reject: int all_dry = __all_sync(drops == 0); => lane mask is 64-bit
reject: int all_dry = __all_sync(drops == 0, __activemask()); => lane mask is 64-bit
reject: int all_dry = __all_sync(__activemask, drops == 0); => structure mismatch
reject: int all_dry = __all_sync(__activemask(), drops = 0); => structure mismatch
reject: int all_dry = __all_sync(__activemask(), drops == 0) => missing `;`
coach: ~0|0x[fF] => That asks the lanes that sit out, too. __activemask() names those that are here.
coach: ^(?![\s\S]*(!\s*__any|\)\s*==\s*0\s*;|0\s*==\s*__any))[\s\S]*__any => That asks whether one lane says yes. We want all.
coach: activemask\s*(,|\)) => It is a call: __activemask()
coach: __ballot => You can get there from a ballot too. Here, take the call that asks for all.
coach: drops\s*=\s*0 => Two = signs ask, one stores.
coach: _sync\s*\(\s*drops => The mask comes first.
coach: __syncthreads => That asks the whole block. We want the wave.
coach: ^\s*(bool|unsigned|long|float)\b => Make it an int.
coach: [^;]\s*$ => One mark is missing at the very end.
miss: The call that asks for all: the mask, then the question.
```

You can now ask a wave and a block. Try <<qid:hip_int_04>> and <<qid:hip_int_05>>.

```checkpoint
choose: Who answers in `__syncthreads_count`?
  ( ) The lanes of a wave | That would be a ballot, or a vote.
  (x) Every thread of the block | Yes. And all of them wait for the last.
  ( ) Every thread of the launch | This barrier ends where the block ends.
choose: Five lanes say yes. What does `__any_sync` give?
  ( ) 5, always | It does not count.
  (x) Some number that is not 0 | Yes. More than that nobody promises.
  ( ) The mask of the five | That is a ballot.
fill: Ask whether all lanes say yes.
  given: int drops = 0;
  code:
    int calm = [[1]](
        __activemask(), drops < 9);
  blank: __all_sync | the call
  wrong: __any_sync => One lane is enough for that one.
  wrong: __all => That one takes no mask. Its longer name does.
  wrong: all_sync => Two underscores in front.
  why: all for the question, _sync for the mask in front.
```

## Swap with a partner {#int.trades}

In the reduction, only lane 0 knew the sum at the end. The other lanes had gone home with half a story. What if everybody wants to know?

You could broadcast the sum of lane 0 afterwards. Or you do not send the numbers down in the first place. You trade them. In each round every lane has a partner, and each reads the number of the other. `__shfl_xor_sync` does that:

```hip item id=all-know
__device__ float everybody(
    float roar) {
  for (int far = warpSize / 2;
       far > 0; far /= 2) {
    roar += __shfl_xor_sync(
        __activemask(),
        roar, far);
  }
  return roar;
}
```

It takes the mask, the value, and [[shuffle-xor|how far away the partner is]]. The rest is the loop you know.

Who is your partner? With distance 4, the lanes stand in groups of 8. If you are in the lower half of your group, your partner stands 4 places up. If you are in the upper half, it stands 4 places down. Then come groups of 4, and then pairs. The `xor` in the name is a trick with bits that finds the partner. The call does it for you.

```widget scene id=partners
title: Four lanes trade
step: Four lanes hold 1, 2, 3 and 4. That makes 10.
  row roar 1 2 3 4
step: Distance 2. Lanes 0 and 2 trade, and so do 1 and 3.
  row roar 1!read 2!read 3!read 4!read
  row "got" 3!new 4!new 1!new 2!new
step: Each adds what it got.
  row roar 4!write 6!write 4!write 6!write
step: Distance 1. Neighbours trade and add. Now everybody has 10.
  row roar 10!write 10!write 10!write 10!write
```

```widget predict id=who-is-my-partner
title: Up or down?
prompt: One round earlier: groups of 16, distance 8. Who trades with lane 3?
code:
  int lane_no = 3;
  if (lane_no % 16 < 8) {
    std::cout << lane_no + 8;
  } else {
    std::cout << lane_no - 8;
  }
option: 8
  why: That is the distance. Count it from lane 3.
option: 11 (x)
  why: Yes. Lane 3 is in the lower half of its group, so it looks up.
option: 12
  why: One too far. Eight places on from 3 is 11.
```

The price is the same: six rounds for 64 lanes, and a full wave.

You can now give every lane the full sum.

```checkpoint
choose: What is different from the loop with `__shfl_down`?
  ( ) It needs fewer rounds | Still six for 64 lanes.
  (x) In the end every lane has the sum, not only lane 0 | Yes. Trading serves both partners.
  ( ) It adds up the whole block | A shuffle never leaves its wave.
fill: Each lane adds the number of its partner.
  given: float roar = 1;
  code:
    roar += [[1]](
        __activemask(), roar, 1);
  blank: __shfl_xor_sync | the call
  wrong: __shfl_down_sync => That one only reads further on.
  why: Both partners read from each other.
```

## What the robot leaves behind {#int.hipify}

Head office has bought a robot. It drives through the ground at night, and where a sign says cuda, it paints hip. In the morning everything looks finished.

Its name is [[hipify-tool|hipify-perl]]. It is a script by AMD that takes a CUDA file and swaps the names by pattern. That saves days of work. But it does not understand what it reads. A number is a number to it, whatever the number means. The mask in this kernel came out as it went in:

```hip item id=after-the-robot error="mask must be a 64-bit integer"
__global__ void next_along(
    float* roar) {
  float v = roar[threadIdx.x];
  roar[threadIdx.x] =
      __shfl_down_sync(
          0xffffffff, v, 1);
}
```

`0x` starts a number that is written in another way. In it, each [[hex-ones|f stands for four bits]] that are all on. Eight of them are 32 ones. That was a full bench at the Shed. In HIP a mask has 64 bits, so the compiler refuses.

What you want is [[full-mask|~0ull]]. `0ull` is a zero with 64 bits, and `~` turns every switch around. So all 64 are on. Nobody has to count any f.

Use it when every lane of a full wave comes to the call. If some may be missing, `__activemask()` is the right mask.

### The quiet ones

That mistake was loud. The others are not. The robot also leaves these, and they compile:

- a 32 or a 31 that means the wave,
- a loop that starts at 16,
- a mask in an `unsigned int`, and `__popc`.

Each of them works on half a bench and says nothing about the rest. The program runs, the result looks good, and it is wrong. So search the file for these numbers yourself, before somebody else finds them.

```widget scene id=robot
title: A file goes through the robot
step: A CUDA file goes in.
  tile "the call" cudaMalloc
  tile "the mask" 0xffffffff
  tile "the lane" "% 32"
step: The robot swaps the name. The rest goes through.
  tile "the call" hipMalloc new
  tile "the mask" 0xffffffff
  tile "the lane" "% 32"
step: The compiler refuses the mask. You repair it.
  tile "the call" hipMalloc
  tile "the mask" ~0ull new
  tile "the lane" "% 32"
step: Now it compiles. The 32 is still there, and only you can find it.
  tile "the call" hipMalloc
  tile "the mask" ~0ull
  tile "the lane" "% 32" read
```

```widget spot id=left-behind
title: What the robot did at night
prompt: Thread 40 is lane 40 on our GPU. This program prints 8. Which line did the robot leave behind?
given:
  __global__ void find(int* row);
  int main() {
    int* row = nullptr;
    HIP_CHECK(hipMallocManaged(
        &row, 64 * sizeof(int)));
    find<<<1, 64>>>(row);
    HIP_CHECK(
        hipDeviceSynchronize());
    std::cout << row[40];
    HIP_CHECK(hipFree(row));
  }
code:
  __global__ void find(
      int* row) {
    int place = threadIdx.x;
    row[place] = place % 32;
  }
answer: 4
why: That 32 meant a bench at the Shed.
because: wrong result
output: 40
fixed: row[place] = place % warpSize;
```

```widget cell id=paint-it-right
task: Write this line again. Its mask should be an unsigned number with all 64 bits on: next_card = __shfl_down_sync(0xffffffff, card, 1);
given: float card, next_card;
ctx: fn __device__ void _q(float card, float next_card)
start: next_card =
key:
  next_card = __shfl_down_sync(
      ~0ull, card, 1);
accept: next_card = __shfl_down_sync(0xffffffffffffffff, card, 1);
accept: next_card = __shfl_down_sync(0xffffffffffffffffull, card, 1);
reject: next_card = __shfl_down_sync(0xffffffff, card, 1); => 64-bit
reject: next_card = __shfl_down_sync(~0u, card, 1); => 64-bit
reject: next_card = __shfl_down_sync(0ull, card, 1); => sets no lanes
reject: next_card = __shfl_down_sync(card, 1); => lane mask is 64-bit
reject: next_card = __shfl_down_sync(~0ull, card, 1) => missing `;`
coach: 0xf{8}\s*, => Those are 32 ones. A mask has 64 bits.
coach: activemask => That asks who is here. We want a number with all 64 bits on.
coach: ~0(ul|UL|lu|LU)\s*[,)] => That has 64 bits on Linux and 32 on Windows. Take ull.
coach: (~0|-1)(ll|LL)\s*, => That is 64 bits too. But a mask goes without a sign: ull
coach: _down\s*\( => Keep the _sync at the end of the name.
coach: \(\s*0(ull)?\s*, => That is all lanes off. Which sign turns them on?
coach: ~0(?!ull|ul{2}|ULL) => A plain 0 has only 32 bits. Put ull behind it.
coach: [^;]\s*$ => One mark is missing at the very end.
miss: Only the mask changes: ~ and a zero with 64 bits.
```

You can now finish what the robot began. <<qid:hip_int_06>> is such a line.

```checkpoint
choose: What does `hipify-perl` do?
  (x) It swaps names by pattern | Yes. What the numbers mean, it cannot know.
  ( ) It makes a program faster | It changes names, and nothing else.
  ( ) It checks that the port works | That is your part.
choose: How many bits are on in `0xffffffff`?
  ( ) 8 | Eight times f, and each f is four bits.
  (x) 32 | Yes. Half a bench at the Bowl.
  ( ) 64 | For that you would need 16 times f.
fill: Every lane of a full wave takes part.
  given: float v = 0;
  code:
    v = __shfl_down_sync(
        [[1]], v, 4);
  blank: ~0ull or __activemask() or ~0ULL or ~0ll or 0xffffffffffffffff or 0xffffffffffffffffull | the mask
  wrong: 0xffffffff => Those are 32 ones. The compiler refuses them.
  wrong: ~0 => A plain 0 has 32 bits. It needs ull behind it.
  wrong: ~0ul => That has 64 bits on Linux and 32 on Windows. Take ull.
  why: In a full wave, each of these has all 64 bits on: ~0ull, __activemask() and sixteen f.
```

## Old names and new names {#int.renamed}

The tea hut has a new name. It is now called Refreshments. If you ask for the tea hut, people still send you to the right place. But no new sign says it.

Names in HIP have such a history too. In <<sec:hip:intro.memory>>, a new prefix was enough. Sometimes the plain swap exists, and AMD has a better name all the same. Take `cudaMallocHost`. What does new HIP code say? Make a guess before you look:

```widget scene id=phone-book
title: Which name should new code use?
step: The plain swap. There is nothing else to know.
  tile CUDA cudaFree
  tile HIP hipFree new
step: hipMallocHost exists, but it is the old name. New code turns the words round.
  tile CUDA cudaMallocHost
  tile HIP hipHostMalloc new
step: For giving it back, both names are current. We take the partner of hipHostMalloc.
  tile CUDA cudaFreeHost
  tile HIP "hipHostFree or hipFreeHost"
step: And this error, for when the room runs out, got a plainer name.
  tile CUDA cudaErrorMemoryAllocation
  tile HIP hipErrorOutOfMemory new
```

An old name of that kind is often marked as [[deprecated-name|deprecated]]. It still compiles, so that old code goes on working, and new code should not use it. One day it may be gone. For `hipMallocHost` the compiler tells you, and it names the new one, too. For the old error name, `hipErrorMemoryAllocation`, it says nothing. That one you have to know.

```widget spot id=old-sign
prompt: A void* is an address without a type. Which line gets a warning?
given: void* h = nullptr;
code:
  size_t room = 64;
  HIP_CHECK(
    hipMallocHost(&h, room));
  HIP_CHECK(hipHostFree(h));
answer: 3
why: That is the old name.
because: warning
fixed: hipHostMalloc(&h, room, hipHostMallocDefault));
```

### One error is special

`HIP_CHECK` ends the program at every error. But if there is no room, you may want to try something else. Then keep the status, and compare it yourself. [[renamed-error|hipErrorOutOfMemory]] is the one to ask for:

```hip body id=plan-b
int* h_songs = nullptr;
hipError_t news = hipHostMalloc(
    &h_songs, 4000,
    hipHostMallocDefault);
if (news ==
    hipErrorOutOfMemory) {
  std::cout << "Fewer songs.";
} else {
  HIP_CHECK(news);
}
```

You can now pick the name for new code, and react to one error. That is <<qid:hip_int_10>>.

```checkpoint
choose: There is no room left. Which name does new code compare with?
  ( ) hipErrorMemoryAllocation | It compiles, and it is the old name.
  (x) hipErrorOutOfMemory | Yes. It says in plain words what is wrong.
  ( ) cudaErrorMemoryAllocation | HIP does not know that one.
choose: What does deprecated mean?
  ( ) It no longer compiles | It does. That is why old code still works.
  (x) It works, but new code should not use it | Yes. One day it may be gone.
  ( ) It is slower | It is about the name, not about speed.
fill: Old code says cudaMallocHost. What does new HIP code say?
  given: int* h_songs = nullptr;
  code:
    HIP_CHECK([[1]](
        &h_songs, 64,
        hipHostMallocDefault));
  blank: hipHostMalloc or hipHostAlloc | the call
  wrong: hipMallocHost => That still compiles, and it is the old name.
  wrong: hipMalloc => That gets room on the device.
  why: First Host, then what you want.
```

## A GPU in one form {#int.properties}

At the gate of the Bowl hangs a sheet of facts: places, stands, length of a bench. If you know the ground, you need not read it. If you are new, you should.

A program that is to run on more than one kind of GPU is always new there. So it asks. The answer is not one number but a whole sheet of them.

Facts that belong together can stand in one [[struct]]. That is a type that you put together yourself. It is like a form, and each line of the form is a field:

```hip item id=ticket
struct Ticket {
  int stand = 2;
  int place = 40;
};
```

```hip body id=read-ticket uses=ticket
Ticket mine;
std::cout << mine.place;
```

```output
40
```

`mine` is one such ticket. The dot picks one field out of it. You know that dot from `threadIdx.x`.

HIP has a big form for the facts about a GPU, [[device-properties|hipDeviceProp_t]]. The call `hipGetDeviceProperties` fills it in. It wants the address of your form, and the number of the GPU:

```hip body id=fact-sheet
hipDeviceProp_t sheet;
hipError_t news =
    hipGetDeviceProperties(
        &sheet, 0);
HIP_CHECK(news);
std::printf("%d\n",
            sheet.warpSize);
```

```widget scene id=one-form
title: One call, all the facts
step: An empty form. Nobody promises what stands in it.
  object sheet hipDeviceProp_t name=? warpSize=? gcnArchName=?
step: The call fills in every line. These are three of them.
  object sheet hipDeviceProp_t name="..." warpSize=64 gcnArchName="gfx942..." write
step: The dot picks one field.
  object sheet hipDeviceProp_t name="..." warpSize=64 gcnArchName="gfx942..." read
  expr {sheet.warpSize}
```

[[arch-name|gcnArchName]] is the name that the compiler has for the GPU. Here it starts with `gfx942`, and more signs may follow. So read it, but do not expect exactly those six.

### Printing with a pattern

[[printf|std::printf]] is an older way to print. First comes a pattern in quotes. A `%` in it holds a place free, and the values follow behind the pattern.

```widget anatomy id=pattern
given: hipDeviceProp_t sheet{};
code:
  std::printf("%d\n",
              sheet.warpSize);
piece: std::printf( | the call | Prints.
piece: "%d\n", | the pattern | %d is a place for a whole number, \n a new line.
piece: sheet.warpSize | the value | It goes where the %d stands.
piece: ); | the end | Done.
```

For a text, the place is called `%s`. The letter has to fit the value. The compiler warns you if it does not.

```widget cell id=print-the-name
task: Print the field name of sheet with std::printf, and a new line behind it. It is a text.
given: hipDeviceProp_t sheet;
ctx: fn void _q(const hipDeviceProp_t& sheet)
start: std::printf(
key:
  std::printf("%s\n",
              sheet.name);
accept: std::printf("%s", sheet.name); std::printf("\n");
reject: std::printf("%d\n", sheet.name); => structure mismatch
reject: std::printf("%s", sheet.name); => structure mismatch
reject: std::printf(sheet.name); => structure mismatch
reject: std::printf("%s\n", name); => structure mismatch
reject: std::printf("%s\n", sheet.name) => missing `;`
coach: puts => That prints too, new line and all. This time, take std::printf.
coach: %d => %d is for whole numbers. This is a text.
coach: cout => That prints too. This time, take std::printf.
coach: ^(?![\s\S]*\\n) => The new line is missing: \n
coach: ^(?![\s\S]*sheet\s*\.) => Whose name? sheet and a dot come first.
coach: ^(?![\s\S]*,) => First the pattern, then a comma, then the value.
coach: [^;]\s*$ => One mark is missing at the very end.
miss: The pattern in quotes, a comma, the field.
```

You can now ask a GPU for its facts, and print one. Two questions want that: <<qid:hip_int_07>> and <<qid:hip_int_08>>.

```checkpoint
fill: Print a text.
  code:
    std::printf("[[1]]\n",
                "Rovers");
  blank: %s | the place
  wrong: %d => That is for a whole number.
  wrong: s => The % is missing in front.
  why: s stands for string, a row of letters.
choose: What does the dot in `sheet.warpSize` do?
  ( ) It ends a sentence | In a text, yes. In code, it picks.
  (x) It picks one field of sheet | Yes. The others stay where they are.
  ( ) It asks the GPU again | The form was filled in before. Now you read it.
choose: Which field starts with `gfx942` on our GPU?
  ( ) name | That is the name for people, as on the box.
  ( ) warpSize | That is a number.
  (x) gcnArchName | Yes. More signs may follow, so do not ask for an exact match.
```

## Recap {#int.recap}

Tim no longer counts to 32. The robot still does.

- A block has 64 KiB of LDS on `gfx942`, and the size of a row is fixed: <<sec:hip:int.lds-budget>>.
- A shuffle reads from another lane of your wave: <<sec:hip:int.shuffles>>.
- Halve the distance, and lane 0 gets the sum: <<sec:hip:int.reduction>>.
- One vote for the wave, one barrier that counts for the block: <<sec:hip:int.votes>>.
- Trade with a partner, and everybody has the sum: <<sec:hip:int.trades>>.
- The robot swaps names, and leaves the numbers to you: <<sec:hip:int.hipify>>.
- New code says `hipErrorOutOfMemory`: <<sec:hip:int.renamed>>.
- One call fills in all the facts about a GPU: <<sec:hip:int.properties>>.

The ten questions of the Intermediate tier start here: <<qid:hip_int_01>>.
