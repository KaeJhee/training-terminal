# v5 Foundations: Absolute Beginner, learning model, books and glossaries (plan)

Status: brainstorm settled with the PO on 2026-12-18. Built and released as v5.0.0 on 2026-12-28; the build spec is `docs/v5/README.md`.

## Why

The first C++ question, "Declare an int variable named bay_count and initialize it to 4.", assumes the learner already knows:
- what a variable is;
- what `int` means;
- what `=` does;
- why the line ends with `;`.

Today's Introductory lessons are 500-700 words per track and read as a recap for people who already code. They do not teach from zero.

## Signed-off decisions (PO, 2026-12-18)

| # | Decision |
|---|---|
| F1 | **New first tier, "Absolute Beginner"**, in every track: python, sql, javascript, rust, cpp, cuda and hip.<br>- New learners start there.<br>- Learners already past Introductory keep their progress and are never pushed back.<br>- `start <track> beginner` revisits it. |
| F2 | **Test-out exam:** `start <track> beginner exam`. Passing it clears Absolute Beginner and opens Introductory. |
| F3 | **Guided question formats are allowed in Absolute Beginner:** type-along, fill-the-gap and spot-the-mistake, alongside typed answers. |
| F4 | **CUDA and HIP get Absolute Beginner too.** It is GPU-from-zero, assuming only C++ Absolute Beginner and Introductory. |
| F5 | **Audit of every existing question** (all 350), at the integrator's discretion:<br>- Default: rewrite prompts and hints, and add the missing teaching.<br>- Moving a question to another tier is a last resort, because it changes share codes and saved progress; it gets a LEGACY share-code table and a migration. |
| F6 | **A full book per track,** with one chapter per tier (Absolute Beginner to Master), written for zero prior knowledge. |
| F7 | **Interactive and fun, not just text.** A HUD-styled reader, entered by a terminal scan-out and book draw-in transition built from the existing promotion animations, with a reduced-motion fade. Esc returns to the same question with the typed answer kept. |
| F8 | **Reading progress is saved and counts toward achievements.** |
| F9 | **Release slicing** (integrator's call):<br>- **v5.0.0:** Absolute Beginner in all 7 tracks, the exam, the concept map and audit, the reader and transition, and the C++ book and glossary as the pilot.<br>- **Changed on 22 December 2026:** the other six books and glossaries are in v5.0.0 too; there is no v5.1.<br>- **Order:** HIP v4.5.0 ships first. |

### Follow-up decisions (PO, 2026-12-20)

| # | Decision |
|---|---|
| F10 | **Exam rules:** 12 items from a separate pool, no hints, pass at 80% (10 of 12), retakes any time with a fresh draw. A failed attempt lists the book sections to read. |
| F11 | **C++ book pilot ships all four interactive features:** live code cells, tap-a-token anatomy, predict the output, and moving diagrams. |
| F12 | **Voice: friendly coach.** Plain, encouraging, short sentences, everyday comparisons (a variable is a labelled box). |
| F13 | **Books are open to read at any time,** including chapters for locked tiers. Only graded questions stay locked. |

## Learning model

1. **Absolute Beginner items,** about 12 per track. They move from guided to independent:
   - read, with each line broken into labelled pieces;
   - type along;
   - fill the gap;
   - spot the mistake;
   - write it yourself.
2. **Concept map.** Every question lists the concepts it assumes. A test fails if any concept is not taught, in the book or the tier lessons, at that tier or earlier. "Needs prior knowledge" becomes a red check.
3. **Audit.** All 350 existing questions are checked against the concept map and fixed as F5 says.
4. **Book.** One chapter per tier. It includes worked examples, interactive widgets, "try this" links to questions, and a recap at the end of each chapter.
5. **Glossary.** Each term gets:
   - a plain definition;
   - a tiny example;
   - links to its book section and to the questions that use it.

   `glossary <term>` jumps straight to it, and terms show as hover or tap cards inside the book.

## Proposals for the spec (integrator defaults, open to PO change)

**Exam:** settled, see F10.

**Interactive book widgets** (which ones: settled, see F11)
- **Live code cells** graded by the track's own engine: Pyodide for Python, the JS sandbox, the SQL engine, and the pattern engines for Rust, C++, CUDA and HIP.
- **Token anatomy:** tap any token of a line to see what it is.
- **Predict the output:** guess, then reveal.
- **Visual models:**
  - variables as labelled boxes;
  - memory and pointer diagrams;
  - SQL tables that filter live;
  - GPU thread grids and warps or wavefronts.
- **Section checkpoints:** two or three quick questions per section.
- **Navigation:** bookmarks and a progress bar per chapter.

**Achievements** (ids proposed):
- `tested_out`: pass a Beginner exam.
- `first_page`: open a book.
- `chapter_done`: finish a chapter's checkpoints.
- `bookworm`: finish every chapter of a book.
- `lexicon`: look up 25 glossary terms.

**Storage**
- New `ghost.*` keys for book progress and the exam go through PromoStore.
- Each key has documented reset and import rules.
- STATE_VERSION stays 4 unless the tier change makes that impossible; the spec decides.

## Open engineering points for the spec

- **TIER_ORDER gains a first entry.** These change with it:
  - share-code bit order (needs a LEGACY table for codes from v4.5.0 and earlier);
  - `PROMO_SEEN_RE` and the promotion gates (do not replay an "Introductory" ceremony for existing learners);
  - the map, daily grid, stats and plates;
  - the mirror and its writer-lineage rule;
  - the achievement totals ("All 350" becomes a larger total).
- **New grading modes:** type-along, fill-the-gap and multiple choice need a small engine of their own, shared by all tracks and covered by red-team cases.
- **Size and cost:** roughly 1.5-2x the HIP sprint, mostly writing (80-120k words across seven books). Run it in chunks that stay under the usage stop lines.
