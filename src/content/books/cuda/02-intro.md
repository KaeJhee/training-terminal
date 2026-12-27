## A kernel that does a job {#intro.first-kernel}

Some letters come without a stamp. Whoever gets one pays the postage, and a fee on top. Tonight the fee is 3 coins, and it goes on every letter in the row.

```cuda item id=add-fee
__global__ void add_fee(
    int* coins, int fee) {
  int skip =
      blockIdx.x * blockDim.x;
  int mine = skip + threadIdx.x;
  coins[mine] += fee;
}
```

The two sums in the middle are old friends: skip the teams in front, then add your place. In the last line each thread puts the fee on its own slot, and leaves all others alone.

New is `int fee`. What a kernel gets in its round brackets are its [[kernel-parameter|parameters]]. Here they are a note to the row, and a plain number. Each thread gets its own copy of both. If one scribbles on its `fee`, nobody else ever hears of it. The copies of the note all lead to the same row, so what is written there stays.

Now the bell. The lines around the launch carry the row to the GPU and back, and chapter 3 takes them apart. No GPU has run this program. NVIDIA's compiler has accepted it, and an ordinary processor worked out the numbers below.

```cuda body id=first-output uses=add-fee
int h_coins[8] = {5, 1, 0, 2,
                  9, 4, 7, 3};
int bytes = 8 * sizeof(int);
int* coins;
cudaMalloc(&coins, bytes);
cudaMemcpy(coins, h_coins, bytes,
    cudaMemcpyHostToDevice);
add_fee<<<2, 4>>>(coins, 3);
cudaMemcpy(h_coins, coins, bytes,
    cudaMemcpyDeviceToHost);
for (int k = 0; k < 8; ++k) {
  std::cout << h_coins[k] << ' ';
}
cudaFree(coins);
```

```output
8 4 3 5 12 7 10 6
```

Eight threads, eight slots, and each is 3 coins dearer. Follow one of them. Place 2 of team 1 skips a team of four, adds its 2, and gets slot 6. A 7 lay there, and now it is a 10.

### Who goes first?

Nobody knows. CUDA [[no-order|promises no order]]. Team 1 may be done before team 0 has found its pencils. Inside a team it is no different.

```widget scene id=any-order
title: Two teams of two, and a fee of 3
step: Four slots wait for their fee.
  row coins 5 1 9 4
  lane team_0 "looks for a pencil"
  lane team_1 "looks for a pencil"
step: Tonight team 1 is quicker. This is one possible order.
  row coins 5 1 12!write 7!write
  lane team_0 "looks for a pencil"
  lane team_1 "adds 3 to slots 2 and 3"
step: In team 0, place 1 comes first. That is allowed too.
  row coins 5 4!write 12 7
  lane team_0 "adds 3 to slot 1"
  lane team_1 done
step: The last one follows. Every slot had its turn.
  row coins 8!write 4 12 7
  lane team_0 "adds 3 to slot 0"
  lane team_1 done
step: Tomorrow somebody else is first, with the same row at the end.
  row coins 8 4 12 7
  lane team_0 done
  lane team_1 done
```

It comes out the same because no thread needs what another one writes. Keep it that way.

```widget spot id=over-the-shoulder
title: Looking over somebody's shoulder
prompt: Which line hopes that a neighbour is done already?
code:
  __global__ void add_up(
      int* old, int* mail) {
    int mine = threadIdx.x;
    mail[mine] = old[mine];
    if (mine > 0) {
      mail[mine] +=
          mail[mine - 1];
    }
  }
answer: 7
because: danger
fixed: old[mine - 1];
why: The thread next door may have been there already, or not. In old, nobody writes.
why 6: This is the thread's own slot.
```

There is a fourth number beside the three on the badge. [[grid-size|gridDim.x]] says how many blocks the grid has. You do not need it to find your slot, though many people try.

```widget cell id=add-three
title: Three coins more
task: In a kernel, int mine is the number of this thread's slot. Add 3 to that slot of coins.
ctx: fn __global__ void _q(int* coins, int mine)
start: coins
key: coins[mine] += 3;
reject: coins[mine] = 3; => structure mismatch
reject: coins += 3; => structure mismatch
reject: coins[3] += mine; => structure mismatch
reject: coins[mine] += 3 => missing `;`
reject: mine += 3; => structure mismatch
reject: coins[threadIdx.x] += 3; => structure mismatch
reject: coins[mine] =+ 3; => structure mismatch
coach: ^\s*int\s*\*?\s*coins\b => The row is there already. Leave out the type.
coach: =\s*\+ => The plus goes first: +=
coach: threadIdx => That is the place in the team. Use mine.
coach: ^\s*coins\s*\[\s*3 => The other way round: slot mine, 3 coins.
coach: ^\s*coins\s*(\+=|=|\+\+) => Which slot? Its number goes in square brackets.
coach: ^\s*coins\s*\( => Square brackets, not round ones.
coach: ^\s*coins\s*\[\s*mine\s*\]\s*=\s*3 => That throws away what was there.
coach: ^\s*(mine|3)\b => mine is only the number of the slot.
coach: fee => No fee here. It is 3.
coach: =.*(3|mine\s*\])\s*$ => One mark is missing at the very end.
miss: From left to right: the slot, +=, 3 and a semicolon.
hint: It is the last line of add_fee, with a 3.
```

