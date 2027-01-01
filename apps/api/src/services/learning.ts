import type { Types } from 'mongoose';
import { LEVEL_SLUGS, isInteractive, type Lesson as LessonT, type LevelSlug, type ProjectSlug, type Quiz as QuizT } from '@aen/shared';
import { ACHIEVEMENTS, earnedAchievements, earnedCertificates, gradeBlock, gradeQuiz, LEVEL_PROJECT, lessonAccess, lessonStatus, levelRequirements, publicBlock, publicQuestion, recommendLesson, type AccessContext, type CertificateKind, type LevelRecord } from '@aen/engine';
import { code } from '../lib/crypto';
import { sendEmail } from '../lib/email';
import { ApiError, forbidden, notFound } from '../lib/http';
import { Award, Certificate, Lesson, Level, Progress, Project, Quiz, QuizAttempt, User, type ChildDoc } from '../models';
import { hasCourse } from './purchases';

const outline = { _id: 0, id: 1, number: 1, slug: 1, levelSlug: 1, title: 1, description: 1, ageBand: 1, durationMinutes: 1, skills: 1, prerequisites: 1, isFreePreview: 1, projectSlug: 1, quizId: 1 } as const;
export const publishedOutline = () => Lesson.find({ status: 'published' }, outline).sort({ number: 1 }).lean();

export async function accessContext(child: ChildDoc): Promise<AccessContext> {
  const [course, done] = await Promise.all([hasCourse(child), Progress.find({ childId: child._id, status: 'complete' }).distinct('lessonId')]);
  return { hasCourse: course, openNavigation: child.preferences?.openNavigation ?? false, completed: new Set(done) };
}
export async function openLesson(child: ChildDoc, id: string) {
  const lesson = await Lesson.findOne({ id, status: 'published' }).lean();
  if (!lesson) throw notFound('That lesson');
  const access = lessonAccess(lesson, await accessContext(child));
  if (!access.open) throw access.reason === 'purchase' ? forbidden('This lesson is part of the full course. Ask your parent or guardian.') : new ApiError(403, 'locked', 'Finish the lesson before this one first.');
  return lesson;
}

export async function lessonForLearner(child: ChildDoc, id: string) {
  const lesson = await openLesson(child, id);
  const lang = child.preferences?.language ?? 'en';
  const tr = lang === 'en' ? undefined : lesson.translations?.[lang];
  const [quiz, progress, next, previous] = await Promise.all([
    lesson.quizId ? Quiz.findOne({ id: lesson.quizId }).lean() : null,
    Progress.findOneAndUpdate({ childId: child._id, lessonId: id }, { $setOnInsert: { lessonNumber: lesson.number, levelSlug: lesson.levelSlug } }, { upsert: true, returnDocument: 'after' }).catch(() => Progress.findOne({ childId: child._id, lessonId: id })),
    Lesson.findOne({ number: { $gt: lesson.number }, status: 'published' }, { _id: 0, id: 1, title: 1, levelSlug: 1 }).sort({ number: 1 }).lean(),
    Lesson.findOne({ number: { $lt: lesson.number }, status: 'published' }, { _id: 0, id: 1, title: 1, levelSlug: 1 }).sort({ number: -1 }).lean(),
  ]);
  await touch(child);
  const { translations: _t, _id, status: _s, editedInCms: _e, ...rest } = lesson;
  return {
    lesson: { ...rest, title: tr?.title ?? lesson.title, description: tr?.description ?? lesson.description, blocks: (tr?.blocks ?? lesson.blocks).map(publicBlock) },
    quiz: quiz && { id: quiz.id, title: quiz.title, passMark: quiz.passMark, questions: (quiz.questions as QuizT['questions']).map(publicQuestion) },
    progress: progressView(lesson, progress), next, previous,
  };
}
type ProgressLike = { status: string; completedBlockIds: string[]; drafts?: unknown; lastBlockId?: string | null; quizBest?: number | null; quizPassed: boolean; quizAttempts: number; completedAt?: Date | null } | null;
const progressView = (lesson: Pick<LessonT, 'completion' | 'quizId'>, p: ProgressLike) => ({
  status: p?.status ?? 'started', completedBlockIds: p?.completedBlockIds ?? [], drafts: (p?.drafts ?? {}) as Record<string, unknown>, lastBlockId: p?.lastBlockId ?? null,
  quizBest: p?.quizBest ?? null, quizPassed: p?.quizPassed ?? false, quizAttempts: p?.quizAttempts ?? 0, completedAt: p?.completedAt ?? null,
  ...lessonStatus(lesson, { completedBlockIds: p?.completedBlockIds ?? [], quizPassed: p?.quizPassed ?? false }),
});
const touch = async (child: ChildDoc) => { if (!child.lastActiveAt || Date.now() - child.lastActiveAt.getTime() > 600_000) { child.lastActiveAt = new Date(); await child.save(); } };

