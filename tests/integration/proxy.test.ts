import { afterAll, beforeAll, expect, it } from 'vitest';
import supertest from 'supertest';
import { createApp } from '../../apps/api/src/app';
import { env, parseEnv } from '../../apps/api/src/env';
import { clearLimits, startDb, stopDb } from '../helpers/app';
const SECRET = 'a-long-shared-secret-used-only-in-tests-1234';
beforeAll(async () => { await startDb('proxy'); env.PROXY_SECRET = SECRET; });
afterAll(async () => { env.PROXY_SECRET = undefined; await stopDb(); });
it('answers only the website when the API has a public address', async () => {
  const a = supertest(createApp());
  await a.get('/health/live').expect(200);
  await a.get('/api/v1/levels').expect(404);
  await a.get('/api/v1/levels').set('x-aen-proxy', 'wrong').expect(404);
  await a.post('/api/v1/webhooks/paystack').send({}).expect(404);
  await a.get('/api/v1/levels').set('x-aen-proxy', SECRET).expect(200);
});
it('counts sign-in attempts by the address the website reports', async () => {
  await clearLimits();
  const a = supertest(createApp()), go = (ip: string) => a.post('/api/v1/auth/login').set({ 'x-aen-proxy': SECRET, 'x-aen-client-ip': ip, 'x-aen-client': 'web', 'x-forwarded-for': `${Math.random()}` }).send({ email: `${Math.random()}@example.com`, password: 'wrong password here' });
  let last = 0;
  for (let i = 0; i < 60 && last !== 429; i++) last = (await go('10.0.0.1')).status;
  expect(last).toBe(429);
  expect((await go('10.0.0.2')).status).toBe(401);
});
it('refuses unsafe settings on Render', () => {
  const ok = { NODE_ENV: 'production' as const, RENDER: 'true', MONGODB_URI: 'mongodb://x/y', WEB_ORIGIN: 'https://x.example', SESSION_SECRET: 'r'.repeat(40), EMAIL_PROVIDER: 'resend', RESEND_API_KEY: 'k', STORAGE_PROVIDER: 'off' };
  expect(() => parseEnv(ok)).toThrow('PROXY_SECRET');
  expect(() => parseEnv({ ...ok, PROXY_SECRET: 'short' })).toThrow('32+');
  expect(parseEnv({ ...ok, PROXY_SECRET: SECRET }).STORAGE_PROVIDER).toBe('off');
});
