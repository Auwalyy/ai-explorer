import Link from 'next/link';
import { Check, Lock, Play } from 'lucide-react';
import type { LessonRow } from '@/lib/types';
import { Pill } from '../ui';
import { cx } from '@/lib/style';
export function LessonItem({ l }: { l: LessonRow }) {
  const body = <><span className={cx('grid size-11 shrink-0 place-items-center rounded-full font-display font-bold', l.state === 'complete' ? 'bg-palm text-white' : l.state === 'started' ? 'bg-lamp' : l.state === 'locked' ? 'bg-tint text-muted' : 'bg-ink text-white')}>{l.state === 'complete' ? <Check aria-hidden /> : l.state === 'locked' ? <Lock className="size-4" aria-hidden /> : l.state === 'started' ? <Play className="size-5" aria-hidden /> : l.number}</span><span className="min-w-0 flex-1"><span className="block font-display text-lg font-semibold leading-snug">{l.title}</span><span className="block text-base text-muted">{l.state === 'locked' ? (l.lockReason === 'purchase' ? 'Part of the full course' : 'Finish the lesson before this one') : l.state === 'complete' ? `Finished${l.quizBest !== null ? `, best quiz ${l.quizBest}%` : ''}` : l.state === 'started' ? 'Started' : `About ${l.durationMinutes} minutes`}</span></span>{l.projectSlug && <Pill colour="zobo">Project</Pill>}</>;
  const c = 'flex min-h-18 items-center gap-4 border-b border-line px-1 py-3';
  return l.state === 'locked' ? <li className={c}>{body}</li> : <li><Link href={`/learn/lessons/${l.id}`} className={cx(c, 'hover:bg-tint')}>{body}</Link></li>;
}
