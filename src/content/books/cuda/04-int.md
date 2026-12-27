## A tub in the middle {#int.shared}

So far every sorter has worked alone. From now on the teams are real teams, and each of them gets a tub. It stands in the middle, so close that nobody has to get up. What one sorter puts in, any other in the team can take out.

In code, the tub is a row with `__shared__` in front, inside the kernel:

```cuda item id=button-tub
__global__ void empty_pockets() {
  __shared__ int buttons[32];
  int found = threadIdx.x % 3;
  buttons[threadIdx.x] = found;
}
```

Look at the two boxes. `found` is an ordinary variable, so every thread has its own. A team of 32 has 32 of them. `buttons` exists once for the whole team. This is [[shared-memory|shared memory]].

Shared with whom? Only with your own block. The team next door has a tub too, under the same name, and nobody reaches across. When a block is done, its tub is gone.

And what lies in a new tub? Whatever was left in it. Nobody washes it, so you may find half a sandwich. You cannot give it first values either. The compiler refuses that. The threads have to fill it themselves.

### Four places to put a number

That makes four [[memory-kinds|kinds of memory]], and the difference is how far you have to walk.

- Your pocket holds your own variables. Nobody else can see them, and as a rule nothing is quicker.
- The tub is shared memory. Your team can reach it. It is quick, but small.
- The wall is called global memory. All the rows from `cudaMalloc` are there. Every thread can reach it, and it has room for millions of numbers. But it is a long walk.
- The notice board is for reading only. It gets a section of its own soon.

So the plan for most of this chapter is: walk to the wall once, put things in the tub, and work from there.

```widget scene id=four-places
title: Who can reach it?
step: A pocket. One thread, and no one else.
  grid shift 2x4 groups=4 as=block on=5
  tile pocket "my own variables"
step: The tub. All four of this team, and no other team.
  grid shift 2x4 groups=4 as=block on=4-7
  tile tub "shared memory"
step: The other team has a tub as well. Same name, other buttons.
  grid shift 2x4 groups=4 as=block on=0-3
  tile tub "shared memory"
step: The wall. Everybody, but it is far away.
  grid shift 2x4 groups=4 as=block on=0-7
  tile wall "global memory"
step: The notice board. Everybody may read it.
  grid shift 2x4 groups=4 as=block on=0-7
  tile board "constant memory"
```

```widget spot id=washed-tub
title: A clean tub, please
prompt: Which line does the compiler refuse?
code:
  __global__ void fresh() {
    int mine[2] = {0, 0};
    __shared__ int a[2];
    __shared__ int b[2] = {0, 0};
  }
answer: 4
why: A tub cannot have first values.
why 2: That row is in a thread's own pocket. It may.
fixed: __shared__ int b[2];
```

```widget cell id=a-tub
title: A tub for the team
task: Inside a kernel, make a row called tub with 64 ints. The whole block shares it.
ctx: fn __global__ void _q()
start: __shared__
key: __shared__ int tub[64];
accept: static __shared__ int tub[64];
reject: int tub[64]; => structure mismatch
reject: __shared__ int tub; => structure mismatch
reject: __shared__ int tub(64); => structure mismatch
reject: __shared__ int tub[64] = {}; => structure mismatch
reject: __shared__ int* tub[64]; => structure mismatch
reject: __shared__ int tub[64] => missing `;`
coach: ^\s*int\b => Then every thread gets a row of its own.
coach: ^\s*(?!__shared__\s)_*(shared|Shared|SHARED)_*\s => Small letters, and two underscores on each side.
coach: ^\s*__(global|device|constant)__ => That word is for something else.
coach: = => No first values here.
coach: int\s*\* => That is a row of notes. Leave out the star.
coach: tub\s*\( => Square brackets, please.
coach: int\s+tub\s*;?\s*$ => How many? That goes in square brackets.
coach: \]\s*$ => One mark is missing at the very end.
miss: From left to right: the word for shared, type, name[how many];
hint: It is built like the tub for the buttons.
```

You can now give each team a row of its own. <<qid:cuda_int_01>> asks for one.

```checkpoint
choose: Who can use a `__shared__` row?
  ( ) All threads of the launch | Another block has a row of its own.
  (x) The threads of one block | Yes. One team, one tub.
  ( ) One thread | That would be an ordinary variable.
choose: When is it gone?
  (x) When its block is done | Yes. What you need later goes on the wall.
  ( ) When you call cudaFree | That one is for rows on the wall.
  ( ) When the program ends | Much sooner.
choose: What does it hold at the start?
  ( ) Zeros | Nobody washes the tub.
  ( ) What the last kernel wrote on the wall | The tub and the wall are two places.
  (x) Nothing you can count on | Yes. Fill it before you read it.
```

## Wait until everyone has put theirs in {#int.barrier}

At the staff party everybody puts a present in the tub, and then everybody takes one out. It works very well, as long as the quick ones wait. Whoever grabs too early gets half a sandwich.

Threads are no better, so here is the line that makes them wait:

```cuda item id=swap-ends
__global__ void swap_ends(
    int* mail) {
  __shared__ int tub[4];
  int skip =
      blockIdx.x * blockDim.x;
  int place = threadIdx.x;
  tub[place] = mail[skip + place];
  __syncthreads();
  mail[skip + place] =
      tub[3 - place];
}
```

`__syncthreads()` is a [[barrier]]. No thread goes past it before every thread of its block has arrived. Read the name as "sync threads". Then all four presents are in the tub, for everybody to see.

This kernel turns each team's letters round. Place 0 takes what place 3 has put in, and the other way about. Two teams of four do it like this:

```cuda body id=two-turns uses=swap-ends
int* mail;
int bytes = 8 * sizeof(int);
cudaMallocManaged(&mail, bytes);
for (int k = 0; k < 8; ++k) {
  mail[k] = k;
}
swap_ends<<<2, 4>>>(mail);
cudaDeviceSynchronize();
for (int k = 0; k < 8; ++k) {
  std::cout << mail[k] << ' ';
}
cudaFree(mail);
```