export async function answerBlock(child: ChildDoc, lessonId: string, blockId: string, response: unknown) {
  const lesson = await openLesson(child, lessonId);
  const block = lesson.blocks.find((b) => b.id === blockId);
  if (!block || !isInteractive(block.type)) throw notFound('That activity');
  const result = gradeBlock(block, response);
  const kind = block.type === 'simulation' ? `simulation:${block.setup.simulation}` : block.type;
  await Progress.updateOne({ childId: child._id, lessonId }, {
    $set: { [`drafts.${blockId}`]: response ?? null, lastBlockId: blockId, ...(result.correct ? { [`blockTypes.${blockId}`]: kind } : {}) },
    ...(result.correct ? { $addToSet: { completedBlockIds: blockId } } : {}),
    $setOnInsert: { lessonNumber: lesson.number, levelSlug: lesson.levelSlug },
  }, { upsert: true });
  return { result, ...(await finishIfReady(child, lesson)) };
}

export async function saveDrafts(child: ChildDoc, lessonId: string, drafts: Record<string, unknown>, lastBlockId?: string) {
  const lesson = await openLesson(child, lessonId);
  const ids = new Set([...lesson.blocks.map((b) => b.id), 'quiz']);
  const set = Object.fromEntries(Object.entries(drafts).filter(([k]) => ids.has(k)).map(([k, v]) => [`drafts.${k}`, v]));
  if (lastBlockId && ids.has(lastBlockId)) set.lastBlockId = lastBlockId;
  if (Object.keys(set).length) await Progress.updateOne({ childId: child._id, lessonId }, { $set: set, $setOnInsert: { lessonNumber: lesson.number, levelSlug: lesson.levelSlug } }, { upsert: true });
}

export async function submitQuiz(child: ChildDoc, lessonId: string, answers: Record<string, unknown>) {
  const lesson = await openLesson(child, lessonId);
  const quiz = lesson.quizId ? await Quiz.findOne({ id: lesson.quizId }).lean() : null;
  if (!quiz) throw notFound('That quiz');
  const outcome = gradeQuiz(quiz as unknown as QuizT, answers);
  await QuizAttempt.create({ childId: child._id, quizId: quiz.id, lessonId, score: outcome.score, passed: outcome.passed, wrong: outcome.results.filter((r) => !r.result.correct).map((r) => r.questionId) });
  await Progress.updateOne({ childId: child._id, lessonId }, { $max: { quizBest: outcome.score }, $inc: { quizAttempts: 1 }, $set: { 'drafts.quiz': answers, ...(outcome.passed ? { quizPassed: true } : {}) }, $setOnInsert: { lessonNumber: lesson.number, levelSlug: lesson.levelSlug } }, { upsert: true });
  return { outcome, ...(await finishIfReady(child, lesson)) };
}

