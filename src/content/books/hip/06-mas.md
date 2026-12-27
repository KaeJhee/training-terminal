## One trip to the tea hut {#mas.aggregation}

There is one till at the tea hut. Sixty-four people from one bench stand in front of it, and each pays for one cup, with a large note. The kettle has gone cold twice.

That is what happens when every lane does an atomic on the same number, as in <<sec:hip:ama.atomics>>. The GPU does them one after the other. So send one lane, and let it ask for all the cups at once. This is called [[wave-aggregation|wave aggregation]].

```widget scene id=one-trip
title: Five cups in one go
step: 40 cups are sold. Five lanes want one. Lane 1 is the lowest of them.
  box next_cup int 40
  row wish 0 1!read 0 1 1 0 1 1
step: Lane 1 asks for five. The number goes up to 45, and the old 40 comes back.
  box next_cup int 45 write
  row wish 0 1 0 1 1 0 1 1
  row start 0 40!new 0 0 0 0 0 0
step: The shuffle passes the 40 along.
  box next_cup int 45
  row wish 0 1 0 1 1 0 1 1
  row start 40!new 40!read 40!new 40!new 40!new 40!new 40!new 40!new
step: Each thirsty lane counts the thirsty lanes below it.
  row start 40 40 40 40 40 40 40 40
  row before _ 0!new _ 1!new 2!new _ 3!new 4!new
step: 40 plus that. Five cups, 40 to 44, and nobody has the same.
  row start 40 40 40 40 40 40 40 40
  row before _ 0 _ 1 2 _ 3 4
  row my_cup _ 40!new _ 41!new 42!new _ 43!new 44!new
```

You have all the parts already. The list of the thirsty is a vote. How many there are is a count. Who goes is the lane from <<sec:hip:exp.leader>>. Who gets which cup is the number from <<sec:hip:exp.ranks>>:

```hip item id=tea-for-all
__global__ void tea_for_all(
    const int* thirsty,
    int* next_cup, int* my_cup) {
  int lane_no =
      threadIdx.x % warpSize;
  int mine = thirsty[lane_no];
  unsigned long long wish =
      __ballot(mine);
  int first = __ffsll(wish) - 1;
  int start = 0;
  if (lane_no == first) {
    start = atomicAdd(next_cup,
        __popcll(wish));
  }
  start = __shfl(start, first);
  int before_me = __popcll(
      wish & __lanemask_lt());
  if (mine) {
    my_cup[lane_no] =
        start + before_me;
  }
}
```

This is for one bench. More of them would need more places in the rows, but the trip stays the same.

Follow it. The bench votes, and one lane is picked. That lane adds the number of cups, all of them, in the only atomic of the wave.

An atomic gives back the old number. That is where our cups start. But only the lane that went knows it! So it tells the bench, and `__shfl` from <<sec:hip:int.shuffles>> does that. All lanes have to be there to hear it. So the line stands behind the `if`, not inside.

```widget spot id=nobody-told
prompt: Four of the five lanes get the cups 1 to 4, sold long ago. Which line is wrong?
given:
  int lane_no = 0, first = 0;
  int before_me = 0;
  int* next_cup = nullptr;
code:
  int start = 0;
  if (lane_no == first)
    start =
      atomicAdd(next_cup, 5);
  int cup = start + before_me;
answer: 5
why: Only one lane has the real start here. Nobody told the others.
because: danger
fixed: int cup = __shfl(start, first) + before_me;
```

Not every kernel needs this. It pays when many lanes want the same number at the same time. For a plain count, AMD's compiler often does this trick by itself. You still want to know it, for the cases that it does not see.

You can now do one atomic where there were 64. <<qid:hip_mas_01>> asks for the whole trip.

```checkpoint
choose: 40 lanes of one wave want a cup. How many atomics does the wave need now?
  (x) 1 | Yes. It adds 40 in one go.
  ( ) 40 | That was the queue at the till.
  ( ) 64 | Not even the old way did that many.
choose: The old number is 100. Three thirsty lanes sit below me. Which cup is mine?
  ( ) 100 | That one is for the lowest thirsty lane.
  (x) 103 | Yes. 100, 101 and 102 are for the three before me.
  ( ) 104 | Count the lanes before you, and not yourself.
fill: Only the lane with the number `first` knows the start. Tell the whole bench.
  given: int start = 0, first = 0;
  code:
    start = [[1]](start, first);
  blank: __shfl | the call
  wrong: __shfl_down => That one reads further on. All lanes want the same one.
  wrong: shfl => Two underscores in front.
  why: Now the start of that one lane is in every lane.
```

## Running totals along the bench {#mas.scan}

