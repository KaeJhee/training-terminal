/**
 * The HIP Absolute Beginner tier against the page's own graders: L-7, L-18, L-19 and L-48 with the rows
 * of tests/coach_rows/hip.json (tests/lib/gpu_tier.mjs), and
 *
 *   L-23    item 10 asks for the same thing as CUDA's, so its key with the names changed is that key.
 *           HIP is the one track whose first core question is no kernel (LEARNING.md 3.6)
 *   WAVE    a text that says how big a wave is says for which GPU: 64 threads on the GPU of this
 *           track, 32 on others
 *   L-22    no item or exam question uses a CUDA name, and the learner never has to type one
 *
 *   node tests/beginner_hip.mjs         exit 0 clean, 1 problems
 */
import { runGpuTier, readJson } from './lib/gpu_tier.mjs';

const strings = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
const plain = (s) => s.replace(/<<\/?[a-z]+>>/g, '').replace(/\s+/g, ' ');
const cudaKey = readJson('src', 'content', 'beginner', 'cuda', 'items.json').items[9].q.assertion.structure;

runGpuTier({
  track: 'hip', reach: ['hip', 'cuda', 'cpp'], minGlossary: 20,
  own({ items, exam, pages, glossary, key, first }) {
    const out = [], same = key.replace('park', 'reset').replace('slots', 'data');
    if (same !== cudaKey) out.push(`[L-23] item 10 is ${key}, CUDA's is ${cudaKey}`);
    if (first.id !== 'hip_intro_01' || /__global__/.test(first.assertion.structure)) out.push('[L-23] the first core question is a kernel now: item 10 should lead to it (LEARNING.md 3.6)');
    // A question may give the number in its prompt and use it in the rest of the item, so an item is one text.
    const texts = [...pages.map((p, i) => [`page-${i + 1}`, plain(p)]), ...[...items, ...exam].map((i) => [i.id, strings(i).join('\n')]),
      ...glossary.split(/^(?=id: )/m).map((e) => ['glossary ' + e.slice(4, e.indexOf('\n')), plain(e)])];
    for (const [at, s] of texts) {
      if (/\bwaves?\b/i.test(s) && /\b(64|32) threads\b|\bwaves? of (64|32)\b/i.test(s) && !/GPU (of|that) this track/.test(s)) out.push(`[WAVE] ${at} gives the size of a wave and not the GPU`);
    }
    for (const it of [...items, ...exam]) for (const s of strings(it)) if (/\bcuda[A-Z]\w*|\bCUDA_/.test(s)) out.push(`[L-22] ${it.id} uses a CUDA name: ${s}`);
    return out;
  },
  broken: [
    ['L-23', 'another key', (d) => { d.items[9].q.assertion.structure = '__global__ void park(float* slots) {}'; }],
    ['WAVE', 'a wave of 64 for every GPU', (d) => { const i = d.items[8]; i.prompt = i.prompt.replace('On the GPU of this track, a', 'A'); i.wrong = []; i.proof = ''; }],
    ['WAVE', 'the same on a page', (d) => { d.pages[2] = d.pages[2].replace(/On the GPU of this track, a/, 'A'); }],
    ['L-22', 'a CUDA name', (d) => { d.exam[0].prompt += ' It was copied with cudaMemcpy.'; }],
  ],
});
