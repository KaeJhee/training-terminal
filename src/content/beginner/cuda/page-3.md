# TEAMS OF THREADS

  Threads work in teams. One team is
  called a <<bold>>block<</bold>>, and all blocks of a job
  have the same size. All the blocks
  together are the <<bold>>grid<</bold>>.

      <<dim>>2 blocks, 100 threads in each<</dim>>

      block 0    100 threads
      block 1    100 threads
      together   200 threads

  Every thread in every block runs the
  whole kernel once.

  Who starts it? Your normal program runs
  on the CPU, called the <<bold>>host<</bold>>. The GPU is
  called the <<bold>>device<</bold>>. One line on the host
  starts the kernel on the device. That
  is a <<bold>>launch<</bold>>:

      wash<<<4, 128>>>(out, n);

      wash       the kernel to start
      <<<        open: the size follows
      4          how many blocks
      128        threads in each block
      >>>        close
      (out, n)   what the kernel gets

  Read it like this: start wash on the
  device, with 4 blocks of 128 threads
  each. The blocks always come first.

  <<< is three signs side by side, with
  no space between them. So is >>>.
