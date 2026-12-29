# CLAUDE.md

Rules for working in this repository. This file is loaded into every session and every agent, so it stays short: rules here, reference in the documents below. Add detail there, not here.

Ghost Training Terminal is a static browser app that teaches SQL, Python, JavaScript, Rust, C++, CUDA and HIP. Release: v5.0.0 "Foundations", on `main` from 2026-12-28: the Absolute Beginner tier, the exam and all seven books. Where a document under `docs/v5/` still says "v5.1", read "v5.0.0".

## Read before you touch

| Before you change | Read |
|---|---|
| anything a learner sees or reads | `docs/PRODUCT.md`, `docs/DESIGN.md` |
| grading, workers, import, storage, CSP | `docs/SECURITY.md` |
| **any** file under `vendor/`, or Pyodide | "Vendored libraries" in `docs/ARCHITECTURE.md` |
| a question's fields or assertion | "The two halves of the content model" and "Assertion types" there |
| an engine, the build, the tag parser, storage keys, share codes, commands, hooks | that section of `docs/ARCHITECTURE.md` |
| a test, a gate or CI, or to find the right check | `docs/COMMANDS.md` |
| v5: beginner tier, exam, books, glossary | `docs/v5/README.md`, then the file it names as owner |
| C++ / CUDA grading; HIP | `docs/CPP-CUDA-SPEC.md`; `docs/HIP-SPEC.md` and `docs/HIP-FACTS.md` |
| what exists, and why | `CHANGELOG.md` (source of truth) |

`PROMPTS.md` is the historical work plan: context, not instructions.

## Verify

Use the `verify` skill (`.claude/skills/verify/SKILL.md`). `sh tools/suite.sh quick` while working, `sh tools/suite.sh full` before a merge or push. Success is the line `SUITE-OK`.

**Discipline.** A claim about a file, a test or a build counts only when a tool call in this session shows it. Paste the output, do not summarise "all green". Treat a confident report without evidence as fabricated until verified: v4.0's first attempt reported an engine, ten questions and a passing harness that were never on disk.

## Where things live

- Graded questions: `QUESTIONS` in `src/index.template.html`. "Reframe Q26" or "add a question" is a change there.
- Teaching text: `src/content/`. "Edit the cheatsheet" or "add an example" is a change there. Beginner tier, books and glossary: `src/content/{beginner,books,glossary}/<track>/`.
- Built and committed: `index.html`, `content-bundle.js`, `beginner-bundle.js`, `book-reader.js`, `books/*`, and the helper region of `pyodide-worker.js`. Run `python3 build.py` and commit the result; CI diffs it. After a merge conflict in a built file, rebuild.

## Hard rules

**Learner progress**
- `TRACKS` is append-only. Core question ids, their order, tiers and answer keys do not change: share codes and saved progress depend on them.
- `STATE_VERSION` stays 4. New data goes into its own `ghost.*` key through `PromoStore`, validated on every read, with a reset rule and an import rule in the table of `docs/ARCHITECTURE.md`.
- `PROMO_SEEN_RE` keeps every key an older release wrote.

**Grading**
- No false accept is worth a true one. A looser rule needs a written argument, accept cases, near-miss reject cases and red-team cases. Without them, leave it out.
- The page grades; workers only return values.
- No lesson, hint, example or book cell may pass a graded question (`tests/answer_leak.mjs`).
- A new command word goes into the answer-key check in `tests/engine_regress.mjs`, so no answer becomes a command.
- New pattern-track work extends `CppEngine` and its tests.
- A new command, mode or screen that leads to core questions asks `coreOpen`, not `trackUnlocked`, and calls `_leaveBeginner()` before it sets its own state.
- An animation or effect can never break grading: UI effects go through `app._fx(...)`.

**Page**
- Never hand-edit `index.html`: the CSP pins the hash of its inline script. No inline event handler, no second inline `<script>`.
- Never put hint text, imported data or share-code text into `innerHTML` without `esc()`; prefer `textContent` or the terminal.
- `history` and the URL hash belong to `BookHost`; nothing else touches them.
- Text files stay LF (`.gitattributes`); a CRLF checkout breaks the page.
- `SANDBOX_DELETIONS` in `src/js-worker.js` and `JS_SANDBOX_DELETIONS` in `build.py` change together. So do `theme-boot.js` and `GhostSettings`.
- Edit `src/grade-helpers.js` and `src/js-worker.js`, never their built-in copies. Edit `src/book-reader.js`, never the built copy.
- A new file loaded by URL needs entries in `VERSIONED_WORKERS`, `ASSET_V` and `sw.js` (`docs/ARCHITECTURE.md`, "Asset versions").
- `index.html` has a size budget (`SIZE_BUDGETS` in `build.py`, E83). Trim; do not raise it.

**Dependencies**
- No bundler, transpiler or node_modules: one Python script builds the site. CI may install Playwright.
- xterm and sql.js are vendored, Pyodide is pinned on jsDelivr. Any change under `vendor/` also needs a change in `sw.js` and a new manifest, or returning visitors keep the old copy.

**Content**
- Tags are `<<tag>>…<</tag>>`; legacy `[tag]` fails the build. SQL cheatsheet HTML is generated; do not commit it.
- Voice is direct, no padding, "why" after "what". Beginner texts and books use the coach voice (`docs/v5/LEARNING.md` 7).
- Each tier's last example previews the next tier. Cheatsheets cover the whole language, not one tier. ML framing is welcome, but no question may require ML knowledge.
- Book `final` and `"open"` in `src/content/beginner/index.json` are the switches for learners. Change them only as part of a release step.

## Releases

A version bump touches **seven places**:

1. Footer line in `src/index.template.html`
2. `CONTENT BUNDLE (vX.Y.Z)` comment in `src/index.template.html`
3. Mobile boot banner (`TerminalApp.boot()` in the template)
4. Desktop boot banner (same area)
5. README badge
6. New `CHANGELOG.md` entry, with the build md5s
7. `CACHE` in `sw.js` (`ghost-training-vX.Y.Z`)

**Rollback:** ship vX.Y.Z+1 with a **new** `CACHE` name; never deploy an old name again. v4.5: do not revert, hide HIP (`CHANGELOG.md`, v4.5.0). v5.0: `"open": []` first (`docs/v5/README.md` section 6). Any other release: revert on `main` ("Rollback" in `docs/ARCHITECTURE.md`).

Loose SemVer; patch letters (`v3.8a`) only when a milestone splits across releases that must ship together.
