# Lesson authoring guide

Audience of the lessons: Nigerian children aged 9–14, reading on a phone, no coding background, no adult necessarily beside them.

## Where things go
- Titles, order, levels: `packages/curriculum/src/outline.ts` (fixed).
- Lessons: `packages/curriculum/src/levels/l<level><part>.ts`, five lessons per file (`l1a` = 1–5, `l1b` = 6–10, … `l4e` = 96–100). Each file exports `lessons: LessonSource[]`.
- Types: `packages/curriculum/src/define.ts` (`LessonSource`) and `packages/shared/src/lesson.ts` (every block and simulation, with comments). Read both first.
- What makes an answer right: `packages/engine/src/{grading,simulations,interpreter}.ts`.
- Check your work: `npm run curriculum:validate -- <from> <to>`, then `npx tsc -p packages`.

## Shape of a lesson
Blocks run in stage order: discover → understand → experiment → create → reflect, with every stage present.
- **discover**: a story, puzzle or surprising question. Get a guess out of the child before explaining.
- **understand**: two or three short `richText` blocks (60–130 words each), with a quick check between them rather than one wall of text. A `glossary` for new words.
- **experiment**: the main hands-on activity (`simulation`, `dragDrop`, `matching`, `ordering`, `blockly`, `python`, …).
- **create**: the child makes something: a prompt, a program, a plan, a piece of writing, a `projectTask`.
- **reflect**: `reflection` and `parentDiscussion`.

A lesson takes 20–25 minutes: 600–900 words in total, 4–6 interactive blocks, and a quiz of 4 questions (mix the types; at least one should apply the idea to a new situation, not repeat a sentence).

Vary the shape. Do not use the same sequence of block types in neighbouring lessons, and do not reuse sentences. Spread correct options across positions.

## Voice
- Plain, warm, direct. Short sentences. Level 1 reads at about age 9; Level 4 may be more demanding.
- No hype, no "Great job, superstar!", no exclamation-mark strings, no "In this lesson we will…", no "Imagine a world where…".
- Specific beats general: Balogun Market, a danfo route, harmattan dust, garri, a WAEC timetable, NEPA light going off, a cassava farm in Benue, Kano leather, Hausa/Yoruba/Igbo greetings. Use varied names from across Nigeria, and examples from the wider world too. Avoid stereotypes, politics, religion as a dividing line, brands, and any real private person.
- Hints lead towards the answer without stating it. Explanations say *why* the right answer is right and address the likely mistake.
- British spelling. Plain text only in every field except `richText.body` and simulation/activity instructions, which allow `**bold**`, `*italic*`, `` `code` ``, "- " bullets and "1. " lists.

## Accuracy (non-negotiable)
Keep these distinctions right everywhere:
- AI vs ordinary software (a calculator or a timer follows fixed rules; not everything digital is AI).
- Machine learning vs hand-written rules.
- Generative AI vs a search engine.
- A chatbot vs an agent (an agent chooses actions with tools towards a goal).
- Prediction vs certainty. Confidence is not correctness.
- AI does not think, feel, want or understand as people do. Say "predicts", "matches", "was trained on".
- Our simulations are prepared demonstrations, not real trained models and not live AI. Never imply that the child is talking to a real AI. Prompt lessons use prepared answers.
Do not state shaky facts or statistics. If a fact could be out of date, leave it out.

## Safety
Never ask for a full name, address, school, phone number, photo, location or anything private. Never tell a child to contact someone or open an outside site or AI tool. Reflections and projects must be possible with invented details.

## Technical notes
- `id`s are lowercase-with-hyphens and unique within a lesson.
- `image.src` uses built-in art: `art:<key>`; keys are in `ART_KEYS` (`packages/shared/src/config.ts`). Don't use `video` or `audio` blocks; there are no recordings.
- `blockly` needs a working `solution`; put `maxBlocks` where a loop is the point. Grid rows are equal length, one `S`, one `G`.
- `python`: `input()` is available and answered from `inputs`. Standard library `random`, `math` fine, but tests must be deterministic. Starter code must run or fail for an intended reason, and must not pass all the tests. Tests compare output without regard to case.
- Project slugs: `ai-storybook`, `logic-game`, `python-app`, `mini-ai-agent`. Use `projectTask` for work in the project workspace. The final lessons of each level should build that level's project.