```output
3 2 1 0 7 6 5 4
```

First write for the others, then wait, then read from the others. That order is the whole art.

How do you know that you need a barrier? Look for a thread that reads what another thread has written. Between the writing and the reading, everybody has to wait. Without it, the compiler does not complain. The kernel may even give you the right letters a hundred times, and then one night it does not.

```widget scene id=too-early
title: Two threads and a tub
step: Without a barrier. Place 0 puts in its 5 and reads slot 1. Nobody has put a letter there yet.
  row tub 5!write _
  lane place_0 "reads slot 1" read
  lane place_1 "still walking"
step: Now place 1 puts in its 8. Too late.
  row tub 5 8!write
  lane place_0 "has rubbish"
  lane place_1 "puts in 8"
step: Once more, with a barrier. Place 0 is quick again, but now it waits.
  row tub 5!write _
  lane place_0 "at the barrier" wait
  lane place_1 "still walking"
step: Place 1 puts in its 8.
  row tub 5 8!write
  lane place_0 "at the barrier" wait
  lane place_1 "puts in 8"
step: Place 1 arrives as well. The team is complete, and the barrier opens.
  row tub 5 8
  lane place_0 "goes on" new
  lane place_1 "goes on" new
step: Both read, and both find something.
  row tub 5!read 8!read
  lane place_0 "has 8"
  lane place_1 "has 5"
```

### Everybody or nobody

The barrier counts heads. So every thread of the block has to come to it. Put it inside an `if` that only some of them enter, and the others never arrive. The kernel may wait forever.

That is also why Barnaby should not go home early in a kernel with a barrier. Let him walk along with empty hands: `if (mine < count)` around the work, and the barrier outside.

Other teams do not matter here. One team waits, and the rest of the hall carries on.

```widget spot id=no-waiting
title: Nobody waits
prompt: This should give everybody the number of Ida, at place 0. Which line promises too much?
code:
  __global__ void tell(
      int* mail) {
    __shared__ int tub[8];
    int place = threadIdx.x;
    tub[place] = mail[place];
    // now they are all in
    mail[place] = tub[0];
  }
answer: 6
because: danger
fixed: __syncthreads();
why: A comment does not make anybody wait. Ida may not have put hers in yet.
```

```widget cell id=then-look
title: Then look
given: // all threads fill the tub
task: Everybody wants what place 0 has put in. Wait for the whole block, and then make an int called first that holds slot 0 of tub.
ctx: fn __global__ void _q(int* tub)
start: __syncthreads
key:
  __syncthreads();
  int first = tub[0];
accept: __syncthreads(); int first; first = tub[0];
accept: __syncthreads(); int first = *tub;
accept: __syncthreads(); auto first = tub[0];
accept: int first; __syncthreads(); first = tub[0];
accept: __syncthreads(); int first = 0; first = tub[0];
accept: int first = 0; __syncthreads(); first = tub[0];
reject: int first = tub[0]; __syncthreads(); => structure mismatch
reject: int first = tub[0]; => structure mismatch
reject: __syncthreads(); int first = tub[1]; => structure mismatch
reject: __syncthreads; int first = tub[0]; => structure mismatch
reject: __syncthreads() int first = tub[0]; => structure mismatch
reject: cudaDeviceSynchronize(); int first = tub[0]; => structure mismatch
coach: cudaDevice => That is for the host. Here threads wait.
coach: ^\s*int\s+first\s*=\s*(\*\s*)?tub => First wait, then look.
coach: __syncthreads\s*; => A call needs ( ) as well.
coach: __syncthreads\s*\(\s*\)\s*[^;\s] => The first line needs its own ;
coach: ^\s*if => Everybody has to come to it.
coach: ^\s*(?!__syncthreads\b)_*\s*sync_*[tT]hreads => Letter for letter: __syncthreads
coach: ^(?![\s\S]*\b(int|auto)\s+first\b)[\s\S]*;\s*first\b => first needs a type.
coach: \[\s*[1-9] => Ida has place 0.
coach: ^\s*__syncthreads\s*\(\s*\)\s*;\s*$ => Now the line that looks.
coach: \]\s*$ => One mark is missing at the very end.
miss: Two lines: the barrier, then int first = the slot;
hint: Both lines have their twins in swap_ends.
says: Patience pays.
```

You can now let threads hand things to each other. <<qid:cuda_int_02>> has the first half of it: put in, then wait.

```checkpoint
choose: For whom does `__syncthreads()` wait?
  (x) For all threads of the same block | Yes. Not for other teams.
  ( ) For all threads of the launch | Some teams may not even have started.
  ( ) For the host | Mrs Quill is not in the team.
choose: What do the other blocks do in the meantime?
  ( ) They wait too | They know nothing about it.
  (x) They carry on | Yes. Each block has a barrier of its own.
  ( ) They start again | Nobody told them to.
spot: Which line may make this kernel wait forever?
  code:
    __global__ void stuck(int* tub) {
      int k = threadIdx.x;
      tub[k] = 1;
      if (k == 0) __syncthreads();
    }
  answer: 4
  because: danger
  fixed: __syncthreads();
  why: Only place 0 comes to the barrier. The others never do.
```

## The notice board {#int.constant}

What does a stamp cost? Every sorter needs that all night long. It is a short list, and it does not change while they work. So the office hangs it on the notice board, where everybody can read it.

In CUDA that is [[constant-memory|constant memory]]. The mark is `__constant__`, and this line stands outside every function, at the top of the file:

```cuda item id=fee-board
__constant__ int fees[4];
```

```cuda item id=look-it-up uses=fee-board
__global__ void look_it_up(
    int* mail) {
  int mine = threadIdx.x;
  int zone = mail[mine];
  mail[mine] = fees[zone];
}
```

Outside every function: programmers call that file scope. Every kernel in the file can see the board from there. No kernel has to be handed a note to it.

The host hangs up the list. It has a call of its own for that, [[symbol-copy|cudaMemcpyToSymbol]]. "Symbol" is an old word for a name in a program.

