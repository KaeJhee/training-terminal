# v5.0.0 Foundations: the CUDA book (editorial spec)

Section owner: BOOK-CUDA. Requirement ids start with **CU**. Written against `cd77534`.
**This file holds only what differs from [BOOK-CPP.md](BOOK-CPP.md).** Voice (B10-B17), glossary (B20-B28), leaks (B30-B36), reviews (B51, B52), files and hand-over (B60-B64) and the widget syntax of [READER.md](READER.md) 5 hold here as they stand, with "CUDA" for "C++". Where the two files disagree, this one wins for the track `cuda`.

## 1. Promise and scope

**The promise, on the first page:** "You need no graphics card for this book, and no experience with one. You do need a little C++: the first two chapters of the C++ book are enough. We explain every other word before we use it."

| id | Requirement | Check |
|---|---|---|
| CU1 | The language is C++17 with CUDA 12.9, for compute capability 8.0, as the track's own gate compiles it (`FLAGS['cuda']` in `tests/cpp_compile_gate.py`). | Every block passes section 7. |
| CU2 | Six chapters, 57 sections (six of them recaps), target **15,000 words** with the welcome page. Limits for the whole book: 13,000 to 17,000. A section may miss its target by 20%, a chapter by 10%. | the word table of `build.py` |
| CU3 | The reader knows C++ Absolute Beginner and Introductory, and nothing more (B55): variables, `int`, `float`, `double`, `bool`, sums, `if`, loops, functions, `const`, `std::cout`. The book teaches everything else itself. It may link to the C++ book and never leans on it. | Section 4.2; the beginner reader (B52) has read only `cpp` chapters 1 and 2. |
| CU4 | **No output that no GPU gave.** The project has never recorded a run on a GPU, so this book has no `output` fence, no `screen` part in a scene, and no sentence such as "this prints 7". It says what a slot *holds*, which follows from the language, and section 7 proves it on a CPU. It never states a time, a speed-up or a number of teams that fit on a real card. | lint: no `output`, `screen`, "prints" in a `predict` title; review |
| CU5 | Nothing depends on order. No question, scene or caption may need one thread or block to run before another, unless a barrier, a stream or a wait says so. A scene that shows one order says "one possible order". | review, question by question |
| CU6 | Every hardware number has its scope: "on the GPUs this book is about", or the compute capability. A warp of 32 is stated for NVIDIA GPUs. | section 5, review |
| CU7 | Out of scope, and said on the last page: several GPUs, textures and surfaces, Thrust and CUB, cooperative groups, MIG, graphs, linking device code, writing for older cards. | the last page against this list |
| CU8 | Machine learning stays a passing remark (B17), also in chapters 4 and 6. A matrix is a sheet of numbers, and a product is orders times prices. | review |

### 1.1 What the lessons leave out today

| Missing or only named | Who needs it | Home in the book |
|---|---|---|
| Kernel parameters: what may be passed, and that each thread gets a copy | `cuda_intro_01`, all kernels | `intro.first-kernel` |
| Why the order of blocks is never promised | every kernel | `intro.first-kernel` |
| A sheet stored row after row (in C++ an Intermediate idea) | `cuda_ama_10`, `cuda_int_06`, `cuda_exp_02`, `cuda_mas_04` | `intro.two-ways` |
| An array with its size in the declaration (in C++ an Amateur idea) | `cuda_int_01`, `cuda_int_03` | `int.shared` |
| Angle brackets with types and sizes in them (in C++ an Amateur idea) | `cuda_mas_04`, `cuda_mas_05` | `mas.tensor-cores` |
| `unsigned int` | `cuda_mas_03` | `ama.bytes` |
| A complete program with its `#include` lines, and `cudaFree` | nobody is asked for it; without it nothing hangs together | `ama.whole-program`, `ama.device-memory` |
| `cudaStreamDestroy`, and what the default stream is | `cuda_exp_03`, `cuda_exp_04` (as background) | `exp.streams` |

## 2. Table of contents

**Section ids** are `<chapter>.<slug>`, full reference `cuda:<id>`. They are permanent. *Concepts* are first taught there: each id has exactly one home, and the ids in **bold** are new in `concepts.json`. *Questions* get their "Read more" line to that section (B65), each question exactly one. The widgets are the plan; a writer may swap one for a better one of the same kind.

In the cells of the last two columns, "predict" never asks what is printed. It asks for a slot, a number or a yes or no.

Totals: 57 sections, 117 concepts (30 new), 14,260 words in sections + 590 in recaps + 150 on the welcome page = **15,000**. Planned widgets: 49 scenes, 17 anatomies, 38 predicts, 35 spots, 41 cells, and a checkpoint in every section but the recaps.

### Chapter 1: Absolute Beginner (`beg`, 2,680 words)

From nothing to a launch: many workers, one job, and each worker finds its own piece of the data. The reader arrives from the first two chapters of the C++ book, so variables, loops and functions are known; rows and pointers are not.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 1.1 | `beg.why-gpu`<br>Why a GPU | Say why thousands of slow workers can beat a few fast ones, and for which kind of job. | cpu-gpu, **cuda**, thread, same-code | 240 | scene `two-shifts` (5 steps, `lane`): one fast sorter and eight slow ones clear the same 16 letters; predict: a job where each letter waits for the one before, does more staff help?; block: a C++ `for` loop over the letters | none | choose: which job suits a GPU (one where no piece waits for another); choose: what the threads of one launch share (the code they run); choose: what CUDA adds to C++ (a few words and functions, not a new language) |
| 1.2 | `beg.two-sides`<br>Two sides: host and device | Say which side a line of a CUDA program runs on, and whose memory it uses. | host-device | 220 | anatomy: a six-line program, each piece marked host or device; scene `upstairs-downstairs` (4 steps): a letter in the office is not in the hall until somebody carries it; predict: which side runs `main` | none | choose: where does `main` run? (on the host, the CPU); choose: may the host look into device memory by itself? (no, it asks for a copy); choose: is one GPU thread faster than one CPU thread? (usually not) |
| 1.3 | `beg.rows`<br>A row of numbered slots | Read and write one slot of a row by its number, and name the last slot. | data-row, **last-place** | 270 | scene `slots` (4 steps): a row of 5, numbers 0 to 4 under it, one write, one read; predict: what slot 3 holds after two writes; spot: `mail[5]` in a row of 5; cell: put 7 in slot 3 of `mail` | none | predict: what `mail[1] = mail[0] + 2;` leaves in slot 1; choose: the last number in a row of 12 (11); spot: the line that writes past the end |
| 1.4 | `beg.pointers`<br>A note that says where | Read `int* mail` aloud, and use `mail[k]` through it. | pointer | 270 | anatomy: `int* mail`; scene `where-it-is` (4 steps): the note points at slot 0, `mail[2]` counts two on, a copy of the note points at the same row; predict: a write through the copy, read through the first note | none | choose: what `int* mail` holds (where the first `int` is); choose: does copying a pointer copy the row? (no); fill: the sign that makes `int` a pointer type (`*`) |
| 1.5 | `beg.kernel`<br>The job card: a kernel | Read a kernel line by line, and write an empty one. | kernel, global | 290 | anatomy: `__global__ void stamp_all(int* mail)` with its body; scene `one-card` (4 steps, `lane`): four threads carry out the same line; spot: a kernel that returns `int`; cell: an empty kernel `day_off` that takes nothing | none | choose: what `__global__` says (the host starts it, the GPU runs it); choose: what a kernel gives back (nothing: `void`); spot: the kernel with `return 5;` |
| 1.6 | `beg.teams`<br>Teams and the whole shift | Work out how many threads a number of blocks and a block size make. | block, grid | 210 | scene `shift` (4 steps, `grid shift 3x8 groups=8`): one thread, one block, all blocks; block: `int all = 3 * 8;`; predict: 4 blocks of 32, how many threads | none | predict: 5 blocks of 20, how many threads (100); choose: what a grid is (all blocks of one launch); choose: do all blocks of a launch have the same size? (yes) |
| 1.7 | `beg.launch`<br>Ringing the bell | Read and write `<<<blocks, threads>>>`. | launch-read | 280 | anatomy: `stamp_all<<<6, 40>>>(mail);`; predict: how many threads start; spot: the two numbers swapped, against the comment that says what was meant; cell: launch `sort_mail` with 6 blocks of 40 | none | choose: what the first number is (the number of blocks); predict: threads started by `<<<2, 50>>>` (100); spot: the launch that uses `<<` and `>>` |
| 1.8 | `beg.who-am-i`<br>Which one am I? | Name a thread by its block and its place in the block. | block-index, thread-index, block-size, component | 270 | scene `badges` (5 steps, `lane`): three teams of four, each thread shows `blockIdx.x` and `threadIdx.x`; predict: how many threads of the shift have `threadIdx.x` equal to 0; spot: a kernel that sets `threadIdx.x`; cell: `my_team` from `blockIdx.x` (wording: the number of my team) | none | choose: which one starts again at 0 in every block (`threadIdx.x`); predict: the highest `blockIdx.x` with 6 blocks (5); choose: what `blockDim.x` says (threads in one block) |
| 1.9 | `beg.own-place`<br>Everyone finds a slot | Work out a thread's own place in the whole row, in two steps. | global-index, task-words | 290 | scene `count-along` (6 steps): skip the teams in front, then add the own place; predict: block 2, place 3, blocks of 4 (11); spot: `blockIdx.x + threadIdx.x`; cell: `mine` from a given `skip` | none | predict: the place of thread 5 in block 1, blocks of 10 (15); choose: what the first step skips (all threads of the blocks in front); spot: the line that forgets to multiply, so two threads take one slot |
| 1.10 | `beg.errors`<br>When it goes wrong, and when it goes quiet | Read an nvcc message, and know which mistakes give no message at all. | **nvcc**, **silent-failure** | 240 | anatomy: one recorded nvcc message (file, line, what is wrong); spot: a kernel without `void`; spot: a missing `;`; predict: does a write past the end give a message at compile time? (no) | none | choose: which mistake nvcc finds (a missing `;`); choose: what a write past the row promises (nothing: undefined behaviour); choose: which of three errors to fix first (the top one) |
| 1.11 | `beg.recap`<br>Recap | Recall the chapter on one screen. | none new | 100 | none | the ten `cuda_beg_*` items and the exam | none |

### Chapter 2: Introductory (`intro`, 2,120 words)

