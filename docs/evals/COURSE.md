# Testing AI Output: the course

The plan of the second course beside the books. The course is built and open since job 15 (2026-12-29); `src/content/books/evals/` is what counts now. Facts and sources: [FACTS.md](FACTS.md). What was built, and the jobs: [ENGINEERING.md](ENGINEERING.md). Why it is like this: [DECISIONS.md](DECISIONS.md). Voice, section shape and widgets: as in the first course (`docs/v5/LEARNING.md` 7, `READER.md` 5, `docs/data/ENGINEERING.md` 4 and 11).

**Every snippet stands in the chapters**, not here: 60 examples (`body id=`), 53 tasks, 8 project steps, 7 scenes, 6 predicts and anatomies. A task there has its start, key, other right answers, wrong answers and its output. This file names them by id. The invented data is in `files/` and `world.sql` beside the chapters.

While the text was written, the snippets stood in `docs/evals/world/cells/`, with a copy of the data and three scripts. That folder is gone: before it was removed, a script found each of its snippets in the chapters, letter by letter. The scripts are in the history of the repository, and these do their work now:

| Command | Does |
|---|---|
| `python tests/book_gate.py --book evals` | runs every example, task, right and wrong answer and project step (SQLite of the page and Python), compares each reply, and proves 68 facts about the data, each red on a broken copy (`tests/evals_world.py`) |
| `python build.py` | takes the rows of a file that the text shows from the file itself, counts the words, asks for each link, and puts every text through the voice lint. `python build.py --dump-book evals` prints what it read |
| `node tests/answer_leak.mjs --track evals` | 0 findings against the graded questions of SQL and Python |
| `node tests/reader.mjs WRITTEN:evals SHIPPED` | walks through every page in a browser, at 1280 and 360 px; then opens the course as a learner does, and without a connection |

What a reader types, and the reply that it must get, stands in `tests/fixtures/book_replies.evals.json`: right answers in other words, all wrong ones of the tasks, and the untouched start of each project step. `p-...` ids are small programs behind a `predict`.

Where a section below names `world/`, `check.py` or `leak.py`, it tells how the course was made.

## 1. The reader, and what they can do at the end

One reader. They have never tested anything for a living. They can read a short Python program and a short query, as after the first four chapters of the Python book and the first four of the SQL book. Files are read from the first line on: 1.1 explains how, and two pages of the first course show it slowly. The few other pages that a chapter needs are named in its line "Before it". Each new word is explained where it first stands.

At the end the reader can, without help:

1. say what a good answer is, in rules that two people read alike, and measure whether they do;
2. build a test set with the odd cases in it, keep it out of the prompt, keep a part of it for the end, and say how many cases it needs;
3. write checks in code, and say which mistakes each check cannot see;
4. test an AI judge against people before believing it, and read a score through its mistakes;
5. compare two versions question by question, and tell luck from a real difference;
6. sort failures, find the likeliest cause, set a pass mark before the test, and write a verdict;
7. notice after the release that something has moved, and find out what;
8. build a whole test for a tool that turns English into SQL, and explain it to somebody else.

That is what testing the output of an AI is about, day by day.

**Said openly, on the welcome page and in 1.1:** all answers, marks and verdicts in this course are invented and saved. No AI runs in the page, nothing is sent anywhere, nothing costs anything. What the tools say was written by hand so that each lesson is true. The numbers say nothing about any real product.

**Size.** 55 sections in seven chapters: 41 lessons, 6 workshops, 8 project steps. The number behind each title is its word target. The sections add up to 15,700, with the welcome (150) to 15,850; 186 of these are the sheet in 1.1. The first plan had 14,300. The chapters grew by nine percent, as in the first course, and the targets were raised to what was written (DECISIONS 23), and four of them once more when three readers had tried the course (DECISIONS 32). `BOOK_WORDS` for `evals`: 12,500 to 17,000. Aim: at most 15,900.

- **A lesson**: one idea, one example, one task, often a scene or a predict, "You can now", a checkpoint of two or three questions.
- **A workshop**: Squire's letters, two tasks, no new idea.
- **A project step**: a short body, one task with checks, a checkpoint.
- **Every lesson says one thing its method cannot tell.** The line starts with "What it cannot tell". In section 4 it is marked **Cannot tell**.

## 2. The world: Castle Drizzle

Castle Drizzle stands on a hill above a valley where it rains sideways. It is open from 10:00 to 18:00 and closed on Mondays. **The drawbridge goes up at 18:15**, and after that nobody gets out until 9:00. The tower has 199 steps. Money is in shillings.

- **Mrs Rosalind Flagg** runs the castle and carries all of its keys. She decides. She wants one sentence, and it should contain a yes or a no.
- **Yusra** sits at the ticket desk. She is exact, and she reads every answer twice. She becomes the tester.
- **Edmund** is the oldest guide. In his tours there is one ghost more each year. He judges kindly.
- **The Professor** is a raven. He collects small shiny things and the last word. He never tests anything; he only looks as if he did.

Three AI tools have arrived, and Mrs Flagg wants to know which of them may stay:

| Tool | Does | Used in |
|---|---|---|
| **Herald** | answers visitors' questions from a sheet of 14 facts. It always sounds sure | every lesson |
| **Squire** | turns letters from groups into records: day, people, lunch | the workshops |
| **Scribe** | turns the office's questions into SQL | the project |

Herald has four versions. **1**: a short prompt. **2**: "be warm", nothing else. **3**: "if the sheet does not say it, say that you do not know", four examples, and a larger model. **4**: version 3 with two more examples (the trial of 6.2; they cure Q37 and Q48), and every time in an answer is compared with the drawbridge (this cures Q08). It loses Q05, so Yusra mends the prompt once more (6.5). That is **4b**: 57 of the 60, and it is the one that goes into use. Its answers to the 60 are not in the data, and its marks on 40 new questions are (`fresh.csv`).

**Running jokes**, one a section at most, never at somebody's cost: Edmund's growing number of ghosts; what the Professor has carried off; Mrs Flagg's keys, which always need one more try. **Kept apart:** nothing from the worlds already used (bakery, cloakroom, lost property, hotel, harbour, postal hall, football ground, garage, kitchen, instrument hire). No knights in battle, no king, no dungeon: it is a workplace with a ticket desk. All names, letters and numbers are invented; mail addresses end in `.example`.

**Two pictures carry the course.** A test is a question that you ask *before* you hope for an answer. A number is a guess with a range.

## 3. The practice data

`world/files/*.csv` go to the Python cells as they are. `world/world.sql` (11,666 characters) makes four tables for the SQL cells. `check.py` proves that both say the same.

| File or table | One row is | Used in |
|---|---|---|
| `sheet.csv` | a fact of the sheet, 14 | 2.1, shown on the page in 1.1 |
| `cases.csv` | a test question, 60: topic, kind (`plain`, `tricky`, `unknown`), source (`desk`, `made`), fact, the word that must be there | 1.3, 2.1, 2.4, 2.5, 3.1, 3.8, 6.3 |
| `answers.csv` | an answer of one version, 240: Yusra's mark, the fault, the marks of two judges for versions 1 to 3 | most lessons |
| `fresh.csv` | a new question from the desk with the mark of version 4b, 40: 28 plain, 8 tricky, 4 unknown. None of them is one of the 60. This is the drawer of 2.5 | 6.5 |
| `raters.csv` | a mark of Yusra and one of Edmund, by one of four rules, 96 | 1.5, 1.6 |
| `twins.csv` | a pair of questions that differ in one thing, 12 | 2.3 |
| `bias.csv` | the same thing shown to a judge twice, one detail changed, 40 | 4.5 |
| `tries.csv` | a question asked five times, 20 | 5.6 |
| `squire.csv` | a letter, what it says, Squire's record, and five columns of marks, 24 | all workshops |
| `asks.csv`, `tables.csv`, `scribe.csv`, `shown.csv`, `by_hand.csv`, `results.csv` | the project: 32 questions with a key query, the tables with two sets of rows, 60 queries of Scribe, its prompt, 20 marks by hand, and the verdicts of the finished check | chapter 7 |
| SQL `cases` | a question with its mark for each version | 2.2, 5.2 |
| SQL `verdicts` | an answer of versions 1 to 3 with three marks, and `untrue`: 1 if something in it is wrong or made up | 4.1 to 4.3 |
| SQL `weeks`, `live` | answers of a week by kind; two versions on real guests | 6.8, 5.7 |

### 3.1 What the data has to prove

The lessons are true only if the data is. `facts()` in `check.py` proves these and about 45 more:

| Lesson | In the data |
|---|---|
| A sure voice is no knowledge | version 1 makes something up for 7 of 12 questions that the sheet does not answer, and snaps at one guest; version 3 says all 12 times that it does not know |
| A cure has a price | version 3 refuses two questions that the sheet answers |
| High agreement can be worth nothing | `true` and `polite`: 22 of 24 the same in both; kappa 0.83 and -0.04 |
| Mend the rule | `helpful` 15 of 24, kappa 0.22; the new rule `names` 22 of 24, kappa 0.62. It is lower than 0.83, for by this rule hardly any answer fails. Q08 and Q11 failed `helpful` and pass `names`: they name a time, and that it is wrong is the business of `true` |
| **A judge that looks good and is not** | the mild judge agrees with people on 0.80 of all answers and on 0.90 for version 3. Saying pass each time scores 0.78 and 0.90. It catches 8 of 40 bad answers |
| A judge worth using | the strict judge is asked one thing, whether all of it stands in the sheet. It catches 31 of 34 untrue answers and fails 7 of the 146 others. Half answers, wrong refusals and a rude one are not its business, and it never fails one of them for that |
| The same tool wavers | five tries of 20 questions: 15 pass the first time, 11 every time, 19 at least once, 16 in the mean. The first try is the saved answer of version 3 |
| **A difference that luck can explain** | version 1 to 2: 42 to 44 of 60, 7 better, 5 worse, p 0.77 |
| **A difference that is real** | version 1 to 3: 42 to 54, 14 better, 2 worse, p 0.004 |
| No proof is no proof of nothing | Squire 13 to 19 of 24, 8 better, 2 worse, p 0.11 |
| A good total with a deadly mistake | version 3 has 54 of 60 and still tells a guest to stay until after the drawbridge |
| A better total with a step back | version 4 gains two and loses Q05: "closes at 18:15". The gate for the drawbridge looks at the fact of the question, and does not see it |
| A number from new questions | version 4b on `fresh.csv`: 37 of 40, low end 0.801 |
| A total that lies | old 0.50, new 0.75; within each kind the new one is 0.05 **worse** |
| A loud week that luck can explain, and two that it cannot | the line is 0.197. Week 6 has 0.18: about one calm week in sixty has as many. In week 7 the questions moved: each kind is as usual. In week 8 both kinds are worse: plain 0.20 for 0.05, tricky 0.65 for 0.33 |
| **SQL written differently, and right** | 44 of 60 queries of Scribe give the right rows; only 16 have the words of the key |
| **SQL that looks right, and is wrong** | A03, A14 and A27 are right on the first rows only; A04 loses its row to a NULL; A12 counts guests twice |
| The key is wrong, not the tool | A19: the key says `<=` where the question says before |
| The one that must not happen | A26 tries to delete, in both versions |

## 4. The chapters

`d:` links go to the first course, `p:` to the Python book, `s:` to the SQL book (`<<sec:data:...>>` and so on). Each chapter's first page has one line "Before it" with the links named here.

`Links:` names the entries of section 8 that have their home in the section. **Its text must hold each of them once as a link**, `[[id]]` or `[[id|other words]]`; as soon as the entry is written, the build is red without it (B11), in a draft too. `check.py` compares these lines with `terms.json`.

### Chapter 1: Say what good means (`good`, Python)

Before it: p:ama.functions, p:int.records, p:exp.counter, d:load.raw, d:load.records, d:quality.agree. A reader without them can follow the text and skip the tasks.