You can now write a kernel that does something for every slot of a row. <<qid:cuda_intro_01>> wants the head of one, and <<qid:cuda_intro_02>> the sum for the slot.

```checkpoint
choose: Which block of a launch runs first?
  ( ) Block 0 | It has the first number. That is all.
  ( ) The last one | No more likely than any other.
  (x) CUDA does not say | Yes. And a good kernel does not care.
predict: Place 3 of block 1 adds a fee of 4. What does this print?
  code:
    int coins[8] = {2, 6, 1, 1,
                    8, 0, 5, 9};
    int mine = 1 * 4 + 3;
    coins[mine] += 4;
    std::cout << coins[7];
  answer: 13
  why: Slot 7 held a 9, and one thread added 4.
choose: What does `gridDim.x` hold?
  (x) The number of blocks | Yes. The size of the whole shift, in teams.
  ( ) The threads in a block | That is blockDim.x.
  ( ) The number of my block | That is blockIdx.x.
```

## The host does not wait {#intro.launching}

Mrs Quill rings the bell and turns round. She is back on the stairs before the first sorter has found his glasses. She does not wait. Nobody told her to.

A launch works like that. The line puts the job in a queue for the GPU, and the host goes on with its next line at once. Such a call is [[async-launch|asynchronous]]: it starts something, and does not wait for the end.

That is useful. The host can do other work in the meantime, or ring again. The second job then lines up behind the first, unless you ask for something cleverer.

But sooner or later the host needs to know that the hall is done. Then it says so:

```cuda item id=sorter
__global__ void sort_mail(
    int* mail) {
  mail[threadIdx.x] = 0;
}
```

```cuda body id=ring-and-wait uses=sorter
int* mail;
int bytes = 40 * sizeof(int);
cudaMalloc(&mail, bytes);
sort_mail<<<1, 40>>>(mail);
cudaDeviceSynchronize();
cudaFree(mail);
```

[[device-sync|cudaDeviceSynchronize]] makes the host wait until the GPU has finished all the work it was given. Read it in three bites: CUDA, device, synchronise. It is a long name for "tell me when you are done".

```widget scene id=bell-and-stairs
title: Upstairs and downstairs, line by line
step: The bell rings. Nobody has started yet.
  lane office "launches sort_mail" new
  lane hall "hears the bell"
step: The host is at its next line already.
  lane office "goes on"
  lane hall "sorts" new
step: Here is the line that waits. The host stops.
  lane office "cudaDeviceSynchronize" wait
  lane hall "sorts"
step: The hall works, and the host drinks its tea.
  lane office "cudaDeviceSynchronize" wait
  lane hall "the last letters"
step: The hall is done, and the waiting ends.
  lane office "cudaDeviceSynchronize"
  lane hall "done" new
step: From here on, the results are there.
  lane office "goes on"
  lane hall "done"
```

```widget spot id=too-early
title: Too early
prompt: This mail lies where both sides can use it. Which line looks before the hall is done?
given:
  __global__ void sort_mail(
      int* mail) {}
  int* mail = nullptr;
code:
  sort_mail<<<1, 40>>>(mail);
  int first = mail[0];
  cudaDeviceSynchronize();
  int second = mail[1];
answer: 2
because: danger
fixed: int first;
why: The job may not even have begun. Make the box here, and fill it below the wait.
why 4: This one stands below the wait.
```

Some lines wait by themselves. The copy that carried the coins upstairs, in the last section, was one of them. It stood behind the launch, and it came back with finished results. That is why the program was right without a word about waiting.

### The answer at the end of the wait

The wait also hands something back. It has a type of its own, `cudaError_t`, and it is a [[error-status|status]]: a value that says whether things went well. If it is `cudaSuccess`, no error was found.

```cuda body id=ask-how-it-went uses=sorter
int* mail;
int bytes = 40 * sizeof(int);
cudaMalloc(&mail, bytes);
sort_mail<<<1, 40>>>(mail);
cudaError_t state =
    cudaDeviceSynchronize();
if (state != cudaSuccess) {
  std::cout << "trouble\n";
}
cudaFree(mail);
```

The type says error even when nothing is wrong. Some doctors greet you like that too. If you do not look at the status, nothing happens. No message appears. So look at it.

It tells you about work that went wrong down there. A launch that never got going is another story, and chapter 3 tells it.

