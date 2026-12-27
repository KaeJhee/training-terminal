## Why anyone wants a GPU {#beg.why-gpu}

It is two hours to kick-off. In the ground lie 25,600 cards, one for each fan, and somebody has to turn them face up. You have three stewards. They are fast, and each of them works like a loop:

```hip body id=one-steward
for (int k = 0; k < 25600; ++k) {
  // turn card number k
}
```

One card, then the next. Or you let the fans in first. Then Bernard, the announcer, says: "Turn your card." A fan with a cup of tea in one hand is no match for a steward. But every fan has only one card.

```widget scene id=two-crews
title: 25,600 cards, two crews
step: Three stewards start. They are fast, and three cards are up at once.
  tile stewards "3, very fast"
  row cards up!new up!new up!new _ _
step: They run on to the next cards. Many thousands are still waiting.
  tile stewards "3, very fast"
  row cards up up up up!new up!new
step: Now the fans. They are slower, but each turns one card, and they all do it together.
  tile fans "25,600, a bit slow" new
  row cards up!new up!new up!new up!new up!new
step: The next job is one long letter. Which crew do you want? One fast writer. 25,600 pens do not help.
  tile letter "one job, line after line" new
```

A computer has both crews. The [[cpu-gpu|CPU]] is its main chip. It has a few very fast workers, and your C++ programs have run there so far. The [[cpu-gpu|GPU]] is another chip, or another part of the same one, with thousands of slower ones. GPUs were first made for pictures. A picture has millions of points, and each point is a small sum of its own.

One worker of the GPU is called a [[thread]].

### Not for everything

Why not give all work to the GPU? Some jobs cannot be shared out. A letter is written from top to bottom, however many people stand around it. A GPU wants a crowd of small jobs that do not wait for each other. The points of a picture are such a crowd. So are the numbers in an AI program.

You can now tell which jobs belong on a GPU, and what a thread is.

```checkpoint
choose: Which job suits a GPU?
  ( ) A long sum in which every step needs the step before | Those steps have to queue. One fast worker is better.
  (x) The same small sum for a million different numbers | Yes. A crowd of small jobs, and none of them waits.
  ( ) Waiting until somebody presses a key | One worker can wait as well as thousands.
choose: What is one thread of a GPU?
  (x) One of its many workers | Yes. In the ground, that is one fan.
  ( ) A second GPU in the same computer | All the threads belong to one GPU here.
  ( ) A list of all the jobs | The thread is somebody who does a job.
```

## HIP, ROCm and the other firm {#beg.hip}

Ditchwater Rovers used to play in the Shed. A bench there held 32 fans. Now they play in the Bowl, where a bench holds 64. The songs came along, and so did the habits. Half of those still count to 32. That is the story of this book.

Many programs for GPUs are written in CUDA, the C++ that NVIDIA made for its own GPUs. AMD makes GPUs too, and has its own C++ for them: [[hip-name|HIP]]. That is the C++ you know, plus a few new words. [[hip-name|ROCm]] is the toolbox around it, with the compiler in it. We use ROCm 10.0.

HIP stays close to CUDA on purpose, so that programs can move over. That is called porting. Often only the start of a name changes.

```widget scene id=side-by-side
title: The same names at two firms
step: This one asks how many GPUs there are. For HIP, cuda in front becomes hip.
  tile CUDA cudaGetDeviceCount
  tile HIP hipGetDeviceCount new
step: This one picks a GPU. The rule works again, and you begin to trust it.
  tile CUDA cudaSetDevice
  tile HIP hipSetDevice new
step: This error says that a job took too long. Look at the end: HIP writes a capital O. The rule gave out.
  tile CUDA cudaErrorLaunchTimeout
  tile HIP hipErrorLaunchTimeOut new
```

So HIP is no copy of CUDA. It is a relative with a mind of its own. Trust the rule in the third case, and the compiler stops:

```hip body id=one-letter error="use of undeclared identifier"
int late = hipErrorLaunchTimeout;
```

That mistake is a kind one: you hear about it. Later you will meet others that say nothing.

### Which GPU?

The compiler has to know for which kind of GPU it builds. Each kind has a name that only a compiler could love. Ours is [[gfx-target|gfx942]]. It stands for three big GPUs for data centres: MI300A, MI300X and MI325X. Another kind has another name.

