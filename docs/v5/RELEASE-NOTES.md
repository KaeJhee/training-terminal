# What is new in v5.0.0 "Foundations"

28 December 2026. This page is for learners. The full list of changes is in the [changelog](../../CHANGELOG.md).

**In one sentence:** you can now start without knowing anything about code, and every language has its own book.

## Have you been here before?

**What you have earned stays.** Your finished questions, ranks, streaks and achievements are kept, and your old progress codes still work. A track in which you have answered at least one question right goes on where you stopped. All other tracks now start with the first steps. If you know those already, start the track and type `exam`.

## New: ten steps from zero

Every track begins with a new tier, **Absolute Beginner**. It has ten small steps. Before each new idea there is a short page to read. You copy a line, fill in a gap, find a mistake, and at the end you write a line of your own.

- Never written code? Type `start python` and press Enter.
- `hint` gives you a nudge. `show` gives the answer after two tries.
- CUDA and HIP, the two tracks about programming graphics cards, have these steps too. They still open only after C++ and CUDA.

**Know the basics already?** Start a track, then type `exam`. You get 12 questions, and 10 right answers open the next tier. You may try again as often as you like, and each time the questions are drawn anew. If it does not work out, the page tells you what to read.

## New: seven books

There is a book for SQL, Python, JavaScript, Rust, C++, CUDA and HIP. Each has six chapters, one for every tier, and tells its lesson in a small world of its own: a bakery, a hotel, a harbour with a gull.

- In a track, type `book` or press BOOK. It opens at the page for the question in front of you. `book python` opens the Python book from anywhere.
- **Esc brings you back** to your question. What you had typed is still there.
- **Your code in the books is kept**, in this browser only. "Download my work" on the contents page of a book saves it as a file, and "Load a file" brings it back, on another computer too. A private window forgets it when you close it.
- Press things. Pictures move, code can be changed, and some boxes ask what you think happens next.
- Nothing in a book is graded. All seven are open from the first day, also the chapters for tiers that you have not reached.
- In the SQL, Python and JavaScript books your code really runs. In the other four the page reads your code and compares it. It cannot run it, and it says so.

**A word you do not know?** Tap a word with a dotted line, or type `glossary` and the word, for example `glossary variable`. For a word of another language, put the name of the language in front: `glossary cuda kernel`.

## New since the release: a course on data

**Databases and Data Cleaning** came one day later. Two lists that should say the same never do. You find out why, in seven chapters: build tables that refuse bad rows, load a file that somebody else made, mend dates and numbers, compare two systems, write checks, and measure how good the result is.

- Type `book data`, or use the link on the first screen. It is always open, and nothing in it is graded.
- It uses SQL and Python, and both really run. New to SQL? The first page tells you what to read before.
- The last chapter is a project that you do alone, in seven steps. If a step is not right yet, the page shows what it expected and what came. If it knows your mistake, it names the likely cause. If not, it says so. Hints open one at a time.

## New since the release: a course on testing AI

**Testing AI Output** came on 29 December, too. An AI tool always sounds sure. Is it right? You find out with numbers, in seven chapters: say what a good answer is, build a set of test questions, write checks in code, use a second AI as a judge and test that judge, tell a better version from a lucky one, and decide.

- Type `book evals`, or use the link on the first screen. It is always open, and nothing in it is graded.
- It uses Python and SQL, and both really run. The first page tells you where to start and what to read before.
- **No AI runs in this page.** All answers in the course are invented and saved. Nothing is sent anywhere, and nothing costs money.
- The last chapter is a project of eight steps. You test a tool that turns questions into SQL, and you write the verdict: may the office use it?

## New since the release: a course on RAG

**RAG: Answers from Your Own Documents** came on 30 December. An AI has never read your papers. Ask it for a price, and it makes one up. RAG is the cure that most people try first: a search finds the right pieces of your papers, and the AI answers from them. In seven chapters you build each part yourself and measure it.

- Type `book rag`, or use the link on the first screen. It is always open, and nothing in it is graded.
- It uses Python, and SQL in a few places. Both really run, and so do the searches. The first page tells you where to start and what to read before.
- **No language model runs in this page.** The answers of the assistant in the course are invented and saved, and the page says so. The numbers for the search by meaning come from a real model, which ran once, before.
- The last chapter is a project of seven steps. You build an assistant for a small seed library, find its weak spot, mend it, and write one page: may it start?

## Better: the questions you know

All 350 questions were read again, with their hints and lessons. Where a question used a word that nobody had explained, the text is new. The first questions of every track also answer more kindly now: they say what is right, and what to change.

There are six new achievements, for the first steps, the exam, the books and the glossary.

## Some answers are checked more strictly

A few answers that passed before do not pass any more. **Nothing you have finished is taken away.** You will notice it only when you answer a question again, or a new one.

- **90 questions in Python, SQL and JavaScript look at more than the result** (34, 24 and 32 of them). If the task says "use a while loop", the answer needs one. If it asks for the sum of `a` and `b`, typing the finished number is not enough. If it asks for a list, it has to be a list. The page tells you what is missing.
- **Six of those SQL questions also try the border.** "2000 or more" must include exactly 2000. Before, `>` in place of `>=` could slip through, because no row stood on the border.
- **Rust, C++, CUDA and HIP refuse more code that a real compiler refuses too,** for example a comma where Rust allows none, or a C++ `return` without its `;`. In return, Rust takes some right answers that it used to refuse: a comma at the end of a list where Rust allows it, and a comparison written the other way round, such as `1000 < cost`.

Do you think your right answer was refused? That can happen, most of all in an unusual form. Try the form that the hint shows. After three tries on a Rust, C++, CUDA or HIP question, `reveal` shows one right answer.

## Good to know

- **Progress codes.** `share` gives a longer code once you have done some of the first steps. It starts with `GT2-`. An older version of this page cannot read it. Old codes that start with `GT1-` work here as before.
- **No internet?** After your first visit the page also works offline. Python needs the internet the first time you use it, about 10 MB. So does each book, each glossary and each course, the first time you open it.
- **Two windows open?** Reload the older one when it offers that.
- **Private, as before.** No account and no tracking. Your progress stays in your browser.

## What we did not test

We would rather tell you than let you find out.

- **No real phone.** We tried phone sizes, taps and phone keyboards only in browsers on a computer.
- **No Safari.** We tested WebKit, the engine inside Safari, on a Windows computer, also without a connection. Safari itself, on a Mac, iPhone or iPad, was not tried.
- **No screen reader.** The page is built for one, and programs checked the parts that a program can check. Nobody has listened to it.
- **No graphics card.** Real compilers checked the CUDA and HIP code of the books. It has never run on a GPU. What those programs print was worked out on an ordinary processor.
- **No real beginner.** AI helpers read every book, all three courses, and the lessons of the first tiers, in the role of somebody who has never coded. That is not the same as a person. If you are that person and get stuck, the text is to blame, not you.