The fans have painted a banner. Each did a piece, some a long one, some a short one. Now they sit side by side and unroll it. Where does my piece end? At the lengths of all before me, plus my own.

A list of such running totals is called a [[wave-scan|scan]]. For 3, 1 and 4 it is 3, 4 and 8.

You know from <<sec:hip:int.reduction>> how a wave adds up in a few rounds. A scan does it too, but every lane looks down the bench, to the lower places. For that there is [[shuffle-up|__shfl_up]]. `__shfl_up(v, 2)` gives me the `v` of the lane two places below mine. The numbers move up.

```hip item id=add-up
__global__ void add_up(
    int* ends) {
  int place = threadIdx.x;
  int sum = ends[place];
  for (int far = 1;
       far < warpSize; far *= 2) {
    int theirs =
        __shfl_up(sum, far);
    if (place >= far) {
      sum += theirs;
    }
  }
  ends[place] = sum;
}
```

```hip body id=eight-pieces uses=add-up
int* ends = nullptr;
HIP_CHECK(hipMallocManaged(
    &ends, 8 * sizeof(int)));
for (int k = 0; k < 8; ++k) {
  ends[k] = 1;
}
add_up<<<1, 8>>>(ends);
HIP_CHECK(hipDeviceSynchronize());
for (int k = 0; k < 8; ++k) {
  std::cout << ends[k] << ' ';
}
HIP_CHECK(hipFree(ends));
```

```output
1 2 3 4 5 6 7 8
```

Here each piece is one metre long, so you can see how far each lane has got:

```widget scene id=growing-reach
title: Eight pieces of one metre
step: Everybody knows only their own piece.
  row sum 1 1 1 1 1 1 1 1
step: Distance 1. Add what the neighbour below has. Lane 0 has none.
  row sum 1 2!new 2!new 2!new 2!new 2!new 2!new 2!new
step: Distance 2. The neighbour's sum already stands for two pieces, so now it is up to four.
  row sum 1 2 3!new 4!new 4!new 4!new 4!new 4!new
step: Distance 4. Eight lanes are done in three rounds.
  row sum 1 2 3 4 5!new 6!new 7!new 8!new
```

### Nobody below

`__shfl_up` finds nobody below lane 0. Then you get your own number back. Add that, and you have counted yourself twice. The `if` keeps those lanes out of the sum, but not out of the shuffle. Others still read from them.

```widget spot id=counted-twice
prompt: Lane 0 should show 1, and shows 64. Which line is wrong?
given:
  __global__ void add_up(int* ends);
  int main() {
    int* ends = nullptr;
    HIP_CHECK(hipMallocManaged(
        &ends, 8 * sizeof(int)));
    add_up<<<1, 8>>>(ends);
    HIP_CHECK(
        hipDeviceSynchronize());
    std::cout << ends[0];
    HIP_CHECK(hipFree(ends));
  }
code:
  __global__ void add_up(
      int* ends) {
    int place = threadIdx.x;
    int sum = 1;
    int far = 1;
    while (far < warpSize) {
      int b = __shfl_up(sum, far);
      sum += b;
      far *= 2;
    }
    ends[place] = sum;
  }
output: 1
answer: 8
why: Lane 0 gets its own number back in each of the six rounds, and doubles it.
because: wrong result
fixed: if (place >= far) sum += b;
```

You can now give every lane the total up to its own place. <<qid:hip_mas_08>> is waiting.

```checkpoint
predict: A scan with one worker.
  code:
    int metres[3] = {3, 1, 4};
    int sum = 0;
    for (int k = 0; k < 3; ++k) {
      sum += metres[k];
      std::cout << sum << ' ';
    }
  answer: 3 4 8
  why: Each number is the sum up to there.
  miss: Add one more piece each time.
choose: What does lane 0 get from `__shfl_up(v, 1)`?
  ( ) 0 | HIP does not put a zero there.
  (x) Its own v | Yes. Nobody sits below it.
  ( ) The v of lane 1 | That is the other direction.
choose: Distances 1, 2, 4 and so on. How many rounds do 64 lanes take?
  ( ) 3 | That was for 8 lanes.
  (x) 6 | Yes: 1, 2, 4, 8, 16 and 32.
  ( ) 63 | One by one, it would take that.
```

## Same scarf, same group {#mas.calls}

You have added up by hand, round after round. That was good exercise. Now the news: there are calls that do the whole thing. Tim would like to know why nobody told him earlier.

```hip item id=whole-bench
__global__ void whole_bench(
    const int* metres,
    const int* scarf,
    int* sums, int* same) {
  int place = threadIdx.x;
  sums[place] = __reduce_add_sync(
      __activemask(),
      metres[place]);
  unsigned long long friends =
      __match_any_sync(
          __activemask(),
          scarf[place]);
  same[place] = __popcll(friends);
}
```

