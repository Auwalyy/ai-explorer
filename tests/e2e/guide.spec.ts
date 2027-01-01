import { expect, test } from '@playwright/test';
import { launch, makeChild, makeParent } from './helpers';
test('a new child finds the guide, and its practice games respond', async ({ page }) => {
  await page.goto('/play'); await page.getByRole('link', { name: 'How to play' }).click(); await expect(page).toHaveURL(/\/how-to-play$/);
  await expect(page.getByRole('heading', { name: 'For the grown-up' })).toBeVisible();
  await makeParent(page); const c = await makeChild(page); await launch(page, c.id); await page.goto('/learn/dashboard');
  await page.getByRole('link', { name: 'Show me' }).click(); await expect(page).toHaveURL(/\/learn\/how-to-play$/);
  const [tap, sort] = ['Tap your answer, then check it', 'Move the cards'].map((name) => page.getByRole('listitem').filter({ has: page.getByRole('heading', { name }) }));
  const check = { name: 'Check my answer' };
  await expect(tap!.getByRole('button', check)).toBeDisabled();
  await tap!.getByText('Drum', { exact: true }).click(); await tap!.getByRole('button', check).click(); await expect(tap!.getByText('Not yet')).toBeVisible();
  await tap!.getByText('Mango', { exact: true }).click(); await tap!.getByRole('button', check).click(); await expect(tap!.getByText('You did it!')).toBeVisible();
  for (const [card, group] of [['Goat', 'Animals'], ['Bus', 'Things people make'], ['Hen', 'Animals']] as const) { await sort!.getByRole('button', { name: card, exact: true }).click(); await sort!.getByRole('button', { name: `Put it in “${group}”` }).click(); }
  await sort!.getByRole('button', check).click(); await expect(sort!.getByText('You did it!')).toBeVisible();
  await page.getByRole('link', { name: 'Let’s play' }).click(); await expect(page).toHaveURL(/\/learn\/dashboard$/);
});
