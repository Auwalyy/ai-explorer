import { z } from 'zod';
import type { Block, Lesson, Question, Quiz } from '@aen/shared';
import { isInteractive, programSchema } from '@aen/shared';
import { countBlocks, runProgram } from './interpreter';
import { gradeSimulation } from './simulations';

export interface GradeResult { correct: boolean; score: number; feedback: string; explanation?: string; details?: string[] }

export const questionResponses = {
  multipleChoice: z.object({ option: z.string().max(80) }),
  trueFalse: z.object({ value: z.boolean() }),
  /** Right-hand text chosen for each left item, in the order the lefts were shown. */
  matching: z.object({ matches: z.array(z.string().max(400)).max(8) }),
  ordering: z.object({ order: z.array(z.string().max(400)).max(8) }),
  /** itemId -> categoryId */
  dragDrop: z.object({ placements: z.record(z.string().max(80), z.string().max(80)) }),
};
const incomplete: GradeResult = { correct: false, score: 0, feedback: 'Finish your answer, then check again.' };
const share = (right: number, total: number, explanation: string): GradeResult => ({
  correct: right === total,
  score: Math.round((right / total) * 100),
  feedback: right === total ? 'Correct!' : `${right} of ${total} are right. Have another look.`,
  explanation,
});

type Gradable = Question | Extract<Block, { type: Question['type'] }>;

export function gradeQuestion(q: Gradable, raw: unknown): GradeResult {
  const p = questionResponses[q.type].safeParse(raw);
  if (!p.success) return incomplete;
  switch (q.type) {
    case 'multipleChoice': return share((p.data as { option: string }).option === q.answer ? 1 : 0, 1, q.explanation);
    case 'trueFalse': return share((p.data as { value: boolean }).value === q.answer ? 1 : 0, 1, q.explanation);
    case 'matching': { const m = (p.data as { matches: string[] }).matches; return share(q.pairs.filter((x, i) => x.right === m[i]).length, q.pairs.length, q.explanation); }
    case 'ordering': { const o = (p.data as { order: string[] }).order; return share(q.items.filter((x, i) => x === o[i]).length, q.items.length, q.explanation); }
    case 'dragDrop': { const d = (p.data as { placements: Record<string, string> }).placements; return share(q.items.filter((x) => Object.hasOwn(d, x.id) && d[x.id] === x.category).length, q.items.length, q.explanation); }
  }
}

export const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

const promptResponse = z.object({ values: z.record(z.string().max(80), z.string().trim().max(400)) });
const pythonResponse = z.object({ code: z.string().max(20_000), passed: z.array(z.boolean()).max(8) });

/**
 * Grades one lesson activity. Everything is decided from the learner's submission,
 * except Python: child code never runs on the server, so the browser reports test
 * results and the server re-checks only what it can (source patterns).
 */
export function gradeBlock(block: Block, raw: unknown): GradeResult {
  switch (block.type) {
    case 'multipleChoice': case 'trueFalse': case 'matching': case 'ordering': case 'dragDrop': return gradeQuestion(block, raw);
    case 'simulation': {
      const r = gradeSimulation(block.setup, raw);
      return { correct: r.success, score: r.score, feedback: r.feedback, ...(r.success ? { explanation: block.takeaway } : {}), ...(r.details ? { details: r.details } : {}) };
    }
    case 'blockly': {
      const p = z.object({ program: programSchema }).safeParse(raw);
      if (!p.success) return incomplete;
      const r = runProgram(block.stageConfig, p.data.program);
      const n = countBlocks(p.data.program);
      if (r.success && block.maxBlocks && n > block.maxBlocks) return { correct: false, score: 80, feedback: `It works! Now try to do it with ${block.maxBlocks} blocks or fewer. You used ${n}.` };
      return { correct: r.success, score: r.success ? 100 : 0, feedback: r.message, ...(r.success ? { explanation: block.explanation } : {}) };
    }
    case 'python': {
      const p = pythonResponse.safeParse(raw);
      if (!p.success || !p.data.code.trim()) return incomplete;
      const ok = block.tests.map((t, i) => p.data.passed[i] === true && (t.kind !== 'source' || new RegExp(t.pattern, 'm').test(p.data.code)));
      const right = ok.filter(Boolean).length;
      return { ...share(right, block.tests.length, block.explanation), feedback: right === block.tests.length ? 'All checks passed!' : `${right} of ${block.tests.length} checks passed.` };
    }
    case 'promptBuilder': {
      const p = promptResponse.safeParse(raw);
      const missing = block.fields.filter((f) => !p.success || !p.data.values[f.id]);
      return missing.length ? { correct: false, score: 0, feedback: `Still to choose: ${missing.map((f) => f.label).join(', ')}.` } : { correct: true, score: 100, feedback: 'Your prompt is complete. Use the checklist to see if you can make it even clearer.' };
    }
    case 'reflection': {
      const p = z.object({ text: z.string().max(4000) }).safeParse(raw);
      const n = p.success ? words(p.data.text) : 0;
      return n >= block.minWords ? { correct: true, score: 100, feedback: 'Thank you for thinking that through.' } : { correct: false, score: 0, feedback: `Add a little more. Aim for at least ${block.minWords} words.` };
    }
    case 'projectTask': {
      const p = z.object({ stepsDone: z.array(z.number().int()).max(10) }).safeParse(raw);
      const done = p.success ? new Set(p.data.stepsDone.filter((i) => i >= 0 && i < block.steps.length)).size : 0;
      return { correct: done === block.steps.length, score: Math.round((done / block.steps.length) * 100), feedback: done === block.steps.length ? 'Project steps done!' : `${done} of ${block.steps.length} steps ticked.` };
    }
    default: return incomplete;
  }
}

