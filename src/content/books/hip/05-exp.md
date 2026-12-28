## Stream 0 has right of way {#exp.null-stream}

The groundsman at the Bowl owns a roller as heavy as a small planet. When he crosses the grass, everybody keeps off. And he does not start while somebody is still on it.

You have made streams of your own in <<sec:hip:ama.streams>>. The default stream has the number 0, and it is also called the [[null-stream|null stream]]. It is the groundsman. What you put into stream 0 waits for the work that is already in your ordinary streams. What you put into those afterwards waits for stream 0.

```hip item id=cheer
__global__ void cheer() {
  // what one thread does
}
```

```hip body id=roller uses=cheer
hipStream_t drums;
HIP_CHECK(
    hipStreamCreate(&drums));
cheer<<<4, 64, 0, drums>>>();
cheer<<<4, 64>>>();
cheer<<<4, 64, 0, drums>>>();
HIP_CHECK(
    hipStreamDestroy(drums));
```

The short launch has four places too: blocks, threads, extra bytes, stream. The one in the middle names no stream, so it goes to stream 0. The third one has to wait for it. Nothing is wrong here. It only takes longer, and nobody tells you why.

```widget scene id=right-of-way
title: The roller comes
step: Two ordinary streams work side by side.
  lane drums "kernel A"
  lane songs "kernel B"
  lane "stream 0" "empty"
step: A launch without a stream goes to stream 0. It waits until the others are through.
  lane drums "kernel A"
  lane songs "kernel B"
  lane "stream 0" "kernel C" wait
step: Now it runs. New work in drums and songs has to wait.
  lane drums "kernel D" wait
  lane songs "kernel E" wait
  lane "stream 0" "kernel C"
step: Had songs been non-blocking, it would have gone on all the time. Only drums would wait.
  lane drums "kernel D" wait
  lane songs "kernel E"
  lane "stream 0" "kernel C"
```

### A path round the grass

A [[non-blocking-stream|non-blocking stream]] and stream 0 do not wait for each other. You ask for one when you make it. `hipStreamCreateWithFlags` takes the address of the stream, as before, and then the kind you want: `hipStreamNonBlocking`.

Inside such a stream, the work still runs in order. But if it needs something from stream 0, you now have to take care of the waiting yourself.

You can now say what stream 0 holds up, and how a stream gets out of its way. <<qid:hip_exp_06>> asks for such a stream.

```checkpoint
choose: Which streams wait for work in stream 0?
  ( ) All streams of the GPU | One kind does not.
  (x) The ordinary ones | Yes. And stream 0 waits for them.
  ( ) None, every stream is on its own | That holds between your own streams.
choose: What does `hipStreamNonBlocking` change?
  ( ) The kernels in the stream no longer wait for each other | They still run in order.
  (x) This stream and stream 0 no longer wait for each other | Yes, in both directions.
  ( ) The host no longer waits for a launch | It never did.
fill: Make a stream that ignores stream 0.
  given: hipStream_t songs;
  code:
    HIP_CHECK(
      hipStreamCreateWithFlags(
        &songs, [[1]]));
  blank: hipStreamNonBlocking | the kind of stream
  wrong: cudaStreamNonBlocking => That is the CUDA name.
  wrong: 0 => That gives an ordinary stream.
  why: Now nobody has to wait for the roller.
```

## A clock on the GPU {#exp.events}

Bernard notes the time of everything. "Turn your cards," he says, and stops his watch. Two seconds! A record. But he has timed a sentence. The cards are still turning.

A clock on the host makes the same mistake. You know from <<sec:hip:intro.waiting>> that a launch returns at once. And if you wait before you look, you have timed the way there and back as well.

So the note has to be taken on the other side. An [[event]] is a marker that you put into a stream. When the stream gets to it, the time is written down. One marker goes in front of the kernel, and one behind it:

```hip item id=cheer
__global__ void cheer() {
  // what one thread does
}
```

