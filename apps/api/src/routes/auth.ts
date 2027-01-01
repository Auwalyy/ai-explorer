import { Router } from 'express';
import { z } from 'zod';
import { brand, changePasswordSchema, forgotSchema, learnerLoginSchema, loginSchema, profileSchema, registerSchema, resetSchema, can, PERMISSIONS } from '@aen/shared';
import { burnPasswordCheck, hash, hashPassword, newToken, verifyPassword } from '../lib/crypto';
import { emailOff } from '../env';
import { sendEmail } from '../lib/email';
import { ApiError, audit, hit, limit, parse } from '../lib/http';
import { endSession, startSession } from '../lib/session';
import { Child, Session, Token, User, type UserDoc } from '../models';
import { childView } from '../services/learning';

export const auth = Router();
const MIN = 60_000;

async function issueToken(user: UserDoc, purpose: 'verify-email' | 'reset-password', ms: number) {
  await Token.deleteMany({ userId: user._id, purpose });
  const token = newToken();
  await Token.create({ tokenHash: hash(token), userId: user._id, purpose, expiresAt: new Date(Date.now() + ms) });
  return token;
}
const sendVerification = async (u: UserDoc) => (emailOff() ? undefined : sendEmail(u.email, 'verifyEmail', { name: u.name, token: await issueToken(u, 'verify-email', 24 * 60 * MIN) }, { userId: u._id }));
const consume = (raw: string, purpose: string) => Token.findOneAndDelete({ tokenHash: hash(raw), purpose: purpose as 'verify-email', expiresAt: { $gt: new Date() } });

export const me = (u: UserDoc) => ({ id: String(u._id), name: u.name, email: u.email, phone: u.phone, role: u.role, emailVerified: !!u.emailVerifiedAt || emailOff(), marketingOptIn: !!u.marketingOptInAt, permissions: PERMISSIONS.filter((p) => can(u.role, p)) });

auth.post('/register', limit('register', 10, 3600), async (req, res) => {
  const d = parse(registerSchema, req.body);
  const existing = await User.findOne({ email: d.email });
  if (existing) {
    // Same answer either way, so this form cannot be used to find out who has an account.
    await burnPasswordCheck(d.password);
    await sendEmail(existing.email, 'securityNotice', { name: existing.name, event: `Someone tried to create a new ${brand.name} account with this email address. You already have one, so you can simply sign in.` }, { userId: existing._id, dedupeKey: `reregister:${String(existing._id)}:${new Date().toISOString().slice(0, 10)}` });
  } else {
    const now = new Date();
    const user = await User.create({ email: d.email, name: d.name, phone: d.phone ?? '', passwordHash: await hashPassword(d.password), role: 'parent', termsAcceptedAt: now, ...(d.marketingOptIn ? { marketingOptInAt: now } : {}) });
    await sendVerification(user);
  }
  res.status(201).json({ ok: true, confirmByEmail: !emailOff() });
});

auth.post('/verify-email', limit('verify', 30, 900), async (req, res) => {
  const { token } = parse(z.object({ token: z.string().min(20).max(200) }), req.body);
  const t = await consume(token, 'verify-email');
  const user = t && (await User.findById(t.userId));
  if (!user) throw new ApiError(400, 'bad_token', 'This link has expired or was already used. Sign in to get a new one.');
  if (!user.emailVerifiedAt) {
    user.emailVerifiedAt = new Date();
    await user.save();
    if (user.role === 'parent') await sendEmail(user.email, 'welcome', { name: user.name }, { userId: user._id, dedupeKey: `welcome:${String(user._id)}` });
  }
  res.json({ ok: true });
});
auth.post('/resend-verification', limit('resend', 5, 900), async (req, res) => {
  if (!req.auth || req.auth.child) throw new ApiError(401, 'unauthenticated', 'Please sign in first.');
  if (!req.auth.user.emailVerifiedAt) await sendVerification(req.auth.user);
  res.json({ ok: true });
});

auth.post('/login', limit('login', 30, 900), async (req, res) => {
  const d = parse(loginSchema, req.body);
  await hit(`login-account:${hash(d.email)}`, 20, 900);
  const wrong = new ApiError(401, 'bad_credentials', 'That email and password do not match.');
  const user = await User.findOne({ email: d.email, status: { $ne: 'deleted' } });
  if (!user) { await burnPasswordCheck(d.password); throw wrong; }
  if (user.lockedUntil && user.lockedUntil > new Date()) { await burnPasswordCheck(d.password); throw new ApiError(429, 'locked', 'Too many attempts. Wait 15 minutes, or reset your password.'); }
  if (!(await verifyPassword(user.passwordHash, d.password))) {
    const u = await User.findByIdAndUpdate(user._id, { $inc: { failedLogins: 1 } }, { returnDocument: 'after' });
    if (u && u.failedLogins >= 8) {
      await User.updateOne({ _id: u._id }, { failedLogins: 0, lockedUntil: new Date(Date.now() + 15 * MIN) });
      await sendEmail(u.email, 'securityNotice', { name: u.name, event: 'Your account was locked for 15 minutes after several wrong passwords.' }, { userId: u._id });
    }
    throw wrong;
  }
  if (user.status === 'suspended') throw new ApiError(403, 'suspended', 'This account is suspended. Please contact support.');
  user.set({ failedLogins: 0, lockedUntil: undefined, lastLoginAt: new Date() });
  await user.save();
  await startSession(req, res, user);
  res.json({ user: me(user) });
});