A first useful kernel, a launch that is waited for, and enough blocks for any amount of data, in one direction and in two.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 2.1 | `intro.first-kernel`<br>A kernel that does a job | Write a kernel with parameters that changes one element per thread, and explain why the order does not matter. | **kernel-parameter**, grid-size, **no-order** | 330 | anatomy: the four-line kernel `add_fee`; scene `any-order` (5 steps, `lane`): teams finish in a different order, the row ends the same; predict: which slots change with `<<<2, 4>>>`; cell: add 3 to the own slot of `coins` | `cuda_intro_01`, `cuda_intro_02` | choose: which block runs first (CUDA does not say); predict: what `coins[6]` holds after a fee of 3 (given: 2 blocks of 4); choose: what `gridDim.x` holds; spot: a kernel that needs its neighbour's result |
| 2.2 | `intro.launching`<br>The host does not wait | Launch, wait for the GPU, and look at the answer that the wait gives back. | async-launch, device-sync, error-status | 320 | scene `bell-and-stairs` (6 steps, two `lane`s: office and hall): the launch returns at once, the wait ends when the hall is done; predict: after the launch line, is the work done? (nobody can say); spot: host code that reads too early; cell: launch, then wait | `cuda_intro_03`, `cuda_intro_06` | choose: what the host does after a launch (it goes on); fill: the call that waits for all the work (`cudaDeviceSynchronize`); choose: what `cudaSuccess` says |
| 2.3 | `intro.helpers`<br>Small helpers for the hall | Write a function that GPU code can call, and one that both sides can call. | device-function, host-device-function | 280 | anatomy: `__host__ __device__ int later(int a, int b)`; scene `who-may-call` (4 steps): host, kernel and helper with the roads that are open; spot: a kernel that calls a host function; cell: `in_grams`, which turns kilos into grams | `cuda_intro_04`, `cuda_intro_09` | choose: who can call a `__device__` function (kernels and other device functions); choose: when to write both words; spot: the host line that calls a `__device__` function |
| 2.4 | `intro.rounding-up`<br>Enough teams for every letter | Work out the smallest number of blocks that covers a row. | ceiling-division, grid-cover | 290 | scene `left-over` (5 steps): 10 letters, teams of 4, plain division leaves two letters lying; predict: `(10 + 3) / 4`; predict: the same sum with exactly 12 letters; cell: sacks of 500 letters | `cuda_intro_05` | predict: blocks of 32 for 100 elements (4); choose: why not add 1 to the plain division (one block too many when it fits exactly); spot: the division without the addition |
| 2.5 | `intro.sizes`<br>Sizes with three numbers | Declare a `dim3`, and stay inside the limits for a block. | dim3, dim3-variable, **block-limit** | 240 | anatomy: `dim3 hall(5, 3, 2);`; scene `floors` (3 steps): x along a row, y rows, z floors; predict: `dim3 d(8, 4)`, what `d.z` holds (1); cell: `hall` with 5, 3 and 2 | `cuda_intro_07` | predict: threads in a block of `dim3(8, 4)` (32); choose: the value of a part that you leave out (1); choose: which block is too big (one with more than 1024 threads) |
| 2.6 | `intro.two-ways`<br>Rows and columns | Find a thread's row and column, and its slot when a sheet is stored row after row. | two-dim-index, **row-after-row** | 300 | scene `sheet` (6 steps, `grid sheet 4x8 groups=4`): one thread finds x, then y, then the slot; predict: the slot of row 2, column 5, width 8 (21); spot: x and y swapped in the slot sum; cell: the slot one row further down | `cuda_intro_08` | predict: the slot of row 1, column 0, width 6 (6); choose: which part counts the rows (`y`); spot: the line that multiplies by the height |
| 2.7 | `intro.covering`<br>Covering a whole sheet | Work out a grid in two directions, and launch it. | **image-cover** | 270 | scene `tiles-on-a-sheet` (4 steps, `grid`): blocks of 4 x 4 on a sheet of 10 x 6, with the edge sticking out; predict: blocks across and down; spot: one division for the whole sheet; block: grid and launch for a sheet of 100 x 60 | `cuda_intro_10` | predict: blocks of 8 x 8 for a sheet 20 wide and 8 high, how many in all (3); choose: which of the two goes first in the launch (the grid); choose: what the threads past the edge must do (nothing) |
| 2.8 | `intro.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `cuda_intro_*` questions | none |

### Chapter 3: Amateur (`ama`, 2,790 words)

Real programs: a check for spare threads, memory on the device, copies both ways, and errors that are read.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 3.1 | `ama.bounds`<br>Bo has no letter | Keep spare threads away from the data, in either of two ways. | bounds-check, early-return | 290 | scene `spare` (5 steps, `lane`): 10 letters, 3 teams of 4, two threads stand by; predict: how many threads do nothing; spot: `<=` in the check; cell: send the spare threads home early | `cuda_ama_07` | predict: idle threads for 50 letters in 2 blocks of 32 (14); choose: what `return;` ends in a kernel (this one thread); spot: the check that comes after the write |
| 3.2 | `ama.several-rows`<br>Reading from one row, writing to another | Write a kernel with rows that are only read and a row that is written. | const-pointer | 230 | anatomy: `const int* paid`; scene `two-in-one-out` (4 steps): the same number in three rows; spot: a write through a `const` pointer; cell: the head of `weigh`, with an empty body | `cuda_ama_01` | choose: what `const int* paid` forbids (writing through `paid`); spot: `paid[mine] = 0;`; choose: why it helps the reader of the code |
| 3.3 | `ama.bytes`<br>How big is that? | Turn a number of elements into a number of bytes. | byte, byte-count, **unsigned-int** | 210 | scene `boxes-of-bytes` (3 steps): an `int` as four bytes on common machines, a row of five; predict: bytes for 25 `float`s of 4 bytes; cell: room for 300 `double`s | none | choose: what `sizeof(int)` counts (bytes); predict: bytes in 10 elements of 8 bytes (80); spot: the size that forgets `sizeof` |
| 3.4 | `ama.device-memory`<br>Hiring a row in the hall | Ask for memory on the device, keep the pointer, and give the memory back. | device-memory, device-alloc, out-address, **cuda-free** | 300 | anatomy: `cudaMalloc(&d_mail, bytes);`; scene `keys` (5 steps): an empty key tag, the call writes the address into it, the memory is given back; spot: `d_mail` without `&`; cell: room for 500 `int`s, with `bytes` given | `cuda_ama_02` | choose: why the call wants `&d_mail` (it writes the address into your pointer); choose: what new device memory holds (nothing you can count on); spot: the host line that writes `d_mail[0] = 1;` |
| 3.5 | `ama.copying`<br>Down the stairs and up again | Copy a row to the device and back, and set a row to zero. | device-copy, device-memset | 340 | anatomy: `cudaMemcpy` with its four parts; scene `there-and-back` (6 steps): two rows, one copy down, a kernel, one copy up; spot: target and source swapped; predict: what the host row holds when the copy back is missing; cell: the copy up, with `bytes` given | `cuda_ama_03`, `cuda_ama_04`, `cuda_ama_06` | fill: the direction for a copy to the device (`cudaMemcpyHostToDevice`); choose: which part comes first (where it goes); choose: what `cudaMemset(p, 1, bytes)` does (sets every byte to 1, so no `int` becomes 1) |
| 3.6 | `ama.errors`<br>The launch that never happened | Ask for the error after a launch, and print it in words. | launch-error, cerr, **error-text** | 310 | scene `refused` (5 steps): a launch with blocks of 2000, no message, the host asks and gets a reason; predict: does the host line after a refused launch run? (yes); spot: the check that comes before the launch; cell: print `no room` when `state` is not `cudaSuccess` | `cuda_ama_05` | choose: what a refused launch gives back (nothing); choose: what `cudaGetLastError` does to the stored error (reads it and clears it); choose: when an error inside a running kernel shows up (after a call that waits) |
| 3.7 | `ama.whole-program`<br>The whole night, start to finish | Say the five steps of a CUDA program in order, and find each in a real one. | **five-steps**, **side-names**, **cuda-runtime** | 270 | anatomy: a complete program of 24 lines, marked with the five steps; scene `five-steps` (5 steps): host row and device row after each step; spot: the program that never copies back | none | choose: which step comes right before the launch (copy to the device); choose: what `h_` and `d_` in a name tell you (a habit that says which side); spot: the kernel that gets the host pointer |
| 3.8 | `ama.unified`<br>One row, two sides | Ask for memory that both sides can use, and know when the host has to wait. | unified-memory | 240 | scene `one-key` (4 steps): one pointer, used by the office, then the hall, then the office; spot: the host reads before it waits; cell: room for 40 `int`s with `bytes` given | `cuda_ama_09` | choose: what you no longer write (the copies); choose: what you still have to do before the host reads (wait); choose: does unified memory make every program faster? (no, the data still has to travel) |
| 3.9 | `ama.in-place`<br>Changing a row where it stands | Read an element, work with it, and write it back to the same slot. | **in-place**, relu, float-max | 240 | scene `same-slot` (4 steps): read, compare, write back; predict: four sacks after a limit of 20; cell: no sack over 20 kilos, with `fminf` | `cuda_ama_08` | predict: `fmaxf(-2.5f, 0.0f)` (0); choose: why no thread disturbs another here (each has its own slot); spot: the kernel that reads its neighbour's slot while that one changes it |
| 3.10 | `ama.columns`<br>Which row, which slot | Get a row and a column back from one number. | row-from-index, column-bias | 260 | scene `unroll` (5 steps, `grid wall 3x4`): slot 9 becomes row 2, column 1; predict: 17 with 5 in a row (row 3, column 2); cell: the row of a slot, with 12 slots in a row | `cuda_ama_10` | predict: `23 % 6` (5); choose: which sum gives the row (`/` by the width); spot: the line that divides by the number of rows |
| 3.11 | `ama.recap`<br>Recap | Recall the chapter on one screen. | none new | 100 | none | the ten `cuda_ama_*` questions | none |

### Chapter 4: Intermediate (`int`, 2,520 words)

Fast memory near the threads, waiting for each other, and a matrix multiplied in tiles.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 4.1 | `int.shared`<br>A tub in the middle | Declare a row in shared memory, and say who sees it and for how long. | shared-memory, **fixed-row**, **memory-kinds** | 320 | scene `four-places` (5 steps): pocket, tub, wall, notice board, each with who can reach it; predict: how many copies of the tub with 6 blocks (6); spot: a `__shared__` row with start values; cell: `tub`, 64 `int`s | `cuda_int_01` | choose: who shares a `__shared__` row (the threads of one block); choose: when it is gone (when the block is done); choose: what it holds at the start (nothing you can count on) |
| 4.2 | `int.barrier`<br>Wait until everyone has put theirs in | Place a barrier between writing for others and reading from others. | barrier | 310 | scene `too-early` (6 steps, `lane`): one thread reads an empty place; the same with the barrier; spot: the missing barrier; cell: wait, then read place 0 | `cuda_int_02` | choose: for whom `__syncthreads()` waits (all threads of the same block); spot: a barrier inside `if (threadIdx.x == 0)`; choose: does it make other blocks wait? (no) |
| 4.3 | `int.constant`<br>The notice board | Declare constant memory outside every function, and fill it from the host. | constant-memory, symbol-copy, **file-scope** | 280 | anatomy: `cudaMemcpyToSymbol(rates, h_rates, sizeof(h_rates));`; scene `board` (4 steps): the host pins it up, a launch reads it, the next launch still can; spot: a kernel that writes to it; cell: the copy to `rates` | `cuda_int_03`, `cuda_int_04` | choose: who fills constant memory (the host); choose: when reading it is quickest (when all threads read the same place); choose: how much there is (64 KB) |
| 4.4 | `int.matmul`<br>Orders times prices | Work out one number of a matrix product by hand and with a loop. | two-dim-array, matmul | 340 | scene `row-times-column` (6 steps, two `grid`s): a row of the first, a column of the second, one bill; predict: `2 * 3 + 1 * 4` as the bill; spot: both indices the wrong way round; cell: one more pair for the bill | none | predict: row (1, 2) times column (3, 4) (11); choose: which index both have in common (the one that is summed); choose: how many numbers of the result one row and one column give (1) |
| 4.5 | `int.tiles`<br>A corner at a time | Say why a product is worked out in tiles, and find a tile's elements in the whole. | tiled-matmul | 340 | scene `three-tiles` (7 steps, `grid` with `seen`): one block loads a tile of each, waits, multiplies, goes to the next; predict: the column of place 3 in tile 2, tiles of 8 (19); cell: that column in general | `cuda_int_05`, `cuda_int_06` | choose: what is saved (reads from global memory); choose: how many barriers one round needs (two: after loading, and before the next load); predict: tiles of 16 along a side of 64 (4) |
| 4.6 | `int.dynamic`<br>A tub to order | Let the launch set the size of a shared row. | dynamic-shared | 260 | anatomy: `tally<<<30, 128, 128 * sizeof(int)>>>(mail);`; scene `order-slip` (3 steps): the third number becomes the tub; spot: the third number in elements; cell: that launch | `cuda_int_07`, `cuda_int_08` | choose: what the third number counts (bytes, for each block); fill: the word before `__shared__` for a row without a size (`extern`); choose: what you get with two such rows (both start at the same address) |
| 4.7 | `int.banks`<br>Thirty-two doors | Say what a bank conflict is, and avoid it with one spare column. | warp, bank-conflict, **transpose** | 300 | scene `doors` (6 steps, `grid tub 4x8`): eight threads at eight doors, then all at one, then a table with a spare column (a small model with 8 doors, and the text says so); predict: rounds at one door; cell: 8 rows and 8 columns plus the spare one | `cuda_int_09` | choose: how many threads a warp has on NVIDIA GPUs (32); choose: does a bank conflict give wrong results? (no, only slower ones); spot: the table whose column walk always meets one bank |
| 4.8 | `int.strides`<br>Fewer hands than letters | Let a grid of any size do a row of any length. | grid-stride | 280 | scene `rounds` (5 steps): 2 teams of 4 take 20 letters in three rounds; predict: the slots thread 1 takes; spot: the step that uses only `blockDim.x`; cell: the size of one step | `cuda_int_10` | predict: the second slot of thread 3 with 2 blocks of 8 (19); choose: what the loop adds each round (all threads of the grid); choose: what stays the same when the grid grows (the kernel) |
| 4.9 | `int.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `cuda_int_*` questions | none |

### Chapter 5: Experienced (`exp`, 2,120 words)