```hip body id=two-marks uses=cheer
hipStream_t drums;
hipEvent_t go, done;
HIP_CHECK(
    hipStreamCreate(&drums));
HIP_CHECK(hipEventCreate(&go));
HIP_CHECK(hipEventCreate(&done));
HIP_CHECK(
    hipEventRecord(go, drums));
cheer<<<4, 64, 0, drums>>>();
HIP_CHECK(
    hipEventRecord(done, drums));
```

All three go into the same stream, so they stay in this order and nothing else gets in between.

```widget scene id=two-markers
title: Marker, kernel, marker
step: The host drops three things into the stream and walks on.
  lane host "goes on"
  lane drums "go, cheer, done" new
step: The stream gets to the first marker. The time is noted.
  lane host "does something else"
  lane drums "go" read
  box go time 20.0 write
step: The kernel runs, for as long as it takes.
  lane host "does something else"
  lane drums "cheer"
  box go time 20.0
step: The second marker. The time is noted again.
  lane host "does something else"
  lane drums "done" read
  box go time 20.0
  box done time 23.5 write
step: The host waits for the second marker, then asks. 3.5 milliseconds.
  lane host "waits, then asks" read
  box go time 20.0
  box done time 23.5
  box took float 3.5 new
```

### Reading the clock

The difference is [[event-timing|the time]] that you want. Wait for the second marker first:

```hip item id=time-between
float time_between(
    hipEvent_t go,
    hipEvent_t done) {
  float took = 0;
  HIP_CHECK(
      hipEventSynchronize(done));
  HIP_CHECK(hipEventElapsedTime(
      &took, go, done));
  return took;
}
```

The answer is in milliseconds, not in seconds. A thousand of them make one second.

Time a kernel more than once. The first run often takes longer, because HIP may still have to bring the code to the GPU. And when you need the markers no more, give each back with `hipEventDestroy`.

```widget spot id=too-soon
prompt: Now and then this stops with hipErrorNotReady. Which line is to blame?
given:
  hipEvent_t go, done;
  float took = 0;
code:
  HIP_CHECK(
    hipEventSynchronize(go));
  HIP_CHECK(hipEventElapsedTime(
    &took, go, done));
answer: 2
why: It waits for the first marker only. The second may have no time yet.
because: danger
fixed: hipEventSynchronize(done));
```

You can now time a kernel, and you know why Bernard cannot. <<qid:hip_exp_01>> is waiting.

```checkpoint
choose: When does an event get its time?
  ( ) When the host calls `hipEventRecord` | That call puts the marker in the queue.
  (x) When the stream gets to it | Yes. By then the host may be far away.
  ( ) When the host asks for it | By then it should have one.
choose: `took` holds 5 after `hipEventElapsedTime`. How long was that?
  ( ) 5 seconds | A GPU would be ashamed.
  (x) 5 milliseconds | Yes, five thousandths of a second.
  ( ) 5 minutes | The drummers would go home.
spot: Tim wants to time cheer, in drums. One marker is in the wrong stream.
  given:
    __global__ void cheer() {}
    hipStream_t drums;
    hipEvent_t go, done;
  code:
    void time_it() {
      HIP_CHECK(
        hipEventRecord(go, 0));
      cheer<<<1, 64, 0, drums>>>();
      HIP_CHECK(hipEventRecord(
        done, drums));
    }
  answer: 3
  why: This one goes into stream 0. Both belong in the stream of the kernel.
  because: danger
  fixed: hipEventRecord(go, drums));
```

## Look, do not touch {#exp.peek}

There is a note on the tea hut. "Out of milk." If you take it down, you know about the milk, and nobody else does.

You met HIP's note in <<sec:hip:intro.waiting>>. `hipGetLastError()` reads it and wipes it. That is right for the code that deals with the trouble. Other code only wants to look. For that there is [[peek-error|hipPeekAtLastError()]]:

```hip item id=only-look
void only_look() {
  if (hipPeekAtLastError()
      != hipSuccess) {
    std::cerr << "Trouble!\n";
  }
}
```

It returns the same status, and the note stays where it is.

