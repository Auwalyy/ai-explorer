import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { buy, launch, makeChild, makeParent } from './helpers';
const check = async (page: Page, paths: string[]) => {
  const found: string[] = [];
  for (const p of paths) {
    await page.goto(p); await expect(page.locator('h1').first()).toBeVisible(); await page.waitForLoadState('networkidle');
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).exclude('.blocklySvg').exclude('.blocklyFlyout').analyze();
    for (const v of r.violations) found.push(`${p} ${v.id}: ${v.nodes.slice(0, 2).map((n) => `${n.target.join(' ')} ${n.failureSummary?.split('\n')[1]?.trim() ?? ''}`).join(' | ')}`);
  }
  expect(found).toEqual([]);
};
test('public pages meet WCAG 2.2 AA checks', ({ page }) => check(page, ['/', '/how-it-works', '/how-to-play', '/learning-path', '/learning-path/ai-explorers', '/projects', '/for-parents', '/pricing', '/faq', '/contact', '/privacy', '/login', '/register', '/play']));
test('parent and learner pages meet WCAG 2.2 AA checks', async ({ page }) => {
  await makeParent(page); await buy(page); const c = await makeChild(page); await check(page, ['/parent/dashboard', '/parent/children', `/parent/children/${c.id}`, '/parent/purchases', '/parent/settings']);
  await launch(page, c.id); await check(page, ['/learn/dashboard', '/learn/how-to-play', '/learn/levels', '/learn/levels/ai-explorers', '/learn/lessons/lesson-001', '/learn/lessons/lesson-008', '/learn/projects', '/learn/playground/python', '/learn/playground/blocks', '/learn/achievements', '/learn/certificates', '/learn/profile']);
});
test('staff pages meet WCAG 2.2 AA checks', async ({ page }) => {
  await page.goto('/login'); await page.getByLabel('Email address').fill('admin@example.com'); await page.getByLabel('Password').fill('e2e only password'); await page.getByRole('button', { name: 'Sign in' }).click(); await expect(page).toHaveURL(/\/admin/);
  await check(page, ['/admin', '/admin/lessons', '/admin/lessons/lesson-001', '/admin/payments', '/admin/products', '/admin/settings']);
});
