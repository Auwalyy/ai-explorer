'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { formatDate, PROJECT_SLUGS, type ProjectSlug } from '@aen/shared';
import { Art } from '@/components/art';
import { Top } from '@/components/learn/shell';
import { Button, Failed, Loading, Notice, Pill } from '@/components/ui';
import { api, message, refresh, useApi } from '@/lib/api';
import { PROJECTS } from '@/lib/projects';
import type { ProjectRow } from '@/lib/types';
export default function Page() {
  const { data, error, mutate } = useApi<{ projects: ProjectRow[] }>('/learn/projects'), r = useRouter(), [busy, setBusy] = useState<string | null>(null), [err, setErr] = useState('');
  const start = async (slug: ProjectSlug) => { setBusy(slug); setErr(''); try { const { project } = await api<{ project: ProjectRow }>('/learn/projects', { body: { slug, title: PROJECTS[slug].first } }); void refresh('/learn/projects'); r.push(`/learn/projects/${project._id}`); } catch (e) { setErr(message(e)); setBusy(null); } };
  if (error && !data) return <Failed error={error} retry={() => void mutate()} />;
  if (!data) return <Loading />;
  return <div className="wrap space-y-10 py-7 sm:py-10"><Top title="Projects">Make something of your own. Everything saves as you go.</Top>{err && <Notice tone="bad">{err}</Notice>}
    {data.projects.length > 0 && <section><h2 className="mb-4 text-2xl">Yours</h2><ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.projects.map((p) => <li key={p._id}><Link href={`/learn/projects/${p._id}`} className="block overflow-hidden rounded-2xl border-2 border-line hover:border-ink"><Art name={PROJECTS[p.slug].art} className="h-32 w-full" /><span className="block p-4"><span className="flex items-start justify-between gap-2"><span className="font-display text-lg font-semibold">{p.title}</span>{p.status === 'complete' && <Pill colour="palm">Finished</Pill>}</span><span className="text-base text-muted">{PROJECTS[p.slug].name}, changed {formatDate(p.updatedAt)}</span></span></Link></li>)}</ul></section>}
    <section><h2 className="mb-4 text-2xl">Start something new</h2><ul className="grid gap-5 sm:grid-cols-2">{PROJECT_SLUGS.map((s) => <li key={s} className="flex flex-col overflow-hidden rounded-2xl bg-tint"><Art name={PROJECTS[s].art} className="h-40 w-full" /><div className="flex flex-1 flex-col items-start p-5"><h3 className="text-xl">{PROJECTS[s].name}</h3><p className="mb-4 mt-1 flex-1">{PROJECTS[s].about}</p><Button small busy={busy === s} disabled={!!busy} onClick={() => void start(s)}>Start<span className="sr-only"> a new {PROJECTS[s].noun}</span></Button></div></li>)}</ul></section></div>;
}