What the hardware does with your threads, and how copies and kernels overlap.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 5.1 | `exp.warps`<br>The bench of thirty-two | Find a thread's warp and lane, and say what an `if` can cost. | lane, **divergence** | 290 | scene `two-roads` (6 steps, `grid bench 1x8 as=warp`, a small model of 8): an `if` splits the bench, one part waits while the other works; predict: the lane of thread 45 (13); cell: am I last on my bench? | `cuda_exp_01` | predict: the warp of thread 70 in its block (2); choose: when an `if` costs extra (when one warp takes both roads); choose: may the result depend on lanes staying in step? (no) |
| 5.2 | `exp.coalescing`<br>One trolley, eight letters | Say which layout lets a warp fetch its data in few trips. | coalescing, **memory-transaction** | 300 | scene `trolley` (6 steps, `grid`): 32 bytes at a time, neighbours share a trip, a column walk needs one trip each; predict: trips for 8 neighbouring `int`s that start a segment (1); spot: the slower of two index lines | `cuda_exp_02` | choose: which walk is quicker, along a row or down a column (along a row); predict: trips of 32 bytes for 32 neighbouring `float`s (4); choose: does the slow walk give a wrong result? (no) |
| 5.3 | `exp.vectors`<br>Several in one grab | Read a row as vectors of two or four, and say what has to be true first. | vector-load, reinterpret-cast | 260 | anatomy: `reinterpret_cast<const int2*>(mail)[4]`; scene `pairs` (4 steps): the same bytes, seen as `int`s, then as pairs; predict: which slots pair 4 holds (8 and 9); cell: that read | `cuda_exp_10` | predict: the first slot of group 3, in groups of 4 (12); choose: what the cast changes (how the bytes are read, not the bytes); choose: what the address must be (aligned for the vector type) |
| 5.4 | `exp.streams`<br>A second chute | Create a stream, launch into it, wait for it and give it back. | stream, stream-create, launch-stream, **stream-zero** | 300 | anatomy: `postmark<<<4, 64, 0, inbound>>>(mail, 256);`; scene `chutes` (6 steps, two `lane`s): order inside each chute, none between them; spot: a kernel in one stream that needs a copy in another; cell: wait for the stream `returns` | `cuda_exp_03`, `cuda_exp_04` | choose: what is certain inside one stream (the order); choose: what is certain between two (nothing, unless you ask for it); choose: what the 0 in the third place means (no dynamic shared memory) |
| 5.5 | `exp.async-copies`<br>Carry on while it slides | Start a copy that the host does not wait for, from memory that allows it. | async-copy, pinned-memory | 290 | scene `overlap` (6 steps, two `lane`s): copy, then kernel; the same with the next copy under the kernel; predict: may the host change the row right after the call? (no); spot: a changed buffer; cell: the copy into `inbound` | `cuda_exp_05`, `cuda_exp_06` | choose: what pinned memory is (host memory that the system may not move out); choose: when you may touch the row again (after waiting for the stream); choose: pin everything? (no, it is scarce) |
| 5.6 | `exp.occupancy`<br>How full is the hall? | Say what limits the number of warps on the GPU at once, and ask CUDA for a block size. | occupancy, block-size-helper, launch-bounds, **multiprocessor**, **register** | 330 | scene `rooms` (6 steps): a room with floor space, pockets and tubs, the first thing to run out decides; predict: teams that fit, by the smallest of three limits; spot: a launch above its bound; cell: a kernel that promises 128 at most | `cuda_exp_07`, `cuda_exp_08` | choose: what occupancy compares (warps that are there with warps that could be); choose: is more occupancy always faster? (no); choose: what `__launch_bounds__(128)` promises (never more than 128 threads in a block) |
| 5.7 | `exp.timing`<br>The stopwatch on the wall | Time a kernel with events on the GPU. | event | 260 | scene `stopwatch` (5 steps, two `lane`s): the host clock stops too early, the two events do not; spot: the time asked before the wait; cell: record `done`, then wait for it | `cuda_exp_09` | choose: what a host clock measures without a wait (little more than the launch); choose: the unit of the result (milliseconds); choose: why time it more than once (runs differ) |
| 5.8 | `exp.recap`<br>Recap | Recall the chapter on one screen. | none new | 90 | none | the ten `cuda_exp_*` questions | none |

### Chapter 6: Master (`mas`, 2,620 words)

Threads that talk to each other, one number from many, and the hardware built for matrices.

| # | Section id and title | Learning goal | Concepts | Words | Widgets and what each shows | Questions | Checkpoint |
|---|---|---|---|---|---|---|---|
| 6.1 | `mas.shuffles`<br>Passing notes along the bench | Read a value from another lane of the same warp. | lane-shuffle, mask-argument, shuffle-down | 300 | scene `notes` (5 steps, `grid bench 1x8 as=warp`, a small model): each lane reads its neighbour, the last keeps its own; predict: what lane 2 gets with distance 1; cell: `next`, from one lane further | none | choose: who can read from whom (lanes of one warp); choose: what `0xffffffff` says (all 32 lanes take part); choose: what the last lane gets with distance 1 (its own value) |
| 6.2 | `mas.warp-sum`<br>Thirty-two numbers, five passes | Add up a warp in five steps, and say which lane holds the sum. | shuffle-reduction | 240 | scene `folding` (5 steps, 8 lanes, three passes): totals fold towards lane 0; predict: passes for 32 lanes (5); block: the loop, with a help variable for the note; spot: the distance that starts at 32 | `cuda_mas_01` | predict: 8 lanes that hold 1 each, what lane 0 has after the first pass (2); choose: which lane has the whole sum (lane 0); choose: why halving is quicker than walking (5 steps in place of 31) |
| 6.3 | `mas.everyone`<br>Everyone knows the answer | Give a value to every lane, and reduce so that all lanes end with the result. | shuffle-xor, lane-broadcast | 260 | scene `partners` (5 steps, 8 lanes): pairs swap both ways, so all end equal; predict: the partner of lane 5 at distance 4 (1); cell: give everyone the value of lane 5 | `cuda_mas_09`, `cuda_mas_10` | predict: the partner of lane 3 at distance 1 (2); choose: how the two sums differ at the end (one lane has it, or all have it); choose: which call reads one chosen lane (`__shfl_sync`) |
| 6.4 | `mas.atomics`<br>One counter on the wall | Count from many threads without losing any, and do it rarely. | atomic, one-per-block, **lost-update** | 290 | scene `lost-click` (6 steps, two `lane`s): both read 7, both write 8; then the atomic; spot: `total[0] += 1;` from all threads; block: place 0 brings the team's best to the wall; cell: add 2 to bin 3 | `cuda_mas_02` | choose: what can go wrong with `+=` on one slot (a count gets lost); choose: does an atomic fix the order? (no); choose: why one per block (fewer threads queue at one place) |
| 6.5 | `mas.block-sum`<br>A whole team in ten passes | Add up a block in shared memory, by halves. | tree-reduction | 280 | scene `halves` (6 steps, 8 places): the lower half adds the upper half, wait, half again; predict: passes for a block of 256 (8); spot: the barrier inside the `if` | `cuda_mas_03` | predict: passes for 64 places (6); choose: where the sum ends up (place 0); choose: why every pass ends in a barrier (the next one reads what this one wrote) |
| 6.6 | `mas.half`<br>Half the room | Store numbers in 16 bits, and know what that costs. | half-precision | 210 | scene `two-in-one` (3 steps): two halves in the room of one `float`; predict: bytes for 1000 of them (2000); cell: turn `tiny` back into a `float` | `cuda_mas_08` | choose: what you give up (digits and range); choose: how to get from `float` to `__half` (with the function for it); predict: bytes in 300 `__half`s (600) |
| 6.7 | `mas.tensor-cores`<br>The machine that does tiles | Declare the fragments for a tensor core, and clear the one that collects. | tensor-core, wmma-fragment, fragment-type, accumulator-fragment, fill-fragment, **angle-brackets** | 330 | anatomy: `wmma::fragment<wmma::matrix_b, 16, 16, 16, half, wmma::col_major> right;`; scene `machine` (4 steps): two tiles in, one tile out, held by the whole bench; spot: a layout on the accumulator; cell: fill `sums` with 1 | `cuda_mas_04`, `cuda_mas_05` | choose: what the first word between the angle brackets says (the part the tile plays); choose: which fragment collects the result (the accumulator); choose: which thread holds element 5 (CUDA does not say) |
| 6.8 | `mas.mma`<br>Load, multiply, store | Put the four WMMA steps in order. | mma-sync, **tile-load-store** | 260 | scene `four-steps` (5 steps): load two tiles, multiply and add, store; spot: a store before the multiplication; cell: write `sums` to `out_tile`; block: the four calls, with the result in a third fragment | `cuda_mas_06` | choose: what `mma_sync` adds to the product (the tile you hand it last); choose: who has to call it (all lanes of the warp); choose: what the last number in a load says (elements from one row to the next) |
| 6.9 | `mas.counting`<br>Is it the sums or the stairs? | Count the work of a job in the right type, and compare it with the bytes it moves. | flop, integer-overflow, **work-per-byte**, **profiling** | 330 | scene `two-limits` (4 steps, `meter`): a job short of data and a job short of arithmetic; predict: the additions and multiplications in a bill of 5 pairs (10); spot: `2 * n * n * n` in `int`; cell: the bytes of an n x n sheet of `double`s | `cuda_mas_07` | choose: what an `int` that gets too big promises (nothing); choose: what to do first with a slow program (measure it); choose: what helps when the data is the limit (fewer bytes moved, not more arithmetic) |
| 6.10 | `mas.recap`<br>Recap, and what this book left out | Recall the chapter, and know where to read on. | none new | 120 | none | the ten `cuda_mas_*` questions | none |

The welcome page (`00-welcome.md`, 150 words) introduces the sorting hall, says that no GPU is needed, says what the page does with the reader's code (CU21), and names the two C++ chapters.

### 2.1 Rules for the text that this track adds

- CU9. **The two-step index.** The book always works out a thread's own place in two lines, `int skip = blockIdx.x * blockDim.x;` and `int mine = skip + threadIdx.x;`. The one-line form is the key of `cuda_intro_02` with other names, and scores 1.000 with the near-copy tool. In two lines it scores 0.833 (the bar of B31 is 0.90), also inside whole kernels. It fits on a phone as well. The text may *say* that a task can want both steps in one sum.
- CU10. **Shapes that are too close.** These were measured over the bar, so the book writes them in another way. The other way is in section 8.

  | Shape | Score | Written in the book as |
  |---|---|---|
  | grid-stride `for` loop, start and step in its head | 1.000 (`cuda_intro_02`) | a `while` loop with the step in a variable |
  | two events, then the elapsed time into one `float` | 1.000 (`cuda_exp_09`) | several timings, kept in a row |
  | warp sum with `+=` on the shuffle | 0.923 (`cuda_mas_01`) | the note goes into a variable first, then the sum |

  Close to the bar, so change only with the tool at hand: the matrix loop (0.875), loading two tiles (0.868), the block size helper (0.857), the sum that all lanes get (0.846).
- CU11. **Two sides, always marked.** Each block is a `host` block or a `kernel` block (section 7), and the page shows which in the head of the block. In names, `h_` and `d_` appear from `ama.device-memory` on, where both sides have a row of the same thing.
- CU12. **Say what is certain.** Three words, used the same way all through: *promises* (the guide says so), *usually* (common, measured by others), *may* (allowed, do not count on it).
- CU13. Lines of code have at most 36 characters where that is possible, and never more than 60. Long launches and copies break after a comma.

## 3. The running world: the night shift

A postal sorting hall, at night. It fits because the work is thousands of small equal jobs, the staff sit in teams, and the walk to the far wall is what costs time. No other text uses it: I searched the CUDA and HIP beginner tiers, their exams, the 100 `cuda_*` and `hip_*` prompts, the lessons and the C++ book. They have car washes, lamps, doors, wheels, cinema rows, shelves, and a bakery. (The C++ book has one stray "stamp" and one "trolley".) **The other books should not take post, letters or stamps.**

| In CUDA | In the hall | Where the picture stops, and the text says so |
|---|---|---|
| host, device | the office upstairs, the hall downstairs | |
| thread | a sorter | thousands of them cost next to nothing; sorters do |
| kernel | the job card, the same for all | |
| launch | the bell: "six teams, forty each" | |
| block | a team; `threadIdx.x` is the place in it | a team has no leader, unless the code picks place 0 |
| grid | the whole shift | |
| global memory | the wall of numbered slots, far away | |
| shared memory | the tub in the middle of a team | |
| register | a coat pocket | |
| constant memory | the notice board: the office pins things up, everybody reads | |
| the launch returns at once | Mrs Quill has rung the bell and is back on the stairs | |
| warp | a bench of 32 inside a team | sorters could work at their own speed; lanes of a warp mostly step together, and code may not count on either |
| memory transaction | the trolley: it brings a stretch of neighbouring slots, never one letter | |
| multiprocessor, occupancy | a room, and how many teams fit into it at once | |
| stream | a chute: things leave in the order they went in | |
| event | the stopwatch on the wall | |
| shuffle | a note passed along the bench | the bench does this in one move, all at once |
| atomic | the one counter on the wall, one hand at a time | |
| tensor core | the machine that takes whole squares of stamps | say "tiles" in the text, as CUDA does |
| a sheet, a matrix | a sheet of stamps; later an order list times a price list | |

**People and running jokes.** Each joke does work: it carries an idea that comes back.

- **Mrs Quill**, night manager, upstairs. Rings the bell and never waits, unless the code makes her. (async, errors)
- **Bo**, last place in the last team. There is often no letter for him, and he must learn to do nothing. (bounds, idle threads, `return`)
- **Ida**, place 0. She has the pencil, so jobs for one person per team fall to her. (one per block, broadcast)
- **Parcel**, the cat. Sleeps in the slots past the end of the row. Reach in there and anything may happen. (undefined behaviour)
- **Mr Penhaligon**, inspector with a stopwatch. Measures first and gives opinions afterwards. (timing, profiling)

**Names in code.** Free and used in the plan: `mail coins grams kilos sack sheet slip skip mine hall team teams places tub rates bill price count inbound returns bell done took`, and the kernels `stamp_all sort_mail add_fee postmark weigh tally ink what_is_left`. **Reserved** (B32), from the keys, preludes and heads of the CUDA bank as `reservedNames` gives them: `blocks err block row col grid d_x tx ty lane warp idx h_batch min_grid ms a_frag c_frag b_frag flops`. The bar takes in the C++ and HIP banks too, so `table`, `below` and `total` are gone as well. Names of one letter and parameters are free. `tub`, not `tray`: trays belong to the bakery.

