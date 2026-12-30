# v5.0.0 Foundations: the book reader, glossary and transition

Section owner: READER. Base: `d6ea028`. Requirement ids start with **R**. The look is shown in `docs/v5/mock-reader.html` (section 11).
Sibling sections: `ENGINEERING.md` (E.., storage, build, GuidedEngine), `BOOK-CPP.md` (B.., content), `LEARNING.md` (L..). [README.md](README.md) has the contracts and the build plan. This file owns the fence and markup syntax, the reader's commands, look and behaviour, and the fields of `ghost.book.v1`. The courses Databases and Data Cleaning (`docs/data/`), Testing AI Output (`docs/evals/`) and RAG: Answers from Your Own Documents (`docs/rag/`) are three more books in this reader, with the ids `data`, `evals` and `rag`: what is different there is in 8.3.
Code is cited by function or constant name in `src/index.template.html` unless another file is named. "Shell" means the terminal page as it is today.

## 0. Decisions in one page

| id | Decision |
|---|---|
| R1 | The reader is a full-window layer over the shell, not a new page. The shell keeps its size and its state under it, so the question and the half-typed answer are never rebuilt. They were never gone. |
| R2 | The reader is a separate file, `book-reader.js`, with its own `book-reader.css`, loaded the first time a book or glossary opens. The present CSP and service worker allow this (section 8.1). The inline script only gains a small host part. |
| R3 | Browser history is used for the first time in this app. Back goes to the previous section, then out to the question. Esc leaves at once. |
| R4 | A C++ cell never claims to run C++. It is checked by CppEngine or it shows output recorded from a real compiler, and it says so. |
| R5 | Nothing in a book is graded. Reading, answering a checkpoint or following a link never records an attempt, a hint, accuracy, or practice time. |
| R6 | Motion explains the change of place, once, in at most 620 ms. Any key or tap finishes it. No reading waits for it. |
| R7 | The widget fences are those of BOOK-CPP.md section 5, made exact in section 5 here. |

## 1. Entering and leaving

### 1.1 Entry points

