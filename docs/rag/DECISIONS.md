# RAG: what was decided, and why

COURSE.md says what the course is, ENGINEERING.md how it is built. This file holds the reasons, so that nobody has to guess them. Facts with their sources: FACTS.md.

## Fixed by the owner

Not open in any job: the id `rag`; a title with RAG in it; one book of about seven chapters, always open; at most 17,000 words; Python first, SQL where it fits; progress in `ghost.course.v1`; tracks, core questions, share codes and `STATE_VERSION` as they are; no new version number; the nine other books byte-identical; no key, no cost and no connection while learning; saved and invented answers, said openly; searching, cutting, ranking and measuring real and in plain Python; the last chapter a guided project that ends in a page to show.

## Decided here

**1. A garden, and a tortoise.** The papers must be of the kind that every reader has seen: opening times, prices, rules, a map. Then a wrong answer is seen at once, without knowledge of a trade. The world is one that no other book uses. Rules that changed on 1 March give old and new papers without a trick.

**2. Two worlds.** Chapters 1 to 6 use the gardens, the project the seed library. Whoever has seen the answers for six chapters cannot show anything with the same papers. The seed library has the same kinds of trouble with other weights, so it has to be measured, not remembered.

**3. The vectors are real, and saved.** Weighed: numbers made up by hand (they would show what the author wants, and the course would lie about its main point); vectors counted from letters (they hold no meaning, and 4.6 says so); a small model in the page (tens of megabytes, a connection, a library). So a real model ran once. What it finds and misses is what the course teaches, also where that spoils a nice lesson: meaning finds the name Nilufar, three of eight codes come out right all the same, and the mix does not clearly pay.

**4. 96 and 54 numbers: as many as there are texts.** 1,024 numbers for 96 texts would be about 400 KB. But 96 texts never need more than 96 directions, so turning loses nothing, and only the rounding to whole hundredths costs a little (0.014 at most). An earlier trial (FACTS.md 13) used 64 for 60 texts, by the same rule. Where a number of directions must be chosen, it is chosen by closeness to the full model, **not by the marks of the course**. Choosing the number that makes the lesson look best would be the fault that `e:cases.leak` warns of. All texts of one world are turned together. That is right for a small and fixed collection. With a million texts it would save nothing or lose something, and a new text could not be added. 4.1 says so and does not present it as a method.

**5. The model that is in the cache.** WhereIsAI/UAE-Large-V1, with an MIT licence. Nothing was downloaded. `embed.py` runs it with NumPy alone, checks the file by its checksum, and gives the same bytes again. Another model would give other numbers and the same lessons, probably; that was not tried.

**6. Forty questions, nine kinds.** Enough to show a kind, too few to prove a small gain. The course uses this: 5.5 is about 20 against 22 of 36. The mended search is chosen on the same questions, so 7.4 tests the same idea on ten new ones.

**7. "The mix does not pay here."** Many texts say that mixing always helps. Our numbers do not show it, and the sign test says so. What is meant is the mix of two *whole* lists. Our code rule is a small search by words, so the mended search is a hybrid as well, and 5.4 says so. Alone, the filter (23 of 36, p 0.25) and the codes (25, p 0.06) do not pass the test either; together they do (28, p 0.008). The filter needs no test: it is a rule about rights and dates. We did not change the data until it did. The text gives both: the reason why it often helps, and the measure that it did not here.

**8. Ties in the mix are broken by the id.** Otherwise the result depends on which list is handed over first, and a learner with a right program gets another number.

**9. No workshops.** The earlier courses have one for each chapter. Here the project repeats every chapter on other papers, with 243 known mistakes and their causes. A workshop of the course on testing has 260 to 350 words of text, so seven would cost about 2,000. The text as written has about 16,000 words, so that would be more than the 17,000 allowed.

**10. A plain rule in place of a second model** (5.4). A cross-encoder cannot run in the page, and saved marks from one would be a table to look at. The rule "the asked code is in the piece" is real, can be typed, and mends a real fault. The text says that it only stands in.

**11. One cause for each wrong answer, the first "no".** An answer can have two faults. Counting both would give sums that nobody can add up, and the first is the one to mend first. The rule asks whether the *cited* pieces are among the right ones, not whether the answer is backed, for a program can see the one and only a person the other. The causes forbidden and document need eyes; the lesson says that the rule in the cell cannot see them.