```widget anatomy id=pin-line
given:
  __constant__ int fees[4];
  int h_fees[4] = {1, 2, 4, 9};
code:
  cudaMemcpyToSymbol(fees,
      h_fees, sizeof(h_fees));
piece: cudaMemcpyToSymbol( | the call | It runs on the host.
piece: fees, | where to | The plain name. No & and no note.
piece: h_fees, | where from | A row in the office.
piece: sizeof(h_fees)); | how much | The whole row, in bytes. The direction is clear.
```

Wait. In chapter 3, `sizeof` of a note gave the size of the note. Why is it right here? Because `h_fees` is no note. It is the row itself, made in this very function, and C++ knows how long it is. If all you have is an `int*` to it, write `4 * sizeof(int)`.

```cuda body id=price-list uses=fee-board,look-it-up
int h_fees[4] = {1, 2, 4, 9};
cudaMemcpyToSymbol(fees,
    h_fees, sizeof(h_fees));
int* mail;
int bytes = 3 * sizeof(int);
cudaMallocManaged(&mail, bytes);
mail[0] = 3;
mail[1] = 0;
mail[2] = 3;
look_it_up<<<1, 3>>>(mail);
cudaDeviceSynchronize();
std::cout << mail[0] << ' '
          << mail[1] << ' '
          << mail[2];
cudaFree(mail);
```

```output
9 1 9
```

### Small, and behind glass

Why not use a row on the wall? That works too. But the board is quicker, when many threads want the same few numbers. The price for it is the size.

The board has room for 64 KB. A KB is 1024 bytes, so 16384 `int`s fit, and no more. It is quickest when all threads look at the same spot. Then one look serves them all.

A kernel must not write on it. Here comes the odd part: nvcc may not stop you. Our version says nothing at all. What happens then is undefined, so do not draw a moustache on anybody.

```widget scene id=board
title: One list, two launches
step: The office hangs up the list, before the bell rings.
  row fees 1!new 2!new 4!new 9!new
  lane office cudaMemcpyToSymbol
  lane hall waits
step: A launch reads it.
  row fees 1 2 4 9!read
  lane office "goes on"
  lane hall look_it_up
step: The next launch finds it too.
  row fees 1!read 2 4 9
  lane office "goes on"
  lane hall "look_it_up again"
step: New prices? The office hangs up a new list.
  row fees 2!write 3!write 5!write 9!write
  lane office cudaMemcpyToSymbol
  lane hall waits
```

```widget spot id=moustache
title: A moustache on the board
prompt: nvcc lets this pass. Which line is a mistake all the same?
given: __constant__ int fees[4];
code:
  __global__ void dearer(
      int* mail) {
    int fee = fees[0];
    fees[0] = 9;
    mail[threadIdx.x] = fee + 1;
  }
answer: 4
because: danger
fixed: fee = 9;
why: The hall reads the board, and only the office writes on it. A box of your own may change.
```

```widget cell id=pin-it-up
title: Hang it up
given:
  __constant__ int rates[5];
task: The office has int h_rates[5], with five numbers in it. Copy the whole row to rates. Write the size with sizeof.
ctx: fn void _q(int (&h_rates)[5])
start: cudaMemcpyToSymbol(
key:
  cudaMemcpyToSymbol(rates,
      h_rates, sizeof(h_rates));
accept: cudaMemcpyToSymbol(rates, h_rates, 5 * sizeof(int));
accept: cudaMemcpyToSymbol(rates, h_rates, sizeof(int) * 5);
accept: cudaMemcpyToSymbol(rates, h_rates, sizeof(rates));
accept: cudaMemcpyToSymbol(rates, h_rates, 5 * sizeof(h_rates[0]));
accept: cudaMemcpyToSymbol(rates, h_rates, 5 * sizeof(*h_rates));
accept: cudaMemcpyToSymbol(rates, h_rates, 5 * sizeof(rates[0]));
accept: cudaMemcpyToSymbol(rates, h_rates, sizeof(int[5]));
accept: int bytes = 5 * sizeof(int); cudaMemcpyToSymbol(rates, h_rates, bytes);
accept: int bytes = sizeof(h_rates); cudaMemcpyToSymbol(rates, h_rates, bytes);
accept: cudaMemcpyToSymbol(rates, &h_rates, sizeof(h_rates));
accept: cudaMemcpyToSymbol(rates, &h_rates[0], sizeof(h_rates));
reject: cudaMemcpyToSymbol(h_rates, rates, sizeof(h_rates)); => structure mismatch
reject: cudaMemcpyToSymbol(&rates, h_rates, sizeof(h_rates)); => structure mismatch
reject: cudaMemcpyToSymbol(rates, h_rates, 5); => size is in bytes
reject: cudaMemcpyToSymbol("rates", h_rates, sizeof(h_rates)); => structure mismatch
reject: cudaMemcpy(rates, h_rates, sizeof(h_rates), cudaMemcpyHostToDevice); => structure mismatch
reject: cudaMemcpyToSymbol(rates, h_rates, sizeof(h_rates)) => missing `;`
coach: ^\s*cudaMemcpy\s*\( => The board has a call of its own.
coach: ["&]\s*rates => No & and no quotes. CUDA wants the plain name: rates
coach: Symbol\s*\(\s*h_rates => The goal comes first.
coach: ,\s*(5|20|5\s*\*\s*4|4\s*\*\s*5)\s*\) => Say it with sizeof.
coach: cudaMemcpyHostToDevice => It can only go one way, so leave that out.
coach: \)\s*$ => One mark is missing at the very end.
miss: From left to right: the call(where to, where from, bytes);
hint: Tap the line with the fees.
```

You can now give all threads a short list to read. <<qid:cuda_int_03>> makes a board, and <<qid:cuda_int_04>> fills one.

