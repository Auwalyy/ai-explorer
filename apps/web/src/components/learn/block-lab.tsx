'use client';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import type { Program, StageConfig } from '@aen/shared';
import { countBlocks, runProgram, type Frame, type RunResult } from '@aen/engine';
import { Sprite } from '../art';
import { Button, Notice } from '../ui';
import { cx } from '@/lib/style';
import type { CanvasHandle, Saved } from './block-canvas';
const Canvas = dynamic(() => import('./block-canvas'), { ssr: false, loading: () => <div className="grid h-[27rem] place-items-center rounded-xl border-2 border-line text-muted">Opening the blocks…</div> });
const TURN = { up: 0, right: 90, down: 180, left: 270 } as const;
const NAMES = { up: 'up', right: 'right', down: 'down', left: 'left' } as const;

export function Stage({ stage, frame, character = 'lamp', taken }: { stage: StageConfig; frame: Frame | null; character?: string; taken: ReadonlySet<string> }) {
  const w = stage.grid[0]!.length, h = stage.grid.length;
  let sx = 0, sy = 0;
  stage.grid.forEach((r, y) => { const x = r.indexOf('S'); if (x >= 0) { sx = x; sy = y; } });
  const at = frame ?? { x: sx, y: sy, facing: stage.facing, say: undefined, event: 'start' as const };
  return (
    <svg viewBox={`0 0 ${w * 50} ${h * 50}`} className="max-h-96 w-full rounded-3xl border-4 border-white bg-[#8ccfae] shadow-card" role="img" aria-label={`Map, ${w} squares wide and ${h} high. The character is in column ${at.x + 1}, row ${at.y + 1}, facing ${NAMES[at.facing]}.`}>
      {stage.grid.flatMap((r, y) => r.split('').map((c, x) => <g key={`${x}-${y}`} transform={`translate(${x * 50} ${y * 50})`}>
        <rect x="1.500" y="1.500" width="47" height="47" rx="7" fill={c === '#' ? '#0b7a55' : (x + y) % 2 ? '#e3f5ea' : '#d2eede'} />{c === '#' && <path d="M12 14h26M12 25h26M12 36h26" stroke="#3aa67c" strokeWidth="3" strokeDasharray="9 5" />}
        {c === 'G' && <><path d="M17 40V10" stroke="#1b2559" strokeWidth="3.500" strokeLinecap="round" /><path d="M18 10l20 7-20 8Z" fill="#c2255c" /></>}
        {c === '*' && !taken.has(`${x},${y}`) && <path d="M25 8c9 9 11 17 8 23-3 6-13 6-16 0-3-6-1-14 8-23Z" fill="#ffb31a" stroke="#b87400" strokeWidth="2" />}</g>))}
      <g style={{ transform: `translate(${at.x * 50}px, ${at.y * 50}px)`, transition: 'transform 220ms ease-in-out' }}>
        <circle cx="25" cy="25" r="21" fill={at.event === 'bump' ? '#fde6ee' : '#e0e5fb'} stroke={at.event === 'bump' ? '#c2255c' : '#3d4fb8'} strokeWidth="2.500" /><g transform="translate(7.500 7.500) scale(.35)"><Sprite name={character} /></g>
        <g transform={`rotate(${TURN[at.facing]} 25 25)`}><path d="M25-1l7 9H18Z" fill="#3d4fb8" /></g>
      </g>
      {at.say && <g transform={`translate(${Math.min(Math.max(at.x * 50 + 25, 64), Math.max(w * 50 - 64, 64))} ${at.y > 0 ? at.y * 50 - 8 : at.y * 50 + 62})`}><rect x="-62" y="-15" width="124" height="25" rx="9" fill="#1b2559" /><text textAnchor="middle" y="3" fill="#fff" fontSize="12">{at.say.slice(0, 20)}</text></g>}
    </svg>
  );
}
export function BlockLab({ stage, groups, saved, onChange, onFinish, character, maxBlocks }: { stage: StageConfig; groups: readonly string[]; saved: Saved | null; onChange: (s: Saved, p: Program) => void; onFinish?: (r: RunResult, p: Program) => void; character?: string; maxBlocks?: number | undefined }) {
  const canvas = useRef<CanvasHandle | null>(null), prog = useRef<Program>({ main: [], functions: {} }), timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [n, setN] = useState(0), [loose, setLoose] = useState(0), [frame, setFrame] = useState<Frame | null>(null), [taken, setTaken] = useState<ReadonlySet<string>>(new Set()), [res, setRes] = useState<RunResult | null>(null), [going, setGoing] = useState(false);
  const halt = useCallback(() => { clearTimeout(timer.current); canvas.current?.highlight(null); setGoing(false); }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  const ready = useRef(false);
  const change = useCallback((s: Saved, p: Program, l: number) => { prog.current = p; ready.current = true; setN(countBlocks(p)); setLoose(l); onChange(s, p); }, [onChange]);
  const play = async () => {
    halt(); setRes(null);
    if (!ready.current && saved?.blocks) { const { Blockly, toProgram } = await import('./block-defs'); const ws = new Blockly.Workspace(); try { Blockly.serialization.workspaces.load(saved, ws); prog.current = toProgram(ws).program; } finally { ws.dispose(); } }
    const program = prog.current, r = runProgram(stage, program), got = new Set<string>();
    setTaken(new Set()); setFrame(null); setGoing(true);
    const pace = Math.max(45, Math.min(330, 9000 / r.frames.length));
    const step = (i: number) => {
      const f = r.frames[i];
      if (!f) { halt(); setRes(r); onFinish?.(r, program); return; }
      if (f.event === 'collect') { got.add(`${f.x},${f.y}`); setTaken(new Set(got)); }
      setFrame(f); canvas.current?.highlight(f.path || null);
      timer.current = setTimeout(() => step(i + 1), f.event === 'say' ? 900 : pace);
    };
    step(0);
  };
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1.35fr]">
      <div className="space-y-3"><Stage stage={stage} frame={frame} taken={taken} {...(character ? { character } : {})} />
        <div className="flex flex-wrap items-center gap-2"><Button small look="lamp" onClick={() => void play()} disabled={going}><Play className="size-4" aria-hidden />Run</Button><Button small look="quiet" onClick={() => { halt(); setRes(null); setFrame(null); setTaken(new Set()); }}>Back to start</Button></div>
        <p className={cx('text-base', maxBlocks && n > maxBlocks ? 'font-semibold text-zobo' : 'text-muted')}>{n} {n === 1 ? 'block' : 'blocks'} used{maxBlocks ? `, aim for ${maxBlocks} or fewer` : ''}.{loose > 0 && ' Some blocks are not joined to “when run starts”, so they will not run.'}</p>
        <div aria-live="polite">{res && <Notice tone={res.success ? 'good' : 'warn'}>{res.message}</Notice>}</div></div>
      <div className="space-y-2"><Canvas groups={groups} saved={saved} onChange={change} onHandle={(h) => { canvas.current = h; }} /><Button small look="quiet" onClick={() => { if (n === 0 || window.confirm('Remove all your blocks?')) { halt(); canvas.current?.reset(); setRes(null); setFrame(null); setTaken(new Set()); } }}><RotateCcw className="size-4" aria-hidden />Clear blocks</Button></div>
    </div>
  );
}
