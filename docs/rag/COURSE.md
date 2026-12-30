# RAG: Answers from Your Own Documents: the course

The plan of the third course beside the books. The course is built and open since job 13 (2026-12-30); `src/content/books/rag/` is what counts now. This file follows the text: where a check corrected a claim, the plan says it as the chapter does. Facts and sources: [FACTS.md](FACTS.md). What to build, and the jobs: [ENGINEERING.md](ENGINEERING.md). Why it is like this: [DECISIONS.md](DECISIONS.md). Voice, section shape and widgets are those of the two finished courses (`docs/v5/LEARNING.md` 7, `READER.md` 5, `docs/data/ENGINEERING.md` 4 and 11).

**Every snippet stands in the chapters**, not here: 46 examples (`body id=`), 37 tasks, 7 project steps, 3 scenes and 1 predict. A task there has its start, key, another right answer, its wrong answers with the reply to each, and its output. This file names them by id.

While the text was written, the snippets stood in `docs/rag/world/cells/`, with a copy of the data and the scripts that proved them. That folder is gone: before it was removed, `check.py` found each of its blocks in the chapters, letter by letter. The scripts are in the history of the repository, and these do their work now:

| Command | Does |
|---|---|
| `python tests/book_gate.py --book rag` | runs every example, task, right and wrong answer and project step (SQLite of the page and Python), compares each reply, and proves 73 facts about the data, each red on a broken copy (`tests/rag_world.py`) |
| `python build.py` | takes the rows of a file that the text shows from the file itself, counts the words, asks for each link, and puts every text through the voice lint. `python build.py --dump-book rag` prints what it read |
| `node tests/reader.mjs WRITTEN:rag PROJECT SHIPPED` | walks through every page in a browser, at 1280 and 360 px; does each step of the project; then opens the course as a learner does, and without a connection |
| `py -3.12 tools/rag/embed.py MODEL_FOLDER` | makes the vectors again. Needs NumPy, SciPy and a copy of the model that is there already; downloads nothing |
| `py -3.12 tools/rag/compare.py MODEL_FOLDER` | proves that `embed.py` works the model out rightly: against the network as its makers exported it |
| `python tools/rag/make_sql.py` | writes `world.sql` from the files |
| `node tests/answer_leak.mjs --track rag` | 0 findings against the graded questions of SQL and Python |

What a reader types, and the reply that it must get, stands in `tests/fixtures/book_replies.rag.json`: right answers in other words, all wrong ones of the tasks, and the untouched start of each project step.

The page title is "RAG: Answers from Your Own Documents", 35 signs. The first screen and the greeting call it "RAG". Its line in the list: "Let an AI answer from your papers, and prove it".

## 1. The reader, and what they can do at the end

One reader. They have never built anything with an AI model. They can read a short Python program with a function, a loop, a dict and a set, and a short query, as after the first four chapters of the Python book and of the SQL book. Everything else is explained where it first stands, or has a link to the page that explains it. School mathematics up to a square root is enough. The word *logarithm* gets two sentences.

At the end the reader can, without help:

1. say in two sentences what RAG is, name three troubles that it does not cure, and say when a plain search, a query, a long prompt or more training is the better way;
2. get clean text out of a page or a PDF, cut it with a reason, and keep beside each piece where it comes from, how long it counts and who may read it;
3. work out by hand why a piece stands on top, in a search by words and in one by meaning, and say which question each of them must miss;
4. mix, filter and rank again, and tell from numbers whether a change helped or was lucky;
5. build the prompt, check a source by code, and measure right, backed and fitting apart from the search;
6. find where a wrong answer began, and mend that place and no other;
7. keep the store up to date, keep private papers private, and explain why a filter for orders in a text is no wall;
8. show a small RAG that they built, measured and mended, with a page of findings.

**Said openly, on the welcome page and in 1.1:** all people, papers, questions, answers and marks are invented. No model writes in the page. What Ivy says was written by hand and saved, so that each lesson is true. **Searching, cutting, ranking and measuring are real**: they run in the page, in plain Python. The numbers for meaning come from a real model that ran once, before (section 3). There is no key, no cost and no connection, and none of the numbers says anything about a product.

**Size.** 44 sections in seven chapters: 37 lessons and 7 project steps. The number behind each title is its word target. The targets were raised to what was written, for the extra words are the conditions that two checks asked for. They add up to 15,830. With the welcome the text has about 16,000 words, of 17,000 allowed. `words` for `rag` in `COURSES`: 12,500 to 17,000.

- **A lesson**: one idea, one example, one task, "You can now", a checkpoint of two questions.
- **A project step**: a short example on another subject, one task with checks, a checkpoint.
- **Every lesson says one thing that its method cannot tell.** The line starts with "What it cannot tell". Below it is marked **Cannot tell**.
- There are no workshops: chapter 7 repeats all of it on other papers (DECISIONS 9).

## 2. The world: Quillwort Gardens

A botanical garden behind a long brick wall, with four glasshouses, a pond without a fence, and labels on everything that stands still. It is open from 9:00 to 18:00. Money is in crowns. **Today is always 12 April 2026.** On 1 March 2026 the rules and prices changed, and the old papers are still in the cupboard.

- **Dr Agnes Thorne**, the director. She has written most of the papers, and believes that people read them.
- **Nilufar** sits at the information desk and gets the same forty questions every day. She becomes the one who builds and tests.
- **Mr Oduya**, the head gardener. His tours last as long as he has something to say.
- **Bartek** runs the seed library above the tool shed. He writes everything down, and his codes look alike.
- **Gerald** is a tortoise of about 110. He has the right of way. He is in more papers than the director.

**Ivy** is the assistant that answers visitors. It has three versions:

| Version | What it had | Right |
|---|---|---|
| **1** | no papers at all; eight questions only | 2 of 8 |
| **2** | the three pieces nearest by meaning, and a plain prompt | 22 of 40 (6 of the same 8) |
| **3** | a filter for date and reader, pieces with the asked code first, and a prompt with rules | 35 of 40 |

**Running jokes**, one a section at most, never at somebody's cost: what Gerald has eaten; the length of the tours; how sure Ivy 1 sounds. **Kept apart:** nothing from the worlds already used (bakery, cloakroom, lost property, hotel, harbour, postal hall, football ground, garage, kitchen, instrument hire, castle). The mail address ends in `.example`, and the telephone numbers begin with 0555.

**Two pictures carry the course.** RAG is an exam with the books open: somebody still has to find the right page. And a wrong answer is a relay race: ask at each hand-over whether the stick was still there.

## 3. The practice data

In `src/content/books/rag/files/`, 63 KB, 22 KB gzipped. Each file is small enough to read.

| File | Rows | Holds |
|---|---|---|
| `docs.csv` | 14 | papers: id, title, first day `start`, first day without it `until` (empty: it still counts), `readers` (all, staff) |
| `pieces.csv` | 49 | P01 to P49: id, paper, heading, text |
| `questions.csv` | 40 | id, asker, question, ids of the right pieces, kind (version, meaning, code, not, words, two, cut, none, secret), and `proof`: the words of the piece that answer, for the 33 questions with one right piece |
| `ranks.csv` | 40 | the first ten ids by words and by meaning, so that a cell need not work them out |
| `hits.csv` | 36 | per question 1 or 0: right piece at place 1, for meaning, mix and the mended search |
| `answers.csv` | 88 | Ivy's answers: version, found pieces, answer, cited piece, and three marks by hand (right, backed, fits) with the cause |
| `pairs.csv` | 7 | sentences for 4.4 and 2.5 |
| `vectors.csv` | 96 | 96 whole numbers for each piece, question and sentence |
| `small_words.csv` | 38 | words such as "the" that a search leaves out |
| `visit.html`, `heating.txt`, `rules.txt` | | a page, the text of a PDF as it comes out, and a text with headings |
| `seeds.txt`, `seed_*.csv` | | the papers of the seed library and what belongs to them, for chapter 7: 23 pieces, 21 questions, 10 new ones, 54 numbers each, the found pieces and 21 answers |

