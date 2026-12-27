## Barnaby has no letter {#ama.bounds}

A hundred letters, and teams of 40. You round up and call three teams. That makes 120 people, so twenty of them have nothing to do. One of the twenty is Barnaby.

The trouble is that he wants to help. Nobody has told him that there is no letter for him. His sum says slot 119, so off he goes, and he stamps whatever he finds there. Last week it was the dog. Parcel was halfway to Norway before anybody missed him.

The row ends at slot 99. Past that, both writing and reading are undefined behaviour. So every thread asks one question first: is my slot inside the row?

```cuda item id=postmark
__global__ void postmark(
    int* mail, int count) {
  int skip =
      blockIdx.x * blockDim.x;
  int mine = skip + threadIdx.x;
  if (mine < count) {
    mail[mine] += 1;
  }
}
```

`count` says how many letters there are. It is the number that travels beside the note. The `if` is called a [[bounds-check|bounds check]]. The bounds of a row are its two ends, and this check looks after the far one.

```widget scene id=spare
title: Ten letters, three teams of four
step: Twelve people, counted right through. count is 10.
  grid shift 3x4 groups=4 as=block on=0-11
step: Place 1 of team 1 gets slot 5. That is below 10, so there is a letter.
  grid shift 3x4 groups=4 as=block on=5
  expr {5 < 10}
step: Place 2 of team 2 gets slot 10. That is not below 10.
  grid shift 3x4 groups=4 as=block on=10
  expr {10 < 10}
step: Barnaby gets 11. He puts his stamp away.
  grid shift 3x4 groups=4 as=block on=11
  expr {11 < 10}
step: Ten letters are stamped, and the dog is not.
  grid shift 3x4 groups=4 as=block on=0-9 seen=10,11
```

It has to be `<` and not `<=`. A hundred letters have the slots 0 to 99. With `<=` one person too many gets through, and we know who he meets.

```widget spot id=one-too-many
title: One too many
prompt: Which line lets somebody past the end?
code:
  __global__ void tidy(
      int* mail, int count) {
    int mine = threadIdx.x;
    if (mine <= count) {
      mail[mine] = 0;
    }
  }
answer: 4
because: danger
fixed: if (mine < count) {
why: With 10 letters, this lets slot 10 through.
```

### Going home early

You can also turn the question round, and send people home who are not needed. Here one person in each team sharpens the pencils:

```cuda item id=sharpen
__global__ void sharpen(
    int* pencils) {
  if (threadIdx.x > 0) {
    return;
  }
  pencils[blockIdx.x] += 1;
}
```

`return;` ends the kernel for this one thread. All the others carry on. No value stands behind it, because a kernel hands nothing back. This is an [[early-return|early return]], and it can do the job of a bounds check too.

Which way is better? For the row, neither. Take the one that you read more quickly.

```widget cell id=send-barnaby-home
title: Send Barnaby home
task: In a kernel, int mine is the slot of this thread, and int count says how many letters there are. Send the thread home if there is no letter for it.
ctx: fn __global__ void _q(int* mail, int count, int mine)
start: if (
key: if (mine >= count) return;
accept: if (mine >= count) { return; }
accept: if (count <= mine) return;
accept: if (count <= mine) { return; }
accept: if (!(mine < count)) return;
accept: if (!(mine < count)) { return; }
accept: if (mine > count - 1) return;
accept: if (mine > count - 1) { return; }
accept: if (mine + 1 > count) return;
accept: if (mine - count >= 0) return;
accept: if (count - mine <= 0) return;
accept: if (mine < count) {} else return;
accept: if (mine < count) {} else { return; }
reject: if (mine > count) return; => structure mismatch
reject: if (mine < count) return; => structure mismatch
reject: if (mine >= count) return 0; => structure mismatch
reject: if (mine >= count) return => missing `;`
reject: if mine >= count return; => no bounds check
coach: ^\s*if\s*[^\s(] => The question needs round brackets.
coach: \breturn\s+[^;\s}] => Nothing stands behind return in a kernel.
coach: (count|mine)\s*\)\s*; => A ; right after the question ends it there.
coach: mine\s*==\s*count => And the people behind that one?
coach: mine\s*>\s*count\b(?!\s*-)|count\s*<\s*mine => What if mine equals count? That is past the end already.
coach: (mine\s*<=?\s*count|count\s*>=?\s*mine)\s*\)\s*\{?\s*return => That sends the busy ones home.
coach: \breturn\s*\}?\s*$ => One mark is missing behind return.
coach: ^(?![\s\S]*\breturn\b) => Now the word that ends the kernel for this thread.
miss: From left to right: if (no letter for me) return;
hint: The last letter lies in slot count - 1.
says: Barnaby has a cup of tea.
```

You can now keep spare threads away from the data. <<qid:cuda_ama_07>> wants the second way.

```checkpoint
predict: 50 letters, and 2 blocks of 32. How many threads have no letter?
  code:
    int letters = 50;
    std::cout << 2 * 32 - letters;
  answer: 14
  why: 64 threads for 50 letters.
choose: One thread comes to `return;` in a kernel. What ends?
  (x) The work of this one thread | Yes. The others carry on.
  ( ) The work of its whole block | Its neighbours do not notice.
  ( ) The launch | One person goes home, not the shift.
spot: Which line may already stamp the dog?
  code:
    __global__ void hurry(
        int* mail, int n) {
      int mine = threadIdx.x;
      mail[mine] += 1;
      if (mine >= n) {
        return;
      }
    }
  answer: 4
  because: danger
  fixed: if (mine < n) mail[mine] += 1;
  why: The question comes too late. The stamp is on him by then.
```

## Reading from one row, writing to another {#ama.several-rows}

Mr Tupper has put nine coins on a letter that costs four. He does so every week, to be on the safe side. What does he get back? And all the others? That takes three rows: what they paid, what the stamp costs, and what is left.

```cuda item id=what-is-left
__global__ void what_is_left(
    const int* paid,
    const int* price,
    int* left, int count) {
  int skip =
      blockIdx.x * blockDim.x;
  int mine = skip + threadIdx.x;
  if (mine < count) {
    left[mine] =
        paid[mine] - price[mine];
  }
}
```

A kernel may get several notes. Two of these lead to rows that are only read, so they carry the `const` from chapter 1. The third leads to the row for the results. There the kernel has to write, so it has none.

`const` works here as it does upstairs. The compiler refuses every line that writes through `paid`. And whoever rings the bell can see from the head of the kernel which row will come back changed. It is a promise to people, and nvcc makes sure that you keep it.

The same `mine` serves all three rows. Slot 7 of each belongs to the same letter. One `count` is enough as well, because the rows are equally long.

```widget scene id=two-in-one-out
title: One number, three rows
step: Two full rows, and one that waits.
  row paid 5 3 9
  row price 2 3 4
  row left _ _ _
step: The thread for slot 2 reads slot 2 of both.
  row paid 5 3 9!read
  row price 2 3 4!read
  row left _ _ _
step: 9 minus 4 is 5. Mr Tupper gets five coins back. That goes in slot 2 too.
  row paid 5 3 9
  row price 2 3 4
  row left _ _ 5!write
step: The others do the same, in any order.
  row paid 5 3 9
  row price 2 3 4
  row left 3!write 0!write 5
```

