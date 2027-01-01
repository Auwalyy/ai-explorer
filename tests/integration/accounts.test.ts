import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Child, Consent, EmailMessage, Session, User } from '../../apps/api/src/models';
import { applyRetention } from '../../apps/api/src/services/accounts';
import { seed } from '../../apps/api/src/services/seed';
import { buy, childBody, clearLimits, client, consent, newParent, newStaff, PASSWORD, startDb, stopDb, tokenFrom } from '../helpers/app';

beforeAll(async () => { await startDb('accounts'); await seed(); });
afterAll(stopDb);
beforeEach(clearLimits);

describe('registration and sign-in', () => {
  it('registers, verifies by email and signs in with a secure cookie', async () => {
    const c = client(), email = 'one@example.com';
    await c.post('/auth/register', { name: 'Amina Bello', email: ' ONE@example.com ', password: PASSWORD, isAdult: true, acceptTerms: true }).expect(201);
    const login = await c.post('/auth/login', { email, password: PASSWORD }).expect(200);
    expect(login.headers['set-cookie']?.[0]).toMatch(/HttpOnly.*SameSite=Lax/);
    expect(login.body.user.emailVerified).toBe(false);
    await c.post('/parent/children', childBody()).expect(403);
    const token = await tokenFrom(email, 'verifyEmail');
    await c.post('/auth/verify-email', { token }).expect(200);
    await c.post('/auth/verify-email', { token }).expect(400); // single use
    expect((await c.get('/auth/me')).body.user.emailVerified).toBe(true);
    const u = await User.findOne({ email });
    expect(u?.passwordHash).toMatch(/^\$argon2id\$/);
    expect(await Session.findOne({ tokenHash: /sid/ })).toBeNull();
  });
  it('gives the same answer for an address that is already registered', async () => {
    await newParent('dup@example.com');
    const r = await client().post('/auth/register', { name: 'Someone', email: 'dup@example.com', password: PASSWORD, isAdult: true, acceptTerms: true }).expect(201);
    const fresh = await client().post('/auth/register', { name: 'Someone', email: 'notdup@example.com', password: PASSWORD, isAdult: true, acceptTerms: true });
    expect([r.status, r.body]).toEqual([fresh.status, fresh.body]);
    expect(await User.countDocuments({ email: 'dup@example.com' })).toBe(1);
  });
  it('locks an account after repeated wrong passwords', async () => {
    await newParent('lock@example.com');
    for (let i = 0; i < 8; i++) await client().post('/auth/login', { email: 'lock@example.com', password: 'wrong' }).expect(401);
    await client().post('/auth/login', { email: 'lock@example.com', password: PASSWORD }).expect(429);
  });
  it('limits sign-in attempts per address', async () => {
    const c = client(); let last = 0;
    for (let i = 0; i < 32; i++) last = (await c.post('/auth/login', { email: `x${i}@example.com`, password: 'no' })).status;
    expect(last).toBe(429);
  });
  it('resets a password once and signs out old sessions', async () => {
    const c = await newParent('reset@example.com');
    await client().post('/auth/forgot-password', { email: 'reset@example.com' }).expect(200);
    await client().post('/auth/forgot-password', { email: 'nobody@example.com' }).expect(200);
    const token = await tokenFrom('reset@example.com', 'resetPassword');
    await client().post('/auth/reset-password', { token, password: 'new-lantern-path-9' }).expect(200);
    await client().post('/auth/reset-password', { token, password: 'new-lantern-path-9' }).expect(400);
    await c.get('/parent/children').expect(401);
    await client().post('/auth/login', { email: 'reset@example.com', password: 'new-lantern-path-9' }).expect(200);
  });
  it('rejects expired sessions', async () => {
    const c = await newParent('expired@example.com');
    const u = await User.findOne({ email: 'expired@example.com' });
    await Session.updateMany({ userId: u!._id }, { expiresAt: new Date(Date.now() - 1000) });
    await c.get('/parent/children').expect(401);
  });
  it('rotates old sessions and keeps the previous value briefly', async () => {
    const c = await newParent('rotate@example.com');
    const u = await User.findOne({ email: 'rotate@example.com' });
    await Session.updateMany({ userId: u!._id }, { rotatedAt: new Date(0) });
    expect((await c.get('/auth/me').expect(200)).headers['set-cookie']).toBeDefined();
    await c.get('/parent/children').expect(200);
  });
});

describe('request protection', () => {
  it('blocks cross-site and header-less writes', async () => {
    const c = await newParent('csrf@example.com');
    await c.raw.post('/api/v1/auth/logout').expect(403);
    await c.raw.post('/api/v1/auth/logout').set('x-aen-client', 'web').set('origin', 'https://evil.example').expect(403);
    await c.get('/parent/children').expect(200);
  });
  it('blocks database operators', async () => {
    await client().post('/auth/login', { email: { $ne: null }, password: { $ne: null } }).expect(400);
    await client().post('/auth/login', { email: ['a'], password: 'x' }).expect(422);
  });
  it('sends strict headers and no CORS permission', async () => {
    const r = await client().get('/products').set('origin', 'https://evil.example').expect(200);
    expect(r.headers['access-control-allow-origin']).toBeUndefined();
    expect(r.headers['x-content-type-options']).toBe('nosniff');
    expect(r.headers['x-powered-by']).toBeUndefined();
  });
});

