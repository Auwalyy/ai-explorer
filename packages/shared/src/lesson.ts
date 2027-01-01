import { z } from 'zod';

/** The five-step learning philosophy. Blocks are grouped by stage in the player. */
export const STAGES = ['discover', 'understand', 'experiment', 'create', 'reflect'] as const;
export type Stage = (typeof STAGES)[number];

export const LEVEL_SLUGS = ['ai-explorers', 'prompt-creators', 'ai-builders', 'future-creators'] as const;
export type LevelSlug = (typeof LEVEL_SLUGS)[number];

export const PROJECT_SLUGS = ['ai-storybook', 'logic-game', 'python-app', 'mini-ai-agent'] as const;
export type ProjectSlug = (typeof PROJECT_SLUGS)[number];

const text = z.string().trim().min(1).max(6000);
const short = z.string().trim().min(1).max(400);
const id = z.string().regex(/^[a-z0-9][a-z0-9-]{0,60}$/, 'Use lowercase letters, numbers and hyphens');
const hints = z.array(short).min(1).max(5);

const base = { id, stage: z.enum(STAGES) };

// ---------------------------------------------------------------- gradable questions

export const choiceSchema = z.object({
  type: z.literal('multipleChoice'),
  question: short,
  options: z.array(z.object({ id, text: short })).min(2).max(6),
  answer: id,
  explanation: text,
  hints,
});
export const trueFalseSchema = z.object({
  type: z.literal('trueFalse'),
  statement: short,
  answer: z.boolean(),
  explanation: text,
  hints,
});
export const matchingSchema = z.object({
  type: z.literal('matching'),
  prompt: short,
  /** Right-hand texts must be unique. The client receives them shuffled. */
  pairs: z.array(z.object({ left: short, right: short })).min(2).max(8),
  explanation: text,
  hints,
});
export const orderingSchema = z.object({
  type: z.literal('ordering'),
  prompt: short,
  /** Stored in the correct order. The client receives them shuffled. */
  items: z.array(short).min(3).max(8),
  explanation: text,
  hints,
});
export const dragDropSchema = z.object({
  type: z.literal('dragDrop'),
  prompt: short,
  categories: z.array(z.object({ id, label: short })).min(2).max(4),
  items: z.array(z.object({ id, text: short, category: id })).min(3).max(12),
  explanation: text,
  hints,
});

// ---------------------------------------------------------------- block programs

export type Condition = 'pathAhead' | 'pathLeft' | 'pathRight' | 'onItem' | 'atGoal';
export type NumExpr = number | { var: string };
export type Statement =
  | { op: 'move' }
  | { op: 'left' }
  | { op: 'right' }
  | { op: 'collect' }
  | { op: 'say'; text: string }
  | { op: 'repeat'; times: NumExpr; body: Statement[] }
  | { op: 'untilGoal'; body: Statement[] }
  | { op: 'if'; cond: Condition; then: Statement[]; else?: Statement[] }
  | { op: 'set'; name: string; value: number }
  | { op: 'change'; name: string; by: number }
  | { op: 'call'; name: string };

const varName = z.string().trim().min(1).max(30);
const numExpr = z.union([z.number().int().min(-1000).max(1000), z.object({ var: varName })]);
export const statementSchema: z.ZodType<Statement> = z.lazy(() =>
  z.discriminatedUnion('op', [
    z.object({ op: z.literal('move') }),
    z.object({ op: z.literal('left') }),
    z.object({ op: z.literal('right') }),
    z.object({ op: z.literal('collect') }),
    z.object({ op: z.literal('say'), text: z.string().max(80) }),
    z.object({ op: z.literal('repeat'), times: numExpr, body: z.array(statementSchema).max(60) }),
    z.object({ op: z.literal('untilGoal'), body: z.array(statementSchema).max(60) }),
    z.object({
      op: z.literal('if'),
      cond: z.enum(['pathAhead', 'pathLeft', 'pathRight', 'onItem', 'atGoal']),
      then: z.array(statementSchema).max(60),
      else: z.array(statementSchema).max(60).optional(),
    }),
    z.object({ op: z.literal('set'), name: varName, value: z.number().int().min(-1000).max(1000) }),
    z.object({ op: z.literal('change'), name: varName, by: z.number().int().min(-1000).max(1000) }),
    z.object({ op: z.literal('call'), name: varName }),
  ]),
);
export const programSchema = z.object({
  main: z.array(statementSchema).max(100),
  functions: z.record(varName, z.array(statementSchema).max(60)).default({}),
});
export type Program = z.infer<typeof programSchema>;

/**
 * Grid characters: '.' open, '#' wall, 'S' start, 'G' goal, '*' item to collect.
 * All rows must have equal length, with exactly one S and one G.
 */