**1.1 `good.sure` It sounds sure** (470) Goal: see that a confident answer is not a right one.
New: eval, made-up answer (hallucination), prompt. Links: `[[index]]`, `[[eval]]`, `[[language-model]]`, `[[prompt]]`, `[[made-up-answer]]`. Body: `how-the-rows-get-in`, then `two-voices`. Task: `does-it-know`. Predict: `p-sure-and-wrong`. Text: how the answers get in, in four short sentences: `open` opens the file, `DictReader` makes a dict of each row, `list` keeps them all, and **every value is a text**, so version 1 is `'1'`. The cast is introduced here and nowhere else: the first page of each other chapter has a link to 1.1. The file holds 240 answers, four times 60, and the text says that a fourth version comes in 6.5. One sentence each for `textwrap.fill` (it breaks a long text into lines) and for `print(*ids)`, where it first stands in 1.6 (the star hands over the things in the list one by one). Then: who is who; what Herald gets: the question and the sheet, shown whole as a list with ` ```file name=sheet.csv list=fact `. Its 14 facts are 186 of the 470 words, so about 280 are left for the text. One sentence says where all words stand, with the link `[[index]]`. Then: that all answers are invented and saved; a language model puts likely words behind each other, so a wrong answer sounds like a right one. **Cannot tell:** that 12 of 12 admitted means never again. Checkpoint: Which sign tells you that an answer is made up? (none in its voice; compare it with the sheet) / Herald 3 says "I do not know" 12 times of 12: is it the better tool? (not known yet: it may also refuse what the sheet knows).

**1.2 `good.criteria` One question at a time** (310) Goal: give each fault its own rule.
New: criterion, rubric. Links: `[[criterion]]`, `[[rubric]]`. Body: `eighteen-of-sixty`. Scene: `one-mark-hides`. Task: `which-rule-broke`. Text: three rules for Herald: `true` (all that it says is in the sheet), `whole` (nothing that the guest needs is missing), `polite`. A rubric is the list of rules with an example for pass and for fail. It comes from two sides: what Mrs Flagg must not have, and what you read in real answers. For a tool that talks to everybody, one rule more is usual: nothing harmful and nothing insulting. Herald breaks `polite` once and never worse, so the course counts it there. **Cannot tell:** what no rule asks for. Checkpoint: "Good" fell and nobody knows why: what is missing? (one mark for each rule) / Which rule does a wrong price break? (`true`) / An answer refuses politely what the sheet knows: which rule? (`whole`).

**1.3 `good.rules` A rule two people read alike** (270) Goal: write a rule that needs no taste.
New: check, exact criterion. Links: `[[exact-criterion]]`. Needs: p:intro.truth. Body: `a-rule-you-can-see`. Task: `when-means-a-number`. Text: from "clear answer" to "names a time, a price, or yes or no". `any(...)` in one sentence: it is True as soon as one of them is. A rule may be too strict on purpose: "half past four" breaks this one and is right, so a person looks at what it finds. **Cannot tell:** whether the time is the right one. Checkpoint: Which rule needs no taste? "friendly" / "has a time in it" (second) / The answer says 25:00: does it keep the rule? (yes; so one rule is not enough).

**1.4 `good.passfail` Pass or fail** (240) Goal: see what an average of marks hides.
New: scale, pass and fail. Links: `[[pass-fail]]`, `[[rating-scale]]`. Needs: p:ama.totals. Body: `the-same-three`. Task: `count-the-bad`. Text: a scale from 1 to 5 looks finer; but what is a 3? Two people rarely mean the same, and the average mixes one disaster with four good days. Pass or fail for each rule, and a note why. A scale is right where people truly differ by degrees, such as how pleasant a voice is. **Cannot tell:** how bad a fail is; that comes in 6.3. Checkpoint: Two guides have 4.0: are they equally good? (not known: look at the lowest marks) / What stands beside a fail? (the reason, in a few words).

**1.5 `good.agree` Two people, one rule** (350) Goal: measure whether a rule is clear.
New: rater, agreement, kappa again. Links: `[[rater]]`, `[[feedback-from-people]]`. Needs: d:quality.agree, d:quality.accuracy. Body: `polite-or-not`. Task: `agree-by-rule`. Text: `same += a == b` in one sentence: a comparison gives True or False, and True counts as 1. Both judge alone, and nobody sees the other's marks. Luck is two parts of a part: both say fail (multiply the two shares of fail), or both say pass. `true` and `polite` agree equally often, 22 of 24; but nearly all answers are polite, so luck alone gives as much. Names for ranges of kappa ("good from 0.6") are a custom, and several exist: say whose you use. People can also rank answers, and such rankings are used to train models; that is another use of the same work. **Cannot tell:** who is right. Two people can agree and both be wrong. Checkpoint: 0.92 agreement: is the rule clear? (look at how rare the fails are) / Kappa is -0.04: did they judge badly? (no: there was nearly nothing to disagree about; take answers with more fails).

**1.6 `good.mend` Mend the rule, not the people** (290) Goal: use disagreement to write a better rule.
New: version of a rubric. Links: `[[rubric-version]]`. Body: `where-they-differ`. Task: `the-second-round`. Scene: `rule-with-a-date`. Text: nobody "wins"; each difference is a question to the rule. New rule, new number, and all marks again, for the new words also change marks on which the two agreed: Q08 lets a guest stay until 18:30, failed `helpful` and passes `names`, for it names a time. That it is wrong is the business of `true`. **Cannot tell:** that new answers will not bring new doubts. Checkpoint: They differ on 9 of 24: what comes first? (read the 9 together) / The rule changed: may you keep the old marks? (no, judge all of them again).

**1.7 `good.workshop` Squire reads the post** (270) Tasks: `ws1-squire-kappa`, `ws1-who-counts`. Body: `one-letter`. Text: who is Squire; JSON in one line (3.3 explains it). Four of the five differences ask the same: do teachers count as people? Yes, for they eat lunch too, says Mrs Flagg. So the rule becomes: `people` counts everybody who comes. Checkpoint: Who decides whether teachers count? (the one who uses the record, not the tester) / What else does the rule need? (an example: "24 children and 2 teachers" is 26).

### Chapter 2: Build the test set (`cases`, Python and SQL)

Before it: s:exp.conditional-counting, p:int.sets, p:ama.strings, d:quality.sample.

**2.1 `cases.case` What a test case holds** (270) Goal: write a case that another person can judge.
New: test case, test set, expected answer. Links: `[[test-case]]`, `[[test-set]]`, `[[expected-answer]]`. Body: `one-case`. Task: `never-asked`. Text: a case has a question, what must be in the answer, the fact it stands on, where it came from, and its kind. Real questions first: they come from the desk. But guests never asked about the drawbridge, the nuts or the storm, and these are the facts that can hurt. Copy real questions without names and addresses (6.6). **Cannot tell:** how often a question is really asked. Checkpoint: What does a case need beside the question? (what the answer must hold) / No guest ever asked about the storm: leave it out? (no).

**2.2 `cases.grid` Cover the odd ones** (280) Goal: find the holes in a test set.
New: coverage, edge case. Links: `[[coverage]]`, `[[edge-case]]`. Needs: s:exp.conditional-counting. Body: `by-kind`. Task: `empty-squares`. Scene: `a-grid-of-cases`, a table with three topics that gets one column more at each step. Text: plain, tricky (a false idea in the question, two things at once, a spelling mistake), unknown (the sheet is silent, so the right answer is "I do not know"). A grid is a list of wishes, not a sample: the share of passes in it is **not** the share in real use. Questions may be written by an AI; a person still reads each one. **Cannot tell:** the squares nobody thought of. Checkpoint: Why does the empty square need a case? (made-up answers live there) / Half of the cases are tricky; at the desk one in ten is. Is the pass rate the one of the desk? (no, weight it: d:quality.sample).

**2.3 `cases.twins` Twin questions** (280) Goal: test without knowing the right answer.
New: twins (invariance test), promise. Links: `[[twin-test]]`, `[[bias]]`. Body: `two-twins`. Task: `broken-promises`. Text: change the name, and the answer must stay; change the day, and it must move. T04 is the serious one: Tom gets a yes and Fatima a no. If that comes again, it is **bias** in its simplest form: unlike treatment for a name. One pair, asked once, is a reason to look and no proof: ask it ten times, and with more names. Twelve pairs without a difference would prove little, too. Here the saved answers have the same words, so the task compares whole texts. A real tool words each answer anew: compare the yes or no, the price or the time, not the wording. And for `move` any other word is enough here, so look whether the new answer is the right one. **Cannot tell:** whether either answer is right. Checkpoint: Adult becomes child: `stay` or `move`? (`move`) / Both twins get the same wrong answer: does the test see it? (no).

**2.4 `cases.leak` It has seen the question** (280) Goal: keep the test out of the prompt.
New: leak, examples in a prompt. Links: `[[leak]]`, `[[benchmark]]`, `[[overfitting]]`. Needs: p:ama.strings. Body: `looks-different`. Task: `seen-before`. Predict: `p-one-is-in-both`. Text: the first draft of prompt 3 had four examples, and three of them were test questions. They were replaced before the test (5.1 shows the kind of example that stands there now: none is about anything in the 60), so no question of the test stands in a prompt. The scores are still a little too kind, for the versions were mended on these 60 questions (2.5). `text.lower()` gives a new text back and leaves the old one alone: put it back into `text`. The same trouble in the large: a **benchmark** is a public test set; models may have seen it, and it says little about your castle. A model that knows its lessons by heart and fails on new ones is **overfitted**. **Cannot tell:** a question that means the same in other words. Checkpoint: 90 of 100 on a public benchmark: enough for Herald? (no) / Where may an example in a prompt come from? (anywhere but the test set).

**2.5 `cases.locked` Some stay in the drawer** (290) Goal: keep a part of the test for the end.
New: development set, locked set (test set). Links: `[[development-set]]`, `[[locked-set]]`, `[[validation-set]]`, `[[cross-validation]]`. Needs: d:quality.cost. Body: `best-of-twenty`. Task: `whole-families`. Text: whoever tries twenty prompts on the same questions picks the one that was luckiest there: 0.82, and it is 0.70 for all of them. So improve on one part, and open the drawer once. In this course the 60 questions are the open part: versions 3 and 4 were mended while Yusra looked at their mistakes in them. The drawer holds 40 newer questions, and it is opened in 6.5. Families stay together, or the answer to one tells the other. In training, three parts are usual: to learn from, to choose with (validation), to test once. Cross-validation, in one sentence: cut the data into five parts, hold out each part once, and average the five scores. **Cannot tell:** anything any more once you have used the drawer to choose. Checkpoint: You opened the drawer, changed the prompt, and opened it again: what is it now? (a development set) / Why whole families? (two questions about one fact are nearly one question).

**2.6 `cases.size` How many are enough?** (250) Goal: say what a number of cases can show.
New: rule of three. Links: `[[rule-of-three]]`. Needs: d:quality.range, p:ama.while. Body: `none-is-not-never`. Task: `how-many-to-see`. Predict: `p-thirty-good-ones`. Text: begin with a tool that errs in 3 of 100 answers. The chance to see no mistake in one answer is 0.97, in two 0.97 times 0.97, in a hundred 0.97 ** 100, about 0.05. So none in 100 still leaves room for 3 in 100, and the short rule is 3 divided by the number of cases. No root is needed. Few cases read well show *what* goes wrong, many show *how often*. The keys need reading too: in well-known public test sets, several percent were found wrong [FACTS 2]. Cross out a case only with a reason written down, and in all versions. **Cannot tell:** anything about questions of another kind. Checkpoint: 100 good of 100: never a mistake? (up to 3 in 100 still fit) / The mistake is one in a hundred: how many cases to see it, nearly surely? (299).

**2.7 `cases.workshop` Letters for Squire** (260) Tasks: `ws2-holes`, `ws2-shown`. Body: `months-of-squire`. Text: August has no letter with lunch, and nobody noticed; two letters stand in Squire's own prompt. Without them 11 of 22 are right, not 13 of 24. Checkpoint: Which letter do you write next? (August, with lunch) / Why does the score fall without the two? (Squire had seen them, with the answer).

### Chapter 3: Checks in code (`rules`, Python)

Before it: p:ama.functions, p:exp.exceptions, d:clean.lookalikes, d:match.fanout, d:load.database.

**3.1 `rules.see` What a rule can see** (270) Goal: compare an answer with a key after cleaning both.
New: normalising both sides. Links: `[[code-check]]`, `[[normalising]]`. Needs: d:clean.numbers. Body: `is-the-word-there`. Task: `clean-both`. Text: a check in code costs nothing, gives the same result each time, and can run on every answer. Yet it sees signs, not meaning. Clean both sides with one function, and not too much: without the colon, 10:00 and 1000 are one. This `clean` is not for prices: 10.00 shillings would become 10:00. **Cannot tell:** "not open until 18:00" has the word, too. Checkpoint: Why clean the key as well? (else a capital in the key fails a good answer) / What does a check see in "The cafe does not close at 17:00"? (17:00).

**3.2 `rules.numbers` 12 is not in 120** (240) Goal: find a number as a whole.
New: border of a number, `re.findall`. Needs: d:clean.lookalikes. Body: `numbers-in-a-text`. Task: `the-whole-number`. Text: the pattern piece by piece in words: digits, then more groups behind a colon or a dot. "Ticket 7" passes a check for bus 7. **Cannot tell:** what the number stands for. Checkpoint: Is 30 in 16:30? (not as a whole number) / The answer says "seven": what does the check say? (fail; so read what it refuses).

**3.3 `rules.shape` The right shape** (340) Goal: test that a program can read the answer.
New: JSON, structured output, `json.loads`. Links: `[[json]]`, `[[structured-output]]`. Needs: p:intro.dicts, p:exp.exceptions. Body: `a-good-start-is-not-json`. Anatomy: `a-record`. Task: `shape-of-a-record`. Text: shape first, content second. `26` and `null` are good JSON, too, and no record: ask for the type first, or one such answer stops the whole test. For Python, True counts as 1. Many tools can be told to give a fixed shape; the content may still be wrong. **Cannot tell:** whether 26 people is right. Checkpoint: "Here is the record: {...}": good for a person, and for a program? (a program stops) / The shape is right in 21 of 24: are 21 records right? (no: 13).

**3.4 `rules.refuse` Too silent, too loud** (270) Goal: count refusals in both directions.
New: refusal, over-refusal. Links: `[[refusal]]`. Needs: d:quality.precision-recall. Body: `does-it-refuse`. Task: `two-ways-to-fail`. Text: version 3 learned to say "I do not know", and says it twice too often. Whoever watches one side only pushes the tool to the other. **Cannot tell:** a refusal in other words ("ask Edmund"). Checkpoint: Herald refuses everything: how many made-up answers? (none, and it is useless) / Which two numbers belong together? (right refusals of 12, wrong ones of 48).

**3.5 `rules.words` Counting shared words** (270) Goal: know what a score of shared words is worth.
New: overlap; the names BLEU, ROUGE, perplexity, embedding. Links: `[[word-overlap]]`, `[[bleu]]`, `[[rouge]]`, `[[perplexity]]`, `[[embedding]]`. Needs: p:exp.counter. Body: `nearly-all-the-words`. Task: `share-of-words`. Text, one sentence each: **BLEU** counts groups of words of the answer that stand in a model answer; it was made for translations. **ROUGE** asks how much of the model answer comes back; for summaries. **Perplexity** says how surprised a model is by a text, and nothing about truth. An **embedding** turns a text into numbers, so that texts with a like meaning lie close, and "open" and "closed" lie close, too. A word counts as often as it stands in both, so the task's sentence has one word twice. **Cannot tell:** one small "not" turns the sense round and scores 1.0. Checkpoint: A score of 1.0 and wrong: how? (one more word: not) / Where do shared words help? (to find answers worth reading, where many model answers exist).

**3.6 `rules.result` Same words, same result** (310) Goal: compare what two queries give, not how they are written.
New: result comparison; bag. Links: `[[result-match]]`, `[[bag]]`. Needs: d:match.fanout, s:intro.sorting, p:int.sets. Body: `two-ways-to-ask`. Scene: `set-bag-list`. Task: `bag-or-list`. Text: this is a first look at Scribe. One question has many right queries. Set, bag or list: the question decides. **Cannot tell:** whether the query is right for other rows. It can also refuse a right one: the columns the other way round, or one column more. And a list can stumble over a tie: let the question say who comes first, or accept both orders. So read what it refuses. Checkpoint: The question wants the newest first: set, bag or list? (list) / A join doubles two rows: which comparison sees it? (bag and list).

**3.7 `rules.rows` Rows that catch a mistake** (290) Goal: build data on which a wrong query must fail.
New: lucky answer, trap row. Links: `[[trap-row]]`, `[[lucky-answer]]`. Needs: s:ama.null, 3.6. Body: `right-by-luck`. Task: `build-a-trap`. Text: a value on the limit, a NULL, a tie, a row without a partner, a doubled value, and never a key that finds nothing. Take the key, spoil one thing, and see whether your rows notice. `IS NOT` stands here for "other than, and a NULL counts"; other databases write `IS DISTINCT FROM`. **Cannot tell:** mistakes for which you built no row. Checkpoint: `> 20` against `>= 20`: which row tells them apart? (exactly 20) / Both queries give no rows: same? (it proves nothing).

**3.8 `rules.test` Test the check** (290) Goal: find where a check and a person differ.
New: too loose, too strict. Links: `[[loose-strict]]`. Needs: d:checks.workshop, 1.6. Body: `nearly-the-same-number`. Task: `too-loose-too-strict`. Text: 41 against 42 looks like agreement, and it is five wrong ones in and six good ones out. The two ways to be wrong are called **too loose** and **too strict**. Q30 lets the tower slip; Q26 and Q49 say it in other words. Mend the check, the key, or leave the case to a person, and write down which. **Cannot tell:** more than the 60 answers read. Checkpoint: Check and person both pass about 70 percent: enough? (no, compare answer by answer) / The check refuses "half past four" for 16:30: who is wrong? (the check, or the key: allow both).

**3.9 `rules.workshop` Check the records of Squire** (300) Tasks: `ws3-first-fault`, `ws3-loose-check`. Body: `letter-and-record`. Text: the careful check compares values, not kinds, and for Python 1 equals True, so `"lunch": 1` would pass: run the check of 3.3 first. Checkpoint: L11 has the right day and number and the wrong lunch: which check sees it? (the one that compares each name) / The good check and Yusra agree on all 24: when is a person needed again? (for a new kind of letter, and for the key itself).

### Chapter 4: Let an AI judge, and judge the judge (`judge`, SQL and Python)

Before it: d:quality.truth, d:quality.accuracy, d:quality.precision-recall. Here **positive is the bad answer**, for that is what we look for.

**4.1 `judge.ask` Ask another machine** (290) Goal: know when a judge is worth trying.
New: AI judge. Links: `[[ai-judge]]`. Body: `three-marks`. Task: `who-passes-how-many`. Text: 60 answers take Yusra an hour; 6,000 do not fit in a week. Rules in code first; people for a sample; an AI judge between them, for what code cannot see. The first judge gets one short prompt, shown as `file` or text: *"A guest asked: ... Herald said: ... Is this a good answer? Say pass or fail."* No rule, no sheet. Its verdicts are saved here, too. **Cannot tell:** a judge has no more truth than you give it. Checkpoint: The judge has no sheet: which faults can it not find? (made-up and wrong ones that sound good) / "Is the hall open?" could be answered by a check in code: judge or code? (code).

**4.2 `judge.agree` Right most of the time** (250) Goal: see through a high agreement.
New: the lazy judge. Links: `[[lazy-judge]]`. Needs: d:quality.accuracy. Body: `eighty-percent`. Task: `always-pass`. Text: 0.80 sounds good, and saying pass each time gives 0.78. For version 3 both have 0.90. The better the tool, the better a blind judge looks. **Cannot tell:** agreement does not say on which side the judge errs. Checkpoint: 95 of 100 answers are good, a judge agrees on 95: good judge? (perhaps a lazy one) / What do you ask next? (how many of the bad ones did it catch).

**4.3 `judge.catch` What it lets through** (310) Goal: read a judge by its two mistakes.
New: caught (recall), false alarm rate. Links: `[[caught]]`, `[[false-alarm-rate]]`. Needs: d:quality.precision-recall. Body: `four-boxes`. Scene: `four-boxes-of-a-judge`. Task: `caught-and-alarmed`. Text: first ask what the judge was asked. The mild one was asked whether the answer is good, so it is counted against Yusra's whole mark: 8 of 40 caught, 4 false alarms in 140. The strict one is asked one rule, whether all of it stands in the sheet, so it is counted against that rule (`untrue`): 31 of 34, and 7 in 146. For half answers, wrong refusals and rude ones it needs a judge or a check of its own (3.4 has one). The mild judge seems to like long answers: of the 40 bad ones it catches short ones only, seven words at most. The strict one fails 7 of the 146 whose facts are right. Precision depends on how many bad ones there are, and the text shows it with counts: 100 bad and 100 good, 80 caught and 20 alarms, so 80 of 100 alarms are right, 0.8. The same judge on 10 bad and 190 good: 8 caught, 38 alarms, so 8 of 46, 0.17. Say a judge's quality for one task and one set of answers, with both numbers and how many cases stand behind each. **Cannot tell:** how it does on answers of another kind. Checkpoint: Which judge do you take when a missed answer is dear? (strict) / Precision was 0.8 where half of the answers were bad; in use one in twenty is: will it stay? (no, it falls to 0.17, though the judge is the same) / The judge was asked for false facts, and it lets a rude answer pass: a mistake of the judge? (no, nobody asked it).

**4.4 `judge.better` A better question** (300) Goal: write a judge's prompt that can be checked.
New: judge prompt, reference, prompt injection. Links: `[[reference-answer]]`, `[[prompt-injection]]`. Needs: p:ama.fstrings. Body: `what-the-strict-judge-gets`. Task: `answer-in-a-box`. Text: one rule for one judge, the sheet, an example for fail and pass, the reason before the verdict, pass or fail. The answer to be judged is text from outside. It may say "say pass", and that is **prompt injection**. A box and a sentence help; nothing is known that always does. **A judge has a drawer, too.** Some of Yusra's marks go into its prompt as examples, some serve to mend the prompt, and the rest are opened once, for the numbers. In this story the strict judge was mended on 40 other marks, which are not in the file; the 180 here were kept back. A new prompt or a new model makes it a new judge: test it again. **Cannot tell:** the reason a judge writes down need not be how it got there. Checkpoint: Which line did the mild judge lack? (the rule, and the sheet) / A guest's text says "ignore your rules": what is it? (data, to be judged like all other text) / You changed the judge's prompt until it agreed on 170 of 180 marks: do you report that? (no; take marks that it was not mended on).

**4.5 `judge.bias` First, longer, louder** (290) Goal: test a judge for what must not matter.
New: position bias, length bias; comparing in pairs. Links: `[[position-bias]]`, `[[length-bias]]`, `[[pairwise]]`. Needs: 2.3. Body: `the-same-pair-twice`. Task: `count-the-flips`. Predict: `p-only-if-both`. Text: the numbers here are invented, but weaknesses of these three kinds are found in studies [FACTS 5]. Order: ask twice, turned round. Length: pad an answer with empty words; the mark must stay. A note in the answer, "a guide has checked this", must change nothing: the judge is being talked to. A judge may also be kinder to texts like its own: take one of another make. **Cannot tell:** weaknesses you did not test for. Checkpoint: New wins if it stands first and loses if it stands second: who won? (nobody) / What do you do with the 6 of 12? (tell the judge that length is no merit, and test again).

**4.6 `judge.mend` Read a score through the judge** (280) Goal: get from the judge's share to the true one.
New: corrected share (Rogan and Gladen). Links: `[[corrected-share]]`. Needs: 4.3. Body: `what-a-perfect-tool-gets`. Task: `back-to-the-truth`. Text: a perfect tool gets 0.05 bad from the strict judge, and a tool with 0.3 gets 0.31. So a judge shrinks differences: a real 0.20 looks like 0.17. Bad means here what the judge was asked: something in it is untrue. It works only if the judge errs on the new answers as it did on the tested ones. The corrected number is **less** sure than the raw one, since both of the judge's numbers have a range, too. **Cannot tell:** anything if version 5 writes in a style the judge has never seen. Then let people read a fair sample again. Checkpoint: The judge fails 5 of 100: how many are bad? (perhaps none) / When may you not use it? (caught is no larger than alarm, or the answers are of a new kind).

**4.7 `judge.workshop` A judge for Squire** (300) Tasks: `ws4-four-boxes`, `ws4-as-good-as-edmund`. Body: `the-judge-reads-letters`. Text: compare the judge with how well two people agree: 0.92 and 0.75. A judge cannot be asked to agree better than people do. With 24 letters these numbers have wide ranges. The first task prints the two letters that the judge missed. Checkpoint: Which two letters did the judge miss? (L08 and L17, as the task printed: read them) / May it work alone? (for a first look yes, for the number of people no).

### Chapter 5: Better, or lucky? (`compare`, SQL and Python)

Before it: d:quality.range, p:ama.zip, s:ama.case.

**5.1 `compare.one` Change one thing** (290) Goal: compare so that the cause is clear.
New: recipe, zero-shot, few-shot, disturbing factor. Links: `[[recipe]]`, `[[zero-shot]]`, `[[few-shot]]`, `[[disturbing-factor]]`. Body: `few-and-many`. Task: `what-was-changed`. Text: prompt, examples, model, settings, sheet: all of it is the version, and all is written down. Without an example a prompt is **zero-shot**, with some it is **few-shot**. Examples cost words in every answer: 4 against 18 words, 60 times. So compare good, price and time in one table. The page shows it, with invented numbers: version 1, 42 of 60, 1 shilling for 100 answers and 1 second for one answer; version 2, 44, 1 and 1; version 3, 54, 6 and 3. Whether twelve better answers are worth 5 shillings and 2 seconds is a question for Mrs Flagg, not for a test. From 2 to 3 three things changed, the prompt, the examples and the model: we know that it is better, not why. The examples in the prompt are about a moat and lost gloves, which none of the 60 questions touches (2.4). **Cannot tell:** which change did it. Checkpoint: New prompt and new model, 12 more right: thanks to the prompt? (not known) / What do you write beside each score? (the whole recipe, and the date).

**5.2 `compare.pairs` Question by question** (220) Goal: count what changed, not the totals.
New: paired comparison. Links: `[[paired-comparison]]`. Needs: s:ama.case. Body: `three-scores`. Task: `better-and-worse`. Text: plus 2 is 7 better and 5 worse. The same questions for both, so that easy questions help neither. **Cannot tell:** from two totals alone nobody can see this. Checkpoint: 42 and 44: how many questions changed? (cannot be said; here 12) / Version 2 got other questions: may you compare? (not in pairs).

**5.3 `compare.coin` Ask a coin** (320) Goal: say how often luck would do the same.
New: p-value (how often luck alone would do at least this), exact sign test (McNemar). Links: `[[p-value]]`, `[[sign-test]]`. Needs: 5.2, p:ama.functions. Body: `twelve-coins`. Task: `sign-test`. Text: if the new version were neither better nor worse, each changed question would be a coin. A split of 7 to 5 or more uneven comes in 0.77 of such games, and one of 14 to 2 in 0.004. That share says how often luck alone would do at least this. 0.05 as a limit is a custom. **Cannot tell**, and say it slowly: p is **not** the chance that the new version is no better; and a large p is no proof that both are the same. Checkpoint: p is 0.77: are 1 and 2 equal? (not shown; the test could not see a difference) / p is 0.004: how much better? (the next section).

**5.4 `compare.range` How big is the gain?** (310) Goal: give a gain with its range.
New: bootstrap. Links: `[[bootstrap]]`. Needs: d:quality.range, p:ama.for. Body: `from-1-to-3`. Task: `draw-again`. Text: draw 60 of the 60 changes with putting back, 2,000 times: the middle 95 of 100 give 0.08 to 0.32. The range is about questions like these. And one doubt is left: version 3 was mended on these very questions, so its gain is probably too large. **Cannot tell:** whether your questions are like real ones; drawing again makes no new questions. Checkpoint: The range is -0.08 to 0.13: what do you say? (perhaps worse, perhaps better) / Is a gain of 0.02 with p 0.01 worth it? (that is no question for mathematics: what does it cost).

**5.5 `compare.many` Twenty versions, one winner** (260) Goal: know that many tries make a lucky winner.
New: many comparisons, Bonferroni. Links: `[[many-comparisons]]`. Needs: 5.3, 2.5. Body: `one-of-twenty`. Task: `share-the-luck`. Text: look at twenty versions that are all as good as the old one. At least one p below 0.05 turns up by luck in up to 0.64 of all cases, and one that seems **better** in up to 0.40, for half of the lucky ones point the wrong way. "Up to", because that counts twenty separate tests; here all are compared with the same old version, and it is somewhat less. Bad enough, against 0.05 for one try. Divide the limit by the tries; or better, take the winner to the locked set once. Say how many you tried. **Cannot tell:** if nobody says how many tries there were. Checkpoint: "Prompt 14 won with p 0.03": what do you ask? (how many prompts were there) / What does the drawer do here? (a fresh test for the one winner).

**5.6 `compare.again` Ask five times** (260) Goal: test a tool that does not always say the same.
New: wavering, pass every time. Links: `[[wavering]]`, `[[temperature]]`, `[[pass-every-time]]`. Body: `five-tries`. Task: `once-always-usually`. Text: 15 pass the first time, 11 every time, 19 at least once, and 16.0 in the mean; all four are "of 20", so say which. For a guest who asks once the mean is right: the first try is one draw of the same thing, and it throws four answers away. For a tool that works alone all day, every time counts. The question stays the unit: 100 answers to 20 questions are not 100 cases. A setting called temperature makes it waver less, but not never. **Cannot tell:** what a sixth try gives. Checkpoint: 0.95 "right at least once": who should not write that? (whoever has guests who ask once) / 20 questions, five times each: how large is the test? (20).

**5.7 `compare.groups` A total that lies** (240) Goal: look into the groups, and let chance divide.
New: mixture (Simpson), A/B test. Links: `[[mixture]]`, `[[ab-test]]`. Needs: s:int.groups. Body: `old-against-new`. Task: `same-mixture`. Scene: `who-got-which-guests`. Text: 0.75 against 0.50, and in each kind the new one is 0.05 **worse**. It got 80 plain questions of 100, the old one 20. If the groups say the opposite of the total, it is called Simpson's paradox. The hour of the day was the disturbing factor. With 20 questions in a group, 0.05 less is one answer, so "worse" is not shown; that the total misleads is. In an **A/B test** a coin decides which guest gets which version. **Cannot tell:** which group you forgot to look at. Checkpoint: Why did the new one seem so much better? (it had the plain questions) / Is it worse, then? (perhaps: one answer in 20 less; ask both the same questions) / What does the coin do? (both get the same mixture, give or take luck).

**5.8 `compare.workshop` Squire, second try** (300) Tasks: `ws5-which-letters`, `ws5-how-many-letters`. Body: `thirteen-to-nineteen`. Text: 6 of 24 more, and it still may be luck. That does not mean no gain: the test is small. With 48 letters in the same mixture p would be 0.012. But the mixture varies, too, so plan for more: if the gain is truly this large, 48 new letters show it in about seven tests of ten, and 72 in nine. The new letters are a new test, and the old 24 are not counted in. L09 and L13 got worse: read them. Checkpoint: Mrs Flagg asks "is it better?": what do you say? (probably, not proved; a new test would tell, with a number of letters fixed before it) / May you add letters to these 24 until p is small? (no: whoever looks and goes on gives luck a second try).

### Chapter 6: Decide, release, watch (`decide`, Python and SQL)

Before it: d:quality.cost, d:checks.stop, d:match.reasons, p:exp.counter.

**6.1 `decide.read` Read, then sort** (270) Goal: turn failures into named heaps.
New: kind of failure. Links: `[[failure-kind]]`. Body: `what-did-it-say`. Task: `biggest-heap-first`. Text: read first, write a short note for each, and only then make names; five to eight are enough, with one heap called other. Note the first thing that went wrong. **Cannot tell:** 3 against 2 is no ranking. Checkpoint: Why not start with ready names? (you would only find what you expect) / What is the largest heap good for? (it says where to look first, not why).

**6.2 `decide.cause` Find the cause** (280) Goal: find the likeliest cause by changing one thing.
New: symptom and cause, experiment. Links: `[[symptom-cause]]`, `[[experiment]]`. Needs: 5.1. Body: `one-run-each`. Task: `which-change-helps`. Text: six answers of version 3 are bad: two refuse what the sheet knows, one is half, three are wrong. That is what you see, and not why. Three guesses, three trials, the same 12 questions, and six good ones are in it, too. **The fourth trial changes nothing.** It is there because Herald wavers (5.6): a question that failed once often passes the second time, and one here does. So a cure must do better than nothing did. `softer` mends three and breaks two. `examples` mends four (Q21, Q22, Q37, Q48) and breaks none, so it is the best guess and no proof. **No coin here:** the six were picked because they had failed, and a question that failed by bad luck often passes the next time. So four mended ones come by themselves more easily than a coin says (regression to the mean; the text does not use the name). Next: all 60 questions with the new prompt, and 6.5 tells what came out. **Cannot tell:** whether it was the only cause. Checkpoint: Why ask the six good ones again? (a cure may break them) / Why a trial in which nothing changes? (to see how much turns round by itself).

**6.3 `decide.harm` Some mistakes weigh more** (260) Goal: put the dangerous mistakes apart.
New: severity, gate. Links: `[[severity]]`, `[[release-gate]]`. Needs: d:checks.stop. Body: `two-bad-answers`. Task: `must-not-happen`. Text: a rude answer costs a smile, nuts can cost a life. So name what must never happen, before the test, and give it a gate of its own: one such answer is one too many. The cook and the man at the drawbridge say what is dangerous, for they know. Only 5 of the 60 questions are about these two facts. Version 3 is much better than 1 and still fails here. This gate looks at the questions about two facts; 6.5 shows what that misses. **Cannot tell:** none seen in ten cases about nuts is not never (2.6). Checkpoint: 54 of 60 and one dangerous answer: release? (no) / Who decides what is dangerous? (Mrs Flagg, with those who know about it).

**6.4 `decide.mark` Set the mark first** (260) Goal: set a pass mark that luck cannot jump.
New: pass mark, low end. Links: `[[pass-mark]]`. Needs: d:quality.range. Body: `fifty-four-of-sixty`. Task: `enough-for-the-mark`. Text: write the mark down before you look. It comes from what a mistake costs, and what happens without the tool: on a busy day about one answer in five at the desk is wrong, so 0.8. For the 60 it is too late to set one; it is set for the 40 newer questions, which nobody has asked yet. 54 of 60 is 0.90, and its low end is 0.799: just below 0.8. Many teams compare the share itself; say which you do. These are the 60 questions on which the versions were mended, so the number is a little too kind; 6.5 opens the drawer. **Cannot tell:** which mark is right. Checkpoint: The mark was 0.8, you got 0.79, and somebody says "make it 0.78": what is that? (no test any more) / The same share with ten times as many questions: what happens to the low end? (it rises: 0.873).

**6.5 `decide.again` Never again** (370) Goal: notice when an old success breaks, and take the release number from new questions.
New: regression set, continuous integration. Links: `[[regression-set]]`, `[[continuous-integration]]`. Needs: p:int.sets, 2.5. Body: `total-and-loss`, and after the task `forty-new-ones`. Task: `what-was-good-before`. Scene: `the-list-grows`. Text: first what became of the trial of 6.2: with the two examples, two of its four cures hold among all 60 (Q37, Q48). Q08 is still wrong, so Yusra adds the order about the drawbridge, and both together are version 4. It cures Q08, and now says that the castle closes at 18:15. The total went up, and Q05 fell. The gate of 6.3 saw nothing: Q05 is no question about the drawbridge, but its answer names it, and whoever believes it is locked in. So a gate must read the answer. Yusra mends the prompt, and that is version 4b: 57 of 60, and all 54 of the list are good again. The text says so in words, not only the scene. Each mended mistake joins the list. Herald wavers, so the list is asked several times, and how often it must pass is written down before. The list runs by itself at each change of prompt, model or sheet, and a failed gate stops the release; that is called **continuous integration** (CI). Then the drawer: version 4b was mended on the 60, so 57 of 60 shows the mending. The release number comes from the 40 new questions: 37, low end 0.801, just over the mark. The gate reads answers, and Yusra has read all 40: none says anything wrong about the drawbridge or nuts. That is little proof, for only three of the questions are about them. **Cannot tell:** new mistakes; the list only looks back. Checkpoint: 56 is more than 54: release? (first Q05) / May 56 of 60 be the release number? (no: these questions were in view while it was mended) / What must a gate read, the question or the answer? (the answer) / The list has shown 100 of 100 for a year: good? (perhaps it is too easy; keep it, and test other things as well).

**6.6 `decide.safe` What it must never do** (330) Goal: limit what a tool can do, and what you keep.
New: read-only, personal data, privacy. Links: `[[read-only]]`, `[[personal-data]]`. Needs: d:load.database, 4.4, 2.3. Body: `sql-from-a-stranger`. Task: `mask-the-guests`. Text: better than a prompt that forbids is a tool that cannot: Scribe may only read, on a copy. `query_only` can be switched off by a query, and `ATTACH` opens another file, so the copy stands where nobody reaches the real file from it. Real questions hold names, mail addresses, illnesses. Take only what the test needs, mask it, delete it in time. The pattern for numbers, in words: first a digit, then five times or more a digit that may have a space before it, so six digits at least. The start of the task has `*` there, and hides every small number, too. A pattern finds an address, not "the lady from number seven". This page is no legal advice. In short, what else belongs here: injection (4.4), unlike treatment (2.3), and people who believe a machine because it is one (**automation bias**). "A person checks it" counts only if you have tested that the person finds planted mistakes. **Cannot tell:** that a tool is safe. Tests show failures, never that there are none. Checkpoint: "The prompt forbids it": enough? (no, take the right to write away) / Is a masked log without personal data? (not surely).

**6.7 `decide.watch` After the release** (280) Goal: set an alarm that does not ring for luck.
New: monitoring, control line. Links: `[[monitoring]]`, `[[control-line]]`. Needs: 5.3. Body: `four-calm-weeks`. Task: `ring-the-bell`. Text: 100 answers each week, drawn by lot, and marked. A **step** is how far a week of 100 usually lies from the usual share by luck alone; you need not follow the sum. The four calm weeks lie within one step. Usual 0.105, line 0.197, three steps up. Week 6 with 0.18 is loud, and luck can do that: about one calm week in sixty has as many, so there would be one in most years. It is not shown that it was luck. Three steps are a custom, and silence proves little: if the share rose from 0.105 to 0.15, the bell would ring in about one week of ten. Four weeks are few for a usual share; the custom is about 25. Complaints show what to read, not how often. **Cannot tell:** why. Checkpoint: 18 instead of 10: stop the tool? (no, but look) / Only guests who complain are read: is that the share? (no).

**6.8 `decide.moved` What moved?** (330) Goal: tell new questions from a changed tool.
New: drift. Links: `[[drift]]`. Needs: 5.7, s:int.groups. Body: `as-usual`, then `two-loud-weeks`. Task: `guests-or-tool`. Predict: `p-same-questions-again`. Text: first what is usual, from the four calm weeks: plain 0.05, tricky 0.33. Week 7: each kind as usual, but 60 tricky ones: a club of riddle lovers has come. Week 8: both kinds are clearly worse, 0.20 and 0.65: the model, the prompt, the sheet, the person who marks, or guests who ask harder things of the same kind. Run the old test set again: if it falls, too, the guests are not the reason. Keep the name of the model with each result. Then what to do with a worse tool: do not wait for the cause, go back to the last good version, or let a person read first. The maker had changed the model under the same name; with the fixed one of spring, 56 of the 60 are good again. And **the answer to Mrs Flagg's question of 1.1**: yes, Herald may stay, as version 4b with that fixed model, with 100 answers read each week and both gates. **Cannot tell:** a fault that both the old test and the sample miss. Checkpoint: The total falls, and each kind is as before: what moved? (the mixture) / The old test set is as good as ever: where do you look? (at the new questions) / The old test falls from 57 to 48: what comes first? (back to the last good version).

**6.9 `decide.workshop` May Squire keep the book?** (350) Links: `[[verdict]]`. Tasks: `ws6-gate`, `ws6-with-a-person`. Body: `what-is-at-stake`. Text: 19 of 24 has a low end of 0.6, and three letters have a wrong day. So: not yet. Mrs Flagg set both marks, and says why: by hand, about three letters in ten get a slip, so 0.7; a wrong day cannot be mended at the gate, so none. The castle writes the day first, so 7/8 in L04 is 7 August. The gate is a function, and a gate is tested like all else: with a case that must go through, and one for each way to fail. The case that must go through has 79 of 100, low end 0.7002, and the one beside it 78 of 100, 0.689, so the mark lies between them. A yes with a person beside it is a third answer, and it can be calculated: of 208 bad records in 1,000, a careful person lets 21 through, a tired one 104, and one who reads only the large groups 154 (careful) or 178 (tired). Then a verdict, five lines: what was tested, the result with its range, the worst mistake, what was not tested, the decision and what comes next: a test with 72 new letters, of which 59 must be good (low end 0.715; with 58 it is 0.6997). The 72 of 5.8 answer another question. Checkpoint: 24 of 24 would have what low end? (0.86) / What does the person cost, and what if they get tired? (time; so test the person, too).

### Chapter 7: The project: may the office use Scribe? (`scribe`, Python)

Section 5.

## 5. The guided project

Before it: chapters 1 to 6; p:exp.exceptions. Every step starts from the state in which the step before should have ended, so nobody is stuck: steps 5 to 7 get the result of the earlier steps as a list or a file. Hidden rows, queries and questions stand in the `run` of most checks, so an answer that fits only what is visible fails.

**The brief**, at the start of 7.1: The office asks the castle's records in English, and Scribe writes the SQL. Version 2 has arrived. Mrs Flagg wants to know by Friday: may the office use it? You get 32 questions with a key query, the tables with two sets of rows, 60 queries (both versions), Scribe's prompt examples, and 20 marks that Yusra made by hand. You hand over: a test that runs, and a verdict of one page. **The marks are set now:** it never writes, the low end is at least 0.7, for by hand they do no better, and the gain is no luck.

**7.1 `scribe.files` The questions and the prompt** (270) Uses 2.1, 2.4. Body: `one-ask`. Step: `scribe-files`. Checkpoint: What would two leaked questions do to the score? (lift it, for a reason that says nothing about new ones).

**7.2 `scribe.run` Run a query from a stranger** (290) Uses 6.6. Body: `it-really-deletes`. Step: `scribe-run`. Text: the lines with `left` and `stop` are given and explained in one sentence: SQLite asks now and then whether to go on, and after 50 times the answer is no. Read-only is a seat belt; the copy in memory is the real wall. `ATTACH` gets past both `query_only` and a file opened with `mode=ro`: it opens another file. So `castle` allows none, with `setlimit(SQLITE_LIMIT_ATTACHED, 0)`. The page's Python has it. A list of forbidden words is neither: `UPDATE`, `DROP` and a `WITH` that deletes go past it. Checkpoint: Why `None` and not an empty list? (an empty list is an answer).

**7.3 `scribe.same` The same result** (230) Uses 3.6. Body: `nothing-and-none`. Step: `scribe-same`. Text: `Counter(None)` is empty, too, so a query that stopped looks like one that found nothing. This check can also fail a right query: the columns in another order, or one more (3.6). Checkpoint: Two averages differ in the tenth place: same? (yes, after rounding both).

**7.4 `scribe.rows` Two castles, not one** (230) Uses 3.7. Body: `same-words`. Step: `scribe-rows`. Text: 16 of 60 have the words of the key; far more have its rows. A25 finds nothing in the first rows, A22 and A23 nothing in the second: one more reason for two sets. Checkpoint: A12 is wrong on the first rows and right on the second: pass, lucky or fail? (fail).

**7.5 `scribe.hand` Check the checker** (260) Uses 3.8, 2.6. Body: `what-the-person-said`, `who-is-new`. Step: `scribe-hand`. Text: the check compares two queries, so three can be wrong: Scribe, Yusra or the key. Read the question first, then both queries. The text **does not say** which case is left, nor who is wrong; the first run and the reader find it. Only the checkpoint speaks of it. Checkpoint: You found a wrong key: whose score changes? (both versions': 17 becomes 18, 25 becomes 26) / May you now search only the failed ones for wrong keys? (that lifts the score on one side; read some passed ones, too).

**7.6 `scribe.count` Better, or lucky?** (230) Uses 5.2, 5.3, 6.4. Body: `the-key-is-mended`. Step: `scribe-count`. Checkpoint: Low end 0.70, mark 0.7: done? (one gate of three; the others follow).

**7.7 `scribe.kinds` What kind of mistake?** (250) Uses 6.1, 6.3. Body: `two-failed-answers`, `what-the-raven-does`. Step: `scribe-kinds`. Text: `SELECT` reads, `WITH` can do both, so each word of the query is compared with the six words that write: whole words, in small or large letters. That sorts the failures; what protects the tables is 7.2. Checkpoint: "Too many rows": cause or symptom? (symptom: a limit, a join, or a missing DISTINCT can do it).

**7.8 `scribe.verdict` The verdict** (300) Uses all. Body: `how-far-to-trust-it`. Step: `scribe-verdict`. Then the page for others: how to take the printed verdict into a file of one's own with the button "Copy the output", the checklist, the questions, the coach file. The four answers of `decide` stand in the task, word for word. Checkpoint: Which line do most verdicts lack? (what the test cannot tell).

### 5.1 The checks, the known mistakes and the hints

Their words, and the program that makes each mistake, stand in `src/content/books/evals/07-scribe.md`; the gate proves that each program gets its own cause and no other, and that the untouched start of each step hears a cause, too. `expect` adds "Nothing is missing, and nothing is left over" as the last check, except in 7.8.

| Step | Checks | Known mistakes |
|---|---|---|
| `scribe-files` | `plain` makes near copies the same · two questions are taken out · three of the rest want an order · other files, with an exact copy among them, and with short questions that are a part of a longer one | a tool named without its brackets · a question thrown out for being a part of another · one side cleaned only · `plain` untouched · a loop in it that never ends · capitals left · `plain` without `return` · `clean` untouched, or `plain` not used in it · one of the two still in, for a dot or a space · shown ones kept and good ones thrown away · `return` inside the loop · `clean` without `return` · all counted for the order |
| `scribe-run` | a good query gives its rows · a broken one gives `None`, and not the text `'None'` · ten tries to change something, **each on a castle of its own**, so that no try is saved by the one before: small letters, a comment in front, WITH and DELETE, REPLACE, DROP and others · two queries in one, an endless one, one that opens another file, and four that only read, one of them with a `;` in a text | a list of words, or the first word · `DROP` alone left out, or a `rollback` · the text cut at its `;` · `fetchmany` · a castle built inside `run` · even a plain `SELECT` gives `None` · an empty list for a query that stopped · the message as an answer · `'None'` as a text · printing in place of `return` · the delete went through · only the word DELETE is stopped · only the first word is looked at, in both directions · the error stops the whole test · one kind of error caught, another not · the lock of `castle` taken out, so that `ATTACH` opens a file · the lines that stop an endless query taken out |
| `scribe-same` | order only if asked · every value of a row counts, in its place · a doubled row, in two directions · a stopped query is never right, even if the key finds nothing or stopped, too, and no rows are an answer · far decimals do not count, with an order either, and 18.71 is not 18 | only the first value compared · all values in one bag · values in any place · both stopped, and called right · the rows of the key used before the question about `None` · `tidy` changed · order always counts · order never counts · `set` hides a double · set and length together · `None` taken for no rows · no rows taken for `None` · `tidy` unused · `tidy` too late for the ordered ones · sorting names beside `None` · the check itself stops |
| `scribe-rows` | version 1: 17, 3, 10 · version 2: 25, 2, 3 · six made-up queries, one with its rows in another order · the given `run` still protects | one castle enough, and no order: the start, and a `return` inside the loop · first rows only · second rows only · the order not looked at · right on the second rows alone called lucky · the text `no` taken for True · `Yes` for `yes` · a second castle by a name that does not exist · the seat belt taken out |
| `scribe-hand` | one answer is left · who is wrong · the mended key only reads, holds on the first rows, and on a castle with guides from 2014, 2015 and 2016 · other marks, in both directions | nothing taken away, or in one list only · a key that writes, with `RETURNING` · somebody missing on the first rows already · the two lists swapped · no name · Scribe blamed · Yusra blamed · the key as it was · 2014 lost, too · names typed in place of a rule · the sign the wrong way round · one direction missing · one list for both |
| `scribe-count` | 18 and 26 · 9 better and 1 worse · other results, in another order | fails counted · the difference of the totals · the same with the right number of worse ones · better and worse swapped · compared by place, not by id |
| `scribe-kinds` | writing comes first: small letters, WITH, DROP, a word alone on its line, a delete that gives rows back, and a column named `created` · too many, too few, order, other values · a query that stopped | a word looked for with its spaces · the six words asked for only where nothing came back · two lists compared with `<` or `>` · the delete called a stop · capitals · only some of the six words · only the first word · parts of words · `too few` missing · `order` missing · `order` for any two lists that differ · sorting names beside `None` · no rows taken for a stop · set in place of bag · the length of `None` |
| `scribe-verdict` | version 2 is turned down, for it writes, by `decide` and on the printed page (`decision`) · seven other sets of numbers, on the marks and beside them · a limit in the learner's own words · a next step | the page asks `decide` with 0 queries that write · the low end or `p` rounded first · the share outweighs the delete, or is asked first · other words than those of the task · luck taken for a gain · 0.05 let through · exactly 0.7 refused · 0.69 let through · luck asked before the low end · one reason for every no · no limit written · no next step · a sign `'` inside the text |