```widget scene id=the-note
title: Two ways to read a note
step: A launch was refused. HIP has noted down why.
  tile note "hipErrorInvalidValue" new
step: hipPeekAtLastError reads the note. It is still there.
  tile note "hipErrorInvalidValue" read
  box peeked status "invalid value" new
step: hipGetLastError reads it too, and takes it down.
  tile note "hipErrorInvalidValue" gone
  box peeked status "invalid value"
  box got status "invalid value" new
```

Ask once more with either call, and you get `hipSuccess`. The trouble is not over. The note is gone.

Say you write a small tool that other people call from their programs. If it takes the note down, their own check finds nothing, and they look for the mistake for a week. So let it peek.

You can now read the last error and leave it for others. That is <<qid:hip_exp_02>>.

```checkpoint
choose: A launch was refused. You call `hipPeekAtLastError()`, and then `hipGetLastError()`. What does the second call return?
  (x) The error | Yes. Peeking left it there.
  ( ) `hipSuccess` | That would be so after two calls of hipGetLastError.
  ( ) Nothing | Both calls return a status.
fill: This tool is for other people's programs. It must leave the note alone.
  code:
    hipError_t seen =
        [[1]]();
  blank: hipPeekAtLastError | the call
  wrong: hipGetLastError => That one takes the note down.
  wrong: cudaPeekAtLastError => That is the CUDA name.
  wrong: hipPeekAtLastError() => Only the name. The round brackets are there already.
  why: It looks and touches nothing.
```

## Moving a one left {#exp.shifts}

An empty bench, and on it one fan in a red hat. He sits at place 0. "Three places along, please," says Mrs Okonkwo. Now the red hat is at place 3, and the rest of the bench is as empty as before.

You learned to read a mask in <<sec:hip:ama.bits>>. Here you make one. The bit of lane 0 is worth 1. For the bit of any other lane, move that 1 along:

```hip body id=red-hat
std::cout << (1ull << 3);
```

```output
8
```

Read `1ull << 3` as "a one, moved by three places". This is a [[lane-bit|shift]]. The two arrows are old friends. Next to `std::cout` they print. Between two whole numbers they move bits. The round brackets keep the two jobs apart.

```widget scene id=slide
title: The red hat moves
step: A one at place 0. The mask is worth 1.
  row bits 1!read 0 0 0 0 0 0 0
  expr {1ull}
step: One place along. It is worth 2.
  row bits 0 1!new 0 0 0 0 0 0
  expr 1ull << {1}
step: Three places from the start. It is worth 8.
  row bits 0 0 0 1!new 0 0 0 0
  expr 1ull << {3}
step: Place 40 is there too, far outside this picture. A plain 1 has only the places 0 to 31.
  row bits 0 0 0 0 0 0 0 0
  expr 1ull << {40}
```

Why is it called a left shift, when the hat moves to the right? On paper, people write the smallest place of a number on the right. Our bench starts on the left. The bits do not mind.

Each step doubles the worth, as long as there is room. That goes for other numbers than 1, too:

```widget cell id=three-along
title: Three places along
code:
  int start = {{s:int 0..99=1}};
  std::cout << (start << 3);
output: {{8 * s}}
```

### Room for lane 63

A plain `1` is an `int`, and on our machines that has 32 places. Our waves go up to lane 63. Move the 1 further than it has room, and C++ promises nothing. So take [[shift-width|1ull]]: a one with 64 places.

```widget spot id=no-room
prompt: Which line is wrong, though the compiler says nothing?
code:
  int lane_no = 40;
  unsigned long long hat;
  hat = 1 << lane_no;
answer: 3
why: The 1 has 32 places. That the box on the left has 64 comes too late, because the shift is done first.
because: danger
fixed: hat = 1ull << lane_no;
```

Leave out one l, and `1ul` works on Linux. On Windows it has 32 places again.

You can now build the bit of any lane. <<qid:hip_exp_03>> wants one.