```widget cell id=wait-for-them
title: Ring, then wait
given:
  __global__ void sort_mail(
      int* mail) {}
task: Launch sort_mail with 6 teams of 40, and hand it mail. Then make the host wait for the GPU.
ctx: fn void _q(int* mail)
start: sort_mail
key:
  sort_mail<<<6, 40>>>(mail);
  cudaDeviceSynchronize();
reject: cudaDeviceSynchronize(); sort_mail<<<6, 40>>>(mail); => structure mismatch
reject: sort_mail<<<6, 40>>>(mail); => structure mismatch
reject: sort_mail<<<40, 6>>>(mail); cudaDeviceSynchronize(); => structure mismatch
reject: sort_mail<<<6, 40>>>(mail); cudaDeviceSynchronize; => structure mismatch
reject: sort_mail<<<6, 40>>>(mail); cudaDeviceSynchronize() => missing `;`
reject: sort_mail<<<6, 40>>>(mail) cudaDeviceSynchronize(); => structure mismatch
reject: sort_mail<<<6, 40>>>(mail); cudaDeviceSynchronise(); => structure mismatch
reject: sort_mail<<<6, 40>>>(mail); __syncthreads(); => structure mismatch
coach: ^\s*cudaDeviceSynchronize => First the bell, then the wait.
coach: <<<\s*40\s*,\s*6\s*>>> => Teams first, then places.
coach: \(\s*mail\s*\)\s*cuda => The launch needs its own ;
coach: __syncthreads => That one is for threads. Here the host waits.
coach: cudaDeviceSynchronise|cudadevice|CudaDevice|cudaDeviceSync\b|cudaDeviceSyncronize|cudaSynchronize => Letter for letter: cudaDeviceSynchronize
coach: cudaDeviceSynchronize\s*;?\s*$ => A call needs ( ) as well.
coach: cudaDeviceSynchronize\s*\(\s*mail => Leave its brackets empty.
coach: cudaDeviceSynchronize\s*\(\s*\)\s*$ => One mark is missing at the very end.
coach: ^(?![\s\S]*cuda) => Now the line that waits.
miss: Two lines: the launch, then cudaDeviceSynchronize();
hint: Both lines stand in the first program of this section.
says: Mrs Quill sits down. For once.
```

You can now make the host wait, and ask how it went. <<qid:cuda_intro_03>> is a launch, and <<qid:cuda_intro_06>> has both lines.

```checkpoint
choose: The launch line is over. What do you know?
  ( ) The results are there | The hall may not have started.
  (x) The job is on its way | Yes. No more than that.
  ( ) Everything went well | Nobody has asked yet.
fill: Which call waits for all the work of the GPU?
  code:
    [[1]]();
  blank: cudaDeviceSynchronize | the call
  wrong: cudaDeviceSynchronise => CUDA spells it with a z.
  why: The host stops there until the device is done.
choose: The wait hands back `cudaSuccess`. What does that say?
  ( ) The results are right | It cannot know what you wanted.
  (x) No error was found | Yes. Whether it was the right work is up to you.
  ( ) The next launch will work | It looks back, not ahead.
```

## Small helpers for the hall {#intro.helpers}

Every sorter has to turn kilos into grams now and then. You do not write that sum on every job card. You write a function once, and call it.

But where does it live? An ordinary function belongs to the host. A kernel runs on the device, so it cannot call one. The sorter would have to shout up the stairs, and Mrs Quill does not answer shouting. `std::cout` stays in the office too, so no sorter can print with it. For a helper in the hall, put `__device__` in front:

```cuda item id=half-price
__device__ int half_price(
    int coins) {
  return coins / 2;
}

__global__ void sale(int* price) {
  int k = threadIdx.x;
  price[k] = half_price(price[k]);
}
```

A [[device-function|device function]] is called by its name, as in plain C++. There is no launch, and it may hand something back. Only kernels have to be `void`. The thread that calls it does the work itself. No new threads start.

A helper also gives a sum a name. `half_price(price[k])` says what it is about, and `price[k] / 2` lets the next reader guess. When half price becomes a third off, you change one line, and not twenty job cards. The helper stands above the kernel, because the compiler reads from top to bottom.

### One helper, both floors

Some sums are needed in both places. Then both words go in front, in any order, and the compiler builds the function twice. There is one version for each side.

```widget anatomy id=both-words
code:
  __host__ __device__
  int later(int a, int b) {
    return a > b ? a : b;
  }
piece: __host__ | for the office | Host code may call it.
piece: __device__ | for the hall | GPU code may.
piece: int later( | the head | It hands back an int.
piece: int a, int b) { | what it gets | Two times of day, for example.
piece: return a > b ? a : b; | the work | The larger of the two.
piece: } | the end | Written once, built twice.
```

That makes three words. `__global__` marks what the host starts and the hall runs. `__device__` marks what is called in the hall and stays there. `__host__` belongs to the office, and so does a function with no word at all. So you will rarely see `__host__` alone.

Why not put both words in front of everything? Some lines make sense on one side only. The badge, for example, is worn in the hall. A helper that reads `threadIdx.x` has no business in the office.

```widget scene id=who-may-call
title: Who may call whom?
step: A plain function is for the office.
  tile office "calls" new
  tile plain "no word in front"
  tile kernel "may not"
step: With the device word, it is the other way round.
  tile office "may not"
  tile helper "__device__"
  tile kernel "calls" new
step: Both words open both doors.
  tile office "calls" new
  tile shared "__host__ __device__"
  tile kernel "calls" new
step: The office starts a kernel, by a launch.
  tile office "launches" new
  tile kernel "__global__"
```

```widget spot id=shouting-upstairs
title: Shouting up the stairs
prompt: Which line does nvcc refuse?
code:
  int fee() { return 3; }
  __device__ int tip() {
    return 1;
  }
  __global__ void pay(int* c) {
    c[0] = tip();
    c[1] = fee();
  }
answer: 7
why: fee has no word in front, so it lives upstairs.
why 6: tip lives downstairs too.
fixed: c[1] = tip();
```

