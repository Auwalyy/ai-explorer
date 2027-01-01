import { Router, type Request } from 'express';
import { z } from 'zod';
import { consentSchema, createChildSchema, updateChildSchema } from '@aen/shared';
import { code, explorerName, hash, hashPassword, verifyPassword } from '../lib/crypto';
import { sendEmail } from '../lib/email';
import { ApiError, audit, limit, notFound, objectId, parse } from '../lib/http';
import { requireParent, requireVerified, startSession } from '../lib/session';
import { getFile } from '../lib/storage';
import { Certificate, Child, Consent, DataRequest, Ebook, EmailMessage, Entitlement, Payment, Project, QuizAttempt, Refund, Setting, User, type ChildDoc } from '../models';
import { exportParentData, purgeChild } from '../services/accounts';
import { childView, learnerSummary } from '../services/learning';
import { assignSeats, endLearnerSessions, seats } from '../services/purchases';

export const parent = Router();
parent.use(requireParent);
const DAY = 86_400_000;
const pid = (req: Request) => req.auth!.user._id;

/** Every child lookup goes through here, so one family can never reach another's. */
async function ownChild(req: Request): Promise<ChildDoc> {
  const c = await Child.findOne({ _id: objectId(req.params.id, 'That child'), parentId: pid(req) });
  if (!c) throw notFound('That child');
  return c;
}
async function confirmPassword(req: Request, password: string, field: string) {
  if (!(await verifyPassword(req.auth!.user.passwordHash, password))) throw new ApiError(422, 'invalid', 'Please check the highlighted fields.', { [field]: 'That password is not correct' });
}
async function recordConsent(req: Request, child: ChildDoc, c: z.output<typeof consentSchema>) {
  const paid = await Payment.exists({ parentId: pid(req), status: 'paid', amountKobo: { $gt: 0 } });
  await Consent.create({ parentId: pid(req), childId: child._id, version: c.version, scopes: c.scopes, signedName: c.signedName, relationship: c.relationship, method: [...(req.auth!.user.emailVerifiedAt ? ['verified-email'] : []), 'password', ...(paid ? ['payment'] : [])].join('+'), ipHash: hash(req.ip ?? ''), grantedAt: new Date() });
  await audit(req, 'consent.granted', String(child._id), { version: c.version });
}

