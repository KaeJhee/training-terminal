# v5.0.0 Foundations: the HIP book and glossary (editorial spec)

The C++ book is the finished model. Everything in `BOOK-CPP.md` holds here too: voice (section 2), shape of a section (B14), leak rules (7), block and widget rules (8), reviews, writing chunks (10). **This file holds only what differs.** Ids that start with `H-` are new here. `src/content/books/hip/book.json`, `src/content/glossary/hip/terms.json` and the HIP rows of `concepts.json` hold the same plan as data; where a table here and those files disagree, the files are right.

Owner's decision of 22 December 2026: one release, all seven books in it. B55 stays; B56 falls with that release.

## 1. Promise and scope

**Promise:** you have read two chapters of the C++ book. At the end of this one you can read a HIP kernel, say which thread does what, start it, check it, time it, and finish a port that a tool left half done.

- H-1. **What the reader brings:** chapters 1 and 2 of the C++ book and nothing else: variables, sums, `if`, `for`, functions. Everything later (rows, pointers, `&x`, `*p`, `struct`, the dot, templates, bits) is taught here from zero. A link to `cpp:ama.pointers` may stand beside an explanation, never in place of one.
- H-2. **Two readers, one text.** Most readers have never seen CUDA. Some come straight from the CUDA book. The text is complete for the first. For the second there is at most one aside a section, a paragraph of one or two sentences that starts "Coming from CUDA:" and names only the difference. No fact stands only in an aside, and no aside praises or blames either firm.
- H-3. **The GPU of this book** is `gfx942`, with waves of 64 (AMD's data centre GPUs MI300A, MI300X and MI325X). Every section that uses the number 64 for a wave says, or links to the section that says, that other AMD GPUs have waves of 32. Versions: ROCm 10.0 with HIP 7.15; C++17.
- H-4. **The reader needs no GPU.** The welcome page (150 words) says so, and says what the page does: it reads your code and does not run it. It also says where the numbers come from: AMD's compiler has accepted every line, and what a kernel leaves behind was worked out on an ordinary processor (H-21). No GPU of this project has run anything, so the text never says "a GPU printed" and gives no time and no speed-up.
- H-5. Left out on purpose: textures, several GPUs, HIPRTC, `__launch_bounds__`, dynamic parallelism (HIP has none), inline assembly, profilers, `hipify-clang` beyond its name, NVIDIA as a target of HIP.

**Size:** 12,000 words (10,800 to 13,200), in 54 sections, 6 recaps and a welcome page. A section has about 217 words, two thirds of a C++ one, so it teaches less at a time and not faster: about 80 words an idea, as in the C++ book. If the widgets of a section outgrow its prose (B3), the second predict goes first, then the second spot, then a side remark; never the cell, never the first scene, never the common mistake.

## 2. The world of this book

A football ground, on the day the fans hold up 25,600 coloured cards to make one big picture. Nobody can see the picture from inside it. Each fan knows one card. That is a kernel.

- H-6. The club is **Ditchwater Rovers**, famous for goalless draws. The old ground, the Shed, had benches of 32. The new ground, the Bowl, has benches of 64. The club moved, and half of its habits still count to 32. **That is the story of every port from CUDA to HIP**, and it runs through the book: a steward who stops at place 31 leaves half of the bench standing in the rain. It works for a reader who knows nothing of CUDA, and it is true.
- H-7. The people: **Mrs Okonkwo**, chief steward, counts everything twice and trusts no call that does not report back (`HIP_CHECK`). **Bernard**, the announcer, notes the time of everything (events). **Young Tim**, a steward with good intentions, makes the common mistake in most sections and is never made a fool of. **The robot** from head office renames things (hipify). The tea hut has one till, and it is the only thing in the ground that everybody wants at once (atomics).

| Idea | In the ground | Where it stops being true (say it once) |
|---|---|---|
| thread, kernel | a fan with one card; one instruction for all | a fan can change their mind |
| block, wave, lane | a stand; a bench of 64 that rises together; the place on the bench | a real Mexican wave runs along the bench. This one is the whole bench standing up at once |
| host, device | the office; the ground | |
| stream, event | the running order; Bernard notes the clock when an item comes up | |
| pinned memory | a crate nailed down, so that the van can load without asking | |
| LDS, barrier | the whiteboard of a stand; nobody reads it until everybody has written. Only LDS is a whiteboard | it is gone when the stand goes home; nobody promises that a new one is clean |
| lane mask, ballot, population count | 64 switches side by side; hands up; Mrs Okonkwo counts the hands | |
| switched-off lanes | fans told to sit this one out: they do nothing, and it takes just as long | |
| atomic | the turnstile: one at a time, nobody is lost, and it shows the number before you | the order is not promised |
| rank, scan | "how many before me?", passed along the bench | |
| leader, aggregation | the lowest place goes to the tea hut for the whole bench | |
| match | everybody with the same scarf | |
| tile | a group of friends of fixed size | |
| fence, flag | first the numbers go up on the scoreboard, then the whistle. The office can see the scoreboard; it cannot see a whiteboard | a fence waits for nobody |

- H-8. The words of the picture appear in the hook and in the scenes. From the "take apart" step on, the text uses the real words. No picture is stretched over more than one section without a new look at the real thing.
- H-8a. **One word, one thing.** A *row* is data that lies side by side. A wave is a *bench of 64*, as the warp of the CUDA book is a bench of 32. Round brackets are "round brackets, also called parentheses" once, in 1.5, and then "round brackets".
- H-9. **Names in code:** `shade`, `d_shade`, `cheer`, `roar`, `d_loud`, `h_loud`, `metres`, `scarves`, `drums`, `heads`, `my_card`, `next_card`, `lane_no`, `on_time`, `wake_up`, `fade_all`. Not in code, because the question bank or its exam uses them: `seat`, `horns`, `score`, `votes`, `active`, `rank`, `leader`, `total`, `partial`, `counts`, `limit`, `gate`, `spot`, `flags`, `hits`, `peers`, `bucket`. In prose, no cars, tyres, lamps, temperatures, doors, bolts, vents, trays or plates (the exam lives there), and none of the other six worlds (BOOK-CPP.md 9.3).
- H-10. The jokes are about football that is not very good, about weather, and about queues for tea. Never about a real club, a real person, a nation, or fans who fight.

## 3. Table of contents

Same columns as in `BOOK-CPP.md` section 3. A star marks an idea that lives in the C++ or CUDA map and that this book has to teach itself (H-1); section 4.1 lists them. "Vary, plain C++" is a cell whose numbers the reader changes; the program runs on a CPU (B76).

Totals: 54 sections and 6 recaps (60 of at most 60 ids), 117 ideas of its own and 31 borrowed ones, 11,720 words in sections + 580 in recaps + 150 on the welcome page = **12,450**. Planned widgets: 51 scenes, 13 predicts, 40 spots, 32 cells (13 of them vary), 9 anatomies, and a checkpoint in every section but the recaps. That is a ceiling, not a duty: widget text may not outgrow the prose (B3), and in a section of 200 words that means a scene of about 90 words, a spot or predict of 40 and a cell of 40. What goes first stands in section 1.

- H-24a. **Every checkpoint has a question in which the reader produces something**: a `predict`, a `fill` or a `spot`. Only `beg.why-gpu` and `beg.hip` have none. A `predict` prints its answer (B46), so where one thread's number is meant, plain C++ stands in for it: `int place = 5;`.
- H-24b. No `choose` is a plain yes or no; each option carries its reason.
- H-24c. **`because:` of a spot.** Nothing when the compiler refuses the line. `warning` when it only warns. `danger` when it compiles and nobody can say what happens, or when the stand-in cannot run it. `wrong result` only for whole programs that both run to their end, with their `output`.
- H-24d. A vote or a shuffle that only some lanes reach has no output, and no question about it is a `predict`: the stand-in refuses it. It is a `choose`, and the reviewer signs for the mask.
- H-24e. Lines of code have at most 34 characters (B80). The tables show some longer ones on one line; 7.3 has them as the book writes them.

### Chapter 1: Absolute Beginner (`beg`, 2,150 words)

From "why would I want a GPU?" to knowing which number each of 25,600 threads works on.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 1.1 | `beg.why-gpu`<br>Why anyone wants a GPU | Say what a GPU is good at, what it is bad at, and why. | cpu-gpu, thread | 190 | scene `two-crews` (4 steps): 25,600 cards to turn; three fast stewards run along the rows, then 25,600 fans turn one card each; a row of cards and two tiles; the text asks which job suits which crew (25,600 cards; one long letter) | none | choose: which job suits a GPU (the same small sum for a million numbers); choose: what one thread is (one worker of the GPU) |
| 1.2 | `beg.hip`<br>HIP, ROCm and the other firm | Say what HIP, ROCm and CUDA are, and which GPUs this book has in mind. | hip-name, gfx-target | 200 | scene `side-by-side` (3 steps, two `tile`s; `table` is a part of the SQL book only): three names in CUDA and in HIP; the last one, `hipErrorLaunchTimeOut`, does not follow the rule, and a block shows what the compiler says to the plain swap; the text says which chips a program for `gfx942` runs on | none | choose: what HIP is (AMD's own C++ for GPUs, not a copy of CUDA); choose: what `gfx942` names (the kind of GPU the compiler builds for) |
| 1.3 | `beg.rows`<br>Numbers in a row | Make a short row, read one number out of it, and say where the row ends. | data-row, built-in-array* | 230 | block: `int cards[4] = {10, 20, 30, 40};`, taken apart in the text: the type, the name, how many, the values; scene `the-row` (3 steps): a `row` of five cards (more do not fit a phone), place 0 lit, place 3 read, and the place after the last one; cell (vary, plain C++): that row of four cards, change which one is printed | none | predict: what `cards[0] + cards[2]` prints (40); choose: the place of the first number (0; not 1); choose: the last place in a row of 8 (7) |
| 1.4 | `beg.pointers`<br>Where the row starts | Read `float* shade` and `shade[2]` aloud, and say what `const` in front of it promises. | pointer, const-pointer* | 210 | anatomy: `const float* shade`; scene `follow-it` (3 steps): the pointer, the row, and `shade[2]` picked out; spot: an ordinary function `void dim(const float* shade)` that writes through its pointer (the compiler refuses) | none | choose: what `shade` itself holds (where the first number is; not the first number; not how many there are); predict: `shade[2]` when the row is 10 20 30 40 (30); spot: the line that writes through a `const` pointer |
| 1.5 | `beg.kernel`<br>One instruction for everyone | Write the first line of a kernel and say who runs its body, and how often. | kernel, global, same-code, task-words | 230 | anatomy: `__global__ void dim_all(float* shade)` with the body `shade[0] = 1.0f;`, name by name; spot: `_global_` with one underscore; cell: a kernel `wake_up` with an empty body. The text ends: "All of them wrote to place 0. How does each get its own?" | none | choose: how often the body runs for 512 threads (512 times, once per thread); fill: the word in front of `void` (`__global__`); choose: what "empty body" asks for (`{}`) |
| 1.6 | `beg.blocks`<br>Stands and the ground | Say how threads are grouped, and work out how many there are. | block, grid | 170 | scene `ground` (3 steps, `grid`): one block of 8, then three blocks (four do not fit a phone with their buttons), then the count; predict: threads in 5 blocks of 64 | none | predict: `4 * 256`, the threads in 4 blocks of 256 (1024); choose: what all blocks of a launch have in common (their size; not the moment they start) |
| 1.7 | `beg.launch`<br>Two sides, one launch | Read a launch line and say which side runs which code. | host-device, launch-read | 220 | anatomy: `fade_all<<<100, 256>>>(shade, n);`; scene `kick-off` (4 steps, two `lane`s): host and device; the launch goes over, the host carries on; cell: launch `fade_all` with 8 blocks of 128 | none | choose: which number of `<<<8, 128>>>` is the blocks (the first); choose: who runs the line after the launch, and when (the host, without waiting); fill: the first number, for 12 blocks of 64 |
| 1.8 | `beg.who-am-i`<br>Which stand, which place? | Read the four numbers that every thread is given, and say what the `.x` is for. | block-index, thread-index, block-size, grid-size, component | 200 | scene `name-tag` (4 steps, `grid`): one thread and its four numbers, one per step: block 2 of 3, place 1 of 4; spot: `blockIdx` without `.x` in a sum (the compiler refuses) | none | choose: what `blockDim.x` holds (threads in one block; not the number of blocks; not my place); choose: which of the four is different for two neighbours of one block (`threadIdx.x`); fill: the name of my own place (`threadIdx`) |
| 1.9 | `beg.own-place`<br>Which card is mine? | Work out the one place in the data that belongs to a thread. | global-index | 220 | scene `find-my-card` (4 steps, `grid`): skip the blocks before mine, add my place, land on card 11; block with `output`, the first of the book (7.3, `first-output`): 2 blocks of 4 write their own place; two sentences say where the output comes from (H-21); cell (vary, plain C++): block 2, thread 3, blocks of 4, change them; cell: `int my_card` with the sum; spot: `gridDim.x` where `blockDim.x` belongs (`because: danger`) | none | predict: the place of thread 5 in block 3, blocks of 8 (29); spot: the line that adds the block number without multiplying; choose: what a kernel with that line does (two blocks write to the same places, and other places stay empty) |
| 1.10 | `beg.waves`<br>Sixty-four move as one | Say what a wave is, and what moves together in it. | wave, compute-unit | 190 | scene `mexican-wave` (4 steps, `grid ... as=wavefront`): a block of 192 splits into three waves (not 256 into four: that is the answer of `hip_beg_09`); the lanes of a wave do a line together, and nobody promises which wave is ahead. The text says once: "Six benches of 32 would hold those 192 threads as well. On many other AMD GPUs, it is so."; predict: waves in a block of 320 (5) | none | choose: how many lanes a wave has on `gfx942` (64); choose: what the threads of one wave do at the same moment (the same line); predict: `128 / 64`, the waves in a block of 128 (2) |
| 1.11 | `beg.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `hip_beg_*` items and the exam | none |

### Chapter 2: Introductory (`intro`, 2,300 words)

Memory on the GPU, the call that starts work there, and the habit of asking whether it went well.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 2.1 | `intro.bytes`<br>How much room is a number? | Say how many bytes a row needs. | byte*, byte-count*, size-t* | 170 | cell (vary, plain C++): `1000 * sizeof(float)`; spot: `n` where `n * sizeof(float)` belongs (`because: danger`: the row is four times too short) | none | predict: bytes for 100 floats (400); fill: `sizeof`; choose: why the count is a `size_t` (it is a whole number that is large enough for any row; not because it saves memory) |
| 2.2 | `intro.memory`<br>Room on the other side | Ask the GPU for room, with a call that fills your pointer. | prefix-swap, device-memory*, device-alloc*, out-address* | 240 | scene `fill-my-pointer` (4 steps, `box`, `lane` and `row`): an empty pointer, its address handed over, the room made on the device, the pointer filled; cell: room for `n` ints; block: one call in full, and one sentence that the CUDA name differs only in its prefix | none | choose: why the call gets `&d_shade` (so that it can fill the pointer; not so that it can read the numbers); fill: the sign in front of the pointer (`&`); choose: what `hipMalloc` leaves in the new room (nobody promises anything: write before you read) |
| 2.3 | `intro.errors`<br>Every call reports back | Check the status of every runtime call, and know the one case where you throw it away. | device-free, nodiscard, macro, hip-check, cast-to-void, error-status* | 260 | anatomy: `HIP_CHECK(hipFree(d_shade));`; scene `steward-reports` (3 steps, `fork`): the call returns a code, the check reads it, the program stops with a line number; spot: a call whose status nobody reads (because: warning) | `hip_intro_01`, `hip_intro_05` | choose: what `hipMalloc` returns (a status, not the pointer); choose: what `(void)` in front of a call says (I know, and I do not want it); spot: the call whose status nobody reads. The text has the line: "A stream is a queue of work; section 2.7 is about it." Then the hint of `hip_intro_05` can be read |
| 2.4 | `intro.copying`<br>Cards over, cards back | Send a row to the GPU and fetch it back, with the target first. | device-copy* | 180 | block with `output`: a row goes over, a kernel halves it, it comes back; scene `there-and-back` (4 steps, two `row`s, `follows` that block): host to device, the kernel, device to host; spot: the two pointers the wrong way round (`because: danger`: undefined, so nothing says what the row holds then); cell: fetch `d_loud` into `h_loud` | none | choose: which pointer comes first in `hipMemcpy` (where the bytes go); fill: `hipMemcpyDeviceToHost`; spot: the copy back with source and target swapped |
| 2.5 | `intro.helpers`<br>A sum for both sides | Write a helper that host and GPU can both call. | device-function*, host-device-function* | 170 | block: `__device__ float half_of(float shade)`, called by a kernel; anatomy: `__host__ __device__ int later(int a, int b)`; spot: the office calls a helper that is only `__device__` (the compiler refuses) | none | choose: who may call a `__device__` helper (GPU code only); fill: the two words of a helper for both sides; choose: what two words in front of one function give you (one text, built once for each side; not two functions that may differ) |
| 2.6 | `intro.last-stand`<br>The last stand is half empty | Count the blocks for `n` numbers, and send the threads without a number home. | ceiling-division*, bounds-check* | 220 | cell (vary, plain C++): full stands of 256 and some late fans, `(n + 255) / 256` (the output of a cell knows no division, so the slots are the stands and the rest); scene `last-stand` (3 steps, `grid`): 22 numbers in blocks of 8, three blocks, the last one partly without a card, and the `if` that sends those threads home; spot: the kernel without that `if` (`because: danger`) | `hip_intro_09` | predict: blocks of 256 for 600 numbers (3); choose: what a thread without a number does (nothing, the `if` skips it; it does not wait for work); spot: the `if` that lets one thread too many in (`<=`) |
| 2.7 | `intro.launching`<br>The long way to launch | Fill the five places before the arguments of `hipLaunchKernelGGL`. | launch-macro, default-stream, stream, dim3*, dynamic-shared* | 250 | anatomy: a complete `hipLaunchKernelGGL` line, place by place; scene `form` (3 steps, `tile`s): the same launch in both spellings; the text says of the extra bytes only "0 extra bytes for each block; chapter 3 puts them to use"; cell: launch `cheer`, 4 blocks of 64, nothing extra; spot: the arguments of the kernel in round brackets of their own (the compiler refuses) | `hip_intro_02` | choose: what the first `0` means (0 extra bytes for each block; chapter 3 puts them to use); choose: what the second `0` means (the default stream); predict: threads in `dim3(16, 16)` (256) |
| 2.8 | `intro.waiting`<br>Did it go well? | Check a launch in the right order: launch, ask, wait. | last-error, launch-check-order, async-launch*, device-sync* | 200 | scene `ask-then-wait` (4 steps, two `lane`s): the launch returns at once, the check asks, the wait ends when the kernel does; spot: a status taken before the launch, and the line that should ask again (`because: danger`) | `hip_intro_06` | choose: why a kernel launch needs `hipGetLastError` (a launch returns nothing); choose: what an error check without the wait can miss (a kernel that fails later); fill: `hipDeviceSynchronize`. The two checks of `hip_intro_06` never stand below each other in the text: that is its answer |
| 2.9 | `intro.pinned`<br>A crate nailed down | Say why copies from pinned memory are faster, and give such memory back the right way. | pinned-memory, mapped-memory, pinned-alloc, pinned-free | 230 | scene `nailed-down` (4 steps, three `row`s): an ordinary host row, the driver's own row, the GPU row: two copies; then a pinned host row and the GPU row: one copy; spot: `hipFree` on pinned memory (`because: danger`). The text says that on AMD the ordinary kind has an address for the GPU as well (slip 49). It also says: "The manual says that `hipFree` does not take this pointer. Do not count on an error message."; cell: pinned room for `n` floats with `hipHostMallocDefault` | `hip_intro_03`, `hip_intro_10` | fill: the call that gives pinned memory back (`hipHostFree`); choose: why not pin everything (the rest of the computer has less memory left); choose: what a copy from ordinary memory does first (the driver copies it into a row of its own) |
| 2.10 | `intro.lanes`<br>Your place in the wave | Find a thread's lane with `warpSize` in a kernel, and find the wave size from the host. | lane, warp-size, run-time-value, flat-thread-index, device-attribute | 290 | scene `benches-of-64` (4 steps, `grid ... as=wavefront`): `tile`s and a `row`: threads 0 to 127, thread 68 is lane 4 of the second wave, then the same with benches of 32; predict: the lane of thread 50 (50; with 32 lanes it was 18); cell: `int lane_no` with `warpSize`; spot: `int row[warpSize];` in a kernel (the compiler refuses); block: ask device 0 for another attribute (the call for the wave size is the answer of `hip_intro_08`) | `hip_intro_04`, `hip_intro_07`, `hip_intro_08` | predict: the lane of thread 200 with waves of 64 (8); choose: when `warpSize` is known (when the program runs); choose: what the host uses instead of `warpSize` (`hipDeviceGetAttribute`) |
| 2.11 | `intro.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `hip_intro_*` questions | none |

### Chapter 3: Amateur (`ama`, 1,950 words)

Sixty-four threads as sixty-four bits; several queues; memory for one block; counting without losing anybody.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 3.1 | `ama.bits`<br>Sixty-four switches | Read a lane mask: bit n belongs to lane n, and a HIP mask always has 64 bits. | bit, lane-mask, mask-width | 230 | scene `switches` (4 steps, `grid`): eight switches off, lane 0 on (1), lane 2 on (5), then the far end: bit 63; block with `output`: the mask of lanes 0 and 2 as `1ull + 4ull`; cell (vary, plain C++): three switches of 0 or 1 and their sum; spot: a mask kept in an `unsigned int` (`because: warning`). The text says: "`-Wshorten-64-to-32` finds this one. It is not on by default." | none | predict: `1ull + 2ull`, the mask with only lanes 0 and 1 on (3); choose: bits in a HIP lane mask on a GPU with waves of 32 (64, the upper half unused); choose: the lane of the bit worth 8 (3) |
| 3.2 | `ama.votes`<br>Hands up | Let a wave vote and count the hands, and say which lanes take part. | active-lanes, wave-divergence, ballot, population-count | 280 | in this order: everybody votes (scene `hands`, 4 steps, `grid` of eight lanes: the question, the hands, the mask, the count); block: a ballot and its count; then a `###` part of its own, "When only some may answer": an `if` that keeps odd lanes out (scene `sit-out`, 3 steps); spot: `__popc` on a 64-bit mask (`because: warning`, the same switch as in 3.1) | `hip_ama_02`, `hip_ama_03` | choose: who is asked by `__ballot` (the active lanes of one wave); choose: the mask that lanes 1 and 3 get from a ballot inside an `if` that only they enter (10; not 255; not 2); choose: what the wave does with that `if` (it walks through the lines, the others wait); fill: the count that fits a HIP mask (`__popcll`) |
| 3.3 | `ama.streams`<br>The running order | Queue work on a stream and wait for that stream only. | async-call, stream-sync, device-memset* | 220 | scene `running-order` (4 steps, three `lane`s): the host drops clear, copy and launch into a queue and walks on; the queue works in order; cell: copy `d_loud` to `h_loud` on the stream `drums`; spot: the host reads the result before it waits (`because: danger`). The text says that `h_loud` is pinned: with ordinary memory this copy is done before the call returns | `hip_ama_07` | choose: what a call that ends in `Async` has done when it returns (joined the queue); choose: what `hipMemset` with the value 1 stores in an int (not 1: it fills bytes); fill: the wait for one stream (`hipStreamSynchronize`) |
| 3.4 | `ama.managed`<br>One pointer for both sides | Use managed memory, and move it before it is needed. | page-prefetch, page-migration, unified-memory* | 180 | scene `moving-pages` (3 steps, two `row`s); spot: the host writes into the row while the kernel may still be running (`because: danger`); in the scene the host fills the row, the prefetch sends it over, the kernel finds it there; the text says what happens on a GPU without the page switch | `hip_ama_04` | choose: what `hipMemPrefetchAsync` is for (moving the data ahead of time); choose: who may use a managed pointer (both sides, one after the other); fill: the call that gets such memory (`hipMallocManaged`) |
| 3.5 | `ama.symbols`<br>A notice on every wall | Fill a `__constant__` value from the host by its name. | symbol-name, symbol-macro, constant-memory*, symbol-copy*, address* | 200 | scene `notice-board` (4 steps): `h_shout` is 2 and `shout` is 2; the host changes `h_shout` to 5; `shout` still holds 2; the call finds it by its name, and it holds 5; spot: a kernel that writes to a `__constant__` value (`because: danger`; the compiler says nothing, 7.4); cell: send a whole row, `h_shouts`, to `shouts` (one number would be a near copy of `hip_ama_08`) | `hip_ama_08` | choose: what `HIP_SYMBOL(shout)` turns into (`shout`); choose: when the threads see a new `h_shout` (after the copy; not at once); fill: the word in front of the GPU variable (`__constant__`) |
| 3.6 | `ama.lds`<br>The whiteboard of the block | Share a few numbers inside a block, wait before reading them, and ask for the bytes at launch. | lds, lds-sum, shared-memory*, barrier* | 280 | scene `whiteboard` (5 steps, `row`): each thread writes its number, a slow one is late, the barrier, then all read; block with `output`: each block adds its first and its last number; spot: the same kernel without `__syncthreads()` (`because: danger`: the result depends on who is first); cell: `__shared__` room for 16 ints | `hip_ama_05` | choose: who sees a `__shared__` row (the threads of one block); fill: the barrier in its place; predict: `2 * 64 * sizeof(float)`, the LDS bytes for two rows of 64 floats (512) |
| 3.7 | `ama.waves`<br>Benches in the stand | Number the waves of a block, count them, and let one lane of each write the result. | wave-number, wave-count, one-per-wave | 270 | scene `bench-numbers` (4 steps, `grid ... as=wavefront`): three waves, thread 19 finds its wave and its lane, then the first lane of each steps forward; cell (vary, plain C++): wave and lane, back to the number of the thread; spot: every lane writes to the slot (`because: danger`: nobody says whose number stays) | `hip_ama_01`, `hip_ama_06`, `hip_ama_10` | predict: the wave of thread 130 with waves of 64 (2); predict: waves in a block of 200, waves of 64 (4); choose: which lane has `threadIdx.x % warpSize` equal to 0 (the first of its wave) |
| 3.8 | `ama.atomics`<br>The turnstile | Count from many threads at once without losing anybody. | atomic, block-atomic, dereference* | 200 | scene `lost-fan` (4 steps, two `lane`s and a `box`): two threads read 7, both write 8, one fan is lost; then the same with an atomic; block with `output`: 2 blocks of 8 count themselves (16); cell: add `heads` to `d_count[0]` | `hip_ama_09` | choose: what an atomic gives back (the old value); choose: what HIP offers in place of `atomicAdd_block` (the plain `atomicAdd`); predict: what `*d_count` prints after 3 threads added 2 each to 10 (16) |
| 3.9 | `ama.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `hip_ama_*` questions | none |

### Chapter 4: Intermediate (`int`, 1,930 words)

Threads of a wave talk to each other, and the reader finds what an automatic port leaves behind.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 4.1 | `int.lds-budget`<br>How big is the whiteboard? | Work out what fits into 64 KiB of LDS, and size a row for the narrowest wave. | lds-budget, constant-size, narrowest-wave | 240 | scene `sixty-four-k` (3 steps, `meter`): a row of 4,096 floats takes a quarter, two take half, five do not fit; cell (vary, plain C++): bytes to doubles; spot: a `__shared__` row whose size is a kernel argument (the compiler refuses) | `hip_int_01`, `hip_int_02` | predict: `64 * 1024 / sizeof(double)`, the doubles in 64 KiB (8192); choose: slots for a block of 128 that must suit waves of 64 and of 32 (4); choose: why `[blockDim.x / warpSize]` fails (the compiler does not know the number) |
| 4.2 | `int.shuffles`<br>Your neighbour's card | Read a value from another lane, and say what a lane near the end gets. | lane-shuffle, shuffle-down, shuffle-width, lane-broadcast | 250 | scene `pass-it-down` (4 steps, two `row`s of four, since eight cells do not fit a phone): each lane reads from two lanes up; the last two keep their own; then lane 3 tells everybody; spot: a `__shfl` whose answer nobody stores (`because: danger`); cell: read the value of the next lane into `next_card` | `hip_int_09` | predict: lanes 0 to 7 hold 10 to 17 and read at distance 3 with width 8 (nobody in the group is there for lane 6, so its own value, 16; without the width it would read the absent lane 9); choose: what `__shfl(v, 0)` gives each lane (the value of lane 0); choose: whose values a shuffle can reach (those of its own wave; not the next wave; not the whole block) |
| 4.3 | `int.reduction`<br>Sixty-four numbers, six steps | Add up a wave by halving the distance, and keep a value and its place together. | shuffle-reduction, arg-best | 280 | scene `halving` (4 steps, two `lane`s for eight lanes, so that it fits a phone): distances 4, 2, 1; the right sum ends in lane 0; in the checkpoint, spot: a loop that starts at 16 on waves of 64 (`because: danger`: a full wave cannot run on the stand-in, H-22); spot: the value is swapped and its place is not (`because: danger`) | `hip_int_03` | predict: `64 / 2`, the first distance with waves of 64 (32); choose: which lane has the whole sum at the end (lane 0); spot: the loop that starts too low |
| 4.4 | `int.votes`<br>Asking the bench and the stand | Ask one wave whether anybody says yes, and count the yeses of a whole block. | counting-barrier, any-vote, mask-argument | 230 | scene `two-questions` (4 steps, `grid ... as=wavefront`): `__any_sync` answers per wave, `__syncthreads_count` for the block; cell: `int all_dry` with `__all_sync` and `__activemask()`; block with `output`: 2 blocks of 8 in which only card 14 says yes: the first wave gets 0, the second something else, so the program prints `!= 0` | `hip_int_04`, `hip_int_05` | choose: who answers `__syncthreads_count` (every thread of the block); choose: what `__any_sync` gives (0 or not 0, not a count); fill: the call that asks whether all say yes (`__all_sync`) |
| 4.5 | `int.trades`<br>Swap with a partner | Pair lanes with xor, and give every lane the full answer. | shuffle-xor | 190 | scene `partners` (4 steps, `row` of four): groups of 4 and 2 trade halves; everybody ends with the sum; predict: groups of 16, distance 8, who trades with lane 3? (an `if` on the half, 11; the CUDA book asks for lane 5 in a group of 8); block: the loop with `__shfl_xor_sync`; the sign `^` is not shown | none | choose: the difference to `__shfl_down` (every lane has the answer, not only lane 0); fill: the call that trades (`__shfl_xor_sync`) |
| 4.6 | `int.hipify`<br>What the robot leaves behind | Read code that went through hipify, and find the masks and the 32s it kept. | hipify-tool, hex-ones, full-mask, hipify-limits | 250 | scene `robot` (4 steps, three `tile`s): a call, a mask and a `% 32` go in; the name changes; the compiler refuses the mask; the 32 stays; spot: `% 32` for the lane (`because: wrong result`, a whole program that prints the lane of place 40); block: `0xffffffff` as a mask argument (the compiler refuses); cell: a `__shfl_down_sync` line gets its full mask | `hip_int_06` | choose: what `hipify-perl` does (it swaps names by pattern); choose: how many ones are in `0xffffffff` (32); fill: the full mask (`~0ull`) |
| 4.7 | `int.renamed`<br>Old names and new names | Choose the name that new code should use, and react to one special status. | renamed-error, deprecated-name | 170 | scene `phone-book` (4 steps, two `tile`s): four CUDA names; one plain swap; for two of them AMD has a better name, and the plain swap is the old one; for giving pinned memory back both names are current; the text lets the reader guess before the scene: which name should new code use for `cudaMallocHost`?; spot: `hipMallocHost` in new code (`because: warning`) | `hip_int_10` | choose: the name for "out of memory" that new code uses (`hipErrorOutOfMemory`; `hipErrorMemoryAllocation` still compiles and is the old name); choose: what "deprecated" means (it still compiles, new code should not use it); fill: what new code says for `cudaMallocHost` (`hipHostMalloc`; `hipMallocHost` still compiles and is the old name) |
| 4.8 | `int.properties`<br>A GPU in one form | Fill a struct with the facts about one GPU, pick one field, and print it. | device-properties, arch-name, printf, struct*, data-member*, dot-operator* | 230 | scene `one-form` (3 steps, `object`): an empty form, the call fills it, the dot picks one field; anatomy: `std::printf("%d\n", sheet.warpSize);`; cell: print the field `name` | `hip_int_07`, `hip_int_08` | fill: the placeholder for a text (`%s`); choose: what the dot in `sheet.warpSize` does (picks one field); choose: which field starts with `gfx942` (`gcnArchName`; more signs may follow, so nobody compares it with `==`) |
| 4.9 | `int.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `hip_int_*` questions | none |

### Chapter 5: Experienced (`exp`, 1,860 words)

Timing, bits, ranks and leaders: the small moves that the last chapter puts together.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 5.1 | `exp.null-stream`<br>Stream 0 has right of way | Say what waits for stream 0, and create a stream that does not. | null-stream, non-blocking-stream | 190 | scene `right-of-way` (4 steps, three `lane`s): two streams run side by side, work in stream 0 makes both wait, a non-blocking one goes on; the text asks which of three streams wait | `hip_exp_06` | choose: who waits for stream 0 (ordinary streams of the same GPU); choose: what `hipStreamNonBlocking` changes (this stream and stream 0 no longer wait for each other); fill: that flag, in the call that makes the stream |
| 5.2 | `exp.events`<br>A clock on the GPU | Time a kernel with two events, and say why the clock of the host is wrong. | event, event-timing | 230 | scene `two-markers` (5 steps, two `lane`s): the host queues marker, kernel, marker; each time is noted when the GPU gets there; spot: `hipEventElapsedTime` before the wait (`because: danger`: the call answers `hipErrorNotReady`, and `took` keeps what it had) | `hip_exp_01` | choose: when an event gets its time (when the stream reaches it); choose: the unit of `hipEventElapsedTime` (milliseconds); choose: why both events go on the stream of the kernel (so that nothing else is timed); spot: the time asked before the wait |
| 5.3 | `exp.peek`<br>Look, do not touch | Read the last error and leave it for others. | peek-error | 140 | scene `the-note` (3 steps): a note on the tea hut, one call reads it and takes it down, the other only reads; the text asks for the second answer after peek then get, and after get then get | `hip_exp_02` | choose: what is left after `hipPeekAtLastError` (the error is still there); fill: the call for a library that others use (the one that peeks) |
| 5.4 | `exp.shifts`<br>Moving a one left | Build the bit of any lane, also of lane 63. | lane-bit, shift-width | 210 | scene `slide` (4 steps, `row`): a 1 moves from place 0 to place 3; then place 40, which a 32-bit row does not have; cell (vary, plain C++): `start << 3`, change the start (a `vary` output knows no powers); spot: `1 << lane_no` with `lane_no` 40 (`because: danger`: the result is not defined) | `hip_exp_03` | predict: `1ull << 3` (8); choose: why `1ull` and not `1` (a plain 1 has 32 bits); choose: the largest lane number on `gfx942` (63) |
| 5.5 | `exp.and-or`<br>Both, or at least one | Combine two masks with `&` and `\|`, and spread flags over a wave. | bitwise-and, bitwise-or | 260 | scene `two-stencils` (4 steps, three `row`s): bits of 12 and 10, what both have (8), what either has (14); block with `output`: `12 & 10` and `12 \| 10`; block with `output`: one trade with `\|=` over eight lanes; spot: `&&` where `&` was meant (`because: wrong result`, plain C++); cell: `loud_scarves` from the masks `scarves` and `drums` | `hip_exp_09` | predict: `6 & 3` (2); predict: `6 \| 3` (7); choose: which sign keeps only the lanes in both masks (`&`) |
| 5.6 | `exp.ranks`<br>How many before me? | Give each chosen lane a number of its own, with no gaps. | lower-lanes, lane-rank | 210 | scene `closing-gaps` (4 steps, `row`): lanes 1, 3, 4 and 6 are chosen; cut the mask below me; count; ranks 0 1 2 3; block with `output`: four drummers take the stools 0 to 3; spot: the lane number used as the rank (`because: danger`: gaps in the result) | `hip_exp_04` | choose: the rank of the lowest chosen lane (0); choose: what `__lanemask_lt()` holds for lane 0 (0, nobody stands below); predict: lanes 2, 5 and 9 chosen, the rank of 9: `__popcll` of the two bits below (2) |
| 5.7 | `exp.leader`<br>The lowest lane speaks | Find the lowest lane in a mask, and take care of the count that starts at 1. | leader-lane, find-first-set | 200 | scene `spokesman` (3 steps, `row`): mask with lanes 2 and 5, the call says 3, the lane is 2; the text: 0 for a mask with no bit set; spot: the result used as a lane number without the minus 1 (`because: danger`: it names the lane after, or none) | `hip_exp_05`, `hip_exp_08` | predict: `__ffsll(8ull)` on the host, plain C++ with the same rule (4); choose: the lane that belongs to it (3); choose: why the leader is not always lane 0 (lane 0 may be switched off) |
| 5.8 | `exp.host-waves`<br>Counting benches from the office | Count the waves of a launch on the host: waves per block, rounded up, times blocks. | host-wave-size | 140 | cell (vary, plain C++): blocks, threads per block and wave size as numbers; 3 blocks of 100 with waves of 64 make 6 waves, not 5, because a wave never crosses into the next block; spot: `warpSize` read on the host (the compiler refuses). The text says that `threads` in the question means one block | `hip_exp_10` | predict: waves for one block of 200 threads, waves of 64 (4); predict: 4 blocks of 100 threads (8); choose: where the host finds the wave size (in the properties of the GPU) |
| 5.9 | `exp.pitch`<br>Rows with a little air | Reserve an image whose rows are longer than they look, and step from row to row. | pitched-memory | 190 | scene `air-in-rows` (4 steps, `grid` and `meter`): 100 floats need 400 bytes, the row gets 512, the next row starts at 512; predict: bytes to skip for row 3 (1536); spot: the width in floats where bytes are asked (`because: danger`) | `hip_exp_07` | choose: the unit of the pitch (bytes; not floats); choose: why the pitch can be larger than the row (each row starts at a place the GPU likes; the rest stays empty); predict: `2 * 512`, the bytes to skip for row 2 (1024) |
| 5.10 | `exp.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `hip_exp_*` questions | none |

### Chapter 6: Master (`mas`, 2,110 words)

Whole-wave tricks, groups with a name, a port finished by hand, and a flag that cannot lie.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 6.1 | `mas.aggregation`<br>One trip to the tea hut | Replace 64 atomics by one, and still give every lane its own place. | wave-aggregation | 250 | scene `one-trip` (5 steps, `row`, `box`, `lane`): five lanes want tea; the leader asks for five in one go; the start comes back; it is passed along; start plus rank; the text works out the places of the five when the count stood at 40 (40 to 44); spot: the start not passed on (`because: danger`) | `hip_mas_01` | choose: atomics for one wave with 40 active lanes (1); choose: the cup of the lane with three thirsty lanes below it when the old number is 100 (103); fill: the call that tells the start to the whole wave (`__shfl`) |
| 6.2 | `mas.scan`<br>Running totals along the bench | Give every lane the total of all lanes up to its own. | wave-scan, shuffle-up | 230 | scene `growing-reach` (4 steps, `row` of eight ones): distances 1, 2, 4; reach 2, 4, 8; block with `output`: the scan over 8 ones; spot: the loop without the `if` for the lowest lanes (`because: wrong result`, that program: they add their own value again) | `hip_mas_08` | predict: the scan of 3 1 4, in plain C++ with a running sum (3 4 8); choose: what lane 0 gets from `__shfl_up(v, 1)` (its own value); choose: why the `if` is there (lanes below the distance have nobody to read from) |
| 6.3 | `mas.calls`<br>Same scarf, same group | Use the calls that work for a whole wave: one adds, one finds the lanes that hold what I hold. | reduce-call, match-lanes | 210 | scene `scarves` (4 steps, `row` of eight): red, blue, red, green; each lane gets the mask of its own colour, and a lane with a colour of its own gets one bit; cell: `long_way`, the largest of the whole numbers `metres` in the wave, with `__reduce_max_sync` | `hip_mas_06`, `hip_mas_07` | choose: which lanes get the result of `__reduce_add_sync` (all in the mask); choose: how many different masks when three colours are worn (3); choose: what `__reduce_add_sync` adds over (one wave; not the block; not the launch); fill: the call that finds the lanes with my value (`__match_any_sync`) |
| 6.4 | `mas.templates`<br>A kernel with blanks | Launch a template kernel whose name has a comma. | template-kernel, template* | 180 | scene `comma-trouble` (3 steps, `expr`): the preprocessor cuts at the comma, two halves, the wrapper keeps them together; anatomy: `template <typename T, int Rows>`; spot: the launch without the wrapper (the compiler refuses) | `hip_mas_02` | choose: who cuts at the comma (the preprocessor, before C++ reads the line); choose: what the wrapper changes about the kernel (nothing); fill: the wrapper (`HIP_KERNEL_NAME`) |
| 6.5 | `mas.tiles`<br>Groups with a name | Cut a block into tiles, and say when a tile is a wave. | cooperative-group, thread-tile, tile-size, element-type* | 200 | scene `cutting` (3 steps, `grid ... as=tile`): a block of 16, tiles of 8, then tiles of 4 (more do not fit a phone); anatomy: the line that makes a tile of 32 | `hip_mas_03` | choose: which of 16, 48 and 64 is no tile size (48); choose: where a tile of 64 is a whole wave (on GPUs with waves of 64); predict: `128 / 16`, the tiles of 16 in a block of 128 (8) |
| 6.6 | `mas.tile-votes`<br>Votes with a rank | Let a tile vote, and count the hands below your own. | thread-rank, tile-ballot, lower-bits | 230 | scene `below-me` (4 steps, `row`): the vote, the bits below rank 5, both, the count; block with `output`: `(1ull << 5) - 1`; predict: `(1ull << 6) - 1` (63); spot: `(1 << r) - 1` with a rank of 40 (`because: danger`: the result is not defined) | `hip_mas_04` | predict: `(1ull << 4) - 1` (15); choose: which lanes that keeps (0 to 3); choose: what bit k of a tile's vote stands for (the thread with rank k) |
| 6.7 | `mas.lds-launch`<br>Two squares on one whiteboard | Work out the LDS of a launch before the GPU says no. | lds-launch-limit | 160 | cell (vary, plain C++): two squares of 32 by 32 floats in bytes, change the side; scene `overfull` (3 steps, `meter`): sides 32, 64, 96: 8, 32 and 72 of 64 KiB | `hip_mas_09` | predict: bytes for one square of 32 x 32 floats (4096); choose: what a launch with too much LDS does (it does not run, and an error waits for you) |
| 6.8 | `mas.hand-port`<br>Finish the port by hand | Go through a ported kernel with a list of five questions, and repair it for every wave size. | hand-port, vote-before-branch | 250 | scene `inspection` (5 steps, `expr`): one ported kernel, five findings, one per step; spot: the vote inside the `if` (`because: danger`: only the lanes in there are asked); block: the same kernel put right; cell: `on_time` with the right count for a mask | `hip_mas_05` | choose: which finding the compiler does not report (a 32 that means the wave); spot: the vote inside the `if`; choose: the type for the result of a ballot (`unsigned long long`) |
| 6.9 | `mas.fences`<br>First the scoreboard, then the whistle | Tell the host that the data is ready, without telling it too early. | memory-fence, system-scope, publish-flag | 270 | scene `scoreboard-then-whistle` (6 steps, three `lane`s): writers put numbers on the scoreboard, each fences, the block meets, one lane raises the flag, the host looks; spot: the flag raised before the barrier (`because: danger`); the text asks which of four orders is safe. The counter and the results stand in memory made with `hipHostMallocMapped`, and the text says so: other memory is sure to be seen only after a wait | `hip_mas_10` | choose: what a fence does (it orders my own writes; it does not wait for others); choose: what waits (`__syncthreads()`); choose: who may look when a name ends in `_system` (the host too); spot: the flag that goes up before the results stand (other code than in the text) |
| 6.10 | `mas.recap`<br>Recap, and goodbye | See the whole trip on one screen, and know what to do next. | none new | 130 | none | the ten `hip_mas_*` questions | none |

## 4. Every question has a home

Worked out by script from `concepts.json` (what each question assumes) and the plan: 50 core questions, 10 beginner items and 36 exam questions; 0 ideas without a home, 0 homes later than the tier of the question, each core question in exactly one `for`. As in the C++ book, the script compares lists that people made; it cannot find an idea that nobody listed. Ideas after "C++ book" come from its first two chapters. A star marks an idea of 4.1. One idea has its home later than the section that opens the question: `stream` for `hip_intro_05`. The answer does not need it, and one line in `intro.errors` says what a stream is.

| Question | Opens | Concepts and their homes |
|---|---|---|
| `hip_intro_01` | `intro.errors` | pointer (`beg.pointers`); byte*, byte-count* (`intro.bytes`); prefix-swap, device-alloc*, out-address* (`intro.memory`); hip-check (`intro.errors`); C++ book: task-given |
| `hip_intro_02` | `intro.launching` | thread (`beg.why-gpu`); kernel (`beg.kernel`); block (`beg.blocks`); macro (`intro.errors`); launch-macro, dim3*, dynamic-shared*, default-stream, stream (`intro.launching`) |
| `hip_intro_03` | `intro.pinned` | pointer (`beg.pointers`); byte* (`intro.bytes`); prefix-swap, out-address* (`intro.memory`); hip-check (`intro.errors`); pinned-memory, mapped-memory, pinned-alloc (`intro.pinned`); C++ book: task-given |
| `hip_intro_04` | `intro.lanes` | thread-index, block-size, component (`beg.who-am-i`); wave (`beg.waves`); lane, warp-size, flat-thread-index (`intro.lanes`); C++ book: remainder, declaration, parentheses |
| `hip_intro_05` | `intro.errors` | prefix-swap (`intro.memory`); device-free, error-status*, nodiscard, cast-to-void (`intro.errors`); stream (`intro.launching`) |
| `hip_intro_06` | `intro.waiting` | launch-read (`beg.launch`); prefix-swap (`intro.memory`); hip-check (`intro.errors`); stream (`intro.launching`); async-launch*, last-error, launch-check-order, device-sync* (`intro.waiting`) |
| `hip_intro_07` | `intro.lanes` | kernel (`beg.kernel`); wave (`beg.waves`); warp-size, run-time-value (`intro.lanes`); C++ book: integer-division, declaration |
| `hip_intro_08` | `intro.lanes` | host-device (`beg.launch`); wave (`beg.waves`); out-address* (`intro.memory`); hip-check (`intro.errors`); warp-size, device-attribute (`intro.lanes`); C++ book: task-given |
| `hip_intro_09` | `intro.last-stand` | kernel (`beg.kernel`); host-device (`beg.launch`); device-function*, host-device-function* (`intro.helpers`); ceiling-division* (`intro.last-stand`); C++ book: function, parameter, return-value, parentheses |
| `hip_intro_10` | `intro.pinned` | host-device (`beg.launch`); hip-check (`intro.errors`); pinned-memory, pinned-alloc, pinned-free (`intro.pinned`) |
| `hip_ama_01` | `ama.waves` | thread (`beg.why-gpu`); data-row (`beg.rows`); pointer (`beg.pointers`); kernel (`beg.kernel`); global-index (`beg.own-place`); wave (`beg.waves`); warp-size (`intro.lanes`); wave-number (`ama.waves`); C++ book: assignment, parameter |
| `hip_ama_02` | `ama.votes` | kernel (`beg.kernel`); wave (`beg.waves`); lane (`intro.lanes`); lane-mask, mask-width (`ama.bits`); active-lanes (`ama.votes`); C++ book: declaration |
| `hip_ama_03` | `ama.votes` | wave (`beg.waves`); lane (`intro.lanes`); lane-mask (`ama.bits`); ballot, population-count (`ama.votes`); C++ book: task-given, comparison, declaration, literal-suffix |
| `hip_ama_04` | `ama.managed` | host-device (`beg.launch`); byte*, byte-count* (`intro.bytes`); out-address* (`intro.memory`); hip-check (`intro.errors`); stream (`intro.launching`); async-call (`ama.streams`); unified-memory*, page-prefetch (`ama.managed`); C++ book: task-given |
| `hip_ama_05` | `ama.lds` | thread (`beg.why-gpu`); block (`beg.blocks`); byte*, byte-count* (`intro.bytes`); launch-macro, dim3*, dynamic-shared*, stream (`intro.launching`); lds, lds-sum (`ama.lds`) |
| `hip_ama_06` | `ama.waves` | kernel (`beg.kernel`); block-size, component (`beg.who-am-i`); wave (`beg.waves`); ceiling-division* (`intro.last-stand`); warp-size (`intro.lanes`); wave-count (`ama.waves`); C++ book: parentheses, declaration |
| `hip_ama_07` | `ama.streams` | host-device (`beg.launch`); byte*, byte-count* (`intro.bytes`); hip-check (`intro.errors`); stream (`intro.launching`); device-memset*, async-call (`ama.streams`) |
| `hip_ama_08` | `ama.symbols` | byte-count* (`intro.bytes`); hip-check (`intro.errors`); constant-memory*, symbol-copy*, symbol-name, symbol-macro, address* (`ama.symbols`) |
| `hip_ama_09` | `ama.atomics` | thread (`beg.why-gpu`); built-in-array* (`beg.rows`); address* (`ama.symbols`); shared-memory*, lds (`ama.lds`); atomic, block-atomic (`ama.atomics`); C++ book: task-given |
| `hip_ama_10` | `ama.waves` | thread-index (`beg.who-am-i`); wave (`beg.waves`); lane, warp-size (`intro.lanes`); shared-memory* (`ama.lds`); one-per-wave, wave-number (`ama.waves`); C++ book: remainder, if-else, equality |
| `hip_int_01` | `int.lds-budget` | built-in-array* (`beg.rows`); kernel (`beg.kernel`); byte*, byte-count* (`intro.bytes`); lds, shared-memory* (`ama.lds`); lds-budget, constant-size (`int.lds-budget`); C++ book: float |
| `hip_int_02` | `int.lds-budget` | thread (`beg.why-gpu`); built-in-array* (`beg.rows`); block (`beg.blocks`); wave (`beg.waves`); shared-memory* (`ama.lds`); wave-count (`ama.waves`); narrowest-wave, constant-size (`int.lds-budget`) |
| `hip_int_03` | `int.reduction` | warp-size (`intro.lanes`); lane-shuffle, shuffle-down, shuffle-width (`int.shuffles`); shuffle-reduction, arg-best (`int.reduction`); C++ book: for-loop, if-else, compound-assignment, comparison |
| `hip_int_04` | `int.votes` | thread (`beg.why-gpu`); block (`beg.blocks`); barrier* (`ama.lds`); counting-barrier (`int.votes`); C++ book: task-given, comparison, declaration, literal-suffix |
| `hip_int_05` | `int.votes` | wave (`beg.waves`); lane (`intro.lanes`); mask-width (`ama.bits`); active-lanes (`ama.votes`); any-vote, mask-argument (`int.votes`); C++ book: task-given, equality, declaration |
| `hip_int_06` | `int.hipify` | lane (`intro.lanes`); mask-width (`ama.bits`); lane-shuffle (`int.shuffles`); mask-argument (`int.votes`); shuffle-xor (`int.trades`); hipify-limits, full-mask (`int.hipify`); C++ book: compound-assignment |
| `hip_int_07` | `int.properties` | out-address*, prefix-swap (`intro.memory`); hip-check (`intro.errors`); device-properties, struct* (`int.properties`); C++ book: task-given, declaration |
| `hip_int_08` | `int.properties` | device-properties, arch-name, data-member*, printf, dot-operator* (`int.properties`); C++ book: task-given, string-literal, newline |
| `hip_int_09` | `int.shuffles` | wave (`beg.waves`); lane, warp-size (`intro.lanes`); lane-shuffle, shuffle-width, lane-broadcast (`int.shuffles`); C++ book: task-given, assignment |
| `hip_int_10` | `int.renamed` | byte* (`intro.bytes`); device-alloc*, out-address* (`intro.memory`); error-status* (`intro.errors`); renamed-error, deprecated-name (`int.renamed`); C++ book: if-else, equality, compound-assignment, declaration |
| `hip_exp_01` | `exp.events` | thread (`beg.why-gpu`); block (`beg.blocks`); hip-check (`intro.errors`); stream, launch-macro, dim3* (`intro.launching`); lds (`ama.lds`); event, event-timing (`exp.events`); C++ book: task-given |
| `hip_exp_02` | `exp.peek` | launch-read (`beg.launch`); error-status* (`intro.errors`); last-error (`intro.waiting`); peek-error (`exp.peek`); C++ book: declaration |
| `hip_exp_03` | `exp.shifts` | lane, warp-size (`intro.lanes`); lane-mask, mask-width (`ama.bits`); lane-bit, shift-width (`exp.shifts`); C++ book: task-given, declaration |
| `hip_exp_04` | `exp.ranks` | lane-mask (`ama.bits`); active-lanes, population-count (`ama.votes`); bitwise-and (`exp.and-or`); lower-lanes, lane-rank (`exp.ranks`); C++ book: task-given, declaration |
| `hip_exp_05` | `exp.leader` | lane-mask (`ama.bits`); active-lanes (`ama.votes`); leader-lane, find-first-set (`exp.leader`); C++ book: task-given, declaration |
| `hip_exp_06` | `exp.null-stream` | prefix-swap, out-address* (`intro.memory`); hip-check (`intro.errors`); stream (`intro.launching`); null-stream, non-blocking-stream (`exp.null-stream`); C++ book: declaration |
| `hip_exp_07` | `exp.pitch` | pointer (`beg.pointers`); byte*, byte-count*, size-t* (`intro.bytes`); out-address* (`intro.memory`); hip-check (`intro.errors`); pitched-memory (`exp.pitch`); C++ book: task-given |
| `hip_exp_08` | `exp.leader` | wave (`beg.waves`); lane (`intro.lanes`); lane-mask, mask-width (`ama.bits`); ballot (`ama.votes`); mask-argument (`int.votes`); full-mask (`int.hipify`); C++ book: task-given, comparison, declaration |
| `hip_exp_09` | `exp.and-or` | warp-size (`intro.lanes`); shuffle-reduction (`int.reduction`); mask-argument (`int.votes`); shuffle-xor (`int.trades`); full-mask (`int.hipify`); bitwise-and, bitwise-or (`exp.and-or`); C++ book: for-loop, compound-assignment, comparison |
| `hip_exp_10` | `exp.host-waves` | wave (`beg.waves`); ceiling-division* (`intro.last-stand`); warp-size (`intro.lanes`); wave-count (`ama.waves`); device-properties, data-member*, dot-operator* (`int.properties`); host-wave-size (`exp.host-waves`); C++ book: task-given, parentheses |
| `hip_mas_01` | `mas.aggregation` | active-lanes, population-count (`ama.votes`); atomic, dereference* (`ama.atomics`); lane-broadcast (`int.shuffles`); lane-rank (`exp.ranks`); leader-lane (`exp.leader`); wave-aggregation (`mas.aggregation`); C++ book: if-else, equality |
| `hip_mas_02` | `mas.templates` | kernel (`beg.kernel`); macro (`intro.errors`); launch-macro, dim3*, default-stream (`intro.launching`); lds (`ama.lds`); template-kernel (`mas.templates`) |
| `hip_mas_03` | `mas.tiles` | block (`beg.blocks`); wave (`beg.waves`); constant-size (`int.lds-budget`); cooperative-group, thread-tile, element-type* (`mas.tiles`); C++ book: declaration |
| `hip_mas_04` | `mas.tile-votes` | population-count (`ama.votes`); dot-operator* (`int.properties`); shift-width (`exp.shifts`); bitwise-and (`exp.and-or`); thread-tile (`mas.tiles`); thread-rank, tile-ballot, lower-bits (`mas.tile-votes`); C++ book: comparison, literal-suffix |
| `hip_mas_05` | `mas.hand-port` | warp-size (`intro.lanes`); mask-width (`ama.bits`); ballot, population-count (`ama.votes`); atomic (`ama.atomics`); full-mask (`int.hipify`); hand-port, vote-before-branch (`mas.hand-port`); C++ book: if-else, equality |
| `hip_mas_06` | `mas.calls` | lane (`intro.lanes`); lane-mask, mask-width (`ama.bits`); active-lanes (`ama.votes`); mask-argument (`int.votes`); match-lanes (`mas.calls`); C++ book: task-given, declaration |
| `hip_mas_07` | `mas.calls` | wave (`beg.waves`); lane (`intro.lanes`); mask-argument (`int.votes`); full-mask (`int.hipify`); reduce-call (`mas.calls`); C++ book: task-given, declaration |
| `hip_mas_08` | `mas.scan` | wave (`beg.waves`); lane, warp-size (`intro.lanes`); lane-shuffle (`int.shuffles`); wave-scan, shuffle-up (`mas.scan`); C++ book: for-loop, comparison, compound-assignment, if-else |
| `hip_mas_09` | `mas.lds-launch` | block, grid (`beg.blocks`); byte*, byte-count* (`intro.bytes`); launch-macro, dim3*, stream (`intro.launching`); lds, lds-sum (`ama.lds`); lds-budget (`int.lds-budget`) |
| `hip_mas_10` | `mas.fences` | thread-index (`beg.who-am-i`); mapped-memory (`intro.pinned`); barrier* (`ama.lds`); atomic, dereference* (`ama.atomics`); memory-fence, publish-flag, system-scope (`mas.fences`); C++ book: if-else, equality |

### 4.1 Borrowed ideas and their homes here

`concepts.json` keeps these rows in the C++ or CUDA map, and rule K1 forbids a second row of the same name in the HIP map. So their home in this book is a place `"ref": "hip:<section>"` on that row. This table is the same list.

| Section | Ideas it teaches | In the map as |
|---|---|---|
| `beg.rows` | built-in-array | `cpp:built-in-array` |
| `beg.pointers` | const-pointer | `cuda:const-pointer` |
| `intro.bytes` | byte, byte-count, size-t | `cuda:byte`, `cpp:byte`, `cuda:byte-count`, `cpp:size-t` |
| `intro.memory` | device-memory, device-alloc, out-address | `cuda:device-memory`, `cuda:device-alloc`, `cuda:out-address` |
| `intro.errors` | error-status | `cuda:error-status` |
| `intro.copying` | device-copy | `cuda:device-copy` |
| `intro.helpers` | device-function, host-device-function | `cuda:device-function`, `cuda:host-device-function` |
| `intro.last-stand` | ceiling-division, bounds-check | `cuda:ceiling-division`, `cpp:ceiling-division`, `cuda:bounds-check` |
| `intro.launching` | dim3, dynamic-shared | `cuda:dim3`, `cuda:dynamic-shared` |
| `intro.waiting` | async-launch, device-sync | `cuda:async-launch`, `cuda:device-sync` |
| `ama.streams` | device-memset | `cuda:device-memset` |
| `ama.managed` | unified-memory | `cuda:unified-memory` |
| `ama.symbols` | constant-memory, symbol-copy, address | `cuda:constant-memory`, `cuda:symbol-copy`, `cpp:address` |
| `ama.lds` | shared-memory, barrier | `cuda:shared-memory`, `cuda:barrier` |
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
| `beg.why-gpu` | 2: cpu-gpu (CPU and GPU), thread |
| `beg.hip` | 2: hip-name (HIP and ROCm), gfx-target (`gfx942`) |
| `beg.rows` | 1: data-row (data in a row; also built-in-array) |
| `beg.pointers` | 1: pointer (pointer (`float*`)) |
| `beg.kernel` | 4: kernel, global (`__global__`), same-code (same code, own data), task-words |
| `beg.blocks` | 2: block, grid |
| `beg.launch` | 2: host-device (host and device), launch-read (launch (`<<<...>>>`)) |
| `beg.who-am-i` | 5: block-index (`blockIdx.x`), thread-index (`threadIdx.x`), block-size (`blockDim.x`), grid-size (`gridDim.x`), component (the dot in `blockIdx.x`) |
| `beg.own-place` | 1: global-index |
| `beg.waves` | 2: wave (wave, wavefront), compute-unit |
| `intro.bytes` | 1: byte (also byte-count) |
| `intro.memory` | 2: prefix-swap (hip for cuda), out-address (`&` for a call that fills) |
| `intro.errors` | 5: hip-check (`HIP_CHECK`), hip-error (`hipError_t`; also nodiscard), device-free (`hipFree`), macro, cast-to-void (`(void)`) |
| `intro.copying` | 1: device-copy (`hipMemcpy`) |
| `intro.helpers` | 1: device-function (`__device__`; also host-device-function) |
| `intro.last-stand` | 2: round-up (rounding up; also ceiling-division), bounds-check |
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
| 3 | hipify converts your program | `hipify-perl` swaps names by pattern; masks, 32s and types stay as they are. It keeps `<<<...>>>` too: `hipLaunchKernelGGL` comes only with `-hip-kernel-execution-syntax` | PG, FACTS 6 |
| 4 | a CUDA name whose new prefix does not work | the plain swap often exists as well: `hipFreeHost` and `hipErrorMemoryAllocation` compile without a word. hipify writes `hipHostFree` and `hipErrorOutOfMemory`; `hipFreeHost` is current as well, `hipErrorMemoryAllocation` is not; `hipMallocHost` draws a warning, the old error name draws none | HDR, FACTS |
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
| 15 | LDS starts at zero, or is wiped after use | nobody promises that; write before you read | no promise found in LE |
| 16 | too much LDS is a compile error | a fixed row that is too big fails when code for the GPU is built; a size given at launch fails at the launch, with `hipErrorInvalidValue` | FACTS |
| 17 | `__syncthreads()` waits for all threads | for all threads of its block | LE |
| 18 | a fence makes threads wait | it orders the writes of the thread that calls it; the barrier is what waits | LE |
| 19 | a launch runs the kernel, then the next line | it queues the kernel and the host goes on | AS |
| 20 | `hipGetLastError()` tells you whether the kernel worked | whether the launch was accepted; the kernel may not even have started, so trouble inside it shows later, if at all | EH, HDR |
| 21 | `hipMalloc` returns the pointer | it returns a status and fills the pointer you gave it | MR |
| 22 | `HIP_CHECK` belongs to HIP | every project writes its own | FACTS, EH |
| 23 | `hipFree` frees any HIP memory | device and managed memory; pinned memory goes back with `hipHostFree`. The manual promises an error for the wrong call, and the call may look as if it worked all the same | MR, AMD's `ihipFree` |
| 24 | pin all your memory, it is faster | copies are faster, up to about three times by AMD's words ("can lead to a three times improvement in bandwidth"); the system has less memory left for everything else | HM |
| 25 | managed memory moves by itself | only where the GPU, the driver and `HSA_XNACK=1` allow it; prefetch says when and where. It needs that driver too, but not the setting: without it, the runtime skips the prefetch | UM, AMD's `submitSvmPrefetchAsync` |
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
| 43 | an `Async` copy never waits | with host memory that is not pinned, it is done when the call returns | HDR, note on `hipMemcpyAsync` |
| 44 | a barrier in an `if` waits for those who came | all threads of the block reach it, or none may | LE |
| 45 | block 0 runs before block 1 | no order is promised | PM |
| 46 | the size at launch counts elements, or is for the whole launch | bytes, for each block | LE |
| 47 | a `float` atomic works on all memory | without extra flags it does. With `-munsafe-fp-atomics` some GPUs give wrong sums in fine-grained memory | LE, unsafe floating-point atomic operations |
| 48 | waves are cut from the whole launch | from each block. Four blocks of 100 threads make 8 waves, not 7 | PM |
| 49 | only `hipHostMallocMapped` gives pinned memory an address for the GPU | on AMD, all memory from `hipHostMalloc` has one; the flag says it out loud | HDR, note on `hipHostMalloc` |
| 50 | a GPU is another chip, with memory of its own | most big ones. In an MI300A, CPU and GPU sit in one package and share the memory | AMD on the MI300A, not read again for this table |
| 51 | the compiler is silent about `__ffs` on a lane mask | it stops: `__ffs` takes 32 bits, with a sign or without, and the call is ambiguous | HDR, 7.4 |
| 52 | without wave aggregation, every lane does its own atomic | for a plain count, the compiler often joins them into one for each wave | machine code for `gfx942`, `-O3` |
| 53 | a host that looks at a flag in a plain loop sees it change | the compiler may read the number once; the host needs an atomic load | C++ |

Two sentences stay out because I could not find them confirmed: that LDS or `hipMalloc` memory "contains garbage" (say: nobody promises what is in it), and what AMD means by "the default stream is a blocking operation" (AS).

## 7. Code

### 7.1 Block kinds and outputs

- H-20. **Kinds and outputs are those of every GPU book:** `body`, `item`, `program`, `danger` (B70), and an `output` that the stand-in works out in three orders (B72). There is no word `host-only` and there are no twins. A block is shown as `hip` even when it is plain C++; the text says so where it matters.
- H-21. **Say where a number comes from.** The first output stands in `beg.own-place`, below two sentences: AMD's compiler has accepted the code; an ordinary processor worked out the numbers, with stand-ins for the threads. No text says that a GPU printed something. More outputs stand in `intro.copying`, `ama.lds`, `ama.atomics`, `int.votes` and `mas.scan`; a writer may add more.
- H-22. **What the stand-in has not:** tiles, `hipGetDeviceProperties`, `hipDeviceGetAttribute`, `hipMemPrefetchAsync`, `hipStreamCreateWithFlags`, `hipMallocPitch`, `hipEventElapsedTime`, and any wave call or barrier that only some lanes reach. On Compiler Explorer it also cannot start a full wave whose lanes wait for each other (64 of them: "Resource temporarily unavailable"). So a program with a barrier, a vote or a shuffle uses blocks of 8 or fewer. That is a wave with 8 lanes in it, which HIP allows, and the text says so. Sections about these have no output. Their numbers are plain C++ sums, and the reviewer reads the sentences against section 6.
- H-23. A `predict` prints one number, mask or place, or a short row.
- H-24. `error=` texts come from `amdclang++` and have 8 characters or more. A warning is planned only where the pinned compiler gives one: the unread status, a deprecated name such as `hipMallocHost`, and a 64-bit mask that goes into 32 bits (the gate asks for `-Wshorten-64-to-32`).
- H-25. Common text in front of every GPU block (never shown): the headers and `HIP_CHECK` of the question gate. `intro.errors` shows our own `HIP_CHECK` once, in full, and says that other projects write it otherwise. Sections that use tiles add `#include <hip/hip_cooperative_groups.h>` and `namespace cg = cooperative_groups;`. `mas.tiles` shows the second line. The first has 39 characters and cannot be broken, too long for a phone (B80), so the prose names the header.

### 7.2 What the gate has to do for this track

The gate is `tests/book_gate.py --book hip`; its rules are in BOOK-CPP.md 9.1. For this book it means:

1. Each piece goes to `amdclang++` for `gfx942` (locally, or on Compiler Explorer `hipclang-rocm-100000`), host and device side, with the flags of the question gate. Code with an `output`, a `predict` and a `vary` cell then runs on the stand-in with waves of 64.
2. A row of LDS over 64 KiB is found only when device code is built. The gate does not build it, so such a block is `danger`, and 7.4 has the evidence.
3. Cells: key and every `accept` compile; HipEngine passes them and refuses each `reject`, with the same `host.grade` as the questions. Chapters 1 and 2 need `miss` and at least one `coach` each.
4. The leak test reads the bank of HIP **and** the bank of CUDA, exam included: a port of a CUDA key is a leak too.
5. B82: in a GPU block, `32`, `31` or `0xffffffff` next to a lane, mask or wave name is an error outside a `spot` or a `danger` block. That is the one mistake this book exists to prevent.

### 7.3 The calls that the question bank does not cover

This block holds each call and signature that the plan needs and no question has, laid out as the book writes it: two blanks for each level, at most 34 characters in a line. Code that calls the runtime stands in the book as a `body`, two blanks further left than here. The headers and `HIP_CHECK` of the gate stand in front of it.

```hip item probe id=calls
#include <hip/hip_cooperative_groups.h>
namespace cg = cooperative_groups;

__constant__ int shout;

__global__ void dim_all(
    float* shade) {
  shade[0] = 1.0f;
}

__host__ __device__
int later(int a, int b) {
  return a > b ? a : b;
}

__device__ float half_of(
    float shade) {
  return shade * 0.5f;
}

__global__ void fade_all(
    float* shade, int n) {
  int before =
      blockIdx.x * blockDim.x;
  int my_card =
      before + threadIdx.x;
  if (my_card < n) {
    shade[my_card] =
        half_of(shade[my_card]);
  }
}

__global__ void cheer(
    float* loud, int n) {
  int lane_no =
      threadIdx.x % warpSize;
  if (lane_no < n) {
    loud[lane_no] = shout;
  }
}

__global__ void bench_talk(
    const float* roar, float* out,
    unsigned long long* raised) {
  int place = threadIdx.x;
  float v = roar[place];
  float next_card =
      __shfl_down(v, 1);
  float first = __shfl(v, 0);
  int all_dry = __all_sync(
      __activemask(), v < 1.0f);
  int metres = place % 10;
  int long_way =
      __reduce_max_sync(
          ~0ull, metres);
  auto stand =
      cg::this_thread_block();
  cg::thread_block_tile<32>
      friends =
      cg::tiled_partition<32>(
          stand);
  out[place] = next_card + first
      + all_dry + long_way
      + friends.thread_rank();
  raised[place] =
      friends.ballot(v > 0.5f);
}

void day_at_the_ground(
    const float* h_shade,
    float* h_loud, int n) {
  size_t bytes = n * sizeof(float);
  float* d_shade = nullptr;
  HIP_CHECK(
      hipMalloc(&d_shade, bytes));
  HIP_CHECK(hipMemcpy(
      d_shade, h_shade, bytes,
      hipMemcpyHostToDevice));
  int h_shout = 3;
  HIP_CHECK(hipMemcpyToSymbol(
      HIP_SYMBOL(shout), &h_shout,
      sizeof(int)));
  int blocks = (n + 255) / 256;
  fade_all<<<blocks, 256>>>(
      d_shade, n);
  HIP_CHECK(hipGetLastError());
  hipLaunchKernelGGL(cheer,
      dim3(4), dim3(64), 0, 0,
      d_shade, n);
  HIP_CHECK(hipGetLastError());
  hipStream_t drums;
  HIP_CHECK(
      hipStreamCreate(&drums));
  HIP_CHECK(hipMemcpyAsync(
      h_loud, d_shade, bytes,
      hipMemcpyDeviceToHost,
      drums));
  HIP_CHECK(
      hipStreamSynchronize(drums));
  HIP_CHECK(
      hipStreamDestroy(drums));
  hipDeviceProp_t sheet;
  HIP_CHECK(hipGetDeviceProperties(
      &sheet, 0));
  std::printf("%d\n",
              sheet.warpSize);
  std::printf("%s\n", sheet.name);
  HIP_CHECK(hipFree(d_shade));
}
```

An earlier try with `float metres` failed: `__reduce_max_sync` is ambiguous for a `float` (slip 41).

**Blocks with an output**, run through the bench of the gate (`tests/book_bench.py`). They are the models for the planned ones; in the book the kernel is an `item` and the rest a `body` with `uses=`. `beg.own-place` (the memory calls come two sections later in the book, and the text says so in one sentence):

```hip program probe id=first-output
__global__ void sign_card(
    int* cards) {
  int before =
      blockIdx.x * blockDim.x;
  int my_card =
      before + threadIdx.x;
  cards[my_card] = my_card;
}

int main() {
  int* cards = nullptr;
  HIP_CHECK(hipMallocManaged(
      &cards, 8 * sizeof(int)));
  sign_card<<<2, 4>>>(cards);
  HIP_CHECK(hipDeviceSynchronize());
  for (int i = 0; i < 8; i++) {
    std::cout << cards[i] << ' ';
  }
  HIP_CHECK(hipFree(cards));
}
```

```output
0 1 2 3 4 5 6 7
```

`intro.copying`:

```hip program probe id=there-and-back
__global__ void halve(
    float* shade) {
  shade[threadIdx.x] *= 0.5f;
}

int main() {
  float h_shade[4] = {1, 2, 3, 4};
  size_t bytes = sizeof(h_shade);
  float* d_shade = nullptr;
  HIP_CHECK(
      hipMalloc(&d_shade, bytes));
  HIP_CHECK(hipMemcpy(
      d_shade, h_shade, bytes,
      hipMemcpyHostToDevice));
  halve<<<1, 4>>>(d_shade);
  HIP_CHECK(hipMemcpy(
      h_shade, d_shade, bytes,
      hipMemcpyDeviceToHost));
  for (float s : h_shade) {
    std::cout << s << ' ';
  }
  HIP_CHECK(hipFree(d_shade));
}
```

```output
0.5 1 1.5 2
```

`ama.lds`, each of 2 blocks adds its first and its last number:

```hip program probe id=whiteboard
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

int main() {
  int* sums = nullptr;
  HIP_CHECK(hipMallocManaged(
      &sums, 2 * sizeof(int)));
  both_ends<<<2, 4>>>(sums);
  HIP_CHECK(hipDeviceSynchronize());
  std::cout << sums[0] << ' '
            << sums[1];
  HIP_CHECK(hipFree(sums));
}
```

```output
3 23
```

`ama.atomics`:

```hip program probe id=count-heads
__global__ void turnstile(
    int* d_count) {
  atomicAdd(&d_count[0], 1);
}

int main() {
  int* d_count = nullptr;
  HIP_CHECK(hipMallocManaged(
      &d_count, sizeof(int)));
  d_count[0] = 0;
  turnstile<<<2, 8>>>(d_count);
  HIP_CHECK(hipDeviceSynchronize());
  std::cout << d_count[0];
  HIP_CHECK(hipFree(d_count));
}
```

```output
16
```

`int.votes`, 2 blocks of 8, so two waves that are not full; only card 14 says yes. The answer of a wave with a yes is "not 0", so the program turns it into 0 or 1:

```hip program probe id=two-questions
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

int main() {
  int* wet = nullptr;
  HIP_CHECK(hipMallocManaged(
      &wet, 2 * sizeof(int)));
  ask<<<2, 8>>>(wet);
  HIP_CHECK(hipDeviceSynchronize());
  std::cout << wet[0] << ' '
            << wet[1];
  HIP_CHECK(hipFree(wet));
}
```

```output
0 1
```

`mas.scan`, a wave with 8 lanes that each hold 1; the far rounds change nothing here, and the text says so. (Close to `hip_mas_08`: the writer checks it with the leak test, and renames or cuts it if it is refused.)

```hip program probe id=scan-line
__global__ void add_up(
    int* sums) {
  int sum = 1;
  int place = threadIdx.x;
  for (int far = 1;
       far < warpSize; far *= 2) {
    int below =
        __shfl_up(sum, far);
    if (place >= far) {
      sum += below;
    }
  }
  sums[place] = sum;
}

int main() {
  int* sums = nullptr;
  HIP_CHECK(hipMallocManaged(
      &sums, 8 * sizeof(int)));
  add_up<<<1, 8>>>(sums);
  HIP_CHECK(hipDeviceSynchronize());
  for (int i = 0; i < 8; i++) {
    std::cout << sums[i] << ' ';
  }
  HIP_CHECK(hipFree(sums));
}
```

```output
1 2 3 4 5 6 7 8
```

`int.hipify`, the good version of the spot with `% 32`. The threads of this block do not wait for each other, so 64 of them are no trouble:

```hip program probe id=lane-of-40
__global__ void seat_no(
    int* lane) {
  int place = threadIdx.x;
  lane[place] = place % warpSize;
}

int main() {
  int* lane = nullptr;
  HIP_CHECK(hipMallocManaged(
      &lane, 64 * sizeof(int)));
  seat_no<<<1, 64>>>(lane);
  HIP_CHECK(hipDeviceSynchronize());
  std::cout << lane[40];
  HIP_CHECK(hipFree(lane));
}
```

```output
40
```

### 7.4 What the compiler says to the planned mistakes

A `spot` may claim only what stands here or in the log of the gate. Each case is a block that the gate's bench takes; the phrase behind `error=` or `warn=` is a piece of the first message. Lines are not laid out here.

```hip item probe id=m1 error="read-only variable is not assignable"
void dim(const float* shade) { shade[0] = 1.0f; }
```

```hip danger probe id=m2
__constant__ int shout;
__global__ void t(int* out) { shout = 4; }
```

```hip item probe id=m3 error="array size is not a constant expression"
__global__ void t(int* out) { int row[warpSize]; row[0] = 1; out[0] = row[0]; }
```

```hip item probe id=m4 error="cannot have 'static' storage duration"
__global__ void t(float* out, int n) { __shared__ float board[n]; out[0] = board[0]; }
```

```hip item probe id=m5 error="mask must be a 64-bit integer"
__global__ void t(float* out) { out[0] = __shfl_down_sync(0xffffffff, out[1], 1); }
```

```hip item probe id=m6 error="reference to __device__ function"
int t() { return warpSize; }
```

```hip item probe id=m7 error="too few arguments to function call"
__global__ void cheer(float* p, int n) {}
void t(float* p, int n) { hipLaunchKernelGGL(cheer, dim3(4), dim3(64), 0, 0, (p, n)); }
```

```hip item probe id=m8 error="expected '>'"
template <typename T, int Rows> __global__ void wall(T* p) {}
void t(float* p) { hipLaunchKernelGGL(wall<float, 4>, dim3(4), dim3(64), 0, 0, p); }
```

```hip item probe id=m9 warn="ignoring return value of type 'hipError_t'"
void t(float* p) { hipFree(p); }
```

```hip item probe id=m10 warn="'hipMallocHost' is deprecated"
hipError_t t(float** p) { return hipMallocHost((void**)p, 64); }
```

```hip item probe id=m11 error="unknown type name '_global_'"
_global_ void t(float* p) {}
```

```hip item probe id=m12 warn="loses integer precision"
__global__ void t(int* out) { unsigned int m = __ballot(out[0] > 0); out[1] = m; }
```

```hip item probe id=m13 warn="loses integer precision"
__global__ void t(int* out) { out[0] = __popc(__ballot(out[0] > 0)); }
```

```hip danger probe id=m14
__global__ void t(unsigned long long* out) { int lane_no = 40; out[0] = 1 << lane_no; }
```

```hip item probe id=m16 error="no matching function for call to 'half_of'"
__device__ float half_of(float shade) { return shade * 0.5f; }
float t() { return half_of(4.0f); }
```

```hip danger probe id=m17
void t(int n) { float* p = nullptr; (void)hipHostMalloc(&p, n * sizeof(float), hipHostMallocDefault); (void)hipFree(p); }
```

```hip item probe id=m18
hipError_t t(float* p) { return hipFreeHost(p); }
bool u(hipError_t e) { return e == hipErrorMemoryAllocation; }
```

```hip item probe id=m19 error="call to '__ffs' is ambiguous"
__global__ void t(int* out) { out[0] = __ffs(__ballot(out[0] > 0)); }
```

| Case | What it is | First message (gfx942, `-Wall -Wextra`) |
|---|---|---|
| 1 | a write through a pointer to `const` | error: read-only variable is not assignable |
| 2 | a kernel that writes to a `__constant__` value | **nothing**; it compiles |
| 3 | a row with `warpSize` places | error: array size is not a constant expression |
| 4 | a `__shared__` row whose size is an argument | error: variable length array declaration cannot have 'static' storage duration |
| 5 | 32 ones as a mask argument | error, from inside AMD's header: "The mask must be a 64-bit integer" |
| 6 | `warpSize` on the host | error: reference to __device__ function 'operator int' in __host__ function |
| 7 | the arguments in round brackets of their own | error: too few arguments to function call, expected 2, have 1 |
| 8 | a template kernel without the wrapper | error: expected '>' |
| 9 | a status that nobody reads | warning: ignoring return value of type 'hipError_t' declared with 'nodiscard' attribute |
| 10 | a deprecated name | warning: 'hipMallocHost' is deprecated: use hipHostMalloc instead |
| 11 | `_global_` with one underscore | error: unknown type name '_global_' |
| 12, 13 | a mask in 32 bits; `__popc` on a 64-bit mask | **nothing** with these flags; with `-Wshorten-64-to-32` a warning: implicit conversion loses integer precision |
| 14 | a plain 1 shifted by 40 | **nothing**; it compiles and is wrong |
| 15 | 80 KiB in one `__shared__` row | error: local memory (81920) exceeds limit (65536); seen only when device code is built, so not by the gate |
| 16 | the office calls a `__device__` helper | error: no matching function for call to 'half_of' |
| 17 | `hipFree` on pinned memory | **nothing** |
| 18 | the plain swaps `hipFreeHost` and `hipErrorMemoryAllocation` | **nothing**; the first is a current name, the second the old one |
| 19 | `__ffs` on a 64-bit mask | error: call to '__ffs' is ambiguous |

Cases 2, 12, 13 and 14 are the best material of the book: with ordinary flags the compiler is content, and the picture in the stadium is wrong. The last three are the marks of a half-finished port. For 12 and 13 the gate switches `-Wshorten-64-to-32` on, and the text tells the reader about that switch.

## 8. Three writers at the same time

One writer per file, as in B60 and B61. Each also writes the entries of their sections in `src/content/glossary/hip/<chapter>.md`.

| Writer | Files | Words | Entries | May rely on |
|---|---|---|---|---|
| A | `00-welcome.md`, `01-beg.md`, `02-intro.md` | 4,600 | 48 (20 exist) | chapters 1 and 2 of the C++ book, and nothing else |
| B | `03-ama.md`, `04-int.md` | 3,880 | 45 | that, and every idea with a home in `beg` or `intro` (sections 3 and 4.1) |
| C | `05-exp.md`, `06-mas.md` | 3,970 | 33 | that, and every idea with a home in `ama` or `int` |

**What a writer reads:** `BOOK-CPP.md` sections 1, 2, 5, 7, 8; this file whole; one finished chapter of the C++ book for the tone; the HIP lesson of their tiers. Not the question bank and not the exam.

**What passes from hand to hand.** B and C start before A has finished, so these things are fixed now, and a change goes through the integrator:

- H-30. *From A.* The names `shade`, `d_shade`, `n`, `my_card`; blocks of 256 when nothing else is said; `HIP_CHECK` stands around every runtime call from `intro.errors` on, and a launch is followed by `HIP_CHECK(hipGetLastError());` from `intro.waiting` on. Launches are written `<<<blocks, threads>>>`; the macro only where extra bytes or a stream are the point, and in `intro.launching`. `warpSize`, never 64, in every kernel from `intro.lanes` on.
- H-31. *From B.* Masks are `unsigned long long`. Scenes draw a wave as eight lanes and say once "eight here, 64 on the GPU". The words are *lane*, *mask*, *active lanes*, *full mask*, *distance* (of a shuffle), *status* (of a call). `_sync` calls get `__activemask()` for "the lanes that are here" and `~0ull` for "all lanes of a full wave", and the text says which one and why.
- H-32. *From C.* Nobody else depends on C. C opens each section with one sentence that recalls the idea it stands on, with a link: a reader may have read chapter 3 last month.
- H-33. Four pairs of sections share a scene idea and must not repeat a joke or a drawing: `beg.waves` and `ama.waves`; `beg.own-place` and `intro.last-stand`; `int.reduction` and `mas.scan`; `ama.votes` and `exp.leader`.
- H-34. The five hardest places, where a second reader looks first: `ama.votes` (who is asked), `ama.lds` (why the barrier), `int.trades` (xor without having seen bits combined: it is told as "swap with the partner 4, 2, 1 places away", and `^` is not shown anywhere; `cuda:mas.everyone` tells it the same way), `mas.aggregation`, `mas.fences`.

Order of work: A's chapter 1 first gets a beginner read; B and C may be running by then. Each hand-back has the five parts of B63.

## 9. What the tools have

T1 to T7 are there. Every block goes to `amdclang++` first; with an `output` it also runs, GPU code on the stand-in of B72. The rules, the keys and the fences are in [BOOK-CPP.md](BOOK-CPP.md) 9.1 and 9.2; where this file differs, that one is right.

The data is in place: `book.json` with all 60 ids, `terms.json`, 20 written entries with book sections, a book place for each of the 107 old HIP ideas, 10 new rows, and the borrowed ideas of 4.1 as `"ref": "hip:<section>"` on their row in the C++ or CUDA map.

## 10. Open questions, with the default I chose

1. *CPU-only programs with an output in a HIP book.* Closed: B72 allows outputs, and H-21 says how the text speaks of them.
2. *`hip_intro_05` sits in `intro.errors`*, and its list of assumed ideas names the stream, whose home is four sections later in the same chapter. Closed: one line in `intro.errors` says what a stream is.
3. *The world.* All seven stand side by side in BOOK-CPP.md 9.3, with the words that each has taken. Default: keep the ground.
4. *Barrier in chapter 3.* The lessons bring `__syncthreads()` later. LDS without it would teach a mistake, so the book has it in `ama.lds`. Default: keep.
5. *The scan `int.trades` before the bit signs.* The question on hipify needs the xor shuffle at Intermediate, the signs come at Experienced. Default: H-34.