```widget cell id=in-grams
title: Kilos into grams
task: Write a helper for GPU code only, called in_grams. It gets int kilos and returns the grams as an int, in one line. A kilo is 1000 grams.
ctx: item
start: __device__
key:
  __device__
  int in_grams(int kilos) {
    return kilos * 1000;
  }
accept: __device__ int in_grams(int kilos) { return 1000 * kilos; }
reject: int in_grams(int kilos) { return kilos * 1000; } => structure mismatch
reject: __global__ int in_grams(int kilos) { return kilos * 1000; } => a kernel must return void
reject: __global__ void in_grams(int kilos) { return kilos * 1000; } => structure mismatch
reject: __host__ __device__ int in_grams(int kilos) { return kilos * 1000; } => structure mismatch
reject: __device__ void in_grams(int kilos) { kilos * 1000; } => structure mismatch
reject: __device__ int in_grams(int kilos) { return kilos / 1000; } => structure mismatch
reject: __device__ int in_grams(int kilos) { return kilos * 1000 } => missing `;`
reject: __device__ int in_grams(kilos) { return kilos * 1000; } => structure mismatch
coach: ^\s*int\b => Which word sends it to the hall?
coach: __global__ => That makes a kernel.
coach: __host__ => This helper is for the hall only.
coach: ^\s*(?!__device__(?!_))_*\s*(device|Device|DEVICE)\s*_*(?![A-Za-z0-9]) => Small letters, two underscores on each side.
coach: ^\s*__device__\s+void\b => It hands an int back.
coach: ^\s*__device__\s+in_grams => Say what comes back, in front of the name.
coach: \(\s*kilos\s*\)\s*\{ => What kind of value is kilos?
coach: kilos\s*/\s*1000 => That turns grams into kilos.
coach: ^(?![\s\S]*\breturn\b) => It has to hand the grams back.
coach: (1000|kilos)\s*\)?\s*\}?\s*$ => One mark is missing behind the sum.
coach: \{[^}]*$ => The { has no partner yet.
miss: From left to right: mark, type, name(type box) { return sum; }
hint: It is built like half_price.
says: 2 kilos in, 2000 grams out.
```

You can now write helpers for the hall, the office, or both. <<qid:cuda_intro_04>> asks for the first kind, <<qid:cuda_intro_09>> for the last.

```checkpoint
choose: Who can call a function with only `__device__` in front?
  ( ) The host, with a launch | Only kernels are launched.
  (x) Kernels and other GPU code | Yes. GPU code calls it by its name.
  ( ) Everybody | The office cannot.
choose: When do you write `__host__ __device__`?
  (x) When both sides call the same function | Yes. The compiler builds it twice.
  ( ) When it should run twice | It runs where it is called.
  ( ) Every time, to be safe | Some lines fit one side only.
spot: Which line does nvcc refuse?
  code:
    __device__ int twice(int n) {
      return 2 * n;
    }
    int office() {
      int k = 5;
      return twice(k);
    }
  answer: 6
  fixed: return 2 * k;
  why: office is a host function, and twice is not.
```

## Enough teams for every letter {#intro.rounding-up}

Ten letters, and teams of four. How many teams do you call? C++ would say 10 / 4, which is 2. But two teams have only eight pairs of hands. Two letters stay where they are until Easter, and one of them is a birthday card.

So the division has to round up. There is a trick for that. Add one less than the size of a team, and then divide:

```cuda body id=enough-teams
int letters = 1000;
int places = 40;
int teams =
    (letters + places - 1)
    / places;
```

This is called [[ceiling-division|ceiling division]], because a ceiling is above you and a floor is below. Why does it work? If a single letter is left over, the extra 39 lift the sum over the next full team. If nothing is left over, 39 are one too few to do any harm.

Try it on paper. 1000 and 39 make 1039, and divided by 40 that is 25. A thousand letters fill exactly 25 teams, so this is right. One letter more, and the sum is 1040, which gives 26. One letter, one more team.

```widget scene id=left-over
title: Ten letters, teams of four
step: Ten letters wait in their slots.
  grid letters 3x4 on=0-9
  expr {10 / 4}
step: Plain division gives 2 teams, for eight letters.
  grid letters 3x4 on=0-7 seen=8,9
  box teams int 2 new
step: Nobody comes for the last two.
  grid letters 3x4 on=8,9 seen=0-7
  box teams int 2
step: Now add 3 first. 13 / 4 is 3.
  grid letters 3x4 seen=0-9
  expr {(10 + 3) / 4}
  box teams int 3 write
step: Three teams. All ten letters have somebody.
  grid letters 3x4 on=0-9 seen=10,11
  box teams int 3
```

Three teams are twelve people, and there are ten letters. So two of them have nothing to do, and one of the two is Barnaby. He always is. How to tell him to keep his hands still is the first thing you learn in chapter 3.

### Why not add one at the end?

`letters / places + 1` looks simpler. For 10 letters it even works. Try 12, which is exactly three teams.

```widget predict id=twelve-letters
title: Twelve letters
prompt: Teams of four again, and two ways to count them. What does this print?
code:
  int letters = 12;
  int a = letters / 4 + 1;
  int b = (letters + 3) / 4;
  std::cout << a << ' ' << b;
option: 3 3
  why: 12 / 4 is 3 already, and then comes the + 1.
option: 4 3 (x)
  why: Yes. The first way calls one team for nothing.
option: 4 4
  why: 15 / 4 is 3. The rest is dropped.
```