```widget cell id=only-look
title: Look at one, write in the other
task: Write a kernel called weigh with empty braces. It gets int* mail, which it only reads, and int* grams, in that order.
ctx: item
start: __global__ void weigh(
key:
  __global__ void weigh(
      const int* mail,
      int* grams) {}
accept: __global__ void weigh(int const* mail, int* grams) {}
reject: __global__ void weigh(int* mail, int* grams) {} => structure mismatch
reject: __global__ void weigh(const int* mail, const int* grams) {} => structure mismatch
reject: __global__ void weigh(int* grams, const int* mail) {} => structure mismatch
reject: void weigh(const int* mail, int* grams) {} => structure mismatch
reject: __global__ void weigh(const int* mail, int* grams); => structure mismatch
coach: ^\s*void => Which mark makes it a kernel?
coach: \b(mail|grams)\s*\[ => C++ allows that too. Here, use the star.
coach: const\s+int\s*\*\s*grams|int\s+const\s*\*\s*grams => It has to write in grams.
coach: \*\s*const => There, const holds the note still. Put it in front.
coach: ^(?![\s\S]*\bconst\b) => It must not change mail. Which word says so?
coach: \)\s*;?\s*$ => Now the braces.
miss: From left to right: mark, void, name(two notes) {}
hint: Take the head of what_is_left.
```

You can now hand a kernel several rows, and say which ones are safe. <<qid:cuda_ama_01>> has three of them.

```checkpoint
choose: What does `const int* paid` forbid?
  (x) Writing through paid | Yes. Reading is fine.
  ( ) Reading more than once | Look as often as you like.
  ( ) Any change to that row | Another note, without const, can do it.
spot: Which line does nvcc refuse?
  code:
    __global__ void refund(
        const int* paid, int* left) {
      int mine = threadIdx.x;
      left[mine] = paid[mine];
      paid[mine] = 0;
    }
  answer: 5
  why: paid is only for looking.
```

## How big is that? {#ama.bytes}

Ask a removal firm to move eleven things. "What things?" says the man. "Pianos, or teaspoons?" Computers ask the same. Memory is not counted in letters or prices. It is counted in [[byte|bytes]].

A byte is a small piece of memory. On common machines an `int` takes four of them, and so does a `float`. A `double` takes eight. You need not learn that, because C++ tells you. `sizeof(int)` is the number of bytes in one `int`.

```cuda body id=five-ints
int bytes = 5 * sizeof(int);
std::cout << bytes;
```

```output
20
```

How many, times the size of one: that is the whole sum. You will need it whenever you ask for memory or copy some.

Why not write 4? It would work on most computers. But `sizeof(int)` says what you are counting, and 4 might be teaspoons.

```widget scene id=boxes-of-bytes
title: A row of five ints
step: Each cell is one byte. A row of four makes one int.
  grid bytes 5x4 on=0-3
step: Five ints are 20 bytes.
  grid bytes 5x4 on=0-19
step: Forget sizeof, and you ask for 5 bytes. That is one int and a crumb.
  grid bytes 5x4 on=0-4
```

```widget cell id=own-bytes
title: Any number of ints
code:
  int n = {{n:int 1..500=25}};
  std::cout << n * sizeof(int);
output: {{4 * n}}
```

### A number that is never negative

Sizes are never below zero, and there is a type for that: [[unsigned-int|unsigned int]]. It holds whole numbers from 0 up. It has four bytes as well, and `threadIdx.x` is one of these.

Handle it with care, though. It has no way to say minus one:

```cuda body id=below-zero
unsigned int letters = 0;
letters = letters - 1;
std::cout << letters;
```

```output
4294967295
```

One less than nothing, and the hall is full to the roof. The number has turned over, like the counter in an old car. So we keep copying such numbers into an ordinary `int` before we do sums that may go below 0.

```widget cell id=room-for-doubles
title: Room for 300
task: Make an int called bytes: the number of bytes that 300 doubles need.
ctx: fn void _q()
start: int bytes =
key: int bytes = 300 * sizeof(double);
accept: int bytes = sizeof(double) * 300;
accept: int bytes = sizeof(double[300]);
accept: int bytes = 300 * (int)sizeof(double);
accept: int bytes = (int)(300 * sizeof(double));
accept: int bytes; bytes = 300 * sizeof(double);
reject: int bytes = 300; => structure mismatch
reject: int bytes = 300 * 8; => structure mismatch
reject: int bytes = 300 * sizeof(int); => structure mismatch
reject: int bytes = sizeof(300); => structure mismatch
reject: int bytes = 300 * sizeof(double) => missing `;`
coach: ^\s*bytes\b => Start with a type.
coach: ^\s*(auto|unsigned|size_t|std::size_t)\b => An int, please.
coach: bytes\s*\{ => Use = here.
coach: \*\s*8\b|\b8\s*\*|2400 => True on common machines. Let C++ say how big a double is.
coach: sizeof\s*\(\s*(int|float)\s*\) => These are doubles.
coach: sizeof\s*\(\s*300 => 300 goes outside. In the brackets stands the type.
coach: ^\s*int\s+bytes\s*=\s*300\s*;?\s*$ => That counts doubles, not bytes.
coach: [)0]\s*$ => One mark is missing at the very end.
miss: From left to right: int bytes = how many * sizeof(type);
hint: It is built like the sum for five ints.
```

You can now say how much room a row needs. The next two sections ask you for that again and again.

```checkpoint
choose: What does `sizeof(int)` count?
  ( ) The ints in a row | It looks at the type only.
  (x) The bytes in one int | Yes. On common machines that is 4.
  ( ) The digits of the number | They all get the same room.
predict: What does this print, when a double has 8 bytes?
  code: std::cout << 10 * sizeof(double);
  answer: 80
  why: Ten of them, 8 bytes each.
spot: Which line does not count bytes?
  code:
    // room for 30 ints
    int a = 30 * sizeof(int);
    // room for 900 floats
    int b = 900;
  answer: 4
  because: danger
  fixed: int b = 900 * sizeof(float);
  why: 900 bytes hold only 225 floats.
```

## Hiring a row in the hall {#ama.device-memory}

The hall has a memory of its own, the [[device-memory|device memory]]. As a rule, no sorter can reach a row that stands in the office. So before the shift starts, you hire a stretch of wall downstairs.

```cuda body id=hire-a-row
int* d_coins;
int bytes = 200 * sizeof(int);
cudaMalloc(&d_coins, bytes);
```

The first line makes a note, and nothing useful stands on it yet. The `d_` says that this note is for the device. The last line does the hiring. "Malloc" is short for memory allocation, which is a grand way to say: give me some room.