You can now say what HIP and ROCm are, and which GPUs this book has in mind.

```checkpoint
choose: Which of these is HIP?
  ( ) A copy of CUDA with another label | Close to it, on purpose. But some names differ, and so do some habits.
  (x) AMD's own C++ for GPUs | Yes. The C++ you know, and a few words more.
  ( ) The name of a GPU | The GPUs have names of their own, such as MI300X.
choose: What does `gfx942` name?
  (x) The kind of GPU that the compiler builds for | Yes. Several products share that name.
  ( ) A version of HIP | Versions look like 7.15 or 10.0.
  ( ) One single graphics card in a shop | It is a kind, and several big GPUs belong to it.
```

## Numbers in a row {#beg.rows}

Four fans at the end of a bench hold the cards 10, 20, 30 and 40. Four boxes would do for that. But the whole ground has 25,600 cards, and you would run out of names long before that. So C++ can keep many values side by side, under one name:

```hip body id=four-cards
int cards[4] = {10, 20, 30, 40};
cards[1] = 25;
```

Take the first line apart. `int` is the type of every card. `cards` is the name of them all together. `[4]` says how many there are, and the braces hold the values from left to right.

This is a [[data-row|row]]. The books call it a built-in array. It has as many places as you asked for, and it does not grow.

### Which one?

The second line picks out one card. The number in the square brackets is its place, and places count from 0. So `cards[0]` is the first card, and `cards[1]` is the second one. It holds 25 now. A place in a row is a box like any other. You can look in it, and you can put something new in.

Why 0? The number says how far you walk from the start of the row. To reach the first card, you stay where you are.

```widget scene id=the-row
title: Five cards in a row
step: Another bench, with five cards. The first one stands at place 0.
  row cards 12!read 40 25 31 8
step: cards[3] is three places further on. It holds 31.
  row cards 12 40 25 31!read 8
  expr {cards[3]}
step: The last one is cards[4]. A row of five has no place 5. There is only grass.
  row cards 12 40 25 31 8!read
  expr {cards[4]}
```

So the last place is one less than the number of cards. That catches everybody once. C++ calls a step past the end undefined behaviour. The compiler need not stop you, and anything may happen.

Now walk along the row yourself.

```widget cell id=pick-a-card
title: Change the place, from 0 to 3
code:
  int cards[4] = {10, 20, 30, 40};
  int place = {{p:int 0..3=2}};
  std::cout << cards[place];
output: {{10 * p + 10}}
```

You can now make a row, look at one place in it, and say where it ends.

```checkpoint
predict: What does this print?
  code:
    int cards[4] = {10, 20, 30, 40};
    std::cout << cards[0] + cards[2];
  answer: 40
  why: Place 0 holds 10 and place 2 holds 30.
  miss: Count the places from 0, then add the two values.
choose: What is the number of the first place in a row?
  (x) 0 | Yes. You have not walked anywhere yet.
  ( ) 1 | That is the second place.
  ( ) It depends on how many values there are | Every row starts with the same number.
choose: A row holds 8 numbers. Which place is the last one?
  ( ) 8 | The first place is 0, so this one lies outside.
  (x) 7 | Yes. 0 to 7 makes eight places.
  ( ) 9 | That is even further out.
```

## Where the row starts {#beg.pointers}

Young Tim is new. "Where are the cards for the north side?" he asks. Mrs Okonkwo is the chief steward, and she does not carry six thousand cards over to him. She points. "They start there."

A [[pointer]] is a value that does the same. It says where something is. From here on, each card has a shade, a `float` from 0 for white to 1 for black.

```hip body id=point-at-it
float cards[4] = {1, 0, 0.5f, 1};
float* shade = cards;
float third = shade[2];
```

Read the second line as "shade points to floats". The `*` is no times sign here. Right behind a type, it makes a pointer. The name of a row, used in this way, stands for the spot where the row starts. No card is copied.

`shade[2]` means: go where shade points, then two places on. So you can use a pointer as if it were the row.