[[reduce-call|__reduce_add_sync]] adds up one whole number from each lane, and all lanes get the sum. With a `float` it does not compile, unless you switch on more types. Its sisters say `max` and `min` where it says `add`. As in <<sec:hip:int.votes>>, a mask comes first. `__activemask()` means the lanes that are here. In a full wave, `~0ull` will do as well. That is every place in the mask, and in a full wave there is somebody in each of them. A block of 8 threads fills only 8 places, so there you ask with `__activemask()`.

Mind who is in that sum. It is one wave, not the block, and not the whole launch. If your block has four waves, you get four sums. To add those up, you still need an atomic or the whiteboard.

### Who else wears red?

[[match-lanes|__match_any_sync]] compares. Every lane shows a number, and gets back a mask of the lanes that show the same one. My own lane is always among them.

Say each lane wants to add 1 for its own colour. Then the mask shows who belongs together. Each colour sends one lane to the till, and saves the others the walk.

```widget scene id=scarves
title: Red 1, blue 2, green 3
step: Eight lanes show the colour of their scarf.
  row scarf 1 2 1 3 2 1 1 2
step: Lane 0 wears red. It gets a mask of all red lanes.
  row scarf 1!read 2 1!read 3 2 1!read 1!read 2
  row "for lane 0" 1!new 0 1!new 0 0 1!new 1!new 0
step: Lane 1 gets the mask for blue.
  row scarf 1 2!read 1 3 2!read 1 1 2!read
  row "for lane 1" 0 1!new 0 0 1!new 0 0 1!new
step: Lane 3 is alone in green. One bit, its own.
  row scarf 1 2 1 3!read 2 1 1 2
  row "for lane 3" 0 0 0 1!new 0 0 0 0
```

```widget cell id=long-way
given: int metres;
task: Every lane of a full wave has its own whole number metres. Give all of them the largest one, in an int named long_way.
ctx: fn __global__ void _q(int metres)
start: int long_way =
needs: __reduce_max_sync
key:
  int long_way =
      __reduce_max_sync(
          ~0ull, metres);
accept: int long_way = __reduce_max_sync(__activemask(), metres);
accept: auto long_way = __reduce_max_sync(~0ull, metres);
accept: int long_way; long_way = __reduce_max_sync(~0ull, metres);
reject: int long_way = __reduce_add_sync(~0ull, metres); => missing `__reduce_max_sync`
reject: int long_way = __reduce_max_sync(metres, ~0ull); => mask is 64-bit
reject: int long_way = __reduce_max_sync(~0ull, metres) => missing `;`
coach: __reduce_add => That one adds. You want the largest.
coach: __reduce_min => That is the smallest.
coach: 0x[fF]+|~0([uUlL]|ll|LL|ul|UL|lu|LU)?\s*, => Write ~0ull for the full mask.
coach: sync\s*\(\s*metres => A mask first.
coach: ^(?![\s\S]*\blong_way\b) => The name is long_way.
coach: ^\s*long_way => It needs a type in front.
coach: ^\s*(unsigned|long|size_t|float|double)\b => Make it an int.
coach: [^;]\s*$ => One mark is missing at the very end.
miss: The call for the largest, then the mask, then the number.
```

You can now ask a whole wave with one call. Two questions want that: <<qid:hip_mas_06>> and <<qid:hip_mas_07>>.

```checkpoint
choose: Which lanes get the result of `__reduce_add_sync`?
  ( ) Only lane 0 | That was so when we added up by hand.
  (x) All lanes that take part | Yes, every one of them.
  ( ) All threads of the block | Other waves have sums of their own.
choose: Three colours are worn on a bench. How many different masks does `__match_any_sync` hand out?
  (x) 3 | Yes, one for each colour.
  ( ) 1 | Lanes with other scarves get another mask.
  ( ) 64 | Lanes with the same scarf get the same mask.
fill: Which lanes have the same scarf as I have?
  given: int scarf = 2;
  code:
    int friends = __popcll(
        [[1]](
            __activemask(), scarf));
  blank: __match_any_sync | the call
  wrong: __ballot_sync => That asks yes or no, not which number.
  wrong: __reduce_add_sync => That one adds up.
  wrong: match_any_sync => Two underscores in front.
  why: Same number, same mask.
```

## A kernel with blanks {#mas.templates}

The club shop prints one shirt for all its players. The name and the number on the back are left out, and somebody fills them in later. It saves a lot of shirts.

A kernel can have blanks as well. Leave out a type or a number, and fill it in at the launch. Such a recipe with blanks is a [[template]]:

```hip item id=two-blanks
template <typename T, int Rows>
__global__ void fade_rows(
    T* shade, T light) {
  if (threadIdx.x < Rows) {
    shade[threadIdx.x] *= light;
  }
}
```

```widget anatomy id=read-the-blanks
code:
  template <typename T, int Rows>
  __global__ void dim_it(T* p) {}
piece: template | a recipe | Blanks follow.
piece: <typename T | first blank | Any type. We call it T.
piece: , int Rows> | second blank | A whole number.
piece: __global__ void dim_it(T* p) {} | the kernel | It may use T and Rows.
```

`fade_rows<float, 4>` is the kernel with both blanks filled in. In it, `T` is `float`, and `Rows` is 4.

### The comma trap

Now launch it with the form from <<sec:hip:intro.launching>>. The form is a macro. In <<sec:hip:intro.errors>>, the compiler put in the text for such a name. To be exact, that is the job of its first helper, the preprocessor. It reads your code before anybody else and knows nothing of blanks. It sees a comma, and cuts. The compiler gets two halves and says `expected '>'`. That is true, and no help at all.

```widget scene id=comma-trouble
title: Who cuts there?
step: You write one kernel with two blanks filled in.
  expr {fade_rows<float, 4>}
step: The preprocessor cuts at each comma that has no round brackets around it. Now there are two halves.
  tile first "fade_rows<float" new
  tile second "4>" new
step: The wrapper has round brackets. The kernel arrives in one piece.
  expr {HIP_KERNEL_NAME(fade_rows<float, 4>)}
```

[[template-kernel|HIP_KERNEL_NAME]] changes nothing about the kernel. It only holds it together:

```hip body id=wrapped uses=two-blanks
float* d_shade = nullptr;
hipLaunchKernelGGL(
    HIP_KERNEL_NAME(
        fade_rows<float, 4>),
    dim3(9), dim3(256), 0, 0,
    d_shade, 0.5f);
```

The short way, with `<<<` and `>>>`, is no macro. There, the comma is safe.

```widget spot id=cut-in-two
prompt: Which line does the compiler refuse?
given:
  template <typename T, int Rows>
  __global__ void dim_it(T* p) {}
  float* d = nullptr;
code:
  dim_it<float, 4><<<9, 64>>>(d);
  hipLaunchKernelGGL(
    dim_it<float, 4>,
    dim3(9), dim3(64), 0, 0, d);
answer: 3
why: The macro cuts at the comma between float and 4. It needs the wrapper.
because: stops elsewhere
fixed: HIP_KERNEL_NAME(dim_it<float, 4>),
```

You can now launch a kernel with blanks. That is <<qid:hip_mas_02>>.

```checkpoint
choose: Who cuts the kernel in two?
  ( ) The GPU | It never gets that far.
  (x) The preprocessor | Yes, before the compiler reads the line.
  ( ) The driver | This happens long before the start.
choose: What does the wrapper change about the kernel?
  (x) Nothing | Yes. It only keeps the comma inside.
  ( ) It fills in the blanks | You did that yourself.
  ( ) It makes the kernel faster | It is gone before the kernel exists.
fill: Keep the two blanks together.
  given:
    template <typename T, int Rows>
    __global__ void dim_it(T* p) {}
    int* d = nullptr;
  code:
    hipLaunchKernelGGL([[1]](
        dim_it<int, 8>),
        dim3(9), dim3(64), 0, 0, d);
  blank: HIP_KERNEL_NAME | the wrapper
  wrong: HIP_CHECK => That one reads a status.
  why: Its round brackets protect the comma.
```

## Groups with a name {#mas.tiles}

"Lane number, place, rest," says Tim. "Why can't I say: you four, over there?" We can.

A [[cooperative-group|cooperative group]] is an object that stands for some threads that work together. You ask the group, and the sums with `%` are its business. The names come from a header of their own, `hip/hip_cooperative_groups.h`. They all start with `cooperative_groups::`, and everybody shortens that:

```hip item id=group-names
namespace cg = cooperative_groups;

__global__ void in_groups(
    int* card) {
  auto stand =
      cg::this_thread_block();
  cg::thread_block_tile<32>
      friends =
      cg::tiled_partition<32>(
          stand);
  card[threadIdx.x] =
      friends.size();
}
```

`cg::this_thread_block()` is the block I sit in. `auto` leaves it to the compiler to work out the type, which saves you a long name. `cg::tiled_partition` cuts it into [[thread-tile|tiles]], groups of the same fixed size. I get the one that I sit in. `friends.size()` says how many we are, here 32.

```widget anatomy id=a-tile-of-32
given: namespace cg = cooperative_groups; auto stand = cg::this_thread_block();
code:
  cg::thread_block_tile<32>
    friends =
    cg::tiled_partition<32>
      (stand);
piece: cg::thread_block_tile<32> | the type | The size is part of it.
piece: friends = | a name | For the tile I am in.
piece: cg::tiled_partition<32> | the cut | Into groups of 32.
piece: (stand); | of what | Of my block.
```