describe('children and consent', () => {
  it('creates a profile only with signed consent, and records it', async () => {
    const c = await newParent('kids@example.com');
    await c.post('/parent/children', childBody({ consent: undefined })).expect(422);
    await c.post('/parent/children', childBody({ consent: consent('wrong-password') })).expect(422);
    expect(await Child.countDocuments()).toBe(0);
    const { body } = await c.post('/parent/children', childBody()).expect(201);
    expect(JSON.stringify(body)).not.toMatch(/pinHash|482913/);
    const rec = await Consent.findOne({ childId: body.child.id });
    expect(rec).toMatchObject({ version: consent().version, method: 'verified-email+password', withdrawnAt: undefined });
    await c.post('/parent/children', childBody({ displayName: 'Two' })).expect(409); // free preview allows one
  });
  it('holds the profile limit when requests race', async () => {
    const c = await newParent('race@example.com');
    const r = await Promise.all([1, 2, 3, 4].map((n) => c.post('/parent/children', childBody({ displayName: `Kid ${n}` }))));
    expect(r.filter((x) => x.status === 201)).toHaveLength(1);
    expect((await c.get('/parent/children')).body.children).toHaveLength(1);
  });
  it('keeps families apart', async () => {
    const a = await newParent('a@example.com'), b = await newParent('b@example.com');
    const id = (await a.post('/parent/children', childBody()).expect(201)).body.child.id;
    await b.get(`/parent/children/${id}`).expect(404);
    await b.patch(`/parent/children/${id}`, { displayName: 'Hacked' }).expect(404);
    await b.post(`/parent/children/${id}/launch`).expect(404);
    await b.del(`/parent/children/${id}`, { password: PASSWORD }).expect(404);
    await client().get(`/parent/children/${id}`).expect(401);
    expect((await b.get('/parent/overview')).body.children).toEqual([]);
  });
  it('lets a child sign in by PIN, and keeps parent pages closed', async () => {
    const p = await newParent('pin@example.com');
    const { username, id } = (await p.post('/parent/children', childBody()).expect(201)).body.child;
    const k = client();
    await k.post('/auth/learner-login', { username, pin: '000001' }).expect(401);
    await k.post('/auth/learner-login', { username, pin: '482913' }).expect(200);
    await k.get('/learn/summary').expect(200);
    await k.get('/parent/children').expect(403);
    await k.get('/admin/parents').expect(403);
    await k.post('/auth/change-password', { current: PASSWORD, password: PASSWORD }).expect(401);
    expect(JSON.stringify((await k.get('/auth/me')).body)).not.toContain('pin@example.com');
    await p.post(`/parent/children/${id}/launch`).expect(200);
    await p.get('/parent/children').expect(403); // the same browser is now the child's
  });
  it('withdraws consent, ends access at once and deletes after 30 days', async () => {
    const p = await newParent('withdraw@example.com');
    const { username, id } = (await p.post('/parent/children', childBody()).expect(201)).body.child;
    const k = client();
    await k.post('/auth/learner-login', { username, pin: '482913' }).expect(200);
    await p.post(`/parent/children/${id}/consent/withdraw`, { password: PASSWORD }).expect(200);
    await k.get('/learn/summary').expect(401);
    await applyRetention();
    expect(await Child.findById(id)).not.toBeNull();
    await Child.updateOne({ _id: id }, { purgeAfter: new Date(0) });
    await applyRetention();
    expect(await Child.findById(id)).toBeNull();
    expect((await Consent.findOne({ childId: id }))?.withdrawnAt).toBeInstanceOf(Date);
  });
  it('exports data without secrets, and deletes an account on schedule', async () => {
    const p = await newParent('gone@example.com');
    await buy(p);
    await p.post('/parent/children', childBody()).expect(201);
    const e = await p.post('/parent/data-requests', { type: 'export', password: PASSWORD }).expect(201);
    expect(e.body.data.children).toHaveLength(1);
    expect(JSON.stringify(e.body.data)).not.toMatch(/argon2|ipHash/);
    const d = await p.post('/parent/data-requests', { type: 'deletion', password: PASSWORD }).expect(201);
    await p.post('/parent/data-requests', { type: 'deletion', password: PASSWORD }).expect(409);
    const s = await newStaff('support_admin');
    await s.post(`/admin/data-requests/${d.body.request._id}/complete`, { confirmReference: d.body.request.reference }).expect(200);
    await p.get('/parent/children').expect(401);
    expect(await User.findOne({ email: 'gone@example.com' })).toBeNull();
    expect(await EmailMessage.countDocuments({ to: 'gone@example.com' })).toBe(0);
  });
});