```widget scene id=follow-it follows=point-at-it
title: Go there, then two places on
step: shade gets no number. It gets the spot where the row starts.
  line: 2
  row cards 1 0 0.5 1
  label shade -> cards[0]
step: shade[2] goes to that spot first.
  line: 3
  row cards 1!read 0 0.5 1
  label shade -> cards[0]
step: Then it goes two places on, and finds 0.5.
  line: 3
  row cards 1 0 0.5!read 1
  label shade -> cards[0]
  box third float 0.5 new
```

One thing gets lost on the way. A pointer knows where a row starts, but not where it ends. So a function that gets a pointer usually gets a number as well, for how many. We call it `n`.

### Look, but do not touch

```widget anatomy id=a-promise
given: float cards[4] = {};
code: const float* shade = cards;
piece: const | the promise | Through this pointer, we only look.
piece: float* | the type | It points to floats.
piece: shade | the name | You choose it.
piece: = cards; | the start | Where the row begins.
```

With `const` in front, the compiler holds you to your word.

```widget spot id=broken-promise
title: Tim breaks a promise
prompt: Which line does the compiler refuse?
code:
  void look(
      const float* shade) {
    float first = shade[0];
    shade[0] = 0.5f;
  }
answer: 4
why: It writes through a pointer that promised only to look.
why 3: Looking is allowed.
```

You can now read `float* shade` and `shade[2]` out loud, and you know what `const` promises.

```checkpoint
choose: What does `shade` itself hold after `float* shade = cards;`?
  ( ) The first number of the row | That is shade[0].
  (x) Where the first number is | Yes. It points, and carries nothing.
  ( ) How many numbers there are | A pointer does not know that.
predict: What does this print?
  code:
    int metres[4] = {5, 15, 25, 35};
    int* mark = metres;
    std::cout << mark[3];
  answer: 35
  why: Start at place 0 and go three places on.
spot: Which line does the compiler refuse?
  code:
    void copy(const int* from,
              int* to) {
      to[0] = from[0];
      from[1] = to[0];
    }
  answer: 4
  why: from promised to look only. to made no such promise.
```

## One instruction for everyone {#beg.kernel}

"Everybody, please turn your card," says Bernard. He says it once. He does not walk to 25,600 people.

A [[kernel]] is that one sentence: a function that many threads run. This is a small one.

```hip item id=first-kernel
__global__ void dim_all(
    float* shade) {
  shade[0] = 1.0f;
}
```

```widget anatomy id=kernel-line
code:
  __global__ void dim_all(
      float* shade) {
    shade[0] = 1.0f;
  }
piece: __global__ | the mark | It makes a kernel.
piece: void | nothing back | No answer.
piece: dim_all | the name | You choose it.
piece: ( | what it gets | Opens the list.
piece: float* shade | a pointer | Where a row starts.
piece: ) { | the body begins | Now the work.
piece: shade[0] = 1.0f; | the work | Every thread does this.
piece: } | the end | The thread is done.
```

People say kernel, and the code says `__global__`. We call that [[global|the mark]] of a kernel. It has two underscores on each side. You get used to it, and the underscore key gets used to you.

A kernel gives nothing back, so `void` stands there. Who would catch 25,600 answers? It leaves its results in a row instead. That is why it gets a pointer: it has to know where the row starts.

### Written once, run often

You write the body once. If 512 threads run the kernel, the body runs 512 times, once for each thread. All of them follow [[same-code|the same code]], from the first line to the last. Only the data should be different: a card of your own for each.

One underscore too few is the slip that everybody makes.

```widget spot id=one-underscore
prompt: Which line is refused?
code:
  __global__ void cheer() {}
  _global_ void grumble() {}
  __global__ void sing() {}
answer: 2
why: Count them. There are two on each side.
```

### Your turn

Some [[task-words|words]] come back in every task. "Declare a kernel" means: write it. "Takes" says what stands in the round brackets, also called parentheses. An "empty body" is `{}` with nothing in it.

