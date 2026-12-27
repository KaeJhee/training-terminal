## Why a GPU {#beg.why-gpu}

It is nine in the evening. A million letters stand at the back door, and by morning each one must lie in the right bag. You could call one person with very quick hands. Or you open the big hall and call everybody.

A computer has both. The [[cpu-gpu|CPU]] is its main chip. It has a few very quick workers, and your C++ programs so far kept one of them busy. That one sorts letters like this:

```cuda body id=one-by-one
int done = 0;
for (int k = 0; k < 16; ++k) {
  ++done;  // one more letter
}
```

Sixteen letters, sixteen rounds.

The GPU is a second chip. It was made to draw pictures, where millions of points all want their colour at once. So it got workers by the thousand. One such worker is a [[thread]]. A single thread of the GPU is usually slower than one of the CPU. It wins because it never comes alone.

```widget scene id=two-shifts
title: Quick hands, or many hands
step: Two piles of 16 letters. The quick sorter needs one minute for a letter. The eight slow ones need four minutes each.
  tile clock "0 minutes"
  meter one_quick 0/16
  meter eight_slow 0/16
step: The quick one is ahead, and lets everybody know.
  tile clock "3 minutes"
  meter one_quick 3/16 new
  meter eight_slow 0/16
step: The slow ones finish their first letters. That is eight at once.
  tile clock "4 minutes"
  meter one_quick 4/16 new
  meter eight_slow 8/16 new
step: Their second round, and the pile is gone.
  tile clock "8 minutes"
  meter one_quick 8/16 new
  meter eight_slow 16/16 new
step: The quick one is done as well. The others have had their tea.
  tile clock "16 minutes"
  meter one_quick 16/16 new
  meter eight_slow 16/16
```

Now a longer pile, and the same eight.

```widget predict id=five-rounds
title: Count the rounds
prompt: In each round, every sorter does one letter. How many rounds does this pile take?
code:
  int letters = 40;
  int sorters = 8;
  std::cout << letters / sorters;
option: 40
  why: One sorter alone would need that many.
option: 5 (x)
  why: Yes. Each round takes 8 letters off the pile.
option: 8
  why: That is how many letters go in one round.
```

### One card for everybody

Nobody writes a thousand programs for a thousand threads. They all get [[same-code|the same job card]]. That means the same lines of code, each time for another piece of the data.

It works well when no piece has to wait for another. Your letter does not care where the one before it went.

Not every job is like that. A thousand people cannot write one love letter a thousand times faster. Each line depends on what the last one has confessed. And for three letters, nobody opens the big hall. The lights alone would take longer.

You will write all this in [[cuda|CUDA]]. Say "koo-da". It is the C++ you know, with a few extra words and functions, for the GPUs of one firm: NVIDIA.

You can now say what a GPU is good at, and which jobs it should leave alone.

```checkpoint
choose: Which job suits a GPU?
  ( ) Write one long story, page by page | Each page needs to know how the last one ended.
  (x) Stamp a million letters, each on its own | Yes. No letter waits for another one.
  ( ) Say good night to three people | You are done before the lights are on.
choose: A thousand threads work on one job. What is the same for all of them?
  ( ) The letter they work on | Each has a letter of its own.
  (x) The code they run | Yes. There is one job card for everybody.
  ( ) The moment they finish | Nobody promises that.
choose: What does CUDA add to C++?
  (x) A few words and functions | Yes. All your C++ still counts.
  ( ) A new language, from the beginning | You keep what you know.
  ( ) More speed for every program | Only for work that splits into many pieces.
```

## Two sides: host and device {#beg.two-sides}

The building has two floors. Upstairs is the office, with one desk, one lamp and Mrs Quill, the night manager. Downstairs is the hall, with all the sorters. Mrs Quill plans the night, down to the last tea break. She does not touch the letters.

A CUDA program is split in the same way. The side of the CPU is called the [[host-device|host]]. The side of the GPU is the device. All the C++ you have written so far ran upstairs, on the host:

```cuda body id=upstairs
int letters = 1000;
int bags = letters / 50;
```

Here is a small program with both floors in it. Tap each piece, but guess first: upstairs or downstairs?

```widget anatomy id=both-floors
title: Upstairs or downstairs?
code:
  __global__ void stamp() {
    // work for the threads
  }
  
  int main() {
    int letters = 1000;
  }
piece: __global__ void stamp() { | the device | The long word in front sends this function downstairs. It gets a section of its own soon.
piece: // work for the threads | the device | What stands here is done downstairs.
piece: } | the end | No more work for the hall.
piece: int main() { | the host | The program starts here, upstairs.
piece: int letters = 1000; | the host | An ordinary box, upstairs.
piece: } | the end | The office closes.
```

### Two floors, two memories

Each side has a memory of its own. A number on Mrs Quill's desk is not in the hall, and as a rule no sorter can see it from there. Somebody has to carry a copy down. When the work is done, the result lies downstairs, and she cannot see that from her desk either. Somebody has to carry a copy up again.

```widget scene id=upstairs-downstairs
title: One number takes the stairs
step: A 7 lies in the office. The hall has a box too, with nothing in it yet.
  box office int 7
  box hall int ?
step: A copy goes down. The office keeps its own 7.
  box office int 7 read
  box hall int 7 write
step: Downstairs the 7 becomes an 8. The office does not notice.
  box office int 7
  box hall int 8 write
step: A copy comes up. Now the office has the 8 too.
  box office int 8 write
  box hall int 8 read
```

