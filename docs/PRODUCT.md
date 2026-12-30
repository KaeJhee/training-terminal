# Product principles

What this product is for and how to decide when a document does not say. Decisions of the product owner (PO) win over this page; the signed ones are F1-F13 in `docs/V5-FOUNDATIONS-PLAN.md` (F9 is replaced: one release with all seven books) and D-A to D-D in `docs/AGILE-PLAN.md`.

## What it is

A free browser trainer that looks like a terminal and teaches seven languages, from "I have never written code" to master level. Beside the seven tracks stand three courses that belong to none of them: Databases and Data Cleaning (`docs/data/`), Testing AI Output (`docs/evals/`) and RAG: Answers from Your Own Documents (`docs/rag/`). It is a practice tool: not a course platform, not a compiler service, not a brokerage product, not investment advice.

## Who it is for

1. **The complete beginner.** Knows nothing about variables, semicolons or terminals, and may be on a phone. When two readers want different things, this one wins in the beginner tier, the Introductory lessons and the books.
2. **The person who already codes** and wants honest practice. Never slowed down: the test-out exam skips the beginner tier, and the first page of each course says where to start.

## Principles

1. **Teach before you ask.** No question may need an idea that was not explained at that point or earlier (`tests/concept_check.py`).
2. **Never tell a learner something false.** A right answer that is refused and a wrong answer that is accepted are both serious; a false accept is worse. Recorded output is real output. The page never claims to run what it only compares.
3. **A wrong answer is a teaching moment.** Say what is right, what happened, and one next step. Never blame, never print an engine's raw message to a beginner, never give the answer away.
4. **Progress is sacred.** No release may lose, re-lock or silently change what somebody earned. Old saves and old share codes keep working. The same holds for the code that somebody typed into a book: it is kept, a file takes it along, and `reset` leaves it alone unless it is told to delete it, because a project is hours of work and a question is not (`docs/v5/READER.md` 8.4).
5. **Reading is always open.** Only graded questions are locked, never books, glossaries or courses.
6. **A course ends in a guided project.** The learner builds it alone, step by step, with a check for each step. A failed check says where, what came instead and what to do next. An unknown mistake is called unknown, never guessed (`docs/data/GUIDED-PROJECTS.md`).
7. **Fun is a requirement, never an obstacle.** Things to press, predict and watch, not walls of text. Animation never delays an answer or changes a grade.
8. **Private by default.** No account, no tracking, no analytics. Statistics and typed code stay on the device, and the page says so where it keeps them.
9. **It keeps working** on a phone, by keyboard alone, and offline after the first visit (Python, books, glossaries and courses after their first use).

## How we ship

- **Finish it.** A confirmed problem is fixed in the release that is being built, not parked for a later number. v5.0.0 is one release with all seven books.
- **Facts get an expert.** Every book chapter is checked by an independent reviewer who compiles or runs the code. The PO judges whether it is clear and fun.
- **Be honest about gaps.** What nobody tested (a real phone, a real screen reader, a real beginner) is written in the release notes.

## Ask the PO

Scope, what a tier or book covers, a change to what counts as a right answer in a core question, anything that costs money, anything that collects data. Everything else: decide, note why, go on.
