import type { StageConfig } from '@aen/shared';
/** Maps for the Logic Game and the block playground, from easy to hard. */
export const STAGE_PRESETS: { id: string; name: string; tip: string; stage: StageConfig }[] = [
  { id: 'first-steps', name: 'First steps', tip: 'Walk straight to the flag.', stage: { grid: ['.....', 'S..G.', '.....'], facing: 'right', collectAll: false } },
  { id: 'corner-shop', name: 'Corner shop', tip: 'You need one turn.', stage: { grid: ['S...#', '###.#', '###.#', '###G#'], facing: 'right', collectAll: false } },
  { id: 'market-run', name: 'Market run', tip: 'Pick up every lamp oil drop before you reach the flag.', stage: { grid: ['S.*..', '####.', '..*..', '.####', '..*.G'], facing: 'right', collectAll: true } },
  { id: 'staircase', name: 'Staircase', tip: 'The same moves come round again and again. Try a loop or a function.', stage: { grid: ['S.####', '#..###', '##..##', '###..#', '####..', '#####G'], facing: 'right', collectAll: false } },
  { id: 'long-road', name: 'Long road', tip: 'Repeat until goal is useful here.', stage: { grid: ['S......#', '######.#', '######.#', 'G......#'], facing: 'right', collectAll: false } },
  { id: 'old-town', name: 'Old town', tip: 'Ask questions with if: is there a path to the left or right?', stage: { grid: ['S..#....', '##.#.##.', '...#.#..', '.###.#.#', '.....#.G'], facing: 'right', collectAll: false } },
];
export const ALL_GROUPS = ['movement', 'loops', 'conditions', 'variables', 'functions', 'talk'] as const;
