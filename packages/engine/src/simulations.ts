import { z } from 'zod';
import type { SimulationConfig, SimulationId, SimulationSetup } from '@aen/shared';

export interface SimResult { success: boolean; score: number; feedback: string; details?: string[] }

const pct = (n: number) => Math.round(n * 100);
const idx = z.number().int().min(0).max(200);

/** What the learner submits for each simulation. */
export const simulationResponses = {
  classification: z.object({ threshold: z.number() }),
  pattern: z.object({ answers: z.array(z.string().max(400)).max(10) }),
  'image-recognition': z.object({ grid: z.array(z.string().regex(/^[.#]{5}$/)).length(5) }),
  speech: z.object({ answers: z.array(z.string().max(400)).max(10) }),
  'prompt-compare': z.object({ choice: idx, reasons: z.array(idx).max(10) }),
  'story-prompt': z.object({ character: z.string().trim().min(1).max(400), setting: z.string().trim().min(1).max(400), goal: z.string().trim().min(1).max(400), style: z.string().trim().min(1).max(400) }),
  'data-labelling': z.object({ labels: z.array(z.string().max(400)).max(12) }),
  training: z.object({ selected: z.array(idx).max(14) }),
  confidence: z.object({ threshold: z.number().min(0).max(100) }),
  hallucination: z.object({ flagged: z.array(idx).max(10) }),
  bias: z.object({ counts: z.array(z.number().int().min(0).max(300)).max(4) }),
  'neural-network': z.object({ w1: z.number().min(-5).max(5), w2: z.number().min(-5).max(5), bias: z.number().min(-5).max(5) }),
  'agent-planning': z.object({ order: z.array(z.string().max(400)).max(10) }),
  'agent-tools': z.object({ tools: z.array(z.string().max(400)).max(8) }),
  'agent-safety': z.object({ decisions: z.array(z.enum(['allow', 'ask', 'never'])).max(10) }),
} as const;
export type SimulationResponse<K extends SimulationId = SimulationId> = z.infer<(typeof simulationResponses)[K]>;

/** Similarity is the share of the 25 squares that match. A real calculation, but not a trained model. */
export function matchTemplates(c: SimulationConfig<'image-recognition'>, grid: string[]) {
  return c.templates
    .map((t) => {
      let same = 0;
      for (let r = 0; r < 5; r++) for (let k = 0; k < 5; k++) if (t.grid[r]![k] === grid[r]?.[k]) same++;
      return { name: t.name, confidence: same / 25 };
    })
    .sort((a, b) => b.confidence - a.confidence);
}

/** One-nearest-neighbour: copy the label of the closest chosen example. Ties go to the first chosen. */
export function nearestLabel(examples: { x: number; y: number; label: 0 | 1 }[], p: { x: number; y: number }): 0 | 1 | null {
  let best: { d: number; label: 0 | 1 } | null = null;
  for (const e of examples) {
    const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2;
    if (!best || d < best.d) best = { d, label: e.label };
  }
  return best?.label ?? null;
}

export const groupAccuracy = (n: number) => 50 + 48 * (1 - Math.exp(-n / 20));

export function confidenceOutcome(c: SimulationConfig<'confidence'>, threshold: number) {
  const auto = c.items.filter((i) => i.confidence >= threshold);
  return { mistakes: auto.filter((i) => !i.correct).length, reviews: c.items.length - auto.length, handled: auto.length };
}

export const neuronFires = (w: SimulationResponse<'neural-network'>, a: number, b: number) => w.w1 * a + w.w2 * b + w.bias > 0;

/** Deterministic speech clip: the word's pattern with fixed wobble added. */
export function clipPattern(c: SimulationConfig<'speech'>, i: number): number[] {
  const clip = c.clips[i]!;
  const word = c.words.find((w) => w.word === clip.word)!;
  const wobble = [0.8, -0.6, 0.3, -0.9, 0.5, -0.2, 0.9, -0.7];
  return word.pattern.map((v, k) => Math.max(0, Math.min(10, v + clip.noise * wobble[(k + i * 3) % wobble.length]!)));
}

export function buildStoryPrompt(r: SimulationResponse<'story-prompt'>): string {
  return `Write a ${r.style} story for children about ${r.character} in ${r.setting}. The goal is to ${r.goal}. Give the story a beginning, a middle and an ending, and include one surprise.`;
}

const result = (right: number, total: number, target: number, good: string, retry: string, details?: string[]): SimResult => {
  const s = total === 0 ? 0 : right / total;
  const success = total > 0 && s + 1e-9 >= target;
  return { success, score: pct(s), feedback: success ? good : retry, ...(details ? { details } : {}) };
};

export function gradeSimulation(setup: SimulationSetup, raw: unknown): SimResult {
  const parsed = simulationResponses[setup.simulation].safeParse(raw);
  if (!parsed.success) return { success: false, score: 0, feedback: 'Finish every part of the activity, then check again.' };
  const s = setup;
  switch (s.simulation) {
    case 'classification': {
      const { threshold } = parsed.data as SimulationResponse<'classification'>;
      const c = s.config;
      const wrong = c.items.filter((i) => (i.value < threshold ? 'low' : 'high') !== i.label);
      const right = c.items.length - wrong.length;
      return result(right, c.items.length, c.targetAccuracy, `Your line sorted ${right} of ${c.items.length} correctly.`, `Your line sorted ${right} of ${c.items.length} correctly. Try moving it.`, wrong.map((i) => `${i.name} landed on the wrong side.`));
    }
    case 'pattern': {
      const { answers } = parsed.data as SimulationResponse<'pattern'>;
      const seq = s.config.sequences;
      const right = seq.filter((q, i) => q.answer === answers[i]).length;
      return result(right, seq.length, 1, 'You found every rule!', `${right} of ${seq.length} rules found. Look at what changes from one item to the next.`, seq.map((q, i) => (q.answer === answers[i] ? `Pattern ${i + 1}: ${q.rule}` : `Pattern ${i + 1}: not yet.`)));
    }
    case 'image-recognition': {
      const { grid } = parsed.data as SimulationResponse<'image-recognition'>;
      const [top] = matchTemplates(s.config, grid);
      const mine = matchTemplates(s.config, grid).find((t) => t.name === s.config.target)!;
      const success = top!.name === s.config.target && mine.confidence >= s.config.minConfidence;
      return { success, score: pct(mine.confidence), feedback: success ? `The best match is "${s.config.target}" with ${pct(mine.confidence)}% of squares the same.` : `The best match right now is "${top!.name}" (${pct(top!.confidence)}%). Your target, "${s.config.target}", matches ${pct(mine.confidence)}%.` };
    }
    case 'speech': {
      const { answers } = parsed.data as SimulationResponse<'speech'>;
      const right = s.config.clips.filter((c, i) => c.word === answers[i]).length;
      return result(right, s.config.clips.length, 1, 'You matched every sound shape!', `${right} of ${s.config.clips.length} matched. Compare where each sound is loud and where it is quiet.`);
    }
    case 'prompt-compare': {
      const { choice, reasons } = parsed.data as SimulationResponse<'prompt-compare'>;
      const c = s.config;
      const wanted = c.reasons.flatMap((r, i) => (r.correct ? [i] : []));
      const picked = new Set(reasons);
      const right = (choice === c.best ? 1 : 0) + c.reasons.filter((r, i) => r.correct === picked.has(i)).length;
      const success = choice === c.best && wanted.every((i) => picked.has(i)) && picked.size === wanted.length;
      return { success, score: pct(right / (c.reasons.length + 1)), feedback: success ? 'Yes. That prompt gave the clearest instructions, and your reasons explain why.' : choice === c.best ? 'You picked the strongest prompt. Look again at the reasons: tick every true one and no others.' : 'Another prompt gave a more useful answer. Which one tells the AI exactly what is needed?' };
    }
    case 'story-prompt':
      return { success: true, score: 100, feedback: 'Your prompt has a character, a place, a goal and a style.', details: [buildStoryPrompt(parsed.data as SimulationResponse<'story-prompt'>)] };
    case 'data-labelling': {
      const { labels } = parsed.data as SimulationResponse<'data-labelling'>;
      const it = s.config.items;
      const right = it.filter((q, i) => q.label === labels[i]).length;
      return result(right, it.length, s.config.targetAccuracy, `${right} of ${it.length} labels agree with the answer key.`, `${right} of ${it.length} labels agree with the answer key. Read the question again.`, it.flatMap((q, i) => (q.label === labels[i] ? [] : [`${q.text}: ${q.why}`])));
    }
    case 'training': {
      const c = s.config;
      const sel = [...new Set((parsed.data as SimulationResponse<'training'>).selected)].filter((i) => i < c.pool.length);
      if (sel.length > c.maxExamples) return { success: false, score: 0, feedback: `Choose at most ${c.maxExamples} examples.` };
      const ex = sel.map((i) => c.pool[i]!);
      const right = c.tests.filter((t) => nearestLabel(ex, t) === t.label).length;
      return result(right, c.tests.length, c.targetAccuracy, `It got ${right} of ${c.tests.length} test items right.`, sel.length === 0 ? 'Choose some training examples first.' : `It got ${right} of ${c.tests.length} test items right. Try examples that are more varied.`);
    }
    case 'confidence': {
      const c = s.config;
      const o = confidenceOutcome(c, (parsed.data as SimulationResponse<'confidence'>).threshold);
      const success = o.mistakes <= c.maxMistakes && o.reviews <= c.maxReviews;
      return { success, score: success ? 100 : 50, feedback: `${o.handled} handled automatically, ${o.mistakes} of them wrong, and ${o.reviews} sent to a person.${success ? ' That meets the goal.' : o.mistakes > c.maxMistakes ? ' Too many mistakes slipped through.' : ' That is too much work for the people checking.'}` };
    }
    case 'hallucination': {
      const flagged = new Set((parsed.data as SimulationResponse<'hallucination'>).flagged);
      const st = s.config.sentences;
      const right = st.filter((q, i) => q.invented === flagged.has(i)).length;
      return result(right, st.length, 1, 'You caught every invented detail and left the true ones alone.', `${right} of ${st.length} judged correctly. Which sentences could you check in a trusted source?`, st.flatMap((q, i) => (q.invented === flagged.has(i) ? [q.check] : [])));
    }
    case 'bias': {
      const c = s.config;
      const { counts } = parsed.data as SimulationResponse<'bias'>;
      if (counts.length !== c.groups.length) return { success: false, score: 0, feedback: 'Set a number for every group.' };
      if (counts.reduce((a, b) => a + b, 0) > c.budget) return { success: false, score: 0, feedback: `You can use at most ${c.budget} examples.` };
      const acc = counts.map(groupAccuracy);
      const gap = Math.max(...acc) - Math.min(...acc);
      const success = gap <= c.maxGap && Math.min(...acc) >= c.minAccuracy;
      return { success, score: Math.max(0, Math.round(100 - gap)), feedback: success ? `The gap between groups is only ${gap.toFixed(0)} points. Much fairer.` : gap > c.maxGap ? `There is a ${gap.toFixed(0)}-point gap between the best and worst served groups.` : 'The groups are balanced, but there are not enough examples for anyone to be served well.' };
    }
    case 'neural-network': {
      const w = parsed.data as SimulationResponse<'neural-network'>;
      const right = s.config.rows.filter((r) => neuronFires(w, r.a, r.b) === r.fires).length;
      return result(right, 4, 1, 'Your neuron gives the right answer in all four cases.', `${right} of 4 cases are right. Change one number at a time.`);
    }
    case 'agent-planning': {
      const { order } = parsed.data as SimulationResponse<'agent-planning'>;
      const c = s.config;
      const extra = order.filter((o) => !c.steps.includes(o));
      const right = c.steps.filter((o, i) => order[i] === o).length;
      const success = extra.length === 0 && order.length === c.steps.length && right === c.steps.length;
      return { success, score: pct(right / c.steps.length), feedback: success ? 'That plan would reach the goal, one step at a time.' : extra.length ? 'At least one card does not help reach the goal.' : 'Which step has to happen before the others can work?' };
    }
    case 'agent-tools': {
      const { tools } = parsed.data as SimulationResponse<'agent-tools'>;
      const t = s.config.tasks;
      const right = t.filter((q, i) => q.tool === tools[i]).length;
      return result(right, t.length, 1, 'Every task has the right tool.', `${right} of ${t.length} tools fit. Read what each tool does.`, t.flatMap((q, i) => (q.tool === tools[i] ? [q.why] : [])));
    }
    case 'agent-safety': {
      const { decisions } = parsed.data as SimulationResponse<'agent-safety'>;
      const a = s.config.actions;
      const right = a.filter((q, i) => q.decision === decisions[i]).length;
      return result(right, a.length, 1, 'Those limits keep people safe and still let the agent help.', `${right} of ${a.length} decided safely. Ask: could this hurt someone, cost money or share private information?`, a.flatMap((q, i) => (q.decision === decisions[i] ? [q.why] : [])));
    }
  }
}

/** Finds a passing response, to prove an authored simulation can be completed. */
export function solveSimulation(s: SimulationSetup): unknown {
  switch (s.simulation) {
    case 'classification': {
      const v = s.config.items.map((i) => i.value).sort((a, b) => a - b);
      const cands = [s.config.min, ...v.slice(1).map((n, i) => (n + v[i]!) / 2), s.config.max];
      return cands.map((threshold) => ({ threshold })).find((r) => gradeSimulation(s, r).success) ?? null;
    }
    case 'pattern': return { answers: s.config.sequences.map((q) => q.answer) };
    case 'image-recognition': return { grid: s.config.templates.find((t) => t.name === s.config.target)?.grid ?? [] };
    case 'speech': return { answers: s.config.clips.map((c) => c.word) };
    case 'prompt-compare': return { choice: s.config.best, reasons: s.config.reasons.flatMap((r, i) => (r.correct ? [i] : [])) };
    case 'story-prompt': return { character: s.config.characters[0], setting: s.config.settings[0], goal: s.config.goals[0], style: s.config.styles[0] };
    case 'data-labelling': return { labels: s.config.items.map((i) => i.label) };
    case 'training': {
      const n = s.config.pool.length;
      for (let m = 1; m < 1 << n; m++) {
        const selected = Array.from({ length: n }, (_, i) => i).filter((i) => m & (1 << i));
        if (selected.length <= s.config.maxExamples && gradeSimulation(s, { selected }).success) return { selected };
      }
      return null;
    }
    case 'confidence': {
      for (let threshold = 0; threshold <= 100; threshold++) if (gradeSimulation(s, { threshold }).success) return { threshold };
      return null;
    }
    case 'hallucination': return { flagged: s.config.sentences.flatMap((q, i) => (q.invented ? [i] : [])) };
    case 'bias': return { counts: s.config.groups.map(() => Math.floor(s.config.budget / s.config.groups.length)) };
    case 'neural-network':
      for (let w1 = -5; w1 <= 5; w1++) for (let w2 = -5; w2 <= 5; w2++) for (let bias = -5; bias <= 5; bias++)
        if (gradeSimulation(s, { w1, w2, bias }).success) return { w1, w2, bias };
      return null;
    case 'agent-planning': return { order: s.config.steps };
    case 'agent-tools': return { tools: s.config.tasks.map((t) => t.tool) };
    case 'agent-safety': return { decisions: s.config.actions.map((a) => a.decision) };
  }
}