The brackets matter as well. Without them, C++ divides first. Then 1 / 40 is 0, and Mrs Quill rings for 1040 teams. There is not that much tea in the building.

The sum fits everything that comes in packs: egg boxes, school buses, crates of lemonade. Nobody leaves the last child behind because it fills no bus.

```widget cell id=sacks
title: How many sacks?
task: A sack holds 500 letters, and int letters says how many there are. Make an int called sacks: enough for all, and none too many. First add, then divide.
ctx: fn void _q(int letters)
start: int sacks =
key: int sacks = (letters + 499) / 500;
accept: int sacks = (499 + letters) / 500;
accept: int sacks = (letters + 500 - 1) / 500;
accept: int sacks = (letters + (500 - 1)) / 500;
accept: int sacks = (letters - 1 + 500) / 500;
accept: int sacks = (500 + letters - 1) / 500;
accept: int sacks = (500 - 1 + letters) / 500;
accept: int sacks; sacks = (letters + 499) / 500;
accept: int sacks = letters + 499; sacks /= 500;
accept: int sacks = letters + 499; sacks = sacks / 500;
reject: int sacks = letters / 500; => structure mismatch
reject: int sacks = letters / 500 + 1; => structure mismatch
reject: int sacks = letters + 499 / 500; => structure mismatch
reject: int sacks = (letters + 500) / 500; => structure mismatch
reject: int sacks = (letters + 499) / 500 => missing `;`
reject: int sacks = (letters - 1) / 500 + 1; => structure mismatch
reject: int sacks = (letters + 499) / 499; => structure mismatch
coach: ^\s*sacks\b => Start with a type.
coach: ceil|% => Do it without that here: first add, then divide.
coach: \(\s*letters\s*-\s*1\s*\)\s*/\s*500\s*\+\s*1|1\s*\+\s*\(\s*letters\s*-\s*1\s*\)\s*/\s*500 => With no letters at all, that still makes a sack.
coach: letters\s*/\s*500\s*\+\s*1 => With exactly 500 letters, that makes one sack too many.
coach: \+\s*500\s*\)\s*/\s*500\s*;?\s*$ => With exactly 500 letters, that makes 2 sacks.
coach: =\s*letters\s*/\s*500\s*;?\s*$ => And the last few letters?
coach: =\s*(letters\s*\+\s*(499|500\s*-\s*1)|499\s*\+\s*letters)\s*/ => Put brackets around the sum.
coach: /\s*499 => A sack holds 500.
coach: \)\s*/\s*500\s*$ => One mark is missing at the very end.
miss: From left to right: int sacks = (letters + one less) / a sack;
hint: One less than 500 is 499.
says: No letter sleeps on the floor.
```

You can now call as many teams as the work needs, and not one more. <<qid:cuda_intro_05>> asks for that sum with two boxes in it.

```checkpoint
predict: 100 letters, and blocks of 32. How many blocks?
  code:
    int letters = 100;
    std::cout << (letters + 31) / 32;
  answer: 4
  why: 131 / 32 is 4. Three blocks have only 96 threads.
choose: Why not take `letters / places + 1`?
  ( ) It can be one team short | It is never short.
  (x) It can be one team too many | Yes, when the letters fit exactly.
  ( ) It does not fit in one line | It did above.
spot: Some letters may be left lying. Which line is to blame?
  code:
    int letters = 130;
    int places = 64;
    int teams = letters / places;
    int all = teams * places;
  answer: 3
  because: danger
  fixed: int teams = (letters + 63) / 64;
  why: 130 / 64 is 2, and two teams have 128 people.
```

## Sizes with three numbers {#intro.sizes}

So far our teams stood in one long line. But some work is not a line. A sheet of stamps has rows and columns, and it would be nice if the teams stood like that too.

CUDA has a type for such sizes. It is called [[dim3]], and it holds three numbers: x, y and z.

```widget anatomy id=dim3-line
code: dim3 bunks(6, 4, 2);
piece: dim3 | the type | Short for three dimensions.
piece: bunks( | the name | The sizes follow in round brackets.
piece: 6, | x | How many side by side.
piece: 4, | y | How many rows of them.
piece: 2); | z | How many layers, like bunk beds.
```

You may leave out numbers from the end. What you leave out is 1. So `dim3 line(256);` is one long line, and `dim3 tile(8, 8);` is a flat square. Reach for one part with the dot, as you do with `blockIdx`: `tile.y` is 8.

```cuda item id=quiet
__global__ void hush() {}
```

```cuda body id=launch-with-sizes uses=quiet
dim3 shift(5, 3);
dim3 team(8, 8);
hush<<<shift, team>>>();
int in_team = team.x * team.y;
```

Both places in a launch take a `dim3`. The order is the old one: first how many teams, then how big each team is. And the plain numbers you wrote so far? CUDA made a `dim3` of each, with 1 for y and z.

The shape does not change how many threads you get. It changes their badges, as the next section shows.