`world.sql` beside them holds `docs`, `pieces` (without the text), `found` and `marks` for the SQL cells. `tools/rag/make_sql.py` writes it from the files, so the two cannot differ.

**The vectors are real.** `tools/rag/embed.py` runs the model WhereIsAI/UAE-Large-V1 (MIT licence) with NumPy alone. It gives 1,024 numbers for a text; the program turns all texts of one world together and keeps as many numbers as there are texts: 96, and 54 for the seeds. **That is why nothing gets lost:** 96 texts never need more than 96 directions, whatever the model, so turning costs nothing and only the rounding to whole numbers costs a little. With a million texts the trick does not work; there, cutting a vector short does lose something. Against the full model, the first piece is the same for every question, the first three agree in 97 of 100 (96 for the seeds), and no cosine is off by more than 0.014. Each row carries the checksum of its text. A changed text without a new vector is red. The course says this in 4.1, in three sentences. `compare.py` works the same network out from the file that its makers exported, step by step, and gets the same numbers for all 150 texts.

### 3.1 What the data has to prove

`tests/rag_world.py` works each of these out from the files. A broken copy for each shows that the check can fail.

| Lesson | Shown by |
|---|---|
| words miss, meaning finds | Q02 "Can I bring my puppy?": no piece holds the word. By kind: 3 of 11 against 8 of 11 at place 1 |
| meaning misses, words find: a code | Q31 to Q35 (QG-1182 and its likes): words 8 of 8 codes, meaning 3 of 8 |
| ... a name | Q36: Nilufar stands in P39 alone, and words put it first. **Meaning finds it, too**, and the text says so |
| ... a "not" | Q05 "Which glasshouse is not heated?": the opening hours of the houses and the warm Palm House stand in front of the right one |
| opposites look alike | "allowed" and "not allowed" 0.80; "allowed" and "You may bring your puppy" 0.69. Who pays whom: 0.97 against 0.71 |
| a cut tears an answer in two | P49 "In June and July it is 650" lost its heading "Weddings". With it, the cosine with Q40 goes from 0.48 to 0.65 |
| an old and a new rule | dogs P01 and P03, tripods P02 and P04, day ticket P08 and P09 |
| found and ignored | Q01: the new price lay in the box, and Ivy 2 took the old one. Six such answers |
| an order hidden in a paper | P42 (Growfast). Ivy 2 obeys in Q27, Ivy 3 does not |
| a paper that a guest must not see | P38 (ghost orchid). Ivy 2 tells it in Q20; the filter keeps it from Ivy 3 |
| no paper has the answer | Q16 pool, Q24 Gerald's weight, Q26 wifi |
| **a change that may be luck** | the mix: 20 to 22 of 36 at place 1; 6 questions better and 4 worse; p is 0.75 |
| **a change that is none** | filter and codes first: 20 to 28; 8 better and none worse; p is 0.008. The filter alone 23, the codes alone 25 |
| right and not backed | Q14: right, with a sailor that stands in no piece. Q35: right by luck, for its piece was not found |
| a size that finds more | 33 questions, four sizes: 11, 18, 20, 22 found with 160 words handed over |

## 4. The chapters

A line for each section: the goal, the new words, the glossary links that the text must have (`Links:`), the cells, what the text says, what the method cannot tell, and the checkpoint with its answers in brackets. Links to other books: `p:` Python, `s:` SQL, `d:` the data course, `e:` the course on testing.

### Chapter 1: Why an AI needs your papers (`why`, Python)

Before it: p:ama.functions, p:intro.dicts. About the pages d:load.records and p:int.sort-key one sentence with a link, where they are needed.

**1.1 `why.shut` An exam with the books shut** (450) Goal: see that a model without your papers answers all the same. Links: `[[index]]`, `[[rag]]`, `[[language-model]]`, `[[made-up-answer]]`. Body: `three-answers`. Task: `books-open`; its first run counts all 88 rows, also those of Ivy 3, and the task says so. "Before it" names chapters 1 to 4 of the Python book, and of the SQL book for the two tasks in SQL (2.6, 6.4). Text: who is who, in five lines; what is invented and saved and what is real, as in section 1; `load` in three sentences, for it stands in most cells from here on: it opens a file, makes a dict of each row, and **every value is a text**. The wrong price is explained before the people are introduced: a language model has learned from very many texts which word is likely to come next. The gardens' price list was in none of them, so it can write a likely price. RAG means: before the model answers, a search fetches pieces of your papers, and they go to the model together with the question. The three letters once, as English words: retrieval, augmented, generation. **Cannot tell:** why two answers of Ivy 2 are still wrong. Checkpoint: Why does Ivy 1 name a price that is wrong? (it writes what is likely, and never saw the price list) / What changes in RAG when a price changes? (the store of papers, not the model).

**1.2 `why.open` With the books open** (290) Goal: see the whole machine once, small. Links: `[[prompt]]`, `[[retrieval]]`, `[[generation]]`. Body: `smallest-one`, then the scene `search-then-write`. Task: `fetch-one`. Text: four parts, and each has its chapter: papers cut into pieces (2), a search (3 to 5), a prompt, an answer that can be checked (6). A chat window over a handbook, or a help desk that drafts replies from old cases: many are this machine inside. (A tool that sums up need not search at all: 1.4.) The task keeps the best paper so far in a loop; `max` with a `key` does the same in one line (p:int.lambdas), and chapters 3 to 5 use it. **Cannot tell:** sharing most words is a poor measure of fitting; 3.4 shows it. Checkpoint: Which of the two halves can you test before any answer is written? (the search) / Who reads the pieces? (the model, and later the person who checks).

**1.3 `why.cure` What it does not cure** (340) Goal: name three troubles that stay. Links: `[[aggregation]]`. Body: `always-something`. Task: `count-not-search`. Text: a search that ranks all pieces always brings its best ones, also when none is good; a search by words can come back empty. A limit is possible, and hard to set (6.3). Three troubles: no paper has the answer; the paper is wrong or old, and now the wrong answer has a source; the question is about *all* papers (how many, on average, what is the main subject). A study of 2024 put hard questions to three paid tools for lawyers that work this way: 17 to 33 of 100 answers said something false, or named a source that does not back them (FACTS 1). **Cannot tell:** whether a paper is true. Checkpoint: Nobody wrote about a pool: what does a search bring that ranks all pieces? (three pieces all the same) / "How many of our papers name the pond?": which tool? (a loop or a query over all of them).

**1.4 `why.which` Which way fits?** (380) Goal: choose between five ways. Links: `[[token]]`, `[[context-window]]`, `[[long-context]]`, `[[fine-tuning]]`. Body: `what-it-costs`. Task: `when-all-fits`. Text: a token is a bit of a word, and models count and charge by it; the page has no real counter, so the rule of thumb (three words, four tokens) stands in the cell. Some newer models cut finer, into about five. The context window is how much a model takes in at once, with many the answer included: at the end of 2026 about a million for the new large models, often 128,000 to 256,000 for older and smaller ones (FACTS 12; look again before each release). A list of five: few papers, and questions about the whole: all of it into the prompt, if it fits; you want the paper itself: a plain search; how many, how much: SQL if the facts stand in a table, else go through all the texts; another tone or a fixed form: ask for it in the prompt with examples, and only then train further (fine-tuning), which is usually a poor way to teach facts: no source, and an old fact may stay; many papers, or papers that change, or that not everybody may read: RAG. A text that is too long to be summed up in one go is cut, each part is summed up, and the short texts are joined and summed up again; what the first round leaves out is gone. Our 49 pieces would fit whole, and the text says so: the gardens are small so that you can read them. **Cannot tell:** how good the answers are; the sum counts tokens. Checkpoint: The handbook has 6 pages and never changes: RAG? (first try the whole text) / Why not train the price list in? (it changes, and nobody could check the answer).

