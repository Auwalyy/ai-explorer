'use client';
import Link from 'next/link';
import { LevelLamps } from '@/components/art';
import { Top } from '@/components/learn/shell';
import { Failed, Loading, Meter } from '@/components/ui';
import { tone, cx } from '@/lib/style';
import { useApi } from '@/lib/api';
import type { Summary } from '@/lib/types';
export default function Page() {
  const { data: s, error, mutate } = useApi<Summary>('/learn/summary');
  if (error && !s) return <Failed error={error} retry={() => void mutate()} />;
  if (!s) return <Loading />;
  return <div className="wrap py-7 sm:py-10"><Top title="Four levels">Each level lights another lamp. Most explorers go in order.</Top><ol className="space-y-5">{s.levels.map((l) => <li key={l.slug}><Link href={`/learn/levels/${l.slug}`} className={cx('grid items-center gap-5 rounded-3xl p-6 transition-transform hover:-translate-y-0.5 sm:grid-cols-[12rem_1fr] sm:p-8', tone(l.colour).soft)}><LevelLamps level={l.number} className="w-40 sm:w-full" /><div><h2 className="text-2xl sm:text-3xl">Level {l.number}: {l.title}</h2><p className="mt-1 text-lg">{l.tagline}</p><div className="mt-4 flex items-center gap-4"><Meter value={l.completed} max={l.total} label={`${l.title} progress`} colour={l.colour} /><span className="shrink-0 font-semibold tabular-nums">{l.completed} of {l.total}</span></div></div></Link></li>)}</ol></div>;
}