```checkpoint
choose: Who fills constant memory?
  ( ) The first thread | Threads only read it.
  (x) The host | Yes, before the launch.
  ( ) Every team hangs up its own | There is one board for all.
choose: When is reading it quickest?
  (x) When all threads read the same place | Yes. One look serves them all.
  ( ) When every thread reads another place | That takes many looks.
  ( ) When only one thread reads | It was made for a crowd.
choose: How much fits on the board?
  ( ) As much as on the wall | It is a board, not a wall.
  ( ) 64 numbers | A little more than that.
  (x) 64 KB | Yes. That is 16384 ints.
```

## Orders times prices {#int.matmul}

Two customers want stamps. Alma takes 2 small ones and 1 large one. Bert takes 3 large ones. On weekdays a small stamp costs 3 coins, and a large one 4. On Sundays they cost 5 and 6. What does each of them pay, on each kind of day?

That makes two sheets of numbers. In C++ such a sheet can have two pairs of square brackets, first the row and then the column:

```cuda body id=alma-weekday
int count[2][2] = {{2, 1},
                   {0, 3}};
int price[2][2] = {{3, 5},
                   {4, 6}};
int bill = 0;
bill += count[0][0] * price[0][0];
bill += count[0][1] * price[1][0];
std::cout << bill;
```

```output
10
```

A row in `count` is a customer, and a column is a kind of stamp. `count[0][1]` is row 0, column 1: Alma, large. This is a [[two-dim-array|table with two indices]]. In `price` it is the other way about. A row is a kind of stamp, and a column is a day.

Alma's bill goes along her row and down the weekday column. Small times small, large times large, and add it up. That is 2 times 3, plus 1 times 4.

```widget scene id=row-times-column
title: Four bills
step: Alma's row. Below it the prices: slot 0 is a weekday, slot 1 a Sunday.
  row order 2 1
  row small 3 5
  row large 4 6
step: Small ones first: 2 of them, at 3 coins on a weekday.
  row order 2!read 1
  row small 3!read 5
  row large 4 6
  expr {2 * 3} + 1 * 4
step: Then the large one, at 4 coins. The bill is 10.
  row order 2 1!read
  row small 3 5
  row large 4!read 6
  expr 2 * 3 + {1 * 4}
step: The same row, and the Sunday column. That is another bill.
  row order 2 1
  row small 3 5!read
  row large 4 6!read
  expr 2 * 5 + 1 * 6 = {16}
step: Now Bert's row, on a weekday.
  row order 0 3
  row small 3!read 5
  row large 4!read 6
  expr 0 * 3 + 3 * 4 = {12}
step: Bert on a Sunday. Four bills, and each has its own row and column.
  row order 0 3
  row small 3 5!read
  row large 4 6!read
  expr 0 * 5 + 3 * 6 = {18}
```

The four bills make a new sheet: 10 and 16 for Alma, 12 and 18 for Bert. A sheet of numbers is called a matrix. What we did is a [[matmul|matrix product]], or matmul for short. It is the sum behind 3D games and behind every program that chats with you. And it is nothing but bills.

### As a loop

With more kinds of stamps, nobody writes all the pairs by hand. Let `j` count the kinds:

```cuda body id=bill-loop
int count[2][3] = {{2, 1, 5},
                   {0, 3, 1}};
int price[3][2] = {{3, 5},
                   {4, 6},
                   {1, 2}};
int r = 1;
int c = 0;
int bill = 0;
for (int j = 0; j < 3; ++j) {
  bill +=
      count[r][j] * price[j][c];
}
std::cout << bill;
```

```output
13
```

`r` says whose bill it is, and `c` says which day. They stand still. Only `j` moves: along the row of the first sheet, and down the column of the second. So it stands in the second brackets of `count`, and in the first brackets of `price`. Both sheets have to agree about it. Three kinds here, three kinds there.

For a GPU this is a gift. No bill waits for another one, so each can have a thread of its own.

```widget spot id=mixed-order
title: The wrong list
prompt: Alma's bill for a weekday comes out wrong. Which line is to blame?
code:
  int count[2][2] = {{2, 1},
                     {0, 3}};
  int price[2][2] = {{3, 5},
                     {4, 6}};
  int bill = 0;
  for (int j = 0; j < 2; ++j) {
    bill += count[0][j]
        * price[0][j];
  }
answer: 8
because: danger
fixed: * price[j][0];
why: This goes along the first row of prices. It should go down the weekday column.
why 7: Alma's row, one kind after the other. That is right.
```

```widget cell id=one-more-pair
title: One more pair
given:
  int price[4][3]; // day, kind
  int count[3][4]; // kind, customer
  int bill = 0;
task: Here the prices stand first. Add one pair to bill: the price on day r for kind j, times the count of kind j for customer c.
ctx: fn __global__ void _q(int price[4][3], int count[3][4], int bill, int r, int c, int j)
start: bill +=
key: bill += price[r][j] * count[j][c];
accept: bill += count[j][c] * price[r][j];
accept: bill += (price[r][j] * count[j][c]);
accept: int pair = price[r][j] * count[j][c]; bill += pair;
reject: bill += price[j][r] * count[c][j]; => structure mismatch
reject: bill += price[r][c] * count[j][j]; => structure mismatch
reject: bill = price[r][j] * count[j][c]; => structure mismatch
reject: bill += price[r][j] + count[j][c]; => structure mismatch
reject: bill += price[r, j] * count[j, c]; => structure mismatch
reject: bill += price[r][j] * count[j][c] => missing `;`
coach: ^\s*int\s+bill\b => bill is there already.
coach: \[\s*\w+\s*,\s*\w+\s*\] => Each index gets its own brackets: [r][j]
coach: bill\s*=\s*(price|count) => That throws the first pairs away.
coach: \]\s*\+\s*(price|count) => A pair is multiplied.
coach: price\s*\[\s*j => A row of price is a day, so r comes first.
coach: count\s*\[\s*c => A row of count is a kind, so j comes first.
coach: \]\s*$ => One mark is missing at the very end.
miss: From left to right: bill += price[row][column] * count[row][column];
hint: Look at the comments beside the two sheets.
says: Four days, four customers, sixteen bills.
```

You can now work out a matrix product on paper and in a loop. The questions about it come with the next section, which makes it fast.