async function finishIfReady(child: ChildDoc, lesson: LessonT) {
  const p = await Progress.findOne({ childId: child._id, lessonId: lesson.id }).lean();
  const view = progressView(lesson, p as ProgressLike);
  if (view.complete && p && p.status !== 'complete') {
    await Progress.updateOne({ _id: p._id }, { status: 'complete', completedAt: new Date() });
    view.status = 'complete';
  }
  await touch(child);
  const { drafts: _d, ...progress } = view;
  return { progress, unlocked: await evaluateMilestones(child) };
}

export async function levelRecords(childId: Types.ObjectId): Promise<LevelRecord[]> {
  const [lessons, progress, projects] = await Promise.all([Lesson.find({ status: 'published' }, { id: 1, levelSlug: 1, quizId: 1, completion: 1 }).lean(), Progress.find({ childId }).lean(), Project.find({ childId, status: 'complete' }, { slug: 1 }).lean()]);
  const done = new Set(progress.filter((p) => p.status === 'complete').map((p) => p.lessonId));
  const best = new Map(progress.flatMap((p) => (p.quizBest == null ? [] : [[p.lessonId, p.quizBest] as const])));
  return LEVEL_SLUGS.map((levelSlug) => {
    const mine = lessons.filter((l) => l.levelSlug === levelSlug);
    return { levelSlug, lessonIds: mine.map((l) => l.id), completed: mine.filter((l) => done.has(l.id)).map((l) => l.id), quizScores: mine.flatMap((l) => (best.has(l.id) ? [best.get(l.id)!] : [])), quizCount: mine.filter((l) => l.quizId && l.completion.quizRequired).length, projectComplete: projects.some((p) => p.slug === LEVEL_PROJECT[levelSlug]) };
  });
}

export const CERTIFICATE_TITLES: Record<CertificateKind, string> = { 'level-1': 'Level 1: AI Explorers', 'level-2': 'Level 2: Prompt Creators', 'level-3': 'Level 3: AI Builders', 'full-course': 'Full Course: Future Creator' };

/** What this learner's records have earned so far, worked out without saving anything. */
export async function earnedSoFar(childId: Types.ObjectId) {
  const [progress, projects, records] = await Promise.all([
    Progress.find({ childId }, { status: 1, lessonNumber: 1, lessonId: 1, blockTypes: 1 }).lean(), Project.find({ childId, status: 'complete' }, { slug: 1 }).lean(), levelRecords(childId),
  ]);
  const activityCounts: Record<string, number> = {}, simulationCounts: Record<string, number> = {};
  for (const p of progress) for (const k of Object.values((p.blockTypes ?? {}) as Record<string, string>)) {
    const [type, sim] = k.split(':') as [string, string?];
    activityCounts[type] = (activityCounts[type] ?? 0) + 1;
    if (sim) simulationCounts[sim] = (simulationCounts[sim] ?? 0) + 1;
  }
  return { achievements: earnedAchievements({ completedLessons: progress.filter((p) => p.status === 'complete').map((p) => Number(p.lessonId.slice(7))), activityCounts, simulationCounts, completedProjects: projects.map((p) => p.slug as ProjectSlug) }), certificates: earnedCertificates(records) };
}
/** Awards whatever has genuinely been earned. Unique indexes make repeat calls harmless. */
export async function evaluateMilestones(child: ChildDoc) {
  const [now, had, certs] = await Promise.all([earnedSoFar(child._id), Award.find({ childId: child._id }).distinct('achievementId'), Certificate.find({ childId: child._id }).distinct('kind')]);
  const earned = now.achievements.filter((a) => !had.includes(a));
  const dupOk = (e: { code?: number }) => { if (e.code !== 11000) throw e; return null; };
  for (const achievementId of earned) await Award.create({ childId: child._id, achievementId }).catch(dupOk);
  const certificates = [];
  for (const kind of now.certificates.filter((k) => !certs.includes(k))) {
    const c = await Certificate.create({ code: `AEN-${code(4)}-${code(4)}-${code(4)}`, childId: child._id, parentId: child.parentId, kind, title: CERTIFICATE_TITLES[kind], displayName: child.displayName, issuedAt: new Date() }).catch(dupOk);
    if (!c) continue;
    certificates.push({ code: c.code, title: c.title });
    const parent = await User.findById(child.parentId);
    if (parent) {
      await sendEmail(parent.email, 'courseComplete', { name: parent.name, child: child.displayName, title: c.title }, { userId: parent._id, dedupeKey: `complete:${String(child._id)}:${kind}` });
      await sendEmail(parent.email, 'certificateIssued', { name: parent.name, child: child.displayName, title: c.title, code: c.code }, { userId: parent._id, dedupeKey: `cert:${c.code}` });
    }
  }
  return { achievements: ACHIEVEMENTS.filter((a) => earned.includes(a.id)), certificates };
}