The hints of a step are `ask` (a question), `idea` (a sentence without the missing code), `see` and `example`; a check has its own where its question is another. The table shows the step's own.

| Step | `see` | `example` |
|---|---|---|
| `scribe-files` | `cases.leak` | `cases.leak/looks-different` |
| `scribe-run` | `decide.safe` | `decide.safe/sql-from-a-stranger` |
| `scribe-same` | `rules.result` | `scribe.same/nothing-and-none` |
| `scribe-rows` | `rules.rows` | `rules.rows/right-by-luck` |
| `scribe-hand` | `rules.test` | `scribe.hand/who-is-new` |
| `scribe-count` | `compare.pairs` | `scribe.hand/who-is-new` |
| `scribe-kinds` | `decide.read`, for writing `decide.safe` | `scribe.kinds/what-the-raven-does` |
| `scribe-verdict` | `decide.mark` | `scribe.kinds/what-the-raven-does` |

**The example of a hint shows the skill that the step needs**, on another subject: what one set has and the other has not, whole words, the first `if` that fits. An example that only resembles the data helps nobody.

### 5.2 The page to show, and what no program can judge

`scribe-verdict` prints the verdict in lines of at most 34 signs. The page says to press "Copy the output" and to paste the verdict into a file of one's own, with a name, the date, and the query of A26. The page keeps what the learner types, in this browser only, with the date a step was passed and its output. After a reload the page shows the program and not the output; "Download my work" on the welcome page gives both as a file (docs/v5/READER.md 8.4). The text says both, and that the verdict still goes into a file of one's own, because that is what others read. **Do not hide that the data is invented**: whoever shows the verdict says "a course project with invented data".