```widget cell id=wake-up
task: Declare a kernel named wake_up. It takes nothing, and its body is empty.
ctx: item
key: __global__ void wake_up() {}
accept: __global__ void wake_up(void) {}
reject: void wake_up() {} => structure mismatch
reject: _global_ void wake_up() {} => structure mismatch
reject: __global__ wake_up() {} => structure mismatch
reject: __global__ void wake_up(); => structure mismatch
reject: __global__ int wake_up() {} => must return void
reject: __global__ void wake_up() => missing `;`
coach: Global|GLOBAL|Void|VOID => Small letters only: `__global__ void`
coach: ^\s*(?!__global__(?!_))_*global_*(?!\w) => Count the underscores: two on each side.
coach: ^\s*_*kernel => The code has another word for kernel.
coach: ^\s*void\b => The mark in front is missing.
coach: ^\s*__global__(?!\s+void\b) => Nothing comes back. Which word says so?
coach: ^\s*__global__\s+void(?!\s+wake_up\b) => The name, letter for letter: wake_up
coach: wake_up\s*\{ => The round brackets are missing.
coach: \)\s*;?\s*$ => It needs a body, even an empty one: {}
coach: \)\s*; => No ; in front of the body.
coach: \{\s*$ => The } is missing.
miss: From left to right: mark, void, name, ( ) and { }
says: They are awake. Nobody knows what for.
```

Now look at `dim_all` once more. Every thread writes to place 0. That makes one very dark card, and all the others are as white as before. How does each thread find its own? You will know in <<sec:hip:beg.own-place>>.

You can now write the first line of a kernel, and say how often its body runs.

```checkpoint
choose: 512 threads run a kernel. How often does its body run?
  ( ) Once | Written once, yes. But each thread runs it.
  (x) 512 times | Yes, once for each thread.
  ( ) Once for each number in the row | The threads count, not the numbers.
fill: Which word makes this function a kernel?
  code:
    [[1]] void drum() {}
  blank: __global__ | the mark
  wrong: _global_ => Count the underscores: two on each side.
  wrong: global => It needs its underscores, two on each side.
  why: That mark makes it a kernel.
choose: What is an empty body?
  ( ) ; | Then there is no body at all.
  (x) {} | Yes. A body with nothing in it.
  ( ) () | Those hold what the kernel gets.
```

## Stands and the ground {#beg.blocks}

Nobody can keep an eye on 25,600 people. So the ground is cut into stands, and each stand has a steward of its own.

A GPU does this with threads. A team of threads is a [[block]]. Before the threads start, you choose two numbers: how many blocks, and how many threads in each. All the blocks have the same size. Together they are the [[grid]].

```hip body id=full-house
int blocks = 100;
int in_a_block = 256;
int fans = blocks * in_a_block;
```

That makes 25,600. Sold out, for once.

```widget scene id=ground
title: From one block to the grid
step: One block of eight threads.
  grid threads 1x8 groups=8 as=block on=0-7
step: Three blocks of the same size. This is the grid.
  grid threads 3x8 groups=8 as=block on=0-23
step: Blocks times threads in each: that is everybody.
  grid threads 3x8 groups=8 as=block on=0-23
  expr {3 * 8}
```

### Why teams?

The threads of one block can work together. They can wait for each other, and they can share a little memory. Chapter 3 is about that.

Blocks go their own way. A block starts when some part of the GPU has room for it. So nobody promises that block 0 starts before block 1. If one block needs what another one has worked out, there will be trouble.

```widget predict id=five-stands
title: Five stands
prompt: Five stands with 64 fans in each. How many fans is that?
code:
  std::cout << 5 * 64;
option: 69
  why: That is 5 plus 64. But each stand brings its own 64.
option: 64
  why: That is one stand.
option: 320 (x)
  why: Yes. Blocks times threads in each block.
```

You can now say how threads are grouped, and work out how many there are.

```checkpoint
predict: Four blocks of 256 threads. What does this print?
  code:
    int blocks = 4;
    std::cout << blocks * 256;
  answer: 1024
  why: Each of the four brings 256 threads.
  miss: Four times 256.
choose: What do all the blocks of a grid have in common?
  ( ) The moment they start | A block starts when there is room for it.
  (x) Their size | Yes. You choose it once, for all of them.
  ( ) Their memory | The little memory of a block belongs to that block.
```

## Two sides, one launch {#beg.launch}

The club office has a window, a kettle and a microphone. From there, nobody can turn a card, however long the arm. But one sentence into the microphone, and the whole ground moves.

