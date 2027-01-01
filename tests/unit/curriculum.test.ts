import { expect, it } from 'vitest';
import { sources } from '@aen/curriculum';
import { validateCurriculum } from '@aen/curriculum/validate';
it('has 4 levels, 100 valid lessons, and every exercise can be solved', async () => {
  const { issues, stats } = await validateCurriculum(sources);
  expect(issues).toEqual([]);
  expect(stats.lessons).toBe(100);
}, 60_000);