What stands between `<` and `>` belongs to the type, so a tile of 16 is of another type than a tile of 32. The compiler has to know the number. So `warpSize` cannot stand there, as you saw in <<sec:hip:int.lds-budget>>.

```widget scene id=cutting
title: A small block of 16 threads
step: The block. Each cell is a thread.
  grid stand 2x8
step: Cut into tiles of 8. That makes two.
  grid stand 2x8 groups=8 as=tile
step: Cut into tiles of 4. That makes four.
  grid stand 2x8 groups=4 as=tile
```

### Is a tile a wave?

Only if the sizes agree. In the Bowl, on a GPU with waves of 64, a tile of 64 is one whole wave. In the Shed there is no room for it on one bench. Tiles of 32 or fewer fit into a wave on both.

The size has to be a power of two, and 64 is the largest: 1, 2, 4, 8, 16, 32, 64.

You can now cut a block into groups. <<qid:hip_mas_03>> wants a tile and its type.

```checkpoint
choose: Which of these is no size for a tile?
  ( ) 16 | It is 2 times 2 times 2 times 2.
  (x) 48 | Yes. It is no power of two.
  ( ) 64 | That is the largest one.
choose: Where is a tile of 64 a whole wave?
  ( ) On every GPU | The Shed has benches of 32.
  (x) On GPUs with waves of 64 | Yes, like gfx942.
  ( ) Nowhere | In the Bowl it is.
predict: A block of 128, cut into tiles of 16.
  code:
    std::cout << 128 / 16;
  answer: 8
  why: Eight tiles, sixteen threads in each.
```

## Votes with a rank {#mas.tile-votes}

Sixteen friends want something to eat, and some of them say pies. That is a vote as in <<sec:hip:ama.votes>>, only in a smaller group. Nobody else on the bench is asked.

A tile can do it. [[tile-ballot|friends.ballot]] gives a mask, and place k in it belongs to the thread with number k in the tile. That number is its [[thread-rank|thread_rank()]]. Everybody in the tile gets the same mask.

Now the old question: how many before me? For a wave, `__lanemask_lt()` made the mask of everybody below. A tile has no such call. So you make [[lower-bits|the lower bits]] yourself, and it is a lovely little trick:

```hip body id=ones-below
std::cout << (1ull << 5) - 1;
```

```output
31
```

31 is 16 + 8 + 4 + 2 + 1. These are the places 0 to 4, so everybody below 5. It works like 1000 - 1, which is 999. Take 1 from a round number, and every place below it fills up.

```widget predict id=fill-up
prompt: Everybody below 6. What does it print?
code:
  std::cout << (1ull << 6) - 1;
option: 32
  why: That is 1ull << 5. Move it by 6, then take 1 away.
option: 63 (x)
  why: Yes. 32 + 16 + 8 + 4 + 2 + 1, the places 0 to 5.
option: 64
  why: Nearly. One has to go.
```

The round brackets matter. Without them, C++ takes the 1 away first, and shifts by 4.

In a kernel, make the mask, lay it over the vote as in <<sec:hip:exp.and-or>>, and count:

```hip item id=pies-first
namespace cg = cooperative_groups;

__global__ void pies_first(
    const int* pies, int* queue) {
  auto stand =
      cg::this_thread_block();
  auto friends =
      cg::tiled_partition<16>(
          stand);
  int r = friends.thread_rank();
  int mine = pies[threadIdx.x];
  unsigned long long wish =
      friends.ballot(mine);
  unsigned long long lower =
      (1ull << r) - 1;
  int before_me =
      __popcll(wish & lower);
  if (mine) {
    queue[threadIdx.x] =
        before_me;
  }
}
```

The answer of a tile has 64 places, even if the tile is small. That is why it goes into an `unsigned long long`, and why `__popcll` counts it.

```widget scene id=below-me
title: Thread 5 joins the queue
step: Eight friends here. Four want pies, and thread 5 is one of them.
  row wish 1 0 1 1 0 1!read 0 0
step: A one, moved by 5 places. Nothing else is set.
  row wish 1 0 1 1 0 1 0 0
  row moved 0 0 0 0 0 1!new 0 0
step: Take 1 away. Places 0 to 4 fill up, and place 5 is empty.
  row wish 1 0 1 1 0 1 0 0
  row lower 1!new 1!new 1!new 1!new 1!new 0 0 0
step: Lay it over the vote. Three are left, so thread 5 is number 3 in the queue.
  row wish 1!read 0 1!read 1!read 0 1 0 0
  row lower 1!read 1 1!read 1!read 1 0 0 0
  row both 1!new 0 1!new 1!new 0 0 0 0
```

