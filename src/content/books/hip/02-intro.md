## How much room is a number? {#intro.bytes}

Tim orders a crate for a thousand cards. He writes "1,000" on the order, and nothing else. The carpenter works in millimetres. What arrives is a beautiful crate, one metre long. But a card is four millimetres thick, so 250 of them go in.

Memory has a carpenter of that kind. It counts in bytes, and not in numbers. A [[byte]] is the smallest piece of memory that has an address of its own. One `float` takes four of them.

You need not learn such numbers by heart. `sizeof` looks them up:

```hip body id=room-for-shades
int n = 1000;
size_t bytes = n * sizeof(float);
```

`sizeof(float)` is the room for one float, in bytes. Times `n`, that is the room for all of them. The type `size_t` is a whole number too, made for sizes. It is never negative, and it is large enough for the size of any row.

```widget cell id=room-for-n
title: How many bytes?
code:
  int n = {{n:int 1..9999=1000}};
  std::cout << n * sizeof(float);
output: {{n * 4}}
```

### A thousand what?

Tim's mistake is a popular one. The compiler does not object, because a count and a size are both whole numbers.

```widget spot id=forgot-the-size
prompt: There should be room for 1,000 floats. Which line is to blame?
code:
  int n = 1000;
  size_t one = sizeof(float);
  size_t bytes = n;
  std::cout << bytes;
answer: 3
why: That is room for 250 floats. That is Tim's crate again.
because: danger
fixed: size_t bytes = n * one;
```

You can now turn a number of values into a number of bytes.

```checkpoint
predict: Room for 100 floats, in bytes?
  code:
    std::cout << 100 * sizeof(float);
  answer: 400
  why: Each float takes four bytes.
  miss: One float takes 4 bytes.
fill: Room for 50 ints.
  code:
    size_t bytes = 50 * [[1]](int);
  blank: sizeof | the word
  wrong: size_t => That is a type. We need the size of one int.
  wrong: size => Close. The word has two more letters.
  why: sizeof(int) is the room for one int, in bytes.
choose: Why does the number of bytes go in a `size_t`?
  ( ) It takes less memory than an int | Here it takes more. That is not the reason.
  (x) It is large enough for any size | Yes. A big row can have more bytes than an int can count.
  ( ) It turns numbers into bytes | It only holds the number. You do the sum.
```

## Room on the other side {#intro.memory}

The cards lie in the office. But the fans sit in the ground, and nobody is going to reach in through a window. So first we need a place for the cards on the other side.

A big GPU like the MI300X has memory of its own, the [[out-address|device memory]]. You ask for a piece of it with `hipMalloc`:

```hip body id=ask-for-room
int n = 1000;
size_t bytes = n * sizeof(float);
float* d_shade = nullptr;
HIP_CHECK(
    hipMalloc(&d_shade, bytes));
```

The third line makes a pointer that points nowhere yet. That is what `nullptr` says. Then comes the call. It gets two things: where to write the answer, and how many bytes you want. Leave [[hip-check|HIP_CHECK]] alone for now.

### Why the &?

You might expect the pointer to come back from the call. It does not. The call fills in a form instead. `d_shade` is the empty line on the form, and `&d_shade` says where that line is. With `&` in front of a name you get the address of the box, not what is in it. The call writes there. What it returns is something else, and the next section is about that.

```widget scene id=fill-my-pointer
title: The call fills in the form
step: A pointer in the office. It points nowhere.
  box d_shade float* nullptr
  lane device "no room yet" wait
step: hipMalloc gets the address of that pointer, and the number of bytes.
  box d_shade float* nullptr
  lane device "asked for 4000 bytes" new
step: The device has made room, here its start. Nobody promises what is in it.
  box d_shade float* nullptr
  row room ? ? ? ?
step: Now the call writes into our pointer. It points to the start of the room.
  box d_shade float* "start of room" write
  row room ? ? ? ?
```

`d_shade` itself lives on the host. What it points to is on the device. So the office may pass it on to calls and kernels, but should not look through it. A `d_` in front of the name reminds us, and `h_` marks memory of the host.

Coming from CUDA: `cudaMalloc` became `hipMalloc`, and nothing else changed. This [[prefix-swap|swap of the prefix]] works for most calls.