That somebody is a line in your program. Chapter 3 shows it, and also a kind of memory that saves you from writing it.

The stairs take time, so the trip must be worth it. Nobody carries a single letter down, stamps it, and carries it up again. One sorter alone is slower than Mrs Quill with a pencil. The hall wins by numbers, because thousands of threads work at once.

You can now say on which side a line runs, and whose memory it uses.

```checkpoint
choose: Where does `main` run?
  ( ) On the device | The threads are down there. The program starts upstairs.
  (x) On the host | Yes. That is the side of the CPU.
  ( ) On both at once | There is one main, and it stays upstairs.
choose: The hall changes a number in its own memory. How does the office get the new one?
  ( ) It looks in its own box | That one still holds the old number.
  ( ) The threads bring it along | They leave it lying downstairs.
  (x) A copy has to be carried up | Yes. A line in your program does that.
choose: One GPU thread is usually slow. Why can the GPU still win?
  (x) Thousands of threads work at once | Yes. It wins by numbers.
  ( ) Threads speed up in a crowd | Nice idea. They do not.
  ( ) It has more memory | Room alone sorts no letters.
```

## A row of numbered slots {#beg.rows}

Along the wall of the hall there are slots for the mail, side by side. Each has a number under it. The first one is number 0. No, that is not a mistake. Programmers hung up the signs.

In code, such a wall is a [[data-row|row]]. It holds many values of one type under one name. This makes one with five slots:

```cuda body id=five-slots
int mail[5] = {4, 0, 2, 9, 1};
```

Read it from left to right. `int` is the type of each value, and `mail` is the name of the whole row. The 5 in square brackets says how many slots there are. The braces hold the first values. So the slot with the number 0 gets the 4. Other books call a row an array.

After that, you use one slot at a time. Write the name, and the number of the slot in square brackets. `mail[3]` is an `int` box like any other. You can look in it, or put a new value in.

```cuda body id=read-and-write
int mail[5] = {4, 0, 2, 9, 1};
int here = mail[3];
mail[1] = 6;
```

```widget scene id=slots follows=read-and-write
title: Read one slot, write another
step: Five slots. The small numbers belong to the slots, and they start at 0.
  line: 1
  row mail 4 0 2 9 1
step: Slot 3 holds a 9. Looking does not empty it.
  line: 2
  row mail 4 0 2 9!read 1
  box here int 9 new
step: A 6 goes in slot 1. The 0 that lay there is gone.
  line: 3
  row mail 4 6!write 2 9 1
  box here int 9
```

The brackets have two jobs, and that confuses everybody once. On the line that makes the row, the number says how many slots you want. On every other line, it says which one you mean.

```widget predict id=follow-the-six
title: Two lines, one after the other
prompt: What does this print?
code:
  int mail[4] = {5, 8, 1, 3};
  mail[2] = 6;
  mail[3] = mail[2];
  std::cout << mail[3];
option: 3
  why: That was the first value of slot 3. The third line has replaced it.
option: 1
  why: Slot 2 held a 1 at first. Then the second line came by.
option: 6 (x)
  why: Yes. The 6 goes in slot 2, and a copy of it in slot 3.
```

### Where the dog sleeps

Five slots, and the first is number 0. So the last one is number 4, one less than the count. There is no slot 5.

Now look at this line. It seems so natural:

```cuda danger id=one-too-far
int mail[5] = {4, 0, 2, 9, 1};
mail[5] = 7;
```

Past the end of the row stands a basket, and in the basket sleeps Parcel, the dog. Put your hand in there, and anything may happen. He may sleep on. You may lose a sandwich. C++ promises nothing at all, and calls that undefined behaviour.

```widget cell id=fourth-slot
title: One letter, one slot
given: int mail[5] = {4, 0, 2, 9, 1};
task: Put a 7 in the slot with the number 3.
ctx: fn void _q()
start: mail
key: mail[3] = 7;
reject: mail[4] = 7; => structure mismatch
reject: mail[3] = 7 => missing `;`
reject: mail[3] == 7; => structure mismatch
reject: int mail[3] = 7; => structure mismatch
reject: mail(3) = 7; => structure mismatch
reject: mail[7] = 3; => structure mismatch
reject: mail = 7; => structure mismatch
coach: ^\s*int\b => The row is there already. Leave out the type.
coach: ^\s*(Mail|MAIL)\b => Small letters: mail.
coach: ^\s*mail\s*[({<] => The number of a slot goes in square brackets: [ ]
coach: ^\s*mail\s*\[\s*7\s*\]\s*=\s*3 => The other way round: slot 3, value 7.
coach: ^\s*mail\s*\[\s*3\s*\]\s*== => Two signs ask a question. One = puts the 7 in.
coach: ^\s*mail\s*\[\s*4\s*\] => That is the last slot. You want the number 3.
coach: ^\s*mail\s*\[\s*2\s*\] => That is the third slot, and its number is 2. Go by the number.
coach: ^\s*mail\s*=\s*7 => Which slot? Its number goes right behind mail.
coach: ^\s*mail\s*\[\s*3\s*\]\s*=\s*7\s*$ => One mark is missing at the very end.
miss: From left to right: the row, the number of the slot in square brackets, =, the value.
hint: Look at the line that puts a 6 in slot 1.
says: Delivered.
```

You can now make a row, use any slot of it, and stay out of the basket.