/** Children sign in with an explorer name and PIN. No email address is ever asked for. */
auth.post('/learner-login', limit('learner-login', 40, 900), async (req, res) => {
  const d = parse(learnerLoginSchema, req.body);
  await hit(`learner-account:${hash(d.username)}`, 10, 900);
  const wrong = new ApiError(401, 'bad_credentials', 'That explorer name and PIN do not match.');
  const child = await Child.findOne({ username: d.username });
  if (!child) { await burnPasswordCheck(d.pin); throw wrong; }
  if (child.lockedUntil && child.lockedUntil > new Date()) throw new ApiError(429, 'locked', 'Too many tries. Take a 15-minute break, or ask your parent to set a new PIN.');
  if (!(await verifyPassword(child.pinHash, d.pin))) {
    const c = await Child.findByIdAndUpdate(child._id, { $inc: { failedPins: 1 } }, { returnDocument: 'after' });
    if (c && c.failedPins >= 5) await Child.updateOne({ _id: c._id }, { failedPins: 0, lockedUntil: new Date(Date.now() + 15 * MIN) });
    throw wrong;
  }
  if (child.status !== 'active') throw new ApiError(403, 'paused', 'This profile is paused. Ask your parent or guardian.');
  const parent = await User.findOne({ _id: child.parentId, status: 'active' });
  if (!parent) throw wrong;
  child.set({ failedPins: 0, lockedUntil: undefined, lastActiveAt: new Date() });
  await child.save();
  await startSession(req, res, parent, child._id);
  res.json({ child: childView(child) });
});

auth.post('/logout', async (req, res) => { await endSession(req, res); res.json({ ok: true }); });
auth.get('/me', (req, res) => {
  const a = req.auth;
  // A learner's session never reveals the parent's details.
  res.json(!a ? { kind: 'guest' } : a.child ? { kind: 'learner', child: childView(a.child) } : { kind: a.user.role === 'parent' ? 'parent' : 'staff', user: me(a.user) });
});

auth.post('/forgot-password', limit('forgot', 8, 900), async (req, res) => {
  const { email } = parse(forgotSchema, req.body);
  if (emailOff()) throw new ApiError(503, 'email_off', 'We cannot send reset links yet. Please use the contact page and we will help you.');
  await hit(`forgot-account:${hash(email)}`, 3, 900);
  const user = await User.findOne({ email, status: 'active' });
  if (user) await sendEmail(user.email, 'resetPassword', { name: user.name, token: await issueToken(user, 'reset-password', 60 * MIN) }, { userId: user._id });
  res.json({ ok: true });
});
auth.post('/reset-password', limit('reset', 20, 900), async (req, res) => {
  const d = parse(resetSchema, req.body);
  const t = await consume(d.token, 'reset-password');
  const user = t && (await User.findOne({ _id: t.userId, status: 'active' }));
  if (!user) throw new ApiError(400, 'bad_token', 'This link has expired or was already used. Please request a new one.');
  // The link proves control of the inbox, so it also confirms the address.
  user.set({ passwordHash: await hashPassword(d.password), failedLogins: 0, lockedUntil: undefined, emailVerifiedAt: user.emailVerifiedAt ?? new Date() });
  await user.save();
  await Session.deleteMany({ userId: user._id, kind: 'user' });
  await sendEmail(user.email, 'securityNotice', { name: user.name, event: 'Your password was changed and every device was signed out.' }, { userId: user._id });
  res.json({ ok: true });
});

auth.use((req, _res, next) => { if (!req.auth || req.auth.child) throw new ApiError(401, 'unauthenticated', 'Please sign in to continue.'); next(); });
auth.patch('/profile', async (req, res) => {
  const d = parse(profileSchema, req.body);
  const u = req.auth!.user;
  u.set({ name: d.name, phone: d.phone, marketingOptInAt: d.marketingOptIn ? (u.marketingOptInAt ?? new Date()) : undefined });
  await u.save();
  res.json({ user: me(u) });
});
auth.post('/change-password', limit('change-password', 10, 900), async (req, res) => {
  const d = parse(changePasswordSchema, req.body);
  const u = req.auth!.user;
  if (!(await verifyPassword(u.passwordHash, d.current))) throw new ApiError(422, 'invalid', 'Please check the highlighted fields.', { current: 'That is not your current password' });
  u.passwordHash = await hashPassword(d.password);
  await u.save();
  await Session.deleteMany({ userId: u._id, kind: 'user' });
  await startSession(req, res, u);
  await sendEmail(u.email, 'securityNotice', { name: u.name, event: 'Your password was changed and your other devices were signed out.' }, { userId: u._id });
  await audit(req, 'account.password_changed', String(u._id));
  res.json({ ok: true });
});
auth.get('/sessions', async (req, res) => {
  const list = await Session.find({ userId: req.auth!.user._id }).sort({ createdAt: -1 });
  res.json({ sessions: list.map((s) => ({ id: String(s._id), kind: s.kind, startedAt: s.createdAt, expiresAt: s.expiresAt, current: s._id.equals(req.auth!.session._id) })) });
});
auth.post('/logout-others', async (req, res) => { await Session.deleteMany({ userId: req.auth!.user._id, _id: { $ne: req.auth!.session._id } }); res.json({ ok: true }); });
