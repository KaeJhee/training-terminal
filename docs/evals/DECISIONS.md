# Testing AI Output: decisions

Why the plan is as it is. The course: [COURSE.md](COURSE.md). The jobs: [ENGINEERING.md](ENGINEERING.md). The facts: [FACTS.md](FACTS.md).

## 1. Fixed by the owner

- The same shape as "Databases and Data Cleaning": one book in `COURSES`, about seven chapters, always open, at most 17,000 words, Python first and SQL where it fits.
- Its progress goes to `ghost.course.v1`. `TRACKS`, core questions, share codes and `STATE_VERSION` stay. No new version number. The other eight books stay byte-identical.
- No API key, no cost, no network. The answers are saved and invented, and the text says so.
- The contents, from "what is good" to drift after the release. For each method: what it cannot tell.
- The last chapter is a guided project of 5 to 8 checked steps: a quality test for a tool that turns English into SQL, ending in a written verdict.
- The plan is public: neutral words only, and nothing that belongs to somebody else.

## 2. Decided in this plan

| # | Decision | Why |
|---|---|---|
| 1 | Id `evals`, label "AI testing", title "Testing AI Output" | the scout tried `evals` in every command and address. `quality` is a chapter of the first course already, and `ai` would fit later courses, too. The id is permanent |
| 2 | One world, a castle with three AI tools | one place is learned once. Three tools give three kinds of output: free text, a record, a program. They need three kinds of checks |
| 3 | A workplace, not a fairy tale | the reader should think "this is my office". The humour comes from the people, and no joke is at anybody's cost |
| 4 | **Positive is the bad answer**, everywhere | the first course counts so, and we look for bad answers. Many tools count the other way round; 4.3 says so |
| 5 | Pass or fail for each rule, no marks from 1 to 5 | two people agree more easily, and a gate needs a yes or no. 1.4 shows what an average hides, and says where a scale is right |
| 6 | 60 questions, not 200 | a reader can look at all of them, and the page stays fast. The price: only large differences can be shown. So 1 to 3 is a gain of 12, and 3 to 4 honestly cannot be proved |
| 7 | The **truth** about each answer is a column set by a person, and everything else is worked out | the check script never repeats a claim from the text; it calculates it |
| 8 | The mild judge misses **long** bad answers | so its weakness has a pattern that one can find by reading, and it prepares 4.5. Its agreement (0.80 against 0.78 for a lazy judge) looks good until one asks |
| 9 | Version 3 is the better one and still not fit for release; version 4b is not provably better and is | this is the point of chapter 6: a decision is no sum. Version 4 lost Q05, so its prompt was mended, and a mended prompt is a new version: 4b. The yes for it rests on 40 new questions (37 good, low end 0.801), not on the 60 it was mended on |
| 10 | The exact sign test, and no other test | it can be explained with coins, it is a sum of ten lines, and it is right for small numbers. Its usual name (McNemar) stands once |
| 11 | Bootstrap for the size of a gain | the same lines work for any measure, and the reader sees where the range comes from. 2,000 rounds, for phones |
| 12 | Rogan and Gladen for a score read through a judge | a formula of one line, with its conditions. The range of the mended value is named, not calculated: that sum is too long for this reader |
| 13 | BLEU, ROUGE, perplexity and embeddings get one sentence each and one example of shared words | the learner meets the names in every tool and in exams. Here they would measure the wrong thing, and the example shows why |
| 14 | Results are compared as a **bag** (`Counter`), and as a list only if the question asks for an order | a set hides doubled rows, and well-known test programs differ here (FACTS 4) |
| 15 | Two sets of rows in the project, and neither is enough | three answers are right by luck on the first set, and two mistakes are hidden by the second |
| 16 | One key is wrong, and the learner has to find it: the step names neither the case nor who is wrong | in published test sets of this kind many keys are wrong. A tester who trusts every key blames the tool |
| 17 | One query deletes | a tool that writes is the clearest case for a gate, and a reason to run foreign SQL safely, by limits and not by a prompt |
| 18 | The final verdict is "no: it writes", though 26 of 30 are right and the gain is no luck | an exercise that ends in "yes" teaches to look for a yes |
| 19 | Steps 6 to 8 read the results of the earlier steps from a list or a file | each step can be done alone and in any order, and 80 lines of repeated code teach nothing. (When this was decided the page kept no typed code. It does now, but no step reads what was typed in another) |
| 20 | In 7.8 only two sentences are free text, and the program asks no more than that they exist | no program can judge them, and it should not look as if it did. The checklist and the seven questions do that work |
| 21 | Hidden rows, questions and marks in almost every check | an answer fitted to what is visible fails. All of it stands in the book file and can be read there: it is for practice, not for a certificate |
| 22 | A workshop on Squire's letters ends chapters 1 to 6 | the same method on another kind of output shows that it was understood |
| 23 | Target 14,450 words with the welcome, not 15,700 | the first course grew by nine percent while it was written. So did this one: with the last chapter the targets were raised to 15,690, what was written, and 7.1, 7.2 and 7.8 got a little air |
| 24 | Snippets in the grammar of the final book, judged by the repository's own benches | the first course had a checker of its own, and the cells had to be rewritten. Here a writer copies them |
| 25 | `reply:` under each wrong answer | the plan shows what the reader is told, and the gate gets the same list as a file |
| 26 | CSV, not JSON files | the build refuses a backslash in a course's file, and a sheet can be opened by everybody. JSON appears where it belongs: as Squire's output |
| 27 | No library beside Python's own | nothing else loads in the page. The sums are short enough to be read, and that is the better lesson |
| 28 | The strict judge is measured against the one rule it was asked (`untrue`), the mild one against Yusra's whole mark | each judge by its own question. A judge of facts must not be blamed for a rude answer, nor praised for failing one |
| 29 | The total in 5.7 turns round: the new version is worse in both kinds and better in the total | then it may be called Simpson's paradox, and nobody forgets it |
| 30 | A trial in which nothing is changed stands beside the three cures of 6.2 | questions chosen because they failed partly pass on a second try |
| 31 | Every project step tells the untouched start what is wrong, and the gate proves it (first `check.py`; now each start stands with its reply in `tests/fixtures/book_replies.evals.json`) | whoever presses Check first must not read "cause: not known" |
| 32 | Three people who had never seen it tried the finished course, and 48 findings were mended. The cast is introduced in 1.1 only. The trial of 6.2 has an end in 6.5, and Mrs Flagg gets her answer about Herald in 6.8. She sets the marks for Squire herself. Each try of 7.2 has a castle of its own. The targets of 6.5, 6.8, 6.9 and 7.7 were raised by 160 words together | a thread that begins must end on a page, not in a hidden step of a picture. A seat belt that one try puts on must not save the next one |