```widget anatomy id=malloc-line
given:
  int* d_coins;
  int bytes = 200 * sizeof(int);
code: cudaMalloc(&d_coins, bytes);
piece: cudaMalloc( | the call | It looks for free room in device memory.
piece: & | where the note lies | Without it, the call would only learn what stands on the note.
piece: d_coins, | the note | It gets filled in.
piece: bytes); | how much | In bytes, not in ints.
```

### Hand over the note itself

[[device-alloc|cudaMalloc]] has to write on your note. If you hand it `d_coins`, it gets a copy of what stands there, and that is nothing useful. So you hand it `&d_coins`. The `&` in front means: the place where this variable lies. Such a place is called an address. The call is like a form at the town hall. You do not read it out to the clerk. You push it across, so that he can fill it in.

The call hands back a status, like the wait in chapter 2. If there is not enough room, the status says so, and nothing else does. Then no slots were hired, and a kernel must not write there.

```widget scene id=keys
title: A note gets an address
step: A note with nothing on it yet.
  box d_coins int* ?
step: cudaMalloc marks off four slots, and writes on the note where they start.
  label d_coins -> wall[0] new
  row wall _ _ _ _
step: In the slots lies whatever somebody has left there.
  label d_coins -> wall[0]
  row wall 7 -3 0 88
step: Now they are yours. Fill them before you read them.
  label d_coins -> wall[0]
  row wall 5!write 1!write 0!write 2!write
step: After cudaFree, the old note still leads there. Do not follow it.
  label d_coins -> wall[0]
  row wall _ _ _ _
```

So a new row holds rubbish. It may look like zeros today, and like last week's shopping list tomorrow. Nobody sweeps up behind the last tenant.

When you are done, give the room back. That is one short line, [[cuda-free|cudaFree]] with the note:

```cuda body id=give-it-back
int* d_coins;
int bytes = 200 * sizeof(int);
cudaMalloc(&d_coins, bytes);
// here the hall would work
cudaFree(d_coins);
```

Forget it, and the slots stay taken until the program ends.

### Two things that look right

`d_coins` leads to the hall. You are in the office. So a line like `d_coins[0] = 1;` in `main` is undefined behaviour, and most often the program crashes.

And `sizeof(d_coins)` is the size of the note, not of the row. A note is small, wherever it leads.

```widget cell id=room-for-mail
title: Room for 500 letters
given:
  int* d_mail;
  int bytes = 500 * sizeof(int);
task: Ask for that much device memory. d_mail has to lead there.
ctx: fn void _q(int* d_mail, int bytes)
start: cudaMalloc(
key: cudaMalloc(&d_mail, bytes);
accept: cudaMalloc((void**)&d_mail, bytes);
accept: cudaMalloc(&d_mail, 500 * sizeof(int));
accept: cudaMalloc(&d_mail, sizeof(int) * 500);
accept: cudaMalloc(&d_mail, sizeof(int[500]));
accept: cudaMalloc(&d_mail, 500 * sizeof(d_mail[0]));
accept: cudaMalloc(&d_mail, 500 * sizeof(*d_mail));
reject: cudaMalloc(d_mail, bytes); => structure mismatch
reject: d_mail = cudaMalloc(bytes); => structure mismatch
reject: cudaMalloc(bytes, &d_mail); => structure mismatch
reject: cudaMalloc(&d_mail, 500); => structure mismatch
reject: cudaMalloc(&d_mail, bytes) => missing `;`
coach: ^\s*(int\s*\*?\s*)?d_mail\s*= => The row does not come back that way. Hand over the note.
coach: [mM]alloc\w*\s*\(\s*d_mail => It has to write on your note. Say where the note lies.
coach: \(\s*(bytes|500)\s*, => The note first, then the size.
coach: Managed => That is another kind of room. It comes later in this chapter.
coach: ^\s*int\s*\*\s*d_mail\s*; => d_mail is there already. Start with the call.
coach: \(\s*\*\s*d_mail => Which sign means: the place where this variable lies?
coach: ,\s*500\s*\) => 500 bytes are only 125 ints.
coach: ,\s*(2000|500\s*\*\s*4|4\s*\*\s*500)\s*\) => The number has a name: bytes
coach: ^\s*(cudamalloc|CudaMalloc|cuda_malloc|malloc|cudaMaloc)\b => Letter for letter: cudaMalloc
coach: \)\s*$ => One mark is missing at the very end.
miss: From left to right: the call(where the note lies, bytes);
hint: Tap the & in the line above.
says: Hired, until you give it back.
```

You can now hire memory on the device and give it back. <<qid:cuda_ama_02>> also keeps the status.

```checkpoint
choose: Why does `cudaMalloc` want `&d_mail`?
  ( ) To make the row longer | The bytes say how long it is.
  (x) To write an address into d_mail | Yes. For that it must know where d_mail lies.
  ( ) To copy the letters | Copying is another call.
choose: What lies in a new row on the device?
  ( ) Zeros | Perhaps today. Nobody promises it.
  (x) Nothing you can count on | Yes. Fill it first.
  ( ) A copy of the row upstairs | Nobody has carried anything yet.
spot: All this stands in main. Which line reaches into the wrong memory?
  code:
    int* d_mail;
    int h_mail[2] = {4, 1};
    int bytes = 2 * sizeof(int);
    cudaMalloc(&d_mail, bytes);
    h_mail[0] = 2;
    d_mail[0] = 1;
  answer: 6
  because: danger
  fixed: h_mail[1] = 1;
  why: d_mail leads to the hall, and main runs in the office.
```

## Down the stairs and up again {#ama.copying}

There is room downstairs now. But the letters are still in the office, so somebody has to carry them. That somebody is [[device-copy|cudaMemcpy]]. Say "cuda mem copy".

```widget anatomy id=memcpy-line
given:
  int h_coins[4] = {5, 1, 0, 2};
  int bytes = 4 * sizeof(int);
  int* d_coins = nullptr;
code:
  cudaMemcpy(d_coins, h_coins,
      bytes,
      cudaMemcpyHostToDevice);
piece: cudaMemcpy( | the call | It copies. The old row stays as it is.
piece: d_coins, | where to | The goal comes first, as in a = b.
piece: h_coins, | where from | The h_ is for host.
piece: bytes, | how much | In bytes again.
piece: cudaMemcpyHostToDevice | which way | From the host to the device: down the stairs.
piece: ); | the end | That is all it needs.
```

On the way back, two things change. The host row is the goal then, so it stands first. And the direction is called `cudaMemcpyDeviceToHost`. Read it aloud and you cannot go wrong: device to host.

```widget scene id=there-and-back
title: Three letters take the stairs
step: Numbers in the office, rubbish in the hall.
  row h_coins 5 1 9
  row d_coins 40 -2 7
step: A copy goes down. The office keeps its own.
  row h_coins 5!read 1!read 9!read
  row d_coins 5!write 1!write 9!write
step: A kernel adds a fee of 3. The office has not heard of it.
  row h_coins 5 1 9
  row d_coins 8!write 4!write 12!write
step: The copy comes up.
  row h_coins 8!write 4!write 12!write
  row d_coins 8!read 4!read 12!read
```

