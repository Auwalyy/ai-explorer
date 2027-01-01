import { Router, type Request } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { CONSENT_VERSION, emailSchema, formatDate, LEVEL_SLUGS, STAFF_ROLES, type Lesson as LessonT, type Quiz as QuizT } from '@aen/shared';
import { publishIssues } from '@aen/curriculum/validate';
import { publicBlock, publicQuestion } from '@aen/engine';
import { code, hash, hashPassword, newToken } from '../lib/crypto';
import { sendEmail } from '../lib/email';
import { ApiError, audit, notFound, objectId, pageQuery, parse } from '../lib/http';
import { allow, requireStaff } from '../lib/session';
import { getFile, putFile, sniff } from '../lib/storage';
import { AuditLog, Certificate, Child, Consent, Coupon, DataRequest, Ebook, EmailMessage, Entitlement, Lesson, Level, Media, Payment, Product, Progress, Project, Quiz, Refund, Session, Setting, Ticket, Token, User, WebhookEvent } from '../models';
import { deleteParentAccount } from '../services/accounts';
import { analytics } from '../services/analytics';
import { learnerSummary } from '../services/learning';
import { assignSeats, endLearnerSessions, reconcile, releaseSeats, settle, startRefund } from '../services/purchases';

export const admin = Router();
admin.use(requireStaff);
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024, files: 1, fields: 5 } });
const key = (req: Request, n = 'id') => String(req.params[n]);
const kobo = z.number().int().min(0).max(1_000_000_000);

admin.get('/analytics', allow('analytics:read'), async (req, res) => { const { days } = parse(z.object({ days: z.coerce.number().int().min(7).max(365).default(30) }), req.query); res.json(await analytics(days)); });