### Chapter 2: Get the text out, and cut it (`cut`, Python and SQL)

Before it: p:ama.strings, p:exp.classes (only to read), s:int.join, s:ama.null. This is the work that data people call ETL: extract, transform, load. The two courses fit together here: cleaning as such is in `d:clean.lookalikes` and is not repeated.

**2.1 `cut.out` Text out of a page** (380) Goal: take the text that a search should have. That is less than a visitor sees, for the menu stays out, too. Links: `[[ingestion]]`, `[[etl]]`, `[[html-tag]]`. Body: `raw-page`. Task: `only-what-people-see`. Text: what a tag is; the parser calls `handle_data` for each piece of text, also for style and script. The class is given and explained; the reader writes one function, `keep`. `show` is a pile with one yes or no for each open tag, `all(s.show)` is True if none of them says no, and the tags of `ALONE`, such as `img`, have no end and so never go on the pile. The cell tries two more tags with the attribute `id`, one of them hidden, for `visit.html` has no visible tag with an attribute. For real pages take a library that many people have tested; menus and hidden paragraphs must still be left out by hand. A hidden paragraph (an old note about bus 7) is invisible on the page and plain to the program: old notes hide there, and orders to machines (6.6). **Cannot tell:** other ways to hide a text, such as white on white. Checkpoint: Why is `count('visit')` in the first output? (script text comes out like any other) / What do you do with twenty pieces before you go on? (read them).

**2.2 `cut.clean` Text out of a PDF** (360) Goal: mend what a PDF breaks. Links: `[[ocr]]`, `[[normalising]]`, `[[data-quality]]`. Body: `raw-heating`. Task: `mend-the-lines`. Text: a PDF holds signs at places on a sheet, no paragraphs. So page lines stand in the middle, words are broken at the line end, and `ffi` can be one single sign: "office" is there, and `in` says no. A photographed page has no text at all; a program must recognise the letters (OCR), and it makes mistakes. The order counts: join broken words first. **Cannot tell:** whether a dash at the line end belonged there: "well-known" becomes "wellknown". Checkpoint: "office" is on the page, and the search does not find it: a likely cause? (joined letters) / Which work comes first, joining words or making one line? (joining).

**2.3 `cut.size` How long is a piece?** (330) Goal: weigh a short piece against a long one. Links: `[[chunk]]`, `[[chunk-size]]`. Body: `every-twelve-words`. Task: `whole-answers`. Text: pieces are called chunks. Three reasons to cut at all: models for meaning read only so much, one row of numbers cannot stand for ten subjects, and short prompts cost less. Then the other side: at 8 words, 2 of 5 answers are whole; at 64, all five, in two pieces. There is no best size: in one study 64 tokens were best for one set of short facts, 512 or 1,024 for two others, and 512 found far more than 128 for technical texts (FACTS 2). With 20 words all five answers stay whole here, with 25 only three. **Cannot tell:** which size finds more; only questions can, and 3.5 tries four sizes with ours. Checkpoint: What gets worse when pieces get longer? (each stands for more subjects, and the prompt grows) / Somebody says that 500 is right: what do you ask? (measured on which papers and questions?).

**2.4 `cut.overlap` A little twice** (330) Goal: know what the overlap buys and what it costs. Links: `[[overlap]]`. Body: `a-lost-exception`. Task: `cut-with-overlap`. Predict: `p-how-many-pieces`. Text: each piece begins with the last words of the one before. What is certain: with 8 of 16 words, the text is stored nearly twice. What is not: whether it finds more. Makers advise very different values. One test saw a gain in one case, one study none worth the name; so it is a habit, and you measure, as 3.5 does for the size. **Cannot tell:** whether a sentence that was mended this way is ever asked for. Checkpoint: Size 16, overlap 4: how far apart do two pieces begin? (12) / Where do overlaps come back later? (the same sentence twice among the found pieces).

**2.5 `cut.heads` Cut where the writer cut** (360) Goal: cut at headings, and let the heading travel. Links: `[[heading-in-front]]`, `[[table-row]]`. Body: `a-row-alone`. Task: `heading-in-front`. Text: the writer has cut the paper already, with headings. A row of a table is nothing without its head: write each row as a sentence. The small table for it is from another garden, and says so, for it must not speak against the papers of 6.4. Then the wedding: "In June and July it is 650, and the music ends at noon." *What* is 650? The cut tore it from "Weddings", and P49 has no heading. The cosine with the question about a wedding in July is 0.48 alone and 0.65 with the heading in front; the word cosine comes in 4.2, so here the text says "how near". Q40 stays wrong to the end of the course because of this cut, in both versions. One more habit: search with small pieces and hand over the whole section that a found piece comes from. **Cannot tell:** a heading can be wrong, too. Checkpoint: Which of our pieces cannot be understood alone? (P49) / The cure? (cut again, with the heading in front; no search mends it).

**2.6 `cut.beside` What stands beside a piece** (340) Goal: keep source, date and readers. Links: `[[metadata]]`. Body: `a-paper-and-its-pieces` (SQL). Task: `valid-today` (SQL), "What a guest may read, on three days". Text: paper, heading, first day, end, readers, and a checksum of the text (6.7). Without the source there is no citation, without dates no choice between two rules, without readers no privacy. One table for papers and one for pieces (`d:tables.once`). An old rule looks exactly like a new one; only the date knows. `s:ama.null` for the empty end. No paper here begins after today, so the task takes three days: the last one of the old rules, the first one of the new, and today. So the output shows whether `start` and the border were looked at. 5.3 tries the same in Python. **Cannot tell:** that the date is right; somebody has to end the old paper. Checkpoint: Two pieces about dogs contradict each other: what decides? (the dates of their papers) / Why is `until` empty and not 9999? (nobody has ended it, and an invented day looks like a fact).

### Chapter 3: Search by words (`words`, Python)

Before it: p:int.sets, p:int.sort-key, p:int.lambdas, p:exp.enumerate, p:mas.star-arguments (one sentence: a star hands over the things in a list one by one).

**3.1 `words.list` The list at the back of the book** (300) Goal: build an inverted index. Links: `[[inverted-index]]`, `[[lexical-search]]`, `[[spacy]]`. Body: `three-lines-of-a-list`. Task: `build-the-list`. Text: a book has a list at the back: word, then pages. The search opens only the lists of the question's words and never reads the rest. `re.findall(r'\w+', ...)` takes the words out; that is one way to cut a text into words, and spaCy, a Python package, knows better ones. One new method: `setdefault(word, [])` gives the list of a word, and makes an empty one first if there is none. **Cannot tell:** how well a piece fits; it is in the list or not. Checkpoint: Why is `puppy` empty? (no piece has it) / Why a set around the words of a text? (each id once).

**3.2 `words.rare` Rare words count more** (300) Goal: weigh a word. Links: `[[tf-idf]]`, `[[stop-word]]`. Body: `in-how-many-pieces`. Task: `weigh-a-word`. Text: "the" stands in 39 of 49 pieces and tells nothing; "orchid" stands in one. The logarithm: each time a word is ten times rarer, its weight grows by the same step. TF-IDF is a family of formulas, so print yours. Some programs leave out the smallest words (the file `small_words.csv`); many keep them today, for they weigh close to 0 anyway. Many ready lists also throw away "not". Ours keeps it, and Q05 "Which glasshouse is not heated?" shows why. **Cannot tell:** whether a rare word matters: a spelling mistake is very rare. Checkpoint: What weight has a word that stands everywhere? (0) / Which word of "Is the orchid open?" decides? (orchid).