```checkpoint
predict: The row is 1, 2 and the column is 3, 4. What is the bill?
  code: std::cout << 1 * 3 + 2 * 4;
  answer: 11
  why: First times first is 3, second times second is 8.
choose: Which index stands in both sheets?
  ( ) The customer | Only the orders know that one.
  ( ) The day | Only the prices know that one.
  (x) The one that is added up | Yes. In our case, the kind of stamp.
choose: One row and one column give how many numbers of the result?
  (x) One | Yes. One bill.
  ( ) As many as the row is long | Those are the pairs, and they are added up.
  ( ) Four | That was the whole sheet.
```

## A corner at a time {#int.tiles}

Nobody goes to the shop for one egg, bakes a little, and goes again for the next one. But a simple matrix product does exactly that. Take sheets of 64 by 64. For one bill a thread reads 64 numbers of a row and 64 of a column. That is 128 walks to the wall. The thread beside it fetches the very same row again.

Call the two sheets A and B: the orders and the prices. A team can do better. It fetches a small square corner of each sheet, puts both in tubs, and works from there. Such a corner is called a tile, and the method is the [[tiled-matmul|tiled matrix product]]. If a tile is 8 by 8, a team of 64 brings one in with one walk each. Then everybody uses what everybody has fetched.

```text
for each tile:
  fetch one number of A
  fetch one number of B
  barrier
  multiply the two tiles
  barrier
```

There are 8 such rounds, because 8 tiles of 8 cover a side of 64. That makes 16 walks for each thread, and not 128.

Why two barriers? The first one you know: nobody multiplies before both tubs are full. The second one guards the end of the round. If a quick thread fetched the next tile already, it would throw out numbers that a slow one still needs.

```widget scene id=three-tiles
title: One team, three rounds
step: The team works on two rows of A and two columns of B. Tiles are 2 by 2.
  grid A 2x6
  grid B 6x2
step: Round 0. Fetch the first tile of each, and wait.
  grid A 2x6 on=0,1,6,7
  grid B 6x2 on=0-3
step: Multiply from the tubs. Nobody walks.
  grid A 2x6 seen=0,1,6,7
  grid B 6x2 seen=0-3
step: Round 1. In A the tile moves along, in B it moves down.
  grid A 2x6 on=2,3,8,9 seen=0,1,6,7
  grid B 6x2 on=4-7 seen=0-3
step: Multiply, and add that to the same bills.
  grid A 2x6 seen=0-3,6-9
  grid B 6x2 seen=0-7
step: Round 2, the last tile of each.
  grid A 2x6 on=4,5,10,11 seen=0-3,6-9
  grid B 6x2 on=8-11 seen=0-7
step: Multiply once more. All four bills are complete, and go on the wall.
  grid A 2x6 seen=0-11
  grid B 6x2 seen=0-11
```

### Which number is mine to fetch?

Start with the bill. Each thread works on one, in row `r` and column `c` of the result. You found those two in chapter 2.

Now the fetching. In round 0 the team takes the first tile, in round 1 the next. `t` is the number of the round. In A the row stays, and the tile moves along. So skip `t` tiles of 8 columns, and go on by your own place, `px`. That is `across`.

In B the tile moves down. So skip `t` tiles of 8 rows, and go on by `py`. That is `down`. It is the old sum, twice: skip what is in front, and add your place.

```cuda item id=fetch-tiles
__global__ void fetch(
    const int* A, const int* B,
    int n, int t) {
  __shared__ int left[8][8];
  __shared__ int right[8][8];
  int px = threadIdx.x;
  int py = threadIdx.y;
  int c = blockIdx.x * 8 + px;
  int r = blockIdx.y * 8 + py;
  int across = t * 8 + px;
  int down = t * 8 + py;
  left[py][px] =
      A[r * n + across];
  right[py][px] =
      B[down * n + c];
}
```

The tubs have two pairs of brackets, because we have told C++ how wide they are. `A` and `B` are only notes, so for them you work out the slot yourself. A row down there has `n` numbers.

You could write `down` straight into the last line. Then it needs round brackets, or only a part of it is multiplied by `n`.

Eight rounds with two baskets, and nobody went out for a single egg.

```widget predict id=column-in-tile
title: Third tile, fourth place
prompt: Tiles are 8 wide. Which column is this?
code:
  int t = 2;
  int px = 3;
  std::cout << t * 8 + px;
option: 11
  why: That skips one tile only. Tile 2 has two tiles in front.
option: 19 (x)
  why: Yes. Two tiles are 16 columns, and then 3 more.
option: 26
  why: That is 3 times 8, plus 2.
```

```widget cell id=next-tile
title: Your column
task: Tiles are 8 wide. int t is the number of the tile, and int px is the place across in it. In one statement, make an int called column: the column in the whole sheet.
ctx: fn __global__ void _q(int t, int px)
start: int column =
key: int column = t * 8 + px;
accept: int column; column = t * 8 + px;
accept: int skip = t * 8; int column = skip + px;
accept: int before = t * 8; int column = before + px;
accept: int column = t * 8; column += px;
accept: int column = px; column += t * 8;
free: skip before
reject: int column = px * 8 + t; => structure mismatch
reject: int column = t + px; => structure mismatch
reject: int column = t * (8 + px); => structure mismatch
reject: int column = t * 8; => structure mismatch
reject: int column = 19; => structure mismatch
reject: int column = t * 8 + px => missing `;`
coach: ^\s*column\b => Start with a type.
coach: \*\s*\(\s*(8\s*\+|px) => Without the brackets, please. C++ multiplies first.
coach: px\s*\*|\*\s*px => The tiles in front are multiplied, not the place.
coach: =\s*t\s*\+ => Each tile in front has 8 columns.
coach: =\s*(t\s*\*\s*8|8\s*\*\s*t)\s*;?\s*$ => That is where the tile starts. Now your place.
coach: =\s*\d+\s*;?\s*$ => That fits one thread only.
coach: \w\s*$ => One mark is missing at the very end.
miss: From left to right: int column = the tiles in front + your place;
hint: Skip t tiles, then go px further.
```

