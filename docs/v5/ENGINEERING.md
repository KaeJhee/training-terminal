# v5.0.0 Foundations: engineering spec

Status: spec only, no product code. Written against `v5/spec` at d6ea028 (v4.5.0 fixes are still landing). Code is cited by function or constant name in `src/index.template.html` unless another file is named. Requirement ids are `E..`. "Core" means the 350 questions in `QUESTIONS`; "BEG" means the Absolute Beginner tier.

This file owns the code hooks, the item schema (4.1), the guided engine, the exam's draw and states, storage, share codes, files, budgets and tests. The concept map is LEARNING.md 4, the fence syntax and the reader are READER.md, the C++ ids are BOOK-CPP.md 3 and 6, and the build plan, checkpoints, release and rollback are [README.md](README.md).

## 0. Decisions in one page

| Id | Decision |
|---|---|
| E1 | **C2 holds.** BEG lives outside `TIER_ORDER`, `QUESTIONS`, `qIndex`, `ghostTerminal.state` and `ghost.promo.seen`. Core code changes only where it must show or enforce the BEG gate (section 2). |
| E2 | One rule decides the gate: `begCleared(state, track)`. One rule decides core access: `coreOpen(state, track) = trackUnlocked(state, track) && begCleared(state, track)`. No other code re-derives either. |
| E3 | BEG completion and exam results live in one new key, `ghost.beg.v1`. A running exam lives in `ghost.exam.v1`. `STATE_VERSION` stays 4. |
| E4 | `GuidedEngine` is pure and synchronous and grades five formats. The sixth, `write`, is delegated to the track's own engine, which is async for Python, JavaScript and SQL. |
| E5 | BEG content ships in one new versioned file, `beginner-bundle.js`, loaded after the shell and precached. It also carries the small index that links questions to book sections (E84). The reader, books and glossaries are separate files, fetched on demand and cached at runtime. |
| E6 | `share` still prints the 72-character GT1 code when there is no BEG progress to carry. Otherwise it prints **GT2**: 90 characters after the prefix. |
| E7 | A build-time list, `BEG_TRACKS`, says which tracks have the tier switched on. It lets plumbing merge before content, lets one late track slip without blocking the release, and is the rollback switch. |

## 1. Contract problems (every replacement below is adopted, README section 3)

| Contract | Problem and evidence | Replacement used here |
|---|---|---|
| C4, "pure and synchronous", with `write` in the list | `PythonEngine.evaluate`, `JsEngine.evaluate` and `SqlEngine.evaluate` run in workers and return promises. | `GuidedEngine.grade` handles five formats. `write` goes through `_engineFor(track).evaluate`, inside the existing busy handling. |
| C6, a book as the only teacher | The book is optional and six tracks have none, so a map that accepts it proves nothing about the learner's path. | LEARNING.md L-30: a page, an item or a lesson must teach it; a book section alone fails. |
| C5, exam formats not stated | A `write` item in an exam can time out, be aborted with Ctrl+C, or fall back to Python's degraded pattern mode, so a pass could depend on the network. `type_along` shows its own answer. | Exam items use `choose`, `spot_mistake`, `predict` and `fill_gap` only. At least 5 of 12 are typed, so choosing letters blindly can never pass (7 right at most). |
| C5, "lists the book sections to read" | A track may have no book yet (C7). | Each exam group carries `read` references: BEG pages and items (`start sql beginner 3`), and book sections from the day the book of the track is `final`. |
| C3 with sprint, daily and map | Any completed core question clears BEG, and `unlockedPool` offers Introductory to everyone, so one correct `daily` or `sprint` answer would skip the tier by accident. | Sprint, daily and map previews are gated by `coreOpen` (section 2). |
| C3 for existing learners | A learner deep in C++ who has done nothing in Rust now starts Rust at BEG. C3 implies it, but it is a visible change. | Keep C3. The first screen of the tier offers the exam in one line, and a "New in v5.0" boot line says it, once, to learners with core progress and no beginner progress. |
| C2, "share-code bit positions do not move" | True, but the 72-character code has no spare room, and a longer GT1 code makes every older release say "wrong length ... cut off, or extra characters?", which is false (section 8.3). | GT2 as a separate version. Older releases then say "share code version is not supported here". |
| C8, "new storage lives in ghost.* keys" | `export` prints only `ghostTerminal.state`, so BEG progress would be lost in a JSON move. | `exportJson` adds one top-level field, `beginner`. Older `_normalize` versions ignore it (section 8.2). |

## 2. Inventory: every place that assumes tiers, first question, totals or ids

Greps re-run on v4.5.0 (`1c117a0`) in build chunk 1. In the template 52 lines use `TIER_ORDER`, 118 lines use one of the five `TIER_*` tables, and 21 achievements are registered: the same as at d6ea028. In tests and tools, "introductory" appears on 93 lines of `engine_regress.mjs` and in eleven other files. Every function and constant named below exists. The callers of `serveNextQuestion`, `getCurrentTier`, `getNextQuestion`, `unlockedPool`, `openTracks`, `recordAttempt` and `markComplete`, and the places that set `currentQ`, `_practice` or `_review`, were listed again: none is missing here. `cmdStatus` also calls `openTracks`, for its "Start:" line, and keeps it. `handleConfirmReset` and `_doImport` clear `_review` too, but both are reached from `GHOST>` only, so E45 stays at eight callers. v4.5.0 changed two places, noted in E34 and E76.

### 2.1 Unchanged by design (E10)

`TIER_ORDER`, `TIER_NUM`, `TIER_LABELS`, `TIER_SHORT`, `TIER_STEM`, `GATE_SIZE`, `getCurrentTier`, `getNextQuestion`, `totalCompleted`, `totalAuthored`, `countCompleteInTier`, `trackReqMet`, `trackUnlocked`, `trackLockStep`, `tierOfQuestion`, `qIndex`, `promoGatesCleared` (of 35), `promoTrackItems`, `PROMO_SEEN_RE`, `PROMO_FULL7`, `PromoLog`, `LearnLog`, `ProgressMirror` and `MIRROR_TRACKS`, `SprintLog`, `TAG_VOCAB`, `LEARN_WEIGHT`, `tierDigest`, and the map grid (350 cells in `MAP_BANDS`).

*Accept:* a diff against the v4.5.0 tag shows no edit inside these definitions, and the `engine_regress` rows about them pass with only the fixture change E92.

### 2.2 New helpers (E11)

In a marked block `/* BEGINNER_BEGIN */ ... /* BEGINNER_END */` after `Achievements`:

```js
const BEG_SIZE = 10, BEG_EXAM_N = 12, BEG_EXAM_PASS = 10;
const BEG_PREFIX = { python:'py', sql:'sql', javascript:'js', rust:'rs', cpp:'cpp', cuda:'cuda', hip:'hip' };
const BEG_TRACKS = /*@BEG_TRACKS*/[]/*@END_BEG_TRACKS*/;   // build.py: tracks whose tier is switched on
function begId(track, n)            // 'cpp_beg_03'; computed, so the gate never waits for the bundle
function begCleared(state, track)   // tier off || any known core qid complete || all 10 items done || exam passed
function begState(state, track)     // 'off' | 'done' | 'tested' | 'skipped' | 'progress' | 'new', tested in that order
function begTail(state, track)      // 'BEG 6/10' | 'BEG 10/10' | 'TESTED OUT' | 'SKIPPED' | ''
function coreOpen(state, track)
function begNow(state, track)       // '6/10' while the tier comes first, else ''
function drillTracks(state)         // E22
function drawExam(pool, seed, last) // 7.1, pure; and begOrder(item, seed), the order of its options
```

`skipped` is derived from core progress and never stored. `begCleared` reads core progress from the known ids of `QUESTIONS[track]`, so junk in `completed` clears nothing.

### 2.3 Places that change

**Entering and serving**

