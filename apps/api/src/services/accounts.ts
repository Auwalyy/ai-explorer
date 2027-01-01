import type { Types } from 'mongoose';
import { newToken } from '../lib/crypto';
import { Award, Certificate, Child, Consent, DataRequest, EmailMessage, Entitlement, Payment, Progress, Project, QuizAttempt, Session, Ticket, Token, User } from '../models';

/** Removes learning data. Consent records stay as proof of what was permitted, and when it ended. */
export async function purgeChild(childId: Types.ObjectId) {
  await Promise.all([Session.deleteMany({ childId }), Progress.deleteMany({ childId }), QuizAttempt.deleteMany({ childId }), Project.deleteMany({ childId }), Award.deleteMany({ childId }), Certificate.deleteMany({ childId }), Consent.updateMany({ childId, withdrawnAt: null }, { withdrawnAt: new Date() })]);
  await Child.deleteOne({ _id: childId });
}
/** Payments are kept for accounting; the person's identity is removed from the account. */
export async function deleteParentAccount(parentId: Types.ObjectId) {
  for (const c of await Child.find({ parentId }).distinct('_id')) await purgeChild(c as Types.ObjectId);
  await Promise.all([Session.deleteMany({ userId: parentId }), Token.deleteMany({ userId: parentId }), EmailMessage.deleteMany({ userId: parentId }), Ticket.deleteMany({ parentId }), Entitlement.updateMany({ parentId }, { status: 'revoked' }), Consent.updateMany({ parentId }, { signedName: 'removed', $unset: { ipHash: 1 } })]);
  await User.updateOne({ _id: parentId }, { $set: { email: `deleted-${newToken()}@invalid`, name: 'Deleted account', phone: '', passwordHash: 'deleted', status: 'deleted' }, $unset: { marketingOptInAt: 1, emailVerifiedAt: 1 } });
}
export async function exportParentData(parentId: Types.ObjectId) {
  const clean = { __v: 0, passwordHash: 0, pinHash: 0, ipHash: 0 };
  const children = await Child.find({ parentId }, clean).lean();
  const ids = children.map((c) => c._id);
  const [account, consents, payments, entitlements, progress, attempts, projects, achievements, certificates, messages, requests] = await Promise.all([
    User.findById(parentId, { ...clean, failedLogins: 0, lockedUntil: 0 }).lean(), Consent.find({ parentId }, clean).lean(), Payment.find({ parentId }, { __v: 0, checkoutUrl: 0 }).lean(), Entitlement.find({ parentId }, clean).lean(),
    Progress.find({ childId: { $in: ids } }, clean).lean(), QuizAttempt.find({ childId: { $in: ids } }, clean).lean(), Project.find({ parentId }, clean).lean(), Award.find({ childId: { $in: ids } }, clean).lean(), Certificate.find({ parentId }, clean).lean(), Ticket.find({ parentId }, { __v: 0, notes: 0 }).lean(), DataRequest.find({ parentId }, clean).lean(),
  ]);
  return { exportedAt: new Date(), account, children, consents, payments, entitlements, progress, quizAttempts: attempts, projects, achievements, certificates, messages, dataRequests: requests };
}
/** Daily housekeeping: applies retention periods. */
export async function applyRetention() {
  const now = new Date();
  const due = await Child.find({ status: 'consent-withdrawn', purgeAfter: { $lte: now } }).distinct('_id');
  for (const id of due) await purgeChild(id as Types.ObjectId);
  const accounts = await DataRequest.find({ type: 'deletion', status: 'open', dueAt: { $lte: now } });
  for (const r of accounts) { await deleteParentAccount(r.parentId); r.set({ status: 'completed', completedAt: now }); await r.save(); }
  await EmailMessage.deleteMany({ createdAt: { $lt: new Date(now.getTime() - 180 * 86_400_000) } });
  return { children: due.length, accounts: accounts.length };
}