Why so many trips for one little sum? You are right to ask. Each trip takes time, and for three letters it is never worth it. So let the hall do as much as it can while the letters are there. Ten kernels in a row on the same letters need one trip down and one trip up. They do not need ten of each.

### Who waits?

Now you know why the program in chapter 2 needed no line for waiting. The copy up waits by itself, until the kernels before it are done and the data has arrived. Not every copy does that. After a copy down, the host may go on early, as soon as your numbers are safely set aside.

```widget predict id=no-way-back
title: Something is missing
prompt: What does this print?
given:
  __global__ void add_three(
      int* coins) {
    coins[threadIdx.x] += 3;
  }
code:
  int h_coins[2] = {5, 1};
  int bytes = 2 * sizeof(int);
  int* d_coins;
  cudaMalloc(&d_coins, bytes);
  cudaMemcpy(d_coins, h_coins,
      bytes,
      cudaMemcpyHostToDevice);
  add_three<<<1, 2>>>(d_coins);
  cudaDeviceSynchronize();
  cudaFree(d_coins);
  std::cout << h_coins[0];
option: 8
  why: That number was in the hall, and nobody carried it up.
option: 5 (x)
  why: Yes. The work was done, and then thrown away.
option: 3
  why: That is only the fee.
```

### It believes what you say

CUDA does not promise to check your story. If the direction does not fit the two rows, that is undefined behaviour. So is copying more bytes than one of the rows has. Perhaps you get an error. Perhaps you get a night with strange letters.

```widget spot id=wrong-way
title: Going up?
prompt: The result should go to the office. Which line is to blame?
given:
  int h_coins[4] = {0, 0, 0, 0};
  int* d_coins = nullptr;
  int bytes = 4 * sizeof(int);
code:
  cudaMemcpy(
    h_coins,
    d_coins,
    bytes,
    cudaMemcpyHostToDevice);
answer: 5
because: danger
fixed: cudaMemcpyDeviceToHost);
why: The rows say up. This line says down.
```

### Wiping a row

A row for results often starts at zero. [[device-memset|cudaMemset]] does that without a trip on the stairs. It takes the note, a value, and the number of bytes. But mind what it sets. It puts the value in every byte, and not in every `int`:

```cuda body id=ones-everywhere
int h_mail[2] = {0, 0};
int bytes = 2 * sizeof(int);
int* d_mail;
cudaMalloc(&d_mail, bytes);
cudaMemset(d_mail, 1, bytes);
cudaMemcpy(h_mail, d_mail, bytes,
    cudaMemcpyDeviceToHost);
cudaFree(d_mail);
std::cout << h_mail[0];
```

```output
16843009
```

Four bytes with a 1 in each make a rather large `int`. With 0 there is no such surprise. If all bytes are 0, the number is 0 too, whether `int` or `float`.

```widget cell id=up-the-stairs
title: Bring them up
task: The kernel is done. Copy the row d_mail to h_mail, in the office. int bytes is the size of the row.
ctx: fn void _q(int* h_mail, const int* d_mail, int bytes)
start: cudaMemcpy(
key:
  cudaMemcpy(h_mail, d_mail, bytes,
      cudaMemcpyDeviceToHost);
accept: cudaMemcpy(&h_mail[0], &d_mail[0], bytes, cudaMemcpyDeviceToHost);
accept: cudaMemcpy(h_mail, d_mail, bytes, cudaMemcpyDefault);
accept: cudaMemcpy((void*)h_mail, (void*)d_mail, bytes, cudaMemcpyDeviceToHost);
reject: cudaMemcpy(d_mail, h_mail, bytes, cudaMemcpyDeviceToHost); => puts the host pointer first
reject: cudaMemcpy(h_mail, d_mail, bytes, cudaMemcpyHostToDevice); => structure mismatch
reject: cudaMemcpy(h_mail, d_mail, cudaMemcpyDeviceToHost); => structure mismatch
reject: cudaMemcpy(h_mail, d_mail, bytes); => structure mismatch
reject: cudaMemcpy(h_mail, d_mail, bytes, cudaMemcpyDeviceToHost) => missing `;`
coach: HostToDevice => That goes down. You want to go up.
coach: sizeof\s*\(\s*d_mail => That is the size of the note. The size of the row is in bytes.
coach: cudaFree => Not yet. Here, only bring them up.
coach: cudaMemcpy\s*\(\s*&?\s*d_mail => The goal comes first.
coach: &\s*\w+\s*, => No & here. The copy only follows your notes.
coach: \(\s*h_mail\s*,\s*d_mail\s*,\s*cuda => How many bytes?
coach: ,\s*bytes\s*\) => And which way?
coach: \)\s*$ => One mark is missing at the very end.
miss: From left to right: the call(where to, where from, bytes, which way);
hint: The last part is one long word.
says: Mrs Quill has her results.
```

You can now carry rows both ways, and wipe one. Try <<qid:cuda_ama_03>> and <<qid:cuda_ama_04>> for the stairs, and <<qid:cuda_ama_06>> for the wiping.

```checkpoint
fill: This copies a row to the device. Which way is that?
  given:
    int h_mail[2] = {4, 1};
    int* d_mail = nullptr;
    int bytes = 2 * sizeof(int);
  code:
    cudaMemcpy(d_mail, h_mail,
        bytes,
        [[1]]);
  blank: cudaMemcpyHostToDevice | the direction
  wrong: cudaMemcpyDeviceToHost => That one goes up to the office.
  why: From the host to the device.
choose: Which row comes first in `cudaMemcpy`?
  ( ) The one on the host | Only on the way up.
  (x) The one that gets the data | Yes, as in a = b.
  ( ) The one that has the data | That one is second.
choose: What does `cudaMemset(p, 1, bytes)` do to a row of ints?
  ( ) Each int becomes 1 | It counts in bytes.
  (x) Each byte becomes 1 | Yes. So no int is 1.
  ( ) The first int becomes 1 | It does the whole row.
```

## The launch that never happened {#ama.errors}

At ten o'clock Mrs Quill rings for one team of 2000. That is too big, because a block has at most 1024 threads. So nobody comes. Nobody says anything either. At midnight she goes down to collect the results, and finds every letter exactly as she left it.

A launch hands nothing back, so it cannot tell you that it was refused. But CUDA remembers. You have to ask, right behind the launch:

```cuda item id=ink
__global__ void ink(int* mail) {
  mail[threadIdx.x] = 1;
}
```

```cuda body id=ask-after uses=ink
int* d_mail;
int bytes = 2000 * sizeof(int);
cudaMalloc(&d_mail, bytes);
ink<<<1, 2000>>>(d_mail);
cudaError_t state =
    cudaGetLastError();
bool started =
    state == cudaSuccess;
cudaFree(d_mail);
```

[[launch-error|cudaGetLastError]] gives you the last error that CUDA has noted down. If there is none, you get `cudaSuccess`. Then it wipes the slate. So ask after every launch, before other calls have had their chance to go wrong. Otherwise an old mistake may be blamed on an innocent kernel.