You can now see why big products are done in tiles, and find each number of one. <<qid:cuda_int_06>> fetches, and <<qid:cuda_int_05>> multiplies.

```checkpoint
choose: What do the tiles save?
  ( ) Multiplications | There are as many as before.
  (x) Walks to the wall | Yes. One fetch serves many threads.
  ( ) Memory | The tubs need a little more.
choose: How many barriers does one round need?
  ( ) None | Then somebody multiplies rubbish.
  ( ) One | And what guards the end of the round?
  (x) Two | Yes. After fetching, and before the next fetch.
predict: A side has 64 columns, and a tile has 16. How many tiles is that?
  code: std::cout << 64 / 16;
  answer: 4
  why: Four times 16 is 64.
```

## A tub to order {#int.dynamic}

Until now the size of the tub stood on the job card. But what if you want to try teams of 64 today, and teams of 128 tomorrow? You would write a new card each time. It is better to order the tub together with the teams.

On the card you leave the size out:

```cuda item id=tally
__global__ void tally(int* mail) {
  extern __shared__ int tub[];
  int skip =
      blockIdx.x * blockDim.x;
  int place = threadIdx.x;
  tub[place] = mail[skip + place];
  __syncthreads();
  mail[skip + place] = tub[0];
}
```

The square brackets are empty, and in front stands `extern`. That word means: this is settled somewhere else. Somewhere else is the launch. It takes a third number between its signs:

```widget anatomy id=third-number uses=tally
given: int* mail = nullptr;
code:
  tally<<<4, 64,
      64 * sizeof(int)>>>(mail);
piece: tally | the kernel | The one with the empty brackets.
piece: <<<4, | teams | They come first.
piece: 64, | places | As always.
piece: 64 * sizeof(int) | the tub | How big it is, in bytes, for each team.
piece: >>>(mail); | the rest | Nothing new here.
```

This is [[dynamic-shared|dynamic shared memory]]. Dynamic means that the size is settled while the program runs. Every team gets a tub of its own, as before. So the third number is the size of one tub, and not of all four together. CUDA does the rest: four teams, four tubs.

### A soap dish

The slip that everybody makes once is to order in `int`s. `tally<<<4, 64, 64>>>(mail)` asks for 64 bytes. That is no tub, that is a soap dish. It holds 16 `int`s, and the other 48 threads reach past the edge. No message is promised. If you leave the third number out, there is no tub at all.

```widget scene id=order-slip
title: What the third number buys
step: Eight places, and 8 * sizeof(int) is 32 bytes.
  grid tub 1x8 on=0-7
  expr tally<<<1, 8, {32}>>>
step: Only 8? Then two ints fit. Six people reach past the edge.
  grid tub 1x8 on=0,1
  expr tally<<<1, 8, {8}>>>
step: Two teams? Then there are two tubs, with 32 bytes each.
  grid tub_of_0 1x8 on=0-7
  grid tub_of_1 1x8 on=0-7
  expr tally<<<2, 8, {32}>>>
```

And one trap for later. You can write two such rows on one card, but you do not get two tubs. Both names stand for the same place, the start of the one tub that you have ordered. Whoever wants two rows orders room for both, and shares it out by hand.

```widget spot id=soap-dish
title: Too small
prompt: Which launch orders too little?
given:
  __global__ void tally(
      int* mail) {}
  int* mail = nullptr;
code:
  int bytes = 32 * sizeof(int);
  tally<<<9, 32, bytes>>>(mail);
  tally<<<2, 16, bytes>>>(mail);
  tally<<<5, 32, 32>>>(mail);
answer: 4
because: danger
fixed: tally<<<5, 32, bytes>>>(mail);
why: 32 bytes are only 8 ints.
```

```widget cell id=tub-by-order
title: Order a tub
given:
  __global__ void tally(
      int* mail) {}
task: Launch tally with 30 teams of 128. Each team needs a tub for 128 ints. Write that size with sizeof. Hand it mail.
ctx: fn void _q(int* mail)
start: tally<<<
key:
  tally<<<30, 128,
      128 * sizeof(int)>>>(mail);
accept: tally<<<30, 128, sizeof(int) * 128>>>(mail);
accept: tally<<<30, 128, sizeof(int[128])>>>(mail);
accept: tally<<<30, 128, 128 * sizeof(mail[0])>>>(mail);
accept: int bytes = 128 * sizeof(int); tally<<<30, 128, bytes>>>(mail);
reject: tally<<<30, 128, 128>>>(mail); => size is in bytes
reject: tally<<<30, 128>>>(mail); => structure mismatch
reject: tally<<<128, 30, 128 * sizeof(int)>>>(mail); => structure mismatch
reject: tally<<<30, 128, 30 * 128 * sizeof(int)>>>(mail); => structure mismatch
reject: tally<<<30, 128, 512>>>(mail); => size is in bytes
reject: tally<<<30, 128, 128 * sizeof(int)>>>(mail) => missing `;`
coach: <<<\s*128\s*,\s*30 => Teams first, then places.
coach: <<<\s*30\s*,\s*128\s*>>> => And the tub?
coach: 30\s*\*\s*128|128\s*\*\s*30|3840 => The size of one tub is enough. Every team gets one.
coach: ,\s*128\s*>>> => That is a soap dish. Count in bytes.
coach: ,\s*(512|128\s*\*\s*4|4\s*\*\s*128)\s*>>> => Let C++ say how big an int is.
coach: \)\s*$ => One mark is missing at the very end.
miss: From left to right: tally<<<teams, places, bytes>>>(mail);
hint: Tap the launch above. Only the numbers change.
says: Your tub is ready.
```

You can now set the size of a shared row at the launch. <<qid:cuda_int_07>> writes the line on the card, and <<qid:cuda_int_08>> the launch.