```checkpoint
predict: What does this print?
  code:
    int mail[3] = {4, 9, 1};
    mail[1] = mail[0] + 2;
    std::cout << mail[1];
  answer: 6
  why: Slot 0 holds a 4, and 4 + 2 goes in slot 1.
choose: A row has 12 slots. Which number has the last one?
  ( ) 12 | Start counting at 0.
  (x) 11 | Yes. One less than the count.
  ( ) 10 | One too few. The slots are 0 to 11.
spot: Which line reaches into the dog's basket?
  code:
    int mail[3] = {6, 2, 8};
    mail[2] = 0;
    mail[0] = mail[1];
    mail[3] = 5;
  answer: 4
  because: danger
  fixed: mail[2] = 5;
  why: Three slots have the numbers 0, 1 and 2.
```

## A note that says where {#beg.pointers}

A wall of slots is heavy. Nobody carries it to the sorters. They get a note that says: "Your slots start here."

Such a note is a [[pointer]]. It does not hold the letters. It holds a place in memory. This makes one, and writes through it:

```cuda body id=first-note
int mail[4] = {4, 0, 2, 9};
int* note = mail;
note[2] = 8;
```

The star right behind `int` makes the type `int*`, a note that leads to an `int`. Say "int pointer". The name of a row, written behind the `=`, stands for the place of its first slot. So the note leads to slot 0.

`note[2]` means: go where the note leads, and count two slots on. There the 8 goes in. No second row was made. The 8 lies in `mail` itself.

```widget anatomy id=note-line
given: int mail[4] = {4, 0, 2, 9};
code: int* note = mail;
piece: int | what lies there | The note leads to whole numbers.
piece: * | the star | Behind a type it does not multiply. It says: a note to one of these.
piece: note | the name | Yours to choose.
piece: = mail; | where it leads | To slot 0.
```

### Two notes, one wall

Copy a note, and you have two notes. You do not have two walls.

```cuda body id=two-notes
int mail[4] = {4, 0, 2, 9};
int* note = mail;
int* copy = note;
copy[2] = 8;
```

```widget scene id=where-it-is follows=two-notes
title: Follow the notes
step: The first note leads to slot 0.
  line: 2
  label note -> mail[0] new
  row mail 4 0 2 9
step: The copy says the same thing, so it leads to the same slot.
  line: 3
  label note -> mail[0]
  label copy -> mail[0] new
  row mail 4 0 2 9
step: Go where the copy leads, count two on, and put an 8 in. There is one wall, so the first note finds the 8 too.
  line: 4
  label note -> mail[0]
  label copy -> mail[0] read
  row mail 4 0 8!write 9
```

This is how thousands of threads will share one row. Each gets a copy of the note.

```widget predict id=through-the-copy
title: Which letters are left?
prompt: What does this print?
code:
  int mail[3] = {5, 6, 7};
  int* a = mail;
  int* b = a;
  b[0] = 1;
  std::cout << mail[0] << a[0];
option: 55
  why: b is another note, but it leads to the same wall.
option: 15
  why: mail has changed, and a leads to mail.
option: 11 (x)
  why: Yes. Two notes and a name, and all three find the same slot.
```

### What the note leaves out

The note says where the row starts. It does not say how long the row is. `note[9]` would count nine slots on, basket or no basket. So the length usually travels beside the note, as a number of its own. Forget it, and the threads will find the basket for you. You will see such pairs all through this book: where it starts, and how many.

### Look, do not touch

Sometimes a function should only read. Then put `const` in front. The note becomes a [[const-pointer|pointer that only looks]]:

```cuda item id=only-looking error="must be a modifiable lvalue"
void look(const int* mail) {
  mail[0] = 7;
}
```

The words are odd, but the meaning is plain: through this note, nothing gets changed. Whoever reads the first line of `look` knows that their letters are safe.

You can now read a pointer aloud, reach a slot through it, and promise to keep your hands off.

```checkpoint
choose: What does `int* mail` hold?
  ( ) The first int of a row | It says where that one lies.
  (x) The place of an int in memory | Yes. Often the first of a whole row.
  ( ) All the ints of a row | A note is small. The row stays where it is.
choose: You copy a pointer. What do you get?
  (x) A second note to the same row | Yes. A write through one shows up through the other.
  ( ) A second row with the same values | Only the note was copied.
  ( ) A note that leads nowhere | It says the same as the first.
fill: One sign turns this into a note. Which one?
  given: int mail[3] = {1, 2, 3};
  code:
    int[[1]] start = mail;
  blank: * | the sign
  wrong: & => That sign has another job. You want the one that looks like a snowflake.
  wrong: [] => Square brackets pick a slot. The note needs a star.
  why: int* is the type of a note that leads to an int.
```

## The job card: a kernel {#beg.kernel}

At the start of the night, every sorter gets a job card. It is the same card for all of them. Mrs Quill has a copying machine, and she likes to use it.

In CUDA the job card is a function. Here is one:

```cuda item id=stamp-all
__global__ void stamp_all(
    int* mail) {
  mail[0] = 7;
}
```

A function that the GPU runs in many threads is called a [[kernel]]. Each thread goes through it on its own, starting at the first line. How many threads there are does not stand on the card. That is decided later, when the work starts.

The first line is broken in two here, so that it fits on a phone. C++ does not mind.

```widget anatomy id=card-pieces
code:
  __global__ void stamp_all(
      int* mail) {
    mail[0] = 7;
  }
piece: __global__ | the mark | The host starts it, and the device runs it.
piece: void | what comes back | Nothing.
piece: stamp_all( | the name | Behind it come round brackets, also called parentheses.
piece: int* mail) { | what it gets | A note to the row.
piece: mail[0] = 7; | the job | Every thread does this.
piece: } | the end | Done.
```