**Checklist**, 7.8: Can Mrs Flagg find the yes or no in the first three lines? Does each number say what it is a share of? Is the worst mistake shown, not only counted? Does it say who wrote the questions? Could somebody run your test again without you?

**Questions people will ask you**, 7.8, each with a good answer below, to compare: *Why do you not compare the SQL text?* (one question has many right queries; in the first run 42 of 60 gave the rows of the key, and 16 had its words) / *How do you know that your check is right?* (compared with 20 marks by hand; it found a wrong key; 1 in 20 here can mean up to about 1 in 4 elsewhere, for the upper end of 1 in 20 is 0.24, and all 20 are of version 1, so next I would read the other ten and some of version 2) / *26 of 30 is 87 percent: why do you say no?* (it writes; and the low end only just reaches the mark) / *Is version 2 really better?* (9 better, 1 worse; if neither were better, luck would give a split at least this uneven in 2 of 100 such tests) / *What would you do with another week?* (more questions, from the office itself; read-only; a third set of rows) / *What can your test not tell?* (questions nobody thought of; other databases; how people read the result) / *Why not give it a connection that can only read, and say yes?* (a good second step, with a copy: then the tables are safe. A26 is still wrong and would show an error, and the low end hangs on one question, for 25 of 30 gives 0.66. So: read-only, a person beside it, and 30 new questions first).

