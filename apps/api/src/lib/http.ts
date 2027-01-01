import { createHash, timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { env } from '../env';
import { AuditLog, RateLimit } from '../models';
import { hash } from './crypto';
import { reportError } from './log';

export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string, message: string, readonly fields?: Record<string, string>) { super(message); }
}
export const notFound = (what = 'That page or item') => new ApiError(404, 'not_found', `${what} could not be found.`);
export const forbidden = (m = 'You do not have access to this.') => new ApiError(403, 'forbidden', m);

export function parse<S extends z.ZodType>(schema: S, data: unknown): z.output<S> {
  const r = schema.safeParse(data);
  if (r.success) return r.data;
  const fields: Record<string, string> = {};
  for (const i of r.error.issues) fields[i.path.join('.') || '_'] ??= i.message;
  throw new ApiError(422, 'invalid', 'Please check the highlighted fields.', fields);
}
export const objectId = (v: unknown, what?: string) => {
  if (typeof v !== 'string' || !/^[a-f0-9]{24}$/.test(v)) throw notFound(what);
  return new mongoose.Types.ObjectId(v);
};
export const pageQuery = (q: Record<string, unknown>) => {
  const { page, limit, search } = parse(z.object({ page: z.coerce.number().int().min(1).max(10_000).default(1), limit: z.coerce.number().int().min(1).max(100).default(25), search: z.string().trim().max(100).default('') }), q);
  return { page, limit, search, skip: (page - 1) * limit, like: search ? new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : null };
};

/** Rejects MongoDB operators and prototype keys anywhere in a request body. */
export function guardBody(req: Request, _res: Response, next: NextFunction) {
  const bad = (v: unknown, depth: number): boolean => {
    if (!v || typeof v !== 'object') return false;
    if (depth > 60) return true;
    if (Array.isArray(v)) return v.some((x) => bad(x, depth + 1));
    return Object.entries(v).some(([k, x]) => k.startsWith('$') || k === '__proto__' || k === 'constructor' || k === 'prototype' || bad(x, depth + 1));
  };
  if (bad(req.body, 0)) throw new ApiError(400, 'bad_request', 'That request contains characters we cannot accept.');
  next();
}

/** Cookie requests that change data must come from our own site, and carry a header other sites cannot send without a CORS preflight. */
export function csrf(req: Request, _res: Response, next: NextFunction) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if ((origin && origin !== env.WEB_ORIGIN) || req.get('sec-fetch-site') === 'cross-site' || req.get('x-aen-client') !== 'web') throw new ApiError(403, 'csrf', 'This request did not come from our website. Refresh the page and try again.');
  next();
}

/**
 * For hosts where the API has its own public address. Only the website knows the secret, so nobody can go around it
 * and invent a visitor address to escape the sign-in limits.
 */
export function onlyFromWebsite(req: Request, _res: Response, next: NextFunction) {
  if (!env.PROXY_SECRET) return next();
  const ok = timingSafeEqual(createHash('sha256').update(req.get('x-aen-proxy') ?? '').digest(), createHash('sha256').update(env.PROXY_SECRET).digest());
  if (!ok) throw new ApiError(404, 'not_found', 'That address does not exist.');
  const ip = req.get('x-aen-client-ip');
  if (ip) Object.defineProperty(req, 'ip', { value: ip, configurable: true });
  next();
}

/** Counts in MongoDB so limits hold across server instances. */
export async function hit(key: string, max: number, windowSeconds: number) {
  const now = Date.now();
  const bucket = `${key}:${Math.floor(now / (windowSeconds * 1000))}`;
  const inc = () => RateLimit.findOneAndUpdate({ key: bucket }, { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(now + windowSeconds * 2000) } }, { upsert: true, returnDocument: 'after' });
  const r = await inc().catch((e: { code?: number }) => { if (e.code === 11000) return inc(); throw e; });
  if (r && r.count > max) throw new ApiError(429, 'rate_limited', 'Too many attempts. Please wait a few minutes and try again.');
}
export const limit = (name: string, max: number, windowSeconds: number) => async (req: Request, _res: Response, next: NextFunction) => {
  await hit(`${name}:${hash(req.ip ?? '')}`, max, windowSeconds);
  next();
};

export async function audit(req: Request, action: string, target = '', meta: Record<string, unknown> = {}) {
  await AuditLog.create({ actorId: req.auth?.user._id, actorRole: req.auth?.session.kind === 'learner' ? 'learner' : req.auth?.user.role, action, target, meta, ipHash: hash(req.ip ?? '') });
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (res.headersSent) { res.end(); return; }
  if (err instanceof ApiError) { res.status(err.status).json({ error: { code: err.code, message: err.message, fields: err.fields } }); return; }
  const status = (err as { status?: number }).status;
  const code = (err as { code?: unknown }).code;
  if (status === 413 || code === 'LIMIT_FILE_SIZE') { res.status(413).json({ error: { code: 'too_large', message: 'That is too large to save.' } }); return; }
  if (status === 400 || (typeof code === 'string' && code.startsWith('LIMIT_'))) { res.status(400).json({ error: { code: 'bad_request', message: 'We could not read that request.' } }); return; }
  if (code === 11000) { res.status(409).json({ error: { code: 'conflict', message: 'That already exists.' } }); return; }
  reportError(err, { route: `${req.method} ${req.route?.path ?? 'unmatched'}` });
  res.status(500).json({ error: { code: 'server_error', message: 'Something went wrong on our side. Please try again.' } });
}