export const stageSchema = z
  .object({
    grid: z.array(z.string().regex(/^[.#SG*]+$/)).min(1).max(10),
    facing: z.enum(['up', 'right', 'down', 'left']).default('right'),
    collectAll: z.boolean().default(false),
  })
  .refine((s) => s.grid.every((r) => r.length === s.grid[0]!.length), 'Grid rows must be the same length')
  .refine((s) => {
    const all = s.grid.join('');
    return all.split('S').length === 2 && all.split('G').length === 2;
  }, 'Grid needs exactly one S and one G');
export type StageConfig = z.infer<typeof stageSchema>;

export const TOOLBOX_GROUPS = ['movement', 'loops', 'conditions', 'variables', 'functions', 'talk'] as const;

// ---------------------------------------------------------------- python tests

export const pythonTestSchema = z.discriminatedUnion('kind', [
  /** Run the program with these input() answers; output must contain every string (case-insensitive). */
  z.object({ kind: z.literal('output'), inputs: z.array(z.string()).default([]), contains: z.array(z.string()).min(1), label: short }),
  /** After running, evaluate a Python expression; repr() of the result must equal `equals`. */
  z.object({ kind: z.literal('expression'), inputs: z.array(z.string()).default([]), expression: short, equals: z.string(), label: short }),
  /** The source code must match a regular expression, to check that a technique was used. */
  z.object({ kind: z.literal('source'), pattern: short, label: short }),
]);
export type PythonTest = z.infer<typeof pythonTestSchema>;

// ---------------------------------------------------------------- simulations

const unit = z.number().min(0).max(1);
const sim = <N extends string, C extends z.ZodType>(name: N, config: C) => ({ simulation: z.literal(name), config });

export const simulationConfigs = {
  /** Move a dividing line along one feature so items fall on the right side. Label 'low' = below the line. */
  classification: z.object({
    feature: short,
    lowLabel: short,
    highLabel: short,
    min: z.number(),
    max: z.number(),
    unit: z.string().max(20).default(''),
    items: z.array(z.object({ name: short, value: z.number(), label: z.enum(['low', 'high']) })).min(5).max(12),
    targetAccuracy: unit,
  }),
  /** Spot the rule and pick what comes next. */
  pattern: z.object({
    sequences: z
      .array(z.object({ items: z.array(short).min(3).max(8), options: z.array(short).min(2).max(4), answer: short, rule: short }))
      .min(2)
      .max(5),
  }),
  /** Paint a 5x5 picture; the computer compares it to stored examples. '#' = painted, '.' = blank. */
  'image-recognition': z.object({
    templates: z.array(z.object({ name: short, grid: z.array(z.string().regex(/^[.#]{5}$/)).length(5) })).min(2).max(4),
    target: short,
    minConfidence: unit,
  }),
  /** Match sound patterns (loudness 0-10 over time) to words. */
  speech: z.object({
    words: z.array(z.object({ word: short, pattern: z.array(z.number().min(0).max(10)).min(4).max(12) })).min(2).max(5),
    clips: z.array(z.object({ word: short, noise: z.number().min(0).max(4) })).min(2).max(5),
  }),
  /** Compare prepared answers from different prompts, pick the best prompt, and say why. */
  'prompt-compare': z.object({
    task: short,
    prompts: z.array(z.object({ prompt: short, output: text })).min(2).max(3),
    best: z.number().int().min(0),
    reasons: z.array(z.object({ text: short, correct: z.boolean() })).min(3).max(6),
  }),
  /** Choose ingredients and see the prompt assemble. */
  'story-prompt': z.object({
    characters: z.array(short).min(2).max(6),
    settings: z.array(short).min(2).max(6),
    goals: z.array(short).min(2).max(6),
    styles: z.array(short).min(2).max(6),
  }),
  /** Give every item a label; compare with an answer key. */
  'data-labelling': z.object({
    question: short,
    labels: z.array(short).min(2).max(4),
    items: z.array(z.object({ text: short, label: short, why: short })).min(4).max(10),
    targetAccuracy: unit,
  }),
  /** Pick training examples for a nearest-neighbour learner, then test it. Coordinates 0-10. */
  training: z.object({
    featureX: short,
    featureY: short,
    labels: z.tuple([short, short]),
    pool: z.array(z.object({ name: short, x: z.number().min(0).max(10), y: z.number().min(0).max(10), label: z.union([z.literal(0), z.literal(1)]) })).min(6).max(14),
    tests: z.array(z.object({ name: short, x: z.number().min(0).max(10), y: z.number().min(0).max(10), label: z.union([z.literal(0), z.literal(1)]) })).min(4).max(8),
    maxExamples: z.number().int().min(2).max(10),
    targetAccuracy: unit,
  }),
  /** Choose how sure the computer must be before it acts alone; the rest goes to a person. */
  confidence: z.object({
    scenario: short,
    items: z.array(z.object({ text: short, prediction: short, confidence: z.number().min(0).max(100), correct: z.boolean() })).min(5).max(10),
    maxMistakes: z.number().int().min(0),
    maxReviews: z.number().int().min(0),
  }),
  /** Flag the invented sentences in a prepared answer. */
  hallucination: z.object({
    question: short,
    sentences: z.array(z.object({ text: short, invented: z.boolean(), check: short })).min(4).max(8),
  }),
  /** Share a limited number of training examples between groups; accuracy per group = 50 + 48*(1 - e^(-n/20)). */
  bias: z.object({
    scenario: short,
    groups: z.array(z.object({ name: short, start: z.number().int().min(0).max(200) })).min(2).max(4),
    budget: z.number().int().min(20).max(300),
    maxGap: z.number().min(1).max(30),
    minAccuracy: z.number().min(50).max(97),
  }),
  /** One artificial neuron, two yes/no inputs. Fires when w1*a + w2*b + bias > 0. Weights and bias: whole numbers -5..5. */
  'neural-network': z.object({
    inputs: z.tuple([short, short]),
    output: short,
    rows: z.array(z.object({ a: z.union([z.literal(0), z.literal(1)]), b: z.union([z.literal(0), z.literal(1)]), fires: z.boolean() })).length(4),
  }),
  /** Build an ordered plan from cards; some cards do not belong. `steps` is the correct order. */
  'agent-planning': z.object({ goal: short, steps: z.array(short).min(3).max(6), distractors: z.array(short).min(1).max(3) }),
  /** Choose the right pretend tool for each task. */
  'agent-tools': z.object({
    tools: z.array(z.object({ name: short, does: short })).min(3).max(5),
    tasks: z.array(z.object({ text: short, tool: short, why: short })).min(3).max(6),
  }),
  /** Decide whether an agent may act, must ask first, or must never act. */
  'agent-safety': z.object({
    agent: short,
    actions: z.array(z.object({ text: short, decision: z.enum(['allow', 'ask', 'never']), why: short })).min(4).max(8),
  }),
} as const;

export const SIMULATION_IDS = Object.keys(simulationConfigs) as SimulationId[];
export type SimulationId = keyof typeof simulationConfigs;
export type SimulationConfig<K extends SimulationId = SimulationId> = z.infer<(typeof simulationConfigs)[K]>;

const simulationVariant = z.discriminatedUnion('simulation', [
  z.object(sim('classification', simulationConfigs.classification)),
  z.object(sim('pattern', simulationConfigs.pattern)),
  z.object(sim('image-recognition', simulationConfigs['image-recognition'])),
  z.object(sim('speech', simulationConfigs.speech)),
  z.object(sim('prompt-compare', simulationConfigs['prompt-compare'])),
  z.object(sim('story-prompt', simulationConfigs['story-prompt'])),
  z.object(sim('data-labelling', simulationConfigs['data-labelling'])),
  z.object(sim('training', simulationConfigs.training)),
  z.object(sim('confidence', simulationConfigs.confidence)),
  z.object(sim('hallucination', simulationConfigs.hallucination)),
  z.object(sim('bias', simulationConfigs.bias)),
  z.object(sim('neural-network', simulationConfigs['neural-network'])),
  z.object(sim('agent-planning', simulationConfigs['agent-planning'])),
  z.object(sim('agent-tools', simulationConfigs['agent-tools'])),
  z.object(sim('agent-safety', simulationConfigs['agent-safety'])),
]);
export type SimulationSetup = z.infer<typeof simulationVariant>;

// ---------------------------------------------------------------- blocks

export const blockSchema = z.discriminatedUnion('type', [
  z.object({ ...base, type: z.literal('heading'), text: short }),
  /** `body` supports paragraphs (blank line), "- " bullets, "1. " lists, **bold**, *italic* and `code`. */
  z.object({ ...base, type: z.literal('richText'), body: text }),
  z.object({ ...base, type: z.literal('image'), src: short, alt: short, caption: short.optional() }),
  z.object({ ...base, type: z.literal('video'), src: z.url(), title: short, transcript: text }),
  z.object({ ...base, type: z.literal('audio'), src: z.url(), title: short, transcript: text }),
  z.object({
    ...base,
    type: z.literal('story'),
    title: short,
    panels: z.array(z.object({ speaker: short.optional(), text })).min(1).max(10),
  }),
  choiceSchema.extend(base),
  trueFalseSchema.extend(base),
  matchingSchema.extend(base),
  orderingSchema.extend(base),
  dragDropSchema.extend(base),
  z.object({ ...base, type: z.literal('simulation'), title: short, instructions: text, setup: simulationVariant, takeaway: text, hints }),
  z.object({
    ...base,
    type: z.literal('promptBuilder'),
    instructions: text,
    /** Each {fieldId} in the template is replaced by the child's choice. */
    fields: z.array(z.object({ id, label: short, options: z.array(short).max(6), allowOwn: z.boolean().default(true) })).min(2).max(6),
    template: text,
    checklist: z.array(short).min(2).max(6),
  }),
  z.object({
    ...base,
    type: z.literal('blockly'),
    title: short,
    instructions: text,
    stageConfig: stageSchema,
    toolbox: z.array(z.enum(TOOLBOX_GROUPS)).min(1),
    maxBlocks: z.number().int().min(1).max(60).optional(),
    /** A working program. Never sent to learners; used to prove the puzzle can be solved. */
    solution: programSchema,
    explanation: text,
    hints,
  }),
  z.object({
    ...base,
    type: z.literal('python'),
    title: short,
    instructions: text,
    starterCode: z.string().max(4000),
    /** A working program. Never sent to learners; used to prove the tests can pass. */
    solution: z.string().min(1).max(4000),
    sampleInputs: z.array(z.string()).default([]),
    tests: z.array(pythonTestSchema).min(1).max(8),
    explanation: text,
    hints,
  }),
  z.object({ ...base, type: z.literal('reflection'), question: short, starters: z.array(short).max(4).default([]), minWords: z.number().int().min(1).max(60).default(5) }),
  z.object({ ...base, type: z.literal('projectTask'), projectSlug: z.enum(PROJECT_SLUGS), instructions: text, steps: z.array(short).min(1).max(8) }),
  z.object({ ...base, type: z.literal('glossary'), terms: z.array(z.object({ term: short, meaning: short })).min(1).max(8) }),
  z.object({ ...base, type: z.literal('parentDiscussion'), question: short, tip: short.optional() }),
]);
export type Block = z.infer<typeof blockSchema>;
export type BlockType = Block['type'];
export type BlockOf<T extends BlockType> = Extract<Block, { type: T }>;

/** Block types a learner can complete, and which therefore may be required. */
export const INTERACTIVE_TYPES = [
  'multipleChoice', 'trueFalse', 'matching', 'ordering', 'dragDrop', 'simulation',
  'promptBuilder', 'blockly', 'python', 'reflection', 'projectTask',
] as const satisfies readonly BlockType[];
export const isInteractive = (t: string) => (INTERACTIVE_TYPES as readonly string[]).includes(t);

// ---------------------------------------------------------------- quiz and lesson

export const questionSchema = z.discriminatedUnion('type', [
  choiceSchema.extend({ id }),
  trueFalseSchema.extend({ id }),
  matchingSchema.extend({ id }),
  orderingSchema.extend({ id }),
  dragDropSchema.extend({ id }),
]);
export type Question = z.infer<typeof questionSchema>;

export const quizSchema = z.object({
  id: z.string().regex(/^quiz-\d{3}$/),
  lessonId: z.string(),
  title: short,
  passMark: z.number().int().min(0).max(100),
  questions: z.array(questionSchema).min(1).max(15),
});
export type Quiz = z.infer<typeof quizSchema>;

export const lessonSchema = z.object({
  id: z.string().regex(/^lesson-\d{3}$/),
  number: z.number().int().min(1).max(999),
  slug: id,
  levelSlug: z.enum(LEVEL_SLUGS),
  title: short,
  description: short,
  ageBand: z.string().regex(/^\d{1,2}–\d{1,2}$/),
  objectives: z.array(short).min(2).max(5),
  prerequisites: z.array(z.string().regex(/^lesson-\d{3}$/)).default([]),
  durationMinutes: z.number().int().min(5).max(90),
  skills: z.array(z.enum(['ai-literacy', 'critical-thinking', 'prompting', 'logic', 'python', 'data', 'creativity', 'safety', 'agents'])).min(1).max(3),
  isFreePreview: z.boolean().default(false),
  blocks: z.array(blockSchema).min(1).max(40),
  quizId: z.string().regex(/^quiz-\d{3}$/).nullable(),
  completion: z.object({ requiredBlockIds: z.array(id), quizRequired: z.boolean() }),
  projectSlug: z.enum(PROJECT_SLUGS).nullable().default(null),
  parentQuestion: short,
});
export type Lesson = z.infer<typeof lessonSchema>;
export type LessonSkill = Lesson['skills'][number];