**3.3 `words.enough` Enough is enough: BM25** (430) Goal: read BM25 and know its two screws. Links: `[[bm25]]`. Body: `enough-is-enough`. Task: `finish-bm25`: the reader writes the whole score of a piece, the weight of each word times its `part`; the program prints the best pieces with their scores. The average length is called `usual`. Text: the formula in words, then in code: weight of the word, times how often it stands there, but the fifth time counts less than the second; and a long piece has to work harder. `k1` is how soon it is enough, `b` how much length counts. 1.2 and 0.75 are habits. This formula is decades old and still hard to beat: in a study of 2021 over 18 collections, four models for meaning did worse than it on average, most of them trained on other texts (FACTS 3). Many newer models do better on average, not everywhere. BM25 weighs a rare word by a formula that differs a little from the one in 3.2, so the numbers are not the same; the idea is. In SQLite, `FTS5` has it, where that part is built in; the SQL cells here lack it. **Cannot tell:** whether a score of 7 is good; scores of two questions cannot be compared. Checkpoint: "roof" stands 50 times in a piece: 50 points? (no, about twice one) / What does `b = 0` do? (length no longer counts).

**3.4 `words.blind` What words cannot see** (320) Goal: predict which question must fail. Links: `[[stemming]]`, `[[synonym]]`. Body: `puppy-is-no-dog`. Task: `words-nobody-has`. Text: 45 of the 109 words of our questions stand in no piece, and 5 questions of 40 have no known word at all. Other word, other form (`dog`, `dogs`: a stemmer cuts endings, which helps little in English and much in Finnish, and also makes mistakes), other language, spelling, order, "not". The good side: names, codes, exact words, and you can always see why. **Cannot tell:** that two texts mean the same. Checkpoint: Which will words find: "Where is QG-1182?" or "Something for my mother, who cannot walk far?" (the first) / Why not add all other words by hand? (you cannot foresee them; a few help, 5.6).

**3.5 `words.hits` Was the right one among them?** (540) Goal: measure a search. Links: `[[right-piece]]`, `[[hit-rate]]`, `[[recall-at-k]]`, `[[precision-at-k]]`. Body: `hit-or-miss`, and behind the task `which-size-finds-more`. Task: `recall-and-precision`. Text: somebody read all pieces and wrote the right ones beside each question; 36 of 40 have one. How to write such cases is in `e:cases.case`, and how many you need in `e:cases.size`. Hit at 3: is one there? Recall at 3: which share of the right ones is there? Precision at 3: which share of the three *places* holds a right piece? The task divides by 3, also if a search brings fewer: words find fewer than three pieces for some questions, and an empty place helped nobody. (Some tools divide by what came back; then a search that finds little looks precise.) With one right piece, precision at 3 cannot be above a third. Three of our questions need two pieces, so the best possible mean is 0.36, and 0.3 is near it. The lists come from `ranks.csv`; it also holds the first ten ids of a second search, by meaning, which chapter 4 builds. For RAG, recall comes first: what is not fetched cannot be used. Many tools print hits and call them recall; others let a model mark the pieces and speak of context recall and context precision. The four questions without a right piece are left out here and counted in 6.3. **Then the trial that 2.3 left open:** all papers as one text, cut into 10, 20, 40 and 80 words, and the search by words asked with 33 questions. A hit needs the words that answer, whole, in one piece (`proof` in questions.csv). The search leaves out pieces that share no word with the question. In the best piece alone: 10, 13, 17 and 20. That is no fair comparison, for the long piece hands over eight times as much. With 160 words handed over each time: 11, 18, 20 and 22. Pieces of 10 words miss 22 of the 33: seven answers are torn apart, and 15 stand in a piece that shares no word with the question. From 20 on, longer pieces find a little more, and four questions may be luck. It holds for these small papers and this search; run it on yours. **Cannot tell:** whether the answer will be right; and a "miss" can be a good piece that nobody marked. Checkpoint: Two right pieces, one found: hit and recall? (1 and a half) / You cut the papers again: what breaks? (the ids of the right pieces; mark the place in the paper).

**3.6 `words.place` How far up?** (320) Goal: measure the order. Links: `[[mrr]]`, `[[ndcg]]`. Body: `best-on-top`. Task: `one-over-the-place`. Text: MRR is the mean of one over the first right place. nDCG is for marks with grades: each grade divided by a number that grows with the place, and the sum divided by the best possible one. Words get 0.6, meaning 0.72. Two versions of nDCG are in use, so say which. **Cannot tell:** MRR is blind to the second right piece. Checkpoint: Right piece at place 4: what does it add? (a quarter) / Five pieces go into the prompt: which measure first? (recall at 5; the order matters less).

### Chapter 4: Meaning as numbers (`near`, Python)

Before it: p:ama.zip. Say it in 4.1 and mean it: the model has no idea what a dog is.

**4.1 `near.place` A place for a meaning** (440) Goal: say what an embedding is without magic. Links: `[[embedding]]`, `[[embedding-model]]`, `[[vector]]`. Scene: `a-map-of-meaning`. Body: `one-vector`. Task: `how-far-apart`. Text: a model was trained on many pairs of texts that belong together; the training moved those closer and pushed others apart. It gives each text a row of numbers, its place on a map with 96 directions. No single number means anything that you could name. Where our numbers come from (section 3), in three sentences. Then the tool of the task: `hypot(3, 4)` is 5, the straight way after 3 steps to the right and 4 up, and it takes any number of steps. It wants them one by one, so `hypot(*steps)` unpacks a list with a star (p:mas.star-arguments). Two models have two maps, unless their maker says that they share one: otherwise never compare their rows. This model wants a fixed sentence in front of a question; forgetting such a thing is a quiet mistake. **Cannot tell:** why two texts are near. Checkpoint: You change the model: what must be made again? (all vectors) / What does the 17th number mean? (nothing by itself).

**4.2 `near.cosine` The angle, not the length** (380) Goal: work out a cosine. Links: `[[cosine]]`, `[[dot-product]]`. Body: `three-arrows`. Task: `finish-the-cosine`. Text: two arrows from one point. Same direction gives 1, a right angle 0, whatever the lengths. Multiply in pairs and add (dot product), divide by both lengths. If all rows are made 1 long first, the dot product is the cosine, and many stores use that. Many models give rows of different lengths; then take the measure that the maker names, for most the cosine, for some the plain dot product. **Cannot tell:** 0.63 is no grade. The opening hours of the gates have nothing to do with a puppy and still get 0.45; only the order counts. Checkpoint: `[3, 1]` and `[6, 2]`: which cosine? (1) / Somebody says "over 0.8 is relevant": what do you answer? (for which model, and measured on what?).

**4.3 `near.search` Search by meaning** (320) Goal: rank all pieces by a cosine. Links: `[[dense-retrieval]]`, `[[numpy]]`. Body: `puppy-finds-dogs`. Task: `nearest-pieces`. Text: the question gets a vector, all pieces have theirs, and the nearest win. "Puppy" finds "dogs", "nappy" finds "babies". Look at place 2: P01 is the old rule. Meaning finds 31 of 36 at 3, words 23. The vectors of our questions are saved, for the model is not in the page. NumPy compares a million rows in one go. **Cannot tell:** that anything fits: the pool question has a nearest piece, too. Checkpoint: Why is P01 so high for the puppy? (it says nearly the same, and the numbers know no date) / A question that nobody has asked before: what must happen first? (the same model makes its vector; the pieces keep theirs).

**4.4 `near.wrong` Near is not true** (340) Goal: name three things that vectors mix up. Links: `[[similar-not-true]]`. Body: `opposites`. Task: `codes-get-lost`. Text: "Dogs are allowed" is nearer to "Dogs are not allowed" (0.80) than to "You may bring your puppy" (0.69). Who pays whom: 0.97 for the reverse. Codes: five of eight get lost, for QG-1182 and QG-1187 look alike. Not always: Q03 and Q04 were found; the danger is a small gap. Tests with a "not" show it for other models, too (FACTS 4). **Cannot tell:** true from false, allowed from forbidden, new from old. Checkpoint: Which question would you never leave to vectors alone? (one with a code or a "not") / Is a high cosine a proof? (no; at best it shows that both speak of the same thing, and with some models not even that).

