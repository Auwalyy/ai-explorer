import { expect, type Locator, type Page } from '@playwright/test';
import type { Block, Question } from '@aen/shared';
import { solveSimulation } from '@aen/engine';
/** Completes activities through the real controls, never by calling the API. */
const radio = (w: Locator, group: string | RegExp, text: string) => w.getByRole('group', { name: group }).getByText(text, { exact: true }).first().click();
const slide = async (w: Locator, label: string, value: number) => { const s = w.getByLabel(label, { exact: true }); await s.fill(String(value)); };
export async function answer(w: Locator, q: Question | Block) {
  switch (q.type) {
    case 'multipleChoice': await radio(w, q.question, q.options.find((o) => o.id === q.answer)!.text); return;
    case 'trueFalse': await radio(w, q.statement, q.answer ? 'True' : 'False'); return;
    case 'matching': { const s = w.locator('select'); const lefts = await w.locator('label > span').allTextContents(); for (const [i, l] of lefts.entries()) await s.nth(i).selectOption({ value: q.pairs.find((p) => p.left === l)!.right }); return; }
    case 'ordering': for (const [i, item] of q.items.entries()) for (let n = 0; n < 9; n++) { const now = await w.locator('ol > li > span').allTextContents(); if (now.indexOf(item) <= i) break; await w.getByRole('button', { name: `Move “${item}” up` }).click(); } return;
    case 'dragDrop': for (const i of q.items) { await w.getByRole('button', { name: i.text, exact: true }).first().click(); await w.getByRole('button', { name: `Put it in “${q.categories.find((c) => c.id === i.category)!.label}”` }).click(); } return;
    default: throw new Error(q.type);
  }
}
async function simulate(w: Locator, b: Extract<Block, { type: 'simulation' }>) {
  const s = b.setup, r = solveSimulation(s) as never;
  const li = (i: number) => w.locator('ol > li').nth(i);
  switch (s.simulation) {
    case 'classification': { const t = (r as { threshold: number }).threshold, c = s.config; const step = c.max - c.min <= 20 ? 0.5 : 1; const sorted = c.items.map((i) => i.value); const ok = (x: number) => sorted.filter((v, k) => (v < x ? 'low' : 'high') === c.items[k]!.label).length; const cands = Array.from({ length: Math.round((c.max - c.min) / step) + 1 }, (_, i) => c.min + i * step); const best = cands.sort((a, z) => ok(z) - ok(a) || Math.abs(a - t) - Math.abs(z - t))[0]!; await slide(w, `Dividing line for ${c.feature.toLowerCase()}`, best); return; }
    case 'pattern': for (const [i, q] of s.config.sequences.entries()) await li(i).getByRole('group').getByText(q.answer, { exact: true }).click(); return;
    case 'image-recognition': { const g = (r as { grid: string[] }).grid; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (g[y]![x] === '#') await w.getByRole('button', { name: `Row ${y + 1}, column ${x + 1}` }).click(); return; }
    case 'speech': for (const [i, c] of s.config.clips.entries()) await li(i).getByRole('group').getByText(c.word, { exact: true }).click(); return;
    case 'prompt-compare': await w.getByRole('group', { name: 'Which prompt got the most useful answer?' }).getByText(`Prompt ${s.config.best + 1}`).click(); for (const x of s.config.reasons) if (x.correct) await w.getByText(x.text, { exact: true }).click(); return;
    case 'story-prompt': for (const [k, v] of [['Character', s.config.characters[0]], ['Place', s.config.settings[0]], ['Goal', s.config.goals[0]], ['Style', s.config.styles[0]]] as const) await w.getByRole('group', { name: k, exact: true }).getByText(v!, { exact: true }).click(); return;
    case 'data-labelling': for (const [i, q] of s.config.items.entries()) await li(i).getByRole('group').getByText(q.label, { exact: true }).last().click(); return;
    case 'training': for (const i of (r as { selected: number[] }).selected) await w.locator('fieldset label').nth(i).click(); return;
    case 'confidence': await slide(w, 'Act alone only when at least this sure', (r as { threshold: number }).threshold); return;
    case 'hallucination': for (const q of s.config.sentences) if (q.invented) await w.getByText(q.text, { exact: true }).click(); return;
    case 'bias': { const n = (r as { counts: number[] }).counts; for (const [i, g] of s.config.groups.entries()) await slide(w, g.name, n[i]!); return; }
    case 'neural-network': { const n = r as { w1: number; w2: number; bias: number }; await slide(w, 'Weight for A', n.w1); await slide(w, 'Weight for B', n.w2); await slide(w, 'Bias (starting push)', n.bias); return; }
    case 'agent-planning': for (const x of s.config.steps) await w.getByRole('button', { name: x, exact: true }).click(); return;
    case 'agent-tools': for (const [i, t] of s.config.tasks.entries()) await w.locator('ol > li').nth(i).getByRole('group').getByText(t.tool, { exact: true }).click(); return;
    case 'agent-safety': for (const [i, a] of s.config.actions.entries()) await li(i).getByRole('group').getByText({ allow: 'Go ahead', ask: 'Ask a person first', never: 'Never do it' }[a.decision], { exact: true }).click(); return;
  }
}
export const openPart = (page: Page, part: string) => page.getByRole('navigation', { name: 'Parts of this lesson' }).getByRole('button', { name: new RegExp(`^${part}`, 'i') }).click();
export async function complete(page: Page, b: Block) {
  const w = page.locator(`#${b.id}`);
  await expect(w).toBeVisible();
  switch (b.type) {
    case 'simulation': await simulate(w, b); break;
    case 'promptBuilder': for (const f of b.fields) if (f.options.length) await w.getByRole('group', { name: f.label, exact: true }).getByText(f.options[0]!, { exact: true }).click(); else await w.getByLabel(f.label, { exact: true }).fill('my own idea'); break;
    case 'reflection': await w.getByRole('textbox').fill('I learned that a computer finds patterns in examples and it can still be wrong so a person should check before they trust it every time and then tell someone what they found out and why it matters to them and to other people who may depend on the answer being right in the end '.repeat(2)); break;
    case 'projectTask': for (const s of b.steps) await w.getByText(s, { exact: true }).click(); break;
    case 'python': await w.locator('.cm-content').click(); await page.keyboard.press('Control+A'); await page.evaluate((t) => { const d = new DataTransfer(); d.setData('text/plain', t); document.activeElement!.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, b.solution); await w.getByRole('button', { name: 'Check my code' }).click(); await expect(w.getByText('Done', { exact: true })).toBeVisible({ timeout: 60_000 }); return;
    default: await answer(w, b);
  }
  await w.getByRole('button', { name: /^(Check my answer|Try again)$/ }).click();
  await expect(w.getByText('Done', { exact: true }), `${b.type} ${b.id}`).toBeVisible();
}