// ---------------------------------------------------------------- parents and students
admin.get('/parents', allow('parents:read'), async (req, res) => {
  const q = pageQuery(req.query);
  const f = { role: 'parent' as const, status: { $ne: 'deleted' as const }, ...(q.like ? { $or: [{ email: q.like }, { name: q.like }] } : {}) };
  const [items, total] = await Promise.all([User.find(f, { passwordHash: 0, __v: 0 }).sort({ createdAt: -1 }).skip(q.skip).limit(q.limit).lean(), User.countDocuments(f)]);
  const kids = await Child.aggregate<{ _id: unknown; n: number }>([{ $match: { parentId: { $in: items.map((i) => i._id) } } }, { $group: { _id: '$parentId', n: { $sum: 1 } } }]);
  const n = new Map(kids.map((k) => [String(k._id), k.n]));
  res.json({ items: items.map((i) => ({ ...i, children: n.get(String(i._id)) ?? 0 })), total, page: q.page, limit: q.limit });
});
const findParent = async (req: Request) => { const u = await User.findOne({ _id: objectId(req.params.id, 'That parent'), role: 'parent' }); if (!u) throw notFound('That parent'); return u; };
admin.get('/parents/:id', allow('parents:read'), async (req, res) => {
  const u = await findParent(req);
  const { passwordHash: _p, __v: _v, ...user } = u.toObject();
  const [children, entitlements, payments, consents, emails] = await Promise.all([Child.find({ parentId: u._id }, { pinHash: 0, __v: 0 }).lean(), Entitlement.find({ parentId: u._id }).lean(), Payment.find({ parentId: u._id }, { checkoutUrl: 0 }).sort({ createdAt: -1 }).limit(50).lean(), Consent.find({ parentId: u._id }, { ipHash: 0 }).lean(), EmailMessage.find({ userId: u._id }, { html: 0, text: 0 }).sort({ createdAt: -1 }).limit(20).lean()]);
  res.json({ user, children, entitlements, payments, consents, emails });
});
admin.patch('/parents/:id', allow('parents:write'), async (req, res) => {
  const u = await findParent(req);
  const { status } = parse(z.object({ status: z.enum(['active', 'suspended']) }), req.body);
  if (u.status === 'deleted') throw notFound('That parent');
  u.status = status; await u.save();
  if (status === 'suspended') await Session.deleteMany({ userId: u._id });
  await audit(req, `parent.${status}`, String(u._id));
  res.json({ ok: true });
});
/** School licences and goodwill access. */
admin.post('/parents/:id/entitlements', allow('students:write'), async (req, res) => {
  const u = await findParent(req);
  const d = parse(z.object({ learnerCount: z.number().int().min(1).max(2000), source: z.enum(['school', 'grant']), note: z.string().trim().min(3, 'Say why').max(300), expiresAt: z.coerce.date().min(new Date(), 'Choose a future date').nullable().default(null) }), req.body);
  await Entitlement.create({ parentId: u._id, productSlug: d.source, productName: d.source === 'school' ? 'School licence' : 'Granted access', learnerCount: d.learnerCount, source: d.source, note: d.note, expiresAt: d.expiresAt });
  await assignSeats(u._id);
  await audit(req, 'entitlement.granted', String(u._id), { learnerCount: d.learnerCount, source: d.source, note: d.note });
  res.status(201).json({ ok: true });
});
admin.post('/entitlements/:id/revoke', allow('students:write'), async (req, res) => {
  const e = await Entitlement.findOneAndUpdate({ _id: objectId(req.params.id), source: { $ne: 'purchase' }, status: 'active' }, { status: 'revoked' });
  if (!e) throw new ApiError(409, 'not_revocable', 'Purchased access ends through a refund.');
  await releaseSeats(e.parentId);
  await audit(req, 'entitlement.revoked', String(e._id));
  res.json({ ok: true });
});
admin.get('/students', allow('students:read'), async (req, res) => {
  const q = pageQuery(req.query);
  const f = q.like ? { $or: [{ displayName: q.like }, { username: q.like }] } : {};
  const [items, total] = await Promise.all([Child.find(f, { pinHash: 0, __v: 0 }).sort({ createdAt: -1 }).skip(q.skip).limit(q.limit).lean(), Child.countDocuments(f)]);
  const done = await Progress.aggregate<{ _id: unknown; n: number }>([{ $match: { childId: { $in: items.map((i) => i._id) }, status: 'complete' } }, { $group: { _id: '$childId', n: { $sum: 1 } } }]);
  const n = new Map(done.map((k) => [String(k._id), k.n]));
  res.json({ items: items.map((i) => ({ ...i, completed: n.get(String(i._id)) ?? 0 })), total, page: q.page, limit: q.limit });
});
admin.get('/students/:id', allow('students:read'), async (req, res) => { const c = await Child.findById(objectId(req.params.id, 'That learner')); if (!c) throw notFound('That learner'); const { lessons, ...s } = await learnerSummary(c); res.json({ ...s, recent: lessons.filter((l) => l.completedAt).slice(-10), parentId: c.parentId }); });
admin.patch('/students/:id', allow('students:write'), async (req, res) => {
  const { status } = parse(z.object({ status: z.enum(['active', 'paused']) }), req.body);
  const c = await Child.findOneAndUpdate({ _id: objectId(req.params.id), status: { $ne: 'consent-withdrawn' } }, { status });
  if (!c) throw new ApiError(409, 'consent_needed', 'Only the parent can reopen this profile.');
  if (status === 'paused') await endLearnerSessions(c._id);
  await audit(req, `student.${status}`, String(c._id));
  res.json({ ok: true });
});
/** Titles and status only. Staff do not read children's work here. */
admin.get('/projects', allow('students:read'), async (req, res) => {
  const q = pageQuery(req.query);
  const [items, total] = await Promise.all([Project.find({}, { data: 0, title: 0, __v: 0 }).sort({ updatedAt: -1 }).skip(q.skip).limit(q.limit).lean(), Project.countDocuments()]);
  res.json({ items, total, page: q.page, limit: q.limit });
});

