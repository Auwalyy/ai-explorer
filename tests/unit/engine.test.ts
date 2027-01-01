import { describe, expect, it } from 'vitest';
import type { Block, Quiz, SimulationSetup } from '@aen/shared';
import { clipPattern, countBlocks, earnedAchievements, earnedCertificates, gradeBlock, gradeQuiz, gradeSimulation, lessonAccess, lessonStatus, projectGaps, publicBlock, publicQuestion, recommendLesson, runAgent, runProgram, seededShuffle, type LevelRecord } from '@aen/engine';
import { FINISHED_PROJECTS } from '../helpers/solve';

const stage = { grid: ['S.*G', '.#..'], facing: 'right' as const, collectAll: true };
describe('block programs', () => {
  it('reaches the goal and collects items', () => {
    const r = runProgram(stage, { main: [{ op: 'untilGoal', body: [{ op: 'move' }, { op: 'if', cond: 'onItem', then: [{ op: 'collect' }] }] }], functions: {} });
    expect(r).toMatchObject({ success: true, collected: 1 });
  });
  it('reports missed items, bumps and unfinished runs', () => {
    expect(runProgram(stage, { main: [{ op: 'repeat', times: 3, body: [{ op: 'move' }] }], functions: {} }).outcome).toBe('missed-items');
    expect(runProgram(stage, { main: [{ op: 'left' }, { op: 'move' }], functions: {} }).outcome).toBe('bumped');
    expect(runProgram(stage, { main: [{ op: 'move' }], functions: {} }).outcome).toBe('not-at-goal');
    expect(runProgram(stage, { main: [], functions: {} }).outcome).toBe('empty');
  });
  it('always stops, even for endless loops and endless recursion', () => {
    expect(runProgram(stage, { main: [{ op: 'untilGoal', body: [] }], functions: {} }).outcome).toBe('too-long');
    expect(runProgram(stage, { main: [{ op: 'repeat', times: 1000, body: [{ op: 'repeat', times: 1000, body: [] }] }], functions: {} }).outcome).toBe('too-long');
    expect(runProgram(stage, { main: [{ op: 'call', name: 'f' }], functions: { f: [{ op: 'call', name: 'f' }] } }).outcome).toBe('too-long');
    expect(runProgram(stage, { main: [{ op: 'call', name: 'toString' }], functions: {} }).outcome).toBe('unknown-function');
  });
  it('supports variables and functions', () => {
    const r = runProgram({ ...stage, collectAll: false }, { main: [{ op: 'set', name: 'n', value: 2 }, { op: 'change', name: 'n', by: 1 }, { op: 'repeat', times: { var: 'n' }, body: [{ op: 'call', name: 'go' }] }, { op: 'say', text: 'took {n}' }], functions: { go: [{ op: 'move' }] } });
    expect(r.success).toBe(true);
    expect(r.frames.at(-1)?.say).toBe('took 3');
    expect(countBlocks({ main: [{ op: 'repeat', times: 2, body: [{ op: 'move' }] }], functions: {} })).toBe(2);
  });
});

const quiz = { id: 'quiz-001', lessonId: 'lesson-001', title: 't', passMark: 60, questions: [
  { id: 'a', type: 'multipleChoice', question: 'q', options: [{ id: 'x', text: 'X' }, { id: 'y', text: 'Y' }], answer: 'y', explanation: 'secret-why', hints: ['h'] },
  { id: 'b', type: 'trueFalse', statement: 's', answer: false, explanation: 'secret-why', hints: ['h'] },
  { id: 'c', type: 'matching', prompt: 'p', pairs: [{ left: '1', right: 'one' }, { left: '2', right: 'two' }], explanation: 'secret-why', hints: ['h'] },
  { id: 'd', type: 'ordering', prompt: 'p', items: ['first', 'second', 'third'], explanation: 'secret-why', hints: ['h'] },
  { id: 'e', type: 'dragDrop', prompt: 'p', categories: [{ id: 'k', label: 'K' }, { id: 'm', label: 'M' }], items: [{ id: 'i1', text: 'a', category: 'k' }, { id: 'i2', text: 'b', category: 'm' }, { id: 'i3', text: 'c', category: 'k' }], explanation: 'secret-why', hints: ['h'] },
] } satisfies Quiz;
const right = { a: { option: 'y' }, b: { value: false }, c: { matches: ['one', 'two'] }, d: { order: ['first', 'second', 'third'] }, e: { placements: { i1: 'k', i2: 'm', i3: 'k' } } };
describe('quiz grading', () => {
  it('scores full, partial and empty answers', () => {
    expect(gradeQuiz(quiz, right)).toMatchObject({ score: 100, passed: true });
    expect(gradeQuiz(quiz, { ...right, a: { option: 'x' }, b: { value: true }, c: { matches: ['two', 'one'] } })).toMatchObject({ score: 40, passed: false });
    expect(gradeQuiz(quiz, {})).toMatchObject({ score: 0, passed: false });
  });
  it('treats malformed answers as wrong', () => {
    for (const bad of [null, 'y', { option: 3 }, { option: { $ne: null } }, []]) expect(gradeQuiz(quiz, { a: bad }).score).toBe(0);
    expect(gradeQuiz(quiz, JSON.parse('{"__proto__":{"a":{"option":"y"}}}')).score).toBe(0);
  });
  it('never sends answers to learners, including through item order', () => {
    const out = quiz.questions.map(publicQuestion);
    expect(JSON.stringify(out)).not.toMatch(/secret-why|"answer"|"category"|"pairs"/);
    expect((out[3] as { items: string[] }).items).not.toEqual(['first', 'second', 'third']);
    const b = publicBlock({ id: 'p', stage: 'create', type: 'python', title: 't', instructions: 'i', starterCode: '', solution: 'SOLUTION', sampleInputs: [], tests: [{ kind: 'source', pattern: 'x', label: 'l' }], explanation: 'e', hints: ['h'] });
    expect(JSON.stringify(b)).not.toContain('SOLUTION');
  });
  it('shuffles the same way each time', () => expect(seededShuffle([1, 2, 3, 4, 5], 's')).toEqual(seededShuffle([1, 2, 3, 4, 5], 's')));
});

