id: kernel
term: kernel
also: kernels
section: beg.kernels
def: A function that runs on the graphics card, once for each thread.
kind: item
example: __global__ void stamp(int* tray) { tray[0] = 5; }
see: wavefront

id: wavefront
term: wavefront
also: wavefronts
section: beg.blocks
def: A group of 64 threads that do the same line at the same time.
given: __global__ void ring() {}
example: ring<<<2, 64>>>();
see: kernel