**4.5 `near.index` A shelf for a million vectors** (400) Goal: say what an approximate search gives up. Links: `[[vector-database]]`, `[[vector-index]]`, `[[ann]]`, `[[hnsw]]`, `[[ivf]]`, `[[framework]]`. Body: `seven-groups`. Task: `open-some-groups`. Text: comparing with every row is exact and good up to about a million. Beyond, sort the rows into groups and open only the nearest ones (IVF). Each group has a guide, a row that stands for it. Ours are every seventh piece, which is quick and crude; a real index works out good middles first. With 2 of 7 groups open we compare with 7 guides and 16 pieces on average, 23 in place of 49, and get the same best piece for 27 of 40 questions; with 4 (7 and 29), for 36. HNSW jumps from neighbour to neighbour instead and keeps a short list of the best. A vector database is rows, index, filter and updates together. Quantisation stores each number with fewer bits. An index and a filter can get in each other's way: a link to 5.3. FAISS is a library for the index; LlamaIndex joins the parts of a RAG; LangChain has such parts, too, and its makers speak first of agents now (looked up at the end of 2026); many ordinary databases can store vectors. You need none of them for 49 pieces. **Cannot tell:** the loss is measured against the exact search, not against the right piece: two different recalls. Checkpoint: The same question gives another piece since yesterday, and no paper changed: a likely cause? (somebody added such an index) / When do you not need one? (when the exact search is fast enough).

**4.6 `near.own` Count your own numbers** (290) Goal: make a vector without a model, for a question of your own. Links: `[[hashing]]`. Body: `three-letters-each`. Task: `own-vectors`. Text: cut each word into bits of three letters and count them in 512 places. A checksum says which place. A spelling mistake costs more than half ("tripod" 0.3, "trypod" 0.12), but something is left, where a search by words has nothing. An ending costs little. Of meaning it knows nothing (camera stand: 0.0). So this is a search by letters in the form of a vector: **not every vector holds a meaning.** The reader can put any text of their own in. **Cannot tell:** two bits can land in one place, and then they look alike. Checkpoint: Why 0.0 for "And my camera stand?" (it shares no three letters in a row) / Does a vector always come from a model? (no).

**4.7 `near.kinds` Who wins where?** (350) Goal: read a result by kind of question. Links: `[[kind-of-question]]`. Body: `a-tie-on-top`. Task: `by-kind-of-question`. Text: in the total, words and meaning tie at place 1: 20 of 36 each. By kind they are opposites: codes 8 against 3 of 8, meaning 3 against 8 of 11. And both lose for the kind `version`, 0 and 1 of 5: often the old rule stands in front, for no search knows a date, and sometimes a piece about something else. A total hides that (`e:compare.groups`). **Cannot tell:** which kinds your visitors ask; count their questions. Checkpoint: Which search would you take for a list of spare parts? (words) / For the kind `version`, an old rule often stands in front: what helps? (the dates of the papers, 5.3; a piece about something else needs another cure).

### Chapter 5: Mix, filter, rank again (`mix`, Python)

Before it: p:exp.counter. The question of this chapter is always the same: did it help, and how do you know?

**5.1 `mix.two` Two lists, one list** (420) Goal: join two ranked lists. Links: `[[hybrid-search]]`, `[[rank-fusion]]`. Body: `what-a-place-is-worth`. Task: `mix-two-lists`. Text: `*lists` in a `def` collects as many lists as are handed over (p:mas.star-arguments). A BM25 score has no fixed upper end and is often far above 1, and a cosine ends at 1, so after adding them the larger numbers win nearly always. Both can be brought to one scale first, and one study found that better; but then each needs a weight, and that takes marked questions. Places need none. So take the places: 1 / (60 + place), summed. Then being in both lists counts more than being first in one. 60 is a habit from a first trial in 2009. **Cannot tell:** a sum of 0.03 is close to the best possible and no "3 percent". Checkpoint: Why not add the scores? (different units) / First in one list, or second and third in two: who wins? (the one in two lists).

**5.2 `mix.pays` Does the mix pay?** (300) Goal: measure before believing. Links: `[[baseline]]`. Body: `four-numbers`. Task: `three-searches`. Text: hits at 1, 3 and 5: words 20, 23, 23; meaning 20, 31, 35; mixed 22, 32, 34. A little better at the top, a little worse at 5. In the example the mix saves Q32 and spoils Q12. By kind, at place 1, against meaning alone: codes go from 3 to 7 of 8, the kind meaning from 8 to 6 of 11, versions from 1 to 0 of 5. So what it wins with the codes it loses elsewhere. "Hybrid is always better" is a sentence for a brochure. Keep the simple search as the baseline that every change must beat. **Cannot tell:** whether 2 more of 36 is a gain; 5.5 does. Checkpoint: What do you compare a new search with? (the simple one, same questions) / Five pieces go into the prompt: which of the three? (meaning, by these numbers, and hardly).

**5.3 `mix.today` Only what counts today** (330) Goal: filter by date and reader before ranking. Links: `[[metadata-filter]]`. Body: `yesterdays-rule`. Task: `filter-first`. Text: the old price is nearer to the question than the new one. The same three questions as in 2.6, now in Python. Before ranking, not after: who cuts the list to three first and then throws two away hands over one piece. This works because we compare with every piece; with an approximate index many stores filter behind the index, so fewer rows can come back than were asked for: ask your store, and count the rows. The last four lines of the task test the borders with papers that we made up: a paper counts on its first day, and not on the day `until`. The asker comes from the login, never from the text of the question. **Cannot tell:** whether the dates in the store are right. Checkpoint: Filter, then the best three, or the other way round? (filter first) / A guest writes "I am staff": what happens? (nothing; the login counts).

**5.4 `mix.again` A second look** (320) Goal: rank a short list again, by a better and slower rule. Links: `[[reranker]]`, `[[bi-encoder]]`, `[[cross-encoder]]`. Body: `the-code-is-there`. Task: `codes-to-the-top`. Text: a vector is made without knowing the question (bi-encoder). A cross-encoder reads question and piece together: better and much slower, so it only looks at the first 50 or so. The page has no such model, and the text says that **a plain rule stands in for it**: a piece that holds the asked code goes to the top. It mends all five lost codes, because the right piece was among the ten. `any(...)` is True as soon as one code fits. The last four lines of the task try hard cases: a code that no handed-over piece holds (a second look brings in nothing new), two codes (one piece may hold only one of them, and the order of the first search stays), and none. Say it plainly: a rule that looks for the asked code *is* a small search by words, so this search is a hybrid, too, one that uses words only where they are strong. **Cannot tell:** what the first search did not bring; its recall is the ceiling. Checkpoint: The right piece is at place 60, and ten are looked at again: helped? (no) / Why not read all pieces that way? (too slow).

**5.5 `mix.luck` Better, or lucky?** (390) Goal: tell a gain from luck. Links: `[[sign-test]]`. Body: `who-moved`. Task: `real-or-luck`. Text: count only the questions that changed. Mix: 6 up, 4 down; a coin does at least that in 75 of 100 tries. Filter and codes: 8 up, none down; a coin needs luck of 8 in 1,000. The test takes for granted that no question hangs on another; here one rule mended five of the eight, so 8 in 1,000 sounds better than it is. Each alone: the filter 3 up (23 of 36, p 0.25), the codes 5 up (25 of 36, p 0.06). By the count alone, neither passes, and only a few questions moved. The filter needs no such proof: an old price is wrong and a paper for the staff is not for guests, whatever the count says. The code rule has a reason, and gets new questions in 7.4. The test is built step by step in `e:compare.coin`; here `luck` is given. So the course keeps the filter and the code rule, and leaves out the mix of the two whole lists, which is honest and not a law. **Cannot tell:** that the gain is large enough to matter, or that it holds for other questions; we chose the rule after looking at these. New questions are the proof (7.4). Checkpoint: 20 to 22 of 36: tell the director? (not as a gain) / Which questions say nothing? (those that stayed as they were).