```widget spot id=short-one
prompt: This is for a tile of 64. Which line goes wrong for thread 40?
code:
  int r = 40;
  unsigned long long lower;
  lower = (1 << r) - 1;
answer: 3
why: A plain 1 has 32 places, and thread 40 needs more.
because: danger
fixed: lower = (1ull << r) - 1;
```

You can now let a group vote, and count the hands below yours. <<qid:hip_mas_04>> puts it together.

```checkpoint
predict: What does this print?
  code:
    std::cout << (1ull << 4) - 1;
  answer: 15
  why: 16 - 1. In bits: 8 + 4 + 2 + 1.
  miss: First the shift, then take 1 away.
choose: Which places does `(1ull << 4) - 1` keep?
  ( ) Only place 4 | That is the shift alone.
  (x) Places 0 to 3 | Yes, four of them, all below 4.
  ( ) Places 0 to 4 | Place 4 itself is empty.
choose: What does place 2 in the ballot of a tile stand for?
  ( ) Lane 2 of the wave | Only in the first tile of a wave.
  (x) Thread 2 of the tile | Yes, counted from 0.
  ( ) Two hands up | One place holds one hand.
```

## Two squares on one whiteboard {#mas.lds-launch}

You can ask for LDS at the launch, as in <<sec:hip:ama.lds>>. The launch wants one number of bytes for the whole block. If your kernel needs two squares of numbers there, add them up before you ask.

A square of 32 rows with 32 floats in each has 32 * 32 floats, and each takes 4 bytes. Then come two of them:

```widget cell id=two-squares
title: How many bytes?
code:
  size_t side = {{s:int 1..96=32}};
  size_t bytes =
      2 * side * side
      * sizeof(float);
  std::cout << bytes;
output: {{8 * s * s}}
```

The whiteboard of a stand in the Bowl has [[lds-launch-limit|65536 bytes]]. Twice the side is not twice the room, but four times:

```widget scene id=overfull
title: Two squares, side by side
step: Sides of 32. There is a lot of white left.
  meter whiteboard 8192/65536
step: Sides of 64. Half of it is used.
  meter whiteboard 32768/65536
step: Sides of 96. That would be 73728 bytes. The launch fails.
  meter whiteboard 65536/65536
  tile "still missing" "8192 bytes"
```

The compiler cannot warn you, because it does not know the number. The launch is refused, and the kernel never runs. The note from <<sec:hip:intro.waiting>> says `hipErrorInvalidValue`. So ask after such a launch:

```hip item id=blur
__global__ void blur(
    float* shade) {
  // what one thread does
}
```

```hip body id=ask-for-two uses=blur
float* d_shade = nullptr;
size_t bytes =
    2 * 32 * 32 * sizeof(float);
blur<<<4, 256, bytes>>>(d_shade);
HIP_CHECK(hipGetLastError());
```

You can now work out the room for a launch before the GPU says no. <<qid:hip_mas_09>> has two squares for you.

```checkpoint
predict: One square with sides of 32. How many bytes?
  code:
    std::cout
      << 32 * 32 * sizeof(float);
  answer: 4096
  why: 1024 floats, 4 bytes each.
  miss: 32 times 32, and then 4 bytes for each.
choose: What does a launch do that asks for too much LDS?
  ( ) It runs with less | The kernel would write past the end.
  ( ) It stops the program at once | It only leaves a note.
  (x) It does not run, and leaves an error for you | Yes. Somebody has to read it.
```

## Finish the port by hand {#mas.hand-port}

Mrs Okonkwo reads the handbook for stewards once more. The robot has been through it, and the cover looks splendid. On page 3 it still says "32 to a bench".

You met the robot in <<sec:hip:int.hipify>>. What it cannot do is left to you, and that part is called the [[hand-port|hand port]]. Go through the kernel with five questions:

- Is there a mask of eight f? The full one is `~0ull`.
- Does a mask sit in an `unsigned int`? It needs `unsigned long long`.
- Is it counted by `__popc`, or searched by `__ffs`? Take `__popcll` and `__ffsll`.
- Is there a 32, or a 31, that means the bench? Write `warpSize`, and `warpSize - 1`.
- Is there a vote inside an `if`? Then only the lanes in there are asked. [[vote-before-branch|Vote before the if]].

