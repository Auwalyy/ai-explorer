/** Correct answers for every kind of activity. Used by the automatic tests and by the demo data, never by the live service. */
import type { Block, Question } from '@aen/shared';
import { solveSimulation } from '@aen/engine';
const long = 'I noticed that the computer follows patterns from examples and a person still has to check the result carefully because it can be wrong, so I would test it again with new examples and then explain what I found to someone at home before I trust it.';
export function solveQuestion(q: Question | Block): unknown {
  switch (q.type) {
    case 'multipleChoice': return { option: q.answer };
    case 'trueFalse': return { value: q.answer };
    case 'matching': return { matches: q.pairs.map((p) => p.right) };
    case 'ordering': return { order: q.items };
    case 'dragDrop': return { placements: Object.fromEntries(q.items.map((i) => [i.id, i.category])) };
    default: throw new Error(`not a question: ${q.type}`);
  }
}
export function solveBlock(b: Block): unknown {
  switch (b.type) {
    case 'simulation': return solveSimulation(b.setup);
    case 'blockly': return { program: b.solution };
    case 'python': return { code: b.solution, passed: b.tests.map(() => true) };
    case 'promptBuilder': return { values: Object.fromEntries(b.fields.map((f) => [f.id, f.options[0] ?? 'my own idea'])) };
    case 'reflection': return { text: `${long} ${long}` };
    case 'projectTask': return { stepsDone: b.steps.map((_, i) => i) };
    default: return solveQuestion(b);
  }
}
export const FINISHED_PROJECTS = {
  'ai-storybook': { hero: 'Tobi', heroTrait: 'curious', setting: 'a market', goal: 'find the lost drum', moral: 'check twice', chapters: [1, 2, 3].map((n) => ({ title: `Chapter ${n}`, text: long, scene: 'market' })) },
  'logic-game': { character: 'lamp', stageId: 'x', stage: { grid: ['S..G'], facing: 'right', collectAll: false }, workspace: {}, program: { main: [{ op: 'untilGoal', body: [{ op: 'move' }] }], functions: {} }, notes: long },
  'python-app': { template: 'blank', code: 'a = 1\nb = 2\nc = a + b\nprint(c)\nprint("done")', inputs: '', explanation: long, lastRunOk: true },
  'mini-ai-agent': { goal: 'Plan a clean-up', problem: 'Litter near the school gate', tools: ['notebook', 'messenger'], steps: [{ text: 'List jobs', tool: 'notebook', approval: false }, { text: 'Draft note', tool: 'notebook', approval: false }, { text: 'Send note', tool: 'messenger', approval: true }], rules: ['Never share names', 'Stop if unsure'], stopAfter: 10, review: long },
} as const;