// ---------------------------------------------------------------- curriculum
admin.get('/levels', allow('content:read'), async (_req, res) => { res.json({ items: await Level.find({}, { _id: 0, __v: 0 }).sort({ number: 1 }).lean() }); });
admin.patch('/levels/:id', allow('content:write'), async (req, res) => {
  const d = parse(z.object({ title: z.string().trim().min(2).max(80), ages: z.string().trim().min(3).max(20), tagline: z.string().trim().max(160), description: z.string().trim().max(1000) }).partial(), req.body);
  const l = await Level.findOneAndUpdate({ slug: key(req) }, { ...d, editedInCms: true }, { returnDocument: 'after' });
  if (!l) throw notFound('That level');
  await audit(req, 'level.updated', l.slug);
  res.json({ level: l });
});
admin.get('/lessons', allow('content:read'), async (req, res) => {
  const d = parse(z.object({ level: z.enum(LEVEL_SLUGS).optional(), search: z.string().max(100).default('') }), req.query);
  const like = d.search ? new RegExp(d.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : null;
  res.json({ items: await Lesson.find({ ...(d.level ? { levelSlug: d.level } : {}), ...(like ? { title: like } : {}) }, { _id: 0, id: 1, number: 1, title: 1, levelSlug: 1, status: 1, isFreePreview: 1, durationMinutes: 1, revision: 1, editedInCms: 1, updatedAt: 1 }).sort({ number: 1 }).lean() });
});
const strip = (l: Record<string, unknown>) => { const { _id, __v, status, editedInCms, revision, createdAt, updatedAt, translations, ...rest } = l; return rest; };
const loadLesson = async (id: string) => { const l = await Lesson.findOne({ id }).lean(); if (!l) throw notFound('That lesson'); return l; };
admin.get('/lessons/:id', allow('content:read'), async (req, res) => {
  const l = await loadLesson(key(req));
  const quiz = l.quizId ? await Quiz.findOne({ id: l.quizId }, { _id: 0, __v: 0 }).lean() : null;
  const issues = publishIssues(strip(l as never), quiz && strip(quiz as never));
  res.json({ lesson: l, quiz, issues });
});
admin.get('/lessons/:id/preview', allow('content:read'), async (req, res) => {
  const l = await loadLesson(key(req));
  const quiz = l.quizId ? await Quiz.findOne({ id: l.quizId }).lean() : null;
  res.json({ lesson: { ...strip(l as never), blocks: l.blocks.map(publicBlock) }, quiz: quiz && { id: quiz.id, title: quiz.title, passMark: quiz.passMark, questions: (quiz.questions as QuizT['questions']).map(publicQuestion) } });
});
/** Drafts may be incomplete; a published lesson must stay valid. */
admin.put('/lessons/:id', allow('content:write'), async (req, res) => {
  const current = await loadLesson(key(req));
  const d = parse(z.object({ revision: z.number().int(), lesson: z.object({ title: z.string().trim().min(1, 'Add a title').max(200), description: z.string().max(400), objectives: z.array(z.string().max(400)).max(5), durationMinutes: z.number().int().min(5).max(90), skills: z.array(z.string().max(40)).max(3), isFreePreview: z.boolean(), blocks: z.array(z.record(z.string(), z.unknown())).max(40), completion: z.object({ requiredBlockIds: z.array(z.string().max(61)).max(40), quizRequired: z.boolean() }), projectSlug: z.string().nullable(), parentQuestion: z.string().max(400), prerequisites: z.array(z.string().max(20)).max(10) }).partial() }), req.body);
  if (d.revision !== current.revision) throw new ApiError(409, 'stale', 'Someone else changed this lesson. Reload to see their version.');
  const next = { ...strip(current as never), ...d.lesson } as unknown as LessonT;
  if (next.prerequisites.length) { const have = await Lesson.find({ id: { $in: next.prerequisites } }).distinct('id'); if (next.prerequisites.some((p) => p === current.id || !have.includes(p))) throw new ApiError(422, 'invalid', 'A prerequisite does not exist.'); }
  const quiz = next.quizId ? await Quiz.findOne({ id: next.quizId }, { _id: 0 }).lean() : null;
  const issues = publishIssues(next, quiz && strip(quiz as never));
  if (current.status === 'published' && issues.length) throw new ApiError(422, 'invalid', `This lesson is live, so it must stay valid. ${issues.slice(0, 5).join('. ')}`);
  const r = await Lesson.findOneAndUpdate({ id: current.id, revision: d.revision }, { ...d.lesson, editedInCms: true, revision: d.revision + 1 } as never, { returnDocument: 'after' }).lean();
  if (!r) throw new ApiError(409, 'stale', 'Someone else changed this lesson. Reload to see their version.');
  await audit(req, 'lesson.updated', current.id, { revision: r.revision });
  res.json({ lesson: r, issues });
});
admin.post('/lessons', allow('content:write'), async (req, res) => {
  const d = parse(z.object({ title: z.string().trim().min(2, 'Add a title').max(200), levelSlug: z.enum(LEVEL_SLUGS) }), req.body);
  const last = await Lesson.findOne({}).sort({ id: -1 }).lean();
  const n = Math.max(100, Number(last?.id.slice(7) ?? 0)) + 1;
  const pad = String(n).padStart(3, '0');
  const level = await Level.findOne({ slug: d.levelSlug }).lean();
  await Quiz.create({ id: `quiz-${pad}`, lessonId: `lesson-${pad}`, title: `${d.title}: check your thinking`, passMark: 60, questions: [], editedInCms: true });
  const lesson = await Lesson.create({ id: `lesson-${pad}`, number: n, slug: `${d.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'lesson'}-${n}`, levelSlug: d.levelSlug, title: d.title, description: '', ageBand: level?.ages ?? '9–10', objectives: [], prerequisites: [], durationMinutes: 20, skills: [], isFreePreview: false, blocks: [], quizId: `quiz-${pad}`, completion: { requiredBlockIds: [], quizRequired: true }, projectSlug: null, parentQuestion: '', status: 'draft', editedInCms: true } as never);
  await audit(req, 'lesson.created', lesson.id);
  res.status(201).json({ id: lesson.id });
});
admin.post('/lessons/:id/publish', allow('content:write'), async (req, res) => {
  const l = await loadLesson(key(req));
  const { published } = parse(z.object({ published: z.boolean() }), req.body);
  if (published) {
    const quiz = l.quizId ? await Quiz.findOne({ id: l.quizId }, { _id: 0 }).lean() : null;
    const issues = publishIssues(strip(l as never), quiz && strip(quiz as never));
    if (issues.length) throw new ApiError(422, 'invalid', `Fix these first: ${issues.slice(0, 8).join('. ')}`);
  }
  await Lesson.updateOne({ id: l.id }, { status: published ? 'published' : 'draft', editedInCms: true });
  await audit(req, published ? 'lesson.published' : 'lesson.unpublished', l.id);
  res.json({ ok: true });
});
admin.post('/lessons/reorder', allow('content:write'), async (req, res) => {
  const d = parse(z.object({ levelSlug: z.enum(LEVEL_SLUGS), ids: z.array(z.string().max(20)).min(1).max(200) }), req.body);
  const lessons = await Lesson.find({ levelSlug: d.levelSlug }, { id: 1, number: 1 }).lean();
  if (new Set(d.ids).size !== lessons.length || lessons.some((l) => !d.ids.includes(l.id))) throw new ApiError(422, 'invalid', 'The list must contain every lesson in the level once.');
  const numbers = lessons.map((l) => l.number).sort((a, b) => a - b);
  // Each lesson unlocks after the one before it, so the chain is rebuilt to match.
  await Lesson.bulkWrite(d.ids.map((id, i) => ({ updateOne: { filter: { id }, update: { $set: { number: numbers[i]!, prerequisites: i ? [d.ids[i - 1]!] : [], editedInCms: true }, $inc: { revision: 1 } } } })));
  await audit(req, 'lesson.reordered', d.levelSlug);
  res.json({ ok: true });
});
admin.get('/quizzes', allow('content:read'), async (_req, res) => {
  const [quizzes, lessons] = await Promise.all([Quiz.find({}, { _id: 0, id: 1, lessonId: 1, title: 1, passMark: 1, questions: 1, editedInCms: 1 }).sort({ id: 1 }).lean(), Lesson.find({}, { id: 1, number: 1, title: 1, levelSlug: 1 }).lean()]);
  const l = new Map(lessons.map((x) => [x.id, x]));
  res.json({ items: quizzes.map(({ questions, ...q }) => ({ ...q, questionCount: questions.length, lessonTitle: l.get(q.lessonId)?.title ?? '', number: l.get(q.lessonId)?.number ?? 0, levelSlug: l.get(q.lessonId)?.levelSlug ?? '' })) });
});
admin.get('/quizzes/:id', allow('content:read'), async (req, res) => { const q = await Quiz.findOne({ id: key(req) }, { _id: 0, __v: 0 }).lean(); if (!q) throw notFound('That quiz'); res.json({ quiz: q }); });
admin.put('/quizzes/:id', allow('content:write'), async (req, res) => {
  const q = await Quiz.findOne({ id: key(req) }).lean();
  if (!q) throw notFound('That quiz');
  const d = parse(z.object({ title: z.string().trim().min(1).max(400), passMark: z.number().int().min(0).max(100), questions: z.array(z.record(z.string(), z.unknown())).max(15) }), req.body);
  const lesson = await Lesson.findOne({ id: q.lessonId }).lean();
  const issues = lesson ? publishIssues(strip(lesson as never), { id: q.id, lessonId: q.lessonId, ...d }) : [];
  if (lesson?.status === 'published' && issues.length) throw new ApiError(422, 'invalid', `This quiz is live, so it must stay valid. ${issues.slice(0, 5).join('. ')}`);
  await Quiz.updateOne({ id: q.id }, { ...d, editedInCms: true } as never);
  await audit(req, 'quiz.updated', q.id);
  res.json({ ok: true, issues });
});

admin.get('/media', allow('content:read'), async (_req, res) => { res.json({ items: (await Media.find({}).sort({ createdAt: -1 }).limit(200).lean()).map((m) => ({ ...m, url: `/api/v1/${m.key}` })) }); });
admin.post('/media', allow('media:write'), upload.single('file'), async (req, res) => {
  const kind = req.file && sniff(req.file.buffer);
  if (!req.file || !kind || kind.type === 'application/pdf') throw new ApiError(415, 'bad_type', 'Upload a PNG, JPEG, WebP, MP3 or MP4 file.');
  const alt = parse(z.object({ alt: z.string().trim().min(3, 'Describe the picture for children who cannot see it').max(300) }), req.body).alt;
  const k = `media/${code(16).toLowerCase()}.${kind.ext}`;
  await putFile(k, req.file.buffer, kind.type);
  const m = await Media.create({ key: k, name: req.file.originalname.replace(/[^\w. -]/g, '').slice(0, 100), alt, contentType: kind.type, size: req.file.size, uploadedBy: req.auth!.user._id });
  await audit(req, 'media.uploaded', k);
  res.status(201).json({ media: { ...m.toObject(), url: `/api/v1/${k}` } });
});

// ---------------------------------------------------------------- commerce
const productFields = z.object({ name: z.string().trim().min(2).max(80), description: z.string().trim().max(400), priceKobo: kobo, learnerCount: z.number().int().min(1).max(2000), features: z.array(z.string().trim().min(1).max(160)).max(12), highlight: z.boolean(), active: z.boolean(), quoteOnly: z.boolean(), sort: z.number().int().min(0).max(100) });
admin.get('/products', allow('products:write'), async (_req, res) => { res.json({ items: await Product.find({}, { __v: 0 }).sort({ sort: 1 }).lean() }); });
admin.post('/products', allow('products:write'), async (req, res) => {
  const d = parse(productFields.extend({ slug: z.string().regex(/^[a-z0-9-]{2,60}$/, 'Use lowercase letters, numbers and hyphens'), kind: z.enum(['individual', 'family', 'school']) }), req.body);
  const p = await Product.create({ ...d, editedInAdmin: true });
  await audit(req, 'product.created', p.slug, { priceKobo: p.priceKobo });
  res.status(201).json({ product: p });
});
admin.patch('/products/:id', allow('products:write'), async (req, res) => {
  const d = parse(productFields.partial(), req.body);
  const before = await Product.findOneAndUpdate({ slug: key(req) }, { ...d, editedInAdmin: true });
  if (!before) throw notFound('That product');
  await audit(req, 'product.updated', before.slug, { ...(d.priceKobo !== undefined ? { from: before.priceKobo, to: d.priceKobo } : {}) });
  res.json({ ok: true });
});
const couponFields = z.object({ type: z.enum(['percent', 'fixed']), value: z.number().int().min(1).max(1_000_000_000), maxUses: z.number().int().min(1).max(1_000_000).nullable(), expiresAt: z.coerce.date().nullable(), active: z.boolean(), productSlugs: z.array(z.string().max(60)).max(20) });
const percentOk = (c: { type?: string | undefined; value?: number | undefined }) => c.type !== 'percent' || c.value === undefined || c.value <= 100;
admin.get('/coupons', allow('coupons:write'), async (_req, res) => { res.json({ items: await Coupon.find({}, { __v: 0 }).sort({ createdAt: -1 }).lean() }); });
admin.post('/coupons', allow('coupons:write'), async (req, res) => {
  const d = parse(couponFields.extend({ code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{3,40}$/, 'Use letters, numbers and hyphens') }).refine(percentOk, { path: ['value'], message: 'A percentage cannot be more than 100' }), req.body);
  const c = await Coupon.create(d);
  await audit(req, 'coupon.created', c.code, { type: c.type, value: c.value });
  res.status(201).json({ coupon: c });
});
admin.patch('/coupons/:id', allow('coupons:write'), async (req, res) => {
  const d = parse(couponFields.pick({ maxUses: true, expiresAt: true, active: true, productSlugs: true }).partial(), req.body);
  const c = await Coupon.findOneAndUpdate({ code: key(req) }, d);
  if (!c) throw notFound('That coupon');
  await audit(req, 'coupon.updated', c.code);
  res.json({ ok: true });
});
admin.get('/payments', allow('payments:read'), async (req, res) => {
  const q = pageQuery(req.query);
  const { status } = parse(z.object({ status: z.enum(['pending', 'paid', 'failed', 'review', 'refunding', 'refunded']).optional() }), req.query);
  const parents = q.like ? await User.find({ email: q.like }).limit(50).distinct('_id') : [];
  const f = { ...(status ? { status } : {}), ...(q.like ? { $or: [{ reference: q.like }, { parentId: { $in: parents } }] } : {}) };
  const [items, total] = await Promise.all([Payment.find(f, { checkoutUrl: 0, __v: 0 }).sort({ createdAt: -1 }).skip(q.skip).limit(q.limit).lean(), Payment.countDocuments(f)]);
  const users = new Map((await User.find({ _id: { $in: items.map((i) => i.parentId) } }, { email: 1, name: 1 }).lean()).map((u) => [String(u._id), u]));
  res.json({ items: items.map((i) => ({ ...i, parent: users.get(String(i.parentId)) ?? null })), total, page: q.page, limit: q.limit });
});
const findPayment = async (req: Request) => { const p = await Payment.findOne({ reference: key(req) }); if (!p) throw notFound('That payment'); return p; };
admin.get('/payments/:id', allow('payments:read'), async (req, res) => { const p = await findPayment(req); res.json({ payment: p, refund: await Refund.findOne({ paymentId: p._id }).lean(), entitlement: await Entitlement.findOne({ paymentId: p._id }).lean(), webhooks: await WebhookEvent.find({ reference: p.reference }).lean(), parent: await User.findById(p.parentId, { email: 1, name: 1 }).lean() }); });
admin.post('/payments/:id/recheck', allow('payments:read'), async (req, res) => { const p = await findPayment(req); const r = await settle(p.reference); await audit(req, 'payment.rechecked', p.reference, { status: r.status }); res.json({ status: r.status }); });
admin.post('/payments/:id/refund', allow('payments:refund'), async (req, res) => {
  const d = parse(z.object({ reason: z.string().trim().min(5, 'Give a reason').max(400), confirmReference: z.string() }), req.body);
  const p = await findPayment(req);
  if (d.confirmReference !== p.reference) throw new ApiError(422, 'invalid', 'Please check the highlighted fields.', { confirmReference: 'Type the payment reference exactly' });
  const refund = await startRefund(p, req.auth!.user, d.reason);
  await audit(req, 'payment.refunded', p.reference, { amountKobo: p.amountKobo, reason: d.reason });
  res.json({ refund });
});
admin.post('/payments-reconcile', allow('payments:refund'), async (req, res) => { const r = await reconcile(); await audit(req, 'payments.reconciled', '', r); res.json(r); });