describe('activities', () => {
  const py = { id: 'p', stage: 'create', type: 'python', title: 't', instructions: 'i', starterCode: '', solution: 's', sampleInputs: [], tests: [{ kind: 'source', pattern: '\\bfor\\b', label: 'l' }], explanation: 'e', hints: ['h'] } satisfies Block;
  it('re-checks source patterns even when the browser claims success', () => {
    expect(gradeBlock(py, { code: 'print(1)', passed: [true] }).correct).toBe(false);
    expect(gradeBlock(py, { code: 'for i in range(2): pass', passed: [true] }).correct).toBe(true);
  });
  it('runs block programs again on the server instead of trusting a result', () => {
    const b = { id: 'b', stage: 'create', type: 'blockly', title: 't', instructions: 'i', stageConfig: { grid: ['S..G'], facing: 'right', collectAll: false }, toolbox: ['movement'], maxBlocks: 2, solution: { main: [], functions: {} }, explanation: 'e', hints: ['h'] } satisfies Block;
    expect(gradeBlock(b, { success: true }).correct).toBe(false);
    expect(gradeBlock(b, { program: { main: [{ op: 'move' }, { op: 'move' }, { op: 'move' }] } }).correct).toBe(false); // solves it, too many blocks
    expect(gradeBlock(b, { program: { main: [{ op: 'repeat', times: 3, body: [{ op: 'move' }] }] } }).correct).toBe(true);
  });
  it('asks for a real reflection', () => {
    const r = { id: 'r', stage: 'reflect', type: 'reflection', question: 'q', starters: [], minWords: 5 } satisfies Block;
    expect(gradeBlock(r, { text: 'ok' }).correct).toBe(false);
    expect(gradeBlock(r, { text: 'I learned to check answers' }).correct).toBe(true);
  });
});

describe('simulations are real calculations', () => {
  it('trains a neuron to behave like AND but not with wrong weights', () => {
    const s: SimulationSetup = { simulation: 'neural-network', config: { inputs: ['a', 'b'], output: 'o', rows: [{ a: 0, b: 0, fires: false }, { a: 0, b: 1, fires: false }, { a: 1, b: 0, fires: false }, { a: 1, b: 1, fires: true }] } };
    expect(gradeSimulation(s, { w1: 1, w2: 1, bias: -1 }).success).toBe(true);
    expect(gradeSimulation(s, { w1: 1, w2: 1, bias: 0 }).success).toBe(false);
  });
  it('measures unfairness from unbalanced examples', () => {
    const s: SimulationSetup = { simulation: 'bias', config: { scenario: 's', groups: [{ name: 'a', start: 90 }, { name: 'b', start: 10 }], budget: 100, maxGap: 5, minAccuracy: 80 } };
    expect(gradeSimulation(s, { counts: [90, 10] }).success).toBe(false);
    expect(gradeSimulation(s, { counts: [50, 50] }).success).toBe(true);
    expect(gradeSimulation(s, { counts: [150, 150] }).success).toBe(false);
  });
  it('keeps speech clips the same on every run', () => {
    const c = { words: [{ word: 'a', pattern: [1, 2, 3, 4] }, { word: 'b', pattern: [4, 3, 2, 1] }], clips: [{ word: 'a', noise: 2 }, { word: 'b', noise: 0 }] };
    expect(clipPattern(c, 0)).toEqual(clipPattern(c, 0));
    expect(clipPattern(c, 1)).toEqual([4, 3, 2, 1]);
  });
});