```checkpoint
choose: What does the third number of a launch count?
  ( ) Slots | That is the soap dish.
  (x) Bytes, for each block | Yes. Four teams, four tubs.
  ( ) Bytes, for all blocks together | Each team has a tub of its own.
fill: This row gets its size from the launch. Which word is missing?
  code: [[1]] __shared__ int tub[];
  blank: extern | the word in front
  wrong: dynamic => A good idea, but C++ has another word for it.
  why: The size is settled somewhere else.
choose: A kernel has two `extern __shared__` rows. Where are they?
  ( ) One behind the other | It would be nice.
  (x) Both start at the same place | Yes. Sharing it out is your job.
  ( ) In two tubs | There is one for each block.
```

## Thirty-two doors {#int.banks}

### Teams have benches

A team of 128 does not stand about in one big heap. The hardware cuts each block into groups of 32 threads, in the order of their places. Such a group is called a [[warp]]. On NVIDIA GPUs it has 32 threads. We call it a bench. Chapter 5 has more about them. Today only one thing matters: they all reach into the tub at once.

### After you, please

And here is the snag. The tub has doors, 32 of them, and they are called banks. Slots that lie side by side are behind different doors. An `int` in slot 0 is behind door 0, slot 1 is behind door 1, and so on. After door 31, it starts again at door 0.

If 32 people want 32 different doors, all is done in one go. But a door lets only one slot through at a time. Say they all want different slots behind the same door. Then they queue. "After you." "No, after you." This is a [[bank-conflict|bank conflict]]. The sums stay right, and nothing crashes. It only takes more rounds.

There is one friendly exception. If they all want the very same slot, one opening serves them all.

When does it happen? When you walk down a column. In a table with 32 columns, the slot below is 32 slots further on. So it is behind the same door, all the way down.

```cuda body id=down-a-column
__shared__ int sheet[32][32];
int below_me =
    sheet[threadIdx.x][0];
```

### One spare column

The cure looks silly, and it works. Make the table one column wider than you need. Nobody uses that column. But now every row starts one door further along.

```widget scene id=doors
title: A small model with 4 doors
step: Each column is a door. Four threads read along a row: four doors.
  grid sheet 4x4 on=0-3
  lane rounds "1 round"
step: Now down a column. Slots 0, 4, 8 and 12 are all behind door 0.
  grid sheet 4x4 on=0,4,8,12
  lane rounds "4 rounds"
step: The same table with a spare column. Row 1 now starts at slot 5.
  grid sheet 4x5 seen=4,9,14,19
  lane rounds "nobody reads yet"
step: Down the column again: slots 0, 5, 10 and 15. Divide by 4, and the remainder is the door.
  grid sheet 4x5 on=0,5,10,15 seen=4,9,14,19
  lane doors "0, 1, 2, 3"
  lane rounds "1 round"
```

Is it worth the fuss? If you only read along the rows, no. Everybody has a door there. If you turn a sheet on its side, so that rows become columns, it can pay well.

```widget predict id=slot-70
title: Find the door
prompt: Behind which door is slot 70?
code:
  int slot = 70;
  std::cout << slot % 32;
option: 2
  why: That is how many full rounds there are.
option: 6 (x)
  why: Yes. Two full rounds of doors, then 6 more.
option: 70
  why: There are only 32 doors.
```

```widget cell id=spare-column
title: One column to spare
task: Inside a kernel, make a shared table of ints called sheet. You need 8 rows and 8 columns. Add one spare column.
ctx: fn __global__ void _q()
start: __shared__ int sheet
key: __shared__ int sheet[8][9];
accept: static __shared__ int sheet[8][9];
reject: __shared__ int sheet[8][8]; => structure mismatch
reject: __shared__ int sheet[9][8]; => structure mismatch
reject: __shared__ int sheet[9][9]; => structure mismatch
reject: __shared__ int sheet[72]; => structure mismatch
reject: int sheet[8][9]; => structure mismatch
reject: __shared__ int sheet[8, 9]; => structure mismatch
reject: __shared__ int sheet[8][9] => missing `;`
coach: ^\s*int\b => Then every thread gets a table of its own.
coach: ^\s*(?!__shared__\s)_*(shared|Shared|SHARED)_*\s => Two underscores on each side.
coach: \[\s*8\s*\]\s*\[\s*8\s*\] => And the spare one?
coach: \[\s*9\s*\]\s*\[\s*8\s*\] => That is a spare row. Rows stand first.
coach: \[\s*9\s*\]\s*\[\s*9\s*\] => One spare column, and no spare row.
coach: sheet\s*\[\s*\d+\s*\]\s*;?\s*$ => Two pairs of brackets: rows, then columns.
coach: \[\s*\d+\s*, => Each number gets its own brackets.
coach: \]\s*$ => One mark is missing at the very end.
miss: From left to right: the word for shared, type, sheet[rows][columns];
hint: 8 rows, and 8 columns plus one.
```

You can now keep a bench out of its own way. <<qid:cuda_int_09>> has a bigger table.

```checkpoint
choose: How many threads has a warp on an NVIDIA GPU?
  (x) 32 | Yes. A bench of 32.
  ( ) As many as the block | A block is cut into warps.
  ( ) You choose it at the launch | You choose the block. The warp is given.
choose: What does a bank conflict cost?
  ( ) A wrong sum | Every number is right.
  (x) Extra rounds | Yes. They queue at one door.
  ( ) A crash | Nothing breaks.
choose: In which table do the slots of a column share one door?
  (x) int sheet[32][32] | Yes. One row down is 32 slots on: the same door.
  ( ) int sheet[32][33] | One row down is one door further.
  ( ) In both | The spare column makes the difference.
```

## Fewer hands than letters {#int.strides}

Until now there was a thread for every letter. More letters, more teams. You can also turn that round. Keep the shift as it is, and let everybody do several letters.

Which ones? Do your own letter first. Then skip as many letters as there are people in the whole shift, and do that one. Then skip again, until you are past the end. Nobody has to ask anybody.

```cuda item id=who-was-it
__global__ void who_was_it(
    int* mail, int count) {
  int step =
      blockDim.x * gridDim.x;
  int skip =
      blockIdx.x * blockDim.x;
  int k = skip + threadIdx.x;
  while (k < count) {
    mail[k] = skip + threadIdx.x;
    k += step;
  }
}
```