The first word is [[global|the mark of a kernel]]. `__global__` looks as if it stood behind a fence. Those are underscores, two on each side, and all four have to be there. Leave the whole word out, and you have an ordinary C++ function. That one stays upstairs, whatever it says.

A kernel hands nothing back, so its type is always `void`. Who would collect a thousand answers at the door? It leaves its results in a row instead. That is why nearly every kernel gets a note to one. Mrs Quill likes this rule. No answers means no paperwork.

Sooner or later, everybody forgets that rule. The compiler does not.

```widget spot id=wants-an-answer
title: Somebody wants an answer
prompt: Which kernel does the compiler refuse?
code:
  __global__ void sweep() {}
  __global__ int count_bags() {}
  __global__ void lock_up() {}
answer: 2
why: It promises an int, and a kernel is always void.
fixed: __global__ void count_bags() {}
```

### Everybody does the same

Back to `stamp_all`. What happens when four threads get that card? They do what it says, four times over.

```widget scene id=one-card
title: Four threads, one card
step: Each gets the card: put a 7 in slot 0.
  row mail 4 0 2 9
  lane thread_a reads
  lane thread_b reads
  lane thread_c reads
  lane thread_d reads
step: All four go to slot 0. Nobody told them to spread out.
  row mail 7!write 0 2 9
  lane thread_a "mail[0] = 7"
  lane thread_b "mail[0] = 7"
  lane thread_c "mail[0] = 7"
  lane thread_d "mail[0] = 7"
step: One 7, and three slots that nobody touched.
  row mail 7 0 2 9
  lane thread_a done
  lane thread_b done
  lane thread_c done
  lane thread_d done
```

Now write one yourself. It does nothing, and it does that very well.

```widget cell id=day-off
title: A day off
task: Write a kernel called day_off. It gets nothing, and its braces are empty.
ctx: item
start: __global__
key: __global__ void day_off() {}
accept: __global__ void day_off(void) {}
reject: void day_off() {} => structure mismatch
reject: _global_ void day_off() {} => structure mismatch
reject: __global__ day_off() {} => structure mismatch
reject: __global__ int day_off() {} => a kernel must return void
reject: __global__ void day_off(); => structure mismatch
reject: __global__ void day_off {} => missing `;`
coach: ^\s*(void|int)\b => Which mark makes it a kernel?
coach: ^\s*(?!__global__(?!_))_*\s*(global|Global|GLOBAL)\s*_*(?![A-Za-z0-9]) => Small letters, and two underscores on each side.
coach: ^\s*__(device|host)__ => That mark is for another kind of function.
coach: ^\s*__global__\s+(int|float|double|bool)\b => A kernel hands nothing back.
coach: ^\s*__global__\s+(?!void\b)\w => Say what comes back, in front of the name.
coach: day\s+off|day-off|Day|dayoff|DAY|dayOff => Letter for letter: day_off
coach: day_off\s*\{ => Round brackets go behind the name.
coach: \)\s*; => A job card needs braces.
coach: \)\s*$ => Now the braces: { and }
coach: \{[^}]*$ => The { has no partner yet.
coach: \{\s*[^}\s] => Leave the braces empty.
miss: From left to right: mark, void, name, ( ) and { }.
hint: Take the head of stamp_all.
says: The whole shift thanks you.
```

You can now read a kernel and write an empty one. One thing still bothers us, though. All those threads went to slot 0. How does each of them get a slot of its own? That takes two more ideas, and the next one is about good company.

```checkpoint
choose: What does `__global__` say about a function?
  (x) The host starts it, and the GPU runs it | Yes. That makes it a kernel.
  ( ) The host runs it | That is one without the mark.
  ( ) Only one thread runs it | All threads of the job do.
choose: What does a kernel hand back?
  ( ) One answer for each thread | Nobody collects them.
  ( ) The row it worked on | The row stays where it is.
  (x) Nothing | Yes. It is void, and its results lie in a row.
spot: Which line does the compiler refuse?
  code:
    __global__ void tidy(int* mail) {
      mail[0] = 0;
      return 5;
    }
  answer: 3
  why: A void function has nothing to hand back.
```

## Teams and the whole shift {#beg.blocks}

Three thousand sorters in one crowd would step on each other's feet. So they stand in teams. In CUDA a team is a [[block]]: a group of threads that belong together. All the teams of a shift have the same size. The whole shift, every team in it, is called the [[grid]].

```cuda body id=whole-shift
int teams = 3;
int places = 4;
int all = teams * places;
```

Three teams of four make 12 threads. Teams times places, that is the whole sum.

```widget scene id=shift
title: From one thread to the grid
step: One thread. It has one letter to do.
  grid shift 3x4 on=0
step: Four threads side by side are one team, a block.
  grid shift 3x4 groups=4 as=block on=0-3
step: The next team has four people too. All blocks of a grid are the same size.
  grid shift 3x4 groups=4 as=block on=4-7 seen=0-3
step: All teams together are the grid.
  grid shift 3x4 groups=4 as=block on=0-11
```

Why teams at all? The people in one team can help each other. They can wait for each other, and they get a tub in the middle to share. That is chapter 4. Two different teams cannot count on any of it.

They cannot even count on meeting. A hall has only so much room. If the shift is too big, some teams wait outside until others are done.

There is no boss in a block, by the way. Real teams have one, and he has the only chair. Here all threads are equal.

Plan a shift of your own.

