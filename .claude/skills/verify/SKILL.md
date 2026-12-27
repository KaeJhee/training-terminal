---
name: verify
description: Prove that a change to Ghost Training Terminal works. Use after any edit to the page, engines, build, content, books or tests, before a commit, merge, push or release, and whenever someone asks whether it still works. Runs the right checks and looks at the page in a real browser.
---

# Verify

The draft is cheap; the check is the product. Finish with evidence: the command and its last lines, and a screenshot when something visible changed.

## 1. Run the checks

| When | Command | Needs |
|---|---|---|
| while working, before each commit | `sh tools/suite.sh quick` | Python, Node |
| before a merge or push | `sh tools/suite.sh full 8771` | also Playwright with Chromium |

- Success is a line that starts with `SUITE-OK`. Anything else is not green: for each line that is not `exit 0`, read `.tmp/suite/<its name>.log` (`L4.log`).
- `quick` leaves out the answer-leak check, which takes minutes. After a change to a lesson, hint, book or question run `node tests/answer_leak.mjs` too.
- In a synced folder (OneDrive and the like) `full` tests a copy of the last commit in `~/.cache/ghost-training/check`, so commit first; the logs are there too.
- The full run takes 10 minutes or more. Start it in the background, and give each checkout its own port. Its checks run side by side, so only one full run at a time works on a computer; the next one waits by itself.
- The first full run on a computer fetches compiler answers from Compiler Explorer and keeps them. It may send only code that is in this repository.
- The suite runs `build.py`. Commit the built files it changes together with their source.
- g++, rustc, nvcc and ROCm run only in CI. After a push, wait until every job of the commit is green before calling it done.

What each check does: `docs/COMMANDS.md`.

## 2. Look at it

The suite does not see an ugly or confusing page. For a change that a learner can see:

1. Serve the repository (`python3 -m http.server 8771 --bind 127.0.0.1`), or a book draft with `node tests/lib/book_site.mjs --serve 8790 --content src/content --open cpp`.
2. Do what a learner would do: type the answer, a wrong answer, `hint`, Esc, reload.
3. Look at 1280 px and at 375 px, in the dark and the paper theme, with motion `full` and `reduced`. No sideways scrolling, no console errors.
4. For focus, storage, workers or downloads, run the page rows in Firefox too: `BROWSER=firefox node tests/page_rows.mjs <url>`.

## 3. A fix needs a test that was red

Show that the new test fails without the fix. Look for the same mistake everywhere else and fix every instance. When a grading rule becomes looser, add near misses to the red-team set and try to break it before trusting it.

## 4. Report

Say what ran, what it printed, and what was **not** checked. These cannot be checked here: a real phone, a real screen reader, a real beginner, code on a GPU.