"Table" in the prose means a table of numbers, as in the prompts. A block is a "team", never a "table".

## 4. Every question has a home

### 4.1 The 50 questions

Proved by script over `assumes` in `concepts.json` and the table of section 2: every concept that a question needs has its home in a chapter no later than the question's tier, and **no later than the section that the question is linked from**. In the last column, sections are given for the concepts that a question needs; C++ ideas are left out.

{
  "title": "The CUDA book",
  "final": false,
  "common_words": ["launch", "event", "register", "stream"],
  "chapters": [
    {
      "tier": "beginner",
      "sections": [
        {"id": "beg.why-gpu", "title": "Why a GPU", "words": 240, "for": []},
        {"id": "beg.two-sides", "title": "Two sides: host and device", "words": 220, "for": []},
        {"id": "beg.rows", "title": "A row of numbered slots", "words": 270, "for": []},
        {"id": "beg.pointers", "title": "A note that says where", "words": 270, "for": []},
        {"id": "beg.kernel", "title": "The job card: a kernel", "words": 290, "for": []},
        {"id": "beg.teams", "title": "Teams and the whole shift", "words": 210, "for": []},
        {"id": "beg.launch", "title": "Ringing the bell", "words": 280, "for": []},
        {"id": "beg.who-am-i", "title": "Which one am I?", "words": 270, "for": []},
        {"id": "beg.own-place", "title": "Everyone finds a slot", "words": 290, "for": []},
        {"id": "beg.errors", "title": "When it goes wrong, and when it goes quiet", "words": 240, "for": []},
        {"id": "beg.recap", "title": "Recap", "words": 100, "for": []}
      ]
    },
    {
      "tier": "introductory",
      "sections": [
        {"id": "intro.first-kernel", "title": "A kernel that does a job", "words": 330, "for": ["cuda_intro_01", "cuda_intro_02"]},
        {"id": "intro.launching", "title": "The host does not wait", "words": 320, "for": ["cuda_intro_03", "cuda_intro_06"]},
        {"id": "intro.helpers", "title": "Small helpers for the hall", "words": 280, "for": ["cuda_intro_04", "cuda_intro_09"]},
        {"id": "intro.rounding-up", "title": "Enough teams for every letter", "words": 290, "for": ["cuda_intro_05"]},
        {"id": "intro.sizes", "title": "Sizes with three numbers", "words": 240, "for": ["cuda_intro_07"]},
        {"id": "intro.two-ways", "title": "Rows and columns", "words": 300, "for": ["cuda_intro_08"]},
        {"id": "intro.covering", "title": "Covering a whole sheet", "words": 270, "for": ["cuda_intro_10"]},
        {"id": "intro.recap", "title": "Recap", "words": 90, "for": []}
      ]
    },
    {
      "tier": "amateur",
      "sections": [
        {"id": "ama.bounds", "title": "Bo has no letter", "words": 290, "for": ["cuda_ama_07"]},
        {"id": "ama.several-rows", "title": "Reading from one row, writing to another", "words": 230, "for": ["cuda_ama_01"]},
        {"id": "ama.bytes", "title": "How big is that?", "words": 210, "for": []},
        {"id": "ama.device-memory", "title": "Hiring a row in the hall", "words": 300, "for": ["cuda_ama_02"]},
        {"id": "ama.copying", "title": "Down the stairs and up again", "words": 340, "for": ["cuda_ama_03", "cuda_ama_04", "cuda_ama_06"]},
        {"id": "ama.errors", "title": "The launch that never happened", "words": 310, "for": ["cuda_ama_05"]},
        {"id": "ama.whole-program", "title": "The whole night, start to finish", "words": 270, "for": []},
        {"id": "ama.unified", "title": "One row, two sides", "words": 240, "for": ["cuda_ama_09"]},
        {"id": "ama.in-place", "title": "Changing a row where it stands", "words": 240, "for": ["cuda_ama_08"]},
        {"id": "ama.columns", "title": "Which row, which slot", "words": 260, "for": ["cuda_ama_10"]},
        {"id": "ama.recap", "title": "Recap", "words": 100, "for": []}
      ]
    },
    {
      "tier": "intermediate",
      "sections": [
        {"id": "int.shared", "title": "A tub in the middle", "words": 320, "for": ["cuda_int_01"]},
        {"id": "int.barrier", "title": "Wait until everyone has put theirs in", "words": 310, "for": ["cuda_int_02"]},
        {"id": "int.constant", "title": "The notice board", "words": 280, "for": ["cuda_int_03", "cuda_int_04"]},
        {"id": "int.matmul", "title": "Orders times prices", "words": 340, "for": []},
        {"id": "int.tiles", "title": "A corner at a time", "words": 340, "for": ["cuda_int_05", "cuda_int_06"]},
        {"id": "int.dynamic", "title": "A tub to order", "words": 260, "for": ["cuda_int_07", "cuda_int_08"]},
        {"id": "int.banks", "title": "Thirty-two doors", "words": 300, "for": ["cuda_int_09"]},
        {"id": "int.strides", "title": "Fewer hands than letters", "words": 280, "for": ["cuda_int_10"]},
        {"id": "int.recap", "title": "Recap", "words": 90, "for": []}
      ]
    },
    {
      "tier": "experienced",
      "sections": [
        {"id": "exp.warps", "title": "The bench of thirty-two", "words": 290, "for": ["cuda_exp_01"]},
        {"id": "exp.coalescing", "title": "One trolley, eight letters", "words": 300, "for": ["cuda_exp_02"]},
        {"id": "exp.vectors", "title": "Several in one grab", "words": 260, "for": ["cuda_exp_10"]},
        {"id": "exp.streams", "title": "A second chute", "words": 300, "for": ["cuda_exp_03", "cuda_exp_04"]},
        {"id": "exp.async-copies", "title": "Carry on while it slides", "words": 290, "for": ["cuda_exp_05", "cuda_exp_06"]},
        {"id": "exp.occupancy", "title": "How full is the hall?", "words": 330, "for": ["cuda_exp_07", "cuda_exp_08"]},
        {"id": "exp.timing", "title": "The stopwatch on the wall", "words": 260, "for": ["cuda_exp_09"]},
        {"id": "exp.recap", "title": "Recap", "words": 90, "for": []}
      ]
    },
    {
      "tier": "master",
      "sections": [
        {"id": "mas.shuffles", "title": "Passing notes along the bench", "words": 300, "for": []},
        {"id": "mas.warp-sum", "title": "Thirty-two numbers, five passes", "words": 240, "for": ["cuda_mas_01"]},
        {"id": "mas.everyone", "title": "Everyone knows the answer", "words": 260, "for": ["cuda_mas_09", "cuda_mas_10"]},
        {"id": "mas.atomics", "title": "One counter on the wall", "words": 290, "for": ["cuda_mas_02"]},
        {"id": "mas.block-sum", "title": "A whole team in ten passes", "words": 280, "for": ["cuda_mas_03"]},
        {"id": "mas.half", "title": "Half the room", "words": 210, "for": ["cuda_mas_08"]},
        {"id": "mas.tensor-cores", "title": "The machine that does tiles", "words": 330, "for": ["cuda_mas_04", "cuda_mas_05"]},
        {"id": "mas.mma", "title": "Load, multiply, store", "words": 260, "for": ["cuda_mas_06"]},
        {"id": "mas.counting", "title": "Is it the sums or the stairs?", "words": 330, "for": ["cuda_mas_07"]},
        {"id": "mas.recap", "title": "Recap, and what this book left out", "words": 120, "for": []}
      ]
    }
  ]
}

The ten `cuda_beg_*` items and the exam need chapter 1 only. The same script proves that for all ten items.

### 4.2 C++ ideas beyond Introductory

`concepts.json` lets a core CUDA question lean on C++ up to Intermediate (`reach`). The book may not (B55). Only three such concepts occur in `assumes` of the 50 questions, and the book teaches each: `cpp:built-in-array` as `fixed-row` in `int.shared`, `cpp:row-major` as `row-after-row` in `intro.two-ways`, `cpp:element-type` as `angle-brackets` in `mas.tensor-cores`. Pointers and rows are concepts of the CUDA track itself, and chapter 1 teaches them from zero.

## 5. Half-truths, and what to say instead

Checked on 2026-12-26 against NVIDIA's own pages: **PG** the CUDA C++ Programming Guide 12.9 (section number), **RT** the CUDA Runtime API 12.9 (group), **PTX** the PTX ISA, **BP** the CUDA C++ Best Practices Guide. The technical reviewer (B51) reads each section against this table, in place of the C++ table.

| # | Often written | Say instead | Source |
|---|---|---|---|
| 1 | a GPU is faster than a CPU | for work that splits into many equal, independent pieces it can be; one GPU thread is usually slower than one CPU thread | PG 2.1; BP |
| 2 | a GPU thread is like a CPU thread | it is far cheaper to start, and it runs in a group of 32 | PG 5.1 |
| 3 | block 0 runs first | blocks run in any order, at the same time or one after the other | PG 3.2 |
| 4 | all threads of a launch run at the same moment | as many blocks as fit; the others wait for room | PG 3.2; 6.2.3 |
| 5 | `kernel<<<n, m>>>` means n threads | n blocks of m threads: n times m threads | PG 8.37 |
| 6 | after the launch line the work is done | the launch returns before the GPU is done; wait, or use a call that waits | PG 4.2.8.1 |
| 7 | a failed launch stops the program, or returns an error | a launch returns nothing; ask `cudaGetLastError()` right after it | PG 4.2.12 |
| 8 | `cudaGetLastError()` tells you whether the kernel worked | it gives the last error so far and clears it; errors from inside a kernel show up at a later call, such as a wait | PG 4.2.12; RT ERROR |
| 9 | `cudaMalloc` gives you zeros | what new memory holds is not set; clear it or fill it | RT MEMORY |
| 10 | `cudaMalloc` returns the pointer | it returns a status and writes the pointer to the address you pass | RT MEMORY |
| 11 | `cudaMemset(p, 1, bytes)` fills a row with ones | it sets each *byte*; good for 0, not for the number 1 in an `int` | RT MEMORY |
| 12 | reading a device pointer on the host gives an error message | it is undefined; most often the program crashes | PG 16.5.4 |
| 13 | writing past the end of a device row is caught | it is undefined, and often silent | PG 16.5.4 |
| 14 | `cudaMemcpy` always waits until the data has arrived | from the device to the host, yes; from ordinary host memory to the device it may return once the data is safely set aside | RT, API synchronization behavior |
| 15 | an `Async` copy never waits | with ordinary (pageable) memory it may; pin the memory | RT, API synchronization behavior |
| 16 | unified memory removes the copying | it removes the copy *lines*; the data still travels | PG 22 |
| 17 | with unified memory, both sides may use the row at any time | not on every system; where `concurrentManagedAccess` is 0, the host must stay away while a kernel runs. So wait first | PG 22.3.2.4.1 |
| 18 | shared memory is shared by all threads | by the threads of one block, for as long as that block lives | PG 8.2.3 |
| 19 | a `__shared__` row starts at 0, or can have start values | it cannot have start values, and holds nothing you can count on | PG 16.5.5.1 |
| 20 | `__syncthreads()` waits for all threads | for all threads of the same block | PG 8.6 |
| 21 | a barrier in an `if` waits for those who came | all threads of the block must meet it, or none; else the kernel may hang | PG 8.6 |
| 22 | local memory is fast because it is local | "local" means one thread owns it; it lies in device memory and is as slow as global memory | PG 6.3.2 |
| 23 | a variable in a kernel is always in a register | generally; the compiler may move it to local memory | PG 8.2 |
| 24 | constant memory is a separate fast chip | it lies in device memory and is cached; fast when the threads read the same place | PG 6.3.2 |
| 25 | the third number of a launch counts elements | bytes, for each block | PG 8.37 |
| 26 | two `extern __shared__` rows lie one behind the other | both start at the same address | PG 8.2.3 |
| 27 | a bank conflict spoils the result | it only takes more rounds | PG 6.3.2 |
| 28 | the 32 threads of a warp always move in step | they usually do; since Volta they may drift apart, so a result may never depend on it | PG 5.1 |
| 29 | an `if` in a kernel is always slow | it costs extra when lanes of one warp take different roads | PG 5.1 |
| 30 | global memory is read one number at a time | in aligned pieces of 32, 64 or 128 bytes | PG 6.3.2 |
| 31 | two streams run at the same time | they may; nothing about their order is certain unless you ask for it | PG 4.2.8.5 |
| 32 | without a stream, a launch has no stream | it goes into the default stream, which waits for other streams unless the program was compiled another way | PG 4.2.8.5.2 |
| 33 | `cudaDeviceSynchronize()` waits for the last launch | for all work on the device, in all streams | RT DEVICE |
| 34 | more occupancy means more speed | up to a point; too little hurts, more than enough does not help | BP, occupancy |
| 35 | `cudaOccupancyMaxPotentialBlockSize` finds the fastest block size | it suggests one that could keep the most warps on the GPU; measure | PG 6.2.3.1; RT HIGHLEVEL |
| 36 | pin all your host memory, it is faster | it is scarce, and pinning is slow; too much hurts the whole system | BP, pinned memory |
| 37 | `__shfl_down_sync` gives 0 at the end of the warp | a lane whose source is out of range gets its own value back | PTX `shfl.sync` |
| 38 | the mask picks who receives a value | it names all lanes that take part; each of them must make the call, and reading from a lane outside the mask is undefined | PTX `shfl.sync`; PG 8.22 |
| 39 | atomics put threads in order | each change is whole; the order is not fixed, so a `float` sum can differ in its last digits from run to run | PG 5.1; 8.14.1 |
| 40 | `total[0] += 1` is safe, it is one line | it is a read, a sum and a write; changes get lost | PG 5.1; 8.14 |
| 41 | a fragment is a 16 x 16 array you can index | which thread holds which element is not specified; load, store and fill it whole | PG 8.24.1 |
| 42 | `mma_sync` multiplies two tiles | it multiplies and *adds* a third one | PG 8.24 |
| 43 | `std::cout` works in a kernel | use `printf`; CUDA gives kernels no `std::cout` | PG 8.35 |
| 44 | nvcc compiles everything for the GPU | it splits the file; the host part goes to your ordinary C++ compiler | nvcc guide, 12.9 |
| 45 | `n * n * n` in `double flops = ...` is worked out in `double` | the type of the sum decides, not the type of the box: three `int`s are multiplied as `int` | C++17, usual arithmetic conversions; the reader knows it from `cpp:intro.division` |

