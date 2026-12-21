# BLOCKS, THE GRID AND WAVES

  Threads work in teams. One team is a
  <<bold>>block<</bold>>. All blocks of a job have the
  same size. Together they are the <<bold>>grid<</bold>>:

      block 0   <<blue>>80<</blue>> threads
      block 1   <<blue>>80<</blue>> threads
      grid     <<blue>>160<</blue>> threads

  Your normal program runs on the CPU,
  called the <<bold>>host<</bold>>. The GPU is called the
  <<bold>>device<</bold>>. One line on the host starts a
  kernel on the device. That is a <<bold>>launch<</bold>>:

      cool<<<3, 192>>>(temps, n);

      cool        the kernel to start
      <<<         three signs, no spaces
      <<blue>>3<</blue>>           how many blocks
      <<blue>>192<</blue>>         threads in each block
      >>>         three signs again
      (temps, n)  what the kernel gets

  The number of blocks always comes
  first.

  You choose the size of a block. But the
  GPU has its own small groups inside it,
  called <<bold>>waves<</bold>>. The threads of a wave
  move in step: all do the same line at
  the same moment.

  This track writes code for one GPU:
  AMD's Instinct MI300, a big GPU for
  data centres.

  On the GPU of this track, a wave has <<blue>>64<</blue>>
  threads. So a block of 128 is 2 waves.
  Some other AMD GPUs have waves of 32.