parent.get('/overview', async (req, res) => {
  const children = await Child.find({ parentId: pid(req) }).sort({ createdAt: 1 });
  const s = await seats(pid(req));
  res.json({ announcement: ((await Setting.findOne({ key: 'announcement' }).lean())?.value as string | undefined) || null,
    seats: { total: s.total, taken: s.taken, free: s.free, profileLimit: s.profileLimit },
    children: await Promise.all(children.map(async (c) => { const m = await learnerSummary(c); return { ...m.child, hasCourse: m.hasCourse, overall: m.overall, levels: m.levels.map((l) => ({ slug: l.slug, title: l.title, number: l.number, colour: l.colour, completed: l.completed, total: l.total })), next: m.continueLesson ?? m.recommended, recent: m.lessons.filter((l) => l.completedAt).sort((a, b) => +b.completedAt! - +a.completedAt!).slice(0, 3) }; })),
  });
});
parent.get('/children', async (req, res) => {
  const [children, s] = await Promise.all([Child.find({ parentId: pid(req) }).sort({ createdAt: 1 }), seats(pid(req))]);
  res.json({ children: children.map(childView), seats: { total: s.total, taken: s.taken, free: s.free, profileLimit: s.profileLimit } });
});
parent.post('/children', requireVerified, limit('child-create', 20, 3600), async (req, res) => {
  const d = parse(createChildSchema, req.body);
  await confirmPassword(req, d.consent.password, 'consent.password');
  const s = await seats(pid(req));
  if ((await Child.countDocuments({ parentId: pid(req) })) >= s.profileLimit) throw new ApiError(409, 'no_places', s.total ? 'Every learner place in your package is in use.' : 'The free preview includes one profile. Choose a package to add more.');
  const pinHash = await hashPassword(d.pin);
  let child: ChildDoc | undefined;
  for (let i = 0; !child; i++) try {
    child = await Child.create({ parentId: pid(req), displayName: d.displayName, ageBand: d.ageBand, avatar: d.avatar, levelSlug: d.levelSlug, preferences: d.preferences, username: explorerName(), pinHash, entitlementId: s.open?._id ?? null });
  } catch (e) { if ((e as { code?: number }).code !== 11000 || i > 5) throw e; }
  // No record of permission means no profile.
  try { await recordConsent(req, child, d.consent); } catch (e) { await Child.deleteOne({ _id: child._id }); throw e; }
  // Two requests at once could both pass the limit check; the newer one gives way.
  const keep = await Child.find({ parentId: pid(req) }).sort({ _id: 1 }).limit(s.profileLimit).select('_id').lean();
  if (!keep.some((k) => child._id.equals(k._id))) { await purgeChild(child._id); throw new ApiError(409, 'no_places', 'Every learner place is in use.'); }
  await sendEmail(req.auth!.user.email, 'childActivated', { name: req.auth!.user.name, child: child.displayName, username: child.username, full: !!child.entitlementId }, { userId: pid(req) });
  res.status(201).json({ child: childView(child) });
});
parent.get('/children/:id', async (req, res) => {
  const c = await ownChild(req);
  const [summary, consents, attempts] = await Promise.all([learnerSummary(c), Consent.find({ childId: c._id, parentId: pid(req) }, { ipHash: 0, __v: 0 }).sort({ grantedAt: -1 }).lean(), QuizAttempt.find({ childId: c._id }, { _id: 0, lessonId: 1, score: 1, passed: 1, createdAt: 1 }).sort({ createdAt: -1 }).limit(50).lean()]);
  res.json({ ...summary, consents, attempts });
});
parent.patch('/children/:id', async (req, res) => {
  const c = await ownChild(req);
  const { pin, ...d } = parse(updateChildSchema, req.body);
  c.set(d);
  if (pin) { c.set({ pinHash: await hashPassword(pin), failedPins: 0, lockedUntil: undefined }); await endLearnerSessions(c._id); }
  await c.save();
  await audit(req, 'child.updated', String(c._id), { fields: Object.keys(d), pinChanged: !!pin });
  res.json({ child: childView(c) });
});
parent.post('/children/:id/status', async (req, res) => {
  const c = await ownChild(req);
  const { status } = parse(z.object({ status: z.enum(['active', 'paused']) }), req.body);
  if (c.status === 'consent-withdrawn') throw new ApiError(409, 'consent_needed', 'Give permission again to reopen this profile.');
  c.status = status; await c.save();
  if (status === 'paused') await endLearnerSessions(c._id);
  res.json({ child: childView(c) });
});
parent.post('/children/:id/activate', async (req, res) => {
  const c = await ownChild(req);
  const s = await seats(pid(req));
  if (!c.entitlementId) { if (!s.open) throw new ApiError(409, 'no_places', 'There is no free learner place. Choose a package to add one.'); c.entitlementId = s.open._id; await c.save(); }
  res.json({ child: childView(c) });
});
/** Hands this browser to the child: the parent session ends, so parent pages need the password again. */
parent.post('/children/:id/launch', requireVerified, async (req, res) => {
  const c = await ownChild(req);
  if (c.status !== 'active') throw new ApiError(409, 'not_active', 'This profile is paused or needs permission.');
  await startSession(req, res, req.auth!.user, c._id);
  res.json({ ok: true });
});
parent.post('/children/:id/consent/withdraw', async (req, res) => {
  const c = await ownChild(req);
  const { password } = parse(z.object({ password: z.string().min(1, 'Enter your password').max(128) }), req.body);
  await confirmPassword(req, password, 'password');
  const now = new Date();
  await Consent.updateMany({ childId: c._id, withdrawnAt: null }, { withdrawnAt: now });
  c.set({ status: 'consent-withdrawn', purgeAfter: new Date(now.getTime() + 30 * DAY) });
  await c.save();
  await endLearnerSessions(c._id);
  await audit(req, 'consent.withdrawn', String(c._id));
  await sendEmail(req.auth!.user.email, 'consentWithdrawn', { name: req.auth!.user.name, child: c.displayName, purgeAfter: c.purgeAfter! }, { userId: pid(req) });
  res.json({ child: childView(c) });
});
parent.post('/children/:id/consent', requireVerified, async (req, res) => {
  const c = await ownChild(req);
  const d = parse(consentSchema, req.body);
  await confirmPassword(req, d.password, 'password');
  if (c.status !== 'consent-withdrawn') throw new ApiError(409, 'already_given', 'Permission is already in place.');
  await recordConsent(req, c, d);
  c.set({ status: 'active', purgeAfter: undefined });
  await c.save();
  res.json({ child: childView(c) });
});
parent.delete('/children/:id', async (req, res) => {
  const c = await ownChild(req);
  const { password } = parse(z.object({ password: z.string().min(1, 'Enter your password').max(128) }), req.body);
  await confirmPassword(req, password, 'password');
  await purgeChild(c._id);
  await assignSeats(pid(req));
  await audit(req, 'child.deleted', String(c._id));
  res.json({ ok: true });
});

