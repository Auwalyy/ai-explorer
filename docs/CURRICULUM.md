# Curriculum

| Level | Ages | Lessons | Project |
|---|---|---|---|
| 1. AI Explorers | 9–10 | 1–25 | AI Storybook |
| 2. Prompt Creators | 10–11 | 26–50 | Logic Game |
| 3. AI Builders | 11–13 | 51–75 | Python App |
| 4. Future Creators | 12–14 | 76–100 | Mini AI Agent |

100 lessons, 100 quizzes with 402 questions, 64 simulations using all 15 kinds, 64 Python exercises, 20 block puzzles and 4 ebooks. Lessons 1–3 are free.

## What the checker proves

`npm run curriculum:validate` fails unless every lesson:

- has all five stages in order, at least three required activities, a hands-on one and a reflection
- has at least 500 words, and a quiz of at least three questions
- shares no long text with another lesson
- can be solved: each simulation, puzzle and question is solved by the real marking code, and each Python solution is run, passes its tests, and its starter code does not

Right answers must also not sit mostly in one position.

## What it cannot prove

That a ten-year-old enjoys it, or that every explanation is the best one. The lessons were written and reread with care, but **no teacher or child has tried them yet**. Before launch, have a Nigerian primary or junior secondary teacher read each level, and watch at least five children use it.

## Changing lessons

Everyday edits: the admin area. Larger work: the files in `packages/curriculum/src/levels`, following [the authoring guide](AUTHORING.md), then `npm run seed`. Seeding never overwrites a lesson that was edited in the admin area.