```widget scene id=floors
title: One size, three directions
step: x says how many stand side by side.
  grid layer_0 1x4 on=0-3
  expr dim3 crew({4}, 3, 2)
step: y says how many such rows there are.
  grid layer_0 3x4 on=0-11
  expr dim3 crew(4, {3}, 2)
step: z puts one layer on top of the other. Four times three times two is 24.
  grid layer_0 3x4 on=0-11
  grid layer_1 3x4 on=0-11 new
  expr dim3 crew(4, 3, {2})
```

### How big is too big?

A block cannot grow without end. On the GPUs this book is about, [[block-limit|the limit]] is 1024 threads in all: x times y times z. There is a second limit for z alone, which is 64. The number of blocks is another matter. There may be millions of them.

What happens to a launch that asks for more? It does not start, and it says nothing. Chapter 3 shows how to find out.

```widget cell id=three-floors
title: A hall for the shift
task: Make a dim3 called hall, with 5 for x, 3 for y and 2 for z.
ctx: fn void _q()
start: dim3
key: dim3 hall(5, 3, 2);
accept: dim3 hall = {5, 3, 2};
accept: dim3 hall{5, 3, 2};
accept: dim3 hall = dim3(5, 3, 2);
accept: dim3 hall = dim3{5, 3, 2};
accept: auto hall = dim3(5, 3, 2);
accept: dim3 hall; hall.x = 5; hall.y = 3; hall.z = 2;
reject: dim3 hall(2, 3, 5); => structure mismatch
reject: dim3 hall(5 * 3 * 2); => structure mismatch
reject: dim3 hall(30); => structure mismatch
reject: dim3 hall[5][3][2]; => structure mismatch
reject: dim3 hall(5, 3); => structure mismatch
reject: dim3 hall(5, 3, 2) => missing `;`
reject: hall(5, 3, 2); => structure mismatch
reject: int hall(5, 3, 2); => structure mismatch
coach: ^\s*hall\b => Start with the type.
coach: ^\s*(Dim3|DIM3|dim\s+3|dim)\b => Letter for letter: dim3
coach: ^\s*int\b => An int holds one number.
coach: hall\s*\[ => Use round brackets, not square ones.
coach: \(\s*\d+\s*\*|\(\s*30\s*\) => That is one long line. Keep the three numbers apart.
coach: \(\s*\d+\s+\d+ => Commas go between the numbers.
coach: \(\s*2\s*,\s*3\s*,\s*5 => x comes first, z last.
coach: \(\s*5\s*,\s*3\s*\) => And z?
coach: =\s*\( => Leave out the =, or use braces.
coach: \(\s*5\s*,\s*3\s*,\s*2\s*\)\s*$ => One mark is missing at the very end.
miss: From left to right: dim3 name(x, y, z);
hint: Look at the bunks.
says: 30 teams will fit in there.
```

You can now give teams and shifts a shape. <<qid:cuda_intro_07>> wants a flat square one.

```checkpoint
predict: How many threads has a block of `dim3(8, 4)`?
  code:
    dim3 team(8, 4);
    std::cout << team.x * team.y;
  answer: 32
  why: 8 side by side, in 4 rows. z is 1.
choose: You write `dim3 line(256);`. What is `line.y`?
  ( ) 0 | A size of 0 would leave nobody at all.
  (x) 1 | Yes. What you leave out is 1.
  ( ) 256 | That is x. The others do not copy it.
choose: Which block is too big for the GPUs of this book?
  ( ) dim3(1024) | It fits, by a hair.
  (x) dim3(64, 32) | Yes. That makes 2048 threads, and 1024 is the limit.
  ( ) dim3(1, 1, 64) | It fits. 64 is the most for z.
```

## Rows and columns {#intro.two-ways}

A sheet of stamps lies on the floor, 8 stamps wide and 4 high. Every stamp needs a dab of ink, and every thread gets one stamp. Which one?

You know the sum for one direction. Now do it twice. x counts along a row, so it gives the column. y counts the rows. Each direction has its own block number, its own block size and its own place. This is a [[two-dim-index|position in two directions]].

```cuda item id=ink
__global__ void ink(
    int* sheet, int w) {
  int left =
      blockIdx.x * blockDim.x;
  int x = left + threadIdx.x;
  int top =
      blockIdx.y * blockDim.y;
  int y = top + threadIdx.y;
  sheet[y * w + x] = 1;
}
```

So `left` counts the columns in front of my team, and `top` counts the rows above it. Then I add my place, once in each direction.

Do not mix the two. A `.y` in the sum for x sends the sorter to somebody else's stamp.

### The wall has no corners

The last line of `ink` needs a word. Memory is one long row of slots. It has no second direction. So the sheet is cut into its rows, and they lie one behind the other. This is storing it [[row-after-row|row after row]].

To find a stamp, skip the full rows above it. Each has w slots, the width of the sheet. Then go x steps along. That is `y * w + x`. Does it look familiar? It is the sum for your own slot again, with rows where the teams were.