```widget cell id=room-for-metres
title: Your turn
given: int* d_metres; int n;
task: Ask the GPU for room for n ints, and let the call fill d_metres. Wrap the call as in the block above.
ctx: fn void _q(int* d_metres, int n)
start: HIP_CHECK(hipMalloc(
needs: HIP_CHECK
key:
  HIP_CHECK(hipMalloc(&d_metres,
      n * sizeof(int)));
accept: HIP_CHECK(hipMalloc(&d_metres, sizeof(int) * n));
accept: hipError_t news = hipMalloc(&d_metres, n * sizeof(int)); HIP_CHECK(news);
accept: auto news = hipMalloc(&d_metres, n * sizeof(int)); HIP_CHECK(news);
accept: hipError_t news; news = hipMalloc(&d_metres, n * sizeof(int)); HIP_CHECK(news);
free: news
reject: HIP_CHECK(hipMalloc(d_metres, n * sizeof(int))); => structure mismatch
reject: HIP_CHECK(hipMalloc(&d_metres, n)); => size is in bytes
reject: HIP_CHECK(hipMalloc(&d_metres, n * sizeof(float))); => structure mismatch
reject: hipMalloc(&d_metres, n * sizeof(int)); => missing `HIP_CHECK`
reject: HIP_CHECK(hipMalloc(&d_metres, n * sizeof(int)); => unbalanced `(`
reject: HIP_CHECK(hipMalloc(&d_metres, n * sizeof(int))) => missing `;`
coach: cudaMalloc => This is HIP: hipMalloc
coach: d_metres\s*= => The call itself fills the pointer.
coach: hip_check|hipmalloc => Capitals count: HIP_CHECK, hipMalloc
coach: ^(?![\s\S]*HIP_CHECK) => HIP_CHECK( ) goes around it.
coach: hipMalloc\s*\(\s*\*?\s*d_metres => The call needs the address of it: &
coach: \b4\b => Write the 4 as sizeof(int).
coach: ^(?![\s\S]*sizeof) => That counts ints. The call wants bytes.
coach: sizeof\s*\(\s*(float|int\s*\*|d_metres) => One int is the size you need.
coach: [^;]\s*$ => One mark is missing at the very end.
miss: The address of the pointer, then the bytes. Count the ) signs.
```

You can now ask the GPU for room, and you know what the `&` is for.

```checkpoint
choose: Why does `hipMalloc` get `&d_shade` and not `d_shade`?
  (x) So that it can write into the pointer | Yes. It needs to know where the pointer is.
  ( ) So that it can read the numbers | There are none yet.
  ( ) So that the pointer moves to the GPU | It stays on the host.
fill: Room for 80 bytes.
  given: int* d_heads = nullptr;
  code:
    HIP_CHECK(
        hipMalloc([[1]]d_heads, 80));
  blank: & | one sign
  wrong: * => We want the address. That is another sign.
  why: & gives the address of the pointer, so the call can fill it.
choose: What is in the new room right after `hipMalloc`?
  ( ) Zeros | Perhaps, but nobody promises that.
  ( ) The numbers of the host | You copy those yourself.
  (x) Nobody promises anything | Yes. Write before you read.
```

## Every call reports back {#intro.errors}

Mrs Okonkwo sends a steward to open the north side. He comes back and says nothing. "Well?" she asks. She trusts nobody who does not report back.

Most HIP calls do report back. They return a [[hip-error|status]], a value of the type `hipError_t`. If all went well, it is `hipSuccess`. Otherwise it says what went wrong, for example that there was no room left.

But a report helps only if somebody reads it. An `if` behind every call would do, and would bore you to tears. So people write a [[macro]] for it, once. A macro is a piece of text with a name. The compiler puts the text in wherever the name stands. This is a small one:

```hip item id=small-check
#define CHECK(call)           \
  if ((call) != hipSuccess) { \
    std::cerr << __LINE__;    \
    std::exit(1);             \
  }
```

It makes the call and looks at the status. If that is no success, it prints the number of the line and ends the program. `std::cerr` goes to the screen too, and is meant for errors. The `\` signs hold the lines together.

Ours is called [[hip-check|HIP_CHECK]]. It does the same, and also prints the name of the error. It does not come with HIP. Each project writes its own.

```widget anatomy id=checked-free
given: float* d_shade = nullptr;
code: HIP_CHECK(hipFree(d_shade));
piece: HIP_CHECK( | the check | Reads the status.
piece: hipFree | the call | Gives room back.
piece: (d_shade) | which room | No & this time.
piece: ); | the end | Of the check.
```

What you asked for, you [[device-free|give back]]. `hipFree` does that for `hipMalloc`.

```widget scene id=steward-reports
title: A call that goes wrong
step: We ask for far too much room.
  lane call "hipMalloc" new
step: The call comes back with a status.
  lane call "hipMalloc"
  tile status hipErrorOutOfMemory new
step: HIP_CHECK reads it, and the program stops at the right line.
  tile status hipErrorOutOfMemory read
  fork "hipSuccess?" no
```

### When nobody listens

Forget the check, and the compiler warns you. It builds the program all the same.

```widget spot id=nobody-read-it
prompt: Which line gets a warning?
code:
  float* d_loud = nullptr;
  hipMalloc(&d_loud, 64);
  HIP_CHECK(hipFree(d_loud));
answer: 2
why: It returns a status, and nobody reads it.
because: warning
fixed: HIP_CHECK(hipMalloc(&d_loud, 64));
```

Now and then you do not want the report, because the program is ending anyway. Then say so, with [[cast-to-void|(void)]] in front:

```hip body id=never-mind
hipStream_t drums;
HIP_CHECK(
    hipStreamCreate(&drums));
(void)hipStreamDestroy(drums);
```

A [[stream]] is a queue of work; <<sec:hip:intro.launching>> is about it.

You can now check every call. Two questions wait for you: <<qid:hip_intro_01>> and <<qid:hip_intro_05>>.

```checkpoint
choose: What does `hipMalloc` return?
  ( ) The pointer to the new room | It writes that into your pointer. What comes back is something else.
  (x) A status | Yes. It says whether the call worked.
  ( ) The number of bytes | You knew that already.
choose: What does `(void)` in front of a call say?
  (x) I know about the status and do not want it | Yes. The compiler is content, and a reader sees that you meant it.
  ( ) The call returns nothing | It does return a status. You drop it.
  ( ) Do not make this call | The call is made.
spot: Whose status does nobody read?
  given: int* heads = nullptr;
  code:
    HIP_CHECK(
      hipMalloc(&heads, 80));
    hipDeviceSynchronize();
    HIP_CHECK(hipFree(heads));
  answer: 3
  why: It returns a status like the others, and nobody looks.
  because: warning
  fixed: HIP_CHECK(hipDeviceSynchronize());
```

## Cards over, cards back {#intro.copying}

There is room in the ground, and the cards are still in the office. Somebody has to carry them over. When the show is done, somebody has to carry them back, because the office wants to see the result.

One call does both, [[device-copy|hipMemcpy]]. Here is the whole trip, with four shades. A shade is a number from 0 for white to 1 for black. This kernel makes each of them half as dark:

```hip item id=halve
__global__ void halve(
    float* shade) {
  shade[threadIdx.x] *= 0.5f;
}
```

There is only one block, so `threadIdx.x` is my place in the whole row. On the host, we copy the shades over, launch, and copy them back:

```hip body id=there-and-back uses=halve
float h_shade[4] =
    {1, 0.4f, 0, 0.8f};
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
for (int k = 0; k < 4; ++k) {
  std::cout << h_shade[k] << ' ';
}
HIP_CHECK(hipFree(d_shade));
```

```output
0.5 0.2 0 0.4
```

`sizeof(h_shade)` is the room of the whole row, since `h_shade` is a real row and no pointer. The number counts bytes, as always.

`hipMemcpy` takes four things: where to, where from, how many bytes, and the direction. Where to comes first. Think of `a = b`, where the target stands on the left as well. The direction must fit the two pointers. If it does not, or if you swap them, anything may happen. The compiler has no opinion.

```widget scene id=there-and-back-again
title: There and back
step: The device has room.
  row h_shade 1 0.4 0 0.8
  row d_shade ? ? ? ?
step: The first copy goes over. The host keeps its own.
  row h_shade 1 0.4 0 0.8
  row d_shade 1!new 0.4!new 0!new 0.8!new
step: The kernel halves what lies on the device.
  row h_shade 1 0.4 0 0.8
  row d_shade 0.5!write 0.2!write 0!write 0.4!write
step: The second copy brings the new shades back.
  row h_shade 0.5!new 0.2!new 0!new 0.4!new
  row d_shade 0.5 0.2 0 0.4
```

Did the second copy wait for the kernel? Yes. It got in line behind it, and it returns when the shades have arrived.

```widget spot id=wrong-way-round
prompt: The result should come back. Which line is to blame?
given:
  float* h_loud = nullptr;
  float* d_loud = nullptr;
code:
  HIP_CHECK(hipMemcpy(
    d_loud, h_loud,
    1000 * sizeof(float),
    hipMemcpyDeviceToHost));
answer: 2
why: Where to comes first, and that is the host.
because: danger
fixed: h_loud, d_loud,
```

```widget cell id=fetch-it
given:
  float* h_loud; float* d_loud;
  size_t bytes;
task: Fetch the result from d_loud on the GPU into h_loud on the host, and check the call. The number of bytes is in bytes.
ctx: fn void _q(float* h_loud, float* d_loud, size_t bytes)
start: HIP_CHECK(hipMemcpy(
needs: HIP_CHECK
key:
  HIP_CHECK(hipMemcpy(
      h_loud, d_loud, bytes,
      hipMemcpyDeviceToHost));
accept: HIP_CHECK(hipMemcpy(&h_loud[0], &d_loud[0], bytes, hipMemcpyDeviceToHost));
accept: HIP_CHECK(hipMemcpy(&h_loud[0], d_loud, bytes, hipMemcpyDeviceToHost));
accept: HIP_CHECK(hipMemcpy(h_loud, &d_loud[0], bytes, hipMemcpyDeviceToHost));
accept: HIP_CHECK(hipMemcpy(h_loud, d_loud, bytes, hipMemcpyDefault));
accept: hipError_t news = hipMemcpy(h_loud, d_loud, bytes, hipMemcpyDeviceToHost); HIP_CHECK(news);
accept: HIP_CHECK(hipMemcpy(&h_loud[0], &d_loud[0], bytes, hipMemcpyDefault));
accept: HIP_CHECK(hipMemcpy(&h_loud[0], d_loud, bytes, hipMemcpyDefault));
accept: HIP_CHECK(hipMemcpy(h_loud, &d_loud[0], bytes, hipMemcpyDefault));
accept: hipError_t news = hipMemcpy(h_loud, d_loud, bytes, hipMemcpyDefault); HIP_CHECK(news);
accept: auto news = hipMemcpy(h_loud, d_loud, bytes, hipMemcpyDeviceToHost); HIP_CHECK(news);
accept: hipError_t news; news = hipMemcpy(h_loud, d_loud, bytes, hipMemcpyDeviceToHost); HIP_CHECK(news);
free: news
reject: HIP_CHECK(hipMemcpy(d_loud, h_loud, bytes, hipMemcpyDeviceToHost)); => host pointer first
reject: HIP_CHECK(hipMemcpy(h_loud, d_loud, bytes, hipMemcpyHostToDevice)); => structure mismatch
reject: HIP_CHECK(hipMemcpy(h_loud, d_loud, bytes)); => structure mismatch
reject: hipMemcpy(h_loud, d_loud, bytes, hipMemcpyDeviceToHost); => missing `HIP_CHECK`
reject: HIP_CHECK(hipMemcpy(h_loud, d_loud, bytes, hipMemcpyDeviceToHost)) => missing `;`
coach: cuda => This is HIP: hip, not cuda.
coach: ^\s*h_loud\s*= => That copies the pointer only.
coach: ^(?![\s\S]*HIP_CHECK) => HIP_CHECK( ) goes around it.
coach: hipMemcpy\s*\(\s*&?d_loud => Where to comes first.
coach: HostToDevice => That is the way there. We want the way back.
coach: &\s*[hd]_loud\s*[,)] => No & here.
coach: sizeof => bytes is in bytes already.
coach: [^y]DeviceToHost => In full: hipMemcpyDeviceToHost
coach: bytes\s*\) => The direction is missing.
coach: [^;]\s*$ => One mark is missing at the very end.
miss: Where to, where from, bytes, direction. Then ) twice.
```

You can now send a row to the GPU and fetch it back.

```checkpoint
choose: What comes first in `hipMemcpy`?
  (x) Where the bytes go | Yes, as in a = b.
  ( ) Where the bytes come from | That is the second place.
  ( ) How many bytes | That is the third place.
fill: The way back to the host.
  given:
    float* h = nullptr;
    float* d = nullptr;
  code:
    HIP_CHECK(hipMemcpy(h, d, 16,
        [[1]]));
  blank: hipMemcpyDeviceToHost | the direction
  wrong: hipMemcpyHostToDevice => That is the way there.
  wrong: DeviceToHost => It needs its full name, with hipMemcpy in front.
  wrong: hipMemcpyDefault => That works too: HIP looks for itself. Here, write the direction.
  why: From the device to the host.
spot: Tim wants to send h_loud to the GPU. Which line is wrong?
  given:
    float* h_loud = nullptr;
    float* d_loud = nullptr;
  code:
    HIP_CHECK(hipMemcpy(
      h_loud, d_loud, 16,
      hipMemcpyHostToDevice));
  answer: 2
  why: The target is d_loud, and the target comes first.
  because: danger
  fixed: d_loud, h_loud, 16,
```

## A sum for both sides {#intro.helpers}

Two people need the same sum: a fan in the ground, and the clerk in the office. If each has a note of their own, one of the notes will be wrong by the second half. One note for both would be better.

You know functions. A kernel can call them too, but the compiler has to build them for the GPU. Two underscores, a word, two underscores, and it does:

```hip item id=a-helper
__device__ float half_of(
    float shade) {
  return shade * 0.5f;
}
__global__ void fade_first(
    float* shade) {
  shade[0] = half_of(shade[0]);
}
```

The word `__device__` makes it a [[device-function|helper]] for GPU code. It runs in the thread that calls it, and it may return something. Nobody launches it.

### Both sides

A function with nothing in front is for the host. You may also say so, with `__host__`. Put both words in front, and the compiler builds the function twice, once for each side. You write it once.

```widget anatomy id=both-words
code:
  __host__ __device__
  int later(int a, int b) {
    if (a > b) { return a; }
    return b;
  }
piece: __host__ | for the CPU | The office may call it.
piece: __device__ | for the GPU | Kernels may call it.
piece: int later(int a, int b) { | as usual | Type, name, what it takes.
piece: if (a > b) { return a; } | one road | If a is later.
piece: return b; | the other | If not.
piece: } | the end | One text.
```

Leave one of the words out, and that side cannot call it.

```widget spot id=office-calls
prompt: Which line does the compiler refuse?
given:
  __device__ float half_of(
      float shade) {
    return shade * 0.5f;
  }
code:
  void in_the_office() {
    float grey = 1.0f;
    grey = half_of(grey);
  }
answer: 3
why: half_of was built for the GPU only. This line runs on the host.
```

The words say where a function can run. They do not move anything to the other side. When the office uses this helper, the CPU works it out. When a thread uses it, the thread does.

You can now write a helper for kernels, and one that serves both sides.

```checkpoint
choose: Who may call a helper that has only `__device__` in front?
  ( ) The host | There is no such function for the host.
  (x) Code that runs on the GPU | Yes, kernels and other helpers there.
  ( ) Everybody | For that, it needs both words.
fill: Both sides want this one.
  code:
    __host__ [[1]]
    int twice(int cards) {
      return 2 * cards;
    }
  blank: __device__ | the other word
  wrong: __global__ => That makes a kernel, and a kernel returns nothing.
  wrong: device => It needs its underscores, two on each side.
  wrong: _device_ => Count the underscores: two on each side.
  why: With both words, the compiler builds it for both sides.
choose: Why are both words better than two functions?
  ( ) The kernel gets faster | It is the same work.
  (x) There is one text, so the two sides cannot disagree | Yes. Change it once, and both have the change.
  ( ) The host can then run kernels | It launches them. That is all.
```

## The last stand is half empty {#intro.last-stand}

A thousand people bought a ticket. That is a record, and Bernard reads it out twice. A stand holds 256. Three stands are not enough, and four are too many. You open four, all the same. Nobody sends 232 people home because they do not fill a stand.

People see that at once. A computer needs a sum for it. Whole numbers drop the rest, so `1000 / 256` is 3. You want to [[round-up|round up]]:

```hip body id=enough-blocks
int n = 1000;
int blocks = (n + 255) / 256;
```

Add one less than the size of a block, then divide. If there is a rest, however small, this pushes the result up to the next number. If there is none, 255 is too little to do so.

```widget cell id=how-many-stands
title: Some full stands, and some late fans
code:
  int full = {{full:int 0..99=3}};
  int late = {{late:int 1..256=232}};
  int n = full * 256 + late;
  std::cout << (n + 255) / 256;
output: {{full + 1}}
```

Set `late` to 1. One late fan, and you open a whole stand. With nobody late, there would be 768 people. Then the sum is 1023 / 256, and three stands are enough.

### The empty places

Four blocks are 1,024 threads. But there are only 1,000 numbers. What do the last 24 threads do? They run the same code as everybody else. They would write past the end of the row, if nobody stopped them. One `if` does. We call it the [[bounds-check|bounds check]]:

```hip item id=fade-all-of-it
__global__ void fade_all(
    float* shade, int n) {
  int before =
      blockIdx.x * blockDim.x;
  int my_card =
      before + threadIdx.x;
  if (my_card < n) {
    shade[my_card] *= 0.5f;
  }
}
```

```widget scene id=last-stand
title: 22 numbers, blocks of 8
step: Two blocks are 16 threads. Six numbers have nobody.
  grid threads 2x8 groups=8 as=block on=0-15
  expr 22 / 8 is {2}
step: So we launch three blocks. That is 24 threads for 22 numbers.
  grid threads 3x8 groups=8 as=block on=0-23
  expr (22 + 7) / 8 is {3}
step: Threads 22 and 23 have no number. The if lets them do nothing.
  grid threads 3x8 groups=8 as=block on=0-21
  expr if ( {my_card < n} )
```

Without the `if`, the program may still look fine. That is what makes it nasty.

```widget spot id=no-check
prompt: Here n is 1000, and there are 1,024 threads. Which line goes past the end?
given:
  float* out = nullptr;
  int n = 1000;
code:
  int before =
    blockIdx.x * blockDim.x;
  int my_card =
    before + threadIdx.x;
  out[my_card] = 1;
answer: 5
why: For 24 of the threads, my_card is 1000 or more.
because: danger
fixed: if (my_card < n) out[my_card] = 1;
```

You can now open enough blocks, and keep the empty places quiet. With that and <<sec:hip:intro.helpers>>, you are ready for <<qid:hip_intro_09>>.

```checkpoint
predict: 600 numbers, blocks of 256. How many blocks?
  code:
    std::cout << (600 + 255) / 256;
  answer: 3
  why: Two blocks are only 512 threads, so a third one helps out.
  miss: 855 divided by 256, without the rest.
choose: What does a thread without a number do?
  (x) Its if says no, and it does nothing | Yes. Then it reaches the end of the kernel.
  ( ) It waits for more numbers | None will come. It finishes.
  ( ) It is never started | The launch starts whole blocks.
spot: The row has n numbers. Which line lets one thread too many in?
  given:
    float* shade = nullptr;
    int n = 1000, before = 0;
  code:
    int my_card =
        before + threadIdx.x;
    if (my_card <= n) {
      shade[my_card] = 0;
    }
  answer: 3
  why: The last place is n - 1, so it has to be < and not <=.
  because: danger
  fixed: if (my_card < n) {
```

## The long way to launch {#intro.launching}

There is a short way to ask for tea at the Bowl, and there is the form. The form has a box for everything, and you fill in every box, even if you want neither milk nor sugar.

You know the short way to launch. HIP also has a form, the [[launch-macro|macro]] `hipLaunchKernelGGL`. You will see it often in code that came from CUDA. AMD's tool for porting can write it, if you ask it to.

Here is our kernel once more, without its work, and the form filled in:

```hip item id=fade-all-again
__global__ void fade_all(
    float* shade, int n) {
  // what one thread does
}
```

```hip body id=the-form uses=fade-all-again
float* d_shade = nullptr;
int n = 25600;
hipLaunchKernelGGL(fade_all,
    dim3(100), dim3(256), 0, 0,
    d_shade, n);
```

First comes the kernel. Then come the blocks, and the threads in each block. A [[dim3]] is a size with up to three numbers, x, y and z. `dim3(100)` sets x and leaves the others at 1.

Next come the two zeros. The first says 0 extra bytes for each block; chapter 3 puts them to use. The second one names the [[stream]].

### A queue of work

A stream is a queue. What you put in one stream runs in that order. You can make streams of your own, and chapter 3 does. A `0` means the default stream, which is always there. All our launches and copies have used it so far.

Last come the things that the kernel gets, one after the other. Do not leave out the zeros. The form counts its places from the left, so it would take `d_shade` for the extra bytes. The compiler stops you there.

```widget scene id=form
title: The same launch, twice
step: Blocks and threads. The form wraps each in a dim3.
  tile short "<<<100, 256>>>"
  tile form "dim3(100), dim3(256)" new
step: Extra bytes and the stream. The form wants them written down.
  tile short "left out"
  tile form "0, 0" new
step: What the kernel gets. The form has no extra brackets around it.
  tile short "(d_shade, n)"
  tile form "d_shade, n" new
```

That last step is where Tim trips:

```widget spot id=one-bracket-pair
prompt: Which line does the compiler refuse?
given:
  __global__ void cheer(
      float* loud, int n) {}
  float* d = nullptr; int n = 9;
code:
  cheer<<<4, 64>>>(d, n);
  hipLaunchKernelGGL(cheer,
    dim3(4), dim3(64), 0, 0,
    (d, n));
answer: 4
why: In brackets of their own, the two count as one. The kernel wants two.
because: stops elsewhere
fixed: d, n);
```

```widget cell id=launch-cheer
given:
  __global__ void cheer(
      float* loud, int n);
  float* d_loud; int n;
task: Launch cheer with the form: 4 blocks of 64 threads, no extra bytes, default stream. It gets d_loud and n.
ctx: fn void _q(float* d_loud, int n)
start: hipLaunchKernelGGL(
needs: hipLaunchKernelGGL
key:
  hipLaunchKernelGGL(cheer,
      dim3(4), dim3(64), 0, 0,
      d_loud, n);
accept: hipLaunchKernelGGL(cheer, 4, 64, 0, 0, d_loud, n);
reject: hipLaunchKernelGGL(cheer, dim3(64), dim3(4), 0, 0, d_loud, n); => structure mismatch
reject: hipLaunchKernelGGL(cheer, dim3(4), dim3(64), d_loud, n); => slots look missing
reject: hipLaunchKernelGGL(cheer, dim3(4), dim3(64), 0, 0, (d_loud, n)); => structure mismatch
reject: cheer<<<4, 64>>>(d_loud, n); => missing `hipLaunchKernelGGL`
reject: hipLaunchKernelGGL(cheer, dim3(4), dim3(64), 0, 0, d_loud, n) => missing `;`
coach: <<< => That is the short way. This time, fill in the form.
coach: HIP_CHECK => A launch returns nothing, so HIP_CHECK does not fit.
coach: cheer\s*,\s*(dim3\s*\(\s*)?64 => Blocks first.
coach: \(\s*d_loud => No brackets around what the kernel gets.
coach: hipLaunchKernel\s*\( => The name ends in GGL.
coach: ^(?![\s\S]*,\s*0\s*,\s*(0|nullptr)\s*[,)]) => Two zeros after the sizes: bytes and stream.
coach: [^;]\s*$ => One mark is missing at the very end.
miss: Kernel, blocks, threads, bytes, stream, then what the kernel gets.
```

You can now read and fill in the long form. <<qid:hip_intro_02>> asks for one.

```checkpoint
choose: What does the first `0` of the form say?
  (x) No extra bytes for each block | Yes. Chapter 3 has a use for them.
  ( ) Start at block 0 | Every block runs.
  ( ) Use GPU number 0 | That is chosen elsewhere.
choose: What does the second `0` say?
  ( ) No errors, please | If only it were so.
  ( ) Do not wait | A launch does not wait anyway.
  (x) Use the default stream | Yes. It is always there.
predict: A block of `dim3(16, 16)` has two sizes. How many threads is that?
  code:
    std::cout << 16 * 16;
  answer: 256
  why: 16 rows of 16 threads.
  miss: 16 rows, with 16 in each.
```

## Did it go well? {#intro.waiting}

Bernard has spoken. But was the microphone on? And did anybody turn a card? Those are two questions, and they have two answers at two moments.

A launch is no ordinary call. It returns nothing, so you cannot put `HIP_CHECK` around it. Ask afterwards:

```hip item id=cheer-once
__global__ void cheer(
    float* loud) {
  loud[threadIdx.x] = 1;
}
```

```hip body id=ask-after uses=cheer-once
int n = 256;
size_t bytes = n * sizeof(float);
float* d_loud = nullptr;
HIP_CHECK(
    hipMalloc(&d_loud, bytes));
cheer<<<1, 256>>>(d_loud);
HIP_CHECK(hipGetLastError());
```

[[last-error|hipGetLastError()]] returns the last error that HIP noted down, and wipes the note. Right behind a launch, it says whether the launch was accepted. If you had asked for a block of a million threads, you would hear of it here.

It does not say that the kernel worked. The kernel may not even have started. For that you have to wait:

```hip body id=now-wait
hipError_t report =
    hipDeviceSynchronize();
```

[[device-sync|hipDeviceSynchronize()]] holds the host until the GPU has done all its work. It returns a status as well, so `HIP_CHECK` fits around it. Trouble inside a kernel shows there or later, if at all.

```widget scene id=ask-then-wait
title: Launch, ask, wait
step: The host launches, and does not wait.
  lane host "launches"
  lane device "has an order" new
step: The host asks. Accepted. More is not known yet.
  lane host "hipGetLastError" read
  lane device "at work"
step: hipDeviceSynchronize: now the host waits.
  lane host "until it is done" wait
  lane device "at work"
step: The kernel is done, and the host goes on.
  lane host "reads the status"
  lane device "done"
```

So the [[launch-check-order|order]] is launch, ask, wait. Do not wait after every launch, though. The office would do little else. Wait when the host needs the result.

```widget spot id=old-news
prompt: Tim asked before the launch. Which line should ask again?
given: __global__ void cheer() {}
code:
  hipError_t news =
      hipGetLastError();
  cheer<<<4, 256>>>();
  HIP_CHECK(news);
answer: 4
why: That news is from before the launch. Ask again, behind it.
why 2: That is Tim's early question.
because: danger
fixed: HIP_CHECK(hipGetLastError());
```

You can now check a launch in the right order. That is what <<qid:hip_intro_06>> wants to see.

```checkpoint
choose: Why does a launch need `hipGetLastError()`?
  ( ) It makes the kernel start | The launch does that.
  (x) The launch itself returns nothing | Yes. So you ask for the news afterwards.
  ( ) It waits for the kernel | It does not wait.
choose: You check the launch, but never wait. What can you miss?
  (x) Trouble while the kernel runs | Yes. It may come long after your question.
  ( ) A launch that was refused | The check tells you that.
  ( ) A slip in the kernel's name | The compiler tells you that.
fill: Hold the host until the GPU is done.
  code:
    HIP_CHECK([[1]]());
  blank: hipDeviceSynchronize | the call
  wrong: hipGetLastError => That one asks. It does not wait.
  wrong: cudaDeviceSynchronize => That is the CUDA name.
  wrong: hipDeviceSynchronize() => Only the name. The round brackets are there already.
  why: It waits for all the work on the GPU, then reports.
```

## A crate nailed down {#intro.pinned}

The van has come for the cards. This morning the crate stood in the office. Now it stands behind the tea hut, because somebody needed the space. It is raining, and the driver has opinions.

Ordinary memory of the host is such a crate. The operating system may move it about. Your program does not notice: its address stays the same. But a GPU that fetches bytes by itself needs them to stay.

[[pinned-memory|Pinned memory]] stays put. The crate is nailed down. So a copy can take the direct way:

```widget scene id=nailed-down
title: Two ways to the GPU
step: An ordinary row. It may be moved at any time.
  row ordinary 1 0 1
  row "HIP's own" _ _ _
  row device ? ? ?
step: So the bytes often go into a nailed-down row of HIP's own first.
  row ordinary 1!read 0!read 1!read
  row "HIP's own" 1!new 0!new 1!new
  row device ? ? ?
step: Then they go to the GPU. Two copies.
  row ordinary 1 0 1
  row "HIP's own" 1!read 0!read 1!read
  row device 1!new 0!new 1!new
step: With a pinned row of your own, one copy is enough.
  row pinned 1!read 0!read 1!read
  row device 1!new 0!new 1!new
```

AMD says that this can make copies up to three times as fast. It has a price: the rest of the computer has less memory to share. So pin what you copy often, and leave the rest alone.

You ask for it with a [[pinned-alloc|call of its own]], and give it back with [[pinned-free|another]]:

```hip body id=nail-it-down
size_t bytes = 1000 * sizeof(int);
int* h_heads = nullptr;
HIP_CHECK(hipHostMalloc(
    &h_heads, bytes,
    hipHostMallocDefault));
HIP_CHECK(hipHostFree(h_heads));
```

The last value says which kind you want. This one is the ordinary kind. On AMD, the GPU gets an address for the row as well. So a kernel can use it with no copy, and reads the host's memory over the road between the two. Such memory is called [[mapped-memory|mapped]]. A kind whose name ends in `Mapped` says out loud that you want this.

Coming from CUDA: `cudaHostAlloc` has two names here. `hipHostAlloc` works too, but this book says `hipHostMalloc`.

```widget spot id=wrong-return
prompt: It compiles. Which line is wrong all the same?
code:
  float* h_loud = nullptr;
  HIP_CHECK(hipHostMalloc(
      &h_loud, 64,
      hipHostMallocDefault));
  HIP_CHECK(hipFree(h_loud));
answer: 5
why: It came from hipHostMalloc, so it goes back with hipHostFree.
because: danger
fixed: HIP_CHECK(hipHostFree(h_loud));
```

The manual says that `hipFree` does not take this pointer. Do not count on an error message. Each kind of memory has its own way back: `hipFree` for the device, `hipHostFree` for pinned memory of the host.

```widget cell id=pinned-room
given: float* h_loud; int n;
task: Get pinned room for n floats, of the kind hipHostMallocDefault. Let the call fill h_loud, and check it.
ctx: fn void _q(float* h_loud, int n)
start: HIP_CHECK(hipHostMalloc(
needs: HIP_CHECK
key:
  HIP_CHECK(hipHostMalloc(
      &h_loud, n * sizeof(float),
      hipHostMallocDefault));
accept: HIP_CHECK(hipHostMalloc(&h_loud, sizeof(float) * n, hipHostMallocDefault));
accept: HIP_CHECK(hipHostAlloc(&h_loud, n * sizeof(float), hipHostMallocDefault));
accept: hipError_t news = hipHostMalloc(&h_loud, n * sizeof(float), hipHostMallocDefault); HIP_CHECK(news);
accept: auto news = hipHostMalloc(&h_loud, n * sizeof(float), hipHostMallocDefault); HIP_CHECK(news);
accept: hipError_t news; news = hipHostMalloc(&h_loud, n * sizeof(float), hipHostMallocDefault); HIP_CHECK(news);
free: news
reject: HIP_CHECK(hipHostMalloc(h_loud, n * sizeof(float), hipHostMallocDefault)); => structure mismatch
reject: HIP_CHECK(hipHostMalloc(&h_loud, n, hipHostMallocDefault)); => size is in bytes
reject: HIP_CHECK(hipMalloc(&h_loud, n * sizeof(float))); => structure mismatch
reject: HIP_CHECK(hipHostMalloc(&h_loud, n * sizeof(float))); => has 2 arguments
reject: HIP_CHECK(hipHostMalloc(&h_loud, n * sizeof(float), hipHostMallocDefault)) => missing `;`
coach: cuda => This is HIP: hipHostMalloc
coach: ^(?![\s\S]*HIP_CHECK) => HIP_CHECK( ) goes around it.
coach: hipMallocHost => An old name. This book says hipHostMalloc, and gives the kind.
coach: hipMalloc\s*\( => That is room on the GPU.
coach: hipHostMalloc\s*\(\s*h_loud => The call needs the address of it: &
coach: \b4\b => Write the 4 as sizeof(float).
coach: ^(?![\s\S]*sizeof) => That counts floats. The call wants bytes.
coach: sizeof\s*\(\s*(?!float|\*|h_loud\[) => One float is the size you need.
coach: ^(?![\s\S]*hipHostMallocDefault) => The kind comes last: hipHostMallocDefault
coach: [^;]\s*$ => One mark is missing at the very end.
miss: The address of the pointer, bytes, kind. Then ) twice.
```

You can now get pinned memory and give it back. Try <<qid:hip_intro_03>> and <<qid:hip_intro_10>>.

```checkpoint
fill: `h_heads` came from `hipHostMalloc`. Give it back.
  given: int* h_heads = nullptr;
  code:
    HIP_CHECK([[1]](h_heads));
  blank: hipHostFree or hipFreeHost | the call
  wrong: hipFree => That is for memory of the device.
  wrong: free => That does not know memory from HIP.
  why: What hipHostMalloc gave, hipHostFree takes back.
choose: Why not pin all your memory?
  ( ) It is slower for copies | It is faster.
  (x) The rest of the computer has less left | Yes. A nailed-down crate is in the way.
  ( ) The GPU takes only one pinned row | It takes many.
choose: What often happens first when a row is not pinned?
  (x) It is copied into a pinned row of HIP's own | Yes. That is the detour.
  ( ) The copy fails | It works. It takes longer.
  ( ) A kernel of yours fetches it | You launched none. A copy is a call.
```

## Your place in the wave {#intro.lanes}

At the Shed, Tim knew it in his sleep: 32 to a bench. Ticket 50? Second bench, place 18. On his first day at the Bowl, he sent half a bench to the wrong place.

Your place on the bench has a name in code, the [[lane]]. A lane is a thread's place in its wave, and it counts from 0. You get it with the rest of a division:

```hip item id=my-lane
__global__ void find_lane(
    int* lanes) {
  int place = threadIdx.x;
  lanes[place] = place % warpSize;
}
```

[[warp-size|warpSize]] is the number of lanes in a wave. The word comes from CUDA, where a wave is called a warp. On `gfx942` it is 64. On many other AMD GPUs it is 32. So write the name, and never the number.

```widget scene id=benches-of-64
title: Thread 68 looks for its lane
step: Waves of 64.
  tile "wave 0" "threads 0 to 63"
  tile "wave 1" "threads 64 to 127"
step: Thread 68 is in the second wave. That one starts with thread 64.
  row "its wave" 64 65 66 67 68!read
step: Four places on. Thread 68 is lane 4.
  row "its wave" 64 65 66 67 68!read
  expr 68 % 64 is {4}
step: With waves of 32, it is in the third wave. Lane 4 again, by luck.
  row "its wave" 64 65 66 67 68!read
  expr 68 % 32 is {4}
```

Tim's ticket 50 has no such luck.

```widget predict id=ticket-50
prompt: Waves of 64. Which lane has thread 50?
code:
  std::cout << 50 % 64;
option: 18
  why: That was the Shed, with 32 to a bench.
option: 50 (x)
  why: Yes. It is still in the first wave.
option: 0
  why: That is thread 0, or thread 64.
```

```widget cell id=lane-no
task: In one line, make an int named lane_no for the lane of this thread. The block is one row of threads.
ctx: fn __global__ void _q()
start: int lane_no =
key:
  int lane_no =
      threadIdx.x % warpSize;
accept: int lane_no = threadIdx.x - threadIdx.x / warpSize * warpSize;
accept: int lane_no = threadIdx.x - warpSize * (threadIdx.x / warpSize);
accept: int lane_no = threadIdx.x & (warpSize - 1);
reject: int lane_no = threadIdx.x / warpSize; => structure mismatch
reject: int lane_no = threadIdx.x % 64; => hard-coded wave size
reject: int lane_no = threadIdx % warpSize; => structure mismatch
reject: int lane_no = warpSize % threadIdx.x; => structure mismatch
reject: lane_no = threadIdx.x % warpSize; => structure mismatch
reject: int lane_no = threadIdx.x % warpSize => missing `;`
coach: ^(?![\s\S]*\blane_no\b) => Letter for letter: lane_no
coach: warpsize => A capital S: warpSize
coach: \b(6[34]|3[12])\b => Write the name, not the number.
coach: / => That counts waves. We want the rest.
coach: Idx(?!\.) => It needs its .x
coach: blockIdx => The lane counts inside the block.
coach: warpSize\s*% => The other way round.
coach: ^\s*lane_no => Its type comes first.
coach: ^\s*(auto|unsigned|long|size_t|float)\b => Make it an int.
coach: [^;]\s*$ => One mark is missing at the very end.
miss: My place in the block, the sign for the rest, the size of a wave.
```

### Known only at run time

Is `warpSize` a number like any other? Nearly. Its value is fixed when the [[warp-size|program runs]], and not when the compiler reads your code. So it cannot be the size of a row:

```widget spot id=row-of-lanes
prompt: Which line does the compiler refuse?
code:
  int place = threadIdx.x;
  int row[warpSize];
  int next = place + 1;
answer: 2
why: A row needs its size while the compiler works.
```

### Blocks with rows

A block can have rows and columns, for pictures. Then waves are cut from one long line, row after row. Your place in that line is the [[flat-thread-index|flat index]]:

```hip item id=long-line
__global__ void in_line(
    int* out) {
  int above =
      threadIdx.y * blockDim.x;
  int flat = above + threadIdx.x;
  out[flat] = flat;
}
```

It is the sum for your own card again: full rows before mine, plus my place in the row.

### The office has to ask

`warpSize` exists only in code for the GPU. The host has a call for such questions. It gets the address of a box, the name of the fact, and the number of the GPU. A fact of this kind is an [[device-attribute|attribute]]. GPUs count from 0, like everything here:

```hip body id=ask-a-fact
int widest = 0;
HIP_CHECK(hipDeviceGetAttribute(
  &widest,
  hipDeviceAttributeMaxBlockDimX,
  0));
```

This one asks how wide a block may be. For the size of a wave, the name ends in `WarpSize`.

You can now find your lane, and never write 64 where a name belongs. Three questions are waiting: <<qid:hip_intro_04>>, <<qid:hip_intro_07>> and <<qid:hip_intro_08>>.

```checkpoint
predict: Waves of 64. What is the lane of thread 200?
  code:
    std::cout << 200 % 64;
  answer: 8
  why: Three full waves are 192 threads. Eight are left over.
  miss: Take 64 away until less than 64 is left.
choose: When is the value of `warpSize` known?
  ( ) When you write the code | You may know your GPU. The code should not.
  ( ) When the compiler reads it | Then it could be the size of a row.
  (x) When the program runs | Yes. So it cannot be the size of a row.
choose: The host wants to know the size of a wave. What does it use?
  ( ) warpSize | That exists only in code for the GPU.
  (x) hipDeviceGetAttribute | Yes. It asks one GPU for one fact.
  ( ) sizeof | That gives the bytes of a type.
```

## Recap {#intro.recap}

Tim has learned to count in bytes, to read reports, and to leave the crate where it is.

- Memory counts in bytes, so write `n * sizeof(float)`: <<sec:hip:intro.bytes>>.
- `hipMalloc` fills the pointer whose address it gets: <<sec:hip:intro.memory>>.
- Most calls return a status, and somebody reads it: <<sec:hip:intro.errors>>.
- In a copy, where to comes first: <<sec:hip:intro.copying>>.
- Round the blocks up, and send the last threads home: <<sec:hip:intro.last-stand>>.
- Launch, ask, wait: <<sec:hip:intro.waiting>>.
- What came from `hipHostMalloc` goes back with `hipHostFree`: <<sec:hip:intro.pinned>>.
- My lane is my place `% warpSize`: <<sec:hip:intro.lanes>>.

The ten questions of the Introductory tier start here: <<qid:hip_intro_01>>.
