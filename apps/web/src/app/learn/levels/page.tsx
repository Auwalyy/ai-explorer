'use client';
import Link from 'next/link';
import { Top } from '@/components/learn/shell';
import { Failed, Loading, Meter } from '@/components/ui';
import { World } from '@/components/worlds';
import { useApi } from '@/lib/api';
import type { Summary } from '@/lib/types';
export default function Page() {
  const { data: s, error, mutate } = useApi<Summary>('/learn/summary');
  if (error && !s) return <Failed error={error} retry={() => void mutate()} />;
  if (!s) return <Loading />;
  return <div className="wrap py-7 sm:py-10"><Top title="Four worlds to explore">Each level lights another lamp. Most explorers go in order.</Top><ol className="grid gap-6 md:grid-cols-2">{s.levels.map((l) => <li key={l.slug}><Link href={`/learn/levels/${l.slug}`} className="card group flex h-full flex-col overflow-hidden transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift"><div className="h-40 overflow-hidden sm:h-52"><World level={l.number} className="h-full w-full transition-transform duration-700 group-hover:scale-105" /></div><div className="flex flex-1 flex-col p-5 sm:p-7"><h2 className="text-2xl sm:text-3xl">Level {l.number}: {l.title}</h2><p className="mt-1 flex-1 text-lg text-muted">{l.tagline}</p><div className="mt-4 flex items-center gap-4"><Meter value={l.completed} max={l.total} label={`${l.title} progress`} colour={l.colour} /><span className="shrink-0 font-display font-bold tabular-nums">{l.completed} of {l.total}</span></div></div></Link></li>)}</ol></div>;
}