Two notes for writers. The guide tells programmers that they can ignore the SIMT behaviour "for correctness" as long as they take care of divergence for speed, so chapters 1 to 3 never mention warps. And old tutorials use `__shfl_down` without `_sync`; it is deprecated since CUDA 9.0 (PG 8.22), and gone for the GPUs of this book.

## 6. Glossary

The rules are B20-B28. 92 entries, one part file per chapter: beg 20, intro 12, ama 17, int 13, exp 14, mas 16. The 17 entries of today's `glossary/cuda/beg.md` keep their ids, titles and aliases, because the beginner tier and the cards that already ship use them; section 9.3 says what changes in them.

"Also" lists the concepts that an entry covers. `x @ s` means that concept x is taught later, in section s.

| Section | Entries |
|---|---|
| `beg.why-gpu` | 4: cpu-gpu, cuda, thread, same-code |
| `beg.two-sides` | 1: host-device |
| `beg.rows` | 1: data-row (also last-place) |
| `beg.pointers` | 1: pointer |
| `beg.kernel` | 2: kernel, global |
| `beg.teams` | 2: block, grid |
| `beg.launch` | 1: launch-read |
| `beg.who-am-i` | 4: block-index, thread-index, block-size, component |
| `beg.own-place` | 2: global-index, task-words |
| `beg.errors` | 2: nvcc, silent-failure |
| `intro.first-kernel` | 3: kernel-parameter, grid-size, no-order |
| `intro.launching` | 3: async-launch, device-sync, error-status (also error-text @ ama.errors) |
| `intro.helpers` | 1: device-function (also host-device-function) |
| `intro.rounding-up` | 1: ceiling-division (also grid-cover, image-cover @ intro.covering) |
| `intro.sizes` | 2: dim3 (also dim3-variable), block-limit |
| `intro.two-ways` | 2: two-dim-index, row-after-row (also row-from-index @ ama.columns) |
| `ama.bounds` | 2: bounds-check, early-return |
| `ama.several-rows` | 1: const-pointer |
| `ama.bytes` | 2: byte (also byte-count), unsigned-int |
| `ama.device-memory` | 3: device-memory, device-alloc (also out-address), cuda-free |
| `ama.copying` | 2: device-copy, device-memset |
| `ama.errors` | 2: launch-error, cerr |
| `ama.whole-program` | 1: five-steps (also side-names, cuda-runtime) |
| `ama.unified` | 1: unified-memory |
| `ama.in-place` | 2: in-place, float-max (also relu) |
| `ama.columns` | 1: column-bias |
| `int.shared` | 2: shared-memory (also fixed-row), memory-kinds |
| `int.barrier` | 1: barrier |
| `int.constant` | 2: constant-memory (also file-scope), symbol-copy |
| `int.matmul` | 2: two-dim-array, matmul |
| `int.tiles` | 1: tiled-matmul |
| `int.dynamic` | 1: dynamic-shared |
| `int.banks` | 3: warp, bank-conflict, transpose |
| `int.strides` | 1: grid-stride |
| `exp.warps` | 2: lane, divergence |
| `exp.coalescing` | 1: coalescing (also memory-transaction) |
| `exp.vectors` | 2: vector-load, reinterpret-cast |
| `exp.streams` | 2: stream (also stream-create, launch-stream), stream-zero |
| `exp.async-copies` | 2: async-copy, pinned-memory |
| `exp.occupancy` | 4: occupancy (also block-size-helper), multiprocessor, register, launch-bounds |
| `exp.timing` | 1: event |
| `mas.shuffles` | 2: lane-shuffle (also shuffle-down, shuffle-xor @ mas.everyone, lane-broadcast @ mas.everyone), mask-argument |
| `mas.warp-sum` | 1: shuffle-reduction |
| `mas.atomics` | 3: atomic, lost-update, one-per-block |
| `mas.block-sum` | 1: tree-reduction |
| `mas.half` | 1: half-precision |
| `mas.tensor-cores` | 3: tensor-core, wmma-fragment (also fragment-type, accumulator-fragment, fill-fragment), angle-brackets |
| `mas.mma` | 1: mma-sync (also tile-load-store) |
| `mas.counting` | 4: flop, integer-overflow, work-per-byte, profiling |
| `intro.covering`, `mas.everyone` | 0: their ideas extend earlier entries |

- CU14. An example on a card compiles like a block (section 7), says in its first comment which side it is on if both could be meant, and never states what a GPU gave.
- CU15. `common_words` in `book.json` holds everyday words that are also terms: `launch`, `event`, `register`, `stream`. Not on the list, on purpose: block, grid, thread, kernel, lane, warp. Those wait for their home section.

## 7. What the code gate must do for this track

`tests/book_gate.py` proves C++ blocks by running them. Here nothing can run on a GPU, so the proof has two halves: **nvcc says the code is CUDA, and a stand-in on the CPU says the numbers are right.** Neither is a GPU run, and the page must not claim one.

| id | Requirement |
|---|---|
| CU16 | **Kinds.** ` ```cuda host`: inside `void _q() {}` on the host. ` ```cuda kernel`: inside `__global__ void _q() {}`. ` ```cuda item`: at namespace scope. ` ```cuda program`: as written. `danger`, `error="phrase"`, `warn=`, `uses=`, `id=` and `given` as in B40 and B41. `danger` is compiled as a kernel body unless the code holds a launch or `cuda...(` call. |
| CU17 | **nvcc 12.9** (`nvcc129u1` on Compiler Explorer, the same version in the CI job `cuda`) with the question gate's flags, the same headers (`cuda_runtime.h`, `cuda_fp16.h`, `mma.h`) and `-Werror all-warnings,cross-execution-space-call -diag-suppress 177,550` (177 and 550: a variable that is declared or set and never used, as in most small blocks). Tried on the file of section 8. Every block, card, cell key and accept, `fixed:` line and marked option compiles. Every `error=` block fails with its phrase. Messages in an anatomy come from the gate's log. |
| CU18 | **The CPU stand-in.** `tests/beginner_gate.py` (class `Cuda`) has one already: a launch is a loop over blocks and threads, in x only, with `atomicAdd`. The book needs more: `dim3` launches in x, y and z; `__shared__` (one row per block, filled with a pattern, not with 0); the third launch number; `__syncthreads()`; `atomicMax`; the shuffles; `cudaMalloc`, `cudaMemcpy`, `cudaMemset`, `cudaFree`, `cudaMallocManaged` over ordinary memory that starts filled with a pattern. One `std::thread` per CUDA thread of a block, with a `std::barrier`, does all of it. |
| CU19 | **Order.** The stand-in runs each launch three times: blocks forwards, backwards, and shuffled with a fixed seed. A `predict` or a scene whose numbers differ between the runs is an error (CU5). |
| CU20 | **What is compared.** `predict`: the option marked `(x)`, or the `answer`, against a variable or a slot. The item names it: `holds: mail[3]` (a new line, not shown to the reader). A `scene` with `follows=` is compared as in B49. Tensor cores, streams, events and occupancy have no stand-in: such questions ask for an idea, or a number worked out from the text, and say `because: idea`. The gate counts them for the reviewer. |
| CU21 | **Cells.** CudaEngine grades; `output:` is refused in this book; `says:` tells the reader what the line does. The page's first cell says: "This page reads your code. It does not run it: that would take a GPU. NVIDIA's compiler has checked our own version." In chapters `beg` and `intro`, B48 holds (a `miss`, and a `coach` or a `reject` text for each likely slip). |
| CU22 | **Wrong results.** `spot` with `because: wrong result` runs both versions on the stand-in and compares the rows. A race has no fixed result, so it is `because: danger`: both versions compile, and the reviewer signs for the reason. |
| CU23 | **Leaks.** `answer_leak.mjs --track cuda` reads the CUDA book and glossary as it reads the C++ ones, against the `cuda`, `hip` and `cpp` banks and the ten beginner items, with near copies against CUDA keys of 14 tokens or more. The exam of B34 is `beginner/cuda/exam.json`. |
| CU24 | **Lints.** No `output` fence, no `screen`, no `output:` line; no "prints" in the title of a question; no `<<<` before `beg.launch` except in the welcome page's picture. |

If somebody records a run on a real GPU later, an `output` fence may come in with `from="<card>, CUDA <version>, <date>"`, and the page shows that line under it. Until then CU4 holds without exception.

## 8. Cell keys and tight shapes, measured

One file, so that it can be compiled as it stands. Each key under `// KEY` is graded right by CudaEngine as its own question, fails without its last sign, passes **no** question of the `cuda`, `hip` and `cpp` banks and not `cuda_beg_10`, and stays under the near-copy bar together with its given lines. Highest score among the cells: 0.846 (`a-clean-start`). The `shape` parts are the wording to use where a section teaches something close to a question. None of the names is reserved.

A writer who changes a key measures it again. The lines around a key are the `ctx` and `given` of the cell.

