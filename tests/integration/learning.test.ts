import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { loadCurriculum } from '@aen/curriculum';
import type { Block, Lesson as LessonT } from '@aen/shared';
import { Certificate, Lesson, Progress, Quiz } from '../../apps/api/src/models';
import { seed } from '../../apps/api/src/services/seed';
import { buy, childBody, clearLimits, client, newParent, newStaff, startDb, stopDb, type Client } from '../helpers/app';
import { FINISHED_PROJECTS, solveBlock, solveQuestion } from '../helpers/solve';

const { lessons, quizzes } = loadCurriculum();
beforeAll(async () => { await startDb('learning'); await seed(); });
afterAll(stopDb);
beforeEach(clearLimits);

async function learner(email: string, paid = true) {
  const parent = await newParent(email);
  if (paid) await buy(parent);
  const child = (await parent.post('/parent/children', childBody()).expect(201)).body.child;
  const kid = client();
  await kid.post('/auth/learner-login', { username: child.username, pin: '482913' }).expect(200);
  return { parent, kid, child };
}
async function finish(kid: Client, l: LessonT) {
  for (const id of l.completion.requiredBlockIds) {
    const b = l.blocks.find((x) => x.id === id) as Block;
    const r = await kid.post(`/learn/lessons/${l.id}/blocks/${id}`, { response: solveBlock(b) as object }).expect(200);
    expect(r.body.result.correct, `${l.id}/${id}`).toBe(true);
  }
  const q = quizzes.find((x) => x.id === l.quizId)!;
  return kid.post(`/learn/lessons/${l.id}/quiz`, { answers: Object.fromEntries(q.questions.map((x) => [x.id, solveQuestion(x)])) }).expect(200);
}

it('seeds repeatedly without duplicates, and keeps edited content', async () => {
  const before = await Promise.all([Lesson.countDocuments(), Quiz.countDocuments()]);
  await Lesson.updateOne({ id: 'lesson-005' }, { title: 'Edited by staff', editedInCms: true });
  await seed();
  expect(await Promise.all([Lesson.countDocuments(), Quiz.countDocuments()])).toEqual(before);
  expect((await Lesson.findOne({ id: 'lesson-005' }))?.title).toBe('Edited by staff');
  await seed(true);
  expect((await Lesson.findOne({ id: 'lesson-005' }))?.title).toBe('AI or Not AI?');
});

describe('lesson access and progress', () => {
  it('limits the free preview, and protects lessons from visitors', async () => {
    const { kid } = await learner('free@example.com', false);
    await client().get('/learn/lessons/lesson-001').expect(401);
    await kid.get('/learn/lessons/lesson-001').expect(200);
    expect((await kid.get('/learn/lessons/lesson-002').expect(403)).body.error.code).toBe('locked');
    for (const l of lessons.slice(0, 3)) await finish(kid, l);
    expect((await kid.get('/learn/lessons/lesson-004').expect(403)).body.error.code).toBe('forbidden');
    await kid.post('/learn/lessons/lesson-004/quiz', { answers: {} }).expect(403);
  });
  it('never sends answers, and opening a lesson completes nothing', async () => {
    const { kid } = await learner('open@example.com');
    const r = await kid.get('/learn/lessons/lesson-001').expect(200);
    const q = quizzes.find((x) => x.id === 'quiz-001')!;
    for (const x of q.questions) expect(JSON.stringify(r.body.quiz)).not.toContain(x.explanation);
    expect(r.body.progress).toMatchObject({ status: 'started', percent: 0, complete: false });
    await kid.post('/learn/lessons/lesson-001/quiz', { answers: Object.fromEntries(q.questions.map((x) => [x.id, solveQuestion(x)])) }).expect(200);
    expect((await kid.get('/learn/lessons/lesson-001')).body.progress.status).toBe('started'); // quiz alone is not enough
  });
  it('records wrong answers as not done, saves drafts, resumes and completes', async () => {
    const { kid, parent, child } = await learner('resume@example.com');
    const l = lessons[0]!;
    const first = l.completion.requiredBlockIds[0]!;
    expect((await kid.post(`/learn/lessons/${l.id}/blocks/${first}`, { response: { nonsense: true } }).expect(200)).body.result.correct).toBe(false);
    await kid.post(`/learn/lessons/${l.id}/blocks/not-a-block`, { response: {} }).expect(404);
    const refl = l.blocks.find((b) => b.type === 'reflection')!.id;
    await kid.put(`/learn/lessons/${l.id}/drafts`, { drafts: { [refl]: { text: 'half a thought' } }, lastBlockId: refl }).expect(200);
    expect((await kid.get(`/learn/lessons/${l.id}`)).body.progress).toMatchObject({ lastBlockId: refl, drafts: { [refl]: { text: 'half a thought' } } });
    const q = quizzes.find((x) => x.id === l.quizId)!;
    expect((await kid.post(`/learn/lessons/${l.id}/quiz`, { answers: { [q.questions[0]!.id]: 'rubbish' } }).expect(200)).body.outcome.passed).toBe(false);
    const done = await finish(kid, l);
    expect(done.body.progress).toMatchObject({ status: 'complete', percent: 100 });
    expect(done.body.unlocked.achievements.map((a: { id: string }) => a.id)).toContain('first-discovery');
    const view = (await parent.get(`/parent/children/${child.id}`).expect(200)).body;
    expect(view.overall.completed).toBe(1);
    expect(view.attempts).toHaveLength(2);
    await kid.get('/learn/lessons/lesson-002').expect(200);
  });
});