```widget scene id=sheet
title: One thread looks for its stamp
step: 8 wide, 4 high. The numbers are the slots on the wall.
  grid sheet 4x8
step: Teams are 4 wide and 2 high. We follow block x 1, y 1.
  grid sheet 4x8 on=20-23,28-31
step: Our thread stands at x 2 and y 1 in its team.
  grid sheet 4x8 on=30 seen=20-23,28-31
step: Across: skip one team of 4, and go 2 on.
  grid sheet 4x8 on=6,14,22,30
  box x int 6 new
step: Down: skip one team of 2 rows, and go 1 on.
  grid sheet 4x8 on=24-31
  box x int 6
  box y int 3 new
step: Three full rows of 8, then 6 more. That is slot 30.
  grid sheet 4x8 on=30 seen=0-29
  box x int 6 read
  box y int 3 read
  expr 3 * 8 + 6 = {30}
```

Try the corners, that is a good habit. The first stamp has x 0 and y 0, so it gets slot 0. The last one has x 7 and y 3. That is 3 times 8, plus 7, which makes 31. Thirty-two stamps, slots 0 to 31. It fits, with nothing left over and nothing on the dog.

You could also cut the sheet into columns. Then the sum would be the other way round. Most C++ code goes row after row, and so do we.

```widget predict id=which-slot
title: Which slot?
prompt: This sheet is 8 wide too. What does this print?
code:
  int x = 5;
  int y = 2;
  std::cout << y * 8 + x;
option: 42
  why: That is 5 times 8, plus 2. x and y are swapped.
option: 21 (x)
  why: Yes. Two full rows are 16, and then 5 more.
option: 15
  why: That is all of them added up.
```

```widget spot id=mixed-up
title: Ink on the carpet
prompt: Some threads leave the sheet. Which line sends them there?
given:
  int sheet[32];
  int w = 8;
code:
  int x = threadIdx.x;
  int y = threadIdx.y;
  sheet[x * w + y] = 1;
answer: 3
because: danger
fixed: sheet[y * w + x] = 1;
why: At x 7 this lands on 56 or more, and the sheet ends at 31.
```

```widget cell id=one-row-down
title: The stamp below
task: A stamp is at column x and row y of a sheet with the width w. Make an int called under: the slot of the stamp one row further down.
ctx: fn __global__ void _q(int x, int y, int w)
start: int under =
key: int under = (y + 1) * w + x;
accept: int under = (1 + y) * w + x;
accept: int under = w * (y + 1) + x;
accept: int under = x + (y + 1) * w;
accept: int under = x + w * (y + 1);
accept: int under = y * w + x + w;
accept: int under = y * w + w + x;
accept: int under = (y * w + x) + w;
accept: int under = w + y * w + x;
accept: int under = w * y + x + w;
accept: int under = x + y * w + w;
accept: int under = w * y + w + x;
accept: int under = (y * w) + x + w;
accept: int under = (y * w) + w + x;
accept: int under = ((y + 1) * w) + x;
accept: int under = x + w + y * w;
accept: int under = w + x + y * w;
accept: int under; under = (y + 1) * w + x;
accept: int under = y * w + x; under += w;
accept: int under = y * w + x; under = under + w;
reject: int under = y * w + x; => structure mismatch
reject: int under = y + 1 * w + x; => structure mismatch
reject: int under = (x + 1) * w + y; => structure mismatch
reject: int under = y * w + x + 1; => structure mismatch
reject: int under = (y + 1) * w + x => missing `;`
reject: int under = (y - 1) * w + x; => structure mismatch
reject: under = (y + 1) * w + x; => structure mismatch
coach: ^\s*under\b => Start with a type.
coach: y\s*-\s*1 => That is one row up.
coach: =\s*y\s*\+\s*1\s*\*|=\s*1\s*\+\s*y\s*\* => C++ multiplies first. Use brackets.
coach: x\s*\+\s*1\s*\)?\s*;?\s*$|\(\s*x\s*\+\s*1\s*\)\s*\+ => That goes along the row.
coach: \(\s*x\s*\+\s*1\s*\)\s*\*|\bx\s*\*\s*w|\bw\s*\*\s*x => y counts the rows. Multiply y by w.
coach: =\s*(y\s*\*\s*w\s*\+\s*x|x\s*\+\s*y\s*\*\s*w)\s*;?\s*$ => That is the stamp itself.
coach: \d\s*\* => The width is in w.
coach: [xw\)]\s*$ => One mark is missing at the very end.
miss: From left to right: int under = (one row more) * w + x;
hint: The row below is y + 1.
says: Straight down, no detour.
```

You can now stand somewhere on a sheet, and find that very spot on the long wall. <<qid:cuda_intro_08>> asks for a row and a column.

```checkpoint
predict: A sheet is 6 wide. Which slot has the stamp at row 1, column 0?
  code:
    int w = 6;
    std::cout << 1 * w + 0;
  answer: 6
  why: Row 0 has the slots 0 to 5.
choose: Which part of `threadIdx` counts the rows?
  ( ) The x | That one goes along a row.
  (x) The y | Yes. y goes down.
  ( ) The z | That is for layers.
spot: The sheet has h rows of w stamps. Which line gives a wrong slot?
  given:
    int w = 9;
    int h = 4;
    int x = 2;
    int y = 1;
  code:
    int here = y * w + x;
    int next = y * w + x + 1;
    int below = y * h + x + h;
  answer: 3
  because: danger
  fixed: int below = y * w + x + w;
  why: A row is w long, not h.
```

## Covering a whole sheet {#intro.covering}

Ink for a big sheet, 100 stamps wide and 60 high. The teams stand in squares of 8 by 8. How many do you need?

