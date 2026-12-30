# RAG: what was decided, and why

COURSE.md says what the course is, ENGINEERING.md how it is built. This file holds the reasons, so that nobody has to guess them. Facts with their sources: FACTS.md.

## Fixed by the owner

Not open in any job: the id `rag`; a title with RAG in it; one book of about seven chapters, always open; at most 17,000 words; Python first, SQL where it fits; progress in `ghost.course.v1`; tracks, core questions, share codes and `STATE_VERSION` as they are; no new version number; the nine other books byte-identical; no key, no cost and no connection while learning; saved and invented answers, said openly; searching, cutting, ranking and measuring real and in plain Python; the last chapter a guided project that ends in a page to show.

## Decided here

**1. A garden, and a tortoise.** The papers must be of the kind that every reader has seen: opening times, prices, rules, a map. Then a wrong answer is seen at once, without knowledge of a trade. The world is one that no other book uses. Rules that changed on 1 March give old and new papers without a trick.

**2. Two worlds.** Chapters 1 to 6 use the gardens, the project the seed library. Whoever has seen the answers for six chapters cannot show anything with the same papers. The seed library has the same kinds of trouble with other weights, so it has to be measured, not remembered.

**3. The vectors are real, and saved.** Weighed: numbers made up by hand (they would show what the author wants, and the course would lie about its main point); vectors counted from letters (they hold no meaning, and 4.6 says so); a small model in the page (tens of megabytes, a connection, a library). So a real model ran once. What it finds and misses is what the course teaches, also where that spoils a nice lesson: meaning finds the name Nilufar, three of eight codes come out right all the same, and the mix does not clearly pay.

**4. 96 and 54 numbers, chosen by closeness to the full model.** 1,024 numbers for 96 texts would be about 400 KB. The number of directions was chosen by how well the cosines and the order agree with the full model, **not by the marks of the course**. Choosing the number that makes the lesson look best would be the fault that `e:cases.leak` warns of. All texts of one world are turned together. That is right for a fixed collection and would be wrong for a live one, and 4.1 does not present it as a method.

**5. The model that is in the cache.** WhereIsAI/UAE-Large-V1, with an MIT licence. Nothing was downloaded. `embed.py` runs it with NumPy alone, checks the file by its checksum, and gives the same bytes again. Another model would give other numbers and the same lessons, probably; that was not tried.

**6. Forty questions, nine kinds.** Enough to show a kind, too few to prove a small gain. The course uses this: 5.5 is about 20 against 22 of 36. The mended search is chosen on the same questions, so 7.4 tests the same idea on ten new ones.

**7. "The mix does not pay here."** Many texts say that mixing always helps. Our numbers do not show it, and the sign test says so. We did not change the data until it did. The text gives both: the reason why it often helps, and the measure that it did not here.

**8. Ties in the mix are broken by the id.** Otherwise the result depends on which list is handed over first, and a learner with a right program gets another number.

**9. No workshops.** The earlier courses have one for each chapter. Here the project repeats every chapter on other papers, with 84 known mistakes and their causes. Seven more tasks would cost about 1,500 words, and the space went to 3.5, 4.4, 5.5 and 6.5.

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

## Still open, and not in the way

- **A second run by an independent program.** `embed.py` computes the model itself. That it does so rightly is shown by sensible neighbours and by the trial in FACTS.md 13, not by a second program with the same model. Such a comparison needs a package that is not on this computer, so somebody would have to agree to a download. The lessons do not depend on it: the facts are proved on the numbers as they are.
- The word count after writing. The plan has 14,240, and the limit of 17,000 leaves room for a growth of nineteen percent.