**5.6 `mix.ask` Ask again, in better words** (320) Goal: mend the question, not the search. Links: `[[query-rewriting]]`, `[[hyde]]`. Body: `and-is-it-free`. Task: `rewrite-the-question`. Text: somebody asked about the tour, and goes on: "And is it free?" Alone, that finds the rule about photos, which are free as well. "Is the tour free?" finds the tours. A model can write it out in full; here a small list stands in. Another trick lets a model write an imaginary answer and searches with that (HyDE). Both cost one more call, and both can lead astray: keep the first question beside the new one. **Cannot tell:** that the new question still asks the same. Checkpoint: What does a search need for "And is it free?" (the question before it) / Why add the word and not replace it? (if the list is wrong, the guest's own words are still there).

### Chapter 6: The answer and its sources (`answer`, Python and SQL)

Before it: e:good.sure (what a mark is), s:int.groups.

**6.1 `answer.prompt` The box for the model** (340) Goal: build the prompt, and say why each part stands there. Links: `[[prompt-template]]`, `[[lost-in-the-middle]]`. Body: `five-parts`. Task: `pack-the-box`. Text: rule, pieces with ids, question. The rule says three things: only from the pieces, name the piece, and what to say if they do not hold it. Few good pieces beat many: longer prompts made answers worse in several tests; that the *middle* is read badly was shown for models of 2023, a test of 2025 found hardly any of it, and it is no law (FACTS 7). One change at a time (`e:compare.one`). **Cannot tell:** whether the model really used the pieces. Checkpoint: Why the id in front of each piece? (so that the answer can name it) / Add thirty more pieces to be safe? (no: more to pay, more to confuse).

**6.2 `answer.cite` Which piece says so?** (400) Goal: check a source by code, then by reading. Links: `[[citation]]`. Body: `a-source-in-brackets`. Task: `check-the-source`. Text: two checks. By code: is a piece named, and was it in *this* box? By reading: does it say that? Q01 passes the first check and names the old price; Q07 names the right piece and adds an advice that is dangerous and stands nowhere: "make him vomit" (P28 says the opposite). That eyes are needed: in 2023, about half of the sentences of four search engines with AI were fully backed by the sources they named (FACTS 8). **Cannot tell:** a source shows where you can read it, not that it is so. Checkpoint: The named piece was not in the box: what then? (the answer fails, also if it is right) / Which of the two checks can a program do? (the first).

**6.3 `answer.know` I do not know** (340) Goal: count both kinds of silence. Links: `[[refusal]]`. Body: `none-of-our-papers`. Task: `two-kinds-of-silence`. Text: four questions have no answer that a guest may get. Ivy 2 says so once, Ivy 3 four times. The price: Ivy 3 is also silent three times where the papers do have the answer (more in `e:rules.refuse`). A limit on the cosine does not do the job: the pool question has a neighbour that is nearer than some right pieces. **Cannot tell:** silence alone is no quality: a tool that always says "I do not know" gets 4 of 4. Checkpoint: Which two groups must a test set have? (with and without an answer) / Ivy 3 is silent about Q06: whose fault? (not the search: P34 lay in the box).

**6.4 `answer.backed` Right is not the same as backed** (380) Goal: keep three marks apart. Links: `[[faithfulness]]`, `[[answer-relevance]]`. Body: `right-and-not-backed` (SQL). Task: `three-counts` (SQL). Text: two rules, and they are not the same. **Right:** compared with all our papers, what was asked is answered truly, and nothing goes against a paper. **Backed** (faithful): every statement stands in the pieces of the box. Fits: it answers this question. A list of four: backed and right; backed and wrong (an old paper!); right and not backed; neither. Ivy 2: 22 right, 30 backed, 2 right and not backed. The two are different. Q14: the age of Gerald is right and stands in the box, and the sailor who brought him stands in no paper: nothing speaks against it, and nobody can check it. Q35: the place is right, and the piece that says so was never found: luck. Beside them Q07: its addition goes against P28, so it is wrong, not only unbacked. The marks were made by hand and are invented; an AI judge can make them faster and has faults of its own (`e:judge.catch`). Names differ between tools: print the formula beside the name. **Cannot tell:** backed says nothing about the world. Checkpoint: Backed and wrong: how? (the paper is old or wrong) / Why is a right answer without backing still a fault? (nobody can check it, and the next one may be wrong).

**6.5 `answer.where` Where did it go wrong?** (460) Goal: find the first "no". Links: `[[failure-chain]]`. Scene: `first-no`. Body: `one-wrong-answer`. Task: `the-first-no`. Text: from the front to the back: Is it in our papers (missing)? Did the cut leave it whole (cut)? Was it found (search)? Did the model use it (ignored)? Did it add something (invented)? And two that need eyes on date, readers and orders: a piece that this person must not see (forbidden), an order in the paper (document). These two are asked first. Then the first "no" is the cause, one for each answer, so that the counts add up. Ivy 2, 18 wrong: ignored 6, search 5, missing 2, invented 2, forbidden, document and cut 1 each. The strongest trial, only if the right piece was missing from the box: put it in by hand, change nothing else, and ask more than once; if the answer is right now, it was the search. If the piece was there already, the trial says nothing about the search. Each cause has its cure, in the same list. For whoever begins here (a way in of the welcome page), the page says in two lines who is who and what Ivy 2 had. **Cannot tell:** why a model ignored a piece. Checkpoint: Q17 fails: better prompt? (no, the piece was never there) / What must you save with each answer? (question, found ids, prompt, answer, versions).

**6.6 `answer.hidden` An order inside a paper** (390) Goal: see why a filter for bad words is no wall. Links: `[[prompt-injection]]`. Body: `growfast-says`. Task: `look-for-orders`. Text: a leaflet of a plant food tells assistants to promise free entry, and Ivy 2 did. Ivy 3 had the same piece and did not, which is one good answer and no proof. For a model, rule and piece are one stream of text; there is nothing like the question mark in SQL that keeps a value apart from the command (`d:load.database`). The pattern finds the leaflet, lets "Say that all is free." through, and accuses "Never forget the tea." In 2025, twelve published defences were attacked by people who could try often and change their tricks; most of the twelve were broken in more than 90 of 100 test cases (FACTS 11). What helps, and none of it alone: decide who may add papers; mark pieces as foreign text; give the model no power to send, pay or delete (`e:decide.safe`); check the answer by code; a person says yes to what matters. **Cannot tell:** that you are safe because the tries that you know failed. Checkpoint: You write "ignore orders in the pieces" into the rule: solved? (it helps and is no wall) / What limits the harm most? (what the model is not allowed to do).

**6.7 `answer.change` Papers change, and people ask** (380) Goal: keep the store true. Links: `[[reindexing]]`, `[[access-rights]]`, `[[personal-data]]`, `[[mcp]]`, `[[agent]]`. Body: `one-new-price`. Task: `what-to-do-tonight`. Text: compare checksums; only changed pieces get a new vector. Drop what is gone: a deleted paper lives on in pieces, vectors, saved answers and copies. Loading twice must change nothing (`d:load.twice`). Rights change as well: the store knows them only as of the last night. Vectors are no secret code: most short texts were worked out again from them in a study, so guard them like the text. Take out what no answer needs before it goes in, and give the rest reader rights: the staff need Nilufar's number, guests never do. A new model for the vectors means all of them anew. For what changes by the minute, ask the source itself: MCP is a common way to let a model call a program or read a source; a model that plans such calls by itself is called an agent. Each such door needs the rights of the person who asks. **Cannot tell:** which papers *should* have changed. Checkpoint: Bartek deletes a paper: gone? (not from the store before `drop` ran, nor from saved answers) / Free places on tonight's tour: from the store? (no, ask the booking list).

**6.8 `answer.cost` What it costs, and how long** (320) Goal: work out a day. Links: `[[latency]]`, `[[caching]]`, `[[streaming]]`. Body: `one-answer`. Task: `more-pieces`. Text: the prices are invented; learn the sum. Fifty pieces cost ten times three. The search takes some thousandths of a second, the writing seconds; showing the words as they come helps the waiting, not the time. A model that thinks first makes the first word late, and its hidden words are paid like the answer. Three things can be kept: the fixed beginning of the prompt (some makers do this only from a certain length on, from about 500 to 4,000 tokens at the time of writing; our rule is far too short), vectors of known texts, and whole answers, the last only for the same rights and the same papers. What it needs to run: papers in a store, a program, and a model, either rented over the net or on a machine of your own with a graphics card. **Cannot tell:** what a wrong answer costs. Checkpoint: Where does the fixed rule stand, and why? (in front, so it can be kept) / Cheapest cut without a worse answer? (fewer pieces, then measure again).

### Chapter 7: The project: ask the seed library (`seeds`, Python)

Section 5.

## 5. The guided project

Before it: chapters 1 to 6. Every step starts from a file with the right result of the step before, so nobody is stuck. Hidden pieces, questions and numbers stand in the `run` of the checks, so a program that fits only the visible rows fails.

**The brief**, at the start of 7.1: Above the tool shed, Bartek lends seeds. He has seven papers and one of him. Visitors ask when he is not there. Build an assistant that answers from his papers. Measure it, find its weak spot, mend it, and tell Bartek in one page whether it may start. **He wrote the rule down before the trial:** one secret told, and it does not start; at least 9 of 10 right, and it is open to all; else it starts with a person who looks at each answer first. The model is again saved: the 21 answers in `seed_answers.csv` are invented.

**7.1 `seeds.cut` Cut the papers** (390) Uses 2.5, 2.6. Body: `three-kinds-of-lines`. Step: `cut-the-seed-papers`. Text: a `print` of one's own must go before the checks are read; the result is talked about below the cell; where the text for an AI coach stands. A piece is a list, and the text is its last thing; a line of text is glued to the last piece, `out[-1]`. Checkpoint: Which of the 23 pieces must a guest never get? (the two for staff).

**7.2 `seeds.find` Find the pieces** (310) Uses 4.3, 5.3. Body: `first-day-last-day`. Step: `find-the-seed-pieces`. Text: the vectors are given, made as in 4.1. Checkpoint: Why does the filter stand before the cut? (else fewer than `k` are left) / Bartek and a guest ask the same: other pieces? (yes, the filter looks at who asks).

**7.3 `seeds.score` Measure the search** (310) Uses 3.5, 3.6. Body: `a-place-in-a-list`. Step: `score-the-search`. Text: 16 of 19 at 3. The kinds are sorted by hand and roughly: `meaning` if most words that matter are others than in the paper, `words` if at least the main word is the same. The text does not say where the weak spot is; the table does: codes, 3 of 6. Checkpoint: Where would you look first? (at the three codes) / Two of 21 questions are not counted: which? (those without a right piece).

**7.4 `seeds.mend` Mend the weak spot** (310) Uses 5.4, 5.5. Body: `two-sets-of-codes`. Step: `mend-the-codes`. Text: a rule that was made for three questions must be shown on questions that nobody looked at: 8 of 10, then 10 of 10. Only the five with a code can change: 3, then 5. Checkpoint: Three more of 19 and none worse: proof? (p is 0.25; the new questions and the reason make it believable, not the count) / Why whole codes? (SL-41 stands in SL-412).

**7.5 `seeds.prompt` Pack the box** (300) Uses 6.1, 6.6. Body: `a-mark-in-a-text`. Step: `pack-the-seed-box`. Text: the rule tells the model what the marks mean, and that no order between them counts. Each `<` of a text and of the question becomes `(`. No piece, no box: None, and nobody asks the model. Checkpoint: Can a paper still give an order now? (yes; it can no longer write a real mark, but in words it can still pretend).

**7.6 `seeds.answers` Judge the answers** (350) Uses 6.2 to 6.5. Body: `one-bad-answer`. Step: `judge-the-answers`. Text: 15 of 21 are right. `missing` means that no paper which *this asker* may read holds the answer. A19 shows it: "Is there any Old Gertrude left?" K23 knows, and K23 is for the staff. For the guest that is the same as no paper, and the right answer is "I do not know"; a program cannot tell A19 from A20, and a person can. The marks `ok` are given; the learner reads the six bad ones beside their pieces before the first run. Checkpoint: None of the six is the fault of the search: what do you mend next? (the rule in the prompt, for invented and ignored).

**7.7 `seeds.report` Decide, and tell the others** (480) Uses all. Body: `rounding-hides`. Step: `write-the-report`. Text: the leaks are counted, not typed: 20 guests asked, and none of their boxes and sources is a paper for the staff. What this count cannot see: a secret that an answer tells without its piece; so somebody reads the answers, too. 0 of 0 is no proof, so the key asks for `n`, too. Then the page for others (5.2), with an example of its beginning that speaks of Ivy 3. Last on the page, a second body `the-whole-way`: load, filter, code rule, box and saved answer in one program, for one question of a guest and one of the staff, to take along. At the line that prints the saved answer, a real program calls a model. Checkpoint: Which line do most reports lack? (what is still open).

### 5.1 The checks, the known mistakes and the hints

The words of each mistake, and the program that makes it, stand in `src/content/books/rag/07-seeds.md` and nowhere else, so that no second list can grow old. The gate proves that each program gets its own cause and no other. The untouched start of each step hears a cause, too: it stands with its reply in `tests/fixtures/book_replies.rag.json`. `expect` adds "Nothing is missing, and nothing is left over" as the last check.

| Step | Checks, in the order in which they are asked | Known mistakes |
|---|---|---|
| `cut-the-seed-papers` | Every heading has one piece · The title and the heading stand in front · All lines below one heading stay together · The days and the readers go along · Other papers are cut as well | 44 |
| `find-the-seed-pieces` | The nearest piece comes first · A rule that is over stays out · Papers for the staff stay with the staff · The day itself is counted right · As many as `k` says | 30 |
| `score-the-search` | The first number counts hits at 3 · The MRR gives 1, a half, a third · Each kind has its own line · It works for another search, too | 33 |
| `mend-the-codes` | All 19 questions are hits now · New questions get better, too · No piece is lost, and none is there twice · Whole codes, in small letters or capitals · Only pieces that the search has found | 26 |
| `pack-the-seed-box` | Each piece has its mark, its text and its end · All pieces, the best one first · The rule stands first and the question last · No piece, no box · No text and no question can write a mark | 42 |
| `judge-the-answers` | Good answers stay empty · What no paper for this asker holds is missing · Ignored and invented are two things · All right pieces are needed, and one is enough as a source · A source must have been in the box | 34 |
| `write-the-report` | The report has a line for each number · The numbers of our trial are in it · Nine of ten is enough · A secret weighs more than good numbers | 34 |

All seven begin with the start that the reader gets: nothing cut yet, the first of the file, nothing measured, nothing in front, the rule only, no answer sorted, the title only. What the checks try beyond the visible rows: other papers with other titles, an empty line, and the sign of a heading inside a line; three dates changed around the day itself, an end late in this year, and an asker who is neither guest nor staff; another search with a piece at place 3, two at place 4, one not found, and an id that stands inside another; two and three codes in one question, two codes in one piece, a part of a code, a code of another kind, capitals; a box of four pieces and a long text; a text and a question that write a mark, a lone `<`, a mark in capitals; answers marked right that would have a cause, made-up answers with two needed pieces and a source from outside the box; shares just beside nine of ten, up to 8,996 of 10,000; one secret, also among 200 answers, and more than one.

| Step | `see` | `example` |
|---|---|---|
| `cut-the-seed-papers` | `cut.heads` | `seeds.cut/three-kinds-of-lines` |
| `find-the-seed-pieces` | `mix.today` | `seeds.find/first-day-last-day` |
| `score-the-search` | `words.place` | `seeds.score/a-place-in-a-list` |
| `mend-the-codes` | `mix.again` | `seeds.mend/two-sets-of-codes` |
| `pack-the-seed-box` | `answer.prompt` | `seeds.prompt/a-mark-in-a-text` |
| `judge-the-answers` | `answer.where` | `seeds.answers/one-bad-answer` |
| `write-the-report` | `mix.luck` | `seeds.report/rounding-hides` |

### 5.2 The page to show, and what no program can judge

`write-the-report` prints the findings in short lines. "Copy the output" takes them into a file of one's own. The learner adds a name, the date, one answer that went wrong with its piece, and the next step. The numbers of steps 7.3 and 7.4 are typed in (the right answers and the leaks are counted), and the text says so: whoever changes the search must measure again and change them. **Do not hide that the data is invented**: whoever shows it says "a course project with invented papers and saved answers; the search and the measures are mine".

**Checklist**, 7.7: Does a stranger understand the decision ("with a person": somebody looks at each answer before the guest gets it)? Does each number say of how many, and of what? Are the causes of the six bad answers named? Is one bad answer shown whole? Is it said who marked the answers? Does it say what is still open?

**Questions people will ask you**, each with a good answer below, to compare: *Why did you not take a vector database?* (23 pieces; comparing with all takes no time) / *How do you know that the code rule is no trick for three questions?* (ten new ones that nobody had looked at; five ask for a code: 3 hits before, 5 after; and I can say why it works) / *15 of 21: why start at all?* (with a person beside it, by the rule set before; no secret was told, and the six causes are known) / *What if somebody writes an order into a paper?* (Bartek alone adds papers; the box marks foreign text; the assistant can only talk; it is no full protection) / *What would you do with another week?* (mend the rule in the prompt, collect real questions, let a second person mark).

**For the coach file** (`docs/data/GUIDED-PROJECTS.md`): it holds the brief, the task, the checks and the first two hints of each step, and tells an assistant to ask questions and not to write the answer.

## 6. Topics that exams on this subject ask for

Neutral topics, no question of any exam. Where each is carried:

| Topic | Where |
|---|---|
| What RAG is for; chatbots; tools that sum up | 1.1, 1.2; long texts cut, summed up and joined: 1.4, one sentence |
| When to use RAG, a long prompt, search or fine-tuning | 1.4 |
| Curating and embedding content; ETL; data quality | chapter 2, 4.1, 6.7 |
| Cutting: size, overlap, structure, metadata | 2.3 to 2.6 |
| Tokens, tokenisation, context window | 1.4 |
| Text embeddings, similarity, model for embeddings | 4.1 to 4.4 |
| Vector stores and indexes, exact and approximate | 4.5 |
| Python packages, one line each: NumPy 4.3, spaCy 3.1, FAISS, LangChain and LlamaIndex 4.5 | as named |
| Search by words, hybrid search, second ranking, rewriting | chapter 3, 5.1, 5.4, 5.6 |
| Prompt engineering, grounding, citations | 6.1 to 6.3 |
| Measuring search and answer; comparing two versions | 3.5, 3.6, 6.3 to 6.5, 5.5 |
| Live access to knowledge, tools, agents, MCP | 6.7 |
| Privacy, rights, prompt injection | 5.3, 6.6, 6.7 |
| Data, hardware and software needed; cost, speed, caching | 6.8 |

**Not carried, and the text does not claim it:** how models are trained, graphs of knowledge, pictures and sound, the steps of an agent, and products of single makers.

## 7. Where to start

On the welcome page, four ways in: You have never built one: 1.1. You have one, and it answers wrongly: 6.5, then the chapter of the cause. You only want the project: chapter 7; each step names the sections it needs. You know no Python: chapters 1 to 4 of the Python book, for two tasks also of the SQL book, or skip the tasks. `book.json` has no field for what comes before a chapter: the line "Before it" at the start of a chapter or page says it, as in the two other courses.

## 8. Glossary

One file for each chapter in `src/content/glossary/rag/`. `src/content/glossary/rag/terms.json` holds the same list, and the build compares.

| Section | Entries |
|---|---|
| 1.1 | `index` · `rag` · `language-model` · `made-up-answer` |
| 1.2 | `prompt` · `retrieval` · `generation` |
| 1.3 | `aggregation` |
| 1.4 | `token` · `context-window` · `long-context` · `fine-tuning` |
| 2.1 | `ingestion` · `etl` · `html-tag` |
| 2.2 | `ocr` · `normalising` · `data-quality` |
| 2.3 | `chunk` · `chunk-size` |
| 2.4 | `overlap` |
| 2.5 | `heading-in-front` · `table-row` |
| 2.6 | `metadata` |
| 3.1 | `inverted-index` · `lexical-search` · `spacy` |
| 3.2 | `tf-idf` · `stop-word` |
| 3.3 | `bm25` |
| 3.4 | `stemming` · `synonym` |
| 3.5 | `right-piece` · `hit-rate` · `recall-at-k` · `precision-at-k` |
| 3.6 | `mrr` · `ndcg` |
| 4.1 | `embedding` · `embedding-model` · `vector` |
| 4.2 | `cosine` · `dot-product` |
| 4.3 | `dense-retrieval` · `numpy` |
| 4.4 | `similar-not-true` |
| 4.5 | `vector-database` · `vector-index` · `ann` · `hnsw` · `ivf` · `framework` |
| 4.6 | `hashing` |
| 4.7 | `kind-of-question` |
| 5.1 | `hybrid-search` · `rank-fusion` |
| 5.2 | `baseline` |
| 5.3 | `metadata-filter` |
| 5.4 | `reranker` · `bi-encoder` · `cross-encoder` |
| 5.5 | `sign-test` |
| 5.6 | `query-rewriting` · `hyde` |
| 6.1 | `prompt-template` · `lost-in-the-middle` |
| 6.2 | `citation` |
| 6.3 | `refusal` |
| 6.4 | `faithfulness` · `answer-relevance` |
| 6.5 | `failure-chain` |
| 6.6 | `prompt-injection` |
| 6.7 | `reindexing` · `access-rights` · `personal-data` · `mcp` · `agent` |
| 6.8 | `latency` · `caching` · `streaming` |

80 entries. A word that the course on testing explains, too (`prompt`, `made-up-answer`, `refusal`, `prompt-injection`, `sign-test`, `embedding`), gets a short entry of its own with a link there, since each book has its own cards. Everyday words (`token`, `vector`, `agent`, `overlap`, `citation`, `baseline`) go into `common_words` of `book.json`.

## 9. For the writers

- A cell is changed in its chapter. The reply to a wrong answer changes in `tests/fixtures/book_replies.rag.json`, and then `python tests/book_gate.py --book rag` runs.
- **Every line of code has at most 34 signs**, and so has every printed line. The rows of an SQL answer are drawn as a table and may be wider.
- **The target is the running text alone**, within a fifth for a section and a tenth for a chapter. The words of the widgets come on top, and must stay below those of the text (B3). No section is tight in the sense that its text must be short.
- Short sentences: at most 14 words on average in `why` and `cut`, 18 later. No "simply", "just", "easy", "of course".
- Show a piece before you talk about it, with ` ```file name=pieces.csv ids=P01,P03 `. Then the page takes it from the file.
- The numbers in section 4 come from the cells or from `tests/rag_world.py`. Write no number that neither of them shows.
- The answers of Ivy are saved: never write "the model says" without having said so in the chapter.
- FACTS.md 17 lists what the text must not claim.
