import { expect, test } from '@playwright/test';
import { launch, makeChild, makeParent } from './helpers';
test('signed-out visitors are sent to sign in and the API refuses them', async ({ page }) => {
  for (const [from, to] of [['/parent/dashboard', /\/login/], ['/learn/dashboard', /\/play/], ['/admin/payments', /\/login/]] as const) { await page.goto(from); await expect(page).toHaveURL(to); }
  for (const p of ['/parent/overview', '/learn/summary', '/admin/parents', '/admin/analytics']) expect((await page.request.get(`/api/v1${p}`)).status(), p).toBe(401);
});
test('each role stays in its own area', async ({ page, browser }) => {
  await makeParent(page); const c = await makeChild(page);
  expect((await page.request.get('/api/v1/admin/parents')).status()).toBe(403);
  await page.goto('/admin'); await expect(page).toHaveURL(/\/parent\/dashboard/);
  const other = await browser.newPage({ baseURL: 'http://localhost:3210' }); await makeParent(other); expect((await other.request.get(`/api/v1/parent/children/${c.id}`)).status()).toBe(404); await other.close();
  await launch(page, c.id);
  for (const p of ['/parent/overview', `/parent/children/${c.id}`, '/admin/parents']) expect([401, 403], p).toContain((await page.request.get(`/api/v1${p}`)).status());
  await page.goto('/learn/lessons/lesson-030'); await expect(page.getByRole('heading', { name: 'Part of the full course' })).toBeVisible();
  await page.goto('/parent/dashboard'); await expect(page).toHaveURL(/\/login/);
});
test('requests from other sites are refused', async ({ request }) => {
  const r = await request.post('/api/v1/auth/login', { headers: { origin: 'https://evil.example', 'content-type': 'application/json' }, data: { email: 'a@example.com', password: 'whatever long' } });
  expect(r.status()).toBe(403);
});
test('private pages send a strict content policy', async ({ request }) => {
  const h = (await request.get('/learn/dashboard')).headers();
  expect(h['content-security-policy']).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/); expect(h['x-frame-options']).toBe('DENY');
  expect((await request.get('/workers/python.js')).headers()['content-security-policy']).toContain("default-src 'none'");
});
test('public pages show lessons and prices from the API', async ({ page }) => {
  for (const level of ['ai-explorers', 'prompt-creators', 'ai-builders', 'future-creators']) { await page.goto(`/learning-path/${level}`); await expect(page.locator('section', { has: page.getByRole('heading', { name: 'The 25 lessons' }) }).locator('ol > li')).toHaveCount(25); }
  await page.goto('/pricing'); await expect(page.getByText('₦25,000').first()).toBeVisible();
});