```widget scene id=refused
title: Nobody comes
step: The bell rings for a team of 2000.
  lane office "launches ink" new
  lane hall empty
  lane slate "nothing yet"
step: Nothing starts, and the host does not notice. The reason goes on the slate.
  lane office "goes on"
  lane hall empty
  lane slate "block too big" write
step: Now the host asks.
  lane office "cudaGetLastError" new
  lane hall empty
  lane slate "block too big" read
step: It knows, and the slate is clean again.
  lane office "state is not cudaSuccess"
  lane hall empty
  lane slate "nothing yet"
```

```widget spot id=asked-twice
title: Asked twice
prompt: The launch was refused, but this prints nothing. Which line is to blame?
given:
  __global__ void ink(int* mail) {}
  int* d_mail = nullptr;
code:
  ink<<<1, 2000>>>(d_mail);
  cudaError_t state =
      cudaGetLastError();
  if (cudaGetLastError()
      != cudaSuccess) {
    std::cout << "no ink\n";
  }
answer: 4
because: danger
fixed: if (state
why: The first question has wiped the slate, so the second one finds nothing. The answer is in state.
why 1: That one was refused, but it says nothing.
why 3: This one hears the reason, and state keeps it.
```

### In words, please

A status is a number inside, and nobody knows them by heart. [[error-status|cudaGetErrorString]] turns it into a short text:

```cuda item id=tell-me
void tell_me(cudaError_t state) {
  std::cerr << "CUDA says: ";
  std::cerr <<
      cudaGetErrorString(state);
}
```

[[cerr|std::cerr]] is new too. It is the sister of `std::cout`, and works in the same way. It is for bad news. Many programs send their results into a file, and then the bad news still shows on the screen.

What gets a launch refused? A block that is too big is the classic. Other things that the GPU cannot offer are refused as well. But a wrong sum is no error to CUDA. If you stamp the same letter twice, the status is `cudaSuccess`, and the letter looks silly.

### Two kinds of trouble

`cudaGetLastError`, right behind the launch, tells you whether the kernel could start. It does not know how the work went, because the hall may still be busy. Trouble inside a running kernel shows up later, in the status of a call that waits. So careful programs ask twice: once after the launch, and once after the wait. If a kernel has crashed, the hall is usually closed for the rest of the program.

```widget cell id=say-so
title: Bad news
task: state is what cudaMalloc has handed back. If it is not cudaSuccess, print the words no room and a new line, on the screen for bad news.
ctx: fn void _q(cudaError_t state)
start: if (
key:
  if (state != cudaSuccess) {
    std::cerr << "no room\n";
  }
accept: if (state != cudaSuccess) std::cerr << "no room\n";
accept: if (state != cudaSuccess) { std::cerr << "no room" << '\n'; }
accept: if (state != cudaSuccess) std::cerr << "no room" << '\n';
accept: if (state != cudaSuccess) { std::cerr << "no room" << "\n"; }
accept: if (state != cudaSuccess) std::cerr << "no room" << "\n";
accept: if (state != cudaSuccess) { std::cerr << "no room" << std::endl; }
accept: if (state != cudaSuccess) std::cerr << "no room" << std::endl;
accept: if (cudaSuccess != state) { std::cerr << "no room\n"; }
accept: if (!(state == cudaSuccess)) { std::cerr << "no room\n"; }
accept: if (state != 0) { std::cerr << "no room\n"; }
accept: if (state) { std::cerr << "no room\n"; }
accept: if (state != cudaSuccess) { std::cerr << "no room"; std::cerr << "\n"; }
accept: if (state != cudaSuccess) { std::cerr << "no room"; std::cerr << '\n'; }
accept: if (state == cudaSuccess) {} else { std::cerr << "no room\n"; }
reject: if (state == cudaSuccess) { std::cerr << "no room\n"; } => structure mismatch
reject: if (state != cudaSuccess) { std::cout << "no room\n"; } => structure mismatch
reject: if (state = cudaSuccess) { std::cerr << "no room\n"; } => `=` assigns
reject: if (state != cudaSuccess) { std::cerr << "no room"; } => structure mismatch
reject: if (state != cudaSuccess) { std::cerr << "no room\n" } => missing `;`
coach: ^\s*if\s*[^\s(] => The question needs round brackets.
coach: \(\s*state\s*=[^=] => One = stores. You want to ask.
coach: state\s*==\s*cudaSuccess\s*\)\s*\{?\s*std => That speaks up when all is well.
coach: cudaSuccess\s*\)\s*; => A ; ends the question there.
coach: \breturn\b => Only print here. Nobody goes home yet.
coach: \bcout\b => That is the other sister.
coach: (^|[^:\w])cerr\b => Put std:: in front of cerr.
coach: "no room"\s*;?\s*\}?\s*$ => Now go down a line.
coach: ("|'|endl)\s*\}?\s*$ => The print line needs its own ;
miss: Fill this in: if ( not a success ) { print line }
hint: != means: is not.
says: Better to hear it now than at midnight.
```

You can now find out whether a launch has started, and say it in words. <<qid:cuda_ama_05>> puts both together.

```checkpoint
choose: A launch is refused. What does the host do?
  (x) It goes on with its next line | Yes, and it does not say a word.
  ( ) It stops the program | That would at least be a sign.
  ( ) It tries a smaller block | CUDA does not haggle.
choose: What does `cudaGetLastError` do with the error?
  ( ) It only reads it | Ask again, and the answer has changed.
  (x) It hands it over and clears it | Yes. So keep the answer.
  ( ) It repairs it | That job is yours.
choose: Something goes wrong inside a running kernel. When do you hear of it?
  ( ) On the launch line | That one is over too soon.
  (x) At a later call, such as one that waits | Yes, if you look at its status.
  ( ) Never | You do, if you ask.
```

## The whole night, start to finish {#ama.whole-program}

You have all the pieces now. Here they are in one file, from the first line to the last. A hundred letters get a postmark:

```cuda program id=whole-night
#include <cuda_runtime.h>
#include <iostream>

__global__ void postmark(
    int* mail, int count) {
  int skip =
      blockIdx.x * blockDim.x;
  int mine = skip + threadIdx.x;
  if (mine < count) {
    mail[mine] += 1;
  }
}

int main() {
  int h_mail[100] = {};
  int bytes = 100 * sizeof(int);
  int* d_mail;
  cudaMalloc(&d_mail, bytes);
  cudaMemcpy(d_mail, h_mail,
      bytes,
      cudaMemcpyHostToDevice);
  postmark<<<3, 40>>>(
      d_mail, 100);
  cudaMemcpy(h_mail, d_mail,
      bytes,
      cudaMemcpyDeviceToHost);
  cudaFree(d_mail);
  std::cout << h_mail[0] << ' '
            << h_mail[99] << '\n';
}
```

```output
1 1
```

The empty braces in `h_mail[100] = {}` fill the row with zeros. So every letter starts without a postmark. At the end the first one has one, and so has the last one.