const SKILL_NAMES: Record<string, string> = { 'ai-literacy': 'Understanding AI', 'critical-thinking': 'Critical thinking', prompting: 'Clear instructions', logic: 'Logic', python: 'Python', data: 'Working with data', creativity: 'Creativity', safety: 'Safety and responsibility', agents: 'AI agents' };

/** One summary used by the learner dashboard, level pages and the parent's view. */
export async function learnerSummary(child: ChildDoc) {
  const [lessons, levels, progress, records, ctx, awards, certificates] = await Promise.all([
    publishedOutline(), Level.find({}, { _id: 0, __v: 0 }).sort({ number: 1 }).lean(), Progress.find({ childId: child._id }, { drafts: 0, blockTypes: 0 }).sort({ updatedAt: -1 }).lean(), levelRecords(child._id), accessContext(child),
    Award.find({ childId: child._id }).lean(), Certificate.find({ childId: child._id, revokedAt: null }, { _id: 0, code: 1, title: 1, kind: 1, issuedAt: 1 }).lean(),
  ]);
  const byLesson = new Map(progress.map((p) => [p.lessonId, p]));
  const view = lessons.map((l) => {
    const p = byLesson.get(l.id), a = lessonAccess(l, ctx);
    return { ...l, state: p?.status === 'complete' ? 'complete' as const : !a.open ? 'locked' as const : p ? 'started' as const : 'open' as const, lockReason: a.open ? null : a.reason, quizBest: p?.quizBest ?? null, completedAt: p?.completedAt ?? null };
  });
  const started = progress.map((p) => view.find((l) => l.id === p.lessonId)).find((l) => l?.state === 'started') ?? null;
  const level = child.levelSlug as LevelSlug;
  const rec = recommendLesson(lessons, level, ctx);
  const skills = Object.entries(SKILL_NAMES).map(([id, name]) => { const all = view.filter((l) => (l.skills as string[]).includes(id)); return { id, name, done: all.filter((l) => l.state === 'complete').length, total: all.length }; }).filter((s) => s.total);
  return {
    child: childView(child), hasCourse: ctx.hasCourse, lessons: view,
    levels: levels.map((l) => { const r = records.find((x) => x.levelSlug === l.slug)!; return { ...l, total: r.lessonIds.length, completed: r.completed.length, requirements: levelRequirements(r) }; }),
    overall: { completed: ctx.completed.size, total: lessons.length }, continueLesson: started, recommended: rec ? view.find((l) => l.id === rec.id)! : null, skills,
    achievements: ACHIEVEMENTS.map((a) => ({ ...a, earnedAt: awards.find((w) => w.achievementId === a.id)?.createdAt ?? null })), certificates,
  };
}
export const childView = (c: ChildDoc) => ({ id: String(c._id), displayName: c.displayName, ageBand: c.ageBand, avatar: c.avatar, levelSlug: c.levelSlug, username: c.username, preferences: c.preferences, status: c.status, hasSeat: !!c.entitlementId, lastActiveAt: c.lastActiveAt ?? null, purgeAfter: c.purgeAfter ?? null });
export type LearnerSummary = Awaited<ReturnType<typeof learnerSummary>>;
