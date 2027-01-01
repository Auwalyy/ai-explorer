'use client';
import { useState } from 'react';
import { FormDialog, Head, useCan } from '@/components/admin/shell';
import { Button, Failed, Field, inputClass, Loading } from '@/components/ui';
import { api, useApi } from '@/lib/api';
interface L { slug: string; number: number; title: string; ages: string; tagline: string; description: string }
export default function Page() {
  const { data, error, mutate } = useApi<{ items: L[] }>('/admin/levels'), [e, setE] = useState<L | null>(null), can = useCan();
  if (error && !data) return <Failed error={error} retry={() => void mutate()} />;
  if (!data) return <Loading />;
  const f = (k: 'title' | 'ages' | 'tagline', label: string) => <Field label={label}><input className={inputClass} value={e?.[k] ?? ''} onChange={(x) => setE({ ...e!, [k]: x.target.value })} /></Field>;
  return <><Head title="Levels">Titles and descriptions appear on the public site and in the lessons area.</Head><ul className="space-y-4">{data.items.map((l) => <li key={l.slug} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5"><div className="max-w-2xl"><h2 className="text-xl">{l.number}. {l.title}</h2><p className="text-muted">Ages {l.ages}. {l.tagline}</p><p>{l.description}</p></div>{can('content:write') && <Button small look="quiet" onClick={() => setE(l)}>Edit</Button>}</li>)}</ul>
    <FormDialog open={!!e} title="Edit level" onClose={() => setE(null)} submit="Save" save={async () => { const { title, ages, tagline, description } = e!; await api(`/admin/levels/${e!.slug}`, { method: 'PATCH', body: { title, ages, tagline, description } }); await mutate(); }}>{f('title', 'Title')}{f('ages', 'Ages')}{f('tagline', 'Short line')}<Field label="Description"><textarea className={`${inputClass} min-h-28`} value={e?.description ?? ''} onChange={(x) => setE({ ...e!, description: x.target.value })} /></Field></FormDialog></>;
}
