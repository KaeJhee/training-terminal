/**
 * The CUDA Absolute Beginner tier against the page's own graders: L-7, L-18, L-19 and L-48 with the rows
 * of tests/coach_rows/cuda.json (tests/lib/gpu_tier.mjs), and
 *
 *   L-17    item 10's key with the core question's name, type and one more pointer or number is
 *           cuda_intro_01's key: the "one new idea" of LEARNING.md L-23
 *
 *   node tests/beginner_cuda.mjs        exit 0 clean, 1 problems
 */
import { runGpuTier } from './lib/gpu_tier.mjs';

runGpuTier({
  track: 'cuda', reach: ['cuda', 'cpp'], minGlossary: 17,
  own({ key, first }) {
    const next = key.replace('reset', 'fill').replace('int* data', 'float* out, int n');
    return first.id === 'cuda_intro_01' && next === first.assertion.structure ? [] : [`[L-17] item 10 leads to ${next}, ${first.id} is ${first.assertion.structure}`];
  },
  broken: [['L-17', 'another key', (d) => { d.items[9].q.assertion.structure = '__global__ void reset(float* data) {}'; }]],
});
