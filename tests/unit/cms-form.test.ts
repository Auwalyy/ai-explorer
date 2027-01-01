import { describe, expect, it } from 'vitest';
import { blockSchema, questionSchema, simulationConfigs } from '@aen/shared';
import { BLOCK, blank, QUESTION, variants } from '../../apps/web/src/components/admin/schema-form';
/** The content editor is generated from these schemas, so a new kind must always produce a usable starting form. */
const fill = (v: unknown): unknown => (v === '' ? 'word' : Array.isArray(v) ? v.map(fill) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'src' ? 'https://example.com/a.mp4' : fill(x)])) : v);
describe('content editor forms', () => {
  it('starts every block type from a value with the right shape', () => {
    const all = variants(BLOCK, BLOCK, 'type');
    expect(all.length).toBe(19);
    for (const v of all) { const r = blockSchema.safeParse(fill({ ...(blank(v.schema, BLOCK) as object), stage: 'discover' })); const shape = r.success ? [] : r.error.issues.filter((i) => !['too_small', 'invalid_format', 'custom'].includes(i.code)); expect(shape, `${v.name}: ${JSON.stringify(shape)}`).toEqual([]); }
  });
  it('covers every simulation and question type', () => {
    const sim = variants(BLOCK, BLOCK, 'type').find((v) => v.name === 'simulation')!;
    expect(variants(sim.schema.properties!.setup!, BLOCK, 'simulation').map((v) => v.name).sort()).toEqual(Object.keys(simulationConfigs).sort());
    for (const v of variants(QUESTION, QUESTION, 'type')) { const r = questionSchema.safeParse(fill(blank(v.schema, QUESTION))); if (!r.success) expect(r.error.issues.every((i) => ['too_small', 'invalid_format'].includes(i.code)), v.name).toBe(true); }
  });
});
