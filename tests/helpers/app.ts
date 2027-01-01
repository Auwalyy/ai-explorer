import { createHmac } from 'node:crypto';
import mongoose from 'mongoose';
import supertest from 'supertest';
import { createApp } from '../../apps/api/src/app';
import { EmailMessage, RateLimit, User } from '../../apps/api/src/models';
import { hashPassword } from '../../apps/api/src/lib/crypto';
import { CONSENT_SCOPES, CONSENT_VERSION, type StaffRole } from '@aen/shared';

export const PASSWORD = 'harmattan-lamp-77';
export async function startDb(name: string) {
  await mongoose.connect(`${process.env.TEST_MONGO}${name}-${process.pid}`);
  await Promise.all(Object.values(mongoose.models).map((m) => m.createIndexes()));
}
export const stopDb = async () => { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); };
export const clearLimits = () => RateLimit.deleteMany({});
const app = createApp();
export function client() {
  const a = supertest.agent(app);
  const go = (m: 'get' | 'post' | 'put' | 'patch' | 'delete') => (path: string, body?: object) => { const r = a[m](`/api/v1${path}`).set('x-aen-client', 'web').set('origin', 'http://localhost:3000'); return body ? r.send(body) : r; };
  return { raw: a, get: go('get'), post: go('post'), put: go('put'), patch: go('patch'), del: go('delete') };
}
export type Client = ReturnType<typeof client>;
export const tokenFrom = async (to: string, template: string) => { const m = await EmailMessage.findOne({ to, template }).sort({ createdAt: -1 }); return /token=([\w-]+)/.exec(m?.text ?? '')?.[1] ?? ''; };
export async function newParent(email: string, verified = true) {
  const c = client();
  await c.post('/auth/register', { name: 'Amina Bello', email, phone: '0803 123 4567', password: PASSWORD, isAdult: true, acceptTerms: true }).expect(201);
  if (verified) await c.post('/auth/verify-email', { token: await tokenFrom(email, 'verifyEmail') }).expect(200);
  await c.post('/auth/login', { email, password: PASSWORD }).expect(200);
  return c;
}
export async function newStaff(role: StaffRole) {
  const email = `${role}-${Math.random().toString(36).slice(2)}@example.com`;
  await User.create({ email, name: 'Staff Person', role, passwordHash: await hashPassword(PASSWORD), emailVerifiedAt: new Date() });
  const c = client();
  await c.post('/auth/login', { email, password: PASSWORD }).expect(200);
  return c;
}
export const consent = (password = PASSWORD) => ({ version: CONSENT_VERSION, signedName: 'Amina Bello', relationship: 'parent', scopes: [...CONSENT_SCOPES], password });
export const childBody = (over: object = {}) => ({ displayName: 'Zee', ageBand: '9–10', avatar: 'lamp', levelSlug: 'ai-explorers', pin: '482913', consent: consent(), ...over });
export async function buy(c: Client, productSlug = 'individual', extra: object = {}) {
  const r = await c.post('/payments/checkout', { productSlug, ...extra }).expect(201);
  await c.post(`/dev/sandbox/${r.body.reference}`, { outcome: 'success' }).expect(200);
  return r.body.reference as string;
}
export const sign = (raw: string, secret: string) => createHmac('sha512', secret).update(raw).digest('hex');