## 3. Weighed and left out

| Idea | Why not |
|---|---|
| Calling a real model in the page | key, cost, network, and another answer every day: no lesson could be true twice |
| A chapter on how language models work | another subject. One sentence in 1.1 is enough to test one |
| Testing of agents with many steps, or of search in documents | a further course. The rules here (criteria, set, judge, compare) carry over. COURSE.md 6 names the steps of an agent as not carried |
| An own section for bias or for privacy | each would promise more than one page can hold. Bias is a twin test (2.3), privacy a task (6.6), and both say what is missing |
| Error bars for the judge's corrected score, tests with more than two versions, sample size formulas | too much for this reader; FACTS.md has them, for the experts who review |
| A certificate of the course | the checks can be read by anybody. The verdict and the answers to the seven questions are worth more |

## 4. Decided differently from the proposed cure

Three reviewers (a learner, an expert, a builder) read the first draft and ran it. Each finding was tried again before anything was changed, and each of them held. Most were mended as proposed. These were mended in another way:

| Finding | Proposed | Done, and why |
|---|---|---|
| The locked set is taught and never opened | version 4 on about 26 fresh questions | 40, in `fresh.csv`. With 26, even 25 good ones would have a low end of 0.81 and one more mistake would fall under the mark: the number would say nothing |
| The strict judge is asked one rule and counted by another | flip three marks, count against `true` | both, and the table `verdicts` got the column `untrue`. So the reader sees the two ways to count in one query |
| Version 3 changed three things, not two | another name for its prompt | done. A comparison of 1 and 3 then prints the same list as 2 and 3, so the task tells the reader to keep its loop, and the check asks for it |
| "Simpson" was none | turn the data round, or drop the name | the data turns round. The text says that 0.05 less is one answer in 20, so "worse" is not shown either |
| Week 6 was called luck | other words, or other numbers | both: 18 bad answers, so that a line at two steps rings, and "luck can do that, in about one week of sixty" |
| Week 8, tricky questions | "too few to say", or 13 bad of 20 | 13 of 20. The lesson is "both kinds moved", and it should be true |
| Herald fails Q30 in the test and passes it five times | change Q30 | four questions changed (Q22, Q30, Q36, Q48). Now the first try of all 20 is the saved answer of version 3, and a fact proves it |
| `shape` stops at `null` and `26` | add the test for a dict | it stands in the start, for it is not what the task asks. The last lines try it |
| A query with WITH can write | ask SQLite, or look for the words anywhere | the words, for step 7.7 sorts saved queries and runs none. That the tables are safe is the work of 7.2, and the text says which is which. A column named `created` is in the hidden check, so parts of words do not count |
| 7.1: tell "`clean` untouched" from "`plain` untouched" by the hidden check | split the cause of `32 32` | a new first check looks at `plain` alone, and the last one has an exact copy in it. Now each function has its own check |
| 7.4: the untouched start has no cause | "only one castle, and no order yet" | the same numbers come from a `return` inside the loop, so the cause names what is true of both |
| `rules.shape` has no room | shorter cells, or 330 words | 340. Seven more targets went up by 10 to 40 words, and the whole by 240. Cutting would have cost right replies |
| The mending pattern in 6.6 is a riddle | a better hint, or the pattern with its count missing | the start has the whole pattern with `*` in place of the count. Only the count is the task |
| `drop_comment_lines` refuses eight lines | take out quoted strings and regular expressions, or leave the rule out | the first, with a pattern that was tried. The rule protects a text over two lines, and `node --check` would not notice one that lost a line |
| `file` fence with a range | ids and a second file, or a new column | ids and a second file. A second copy of the questions could differ from the first |
| The data stands twice from job 2 to job 15 | move it, or compare it | compared, in each run of `check.py`. Until job 15 the plan must run without the book. Since then the data stands once, beside the chapters |