parent.get('/projects', async (req, res) => {
  const [list, kids] = await Promise.all([Project.find({ parentId: pid(req) }, { data: 0, __v: 0 }).sort({ updatedAt: -1 }).limit(200).lean(), Child.find({ parentId: pid(req) }, { displayName: 1 }).lean()]);
  const name = new Map(kids.map((k) => [String(k._id), k.displayName]));
  res.json({ projects: list.map((p) => ({ ...p, childName: name.get(String(p.childId)) ?? '' })) });
});
parent.get('/projects/:projectId', async (req, res) => {
  const p = await Project.findOne({ _id: objectId(req.params.projectId, 'That project'), parentId: pid(req) }, { __v: 0 }).lean();
  if (!p) throw notFound('That project');
  res.json({ project: p });
});
parent.get('/certificates', async (req, res) => { res.json({ certificates: await Certificate.find({ parentId: pid(req), revokedAt: null }, { _id: 0, code: 1, title: 1, displayName: 1, issuedAt: 1 }).sort({ issuedAt: -1 }).lean() }); });

const ownsEbooks = (req: Request) => Entitlement.exists({ parentId: pid(req), status: 'active' });
parent.get('/purchases', async (req, res) => {
  const [payments, entitlements, books, owns] = await Promise.all([
    Payment.find({ parentId: pid(req) }, { __v: 0, checkoutUrl: 0, providerTransactionId: 0 }).sort({ createdAt: -1 }).limit(100).lean(), Entitlement.find({ parentId: pid(req) }, { __v: 0, note: 0 }).sort({ createdAt: -1 }).lean(),
    Ebook.find({ active: true }, { _id: 0, slug: 1, title: 1, subtitle: 1, description: 1 }).sort({ sort: 1 }).lean(), ownsEbooks(req),
  ]);
  const refunds = await Refund.find({ paymentId: { $in: payments.map((p) => p._id) } }, { paymentId: 1, status: 1, amountKobo: 1, createdAt: 1 }).lean();
  const delivery = await EmailMessage.findOne({ userId: pid(req), template: 'ebooks' }, { status: 1, sentAt: 1 }).sort({ createdAt: -1 }).lean();
  res.json({ payments, entitlements, refunds, ebooks: { available: !!owns, items: books, emailStatus: delivery?.status ?? null } });
});
parent.get('/ebooks/:slug/download', async (req, res) => {
  if (!(await ownsEbooks(req))) throw new ApiError(403, 'forbidden', 'Ebooks come with a course purchase.');
  const book = await Ebook.findOne({ slug: String(req.params.slug), active: true });
  const file = book && (await getFile(book.fileKey));
  if (!book || !file) throw notFound('That ebook');
  res.set({ 'content-type': 'application/pdf', 'content-disposition': `attachment; filename="${book.slug}.pdf"`, 'cache-control': 'private, no-store' }).send(file);
});

parent.get('/data-requests', async (req, res) => { res.json({ requests: await DataRequest.find({ parentId: pid(req) }, { __v: 0 }).sort({ createdAt: -1 }).lean() }); });
parent.post('/data-requests', limit('data-request', 10, 3600), async (req, res) => {
  const d = parse(z.object({ type: z.enum(['export', 'deletion']), password: z.string().min(1, 'Enter your password').max(128) }), req.body);
  await confirmPassword(req, d.password, 'password');
  const open = d.type === 'deletion' && (await DataRequest.findOne({ parentId: pid(req), type: 'deletion', status: 'open' }));
  if (open) throw new ApiError(409, 'already_requested', 'Deletion is already scheduled. You can cancel it below.');
  const now = new Date();
  const r = await DataRequest.create({ reference: `DR-${code(8)}`, parentId: pid(req), type: d.type, ...(d.type === 'export' ? { status: 'completed', completedAt: now } : { dueAt: new Date(now.getTime() + 14 * DAY) }) });
  await audit(req, `data.${d.type}_requested`, r.reference);
  if (d.type === 'deletion') await sendEmail(req.auth!.user.email, 'securityNotice', { name: req.auth!.user.name, event: 'You asked us to delete your account. It will be deleted in 14 days, with every child profile and project. You can cancel in Settings before then.' }, { userId: pid(req) });
  res.status(201).json({ request: r, ...(d.type === 'export' ? { data: await exportParentData(pid(req)) } : {}) });
});
parent.post('/data-requests/:id/cancel', async (req, res) => {
  const r = await DataRequest.findOneAndUpdate({ _id: objectId(req.params.id), parentId: pid(req), type: 'deletion', status: 'open' }, { status: 'cancelled' }, { returnDocument: 'after' });
  if (!r) throw notFound('That request');
  res.json({ request: r });
});
parent.get('/account', async (req, res) => { const u = await User.findById(pid(req)); res.json({ createdAt: u!.createdAt }); });
