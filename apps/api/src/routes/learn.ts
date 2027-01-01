import { Router, type Request } from 'express';
import { z } from 'zod';
import { AVATARS, PROJECT_SLUGS, type ProjectSlug } from '@aen/shared';
import { projectData, projectGaps } from '@aen/engine';
import { ApiError, limit, notFound, objectId, parse } from '../lib/http';
import { requireLearner } from '../lib/session';
import { Certificate, Project, Setting } from '../models';
import { answerBlock, childView, evaluateMilestones, learnerSummary, lessonForLearner, saveDrafts, submitQuiz } from '../services/learning';

export const learn = Router();
learn.use(requireLearner, limit('learn', 1200, 300));
const child = (req: Request) => req.auth!.child!;

learn.get('/summary', async (req, res) => {
  const [summary, projects, facts] = await Promise.all([learnerSummary(child(req)), Project.find({ childId: child(req)._id }, { data: 0, __v: 0, parentId: 0 }).sort({ updatedAt: -1 }).limit(6).lean(), Setting.findOne({ key: 'dailyDiscoveries' }).lean()]);
  const list = (facts?.value ?? []) as string[];
  const day = Math.floor((Date.now() + 3_600_000) / 86_400_000); // Lagos is UTC+1 all year
  res.json({ ...summary, projects, discovery: list.length ? list[day % list.length] : null });
});
learn.get('/lessons/:id', async (req, res) => { res.json(await lessonForLearner(child(req), String(req.params.id))); });
learn.post('/lessons/:id/blocks/:blockId', async (req, res) => { res.json(await answerBlock(child(req), String(req.params.id), String(req.params.blockId), (req.body as { response?: unknown }).response)); });
learn.put('/lessons/:id/drafts', async (req, res) => {
  const d = parse(z.object({ drafts: z.record(z.string().regex(/^[a-z0-9-]{1,61}$/), z.unknown()), lastBlockId: z.string().max(61).optional() }), req.body);
  await saveDrafts(child(req), String(req.params.id), d.drafts, d.lastBlockId);
  res.json({ ok: true });
});
learn.post('/lessons/:id/quiz', async (req, res) => {
  const { answers } = parse(z.object({ answers: z.record(z.string().max(61), z.unknown()) }), req.body);
  res.json(await submitQuiz(child(req), String(req.params.id), answers));
});

learn.get('/projects', async (req, res) => { res.json({ projects: await Project.find({ childId: child(req)._id }, { data: 0, __v: 0, parentId: 0 }).sort({ updatedAt: -1 }).lean() }); });
learn.post('/projects', async (req, res) => {
  const d = parse(z.object({ slug: z.enum(PROJECT_SLUGS), title: z.string().trim().min(1, 'Give your project a name').max(80), data: z.unknown().optional() }), req.body);
  if ((await Project.countDocuments({ childId: child(req)._id })) >= 60) throw new ApiError(409, 'too_many', 'You have 60 projects. Delete one you no longer need first.');
  const data = parse(projectData[d.slug], d.data ?? {});
  res.status(201).json({ project: await Project.create({ childId: child(req)._id, parentId: child(req).parentId, slug: d.slug, title: d.title, data }) });
});
const own = async (req: Request) => { const p = await Project.findOne({ _id: objectId(req.params.id, 'That project'), childId: child(req)._id }); if (!p) throw notFound('That project'); return p; };
learn.get('/projects/:id', async (req, res) => { const p = await own(req); res.json({ project: p, gaps: projectGaps(p.slug as ProjectSlug, p.data) }); });
learn.put('/projects/:id', async (req, res) => {
  const p = await own(req);
  const d = parse(z.object({ title: z.string().trim().min(1, 'Give your project a name').max(80), data: z.unknown(), revision: z.number().int() }), req.body);
  // Saving over a newer copy from another device would lose work.
  if (d.revision !== p.revision) throw new ApiError(409, 'stale', 'This project was changed on another device.');
  const data = parse(projectData[p.slug as ProjectSlug], d.data);
  const gaps = projectGaps(p.slug as ProjectSlug, data);
  const r = await Project.findOneAndUpdate({ _id: p._id, revision: d.revision }, { title: d.title, data, revision: d.revision + 1 }, { returnDocument: 'after' });
  if (!r) throw new ApiError(409, 'stale', 'This project was changed on another device.');
  res.json({ project: { revision: r.revision, status: r.status, updatedAt: r.updatedAt }, gaps });
});
learn.post('/projects/:id/complete', async (req, res) => {
  const p = await own(req);
  const gaps = projectGaps(p.slug as ProjectSlug, p.data);
  if (gaps.length) throw new ApiError(422, 'incomplete', gaps.join(' '));
  if (p.status !== 'complete') { p.set({ status: 'complete', completedAt: new Date() }); await p.save(); }
  res.json({ project: { revision: p.revision, status: p.status }, unlocked: await evaluateMilestones(child(req)) });
});
learn.delete('/projects/:id', async (req, res) => { const p = await own(req); await p.deleteOne(); res.json({ ok: true }); });

learn.get('/certificates', async (req, res) => { res.json({ certificates: await Certificate.find({ childId: child(req)._id, revokedAt: null }, { _id: 0, code: 1, title: 1, displayName: 1, issuedAt: 1 }).lean() }); });
learn.patch('/profile', async (req, res) => {
  const d = parse(z.object({ avatar: z.enum(AVATARS).optional(), readAloud: z.boolean().optional(), reduceMotion: z.boolean().optional(), language: z.enum(['en', 'ha']).optional() }), req.body);
  const c = child(req);
  if (d.avatar) c.avatar = d.avatar;
  for (const k of ['readAloud', 'reduceMotion', 'language'] as const) if (d[k] !== undefined) c.set(`preferences.${k}`, d[k]);
  await c.save();
  res.json({ child: childView(c) });
});