```cuda-check
#include <cuda_runtime.h>
#include <cuda_fp16.h>
#include <mma.h>
#include <iostream>
using namespace nvcuda;

// beg.rows: cell fourth-slot
namespace fourth_slot {
void _q(int* mail) {
    // KEY
    mail[3] = 7;
}
}
// beg.kernel: cell day-off
namespace day_off {
__global__ void day_off() {}
}
// beg.launch: cell ring-the-bell
namespace ring_the_bell {
__global__ void sort_mail(int* mail) {}
void _q(int* mail) {
    // KEY
    sort_mail<<<6, 40>>>(mail);
}
}
// beg.who-am-i: cell which-table
namespace which_table {
__global__ void _q() {
    // KEY
    int my_team = blockIdx.x;
}
}
// beg.own-place: cell own-slot
namespace own_slot {
__global__ void _q() {
    int skip = blockIdx.x * blockDim.x;
    // KEY
    int mine = skip + threadIdx.x;
}
}
// intro.first-kernel: cell add-fee
namespace add_fee {
__global__ void _q(int* coins) {
    int skip = blockIdx.x * blockDim.x;
    int mine = skip + threadIdx.x;
    // KEY
    coins[mine] += 3;
}
}
// intro.launching: cell wait-for-them
namespace wait_for_them {
__global__ void sort_mail(int* mail) {}
void _q(int* mail) {
    // KEY
    sort_mail<<<6, 40>>>(mail);
    cudaDeviceSynchronize();
}
}
// intro.helpers: cell in-grams
namespace in_grams {
__device__ int in_grams(int kilos) { return kilos * 1000; }
}
// intro.rounding-up: cell sacks
namespace sacks {
void _q(int letters) {
    // KEY
    int sacks = (letters + 499) / 500;
}
}
// intro.sizes: cell three-floors
namespace three_floors {
void _q() {
    // KEY
    dim3 hall(5, 3, 2);
}
}
// intro.two-ways: cell one-row-down
namespace one_row_down {
__global__ void _q(int w) {
    int x = threadIdx.x;
    int y = threadIdx.y;
    // KEY
    int under = (y + 1) * w + x;
}
}
// ama.bounds: cell send-bo-home
namespace send_bo_home {
__global__ void _q(int* mail, int count) {
    int skip = blockIdx.x * blockDim.x;
    int mine = skip + threadIdx.x;
    // KEY
    if (mine >= count) return;
}
}
// ama.several-rows: cell only-look
namespace only_look {
__global__ void weigh(const int* mail, int* grams) {}
}
// ama.bytes: cell room-for-doubles
namespace room_for_doubles {
void _q() {
    // KEY
    int bytes = 300 * sizeof(double);
}
}
// ama.device-memory: cell room-for-mail
namespace room_for_mail {
void _q() {
    int* d_mail;
    int bytes = 500 * sizeof(int);
    // KEY
    cudaMalloc(&d_mail, bytes);
}
}
// ama.copying: cell up-the-stairs
namespace up_the_stairs {
void _q(int* h_mail, const int* d_mail, int bytes) {
    // KEY
    cudaMemcpy(h_mail, d_mail, bytes, cudaMemcpyDeviceToHost);
}
}
// ama.errors: cell say-so
namespace say_so {
void _q(cudaError_t state) {
    // KEY
    if (state != cudaSuccess) { std::cerr << "no room\n"; }
}
}
// ama.unified: cell one-key
namespace one_key {
void _q() {
    int* mail;
    int bytes = 40 * sizeof(int);
    // KEY
    cudaMallocManaged(&mail, bytes);
}
}
// ama.in-place: cell heavy-sacks
namespace heavy_sacks {
__global__ void _q(float* sack, int mine) {
    // KEY
    sack[mine] = fminf(sack[mine], 20.0f);
}
}
// ama.columns: cell which-row
namespace which_row {
__global__ void _q(int slot) {
    // KEY
    int my_row = slot / 12;
}
}
// int.shared: cell a-tub
namespace a_tub {
__global__ void _q() {
    // KEY
    __shared__ int tub[64];
}
}
// int.barrier: cell then-look
namespace then_look {
__global__ void _q() {
    __shared__ int tub[64];
    tub[threadIdx.x] = blockIdx.x;
    // KEY
    __syncthreads();
    int first = tub[0];
}
}
// int.constant: cell pin-it-up
namespace pin_it_up {
__constant__ int rates[5];
void _q() {
    int h_rates[5] = {1, 2, 4, 7, 9};
    // KEY
    cudaMemcpyToSymbol(rates, h_rates, sizeof(h_rates));
}
}
// int.matmul: cell one-more-pair
namespace one_more_pair {
__global__ void _q(int r, int c, int j) {
    __shared__ int price[4][3];
    __shared__ int count[3][4];
    int bill = 0;
    // KEY
    bill += price[r][j] * count[j][c];
}
}
// int.tiles: cell next-tile
namespace next_tile {
__global__ void _q(int t, int px) {
    // KEY
    int column = t * 8 + px;
}
}
// int.dynamic: cell tub-by-order
namespace tub_by_order {
__global__ void tally(int* mail) {}
void _q(int* mail) {
    // KEY
    tally<<<30, 128, 128 * sizeof(int)>>>(mail);
}
}
// int.banks: cell spare-column
namespace spare_column {
__global__ void _q() {
    // KEY
    __shared__ int sheet[8][9];
}
}
// int.strides: cell big-steps
namespace big_steps {
__global__ void _q() {
    // KEY
    int step = blockDim.x * gridDim.x;
}
}
// exp.warps: cell end-of-the-bench
namespace end_of_the_bench {
__global__ void _q() {
    // KEY
    bool last = threadIdx.x % 32 == 31;
}
}
// exp.vectors: cell two-by-two
namespace two_by_two {
__global__ void _q(const int* mail) {
    // KEY
    int2 pair = reinterpret_cast<const int2*>(mail)[4];
}
}
// exp.streams: cell wait-for-one
namespace wait_for_one {
void _q(cudaStream_t returns) {
    // KEY
    cudaStreamSynchronize(returns);
}
}
// exp.async-copies: cell down-the-chute
namespace down_the_chute {
void _q(int* d_next, const int* h_next, int bytes, cudaStream_t inbound) {
    // KEY
    cudaMemcpyAsync(d_next, h_next, bytes, cudaMemcpyHostToDevice, inbound);
}
}
// exp.occupancy: cell small-tables
namespace small_tables {
__global__ void __launch_bounds__(128) tidy() {}
}
// exp.timing: cell stop-the-watch
namespace stop_the_watch {
void _q(cudaEvent_t done) {
    // KEY
    cudaEventRecord(done);
    cudaEventSynchronize(done);
}
}
// mas.shuffles: cell ask-the-next
namespace ask_the_next {
__device__ void _q(int grams) {
    // KEY
    int next = __shfl_down_sync(0xffffffff, grams, 1);
}
}
// mas.everyone: cell lane-five
namespace lane_five {
__device__ void _q(int grams) {
    // KEY
    int told = __shfl_sync(0xffffffff, grams, 5);
}
}
// mas.atomics: cell click
namespace click {
__global__ void _q(int* bins) {
    // KEY
    atomicAdd(&bins[3], 2);
}
}
// mas.half: cell back-to-full
namespace back_to_full {
__global__ void _q(__half tiny) {
    // KEY
    float grams = __half2float(tiny);
}
}
// mas.tensor-cores: cell a-clean-start
namespace a_clean_start {
__global__ void _q() {
    wmma::fragment<wmma::accumulator, 16, 16, 16, half> sums;
    // KEY
    wmma::fill_fragment(sums, 1.0f);
}
}
// mas.mma: cell write-it-down
namespace write_it_down {
__global__ void _q(float* out_tile) {
    wmma::fragment<wmma::accumulator, 16, 16, 16, float> sums;
    // KEY
    wmma::store_matrix_sync(out_tile, sums, 16, wmma::mem_row_major);
}
}
// mas.counting: cell big-table
namespace big_table {
void _q(int n) {
    // KEY
    double bytes = 8.0 * n * n;
}
}
// intro.first-kernel: shape b1
namespace b1 {
__global__ void add_fee(int* coins, int fee) {
    int skip = blockIdx.x * blockDim.x;
    int mine = skip + threadIdx.x;
    coins[mine] += fee;
}
}
// intro.launching: shape b2
namespace b2 {
__global__ void sort_mail(int* mail) {}
void _q(int* mail) {
    sort_mail<<<6, 40>>>(mail);
    cudaError_t state =
        cudaDeviceSynchronize();
}
}
// intro.helpers: shape b3
namespace b3 {
__host__ __device__
int later(int a, int b) {
    return a > b ? a : b;
}
}
// intro.rounding-up: shape b4
namespace b4 {
void _q() {
    int letters = 1000;
    int places = 40;
    int teams =
        (letters + places - 1) / places;
}
}
// intro.two-ways: shape b5
namespace b5 {
__global__ void ink(int* sheet, int w) {
    int left = blockIdx.x * blockDim.x;
    int x = left + threadIdx.x;
    int top = blockIdx.y * blockDim.y;
    int y = top + threadIdx.y;
    sheet[y * w + x] = 1;
}
}
// intro.covering: shape b6
namespace b6 {
__global__ void ink(int* sheet, int w) {}
void _q(int* sheet) {
    dim3 team(8, 8);
    int across = (100 + 7) / 8;
    int down = (60 + 7) / 8;
    dim3 hall(across, down);
    ink<<<hall, team>>>(sheet, 100);
}
}
// ama.bounds: shape b7
namespace b7 {
__global__ void postmark(int* mail, int count) {
    int skip = blockIdx.x * blockDim.x;
    int mine = skip + threadIdx.x;
    if (mine < count) {
        mail[mine] = 1;
    }
}
}
// ama.several-rows: shape b8
namespace b8 {
__global__ void what_is_left(
    const int* paid, const int* price,
    int* left, int count) {
    int skip = blockIdx.x * blockDim.x;
    int mine = skip + threadIdx.x;
    if (mine < count) {
        left[mine] = paid[mine] - price[mine];
    }
}
}
// ama.whole-program: shape b9
namespace b9 {
__global__ void postmark(int* mail, int count) {
    int skip = blockIdx.x * blockDim.x;
    int mine = skip + threadIdx.x;
    if (mine < count) { mail[mine] += 1; }
}

void night() {
    int h_mail[100] = {};
    int bytes = 100 * sizeof(int);
    int* d_mail;
    cudaMalloc(&d_mail, bytes);
    cudaMemcpy(d_mail, h_mail, bytes,
               cudaMemcpyHostToDevice);
    postmark<<<3, 40>>>(d_mail, 100);
    cudaMemcpy(h_mail, d_mail, bytes,
               cudaMemcpyDeviceToHost);
    cudaFree(d_mail);
    std::cout << h_mail[99] << '\n';
}
}
// int.barrier: shape b10
namespace b10 {
__global__ void swap_ends(int* mail) {
    __shared__ int tub[64];
    int skip = blockIdx.x * blockDim.x;
    int place = threadIdx.x;
    tub[place] = mail[skip + place];
    __syncthreads();
    mail[skip + place] = tub[63 - place];
}
}
// int.matmul: shape b11
namespace b11 {
__global__ void _q(int r, int c) {
    __shared__ int count[4][3];
    __shared__ int price[3][4];
    int bill = 0;
    for (int j = 0; j < 3; ++j) {
        bill += count[r][j] * price[j][c];
    }
}
}
// int.tiles: shape b12
namespace b12 {
__global__ void _q(const int* A, const int* B, int n, int r, int c, int t) {
    __shared__ int left[8][8];
    __shared__ int right[8][8];
    int px = threadIdx.x;
    int py = threadIdx.y;
    int across = t * 8 + px;
    int down = t * 8 + py;
    left[py][px] = A[r * n + across];
    right[py][px] = B[down * n + c];
}
}
// int.dynamic: shape b13
namespace b13 {
__global__ void _q() {
    extern __shared__ int tub[];
}
}
// int.strides: shape b14
namespace b14 {
__global__ void _q(int* mail, int count) {
    int step = blockDim.x * gridDim.x;
    int skip = blockIdx.x * blockDim.x;
    int k = skip + threadIdx.x;
    while (k < count) {
        mail[k] = 1;
        k += step;
    }
}
}
// exp.coalescing: shape b15
namespace b15 {
__global__ void _q(int y, int w) {
    int along = y * w + threadIdx.x;
    int down = threadIdx.x * w + y;
}
}
// exp.streams: shape b16
namespace b16 {
__global__ void postmark(int* mail, int count) {}
void _q(int* mail) {
    cudaStream_t inbound;
    cudaStreamCreate(&inbound);
    postmark<<<4, 64, 0, inbound>>>(mail, 256);
    cudaStreamSynchronize(inbound);
    cudaStreamDestroy(inbound);
}
}
// exp.async-copies: shape b17
namespace b17 {
void _q(int* d_next, int bytes, cudaStream_t inbound) {
    int* h_next;
    cudaMallocHost(&h_next, bytes);
    cudaMemcpyAsync(d_next, h_next, bytes,
        cudaMemcpyHostToDevice, inbound);
}
}
// exp.occupancy: shape b18
namespace b18 {
__global__ void postmark(int* mail, int count) {}
void _q() {
    int teams = 0;
    int places = 0;
    cudaOccupancyMaxPotentialBlockSize(
        &teams, &places, postmark, 0, 128);
}
}
// exp.timing: shape b19
namespace b19 {
__global__ void postmark(int* mail, int count) {}
void _q(int* mail) {
    cudaEvent_t bell, done;
    cudaEventCreate(&bell);
    cudaEventCreate(&done);
    cudaEventRecord(bell);
    postmark<<<4, 64>>>(mail, 256);
    cudaEventRecord(done);
    cudaEventSynchronize(done);
    float took[3];
    cudaEventElapsedTime(&took[0], bell, done);
}
}
// mas.warp-sum: shape b20
namespace b20 {
__device__ int _q(int grams) {
    for (int d = 16; d > 0; d /= 2) {
        int other = __shfl_down_sync(
            0xffffffff, grams, d);
        grams = grams + other;
    }
    return grams;
}
}
// mas.everyone: shape b21
namespace b21 {
__device__ int _q(int grams) {
    for (int d = 16; d > 0; d /= 2) {
        grams += __shfl_xor_sync(
            0xffffffff, grams, d);
    }
    return grams;
}
}
// mas.atomics: shape b22
namespace b22 {
__global__ void _q(int* record, int best_here) {
    if (threadIdx.x == 0) {
        atomicMax(record, best_here);
    }
}
}
// mas.block-sum: shape b23
namespace b23 {
__global__ void _q() {
    extern __shared__ int tub[];
    unsigned int half_way = blockDim.x / 2;
    while (half_way > 0) {
        if (threadIdx.x < half_way) {
            int far = threadIdx.x + half_way;
            tub[threadIdx.x] += tub[far];
        }
        __syncthreads();
        half_way /= 2;
    }
}
}
// mas.tensor-cores: shape b24
namespace b24 {
__global__ void _q() {
    wmma::fragment<wmma::matrix_b,
        16, 16, 16, half,
        wmma::col_major> right;
}
}
// mas.tensor-cores: shape b25
namespace b25 {
__global__ void _q() {
    wmma::fragment<wmma::accumulator,
        16, 16, 16, half> sums;
}
}
// mas.mma: shape b26
namespace b26 {
__global__ void _q(const half* a_tile, const half* b_tile, half* out_tile) {
    wmma::fragment<wmma::matrix_a, 16, 16, 16, half, wmma::row_major> left;
    wmma::fragment<wmma::matrix_b, 16, 16, 16, half, wmma::row_major> right;
    wmma::fragment<wmma::accumulator, 16, 16, 16, half> sums, next;
    wmma::fill_fragment(sums, 0.0f);
    wmma::load_matrix_sync(left, a_tile, 16);
    wmma::load_matrix_sync(right, b_tile, 16);
    wmma::mma_sync(next, left, right, sums);
    wmma::store_matrix_sync(out_tile, next, 16,
        wmma::mem_row_major);
}
}
// mas.counting: shape b27
namespace b27 {
void _q(int n) {
    double kilos = 0.5 * n * n;
}
}
```

