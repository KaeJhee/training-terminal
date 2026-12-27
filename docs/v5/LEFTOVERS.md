# Open points before the one release of v5.0.0

Working list for the second blast. Report names point to the build notes of the first blast.

## Leftovers that earlier chunks accepted or postponed. The product owner (22 Dec 2026): "we should be completely fixing things as we go".
Each one is to be FIXED, or shown to be impossible or harmful with evidence. "Known and accepted" is no longer an answer.

App and engines
1. **Done, 26 Dec 2026:** the new accept lines and replies stand in the cells, and `book_gate.py --godbolt` compiled them. (Was: Book cells refuse valid answers: 2.4 `degrees >= 241 && bread_in == true`; 2.7 a helper box named `c`; 2.1 `2305 / 10.0`; 4.3 `int notes_{};`; 4.4 `const int grams_left() const`, a start value other than 0 (reply only); 5.9 `auto turn = std::lock_guard(rail);`; the 13 valid answers of chapter 5 listed in v5out/c17/exp_report.md and fix_report.md.)
2. **Done, 26 Dec 2026:** both replies meet their case. (Was: Two coach replies that miss their case: 2.2, and 2.6 `sum += ++k`.)
3. **Done, 26 Dec 2026:** mirrored comparisons and legal commas count; swapped brackets, commas in a type, an attribute or `pub(crate)` and keywords as names do not (`tests/rust_variants.py`). (Was: RustEngine refuses right answers written the other way round where the language gives the same result, and the legal comma in `if let P { a, }` and `for P { a, } in`. Keys stay; a looser rule is attacked with malformed input first. No false accept is worth a true one.)
4. **Done, 26 Dec 2026:** a second `start sql` loads the engine again (`tests/page_rows.mjs`, sqlretry). (Was: After a failed SQL load inside the book, `start sql` leaves the engine failed.)
5. **Done, 27 Dec 2026:** the opening is split into steps. Longest task at 4x CPU slowdown, median of 5, section 1.4: 90 ms at 375 px (was 260), 162 ms at 1280 px (was 202; the list of contents is in view there, so it is drawn with the page). (Was: Opening the book is one long task (180 to 340 ms at 4x CPU slowdown). Split it, if it can be done inside the size budget.)
6. **Done, 26 Dec 2026:** baseline and run count the same. (Was: redteam_baseline: the C++ accepts could go from 280 to 281. Decide and settle the number.)
7. **Done, 26 Dec 2026:** `100dvh`, with `100vh` as the fallback. (Was: The phone bottom bar with `100vh` (test_phone.md, Not done): use `100dvh` with the old value as fallback.)
8. **Done, 26 Dec 2026:** `tests/page_rows.mjs`, iphone. (Was: The iPhone line of the lessons has no test.)
8b. **Done, 26 Dec 2026:** the text says that Clang refuses it. (Was: `cpp_mas_05` in src/index.template.html says that `alignas(32)` in front of `struct` gives "only a warning". Clang refuses it (chapter 6 audit). Correct the text.)
Content
9. **Done, 26 Dec 2026:** every scene is at most 656 px at 375 x 667 (seven lines in `book-reader.css`, shorter tiles). (Was: Scenes taller than a small phone (667 px): 2.3 (789), 2.4 (760), one-key (698), leak (673), count (672). Tighten where the picture stays readable.)
10. **Done, 26 Dec 2026:** the longest line of these lessons has 41 columns. (Was: Five longer code lines in the JavaScript and Rust Amateur lessons wrap on a phone; two book lines give the 37-character notice.)
11. **Done, 26 Dec 2026:** compiled with g++ 13.3: a value from another box in braces is a warning. (Was: The g++ narrowing warning statement was never compiled.)
12. **Done, 26 Dec 2026:** coach tables for the first five questions of every track, `src/content/coach/`. (Was: Other tracks have no `coach` for the first Introductory questions (LQ1 put that off; test_walk-b.md 2 shows why it matters).)
Not tested so far
13. **Done, 26 Dec 2026:** tested in the second blast, and what was found is fixed. Not covered: taps on a phone for all 252 exam questions, and whether one question of a drawn exam gives away another. (Was: The untested parts that the ten testers name at the end of v5out/blast/test_*.md (core questions beyond the first five as a learner, all 252 exam questions with wrong answers, hints of the 350 one by one, C++ exam facts, cheat sheets compiled, sprint, daily and map on phones, two tabs, full storage and private mode in Firefox and WebKit, contrast of borders and focus rings, a finished bank of 350).)
Needs a person, not an agent: a real phone, a real screen reader, a real beginner.