it('issues the level certificate after 25 lessons, quizzes and the project, not before', async () => {
  const { kid, parent, child } = await learner('level@example.com');
  for (const l of lessons.filter((x) => x.levelSlug === 'ai-explorers')) { await clearLimits(); await finish(kid, l); }
  expect(await Certificate.countDocuments({ childId: child.id })).toBe(0);
  const p = (await kid.post('/learn/projects', { slug: 'ai-storybook', title: 'My AI Discovery Book' }).expect(201)).body.project;
  await kid.post(`/learn/projects/${p._id}/complete`).expect(422);
  await kid.put(`/learn/projects/${p._id}`, { title: p.title, data: FINISHED_PROJECTS['ai-storybook'], revision: 1 }).expect(200);
  const r = await kid.post(`/learn/projects/${p._id}/complete`).expect(200);
  expect(r.body.unlocked.certificates).toHaveLength(1);
  const code = r.body.unlocked.certificates[0].code;
  await kid.post(`/learn/projects/${p._id}/complete`).expect(200);
  expect(await Certificate.countDocuments({ childId: child.id })).toBe(1);
  const pub = (await client().get(`/certificates/${code}`).expect(200)).body.certificate;
  expect(Object.keys(pub).sort()).toEqual(['code', 'issuedOn', 'name', 'title', 'valid']);
  await client().get('/certificates/AEN-0000-0000-0000').expect(404);
  expect((await parent.get('/parent/certificates')).body.certificates).toHaveLength(1);
  const staff = await newStaff('super_admin');
  await staff.post(`/admin/certificates/${code}/revoke`, { reason: 'Issued in error' }).expect(200);
  expect((await client().get(`/certificates/${code}`)).body.certificate.valid).toBe(false);
}, 90_000);

it('does not reward opening lesson 100', async () => {
  const { kid, parent, child } = await learner('hundred@example.com');
  await parent.patch(`/parent/children/${child.id}`, { preferences: { openNavigation: true, readAloud: false, reduceMotion: false, language: 'en' } }).expect(200);
  await kid.get('/learn/lessons/lesson-100').expect(200);
  expect(await Certificate.countDocuments({ childId: child.id })).toBe(0);
  expect(await Progress.countDocuments({ childId: child.id, status: 'complete' })).toBe(0);
});

describe('projects', () => {
  it('saves, reopens, refuses stale copies and stays private', async () => {
    const a = await learner('proj-a@example.com'), b = await learner('proj-b@example.com');
    const p = (await a.kid.post('/learn/projects', { slug: 'python-app', title: 'Quiz' }).expect(201)).body.project;
    await a.kid.put(`/learn/projects/${p._id}`, { title: 'Quiz 2', data: { code: 'print(1)' }, revision: 1 }).expect(200);
    await a.kid.put(`/learn/projects/${p._id}`, { title: 'Old copy', data: { code: '' }, revision: 1 }).expect(409);
    expect((await a.kid.get(`/learn/projects/${p._id}`)).body.project).toMatchObject({ title: 'Quiz 2', data: { code: 'print(1)' } });
    await b.kid.get(`/learn/projects/${p._id}`).expect(404);
    await b.parent.get(`/parent/projects/${p._id}`).expect(404);
    await a.parent.get(`/parent/projects/${p._id}`).expect(200);
    await a.kid.post('/learn/projects', { slug: 'python-app', title: 'Big', data: { code: 'x'.repeat(30_000) } }).expect(422);
    const staff = await newStaff('support_admin');
    expect(JSON.stringify((await staff.get('/admin/projects').expect(200)).body)).not.toMatch(/Quiz 2|print\(1\)/);
  });
});