`step` is all the threads of the grid: places in a team, times teams. At last `gridDim.x` has a job. A step like this is called a stride, and so this is a [[grid-stride|grid-stride loop]].

Every thread writes its own number on its letters. Twenty letters, and two teams of four:

```cuda body id=twenty-letters uses=who-was-it
int* mail;
int bytes = 20 * sizeof(int);
cudaMallocManaged(&mail, bytes);
who_was_it<<<2, 4>>>(mail, 20);
cudaDeviceSynchronize();
for (int k = 0; k < 20; ++k) {
  std::cout << mail[k] << ' ';
  if (k % 8 == 7) {
    std::cout << '\n';
  }
}
cudaFree(mail);
```

```output
0 1 2 3 4 5 6 7
0 1 2 3 4 5 6 7
0 1 2 3
```

That is one line for each round. Each letter was done, and none of them twice. In the last round, only four people had something to do. The others found that `k` was past the end, and stopped. So the question in the `while` is a bounds check as well, and you need no other one.

```widget scene id=rounds
title: Eight people, twenty letters
step: Round one. Everybody does the slot with his own number.
  grid letters 3x8 on=0-7
step: Everybody goes 8 on: 2 teams times 4 places.
  grid letters 3x8 on=8-15 seen=0-7
step: Round three. The letters end at slot 19, so only four people go.
  grid letters 3x8 on=16-19 seen=0-15
step: Follow place 1 of team 0. It does 1, 9 and 17.
  grid letters 3x8 on=1,9,17
  expr 1, then 1 + {8}, then 9 + {8}
step: Its next one is 25. No such letter, so its loop ends.
  grid letters 3x8 seen=0-19
  expr {25 < 20}
```

What is it good for? The kernel no longer cares how big the shift is. A launch with 2 teams is right, and so is one with 200. So you can try out which size is quickest, and change nothing on the card. And a row may be as long as it likes. The same people come round once more.

### Skip everybody

The step has to count the whole shift. If you skip only your own team, the next slot belongs to the team beside you. Then two people do one letter.

```widget spot id=short-step
title: Two hands on one letter
prompt: With two teams, some letters are done twice. Which line is to blame?
code:
  __global__ void twice(
      int* mail, int count) {
    int step = blockDim.x;
    int skip =
        blockIdx.x * blockDim.x;
    int k = skip + threadIdx.x;
    while (k < count) {
      mail[k] += 1;
      k += step;
    }
  }
answer: 3
because: danger
fixed: int step = blockDim.x * gridDim.x;
why: That skips one team only.
```

```widget cell id=big-steps
title: Down the rows
task: Another kernel walks down the rows of a tall sheet, so it counts with y. Make an int called step. It counts all threads of the shift, in the y direction.
ctx: fn __global__ void _q()
start: int step =
key: int step = blockDim.y * gridDim.y;
accept: int step = gridDim.y * blockDim.y;
accept: int step; step = blockDim.y * gridDim.y;
accept: int step = blockDim.y; step *= gridDim.y;
accept: int step = gridDim.y; step *= blockDim.y;
accept: int teams = gridDim.y; int step = blockDim.y * teams;
free: teams
reject: int step = blockDim.x * gridDim.x; => structure mismatch
reject: int step = blockDim.y; => structure mismatch
reject: int step = gridDim.y; => structure mismatch
reject: int step = blockDim.y + gridDim.y; => structure mismatch
reject: int step = blockIdx.y * blockDim.y; => structure mismatch
reject: int step = blockDim.y * gridDim.y => missing `;`
coach: ^\s*step\b => Start with a type.
coach: ^\s*(auto|unsigned)\b => An int, please.
coach: step\s*\{ => Use = here.
coach: Dim\s*\.\s*x => This one counts with y.
coach: Idx => That says which one. You want how many.
coach: \+ => Places times teams.
coach: \bstep\s*=\s*blockDim\s*\.\s*y\s*;?\s*$ => That skips one team only.
coach: \bstep\s*=\s*gridDim\s*\.\s*y\s*;?\s*$ => That counts teams. How many people is that?
coach: Dim\s*[*;] => Pick y with a dot.
coach: y\s*$ => One mark is missing at the very end.
miss: From left to right: int step = places in a team * teams;
hint: Take the first line of the kernel above, with y.
```

You can now do any number of letters with any number of people. <<qid:cuda_int_10>> wants it as a `for` loop, all in one.

```checkpoint
predict: Two blocks of 8. What is the second slot of thread 3?
  code:
    int step = 2 * 8;
    std::cout << 3 + step;
  answer: 19
  why: It goes on by all 16 threads.
choose: What does the loop add in each round?
  ( ) One | That letter is your neighbour's.
  ( ) The threads of my own block | And the other blocks?
  (x) All threads of the grid | Yes. Then no two of them meet.
choose: You launch it with twice as many blocks. What changes in the kernel?
  (x) Nothing | Yes. It asks gridDim.x how many there are.
  ( ) The step | It works that out itself.
  ( ) The bounds check | The end of the row has not moved.
```

## Recap {#int.recap}

The teams have a tub and some manners.

- `__shared__` makes one row for each block: <<sec:cuda:int.shared|A tub in the middle>>.
- Write, then `__syncthreads()`, then read: <<sec:cuda:int.barrier|Wait until everyone has put theirs in>>.
- The host fills constant memory, and kernels only read it: <<sec:cuda:int.constant|The notice board>>.
- Row times column, one number: <<sec:cuda:int.matmul|Orders times prices>>.
- Tiles save walks to global memory: <<sec:cuda:int.tiles|A corner at a time>>.
- The third number of a launch is in bytes: <<sec:cuda:int.dynamic|A tub to order>>.
- A spare column keeps a warp from queueing: <<sec:cuda:int.banks|Thirty-two doors>>.
- Step by all threads of the grid: <<sec:cuda:int.strides|Fewer hands than letters>>.

The Intermediate tier has ten questions. Start with <<qid:cuda_int_01>>.