```checkpoint
predict: What does this print?
  code:
    std::cout << (1ull << 4);
  answer: 16
  why: 1, 2, 4, 8, 16. Four times the double.
  miss: Start with 1 and double it four times.
choose: Why `1ull` and not `1` in a lane mask?
  ( ) It is faster | It is about room.
  (x) A plain 1 has no place for lanes 32 to 63 | Yes. A HIP mask has 64 places.
  ( ) The compiler refuses the 1 | It says nothing. That is the trouble.
choose: What is the highest lane number on `gfx942`?
  (x) 63 | Yes. 64 lanes, counted from 0.
  ( ) 64 | Lane 0 is the first one.
  ( ) 31 | That was the Shed.
```

## Both, or at least one {#exp.and-or}

Mrs Okonkwo has two lists of the same bench. One says who has a scarf. The other says who has a drum. Who has both? She lays one sheet over the other and holds them up to the light.

Her lists are masks, and two signs lay them over each other:

```hip body id=two-lists
int scarves = 12;
int drums = 10;
std::cout << (scarves & drums)
  << ' ' << (scarves | drums);
```

```output
8 14
```

12 is 8 + 4, so lanes 2 and 3 have a scarf. 10 is 8 + 2, so lanes 1 and 3 have a drum. `&` keeps the bits that are 1 in both numbers. That is [[bitwise-and|and]]. `|` keeps the bits that are 1 in at least one of them. That is [[bitwise-or|or]].

```widget scene id=two-stencils
title: One sheet over the other
step: Four lanes and two masks. Lane 0 is on the left.
  row scarves 0 0 1 1
  row drums 0 1 0 1
step: And. Only lane 3 is on both lists.
  row scarves 0 0 1 1!read
  row drums 0 1 0 1!read
  row both 0 0 0 1!new
step: Or. Lanes 1, 2 and 3 are on at least one.
  row scarves 0 0 1!read 1!read
  row drums 0 1!read 0 1!read
  row either 0 1!new 1!new 1!new
```

You know `&` in front of a name, where it means the address. Between two numbers it means and. It also has a big brother, `&&`, and that one does another job: it joins two questions, and its answer is yes or no.

```widget spot id=one-too-many
prompt: This should print 8 and prints 1. Which line is to blame?
code:
  int scarves = 12;
  int drums = 10;
  int both = scarves && drums;
  std::cout << both;
output: 8
answer: 3
why: && asks whether both numbers are something else than 0. They are, so it says 1.
because: wrong result
fixed: int both = scarves & drums;
```

```widget cell id=loud-scarves
given:
  unsigned long long scarves;
  unsigned long long drums;
task: Make a mask named loud_scarves, with the lanes that are in scarves and also in drums.
ctx: fn __global__ void _q(unsigned long long scarves, unsigned long long drums)
start: unsigned long long
key:
  unsigned long long loud_scarves =
      scarves & drums;
accept: auto loud_scarves = scarves & drums;
accept: uint64_t loud_scarves = scarves & drums;
accept: unsigned long long loud_scarves = scarves; loud_scarves &= drums;
accept: unsigned long long loud_scarves; loud_scarves = scarves & drums;
reject: unsigned long long loud_scarves = scarves && drums; => mismatch
reject: unsigned long long loud_scarves = scarves | drums; => mismatch
reject: unsigned long long loud_scarves = scarves + drums; => mismatch
reject: unsigned long long loud_scarves = scarves & drums => missing `;`
coach: &&|\band\b => One & lays the masks over each other.
coach: \| => That also keeps lanes that are in one list only.
coach: \^|\+ => The sign for and is &.
coach: ^(?![\s\S]*\bloud_scarves\b) => The name, letter for letter: loud_scarves
coach: ^\s*loud => It needs a type in front.
coach: ^\s*unsigned\s+long\s+loud => On Windows that has 32 bits. One more long.
coach: ^\s*(int|unsigned\s+int|unsigned)\s+loud => A mask needs 64 bits.
coach: [^;]\s*$ => One mark is missing at the very end.
miss: The type of a mask, the name, and both lists with one sign between them.
```

### Telling the whole bench