Lay them out like tiles on a bathroom floor. The last tile sticks out at the edge, and that is fine. A gap would not be. So you round up, and you do it twice: once across, once down. Together that is [[ceiling-division|ceiling division]] in both directions.

```cuda item id=ink-head
__global__ void ink(
    int* sheet, int w) {
  // the body from 2.6, and the
  // question you meet in 3.1
}
```

```cuda item id=start-ink uses=ink-head
void cover(int* sheet) {
  dim3 team(8, 8);
  int across = (100 + 7) / 8;
  int down = (60 + 7) / 8;
  dim3 hall(across, down);
  ink<<<hall, team>>>(sheet, 100);
}
```

Across, that makes 13 teams, and down it makes 8. Both go into one `dim3`, which is the grid. The launch then takes two `dim3`s, in the old order: teams first, then the size of a team.

Check it. 13 teams of 8 reach across 104 columns, and the sheet has 100. 8 teams reach down 64 rows, and the sheet has 60. With one team less, either way, some stamps would stay dry.

The kernel still gets 100 as the width, not 104. That is how the stamps lie on the wall. The part that sticks out has no slots of its own.

```widget scene id=tiles-on-a-sheet
title: A sheet of 5 by 3, teams of 2 by 2
step: The sheet is lit. It is 5 wide and 3 high.
  grid floor 4x6 on=0-4,6-10,12-16
step: One team covers four stamps.
  grid floor 4x6 on=0,1,6,7
step: Across: (5 + 1) / 2 is 3 teams. The last one sticks out on the right.
  grid floor 4x6 on=0-11
  box across int 3 new
step: Down: (3 + 1) / 2 is 2 teams. They stick out at the bottom too.
  grid floor 4x6 on=0-23
  box across int 3
  box down int 2 new
step: All is covered. Nine threads stand beside the sheet.
  grid floor 4x6 on=0-4,6-10,12-16 seen=5,11,17-23
  box across int 3
  box down int 2
```

### One division is not enough

It is tempting to do it in one go. The sheet has 100 times 60 stamps, a team has 64 threads, and 6000 / 64 rounded up is 94. But teams are squares, and squares do not bend round corners. You need 13 times 8, which is 104.

```widget spot id=bare-edge
title: A bare edge
prompt: Part of the sheet gets no ink. Which line is to blame?
code:
  dim3 team(8, 8);
  int across = (100 + 7) / 8;
  int down = 60 / 8;
  dim3 hall(across, down);
answer: 3
because: danger
fixed: int down = (60 + 7) / 8;
why: 60 / 8 is 7, and seven teams reach down to row 55. The last four rows stay bare.
why 2: Rounded up, so the right edge is covered.
```

```widget predict id=tiles-in-all
title: Count the tiles
prompt: Teams of 16 by 16 cover a sheet that is 40 wide and 30 high. How many teams is that?
code:
  int across = (40 + 15) / 16;
  int down = (30 + 15) / 16;
  std::cout << across * down;
option: 5
  why: 3 across and 2 down. But every row of teams has 3 of them.
option: 6 (x)
  why: Yes. 3 across, 2 down.
option: 2
  why: That is without rounding up: 2 across and 1 down.
```

And the threads beside the sheet? They must do nothing at all. Without a word from us, the thread at x 100 in the top row would ink slot 100. That is the first stamp of the next row. So a kernel for real sheets asks two questions: is my x inside, and is my y inside? How a thread asks is the next thing you learn.

You can now cover any sheet with teams and launch them. <<qid:cuda_intro_10>> puts both steps together.

```checkpoint
predict: Blocks of 8 by 8 cover a sheet that is 20 wide and 8 high. How many blocks?
  code:
    int across = (20 + 7) / 8;
    int down = (8 + 7) / 8;
    std::cout << across * down;
  answer: 3
  why: Three across, and one row of them is enough.
choose: A launch has two `dim3`s. Which one comes first?
  (x) How many teams | Yes. Then comes how big they are.
  ( ) How big a team is | That is the second one.
  ( ) The larger one | Size has nothing to do with it.
choose: What must the threads past the edge do?
  ( ) The work of their neighbours | The neighbours manage.
  (x) Nothing | Yes. There is no stamp for them.
  ( ) Stop the launch | Then nobody would get any ink.
```

## Recap {#intro.recap}

You could ring a bell before. Now somebody comes.

- Each thread changes its own slot, in any order: <<sec:cuda:intro.first-kernel|A kernel that does a job>>.
- A launch does not wait. `cudaDeviceSynchronize()` does: <<sec:cuda:intro.launching|The host does not wait>>.
- `__device__` marks a helper for GPU code: <<sec:cuda:intro.helpers|Small helpers for the hall>>.
- Add one less than a team, then divide: <<sec:cuda:intro.rounding-up|Enough teams for every letter>>.
- A block has at most 1024 threads: <<sec:cuda:intro.sizes|Sizes with three numbers>>.
- The slot of a stamp is `y * w + x`: <<sec:cuda:intro.two-ways|Rows and columns>>.
- Round up twice, across and down: <<sec:cuda:intro.covering|Covering a whole sheet>>.

The Introductory tier has ten questions. Start with <<qid:cuda_intro_01>>.