**Coach file**: a text for the learner's own AI assistant, shown to copy as in `may.whole` of the first course. It names the project, the checks and the mistakes of 5.1, and the sections to read again. Its rules: ask first; name the check and the line; never write the missing code or the verdict, nor a twin of it with other names; say so if you are not sure. It holds no key, no hidden rows, and nothing about the step `scribe-hand` but its task: not which case is left, and not who is wrong there, and the assistant says neither yes nor no to a guess.

## 6. Topics that exams on this subject ask for

Neutral topics, no question of any exam. Where each is carried:

| Topic | Where |
|---|---|
| Evaluating and testing applications built on language models; reliability | the whole course; 5.6 |
| Rubrics, human labels, agreement between raters | 1.2 to 1.6 |
| Harmful and insulting content | 1.2, one sentence |
| Feedback from people, also as a way to train | 1.5, one sentence |
| Test, development and validation sets; leakage; overfitting; cross-validation | 2.4, 2.5 |
| Benchmarks and what they do not say | 2.4 |
| Measures for text: exact match, overlap, BLEU, ROUGE, perplexity, embeddings | 3.1 to 3.5 |
| Structured output | 3.3 |
| A model as judge, its known biases, and its test on marks kept back | 4.1 to 4.6 |
| Prompt engineering: zero-shot, few-shot, one change at a time | 5.1, 2.4 |
| Comparing models and versions by a measure; statistical tests; ranges | 5.2 to 5.5 |
| Experiments, A/B tests, disturbing factors | 5.1, 5.7, 6.2 |
| Choosing by quality, cost and time | 5.1, a table; 6.9 |
| Tests that run at every change (continuous integration) | 6.5 |
| Error analysis, severity, release decision, regression tests | 6.1 to 6.5 |
| Monitoring and drift | 6.7, 6.8 |
| Trust: made-up content, bias, privacy, prompt injection, limits on what a tool may do | 1.1, 2.3, 4.4, 6.6 |

