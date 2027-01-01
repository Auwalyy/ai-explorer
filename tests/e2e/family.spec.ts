import { expect, test } from '@playwright/test';
import { isInteractive, STAGES } from '@aen/shared';
import { loadCurriculum } from '@aen/curriculum';
import { FINISHED_PROJECTS, solveBlock, solveQuestion } from '../helpers/solve';
import { buy, call, clearLimits, emailLink, launch, makeChild, makeParent, PASSWORD, PIN, unique } from './helpers';
import { answer, complete, openPart } from './solve-ui';
const { lessons, quizzes } = loadCurriculum();

test('a parent registers, pays, adds a child, and the child finishes a lesson', async ({ page }) => {
  const email = unique('mum'); await clearLimits();
  await page.goto('/register');
  await page.getByLabel('Your name').fill('Ngozi Test'); await page.getByLabel('Email address').fill(email); await page.getByLabel('Password').fill(PASSWORD);
  await page.getByText('I am 18 or over').click(); await page.getByRole('checkbox', { name: /I accept the/ }).check();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();
  await page.goto(`/${await emailLink(page.request, email, /verify-email\?token=[\w-]+/)}`);
  await expect(page.getByRole('heading', { name: 'Email confirmed' })).toBeVisible();
  await page.goto('/login?next=/checkout?package=individual');
  await page.getByLabel('Email address').fill(email); await page.getByLabel('Password').fill(PASSWORD); await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('₦25,000').first()).toBeVisible();
  await page.getByRole('button', { name: 'Continue to payment' }).click();
  await page.getByRole('button', { name: 'Approve payment' }).click();
  await expect(page.getByRole('heading', { name: 'The full course is open' })).toBeVisible();

  await page.goto('/parent/children');
  const form = page.locator('form', { has: page.getByLabel('Display name') });
  if (!(await form.isVisible().catch(() => false))) await page.getByRole('button', { name: /add|create/i }).first().click();
  await page.getByRole('textbox', { name: 'Display name' }).fill('Tobi'); await page.getByLabel('Six-digit PIN').fill(PIN);
  for (const t of ['Create a learning profile', 'Keep records of lessons', 'Store the projects']) await page.getByRole('checkbox', { name: new RegExp(t) }).check();
  await page.getByLabel('Type your full name to sign').fill('Ngozi Test'); await page.getByLabel('Your account password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign and create profile' }).click();
  await page.getByRole('button', { name: 'Start learning' }).first().click(); await page.getByRole('button', { name: 'Hand over' }).click();
  await expect(page.getByRole('heading', { name: 'Hello, Tobi' })).toBeVisible();

  // The handover ends the parent session on this device.
  expect((await page.request.get('/api/v1/parent/overview')).status()).toBe(403);

  await page.getByRole('link', { name: 'Start', exact: true }).click();
  const lesson = lessons[0]!, quiz = quizzes.find((q) => q.id === lesson.quizId)!;
  for (const s of STAGES) { if (!lesson.blocks.some((b) => b.stage === s)) continue; await openPart(page, s); for (const b of lesson.blocks.filter((x) => x.stage === s && isInteractive(x.type))) await complete(page, b); }
  await openPart(page, 'quiz');
  const items = page.locator('ol > li.space-y-4');
  for (const [i, q] of quiz.questions.entries()) await answer(items.nth(i), q);
  await page.getByRole('button', { name: 'Check my quiz' }).click();
  await expect(page.getByText('You earned an achievement!')).toBeVisible();
  await page.getByRole('button', { name: 'Carry on' }).click();
  await expect(page.getByRole('heading', { name: 'You finished this lesson' })).toBeVisible();

  // Progress survives a new sign-in by the parent.
  await page.getByRole('button', { name: 'Sign out' }).click(); await expect(page).toHaveURL(/\/play/);
  await page.goto('/login'); await page.getByLabel('Email address').fill(email); await page.getByLabel('Password').fill(PASSWORD); await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('1 of 100 lessons finished')).toBeVisible();
});

test('unfinished answers come back after a refresh', async ({ page }) => {
  await makeParent(page); const c = await makeChild(page); await launch(page, c.id);
  const b = lessons[0]!.blocks.find((x) => x.type === 'multipleChoice')!;
  await page.goto('/learn/lessons/lesson-001'); await openPart(page, b.stage);
  await page.locator(`#${b.id}`).getByText(b.options[1]!.text, { exact: true }).click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.locator(`#${b.id} input[type=radio]`).nth(1)).toBeChecked();
});

test('work typed while offline is sent when the connection returns', async ({ page, context }) => {
  await makeParent(page); const c = await makeChild(page); await launch(page, c.id);
  const b = lessons[0]!.blocks.find((x) => x.type === 'reflection')!;
  await page.goto('/learn/lessons/lesson-001'); await openPart(page, b.stage);
  await context.setOffline(true);
  await page.locator(`#${b.id}`).getByRole('textbox').fill('Typed with no network');
  await expect(page.getByText('You are offline.')).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText('Saved', { exact: true })).toBeVisible({ timeout: 40_000 });
  await page.reload(); await expect(page.locator(`#${b.id}`).getByRole('textbox')).toHaveValue('Typed with no network');
});

test('finishing Level 1 earns a certificate anyone can check', async ({ page, browser }) => {
  await makeParent(page); await buy(page); const c = await makeChild(page, 'Amara'); await launch(page, c.id);
  const r = page.request;
  for (const l of lessons.filter((x) => x.levelSlug === 'ai-explorers')) {
    for (const b of l.blocks.filter((x) => l.completion.requiredBlockIds.includes(x.id))) await call(r, 'POST', `/learn/lessons/${l.id}/blocks/${b.id}`, { response: solveBlock(b) });
    const q = quizzes.find((x) => x.id === l.quizId); if (q) await call(r, 'POST', `/learn/lessons/${l.id}/quiz`, { answers: Object.fromEntries(q.questions.map((x) => [x.id, solveQuestion(x)])) });
  }
  await page.goto('/learn/certificates'); await expect(page.getByText('Your first certificate is waiting')).toBeVisible();
  // The project is the last requirement, and it is finished through the page.
  const { project } = await call<{ project: { _id: string } }>(r, 'POST', '/learn/projects', { slug: 'ai-storybook', title: 'The lost drum', data: FINISHED_PROJECTS['ai-storybook'] });
  await page.goto(`/learn/projects/${project._id}`); await page.getByRole('button', { name: 'Finish my project' }).click();
  await expect(page.getByText('You earned a certificate!')).toBeVisible(); await page.getByRole('link', { name: 'See your certificate' }).click();
  await expect(page.getByRole('heading', { name: 'Amara' })).toBeVisible();
  const guest = await browser.newPage(); await guest.goto(page.url()); await expect(guest.getByText(/This is a genuine/)).toBeVisible(); await guest.close();
});

test('the storybook prints as a book: cover, one page for each chapter, and the lesson', async ({ page }) => {
  await makeParent(page); const c = await makeChild(page); await launch(page, c.id);
  const { project } = await call<{ project: { _id: string } }>(page.request, 'POST', '/learn/projects', { slug: 'ai-storybook', title: 'The lost drum', data: FINISHED_PROJECTS['ai-storybook'] });
  await page.goto(`/learn/projects/${project._id}`); await page.getByRole('button', { name: 'Read my book' }).click(); await expect(page.getByRole('heading', { name: 'The lost drum' })).toBeVisible();
  const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString('latin1');
  expect(pdf.match(/\/Type\s*\/Page\b(?!s)/g)).toHaveLength(5);
});