```widget cell id=own-shift
title: Plan the shift
code:
  int teams = {{t:int 1..99=12}};
  int places = {{p:int 1..1024=64}};
  std::cout << teams * places;
output: {{t * p}}
```

You can now work out how many threads a shift has.

```checkpoint
predict: Five teams, with 20 threads in each. How many threads is that?
  code:
    int in_team = 20;
    std::cout << 5 * in_team;
  answer: 100
  why: Every team brings 20, and there are five teams.
choose: What is a grid?
  ( ) One team of threads | That is a block.
  (x) All the blocks that work on one job | Yes. The whole shift.
  ( ) The wall with the slots | That is a row.
choose: What do two blocks of the same grid always have in common?
  ( ) The moment they start | One of them may still wait outside.
  ( ) The letters they work on | Each has its own part of the work.
  (x) Their size | Yes. Every team has the same number of threads.
```

## Ringing the bell {#beg.launch}

The cards are written, and the teams are planned. Mrs Quill leans over the stairs and rings the bell. "Three teams, eight each!" And off they go.

Here is the card again:

```cuda item id=the-card
__global__ void stamp_all(
    int* mail) {
  mail[0] = 7;
}
```

And here is the bell. This line stands on the host, for example in `main`:

```widget anatomy id=bell-line uses=the-card
given: int* mail = nullptr;
code: stamp_all<<<3, 8>>>(mail);
piece: stamp_all | the kernel | The card that everybody gets.
piece: <<< | open | Three signs, side by side.
piece: 3, | the teams | How many blocks? That comes first.
piece: 8 | the places | Then the threads in each block.
piece: >>> | close | Three again.
piece: (mail); | what they get | As with an ordinary function.
```

Starting a kernel is called a [[launch-read|launch]]. Read it aloud: "stamp_all, three teams of eight, and here is the mail." In plain C++ you would write `stamp_all(mail);`. The part between the `<<<` and the `>>>` is CUDA. A sergeant wears three stripes too, and he also likes to shout numbers.

The line itself runs upstairs. What it starts runs downstairs: 24 threads, and each one goes through the kernel once. Boxes may stand between the signs as well, not only plain numbers.

How big should a team be? Often it has 64, 128 or 256 places. Ours are tiny, so that they fit in a picture. The number of teams then follows from the pile of letters, and chapter 2 does that sum.

One more thing about `mail`. The note has to lead to a row that the hall can reach, not to one in the office. A sorter with a note to Mrs Quill's desk would usually run into the wall. How you get a row downstairs is a story for chapter 3. Until then you will meet `nullptr` here and there. It is a note that leads nowhere yet.

### Teams first

The two numbers are easily swapped, and no message warns you. Even the count of threads stays the same. But the work is shared out in another way, and later chapters lean on the size of a team. So say "teams, then places" each time, until it is a habit.

```widget spot id=swapped
title: Mrs Quill mixes something up
prompt: The comments say what she wants. Which launch does something else?
given:
  __global__ void stamp_all(
      int* mail) {}
  int* mail = nullptr;
code:
  // two teams of fifty
  stamp_all<<<2, 50>>>(mail);
  // a hundred teams of eight
  stamp_all<<<8, 100>>>(mail);
answer: 4
because: danger
fixed: stamp_all<<<100, 8>>>(mail);
why: These are 8 teams of 100. That makes 800 threads too, so nobody complains.
why 1: That is a comment, and only people read it.
why 3: That is a comment, and only people read it.
```

Your turn at the bell.

```widget cell id=ring-the-bell
title: Ring it yourself
given:
  __global__ void sort_mail(
      int* mail) {}
task: Launch sort_mail with 6 teams and 40 places in each. Hand it mail.
ctx: fn void _q(int* mail)
start: sort_mail
key: sort_mail<<<6, 40>>>(mail);
reject: sort_mail<<<40, 6>>>(mail); => structure mismatch
reject: sort_mail<<6, 40>>(mail); => structure mismatch
reject: sort_mail<<<6, 40>>>(mail) => missing `;`
reject: sort_mail(mail); => structure mismatch
reject: sort_mail<<<6, 40>>>(); => structure mismatch
reject: sort_mail(mail)<<<6, 40>>>; => structure mismatch
reject: sort_mail<<<240>>>(mail); => with one argument
coach: ^\s*__global__ => The kernel is written already. Now start it.
coach: ^\s*(void|int)\s+sort_mail\b => No type in front.
coach: ^\s*int\b => Boxes would work too. Here, put 6 and 40 straight between the signs.
coach: <<<\s*40\s*,\s*6\s*>>> => Teams first, then places.
coach: ^\s*(?!sort_mail\b)[A-Za-z]\w*\s*(<|\() => Letter for letter: sort_mail
coach: ^\s*sort_mail\s*\(\s*mail\s*\)\s*<< => The sizes go in front of the round brackets.
coach: ^\s*sort_mail\s*\( => The sizes are missing: <<<teams, places>>>
coach: ^\s*sort_mail\s*(<{1,2}(?!<)|<{4,}) => Three signs open, and three close.
coach: ^[^>]*(?<!>)>{1,2}(?!>) => Three signs open, and three close.
coach: <\s+<|>\s+> => No space between the three signs.
coach: <<<\s*6\s+40|<<<\s*6\s*[x*;]\s*40 => A comma goes between them.
coach: <<<\s*\d+\s*>>> => Two numbers: teams, then places.
coach: >>>\s*\(\s*\) => Hand them mail.
coach: >>>\s*\(\s*int\b => The name mail is enough.
coach: >>>\s*;?\s*$ => What do they get? Use round brackets.
coach: >>>\s*\(\s*mail\s*\)\s*$ => One mark is missing at the very end.
miss: From left to right: name<<<teams, places>>>(what they get);
hint: Take the bell line from above. The name and the numbers change.
says: 240 sorters stand up. Somebody spills his tea.
```