export interface QuizOutcome { score: number; passed: boolean; results: { questionId: string; result: GradeResult }[] }
export function gradeQuiz(quiz: Quiz, answers: Record<string, unknown>): QuizOutcome {
  const results = quiz.questions.map((q) => ({ questionId: q.id, result: gradeQuestion(q, Object.hasOwn(answers, q.id) ? answers[q.id] : undefined) }));
  // A question counts only when fully right, so partial guesses cannot add up to a pass.
  const score = Math.round((results.filter((r) => r.result.correct).length / quiz.questions.length) * 100);
  return { score, passed: score >= quiz.passMark, results };
}

export interface LessonState { completedBlockIds: string[]; quizPassed: boolean }
/** Opening or scrolling a lesson never completes it; only finished activities and a passed quiz do. */
export function lessonStatus(lesson: Pick<Lesson, 'completion' | 'quizId'>, s: LessonState) {
  const done = new Set(s.completedBlockIds);
  const missing = lesson.completion.requiredBlockIds.filter((b) => !done.has(b));
  const quizMissing = lesson.completion.quizRequired && lesson.quizId !== null && !s.quizPassed;
  const total = lesson.completion.requiredBlockIds.length + (lesson.completion.quizRequired && lesson.quizId ? 1 : 0);
  const finished = total - missing.length - (quizMissing ? 1 : 0);
  return { complete: missing.length === 0 && !quizMissing, missing, quizMissing, percent: total === 0 ? 0 : Math.round((finished / total) * 100) };
}

/** Stable shuffle, so a refresh does not rearrange a half-finished answer. Never returns the original order. */
export function seededShuffle<T>(list: readonly T[], seed: string): T[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1540483477);
    const j = (h >>> 0) % (i + 1);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  if (a.length > 1 && a.every((v, i) => v === list[i])) a.push(a.shift()!);
  return a;
}

/** Removes answers and solutions before a question goes to a learner. */
export function publicQuestion(q: Gradable) {
  const { explanation: _e, ...rest } = q;
  switch (rest.type) {
    case 'multipleChoice': case 'trueFalse': { const { answer: _a, ...r } = rest; return r; }
    case 'matching': { const { pairs, ...r } = rest; return { ...r, lefts: pairs.map((p) => p.left), rights: seededShuffle(pairs.map((p) => p.right), q.id) }; }
    case 'ordering': return { ...rest, items: seededShuffle(rest.items, q.id) };
    case 'dragDrop': return { ...rest, items: seededShuffle(rest.items, q.id).map(({ category: _c, ...i }) => i) };
  }
}
export type PublicQuestion = ReturnType<typeof publicQuestion>;

export function publicBlock(b: Block) {
  switch (b.type) {
    case 'multipleChoice': case 'trueFalse': case 'matching': case 'ordering': case 'dragDrop': return { ...publicQuestion(b), stage: b.stage };
    case 'blockly': case 'python': { const { solution: _s, explanation: _e, ...r } = b; return r; }
    default: return b;
  }
}
export type PublicBlock = ReturnType<typeof publicBlock>;

export const interactiveIds = (l: Pick<Lesson, 'blocks'>) => l.blocks.filter((b) => isInteractive(b.type)).map((b) => b.id);
