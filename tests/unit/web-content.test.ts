import { describe, expect, it } from 'vitest';
import { stageSchema, pythonTestSchema } from '@aen/shared';
import { STAGE_PRESETS } from '../../apps/web/src/lib/stages';
import { EXERCISES, TEMPLATES } from '../../apps/web/src/lib/python-starters';
import { dictionaries } from '../../apps/web/src/lib/i18n';
describe('playground content', () => {
  it.each(STAGE_PRESETS.map((s) => [s.id, s] as const))('map %s can be finished', (_id, { stage }) => {
    expect(stageSchema.safeParse(stage).success).toBe(true);
    const at = (c: string) => stage.grid.flatMap((r, y) => r.split('').flatMap((k, x) => (k === c ? [`${x},${y}`] : [])));
    const seen = new Set(at('S')), todo = [...seen];
    while (todo.length) { const [x, y] = todo.pop()!.split(',').map(Number) as [number, number]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const k = `${x + a},${y + b}`, c = stage.grid[y + b]?.[x + a]; if (c && c !== '#' && !seen.has(k)) { seen.add(k); todo.push(k); } } }
    for (const k of [...at('G'), ...(stage.collectAll ? at('*') : [])]) expect(seen.has(k), k).toBe(true);
  });
  it('has unique ids and valid checks', () => {
    for (const l of [STAGE_PRESETS, EXERCISES, TEMPLATES]) expect(new Set(l.map((x) => x.id)).size).toBe(l.length);
    for (const e of EXERCISES) for (const t of e.tests) { expect(pythonTestSchema.safeParse(t).success).toBe(true); if (t.kind === 'source') expect(() => new RegExp(t.pattern, 'm')).not.toThrow(); }
  });
  it('only translates texts that exist in English', () => { for (const k of Object.keys(dictionaries.ha)) expect(dictionaries.en).toHaveProperty(k); });
});
