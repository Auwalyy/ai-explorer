import type { NextFunction, Request, Response } from 'express';
import type { Types } from 'mongoose';
import { can, type Permission } from '@aen/shared';
import { emailOff, isProd } from '../env';
import { Child, Session, User, type ChildDoc, type SessionDoc, type UserDoc } from '../models';
import { hash, newToken } from './crypto';
import { ApiError, forbidden } from './http';

declare module 'express-serve-static-core' {
  interface Request { auth?: { session: SessionDoc; user: UserDoc; child?: ChildDoc } }
}
const COOKIE = isProd ? '__Host-sid' : 'sid';
const HOUR = 3_600_000;
const life = (role: string, kind: string) => (kind === 'learner' ? 14 * 24 * HOUR : role === 'parent' ? 7 * 24 * HOUR : 8 * HOUR);
const setCookie = (res: Response, token: string, expires: Date) => res.cookie(COOKIE, token, { httpOnly: true, secure: isProd, sameSite: 'lax', path: '/', expires });

export async function startSession(req: Request, res: Response, user: UserDoc, childId?: Types.ObjectId) {
  await endSession(req, res); // always a fresh identifier after sign-in or a change of role
  const token = newToken();
  const kind = childId ? 'learner' : 'user';
  const expiresAt = new Date(Date.now() + life(user.role, kind));
  await Session.create({ tokenHash: hash(token), kind, userId: user._id, childId, expiresAt, rotatedAt: new Date() });
  setCookie(res, token, expiresAt);
}
export async function endSession(req: Request, res: Response) {
  const token = (req.cookies as Record<string, string> | undefined)?.[COOKIE];
  if (typeof token === 'string') { const h = hash(token); await Session.deleteOne({ $or: [{ tokenHash: h }, { prevHash: h }] }); }
  res.clearCookie(COOKIE, { httpOnly: true, secure: isProd, sameSite: 'lax', path: '/' });
}

export async function loadSession(req: Request, res: Response, next: NextFunction) {
  const token = (req.cookies as Record<string, string> | undefined)?.[COOKIE];
  if (typeof token !== 'string' || token.length > 100) return next();
  const h = hash(token);
  const now = new Date();
  const session = await Session.findOne({ $or: [{ tokenHash: h }, { prevHash: h, prevValidUntil: { $gt: now } }], expiresAt: { $gt: now } });
  if (!session) return next();
  const user = await User.findOne({ _id: session.userId, status: 'active' });
  if (!user) return next();
  let child: ChildDoc | undefined;
  if (session.kind === 'learner') {
    child = (await Child.findOne({ _id: session.childId, parentId: user._id, status: 'active' })) ?? undefined;
    if (!child) return next();
  }
  // Rotate daily. The previous value stays valid briefly so parallel requests are not signed out.
  if (session.tokenHash === h && now.getTime() - session.rotatedAt.getTime() > 24 * HOUR) {
    const fresh = newToken();
    const r = await Session.updateOne({ _id: session._id, tokenHash: h }, { tokenHash: hash(fresh), prevHash: h, prevValidUntil: new Date(now.getTime() + 60_000), rotatedAt: now });
    if (r.modifiedCount) setCookie(res, fresh, session.expiresAt);
  }
  req.auth = { session, user, ...(child ? { child } : {}) };
  next();
}

const signIn = () => new ApiError(401, 'unauthenticated', 'Please sign in to continue.');
export function requireParent(req: Request, _res: Response, next: NextFunction) {
  if (!req.auth) throw signIn();
  if (req.auth.session.kind !== 'user' || req.auth.user.role !== 'parent') throw forbidden('This area is for parents.');
  next();
}
export function requireVerified(req: Request, _res: Response, next: NextFunction) {
  if (!emailOff() && !req.auth?.user.emailVerifiedAt) throw new ApiError(403, 'email_unverified', 'Please confirm your email address first.');
  next();
}
export function requireLearner(req: Request, _res: Response, next: NextFunction) {
  if (!req.auth) throw signIn();
  if (!req.auth.child) throw forbidden('This area is for learners.');
  next();
}
export function requireStaff(req: Request, _res: Response, next: NextFunction) {
  if (!req.auth) throw signIn();
  if (req.auth.session.kind !== 'user' || req.auth.user.role === 'parent') throw forbidden();
  next();
}
export const allow = (p: Permission) => (req: Request, _res: Response, next: NextFunction) => {
  if (!can(req.auth?.user.role, p)) throw forbidden('Your role does not allow this.');
  next();
};