| id | Entry | Where it lands | Acceptance check |
|---|---|---|---|
| R10 | `book` at `GHOST>` | last section read in the last book read; with no history, C++ contents | fresh profile: contents of the C++ book; after reading 1.4: 1.4 |
| R11 | `book` inside a track | the section that the question index names for the current question (E84, which the page has before any book is loaded); if it has none, the last section read | `start cpp`, `book` on `cpp_intro_01` opens 1.4 |
| R12 | `book <track> [ref]`, `book <ref>` in a track. `ref` is a number (`2.3`), or an id (`intro.division`) | that section. An unknown ref opens the contents with the line "There is no section 9.9 in this book." | both forms; the unknown one |
| R13 | `glossary` | the whole list of words of the active or last track (a book that was open counts, too); `glossary <track>`: that of the track | page open, search focused on desktop, list focused on touch; after a word was looked up: the list, not that word |
| R14 | `glossary <term>` | **prints the entry in the terminal**: term, meaning, example, "Taught in 1.4". Last line: "Type `glossary` for the whole list." The learner stays on the question. A track name before or behind the word names the glossary: `glossary cuda kernel`. A word that only another glossary has: "Not in the C++ glossary. Try `glossary sql input`." | 4-10 lines; prompt back; no overlay; one `#sr-live` message; no hint recorded |
| R15 | Palette (`paletteItems`) | "Open the C++ book", "Book: more on this question", "Open the glossary". They stand after the rows of the question, so that the first row stays Check, Run or `start`. With the reader open, and first: "Close the book", every section title, "Open the glossary" | typing `pointer` lists section 3.7 |
| R16 | Rail and question card | a `BOOK` button beside `REF` (in a track that has a book), and one line on the card: "Read more: 1.4 What a variable is". At 900 px and below, the same line is in the Question sheet. Number and title come from E84; no entry, no line | visible at 375, 768, 1280 |
| R17 | Links in lessons and pages: `<<sec:cpp:beg.variables>>` | the section. In ANSI output it prints "1.4 What a variable is (type `book 1.4`)", because the terminal has no clickable links today. While that book is not `final`, such a link in a lesson or page is a build error: learners could not open it | link in the HTML form, text in the ANSI form; a link to a book that is not final is red |
| R18 | Wrong answers | from the second miss on a question, one last line: "Still stuck? `book` opens 1.4 What a variable is." (E84). Once per question visit. In BEG it follows the `show` line of E67 | not on the first miss; not in a sprint or exam |
| R19 | Exam result | each weak group lists its sections as buttons on the card and as text in the terminal (the group's `read` references, titles from E84) | in every track with a `final` book, a failed exam shows a book link for each weak group (T1c); `build.py` refuses a group without one (E77.7) |
| R20 | Address: `#book/cpp/beg.variables`, `#glossary/cpp/variable` | opens after boot, without the boot animation. `#book/cpp/1.4` opens that section and gets its lasting address. An unknown address is ignored and removed; a glossary address with an unknown word shows the list | cold load of each form |

| id | Rule | Acceptance check |
|---|---|---|
| R21 | **Grammar.** Inside a track the words are commands only when the whole input matches `book`, `book <track>`, `book <ref>`, `book <track> <ref>`, `glossary`, or `glossary` plus 1-4 words (5 when the first is a track) without `;`, `(`, `=` or quotes. Anything else is an answer. `book` and `glossary` join `metaWords`, `COMMANDS_IDLE`, `help` and the "no answer is a command" test in `engine_regress`. | `book = 4` is graded in Python; no key of the 350 questions, BEG items or `accept` lists matches the grammar |
| R22 | **Refused**, with one line and no state change: during an exam ("Not during the exam. `exit` pauses it.", as E's exam table says), during a sprint ("Finish or exit the sprint first. The clock is running."), and while `_busy` is true. Allowed in the daily drill, review, scratch and BEG. The same check runs in `popstate` and `hashchange`, so Forward or an address typed by hand cannot open the book during an exam or a sprint: the line is printed and `replaceState` takes the hash and the reader state off the entry. | one test per state, by command, by Forward and by `location.hash` |
| R23 | **Other six tracks (C7).** Until its book is `final`, `book python` prints the output of `cmdConcepts` for that track, and below it, where the screen stops, "The Python book is not ready yet. Its lessons are above." `cmdConcepts` today uses the active track only and so needs a track parameter. It works for locked CUDA and HIP, because reading is open (F13). No reader opens and `first_page` is not awarded. `glossary` works for all seven. | all six tracks, from `GHOST>` and from inside C++ |
| R24 | **Question links from the book.** `<<qid:...>>` asks `host.questionState(qid)`. **`next`** (the track is open, BEG is cleared, and this is the item `getNextQuestion` would serve): the book closes and the track starts or resumes there on the normal path, with no hint. **`done`**, or **`open`** (in a tier the learner has reached, but not the next item): the book closes and a preview is printed, the id and the prompt only, with "You have done this one." or "You are on question 3. This one comes later." It sets no `currentQ` and writes nothing. **`locked`**: plain text with "(opens after Absolute Beginner)", or after the tier that comes before. A page says each such reason once, behind the first question. If the whole track is locked, each id gets "(locked)", and the reason stands once, in a line below the paragraph; in both cases the id has the reason as its `title`. A `_beg_` id runs `start <track> beginner <n>`. `cmdGoto` must not be used as it is: for an unfinished question it records a hint in `PromoLog` and `LearnLog`. If the learner has typed text on another question, a `next` link first asks "Leave the question you are on? Your typed text will be cleared." | each state; after a preview `ghost.learn.v1` and `ghost.promo.*` are byte-identical; after `next` the ledger differs only in that item's seen time, and no hint is recorded |
| R25 | Markup made by the reader never carries `data-track`, `data-qid` or `data-cmd`: delegated click handlers on `document` start tracks from the first. The reader uses `data-r-*` only. | a test greps `book-reader.js` and the rendered DOM |

### 1.2 Leaving

| id | Rule | Acceptance check |
|---|---|---|
| R30 | **Same question, same text.** The reader never writes to `app.mode`, `currentQ`, `inputBuffer`, the cursor or the xterm buffer. The shell under it is `inert`, not hidden, and keeps its layout, because the terminal's `ResizeObserver` calls `fit()` on any size change. | type `int bay_cou`, open, read two sections, press Esc, type `nt = 4;`: the buffer is `int bay_count = 4;`. Also with a three-line draft. (A probe on the built page already did the one-line case.) |
| R31 | **Esc** closes the innermost open thing: glossary card, then contents drawer, then the reader. In a text field with text it does the same; the field's text is kept in memory for the session. | four Esc tests |
| R32 | **History.** Opening pushes one entry with the state `{ghostBook:1, d:1}` (track and id are in its address, R20); each move to a section, to the glossary or to a term pushes one with `d+1`. `popstate` renders the entry, or closes the reader when there is none. Esc and the Terminal button call `history.go(-d)`. A browser keeps about 50 entries, so it goes back to the oldest of ours that is left. If no `popstate` follows in 300 ms, the reader closes anyway and calls `replaceState` without the hash. Forward opens the book again (R22 allowing). A reload keeps the entries underneath, so the reader takes `d` from `history.state` when that holds `ghostBook`. The page's index (E84) can be missing or older than the book, so an entry of ours is always followed, and `book cpp 1.4` is then looked up in the book. | Back from the third section gives the second, first, then the question; Forward returns; Esc from the third section returns in one step and leaves no hash; reload in the third section, Esc, Back: the book does not open again; the same after 54 moves |
| R33 | A cold start from an address, with no `ghostBook` in `history.state`, has `d:0`. Leaving then replaces the entry, so the reader never sends the person off the site. | deep link, Esc: still on the page, `GHOST>` shown |
| R34 | **Focus returns** to the control that opened the reader if it was used by keyboard and is still in the page and visible; else to the terminal, as after every other mouse click on the page. Opening from a typed command returns to the terminal. | three cases |
| R35 | `closePalette(true)` and `GhostSettingsUI.close` call `term.focus()`. With the shell inert that leaves focus on `body` (seen in a probe). Both must ask the host where focus belongs: the reader if it is open. | open the palette over the book, Esc: focus is where it was in the book |
| R36 | The palette (Ctrl+K) and Settings work over the reader. A terminal command chosen there closes the book first, then runs; `settings` opens over the book. | `start sql` from the palette over the book |
| R37 | Closing aborts a running cell, stops autoplay, and saves the place. | Python fixture cell with an endless loop, Esc: engine free, terminal responsive |
| R38 | `document.title` becomes "1.4 What a variable is, C++ book" and is restored on close. | both |
| R39 | While the reader is open: the ticker pauses, `statsTrack()` returns null so no practice time is counted, and an update notice stays reachable (`#update-banner` at z-index 65, never inert). | time counter unchanged after 5 s of reading in fake time; the banner is clickable |

## 2. The transition

**What it says:** the terminal is still there, behind this page. The scan line removes the terminal from top to bottom and the page draws itself in from the same edge.

### 2.1 Storyboard, motion full

| Time (ms) | What moves | How |
|---|---|---|
| 0 | the layer is in the DOM, shell inert, focus on the page's `h1` (its `tabindex="-1"`, no visible ring for this focus) | screen readers hear the title at once |
| 0-200 | terminal scans out: a 2 px teal line runs down; what it has passed is gone | new helper `GhostMotion.scan(el)`: the reader's layer, still empty, is clipped in from the top (`clip-path: inset(0 0 t 0)`), curve `cubic-bezier(.4,0,.8,1)`. It looks the same as clipping the terminal out, and leaves nothing on the terminal to undo |
| 200-320 | reader header and frame appear | opacity |
| 220-580 | progress line fades in at its value | with the frame |
| 240-620 | contents from top to bottom, chapters and the rows of the open one, 16 ms apart, first 14; the rest arrive with the 14th | opacity and 6 px rise, 160 ms each |
| 260-620 | page blocks in reading order, 30 ms apart, first 7; the rest with the 7th | same, 180 ms each |
| 620 | end; all inline motion styles removed | The rows and blocks are CSS animations under one class, `rd-in`; a timer takes the class off at 660 ms |

Exit is shorter: 160 ms opacity, shell visible underneath from the first frame. Moving between sections: 120 ms opacity on the page column only, scroll at the top, contents and header stay still.

### 2.2 Rules

| id | Rule | Acceptance check |
|---|---|---|
| R40 | Reuse: `GhostMotion.level`, `stop`, and the timer-backed end that every tween has. Add only `scan`. `sweep` cannot be used: it is an endless back-and-forth loop. | one new export in `GhostMotion`, with the same "snap by timer" test as the others |
| R41 | `data-motion="reduced"` (setting or system): a 180 ms opacity change, no travel, no line. `off`: none. | computed animations list: only opacity; empty |
| R42 | Any key, tap or wheel finishes it at once, listen-only as in `promoSkip`, so the key also does its normal job. Esc during it closes. A second open request during it changes the target. A hidden tab ends it. | four tests at 100 ms |
| R43 | 700 ms after opening, with timers throttled or animation frames stopped, the page is fully visible and has no clip or transform. | test with `requestAnimationFrame` replaced by a no-op |
| R44 | Only `opacity`, `transform` and `clip-path` are animated. No layout read inside the loop. | no layout shift. The page is drawn in one task before anything of it moves: about 150 ms at 4x CPU slowdown in the longest section written so far, printed by T16; limits are those of R168 |
| R45 | **Slow load.** The scan plays while files load. At 400 ms without content: the frame, a skeleton of three lines and the text "Opening the book" (`role=status`). Focus goes to the reader's Terminal button until the `h1` exists, then moves to it only if the person has not moved focus. When the next view is slow while a page is open, that page stays and after 400 ms a small sign says "Opening the glossary" (or book), also through `#sr-live`. | `page.route` with a 3 s delay |
| R46 | **Failed load** at 8 s, or at once on a network error: "The book did not load. Check the connection." with Try again and Back to the terminal. Every file has its own 8 s, for `glossary <word>` too. The next try asks for `&r=<n>` as well, because a browser lets a second request for the same address wait for the first; `sw.js` leaves `r` out of the name it stores. A file that comes late is still used, also when it comes while the next try waits: the copy that arrives first opens the book. Offline and never opened: "Connect once to download this book. After that it works offline." The same texts, with "glossary", for `glossary <word>`, the glossary page and a word card, on screen and through `#sr-live`. | aborted route; each file hanging, then Try again and `book` again; a file that takes 10 s, with Try again at 8; offline context |
| R47 | **Warm-up:** pointer over or focus on a Book control starts the three downloads. Not on touch, and not with `navigator.connection.saveData`. | request seen on hover, none with saveData |

## 3. Layout

### 3.1 Frame

`#reader` is `position:fixed; inset:0; z-index:60` (modals 80 and the phone sheet 70 stay above). It holds `<header>`, `<nav aria-label="Contents">` and `<main>`. It is not a `role="dialog"`: people read here for minutes and need landmarks and headings; the inert shell gives the same containment. The reader makes inert every `body` child except itself, `.hud-modal`, `#sr-live`, `#update-banner` and scripts, and restores exactly what it changed.

| Width | Contents | Page | Extras | Movement |
|---|---|---|---|---|
| 375 (to 600) | button opens a drawer from the left, `min(340px, 88vw)` | one column, 18 px side margin; widgets 10 px | header has icon buttons of 44 px | bottom bar 52 px: Previous, Contents, Next |
| 768 (601-1000) | drawer | column 720, centred | text buttons | bottom bar |
| 1280 (1001-1599) | always there, 276 px | column 720, centred in the rest | none | links at the end of the page |
| 1920 (1600 up) | 300 px | column 720 | right side 300 px: "In this section" and "New words here" | links at the end |

| id | Requirement | Acceptance check |
|---|---|---|
| R50 | **Reading measure.** Prose at most 640 px wide, 66 to 75 characters a line at the default size; code, widgets and tables up to 720. | median characters per full line at 1280 and 1920 |
| R51 | **Type.** `h1` 34/1.18 (28 at 600 px and below), `h2` 22/1.3 (20), first paragraph 19/1.6 (18), body DM Sans 17/1.65, code DM Mono 15/1.6, small text 13 or more. Inputs 16 px on touch, so iOS does not zoom. No new font files. | computed styles |
| R52 | **Header**, 48 px: Terminal (back), book and section name, Bookmark, Glossary. Under it a 2 px line shows how far down this section the reader is. In the glossary the button reads "Back to page" and Bookmark is hidden. | names and states at each width |
| R53 | **Contents.** Six chapters as `<details>`, the current one open, each with a diamond in its tier colour and "3/10". Rows: mark, number, title, bookmark sign. Marks: hollow (new), tinted (read), filled (checkpoint done), and the same in hidden text (", read", ", finished"). A pencil marks a page with code of the learner (R190). The current row has `aria-current="page"`. Top line: "5 of 60 pages read". | marks and hidden text agree |
| R54 | A section counts as **read** when its last block has been on screen, or Next was pressed; **done** when every checkpoint question has been answered right, in any number of tries (E: `chapter_done`). A recap has no checkpoint and is done when read. | both, and `chapter_done` at the last one |
| R55 | **Bookmarks:** the header button toggles (`aria-pressed`); a "Bookmarks" group appears at the top of the contents when there is at least one; 50 at most, then "You have 50 bookmarks. Remove one first." | add, remove, reload; the 51st is refused with the line |
| R56 | **Place:** reopening goes to the last section at the last scroll position, kept as a share of its height. Following a link goes to the top. | within 40 px at the same width |
| R57 | **Previous and Next** name the section they open. The first page has no Previous. The last page has "Back to the terminal". | first, middle and last page |
| R58 | **Colour** comes from the present tokens only: Beginner uses `--h-blue`, which no tier uses (E47). One new token, `--h-control`, for the outline of controls, since `--h-border-strong` is under 3:1: `182 16% 42%` in ghost, `190 12% 45%` in paper. Panels keep `.hud-panel`, buttons `.hud-btn`, diamonds `.hud-diamond`. | section 9 contrast run |
| R59 | At 320 px, and at 200% text size, nothing scrolls sideways except code blocks inside their own box. The text of a button wraps. `print` hides the frame and shows the section. | `scrollWidth` equals the viewport |

## 4. Files and data the reader reads

`build.py` parses the markdown once and writes `books/book-cpp.json`; `--dump-book cpp` prints the same objects with source lines for the gates.

```json
{ "schema": 1, "track": "cpp", "title": "The C++ book", "final": true,
  "chapters": [ { "id": "beg", "title": "Absolute Beginner", "tier": "beginner", "sections": [
    { "id": "beg.variables", "title": "What a variable is", "min": 4, "concepts": ["variable"],
      "blocks": [ {"t":"html","h":"<p>...</p>"},
                  {"t":"code","id":"first-box","kind":"body","h":"<span ...>","out":"12"},
                  {"t":"w","kind":"scene","id":"two-boxes","d":{ }, "text":"..."},
                  {"t":"check","d":[ ]} ] } ] } ] }
```

| id | Requirement | Acceptance check |
|---|---|---|
| R60 | Section numbers are worked out from the order, never stored. Links and progress use ids. | renumbering keeps bookmarks |
| R61 | `min` is words / 180 plus 20 s per widget, rounded up. | the dump shows `min` for every section; a 430-word section with 4 widgets gives 4 |
| R62 | `h` is built only by `build.py`'s escaping renderer, as the cheatsheet is, and is the only thing given to `innerHTML`. Everything a learner types, and all engine output, goes through `textContent`. | typed `<img src=x onerror=...>` in each input shows as text; no CSP report |
| R63 | `schema` must equal the reader's own number. If not: "The book was updated. Reload the page to read it." with a Reload button. GitHub Pages ignores `?v=`, so an old tab can receive a new book. | fixture with `schema: 2` |
| R64 | Every widget carries `text`, a plain version made by the build: the code, the steps' captions, the options. It is what R79 shows. | build error if empty |
| R65 | Inline markup added to the present tag dialect: `[[id]]`, `[[id\|text]]` (glossary), `<<sec:track:id>>` and `<<sec:track:id\|text>>` (section), beside `<<qid:...>>`. `render_inline` raises on unknown tag shapes, so the two new ones need parser cases, `--selftest-tags` probes, and the same change in `stripTags` of `answer_leak.mjs`. Inside fences nothing is parsed. | selftest; a bad id fails the build |

## 5. Widgets

### 5.1 Common grammar

````
```widget <kind> id=<slug> [follows=<block id>] [uses=<item ids>]
key: value
key:
  indented lines, two spaces, taken literally
```
````

`kind` is `anatomy`, `scene`, `predict`, `spot` or `cell`. `checkpoint` is its own fence. A value is one line; code and lists are indented. No YAML: `build.py` has no parser for it, and this subset is about 60 lines.

| id | Lint (build error; the check is one broken fixture each) |
|---|---|
| R70 | unknown kind, unknown or repeated key, missing required key, tab characters, a line that is neither a key nor indented, a link inside a widget |
| R71 | `id` not `[a-z0-9-]{2,40}`, used twice in one section, or `check-1` and the like, which belong to the checkpoint |
| R72 | every kind has a `title:` or a default title: anatomy "Tap a piece to see what it does", scene (required), predict "What does this print?", spot "Find the mistake", cell "Your turn" |
| R73 | code line over 60 characters is an error (blocks, widget code, `given`, `start`, `key`; not `accept` and `reject`, which nobody reads), over 34 a notice that never fails the build (E85; 360 px shows 34 at 15 px without scrolling, in a widget, a report and a hint too, and at 16 px in the editor; a block of code or an output has room for one more, such as `from collections import defaultdict`). Tier and exam items are stricter: E 4.1 |
| R74 | text in a widget obeys the voice lints B10, B11 and B13; for `coach` and `wrong` replies B11 does not count, since the reader has typed the word they explain |

Common behaviour of all kinds:

| id | Rule | Acceptance check |
|---|---|---|
| R75 | Each widget is `<section aria-labelledby>` with an `h3`, all controls are real buttons, inputs or radios, and each works with Tab, Enter and Space, by tap, and by mouse. | keyboard-only and tap-only runs of every kind |
| R76 | Results go to a `role="status"` element in the widget, at most one message per action. Nothing is announced on load. | live-region log |
| R77 | Targets: 44 px high at 1000 px and below, 32 above, never under 24. | measured |
| R78 | Colour is never the only sign: right and wrong have words, changed parts have a word or a shape. | greyscale review, text check |
| R79 | **No-script-error fallback.** Each widget is built inside its own `try`. If its kind is unknown, its data is bad, or an event handler throws, it is replaced by its `text` and "This part could not start. Here is what it shows." The rest of the page works. | fixture with a throwing widget between two good ones |
| R80 | A widget keeps its state while its section is in memory (the last 5 sections); it does not survive a reload. The code in a cell does: 8.4. | choose, go to the next section, Back: the choice is still there; reload: it is gone. Not so the code in a cell |

### 5.2 `cell`: code you can change

Four forms. The build picks one from the keys and rejects mixtures.

| Form | Keys | Button | Used in |
|---|---|---|---|
| **task** | `task`, `key`; optional `accept` (many), `needs` (many), `free: names`, `reject: code => message part` (many), `coach: regex => text` (many), `miss: text`, `start`, `ctx`, `given`, `hint` (up to 3), `output`, `says` (line shown when right) | Check | C++, Rust, CUDA, HIP |
| **vary** | `code` with slots `{{name:int 0..999=12}}` (range, then the value shown first), `output` with `{{name}}` or one `+ - *` sum of slots | Show output | same tracks |
| **run** | `code`; optional `task`, `hint`, and `expect` with `key` (one program that prints it, for the gate only); with `key` also `accept` and `reject` (for the gate only), `coach: regex => text` and `miss: text` for a wrong try, `needs: text` with code below it that must be there (R175), and `syntax: regex => text` in a course (R81) | Run | Python, SQL, JavaScript |

| **step** | a `run` cell with `check` (2 to 6): also `task`, `key`, `ask`, `idea`, `see`, `example`; optional `expect`, `known`, `accept`, `reject`, `needs`. A step of a guided project; the whole grammar with an example is in [ENGINEERING.md](../data/ENGINEERING.md) 11 | Run | Python, SQL, JavaScript |

`given` is shown above the box as fixed code. `ctx` is passed to the engine only.

| id | Rule | Acceptance check |
|---|---|---|
| R81 | **task** asks `host.grade(track, code, item)`, which calls the track engine's `grade` on a throwaway question: `ctx` as given, `assertion.structure` = `key`, `assertion.structure_alts` = the `accept` lines, `assertion.required` = the `needs` lines, `assertion.free_names` = the names of `free` (a helper box in `key` or `accept` that may have any other name), every other assertion field empty. `needs: constexpr` is for a word that the engine takes as optional, but the task is about. So a spelling that is not listed is refused: `std::unique_ptr<Mixer> mixer = ...` passes against an `auto` key only because it is an `accept` line. Never `recordAttempt`. **Right** gives "Yes", `says`, and, if there is an `output`, "A real compiler prints:" and the text. **Wrong** gives "Not yet" and the first `coach` text whose regex matches the code as typed, else `miss`, else the engine's message. In the chapters `beg` and `intro`, `miss` and at least one `coach` are required, so the engine's message is never shown there (LD3); `reject` checks it in the gate only. A form the engine does not know gives "I can't tell. This page checks code by its shape, and I don't know this one." and never "wrong C++" (B48). | `key` and every `accept` pass, each `reject` fails with its part of the engine's message, in Node and in the page; a `beg` cell without `miss` fails the build; `trays = 6;` and `auto trays = 6;` in cell `make-trays` show no text with "structure" in it |
| R82 | **vary** cuts the learner's code into tokens with `CppEngine.lex` and compares it with the original, token by token; spaces and comments do not matter. Slot values in range: fill in `output`. Numbers other than the slots are compared as typed. Otherwise, in this order: a lexer error in words; a lexer error about a number such as `08` gets words of its own ("a number that starts with 0 has no 8 or 9. Leave out the 0."); one missing `;`: "C++ would stop here: a `;` is missing."; else "I can't show that one. This page has no C++ compiler. It knows what this program prints for any whole number from 0 to 999." Never an invented output: `0x` and `1''2` get the last answer; `12'` is a lexer error since chunk 11 ("a `'` has no partner."). The build refuses a `vary` cell for Rust (no lexer), and a slot inside a text, a comment, a name or a `#` line. | in range, both ends, out of range, renamed variable, missing `;`, malformed numbers |
| R83 | The book gate compiles and runs a `vary` cell at the lowest value of each slot, the one above it (so odd and even both occur), a middle one and the highest, and compares with `output`. Sums must stay in `int`. | B40-B48 plus this row |
| R84 | The first cell in the book says: "This page reads your code; it does not run it. Outputs were recorded from a real compiler." In CUDA and HIP it says that a real GPU compiler accepted the code, that no GPU ran it, and that an ordinary processor worked out what it prints. The header of each cell names the language. Below a block: "The compiler refuses it" (C++, CUDA, HIP), "It stops with an error" or, after an output, "Then it stops with an error". | text present in the first section that has a cell, `beg.printing` |
| R85 | **run** goes through one queue in the host, because `JsEngine` has a single cancel slot and Python's abort ends its worker. Calls: `PythonEngine.preview(code, null)`, `JsEngine.preview(code, {})` (null throws), `SqlEngine.preview(query, world)`, where `world` is the book's own tables (B81). Limits are the engines' own: Python 5 s, JavaScript 3 s, SQL 4 s. While running: the button reads Stop, `aria-busy`, after 1 s "Still running", or "Still waiting for the program before it." while another one runs. `expect` is compared with what was printed (ends of lines do not count; SQL rows joined with ` \| `): "Yes", or "Not yet", the `coach` or `miss` line of the cell, and "The task asks for:". A program that stops with an error gets its `coach` line too, below the message, and never the `miss`. If Python could not read the code, a course shows only a `syntax` line there, since a `coach` speaks of the task; the seven books have no such marks and show the `coach` that fits. Without a line of the author the page says: "Python cannot read line 3, so nothing ran. Look there first, then at the line above it.", or "SQL cannot read past that point. Look there first, then just in front of it." Rows count in any order when the key has no `ORDER BY`. What a program printed before an error stays above the message. Timeout: "It ran for 5 seconds without finishing. Is there a loop that never ends?", then the `coach` that fits the code (in a step the `known` for it in place of the question, R173), and in a cell with hints "The hint below your code may help." A Python program that ends itself with `exit()` or `sys.exit(0)` has run well; `sys.exit(3)` is an error. An engine that did not load is no mistake of the program: the page says only that. | endless loop in each language; two cells clicked fast run in order |
| R86 | Python is not loaded until asked: "Run (loads Python once, about 10 MB)". Progress text during the load, limit `PYODIDE_TIMEOUT_MS`. A failure offers Try again, for SQL too, and leaves the Python track free to load for itself. Once Python is there, all cells read "Run". Reading and all other widgets go on meanwhile. | no Pyodide request on opening a Python fixture |
| R87 | Output: at most 200 lines and 10,000 characters, then "and 340 more lines". Errors show the message first, then the detail in a `<details>`. SQL shows a real `<table>`, 50 rows and 10,000 characters at most; so does an `output` that is drawn with its head (R107). | a fixture that prints 10,000 lines ends with the count and stays under 100 ms to draw |
| R88 | Input is a plain `<textarea>` with a label, `spellcheck=false`, `autocapitalize=off`, `autocorrect=off`. Tab leaves it (no trap). Ctrl or Cmd+Enter does the main button. Curly quotes, long dashes and special spaces are straightened with a note, as E's folding rule does, but not inside a text of the program (also a JavaScript template or a Python text over several lines). Reset is off until something changed, and while a program runs. Ctrl+Z works after Reset, and so does "Bring back my earlier code" (R183). | keyboard run; phone run |
| R89 | Hints open one at a time under the box and are not recorded. | three hints, each opened by one press; `ghost.learn.v1` unchanged |
| R171 | **step** judges what the program gave, never how it is written. Each check has a name and one of `row` (a line that must be there), `rows` (how many lines) and, behind a `run`, `gives` (all of its lines). `run` is code behind the learner's program, in a run of its own. With `expect` a last check compares everything, once the others pass. The report names the step, counts the checks and says "Passed.", "Failed." or "Not checked yet." for each; a failed one shows "Expected:" and "Your code gave:". A program that stops or never ends: "no check could run". **Lines too many:** if the output has every line of `expect` in its order and at most as many lines more, the page needs no word of the author. The first failed check that looks at the output, often the last one, shows them below "There is a line too many:" and asks: "Did you print it to look at something? Then take that print out." (in SQL: a row, a SELECT). It says so only if no `known` fits. A `run` that stops with an error, or that had no turn, never passes its check. | another right program passes, also one that ends in an open comment or with `exit()`; a wrong table fails at its check; an error behind a `run` is shown as what the code gave, and `rows: 1` does not count it; one print, two, a line twice; near misses that get no word: another order, a line too few, a wrong line beside it, more lines than were asked for |
| R172 | A project is the steps of one chapter, 5 to 8 of them. Each says which one it is: "Step 2 of 7". | two steps are a notice, and red in a `final` book |
| R173 | A `known` names the likely cause of a mistake by the lines that its output `shows` and `lacks`, or by the message of an error. A program without an end counts as the message `no end after 5 s`, so `shows: no end*` answers it, in a step and in a check whose `run` has no end. It never fits the right answer. An output that nobody described gets "This page does not know this mistake, so it names no cause." and still shows both sides. | each `known` is recognised from the program in its `from`; each `reject` gets no cause |
| R175 | `needs` refuses an answer that gives the right output without the work, such as rows typed by hand. The code below the key must stand in the answer in one stretch; layout, comments, quote marks, a missing last semicolon and the letter case of SQL do not count. Then: "Not yet", the reply of the author and the output, without "The task asks for:". In a step it is a last check of its own. How to write one: [ENGINEERING.md](../data/ENGINEERING.md) 3.2. | `key` and every `accept` have the code; each `needs` has a `reject` with the right output that gets its reply; the same answer in another layout and letter case passes |
| R178 | **To take along.** A fence ` ```text copy ` is a text to be copied, such as the coach file of a project: the button "Copy this text" stands above it. What a `run` cell gave has "Copy the output" beside it: all of it, also what the page cuts, rows with their names and ` \| ` between the values. Copied is the plain text, nothing of the page. The button says "Copied", aloud too, and keeps the focus; if the browser refuses, it says to mark the text by hand. | part `T23`: pasted again, with and without the clipboard of the page; a browser that refuses; without `book-work.js` |
| R174 | After a failed run one button opens the hints of the failed check that has a cause, or else of the first that failed, in this order: a question, the idea with a link to its section, a similar example, the answer of the step. Nothing opens by itself. They stay open while they are about the same check; Reset closes them. | the answer is not on the page before the fourth press; by keyboard the focus stays on the button; each hint is announced once, code is not |

**Touch:** buttons under the box, so the phone keyboard does not cover them. **Screen reader:** box named by title and task; the result is read once. **Reduced motion:** nothing moves in any case.

### 5.3 `anatomy`: tap a piece

```
code: int loaves = 12;
piece: int | the type | Says what kind of value fits in the box.
```

`piece: text | name | meaning`, 2 to 12 pieces. `code` may have several lines. Text that contains `|` writes it as `\|`. For the gate only (B53), and not shown: `uses=` on the fence and `given:` put code in front of it, and `because: fragment` marks code that cannot compile on its own.

| id | Rule | Acceptance check |
|---|---|---|
| R90 | Pieces must appear in `code` in order; whatever lies between them may only be spaces and line breaks, else the build stops and prints the rest. A piece may hold several tokens. An optional 4th field is a glossary id. | a missing `;` piece fails the build |
| R91 | Shown as one row of buttons in code order, wrapping, in `role="toolbar"`: one Tab stop; Left, Right, Home and End move; focus alone changes nothing; Enter, Space or tap selects (`aria-pressed`). Below: "`int` The type. Says what..." in the status element, whose height is reserved so the page does not jump. Before the first choice: "Five pieces. Start with the first one." | arrow keys; no layout shift on select |
| R92 | Screen reader names: "int, the type, 1 of 5". Symbols get words: `;` "semicolon", `<<` "two less-than signs". A name that only repeats those words is left out: "semicolon, 5 of 5". | name list |
| R93 | Several lines keep their line breaks and indentation. Selected piece: amber edge and tint; pieces already seen get a small dot. Full motion: 120 ms colour change only. | two-line fixture keeps its breaks; computed transition is colour only |

### 5.4 `predict` and `spot`

```
prompt: What does the second line print?          prompt: Which line has the mistake?
code:                                             code:
  int loaves = 12;                                  int jam = 4
  std::cout << "loaves";                            int tea = 2;
option: 12                                        answer: 1
  why: That is what the box holds.                why: The ; at the end is missing.
option: loaves (x)                                why 2: This line is fine.
  why: Yes. Quotes mean "these exact letters".    fixed: int jam = 4;
```

`predict` has 2-5 `option`s with exactly one `(x)`, or `answer:` with optional `accept:` for a typed answer, and `also: other words => reply` for an answer that is right in other words. `spot` is always by line. `because:` is B47's field.

| id | Rule | Acceptance check |
|---|---|---|
| R95 | The build turns both into GuidedEngine items (E 4.1: `predict`, `spot_mistake`) and `book-reader.js` calls `GuidedEngine.grade(item, input, ctx)` through the host. One set of rules for the tier and the book. One reply is the book's own: a typed answer that is right but for its spaces, and that no `wrong:` line foresaw, gets "Nearly: check the spaces." Another is `also`: such an answer counts as right, whatever its spaces and letter case, under "Yes" and with its reply before the `why`. GuidedEngine wants one `why` per line in `whys`; lines without `why N:` get "That line is fine. Look at another one." | same verdicts in `guided_qa` and in the page |
| R96 | Unscored. Under the options: Check (off until something is chosen) and "I'm not sure, show me". After an answer: the chosen and the right option are marked in words ("Your guess", "It prints this"), the reason follows, and Try again appears. A guess is never called wrong; the text says what it prints, or which line it is (so GuidedEngine's "Look at another one." and "Not yet. Follow the lines..." are not shown here). The right option of a `predict` is the exact output (B46) and is shown as code, also `5 5`; it is words only if it speaks of an error or begins with "Nothing". `option: hat ⏎ coat` stands for two lines: the page shows two, and the gate compares line by line. | words present without colour |
| R97 | Options are native radios in a `<fieldset>`; `spot` lines are radios whose label is the code line with its number. Arrow keys come free. Order is as written; no shuffle in the book. | roles read from the accessibility tree; arrow keys change the choice |
| R98 | "Show me" gives the answer and reason with no mark against the reader. | nothing stored |

### 5.5 `scene`: diagrams that move

One player for every diagram, and one rule from BOOK-CPP.md: **each step lists the whole picture.** The renderer compares it with the step before by name, and moves only what differs. Any step can be drawn alone.

```
title: One key, one cupboard
step: make_unique builds an OvenTimer on the heap. timer points at it and owns it.
  stack timer -> A new
  heap A OvenTimer minutes=25 new
```

| Part | Picture | Main use |
|---|---|---|
| `box <name> <type> <value>` | labelled box; value `?` means unknown | **box variables** |
| `label <name> -> <box, or row[i]>` | tag on an existing box | references, iterators |
| `row <name> <cell> ...` | boxes in a row with positions 0, 1, 2; `_` is an empty place. One value under a name of several words (`row "a number" 12`) is no list: it shows no 0 | vectors, strings, lanes |
| `object <name> <type> <field=value> ...` | box with fields | structs, `this` |
| `stack <name> <value>` or `stack <name> -> <id>` | left column "stack" | **memory and pointers** |
| `heap <id> <type> <field=value> ...` | right column "heap"; arrows from `->`; `-> null` ends in a bar; an arrow to a `gone` part is dashed and says "nothing there" | same |
| `frame <function> <name=value> ...` | trays, last one on top | **call stack** |
| `lane <name> <text>` | one row per thread | threads, waiting |
| `grid <name> <rows>x<cols> [at=r,c] [on=list] [seen=list] [groups=n] [as=word]` | numbered cells; `on` and `seen` are lists like `0,2,4-7`, `at` is a row and a column; `groups=4 as=warp` (CUDA) or `as=wavefront` (HIP) puts frames round them | tables, cache; **GPU thread grid** |
| `meter <name> <used>/<total>` | bar with both numbers | size and capacity, owners, bytes |
| `expr <text with {part}>` | one line of code, the part in braces lit | sums, conditions |
| `fork <question> yes`, `no` or `open` | two roads, one lit | `if` |
| `tile <name> [text]` | plain labelled piece | compiler, candidates |
| `screen <text>` | the line the program printed last | output |
| `table <name>` with rows, and `where <column> <op> <value>` | rows that fail the test fade and leave | **SQL filter** |

Marks, one or two at the end of a part: `new`, `read`, `write`, `gone`, `wait`, `moved` (the value went to another owner; the box stays and may not be used). On a cell: `4!read`. Text with spaces goes in double quotes.

These parts cover all 51 scenes planned in BOOK-CPP.md section 3:

| Parts | Scenes |
|---|---|
| `tile` | from-code-to-screen, sharing, stamp, early, cut, line-up, lanes |
| `box`, `label` | two-boxes, shapes, replace, narrow, two-labels, loop-trace |
| `expr`, `fork` | reduce, fork, truth, fork-value, fold-index, chain |
| `row` | row, grow, letters, walk, fold, arrow, walk-pointer, pairs, fit, regrow, zip, planes, window |
| `object`, `frame` | call, stack-of-calls, box-of-boxes, who-is-asking, build, scope, unwind, self |
| `stack`, `heap` | leak, one-key, carry, count |
| `lane`, `grid`, `meter` | lost-update, locked, unroll, shelf-marks, lines, ruler, room |

| id | Rule | Acceptance check |
|---|---|---|
| R100 | 2 to 8 steps; at most 8 parts a step (a `grid` counts as one, 64 cells at most; a `row` 12). Each caption is at most 30 words. Unknown part, mark, target or a name used twice in one step fails the build, and so does an `at`, `on` or `seen` outside its `grid` (rows and columns count from 0) or a `meter` that is more than full, a second `screen` or `expr` in one step, or a brace of the code itself in `expr` that does not stand between spaces, or a list behind `=` (`= {4, 7}`: the page would light it and drop the braces). A part marked `gone` stands in the step before under the same name, and the last cell of a `row` is no bare mark word (`_ _ new` is three cells; write `_!new`). | lints with one bad fixture each |
| R101 | Player: Back, Next, Play or Pause, and "Step 2 of 4". Next is off at the last step. Left and Right work while focus is in the player. Play advances every 1.8 s, only after a press, and stops at the end, on Pause, on any other control, when the widget leaves the screen, and when the tab is hidden. | no motion without a press |
| R102 | The caption is the `role="status"`. The stage is `role="img"`; its name is a sentence built from the parts: "loaves, int, holds 12. rolls, int, holds 30, new." During Play each caption is announced once. | names for one scene of each part kind |
| R103 | Full motion: a part moves or changes in 240 ms, new parts fade in, `gone` parts fade out and stay out of sight until they are removed, cells of a grid, roads and lit code that change light up where they are, arrows draw with `GhostMotion.draw`; at most 400 ms a step. Next during a move snaps to its end. Reduced: 120 ms fade, no travel, Play becomes a plain slide change. Off: jump. | part positions at 0, 120 and 400 ms at each motion level; Next pressed at 100 ms |
| R104 | HTML and inline SVG, no canvas, so text stays text and follows the theme. On a phone `stack` and `heap` go one above the other; a `row` or `grid` wider than the box scrolls inside it, and the marked cell is scrolled into view. A cell is at least 53 px wide, which holds a label of three letters, and each place is as wide as its longest value in any step, so a row keeps its shape from step to step. On a phone a row of 6 to 8 cells has cells of at least 34 px, so eight lanes fit; use values of two digits and the marks `new` and `read` there. | 375 px, widest scene |
| R105 | With `follows=<block>`, the code is shown beside or above the stage and `line: 2` in a step lights line 2. The gate checks the last step (B49). | line 2 is lit at step 2; no `follows` target fails the build |
| R106 | `table <name> <columns>` (SQL only; in a course a scene that follows no block says `lang: sql`) has its rows below it, indented once more: values, then maybe one mark; `"two words"` in quotes; at most 6 columns and 10 rows. `table <name>` alone repeats the rows of the step before. `where <column> <op> <value>` below it marks the rows that fail, and gives the step one live control under the picture: a number box, or a list for texts. It refilters at once, announces "3 of 8 rows stay", and is back at the written value when the step is shown again. The gate compares the rows of a site table with the seeded database, and `result` in the last step with the output of the block it follows. In a `grid` with `groups`, `ids=local` starts the numbers again in each group, as `threadIdx.x` does in each block. | SQL, CUDA and HIP fixtures (T20) |
| R107 | v5.0.0 ships every part. An `output` in SQL whose second line is a ruler (`---+---`) is drawn as a real table with its row count. | one drawn fixture per part (T9, T20) |

### 5.6 `checkpoint`: end of a section

`choose:`, `predict:`, `fill:` and `spot:` start a question; 2 or 3 per checkpoint.

```
choose: In `int eggs = 24;`, which piece is the label on the box?
  ( ) int | That is the type.
  (x) eggs | Yes. The name is the label.
fill: Fill the gap so the box named buns holds 8.
  code:
    int [[1]] = 8;
  blank: buns | the name
  wrong: Buns => Capital letters matter in C++.
  why: The name goes between the type and the =.
```

| id | Rule | Acceptance check |
|---|---|---|
| R110 | Built to GuidedEngine items (`choose`, `predict`, `fill_gap`, `spot_mistake`), graded as in R95. Extra answers: more `blank:` texts split by ` or `. `wrong 2:` and `miss 2:` belong to the second blank, which must be there; each blank has at most one `miss`. `given:` is allowed, as in a cell. | the BOOK-CPP.md samples and the `fill` above build and grade their own answers right |
| R111 | Always last in the section; each question has its own Check and result. Wrong: the reason for that choice and another try; it never gives the answer unasked. After two tries: "Show me"; a key held down is one try. A shown question can be tried again and then counts. | after a wrong answer the page text does not contain the right one marked as such; Show me appears after the second |
| R112 | When all are right: "Section done." the contents mark fills, `chapter_done` and `bookworm` are checked, and focus stays where it is. No stamp, no sound, no score. | one live message, including any achievement |

### 5.7 Glossary cards

| id | Rule | Acceptance check |
|---|---|---|
| R115 | A term is `<a role="button" href="#glossary/cpp/variable" aria-expanded>` with a dotted underline. Not a `<button>`: a button is an inline block, and in the mock it pushed the full stop to the next line. Enter and Space both work. | a term followed by `.` never breaks before the dot |
| R116 | Opens on hover after 250 ms (mouse only), and on click, tap, Enter or Space. Keyboard focus alone does not open it, so tabbing through a page stays quiet. | timers at 200 and 300 ms; Tab over ten terms opens none |
| R117 | Contents: term, meaning, example, "Open in the glossary", "Taught in 1.4" (not in its own section). | fields present; "Taught in" missing in the home section |
| R118 | WCAG 1.4.13: Esc closes it without closing the book; the pointer can move into it (200 ms grace); it stays until dismissed. Beside the word on wide screens, flipped to stay on screen; docked above the bottom bar at 600 px and below, with a Close button. It never covers its own word: the page scrolls the word to the top if it must. A hover never replaces a card that was opened by click or key. One card at a time: a word inside a card opens its own card in the place of the first. Not modal: the card follows the term in Tab order, and closes when the focus leaves it, unless the pointer is on it. | Esc once closes the card only; pointer moves in; card inside the window at 375, 768, 1280 |
| R119 | Opening reads term and meaning once through `#sr-live`, and a click that keeps a hover card reads nothing again; `aria-describedby` is not used, since it would read the text twice. | one message per opening |
| R120 | The first time a term is opened it goes to `ghost.gloss.v1` (`lexicon`). Hover counts only after 1 s open. | key holds the id once after two openings; a 500 ms hover adds nothing |

### 5.8 Files and saved answers of a course

Only the book of a course has files (`src/content/books/<course>/files/`), and only it knows the fence `file`. A file is `name.csv`, or `name.txt` or `name.html` for a text and a page, which are shown as text and never opened as a page; the second and the third form below and a `-- load` line in `world.sql` take a `.csv` only. The fence is empty: the build fills it, so what a reader sees cannot differ from what a cell opens. It has three forms.

**The lines of a file**, as code: ` ```file name=till.csv rows=1-6 marks `. See [ENGINEERING.md](../data/ENGINEERING.md) 4.4.

**Records of a file**, as text that wraps, for an answer that is longer than a line of code:

````
```file name=answers.csv ids=Q08,Q11 version=1,3 fields=question,answer with=cases.csv
```
````

| Key | Meaning |
|---|---|
| `ids` | the records with these values in the column `id`, in this order |
| `version` | these versions of each id, one behind the other. It counts for each of the two files that has a column of that name, and one must have it. Needed as soon as an id has more than one record |
| `fields` | what is shown, in this order |
| `with` | a second file with one record for each id, or for each id and version. A field that the first file has not got comes from there. What comes from a file without versions is shown once for each id |

**One field of a whole file**, as a numbered list: ` ```file name=sheet.csv list=fact `. The numbers are those of the column `no`.

| id | Rule | Acceptance check |
|---|---|---|
| R176 | Each field is a paragraph of its own, with its name in small type in front: `Q08, version 1, answer: We open at 10.00.` An empty field says `(empty)`. No code in the reader: the block is `html`, and every text of a file goes through the build's escaping. Its words count for the section (B2, B3); the voice lints leave it alone, for these are not our words. The leak test reads each value. The version in front is the one that stands in the record itself, also when nobody asked for one. Errors: an id, a version or a field that is not there; two records for one id; two files whose records are of different versions; a field of `fields` that both files have, so that nobody has to guess which one is shown; a second file that gives nothing; a value twice in a key; more than five records of the first file; a double space, a tab or a line end in a value, which a paragraph would not show; `rows` or `marks` beside these keys. The files have commas between the fields. | one broken copy for each in `tests/book_guards.py`; the part `COURSE` of `tests/reader.mjs` at 375 and 1280 px, without a sideways scroll bar |
| R177 | `list=` shows each record of the file, as `<ol>`; its words count for the section, the leak test reads them, and all text is escaped. Errors: a field that is not there; a file whose column `no` does not count 1, 2, 3 to its end; an empty value, or one with a space that a list would not show; any other key beside `name` and `list`. | broken copies in `tests/book_guards.py` |

## 6. Glossary page

| id | Rule | Acceptance check |
|---|---|---|
| R125 | Source: the part files in `src/content/glossary/<track>/` (E section 4). Entries start with `id:` at column 0, then the fields of BOOK-CPP.md section 6 in the same `key: value` grammar as widgets. For the other six tracks `section` holds a BEG id (`sql_beg_02`, E87), and "Taught in" names that item and runs `start sql beginner 2`. Output `books/glossary-<track>.json`: `{schema, track, entries}`, an entry `{id, term, also, keys, section, def, h, example, x, see, q}`: `def` and `example` are plain, `h` and `x` the same as HTML, `keys` the concepts folded into the entry (they lead to it as aliases do), `q` the core questions that need the word. | duplicate alias, unknown `see` or `section` fails the build |
| R126 | Search box on top, labelled "Find a word". Matches term, id, aliases and `keys` after dropping case, spaces, `-`, `_` and a leading `std::`, and the meaning as words. Order: exact, starts with, contains, meaning. Count below: "12 of 161 words". None: "No word like that yet. Try a shorter part of it." with a Clear button. | `unique_ptr`, `std::unique_ptr`, `uniqueptr` find one entry |
| R127 | Above 1000 px: list left (grouped by letter, symbols first), entry right. At 1000 and below: list, then the entry with "All words". Down from the search box goes to the first result; the list has one Tab stop; Enter opens. | keyboard run at 1280, tap run at 375 |
| R128 | Entry: `h1` term, meaning, example with colours, "Also called", "Taught in" (section link with number), "Used in" (questions, at most 8, then "and 5 more"; locked ones as text), "See also". | an entry with 13 questions shows 8 and "and 5 more"; a locked question is not a link |
| R129 | **Links both ways:** card to entry, entry to section, section aside to entries; a section opened from an entry scrolls to the first use of the term and marks it for 2 s. Back returns to the entry with the search text kept, and to a section with the focus on the word or link that was used; "Back to page" puts it on that or on the first control in sight. | round trip |
| R130 | A track selector on top lists the seven tracks, then the open courses, and remembers the last. | change to SQL, close, `glossary`: SQL |

## 7. Accessibility, WCAG 2.2 AA

| id | Criterion | What we do and how we check |
|---|---|---|
| R140 | 1.3.1, 2.4.6 | one `h1`, then `h2`, widgets `h3`; landmarks header, nav, main. Outline test per page |
| R141 | 1.4.3, 1.4.11 | text 4.5:1, control outlines, focus rings and diagram lines 3:1, both themes. Script over every text node and control, no exceptions list |
| R142 | 1.4.4, 1.4.10, 1.4.12 | 200% text, 320 px, and the text-spacing test lose nothing |
| R143 | 1.4.13 | R118 |
| R144 | 2.1.1, 2.1.2, 2.1.4 | everything by keyboard, no trap (R88), no single-letter shortcuts |
| R145 | 2.2.2, 2.3.3 | motion only on request, pausable; three levels |
| R146 | 2.4.3, 2.4.7, 2.4.11 | focus order is reading order; 2 px amber ring; the header and bottom bar never cover focus (`scroll-padding: 64px 0 72px`) |
| R147 | 2.5.7, 2.5.8 | no dragging; targets R77 |
| R148 | 3.2.1, 3.2.2 | focus or choosing never moves you elsewhere |
| R149 | 4.1.3 | statuses through `role="status"` or `#sr-live`, once |
| R150 | Screen reader pass | NVDA with Firefox and VoiceOver on iOS, chapter 1 section 1.4 and one glossary round trip, by a person at Checkpoint C. Automated checks cannot replace it |
| R151 | 3.1.1 | code blocks have `translate="no"` |

## 8. Boundaries, files and budgets

### 8.1 Is a separate `book-reader.js` allowed? Yes

Tried in Chromium on the built page of `d6ea028`, served locally:

| Question | Result |
|---|---|
| `<script src="book-reader.js?v=...">` added at run time | loads and runs under `script-src 'self'`; `content-bundle.js` already does the same |
| inline script or `onclick` in inserted HTML | blocked, as wanted |
| `fetch('books/book-cpp.json')`, stylesheet link from the same origin | allowed |
| `sw.js` unchanged | stored the file on first use and served it offline |
| `sw.js` `versionedKey` | matches by **last path segment only**. So names must be unique: `book-cpp.json` and `glossary-cpp.json`, never `cpp.json` twice |

Why separate: the inline script is parsed on every visit (1.74 MB page today), and most visits never open a book.

| id | File | Where |
|---|---|---|
| R160 | host part, between `READER_BEGIN` and `READER_END` | inline; region R |
| R161 | `book-reader.js` | repository root, written by `build.py` from `src/book-reader.js`, without the lines that hold only a comment |
| R162 | `book-reader.css` | root |
| R163 | `books/book-cpp.json` | built |
| R164 | `books/glossary-<track>.json` | built, seven files, and one for each course (`glossary-data.json`, `glossary-evals.json`, `glossary-rag.json`) |
| R169 | `book-work.js` | root, written by hand: the learner's own code and its file (8.4). Loaded with R161 |

- **R165.** Hashes, caching and size budgets of these files are E81, E82 and E83. The question index of E84 is in `beginner-bundle.js`. *Check:* first load requests none of R161-R164 and R169; the second offline visit opens the book, also after a release (E82).
- **R166.** One contract between host and reader. `book-reader.js` sets `window.GhostReader = { api: 1, schema: 1, open, close, isOpen, find }` and receives `host` (`open(el, host, view, {data, back, after})`; a view is `{k: 'book' or 'glossary', t, id, d}`, and maybe `last` (back to where reading stopped), `no` (a section number that is not there) and `term` (the word that a glossary entry led here with); `data` is the parsed JSON of the view, `back` says that the browser went back, and `after` is the ms since the layer appeared, -1 when it was open already; `find(glossary, word)` serves `glossary <term>`); it touches no other global of the app. The host checks `api` before the first `open`. If it is not the number the page knows, because an old tab got a newer file, the reader is not opened and the message of R63 is shown with its Reload button. *Check:* a fixture reader with `api: 2`: the message, no error, the question unchanged.

| `host.` | Does |
|---|---|
| `grade(track, code, item)`, `guided(item, input, ctx)` | the engines' verdicts, no records |
| `run(track, code, on, world)`, `abort()`, `ready(track)` | the queue of R85: `on` hears `load` and `run`, and calls the program off with `false`; closing the book ends what runs; is the engine there already (R86) |
| `go(view)` | opens another view through the history (R32) |
| `data(kind, track)`, `glossaries`, `section(track, id)` | the JSON of a book or glossary, once; the tracks that have a glossary; `{no, title}` from the index of E84 |
| `looked(track, id)` | a word was looked up (R120) |
| `gotoFromBook(qid, sure)`, `questionState(qid)` | R24; the second returns `{state, why, t, q}` with `next`, `open`, `done` or `locked`. The first returns the state, or `ask` when typed text would be cleared and `sure` is not set |
| `store.read(key)`, `store.update(key, fn)` | `PromoStore`, the three keys of `BOOK_KEYS` only, validated |
| `work` | what `book-work.js` offers: `cell`, `panel`, `pages`, `know`, `sync`, `flush`, and `unsaved`: how many cells have code that lasts for this visit only (8.4). A page of an older release that is still open has none, nor has a page whose file did not load: then a cell works, keeps nothing, and says so. Offline right after a release the reader of the release before may answer; if that is one from before 2026-12-29, it keeps nothing and says nothing, as it always did. The next load online brings the new one (E82) |
| `announce(text)`, `award()` | `#sr-live`; `Achievements` for what the records now prove, returned as text |
| `label(track)`, `recordOf(track)` | the name of a book or language (`C++`, `Data`); the key of its record. A page of an older release that is still open has no `label`: then the reader shows the id |
| `motion` | `GhostMotion` |
| `lex(track, code)` | tokens for R82 |
| `onClose(reason)` | focus and history end here |

- **Before a book is out.** `BOOKS_ON` in the template lists the tracks and the courses whose book is written and `final`; `build.py` fills it. While it is empty the host part adds no command, help line, Tab word, palette row, button, card line, address or listener, and loads nothing. *Check:* the part `SHIPPED` of `tests/reader.mjs`, which takes the page as built, once with an empty list and once with the books that are open.
- **R167. Out of grading.** The reader cannot reach `recordAttempt`, `GameState`, `LearnLog`, `Stats` or `PromoLog`: they are not on `host`. Every host call from the reader is inside `try`; a reader error closes the reader, restores the shell and prints "The book closed because of a problem. Your question is as you left it." *Check:* a fixture reader that throws in `open`, in a click, on a link (it opens nothing again) and in `close`; then an answer is graded as usual.
- **R168. Speed**, on a mid-range phone (Playwright, 4x CPU, 4G): warm open to readable text 700 ms, cold 2.5 s, section change 100 ms, interaction 100 ms, JSON parse 50 ms. One section is in the DOM at a time. `index.html` parse time grows by no more than 2%.

### 8.2 Storage

Keys and caps are E's (section 8.1 there): `ghost.book.v1` 65,536 characters, cleared by reset, kept on import. Fields:

```json
{ "v": 1, "last": "cpp", "b": { "cpp": { "s": "beg.variables", "y": 0.42, "r": ["beg.program"], "c": ["beg.program"], "m": ["beg.changing"] } } }
```

`s` last section, `y` place 0 to 1, `r` read, `c` checkpoints done, `m` bookmarks.

- **R170.** Read, check, write in one step. `r` and `c` are unions, so two tabs do not undo each other; `m` is last writer wins. Unknown ids are kept but not shown, so a removed section does no harm; only a full list gives them up. `y` is saved 500 ms after scrolling stops and on close, unless another tab has cleared the record. *Check:* corrupt JSON, wrong `v`, 70,000 characters, storage that throws: the book opens as new and still works.

### 8.3 A course

A course is a book that belongs to no track (`COURSES` in `build.py` and in the template). Today there are three, `data`, `evals` and `rag`. Reader, history, widgets and rules are those of this file. The differences:

- **Ways in:** the list of the courses on the first screen (from `COURSES`: a link and one line for each), the greeting, `book data`, `book data 2.3`, `glossary data <word>`, one row in the palette and one in `help`, and the address `#book/data/...`, and the same with `evals` and `rag`. The BOOK button, the line on the card and `book` alone stay with the tracks. It is always open, `start data` is refused.
- **Two languages:** each block, widget and question names its own (docs/data/ENGINEERING.md 3.2), and the tag of a cell shows it.
- **The world of a cell:** the course's tables for SQL, its files for Python, laid out anew before each run (4 there).
- **Steps:** a cell with named checks, known mistakes and hints that open one at a time (R171-R175, 11 there).
- **Record:** `ghost.course.v1`, with the fields of 8.2. `last` in `ghost.book.v1` stays the last of the seven books. The badges First page, Chapter done and Bookworm count the course as a book.

*Check:* the parts `COURSE`, `PROJECT` and `SHIPPED` of `tests/reader.mjs`.

### 8.4 The learner's own code

What a learner types into a cell of any book is kept in this browser. `book-work.js` holds all of it: the record, the line below a cell, and the panel "Keep a copy of your work". The reader only says when something was typed, reset or passed.

```json
{ "v": 1, "b": { "data": { "may.load/may-open": { "c": "import csv ...", "u": [{ "t": 1767355100000, "c": "..." }], "p": { "t": 1767355200000, "l": 1767441600000, "c": "import csv ...", "o": "desk_may.csv True 6" }, "t": 1767441600000 } } }, "s": [["pk3x9qa", 12]] }
```

The key is `ghost.work.v1`; an entry is `section/cell`. `c` is the code in the cell and is absent while that is the start code. `u` is the list of code that something took out of the cell, the latest first, each with its time. `p` is a passed step: `t` first, `l` last, `c` and `o` the code that passed last and its output, from which a portfolio page can be made. The outer `t` is the time of the last change. `s` names the pages that stored last, eight at most: a random name that a page gives itself when it opens, and the number of its last save (R186). It says nothing about the learner, and is in no file.

| id | Rule | Acceptance check (parts `WORK`, `WORK2`) |
|---|---|---|
| R180 | **Kept.** Saved at most 500 ms after a key, and at once when the page is hidden or left and when the book closes. The cell says "This is your code. It is kept in this browser only. A private window forgets it when you close it.", also to a screen reader, as the description of the box. An untouched cell stores nothing, and a cell that has its start code again has no entry any more (a record without entries stays, for its `s`; `reset` does not call that code). **Not covered:** a crash of the browser in the last seconds. Firefox writes to the disk later than the page is told: a killed Firefox had lost code typed 1.5 s before, once also 4 s before, and kept code typed 8 s before; Edge kept it after 1.5 s. The page cannot hurry that. | reload right after the last key; Esc; another page; a hidden page |
| R181 | **A later release.** The code stays theirs when the start code changes: only `c` is stored, never "the start code of then". A cell or a section that is gone keeps its entry, and the file has it. | a book with another start code; a book without the cell |
| R182 | **A passed step** (all checks of R171) is recorded with its first date. If it passes again, the later code and output replace the earlier, and the first date stays: a portfolio wants the best version. The cell says "You passed this step on 2 January 2026." When the box has other code, the code that passed stands in the list "Earlier code" (R183). | twice, with a changed first date; changed after it passed, and brought back |
| R183 | **Reset** puts the code in front of the list `u`, and "Bring back my earlier code" brings the first of the list back, also after a reload. What is in the box then goes into the list. **Nothing falls out of the list:** a reset, a file, another tab and a way back only add to it, and a text stands in it once. With more than one, or when a step passed with other code, "Earlier code (3)" opens the list: the time, the text and "Bring this back" for each, 20 of them at most, then a word on where the rest is. "Delete these 3 for good" asks to be pressed twice; that is the only way out, and only what the list showed goes, not what another tab has just added. | Reset, one key, Reset; 26 of them; keyboard, reload, typed in between; delete |
| R184 | **The file.** The panel stands on the contents page of each book and at the end of each page with a step. "Download my work" makes a JSON file in the page, without a network: code line by line, earlier code, passed steps, place, pages read, checkpoints, bookmarks, for this book. It is indented and names pages and cells, so a person can read it. Its name and its times are those of this computer, with the distance from UTC, so they agree with the page. Code that is too long to keep (R187) is not in it: the file names the cell, and the page says so. | offline; the content of the file; an evening in Chicago |
| R185 | **Loading.** Checked before anything is stored: at most 12 MB; the mark `ghost-work`, whose number is the version; the book; each entry by shape and length. A file of a later release, of another book or of another kind is refused with the reason. A single bad entry is left out and counted. The time grows with the length of the file, also when it names one cell very often: nearly 12 MB take about two seconds. What is not here is added, earlier code, too. Where the code here and in the file differ, **in the box (also when it is too long to keep) or in a passed step**, the page lists the places with both dates, both texts and what a step gave; the later one is chosen at first, and nothing changes before "Load with these choices". It lists 100 places at most (no book has as many cells with work); for the others the code that is here stays, and it says so. The code that is not chosen goes into `u`, whichever side it came from, and the page says so. So "There is nothing in this file that is not here already" is true when it is said. Pages, checkpoints and bookmarks are united; the place of the file counts when there is none here, or else the page names it. All or nothing: a file without room changes nothing. | every kind of bad file; both choices, for the box and for a step; Cancel; the same file twice; the place arrives |
| R186 | **Two tabs.** A cell takes what another tab wrote. If both typed at once, the later save stays in the cell and the other goes into `u`. A browser may let a tab save on top of a record that is a moment old (Firefox does). So each page numbers its saves and writes its last number into the record (`s`), and it remembers for 5 s what it stored and what stood there before. **A record that has the last number of this page was changed by somebody who knew that save: it stands, whatever it says.** So a Reset in the other tab is never undone. In a record without that number the save is missing. The page puts it in again: into the box if the other tab left the box alone, also when "it" was taking code out; else the box stays as the other tab left it and the code goes into `u`. **That ends by itself:** a repair is no new save and gets no new number, there are three at most for one save, 300 ms apart, and none later than 5 s after the save. Both tabs show what is stored. **No clock is asked**, for somebody may set it back. If there is no record at all, everything was deleted on purpose (`yes all`), and nothing is put back. Two things are not covered, both only within the same few milliseconds: code that is deleted for good while the other tab saves can stay as earlier code, and a tab that saves at the very moment of `yes all` in another one can store its record again. Code that one tab could not store is put together with what the other stored in the same way. | typing, the start code by hand, Reset, bring back, delete, pass, a file and `yes all`, each against each, at the same moment, side by side, one after the other and with a record of before: the writes end, both tabs agree, nothing is lost; a stale record; a tab that missed the `storage` event; the clock an hour back; 60 passed steps in each tab at once; one tab without room |
| R187 | **Limits:** 20,000 characters for a cell and for each earlier code, 10,000 for an output, 1,000,000 for the record, all books together (a browser gives a site about 5 million). There is no limit on the number of cells; the time to read the record grows with its length only, and 20,000 invented cells load in under a second. Storage that is full or forbidden: the cell and the panel say so (such code is never called kept, and a file that was refused changes nothing, now or later), the cell has the button for the file, it is said aloud once in a visit. Code that is too long: the same, and the button gives that code alone, as text. Either lasts as long as the page is open, on whatever page of the book the reader goes. | 20,000 and 20,001; a record near the limit goes out and in again; storage that throws; a long one after many other pages; 20,000 cells |
| R188 | **Damage.** A record that cannot be read, wholly or in part, or is of a later version, is not overwritten: before the next save its text goes to `ghost.work.aside.v1`. The cells and the panel say so, and the panel gives the text as a file. Only the learner deletes it. | five kinds of damage |
| R189 | **`reset`** in the terminal keeps the code and the passed steps and says so; `yes all` deletes them, too. When code lasts for this visit only (too long, or refused by the browser), it says that this part goes with the page. See below. | both answers; `export` and `share` say that the code is not in them |
| R190 | **Found again.** The panel is right at any moment, not only after a reload: "Kept here now: code in 2 cells, earlier code of 1 cell, and 1 passed step", and what is not kept, and it says when there is hardly any room left. On the contents page it names the pages, as links, and the list of contents has a pencil beside them (", with code of yours"). Under the start button stand "You were last on 7.1 Open both files." and a button that leads to the panel. "Keep a copy" at a cell leads there, too, from any page. After a file is loaded all of that is drawn again. | after typing, a passed step, Reset, a file; a page without a panel; 360 px |
| R191 | **Private window.** Everything in it is gone when it closes, and a page cannot tell that it is in one. So the cell and the panel say it to everybody. | the words at both places |

**Why `reset` keeps it.** Progress is sacred (PRODUCT.md, principle 4), and `reset` is typed to answer the questions again. Those can be answered again in an evening; a project is hours of the learner's own code, and no answer brings it back. So the word that asks for less does less, and the page says which word does more. The other wish is real, too, on a computer that people share: `yes all` leaves nothing behind.

**Why a file of its own.** `book-reader.js` has about 3 KB left (E83), and most of this is seldom used. It is loaded with the reader and not on demand, because a cell needs its half from the first key on, and the file has to work offline.

**What it does not do:** no copy is sent anywhere, and the page cannot stop a browser from deleting its data, as every browser does with a private window. The panel says all three.

## 9. Tests

File `tests/reader.mjs`, Playwright, CI job `test`, against a small fixture book `tests/fixtures/book/` built by `tests/lib/book_fixture.py` and served by `tests/lib/book_site.mjs`, a small server that also switches the book on in the page (`page.route` does not see the service worker), so tests do not depend on the prose. By hand: `node tests/lib/book_site.mjs --serve 9300`. Widths 375, 768, 1280, 1920; themes ghost and paper.

| # | Test | Covers |
|---|---|---|
| T1 | Every entry of 1.1, from a track and from `GHOST>` | R10-R20 |
| T1c | Exam result with the real tiers and books: each weak group in all seven tracks | R19 |
| T2 | Commands refused in exam, sprint and while busy; answers that begin with `book` are graded | R21, R22 |
| T3 | Half-typed answer, one and three lines: open, read, Esc, go on typing. Same with Back, the button, an achievement notice, and a window resize while open | R30 |
| T4 | Back, Forward, Esc from depth 3, reload at depth 3, deep link cold, bad address, Forward in a sprint | R22, R32, R33 |
| T5 | Focus after closing from command, button, card, palette, settings | R34, R35, R36 |
| T6 | `ghost.learn.v1`, `ghost.promo`, state, accuracy and time are byte-identical after a full session of reading, checkpoints and links to `done`, `open` and `locked` questions; after a `next` link only that item's seen time differs | R5, R24, R39 |
| T7 | Transition at three levels; key, tap, Esc and second open at 100 ms; stopped animation frames; hidden tab | R40-R44 |
| T8 | Slow, failed, offline first, offline second, wrong schema, wrong `api` | R45, R46, R63, R166 |
| T9 | Each widget kind: keyboard only, tap only at 375, status messages, reduced and off | R75-R112 |
| T10 | Cells: `key`, `accept`, `reject`; slot ends; endless loops in JavaScript, SQL and Python; two quick runs; closing while running, then a graded answer | R81-R89 |
| T11 | Throwing widget, unknown kind, throwing reader | R79, R167 |
| T12 | Card: hover, move into it, Esc, tap, phone dock, Tab order | R115-R120 |
| T13 | Glossary: search forms, none found, round trip, all seven tracks | R125-R130 |
| T22 | One glossary for each language; focus after Back and "Back to page"; a card closes with the focus; late, failed and offline glossary; nothing runs or listens after closing | R13, R14, R21, R46, R95, R116, R118, R129, R167 |
| T14 | Contrast of every text and control, target sizes, outline, 320 px, 200% text, text spacing, focus not covered | R140-R149 |
| T15 | No CSP report, no page error, no `data-track`; markup typed into every input stays text | R25, R62 |
| T16 | First load requests no reader file; budgets | R160-R168 |
| T17 | Reset clears, import keeps, two tabs, broken storage | R170 |
| T18 | Other six tracks: message, lessons, no `first_page` | R23 |
| T20 | The fixture books of the other six tracks, at 1280 dark and 375 paper: every widget, contrast, targets, no sideways scrolling; cells, tables, thread numbers, who stops the code, links between books | R62, R81, R84, R85, R106, R107 |
| PROJECT | The steps of a guided project, on the sample of the course `data` and on chapter 7 of each course: answers, known and unknown mistakes, the report, the hints, keyboard, what is announced, 360 px | R171-R175 |
| T23 | What the writers of a course asked for: 34 signs at 360 px in every box, a line too many in a step, the copy buttons, a reply for a program without an end | R73, R85, R171, R178 |
| WORK | The learner's own code: kept, reset, passed, the file out and in, two tabs with every action against every other, full, forbidden and broken storage, limits, files made to take long, `reset`, a phone, offline, an old reader after a release | R180-R189 |
| WORK2 | Ways to lose it that two people found: Reset twice, a file over a passed step or over long code, a clock set back, a tab without room, steps passed at the same moment, a file of 20,000 cells; and whether every sentence about what is kept is true | R183-R187, R190, R191 |
| COURSE | A course on its sample: every way in, two languages on one page, its tables and files, its own record, `reset` and import, a draft shows nothing | 8.3 |
| SHIPPED | The page as built: with no book, with the C++ book, and each course from the first screen to a reload without a connection | 8, 8.3 |
| T19 | Fresh visitor and returning learner with Ctrl+K over the reader; update banner clickable | R36, R39 |
| WRITTEN | Each real book as far as it is written (`WRITTEN:python` for one), by the Next link, at 1280 dark and 360 paper: every page, widget, scene and word card; no sideways scrolling, code included; only the records of the book, its words and the badges change | R59, R101 |

Lints run in `build.py --check`, one broken fixture each in `tests/book_guards.py`: R65, R70-R74, R81-R83, R90, R95, R100, R105, R110, R125, R171-R175, and the rules of BOOK-CPP.md.
`answer_leak.mjs` reads `--dump-book` (B30), and includes `vary` cells filled at three values.

## 10. Build order

The chunks and estimates are [README.md](README.md) section 4. Files owned: `src/book-reader.js`, `book-reader.css`, region R, `tests/reader.mjs`.

| Chunk | Holds | Done when |
|---|---|---|
| Book tools | the book parser in `build.py`, `--dump-book`, R65 markup, `tests/book_gate.py`, the book part of `answer_leak.mjs` | the lints of R70-R74 have a broken fixture each; both samples of BOOK-CPP.md section 5 pass the gate and the leak test |
| Reader 1 | files and hashes, host part, history, focus hooks, transition, layout, progress, cards, glossary page, `code` blocks, `text` fallback for every widget | T1-T8, T11-T19 green on the fixture; widgets show their plain text |
| Reader 2 | player and scene parts, anatomy, predict, spot, cells, checkpoint, SQL, JavaScript, Python and CUDA fixtures | T9, T10 green; both samples of BOOK-CPP.md section 5 render at 375 and 1280 |

If Reader 1 goes over, the glossary page moves to Reader 2. The 1600 px side column is the first thing to drop. `vary` cells stay: they are the only place in the first sections where the reader changes a number and sees the result, and section 1.4 has one.

## 11. The mock

`docs/v5/mock-reader.html` is one file, no network, fonts inside. Open with `?theme=paper`, `?motion=reduced` or `?motion=off`. It shows a terminal with a half-typed answer, the transition, contents, a page with every widget kind (box, memory, call stack, SQL filter and thread grid diagrams), cards, the glossary, the drawer and the bottom bar.

I looked at it in Chromium at 375, 768, 1280 and 1920 px in both themes, by screenshot. Measured: no page errors; no sideways scroll at 320, 375 and 1280; lowest text contrast 5.63 (ghost) and 5.13 (paper); no active control outline under 3:1; focus on the `h1` after opening and back on the Book button after Esc. Fixed after looking: terms that pushed the full stop to a new line, a wrong guess marked in amber instead of red, late rows appearing before early ones, a glossary that was too narrow on a phone, two-digit section numbers touching their titles.

What the mock does not prove: engines (its cells know a few answers), history, the service worker, Firefox, Safari, a real phone or a screen reader. Its text is sample text; BOOK-CPP.md is the source for prose. Its diagrams are drawn by hand and not from fences, and its contents list has the old order of sections 1.2 and 1.3.

## 12. Contract problems (all resolved; README section 3)

| id | Problem | Evidence | Replacement |
|---|---|---|---|
| RP1 | F11 and C7 say "live code cells". C++, Rust, CUDA and HIP cannot run in the page. | `CppEngine.preview` prints the source and "no execution"; CLAUDE.md | `task` and `vary` cells with recorded output (5.2). BOOK-CPP.md says the same in BP2 |
| RP2 | E83 puts the reader inside `index.html` and its 130 KB. | the first version of ENGINEERING.md section 10 | Separate files (R160-R162), adopted in E80-E83 |
| RP3 | A link from the book to a question would count as a hint. | `cmdGoto` calls `PromoLog.hint` and `LearnLog.hint(qid, 1)` for unfinished questions | `gotoFromBook` (R24) |
| RP4 | "Focus returns" fails when the palette or Settings closes over any new layer. | probe: focus on `body` | hook in both (R35) |
| RP5 | "Browser Back works" needs history, and the app has none. | no `pushState`, `popstate` or `location.hash` in the template | R32; no other v5.0.0 feature may use history or the hash without going through the reader's host part |
| RP6 | CLAUDE.md asks that new files loaded by address join `PRECACHE`. | `cache.addAll` fails the whole install if one file fails | cached on first use, as E82 decides; CLAUDE.md gets the exception |
| RP7 | `?v=` does not pin a version on GitHub Pages. | the server ignores the query | `schema` number and reload message (R63) |
| RP8 | GuidedEngine wants a reason for every line (`whys`); BOOK-CPP.md writes one `why` for a `spot`. | ENGINEERING.md 4.1, BOOK-CPP.md 5 | the build fills the others (R95); authors may add `why N:` |
| RP9 | BOOK-CPP.md's recaps link to sections, with no syntax for it. | B15 | `<<sec:cpp:id>>` (R65) |

## 13. Open questions, with the default used

| # | Question | Default |
|---|---|---|
| RQ1 | Should the book be blocked in a sprint? | Yes: the clock runs. It is open again the moment the sprint ends |
| RQ2 | Should `glossary <term>` open the page instead of printing? | Print. It answers without leaving the question; the page is one word away |
| RQ3 | Download the active book in the background for offline use? | No. Only after the first opening; then again after a release, when idle (E82) |
| RQ4 | A text size control? | Not in v5.0.0. Browser zoom works (R142) |
| RQ5 | Search inside the text of the book? | Not in v5.0.0. The palette finds section titles, the glossary finds words |
| RQ6 | Should reading time be shown in the stats? | No. It is not practice time; `ghost.book.v1` has what the achievements need |