| Id | Place | Today | Change | Accept |
|---|---|---|---|---|
| E12 | `cmdStart`, `handleCommand` case `start` | passes `rest[0]` only; extra words ignored; awaits the engine first | Parse `start <track> [beginner\|beg [exam [new] \| 1-10]]`. After `_refuseLocked`, and before anything else: `_leaveBeginner()` (E45). Then a beginner word or `!begCleared` goes to `BeginnerFlow.enter`; otherwise as today. **BEG does not wait for the engine**: Python's 10 MB load starts in the background and is awaited only when a `write` item is served, and before any state changes: Ctrl+C there leaves a core question of another track as it was. Other extra words are still ignored, and while no tier is open so is the beginner word, without a message | New learner: `start cpp` shows the first screen (6.2), and Enter then shows BEG page 1; `start python` shows its first screen in under 1 s with jsDelivr blocked |
| E13 | `[data-track]` click handler, `renderStartRow` | runs `cmdStart(track)` | No logic change; the button title for a new track adds "Starts at Absolute Beginner" | Click on Start SQL as a new learner reaches BEG |
| E14 | `serveNextQuestion` | the only server of core items | First line: if `_beg` is set, `BeginnerFlow.next`. `_gradeInput` branches before `recordAttempt` and `markComplete` | A correct BEG answer never calls `markComplete` (spy) |
| E15 | `_gradeInput`, `doSubmit`, `doRun`, `_onEnter` | Enter is a newline in TRACK; Ctrl+Enter runs; Ctrl+Shift+Enter submits | On a guided item, Enter, Ctrl+Enter, Ctrl+Shift+Enter and CHECK all grade it. On a `write` item Enter stays a newline, and the other three grade it (there is no RUN in BEG) | Section 5.3 |
| E16 | `cmdGoto` (map cells and qid links; it is not a typed command) | previews any item of an unlocked track and prints hint 1 | BEG id: prints the title and "Type `start cpp beginner 3`", no answer data. Core id with `!coreOpen`: "Finish Absolute Beginner in C++ first, or test out with `start cpp beginner exam`", no hint, no ledger write. During an exam: refused with the line of 7.2, spoken too, and so is every map cell, locked ones included | Three rows in `engine_regress` |
| E17 | next / prev | exist only as `next` / `back` in an examples walkthrough (`exState`) | In BEG, `next` and `back` move between pages and items. A cleared tier moves freely; an uncleared one stops at the first undone item | `next` on undone item 4 says "Answer this one first. `hint` gives you a nudge."; after 2 misses "Answer this one first, or type `show`." |
| E36 | `_promote`, `_maybeAutoShowConcepts` | ceremony between core tiers; the lesson prints once per tier and visit | `_promote` is not used: `BeginnerFlow.clear` prints its own record (section 6). Entering core after BEG or the exam does **not** mark `<track>:introductory` in `shownConcepts`: `_maybeAutoShowConcepts` prints the Introductory lesson as it does today, after the record and before the first core prompt, under the line "Read this first. It teaches what the next ten questions need. Type `concepts` to see it again. Scroll down or press Page Down to read on." (at 900 px and below without the key). The screen stays at the first line of the lesson, for `concepts`, `examples`, `cheatsheet`, `help` and `stats` too, and the lesson is also in the Question panel under "Lesson and examples". After a core promotion the ceremony has the line "New here? Type `concepts` first: it teaches what these ten questions need." `PROMO_SUPPRESS_CONCEPTS` stays for core promotions only. After the lesson come the key lines `cmdStart` prints today (Enter, RUN, SUBMIT), because BEG had other keys | `ghost.promo.seen` has no new key. A run through C++ BEG, and one through the exam, print the header FUNCTIONS FROM ZERO before the prompt of `cpp_intro_01`, once (until the lesson has that part, the test looks for the lesson's title line) |
| E45 | `_leaveTrack`, `_exitCurrentContext`, `_abort`; and the ways into another mode that call none of them: `cmdStart`, `_sprintSetup`, `_dailySetup`, `_serveReview`, `cmdScratch` | clear `_review` and `_practice`, each in its own way | One `_leaveBeginner()`: if `_beg` is a running exam, store it as paused and say so in one line; then `_beg = null`. All eight call it before they set their own state; a command that is refused (`review` with nothing due) leaves the tier as it is. `serveNextQuestion` and `_gradeInput` assert that `_beg` and `_practice` are never both set | For each of the eight, starting from a BEG item and from exam question 5: afterwards `_beg` is null, the next prompt belongs to the new mode, and its answer is graded there. Includes a click on Start SQL during C++ BEG, and `sprint` on a revisit of a cleared tier |
| E51 | `_promote`'s `info.open`, `recordRows` (closed-track record) | lists other open tracks as "Introductory 0/10" | A track that is not `begCleared` reads "Absolute Beginner 6/10" | Close C++ with SQL still in BEG: the record says so |

**Help during a question**

| Id | Place | Today | Change | Accept |
|---|---|---|---|---|
| E18 | `_hintStep`, `hintLadder`, `showHint` | writes `PromoLog` and `LearnLog` | In BEG: same ladder display, recorded in `ghost.beg.v1` only. Exam: refused | `ghost.learn.v1` is byte-identical after a BEG run |
| E19 | `_revealState`, `_revealStep`, `#btn-reveal` | pattern tracks only, after 3 misses | In BEG the word is `show`, after 2 misses, for all formats and tracks; `reveal` is its alias. Before that: "One more try first. `hint` gives you a nudge." Before the first miss, in a gap whose `wrong` list has the word (`SHOW` for SELECT), it is an answer and gets its text. It prints the answer and why, then asks the learner to type it. The item still counts. Exam: refused | Button reads "SHOW ME" |
| E35 | `cmdConcepts`, `cmdExamples`, `cmdCheatsheet`, `_maybeAutoShowConcepts` | current tier's notes | In BEG: `concepts` reprints the last read page; `examples` says they start in Introductory; `cheatsheet` works; auto-show is off until the tier is cleared (E36). Exam: all three refused | |
| E41 | `_tryMetaCommand` | exact words | With `_beg`: adds `next`, `back`, `show`, `exam`, `skip`, and `book`, `glossary <term>`. Outside BEG only the last two are new, and `show` at a core question means `reveal`. There, `back`, `next`, `exam`, `skip`, `start <track> ...`, `status`, `share`, `export`, `import` and `reset` alone are not graded: one line says where the word works (`exit` first). Where Enter starts a new line (`write` items and core questions), `hint`, `show`, `reveal`, `help`, `concepts`, `exit`, and `book` and `glossary` in the forms of READER.md R21 (in BEG also `back`; at a core question it is text, unless `examples` is open) also run when one of them is alone on the last line or stands right behind the answer that a wrong grade or RUN left there; the answer then comes back, but not after a granted `show`. A paste never runs a word. The page prints commands, so in BEG they work as printed: `start <known track> ...` goes to `cmdStart`, and one pair of backticks around a whole command is dropped. In an exam, where a slip cannot be taken back, `book` and `glossary` take READER.md R21's words, and `exam new`, `start` without a known track, `status`, `share`, `export`, `reset` and `import` (alone, or with a code or `{`) are commands too: they answer "Not during the exam". `schema` at a question with letters counts as the text of an option ("Type the letter, A to D."), so that it does not say more than the other options. Lint E77.5 keeps every accepted answer off this list | Existing answer-is-not-a-command check extended |

**Practice, review and records**

| Id | Place | Today | Change | Accept |
|---|---|---|---|---|
| E20 | `cmdReview`, `LearnLog.due` | cleared core items | No change: BEG items are not in the ledger. Exam: refused | `review` lists no `_beg_` id |
| E21 | `unlockedPool`, `DailyLog.pick`, `dailyPick` | current tier and below | `unlockedPool` returns `[]` when `!coreOpen`; `pick` then returns null and stores nothing. `dailyPick` output for a cleared track is unchanged | Same picks as v4.5.0 for a fixture state on 30 dates |
| E22 | `cmdDaily`, `_dailyBlock`, `_dailyCredit`, `_dailyReport`, `GhostPracticeUI` daily buttons and heat, `daily_all` | count `openTracks(state)` | `drillTracks(state) = TRACKS_DISPLAY.filter(coreOpen)` replaces `openTracks` in these places only. A gated track's row reads `BEG 6/10` and its button is `aria-disabled` with the reason. With no open drill: "The daily drill opens once you finish or test out of Absolute Beginner in any track." | A learner cleared in SQL only earns `daily_all` with one drill |
| E23 | `cmdSprint`, `_sprintSetup` | `_refuseLocked`, then the pool | Then `_refuseBeginner(track, 'sprint')`: one terminal line, one `announce`, no state change, the current track is not left | New learner: `sprint` refuses |
| E24 | `cmdScratch`, `cmdTopics`, radar | open to all; 350 items | No change | |
| E25 | `cmdDebrief`, `scopeNote`, `newScope` | tags drive topics | BEG tier answers call `_sessGrade`; they have no `tags`, so no topic line. Exam answers are not noted | A BEG-only visit shows attempts and no topics |
| E26 | `recordAttempt`, KPIs, streak chip, sparkline | every graded submit | BEG tier answers call it with `{streak:false}`: attempts and accuracy move, `streak` stays as it is, up or down, because `streak_10` reads it at the next core grade. Exam answers do not call it: a moving accuracy figure would give the result away | Ten right BEG answers and one core answer do not award `streak_10`; a BEG miss leaves a core streak of 7 at 7; KPI text unchanged during an exam |
| E27 | `Stats.grade`, `Stats.activity`, `Stats.summary`, `cmdStats`, stats export | attempts, correct and time per day | Time counts. `Stats.grade` is not called, so 7 and 30-day accuracy stays core-only. `summary` rows gain `beg: {state, done, of:10}` while the track's tier is on, and count as started while the tier is in progress or done (not when it was only tested out); `stats` prints one `BEG` line; the JSON export carries it; CSV is unchanged | CSV header identical to v4.5.0 |

**Display**

| Id | Place | Today | Change | Accept |
|---|---|---|---|---|
| E29 | `UI.renderLeftRail` | five rows, or a compact row with `TIER_STEM` | Active track: one row above the five, `data-tier="beginner"`, label "Absolute Beginner", value `6/10`, `tested out` or `skipped`. Compact row, uncleared: tail `BEG 6/10`, bar shows n of 10 | No wrap at 375, 900 and 1280 px |
| E30 | `renderTicker` | `C++ INT 4/10 · 14/50` | Uncleared: `C++ BEG 6/10`; cleared: as today | |
| E31 | map: `_mapState`, `_mapCaption`, `renderMap`, `_mapActivate` | tier lock from `getCurrentTier` | Gated track: every cell `locked`, label "locked: finish Absolute Beginner first", no `next` cell; activating it prints the `_refuseBeginner` line. Grid, cell count and `mmap-total` unchanged. `begCleared` is computed once per track per render | 350 cells; at most 7 `BegLog.read` calls per render |
| E32 | `updateHeader` | rank from `getCurrentTier` | Uncleared or in BEG: rank `BEGINNER`, `data-tier="beginner"`, progress `6/10`. Exam: rank `EXAM`, progress `5/12` | |
| E33 | `updateActionBar`, `_cardOpts`, `renderActiveQuestion` | text from the tier and `Q n of 10` | BEG card and bar (section 5.4) | |
| E34 | `cmdStatus`, `cmdRank`, `PromoText.trackLine`, `boot` | "Introductory 0/10" for a new track | Uncleared: "Absolute Beginner 6/10". The `rank` insignia stays 1 of 5, with one more line below the record of the track: "C++ is in Absolute Beginner, 6/10. Introductory comes after it." Since v4.5.0 `PromoText.trackLine` has a short form below 62 columns (`TIER_STEM`, one row per track): there it reads "BEG 6/10". `boot` says "Previous session: C++ (Absolute Beginner, 6/10)", or names a paused exam. A learner without any progress first reads "New to coding? Press START PYTHON, or type `start python`. It begins at zero." (the button by the text it shows, PY on a phone), and the terminal has the focus at boot except on a touch screen. At GHOST> a pair of backticks, `<cpp>` and a track name alone work too, and a wrong `start` ends with "For example: start python". When a write to storage fails, the next prompt says so, once | |
| E37 | `trackLockText` | "you are on C++ Introductory, 0/10" | If the required track is uncleared: "you are on C++ Absolute Beginner, 6/10" | |
| E46 | `GhostFX.onGraded`, `questionShown` | grows the tier bar | In BEG: flash and shake only. Exam: not called | |
| E47 | CSS `--tier` ladder | five classes | Add `.beginner { --tier: var(--h-blue); }`; no tier uses `--h-blue` today (the daily drill does, so the BEG card also carries its label in words) | 4.5:1 text contrast in both themes |

**Commands, sharing and the rest**

| Id | Place | Today | Change | Accept |
|---|---|---|---|---|
| E38 | `paletteItems` | `start <t>` rows | Per open track: `start <t> beginner` and `start <t> beginner exam`. In BEG: `check`, `hint`, `show` (after two misses), `next`, `back`, `concepts`, `cheatsheet`, `exam`, the rows of every track (help, settings, clear, exit) and the other tracks; no sprint, daily or scratch. In an exam: `skip` and `exit` only. With an exam paused, its row says "Your exam goes on at question 5 of 12", and the exam rows of the other tracks say that they drop it | |
| E39 | `COMMANDS_IDLE`, `handleTab` | completes the first word only | Add `book` and `glossary`. Complete `start <partial track>`, then `beginner`, then `exam` | `start c` + Tab lists cpp, cuda |
| E40 | `cmdHelp`, `cmdInTrackHelp` | rows | Add `start <track> beginner`, `start <track> beginner exam`, `book`, `glossary`; a BEG help with the keys of section 5.3, in SQL with `schema`. The `share` row also names Absolute Beginner progress once a tier is on | |
| E42 | `ShareCode`, `importAny`, `importJson`, `_doImport`, `cmdShare`, `cmdExport` | completions only | Section 8 | |
| E43 | `cmdReset`, `handleConfirmReset` | counts core items | When there is such progress or an exam run, the text adds "and your Absolute Beginner progress"; clears the four new keys (section 8.1) | |
| E52 | Texts that name the code: `cmdHelp`'s import row, `cmdImport`'s prompt, `ShareCode.decode`'s "codes start with GT1-" | "GT1-…" | "GT1-… or GT2-…", and "codes start with GT1- or GT2-" | grep: no user text names GT1 alone |
| E44 | `storage` listener | state and ledger keys | On `ghost.beg.v1` or `ghost.exam.v1`: re-render rail, header, map and bar; no settle, no merge. The rail is left alone when nothing in it changed and keeps the keyboard focus on its row when it did. A reset or import writes `{"v":1}` before it removes or replaces a key: removing a key that is not stored sends no event, and another tab may hold a write that failed | Two-tab test |
| E48 | `theme-boot.js` | theme and motion | No change | |
| E49 | `build.py`: `TIER_NUMS`, `extract_valid_qids`, `QID_TRACK_PREFIX`, `build_track_bundle` | five tier files | `TIER_NUMS` unchanged. Valid qids gain the BEG ids, so `<<qid:cpp_beg_03>>` links work | |
| E50 | `tools/og_shot.mjs`, `tools/readme_shot.mjs` | seed core progress; `readme_shot` seeds nothing | `og_shot` seeds `ghost.beg.v1` too (`begSeed`). `readme_shot` shows a new learner's screen, so it needs no seed | |

`sw.js` is covered in section 10. Tests are covered in section 11.

## 3. Does C2 hold? The alternative, costed

The alternative is `beginner` as `TIER_ORDER[0]`.

| Effect of the alternative | Evidence |
|---|---|
| Every existing learner is pushed back | `getCurrentTier` returns the first tier with fewer than 10 completions, so it would return `beginner` for everyone after the upgrade. Every caller would need the C3 exception |
| Nearly every share-code bit moves | `ShareCode.bank` walks `TRACKS` by `TIER_ORDER`. The bank becomes 420 questions and 84 characters, and needs a third legacy table that rebuilds the old order |
| Older tabs lose their promotion history | `PROMO_SEEN_RE` is built from `TIER_ORDER.slice(1)`, so v5 would write `cpp:introductory`. `PromoSeen.list()` returns `[]` when any stored key fails that regex, so a v4.5 tab would replay old ceremonies |
| Guided items reach sprints, daily, review and topics | `unlockedPool`, `LearnLog.due` and `mastery` iterate `TIER_ORDER`; guided items have no `tags` and no `assertion` |
| Lesson keys shift | `TIER_NUM` keys the content bundle `"1"` to `"5"` |
| Visible totals move | 350 to 420, 35 gates to 42, five map columns per track to six (`.mmap-trk` is `repeat(5, ...)`), "All 350", insignia 1-5, the ten-per-tier lints, the compile gates' tier lists, 88 test lines |

**C2 is chosen (E60).** Under C2 the core edits are the hooks of section 2. Its real cost is the gate itself: without E16, E21-E23 and E31, a learner who has not cleared BEG would still see and reach "Introductory 0/10". That is why `coreOpen` exists and why E61 checks it.

**E61.** *Accept:* a table test drives every entry into a core question (`start`, `sprint`, `daily`, `review`, map cell, qid link, palette, `[data-track]`, daily button, sprint-best button) for a new learner on all 7 tracks. None sets `currentQ` to a core item, and `completed` stays empty.

## 4. Data shapes

Sources are strict JSON or markdown, so tests and `build.py` read them without a JS parser:

```
src/content/beginner/index.json            {"v":1, "ready":["cpp", ...], "open":["sql", ...]}; open -> BEG_TRACKS
src/content/beginner/<track>/items.json    items and groups
src/content/beginner/<track>/exam.json     exam pool
src/content/beginner/<track>/page-N.md     read pages, N = 1..4, existing tag syntax
src/content/concepts.json                  concept map (LEARNING.md 4.1; not shipped)
src/content/glossary/<track>/<part>.md     glossary (fields: BOOK-CPP.md section 6); cpp has one part
                                           per chapter, the other six tracks have beg.md only
src/content/books/<track>/                 book.json and one .md per chapter (BOOK-CPP.md B60)
```

### 4.1 `items.json` (E62): the one item schema

Tier items, exam items and the book's questions (READER.md R95, R110) all use it.

```json
{ "v": 1, "track": "cpp",
  "groups": [ { "id": "names", "label": "Names for values", "concepts": ["variable", "assignment"],
                "read": [ {"kind":"book","ref":"beg.variables"}, {"kind":"beg","ref":"cpp_beg_02"} ] } ],
  "pages": [ { "id": "cpp_beg_r1", "file": "page-1.md", "before": 1, "title": "What a program is", "concepts": ["program"] } ],
  "items": [ { "id": "cpp_beg_01", "fmt": "type_along", "concepts": ["variable"], "assumes": ["program"],
               "prompt": "...", "why": "...", "hints": ["...", "...", "..."],
               "coach": [["^\\s*Int", "..."]], "miss": "...",
               "steps": [ {"line": "int apples = 3;", "parts": [["int","the type: a whole number"]]} ] } ] }
```

| Field | On | Rule |
|---|---|---|
| `id` | all | `<BEG_PREFIX>_beg_01` to `_10`, in order, never renamed or reordered after release |
| `fmt` | all | one of the six formats of C4 |
| `prompt` | all; a `write` item has it in `q.prompt` | plain text, `\n` allowed |
| `why` | all | 1-3 sentences, shown after a correct answer. Required on exam items too, never shown there (LEARNING.md L-45) |
| `hints` | tier items | exactly 3 (L-5). None on exam items. A `write` item has them in `q.hints` |
| `code` | as below | array of at most 8 lines, each at most 37 characters (the phone terminal has 41 columns, less a 4-space indent). Longer is an error, `steps[].line` and accepted answers included. A drawn table (SQL) has its name on the first line, the column names on the next and a line such as `-----+----` below them. Its lines have no numbers on the screen, a query below it stands apart by an empty line, a screen reader skips the `-----+----` line and hears a stop after the name and each row, and no gap or mistake may be in it |
| `concepts`, `assumes` | all | ids from `concepts.json`; at most 2 in `concepts` (L-4) |
| `run` | items with `code` or `steps`, except `choose` (optional there) and items with `proof` | `{"pre":[...], "post":[...], "stdout":"..."}`: how the code gate executes the item (section 11.3). On a `choose` without `code` the right option is the program, and every other option must stop or print something else; `{"stops":true}` is for a question that asks which line does not compile or run: the right option must stop and every other one must run. `stdout` is optional in CUDA and HIP |
| `coach` | `type_along`, `write` | `[[regex, say], ...]`, tried in order: on `write` against the text as typed, on `type_along` against the folded text of 5.1 (L-12) |
| `miss` | `type_along`, `write`, typed `predict`; per blank in `fill_gap` | the text when nothing more exact matches (L-13). Required on tier items |
| `wrong` | typed `predict`; per blank in `fill_gap` | `[{"input": "Int" or ["Int","INT"], "say": "..."}]` (L-14) |
| `proof` | CUDA and HIP `predict` and `spot_mistake` | one signed line, where no compiler can show the result (E94) |

| Format | Extra fields |
|---|---|
| `type_along` | `steps`: 1-4 lines, typed one at a time; `parts` labels tokens |
| `fill_gap` | `code` with `[[1]]`, `[[2]]`, `[[3]]` (1-3 blanks; the marker is `/\[\[([1-3])\]\]/`, so `temps[[[2]]]` is blank 2 inside an index); `blanks: [{"accept":["int"], "label":"the type", "raw":false, "wrong":[...], "miss":"..."}]`. `raw:true` compares exactly, not as tokens (L-15). Blanks that depend on each other use `sets: [["i","i"],["n","n"]]` instead of `accept` |
| `spot_mistake` | `code`, and `target:"line"`, or `target:"token"` with 2-6 `tokens`; `answer` (1-based); `fix` (the corrected line); `whys`, one entry per line or token, `null` for the right one (L-16) |
| `predict` | `code` (optional with `proof`: some CUDA and HIP items ask about numbers in words), and either `options`, or `expect` with optional `accept` and `wrong`, and `miss` (typed; one line of output only) |
| `choose` | `options: [{"text":"...","ok":true,"why":"..."}]`, 2-5 of them, exactly one `ok`; `fixed:true` stops shuffling (in a `predict` too). `code` is optional: SQL draws its small table there |
| `write` | `q`: a question in the bank's own shape for that track, with 3 `hints` and without `tags`. JavaScript, whose bank has no keys, adds `fallback_expected`: `show` prints it. Python may add `q.hidden`, in the shape of `PYTHON_HIDDEN` |

**Labels of gaps.** `blanks[].label` is for authors and checks. The page does not show it (`gap 1 of 2>`), so every `fill_gap` prompt has to say by itself what goes in, and two gaps never touch in new items (`__2____3__` reads as one).

**When a reason may be left out.** The right option, line or token needs none: the item's `why` covers it. Every other option, line or token of a **tier** item has one. An **exam** item has only the item's `why`: no `why` on options, no `whys`, no `wrong`, no `miss`.

**E86, checks for a `write` item.** `build.py`'s shape lint for that track's bank applies to `q`, except `tags` and `qa`, which are absent. `pattern_qa` (cpp, cuda, hip) and the Rust harness grade the key and `structure_alts` right and every `coach` example of `guided_qa` wrong; they skip the per-tier, tag and `qa` rules. `answer_leak` treats the key as a core key.

**E63.** `PythonEngine` reads hidden checks from `PYTHON_HIDDEN[question.id]`; it must fall back to `question.hidden`. *Accept:* a literal answer to a `write` item with `hidden` is rejected.

### 4.2 `exam.json`

`{ "v":1, "track":"cpp", "items":[ ... ] }`. Same shapes, ids `<prefix>_bx_01` upwards, formats `choose`, `spot_mistake`, `predict` and `fill_gap`, plus `"group":"names"`. No `hints`. The number of items and groups, and the near-copy rule, are LEARNING.md L-40 and L-42: 36 items, 6 groups, 3 typed and 3 with options in each. `drawExam` needs no more than 30 items over 6-12 groups with 3 in each group, 2 of them typed.

### 4.3 Concept map

LEARNING.md section 4 owns the file's shape, the reach of each tier and the checks K1-K7. A concept id is also the glossary id (BOOK-CPP.md, B20), and book references are section ids such as `beg.variables`.

**E64.** `tests/concept_check.py` runs K1-K7. *Accept:* the four mutations of L-32; and removing every page, item and lesson place at Beginner and Introductory that teaches `variable`, while its book section stays, turns the check red and names `cpp_intro_01`. `--json FILE` writes every finding with its track, tier, question, concept and the place that would fix it; that list is the input of chunks 10 and 11. `build.py` reads the map too (E77.7, E77.3, E84, B26) and stops when it cannot.

**E84, the question index.** The page must name the section for a question before any book is opened (READER.md R11, R16, R18, R19). `build.py` writes it into `beginner-bundle.js`, which already loads on every visit:

```json
"books": { "cpp": { "title": "The C++ book",
  "sections": [ ["beg.program", "What a program is"], ["beg.printing", "Putting words on the screen"] ],
  "of": { "cpp_intro_01": "beg.variables", "cpp_beg_01": "beg.program" } } }
```

`sections` is every section id and title of `book.json`, in order, so the page works out "1.4". `of` for a core question is the section that lists it in `for` (B60); for a BEG item it is the book place of its first concept in `concepts.json` (so BEG items have entries from chunk 9 on; the fixture has its own small map, `tests/fixtures/beginner/concepts.json`). Budget 8 KB raw, 3 KB gzip. A track without a book has no entry. *Accept:* each of the 50 C++ questions and 10 C++ items has exactly one entry that exists in `sections`; with the bundle blocked, the "Read more" lines are missing and nothing else changes.

**E85, notices and warnings.** `build.py` main has one `errors` list, and `--check` fails if it is not empty. A second list, `notices`, is printed and never changes the exit code. It takes: book code lines over 34 characters (R73), everything B2, B10 and B62 allow while `final` is `false`, and the tier lints of a track that is not in `ready` (E77.8). Chunk 1 has the last two; B62's first notice, "no text yet", is there. *Accept:* a fixture with one notice exits 0 and prints it; the same fixture with `final: true` exits 1.

## 5. GuidedEngine

**E65.** `class GuidedEngine`, ending in `/* END_GUIDED_ENGINE */`, placed after the HIP engine, uses no name from outside the class, so `tests/lib/template_extract.mjs` can load it in Node.

```
GuidedEngine.grade(item, input, ctx) -> { ok, graded, code, detail, blank?, option? }
   input: string; for fill_gap an array of strings
   ctx:   { lang, exam, step, order, misses }   // step from 0; order = shuffled option
                                                // indexes; misses = wrong answers so far
   blank: the first gap that is not right, from 1
   option: the chosen entry of item.options, or line / piece, from 0 (never the place on screen)
GuidedEngine.problems(line, lang)   -> [reason, ...]   // E66; [] = a fine target
GuidedEngine.coachText(item, text)  -> string          // coach, then miss: for `write` items
```

It never throws. Input is capped at 500 characters (`code:'long'`). `graded:false` means "not an answer" (blank, too long, two lines, an unknown letter, or an item or `order` it cannot read): it is not a miss and is not recorded. In an exam a graded result holds only `ok`, `graded`, `code` (`ok` or `wrong`) and "Saved."; the flow adds "Question 6 of 12.". It touches no DOM, storage, clock or random source.

### 5.1 Normalisation

**Device folding**, all formats, first: curly quotes to straight, no-break and other Unicode spaces to a space, an em dash to `--`, zero-width characters and text direction marks removed. The text as typed is tried first, because a target may hold such a character inside its quotes. If the answer is right only after folding, `detail` adds: "Your keyboard typed curly quotes; code needs straight ones. Fixed for you." (for a dash: "one long dash; code needs two short ones"; for a space: "added a special space; code needs plain ones").

**Token rule** (`type_along`, `fill_gap`): two lines are equal when their token sequences are equal. Spaces between tokens never matter; spaces that split or join a token always do.

1. Strip trailing blanks. A line break inside the input is not graded: "One line at a time". In `type_along` a break that the language allows counts as a space (`_joined`): not inside a text, behind a comment or in a # line, and in Python only inside brackets; any other break is not graded and Up brings the text back.
2. Python: the number of leading spaces must match (a tab counts 4). Other languages: leading blanks are ignored.
3. A C++, CUDA or HIP line starting with `#`: compare the directive word, then the rest of the line exactly.
4. Word: `[A-Za-z_$][A-Za-z0-9_$]*`. A word touching a quote, on either side, is one token with it (`f"..."`, `"..."s`), except in SQL, where only `x'41'` is. Rust's `'a` and `r#name`, JavaScript's `#name` and SQL's `@name` are one token.
5. Number, as the language cuts it: digits with `_` (C++ family: `'` too), one `.`, an exponent, and any suffix; `.5` is one token. So Rust's `0..5` is three tokens and `1.0f` is one. In C++, `0xe+1` is one (wrong) number, as for the compiler.
6. String: from quote to matching quote with `\` escapes, compared exactly, inner spaces and capitals included. In SQL `\` is a plain character and `''` is a quote inside the text. An unclosed string runs to the end of the line. A comment is one token, compared exactly.
7. In JavaScript, one `;` at the end of the line is dropped on both sides, because page 1 calls it optional. Not when the line does not end a statement: after an `if`, `for`, `for await` or `while` header, a lone `}` or `else`, an operator, inside `(`, `[` or an object, or when the next line of the item goes on (`.then`, `(`, `[`, `from` before a text, or `else` or `while` after a `}`). In a gap, only when the gap ends its line.
8. Operators: longest match from the fixed list of the item's language (together: `<<<`, `>>>`, `===`, `!==`, `==`, `!=`, `<=`, `>=`, `=>`, `->`, `::`, `&&`, `||`, `++`, `--`, `+=`, `-=`, `..=`, `..`, `**`, `//`, `<<`, `>>`, `<>` and the rest of the languages' compound operators), else one character. So `= =` is not `==`. One shared list would refuse `less< >` and `char * * p`, because `<>` and `**` are operators elsewhere.
9. Capitals matter, except in SQL words and names outside quotes.

A throwaway prototype of these rules, without rule 7, gave the intended verdict on 24 of 24 probe pairs. Accepted: `int  bay_count=4 ;`. Refused: `intbay_count`, `= =`, `"Hi  there"`, `f "{n}"`, `1. 5`, and SQL's `'al'` for `'Al'`.

**E66.** Targets may not contain comments, regex literals, template literals, triple quotes, raw strings, or a non-ASCII character outside a string, nor a Python f-string with its own quote mark inside a `{...}`. Without those, equal tokens on one line mean the same code, which is what makes the rule safe. `GuidedEngine.problems(line, lang)` names each breach; the engine compares a target that has one as plain text (a comment excepted, since it is one token), so a lint that misses it cannot cause a false accept.

### 5.2 Grading per format

| Format | Right when | Notes |
|---|---|---|
| `type_along` | tokens equal the current `line` | Each step is graded; the item is done after the last. Quote style must match; the message says when the language allows both |
| `fill_gap` | every blank's tokens equal one `accept` entry, or the tuple equals one of `sets` | In JavaScript, backticks round a plain text (no `${`, `\` or quote mark in it) count as quote marks. Typing the whole line is accepted too, when it equals the line rebuilt with an accepted answer; it then fills every empty gap of that line. Each line is compared again with its gaps filled in, so a gap inside quote marks is exact and one at the start of a Python line takes no space in front. A gap that is still empty: `graded:false`. In an exam every gap must hold text before anything is compared: otherwise a whole line in gap 1 with gap 2 empty would tell whether it is right, without a recorded try |
| `spot_mistake` | the number equals `answer` | `3`, `line 3` and `#3` all work |
| `choose`, `predict` with `options` | the letter maps, through `ctx.order`, to the `ok` option | `b`, `B`, `b)`, `b.`, and `2` for the second option. If the text of any option starts with a number, or with one word and a number, as in `cpp_beg_07` (`3`), `2 rows`, `1.0f`, `Line 2` or `Row 2`, a typed number is `graded:false`: "Type the letter, A to D." So is a typed number that any option holds as a number of its own, as `2` at "It prints 2" or `x = 2;` (not `i32`, `12` or `1.2`). The same in the exam. For `predict`, also the option's exact text, unless some option's text is a single letter or such a number |
| `predict` with `expect` | after trimming both ends, the text equals `expect` or an `accept` entry | Case and inner spaces matter; `4` is not `4.0` |
| `write` | the track engine's verdict; the text comes from `coach` and `miss`, never from the engine (LD3) | not in GuidedEngine |

**E67, feedback text.**

| Situation | Text |
|---|---|
| Correct | "Correct." and `why` |
| `type_along` | the first `coach` text that matches the folded text (what was graded), else the first different token: "You typed `Int`. The line has `int`: capital letters matter." or "The `;` at the end is missing." The line is on the screen, so this gives nothing away. `miss` is for the rare case where no difference can be named |
| `fill_gap`, typed `predict` | "Not quite. Look at gap 2." when the item has more than one gap, then the matching `wrong[].say`, else `miss`. It never prints an accepted answer or its length |
| Option formats | the chosen option's own `why`. It never says which one is right |
| Typed `predict`, before `wrong` | right but for added quotes: "Leave out the quote marks: only the text inside is printed." (SQL, CUDA and HIP: "type only what stands inside them.") With another text inside the quotes, `wrong` is looked up for that text. Right but for capitals: "Nearly: check the capital letters." |
| A gap where spaces count (`raw`, or inside quote marks, `{...}` or `<...>`), right but for a space around it | "Nearly: take away the space before or after it." Phone keyboards add one after a word |
| Second miss on an item | one more line, when `ctx.misses` is 1 or more: "Type `show` to see the answer." The book leaves `misses` out |
| Exam | only "Saved. Question 6 of 12." |

Every text follows C9: no blame, no unexplained word. *Accept:* `guided_qa.mjs` asserts that no reject text for `fill_gap`, `predict`, `choose` or `spot_mistake` states the answer, and reports authored `say` and `why` texts that contain it as a token sequence.

### 5.3 Keyboard and terminal

The prompt says what to type: `type> `, `gap 1 of 2> `, `A-D> `, `line> `, `output> `, `read> `. `write` keeps the track prompt. SQL, CUDA and HIP questions print nothing, so their typed `predict` says `answer> ` and the line below the question says "Type your answer, with nothing around it, then press Enter."

| Input | Result |
|---|---|
| Enter on text | checks the answer (`write`: adds a line; the prompt says so, LEARNING.md L-50) |
| Shift+Enter, Alt+Enter | a new line, never an answer: in `type_along` and `write`. Where the answer is a word, a letter or a number: "This answer is one line. Enter checks it.", and the text stays |
| Enter on an empty line | on a read page: next. On an item: "Type your answer, then Enter", not graded |
| Ctrl+Enter, Ctrl+Shift+Enter, CHECK | checks the answer, `write` included |
| `back` in gap 2 or 3 | previous gap |
| Up, Down | history. In BEG, Up first brings back the last answer to this item; answers are not kept in the history after the item |
| Tab | 4 spaces, as today; Esc then Tab leaves the terminal, as today |
| Ctrl+C | leaves the track; an exam is paused |
| Paste with line breaks | the first line that is not blank, never sent; a note when there was a second one. In `write` every line |
| Enter held down | counts once |
| Enter that ends an input method's word | ignored |

**After a wrong answer the buffer is empty, in every BEG format.** `_tryMetaCommand` matches the whole input only, so with the old text restored, as core items do, typing `show` would give `int door_count = 2show` and count as another miss. The feedback ends with "Up brings your line back." on `type_along` and `write`. *Accept:* wrong, wrong, `show`, Enter prints the answer with 2 misses recorded; the same with `book`, `next` and `hint`; Up after a wrong answer restores it exactly, with three lines for `write`.

### 5.4 Touch and screen reader

- **E68.** `#guided-bar` sits in the action bar. Option and spot formats show one real `<button>` per choice (letter or number, `aria-label` with the full text), at least 40 by 40 px at 900 px and below. RUN is hidden for guided items; SUBMIT reads "CHECK"; a read page shows "NEXT". A tap runs the same path as typing the letter and Enter, and prints it in the terminal. At 900 px and below, and for any touch, a tap does not call `term.focus()`, so the device's keyboard stays down; a mouse click or Enter on a wide screen does, so typing goes on. The second click of a mouse double click within 350 ms of a new step is ignored, and so is any tap that soon in the exam, where the answer to a question that nobody has read would be final. This holds also when that step was the last one, of the exam or of the tier, whatever stands there now: SUBMIT, a Start button, a panel tab. One listener on the document, in the capture phase, drops such a click before any button sees it (chunk 11). An Enter that is held down from the tier into the core counts once. If focus was inside the group, it moves to the group's first button afterwards, or to CHECK or NEXT when the next step has no buttons. For the same reason a tap on a Start button puts the focus on NEXT at 900 px and below, not into the terminal. At 320 px the Start row makes the action bar two rows high at GHOST>; until v4.5.0 its second row was cut off.
- **E69.** The question card shows the item as HTML built with `hEl` and `textContent`: prompt, numbered code lines, options as buttons. Page HTML comes only from `build.py`'s renderer, like the cheatsheet.
- **E70.** One `#sr-live` message per step, holding the verdict, the feedback and the next item: "Correct. ... Item 4 of 10. Choose one. A: ... B: ...". Code over 300 characters is replaced by "The code is in the Question panel".

*Accept:* Playwright completes one item of each format by keyboard only, by tap only at 375 by 812, and with `ghost.sr` on, and counts one live message per step.

## 6. Tier flow

**E71, state.** `app._beg = { track, mode:'tier'|'exam', path, pos, step, gaps, misses, order, tried }` or null. `path` is the pages and items in order, `pos` the place in it (-1 is the first screen), `step` the line of a `type_along`, `gaps` the gaps filled so far, `order` the shuffled options, `misses` the wrong answers on this item (stored ones too until it is done), `tried` the last wrong answer, for Up. Whether an item was shown or done before is read from `BegLog`. It is never set together with `_practice`, `_review` or `_scratch`. All logic lives in one object, `BeginnerFlow`, outside `class TerminalApp`; the class gets one-line hooks only.

**`app.currentQ` in BEG** is a stand-in, `{id, prompt, beg:'page'|'item'|'exam'}`, on read pages, guided items and exam items, and it holds no key, option or hint. A `write` item's stand-in also has its `q`. `statsTrack` therefore counts the time (E27), and `doRun`, `doSubmit`, the HINT button and `_gradeInput` test `_beg` before they read anything else from it. *Accept:* 20 s on a read page add 20 s of C++ time in fake time; HINT on a page says "There is nothing to answer here. Press Enter."

1. **Sequence.** Items 1-10, with each page inserted before item `before`. `enter` goes to the first undone item, or to the page before it if that page is unread. A cleared tier starts at 1. `start cpp beginner 4` goes to item 4 if it is done, is the first undone item, or the tier is cleared; otherwise it goes to the first undone item and says so.
2. **First screen,** while the tier is `new`. The track banner, one sentence on what the tier is, "Know the basics already? Type `exam`: 12 questions, 10 right opens Introductory.", and last the help block of LEARNING.md L-49, which ends with "Press Enter to start." It is a screen of its own and waits for Enter: page 1 is about 26 rows and would push the block out of sight. When this device already has beginner progress, only "Press Enter to start." is left of the block.
   A step that is taller than the terminal is shown from its first line, and its tag then says "scroll down for the rest", on a wide screen with "(Page Down)": a plain Page Up or Page Down scrolls the terminal and leaves the typed line alone.
3. **Bundle missing** after a 4 s wait, as in `_ensureBundle`: "The beginner lessons did not load. Check the connection and type `start cpp` again." (After `start cpp beginner exam` it names that command.) No state change. The next `start` fetches the file again, also when something else came in its place.
4. **Clearing.** When `begCleared` goes from false to true: a record of at most 6 lines ("ABSOLUTE BEGINNER · C++ · CLEARED" or "TESTED OUT", 10 cells unless no item is done, "Introductory is open"), activity type `unlock`, the HUD stamp through `GhostMotion` (none with motion off), one live message, then the Introductory lesson, the key lines and the first Introductory question (E36). Shown once per track, marked by `c` in `ghost.beg.v1`. A learner who was `skipped` gets one line instead and returns to GHOST>.
5. **Revisit.** Re-answering a done item changes no record. After item 10 a cleared tier ends at GHOST>; if another tab started the tier again, item 10 leads to the first undone item instead.

**E72.** *Accept:* a keyboard run from `start cpp` through the lesson to the first Introductory question; reset; the same through the exam.

## 7. Exam state machine

### 7.1 Draw

`drawExam(pool, seed, last)` is pure and uses the existing `mulberry32`; `pool` is the track's list of exam items. The order of an item's options is `begOrder(item, hash32(seed + id))`, so nothing but the seed is stored.

1. Per group: shuffle its items, then move items of the previous attempt (`last`) to the back.
2. Shuffle the group order. Take one item per group in rounds until there are 12.
3. While fewer than 5 are typed: replace a non-typed item by an unused typed item of the same group.
4. Shuffle the 12. Shuffle each item's options unless `fixed`. *Accept:* `guided_qa` section 10, 200 seeds each on six shapes of pool, and six draws with one rule taken out that must fail.

Simulated for 6 to 12 groups at the lint-minimum pool, 20,000 consecutive attempts each: always 12 distinct items, at most 1 item difference between groups, 5 or more typed, **at least 9 of 12 different from the previous attempt**, and every pool item reached.

By binomial arithmetic: with 12 four-option items, pure guessing would pass 0.004% of the time; with 5 typed items it cannot pass unless typed answers are also guessed. A learner who gets each item right with probability 0.9 passes 89% of attempts; at 0.7, 25%.

The seed is 32 random bits from `crypto`, stored with the run.

### 7.2 States

| State | Event | Next | Effect |
|---|---|---|---|
| none | `start <t> beginner exam`, or `exam` in the tier | running(1) | draw, write `ghost.exam.v1`, print the rules in 4 lines, close an open cheatsheet |
| none | the same, for a locked track | none | `_refuseLocked` |
| running(i) | a graded answer | running(i+1), or scored after 12 | store right or wrong; "Saved." only |
| running(i) | blank or unknown letter | running(i) | not graded |
| running(i) | `skip` | running(i+1), or scored after 12 | counts as not correct; asks for confirmation once per run |
| running(i) | `back` in gap 2 or 3 of a question | running(i) | the gap before, as in the tier; nothing is graded before the last gap |
| running(i) | `exam`; `help` | running(i) | shows the question again; the keys, and what the exam is (7.3) |
| running(i) | hint, show, reveal, concepts, examples, cheatsheet, glossary, book, next, back, sprint, daily, review, scratch, schema (at a question without letters), tables, `describe x`, `peek x`, status, share, export, reset, import, `exam new`, `start` without a known track, a map cell (also of a locked or gated track), a qid link, REF | running(i) | "Not during the exam. `exit` pauses it." |
| running(i) | `exit`, Ctrl+C, a track button or `start ...` | paused(i) | "Paused at question 5 of 12. `start sql beginner exam` goes on." The number is the stored one, so a tab that is behind says where the run is |
| running(i) | reload, tab closed, crash | paused(i) | the run was stored before question i was shown |
| paused(i), or running(i) itself | `start <t> beginner exam` | running(i) | the same question, the same option order. From inside there is no "Paused" line |
| paused(i) | `start <t> beginner exam new`, or an exam in another track | running(1) | the old run is dropped and not counted, after one line saying so |
| running or paused | reset or import, any tab | none | the run is deleted; an import says "Your paused exam has ended." |

**Scored.** Delete the run and update `x`. *Pass (10 or more):* score, `tested_out`, the clearing record; for a tier that was open already, one line instead of the record. *Fail:* score, then one line per group with a miss, giving its label and its `read` references: pages and items by number, and "`start sql beginner 3`" for the first of them the learner may open now (book sections come first once the reader exists, chunk 13). Then what `start sql beginner` does, and "Try the exam again any time with `start sql beginner exam`: the questions change." It never lists the missed questions or their answers.

**Two tabs.** Each run has a random `id`. Before grading, the tab reads the key again. If the `id` differs it prints "This exam was replaced in another tab" and leaves without counting; the same, with "ended", when no run is there (finished, reset or import elsewhere). `ExamRun.check(id, at)` and `answer(id, at, v)` say which case it is. (`answer` stores 1 for `1` or `true`, 2 for `2`, and 0 for anything else; `start` returns null for a run that could not be read back and leaves the paused one.) If the `id` is the same but `a.length` is not the number of the question on screen minus 1, another tab has gone on: the answer is not graded, the run is loaded again and its current question is shown with "You went on in another tab. Here is where you are." **A changed pool** (an update between two visits): a stored item id that no longer exists drops the run with one line and draws again.

**Ctrl+C after a pass**, while the engine of the first core question loads: the result has been spoken by then, the header shows the open tier, and `GHOST>` is empty.

**E73.** *Accept:* one test per row; reload at question 5 shows the same item id and option order; two pages of one browser for the tab rules, among them: both show question 5, A answers, B answers; `a` has 5 entries, and B shows question 6.

### 7.3 What cannot be hidden

This is a static site with no server, so the exam is a self-check, not proof. The pool and its answers are in `beginner-bundle.js`, the running result is in `ghost.exam.v1`, and anyone can edit `ghost.beg.v1` or build a share code. `help` says so plainly: "The exam is for you: nobody else checks it."

**E74.** What the page does guarantee: while a run is active, no `ok` flag, `why`, accepted answer, group or score is in the DOM, the terminal, `#sr-live`, `export`, `share`, `stats`, `debrief` or the KPIs, except what the learner typed. *Accept:* a test walks an exam with a wrong answer at every step and searches the page HTML, the terminal buffer and the live messages for each item's `why` texts, and for typed answers that are not part of the item's own text.

## 8. Storage, export, share

### 8.1 Keys

All reads and writes go through `PromoStore`. Every read validates; every write is read-modify-write from storage.

| Key | Shape | Caps | `reset` | `import` |
|---|---|---|---|---|
| `ghost.beg.v1` | `{v:1, n:1?, t:{cpp:{d:[1,3], r:[1], i:{"3":{w:2,h:1,s:1}}, x:{n:4,b:9,at:ms,p:ms,l:[ids],g:[groups]}, c:1?}}}` | 32,768 characters; `d` 1-10; `r` 1-4; `w` 99, `h` 3, `n` 999; `l` 12 ids; `g` 12; 16 tracks | cleared | section 8.2 |
| `ghost.exam.v1` | `{v:1, id, track, seed, q:[12 ids], a:[0, 1 or 2, ...], t0}`; 1 right, 0 wrong, 2 skipped | 2,048 characters; one run per browser | cleared | cleared |
| `ghost.book.v1` | reading progress, position, bookmarks, checkpoints; fields are READER.md's | `v:1`, 65,536 characters, ids `[a-z0-9.-]{1,60}`, 200 sections per book, 50 bookmarks | cleared | kept (device history, like `ghost.daily.v1`) |
| `ghost.gloss.v1` | `{v:1, t:{cpp:["variable", ...]}}`, distinct terms looked up, oldest first | 65,536 characters, 400 terms per track; a write that would go over drops the oldest terms of the longest list first, so a value we wrote is never too big to read | cleared | kept |

Fields of `ghost.beg.v1`: `d` done items; `r` read pages; `i` per item misses, hint level and shown; `x` exam attempts, best score, last time, time passed (0 if not), last item ids, groups missed; `c` clearing record shown; top-level `n` "New in v5.0" line shown.

**E75, validation.** Not an object, another `v`, or over the cap: read as empty. A bad entry is dropped alone. `d` and `r` keep integers in range, sorted and unique. A count over its cap is the cap, so a later release may raise one. "Passed" needs `x.p > 0`. Unknown tracks are carried when the key is track-shaped and the value validates. Parsed results are cached by the raw text, so repeated reads in one render parse once.

**Merging.** Within one write, `d` and `r` are unions and `p` keeps the first time, so two v5 tabs do not undo each other. Only reset, and an import that carries BEG data, remove entries.

**Older tabs.** v4.5 and earlier never read or write these keys, so no mirror or writer marker is needed. Two known limits, pinned in tests: a reset in a v4.5 tab leaves BEG progress in place, which is harmless; and a core question answered in a v4.5 tab makes the track `skipped` in v5, which is correct under C3.

### 8.2 Export and JSON import

**E76.** `exportJson` adds `beginner: {v:1, t:{cpp:{d:[...], p:1}}}` when there is any. It never includes the exam run, `i`, `n`, `l` or `g`.

- `importJson` with a valid `beginner` field replaces each track's whole record: `d` and the pass flag come from the file (`p` becomes the import time), pages, misses and exam counts go, and `c` is set for a cleared track, so no old clearing record is shown later. `n` stays, and so does a track this page does not know unless the file names it. The same for GT2.
- An invalid field fails the import with the shape message and changes nothing.
- Since v4.5.0 `importJson` keeps the completions of a track that a file does not name (a v4.4 file has no `hip` key) (every export names Python and SQL; a file without them, such as `completed: {}`, clears the six v4.3 tracks) and returns the tracks it replaced; `_doImport` prints a line about the kept ones. The BEG line comes after it.
- **No `beginner` field** (every file from v4.5 or earlier): this device's BEG progress is kept, with the line "Absolute Beginner progress on this device kept." when there is any.
- Older releases drop the field. Checked by running `_normalize` of v4.2.0, v4.3.0, v4.3.1, v4.4.0 and d6ea028 on such a file: each returns only its own five fields.

### 8.3 Share code

**GT2 layout**, 67 bytes, **90 characters** after `GT2-` (94 in all):

| Bytes | Content |
|---|---|
| 0 | 2 |
| 1 | active track, as GT1 |
| 2-3, 4-5 | core set tag and N = 350, as GT1 |
| 6-49 | the core bitset, **same bit positions as GT1** |
| 50-51 | BEG set tag: low 16 bits of CRC-32 over the 77 names of the bits, joined with commas: `py_beg_01` to `py_beg_10`, `py_beg_exam`, `sql_beg_01`, ... |
| 52 | B = 77 |
| 53-62 | BEG bitset: per track in `TRACKS` order, items 1-10 then "exam passed"; 3 zero pad bits |
| 63-66 | CRC-32 |

**Encoder.** With all 77 BEG bits zero, write GT1, byte-identical to v4.5.0. Otherwise GT2. `skipped` is not encoded; the core bits imply it.

**Decoder.** The version picks the table set, then the body length, as `tables()` does now.

| Code | Read as | Effect on BEG |
|---|---|---|
| GT1, 47 characters | `LEGACY_4`, 200 questions | device's BEG kept |
| GT1, 64 characters | `LEGACY_6`, 300 | kept |
| GT1, 72 characters | current table, 350 | kept |
| GT2, 90 characters | current table and 77 BEG bits | replaced, as in 8.2; `p` = import time when the bit is set |

All existing checks (canonical form, CRC, counts, set tags, pad bits, no echo of the input) apply to both sections. A GT2 code with no BEG bit set is refused: the encoder never writes one. The version error becomes "this page reads GT1 and GT2 codes" (other texts: E52). `MAX_LEN` stays 160. The import message adds "Absolute Beginner: 14 items, 2 tracks tested out" or the "kept" line; `cmdShare` prints the same.

**An older release given a GT2 code.** Checked by running each release's own `ShareCode`: v4.2.0, v4.3.0, v4.3.1, v4.4.0 and d6ea028 all recognise it as a code and refuse it with "share code version is not supported here (this page reads GT1 codes)", changing nothing. The same content sent as a longer GT1 code makes d6ea028 say "72 characters expected after GT1-, got 90 (cut off, or extra characters?)", which is why it is not used.

**E78.** *Accept:* round trip of 1,000 random states; the 47, 64 and 72-character fixtures; every single-character change of a GT2 code refused (but `g` and `t` in the prefix, which ignores case: the same code); output for a state without BEG data equals the v4.5.0 fixture byte for byte.

## 9. Achievements

**E79.** Six new entries, appended after the present 21 (27 in all; `Achievements.MAX` is 64). None of the 21 changes. BEG answers do not run `Achievements.evaluate` and do not touch `streak` (E26), so `streak_10`, `first_clear`, `tier_no_hints` and `tier_first_try` stay core-only. The other way round, a core grade never awards one of the six (`own`): the tier, the exam and the reader do, and `derive` adds what is proven at boot, once more when `beginner-bundle.js` is there (`chapter_done` and `bookworm` need its question index), and after an import. The panel, the chip and `achievements` list one of the six only when it can be earned on this page (the first two: `BEG_TRACKS` is not empty; the book's four: `BOOKS_ON` is not empty; `build.py` lists there each track whose book is written and `final`, and with an empty list nothing of the reader can be seen or reached) or is already earned, so an unfinished tier or book is not advertised.

| id | Label | Exact condition | Checked | `derive` |
|---|---|---|---|---|
| `tested_out` | Tested out | `x.p > 0` for any track | end of an exam | yes: carried by a code or JSON |
| `basic_training` | From zero | `d` holds 1-10 for any track | the 10th item | yes |
| `first_page` | First page | the reader has shown a section of a book that exists; the message of a book that is not ready does not count | on open | yes, from `ghost.book.v1` |
| `chapter_done` | Chapter done | every checkpoint of one chapter answered right | last checkpoint | yes |
| `bookworm` | Bookworm | every chapter of one book done | last checkpoint | yes |
| `lexicon` | Lexicon | 25 distinct terms in `ghost.gloss.v1`, all tracks together. A term counts when its card or `glossary <term>` output is shown; the index list does not | on lookup | yes |

Award with `into`, so the notice rides in the step's one live message. Older tabs carry the new ids unchanged. *Accept:* the registry holds 27, and the panel 21 while nothing is switched on, 23 with a tier, 27 with the reader too; each entry has one test just below and one at its threshold.

## 10. build.py, files, service worker, size

**E80, outputs.**

| Output | From | Loaded |
|---|---|---|
| `beginner-bundle.js` (`window.BEGINNER_BUNDLE = ...`) | `src/content/beginner/`, all tracks with files; pages rendered to ANSI and HTML; the question index of E84 | async `<script>` after `content-bundle.js` |
| `book-reader.js` | `src/book-reader.js`, without its comment lines (READER.md R2) | on the first `book`, `glossary` page or term card |
| `book-reader.css`, `book-work.js` | written by hand in the repository root | on the first `book`, `glossary` page or term card |
| `books/book-<track>.json` | `src/content/books/<track>/` | `fetch` with the reader |
| `books/glossary-<track>.json` | `src/content/glossary/<track>/*.md` | `fetch` on the first `glossary <term>`, glossary page or term card |
| `index.html` | template, with `BEG_TRACKS` filled from `index.json` | |

The bundle is `{"v":1, "tracks":{"cpp":{"groups", "pages", "items", "exam"}}, "books":{...}}`. A page is `{id, before, title, concepts, ansi, html}`. Items ship as written, without `assumes`, `run` and `proof`, which only the gates read. A track whose shape is broken is left out.

`connect-src 'self'` and `script-src 'self'` already allow these, so the CSP does not change. File names must be unique by last path segment: `versionedKey` in `sw.js` matches on it, so `book/cpp.json` and `glossary/cpp.json` would collide.

**E81, hashes.** `ASSET_V` gains `beginner`, `reader`, `readercss`, and one entry per book and per glossary (template default, `stamp_output`, the `sw.js` registration query, `VERSIONED` in `sw.js`). `beginner` came in chunk 1; each other key comes with its file, and `check_template_tokens` fails when the template and `build.py` disagree about the keys. The hash of a book or glossary that is not built is empty. `check_template_tokens` learns the `BEG_TRACKS` and `BOOKS_ON` markers. `VERSIONED_WORKERS` gains the reader's two. CI's rebuild step adds `beginner-bundle.js`, `book-reader.js` and `books/` to its `git diff --exit-code` list.

**E82, offline.** `beginner-bundle.js` is stored at install too, but in its own list, `PRECACHE_OPTIONAL`: each file there is added by itself, and the install waits for it at most 5 s, so one that fails or hangs costs nothing but itself (`tests/lib/sw_selfcheck.mjs`). `versionedFirst` stores it on a later visit. The page itself (`networkFirst`): the stored copy of the same address answers when the network does not within 4 s or answers with an error; offline any address gets the app; and only a whole page with our CSP tag is stored, so a sign-in page or half a download never replaces it. The reader's two files, books and glossaries are cached by `versionedFirst` when first opened (without the `&r=<n>` of a second try, READER.md R46), because `cache.addAll` fails the whole install on one bad file and there are seven books. A new worker takes the stored copies of these files over from the cache of the last release, and drops one only when its new version is stored: until then the old text answers offline. Nothing is stored unless it is the right file: `?v=` is the start of the SHA-256 of the text, and the worker compares it before it stores (vendored files: the SHA-384 in its list), so a sign-in page, the notice of a filter, an error in JSON or half a file never becomes the stored copy, whatever its type. The page still gets such an answer, with `Cache-Control: no-store`, or the memory of the tab would serve it again after a reload. An older copy that answers offline under the address of the new version gets the same header, for the same reason: Edge went on with the old reader online, reload after reload. A first visit that goes straight to the address of a book loads its files before there is a worker: when the worker takes over, the page asks once more for what it has loaded, and for nothing else (`BookHost.store`), and it is stored. Opening an uncached book offline says "Connect once to download this book".

`activate` in `sw.js` deletes every other cache, after it has taken over the copies above. When `ghost.book.v1` shows that a book was read, the page fetches the new versions 8 s after a visit begins: `book-reader.js`, `book-reader.css`, and the book and glossary of the last track read. Who only looked words up (`ghost.gloss.v1`) downloads no book that way. *Accept:* open the book, install a build with another `CACHE` name and another version of the book, load once online for less than 8 s, go offline: the old book opens. The same with only a glossary used, after 8 s. After 8 s online with a book record, the new version opens offline.

**E87, glossaries of the other six tracks.** About 16 entries per track in `src/content/glossary/<track>/beg.md`: one per concept its beginner tier teaches, folded as aliases where two belong together. Fields and lints as for C++ (B20-B28), except that `section` holds the BEG item or page that explains it (`sql_beg_02`, `sql_beg_r1`). The lane that writes a track's tier writes its glossary (README chunks 5-8). A track in `ready` without a glossary fails B28. *Accept:* B28's coverage over that track's beginner concepts; `glossary row` in SQL prints the entry.

**E77, lints.** `--check` fails on each; `tests/beginner_guards.py` breaks one of each and expects red.

1. Shapes of 4.1 and 4.2: unknown keys (in `q`, `q.assertion` and `q.ctx` too: `BEG_WRITE_KEYS` holds the fields of each track's bank), ids and order, 10 items, 2-4 pages, option and blank counts, `answer` in range, the reasons that 4.1 requires and none that it forbids on exam items. Choices that typing cannot name are errors: two option texts that differ only in spaces; an option of one letter, unless `fixed` puts it at its own letter; the same token twice; a token that is the number of another piece.
2. Item progress: item 10 and no other is `write` (C1, L-9), 1 to 3 `type_along`, at least 4 formats used (L-1).
3. Exam pool: the counts of L-40, and every group's concepts taught in the tier. `guided_qa.mjs` runs `drawExam` over 200 seeds against 7.1.
4. E66 on every target and accepted answer: `build.py` checks the text of each line, and that no typed answer holds a character that device folding replaces (5.1), such as a long dash or a curly quote. `tests/lib/guided_selfcheck.mjs`, run by `beginner_guards.py` on the fixture and on every track with files, grades them: `GuidedEngine` must accept every own answer and refuse every wrong one the item lists. It calls `grade` as a static method with `ctx.step` counted from 0, and `problems` on every line an item accepts. It also refuses a `fix` that the token rule reads as a line of the item, and a `coach` pattern that needs over 100 ms on a hostile line of 500 characters (timed in a child process that is stopped after 8 s). `beginner_guards.py` also compares `build.py`'s E66 check with `GuidedEngine.problems` on every line of `guided_qa.mjs`: the two must agree.
5. (`build.py` reads the words from `_tryMetaCommand` itself.) No accepted answer is a command: `accept`, `line` and `expect` are checked against the words of `_tryMetaCommand` plus `next`, `back`, `show`, `exam`, `skip` and `done`, with or without backticks, and none starts with `start ` and a word.
6. A name the learner **declares** in a BEG or exam item (the variable, function or kernel name) is not one that a core key of the same track declares. The SQL schema's names, the names a prompt gives as already there, and the CUDA and HIP built-ins (`blockIdx`, `threadIdx`, `blockDim`, `gridDim`, and `out` as a parameter) are exempt. Checked in `type_along`, `fill_gap` and `write`; parameters do not count. The real leak check is `answer_leak`: no line, filled gap, key or hint passes a core question.
7. Unknown concept ids, `<<qid:...>>` links (pages only; items are plain text) and `read` references; an exam group that names no section of a `final` book of its track (R19). Before `concepts.json` holds the track (chunk 9), an id is known when a page or tier item of the track lists it, so a typing mistake inside the tier itself is found only then. A book reference is checked against the section ids in `book.json`, which has all 60 from build chunk 1, not against the chapters.
8. `index.json`: `ready` lists the tracks whose content is finished; for those 1-7 are errors. For a track not in `ready` they are notices (E85), except 1, which always fails. The chunk that writes a track adds it to `ready`. `open` lists the tracks learners see and must be a subset of `ready`.

Messages carry the rule: `[E77.n]`, or `[L-38]` and `[L-39]` for the voice lints, which follow rule 8 too. Rule 1 includes the limits of L-4 to L-6, L-8, L-10, L-12, L-46 and L-50.

*Accept for the lints:* LEARNING.md's ten `cpp_beg` items, four pages and twelve `cpp_bx` items are committed as `tests/fixtures/beginner/cpp/` in chunk 1 and pass 1, 2, 4, 5, 6 and 7 with no change (3 needs the full pool).

**E83, size budget.** Measured at v4.5.0 with Python's gzip at level 9: `index.html` 1,787,320 bytes (432,595 gzipped), `content-bundle.js` 499,348 (114,772). 1 KB is 1,024 bytes. `SIZE_BUDGETS` in `build.py` holds the rows whose files exist; a chunk that adds a file adds its row. The budgets below are set from estimates; `build.py` enforces them as errors.

| File | Raw | Gzip |
|---|---|---|
| `index.html`, growth over v4.5.0: engine and flow, and the reader's host part (measured after chunk 13: 22 KB / 6.7 KB, history and loading cost more than the 12 / 4 first planned) | 160 KB | 48 KB (80 / 22 at first, 130 / 40 after chunk 2, 160 / 48 after chunk 13, for the audit's prompts and small fixes; that is 11% over v4.5.0. Do not raise it again: trim. After chunk 11 the build leaves the comment lines of `js-worker.js` and `grade-helpers.js` out of the page, and the long note on the progress mirror moved to `docs/PROGRESS-MIRROR.md`) |
| `beginner-bundle.js` (7 tracks by 46 items and up to 4 pages; the index of E84) | 420 KB | 110 KB |
| `book-reader.js`, without the comments of its source | 108 KB (100 before the tables and the words of the other six books) | 34 KB |
| `book-reader.css` | 32 KB | 9 KB |
| `book-work.js`, with its comments (READER.md 8.4). 26 / 9 at first; then a list of earlier code took the place of one slot, and two tabs, files and the words of the page were made safe | 34 KB | 12 KB |
| `books/book-<track>.json`, each (from the two C++ samples: 485 to 540 KB, 120 to 160 KB compressed, for 18,160 words) | 620 KB | 180 KB |
| `books/book-data.json`, `books/book-evals.json` and `books/book-rag.json`, the courses, each: seven chapters in two languages and a guided project | 740 KB | 180 KB |
| `books/glossary-<track>.json`, each (C++: 161 entries; 138 of them took 118 KB, so the first 120 KB were too few for the last chapter) | 145 KB | 35 KB |
| each other `books/glossary-<track>.json` | 30 KB | 9 KB |

The first prompt must not wait for any new file. *Accept:* with `beginner-bundle.js` blocked, the prompt appears and `start sql` works for a cleared learner.

## 11. Tests

### 11.1 Files (E90)

| File | Cases | CI job |
|---|---|---|
| `tests/guided_qa.mjs` (new, Node) | a case per rule of 5.1 and row of 5.2; each item's own answers accepted; feedback leak; `drawExam` properties; 20,000 seeded mutations | `test` |
| `tests/redteam_guided.json`, run by `tests/redteam.mjs --track guided` (`tests/lib/redteam_guided.mjs`) | red-team set, floors and mutation property (11.2); its accepts are run by `beginner_gate.py`. `beginner_guards.py` shows each rule red on a broken copy | `test` |
| `tests/beginner_gate.py` (new) | the code is real (11.3) | `test` (python, sql, javascript), `rust`, `cpp`, `cuda`, `hip` |
| `tests/beginner_python.py` (new) | the Python tier by a real CPython: pages and glossary examples run, L-7, L-17 to L-19 and L-48 with the rows of `tests/coach_rows/python.json`; each rule red on a broken copy | `test` |
| `tests/beginner_sql.py` (new) | the same for the SQL tier in sqlite3, with L-23 and the rows of `tests/coach_rows/sql.json`; numbers and names that a text states about the tables are true | `test` |
| `tests/beginner_javascript.mjs` (new) | the same for the JavaScript tier through `src/js-worker.js` and the page's grader, with `tests/coach_rows/javascript.json`; L-7 for its glossary only, since `answer_leak` has the rest | `test` |
| `tests/beginner_rust.py` (new) | the Rust tier: pages and glossary examples compiled and run, L-7 for the glossary, L-17 to L-19 and L-48 with the rows of `tests/coach_rows/rust.json`; a wrong answer to item 10 that rustc accepts needs a reason; each rule red on a broken copy | `rust` |
| `tests/rust_lessons.py` (new) | the Rust tier lessons and third hints: each code block compiles, runs and prints what its comment says; the table of comparison signs; what a lesson says the compiler refuses gives that error; then each rule red on a broken copy | `rust` |
| `tests/cuda_lessons.py` (new) | the CUDA tier lessons and the code in hints: nvcc compiles each piece, the arithmetic in the text is true, what a lesson says nvcc refuses is refused; self-test with broken copies | `rust` |
| `tests/cpp_lessons.py` (new) | the C++ tier lessons and third hints: the code of each section is one program that compiles and runs, each comment is what the program does, what a lesson says the compiler refuses is refused; the table of comparison signs; then each rule red on a broken copy | `cpp` |
| `tests/core_coach.mjs` (new) | LQ1: the coach texts of `cpp_intro_01` to `_04` with the rows of `tests/coach_rows/cpp_core.json`: the answer stays refused, it gets its text, each text is somebody's text; each rule red on a broken copy | `test` |
| `tests/lesson_lexers.mjs` (new) | the seam between the texts and the stricter engines of chunk 11: no code in a lesson, cheatsheet, beginner page or hint of Rust, C++, CUDA or HIP holds a sign that the engine refuses before it compares; broken pieces red | `test` |
| `tests/beginner_cuda.mjs` (new) | the CUDA tier through CudaEngine: L-17 to L-19, L-48 with the rows of `tests/coach_rows/cuda.json`, L-7 for the glossary; each rule red on a broken copy (the rules shared with HIP: `tests/lib/gpu_tier.mjs`) | `test` |
| `tests/beginner_hip.mjs` (new) | the HIP tier through HipEngine: the same rules with `tests/coach_rows/hip.json`, L-23 as LEARNING.md 3.6 says it, no CUDA call in an item, and no text that gives the size of a wave without its GPU | `test` |
| `tests/hip_lessons.py` (new) | the HIP tier lessons and third hints: each HIP block compiles for gfx942, each CUDA block with nvcc, and the numbers in the tables (waves, masks, ranks, shuffles, scans) are worked out again; self-test with broken copies | `hip`, and `cuda` for the CUDA blocks |
| `tests/beginner_tiers.py` (new) | every tier in `ready`: K3 and K4 from what `items.json` says, until `concept_check.py` is hard for the track (L-31): what an item lists in `concepts` does not count as explained, only the pages and the few pieces named in `PIECES`; no word of another track's language, the glossary of a track without a book included; colour tags on each page; a step of `ci.yml` runs `beginner_gate.py` for each track | `test` |
| `tests/concept_check.py` (new) | E64 | `test` |
| `tests/audit_check.py` (new) | E96 and the pins of L-33 for all tracks; for a track in `HARD`: the rows of `AUDIT.md` (L-35, L-36), no reading called closed while a tier has more than 1 of 10 different (L-37), the sentence lengths and the code width of L-47, and each section that a hint names is a header of that lesson; each rule red on a broken copy | `test` |
| `tests/lessons_sql.py`, `tests/lesson_javascript.mjs` (new) | the tier lessons of SQL and JavaScript: each example runs and gives the result written beside it; for SQL also that a prompt names the tables, texts and numbers of its key (L-34); each rule red on a broken copy | `test` |
| `tests/book_gate.py`, `tests/book_bench.py` (new) | BOOK-CPP.md, B50 and 9.2; reads `build.py --dump-book`; `--dry-run` needs no compiler | `cpp`, `rust`, `cuda`, `hip`; `content` with `--dry-run`, all seven tracks |
| `tests/book_guards.py` (new) | each lint of the book, the gate and the leak test on a broken copy of the samples; the real concept map reaches the cards of all seven tracks and the question index (B26, E84) | `content` |
| `tests/reader.mjs` (new) | READER.md section 9 | `test` |
| `tests/beginner_guards.py` (new) | one mutation per lint; notices do not fail; the shipped `open` list, an empty one and one with a track less differ in that list alone (E101; `engine_regress` shows the empty one behaves as v4.5.0) | `content` |
| `tests/answer_leak.mjs` | BEG pages, `code`, `line`, filled gaps, `write` keys, hints and book cells pass no core question of their track; CUDA and HIP also against C++, as today | `content` |
| `tests/answer_keys.mjs` | every `write` item's key grades right in the browser (Chromium, and Firefox with `BROWSER=firefox`) | `test` |
| `tests/page_rows.mjs` | what the pre-release test found, on the page as served; engine_regress runs it in Chromium, CI also in Firefox | `test` |
| `tests/first_steps.mjs` (new) | Checkpoint B on the page as served, nothing switched or replaced by the test: seven tracks from `start` to an answered core question by keyboard, by taps at 375 px and through the exam, with reloads; progress and a GT1 code written by the v4.5.0 page; GT2; offline | `test` |
| `tests/engine_regress.mjs` | flow, exam table, storage, share, gate table E61, keyboard, tap, screen reader, offline | `test` |
| `tests/pattern_qa.mjs` | also reads the cpp, cuda and hip `write` questions from `items.json` | `test`, `hip` |

**E92, fixture.** A fresh browser is now gated, so every existing row that starts a track from empty storage would land in BEG. `tests/lib/beg_seed.mjs` exports a script that marks all tracks as passed; each of the `fresh()` helpers in `engine_regress` and each raw new context runs it. Rows about BEG start from truly empty storage. A passed exam makes `share` write GT2 and `export` add `beginner`, so the rows about GT1 codes and v4.5 files call `__begSeed(false)`; they have core progress, which clears the tier by itself. The same file has `openBeginner(html, tracks)`, the built page with the tier switched on, and `fixtureBundle()`, a `beginner-bundle.js` with the C++ fixture tier (built by `build.py` through `tests/lib/beg_fixture.py`), for tests.

### 11.2 Red-team floors (E93)

The set is written by an agent that sees the items but not the engine. At least 800 cases: 250 accepts and 500 rejects at minimum, and at least 15 per track in `ready` and typed format (`type_along`, `fill_gap`, `predict` with `expect`; `write` is graded by the track's own engine and has the rows of `tests/coach_rows/`). Every typed item has at least one accept and two rejects. Two cases that differ only in the length of a run of spaces count once. A reject case is a wrong answer that the page grades: an input that it only asks again for (an empty gap, a letter or line that is not there) holds nothing and is an error. The 2% of false rejects is counted against the accept cases counted once.

- **False accepts: 0, always.**
- False rejects: listed in `redteam_baseline.json`, at most 2% of the accept cases, and none in `type_along` that differs only in spacing.
- An accept case counts only if `beginner_gate` confirms the filled code gives the same output. The other way round, `beginner_gate --rejects` runs the rejects: one that prints the same carries `"works": true`, and its `reason` says why the task rules it out. CI does that for Python, SQL and JavaScript; for the compiled languages run it by hand when their cases change.
- Mutation property: deleting, doubling, swapping, or changing the case of one token of a non-SQL target is refused, unless the tokens come out the same. Adding spaces at a token border is accepted, and a space inside a token is refused. The runner tries this on every typed item in `ready`: each target line, each accepted text of a gap, and each typed `predict` answer, letter by letter. SQL counts too, where only the capitals outside quote marks are free.

### 11.3 Code gate (E94)

For every item with `run`: build `pre + code + post`, run it (CPython, Node 22, sqlite3 with the site's seed, `rustc`, `g++`), and compare stdout with `run.stdout`, which must equal `expect`. No wrong option of a `predict` may be the output. Where the right option says it in words, the gate lists the item for a reader (LEARNING.md 2.2). A final newline counts in C++; the one that Python's `print` adds need not be in `run.stdout`.

`tests/beginner_gate.py` starts with a self-test of right and broken items. It has runners for C++, Python, SQL, JavaScript (`node` in sloppy mode, like the page's worker), Rust, CUDA and HIP; the chunk that writes another track adds its runner to `RUNNERS`, and a track in `ready` without one fails.

- SQL: the tables are the site's own and those drawn in `code` or `run.pre`. The answer counts as stdout: one line per row, values joined with ` | `, NULL as `NULL`. For a question about a number, `.count` in `run.pre` prints how many rows the answer has and `.columns` how many columns.
- Rust runs with rustc, edition 2024, in the job `rust` (Compiler Explorer with `--godbolt`). Its warnings do not count: a tier line leaves boxes unused. The newline that `println!` adds need not be in `run.stdout`.
- `fill_gap`: every accepted combination runs and gives the same output.
- `choose` with `"stops": true`: the right option alone fails, each other option alone runs.
- `spot_mistake`: the code as shown, without `post`, must fail to build, with the first message about the marked line or the one below, or give the wrong output. It must be right with `fix`.
- CUDA: nvcc compiles every program, the kernel and the launch on the pages, and every glossary example. There is no GPU, so g++ then runs the same lines on the CPU: `__global__` is nothing, a launch is one call per thread, block after block. That checks `run.stdout`, `expect` and the wrong options. An item may not depend on the order of the threads. A question in words has its whole program in `run.pre`.
- HIP: the same with `amdclang++` in the job `hip` (Compiler Explorer with `--godbolt`) and the flags of `cpp_compile_gate.py --track hip`, so for gfx942 and for host and device code. The kernel of page 2 and the index code of page 4 are compiled too, and the place that page 4 works out is compared with that code. The CPU knows no waves: a question on their size (`hip_beg_09`, `hip_bx_26`) has a `proof` only.
- CUDA and HIP have no GPU in CI, so their `predict` items, and a `spot_mistake` whose wrong line compiles (`hip_beg_07`), carry `proof`, a one-line reason a second reviewer signs. Without `proof`, a `spot_mistake` must fail to compile.
- C++, CUDA and HIP `write` items are passed to `cpp_compile_gate.py --bank`.

### 11.4 Every PR (E95)

All existing jobs green; no red-team floor lowered; `git diff` clean after a rebuild.

## 12. Build rules

The chunks, their files, estimates and checkpoints are [README.md](README.md) sections 4 and 5. `BEG_TRACKS` stayed `[]` until the last audit chunk (11), so a half-built tier was never visible.

**Template regions** (no two open lanes share one):

| Region | Content |
|---|---|
| G | the GuidedEngine block |
| B1, B2 | inside `BEGINNER_BEGIN/END`: B1 helpers, `BegLog`, `ExamRun`; B2 `BeginnerFlow`, guided bar and card |
| H | the one-line hooks of section 2 in existing code |
| S | `ShareCode` and `GameState` import and export |
| C | CSS and markup for BEG |
| R | `READER_BEGIN/END`: the reader's host part (the reader itself is `book-reader.js` and `.css`) |
| Q | `QUESTIONS` prompts and hints |

**E96, audit limits.** Audit lanes may change prompts, hints and lessons but never an id, an order or a tier: `ShareCode`'s set tag is computed from the ordered ids. A new pin, `tests/core_ids.sha256`, checks them (`tests/audit_check.py`, which also pins the keys: LEARNING.md L-33). The one new field a core question may get is `coach`, on `cpp_intro_01` to `_04` (LQ1): `build.py` lints it as in a beginner item (`CORE_COACHED`), and `_gradeInput` puts the first text that fits in the place of the grader's detail. A move under F5's last resort stops the lane and goes to the integrator.

## 13. Release and rollback

The checklist (E100) and the rollback rule (E101) are [README.md](README.md) section 6.

## 14. Open questions, with the default used

| # | Question | Default |
|---|---|---|
| Q1 | Should learners with progress in any track skip BEG in the others? | No (C3 is per track); the exam is one word away |
| Q2 | Do BEG answers count in 7 and 30-day accuracy? | No; time does |
| Q3 | Are BEG items in spaced review? | Not in v5.0.0; per-item misses are stored, so it can be added |
| Q4 | `write` items in exams? | No (section 1) |
| Q5 | How long does a paused exam last? | No limit |
| Q6 | How many misses before `show`? | 2 |
| Q7 | Are signed `proof` lines enough for CUDA and HIP `predict` and `spot_mistake` items? | Yes, with a second reviewer; prefer items whose output does not depend on thread order |

## 15. Risks

| Risk | Likelihood | Impact | Answer |
|---|---|---|---|
| A way into core questions bypasses the gate | Medium | A beginner lands in Introductory and BEG shows "skipped" | One rule (E2) and the table test E61 |
| The fixture change E92 hides a real regression | Medium | High | Rows about new learners never use the seed; the `engine_regress` diff is reviewed line by line at Checkpoint A |
| A guided item refuses a right answer | High at first | High: beginners blame themselves | Token rule, code gate on every accepted answer, red-team set, `show` after 2 misses |
| Beginner text drifts into jargon | High | High | `assumes` on every item, `concept_check`, and a reviewer briefed to know nothing |
| Template merge conflicts | Medium | Medium | Named regions; the hooks land in one chunk only |
| v4.5.0 fixes move cited code | Certain | Low | Names, not lines; chunk 1 re-runs the section 2 greps and updates the tables |