Three teams of 40 are 120 people. Twenty of them find no letter and leave everything alone, because the kernel has a bounds check.

The night has [[five-steps|five steps]], and nearly every CUDA program has them somewhere: hire, copy down, launch, copy up, give back.

```widget anatomy id=five-lines
title: The five steps
given:
  __global__ void postmark(
      int* mail, int count) {}
  int h_mail[100] = {};
  int bytes = 100 * sizeof(int);
  int* d_mail;
code:
  cudaMalloc(&d_mail, bytes);
  cudaMemcpy(d_mail, h_mail, bytes,
      cudaMemcpyHostToDevice);
  postmark<<<3, 40>>>(d_mail, 100);
  cudaMemcpy(h_mail, d_mail, bytes,
      cudaMemcpyDeviceToHost);
  cudaFree(d_mail);
piece: cudaMalloc(&d_mail, bytes); | one: hire | A stretch of wall for 100 letters.
piece: cudaMemcpy(d_mail, h_mail, bytes, | two: copy down | The hall gets the letters.
piece: cudaMemcpyHostToDevice | still two | It says which way.
piece: ); | the end of two | The hall has what it needs.
piece: postmark<<<3, 40>>>(d_mail, 100); | three: launch | 120 threads for 100 letters.
piece: cudaMemcpy(h_mail, d_mail, bytes, | four: copy up | It waits for the kernel.
piece: cudaMemcpyDeviceToHost | still four | The other way.
piece: ); | the end of four | The office has it back.
piece: cudaFree(d_mail); | five: give back | The wall is free again.
```

The first line of the file brings in `cudaMalloc` and its whole family. They live in the header `cuda_runtime.h`.

### Two letters that save a night

The `h_` and the `d_` are only a habit. C++ does not care, and neither does nvcc. But look at `postmark<<<3, 40>>>(h_mail, 100)`. The compiler is happy with that line, because both rows have the same type. You are not, because you can see an `h_` going downstairs. The kernel would get a note to a row that it usually cannot reach.

```widget scene id=five-steps
title: Who is busy?
step: One. The office hires a stretch of wall.
  lane office cudaMalloc new
  lane stairs quiet
  lane hall "a free row"
step: Two. The letters go down.
  lane office waits
  lane stairs "100 letters down" new
  lane hall "the letters arrive"
step: Three. The bell rings, and the hall works.
  lane office "goes on at once"
  lane stairs quiet
  lane hall "120 threads" new
step: Four. The copy waits for the hall. Then the letters come up.
  lane office waits
  lane stairs "100 letters up" new
  lane hall done
step: Five. The wall is given back. Good night.
  lane office cudaFree new
  lane stairs quiet
  lane hall "nobody there"
```

```widget spot id=too-tidy
title: Too tidy
prompt: Nobody needs the row d_spare any more. But somebody tidies up too much. In which line?
given:
  __global__ void postmark(
      int* mail, int count) {}
  int h_mail[9] = {};
  int* d_mail = nullptr;
  int* d_spare = nullptr;
  int bytes = 9 * sizeof(int);
code:
  postmark<<<3, 3>>>(d_mail, 9);
  cudaDeviceSynchronize();
  cudaFree(d_mail);
  cudaMemcpy(h_mail, d_mail, bytes,
      cudaMemcpyDeviceToHost);
answer: 3
because: danger
fixed: cudaFree(d_spare);
why: The copy below still needs d_mail. That row goes back last.
```

Nobody looks at a status in this program. That keeps the page short. In a program that matters, look.

### At home

If you have the CUDA Toolkit, save the program as `night.cu` and open a command window in that folder. nvcc needs an ordinary C++ compiler beside it. On Linux that is usually g++. There you type this:

```text
nvcc night.cu -o night
./night
```

On Windows, that second compiler is Microsoft's. Open the window called "x64 Native Tools", which comes with the C++ part of Visual Studio. There you type `nvcc night.cu -o night.exe`, and then `.\night`.

The first line works without a GPU. The second one needs a computer with one from NVIDIA. And on a Mac? There is no current toolkit for it, but this page does not mind.

You can now read a whole CUDA program, and name its five steps in your sleep.

```checkpoint
choose: Which step comes right before the launch?
  ( ) The copy up | There is nothing to fetch yet.
  (x) The copy down | Yes. The hall needs letters.
  ( ) cudaFree | That one goes last.
choose: What does `d_mail` tell you?
  (x) By habit, it leads to the device | Yes. For people, not for the compiler.
  ( ) nvcc puts it on the device | A name moves nothing.
  ( ) It holds doubles | The type says int.
spot: Which line sends the hall to the wrong row?
  given:
    __global__ void sweep(
        int* mail) {}
    int bytes = sizeof(int);
  code:
    int h_mail[1] = {7};
    int* d_mail;
    cudaMalloc(&d_mail, bytes);
    cudaMemcpy(d_mail, h_mail, bytes,
        cudaMemcpyHostToDevice);
    sweep<<<1, 1>>>(h_mail);
  answer: 6
  because: danger
  fixed: sweep<<<1, 1>>>(d_mail);
  why: h_mail lies in the office.
```

## One row, two sides {#ama.unified}

All this carrying makes your arms long. There is another kind of memory, for people who would rather not carry. Think of a shelf with legs. Whoever needs it finds it on his own floor.

```cuda item id=one-more
__global__ void one_more(
    int* coins) {
  coins[threadIdx.x] += 1;
}
```

```cuda body id=shelf-with-legs uses=one-more
int* coins;
int bytes = 2 * sizeof(int);
cudaMallocManaged(&coins, bytes);
coins[0] = 6;
coins[1] = 3;
one_more<<<1, 2>>>(coins);
cudaDeviceSynchronize();
std::cout << coins[0] << ' '
          << coins[1];
cudaFree(coins);
```

```output
7 4
```

There is one row and one note. `main` writes through it, and so does the kernel. No line copies anything, and that is why the name has no `h_` and no `d_`.

This is [[unified-memory|unified memory]], also called managed memory. `cudaMallocManaged` is called in the same way as `cudaMalloc`: the place of your note, then the bytes. And `cudaFree` gives it back.

### What the legs do not do

On most computers the numbers still take the stairs. CUDA moves them for you, when they are needed. So the lines are gone, but the trips are not, and trips take time. A program that counts every second may still do its own carrying.

And nobody waits for you. The launch returns at once, as always. If `main` looks at `coins` while the hall is still writing, it may see old numbers, or the program may crash. So the host waits first:

```widget scene id=one-key
title: One row, one floor at a time
step: The office fills the row.
  lane office "writes 6 and 3" new
  lane hall "has not started"
  row coins 6!write 3!write
step: The bell rings. The office keeps its hands off.
  lane office waits wait
  lane hall "adds 1"
  row coins 6 3
step: The hall works on the same row.
  lane office waits wait
  lane hall "adds 1" write
  row coins 7!write 4!write
step: The wait is over, and the office may look.
  lane office "reads 7 and 4" read
  lane hall done
  row coins 7!read 4!read
```