## Added after the first blast (merged 22 Dec 2026). What its agents declined, deferred or marked "v5.1". There is no v5.1: fix these too.
14. **Done, 26 Dec 2026:** `src/content/asks/python.json`. (Was: `py_intro_02` ("create a list") accepts a tuple. Refuse it with a kind reply (the ready line is in v5out/blast/fix_content.md, 10). Core keys do not change.)
15. **Done, 26 Dec 2026:** `src/content/asks/python.json`. (Was: `py_intro_04` accepts `total = 15` although the task asks for the names.)
16. **Done, 26 Dec 2026:** the answer counts, with the note "This works here. Start with const or let." (Was: JavaScript core questions accept a line without `const` or `let`: accept, but say "Start with const or let.".)
17. **Done, 26 Dec 2026:** `start` names the exam that waits, at every track. (Was: `start cpp` with a paused exam does not say that the exam waits.)
18. **Done, 26 Dec 2026:** the reply points at the name that is wrong, and `blockDim` or `threadIdx` without `.x` is named too. (Was: CUDA can still point at `blockIdx` when `gridDim` is wrong (needs an engine change).)
19. **Done, 26 Dec 2026:** `src/content/asks/` checks it (`tests/asks.mjs`), or the prompt no longer demands it. (Was: Techniques a prompt asks for that the grader does not check (`js_intro_10`, `sql_exp_08`, others: test_grade-core.md 5): check them, or let the prompt stop demanding them.)
20. **Done, 26 Dec 2026:** the font file never holds the page back, WebKit included (`tests/page_rows.mjs`, fonts). (Was: If only fonts.css hangs on a first visit, no prompt for 15 to 20 s.)
21. **Done, 26 Dec 2026:** 41 columns from 320 px on, 40 px controls, the phone layout on a phone on its side. (Was: Phone nits never checked (34 columns, wide landscape phones, headings, group names, button min-height): check and fix.)
22. **Done, 26 Dec 2026:** the text matches the code. (Was: ENGINEERING.md E41 says `back` runs behind a kept answer at core questions; it becomes text there. Make both agree.)
23. **Done, 26 Dec 2026:** one line, and it says how to get the code from where the learner is. (Was: Two messages, one after the other, when storage is full.)
24. **Done, 26 Dec 2026:** such a page is never served from the cache; on a first visit there is no other copy to show. (Was: A cut or foreign page with status 200 is still seen once (never stored).)
25. **Done, 26 Dec 2026:** all 350 questions and the C++ exam read by two fact checkers, with the keys run or compiled and doubtful points looked up in the official documentation. (Was: Facts in the hints and prompts of the 350 core questions, and in the C++ exam: nobody has checked them.)
26. **Done, 26 Dec 2026:** at least 3:1 in both themes (`tests/page_rows.mjs`, outlines). (Was: Outlines of buttons on the main page use `--h-border-strong` (about 1.7:1 dark, 1.9:1 paper): bring them to 3:1 with `--h-control`, as in the reader (found 24 Dec 2026).)
27. **Done, 26 Dec 2026:** more than 262,144 characters are refused with a reason. (Was: An imported JSON file has no length cap (found 24 Dec 2026): refuse an absurdly large one with a clear message.)

## Found by the final check of the second blast (27 Dec 2026)
28. **Done, 27 Dec 2026:** the hint names Clang; no other C++, CUDA or HIP text outside the books and the glossary says more about compilers than was tried. (Was: A hint of `cpp_mas_05` says "other compilers refuse it"; the evidence covers only Clang. Name Clang.)
29. **Done, 27 Dec 2026:** the last comma of every list that Rust lets end in one is read; `COMMA_OK`, `COMMA_BAD` and `SPOTS` in `tests/rust_variants.py`, and one comma more anywhere in a key is judged as rustc judges it (`tests/rust_compile_gate.py`). One value and a comma in brackets is a tuple and no longer counts as the value. (Was: RustEngine refuses the legal last commas in `<T: Copy + PartialOrd,>(a: T, b: T,)`. Accept them, with malformed commas in the red-team set.)
