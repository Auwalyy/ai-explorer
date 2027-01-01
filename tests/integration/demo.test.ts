import { afterAll, beforeAll, expect, it } from 'vitest';
import { DEMO_DOMAIN, DEMO_PASSWORD, DEMO_PIN, hasPublicLogin } from '../../apps/api/src/demo/logins';
import { clearDemo, seedDemo } from '../../apps/api/src/demo/seed-demo';
import { Certificate, Child, Coupon, Payment, Progress, User } from '../../apps/api/src/models';
import { client, startDb, stopDb } from '../helpers/app';
beforeAll(async () => { await startDb('demo'); await seedDemo(); }, 60_000);
afterAll(stopDb);
it('lets the documented demo accounts sign in and see real records', async () => {
  const p = client();
  await p.post('/auth/login', { email: `parent${DEMO_DOMAIN}`, password: DEMO_PASSWORD }).expect(200);
  const o = await p.get('/parent/overview').expect(200);
  expect(o.body.children.map((c: { displayName: string; overall: { completed: number } }) => [c.displayName, c.overall.completed])).toEqual(expect.arrayContaining([['Musa', 9], ['Zainab', 34], ['Kamsi', 100]]));
  const k = client();
  await k.post('/auth/learner-login', { username: 'bright-kite-1002', pin: DEMO_PIN }).expect(200);
  const s = await k.get('/learn/summary').expect(200);
  expect(s.body.certificates).toHaveLength(1);
  expect(s.body.continueLesson.number).toBe(35);
  const a = client();
  await a.post('/auth/login', { email: `super${DEMO_DOMAIN}`, password: DEMO_PASSWORD }).expect(200);
  expect((await a.get('/admin/analytics?days=30').expect(200)).body.totals.payingCustomers).toBeGreaterThan(3);
});
it('replaces only its own records when run again', async () => {
  await User.create({ email: 'real@example.com', name: 'Real Person', passwordHash: 'x' });
  const before = await Promise.all([User.countDocuments(), Child.countDocuments(), Progress.countDocuments(), Certificate.countDocuments()]);
  await seedDemo();
  expect(await Promise.all([User.countDocuments(), Child.countDocuments(), Progress.countDocuments(), Certificate.countDocuments()])).toEqual(before);
});
it('gives the live site private logins, and the startup check tells the two apart', async () => {
  expect(await hasPublicLogin()).toBe(true);
  await seedDemo({ password: 'a-private-passphrase', pin: '135790', live: true });
  expect(await hasPublicLogin()).toBe(false);
  const email = `super${DEMO_DOMAIN}`;
  await client().post('/auth/login', { email, password: DEMO_PASSWORD }).expect(401);
  await client().post('/auth/login', { email, password: 'a-private-passphrase' }).expect(200);
  await client().post('/auth/learner-login', { username: 'bright-kite-1002', pin: '135790' }).expect(200);
  // Nothing a real customer or the payment checks could trip over.
  expect((await Coupon.findOne({ code: 'DEMO10' }))?.active).toBe(false);
  expect(await Payment.countDocuments({ status: 'pending' })).toBe(0);
  await clearDemo();
  expect(await User.find().distinct('email')).toEqual(['real@example.com']);
});
it('refuses to run in production', async () => {
  Object.assign(process.env, { NODE_ENV: 'production' });
  try { await expect(seedDemo()).rejects.toThrow('development only'); } finally { Object.assign(process.env, { NODE_ENV: 'test' }); }
});
