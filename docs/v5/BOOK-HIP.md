# v5.0.0 Foundations: the HIP book and glossary (editorial spec)

The C++ book is the finished model. Everything in `BOOK-CPP.md` holds here too: voice (section 2), shape of a section (B14), leak rules (7), block and widget rules (8), reviews, writing chunks (10). **This file holds only what differs.** Ids that start with `H-` are new here. `src/content/books/hip/book.json`, `src/content/glossary/hip/terms.json` and the HIP rows of `concepts.json` hold the same plan as data; where a table here and those files disagree, the files are right.

Owner's decision of 22 December 2026: one release, all seven books in it. B55 stays; B56 falls with that release.

## 1. Promise and scope

**Promise:** you have read two chapters of the C++ book. At the end of this one you can read a HIP kernel, say which thread does what, start it, check it, time it, and finish a port that a tool left half done.

- H-1. **What the reader brings:** chapters 1 and 2 of the C++ book and nothing else: variables, sums, `if`, `for`, functions. Everything later (rows, pointers, `&x`, `*p`, `struct`, the dot, templates, bits) is taught here from zero. A link to `cpp:ama.pointers` may stand beside an explanation, never in place of one.
- H-2. **Two readers, one text.** Most readers have never seen CUDA. Some come straight from the CUDA book. The text is complete for the first. For the second there is at most one aside a section, a paragraph of one or two sentences that starts "Coming from CUDA:" and names only the difference. No fact stands only in an aside, and no aside praises or blames either firm.
- H-3. **The GPU of this book** is `gfx942`, with waves of 64 (AMD's data centre GPUs MI300A, MI300X and MI325X). Every section that uses the number 64 for a wave says, or links to the section that says, that other AMD GPUs have waves of 32. Versions: ROCm 10.0 with HIP 7.15; C++17.
- H-4. **The reader needs no GPU.** The welcome page (150 words) says so, and says what the page does: it reads your code and does not run it. It also says where the numbers come from: sums that need no GPU were run, everything a kernel does was worked out by hand and checked with a model on the CPU (H-22).
- H-5. Left out on purpose: textures, several GPUs, HIPRTC, `__launch_bounds__`, dynamic parallelism (HIP has none), inline assembly, profilers, `hipify-clang` beyond its name, NVIDIA as a target of HIP.

**Size:** 12,000 words (10,800 to 13,200), in 51 sections, 6 recaps and a welcome page. A section has about 215 words, two thirds of a C++ one, so it teaches less at a time and not faster: about 80 words an idea, as in the C++ book. If a section will not fit, a widget goes first, then a side remark, never the common mistake.

## 2. The world of this book

A football ground, on the day the fans hold up 25,600 coloured cards to make one big picture. Nobody can see the picture from inside it. Each fan knows one card. That is a kernel.

- H-6. The club is **Ditchwater Rovers**, famous for goalless draws. The old ground, the Shed, had rows of 32. The new ground, the Bowl, has rows of 64. The club moved, and half of its habits still count to 32. **That is the story of every port from CUDA to HIP**, and it runs through the book: a steward who stops at place 31 leaves half of the row standing in the rain. It works for a reader who knows nothing of CUDA, and it is true.
- H-7. The people: **Mrs Okonkwo**, chief steward, counts everything twice and trusts no call that does not report back (`HIP_CHECK`). **Bernard**, the announcer, notes the time of everything (events). **Young Tim**, a steward with good intentions, makes the common mistake in most sections and is never made a fool of. **The robot** from head office renames things (hipify). The tea hut has one till, and it is the only thing in the ground that everybody wants at once (atomics).

| Idea | In the ground | Where it stops being true (say it once) |
|---|---|---|
| thread, kernel | a fan with one card; one instruction for all | a fan can change their mind |
| block, wave, lane | a stand; a row of 64 that rises together; the place in the row | a real Mexican wave runs along the row. This one is the whole row standing up at once |
| host, device | the office; the ground | |
| stream, event | the running order; Bernard notes the clock when an item comes up | |
| pinned memory | a crate nailed down, so that the van can load without asking | |
| LDS, barrier | the whiteboard of a stand; nobody reads it until everybody has written | it is wiped when the stand goes home; nobody promises that it is clean at the start |
| lane mask, ballot, population count | a row of 64 switches; hands up; Mrs Okonkwo counts the hands | |
| switched-off lanes | fans told to sit this one out: they do nothing, and it takes just as long | |
| atomic | the turnstile: one at a time, nobody is lost, and it shows the number before you | the order is not promised |
| rank, scan | "how many before me?", passed along the row | |
| leader, aggregation | the lowest place goes to the tea hut for the whole row | |
| match | everybody with the same scarf | |
| tile | a group of friends of fixed size | |
| fence, flag | first the numbers go up on the board, then the whistle | a fence waits for nobody |

- H-8. The words of the picture appear in the hook and in the scenes. From the "take apart" step on, the text uses the real words. No picture is stretched over more than one section without a new look at the real thing.
- H-9. **Names in code:** `shade`, `d_shade`, `cheer`, `roar`, `d_loud`, `h_loud`, `metres`, `scarves`, `drums`, `heads`, `my_card`, `next_card`, `lane_no`, `on_time`, `wake_up`, `fade_all`. Not in code, because the question bank or its exam uses them: `seat`, `horns`, `score`, `votes`, `active`, `rank`, `leader`, `total`, `partial`, `counts`, `limit`, `gate`, `spot`, `flags`, `hits`, `peers`, `bucket`. In prose, no cars, tyres, lamps, temperatures, doors, bolts, vents, trays or plates (the exam lives there), and no bakery (the C++ book does).
- H-10. The jokes are about football that is not very good, about weather, and about queues for tea. Never about a real club, a real person, a nation, or fans who fight.

## 3. Table of contents

Same columns as in `BOOK-CPP.md` section 3. A star marks an idea that lives in the C++ or CUDA map and that this book has to teach itself (H-1); section 4.1 lists them. "Vary, plain C++" is a cell that runs on a CPU, so it has a real output (H-20).

Totals: 51 sections and 6 recaps (57 of at most 60 ids), 117 ideas of its own and 31 borrowed ones, 11,260 words in sections + 580 in recaps + 150 on the welcome page = **11,990**. Planned widgets: 49 scenes, 37 spots, 27 predicts, 19 task cells, 13 vary cells, 8 anatomies, and a checkpoint in every section. That is a ceiling, not a duty: widget text may not outgrow the prose (B3), and in a section of 200 words that means a scene of about 90 words, a spot or predict of 40 and a cell of 40. The second predict or spot goes first.

### Chapter 1: Absolute Beginner (`beg`, 1,980 words)

From "why would I want a GPU?" to knowing which number each of 25,600 threads works on.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 1.1 | `beg.gpu`<br>Why anyone wants a GPU | Say what a GPU is good at, what it is bad at, and why. | cpu-gpu, thread | 190 | scene `two-crews` (4 steps): 20,000 cards to turn; three fast stewards run along the rows, then 20,000 fans turn one card each; a row of cards and two tiles; predict: which job suits which crew (20,000 cards; one long letter) | none | choose: which job suits a GPU (the same small sum for a million numbers); choose: what one thread is (one worker of the GPU) |
| 1.2 | `beg.hip`<br>HIP, ROCm and the other firm | Say what HIP, ROCm and CUDA are, and which GPUs this book has in mind. | hip-name, gfx-target | 200 | scene `side-by-side` (3 steps, a `table`): the same three calls in CUDA and in HIP; the last row is one that does not follow the rule; predict: which chip a HIP program for `gfx942` runs on | none | choose: what HIP is (AMD's own C++ for GPUs, not a copy of CUDA); choose: what `gfx942` names (the kind of GPU the compiler builds for) |
| 1.3 | `beg.arrays`<br>Numbers in a row | Read one number out of a row, and say where the row ends. | data-row | 190 | scene `the-row` (3 steps): a `row` of eight shades, place 0 lit, place 3 read, and the place after the last one; cell (vary, plain C++): four cards, change which one is printed | none | choose: the place of the first number (0); choose: the last place in a row of 8 (7) |
| 1.4 | `beg.pointers`<br>Where the row starts | Read `float* shade` and `shade[2]` aloud, and say what `const` in front of it promises. | pointer, const-pointer* | 210 | anatomy: `const float* shade`; scene `follow-it` (3 steps): the pointer, the row, and `shade[2]` picked out; spot: a kernel writing through a `const float*` (because: the compiler refuses) | none | choose: what `shade[2]` is when the row is 10 20 30 40 (30); choose: what `const` in front of `float*` promises (this function only reads) |
| 1.5 | `beg.kernels`<br>One instruction for everyone | Write the first line of a kernel and say who runs its body, and how often. | kernel, global, same-code, task-words | 230 | anatomy: a kernel that dims a card, name by name; spot: `_global_` with one underscore; cell: a kernel `wake_up` with an empty body | none | choose: how often the body runs for 512 threads (512 times, once per thread); fill: the word in front of `void` (`__global__`); choose: what "empty body" asks for (`{}`) |
| 1.6 | `beg.blocks`<br>Stands and the ground | Say how threads are grouped, and work out how many there are. | block, grid | 170 | scene `ground` (3 steps, `grid`): one block of 8, then four blocks, then the count; predict: threads in 5 blocks of 64 | none | choose: threads in 4 blocks of 256 (1024); choose: what all blocks of a launch have in common (their size) |
| 1.7 | `beg.launch`<br>Two sides, one launch | Read a launch line and say which side runs which code. | host-device, launch-read | 220 | anatomy: `fade_all<<<100, 256>>>(shade, n);`; scene `kick-off` (4 steps, two `lane`s): host and device; the launch goes over, the host carries on; cell: launch `fade_all` with 8 blocks of 128 | none | choose: which number of `<<<8, 128>>>` is the blocks (the first); choose: who runs the line after the launch, and when (the host, without waiting) |
| 1.8 | `beg.index`<br>Which card is mine? | Work out the one place in the data that belongs to a thread. | block-index, thread-index, block-size, grid-size, component, global-index | 290 | scene `find-my-card` (4 steps, `grid`): skip the blocks before mine, add my place, land on card 11; cell (vary, plain C++): block 2, thread 3, blocks of 4, change them; cell: `int my_card` with the sum; spot: `gridDim.x` where `blockDim.x` belongs (because: wrong result) | none | choose: the place of thread 5 in block 3, blocks of 8 (29); choose: what `blockDim.x` holds (threads in one block); spot: the line that adds the block number without multiplying |
| 1.9 | `beg.waves`<br>Sixty-four move as one | Say what a wave is, and what moves together in it. | wave, compute-unit | 190 | scene `mexican-wave` (4 steps, `grid ... as=wavefront`): a block of 256 splits into four waves; the lanes of a wave do a line together, and nobody promises which wave is ahead; predict: waves in a block of 256 (4) | none | choose: how many lanes a wave has on `gfx942` (64); choose: what the threads of one wave do at the same moment (the same line) |
| 1.10 | `beg.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `hip_beg_*` items and the exam | none |

### Chapter 2: Introductory (`intro`, 2,010 words)

Memory on the GPU, the call that starts work there, and the habit of asking whether it went well.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 2.1 | `intro.memory`<br>Room on the other side | Ask the GPU for memory: the right number of bytes, and a pointer that the call can fill. | prefix-swap, byte*, byte-count*, device-memory*, device-alloc*, out-address*, size-t* | 280 | scene `fill-my-pointer` (4 steps, `stack` and `lane`): an empty pointer, its address handed over, the room made on the device, the pointer filled; cell (vary, plain C++): `1000 * sizeof(float)`; cell: room for `n` ints; spot: `n` where `n * sizeof(float)` belongs (because: wrong result) | none | choose: bytes for 100 floats (400); choose: why the call gets `&d_shade` (so that it can fill the pointer); fill: `sizeof` |
| 2.2 | `intro.errors`<br>Every call reports back | Check the status of every runtime call, and know the one case where you throw it away. | device-free, nodiscard, macro, hip-check, cast-to-void, error-status* | 260 | anatomy: `HIP_CHECK(hipFree(d_shade));`; scene `steward-reports` (3 steps, `fork`): the call returns a code, the check reads it, the program stops with a line number; spot: a call whose status nobody reads (because: warning) | `hip_intro_01`, `hip_intro_05` | choose: what `hipMalloc` returns (a status, not the pointer); choose: where `HIP_CHECK` comes from (the project writes it itself); choose: what `(void)` in front of a call says (I know, and I do not want it) |
| 2.3 | `intro.copying`<br>Cards over, cards back | Send a row to the GPU and fetch it back, with the target first. | device-copy* | 180 | scene `there-and-back` (4 steps, two `row`s): host to device, the kernel, device to host; spot: the two pointers the wrong way round (because: wrong result); cell: fetch `d_loud` into `h_loud` | none | choose: which pointer comes first in `hipMemcpy` (where the bytes go); fill: `hipMemcpyDeviceToHost` |
| 2.4 | `intro.helpers`<br>A sum for both sides | Write a helper that host and GPU can both call, and use it to count the blocks for n numbers. | device-function*, host-device-function*, ceiling-division*, bounds-check* | 230 | cell (vary, plain C++): 1000 cards, stands of 256: `(1000 + 255) / 256`; scene `last-stand` (3 steps, `grid`): four blocks, the last one partly without a card, and the `if` that sends those threads home; spot: the kernel without that `if` | `hip_intro_09` | choose: blocks of 256 for 1000 numbers (4); choose: who may call a `__device__` helper (GPU code only); choose: what a thread without a number does (nothing, the `if` skips it) |
| 2.5 | `intro.launching`<br>The long way to launch | Fill the five places before the arguments of `hipLaunchKernelGGL`. | launch-macro, default-stream, stream, dim3*, dynamic-shared* | 250 | anatomy: a complete `hipLaunchKernelGGL` line, place by place; scene `form` (3 steps, `table`): the same launch in both spellings; cell: launch `cheer`, 4 blocks of 64, nothing extra; spot: the arguments of the kernel in brackets of their own | `hip_intro_02` | choose: what the first `0` means (no extra shared memory); choose: what the second `0` means (the default stream); choose: threads in `dim3(16, 16)` (256) |
| 2.6 | `intro.waiting`<br>Did it go well? | Check a launch in the right order: launch, ask, wait. | last-error, launch-check-order, async-launch*, device-sync* | 200 | scene `ask-then-wait` (4 steps, two `lane`s): the launch returns at once, the check asks, the wait ends when the kernel does; predict: the state of the last error after two calls of `hipGetLastError` (cleared by the first) | `hip_intro_06` | choose: why a kernel launch needs `hipGetLastError` (a launch returns nothing); choose: what an error check without the wait can miss (a kernel that fails later) |
| 2.7 | `intro.pinned`<br>A crate nailed down | Say why copies from pinned memory are faster, and give such memory back the right way. | pinned-memory, mapped-memory, pinned-alloc, pinned-free | 230 | scene `nailed-down` (4 steps, `tile`s and a `row`): a loose crate has to go through a van the driver packs, a nailed one is loaded directly; spot: `hipFree` on pinned memory (because: an error code); cell: pinned room for `n` floats with `hipHostMallocDefault` | `hip_intro_03`, `hip_intro_10` | choose: which call gives pinned memory back (`hipHostFree`); choose: why not pin everything (the rest of the computer has less memory left) |
| 2.8 | `intro.lanes`<br>Your place in the wave | Find a thread's lane with `warpSize` in a kernel, and find the wave size from the host. | lane, warp-size, run-time-value, flat-thread-index, device-attribute | 290 | scene `rows-of-64` (4 steps, `grid ... as=wavefront`): threads 0 to 127, thread 70 is lane 6 of the second wave, then the same with rows of 32; cell (vary, plain C++): thread 70, wave 64, change both; spot: `int row[warpSize];` in a kernel (because: the compiler refuses); cell: ask device 0 for its wave size with a call inside `HIP_CHECK` | `hip_intro_04`, `hip_intro_07`, `hip_intro_08` | choose: the lane of thread 70 with waves of 64 (6); choose: when `warpSize` is known (when the program runs); choose: what the host uses instead of `warpSize` (`hipDeviceGetAttribute`) |
| 2.9 | `intro.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `hip_intro_*` questions | none |

### Chapter 3: Amateur (`ama`, 1,950 words)

Sixty-four threads as sixty-four bits; several queues; memory for one block; counting without losing anybody.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 3.1 | `ama.bits`<br>Sixty-four switches | Read a lane mask: bit n belongs to lane n, and a HIP mask always has 64 bits. | bit, lane-mask, mask-width | 230 | scene `switches` (4 steps, `row`): eight switches off, lane 0 on (1), lane 2 on (5), then the far end: bit 63; cell (vary, plain C++): the mask of lanes 0 and 2 as `1ull + 4ull`; spot: a mask kept in an `unsigned int` (because: wrong result) | none | choose: the mask with only lanes 0 and 1 on (3); choose: bits in a HIP lane mask on a GPU with waves of 32 (64, the upper half unused); choose: the lane of the bit worth 8 (3) |
| 3.2 | `ama.votes`<br>Hands up | Let a wave vote and count the hands, and say which lanes take part. | active-lanes, wave-divergence, ballot, population-count | 280 | scene `hands` (5 steps, `row` of eight lanes): the question, the hands, the mask, the count, then an `if` that keeps odd lanes out; predict: which bits are set after an `if` with only lanes 1 and 3 inside (options); spot: `__popc` on a 64-bit mask (because: wrong result) | `hip_ama_02`, `hip_ama_03` | choose: who is asked by `__ballot` (the active lanes of one wave); choose: what the wave does with an `if` that only three lanes enter (it walks through the lines, the others wait); choose: which count fits a HIP mask (`__popcll`) |
| 3.3 | `ama.streams`<br>The running order | Queue work on a stream and wait for that stream only. | async-call, stream-sync, device-memset* | 220 | scene `running-order` (4 steps, three `lane`s): the host drops clear, copy and launch into a queue and walks on; the queue works in order; cell: copy `d_loud` to `h_loud` on the stream `drums`; spot: the host reads the result before it waits (because: wrong result) | `hip_ama_07` | choose: what a call that ends in `Async` has done when it returns (joined the queue); choose: in which order one stream works (the order of the calls); choose: what `hipMemset` with the value 1 stores in an int (not 1: it fills bytes) |
| 3.4 | `ama.managed`<br>One pointer for both sides | Use managed memory, and move it before it is needed. | page-prefetch, page-migration, unified-memory* | 180 | scene `moving-pages` (4 steps, two `tile`s and a `row`): the host fills the row, the prefetch sends it over, the kernel finds it there; choose-style predict: what happens on a GPU without the page switch | `hip_ama_04` | choose: what `hipMemPrefetchAsync` is for (moving the data ahead of time); choose: who may use a managed pointer (both sides) |
| 3.5 | `ama.symbols`<br>A notice on every wall | Fill a `__constant__` value from the host by its name. | symbol-name, symbol-macro, constant-memory*, symbol-copy*, address* | 200 | scene `notice-board` (3 steps): the host has a value, the call finds the GPU variable by name, every thread reads it; spot: a kernel that writes to a `__constant__` value (because: danger; the compiler says nothing, 7.4); cell: send the whole number `h_shout` to `shout` | `hip_ama_08` | choose: what `HIP_SYMBOL(shout)` turns into (`shout`); choose: who may change a `__constant__` value (the host) |
| 3.6 | `ama.lds`<br>The whiteboard of the block | Share a few numbers inside a block, wait before reading them, and ask for the bytes at launch. | lds, lds-sum, shared-memory*, built-in-array*, barrier* | 280 | scene `whiteboard` (5 steps, `grid` and `row`): each thread writes its number, a slow one is late, the barrier, then all read; spot: the same kernel without `__syncthreads()` (because: wrong result); cell: `__shared__` room for 16 ints; predict: whether block 1 sees what block 0 wrote (no) | `hip_ama_05` | choose: who sees a `__shared__` row (the threads of one block); choose: what the barrier waits for (every thread of the block); choose: LDS bytes for two rows of 64 floats (512) |
| 3.7 | `ama.waves`<br>Rows in the stand | Number the waves of a block, count them, and let one lane of each write the result. | wave-number, wave-count, one-per-wave | 270 | scene `row-numbers` (4 steps, `grid ... as=wavefront`): 256 threads, wave numbers 0 to 3, then the first lane of each steps forward; cell (vary, plain C++): 100 threads, waves of 64; spot: every lane writes to the slot (because: wrong result when the lanes hold different values) | `hip_ama_01`, `hip_ama_06`, `hip_ama_10` | choose: the wave of thread 130 with waves of 64 (2); choose: waves in a block of 100, waves of 64 (2); choose: which lane has `threadIdx.x % warpSize` equal to 0 (the first of its wave) |
| 3.8 | `ama.atomics`<br>The turnstile | Count from many threads at once without losing anybody. | atomic, block-atomic, dereference* | 200 | scene `lost-fan` (5 steps, two `lane`s and a `box`): two threads read 7, both write 8, one fan is lost; then the same with an atomic; predict: what `atomicAdd` hands back when the count was 7 (7); cell: add `heads` to `d_count[0]`; spot: `d_count[0] += 1;` in a kernel (because: wrong result) | `hip_ama_09` | choose: what an atomic gives back (the old value); choose: what HIP offers in place of `atomicAdd_block` (the plain `atomicAdd`); choose: what `*d_count` is (the number the pointer points to) |
| 3.9 | `ama.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `hip_ama_*` questions | none |

### Chapter 4: Intermediate (`int`, 1,930 words)

Threads of a wave talk to each other, and the reader finds what an automatic port leaves behind.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 4.1 | `int.lds-budget`<br>How big is the whiteboard? | Work out what fits into 64 KiB of LDS, and size a row for the narrowest wave. | lds-budget, constant-size, narrowest-wave | 240 | scene `sixty-four-k` (3 steps, `meter`): a row of 4,096 floats takes a quarter, two take half, five do not fit; cell (vary, plain C++): bytes to doubles; spot: a `__shared__` row whose size is a kernel argument (because: the compiler refuses) | `hip_int_01`, `hip_int_02` | choose: doubles in 64 KiB (8192); choose: slots for a block of 128 that must suit waves of 64 and of 32 (4); choose: why `[blockDim.x / warpSize]` fails (the compiler does not know the number) |
| 4.2 | `int.shuffles`<br>Your neighbour's card | Read a value from another lane, and say what a lane near the end gets. | lane-shuffle, shuffle-down, shuffle-width, lane-broadcast | 250 | scene `pass-it-down` (4 steps, two `row`s of eight): each lane reads from two lanes up; the last two keep their own; then lane 3 tells everybody; predict: what lane 7 of 8 gets from `__shfl_down(v, 1, 8)`; cell: read the value of the next lane into `next_card` | `hip_int_09` | choose: what the last lane gets from `__shfl_down(v, 1)` (its own value); choose: what `__shfl(v, 0)` gives each lane (the value of lane 0); choose: can a shuffle read from another wave? (no) |
| 4.3 | `int.reduction`<br>Sixty-four numbers, six steps | Add up a wave by halving the distance, and keep a value and its place together. | shuffle-reduction, arg-best | 280 | scene `halving` (5 steps, `row` of eight): distances 4, 2, 1; the right sum ends in lane 0; predict: rounds for 64 lanes (6); spot: a loop that starts at 16 on waves of 64 (because: wrong result); spot: the value is swapped and its place is not (because: wrong result) | `hip_int_03` | choose: the first distance with waves of 64 (32); choose: which lane has the whole sum at the end (lane 0); choose: why value and place are shuffled in the same round (they must come from the same lane) |
| 4.4 | `int.votes`<br>Asking the row and the stand | Ask one wave whether anybody says yes, and count the yeses of a whole block. | counting-barrier, any-vote, mask-argument | 230 | scene `two-questions` (4 steps, `grid ... as=wavefront`): `__any_sync` answers per wave, `__syncthreads_count` for the block; cell: `int all_dry` with `__all_sync` and `__activemask()`; predict: the answer of a wave with no yes, next to a wave with one (0 and not 0) | `hip_int_04`, `hip_int_05` | choose: who answers `__syncthreads_count` (every thread of the block); choose: what `__any_sync` gives (0 or not 0, not a count); choose: what the first argument of a `_sync` call says (which lanes take part) |
| 4.5 | `int.trades`<br>Swap with a partner | Pair lanes with xor, and give every lane the full answer. | shuffle-xor | 190 | scene `partners` (4 steps, `row` of eight, `lane` pairs): distances 4, 2, 1; everybody ends with the sum; predict: the partner of lane 5 at distance 4 (1); predict: which lanes know the sum afterwards (all) | none | choose: the partner of lane 6 at distance 2 (4); choose: the difference to `__shfl_down` (every lane has the answer, not only lane 0) |
| 4.6 | `int.hipify`<br>What the robot leaves behind | Read code that went through hipify, and find the masks and the 32s it kept. | hipify-tool, hex-ones, full-mask, hipify-limits | 250 | scene `robot` (4 steps, `screen`): a CUDA file, the names changed, a mask and a 31 still there, a finger on both; spot: `% 32` for the lane (because: wrong result); spot: `0xffffffff` as a mask argument (because: the compiler refuses); cell: a `__shfl_down_sync` line gets its full mask | `hip_int_06` | choose: what `hipify-perl` does (it swaps names by pattern); choose: which leftover compiles and is still wrong (`% 32`); choose: how many ones are in `0xffffffff` (32) |
| 4.7 | `int.renamed`<br>Names that break the rule | Look up a name that breaks the prefix rule, and react to one special status. | renamed-error, deprecated-name | 170 | scene `phone-book` (3 steps, `table`): five CUDA names and their HIP names, two of them surprises; predict: which of four HIP names exists; spot: `hipMallocHost` in new code (because: warning) | `hip_int_10` | choose: HIP's name for "out of memory" (`hipErrorOutOfMemory`); choose: what "deprecated" means (it still compiles, new code should not use it) |
| 4.8 | `int.properties`<br>A GPU in one form | Fill a struct with the facts about one GPU, pick one field, and print it. | device-properties, arch-name, printf, struct*, data-member*, dot-operator* | 230 | scene `fact-sheet` (3 steps, `object`): an empty form, the call fills it, the dot picks one field; anatomy: `std::printf("%d\n", sheet.warpSize);`; cell: print the field `name` | `hip_int_07`, `hip_int_08` | choose: what `%s` waits for (a text); choose: what the dot in `sheet.warpSize` does (picks one field); choose: which field says `gfx942` (`gcnArchName`) |
| 4.9 | `int.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `hip_int_*` questions | none |

### Chapter 5: Experienced (`exp`, 1,860 words)

Timing, bits, ranks and leaders: the small moves that the last chapter puts together.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 5.1 | `exp.null-stream`<br>Stream 0 has right of way | Say what waits for stream 0, and create a stream that does not. | null-stream, non-blocking-stream | 190 | scene `right-of-way` (4 steps, three `lane`s): two streams run side by side, work in stream 0 makes both wait, a non-blocking one goes on; predict: which of three streams wait | `hip_exp_06` | choose: who waits for stream 0 (ordinary streams of the same GPU); choose: what `hipStreamNonBlocking` changes (this stream and stream 0 no longer wait for each other) |
| 5.2 | `exp.events`<br>A clock on the GPU | Time a kernel with two events, and say why the clock of the host is wrong. | event, event-timing | 230 | scene `two-markers` (5 steps, two `lane`s): the host queues marker, kernel, marker; each time is noted when the GPU gets there; spot: `hipEventElapsedTime` before the wait (because: an error code, not a time); predict: the unit of the result | `hip_exp_01` | choose: when an event gets its time (when the stream reaches it); choose: the unit of `hipEventElapsedTime` (milliseconds); choose: why both events go on the stream of the kernel (so that nothing else is timed) |
| 5.3 | `exp.peek`<br>Look, do not touch | Read the last error and leave it for others. | peek-error | 140 | scene `the-note` (3 steps): a note on the door, one call reads it and tears it off, the other only reads; predict: the second answer after peek then get, and after get then get | `hip_exp_02` | choose: what is left after `hipPeekAtLastError` (the error is still there); choose: which call belongs in a library that others use (the one that peeks) |
| 5.4 | `exp.shifts`<br>Moving a one left | Build the bit of any lane, also of lane 63. | lane-bit, shift-width | 210 | scene `slide` (4 steps, `row`): a 1 moves from place 0 to place 3; then place 40, which a 32-bit row does not have; cell (vary, plain C++): `1ull << 5`, change the 5; spot: `1 << lane_no` with `lane_no` 40 (because: the result is not defined) | `hip_exp_03` | choose: `1ull << 3` (8); choose: why `1ull` and not `1` (a plain 1 has 32 bits); choose: the largest lane number on `gfx942` (63) |
| 5.5 | `exp.and-or`<br>Both, or at least one | Combine two masks with `&` and `\|`, and spread flags over a wave. | bitwise-and, bitwise-or | 260 | scene `two-stencils` (4 steps, three `row`s): bits of 12 and 10, what both have (8), what either has (14); cell (vary, plain C++): change the two numbers; spot: `&&` where `&` was meant (because: wrong result); cell: `loud_scarves` from the masks `scarves` and `drums` | `hip_exp_09` | choose: `6 & 3` (2); choose: `6 \| 3` (7); choose: which sign keeps only the lanes in both masks (`&`) |
| 5.6 | `exp.ranks`<br>How many before me? | Give each chosen lane a number of its own, with no gaps. | lower-lanes, lane-rank | 210 | scene `closing-gaps` (4 steps, `row`): lanes 1, 3, 4 and 6 are chosen; cut the mask below me; count; ranks 0 1 2 3; predict: the rank of lane 4 (2); spot: the lane number used as the rank (because: gaps in the result) | `hip_exp_04` | choose: the rank of the lowest chosen lane (0); choose: what `__lanemask_lt()` holds for lane 0 (0, nobody stands below); choose: lanes 2, 5 and 9 chosen, the rank of 9 (2) |
| 5.7 | `exp.leader`<br>The lowest lane speaks | Find the lowest lane in a mask, and take care of the count that starts at 1. | leader-lane, find-first-set | 200 | scene `spokesman` (3 steps, `row`): mask with lanes 2 and 5, the call says 3, the lane is 2; predict: `__ffsll` of a mask with no bit set (0); spot: the result used as a lane number without the minus 1 (because: wrong result) | `hip_exp_05`, `hip_exp_08` | choose: `__ffsll(8ull)` (4); choose: the lane that belongs to it (3); choose: why the leader is not always lane 0 (lane 0 may be switched off) |
| 5.8 | `exp.host-waves`<br>Counting rows from the office | Count the waves of a launch on the host, with the size the GPU reports. | host-wave-size | 140 | cell (vary, plain C++): threads and wave size as numbers, rounded up; spot: `warpSize` read on the host (because: the compiler refuses) | `hip_exp_10` | choose: waves for 200 threads, waves of 64 (4); choose: where the host finds the wave size (in the properties of the GPU) |
| 5.9 | `exp.pitch`<br>Rows with a little air | Reserve an image whose rows are longer than they look, and step from row to row. | pitched-memory | 190 | scene `air-in-rows` (4 steps, `grid` and `meter`): 100 floats need 400 bytes, the row gets 512, the next row starts at 512; predict: bytes to skip for row 3 (1536); spot: the width in floats where bytes are asked (because: wrong result) | `hip_exp_07` | choose: the unit of the pitch (bytes); choose: can the pitch be larger than the row? (yes, that is its point) |
| 5.10 | `exp.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `hip_exp_*` questions | none |

### Chapter 6: Master (`mas`, 2,110 words)

Whole-wave tricks, groups with a name, a port finished by hand, and a flag that cannot lie.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 6.1 | `mas.aggregation`<br>One trip to the tea hut | Replace 64 atomics by one, and still give every lane its own place. | wave-aggregation | 250 | scene `one-trip` (5 steps, `row`, `box`, `lane`): five lanes want tea; the leader asks for five in one go; the start comes back; it is passed along; start plus rank; predict: the places of the five when the count stood at 40 (40 to 44); spot: the start not passed on (because: wrong result) | `hip_mas_01` | choose: atomics for one wave with 40 active lanes (1); choose: the place of the lane with rank 3 when the start is 100 (103); choose: who has the start before the shuffle (only the leader) |
| 6.2 | `mas.scan`<br>Running totals along the row | Give every lane the total of all lanes up to its own. | wave-scan, shuffle-up | 230 | scene `growing-reach` (5 steps, `row` of eight ones): distances 1, 2, 4; reach 2, 4, 8; predict: rounds for 64 lanes (6); spot: the loop without the `if` for the lowest lanes (because: they add their own value again) | `hip_mas_08` | choose: the scan of 3 1 4 (3 4 8); choose: what lane 0 gets from `__shfl_up(v, 1)` (its own value); choose: why the `if` is there (lanes below the distance have nobody to read from) |
| 6.3 | `mas.calls`<br>Same scarf, same group | Use the calls that work for a whole wave: one adds, one finds the lanes that hold what I hold. | reduce-call, match-lanes | 210 | scene `scarves` (4 steps, `row` of eight): red, blue, red, green; each lane gets the mask of its own colour; predict: the mask of a lane with a colour nobody else has (its own bit); cell: `long_way`, the largest of the whole numbers `metres` in the wave, with `__reduce_max_sync` | `hip_mas_06`, `hip_mas_07` | choose: which lanes get the result of `__reduce_add_sync` (all in the mask); choose: how many different masks when three colours are worn (3); choose: does `__reduce_add_sync` add over the block? (no, over one wave) |
| 6.4 | `mas.templates`<br>A kernel with blanks | Launch a template kernel whose name has a comma. | template-kernel, template* | 180 | scene `comma-trouble` (3 steps, `expr`): the preprocessor cuts at the comma, two halves, the wrapper keeps them together; anatomy: `template <typename T, int Rows>`; spot: the launch without the wrapper (because: the compiler refuses) | `hip_mas_02` | choose: who cuts at the comma (the preprocessor, before C++ reads the line); choose: what the wrapper changes about the kernel (nothing) |
| 6.5 | `mas.tiles`<br>Groups with a name | Cut a block into tiles, and say when a tile is a wave. | cooperative-group, thread-tile, tile-size, element-type* | 200 | scene `cutting` (3 steps, `grid ... as=tile`): a block of 256, tiles of 64, then tiles of 16; anatomy: the line that makes a tile of 32; predict: tiles of 32 in a block of 256 (8) | `hip_mas_03` | choose: which of 16, 48 and 64 is no tile size (48); choose: where a tile of 64 is a whole wave (on GPUs with waves of 64) |
| 6.6 | `mas.tile-votes`<br>Votes with a rank | Let a tile vote, and count the hands below your own. | thread-rank, tile-ballot, lower-bits | 230 | scene `below-me` (4 steps, `row`): the vote, the bits below rank 5, both, the count; cell (vary, plain C++): `(1ull << 5) - 1`; predict: bits set in `(1ull << 6) - 1` (6); spot: `(1 << r) - 1` with a rank of 40 (because: the result is not defined) | `hip_mas_04` | choose: `(1ull << 4) - 1` (15); choose: which lanes that keeps (0 to 3); choose: what bit k of a tile's vote stands for (the thread with rank k) |
| 6.7 | `mas.lds-launch`<br>Two squares on one whiteboard | Work out the LDS of a launch before the GPU says no. | lds-launch-limit | 160 | cell (vary, plain C++): two squares of 32 by 32 floats in bytes, change the side; scene `overfull` (3 steps, `meter`): sides 32, 64, 96: 8, 32 and 72 of 64 KiB | `hip_mas_09` | choose: bytes for one square of 32 x 32 floats (4096); choose: what a launch with too much LDS does (it does not run, and an error waits for you) |
| 6.8 | `mas.hand-port`<br>Finish the port by hand | Go through a ported kernel with a list of five questions, and repair it for every wave size. | hand-port, vote-before-branch | 250 | scene `inspection` (5 steps, `screen`): one ported kernel, five findings, one per step; spot: the vote inside the `if` (because: only the lanes in there are asked); spot: `threadIdx.x & 31` (because: wrong result); cell: `on_time` with the right count for a mask | `hip_mas_05` | choose: which finding the compiler does not report (a 32 that means the wave); choose: why the vote comes before the `if` (every lane has to be asked); choose: the type for the result of a ballot (`unsigned long long`) |
| 6.9 | `mas.fences`<br>First the board, then the whistle | Tell the host that the data is ready, without telling it too early. | memory-fence, system-scope, publish-flag | 270 | scene `board-then-whistle` (6 steps, three `lane`s): writers put numbers up, each fences, the block meets, one lane raises the flag, the host looks; spot: the flag raised before the barrier (because: wrong result); predict: which of four orders is safe | `hip_mas_10` | choose: does a fence wait for other threads? (no, it orders my own writes); choose: what waits (`__syncthreads()`); choose: who may look when a name ends in `_system` (the host too) |
| 6.10 | `mas.recap`<br>Recap, and goodbye | See the whole trip on one screen, and know what to do next. | none new | 130 | none | the ten `hip_mas_*` questions | none |

## 4. Every question has a home

Worked out by script from `concepts.json` (what each question assumes) and the plan: 50 core questions, 10 beginner items and 36 exam questions; 0 ideas without a home, 0 homes later than the tier of the question, each core question in exactly one `for`. As in the C++ book, the script compares lists that people made; it cannot find an idea that nobody listed. Ideas after "C++ book" come from its first two chapters.

| Question | Concepts and their homes |
|---|---|
| `hip_intro_01` | pointer (`beg.pointers`); prefix-swap, device-alloc*, out-address*, byte*, byte-count* (`intro.memory`); hip-check (`intro.errors`); C++ book: task-given |
| `hip_intro_02` | launch-macro, dim3*, dynamic-shared*, default-stream, stream (`intro.launching`); macro (`intro.errors`); kernel (`beg.kernels`); block (`beg.blocks`); thread (`beg.gpu`) |
| `hip_intro_03` | prefix-swap, out-address*, byte* (`intro.memory`); pinned-memory, mapped-memory, pinned-alloc (`intro.pinned`); hip-check (`intro.errors`); pointer (`beg.pointers`); C++ book: task-given |
| `hip_intro_04` | wave (`beg.waves`); lane, warp-size, flat-thread-index (`intro.lanes`); thread-index, block-size, component (`beg.index`); C++ book: remainder, declaration, parentheses |
| `hip_intro_05` | device-free, error-status*, nodiscard, cast-to-void (`intro.errors`); prefix-swap (`intro.memory`); stream (`intro.launching`) |
| `hip_intro_06` | launch-read (`beg.launch`); async-launch*, last-error, launch-check-order, device-sync* (`intro.waiting`); prefix-swap (`intro.memory`); hip-check (`intro.errors`); stream (`intro.launching`) |
| `hip_intro_07` | warp-size, run-time-value (`intro.lanes`); wave (`beg.waves`); kernel (`beg.kernels`); C++ book: integer-division, declaration |
| `hip_intro_08` | host-device (`beg.launch`); wave (`beg.waves`); warp-size, device-attribute (`intro.lanes`); out-address* (`intro.memory`); hip-check (`intro.errors`); C++ book: task-given |
| `hip_intro_09` | host-device (`beg.launch`); kernel (`beg.kernels`); device-function*, host-device-function*, ceiling-division* (`intro.helpers`); C++ book: function, parameter, return-value, parentheses |
| `hip_intro_10` | pinned-memory, pinned-alloc, pinned-free (`intro.pinned`); host-device (`beg.launch`); hip-check (`intro.errors`) |
| `hip_ama_01` | kernel (`beg.kernels`); pointer (`beg.pointers`); data-row (`beg.arrays`); global-index (`beg.index`); thread (`beg.gpu`); wave (`beg.waves`); wave-number (`ama.waves`); warp-size (`intro.lanes`); C++ book: assignment, parameter |
| `hip_ama_02` | kernel (`beg.kernels`); wave (`beg.waves`); lane (`intro.lanes`); lane-mask, mask-width (`ama.bits`); active-lanes (`ama.votes`); C++ book: declaration |
| `hip_ama_03` | wave (`beg.waves`); lane (`intro.lanes`); lane-mask (`ama.bits`); ballot, population-count (`ama.votes`); C++ book: task-given, comparison, declaration, literal-suffix |
| `hip_ama_04` | unified-memory*, page-prefetch (`ama.managed`); async-call (`ama.streams`); stream (`intro.launching`); host-device (`beg.launch`); out-address*, byte*, byte-count* (`intro.memory`); hip-check (`intro.errors`); C++ book: task-given |
| `hip_ama_05` | launch-macro, dim3*, dynamic-shared*, stream (`intro.launching`); block (`beg.blocks`); thread (`beg.gpu`); lds, lds-sum (`ama.lds`); byte*, byte-count* (`intro.memory`) |
| `hip_ama_06` | kernel (`beg.kernels`); block-size, component (`beg.index`); wave (`beg.waves`); wave-count (`ama.waves`); warp-size (`intro.lanes`); ceiling-division* (`intro.helpers`); C++ book: parentheses, declaration |
| `hip_ama_07` | device-memset*, async-call (`ama.streams`); stream (`intro.launching`); byte*, byte-count* (`intro.memory`); host-device (`beg.launch`); hip-check (`intro.errors`) |
| `hip_ama_08` | constant-memory*, symbol-copy*, symbol-name, symbol-macro, address* (`ama.symbols`); byte-count* (`intro.memory`); hip-check (`intro.errors`) |
| `hip_ama_09` | shared-memory*, lds, built-in-array* (`ama.lds`); atomic, block-atomic (`ama.atomics`); address* (`ama.symbols`); thread (`beg.gpu`); C++ book: task-given |
| `hip_ama_10` | wave (`beg.waves`); lane, warp-size (`intro.lanes`); one-per-wave, wave-number (`ama.waves`); thread-index (`beg.index`); shared-memory* (`ama.lds`); C++ book: remainder, if-else, equality |
| `hip_int_01` | kernel (`beg.kernels`); lds, shared-memory*, built-in-array* (`ama.lds`); lds-budget, constant-size (`int.lds-budget`); byte*, byte-count* (`intro.memory`); C++ book: float |
| `hip_int_02` | block (`beg.blocks`); thread (`beg.gpu`); wave (`beg.waves`); narrowest-wave, constant-size (`int.lds-budget`); wave-count (`ama.waves`); shared-memory*, built-in-array* (`ama.lds`) |
| `hip_int_03` | lane-shuffle, shuffle-down, shuffle-width (`int.shuffles`); shuffle-reduction, arg-best (`int.reduction`); warp-size (`intro.lanes`); C++ book: for-loop, if-else, compound-assignment, comparison |
| `hip_int_04` | block (`beg.blocks`); thread (`beg.gpu`); barrier* (`ama.lds`); counting-barrier (`int.votes`); C++ book: task-given, comparison, declaration, literal-suffix |
| `hip_int_05` | wave (`beg.waves`); lane (`intro.lanes`); active-lanes (`ama.votes`); any-vote, mask-argument (`int.votes`); mask-width (`ama.bits`); C++ book: task-given, equality, declaration |
| `hip_int_06` | hipify-limits, full-mask (`int.hipify`); lane-shuffle (`int.shuffles`); shuffle-xor (`int.trades`); mask-argument (`int.votes`); mask-width (`ama.bits`); lane (`intro.lanes`); C++ book: compound-assignment |
| `hip_int_07` | device-properties, struct* (`int.properties`); out-address*, prefix-swap (`intro.memory`); hip-check (`intro.errors`); C++ book: task-given, declaration |
| `hip_int_08` | device-properties, arch-name, data-member*, printf, dot-operator* (`int.properties`); C++ book: task-given, string-literal, newline |
| `hip_int_09` | wave (`beg.waves`); lane, warp-size (`intro.lanes`); lane-shuffle, shuffle-width, lane-broadcast (`int.shuffles`); C++ book: task-given, assignment |
| `hip_int_10` | device-alloc*, out-address*, byte* (`intro.memory`); error-status* (`intro.errors`); renamed-error, deprecated-name (`int.renamed`); C++ book: if-else, equality, compound-assignment, declaration |
| `hip_exp_01` | stream, launch-macro, dim3* (`intro.launching`); event, event-timing (`exp.events`); block (`beg.blocks`); thread (`beg.gpu`); lds (`ama.lds`); hip-check (`intro.errors`); C++ book: task-given |
| `hip_exp_02` | last-error (`intro.waiting`); peek-error (`exp.peek`); error-status* (`intro.errors`); launch-read (`beg.launch`); C++ book: declaration |
| `hip_exp_03` | lane, warp-size (`intro.lanes`); lane-mask, mask-width (`ama.bits`); lane-bit, shift-width (`exp.shifts`); C++ book: task-given, declaration |
| `hip_exp_04` | lane-mask (`ama.bits`); active-lanes, population-count (`ama.votes`); lower-lanes, lane-rank (`exp.ranks`); bitwise-and (`exp.and-or`); C++ book: task-given, declaration |
| `hip_exp_05` | lane-mask (`ama.bits`); active-lanes (`ama.votes`); leader-lane, find-first-set (`exp.leader`); C++ book: task-given, declaration |
| `hip_exp_06` | stream (`intro.launching`); null-stream, non-blocking-stream (`exp.null-stream`); prefix-swap, out-address* (`intro.memory`); hip-check (`intro.errors`); C++ book: declaration |
| `hip_exp_07` | pointer (`beg.pointers`); pitched-memory (`exp.pitch`); out-address*, byte*, byte-count*, size-t* (`intro.memory`); hip-check (`intro.errors`); C++ book: task-given |
| `hip_exp_08` | wave (`beg.waves`); lane (`intro.lanes`); lane-mask, mask-width (`ama.bits`); mask-argument (`int.votes`); full-mask (`int.hipify`); ballot (`ama.votes`); C++ book: task-given, comparison, declaration |
| `hip_exp_09` | shuffle-xor (`int.trades`); shuffle-reduction (`int.reduction`); mask-argument (`int.votes`); full-mask (`int.hipify`); bitwise-and, bitwise-or (`exp.and-or`); warp-size (`intro.lanes`); C++ book: for-loop, compound-assignment, comparison |
| `hip_exp_10` | wave (`beg.waves`); warp-size (`intro.lanes`); host-wave-size (`exp.host-waves`); device-properties, data-member*, dot-operator* (`int.properties`); wave-count (`ama.waves`); ceiling-division* (`intro.helpers`); C++ book: task-given, parentheses |
| `hip_mas_01` | wave-aggregation (`mas.aggregation`); atomic, dereference* (`ama.atomics`); lane-rank (`exp.ranks`); leader-lane (`exp.leader`); active-lanes, population-count (`ama.votes`); lane-broadcast (`int.shuffles`); C++ book: if-else, equality |
| `hip_mas_02` | launch-macro, dim3*, default-stream (`intro.launching`); macro (`intro.errors`); template-kernel (`mas.templates`); kernel (`beg.kernels`); lds (`ama.lds`) |
| `hip_mas_03` | cooperative-group, thread-tile, element-type* (`mas.tiles`); block (`beg.blocks`); wave (`beg.waves`); constant-size (`int.lds-budget`); C++ book: declaration |
| `hip_mas_04` | thread-tile (`mas.tiles`); thread-rank, tile-ballot, lower-bits (`mas.tile-votes`); shift-width (`exp.shifts`); bitwise-and (`exp.and-or`); population-count (`ama.votes`); dot-operator* (`int.properties`); C++ book: comparison, literal-suffix |
| `hip_mas_05` | hand-port, vote-before-branch (`mas.hand-port`); ballot, population-count (`ama.votes`); full-mask (`int.hipify`); mask-width (`ama.bits`); warp-size (`intro.lanes`); atomic (`ama.atomics`); C++ book: if-else, equality |
| `hip_mas_06` | lane (`intro.lanes`); lane-mask, mask-width (`ama.bits`); mask-argument (`int.votes`); active-lanes (`ama.votes`); match-lanes (`mas.calls`); C++ book: task-given, declaration |
| `hip_mas_07` | wave (`beg.waves`); lane (`intro.lanes`); mask-argument (`int.votes`); full-mask (`int.hipify`); reduce-call (`mas.calls`); C++ book: task-given, declaration |
| `hip_mas_08` | wave (`beg.waves`); lane, warp-size (`intro.lanes`); wave-scan, shuffle-up (`mas.scan`); lane-shuffle (`int.shuffles`); C++ book: for-loop, comparison, compound-assignment, if-else |
| `hip_mas_09` | launch-macro, dim3*, stream (`intro.launching`); block, grid (`beg.blocks`); lds, lds-sum (`ama.lds`); lds-budget (`int.lds-budget`); byte*, byte-count* (`intro.memory`) |
| `hip_mas_10` | mapped-memory (`intro.pinned`); memory-fence, publish-flag, system-scope (`mas.fences`); barrier* (`ama.lds`); atomic, dereference* (`ama.atomics`); thread-index (`beg.index`); C++ book: if-else, equality |

### 4.1 Borrowed ideas and their homes here

`concepts.json` keeps these rows in the C++ or CUDA map, and rule K1 forbids a second row of the same name in the HIP map. So their home in this book cannot be written there yet (section 9, T4). Until then this table is the data.

| Section | Ideas it teaches | In the map as |
|---|---|---|
| `beg.pointers` | const-pointer | `cuda:const-pointer` |
| `intro.memory` | byte, byte-count, device-memory, device-alloc, out-address, size-t | `cuda:byte`, `cpp:byte`, `cuda:byte-count`, `cuda:device-memory`, `cuda:device-alloc`, `cuda:out-address`, `cpp:size-t` |
| `intro.errors` | error-status | `cuda:error-status` |
| `intro.copying` | device-copy | `cuda:device-copy` |
| `intro.helpers` | device-function, host-device-function, ceiling-division, bounds-check | `cuda:device-function`, `cuda:host-device-function`, `cuda:ceiling-division`, `cpp:ceiling-division`, `cuda:bounds-check` |
| `intro.launching` | dim3, dynamic-shared | `cuda:dim3`, `cuda:dynamic-shared` |
| `intro.waiting` | async-launch, device-sync | `cuda:async-launch`, `cuda:device-sync` |
| `ama.streams` | device-memset | `cuda:device-memset` |
| `ama.managed` | unified-memory | `cuda:unified-memory` |
| `ama.symbols` | constant-memory, symbol-copy, address | `cuda:constant-memory`, `cuda:symbol-copy`, `cpp:address` |
| `ama.lds` | shared-memory, built-in-array, barrier | `cuda:shared-memory`, `cpp:built-in-array`, `cuda:barrier` |
| `ama.atomics` | dereference | `cpp:dereference` |
| `int.properties` | struct, data-member, dot-operator | `cpp:struct`, `cpp:data-member`, `cpp:dot-operator` |
| `mas.templates` | template | `cpp:template` |
| `mas.tiles` | element-type | `cpp:element-type` |

### 4.2 New ideas

Ten ideas that no question needs and that the text cannot do without. They have rows in `concepts.json` with a book place only: gfx-target (`beg.hip`), compute-unit (`beg.waves`), bit (`ama.bits`), wave-divergence (`ama.votes`), stream-sync (`ama.streams`), page-migration (`ama.managed`), hipify-tool (`int.hipify`), hex-ones (`int.hipify`), tile-size (`mas.tiles`), lds-launch-limit (`mas.lds-launch`).

## 5. The term list

126 entries, 20 of them written already (`glossary/hip/beg.md`, moved from beginner pages to book sections). The same list is `terms.json`. Writers write the entries of their own sections (B61).

| Section | Terms: id (shown as; also covers) |
|---|---|
| `beg.gpu` | 2: cpu-gpu (CPU and GPU), thread |
| `beg.hip` | 2: hip-name (HIP and ROCm), gfx-target (`gfx942`) |
| `beg.arrays` | 1: data-row (data in a row) |
| `beg.pointers` | 1: pointer (pointer (`float*`)) |
| `beg.kernels` | 4: kernel, global (`__global__`), same-code (same code, own data), task-words |
| `beg.blocks` | 2: block, grid |
| `beg.launch` | 2: host-device (host and device), launch-read (launch (`<<<...>>>`)) |
| `beg.index` | 6: block-index (`blockIdx.x`), thread-index (`threadIdx.x`), block-size (`blockDim.x`), grid-size (`gridDim.x`), component (the dot in `blockIdx.x`), global-index |
| `beg.waves` | 2: wave (wave, wavefront), compute-unit |
| `intro.memory` | 3: prefix-swap (hip for cuda), byte (also byte-count), out-address (`&` for a call that fills) |
| `intro.errors` | 5: hip-check (`HIP_CHECK`), hip-error (`hipError_t`; also nodiscard), device-free (`hipFree`), macro, cast-to-void (`(void)`) |
| `intro.copying` | 1: device-copy (`hipMemcpy`) |
| `intro.helpers` | 3: round-up (rounding up; also ceiling-division), device-function (`__device__`; also host-device-function), bounds-check |
| `intro.launching` | 3: launch-macro (`hipLaunchKernelGGL`), dim3 (`dim3`), stream (also default-stream) |
| `intro.waiting` | 3: last-error (`hipGetLastError`), launch-check-order (launch, check, wait), device-sync (`hipDeviceSynchronize`; also async-launch) |
| `intro.pinned` | 4: pinned-memory, mapped-memory, pinned-alloc (`hipHostMalloc`), pinned-free (`hipHostFree`) |
| `intro.lanes` | 4: lane, warp-size (`warpSize`; also run-time-value), flat-thread-index, device-attribute (`hipDeviceGetAttribute`) |
| `ama.bits` | 3: bit, lane-mask, mask-width (`unsigned long long`) |
| `ama.votes` | 4: active-lanes, wave-divergence (divergence), ballot (`__ballot`), population-count (`__popcll`) |
| `ama.streams` | 3: async-call (`...Async`), stream-sync (`hipStreamSynchronize`), device-memset (`hipMemset`) |
| `ama.managed` | 3: managed-memory (also unified-memory), page-prefetch (prefetch), page-migration (page migration (XNACK)) |
| `ama.symbols` | 3: symbol-name (symbol; also symbol-macro), constant-memory (`__constant__`; also symbol-copy), address-of (`&x` and `*p`; also dereference @ ama.atomics) |
| `ama.lds` | 3: lds (also shared-memory), lds-sum (LDS bytes at launch), barrier (`__syncthreads()`) |
| `ama.waves` | 3: wave-number, wave-count (waves per block), one-per-wave (one lane per wave) |
| `ama.atomics` | 1: atomic (also block-atomic) |
| `int.lds-budget` | 3: lds-budget, constant-size (fixed array size), narrowest-wave |
| `int.shuffles` | 4: lane-shuffle (shuffle), shuffle-down (`__shfl_down`), shuffle-width, lane-broadcast (broadcast (`__shfl`)) |
| `int.reduction` | 2: shuffle-reduction, arg-best (best value and its place) |
| `int.votes` | 3: counting-barrier (`__syncthreads_count`), any-vote (`__any_sync`), mask-argument (`_sync` and its mask) |
| `int.trades` | 1: shuffle-xor (`__shfl_xor_sync`) |
| `int.hipify` | 3: hipify-tool (hipify; also hipify-limits), hex-ones (`0xffffffff`), full-mask (`~0ull`) |
| `int.renamed` | 2: renamed-error (`hipErrorOutOfMemory`), deprecated-name (deprecated) |
| `int.properties` | 4: device-properties (`hipDeviceProp_t`), struct (also data-member, field), arch-name (`gcnArchName`), printf (`std::printf`) |
| `exp.null-stream` | 2: null-stream (stream 0, null stream), non-blocking-stream (non-blocking stream) |
| `exp.events` | 2: event, event-timing (timing with events) |
| `exp.peek` | 1: peek-error (`hipPeekAtLastError`) |
| `exp.shifts` | 2: lane-bit (shift (`<<`)), shift-width (`1ull`) |
| `exp.and-or` | 2: bitwise-and (`&` on bits), bitwise-or (`\|` on bits) |
| `exp.ranks` | 2: lower-lanes (`__lanemask_lt()`), lane-rank (rank among lanes) |
| `exp.leader` | 2: leader-lane, find-first-set (`__ffsll`) |
| `exp.host-waves` | 1: host-wave-size (wave size on the host) |
| `exp.pitch` | 1: pitched-memory (pitch) |
| `mas.aggregation` | 1: wave-aggregation |
| `mas.scan` | 2: wave-scan (scan), shuffle-up (`__shfl_up`) |
| `mas.calls` | 2: reduce-call (`__reduce_add_sync`), match-lanes (`__match_any_sync`) |
| `mas.templates` | 2: template-kernel (`HIP_KERNEL_NAME`), template |
| `mas.tiles` | 2: cooperative-group, thread-tile (tile; also tile-size) |
| `mas.tile-votes` | 3: thread-rank (`thread_rank()`), tile-ballot (`ballot` of a tile), lower-bits (all bits below) |
| `mas.lds-launch` | 1: lds-launch-limit (LDS limit at launch) |
| `mas.hand-port` | 2: hand-port (finishing a port), vote-before-branch (vote before the `if`) |
| `mas.fences` | 3: memory-fence, system-scope (`_system`), publish-flag (publishing with a flag) |

## 6. Slips

The C++ list (BOOK-CPP.md 8.4) holds for all plain C++ in this book. The reviewer also checks each section against this one, and answers "yes" or a finding for every row that its words touch. Sources, all read on 26 December 2026 in the version for ROCm 10.0: **LE** language extensions, **PG** porting guide, **PM** programming model, **EH** error handling, **AS** asynchronous execution, **HM** host memory, **UM** unified memory, **MR** memory reference, **SR** stream reference, **ER** event reference, **WH** what is HIP, **FAQ**, all under `https://rocm.docs.amd.com/projects/HIP/en/docs-10.0.0/`; **HDR** the headers of the tag `therock-10.0`; **FACTS** `docs/HIP-FACTS.md`, which has the compiler runs.

| # | Often written | Say instead | Source |
|---|---|---|---|
| 1 | HIP is a copy of CUDA, or a drop-in for it | AMD's own C++ runtime and kernel language, close to CUDA by design; AMD says itself that it is no drop-in replacement | WH |
| 2 | `hipcc` is the HIP compiler | a driver that calls the compiler, `amdclang++` | FAQ, PG |
| 3 | hipify converts your program | `hipify-perl` swaps names by pattern; masks, 32s and types stay as they are | PG, FACTS |
| 4 | every CUDA name ports with a new prefix | most do; `cudaFreeHost` is `hipHostFree`, `cudaErrorMemoryAllocation` is `hipErrorOutOfMemory` | FACTS |
| 5 | a wave has 64 threads | 64 on `gfx942`, 32 on many other AMD GPUs; ask, do not assume | LE |
| 6 | `warpSize` is a constant | its value is not known to the language at compile time, so it is no array size; it may still cost nothing at run time | LE, FACTS |
| 7 | `warpSize` works on the host too | only in GPU code; the host asks with `hipDeviceGetAttribute` or reads the properties | LE |
| 8 | with waves of 32, a lane mask has 32 bits | always 64 in HIP; the upper half is not used | LE, HDR |
| 9 | `__popc` counts the lanes of a mask | it counts 32 bits; a HIP mask needs `__popcll` | HDR |
| 10 | `1 << lane` is the bit of the lane | only below lane 31; `1ull << lane` for all of them. `1ul` has 32 bits on Windows | PG |
| 11 | a ballot asks the block | one wave, and only its active lanes; a lane that is switched off counts as no | LE |
| 12 | an `if` saves the work for the lanes that stay out | the wave still goes through the lines, and those lanes throw the result away; only when no lane goes in can the whole part be skipped | PM |
| 13 | shared memory is shared by all threads | one copy for each block, gone when the block ends | LE |
| 14 | LDS is a cache | memory that you fill yourself | LE |
| 15 | LDS starts at zero | nobody promises that; write before you read | no promise found in LE |
| 16 | too much LDS is a compile error | a fixed row that is too big fails when code for the GPU is built; a size given at launch fails at the launch, with `hipErrorInvalidValue` | FACTS |
| 17 | `__syncthreads()` waits for all threads | for all threads of its block | LE |
| 18 | a fence makes threads wait | it orders the writes of the thread that calls it; the barrier is what waits | LE |
| 19 | a launch runs the kernel, then the next line | it queues the kernel and the host goes on | AS |
| 20 | `hipGetLastError()` tells you whether the kernel worked | whether the launch was accepted; the kernel may not even have started, so trouble inside it shows later, if at all | EH, HDR |
| 21 | `hipMalloc` returns the pointer | it returns a status and fills the pointer you gave it | MR |
| 22 | `HIP_CHECK` belongs to HIP | every project writes its own | FACTS, EH |
| 23 | `hipFree` frees any HIP memory | device and managed memory; pinned memory goes back with `hipHostFree` | MR |
| 24 | pin all your memory, it is faster | copies are faster, up to about three times by AMD's words; the system has less memory left for everything else | HM |
| 25 | managed memory moves by itself | only where the GPU, the driver and `HSA_XNACK=1` allow it; prefetch says when and where | UM |
| 26 | stream 0 is one stream like the others | ordinary streams and stream 0 wait for each other | SR, HDR, AS |
| 27 | waiting for one stream waits for all the work | `hipStreamSynchronize(s)` waits for `s`, not for the default stream | SR |
| 28 | the clock of the host can time a launch | it times the queueing; use two events in the stream, read after they are done | ER |
| 29 | `hipEventElapsedTime` gives seconds | milliseconds, fine to about a millionth of a second | ER |
| 30 | the pitch is the width of the image | the bytes from one row to the next: at least the width in bytes, plus padding | MR |
| 31 | `atomicAdd` returns the new value | the old one | LE |
| 32 | atomics happen in thread order, so a sum of floats repeats exactly | the order is not defined, and the last digits can differ | LE |
| 33 | `atomicAdd_block` is the fast one for LDS | HIP has no such name; `atomicAdd` on a shared address | HDR, FACTS |
| 34 | a shuffle past the end gives 0 | the lane gets its own value back | LE |
| 35 | `__ffsll` gives the number of the lane | the place counted from 1, and 0 for an empty mask | HDR |
| 36 | a tile of 64 is a wave | on GPUs with waves of 64 | FACTS |
| 37 | tiles can have any size | a power of two, at most 64 | HDR |
| 38 | wait for the device after every launch | work in one stream stays in order by itself; wait when the host needs the result, or when you look for a mistake | AS |
| 39 | `gfx942` is a graphics card | a name the compiler builds for; several products share it | FACTS |
| 40 | `hipMemset(p, 1, n)` fills with ones | it writes the byte 1 into every byte; only 0 is safe for each type | MR |
| 41 | `__reduce_add_sync` adds any type | `int` and `unsigned int`; with a `float` the call does not compile unless a switch in front of the header adds more types | HDR, 7.3 |
| 42 | the compiler stops a kernel that writes to a `__constant__` value | it lets the line pass without a word; the memory is read-only for GPU code all the same | LE, 7.4 |

Two sentences stay out because I could not find them confirmed: that LDS or `hipMalloc` memory "contains garbage" (say: nobody promises what is in it), and what AMD means by "the default stream is a blocking operation" (AS).

## 7. Code

### 7.1 Block kinds and outputs

- H-20. **A block is either a GPU block or a CPU block.** The fence is ```` ```hip ```` for both. A block is a CPU block when it has the word `host-only` (new, T3): it uses no HIP name, it is compiled and run with g++ under the C++ flags, and it may have an `output`. A `vary` cell is always a CPU block. All 13 of the plan are sums the reader has to master anyway: places, bytes, blocks rounded up, masks.
- H-21. **A GPU block never has an `output` fence**, and no comment in it states a result. The gate refuses it. An output recorded on a real `gfx942` would be allowed with the GPU, the ROCm version and the date beside it. There is none, and no section plans one.
- H-22. **The twin.** When the text, a scene or a predict says what a kernel leaves behind ("lane 0 holds 36"), a small C++ program does the same with arrays of 64 (or 8) lanes, step by step, and prints that number: `tests/fixtures/book_hip/<section>.cpp`, with the claims as `// says: 36` lines that the gate compares. It proves the arithmetic. It does not prove what the GPU does with order, speed or memory, so the reviewer reads those sentences against section 6.
- H-23. A predict about a GPU block asks for a number, a mask or a place, or offers options in words. Its prompt never says "What does this print?".
- H-24. `error=` texts come from `amdclang++`. A warning is planned only where the pinned compiler gives one: the unread status, and a deprecated name such as `hipMallocHost`.
- H-25. Common text in front of every GPU block (never shown): the headers and `HIP_CHECK` of the question gate. `intro.errors` shows our own `HIP_CHECK` once, in full, and says that other projects write it otherwise. Sections that use tiles add `#include <hip/hip_cooperative_groups.h>` and `namespace cg = cooperative_groups;`; `mas.tiles` shows both lines.

### 7.2 What the gate has to do for this track

1. Compile each GPU block with `amdclang++` for `gfx942` (locally or on Compiler Explorer `hipclang-rocm-100000`, language `cuda`), host and device side, with the flags of `cpp_compile_gate.py --track hip` **plus** `-Wall -Wextra -Werror` as B43 has them.
2. A second pass that builds device code (`--cuda-device-only -S`) for each block with `__shared__`: only that pass finds LDS over 64 KiB.
3. Run nothing that holds a HIP name. Compile and run `host-only` blocks, `vary` cells and twins with g++ 13.3.
4. `spot` with `because: wrong result`: both versions compile with `amdclang++`; the difference comes from the twin, not from a run. `because: warning` and "the compiler refuses" as in C++.
5. Cells: key and every `accept` compile; HipEngine passes them and refuses each `reject`, with the same `host.grade` as the questions. Chapters 1 and 2 need `miss` and at least one `coach` each.
6. The leak test reads the bank of HIP **and** the bank of CUDA, exam included: a port of a CUDA key is a leak too.
7. A lint: in a GPU block, `32`, `31` or `0xffffffff` next to a lane, mask or wave name is an error outside a `spot`. That is the one mistake this book exists to prevent.

### 7.3 The calls that the question bank does not cover

This block holds each call and signature that the plan needs and no question has. It compiled with the pinned compiler before a writer was asked to use it.

```hip
#include <hip/hip_runtime.h>
#include <hip/hip_cooperative_groups.h>
#include <cstdio>
#include <cstdlib>
#define HIP_CHECK(call)                                      \
    do {                                                     \
        hipError_t hip_status = (call);                      \
        if (hip_status != hipSuccess) {                      \
            std::fprintf(stderr, "%s:%d: %s\n", __FILE__,    \
                         __LINE__, hipGetErrorString(hip_status)); \
            std::exit(1);                                    \
        }                                                    \
    } while (0)
namespace cg = cooperative_groups;

__constant__ int shout;

__global__ void fade_all(float* shade, int n) {
    int my_card = blockIdx.x * blockDim.x + threadIdx.x;
    if (my_card < n) shade[my_card] = shade[my_card] * 0.5f;
}

__global__ void whiteboard(const float* roar, float* out) {
    __shared__ float board[64];
    board[threadIdx.x] = roar[threadIdx.x];
    __syncthreads();
    if (threadIdx.x == 0) out[blockIdx.x] = board[0] + board[63] + shout;
}

__global__ void row_talk(const float* roar, float* out, unsigned long long* m) {
    float v = roar[threadIdx.x];
    float next_card = __shfl_down(v, 1);
    float first = __shfl(v, 0);
    int all_dry = __all_sync(__activemask(), v < 1.0f);
    int metres = threadIdx.x % 10;
    int longest = __reduce_max_sync(~0ull, metres);
    cg::thread_block_tile<32> friends = cg::tiled_partition<32>(cg::this_thread_block());
    out[threadIdx.x] = next_card + first + all_dry + longest + friends.thread_rank();
    m[threadIdx.x] = friends.ballot(v > 0.5f);
}

void day_at_the_ground(const float* h_shade, float* h_back, int n) {
    size_t bytes = n * sizeof(float);
    float* d_shade = nullptr;
    HIP_CHECK(hipMalloc(&d_shade, bytes));
    HIP_CHECK(hipMemcpy(d_shade, h_shade, bytes, hipMemcpyHostToDevice));
    int h_shout = 3;
    HIP_CHECK(hipMemcpyToSymbol(HIP_SYMBOL(shout), &h_shout, sizeof(int)));
    fade_all<<<(n + 255) / 256, 256>>>(d_shade, n);
    HIP_CHECK(hipGetLastError());
    hipStream_t drums;
    HIP_CHECK(hipStreamCreate(&drums));
    HIP_CHECK(hipMemcpyAsync(h_back, d_shade, bytes, hipMemcpyDeviceToHost, drums));
    HIP_CHECK(hipStreamSynchronize(drums));
    HIP_CHECK(hipStreamDestroy(drums));
    hipDeviceProp_t sheet;
    HIP_CHECK(hipGetDeviceProperties(&sheet, 0));
    std::printf("%s has waves of %d\n", sheet.name, sheet.warpSize);
    HIP_CHECK(hipFree(d_shade));
}
```

Result, 26 December 2026, Compiler Explorer `hipclang-rocm-100000`: no error and no warning, with `-Wall -Wextra -Werror -pedantic` for host and device, and again with device code built. An earlier try with `float metres` failed: `__reduce_max_sync` is ambiguous for a `float` (slip 41). It was compiled, not run.

### 7.4 What the compiler says to the planned mistakes

The source of the 15 cases, as sent, and the first message of each. A `spot` may claim only what stands here or in the log of the gate.

```hip
// in front of each case
#include <hip/hip_runtime.h>
__constant__ int shout;
__global__ void cheer(float* p, int n) {}
template <typename T, int Rows> __global__ void wall(T* p) {}
// 1 kernel: write through a pointer to const
__global__ void t(const float* shade) { shade[0] = 1.0f; }
// 2 kernel: write to a __constant__ value
__global__ void t(int* out) { shout = 4; }
// 3 kernel: a row with warpSize places
__global__ void t(int* out) { int row[warpSize]; row[0] = 1; out[0] = row[0]; }
// 4 kernel: a __shared__ row whose size is an argument
__global__ void t(float* out, int n) { __shared__ float board[n]; out[0] = board[0]; }
// 5 kernel: 32 ones as a mask argument
__global__ void t(float* out) { out[0] = __shfl_down_sync(0xffffffff, out[1], 1); }
// 6 host: warpSize
int t() { return warpSize; }
// 7 host: the arguments in brackets of their own
void t(float* p, int n) { hipLaunchKernelGGL(cheer, dim3(4), dim3(64), 0, 0, (p, n)); }
// 8 host: a template kernel without the wrapper
void t(float* p) { hipLaunchKernelGGL(wall<float, 4>, dim3(4), dim3(64), 0, 0, p); }
// 9 host: a status that nobody reads
void t(float* p) { hipFree(p); }
// 10 host: a deprecated name
hipError_t t(float** p) { return hipMallocHost((void**)p, 64); }
// 11 kernel: _global_ with one underscore
_global_ void t(float* p) {}
// 12 kernel: a mask in 32 bits
__global__ void t(int* out) { unsigned int m = __ballot(out[0] > 0); out[1] = m; }
// 13 kernel: __popc on a 64-bit mask
__global__ void t(int* out) { out[0] = __popc(__ballot(out[0] > 0)); }
// 14 kernel: a plain 1 shifted by 40
__global__ void t(unsigned long long* out) { int lane_no = 40; out[0] = 1 << lane_no; }
// 15 kernel: 80 KiB in one __shared__ row (device code)
__global__ void t(float* out) { __shared__ float board[20480]; board[threadIdx.x] = 1.0f; __syncthreads(); out[0] = board[1]; }
```

| Case | First message (gfx942, `-Wall -Wextra`) |
|---|---|
| 1 | error: read-only variable is not assignable |
| 2 | **nothing**; it compiles |
| 3 | error: array size is not a constant expression |
| 4 | error: variable length array declaration cannot have 'static' storage duration |
| 5 | error, from inside AMD's header: "The mask must be a 64-bit integer" |
| 6 | error: reference to __device__ function 'operator int' in __host__ function |
| 7 | error: too few arguments to function call, expected 2, have 1 |
| 8 | error: expected '>' |
| 9 | warning: ignoring return value of type 'hipError_t' declared with 'nodiscard' attribute |
| 10 | warning: 'hipMallocHost' is deprecated: use hipHostMalloc instead |
| 11 | error: unknown type name '_global_' |
| 12, 13, 14 | **nothing**; each compiles and is wrong |
| 15 | error: local memory (81920) exceeds limit (65536) in 't(float*)'; seen only when device code is built |

Cases 2, 12, 13 and 14 are the best material of the book: the compiler is content, and the picture in the stadium is wrong. The last three are the marks of a half-finished port.

## 8. Three writers at the same time

One writer per file, as in B60 and B61. Each also writes the entries of their sections in `src/content/glossary/hip/<chapter>.md` and the twins of their sections (H-22).

| Writer | Files | Words | Entries | May rely on |
|---|---|---|---|---|
| A | `00-welcome.md`, `01-beg.md`, `02-intro.md` | 4,140 | 48 (20 exist) | chapters 1 and 2 of the C++ book, and nothing else |
| B | `03-ama.md`, `04-int.md` | 3,880 | 45 | that, and every idea with a home in `beg` or `intro` (sections 3 and 4.1) |
| C | `05-exp.md`, `06-mas.md` | 3,970 | 33 | that, and every idea with a home in `ama` or `int` |

**What a writer reads:** `BOOK-CPP.md` sections 1, 2, 5, 7, 8; this file whole; one finished chapter of the C++ book for the tone; the HIP lesson of their tiers. Not the question bank and not the exam.

**What passes from hand to hand.** B and C start before A has finished, so these things are fixed now, and a change goes through the integrator:

- H-30. *From A.* The names `shade`, `d_shade`, `n`, `my_card`; blocks of 256 when nothing else is said; `HIP_CHECK` stands around every runtime call from `intro.errors` on, and a launch is followed by `HIP_CHECK(hipGetLastError());` from `intro.waiting` on. Launches are written `<<<blocks, threads>>>`; the macro only where extra bytes or a stream are the point, and in `intro.launching`. `warpSize`, never 64, in every kernel from `intro.lanes` on.
- H-31. *From B.* Masks are `unsigned long long`. Scenes draw a wave as eight lanes and say once "eight here, 64 on the GPU". The words are *lane*, *mask*, *active lanes*, *full mask*, *distance* (of a shuffle), *status* (of a call). `_sync` calls get `__activemask()` for "the lanes that are here" and `~0ull` for "all lanes of a full wave", and the text says which one and why.
- H-32. *From C.* Nobody else depends on C. C opens each section with one sentence that recalls the idea it stands on, with a link: a reader may have read chapter 3 last month.
- H-33. Three pairs of sections share a scene idea and must not repeat a joke or a drawing: `beg.waves` and `ama.waves`; `int.reduction` and `mas.scan`; `ama.votes` and `exp.leader`.
- H-34. The five hardest places, where a second reader looks first: `ama.votes` (who is asked), `ama.lds` (why the barrier), `int.trades` (xor without having seen bits combined: it is told as "swap with the partner 4, 2, 1 places away", and `^` is only mentioned in `exp.and-or`), `mas.aggregation`, `mas.fences`.

Order of work: A's chapter 1 first gets a beginner read; B and C may be running by then. Each hand-back has the five parts of B63, and the twins' output.

## 9. What the tools must learn

| # | Need | Where it bites today |
|---|---|---|
| T1 | limits per track: words of a finished book (HIP 10,800 to 13,200), at most 60 sections, no exact number | `BOOK_WORDS` is 14,000 to 20,000 for every track; `BOOK_SECTIONS` knows only `cpp` |
| T2 | sizes: `books/book-hip.json` (420, 125) KB, `books/glossary-hip.json` (125, 32) KB; the question index of E84 with seven books about (32, 10) KB | the glossary may have (30, 9) KB; the question index may have (8, 3) KB, and with the C++ and HIP plans alone it is 8,184 bytes of 8,192. I shortened titles to fit; **the next book does not fit** |
| T3 | `host-only` blocks, twins and the seven points of 7.2 in `book_gate.py --book hip`; `--dump-book hip` through `answer_leak.mjs` with the banks of HIP and CUDA | `--book` takes `cpp` only, and runs every program |
| T4 | a home in this book for ideas that live in another track's map: a `book` place with a track, such as `"ref": "hip:intro.memory"` on `cuda:byte`, that K2 reads and that B28 counts | 4.1 holds the data until then |
| T5 | `book_hip` beside `book_cpp` in the page's asset list and the service worker, and `hip` in `BOOKS_ON` when the text is there | only `book_cpp` exists |
| T6 | cells of the book graded by HipEngine in the page, with `prelude` and `ctx` as the questions have them (`mas.tiles` needs the namespace line) | tested for CppEngine only |
| T7 | `reserved names` of the leak test from the HIP and CUDA banks (H-9 is a list by hand) | C++ only |

Taken already, without any change to the tools: `book.json` with all 57 ids, `terms.json`, the 20 written entries moved to book sections, a book place for each of the 107 old HIP ideas, and 10 new rows. The page still says that the book is on its way.

## 10. Open questions, with the default I chose

1. *CPU-only programs with an output in a HIP book.* The frame said "no output unless recorded on a GPU". I read that as a rule about GPU code. Default: H-20. If the answer is no, the 13 vary cells become predicts with the same sums.
2. *`hip_intro_05` sits in `intro.errors`*, and its list of assumed ideas names the stream, whose home is three sections later in the same chapter. The answer does not need it. Default: leave it.
3. *The world.* I compared the drafts of the other five plans on 26 December 2026: the CUDA book plays in a postal sorting hall at night, and none of the five uses a stadium. Default: keep the ground.
4. *Barrier in chapter 3.* The lessons bring `__syncthreads()` later. LDS without it would teach a mistake, so the book has it in `ama.lds`. Default: keep.
5. *The scan `int.trades` before the bit signs.* The question on hipify needs the xor shuffle at Intermediate, the signs come at Experienced. Default: H-34.
