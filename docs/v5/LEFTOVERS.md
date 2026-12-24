# Open points before the one release of v5.0.0

Working list for the second blast. Report names point to the build notes of the first blast.

## Leftovers that earlier chunks accepted or postponed. The product owner (22 Dec 2026): "we should be completely fixing things as we go".
Each one is to be FIXED, or shown to be impossible or harmful with evidence. "Known and accepted" is no longer an answer.

App and engines
1. Book cells refuse valid answers: 2.4 `degrees >= 241 && bread_in == true`; 2.7 a helper box named `c`; 2.1 `2305 / 10.0`; 4.3 `int notes_{};`; 4.4 `const int grams_left() const`, a start value other than 0 (reply only); 5.9 `auto turn = std::lock_guard(rail);`; the 13 valid answers of chapter 5 listed in v5out/c17/exp_report.md and fix_report.md.
2. Two coach replies that miss their case: 2.2, and 2.6 `sum += ++k`.
3. RustEngine refuses right answers written the other way round where the language gives the same result, and the legal comma in `if let P { a, }` and `for P { a, } in`. Keys stay; a looser rule is attacked with malformed input first. No false accept is worth a true one.
4. After a failed SQL load inside the book, `start sql` leaves the engine failed.
5. Opening the book is one long task (180 to 340 ms at 4x CPU slowdown). Split it, if it can be done inside the size budget.
6. redteam_baseline: the C++ accepts could go from 280 to 281. Decide and settle the number.
7. The phone bottom bar with `100vh` (test_phone.md, Not done): use `100dvh` with the old value as fallback.
8. The iPhone line of the lessons has no test.
8b. `cpp_mas_05` in src/index.template.html says that `alignas(32)` in front of `struct` gives "only a warning". Clang refuses it (chapter 6 audit). Correct the text.
Content
9. Scenes taller than a small phone (667 px): 2.3 (789), 2.4 (760), one-key (698), leak (673), count (672). Tighten where the picture stays readable.
10. Five longer code lines in the JavaScript and Rust Amateur lessons wrap on a phone; two book lines give the 37-character notice.
11. The g++ narrowing warning statement was never compiled.
12. Other tracks have no `coach` for the first Introductory questions (LQ1 put that off; test_walk-b.md 2 shows why it matters).
Not tested so far
13. The untested parts that the ten testers name at the end of v5out/blast/test_*.md (core questions beyond the first five as a learner, all 252 exam questions with wrong answers, hints of the 350 one by one, C++ exam facts, cheat sheets compiled, sprint, daily and map on phones, two tabs, full storage and private mode in Firefox and WebKit, contrast of borders and focus rings, a finished bank of 350).
Needs a person, not an agent: a real phone, a real screen reader, a real beginner.

## Added after the first blast (merged 22 Dec 2026). What its agents declined, deferred or marked "v5.1". There is no v5.1: fix these too.
14. `py_intro_02` ("create a list") accepts a tuple. Refuse it with a kind reply (the ready line is in v5out/blast/fix_content.md, 10). Core keys do not change.
15. `py_intro_04` accepts `total = 15` although the task asks for the names.
16. JavaScript core questions accept a line without `const` or `let`: accept, but say "Start with const or let."
17. `start cpp` with a paused exam does not say that the exam waits.
18. CUDA can still point at `blockIdx` when `gridDim` is wrong (needs an engine change).
19. Techniques a prompt asks for that the grader does not check (`js_intro_10`, `sql_exp_08`, others: test_grade-core.md 5): check them, or let the prompt stop demanding them.
20. If only fonts.css hangs on a first visit, no prompt for 15 to 20 s.
21. Phone nits never checked (34 columns, wide landscape phones, headings, group names, button min-height): check and fix.
22. ENGINEERING.md E41 says `back` runs behind a kept answer at core questions; it becomes text there. Make both agree.
23. Two messages, one after the other, when storage is full.
24. A cut or foreign page with status 200 is still seen once (never stored).
25. Facts in the hints and prompts of the 350 core questions, and in the C++ exam: nobody has checked them.
26. Outlines of buttons on the main page use `--h-border-strong` (about 1.7:1 dark, 1.9:1 paper): bring them to 3:1 with `--h-control`, as in the reader (found 24 Dec 2026).
27. An imported JSON file has no length cap (found 24 Dec 2026): refuse an absurdly large one with a clear message.
