'use client';
import { useParams } from 'next/navigation';
import { formatDate } from '@aen/shared';
import { Act, Head, Panel, useCan } from '@/components/admin/shell';
import { ButtonLink, Failed, Loading, Meter, Notice } from '@/components/ui';
import { api, useApi } from '@/lib/api';
import type { LessonRow, Summary } from '@/lib/types';
export default function Page() {
  const { id } = useParams<{ id: string }>(), { data: s, error, mutate } = useApi<Omit<Summary, 'lessons'> & { recent: LessonRow[]; parentId: string }>(`/admin/students/${id}`), can = useCan();
  if (error && !s) return <Failed error={error} retry={() => void mutate()} />;
  if (!s) return <Loading />;
  const c = s.child;
  return <div className="space-y-5"><Head title={c.displayName} action={<div className="flex gap-2">{can('parents:read') && <ButtonLink small look="quiet" href={`/admin/parents/${s.parentId}`}>Parent account</ButtonLink>}{can('students:write') && c.status !== 'consent-withdrawn' && <Act {...(c.status === 'active' ? { confirm: 'Pause this profile and sign it out everywhere?' } : {})} run={async () => { await api(`/admin/students/${id}`, { method: 'PATCH', body: { status: c.status === 'active' ? 'paused' : 'active' } }); await mutate(); }}>{c.status === 'active' ? 'Pause profile' : 'Resume profile'}</Act>}</div>}>Ages {c.ageBand}. Explorer name {c.username}. {s.hasCourse ? 'Full course.' : 'Free lessons only.'}</Head>{c.status === 'consent-withdrawn' && <Notice tone="warn">The parent withdrew permission. Records will be deleted{c.purgeAfter ? ` on ${formatDate(c.purgeAfter)}` : ''}.</Notice>}
    <Panel title={`${s.overall.completed} of ${s.overall.total} lessons finished`}><ul className="space-y-4">{s.levels.map((l) => <li key={l.slug}><p className="flex justify-between"><span>{l.title}</span><span className="tabular-nums">{l.completed} of {l.total}{l.requirements.average ? `, quiz average ${l.requirements.average}%` : ''}</span></p><Meter value={l.completed} max={l.total} label={l.title} colour="adire" /></li>)}</ul></Panel>
    <div className="grid gap-5 lg:grid-cols-2"><Panel title="Recently finished">{s.recent.length ? <ul className="space-y-1">{[...s.recent].reverse().map((l) => <li key={l.id}>{l.number}. {l.title}{l.quizBest !== null && `, ${l.quizBest}%`}</li>)}</ul> : <p className="text-muted">Nothing yet.</p>}</Panel><Panel title="Certificates">{s.certificates.length ? <ul>{s.certificates.map((x) => <li key={x.code}>{x.title}, <span className="font-mono">{x.code}</span></li>)}</ul> : <p className="text-muted">None yet.</p>}</Panel></div></div>;
}
