import { expect, test, type Page } from '@playwright/test';
import { buy, call, launch, makeChild, makeParent } from './helpers';
test.describe.configure({ mode: 'serial' });
const staff = async (page: Page) => { await page.goto('/login'); await page.getByLabel('Email address').fill('admin@example.com'); await page.getByLabel('Password').fill('e2e only password'); await page.getByRole('button', { name: 'Sign in' }).click(); await expect(page).toHaveURL(/\/admin/); await expect(page.getByRole('heading', { name: 'Analytics' })).toBeVisible(); };
test('every admin section opens without an error', async ({ page }) => {
  const bad: string[] = []; page.on('pageerror', (e) => bad.push(`${page.url()} ${e.message}`)); await staff(page);
  for (const [p, h] of [['levels', 'Levels'], ['lessons', 'Lessons'], ['lessons/lesson-001', '1. Welcome to the World of AI'], ['lessons/lesson-001/preview', 'Welcome to the World of AI'], ['quizzes', 'Quizzes'], ['quizzes/quiz-001', /.+/], ['media', 'Media'], ['ebooks', 'Ebooks'], ['parents', 'Parents'], ['students', 'Students'], ['projects', 'Projects'], ['certificates', 'Certificates'], ['payments', 'Payments'], ['products', 'Products'], ['coupons', 'Coupons'], ['support', 'Support'], ['settings', 'Settings'], ['staff', 'Staff'], ['audit-logs', 'Audit log']] as const) { await page.goto(`/admin/${p}`); await expect(page.locator('h1').filter({ hasText: h }).first(), p).toBeVisible(); await expect(page.getByText('That did not load')).toHaveCount(0); }
  expect(bad).toEqual([]);
});
test('a lesson edit reaches learners, and a broken live lesson is refused', async ({ page, browser }) => {
  await staff(page); await page.goto('/admin/lessons/lesson-002'); const title = page.getByLabel('Title', { exact: true }).first(), old = await title.inputValue();
  await title.fill(`${old} (new)`); await page.getByRole('button', { name: 'Save changes' }).click(); await expect(page.getByText('Saved.')).toBeVisible();
  const kid = await browser.newPage({ baseURL: 'http://localhost:3210' }); await makeParent(kid); const c = await makeChild(kid); await launch(kid, c.id); await kid.goto('/learn/lessons/lesson-002'); await expect(kid.getByRole('heading', { name: `${old} (new)` })).toBeVisible(); await kid.close();
  await page.getByLabel('Learning objectives').fill(''); await page.getByRole('button', { name: 'Save changes' }).click(); await expect(page.getByText(/This lesson is live, so it must stay valid/)).toBeVisible();
  await page.reload(); await page.getByLabel('Title', { exact: true }).first().fill(old); await page.getByRole('button', { name: 'Save changes' }).click(); await expect(page.getByText('Saved.')).toBeVisible();
});
test('a draft lesson is built, blocked until valid, and stays hidden', async ({ page }) => {
  await staff(page); await page.goto('/admin/lessons'); await page.getByRole('button', { name: 'New lesson' }).click(); await page.getByRole('dialog').getByLabel('Title').fill('Weather helpers'); await page.getByRole('button', { name: 'Create draft' }).click();
  await expect(page.getByText('Fix these before publishing')).toBeVisible();
  await page.getByLabel('Add a block').selectOption('multipleChoice'); await page.getByRole('button', { name: 'Add', exact: true }).click(); await expect(page.getByLabel('Right answer')).toBeVisible();
  await page.getByRole('button', { name: 'Save changes' }).click(); await expect(page.getByText('You have changes that are not saved.')).toHaveCount(0);
  await page.getByRole('button', { name: 'Publish', exact: true }).click(); await expect(page.getByText(/Fix these first/)).toBeVisible();
  const { levels } = await call<{ levels: { lessons: { title: string }[] }[] }>(page.request, 'GET', '/levels'); expect(JSON.stringify(levels)).not.toContain('Weather helpers');
});
test('staff change a price, make a coupon and refund a payment', async ({ page, browser }) => {
  const fam = await browser.newPage({ baseURL: 'http://localhost:3210' }); const email = await makeParent(fam); const ref = await buy(fam);
  await staff(page); await page.goto('/admin/coupons'); const code = `E2E-${Date.now().toString(36).toUpperCase()}`; await page.getByRole('button', { name: 'New coupon' }).click(); await page.getByLabel('Code').fill(code); await page.getByLabel('Percent off').fill('10'); await page.getByRole('button', { name: 'Create' }).click(); await expect(page.getByText(code)).toBeVisible();
  const q = await call<{ amountKobo: number }>(fam.request, 'POST', '/quote', { productSlug: 'individual', coupon: code }); expect(q.amountKobo).toBe(2_250_000);
  await page.goto('/admin/products');
  for (const [naira, kobo] of [['59000', 5_900_000], ['60000', 6_000_000]] as const) {
    await page.getByRole('button', { name: 'Edit' }).nth(1).click(); await page.getByLabel('Price in naira').fill(naira); await page.getByRole('button', { name: 'Save' }).click(); await expect(page.getByRole('dialog')).toHaveCount(0);
    expect((await call<{ amountKobo: number }>(fam.request, 'POST', '/quote', { productSlug: 'family' })).amountKobo).toBe(kobo);
  }
  await page.goto('/admin/payments'); await page.getByRole('searchbox').fill(email); await page.getByRole('button', { name: 'Search' }).click(); await page.getByRole('link', { name: ref }).click();
  await page.getByRole('button', { name: 'Refund', exact: true }).click(); await page.getByLabel('Reason').fill('Asked within 14 days'); await page.getByRole('button', { name: 'Send refund' }).click(); await expect(page.getByText(/Type the payment reference exactly/)).toBeVisible();
  await page.getByLabel('Type the payment reference to confirm').fill(ref); await page.getByRole('button', { name: 'Send refund' }).click(); await expect(page.getByText(/^Refund of ₦25,000/)).toBeVisible();
  await fam.close();
});
