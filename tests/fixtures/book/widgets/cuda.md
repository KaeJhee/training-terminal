## One picture of each part {#beg.parts}

Every part that a diagram can hold, for tests/reader.mjs.

```cuda body id=copy
int a = 4;
int b = a;
a = 9;
```

```widget scene id=copying follows=copy
title: Copying a box
step: A box named `a` appears, with 4 inside.
  line: 1
  box a int 4 new
step: A second box, b, gets a copy of what is in a. Now both hold 4.
  line: 2
  box a int 4 read
  box b int 4 new
step: The 4 in a is replaced by 9. Box b still holds 4, because a copy is separate.
  line: 3
  box a int 9 write
  box b int 4
```

```widget scene id=labels
title: Two labels, one box
step: The box loaves has one label. Nobody has filled the other box yet.
  box loaves int 12
  box rolls int ?
step: bread is a second label on the same box.
  box loaves int 12
  box rolls int ?
  label bread -> loaves new
step: Now the label is gone. The box stays.
  box loaves int 12
  box rolls int 30 write
  label bread -> loaves gone
```

```widget scene id=walk
title: A label walks along a row
step: The row has six places. The label it is on the first one.
  row trays 3!read 1 4 1 5 _
  label it -> trays[0]
  screen 3
step: One place further.
  row trays 3 1!read 4 1 5 _
  label it -> trays[1]
  screen 1
step: The last place is filled.
  row trays 3 1 4 1 5 9!new
  label it -> trays[5]
  screen 9
```

```widget scene id=wide-row
title: Twelve lanes
step: Twelve boxes in a row.
  row lanes 100 101 102 103 104 105 106 107 108 109 110 111!write
step: The first one is read.
  row lanes 100!read 101 102 103 104 105 106 107 108 109 110 111
```

```widget scene id=calls
title: Calling a function
step: The program starts in main. Its box trays holds 3.
  frame main trays=3
step: main calls doubled. A new tray goes on top, with its own box n.
  frame main trays=3
  frame doubled n=3 new
step: doubled is done, and its tray is taken away.
  frame main trays=3 total=6
  frame doubled n=3 gone
step: main keeps the answer.
  frame main trays=3 total=6
  object order Order loaves=12 rolls=30 new
```

```widget scene id=arrows
title: Arrows
step: first points at A, and nothing comes after it.
  stack first -> A new
  stack spare 7
  heap A Node value=1 next=->null new
step: A second object. The arrow in A goes to it.
  stack first -> A
  stack spare 7 read
  heap A Node value=1 next=->B write
  heap B Node value=2 next=->null new
step: B is deleted too early. The arrow in A has nothing to land on.
  stack first -> A
  stack spare 7
  heap A Node value=1 next=->B
  heap B Node value=2 next=->null gone
```

```widget scene id=lanes
title: Two threads and a lock
step: Both threads want the lock. The first one gets it.
  lane one "holds the lock"
  lane two "wants the lock" wait
  meter owners 1/2
step: The first thread is done.
  lane one "adds 1" write
  lane two "holds the lock"
  meter owners 2/2
```

```widget scene id=decide
title: One question, two roads
step: 7 is compared with 5.
  expr if ({trays > 5}) bake();
  fork "trays > 5?" open
step: It is true, so bake is called.
  expr if (trays > 5) {bake();}
  fork "trays > 5?" yes
```

```widget scene id=tiles
title: From text to numbers
step: You write a kernel. nvcc reads it.
  tile kernel.cu "your text"
  tile nvcc compiler read
step: Out comes a program for the graphics card.
  tile kernel.cu "your text"
  tile nvcc compiler
  tile program "for the card" new
```

```widget scene id=warps
title: Threads in warps
step: Sixteen threads. Four of them make a warp here.
  grid threads 2x8 groups=4 as=warp on=0-15
step: if (t % 2 == 0): the even threads work. The odd ones wait.
  grid threads 2x8 groups=4 as=warp on=0,2,4,6,8,10,12,14
step: Then the odd ones work.
  grid threads 2x8 groups=4 as=warp on=1,3,5,7,9,11,13,15 seen=0,2,4,6,8,10,12,14
```

```widget scene id=table-cells
title: Row by row
step: The loop is at row 0, column 0.
  grid cells 3x4 at=0,0
step: It has seen five cells.
  grid cells 3x4 at=1,1 seen=0-4
```

```widget scene id=one-line
title: Threads in one long line
step: The last of 32 threads.
  grid line 1x32 at=0,31
step: The first.
  grid line 1x32 at=0,0
```

## Things to do {#beg.doing}

```widget anatomy id=kernel-head
code:
  __global__ void fill(int* out) {
    out[0] = 12;
  }
piece: __global__ | the kernel mark | Runs on the graphics card, started from the main program.
piece: void | the return type | A kernel hands nothing back.
piece: fill | the name | You choose it.
piece: (int* out) | the parameter | Where the results go. | kernel
piece: { | the start of the body | The work begins here.
piece: out[0] = 12; | the work | Puts 12 in the first place.
piece: } | the end | The kernel stops here.
```

```widget cell id=two-slots
title: Change both numbers
code:
  int rows = {{r:int 1..9=2}};
  int cols = {{c:int -5..99=4}};
  std::printf("%d", rows * cols + 1);
output:
  {{r * c + 1}}
```

```widget cell id=index
task: Make an `int` named i that holds the thread number of `threadIdx.x`.
ctx: fn __global__ void k(int* out)
given:
  // out has 16 places
start: int
key: int i = threadIdx.x;
reject: int i = 0; => structure mismatch
coach: ^\s*i\s*= => Start the line with its type.
miss: Type, name, equals sign, value, semicolon.
hint: Four pieces and a semicolon.
hint: The value is `threadIdx.x`.
hint: The line starts with int.
says: Every thread gets its own number.
```

```widget cell id=makes-seven
title: No words for a wrong answer here
task: Make an int named week that holds 7.
key: int week = 7;
coach: ^zzz => Not that.
miss: Look at the line above.
output: 7
```

```widget predict id=typed
prompt: What does this print?
code:
  int n = 3;
  std::printf("%d", n + n);
answer: 6
accept: 6.
wrong: 33 => That would be the two texts side by side.
why: 3 and 3 make 6.
```

```widget predict id=pair
title: What does `printf` print?
prompt: What does `printf` print?
code:
  std::printf("%d %d", 5, 5);
option: 5
  why: There are two numbers in the text.
option: 5 5 (x)
  why: Each %d takes the next number.
option: 10 10
  why: Nothing is added here.
option: Nothing (it is an error)
  why: This compiles.
```

```widget spot id=missing
prompt: Which line has the mistake?
code:
  int jam = 4
  int tea = 2;
  int all = jam + tea;
answer: 1
why: The ; at the end is missing.
fixed: int jam = 4;
```

```checkpoint
fill: Fill the gaps so the box named buns holds 8.
  code:
    [[1]] [[2]] = 8;
  blank: int | the type
  blank: buns or  buns | the name
  wrong 2: Buns => Capital letters matter in C++.
  miss 1: Which word says: a whole number?
  why: First the type, then the name.
predict: What does this print?
  code:
    std::printf("%d", 2 * 21);
  answer: 42
  why: Two times 21.
```
