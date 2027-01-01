import { expect, test, type Page } from '@playwright/test';
import { launch, makeChild, makeParent } from './helpers';
test.describe.configure({ mode: 'parallel' });
const explorer = async (page: Page) => { await makeParent(page); const c = await makeChild(page); await launch(page, c.id); };
const write = async (page: Page, code: string) => { await page.locator('.cm-content').click(); await page.keyboard.press('Control+A'); await page.evaluate((t) => { const d = new DataTransfer(); d.setData('text/plain', t); document.activeElement!.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, code); };
const run = (page: Page) => page.getByRole('button', { name: 'Run', exact: true }).click();
const output = (page: Page) => page.locator('pre').last();

test('Python runs, asks questions, explains errors and stops endless loops', async ({ page }) => {
  await explorer(page); await page.goto('/learn/playground/python');
  await run(page); await expect(output(page)).toContainText('Hello, Nigeria!', { timeout: 90_000 });
  await write(page, 'name = input("Who? ")\nage = input("Age? ")\nprint(name, "will be", int(age) + 1)'); await run(page);
  await page.getByLabel('Who?').fill('Bola'); await page.getByRole('button', { name: 'Enter' }).click(); await page.getByLabel('Age?').fill('10'); await page.getByRole('button', { name: 'Enter' }).click();
  await expect(output(page)).toContainText('Bola will be 11');
  await write(page, 'total = 5\nprint(totl)'); await run(page); await expect(page.getByText('Line 2:')).toBeVisible(); await expect(page.getByText(/Python does not know this name yet/)).toBeVisible();
  await write(page, 'while True:\n    pass'); await run(page); await expect(page.getByText(/so we stopped it/)).toBeVisible({ timeout: 30_000 });
  await write(page, 'print("still works")'); await run(page); await expect(output(page)).toContainText('still works', { timeout: 60_000 });
});
test('Python cannot reach the page, the account or the internet', async ({ page }) => {
  await explorer(page); await page.goto('/learn/playground/python');
  const outside: string[] = []; page.on('request', (r) => { if (!r.url().startsWith('http://localhost:3210') && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
  for (const code of ['import js\nprint("open", js.fetch)', 'from pyodide.http import open_url\nprint("open", open_url("/api/v1/auth/me").read())', 'from pyodide.code import run_js\nprint("open", run_js("self.origin"))', 'import urllib.request\nprint("open", urllib.request.urlopen("https://example.com").status)']) {
    await write(page, code); await run(page); await expect(page.getByText(/Python says:/)).toBeVisible({ timeout: 90_000 }); await expect(output(page)).not.toContainText('open');
    await write(page, 'print("next")'); await run(page); await expect(output(page)).toContainText('next');
  }
  expect(outside).toEqual([]);
});
test('every practice exercise can be passed', async ({ page }) => {
  await explorer(page); await page.goto('/learn/playground/python');
  const S: Record<string, string> = { 'Say hello': 'name = input("Name? ")\nprint("Hello", name)', 'Count the change': 'paid = 1000\nprice = 650\nchange = paid - price\nprint(change)', Countdown: 'for n in range(5, 0, -1):\n    print(n)\nprint("Go!")', 'Even or odd': 'def is_even(n):\n    return n % 2 == 0', 'Hottest day': 'temperatures = [31, 34, 29]\nhottest = max(temperatures)' };
  for (const [name, code] of Object.entries(S)) { await page.getByText(name, { exact: true }).click(); await write(page, code); await page.getByRole('button', { name: 'Check my code' }).click(); await expect(page.getByText('That works. Try the next one.')).toBeVisible({ timeout: 90_000 }); }
});
test('blocks are dragged, run, saved as a project and reopened', async ({ page }) => {
  await explorer(page); await page.goto('/learn/playground/blocks');
  const ws = page.locator('.blocklySvg').first(); await expect(ws).toBeVisible();
  const start = page.locator('.blocklyDraggable', { hasText: 'when run starts' }).last();
  for (let i = 0; i < 3; i++) { const a = (await page.locator('.blocklyFlyout .blocklyDraggable', { hasText: 'move forward' }).first().boundingBox())!, s = (await start.boundingBox())!; await page.mouse.move(a.x + 12, a.y + 10); await page.mouse.down(); await page.mouse.move(s.x + 60, s.y + 80, { steps: 8 }); await page.mouse.move(s.x + 13, s.y + 40, { steps: 8 }); await page.mouse.up(); await expect(page.getByText(new RegExp(`^${i + 1} blocks? used`))).toBeVisible(); }
  await run(page); await expect(page.getByRole('status').filter({ hasText: /goal|made it|reached/i })).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Save as a project' }).click(); await expect(page).toHaveURL(/\/learn\/projects\/[0-9a-f]{24}/);
  await expect(page.getByText(/^3 blocks used/)).toHaveCount(0); await run(page); await expect(page.getByRole('status').filter({ hasText: /goal|made it|reached/i })).toBeVisible({ timeout: 15_000 });
  await page.getByLabel('How does your logic work?').fill('The kite moves forward three times and then it reaches the flag.');
  await page.getByRole('button', { name: 'Finish my project' }).click(); await expect(page.getByRole('heading', { name: 'Project finished' })).toBeVisible();
});
