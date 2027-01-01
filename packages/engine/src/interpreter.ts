import type { Condition, Program, StageConfig, Statement } from '@aen/shared';

export type Facing = StageConfig['facing'];
export interface Frame {
  x: number; y: number; facing: Facing; collected: number;
  event: 'start' | 'move' | 'turn' | 'collect' | 'say' | 'bump' | 'nothing' | 'goal';
  say?: string;
  /** Statement identity, so the editor can highlight the running block. */
  path: string;
}
export interface RunResult {
  success: boolean;
  outcome: 'success' | 'bumped' | 'not-at-goal' | 'missed-items' | 'too-long' | 'unknown-function' | 'empty';
  message: string;
  frames: Frame[];
  collected: number;
  totalItems: number;
  variables: Record<string, number>;
}

const DELTA: Record<Facing, [number, number]> = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
const ORDER: Facing[] = ['up', 'right', 'down', 'left'];
const turn = (f: Facing, by: number): Facing => ORDER[(ORDER.indexOf(f) + by + 4) % 4]!;

class Halt extends Error {
  constructor(readonly outcome: RunResult['outcome'], message: string) { super(message); }
}

export const MAX_STEPS = 1500;

/** Runs a block program on a grid. Deterministic, and always terminates. */
export function runProgram(stage: StageConfig, program: Program): RunResult {
  const cells = stage.grid.map((r) => r.split(''));
  let x = 0, y = 0;
  cells.forEach((row, ry) => row.forEach((c, rx) => { if (c === 'S') { x = rx; y = ry; } }));
  const items = new Set<string>();
  cells.forEach((row, ry) => row.forEach((c, rx) => { if (c === '*') items.add(`${rx},${ry}`); }));
  const totalItems = items.size;
  let facing: Facing = stage.facing;
  let collected = 0, steps = 0;
  const variables: Record<string, number> = Object.create(null) as Record<string, number>;
  const frames: Frame[] = [];
  const snap = (event: Frame['event'], path: string, say?: string) =>
    frames.push({ x, y, facing, collected, event, path, ...(say === undefined ? {} : { say }) });
  const open = (cx: number, cy: number) => { const c = cells[cy]?.[cx]; return c !== undefined && c !== '#'; };
  const atGoal = () => cells[y]![x] === 'G';
  const tick = () => {
    if (++steps > MAX_STEPS) throw new Halt('too-long', 'Your program kept going for too long. Check whether a loop can ever finish.');
  };
  const check = (c: Condition): boolean => {
    if (c === 'atGoal') return atGoal();
    if (c === 'onItem') return items.has(`${x},${y}`);
    const f = c === 'pathAhead' ? facing : turn(facing, c === 'pathLeft' ? -1 : 1);
    return open(x + DELTA[f][0], y + DELTA[f][1]);
  };
  const run = (list: Statement[], path: string, depth: number): void => {
    if (depth > 40) throw new Halt('too-long', 'A function keeps calling itself without stopping.');
    list.forEach((s, i) => {
      const p = `${path}.${i}`;
      tick();
      switch (s.op) {
        case 'move': {
          const [dx, dy] = DELTA[facing];
          if (!open(x + dx, y + dy)) { snap('bump', p); throw new Halt('bumped', 'Bump! There was no path ahead. Look at the last step before the bump.'); }
          x += dx; y += dy; snap(atGoal() ? 'goal' : 'move', p); break;
        }
        case 'left': facing = turn(facing, -1); snap('turn', p); break;
        case 'right': facing = turn(facing, 1); snap('turn', p); break;
        case 'collect': {
          const k = `${x},${y}`;
          if (items.delete(k)) { collected++; snap('collect', p); } else snap('nothing', p);
          break;
        }
        case 'say': snap('say', p, s.text.replace(/\{(.+?)\}/g, (m, n: string) => String(variables[n] ?? m))); break;
        case 'repeat': {
          const n = typeof s.times === 'number' ? s.times : (variables[s.times.var] ?? 0);
          for (let k = 0; k < n; k++) { tick(); run(s.body, p, depth + 1); }
          break;
        }
        case 'untilGoal': while (!atGoal()) { tick(); run(s.body, p, depth + 1); } break;
        case 'if': run(check(s.cond) ? s.then : (s.else ?? []), `${p}${check(s.cond) ? 't' : 'e'}`, depth + 1); break;
        case 'set': variables[s.name] = s.value; break;
        case 'change': variables[s.name] = (variables[s.name] ?? 0) + s.by; break;
        case 'call': {
          const body = Object.hasOwn(program.functions, s.name) ? program.functions[s.name] : undefined;
          if (!body) throw new Halt('unknown-function', `There is no function called "${s.name}" yet.`);
          run(body, `f:${s.name}`, depth + 1);
        }
      }
    });
  };
  snap('start', '');
  const done = (outcome: RunResult['outcome'], message: string): RunResult =>
    ({ success: outcome === 'success', outcome, message, frames, collected, totalItems, variables: { ...variables } });
  if (program.main.length === 0) return done('empty', 'Add some blocks under "when run starts", then press Run.');
  try { run(program.main, 'm', 0); } catch (e) {
    if (e instanceof Halt) return done(e.outcome, e.message);
    throw e;
  }
  if (!atGoal()) return done('not-at-goal', 'The program finished before reaching the goal. How many more steps are needed?');
  if (stage.collectAll && items.size > 0) return done('missed-items', `You reached the goal, but ${items.size} item${items.size === 1 ? ' was' : 's were'} left behind.`);
  return done('success', 'You reached the goal!');
}

export function countBlocks(program: Program): number {
  const c = (l: Statement[]): number => l.reduce((n, s) => n + 1 + ('body' in s ? c(s.body) : 0) + (s.op === 'if' ? c(s.then) + c(s.else ?? []) : 0), 0);
  return c(program.main) + Object.values(program.functions).reduce((n, f) => n + c(f), 0);
}
