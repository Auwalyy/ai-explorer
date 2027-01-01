import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AuditLog, Ebook, Product } from '../../apps/api/src/models';
import { seed } from '../../apps/api/src/services/seed';
import { buy, childBody, clearLimits, client, newParent, newStaff, startDb, stopDb } from '../helpers/app';

beforeAll(async () => { await startDb('admin'); await seed(); });
afterAll(stopDb);
beforeEach(clearLimits);

const READS = ['analytics', 'parents', 'students', 'levels', 'lessons', 'quizzes', 'projects', 'products', 'payments', 'coupons', 'ebooks', 'certificates', 'support', 'settings', 'staff', 'audit-logs', 'media', 'reports/payments'];
it('closes every admin route to visitors and parents, and opens all to the super administrator', async () => {
  const p = await newParent('nosy@example.com'), s = await newStaff('super_admin');
  for (const r of READS) { await client().get(`/admin/${r}`).expect(401); await p.get(`/admin/${r}`).expect(403); await s.get(`/admin/${r}`).expect(200); }
});
it('limits each role to its own work', async () => {
  const c = await newStaff('curriculum_admin'), f = await newStaff('finance_admin'), h = await newStaff('support_admin');
  for (const r of ['payments', 'parents', 'staff', 'audit-logs', 'settings']) await c.get(`/admin/${r}`).expect(403);
  for (const r of ['lessons', 'students', 'staff', 'support']) await f.get(`/admin/${r}`).expect(403);
  for (const r of ['payments', 'products', 'analytics', 'staff']) await h.get(`/admin/${r}`).expect(403);
});
describe('content management', () => {
  it('edits, guards live lessons, and publishes only valid ones', async () => {
    const c = await newStaff('curriculum_admin');
    const { lesson } = (await c.get('/admin/lessons/lesson-004').expect(200)).body;
    await c.put('/admin/lessons/lesson-004', { revision: lesson.revision, lesson: { blocks: [] } }).expect(422);
    const r = await c.put('/admin/lessons/lesson-004', { revision: lesson.revision, lesson: { title: 'Can Machines Really Think?' } }).expect(200);
    expect(r.body.lesson.title).toBe('Can Machines Really Think?');
    await c.put('/admin/lessons/lesson-004', { revision: lesson.revision, lesson: { title: 'Stale' } }).expect(409);
    await c.post('/admin/lessons/lesson-004/publish', { published: false }).expect(200);
    await c.post('/admin/lessons/lesson-004/publish', { published: true }).expect(200);
    const id = (await c.post('/admin/lessons', { title: 'Extra lesson', levelSlug: 'ai-explorers' }).expect(201)).body.id;
    await c.post(`/admin/lessons/${id}/publish`, { published: true }).expect(422);
    await c.put(`/admin/lessons/${id}`, { revision: 1, lesson: { description: 'Work in progress' } }).expect(200);
  });
  it('reorders lessons and rebuilds the unlock chain', async () => {
    const c = await newStaff('curriculum_admin');
    const ids = (await c.get('/admin/lessons?level=prompt-creators')).body.items.map((l: { id: string }) => l.id) as string[];
    const next = [ids[1]!, ids[0]!, ...ids.slice(2)];
    await c.post('/admin/lessons/reorder', { levelSlug: 'prompt-creators', ids: next.slice(1) }).expect(422);
    await c.post('/admin/lessons/reorder', { levelSlug: 'prompt-creators', ids: next }).expect(200);
    expect((await c.get('/admin/lessons?level=prompt-creators')).body.items.map((l: { id: string }) => l.id)).toEqual(next);
    expect((await c.get(`/admin/lessons/${ids[0]}`)).body.lesson.prerequisites).toEqual([ids[1]]);
  });
  it('accepts real images and refuses disguised files', async () => {
    const c = await newStaff('curriculum_admin');
    const up = (b: Buffer, name: string) => c.raw.post('/api/v1/admin/media').set('x-aen-client', 'web').field('alt', 'A lantern on a table').attach('file', b, name);
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
    const ok = await up(png, '../../evil.png').expect(201);
    expect(ok.body.media.url).toMatch(/^\/api\/v1\/media\/[a-z0-9]+\.png$/);
    const got = await client().raw.get(ok.body.media.url).expect(200);
    expect(got.headers['content-type']).toBe('image/png');
    await up(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'), 'a.png').expect(415);
    await up(Buffer.from('<html><script>alert(1)</script></html>'), 'a.jpg').expect(415);
    await client().get('/media/..%2F..%2Fpackage.json').expect(404);
    await c.raw.post('/api/v1/admin/ebooks/code-without-fear/file').set('x-aen-client', 'web').attach('file', png, 'book.pdf').expect(415);
    await c.raw.post('/api/v1/admin/ebooks/code-without-fear/file').set('x-aen-client', 'web').attach('file', Buffer.from('%PDF-1.7 replacement file'), 'book.pdf').expect(200);
    expect((await Ebook.findOne({ slug: 'code-without-fear' }))?.version).toBe(2);
    const p = await newParent('reader@example.com');
    await buy(p);
    expect((await p.get('/parent/ebooks/code-without-fear/download').expect(200)).headers['content-type']).toBe('application/pdf');
  });
});
it('changes prices from the admin area, with an audit trail', async () => {
  const f = await newStaff('finance_admin');
  await f.patch('/admin/products/individual', { priceKobo: 1_990_000 }).expect(200);
  await seed();
  expect((await client().get('/products')).body.products[0].priceKobo).toBe(1_990_000);
  expect(await AuditLog.findOne({ action: 'product.updated' })).toMatchObject({ meta: { from: 2_500_000, to: 1_990_000 } });
  await f.post('/admin/coupons', { code: 'TOO-MUCH', type: 'percent', value: 150, maxUses: null, expiresAt: null, active: true, productSlugs: [] }).expect(422);
  await Product.updateOne({ slug: 'individual' }, { priceKobo: 2_500_000 });
});
it('grants a school licence and reports figures from real records', async () => {
  const s = await newStaff('super_admin'), h = await newStaff('support_admin'), p = await newParent('school@example.com');
  const id = (await h.get('/admin/parents?search=school')).body.items[0]._id;
  await h.post(`/admin/parents/${id}/entitlements`, { learnerCount: 5, source: 'school', note: 'Invoice 12' }).expect(201);
  for (const n of ['A1', 'A2']) expect((await p.post('/parent/children', childBody({ displayName: n })).expect(201)).body.child.hasSeat).toBe(true);
  const a = (await s.get('/admin/analytics')).body;
  expect(a.totals.revenueKobo).toBe(2_500_000);
  expect(a.totals.learners).toBe(2);
  expect(a.daily).toHaveLength(30);
  expect(a.daily.at(-1).sales).toBe(1);
  expect((await s.get('/admin/reports/payments')).text).toContain('"25000"');
});
it('stores contact messages and lets support close them', async () => {
  const r = await client().post('/contact', { name: 'Chidi', email: 'chidi@example.com', topic: 'school', message: 'We have forty learners.', organisation: 'Hope School', learners: 40 }).expect(201);
  const h = await newStaff('support_admin');
  await h.patch(`/admin/support/${r.body.reference}`, { status: 'closed', note: 'Sent a quotation' }).expect(200);
  expect((await h.get('/admin/support?status=closed')).body.items[0].notes[0].text).toBe('Sent a quotation');
});