**Not changed:** the reviewers' suggestion to put "all three rules" into the judge's prompt, for 4.4 teaches one rule for one judge.

## 5. Checked, and how

These are the checks of the plan and of the text while it was written. `docs/evals/world/` went in job 15; `tests/book_gate.py --book evals` and `tests/answer_leak.mjs --track evals` do its work on the finished course.

- `python docs/evals/world/check.py`: 60 examples, 53 tasks, 8 steps with 209 known mistakes, 1,332 wrong answers, 4,766 rules, 68 facts. All of it green, with the seven chapters written.
- `python docs/evals/world/leak.py`: the cells against the graded questions of SQL and Python, 0 findings. `node tests/answer_leak.mjs --track evals` says the same of the chapters.
- About 320 programs that a beginner would type, most of them written by a reviewer, were judged again after the change. None of the wrong replies, silent starts and wrong programs that got through, as the reviewers reported them, is left.
- Each known mistake of a step has a program that makes it, and gets its own cause and no other. Wrong answers that nobody described get none.
- `node docs/evals/world/page.mjs`: the programs that `check.py` runs gave the same in the page's own Python and SQLite, in Edge: 2,858 of them in the last run, just before the folder was removed.
- **Quote marks.** Each recorded answer was typed once more with the other kind, `"` for `'`: 1,500 answers. Before job 13, 71 of them heard another reply, for a pattern knew one kind only. Now 5 do, and there the quotes are part of the JSON in the data.
- Each number in COURSE.md 3.1 comes from a fact in the script.
- The word targets: 55 sections, 15,700. The words in widgets, with a checkpoint of 95 words, are below the target of each section.

Not checked: a phone, and a reader (ENGINEERING.md 4).