// ---------------------------------------------------------------- ebooks and certificates
admin.get('/ebooks', allow('ebooks:write'), async (_req, res) => {
  const delivery = await EmailMessage.aggregate<{ _id: string; n: number }>([{ $match: { template: 'ebooks' } }, { $group: { _id: '$status', n: { $sum: 1 } } }]);
  res.json({ items: await Ebook.find({}, { __v: 0 }).sort({ sort: 1 }).lean(), delivery: Object.fromEntries(delivery.map((d) => [d._id, d.n])) });
});
admin.patch('/ebooks/:id', allow('ebooks:write'), async (req, res) => {
  const d = parse(z.object({ title: z.string().trim().min(2).max(120), subtitle: z.string().trim().max(200), description: z.string().trim().max(1000), active: z.boolean() }).partial(), req.body);
  if (!(await Ebook.findOneAndUpdate({ slug: key(req) }, { ...d, editedInCms: true }))) throw notFound('That ebook');
  await audit(req, 'ebook.updated', key(req));
  res.json({ ok: true });
});
admin.get('/ebooks/:id/file', allow('ebooks:write'), async (req, res) => {
  const b = await Ebook.findOne({ slug: key(req) }), file = b && (await getFile(b.fileKey));
  if (!b || !file) throw notFound('That ebook');
  res.set({ 'content-type': 'application/pdf', 'content-disposition': `attachment; filename="${b.slug}.pdf"`, 'cache-control': 'private, no-store' }).send(file);
});
admin.post('/ebooks/:id/file', allow('ebooks:write'), upload.single('file'), async (req, res) => {
  const b = await Ebook.findOne({ slug: key(req) });
  if (!b) throw notFound('That ebook');
  if (!req.file || sniff(req.file.buffer)?.type !== 'application/pdf') throw new ApiError(415, 'bad_type', 'Upload a PDF file.');
  const fileKey = `ebooks/${b.slug}-v${b.version + 1}-${code(6).toLowerCase()}.pdf`;
  await putFile(fileKey, req.file.buffer, 'application/pdf');
  b.set({ fileKey, version: b.version + 1, editedInCms: true });
  await b.save();
  await audit(req, 'ebook.replaced', b.slug, { version: b.version });
  res.json({ ebook: b });
});
admin.get('/certificates', allow('certificates:read'), async (req, res) => {
  const q = pageQuery(req.query);
  const f = q.like ? { $or: [{ code: q.like }, { displayName: q.like }] } : {};
  const [items, total] = await Promise.all([Certificate.find(f, { __v: 0 }).sort({ issuedAt: -1 }).skip(q.skip).limit(q.limit).lean(), Certificate.countDocuments(f)]);
  res.json({ items, total, page: q.page, limit: q.limit });
});
admin.post('/certificates/:id/revoke', allow('certificates:revoke'), async (req, res) => {
  const { reason } = parse(z.object({ reason: z.string().trim().min(5, 'Give a reason').max(300) }), req.body);
  if (!(await Certificate.findOneAndUpdate({ code: key(req), revokedAt: null }, { revokedAt: new Date(), revokedReason: reason }))) throw notFound('An active certificate with that number');
  await audit(req, 'certificate.revoked', key(req), { reason });
  res.json({ ok: true });
});

