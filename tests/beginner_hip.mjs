/**
 * The HIP Absolute Beginner tier against the page's own graders: L-7, L-18, L-19 and L-48 with the rows
 * of tests/coach_rows/hip.json (tests/lib/gpu_tier.mjs), and
 *
 *   L-23    item 10 asks for the same thing as CUDA's, so its key with the names changed is that key.
 *           HIP is the one track whose first core question is no kernel (LEARNING.md 3.6)
 *   WAVE    each text that says how big a wave is says for which GPU: 64 threads on the GPU of
 *           this track, 32 on others; page 3, the glossary entry and item 9 say the 32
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
    // Each sentence on its own: a hint or a coach text may be read without the prompt, and one
    // sentence that names the GPU does not cover the next. The glossary's `also:` words are no sentences.
    const sentences = (s) => s.split(/(?<=[.!?])\s+/);
    const entries = glossary.split(/^(?=id: )/m).filter((e) => e.startsWith('id: '))
      .map((e) => [e.slice(4, e.indexOf('\n')), plain(e.split('\n').filter((l) => !/^(id|term|also|section|see):/.test(l)).join('\n'))]);
    const texts = [...pages.flatMap((p, i) => sentences(plain(p)).map((x) => [`page-${i + 1}`, x])),
      ...[...items, ...exam].flatMap((i) => strings(i).flatMap(sentences).map((x) => [i.id, x])),
      ...entries.flatMap(([id, e]) => sentences(e).map((x) => ['glossary ' + id, x]))];
    for (const [at, s] of texts) {
      if (/\bwave(front)?s?\b/i.test(s) && /\b(64|32) threads\b|\bwave(front)?s? of (64|32)\b|\bwave(front)?s? (has|have|is|are) (64|32)\b/i.test(s)
        && !/GPU (of|that) this track|\bthis GPU\b|\bsame GPU\b|other AMD GPUs|\bgfx942\b/.test(s)) out.push(`[WAVE] ${at} gives the size of a wave and not the GPU: ${s.trim().slice(0, 80)}`);
    }
    // Waves of 64 hold for this track's GPU only: the page, the glossary and item 9 say that others have 32.
    const of32 = /other AMD GPUs have(?: waves of)? 32|waves of 32/;
    const nine = items.find((i) => (i.concepts || []).includes('wave'));
    for (const [at, s] of [['page-3', plain(pages[2] || '')], ['glossary wave', (entries.find(([id]) => id === 'wave') || [, ''])[1]], [nine ? nine.id : 'the wave item', nine ? strings(nine).join('\n') : '']]) {
      if (!of32.test(s)) out.push(`[WAVE] ${at} does not say that some other AMD GPUs have waves of 32`);
    }
    for (const it of [...items, ...exam]) for (const s of strings(it)) if (/\bcuda[A-Z]\w*|\bCUDA_/.test(s)) out.push(`[L-22] ${it.id} uses a CUDA name: ${s}`);
    return out;
  },
  broken: [
    ['L-23', 'another key', (d) => { d.items[9].q.assertion.structure = '__global__ void park(float* slots) {}'; }],
    ['WAVE', 'a wave of 64 for every GPU', (d) => { const i = d.items[8]; i.prompt = i.prompt.replace('On the GPU of this track, a', 'A'); i.wrong = []; i.proof = ''; }],
    ['WAVE', 'the same on a page', (d) => { d.pages[2] = d.pages[2].replace(/On the GPU of this track, a/, 'A'); }],
    ['WAVE', 'a hint with a wave of 64 for every GPU', (d) => { d.items[8].hints[0] = 'A wave always has 64 threads.'; }],
    ['WAVE', 'page 3 without the waves of 32', (d) => { d.pages[2] = d.pages[2].replace(/Some other AMD GPUs have waves of 32\./, ''); }],
    ['WAVE', 'the glossary without the waves of 32', (d) => { d.glossary = d.glossary.replace(/ Some other AMD GPUs have waves of 32\./, ''); }],
    ['WAVE', 'item 9 without the waves of 32', (d) => { const i = d.items[8]; i.wrong = i.wrong.filter((w) => !/32/.test(w.say)); }],
    ['L-22', 'a CUDA name', (d) => { d.exam[0].prompt += ' It was copied with cudaMemcpy.'; }],
  ],
});