In <<sec:hip:int.trades>>, partners traded their numbers and added them up. Trade with or instead, and news gets round. Say lane 2 has a wet seat:

```hip item id=pass-it-on
__global__ void pass_it_on(
    int* wet) {
  int mine = wet[threadIdx.x];
  mine |= __shfl_xor_sync(
      __activemask(), mine, 1);
  wet[threadIdx.x] = mine;
}
```

```hip body id=wet-seat uses=pass-it-on
int* wet = nullptr;
HIP_CHECK(hipMallocManaged(
    &wet, 8 * sizeof(int)));
for (int k = 0; k < 8; ++k) {
  wet[k] = k == 2;
}
pass_it_on<<<1, 8>>>(wet);
HIP_CHECK(hipDeviceSynchronize());
for (int k = 0; k < 8; ++k) {
  std::cout << wet[k] << ' ';
}
HIP_CHECK(hipFree(wet));
```

```output
0 0 1 1 0 0 0 0
```

`a |= b` is short for `a = a | b`, like `+=`. One trade, and the partner at distance 1 knows. Do the other distances as well, and every lane knows whether somebody is wet. With `&=`, every lane learns whether all of them are.

You can now lay two masks over each other, and spread a yes over a wave. Both are in <<qid:hip_exp_09>>.

```checkpoint
predict: 6 is 4 + 2, and 3 is 2 + 1.
  code:
    std::cout << (6 & 3);
  answer: 2
  why: Only the 2 is in both.
  miss: Which of the parts do they share?
predict: The same two, with the other sign.
  code:
    std::cout << (6 | 3);
  answer: 7
  why: 4, 2 and 1. The 2 counts once.
  miss: Take every part that is in at least one of them.
choose: Which sign keeps only the lanes that are in both masks?
  (x) & | Yes. A lane that is on one list only is left out.
  ( ) \| | That keeps the lanes of either list.
  ( ) && | That asks a question and answers with yes or no.
```

## How many before me? {#exp.ranks}

Four drummers sit on the bench, at places 1, 3, 4 and 6. Four stools stand by the grass, side by side. Who gets which? Nobody has to call out names. Each drummer counts the drummers before him. None before me? The first stool is mine.

That number is a [[lane-rank|rank]]. A wave finds it in two steps, and every lane does them at the same time. We launch only one wave here, so the number of a lane is also its place in the row.

First, leave out everybody who is not below you. [[lower-lanes|__lanemask_lt()]] gives each lane a mask of the active lanes below its own. The lt is short for less than. Lay that mask over the list with `&`, as in <<sec:hip:exp.and-or>>. What is left are the drummers before you. Second, count them:

```hip item id=take-a-stool
__global__ void take_a_stool(
    const int* drum,
    int* stools) {
  int lane_no =
      threadIdx.x % warpSize;
  int mine = drum[lane_no];
  unsigned long long chosen =
      __ballot(mine);
  unsigned long long earlier =
      chosen & __lanemask_lt();
  int before_me =
      __popcll(earlier);
  if (mine) {
    stools[before_me] = lane_no;
  }
}
```

```hip body id=four-stools uses=take-a-stool
int h[8] = {0, 1, 0, 1,
            1, 0, 1, 0};
int* drum = nullptr;
int* stools = nullptr;
HIP_CHECK(hipMallocManaged(
    &drum, sizeof(h)));
HIP_CHECK(hipMallocManaged(
    &stools, 4 * sizeof(int)));
for (int k = 0; k < 8; ++k) {
  drum[k] = h[k];
}
take_a_stool<<<1, 8>>>(
    drum, stools);
HIP_CHECK(hipDeviceSynchronize());
for (int k = 0; k < 4; ++k) {
  std::cout << stools[k] << ' ';
}
HIP_CHECK(hipFree(drum));
HIP_CHECK(hipFree(stools));
```

```output
1 3 4 6
```

Four stools, four drummers, no gap. You need this whenever only some lanes have a result, and the results should lie side by side.