A HIP program has two sides as well. The [[host-device|host]] is the CPU, the office. Your program starts there, and its ordinary lines run there. The [[host-device|device]] is the GPU, the ground. The kernels run there. Most big GPUs also have memory of their own, and chapter 2 is about that.

One line on the host starts a kernel on the device. That is a [[launch-read|launch]]. Here is a kernel. Its work is left out, because we want to look at the launch.

```hip item id=fade-all
__global__ void fade_all(
    float* shade, int n) {
  // what one thread does
}
```

```widget anatomy id=launch-line uses=fade-all
given: float* shade = nullptr; int n = 25600;
code: fade_all<<<100, 256>>>(shade, n);
piece: fade_all | the kernel | Which one.
piece: <<< | three signs | No space between them.
piece: 100, | the blocks | How many.
piece: 256 | the threads | In each block.
piece: >>> | three again | Turned round.
piece: (shade, n); | what it gets | The same for every thread.
```

The `n` says how many cards there are. A pointer cannot say that, as you know.

Mind the order of the two numbers. `<<<256, 100>>>` would be 256 blocks of 100 threads. That is the same crowd in other teams, and the compiler has nothing against it. So say it aloud: blocks first, then threads in each block.

### The office does not wait

```widget scene id=kick-off
title: Who does what?
step: The device has nothing to do.
  lane host "gets the cards ready"
  lane device "quiet" wait
step: The host hands the kernel over.
  lane host "launches fade_all"
  lane device "has an order" new
step: The host goes straight on. The threads have only begun.
  lane host "on the next line"
  lane device "at work" new
step: Later, the threads are done. The host has to ask.
  lane host "boils the kettle"
  lane device "done"
```

A launch gives an order, and no more. The host does not wait for the result. That is a good thing, because both sides can work at the same time.

```widget cell id=eight-blocks
title: Start it yourself
given:
  __global__ void fade_all(
      float* shade, int n);
  float* shade; int n;
task: Launch fade_all with 8 blocks of 128 threads. It gets shade and n.
ctx: fn void _q(float* shade, int n)
start: fade_all
key: fade_all<<<8, 128>>>(shade, n);
miss: In order: name <<<blocks, threads>>>(shade, n);
accept: fade_all<<<dim3(8), dim3(128)>>>(shade, n);
reject: fade_all<<<128, 8>>>(shade, n); => structure mismatch
reject: fade_all<<<8, 128>>>(shade, n) => missing `;`
reject: fade_all<<8, 128>>(shade, n); => structure mismatch
reject: fade_all<<<8, 128>>>(); => structure mismatch
reject: fade_all(shade, n); => structure mismatch
coach: ^\s*(?!fade_all\b) => The name first: fade_all
coach: <<<\s*\d+\s*>>> => Two numbers, with a comma.
coach: <<<\s*128\b => Blocks first.
coach: ^\s*fade_all\s*\( => The <<< >>> part is missing.
coach: ^[^<]*<{1,2}(?!<)|[^>]>{1,2}(?!>) => Three signs on each side.
coach: >>>\s*;?\s*$|>>>\s*\(\s*(shade\s*|n\s*)?\) => It gets two things.
coach: \)\s*$ => One mark is missing at the very end.
says: 1,024 threads set off.
```

You can now read a launch line, and say which side runs which code.

```checkpoint
choose: Which number in `<<<8, 128>>>` counts the blocks?
  (x) 8 | Yes. Blocks come first.
  ( ) 128 | That many threads are in each block.
  ( ) Neither | One of them does.
choose: A line stands right below a launch. When does it run?
  ( ) When the last thread is done | The host does not wait.
  (x) At once, on the host | Yes. Perhaps before the kernel starts.
  ( ) At once, on the device | Only kernels run there.
fill: Start 12 blocks, with 64 in each.
  given: __global__ void cheer() {}
  code:
    cheer<<<[[1]], 64>>>();
  blank: 12 | the first number
  wrong: 768 => That is everybody. How many blocks?
  why: Blocks first, then threads in each block.
```

## Which stand, which place? {#beg.who-am-i}

A ticket for the Bowl says two things: the stand, and the place in it. A thread can look at its ticket too. In every kernel, four names are ready for you:

```hip item id=look-around
__global__ void look_around() {
  int stand = blockIdx.x;
  int place = threadIdx.x;
  int places = blockDim.x;
  int stands = gridDim.x;
}
```

- [[block-index|blockIdx.x]] is the number of my block.
- [[thread-index|threadIdx.x]] is my place in that block.
- [[block-size|blockDim.x]] says how many threads each block has.
- [[grid-size|gridDim.x]] says how many blocks there are.

`Idx` is short for index: which one? It counts from 0, like the places in a row. `Dim` is short for dimension: how many? Nobody hands these numbers to the kernel. They are there in every thread, and each thread finds its own.

```widget scene id=name-tag
title: One thread, four numbers
step: Our thread is in block 2, the last of the three.
  grid threads 3x4 groups=4 as=block ids=local on=8-11
  tile blockIdx.x 2 new
step: In its block it has place 1. But every block has a place 1.
  grid threads 3x4 groups=4 as=block ids=local at=2,1
  tile blockIdx.x 2
  tile threadIdx.x 1 new
step: Each block has 4 threads. That is the same for everybody.
  grid threads 3x4 groups=4 as=block ids=local at=2,1
  tile blockDim.x 4 new
step: And there are 3 blocks. That is the same for everybody, too.
  grid threads 3x4 groups=4 as=block ids=local at=2,1
  tile gridDim.x 3 new
```

### What is the .x for?

`blockIdx` is a small bundle of three numbers, called x, y and z. [[component|The dot]] picks one of them. Work on a picture can use two of them: across and down. Our cards lie in one long row, so we need only x. Forget the dot, and you hold the whole bundle. That is no number, so you cannot count with it.

The next question has a `nullptr` in it. That is a pointer that points nowhere yet.

```widget spot id=no-dot
title: A bundle in a sum
prompt: Which line does the compiler refuse?
given: int* cards = nullptr;
code:
  int place = threadIdx.x;
  int before = blockIdx * 4;
  cards[before + place] = 7;
answer: 2
why: You cannot multiply a bundle. Pick x out of it.
fixed: int before = blockIdx.x * 4;
```

These names exist only in code for the GPU. The office has no ticket.

You can now read the four numbers that every thread is given.

```checkpoint
choose: What does `blockDim.x` hold?
  ( ) The number of blocks | That is gridDim.x.
  ( ) My place in the block | That is threadIdx.x.
  (x) The number of threads in each block | Yes. Dim says how many.
choose: Two threads stand side by side in one block. Which number is different?
  ( ) blockIdx.x | They are in the same block.
  (x) threadIdx.x | Yes. Each has a place of its own.
  ( ) gridDim.x | The grid is the same for everybody.
fill: The thread asks for its own place in its block.
  code:
    int place = [[1]].x;
  blank: threadIdx | the name
  wrong: blockIdx => That says which block. We want the place in it.
  wrong: threadDim => Dim asks how many. You want to know which one.
  wrong: threadidx => Mind the capital in the middle.
  why: thread for who is asked, Idx for which one.
```

## Which card is mine? {#beg.own-place}

Your ticket says stand 2, place 3. Which of all the cards is yours? Say a stand has four places. Walk past stand 0 and stand 1, and you have passed eight cards. Then go three more. Card 11 is yours.

In code, that is one times and one plus:

```hip item id=sign-card
__global__ void sign_card(
    int* cards) {
  int before =
      blockIdx.x * blockDim.x;
  int my_card =
      before + threadIdx.x;
  cards[my_card] = my_card;
}
```

Take it line by line. First skip all the threads of the blocks before yours. If you are in block 2, two blocks come before you, because counting starts at 0. Then add your place. The result is your [[global-index|own place in the whole row]].

```widget scene id=find-my-card
title: Block 2, place 3
step: Which card is ours?
  grid threads 3x4 groups=4 as=block ids=local at=2,3
step: Skip the two blocks before ours.
  grid threads 3x4 groups=4 as=block at=2,3 seen=0-7
  expr {2 * 4} + 3
step: Then three more steps.
  grid threads 3x4 groups=4 as=block at=2,3 seen=0-10
  expr 8 + {3}
step: Card 11. Nobody else has that.
  grid threads 3x4 groups=4 as=block at=2,3
  tile my_card 11 new
```

