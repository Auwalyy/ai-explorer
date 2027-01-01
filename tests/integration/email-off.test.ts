import { afterAll, beforeAll, expect, it } from 'vitest';
import { env, parseEnv } from '../../apps/api/src/env';
import { Consent, EmailMessage, Token, User } from '../../apps/api/src/models';
import { childBody, client, PASSWORD, startDb, stopDb } from '../helpers/app';
beforeAll(async () => { await startDb('email-off'); env.EMAIL_PROVIDER = 'off'; });
afterAll(async () => { env.EMAIL_PROVIDER = 'outbox'; await stopDb(); });
it('lets a parent start without email, and says plainly that links cannot be sent', async () => {
  const c = client(), email = 'noemail@example.com', body = { name: 'Amina Bello', email, password: PASSWORD, isAdult: true, acceptTerms: true };
  expect((await c.post('/auth/register', body).expect(201)).body.confirmByEmail).toBe(false);
  // The same answer for an address that already has an account.
  expect((await c.post('/auth/register', body).expect(201)).body).toEqual({ ok: true, confirmByEmail: false });
  expect((await c.post('/auth/login', { email, password: PASSWORD }).expect(200)).body.user.emailVerified).toBe(true);
  await c.post('/parent/children', childBody()).expect(201);
  await c.post('/auth/forgot-password', { email }).expect(503);
  // Records stay honest: nothing claims the address was confirmed, and no message or link is kept.
  expect((await User.findOne({ email }))?.emailVerifiedAt).toBeUndefined();
  expect((await Consent.findOne())?.method).toBe('password');
  expect([await EmailMessage.countDocuments(), await Token.countDocuments()]).toEqual([0, 0]);
  env.EMAIL_PROVIDER = 'outbox';
  expect((await c.get('/auth/me')).body.user.emailVerified).toBe(false);
  env.EMAIL_PROVIDER = 'off';
});
it('ignores a slash at the end of WEB_ORIGIN', () => {
  expect(parseEnv({ NODE_ENV: 'test', WEB_ORIGIN: 'https://x.example/' }).WEB_ORIGIN).toBe('https://x.example');
});
it('accepts email off in production, but not the development outbox', () => {
  const ok = { NODE_ENV: 'production' as const, MONGODB_URI: 'mongodb://x/y', WEB_ORIGIN: 'https://x.example', SESSION_SECRET: 'r'.repeat(40), STORAGE_PROVIDER: 'off' };
  expect(parseEnv({ ...ok, EMAIL_PROVIDER: 'off' }).EMAIL_PROVIDER).toBe('off');
  expect(() => parseEnv({ ...ok, EMAIL_PROVIDER: 'outbox' })).toThrow('EMAIL_PROVIDER');
});