```widget scene id=closing-gaps
title: Lane 4 looks for its stool
step: Eight lanes here, 64 on the GPU. Four of them are chosen.
  row chosen 0 1!read 0 1!read 1!read 0 1!read 0
step: Lane 4 gets a mask of everybody below it.
  row chosen 0 1 0 1 1 0 1 0
  row lower 1!new 1!new 1!new 1!new 0 0 0 0
step: Both together. Lanes 1 and 3 are left.
  row chosen 0 1 0 1 1 0 1 0
  row lower 1 1 1 1 0 0 0 0
  row earlier 0 1!new 0 1!new 0 0 0 0
step: Two before me. So lane 4 has rank 2, the third stool.
  row earlier 0 1!read 0 1!read 0 0 0 0
  row ranks _ 0 _ 1 2!new _ 3 _
```

A lane that is not chosen gets a number as well. It must not use it, and the `if` sees to that.

```widget spot id=gaps
prompt: Four stools, and lane 6 falls off. Which line is to blame?
given:
  int lane_no = 0, before_me = 0;
  int* stools = nullptr;
code:
  int my_stool = lane_no;
  stools[my_stool] = 1;
answer: 1
why: Lane 6 wants stool 6. It needs its rank.
because: danger
fixed: int my_stool = before_me;
```

You can now close the gaps. <<qid:hip_exp_04>> asks for such a number.

```checkpoint
choose: Lanes 2, 5 and 9 are chosen. What is the rank of lane 9?
  (x) 2 | Yes. Lanes 2 and 5 sit before it.
  ( ) 3 | Count the others, not yourself.
  ( ) 9 | That is its place, gaps and all.
choose: What does `__lanemask_lt()` hold for lane 0?
  (x) 0 | Yes. Nobody sits below place 0.
  ( ) 1 | That would be lane 0 itself.
  ( ) All the other lanes | They are above it.
fill: Count the drummers in the mask.
  given: unsigned long long earlier = 10;
  code:
    int before_me = [[1]](earlier);
  blank: __popcll | the call
  wrong: __popc => That one looks at 32 bits only.
  wrong: popcll => Two underscores in front.
  why: It counts the ones in all 64 bits.
```

## The lowest lane speaks {#exp.leader}

A bench wants tea. Who goes? Suddenly everybody is looking at their shoes. So the Bowl has a rule: the thirsty fan at the lowest place goes. Nobody has to argue, because everybody can see who that is.

This lane is the [[leader-lane|leader]] of a mask. You look for the lowest bit that is 1, and [[find-first-set|__ffsll]] finds it. The name comes from "find first set", and a bit is set when it is 1.

```hip item id=who-goes
__global__ void who_goes(
    const int* thirsty,
    int* out) {
  int lane_no =
      threadIdx.x % warpSize;
  unsigned long long wish =
      __ballot(thirsty[lane_no]);
  int first = __ffsll(wish) - 1;
  if (lane_no == first) {
    out[0] = lane_no;
  }
}
```

Every lane works out the same answer. Then one of them acts.

### Counting from 1, for once

Why the minus 1? Everything here counts from 0, and `__ffsll` counts places from 1. So it can keep the 0 for "no bit is set at all".

```widget scene id=spokesman
title: Lanes 2 and 5 want tea
step: The mask of the thirsty. Lane 0 is not among them.
  row wish 0 0 1 0 0 1 0 0
step: The lowest 1 stands in the third place. So the call says 3.
  row wish 0 0 1!read 0 0 1 0 0
  expr {__ffsll(wish)} is 3
step: Lanes count from 0. Take 1 away, and you have the lane.
  row wish 0 0 1!read 0 0 1 0 0
  expr 3 - 1 is {2}
```

Forget the minus 1, and the wrong fan goes, or nobody does. For a mask without a single 1, the sum gives -1. No lane has that number.

