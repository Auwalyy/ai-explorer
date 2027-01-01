import { expect, test } from '@playwright/test';
import { buy, launch, makeChild, makeParent } from './helpers';
const fits = async (page: import('@playwright/test').Page, p: string) => { await page.goto(p); await expect(page.locator('h1').first()).toBeVisible(); expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), p).toBeLessThanOrEqual(0); };
test('public pages fit a phone and the menu works', async ({ page }) => {
  for (const p of ['/', '/pricing', '/learning-path', '/learning-path/ai-builders', '/how-it-works', '/how-to-play', '/projects', '/for-parents', '/faq', '/about', '/contact', '/privacy', '/terms', '/refund-policy', '/parent-notice', '/register', '/play']) await fits(page, p);
  await page.goto('/'); await page.getByRole('button', { name: 'Open menu' }).tap(); await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Pricing' }).tap(); await expect(page).toHaveURL(/pricing/);
});
test('parent and learner pages fit a phone', async ({ page }) => {
  await makeParent(page); await buy(page); const c = await makeChild(page); for (const p of ['/parent/dashboard', `/parent/children/${c.id}`, '/parent/purchases', '/parent/settings', '/checkout']) await fits(page, p);
  await launch(page, c.id); for (const p of ['/learn/dashboard', '/learn/how-to-play', '/learn/levels', '/learn/levels/ai-builders', '/learn/lessons/lesson-001', '/learn/lessons/lesson-040', '/learn/lessons/lesson-060', '/learn/projects', '/learn/playground/python', '/learn/playground/blocks', '/learn/achievements', '/learn/profile']) await fits(page, p);
});
test('blocks work by touch', async ({ page, context }) => {
  await makeParent(page); const c = await makeChild(page); await launch(page, c.id); await page.goto('/learn/playground/blocks');
  const start = page.locator('.blocklyDraggable', { hasText: 'when run starts' }).last(); await expect(start).toBeVisible();
  // Clear of the menu bar that stays at the bottom of the screen.
  await page.locator('.blocklySvg').first().evaluate((e) => e.scrollIntoView({ block: 'start', behavior: 'instant' }));
  const cdp = await context.newCDPSession(page), a = (await page.locator('.blocklyFlyout .blocklyDraggable', { hasText: 'move forward' }).first().boundingBox())!, s = (await start.boundingBox())!;
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', x = 0, y = 0) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const from = [a.x + 30, a.y + 18] as const, to = [s.x + 32, s.y + s.height + 12] as const; await send('touchStart', ...from);
  for (let i = 1; i <= 14; i++) { await send('touchMove', from[0] + ((to[0] - from[0]) * i) / 14, from[1] + ((to[1] - from[1]) * i) / 14); await page.waitForTimeout(25); }
  await send('touchEnd'); await expect(page.getByText(/^1 block used/)).toBeVisible();
});