```widget scene id=inspection
title: Five fingers on one kernel
step: Eight f are 32 ones. Half the bench has no place in this mask.
  expr __ballot_sync({0xffffffff}, fine)
step: The answer has 64 bits. This box has 32.
  expr {unsigned int} on_list = ...
step: This one counts 32 bits and drops the rest.
  expr {__popc}(on_list)
step: This is the rest after 32. Lane 32 becomes a second lane 0.
  expr threadIdx.x & {31}
step: In here one lane is left, so it votes alone.
  expr if (lane_no == 0) {__ballot(fine)}
```

`x & 31` is a quick way to write `x % 32`. That works for 32 because it is a power of two. Here is the kernel when you are done:

```hip item id=all-on-time
__global__ void all_on_time(
    const int* late,
    int* d_count) {
  int lane_no =
      threadIdx.x % warpSize;
  unsigned long long on_list =
      __ballot_sync(~0ull,
          late[threadIdx.x] == 0);
  int heads = __popcll(on_list);
  if (lane_no == warpSize - 1) {
    atomicAdd(d_count, heads);
  }
}
```

It says `~0ull` and lets the last lane write, so it wants full benches.

The compiler finds the first of the five by itself, and it stops at `__ffs` with a 64-bit mask. About the rest it keeps quiet, unless you ask it for more warnings. Repair only what it complains about, and the program builds, runs, and counts 32 lanes at most. That is worse than an error, because it looks fine. That is why you go through the list with a finger, like Mrs Okonkwo.

```widget cell id=on-time
given: unsigned long long wake_up;
task: wake_up is the result of a ballot. Count its lanes, in an int named on_time.
ctx: fn __global__ void _q(unsigned long long wake_up)
start: int on_time =
needs: __popcll
key: int on_time = __popcll(wake_up);
accept: unsigned int on_time = __popcll(wake_up);
accept: auto on_time = __popcll(wake_up);
accept: int on_time; on_time = __popcll(wake_up);
accept: int on_time = 0; on_time += __popcll(wake_up);
reject: int on_time = __popc(wake_up); => missing `__popcll`
reject: int on_time = __ffsll(wake_up); => missing `__popcll`
reject: int on_time = __popcll(wake_up) => missing `;`
coach: (^|[^_])_?popcll => Two underscores in front: __popcll
coach: __popc\s*\( => That counts 32 bits. The mask has 64.
coach: __ffs => That looks for the lowest lane. You want a count.
coach: =\s*wake_up => That is the mask itself. Count its ones.
coach: ^(?![\s\S]*\bon_time\b) => The name, letter for letter: on_time
coach: ^\s*((std::)?size_t|(unsigned\s+)?long|float|double)\s => Make it an int.
coach: ^\s*on_time => It needs a type in front.
coach: on_time\s*\{ => Use = here, not { }.
coach: ballot => The vote is over. wake_up is its result.
coach: &\s*wake => Hand over the mask, not its address.
coach: [^;]\s*$ => One mark is missing at the very end.
miss: An int, and the call that counts ones in 64 bits.
```

You can now go through a port with a list, and put it right. <<qid:hip_mas_05>> gives you such a kernel.

```checkpoint
choose: Which of these does the compiler say nothing about?
  ( ) `__ballot_sync` with a mask of eight f | HIP refuses it: the mask must have 64 bits.
  (x) A 32 that stands for the bench | Yes. To the compiler, it is a number like any other.
  ( ) `warpSize` in code for the host | It does not exist there.
spot: This always counts 1 or 0. Which line is to blame?
  given:
    int fine = 1, lane_no = 0;
    int* d_count = nullptr;
  code:
    bool first = lane_no == 0;
    unsigned long long m = 0;
    if (first) m = __ballot(fine);
    int heads = __popcll(m);
    if (first)
      atomicAdd(d_count, heads);
  answer: 3
  why: Inside the if, lane 0 is alone. Nobody else is asked.
  because: danger
  fixed: m = __ballot(fine);
choose: Which type holds the result of a ballot?
  ( ) `int` | It has 32 bits here.
  ( ) `unsigned int` | It loses the upper half of the bench.
  (x) `unsigned long long` | Yes, 64 bits, one for each lane.
```

## First the scoreboard, then the whistle {#mas.fences}

Something has happened in Ditchwater. The referee blows his whistle, and everybody in the office looks up at the scoreboard. It is empty. The man with the numbers is still on the ladder.

The host can look on while a kernel runs. For that you need memory that both can use. We ask for it with `hipHostMallocMapped`, as in <<sec:hip:intro.pinned>>. Our kernel puts its results there. Then it raises a [[publish-flag|flag]], a number that says "ready". The office watches the flag. When it goes up, it reads the results.

But a GPU does not promise that others see your writes in the order in which you made them. The flag may be up there first. So you put a [[memory-fence|fence]] in between. What a thread wrote before its fence is there for others before the things that it writes after it.