// ---------------------------------------------------------------- support and data requests
admin.get('/support', allow('support:read'), async (req, res) => {
  const q = pageQuery(req.query);
  const { status } = parse(z.object({ status: z.enum(['open', 'in-progress', 'closed']).optional() }), req.query);
  const f = { ...(status ? { status } : {}), ...(q.like ? { $or: [{ reference: q.like }, { email: q.like }, { name: q.like }] } : {}) };
  const [items, total, requests] = await Promise.all([Ticket.find(f, { __v: 0 }).sort({ createdAt: -1 }).skip(q.skip).limit(q.limit).lean(), Ticket.countDocuments(f), DataRequest.find({ status: 'open' }).sort({ dueAt: 1 }).lean()]);
  res.json({ items, total, page: q.page, limit: q.limit, dataRequests: requests });
});
admin.patch('/support/:id', allow('support:write'), async (req, res) => {
  const d = parse(z.object({ status: z.enum(['open', 'in-progress', 'closed']).optional(), note: z.string().trim().min(1).max(2000).optional() }), req.body);
  const t = await Ticket.findOneAndUpdate({ reference: key(req) }, { ...(d.status ? { status: d.status } : {}), ...(d.note ? { $push: { notes: { by: req.auth!.user.name, text: d.note, at: new Date() } } } : {}) }, { returnDocument: 'after' });
  if (!t) throw notFound('That request');
  await audit(req, 'support.updated', t.reference, { status: d.status });
  res.json({ ticket: t });
});
admin.post('/data-requests/:id/complete', allow('parents:write'), async (req, res) => {
  const r = await DataRequest.findOne({ _id: objectId(req.params.id), type: 'deletion', status: 'open' });
  if (!r) throw notFound('That request');
  const { confirmReference } = parse(z.object({ confirmReference: z.string() }), req.body);
  if (confirmReference !== r.reference) throw new ApiError(422, 'invalid', 'Please check the highlighted fields.', { confirmReference: 'Type the reference exactly' });
  await deleteParentAccount(r.parentId);
  r.set({ status: 'completed', completedAt: new Date(), completedBy: req.auth!.user._id });
  await r.save();
  await audit(req, 'account.deleted', String(r.parentId), { request: r.reference });
  res.json({ ok: true });
});