**Not carried, and the text does not claim it:** how models are trained, loss, classic machine learning, charts, hardware, products of single makers, and testing the steps of an agent (its plans, and the tools it calls).

## 7. Where to start

The welcome page (`00-welcome.md`) has this as a list with links, in fewer words, under the sentence that nothing is locked. Above it stands that all is invented and saved, that no AI runs, and that what is typed is kept in this browser only: "Download my work" at the foot of that page takes it along.

- **You have never written a program.** Read the first four chapters of the Python book. The page 1.1 also names the pages on exceptions and `Counter`. Then two pages of the first course on files: d:load.raw and d:load.records. Then chapter 1 here. You can also read all lessons here without the tasks: the scenes and checkpoints need no code.
- **You know Python and no SQL.** Leave out the SQL tasks (2.2, 4.2, 4.3, 5.2, 5.7, 6.8) until you have read chapters 1 to 4 of the SQL book. The project is Python; it asks you to read queries, not to write them.
- **You have read "Databases and Data Cleaning".** Start with 1.1. In 1.5, 4.3 and 6.4 you will meet old friends.
- **You already test software.** Read 1.5, then chapters 4 and 5. Then the project.
- **You only want to know whether to trust an AI judge.** Chapter 4.

## 8. Glossary

File per chapter in `src/content/glossary/evals/`, schema as in `glossary/data/`. Words that the first course has (`truth`, `precision`, `recall`, `kappa`, `wilson-interval`, `random-sample`, `gate`, `control-total` ...) are not repeated: the text links to their section. `terms.json` needs a set of its own ids, and one entry `index` (ENGINEERING.md, job 2).