**12. Bad words are no wall** (6.6). The learner builds a filter that finds the planted order, and in the same cell it misses one and accuses an innocent sentence. A cell that only succeeds would teach the wrong thing. No recipe for an attack is in the course: the orders are the plainest there are.

**13. SQL in four cells only** (2.6 and 6.4). Tables of papers, dates and marks are where a query is the better tool. Everything else is Python, for the learner builds a program. The text of the pieces is not in the SQL world: it would nearly fill it, and no query needs it.

**14. The rows of an SQL answer may be wider than 34 signs.** The page draws them as a table that scrolls by itself. Code stays at 34.

**15. `load` is one short function that stands in the cells.** Weighed: a hidden helper. But a cell that works only here teaches little; so each program can be copied into a file and runs.

**16. The files hold some results** (`ranks.csv`, `hits.csv`, `seed_found.csv`). Otherwise the cells of chapters 5 to 7 would carry forty lines from earlier lessons. Facts prove that they are what the programs of the lessons give.

**17. The first rule before the trial** (chapter 7). Bartek fixes what counts as good enough before he sees a number. 15 of 21 is a middling result on purpose. A project that ends in "all is well" gives nothing to say in a conversation.

**18. `.txt` and `.html` as files of a course** (job 1). Cleaning a page from a string inside a cell would show the answer and the trouble at once, and the 34 signs would tear it. It is one rule in the build and nothing in the reader.

**19. Products get one line each, with their job** (FAISS, LangChain, LlamaIndex, spaCy, NumPy, MCP). They change faster than a book, and none of them is needed for 49 pieces. No product is called better than another.

**20. Topics of exams by their neutral names.** COURSE.md 6 lists topics, and no question of an exam was used or imitated. The course does not say that it prepares for a certain one.

## Weighed and left out

| | Why not |
|---|---|
| graphs of knowledge, pictures, sound | a course of their own; 1.3 names the questions about "all papers" that they are meant for |
| cutting by meaning, by a model | needs a model; studies disagree about the gain; one sentence in 2.5 is enough |
| training a model for vectors | not in Python alone, and not for a first RAG |
| HNSW as code | sixty lines for an idea that one sentence carries; IVF shows the same trade in twenty |
| an AI judge for the answers | has a chapter in the course on testing; 6.4 links to it |
| a real key as an option | cost, privacy, and a course that ages with each price list |
| the names of tools that measure | they define the same word differently; the course prints its formula |
| a lesson on agents | one short passage in 6.7; it is a subject of its own |

## Decided in job 11

| Question | Decision, and why |
|---|---|
| a visible tag with an attribute in `visit.html` | The file stays. The cell of 2.1 tries two more tags with `id`, one hidden, so a program that leaves out every tag with an attribute fails already. In the file it would stand in the rows that the page shows before attributes are explained |
| the kind of A05, "Is the oven good for drying the pods?" | Changed from `meaning` to `words`, in both copies: K07 has "drying" and "pods", so by the rule that 7.3 gives, `meaning` was wrong. The table of 7.3 now has 6 and 5 questions there; all of them were at place 1, so no hit and no MRR changes |
| `Palm` alone passes in `count-not-search` (1.3) | Stays. A piece about another palm would change the vectors and most numbers of the course, for a slip that does no harm |
| hint 3 of steps 4 and 5 shows a program of the same page | Stays, as in most steps of the two other courses: it is the nearest twin of the task on other data. The link above it leads to the lesson |
| who is who, told at the start of each chapter | Only 1.1 tells it now, and the chapters link there. 7.1 keeps two sentences, and 6.5 one, for the welcome page sends readers straight to them |
| the welcome page and 1.1 both say what is real | Both stay, short: whoever skips the welcome page must still read it once before the first answer of Ivy |
| targets of the words | Raised to what was written. The added words are conditions ("a search that ranks all pieces"), and cutting them would make the claims false again |
| the sign test and questions that hang together | 5.5 says it here. The course on testing says it nowhere, but the nine finished books stay as they are in every job |

## After the review of the plan: cured in another way than proposed

Three readers looked at the plan: a learner, an expert and a builder. Every finding was tried first. Nearly all held. These were mended in another way, or not at all:

| Finding | What was done, and why |
|---|---|
| Q14 is marked right, and part of it is invented | The data stays. Right and backed now have a rule each (6.4): Q14 is the clean case of "right, not backed", for nothing speaks against the addition. Q35 is the lucky one, Q07 the one that goes against a paper. The word "lucky" is gone from the column and from the id |
| precision divides by what came back | The task divides by 3, as the text says. The other formula is a wrong answer with a reply of its own, for some tools use it |
| no trial of the size of a piece | One was made, as a second example in 3.5, where the measures are known, and not in 2.3. The result is as it came: once the same number of words is handed over, 20, 40 and 80 words find 18, 20 and 22 of 33, which may be luck, and 10 words find 11. (The first count was 15, 22, 23, 23; it filled up with pieces that share no word with the question.) The questions got a column `proof` for it |
| no program joins the parts | It is the last example of 7.7, for one guest and one of the staff, and no new task |
| the leaks in the report are typed in | The given code counts them. A secret told without its piece cannot be counted, and 7.7 says so |
| A19 is called "missing" though K23 holds it | The cause stays, and its name now says for whom: no paper that *this asker* may read. A cause of its own would need a second list of right pieces |
| two mistakes in 7.1 get the wrong cause | Both end in the same error message, so the page cannot tell them apart. One cause now names both |
| `start` cannot be seen in the output of 2.6 | Mended while chapter 2 was written: the task of 2.6 now takes three days, so its output shows it. 5.3 tries the borders with made-up papers. No new paper was needed; one would have changed every number of the course |
| 7.1 and 4.1 have room for about 80 or 110 words only | Not so. The targets count the running text alone, and widget words come on top. The note that said otherwise is gone. The two got 30 and 40 words more, for what they now explain |
| 7.4 accepts a look through the whole library | Two answers: 5.4 has a line in its output that shows it, 7.4 a check of its own |
| the list of small words should throw "not" away, as many do | The file stays, and 3.2 says that ours differs and why |
| the vectors were never compared with a second program | Done without a download: the makers' folder also holds their exported network, and `compare.py` works it out step by step. All 150 texts agree. A comparison in a rented or installed package is no longer needed |
| the card on the home screen would be too full | It has room for five courses. The test shows five of which three are invented, so one of these goes (job 2) |
| "80 words of text" in job 10 | The same mistake as above, mended in both places |

## Decided in jobs 12 and 13

Three readers who had not seen the plan tried the finished draft: one read all of it, one did the project as a beginner, one tried to pass its checks with wrong programs. Nearly all that they found was real, and each finding was looked for in the rest of the course, too. What was weighed:

| Question | Decision, and why |
|---|---|
| wrong programs that passed a step | The checks got cases for them, not rules about the code: an asker who is neither guest nor staff, an empty line, a lone `<`, an answer marked right without a right piece, 8,996 of 10,000. All of these programs fail now, nearly all with their cause |
| a cause that can be untrue | A cause sees the output and not the program. Where two mistakes give one output, the text names both, or asks ("Does your program look at `cites`?") |
| `sumprod` in place of the cosine in 7.2 | Not refused. All rows are about 100 long, so it brings the same pieces for all questions but three, and there only place 3 changes. 4.2 says when the two agree |
| an empty line and 7.1 | The task now says that empty lines are skipped. A program that ends in `else` put a space for each, and passed |
| the text below a cell tells what came out | Stays, here as on every page: it gives numbers and never the program. 7.1 now says it once: run first, then read on |
| no answers at all, `decide(0, 0, 0)` | The key asks for `n`, and 7.7 says why. The checks do not try it, for Bartek's rule does not speak of it |
| the labels of the report | Longer, and the decision comes first. An example of a finished page speaks of Ivy 3, so that nobody can copy it for Bartek |
| the coach's text at the end of 7.7 | Stays there, for it belongs to the whole project and is long. 7.1 now tells where it is |
| filter first, then search | True for a full comparison, as in our cells. 5.3 and 4.5 now say what an approximate index does to it |

## Still open, and not in the way

- **The cutting into word pieces** in `embed.py` was not run beside another program; its list of pieces and its rules are those of `tokenizer.json`, and the texts are plain English. A mistake there would move a vector a little and no fact of the course, for the facts are proved on the numbers as they are.
- **The sizes of context windows, the names of the packages, how long a beginning is kept and the shortest one that can be** (1.4, 4.5, 6.8; FACTS 12 and S58, S62 to S67) age within months. All were read on 2026-12-30, the day the course opened. Look again before the next release.