```widget spot id=peeping
title: Peeping
prompt: Which line looks too early?
given:
  __global__ void ink(int* mail) {}
  int* mail = nullptr;
code:
  ink<<<4, 64>>>(mail);
  int seen = mail[0];
  cudaDeviceSynchronize();
  int sure = mail[0];
answer: 2
because: danger
fixed: int seen;
why: The hall may be in the middle of it. Make the box here, and fill it below the wait.
```

When is it worth it? For a first version, for trying things out, or when it is hard to say which numbers will be needed where. You can always write the copies later.

```widget cell id=one-key-only
title: Room for both
given:
  int* mail;
  int bytes = 40 * sizeof(int);
task: Ask for a row that host and device can both use. mail has to lead there.
ctx: fn void _q(int* mail, int bytes)
start: cudaMalloc
key: cudaMallocManaged(&mail, bytes);
accept: cudaMallocManaged((void**)&mail, bytes);
accept: cudaMallocManaged(&mail, 40 * sizeof(int));
accept: cudaMallocManaged(&mail, sizeof(int) * 40);
accept: cudaMallocManaged(&mail, sizeof(int[40]));
accept: cudaMallocManaged(&mail, 40 * sizeof(mail[0]));
accept: cudaMallocManaged(&mail, 40 * sizeof(*mail));
reject: cudaMalloc(&mail, bytes); => structure mismatch
reject: cudaMallocManaged(mail, bytes); => structure mismatch
reject: cudaMallocManaged(&mail, 40); => structure mismatch
reject: cudaMallocManaged(bytes, &mail); => structure mismatch
reject: cudaMallocManaged(&mail, bytes) => missing `;`
coach: ^\s*cudaMalloc\s*\( => That row is for the device only.
coach: cudaMallocHost|cudaHostAlloc => Both sides can use that too, and chapter 5 comes to it. Here, take the call from this section.
coach: cudaFree => Not yet. Here, only ask for the room.
coach: ^\s*cudaMallocManaged\s*\(\s*mail => Say where the note lies: which sign?
coach: ,\s*40\s*\) => In bytes, please.
coach: ,\s*(160|40\s*\*\s*4|4\s*\*\s*40)\s*\) => Write bytes.
coach: \(\s*bytes => The note first, then the size.
coach: \)\s*$ => One mark is missing at the very end.
miss: From left to right: the call(where the note lies, bytes);
hint: The name is cudaMalloc, and then one more word.
```

You can now let one row serve both sides. That is all <<qid:cuda_ama_09>> asks for.

```checkpoint
choose: What do you no longer write?
  (x) The copies | Yes. CUDA moves the numbers.
  ( ) The launch | Nobody rings the bell for you.
  ( ) The line that gives the memory back | cudaFree stays.
choose: A kernel has been launched. What do you do before `main` reads the row?
  ( ) Copy it up | There is only one row.
  (x) Wait until the hall is done | Yes. That line stays.
  ( ) Nothing | The hall may still be at work.
choose: What about the trips on the stairs?
  ( ) There are none any more | Then how would the hall get the numbers?
  (x) They still happen, without your lines | Yes. And they still take time.
```

## Changing a row where it stands {#ama.in-place}

Four sacks of mail stand at the back door. The van takes nothing under 5 kilos, so light sacks are filled up with old newspapers. The heavy ones stay as they are.

```cuda item id=fill-up
__global__ void fill_up(
    float* sack) {
  int mine = threadIdx.x;
  sack[mine] =
      fmaxf(sack[mine], 5.0f);
}
```

```cuda body id=four-sacks uses=fill-up
float* sack;
int bytes = 4 * sizeof(float);
cudaMallocManaged(&sack, bytes);
sack[0] = 2.5f;
sack[1] = 11.0f;
sack[2] = 5.0f;
sack[3] = 0.5f;
fill_up<<<1, 4>>>(sack);
cudaDeviceSynchronize();
for (int k = 0; k < 4; ++k) {
  std::cout << sack[k] << ' ';
}
cudaFree(sack);
```

```output
5 11 5 5
```

`fmaxf` takes two `float`s and hands back the [[float-max|larger one]]. Its brother `fminf` hands back the smaller one. For the sack of 2.5 kilos, the larger of 2.5 and 5 is 5.

There is only one row here. Each thread reads its slot, works something out, and writes the result into the same slot. This is called working [[in-place|in place]]. It saves memory. The old number is gone, though, so only do it when nobody will ask for it. (Four sacks and four threads: that is why there is no bounds check. Usually you need one.)

```widget scene id=same-slot
title: Two sacks, two threads
step: The van wants 5 kilos or more.
  row sack 2.5 11
step: Each thread reads its own slot.
  row sack 2.5!read 11!read
  lane place_0 "fmaxf(2.5f, 5.0f)"
  lane place_1 "fmaxf(11.0f, 5.0f)"
step: Each one has its result in hand.
  row sack 2.5 11
  lane place_0 "has 5"
  lane place_1 "has 11"
step: Back into the same slots.
  row sack 5!write 11!write
  lane place_0 done
  lane place_1 done
```

### With a zero, it gets a name

Take 0 in place of the 5. Every negative number becomes 0 then, and all the others stay. That little step is called ReLU. Many people say "ray-loo". Programs that recognise cats in photos do it millions of times. You will meet the name in tasks, and now you know that there is nothing behind it.

### Not your neighbour's slot

In place is safe as long as everybody stays at his own slot. Trouble starts when a thread reads the slot next door while its owner is changing it. Did it get the old number or the new one? Nobody can say. If you need your neighbour's number, write the results into a second row.

```widget predict id=heavy-limit
title: Not too heavy
prompt: The postman has a bad back. What does this print?
code:
  float a = fminf(31.0f, 20.0f);
  float b = fminf(12.5f, 20.0f);
  std::cout << a << ' ' << b;
option: 31 20
  why: That is the larger one, twice.
option: 20 12.5 (x)
  why: Yes. The smaller one, each time.
option: 20 20
  why: A sack of 12.5 is fine as it is.
```

```widget cell id=heavy-sacks
title: Mind his back
task: Do that to a row. float* sack and int mine are given. If the sack in slot mine has more than 20 kilos, it becomes 20. Use fminf, in place.
ctx: fn __global__ void _q(float* sack, int mine)
start: sack[mine] =
key:
  sack[mine] =
      fminf(sack[mine], 20.0f);
accept: sack[mine] = fminf(20.0f, sack[mine]);
accept: sack[mine] = fminf(sack[mine], 20.f);
accept: sack[mine] = fminf(sack[mine], 20);
accept: sack[mine] = fminf(sack[mine], 20.0);
accept: float old = sack[mine]; sack[mine] = fminf(old, 20.0f);
accept: float w = sack[mine]; sack[mine] = fminf(w, 20.0f);
reject: fminf(sack[mine], 20.0f); => structure mismatch
reject: sack[mine] = fmaxf(sack[mine], 20.0f); => structure mismatch
reject: sack[mine] = 20.0f; => structure mismatch
reject: sack = fminf(sack, 20.0f); => structure mismatch
reject: sack[mine] = fminf(sack[mine], 20.0f) => missing `;`
coach: fmaxf => That makes every sack at least 20 kilos.
coach: ^\s*fminf => And where does the result go?
coach: ^\s*sack\s*= => Which slot?
coach: fminf\s*\(\s*sack\s*, => fminf wants two numbers. Which slot?
coach: \)\s*$ => One mark is missing at the very end.
miss: From left to right: the slot = fminf(the slot, 20.0f);
hint: Look at the last line of fill_up.
says: His back says thank you.
```