**Compiled:** the file above, as committed, with nvcc 12.9.1 (`nvcc129u1` on Compiler Explorer) and the flags of CU17: no error and no warning. That proves that it is CUDA. It does not prove that a slot holds what a section will say; that is the work of CU18.

## 9. Data files, ready to use

**`build.py` does not take these files yet, so they are here and not in `src/content`.** I put them in place in a trial and ran the build. What stood in the way, and what is left to do, is in 9.3. The headings are the paths.

### 9.1 `src/content/books/cuda/book.json`

```json
{
  "title": "The CUDA book",
  "final": false,
  "common_words": ["launch", "event", "register", "stream"],
  "chapters": [
    {
      "tier": "beginner",
      "sections": [
        {"id": "beg.why-gpu", "title": "Why a GPU", "words": 240, "for": []},
        {"id": "beg.two-sides", "title": "Two sides: host and device", "words": 220, "for": []},
        {"id": "beg.rows", "title": "A row of numbered slots", "words": 270, "for": []},
        {"id": "beg.pointers", "title": "A note that says where", "words": 270, "for": []},
        {"id": "beg.kernel", "title": "The job card: a kernel", "words": 290, "for": []},
        {"id": "beg.teams", "title": "Teams and the whole shift", "words": 210, "for": []},
        {"id": "beg.launch", "title": "Ringing the bell", "words": 280, "for": []},
        {"id": "beg.who-am-i", "title": "Which one am I?", "words": 270, "for": []},
        {"id": "beg.own-place", "title": "Everyone finds a slot", "words": 290, "for": []},
        {"id": "beg.errors", "title": "When it goes wrong, and when it goes quiet", "words": 240, "for": []},
        {"id": "beg.recap", "title": "Recap", "words": 100, "for": []}
      ]
    },
    {
      "tier": "introductory",
      "sections": [
        {"id": "intro.first-kernel", "title": "A kernel that does a job", "words": 330, "for": ["cuda_intro_01", "cuda_intro_02"]},
        {"id": "intro.launching", "title": "The host does not wait", "words": 320, "for": ["cuda_intro_03", "cuda_intro_06"]},
        {"id": "intro.helpers", "title": "Small helpers for the hall", "words": 280, "for": ["cuda_intro_04", "cuda_intro_09"]},
        {"id": "intro.rounding-up", "title": "Enough teams for every letter", "words": 290, "for": ["cuda_intro_05"]},
        {"id": "intro.sizes", "title": "Sizes with three numbers", "words": 240, "for": ["cuda_intro_07"]},
        {"id": "intro.two-ways", "title": "Rows and columns", "words": 300, "for": ["cuda_intro_08"]},
        {"id": "intro.covering", "title": "Covering a whole sheet", "words": 270, "for": ["cuda_intro_10"]},
        {"id": "intro.recap", "title": "Recap", "words": 90, "for": []}
      ]
    },
    {
      "tier": "amateur",
      "sections": [
        {"id": "ama.bounds", "title": "Bo has no letter", "words": 290, "for": ["cuda_ama_07"]},
        {"id": "ama.several-rows", "title": "Reading from one row, writing to another", "words": 230, "for": ["cuda_ama_01"]},
        {"id": "ama.bytes", "title": "How big is that?", "words": 210, "for": []},
        {"id": "ama.device-memory", "title": "Hiring a row in the hall", "words": 300, "for": ["cuda_ama_02"]},
        {"id": "ama.copying", "title": "Down the stairs and up again", "words": 340, "for": ["cuda_ama_03", "cuda_ama_04", "cuda_ama_06"]},
        {"id": "ama.errors", "title": "The launch that never happened", "words": 310, "for": ["cuda_ama_05"]},
        {"id": "ama.whole-program", "title": "The whole night, start to finish", "words": 270, "for": []},
        {"id": "ama.unified", "title": "One row, two sides", "words": 240, "for": ["cuda_ama_09"]},
        {"id": "ama.in-place", "title": "Changing a row where it stands", "words": 240, "for": ["cuda_ama_08"]},
        {"id": "ama.columns", "title": "Which row, which slot", "words": 260, "for": ["cuda_ama_10"]},
        {"id": "ama.recap", "title": "Recap", "words": 100, "for": []}
      ]
    },
    {
      "tier": "intermediate",
      "sections": [
        {"id": "int.shared", "title": "A tub in the middle", "words": 320, "for": ["cuda_int_01"]},
        {"id": "int.barrier", "title": "Wait until everyone has put theirs in", "words": 310, "for": ["cuda_int_02"]},
        {"id": "int.constant", "title": "The notice board", "words": 280, "for": ["cuda_int_03", "cuda_int_04"]},
        {"id": "int.matmul", "title": "Orders times prices", "words": 340, "for": []},
        {"id": "int.tiles", "title": "A corner at a time", "words": 340, "for": ["cuda_int_05", "cuda_int_06"]},
        {"id": "int.dynamic", "title": "A tub to order", "words": 260, "for": ["cuda_int_07", "cuda_int_08"]},
        {"id": "int.banks", "title": "Thirty-two doors", "words": 300, "for": ["cuda_int_09"]},
        {"id": "int.strides", "title": "Fewer hands than letters", "words": 280, "for": ["cuda_int_10"]},
        {"id": "int.recap", "title": "Recap", "words": 90, "for": []}
      ]
    },
    {
      "tier": "experienced",
      "sections": [
        {"id": "exp.warps", "title": "The bench of thirty-two", "words": 290, "for": ["cuda_exp_01"]},
        {"id": "exp.coalescing", "title": "One trolley, eight letters", "words": 300, "for": ["cuda_exp_02"]},
        {"id": "exp.vectors", "title": "Several in one grab", "words": 260, "for": ["cuda_exp_10"]},
        {"id": "exp.streams", "title": "A second chute", "words": 300, "for": ["cuda_exp_03", "cuda_exp_04"]},
        {"id": "exp.async-copies", "title": "Carry on while it slides", "words": 290, "for": ["cuda_exp_05", "cuda_exp_06"]},
        {"id": "exp.occupancy", "title": "How full is the hall?", "words": 330, "for": ["cuda_exp_07", "cuda_exp_08"]},
        {"id": "exp.timing", "title": "The stopwatch on the wall", "words": 260, "for": ["cuda_exp_09"]},
        {"id": "exp.recap", "title": "Recap", "words": 90, "for": []}
      ]
    },
    {
      "tier": "master",
      "sections": [
        {"id": "mas.shuffles", "title": "Passing notes along the bench", "words": 300, "for": []},
        {"id": "mas.warp-sum", "title": "Thirty-two numbers, five passes", "words": 240, "for": ["cuda_mas_01"]},
        {"id": "mas.everyone", "title": "Everyone knows the answer", "words": 260, "for": ["cuda_mas_09", "cuda_mas_10"]},
        {"id": "mas.atomics", "title": "One counter on the wall", "words": 290, "for": ["cuda_mas_02"]},
        {"id": "mas.block-sum", "title": "A whole team in ten passes", "words": 280, "for": ["cuda_mas_03"]},
        {"id": "mas.half", "title": "Half the room", "words": 210, "for": ["cuda_mas_08"]},
        {"id": "mas.tensor-cores", "title": "The machine that does tiles", "words": 330, "for": ["cuda_mas_04", "cuda_mas_05"]},
        {"id": "mas.mma", "title": "Load, multiply, store", "words": 260, "for": ["cuda_mas_06"]},
        {"id": "mas.counting", "title": "Is it the sums or the stairs?", "words": 330, "for": ["cuda_mas_07"]},
        {"id": "mas.recap", "title": "Recap, and what this book left out", "words": 120, "for": []}
      ]
    }
  ]
}
```

### 9.2 `src/content/glossary/cuda/terms.json`

```json
{
 "beg.why-gpu": {
  "cpu-gpu": [],
  "cuda": [],
  "thread": [],
  "same-code": []
 },
 "beg.two-sides": {
  "host-device": []
 },
 "beg.rows": {
  "data-row": ["last-place"]
 },
 "beg.pointers": {
  "pointer": []
 },
 "beg.kernel": {
  "kernel": [],
  "global": []
 },
 "beg.teams": {
  "block": [],
  "grid": []
 },
 "beg.launch": {
  "launch-read": []
 },
 "beg.who-am-i": {
  "block-index": [],
  "thread-index": [],
  "block-size": [],
  "component": []
 },
 "beg.own-place": {
  "global-index": [],
  "task-words": []
 },
 "beg.errors": {
  "nvcc": [],
  "silent-failure": []
 },
 "intro.first-kernel": {
  "kernel-parameter": [],
  "grid-size": [],
  "no-order": []
 },
 "intro.launching": {
  "async-launch": [],
  "device-sync": [],
  "error-status": ["error-text @ ama.errors"]
 },
 "intro.helpers": {
  "device-function": ["host-device-function"]
 },
 "intro.rounding-up": {
  "ceiling-division": ["grid-cover", "image-cover @ intro.covering"]
 },
 "intro.sizes": {
  "dim3": ["dim3-variable"],
  "block-limit": []
 },
 "intro.two-ways": {
  "two-dim-index": [],
  "row-after-row": ["row-from-index @ ama.columns"]
 },
 "ama.bounds": {
  "bounds-check": [],
  "early-return": []
 },
 "ama.several-rows": {
  "const-pointer": []
 },
 "ama.bytes": {
  "byte": ["byte-count"],
  "unsigned-int": []
 },
 "ama.device-memory": {
  "device-memory": [],
  "device-alloc": ["out-address"],
  "cuda-free": []
 },
 "ama.copying": {
  "device-copy": [],
  "device-memset": []
 },
 "ama.errors": {
  "launch-error": [],
  "cerr": []
 },
 "ama.whole-program": {
  "five-steps": ["side-names", "cuda-runtime"]
 },
 "ama.unified": {
  "unified-memory": []
 },
 "ama.in-place": {
  "in-place": [],
  "float-max": ["relu"]
 },
 "ama.columns": {
  "column-bias": []
 },
 "int.shared": {
  "shared-memory": ["fixed-row"],
  "memory-kinds": []
 },
 "int.barrier": {
  "barrier": []
 },
 "int.constant": {
  "constant-memory": ["file-scope"],
  "symbol-copy": []
 },
 "int.matmul": {
  "two-dim-array": [],
  "matmul": []
 },
 "int.tiles": {
  "tiled-matmul": []
 },
 "int.dynamic": {
  "dynamic-shared": []
 },
 "int.banks": {
  "warp": [],
  "bank-conflict": [],
  "transpose": []
 },
 "int.strides": {
  "grid-stride": []
 },
 "exp.warps": {
  "lane": [],
  "divergence": []
 },
 "exp.coalescing": {
  "coalescing": ["memory-transaction"]
 },
 "exp.vectors": {
  "vector-load": [],
  "reinterpret-cast": []
 },
 "exp.streams": {
  "stream": ["stream-create", "launch-stream"],
  "stream-zero": []
 },
 "exp.async-copies": {
  "async-copy": [],
  "pinned-memory": []
 },
 "exp.occupancy": {
  "occupancy": ["block-size-helper"],
  "multiprocessor": [],
  "register": [],
  "launch-bounds": []
 },
 "exp.timing": {
  "event": []
 },
 "mas.shuffles": {
  "lane-shuffle": ["shuffle-down", "shuffle-xor @ mas.everyone", "lane-broadcast @ mas.everyone"],
  "mask-argument": []
 },
 "mas.warp-sum": {
  "shuffle-reduction": []
 },
 "mas.atomics": {
  "atomic": [],
  "lost-update": [],
  "one-per-block": []
 },
 "mas.block-sum": {
  "tree-reduction": []
 },
 "mas.half": {
  "half-precision": []
 },
 "mas.tensor-cores": {
  "tensor-core": [],
  "wmma-fragment": ["fragment-type", "accumulator-fragment", "fill-fragment"],
  "angle-brackets": []
 },
 "mas.mma": {
  "mma-sync": ["tile-load-store"]
 },
 "mas.counting": {
  "flop": [],
  "integer-overflow": [],
  "work-per-byte": [],
  "profiling": []
 }
}
```

### 9.3 What changes when they go in

At `cd77534` the build stops with 18 errors:

1. **B23, 17 times.** As soon as the book exists, each entry of `glossary/cuda/beg.md` needs a book section as its home. Today they name the read pages (`cuda_beg_r1` and so on). New `section:` lines: the homes in 9.2.
2. **E84 with E83, once.** The question index grows to about 8,440 bytes; `QUESTION_INDEX_BUDGET` allows 8 KB. The C++ book alone takes 4,268 bytes and this one about as much, so seven books come to about 30 KB raw. That is more than a new number in one line: the index may have to load by track.

After that, B11 finds five places in four cards where "kernel" comes too early. These wordings fix them:

| Card | Now | Then |
|---|---|---|
| `thread` | It runs the kernel once, from start to end, and | It does the whole job once, from start to end, and |
| `same-code` | runs the same kernel. What | runs the same code. What |
| `pointer` | In a kernel it mostly says | In CUDA it mostly says |
| `host-device` | where the kernels run. | where the threads run. |

With these three changes, the two files and the rows of 9.4, `python build.py` ended with 0 warnings and `sh tools/suite.sh quick` with `SUITE-OK` (13 checks), in a trial that I took back. While the book is not in `BOOKS_ON`, one card (`global-index`) loses its "Taught in" line, because its home is then a section that the page cannot open. The other 16 cards never had one.

### 9.4 `concepts.json`, track `cuda`

Each concept of section 2 gets a place `{"kind": "book", "ref": "<home>", "probe": ""}`, behind the places it has; the writer of the section fills in `probe`. The 30 new rows have only that place:

```json
{
  "cuda": {"label": "CUDA is C++ with a few extra words and functions for NVIDIA GPUs", "tier": "beginner", "taught": [{"kind": "book", "ref": "beg.why-gpu", "probe": ""}]},
  "last-place": {"label": "a row of n slots ends at n - 1", "tier": "beginner", "taught": [{"kind": "book", "ref": "beg.rows", "probe": ""}]},
  "nvcc": {"label": "nvcc is the compiler for CUDA: it splits host code from device code", "tier": "beginner", "taught": [{"kind": "book", "ref": "beg.errors", "probe": ""}]},
  "silent-failure": {"label": "some mistakes give no message, only a wrong result", "tier": "beginner", "taught": [{"kind": "book", "ref": "beg.errors", "probe": ""}]},
  "kernel-parameter": {"label": "what the launch hands to every thread: a pointer to the data, and plain values", "tier": "introductory", "taught": [{"kind": "book", "ref": "intro.first-kernel", "probe": ""}]},
  "no-order": {"label": "blocks and threads run in no promised order", "tier": "introductory", "taught": [{"kind": "book", "ref": "intro.first-kernel", "probe": ""}]},
  "block-limit": {"label": "a block has at most 1024 threads", "tier": "introductory", "taught": [{"kind": "book", "ref": "intro.sizes", "probe": ""}]},
  "row-after-row": {"label": "a sheet stored row after row: y * width + x", "tier": "introductory", "taught": [{"kind": "book", "ref": "intro.two-ways", "probe": ""}]},
  "image-cover": {"label": "rounding up in both directions, x and y", "tier": "introductory", "taught": [{"kind": "book", "ref": "intro.covering", "probe": ""}]},
  "unsigned-int": {"label": "unsigned int holds whole numbers from 0 up", "tier": "amateur", "taught": [{"kind": "book", "ref": "ama.bytes", "probe": ""}]},
  "cuda-free": {"label": "cudaFree gives device memory back", "tier": "amateur", "taught": [{"kind": "book", "ref": "ama.device-memory", "probe": ""}]},
  "error-text": {"label": "cudaGetErrorString turns a status into words", "tier": "amateur", "taught": [{"kind": "book", "ref": "ama.errors", "probe": ""}]},
  "five-steps": {"label": "get memory, copy down, launch, copy up, give the memory back", "tier": "amateur", "taught": [{"kind": "book", "ref": "ama.whole-program", "probe": ""}]},
  "side-names": {"label": "h_ and d_ in a name say which side the pointer belongs to", "tier": "amateur", "taught": [{"kind": "book", "ref": "ama.whole-program", "probe": ""}]},
  "cuda-runtime": {"label": "cudaMalloc and its family come with cuda_runtime.h", "tier": "amateur", "taught": [{"kind": "book", "ref": "ama.whole-program", "probe": ""}]},
  "in-place": {"label": "the result goes back into the slot it was read from", "tier": "amateur", "taught": [{"kind": "book", "ref": "ama.in-place", "probe": ""}]},
  "fixed-row": {"label": "a row whose size is in the declaration", "tier": "intermediate", "taught": [{"kind": "book", "ref": "int.shared", "probe": ""}]},
  "memory-kinds": {"label": "registers, shared, constant and global memory: who sees it, how fast it is", "tier": "intermediate", "taught": [{"kind": "book", "ref": "int.shared", "probe": ""}]},
  "file-scope": {"label": "a declaration outside every function", "tier": "intermediate", "taught": [{"kind": "book", "ref": "int.constant", "probe": ""}]},
  "transpose": {"label": "rows become columns", "tier": "intermediate", "taught": [{"kind": "book", "ref": "int.banks", "probe": ""}]},
  "divergence": {"label": "lanes of one warp take different roads, so the roads run one after the other", "tier": "experienced", "taught": [{"kind": "book", "ref": "exp.warps", "probe": ""}]},
  "memory-transaction": {"label": "global memory is fetched in aligned pieces of 32, 64 or 128 bytes", "tier": "experienced", "taught": [{"kind": "book", "ref": "exp.coalescing", "probe": ""}]},
  "stream-zero": {"label": "a launch without a stream goes into the default stream", "tier": "experienced", "taught": [{"kind": "book", "ref": "exp.streams", "probe": ""}]},
  "multiprocessor": {"label": "the part of a GPU that runs whole blocks", "tier": "experienced", "taught": [{"kind": "book", "ref": "exp.occupancy", "probe": ""}]},
  "register": {"label": "the fastest place, where a thread keeps its own variables", "tier": "experienced", "taught": [{"kind": "book", "ref": "exp.occupancy", "probe": ""}]},
  "lost-update": {"label": "two threads read the same old value, and one change disappears", "tier": "master", "taught": [{"kind": "book", "ref": "mas.atomics", "probe": ""}]},
  "angle-brackets": {"label": "types and sizes in angle brackets choose the kind of thing", "tier": "master", "taught": [{"kind": "book", "ref": "mas.tensor-cores", "probe": ""}]},
  "tile-load-store": {"label": "load and store move a tile between memory and a fragment", "tier": "master", "taught": [{"kind": "book", "ref": "mas.mma", "probe": ""}]},
  "work-per-byte": {"label": "compare the arithmetic with the bytes that have to move", "tier": "master", "taught": [{"kind": "book", "ref": "mas.counting", "probe": ""}]},
  "profiling": {"label": "measure first, then change the slowest part", "tier": "master", "taught": [{"kind": "book", "ref": "mas.counting", "probe": ""}]}
}
```

None of these ids exists in the tracks `cpp` and `hip` (`cuda-free` and `stream-zero` have these names because HIP owns `device-free`, `default-stream` and `null-stream`).

## 10. Three writers at the same time

| | Part A | Part B | Part C |
|---|---|---|---|
| Chapters | welcome, 1, 2 | 3, 4 | 5, 6 |
| Words | 4,950 | 5,310 | 4,740 |
| Sections (with recaps) | 19 | 20 | 18 |
| Glossary entries | 32 | 30 | 30 |
| Files | `00-welcome.md`, `01-beg.md`, `02-intro.md`; glossary `beg.md`, `intro.md` | `03-ama.md`, `04-int.md`; glossary `ama.md`, `int.md` | `05-exp.md`, `06-mas.md`; glossary `exp.md`, `mas.md` |
| May rely on | C++ chapters 1 and 2 | all concepts of chapters 1 and 2 in section 2, with the wording of section 3 | the same for chapters 1 to 4 |
| Must leave alone | "warp", "lane", registers, speed in numbers | "lane", streams, occupancy; "warp" only from `int.banks` on | |
| Must hand on | `skip` and `mine` (CU9); a sheet as `y * w + x`; "team", "place", "shift" | `h_` and `d_`; the tub, the board, the wall; the five steps; `bytes` as a variable | |

- CU25. A writer who needs a concept from a chapter that is not written yet takes its name, its home and its picture from sections 2 and 3, and links it as `[[id]]`. Nobody explains another writer's concept again: one half-sentence as a reminder is enough.
- CU26. The same kernel, `postmark`, runs through chapters 3 and 5: it adds 1 to its own slot. Part B shows it first (`ama.whole-program`); part C uses it in streams, timing and occupancy.
- CU27. Each writer hands back the list of B63, and besides it: the near-copy score of each block over 0.80, and each hardware number with its row in section 5.
- CU28. After the three parts, one reader goes through the whole book in order, as in W5 of BOOK-CPP.md, and looks for three things: a picture used in two ways, a word before its home, and a sentence that claims a run.

**Order of the checks.** A part can be written and reviewed before the CUDA gate exists, since section 8 is compiled already. It is not done before CU16 to CU24 are green.

## 11. One section in full

`beg.own-place`, the section on which the rest stands. It shows how a section works without output: a scene and a question about slots take the place of the printed result. The C++ parser took it (with the fences renamed); its prose is 267 words, 9 words a sentence. Its two `danger` and `wrong result` parts need CU18.

````markdown
## Everyone finds a slot {#beg.own-place}

The bell rings, and hundreds of sorters stand up. Nobody hands out letters. Nobody shouts a number either. Each sorter works out alone which letter is hers.

She knows three things. She knows the number of her team, her place in it, and how many are in one team. That is enough.

```cuda kernel id=count-along
int skip = blockIdx.x * blockDim.x;
int mine = skip + threadIdx.x;
```

The first line counts the people in front of her team. Say she is in team 2, and every team has four people. Teams 0 and 1 come first, so she skips 2 times 4. That makes 8 people.

The second line adds her own place. At place 3 she gets 8 plus 3, which is 11. Slot 11 is hers, and nobody else gets the same answer.

This number is the [[global-index|global index]] of a thread. It runs through the whole shift, from the first sorter to the last.

Watch the second team find its slots.

```widget scene id=team-one
title: Team 1 counts along
step: Three teams of four. The numbers run through the whole shift. We follow team 1.
  grid shift 3x4 groups=4 on=4-7
step: Team 0 is in front. That is one team of four, so skip is 4.
  grid shift 3x4 groups=4 on=4-7 seen=0-3
  box skip int 4 new
step: Place 0 adds nothing and gets 4. Place 3 adds 3 and gets 7.
  grid shift 3x4 groups=4 on=4,7
  box skip int 4
  lane place_0 mine = 4
  lane place_3 mine = 7
step: Four sorters, four slots. No two of them reach for the same letter.
  grid shift 3x4 groups=4 on=4-7
```

### The line that forgets to multiply

This one looks right, and nvcc says nothing about it:

```cuda danger id=no-skip
int mine = blockIdx.x + threadIdx.x;
```

Team 0, place 1 gets slot 1. Team 1, place 0 gets slot 1 as well. Two sorters pull at one letter, and other letters lie there all night. The cat finds this very comfortable.

So multiply first. A whole team is in front of you, not one person.

### Your turn

```widget cell id=own-slot
task: The people in front are counted already, in int skip. Declare int mine: skip plus this thread's place in its block.
ctx: fn __global__ void _q()
given: int skip = blockIdx.x * blockDim.x;
start: int
key: int mine = skip + threadIdx.x;
accept: int mine = threadIdx.x + skip;
reject: int mine = skip + blockIdx.x; => structure mismatch
reject: int mine = skip + threadIdx.x => missing `;`
coach: blockIdx => blockIdx.x is the number of the team, and skip has used it. Add the place in the team.
coach: \bthreadIdx\s*;?\s*$ => threadIdx has three parts. You want the first one, so write .x behind it.
miss: Fill this from left to right: int mine = skip + your place in the team;
hint: Your own place in the team is threadIdx.x.
```

### In a task

A task may say "this thread's global index". It means the number you worked out here. Some tasks ask for it in a single line. Then the two steps stand in one sum, and C++ multiplies before it adds.

You can now tell every thread which slot is its own, and that is the heart of nearly every kernel.

```checkpoint
predict: Every block has 10 threads. Which slot does the thread at place 5 in block 1 get?
  code:
    int before = blockIdx.x * blockDim.x;
    int slot = before + threadIdx.x;
  answer: 15
  why: One block of 10 is in front, and then come 5 more places.
choose: What does the first of the two lines skip?
  (x) All threads of the blocks in front | Yes. That is the number of blocks in front, times the threads in each.
  ( ) All threads in front, also in the own block | The own place is added in the second line.
  ( ) One thread for each block in front | That is the mistake that gives two threads one slot.
spot: Which line gives two threads the same slot?
  code:
    int left = blockIdx.x * blockDim.x;
    int a = left + threadIdx.x;
    int b = blockIdx.x + threadIdx.x;
  answer: 3
  because: wrong result
  fixed: int b = left + threadIdx.x;
  why: Without the block size, team 0 at place 1 and team 1 at place 0 both get 1.
```
````

## 12. Open points, with the default I chose

| # | Question | Default |
|---|---|---|
| CQ1 | Must the reader have read the C++ book? | No, but the welcome page says which two chapters they need. |
| CQ2 | One-line index in the text? | Never as code (CU9). A question asks for it, so the reader makes the last step alone. |
| CQ3 | Scenes with 8 lanes for a warp of 32? | Yes, called "a small model with 8 lanes" in the first caption: 32 cells do not fit on a phone. |
| CQ4 | Legacy names (`__shfl_down`, textures)? | Not taught; the note in section 5 is for writers. |
| CQ5 | An output recorded on a GPU? | None in v5.0.0, since no recorded run exists. |
