import { expect, test, type Page } from '@playwright/test';
import { SIMULATION_IDS, type Block } from '@aen/shared';
import { loadCurriculum } from '@aen/curriculum';
import { buy, launch, makeChild, makeParent } from './helpers';
import { complete, openPart } from './solve-ui';
test.describe.configure({ mode: 'parallel' });
const { lessons } = loadCurriculum();
const explorer = async (page: Page) => { await makeParent(page); await buy(page); const c = await makeChild(page); await launch(page, c.id); };
const find = (ok: (b: Block) => boolean) => { for (const l of lessons) { const b = l.blocks.find(ok); if (b) return { l, b }; } throw new Error('none'); };
for (const [n, ids] of [SIMULATION_IDS.slice(0, 5), SIMULATION_IDS.slice(5, 10), SIMULATION_IDS.slice(10)].entries()) test(`simulations can be solved on screen, part ${n + 1}`, async ({ page }) => {
  await explorer(page);
  for (const id of ids) { const { l, b } = find((x) => x.type === 'simulation' && x.setup.simulation === id); await page.goto(`/learn/lessons/${l.id}`); await openPart(page, b.stage); await expect(page.locator(`#${b.id}`).getByText('No real AI is running')).toBeVisible(); await complete(page, b); }
});
test('questions, prompts and a Python exercise can be solved on screen', async ({ page }) => {
  await explorer(page);
  for (const t of ['matching', 'ordering', 'dragDrop', 'trueFalse', 'promptBuilder', 'python'] as const) { const { l, b } = find((x) => x.type === t); await page.goto(`/learn/lessons/${l.id}`); await openPart(page, b.stage); await complete(page, b); }
});