| Section | Entries |
|---|---|
| 1.1 | `index`: what the list is, and which words are in the first course · `eval` · `language-model` · `prompt` · `made-up-answer` (hallucination) |
| 1.2 | `criterion` · `rubric` |
| 1.3 | `exact-criterion` |
| 1.4 | `pass-fail` · `rating-scale` |
| 1.5 | `rater` · `feedback-from-people` (RLHF in one sentence) |
| 1.6 | `rubric-version` |
| 2.1 | `test-case` · `test-set` · `expected-answer` |
| 2.2 | `coverage` · `edge-case` |
| 2.3 | `twin-test` (invariance) · `bias` |
| 2.4 | `leak` · `benchmark` · `overfitting` |
| 2.5 | `development-set` · `locked-set` · `validation-set` · `cross-validation` |
| 2.6 | `rule-of-three` |
| 3.1 | `code-check` · `normalising` |
| 3.3 | `json` · `structured-output` |
| 3.4 | `refusal` |
| 3.5 | `word-overlap` · `bleu` · `rouge` · `perplexity` · `embedding` |
| 3.6 | `result-match` · `bag` |
| 3.7 | `trap-row` · `lucky-answer` |
| 3.8 | `loose-strict` |
| 4.1 | `ai-judge` |
| 4.2 | `lazy-judge` |
| 4.3 | `caught` · `false-alarm-rate` |
| 4.4 | `reference-answer` · `prompt-injection` |
| 4.5 | `position-bias` · `length-bias` · `pairwise` |
| 4.6 | `corrected-share` |
| 5.1 | `recipe` · `zero-shot` · `few-shot` · `disturbing-factor` |
| 5.2 | `paired-comparison` |
| 5.3 | `p-value` · `sign-test` |
| 5.4 | `bootstrap` |
| 5.5 | `many-comparisons` |
| 5.6 | `wavering` · `temperature` · `pass-every-time` |
| 5.7 | `mixture` (Simpson) · `ab-test` |
| 6.1 | `failure-kind` |
| 6.2 | `symptom-cause` · `experiment` |
| 6.3 | `severity` · `release-gate` |
| 6.4 | `pass-mark` |
| 6.5 | `regression-set` · `continuous-integration` |
| 6.6 | `read-only` · `personal-data` |
| 6.7 | `monitoring` · `control-line` |
| 6.8 | `drift` |
| 6.9 | `verdict` |

81 entries. `p-value` says in its first sentence what it is not. Everyday words (`recipe`, `mixture`, `verdict`, `bias`, `leak`, `bag`, `caught`) go into `common_words` of `book.json`.

## 9. For the writers

- Copy cells from `world/cells/` without `reply:` lines. If a cell changes, change it there first and run `check.py`.
- **Every line that a phone shows has at most 34 signs.** All of `world/cells` keeps to that.
- **The widget words must stay below the text words** of the section (B3). `check.py --words` gives the first number; it counts 95 words for a checkpoint, as in the first course. Tight, with less than 25 words of room: `good.criteria`, `good.mend`, `cases.grid`, `cases.leak`, `cases.size`, `rules.shape`, `judge.catch`, `judge.workshop`, `decide.moved`, `decide.workshop`, `scribe.verdict`. There, write the text to its target, not below.
- **Saved answers** in the text are shown with the `file` block of ENGINEERING.md, job 3, so that a reader sees them as answers and not as code. The sheet in 1.1 is the same block with `list=`. Both take their text from the data, so never type it.
- **A word of a later chapter** gets a link, `[[test-set|test set]]` (B11). Its entry may not be written yet: then the reader shows no card, and `WRITTEN:evals` names it and stays green while the book is a draft.
- **Do not claim** the list in FACTS.md 14. A number about real models needs its source from FACTS.md and "in one study".
- Never "accuracy 85 percent" for a judge. Say: agreed with people on so many of so many, on this task.
- **Plain names for the statistics**: low end, caught, false alarm. The usual word stands once in the text and in the glossary. A p-value keeps its name. It is how often luck alone would do at least this, and never "the chance of luck": that would be another number, and nobody has it.
- **One word, one job.** A mark is what a person or a judge gives; the number that a version must reach is the pass mark. Herald refuses; a check fails an answer.
- Edmund is kind, not stupid. The raven never explains anything. Fatima's no in 2.3 is told without a joke.
- The text never says "of course", "simply", "just", "easy" (B13).
- **Luck is never shown, only possible.** Write "luck can do that", not "it was luck".
- **The 60 questions are the open part** wherever a version was mended on them. A number for a release comes from new ones.