You can now launch a kernel, and read a launch that somebody else wrote.

```checkpoint
choose: What does the 5 say in `stamp_all<<<5, 16>>>(mail);`?
  (x) There are 5 blocks | Yes. Teams come first.
  ( ) A block has 5 threads | That is the second number, 16.
  ( ) The kernel runs 5 times | All 80 threads run it, once each.
predict: The launch says `<<<2, 50>>>`. How many threads start?
  code:
    int in_team = 50;
    std::cout << 2 * in_team;
  answer: 100
  why: Two teams, 50 places in each.
spot: Which line does the compiler refuse?
  given:
    __global__ void stamp_all(
        int* mail) {}
    int* mail = nullptr;
  code:
    int letters = 16;
    stamp_all<<<2, 8>>>(mail);
    stamp_all<<4, 4>>(mail);
  answer: 3
  fixed: stamp_all<<<4, 4>>>(mail);
  why: A launch has three signs on each side.
```

## Which one am I? {#beg.who-am-i}

All sorters hold the same card. So the card cannot say "Barnaby, you take the blue one". But everybody wears a badge. It says which team, which place in it, and how big a team is. No two threads have the same team and the same place.

CUDA sews the badges on. These names are there in every kernel, and nobody has to hand them over. Upstairs, in `main`, nobody wears one.

```cuda item id=read-the-badge
__global__ void read_badge() {
  int team = blockIdx.x;
  int place = threadIdx.x;
  int size = blockDim.x;
}
```

- [[block-index|blockIdx.x]] is the number of my block. It is the same for the whole team.
- [[thread-index|threadIdx.x]] is my place in my block.
- [[block-size|blockDim.x]] says how many threads a block has. It is the same for everybody.

Teams and places are counted from 0, like slots. Idx in a name asks: which one? Dim is short for dimension, and asks: how big?

And the dot? `blockIdx` is a small bundle of three numbers, called x, y and z. The [[component|dot]] picks one of them. For one long row, x is all you need.

```widget scene id=badges
title: Three teams of four
step: The numbers are places, and they start at 0 in each team.
  grid shift 3x4 groups=4 as=block ids=local
step: These four are team 1, and all of them read the same number.
  grid shift 3x4 groups=4 as=block ids=local on=4-7
  lane team_1 "blockIdx.x is 1"
step: Place 0 exists three times, so that number alone names nobody.
  grid shift 3x4 groups=4 as=block ids=local on=0,4,8
  lane three_threads "threadIdx.x is 0"
step: Both together do. This is place 2 of team 1.
  grid shift 3x4 groups=4 as=block ids=local on=6
  lane this_one "blockIdx.x 1, threadIdx.x 2"
step: The size is the same for all.
  grid shift 3x4 groups=4 as=block ids=local on=0-11
  lane everybody "blockDim.x is 4"
```

Two of the people in this hall you will meet again. Ida stands at place 0 of the first team, and she has a pencil. Barnaby stands at the last place of the last team. He often wonders whether there will be a letter for him.

This is how one card can mean something else for everybody. The words on it are the same for all. The numbers behind `blockIdx.x` and `threadIdx.x` are not. In the next section they lead each sorter to a letter.

### No swapping

A badge is for reading only. Copy the number into a box of your own, and do there what you like. The badge itself stays as it is, and nobody can promote himself.

```widget spot id=sewn-on
title: Somebody wants another place
prompt: Which line does the compiler refuse?
code:
  __global__ void move_up() {
    int place = threadIdx.x;
    place = 0;
    threadIdx.x = 0;
  }
answer: 4
why: The badge is sewn on. You may only look at it.
why 3: place is a box of your own.
```

```widget cell id=which-team
title: Which team is mine?
task: Inside a kernel, make an int called my_team. It holds the number of this thread's block.
ctx: fn __global__ void _q()
start: int
key: int my_team = blockIdx.x;
accept: int my_team = (int)blockIdx.x;
accept: int my_team = int(blockIdx.x);
accept: int my_team; my_team = blockIdx.x;
reject: int my_team = threadIdx.x; => same indices
reject: int my_team = blockIdx; => holds three numbers
reject: int my_team = blockDim.x; => same indices
reject: int my_team = blockIdx.x => missing `;`
reject: my_team = blockIdx.x; => structure mismatch
reject: int my_team = blockidx.x; => same indices
reject: int my_team = 1; => same indices
coach: ^\s*my_team\b => Start with a type.
coach: \b(myteam|My_team|MyTeam|myTeam|my\s+team|my-team)\b => Letter for letter: my_team
coach: \bgridDim\b => That is a name for later.
coach: \bblockDim\b => That is its size.
coach: \bthreadIdx\b => That is the place in the block. You want the block.
coach: \b(blockidx|BlockIdx|blockIDX|block_idx|blockId|blockIndex|blockldx|Blockidx)\b => Letter for letter: blockIdx
coach: ^\s*int\s+my_team\s*\{ => Use = here.
coach: blockIdx\s*\.\s*[yz] => One long row needs only x.
coach: blockIdx\s*;?\s*$ => That is the whole bundle. Pick x.
coach: =\s*\d+\s*;?\s*$ => That fits one team only. Read the badge.
coach: blockIdx\s*\.\s*x\s*$ => One mark is missing at the very end.
miss: From left to right: int my_team = the number;
hint: Three names stand there. Which one asks for the block?
says: Team spirit is included.
```