// ---------------------------------------------------------------- settings, staff, audit, reports
const settingSchemas = { dailyDiscoveries: z.array(z.string().trim().min(5).max(300)).max(60), announcement: z.string().trim().max(300) } as const;
admin.get('/settings', allow('settings:write'), async (_req, res) => { const s = await Setting.find({}).lean(); res.json({ settings: Object.fromEntries(s.map((x) => [x.key, x.value])), consentVersion: CONSENT_VERSION }); });
admin.put('/settings/:id', allow('settings:write'), async (req, res) => {
  const k = key(req) as keyof typeof settingSchemas;
  if (!Object.hasOwn(settingSchemas, k)) throw notFound('That setting');
  const value = parse(settingSchemas[k], (req.body as { value?: unknown }).value);
  await Setting.updateOne({ key: k }, { value }, { upsert: true });
  await audit(req, 'setting.updated', k);
  res.json({ ok: true });
});
admin.get('/staff', allow('staff:write'), async (_req, res) => { res.json({ items: await User.find({ role: { $in: STAFF_ROLES } }, { name: 1, email: 1, role: 1, status: 1, lastLoginAt: 1 }).sort({ createdAt: 1 }).lean() }); });
admin.post('/staff', allow('staff:write'), async (req, res) => {
  const d = parse(z.object({ name: z.string().trim().min(2).max(80), email: emailSchema, role: z.enum(STAFF_ROLES) }), req.body);
  if (await User.exists({ email: d.email })) throw new ApiError(409, 'conflict', 'That email address already has an account.');
  const u = await User.create({ ...d, passwordHash: await hashPassword(newToken()) });
  const token = newToken();
  await Token.create({ tokenHash: hash(token), userId: u._id, purpose: 'reset-password', expiresAt: new Date(Date.now() + 48 * 3_600_000) });
  await sendEmail(u.email, 'resetPassword', { name: u.name, token }, { userId: u._id });
  await audit(req, 'staff.created', String(u._id), { role: d.role });
  res.status(201).json({ ok: true });
});
admin.patch('/staff/:id', allow('staff:write'), async (req, res) => {
  const d = parse(z.object({ role: z.enum(STAFF_ROLES).optional(), status: z.enum(['active', 'suspended']).optional() }), req.body);
  const _id = objectId(req.params.id);
  if (_id.equals(req.auth!.user._id)) throw new ApiError(409, 'self', 'You cannot change your own role or status.');
  const u = await User.findOneAndUpdate({ _id, role: { $in: STAFF_ROLES } }, d);
  if (!u) throw notFound('That staff member');
  await Session.deleteMany({ userId: u._id });
  await audit(req, 'staff.updated', String(u._id), d);
  res.json({ ok: true });
});
admin.get('/audit-logs', allow('audit:read'), async (req, res) => {
  const q = pageQuery(req.query);
  const f = q.like ? { $or: [{ action: q.like }, { target: q.like }] } : {};
  const [items, total] = await Promise.all([AuditLog.find(f, { ipHash: 0, __v: 0 }).sort({ createdAt: -1 }).skip(q.skip).limit(q.limit).lean(), AuditLog.countDocuments(f)]);
  const users = new Map((await User.find({ _id: { $in: items.map((i) => i.actorId).filter(Boolean) } }, { name: 1 }).lean()).map((u) => [String(u._id), u.name]));
  res.json({ items: items.map((i) => ({ ...i, actorName: users.get(String(i.actorId)) ?? 'System' })), total, page: q.page, limit: q.limit });
});

/** Cells starting with a formula character are prefixed, so spreadsheets do not run them. */
const cell = (v: unknown) => { const s = v == null ? '' : String(v); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
admin.get('/reports/:id', allow('reports:export'), async (req, res) => {
  let rows: unknown[][];
  if (key(req) === 'payments') {
    const list = await Payment.find({}).sort({ createdAt: -1 }).limit(20_000).lean();
    rows = [['Reference', 'Date', 'Package', 'Amount (NGN)', 'Discount (NGN)', 'Status', 'Provider', 'Coupon'], ...list.map((p) => [p.reference, formatDate(p.createdAt), p.product?.name, p.amountKobo / 100, p.discountKobo / 100, p.status, p.provider, p.couponCode])];
  } else if (key(req) === 'learning') {
    const a = await analytics(30);
    rows = [['Level', 'Learners', 'Lessons started', 'Lessons completed'], ...a.levels.map((l) => [l.title, l.learners, l.started, l.completed])];
  } else throw notFound('That report');
  await audit(req, 'report.exported', key(req));
  res.set({ 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="${key(req)}.csv"` }).send('\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n'));
});