Here two blocks of four write their own numbers down:

```hip body id=first-output uses=sign-card
int* cards = nullptr;
HIP_CHECK(hipMallocManaged(
    &cards, 8 * sizeof(int)));
sign_card<<<2, 4>>>(cards);
HIP_CHECK(hipDeviceSynchronize());
for (int k = 0; k < 8; ++k) {
  std::cout << cards[k] << ' ';
}
HIP_CHECK(hipFree(cards));
```

```output
0 1 2 3 4 5 6 7
```

Eight threads, eight cards, and none was signed twice. The other lines make room for the row, wait for the threads and clean up. Chapter 2 is about those.

Where does this output come from? AMD's compiler has accepted the code. Then an ordinary processor played the threads and worked out the numbers.

```widget cell id=other-ticket
title: Blocks of 8
code:
  int stand = {{stand:int 0..99=2}};
  int place = {{place:int 0..7=3}};
  std::cout << stand * 8 + place;
output: {{8 * stand + place}}
```

```widget cell id=own-sum
task: In a kernel, make an int named my_card for the thread's own place in the whole row. Use one line.
ctx: fn __global__ void _q(int* cards)
start: int my_card =
key:
  int my_card =
      blockIdx.x * blockDim.x
      + threadIdx.x;
accept: int my_card = threadIdx.x + blockIdx.x * blockDim.x;
accept: int before = blockIdx.x * blockDim.x; int my_card = before + threadIdx.x;
reject: int my_card = blockIdx.x * gridDim.x + threadIdx.x; => structure mismatch
reject: int my_card = blockIdx.x + threadIdx.x; => structure mismatch
reject: int my_card = threadIdx.x; => every block computes
reject: int my_card = blockIdx * blockDim + threadIdx; => holds three numbers
reject: my_card = blockIdx.x * blockDim.x + threadIdx.x; => structure mismatch
reject: int my_card = blockIdx.x * blockDim.x + threadIdx.x => missing `;`
coach: (block|thread|grid)(idx|dim) => Capitals count: blockIdx, blockDim
coach: ^(?![\s\S]*\bmy_card\b) => Letter for letter: my_card
coach: (blockIdx|threadIdx|blockDim|gridDim)(?!\.) => Each name needs its .x
coach: gridDim => That counts the blocks. How big is one?
coach: threadIdx\.x\s*\*|\*\s*threadIdx => Add your place, do not multiply.
coach: ^\s*my_card => Its type comes first.
coach: \{ => Use = here, not { }.
coach: ^\s*(float|double|long|size_t|unsigned|auto)\b => Make it an int.
coach: ^(?![\s\S]*threadIdx) => Your own place is missing.
coach: ^(?![\s\S]*blockIdx) => Which block?
coach: ^(?![\s\S]*blockDim)|blockIdx\.x\s*\+ => How big is a block?
coach: [^;]\s*$ => One mark is missing at the very end.
miss: Skip the blocks before mine, then add my place.
```

The common slip is to take the wrong `Dim`. The compiler sees two whole numbers and is content:

```widget spot id=wrong-dim
prompt: Some cards stay blank. Which line is to blame?
given: int* cards = nullptr;
code:
  int stand = blockIdx.x;
  int before =
    stand * gridDim.x;
  int my_card =
    before + threadIdx.x;
  cards[my_card] = my_card;
answer: 3
why: To skip a block, you need its size.
because: danger
fixed: stand * blockDim.x;
```

If a picture comes out with holes, or with cards that keep changing, look at this line first. It is in nearly every kernel, and a slip here is quiet.

You can now work out the one place in the data that belongs to a thread.

```checkpoint
predict: Block 3, place 5, blocks of 8. Which card?
  code:
    int before = 3 * 8;
    std::cout << before + 5;
  answer: 29
  why: Skip 24, then go five more.
  miss: Skip three blocks first.
spot: The cards get mixed up. Which line is to blame?
  given: int* cards = nullptr;
  code:
    int stand = blockIdx.x;
    int size = blockDim.x;
    int my_card =
        stand + threadIdx.x;
    cards[my_card] = 1;
  answer: 4
  why: It skips one card a block, not a whole block.
  because: danger
  fixed: stand * size + threadIdx.x;
choose: What does a kernel with that line do?
  ( ) It stops with a message | It is a good sum.
  (x) Some cards get two owners, others none | Yes. Place 1 of block 0 and place 0 of block 1 both get card 1.
  ( ) It works, only slower | The numbers are wrong.
```