You can now change a row without a second one. <<qid:cuda_ama_08>> asks for the famous one.

```checkpoint
predict: What does this print?
  code: std::cout << fmaxf(-2.5f, 0.0f);
  answer: 0
  why: 0 is larger than -2.5.
choose: Why does no thread disturb another in `fill_up`?
  ( ) They take turns | Nobody has said so.
  (x) Each one has a slot of its own | Yes, and stays there.
  ( ) They only read | They write as well.
spot: Which line reads a slot that another thread may be changing?
  code:
    __global__ void lean(
        const float* old,
        float* sack) {
      int mine = threadIdx.x;
      float own = old[mine];
      float next = sack[mine + 1];
      sack[mine] = own + next;
    }
  answer: 6
  because: danger
  fixed: float next = old[mine + 1];
  why: That slot belongs to the thread next door. In old, nobody writes.
```

## Which row, which slot {#ama.columns}

The wall in the hall has rows and columns, like a big cupboard with pigeonholes. (The pigeons have left.) For CUDA it is still one long row of slots. In chapter 2 you went from a place on the sheet to its slot. Now you need the way back. Your thread knows its slot. Where on the wall is that?

```widget scene id=unroll
title: Where is slot 9?
step: Three rows, four slots in each. The numbers run on from row to row.
  grid wall 3x4 on=9
step: How many full rows fit into 9? 9 / 4 is 2, so it is row 2.
  grid wall 3x4 on=8-11 seen=0-7
  expr {9 / 4}
  box my_row int 2 new
step: What is left over? 9 % 4 is 1, so it is column 1.
  grid wall 3x4 on=1,5,9
  expr {9 % 4}
  box my_row int 2
  box my_column int 1 new
step: And back again, to be sure.
  grid wall 3x4 on=9
  expr 2 * 4 + 1 = {9}
```

Both sums use the width, which is how many slots stand in one row. Dividing gives the row, because C++ drops what is left over. And `%` gives the column, because it keeps exactly that part, the remainder. Together they lead back to the same slot, as step 4 shows.

```cuda body id=way-back
int slot = 9;
int my_row = slot / 4;
int my_column = slot % 4;
std::cout << my_row << ' '
          << my_column;
```

```output
2 1
```

It feels natural to divide by the number of rows. Resist it. To find out how many pages you have read, you divide by the lines on a page, and not by the pages in the book.

```widget predict id=slot-17
title: Another wall
prompt: This wall has 5 slots in a row. What does this print?
code:
  int slot = 17;
  std::cout << slot / 5 << ' '
            << slot % 5;
option: 2 3
  why: Row and column are swapped.
option: 3 2 (x)
  why: Yes. Three full rows are 15, and 2 are left over.
option: 3.4 2
  why: C++ drops the .4.
```

### One number for each column

Say every column of the wall is for one country, and each country costs something extra. Column 0 is home, and column 3 is a long way away. Then you need a short list with one number for each column. Which one belongs to your letter? The one with the number of your column:

```cuda body id=extra-charge
int extra[4] = {0, 2, 5, 9};
int slot = 7;
int price = 10 + extra[slot % 4];
std::cout << price;
```

```output
19
```

Slot 7 is in column 3, so its letter goes far. A number like this, added to everything in one column, is called a [[column-bias|bias]] in tasks. It has nothing against you.

```widget cell id=which-row
title: Which row is it?
task: A wall has 12 slots in a row. int slot is given. Make an int called my_row: the row of that slot.
ctx: fn __global__ void _q(int slot)
start: int my_row =
key: int my_row = slot / 12;
accept: int my_row; my_row = slot / 12;
accept: auto my_row = slot / 12;
accept: int w = 12; int my_row = slot / w;
free: w
accept: int my_row = (slot - slot % 12) / 12;
reject: int my_row = slot % 12; => structure mismatch
reject: int my_row = 12 / slot; => structure mismatch
reject: int my_row = slot * 12; => structure mismatch
reject: int my_row = slot / 12 + 1; => structure mismatch
reject: int my_row = slot / 12 => missing `;`
coach: ^\s*my_row\b => Start with a type.
coach: =\s*slot\s*%\s*12\s*;?\s*$ => That is the column.
coach: 12\s*/ => Turn it round.
coach: \+\s*1 => Rows count from 0.
coach: slot\s*\* => How many full rows fit into slot?
coach: 12\s*\)?\s*$ => One mark is missing at the very end.
miss: From left to right: int my_row = slot, divided by the width;
hint: Look at slot 9.
```

You can now find your row and your column from a single number. <<qid:cuda_ama_10>> has a bias in it.

```checkpoint
predict: What does this print?
  code: std::cout << 23 % 6;
  answer: 5
  why: Three rows of 6 are 18, and 5 are left over.
choose: Which sum gives you the row?
  (x) The slot, divided by the width | Yes. Full rows only.
  ( ) The slot, divided by the number of rows | It is the length of a row that counts.
  ( ) The slot % the width | That is the column.
spot: A wall has 3 rows of 8 slots. Which line gives the wrong row?
  code:
    int slot = 20;
    int column = slot % 8;
    int line = slot / 3;
  answer: 3
  because: danger
  fixed: int line = slot / 8;
  why: 20 / 3 is 6. There is no row 6.
```

## Recap {#ama.recap}

The whole night is yours now, bell and stairs included.

- Ask `mine < count` before you touch a row: <<sec:cuda:ama.bounds|Barnaby has no letter>>.
- `const` marks a row that is only read: <<sec:cuda:ama.several-rows|Reading from one row>>.
- Memory is counted in bytes, so use `sizeof`: <<sec:cuda:ama.bytes|How big is that?>>
- `cudaMalloc` fills in your note, and `cudaFree` gives the room back: <<sec:cuda:ama.device-memory|Hiring a row>>.
- `cudaMemcpy` wants the goal first: <<sec:cuda:ama.copying|Down the stairs>>.
- After a launch, ask `cudaGetLastError()`: <<sec:cuda:ama.errors|The launch that never happened>>.
- With unified memory the host still has to wait: <<sec:cuda:ama.unified|One row, two sides>>.
- Divide by the width for the row, use `%` for the column: <<sec:cuda:ama.columns|Which row, which slot>>.

The Amateur tier has ten questions. Start with <<qid:cuda_ama_01>>.