You can now ask a thread who it is, and it will know.

```checkpoint
choose: Which number starts at 0 again in every block?
  ( ) The number of my team | The whole team shares it.
  (x) My place in the team | Yes. Every team has a place 0.
  ( ) The size of a team | That does not count along.
predict: There are 6 blocks. What is the highest `blockIdx.x`?
  code:
    int all_teams = 6;
    std::cout << all_teams - 1;
  answer: 5
  why: The blocks are 0, 1, 2, 3, 4 and 5.
choose: What does `blockDim.x` tell a thread?
  (x) How many threads are in a block | Yes. It is the same number for all.
  ( ) How many blocks there are | That name comes in chapter 2.
  ( ) Which block it is in | That is blockIdx.x.
```

## Everyone finds a slot {#beg.own-place}

The bell rings, and hundreds of sorters stand up. Nobody hands out letters. Nobody shouts a number either. Each sorter works out alone which letter is hers.

She knows three things. She knows the number of her team, her place in it, and how many are in one team. That is enough.

```cuda body id=count-along
int skip =
    blockIdx.x * blockDim.x;
int mine = skip + threadIdx.x;
```

The first sum counts the people in front of her team. Say she is in team 2, and every team has four people. Teams 0 and 1 come first, so she skips 2 times 4. That makes 8 people.

The second one adds her own place. At place 3 she gets 8 plus 3, which is 11. Slot 11 is hers, and nobody else gets the same answer.

This number is the [[global-index|global index]] of a thread. An index is a number that says which one, and Idx is short for it. This one runs through the whole shift, from the first sorter to the last.

Watch the second team find its slots.

```widget scene id=team-one
title: Team 1 counts along
step: Two teams of four, counted right through. We follow team 1.
  grid shift 2x4 groups=4 as=block on=4-7
step: One team of four is in front, so skip is 4.
  grid shift 2x4 groups=4 as=block on=4-7 seen=0-3
  box skip int 4 new
step: Place 0 adds nothing and gets slot 4.
  grid shift 2x4 groups=4 as=block on=4
  box skip int 4
  lane place_0 "mine is 4"
step: Place 3 adds 3 and gets slot 7.
  grid shift 2x4 groups=4 as=block on=7
  box skip int 4
  lane place_3 "mine is 7"
step: Four sorters, four slots, and no quarrel.
  grid shift 2x4 groups=4 as=block on=4-7
```

### The line that forgets to multiply

This one looks right, and no message warns you:

```cuda danger id=no-skip
int mine =
    blockIdx.x + threadIdx.x;
```

Team 0, place 1 gets slot 1. Team 1, place 0 gets slot 1 as well. Two sorters pull at one letter, and other letters lie there all night.

So multiply first. A whole team is in front of you, not one person.

### Your turn

```widget cell id=own-slot
title: Find her slot
task: int skip counts the people in front already. Make an int called mine: skip plus this thread's place in its block.
ctx: fn __global__ void _q(int skip)
start: int
key: int mine = skip + threadIdx.x;
accept: int mine = threadIdx.x + skip;
accept: int mine = skip + (int)threadIdx.x;
accept: int mine; mine = skip + threadIdx.x;
accept: int mine = skip; mine += threadIdx.x;
accept: int mine = threadIdx.x; mine += skip;
reject: int mine = skip + blockIdx.x; => structure mismatch
reject: int mine = skip + threadIdx.x => missing `;`
reject: int mine = skip * threadIdx.x; => structure mismatch
reject: int mine = threadIdx.x; => structure mismatch
reject: mine = skip + threadIdx.x; => structure mismatch
reject: int mine = skip + threadIdx; => structure mismatch
coach: ^\s*mine\b => Start the line with a type.
coach: ^\s*int\s+skip\b => skip is there already.
coach: \b(Mine|MINE|Skip|SKIP)\b => Small letters: mine, skip.
coach: blockIdx\s*\.\s*x\s*\*\s*blockDim|blockDim\s*\.\s*x\s*\*\s*blockIdx => True, but skip holds that sum already.
coach: ^\s*int\s+mine\s*\{ => Use = here.
coach: blockIdx => blockIdx.x is the number of the team, and skip has used it.
coach: blockDim => blockDim.x is the size of a team, and skip has used it.
coach: \b(threadidx|ThreadIdx|threadIDX|thread_idx|threadId|threadIndex|threadldx)\b => Letter for letter: threadIdx
coach: threadIdx\s*\.\s*[yz] => One long row needs only x.
coach: skip\s*[*/-]|threadIdx\s*\.\s*x\s*[*/-] => Skip the people in front, then add your place.
coach: \bthreadIdx\s*(;|\+|$) => threadIdx is a bundle. Pick x.
coach: ^\s*int\s+mine\s*=\s*threadIdx\s*\.\s*x\s*;?\s*$ => And the people in front of your team?
coach: ^\s*int\s+mine\s*=\s*skip\s*;?\s*$ => That is where your team starts. Add your place.
coach: ^\s*int\s+mine\s*=\s*(skip\s*\+\s*threadIdx\s*\.\s*x|threadIdx\s*\.\s*x\s*\+\s*skip)\s*$ => One mark is missing at the very end.
miss: From left to right: int mine = skip + your place;
hint: threadIdx.x is the place in the team.
says: One slot each, and no pushing.
```