```widget spot id=wrong-fan
prompt: Which line sends the wrong fan?
given:
  unsigned long long wish = 36;
  int* out = nullptr;
code:
  int lane_no =
    threadIdx.x % warpSize;
  int first = __ffsll(wish);
  if (lane_no == first) {
    out[0] = lane_no;
  }
answer: 3
why: It counts from 1, and lanes count from 0.
because: danger
fixed: int first = __ffsll(wish) - 1;
```

Sometimes you want to ask the full wave, and be sure of it. `__ballot_sync` is a vote that takes a mask first, like the other calls that end in `_sync`. You know the mask for everybody from <<sec:hip:int.hipify>>.

You can now find the lane that speaks for the others. Two questions are waiting: <<qid:hip_exp_05>> and <<qid:hip_exp_08>>.

```checkpoint
choose: Only lane 3 is set. What does `__ffsll` give?
  ( ) 3 | That is the lane. The call counts from 1.
  (x) 4 | Yes, the fourth place.
  ( ) 8 | That is what the bit is worth.
fill: Turn the place into a lane number.
  given: unsigned long long wish = 8;
  code:
    int first =
        __ffsll(wish) [[1]];
  blank: - 1 or -1 | the last step
  wrong: + 1 => The other way. It counts one too many already.
  why: Places from 1, lanes from 0.
choose: Why is the leader not always lane 0?
  (x) Lane 0 may not be in the mask | Yes. It may not be thirsty, or it sits this one out.
  ( ) Lane 0 is reserved for the GPU | It is a lane like the others.
  ( ) Because the lanes change places | They never do.
```

## Counting benches from the office {#exp.host-waves}

The office wants to know how many benches are in use. Three stands with 100 fans in each, 64 to a bench. That is 300 fans, and five benches have room for 320. So five? No, six. Nobody sits with one leg in the next stand.

As in <<sec:hip:ama.waves>>, every block is cut into waves by itself. So round up for one block first, and then multiply by the blocks. This time the host does the sum, and it cannot use `warpSize`. It looks at the [[host-wave-size|sheet of the GPU]]:

```hip body id=ask-the-sheet
hipDeviceProp_t sheet;
HIP_CHECK(hipGetDeviceProperties(
    &sheet, 0));
int lanes = sheet.warpSize;
int in_a_block = 100;
int extra = lanes - 1;
int benches =
    (in_a_block + extra) / lanes;
int all = 3 * benches;
```

The field has the same name, but it is a plain number on the host.

```widget cell id=benches-in-use
title: 64 to a bench
code:
  int stands = {{stands:int 1..99=3}};
  int full = {{full:int 0..9=1}};
  int late = {{late:int 1..64=36}};
  int fans = full * 64 + late;
  int one = (fans + 63) / 64;
  std::cout << stands * one;
output: {{stands * full + stands}}
```

```widget spot id=no-ticket
prompt: This runs in the office. Which line does the compiler refuse?
given: hipDeviceProp_t sheet;
code:
  int count_them(int fans) {
    int extra = warpSize - 1;
    return fans + extra;
  }
answer: 2
fixed: int extra = sheet.warpSize - 1;
why: warpSize exists only in code for the GPU. The host reads it from the sheet.
```

You can now count waves on the host. In <<qid:hip_exp_10>>, `threads` means the threads of one block.

```checkpoint
predict: One block of 200 threads, waves of 64. How many waves?
  code:
    std::cout << (200 + 63) / 64;
  answer: 4
  why: Three waves hold 192. Eight threads need one more.
  miss: 263 divided by 64, without the rest.
predict: Four blocks of 100 threads, waves of 64.
  code:
    int one = (100 + 63) / 64;
    std::cout << 4 * one;
  answer: 8
  why: Two waves for each block, four times.
  miss: First the waves of one block.
```

## Rows with a little air {#exp.pitch}

This section is about a pitch, and it has nothing to do with grass. Behind the south stand there is a long wall, and on it hangs a picture made of cards. 100 cards make one row. But each new row starts at the next post, because that is where the nails are. So there is a little air at the end of every row.

A GPU likes its pictures that way. It can often read a row faster when the row starts at a certain kind of address. `hipMallocPitch` makes such a picture, a [[pitched-memory|pitched]] one:

```hip body id=on-the-wall
float* d_wall = nullptr;
size_t to_next = 0;
size_t in_row =
    100 * sizeof(float);
HIP_CHECK(hipMallocPitch(
    &d_wall, &to_next,
    in_row, 50));
HIP_CHECK(hipFree(d_wall));
```

You say how many bytes are in a row, and how many rows there are, here 50. The call fills in your pointer, and `to_next`, the pitch. That is the way from the start of one row to the start of the next, in bytes. HIP chooses it, so do not guess.

```widget scene id=air-in-rows
title: A row of 100 floats
step: 100 floats are 400 bytes.
  meter row 400/400
step: Say HIP makes the row 512 bytes long. The last 112 stay empty.
  meter row 400/512
step: So row 1 starts at byte 512, and not at 400.
  meter row 400/512
  tile "row 0" "starts at 0"
  tile "row 1" "starts at 512" new
step: Row 2 starts at two times the pitch.
  meter row 400/512
  tile "row 1" "starts at 512"
  tile "row 2" "starts at 1024" new
```

```widget predict id=third-row
prompt: The pitch is 512. How many bytes do you skip to get to row 3?
code:
  std::cout << 3 * 512;
option: 1200
  why: That is without the air.
option: 1536 (x)
  why: Yes. Three rows, air and all.
option: 2048
  why: That is row 4. Row 0 starts at 0.
```

A `float*` walks in steps of 4 bytes, and the pitch counts single bytes. So walk with a `char*`. A `char` has one byte. Once you are at the row, turn it back:

```hip item id=walk-to-row
__global__ void fade_row(
    char* d_wall,
    size_t to_next) {
  char* row =
      d_wall + 3 * to_next;
  float* shade = (float*)row;
  if (threadIdx.x < 100) {
    shade[threadIdx.x] *= 0.5f;
  }
}
```

```widget spot id=quarter-row
prompt: Each row should hold 100 floats. Which line asks for too little?
given:
  float* d_wall = nullptr;
  size_t to_next = 0;
code:
  HIP_CHECK(hipMallocPitch(
      &d_wall,
      &to_next,
      100,
      50));
answer: 4
why: That is 100 bytes, so room for 25 floats.
because: danger
fixed: 100 * sizeof(float),
```

You can now hang a picture with air in it, and find each row. <<qid:hip_exp_07>> asks for one.

```checkpoint
choose: What does the pitch count?
  ( ) Floats | Then the 512 would be 512 floats.
  (x) Bytes | Yes, from one row to the next.
  ( ) Rows | You say yourself how many rows there are.
choose: Why can the pitch be larger than the row?
  (x) Each row starts at a place that suits the GPU | Yes. What lies between stays empty.
  ( ) There is room for another picture | Leave the air alone.
  ( ) A float takes more room there | A float has 4 bytes everywhere here.
predict: The pitch is 512. Where does row 2 start?
  code:
    std::cout << 2 * 512;
  answer: 1024
  why: Two rows to skip, 0 and 1.
  miss: Two times the pitch.
```

## Recap {#exp.recap}

One chapter ago, `<<` was only good for printing.

- Stream 0 and your ordinary streams wait for each other: <<sec:hip:exp.null-stream>>.
- Two markers in one stream time what lies between them: <<sec:hip:exp.events>>.
- Peek reads the last error and leaves it there: <<sec:hip:exp.peek>>.
- `1ull << 40` is the bit of lane 40: <<sec:hip:exp.shifts>>.
- `&` keeps what is in both masks, `|` what is in at least one: <<sec:hip:exp.and-or>>.
- My rank is the number of chosen lanes below me: <<sec:hip:exp.ranks>>.
- `__ffsll` counts from 1, lanes from 0: <<sec:hip:exp.leader>>.
- Round up for each block, then multiply: <<sec:hip:exp.host-waves>>. The pitch counts bytes: <<sec:hip:exp.pitch>>.

The ten questions of the Experienced tier start here: <<qid:hip_exp_01>>.