```hip item id=board-and-whistle
__global__ void full_time(
    float* h_board,
    int* h_ready) {
  h_board[threadIdx.x] = 0.5f;
  __threadfence_system();
  __syncthreads();
  if (threadIdx.x == 0) {
    atomicExch_system(h_ready, 1);
  }
}
```

It takes three steps for one block:

- Every thread writes, and calls the fence. A fence only puts my own writes in order. It waits for nobody.
- `__syncthreads()` waits. Now all have fenced.
- One thread raises the flag. `atomicExch` is an atomic that puts a new number in the place of the old one.

What ends in [[system-scope|_system]] counts for the host too. Plain `__threadfence()` is only for the threads of this GPU.

The office has a duty as well: it must look at the flag afresh each time. In a plain loop on `*h_ready`, the compiler may read the number once and keep it. So the office reads it with an atomic load, a read that no compiler may skip.

```widget scene id=scoreboard-then-whistle
title: Nobody whistles too early
step: The threads write their results. The office watches the flag.
  lane "thread 0" "writes"
  lane "thread 1" "still writes"
  box flag int 0
  lane office "flag is 0"
step: Thread 0 calls its fence. Its own result is safe. Thread 1 is not so far.
  lane "thread 0" "fence"
  lane "thread 1" "still writes"
  box flag int 0
  lane office "flag is 0"
step: Thread 0 waits at the barrier.
  lane "thread 0" "barrier" wait
  lane "thread 1" "fence"
  box flag int 0
  lane office "flag is 0"
step: All have met. Every result stands on the board.
  lane "thread 0" "goes on"
  lane "thread 1" "goes on"
  box flag int 0
  lane office "flag is 0"
step: Thread 0 raises the flag.
  lane "thread 0" "flag up"
  lane "thread 1" "done"
  box flag int 1 write
  lane office "flag is 1" read
step: Now the office reads the results. All of them are there.
  lane "thread 0" "done"
  lane "thread 1" "done"
  box flag int 1
  lane office "reads the board" read
```

```widget spot id=too-early
prompt: Which line can send the office to an empty board?
given:
  __device__ void whistle() {}
  float* h_board = nullptr;
code:
  bool first = threadIdx.x == 0;
  h_board[threadIdx.x] = 0.5f;
  __threadfence_system();
  if (first) whistle();
answer: 4
why: Thread 0 has fenced only its own result. The others may still be writing.
because: danger
fixed: __syncthreads(); if (first) whistle();
```

If the host only reads after `hipDeviceSynchronize()`, you need none of this. The wait takes care of it.

You can now tell the host that you are ready, and mean it. The last question of the book is <<qid:hip_mas_10>>.

```checkpoint
choose: What does a fence do?
  ( ) It waits until all threads have written | That is the barrier.
  (x) It puts my own writes in order for others | Yes, and only mine.
  ( ) It keeps others away from the memory | It is no lock.
choose: Which line waits for the other threads of the block?
  ( ) `__threadfence_system();` | It waits for no other thread.
  (x) `__syncthreads();` | Yes. They all meet there.
  ( ) `atomicExch_system(h_ready, 1);` | It only puts a number in place.
spot: The office is watching. Which line forgets that?
  given:
    int* h_drums = nullptr;
    int* h_done = nullptr;
  code:
    int my_card = threadIdx.x;
    h_drums[my_card] = 7;
    __threadfence();
    __syncthreads();
    if (my_card == 0)
      atomicAdd_system(h_done, 1);
  answer: 3
  why: That fence is for this GPU only. The host needs the one that ends in _system.
  because: danger
  fixed: __threadfence_system();
```

## Recap, and goodbye {#mas.recap}

The final whistle. Nobody scored, and what a game it was.

- One lane fetches for the whole wave: <<sec:hip:mas.aggregation>>.
- A scan gives running totals: <<sec:hip:mas.scan>>.
- One call adds, one finds the same number: <<sec:hip:mas.calls>>.
- The wrapper protects the comma: <<sec:hip:mas.templates>>.
- Tiles have a fixed size: <<sec:hip:mas.tiles>>. They vote too: <<sec:hip:mas.tile-votes>>.
- Add up the LDS before you launch: <<sec:hip:mas.lds-launch>>.
- Five questions finish a port: <<sec:hip:mas.hand-port>>.
- Results, fence, barrier, flag: <<sec:hip:mas.fences>>.

Ten questions are left: <<qid:hip_mas_01>>.

This was the last page. You came to hold up one card. Now you can read a kernel for thousands of threads, and find the line that is wrong.

Next comes a real GPU, and patience. It shows you what this page could not: how fast a kernel is, and why it is not. AMD's rocPRIM has scans ready-made. Compare yours with it.

Mind the puddle on your way out. Your card stays under the seat.