### In a task

Tasks have [[task-words|words of their own]]. "Declare a kernel" means write it. "It takes `int* mail`" says what goes in the round brackets. "An empty body" is a pair of braces with nothing between them.

A task may also ask for "this thread's global index". It means the number you worked out here. Some tasks want it in a single line. Then the two steps stand in one sum, and C++ multiplies before it adds.

You can now tell every thread which slot is its own, and that is the heart of nearly every kernel.

```checkpoint
predict: Every block has 10 threads. Which slot does the thread at place 5 in block 1 get?
  code:
    int team = 1;
    int before = team * 10;
    std::cout << before + 5;
  answer: 15
  why: Skip one block of 10, then 5 more places.
choose: What does `blockIdx.x * blockDim.x` skip?
  (x) All threads of the blocks in front | Yes. The blocks in front, times the threads in each.
  ( ) The threads in front of me in my block | That part comes in the second line.
  ( ) One thread for each block in front | Then two threads would share a slot.
spot: Which line gives two threads the same slot?
  code:
    int left =
        blockIdx.x * blockDim.x;
    int a = left + threadIdx.x;
    int b = blockIdx.x + threadIdx.x;
  answer: 4
  because: danger
  fixed: int b = left + threadIdx.x;
  why: Without the size, place 1 of team 0 and place 0 of team 1 both get 1.
```

## When it goes wrong, and when it goes quiet {#beg.errors}

Some mistakes make a noise, and some do not. The noisy ones are the friendly ones.

CUDA code goes to a compiler called [[nvcc]]. Say "N V C C", one letter at a time. It splits your file in two. The part for the GPU it translates itself. The part for the host goes to the ordinary C++ compiler on your computer. This kernel gets past neither desk:

```cuda item id=forgot-one error="expected an expression"
__global__ void first_two(
    int* mail) {
  mail[0] = 7;
  mail[1] = ;
}
```

```widget anatomy id=read-the-message
title: What nvcc says about it
code:
  hall.cu(4): error: expected an expression
because: fragment
piece: hall.cu | the file | The name you gave it. CUDA files end in .cu
piece: (4): | the line | Count from the top.
piece: error: | how bad it is | Nothing was built.
piece: expected an expression | what is wrong | An expression is a value, or a sum that makes one. Behind the = there is none.
```

A missing semicolon is trickier. nvcc often notices it on the next line, so look one line higher too. And as in C++, fix the first message first. The others are often only its echo.

```widget spot id=round-one
title: You are nvcc
prompt: Which line do you refuse?
code:
  __global__ void ink() {}
  __global__ dry(int* mail) {}
  void smile() {}
answer: 2
why: What does it hand back? There is no void.
why 3: No mark in front, so this is an ordinary function. It is a good one.
fixed: __global__ void dry(int* mail) {}
```

### The quiet kind

This one compiles without a word:

```cuda danger id=far-out
__global__ void far_out(
    int* mail) {
  mail[1000000] = 7;
}
```

Is there a slot 1000000? The compiler cannot know. All it sees is a note, and a note says where a row starts. It does not say where it ends.

On the GPU, a write past the end is undefined behaviour again. The program may stop with an error, later and somewhere else. It may spoil another row. Or it may seem to work, until somebody important is watching. This is a [[silent-failure|silent mistake]]. Nobody tells you, so you have to look for it.

Two good habits: say aloud which slots the first and the last thread get. And try a small row first, one that you can check on paper.

Would you like to try nvcc at home? It is free, for Windows and Linux, and part of a package called the CUDA Toolkit. It compiles without a GPU, but the programs need one from NVIDIA to run. There is no current version for the Mac. This page works everywhere.

You can now read a message from nvcc, and you know that silence proves nothing.

```checkpoint
choose: Which of these mistakes does nvcc report?
  (x) A missing semicolon | Yes. That one makes a noise.
  ( ) A row that is shorter than you thought | The note does not say how long the row is.
  ( ) Teams and places swapped in a launch | Both are numbers, so it looks fine.
choose: A kernel writes past the end of a row. What will happen?
  ( ) CUDA stops it with a message | You may get one, and you may not.
  ( ) Nothing, the write is left out | Nobody promises that.
  (x) Nobody can say | Yes. It is undefined behaviour.
choose: nvcc lists three errors. Which one do you fix first?
  (x) The one at the top | Yes. The others may vanish with it.
  ( ) The one at the bottom | It may only be an echo.
  ( ) The shortest one | Tempting. Start at the top.
```

## Recap {#beg.recap}

One chapter ago, a kernel was something inside a nut.

- Thousands of slower threads, one job card: <<sec:cuda:beg.why-gpu|Why a GPU>>.
- The host is the CPU side, the device the GPU side, each with its own memory: <<sec:cuda:beg.two-sides|Two sides>>.
- A row of 5 has the slots 0 to 4: <<sec:cuda:beg.rows|A row of numbered slots>>.
- A pointer says where a row starts: <<sec:cuda:beg.pointers|A note that says where>>.
- A kernel is `void` and leaves its results in a row: <<sec:cuda:beg.kernel|The job card>>.
- In a launch, blocks come first: <<sec:cuda:beg.launch|Ringing the bell>>.
- Skip the teams in front, then add your place: <<sec:cuda:beg.own-place|Everyone finds a slot>>.

The Absolute Beginner tier has ten short exercises and an exam. Start with <<qid:cuda_beg_01>>.