## Sixty-four move as one {#beg.waves}

You know the wave in a stadium. It runs along the bench, one fan after the other. Ours is a different kind. Here a whole bench of 64 stands up in one movement.

The GPU cuts every block into such benches by itself. One of them is a [[wave]], in full a wavefront. On our GPU, `gfx942`, a wave has 64 threads, and they do the same line together. You choose the size of a block. The size of a wave comes with the GPU.

```hip body id=benches
int in_a_block = 192;
int benches = in_a_block / 64;
```

```widget scene id=mexican-wave
title: One block, three waves
step: A block of 192 threads. The GPU cuts it into waves of 64.
  tile "wave 0" "threads 0 to 63" new
  tile "wave 1" "threads 64 to 127" new
  tile "wave 2" "threads 128 to 191" new
step: Wave 0 begins. All its 64 threads do line 1 in one movement.
  lane "wave 0" "line 1" new
  lane "wave 1" "not yet" wait
  lane "wave 2" "not yet" wait
step: Now wave 2 is ahead. Nobody promises who goes first.
  lane "wave 0" "line 1"
  lane "wave 1" "not yet" wait
  lane "wave 2" "line 2" new
step: In the end every wave has done every line, and the block is finished.
  lane "wave 0" "done"
  lane "wave 1" "done"
  lane "wave 2" "done"
```

The part of the GPU that works through the waves of a block is a [[compute-unit|compute unit]]. A block stays on one of them until it is done. The MI300X has 304.

### Not every bench is 64

Six benches of 32 would hold those 192 threads as well. On many other AMD GPUs, it is so. That is the Shed and the Bowl again. A steward who stops at place 31 leaves half of a long bench standing in the rain. So do not learn 64 by heart as if it were a law. Chapter 2 shows how a program asks.

Coming from CUDA: a wave is what you know as a warp, and a warp has 32 threads. Few things in a port cause more trouble than that.

```widget predict id=long-block
title: Count the benches
prompt: How many waves of 64 fit into a block of 320?
code:
  std::cout << 320 / 64;
option: 64
  why: That is the size of one wave.
option: 5 (x)
  why: Yes. Five times 64 is 320.
option: 10
  why: That would be right for waves of 32.
```

You can now say what a wave is, and what moves together in it.

```checkpoint
choose: How many threads does a wave have on `gfx942`?
  ( ) 32 | On many other AMD GPUs. Not on this one.
  (x) 64 | Yes, one long bench.
  ( ) As many as you ask for | You choose the size of a block. The wave comes with the GPU.
choose: What do the threads of one wave do at the same moment?
  (x) The same line | Yes. They rise together.
  ( ) Different lines, each at its own speed | Two waves may do that. Inside a wave they stay together.
  ( ) They wait for all the other waves | Nobody asked them to.
predict: How many waves of 64 are in a block of 128?
  code:
    std::cout << 128 / 64;
  answer: 2
  why: Two benches of 64 hold 128 threads.
  miss: How often does 64 fit into 128?
```

## Recap {#beg.recap}

One chapter ago, a wave was something you did with your hand.

- A GPU has thousands of threads, for crowds of small jobs: <<sec:hip:beg.why-gpu>>.
- HIP is AMD's own C++ for GPUs: <<sec:hip:beg.hip>>.
- Places in a row count from 0: <<sec:hip:beg.rows>>.
- A pointer says where the row starts: <<sec:hip:beg.pointers>>.
- Every thread runs the body of the kernel: <<sec:hip:beg.kernel>>.
- `<<<blocks, threads>>>`, and the host goes on at once: <<sec:hip:beg.launch>>.
- My block times the size of a block, plus my place: <<sec:hip:beg.own-place>>.
- On our GPU, 64 threads move as one: <<sec:hip:beg.waves>>.

The Absolute Beginner tier has ten short exercises and an exam. The first one is <<qid:hip_beg_01>>.