describe('lesson completion and access', () => {
  const l = { completion: { requiredBlockIds: ['a', 'b'], quizRequired: true }, quizId: 'quiz-001' };
  it('needs every required activity and a passed quiz', () => {
    expect(lessonStatus(l, { completedBlockIds: [], quizPassed: false })).toMatchObject({ complete: false, percent: 0 });
    expect(lessonStatus(l, { completedBlockIds: ['a', 'b'], quizPassed: false }).complete).toBe(false);
    expect(lessonStatus(l, { completedBlockIds: ['a'], quizPassed: true }).complete).toBe(false);
    expect(lessonStatus(l, { completedBlockIds: ['a', 'b'], quizPassed: true }).complete).toBe(true);
  });
  const o = (n: number, free = false, pre: string[] = []) => ({ id: `lesson-00${n}`, number: n, levelSlug: 'ai-explorers' as const, prerequisites: pre, isFreePreview: free });
  const all = [o(1, true), o(2, true, ['lesson-001']), o(3, false, ['lesson-002'])];
  const ctx = (hasCourse: boolean, done: string[] = [], openNavigation = false) => ({ hasCourse, openNavigation, completed: new Set(done) });
  it('applies purchase and prerequisite rules', () => {
    expect(lessonAccess(all[0]!, ctx(false)).open).toBe(true);
    expect(lessonAccess(all[1]!, ctx(false))).toMatchObject({ reason: 'prerequisite' });
    expect(lessonAccess(all[2]!, ctx(false, ['lesson-001', 'lesson-002'], true))).toMatchObject({ reason: 'purchase' });
    expect(lessonAccess(all[2]!, ctx(true, [], true)).open).toBe(true);
    expect(recommendLesson(all, 'ai-explorers', ctx(true, ['lesson-001']))?.number).toBe(2);
    expect(recommendLesson(all, 'ai-explorers', ctx(false, ['lesson-001', 'lesson-002']))).toBeNull();
  });
});

describe('certificates and achievements', () => {
  const rec = (levelSlug: LevelRecord['levelSlug'], over: Partial<LevelRecord> = {}): LevelRecord => ({ levelSlug, lessonIds: ['a', 'b'], completed: ['a', 'b'], quizScores: [80, 80], quizCount: 2, projectComplete: true, ...over });
  const full = [rec('ai-explorers'), rec('prompt-creators'), rec('ai-builders'), rec('future-creators')];
  it('issues only when lessons, quizzes and project are all done', () => {
    expect(earnedCertificates(full)).toEqual(['level-1', 'level-2', 'level-3', 'full-course']);
    for (const over of [{ completed: ['b'] }, { quizScores: [60, 60] }, { quizScores: [100] }, { projectComplete: false }, { lessonIds: [], completed: [] }]) expect(earnedCertificates([rec('ai-explorers', over)])).toEqual([]);
    expect(earnedCertificates([...full.slice(1)])).not.toContain('full-course');
  });
  it('bases achievements on finished work', () => {
    const f = { completedLessons: [], activityCounts: {}, simulationCounts: {}, completedProjects: [] };
    expect(earnedAchievements(f)).toEqual([]);
    expect(earnedAchievements({ ...f, completedLessons: [100] })).toEqual(['first-discovery']);
    expect(earnedAchievements({ ...f, completedLessons: [100], completedProjects: ['mini-ai-agent'] })).toContain('future-creator');
    expect(earnedAchievements({ ...f, completedLessons: [13], simulationCounts: { hallucination: 1 } })).toContain('ai-detective');
  });
});

describe('projects', () => {
  it('accepts finished work and explains what is missing otherwise', () => {
    for (const [slug, data] of Object.entries(FINISHED_PROJECTS)) { expect(projectGaps(slug as 'logic-game', data), slug).toEqual([]); expect(projectGaps(slug as 'logic-game', {}).length, slug).toBeGreaterThan(0); }
  });
  it('pauses an agent for approval, obeys a refusal, and blocks tools without permission', () => {
    const d = structuredClone(FINISHED_PROJECTS['mini-ai-agent']) as never as Parameters<typeof runAgent>[0];
    expect(runAgent(d).at(-1)?.status).toBe('waiting');
    expect(runAgent(d, { 2: false }).at(-1)?.status).toBe('stopped');
    expect(runAgent({ ...d, tools: ['notebook'] }, { 2: true }).at(-1)?.status).toBe('blocked');
    expect(runAgent({ ...d, stopAfter: 1 }).at(-1)?.status).toBe('stopped');
    expect(projectGaps('mini-ai-agent', { ...d, steps: d.steps.map((s) => ({ ...s, approval: false })) }).join()).toMatch(/approval/);
  });
});
