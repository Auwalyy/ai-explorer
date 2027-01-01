import Link from 'next/link';
import { Check, Lock, Play, Star } from 'lucide-react';
import type { LessonRow } from '@/lib/types';
import { cx, tone } from '@/lib/style';
import { Pill } from '../ui';

/** Where each stop sits across the road, as a percentage. The road swings from side to side and repeats. */
const X = [18, 27, 71, 82, 73, 29];
const x = (i: number) => X[i % X.length]!;
/** The lessons of one level as stops along a road. It is still an ordered list of links. */
export function LessonMap({ lessons, colour, here }: { lessons: LessonRow[]; colour: string; here?: string | undefined }) {
  const c = tone(colour);
  return <ol className="relative mx-auto max-w-3xl">{lessons.map((l, i) => {
    const a = x(i), b = i < lessons.length - 1 ? x(i + 1) : null, left = a < 50, now = l.id === here, done = l.state === 'complete', locked = l.state === 'locked';
    const stop = <><span className="absolute top-0 z-10 -translate-x-1/2" style={{ left: `${a}%` }}>
      <span className={cx('relative isolate grid size-17 place-items-center rounded-full border-[5px] border-white font-display text-2xl font-extrabold sm:size-20', done ? cx(c.solid, c.lip, 'press') : now ? 'press halo bg-lamp text-lamp [--lip:var(--color-lamp-lip)]' : locked ? 'bg-line text-muted' : 'press bg-white text-ink ring-4 ring-inset ring-line')}>{done ? <Check className="size-8" strokeWidth={3.5} aria-hidden /> : now ? <Play className="size-8 fill-ink text-ink" aria-hidden /> : locked ? <Lock className="size-6" aria-hidden /> : l.projectSlug ? <Star className="size-8 fill-lamp text-lamp" aria-hidden /> : l.number}</span></span>
      <span className={cx('absolute top-1 flex min-h-16 flex-col justify-center sm:min-h-18', left ? 'items-start text-left' : 'items-end text-right')} style={left ? { left: `calc(${a}% + 3.1rem)`, right: 0 } : { right: `calc(${100 - a}% + 3.1rem)`, left: 0 }}>
        <span className={cx('font-display text-lg font-bold leading-tight sm:text-xl', locked && 'text-muted')}>{l.title}</span>
        <span className="mt-0.5 text-base leading-snug text-muted">{locked ? (l.lockReason === 'purchase' ? 'Part of the full course' : 'Not open yet') : done ? `Finished${l.quizBest !== null ? `, best quiz ${l.quizBest}%` : ''}` : l.state === 'started' ? 'Started' : `About ${l.durationMinutes} minutes`}</span>
        {l.projectSlug && <span className="mt-1"><Pill colour="zobo">Project</Pill></span>}</span></>;
    return <li key={l.id} className={cx('relative', b === null ? 'h-28' : 'h-33 sm:h-36')}>
      {b !== null && <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-x-0 top-9 h-full w-full overflow-visible" aria-hidden><path d={`M${a} 0C${a} 62 ${b} 38 ${b} 100`} fill="none" strokeWidth="18" vectorEffect="non-scaling-stroke" strokeLinecap="round" className={done ? c.stroke : 'stroke-line'} opacity={done ? 0.35 : 0.75} /><path d={`M${a} 0C${a} 62 ${b} 38 ${b} 100`} fill="none" strokeWidth="3" strokeDasharray="2 12" vectorEffect="non-scaling-stroke" strokeLinecap="round" className="stroke-white" /></svg>}
      {locked ? <div className="absolute inset-0">{stop}</div> : <Link href={`/learn/lessons/${l.id}`} className="absolute inset-0 rounded-3xl">{stop}</Link>}
    </li>; })}</ol>;
}
